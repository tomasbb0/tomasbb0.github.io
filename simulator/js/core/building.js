/* Cutaway: the parts of the building that are not furniture: staircases, the stairwell under a single floor, outer walls
   with the entrance, ceilings and the roof. Pure geometry: every function returns flat typed arrays like OS.Batch's bake()
   ({ position, normal, color, index, count }), so it also runs in node. js/render.js turns them into meshes and decides what
   shows when.

   One staircase from floor to floor is a dog-leg: up the west half to a landing at the north wall, back up the east half.
   With the floors at their real height (Walls on) that is two flights of ten steps. With the floors spread apart it is four
   flights and a landing half way. All flights are alike, so they always meet, whatever the distance between the floors. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var B = (OS.Building = {});

  /* x of the two halves, the stairwell's sides, and one flight: ten risers, nine treads and the edge of the landing */
  var S = (B.STAIR = { xw: 1.45, xe: 3.55, w: 1.9, x0: 0.5, x1: 4.5, run: 2.7, tread: 0.3, risers: 10, deep: 1.25 });
  B.DOOR_H = 2.5;

  /* ------------------------------------------------------------------ boxes, sloping bars and single faces, baked together */
  function Mesh() { this.b = new OS.Batch(); this.q = []; }
  Mesh.prototype.box = function (x, y, z, w, h, d, c) { this.b.box(x, y, z, w, h, d, c); return this; };
  var FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
  /* a bar from (x, y0, z0) to (x, y1, z1): w across, h measured upright, both ends cut upright */
  Mesh.prototype.beam = function (x, y0, z0, y1, z1, w, h, c) {
    var a = w / 2, b = h / 2, P = [[x - a, y0 - b, z0], [x + a, y0 - b, z0], [x + a, y0 + b, z0], [x - a, y0 + b, z0], [x - a, y1 - b, z1], [x + a, y1 - b, z1], [x + a, y1 + b, z1], [x - a, y1 + b, z1]];
    var cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, self = this;
    FACES.forEach(function (f) {
      var p = f.map(function (i) { return P[i]; }), n = normal(p), mx = 0, my = 0, mz = 0;
      p.forEach(function (v) { mx += v[0] / 4; my += v[1] / 4; mz += v[2] / 4; });
      if (n[0] * (mx - x) + n[1] * (my - cy) + n[2] * (mz - cz) < 0) { p.reverse(); n = [-n[0], -n[1], -n[2]]; }
      self.q.push({ p: p, n: n, c: c });
    });
    return this;
  };
  /* one flat face that can only be seen from below */
  Mesh.prototype.under = function (x0, z0, x1, z1, y, c) { this.q.push({ p: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], n: [0, -1, 0], c: c }); return this; };
  function normal(p) {
    var a = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], b = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
    var n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
    return [n[0] / l, n[1] / l, n[2] / l];
  }
  Mesh.prototype.bake = function (pal) {
    var o = this.b.bake(pal).opaque, nq = this.q.length; if (!nq) return o;
    var v0 = o.position.length / 3, nv = v0 + nq * 4, ni = o.index.length + nq * 6;
    var P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    P.set(o.position); N.set(o.normal); C.set(o.color); I.set(o.index);
    var v = v0, ix = o.index.length;
    this.q.forEach(function (q) {
      var c = OS.hexToRgb(q.c.charAt(0) === '#' ? q.c : pal[q.c] || '#ff00ff');
      for (var i = 0; i < 4; i++) { P.set(q.p[i], (v + i) * 3); N.set(q.n, (v + i) * 3); C.set(c, (v + i) * 3); }
      I[ix++] = v; I[ix++] = v + 1; I[ix++] = v + 2; I[ix++] = v; I[ix++] = v + 2; I[ix++] = v + 3; v += 4;
    });
    return { position: P, normal: N, color: C, index: I, count: ni };
  };
  B.Mesh = Mesh;

  /* ------------------------------------------------------------------ stairs */
  var RAIL = 0.92;
  /* one flight: from (za, ya) in direction dir (-1 north, 1 south), rising by `rise` */
  function flight(m, x, za, dir, ya, rise) {
    var rs = rise / S.risers, t = S.tread, k, z, w = S.w;
    for (k = 1; k < S.risers; k++) {
      m.box(x, ya + k * rs - (rs + 0.06) / 2, za + dir * (k - 0.5) * t, w, rs + 0.06, t + 0.012, 'stair');
      m.box(x, ya + k * rs + 0.004, za + dir * ((k - 1) * t + 0.035), w - 0.02, 0.012, 0.06, 'stairNose');      // the strip on the edge of a step: without it a flight seen from above is one flat sheet
    }
    m.box(x, ya + rise + 0.004, za + dir * (S.run + 0.035), w - 0.02, 0.012, 0.06, 'stairNose');
    // the sloping slab that carries the steps: smooth from below
    function under(q) { return ya + (Math.abs(q - za) / t - 1) * rs - 0.06; }
    var zs = za + dir * 0.15, ze = za + dir * (S.run + 0.4);
    m.beam(x, under(zs), zs, under(ze), ze, w - 0.03, 0.2, 'stairUnder');
    // a handrail and two thin bars on each side
    function nose(q) { return ya + (Math.abs(q - za) / t + 1) * rs; }
    var ends = [za + dir * 0.03, za + dir * (S.run + 0.03)];
    [x - w / 2 + 0.05, x + w / 2 - 0.05].forEach(function (xs) {
      m.beam(xs, nose(ends[0]) + RAIL, ends[0], nose(ends[1]) + RAIL, ends[1], 0.05, 0.065, 'rail');
      [0.33, 0.62].forEach(function (h) { m.beam(xs, nose(ends[0]) + h, ends[0], nose(ends[1]) + h, ends[1], 0.016, 0.02, 'rail2'); });
      for (k = 0; k <= 9; k += 3) { z = za + dir * (k * t + 0.03); m.box(xs, nose(z) + RAIL / 2 - rs * 0.5, z, 0.036, RAIL + rs, 0.036, 'rail'); }
    });
  }
  /* a level rail along x (from x0 to x1 at z) or along z (at x from z0 to z1) */
  function railX(m, x0, x1, y, z) {
    var l = x1 - x0, n = Math.max(1, Math.round(l / 1.3)), i; m.box((x0 + x1) / 2, y + RAIL, z, l, 0.065, 0.05, 'rail');
    [0.33, 0.62].forEach(function (h) { m.box((x0 + x1) / 2, y + h, z, l, 0.02, 0.016, 'rail2'); });
    for (i = 0; i <= n; i++) m.box(x0 + l * i / n, y + RAIL / 2, z, 0.036, RAIL, 0.036, 'rail');
  }
  function railZ(m, z0, z1, y, x) {
    var l = z1 - z0; m.box(x, y + RAIL, (z0 + z1) / 2, 0.05, 0.065, l, 'rail');
    [0.33, 0.62].forEach(function (h) { m.box(x, y + h, (z0 + z1) / 2, 0.016, 0.02, l, 'rail2'); });
    m.box(x, y + RAIL / 2, z0, 0.036, RAIL, 0.036, 'rail'); m.box(x, y + RAIL / 2, z1, 0.036, RAIL, 0.036, 'rail');
  }
  function landing(m, y, z0, z1, south) {
    m.box((S.x0 + S.x1) / 2, y - 0.1, (z0 + z1) / 2, S.x1 - S.x0, 0.2, z1 - z0, 'stair');
    railX(m, S.x0 + 0.05, S.x1 - 0.05, y, south ? z1 - 0.05 : z0 + 0.05);
    railZ(m, z0 + 0.05, z1 - 0.05, y, S.x0 + 0.05); railZ(m, z0 + 0.05, z1 - 0.05, y, S.x1 - 0.05);
  }
  /* how many flights fill the distance between two floors, and what each one rises */
  B.flights = function (H) { var F = H > 6.4 ? 4 : 2; return { n: F, rise: H / F }; };
  /* d: { sz, zl0, zl1 }: the front edge of the flights, and the landing at the north wall from zl0 to zl1 */
  function staircase(m, d, y0, H, only) {
    var f = B.flights(H), i, y, n = only || f.n;
    for (i = 0; i < n; i++) {
      y = y0 + i * f.rise;
      if (i % 2 === 0) { flight(m, S.xw, d.sz, -1, y, f.rise); landing(m, y + f.rise, d.zl0, d.zl1, false); }
      else { flight(m, S.xe, d.zl1, 1, y, f.rise); if (i < f.n - 1) landing(m, y + f.rise, d.sz, d.sz + S.deep, true); }
    }
    var top = y0 + (n - (n % 2 ? 0 : 1)) * f.rise;                  // two columns at the back carry the landings; nothing stands in front of the stairs
    [S.x0 + 0.06, S.x1 - 0.06].forEach(function (x) { m.box(x, (y0 + top) / 2 - 0.1, d.zl0 + 0.06, 0.11, top - y0 - 0.2, 0.11, 'steel'); });
  }
  B.stairs = function (d, H, pal) { var m = new Mesh(); staircase(m, d, 0, H); return m.bake(pal); };
  /* cut open like the walls: the first flight and its landing */
  B.stairsCut = function (d, floorH, pal) { var m = new Mesh(); staircase(m, d, 0, floorH, 1); return m.bake(pal); };
  /* Under a floor that is shown alone: the stairwell down to the floor below, with the whole staircase in it, so that whoever
     looks down sees stairs going down. js/render.js opens the ground above it. */
  B.well = function (d, floorH, pal) {
    var m = new Mesh(), z0 = d.zl0, z1 = d.sz, zc = (z0 + z1) / 2, l = z1 - z0, h = floorH - 0.3, y = -0.3 - h / 2;
    staircase(m, d, -floorH, floorH);
    m.box(2.5, y, z0 - 0.06, 4.24, h, 0.12, 'band'); m.box(2.5, y, z1 + 0.06, 4.24, h, 0.12, 'band');
    m.box(S.x0 - 0.06, y, zc, 0.12, h, l, 'band'); m.box(S.x1 + 0.06, y, zc, 0.12, h, l, 'band');
    m.box(2.5, -floorH - 0.03, zc, 4.24, 0.06, l + 0.24, 'well');
    return m.bake(pal);
  };
  function mix(a, b, t) { var p = OS.hexToRgb(a), q = OS.hexToRgb(b), h = '#', i, v; for (i = 0; i < 3; i++) { v = Math.round((p[i] + (q[i] - p[i]) * t) * 255); h += (v < 16 ? '0' : '') + v.toString(16); } return h; }
  /* The same from far above (satellite map, floors on the move): steps drawn inside the thickness of the slab, darker with depth */
  B.wellLite = function (d, top, pal) {
    var m = new Mesh(), k, w = S.w;
    m.box(2.5, -0.285, (d.zl0 + d.sz) / 2, 4, 0.02, d.sz - d.zl0, 'well');
    for (k = 1; k < S.risers; k++) {
      m.box(S.xe, -0.02 - k * 0.026, d.sz - (k - 0.5) * S.tread, w, 0.02, S.tread, mix(pal.stair, pal.well, k / 13));
      m.box(S.xe, -0.008 - k * 0.026, d.sz - ((k - 1) * S.tread + 0.03), w, 0.012, 0.05, mix(pal.stairNose, pal.well, k / 13));
    }
    m.box(2.5, -0.262, (d.zl0 + d.zl1) / 2, 4, 0.02, d.zl1 - d.zl0, mix(pal.stair, pal.well, 0.72));
    return m.bake(pal);
  };

  /* ------------------------------------------------------------------ the opening in a slab, as rectangles [x0, z0, x1, z1] */
  /* the whole stairwell is open, except on the top floor, where nothing goes further up: there the west half is floor */
  B.holes = function (d, top) { return top ? [[S.x0, d.zl0, S.x1, d.zl1], [2.5, d.zl1, S.x1, d.sz]] : [[S.x0, d.zl0, S.x1, d.sz]]; };
  /* a rectangle without those openings, as rectangles that do not overlap */
  B.minus = function (rect, holes) {
    var out = [rect];
    holes.forEach(function (h) {
      var next = [];
      out.forEach(function (r) {
        if (h[2] <= r[0] || h[0] >= r[2] || h[3] <= r[1] || h[1] >= r[3]) { next.push(r); return; }
        var z0 = Math.max(r[1], h[1]), z1 = Math.min(r[3], h[3]);
        if (h[1] > r[1]) next.push([r[0], r[1], r[2], h[1]]);
        if (h[3] < r[3]) next.push([r[0], h[3], r[2], r[3]]);
        if (h[0] > r[0]) next.push([r[0], z0, h[0], z1]);
        if (h[2] < r[2]) next.push([h[2], z0, r[2], z1]);
      });
      out = next;
    });
    return out;
  };

  /* ------------------------------------------------------------------ the floor of this company */
  var HANDS_ON = { factory: 1, warehouse: 1, dock: 1, lot: 1, garage: 1 };
  /* the corridor of a floor, [z0, z1], when it has one: between the rooms in the north and the departments in the south */
  B.way = function (p) {
    var a = -1e9, b = 1e9; p.rooms.forEach(function (r) { if (r.z0 < -p.D / 2 + 1) a = Math.max(a, r.z1); }); p.zones.forEach(function (z) { b = Math.min(b, z.z0); });
    return a > -1e8 && b < 1e8 && b - a > 1.2 && b - a < 4 ? [a, b] : null;
  };
  /* What the layout paints on the floor, in the way of this company: no drafting lines, a floor of its own under every
     department, a line of light along the corridor, a warm wall in every room. items: what is drawn instead of the boxes of the
     layout. cut: only there while the walls are cut open. Nothing of this takes part in the walking grid. */
  B.dress = function (p, pal) {
    var out = [], cut = [], way = B.way(p), z = p.zones.filter(function (q) { return !HANDS_ON[q.kind]; }), hw = p.W / 2 - 0.4;
    p.batch.items.forEach(function (it) {
      if (it[6] === 'gridLine' || it[8] === 'x') return;            // 'x': only in the way of looks, drawn somewhere else (the lift shaft)
      if (it[6] === 'wallTop' && it[4] < 0.07 && Math.abs(it[1] - 1.12) < 0.02) { var lx = it[3] > it[5]; cut.push([it[0], 1.115, it[2], lx ? it[3] : 0.055, 0.03, lx ? 0.055 : it[5], 'frame', 0, ''], [it[0], 1.14, it[2], lx ? it[3] : 0.03, 0.022, lx ? 0.03 : it[5], 'edge', 0, 'e']); return; }      // cut glass ends in a slim bright edge
      // the two posts of the entrance stand a little into the opening: the cut end of the wall next to them lies in the plane of their face
      if (p.entry && it[6] === 'wallTop' && it[4] > 2 && Math.abs(it[5] - 0.36) < 0.001 && Math.abs(it[3] - 0.2) < 0.001) { out.push([it[0] + (it[0] < p.entry.x ? 0.015 : -0.015)].concat(it.slice(1))); return; }
      if (p.entry && it[6] === 'rubber' && it[4] < 0.03 && Math.abs(it[0] - p.entry.x) < 0.01) { out.push([it[0], 0.012, it[2], it[3] + 0.1, 0.02, it[5] + 0.1, 'frame', 0, ''], [it[0], 0.016, it[2], it[3], 0.026, it[5], 'mat', 0, '']); return; }      // the mat behind the entrance, let into a slim frame
      if (B.isLiftLight(it)) { cut.push([it[0], 1.655, it[2], 1.5, 0.05, 0.2, 'frame', 0, ''], [it[0], 1.625, it[2], 1.4, 0.016, 0.12, 'led', 0, 'e']); return; }
      if (it[6] === 'zoneB' && it[1] < 0.01 && z.some(function (q) { return Math.abs(it[0] - (q.x0 + q.x1) / 2) < 0.4 && Math.abs(it[3] - (q.x1 - q.x0)) < 0.8 && it[2] > q.z0 - 0.2; })) return;
      if (it[6] === 'zoneC' && it[1] < 0.02 && z.some(function (q) { return q.kind === 'store' && it[0] > q.x0 - 1 && it[0] < q.x1 + 1 && it[2] > q.z0 - 0.5; })) return;      // a shop has the floor of a department
      if (it[6] === 'wall' && it[4] > 1 && !it[7] && (it[3] >= it[5] ? Math.abs(it[2]) < p.D / 2 - 0.4 : Math.abs(it[0]) < hw)) { it = it.slice(); it[6] = 'dado'; }      // inner walls: color up to the shoulder, white above
      out.push(it);
    });
    z.forEach(function (q, i) { out.push([(q.x0 + q.x1) / 2, 0.005, (q.z0 + q.z1) / 2, q.x1 - q.x0, 0.01, q.z1 - q.z0, i % 2 ? 'zoneB' : 'zoneA', 0, '']); });
    [-1, 1].forEach(function (k) { out.push([0, -0.03, k * (p.D / 2 + 0.115), p.W + 0.25, 0.035, 0.02, 'led', 0, 'e'], [k * (p.W / 2 + 0.115), -0.03, 0, 0.02, 0.035, p.D + 0.25, 'led', 0, 'e']); });      // a line of light round the edge of every floor
    if (way) {
      if (pal.path !== pal.slab) out.push([0, 0.004, (way[0] + way[1]) / 2, 2 * hw, 0.008, way[1] - way[0] - 0.2, 'path', 0, '']);
      [-hw, 5].forEach(function (x, i) { var e = i ? hw : -5; out.push([(x + e) / 2, 0.024, way[0] + 0.2, e - x, 0.05, 0.035, 'led', 0, 'e']); });
      out.push([0, 0.024, way[1] - 0.06, 2 * hw, 0.05, 0.035, 'led', 0, 'e']);
    }
    p.rooms.forEach(function (r) {
      if (r.kind !== 'office' && r.kind !== 'meeting' && r.kind !== 'kitchen' || r.z1 - r.z0 < 2.5) return;
      var w = Math.abs(r.x0) > p.W / 2 - 0.4 ? 0.15 : 0.1; out.push([r.x0 + w + 0.018, 0.575, (r.z0 + r.z1) / 2 + 0.02, 0.036, 1.15, r.z1 - r.z0 - 0.4, r.kind === 'kitchen' ? 'leaf3' : r.kind === 'meeting' ? 'felt' : 'slat', 0, '']);
    });
    return { items: out, cut: cut };
  };

  /* ------------------------------------------------------------------ lamps, and what they light
     Where a floor needs light follows from what stands on it (plan.props): a line over every bench, a ring over a round table,
     a lantern over a lounge, small lamps over a coffee bar, bay lights over machines, the glow of a large screen. The same list hangs the lamps under the
     ceiling (B.hang, on foot with the walls on) and draws the light on floors and furniture (B.light). */
  var OVER = { desk: 'bench', deskCall: 'bench', deskTrading: 'bench', deskStanding: 'bench', deskExec: 'dome', tableMeeting: 'line', tableStudio: 'line', tableRound: 'ring', rug: 'globe', kitchenCounter: 'bar', receptionDesk: 'wide', serviceCounter: 'line', checkout: 'line',
    bedPatient: 'spot', examTable: 'spot', operatingTable: 'ring', scanner: 'spot', gurney: 'spot', nurseStation: 'line', labBench: 'line', shelfGondola: 'line', displayTable: 'dome', displaySofa: 'globe', displayBed: 'globe', pingPong: 'line', lamp: 'own', phoneBooth: 'own', screenWall: 'glow', roomScreen: 'glow', tickerBoard: 'glow',
    workbench: 'line', assemblyStation: 'line', machineCNC: 'bay', machinePress: 'bay', machineMold: 'bay', robotArm: 'bay', testRig: 'bay', conveyor: 'bay', rackPallet: 'bay', sorter: 'bay', packTable: 'line', carLift: 'bay', car: 'bay', van: 'bay', truck: 'bay', dockDoor: 'bay', forklift: 'bay' };
  B.lamps = function (plan) {
    var out = [], bench = [], bays = [], ps = plan.props || [];
    function put(k, x, z, o) { out.push(Object.assign({ k: k, x: x, z: z, len: 0, ry: 0, r: 2.1, s: 1 }, o)); }
    ps.forEach(function (p) {
      var k = OVER[p.name], long = Math.max(p.w || 1, p.d || 1), ry = p.rot + ((p.d || 0) > (p.w || 0) ? Math.PI / 2 : 0); if (!k) return;
      if (k === 'bench') bench.push(p); else if (k === 'bay') bays.push(p);
      else if (k === 'line') put(k, p.x, p.z, { len: Math.max(1, long - 0.9), ry: ry, r: 1.9, raft: p.name === 'tableMeeting' ? 'sofa2' : p.name === 'tableStudio' ? 'felt' : '' });
      else if (k === 'bar') { var c = Math.cos(p.rot), s = Math.sin(p.rot); [-0.72, 0, 0.72].forEach(function (q) { put('drop', p.x + q * c + 0.2 * s, p.z - q * s + 0.2 * c, { r: 1.3, s: 0.55 }); }); put('green', p.x + 0.04 * s, p.z + 0.04 * c, { len: Math.min(2.2, long - 0.3), ry: ry, s: 0 }); }
      else if (k === 'ring') put(k, p.x, p.z, { r: 2, len: 0.55, raft: p.name === 'tableRound' ? 'felt' : '' });
      else if (k === 'globe') put(k, p.x, p.z, { r: 2.6, s: 1.05, raft: 'cushion' });
      else if (k === 'wide') put('ring', p.x, p.z, { r: 3, s: 1.15, len: 1.05 });
      else if (k === 'glow') put(k, p.x + 0.9 * Math.sin(p.rot), p.z + 0.9 * Math.cos(p.rot), { r: 1.5, s: 0.55, len: 0 });      // a large screen lights the floor before it
      else if (k === 'own') put(k, p.x, p.z, { r: 1.3, s: p.name === 'lamp' ? 0.8 : 0.5 });
      else put(k, p.x, p.z, { r: 1.9, s: 0.9 });
    });
    // desks that touch are one bench: one line of light over each of them
    var seen = {};
    bench.forEach(function (a, i) {
      if (seen[i]) return; seen[i] = 1; var grp = [a], q = 0;
      while (q < grp.length) { var b = grp[q++]; bench.forEach(function (c, j) { if (!seen[j] && Math.abs(b.x - c.x) < 1.95 && Math.abs(b.z - c.z) < 1.95) { seen[j] = 1; grp.push(c); } }); }
      var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; grp.forEach(function (c) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); z0 = Math.min(z0, c.z); z1 = Math.max(z1, c.z); });
      var w = x1 - x0, d = z1 - z0, lx = w >= d, long = Math.max(w, d), n = Math.max(1, Math.round(long / 6.5)), k;
      for (k = 0; k < n; k++) { var u = (k + 0.5) / n; put('line', lx ? x0 + w * u : (x0 + x1) / 2, lx ? (z0 + z1) / 2 : z0 + d * u, { len: Math.max(1.1, long / n + 0.5), ry: lx ? 0 : Math.PI / 2, r: 2.1, s: 1.35, raft: out.length % 2 ? 'felt' : 'cab' }); }
    });
    // machines and racks: bay lights on a grid of their own, only where something stands
    var cell = {}; bays.forEach(function (p) { var i = Math.round(p.x / 4.4), j = Math.round(p.z / 4.4), key = i + ',' + j; if (!cell[key]) { cell[key] = 1; put('bay', i * 4.4, j * 4.4, { r: 3, s: 0.95 }); } });
    // the corridor: the lines in its ceiling light it evenly (nothing hangs there)
    var way = B.way(plan), hw = plan.W / 2 - 0.4, steps = Math.max(1, Math.round(2 * hw / 2.6)), t; if (way) for (t = 0; t < steps; t++) put('way', -hw + 2 * hw * (t + 0.5) / steps, (way[0] + way[1]) / 2, { r: 1.9, s: 0.34 });
    // the way in front of the lifts
    if (plan.lift) put('ring', plan.lift.x, plan.lift.z + 0.9, { r: 2.9, len: 0.8, s: 0.95, high: true });      // close to the ceiling: the numbers over the lift doors stay free
    return out;
  };
  /* The light on a floor as a grid. ao: how much is in the shade of furniture and walls (0 to 1), fine. lit: the light of the
     lamps, coarse. Both are read between their points by at(). */
  B.light = function (plan, lamps) {
    var W = plan.W, D = plan.D, c = W * D > 700 ? 0.2 : 0.14, nx = Math.ceil(W / c), nz = Math.ceil(D / c), ao = new Float32Array(nx * nz), q = 0.6, mx = Math.ceil(W / q) + 1, mz = Math.ceil(D / q) + 1, lit = new Float32Array(mx * mz), i, j, k;
    plan.batch.items.forEach(function (b) {
      if (b[8].indexOf('g') >= 0) return;
      var y0 = b[1] - b[4] / 2, y1 = b[1] + b[4] / 2; if (y1 < 0.09 || y0 > 1) return;
      var s = (1 - y0 / 1.1) * Math.min(1, 0.35 + y1), cs = Math.cos(b[7]), sn = Math.sin(b[7]), hx = b[3] / 2 + 0.03, hz = b[5] / 2 + 0.03, ex = Math.abs(hx * cs) + Math.abs(hz * sn), ez = Math.abs(hx * sn) + Math.abs(hz * cs);
      var i0 = Math.max(0, Math.floor((b[0] - ex + W / 2) / c)), i1 = Math.min(nx - 1, Math.floor((b[0] + ex + W / 2) / c)), j0 = Math.max(0, Math.floor((b[2] - ez + D / 2) / c)), j1 = Math.min(nz - 1, Math.floor((b[2] + ez + D / 2) / c));
      for (var jj = j0; jj <= j1; jj++) for (var ii = i0; ii <= i1; ii++) {
        var dx = (ii + 0.5) * c - W / 2 - b[0], dz = (jj + 0.5) * c - D / 2 - b[2];
        if (Math.abs(dx * cs - dz * sn) <= hx + c * 0.3 && Math.abs(dx * sn + dz * cs) <= hz + c * 0.3) { var n = jj * nx + ii; if (ao[n] < s) ao[n] = s; }
      }
    });
    // blurred: three passes of a small box make a soft edge
    var tmp = new Float32Array(nx * nz), rad = Math.max(1, Math.round(0.2 / c));
    for (k = 0; k < 3; k++) {
      for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var a = 0, m = 0; for (var e = -rad; e <= rad; e++) if (i + e >= 0 && i + e < nx) { a += ao[j * nx + i + e]; m++; } tmp[j * nx + i] = a / m; }
      for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var a2 = 0, m2 = 0; for (var e2 = -rad; e2 <= rad; e2++) if (j + e2 >= 0 && j + e2 < nz) { a2 += tmp[(j + e2) * nx + i]; m2++; } ao[j * nx + i] = a2 / m2; }
    }
    lamps.forEach(function (l) {
      var cs = Math.cos(l.ry), sn = Math.sin(l.ry), half = l.k === 'line' ? l.len / 2 : 0, reach = l.r * 2.6 + half;
      for (var jj = Math.max(0, Math.floor((l.z - reach + D / 2) / q)); jj <= Math.min(mz - 1, Math.ceil((l.z + reach + D / 2) / q)); jj++) for (var ii = Math.max(0, Math.floor((l.x - reach + W / 2) / q)); ii <= Math.min(mx - 1, Math.ceil((l.x + reach + W / 2) / q)); ii++) {
        var dx = ii * q - W / 2 - l.x, dz = jj * q - D / 2 - l.z, u = dx * cs - dz * sn, v = dx * sn + dz * cs; u = Math.max(0, Math.abs(u) - half);
        var t = (u * u + v * v) / (l.r * l.r); lit[jj * mx + ii] += l.s / ((1 + t) * (1 + t));
      }
    });
    function read(g, n, m, x, z, st, off) {
      x = Math.max(0, Math.min(n - 1.001, (x + W / 2) / st - off)); z = Math.max(0, Math.min(m - 1.001, (z + D / 2) / st - off)); var x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, o = z0 * n + x0;
      return (g[o] * (1 - fx) + g[o + 1] * fx) * (1 - fz) + (g[o + n] * (1 - fx) + g[o + n + 1] * fx) * fz;
    }
    return { nx: nx, nz: nz, c: c, ao: ao, shade: function (x, z) { return read(ao, nx, nz, x, z, c, 0.5); }, lit: function (x, z) { return read(lit, mx, mz, x, z, q, 0); } };
  };
  /* the lamps themselves, as boxes, hanging from a ceiling at height H */
  /* plan: with everything that belongs to a ceiling. Without it only the lamps, on short cords that end at the height H, for walking on a floor that has no ceiling */
  B.hang = function (lamps, H, plan) {
    var b = new OS.Batch(), way = plan && B.way(plan);
    function cord(x, z, y) { b.box(x, (H + y) / 2, z, 0.012, H - y, 0.012, 'shade'); }
    // the ceiling: wooden slats over the corridor between the two lines of light, soft panels over places where people talk, a duct and a cable tray in halls
    if (way) b.box(0, H - 0.05, (way[0] + way[1]) / 2, plan.W - 0.3, 0.07, way[1] - way[0] - 0.82, 'slat');
    if (plan) plan.zones.forEach(function (q) {
      if (!HANDS_ON[q.kind] || q.kind === 'lot') return; var x = (q.x0 + q.x1) / 2, w = q.x1 - q.x0 - 0.2, d = q.z1 - q.z0;
      b.box(x, H - 0.42, q.z0 + d * 0.42, w, 0.42, 0.42, 'white', 0, 'cx'); b.box(x, H - 0.3, q.z0 + d * 0.78, w, 0.05, 0.24, 'frame');
      for (var k = 0, m = Math.max(1, Math.round(w / 3.2)); k < m; k++) b.box(q.x0 + 0.1 + w * (k + 0.5) / m, H - 0.42, q.z0 + d * 0.42, 0.05, 0.45, 0.45, 'steel', 0, 'cx');
    });
    lamps.forEach(function (l) {
      var x = l.x, z = l.z, c = Math.cos(l.ry), s = Math.sin(l.ry), i, n, y;
      if (!plan && (l.k === 'green' || l.high)) return;
      if (l.raft && plan) { if (l.k === 'line') b.box(x, H - 0.28, z, l.len + 0.5, 0.06, 1.3, l.raft, l.ry); else { n = l.k === 'globe' ? 2.4 : 2.1; b.box(x, H - 0.28, z, n, 0.06, n, l.raft, Math.PI / 8, 'cy'); } }
      if (l.k === 'green') {
        y = 2.42; b.box(x, y, z, l.len, 0.13, 0.2, 'shade', l.ry); n = Math.max(3, Math.round(l.len / 0.36));
        for (i = 0; i < n; i++) { var u = (i + 0.5) / n - 0.5, g = l.len * u, m = (i * 7 + 3) % 5; b.box(x + g * c, y + 0.03 - m * 0.035, z - g * s, l.len / n + 0.04, 0.2 + m * 0.07, 0.24 + (m % 2) * 0.05, m % 2 ? 'leaf' : 'leaf2', l.ry + (m - 2) * 0.12); }
        [-1, 1].forEach(function (k) { cord(x + k * (l.len / 2 - 0.08) * c, z - k * (l.len / 2 - 0.08) * s, y); });
        return;
      }
      if (l.k === 'line') {
        y = 2.45; b.box(x, y, z, l.len, 0.06, 0.09, 'shade', l.ry); b.box(x, y - 0.037, z, l.len - 0.04, 0.016, 0.07, 'led', l.ry, 'e');
        [-1, 1].forEach(function (k) { cord(x + k * (l.len / 2 - 0.15) * c, z - k * (l.len / 2 - 0.15) * s, y); });
      } else if (l.k === 'ring') {
        y = l.high ? H - 0.45 : 2.5; n = l.len > 0.7 ? 20 : 14; var w = 2 * l.len * Math.tan(Math.PI / n) + 0.012;
        for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2; b.box(x + Math.sin(a) * l.len, y, z + Math.cos(a) * l.len, w, 0.07, 0.03, 'shade', a); b.box(x + Math.sin(a) * (l.len - 0.03), y - 0.01, z + Math.cos(a) * (l.len - 0.03), w, 0.05, 0.03, 'led', a, 'e'); }
        for (i = 0; i < 3; i++) { var a3 = i / 3 * Math.PI * 2; cord(x + Math.sin(a3) * l.len, z + Math.cos(a3) * l.len, y); }
      } else if (l.k === 'globe') {
        y = 2.55; b.box(x, y, z, 0.62, 0.3, 0.62, 'led', 0, 'cye'); b.box(x, y + 0.19, z, 0.42, 0.08, 0.42, 'led', 0.4, 'cye'); b.box(x, y - 0.19, z, 0.42, 0.08, 0.42, 'led', 0.4, 'cye'); cord(x, z, y + 0.2);
      } else if (l.k === 'dome') {
        y = 2.2; b.box(x, y, z, 0.46, 0.12, 0.46, 'shade', 0, 'cy'); b.box(x, y + 0.1, z, 0.24, 0.1, 0.24, 'shade', 0, 'cy'); b.box(x, y - 0.066, z, 0.36, 0.014, 0.36, 'led', 0, 'cye'); cord(x, z, y + 0.1);
      } else if (l.k === 'drop') {
        y = 2.05; b.box(x, y, z, 0.17, 0.2, 0.17, 'shade', 0, 'cy'); b.box(x, y - 0.115, z, 0.13, 0.05, 0.13, 'led', 0, 'cye'); cord(x, z, y + 0.1);
      } else if (l.k === 'bay') {
        y = Math.min(3.3, H - 0.1); b.box(x, y, z, 0.56, 0.14, 0.56, 'shade', 0, 'cy'); b.box(x, y - 0.078, z, 0.46, 0.02, 0.46, 'led', 0, 'cye'); cord(x, z, y);
      } else if (l.k === 'spot' && plan) { b.box(x, H - 0.03, z, 0.9, 0.03, 0.9, 'led', 0, 'e'); }
    });
    return b;
  };

  /* ------------------------------------------------------------------ rooms at full height
     The plan cuts the inner walls at 1.15 m. Seen through somebody's eyes with the walls on, they go up to the ceiling: glass in
     slim dark frames, solid walls, and the front of the lifts. The parts above the cut are made from the boxes of the layout. */
  B.HEAD = 2.35;                                                    // the top of doors
  B.isLiftLight = function (b) { return b[6] === 'lamp' && b[1] > 1.6 && b[1] < 1.85 && b[4] < 0.2 && b[5] === 0.3; };
  B.uppers = function (plan, H) {
    var b = new OS.Batch(), hx = plan.W / 2 - 0.4, hz = plan.D / 2 - 0.4, rows = {}, HEAD = B.HEAD;
    plan.batch.items.forEach(function (i) {
      if (i[8] === 'x') return;                                      // walls that are drawn somewhere else, at full height already
      var glass = i[6] === 'glassWall', core = i[6] === 'core', wall = i[6] === 'wall' && i[4] > 1; if (!glass && !core && !wall || i[7]) return;
      var along = i[3] >= i[5]; if (wall && (along ? Math.abs(i[2]) > hz : Math.abs(i[0]) > hx)) return;      // the outer walls have their own glass
      var at = along ? i[2] : i[0], c = along ? i[0] : i[2], l = along ? i[3] : i[5], key = (along ? 'x' : 'z') + Math.round(at * 20) + (glass ? 'g' : '');
      (rows[key] = rows[key] || { along: along, at: at, glass: glass, list: [] }).list.push({ a: c - l / 2, b: c + l / 2, t: along ? i[5] : i[3], top: i[1] + i[4] / 2, c: i[6] });
    });
    Object.keys(rows).forEach(function (key) {
      var r = rows[key]; r.list.sort(function (p, q) { return p.a - q.a; });
      function put(a, e, y0, y1, t, c, fl) { var m = (a + e) / 2, l = e - a; if (l < 0.02 || y1 - y0 < 0.02) return; b.box(r.along ? m : r.at, (y0 + y1) / 2, r.along ? r.at : m, r.along ? l : t, y1 - y0, r.along ? t : l, c, 0, fl); }
      r.list.forEach(function (s, i) {
        var nx = r.list[i + 1], gap = nx ? nx.a - s.b : 0;
        if (r.glass) {
          put(s.a, s.b, s.top, H, 0.03, 'glassWall', 'g');
          var n = Math.max(1, Math.round((s.b - s.a) / 1.3)), k; for (k = 0; k <= n; k++) { var q = s.a + (s.b - s.a) * k / n, e = k === 0 ? 0.03 : k === n ? -0.03 : 0; if (n > 1 || s.b - s.a > 0.2 || k === 0) put(q + e - 0.025, q + e + 0.025, 0.1, H, 0.06, 'frame'); }
          put(s.a, s.b, HEAD - 0.025, HEAD + 0.025, 0.06, 'frame'); put(s.a, s.b, H - 0.06, H, 0.07, 'frame');
          if (nx && gap > 0.3 && gap < 2.8) { put(s.b, nx.a, HEAD - 0.03, HEAD + 0.03, 0.08, 'frame'); put(s.b, nx.a, HEAD + 0.03, H, 0.03, 'glassWall', 'g'); put(s.b, nx.a, H - 0.06, H, 0.07, 'frame'); }
        } else {
          put(s.a, s.b, s.top + 0.04, H, s.t, s.c);
          if (s.c === 'core' && !r.along && s.b - s.a > 3) {      // the big wall by the stairs: fields of felt with a line of light under them
            var m0 = (s.a + s.b) / 2 + 0.35, side = r.at - s.t / 2 - 0.02, y0 = s.top + 0.02, art = function (z0, z1, y, h, c, fl) { b.box(side, y0 + y + h / 2, m0 + (z0 + z1) / 2, 0.04, h, z1 - z0, c, 0, fl || ''); };
            art(-1.3, -0.04, 0.05, 1.3, 'brand2'); art(0, 1.1, 0.7, 0.65, 'sofa2'); art(0, 0.62, 0.05, 0.61, 'felt'); art(0.66, 1.1, 0.05, 0.61, 'cushion'); art(-1.3, 1.1, -0.02, 0.045, 'led', 'e');
          }
          if (nx && gap > 0.3 && gap < 2.4 && Math.abs(nx.top - s.top) < 0.1) put(s.b, nx.a, HEAD, H, s.t, s.c);
        }
      });
    });
    // the lifts: a car with a light in its ceiling, and a line of light over the doors
    plan.batch.items.forEach(function (i) {
      if (!B.isLiftLight(i)) return;
      b.box(i[0], B.HEAD - 0.04, i[2], 1.5, 0.08, 0.26, 'frame'); b.box(i[0], B.HEAD + 0.16, i[2] + 0.12, 0.46, 0.09, 0.03, 'led', 0, 'e');
      b.box(i[0], B.HEAD, i[2] - 1.55, 2.1, 0.06, 2.8, 'white'); b.box(i[0], B.HEAD - 0.04, i[2] - 1.55, 1.2, 0.02, 1.6, 'led', 0, 'e'); b.box(i[0], 1.95, i[2] - 2.83, 1.9, 0.5, 0.08, 'steel');
      [-0.75, 0.75].forEach(function (k) { b.box(i[0] + k, 1.9, i[2] + 0.02, 0.1, 0.9, 0.3, 'dark'); });
    });
    return b;
  };

  /* ------------------------------------------------------------------ outer walls, ceilings, roof */
  /* Glass between slim posts, a solid band at the foot and one under the slab above. On the ground floor the front leaves the
     openings free: the entrance, and gates for vehicles. openings: [{ x0, x1, h }] along the south side. */
  B.facade = function (W, D, H, openings, pal) {
    var foot = 0.42, head = 0.62, hx = W / 2, hz = D / 2, m = new Mesh(), g = new Mesh(), i, x, z, gh = H - foot - head, gy = foot + gh / 2;
    var ops = (openings || []).slice().sort(function (a, b) { return a.x0 - b.x0; });
    m.box(0, (foot - 0.3) / 2, -hz, W + 0.22, foot + 0.3, 0.2, 'wallTop');
    [-hz, hz].forEach(function (zz) { m.box(0, H - head / 2, zz, W + 0.22, head, 0.2, 'band'); });
    [-hx, hx].forEach(function (xx) { m.box(xx, (foot - 0.3) / 2, 0, 0.2, foot + 0.3, D + 0.22, 'wallTop'); m.box(xx, H - head / 2, 0, 0.2, head, D + 0.22, 'band'); });
    var nx = Math.max(2, Math.round(W / 2.4)), nz = Math.max(2, Math.round(D / 2.4));
    function inOp(q) { for (var k = 0; k < ops.length; k++) if (q > ops[k].x0 - 0.2 && q < ops[k].x1 + 0.2) return ops[k]; return null; }
    for (i = 0; i <= nx; i++) {
      x = -hx + i * W / nx; m.box(x, H / 2, -hz, 0.1, H, 0.16, 'wallTop');
      var o = inOp(x); if (!o) m.box(x, H / 2, hz, 0.1, H, 0.16, 'wallTop'); else m.box(x, (o.h + H) / 2, hz, 0.1, H - o.h, 0.16, 'wallTop');
    }
    for (i = 1; i < nz; i++) { z = -hz + i * D / nz; m.box(-hx, H / 2, z, 0.16, H, 0.1, 'wallTop'); m.box(hx, H / 2, z, 0.16, H, 0.1, 'wallTop'); }
    g.box(0, gy, -hz, W, gh, 0.05, 'glassWall'); g.box(-hx, gy, 0, 0.05, gh, D, 'glassWall'); g.box(hx, gy, 0, 0.05, gh, D, 'glassWall');
    var at = -hx;
    ops.concat([{ x0: hx, x1: hx, end: true }]).forEach(function (q) {
      if (q.x0 - at > 0.05) { m.box((at + q.x0) / 2, (foot - 0.3) / 2, hz, q.x0 - at + 0.02, foot + 0.3, 0.2, 'wallTop'); g.box((at + q.x0) / 2, gy, hz, q.x0 - at, gh, 0.05, 'glassWall'); }
      if (!q.end) {
        var top = H - head; if (top - q.h > 0.1) g.box((q.x0 + q.x1) / 2, (top + q.h) / 2, hz, q.x1 - q.x0, top - q.h, 0.05, 'glassWall');
        m.box((q.x0 + q.x1) / 2, q.h + 0.05, hz, q.x1 - q.x0 + 0.2, 0.1, 0.2, 'wallTop');
        // the posts stand a finger's breadth into the opening, or the end of the wall and of the pane would lie in the same plane
        m.box(q.x0 - 0.04, q.h / 2, hz, 0.1, q.h, 0.21, 'wallTop'); m.box(q.x1 + 0.04, q.h / 2, hz, 0.1, q.h, 0.21, 'wallTop');
      }
      at = q.x1;
    });
    return { opaque: m.bake(pal), glass: g.bake(pal) };
  };
  /* A ceiling, seen from below only: from above it is not there, so that a floor can still be looked into. The lamps hang under
     it (B.hang); it has two long lines of light of its own, over the corridor. holes: where the staircase goes through it.
     way: [z0, z1] of the corridor */
  B.ceiling = function (W, D, H, holes, pal, way) {
    var m = new Mesh(), hx = W / 2 - 0.1, hz = D / 2 - 0.1, y = H - 0.012, x, z;
    function strip(x0, z0, x1, z1, dy, c) { B.minus([x0, z0, x1, z1], holes).forEach(function (r) { m.under(r[0], r[1], r[2], r[3], y - dy, c); }); }
    strip(-hx, -hz, hx, hz, 0, 'ceil');
    for (x = Math.ceil(-hx / 1.2) * 1.2; x < hx; x += 1.2) strip(x - 0.008, -hz, x + 0.008, hz, 0.004, 'ceilLine');
    for (z = Math.ceil(-hz / 2.4) * 2.4; z < hz; z += 2.4) strip(-hx, z - 0.008, hx, z + 0.008, 0.004, 'ceilLine');
    if (way) [way[0] + 0.32, way[1] - 0.32].forEach(function (q) { strip(-hx, q - 0.055, hx, q + 0.055, 0.007, 'frame'); strip(-hx, q - 0.035, hx, q + 0.035, 0.01, 'ceilLight'); });
    return m.bake(pal);
  };
  /* a slab, a parapet, a plant room and a mast */
  B.roof = function (W, D, H, pal) {
    var r = new Mesh(), ry = H + 0.15, hx = W / 2, hz = D / 2;
    r.box(0, ry, 0, W + 0.5, 0.3, D + 0.5, 'band');
    [-hz, hz].forEach(function (zz) { r.box(0, ry + 0.45, zz, W + 0.5, 0.6, 0.22, 'wallTop'); });
    [-hx, hx].forEach(function (xx) { r.box(xx, ry + 0.45, 0, 0.22, 0.6, D + 0.5, 'wallTop'); });
    r.box(-W * 0.18, ry + 1.25, -D * 0.12, Math.min(9, W * 0.24), 2.2, Math.min(7, D * 0.3), 'band');
    r.box(W * 0.2, ry + 0.75, D * 0.18, 3.2, 1.2, 2.4, 'metal'); r.box(W * 0.2 + 4, ry + 0.75, D * 0.18, 3.2, 1.2, 2.4, 'metal');
    r.box(W * 0.3, ry + 3.6, -D * 0.28, 0.14, 7, 0.14, 'dark');
    return r.bake(pal);
  };
  /* one leaf of the sliding doors, centred on its own middle, standing on y = 0: a slim frame and a pane */
  B.doorLeaf = function (w, h, pal) {
    var m = new Mesh(), g = new Mesh();
    m.box(0, 0.05, 0, w, 0.1, 0.05, 'wallTop'); m.box(0, h - 0.04, 0, w, 0.08, 0.05, 'wallTop');
    m.box(-w / 2 + 0.03, h / 2, 0, 0.06, h, 0.05, 'wallTop'); m.box(w / 2 - 0.03, h / 2, 0, 0.06, h, 0.05, 'wallTop');
    g.box(0, h / 2, 0, w - 0.1, h - 0.16, 0.02, 'glassWall');
    return { opaque: m.bake(pal), glass: g.bake(pal) };
  };
  /* ------------------------------------------------------------------ the lifts
     Two cabins side by side in one shaft that reaches from the floor to the ceiling. Everything here is the same on every
     floor, so js/render.js draws it once per floor from one shape. z = 0 is the middle of the front wall, the cabins lie
     north of it (z < 0), the lobby south. js/core/layout.js knows the walls too, for walkers and for whoever looks that way.
       x      the middle of the two openings        half, h   half the width and the height that is clear when a door is open
       leaf   the width of one door leaf            slide     how far it moves: into the front wall, never out of the shaft
       cab    the height of a cabin                 col       the four corner columns [x, z], as wide as colW */
  var LIFT = (B.LIFT = { x: [-3.5, -1], x0: -4.75, x1: 0.25, deep: 3.25, half: 0.67, h: 3.2, leaf: 0.69, slide: 0.62, cab: 3.5, colW: 0.34, inner: 1.135 });
  LIFT.col = [[LIFT.x0, 0], [LIFT.x1, 0], [LIFT.x0, -LIFT.deep], [LIFT.x1, -LIFT.deep]];
  /* the shaft: its walls, the front with frames, number plates and call buttons, and the lining of the cabins. H: the ceiling
     height. Returns { opaque, glow } */
  B.liftShaft = function (H, pal) {
    var m = new Mesh(), g = new Mesh(), top = H - 0.06, xm = (LIFT.x0 + LIFT.x1) / 2, zb = 0.18 - LIFT.deep, fr = 0.08, o = LIFT.half + fr, k, z, i;
    var dark = pal.wallTop, lit = pal.white || '#ffffff', panel = mix(pal.metal, lit, 0.22), panel2 = mix(pal.metal, lit, 0.04), side = mix(pal.metal, pal.steel, 0.14), seam = mix(pal.metal, pal.steel, 0.75), rail = mix(pal.metal, lit, 0.7);
    function pier(a, b) { m.box((a + b) / 2, (LIFT.h + fr) / 2, 0, b - a, LIFT.h + fr, 0.2, 'core'); }
    pier(LIFT.x0 - 0.115, LIFT.x[0] - o); pier(LIFT.x[0] + o, LIFT.x[1] - o); pier(LIFT.x[1] + o, LIFT.x1 + 0.115);
    m.box(xm, (LIFT.h + fr + top) / 2, 0, LIFT.x1 - LIFT.x0 + 0.23, top - LIFT.h - fr, 0.2, 'core'); m.box(xm, H - 0.04, 0, LIFT.x1 - LIFT.x0 + 0.25, 0.04, 0.22, 'wallTop');      // one lintel over both doors
    [LIFT.x0, xm, LIFT.x1].forEach(function (x) { m.box(x, top / 2, -LIFT.deep / 2, 0.23, top, LIFT.deep - 0.16, 'core'); m.box(x, H - 0.04, -LIFT.deep / 2, 0.25, 0.04, LIFT.deep - 0.18, 'wallTop'); });
    m.box(xm, top / 2, -LIFT.deep, LIFT.x1 - LIFT.x0 + 0.23, top, 0.36, 'core'); m.box(xm, H - 0.04, -LIFT.deep, LIFT.x1 - LIFT.x0 + 0.25, 0.04, 0.38, 'wallTop');
    LIFT.x.forEach(function (x) {
      // a slim frame, the sill, and a plate for the number of the floor
      [-1, 1].forEach(function (s) { m.box(x + s * (LIFT.half + fr / 2), (LIFT.h + fr) / 2, 0.02, fr, LIFT.h + fr, 0.27, dark); });
      m.box(x, LIFT.h + fr / 2, 0.02, 2 * LIFT.half, fr, 0.27, dark);
      m.box(x, 0.034, 0, 2 * LIFT.half, 0.068, 0.24, 'steel');
      m.box(x, 3.62, 0.108, 0.7, 0.46, 0.02, dark); m.box(x, 3.62, 0.116, 0.64, 0.4, 0.02, 'slab');
      // The cabin: lined with metal panels on a dark skirting, a handrail on three sides. It belongs to the lamps' shape, so it
      // is evenly lit from its own ceiling, like the rooms under theirs, and not as dark as a closed box would be.
      for (k = -1; k <= 1; k++) g.box(x + k * 0.745, 1.8, zb + 0.012, 0.725, 3.36, 0.024, k ? panel : panel2);
      g.box(x, 1.8, zb + 0.004, 2 * LIFT.inner, 3.36, 0.008, seam); g.box(x, 0.09, zb + 0.02, 2 * LIFT.inner, 0.14, 0.04, dark); g.box(x, 0.98, zb + 0.09, 1.96, 0.05, 0.05, rail);
      [-0.7, 0.7].forEach(function (q) { g.box(x + q, 0.98, zb + 0.05, 0.05, 0.03, 0.08, rail); });
      [-1, 1].forEach(function (s) {
        var xs = x + s * LIFT.inner;
        for (k = 0; k < 4; k++) { z = zb + 0.05 + (k + 0.5) * 0.725; g.box(xs - s * 0.012, 1.8, z, 0.024, 3.36, 0.705, side); }
        g.box(xs - s * 0.004, 1.8, zb / 2 - 0.05, 0.008, 3.36, -zb - 0.1, seam); g.box(xs - s * 0.02, 0.09, zb / 2 - 0.05, 0.04, 0.14, -zb - 0.1, dark); g.box(xs - s * 0.09, 0.98, zb / 2 - 0.1, 0.05, 0.05, 2.3, rail);
        [-0.85, 0.85].forEach(function (q) { g.box(xs - s * 0.05, 0.98, zb / 2 - 0.1 + q, 0.08, 0.03, 0.05, rail); });
        g.box(x + s * (o + LIFT.inner) / 2, 1.8, -0.112, LIFT.inner - o - 0.01, 3.36, 0.024, side);
      });
      g.box(x, (LIFT.h + fr + LIFT.cab) / 2, -0.112, 2 * o, LIFT.cab - LIFT.h - fr, 0.024, side);
      // inside, on the right hand of whoever looks out: the plate with the display and the buttons
      var xp = x - (o + LIFT.inner) / 2;
      g.box(xp, 1.42, -0.132, 0.3, 1.32, 0.02, mix(pal.black, pal.steel, 0.2)); g.box(xp, 1.84, -0.144, 0.26, 0.3, 0.008, 'black');
      for (i = 0; i < 10; i++) g.box(xp + (i % 2 ? 0.055 : -0.055), 0.94 + Math.floor(i / 2) * 0.12, -0.146, 0.05, 0.05, 0.01, 'lamp');
      // the ceiling of the cabin and its ring of light: seen from below only, so that one can still look into the shaft from above
      g.under(x - LIFT.inner, zb, x + LIFT.inner, -0.1, LIFT.cab, 'ceil');
      var a = LIFT.inner - 0.3, z0 = zb + 0.3, z1 = -0.4, w = 0.09, y = LIFT.cab - 0.012;
      g.under(x - a, z0, x + a, z0 + w, y, 'ceilLight'); g.under(x - a, z1 - w, x + a, z1, y, 'ceilLight');
      g.under(x - a, z0 + w, x - a + w, z1 - w, y, 'ceilLight'); g.under(x + a - w, z0 + w, x + a, z1 - w, y, 'ceilLight');
    });
    // one plate with two call buttons between the doors
    m.box(xm, 1.14, 0.112, 0.2, 0.42, 0.024, dark);
    [1.24, 1.04].forEach(function (yb) { m.b.box(xm, yb, 0.128, 0.12, 0.12, 0.014, 'metal', 0, 'cz'); g.b.box(xm, yb, 0.137, 0.07, 0.07, 0.012, 'lamp', 0, 'cz'); });
    return { opaque: m.bake(pal), glow: g.bake(pal) };
  };
  /* One door leaf of brushed metal, from its closing edge at x = 0 to x = leaf, standing on the sill; front and back are alike,
     so the other leaf is the same shape turned half round. The brushing is a soft play of light in the colours of the corners. */
  B.liftLeaf = function (pal) {
    var m = new Mesh(), w = LIFT.leaf, y0 = 0.07, h = LIFT.h - y0 + 0.02, t = 0.044, nx = 14, ny = 4;
    m.box(w / 2 + 0.006, y0 + h / 2, 0, w - 0.012, h, t - 0.004, 'steel'); m.box(0.006, y0 + h / 2, 0, 0.012, h, t, 'black');
    var o = m.bake(pal), v0 = o.position.length / 3, nv = 2 * (nx + 1) * (ny + 1), ni = 2 * nx * ny * 6;
    var P = new Float32Array((v0 + nv) * 3), N = new Float32Array((v0 + nv) * 3), C = new Float32Array((v0 + nv) * 3), I = new Uint16Array(o.index.length + ni);
    P.set(o.position); N.set(o.normal); C.set(o.color); I.set(o.index);
    var a = OS.hexToRgb(pal.steel), b = OS.hexToRgb(pal.metal), c = OS.hexToRgb(pal.white || '#ffffff'), v = v0, ix = o.index.length;
    [1, -1].forEach(function (s) {
      var i, j, q, u, r, f, base = v;
      for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) {
        u = i / nx; r = j / ny;
        f = 0.5 + 0.34 * Math.cos((u * 0.95 - r * 0.5 + 0.12) * Math.PI * 2) + 0.16 * (((i * 7919) % 13) / 12 - 0.5);      // between steel and metal
        for (q = 0; q < 3; q++) { var k = a[q] + (b[q] - a[q]) * f; C[v * 3 + q] = k + (c[q] - k) * 0.16 * Math.max(0, f - 0.4); }
        P[v * 3] = 0.012 + u * (w - 0.012); P[v * 3 + 1] = y0 + r * h; P[v * 3 + 2] = s * t / 2; N[v * 3 + 2] = s; v++;
      }
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var p = base + j * (nx + 1) + i, e = p + 1, d = p + nx + 1, z = d + 1;
        if (s > 0) { I[ix++] = p; I[ix++] = e; I[ix++] = z; I[ix++] = p; I[ix++] = z; I[ix++] = d; }
        else { I[ix++] = p; I[ix++] = z; I[ix++] = e; I[ix++] = p; I[ix++] = d; I[ix++] = z; }
      }
    });
    return { position: P, normal: N, color: C, index: I, count: I.length };
  };
  /* one corner column, one metre tall: js/render.js stretches it to the ceiling, or on to the floor above */
  B.liftColumn = function (pal) { return new Mesh().box(0, 0.5, 0, LIFT.colW, 1, LIFT.colW, 'steel').bake(pal); };
})(typeof window !== 'undefined' ? window : globalThis);
