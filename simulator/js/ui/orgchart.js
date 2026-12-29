/* Cutaway: org chart overlay.
   OS.OrgChart.open(opts) shows the full reporting tree of the current world (employees only) in a wide
   overlay. OS.OrgChart.close() removes it.

   How it is drawn: every person is an absolutely positioned card inside one layer, and one SVG under
   the cards holds every connector as a single path. Positions are computed here, no library. Panning
   and zooming only change the transform of that layer, so nothing is laid out again while the player
   moves around. Three levels of detail swap by visibility only: full cards, big names, color blocks.

   The layout is a compact tidy tree. Reports with no reports of their own are always stacked in a
   column under their manager. A manager's sub-managers are either spread sideways (a classic tree row)
   or stacked as well (an indented list). The chart decides, from the top down, which managers spread,
   so that the whole organization fits the window at the largest zoom it can. */
(function () {
  'use strict';
  var OS = (window.OS = window.OS || {});
  var OC = (OS.OrgChart = OS.OrgChart || {});

  /* geometry, in layer units (CSS px at 100 % zoom) */
  var W = 176;        // card width (css/orgchart.css uses the same number)
  var INDENT = 20;    // a stacked report sits this far right of its manager
  var SPINE = 10;     // x of the vertical line under a manager whose reports are stacked
  var LEAF_IN = 14;   // a leaf column hanging from a row line: cards sit this far right of the line
  var VGAP = 6;       // between stacked cards
  var GROUP = 8;      // extra air after a stacked team
  var HGAP = 24;      // between neighbors in a row
  var LEVEL = 32;     // between a manager and the row of sub-managers below
  var CGAP = 28;      // gap in the middle of a grid of teams, where the trunk runs down
  var PAD = 28;       // screen px kept free around a fitted chart
  var Z_MAX = 2.2;    // closest zoom
  var Z_READ = 1;     // zoom used when the chart centers on one person
  var Z_MID = 0.68;   // below this, cards show only a big name
  var Z_FAR = 0.42;   // below this, cards are plain blocks of their level color

  var ACT = { working: 'Working', walking: 'Walking to someone', meeting: 'In a meeting', 'break': 'On a break' };
  var NONE = [];
  var S = null;             // state of the open chart, null when closed
  var ignoreFolds = false;  // true while the shape of the chart is chosen: collapsed teams count as open

  function esc(s) { return OS.esc(s); }
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* old browser: keep accents */ }
    return s;
  }
  function kidsOf(n) { return n.collapsed && !ignoreFolds ? NONE : n.kids; }
  function people(n) { return OS.plural(n, 'person', 'people'); }
  function still() { return OS.reducedMotion && OS.reducedMotion(); }

  /* ---------- model: one node per employee ---------- */
  function buildModel(world) {
    var byId = {}, ids = [], i, p;
    for (i = 0; i < world.people.length; i++) {
      p = world.people[i];
      if (!p || p.outside) continue;
      byId[p.id] = { id: p.id, p: p, parent: null, kids: [], depth: 0, size: 0, nb: 0, collapsed: false, spread: false,
        on: true, was: true, hit: false, cur: false, hin: false, fade: 0, grid: false, row: false, ey: 0, bdy: 0,
        x: 0, y: 0, px: 0, py: 0, ox: 0, oy: 0, ex: 0, ey: 0, h: 44, el: null, card: null, tog: null, att: 'top' };
      ids.push(p.id);
    }
    ids.forEach(function (id) {
      var n = byId[id], m = n.p.managerId != null ? byId[n.p.managerId] : null;
      if (m && m !== n) { n.parent = m; m.kids.push(n); }
    });
    var top = byId[world.topId];
    if (!top) for (i = 0; i < ids.length && !top; i++) if (!byId[ids[i]].parent) top = byId[ids[i]];
    if (!top) top = byId[ids[0]];
    if (!top) return null;
    function detach(n) { if (n.parent) { n.parent.kids.splice(n.parent.kids.indexOf(n), 1); n.parent = null; } }
    detach(top);
    /* anyone the top cannot reach (no manager, or a loop in the data) hangs directly under the top */
    var seen = {};
    function reach(n) { var st = [n], a, j; while (st.length) { a = st.pop(); if (seen[a.id]) continue; seen[a.id] = 1; for (j = 0; j < a.kids.length; j++) st.push(a.kids[j]); } }
    reach(top);
    [true, false].forEach(function (rootsOnly) {
      ids.forEach(function (id) {
        var n = byId[id];
        if (seen[id] || (rootsOnly && n.parent)) return;
        detach(n); n.parent = top; top.kids.push(n); reach(n);
      });
    });
    var nodes = [];
    (function walk(n, depth) {
      n.depth = depth; n.size = 0; n.nb = 0; nodes.push(n);
      /* leaves first (they form the column right under the manager), then sub-managers; senior before junior */
      n.kids.sort(function (a, b) { return (a.kids.length ? 1 : 0) - (b.kids.length ? 1 : 0) || a.p.levelIdx - b.p.levelIdx || a.id - b.id; });
      for (var j = 0; j < n.kids.length; j++) { walk(n.kids[j], depth + 1); n.size += 1 + n.kids[j].size; if (n.kids[j].kids.length) n.nb++; }
    })(top, 0);
    nodes.forEach(function (n) {
      var d = world.deptById ? world.deptById[n.p.deptId] : null;
      n.dept = d || null;
      n.head = !!(d && d.headId === n.id);
      n.hay = norm(n.p.name + ' | ' + n.p.title + ' | ' + (d ? d.name : ''));
    });
    return { top: top, nodes: nodes, byId: byId };
  }

  /* ---------- layout ---------- */
  /* where each row of a spread manager's sub-managers starts: the tallest spreading card of a depth decides */
  function rowTops() {
    var maxH = [];
    (function walk(n) {
      if (!n.spread || !n.nb || !kidsOf(n).length) return;
      if (!(maxH[n.depth] >= n.h)) maxH[n.depth] = n.h;
      for (var j = 0; j < n.kids.length; j++) walk(n.kids[j]);
    })(S.top);
    var tops = [0];
    for (var d = 0; d < maxH.length; d++) tops[d + 1] = tops[d] + (maxH[d] || 0) + LEVEL;
    return tops;
  }

  /* size of the block a subtree needs (n.bw x n.bh) and where things sit inside it.
     n.cx is the x of the card inside its block. */
  function measure(n, tops, stacked) {
    var kids = kidsOf(n), i, k, e;
    n.row = false; n.els = null;
    if (!kids.length) { n.bw = W; n.bh = n.h; n.cx = 0; return; }
    if (n.spread && n.nb && !stacked) {
      /* a row: one leaf column (if any) and every sub-manager with their own block, side by side */
      var els = [], leaves = null, lh = 0, simple = true;
      for (i = 0; i < kids.length; i++) {
        k = kids[i];
        if (k.kids.length) { measure(k, tops, false); if (k.row) simple = false; els.push({ n: k, leaves: null, x: 0, y: 0, w: k.bw, h: k.bh, ax: k.cx + W / 2, bdy: 0 }); }
        else { (leaves || (leaves = [])).push(k); k.ry = lh; lh += k.h + VGAP; }
      }
      if (leaves) els.unshift({ n: null, leaves: leaves, x: 0, y: 0, w: LEAF_IN + W, h: lh - VGAP, ax: 0, bdy: 0 });
      var dy = tops[n.depth + 1] - tops[n.depth], C = S.wrap, hmax = 0;
      /* whether this row wraps is decided once, with every team open, so collapsing never reshuffles it */
      if (ignoreFolds) n.grid = !!(C && simple && n.depth > 0 && els.length > C);
      n.row = true; n.els = els;
      if (n.grid && C) {
        /* too many plain columns for one row: a grid, with the trunk running down the gap in its middle */
        var rows = Math.ceil(els.length / C), per = Math.ceil(els.length / rows), kl = Math.ceil(per / 2), cw = 0, y = dy, r, a, j, cnt, right = 0;
        for (i = 0; i < els.length; i++) if (els[i].w > cw) cw = els[i].w;
        var trunk = kl * cw + (kl - 1) * HGAP + CGAP / 2;
        for (r = 0, i = 0; r < rows; r++) {
          cnt = Math.min(per, els.length - i); a = Math.ceil(cnt / 2); hmax = 0;
          for (j = 0; j < cnt; j++, i++) {
            e = els[i];
            e.x = j < a ? trunk - CGAP / 2 - (a - j) * cw - (a - j - 1) * HGAP : trunk + CGAP / 2 + (j - a) * (cw + HGAP);
            e.y = y; e.bdy = y - LEVEL / 2;
            if (e.n) e.n.ey = y;
            if (e.h > hmax) hmax = e.h;
            if (e.x + e.w > right) right = e.x + e.w;
          }
          y += hmax + LEVEL + GROUP;
        }
        n.cx = Math.round(trunk - W / 2);
        n.bw = Math.max(right, n.cx + W);
        n.bh = y - LEVEL - GROUP;
        return;
      }
      var x = 0;
      for (i = 0; i < els.length; i++) { e = els[i]; e.x = x; e.y = dy; e.bdy = dy - LEVEL / 2; if (e.n) e.n.ey = dy; x += e.w + HGAP; if (e.h > hmax) hmax = e.h; }
      var last = els[els.length - 1];
      var left = Math.round((els[0].x + els[0].ax + last.x + last.ax) / 2 - W / 2);
      var shift = left < 0 ? -left : 0;
      if (shift) for (i = 0; i < els.length; i++) els[i].x += shift;
      n.cx = left + shift;
      n.bw = Math.max(x - HGAP + shift, n.cx + W);
      n.bh = dy + hmax;
      return;
    }
    /* a stack: the card on top, every report below it, one indent to the right */
    var sy = n.h + VGAP, w = W, tail = 0;
    for (i = 0; i < kids.length; i++) {
      k = kids[i];
      measure(k, tops, true);
      k.ry = sy;
      tail = k.bh > k.h ? GROUP : 0;
      sy += k.bh + VGAP + tail;
      if (INDENT + k.bw > w) w = INDENT + k.bw;
    }
    n.bw = w; n.bh = sy - VGAP - tail; n.cx = 0;
  }

  /* absolute positions from the measured blocks. c.bdy: how far below the manager's top edge the row line
     of that report runs. */
  function place(n, bx, by) {
    var kids = kidsOf(n), i, j, e, l;
    n.x = bx + n.cx; n.y = by;
    if (n.row) {
      for (i = 0; i < n.els.length; i++) {
        e = n.els[i];
        if (e.leaves) for (j = 0; j < e.leaves.length; j++) { l = e.leaves[j]; l.x = bx + e.x + LEAF_IN; l.y = by + e.y + l.ry; l.att = 'bus'; l.bdy = e.bdy; l.row = false; }
        else { place(e.n, bx + e.x, by + e.y); e.n.att = 'top'; e.n.bdy = e.bdy; }
      }
    } else {
      for (i = 0; i < kids.length; i++) { place(kids[i], n.x + INDENT, by + kids[i].ry); kids[i].att = 'side'; }
    }
  }

  /* Decide the shape of the chart for this window. A manager's sub-managers either spread sideways or
     stack: start with one indented list, then keep spreading the block that reaches lowest, and keep the
     widest-spread shape that still fits the window about as well as the best one. That makes small charts
     a classic tree and keeps big ones compact. The same search runs with long rows of plain columns
     wrapped into grids of 6, 5, 4, 3 or 2 columns; a grid wins only when it shows the chart clearly larger. */
  function chooseSpread() {
    var s = S, i, vw = Math.max(240, s.vw - 2 * PAD), vh = Math.max(180, s.vh - 2 * PAD);
    ignoreFolds = true;
    function fit() { measure(s.top, rowTops(), false); return Math.min(1, vw / s.top.bw, vh / s.top.bh); }
    function run(C) {
      var seq = [], zooms, best, keep = 0, z, pick, low;
      s.wrap = C;
      for (i = 0; i < s.nodes.length; i++) s.nodes[i].spread = false;
      zooms = [fit()]; best = zooms[0];
      for (;;) {
        pick = null; low = -1;
        (function walk(n, y) {
          if (!n.nb) return;
          if (!n.spread) { if (y + n.bh > low) { low = y + n.bh; pick = n; } return; }
          for (var j = 0; j < n.kids.length; j++) if (n.kids[j].nb) walk(n.kids[j], y + n.kids[j].ey);
        })(s.top, 0);
        if (!pick) break;
        pick.spread = true; seq.push(pick);
        z = fit(); zooms.push(z); if (z > best) best = z;
      }
      for (i = 0; i < zooms.length; i++) if (zooms[i] >= best * 0.93) keep = i;
      return { C: C, seq: seq, keep: keep, zoom: zooms[keep] };
    }
    var plans = [0, 6, 5, 4, 3, 2].map(run), win = plans[0];
    for (i = 1; i < plans.length; i++) if (plans[i].zoom > win.zoom * 1.05) win = plans[i];
    s.wrap = win.C;
    for (i = 0; i < s.nodes.length; i++) s.nodes[i].spread = false;
    for (i = 0; i < win.keep; i++) win.seq[i].spread = true;
    fit();
    ignoreFolds = false;
  }

  /* new positions and who is on the sheet; nothing is drawn yet */
  function compute() {
    var s = S, i, vis = [];
    measure(s.top, rowTops(), false);
    place(s.top, 0, 0);
    s.box = { w: s.top.bw, h: s.top.bh };
    for (i = 0; i < s.nodes.length; i++) s.nodes[i].on = false;
    (function walk(n) { n.on = true; vis.push(n); var k = kidsOf(n); for (var j = 0; j < k.length; j++) walk(k[j]); })(s.top);
    s.vis = vis;
  }
  function sizeSheet(w, h) {
    var s = S;
    s.svg.setAttribute('width', w); s.svg.setAttribute('height', h);
    s.layer.style.width = w + 'px'; s.layer.style.height = h + 'px';
  }
  /* put every card where the layout says, without motion */
  function paint() {
    var s = S, i, n;
    for (i = 0; i < s.nodes.length; i++) {
      n = s.nodes[i];
      n.px = n.x; n.py = n.y; n.was = n.on;
      if (n.on) n.el.style.transform = 'translate(' + n.x + 'px,' + n.y + 'px)';
      if (n.el.hidden === n.on) n.el.hidden = !n.on;
      if (n.fade) { n.fade = 0; n.el.style.opacity = ''; }
      if (n.tog) n.el.classList.toggle('oc-node--mid', !!(n.spread && n.nb));
    }
    sizeSheet(s.box.w, s.box.h);
    drawLinks(); drawChain(); drawHover();
    drawKey(); placeFlags();
  }
  function layout() { compute(); paint(); }

  /* ---------- connectors (drawn from the painted positions, so they follow a glide) ---------- */
  function drawLinks() {
    var s = S, d = '', i, j, p, kids, c, o = 0.5, tx, by, cx, rows, r, key, low, px, my;
    for (i = 0; i < s.vis.length; i++) {
      p = s.vis[i]; kids = kidsOf(p);
      if (!kids.length) continue;
      if (p.row) {
        /* one line per row of reports (a grid has several), all fed by the trunk under the card */
        tx = p.px + W / 2 + o; rows = {}; low = 0;
        for (j = 0; j < kids.length; j++) {
          c = kids[j]; r = rows[c.bdy] || (rows[c.bdy] = { x0: tx, x1: tx, sx: null, sy: 0 });
          if (c.att === 'top') { cx = c.px + W / 2 + o; d += 'M' + cx + ' ' + (p.py + c.bdy + o) + 'V' + c.py; if (cx < r.x0) r.x0 = cx; if (cx > r.x1) r.x1 = cx; }
          else { r.sx = c.px - LEAF_IN + o; r.sy = c.py + (c.h >> 1) + o; d += 'M' + r.sx + ' ' + r.sy + 'H' + c.px; }
        }
        for (key in rows) {
          r = rows[key]; by = p.py + (+key) + o;
          if (r.sx != null) { d += 'M' + r.sx + ' ' + by + 'V' + r.sy; if (r.sx < r.x0) r.x0 = r.sx; if (r.sx > r.x1) r.x1 = r.sx; }
          d += 'M' + r.x0 + ' ' + by + 'H' + r.x1;
          if (by > low) low = by;
        }
        d += 'M' + tx + ' ' + (p.py + p.h) + 'V' + low;
      } else {
        px = p.px + SPINE + o; my = 0;
        for (j = 0; j < kids.length; j++) { c = kids[j]; my = c.py + (c.h >> 1) + o; d += 'M' + px + ' ' + my + 'H' + c.px; }
        d += 'M' + px + ' ' + (p.py + p.h) + 'V' + my;
      }
    }
    s.pathAll.setAttribute('d', d);
  }
  /* the line from one person up to their manager */
  function edge(c) {
    var p = c.parent, o = 0.5, my = c.py + (c.h >> 1) + o;
    if (c.att === 'side') return 'M' + c.px + ' ' + my + 'H' + (p.px + SPINE + o) + 'V' + (p.py + p.h);
    var by = p.py + c.bdy + o, tx = p.px + W / 2 + o;
    if (c.att === 'bus') return 'M' + c.px + ' ' + my + 'H' + (c.px - LEAF_IN + o) + 'V' + by + 'H' + tx + 'V' + (p.py + p.h);
    return 'M' + (c.px + W / 2 + o) + ' ' + c.py + 'V' + by + 'H' + tx + 'V' + (p.py + p.h);
  }
  function chainPath(n) { var d = ''; for (var a = n; a && a.parent; a = a.parent) if (a.on) d += edge(a); return d; }
  function drawChain() { S.pathSel.setAttribute('d', S.sel ? chainPath(S.sel) : ''); }
  function drawHover() { var s = S, n = s.tipFor; s.pathHov.setAttribute('d', n && n.on && n !== s.sel ? chainPath(n) : ''); }

  /* ---------- DOM ---------- */
  function chrome() {
    var ui = OS.ui, h = '', i, l;
    h += '<div class="oc-bar">';
    h += '<div class="oc-search">' + ui.icon('search', 16) +
      '<input class="field oc-search__input" type="search" placeholder="Search name, title or department" aria-label="Search people by name, title or department" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="oc-search__clear" data-oc-act="clear" aria-label="Clear the search" hidden>' + ui.icon('close', 14) + '</button>' +
      '<span class="oc-search__count num" aria-live="polite"></span></div>';
    h += '<div class="oc-legend" role="group" aria-label="Hierarchy levels. Select one to highlight it."><span class="kicker oc-legend__label">Levels</span>';
    for (i = 0; i < OS.LEVELS.length; i++) {
      l = OS.LEVELS[i];
      h += '<button type="button" class="oc-lv lv-' + esc(l.id) + '" data-oc-level="' + esc(l.id) + '" aria-pressed="false" title="Highlight everyone at ' + esc(l.name) + ' level">' +
        '<i class="lvdot"></i><span>' + esc(l.name) + '</span><b class="num">0</b></button>';
    }
    h += '</div>';
    h += '<button type="button" class="btn oc-fold" data-oc-act="fold">Collapse all</button>';
    h += '</div>';
    h += '<div class="oc-stage">' +
      '<div class="oc-view" role="group" aria-label="Org chart"><div class="oc-grid"></div><div class="oc-layer"></div></div>' +
      '<div class="oc-key" aria-hidden="true"><span class="kicker">Key plan</span><div class="oc-key__map"><canvas></canvas><i class="oc-key__win"></i></div></div>' +
      '<div class="oc-ctl" role="group" aria-label="Zoom">' +
        '<button type="button" class="btn btn--ghost btn--icon" data-oc-act="out" aria-label="Zoom out" title="Zoom out (-)">' + ui.icon('minus', 16) + '</button>' +
        '<button type="button" class="oc-ctl__pct num" data-oc-act="one" aria-label="Zoom to 100 percent" title="Zoom to 100%">100%</button>' +
        '<button type="button" class="btn btn--ghost btn--icon" data-oc-act="in" aria-label="Zoom in" title="Zoom in (+)">' + ui.icon('plus', 16) + '</button>' +
        '<button type="button" class="btn btn--ghost oc-ctl__fit" data-oc-act="fit" title="Fit the whole chart (0)">' + ui.icon('fit', 16) + '<span>Fit</span></button>' +
      '</div>' +
      '<div class="oc-empty muted">No organization is loaded yet.</div>' +
    '</div>';
    h += '<div class="oc-out" hidden><div class="kicker oc-out__title">Outside the organization</div><div class="oc-out__list scroll"></div></div>';
    h += '<div class="oc-tip" role="tooltip" hidden></div>';
    return ui.el('div', { class: 'oc', html: h });
  }

  function nodeHtml(n) {
    var p = n.p, d = n.dept, isHead = n.head && d;
    var label = p.name + ', ' + p.title + (isHead ? ', ' + d.name : '');
    var sp = String(p.name).indexOf(' ');
    var first = p.first || (sp > 0 ? p.name.slice(0, sp) : p.name), last = p.last || (sp > 0 ? p.name.slice(sp + 1) : '');
    return '<div class="oc-node lv-' + esc(p.level) + (isHead ? ' is-head' : '') + '">' +
      '<button type="button" class="oc-card' + (p.isYou ? ' is-you' : '') + '" data-oc-id="' + p.id + '" aria-label="' + esc(label + (p.isYou ? '. ' + (p.youNote || 'Your future seat') : '')) + '">' +
        (isHead ? '<span class="oc-dept"><span class="oc-dept__n">' + esc(d.name) + '</span>' + (d.people.length > 1 ? '<span class="oc-dept__c num">' + d.people.length + '</span>' : '') + '</span>' : '') +
        '<span class="oc-name">' + esc(p.name) + '</span>' +
        '<span class="oc-title">' + esc(p.title) + '</span>' +
        /* the same card from further away: the department for its head, the name in two lines for everyone else */
        (isHead ? '<span class="oc-big oc-big--dept"><span>' + esc(d.name) + '</span></span>'
          : '<span class="oc-big"><span>' + esc(first) + (last ? '<br>' + esc(last) : '') + '</span></span>') +
      '</button>' +
      (n.kids.length ? '<button type="button" class="oc-tog" data-oc-tog="' + p.id + '"></button>' : '') +
    '</div>';
  }

  var MINUS = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 5h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  function syncToggle(n) {
    if (!n.tog) return;
    n.tog.setAttribute('aria-expanded', n.collapsed ? 'false' : 'true');
    n.tog.setAttribute('aria-label', (n.collapsed ? 'Show the ' : 'Hide the ') + people(n.size) + ' under ' + n.p.name);
    n.tog.title = (n.collapsed ? 'Show ' : 'Hide ') + people(n.size);
    n.tog.innerHTML = n.collapsed ? '+' + n.size : MINUS;
    n.el.classList.toggle('is-folded', n.collapsed);
  }
  function syncFoldAll() {
    var s = S, any = false, can = false, i;
    for (i = 0; i < s.nodes.length; i++) { if (s.nodes[i].collapsed) any = true; if (s.nodes[i].kids.length && s.nodes[i] !== s.top) can = true; }
    s.foldBtn.textContent = any ? 'Expand all' : 'Collapse all';
    s.foldBtn.disabled = !any && !can;
    s.anyFolded = any;
  }

  /* everything that depends on the world: called on open and again whenever the world is rebuilt */
  function build(opts) {
    var s = S, w = OS.world, i, n;
    opts = opts || {};
    stopAnim(); stopTween(); hideTip();
    s.world = w || null;
    var model = w && w.people && w.people.length ? buildModel(w) : null;
    s.nodes = model ? model.nodes : []; s.byId = model ? model.byId : {}; s.top = model ? model.top : null;
    s.vis = []; s.sel = null; s.chain = []; s.hits = []; s.cur = -1; s.box = { w: 1, h: 1 };
    s.root.classList.toggle('oc--none', !model);
    s.ov.setSub(model ? (w.org && w.org.company ? w.org.company + ', ' : '') + people(s.nodes.length) : '');
    s.view.setAttribute('aria-label', 'Org chart' + (model && w.org && w.org.company ? ' of ' + w.org.company : '') + '. Drag or use the arrow keys to pan, plus and minus to zoom, 0 to fit.');
    legendCounts(); outsideStrip();
    if (!model) { s.layer.innerHTML = ''; s.svg = null; return; }

    var html = '<svg class="oc-links" width="1" height="1" aria-hidden="true" focusable="false"><path class="oc-links__all" fill="none"/><path class="oc-links__hov" fill="none"/><path class="oc-links__sel" fill="none"/></svg>';
    for (i = 0; i < s.nodes.length; i++) html += nodeHtml(s.nodes[i]);
    html += '<div class="oc-flag oc-flag--sel" hidden><span></span></div><div class="oc-flag oc-flag--cur" hidden><span></span></div>';
    s.layer.innerHTML = html;
    s.svg = s.layer.firstChild; s.pathAll = s.svg.childNodes[0]; s.pathHov = s.svg.childNodes[1]; s.pathSel = s.svg.childNodes[2];
    var el = s.svg.nextSibling;
    for (i = 0; i < s.nodes.length; i++) { n = s.nodes[i]; n.el = el; n.card = el.firstChild; n.tog = n.kids.length ? el.lastChild : null; el = el.nextSibling; }
    s.flagSel = el; s.flagCur = el.nextSibling;
    (opts.collapsed || []).forEach(function (id) { var c = s.byId[id]; if (c && c.kids.length && c !== s.top) c.collapsed = true; });
    for (i = 0; i < s.nodes.length; i++) syncToggle(s.nodes[i]);
    syncFoldAll();

    readSize();
    for (i = 0; i < s.nodes.length; i++) s.nodes[i].h = s.nodes[i].el.offsetHeight || 44;
    fitPlates();
    chooseSpread();

    if (opts.query != null) s.input.value = String(opts.query);
    if (opts.level) setLevel(opts.level, true, true);
    var selId = opts.personId != null ? opts.personId : (OS.state ? OS.state.selectedId : null);
    var sel = selId != null ? s.byId[selId] : null;
    if (sel) reveal(sel);
    s.zShown = -1; s.lod = -1;
    compute();
    setSelected(selId, true);
    runFilter(true);
    paint();
    if (sel && !opts.fit) centerOn(sel, Z_READ, false); else fitView(false);
  }

  /* the department name on its head's card, as large as the card allows: it is what stays readable from
     far away. Sized from the card height and the length of the words (the display face is about half an
     em wide per capital), so nothing has to be measured again later. */
  function fitPlates() {
    var s = S, i, n, el, words, fs, cpl, lines, len, j, longest, room = W - 26;
    for (i = 0; i < s.nodes.length; i++) {
      n = s.nodes[i];
      if (!n.head || !n.dept) continue;
      el = n.card.querySelector('.oc-big > span'); if (!el) continue;
      words = String(n.dept.name).split(/\s+/); longest = 1;
      for (j = 0; j < words.length; j++) if (words[j].length > longest) longest = words[j].length;
      for (fs = 28; fs > 13; fs--) {
        cpl = Math.floor(room / (fs * 0.5));
        if (longest > cpl) continue;
        lines = 1; len = 0;
        for (j = 0; j < words.length; j++) { if (len && len + 1 + words[j].length > cpl) { lines++; len = 0; } len += (len ? 1 : 0) + words[j].length; }
        if (lines * (fs - 1) <= n.h - 6) break;
      }
      el.style.fontSize = fs + 'px'; el.style.lineHeight = (fs - 1) + 'px';
    }
  }

  function legendCounts() {
    var s = S, counts = {}, i, b, c;
    for (i = 0; i < s.nodes.length; i++) counts[s.nodes[i].p.level] = (counts[s.nodes[i].p.level] || 0) + 1;
    for (i = 0; i < s.lvBtns.length; i++) {
      b = s.lvBtns[i]; c = counts[b.getAttribute('data-oc-level')] || 0;
      b.lastChild.textContent = c;
      b.classList.toggle('is-zero', !c);
    }
  }
  function outsideStrip() {
    var s = S, w = s.world, list = w && w.stakeholders ? w.stakeholders : [], h = '', i;
    for (i = 0; i < list.length; i++) h += OS.ui.refLink(list[i].id);
    s.outList.innerHTML = h;
    s.out.hidden = !list.length;
    s.out.style.setProperty('--oc-outside', OS.OUTSIDE.color);
    markOutside();
  }
  /* when the selected person is an outside party, mark the pill of their organization */
  function markOutside() {
    var s = S, w = s.world, id = OS.state ? OS.state.selectedId : null, p = w && id != null ? w.people[id] : null;
    var ref = p && p.outside ? p.stakeholderId : null, pills = s.outList.children, i;
    for (i = 0; i < pills.length; i++) pills[i].classList.toggle('is-sel', ref != null && pills[i].getAttribute('data-ref') === ref);
  }

  /* ---------- view: pan, zoom, fit ---------- */
  function readSize() { var s = S; s.vw = s.view.clientWidth || 1200; s.vh = s.view.clientHeight || 640; }
  function fitZoomIn(vw, vh) { var s = S; return Math.max(0.04, Math.min(1, (vw - 2 * PAD) / s.box.w, (vh - 2 * PAD) / s.box.h)); }
  function minZoom() { return Math.min(0.3, fitZoomIn(S.vw, S.vh) * 0.8); }
  function clampZ(z) { return Math.max(minZoom(), Math.min(Z_MAX, z)); }
  function stopAnim() { if (S && S.anim) { cancelAnimationFrame(S.anim); S.anim = 0; } }

  function apply() {
    var s = S; if (!s || !s.svg) return;
    s.raf = 0;
    var z = s.z, bw = s.box.w * z, bh = s.box.h * z, m = Math.min(90, s.vw / 3, s.vh / 3);
    s.tx = Math.min(s.vw - m, Math.max(m - bw, s.tx));
    s.ty = Math.min(s.vh - m, Math.max(m - bh, s.ty));
    var tx = Math.round(s.tx), ty = Math.round(s.ty);
    s.layer.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')';
    if (z !== s.zShown) {
      s.zShown = z;
      var lod = z < Z_FAR ? 2 : z < Z_MID ? 1 : 0;
      if (lod !== s.lod) { s.lod = lod; s.root.classList.toggle('oc--far', lod === 2); s.root.classList.toggle('oc--mid', lod === 1); }
      /* lines keep about the same weight on screen at every zoom */
      var lw = Math.max(0.75, Math.min(1.25, 1.25 * Math.sqrt(z / 0.6)));
      s.pathAll.setAttribute('stroke-width', (lw / z).toFixed(3));
      s.pathHov.setAttribute('stroke-width', (Math.max(1.4, lw * 1.5) / z).toFixed(3));
      s.pathSel.setAttribute('stroke-width', (Math.max(1.8, lw * 2.2) / z).toFixed(3));
      s.pct.textContent = Math.round(z * 100) + '%';
      placeFlags();
    }
    /* drafting grid: follows the sheet and re-divides so the squares stay a comfortable size */
    var g = 24 * z; while (g < 18) g *= 2; while (g >= 36) g /= 2;
    s.grid.style.backgroundSize = g + 'px ' + g + 'px';
    s.grid.style.backgroundPosition = (tx % g) + 'px ' + (ty % g) + 'px';
    /* key plan: only when part of the sheet is out of the window */
    var out = tx < -1 || ty < -1 || tx + bw > s.vw + 1 || ty + bh > s.vh + 1;
    if (out !== s.keyOn) { s.keyOn = out; s.key.classList.toggle('is-on', out); }
    if (out && s.keyK) {
      var k = s.keyK, l = Math.max(0, -tx / z), t = Math.max(0, -ty / z), r = Math.min(s.box.w, (s.vw - tx) / z), b = Math.min(s.box.h, (s.vh - ty) / z);
      s.keyWin.style.transform = 'translate(' + (l * k).toFixed(1) + 'px,' + (t * k).toFixed(1) + 'px)';
      s.keyWin.style.width = Math.max(4, (r - l) * k).toFixed(1) + 'px';
      s.keyWin.style.height = Math.max(4, (b - t) * k).toFixed(1) + 'px';
    }
  }
  function queue() { var s = S; if (s && !s.raf) s.raf = requestAnimationFrame(apply); }

  function setView(z, tx, ty, ms) {
    var s = S;
    stopAnim(); hideTip();
    if (!ms || still()) { s.z = z; s.tx = tx; s.ty = ty; apply(); return; }
    /* glide: the point in the middle of the window moves in a straight line while the zoom changes evenly */
    var z0 = s.z, cx0 = (s.vw / 2 - s.tx) / z0, cy0 = (s.vh / 2 - s.ty) / z0;
    var cx1 = (s.vw / 2 - tx) / z, cy1 = (s.vh / 2 - ty) / z, t0 = 0;
    function frame(now) {
      if (S !== s) return;
      if (!t0) t0 = now;
      var t = Math.min(1, (now - t0) / ms), e = OS.easeOut(t);
      s.z = z0 * Math.pow(z / z0, e);
      s.tx = s.vw / 2 - (cx0 + (cx1 - cx0) * e) * s.z;
      s.ty = s.vh / 2 - (cy0 + (cy1 - cy0) * e) * s.z;
      if (t >= 1) { s.z = z; s.tx = tx; s.ty = ty; s.anim = 0; } else s.anim = requestAnimationFrame(frame);
      apply();
    }
    s.anim = requestAnimationFrame(frame);
  }
  /* true when a card would sit under the floating zoom buttons at this view */
  function underControls(z, tx, ty) {
    var s = S, v = s.view.getBoundingClientRect(), c = s.ctl.getBoundingClientRect(), i, n, g = 8;
    var l = c.left - v.left - g, t = c.top - v.top - g;
    if (!c.width) return false;
    for (i = 0; i < s.vis.length; i++) { n = s.vis[i]; if ((n.x + W) * z + tx > l && (n.y + n.h) * z + ty > t) return true; }
    return false;
  }
  function fitView(animate) {
    var s = S, vh = s.vh, z = fitZoomIn(s.vw, vh), tx = (s.vw - s.box.w * z) / 2, ty = (vh - s.box.h * z) / 2;
    if (underControls(z, tx, ty)) {
      /* leave the bottom band to the buttons */
      vh = Math.max(120, s.vh - (s.ctl.offsetHeight + 14));
      z = fitZoomIn(s.vw, vh); tx = (s.vw - s.box.w * z) / 2; ty = (vh - s.box.h * z) / 2;
    }
    setView(z, tx, ty, animate ? 280 : 0);
    s.fitted = true;
  }
  function centerOn(n, z, animate) {
    var s = S;
    z = clampZ(z);
    setView(z, s.vw / 2 - (n.x + W / 2) * z, s.vh / 2 - (n.y + n.h / 2) * z, animate ? 340 : 0);
    s.fitted = false;
  }
  function zoomAt(px, py, z) {
    var s = S;
    z = clampZ(z);
    s.tx = px - (px - s.tx) * (z / s.z);
    s.ty = py - (py - s.ty) * (z / s.z);
    s.z = z; s.fitted = false;
    hideTip(); queue();
  }
  function zoomTo(z) {
    var s = S, cx = (s.vw / 2 - s.tx) / s.z, cy = (s.vh / 2 - s.ty) / s.z;
    z = clampZ(z); s.zGoal = z; s.fitted = false;
    setView(z, s.vw / 2 - cx * z, s.vh / 2 - cy * z, 170);
  }
  function zoomStep(f) { var s = S; zoomTo((s.anim && s.zGoal ? s.zGoal : s.z) * f); }
  function panBy(dx, dy) { var s = S; stopAnim(); s.tx += dx; s.ty += dy; s.fitted = false; hideTip(); queue(); }

  /* bring a card fully into the window if it is not (keyboard focus moved to it) */
  function ensureVisible(n) {
    var s = S, z = s.z, m = 24;
    var l = n.x * z + s.tx, t = n.y * z + s.ty, r = l + W * z, b = t + n.h * z;
    var dx = l < m ? m - l : r > s.vw - m ? s.vw - m - r : 0, dy = t < m ? m - t : b > s.vh - m ? s.vh - m - b : 0;
    if (dx || dy) { setView(z, s.tx + dx, s.ty + dy, 150); s.fitted = false; }
  }

  /* name tags that stay readable when the cards are only blocks */
  function placeFlags() {
    var s = S; if (!s.flagSel) return;
    var cur = s.cur >= 0 ? s.hits[s.cur] : null;
    flag(s.flagSel, s.lod === 2 && s.sel && s.sel.on ? s.sel : null);
    flag(s.flagCur, s.lod === 2 && cur && cur.on && cur !== s.sel ? cur : null);
  }
  function flag(el, n) {
    if (!n) { if (!el.hidden) el.hidden = true; return; }
    if (el.ocFor !== n) { el.ocFor = n; el.firstChild.textContent = n.p.name; }
    if (el.hidden) el.hidden = false;
    el.style.transform = 'translate(' + (n.px + W / 2) + 'px,' + n.py + 'px) scale(' + (1 / S.z).toFixed(4) + ') translate(-50%,-100%)';
  }

  /* ---------- key plan: the whole sheet in a corner, with the window drawn on it ---------- */
  function drawKey() {
    var s = S, small = s.vw < 520, maxW = small ? 108 : 172, maxH = small ? 72 : 104, i, n;
    var k = Math.min(maxW / s.box.w, maxH / s.box.h), w = Math.max(20, Math.round(s.box.w * k)), h = Math.max(14, Math.round(s.box.h * k));
    var dpr = Math.min(2, window.devicePixelRatio || 1), cv = s.keyCv;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    s.keyK = k;
    var g = cv.getContext && cv.getContext('2d'); if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var ink = '';
    try { ink = getComputedStyle(s.root).getPropertyValue('--ink').trim(); } catch (e) { /* keep the level color */ }
    for (i = 0; i < s.vis.length; i++) {
      n = s.vis[i];
      g.globalAlpha = s.active && !n.hit && n !== s.sel ? 0.22 : 1;
      g.fillStyle = n === s.sel && ink ? ink : OS.level(n.p.level).color;
      g.fillRect(n.x * k, n.y * k, Math.max(1.5, W * k), Math.max(1, n.h * k - 0.4));
    }
    g.globalAlpha = 1;
  }

  /* ---------- collapse and expand ---------- */
  function reveal(n) { var changed = false; for (var a = n.parent; a; a = a.parent) if (a.collapsed) { a.collapsed = false; syncToggle(a); changed = true; } return changed; }
  function stopTween() {
    var s = S, tw = s && s.tween; if (!tw) return;
    cancelAnimationFrame(tw.raf); s.tween = null;
    s.tx += tw.dx * (1 - tw.e); s.ty += tw.dy * (1 - tw.e);
    paint(); apply();
  }
  /* lay the chart out again after teams were opened or closed. anchor: the card that must not move on
     screen. glide: cards slide to their new places instead of jumping. */
  function relayout(anchor, glide) {
    var s = S, i, n, a;
    stopAnim(); stopTween(); hideTip();
    var ax = anchor ? anchor.x : 0, ay = anchor ? anchor.y : 0, ow = s.box.w, oh = s.box.h;
    for (i = 0; i < s.nodes.length; i++) { n = s.nodes[i]; n.ox = n.px; n.oy = n.py; n.was = n.on; }
    compute();
    var dx = anchor ? (ax - anchor.x) * s.z : 0, dy = anchor ? (ay - anchor.y) * s.z : 0;
    syncFoldAll(); markHidden();
    if (!glide || still()) { paint(); s.tx += dx; s.ty += dy; apply(); return; }
    var moving = [];
    for (i = 0; i < s.nodes.length; i++) {
      n = s.nodes[i];
      if (!n.on && !n.was) continue;
      n.fade = 0;
      if (n.on && !n.was) {          // appears: unfolds from the manager that was already on the sheet
        for (a = n.parent; a && !a.was; a = a.parent) { /* climb */ }
        n.ox = a ? a.ox : n.x; n.oy = a ? a.oy : n.y; n.fade = 1;
        n.el.style.opacity = '0'; n.el.hidden = false;
      } else if (!n.on) {            // disappears: folds into the manager that stays
        for (a = n.parent; a && !a.on; a = a.parent) { /* climb */ }
        n.ex = a ? a.x : n.ox; n.ey = a ? a.y : n.oy; n.fade = -1;
      }
      if (n.tog) n.el.classList.toggle('oc-node--mid', !!(n.spread && n.nb));
      moving.push(n);
    }
    sizeSheet(Math.max(ow, s.box.w), Math.max(oh, s.box.h));
    var tw = (s.tween = { nodes: moving, dx: dx, dy: dy, e: 0, t0: 0, raf: 0 });
    function frame(now) {
      if (S !== s || s.tween !== tw) return;
      if (!tw.t0) tw.t0 = now;
      var t = Math.min(1, (now - tw.t0) / 260), e = OS.easeInOut(t), j, m, gx, gy;
      for (j = 0; j < moving.length; j++) {
        m = moving[j]; gx = m.on ? m.x : m.ex; gy = m.on ? m.y : m.ey;
        m.px = m.ox + (gx - m.ox) * e; m.py = m.oy + (gy - m.oy) * e;
        m.el.style.transform = 'translate(' + m.px.toFixed(1) + 'px,' + m.py.toFixed(1) + 'px)';
        if (m.fade) m.el.style.opacity = (m.fade > 0 ? e : 1 - e).toFixed(2);
      }
      s.tx += tw.dx * (e - tw.e); s.ty += tw.dy * (e - tw.e); tw.e = e;
      drawLinks(); drawChain(); placeFlags();
      if (t >= 1) { stopTween(); return; }
      apply();
      tw.raf = requestAnimationFrame(frame);
    }
    tw.raf = requestAnimationFrame(frame);
  }
  function toggle(n) {
    if (!n || !n.kids.length) return;
    n.collapsed = !n.collapsed; syncToggle(n);
    S.fitted = false;
    relayout(n, true);
  }
  function foldAll() {
    var s = S, open = s.anyFolded, i, n;
    for (i = 0; i < s.nodes.length; i++) { n = s.nodes[i]; if (n.kids.length && n !== s.top && n.collapsed === open) { n.collapsed = !open; syncToggle(n); } }
    relayout(null, false);
    fitView(false);
  }

  /* ---------- search and level highlight ---------- */
  function runFilter(quiet) {
    var s = S, terms = norm(s.input.value).split(/\s+/).filter(Boolean), anyLv = false, i, j, n, hit, k;
    for (k in s.levels) if (s.levels[k]) anyLv = true;
    var active = terms.length > 0 || anyLv;
    s.hits = []; s.cur = -1;
    for (i = 0; i < s.nodes.length; i++) {
      n = s.nodes[i];
      hit = active && (!anyLv || !!s.levels[n.p.level]);
      for (j = 0; hit && j < terms.length; j++) if (n.hay.indexOf(terms[j]) < 0) hit = false;
      if (hit !== n.hit) { n.hit = hit; n.el.classList.toggle('is-hit', hit); }
      if (n.cur) { n.cur = false; n.el.classList.remove('is-cur'); }
      if (hit) s.hits.push(n);
    }
    s.active = active;
    s.root.classList.toggle('oc--filter', active);
    s.count.textContent = !active ? '' : s.hits.length ? s.hits.length + ' of ' + s.nodes.length : 'No match';
    s.count.classList.toggle('is-none', active && !s.hits.length);
    s.clear.hidden = !s.input.value;
    markHidden();
    if (!quiet) { drawKey(); placeFlags(); }
  }
  /* a collapsed team that hides matches says so on its toggle */
  function markHidden() {
    var s = S, i, n, a;
    for (i = 0; i < s.nodes.length; i++) if (s.nodes[i].hin) { s.nodes[i].hin = false; s.nodes[i].el.classList.remove('has-hit'); }
    if (!s.active) return;
    for (i = 0; i < s.hits.length; i++) {
      n = s.hits[i]; if (n.on) continue;
      for (a = n.parent; a && !a.on; a = a.parent) { /* climb to the collapsed manager that is still on the sheet */ }
      if (a && !a.hin) { a.hin = true; a.el.classList.add('has-hit'); }
    }
  }
  function jump(dir) {
    var s = S; if (!s.hits.length) return;
    if (s.cur >= 0 && s.hits[s.cur]) { s.hits[s.cur].cur = false; s.hits[s.cur].el.classList.remove('is-cur'); }
    s.cur = s.cur < 0 ? (dir > 0 ? 0 : s.hits.length - 1) : (s.cur + dir + s.hits.length) % s.hits.length;
    var n = s.hits[s.cur];
    if (reveal(n)) relayout(null, false);
    n.cur = true; n.el.classList.add('is-cur');
    s.count.textContent = (s.cur + 1) + ' of ' + s.hits.length;
    centerOn(n, Math.max(s.z, Z_READ * 0.9), true);
    placeFlags();
  }
  function setLevel(id, on, quiet) {
    var s = S, i, b;
    s.levels[id] = on;
    for (i = 0; i < s.lvBtns.length; i++) { b = s.lvBtns[i]; if (b.getAttribute('data-oc-level') === id) b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (!quiet) runFilter();
  }

  /* ---------- selection ---------- */
  function setSelected(id, quiet) {
    var s = S, n = id != null ? s.byId[id] : null, i, a;
    for (i = 0; i < s.chain.length; i++) s.chain[i].el.classList.remove('is-sel', 'is-chain');
    s.sel = n || null; s.chain = [];
    for (a = n; a; a = a.parent) { s.chain.push(a); a.el.classList.add(a === n ? 'is-sel' : 'is-chain'); }
    markOutside();
    if (!quiet) { drawChain(); drawHover(); drawKey(); placeFlags(); }
  }

  /* ---------- tooltip ---------- */
  function tipHtml(n) {
    var p = n.p, lv = OS.level(p.level), m = n.parent ? n.parent.p : null, d = n.dept;
    var now = p.task || ACT[p.activity] || 'Working';
    var rows = [
      ['Department', d ? esc(d.name) : 'None'],
      ['Level', '<i class="lvdot lv-' + esc(lv.id) + '"></i>' + esc(lv.name)],
      ['Doing now', esc(now)],
      ['Reports to', m ? esc(m.name) + '<span class="muted">, ' + esc(m.title) + '</span>' : 'Nobody. This is the top of the organization.'],
      ['Direct reports', n.kids.length ? n.kids.length + (n.size > n.kids.length ? '<span class="muted"> of ' + n.size + ' people below</span>' : '') : 'None']
    ];
    if (p.salary) rows.push(['Pay in Portugal', esc(OS.fmtSalary(p.salary)) + '<span class="muted"> a year, estimate</span>']);
    if (p.ai && typeof p.ai.hours === 'number') rows.push(['AI could take', esc(String(p.ai.hours)) + ' hours a week' + (p.ai.first ? '<span class="muted">: ' + esc(p.ai.first.charAt(0).toLowerCase() + p.ai.first.slice(1)) + '</span>' : '')]);
    if (p.isYou) rows.unshift(['Marked', esc(p.youNote || 'Your future seat')]);
    var h = '<div class="oc-tip__name">' + esc(p.name) + '</div><div class="oc-tip__title">' + esc(p.title) + '</div><dl class="oc-tip__rows">';
    for (var i = 0; i < rows.length; i++) h += '<dt class="kicker">' + rows[i][0] + '</dt><dd>' + rows[i][1] + '</dd>';
    return h + '</dl>';
  }
  function showTip(n) {
    var s = S; if (!s || !n || !n.on) return;
    clearTimeout(s.tipTimer);
    s.tipFor = n;
    s.tip.innerHTML = tipHtml(n);
    s.tip.hidden = false;
    var r = n.card.getBoundingClientRect(), o = s.root.getBoundingClientRect();
    var tw = s.tip.offsetWidth, th = s.tip.offsetHeight, gap = 8;
    var x = r.left - o.left + r.width / 2 - tw / 2, y = r.bottom - o.top + gap;
    if (y + th > o.height - 6) y = r.top - o.top - th - gap;
    if (y < 6) y = Math.max(6, o.height - th - 6);
    x = Math.max(6, Math.min(o.width - tw - 6, x));
    s.tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    drawHover();
  }
  function hideTip() {
    var s = S; if (!s) return;
    clearTimeout(s.tipTimer);
    if (s.tipFor) { s.tipFor = null; s.tip.hidden = true; if (s.svg) drawHover(); }
  }
  function tipSoon(n) {
    var s = S;
    if (s.tipFor === n || s.tipNext === n) return;
    clearTimeout(s.tipTimer);
    s.tipNext = n;
    s.tipTimer = setTimeout(function () { if (S === s) { s.tipNext = null; showTip(n); } }, s.tipFor ? 50 : 150);
  }
  function nodeOf(target) {
    var c = target && target.closest ? target.closest('.oc-card') : null;
    return c ? S.byId[+c.getAttribute('data-oc-id')] || null : null;
  }

  /* ---------- events ---------- */
  function wire() {
    var s = S, v = s.view;
    function on(el, type, fn, opt) { el.addEventListener(type, fn, opt || false); s.off.push(function () { el.removeEventListener(type, fn, opt || false); }); }

    /* pan with one pointer, pinch with two */
    on(v, 'pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      stopAnim();
      s.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(s.ptrs);
      clearTimeout(s.holdTimer);
      if (ids.length === 1) {
        s.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: s.tx, ty: s.ty, moved: false }; s.dragged = false; s.pinch = null;
        /* touch has no hover: holding a finger on a card shows its details instead of selecting it */
        var held = e.pointerType !== 'mouse' ? nodeOf(e.target) : null;
        hideTip();
        if (held) s.holdTimer = setTimeout(function () { if (S === s && s.drag && !s.drag.moved) { s.dragged = true; showTip(held); } }, 480);
      } else if (ids.length === 2) startPinch();
    });
    function startPinch() {
      var ids = Object.keys(s.ptrs), a = s.ptrs[ids[0]], b = s.ptrs[ids[1]], r = v.getBoundingClientRect();
      s.pinch = { d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top, z: s.z, tx: s.tx, ty: s.ty, left: r.left, top: r.top };
      s.drag = null; s.dragged = true; hideTip();
      ids.forEach(function (id) { try { v.setPointerCapture(+id); } catch (err) { /* pointer already gone */ } });
    }
    on(v, 'pointermove', function (e) {
      var p = s.ptrs[e.pointerId];
      if (!p) { if (e.pointerType === 'mouse') { var n = nodeOf(e.target); if (n) tipSoon(n); else if (s.tipFor || s.tipNext) { s.tipNext = null; hideTip(); } } return; }
      p.x = e.clientX; p.y = e.clientY;
      if (s.pinch) {
        var ids = Object.keys(s.ptrs); if (ids.length < 2) return;
        var a = s.ptrs[ids[0]], b = s.ptrs[ids[1]], q = s.pinch;
        var z = clampZ(q.z * Math.hypot(a.x - b.x, a.y - b.y) / q.d);
        var mx = (a.x + b.x) / 2 - q.left, my = (a.y + b.y) / 2 - q.top;
        s.tx = mx - (q.mx - q.tx) * (z / q.z); s.ty = my - (q.my - q.ty) * (z / q.z); s.z = z; s.fitted = false;
        queue();
      } else if (s.drag && s.drag.id === e.pointerId) {
        var dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y;
        if (!s.drag.moved && dx * dx + dy * dy > 20) {
          s.drag.moved = true; s.dragged = true; clearTimeout(s.holdTimer); hideTip();
          try { v.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
          v.classList.add('is-drag');
        }
        if (s.drag.moved) { s.tx = s.drag.tx + dx; s.ty = s.drag.ty + dy; s.fitted = false; queue(); }
      }
    });
    function end(e) {
      if (!s.ptrs[e.pointerId]) return;
      delete s.ptrs[e.pointerId];
      clearTimeout(s.holdTimer);
      var ids = Object.keys(s.ptrs);
      if (s.pinch) {
        s.pinch = null;
        if (ids.length === 1) { var p = s.ptrs[ids[0]]; s.drag = { id: +ids[0], x: p.x, y: p.y, tx: s.tx, ty: s.ty, moved: true }; }
      } else if (s.drag && s.drag.id === e.pointerId) s.drag = null;
      if (!ids.length) v.classList.remove('is-drag');
    }
    on(v, 'pointerup', end); on(v, 'pointercancel', end);
    on(v, 'pointerleave', function (e) { if (e.pointerType === 'mouse' && !s.drag) { s.tipNext = null; hideTip(); } });

    /* a drag (or a long press) that started on a card must not select that person */
    on(v, 'click', function (e) {
      if (s.dragged) { s.dragged = false; e.stopPropagation(); e.preventDefault(); return; }
      var t = e.target.closest('[data-oc-tog]');
      if (t) { toggle(s.byId[+t.getAttribute('data-oc-tog')]); return; }
      t = e.target.closest('[data-oc-id]');
      if (t) pick(+t.getAttribute('data-oc-id'));
    }, true);
    on(v, 'contextmenu', function (e) { if (s.tipFor && e.target.closest('.oc-card')) e.preventDefault(); });

    on(v, 'wheel', function (e) {
      e.preventDefault();
      stopAnim();
      var r = v.getBoundingClientRect();
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? s.vh : 1);
      zoomAt(e.clientX - r.left, e.clientY - r.top, s.z * Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0018)));
    }, { passive: false });

    /* keyboard focus: show the tooltip and keep the focused card in the window */
    on(v, 'focusin', function (e) {
      var n = nodeOf(e.target), fv = true;
      if (!n) return;
      try { fv = e.target.matches(':focus-visible'); } catch (err) { /* old browser: treat as keyboard focus */ }
      if (!fv) return;
      v.scrollLeft = 0; v.scrollTop = 0;
      ensureVisible(n);
      clearTimeout(s.tipTimer);
      s.tipTimer = setTimeout(function () { if (S === s && document.activeElement === n.card) showTip(n); }, 190);
    });
    on(v, 'focusout', function () { s.tipNext = null; hideTip(); });
    on(v, 'scroll', function () { v.scrollLeft = 0; v.scrollTop = 0; });

    /* key plan: press or drag on it to move the window there */
    function keyGo(e) {
      var r = s.keyCv.getBoundingClientRect(); if (!s.keyK || !r.width) return;
      stopAnim();
      s.tx = s.vw / 2 - ((e.clientX - r.left) / s.keyK) * s.z; s.ty = s.vh / 2 - ((e.clientY - r.top) / s.keyK) * s.z; s.fitted = false;
      queue();
    }
    on(s.key, 'pointerdown', function (e) { s.keyDrag = true; try { s.key.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } keyGo(e); e.preventDefault(); });
    on(s.key, 'pointermove', function (e) { if (s.keyDrag) keyGo(e); });
    on(s.key, 'pointerup', function () { s.keyDrag = false; });
    on(s.key, 'pointercancel', function () { s.keyDrag = false; });

    on(s.root, 'click', function (e) {
      var t = e.target.closest('[data-oc-act],[data-oc-level],[data-ref]');
      if (!t) return;
      if (t.hasAttribute('data-ref')) { setTimeout(OC.close, 0); return; }   // the shared link handler locates them
      if (t.hasAttribute('data-oc-level')) { var id = t.getAttribute('data-oc-level'); setLevel(id, !s.levels[id]); return; }
      var act = t.getAttribute('data-oc-act');
      if (act === 'in') zoomStep(1.35);
      else if (act === 'out') zoomStep(1 / 1.35);
      else if (act === 'fit') fitView(true);
      else if (act === 'one') zoomTo(1);
      else if (act === 'fold') foldAll();
      else if (act === 'clear') { s.input.value = ''; runFilter(); s.input.focus(); }
    });

    on(s.input, 'input', function () { runFilter(); });
    /* keys work from anywhere in the dialog, also while the close button has the focus */
    on(s.ov.panel, 'keydown', function (e) {
      var k = e.key, inField = e.target === s.input;
      if (k === 'Escape' || k === 'Tab') return;
      e.stopPropagation();   // nothing behind the dialog should react to keys typed here
      if (inField) { if (k === 'Enter') { e.preventDefault(); jump(e.shiftKey ? -1 : 1); } return; }
      if (e.metaKey || e.ctrlKey || e.altKey || !s.svg) return;
      var step = e.shiftKey ? 240 : 80, used = true;
      if (k === 'ArrowLeft') panBy(step, 0);
      else if (k === 'ArrowRight') panBy(-step, 0);
      else if (k === 'ArrowUp') panBy(0, step);
      else if (k === 'ArrowDown') panBy(0, -step);
      else if (k === '+' || k === '=') zoomStep(1.35);
      else if (k === '-' || k === '_') zoomStep(1 / 1.35);
      else if (k === '0') fitView(true);
      else if (k === '/') { s.input.focus(); s.input.select(); }
      else { used = false; if (k.length === 1 && /[a-z]/i.test(k)) s.input.focus(); }   // typing a name anywhere starts a search
      if (used) e.preventDefault();
    });
    /* Escape empties the search first; the next Escape closes the overlay (the shell does that) */
    on(window, 'keydown', function (e) {
      if (e.key === 'Escape' && S === s && e.target === s.input && s.input.value) { e.stopPropagation(); e.preventDefault(); s.input.value = ''; runFilter(); }
    }, true);

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { onResize(); });
      ro.observe(v);
      s.off.push(function () { ro.disconnect(); });
    } else on(window, 'resize', onResize);
    if (document.fonts && document.fonts.addEventListener) on(document.fonts, 'loadingdone', function () { remeasure(); });
  }

  function onResize() {
    var s = S; if (!s || !s.top) return;
    var w = s.vw, h = s.vh;
    readSize();
    if (Math.abs(w - s.vw) < 2 && Math.abs(h - s.vh) < 2) return;
    stopTween();
    if (s.fitted) { chooseSpread(); layout(); fitView(false); } else { drawKey(); apply(); }
  }
  /* web fonts that arrive late can change how titles wrap: measure the cards again */
  function remeasure() {
    var s = S; if (!s || !s.top) return;
    var i, n, h, changed = false;
    stopTween();
    for (i = 0; i < s.nodes.length; i++) if (!s.nodes[i].on) s.nodes[i].el.hidden = false;
    for (i = 0; i < s.nodes.length; i++) { n = s.nodes[i]; h = n.el.offsetHeight || n.h; if (h !== n.h) { n.h = h; changed = true; } }
    for (i = 0; i < s.nodes.length; i++) if (!s.nodes[i].on) s.nodes[i].el.hidden = true;
    if (!changed) return;
    fitPlates();
    var c = s.sel && s.sel.on ? s.sel : s.top, cx = c.x, cy = c.y;
    if (s.fitted) { chooseSpread(); layout(); fitView(false); }
    else { layout(); s.tx += (cx - c.x) * s.z; s.ty += (cy - c.y) * s.z; apply(); }
  }

  function pick(id) {
    OC.close();
    if (OS.selectPerson) OS.selectPerson(id, { locate: true });
  }

  function teardown() {
    var s = S; if (!s) return;
    S = null;
    if (s.anim) cancelAnimationFrame(s.anim);
    if (s.raf) cancelAnimationFrame(s.raf);
    if (s.tween) cancelAnimationFrame(s.tween.raf);
    clearTimeout(s.tipTimer); clearTimeout(s.holdTimer);
    s.off.forEach(function (f) { f(); });
  }

  /* ---------- public ---------- */
  /* opts, all optional: personId (center on this employee instead of the selected one), query (text for
     the search field), level (a level id to highlight), collapsed (ids of managers to start collapsed),
     fit (true: show the whole chart even when someone is selected) */
  OC.open = function (opts) {
    if (!OS.ui || !OS.ui.overlay) return OC;
    var root = chrome();
    var ov = OS.ui.overlay({ id: 'orgchart', title: 'Org chart', sub: '', body: root, wide: true, onClose: teardown });
    ov.body.classList.add('oc-body');
    S = {
      ov: ov, root: root, off: [], ptrs: {}, levels: {}, drag: null, pinch: null, dragged: false, tween: null,
      view: root.querySelector('.oc-view'), grid: root.querySelector('.oc-grid'), layer: root.querySelector('.oc-layer'),
      input: root.querySelector('.oc-search__input'), count: root.querySelector('.oc-search__count'), clear: root.querySelector('.oc-search__clear'),
      lvBtns: Array.prototype.slice.call(root.querySelectorAll('.oc-lv')), foldBtn: root.querySelector('.oc-fold'),
      ctl: root.querySelector('.oc-ctl'), pct: root.querySelector('.oc-ctl__pct'),
      key: root.querySelector('.oc-key'), keyCv: root.querySelector('.oc-key canvas'), keyWin: root.querySelector('.oc-key__win'), keyK: 0, keyOn: false, keyDrag: false,
      out: root.querySelector('.oc-out'), outList: root.querySelector('.oc-out__list'),
      tip: root.querySelector('.oc-tip'), tipFor: null, tipNext: null, tipTimer: 0, holdTimer: 0,
      svg: null, flagSel: null, flagCur: null,
      z: 1, tx: 0, ty: 0, zShown: -1, zGoal: 0, lod: -1, fitted: true, anim: 0, raf: 0, vw: 0, vh: 0, active: false, anyFolded: false,
      world: null, wrap: 0, nodes: [], byId: {}, vis: [], chain: [], hits: [], cur: -1, sel: null, top: null, box: { w: 1, h: 1 }
    };
    wire();
    build(opts);
    return OC;
  };
  OC.close = function () { if (S) S.ov.close(); };
  OC.isOpen = function () { return !!S; };

  OS.bus.on('world:built', function () { if (S) build({ fit: true }); });
  OS.bus.on('person:selected', function (e) { if (S && S.top) setSelected(e && e.id != null ? e.id : null); });
  OS.bus.on('theme:changed', function () { if (S && S.top) drawKey(); });
})();
