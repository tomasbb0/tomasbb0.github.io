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
    m.box(2.5, y, z0 - 0.06, 4.24, h, 0.12, 'core'); m.box(2.5, y, z1 + 0.06, 4.24, h, 0.12, 'core');
    m.box(S.x0 - 0.06, y, zc, 0.12, h, l, 'core'); m.box(S.x1 + 0.06, y, zc, 0.12, h, l, 'core');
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

  /* ------------------------------------------------------------------ outer walls, ceilings, roof */
  /* Glass between slim posts, a solid band at the foot and one under the slab above. On the ground floor the front leaves the
     openings free: the entrance, and gates for vehicles. openings: [{ x0, x1, h }] along the south side. */
  B.facade = function (W, D, H, openings, pal) {
    var foot = 0.42, head = 0.62, hx = W / 2, hz = D / 2, m = new Mesh(), g = new Mesh(), i, x, z, gh = H - foot - head, gy = foot + gh / 2;
    var ops = (openings || []).slice().sort(function (a, b) { return a.x0 - b.x0; });
    m.box(0, (foot - 0.3) / 2, -hz, W + 0.22, foot + 0.3, 0.2, 'wallTop');
    [-hz, hz].forEach(function (zz) { m.box(0, H - head / 2, zz, W + 0.22, head, 0.2, 'core'); });
    [-hx, hx].forEach(function (xx) { m.box(xx, (foot - 0.3) / 2, 0, 0.2, foot + 0.3, D + 0.22, 'wallTop'); m.box(xx, H - head / 2, 0, 0.2, head, D + 0.22, 'core'); });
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
        m.box(q.x0 - 0.05, q.h / 2, hz, 0.1, q.h, 0.2, 'wallTop'); m.box(q.x1 + 0.05, q.h / 2, hz, 0.1, q.h, 0.2, 'wallTop');
      }
      at = q.x1;
    });
    return { opaque: m.bake(pal), glass: g.bake(pal) };
  };
  /* A ceiling with lights, seen from below only: from above it is not there, so that a floor can still be looked into.
     holes: where the staircase goes through it. */
  B.ceiling = function (W, D, H, holes, pal) {
    var m = new Mesh(), hx = W / 2 - 0.1, hz = D / 2 - 0.1, y = H - 0.012, x, z;
    function clear(x0, z0, x1, z1) { for (var i = 0; i < holes.length; i++) { var h = holes[i]; if (x0 < h[2] + 0.1 && x1 > h[0] - 0.1 && z0 < h[3] + 0.1 && z1 > h[1] - 0.1) return false; } return true; }
    B.minus([-hx, -hz, hx, hz], holes).forEach(function (r) { m.under(r[0], r[1], r[2], r[3], y, 'ceil'); });
    for (x = Math.ceil(-hx / 2.4) * 2.4; x < hx; x += 2.4) B.minus([x - 0.012, -hz, x + 0.012, hz], holes).forEach(function (r) { m.under(r[0], r[1], r[2], r[3], y - 0.004, 'ceilLine'); });
    for (z = Math.ceil(-hz / 2.4) * 2.4; z < hz; z += 2.4) B.minus([-hx, z - 0.012, hx, z + 0.012], holes).forEach(function (r) { m.under(r[0], r[1], r[2], r[3], y - 0.004, 'ceilLine'); });
    for (x = Math.ceil(-hx / 2.4) * 2.4 + 1.2; x < hx - 0.8; x += 4.8) for (z = Math.ceil(-hz / 2.4) * 2.4 + 1.2; z < hz - 0.4; z += 2.4) if (clear(x - 0.8, z - 0.2, x + 0.8, z + 0.2)) m.under(x - 0.75, z - 0.16, x + 0.75, z + 0.16, y - 0.008, 'ceilLight');
    return m.bake(pal);
  };
  /* a slab, a parapet, a plant room and a mast */
  B.roof = function (W, D, H, pal) {
    var r = new Mesh(), ry = H + 0.15, hx = W / 2, hz = D / 2;
    r.box(0, ry, 0, W + 0.5, 0.3, D + 0.5, 'core');
    [-hz, hz].forEach(function (zz) { r.box(0, ry + 0.45, zz, W + 0.5, 0.6, 0.22, 'wallTop'); });
    [-hx, hx].forEach(function (xx) { r.box(xx, ry + 0.45, 0, 0.22, 0.6, D + 0.5, 'wallTop'); });
    r.box(-W * 0.18, ry + 1.25, -D * 0.12, Math.min(9, W * 0.24), 2.2, Math.min(7, D * 0.3), 'core');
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
})(typeof window !== 'undefined' ? window : globalThis);
