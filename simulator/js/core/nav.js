/* Cutaway: walking on a floor. A grid of 0.5 m cells, A* with 8 neighbors, string-pulled paths,
   and circle-against-grid collision for the player. Works in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  /* grid: { cols, rows, cell, ox, oz, blocked: Uint8Array }  cell (i, j) spans x from ox + i * cell */
  function Nav(grid) {
    this.g = grid;
    var n = grid.cols * grid.rows;
    this.gScore = new Float32Array(n);
    this.came = new Int32Array(n);
    this.stamp = new Uint32Array(n);
    this.closed = new Uint32Array(n);
    this.tick = 0;
    this.heap = [];
  }
  Nav.prototype.ci = function (x) { return Math.floor((x - this.g.ox) / this.g.cell); };
  Nav.prototype.cj = function (z) { return Math.floor((z - this.g.oz) / this.g.cell); };
  Nav.prototype.cx = function (i) { return this.g.ox + (i + 0.5) * this.g.cell; };
  Nav.prototype.cz = function (j) { return this.g.oz + (j + 0.5) * this.g.cell; };
  Nav.prototype.inside = function (i, j) { return i >= 0 && j >= 0 && i < this.g.cols && j < this.g.rows; };
  Nav.prototype.open = function (i, j) { return this.inside(i, j) && !this.g.blocked[j * this.g.cols + i]; };
  Nav.prototype.openAt = function (x, z) { return this.open(this.ci(x), this.cj(z)); };

  /* nearest open cell to a point, searched in rings up to maxR cells. Returns [i, j] or null. */
  Nav.prototype.nearestOpen = function (x, z, maxR) {
    var i0 = this.ci(x), j0 = this.cj(z);
    if (this.open(i0, j0)) return [i0, j0];
    maxR = maxR || 8;
    for (var r = 1; r <= maxR; r++) {
      var best = null, bd = 1e9;
      for (var dj = -r; dj <= r; dj++) for (var di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        var i = i0 + di, j = j0 + dj;
        if (!this.open(i, j)) continue;
        var dx = this.cx(i) - x, dz = this.cz(j) - z, d = dx * dx + dz * dz;
        if (d < bd) { bd = d; best = [i, j]; }
      }
      if (best) return best;
    }
    return null;
  };

  /* true if a straight walk between two points stays on open cells */
  Nav.prototype.clear = function (x0, z0, x1, z1) {
    var dx = x1 - x0, dz = z1 - z0, len = Math.sqrt(dx * dx + dz * dz);
    var steps = Math.max(1, Math.ceil(len / (this.g.cell * 0.4)));
    for (var s = 0; s <= steps; s++) {
      var t = s / steps;
      if (!this.openAt(x0 + dx * t, z0 + dz * t)) return false;
    }
    return true;
  };

  /* A* from one point to another. Returns [[x, z], ...] including both ends (snapped to open cells), or null. */
  Nav.prototype.path = function (x0, z0, x1, z1, maxNodes) {
    var a = this.nearestOpen(x0, z0, 6), b = this.nearestOpen(x1, z1, 6);
    if (!a || !b) return null;
    var g = this.g, cols = g.cols, start = a[1] * cols + a[0], goal = b[1] * cols + b[0];
    if (start === goal) return [[x0, z0], [this.cx(b[0]), this.cz(b[1])]];
    var tick = ++this.tick, heap = this.heap; heap.length = 0;
    var gS = this.gScore, came = this.came, stamp = this.stamp, closed = this.closed;
    var gi = b[0], gj = b[1];
    function h(i, j) { var dx = Math.abs(i - gi), dz = Math.abs(j - gj); return (dx + dz) + (1.41421356 - 2) * Math.min(dx, dz); }
    function push(node, f) { heap.push([f, node]); var k = heap.length - 1; while (k > 0) { var p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; var t = heap[p]; heap[p] = heap[k]; heap[k] = t; k = p; } }
    function pop() {
      var top = heap[0], last = heap.pop();
      if (heap.length) { heap[0] = last; var k = 0; for (;;) { var l = 2 * k + 1, r = l + 1, m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; var t = heap[m]; heap[m] = heap[k]; heap[k] = t; k = m; } }
      return top[1];
    }
    gS[start] = 0; stamp[start] = tick; came[start] = -1; push(start, h(a[0], a[1]));
    var visited = 0, limit = maxNodes || 20000, found = false;
    var NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41421356], [1, -1, 1.41421356], [-1, 1, 1.41421356], [-1, -1, 1.41421356]];
    while (heap.length) {
      var cur = pop();
      if (closed[cur] === tick) continue;
      closed[cur] = tick;
      if (cur === goal) { found = true; break; }
      if (++visited > limit) break;
      var ci = cur % cols, cj = (cur - ci) / cols;
      for (var n = 0; n < 8; n++) {
        var ni = ci + NB[n][0], nj = cj + NB[n][1];
        if (!this.open(ni, nj)) continue;
        if (n >= 4 && (!this.open(ci + NB[n][0], cj) || !this.open(ci, cj + NB[n][1]))) continue; // no corner cutting
        var nn = nj * cols + ni;
        if (closed[nn] === tick) continue;
        var ng = gS[cur] + NB[n][2];
        if (stamp[nn] !== tick || ng < gS[nn]) { gS[nn] = ng; stamp[nn] = tick; came[nn] = cur; push(nn, ng + h(ni, nj)); }
      }
    }
    if (!found) return null;
    var pts = [], c = goal;
    while (c !== -1) { var i = c % cols, j = (c - i) / cols; pts.push([this.cx(i), this.cz(j)]); c = came[c]; }
    pts.reverse();
    // string pulling: drop points while the straight line stays clear
    var out = [pts[0]], k = 0;
    while (k < pts.length - 1) {
      var far = k + 1;
      for (var m = pts.length - 1; m > k + 1; m--) { if (this.clear(pts[k][0], pts[k][1], pts[m][0], pts[m][1])) { far = m; break; } }
      out.push(pts[far]); k = far;
    }
    return out;
  };

  /* flood fill from a point: returns Uint8Array marking every cell that can be reached */
  Nav.prototype.reach = function (x, z) {
    var g = this.g, seen = new Uint8Array(g.cols * g.rows);
    var s = this.nearestOpen(x, z, 10); if (!s) return seen;
    var q = [s[1] * g.cols + s[0]]; seen[q[0]] = 1;
    while (q.length) {
      var c = q.pop(), i = c % g.cols, j = (c - i) / g.cols;
      var nb = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]];
      for (var n = 0; n < 4; n++) { var a = nb[n][0], b = nb[n][1]; if (this.open(a, b)) { var k = b * g.cols + a; if (!seen[k]) { seen[k] = 1; q.push(k); } } }
    }
    return seen;
  };

  /* the distance from (x, z) to the nearest blocked cell; r when there is none closer than that */
  Nav.prototype.room = function (x, z, r) {
    var g = this.g, i0 = this.ci(x - r), i1 = this.ci(x + r), j0 = this.cj(z - r), j1 = this.cj(z + r), near = r * r;
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      if (this.open(i, j)) continue;
      var dx = x - OS.clamp(x, g.ox + i * g.cell, g.ox + (i + 1) * g.cell), dz = z - OS.clamp(z, g.oz + j * g.cell, g.oz + (j + 1) * g.cell);
      near = Math.min(near, dx * dx + dz * dz);
    }
    return near < r * r ? Math.sqrt(near) : r;
  };

  /* move a circle of radius r from (x, z) by (dx, dz), sliding along blocked cells. Somebody who already stands closer to something than r
     (landed beside a desk) can walk as well, as long as that does not bring them any closer. Returns [x, z]. */
  Nav.prototype.slide = function (x, z, dx, dz, r) {
    var self = this, now = self.room(x, z, r);
    function hit(px, pz) {
      var d = self.room(px, pz, r); if (d < r && !(d > now || (now > 0 && d > now - 1e-9))) return true;
      now = Math.max(now, d); return false;
    }
    var steps = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dz * dz) / (r * 0.5)));
    var sx = dx / steps, sz = dz / steps;
    for (var s = 0; s < steps; s++) {
      if (!hit(x + sx, z + sz)) { x += sx; z += sz; }
      else if (!hit(x + sx, z)) { x += sx; }
      else if (!hit(x, z + sz)) { z += sz; }
      else break;
    }
    return [x, z];
  };

  OS.Nav = Nav;
})(typeof window !== 'undefined' ? window : globalThis);
