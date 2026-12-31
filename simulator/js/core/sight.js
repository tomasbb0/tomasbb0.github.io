/* Cutaway: what can be seen from where on a floor, for views through the eyes (first person).
   OS.Sight.open(plan, x, z, people)             the direction to look when walking starts: far, and with people in it (a camera yaw)
   OS.Sight.beside(plan, who, others)            where to stand to talk to somebody and see their face: { x, z, yaw, pitch, dist, off } or null
   OS.Sight.round(plan, who, others, inside, now) from where to film somebody at work, face and hands in the picture: { yaw, pitch, dist }
   OS.Sight.face(who)                            height of their eyes over the floor
   A yaw looks along (-sin, -cos), as in js/camera.js; a person with ry faces (sin, cos). Plain arithmetic on the floor's boxes,
   so it also runs in node (tools/test-sight.js). */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), Sight = (OS.Sight = {}), PI = Math.PI, EYE = 1.6, FAR = 30;

  /* everything a look can end on: the floor's boxes without glass and without what lies flat on the floor */
  function box(b) { var r = b[7] || 0; return { x: b[0], y: b[1], z: b[2], w: b[3] / 2, h: b[4] / 2, d: b[5] / 2, c: Math.cos(r), s: Math.sin(r) }; }
  function clear(b) { return String(b[8] || '').indexOf('g') >= 0; }
  function solids(plan) {
    if (plan.solids) return plan.solids;
    return (plan.solids = plan.batch.items.filter(function (b) { return !clear(b) && b[1] + b[4] / 2 > 0.3; }).map(box));
  }
  /* the ones that can matter: those that reach the height y, or those within r of a spot */
  function tall(list, y) { return list.filter(function (b) { return b.y - b.h < y && b.y + b.h > y; }); }
  function around(list, x, z, r) { return list.filter(function (b) { var m = r + Math.max(b.w, b.d) * 1.42; return Math.abs(b.x - x) < m && Math.abs(b.z - z) < m; }); }
  /* how much of the way from a to b is free, 0 to 1 */
  function free(list, ax, ay, az, bx, by, bz) {
    var best = 1, dx = bx - ax, dy = by - ay, dz = bz - az;
    for (var i = 0; i < list.length; i++) {
      var b = list[i], ox = ax - b.x, oz = az - b.z;
      var t0 = 0, t1 = best, p = [ox * b.c - oz * b.s, ay - b.y, ox * b.s + oz * b.c], v = [dx * b.c - dz * b.s, dy, dx * b.s + dz * b.c], e = [b.w, b.h, b.d], j = 0;
      for (; j < 3; j++) {
        if (Math.abs(v[j]) < 1e-9) { if (Math.abs(p[j]) > e[j]) break; continue; }
        var q0 = (-e[j] - p[j]) / v[j], q1 = (e[j] - p[j]) / v[j];
        if (q0 > q1) { var h = q0; q0 = q1; q1 = h; }
        if (q0 > t0) t0 = q0; if (q1 < t1) t1 = q1;
        if (t0 >= t1) break;
      }
      if (j === 3 && t0 < best) best = t0;
    }
    return best;
  }
  function turn(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  Sight.free = function (plan, ax, ay, az, bx, by, bz) { return free(solids(plan), ax, ay, az, bx, by, bz); };
/* the same past what hangs from the ceiling: lamps, sails and beams, without cables and thin frames. js/render.js names them when it draws them */
  Sight.hang = function (plan, items) { plan.hung = items.filter(function (b) { return !clear(b) && b[1] + b[4] / 2 > 1.9 && [b[3], b[4], b[5]].sort(function (p, q) { return q - p; })[1] > 0.1; }).map(box); };
  Sight.hung = function (plan, ax, ay, az, bx, by, bz) { return plan.hung ? free(plan.hung, ax, ay, az, bx, by, bz) : 1; };
  Sight.face = function (who) { return 1.575 + (who.pose === 'sit' ? (who.seatH || 0.46) - 0.74 : 0); };

  Sight.open = function (plan, x, z, people) {
    var all = solids(plan), list = tall(all, EYE), best = -1e9, yaw = PI, W = plan.W / 2, D = plan.D / 2;
    var near = (people || []).map(function (p) { var dx = p.x - x, dz = p.z - z, d = Math.sqrt(dx * dx + dz * dz); return { d: d, a: Math.atan2(-dx, -dz), x: p.x, z: p.z, p: p }; })
      .filter(function (p) { return p.d > 1.2 && p.d < 24; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 30);
    var low = around(all, x, z, near.length ? near[near.length - 1].d : 0);
    near = near.filter(function (p) { return free(low, x, EYE, z, p.x, Sight.face(p.p), p.z) > 0.95; });
    for (var i = 0; i < 24; i++) {
      var a = PI + i * PI / 12, dx = -Math.sin(a), dz = -Math.cos(a), out = FAR;
      if (Math.abs(dx) > 1e-6) out = Math.min(out, ((dx > 0 ? W : -W) - x) / dx);
      if (Math.abs(dz) > 1e-6) out = Math.min(out, ((dz > 0 ? D : -D) - z) / dz);
      out = Math.max(0.1, out);
      // the way straight ahead, and a little to both sides of it: a view past the edge of a wall is not an open one
      var see = Math.min(free(list, x, EYE, z, x + dx * out, EYE, z + dz * out) * out, 1.4 * out * Math.min(free(list, x, EYE, z, x - Math.sin(a + 0.3) * out, EYE, z - Math.cos(a + 0.3) * out), free(list, x, EYE, z, x - Math.sin(a - 0.3) * out, EYE, z - Math.cos(a - 0.3) * out)));
      // and nothing big close by on either side, where it would fill a part of the picture
      var wide = 0; [-0.8, -0.55, 0.55, 0.8].forEach(function (o) { wide += free(list, x, EYE, z, x - Math.sin(a + o) * 6, EYE, z - Math.cos(a + o) * 6); });
      var n = 0; near.forEach(function (p) { var off = Math.abs(turn(p.a - a)); if (off < 0.6) n += (1 - p.d / 30) * (1 - off * 0.6); });
      var score = Math.min(see, 15) + Math.min(n, 7) * 1.7 + wide * 3 - (see < 4 ? 12 : 0);
      if (score > best + 1e-6) { best = score; yaw = a; }
    }
    return turn(yaw);
  };

  /* Beside a desk rather than behind it: 40 to 80 degrees off the way they face, a step or two away, open floor under the feet that can
     be left again, nobody else on that spot, and nothing between the eyes and the face. */
  Sight.beside = function (plan, who, others) {
    var nav = plan.nav, list = around(solids(plan), who.x, who.z, 3.2), fy = Sight.face(who), G = nav.g, ok = plan.reached || (plan.reached = nav.reach(plan.lobby.x, plan.lobby.z)), best = null, bs = -1e9;
    var OFF = [55, 70, 40, 85, 25, 100, 10, 115, 130], R = [1.75, 2, 1.5, 2.3, 2.7];
    for (var r = 0; r < R.length; r++) for (var o = 0; o < OFF.length; o++) for (var s = -1; s <= 1; s += 2) {
      var a = who.ry + s * OFF[o] * PI / 180, i = nav.ci(who.x + Math.sin(a) * R[r]), j = nav.cj(who.z + Math.cos(a) * R[r]);
      if (!nav.open(i, j) || !ok[j * G.cols + i]) continue;
      var x = nav.cx(i), z = nav.cz(j), dx = who.x - x, dz = who.z - z, d = Math.sqrt(dx * dx + dz * dz);
      if (d < 1.25 || d > 3) continue;
      var off = Math.abs(turn(Math.atan2(-dx, -dz) - who.ry)) * 180 / PI, score = -Math.abs(d - 1.8) * 9 - (off > 80 ? (off - 80) * 0.5 : off < 40 ? (40 - off) * 0.15 : 0);
      // somebody else's head right in front of the face, as when a colleague sitting there is being introduced
      (others || []).forEach(function (p) {
        if (p === who) return; var ox = p.x - x, oz = p.z - z, along = (ox * dx + oz * dz) / d, side = Math.abs(ox * dz - oz * dx) / d;
        if (along > 0.3 && along < d && side < 0.42) score -= (0.42 - side) * 30;
      });
      if (score <= bs) continue;
      if ((others || []).some(function (p) { var ex = p.x - x, ez = p.z - z; return p !== who && ex * ex + ez * ez < 0.55; })) continue;
      if (free(list, x, EYE, z, who.x - dx / d * 0.16, fy - 0.1, who.z - dz / d * 0.16) < 1) continue;       // as far as the near side of the head, at the height of the mouth
      bs = score; best = { x: x, z: z, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(EYE - fy + 0.02, d), dist: d, off: off };
    }
    return best;
  };
  /* Round somebody who works with their hands: from in front or from the side, two or three steps away and a little from above, where no
     curtain, shelf, machine or colleague stands between. inside: the camera stays within the outer walls. now: where it looks from at the
     moment, for somebody who is walking: rather no swing than a slightly better picture. */
  var ROUND = [0.7, -0.7, 0.45, -0.45, 1.05, -1.05, 1.4, -1.4, 0.2, -0.2, 1.8, -1.8, 2.3, -2.3, 2.75, -2.75], AWAY = [3.3, 2.8, 2.3, 1.9], TILT = 0.3;
  Sight.round = function (plan, who, others, inside, now) {
    var list = around(solids(plan), who.x, who.z, 3.8), fy = Sight.face(who), ry = who.ry || 0, best = null, bs = -1e9;
    for (var r = 0; r < AWAY.length; r++) for (var i = 0; i < ROUND.length; i++) {
      var yaw = ry + ROUND[i], d = AWAY[r], sx = Math.sin(yaw), sz = Math.cos(yaw), x = who.x + sx * Math.cos(TILT) * d, z = who.z + sz * Math.cos(TILT) * d, y = 1.02 + Math.sin(TILT) * d;
      if (inside && (Math.abs(x) > plan.W / 2 - 0.3 || Math.abs(z) > plan.D / 2 - 0.3)) continue;
      var nx = who.x + sx * 0.2, nz = who.z + sz * 0.2, score = -i * 0.03 - r * 0.12 - (now == null ? 0 : Math.abs(turn(yaw - now)) * 0.35);
      score += 3 * free(list, x, y, z, nx, fy - 0.05, nz) + 1.6 * free(list, x, y, z, nx, fy - 0.5, nz);
      score += 0.5 * free(list, x + sz * 0.35, y, z - sx * 0.35, nx, fy - 0.3, nz) + 0.5 * free(list, x - sz * 0.35, y, z + sx * 0.35, nx, fy - 0.3, nz);      // and nothing at the edge of the picture either
      (others || []).forEach(function (p) {
        if (p === who) return; var ox = p.x - x, oz = p.z - z, along = -(ox * sx + oz * sz), side = Math.abs(ox * sz - oz * sx);
        if (along > 0.1 && along < d * 0.9 && side < 0.45) score -= (0.45 - side) * 5;
        if (along > -0.4 && along < d * 0.8 && side - 0.3 < Math.max(along, 0) * 0.4) score -= 1.6 * (1 - Math.max(along, 0) / d);      // a head right beside the camera fills half the picture
      });
      if (score > bs) { bs = score; best = { yaw: yaw, pitch: TILT, dist: d }; }
    }
    return best;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Sight;
})(typeof globalThis !== 'undefined' ? globalThis : this);
