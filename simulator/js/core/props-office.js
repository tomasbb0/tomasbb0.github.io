/* Cutaway: prop kit A. Offices, customer halls, care, labs and shops (Catalog A in docs/PROPS_SPEC.md).
   Every prop is a function (opts, rng) -> { boxes, foot, anchors } in local space: centered on the origin,
   +z is the front (the side of the person using it), the floor is y = 0. Flat-colored boxes and 8-sided
   prisms in palette keys only; each company fills the keys with its own woods, textiles and accents (OS.MOODS).
   Walkers mostly see the furniture from behind, so everything that stands free has a finished back.
   Works in a browser and in node. */
(function (root) {
  'use strict';
  var OS = root.OS;
  var P = OS.Props, K = P.kit;
  var PI = Math.PI, H = PI / 2;

  /* ------------------------------------------------------------------ builder */
  function Kit() { this.b = []; }
  /* a box that stands on height y0 (so nothing floats or sinks by accident) */
  Kit.prototype.s = function (x, y0, z, w, h, d, c, ry, fl) { this.b.push([x, y0 + h / 2, z, w, h, d, c, ry || 0, fl || '']); return this; };
  /* a sub-assembly, turned by ry about the origin, then moved */
  Kit.prototype.add = function (boxes, dx, dz, ry, dy) { var t = K.xf(boxes, dx, dz, ry, dy); for (var i = 0; i < t.length; i++) this.b.push(t[i]); return this; };
  function kit() { return new Kit(); }
  function A(t, x, z, ry, pose) { return { t: t, x: x, z: z, ry: ry, pose: pose }; }
  function out(k, foot, anchors, size) {
    var r = { boxes: k.b, foot: foot || [], anchors: anchors || [] };
    if (size) { r.w = size[0]; r.d = size[1]; if (size[2] != null) r.h = size[2]; }
    return r;
  }
  function num(v, def, lo, hi) { v = typeof v === 'number' && isFinite(v) ? v : def; return v < lo ? lo : v > hi ? hi : v; }

  /* ------------------------------------------------------------------ parts. All face +z, origin on the floor. */
  var SPINES = ['sofa', 'seat2', 'cushion', 'woodDark', 'felt', 'brand', 'paper', 'sofa2', 'brand2', 'seat'];
  var GOODS = ['sofa2', 'cushion', 'paper', 'cardboard', 'medical', 'seat', 'brand2', 'brand', 'felt', 'white', 'woodDark'];
  var PACKS = ['white', 'paper', 'medical', 'light', 'hazard', 'brand2', 'white', 'fabric', 'safety', 'paper'];
  var MUGS = ['white', 'brand2', 'cushion', 'sofa', 'white', 'brand'];
  var LEAVES = ['leaf', 'leaf2', 'leaf3', 'leaf4'];
  var SEATS = ['seat', 'seat', 'seat2'];

  /* task chair, a light shell on one foot: 5 boxes, 7 with arms */
  function swivel(col, arms, tall) {
    var k = kit();
    k.s(0, 0, 0, 0.5, 0.03, 0.5, 'leg', 0, 'cy');
    k.s(0, 0.03, 0, 0.055, 0.36, 0.055, 'leg');
    k.s(0, 0.39, 0.01, 0.48, 0.07, 0.46, col);
    k.s(0, 0.47, -0.215, 0.46, tall ? 0.68 : 0.46, 0.05, col);
    k.s(0, 0.42, -0.25, 0.1, 0.3, 0.03, 'leg');
    if (arms) { k.s(-0.26, 0.5, 0.0, 0.04, 0.17, 0.28, 'leg'); k.s(0.26, 0.5, 0.0, 0.04, 0.17, 0.28, 'leg'); }
    return k.b;
  }
  /* the chair at tables and for guests, one shell on a thin foot: 4 boxes */
  function shell(col, foot) {
    var k = kit();
    k.s(0, 0, 0, 0.4, 0.025, 0.4, foot || 'leg', 0, 'cy');
    k.s(0, 0.025, 0, 0.03, 0.375, 0.03, foot || 'leg');
    k.s(0, 0.4, 0.01, 0.46, 0.06, 0.45, col);
    k.s(0, 0.46, -0.2, 0.45, 0.36, 0.045, col);
    return k.b;
  }
  /* round stool: 3 boxes */
  function stoolBoxes(col) {
    var k = kit();
    k.s(0, 0, 0, 0.34, 0.025, 0.34, 'leg', 0, 'cy');
    k.s(0, 0.025, 0, 0.045, 0.475, 0.045, 'leg');
    k.s(0, 0.5, 0, 0.37, 0.06, 0.37, col, 0, 'cy');
    return k.b;
  }
  /* a flat screen: light back and glowing face. ry turns it about its own center. */
  function screen(k, x, z, y0, w, h, ry, back) {
    var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
    k.s(x, y0, z, w, h, 0.026, back || 'light', ry);
    k.s(x + s * 0.0145, y0 + 0.012, z + c * 0.0145, w - 0.024, h - 0.024, 0.01, 'screen', ry, 'e');
  }
  /* a screen on a neck, standing on y0; foot adds its own base plate */
  function monitor(k, x, z, y0, w, h, ry, foot, back) {
    var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
    screen(k, x, z, y0 + 0.12, w, h, ry, back);
    k.s(x - s * 0.03, y0, z - c * 0.03, 0.05, 0.2, 0.03, 'metal', ry);
    if (foot) k.s(x - s * 0.02, y0, z - c * 0.02, 0.24, 0.01, 0.16, 'metal', ry);
  }
  function laptop(k, x, z, y0, ry) {
    var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
    k.s(x, y0, z, 0.32, 0.012, 0.22, 'metal', ry);
    k.s(x - s * 0.105, y0 + 0.008, z - c * 0.105, 0.32, 0.2, 0.01, 'metal', ry);
    k.s(x - s * 0.098, y0 + 0.02, z - c * 0.098, 0.3, 0.18, 0.006, 'screen', ry, 'e');
  }
  function keyboard(k, x, z, y0, ry) { k.s(x, y0, z, 0.34, 0.012, 0.12, 'light', ry); }
  function mug(k, rng, x, z, y0) { k.s(x, y0, z, 0.08, 0.09, 0.08, rng.pick(MUGS), 0, 'cy'); }
  /* a small plant in a pot: 2 or 3 boxes */
  function sprig(k, rng, x, z, y0, s) {
    s = s || 1; var c = rng.pick(LEAVES);
    k.s(x, y0, z, 0.13 * s, 0.11 * s, 0.13 * s, 'planter', 0, 'cy');
    k.s(x, y0 + 0.1 * s, z, 0.2 * s, 0.17 * s, 0.2 * s, c, rng.range(0, H));
    if (s > 1.1) k.s(x + 0.02, y0 + 0.25 * s, z - 0.01, 0.13 * s, 0.1 * s, 0.13 * s, c, rng.range(0, H));
  }
  /* a trough with a low hedge in it, for the edge of a bench or the top of a cabinet. h: how high the leaves stand above y0 */
  function trough(k, rng, x, y0, z, w, d, h, pot) {
    var c = rng.pick(['leaf', 'leaf2', 'leaf']), n = Math.max(1, Math.round(w / 0.55)), i;
    k.s(x, y0, z, w, 0.12, d, pot || 'planter');
    k.s(x, y0 + 0.1, z, w - 0.05, h * 0.55, d + 0.03, c);
    for (i = 0; i < n; i++) k.s(x + ((i + 0.5) / n - 0.5) * (w - 0.1) + rng.range(-0.05, 0.05), y0 + 0.1 + h * 0.4, z + rng.range(-0.02, 0.02), rng.range(0.2, 0.34), h * rng.range(0.4, 0.62), d * 0.9, i % 2 ? c : 'leaf2', rng.range(-0.3, 0.3));
  }
  /* n blocks side by side from x0 to x1 standing on y0: books, binders, products. Heights and depths vary. */
  function row(k, rng, x0, x1, y0, zc, depth, hmax, n, colors, gap, last, sgn) {
    var span = x1 - x0, x = x0, i, w, h, d, c, prev = last || '';
    gap = gap == null ? 0.015 : gap;
    for (i = 0; i < n; i++) {
      w = (span - gap * (n - 1)) / n;
      if (n > 1) { w *= i % 2 ? 1 + 0.3 * (rng() - 0.5) : 1; }
      if (x + w > x1 || i === n - 1) w = Math.max(0.03, x1 - x - (i === n - 1 ? rng() * 0.12 * span / n : 0));
      h = hmax * (0.62 + 0.38 * rng()); d = depth * (0.72 + 0.28 * rng());
      c = rng.pick(colors); if (c === prev) c = colors[(colors.indexOf(c) + 1) % colors.length]; prev = c;
      k.s(x + w / 2, y0, zc + (sgn || 1) * (depth - d) / 2, w, h, d, c);
      x += w + gap;
      if (x >= x1 - 0.03) break;
    }
    return prev;
  }
  /* the two legs of a desk that goes up and down: a column and a foot on each side */
  function lift(k, hx, top, d) {
    for (var sx = -1; sx <= 1; sx += 2) { k.s(sx * hx, 0.02, 0, 0.07, top - 0.02, 0.06, 'leg'); k.s(sx * hx, 0, 0, 0.06, 0.025, d, 'leg'); }
  }

  /* ================================================================== office: desks */
  P.define('desk', function (o, rng) {
    var k = kit(), n = Math.round(num(o.monitors, 1, 1, 3)), T = 0.74, r;
    k.s(0, 0.71, 0, 1.6, 0.03, 0.8, 'top');
    lift(k, 0.68, 0.71, 0.66);
    if (rng.chance(0.3)) trough(k, rng, 0, T, -0.33, 1.5, 0.12, 0.26);         // green or a felt screen along the back edge
    else k.s(0, 0.56, -0.383, 1.52, 0.5, 0.032, 'felt');
    if (n === 1) monitor(k, 0, -0.17, T, 0.72, 0.36, 0, true);
    else if (n === 2) { monitor(k, -0.3, -0.16, T, 0.56, 0.34, 0.16); monitor(k, 0.3, -0.16, T, 0.56, 0.34, -0.16); }
    else monitor(k, 0, -0.18, T, 1.12, 0.4, 0, true);
    keyboard(k, -0.03, 0.14, T);
    k.s(0.24, T, 0.15, 0.06, 0.02, 0.1, 'light');
    if (o.papers) {
      k.s(-0.54, T, 0.12, 0.21, 0.012, 0.3, 'paper', rng.range(-0.3, 0.3));
      k.s(-0.52, T + 0.012, 0.13, 0.15, 0.014, 0.21, rng.pick(['cushion', 'sofa', 'brand']), rng.range(-0.4, 0.4));      // a notebook
    }
    if (o.laptop) laptop(k, 0.54, 0.12, T, -0.35);
    r = rng();
    if (r < 0.5) mug(k, rng, o.laptop ? -0.7 : 0.62, 0.28, T);
    if (r > 0.42 && r < 0.72 && n < 3) sprig(k, rng, 0.68, -0.16, T);
    if (r > 0.72) { k.s(-0.7, T, -0.2, 0.09, 0.012, 0.09, 'leg', 0, 'cy'); k.s(-0.7, T, -0.2, 0.014, 0.4, 0.014, 'leg'); k.s(-0.58, T + 0.395, -0.18, 0.28, 0.014, 0.04, 'leg', -0.2); k.s(-0.56, T + 0.386, -0.18, 0.22, 0.008, 0.03, 'led', -0.2, 'e'); }      // a slim lamp
    k.add(swivel(rng.pick(SEATS)), 0, 0.62, PI + rng.range(-0.15, 0.15));
    return out(k, [[0, 0, 1.6, 0.8]], [A('staff', 0, 0.62, PI, 'sit')]);
  }, { group: 'office', variants: [{ monitors: 2 }, { monitors: 3, laptop: true }, { monitors: 1, papers: true, laptop: true }] });

  P.define('deskCall', function (o, rng) {
    var k = kit(), T = 0.74;
    k.s(0, 0.71, 0, 1.3, 0.03, 0.75, 'top');
    lift(k, 0.56, 0.71, 0.62);
    k.s(0, 0.5, -0.355, 1.3, 0.66, 0.04, 'felt');                              // soft screens: back and two sides
    k.s(-0.632, 0.5, -0.13, 0.036, 0.66, 0.45, 'felt'); k.s(0.632, 0.5, -0.13, 0.036, 0.66, 0.45, 'felt');
    monitor(k, -0.06, -0.15, T, 0.66, 0.34, 0.05, false);
    keyboard(k, -0.1, 0.15, T);
    k.s(0.42, T, -0.05, 0.11, 0.012, 0.11, 'leg', 0, 'cy');                    // headset on its stand
    k.s(0.42, T, -0.05, 0.018, 0.25, 0.018, 'leg');
    k.s(0.42, T + 0.235, -0.05, 0.19, 0.025, 0.045, 'white');
    k.s(0.335, T + 0.13, -0.05, 0.035, 0.11, 0.07, 'white'); k.s(0.505, T + 0.13, -0.05, 0.035, 0.11, 0.07, 'white');
    k.s(0, 1.158, -0.355, 1.3, 0.016, 0.044, rng.chance(0.5) ? 'led2' : 'led', 0, 'e');      // a lit edge: free or on a call
    if (rng.chance(0.4)) mug(k, rng, 0.42, 0.22, T);
    k.add(swivel(rng.pick(SEATS)), 0, 0.6, PI + rng.range(-0.15, 0.15));
    return out(k, [[0, 0, 1.3, 0.75]], [A('staff', 0, 0.6, PI, 'sit')]);
  }, { group: 'office' });

  P.define('deskTrading', function (o, rng) {
    var k = kit(), T = 0.75, sx;
    k.s(0, 0.71, 0, 1.8, 0.04, 0.85, 'top');
    k.s(0, 0.02, -0.32, 1.5, 0.66, 0.12, 'slat');                              // cable spine behind slats
    k.s(-0.82, 0, 0.02, 0.07, 0.71, 0.6, 'leg'); k.s(0.82, 0, 0.02, 0.07, 0.71, 0.6, 'leg');
    for (sx = -1; sx <= 1; sx += 2) screen(k, sx * 0.41, -0.2, T + 0.1, 0.8, 0.36, -sx * 0.16, 'frame');
    screen(k, 0, -0.24, T + 0.49, 1.24, 0.34, 0, 'frame');
    k.s(0, T, -0.27, 0.1, 0.78, 0.04, 'frame'); k.s(0, T, -0.24, 0.5, 0.012, 0.2, 'frame');      // one mast carries all three
    keyboard(k, -0.12, 0.17, T);
    k.s(0.5, T, 0.14, 0.32, 0.03, 0.22, 'frame');                              // dealer board with lit keys
    k.s(0.5, T + 0.026, 0.14, 0.26, 0.01, 0.16, 'led2', 0, 'e');
    k.s(0, T + 0.835, -0.24, 1.24, 0.014, 0.03, rng.chance(0.5) ? 'led2' : 'led', 0, 'e');
    k.add(swivel(rng.pick(SEATS)), 0, 0.65, PI + rng.range(-0.15, 0.15));
    return out(k, [[0, 0, 1.8, 0.85]], [A('staff', 0, 0.65, PI, 'sit')]);
  }, { group: 'office' });

  P.define('deskExec', function (o, rng) {
    var k = kit(), T = 0.76, g = rng.pick(['sofa', 'cushion', 'seat']);
    k.s(0, 0.72, 0, 2.1, 0.04, 1.0, 'woodDark');
    k.s(-0.86, 0, 0, 0.06, 0.72, 0.8, 'leg'); k.s(0.86, 0, 0, 0.06, 0.72, 0.8, 'leg');
    k.s(0, 0.2, -0.3, 1.66, 0.5, 0.03, 'slat');                                // slats toward the guests
    k.s(-0.05, T, 0.16, 0.76, 0.01, 0.46, 'leg');                              // leather pad
    k.s(-0.16, T + 0.01, 0.16, 0.21, 0.01, 0.3, 'paper', rng.range(-0.2, 0.2));
    k.s(0.8, 0, 0.7, 0.5, 0.6, 0.4, 'cab'); k.s(0.8, 0.6, 0.7, 0.52, 0.025, 0.42, 'wood');      // side cabinet on the staff side
    k.s(0.8, 0.625, 0.72, 0.3, 0.05, 0.22, 'cushion', 0.1);
    monitor(k, 0.42, -0.08, T, 0.76, 0.38, -0.3, true);
    keyboard(k, 0.3, 0.2, T, -0.3);
    k.s(-0.86, T, -0.28, 0.16, 0.014, 0.16, 'frame', 0, 'cy');                 // an arc of light
    k.s(-0.86, T, -0.28, 0.018, 0.5, 0.018, 'frame'); k.s(-0.64, T + 0.49, -0.24, 0.46, 0.02, 0.06, 'frame', -0.18); k.s(-0.62, T + 0.478, -0.24, 0.38, 0.012, 0.045, 'led', -0.18, 'e');
    sprig(k, rng, -0.5, -0.32, T, 1.2);
    k.add(swivel('sofa', true, true), 0, 0.78, PI + rng.range(-0.1, 0.1));
    k.add(shell(g), -0.5, -0.95, rng.range(-0.12, 0.12));
    k.add(shell(g), 0.5, -0.95, rng.range(-0.12, 0.12));
    return out(k, [[0, 0, 2.1, 1.0], [0.8, 0.7, 0.5, 0.4]],
      [A('staff', 0, 0.78, PI, 'sit'), A('visitor', -0.5, -0.95, 0, 'sit'), A('visitor', 0.5, -0.95, 0, 'sit')]);
  }, { group: 'office' });

  P.define('deskStanding', function (o, rng) {
    var k = kit(), T = 1.05;
    k.s(0, 1.02, 0, 1.5, 0.03, 0.75, 'wood');
    lift(k, 0.6, 1.02, 0.66);
    k.s(0, 0.86, -0.36, 1.4, 0.44, 0.03, 'felt');
    monitor(k, -0.12, -0.18, T, 0.74, 0.36, 0, true);
    keyboard(k, -0.16, 0.16, T);
    k.s(0.12, T, 0.17, 0.06, 0.02, 0.1, 'light');
    laptop(k, 0.5, 0.04, T, -0.3);
    if (rng.chance(0.6)) mug(k, rng, -0.62, 0.24, T);
    k.s(0, 0, 0.62, 0.8, 0.02, 0.5, 'rubber');                                 // standing mat instead of a chair
    return out(k, [[0, 0, 1.5, 0.75]], [A('staff', 0, 0.6, PI, 'stand')]);
  }, { group: 'office' });

  /* ================================================================== office: tables */
  P.define('tableMeeting', function (o, rng) {
    var seats = Math.round(num(o.seats, 6, 2, 16)); if (seats % 2) seats++;
    var n = seats / 2, L = n * 0.75 + 0.5, k = kit(), board = seats >= 12, anchors = [], i, x, T = 0.74;
    var c1 = board ? 'sofa' : rng.pick(['seat', 'sofa', 'seat']), c2 = board ? 'sofa' : rng.chance(0.5) ? 'seat2' : c1;
    k.s(0, 0, 0, 2.75, 0.02, L + 1.3, seats <= 6 ? 'rugO' : 'rug', Math.PI / 2);      // (turned by itself: tools/test-entrance.js reads boxes as if they were never turned)
    k.s(0, 0.7, 0, L, 0.04, 1.2, board ? 'woodDark' : 'wood');
    k.s(-(L / 2 - 0.55), 0, 0, 0.46, 0.7, 0.46, 'slat', 0, 'cy'); k.s(L / 2 - 0.55, 0, 0, 0.46, 0.7, 0.46, 'slat', 0, 'cy');      // two fluted drums carry the top
    if (board) {
      k.s(0, 0, 0, 0.46, 0.7, 0.46, 'slat', 0, 'cy');
      k.s(0, T, 0, L - 1.3, 0.01, 0.16, 'frame'); k.s(0, T + 0.004, 0, L - 1.36, 0.012, 0.03, 'led', 0, 'e');      // an inlay with a line of light
      trough(k, rng, 0, T, 0, 0.8, 0.16, 0.16);
    } else {
      k.s(0, T, 0, 0.5, 0.012, 0.12, 'frame');                                 // sockets under a lid, and a loudspeaker
      k.s(L > 2.2 ? 0.55 : 0, T, L > 2.2 ? 0 : 0.26, 0.17, 0.04, 0.17, 'felt', 0, 'cy');
      if (seats <= 8) {                                                        // someone left a laptop and two cups
        laptop(k, -(n - 1) / 2 * 0.75, 0.32, T, rng.range(-0.15, 0.15));
        mug(k, rng, (n - 1) / 2 * 0.75 - 0.24, -0.34, T); mug(k, rng, (n - 1) / 2 * 0.75 + 0.22, 0.3, T);
        sprig(k, rng, L > 2.2 ? -0.5 : -0.42, 0, T, 1.1);
      }
    }
    for (i = 0; i < n; i++) {
      x = (i - (n - 1) / 2) * 0.75;
      k.add(shell(i % 2 ? c1 : c2), x, -0.88, rng.range(-0.12, 0.12));
      k.add(shell(i % 2 ? c2 : c1), x, 0.88, PI + rng.range(-0.12, 0.12));
      anchors.push(A('seat', x, -0.88, 0, 'sit'), A('seat', x, 0.88, PI, 'sit'));
      if (!board && seats <= 10 && i > 0 && rng.chance(0.45)) k.s(x + 0.04, T, (i % 2 ? 1 : -1) * 0.36, 0.21, 0.01, 0.3, 'paper', rng.range(-0.3, 0.3));
    }
    return out(k, [[0, 0, L, 1.2]], anchors);
  }, { group: 'office', variants: [{ seats: 4 }, { seats: 8 }, { seats: 10 }, { seats: 12 }] });

  P.define('tableRound', function (o, rng) {
    var k = kit(), T = 0.74, i, a, c = rng.pick([['seat', 'seat2'], ['sofa', 'seat'], ['cushion', 'seat2']]), anchors = [];
    k.s(0, 0, 0, 2.7, 0.02, 2.7, 'rugO');
    k.s(0, 0.705, 0, 1.24, 0.035, 1.24, 'wood', PI / 8, 'cy');
    k.s(0, 0, 0, 0.42, 0.705, 0.42, 'slat', 0, 'cy');
    for (i = 0; i < 4; i++) {
      a = i * H;                                                               // chair i stands on the side the angle points to and faces the center
      k.add(shell(c[i % 2]), Math.sin(a) * 0.86, Math.cos(a) * 0.86, a + PI + rng.range(-0.12, 0.12));
      anchors.push(A('seat', Math.sin(a) * 0.86, Math.cos(a) * 0.86, a + PI, 'sit'));
    }
    mug(k, rng, 0.22, 0.3, T); mug(k, rng, -0.3, -0.18, T);
    if (rng.chance(0.6)) sprig(k, rng, 0.04, -0.04, T, 1.25); else k.s(0.05, T, -0.05, 0.24, 0.05, 0.24, 'white', 0, 'cy');
    return out(k, [[0, 0, 1.2, 1.2]], anchors);
  }, { group: 'office' });

  /* a high table to work around, with a glowing model of what is being made in the middle */
  P.define('tableStudio', function (o, rng) {
    var k = kit(), T = 0.92, i, sw = ['brand', 'cushion', 'brand2', 'sofa'], anchors = [], c = rng.pick(['seat', 'cushion']);
    var spots = [[-0.85, 1], [0.85, -1], [0.85, 1], [-0.85, -1], [0, 1], [0, -1]];
    k.s(0, 0.87, 0, 2.6, 0.05, 1.2, 'wood');
    k.s(-1.0, 0, 0, 0.09, 0.87, 0.9, 'leg'); k.s(1.0, 0, 0, 0.09, 0.87, 0.9, 'leg');
    k.s(0, 0.3, 0, 1.92, 0.03, 0.5, 'wood');                                   // a shelf with rolls and boxes
    k.s(-0.35, 0.33, 0.04, 1.0, 0.1, 0.1, 'paper', 0, 'cx'); k.s(0.5, 0.33, -0.04, 0.46, 0.22, 0.32, 'cab');
    k.s(0, T, 0, 0.86, 0.02, 0.62, 'frame');                                   // the model: a dark plate, towers of light
    k.s(0, T + 0.02, 0, 0.78, 0.004, 0.54, 'holo', 0, 'g');
    k.s(-0.2, T + 0.02, -0.06, 0.16, 0.34, 0.16, 'holo', 0, 'g'); k.s(0.06, T + 0.02, 0.08, 0.2, 0.2, 0.16, 'holo', 0, 'g'); k.s(0.24, T + 0.02, -0.1, 0.13, 0.46, 0.13, 'holo', 0, 'g');
    k.s(-0.2, T + 0.02, -0.06, 0.09, 0.25, 0.09, 'holo', 0, 'e'); k.s(0.06, T + 0.02, 0.08, 0.12, 0.12, 0.09, 'holo', 0, 'e'); k.s(0.24, T + 0.02, -0.1, 0.06, 0.36, 0.06, 'holo', 0, 'e');
    k.s(-0.82, T, 0.1, 0.42, 0.01, 0.3, 'paper', rng.range(-0.3, 0.3));
    k.s(-0.92, T, -0.3, 0.5, 0.07, 0.07, 'paper', 0.5, 'cx');                  // a roll of drawings
    for (i = 0; i < 3; i++) k.s(0.72 + i * 0.14, T, 0.36, 0.11, 0.012, 0.17, sw[(i + rng.int(0, 3)) % 4], 0.12 * i - 0.1);   // material swatches
    laptop(k, 0.95, -0.2, T, -0.4);
    mug(k, rng, -0.5, 0.42, T);
    for (i = 0; i < 6; i++) {
      k.add(stoolBoxes(c), spots[i][0], spots[i][1] * 0.88, 0);
      anchors.push(A('staff', spots[i][0], spots[i][1] * 0.88, spots[i][1] > 0 ? PI : 0, 'sit'));
    }
    return out(k, [[0, 0, 2.6, 1.2]], anchors);
  }, { group: 'office' });

  /* ================================================================== office: seating */
  P.define('chair', function (o, rng) {
    var k = kit(); k.add(shell(rng.pick(SEATS)), 0, 0, 0);
    return out(k, [], [A('seat', 0, 0, 0, 'sit')]);
  }, { group: 'office' });

  P.define('stool', function (o, rng) {
    var k = kit(); k.add(stoolBoxes(rng.pick(['seat', 'cushion', 'wood'])), 0, 0, 0);
    return out(k, [], [A('seat', 0, 0, 0, 'sit')]);
  }, { group: 'office' });

  /* a low tub chair */
  P.define('armchair', function (o, rng) {
    var k = kit(), c = rng.pick([['cushion', 'sofa2'], ['sofa2', 'sofa'], ['seat', 'seat2'], ['sofa', 'cushion']]);
    k.s(0, 0.06, -0.32, 0.85, 0.6, 0.2, c[0]);
    k.s(-0.345, 0.06, 0.09, 0.16, 0.52, 0.62, c[0]); k.s(0.345, 0.06, 0.09, 0.16, 0.52, 0.62, c[0]);
    k.s(0, 0.03, 0.105, 0.53, 0.41, 0.64, c[0]);
    k.s(0.03, 0.44, -0.15, 0.36, 0.26, 0.1, c[1], rng.range(-0.2, 0.2));       // a loose cushion
    return out(k, [[0, 0, 0.85, 0.85]], [A('seat', 0, 0.1, 0, 'sit')]);
  }, { group: 'office' });

  /* sofa body shared with displaySofa. w along x, 0.85 deep, n seat cushions with a dark gap between them */
  function sofaBody(k, w, d, n, body, cushion) {
    var zb = -d / 2 + 0.115, zs = 0.115, ds = d - 0.23, cw = (w - 0.32 - 0.02 * (n - 1)) / n, i;
    k.s(0, 0, 0, w - 0.3, 0.1, d - 0.24, 'leg');
    k.s(0, 0.1, zb, w, 0.58, 0.23, body);
    k.s(-(w / 2 - 0.08), 0.1, zs, 0.16, 0.42, ds, body); k.s(w / 2 - 0.08, 0.1, zs, 0.16, 0.42, ds, body);
    for (i = 0; i < n; i++) k.s(-(w / 2 - 0.16) + cw / 2 + i * (cw + 0.02), 0.1, zs, cw, 0.34, ds, cushion);
  }
  P.define('sofa', function (o, rng) {
    var k = kit(), c = rng.pick([['sofa', 'cushion', 'sofa2'], ['sofa', 'sofa2', 'cushion'], ['sofa2', 'sofa', 'cushion']]);
    sofaBody(k, 1.9, 0.85, 2, c[0], c[0]);
    k.s(-0.6, 0.44, -0.13, 0.36, 0.3, 0.11, c[1], 0.25);
    if (rng.chance(0.7)) k.s(0.58, 0.44, -0.12, 0.32, 0.27, 0.11, c[2], -0.3);
    return out(k, [[0, 0, 1.9, 0.85]], [A('seat', -0.4, 0.12, 0, 'sit'), A('seat', 0.4, 0.12, 0, 'sit')]);
  }, { group: 'office' });

  /* a wooden bench with three pads and a soft back */
  P.define('waitingBench', function (o, rng) {
    var k = kit(), i, col = rng.pick(['seat', 'seat', 'sofa']);
    k.s(-0.66, 0, 0, 0.06, 0.29, 0.46, 'leg'); k.s(0.66, 0, 0, 0.06, 0.29, 0.46, 'leg');
    k.s(0, 0.29, 0, 1.8, 0.07, 0.54, 'wood');
    if (o.plain) k.s(0, 0.36, 0.03, 1.74, 0.09, 0.44, col); else for (i = -1; i <= 1; i++) k.s(i * 0.6, 0.36, 0.03, 0.56, 0.09, 0.44, i && !o.plain ? col : 'seat2');
    k.s(0, 0.36, -0.235, 1.78, 0.44, 0.06, col);
    /* Three seats. The fourth anchor repeats the middle seat as type 'staff': layout.js seats a visitor who found no
       other place with anywhere(person, 'waitingBench'), which only takes a staff anchor. Benches placed for waiting
       areas pool their 'seat' anchors only, so the two never collide. */
    return out(k, [[0, 0, 1.8, 0.55]], [A('seat', -0.6, 0.03, 0, 'sit'), A('seat', 0.6, 0.03, 0, 'sit'), A('seat', 0, 0.03, 0, 'sit'), A('staff', 0, 0.03, 0, 'sit')]);
  }, { group: 'office' });

  P.define('beanbag', function (o, rng) {
    var k = kit(), col = rng.pick(['sofa', 'cushion', 'seat', 'rug2', 'sofa2']), r = rng.range(0, H / 2);
    k.s(0, 0, 0.04, 0.9, 0.26, 0.9, col, r, 'cy');                              // a low sack and a slumped back
    k.s(0, 0.18, -0.25, 0.68, 0.42, 0.44, col, r * 0.3, 'cy');
    return out(k, [[0, 0, 0.8, 0.8]], [A('seat', 0, 0.1, 0, 'sit')]);
  }, { group: 'office' });

  /* two round side tables: a fluted drum and a higher one that reaches over it */
  P.define('coffeeTable', function (o, rng) {
    var k = kit();
    k.s(-0.15, 0, 0, 0.5, 0.33, 0.5, 'slat', 0, 'cy');
    k.s(-0.15, 0.33, 0, 0.58, 0.03, 0.58, 'wood', PI / 8, 'cy');
    k.s(0.27, 0, 0.04, 0.24, 0.02, 0.24, 'leg', 0, 'cy'); k.s(0.27, 0.02, 0.04, 0.03, 0.42, 0.03, 'leg');
    k.s(0.27, 0.44, 0.04, 0.38, 0.025, 0.38, 'stone', 0, 'cy');
    k.s(-0.22, 0.36, 0.04, 0.2, 0.03, 0.27, rng.pick(['brand', 'cushion', 'sofa']), rng.range(-0.4, 0.4));      // a book
    if (rng.chance(0.6)) sprig(k, rng, 0.27, 0.03, 0.465, 1); else mug(k, rng, 0.27, 0.03, 0.465);
    return out(k, [[0, 0, 0.9, 0.5]], []);
  }, { group: 'office' });

  /* round or pill-shaped: the material rounds the corners (js/render.js) */
  P.define('rug', function (o, rng) {
    var w = num(o.w, 2.6, 0.8, 12), d = num(o.d, 1.8, 0.8, 12), k = kit();
    k.s(0, 0, 0, w, 0.02, d, rng.chance(0.65) ? 'rugO' : 'rug');
    return out(k, [], []);
  }, { group: 'office', variants: [{ w: 4, d: 3 }, { w: 1.6, d: 1.2 }] });

  /* ================================================================== office: storage */
  /* open shelves in a thin dark frame, light under the top board, a slatted back and often something green on top */
  P.define('bookshelf', function (o, rng) {
    var k = kit(), y = [0.08, 0.56, 1.03, 1.5], i, last = '', g = rng.int(1, 3);
    k.s(0, 0, -0.16, 0.98, 1.99, 0.03, 'slat');
    k.s(-0.485, 0, 0.005, 0.03, 1.99, 0.33, 'frame'); k.s(0.485, 0, 0.005, 0.03, 1.99, 0.33, 'frame');
    for (i = 0; i < 4; i++) k.s(0, y[i] - 0.03, 0.005, 0.94, 0.03, 0.3, 'wood');
    k.s(0, 1.96, 0, 1.0, 0.03, 0.35, 'wood');
    k.s(0, 1.94, 0.1, 0.92, 0.02, 0.03, 'led', 0, 'e');
    for (i = 0; i < 4; i++) {
      if (i === g) { sprig(k, rng, i % 2 ? 0.28 : -0.28, 0.02, y[i], 1.35); last = row(k, rng, i % 2 ? -0.44 : -0.06, i % 2 ? 0.06 : 0.44, y[i], 0.03, 0.22, 0.32, 1, SPINES, 0.012, last); }
      else last = row(k, rng, -0.44, 0.44, y[i], 0.03, 0.24, 0.37, 2, SPINES, 0.03, last);
    }
    if (rng.chance(0.55)) trough(k, rng, 0, 1.99, 0, 0.9, 0.2, 0.28);
    return out(k, [[0, 0, 1.0, 0.35]], [], [1.0, 0.35, 2.0]);
  }, { group: 'office' });

  /* a cabinet to stand at, green on top: several of them in a line make a planted room divider */
  P.define('filingCabinet', function (o, rng) {
    var k = kit(), i, a = rng.int(0, 2);
    k.s(0, 0, -0.01, 0.44, 0.06, 0.5, 'frame');
    k.s(0, 0.06, -0.01, 0.5, 0.96, 0.56, 'slat');
    for (i = 0; i < 3; i++) k.s(0, 0.08 + i * 0.315, 0.275, 0.47, 0.3, 0.02, i === a ? 'lock2' : 'cab');
    k.s(0, 1.02, 0, 0.5, 0.03, 0.6, 'wood');
    trough(k, rng, 0, 1.05, -0.06, 0.46, 0.26, 0.32);
    return out(k, [[0, 0, 0.5, 0.6]], [], [0.5, 0.6, 1.3]);
  }, { group: 'office' });

  /* lockers as a wall of colour, slatted behind */
  P.define('locker', function (o, rng) {
    var k = kit(), i, x, c = rng.pick([['lock1', 'lock2', 'lock1'], ['lock1', 'lock1', 'lock3'], ['lock2', 'lock1', 'lock3'], ['lock3', 'lock1', 'lock2']]);
    k.s(0, 0, 0, 0.88, 0.06, 0.42, 'frame');
    k.s(0, 0.06, -0.01, 0.9, 1.72, 0.47, 'slat');
    k.s(0, 1.78, 0, 0.9, 0.025, 0.5, 'wood');
    for (i = 0; i < 3; i++) {
      x = (i - 1) * 0.298;
      k.s(x, 0.08, 0.23, 0.285, 1.68, 0.025, c[i]);
      k.s(x + 0.09, 1.0, 0.244, 0.035, 0.1, 0.012, 'led', 0, 'e');             // a lit lock
    }
    if (rng.chance(0.3)) trough(k, rng, 0, 1.805, 0, 0.8, 0.24, 0.26);
    return out(k, [[0, 0, 0.9, 0.5]], [], [0.9, 0.5, 1.8]);
  }, { group: 'office' });

  /* a cupboard with closed doors: few boxes, for the shelves that stand on every floor of a very big building */
  var CUPBOARD = { office: ['slat', 'lock1', 'lock2'], wood: ['slat', 'wood', 'woodDark'], medical: ['white', 'cab', 'lock2'], cold: ['cab', 'white', 'lock2'] };
  P.define('cupboard', function (o) {
    var k = kit(), w = o.w || 1.2, d = o.d || 0.4, h = o.h || 1.95, t = CUPBOARD[o.tone] || CUPBOARD.office, one = w < 0.9, n = o.doors || 0, i;
    k.s(0, 0, -0.01, w, h, d - 0.02, t[0]);
    if (n) { for (i = 0; i < n; i++) k.s((i + 0.5) * w / n - w / 2, 0.08, d / 2 - 0.01, w / n - 0.02, h - 0.12, 0.02, o.accent && i % 3 === o.accent - 1 ? t[2] : i % 4 === 3 ? 'lock3' : t[1]); return out(k, [[0, 0, w, d]], []); }      // a row of them as one
    if (one) k.s(0, 0.08, d / 2 - 0.01, w - 0.03, h - 0.12, 0.02, t[1]);
    else { k.s(-w / 4, 0.08, d / 2 - 0.01, w / 2 - 0.02, h - 0.12, 0.02, t[1]); k.s(w / 4, 0.08, d / 2 - 0.01, w / 2 - 0.02, h - 0.12, 0.02, t[2]); }
    k.s(one ? w / 2 - 0.08 : 0, h * 0.4, d / 2 + 0.005, 0.05, 0.4, 0.02, 'frame');
    if (o.tone === 'cold') k.s(-0.12, h - 0.28, d / 2 + 0.005, 0.26, 0.09, 0.02, 'led2', 0, 'e');      // temperature read-out
    return out(k, [[0, 0, w, d]], []);
  }, { group: 'office', variants: [{ tone: 'office' }, { tone: 'wood', w: 1 }, { tone: 'medical' }, { tone: 'cold', w: 0.8, d: 0.7 }] });

  /* a low sideboard on thin legs with a plant, books and a small globe of light */
  P.define('credenza', function (o, rng) {
    var k = kit(), s = rng.chance(0.5) ? 1 : -1;
    k.s(-0.72, 0, 0, 0.04, 0.16, 0.36, 'leg'); k.s(0.72, 0, 0, 0.04, 0.16, 0.36, 'leg');
    k.s(0, 0.16, 0, 1.8, 0.48, 0.42, 'slat');
    k.s(0, 0.64, 0, 1.82, 0.025, 0.45, 'wood');
    trough(k, rng, -0.52 * s, 0.665, 0, 0.62, 0.2, 0.34);
    k.s(0.62 * s, 0.665, 0, 0.12, 0.02, 0.12, 'frame', 0, 'cy'); k.s(0.62 * s, 0.68, 0, 0.24, 0.23, 0.24, 'lamp', 0, 'cye');
    k.s(0.2 * s, 0.665, 0.02, 0.3, 0.05, 0.22, 'sofa', 0.1); k.s(0.2 * s, 0.715, 0.02, 0.25, 0.04, 0.19, 'cushion', -0.1);      // books lying flat
    return out(k, [[0, 0, 1.8, 0.45]], []);
  }, { group: 'office' });

  /* what is on its way through the house: archive boxes, or the delivery robot at its dock with a parcel */
  P.define('fileBoxes', function (o, rng) {
    var k = kit(), spots = [[-0.175, 0, 0, 0], [0.175, 0, 0, 0], [-0.17, 0.28, 0.01, 0.06], [0.05, 0.56, 0, 0.22]], i, s, sx;
    if (rng.chance(0.5)) {
      k.s(0, 0, -0.03, 0.66, 0.025, 0.42, 'frame'); k.s(0, 0.02, 0.2, 0.5, 0.012, 0.03, 'led2', 0, 'e');      // dock on the floor
      k.s(0, 0.08, 0, 0.46, 0.36, 0.42, 'white'); k.s(0, 0.44, 0, 0.44, 0.05, 0.4, 'cab');
      k.s(0, 0.24, 0.205, 0.34, 0.14, 0.02, 'frame'); k.s(-0.08, 0.28, 0.217, 0.05, 0.06, 0.01, 'led2', 0, 'e'); k.s(0.08, 0.28, 0.217, 0.05, 0.06, 0.01, 'led2', 0, 'e');      // its eyes
      for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.235, 0, 0, 0.05, 0.2, 0.2, 'rubber', 0, 'cx');
      k.s(0, 0.49, 0, 0.3, 0.17, 0.26, 'cardboard', rng.range(-0.15, 0.15));
      k.s(0.19, 0.49, -0.17, 0.012, 0.42, 0.012, 'leg'); k.s(0.19, 0.9, -0.17, 0.04, 0.04, 0.04, 'brand2', 0, 'e');
      return out(k, [[0, 0, 0.7, 0.5]], []);
    }
    for (i = 0; i < 4; i++) {
      s = spots[i];
      k.s(s[0], s[1], s[2], 0.33, 0.24, 0.42, i % 3 === 2 ? 'felt' : 'cab', s[3]);
      k.s(s[0], s[1] + 0.24, s[2], 0.35, 0.04, 0.44, i % 2 ? 'lock2' : 'wood', s[3]);
      if (i < 2) k.s(s[0], s[1] + 0.09, s[2] + 0.211, 0.14, 0.08, 0.012, 'paper');      // labels on the two bottom boxes
    }
    return out(k, [[0, 0, 0.7, 0.5]], []);
  }, { group: 'office' });

  P.define('safe', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.62, 0.06, 0.62, 'black');
    k.s(0, 0.06, -0.01, 0.7, 0.9, 0.68, 'frame');
    k.s(0, 0.11, 0.33, 0.6, 0.8, 0.03, 'steel');
    k.s(-0.1, 0.5, 0.355, 0.22, 0.22, 0.04, 'brand3', 0, 'cz');                // dial and lever in brass or the accent of the house
    k.s(0.16, 0.44, 0.36, 0.05, 0.24, 0.04, 'brand3');
    k.s(-0.1, 0.78, 0.35, 0.22, 0.05, 0.012, 'led2', 0, 'e');
    k.s(0, 0.96, 0, 0.72, 0.025, 0.7, 'wood');
    return out(k, [[0, 0, 0.7, 0.7]], []);
  }, { group: 'office' });

  /* ================================================================== office: boards and screens */
  /* a board in a planter: the panel spans y0 to y1 and is 0.04 thick, slats behind, its front face at z = 0.02. Seen from behind
     it is a low hedge before a warm wooden wall. */
  function boardStand(k, rng, w, y0, y1, panel, fl) {
    var hx = w / 2 - 0.03;
    k.s(0, 0, -0.01, w - 0.06, 0.3, 0.28, 'planter');
    k.s(0, 0.24, -0.075, w - 0.14, 0.26, 0.15, 'leaf'); k.s(rng.range(-0.55, -0.2), 0.3, -0.07, 0.34, rng.range(0.28, 0.4), 0.17, 'leaf2', 0.1); k.s(rng.range(0.25, 0.6), 0.3, -0.08, 0.28, rng.range(0.24, 0.36), 0.16, 'leaf', -0.1);
    k.s(-hx, 0.28, 0.02, 0.035, y1 - 0.28, 0.05, 'frame'); k.s(hx, 0.28, 0.02, 0.035, y1 - 0.28, 0.05, 'frame');
    k.s(0, y0, -0.002, w - 0.08, y1 - y0, 0.03, 'slat');
    k.s(0, y0, 0.018, w - 0.08, y1 - y0, 0.012, panel, 0, fl);
    k.s(0, y1, 0, w, 0.03, 0.06, 'frame');
  }
  /* something flat on the front of a board: centered at height y, w wide and h high */
  function mark(k, x, y, w, h, c, fl) { k.s(x, y - h / 2, 0.026, w, h, 0.012, c, 0, fl || ''); }

  /* a wide display, or a white glass board with drawings on it */
  P.define('whiteboard', function (o, rng) {
    var k = kit(), i;
    if (rng.chance(0.6)) { boardStand(k, rng, 1.8, 0.78, 1.86, 'screen', 'e'); return out(k, [[0, 0, 1.8, 0.3]], [], [1.8, 0.5]); }
    boardStand(k, rng, 1.8, 0.78, 1.86, 'white');
    for (i = 0; i < 3; i++) mark(k, -0.8 + rng.range(0.22, 0.32), 1.7 - i * 0.1, rng.range(0.34, 0.6), 0.026, 'dark');      // lines of writing
    mark(k, 0.22, 1.6, 0.3, 0.18, 'brand'); mark(k, 0.62, 1.2, 0.3, 0.18, 'cushion'); mark(k, 0.22, 1.2, 0.3, 0.18, 'brand2');      // a small diagram
    mark(k, 0.22, 1.4, 0.016, 0.22, 'dark'); mark(k, 0.42, 1.2, 0.12, 0.016, 'dark');
    mark(k, -0.62, 1.05, 0.15, 0.15, 'lock2'); mark(k, -0.42, 1.08, 0.15, 0.15, 'cushion');      // notes
    return out(k, [[0, 0, 1.8, 0.3]], [], [1.8, 0.5]);
  }, { group: 'office' });

  /* the board of a team: cards of light on a see-through display */
  P.define('kanbanBoard', function (o, rng) {
    var k = kit(), notes = ['cushion', 'brand', 'led2', 'brand2', 'led', 'sofa2'], c, r, n, total = 0;
    k.s(0, 0, 0, 1.76, 0.34, 0.28, 'slat'); k.s(0, 0.34, 0, 1.8, 0.03, 0.3, 'wood');      // a low chest carries it
    k.s(-0.88, 0.37, 0, 0.035, 1.53, 0.05, 'frame'); k.s(0.88, 0.37, 0, 0.035, 1.53, 0.05, 'frame'); k.s(0, 1.9, 0, 1.8, 0.035, 0.05, 'frame');
    k.s(0, 0.6, 0, 1.72, 1.28, 0.02, 'screen', 0, 'g');
    for (c = 0; c < 4; c++) mark(k, -0.645 + c * 0.43, 1.79, 0.32, 0.03, 'paper', 'e');      // column headers
    for (c = 0; c < 4; c++) {
      n = c === 0 ? 4 : c === 3 ? rng.int(2, 3) : rng.int(1, 3);
      for (r = 0; r < n && total < 11; r++, total++) k.s(-0.645 + c * 0.43, 1.53 - r * 0.23, 0, 0.34, 0.18, 0.034, notes[(c * 2 + r + rng.int(0, 1)) % notes.length], 0, 'e');
    }
    return out(k, [[0, 0, 1.8, 0.3]], [], [1.8, 0.5]);
  }, { group: 'office' });

  /* a felt wall with samples and prints */
  P.define('pinBoard', function (o, rng) {
    var k = kit(), kinds = [[0.4, 0.3, 'paper'], [0.21, 0.3, 'paper'], [0.34, 0.24, 'sofa'], [0.18, 0.18, 'brand'], [0.24, 0.32, 'white'], [0.18, 0.18, 'cushion'], [0.4, 0.3, 'paper'], [0.2, 0.26, 'brand2'], [0.32, 0.24, 'lock2']];
    var c, r, t, i = rng.int(0, 8);
    boardStand(k, rng, 2.0, 0.72, 1.86, 'felt');
    for (c = 0; c < 4; c++) for (r = 0; r < 2; r++) {
      if (rng.chance(0.12)) continue;
      t = kinds[i++ % kinds.length];
      mark(k, -0.72 + c * 0.48 + rng.range(-0.03, 0.03), 1.56 - r * 0.5 + rng.range(-0.04, 0.04), t[0], t[1], t[2]);
    }
    return out(k, [[0, 0, 2.0, 0.3]], [], [2.0, 0.5]);
  }, { group: 'office' });

  /* a blocky map: land rectangles [x, y, w, h] in a field about 4.2 wide and 1.3 high, centered */
  var LAND = [[-1.55, 0.36, 0.9, 0.3], [-1.3, 0.1, 0.5, 0.26], [-1.05, -0.33, 0.3, 0.6], [-0.2, 0.34, 0.34, 0.2], [0.1, 0.4, 0.5, 0.3], [0.2, -0.18, 0.42, 0.56], [1.1, 0.3, 1.1, 0.46], [1.62, -0.36, 0.4, 0.22]];
  var SPOTS = [[-1.5, 0.4], [-1.02, -0.2], [0.14, 0.42], [0.26, -0.3], [1.3, 0.36], [0.85, 0.2], [1.66, -0.34]];
  /* the display of a meeting room over a slatted sideboard */
  P.define('roomScreen', function (o) {
    var k = kit(), w = o.w || 2.4;
    k.s(0, 0, 0.015, w, 0.56, 0.31, 'wood');
    k.s(0, 0.04, -0.172, w, 2.08, 0.03, 'slat'); k.s(0, 2.12, -0.172, w, 0.025, 0.036, 'led', 0, 'e');      // a wall of slats with light on top: it has no back side
    k.s(0, 0.8, -0.15, 2.14, 1.26, 0.012, 'led', 0, 'e'); k.s(0, 0.84, -0.13, 2.06, 1.18, 0.03, 'frame'); k.s(0, 0.86, -0.112, 2.02, 1.14, 0.012, 'screen', 0, 'e');
    k.s(0, 0.57, 0, 0.9, 0.06, 0.1, 'frame');                                  // sound bar with a camera
    return out(k, [[0, 0, w, 0.38]], []);
  }, { group: 'office' });
  /* live numbers as large as the wall */
  P.define('screenWall', function (o, rng) {
    var w = num(o.w, 4, 2, 12), n = Math.max(1, Math.round(w / 1.6)), tw = w / n, k = kit(), i, j, s, cy = 1.36;
    function lit(x, y, bw, bh, c) { k.s(x, y - bh / 2, 0.016, bw, bh, 0.012, c, 0, 'e'); }
    k.s(0, 0, -0.02, w, 0.42, 0.26, 'slat'); k.s(0, 0.42, -0.02, w, 0.03, 0.3, 'wood');      // plinth with a line of light over it
    k.s(0, 0.5, 0.0, w - 0.1, 0.02, 0.03, 'led', 0, 'e');
    k.s(0, 0.45, -0.055, w, 1.73, 0.11, 'frame');                              // back: slats and a green wall under a line of light, whoever walks behind it sees that
    k.s(-w * 0.19, 0.52, -0.122, w * 0.62 - 0.12, 1.56, 0.024, 'slat'); k.s(w * 0.31, 0.52, -0.122, w * 0.38 - 0.08, 1.56, 0.024, 'leaf3'); k.s(0, 2.1, -0.118, w - 0.1, 0.03, 0.016, 'led', 0, 'e');
    if (o.map) {
      k.s(0, 0.56, 0.005, w - 0.06, 1.58, 0.02, 'shade', 0, 'e');
      s = Math.min(1, (w - 0.5) / 4.3);
      for (i = 0; i < LAND.length; i++) lit(LAND[i][0] * s, cy + LAND[i][1] * 1.0, LAND[i][2] * s, LAND[i][3], 'leaf3');
      for (i = 0; i < SPOTS.length; i++) lit(SPOTS[i][0] * s, cy + SPOTS[i][1], 0.09, 0.09, i % 3 === 0 ? 'brand2' : 'led');
      for (j = -1; j <= 1; j += 2) if (w >= 6.5) k.s(j * (w / 2 - 0.62), 0.62, 0.012, 1.1, 1.46, 0.02, 'screen', 0, 'e');      // numbers left and right of the map
    } else for (i = 0; i < n; i++) k.s(-w / 2 + tw * (i + 0.5), 0.56, 0.005, tw - 0.025, 1.58, 0.02, 'screen', 0, 'e');
    return out(k, [[0, 0, w, 0.3]], [], [w, 0.3, 2.2]);
  }, { group: 'office', variants: [{ w: 3 }, { w: 6, map: true }, { w: 8, map: true }] });

  P.define('tickerBoard', function (o, rng) {
    var k = kit(), i, x, up;
    k.s(-1.42, 0, 0, 0.06, 2.05, 0.06, 'leg'); k.s(1.42, 0, 0, 0.06, 2.05, 0.06, 'leg');
    k.s(-1.42, 0, 0, 0.14, 0.03, 0.44, 'leg'); k.s(1.42, 0, 0, 0.14, 0.03, 0.44, 'leg');
    k.s(0, 2.03, 0, 3.0, 0.36, 0.1, 'frame');
    k.s(0, 2.04, 0.046, 2.94, 0.02, 0.02, 'led', 0, 'e');
    for (i = 0; i < 6; i++) {                                                  // six quotes: a name block and an up or down block
      x = -1.32 + i * 0.48; up = rng.chance(0.6);
      k.s(x + 0.1, 2.11, 0.046, 0.26, 0.2, 0.02, 'paper', 0, 'e');
      k.s(x + 0.31, up ? 2.21 : 2.11, 0.046, 0.1, 0.1, 0.02, up ? 'led2' : 'hazard', 0, 'e');
    }
    k.s(0, 2.2, -0.046, 2.8, 0.03, 0.02, 'led2', 0, 'e');                      // the back shows one line of light
    return out(k, [[-1.42, 0, 0.14, 0.14], [1.42, 0, 0.14, 0.14]], [], [3.0, 0.44, 2.39]);
  }, { group: 'office' });

  /* ================================================================== office: plants and light */
  /* Four plants about a meter high and four small trees. A box cannot lean, so every kind has its own outline: a round bush,
     upright blades, a fountain of fronds, a small ball on a stem. */
  function potFor(k, rng, w, h, sq) {
    var c = rng.pick(['planter', 'planter', 'planter2']);
    if (sq) k.s(0, 0, 0, w, h, w, c); else k.s(0, 0, 0, w * 1.06, h, w * 1.06, c, 0, 'cy');
    k.s(0, h - 0.01, 0, w * 0.8, 0.025, w * 0.8, 'soil', 0, sq ? '' : 'cy');
  }
  P.define('plant', function (o, rng) {
    var k = kit(), r = rng.range(0, H), t = o.kind || rng.int(1, 4), i, a, h;
    if (t === 1) {                                                             // a round bush
      potFor(k, rng, 0.38, 0.36);
      k.s(0, 0.34, 0, 0.56, 0.36, 0.56, 'leaf', r); k.s(0.05, 0.58, -0.03, 0.44, 0.32, 0.44, 'leaf2', r + 0.6); k.s(-0.04, 0.82, 0.02, 0.26, 0.2, 0.26, 'leaf', r + 1.1);
    } else if (t === 2) {                                                      // upright blades
      potFor(k, rng, 0.36, 0.4, true);
      for (i = 0; i < 5; i++) { a = r + i * 1.26; h = 0.44 + 0.34 * rng(); k.s(Math.sin(a) * 0.1, 0.38, Math.cos(a) * 0.1, 0.1, h, 0.045, i % 3 === 2 ? 'leaf4' : 'leaf3', a); }
    } else if (t === 3) {                                                      // a fountain of fronds
      potFor(k, rng, 0.34, 0.44);
      k.s(0, 0.44, 0, 0.16, 0.34, 0.16, 'leaf2', r);
      for (i = 0; i < 4; i++) k.s(0, 0.62 + i * 0.085, 0, 0.86 - i * 0.12, 0.05, 0.15, i % 2 ? 'leaf' : 'leaf2', r + i * 0.8);
    } else {                                                                   // a ball on a stem
      potFor(k, rng, 0.36, 0.34);
      k.s(0, 0.34, 0, 0.035, 0.42, 0.035, 'woodDark');
      k.s(0, 0.68, 0, 0.42, 0.42, 0.42, 'leaf4', r); k.s(0, 0.72, 0, 0.44, 0.34, 0.44, 'leaf4', r + H / 2);
    }
    return out(k, [[0, 0, 0.45, 0.45]], [], [0.45, 0.45]);
  }, { group: 'office', variants: [{ kind: 1 }, { kind: 2 }, { kind: 3 }, { kind: 4 }] });

  P.define('plantTall', function (o, rng) {
    var k = kit(), r = rng.range(0, H), t = o.kind || rng.int(1, 4), i, a;
    potFor(k, rng, 0.44, t === 2 ? 0.5 : 0.42, t % 2 === 0);
    if (t === 1) {                                                             // an olive: thin stem, airy grey-green crown
      k.s(0, 0.42, 0, 0.05, 0.74, 0.05, 'woodDark');
      k.s(0, 1.12, 0, 0.62, 0.32, 0.62, 'leaf4', r); k.s(0.1, 1.38, -0.06, 0.5, 0.3, 0.5, 'leaf4', r + 0.7); k.s(-0.1, 1.62, 0.05, 0.36, 0.26, 0.36, 'leaf4', r + 0.3); k.s(0.17, 0.92, 0.1, 0.26, 0.16, 0.22, 'leaf4', r + 0.4);
    } else if (t === 2) {                                                      // a palm: fronds in three layers over a bundle of stems
      k.s(0, 0.5, 0, 0.09, 1.3, 0.09, 'leaf3', r);
      for (i = 0; i < 5; i++) k.s(0, 1.04 + i * 0.16, 0, 1.18 - i * 0.15, 0.05, 0.19, i % 2 ? 'leaf' : 'leaf3', r + i * 1.25);
    } else if (t === 3) {                                                      // a fig: big leaves in clumps up the stem
      k.s(0, 0.42, 0, 0.05, 1.1, 0.05, 'woodDark');
      for (i = 0; i < 4; i++) { a = r + i * 1.9; k.s(Math.sin(a) * 0.1, 0.78 + i * 0.3, Math.cos(a) * 0.1, 0.5 - i * 0.04, 0.24, 0.42 - i * 0.03, i % 2 ? 'leaf' : 'leaf2', a); }
    } else {                                                                   // bamboo: slim canes, flat tufts
      for (i = 0; i < 3; i++) { a = r + i * 2.1; k.s(Math.sin(a) * 0.12, 0.42, Math.cos(a) * 0.12, 0.035, 1.36 + 0.1 * i, 0.035, 'leaf2', a); }
      for (i = 0; i < 4; i++) { a = r + i * 2.1; k.s(Math.sin(a) * 0.14, 0.86 + i * 0.27, Math.cos(a) * 0.14, 0.54, 0.13, 0.26, i % 2 ? 'leaf2' : 'leaf', a); }
    }
    return out(k, [[0, 0, 0.5, 0.5]], [], [0.7, 0.7]);
  }, { group: 'office', variants: [{ kind: 1 }, { kind: 2 }, { kind: 3 }, { kind: 4 }] });

  /* a globe on a thin stem, or an arc that holds one over the seats */
  P.define('lamp', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.32, 0.03, 0.32, 'stone', 0, 'cy');
    k.s(0, 0.03, 0, 0.025, 1.36, 0.025, 'frame');
    k.s(0, 1.38, 0, 0.32, 0.32, 0.32, 'lamp', 0, 'cye'); k.s(0, 1.43, 0, 0.4, 0.22, 0.4, 'lamp', PI / 8, 'cye');
    return out(k, [[0, 0, 0.35, 0.35]], []);
  }, { group: 'office' });

  /* a light screen between two places: felt, slats, or a frame with climbing plants */
  P.define('partition', function (o, rng) {
    var k = kit(), t = rng.int(0, 2);
    k.s(-0.7, 0, 0, 0.05, 0.03, 0.4, 'leg'); k.s(0.7, 0, 0, 0.05, 0.03, 0.4, 'leg');
    k.s(-0.78, 0.03, 0, 0.03, 1.2, 0.04, 'frame'); k.s(0.78, 0.03, 0, 0.03, 1.2, 0.04, 'frame'); k.s(0, 1.22, 0, 1.6, 0.03, 0.05, 'frame');
    if (t < 2) k.s(0, 0.12, 0, 1.52, 1.1, 0.04, t ? 'slat' : 'felt');
    else { k.s(0, 0.03, 0, 1.52, 0.3, 0.1, 'planter'); k.s(0, 0.3, 0, 1.46, 0.5, 0.09, 'leaf'); k.s(-0.3, 0.72, 0, 0.7, 0.36, 0.08, 'leaf2'); k.s(0.42, 0.7, 0, 0.44, 0.46, 0.085, 'leaf'); }
    return out(k, [[0, 0, 1.6, 0.1]], []);
  }, { group: 'office' });

  P.define('bin', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.28, 0.4, 0.28, 'cab', 0, 'cy');
    k.s(0, 0.4, 0, 0.29, 0.03, 0.29, rng.pick(['lock1', 'leaf', 'cushion']), 0, 'cy');
    return out(k, [[0, 0, 0.3, 0.3]], []);
  }, { group: 'office' });

  /* ================================================================== office: shared equipment */
  P.define('printer', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.7, 0.62, 0.58, 'slat');                                     // paper lives behind slats
    k.s(0, 0.62, 0, 0.7, 0.025, 0.6, 'wood');
    k.s(0, 0.645, -0.03, 0.62, 0.36, 0.48, 'cab');
    k.s(0, 0.74, 0.205, 0.5, 0.1, 0.02, 'frame'); k.s(-0.04, 0.75, 0.24, 0.32, 0.012, 0.2, 'paper');      // the slot where prints come out
    k.s(0, 1.005, -0.03, 0.62, 0.02, 0.48, 'frame');
    k.s(0.17, 0.89, 0.212, 0.2, 0.09, 0.012, 'screen', 0, 'e'); k.s(-0.14, 0.93, 0.212, 0.28, 0.016, 0.012, 'led2', 0, 'e');
    return out(k, [[0, 0, 0.7, 0.6]], [A('seat', 0, 0.75, PI, 'stand')]);
  }, { group: 'office' });

  /* a water bar: tap in a lit niche, carafe on top */
  P.define('waterCooler', function (o, rng) {
    var k = kit();
    k.s(0, 0, -0.01, 0.38, 0.86, 0.36, 'slat');
    k.s(0, 0.86, 0, 0.4, 0.03, 0.4, 'stone');
    k.s(0, 0.89, -0.12, 0.38, 0.42, 0.14, 'cab'); k.s(0, 1.0, -0.045, 0.28, 0.24, 0.012, 'led2', 0, 'e');
    k.s(0, 1.12, 0, 0.03, 0.03, 0.14, 'metal'); k.s(0, 1.06, 0.06, 0.03, 0.08, 0.03, 'metal');
    k.s(0, 0.89, 0.06, 0.08, 0.12, 0.08, 'water', 0, 'cyg');
    return out(k, [[0, 0, 0.4, 0.4]], []);
  }, { group: 'office' });

  /* the coffee bar: slatted front, stone top, a line of light under its edge */
  P.define('kitchenCounter', function (o, rng) {
    var k = kit(), T = 0.9;
    k.s(0, 0, -0.03, 2.3, 0.08, 0.5, 'frame');
    k.s(0, 0.08, -0.03, 2.36, 0.77, 0.56, 'slat');
    k.s(0, 0.85, 0, 2.4, 0.05, 0.65, 'stone');
    k.s(0, 0.82, 0.265, 2.32, 0.025, 0.03, 'led', 0, 'e');
    k.s(0, T, -0.31, 2.4, 0.46, 0.03, 'lock1');                                // back panel with a shelf: cups, greens
    k.s(0, T + 0.46, -0.24, 2.4, 0.03, 0.18, 'wood');
    trough(k, rng, 0.62, T + 0.49, -0.24, 0.8, 0.14, 0.24);
    k.s(-0.75, T + 0.49, -0.24, 0.5, 0.08, 0.09, 'white'); k.s(-0.28, T + 0.49, -0.24, 0.12, 0.17, 0.12, 'cushion', 0, 'cy');
    k.s(-0.75, T, 0.04, 0.46, 0.012, 0.32, 'steel'); k.s(-0.75, T, -0.18, 0.025, 0.26, 0.025, 'frame'); k.s(-0.75, T + 0.24, -0.1, 0.025, 0.025, 0.17, 'frame');      // sink and tap
    k.s(0.25, T, -0.08, 0.52, 0.34, 0.36, 'steel'); k.s(0.25, T + 0.34, -0.08, 0.54, 0.03, 0.38, 'frame');      // coffee machine with two spouts
    k.s(0.25, T + 0.06, 0.105, 0.42, 0.16, 0.012, 'frame'); k.s(0.25, T + 0.25, 0.105, 0.42, 0.05, 0.012, 'led', 0, 'e');
    k.s(0.16, T, 0.17, 0.07, 0.07, 0.07, 'white', 0, 'cy'); k.s(0.34, T, 0.17, 0.07, 0.07, 0.07, 'white', 0, 'cy');
    k.s(0.72, T, -0.08, 0.16, 0.2, 0.16, 'glass', 0, 'cyg'); k.s(0.72, T, -0.08, 0.13, 0.13, 0.13, 'woodDark', 0, 'cy');      // beans in a jar
    k.s(1.0, T, 0.02, 0.28, 0.06, 0.28, 'white', 0, 'cy'); k.s(0.98, T + 0.05, 0.02, 0.17, 0.07, 0.17, rng.pick(['cushion', 'leaf2', 'lamp']), 0.4);      // fruit
    return out(k, [[0, 0, 2.4, 0.65]], [A('seat', -0.7, 0.75, PI, 'stand'), A('seat', 0.25, 0.75, PI, 'stand')]);
  }, { group: 'office' });

  P.define('fridge', function (o, rng) {
    var k = kit();
    k.s(0, 0, -0.02, 0.7, 1.87, 0.64, 'slat');
    k.s(0, 0.06, 0.305, 0.67, 1.12, 0.03, 'lock1'); k.s(0, 1.2, 0.305, 0.67, 0.64, 0.03, 'lock1');
    k.s(-0.29, 0.62, 0.325, 0.025, 0.5, 0.025, 'frame'); k.s(-0.29, 1.26, 0.325, 0.025, 0.36, 0.025, 'frame');
    k.s(0.16, 1.5, 0.323, 0.2, 0.14, 0.012, 'screen', 0, 'e');
    return out(k, [[0, 0, 0.7, 0.7]], []);
  }, { group: 'office' });

  /* an open market: lit shelves behind glass, no coins */
  P.define('vendingMachine', function (o, rng) {
    var k = kit(), r, c, cols = ['cushion', 'lock2', 'leaf2', 'brand2', 'paper', 'brand', 'sofa2'];
    k.s(0, 0, -0.02, 0.95, 1.87, 0.72, 'frame');
    k.s(0, 0.2, 0.345, 0.86, 1.5, 0.012, 'shade'); k.s(0, 1.66, 0.35, 0.82, 0.04, 0.03, 'led', 0, 'e');
    for (r = 0; r < 4; r++) { k.s(0, 0.22 + r * 0.36, 0.352, 0.84, 0.02, 0.03, 'led', 0, 'e'); for (c = 0; c < 3; c++) k.s(-0.27 + c * 0.27, 0.24 + r * 0.36, 0.36, 0.19, 0.17 + 0.06 * rng(), 0.03, cols[(r * 2 + c + rng.int(0, 2)) % cols.length]); }
    k.s(0, 0.18, 0.385, 0.88, 1.54, 0.012, 'glass', 0, 'g');
    k.s(0.36, 0.86, 0.392, 0.03, 0.34, 0.02, 'metal');
    k.s(0, 1.75, 0.345, 0.88, 0.08, 0.02, 'brand', 0, 'e');
    return out(k, [[0, 0, 0.95, 0.8]], []);
  }, { group: 'office' });

  P.define('pingPong', function (o, rng) {
    var k = kit(), T = 0.76, sx;
    k.s(0, 0.72, 0, 2.74, 0.04, 1.525, 'lock1');
    k.s(0, T, 0, 2.74, 0.008, 0.02, 'white');                                  // center line, side lines, end lines
    k.s(0, T, -0.7525, 2.74, 0.008, 0.02, 'white'); k.s(0, T, 0.7525, 2.74, 0.008, 0.02, 'white');
    k.s(-1.36, T, 0, 0.02, 0.008, 1.525, 'white'); k.s(1.36, T, 0, 0.02, 0.008, 1.525, 'white');
    k.s(0, T, 0, 0.014, 0.15, 1.6, 'white');                                   // net
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 0.95, 0, 0, 0.5, 0.05, 0.9, 'slat'); k.s(sx * 0.95, 0.05, 0, 0.12, 0.67, 0.8, 'slat'); }
    k.s(-0.8, T, 0.3, 0.15, 0.016, 0.15, 'brand2', 0, 'cy'); k.s(-0.8, T, 0.42, 0.03, 0.016, 0.1, 'wood');      // two bats and a ball
    k.s(0.9, T, -0.35, 0.15, 0.016, 0.15, 'brand', 0, 'cy'); k.s(0.9, T, -0.47, 0.03, 0.016, 0.1, 'wood');
    k.s(0.5, T, 0.2, 0.04, 0.04, 0.04, 'lamp', 0, 'cye');
    return out(k, [[0, 0, 2.74, 1.53]], [A('seat', -1.95, 0, H, 'stand'), A('seat', 1.95, 0, -H, 'stand')]);
  }, { group: 'office' });

  /* a pod for calls: coloured shell, felt inside, light around the rim, glass in front */
  P.define('phoneBooth', function (o, rng) {
    var k = kit(), sx, a = 0.5, c = rng.pick(['lock1', 'lock2', 'lock3', 'lock1']);
    k.s(0, 0, 0, 1.2, 0.06, 1.2, 'frame'); k.s(0, 0.06, 0, 1.06, 0.012, 1.06, 'rug2');
    k.s(0, 0.06, -0.57, 1.2, 2.08, 0.06, 'slat'); k.s(0, 0.07, -0.53, 1.06, 2.0, 0.03, 'felt');
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 0.575, 0.06, 0, 0.05, 2.08, 1.2, c); k.s(sx * 0.54, 0.07, 0.02, 0.022, 2.0, 1.08, 'felt'); }
    k.s(-0.3, 0.06, 0.58, 0.5, 2.04, 0.03, 'glass', 0, 'g');                   // fixed front pane, and the door standing ajar
    k.s(0.55 - Math.cos(a) * 0.29, 0.06, 0.58 + Math.sin(a) * 0.29, 0.58, 2.0, 0.03, 'glass', a, 'g');
    k.s(0, 2.1, 0.58, 1.2, 0.05, 0.05, 'frame');
    k.s(0, 2.09, -0.49, 1.04, 0.03, 0.05, 'led', 0, 'e'); k.s(-0.5, 2.09, 0, 0.05, 0.03, 0.94, 'led', 0, 'e'); k.s(0.5, 2.09, 0, 0.05, 0.03, 0.94, 'led', 0, 'e');
    k.s(0.12, 0.07, -0.32, 0.82, 0.39, 0.4, 'cushion');                        // bench, shelf for the laptop
    k.s(-0.36, 0.72, 0.16, 0.34, 0.03, 0.5, 'wood'); k.s(-0.5, 0.07, 0.16, 0.04, 0.65, 0.04, 'leg');
    k.s(-0.5, 0.86, 0.16, 0.02, 0.28, 0.42, 'screen', 0, 'e');
    return out(k, [[0, 0, 1.2, 1.2]], [A('seat', 0.12, -0.24, 0, 'sit')]);
  }, { group: 'office' });

  /* the first thing guests see: a stone front with a slatted half, the mark of the house in light, light under the ledge */
  P.define('receptionDesk', function (o, rng) {
    var k = kit(), T = 0.74, sx, i;
    k.s(0, 0.05, 0.36, 2.8, 1.01, 0.28, 'stone'); k.s(0, 0, 0.35, 2.7, 0.05, 0.22, 'led', 0, 'e');
    k.s(0.62, 0.05, 0.505, 1.56, 1.0, 0.02, 'slat');
    k.s(0, 1.06, 0.33, 2.86, 0.045, 0.4, 'woodDark'); k.s(0, 1.035, 0.51, 2.8, 0.022, 0.02, 'led', 0, 'e');
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 1.26, 0, -0.14, 0.28, 1.06, 0.72, 'stone'); k.s(sx * 1.26, 1.06, -0.185, 0.34, 0.045, 0.63, 'woodDark'); }
    k.s(-0.86, 0.36, 0.505, 0.46, 0.46, 0.02, 'brand'); k.s(-0.86, 0.36, 0.516, 0.46, 0.05, 0.012, 'led', 0, 'e');      // the mark: a plate cut by three bars of light
    for (i = 0; i < 2; i++) k.s(-0.93 + i * 0.16, 0.48 + i * 0.1, 0.517, 0.1, 0.24 - i * 0.02, 0.012, 'led', 0, 'e');
    k.s(0, 0.7, 0, 2.24, 0.04, 0.5, 'wood');                                   // work surface behind the front
    monitor(k, 0.42, 0.06, T, 0.62, 0.34, PI + 0.25, true);
    keyboard(k, 0.3, -0.12, T, 0.25);
    screen(k, -0.62, 0.36, 1.105, 0.26, 0.19, 0.2);                            // guests sign in here
    sprig(k, rng, 1.08, 0.33, 1.105, 1.9); sprig(k, rng, -1.2, 0.33, 1.105, 1.4);
    k.add(swivel('seat2'), 0, -0.55, rng.range(-0.15, 0.15));
    return out(k, [[0, 0.15, 2.8, 0.7], [-1.26, -0.35, 0.28, 0.3], [1.26, -0.35, 0.28, 0.3]], [A('staff', 0, -0.55, 0, 'sit'), A('visitor', 0, 0.95, PI, 'stand')]);
  }, { group: 'office' });

  P.define('serverRack', function (o, rng) {
    var k = kit(), i, c = rng.pick(['led2', 'led2', 'screen']);
    k.s(0, 0, 0, 0.6, 2.05, 1.05, 'frame');
    k.s(0, 0.08, 0.525, 0.54, 1.9, 0.02, 'black');                             // front door; a column of status lights, load in bars
    k.s(-0.24, 0.12, 0.538, 0.02, 1.82, 0.012, c, 0, 'e');
    for (i = 0; i < 6; i++) k.s(-0.16 + 0.17, 0.26 + i * 0.29, 0.538, 0.3, 0.04, 0.012, i === rng.int(0, 5) ? 'led' : c, 0, 'e');
    k.s(0, 2.05, 0, 0.44, 0.03, 0.8, 'shade');
    return out(k, [[0, 0, 0.6, 1.05]], []);
  }, { group: 'office' });

  /* ================================================================== customer */
  /* an open counter: fluted front, stone top, one place per guest under a slim portal of light */
  P.define('serviceCounter', function (o, rng) {
    var n = Math.round(num(o.positions, 3, 1, 8)), W = Math.round(n * 160) / 100, k = kit(), i, x, staff = [], vis = [];
    k.s(0, 0, 0.1, W - 0.06, 0.08, 0.56, 'led', 0, 'e');                       // it floats on a line of light
    k.s(0, 0.08, 0.12, W, 0.96, 0.62, 'slat');                                 // body on the public side, knee room for the staff
    k.s(0, 1.04, 0, W + 0.04, 0.05, 0.9, 'stone');
    k.s(0, 0.72, 0.436, W, 0.05, 0.02, 'brand');
    k.s(0, 1.86, 0.14, W, 0.05, 0.12, 'frame'); k.s(0, 1.845, 0.14, W - 0.1, 0.016, 0.07, 'led', 0, 'e');      // the portal
    k.s(-W / 2 + 0.03, 1.09, 0.14, 0.05, 0.77, 0.05, 'frame'); k.s(W / 2 - 0.03, 1.09, 0.14, 0.05, 0.77, 0.05, 'frame');
    for (i = 1; i < n; i++) k.s(-W / 2 + i * 1.6, 1.09, 0.02, 0.03, 0.5, 0.76, 'glass', 0, 'g');      // glass between two places
    for (i = 0; i < n; i++) {
      x = (i - (n - 1) / 2) * 1.6;
      screen(k, x - 0.42, -0.14, 1.1, 0.46, 0.3, PI - 0.45);                   // the screen both can look at
      k.s(x + 0.05, 1.09, 0.26, 0.36, 0.012, 0.24, 'felt');                    // a mat for papers
      k.s(x, 1.91, 0.14, 0.3, 0.13, 0.05, i % 2 ? 'brand2' : 'brand', 0, 'e'); // number of the place
      if (i % 2 === 0) sprig(k, rng, x + 0.6, 0.12, 1.09, 1.3);
      staff.push(A('staff', x, -0.65, 0, 'stand')); vis.push(A('visitor', x, 0.9, PI, 'stand'));
    }
    return out(k, [[0, 0, W, 0.9]], staff.concat(vis), [W, 0.9, 1.99]);
  }, { group: 'customer', variants: [{ positions: 1 }, { positions: 6 }] });

  /* one side of a gate where people hold their card: a slim post with a short glass wing (wing: -1, 1 or 0 for none) */
  P.define('accessGate', function (o, rng) {
    var k = kit(), g = num(o.wing, 1, -1, 1);
    k.s(0, 0, 0, 0.16, 0.96, 1.2, 'cab'); k.s(0, 0.96, 0, 0.2, 0.04, 1.24, 'frame'); k.s(0, 1, 0.42, 0.14, 0.02, 0.18, 'led2', 0, 'e'); k.s(0, 0.9, 0, 0.17, 0.02, 1.1, 'led', 0, 'e');
    if (g) k.s(g * 0.3, 0.3, 0, 0.4, 0.6, 0.03, 'glass', 0, 'g');
    return out(k, [[0, 0, 0.24, 1.24]], [], [0.24, 1.24, 1.02]);
  }, { group: 'customer', variants: [{ wing: -1 }, { wing: 0 }] });

  P.define('queuePosts', function (o, rng) {
    var len = num(o.len, 4, 1, 20), n = Math.max(2, Math.round(len / 1.3) + 1), step = (len - 0.3) / (n - 1), k = kit(), i, x;
    for (i = 0; i < n; i++) {
      x = -len / 2 + 0.15 + i * step;
      k.s(x, 0, 0, 0.28, 0.025, 0.28, 'frame', 0, 'cy');
      k.s(x, 0.025, 0, 0.05, 0.93, 0.05, 'brand3', 0, 'cy');
      if (i < n - 1) k.s(x + step / 2, 0.88, 0, step - 0.05, 0.05, 0.014, 'brand');      // the belt to the next post
    }
    return out(k, [[0, 0, len, 0.12]], [], [len, 0.3, 0.97]);
  }, { group: 'customer', variants: [{ len: 2 }, { len: 6 }] });

  P.define('kiosk', function (o, rng) {
    var k = kit(), i;
    k.s(0, 0, 0, 0.56, 0.03, 0.44, 'frame');
    k.s(0, 0.03, -0.02, 0.5, 1.5, 0.1, 'white');                               // one upright slab with a screen as tall as a page
    k.s(0, 0.66, 0.035, 0.44, 0.82, 0.014, 'screen', 0, 'e');
    for (i = 0; i < 3; i++) k.s(0, 0.72 + i * 0.14, 0.044, 0.36, 0.1, 0.012, i === 0 ? 'brand' : 'paper', 0, 'e');      // three big buttons
    k.s(0, 0.44, 0.06, 0.3, 0.12, 0.08, 'cab'); k.s(0, 0.5, 0.11, 0.1, 0.012, 0.07, 'paper');      // ticket slot
    k.s(0, 0.2, 0.034, 0.5, 0.03, 0.012, 'led', 0, 'e');
    return out(k, [[0, 0, 0.6, 0.5]], [A('visitor', 0, 0.65, PI, 'stand')]);
  }, { group: 'customer' });

  P.define('atm', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, -0.06, 0.9, 1.95, 0.56, 'brand');                                // a coloured block with a lit portal
    k.s(0, 0.12, 0.215, 0.74, 1.7, 0.03, 'frame');
    k.s(0, 1.68, 0.234, 0.74, 0.03, 0.014, 'led', 0, 'e'); k.s(-0.36, 0.86, 0.234, 0.025, 0.82, 0.014, 'led', 0, 'e'); k.s(0.36, 0.86, 0.234, 0.025, 0.82, 0.014, 'led', 0, 'e');
    k.s(0, 0.84, 0.25, 0.66, 0.05, 0.22, 'steel'); k.s(0.04, 0.89, 0.28, 0.2, 0.012, 0.13, 'frame');      // shelf with the keypad
    k.s(0, 1.1, 0.234, 0.5, 0.4, 0.012, 'screen', 0, 'e');
    k.s(0.24, 0.98, 0.236, 0.12, 0.03, 0.014, 'led2', 0, 'e');                 // card slot
    k.s(0, 0.7, 0.236, 0.34, 0.03, 0.014, 'led2', 0, 'e');
    return out(k, [[0, 0, 0.9, 0.7]], [A('visitor', 0, 0.85, PI, 'stand')]);
  }, { group: 'customer' });

  P.define('ticketDisplay', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.5, 0.025, 0.4, 'leg');
    k.s(0, 0.025, 0, 0.05, 1.6, 0.05, 'leg');
    k.s(0, 1.6, 0, 1.0, 0.5, 0.05, 'frame');
    k.s(-0.32, 1.69, 0.024, 0.2, 0.32, 0.012, 'led2', 0, 'e');                 // the number being called, as two blocks
    k.s(-0.08, 1.69, 0.024, 0.2, 0.32, 0.012, 'led2', 0, 'e');
    k.s(0.12, 1.83, 0.024, 0.08, 0.05, 0.012, 'paper', 0, 'e');                // arrow
    k.s(0.33, 1.69, 0.024, 0.2, 0.32, 0.012, 'brand2', 0, 'e');                // the counter to go to
    k.s(0, 1.83, -0.024, 0.8, 0.03, 0.012, 'led2', 0, 'e');
    return out(k, [[0, 0, 0.5, 0.4]], []);
  }, { group: 'customer' });

  /* The round door leaf stands open flat against the wall by default, because the floor plan lets people walk through the frame. */
  P.define('vaultDoor', function (o, rng) {
    var k = kit(), open = o.open !== false, sx, lx = open ? -1.39 : -0.02, lz = open ? 0.37 : 0.1;
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 0.85, 0, 0, 0.3, 2.2, 0.5, 'frame'); k.s(sx * 0.69, 0.05, 0.2, 0.016, 1.85, 0.03, 'led', 0, 'e'); }
    k.s(0, 1.9, 0, 1.4, 0.3, 0.5, 'frame'); k.s(0, 1.885, 0.2, 1.38, 0.016, 0.03, 'led', 0, 'e');
    k.s(0, 0, 0, 1.4, 0.05, 0.5, 'steel');
    k.s(0.85, 1.25, 0.25, 0.14, 0.2, 0.02, 'black'); k.s(0.85, 1.33, 0.256, 0.09, 0.06, 0.014, 'led2', 0, 'e');      // keypad
    k.s(-0.79, 0.45, 0.31, 0.14, 0.26, 0.14, 'steel'); k.s(-0.79, 1.3, 0.31, 0.14, 0.26, 0.14, 'steel');      // hinges
    if (!open) k.s(0, 0.05, -0.08, 1.4, 1.85, 0.1, 'steel');                   // closed: the opening is filled behind the leaf
    k.s(lx, 0.35, lz, 1.3, 1.3, 0.24, 'steel', 0, 'cz');                       // the leaf: disc, face plate, bolt bars, hand wheel in brass
    k.s(lx, 0.47, lz + 0.13, 1.06, 1.06, 0.05, 'metal', 0, 'cz');
    k.s(lx, 0.965, lz + 0.16, 1.22, 0.07, 0.04, 'brand3'); k.s(lx, 0.39, lz + 0.16, 0.07, 1.22, 0.04, 'brand3');
    k.s(lx, 0.77, lz + 0.185, 0.46, 0.46, 0.03, 'frame', 0, 'cz');
    k.s(lx, 0.86, lz + 0.2, 0.28, 0.28, 0.07, 'brand3', 0, 'cz');
    return out(k, open ? [[-0.85, 0, 0.3, 0.5], [0.85, 0, 0.3, 0.5]] : [[0, 0, 2.0, 0.5]], []);
  }, { group: 'customer', variants: [{ open: false }] });

  /* small lit lockers that hand out keys */
  P.define('keyWall', function (o, rng) {
    var k = kit(), r, c, y, n = 0;
    k.s(0, 0, 0, 2.2, 0.6, 0.25, 'slat');
    k.s(0, 0.6, 0, 2.24, 0.03, 0.27, 'wood');
    k.s(0, 0.63, -0.08, 2.2, 1.32, 0.06, 'frame'); k.s(0, 1.9, -0.04, 2.1, 0.02, 0.03, 'led', 0, 'e');
    for (r = 0; r < 3; r++) {
      y = 1.46 - r * 0.38;
      k.s(0, y, -0.04, 2.08, 0.35, 0.02, 'cab');
      for (c = 0; c < 7; c++) if (n < 17 && rng.chance(0.82)) { k.s(-0.9 + c * 0.3, y + 0.22, -0.026, 0.12, 0.06, 0.014, rng.chance(0.75) ? 'led2' : 'brand2', 0, 'e'); n++; }
    }
    k.s(0.72, 0.63, 0.03, 0.3, 0.05, 0.16, 'felt');                            // tray for returned keys
    return out(k, [[0, 0, 2.2, 0.25]], []);
  }, { group: 'customer' });

  P.define('depositBoxes', function (o, rng) {
    var k = kit(), i, c, r, px = rng.int(0, 3), pr = rng.int(1, 2);
    k.s(0, 0, 0, 1.56, 0.08, 0.44, 'led', 0, 'e');
    k.s(0, 0.08, -0.01, 1.6, 1.82, 0.48, 'frame');
    k.s(0, 0.14, 0.23, 1.5, 1.7, 0.02, 'steel');
    for (i = 1; i < 4; i++) k.s(-0.75 + i * 0.375, 0.14, 0.24, 0.014, 1.7, 0.02, 'frame');      // four columns, five rows of little doors
    for (i = 1; i < 5; i++) k.s(0, 0.14 + i * 0.34 - 0.007, 0.24, 1.5, 0.014, 0.02, 'frame');
    for (i = 0; i < 7; i++) { c = (i * 3 + rng.int(0, 1)) % 4; r = (i * 2 + rng.int(0, 1)) % 5; k.s(-0.5625 + c * 0.375 + 0.1, 0.14 + r * 0.34 + 0.15, 0.25, 0.05, 0.05, 0.016, 'brand3'); }
    k.s(-0.5625 + px * 0.375, 0.14 + pr * 0.34 + 0.03, 0.3, 0.33, 0.28, 0.16, 'metal');      // one box pulled out
    return out(k, [[0, 0, 1.6, 0.5]], []);
  }, { group: 'customer' });

  P.define('checkout', function (o, rng) {
    var k = kit(), T = 0.85;
    k.s(0, 0, 0.22, 2.34, 0.07, 0.6, 'led', 0, 'e');
    k.s(0, 0.07, 0.22, 2.4, 0.73, 0.68, 'slat');
    k.s(0, 0.8, 0.22, 2.42, 0.05, 0.74, 'stone');
    k.s(-0.55, T, 0.22, 1.2, 0.012, 0.5, 'rubber');                            // belt with shopping
    k.s(-0.98, T + 0.012, 0.14, 0.13, 0.18, 0.12, 'brand2');
    k.s(-0.72, T + 0.012, 0.3, 0.11, 0.2, 0.11, 'leaf2', 0, 'cy');
    k.s(-0.46, T + 0.012, 0.18, 0.22, 0.12, 0.16, 'cardboard', 0.3);
    k.s(0.28, T, 0.22, 0.32, 0.014, 0.32, 'frame');                            // scanner with its line of light
    k.s(0.28, T, 0.22, 0.22, 0.02, 0.03, 'led2', 0, 'e');
    k.s(0.9, T, 0.28, 0.28, 0.34, 0.17, 'cushion', 0.2);                       // a bag at the packing end
    k.s(0.1, 0, -0.38, 0.6, 0.78, 0.4, 'cab');                                 // till on the cashier's side
    k.s(0.1, 0.78, -0.3, 0.05, 0.28, 0.04, 'frame');
    screen(k, 0.1, -0.3, 1.02, 0.42, 0.28, PI);
    k.s(0.56, T, 0.5, 0.03, 0.22, 0.03, 'frame'); k.s(0.56, T + 0.2, 0.5, 0.13, 0.17, 0.03, 'frame'); k.s(0.56, T + 0.215, 0.518, 0.11, 0.14, 0.012, 'screen', 0, 'e');      // card terminal
    k.s(-1.12, T, -0.06, 0.04, 0.95, 0.04, 'frame');                           // lane light
    k.s(-1.12, T + 0.95, -0.06, 0.24, 0.24, 0.24, 'lamp', 0, 'cye');
    return out(k, [[0, 0, 2.4, 1.2]], [A('staff', 0, -0.75, 0, 'stand'), A('visitor', 0.3, 0.85, PI, 'stand')]);
  }, { group: 'customer' });

  /* ================================================================== medical
     White, light wood and one calm textile. Anyone lying down rests on a surface 0.62 to 0.64 high, head toward -z. */
  P.define('bedPatient', function (o, rng) {
    var k = kit(), sx, sz;
    for (sz = -1; sz <= 1; sz += 2) for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.36, 0, sz * 0.8, 0.06, 0.12, 0.12, 'rubber', 0, 'cx');
    k.s(0, 0.12, 0, 0.5, 0.2, 1.3, 'cab'); k.s(0, 0.32, 0, 0.94, 0.14, 2.0, 'white');
    k.s(0, 0.3, 0, 0.8, 0.02, 1.8, 'led2', 0, 'e');                            // a night light under the frame
    k.s(0, 0.46, 0, 0.9, 0.16, 1.96, 'light');                                 // mattress
    k.s(0, 0.62, -0.72, 0.6, 0.09, 0.36, 'paper');                             // pillow
    k.s(0, 0.62, 0.4, 0.94, 0.26, 1.12, 'medical');                            // blanket, high enough to tuck a patient in
    k.s(0, 0.62, -0.2, 0.96, 0.275, 0.14, 'white');                            // sheet folded over its edge
    k.s(0, 0.3, -1.03, 0.98, 0.76, 0.05, 'wood'); k.s(0, 0.3, 1.03, 0.98, 0.56, 0.05, 'wood');      // head and foot boards
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.485, 0.62, -0.5, 0.03, 0.22, 0.56, 'metal');      // side rails by the pillow
    k.s(-0.8, 0, -0.78, 0.42, 0.7, 0.4, 'white'); k.s(-0.8, 0.7, -0.78, 0.44, 0.025, 0.42, 'wood');      // bedside table
    sprig(k, rng, -0.72, -0.74, 0.725, 1.3);
    k.s(-0.7, 0, -0.26, 0.32, 0.03, 0.32, 'leg', 0, 'cy');                     // drip stand with a small display
    k.s(-0.7, 0.03, -0.26, 0.03, 1.85, 0.03, 'metal');
    k.s(-0.7, 1.86, -0.26, 0.28, 0.02, 0.02, 'metal');
    k.s(-0.8, 1.64, -0.26, 0.1, 0.22, 0.04, 'water', 0, 'g');
    k.s(-0.7, 1.12, -0.24, 0.2, 0.15, 0.03, 'screen', 0, 'e');
    return out(k, [[0, 0, 1.0, 2.1], [-0.8, -0.78, 0.42, 0.4]], [A('visitor', 0, 0, PI, 'lie'), A('staff', 0.85, 0.1, -H, 'stand')]);
  }, { group: 'medical' });

  P.define('examTable', function (o, rng) {
    var k = kit();
    k.s(0, 0.06, 0.15, 0.62, 0.42, 1.3, 'slat'); k.s(0, 0, 0.15, 0.5, 0.06, 1.2, 'led', 0, 'e');      // wooden base on a line of light
    k.s(0, 0, -0.84, 0.5, 0.5, 0.05, 'leg');
    k.s(0, 0.48, 0, 0.72, 0.16, 1.9, 'sofa2');
    k.s(0, 0.64, 0.14, 0.56, 0.012, 1.56, 'paper');                            // paper cover from the roll under the head end
    k.s(0, 0.36, -0.72, 0.5, 0.12, 0.12, 'paper', 0, 'cx');
    k.s(0, 0.64, -0.72, 0.5, 0.06, 0.34, 'white');
    return out(k, [[0, 0, 0.75, 1.9]], [A('visitor', 0, 0, PI, 'lie'), A('staff', 0.8, 0, -H, 'stand')]);
  }, { group: 'medical' });

  P.define('gurney', function (o, rng) {
    var k = kit(), sx, sz;
    for (sx = -1; sx <= 1; sx += 2) for (sz = -1; sz <= 1; sz += 2) k.s(sx * 0.28, 0, sz * 0.72, 0.05, 0.14, 0.14, 'rubber', 0, 'cx');
    k.s(0, 0.13, 0, 0.6, 0.08, 1.6, 'cab');
    k.s(0, 0.21, 0, 0.16, 0.28, 0.7, 'steel');
    k.s(0, 0.49, 0, 0.7, 0.05, 1.96, 'white');
    k.s(0, 0.54, 0, 0.66, 0.1, 1.9, 'light');
    k.s(0, 0.64, -0.7, 0.5, 0.06, 0.32, 'paper');
    k.s(0, 0.64, 0.44, 0.62, 0.25, 0.98, 'medical');                           // blanket over the legs
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 0.345, 0.54, 0.05, 0.025, 0.28, 1.1, 'metal'); k.s(sx * 0.3, 0.54, -0.99, 0.03, 0.42, 0.03, 'metal'); }
    k.s(0, 0.94, -0.99, 0.64, 0.03, 0.03, 'brand');                            // push bar at the head end
    if (rng.chance(0.6)) { k.s(0.31, 0.54, 0.95, 0.025, 1.2, 0.025, 'metal'); k.s(0.31, 1.72, 0.95, 0.18, 0.02, 0.02, 'metal'); k.s(0.38, 1.52, 0.95, 0.09, 0.2, 0.04, 'water', 0, 'g'); }
    return out(k, [[0, 0, 0.75, 2.0]], [A('visitor', 0, 0, PI, 'lie'), A('staff', 0, -1.4, 0, 'stand')]);
  }, { group: 'medical' });

  P.define('operatingTable', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, 0.1, 0.62, 0.07, 1.0, 'white');
    k.s(0, 0.07, 0.1, 0.3, 0.43, 0.4, 'white'); k.s(0, 0.3, 0.305, 0.24, 0.03, 0.012, 'led2', 0, 'e');
    k.s(0, 0.5, 0.05, 0.56, 0.14, 1.25, 'frame');                              // three padded sections and two arm boards
    k.s(0, 0.52, -0.8, 0.4, 0.12, 0.44, 'frame');
    k.s(0, 0.52, 0.86, 0.5, 0.12, 0.36, 'frame');
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.56, 0.54, -0.36, 0.6, 0.08, 0.16, 'frame', sx * 0.25);
    k.s(0, 0.64, 0.3, 0.7, 0.25, 1.0, 'medical');                              // surgical drape
    k.s(0, 0.64, -0.78, 0.26, 0.05, 0.26, 'cab', 0, 'cy');                     // head ring
    k.s(-0.62, 0, -1.2, 0.34, 0.05, 0.34, 'white', 0, 'cy');                   // lamp on a floor column with an arm over the table
    k.s(-0.62, 0.05, -1.2, 0.09, 2.1, 0.09, 'white', 0, 'cy');
    k.s(-0.26, 2.08, -0.775, 1.16, 0.05, 0.06, 'white', -0.868);
    k.s(0.1, 1.98, -0.35, 0.68, 0.07, 0.68, 'white', 0, 'cy');                 // a wide flat ring of light
    k.s(0.1, 1.965, -0.35, 0.6, 0.02, 0.6, 'lamp', 0, 'cye');
    k.s(-0.62, 1.2, -1.14, 0.44, 0.32, 0.03, 'screen', 0.2, 'e');
    k.s(0.56, 0, 0.98, 0.32, 0.03, 0.32, 'leg', 0, 'cy');                      // instrument stand reaching over the legs
    k.s(0.56, 0.03, 0.98, 0.03, 0.97, 0.03, 'metal');
    k.s(0.36, 1.0, 0.9, 0.52, 0.03, 0.34, 'metal');
    k.s(0.3, 1.03, 0.9, 0.3, 0.012, 0.2, 'medical'); k.s(0.3, 1.042, 0.88, 0.2, 0.012, 0.03, 'steel');
    return out(k, [[0, 0, 0.8, 2.1], [-0.62, -1.2, 0.3, 0.3], [0.56, 0.98, 0.3, 0.3]],
      [A('visitor', 0, 0, PI, 'lie'), A('staff', 0.85, 0.2, -H, 'stand'), A('staff', -0.85, 0.2, H, 'stand'), A('staff', 0, -1.42, 0, 'stand')]);
  }, { group: 'medical' });

  P.define('wheelchair', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0.44, 0.02, 0.46, 0.06, 0.44, 'brand');
    k.s(0, 0.5, -0.2, 0.46, 0.42, 0.04, 'brand');
    for (sx = -1; sx <= 1; sx += 2) {
      k.s(sx * 0.27, 0, -0.1, 0.03, 0.6, 0.6, 'rubber', 0, 'cx');              // big wheel and hub
      k.s(sx * 0.27, 0.12, -0.1, 0.036, 0.36, 0.36, 'white', 0, 'cx');
      k.s(sx * 0.2, 0, 0.3, 0.03, 0.14, 0.14, 'rubber', 0, 'cx');              // caster
      k.s(sx * 0.22, 0.14, 0.12, 0.03, 0.3, 0.5, 'metal');                     // side frame
      k.s(sx * 0.12, 0.1, 0.42, 0.17, 0.02, 0.14, 'metal');                    // foot plate
      k.s(sx * 0.24, 0.5, 0, 0.04, 0.2, 0.34, 'frame');                        // arm rest
      k.s(sx * 0.21, 0.92, -0.26, 0.03, 0.03, 0.14, 'frame');                  // push handle
    }
    return out(k, [[0, 0.05, 0.62, 0.8]], [A('visitor', 0, 0.02, 0, 'sit')]);
  }, { group: 'medical' });

  P.define('curtain', function (o, rng) {
    var k = kit(), i, sx;
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 1.08, 0, 0, 0.03, 1.92, 0.03, 'wood'); k.s(sx * 1.08, 0, 0, 0.3, 0.025, 0.3, 'leg', 0, 'cy'); }
    k.s(0, 1.89, 0, 2.2, 0.03, 0.04, 'wood');
    if (o.plain) k.s(0, 0.16, 0, 2.08, 1.73, 0.05, 'felt');                    // drawn flat: for buildings with very many of them
    else for (i = 0; i < 6; i++) k.s(-1.04 + (i + 0.5) * 0.3467, 0.16, i % 2 ? 0.03 : -0.03, 0.36, 1.73, 0.05, i % 2 ? 'felt' : 'sofa2');      // six folds
    return out(k, [[0, 0, 2.2, 0.12]], []);
  }, { group: 'medical' });

  P.define('monitorVitals', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.44, 0.03, 0.44, 'leg', 0, 'cy');
    k.s(0, 0.03, 0, 0.04, 1.1, 0.04, 'metal');
    k.s(0, 0.7, 0.02, 0.26, 0.14, 0.2, 'white');
    k.s(0, 1.12, 0, 0.46, 0.32, 0.05, 'white');
    k.s(0, 1.135, 0.024, 0.43, 0.29, 0.012, 'shade', 0, 'e');
    k.s(-0.05, 1.35, 0.032, 0.28, 0.022, 0.012, 'led2', 0, 'e');               // three traces
    k.s(-0.03, 1.28, 0.032, 0.24, 0.022, 0.012, 'brand2', 0, 'e');
    k.s(-0.06, 1.2, 0.032, 0.26, 0.022, 0.012, 'led', 0, 'e');
    k.s(0.16, 1.2, 0.032, 0.07, 0.17, 0.012, 'led2', 0, 'e');
    return out(k, [[0, 0, 0.45, 0.45]], []);
  }, { group: 'medical' });

  P.define('medCart', function (o, rng) {
    var k = kit(), i, sx, sz, fronts = ['cab', 'cab', 'medical', 'lock2'];
    for (sx = -1; sx <= 1; sx += 2) for (sz = -1; sz <= 1; sz += 2) k.s(sx * 0.26, 0, sz * 0.17, 0.05, 0.1, 0.1, 'rubber', 0, 'cx');
    k.s(0, 0.1, 0, 0.62, 0.78, 0.46, 'white');
    for (i = 0; i < 4; i++) k.s(0, 0.13 + i * 0.185, 0.23, 0.58, 0.17, 0.02, fronts[i]);
    k.s(0, 0.88, 0, 0.66, 0.025, 0.5, 'wood');
    k.s(-0.2, 0.905, -0.08, 0.14, 0.16, 0.14, 'brand2');                       // sharps bin, box of gloves, a tablet
    k.s(0.06, 0.905, -0.1, 0.2, 0.08, 0.16, 'paper');
    screen(k, 0.2, 0.06, 0.95, 0.24, 0.17, 0.2);
    k.s(0.345, 0.76, 0, 0.04, 0.03, 0.4, 'metal');                             // push handle
    return out(k, [[0, 0, 0.7, 0.5]], []);
  }, { group: 'medical' });

  P.define('sink', function (o, rng) {
    var k = kit();
    k.s(0, 0.12, 0, 0.6, 0.7, 0.48, 'slat');
    k.s(0, 0.82, 0, 0.64, 0.06, 0.52, 'white');
    k.s(0, 0.88, 0.03, 0.44, 0.012, 0.3, 'steel');                             // bowl and tap
    k.s(0, 0.88, -0.19, 0.03, 0.22, 0.03, 'metal'); k.s(0, 1.07, -0.12, 0.03, 0.03, 0.17, 'metal');
    k.s(0, 0.88, -0.245, 0.64, 0.72, 0.03, 'lock2');                           // tiled back with a lit mirror, soap and towels
    k.s(-0.12, 1.16, -0.226, 0.34, 0.4, 0.012, 'glass'); k.s(-0.12, 1.57, -0.222, 0.34, 0.02, 0.02, 'led', 0, 'e');
    k.s(0.2, 1.2, -0.19, 0.16, 0.24, 0.1, 'white'); k.s(0.2, 1.16, -0.17, 0.1, 0.05, 0.02, 'paper');
    return out(k, [[0, 0, 0.6, 0.5]], []);
  }, { group: 'medical' });

  P.define('nurseStation', function (o, rng) {
    var k = kit(), T = 0.74, sx, i, files = ['medical', 'paper', 'cushion', 'sofa'];
    k.s(0, 0.06, 0.72, 3.2, 1.0, 0.16, 'white'); k.s(0, 0, 0.71, 3.1, 0.06, 0.1, 'led', 0, 'e');      // front run: a white wall on light, slats, ledge
    k.s(0.5, 0.06, 0.806, 2.2, 0.98, 0.02, 'slat');
    k.s(0, 1.06, 0.66, 3.26, 0.045, 0.34, 'wood');
    k.s(-1.06, 0.42, 0.806, 0.32, 0.1, 0.02, 'brand', 0, 'e'); k.s(-1.06, 0.31, 0.806, 0.1, 0.32, 0.02, 'brand', 0, 'e');      // the cross of the house, lit
    k.s(0, 0.7, 0.36, 2.88, 0.04, 0.56, 'white');
    for (sx = -1; sx <= 1; sx += 2) {                                          // the two wings
      k.s(sx * 1.52, 0, -0.08, 0.16, 1.06, 1.44, 'white');
      k.s(sx * 1.5, 1.06, -0.165, 0.26, 0.045, 1.31, 'wood');
      k.s(sx * 1.17, 0.7, -0.36, 0.54, 0.04, 0.88, 'white');
      monitor(k, sx * 0.6, 0.42, T, 0.66, 0.34, PI + sx * 0.12);
      keyboard(k, sx * 0.6, 0.2, T);
      k.add(swivel('seat2'), sx * 0.6, -0.15, rng.range(-0.2, 0.2));
    }
    for (i = 0; i < 4; i++) k.s(1.17, T, -0.68 + i * 0.11, 0.3, 0.26 - (i % 2) * 0.03, 0.08, files[i]);      // patient files
    k.s(-1.17, T, -0.5, 0.38, 0.2, 0.4, 'cab'); k.s(-1.17, T + 0.2, -0.46, 0.22, 0.012, 0.26, 'paper');      // label printer
    trough(k, rng, 1.0, 1.105, 0.66, 0.7, 0.18, 0.24);
    return out(k, [[0, 0.44, 3.2, 0.72], [-1.3, -0.36, 0.6, 0.88], [1.3, -0.36, 0.6, 0.88]],
      [A('staff', -0.6, -0.15, 0, 'sit'), A('staff', 0.6, -0.15, 0, 'sit'), A('visitor', 0, 1.15, PI, 'stand')]);
  }, { group: 'medical' });

  P.define('scanner', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, -0.85, 2.0, 0.34, 0.8, 'cab');                                   // gantry: base, ring housing, ring of light, bore
    k.s(0, 0.02, -0.85, 2.0, 2.0, 0.8, 'white', 0, 'cz'); k.s(0, 0.02, -0.85, 2.0, 2.0, 0.79, 'white', PI / 8, 'cz');
    k.s(0, 0.45, -0.85, 1.18, 1.18, 0.83, 'led2', 0, 'cze');
    k.s(0, 0.52, -0.85, 1.04, 1.04, 0.86, 'light', 0, 'cz');
    k.s(0, 0.65, -0.85, 0.78, 0.78, 0.9, 'black', 0, 'cz');
    k.s(0.78, 0.9, -0.415, 0.16, 0.3, 0.02, 'screen', 0, 'e');                 // control pad beside the bore
    k.s(-0.78, 0.9, -0.415, 0.1, 0.3, 0.02, 'brand');
    k.s(0, 0, 0.45, 0.46, 0.5, 1.3, 'white');                                  // patient table that slides into the bore
    k.s(0, 0.5, 0.125, 0.52, 0.08, 2.25, 'light');
    k.s(0, 0.58, 0.2, 0.46, 0.06, 2.0, 'sofa2');
    k.s(0, 0.64, -0.36, 0.3, 0.05, 0.24, 'frame');
    k.s(0.82, 0, 1.0, 0.7, 0.9, 0.42, 'slat');                                 // operator console behind a glass shield
    k.s(0.82, 0.9, 1.0, 0.76, 0.04, 0.48, 'wood');
    monitor(k, 0.78, 0.94, 0.94, 0.56, 0.32, 0);
    keyboard(k, 0.74, 1.12, 0.94);
    k.s(1.07, 0.94, 1.12, 0.1, 0.05, 0.1, 'brand2', 0, 'cy');
    k.s(0.82, 0.94, 0.79, 0.76, 0.75, 0.03, 'glass', 0, 'g');
    return out(k, [[0, -0.85, 2.04, 0.86], [0, 0.45, 0.56, 1.7], [0.82, 1.0, 0.76, 0.48]], [A('visitor', 0, 0.3, PI, 'lie'), A('staff', 0.82, 1.65, PI, 'stand')], [2.2, 2.55]);
  }, { group: 'medical' });

  P.define('pharmacyShelf', function (o, rng) {
    var k = kit(), y = [0.1, 0.48, 0.86, 1.24, 1.62], i, last = '';
    k.s(0, 0, -0.185, 1.2, 2.0, 0.03, 'slat');
    k.s(-0.585, 0, 0, 0.03, 2.0, 0.4, 'white'); k.s(0.585, 0, 0, 0.03, 2.0, 0.4, 'white');
    k.s(0, 0, 0.005, 1.14, 0.1, 0.36, 'white');
    for (i = 1; i < 5; i++) k.s(0, y[i] - 0.03, 0.005, 1.14, 0.03, 0.35, 'white');
    k.s(0, 1.97, 0.005, 1.2, 0.03, 0.38, 'wood'); k.s(0, 1.955, 0.13, 1.1, 0.016, 0.03, 'led', 0, 'e');
    for (i = 0; i < 5; i++) last = row(k, rng, -0.52, 0.52, y[i], 0.03, 0.26, 0.25, 3, PACKS, 0.04, last);
    return out(k, [[0, 0, 1.2, 0.4]], []);
  }, { group: 'medical' });

  /* ================================================================== lab */
  P.define('labBench', function (o, rng) {
    var k = kit(), T = 0.92, i, sx, bottles = ['brand2', 'white', 'brand', 'medical', 'woodDark'];
    k.s(0, 0, -0.02, 1.9, 0.08, 0.6, 'frame');
    for (sx = -1; sx <= 1; sx += 2) {
      k.s(sx * 0.66, 0.08, 0, 0.66, 0.79, 0.76, 'slat');                       // two base units, knee room between them
      k.s(sx * 0.66, 0.1, 0.38, 0.62, 0.74, 0.02, 'white');
      k.s(sx * 0.96, T, -0.33, 0.03, 0.42, 0.12, 'frame');                     // posts of the reagent shelf
    }
    k.s(0, 0.87, 0, 2.0, 0.05, 0.8, 'white');
    k.s(0, T + 0.42, -0.33, 1.96, 0.03, 0.16, 'wood'); k.s(0, T + 0.405, -0.28, 1.88, 0.016, 0.03, 'led', 0, 'e');
    for (i = 0; i < 4; i++) k.s(-0.7 + i * 0.42 + rng.range(-0.08, 0.08), T + 0.45, -0.33, 0.1, 0.14 + 0.08 * rng(), 0.1, bottles[(i + rng.int(0, 4)) % 5], 0, 'cy');
    k.s(-0.55, T, 0.05, 0.17, 0.03, 0.22, 'frame');                            // microscope with its own screen
    k.s(-0.55, T + 0.03, -0.03, 0.05, 0.3, 0.06, 'white');
    k.s(-0.55, T + 0.27, 0.04, 0.08, 0.09, 0.2, 'white');
    k.s(-0.55, T + 0.36, 0.1, 0.045, 0.08, 0.045, 'frame', 0, 'cy');
    k.s(-0.55, T + 0.05, 0.08, 0.06, 0.012, 0.06, 'led2', 0, 'e');
    screen(k, -0.12, -0.2, T + 0.06, 0.42, 0.28, 0.1);
    k.s(0.3, T, 0.02, 0.13, 0.11, 0.13, 'water', 0, 'cyg');                    // glassware
    k.s(0.3, T + 0.11, 0.02, 0.045, 0.09, 0.045, 'glass', 0, 'cyg');
    k.s(0.47, T, 0.1, 0.09, 0.22, 0.09, 'holo', 0, 'cyg');
    k.s(0.76, T, 0.1, 0.32, 0.07, 0.12, 'cab');                                // rack of capped sample tubes
    k.s(0.76, T + 0.07, 0.1, 0.28, 0.07, 0.035, 'brand2');
    return out(k, [[0, 0, 2.0, 0.8]], [A('staff', 0, 0.7, PI, 'stand')]);
  }, { group: 'lab' });

  P.define('fumeHood', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, 0, 1.5, 0.9, 0.8, 'white');
    k.s(-0.37, 0.05, 0.4, 0.72, 0.8, 0.02, 'lock2');                           // solvent cupboard
    k.s(0.37, 0.05, 0.4, 0.72, 0.8, 0.02, 'cab');
    k.s(0, 0.9, 0, 1.5, 0.05, 0.85, 'stone');
    k.s(0, 0.95, -0.395, 1.5, 1.13, 0.06, 'white');
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.71, 0.95, 0.03, 0.08, 1.13, 0.79, 'white');
    k.s(0, 2.08, 0, 1.5, 0.22, 0.85, 'white');
    k.s(0.2, 2.3, -0.1, 0.34, 0.14, 0.34, 'metal', 0, 'cy');                   // exhaust duct
    k.s(0, 1.42, 0.38, 1.34, 0.66, 0.03, 'glass', 0, 'g');                     // sash, half down
    k.s(0, 1.38, 0.38, 1.34, 0.05, 0.05, 'frame');
    k.s(0, 2.05, 0, 1.3, 0.03, 0.6, 'lamp', 0, 'e');
    k.s(-0.3, 0.95, -0.1, 0.14, 0.12, 0.14, 'water', 0, 'cyg');                // work in progress
    k.s(0.08, 0.95, 0, 0.1, 0.24, 0.1, 'holo', 0, 'cyg');
    k.s(0.38, 0.95, -0.15, 0.2, 0.02, 0.14, 'frame'); k.s(0.38, 0.97, -0.2, 0.02, 0.5, 0.02, 'metal');
    k.s(0, 2.15, 0.43, 0.5, 0.08, 0.012, 'screen', 0, 'e'); k.s(0.5, 2.17, 0.43, 0.14, 0.04, 0.012, 'led2', 0, 'e');
    return out(k, [[0, 0, 1.5, 0.85]], [A('staff', 0, 0.8, PI, 'stand')]);
  }, { group: 'lab' });

  P.define('labFridge', function (o, rng) {
    var k = kit(), i, cols = ['medical', 'brand2', 'white', 'cushion', 'paper', 'brand'];
    k.s(0, 0, -0.02, 0.8, 1.95, 0.7, 'cab');
    k.s(0, 0.4, 0.33, 0.68, 1.36, 0.02, 'shade'); k.s(0, 1.73, 0.345, 0.62, 0.02, 0.02, 'led2', 0, 'e');      // lit inside, seen through the glass door
    for (i = 0; i < 4; i++) {
      if (i) k.s(0, 0.4 + i * 0.335 - 0.02, 0.343, 0.66, 0.02, 0.016, 'metal');
      k.s(-0.15 + rng.range(-0.04, 0.04), 0.4 + i * 0.335, 0.345, 0.24, 0.12 + 0.1 * rng(), 0.022, cols[(i + rng.int(0, 2)) % 6]);
      k.s(0.16 + rng.range(-0.04, 0.04), 0.4 + i * 0.335, 0.345, 0.22, 0.1 + 0.12 * rng(), 0.022, cols[(i * 2 + 3 + rng.int(0, 2)) % 6]);
    }
    k.s(0, 0.36, 0.368, 0.74, 1.44, 0.016, 'glass', 0, 'g');
    k.s(0.33, 0.86, 0.385, 0.025, 0.5, 0.025, 'frame');
    k.s(0.16, 1.84, 0.333, 0.3, 0.07, 0.012, 'led2', 0, 'e');                  // temperature read-out
    return out(k, [[0, 0, 0.8, 0.75]], []);
  }, { group: 'lab' });

  P.define('analyzer', function (o, rng) {
    var k = kit(), i, a;
    k.s(0, 0, 0, 1.2, 0.75, 0.78, 'white');
    k.s(-0.3, 0.05, 0.39, 0.57, 0.66, 0.02, 'cab'); k.s(0.3, 0.05, 0.39, 0.57, 0.66, 0.02, 'cab');
    k.s(0, 0.75, -0.04, 1.2, 0.5, 0.7, 'white'); k.s(0, 0.74, 0.32, 1.2, 0.03, 0.02, 'led2', 0, 'e');
    k.s(-0.24, 1.25, -0.06, 0.46, 0.05, 0.46, 'frame', 0, 'cy');               // sample wheel under a tinted hood
    for (i = 0; i < 4; i++) { a = i * H + 0.4; k.s(-0.24 + Math.sin(a) * 0.15, 1.3, -0.06 + Math.cos(a) * 0.15, 0.06, 0.09, 0.06, i % 2 ? 'brand2' : 'medical', 0, 'cy'); }
    k.s(-0.24, 1.25, -0.06, 0.62, 0.26, 0.56, 'glass', 0, 'g');
    k.s(0.4, 1.25, -0.2, 0.04, 0.2, 0.04, 'frame');                            // touch screen on a post
    screen(k, 0.36, -0.16, 1.4, 0.44, 0.28, -0.2);
    k.s(-0.1, 0.9, 0.33, 0.5, 0.05, 0.12, 'metal');                            // loading tray with a rack
    k.s(-0.1, 0.95, 0.33, 0.4, 0.06, 0.08, 'medical');
    return out(k, [[0, 0, 1.2, 0.8]], [A('staff', 0, 0.75, PI, 'stand')]);
  }, { group: 'lab' });

  P.define('gasCylinders', function (o, rng) {
    var k = kit(), sx, x;
    k.s(0, 0, 0, 0.6, 0.04, 0.3, 'frame');
    k.s(0, 0.04, -0.135, 0.6, 1.1, 0.03, 'cab');
    for (sx = -1; sx <= 1; sx += 2) {
      x = sx * 0.14;
      k.s(x, 0.04, 0.01, 0.23, 1.2, 0.23, sx < 0 ? 'steel' : 'lock1', 0, 'cy');
      k.s(x, 1.24, 0.01, 0.16, 0.1, 0.16, sx < 0 ? 'white' : 'brand2', 0, 'cy');
      k.s(x, 1.34, 0.01, 0.07, 0.1, 0.07, 'brand3', 0, 'cy');
    }
    k.s(0, 0.85, 0.01, 0.56, 0.04, 0.27, 'frame');                             // strap
    return out(k, [[0, 0, 0.6, 0.3]], []);
  }, { group: 'lab' });

  /* ================================================================== store: a flagship, not a warehouse with tills */
  /* each level keeps to one family of colours, light runs under the top board */
  P.define('shelfGondola', function (o, rng) {
    var len = Math.round(num(o.len, 3, 1, 10) * 100) / 100, k = kit(), sd, n1 = Math.max(2, Math.min(5, Math.round(len * 1.2))), n2 = Math.max(1, Math.min(4, Math.round(len * 0.9))), x0 = -len / 2 + 0.06, x1 = len / 2 - 0.06, last = '';
    var fam = rng.pick([['sofa2', 'white', 'paper', 'seat'], ['cushion', 'paper', 'brand2', 'white'], ['felt', 'paper', 'lock2', 'white'], ['sofa', 'sofa2', 'paper', 'brand']]);
    k.s(0, 0, 0, len, 0.12, 0.96, 'frame');                                    // base, spine and a wooden top
    k.s(0, 0.12, 0, len - 0.02, 1.52, 0.05, 'slat');
    k.s(0, 1.64, 0, len, 0.04, 0.3, 'wood');
    for (sd = -1; sd <= 1; sd += 2) {                                          // shelves step back toward the top, so every level shows from above
      k.s(0, 0.63, sd * 0.205, len, 0.03, 0.36, 'wood'); k.s(0, 1.13, sd * 0.165, len, 0.03, 0.28, 'wood');
      k.s(0, 1.625, sd * 0.13, len - 0.06, 0.016, 0.025, 'led', 0, 'e'); k.s(0, 0.615, sd * 0.375, len - 0.06, 0.016, 0.02, 'led', 0, 'e');
      last = row(k, rng, x0, x1, 0.12, sd * 0.265, 0.4, 0.42, n1, fam, 0.08, last, sd);
      last = row(k, rng, x0, x1, 0.66, sd * 0.2, 0.3, 0.36, n1, fam, 0.08, last, sd);
      last = row(k, rng, x0, x1, 1.16, sd * 0.155, 0.22, 0.32, n2, fam, 0.08, last, sd);
    }
    if (rng.chance(0.4)) trough(k, rng, len * 0.22, 1.68, 0, Math.min(1.2, len * 0.45), 0.2, 0.24);
    return out(k, [[0, 0, len, 1.0]], [], [len, 1.0, 1.7]);
  }, { group: 'store', variants: [{ len: 2 }, { len: 5 }] });

  P.define('shelfWall', function (o, rng) {
    var k = kit(), y = [0.14, 0.56, 0.96, 1.36], dp = [0.42, 0.38, 0.34, 0.3], i, last = '';
    k.s(0, 0, -0.225, 2.0, 2.1, 0.05, 'slat');
    k.s(-0.985, 0, 0, 0.03, 2.1, 0.5, 'frame'); k.s(0.985, 0, 0, 0.03, 2.1, 0.5, 'frame');
    k.s(0, 0, 0.01, 1.94, 0.12, 0.46, 'frame');
    for (i = 1; i < 4; i++) { k.s(0, y[i] - 0.03, -0.2 + dp[i] / 2 + 0.01, 1.94, 0.03, dp[i], 'wood'); k.s(0, y[i] - 0.045, -0.19 + dp[i], 1.9, 0.016, 0.02, 'led', 0, 'e'); }
    k.s(0, 1.86, 0.2, 2.0, 0.24, 0.05, 'brand'); k.s(0, 1.845, 0.2, 1.94, 0.016, 0.03, 'led', 0, 'e');      // sign band with light under it
    k.s(-0.5, 1.94, 0.228, 0.7, 0.08, 0.012, 'paper', 0, 'e');
    for (i = 0; i < 4; i++) last = row(k, rng, -0.92, 0.92, y[i], -0.2 + dp[i] / 2 - 0.01, dp[i] - 0.06, i === 3 ? 0.4 : 0.34, 3, GOODS, 0.09, last);
    return out(k, [[0, 0, 2.0, 0.5]], []);
  }, { group: 'store' });

  P.define('displayTable', function (o, rng) {
    var k = kit(), T = 0.75, cloth = ['sofa', 'sofa2', 'cushion', 'felt', 'seat2', 'paper', 'brand'], spots = [[-0.52, 0.22], [-0.08, 0.28], [0.42, 0.24], [0.56, -0.24]], i, j, n, c = rng.int(0, 6);
    k.s(0, 0.71, 0, 1.6, 0.04, 1.0, 'wood');
    k.s(-0.6, 0, 0, 0.26, 0.71, 0.8, 'slat'); k.s(0.6, 0, 0, 0.26, 0.71, 0.8, 'slat');
    k.s(0, 0.695, 0.46, 1.5, 0.016, 0.02, 'led', 0, 'e');
    k.s(-0.1, T, -0.22, 0.7, 0.16, 0.4, 'stone');                              // a stone riser with three things worth a look
    k.s(-0.3, T + 0.16, -0.22, 0.18, 0.24, 0.18, 'brand2', 0, 'cy'); k.s(0.0, T + 0.16, -0.2, 0.22, 0.13, 0.18, 'paper', -0.1);
    sprig(k, rng, 0.17, -0.26, T + 0.16, 1.2);
    for (i = 0; i < 4; i++) {                                                  // piles of folded textiles
      n = rng.int(2, 3);
      for (j = 0; j < n; j++) k.s(spots[i][0], T + j * 0.05, spots[i][1], 0.32, 0.048, 0.4, cloth[(c + i * 2 + j) % 7], i === 3 ? H + rng.range(-0.05, 0.05) : rng.range(-0.05, 0.05));
    }
    return out(k, [[0, 0, 1.6, 1.0]], []);
  }, { group: 'store' });

  P.define('displaySofa', function (o, rng) {
    var k = kit(), s = kit(), c = rng.pick([['sofa', 'cushion'], ['sofa2', 'sofa'], ['cushion', 'sofa2']]);
    k.s(0, 0, 0, 2.14, 0.06, 1.04, 'rug');                                     // it stands on a low soft stage, with a price card
    sofaBody(s, 2.0, 0.9, 3, c[0], c[0]);
    s.s(-0.62, 0.44, -0.14, 0.36, 0.3, 0.11, c[1], 0.25); s.s(0.6, 0.44, -0.13, 0.32, 0.27, 0.11, 'paper', -0.3);
    s.s(0.9, 0.52, 0.12, 0.22, 0.02, 0.5, c[1]); s.s(1.01, 0.24, 0.12, 0.02, 0.3, 0.5, c[1]);      // a throw over one arm
    s.s(0.05, 0.44, 0.2, 0.03, 0.18, 0.14, 'paper', 0.5);
    k.add(s.b, 0, 0, 0, 0.06);
    return out(k, [[0, 0, 2.0, 0.9]], [], [2.14, 1.04]);
  }, { group: 'store' });

  P.define('displayBed', function (o, rng) {
    var k = kit(), c = rng.pick([['sofa2', 'cushion'], ['felt', 'sofa'], ['paper', 'cushion']]);
    k.s(0, 0.08, 0, 1.6, 0.2, 2.1, 'wood'); k.s(0, 0, 0, 1.3, 0.08, 1.8, 'led', 0, 'e');
    k.s(0, 0, -1.02, 1.64, 1.05, 0.08, 'slat');                                // headboard
    k.s(0, 0.28, 0.03, 1.5, 0.2, 1.98, 'white');
    k.s(0, 0.48, 0.35, 1.54, 0.07, 1.36, c[0]);                                // duvet, sheet folded back, runner across the foot
    k.s(0, 0.48, -0.4, 1.54, 0.08, 0.16, 'white');
    k.s(0, 0.55, 0.78, 1.56, 0.03, 0.34, c[1]);
    k.s(-0.38, 0.48, -0.72, 0.62, 0.12, 0.38, 'paper', 0.05); k.s(0.38, 0.48, -0.72, 0.62, 0.12, 0.38, 'paper', -0.04);
    k.s(0.02, 0.56, -0.6, 0.4, 0.26, 0.1, c[1], 0.1);
    k.s(0.5, 0.55, 0.3, 0.16, 0.012, 0.22, 'paper', 0.3);                      // price card
    return out(k, [[0, 0, 1.6, 2.1]], []);
  }, { group: 'store' });

  /* a poster of light, both sides */
  P.define('promoStand', function (o, rng) {
    var k = kit(), sd, z;
    k.s(0, 0, 0, 0.8, 0.3, 0.5, 'planter'); k.s(0, 0.26, 0, 0.72, 0.2, 0.44, 'leaf'); k.s(0.2, 0.3, 0.1, 0.3, 0.3, 0.26, 'leaf2', 0.2); k.s(-0.22, 0.3, -0.1, 0.26, 0.26, 0.24, 'leaf2', -0.2);
    k.s(0, 0.3, 0, 0.74, 1.54, 0.08, 'frame');
    for (sd = -1; sd <= 1; sd += 2) {                                          // a field of colour, a product, two lines
      z = sd * 0.042;
      k.s(0, 0.56, z, 0.68, 1.24, 0.012, 'brand', 0, 'e');
      k.s(0.06 * sd, 0.72, z + sd * 0.006, 0.34, 0.44, 0.012, 'brand2', 0, 'e');
      k.s(-0.04 * sd, 1.52, z + sd * 0.006, 0.5, 0.12, 0.012, 'paper', 0, 'e'); k.s(-0.12 * sd, 1.38, z + sd * 0.006, 0.34, 0.05, 0.012, 'paper', 0, 'e');
    }
    return out(k, [[0, 0, 0.8, 0.8]], [], [0.8, 0.8]);
  }, { group: 'store' });

  /* +z is the handle end, where the shopper pushes */
  P.define('cartShopping', function (o, rng) {
    var k = kit(), sx, sz;
    for (sx = -1; sx <= 1; sx += 2) {
      for (sz = -1; sz <= 1; sz += 2) k.s(sx * 0.22, 0, sz * 0.34, 0.04, 0.12, 0.12, 'rubber', 0, 'cx');
      k.s(sx * 0.24, 0.16, 0.38, 0.03, 0.82, 0.03, 'frame');
      k.s(sx * 0.25, 0.5, -0.04, 0.02, 0.38, 0.8, 'steel', 0, 'g');            // basket sides read as mesh
      k.s(sx * 0.25, 0.88, -0.04, 0.03, 0.025, 0.82, 'frame');
    }
    k.s(0, 0.12, 0, 0.5, 0.04, 0.84, 'frame');
    k.s(0, 0.16, -0.3, 0.06, 0.34, 0.06, 'frame');
    k.s(0, 0.5, -0.04, 0.5, 0.03, 0.8, 'frame');
    k.s(0, 0.5, -0.44, 0.5, 0.38, 0.02, 'steel', 0, 'g'); k.s(0, 0.5, 0.36, 0.5, 0.38, 0.02, 'steel', 0, 'g');
    k.s(0, 0.96, 0.42, 0.56, 0.04, 0.04, 'brand');
    k.s(-0.08, 0.53, -0.2, 0.2, 0.22, 0.16, 'cardboard', 0.2);                 // shopping
    k.s(0.1, 0.53, 0.05, 0.14, 0.3, 0.14, 'leaf2');
    k.s(-0.06, 0.53, 0.2, 0.22, 0.12, 0.14, 'brand2', -0.2);
    return out(k, [[0, 0, 0.6, 0.95]], []);
  }, { group: 'store' });

  P.define('fittingRoom', function (o, rng) {
    var k = kit(), i, col = rng.pick(['sofa', 'cushion', 'sofa2']);
    k.s(0, 0, 0.03, 1.08, 0.02, 1.14, 'rug');
    k.s(0, 0, -0.57, 1.2, 2.05, 0.06, 'slat');
    k.s(-0.57, 0, 0.03, 0.06, 2.05, 1.14, 'slat'); k.s(0.57, 0, 0.03, 0.06, 2.05, 1.14, 'slat');
    k.s(0, 2.02, 0.56, 1.2, 0.03, 0.03, 'brand3');                             // curtain on a rail, drawn most of the way
    for (i = 0; i < 3; i++) k.s(-0.42 + i * 0.24, 0.1, 0.56 + (i % 2 ? 0.025 : -0.025), 0.25, 1.92, 0.05, col);
    k.s(0.08, 0.3, -0.535, 0.5, 1.5, 0.02, 'glass');                           // a mirror between two bars of light
    k.s(-0.2, 0.3, -0.53, 0.03, 1.5, 0.02, 'led', 0, 'e'); k.s(0.36, 0.3, -0.53, 0.03, 1.5, 0.02, 'led', 0, 'e');
    k.s(0.32, 0.02, -0.26, 0.4, 0.4, 0.4, 'cushion', 0, 'cy');                 // a round stool
    k.s(0.5, 0.9, 0, 0.05, 0.62, 0.3, 'sofa'); k.s(0.5, 1.0, 0.27, 0.05, 0.52, 0.22, 'cushion');      // two garments
    return out(k, [[0, 0, 1.2, 1.2]], [], [1.2, 1.2]);
  }, { group: 'store' });

  /* ==== END: more groups are added above this line ==== */
})(typeof window !== 'undefined' ? window : globalThis);
