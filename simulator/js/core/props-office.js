/* Cutaway: prop kit A. Offices, customer halls, care, labs and shops (Catalog A in docs/PROPS_SPEC.md).
   Every prop is a function (opts, rng) -> { boxes, foot, anchors } in local space: centered on the origin,
   +z is the front (the side of the person using it), the floor is y = 0. Flat-colored boxes and 8-sided
   prisms in palette keys only. Works in a browser and in node. */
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
  var SPINES = ['fabric', 'fabric2', 'dark', 'mid', 'woodDark', 'hazard', 'brand', 'paper', 'medical', 'brand2'];
  var GOODS = ['fabric', 'fabric2', 'paper', 'cardboard', 'medical', 'hazard', 'brand2', 'brand', 'mid', 'white', 'woodDark'];
  var PACKS = ['white', 'paper', 'medical', 'light', 'hazard', 'brand2', 'white', 'fabric', 'safety', 'paper'];
  var MUGS = ['white', 'brand2', 'hazard', 'medical', 'dark', 'brand'];

  /* swivel chair: 5 boxes, 7 with arms */
  function swivel(col, arms, tall) {
    var k = kit();
    k.s(0, 0, 0, 0.5, 0.05, 0.5, 'black', 0, 'cy');
    k.s(0, 0.05, 0, 0.07, 0.33, 0.07, 'metal', 0, 'cy');
    k.s(0, 0.38, 0, 0.46, 0.09, 0.46, col);
    k.s(0, 0.4, -0.25, 0.08, 0.26, 0.04, 'black');
    k.s(0, 0.54, -0.23, 0.42, tall ? 0.64 : 0.5, 0.08, col);
    if (arms) { k.s(-0.26, 0.47, 0.01, 0.05, 0.2, 0.3, 'black'); k.s(0.26, 0.47, 0.01, 0.05, 0.2, 0.3, 'black'); }
    return k.b;
  }
  /* visitor chair on runners: 4 boxes */
  function sled(col, frame) {
    var k = kit();
    k.s(0, 0.4, 0.01, 0.44, 0.06, 0.44, col);
    k.s(0, 0.46, -0.2, 0.44, 0.44, 0.05, col);
    k.s(-0.2, 0, 0, 0.035, 0.4, 0.42, frame || 'metal'); k.s(0.2, 0, 0, 0.035, 0.4, 0.42, frame || 'metal');
    return k.b;
  }
  /* conference chair on one foot: 3 boxes */
  function pedestal(col) {
    var k = kit();
    k.s(0, 0, 0, 0.16, 0.41, 0.16, 'dark', 0, 'cy');
    k.s(0, 0.41, 0.01, 0.46, 0.07, 0.46, col);
    k.s(0, 0.48, -0.21, 0.44, 0.42, 0.06, col);
    return k.b;
  }
  /* round stool: 3 boxes */
  function stoolBoxes(col) {
    var k = kit();
    k.s(0, 0, 0, 0.34, 0.03, 0.34, 'dark', 0, 'cy');
    k.s(0, 0.03, 0, 0.07, 0.47, 0.07, 'metal', 0, 'cy');
    k.s(0, 0.5, 0, 0.36, 0.05, 0.36, col, 0, 'cy');
    return k.b;
  }
  /* a flat screen: dark back and glowing face. ry turns it about its own center. */
  function screen(k, x, z, y0, w, h, ry) {
    var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
    k.s(x, y0, z, w, h, 0.035, 'black', ry);
    k.s(x + s * 0.02, y0 + 0.02, z + c * 0.02, w - 0.04, h - 0.04, 0.012, 'screen', ry, 'e');
  }
  /* a screen on a neck, standing on y0; foot adds its own base plate */
  function monitor(k, x, z, y0, w, h, ry, foot) {
    var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
    screen(k, x, z, y0 + 0.12, w, h, ry);
    k.s(x - s * 0.03, y0, z - c * 0.03, 0.05, 0.16, 0.04, 'dark', ry);
    if (foot) k.s(x - s * 0.02, y0, z - c * 0.02, 0.22, 0.012, 0.16, 'dark', ry);
  }
  function laptop(k, x, z, y0, ry) {
    var c = Math.cos(ry || 0), s = Math.sin(ry || 0);
    k.s(x, y0, z, 0.32, 0.016, 0.22, 'metal', ry);
    k.s(x - s * 0.105, y0 + 0.01, z - c * 0.105, 0.32, 0.2, 0.014, 'dark', ry);
    k.s(x - s * 0.096, y0 + 0.024, z - c * 0.096, 0.29, 0.17, 0.008, 'screen', ry, 'e');
  }
  function keyboard(k, x, z, y0, ry) { k.s(x, y0, z, 0.42, 0.018, 0.14, 'dark', ry); }
  function mug(k, rng, x, z, y0) { k.s(x, y0, z, 0.08, 0.09, 0.08, rng.pick(MUGS), 0, 'cy'); }
  /* a small plant in a pot: 2 boxes */
  function sprig(k, rng, x, z, y0, s) {
    s = s || 1;
    k.s(x, y0, z, 0.13 * s, 0.11 * s, 0.13 * s, 'pot', 0, 'cy');
    k.s(x, y0 + 0.1 * s, z, 0.2 * s, 0.18 * s, 0.2 * s, 'plant', rng.range(0, H));
    if (s > 1.1) k.s(x + 0.02, y0 + 0.26 * s, z - 0.01, 0.12 * s, 0.1 * s, 0.12 * s, 'plant', rng.range(0, H));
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

  /* ================================================================== office: desks */
  P.define('desk', function (o, rng) {
    var k = kit(), n = Math.round(num(o.monitors, 1, 1, 3)), T = 0.74, r;
    k.s(0, 0.7, 0, 1.6, 0.04, 0.8, 'wood');
    k.s(-0.75, 0, 0, 0.05, 0.7, 0.72, 'light'); k.s(0.75, 0, 0, 0.05, 0.7, 0.72, 'light');
    k.s(0, T, -0.385, 1.6, 0.3, 0.03, 'fabric');                               // low screen along the back edge
    if (n === 1) monitor(k, 0, -0.2, T, 0.58, 0.36, 0, true);
    else if (n === 2) { monitor(k, -0.29, -0.2, T, 0.54, 0.34, 0.16); monitor(k, 0.29, -0.2, T, 0.54, 0.34, -0.16); k.s(0, T, -0.23, 0.72, 0.012, 0.14, 'dark'); }
    else { monitor(k, -0.5, -0.17, T, 0.46, 0.32, 0.34); monitor(k, 0, -0.23, T, 0.48, 0.32, 0); monitor(k, 0.5, -0.17, T, 0.46, 0.32, -0.34); }
    keyboard(k, -0.03, 0.14, T);
    k.s(0.29, T, 0.15, 0.06, 0.022, 0.1, 'black');
    if (o.papers) {
      k.s(-0.54, T, 0.12, 0.22, 0.012, 0.3, 'paper', rng.range(-0.3, 0.3));
      k.s(-0.5, T + 0.012, 0.08, 0.22, 0.01, 0.3, 'paper', rng.range(-0.5, 0.5));
      if (n < 3) { k.s(-0.6, T, -0.2, 0.26, 0.06, 0.2, 'dark'); k.s(-0.6, T + 0.06, -0.2, 0.22, 0.02, 0.17, 'paper', 0.06); }
    }
    if (o.laptop) laptop(k, 0.54, 0.12, T, -0.35);
    r = rng();
    if (r < 0.6) mug(k, rng, o.laptop ? -0.7 : 0.66, 0.31, T);
    if (r > 0.4 && r < 0.8 && n < 3) sprig(k, rng, 0.68, -0.26, T);
    k.add(swivel('dark'), 0, 0.62, PI + rng.range(-0.15, 0.15));
    return out(k, [[0, 0, 1.6, 0.8]], [A('staff', 0, 0.62, PI, 'sit')]);
  }, { group: 'office', variants: [{ monitors: 2 }, { monitors: 3, laptop: true }, { monitors: 1, papers: true, laptop: true }] });

  P.define('deskCall', function (o, rng) {
    var k = kit(), T = 0.74;
    k.s(0, 0.7, 0, 1.3, 0.04, 0.75, 'wood');
    k.s(-0.6, 0, 0.02, 0.05, 0.7, 0.66, 'light'); k.s(0.6, 0, 0.02, 0.05, 0.7, 0.66, 'light');
    k.s(0, 0.45, -0.36, 1.31, 0.75, 0.04, 'fabric');                           // acoustic screens: back and two sides
    k.s(-0.635, 0.45, -0.1, 0.04, 0.75, 0.55, 'fabric'); k.s(0.635, 0.45, -0.1, 0.04, 0.75, 0.55, 'fabric');
    monitor(k, -0.1, -0.17, T, 0.52, 0.33, 0.08, true);
    keyboard(k, -0.1, 0.15, T);
    k.s(0.36, T, 0.1, 0.17, 0.035, 0.22, 'dark');                              // phone with lit line keys
    k.s(0.36, T + 0.03, 0.06, 0.11, 0.012, 0.08, 'screen', 0, 'e');
    k.s(0.42, T, -0.2, 0.11, 0.015, 0.11, 'dark', 0, 'cy');                    // headset on its stand
    k.s(0.42, T, -0.2, 0.02, 0.25, 0.02, 'metal');
    k.s(0.42, T + 0.235, -0.2, 0.19, 0.03, 0.05, 'black');
    k.s(0.335, T + 0.13, -0.2, 0.04, 0.11, 0.07, 'black'); k.s(0.505, T + 0.13, -0.2, 0.04, 0.11, 0.07, 'black');
    k.add(swivel('dark'), 0, 0.6, PI + rng.range(-0.15, 0.15));
    return out(k, [[0, 0, 1.3, 0.75]], [A('staff', 0, 0.6, PI, 'sit')]);
  }, { group: 'office' });

  P.define('deskTrading', function (o, rng) {
    var k = kit(), T = 0.75, r, sx;
    k.s(0, 0.7, 0, 1.8, 0.05, 0.85, 'mid');
    k.s(0, 0, -0.33, 1.7, 0.7, 0.16, 'light');                                 // cable spine
    k.s(-0.86, 0, 0.04, 0.06, 0.7, 0.72, 'dark'); k.s(0.86, 0, 0.04, 0.06, 0.7, 0.72, 'dark');
    for (sx = -1; sx <= 1; sx += 2) for (r = 0; r < 2; r++) screen(k, sx * 0.31, -0.2, T + 0.1 + r * 0.36, 0.6, 0.33, -sx * 0.14);
    k.s(0, T, -0.26, 0.1, 0.82, 0.06, 'dark');                                 // mast, its foot and the arm that carries four screens
    k.s(0, T, -0.24, 0.5, 0.014, 0.2, 'dark');
    k.s(0, T + 0.4, -0.243, 0.92, 0.09, 0.03, 'dark');
    keyboard(k, -0.12, 0.17, T);
    k.s(0.52, T, 0.12, 0.36, 0.05, 0.26, 'dark');                              // dealer board with lit keys and a handset
    k.s(0.5, T + 0.044, 0.15, 0.26, 0.012, 0.1, 'screen', 0, 'e');
    k.s(0.66, T + 0.05, 0.12, 0.05, 0.03, 0.22, 'black');
    k.add(swivel('dark'), 0, 0.65, PI + rng.range(-0.15, 0.15));
    return out(k, [[0, 0, 1.8, 0.85]], [A('staff', 0, 0.65, PI, 'sit')]);
  }, { group: 'office' });

  P.define('deskExec', function (o, rng) {
    var k = kit(), T = 0.76;
    k.s(0, 0.7, 0, 2.1, 0.06, 1.0, 'woodDark');
    k.s(-0.78, 0, 0, 0.46, 0.7, 0.9, 'woodDark'); k.s(0.78, 0, 0, 0.46, 0.7, 0.9, 'woodDark');
    k.s(0, 0.12, -0.4, 1.12, 0.58, 0.04, 'woodDark');                          // modesty panel
    k.s(-0.05, T, 0.14, 0.78, 0.012, 0.5, 'dark');                             // leather pad
    k.s(-0.12, T + 0.012, 0.16, 0.22, 0.01, 0.3, 'paper', rng.range(-0.2, 0.2));
    k.s(0.8, 0, 0.7, 0.5, 0.67, 0.4, 'wood');                                  // side return on the staff side, lower than the desk
    k.s(0.8, 0.67, 0.72, 0.3, 0.07, 0.22, 'fabric2', 0.1);                     // a few files on it
    monitor(k, 0.48, -0.1, T, 0.56, 0.35, -0.38);
    keyboard(k, 0.36, 0.2, T, -0.38);
    k.s(0, T, -0.43, 0.36, 0.07, 0.05, 'brand2');                              // brass name plate toward the guests
    k.s(-0.82, T, -0.3, 0.03, 0.3, 0.03, 'brand2');                            // banker's lamp
    k.s(-0.82, T + 0.28, -0.28, 0.3, 0.08, 0.12, 'medical');
    k.s(-0.82, T + 0.262, -0.28, 0.24, 0.02, 0.08, 'lamp', 0, 'e');
    k.add(swivel('black', true, true), 0, 0.78, PI + rng.range(-0.1, 0.1));
    k.add(pedestal('fabric2'), -0.5, -0.95, rng.range(-0.12, 0.12));
    k.add(pedestal('fabric2'), 0.5, -0.95, rng.range(-0.12, 0.12));
    return out(k, [[0, 0, 2.1, 1.0], [0.8, 0.7, 0.5, 0.4]],
      [A('staff', 0, 0.78, PI, 'sit'), A('visitor', -0.5, -0.95, 0, 'sit'), A('visitor', 0.5, -0.95, 0, 'sit')]);
  }, { group: 'office' });

  P.define('deskStanding', function (o, rng) {
    var k = kit(), T = 1.05, sx;
    k.s(0, 1.01, 0, 1.5, 0.04, 0.75, 'wood');
    for (sx = -1; sx <= 1; sx += 2) {
      k.s(sx * 0.6, 0, 0, 0.09, 0.03, 0.68, 'dark');                           // foot, lower and upper column
      k.s(sx * 0.6, 0.03, 0, 0.1, 0.5, 0.1, 'dark');
      k.s(sx * 0.6, 0.53, 0, 0.065, 0.4, 0.065, 'metal');
    }
    k.s(0, 0.93, 0, 1.28, 0.08, 0.12, 'dark');                                 // lifting beam under the top
    monitor(k, -0.16, -0.2, T, 0.6, 0.36, 0, true);
    keyboard(k, -0.16, 0.16, T);
    k.s(0.18, T, 0.17, 0.06, 0.022, 0.1, 'black');
    laptop(k, 0.48, 0.02, T, -0.3);
    if (rng.chance(0.6)) mug(k, rng, -0.62, 0.24, T);
    k.s(0, 0, 0.62, 0.8, 0.02, 0.5, 'rubber');                                 // standing mat instead of a chair
    return out(k, [[0, 0, 1.5, 0.75]], [A('staff', 0, 0.6, PI, 'stand')]);
  }, { group: 'office' });

  /* ================================================================== office: tables */
  P.define('tableMeeting', function (o, rng) {
    var seats = Math.round(num(o.seats, 6, 2, 16)); if (seats % 2) seats++;
    var n = seats / 2, L = n * 0.75 + 0.5, k = kit(), board = seats >= 12, anchors = [], i, x, T = 0.74;
    var col = board ? 'dark' : rng.pick(['fabric', 'fabric', 'mid', 'fabric2']);
    k.s(0, 0.69, 0, L, 0.05, 1.2, board ? 'woodDark' : 'wood');
    if (board) {
      k.s(0, 0, 0, L - 1.6, 0.69, 0.5, 'dark');                                // the boardroom table stands on one long plinth
      k.s(0, T, 0, L - 1.3, 0.012, 0.34, 'wood');                              // with an inlay down the middle
      k.s(0, T + 0.012, 0, 0.24, 0.04, 0.24, 'black', 0, 'cy');
    } else {
      k.s(-(L / 2 - 0.55), 0, 0, 0.1, 0.69, 0.72, 'dark'); k.s(L / 2 - 0.55, 0, 0, 0.1, 0.69, 0.72, 'dark');
      k.s(0, T, 0, 0.5, 0.014, 0.14, 'dark');                                  // power strip and speakerphone
      k.s(L > 2.2 ? 0.55 : 0, T, L > 2.2 ? 0 : 0.26, 0.2, 0.04, 0.2, 'black', 0, 'cy');
      if (seats <= 8) {                                                        // someone left a laptop and two cups
        laptop(k, -(n - 1) / 2 * 0.75, 0.32, T, rng.range(-0.15, 0.15));
        mug(k, rng, (n - 1) / 2 * 0.75 - 0.24, -0.34, T); mug(k, rng, (n - 1) / 2 * 0.75 + 0.22, 0.3, T);
      }
    }
    for (i = 0; i < n; i++) {
      x = (i - (n - 1) / 2) * 0.75;
      k.add(pedestal(col), x, -0.88, rng.range(-0.12, 0.12));
      k.add(pedestal(col), x, 0.88, PI + rng.range(-0.12, 0.12));
      anchors.push(A('seat', x, -0.88, 0, 'sit'), A('seat', x, 0.88, PI, 'sit'));
      if (!board && seats <= 10 && i > 0 && rng.chance(0.45)) k.s(x + 0.04, T, (i % 2 ? 1 : -1) * 0.36, 0.21, 0.01, 0.3, 'paper', rng.range(-0.3, 0.3));
    }
    return out(k, [[0, 0, L, 1.2]], anchors);
  }, { group: 'office', variants: [{ seats: 4 }, { seats: 8 }, { seats: 10 }, { seats: 12 }] });

  P.define('tableRound', function (o, rng) {
    var k = kit(), T = 0.74, i, a, col = rng.pick(['fabric2', 'fabric', 'mid']), anchors = [];
    k.s(0, 0.69, 0, 1.2, 0.05, 1.2, 'wood', 0, 'cy');
    k.s(0, 0.03, 0, 0.14, 0.66, 0.14, 'metal', 0, 'cy');
    k.s(0, 0, 0, 0.62, 0.03, 0.62, 'dark', 0, 'cy');
    for (i = 0; i < 4; i++) {
      a = i * H;                                                               // chair i stands on the side the angle points to and faces the center
      k.add(sled(col, 'dark'), Math.sin(a) * 0.86, Math.cos(a) * 0.86, a + PI + rng.range(-0.12, 0.12));
      anchors.push(A('seat', Math.sin(a) * 0.86, Math.cos(a) * 0.86, a + PI, 'sit'));
    }
    mug(k, rng, 0.22, 0.3, T); mug(k, rng, -0.3, -0.18, T);
    k.s(0.05, T, -0.05, 0.24, 0.05, 0.24, 'white', 0, 'cy');
    return out(k, [[0, 0, 1.2, 1.2]], anchors);
  }, { group: 'office' });

  P.define('tableStudio', function (o, rng) {
    var k = kit(), T = 0.92, i, sw = ['brand', 'hazard', 'brand2', 'medical'], anchors = [];
    var spots = [[-0.85, 1], [0.85, -1], [0.85, 1], [-0.85, -1], [0, 1], [0, -1]];
    k.s(0, 0.86, 0, 2.6, 0.06, 1.2, 'wood');
    k.s(-1.05, 0, 0, 0.08, 0.86, 1.0, 'light'); k.s(1.05, 0, 0, 0.08, 0.86, 1.0, 'light');   // trestle ends and a low shelf
    k.s(0, 0.3, 0, 2.02, 0.04, 0.7, 'light');
    k.s(-0.35, 0.34, 0.08, 1.0, 0.1, 0.1, 'paper', 0, 'cx');                   // rolls of paper on the shelf
    k.s(0.3, 0.34, -0.12, 0.9, 0.1, 0.1, 'fabric2', 0, 'cx');
    k.s(-0.68, T, 0.04, 0.92, 0.012, 0.62, 'medical');                         // cutting mat with a sheet
    k.s(-0.62, T + 0.012, 0.06, 0.42, 0.008, 0.3, 'paper', rng.range(-0.3, 0.3));
    k.s(0.24, T, -0.2, 0.52, 0.03, 0.42, 'white');                             // a massing model
    k.s(0.12, T + 0.03, -0.27, 0.14, 0.2, 0.14, 'white');
    k.s(0.33, T + 0.03, -0.13, 0.2, 0.1, 0.16, 'light');
    k.s(0.38, T + 0.03, -0.31, 0.1, 0.3, 0.1, 'white');
    k.s(0.98, T, 0.3, 0.5, 0.07, 0.07, 'paper', 0.5, 'cx');                    // a roll of drawings
    for (i = 0; i < 3; i++) k.s(0.06 + i * 0.14, T, 0.34, 0.11, 0.012, 0.17, sw[(i + rng.int(0, 3)) % 4], 0.12 * i - 0.1);   // material swatches
    laptop(k, 0.95, -0.25, T, -0.4);
    k.s(-0.12, T, 0.42, 0.08, 0.11, 0.08, 'dark', 0, 'cy');                    // pencil cup
    for (i = 0; i < 6; i++) {
      k.add(stoolBoxes('woodDark'), spots[i][0], spots[i][1] * 0.88, 0);
      anchors.push(A('staff', spots[i][0], spots[i][1] * 0.88, spots[i][1] > 0 ? PI : 0, 'sit'));
    }
    return out(k, [[0, 0, 2.6, 1.2]], anchors);
  }, { group: 'office' });

  /* ================================================================== office: seating */
  P.define('chair', function (o, rng) {
    var k = kit(); k.add(sled(rng.pick(['fabric', 'dark', 'fabric2']), 'metal'), 0, 0, 0);
    return out(k, [], [A('seat', 0, 0, 0, 'sit')]);
  }, { group: 'office' });

  P.define('stool', function (o, rng) {
    var k = kit(); k.add(stoolBoxes(rng.pick(['wood', 'woodDark', 'dark'])), 0, 0, 0);
    k.s(0, 0.2, 0, 0.27, 0.02, 0.27, 'metal', 0, 'cy');                        // foot ring
    return out(k, [], [A('seat', 0, 0, 0, 'sit')]);
  }, { group: 'office' });

  P.define('armchair', function (o, rng) {
    var k = kit(), c = rng.pick([['fabric2', 'fabric'], ['fabric', 'fabric2'], ['fabric2', 'brand2']]);
    k.s(0, 0, 0, 0.73, 0.12, 0.73, 'dark');
    k.s(0, 0.12, -0.32, 0.85, 0.62, 0.21, c[0]);
    k.s(-0.35, 0.12, 0.105, 0.15, 0.44, 0.64, c[0]); k.s(0.35, 0.12, 0.105, 0.15, 0.44, 0.64, c[0]);
    k.s(0, 0.12, 0.105, 0.53, 0.32, 0.64, c[0]);
    k.s(0.03, 0.44, -0.15, 0.34, 0.26, 0.1, c[1], rng.range(-0.2, 0.2));       // a loose cushion
    return out(k, [[0, 0, 0.85, 0.85]], [A('seat', 0, 0.1, 0, 'sit')]);
  }, { group: 'office' });

  /* sofa body shared with displaySofa. w along x, 0.85 deep, n seat cushions with a dark gap between them */
  function sofaBody(k, w, d, n, body, cushion) {
    var zb = -d / 2 + 0.115, zs = 0.115, ds = d - 0.23, cw = (w - 0.4 - 0.03 * (n - 1)) / n, i;
    k.s(0, 0, 0, w - 0.12, 0.12, d - 0.12, 'dark');
    k.s(0, 0.12, zb, w, 0.6, 0.23, body);
    k.s(-(w / 2 - 0.1), 0.12, zs, 0.2, 0.46, ds, body); k.s(w / 2 - 0.1, 0.12, zs, 0.2, 0.46, ds, body);
    for (i = 0; i < n; i++) k.s(-(w / 2 - 0.2) + cw / 2 + i * (cw + 0.03), 0.12, zs, cw, 0.32, ds, cushion);
  }
  P.define('sofa', function (o, rng) {
    var k = kit(), c = rng.pick([['fabric', 'fabric2'], ['fabric', 'brand2'], ['dark', 'fabric2'], ['fabric2', 'fabric']]);
    sofaBody(k, 1.9, 0.85, 2, c[0], c[0]);
    k.s(-0.6, 0.44, -0.13, 0.32, 0.28, 0.1, c[1], 0.25);
    if (rng.chance(0.6)) k.s(0.58, 0.44, -0.12, 0.3, 0.26, 0.1, c[1], -0.3);
    return out(k, [[0, 0, 1.9, 0.85]], [A('seat', -0.4, 0.12, 0, 'sit'), A('seat', 0.4, 0.12, 0, 'sit')]);
  }, { group: 'office' });

  P.define('waitingBench', function (o, rng) {
    var k = kit(), i, x, col = rng.pick(['fabric', 'fabric', 'dark']);
    k.s(0, 0.3, 0, 1.7, 0.07, 0.1, 'metal');                                   // one beam on two feet carries three shells
    k.s(-0.72, 0, 0, 0.07, 0.3, 0.5, 'metal'); k.s(0.72, 0, 0, 0.07, 0.3, 0.5, 'metal');
    for (i = -1; i <= 1; i++) {
      x = i * 0.6;
      k.s(x, 0.37, 0.03, 0.54, 0.07, 0.46, col);
      if (!o.plain) k.s(x, 0.44, -0.23, 0.54, 0.4, 0.06, col);
    }
    if (o.plain) k.s(0, 0.44, -0.23, 1.74, 0.4, 0.06, col); else {
    k.s(-0.885, 0.37, 0.03, 0.03, 0.26, 0.4, 'metal'); k.s(0.885, 0.37, 0.03, 0.03, 0.26, 0.4, 'metal'); }
    /* Three seats. The fourth anchor repeats the middle seat as type 'staff': layout.js seats a visitor who found no
       other place with anywhere(person, 'waitingBench'), which only takes a staff anchor. Benches placed for waiting
       areas pool their 'seat' anchors only, so the two never collide. */
    return out(k, [[0, 0, 1.8, 0.55]], [A('seat', -0.6, 0.03, 0, 'sit'), A('seat', 0.6, 0.03, 0, 'sit'), A('seat', 0, 0.03, 0, 'sit'), A('staff', 0, 0.03, 0, 'sit')]);
  }, { group: 'office' });

  P.define('beanbag', function (o, rng) {
    var k = kit(), col = rng.pick(['hazard', 'brand2', 'medical', 'brand', 'fabric2']), r = rng.range(0, H / 2);
    k.s(0, 0, 0.04, 0.9, 0.26, 0.9, col, r, 'cy');                              // a low sack and a slumped back
    k.s(0, 0.18, -0.25, 0.68, 0.42, 0.44, col, r * 0.3, 'cy');
    return out(k, [[0, 0, 0.8, 0.8]], [A('seat', 0, 0.1, 0, 'sit')]);
  }, { group: 'office' });

  P.define('coffeeTable', function (o, rng) {
    var k = kit(), T = 0.38;
    k.s(0, 0.34, 0, 0.9, 0.04, 0.5, 'wood');
    k.s(-0.38, 0, 0, 0.05, 0.34, 0.42, 'woodDark'); k.s(0.38, 0, 0, 0.05, 0.34, 0.42, 'woodDark');
    k.s(0, 0.1, 0, 0.71, 0.03, 0.36, 'woodDark');
    k.s(-0.2, T, 0.03, 0.22, 0.012, 0.3, 'paper', rng.range(-0.4, 0.4));       // magazines
    k.s(-0.16, T + 0.012, 0, 0.2, 0.012, 0.28, rng.pick(['brand', 'hazard', 'fabric']), rng.range(-0.6, 0.6));
    k.s(0.22, T, -0.02, 0.22, 0.06, 0.22, 'white', 0, 'cy');                   // bowl
    k.s(0.22, T + 0.06, -0.02, 0.14, 0.03, 0.14, rng.pick(['hazard', 'safety', 'plant']), 0, 'cy');
    return out(k, [[0, 0, 0.9, 0.5]], []);
  }, { group: 'office' });

  P.define('rug', function (o, rng) {
    var w = num(o.w, 2.6, 0.8, 12), d = num(o.d, 1.8, 0.8, 12), k = kit();
    var c = rng.pick([['fabric', 'fabric2'], ['fabric2', 'fabric'], ['fabric', 'mid'], ['brand', 'fabric2']]);
    k.s(0, 0, 0, w, 0.014, d, c[0]);
    k.s(0, 0, 0, w - 0.3, 0.022, d - 0.3, c[1]);
    k.s(0, 0, 0, w - 0.5, 0.03, d - 0.5, c[0]);
    k.s(0, 0, 0, Math.max(0.1, w - 0.62), 0.038, Math.max(0.1, d - 0.62), c[1]);
    return out(k, [], []);
  }, { group: 'office', variants: [{ w: 4, d: 3 }, { w: 1.6, d: 1.2 }] });

  /* ================================================================== office: storage */
  P.define('bookshelf', function (o, rng) {
    var k = kit(), y = [0.08, 0.56, 1.03, 1.5], i, last = '';
    k.s(0, 0, -0.155, 0.92, 2.0, 0.03, 'woodDark');
    k.s(-0.48, 0, 0, 0.04, 2.0, 0.35, 'wood'); k.s(0.48, 0, 0, 0.04, 2.0, 0.35, 'wood');
    k.s(0, 0, 0.005, 0.92, 0.08, 0.32, 'wood');
    for (i = 1; i < 4; i++) k.s(0, y[i] - 0.03, 0.005, 0.92, 0.03, 0.31, 'wood');
    k.s(0, 1.96, 0.005, 0.92, 0.04, 0.32, 'wood');
    for (i = 0; i < 4; i++) last = row(k, rng, -0.44, 0.44, y[i], 0.03, 0.24, 0.37, rng.int(2, 3), SPINES, 0.012, last);
    return out(k, [[0, 0, 1.0, 0.35]], []);
  }, { group: 'office' });

  P.define('filingCabinet', function (o, rng) {
    var k = kit(), i, y;
    k.s(0, 0, -0.01, 0.5, 1.3, 0.58, 'mid');
    for (i = 0; i < 4; i++) {
      y = 0.04 + i * 0.315;
      k.s(0, y, 0.28, 0.46, 0.29, 0.02, 'light');
      k.s(0, y + 0.19, 0.295, 0.18, 0.03, 0.02, 'dark');
    }
    if (rng.chance(0.5)) sprig(k, rng, rng.range(-0.1, 0.1), -0.08, 1.3, 1.5);
    else { k.s(0.02, 1.3, -0.04, 0.3, 0.07, 0.36, 'fabric2', 0.1); k.s(0, 1.37, -0.02, 0.22, 0.012, 0.3, 'paper', -0.2); }
    return out(k, [[0, 0, 0.5, 0.6]], []);
  }, { group: 'office' });

  P.define('locker', function (o, rng) {
    var k = kit(), i, x, accent = rng.int(0, 2);
    k.s(0, 0, 0, 0.84, 0.06, 0.42, 'dark');
    k.s(0, 0.06, -0.01, 0.9, 1.74, 0.48, 'mid');
    for (i = 0; i < 3; i++) {
      x = (i - 1) * 0.295;
      k.s(x, 0.1, 0.23, 0.27, 1.66, 0.02, i === accent ? 'brand' : 'light');
      k.s(x, 1.52, 0.24, 0.15, 0.07, 0.02, 'dark');                          // vent
      k.s(x + 0.09, 0.95, 0.245, 0.03, 0.1, 0.02, 'dark');                     // handle
    }
    if (rng.chance(0.5)) k.s(rng.range(-0.2, 0.2), 1.8, 0, 0.34, 0.16, 0.26, rng.pick(['cardboard', 'fabric2', 'dark']), rng.range(-0.2, 0.2));
    return out(k, [[0, 0, 0.9, 0.5]], []);
  }, { group: 'office' });

  /* a cupboard with closed doors: few boxes, for the shelves that stand on every floor of a very big building */
  var CUPBOARD = { office: ['mid', 'light', 'dark'], wood: ['woodDark', 'wood', 'dark'], medical: ['light', 'white', 'metal'], cold: ['light', 'white', 'metal'] };
  P.define('cupboard', function (o) {
    var k = kit(), w = o.w || 1.2, d = o.d || 0.4, h = o.h || 1.95, t = CUPBOARD[o.tone] || CUPBOARD.office, one = w < 0.9, n = o.doors || 0, i;
    k.s(0, 0, -0.01, w, h, d - 0.02, t[0]);
    if (n) { for (i = 0; i < n; i++) k.s((i + 0.5) * w / n - w / 2, 0.08, d / 2 - 0.01, w / n - 0.05, h - 0.14, 0.02, o.accent && i % 3 === o.accent - 1 ? 'brand' : t[1]); return out(k, [[0, 0, w, d]], []); }      // a row of them as one
    if (one) k.s(0, 0.08, d / 2 - 0.01, w - 0.05, h - 0.14, 0.02, t[1]);
    else { k.s(-w / 4, 0.08, d / 2 - 0.01, w / 2 - 0.04, h - 0.14, 0.02, t[1]); k.s(w / 4, 0.08, d / 2 - 0.01, w / 2 - 0.04, h - 0.14, 0.02, t[1]); }
    k.s(one ? w / 2 - 0.1 : 0, h * 0.45, d / 2 + 0.005, one ? 0.04 : 0.12, 0.3, 0.02, t[2]);
    if (o.tone === 'cold') k.s(-0.12, h - 0.28, d / 2 + 0.005, 0.26, 0.09, 0.02, 'screen', 0, 'e');      // temperature read-out
    return out(k, [[0, 0, w, d]], []);
  }, { group: 'office', variants: [{ tone: 'office' }, { tone: 'wood', w: 1 }, { tone: 'medical' }, { tone: 'cold', w: 0.8, d: 0.7 }] });

  P.define('credenza', function (o, rng) {
    var k = kit(), i;
    k.s(0, 0, 0, 1.7, 0.1, 0.36, 'dark');
    k.s(0, 0.1, -0.01, 1.8, 0.62, 0.43, 'woodDark');
    k.s(0, 0.72, 0, 1.84, 0.03, 0.47, 'wood');
    for (i = 0; i < 4; i++) k.s(-0.66 + i * 0.44, 0.13, 0.205, 0.42, 0.56, 0.02, 'wood');
    sprig(k, rng, -0.66, 0, 0.75, 1.5);
    k.s(0.5, 0.75, 0.02, 0.3, 0.04, 0.22, 'fabric', 0.15); k.s(0.48, 0.79, 0.02, 0.26, 0.035, 0.2, 'paper', -0.1);   // books lying flat
    k.s(0.02, 0.75, -0.1, 0.24, 0.3, 0.03, 'dark', 0.12);                      // a framed picture leaning back
    return out(k, [[0, 0, 1.8, 0.45]], []);
  }, { group: 'office' });

  P.define('fileBoxes', function (o, rng) {
    var k = kit(), spots = [[-0.175, 0, 0, 0], [0.175, 0, 0, 0], [-0.17, 0.28, 0.01, 0.06], [0.18, 0.28, -0.01, -0.09], [0.02, 0.56, 0, 0.22]], i, s, n = rng.int(4, 5);
    for (i = 0; i < n; i++) {
      s = spots[i];
      k.s(s[0], s[1], s[2], 0.33, 0.24, 0.42, 'cardboard', s[3]);
      k.s(s[0], s[1] + 0.24, s[2], 0.35, 0.04, 0.44, 'fabric2', s[3]);
      if (i < 2) k.s(s[0], s[1] + 0.09, s[2] + 0.211, 0.14, 0.08, 0.012, 'paper');   // labels on the two bottom boxes
    }
    return out(k, [[0, 0, 0.7, 0.5]], []);
  }, { group: 'office' });

  P.define('safe', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.62, 0.06, 0.62, 'black');
    k.s(0, 0.06, -0.01, 0.7, 0.9, 0.68, 'dark');
    k.s(0, 0.11, 0.33, 0.6, 0.8, 0.03, 'black');
    k.s(-0.1, 0.5, 0.355, 0.2, 0.2, 0.04, 'metal', 0, 'cz');                   // combination dial
    k.s(-0.1, 0.565, 0.375, 0.07, 0.07, 0.03, 'black', 0, 'cz');
    k.s(0.16, 0.44, 0.36, 0.05, 0.24, 0.04, 'brand2');                         // brass lever
    k.s(0.275, 0.2, 0.35, 0.03, 0.12, 0.03, 'metal'); k.s(0.275, 0.7, 0.35, 0.03, 0.12, 0.03, 'metal');
    return out(k, [[0, 0, 0.7, 0.7]], []);
  }, { group: 'office' });

  /* ================================================================== office: boards and screens */
  /* a board on two feet. The panel spans y0 to y1 and is 0.03 thick, so its front face is at z = 0.015. */
  function boardStand(k, w, y0, y1, panel, frame) {
    var hx = w / 2 - 0.02;
    k.s(-hx, 0, 0, 0.04, y1 + 0.05, 0.04, frame); k.s(hx, 0, 0, 0.04, y1 + 0.05, 0.04, frame);
    k.s(-hx, 0, 0, 0.07, 0.035, 0.5, 'dark'); k.s(hx, 0, 0, 0.07, 0.035, 0.5, 'dark');
    k.s(0, y0, 0, w - 0.08, y1 - y0, 0.03, panel);
  }
  /* something flat on the front of a board: centered at height y, w wide and h high */
  function mark(k, x, y, w, h, c, fl) { k.s(x, y - h / 2, 0.016, w, h, 0.014, c, 0, fl || ''); }

  P.define('whiteboard', function (o, rng) {
    var k = kit(), i;
    boardStand(k, 1.8, 0.8, 1.85, 'white', 'metal');
    k.s(0, 0.8, 0.045, 1.0, 0.025, 0.07, 'metal');                             // pen tray
    for (i = 0; i < 3; i++) mark(k, -0.78 + rng.range(0.18, 0.3), 1.7 - i * 0.1, rng.range(0.3, 0.55), 0.025, 'dark');   // lines of writing
    mark(k, -0.5, 1.33, 0.42, 0.02, 'hazard');                                 // underline
    mark(k, 0.22, 1.6, 0.26, 0.16, 'brand'); mark(k, 0.62, 1.25, 0.26, 0.16, 'hazard');   // a small diagram: two boxes and the lines between them
    mark(k, 0.22, 1.25, 0.02, 0.54, 'dark'); mark(k, 0.4, 1.25, 0.36, 0.02, 'dark');
    mark(k, -0.6, 1.05, 0.12, 0.12, 'safety'); mark(k, -0.42, 1.08, 0.12, 0.12, 'safety');   // sticky notes
    return out(k, [[0, 0, 1.8, 0.3]], []);
  }, { group: 'office' });

  P.define('kanbanBoard', function (o, rng) {
    var k = kit(), notes = ['safety', 'medical', 'hazard', 'brand2', 'safety', 'fabric'], c, r, n, total = 0;
    boardStand(k, 1.8, 0.8, 1.85, 'white', 'metal');
    mark(k, 0, 1.78, 1.66, 0.05, 'dark');                                      // column headers
    for (c = 1; c < 4; c++) mark(k, -0.86 + c * 0.43, 1.28, 0.014, 0.86, 'mid');
    for (c = 0; c < 4; c++) {
      n = c === 0 ? 4 : c === 3 ? rng.int(2, 3) : rng.int(1, 3);
      for (r = 0; r < n && total < 11; r++, total++) mark(k, -0.645 + c * 0.43 + rng.range(-0.02, 0.02), 1.64 - r * 0.2, 0.3, 0.15, notes[(c * 2 + r + rng.int(0, 1)) % notes.length]);
    }
    return out(k, [[0, 0, 1.8, 0.3]], []);
  }, { group: 'office' });

  P.define('pinBoard', function (o, rng) {
    var k = kit(), kinds = [[0.36, 0.3, 'paper'], [0.21, 0.3, 'paper'], [0.3, 0.2, 'dark'], [0.16, 0.16, 'brand'], [0.21, 0.3, 'white'], [0.16, 0.16, 'medical'], [0.4, 0.3, 'paper'], [0.14, 0.2, 'fabric'], [0.3, 0.22, 'mid']];
    var c, r, t, i = rng.int(0, 8);
    boardStand(k, 2.0, 0.75, 1.85, 'cardboard', 'wood');
    k.s(0, 1.82, 0, 1.92, 0.04, 0.05, 'wood'); k.s(0, 0.75, 0, 1.92, 0.04, 0.05, 'wood');
    for (c = 0; c < 4; c++) for (r = 0; r < 2; r++) {
      if (rng.chance(0.06)) continue;
      t = kinds[i++ % kinds.length];
      mark(k, -0.72 + c * 0.48 + rng.range(-0.03, 0.03), 1.56 - r * 0.5 + rng.range(-0.04, 0.04), t[0], t[1], t[2]);
    }
    return out(k, [[0, 0, 2.0, 0.3]], []);
  }, { group: 'office' });

  /* a blocky map: land rectangles [x, y, w, h] in a field about 4.2 wide and 1.3 high, centered */
  var LAND = [[-1.55, 0.36, 0.9, 0.3], [-1.3, 0.1, 0.5, 0.26], [-1.05, -0.33, 0.3, 0.6], [-0.2, 0.34, 0.34, 0.2], [0.1, 0.4, 0.5, 0.3], [0.2, -0.18, 0.42, 0.56], [1.1, 0.3, 1.1, 0.46], [1.62, -0.36, 0.4, 0.22]];
  var SPOTS = [[-1.5, 0.4], [-1.02, -0.2], [0.14, 0.42], [0.26, -0.3], [1.3, 0.36], [0.85, 0.2], [1.66, -0.34]];
  /* the screen of a meeting room on its sideboard */
  P.define('roomScreen', function (o) {
    var k = kit(), w = o.w || 2.4;
    k.s(0, 0, -0.02, w, 0.6, 0.34, 'woodDark'); k.s(0, 0.6, -0.02, w + 0.04, 0.03, 0.38, 'wood');
    k.s(0, 0.86, -0.12, 1.92, 1.12, 0.06, 'black'); k.s(0, 0.9, -0.085, 1.84, 1.04, 0.012, 'screen', 0, 'e');
    k.s(-0.3, 1.5, -0.076, 0.9, 0.14, 0.008, 'paper', 0, 'e'); k.s(0.35, 1.08, -0.076, 0.8, 0.3, 0.008, 'brand', 0, 'e');      // what is being presented
    return out(k, [[0, 0, w, 0.38]], []);
  }, { group: 'office' });
  P.define('screenWall', function (o, rng) {
    var w = num(o.w, 4, 2, 12), n = Math.max(2, Math.round(w)), tw = w / n, k = kit(), i, j, x, s, cy = 1.36, t;
    function lit(x, y, bw, bh, c) { k.s(x, y - bh / 2, 0.016, bw, bh, 0.012, c, 0, 'e'); }
    k.s(0, 0, -0.02, w, 0.5, 0.26, 'dark');                                    // plinth
    k.s(0, 0.5, -0.06, w, 1.7, 0.12, 'black');                                 // back
    for (i = 0; i < n; i++) k.s(-w / 2 + tw * (i + 0.5), 0.56, 0.005, tw - 0.04, 1.58, 0.02, 'screen', 0, 'e');
    k.s(0, 1.335, 0.014, w, 0.03, 0.036, 'black');                             // the bezel between the two rows of tiles
    if (o.map) {
      s = Math.min(1, (w - 0.5) / 4.3);
      for (i = 0; i < LAND.length; i++) lit(LAND[i][0] * s, cy + LAND[i][1] * 1.0, LAND[i][2] * s, LAND[i][3], 'plant');
      for (i = 0; i < SPOTS.length; i++) lit(SPOTS[i][0] * s, cy + SPOTS[i][1], 0.09, 0.09, i % 3 === 0 ? 'hazard' : 'paper');
      // status lists on the tiles left and right of the map
      for (j = -1; j <= 1; j += 2) if (w >= 6.5) for (i = 0; i < 3; i++) lit(j * (w / 2 - 0.5), 1.95 - i * 0.2, 0.66 - (i % 2) * 0.16, 0.07, i === 1 ? 'hazard' : 'dark');
    } else {
      for (i = 0; i < n; i++) {
        x = -w / 2 + tw * (i + 0.5); t = (i + rng.int(0, 2)) % 3;
        if (t === 0) for (j = 0; j < 4; j++) { s = rng.range(0.15, 0.55); lit(x - 0.27 + j * 0.18, 1.45 + s / 2, 0.11, s, j === 2 ? 'hazard' : 'brand'); }                 // bar chart, upper tile
        else if (t === 1) for (j = 0; j < 3; j++) lit(x - 0.08 + (j % 2) * 0.06, 1.15 - j * 0.17, 0.56 - (j % 2) * 0.12, 0.06, 'dark');                               // list, lower tile
        else { lit(x, 1.72, 0.5, 0.3, 'brand'); lit(x - 0.14, 1.0, 0.22, 0.22, 'paper'); lit(x + 0.16, 1.0, 0.22, 0.22, 'safety'); }                                 // big number and two tiles
      }
    }
    return out(k, [[0, 0, w, 0.3]], [], [w, 0.3, 2.2]);
  }, { group: 'office', variants: [{ w: 3 }, { w: 6, map: true }, { w: 8, map: true }] });

  P.define('tickerBoard', function (o, rng) {
    var k = kit(), i, x, up;
    k.s(-1.42, 0, 0, 0.08, 2.05, 0.08, 'dark'); k.s(1.42, 0, 0, 0.08, 2.05, 0.08, 'dark');
    k.s(-1.42, 0, 0, 0.14, 0.03, 0.44, 'dark'); k.s(1.42, 0, 0, 0.14, 0.03, 0.44, 'dark');
    k.s(0, 2.03, 0, 3.0, 0.36, 0.14, 'black');
    k.s(0, 2.05, 0.066, 2.9, 0.025, 0.02, 'screen', 0, 'e');
    for (i = 0; i < 6; i++) {                                                  // six quotes: a name block and an up or down block
      x = -1.32 + i * 0.48; up = rng.chance(0.6);
      k.s(x + 0.1, 2.11, 0.066, 0.26, 0.2, 0.02, 'screen', 0, 'e');
      k.s(x + 0.31, up ? 2.21 : 2.11, 0.066, 0.1, 0.1, 0.02, up ? 'medical' : 'hazard', 0, 'e');
    }
    k.s(0, 2.11, -0.066, 2.6, 0.2, 0.02, 'screen', 0, 'e');                    // the back shows one plain strip
    return out(k, [[-1.42, 0, 0.14, 0.14], [1.42, 0, 0.14, 0.14]], [], [3.0, 0.44, 2.39]);
  }, { group: 'office' });

  /* ================================================================== office: decoration */
  P.define('plant', function (o, rng) {
    var k = kit(), r = rng.range(0, H), s = rng.range(0.9, 1.1);
    k.s(0, 0, 0, 0.38, 0.34, 0.38, rng.pick(['pot', 'pot', 'white', 'dark']), 0, 'cy');
    k.s(0, 0.32, 0, 0.5 * s, 0.34, 0.5 * s, 'plant', r);
    k.s(0.05, 0.6, -0.03, 0.36 * s, 0.3, 0.36 * s, 'plant', r + 0.6);
    k.s(-0.04, 0.84, 0.02, 0.2, 0.22 * s, 0.2, 'plant', r + 1.1);
    return out(k, [[0, 0, 0.45, 0.45]], []);
  }, { group: 'office' });

  P.define('plantTall', function (o, rng) {
    var k = kit(), r = rng.range(0, H);
    k.s(0, 0, 0, 0.44, 0.42, 0.44, rng.pick(['white', 'pot', 'dark']), 0, 'cy');
    k.s(0, 0.42, 0, 0.07, 0.72, 0.07, 'woodDark', 0, 'cy');
    k.s(0, 1.02, 0, 0.7, 0.28, 0.7, 'plant', r);
    k.s(0.04, 1.28, -0.02, 0.56, 0.28, 0.56, 'plant', r + 0.7);
    k.s(-0.03, 1.54, 0.03, 0.4, 0.24, 0.4, 'plant', r + 0.3);
    k.s(0.02, 1.76, 0, 0.22, 0.2, 0.22, 'plant', r + 1.0);
    k.s(0.13, 0.8, 0.06, 0.24, 0.16, 0.2, 'plant', r + 0.4);                    // a low side branch
    return out(k, [[0, 0, 0.5, 0.5]], []);
  }, { group: 'office' });

  P.define('lamp', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.32, 0.04, 0.32, 'dark', 0, 'cy');
    k.s(0, 0.04, 0, 0.045, 1.4, 0.045, 'metal', 0, 'cy');
    k.s(0, 1.42, 0, 0.4, 0.32, 0.4, 'lamp', 0, 'cye');
    k.s(0, 1.74, 0, 0.26, 0.02, 0.26, 'metal', 0, 'cy');
    return out(k, [[0, 0, 0.35, 0.35]], []);
  }, { group: 'office' });

  P.define('partition', function (o, rng) {
    var k = kit();
    k.s(0, 0.1, 0, 1.6, 1.1, 0.06, 'fabric');
    k.s(0, 1.2, 0, 1.6, 0.05, 0.08, 'metal');
    k.s(-0.68, 0, 0, 0.07, 0.1, 0.42, 'dark'); k.s(0.68, 0, 0, 0.07, 0.1, 0.42, 'dark');
    k.s(rng.range(-0.5, 0.3), 0.8, 0.03, 0.21, 0.28, 0.012, 'paper');          // something pinned on it
    k.s(rng.range(0.4, 0.6), 0.92, 0.03, 0.12, 0.12, 0.012, 'safety');
    return out(k, [[0, 0, 1.6, 0.1]], []);
  }, { group: 'office' });

  P.define('bin', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.3, 0.36, 0.3, 'dark', 0, 'cy');
    k.s(0, 0.34, 0, 0.25, 0.03, 0.25, 'black', 0, 'cy');
    k.s(0.03, 0.34, -0.02, 0.1, 0.08, 0.1, 'paper', rng.range(0, H));
    return out(k, [[0, 0, 0.3, 0.3]], []);
  }, { group: 'office' });

  /* ================================================================== office: shared equipment */
  P.define('printer', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.64, 0.05, 0.54, 'dark');
    k.s(0, 0.05, 0, 0.7, 0.62, 0.6, 'light');                                  // paper cabinet with two drawers
    k.s(0, 0.26, 0.3, 0.62, 0.015, 0.02, 'mid'); k.s(0, 0.46, 0.3, 0.62, 0.015, 0.02, 'mid');
    k.s(0, 0.67, -0.04, 0.6, 0.14, 0.5, 'dark');                               // the gap where prints come out
    k.s(-0.1, 0.69, 0.2, 0.32, 0.012, 0.24, 'paper');
    k.s(0, 0.81, 0, 0.7, 0.2, 0.6, 'light');                                   // scanner
    k.s(-0.05, 1.01, -0.06, 0.56, 0.07, 0.42, 'mid');                          // document feeder with a sheet in it
    k.s(-0.05, 1.08, -0.04, 0.3, 0.012, 0.22, 'paper', 0.08);
    k.s(0.24, 1.01, 0.22, 0.2, 0.05, 0.14, 'black');                           // control panel
    k.s(0.24, 1.06, 0.22, 0.14, 0.012, 0.08, 'screen', 0, 'e');
    return out(k, [[0, 0, 0.7, 0.6]], [A('seat', 0, 0.75, PI, 'stand')]);
  }, { group: 'office' });

  P.define('waterCooler', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.36, 1.0, 0.36, 'white');
    k.s(0, 0.55, 0.16, 0.26, 0.32, 0.06, 'dark');                              // tap niche with a cold and a hot tap
    k.s(-0.06, 0.77, 0.19, 0.04, 0.05, 0.04, 'brand'); k.s(0.06, 0.77, 0.19, 0.04, 0.05, 0.04, 'hazard');
    k.s(0, 0.55, 0.2, 0.24, 0.02, 0.1, 'metal');
    k.s(0, 1.0, 0, 0.17, 0.05, 0.17, 'light', 0, 'cy');
    k.s(0, 1.05, 0, 0.27, 0.36, 0.27, 'water', 0, 'cyg');                      // the bottle
    k.s(0, 1.41, 0, 0.16, 0.03, 0.16, 'water', 0, 'cyg');
    k.s(0.225, 0.56, 0, 0.09, 0.34, 0.09, 'paper', 0, 'cy');                   // cups
    return out(k, [[0, 0, 0.4, 0.4]], []);
  }, { group: 'office' });

  P.define('kitchenCounter', function (o, rng) {
    var k = kit(), T = 0.9, i;
    k.s(0, 0, -0.03, 2.3, 0.1, 0.5, 'dark');
    k.s(0, 0.1, -0.02, 2.4, 0.76, 0.6, 'light');
    k.s(0, 0.86, 0, 2.4, 0.04, 0.65, 'mid');
    for (i = 0; i < 4; i++) k.s(-0.9 + i * 0.6, 0.14, 0.28, 0.56, 0.68, 0.02, 'white');
    k.s(0, T, -0.31, 2.4, 0.42, 0.03, 'white');                                // splashback
    k.s(-0.75, T, 0.02, 0.56, 0.012, 0.42, 'steel');                           // sink: rim, basin and tap
    k.s(-0.75, T, 0.04, 0.44, 0.02, 0.28, 'dark');
    k.s(-0.75, T, -0.22, 0.03, 0.24, 0.03, 'metal'); k.s(-0.75, T + 0.21, -0.14, 0.03, 0.03, 0.18, 'metal');
    k.s(0.12, T, -0.1, 0.3, 0.38, 0.34, 'black');                              // coffee machine
    k.s(0.12, T + 0.38, -0.14, 0.17, 0.1, 0.17, 'woodDark', 0, 'cy');
    k.s(0.12, T, 0.12, 0.22, 0.02, 0.12, 'metal');
    k.s(0.12, T + 0.02, 0.12, 0.07, 0.08, 0.07, 'white', 0, 'cy');
    k.s(0.12, T + 0.26, 0.075, 0.1, 0.04, 0.012, 'screen', 0, 'e');
    k.s(0.78, T, -0.1, 0.5, 0.3, 0.36, 'white');                               // microwave
    k.s(0.72, T + 0.05, 0.08, 0.32, 0.2, 0.012, 'black');
    k.s(0.95, T + 0.05, 0.08, 0.09, 0.2, 0.012, 'mid');
    mug(k, rng, -0.3, 0.1, T); mug(k, rng, -0.2, -0.08, T);
    return out(k, [[0, 0, 2.4, 0.65]], [A('seat', -0.7, 0.75, PI, 'stand'), A('seat', 0.25, 0.75, PI, 'stand')]);
  }, { group: 'office' });

  P.define('fridge', function (o, rng) {
    var k = kit();
    k.s(0, 0, -0.02, 0.7, 1.85, 0.64, 'metal');
    k.s(0, 0.06, 0.3, 0.66, 1.1, 0.03, 'light'); k.s(0, 1.19, 0.3, 0.66, 0.62, 0.03, 'light');
    k.s(-0.27, 0.62, 0.325, 0.03, 0.44, 0.03, 'dark'); k.s(-0.27, 1.26, 0.325, 0.03, 0.3, 0.03, 'dark');
    k.s(0.12, 1.42, 0.316, 0.16, 0.2, 0.012, 'paper');                         // a note held by a magnet
    k.s(0.12, 1.6, 0.318, 0.04, 0.04, 0.014, 'hazard');
    k.s(0, 1.85, -0.04, 0.56, 0.02, 0.46, 'mid');
    return out(k, [[0, 0, 0.7, 0.7]], []);
  }, { group: 'office' });

  P.define('vendingMachine', function (o, rng) {
    var k = kit(), r, c, cols = ['hazard', 'safety', 'medical', 'brand2', 'paper', 'brand', 'fabric2'];
    k.s(0, 0, -0.02, 0.95, 1.85, 0.74, 'dark');
    k.s(-0.13, 0.5, 0.35, 0.62, 1.16, 0.03, 'black');                          // lit window with four rows of snacks
    for (r = 0; r < 4; r++) for (c = 0; c < 3; c++) k.s(-0.33 + c * 0.2, 0.56 + r * 0.28, 0.372, 0.15, 0.17 + 0.05 * rng(), 0.02, cols[(r * 2 + c + rng.int(0, 2)) % cols.length]);
    k.s(-0.13, 0.5, 0.392, 0.62, 1.16, 0.012, 'glass', 0, 'g');
    k.s(0.31, 0.5, 0.352, 0.2, 1.16, 0.03, 'mid');                             // coin column
    k.s(0.31, 1.3, 0.37, 0.12, 0.16, 0.012, 'screen', 0, 'e');
    k.s(0.31, 1.08, 0.37, 0.1, 0.03, 0.012, 'black');
    k.s(-0.13, 0.16, 0.352, 0.56, 0.2, 0.03, 'black');                         // delivery flap
    k.s(0, 1.7, 0.352, 0.88, 0.11, 0.03, 'lamp', 0, 'e');                      // lit header
    k.s(0, 1.85, -0.06, 0.7, 0.02, 0.44, 'black');                             // roof vent
    return out(k, [[0, 0, 0.95, 0.8]], []);
  }, { group: 'office' });

  P.define('pingPong', function (o, rng) {
    var k = kit(), T = 0.76, sx;
    k.s(0, 0.73, 0, 2.74, 0.03, 1.525, 'paint4');
    k.s(0, T, 0, 2.74, 0.01, 0.02, 'white');                                   // center line, side lines, end lines
    k.s(0, T, -0.7525, 2.74, 0.01, 0.02, 'white'); k.s(0, T, 0.7525, 2.74, 0.01, 0.02, 'white');
    k.s(-1.36, T, 0, 0.02, 0.01, 1.525, 'white'); k.s(1.36, T, 0, 0.02, 0.01, 1.525, 'white');
    k.s(0, T, 0, 0.014, 0.15, 1.6, 'white');                                   // net and its clamps
    k.s(0, 0.68, -0.785, 0.04, 0.25, 0.04, 'dark'); k.s(0, 0.68, 0.785, 0.04, 0.25, 0.04, 'dark');
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.95, 0, 0, 0.06, 0.73, 1.2, 'dark');
    k.s(0, 0.4, 0, 1.9, 0.06, 0.06, 'dark');
    k.s(-0.8, T, 0.3, 0.15, 0.016, 0.15, 'hazard', 0, 'cy'); k.s(-0.8, T, 0.42, 0.03, 0.016, 0.1, 'wood');   // two bats and a ball
    k.s(0.9, T, -0.35, 0.15, 0.016, 0.15, 'brand', 0, 'cy'); k.s(0.9, T, -0.47, 0.03, 0.016, 0.1, 'wood');
    k.s(0.5, T, 0.2, 0.04, 0.04, 0.04, 'white', 0, 'cy');
    return out(k, [[0, 0, 2.74, 1.53]], [A('seat', -1.95, 0, H, 'stand'), A('seat', 1.95, 0, -H, 'stand')]);
  }, { group: 'office' });

  P.define('phoneBooth', function (o, rng) {
    var k = kit(), sx, a = 0.5;
    k.s(0, 0, 0, 1.2, 0.06, 1.2, 'dark');
    k.s(0, 0.06, -0.56, 1.2, 2.1, 0.08, 'fabric');                             // padded back wall
    k.s(-0.58, 0.06, 0.02, 0.04, 2.04, 1.08, 'glass', 0, 'g'); k.s(0.58, 0.06, 0.02, 0.04, 2.04, 1.08, 'glass', 0, 'g');
    k.s(-0.29, 0.06, 0.58, 0.5, 2.04, 0.04, 'glass', 0, 'g');                  // fixed front pane
    k.s(0.57 - Math.cos(a) * 0.3, 0.06, 0.58 + Math.sin(a) * 0.3, 0.6, 2.0, 0.04, 'glass', a, 'g');   // door, standing ajar
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 0.57, 0.06, 0.57, 0.06, 2.1, 0.06, 'dark'); k.s(sx * 0.57, 0.06, -0.49, 0.06, 2.1, 0.06, 'dark'); }
    k.s(0, 2.1, 0.57, 1.2, 0.06, 0.06, 'dark'); k.s(0, 2.1, -0.49, 1.2, 0.06, 0.06, 'dark');
    k.s(0.1, 0.06, -0.3, 0.86, 0.4, 0.42, 'fabric2');                          // bench
    k.s(-0.38, 0.74, 0.22, 0.32, 0.03, 0.5, 'wood'); k.s(-0.52, 0.06, 0.22, 0.04, 0.68, 0.04, 'dark');   // side table
    k.s(0, 1.98, -0.5, 0.7, 0.05, 0.06, 'lamp', 0, 'e');
    return out(k, [[0, 0, 1.2, 1.2]], [A('seat', 0.12, -0.24, 0, 'sit')]);
  }, { group: 'office' });

  P.define('receptionDesk', function (o, rng) {
    var k = kit(), T = 0.74, sx;
    k.s(0, 0, 0.36, 2.8, 1.06, 0.28, 'light');                                 // public front with a brand panel and a ledge
    k.s(0, 0.16, 0.5, 2.0, 0.72, 0.03, 'brand');
    k.s(0, 1.06, 0.33, 2.86, 0.05, 0.4, 'wood');
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 1.26, 0, -0.14, 0.28, 1.06, 0.72, 'light'); k.s(sx * 1.26, 1.06, -0.185, 0.34, 0.05, 0.63, 'wood'); }
    k.s(0, 0.7, 0, 2.24, 0.04, 0.5, 'wood');                                   // work surface behind the front
    monitor(k, 0.4, 0.06, T, 0.5, 0.32, PI + 0.25, true);
    keyboard(k, 0.3, -0.12, T, 0.25);
    k.s(-0.5, T, -0.04, 0.17, 0.04, 0.22, 'dark');                             // phone
    k.s(-0.72, 1.11, 0.36, 0.3, 0.012, 0.21, 'paper', 0.12);                   // visitor book, bell and a plant on the ledge
    k.s(0.42, 1.11, 0.4, 0.08, 0.04, 0.08, 'brand2', 0, 'cy');
    sprig(k, rng, 1.08, 0.33, 1.11, 1.5);
    k.add(swivel('dark'), 0, -0.55, rng.range(-0.15, 0.15));
    return out(k, [[0, 0.15, 2.8, 0.7], [-1.26, -0.35, 0.28, 0.3], [1.26, -0.35, 0.28, 0.3]], [A('staff', 0, -0.55, 0, 'sit'), A('visitor', 0, 0.95, PI, 'stand')]);
  }, { group: 'office' });

  P.define('serverRack', function (o, rng) {
    var k = kit(), i, y, x;
    k.s(0, 0, 0, 0.56, 0.05, 1.0, 'black');
    k.s(0, 0.05, 0, 0.6, 2.0, 1.05, 'dark');
    k.s(0, 0.12, 0.525, 0.52, 1.86, 0.03, 'black');                             // front door
    for (i = 0; i < 7; i++) {                                                  // seven units: a status light each, activity strips on some
      y = 0.28 + i * 0.24; x = -0.2 + rng.int(0, 1) * 0.05;
      k.s(x, y, 0.542, 0.035, 0.035, 0.012, rng.pick(['medical', 'medical', 'screen', 'safety']), 0, 'e');
      if (i % 3 !== 1) k.s(0.04, y + 0.005, 0.542, rng.range(0.12, 0.3), 0.022, 0.012, 'screen', 0, 'e');
    }
    k.s(0.23, 0.95, 0.548, 0.03, 0.3, 0.02, 'metal');
    k.s(0, 2.05, 0.12, 0.44, 0.02, 0.56, 'mid');                               // roof grille and cable entry
    k.s(0, 2.05, -0.33, 0.3, 0.04, 0.2, 'black');
    return out(k, [[0, 0, 0.6, 1.05]], []);
  }, { group: 'office' });

  /* ================================================================== customer */
  P.define('serviceCounter', function (o, rng) {
    var n = Math.round(num(o.positions, 3, 1, 8)), W = Math.round(n * 160) / 100, k = kit(), i, x, staff = [], vis = [];
    k.s(0, 0, 0.1, W - 0.06, 0.1, 0.6, 'dark');
    k.s(0, 0.1, 0.12, W, 0.94, 0.62, 'light');                                 // body on the public side, knee room for the staff
    k.s(0, 0.3, 0.43, W, 0.5, 0.03, 'brand');
    k.s(0, 1.04, 0, W + 0.04, 0.06, 0.9, 'wood');
    k.s(0, 1.1, 0.14, W - 0.04, 0.72, 0.03, 'glass', 0, 'g');                  // glass screen with posts and a top rail
    k.s(0, 1.82, 0.14, W, 0.04, 0.07, 'metal');
    for (i = 0; i <= n; i++) k.s(-W / 2 + i * 1.6 + (i === 0 ? 0.025 : i === n ? -0.025 : 0), 1.1, 0.14, 0.05, 0.72, 0.07, 'metal');
    for (i = 0; i < n; i++) {
      x = (i - (n - 1) / 2) * 1.6;
      screen(k, x - 0.4, -0.12, 1.1, 0.42, 0.28, PI - 0.45);                   // the clerk's screen
      k.s(x, 1.1, 0.3, 0.36, 0.014, 0.22, 'dark');                             // tray where papers and cash change hands
      k.s(x, 1.86, 0.14, 0.26, 0.13, 0.06, 'screen', 0, 'e');                  // lit position sign
      staff.push(A('staff', x, -0.65, 0, 'stand')); vis.push(A('visitor', x, 0.9, PI, 'stand'));
    }
    return out(k, [[0, 0, W, 0.9]], staff.concat(vis), [W, 0.9, 1.99]);
  }, { group: 'customer', variants: [{ positions: 1 }, { positions: 6 }] });

  /* one side of a gate where people hold their card: a slim post with a short glass wing (wing: -1, 1 or 0 for none) */
  P.define('accessGate', function (o, rng) {
    var k = kit(), g = num(o.wing, 1, -1, 1);
    k.s(0, 0, 0, 0.2, 0.96, 1.2, 'metal'); k.s(0, 0.96, 0, 0.24, 0.04, 1.24, 'dark'); k.s(0, 1, 0.42, 0.14, 0.02, 0.18, 'screen');
    if (g) k.s(g * 0.3, 0.3, 0, 0.4, 0.6, 0.03, 'glass', 0, 'g');
    return out(k, [[0, 0, 0.24, 1.24]], [], [0.24, 1.24, 1.02]);
  }, { group: 'customer', variants: [{ wing: -1 }, { wing: 0 }] });

  P.define('queuePosts', function (o, rng) {
    var len = num(o.len, 4, 1, 20), n = Math.max(2, Math.round(len / 1.3) + 1), step = (len - 0.3) / (n - 1), k = kit(), i, x;
    for (i = 0; i < n; i++) {
      x = -len / 2 + 0.15 + i * step;
      k.s(x, 0, 0, 0.3, 0.03, 0.3, 'dark', 0, 'cy');
      k.s(x, 0.03, 0, 0.06, 0.87, 0.06, 'metal', 0, 'cy');
      k.s(x, 0.9, 0, 0.09, 0.07, 0.09, 'dark', 0, 'cy');
      if (i < n - 1) k.s(x + step / 2, 0.9, 0, step - 0.07, 0.05, 0.014, 'brand');   // the belt to the next post
    }
    return out(k, [[0, 0, len, 0.12]], [], [len, 0.3, 0.97]);
  }, { group: 'customer', variants: [{ len: 2 }, { len: 6 }] });

  P.define('kiosk', function (o, rng) {
    var k = kit(), i;
    k.s(0, 0, 0, 0.6, 0.04, 0.5, 'dark');
    k.s(0, 0.04, -0.06, 0.4, 0.98, 0.22, 'light');
    k.s(0, 0.2, 0.05, 0.4, 0.3, 0.02, 'brand');
    k.s(0, 0.7, 0.07, 0.3, 0.16, 0.14, 'dark');                                // ticket printer with a slip
    k.s(0, 0.76, 0.15, 0.1, 0.012, 0.07, 'paper');
    k.s(0, 1.0, 0, 0.58, 0.5, 0.1, 'black');                                   // screen head
    k.s(0, 1.03, 0.05, 0.52, 0.44, 0.014, 'screen', 0, 'e');
    for (i = 0; i < 3; i++) k.s(0, 1.08 + i * 0.12, 0.058, 0.38, 0.08, 0.012, i === 0 ? 'brand' : 'paper', 0, 'e');   // three big buttons
    return out(k, [[0, 0, 0.6, 0.5]], [A('visitor', 0, 0.65, PI, 'stand')]);
  }, { group: 'customer' });

  P.define('atm', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, -0.06, 0.9, 1.95, 0.58, 'light');
    k.s(0, 1.6, 0.23, 0.9, 0.32, 0.03, 'brand');                               // sign band with a light strip under it
    k.s(0, 1.54, 0.236, 0.8, 0.04, 0.014, 'lamp', 0, 'e');
    k.s(0, 0.86, 0.19, 0.74, 0.14, 0.32, 'mid');                               // deck with the keypad and the cash slot
    k.s(0.02, 1.0, 0.24, 0.2, 0.014, 0.15, 'dark');
    k.s(0, 0.9, 0.35, 0.36, 0.04, 0.014, 'black');
    k.s(0, 1.1, 0.23, 0.46, 0.38, 0.03, 'black');                              // screen
    k.s(0, 1.14, 0.245, 0.38, 0.3, 0.012, 'screen', 0, 'e');
    k.s(0.31, 1.2, 0.236, 0.1, 0.03, 0.014, 'medical', 0, 'e');                // card slot
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.39, 1.0, 0.24, 0.03, 0.52, 0.24, 'dark');   // privacy wings
    return out(k, [[0, 0, 0.9, 0.7]], [A('visitor', 0, 0.85, PI, 'stand')]);
  }, { group: 'customer' });

  P.define('ticketDisplay', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.5, 0.04, 0.4, 'dark');
    k.s(0, 0.04, 0, 0.1, 1.58, 0.1, 'dark');
    k.s(0, 1.6, 0, 1.0, 0.5, 0.12, 'black');
    k.s(-0.32, 1.69, 0.06, 0.2, 0.32, 0.016, 'screen', 0, 'e');                // the number being called, as two blocks
    k.s(-0.08, 1.69, 0.06, 0.2, 0.32, 0.016, 'screen', 0, 'e');
    k.s(0.12, 1.83, 0.06, 0.08, 0.05, 0.016, 'paper', 0, 'e');                 // arrow
    k.s(0.33, 1.69, 0.06, 0.2, 0.32, 0.016, 'safety', 0, 'e');                 // the counter to go to
    k.s(0, 1.75, -0.06, 0.8, 0.2, 0.016, 'screen', 0, 'e');
    return out(k, [[0, 0, 0.5, 0.4]], []);
  }, { group: 'customer' });

  /* The round door leaf stands open flat against the wall by default, because the floor plan lets people walk through the frame. */
  P.define('vaultDoor', function (o, rng) {
    var k = kit(), open = o.open !== false, sx, lx = open ? -1.39 : -0.02, lz = open ? 0.37 : 0.1;
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.85, 0, 0, 0.3, 2.2, 0.5, 'dark');
    k.s(0, 1.9, 0, 1.4, 0.3, 0.5, 'dark');
    k.s(0, 0, 0, 1.4, 0.05, 0.5, 'steel');
    k.s(0.7, 0.7, 0, 0.016, 0.12, 0.12, 'black'); k.s(0.7, 1.3, 0, 0.016, 0.12, 0.12, 'black');   // bolt holes in the jamb
    k.s(0.85, 1.25, 0.25, 0.14, 0.2, 0.02, 'black'); k.s(0.85, 1.33, 0.256, 0.09, 0.06, 0.014, 'screen', 0, 'e');   // keypad
    k.s(-0.79, 0.45, 0.31, 0.14, 0.26, 0.14, 'steel'); k.s(-0.79, 1.3, 0.31, 0.14, 0.26, 0.14, 'steel');           // hinges
    if (!open) k.s(0, 0.05, -0.08, 1.4, 1.85, 0.1, 'steel');                   // closed: the opening is filled behind the leaf
    k.s(lx, 0.35, lz, 1.3, 1.3, 0.24, 'steel', 0, 'cz');                       // the leaf: disc, face plate, bolt bars, hand wheel
    k.s(lx, 0.47, lz + 0.13, 1.06, 1.06, 0.05, 'metal', 0, 'cz');
    k.s(lx, 0.965, lz + 0.16, 1.22, 0.07, 0.04, 'dark'); k.s(lx, 0.39, lz + 0.16, 0.07, 1.22, 0.04, 'dark');
    k.s(lx, 0.77, lz + 0.185, 0.46, 0.46, 0.03, 'dark', 0, 'cz');
    k.s(lx, 0.86, lz + 0.2, 0.28, 0.28, 0.07, 'brand2', 0, 'cz');
    return out(k, open ? [[-0.85, 0, 0.3, 0.5], [0.85, 0, 0.3, 0.5]] : [[0, 0, 2.0, 0.5]], []);
  }, { group: 'customer', variants: [{ open: false }] });

  P.define('keyWall', function (o, rng) {
    var k = kit(), tags = ['safety', 'safety', 'paper', 'brand', 'hazard', 'safety', 'paper'], r, c, y, n = 0;
    k.s(0, 0, 0, 2.2, 0.62, 0.25, 'light');
    k.s(0, 0.62, 0, 2.24, 0.03, 0.27, 'wood');
    k.s(0, 0.65, -0.08, 2.2, 1.3, 0.06, 'dark');                               // the board, three rails, key tags on most hooks
    for (r = 0; r < 3; r++) {
      y = 1.75 - r * 0.4;
      k.s(0, y, -0.04, 2.04, 0.025, 0.02, 'metal');
      for (c = 0; c < 7; c++) if (n < 17 && rng.chance(0.82)) { k.s(-0.9 + c * 0.3, y - 0.18, -0.036, 0.09, 0.17, 0.02, tags[(c + r * 3 + rng.int(0, 2)) % tags.length]); n++; }
    }
    k.s(0.72, 0.65, 0.03, 0.3, 0.06, 0.16, 'dark');                            // key tray and the handover sheet
    k.s(-0.6, 0.65, 0.03, 0.22, 0.012, 0.18, 'paper', 0.15);
    return out(k, [[0, 0, 2.2, 0.25]], []);
  }, { group: 'customer' });

  P.define('depositBoxes', function (o, rng) {
    var k = kit(), i, c, r, px = rng.int(0, 3), pr = rng.int(1, 2);
    k.s(0, 0, 0, 1.56, 0.08, 0.44, 'dark');
    k.s(0, 0.08, -0.01, 1.6, 1.82, 0.48, 'steel');
    k.s(0, 0.14, 0.23, 1.5, 1.7, 0.02, 'metal');
    for (i = 1; i < 4; i++) k.s(-0.75 + i * 0.375, 0.14, 0.24, 0.014, 1.7, 0.02, 'dark');   // four columns, five rows of little doors
    for (i = 1; i < 5; i++) k.s(0, 0.14 + i * 0.34 - 0.007, 0.24, 1.5, 0.014, 0.02, 'dark');
    for (i = 0; i < 7; i++) { c = (i * 3 + rng.int(0, 1)) % 4; r = (i * 2 + rng.int(0, 1)) % 5; k.s(-0.5625 + c * 0.375 + 0.1, 0.14 + r * 0.34 + 0.15, 0.25, 0.04, 0.04, 0.016, 'brand2'); }
    k.s(-0.5625 + px * 0.375, 0.14 + pr * 0.34 + 0.03, 0.3, 0.33, 0.28, 0.16, 'metal');           // one box pulled out
    return out(k, [[0, 0, 1.6, 0.5]], []);
  }, { group: 'customer' });

  P.define('checkout', function (o, rng) {
    var k = kit(), T = 0.85;
    k.s(0, 0, 0.22, 2.34, 0.1, 0.6, 'dark');
    k.s(0, 0.1, 0.22, 2.4, 0.7, 0.68, 'light');
    k.s(0, 0.8, 0.22, 2.4, 0.05, 0.72, 'metal');
    k.s(-0.55, T, 0.22, 1.2, 0.014, 0.5, 'rubber');                            // belt with shopping and a divider bar
    k.s(-0.98, T + 0.014, 0.14, 0.11, 0.17, 0.11, 'hazard');
    k.s(-0.72, T + 0.014, 0.3, 0.09, 0.2, 0.09, 'medical', 0, 'cy');
    k.s(-0.46, T + 0.014, 0.18, 0.2, 0.1, 0.14, 'cardboard', 0.3);
    k.s(-0.2, T + 0.014, 0.22, 0.04, 0.05, 0.5, 'safety');
    k.s(0.28, T, 0.22, 0.32, 0.014, 0.32, 'dark');                             // scanner with its red line
    k.s(0.28, T, 0.22, 0.22, 0.02, 0.03, 'hazard', 0, 'e');
    k.s(0.86, T, 0.22, 0.62, 0.012, 0.6, 'mid');                               // packing end with a bag
    k.s(0.9, T + 0.012, 0.28, 0.26, 0.3, 0.16, 'paper', 0.2);
    k.s(0.1, 0, -0.38, 0.6, 0.78, 0.44, 'mid');                                // till on the cashier's side
    k.s(0.1, 0.78, -0.38, 0.42, 0.1, 0.36, 'dark');
    k.s(0.1, 0.88, -0.3, 0.04, 0.2, 0.04, 'dark');
    screen(k, 0.1, -0.3, 1.06, 0.34, 0.26, PI);
    k.s(0.56, T, 0.5, 0.04, 0.22, 0.04, 'dark');                               // card terminal for the customer
    k.s(0.56, T + 0.2, 0.5, 0.12, 0.16, 0.05, 'black');
    k.s(0.56, T + 0.25, 0.526, 0.09, 0.08, 0.012, 'screen', 0, 'e');
    k.s(-1.12, T, -0.06, 0.05, 1.0, 0.05, 'metal');                            // lane light
    k.s(-1.12, T + 1.0, -0.06, 0.2, 0.2, 0.2, 'lamp', 0, 'e');
    return out(k, [[0, 0, 2.4, 1.2]], [A('staff', 0, -0.75, 0, 'stand'), A('visitor', 0.3, 0.85, PI, 'stand')]);
  }, { group: 'customer' });

  /* ================================================================== medical
     Anyone lying down rests on a surface 0.62 to 0.64 high, head toward -z. */
  P.define('bedPatient', function (o, rng) {
    var k = kit(), sx, sz;
    for (sz = -1; sz <= 1; sz += 2) {
      k.s(0, 0.12, sz * 0.8, 0.8, 0.26, 0.06, 'metal');
      for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.36, 0, sz * 0.8, 0.07, 0.12, 0.1, 'rubber');
    }
    k.s(0, 0.38, 0, 0.94, 0.1, 2.0, 'mid');
    k.s(0, 0.48, 0, 0.9, 0.14, 1.96, 'light');                                 // mattress
    k.s(0, 0.62, -0.72, 0.6, 0.09, 0.36, 'paper');                             // pillow
    k.s(0, 0.62, 0.4, 0.94, 0.26, 1.12, 'medical');                            // blanket, high enough to tuck a patient in
    k.s(0, 0.62, -0.2, 0.96, 0.275, 0.14, 'white');                            // sheet folded over its edge
    k.s(0, 0.3, -1.03, 0.98, 0.72, 0.05, 'white'); k.s(0, 0.3, 1.03, 0.98, 0.62, 0.05, 'white');   // head and foot boards
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.485, 0.62, -0.5, 0.03, 0.22, 0.56, 'metal');        // side rails by the pillow
    k.s(-0.8, 0, -0.78, 0.42, 0.72, 0.4, 'light');                             // bedside table
    k.s(-0.8, 0.42, -0.575, 0.36, 0.2, 0.014, 'mid');
    k.s(-0.9, 0.72, -0.84, 0.07, 0.1, 0.07, 'water', 0, 'cyg');
    sprig(k, rng, -0.72, -0.74, 0.72, 1.2);
    k.s(-0.7, 0, -0.26, 0.32, 0.03, 0.32, 'dark', 0, 'cy');                    // drip stand
    k.s(-0.7, 0.03, -0.26, 0.03, 1.85, 0.03, 'metal', 0, 'cy');
    k.s(-0.7, 1.86, -0.26, 0.28, 0.02, 0.02, 'metal');
    k.s(-0.8, 1.64, -0.26, 0.1, 0.22, 0.04, 'water', 0, 'g');
    return out(k, [[0, 0, 1.0, 2.1], [-0.8, -0.78, 0.42, 0.4]], [A('visitor', 0, 0, PI, 'lie'), A('staff', 0.85, 0.1, -H, 'stand')]);
  }, { group: 'medical' });

  P.define('examTable', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0.15, 0.62, 0.5, 1.3, 'light');                                  // cabinet under the foot end, a frame under the head
    k.s(0.31, 0.1, -0.12, 0.02, 0.32, 0.62, 'white'); k.s(0.31, 0.1, 0.52, 0.02, 0.32, 0.46, 'white');
    k.s(0, 0, -0.84, 0.56, 0.5, 0.06, 'metal');
    k.s(0, 0.5, 0, 0.72, 0.14, 1.9, 'dark');
    k.s(0, 0.64, 0.14, 0.56, 0.012, 1.56, 'paper');                            // paper cover from the roll under the head end
    k.s(0, 0.38, -0.7, 0.5, 0.12, 0.12, 'paper', 0, 'cx');
    k.s(0, 0.64, -0.72, 0.5, 0.06, 0.34, 'white');
    return out(k, [[0, 0, 0.75, 1.9]], [A('visitor', 0, 0, PI, 'lie'), A('staff', 0.8, 0, -H, 'stand')]);
  }, { group: 'medical' });

  P.define('gurney', function (o, rng) {
    var k = kit(), sx, sz;
    for (sx = -1; sx <= 1; sx += 2) for (sz = -1; sz <= 1; sz += 2) k.s(sx * 0.28, 0, sz * 0.72, 0.05, 0.14, 0.14, 'rubber', 0, 'cx');
    k.s(0, 0.13, 0, 0.62, 0.06, 1.6, 'steel');
    k.s(0, 0.19, -0.5, 0.1, 0.3, 0.1, 'steel'); k.s(0, 0.19, 0.5, 0.1, 0.3, 0.1, 'steel');
    k.s(0, 0.49, 0, 0.7, 0.05, 1.96, 'metal');
    k.s(0, 0.54, 0, 0.66, 0.1, 1.9, 'light');
    k.s(0, 0.64, -0.7, 0.5, 0.06, 0.32, 'paper');
    k.s(0, 0.64, 0.44, 0.62, 0.25, 0.98, 'medical');                             // blanket over the legs
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 0.345, 0.54, 0.05, 0.025, 0.28, 1.1, 'metal'); k.s(sx * 0.3, 0.54, -0.99, 0.03, 0.42, 0.03, 'metal'); }
    k.s(0, 0.94, -0.99, 0.64, 0.03, 0.03, 'dark');                             // push bar at the head end
    if (rng.chance(0.6)) { k.s(0.31, 0.54, 0.95, 0.025, 1.2, 0.025, 'metal'); k.s(0.31, 1.72, 0.95, 0.18, 0.02, 0.02, 'metal'); k.s(0.38, 1.52, 0.95, 0.09, 0.2, 0.04, 'water', 0, 'g'); }
    return out(k, [[0, 0, 0.75, 2.0]], [A('visitor', 0, 0, PI, 'lie'), A('staff', 0, -1.4, 0, 'stand')]);
  }, { group: 'medical' });

  P.define('operatingTable', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, 0.1, 0.62, 0.07, 1.0, 'dark');
    k.s(0, 0.07, 0.1, 0.3, 0.43, 0.4, 'steel');
    k.s(0, 0.5, 0.05, 0.56, 0.14, 1.25, 'black');                              // three padded sections and two arm boards
    k.s(0, 0.52, -0.8, 0.4, 0.12, 0.44, 'black');
    k.s(0, 0.52, 0.86, 0.5, 0.12, 0.36, 'black');
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.56, 0.54, -0.36, 0.6, 0.08, 0.16, 'black', sx * 0.25);
    k.s(0, 0.64, 0.3, 0.7, 0.25, 1.0, 'medical');                              // surgical drape
    k.s(0, 0.64, -0.78, 0.26, 0.05, 0.26, 'dark', 0, 'cy');                    // head ring
    k.s(-0.62, 0, -1.2, 0.32, 0.05, 0.32, 'dark', 0, 'cy');                    // lamp on a floor column with an arm over the table
    k.s(-0.62, 0.05, -1.2, 0.09, 2.1, 0.09, 'metal', 0, 'cy');
    k.s(-0.26, 2.08, -0.775, 1.16, 0.06, 0.07, 'metal', -0.868);
    k.s(0.1, 2.02, -0.35, 0.06, 0.09, 0.06, 'metal');
    k.s(0.1, 1.9, -0.35, 0.62, 0.12, 0.62, 'white', 0, 'cy');
    k.s(0.1, 1.88, -0.35, 0.5, 0.02, 0.5, 'lamp', 0, 'cye');
    k.s(0.56, 0, 0.98, 0.32, 0.03, 0.32, 'dark', 0, 'cy');                     // instrument stand reaching over the legs
    k.s(0.56, 0.03, 0.98, 0.03, 0.97, 0.03, 'metal', 0, 'cy');
    k.s(0.36, 1.0, 0.9, 0.52, 0.03, 0.34, 'metal');
    k.s(0.3, 1.03, 0.9, 0.3, 0.012, 0.2, 'medical'); k.s(0.3, 1.042, 0.88, 0.2, 0.012, 0.03, 'steel'); k.s(0.32, 1.042, 0.94, 0.16, 0.012, 0.03, 'steel');
    return out(k, [[0, 0, 0.8, 2.1], [-0.62, -1.2, 0.3, 0.3], [0.56, 0.98, 0.3, 0.3]],
      [A('visitor', 0, 0, PI, 'lie'), A('staff', 0.85, 0.2, -H, 'stand'), A('staff', -0.85, 0.2, H, 'stand'), A('staff', 0, -1.42, 0, 'stand')]);
  }, { group: 'medical' });

  P.define('wheelchair', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0.44, 0.02, 0.46, 0.06, 0.44, 'dark');
    k.s(0, 0.5, -0.2, 0.46, 0.42, 0.04, 'dark');
    for (sx = -1; sx <= 1; sx += 2) {
      k.s(sx * 0.27, 0, -0.1, 0.04, 0.6, 0.6, 'rubber', 0, 'cx');              // big wheel and hub
      k.s(sx * 0.27, 0.2, -0.1, 0.06, 0.2, 0.2, 'metal', 0, 'cx');
      k.s(sx * 0.2, 0, 0.3, 0.03, 0.14, 0.14, 'rubber', 0, 'cx');              // caster
      k.s(sx * 0.22, 0.14, 0.12, 0.03, 0.3, 0.5, 'metal');                     // side frame
      k.s(sx * 0.12, 0.1, 0.42, 0.17, 0.02, 0.14, 'metal');                    // foot plate
      k.s(sx * 0.24, 0.5, 0, 0.04, 0.2, 0.34, 'black');                        // arm rest
      k.s(sx * 0.21, 0.92, -0.26, 0.03, 0.03, 0.14, 'black');                  // push handle
    }
    return out(k, [[0, 0.05, 0.62, 0.8]], [A('visitor', 0, 0.02, 0, 'sit')]);
  }, { group: 'medical' });

  P.define('curtain', function (o, rng) {
    var k = kit(), i, sx;
    for (sx = -1; sx <= 1; sx += 2) { k.s(sx * 1.08, 0, 0, 0.04, 1.92, 0.04, 'metal'); k.s(sx * 1.08, 0, 0, 0.3, 0.03, 0.3, 'dark', 0, 'cy'); }
    k.s(0, 1.89, 0, 2.2, 0.03, 0.04, 'metal');
    if (o.plain) k.s(0, 0.28, 0, 2.08, 1.61, 0.05, 'medical');                 // drawn flat: for buildings with very many of them
    else for (i = 0; i < 6; i++) k.s(-1.04 + (i + 0.5) * 0.3467, 0.28, i % 2 ? 0.03 : -0.03, 0.36, 1.61, 0.05, 'medical');   // six folds
    return out(k, [[0, 0, 2.2, 0.12]], []);
  }, { group: 'medical' });

  P.define('monitorVitals', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.46, 0.04, 0.46, 'dark', 0, 'cy');
    k.s(0, 0.04, 0, 0.045, 1.1, 0.045, 'metal', 0, 'cy');
    k.s(0, 0.7, 0.02, 0.26, 0.14, 0.2, 'light');
    k.s(0, 1.12, 0, 0.38, 0.3, 0.16, 'light');
    k.s(0, 1.15, 0.08, 0.32, 0.24, 0.02, 'black');
    k.s(-0.02, 1.33, 0.092, 0.24, 0.022, 0.012, 'medical', 0, 'e');            // three traces
    k.s(0.02, 1.27, 0.092, 0.2, 0.022, 0.012, 'screen', 0, 'e');
    k.s(-0.03, 1.21, 0.092, 0.22, 0.022, 0.012, 'safety', 0, 'e');
    k.s(0, 1.42, 0, 0.1, 0.03, 0.06, 'hazard', 0, 'e');                        // alarm light
    return out(k, [[0, 0, 0.45, 0.45]], []);
  }, { group: 'medical' });

  P.define('medCart', function (o, rng) {
    var k = kit(), i, sx, sz, fronts = ['light', 'light', 'medical', 'hazard'];
    for (sx = -1; sx <= 1; sx += 2) for (sz = -1; sz <= 1; sz += 2) k.s(sx * 0.26, 0, sz * 0.17, 0.06, 0.1, 0.06, 'rubber', 0, 'cy');
    k.s(0, 0.1, 0, 0.62, 0.78, 0.46, 'white');
    for (i = 0; i < 4; i++) k.s(0, 0.14 + i * 0.18, 0.23, 0.56, 0.16, 0.02, fronts[i]);
    k.s(0, 0.88, 0, 0.66, 0.03, 0.5, 'metal');
    k.s(-0.2, 0.91, -0.08, 0.14, 0.16, 0.14, 'safety');                        // sharps bin, bottle, box of gloves
    k.s(0.08, 0.91, 0.06, 0.08, 0.14, 0.08, 'white', 0, 'cy');
    k.s(0.22, 0.91, -0.1, 0.14, 0.06, 0.22, 'paper');
    k.s(0.345, 0.76, 0, 0.05, 0.04, 0.4, 'metal');                             // push handle
    return out(k, [[0, 0, 0.7, 0.5]], []);
  }, { group: 'medical' });

  P.define('sink', function (o, rng) {
    var k = kit();
    k.s(0, 0, 0, 0.6, 0.82, 0.48, 'white');
    k.s(-0.145, 0.08, 0.24, 0.27, 0.68, 0.02, 'light'); k.s(0.145, 0.08, 0.24, 0.27, 0.68, 0.02, 'light');
    k.s(0, 0.82, 0, 0.64, 0.06, 0.52, 'light');
    k.s(0, 0.88, 0.03, 0.46, 0.012, 0.3, 'steel');                             // bowl
    k.s(0, 0.88, 0.03, 0.38, 0.02, 0.22, 'water');
    k.s(0, 0.88, -0.19, 0.03, 0.22, 0.03, 'metal'); k.s(0, 1.07, -0.12, 0.03, 0.03, 0.17, 'metal');
    k.s(0, 0.88, -0.245, 0.64, 0.72, 0.03, 'white');                           // splashback with soap and paper towels
    k.s(-0.2, 1.2, -0.21, 0.08, 0.18, 0.06, 'medical');
    k.s(0.13, 1.24, -0.19, 0.26, 0.22, 0.1, 'light');
    k.s(0.13, 1.2, -0.17, 0.14, 0.05, 0.02, 'paper');
    return out(k, [[0, 0, 0.6, 0.5]], []);
  }, { group: 'medical' });

  P.define('nurseStation', function (o, rng) {
    var k = kit(), T = 0.74, sx, i, files = ['medical', 'paper', 'hazard', 'fabric2'];
    k.s(0, 0, 0.72, 3.2, 1.06, 0.16, 'light');                                 // front run: wall, color band, ledge, work surface
    k.s(0, 0.36, 0.8, 3.0, 0.3, 0.02, 'medical');
    k.s(0, 1.06, 0.66, 3.26, 0.05, 0.34, 'wood');
    k.s(0, 0.7, 0.36, 2.88, 0.04, 0.56, 'white');
    for (sx = -1; sx <= 1; sx += 2) {                                          // the two wings
      k.s(sx * 1.52, 0, -0.08, 0.16, 1.06, 1.44, 'light');
      k.s(sx * 1.5, 1.06, -0.165, 0.26, 0.05, 1.31, 'wood');
      k.s(sx * 1.17, 0.7, -0.36, 0.54, 0.04, 0.88, 'white');
      monitor(k, sx * 0.6, 0.42, T, 0.5, 0.32, PI + sx * 0.12);
      keyboard(k, sx * 0.6, 0.2, T);
      k.add(swivel('dark'), sx * 0.6, -0.15, rng.range(-0.2, 0.2));
    }
    k.s(0, T, 0.3, 0.17, 0.04, 0.22, 'dark');                                  // phone
    for (i = 0; i < 4; i++) k.s(1.17, T, -0.68 + i * 0.11, 0.3, 0.26 - (i % 2) * 0.03, 0.08, files[i]);   // patient files
    k.s(-1.17, T, -0.5, 0.38, 0.2, 0.4, 'light'); k.s(-1.17, T + 0.2, -0.46, 0.22, 0.012, 0.26, 'paper');   // label printer
    k.s(-0.9, 1.11, 0.66, 0.3, 0.012, 0.21, 'paper', 0.1);                     // clipboard and a plant on the ledge
    sprig(k, rng, 1.2, 0.66, 1.11, 1.4);
    return out(k, [[0, 0.44, 3.2, 0.72], [-1.3, -0.36, 0.6, 0.88], [1.3, -0.36, 0.6, 0.88]],
      [A('staff', -0.6, -0.15, 0, 'sit'), A('staff', 0.6, -0.15, 0, 'sit'), A('visitor', 0, 1.15, PI, 'stand')]);
  }, { group: 'medical' });

  P.define('scanner', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, -0.85, 2.0, 0.34, 0.86, 'mid');                                  // gantry: base, ring housing, inner ring, bore
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.96, 0, -0.85, 0.12, 1.3, 0.6, 'steel');
    k.s(0, 0.06, -0.85, 1.96, 1.96, 0.8, 'white', 0, 'cz');
    k.s(0, 0.29, -0.85, 1.5, 1.5, 0.86, 'light', 0, 'cz');
    k.s(0, 0.65, -0.85, 0.78, 0.78, 0.9, 'black', 0, 'cz');
    k.s(0, 1.54, -0.415, 0.36, 0.05, 0.02, 'screen', 0, 'e');
    k.s(0.56, 0.84, -0.415, 0.13, 0.22, 0.02, 'dark'); k.s(0.56, 0.96, -0.408, 0.06, 0.06, 0.02, 'medical', 0, 'e');   // control pad beside the bore
    k.s(-0.56, 0.9, -0.415, 0.1, 0.3, 0.02, 'brand');
    k.s(0, 2.02, -0.85, 0.6, 0.02, 0.5, 'mid');
    k.s(0, 0, 0.45, 0.46, 0.5, 1.3, 'light');                                  // patient table that slides into the bore
    k.s(0, 0.5, 0.125, 0.52, 0.08, 2.25, 'white');
    k.s(0, 0.58, 0.2, 0.46, 0.06, 2.0, 'dark');
    k.s(0, 0.64, -0.36, 0.3, 0.05, 0.24, 'dark');
    k.s(0.82, 0, 1.0, 0.7, 0.9, 0.42, 'light');                                // operator console behind a glass shield
    k.s(0.82, 0.9, 1.0, 0.76, 0.04, 0.48, 'mid');
    monitor(k, 0.72, 0.94, 0.94, 0.42, 0.28, 0);
    keyboard(k, 0.74, 1.12, 0.94);
    k.s(1.07, 0.94, 1.08, 0.14, 0.04, 0.14, 'dark'); k.s(1.07, 0.98, 1.08, 0.07, 0.03, 0.07, 'hazard', 0, 'cy');
    k.s(0.82, 0.94, 0.79, 0.76, 0.75, 0.03, 'glass', 0, 'g');
    return out(k, [[0, -0.85, 2.04, 0.86], [0, 0.45, 0.56, 1.7], [0.82, 1.0, 0.76, 0.48]], [A('visitor', 0, 0.3, PI, 'lie'), A('staff', 0.82, 1.65, PI, 'stand')]);
  }, { group: 'medical' });

  P.define('pharmacyShelf', function (o, rng) {
    var k = kit(), y = [0.1, 0.48, 0.86, 1.24, 1.62], i, last = '';
    k.s(0, 0, -0.185, 1.2, 2.0, 0.03, 'white');
    k.s(-0.58, 0, 0, 0.04, 2.0, 0.4, 'white'); k.s(0.58, 0, 0, 0.04, 2.0, 0.4, 'white');
    k.s(0, 0, 0.005, 1.12, 0.1, 0.36, 'light');
    for (i = 1; i < 5; i++) k.s(0, y[i] - 0.03, 0.005, 1.12, 0.03, 0.35, 'light');
    k.s(0, 1.97, 0.005, 1.12, 0.03, 0.36, 'light');
    for (i = 0; i < 5; i++) last = row(k, rng, -0.52, 0.52, y[i], 0.03, 0.26, 0.25, 3, PACKS, 0.04, last);
    return out(k, [[0, 0, 1.2, 0.4]], []);
  }, { group: 'medical' });

  /* ================================================================== lab */
  P.define('labBench', function (o, rng) {
    var k = kit(), T = 0.92, i, sx, bottles = ['brand2', 'white', 'brand', 'medical', 'woodDark'];
    k.s(0, 0, 0, 1.9, 0.08, 0.66, 'dark');
    for (sx = -1; sx <= 1; sx += 2) {
      k.s(sx * 0.66, 0.08, 0, 0.66, 0.79, 0.76, 'white');                      // two base units, knee room between them
      k.s(sx * 0.66, 0.14, 0.38, 0.6, 0.66, 0.02, 'light');
      k.s(sx * 0.96, T, -0.33, 0.04, 0.42, 0.12, 'metal');                     // posts of the reagent shelf
    }
    k.s(0, 0.87, 0, 2.0, 0.05, 0.8, 'dark');
    k.s(0, T + 0.42, -0.33, 1.96, 0.03, 0.16, 'light');
    for (i = 0; i < 4; i++) k.s(-0.7 + i * 0.42 + rng.range(-0.08, 0.08), T + 0.45, -0.33, 0.09, 0.14 + 0.08 * rng(), 0.09, bottles[(i + rng.int(0, 4)) % 5], 0, 'cy');
    k.s(-0.55, T, 0.05, 0.16, 0.03, 0.22, 'dark');                             // microscope
    k.s(-0.55, T + 0.03, -0.03, 0.05, 0.3, 0.06, 'white');
    k.s(-0.55, T + 0.27, 0.04, 0.08, 0.09, 0.2, 'white');
    k.s(-0.55, T + 0.12, 0.07, 0.12, 0.015, 0.12, 'black');
    k.s(-0.55, T + 0.36, 0.1, 0.045, 0.08, 0.045, 'dark', 0, 'cy');
    k.s(0.1, T, -0.05, 0.13, 0.11, 0.13, 'water', 0, 'cyg');                   // glassware
    k.s(0.1, T + 0.11, -0.05, 0.045, 0.09, 0.045, 'glass', 0, 'cyg');
    k.s(0.3, T, 0.08, 0.08, 0.22, 0.08, 'medical', 0, 'cyg');
    k.s(0.46, T, -0.1, 0.11, 0.14, 0.11, 'hazard', 0, 'cyg');
    k.s(0.76, T, 0.1, 0.32, 0.07, 0.12, 'white');                              // rack of capped sample tubes
    k.s(0.76, T + 0.07, 0.1, 0.28, 0.07, 0.035, 'hazard');
    k.s(-0.14, T, 0.22, 0.2, 0.012, 0.28, 'paper', rng.range(-0.3, 0.3));      // lab notebook
    return out(k, [[0, 0, 2.0, 0.8]], [A('staff', 0, 0.7, PI, 'stand')]);
  }, { group: 'lab' });

  P.define('fumeHood', function (o, rng) {
    var k = kit(), sx;
    k.s(0, 0, 0, 1.5, 0.9, 0.8, 'light');
    k.s(-0.36, 0.08, 0.4, 0.68, 0.74, 0.02, 'safety');                         // the yellow door is the solvent cupboard
    k.s(0.38, 0.08, 0.4, 0.68, 0.74, 0.02, 'white');
    k.s(0, 0.9, 0, 1.5, 0.05, 0.85, 'dark');
    k.s(0, 0.95, -0.395, 1.5, 1.13, 0.06, 'light');
    for (sx = -1; sx <= 1; sx += 2) k.s(sx * 0.71, 0.95, 0.03, 0.08, 1.13, 0.79, 'light');
    k.s(0, 2.08, 0, 1.5, 0.22, 0.85, 'light');
    k.s(0, 2.3, 0, 1.3, 0.02, 0.66, 'mid');
    k.s(0.2, 2.3, -0.1, 0.34, 0.14, 0.34, 'metal', 0, 'cy');                   // exhaust duct
    k.s(0, 1.42, 0.38, 1.34, 0.66, 0.03, 'glass', 0, 'g');                     // sash, half down
    k.s(0, 1.38, 0.38, 1.34, 0.05, 0.05, 'metal');
    k.s(0, 2.05, 0, 1.2, 0.03, 0.5, 'lamp', 0, 'e');
    k.s(-0.3, 0.95, -0.1, 0.14, 0.12, 0.14, 'water', 0, 'cyg');                // work in progress
    k.s(0.08, 0.95, 0, 0.09, 0.24, 0.09, 'medical', 0, 'cyg');
    k.s(0.38, 0.95, -0.15, 0.2, 0.02, 0.14, 'dark'); k.s(0.38, 0.97, -0.2, 0.02, 0.5, 0.02, 'metal');
    k.s(0.71, 1.5, 0.426, 0.05, 0.16, 0.014, 'black'); k.s(0.71, 1.6, 0.43, 0.03, 0.03, 0.014, 'medical', 0, 'e');
    return out(k, [[0, 0, 1.5, 0.85]], [A('staff', 0, 0.8, PI, 'stand')]);
  }, { group: 'lab' });

  P.define('labFridge', function (o, rng) {
    var k = kit(), i, cols = ['medical', 'hazard', 'white', 'safety', 'paper', 'brand'];
    k.s(0, 0, -0.02, 0.8, 1.95, 0.7, 'white');
    k.s(0, 0.4, 0.33, 0.66, 1.34, 0.02, 'dark');                               // inside, seen through the glass door: shelves and sample boxes
    for (i = 0; i < 4; i++) {
      if (i) k.s(0, 0.4 + i * 0.335 - 0.02, 0.343, 0.66, 0.02, 0.016, 'metal');
      k.s(-0.15 + rng.range(-0.04, 0.04), 0.4 + i * 0.335, 0.345, 0.22, 0.12 + 0.1 * rng(), 0.022, cols[(i + rng.int(0, 2)) % 6]);
      k.s(0.16 + rng.range(-0.04, 0.04), 0.4 + i * 0.335, 0.345, 0.2, 0.1 + 0.12 * rng(), 0.022, cols[(i * 2 + 3 + rng.int(0, 2)) % 6]);
    }
    k.s(0, 0.36, 0.368, 0.72, 1.42, 0.016, 'glass', 0, 'g');
    k.s(0.31, 0.9, 0.39, 0.03, 0.4, 0.03, 'metal');
    k.s(0, 1.82, 0.33, 0.8, 0.13, 0.03, 'light');
    k.s(0.2, 1.85, 0.35, 0.2, 0.07, 0.012, 'screen', 0, 'e');                  // temperature read-out
    k.s(0, 0.06, 0.33, 0.7, 0.24, 0.03, 'mid');
    k.s(0, 1.95, -0.04, 0.62, 0.02, 0.5, 'mid');
    return out(k, [[0, 0, 0.8, 0.75]], []);
  }, { group: 'lab' });

  P.define('analyzer', function (o, rng) {
    var k = kit(), i, a;
    k.s(0, 0, 0, 1.2, 0.75, 0.78, 'light');
    k.s(-0.3, 0.1, 0.39, 0.54, 0.56, 0.02, 'white'); k.s(0.3, 0.1, 0.39, 0.54, 0.56, 0.02, 'white');
    k.s(0, 0.75, -0.04, 1.2, 0.5, 0.7, 'white');
    k.s(-0.24, 1.25, -0.06, 0.46, 0.05, 0.46, 'mid', 0, 'cy');                 // sample wheel under a tinted hood
    for (i = 0; i < 4; i++) { a = i * H + 0.4; k.s(-0.24 + Math.sin(a) * 0.15, 1.3, -0.06 + Math.cos(a) * 0.15, 0.05, 0.09, 0.05, i % 2 ? 'hazard' : 'medical', 0, 'cy'); }
    k.s(-0.24, 1.25, -0.06, 0.62, 0.26, 0.56, 'glass', 0, 'g');
    k.s(0.4, 1.25, -0.2, 0.05, 0.2, 0.05, 'dark');                             // touch screen on a post
    screen(k, 0.4, -0.16, 1.4, 0.34, 0.26, -0.2);
    k.s(-0.1, 0.9, 0.33, 0.5, 0.05, 0.12, 'metal');                            // loading tray with a rack
    k.s(-0.1, 0.95, 0.33, 0.4, 0.06, 0.08, 'medical');
    k.s(0.42, 0.85, 0.312, 0.2, 0.03, 0.014, 'medical', 0, 'e');
    return out(k, [[0, 0, 1.2, 0.8]], [A('staff', 0, 0.75, PI, 'stand')]);
  }, { group: 'lab' });

  P.define('gasCylinders', function (o, rng) {
    var k = kit(), sx, x;
    k.s(0, 0, 0, 0.6, 0.04, 0.3, 'dark');
    k.s(0, 0.04, -0.135, 0.6, 1.1, 0.03, 'mid');
    for (sx = -1; sx <= 1; sx += 2) {
      x = sx * 0.14;
      k.s(x, 0.04, 0.01, 0.23, 1.2, 0.23, sx < 0 ? 'steel' : 'dark', 0, 'cy');
      k.s(x, 1.24, 0.01, 0.16, 0.1, 0.16, sx < 0 ? 'white' : 'safety', 0, 'cy');
      k.s(x, 1.34, 0.01, 0.07, 0.1, 0.07, 'brand2', 0, 'cy');
    }
    k.s(0, 0.85, 0.01, 0.56, 0.04, 0.27, 'black');                             // strap
    return out(k, [[0, 0, 0.6, 0.3]], []);
  }, { group: 'lab' });

  /* ================================================================== store */
  P.define('shelfGondola', function (o, rng) {
    var len = Math.round(num(o.len, 3, 1, 10) * 100) / 100, k = kit(), sd, n1 = Math.max(2, Math.min(5, Math.round(len * 1.3))), n2 = Math.max(1, Math.min(4, Math.round(len * 0.9))), x0 = -len / 2 + 0.04, x1 = len / 2 - 0.04, last = '';
    k.s(0, 0, 0, len, 0.14, 1.0, 'mid');                                       // base deck, spine and cap
    k.s(0, 0.14, 0, len, 1.5, 0.05, 'light');
    k.s(0, 1.64, 0, len, 0.06, 0.14, 'dark');
    for (sd = -1; sd <= 1; sd += 2) {                                          // shelves step back toward the top, so every level shows from above
      k.s(0, 0.63, sd * 0.205, len, 0.03, 0.36, 'light'); k.s(0, 1.13, sd * 0.165, len, 0.03, 0.28, 'light');
      k.s(0, 0.625, sd * 0.39, len, 0.04, 0.012, 'paper'); k.s(0, 1.125, sd * 0.31, len, 0.04, 0.012, 'paper');   // price rails
      last = row(k, rng, x0, x1, 0.14, sd * 0.265, 0.4, 0.4, n1, GOODS, 0.05, last, sd);
      last = row(k, rng, x0, x1, 0.66, sd * 0.2, 0.3, 0.38, n1, GOODS, 0.05, last, sd);
      last = row(k, rng, x0, x1, 1.16, sd * 0.155, 0.22, 0.32, n2, GOODS, 0.05, last, sd);
    }
    return out(k, [[0, 0, len, 1.0]], [], [len, 1.0, 1.7]);
  }, { group: 'store', variants: [{ len: 2 }, { len: 5 }] });

  P.define('shelfWall', function (o, rng) {
    var k = kit(), y = [0.14, 0.56, 0.96, 1.36], dp = [0.42, 0.38, 0.34, 0.3], i, last = '';
    k.s(0, 0, -0.225, 2.0, 2.1, 0.05, 'light');
    k.s(-0.98, 0, 0, 0.04, 2.1, 0.5, 'light'); k.s(0.98, 0, 0, 0.04, 2.1, 0.5, 'light');
    k.s(0, 0, 0.01, 1.92, 0.14, 0.46, 'mid');
    for (i = 1; i < 4; i++) k.s(0, y[i] - 0.03, -0.2 + dp[i] / 2 + 0.01, 1.92, 0.03, dp[i], 'light');
    k.s(0, 1.84, 0.215, 2.0, 0.24, 0.05, 'brand');                             // sign band
    for (i = 0; i < 4; i++) last = row(k, rng, -0.92, 0.92, y[i], -0.2 + dp[i] / 2 - 0.01, dp[i] - 0.06, i === 3 ? 0.4 : 0.34, 3, GOODS, 0.05, last);
    return out(k, [[0, 0, 2.0, 0.5]], []);
  }, { group: 'store' });

  P.define('displayTable', function (o, rng) {
    var k = kit(), T = 0.75, cloth = ['fabric', 'fabric2', 'medical', 'hazard', 'brand', 'paper', 'mid'], spots = [[-0.52, 0.22], [-0.08, 0.28], [0.42, 0.24], [0.56, -0.24]], i, j, n, c = rng.int(0, 6);
    k.s(0, 0.7, 0, 1.6, 0.05, 1.0, 'wood');
    k.s(-0.72, 0, 0, 0.06, 0.7, 0.9, 'woodDark'); k.s(0.72, 0, 0, 0.06, 0.7, 0.9, 'woodDark');
    k.s(0, 0.3, 0, 1.38, 0.04, 0.8, 'wood');                                   // stock on the lower shelf
    k.s(-0.3, 0.34, 0, 0.4, 0.2, 0.3, 'cardboard'); k.s(0.32, 0.34, 0.1, 0.34, 0.26, 0.34, 'white');
    k.s(-0.1, T, -0.22, 0.7, 0.18, 0.4, 'white');                              // riser with boxed goods and a price card
    k.s(-0.28, T + 0.18, -0.22, 0.2, 0.2, 0.2, 'brand2', 0.2); k.s(0.04, T + 0.18, -0.2, 0.24, 0.12, 0.18, 'paper', -0.1);
    k.s(0.2, T + 0.18, -0.34, 0.03, 0.16, 0.2, 'brand', 0.4);
    for (i = 0; i < 4; i++) {                                                  // piles of folded textiles
      n = rng.int(2, 3);
      for (j = 0; j < n; j++) k.s(spots[i][0], T + j * 0.05, spots[i][1], 0.32, 0.05, 0.4, cloth[(c + i * 2 + j) % 7], i === 3 ? H + rng.range(-0.08, 0.08) : rng.range(-0.08, 0.08));
    }
    return out(k, [[0, 0, 1.6, 1.0]], []);
  }, { group: 'store' });

  P.define('displaySofa', function (o, rng) {
    var k = kit(), s = kit(), c = rng.pick([['fabric2', 'brand'], ['fabric', 'brand2'], ['fabric2', 'hazard']]);
    k.s(0, 0, 0, 2.14, 0.06, 1.04, 'white');                                   // it stands on a low platform, with a price card
    sofaBody(s, 2.0, 0.9, 3, c[0], c[0]);
    s.s(-0.62, 0.44, -0.14, 0.32, 0.28, 0.1, c[1], 0.25); s.s(0.6, 0.44, -0.13, 0.3, 0.26, 0.1, 'paper', -0.3);
    s.s(0.9, 0.58, 0.12, 0.22, 0.02, 0.5, c[1]); s.s(1.01, 0.3, 0.12, 0.02, 0.3, 0.5, c[1]);   // a throw over one arm
    s.s(0.05, 0.44, 0.2, 0.03, 0.18, 0.14, 'paper', 0.5);
    k.add(s.b, 0, 0, 0, 0.06);
    return out(k, [[0, 0, 2.0, 0.9]], []);
  }, { group: 'store' });

  P.define('displayBed', function (o, rng) {
    var k = kit(), c = rng.pick([['fabric', 'brand2'], ['fabric2', 'brand'], ['mid', 'hazard']]);
    k.s(0, 0, 0, 1.6, 0.28, 2.1, 'wood');
    k.s(0, 0, -1.02, 1.64, 1.05, 0.08, 'woodDark');                             // headboard
    k.s(0, 0.28, 0.03, 1.5, 0.2, 1.98, 'white');
    k.s(0, 0.48, 0.35, 1.54, 0.07, 1.36, c[0]);                                // duvet, sheet folded back, runner across the foot
    k.s(0, 0.48, -0.4, 1.54, 0.08, 0.16, 'white');
    k.s(0, 0.55, 0.78, 1.56, 0.03, 0.34, c[1]);
    k.s(-0.38, 0.48, -0.72, 0.62, 0.12, 0.38, 'paper', 0.05); k.s(0.38, 0.48, -0.72, 0.62, 0.12, 0.38, 'paper', -0.04);
    k.s(0.02, 0.56, -0.6, 0.4, 0.26, 0.1, c[1], 0.1);
    k.s(0.5, 0.55, 0.3, 0.16, 0.012, 0.22, 'paper', 0.3);                      // price card
    return out(k, [[0, 0, 1.6, 2.1]], []);
  }, { group: 'store' });

  P.define('promoStand', function (o, rng) {
    var k = kit(), sd, z, i;
    k.s(0, 0, 0, 0.8, 0.08, 0.8, 'dark');
    k.s(0, 0.08, 0, 0.72, 1.7, 0.14, 'brand');
    k.s(0, 1.78, 0, 0.76, 0.06, 0.18, 'brand2');
    for (sd = -1; sd <= 1; sd += 2) {                                          // a poster on both faces: headline block, two lines, one highlight
      z = sd * 0.07;
      k.s(0, 0.95, z, 0.58, 0.72, 0.02, 'paper');
      k.s(-0.05 * sd, 1.42, z + sd * 0.006, 0.4, 0.16, 0.02, 'brand');
      k.s(-0.08 * sd, 1.28, z + sd * 0.006, 0.34, 0.04, 0.02, 'dark'); k.s(-0.12 * sd, 1.18, z + sd * 0.006, 0.26, 0.04, 0.02, 'mid');
      k.s(0.14 * sd, 1.0, z + sd * 0.006, 0.2, 0.14, 0.02, 'brand2');
    }
    k.s(0, 0.5, 0.14, 0.52, 0.14, 0.14, 'light');                              // leaflets
    for (i = 0; i < 3; i++) k.s(-0.16 + i * 0.16, 0.56, 0.15, 0.12, 0.2, 0.04, i === 1 ? 'fabric2' : 'paper');
    return out(k, [[0, 0, 0.8, 0.8]], []);
  }, { group: 'store' });

  /* +z is the handle end, where the shopper pushes */
  P.define('cartShopping', function (o, rng) {
    var k = kit(), sx, sz;
    for (sx = -1; sx <= 1; sx += 2) {
      for (sz = -1; sz <= 1; sz += 2) k.s(sx * 0.22, 0, sz * 0.34, 0.04, 0.12, 0.12, 'rubber', 0, 'cx');
      k.s(sx * 0.24, 0.16, 0.38, 0.03, 0.82, 0.03, 'metal');
      k.s(sx * 0.25, 0.5, -0.04, 0.02, 0.38, 0.8, 'steel', 0, 'g');            // basket sides read as mesh
      k.s(sx * 0.25, 0.88, -0.04, 0.03, 0.025, 0.82, 'metal');
    }
    k.s(0, 0.12, 0, 0.5, 0.04, 0.84, 'metal');
    k.s(0, 0.16, -0.3, 0.06, 0.34, 0.06, 'metal');
    k.s(0, 0.5, -0.04, 0.5, 0.03, 0.8, 'metal');
    k.s(0, 0.5, -0.44, 0.5, 0.38, 0.02, 'steel', 0, 'g'); k.s(0, 0.5, 0.36, 0.5, 0.38, 0.02, 'steel', 0, 'g');
    k.s(0, 0.96, 0.42, 0.56, 0.04, 0.04, 'brand');
    k.s(-0.08, 0.53, -0.2, 0.2, 0.22, 0.16, 'cardboard', 0.2);                 // shopping
    k.s(0.1, 0.53, 0.05, 0.14, 0.3, 0.14, 'medical');
    k.s(-0.06, 0.53, 0.2, 0.22, 0.12, 0.14, 'hazard', -0.2);
    return out(k, [[0, 0, 0.6, 0.95]], []);
  }, { group: 'store' });

  P.define('fittingRoom', function (o, rng) {
    var k = kit(), i, col = rng.pick(['brand', 'fabric', 'brand2']);
    k.s(0, 0, 0.03, 1.08, 0.03, 1.14, 'fabric2');
    k.s(0, 0, -0.57, 1.2, 2.05, 0.06, 'light');
    k.s(-0.57, 0, 0.03, 0.06, 2.05, 1.14, 'light'); k.s(0.57, 0, 0.03, 0.06, 2.05, 1.14, 'light');
    k.s(0, 2.0, 0.56, 1.2, 0.04, 0.04, 'metal');                               // curtain on a rail, drawn most of the way
    for (i = 0; i < 3; i++) k.s(-0.42 + i * 0.24, 0.2, 0.56 + (i % 2 ? 0.025 : -0.025), 0.25, 1.8, 0.05, col);
    k.s(0.08, 0.3, -0.535, 0.5, 1.5, 0.02, 'glass');                           // mirror
    k.s(0.32, 0.03, -0.28, 0.36, 0.42, 0.3, 'wood');                           // stool
    k.s(0.535, 1.5, 0.1, 0.02, 0.04, 0.5, 'metal');                            // rail with two garments
    k.s(0.5, 0.9, 0, 0.05, 0.62, 0.3, 'hazard'); k.s(0.5, 1.0, 0.27, 0.05, 0.52, 0.22, 'fabric');
    return out(k, [[0, 0, 1.2, 1.2]], []);
  }, { group: 'store' });

  /* ==== END: more groups are added above this line ==== */
})(typeof window !== 'undefined' ? window : globalThis);
