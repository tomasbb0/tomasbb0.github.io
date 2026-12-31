/* Cutaway: floor plans. Turns a world (people, departments, floors, stakeholders) into geometry:
   for every floor a slab, walls, a lift and stair core, rooms along the north side and one furnished
   zone per department; for every stakeholder a site. Also where everyone sits and a walking grid.
   Tile-local coordinates are centered on the plate: x east, z south, north is -z. Works in node.

   How a floor is laid out (sizes in meters):
     the plate     as big as the busiest floor of the building needs, see plateFor()
     north side    6 deep: two lifts and the stairs in the middle, closed rooms on both sides of them that fill
                   the whole width: kitchen, meeting rooms, offices of the heads, printer and lockers next to the lifts
     corridor      2 wide, always free
     open floor    one zone per department. A zone is divided into strips of about 4 that run from the corridor to the
                   windows. In a strip stands a bench: desks facing each other in pairs, one team, its manager at the
                   end by the window. Strips that are not needed for desks get furniture that belongs together (SETS),
                   and where two or more are left a room or a canteen (FEATURES).
     ground floor  a hall with a reception between the entrance and the lifts
   Hands-on departments (ward, warehouse, shop and so on) have recipes of their own in js/core/layout-kinds.js. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var PI = Math.PI, HP = PI / 2;
  var CELL = 0.5, RB = 6, WH = 1.15, COR = 2;
  var PHYSICAL = { factory: 1, warehouse: 1, dock: 1, lot: 1, garage: 1, store: 1, ward: 1, clinic: 1 };
  var GROUND = { factory: 'concrete', warehouse: 'concrete', dock: 'concrete', garage: 'concrete', lot: 'asphalt' };
  function K() { return OS.Props.kit; }
  function fallbackProp(name) {
    return { name: name, w: 1.2, d: 0.8, h: 1, boxes: [[0, 0.5, 0, 1.2, 1.0, 0.8, 'mid']], foot: [[0, 0, 1.2, 0.8]],
      anchors: [{ t: 'staff', x: 0, z: 0.8, ry: PI, pose: 'stand' }, { t: 'visitor', x: 0, z: -0.85, ry: 0, pose: 'stand' }] };
  }
  function getProp(name, opts, rng) {
    try { if (OS.Props && OS.Props.has(name)) return OS.Props.get(name, opts, rng); } catch (e) { /* fall through */ }
    return fallbackProp(name);
  }

  /* ------------------------------------------------------------------ the plate
     All floors of a building are equally big, so the busiest one decides. Every kind of department says how wide its zone
     has to be at a given depth (OS.Layout.needs in js/core/layout-kinds.js: benches, beds, racks, vehicles). Every depth is
     tried; the smallest plate wins, with a preference for a good proportion and never tighter than DENSE square meters for
     each person on the busiest floor, so that walkways and places to meet are left. */
  var HEAD = 0.25 + RB + COR + 0.15, FOOT = 0.5;       // north wall, rooms, corridor; south wall
  var DENSE = [20, 15.5, 11, 10.5], MINW = 17, IDEAL = 1.75;
  function unitsOf(world, fl) {
    // one zone per unit of the floor: a whole department, or the part of a department that sits on this floor
    return (fl.units || fl.deptIds.map(function (id) { return { deptId: id, staff: world.deptById[id].people, visitors: fl.visitors.filter(function (v) { return world.people[v].deptId === id; }) }; })).map(function (u, i) {
      var d = world.deptById[u.deptId];
      return { dept: d, kind: d.kind, staff: u.staff.map(function (id) { return world.people[id]; }), visitors: u.visitors.map(function (id) { return world.people[id]; }), ground: fl.index === 0, first: i === 0, world: world, heads: 0, extra: [], memo: {} };
    });
  }
  function needOf(u, d) {
    var k = d.toFixed(2) + ':' + u.heads + ':' + u.extra.length, N = OS.Layout.needs || {};
    return k in u.memo ? u.memo[k] : (u.memo[k] = Math.max(3, (N[u.kind] || N.office)(u, d)));
  }
  /* The heads of a floor, the highest first; and how many of them get a closed office on the north side of a building W wide. Of
     the others in one department so many get one at the windows: in a small company the rest sits with the team (extra) */
  var CLOSED = [0, 1, 99, 99];
  function headsOf(people) { return people.filter(function (p) { return p.station === 'office'; }).sort(function (a, b) { return a.levelIdx - b.levelIdx || a.id - b.id; }); }
  function setHeads(units, W) {
    var S = W / 2 - 5, exec = units.some(function (u) { return u.kind === 'exec'; }), all = [];
    units.forEach(function (u) { all = all.concat(u.staff); });
    var fit = Math.floor((S - (S >= 8 ? 5 : 3)) / 3 + 1e-6) + Math.floor((S - (exec && S >= 7 ? 6 : 3.5)) / 3 + 1e-6), left = headsOf(all).slice(Math.max(0, fit));
    units.forEach(function (u) { var mine = left.filter(function (p) { return u.staff.indexOf(p) >= 0; }); u.extra = mine.splice(CLOSED[u.world.sizeIdx]); u.heads = mine.length; });
  }
  /* floors where people come in from the street straight into a department (a shop, a branch, a gate) have no hall of their own */
  var STREET = { factory: 1, warehouse: 1, dock: 1, lot: 1, garage: 1, store: 1, branch: 1, ward: 1, clinic: 1, lab: 1 };
  function hallWidth(world, units) { return units.some(function (u) { return STREET[u.kind]; }) ? 0 : [4.75, 6, 7.5, 8.5][world.sizeIdx]; }
  function plateFor(world, floors, more) {
    var most = floors.reduce(function (a, f) { return Math.max(a, f.n); }, 1), dense = DENSE[world.sizeIdx], best = null, D, W;
    function fits(f, i, d) {
      var w = 1 + (i === 0 ? hallWidth(world, f.units) : 0); setHeads(f.units, W);
      f.units.forEach(function (u) { w += needOf(u, d); }); return w <= W + 0.01;
    }
    for (D = 12.5; D <= 40; D += 0.5) {
      var d = D - HEAD - FOOT;
      for (W = Math.max(MINW, Math.ceil(most * dense / D - 0.01)); W < 140; W++) if (floors.every(function (f, i) { return fits(f, i, d); })) break;
      if (W >= 140) continue;
      var r = (W + more) / D, score = (W + more) * D * (1 + 0.8 * Math.pow(Math.log(r / IDEAL), 2));
      if (!best || score < best.score - 1e-6) best = { W: W + more, D: D, score: score };
    }
    return best;
  }
  /* ------------------------------------------------------------------ Floor */
  function Floor(L, fl) {
    this.L = L; this.fl = fl; this.W = L.W; this.D = L.D;
    this.ox = -L.W / 2; this.oz = -L.D / 2;
    this.cols = Math.round(L.W / CELL); this.rows = Math.round(L.D / CELL);
    this.occ = new Uint8Array(this.cols * this.rows);
    this.keep = new Uint8Array(this.cols * this.rows);
    this.batch = OS.batch();
    this.rng = OS.rng(OS.hash(L.world.org.id + ':' + L.world.sizeIdx + ':floor' + fl.index));
    this.texts = []; this.stations = {}; this.zones = []; this.rooms = []; this.props = []; this.movers = [];
    this.seats = { meeting: [], kitchen: [], lobby: [] };
    this.pools = {}; this.roam = {}; this.warn = [];
    this.zN = this.oz + 0.25;            // center line of the north wall
    this.zF = this.zN + RB;              // front line of the rooms
    this.zA = this.zF + COR;             // where the open zones start
    this.zS = -this.oz - 0.25;           // center line of the south wall
    this.top = fl.index === L.world.floors.length - 1;
    this.light = L.world.sizeIdx > 2;     // see lighter()
  }
  var FP = Floor.prototype;

  FP.span = function (a, b, o) {
    var u = (a - o) / CELL, v = (b - o) / CELL;
    var i0 = Math.floor(u + 0.3), i1 = Math.ceil(v - 0.3) - 1;
    if (i1 < i0) i0 = i1 = Math.floor(((a + b) / 2 - o) / CELL);
    return [i0, i1];
  };
  FP.mark = function (arr, x0, z0, x1, z1, v) {
    var a = this.span(x0, x1, this.ox), b = this.span(z0, z1, this.oz);
    for (var j = Math.max(0, b[0]); j <= Math.min(this.rows - 1, b[1]); j++)
      for (var i = Math.max(0, a[0]); i <= Math.min(this.cols - 1, a[1]); i++) arr[j * this.cols + i] = v;
  };
  FP.isFree = function (x0, z0, x1, z1, useKeep) {
    var a = this.span(x0, x1, this.ox), b = this.span(z0, z1, this.oz);
    if (a[0] < 0 || b[0] < 0 || a[1] >= this.cols || b[1] >= this.rows) return false;
    for (var j = b[0]; j <= b[1]; j++) for (var i = a[0]; i <= a[1]; i++) {
      var k = j * this.cols + i;
      if (this.occ[k] || this.keep[k] === 2 || (useKeep && this.keep[k])) return false;      // 2: a passage, always kept free
    }
    return true;
  };
  FP.cellFree = function (x, z) {
    var i = Math.floor((x - this.ox) / CELL), j = Math.floor((z - this.oz) / CELL);
    return i >= 0 && j >= 0 && i < this.cols && j < this.rows && !this.occ[j * this.cols + i];
  };
  FP.box = function (x, y, z, w, h, d, c, ry, fl) { this.batch.box(x, y, z, w, h, d, c, ry, fl); };
  /* The largest buildings hold a thousand people and must not get slower: there parts smaller than about 11 cm square are left out
     (mice, handles, pens), and of the open shelves only the first of every floor are open, the others are cupboards. */
  var LIGHT = { pharmacyShelf: [3, 'cupboard', { w: 1.2, d: 0.4, tone: 'medical' }], bookshelf: [2, 'cupboard', { w: 1, d: 0.35, tone: 'wood' }], labFridge: [3, 'cupboard', { w: 0.8, d: 0.7, tone: 'cold' }],
    filingCabinet: [2, 'cupboard', { w: 0.5, d: 0.6, h: 1.3 }], curtain: [0, 'curtain', { plain: true }], waitingBench: [0, 'waitingBench', { plain: true }] }, SMALL = 0.0121, SMALLER = { labBench: 0.0235, bedPatient: 0.02, desk: 0.041, deskCall: 0.036, deskTrading: 0.0235, plant: 0.041, armchair: 0.0885, credenza: 0.039, whiteboard: 0.042, waterCooler: 0.03, printer: 0.04, coffeeTable: 0.067, phoneBooth: 0.073, sofa: 0.09, kitchenCounter: 0.065, lamp: 0.064, carLift: 0.052, car: 0.074, kanbanBoard: 0.036, plantTall: 0.0485, keyWall: 0.03, vendingMachine: 0.03, tableStudio: 0.0235, workbench: 0.0235 }, SEATS = { chair: 1, tableRound: 1, tableMeeting: 1 };
  /* in the biggest buildings: without the smallest parts, and chairs on one foot instead of two */
  function bigParts(name, boxes) {
    var m = SMALLER[name] || SMALL, out = boxes.filter(function (b) { return b[3] * b[4] >= m || b[3] * b[5] >= m || b[4] * b[5] >= m; });
    if (!SEATS[name]) return out;
    for (var i = 0, r = []; i < out.length; i++) {
      var a = out[i], b = out[i + 1];
      if (b && a[3] === 0.04 && a[4] === 0.4 && a[5] === 0.42 && b[3] === 0.04 && b[4] === 0.4 && b[5] === 0.42) { r.push([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, 0.3, 0.4, 0.3].concat(a.slice(6))); i++; } else r.push(a);
    }
    return r;
  }
  FP.lighter = function (name, opts, n) {
    var q = this.light && LIGHT[name]; if (!q) return [name, opts]; this.shown = this.shown || {};
    if ((this.shown[name] || 0) + n <= q[0]) { this.shown[name] = (this.shown[name] || 0) + n; return [name, opts]; } return [q[1], q[2]];
  };

  /* place a prop. o: { check (default true), keepOk, pad, noBlock }. Returns the placed prop or null. */
  FP.put = function (name, opts, x, z, rot, o) {
    o = o || {}; rot = rot || 0;
    if (this.light && LIGHT[name] && !o.asis) { var lt = this.lighter(name, opts, 1); name = lt[0]; opts = lt[1]; }
    var p = getProp(name, opts, this.rng);
    var foot = K().xfFoot(p.foot, x, z, rot), pad = o.pad || 0, i;
    if (o.check !== false) {
      if (!foot.length) { if (!this.isFree(x - 0.2, z - 0.2, x + 0.2, z + 0.2, false)) return null; }
      for (i = 0; i < foot.length; i++) {
        var f = foot[i];
        if (!this.isFree(f[0] - f[2] / 2 - pad, f[1] - f[3] / 2 - pad, f[0] + f[2] / 2 + pad, f[1] + f[3] / 2 + pad, !o.keepOk)) return null;
      }
    }
    var anchors = K().xfAnchors(p.anchors, x, z, rot);
    if (o.check !== false) {
      // working positions must stay on the plate and off other furniture
      for (i = 0; i < anchors.length; i++) {
        var a = anchors[i];
        if (a.t === 'staff' && a.pose === 'stand' && !this.cellFree(a.x, a.z)) return null;
      }
    }
    if (!o.noBlock) for (i = 0; i < foot.length; i++) this.mark(this.occ, foot[i][0] - foot[i][2] / 2, foot[i][1] - foot[i][3] / 2, foot[i][0] + foot[i][2] / 2, foot[i][1] + foot[i][3] / 2, 1);
    for (i = 0; i < anchors.length; i++) this.mark(this.keep, anchors[i].x - 0.3, anchors[i].z - 0.3, anchors[i].x + 0.3, anchors[i].z + 0.3, 1);
    this.batch.add(this.light ? bigParts(name, p.boxes) : p.boxes, x, z, rot);
    var placed = { name: name, x: x, z: z, rot: rot, w: p.w, d: p.d, anchors: anchors, used: [] };
    this.props.push(placed);
    return placed;
  };
  /* a line of n equal props side by side, pitch apart, centered on (x, z). They may share cells of the walking grid, so the line
     is checked as a whole. Returns the placed props (empty when there is no room) */
  FP.line = function (name, opts, n, x, z, rot, pitch, o) {
    if (this.light && LIGHT[name]) { var lt = this.lighter(name, opts, n); name = lt[0]; opts = lt[1]; }
    var out = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0), p = getProp(name, opts, this.rng), f = p.foot[0] || [0, 0, 0.4, 0.4], hw = (n - 1) * pitch / 2 + f[2] / 2 - 0.06, hd = f[3] / 2 - 0.06, i;
    var ex = Math.abs(hw * c) + Math.abs(hd * s), ez = Math.abs(hw * s) + Math.abs(hd * c), cx = x + f[0] * c + f[1] * s, cz = z - f[0] * s + f[1] * c;
    if (n < 1 || !this.isFree(cx - ex, cz - ez, cx + ex, cz + ez, false)) return out;
    if (this.light && name === 'locker' && n > 1) { name = 'cupboard'; opts = { d: 0.5, h: 1.8, accent: 1 + this.rng.int(0, 2), doors: 3 * n }; }
    if (this.light && name === 'cupboard' && n > 1) return [this.put(name, Object.assign({ doors: n }, opts, { w: n * pitch - 0.04 }), x, z, rot, { check: false })];
    for (i = 0; i < n; i++) { var k = (i - (n - 1) / 2) * pitch; out.push(this.put(name, typeof o === 'function' ? o(i) : opts || {}, x + k * c, z - k * s, rot, { check: false, asis: true })); }
    return out;
  };
  /* next unused anchor of a type on a placed prop */
  FP.anchor = function (placed, t) {
    if (!placed) return null;
    for (var i = 0; i < placed.anchors.length; i++) if (placed.anchors[i].t === t && !placed.used[i]) { placed.used[i] = 1; return placed.anchors[i]; }
    return null;
  };
  FP.sit = function (person, a, propName) {
    if (!a) return false;
    this.stations[person.id] = { x: a.x, z: a.z, ry: a.ry || 0, pose: a.pose || 'stand', prop: propName || null };
    this.mark(this.keep, a.x - 0.3, a.z - 0.3, a.x + 0.3, a.z + 0.3, 1);
    return true;
  };
  FP.pool = function (deptId, place, anchors) {
    var d = (this.pools[deptId] = this.pools[deptId] || {});
    d[place] = (d[place] || []).concat(anchors);
  };

  /* an axis-aligned wall. o: { kind: 'solid' | 'glass' | 'fence', h, t, gaps: [[a, b], ...] in world coordinates along the wall } */
  FP.wall = function (xa, za, xb, zb, o) {
    o = o || {};
    var horiz = Math.abs(zb - za) < 1e-6;
    var a = horiz ? Math.min(xa, xb) : Math.min(za, zb), b = horiz ? Math.max(xa, xb) : Math.max(za, zb);
    var segs = [[a, b]], kind = o.kind || 'solid', h = o.h || WH, t = o.t || 0.2, self = this;
    (o.gaps || []).forEach(function (g) {
      var out = [];
      segs.forEach(function (s) {
        if (g[1] <= s[0] || g[0] >= s[1]) out.push(s);
        else { if (g[0] > s[0]) out.push([s[0], g[0]]); if (g[1] < s[1]) out.push([g[1], s[1]]); }
      });
      segs = out;
    });
    segs.forEach(function (s) {
      var len = s[1] - s[0]; if (len < 0.08) return;
      var c = (s[0] + s[1]) / 2;
      var x = horiz ? c : xa, z = horiz ? za : c, w = horiz ? len : t, d = horiz ? t : len;
      if (kind === 'solid') {
        self.box(x, h / 2, z, w, h, d, o.color || 'wall');
        self.box(x, h + 0.02, z, w + 0.02, 0.04, d + 0.02, 'wallTop');
      } else if (kind === 'glass') {
        self.box(x, 0.07, z, w, 0.14, d, 'wall');
        self.box(x, 0.14 + (h - 0.2) / 2, z, horiz ? w : 0.05, h - 0.2, horiz ? 0.05 : d, 'glassWall', 0, 'g');
        self.box(x, h - 0.03, z, horiz ? w : 0.09, 0.06, horiz ? 0.09 : d, 'wallTop');
      } else {
        var n = Math.max(1, Math.round(len / 2));
        for (var k = 0; k <= n; k++) { var q = s[0] + len * k / n; self.box(horiz ? q : xa, 0.45, horiz ? za : q, 0.08, 0.9, 0.08, 'mid'); }
        self.box(x, 0.86, z, horiz ? len : 0.05, 0.05, horiz ? 0.05 : len, 'mid');
        self.box(x, 0.5, z, horiz ? len : 0.04, 0.04, horiz ? 0.04 : len, 'mid');
      }
      if (horiz) self.mark(self.occ, s[0], za - 0.05, s[1], za + 0.05, 1); else self.mark(self.occ, xa - 0.05, s[0], xa + 0.05, s[1], 1);
    });
  };
  FP.text = function (t, x, z, s, o) {
    o = o || {};
    this.texts.push({ t: String(t), x: x, z: z, s: s, c: o.c || 'ink', f: o.f || 'mono', a: o.a || 'left', maxW: o.maxW || 0, alpha: o.alpha == null ? 1 : o.alpha, rot: o.rot || 0, v: o.v == null ? null : o.v });      // v: upright on a wall, facing the street, at that height
  };
  /* flat paint on the floor */
  FP.paint = function (x0, z0, x1, z1, c, lift) { this.box((x0 + x1) / 2, (lift || 0.02) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), lift || 0.02, Math.abs(z1 - z0), c); };

  /* ------------------------------------------------------------------ zones
     Strips from west to east, one per department, as wide as each of them needs. On the ground floor the hall lies in front
     of the lifts: between two departments or, where a department is wide enough, inside it. The hall counts as part of
     the department beside it; spans: the parts of a zone that are left for its furniture. */
  FP.planZones = function () {
    var self = this, world = this.L.world, us = unitsOf(world, this.fl), d = this.D - HEAD - FOOT, x0 = this.ox + 0.5, x1 = -this.ox - 0.5;
    var hw = this.fl.index === 0 ? hallWidth(world, us) : 0, span = x1 - x0 - hw, edges = [0], sum = 0, at = null, inside = -1, best = 1e9;
    setHeads(us, this.W);
    var need = us.map(function (u) { var w = needOf(u, d); sum += w; return w; });
    need.forEach(function (w, i) { edges.push(i === us.length - 1 ? span : Math.round((edges[i] + w * span / sum) * 2) / 2); });
    if (hw) {
      var want = Math.max(0, Math.min(span, Math.round((-2.25 - hw / 2 - x0) * 2) / 2));
      edges.forEach(function (q) { if (Math.abs(q - want) < best) { best = Math.abs(q - want); at = q; } });
      if (best > 1) us.forEach(function (u, i) { if (want >= edges[i] + 3.75 && want <= edges[i + 1] - 3.75) { at = want; inside = i; } });
      this.hall = { x0: x0 + at, x1: x0 + at + hw };
    }
    us.forEach(function (u, i) {
      var a = edges[i], b = edges[i + 1], za = x0 + a, zb = x0 + b, spans;
      if (hw) {
        if (inside === i) { zb += hw; spans = [[za, x0 + at], [x0 + at + hw, zb]]; }
        else if (inside < 0 && Math.abs(b - at) < 1e-6 && b > a) { spans = [[za, zb]]; zb += hw; }                                     // the hall at its east side
        else if (inside < 0 && i === 0 && at < 1e-6) { zb += hw; spans = [[za + hw, zb]]; }                                              // the hall at the west end of the building
        else if (a > at - 1e-6) { za += hw; zb += hw; }
      }
      self.zones.push({ deptId: u.dept.id, dept: u.dept, kind: u.kind, x0: za, x1: zb, z0: self.zA, z1: self.zS - 0.25, spans: spans || [[za, zb]], staff: u.staff, visitors: u.visitors, first: i === 0, last: i === us.length - 1, southDone: false });
    });
  };
  /* ------------------------------------------------------------------ shell */
  FP.shell = function () {
    var W = this.W, D = this.D, self = this, i;
    // slab, with the stairwell open: nothing may lie across it, neither slab nor joint lines
    var BB = OS.Building, d = (this.well = { sz: this.zF - 1.5, zl1: this.zF - 4.2, zl0: this.zN + 0.4 }), holes = this.fl.index > 0 ? BB.holes(d, this.top) : [];
    function strip(r, h, y, c) { BB.minus(r, holes).forEach(function (q) { self.box((q[0] + q[2]) / 2, y, (q[1] + q[3]) / 2, q[2] - q[0], h, q[3] - q[1], c); }); }
    strip([this.ox, this.oz, -this.ox, -this.oz], 0.3, -0.15, 'slab');
    // inked edge of the cut slab
    this.box(0, -0.13, this.oz - 0.04, W + 0.16, 0.34, 0.08, 'slabEdge'); this.box(0, -0.13, -this.oz + 0.04, W + 0.16, 0.34, 0.08, 'slabEdge');
    this.box(this.ox - 0.04, -0.13, 0, 0.08, 0.34, D, 'slabEdge'); this.box(-this.ox + 0.04, -0.13, 0, 0.08, 0.34, D, 'slabEdge');
    // zone grounds
    this.zones.forEach(function (z, k) {
      var c = GROUND[z.kind] || (k % 2 ? 'zoneB' : 'zoneA');
      if (z.kind === 'store') c = 'zoneC';
      if (c !== 'zoneA') self.paint(z.x0 - (z.first ? 0.5 : 0), z.z0 - (GROUND[z.kind] ? 0 : 0), z.x1 + (z.last ? 0.5 : 0), -self.oz - (z.kind === 'lot' ? 0 : 0.4), c, 0.012);
    });
    // drafting grid every 2 m
    for (i = Math.ceil(this.ox / 2) * 2; i < -this.ox; i += 2) if (Math.abs(i - this.ox) > 0.5) strip([i - 0.015, this.oz + 0.4, i + 0.015, -this.oz - 0.4], 0.016, 0.008, 'gridLine');
    for (i = Math.ceil(this.oz / 2) * 2; i < -this.oz; i += 2) if (Math.abs(i - this.oz) > 0.5) strip([this.ox + 0.4, i - 0.015, -this.ox - 0.4, i + 0.015], 0.016, 0.008, 'gridLine');
    // perimeter: north always; west and east unless an open-air zone touches them
    var xw = this.ox + 0.25, xe = -this.ox - 0.25;
    this.wall(xw, this.zN, xe, this.zN, { t: 0.3 });
    var zw = this.zones[0], ze = this.zones[this.zones.length - 1];
    if (zw.kind === 'lot') { this.wall(xw, this.zN, xw, this.zA, { t: 0.3 }); this.wall(xw, this.zA, xw, this.zS, { kind: 'fence' }); } else this.wall(xw, this.zN, xw, this.zS, { t: 0.3 });
    if (ze.kind === 'lot') { this.wall(xe, this.zN, xe, this.zA, { t: 0.3 }); this.wall(xe, this.zA, xe, this.zS, { kind: 'fence' }); } else this.wall(xe, this.zN, xe, this.zS, { t: 0.3 });
  };
  /* the south edge of one zone. gaps: [[x0, x1, 'door' or 'gate'], ...] openings. kind as in wall(). */
  FP.south = function (zone, gaps, kind) {
    if (zone.southDone) return; zone.southDone = true;
    var ops = (this.openings = this.openings || []);                // ways in from the street: doors for people, gates for vehicles
    if (ops.some(function (o) { return o.kind === 'door'; })) gaps = (gaps || []).filter(function (g) { return (g[2] || '') === 'gate' || kind === 'fence'; });      // one door for people is enough, the departments of the ground floor share it
    if (this.fl.index === 0) (gaps || []).forEach(function (g) { var gate = g[2] ? g[2] === 'gate' : kind === 'fence' || (PHYSICAL[zone.kind] && zone.kind !== 'store'); ops.push({ x0: g[0], x1: g[1], kind: gate ? 'gate' : 'door', h: gate ? 3.2 : OS.Building.DOOR_H }); });
    if (this.fl.index === 0) (gaps || []).forEach(function (g) { this.mark(this.keep, g[0], this.zS - 2.2, g[1], this.zS, g[2] === 'gate' || kind === 'fence' ? 1 : 2); }, this);      // nothing is put in a doorway
    var xa = zone.first ? this.ox + 0.25 : zone.x0, xb = zone.last ? -this.ox - 0.25 : zone.x1;
    this.wall(xa, this.zS, xb, this.zS, { t: 0.3, gaps: gaps || [], kind: kind || 'solid' });
  };

  /* ------------------------------------------------------------------ core: two lifts and a stair */
  FP.core = function () {
    var zN = this.zN, zF = this.zF, zL = zN + 3.25;
    var h = 1.6;
    /* The lifts: one shaft from the floor to the ceiling, with two cabins, the same on every floor. Its shape comes from
       js/core/building.js (liftShaft, liftLeaf, liftColumn) and js/render.js, which also moves the doors. Here stand only its
       walls for whoever looks or walks that way (flag 'x': in the way, but drawn elsewhere), the cabin floors and the numbers. */
    var LF = OS.Building.LIFT, H = OS.Layout.FLOOR_H - 0.3, xm = (LF.x0 + LF.x1) / 2;
    [LF.x0, xm, LF.x1].forEach(function (x) { this.box(x, H / 2, (zN + zL) / 2, 0.23, H, 3.45, 'core', 0, 'x'); this.mark(this.occ, x - 0.05, zN, x + 0.05, zL, 1); }, this);
    this.box(xm, H / 2, zN, LF.x1 - LF.x0 + 0.23, H, 0.36, 'core', 0, 'x');
    [[-4.75, -4.25], [-2.75, -1.75], [-0.25, 0.25]].forEach(function (q) { this.mark(this.occ, q[0], zL - 0.05, q[1], zL + 0.05, 1); }, this);
    LF.x.forEach(function (x) {
      this.box(x, 0.03, zL - 1.6, 2.27, 0.06, 3, 'steel'); this.box(x, 0.033, zL - 1.6, 1.9, 0.066, 2.5, 'dark');
      this.text(this.fl.label, x, zL + 0.128, 0.3, { f: 'display', a: 'center', c: 'ink', v: 3.62 });      // the number of the floor over the doors
    }, this);
    this.mark(this.keep, -4.75, zL, 0.25, zF + 2.5, 1);
    // x, z: where the lifts are for whoever draws a way to them; the rectangle: the cabins and a step in front of the doors
    this.lift = { x: -2.25, z: (zL + zF) / 2 + 0.2, x0: -4.6, x1: 0.1, z0: zN + 0.2, z1: zL + 0.7, zn: zN, zl: zL, cabins: LF.x };
    this.lobby = { x: -2.25, z: zF + 1.2 };
    // stairs: up the west half, down the east half. The staircase itself is built by js/core/building.js and js/render.js,
    // because its shape depends on how far apart the floors stand; here is its place, and what cannot be walked on
    this.wall(4.75, zN, 4.75, zF - 0.5, { h: h, color: 'core', t: 0.23 });
    var sz = zF - 1.5;
    this.mark(this.occ, 0.5, zN + 0.3, 4.5, sz - 2.7, 1);
    if (!this.top) {
      this.mark(this.occ, 0.5, sz - 2.7, 2.55, sz, 1);
      this.stairUp = { x0: 0.5, x1: 2.4, z0: sz, z1: sz + 0.9, x: 1.45, z: sz + 0.6 };
      this.text('UP', 1.45, sz + 0.75, 0.32, { a: 'center', c: 'ink', alpha: 0.55 });
    } else {                                                        // the top floor: nothing goes further up, a balustrade guards the opening
      this.wall(2.5, sz - 2.7, 2.5, sz, { h: 0.95, t: 0.1 });
      this.wall(0.4, sz - 2.66, 2.5, sz - 2.66, { h: 0.95, t: 0.1 });
    }
    if (this.fl.index > 0) {
      this.mark(this.occ, 2.55, sz - 2.7, 4.5, sz, 1);
      this.stairDown = { x0: 2.6, x1: 4.5, z0: sz, z1: sz + 0.9, x: 3.55, z: sz + 0.6 };
      this.text('DOWN', 3.55, sz + 0.75, 0.32, { a: 'center', c: 'ink', alpha: 0.55 });
    } else this.mark(this.occ, 2.55, sz - 2.7, 4.5, sz - 0.9, 1);     // under the second flight there is only headroom near its foot
    this.mark(this.keep, 0.25, sz, 4.75, zF + 2.5, 1);
    // big floor number right in front of the lift doors
    this.text(this.fl.label, -2.25, zF - 0.2, 2.1, { f: 'display', a: 'center', c: 'supergraphic' });
  };
  /* ------------------------------------------------------------------ rooms along the north side
     Both sides of the core are filled from the core outward to the end of the building. Each room has a smallest, a usual
     and a largest width; the list of wishes is worked through while there is room, then the widths are stretched to fit. */
  var SPECIAL = {
    engineering: 'SERVER ROOM', branch: 'VAULT', legal: 'LIBRARY', lab: 'COLD STORE', factory: 'TOOL CRIB', warehouse: 'SHIFT OFFICE', dock: 'DISPATCH',
    ward: 'MED ROOM', clinic: 'IMAGING', store: 'STOCKROOM', callcenter: 'COACHING', control: 'BRIEFING', exec: 'LOUNGE', office: 'QUIET ROOM',
    trading: 'QUIET ROOM', studio: 'PRINT ROOM', garage: 'PARTS STORE', lot: 'KEY OFFICE'
  };
  /* the rooms a hands-on floor has before it gets another meeting room: [name, what stands in it] */
  var CHANGE = ['CHANGING ROOM', 'changing'], STAFF = ['STAFF ROOM', 'exec'], AID = ['FIRST AID', 'aid'], CLEAN = ['CLEAN STORE', 'clean'], KIT = ['EQUIPMENT', 'equipment'], PARTS = ['SPARE PARTS', 'factory'], FILES = ['ARCHIVE', 'archive'];
  var MORE = {
    ward: [KIT, CLEAN, STAFF, CHANGE], clinic: [CHANGE, KIT, STAFF, CLEAN], lab: [CHANGE, CLEAN, STAFF, FILES], factory: [CHANGE, AID, STAFF, PARTS], warehouse: [CHANGE, AID, STAFF, PARTS],
    dock: [CHANGE, STAFF, AID, FILES], garage: [CHANGE, STAFF, FILES, PARTS], lot: [CHANGE, STAFF, FILES, AID], store: [CHANGE, STAFF, FILES, AID], branch: [FILES, STAFF, CHANGE]
  };
  var ROOMW = { meeting: [3.5, 5, 6], board: [6, 7.5, 8.5], kitchen: [3, 4.5, 6], service: [2, 2.5, 3], office: [3, 3.5, 4.5], special: [3, 4.5, 6], phone: [2.5, 3, 4] };
  FP.band = function () {
    var self = this, world = this.L.world, S = this.W / 2 - 5, n = this.fl.staff.length, kinds = this.fl.kinds, exec = kinds.indexOf('exec') >= 0;
    var heads = headsOf(this.fl.staff.map(function (id) { return world.people[id]; }));
    var L = [], R = [], meetN = 1;
    function room(kind, o) { var q = ROOMW[kind], r = { kind: kind === 'board' ? 'meeting' : kind, min: q[0], w: q[1], max: q[2], name: '' }; for (var k in o || {}) r[k] = o[k]; return r; }
    function sum(list, key) { return list.reduce(function (a, r) { return a + r[key]; }, 0); }
    function add(r, side) {
      var l = S - sum(L, 'min'), q = S - sum(R, 'min'), to = side === 'L' && l >= r.min ? L : side === 'R' && q >= r.min ? R : l > q ? (l >= r.min ? L : null) : (q >= r.min ? R : l >= r.min ? L : null);
      if (to) to.push(r); return !!to;
    }
    function meeting() { return room('meeting', { name: 'MEETING ' + (++meetN) }); }
    if (S >= 8) add(room('service', { name: 'PRINT AND LOCKERS' }), 'L');
    add(room('kitchen', { name: 'KITCHEN' }), 'L');
    add(exec && S >= 7 ? room('board', { name: 'BOARDROOM' }) : room('meeting', { name: exec ? 'BOARDROOM' : 'MEETING 1' }), 'R');
    this.headsLeft = [];
    heads.forEach(function (p) { if (!add(room('office', { person: p, min: 3, w: p.level === 'exec' ? 4 : 3.5 }))) self.headsLeft.push(p); });
    var seen = {}, wish = [];
    if (S < 8 && S >= 5.5) wish.push(function () { return room('service', { name: 'PRINT' }); });
    kinds.forEach(function (k) { if (!seen[k]) { seen[k] = 1; wish.push(function () { var k2 = k === 'branch' && world.org.id === 'carrental' ? 'lot' : k; return room('special', { name: SPECIAL[k2] || 'STORE', zoneKind: k2 }); }); } });      // a rental counter has a key office, a bank a vault
    // hands-on floors: changing rooms, stores and a staff room, and few meeting rooms
    var more = MORE[kinds[0]] || MORE[kinds[1]], extra = function (q) { return function () { return room('special', { name: q[0], zoneKind: q[1] }); }; };
    if (more) {
      more.slice(0, 2).forEach(function (q) { wish.push(extra(q)); }); if (n > 28) wish.push(meeting); if (n > 40) wish.push(function () { return room('kitchen', { name: 'KITCHEN 2' }); });
      more.slice(2).forEach(function (q) { wish.push(extra(q)); }); wish.push(meeting, extra(FILES), extra(CHANGE), extra(['STORE', 'clean']), meeting);
    } else if (n > 12) wish.push(meeting);
    if (more) n = 0;
    if (n > 18) wish.push(function () { return room('phone', { name: 'PHONE ROOMS' }); });
    if (n > 28) wish.push(meeting);
    if (n > 40) wish.push(function () { return room('kitchen', { name: 'KITCHEN 2' }); });
    if (!more) wish.push(meeting, function () { return room('phone', { name: 'FOCUS ROOMS' }); }, meeting, function () { return room('special', { name: 'ARCHIVE', zoneKind: 'archive' }); }, meeting, function () { return room('special', { name: 'STORE', zoneKind: 'archive' }); }, meeting);
    // wishes go in while the rooms would still be of a usual width; the two sides may end up with different rooms
    wish.forEach(function (fn) { if (Math.max(S - sum(L, 'w'), S - sum(R, 'w')) < 1.5) return; var m0 = meetN, r = fn(); if (!add(r)) meetN = m0; });
    [L, R].forEach(function (list) {
      var guard = 0, tot = sum(list, 'w'), i, best;
      while (Math.abs(tot - S) > 0.01 && guard++ < 200) {
        best = -1; var up = tot < S;
        for (i = 0; i < list.length; i++) { var r = list[i], room2 = up ? r.max - r.w : r.w - r.min; if (best < 0 || room2 > (up ? list[best].max - list[best].w : list[best].w - list[best].min) + 1e-6) best = i; }
        list[best].w += up ? 0.5 : -0.5; tot += up ? 0.5 : -0.5;
      }
    });
    var x = -4.75; L.forEach(function (r) { self.room(x - r.w, x, r, 'L'); x -= r.w; });
    x = 4.75; R.forEach(function (r) { self.room(x, x + r.w, r, 'R'); x += r.w; });
    this.mark(this.keep, this.ox, this.zF + 0.2, -this.ox, this.zA, 1);   // the corridor stays clear
  };
  FP.seatsOf = function (pl, t) { return pl ? pl.anchors.filter(function (a) { return a.t === (t || 'seat'); }) : []; };
  FP.room = function (xa, xb, r, side) {
    var zN = this.zN, zF = this.zF, xc = (xa + xb) / 2, w = xb - xa, self = this, i, t, z, k0 = { keepOk: true };
    var gap = w >= 3.4 ? 0.75 : 0.5, door = Math.round((xc - this.ox) * 2) / 2 + this.ox;
    var vault = r.kind === 'special' && r.zoneKind === 'branch', open = r.kind === 'service';
    function put(name, opts, x, zz, rot) { return self.put(name, opts || {}, x, zz, rot || 0, k0); }
    // the partition on the far side from the core; the near one belongs to the core or to the room before
    if (side === 'L') this.wall(xa, zN, xa, zF, {}); else this.wall(xb, zN, xb, zF, {});
    if (r.kind === 'office' && w < 4) door = side === 'L' ? xb - 0.85 : xa + 0.85;
    if (vault) { this.wall(xa, zF, xb, zF, { gaps: [[door - 1, door + 1]] }); this.put('vaultDoor', {}, door, zF + 0.05, 0, { check: false, noBlock: true }); }
    else if (open) this.wall(xa, zF, xb, zF, { gaps: [[xa + 0.35, xb - 0.35]] });
    else this.wall(xa, zF, xb, zF, { kind: 'glass', gaps: [[door - gap, door + gap]] });
    this.mark(this.keep, door - gap, zF - 1.2, door + gap, zF + 1.2, 1);
    this.paint(xa + 0.1, zN + 0.1, xb - 0.1, zF - 0.1, r.kind === 'kitchen' || open ? 'zoneC' : 'zoneB', 0.012);
    this.rooms.push({ kind: r.kind, name: r.name || '', x0: xa, x1: xb, z0: zN, z1: zF, vault: vault });
    var label = r.name, L = xa + 0.1, Q = xb - 0.1;
    if (r.kind === 'office') {
      this.officeSet(r.person, L, zN + 0.15, Q, zF - 0.1, 'N', side === 'L' ? 'W' : 'E'); label = r.person.title.toUpperCase();
    } else if (r.kind === 'meeting') {
      // narrow rooms have the table along the room, with the screen at its head
      var turn = w < 5, big = w >= 7, seats = big ? 12 : turn ? 8 : w >= 5.5 ? 10 : 8;
      t = put('tableMeeting', { seats: seats }, xc, zN + (turn ? 3.05 : 3.15), turn ? HP : 0);
      if (t) this.seats.meeting.push({ name: r.name, seats: this.seatsOf(t), x: xc, z: zN + 3.1 });
      put('roomScreen', { w: big ? 3.6 : w < 4 ? 2 : 2.4 }, xc, zN + 0.4, 0);
      if (big) { put('credenza', {}, side === 'L' ? L + 0.3 : Q - 0.3, zN + 3.15, side === 'L' ? HP : -HP); put('plantTall', {}, side === 'L' ? Q - 0.6 : L + 0.6, zN + 0.6); }
      else if (w >= 4) put('plant', {}, side === 'L' ? L + 0.35 : Q - 0.35, zF - 0.55);
    } else if (r.kind === 'kitchen') {
      if (w < 4) {                                                   // a galley: everything along one wall
        t = side === 'L' ? [L + 0.36, HP] : [Q - 0.36, -HP];
        put('fridge', {}, t[0], zN + 0.5, t[1]); var gc = put('kitchenCounter', {}, t[0], zN + 1.98, t[1]); this.seats.kitchen = this.seats.kitchen.concat(this.seatsOf(gc));
        put('bin', {}, side === 'L' ? Q - 0.25 : L + 0.25, zN + 0.4);
        t = put('tableRound', {}, side === 'L' ? Q - 1.35 : L + 1.35, zF - 1.7); this.seats.kitchen = this.seats.kitchen.concat(this.seatsOf(t));
      } else {
        put('fridge', {}, L + 0.45, zN + 0.55); var kc = put('kitchenCounter', {}, L + 2.05, zN + 0.55); this.seats.kitchen = this.seats.kitchen.concat(this.seatsOf(kc));
        if (w >= 4.8) put('vendingMachine', {}, L + 3.85, zN + 0.6); else put('bin', {}, L + 3.5, zN + 0.4);
        if (w >= 5.6) { [xc - w / 4 + 0.05, xc + w / 4 - 0.05].forEach(function (x) { t = put('tableRound', {}, x, zN + 3.7); self.seats.kitchen = self.seats.kitchen.concat(self.seatsOf(t)); }); }
        else { t = put('tableRound', {}, xc, zN + 3.6); this.seats.kitchen = this.seats.kitchen.concat(this.seatsOf(t)); }
      }
    } else if (open) {                                               // an alcove by the lifts: lockers on one side, printer, cabinets and bins on the other
      this.line('locker', {}, 5, L + 0.3, zN + 2.65, HP, 0.92);
      put('printer', {}, Q - 0.36, zN + 1.2, -HP); put('filingCabinet', {}, Q - 0.33, zN + 2.05, -HP); put('filingCabinet', {}, Q - 0.33, zN + 2.6, -HP); put('printer', {}, Q - 0.36, zN + 3.5, -HP);
      put('bin', {}, Q - 0.22, zN + 4.15); put('bin', {}, Q - 0.22, zN + 4.5); put('waterCooler', {}, Q - 0.26, zN + 5.05, -HP);
    } else if (r.kind === 'phone') {
      this.line('phoneBooth', {}, Math.floor((w - 0.2) / 1.22), xc, zN + 0.85, 0, 1.22);
      put('armchair', {}, L + 0.55, zN + 3.3, HP); put('coffeeTable', {}, L + 0.55, zN + 4.15, HP); if (w >= 3) put('plantTall', {}, Q - 0.45, zN + 3.4); put('waterCooler', {}, Q - 0.3, zN + 4.4, -HP);
    } else {
      this.special(r.zoneKind, L, zN + 0.15, Q, zF - 0.1, r);
    }
    if (label) this.text(label, xa + 0.35, zF - 0.32, 0.22, { maxW: w - 0.7, alpha: 0.7 });
  };
  /* what stands in the room that belongs to a kind of department. The door is in the middle of the south side */
  FP.special = function (k, xa, za, xb, zb, r) {
    var self = this, w = xb - xa, xc = (xa + xb) / 2, i, t, n, o = { keepOk: true };
    function put(name, opts, x, z, rot) { return self.put(name, opts || {}, x, z, rot || 0, o); }
    function row(name, z, pitch, opts, rot) { self.line(name, opts || {}, Math.max(1, Math.floor((w - 0.05) / pitch)), xc, z, rot || 0, pitch); }
    function meet(seats, z) { t = put('tableMeeting', { seats: w < 4.6 ? 6 : seats }, xc, z, w < 4.6 ? HP : 0); if (t) self.seats.meeting.push({ name: r.name, seats: self.seatsOf(t), x: xc, z: z }); }
    if (k === 'engineering') { row('serverRack', za + 0.7, 0.7); row('serverRack', za + 3.1, 0.7, {}, PI); }
    else if (k === 'branch') { row('depositBoxes', za + 0.4, 1.65); put('safe', {}, xa + 0.45, zb - 2.3, HP); put('safe', {}, xa + 0.45, zb - 1.5, HP); if (w > 3.6) put('depositBoxes', {}, xb - 0.35, zb - 2.2, -HP); }
    else if (k === 'legal') { row('bookshelf', za + 0.25, 1.02); this.line('bookshelf', {}, 3, xa + 0.25, za + 2.2, HP, 1.02); t = put('tableRound', {}, Math.min(xb - 1.35, xc + 0.3), zb - 2.3); }
    else if (k === 'archive') { row('bookshelf', za + 0.25, 1.02); n = Math.floor((zb - za - 1.6) / 0.52); this.line('filingCabinet', {}, n, xa + 0.35, za + 0.75 + n * 0.26, HP, 0.52); this.line('bookshelf', {}, Math.floor((zb - za - 1.6) / 1.02), xb - 0.25, za + 0.75 + Math.floor((zb - za - 1.6) / 1.02) * 0.51, -HP, 1.02); }
    else if (k === 'lab') { row('labFridge', za + 0.45, 0.95); put('fumeHood', {}, xa + 0.5, za + 2.4, HP); put('gasCylinders', {}, xb - 0.25, za + 2.0, -HP); put('sink', {}, xb - 0.3, za + 3.0, -HP); }
    else if (k === 'factory' || k === 'garage') { row(k === 'garage' ? 'tireRack' : 'rackShelf', za + 0.4, 2.05); for (i = 0; i < 3; i++) put('toolChest', {}, xa + 0.35, za + 1.6 + i * 1.0, HP); put('workbench', {}, xb - 0.5, za + 2.6, -HP); }
    else if (k === 'warehouse' || k === 'dock' || k === 'lot') { put('desk', { monitors: 2 }, xa + 0.95, za + 1.3, PI); put(k === 'lot' ? 'keyWall' : 'whiteboard', {}, k === 'lot' ? xc : xb - 1.1, za + 0.2); put('locker', {}, xa + 0.3, za + 3.0, HP); put('locker', {}, xa + 0.3, za + 3.95, HP); put('filingCabinet', {}, xb - 0.35, za + 2.9, -HP); put('waterCooler', {}, xb - 0.3, za + 3.6, -HP); }
    else if (k === 'ward') { row('pharmacyShelf', za + 0.25, 1.22); put('medCart', {}, xb - 0.35, za + 1.7, -HP); put('medCart', {}, xb - 0.35, za + 2.6, -HP); put('sink', {}, xa + 0.3, za + 1.6, HP); put('labFridge', {}, xa + 0.45, za + 2.6, HP); }
    else if (k === 'changing') {                                       // lockers along both sides, benches down the middle
      n = Math.floor((zb - za - 0.5) / 0.92); this.line('locker', {}, n, xa + 0.3, za + 0.1 + n * 0.46, HP, 0.92); this.line('locker', {}, n, xb - 0.3, za + 0.1 + n * 0.46, -HP, 0.92);
      if (w >= 3.4) this.line('waitingBench', {}, 2, xc, za + 2.1, w > 4 ? HP : -HP, 1.9);
    } else if (k === 'clean') {                                          // cupboards along the back and one side, roll cages for laundry
      row('cupboard', za + 0.25, 1.22, { tone: 'medical' }); n = Math.floor((zb - za - 1.6) / 1.22); this.line('cupboard', { tone: 'medical' }, n, xa + 0.25, za + 0.75 + n * 0.61, HP, 1.22);
      put('rollCage', {}, xb - 0.5, za + 1.4, -HP); put('rollCage', {}, xb - 0.5, za + 2.5, -HP); put('sink', {}, xb - 0.3, za + 3.5, -HP);
    } else if (k === 'equipment') {                                     // what waits to be used: a gurney, wheelchairs, gas, monitors
      row('cupboard', za + 0.25, 1.22, { tone: 'medical' }); put('gurney', {}, xa + 0.5, za + 1.9); for (i = 0; i < (this.light ? 1 : 3); i++) put('wheelchair', {}, xb - 0.5, za + 1.1 + i * 0.95, -HP); if (w > 3.6) put('gurney', {}, xa + 1.5, za + 1.9);
      put('gasCylinders', {}, xa + 0.25, zb - 1.7, HP); put('monitorVitals', {}, xa + 0.35, zb - 1.1, HP);
    } else if (k === 'aid') { put('examTable', {}, xa + 0.6, za + 1.2); put('sink', {}, xb - 0.3, za + 1.4, -HP); put('chair', {}, xb - 0.5, za + 2.4, -HP); put('cupboard', { tone: 'medical' }, xb - 0.9, za + 0.25); }
    else if (k === 'clinic') { put('scanner', {}, xc, za + 2.0); put('sink', {}, xa + 0.3, zb - 1.0, HP); }
    else if (k === 'store') { row('rackShelf', za + 0.35, 2.05); put('rackShelf', {}, xa + 0.35, za + 2.4, HP); put('boxStack', { n: 5 }, xb - 0.6, za + 2.0); put('rollCage', {}, xb - 0.5, za + 3.1, -HP); }
    else if (k === 'callcenter' || k === 'control') { meet(8, za + 2.8); put('whiteboard', {}, xc, za + 0.2); }
    else if (k === 'exec') this.set('lounge', xc, za + 0.1, 0, { w: w });
    else if (k === 'studio') { put('printer', {}, xa + 0.45, za + 0.35); put('printer', {}, xa + 1.25, za + 0.35); put('pinBoard', {}, xb - 1.1, za + 0.2); put('tableStudio', {}, xc, za + 2.9, w < 4.2 ? HP : 0); }
    else this.set('library', xc, za + 0.1, 0, { w: w });
  };
  /* A closed office. The desk stands at the window side (win: 'N' or 'S') and faces the door; hug: the side wall it stands
     against when the room is narrow, so that there is a way past it. */
  FP.officeSet = function (p, xa, za, xb, zb, win, hug) {
    var w = xb - xa, d = zb - za, big = p.level === 'exec', o = { keepOk: true }, s = win === 'N' ? 1 : -1, zw = win === 'N' ? za : zb, rot = win === 'N' ? PI : 0;
    var x = w >= 3.9 ? (xa + xb) / 2 : hug === 'W' ? xa + 1.12 : xb - 1.12, far = hug === 'W' ? xb : xa, fs = hug === 'W' ? -1 : 1, g;
    var pl = this.put('deskExec', {}, x, zw + s * 1.5, rot, o);
    if (!pl) pl = this.put('desk', { monitors: 2 }, x, zw + s * 1.4, rot, o);
    if (!pl || !this.sit(p, this.anchor(pl, 'staff'), pl.name)) this.sit(p, { x: (xa + xb) / 2, z: zw + s * 1.2, ry: win === 'N' ? 0 : PI, pose: 'stand' });
    while (pl && (g = this.anchor(pl, 'visitor'))) this.pool(p.deptId, 'guest', [g]);
    this.put('plant', {}, far + fs * 0.35, zw + s * 0.35, 0, o);
    if (d < 4.4) { this.put('bookshelf', {}, (hug === 'W' ? xa : xb) - fs * 0.22, zw + s * (d - 0.65), hug === 'W' ? HP : -HP, o); return pl; }
    // the deep offices on the north side have a corner to sit and talk as well
    var side = hug === 'W' ? xa : xb, r = hug === 'W' ? HP : -HP;
    if (w >= 3.3 || big) { this.put('sofa', {}, side - fs * 0.5, zw + s * (d - 1.75), r, o); if (w >= 3.6) this.put('coffeeTable', {}, side - fs * 1.35, zw + s * (d - 1.75), HP, o); }
    else { this.put('bookshelf', {}, side - fs * 0.22, zw + s * (d - 1.3), r, o); this.put('bookshelf', {}, side - fs * 0.22, zw + s * (d - 2.35), r, o); }
    if (w >= 3.9) this.put('credenza', {}, far + fs * 0.3, zw + s * (d - 2.6), -r, o);
    return pl;
  };
  /* ------------------------------------------------------------------ furniture that belongs together
     Each set is drawn with its back at z = 0 and its front toward +z, centered on x: [prop, options, x, z, turn].
     w, h: the floor it takes. seats: which seats people use ('meeting' for team meetings, 'kitchen' for breaks).
     lean: may stand with its back to an outer wall. */
  var SETS = {
    lounge: { w: 3.4, h: 3.05, lean: 1, seats: 'lobby', items: [['rug', { w: 3, d: 2.1 }, 0, 1.6], ['sofa', {}, 0, 0.5], ['coffeeTable', {}, 0, 1.55], ['armchair', {}, -0.62, 2.58, PI], ['armchair', {}, 0.62, 2.58, PI], ['plantTall', {}, -1.32, 0.4], ['lamp', {}, 1.32, 0.4]] },
    loungeWide: { w: 3.9, h: 2.3, lean: 1, seats: 'lobby', items: [['rug', { w: 3.2, d: 1.8 }, 0, 1.35], ['sofa', {}, 0, 0.5], ['coffeeTable', {}, 0, 1.4], ['armchair', {}, -1.4, 1.5, HP], ['armchair', {}, 1.4, 1.5, -HP], ['plantTall', {}, -1.5, 0.4], ['lamp', {}, 1.45, 0.4]] },
    meet: { w: 3.2, h: 3.1, lean: 1, seats: 'meeting', name: 'MEETING CORNER', items: [['roomScreen', { w: 2 }, 0.15, 0.26], ['tableRound', {}, 0, 1.8], ['plant', {}, -1.25, 0.35]] },
    project: { w: 3, h: 4.1, seats: 'meeting', name: 'PROJECT TABLE', items: [['roomScreen', { w: 2 }, -0.2, 0.26], ['tableMeeting', { seats: 6 }, 0, 2.3, HP], ['plant', {}, 1.2, 0.35]] },
    projectShort: { w: 3, h: 3.3, seats: 'meeting', name: 'PROJECT TABLE', items: [['roomScreen', { w: 2 }, -0.2, 0.26], ['tableMeeting', { seats: 4 }, 0, 1.95, HP], ['plant', {}, 1.2, 0.35]] },
    coffee: { w: 3.5, h: 3.7, seats: 'kitchen', items: [['kitchenCounter', {}, -0.4, 0.38], ['waterCooler', {}, 1.12, 0.3], ['bin', {}, 1.55, 0.25], ['tableRound', {}, 0, 2.4]] },
    print: { w: 3.5, h: 0.8, items: [['plantTall', {}, -1.5, 0.4], ['credenza', {}, -0.18, 0.3], ['printer', {}, 1.05, 0.35], ['bin', {}, 1.62, 0.25]] },
    lockers: { w: 3.7, h: 1.15, items: [['plantTall', {}, -1.4, 0.55], ['locker', {}, -0.45, 0.29, PI], ['locker', {}, 0.45, 0.29, PI], ['locker', {}, -0.45, 0.82], ['locker', {}, 0.45, 0.82], ['plantTall', {}, 1.4, 0.55]] },     // doors on both sides: nobody walks past a bare back
    booths: { w: 3.8, h: 1.7, items: [['phoneBooth', {}, -1.25, 0.65], ['phoneBooth', {}, 0, 0.65], ['phoneBooth', {}, 1.25, 0.65]] },
    library: { w: 3.3, h: 2.75, lean: 1, items: [['bookshelf', {}, -1.03, 0.2], ['bookshelf', {}, 0, 0.2], ['bookshelf', {}, 1.03, 0.2], ['rug', { w: 2.8, d: 1.5 }, 0, 1.75], ['armchair', {}, -0.95, 1.75, HP], ['coffeeTable', {}, 0, 1.75, HP], ['armchair', {}, 0.95, 1.75, -HP]] },
    reading: { w: 3.3, h: 3.4, items: [['bookshelf', {}, -1.03, 0.2], ['bookshelf', {}, 0, 0.2], ['bookshelf', {}, 1.03, 0.2], ['tableRound', {}, 0, 2.05]] },
    shelves: { w: 3.5, h: 0.85, items: [['plant', {}, -1.4, 0.42], ['bookshelf', {}, -0.51, 0.2, PI], ['bookshelf', {}, 0.51, 0.2, PI], ['bookshelf', {}, -0.51, 0.62], ['bookshelf', {}, 0.51, 0.62], ['plant', {}, 1.4, 0.42]] },
    cabinets: { w: 3.5, h: 1.3, items: [['plantTall', {}, -1.4, 0.62], ['filingCabinet', {}, -0.52, 0.32, PI], ['filingCabinet', {}, 0, 0.32, PI], ['filingCabinet', {}, 0.52, 0.32, PI], ['filingCabinet', {}, -0.52, 0.95], ['filingCabinet', {}, 0, 0.95], ['filingCabinet', {}, 0.52, 0.95], ['plantTall', {}, 1.4, 0.62]] },
    windowSeats: { w: 3.6, h: 1.4, items: [['armchair', {}, -0.95, 0.75, PI], ['coffeeTable', {}, 0, 0.75], ['armchair', {}, 0.95, 0.75, PI], ['plantTall', {}, -1.75, 0.7], ['lamp', {}, 1.65, 0.75]] },
    planter: { w: 3.2, h: 0.7, items: [['plantTall', {}, -1.35, 0.3], ['credenza', {}, 0, 0.3], ['plantTall', {}, 1.35, 0.3]] },
    games: { w: 3.3, h: 4.7, items: [['beanbag', {}, -0.9, 0.55], ['beanbag', {}, 0.9, 0.55], ['pingPong', {}, 0, 2.9, HP]] },
    beanbags: { w: 3.3, h: 2.6, items: [['roomScreen', { w: 2 }, 0, 0.26], ['rug', { w: 3, d: 1.7 }, 0, 1.6], ['beanbag', {}, -1.05, 1.7, HP], ['beanbag', {}, 1.05, 1.7, -HP], ['coffeeTable', {}, 0, 1.6, HP]] },
    pinup: { w: 3.4, h: 3.3, items: [['pinBoard', {}, -0.45, 0.2], ['plant', {}, 1.2, 0.3], ['tableStudio', {}, 0, 2.0]] },
    boards: { w: 3.9, h: 0.6, items: [['plantTall', {}, -1.5, 0.3], ['roomScreen', { w: 1.94 }, 0, 0.26], ['plantTall', {}, 1.5, 0.3]] },
    ticker: { w: 3.2, h: 0.5, items: [['tickerBoard', {}, 0, 0.25]] },
    pins: { w: 3.9, h: 0.6, items: [['pinBoard', {}, -1, 0.2], ['bookshelf', {}, 0.75, 0.2], ['plant', {}, 1.6, 0.28]] },
    instruments: { w: 3.6, h: 1.9, items: [['analyzer', {}, -1.1, 0.45], ['analyzer', {}, 0.15, 0.45], ['labFridge', {}, 1.25, 0.45]] },
    hoods: { w: 3.7, h: 1.9, items: [['fumeHood', {}, -0.95, 0.48], ['fumeHood', {}, 0.6, 0.48], ['gasCylinders', {}, 1.65, 0.25]] },
    labIsland: { w: 3, h: 3.1, items: [['labBench', {}, -0.4, 1.5, -HP], ['labBench', {}, 0.4, 1.5, HP], ['sink', {}, 0, 0.3]] },
    coldStore: { w: 3.5, h: 1.7, items: [['labFridge', {}, -1.25, 0.45], ['labFridge', {}, -0.42, 0.45], ['labFridge', {}, 0.42, 0.45], ['labFridge', {}, 1.25, 0.45]] },
    cold: { w: 3.5, h: 0.9, items: [['labFridge', {}, -1.25, 0.42], ['labFridge', {}, -0.42, 0.42], ['labFridge', {}, 0.42, 0.42], ['sink', {}, 1.25, 0.3]] },
    sinks: { w: 3.3, h: 0.7, items: [['sink', {}, -1.2, 0.3], ['pharmacyShelf', {}, -0.2, 0.25], ['pharmacyShelf', {}, 1.02, 0.25]] },
    drugs: { w: 3.8, h: 0.55, items: [['pharmacyShelf', {}, -1.21, 0.25], ['pharmacyShelf', {}, 0, 0.25], ['pharmacyShelf', {}, 1.21, 0.25]] },
    drugShelves: { w: 3.8, h: 2.7, items: [['pharmacyShelf', {}, -1.21, 0.25], ['pharmacyShelf', {}, 0, 0.25], ['pharmacyShelf', {}, 1.21, 0.25], ['pharmacyShelf', {}, -1.21, 1.95, PI], ['pharmacyShelf', {}, 0, 1.95, PI], ['pharmacyShelf', {}, 1.21, 1.95, PI], ['pharmacyShelf', {}, -1.21, 2.37], ['pharmacyShelf', {}, 0, 2.37], ['pharmacyShelf', {}, 1.21, 2.37]] },
    staging: { w: 3.4, h: 2.7, items: [['palletStack', { levels: 2 }, -0.75, 0.6], ['palletStack', { levels: 3 }, 0.75, 0.6], ['palletStack', { levels: 1 }, -0.75, 1.95], ['palletJack', {}, 0.75, 1.75]] },
    wrapping: { w: 3.6, h: 2, items: [['stretchWrapper', {}, -0.9, 0.95], ['palletStack', { levels: 2 }, 0.75, 0.75], ['bin', {}, 1.6, 0.3]] },
    cageField: { w: 3.6, h: 2, items: [['rollCage', {}, -1.2, 0.45], ['rollCage', {}, -0.3, 0.45], ['rollCage', {}, 0.6, 0.45], ['rollCage', {}, 1.45, 0.45], ['boxStack', { n: 6 }, -0.8, 1.45], ['boxStack', { n: 4 }, 0.7, 1.45]] },
    cages: { w: 3.6, h: 0.85, items: [['rollCage', {}, -1.2, 0.4], ['rollCage', {}, -0.3, 0.4], ['rollCage', {}, 0.6, 0.4], ['rollCage', {}, 1.45, 0.4]] },
    shelfRow: { w: 4.1, h: 0.7, items: [['rackShelf', {}, -1.01, 0.32], ['rackShelf', {}, 1.01, 0.32]] },
    testing: { w: 3.4, h: 2.3, items: [['testRig', {}, -0.35, 0.6], ['controlCabinet', {}, 1.35, 0.3], ['toolChest', {}, 1.2, 1.5, -HP]] },
    pumps: { w: 3.4, h: 2.3, items: [['pumpUnit', {}, -1, 0.35], ['pumpUnit', {}, 0.3, 0.35], ['drum', {}, 1.35, 0.35], ['pumpUnit', {}, -1, 1.5], ['pumpUnit', {}, 0.3, 1.5], ['drum', {}, 1.35, 1.5]] },
    partsRack: { w: 4.1, h: 2.4, items: [['rackShelf', {}, -1.01, 0.32], ['rackShelf', {}, 1.01, 0.32], ['boxStack', { n: 5 }, -1, 1.6], ['palletStack', { levels: 1 }, 0.9, 1.6]] },
    tools: { w: 3.7, h: 0.75, items: [['toolChest', {}, -1.25, 0.32], ['toolChest', {}, -0.25, 0.32], ['toolChest', {}, 0.75, 0.32], ['controlCabinet', {}, 1.65, 0.3]] },
    drums: { w: 3.4, h: 0.8, items: [['drum', {}, -1.25, 0.35], ['drum', {}, -0.6, 0.35], ['drum', {}, 0.05, 0.35], ['gasCylinders', {}, 0.75, 0.2], ['locker', {}, 1.45, 0.3]] },
    credenzas: { w: 3.9, h: 0.6, items: [['credenza', {}, -0.95, 0.25], ['credenza', {}, 0.95, 0.25]] },
    coffeeBar: { w: 3.5, h: 1.3, seats: 'kitchen', items: [['kitchenCounter', {}, -0.4, 0.38], ['waterCooler', {}, 1.12, 0.3], ['bin', {}, 1.55, 0.25]] }
  };
  /* places a set with the middle of its back at (x, z), front toward +z turned by rot (quarter turns). o.w: the width there is.
     Nothing is placed unless the whole set fits. */
  FP.set = function (name, x, z, rot, o) {
    var S = SETS[name], c = Math.cos(rot || 0), s = Math.sin(rot || 0), self = this, out = [], ax, az, bx, bz; o = o || {};
    if (!S || (o.w && S.w > o.w + 0.35)) return null;
    var hw = S.w / 2 - 0.15, P = [[-hw, 0.05], [hw, 0.05], [hw, S.h - 0.1], [-hw, S.h - 0.1]].map(function (q) { return [x + q[0] * c + q[1] * s, z - q[0] * s + q[1] * c]; });
    ax = Math.min(P[0][0], P[1][0], P[2][0], P[3][0]); bx = Math.max(P[0][0], P[1][0], P[2][0], P[3][0]); az = Math.min(P[0][1], P[1][1], P[2][1], P[3][1]); bz = Math.max(P[0][1], P[1][1], P[2][1], P[3][1]);
    if (!this.isFree(ax, az, bx, bz, false)) return null;
    this.hadSets = this.hadSets || {}; this.hadSets[name] = (this.hadSets[name] || 0) + 1;
    var tight = o.w && S.w > o.w ? o.w / S.w : 1;                    // a room a little narrower than the set: everything moves closer
    S.items.forEach(function (it) {
      if (self.light && it[0] === 'lamp') return;                    // the biggest buildings do without the lamps
      var ix = it[2] * tight, pl = self.put(it[0], Object.assign({}, it[1]), x + ix * c + it[3] * s, z - ix * s + it[3] * c, (it[4] || 0) + (rot || 0), { keepOk: true, check: false });
      if (pl) out.push(pl);
    });
    var seats = []; out.forEach(function (pl) { seats = seats.concat(self.seatsOf(pl)); });
    if (S.seats === 'meeting') this.seats.meeting.push({ name: S.name, open: true, seats: this.seatsOf(out.filter(function (pl) { return pl.name.indexOf('table') === 0; })[0]), x: x, z: z });
    else if (S.seats === 'kitchen') this.seats.kitchen = this.seats.kitchen.concat(seats);
    return { name: name, props: out, seats: seats, x0: ax, x1: bx, z0: az, z1: bz };
  };
  /* bigger places, for two or three free strips side by side. f(F, x0, z0, x1, z1): furnishes the rectangle */
  var FEATURES = {
    training: { w: 6.4, h: 4.4, max: 5.7, name: 'TRAINING', f: function (F, x0, z0, x1, z1) {
      var w = x1 - x0, xc = (x0 + x1) / 2, n = Math.min(10, Math.floor((w - 1.2) / 0.72)), rows = Math.min(4, Math.floor((z1 - z0 - 2.3) / 0.95) + 1), r, i, seats = [], gap = n >= 7 ? 0.9 : 0;
      F.put('roomScreen', { w: 3 }, xc, z0 + 0.3, 0, { keepOk: true });
      F.put('plantTall', {}, x0 + 0.55, z0 + 0.4, 0, { keepOk: true }); F.put('plantTall', {}, x1 - 0.55, z0 + 0.4, 0, { keepOk: true });
      for (r = 0; r < rows; r++) for (i = 0; i < n; i++) { var pl = F.put('chair', {}, xc + (i - (n - 1) / 2) * 0.72 + (gap ? (i < n / 2 ? -gap / 2 : gap / 2) : 0), z0 + 2.2 + r * 0.95, PI, { keepOk: true }); seats = seats.concat(F.seatsOf(pl)); }
      F.seats.meeting.push({ name: 'TRAINING AREA', open: true, seats: seats, x: xc, z: (z0 + z1) / 2 });
    } },
    canteen: { w: 6.2, h: 4.3, name: 'CANTEEN', f: function (F, x0, z0, x1, z1) {
      var o = { keepOk: true }, w = x1 - x0, x = x0 + 0.5, i, r, nx = Math.floor((w + 0.05) / 2.7), nz = Math.max(1, Math.floor((z1 - z0 - 1.7) / 2.7)), px = w / nx, pz = (z1 - z0 - 1.55) / nz, s = [];
      function take(pl) { s = s.concat(F.seatsOf(pl)); }
      F.put('fridge', {}, x, z0 + 0.42, 0, o); take(F.put('kitchenCounter', {}, x + 1.62, z0 + 0.4, 0, o)); F.put('vendingMachine', {}, x + 3.4, z0 + 0.45, 0, o); if (w > 7) take(F.put('kitchenCounter', {}, x + 5.2, z0 + 0.4, 0, o)); F.put('bin', {}, x1 - 0.35, z0 + 0.3, 0, o);
      for (r = 0; r < nz; r++) for (i = 0; i < nx; i++) take(F.put('tableRound', {}, x0 + px * (i + 0.5), z0 + 1.55 + pz * (r + 0.5), 0, o));
      F.seats.kitchen = F.seats.kitchen.concat(s);
    } },
    projectRoom: { w: 6.4, h: 4.2, max: 6, name: 'PROJECT ROOM', f: function (F, x0, z0, x1, z1) {
      var o = { keepOk: true }, sx = function (v) { return Math.round((v - F.ox - 0.25) * 2) / 2 + F.ox + 0.25; }, sz = function (v) { return Math.round((v - F.oz - 0.25) * 2) / 2 + F.oz + 0.25; };
      var a = sx(x0 + 0.25), b = sx(x1 - 0.25), za = sz(z0 + 0.1), south = z1 > F.zS - 1.2, zb = south ? F.zS - 0.15 : sz(z1 - 0.1), xc = (a + b) / 2, zc = (za + zb) / 2, g = { kind: 'glass' }, seats = b - a > 7.2 ? 10 : 8;
      if (a > F.ox + 0.8) F.wall(a, za, a, zb, g); else a = F.ox + 0.25; if (b < -F.ox - 0.8) F.wall(b, za, b, zb, g); else b = -F.ox - 0.25;
      F.wall(a, za, b, za, { kind: 'glass', gaps: [[b - 1.5, b - 0.5]] }); if (!south) F.wall(a, zb, b, zb, g); F.mark(F.keep, b - 1.5, za - 1, b - 0.5, za + 1, 1);
      F.paint(a + 0.1, za + 0.1, b - 0.1, zb - 0.05, 'zoneB', 0.013);
      F.put('roomScreen', { w: 2.4 }, a + 0.35, zc, HP, o); F.put('plantTall', {}, b - 0.55, zb - 0.55, 0, o); F.put('credenza', {}, xc - 0.6, za + 0.3, 0, o);
      var t = F.put('tableMeeting', { seats: seats }, xc + 0.35, zc + 0.15, 0, o); if (t) F.seats.meeting.push({ name: 'PROJECT ROOM', open: true, seats: F.seatsOf(t), x: xc, z: zc });
      F.rooms.push({ kind: 'meeting', name: 'PROJECT ROOM', x0: a, x1: b, z0: za, z1: zb });
    } },
    breakArea: { w: 7, h: 3.9, max: 4.8, name: 'BREAK AREA', f: function (F, x0, z0, x1, z1) {
      var w = x1 - x0, h = z1 - z0; F.set('coffee', x0 + Math.max(1.8, w * 0.27), z0 + Math.min(0.6, (h - 3.7) / 2), 0, {}); F.set('lounge', x1 - Math.max(1.8, w * 0.27), z0 + Math.min(1, (h - 3.05) / 2), 0, {});
      if (h > 5.2) F.set('planter', x0 + w * 0.27, z1 - 0.65, 0, {});
    } },
    games: { w: 7, h: 4.6, max: 5.4, name: 'GAMES', f: function (F, x0, z0, x1, z1) {
      var o = { keepOk: true }, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2; F.put('pingPong', {}, x0 + 2.2, zc, 0, o); F.set('beanbags', x1 - 1.9, zc - 1.4, 0, {}); void xc;
      F.put('plantTall', {}, x0 + 0.5, z0 + 0.5, 0, o); F.put('waterCooler', {}, x0 + 1.4, z0 + 0.3, 0, o); F.put('waitingBench', {}, x0 + 2.2, z1 - 0.45, PI, o);
    } },
    stacks: { w: 6.6, h: 4.2, max: 6, name: 'LIBRARY', f: function (F, x0, z0, x1, z1) {
      var o = { keepOk: true }, w = x1 - x0, n = Math.min(5, Math.floor((w - 3.2) / 1.9)), k = Math.min(5, Math.floor((z1 - z0 - 0.6) / 1.02)), i, j, zs = (z0 + z1) / 2 - k * 1.02 / 2 + 0.51;
      for (i = 0; i < n; i++) for (j = 0; j < k; j++) { F.put('bookshelf', {}, x0 + 0.7 + i * 1.9, zs + j * 1.02, -HP, o); F.put('bookshelf', {}, x0 + 1.08 + i * 1.9, zs + j * 1.02, HP, o); }
      var t = F.put('tableRound', {}, x1 - 1.5, z0 + 1.6, 0, o); if (t) F.seats.meeting.push({ name: 'LIBRARY TABLE', open: true, seats: F.seatsOf(t), x: t.x, z: t.z });
      if (z1 - z0 > 5.2) F.put('tableRound', {}, x1 - 1.5, z0 + 4.4, 0, o);
    } },
    focus: { w: 6.4, h: 3.1, max: 5.6, name: 'FOCUS AREA', f: function (F, x0, z0, x1, z1) {
      var w = x1 - x0, h = z1 - z0, n = Math.max(2, Math.min(4, Math.floor((w - 4) / 1.25)));
      F.line('phoneBooth', {}, n, x0 + 0.05 + n * 0.625, z0 + 0.7, 0, 1.25); F.set('loungeWide', x1 - 1.8, z0 + Math.max(0.1, (h - 2.3) / 2 - 0.3), 0, {});
      if (h > 4.4) F.set('windowSeats', x0 + 2, z1 - 1.5, 0, {}); else F.line('plant', {}, n, x0 + 0.05 + n * 0.625, z0 + 2.75, 0, 1.1);
    } },
    huddle: { w: 6.4, h: 3.1, max: 5.9, name: 'HUDDLE TABLES', f: function (F, x0, z0, x1, z1) {
      var h = Math.min(z1 - z0, 4.2), nm = h >= 4.1 ? 'project' : h >= 3.3 ? 'projectShort' : 'meet'; F.set(nm, x0 + (x1 - x0) * 0.26, z0 + 0.05, 0, {}); F.set(nm, x1 - (x1 - x0) * 0.26, z0 + 0.05, 0, {});
      if (z1 - z0 - h > 1.5) F.set('windowSeats', (x0 + x1) / 2, z1 - 1.5, 0, {});
    } },
    lounges: { w: 6.8, h: 3, max: 5.3, name: 'LOUNGE', f: function (F, x0, z0, x1, z1) {
      var o = { keepOk: true }, xc = (x0 + x1) / 2, zc = z0 + Math.min(1.75, (z1 - z0) / 2); F.put('rug', { w: 5, d: 2.2 }, xc, zc, 0, o);
      F.put('sofa', {}, xc - 1.15, zc - 1.1, 0, o); F.put('sofa', {}, xc + 1.15, zc - 1.1, 0, o); F.put('coffeeTable', {}, xc - 1.1, zc, 0, o); F.put('coffeeTable', {}, xc + 1.1, zc, 0, o);
      F.put('armchair', {}, xc - 1.7, zc + 1, PI, o); F.put('armchair', {}, xc - 0.55, zc + 1, PI, o); F.put('armchair', {}, xc + 0.55, zc + 1, PI, o); F.put('armchair', {}, xc + 1.7, zc + 1, PI, o);
      F.put('plantTall', {}, x0 + 0.5, zc - 1.1, 0, o); F.put('lamp', {}, x1 - 0.5, zc - 1.1, 0, o); if (z1 - z0 > 5) F.set('windowSeats', xc, z1 - 1.5, 0, {});
    } },
    hotdesks: { w: 6.4, h: 3.2, max: 5, name: 'FREE DESKS', f: function (F, x0, z0, x1, z1) {
      var xs = [x0 + (x1 - x0) * 0.26, x1 - (x1 - x0) * 0.26], k = Math.min(3, Math.floor((z1 - z0 + 0.02) / 1.6));      // for people who come over from another floor
      xs.forEach(function (x) { x = Math.round((x - F.ox - 0.25) * 2) / 2 + F.ox + 0.25; for (var i = 0; i < k * 2; i++) F.put('desk', { monitors: 1, laptop: i % 3 === 0 }, x + (i % 2 ? 0.4 : -0.4), z0 + 0.85 + Math.floor(i / 2) * 1.6, i % 2 ? HP : -HP, { check: false }); });
    } }
  };
  FP.feature = function (name, x0, z0, x1, z1) {
    var Q = FEATURES[name]; if (!Q || x1 - x0 < Q.w || z1 - z0 < Q.h - 0.01 || !this.isFree(x0 + 0.25, z0 + 0.05, x1 - 0.25, z1 - 0.05, false)) return false;
    Q.f(this, x0, z0, x1, z1); (this.had = this.had || {})[name] = 1; this.text(Q.name, x0 + 0.3, z0 - 0.12, 0.24, { alpha: 0.7, maxW: x1 - x0 - 1 }); return true;
  };

  /* ------------------------------------------------------------------ a zone and its benches */
  function Zone(F, z) {
    this.F = F; this.z = z; this.dept = z.dept; this.kind = z.kind; this.rng = F.rng;
    this.x0 = z.x0; this.x1 = z.x1; this.z0 = F.zA + 0.15; this.z1 = z.z1; this.spans = z.spans || [[z.x0, z.x1]];
    var by = (this.by = { desk: [], office: [], counter: [], bench: [], machine: [], bay: [], floor: [] });
    z.staff.forEach(function (p) { if (!F.stations[p.id]) (by[p.station] || by.desk).push(p); });
    by.office = headsOf(by.office); this.extra = by.office.splice(CLOSED[F.L.world.sizeIdx]); by.desk = this.extra.concat(by.desk);
    var vis = (this.vis = { counter: [], waiting: [], bed: [], browsing: [], vehicle: [], meeting: [], lobby: [] });
    z.visitors.forEach(function (p) { (vis[p.place] || vis.lobby).push(p); });
    this.ground = F.fl.index === 0; this.turn = F.fl.index * 3 + F.zones.indexOf(z) * 2;
  }
  var ZP = Zone.prototype;
  ZP.w = function () { return this.x1 - this.x0; };
  ZP.d = function () { return this.z1 - this.z0; };
  ZP.put = function (name, opts, x, z, rot, o) { return this.F.put(name, opts, x, z, rot, o); };
  ZP.pool = function (place, pl, t) { if (pl) this.F.pool(this.dept.id, place, pl.anchors.filter(function (a, i) { return a.t === (t || 'visitor') && !pl.used[i]; })); };
  /* seat a person at the next staff anchor of a placed prop */
  ZP.seat = function (person, pl) { return pl && person ? this.F.sit(person, this.F.anchor(pl, 'staff'), pl.name) : false; };

  /* Benches. DESK: width along the bench and depth of one desk. A row of benches is as long as its longest bench; a head at the
     end takes HEADL more (desk across the end, chair behind it); between two rows runs an aisle. */
  var DESK = { desk: [1.6, 0.8], deskCall: [1.3, 0.75], deskTrading: [1.8, 0.85], deskStanding: [1.5, 0.75], labBench: [2, 0.8], packTable: [2.2, 0.95], workbench: [2.1, 0.9], assemblyStation: [1.9, 0.9] }, FLAT = { labBench: 1, packTable: 1, workbench: 1, assemblyStation: 1 }, HEADL = 1.4, AISLE = 1.5, STRIP = [3.55, 3.9, 4, 4];
  var rowCache = {};
  function fitRow(len, fw, kmax, flat) { var k = Math.min(kmax, Math.floor((len + 0.02) / fw)), h = flat ? 0 : Math.min(kmax, Math.floor((len - HEADL + 0.02) / fw)); return { len: len, k: k, h: h >= 2 ? h : 0, cap: Math.max(2 * k, h >= 2 ? 2 * h + 1 : 0) }; }
  /* the rows of benches for a zone of depth d: their lengths from the corridor to the windows, the longest at the windows */
  function rowsFor(d, desk) {
    var fw = DESK[desk][0], kmax = desk === 'deskCall' ? 5 : 4, key = desk + d.toFixed(2); if (rowCache[key]) return rowCache[key];
    var lens = [], k, best = null; for (k = FLAT[desk] ? 1 : 2; k <= kmax; k++) { lens.push(k * fw); if (!FLAT[desk]) lens.push(k * fw + HEADL); } lens.sort(function (a, b) { return a - b; });
    (function go(rows, from, left) {
      if (rows.length) {
        var cap = rows.reduce(function (a, l) { return a + fitRow(l, fw, kmax, FLAT[desk]).cap; }, 0), score = cap - rows.length * (FLAT[desk] ? (rows[0] < 3 && d > 5 ? 2 : -0.3) : 0.6) - left * 0.01;
        if (!best || score > best.score + 1e-9) best = { rows: rows.slice(), score: score, left: left };
      }
      if (rows.length >= 4) return;
      for (var i = from; i < lens.length; i++) { var l = left - lens[i] - (rows.length ? AISLE : 0); if (l < -0.01) break; go(rows.concat([lens[i]]), i, l); }
    })([], 0, d);
    if (!best) best = { rows: [Math.max(1, d)], left: 0 };
    // what is left over goes to the cross aisles and, up to a meter, in front of the benches at the corridor
    var n = best.rows.length, top = n === 1 ? 0 : Math.min(0.4, best.left * 0.3), gap = n > 1 ? AISLE + (best.left - top) / (n - 1) : 0, z = top;
    return (rowCache[key] = best.rows.map(function (l) { var len = n === 1 ? d : l, r = fitRow(len, fw, kmax, FLAT[desk]); r.z = z; z += len + gap; return r; }));
  }
  /* the teams among some people: whoever leads three or more of them, with everyone who reports to them directly or through a senior */
  function teamsOf(people, world) {
    var here = {}, by = {}, teams = [];
    people.forEach(function (p) { here[p.id] = p; });
    people.forEach(function (p) { if (p.reports.filter(function (id) { return here[id]; }).length >= 3) by[p.id] = { lead: p, people: [] }; });
    people.forEach(function (p) {
      if (by[p.id]) { teams.push(by[p.id]); return; }
      var m = p.managerId, last = m, guard = 0;
      while (m != null && !by[m] && here[m] && guard++ < 8) { m = world.people[m].managerId; if (m != null) last = m; }
      var key = m != null && by[m] ? m : 'x' + last;
      if (!by[key]) { by[key] = { lead: null, people: [] }; teams.push(by[key]); }
      by[key].people.push(p);
    });
    return teams;
  }
  /* teams cut into groups, one bench each. ch: places beside a head, c: places on a bench without one. loose: rather one group
     more than a rest of one or two people; else such rests of several teams share a bench */
  function groupsOf(teams, ch, c, loose) {
    var out = [], rest = [];
    teams.forEach(function (t, ti) {
      var m = t.people.slice(), lead = t.lead, n;
      if (lead && !ch) { m.unshift(lead); lead = null; }
      if (lead) {
        n = Math.min(m.length, ch);
        if (loose && m.length > n && m.length - n < 3) n = Math.max(2, 2 * Math.ceil(m.length / 4));
        out.push({ team: ti, lead: lead, people: m.splice(0, n) });
      }
      while (m.length) {
        n = Math.min(m.length, c);
        if (m.length > c && m.length - n < 3) n = Math.max(2, 2 * Math.ceil(m.length / 4));
        if (n < 3 && !loose && (out.length || teams.length > 1)) { rest = rest.concat(m.splice(0)); break; }
        out.push({ team: ti, lead: null, people: m.splice(0, n) });
      }
    });
    while (rest.length) out.push({ team: -1, lead: null, people: rest.splice(0, rest.length > c && rest.length - c < 3 ? Math.max(2, c - 2) : c) });
    return out;
  }
  function capsOf(rows) { var ch = 0, c = 99; rows.forEach(function (r) { ch = Math.max(ch, 2 * r.h); c = Math.min(c, 2 * r.k); }); return { ch: ch, c: Math.max(2, c) }; }
  /* how many strips of benches some people need, with some places to meet between them. extra: cells for other things, south: how many of those must lie at the windows */
  function strips(people, world, d, desk, extra, south) {
    var rows = rowsFor(d, desk), q = capsOf(rows), g = groupsOf(teamsOf(people, world), q.ch, q.c, false), heads = g.filter(function (x) { return x.lead; }).length, all = g.length + (extra || 0);
    if (all > (world.sizeIdx < 2 ? 4 : 2)) all += Math.max(1, Math.round(g.length * 0.2));
    return Math.max(1, Math.ceil(all / rows.length - 0.01), Math.ceil(heads / Math.max(1, rows.filter(function (r) { return r.h && 2 * r.h >= q.ch; }).length)), south || 0);
  }
  /* divides the zone into cells: strips by rows. min: at least so many strips when there is room */
  ZP.grid = function (desk, min, spans) {
    var self = this, F = this.F, rows = rowsFor(this.d(), desk), cells = [], n = 0, strip = 0; spans = spans || this.spans;
    var ns = spans.map(function (s) { var w = s[1] - s[0], k = Math.max(1, Math.round(w / 4.2)); while (k > 1 && w / k < 3.45) k--; n += k; return k; });
    while (min && n < min) {
      var bi = -1, bw = 3.4; spans.forEach(function (s, i) { var w = (s[1] - s[0]) / (ns[i] + 1); if (w >= bw) { bw = w; bi = i; } });
      if (bi < 0) break; ns[bi]++; n++;
    }
    spans.forEach(function (s, i) {
      var w = (s[1] - s[0]) / ns[i];
      for (var k = 0; k < ns[i]; k++, strip++) rows.forEach(function (r, ri) {
        var a = s[0] + k * w, xc = Math.round((a + w / 2 - F.ox - 0.25) * 2) / 2 + F.ox + 0.25;
        cells.push({ x0: a, x1: a + w, xc: xc, w: w, z0: self.z0 + r.z, z1: self.z0 + r.z + r.len, len: r.len, k: r.k, h: r.h, row: ri, strip: strip, span: i, north: ri === 0, south: ri === rows.length - 1,
          west: a - F.ox < 0.8, east: -F.ox - (a + w) < 0.8, used: false });
      });
    });
    return { rows: rows, strips: strip, cells: cells };
  };
  /* one group at a bench in a cell: desks in pairs facing each other, the head across the end by the window (or by the corridor) */
  ZP.bench = function (cell, g, desk, optsFn) {
    var fw = DESK[desk][0], fd = DESK[desk][1], cols = Math.max(1, Math.ceil(g.people.length / 2)), F = this.F, up = !cell.south && cell.north;      // up: the head sits at the corridor end
    var len = cols * fw, all = len + (g.lead ? HEADL : 0), z0 = up ? cell.z0 : cell.z1 - all, za = z0 + (g.lead && up ? HEADL : 0), left = [], i, pl, z, o = { check: false };
    // the bench is checked as a whole: desks that touch share cells of the walking grid
    if (!F.isFree(cell.xc - fd, z0 + 0.05, cell.xc + fd, z0 + all - 0.05, false)) return (g.lead ? [g.lead] : []).concat(g.people);
    for (i = 0; i < cols * 2; i++) {
      var p = g.people[i], west = i % 2 === 0; z = za + (Math.floor(i / 2) + 0.5) * fw;
      pl = this.put(desk, p ? (optsFn ? optsFn(p) : {}) : { monitors: 1, laptop: true }, cell.xc + (west ? -fd / 2 : fd / 2), z, west ? -HP : HP, o);      // an odd group has a free desk for a guest
      if (p && (!pl || !this.seat(p, pl))) left.push(p);
    }
    if (g.lead) {
      z = up ? za - 0.42 : za + len + 0.42;
      pl = this.put('desk', { monitors: 2, papers: true }, cell.xc, z, up ? PI : 0, o);
      if (!pl || !this.seat(g.lead, pl)) left.push(g.lead);
    }
    cell.used = true; cell.b0 = z0; cell.b1 = z0 + all;
    F.mark(F.keep, cell.xc - 1.45, z0, cell.xc + 1.45, z0 + all, 1);
    return left;
  };
  /* which strips get benches when there are more strips than needed: benches in blocks, and between them two or three free strips
     side by side, so that there is room for a place to meet, a training area or a canteen instead of single gaps */
  ZP.benchStrips = function (G, groups) {
    var rows = {}, order = [], i, out = {}; G.cells.forEach(function (c) { if (c.used || c.done || c.k < 1) return; if (!rows[c.strip]) { rows[c.strip] = 0; order.push(c.strip); } rows[c.strip]++; });
    var N = order.length, B = 0, got = 0; while (B < N && got < groups) got += rows[order[B++]];
    var free = N - B, runs, seq = [], first; if (free < 2 || !B) return null;
    runs = Math.max(1, Math.round(free / 2.4)); first = B > runs; if (!first) runs = Math.min(runs, B + (B < runs ? 1 : 0));      // blocks of benches at both ends, or free strips there when there are few benches
    var blocks = first ? runs + 1 : runs > B ? B : runs, b = 0, f = 0;
    for (i = 0; i < Math.max(blocks, runs) * 2; i++) {
      var bench = first || runs === B ? i % 2 === 0 : i % 2 === 1, k, n;
      if (bench) { if (b >= blocks) continue; n = Math.round((b + 1) * B / blocks) - Math.round(b * B / blocks); b++; } else { if (f >= runs) continue; n = Math.round((f + 1) * free / runs) - Math.round(f * free / runs); f++; }
      for (k = 0; k < n; k++) seq.push(bench);
    }
    if (this.turn % 2) seq.reverse();
    seq.forEach(function (q, j) { if (q) out[order[j]] = 1; }); return out;
  };
  /* the groups of a zone onto its cells: spread evenly over the strips, the rest of a team next to its bench. Returns who found no place */
  ZP.assign = function (G, groups, desk, optsFn) {
    var self = this, left = [], heads = groups.filter(function (g) { return g.lead; }), rest = groups.filter(function (g) { return !g.lead; }), home = {}, out = [], only = this.benchStrips(G, groups.length);
    function free(test) { var all = G.cells.filter(function (c) { return !c.used && !c.done && test(c); }), some = only ? all.filter(function (c) { return only[c.strip]; }) : all; return some.length ? some : all; }
    function place(list, test) {
      var open = {}, order = []; free(function (c) { return test(c, null); }).forEach(function (c) { if (!open[c.strip]) { open[c.strip] = 1; order.push(c.strip); } });
      list.forEach(function (g, i) {
        var want = g.team >= 0 && home[g.team] != null ? home[g.team] + 0.2 : order.length ? order[Math.min(order.length - 1, Math.floor((i + 0.5) * order.length / list.length))] : 0, c = null, bd = 1e9;
        free(function (q) { return test(q, g); }).forEach(function (q) { var dist = Math.abs(q.strip - want) + (q.south ? 0 : 0.1); if (dist < bd) { bd = dist; c = q; } });
        if (!c) { left.push(g); return; }
        if (home[g.team] == null) home[g.team] = c.strip;
        c.used = true; c.g = g;
      });
    }
    place(heads, function (c, g) { return c.h > 0 && (!g || 2 * c.h >= g.people.length); });
    rest.sort(function (a, b) { return b.people.length - a.people.length; });
    place(rest, function (c, g) { return c.k > 0 && (!g || 2 * c.k >= g.people.length); });
    left.forEach(function (g) {                                      // a head too many: into any bench that is long enough, as one of the group
      var all = (g.lead ? [g.lead] : []).concat(g.people), c = free(function (q) { return 2 * q.k >= all.length; })[0];
      c = c || free(function (q) { return q.k > 0; }).sort(function (a, b) { return b.k - a.k; })[0];
      if (c) { c.used = true; c.g = { team: g.team, lead: null, people: all }; } else out = out.concat(all);
    });
    G.cells.forEach(function (c) {                                   // a bench never gets more people than it has places
      var g = c.g; if (!g) return;
      var room = 2 * (g.lead ? c.h : c.k); if (g.people.length > room) out = out.concat(g.people.splice(room));
      out = out.concat(self.bench(c, g, desk, optsFn));
    });
    return out;
  };
  /* design teams: up to six people around a big studio table, their head at a desk by the window */
  ZP.tables = function (G, groups, optsFn) {
    var self = this, out = [], open = [];
    var only = this.benchStrips(G, groups.length), all = G.cells.filter(function (c) { return !c.used && !c.done && c.z1 - c.z0 >= 2.7; }), free = only ? all.filter(function (c) { return only[c.strip]; }) : all;
    if (free.length < groups.length) free = all;
    groups.slice().sort(function (a, b) { return (b.lead ? 1 : 0) - (a.lead ? 1 : 0); }).forEach(function (g) {
      // a head sits at a desk by the window where the cell is long enough for it, else at the table
      var fit = free.filter(function (q) { return !q.used; }), long = fit.filter(function (q) { return q.z1 - q.z0 >= 4.3; }), c = (g.lead && long.length ? long : fit)[0];
      if (!c) { out = out.concat(g.lead ? [g.lead] : [], g.people); return; }
      var head = g.lead && c.z1 - c.z0 >= 4.3, who = head || !g.lead ? g.people : [g.lead].concat(g.people), z1 = c.z1 - (head ? HEADL + 0.1 : 0.15), pl = self.put('tableStudio', {}, c.xc, z1 - 1.3, HP, { keepOk: true });
      who.forEach(function (p) { if (!pl || !self.seat(p, pl)) out.push(p); }); open.push(pl);
      if (head) { pl = self.put('desk', optsFn(g.lead), c.xc, c.z1 - HEADL + 0.42, 0, { keepOk: true }); if (!pl || !self.seat(g.lead, pl)) out.push(g.lead); }
      c.used = true; c.b0 = z1 - 2.6; c.b1 = c.z1; self.F.mark(self.F.keep, c.xc - 1.3, c.b0, c.xc + 1.3, c.b1, 1);
    });
    return out.filter(function (p) { return !open.some(function (pl) { return pl && self.seat(p, pl); }); });      // who is left takes a free stool at another table
  };
  /* glass offices at the windows, in the lower part of the cells farthest from the lifts, side by side */
  ZP.offices = function (G, people) {
    var self = this, F = this.F, left = [], west = Math.abs(this.x0 + 2.25) > Math.abs(this.x1 + 2.25), prev = null;
    var list = G.cells.filter(function (c) { return c.south && !c.used && !c.done; }).sort(function (a, b) { return west ? a.strip - b.strip : b.strip - a.strip; });
    function snap(v, o) { return Math.round((v - o - 0.25) * 2) / 2 + o + 0.25; }
    people.forEach(function (p, i) {
      var c = list[i]; if (!c) { left.push(p); return; }
      var dp = Math.min(3.75, c.len), za = snap(c.z1 - dp, F.oz); if (c.len - dp < 0.6) za = Math.max(snap(c.z0, F.oz), F.zA);
      var xa = snap(c.x0, F.ox), xb = snap(c.x1, F.ox), g = { kind: 'glass' }, joinW = prev && Math.abs(prev.x1 - c.x0) < 0.05, joinE = prev && Math.abs(prev.x0 - c.x1) < 0.05;
      if (c.west) xa = F.ox + 0.25; if (c.east) xb = -F.ox - 0.25;
      var hug = joinE || (!joinW && west) ? 'W' : 'E', door = hug === 'W' ? xb - 0.9 : xa + 0.9;
      F.wall(xa, za, xb, za, { kind: 'glass', gaps: [[door - 0.5, door + 0.5]] });
      if (xa > F.ox + 0.3 && !joinW) F.wall(xa, za, xa, F.zS - 0.15, g);
      if (xb < -F.ox - 0.3 && !joinE) F.wall(xb, za, xb, F.zS - 0.15, g);
      F.mark(F.keep, door - 0.5, za - 1, door + 0.5, za + 1, 1);
      F.paint(xa + 0.1, za + 0.1, xb - 0.1, F.zS - 0.1, 'zoneB', 0.013);
      F.rooms.push({ kind: 'office', name: p.title, x0: xa, x1: xb, z0: za, z1: F.zS });
      F.officeSet(p, xa + 0.1, za + 0.1, xb - 0.1, F.zS - 0.15, 'S', hug);
      F.text(p.title.toUpperCase(), xa + (hug === 'W' ? 0.3 : 1.6), za + 0.42, 0.2, { maxW: xb - xa - 2, alpha: 0.7 });
      prev = c; c.done = true; c.b0 = za; c.b1 = c.z1; c.office = true;
    });
    return left;
  };
  /* counters for people from other floors (a help desk): on the corridor, the staff behind them */
  ZP.helpDesk = function (G, people, place) {
    var self = this, F = this.F, list = G.cells.filter(function (c) { return c.north && !c.used && !c.done; }).sort(function (a, b) { return Math.abs(a.xc + 2.25) - Math.abs(b.xc + 2.25); }), left = people.slice();
    list.forEach(function (c) {
      if (!left.length) return;
      var n = Math.min(left.length, Math.floor((c.w - 0.3) / 1.6)), pl, i;
      if (n === 1) pl = self.put('receptionDesk', {}, c.xc, c.z0 + 0.75, PI, { keepOk: true }); else pl = self.put('serviceCounter', { positions: n }, c.xc, c.z0 + 0.7, PI, { keepOk: true });
      if (!pl) return;
      for (i = 0; i < n; i++) if (!self.seat(left[0], pl)) break; else left.shift();
      self.pool(place || 'counter', pl);
      F.mark(F.keep, c.x0 + 0.2, c.z0, c.x1 - 0.2, c.z0 + 2.1, 1);
      c.top = c.z0; c.z0 += 2.5; c.len = c.z1 - c.z0; c.k = Math.floor((c.len + 0.02) / 1.6); c.h = 0; c.north = false; c.counter = true;
    });
    return left;
  };
  /* The first row in front of the lifts is what people see first when they come out: only low things and plants stand there,
     nothing with a high back. */
  var LOW = { lounge: 1, loungeWide: 1, planter: 1, windowSeats: 1, print: 1, credenzas: 1, lounges: 1, hotdesks: 1 };
  FP.atLift = function (x0, x1, z) { return z < this.zA + 1.4 && x1 > -4.65 && x0 < 0.15; };          // the lifts are at x -2.25
  /* furnishes what is free: whole cells, and the part of a cell that a short bench leaves over.
     L: { main: sets for whole cells, small: low or flat sets for the end of a bench, features: bigger places } */
  ZP.fill = function (G, L) {
    var self = this, F = this.F, im = this.turn, is = this.turn, B = F.L;
    var had = (F.hadSets = F.hadSets || {}), LOWS = ['lounge', 'loungeWide', 'planter'];
    function next(list, i0, h, w, low) {                             // of the sets that fit, one this floor has least of
      var best = null, bn = 1e9;
      for (var k = 0; k < list.length; k++) { var nm = list[(i0 + k) % list.length], S = SETS[nm], n = had[nm] || 0; if (low && !LOW[nm]) continue; if (S.h <= h + 0.02 && S.w <= w + 0.3 && n < bn) { bn = n; best = { name: nm, h: S.h, i: i0 + k + 1 }; } }
      return best || (low && list !== LOWS ? next(LOWS, 0, h, w, true) : null);
    }
    function small(c, z0, h, w) { var q = next(L.small, is, h, w, F.atLift(c.x0, c.x1, z0)); if (q && F.set(q.name, c.xc, z0 + 0.05, 0, { w: w })) { is = q.i; return q.h; } return 0; }
    function lean(c, z0, z1) {                                       // against the outer wall, the front into the room
      if (!(c.west || c.east) || c.w < 3.3) return 0;
      for (var k = 0; k < L.main.length; k++) {
        var nm = L.main[(im + k) % L.main.length], S = SETS[nm]; if (!S.lean || S.w > z1 - z0 + 0.1 || S.h > c.w - 0.2) continue;
        var zc = z1 - Math.max(S.w / 2, Math.min((z1 - z0) / 2, S.w / 2 + 0.6));
        if (F.set(nm, c.west ? F.ox + 0.45 : -F.ox - 0.45, zc, c.west ? HP : -HP, {})) { im += k + 1; return zc - S.w / 2; }
      }
      return 0;
    }
    function stack(c, z0, z1) {                                      // from the windows toward the corridor
      var h = z1 - z0, w = c.w - 0.2, guard = 0, q, got;
      while (h >= 2.2 && guard++ < 4) {
        got = lean(c, z0, z1);
        if (got) { z1 = got - 0.8; h = z1 - z0; continue; }
        q = next(L.main, im, h, w); if (!q) break;
        var at = z1 - q.h - (h - q.h < 1.2 ? (h - q.h) / 2 : 0.05);
        if (!LOW[q.name] && F.atLift(c.x0, c.x1, at)) { q = next(L.main, im, h, w, true); if (!q) break; at = z1 - q.h - (h - q.h < 1.2 ? (h - q.h) / 2 : 0.05); }
        if (!F.set(q.name, c.xc, at, 0, { w: w })) break;
        im = q.i; z1 = at - 0.9; h = z1 - z0;
      }
      if (h >= 0.5) small(c, z0, h, w);
    }
    // bigger places first, where two or three strips side by side are free
    var free = function (c) { return c && !c.used && !c.done && !c.counter; };
    if (L.features) for (var r = 0; r < G.rows.length; r++) {
      var row = G.cells.filter(function (c) { return c.row === r; }), i = 0;
      while (i < row.length) {
        var n = 0; while (free(row[i + n]) && row[i + n].span === row[i].span) n++;
        if (n < 2) { i += Math.max(1, n); continue; }
        var take = n === 3 || n > 4 ? (row[i].w < 3.9 && n > 4 ? 3 : 2) : 2, ok = false, off = n === 3 && (B.features + r) % 2 ? 1 : 0;
        var a = row[i + off], b = row[i + off + take - 1], za = a.z0, H, j;
        for (var again = true; again;) {                             // one below the other as long as there is depth for another one
          again = false; H = a.z1 - za;
          for (var k = 0; k < L.features.length && !again; k++) {
            var nm = L.features[(B.features + k) % L.features.length], hh = Math.min(H, FEATURES[nm].max || 99); if ((F.had && F.had[nm]) || H < FEATURES[nm].h || (!LOW[nm] && F.atLift(a.x0, b.x1, za))) continue;      // each of them once on a floor
            if (H - hh < 1.5) hh = H;
            if (F.feature(nm, a.x0 + 0.1, za, b.x1 - 0.1, za + hh)) { ok = again = true; if (!LOW[nm]) B.features += k + 1; za += hh + 1; }
          }
        }
        if (ok) for (j = 0; j < take; j++) { row[i + off + j].done = true; if (a.z1 - za >= 0.5) stack(row[i + off + j], za, a.z1); }
        i += ok ? off + take + (n - off - take > 2 ? 1 : 0) : n;
      }
    }
    G.cells.forEach(function (c) {
      if (c.office) { if (c.b0 - c.z0 >= 1.6) { var h = c.b0 - c.z0 - 1.1; if (h >= 2.4) stack(c, c.z0, c.b0 - 1.1); else if (h >= 0.5) small(c, c.z0, h, c.w - 0.2); } return; }
      if (c.done) return;
      if (!c.used) { stack(c, c.z0, c.z1 - 0.05); return; }
      var up = c.b0 - c.z0 - 1, dn = c.z1 - c.b1 - 1;
      if (up >= 2.3) stack(c, c.z0, c.b0 - 1); else if (up >= 0.5) small(c, c.z0, up, c.w - 0.2);
      if (dn >= 2.3) stack(c, c.b1 + 1, c.z1); else if (dn >= 0.5) small(c, c.b1 + 1, dn, c.w - 0.2);
    });
  };
  /* find any free place for a prop in the zone and seat the person there: the last resort */
  ZP.anywhere = function (person, name, opts) {
    var p = getProp(name, opts, this.rng), w = Math.max(p.w || 1.6, 1), d = Math.max(p.d || 1.6, 1);
    this.F.tight = (this.F.tight || 0) + 1;
    for (var pad = 0.5; pad >= 0; pad -= 0.25) for (var z = this.z0 + d / 2 + 0.25; z < this.z1 - d / 2; z += 0.5) for (var x = this.x0 + w / 2 + 0.25; x < this.x1 - w / 2; x += 0.5) {
      var pl = this.put(name, opts, x, z, 0, { pad: pad });
      if (pl) { if (this.seat(person, pl)) return pl; return null; }
    }
    return null;
  };
  ZP.label = function () {
    var F = this.F, x = this.x0 + 0.3;
    F.rooms.forEach(function (r) { if (r.vault && r.x0 < x + 4 && r.x1 > x) x = r.x1 + 0.2; });      // the door of a vault stands open over the corridor
    F.text(this.dept.name.toUpperCase(), x, F.zA - 0.85, 0.9, { f: 'display', c: 'supergraphic', maxW: Math.min(this.x1 - 0.3 - x, 16) });
  };
  OS.LayoutParts = { FP: FP, ZP: ZP, unitsOf: unitsOf, setHeads: setHeads, needOf: needOf, hallWidth: hallWidth, strips: strips, teamsOf: teamsOf, groupsOf: groupsOf, rowsFor: rowsFor, capsOf: capsOf, STRIP: STRIP, HEAD: HEAD, FOOT: FOOT };

  FP.furnish = function () {
    var self = this;
    if (this.hall) this.reception();
    this.zones.forEach(function (z) {
      var Z = new Zone(self, z); z.Z = Z;
      Z.label();
      var fn = (OS.Layout.kinds[z.kind] || OS.Layout.kinds.office);
      try { fn(Z); } catch (e) { self.warn.push('furnish ' + z.kind + ': ' + e.message + ' ' + String(e.stack || '').split('\n')[1]); }
      // nobody is left without a place
      z.staff.forEach(function (p) {
        if (self.stations[p.id]) return;
        if (p.station === 'floor') return;
        var name = p.station === 'desk' || p.station === 'office' ? 'desk' : p.station === 'counter' ? 'receptionDesk' : p.station === 'bay' ? 'examTable' : 'workbench';
        if (!Z.anywhere(p, name, {})) self.warn.push('no place for ' + p.title);
      });
      self.south(z, []);
    });
    this.fillHoles();
  };
  /* Last of all: where a floor of desks or counters still has a big empty square, a place for everybody is put in its middle.
     Ways, doors and the space in front of seats (keep) do not count as empty. */
  FP.fillHoles = function () {
    if (this.zones.some(function (z) { return PHYSICAL[z.kind]; })) return;
    var j0 = Math.ceil((this.zA + 0.2 - this.oz) / CELL), list = ['lounge', 'meet', 'reading', 'coffee', 'loungeWide', 'windowSeats', 'planter'], cols = this.cols, full = new Uint8Array(this.occ.length), n, k;
    for (n = 0; n < 8; n++) {
      var best = 0, bi = 0, bj = 0, prev = [], side, done = false, xc, zc;
      for (var j = j0; j < this.rows; j++) {
        var row = [];
        for (var i = 0; i < cols; i++) {
          k = j * cols + i; row[i] = this.occ[k] || this.keep[k] || full[k] ? 0 : 1 + (i && j > j0 ? Math.min(row[i - 1], prev[i], prev[i - 1]) : 0);
          if (row[i] > best) { best = row[i]; bi = i; bj = j; }
        }
        prev = row;
      }
      side = best * CELL; if (side < (this.light ? 5 : 4.5)) return;
      xc = this.ox + (bi + 1) * CELL - side / 2; zc = this.oz + (bj + 1) * CELL - side / 2;
      for (k = 0; k < list.length && !done; k++) { var nm = list[k], S = SETS[nm]; if (Math.max(S.w, S.h) + 1.3 <= side && this.set(nm, xc, zc - S.h / 2, 0, {})) { list.push(list.splice(k, 1)[0]); done = true; } }
      for (j = 0; j < best; j++) for (i = 0; i < best; i++) full[(bj - j) * cols + bi - i] = 1;
    }
  };
  /* The hall between the entrance and the lifts: the way in stays free, the counter stands on one side of it and the seats for
     waiting on the other, facing each other. */
  FP.reception = function () {
    var h = this.hall, x0 = h.x0, x1 = h.x1, w = x1 - x0, z0 = this.zA + 0.15, z1 = this.zS - 0.25, d = z1 - z0, big = w >= 7, o = { keepOk: true }, self = this, i;
    var dw = big ? 3 : 2.2, xd = big ? x0 + w * 0.5 + 0.1 : x0 + 1.65 + dw / 2, zc = z1 - Math.min(big ? 3.4 : 1.95, d / 2 + 0.1), S;
    xd = Math.round((xd - this.ox) * 2) / 2 + this.ox; h.door = [xd - dw / 2, xd + dw / 2];
    this.paint(x0 + 0.1, z0 - 0.15, x1 - 0.1, z1 + 0.05, 'zoneC', 0.014);
    var desk = this.put('receptionDesk', {}, x0 + (big ? 1.4 : 0.95), zc, HP, o), clerk = null;
    this.zones.forEach(function (z) { z.staff.forEach(function (p) { if (!clerk && p.station === 'counter' && z.kind !== 'engineering') clerk = p; }); });
    if (desk && clerk) this.sit(clerk, this.anchor(desk, 'staff'), 'receptionDesk');
    function wait(list) { list.forEach(function (pl) { if (pl) self.pool('*', 'waiting', self.seatsOf(pl)); }); }
    if (!big) {
      wait([this.put('sofa', {}, x1 - 0.55, zc + 0.15, -HP, o)]);
      this.put('plantTall', {}, x1 - 0.5, zc - 1.3, 0, o); if (w > 5.6) this.put('coffeeTable', {}, x1 - 1.45, zc + 0.15, HP, o);
      if (d > 5) { wait([this.put('waitingBench', {}, x1 - 0.45, zc - 2.8, -HP, o)]); this.put('plantTall', {}, x0 + 0.5, zc - 2.1, 0, o); }
      if (d > 6.4) this.put('kiosk', {}, x0 + 0.55, zc - 3.3, HP, o);
    } else {
      this.put('screenWall', { w: 3 }, x0 + 0.3, zc, HP, o);         // the company's wall behind the counter
      this.put('plantTall', {}, x0 + 0.5, zc + 2.1, 0, o); this.put('plantTall', {}, x0 + 0.5, zc - 2.1, 0, o);
      this.put('rug', { w: 2.6, d: 3 }, x1 - 1.4, zc, 0, o);
      wait([this.put('sofa', {}, x1 - 0.55, zc, -HP, o), this.put('armchair', {}, x1 - 1.6, zc - 1.45, 0, o), this.put('armchair', {}, x1 - 1.6, zc + 1.45, PI, o)]);
      this.put('coffeeTable', {}, x1 - 1.6, zc, HP, o); this.put('lamp', {}, x1 - 0.5, zc - 1.4, 0, o); this.put('plantTall', {}, x1 - 0.5, zc + 1.5, 0, o);
      if (d > 7) {
        this.put('kiosk', {}, x0 + 0.6, zc - 3.1, HP, o);            // visitors sign in here when nobody is at the counter
        wait([this.put('waitingBench', {}, x1 - 0.45, zc - 3.1, -HP, o)]);
      }
      if (d > 10.5) {
        this.put('plantTall', {}, x1 - 0.5, zc - 4.5, 0, o); this.put('plantTall', {}, x0 + 0.5, zc - 4.1, 0, o);
        this.set('coffeeBar', x0 + 0.15, zc - 6.4, HP, {}); S = this.put('sofa', {}, x1 - 0.55, zc - 6, -HP, o); wait([S]); this.put('coffeeTable', {}, x1 - 1.5, zc - 6, HP, o);
        for (i = 0; i < 4; i++) this.put('accessGate', { wing: [1, 1, -1, -1][i] }, xd + (i - 1.5) * 1.25, z0 + 2.7, 0, o);      // where people hold their card, between the door and the lifts
        for (i = zc - 4.2; i > z0 + 4.2; i -= 2.6) { this.put('plantTall', {}, xd - 1.75, i, 0, o); this.put('plantTall', {}, xd + 1.75, i, 0, o); }      // a deep hall has plants along the way in
      }
    }
    this.mark(this.keep, x0, z0 - 0.2, x1, z1, 1);                    // nothing else goes into the hall
    for (i = 0; i < this.zones.length; i++) if (xd >= this.zones[i].x0 && xd <= this.zones[i].x1) { this.south(this.zones[i], [h.door]); break; }
  };
  /* ------------------------------------------------------------------ visitors and roamers */
  FP.visitors = function () {
    var self = this, world = this.L.world;
    this.zones.forEach(function (z) {
      var Z = z.Z, pools = self.pools[z.deptId] || {};
      z.visitors.forEach(function (p) {
        if (p.place === 'browsing') return;   // walks around, placed in finish()
        var order = p.place === 'meeting' ? ['meeting', 'guest', 'waiting', 'lobby'] : p.place === 'bed' ? ['bed', 'waiting'] : p.place === 'vehicle' ? ['vehicle', 'counter'] :
          p.place === 'counter' ? ['counter', 'guest', 'waiting'] : p.place === 'waiting' ? ['waiting', 'lobby', 'counter'] : ['lobby', 'waiting', 'guest', 'counter'];
        var all = self.pools['*'] || {}, places = self.seats.meeting.filter(function (q) { return !q.open; }).reverse().concat(self.seats.meeting.filter(function (q) { return q.open; }));      // closed rooms before open corners
        for (var i = 0; i < order.length; i++) {
          if (order[i] === 'meeting') {
            for (var m = 0; m < places.length; m++) {
              var rm = places[m]; rm.taken = rm.taken || 0;
              if (rm.taken < Math.min(3, rm.seats.length - 2)) { var s = rm.seats[rm.taken++]; self.stations[p.id] = { x: s.x, z: s.z, ry: s.ry, pose: 'sit', prop: 'tableMeeting' }; return; }
            }
            continue;
          }
          var list = (pools[order[i]] || []).concat(all[order[i]] || []).filter(function (a) { return !a.taken; });
          if (list.length) { var a = list[0]; a.taken = 1; self.stations[p.id] = { x: a.x, z: a.z, ry: a.ry || 0, pose: a.pose || 'stand', prop: order[i] }; return; }
        }
        // nothing suitable: bring a bench
        var b = Z.anywhere(p, 'waitingBench', {});
        if (!b) self.warn.push('no place for visitor ' + p.title);
      });
    });
    // visitors seated through anywhere() used a staff anchor: fine, any seat will do
    void world;
  };

  FP.finish = function () {
    var self = this, world = this.L.world, grid = { cols: this.cols, rows: this.rows, cell: CELL, ox: this.ox, oz: this.oz, blocked: this.occ };
    var nav = new OS.Nav(grid);
    var seen = nav.reach(this.lobby.x, this.lobby.z);
    function accessFor(st) {
      // nearest reachable cell to a station, searched outward
      var i0 = nav.ci(st.x), j0 = nav.cj(st.z), best = null, bd = 1e9;
      for (var r = 0; r <= 6 && !best; r++) for (var dj = -r; dj <= r; dj++) for (var di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        var i = i0 + di, j = j0 + dj;
        if (!nav.inside(i, j) || !seen[j * grid.cols + i]) continue;
        var dx = nav.cx(i) - st.x, dz = nav.cz(j) - st.z, d = dx * dx + dz * dz;
        if (d < bd) { bd = d; best = { x: nav.cx(i), z: nav.cz(j) }; }
      }
      return best;
    }
    // walk-around points per department, on reachable free cells away from walls
    this.zones.forEach(function (z) {
      var pts = [], tries = 0;
      while (pts.length < 14 && tries++ < 400) {
        var x = self.rng.range(z.x0 + 1, z.x1 - 1), zz = self.rng.range(z.z0 + 0.5, z.z1 - 1);
        var i = nav.ci(x), j = nav.cj(zz);
        if (!nav.inside(i, j) || !seen[j * grid.cols + i]) continue;
        if (!nav.open(i + 1, j) || !nav.open(i - 1, j) || !nav.open(i, j + 1) || !nav.open(i, j - 1)) continue;
        pts.push({ x: nav.cx(i), z: nav.cz(j) });
      }
      if (!pts.length) pts.push({ x: self.lobby.x, z: self.lobby.z });
      self.roam[z.deptId] = (self.roam[z.deptId] || []).concat(pts);
      // roaming staff and browsing visitors start on one of those points
      z.staff.concat(z.visitors).forEach(function (p, k) {
        if (self.stations[p.id]) return;
        var q = pts[(k * 5 + p.id) % pts.length];
        self.stations[p.id] = { x: q.x, z: q.z, ry: self.rng.range(-PI, PI), pose: 'stand', prop: null, roam: true };
      });
    });
    var unreachable = 0;
    Object.keys(this.stations).forEach(function (id) {
      var st = self.stations[id], a = accessFor(st);
      if (!a) { unreachable++; a = { x: st.x, z: st.z }; }
      st.ax = a.x; st.az = a.z;
    });
    function withAccess(s) { var a = accessFor(s); return { x: s.x, z: s.z, ry: s.ry || 0, pose: s.pose || 'sit', ax: a ? a.x : s.x, az: a ? a.z : s.z, ok: !!a }; }
    this.seats.meeting.forEach(function (m) { m.seats = m.seats.map(withAccess).filter(function (s) { return s.ok; }); });
    this.seats.kitchen = this.seats.kitchen.map(withAccess).filter(function (s) { return s.ok; });
    this.seats.lobby = this.seats.lobby.map(withAccess).filter(function (s) { return s.ok; });
    if (unreachable) this.warn.push(unreachable + ' stations not reachable');
    this.grid = grid; this.nav = nav;
    void world;
  };

  /* ------------------------------------------------------------------ the entrance
     Every building has a door to the street, in the middle of its front or as near to it as there is room: a frame with a
     sign and a canopy, a step, a path to the road. The leaves slide (js/render.js). Where the ground floor has no opening
     for people (a warehouse, a clinic with ambulance bays, a car lot) one is cut into the front wall. */
  FP.entrance = function () {
    var ops = (this.openings = this.openings || []); if (this.fl.index !== 0) return;
    var self = this, zS = this.zS, zO = -this.oz, H = OS.Building.DOOR_H, door = null, w = 2.6, lo = this.ox + 1.6, hi = -this.ox - 1.6, pass, i, s, x;
    ops.forEach(function (o) { if (o.kind === 'door' && (!door || Math.abs(o.x0 + o.x1) < Math.abs(door.x0 + door.x1))) door = o; });
    for (pass = 0; pass < 2 && !door; pass++) for (i = 0; i * 0.5 < hi && !door; i++) for (s = 1; s >= -1 && !door; s -= 2) {
      x = s * i * 0.5; var a = x - w / 2, b = x + w / 2;
      if (a < lo || b > hi || ops.some(function (o) { return b + 0.7 > o.x0 && a - 0.7 < o.x1; })) continue;
      if (!this.isFree(a, zS - 2.2, b, zS - 0.4, pass === 0)) continue;
      door = { x0: a, x1: b, kind: 'door', h: H }; ops.push(door); this.cutSouth(a, b);
    }
    if (!door) { this.warn.push('no room for an entrance'); return; }
    var xc = (door.x0 + door.x1) / 2, dw = door.x1 - door.x0, name = String(this.L.world.org.company || '');
    this.mark(this.keep, door.x0, zS - 2.2, door.x1, zS, 1);
    [door.x0 - 0.1, door.x1 + 0.1].forEach(function (px) { self.box(px, (H + 0.2) / 2, zS, 0.2, H + 0.2, 0.36, 'wallTop'); });
    this.box(xc, H + 0.1, zS, dw + 0.4, 0.2, 0.36, 'wallTop');
    this.box(xc, H + 0.26, zO + 0.55, dw + 1.3, 0.1, 1.7, 'steel'); this.box(xc, H + 0.2, zO + 1.36, dw + 1.3, 0.16, 0.08, 'wallTop');      // canopy
    if (name) {                                                      // the company's name stands on the front edge of the canopy, clear of the glass behind it
      var sw = Math.max(dw + 0.4, Math.min(7, name.length * 0.25 + 0.7)), sy = H + 0.31 + 0.36;
      this.box(xc, sy, zO + 1.3, sw, 0.72, 0.1, 'slab'); this.text(name.toUpperCase(), xc, zO + 1.365, 0.46, { f: 'display', a: 'center', c: 'ink', v: sy, maxW: sw - 0.3 });
    }
    this.box(xc, 0.014, zS - 1.05, dw - 0.3, 0.02, 1.4, 'rubber');                              // mat
    this.box(xc, -0.235, zO + 0.55, dw + 1, 0.17, 1.1, 'concrete');                             // one step up from the street
    this.box(xc, -0.312, zO + 2.05, dw + 0.4, 0.05, 1.9, 'concrete');                           // the path to the road
    [door.x0 - 0.85, door.x1 + 0.85].forEach(function (px) { self.box(px, -0.08, zO + 0.6, 0.6, 0.5, 0.6, 'pot'); self.box(px, 0.5, zO + 0.6, 0.72, 0.7, 0.72, 'plant'); self.box(px, 1.0, zO + 0.6, 0.44, 0.44, 0.44, 'plant'); });
    this.entry = { x: xc, w: dw, z: zO, zw: zS };
  };
  /* takes a stretch out of the front wall after it has been built */
  FP.cutSouth = function (a, b) {
    var zS = this.zS, out = [];
    this.batch.items.forEach(function (it) {
      var x0 = it[0] - it[3] / 2, x1 = it[0] + it[3] / 2, y1 = it[1] + it[4] / 2, y0 = it[1] - it[4] / 2;
      if (Math.abs(it[2] - zS) > 0.2 || it[5] > 0.4 || y1 < 0.05 || y0 > 1.3 || y1 > 1.45 || x1 <= a || x0 >= b) { out.push(it); return; }
      if (x0 < a - 0.02) out.push([(x0 + a) / 2, it[1], it[2], a - x0, it[4], it[5], it[6], it[7], it[8]]);
      if (x1 > b + 0.02) out.push([(b + x1) / 2, it[1], it[2], x1 - b, it[4], it[5], it[6], it[7], it[8]]);
    });
    this.batch.items = out; this.mark(this.occ, a, zS - 0.05, b, zS + 0.05, 0);
  };

  FP.plan = function () {
    return { type: 'floor', index: this.fl.index, label: this.fl.label, name: this.fl.name, W: this.W, D: this.D, batch: this.batch, texts: this.texts,
      stations: this.stations, seats: this.seats, rooms: this.rooms, zones: this.zones.map(function (z) { return { deptId: z.deptId, kind: z.kind, x0: z.x0, x1: z.x1, z0: z.z0, z1: z.z1 }; }),
      grid: this.grid, nav: this.nav, lift: this.lift, lobby: this.lobby, stairUp: this.stairUp || null, stairDown: this.stairDown || null,
      well: this.well, openings: this.openings || [], entry: this.entry || null,
      roam: this.roam, movers: this.movers, warn: this.warn, props: this.props, propCount: this.props.length };
  };

  /* ------------------------------------------------------------------ stakeholder sites */
  function buildSite(L, sh) {
    var world = L.world, rng = OS.rng(OS.hash(world.org.id + ':site:' + sh.id)), batch = OS.batch(), site = null;
    try { if (OS.Sites && OS.Sites.has(sh.site)) site = OS.Sites.get(sh.site, {}, rng); } catch (e) { site = null; }
    if (!site) {
      site = { w: 16, d: 12, port: [0, 5.2], sign: [-6.5, 5.2], boxes: [[0, -0.03, 0, 16, 0.06, 12, 'concrete'], [0, 0.6, -3, 8, 1.2, 0.2, 'wall'], [-4, 0.6, -0.5, 0.2, 1.2, 5, 'wall'], [4, 0.6, -0.5, 0.2, 1.2, 5, 'wall'], [0, 0.4, -1.5, 2, 0.8, 1, 'wood']],
        anchors: [{ t: 'visitor', x: -1.5, z: 1.5, ry: 0, pose: 'stand' }, { t: 'visitor', x: 1.5, z: 0.5, ry: 0, pose: 'stand' }] };
    }
    batch.add(site.boxes, 0, 0, 0);
    var anchors = (site.anchors || []).filter(function (a) { return a.t === 'visitor' || a.t === 'seat' || a.t === 'staff'; });
    var stations = {};
    sh.repIds.forEach(function (id, i) {
      var a = anchors[i % Math.max(1, anchors.length)] || { x: i * 1.2 - 0.6, z: 2, ry: 0, pose: 'stand' };
      stations[id] = { x: a.x, z: a.z, ry: a.ry || 0, pose: a.pose || 'stand', ax: a.x, az: a.z, prop: 'site' };
    });
    var port = site.port || [0, 5.2], sign = site.sign || [-6.5, 5.2];
    return { type: 'site', shId: sh.id, name: sh.name, siteType: sh.site, W: site.w || 16, D: site.d || 12, batch: batch, texts: [], stations: stations,
      port: { x: port[0], z: port[1] }, sign: { x: sign[0], z: sign[1] }, movers: [], warn: [] };
  }

  /* ------------------------------------------------------------------ whole building */
  OS.Layout = OS.Layout || { kinds: {}, needs: {} };
  OS.Layout.CELL = CELL; OS.Layout.FLOOR_H = 4.3;
  function floorsOf(world, plate) {
    var L = { world: world, W: plate.W, D: plate.D, features: OS.hash(world.org.id) % 7 };      // features: which bigger place comes next, so that the floors of a building differ
    return world.floors.map(function (fl) {
      var F = new Floor(L, fl);
      F.planZones(); F.shell(); F.core(); F.band(); F.furnish(); F.entrance(); F.visitors(); F.finish();
      return F;
    });
  }
  OS.buildLayout = function (world) {
    var plate, Fs, more = 0, list = world.floors.map(function (fl) { return { units: unitsOf(world, fl), n: fl.staff.length + fl.visitors.length }; });
    // the plate is an estimate from the lists of people. Where somebody found no proper place, the building gets a little wider
    do { plate = plateFor(world, list, more); Fs = floorsOf(world, plate); } while (Fs.some(function (F) { return F.tight; }) && ++more <= 4);
    var L = { W: plate.W, D: plate.D }, tiles = [], home = {}, warn = [];
    Fs.forEach(function (F) {
      var plan = F.plan(); plan.tile = tiles.length; tiles.push(plan);
      Object.keys(plan.stations).forEach(function (id) { var s = plan.stations[id]; s.tile = plan.tile; home[id] = s; });
      plan.warn.forEach(function (w) { warn.push('floor ' + F.fl.label + ': ' + w); });
    });
    world.stakeholders.forEach(function (sh) {
      var plan = buildSite({ world: world }, sh); plan.tile = tiles.length; tiles.push(plan);
      Object.keys(plan.stations).forEach(function (id) { var s = plan.stations[id]; s.tile = plan.tile; home[id] = s; });
    });
    // where each tile stands: stacked as a building, or unfolded flat as a map
    var nF = world.floors.length, nS = world.stakeholders.length, FH = OS.Layout.FLOOR_H, W = L.W, D = L.D, gap = 7;
    var cols = nF <= 2 ? nF : nF <= 4 ? 2 : nF <= 9 || W > D * 2 ? 3 : 4, rows = Math.ceil(nF / cols);   // a wide plate unfolds in three columns
    var gw = cols * W + (cols - 1) * gap, gd = rows * D + (rows - 1) * gap;
    var ringStack = [], ringMap = [];
    (function () {
      // sites around the footprint: south row first (it faces the camera), then east and west, then north. A small building
      // still has three in a row, the outer ones past its corners
      function ring(hw, hd, m) {
        var out = [], per = Math.max(3, Math.floor((2 * hw + 12) / 20));
        var nSouth = Math.min(nS, per), rest = nS - nSouth, nNorth = Math.min(rest, per), side = rest - nNorth, i;
        for (i = 0; i < nSouth; i++) out.push([(i - (nSouth - 1) / 2) * 20, hd + m + 6]);
        for (i = 0; i < nNorth; i++) out.push([(i - (nNorth - 1) / 2) * 20, -hd - m - 6]);
        for (i = 0; i < side; i++) out.push([(i % 2 ? 1 : -1) * (hw + m + 8), (Math.floor(i / 2) - (Math.ceil(side / 2) - 1) / 2) * 15]);
        return out;
      }
      ringStack = ring(W / 2, D / 2, 9); ringMap = ring(gw / 2, gd / 2, 9);
    })();
    tiles.forEach(function (t, k) {
      if (t.type === 'floor') {
        var c = t.index % cols, r = Math.floor(t.index / cols);
        t.stack = { x: 0, y: t.index * FH, z: 0 };
        t.map = { x: -gw / 2 + W / 2 + c * (W + gap), y: 0, z: gd / 2 - D / 2 - r * (D + gap) };
      } else {
        var i = k - nF;
        t.stack = { x: ringStack[i][0], y: 0, z: ringStack[i][1] };
        t.map = { x: ringMap[i][0], y: 0, z: ringMap[i][1] };
      }
    });
    return { W: W, D: D, floorH: FH, tiles: tiles, floors: tiles.slice(0, nF), sites: tiles.slice(nF), home: home, warn: warn,
      mapSize: { w: gw + 2 * (9 + 16), d: gd + 2 * (9 + 12) }, grid: { cols: cols, rows: rows, w: gw, d: gd } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
