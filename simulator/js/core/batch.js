/* Cutaway: box batcher. Collects boxes (and 8-sided prisms) in world space and bakes them into
   three flat typed-array meshes: opaque (lit), glow (unlit, for screens and lamps) and glass.
   Pure arrays, no three.js, so it also runs in node.

   A primitive, as props and sites emit it:
     [x, y, z, w, h, d, color, ry, flags]
       x, y, z  center of the box in the prop's local space, meters, y up, floor at y = 0
       w, h, d  size along x, y, z
       color    palette key (see OS.PALETTE_KEYS) or a '#rrggbb' literal
       ry       optional rotation about the vertical axis through the box center, radians
       flags    optional string: 'e' glow, 'g' glass, 'cy' | 'cx' | 'cz' 8-sided prism along that axis
*/
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  OS.PALETTE_KEYS = [
    'white', 'light', 'mid', 'dark', 'black',
    'wood', 'woodDark', 'metal', 'steel', 'rubber', 'fabric', 'fabric2', 'paper', 'plant', 'pot',
    'screen', 'glass', 'water', 'safety', 'hazard', 'medical', 'brand', 'brand2',
    'paint1', 'paint2', 'paint3', 'paint4', 'cont1', 'cont2', 'cont3', 'cardboard',
    'asphalt', 'grass', 'concrete', 'brick', 'roofing', 'lamp'
  ];

  function hexToRgb(hex) {
    if (typeof hex === 'number') return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  OS.hexToRgb = hexToRgb;

  function Batch() { this.items = []; }

  /* add one primitive in world space */
  Batch.prototype.box = function (x, y, z, w, h, d, color, ry, flags) {
    this.items.push([x, y, z, w, h, d, color, ry || 0, flags || '']);
    return this;
  };

  /* add a prefab's local boxes placed at (px, pz), rotated by rot about the vertical axis, lifted by py */
  Batch.prototype.add = function (boxes, px, pz, rot, py) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    py = py || 0;
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      var fl = b[8] || '';
      this.items.push([px + b[0] * c + b[2] * s, py + b[1], pz - b[0] * s + b[2] * c, b[3], b[4], b[5], b[6], (b[7] || 0) + (rot || 0), fl]);
    }
    return this;
  };

  var OCT = (function () { var a = []; for (var i = 0; i < 8; i++) { var t = (i + 0.5) / 8 * Math.PI * 2; a.push([Math.cos(t) / Math.cos(Math.PI / 8) * 0.5, Math.sin(t) / Math.cos(Math.PI / 8) * 0.5]); } return a; })();

  /* bake to typed arrays. palette: { key: '#hex' }. Returns { opaque, glow, glass }, each { position, normal, color, index, count } */
  Batch.prototype.bake = function (palette) {
    var groups = { opaque: [], glow: [], glass: [] };
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i], f = it[8];
      (f.indexOf('g') >= 0 ? groups.glass : f.indexOf('e') >= 0 ? groups.glow : groups.opaque).push(it);
    }
    var cache = {};
    function rgb(key) {
      if (cache[key]) return cache[key];
      var v = key && key.charAt && key.charAt(0) === '#' ? key : (palette && palette[key]) || '#ff00ff';
      return (cache[key] = hexToRgb(v));
    }
    function build(list) {
      var nv = 0, ni = 0, k, it, cyl;
      for (k = 0; k < list.length; k++) { cyl = list[k][8].indexOf('c') >= 0; nv += cyl ? 50 : 24; ni += cyl ? 96 : 36; }
      var P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3);
      var I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      var v = 0, ix = 0;
      function vert(x, y, z, nx, ny, nz, col, shade) {
        P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z;
        N[v * 3] = nx; N[v * 3 + 1] = ny; N[v * 3 + 2] = nz;
        C[v * 3] = col[0] * shade; C[v * 3 + 1] = col[1] * shade; C[v * 3 + 2] = col[2] * shade;
        return v++;
      }
      for (k = 0; k < list.length; k++) {
        it = list[k];
        var cx = it[0], cy = it[1], cz = it[2], w = it[3], h = it[4], d = it[5], col = rgb(it[6]), ry = it[7], fl = it[8];
        var c = Math.cos(ry), s = Math.sin(ry);
        // local (lx, ly, lz) -> world
        var tx = function (lx, lz) { return cx + lx * c + lz * s; };
        var tz = function (lx, lz) { return cz - lx * s + lz * c; };
        var nxr = function (nx, nz) { return nx * c + nz * s; };
        var nzr = function (nx, nz) { return -nx * s + nz * c; };
        var a, b2, c2, d2, j;
        if (fl.indexOf('c') >= 0) {
          // 8-sided prism. axis: y (default), x or z. Local unit coords then scaled.
          var axis = fl.indexOf('cx') >= 0 ? 'x' : fl.indexOf('cz') >= 0 ? 'z' : 'y';
          var pt = function (u, vv, t) { // u,v on the cross-section, t along the axis in [-0.5, 0.5]
            var lx, ly, lz;
            if (axis === 'y') { lx = u * w; ly = t * h; lz = vv * d; }
            else if (axis === 'x') { lx = t * w; ly = u * h; lz = vv * d; }
            else { lx = u * w; ly = vv * h; lz = t * d; }
            return [tx(lx, lz), cy + ly, tz(lx, lz)];
          };
          var nrm = function (u, vv, t) {
            var lx, ly, lz;
            if (axis === 'y') { lx = u; ly = t; lz = vv; } else if (axis === 'x') { lx = t; ly = u; lz = vv; } else { lx = u; ly = vv; lz = t; }
            var L = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
            return [nxr(lx / L, lz / L), ly / L, nzr(lx / L, lz / L)];
          };
          for (j = 0; j < 8; j++) {
            var p0 = OCT[j], p1 = OCT[(j + 1) % 8];
            var mn = nrm((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0);
            var q0 = pt(p0[0], p0[1], -0.5), q1 = pt(p1[0], p1[1], -0.5), q2 = pt(p1[0], p1[1], 0.5), q3 = pt(p0[0], p0[1], 0.5);
            var lo = axis === 'y' ? 0.86 : 1, hi = 1;
            a = vert(q0[0], q0[1], q0[2], mn[0], mn[1], mn[2], col, lo);
            b2 = vert(q1[0], q1[1], q1[2], mn[0], mn[1], mn[2], col, lo);
            c2 = vert(q2[0], q2[1], q2[2], mn[0], mn[1], mn[2], col, hi);
            d2 = vert(q3[0], q3[1], q3[2], mn[0], mn[1], mn[2], col, hi);
            if (axis !== 'y') { I[ix++] = a; I[ix++] = b2; I[ix++] = c2; I[ix++] = a; I[ix++] = c2; I[ix++] = d2; }
            else { I[ix++] = a; I[ix++] = c2; I[ix++] = b2; I[ix++] = a; I[ix++] = d2; I[ix++] = c2; }
          }
          for (var cap = -1; cap <= 1; cap += 2) {
            var cn = nrm(0, 0, cap);
            var cc = pt(0, 0, cap * 0.5);
            var center = vert(cc[0], cc[1], cc[2], cn[0], cn[1], cn[2], col, 1);
            var first = v;
            for (j = 0; j < 8; j++) { var q = pt(OCT[j][0], OCT[j][1], cap * 0.5); vert(q[0], q[1], q[2], cn[0], cn[1], cn[2], col, 1); }
            for (j = 0; j < 8; j++) {
              var i0 = first + j, i1 = first + (j + 1) % 8;
              var flip = (cap > 0) !== (axis !== 'y');
              if (flip) { I[ix++] = center; I[ix++] = i1; I[ix++] = i0; } else { I[ix++] = center; I[ix++] = i0; I[ix++] = i1; }
            }
          }
          continue;
        }
        var hx = w / 2, hy = h / 2, hz = d / 2;
        // faces: +x, -x, +y, -y, +z, -z. Side faces get a soft darkening toward the floor.
        var F = [
          [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [1, 0, 0]],
          [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-1, 0, 0]],
          [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz], [0, 1, 0]],
          [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz], [0, -1, 0]],
          [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz], [0, 0, 1]],
          [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz], [0, 0, -1]]
        ];
        for (j = 0; j < 6; j++) {
          var fc = F[j], n = fc[4];
          var wn = [nxr(n[0], n[2]), n[1], nzr(n[0], n[2])];
          var side = n[1] === 0;
          var idx = [];
          for (var q4 = 0; q4 < 4; q4++) {
            var pp = fc[q4];
            var shade = side ? (pp[1] < 0 ? 0.84 : 1) : (n[1] < 0 ? 0.7 : 1);
            idx.push(vert(tx(pp[0], pp[2]), cy + pp[1], tz(pp[0], pp[2]), wn[0], wn[1], wn[2], col, shade));
          }
          I[ix++] = idx[0]; I[ix++] = idx[1]; I[ix++] = idx[2]; I[ix++] = idx[0]; I[ix++] = idx[2]; I[ix++] = idx[3];
        }
      }
      return { position: P, normal: N, color: C, index: I, count: list.length };
    }
    return { opaque: build(groups.opaque), glow: build(groups.glow), glass: build(groups.glass) };
  };

  OS.Batch = Batch;
  OS.batch = function () { return new Batch(); };
})(typeof window !== 'undefined' ? window : globalThis);
