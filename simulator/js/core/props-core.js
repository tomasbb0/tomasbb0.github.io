/* Cutaway: registry for props (furniture, equipment, vehicles) and sites (stakeholder plots).
   A definition is a function (opts, rng) -> { boxes, foot, anchors, w, d, h } in local space.
   See docs/PROPS_SPEC.md. Works in a browser and in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  function registry() {
    var defs = {}, order = [];
    var api = {
      variants: {}, groups: {},
      define: function (name, fn, meta) {
        if (!defs[name]) order.push(name);
        defs[name] = fn;
        if (meta && meta.variants) api.variants[name] = meta.variants;
        api.groups[name] = (meta && meta.group) || 'misc';
      },
      has: function (name) { return !!defs[name]; },
      list: function (group) { return group ? order.filter(function (n) { return api.groups[n] === group; }) : order.slice(); },
      get: function (name, opts, rng) {
        var fn = defs[name];
        if (!fn) throw new Error('unknown prop or site: ' + name);
        var p = fn(opts || {}, rng || OS.rng(OS.hash(name)));
        p.name = name;
        p.boxes = p.boxes || []; p.foot = p.foot || []; p.anchors = p.anchors || [];
        if (p.w == null || p.d == null || p.h == null) {                    // a rug under a table does not make the table bigger
          var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = 0;
          p.boxes.forEach(function (b) {
            if ((b[6] === 'rug' || b[6] === 'rugO') && p.boxes.length > 1) return;
            var r = Math.max(b[3], b[5]) / 2;
            var hw = b[7] ? r : b[3] / 2, hd = b[7] ? r : b[5] / 2;
            x0 = Math.min(x0, b[0] - hw); x1 = Math.max(x1, b[0] + hw); z0 = Math.min(z0, b[2] - hd); z1 = Math.max(z1, b[2] + hd); y1 = Math.max(y1, b[1] + b[4] / 2);
          });
          if (p.w == null) p.w = Math.round((x1 - x0) * 100) / 100;
          if (p.d == null) p.d = Math.round((z1 - z0) * 100) / 100;
          if (p.h == null) p.h = Math.round(y1 * 100) / 100;
        }
        return p;
      }
    };
    return api;
  }

  OS.Props = OS.Props || registry();
  OS.Sites = OS.Sites || registry();

  /* helpers for composing sub-assemblies */
  OS.Props.kit = {
    /* move and rotate a list of boxes: rotate by ry about the vertical axis at the origin, then shift */
    xf: function (boxes, dx, dz, ry, dy) {
      var c = Math.cos(ry || 0), s = Math.sin(ry || 0), out = [];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        out.push([(dx || 0) + b[0] * c + b[2] * s, (dy || 0) + b[1], (dz || 0) - b[0] * s + b[2] * c, b[3], b[4], b[5], b[6], (b[7] || 0) + (ry || 0), b[8] || '']);
      }
      return out;
    },
    /* same transform for anchors [{t, x, z, ry, pose}] */
    xfAnchors: function (anchors, dx, dz, ry) {
      var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
      return anchors.map(function (a) { return { t: a.t, x: (dx || 0) + a.x * c + a.z * s, z: (dz || 0) - a.x * s + a.z * c, ry: (a.ry || 0) + (ry || 0), pose: a.pose }; });
    },
    /* same transform for footprints [[x, z, w, d]] (quarter turns only) */
    xfFoot: function (foot, dx, dz, ry) {
      var c = Math.cos(ry || 0), s = Math.sin(ry || 0), q = Math.abs(Math.round(Math.sin(ry || 0))) === 1;
      return foot.map(function (f) { return [(dx || 0) + f[0] * c + f[1] * s, (dz || 0) - f[0] * s + f[1] * c, q ? f[3] : f[2], q ? f[2] : f[3]]; });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
