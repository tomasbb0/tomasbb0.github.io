/* Cutaway: floor plans. Turns a world (people, departments, floors, stakeholders) into geometry:
   for every floor a slab, walls, a lift and stair core, rooms along the north side and one furnished
   zone per department; for every stakeholder a site. Also where everyone sits and a walking grid.
   Tile-local coordinates are centered on the plate: x east, z south, north is -z. Works in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var PI = Math.PI;
  var CELL = 0.5, RB = 6, WH = 1.15, COR = 2;
  var DIMS = [{ W: 30, D: 22 }, { W: 38, D: 26 }, { W: 48, D: 30 }, { W: 80, D: 34 }];   // the floor plate per company size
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
      if (this.occ[k] || (useKeep && this.keep[k])) return false;
    }
    return true;
  };
  FP.cellFree = function (x, z) {
    var i = Math.floor((x - this.ox) / CELL), j = Math.floor((z - this.oz) / CELL);
    return i >= 0 && j >= 0 && i < this.cols && j < this.rows && !this.occ[j * this.cols + i];
  };
  FP.box = function (x, y, z, w, h, d, c, ry, fl) { this.batch.box(x, y, z, w, h, d, c, ry, fl); };

  /* place a prop. o: { check (default true), keepOk, pad, noBlock }. Returns the placed prop or null. */
  FP.put = function (name, opts, x, z, rot, o) {
    o = o || {}; rot = rot || 0;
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
    this.batch.add(p.boxes, x, z, rot);
    var placed = { name: name, x: x, z: z, rot: rot, w: p.w, d: p.d, anchors: anchors, used: [] };
    this.props.push(placed);
    return placed;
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

  /* ------------------------------------------------------------------ zones */
  FP.planZones = function () {
    var self = this, W = this.W, world = this.L.world;
    var x0 = this.ox + 0.75, x1 = -this.ox - 0.75;
    // one zone per unit of the floor: a whole department, or the part of a department that sits on this floor
    var us = this.fl.units || this.fl.deptIds.map(function (id) {
      return { deptId: id, staff: world.deptById[id].people, visitors: self.fl.visitors.filter(function (v) { return world.people[v].deptId === id; }) };
    });
    var weights = us.map(function (u) {
      return Math.max(5, u.staff.length + u.visitors.length * 0.6) * (PHYSICAL[world.deptById[u.deptId].kind] ? 1.5 : 1);
    });
    var tot = weights.reduce(function (a, b) { return a + b; }, 0), span = x1 - x0, minW = Math.min(8, span / us.length);
    var widths = weights.map(function (w) { return Math.max(minW, span * w / tot); });
    var sum = widths.reduce(function (a, b) { return a + b; }, 0);
    widths = widths.map(function (w) { return w * span / sum; });
    var x = x0;
    us.forEach(function (u, i) {
      var d = world.deptById[u.deptId];
      var xe = i === us.length - 1 ? x1 : Math.round((x + widths[i]) * 2) / 2;
      var staff = u.staff.map(function (id) { return world.people[id]; });
      var vis = u.visitors.map(function (id) { return world.people[id]; });
      self.zones.push({ deptId: d.id, dept: d, kind: d.kind, x0: x, x1: xe, z0: self.zA, z1: self.zS - 0.25, staff: staff, visitors: vis, first: i === 0, last: i === us.length - 1, southDone: false });
      x = xe;
    });
    if (W < 1) this.warn.push('bad plate');
  };
  FP.zoneAt = function (x) { for (var i = 0; i < this.zones.length; i++) if (x >= this.zones[i].x0 - 1e-6 && x <= this.zones[i].x1 + 1e-6) return this.zones[i]; return this.zones[0]; };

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
  /* the south edge of one zone. gaps: [[x0, x1], ...] openings. kind as in wall(). */
  FP.south = function (zone, gaps, kind) {
    if (zone.southDone) return; zone.southDone = true;
    var ops = (this.openings = this.openings || []);                // ways in from the street: doors for people, gates for vehicles
    if (this.fl.index === 0) (gaps || []).forEach(function (g) { var gate = kind === 'fence' || (PHYSICAL[zone.kind] && zone.kind !== 'store'); ops.push({ x0: g[0], x1: g[1], kind: gate ? 'gate' : 'door', h: gate ? 3.2 : OS.Building.DOOR_H }); });
    if (this.fl.index === 0) (gaps || []).forEach(function (g) { this.mark(this.keep, g[0], this.zS - 2.2, g[1], this.zS, 1); }, this);      // nothing is put in a doorway
    var xa = zone.first ? this.ox + 0.25 : zone.x0, xb = zone.last ? -this.ox - 0.25 : zone.x1;
    this.wall(xa, this.zS, xb, this.zS, { t: 0.3, gaps: gaps || [], kind: kind || 'solid' });
  };

  /* ------------------------------------------------------------------ core: two lifts and a stair */
  FP.core = function () {
    var zN = this.zN, zF = this.zF, zL = zN + 3.25, i;
    var h = 1.6;
    // lift cabins
    [-4.75, -2.25, 0.25].forEach(function (x) { this.wall(x, zN, x, zL, { h: h, color: 'core', t: 0.23 }); }, this);      // a little thicker than the room walls that stand in the same line, or the two flicker
    this.wall(-4.75, zL, 0.25, zL, { h: h, color: 'core', gaps: [[-4.25, -2.75], [-1.75, -0.25]] });
    for (i = 0; i < 2; i++) {
      var cx = -3.5 + i * 2.5;
      this.box(cx, 0.03, zN + 1.7, 2.1, 0.06, 2.7, 'metal');
      this.box(cx, 0.9, zN + 0.42, 1.9, 1.7, 0.08, 'steel');
      this.box(cx, 1.72, zL, 1.2, 0.12, 0.3, 'lamp', 0, 'e');
      this.box(cx - 0.75, 0.75, zL + 0.02, 0.1, 1.5, 0.3, 'dark'); this.box(cx + 0.75, 0.75, zL + 0.02, 0.1, 1.5, 0.3, 'dark');
    }
    this.mark(this.keep, -4.75, zL, 0.25, zF + 2.5, 1);
    this.lift = { x: -2.25, z: (zL + zF) / 2 + 0.2, x0: -4.5, x1: 0, z0: zL + 0.3, z1: zF + 0.3 };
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
    // big floor number in the lift lobby
    this.text(this.fl.label, -2.25, zF + 2.9, 2.6, { f: 'display', a: 'center', c: 'supergraphic' });
  };

  /* ------------------------------------------------------------------ rooms along the north side */
  var SPECIAL = {
    engineering: 'SERVER ROOM', branch: 'VAULT', legal: 'LIBRARY', lab: 'COLD STORE', factory: 'TOOL CRIB', warehouse: 'SHIFT OFFICE', dock: 'DISPATCH',
    ward: 'MED ROOM', clinic: 'IMAGING', store: 'STOCKROOM', callcenter: 'TRAINING', control: 'BRIEFING', exec: 'LOUNGE', office: 'QUIET ROOM',
    trading: 'QUIET ROOM', studio: 'PRINT ROOM', garage: 'PARTS STORE', lot: 'KEY OFFICE'
  };
  FP.band = function () {
    var self = this, world = this.L.world, small = this.W < 36;
    var xl0 = this.ox + 0.25, xl1 = -4.75, xr0 = 4.75, xr1 = -this.ox - 0.25;
    var avail = (xl1 - xl0) + (xr1 - xr0);
    var officePeople = this.fl.staff.map(function (id) { return world.people[id]; }).filter(function (p) { return p.station === 'office'; });
    officePeople.sort(function (a, b) { return a.levelIdx - b.levelIdx || a.id - b.id; });
    var kinds = this.fl.kinds, isExec = kinds.indexOf('exec') >= 0;
    var want = [];
    want.push({ kind: 'meeting', w: isExec ? 7.5 : small ? 4.5 : 5, pri: 1, name: isExec ? 'BOARDROOM' : 'MEETING 1' });
    want.push({ kind: 'kitchen', w: small ? 4 : 4.5, pri: 3, name: 'KITCHEN' });
    officePeople.forEach(function (p, i) { want.push({ kind: 'office', w: p.level === 'exec' ? 4.5 : 3.5, pri: 2, person: p, order: i }); });
    want.push({ kind: 'special', w: small ? 4 : 5, pri: 5, name: SPECIAL[kinds[0]] || 'STORE', zoneKind: kinds[0] });
    if (this.fl.staff.length > 14) want.push({ kind: 'meeting', w: 5, pri: 6, name: 'MEETING 2' });
    if (this.fl.staff.length > 28) want.push({ kind: 'meeting', w: 4.5, pri: 7, name: 'MEETING 3' });
    if (this.W >= 60) {
      // a corporation floor is long and holds up to a hundred people: more rooms along the north side
      var nst = this.fl.staff.length;
      if (nst > 40) want.push({ kind: 'kitchen', w: 4.5, pri: 8, name: 'KITCHEN 2', far: true });
      if (nst > 44) want.push({ kind: 'meeting', w: 5, pri: 8, name: 'MEETING 4' });
      if (nst > 60) want.push({ kind: 'meeting', w: 4.5, pri: 9, name: 'MEETING 5' });
      want.push({ kind: 'special', w: 5, pri: 9, name: 'PHONE ROOMS', zoneKind: 'quiet' });
    }
    function total() { return want.reduce(function (a, r) { return a + r.w; }, 0); }
    // too much to fit: drop the least needed rooms, then shrink offices, then move the last offices onto the open floor
    want.sort(function (a, b) { return a.pri - b.pri || (a.order || 0) - (b.order || 0); });
    while (total() > avail && want[want.length - 1].pri >= 5) want.pop();
    if (total() > avail) want.forEach(function (r) { if (r.kind === 'office') r.w = Math.max(3, r.w - 0.5); });
    while (total() > avail) { var last = -1; want.forEach(function (r, i) { if (r.kind === 'office') last = i; }); if (last < 0) { want.pop(); } else want.splice(last, 1); }
    // split between the two sides: kitchen and first meeting room next to the core, offices outward
    var L = [], R = [], lw = 0, rw = 0, capL = xl1 - xl0, capR = xr1 - xr0;
    want.forEach(function (r) {
      var toLeft = r.kind === 'kitchen' ? !r.far : r.kind === 'meeting' && r.pri === 1 ? false : lw <= rw;
      if (toLeft && lw + r.w > capL) toLeft = false;
      if (!toLeft && rw + r.w > capR) toLeft = true;
      if (toLeft) { L.push(r); lw += r.w; } else { R.push(r); rw += r.w; }
    });
    var x = xl1; L.forEach(function (r) { self.room(x - r.w, x, r); x -= r.w; });
    if (L.length) this.wall(x, this.zN, x, this.zF, {});
    x = xr0; R.forEach(function (r) { self.room(x, x + r.w, r); x += r.w; });
    if (R.length) this.wall(x, this.zN, x, this.zF, {});
    this.bandFree = { lx0: xl0 + 0.4, lx1: xl1 - lw - 0.3, rx0: xr0 + rw + 0.3, rx1: xr1 - 0.4 };
    this.mark(this.keep, this.ox, this.zF + 0.2, -this.ox, this.zA, 1);   // the corridor stays clear
  };
  FP.room = function (xa, xb, r) {
    var zN = this.zN, zF = this.zF, xc = (xa + xb) / 2, w = xb - xa, self = this, i;
    var door = Math.round(xc * 2) / 2;
    var vault = r.kind === 'special' && r.zoneKind === 'branch';
    this.wall(xa, zN, xa, zF, {}); this.wall(xb, zN, xb, zF, {});
    if (vault) { this.wall(xa, zF, xb, zF, { gaps: [[door - 1, door + 1]] }); this.put('vaultDoor', {}, door, zF + 0.05, 0, { check: false, noBlock: true }); }
    else this.wall(xa, zF, xb, zF, { kind: 'glass', gaps: [[door - 0.75, door + 0.75]] });
    this.mark(this.keep, door - 0.75, zF - 1.2, door + 0.75, zF + 1.2, 1);
    this.paint(xa + 0.1, zN + 0.1, xb - 0.1, zF - 0.1, r.kind === 'kitchen' ? 'zoneC' : 'zoneB', 0.012);
    var room = { kind: r.kind, name: r.name || '', x0: xa, x1: xb, z0: zN, z1: zF };
    this.rooms.push(room);
    var label = r.name;
    if (r.kind === 'office') {
      var p = r.person, big = p.level === 'exec';
      var pl = this.put(big || w >= 3.4 ? 'deskExec' : 'desk', {}, xc, zN + 2.15, PI, { keepOk: true });
      if (!pl || !this.sit(p, this.anchor(pl, 'staff'), 'deskExec')) this.sit(p, { x: xc, z: zN + 1.6, ry: 0, pose: 'stand' });
      if (pl) { var g; while ((g = this.anchor(pl, 'visitor'))) this.pool(p.deptId, 'guest', [g]); }
      this.put('plant', {}, xb - 0.6, zN + 0.75, 0, { keepOk: true });
      this.put(big ? 'bookshelf' : 'filingCabinet', {}, xa + 0.5, zN + 0.75, PI / 2, { keepOk: true }) ;
      if (big) { this.put('sofa', {}, xa + 0.8, zF - 1.9, PI / 2, { keepOk: true }); this.put('credenza', {}, xb - 0.55, zF - 2.2, -PI / 2, { keepOk: true }); }
      label = p.title.toUpperCase();
    } else if (r.kind === 'meeting') {
      var seats = w >= 7 ? 12 : w >= 4.9 ? 8 : 6;
      var t = this.put('tableMeeting', { seats: seats }, xc, zN + 3.3, 0, { keepOk: true });
      if (t) { var list = t.anchors.filter(function (a) { return a.t === 'seat'; }); this.seats.meeting.push({ name: r.name, seats: list, x: xc, z: zN + 3.3 }); }
      this.put('screenWall', { w: Math.min(4, Math.max(3, Math.floor(w - 2))) }, xc, zN + 0.75, 0, { keepOk: true });
      if (w >= 7) this.put('credenza', {}, xb - 0.6, zN + 3.3, -PI / 2, { keepOk: true });
    } else if (r.kind === 'kitchen') {
      var kc = this.put('kitchenCounter', {}, xc + 0.3, zN + 0.75, 0, { keepOk: true });
      if (kc) this.seats.kitchen = this.seats.kitchen.concat(kc.anchors.filter(function (a) { return a.t === 'seat'; }));
      this.put('fridge', {}, xa + 0.65, zN + 0.8, 0, { keepOk: true });
      var tr = this.put('tableRound', {}, xc - 0.4, zF - 1.9, 0, { keepOk: true });
      if (tr) this.seats.kitchen = this.seats.kitchen.concat(tr.anchors.filter(function (a) { return a.t === 'seat'; }));
      if (w >= 4.4) this.put('vendingMachine', {}, xb - 0.65, zN + 2.6, -PI / 2, { keepOk: true });
    } else {
      var k = r.zoneKind, row = function (name, n, z, opts, pitch) {
        for (i = 0; i < n; i++) self.put(name, opts || {}, xa + 0.9 + i * (pitch || 1.2), z, 0, { keepOk: true });
      };
      if (k === 'engineering') row('serverRack', Math.floor((w - 1) / 0.9), zN + 1.2, {}, 0.9);
      else if (k === 'branch') { row('depositBoxes', Math.floor((w - 0.6) / 1.8), zN + 0.7, {}, 1.8); this.put('safe', {}, xb - 0.8, zF - 1.6, 0, { keepOk: true }); }
      else if (k === 'legal') { row('bookshelf', Math.floor((w - 0.8) / 1.1), zN + 0.6, {}, 1.1); this.put('tableRound', {}, xc, zF - 2.2, 0, { keepOk: true }); }
      else if (k === 'lab') { row('labFridge', 2, zN + 0.8, {}, 1.0); this.put('fumeHood', {}, xb - 1.1, zN + 0.85, 0, { keepOk: true }); }
      else if (k === 'factory' || k === 'garage') { row(k === 'garage' ? 'tireRack' : 'toolChest', 2, zN + 0.7, {}, 2.0); this.put('rackShelf', {}, xc, zF - 1.6, 0, { keepOk: true }); }
      else if (k === 'warehouse' || k === 'dock' || k === 'lot') { this.put('desk', { monitors: 2 }, xc, zN + 2.2, PI, { keepOk: true }); this.put(k === 'lot' ? 'keyWall' : 'rackShelf', {}, xc, zN + 0.6, 0, { keepOk: true }); }
      else if (k === 'ward') { row('pharmacyShelf', 2, zN + 0.6, {}, 1.4); this.put('medCart', {}, xb - 0.9, zF - 1.6, 0, { keepOk: true }); this.put('sink', {}, xa + 0.6, zF - 1.6, PI / 2, { keepOk: true }); }
      else if (k === 'clinic') this.put('scanner', {}, xc, zN + 2.6, 0, { keepOk: true });
      else if (k === 'store') { row('rackShelf', 1, zN + 0.7, {}); this.put('boxStack', { n: 5 }, xb - 1, zN + 2.4, 0, { keepOk: true }); this.put('rollCage', {}, xa + 0.8, zF - 1.6, 0, { keepOk: true }); }
      else if (k === 'callcenter' || k === 'control') { var tm = this.put('tableMeeting', { seats: 6 }, xc, zN + 3.2, 0, { keepOk: true }); if (tm) this.seats.meeting.push({ name: r.name, seats: tm.anchors.filter(function (a) { return a.t === 'seat'; }), x: xc, z: zN + 3.2 }); this.put('whiteboard', {}, xc, zN + 0.7, 0, { keepOk: true }); }
      else if (k === 'exec') { this.put('sofa', {}, xc, zN + 0.9, 0, { keepOk: true }); this.put('coffeeTable', {}, xc, zN + 2.0, 0, { keepOk: true }); this.put('armchair', {}, xa + 0.9, zN + 2.6, PI / 2, { keepOk: true }); this.put('plantTall', {}, xb - 0.6, zN + 0.7, 0, { keepOk: true }); }
      else if (k === 'studio') { this.put('printer', {}, xa + 0.8, zN + 0.8, 0, { keepOk: true }); this.put('pinBoard', {}, xc + 0.5, zN + 0.55, 0, { keepOk: true }); }
      else { this.put('phoneBooth', {}, xa + 1.0, zN + 1.1, 0, { keepOk: true }); this.put('phoneBooth', {}, xa + 2.4, zN + 1.1, 0, { keepOk: true }); this.put('sofa', {}, xc, zF - 1.5, PI, { keepOk: true }); }
    }
    if (label) this.text(label, xa + 0.35, zF - 0.32, 0.22, { maxW: w - 0.7, alpha: 0.7 });
  };

  /* ------------------------------------------------------------------ zone furnishing */
  function Zone(F, z) {
    this.F = F; this.z = z; this.dept = z.dept; this.kind = z.kind; this.rng = F.rng;
    this.x0 = z.x0 + (z.first ? 0 : 0.4); this.x1 = z.x1 - (z.last ? 0 : 0.4); this.z0 = z.z0 + 0.25; this.z1 = z.z1;
    var by = (this.by = { desk: [], office: [], counter: [], bench: [], machine: [], bay: [], floor: [] });
    z.staff.forEach(function (p) { if (!F.stations[p.id]) (by[p.station] || by.desk).push(p); });
    var vis = (this.vis = { counter: [], waiting: [], bed: [], browsing: [], vehicle: [], meeting: [], lobby: [] });
    z.visitors.forEach(function (p) { (vis[p.place] || vis.lobby).push(p); });
    this.ground = F.fl.index === 0;
  }
  var ZP = Zone.prototype;
  ZP.w = function () { return this.x1 - this.x0; };
  ZP.d = function () { return this.z1 - this.z0; };
  ZP.put = function (name, opts, x, z, rot, o) { return this.F.put(name, opts, x, z, rot, o); };
  ZP.pool = function (place, pl, t) { if (pl) this.F.pool(this.dept.id, place, pl.anchors.filter(function (a, i) { return a.t === (t || 'visitor') && !pl.used[i]; })); };
  /* seat a person at the next staff anchor of a placed prop */
  ZP.seat = function (person, pl) { return pl && person ? this.F.sit(person, this.F.anchor(pl, 'staff'), pl.name) : false; };
  /* place one prop per person in rows inside a rect. cw, cd: cell size. rot: number or function(row). Returns people left over. */
  ZP.cells = function (rect, people, nameFn, optsFn, cw, cd, rot, poolPlace) {
    var left = [], x = rect.x0, z = rect.z0, row = 0;
    for (var i = 0; i < people.length; i++) {
      var p = people[i];
      if (x + cw > rect.x1 + 0.01) { x = rect.x0; z += cd; row++; }
      if (z + cd > rect.z1 + 0.01) { left.push(p); continue; }
      var r = typeof rot === 'function' ? rot(row, i) : rot || 0;
      var name = typeof nameFn === 'function' ? nameFn(p, i) : nameFn;
      var pl = this.put(name, optsFn ? optsFn(p, i) : {}, x + cw / 2, z + cd / 2, r, { keepOk: true });
      if (!pl || !this.seat(p, pl)) left.push(p); else if (poolPlace) this.pool(poolPlace, pl);
      x += cw;
    }
    return left;
  };
  /* back-to-back desk pods, one per team. Returns people left over. */
  ZP.pods = function (rect, people, deskName, optsFn) {
    var fw = deskName === 'deskTrading' ? 1.8 : deskName === 'deskCall' ? 1.3 : 1.6, fd = deskName === 'deskTrading' ? 0.85 : 0.8;
    var podD = 2 * fd + 2 * 1.1, left = [], groups = [], cur = [];
    people.forEach(function (p) { if ((p.reports.length && cur.length) || cur.length >= 10) { groups.push(cur); cur = []; } cur.push(p); });
    if (cur.length) groups.push(cur);
    var x = rect.x0, z = rect.z0, self = this, pitch = podD + 0.9, maxInRow = 0, inRow = 0;
    if (this.F.D > 31) {
      // the deep plate of a corporation: rows of pods of even length, spread over the zone instead of crowding the corridor side
      var rowsFor = function (cap) {
        var xx = rect.x0, n = 1, k = 0;
        groups.forEach(function (g) { var gw = Math.ceil(g.length / 2) * fw; if ((xx + gw > rect.x1 + 0.01 && xx > rect.x0) || (cap && k >= cap)) { xx = rect.x0; n++; k = 0; } xx += gw + 1.6; k++; });
        return n;
      };
      var rowsN = rowsFor(0);
      if (rowsN > 1) { maxInRow = Math.ceil(groups.length / rowsN); rowsN = rowsFor(maxInRow); pitch = OS.clamp((rect.z1 - rect.z0 - podD) / (rowsN - 1) * 0.8, podD + 0.9, podD + 4.6); }
    }
    groups.forEach(function (g) {
      var cols = Math.ceil(g.length / 2), w = cols * fw;
      if ((x + w > rect.x1 + 0.01 && x > rect.x0) || (maxInRow && inRow >= maxInRow)) { x = rect.x0; z += pitch; inRow = 0; }
      inRow++;
      g.forEach(function (p, k) {
        if (z + podD > rect.z1 + 0.01 || x + w > rect.x1 + 0.01) { left.push(p); return; }
        var col = Math.floor(k / 2), north = k % 2 === 0;
        var pl = self.put(deskName, optsFn ? optsFn(p) : {}, x + col * fw + fw / 2, z + 1.1 + (north ? fd / 2 : fd * 1.5), north ? PI : 0, { keepOk: true });
        if (!pl || !self.seat(p, pl)) left.push(p);
      });
      x += w + 1.6;
    });
    return left;
  };
  /* rows all facing north, for call centers and control rooms */
  ZP.rowsNorth = function (rect, people, deskName, optsFn, pitchZ) {
    var fw = deskName === 'deskCall' ? 1.35 : 1.7, left = [], self = this;
    var perRow = Math.max(1, Math.floor((rect.x1 - rect.x0) / fw));
    var aisle = perRow > 8 ? 1.2 : 0;
    perRow = Math.max(1, Math.floor((rect.x1 - rect.x0 - aisle) / fw));
    people.forEach(function (p, i) {
      var row = Math.floor(i / perRow), col = i % perRow;
      var n = Math.min(perRow, people.length - row * perRow);
      var xs = (rect.x0 + rect.x1) / 2 - (n * fw + aisle) / 2;
      var x = xs + col * fw + fw / 2 + (aisle && col >= Math.ceil(n / 2) ? aisle : 0);
      var z = rect.z0 + row * pitchZ + 0.5;
      if (z + 1.6 > rect.z1) { left.push(p); return; }
      var pl = self.put(deskName, optsFn ? optsFn(p) : {}, x, z, 0, { keepOk: true });
      if (!pl || !self.seat(p, pl)) left.push(p);
    });
    return left;
  };
  /* find any free place for a prop in the zone and seat the person there */
  ZP.anywhere = function (person, name, opts) {
    var p = getProp(name, opts, this.rng), w = Math.max(p.w || 1.6, 1), d = Math.max(p.d || 1.6, 1);
    for (var z = this.z0 + d / 2 + 0.25; z < this.z1 - d / 2; z += 0.5) for (var x = this.x0 + w / 2 + 0.25; x < this.x1 - w / 2; x += 0.5) {
      var pl = this.put(name, opts, x, z, 0, { pad: 0.5 });
      if (pl) { if (this.seat(person, pl)) return pl; return null; }
    }
    return null;
  };
  /* scatter decoration where there is room. names: list to draw from. */
  ZP.scatter = function (names, n, rect, pad) {
    rect = rect || this; var placed = 0, tries = 0;
    while (placed < n && tries++ < n * 14) {
      var name = names[placed % names.length];
      var x = Math.round(this.rng.range(rect.x0 + 0.8, rect.x1 - 0.8) * 2) / 2, z = Math.round(this.rng.range(rect.z0 + 0.8, rect.z1 - 0.8) * 2) / 2;
      if (this.put(name, {}, x, z, this.rng.pick([0, PI / 2, PI, -PI / 2]), { pad: pad == null ? 0.6 : pad })) placed++;
    }
    return placed;
  };
  /* props along the inside of the zone's outer edges (west, east, south), backs to the edge */
  ZP.alongEdges = function (names, n) {
    var spots = [], x, z;
    if (this.z.first) for (z = this.z0 + 1; z < this.z1 - 1; z += 1.5) spots.push([this.x0 + 0.55, z, PI / 2]);
    if (this.z.last) for (z = this.z0 + 1; z < this.z1 - 1; z += 1.5) spots.push([this.x1 - 0.55, z, -PI / 2]);
    for (x = this.x0 + 1.5; x < this.x1 - 1.5; x += 1.5) spots.push([x, this.z1 - 0.55, PI]);
    spots = this.rng.shuffle(spots); var k = 0;
    for (var i = 0; i < spots.length && k < n; i++) if (this.put(names[k % names.length], {}, spots[i][0], spots[i][1], spots[i][2], { pad: 0.2 })) k++;
    return k;
  };
  /* a strip along the south edge where a vehicle stands, with an opening in the wall */
  ZP.loadingBay = function (vehicle, opts, n) {
    var F = this.F, gaps = [], self = this, placed = [];
    var len = vehicle === 'truck' ? 8.2 : vehicle === 'ambulance' ? 5.8 : vehicle === 'car' ? 4.5 : 5.4;
    n = Math.max(1, Math.min(n || 1, Math.floor((this.w() - 1) / (len + 1))));
    if (this.w() < len + 2) { vehicle = vehicle === 'truck' ? 'van' : vehicle; len = Math.min(len, 5.4); }
    var zc = this.z1 - 1.9;
    F.paint(this.x0, this.z1 - 3.6, this.x1, F.zS + 0.6, 'asphalt', 0.014);
    for (var i = 0; i < n; i++) {
      var xc = this.x0 + (this.w() / n) * (i + 0.5);
      var pl = F.put(vehicle, opts || {}, xc, zc, PI / 2, { keepOk: true });
      if (pl) { placed.push(pl); self.pool('vehicle', pl); gaps.push([Math.round((xc - 2) * 2) / 2, Math.round((xc + 2) * 2) / 2]); }
    }
    F.south(this.z, gaps);
    this.z1 -= 3.8;
    return placed;
  };
  ZP.label = function () {
    var F = this.F;
    F.text(this.dept.name.toUpperCase(), this.x0 + 0.4, F.zA - 0.35, 0.95, { f: 'display', c: 'supergraphic', maxW: Math.min(this.w() - 0.8, 16) });
  };

  FP.furnish = function () {
    var self = this;
    this.zones.forEach(function (z) {
      var Z = new Zone(self, z);
      Z.label();
      var fn = (OS.Layout.kinds[z.kind] || OS.Layout.kinds.office);
      try { fn(Z); } catch (e) { self.warn.push('furnish ' + z.kind + ': ' + e.message); }
      // nobody is left without a place
      z.staff.forEach(function (p) {
        if (self.stations[p.id]) return;
        if (p.station === 'floor') return;
        var name = p.station === 'desk' || p.station === 'office' ? 'desk' : p.station === 'counter' ? 'receptionDesk' : p.station === 'bay' ? 'examTable' : 'workbench';
        if (!Z.anywhere(p, name, {})) self.warn.push('no place for ' + p.title);
      });
      self.south(z, self.fl.index === 0 && z.first && !PHYSICAL[z.kind] ? [[Math.round((z.x0 + z.x1) / 2) - 1.5, Math.round((z.x0 + z.x1) / 2) + 1.5]] : []);
      z.Z = Z;
    });
  };

  /* ------------------------------------------------------------------ visitors and roamers */
  FP.visitors = function () {
    var self = this, world = this.L.world;
    this.zones.forEach(function (z) {
      var Z = z.Z, pools = self.pools[z.deptId] || {};
      z.visitors.forEach(function (p) {
        if (p.place === 'browsing') return;   // walks around, placed in finish()
        var order = p.place === 'meeting' ? ['meeting', 'guest', 'waiting', 'lobby'] : p.place === 'bed' ? ['bed', 'waiting'] : p.place === 'vehicle' ? ['vehicle', 'counter'] :
          p.place === 'counter' ? ['counter', 'guest', 'waiting'] : p.place === 'waiting' ? ['waiting', 'lobby', 'counter'] : ['lobby', 'waiting', 'guest'];
        for (var i = 0; i < order.length; i++) {
          var list = pools[order[i]];
          if (order[i] === 'meeting') {
            // a seat in the last meeting room on the floor
            var rooms = self.seats.meeting; if (!rooms.length) continue;
            var rm = rooms[rooms.length - 1]; rm.taken = rm.taken || 0;
            if (rm.taken < Math.min(3, rm.seats.length - 2)) { var s = rm.seats[rm.taken++]; self.stations[p.id] = { x: s.x, z: s.z, ry: s.ry, pose: 'sit', prop: 'tableMeeting' }; return; }
            continue;
          }
          if (list && list.length) { var a = list.shift(); self.stations[p.id] = { x: a.x, z: a.z, ry: a.ry || 0, pose: a.pose || 'stand', prop: order[i] }; return; }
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
      roam: this.roam, movers: this.movers, warn: this.warn, propCount: this.props.length };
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
  OS.Layout = OS.Layout || { kinds: {} };
  OS.Layout.CELL = CELL; OS.Layout.FLOOR_H = 4.3;
  OS.buildLayout = function (world) {
    var dims = DIMS[world.sizeIdx];
    var L = { world: world, W: dims.W, D: dims.D };
    var tiles = [], home = {}, warn = [];
    world.floors.forEach(function (fl) {
      var F = new Floor(L, fl);
      F.planZones(); F.shell(); F.core(); F.band(); F.furnish(); F.entrance(); F.visitors(); F.finish();
      var plan = F.plan(); plan.tile = tiles.length; tiles.push(plan);
      Object.keys(plan.stations).forEach(function (id) { var s = plan.stations[id]; s.tile = plan.tile; home[id] = s; });
      plan.warn.forEach(function (w) { warn.push('floor ' + fl.label + ': ' + w); });
    });
    world.stakeholders.forEach(function (sh) {
      var plan = buildSite(L, sh); plan.tile = tiles.length; tiles.push(plan);
      Object.keys(plan.stations).forEach(function (id) { var s = plan.stations[id]; s.tile = plan.tile; home[id] = s; });
    });
    // where each tile stands: stacked as a building, or unfolded flat as a map
    var nF = world.floors.length, nS = world.stakeholders.length, FH = OS.Layout.FLOOR_H, W = L.W, D = L.D, gap = 7;
    var cols = nF <= 2 ? nF : nF <= 4 ? 2 : nF <= 9 || W > D * 2 ? 3 : 4, rows = Math.ceil(nF / cols);   // a wide plate unfolds in three columns
    var gw = cols * W + (cols - 1) * gap, gd = rows * D + (rows - 1) * gap;
    var ringStack = [], ringMap = [];
    (function () {
      // sites around the footprint: south row first (it faces the camera), then east and west, then north
      function ring(hw, hd, m) {
        var out = [], per = Math.max(1, Math.floor((2 * hw + 12) / 20));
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
