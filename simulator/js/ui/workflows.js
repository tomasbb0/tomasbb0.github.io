/* Cutaway: the workflow panel.
   For every manual workflow of a department it shows the current AI solution and the time it saves,
   as one before and after picture. It also draws the card for an outside party and the card for one
   document caught in satellite view.

     OS.Workflows.renderDept(container, deptId, { openWfId, heading })   -> { destroy(), open(wfId) }
                                        heading: false leaves out the department name, for a host that prints it
     OS.Workflows.renderStakeholder(container, stakeholderId)   -> { destroy() }
     OS.Workflows.renderFlow(container, flow)                   -> { destroy() }
     OS.Workflows.summary(deptId)                               -> { count, avgPct, bestWf }   bestWf: raw workflow or null
     OS.Workflows.openLarge(wfId)                               one workflow in a large window, renderOne(container, wfId) without it
     OS.Workflows.cases(orgId, cb)                              the long explanations of a company, loaded when first needed

   Each render call owns its container: it replaces what is in it, and rendering again into the same
   container retires the previous view. A view redraws itself when the world is rebuilt.
   Layout follows the width of that container, never the window: from 400 px the manual and AI lists sit
   side by side, from 600 px the bars and the big figure share a row (css/workflows.css).
   The header of an open card stays pinned while its body scrolls; set --wf-sticky-top on the container
   if something of the HUD is pinned above it.
   Every number shown is an estimate from the dataset and is labeled as one. Bar lengths are the exact
   ratio of the two times; printed times go through OS.fmtTime. */
(function () {
  'use strict';
  var OS = (window.OS = window.OS || {});
  var W = (OS.Workflows = OS.Workflows || {});
  var esc = OS.esc;

  var COLS_AT = 400;     // container width from which "By hand today" and "With AI" sit side by side
  var WIDE_AT = 600;     // container width of the pane layout
  var REVEAL_MS = 1100;  // the one animation: both bars are drawn at the same speed, once, when a card opens

  var uid = 0;
  var played = {};       // org id | workflow id -> true once its bars have been drawn in this session
  var mounted = typeof WeakMap === 'function' ? new WeakMap() : null;

  function icon(name, size) { return OS.ui.icon(name, size); }

  /* ---------- time and saving ---------- */

  var IN_MIN = { min: 1, h: 60, days: 480 };   // only used if a dataset mixes units; a day is a working day

  function shown(v) { return Math.round(v * 10) / 10; }   // a value as OS.fmtTime prints it

  /* the two times of a workflow on one scale. fHand and fAi are fractions of the longer one, unrounded. */
  function compare(wf) {
    var m = wf && wf.manual && wf.manual.time, a = wf && wf.ai && wf.ai.time;
    if (!m || !a || !(m.value > 0) || !(a.value > 0)) return null;
    var ai = a;
    if (a.unit !== m.unit && IN_MIN[a.unit] && IN_MIN[m.unit]) ai = { value: a.value * IN_MIN[a.unit] / IN_MIN[m.unit], unit: m.unit, per: a.per };
    var scale = Math.max(m.value, ai.value);
    var saved = shown(shown(m.value) - shown(ai.value));   // from the two times as printed, so the sum on screen adds up
    return {
      hand: m, ai: ai, per: m.per || a.per || '', scale: scale, unit: m.unit,
      fHand: m.value / scale, fAi: ai.value / scale,
      saved: saved > 0 ? { value: saved, unit: m.unit } : null
    };
  }

  /* round-number ticks for the shared scale: at most six intervals, from zero, never past the longer time */
  function ticks(max) {
    if (!(max > 0)) return [];
    var pow = Math.pow(10, Math.floor(Math.log(max / 6) / Math.LN10)), mult = [1, 2, 5, 10, 20], step = 0, out = [];
    for (var i = 0; i < mult.length && !step; i++) if (max / (mult[i] * pow) <= 6.0001) step = mult[i] * pow;
    if (!step) step = max;
    for (var k = 0; k * step <= max * 1.0001 && k < 12; k++) out.push({ value: shown(k * step), at: Math.min(1, k * step / max) });
    return out;
  }
  function pctOf(wf) {
    var s = wf && wf.saving;
    if (s && typeof s.pct === 'number' && isFinite(s.pct)) return s.pct;
    var c = compare(wf);
    return c ? Math.round((1 - c.ai.value / c.hand.value) * 100) : 0;
  }
  function figure(pct) { return (pct > 0 ? '-' : pct < 0 ? '+' : '') + Math.abs(pct) + '%'; }
  function width(f) { return Math.round(f * 100000) / 1000 + '%'; }

  /* saving.perWeek ("about 10 hours per intake specialist") as a sentence:
     "Saves about 10 hours a week per intake specialist." The dataset's words are kept, only "a week" is placed. */
  function weekSentence(perWeek) {
    var s = String(perWeek == null ? '' : perWeek).replace(/^\s+|[\s.]+$/g, '');
    if (!s) return '';
    var m = /^(about\s+)?((?:\d[\d.,]*|half an?|an?)(?:\s+to\s+\d[\d.,]*)?\s+(?:hours?|minutes?|days?))(\s+(?:a|per|each|every)\s+week)?\b(.*)$/i.exec(s);
    if (!m) return 'Saves ' + esc(s) + (/\bweek(ly)?\b/i.test(s) ? '' : ' a week') + '.';
    var rest = m[4] || '', said = !!m[3] || /\bweek(ly)?\b/i.test(rest);
    return 'Saves <b>' + esc((m[1] || '') + m[2] + (m[3] || (said ? '' : ' a week'))) + '</b>' + esc(rest) + '.';
  }

  /* ---------- world lookups ---------- */

  function findDept(world, deptId) {
    var d = world.deptById[deptId];
    if (d) return { id: d.id, name: d.name, purpose: d.purpose, workflows: d.workflows || [], present: true, floor: d.floor, floors: d.floors && d.floors.length ? d.floors : [d.floor], headId: d.headId };
    var raw = (world.org.departments || []).filter(function (x) { return x.id === deptId; })[0];
    return raw ? { id: raw.id, name: raw.name, purpose: raw.purpose, workflows: raw.workflows || [], present: false, floor: -1, headId: null } : null;
  }
  function floorWords(world, idx) {
    var f = world.floors[idx];
    return !f ? '' : f.label === 'G' ? 'the ground floor' : 'floor ' + f.label;
  }
  /* several floors at once (a corporation's department, or visitors spread over it): 'floors 4 and 5', 'floors G to 2' */
  function floorsWords(world, list) {
    var seen = {}, idx = (list || []).filter(function (i) { if (seen[i] || !world.floors[i]) return false; seen[i] = 1; return true; }).sort(function (a, b) { return a - b; });
    if (idx.length < 2) return idx.length ? floorWords(world, idx[0]) : '';
    var labels = idx.map(function (i) { return world.floors[i].label; });
    var run = idx[idx.length - 1] - idx[0] === idx.length - 1;
    if (idx.length === 2) return 'floors ' + labels[0] + ' and ' + labels[1];
    return 'floors ' + (run ? labels[0] + ' to ' + labels[labels.length - 1] : labels.slice(0, -1).join(', ') + ' and ' + labels[labels.length - 1]);
  }
  function vacant(world, ent) { return ent.kind === 'role' && !ent.people.length; }

  /* what kind of handoff one raw flow is, seen from the department that owns the workflow */
  function handoff(world, f, ownDeptId) {
    var a = world.entity(f.from), b = world.entity(f.to), tags = [];
    var aOut = a.kind === 'stakeholder', bOut = b.kind === 'stakeholder';
    if (aOut) tags.push({ kind: 'outside', text: 'From outside' });
    if (bOut) tags.push({ kind: 'outside', text: 'To outside' });
    if (a.kind === 'role' && b.kind === 'role') {
      if (a.deptId !== b.deptId) tags.push({ kind: 'cross', text: a.deptId === ownDeptId ? 'To ' + b.deptName : b.deptId === ownDeptId ? 'From ' + a.deptName : a.deptName + ' to ' + b.deptName });
      else if (a.deptId !== ownDeptId) tags.push({ kind: 'cross', text: 'In ' + a.deptName });
    } else if (aOut !== bOut) {
      var inside = aOut ? b : a;
      if (inside.kind === 'role' && inside.deptId !== ownDeptId) tags.push({ kind: 'cross', text: 'Handled in ' + inside.deptName });
    }
    return { from: a, to: b, tags: tags, outside: aOut || bOut, cross: tags.some(function (t) { return t.kind === 'cross'; }) };
  }

  /* ---------- shared pieces of markup ---------- */

  function sectionLabel(text, iconName, tag) {
    return '<' + (tag || 'h4') + ' class="wf-lab">' + (iconName ? icon(iconName, 13) : '') + '<span>' + esc(text) + '</span></' + (tag || 'h4') + '>';
  }
  function emptyNote(text) { return '<div class="wf-pad"><p class="wf-empty">' + esc(text) + '</p></div>'; }

  /* the compact pair of bars: same scale, same unit, no minimum width */
  function miniHTML(c) {
    if (!c) return '';
    return '<span class="wf-mini">' +
      '<span class="wf-mini__track"><i style="width:' + width(c.fHand) + '"></i></span>' +
      '<span class="wf-mini__t num"><span class="sr-only">By hand </span>' + esc(OS.fmtTime(c.hand)) + '</span>' +
      '<span class="wf-mini__track wf-mini__track--ai"><i style="width:' + width(c.fAi) + '"></i></span>' +
      '<span class="wf-mini__t wf-mini__t--ai num"><span class="sr-only">, with AI </span>' + esc(OS.fmtTime(c.ai)) + '<span class="sr-only">' + (c.per ? ' per ' + esc(c.per) : '') + '. </span></span>' +
      '</span>';
  }
  function figureHTML(pct, cls) {
    return '<span class="' + cls + ' num"><span aria-hidden="true">' + esc(figure(pct)) + '</span><span class="sr-only">Estimated saving ' + esc(Math.abs(pct)) + ' percent</span></span>';
  }
  function stamp(text, kind, iconName) {
    return '<span class="wf-stamp' + (kind ? ' wf-stamp--' + kind : '') + '">' + (iconName ? icon(iconName, 11) : '') + '<span>' + esc(text) + '</span></span>';
  }
  /* a row that opens a workflow: its name, optionally the two small bars, and the estimated saving */
  function wfRefHTML(wf, o) {
    var inner = '<span class="wf-ref__main">' + (o.kicker ? '<span class="wf-ref__k">' + esc(o.kicker) + '</span>' : '') +
      '<span class="wf-ref__name">' + esc((o.prefix || '') + wf.name) + '<span class="sr-only">. </span></span>' + (o.bars ? miniHTML(compare(wf)) : '') + '</span>' +
      '<span class="wf-card__fig">' + figureHTML(pctOf(wf), 'wf-card__pct') + '<span class="wf-card__est" aria-hidden="true">Estimate</span></span>';
    if (o.off) return '<div class="wf-ref wf-ref--off">' + inner + '</div>';
    return '<button type="button" class="wf-ref" data-workflow="' + esc(wf.id) + '" title="Open this workflow">' + inner +
      '<span class="wf-ref__go" aria-hidden="true">' + icon('chevRight', 16) + '</span></button>';
  }
  /* from pill, arrow, to pill; the arrow never ends a line on its own */
  function routeHTML(fromHTML, toHTML) {
    return '<span class="wf-route">' + fromHTML + '<span class="wf-route__to"><span class="wf-route__arrow" aria-hidden="true">' + icon('arrowRight', 14) + '</span><span class="sr-only"> to </span>' + toHTML + '</span></span>';
  }

  /* ---------- the before and after visual ---------- */

  function heroHTML(wf, c) {
    var pct = pctOf(wf), week = weekSentence(wf.saving && wf.saving.perWeek);
    if (!c) {
      return '<div class="wf-ba wf-ba--bare"><div class="wf-ba__result">' + bigFigure(pct) + '<div class="wf-ba__note"><span class="wf-ba__k">' + (pct > 0 ? 'Est. time saved' : 'Est. change in time') + '</span></div></div>' +
        (week ? '<p class="wf-ba__week">' + icon('clock', 14) + '<span>' + week + '</span></p>' : '') + '</div>';
    }
    var per = c.per ? ' per ' + esc(c.per) : '';
    function row(kind, who, t, f, cut) {
      return '<div class="wf-ba__row wf-ba__row--' + kind + '">' +
        '<div class="wf-ba__lab"><span class="wf-ba__who">' + icon(kind === 'ai' ? 'sparkle' : 'hand', 14) + '<span>' + who + '</span></span>' +
        '<span class="wf-ba__time"><b class="wf-ba__val num">' + esc(OS.fmtTime(t)) + '</b>' + per + '</span></div>' +
        '<div class="wf-ba__track" aria-hidden="true"><i class="wf-ba__bar" style="width:' + width(f) + '"></i>' + (cut || '') + '</div></div>';
    }
    var gap = c.fHand - c.fAi;   // the part of the scale that is no longer spent; it is named where the word fits
    var cut = gap > 0 ? '<i class="wf-ba__cut" style="left:' + width(c.fAi) + ';width:' + width(gap) + '">' + (gap >= 0.25 ? '<b>Saved</b>' : '') + '</i>' : '';
    return '<div class="wf-ba" data-hand="' + c.fHand + '" data-ai="' + c.fAi + '" data-pct="' + esc(Math.abs(pct)) + '">' +
      '<div class="wf-ba__chart">' +
        '<div class="wf-ba__cap"><span class="wf-ba__title"><span>Before and after</span> <span class="wf-ba__what">Hands-on time</span></span>' + stamp('Estimate') + '</div>' +
        '<div class="wf-ba__rows">' + row('hand', 'By hand', c.hand, c.fHand, '') + row('ai', 'With AI', c.ai, c.fAi, cut) + '</div>' +
        axisHTML(c) +
      '</div>' +
      '<div class="wf-ba__result">' + bigFigure(pct) +
        '<div class="wf-ba__note"><span class="wf-ba__k">' + (pct > 0 ? 'Est. time saved' : 'Est. change in time') + '</span>' +
        (c.saved ? '<span class="wf-ba__less">' + esc(OS.fmtTime(c.saved)) + ' less' + per + '</span>' : '') + '</div>' +
      '</div>' +
      (week ? '<p class="wf-ba__week">' + icon('clock', 14) + '<span>' + week + '</span></p>' : '') +
    '</div>';
  }
  /* the ruler under both bars: zero at the left, round numbers, the unit on the last one.
     Every tick is drawn. A number is printed only where it has room: always if it fits the narrowest chart,
     from 400 px of container (class is-roomy) if it fits that one. Widths are estimated from the character count. */
  var AXIS_W = [220, 290], AXIS_CH = 6.3, AXIS_GAP = 8;
  function axisHTML(c) {
    var tk = ticks(c.scale), n = tk.length, out = '';
    if (n < 2) return '';
    tk.forEach(function (t, i) {
      t.text = i === n - 1 ? OS.fmtTime({ value: t.value, unit: c.unit }) : OS.fmtNum(t.value);
      t.edge = i === 0 ? 'is-first' : t.at > 0.93 ? 'is-last' : '';
      t.w = t.text.length * AXIS_CH;
    });
    function fits(w) {
      function left(t) { var x = t.at * w; return t.edge === 'is-first' ? x : t.edge === 'is-last' ? x - t.w : x - t.w / 2; }
      var end = -1e9, stop = left(tk[n - 1]);
      return tk.map(function (t, i) {
        var x0 = left(t), ok = i === 0 || i === n - 1 || (x0 >= end + AXIS_GAP && x0 + t.w <= stop - AXIS_GAP);
        if (ok) end = x0 + t.w;
        return ok;
      });
    }
    var narrow = fits(AXIS_W[0]), roomy = fits(AXIS_W[1]);
    tk.forEach(function (t, i) {
      var at = ' style="left:' + width(t.at) + '"';
      var cls = [t.edge, narrow[i] ? '' : 'is-roomy'].filter(Boolean).join(' ');
      out += '<i' + (t.edge ? ' class="' + t.edge + '"' : '') + at + '></i>' +
        (narrow[i] || roomy[i] ? '<span' + (cls ? ' class="' + cls + '"' : '') + at + '>' + esc(t.text) + '</span>' : '');
    });
    return '<div class="wf-ba__axis" aria-hidden="true">' + out + '</div>';
  }

  function bigFigure(pct) {
    var sign = pct > 0 ? '-' : pct < 0 ? '+' : '';
    return '<div class="wf-pct' + (pct > 0 ? '' : ' wf-pct--none') + ' num"><span aria-hidden="true">' + sign + '<span class="wf-pct__n">' + esc(Math.abs(pct)) + '</span><span class="wf-pct__u">%</span></span>' +
      '<span class="sr-only">Estimated saving: ' + esc(Math.abs(pct)) + ' percent ' + (pct < 0 ? 'more' : 'less') + ' time.</span></div>';
  }

  /* The one animation. Both bars are drawn from zero at the same speed, so the AI bar stops first and the
     figure counts the gap that opens between them. The finished state is what is in the markup: this only
     holds it back until the bars are on screen (a card can open below the fold, or in a panel not shown yet).
     hold: a number keeps one frame of the drawing (harness only). onStart runs when the drawing really begins. */
  function reveal(card, hold, onStart) {
    stopReveal(card);
    var ba = card.querySelector('.wf-ba');
    if (!ba || !ba.hasAttribute('data-ai')) return;
    var rows = ba.querySelector('.wf-ba__rows');
    var tracks = [].slice.call(ba.querySelectorAll('.wf-ba__track'));
    var numEl = ba.querySelector('.wf-pct__n');
    var fHand = parseFloat(ba.getAttribute('data-hand')), fAi = parseFloat(ba.getAttribute('data-ai')), pct = parseFloat(ba.getAttribute('data-pct'));
    var lo = Math.min(fHand, fAi), hi = Math.max(fHand, fAi);
    var t0 = 0, raf = 0, timer = 0, io = null, over = false;
    function paint(p) {
      var clip = 'inset(-8px ' + ((1 - p) * 100).toFixed(2) + '% -8px -2px)';
      tracks.forEach(function (t) { t.style.webkitClipPath = clip; t.style.clipPath = clip; });
      if (numEl) numEl.textContent = String(Math.round(pct * (p <= lo || hi <= lo ? 0 : Math.min(1, ((p - lo) / p) / ((hi - lo) / hi)))));
    }
    function end() {
      if (over) return;
      over = true;
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(timer);
      if (io) io.disconnect();
      tracks.forEach(function (t) { t.style.webkitClipPath = ''; t.style.clipPath = ''; });
      if (numEl) numEl.textContent = String(pct);
      card._wfStop = null;
    }
    function frame(now) {
      if (over) return;
      if (!t0) t0 = now;
      var t = (now - t0) / REVEAL_MS;
      if (t >= 1) { end(); return; }
      paint(1 - (1 - t) * (1 - t));
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (over || raf) return;
      if (io) { io.disconnect(); io = null; }
      if (onStart) onStart();
      raf = requestAnimationFrame(frame);
      timer = setTimeout(end, REVEAL_MS + 700);   // a hidden tab stops frames, never the true numbers
    }
    card._wfStop = end;
    if (typeof hold === 'number') { paint(OS.clamp(hold, 0, 1)); return; }
    paint(0);
    if (!rows || typeof IntersectionObserver !== 'function' || onScreen(rows)) { start(); return; }
    io = new IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k++) if (entries[k].isIntersecting) { start(); return; }
    }, { threshold: 0.5 });
    io.observe(rows);
  }
  /* is the middle of this element inside the window and inside whatever scrolls it */
  function onScreen(el) {
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    var mid = r.top + r.height / 2, top = 0, bottom = window.innerHeight || document.documentElement.clientHeight || 0;
    var sc = scrollerOf(el);
    if (sc) { var b = sc.getBoundingClientRect(); top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); }
    return mid >= top && mid <= bottom;
  }
  function stopReveal(card) { if (card && card._wfStop) card._wfStop(); }

  /* ---------- one workflow card ---------- */

  function stepsHTML(wf) {
    var man = (wf.manual && wf.manual.steps) || [], ai = (wf.ai && wf.ai.steps) || [];
    var nAi = ai.filter(function (s) { return s.by !== 'human'; }).length, nHuman = ai.length - nAi;
    var hand = '<section class="wf-col wf-col--hand">' +
      '<h4 class="wf-col__h"><span class="wf-col__ico">' + icon('hand', 15) + '</span><span class="wf-col__t">By hand today</span><span class="wf-col__n num">' + esc(OS.plural(man.length, 'step')) + '</span></h4>' +
      '<ol class="wf-list">' + man.map(function (s, i) {
        return '<li><span class="wf-n num" aria-hidden="true">' + (i + 1) + '</span><span class="wf-list__t">' + esc(s) + '</span></li>';
      }).join('') + '</ol>' +
      (wf.manual && wf.manual.pain ? '<p class="wf-pain"><span class="wf-pain__k">Why it hurts</span>' + esc(wf.manual.pain) + '</p>' : '') +
      '</section>';
    var withAi = '<section class="wf-col wf-col--ai">' +
      '<h4 class="wf-col__h"><span class="wf-col__ico">' + icon('sparkle', 15) + '</span><span class="wf-col__t">With AI</span><span class="wf-col__n num">' + esc(OS.plural(ai.length, 'step')) + '</span></h4>' +
      (wf.ai && wf.ai.summary ? '<p class="wf-sum">' + esc(wf.ai.summary) + '</p>' : '') +
      '<p class="wf-legend" aria-hidden="true">' +
        '<span class="wf-legend__i"><span class="wf-mark wf-mark--ai">' + icon('sparkle', 12) + '</span>' + nAi + ' by AI</span>' +
        '<span class="wf-legend__i"><span class="wf-mark wf-mark--human">' + icon('user', 12) + '</span>' + nHuman + ' by a person</span></p>' +
      '<ol class="wf-list wf-list--ai">' + ai.map(function (s) {
        var human = s.by === 'human';
        return '<li class="wf-step wf-step--' + (human ? 'human' : 'ai') + '">' +
          '<span class="wf-mark wf-mark--' + (human ? 'human' : 'ai') + '" aria-hidden="true">' + icon(human ? 'user' : 'sparkle', 12) + '</span>' +
          '<span class="wf-list__t">' + (human ? '<span class="wf-step__k">Stays with a person</span>' : '<span class="sr-only">Done by AI: </span>') + esc(s.text) + '</span></li>';
      }).join('') + '</ol>' +
      '</section>';
    return '<div class="wf-steps">' + hand + withAi + '</div>';
  }

  function docsHTML(world, wf, deptId) {
    var flows = wf.flows || [], nCross = 0, nOut = 0, vacantTitles = [];
    function end(refId, ent) {
      if (!vacant(world, ent)) return OS.ui.refLink(refId);
      if (vacantTitles.indexOf(ent.title) < 0) vacantTitles.push(ent.title);
      return '<span class="wf-vacant" title="Nobody holds this role at this company size">' + OS.ui.refLink(refId) + '<span class="sr-only"> (not staffed at this size)</span></span>';
    }
    var items = flows.map(function (f, i) {
      var h = handoff(world, f, deptId);
      if (h.cross) nCross++;
      if (h.outside) nOut++;
      return '<li class="wf-doc' + (h.outside ? ' wf-doc--outside' : h.cross ? ' wf-doc--cross' : '') + '">' +
        '<span class="wf-doc__n num" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div class="wf-doc__main">' +
          '<div class="wf-doc__top"><span class="wf-doc__name">' + esc(f.doc) + '</span>' +
          (h.tags.length ? '<span class="wf-doc__tags">' + h.tags.map(function (t) { return stamp(t.text, t.kind, t.kind === 'outside' ? 'outside' : 'route'); }).join('') + '</span>' : '') + '</div>' +
          '<div class="wf-doc__route">' + routeHTML(end(f.from, h.from), end(f.to, h.to)) + '</div>' +
          '<p class="wf-doc__what">' + esc(f.what) + '</p>' +
        '</div>' +
        '</li>';
    }).join('');
    var marks = [];
    if (nCross) marks.push(nCross + (nCross === 1 ? ' involves' : ' involve') + ' another department');
    if (nOut) marks.push(nOut + (marks.length ? '' : nOut === 1 ? ' involves' : ' involve') + ' an outside party');
    var sum = OS.plural(flows.length, 'handoff') + ', in order.' + (marks.length ? ' ' + marks.join(', ') + '.' : '');
    var entry = world.workflows[wf.id], live = !!(entry && entry.flows.length);
    return '<section class="wf-sec wf-docs">' + sectionLabel('Documents in this workflow', 'doc') +
      '<p class="wf-docs__sum">' + esc(sum) + '</p>' +
      (vacantTitles.length ? '<p class="wf-docs__gone">' + icon('info', 14) + '<span>Not staffed at this company size: ' + esc(vacantTitles.join(', ')) + '. ' +
        (vacantTitles.length === 1 ? 'Its handoffs' : 'Their handoffs') + ' are not on the map.</span></p>' : '') +
      '<ol class="wf-doclist">' + items + '</ol>' +
      '<button type="button" class="btn btn--primary wf-mapbtn" data-wf-map="' + esc(wf.id) + '"' + (live ? '' : ' disabled') + '>' + icon('satellite', 16) + '<span>Show these documents on the map</span></button>' +
      '<button type="button" class="btn wf-mapbtn wf-herebtn" data-wf-here="' + esc(wf.id) + '"' + (live ? '' : ' disabled') + '>' + icon('stack', 16) + '<span>See it in the building, the rest see-through</span></button>' +
      (live ? '' : '<p class="wf-docs__off">Nobody sends these documents at this company size.</p>') +
      '</section>';
  }

  function cardHTML(world, wf, idx, ids, deptId) {
    var c = compare(wf), pct = pctOf(wf);
    var tools = (wf.ai && wf.ai.tools) || [];
    var basis = String(wf.basis == null ? '' : wf.basis).replace(/^Estimate\.\s+/, '');
    return '<article class="wf-card" data-wf="' + esc(wf.id) + '">' +
      '<h3 class="wf-card__h"><button type="button" class="wf-card__head" id="' + ids + 'h" aria-expanded="false" aria-controls="' + ids + 'b"><span class="wf-card__row">' +
        '<span class="wf-card__idx num" aria-hidden="true">' + (idx < 9 ? '0' : '') + (idx + 1) + '</span>' +
        '<span class="wf-card__main"><span class="wf-card__name">' + esc(wf.name) + '<span class="sr-only">. </span></span>' + miniHTML(c) + '</span>' +
        '<span class="wf-card__fig">' + figureHTML(pct, 'wf-card__pct') + '<span class="wf-card__est" aria-hidden="true">Estimate</span></span>' +
        '<span class="wf-card__chev" aria-hidden="true">' + icon('chevDown', 16) + '</span>' +
      '</span></button></h3>' +
      '<div class="wf-card__body" id="' + ids + 'b" role="region" aria-labelledby="' + ids + 'h" hidden>' +
        '<div class="wf-sec wf-trig">' + sectionLabel('Starts when', 'bolt') + '<p class="wf-trig__t">' + esc(wf.trigger) + '</p></div>' +
        heroHTML(wf, c) +
        stepsHTML(wf) +
        '<div class="wf-meta">' +
          '<section class="wf-sec wf-tools">' + sectionLabel('Tools in use', 'grid') +
            '<ul class="wf-chips">' + tools.map(function (t) { return '<li class="chip">' + esc(t) + '</li>'; }).join('') + '</ul></section>' +
          '<section class="wf-sec wf-basis">' + sectionLabel('Every number here is an estimate', 'info') +
            '<p class="wf-basis__t">' + esc(basis) + '</p></section>' +
        '</div>' +
        docsHTML(world, wf, deptId) +
      '</div></article>';
  }

  /* ---------- department view ---------- */

  function deptHTML(world, dept, prefix, heading) {
    var wfs = dept.workflows, s = W.summary(dept.id);
    var head = dept.present && dept.headId != null ? world.people[dept.headId] : null;
    var where = !dept.present ? 'not staffed at this size' : dept.floors && dept.floors.length > 1 ? floorsWords(world, dept.floors) : world.floors[dept.floor] ? (world.floors[dept.floor].label === 'G' ? 'ground floor' : 'floor ' + world.floors[dept.floor].label) : '';
    var out = '<div class="wf-pad">' +
      '<header class="wf-head">' +
        '<p class="wf-head__kick">Department' + (where ? '<span class="wf-sep" aria-hidden="true"> · </span><span class="sr-only">, </span>' + esc(where) : '') + '</p>' +
        (heading === false ? '' : '<h2 class="wf-head__name display">' + esc(dept.name) + '</h2>') +
        (dept.purpose ? '<p class="wf-head__purpose">' + esc(dept.purpose) + '</p>' : '') +
        '<dl class="wf-facts">' +
          '<div class="wf-fact"><dt>Workflows</dt><dd class="wf-fact__num display num">' + wfs.length + '</dd></div>' +
          (wfs.length ? '<div class="wf-fact"><dt>Average saving, est.</dt><dd class="wf-fact__num wf-fact__num--good display num">' + esc(figure(s.avgPct)) + '</dd></div>' : '') +
          (head ? '<div class="wf-fact wf-fact--head"><dt>' + (head.isHead || head.isExec ? 'Head of department' : 'Most senior person at this size') + '</dt><dd>' + OS.ui.personLink(head) + '</dd></div>' : '') +
        '</dl>' +
      '</header>';
    if (!wfs.length) return out + '<p class="wf-empty">No workflows are recorded for this department.</p></div>';
    out += '<div class="wf-cards">' + wfs.map(function (wf, i) { return cardHTML(world, wf, i, prefix + i, dept.id); }).join('') + '</div>';
    return out + '</div>';
  }

  W.renderDept = function (container, deptId, opts) {
    opts = opts || {};
    var inst = mount(container, 'dept');
    if (!inst) return deadHandle();
    inst.deptId = deptId;

    function cardOf(wfId) {
      var list = inst.root.querySelectorAll('.wf-card');
      for (var i = 0; i < list.length; i++) if (list[i].getAttribute('data-wf') === wfId) return list[i];
      return null;
    }
    /* how: 'auto' (first card on render), 'asked' (opts.openWfId or handle.open), 'player' (click), 'refresh' (world rebuilt) */
    function setOpen(card, open, how) {
      var head = card && card.querySelector('.wf-card__head');
      if (!card || (head.getAttribute('aria-expanded') === 'true') === open) return;
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      function put(on) { card.classList.toggle('is-open', on); card.querySelector('.wf-card__body').hidden = !on; }
      // asked for by the player: the card glides to its new height (js/ui/glide.js), and what goes stays in sight until it is shut
      if (OS.Glide && (how === 'player' || how === 'asked')) OS.Glide.change(card, function () { put(open); }, { undo: open ? null : function () { put(true); }, done: how !== 'player' ? null : function () { if (inst.dead) return; if (open) keepInView(inst, card); else settle(inst, card); } });
      else put(open);
      if (!open) { stopReveal(card); return; }
      if (how === 'refresh') return;
      var wfId = card.getAttribute('data-wf'), key = (OS.world && OS.world.org ? OS.world.org.id : '') + '|' + wfId;
      if (typeof opts.freezeAt === 'number') reveal(card, opts.freezeAt);
      else if ((how === 'player' || !played[key]) && !OS.reducedMotion()) reveal(card, null, function () { played[key] = true; });
      OS.bus.emit('workflow:opened', { deptId: inst.deptId, wfId: wfId, auto: how === 'auto' });
    }
    function draw(openIds, how) {
      var world = OS.world, dept = world && findDept(world, deptId);
      [].forEach.call(inst.root.querySelectorAll('.wf-card'), stopReveal);
      if (!dept) { inst.root.innerHTML = emptyNote(world ? 'This department is not part of the current organization.' : 'No organization is loaded yet.'); return null; }
      inst.root.innerHTML = deptHTML(world, dept, 'wf' + inst.uid + '-', opts.heading);
      inDepth(inst);   // the long explanation with its cases, from js/data/cases/
      var first = null;
      openIds.forEach(function (id) { var c = cardOf(id); if (c) { first = first || c; setOpen(c, true, how); } });
      return first;
    }

    var world = OS.world, dept = world && findDept(world, deptId);
    var asked = dept && opts.openWfId != null && dept.workflows.some(function (w) { return w.id === opts.openWfId; });
    var target = draw(dept && dept.workflows.length ? [asked ? opts.openWfId : dept.workflows[0].id] : [], asked ? 'asked' : 'auto');
    if (asked && target) { scrollToCard(inst, target, false, true); comeTo(inst, target); }

    inst.on(inst.root, 'click', function (e) {
      var head = e.target.closest('.wf-card__head');
      if (head && inst.root.contains(head)) {
        var card = head.closest('.wf-card'), open = head.getAttribute('aria-expanded') !== 'true';
        setOpen(card, open, 'player');
        if (!OS.Glide) { if (open) keepInView(inst, card); else settle(inst, card); }
        return;
      }
      var map = e.target.closest('[data-wf-map]');
      if (map && inst.root.contains(map) && !map.disabled) OS.showWorkflowOnMap(map.getAttribute('data-wf-map'));
      var here = e.target.closest('[data-wf-here]');
      if (here && inst.root.contains(here) && !here.disabled && OS.showWorkflowHere) OS.showWorkflowHere(here.getAttribute('data-wf-here'));
    });
    /* up, down, home and end move between the card headers, as in any accordion */
    inst.on(inst.root, 'keydown', function (e) {
      var head = e.target.closest && e.target.closest('.wf-card__head');
      if (!head || e.altKey || e.ctrlKey || e.metaKey) return;
      var heads = [].slice.call(inst.root.querySelectorAll('.wf-card__head')), i = heads.indexOf(head), j = -1;
      if (e.key === 'ArrowDown') j = (i + 1) % heads.length;
      else if (e.key === 'ArrowUp') j = (i - 1 + heads.length) % heads.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = heads.length - 1;
      if (j < 0 || j === i) return;
      e.preventDefault();
      heads[j].focus();
    });
    /* a rebuilt world has new people: redraw in place, keep what was open, announce nothing */
    inst.off.push(OS.bus.on('world:built', function () {
      if (inst.dead) return;
      var open = [].map.call(inst.root.querySelectorAll('.wf-card__head[aria-expanded="true"]'), function (h) { return h.closest('.wf-card').getAttribute('data-wf'); });
      draw(open, 'refresh');
    }));

    return {
      destroy: inst.destroy,
      open: function (wfId) {
        if (inst.dead) return false;
        var card = cardOf(wfId);
        if (!card) return false;
        setOpen(card, true, 'asked');
        comeTo(inst, card);
        return true;
      }
    };
  };

  W.summary = function (deptId) {
    var world = OS.world, dept = world && findDept(world, deptId), wfs = dept ? dept.workflows : [];
    if (!wfs.length) return { count: 0, avgPct: 0, bestWf: null };
    var sum = 0, best = wfs[0];
    wfs.forEach(function (wf) { var p = pctOf(wf); sum += p; if (p > pctOf(best)) best = wf; });
    return { count: wfs.length, avgPct: Math.round(sum / wfs.length), bestWf: best };
  };

  /* ---------- in depth: one workflow explained, with cases ----------
     js/data/cases/<org>.js says for a workflow what it is about, what happens in each step, what goes wrong and what the words
     mean, tells one invented case by hand and with AI, and up to two documented ones. The card is drawn at once as always; this
     adds the new parts when the file is there. A workflow without an entry keeps its card as it is.
     Format and rules for the texts: handoff/cases/WRITING.md. Check: node tools/test-cases.js. */

  var CASE_FILES = 'insurance bank lawfirm retailer software hospital consulting manufacturer logistics carrental';   // companies whose file is written, with a space in between; tools/test-cases.js compares the list with the files
  var CASE_DIR = (function () {   // js/data/cases/, seen from the page
    var s = document.currentScript, at = (s && s.getAttribute('src')) || '';
    return /ui\/workflows\.js/.test(at) ? at.replace(/ui\/workflows\.js.*$/, 'data/cases/') : 'js/data/cases/';
  })();
  var caseWait = {};              // org id -> who waits for its file
  var allDetails = false;         // the switch "All details" stays as it was for the next workflow
  var WENT = { well: ['Worked', 'good'], mixed: ['Mixed', 'mixed'], badly: ['Went wrong', 'bad'] };
  var SAYS = { company: 'The company\'s own figures', vendor: 'Figures of a software vendor', regulator: 'A regulator', court: 'A court', audit: 'An audit office', study: 'A study', press: 'The press' };
  var WARN = '<svg class="ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.500l9 15.500H3l9-15.500zM12 10.500v4.500M12 17.300v.2"/></svg>';

  /* the entries of a company, its file fetched when it is needed for the first time: cb(table or null, true when the file did not come) */
  W.cases = function (orgId, cb) {
    function got() { return (window.ORGSIM_CASES || {})[orgId] || null; }
    if (got() || CASE_FILES.split(' ').indexOf(orgId) < 0) { cb(got(), false); return; }
    if (caseWait[orgId]) { caseWait[orgId].push(cb); return; }
    var list = caseWait[orgId] = [cb], s = document.createElement('script');
    function end() { delete caseWait[orgId]; if (!got() && s.parentNode) s.parentNode.removeChild(s); list.forEach(function (f) { f(got(), !got()); }); }
    s.src = CASE_DIR + orgId + '.js'; s.onload = s.onerror = end;
    document.head.appendChild(s);
  };

  /* one time of the invented case, in the unit of the workflow: half an hour is '30 min' */
  function spentText(v, unit) {
    if (unit === 'h' && v < 1) return OS.fmtTime({ value: Math.round(v * 60), unit: 'min' });
    if (unit === 'days' && v < 1) return OS.fmtTime({ value: v * 8, unit: 'h' });
    return OS.fmtTime({ value: v, unit: unit });
  }
  function who(world, ref) {
    if (ref === 'ai') return '<span class="wf-who wf-who--ai"><span class="wf-mark wf-mark--ai" aria-hidden="true">' + icon('sparkle', 11) + '</span><span>AI</span></span>';
    var e = world.entity(ref);
    return '<button type="button" class="wf-who" data-ref="' + esc(ref) + '" title="Find ' + esc(e.title) + '"><i class="lvdot lv-' + e.level + '" aria-hidden="true"></i><span>' + esc(e.title) + '</span></button>';
  }
  /* what happened when, in turns: the name stands once above everything the same person does in a row */
  function timelineHTML(world, kind, title, list, time) {
    var turns = [];
    list.forEach(function (r) {
      var t = turns[turns.length - 1];
      if (!t || t.who !== r.who) turns.push(t = { who: r.who, rows: [] });
      t.rows.push(r);
    });
    return '<section class="wf-tl wf-tl--' + kind + '"><h5 class="wf-col__h"><span class="wf-col__ico">' + icon(kind === 'ai' ? 'sparkle' : 'hand', 15) + '</span><span class="wf-col__t">' + title + '</span><span class="wf-tl__sum num">' + esc(OS.fmtTime(time)) + '<span class="sr-only"> of work</span></span></h5>' +
      '<ol class="wf-turns">' + turns.map(function (t) {
        return '<li class="wf-turn' + (t.who === 'ai' ? ' wf-turn--ai' : /^sh_/.test(t.who) ? ' wf-turn--out' : '') + '">' + who(world, t.who) + '<ol class="wf-evs">' + t.rows.map(function (r) {
          return '<li class="wf-ev"><span class="wf-ev__at num">' + esc(r.at) + '<span class="sr-only">. </span></span>' +
            (r.spent ? '<b class="wf-ev__spent num">' + esc(spentText(r.spent, time.unit)) + '<span class="sr-only"> of work. </span></b>' : '') +
            '<span class="wf-ev__t">' + esc(r.text) + '</span>' +
            (r.doc ? '<span class="wf-ev__doc">' + icon('doc', 12) + '<span><span class="sr-only">Document: </span>' + esc(r.doc) + '</span></span>' : '') + '</li>';
        }).join('') + '</ol></li>';
      }).join('') + '</ol></section>';
  }
  function exampleHTML(world, wf, x, id) {
    var rows = [['Hands-on time', OS.fmtTime(wf.manual.time), OS.fmtTime(wf.ai.time)]].concat(x.result || []);
    return '<section class="wf-sec wf-case" id="' + id + '">' + sectionLabel('A case from start to finish', 'route') +
      '<div class="wf-case__box"><p class="wf-case__inv">' + stamp('Example, invented for ' + world.org.company) + '</p>' +
      '<h5 class="wf-case__name">' + esc(x.title) + '</h5><p class="wf-case__start">' + esc(x.start) + '</p>' +
      '<div class="wf-tls">' + timelineHTML(world, 'hand', 'By hand', x.hand, wf.manual.time) + timelineHTML(world, 'ai', 'With AI', x.ai, wf.ai.time) + '</div>' +
      '<div class="wf-case__dec"><h5 class="wf-lab">' + icon('flag', 13) + '<span>The decision</span></h5><p>' + esc(x.decision) + '</p></div>' +
      '<table class="wf-res"><thead><tr><td></td><th scope="col">By hand</th><th scope="col">With AI</th></tr></thead><tbody>' + rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  function wrongHTML(list, id) {
    return '<section class="wf-sec wf-wrong" id="' + id + '">' + sectionLabel('What goes wrong', 'question') + '<ul class="wf-wrong__l">' + list.map(function (w) {
      return '<li><p class="wf-wrong__w">' + WARN + '<span>' + esc(w.what) + '</span></p><dl><dt>Noticed</dt><dd>' + esc(w.seen) + '</dd><dt>Then</dt><dd>' + esc(w.then) + '</dd></dl></li>';
    }).join('') + '</ul></section>';
  }
  function wordsHTML(list, id) {
    return '<section class="wf-sec wf-words" id="' + id + '">' + sectionLabel('The words', 'book') + '<dl>' + list.map(function (w) {
      return '<div><dt>' + esc(w[0]) + '</dt> <dd>' + esc(w[1]) + '</dd></div>';
    }).join('') + '</dl></section>';
  }
  function realHTML(list, id) {
    return '<section class="wf-sec wf-real" id="' + id + '">' + sectionLabel('Seen in real organizations', 'building') + '<ul class="wf-real__l">' + list.map(function (r) {
      var went = WENT[r.went] || WENT.mixed;
      return '<li><div class="wf-real__top"><b class="wf-real__who">' + esc(r.who) + '</b><span class="wf-real__y num">' + esc(r.year) + '</span>' + stamp(went[0], went[1]) + '</div>' +
        '<p>' + esc(r.did) + '</p><p class="wf-real__res">' + esc(r.result) + '</p>' +
        '<p class="wf-real__by"><b>' + (SAYS[r.kind] || 'Source') + '<span class="sr-only">: </span></b><span>' + esc(r.by) + '.</span> ' + [].concat(r.url).map(function (u) {
          return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(String(u).replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '')) + icon('arrowRight', 12) + '<span class="sr-only"> (opens in a new tab)</span></a>';
        }).join(' ') + '</p></li>';
    }).join('') + '</ul></section>';
  }

  /* the parts one after the other, the way they stand in the card, and the row at the top that leads to them */
  function deepen(world, card, wf, e, open) {
    var body = card.querySelector('.wf-card__body'), ids = body.id.slice(0, -1), steps = body.querySelector('.wf-steps'), docs = body.querySelector('.wf-docs');
    var parts = [['st', 'Step by step'], ['ca', 'A case'], ['wr', 'What goes wrong'], ['wo', 'The words']];
    if (e.real) parts.push(['re', e.real.length > 1 ? 'Real cases' : 'A real case']);
    parts.push(['do', 'Documents']);
    body.insertAdjacentHTML('afterbegin', '<div class="wf-sec wf-about">' + e.about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<nav class="wf-jump" aria-label="Parts of this workflow">' + parts.map(function (p) { return '<button type="button" data-wf-jump="' + ids + p[0] + '">' + p[1] + '</button>'; }).join('') + '</nav>' +
      '<button type="button" class="btn btn--sm wf-large" data-wf-large="' + esc(wf.id) + '">' + icon('expand', 14) + '<span>Open it large</span></button></div>');
    steps.insertAdjacentHTML('beforebegin', '<div class="wf-stephead" id="' + ids + 'st">' + sectionLabel('Step by step', 'stack') + '<button type="button" class="btn btn--sm wf-all" data-wf-all aria-pressed="false">All details</button></div>');
    if (docs) docs.id = ids + 'do';
    [['hand', e.hand, wf.manual.steps], ['ai', e.ai, wf.ai.steps]].forEach(function (k) {
      [].forEach.call(steps.querySelectorAll('.wf-col--' + k[0] + ' .wf-list > li'), function (li, i) {
        if (!k[1][i]) return;
        var id = ids + k[0].charAt(0) + i;
        li.querySelector('.wf-list__t').insertAdjacentHTML('beforeend', ' <button type="button" class="wf-more" data-wf-more aria-expanded="false" aria-controls="' + id + '"><span>more</span><span class="sr-only"> about: ' + esc(k[2][i].text || k[2][i]) + '</span></button>');
        li.insertAdjacentHTML('beforeend', '<p class="wf-detail" id="' + id + '" hidden>' + esc(k[1][i]) + '</p>');
      });
    });
    steps.insertAdjacentHTML('afterend', exampleHTML(world, wf, e.example, ids + 'ca') + wrongHTML(e.wrong, ids + 'wr') + wordsHTML(e.words, ids + 'wo') + (e.real ? realHTML(e.real, ids + 're') : ''));
    if (open) showAll(card, true);
  }

  function setMore(li, on) {
    var b = li.querySelector('.wf-more');
    if (!b) return;
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    b.firstChild.textContent = on ? 'less' : 'more';
    li.querySelector('.wf-detail').hidden = !on;
  }
  function markAll(card) { var b = card.querySelector('.wf-all'); if (b) b.setAttribute('aria-pressed', card.querySelector('.wf-more[aria-expanded="false"]') ? 'false' : 'true'); }
  function showAll(card, on) { [].forEach.call(card.querySelectorAll('.wf-list > li'), function (li) { setMore(li, on); }); markAll(card); }

  function inSight(el) { [].forEach.call(el.querySelectorAll('.wf-detail'), function (d) { d.hidden = false; }); }   // the texts only: the buttons know already

  /* fn changes what is inside el and its height glides along: js/ui/glide.js where the page has it, otherwise this short form.
     back: puts what folds up in sight again, so that it can be seen going */
  function glide(el, fn, back) {
    if (OS.Glide) { OS.Glide.change(el, fn, back ? { undo: back } : {}); return; }
    var was = el.getBoundingClientRect().height, a = el._wfGlide;
    if (a) a.cancel();
    fn();
    if (!was || !el.animate || OS.reducedMotion()) return;
    el.style.overflow = 'hidden';
    a = el._wfGlide = el.animate([{ height: was + 'px' }, { height: el.getBoundingClientRect().height + 'px' }], { duration: 200, easing: 'cubic-bezier(0.3, 0.6, 0.3, 1)' });
    a.onfinish = a.oncancel = function () { if (el._wfGlide === a) { el._wfGlide = null; el.style.overflow = ''; } };
  }

  /* called after every drawing of a view. The parts go in before a card opens when the file is here already, and as soon as it comes otherwise */
  function inDepth(inst, open) {
    var world = OS.world, at = 'now', cards = inst.root.querySelectorAll('.wf-card');
    if (!world || !cards.length) return;
    if (!inst.deep) { inst.deep = true; bindDepth(inst); }
    W.cases(world.org.id, function (table, failed) {
      var add = function () {
        if (inst.dead || !inst.root.contains(cards[0])) return;     // drawn anew in the meantime: that drawing has asked for itself
        [].forEach.call(cards, function (card) {
          var id = card.getAttribute('data-wf'), wf = null, body = card.querySelector('.wf-card__body'), line = card.querySelector('.wf-nofile');
          if (line) line.parentNode.removeChild(line);
          world.org.departments.forEach(function (d) { d.workflows.forEach(function (w) { if (w.id === id) wf = w; }); });
          if (failed) body.insertAdjacentHTML('afterbegin', '<p class="wf-nofile" role="status">' + icon('info', 14) + '<span>The detailed explanation could not be loaded. <button type="button" data-wf-again>Try again</button></span></p>');
          else if (table && table[id] && wf && !card.querySelector('.wf-about')) deepen(world, card, wf, table[id], open || allDetails);
        });
      };
      if (at === 'now') add(); else afterwards(inst, function () { steady(inst, add); });
    });
    at = 'later';
  }
  /* The panel can be on its way: in the walk view it is only just unfolding (and for a moment so narrow that every height in it is wrong),
     or it glides to the workflow somebody asked for. fn comes when its width, its height and its place have been the same for some frames, and then gets true. After 3 s it comes in
     any case, and with false. (In time as well, because a frame is 16 ms on one screen and 8 on another.) */
  function whenStill(inst, frames, fn) {
    var sc = scrollerOf(inst.container), last = '', still = 0, from = performance.now(), since = from;
    (function look() {
      if (inst.dead) return;
      var t = performance.now(), now = inst.container.offsetWidth + (sc ? ' ' + sc.scrollTop + ' ' + sc.scrollHeight : '');
      if (now === last) still++; else { still = 0; since = t; last = now; }
      if (still >= frames && t - since >= frames * 14) fn(true); else if (t - from > 3000 || document.hidden) fn(false); else requestAnimationFrame(look);
    })();
  }
  /* Glides to a place and looks whether it got there, because the ground can move on the way: a panel that has not yet begun to unfold stands
     still too, but narrow and many times as high, and a line can break differently. want(sc) says where the panel should stand now. A smooth
     way takes a few frames to begin, so only ten frames without a move count as arrived. Whoever scrolls meanwhile, or asks for another place, has the last word */
  function glideTo(inst, want, then) {
    var sc = scrollerOf(inst.container), way = inst.way = (inst.way || 0) + 1, left = 6, own = false, all = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    function hand() { own = true; }
    function place() { return Math.min(Math.max(0, want(sc)), Math.max(0, sc.scrollHeight - sc.clientHeight)); }
    function go(smooth) {
      var top = place();
      if (smooth && sc.scrollTo && !OS.reducedMotion()) sc.scrollTo({ top: top, behavior: 'smooth' }); else sc.scrollTop = top;
      whenStill(inst, 10, function (still) {
        if (!own && way === inst.way && left-- && (!still || Math.abs(place() - sc.scrollTop) > 2)) { go(false); return; }
        all.forEach(function (e) { sc.removeEventListener(e, hand); });
        if (then) then();
      });
    }
    if (!sc) { if (then) then(); return; }
    all.forEach(function (e) { sc.addEventListener(e, hand, { passive: true }); });
    go(true);
  }
  /* to a card that was asked for */
  function comeTo(inst, card) {
    inst.coming = true;
    whenStill(inst, 3, function () {
      glideTo(inst, function (sc) { return card.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8; }, function () { inst.coming = false; });
    });
  }
  function afterwards(inst, fn) { whenStill(inst, 3, function () { if (inst.coming && !document.hidden) afterwards(inst, fn); else fn(); }); }
  /* fn adds something above: what the visitor is looking at stays where it is */
  function steady(inst, fn) {
    var sc = scrollerOf(inst.container), top = sc ? sc.getBoundingClientRect().top : 0, mark = null, was = 0;
    if (sc) [].some.call(inst.root.querySelectorAll('.wf-card__h, .wf-trig, .wf-ba, .wf-list > li, .wf-meta, .wf-doc, .wf-mapbtn'), function (n) {
      var head = n.classList.contains('wf-card__h'), r = (head ? n.parentNode : n).getBoundingClientRect();   // a pinned header says nothing about the place
      if (!r.height || r.top < top - (head ? 40 : 0)) return false;   // at the start of a card, give or take a line: there the new text may push the rest down
      mark = n; was = n.getBoundingClientRect().top; return true;
    });
    if (mark) sc.style.overflowAnchor = 'none';
    fn();
    if (!mark) return;
    was = Math.max(0, sc.scrollTop + mark.getBoundingClientRect().top - was);
    sc.scrollTop = was > 0 ? was - 1 : 1;   // the browser holds on to a place of its own and would correct a second time: any move makes it forget that place
    sc.scrollTop = was;
    requestAnimationFrame(function () { sc.style.overflowAnchor = ''; });
  }
  function bindDepth(inst) {
    inst.on(inst.root, 'click', function (e) {
      var t = e.target.closest('[data-wf-more],[data-wf-all],[data-wf-jump],[data-wf-large],[data-wf-again]');
      if (!t || !inst.root.contains(t)) return;
      var card = t.closest('.wf-card'), li, on;
      if (t.hasAttribute('data-wf-more')) {
        li = t.closest('li'); on = t.getAttribute('aria-expanded') !== 'true';
        glide(li, function () { setMore(li, on); markAll(card); }, on ? null : function () { inSight(li); });
      } else if (t.hasAttribute('data-wf-all')) {
        on = t.getAttribute('aria-pressed') !== 'true'; allDetails = on;
        glide(card.querySelector('.wf-steps'), function () { showAll(card, on); }, on ? null : function () { inSight(card); });
        [].forEach.call(inst.root.querySelectorAll('.wf-card'), function (c) { if (c !== card) showAll(c, on); });
      } else if (t.hasAttribute('data-wf-jump')) jump(inst, card, document.getElementById(t.getAttribute('data-wf-jump')));
      else if (t.hasAttribute('data-wf-large')) W.openLarge(t.getAttribute('data-wf-large'));
      else inDepth(inst);
    });
  }
  /* to one of the parts, just under the pinned header; the keyboard goes along */
  function jump(inst, card, part) {
    var head = part && part.querySelector('.wf-lab');
    if (!part) return;
    glideTo(inst, function (sc) { return part.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - card.querySelector('.wf-card__h').offsetHeight - 10; });
    if (head) { head.setAttribute('tabindex', '-1'); head.focus({ preventScroll: true }); }
  }

  /* one workflow alone, with all its details, in a window with room for two columns */
  W.renderOne = function (container, wfId) {
    var inst = mount(container, 'one');
    if (!inst) return deadHandle();
    function draw() {
      var world = OS.world, html = '';
      if (world) world.org.departments.forEach(function (d) { d.workflows.forEach(function (wf, i) { if (wf.id === wfId) html = cardHTML(world, wf, i, 'wf' + inst.uid + '-0', d.id); }); });
      inst.root.innerHTML = html ? '<div class="wf-pad">' + html + '</div>' : emptyNote('This workflow is not part of the current organization.');
      if (!html) return;
      inst.root.querySelector('.wf-card').classList.add('is-open');
      inst.root.querySelector('.wf-card__body').hidden = false;
      inDepth(inst, true);
    }
    draw();
    inst.off.push(OS.bus.on('world:built', function () { if (!inst.dead) draw(); }));
    return { destroy: inst.destroy };
  };
  W.openLarge = function (wfId) {
    var world = OS.world, box = document.createElement('div'), name = '', dept = '', view = null;
    if (world) world.org.departments.forEach(function (d) { d.workflows.forEach(function (w) { if (w.id === wfId) { name = w.name; dept = d.name; } }); });
    if (!name) return;
    var win = OS.ui.overlay({ id: 'workflow', title: name, sub: dept + ', ' + world.org.company, body: box, onClose: function () { if (view) view.destroy(); } });
    view = W.renderOne(box, wfId);
    /* whoever asks for a person or for the map wants to see the building, not this window */
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-ref],[data-person],[data-wf-map],[data-wf-here]');
      if (!t || t.disabled) return;
      setTimeout(function () {
        win.close();
        if (t.hasAttribute('data-wf-map')) OS.showWorkflowOnMap(wfId);
        else if (t.hasAttribute('data-wf-here') && OS.showWorkflowHere) OS.showWorkflowHere(wfId);
      }, 0);
    });
  };

  /* ---------- outside party view ---------- */

  var PLACES = {
    counter: 'at the service counter', waiting: 'in the waiting area', bed: 'in a bed or treatment bay', browsing: 'walking the floor',
    vehicle: 'beside their vehicle', meeting: 'in a meeting room', lobby: 'in the lobby'
  };

  function stakeholderHTML(world, sh) {
    var groups = [], nSend = 0, nGet = 0;
    (world.org.departments || []).forEach(function (d) {
      (d.workflows || []).forEach(function (wf) {
        var rows = [];
        (wf.flows || []).forEach(function (f, i) {
          if (f.from === sh.id) { rows.push({ f: f, i: i, sends: true }); nSend++; }
          else if (f.to === sh.id) { rows.push({ f: f, i: i, sends: false }); nGet++; }
        });
        if (rows.length) groups.push({ wf: wf, dept: d, rows: rows });
      });
    });

    var visitors = sh.visitorIds.map(function (id) { return world.people[id]; }).filter(Boolean);
    var reps = sh.repIds.map(function (id) { return world.people[id]; }).filter(Boolean);
    var where;
    if (visitors.length) {
      var place = sh.raw && sh.raw.onsite ? PLACES[sh.raw.onsite.place] : '';
      var dept = world.deptById[sh.onsiteDept], fl = floorsWords(world, visitors.map(function (p) { return p.floor; }));
      where = '<p class="wf-where__t">' + icon('building', 15) + '<span>In the building: <b>' + esc(OS.plural(visitors.length, 'visitor')) + '</b>' +
        (place ? ' ' + esc(place) : '') + (fl ? ' on ' + esc(fl) : '') + (dept ? ' (' + esc(dept.name) + ')' : '') + '</span></p>' +
        '<div class="wf-people">' + visitors.map(function (p) { return OS.ui.personLink(p, { nameOnly: true }); }).join('') + '</div>';
    } else {
      where = '<p class="wf-where__t wf-where__t--away">' + icon('send', 15) + '<span>Not in the building: reached by documents only</span></p>';
    }
    if (reps.length) {
      where += '<p class="wf-where__site"><span class="wf-where__k">At their own site</span><span class="wf-people">' +
        reps.map(function (p) { return OS.ui.personLink(p, { nameOnly: true }); }).join('') + '</span></p>';
    }

    var kind = OS.SH_KINDS[sh.kind] || sh.kind || '';
    var out = '<div class="wf-pad">' +
      '<header class="wf-head">' +
        '<p class="wf-head__kick">Outside party' + (kind ? '<span class="wf-sep" aria-hidden="true"> · </span><span class="sr-only">, </span>' + esc(kind) : '') + '</p>' +
        '<h2 class="wf-head__name display"><i class="lvdot lv-outside" aria-hidden="true"></i><span>' + esc(sh.name) + '</span></h2>' +
        (sh.about ? '<p class="wf-head__purpose">' + esc(sh.about) + '</p>' : '') +
      '</header>' +
      '<section class="wf-sec wf-where">' + sectionLabel('Where they are', 'locate', 'h3') + where + '</section>' +
      '<section class="wf-sec wf-exch">' + sectionLabel('Documents they exchange', 'doc', 'h3');
    if (!groups.length) return out + '<p class="wf-empty">No documents are recorded for this party.</p></section></div>';
    out += '<p class="wf-docs__sum">Sends ' + nSend + ' and receives ' + nGet + ', across ' + esc(OS.plural(groups.length, 'workflow')) + '.</p>';
    out += groups.map(function (g) {
      var live = !!world.deptById[g.dept.id], total = (g.wf.flows || []).length;
      return '<div class="wf-exg">' +
        wfRefHTML(g.wf, { kicker: g.dept.name + (live ? '' : ', not staffed at this size'), off: !live }) +
        '<ul class="wf-exlist">' + g.rows.map(function (r) {
          var other = r.sends ? r.f.to : r.f.from;
          return '<li class="wf-ex wf-ex--' + (r.sends ? 'sends' : 'gets') + '">' +
            '<div class="wf-ex__meta"><span class="wf-dir"><span class="wf-dir__ico" aria-hidden="true">' + icon('arrowRight', 12) + '</span>' + (r.sends ? 'Sends' : 'Receives') + '</span>' +
              '<span class="wf-ex__step num">Step ' + (r.i + 1) + ' of ' + total + '</span></div>' +
            '<div class="wf-ex__main">' +
              '<div class="wf-doc__name">' + esc(r.f.doc) + '</div>' +
              '<div class="wf-ex__who"><span class="wf-ex__prep">' + (r.sends ? 'to' : 'from') + '</span>' + OS.ui.refLink(other) + '</div>' +
              '<p class="wf-doc__what">' + esc(r.f.what) + '</p>' +
            '</div></li>';
        }).join('') + '</ul></div>';
    }).join('');
    return out + '</section></div>';
  }

  W.renderStakeholder = function (container, stakeholderId) {
    var inst = mount(container, 'sh');
    if (!inst) return deadHandle();
    function draw() {
      var world = OS.world, sh = world && world.stakeholderById[stakeholderId];
      inst.root.innerHTML = sh ? stakeholderHTML(world, sh) : emptyNote(world ? 'This outside party is not part of the current organization.' : 'No organization is loaded yet.');
    }
    draw();
    inst.off.push(OS.bus.on('world:built', function () { if (!inst.dead) draw(); }));
    return { destroy: inst.destroy };
  };

  /* ---------- one document caught in satellite view ---------- */

  function flowHTML(world, flow) {
    var a = world.people[flow.fromId], b = world.people[flow.toId];
    var entry = world.workflows[flow.wfId], wf = entry && entry.wf, total = wf ? (wf.flows || []).length : 0;
    if (!a || !b) return emptyNote('Nobody sends this document at this company size.');

    function spot(p) {
      if (p.outside && p.atSite) return 'their own site';
      var d = p.deptId && world.deptById[p.deptId];
      return floorWords(world, p.floor) + (d ? ' (' + d.name + ')' : '');
    }
    function end(label, p) {
      var d = !p.outside && p.deptId ? world.deptById[p.deptId] : null;
      return '<div class="wf-fc__end"><span class="wf-fc__k">' + label + '<span class="wf-sep" aria-hidden="true"> · </span><span class="sr-only">, </span>' + esc(p.outside ? 'outside party' : d ? d.name : 'staff') + '</span>' +
        OS.ui.personLink(p, { nameOnly: true }) + '<span class="wf-fc__title">' + esc(p.title) + '</span></div>';
    }
    var line, lineIcon;
    if (a.outside && a.atSite) { lineIcon = 'outside'; line = 'Comes in from an outside site: ' + a.title + '. It arrives on ' + spot(b) + '.'; }
    else if (b.outside && b.atSite) { lineIcon = 'outside'; line = 'Goes out to an outside site: ' + b.title + '. It leaves from ' + spot(a) + '.'; }
    else if (a.floor !== b.floor) { lineIcon = b.floor > a.floor ? 'arrowUp' : 'arrowDown'; line = 'Travels between floors: from ' + spot(a) + (b.floor > a.floor ? ' up to ' : ' down to ') + spot(b) + '.'; }
    else if (a.outside || b.outside) { lineIcon = 'users'; line = 'Handed over in person on ' + spot(a.outside ? b : a) + ': the ' + (a.outside ? a.title : b.title) + ' is visiting the building.'; }
    else { lineIcon = 'plan'; line = 'Stays on one floor: ' + spot(a) + '.'; }

    var segs = '';
    for (var i = 0; i < total; i++) segs += '<i' + (i === flow.order ? ' class="is-on"' : i < flow.order ? ' class="is-done"' : '') + '></i>';

    return '<div class="wf-pad"><article class="wf-fc">' +
      '<div class="wf-fc__top"><span class="wf-fc__kick">' + icon('doc', 13) + '<span>Document in transit</span></span>' +
        (total ? '<span class="wf-fc__step"><span class="num">Step ' + (flow.order + 1) + ' of ' + total + '</span><span class="wf-fc__segs" aria-hidden="true">' + segs + '</span></span>' : '') + '</div>' +
      '<h2 class="wf-fc__doc display">' + esc(flow.doc) + '</h2>' +
      '<p class="wf-fc__what">' + esc(flow.what) + '</p>' +
      '<div class="wf-fc__route">' + end('From', a) + '<span class="wf-fc__arrow" aria-hidden="true">' + icon('arrowRight', 18) + '</span>' + end('To', b) + '</div>' +
      '<p class="wf-fc__travel">' + icon(lineIcon, 15) + '<span>' + esc(line) + '</span></p>' +
      (wf ? wfRefHTML(wf, { prefix: 'Part of: ', bars: true }) : '') +
      '</article></div>';
  }

  W.renderFlow = function (container, flow) {
    var inst = mount(container, 'flow');
    if (!inst) return deadHandle();
    var key = flow ? { wfId: flow.wfId, order: flow.order, copy: flow.copy || 0 } : null;
    function draw(f) {
      var world = OS.world;
      if (world && key && (!f || world.flows[f.id] !== f)) {   // a flow from an older world: find the same handoff in this one
        var same = world.flows.filter(function (x) { return x.wfId === key.wfId && x.order === key.order; });
        f = same.filter(function (x) { return (x.copy || 0) === key.copy; })[0] || same[0] || null;
      }
      inst.root.innerHTML = world && f ? flowHTML(world, f) : emptyNote(world ? 'Nobody sends this document at this company size.' : 'No organization is loaded yet.');
    }
    draw(flow);
    inst.off.push(OS.bus.on('world:built', function () { if (!inst.dead) draw(null); }));
    return { destroy: inst.destroy };
  };

  /* ---------- mounting, width classes, scrolling ---------- */

  function deadHandle() { return { destroy: function () {}, open: function () { return false; } }; }

  function mount(container, kind) {
    if (!container || !container.appendChild) return null;
    var prev = mounted && mounted.get(container);
    if (prev) prev.destroy();
    container.textContent = '';
    var root = document.createElement('div');
    root.className = 'wf wf--' + kind;
    root.style.setProperty('--wf-outside', OS.OUTSIDE.color);   // outside parties: cream, with an outline in the stylesheet
    container.appendChild(root);

    var inst = { uid: ++uid, container: container, root: root, dead: false, off: [] };
    inst.on = function (el, type, fn) { el.addEventListener(type, fn); inst.off.push(function () { el.removeEventListener(type, fn); }); };
    inst.destroy = function () {
      if (inst.dead) return;
      inst.dead = true;
      inst.off.forEach(function (f) { try { f(); } catch (e) { /* already gone */ } });
      inst.off = [];
      [].forEach.call(root.querySelectorAll('.wf-card'), stopReveal);
      if (root.parentNode) root.parentNode.removeChild(root);
      if (mounted && mounted.get(container) === inst) mounted.delete(container);
    };
    if (mounted) mounted.set(container, inst);

    /* layout follows the container the HUD gave us. Its outer width does not depend on our content,
       so setting classes here cannot feed back into the observer. */
    function fit() {
      var w = container.offsetWidth;
      if (!w) return;   // hidden: keep the last layout
      root.classList.toggle('wf--cols', w >= COLS_AT);
      root.classList.toggle('wf--wide', w >= WIDE_AT);
      var pad = 0, top = 0;
      try {
        var cs = window.getComputedStyle(container), par = container.parentElement;
        pad = parseFloat(cs.paddingLeft) || 0;
        /* a bare mount point (no border, no fill) inside a padded section is already inset by that section */
        var bare = !(parseFloat(cs.borderLeftWidth) > 0) && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor);
        if (pad < 8 && bare && par) pad = Math.max(pad, parseFloat(window.getComputedStyle(par).paddingLeft) || 0);
        var sc = scrollerOf(container);
        if (sc) top = parseFloat(window.getComputedStyle(sc).paddingTop) || 0;
      } catch (e) { /* detached */ }
      root.classList.toggle('wf--flush', pad >= 8);   // the container, or the section around it, brings the side padding
      /* a pinned card header is placed from the padding edge of whatever scrolls: undo that, so nothing shows above it */
      root.style.setProperty('--wf-pin', (-top) + 'px');
    }
    fit();
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(fit);
      ro.observe(container);
      inst.off.push(function () { ro.disconnect(); });
    } else {
      inst.on(window, 'resize', fit);
    }
    return inst;
  }

  function scrollerOf(el) {
    for (var p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      var oy = window.getComputedStyle(p).overflowY;
      if (oy === 'auto' || oy === 'scroll') return p;
    }
    return null;
  }
  /* put a card at the top of the scrolling container. Only that container moves, never the page. */
  function scrollToCard(inst, card, smooth, again) {
    var sc = scrollerOf(inst.container);
    if (!sc) return;
    function go() {
      var top = Math.max(0, card.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8);
      if (smooth && sc.scrollTo && !OS.reducedMotion()) sc.scrollTo({ top: top, behavior: 'smooth' });
      else sc.scrollTop = top;
      return sc.scrollTop;
    }
    var at = go();
    /* once more after layout settles (late fonts, a container that was just shown), unless the player scrolled */
    if (again) requestAnimationFrame(function () { if (!inst.dead && card.isConnected !== false && Math.abs(sc.scrollTop - at) < 2) go(); });
  }
  /* after the player shuts a card whose header was pinned, the card starts above the view: bring it back */
  function settle(inst, card) {
    var sc = scrollerOf(inst.container);
    if (sc && card.getBoundingClientRect().top < sc.getBoundingClientRect().top) scrollToCard(inst, card, true, false);
  }
  /* after the player opens a card, make sure the before and after visual is on screen */
  function keepInView(inst, card) {
    var sc = scrollerOf(inst.container), ba = card.querySelector('.wf-ba');
    if (!sc || !ba) return;
    var box = sc.getBoundingClientRect(), r = ba.getBoundingClientRect();
    if (r.bottom > box.bottom - 4 || card.getBoundingClientRect().top < box.top) scrollToCard(inst, card, true, false);
  }
})();
