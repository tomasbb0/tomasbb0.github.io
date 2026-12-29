/* Cutaway: stakeholder sites (Catalog C in docs/PROPS_SPEC.md).
   Fifteen 16 x 12 m cut-away plots: the physical places of the outside parties an organization deals with.
   Each returns { boxes, anchors, w: 16, d: 12, port, sign }. Front is +z. Self-contained: needs only
   util.js and props-core.js. Works in a browser and in node.

   Shared by every site:
   - a ground slab from y = -0.06 to 0 with a thin kerb around it;
   - building walls 1.2 m high with a dark cap, like the main building, so the plan reads from above;
   - tall landmark pieces stand in the back half, or are open colonnades at the front (bank, court, government),
     so they do not hide the plot when seen from the front;
   - a small pillar box in the company's livery stands on the port (0, 5.2): documents arrive and leave there;
   - both front corners stay empty; the name label goes on (-6.5, 5.2);
   - the engine puts two people on a site today, so the first two anchors are the most telling spots;
   - rng picks paints and small details and mirrors the plot left to right, so that two sites of the same
     type next to each other differ. opts.flip (true or false) forces the mirror. */
(function (root) {
  'use strict';
  var OS = root.OS; var P = OS.Props, K = P.kit, S = OS.Sites;
  var PI = Math.PI, Q = PI / 2;
  var WH = 1.2;                                        // wall height
  var L1 = 0.03, L2 = 0.06, L3 = 0.09, L4 = 0.12;      // tops of flat layers that lie on each other
  var PAINTS = ['paint1', 'paint2', 'paint3', 'paint4', 'hazard', 'cont2', 'cont3'];
  var CONTS = ['cont1', 'cont2', 'cont3'];

  /* ------------------------------------------------------------------ parts (local space, front toward +z) */

  /* where documents arrive and leave: a pillar box in the company's colors with a small light */
  function docPost() {
    return [[0, 0.5, 0, 0.44, 1.0, 0.44, 'brand', 0, 'cy'], [0, 1.04, 0, 0.56, 0.08, 0.56, 'brand2', 0, 'cy'],
      [0, 0.8, 0.21, 0.28, 0.06, 0.04, 'black'], [0, 1.15, 0, 0.18, 0.14, 0.18, 'lamp', 0, 'cye']];
  }
  /* the sitter is at the origin and faces +z */
  function chair(c) { c = c || 'fabric'; return [[0, 0.27, 0, 0.44, 0.38, 0.44, c], [0, 0.72, -0.2, 0.44, 0.52, 0.07, c]]; }
  function armchair(c) { c = c || 'fabric'; return [[0, 0.25, 0.03, 0.56, 0.4, 0.62, 'light'], [0, 0.45, -0.34, 0.8, 0.9, 0.14, c], [-0.34, 0.33, 0.03, 0.12, 0.66, 0.62, c], [0.34, 0.33, 0.03, 0.12, 0.66, 0.62, c]]; }
  /* back along -z, sitters face +z */
  function sofa(len, c) {
    c = c || 'fabric';
    return [[0, 0.25, 0, len - 0.34, 0.4, 0.8, 'light'], [0, 0.45, -0.46, len, 0.9, 0.16, c], [-len / 2 + 0.09, 0.33, 0, 0.18, 0.66, 0.8, c], [len / 2 - 0.09, 0.33, 0, 0.18, 0.66, 0.8, c]];
  }
  /* standing on a desk top, screen toward +z */
  function monitor() { return [[0, 0.98, 0, 0.62, 0.42, 0.06, 'dark'], [0, 0.98, 0.036, 0.56, 0.36, 0.02, 'screen', 0, 'e']]; }
  /* 1.5 x 0.75 desk, the user sits on the +z side */
  function desk(o) {
    o = o || {};
    var b = [[0, 0.72, 0, 1.5, 0.06, 0.75, o.top || 'wood'], [0, 0.345, -0.3, 1.4, 0.69, 0.05, 'metal'], [0, 0.765, 0.14, 0.44, 0.03, 0.16, 'dark']];
    b = b.concat(K.xf(monitor(), 0, -0.2));
    if (o.paper) b.push([0.5, 0.76, 0.06, 0.22, 0.02, 0.3, 'paper']);
    if (o.chair !== false) b = b.concat(K.xf(chair(o.fab), 0, 0.62, PI));
    return b;
  }
  /* n desks a side, back to back along x with a screen between them, chairs at z = +1 and -1 */
  function bench(n) {
    var L = n * 1.5, i, s, x;
    var b = [[0, 0.72, 0, L, 0.06, 1.5, 'wood'], [0, 0.345, 0, L - 0.3, 0.69, 0.06, 'metal'], [-L / 2 + 0.05, 0.345, 0, 0.06, 0.69, 1.3, 'metal'], [L / 2 - 0.05, 0.345, 0, 0.06, 0.69, 1.3, 'metal'],
      [0, 0.97, 0, L - 0.1, 0.44, 0.06, 'fabric']];
    for (i = 0; i < n; i++) for (s = -1; s <= 1; s += 2) {
      x = -L / 2 + 0.75 + i * 1.5;
      b.push([x, 0.94, s * 0.12, 0.6, 0.36, 0.04, 'screen', 0, 'e'], [x, 0.765, s * 0.48, 0.42, 0.03, 0.15, 'dark']);
      b = b.concat(K.xf(chair(), x, s, s > 0 ? PI : 0));
    }
    return b;
  }
  /* head toward -z, 2.1 long */
  function bed(w, blanket, frame) {
    var b = [[0, 0.24, 0, w, 0.36, 2.1, frame ? 'metal' : 'white'], [0, 0.5, 0.3, w + 0.04, 0.16, 1.45, blanket || 'fabric'], [0, 0.5, -1.09, w + 0.1, 1.0, 0.1, frame ? 'metal' : 'woodDark']];
    if (w > 1.3) b.push([-w * 0.24, 0.49, -0.78, w * 0.4, 0.14, 0.38, 'paper'], [w * 0.24, 0.49, -0.78, w * 0.4, 0.14, 0.38, 'paper']);
    else b.push([0, 0.49, -0.78, w * 0.7, 0.14, 0.38, 'paper']);
    return b;
  }
  function plant(h) { h = h || 1.0; return [[0, 0.2, 0, 0.42, 0.4, 0.42, 'pot', 0, 'cy'], [0, 0.4 + (h - 0.4) / 2, 0, 0.62, h - 0.4, 0.62, 'plant', PI / 8, 'cy']]; }
  function tree(h, r) {
    return [[0, h * 0.24, 0, 0.3, h * 0.48, 0.3, 'woodDark', 0, 'cy'], [0, h * 0.6, 0, r * 2, h * 0.42, r * 2, 'plant', 0, 'cy'], [0, h * 0.88, 0, r * 1.3, h * 0.24, r * 1.3, 'plant', PI / 8, 'cy']];
  }
  function lamp(h) { return [[0, h / 2, 0, 0.1, h, 0.1, 'dark'], [0, h + 0.14, 0, 0.3, 0.28, 0.3, 'lamp', 0, 'cye']]; }
  /* yard light mast with two heads */
  function mast(h) {
    return [[0, h / 2, 0, 0.18, h, 0.18, 'steel'], [0, h - 0.1, 0, 1.5, 0.1, 0.14, 'steel'], [-0.6, h - 0.22, 0, 0.5, 0.14, 0.3, 'lamp', 0, 'e'], [0.6, h - 0.22, 0, 0.5, 0.14, 0.3, 'lamp', 0, 'e']];
  }
  /* about 1.8 x 4.3, nose toward +z: body, dark glasshouse, roof panel, so hood, cabin and trunk read from above */
  function car(paint, kind) {
    var g = kind === 'suv' ? [-1.8, 0.8, 0.6] : kind === 'hatch' ? [-1.9, 0.75, 0.5] : kind === 'van' ? [-2.05, 1.25, 0.9] : [-1.45, 0.8, 0.46];
    var zc = (g[0] + g[1]) / 2, len = g[1] - g[0], top = kind === 'suv' || kind === 'van' ? 0.9 : 0.78;
    return [[0, 0.33, 1.32, 1.88, 0.64, 0.64, 'rubber', 0, 'cx'], [0, 0.33, -1.3, 1.88, 0.64, 0.64, 'rubber', 0, 'cx'],
      [0, (top + 0.24) / 2, 0, 1.8, top - 0.24, 4.3, paint], [0, top + g[2] / 2, zc, 1.64, g[2], len, 'black'],
      [0, top + g[2] + 0.03, zc - 0.03, 1.52, 0.06, len - 0.8, paint], [0, 0.6, 2.15, 1.5, 0.12, 0.05, 'lamp', 0, 'e']];
  }
  /* box truck 2.5 wide, nose toward +z, len 6 to 8 */
  function truck(paint, cargo, stripe, len) {
    len = len || 7.5;
    var f = len / 2, cl = len - 2.0;
    var b = [[0, 0.5, f - 1.15, 2.5, 1.0, 1.0, 'rubber', 0, 'cx'], [0, 0.5, -f + 1.6, 2.5, 1.0, 1.0, 'rubber', 0, 'cx'],
      [0, 0.8, -0.1, 2.1, 0.3, len - 0.4, 'dark'],
      [0, 1.25, f - 0.9, 2.4, 1.3, 1.8, paint], [0, 2.2, f - 0.9, 2.4, 0.6, 1.8, 'black'], [0, 2.6, f - 1.0, 2.3, 0.2, 1.4, paint],
      [0, 2.3, -f + cl / 2, 2.5, 2.7, cl, cargo || 'white']];
    if (len > 6.6) b.push([0, 0.5, -f + 2.7, 2.5, 1.0, 1.0, 'rubber', 0, 'cx']);
    if (stripe) b.push([0, 1.6, -f + cl / 2, 2.54, 0.45, cl + 0.04, stripe]);
    return b;
  }
  /* 2.44 x 6.06 x 2.59, doors toward +z */
  function container(c, doors) { var b = [[0, 1.295, 0, 2.44, 2.59, 6.06, c]]; if (doors) b.push([0, 1.3, 3.04, 2.2, 2.3, 0.03, 'dark']); return b; }
  /* 1.2 x 1.0 pallet with cartons */
  function palletLoad(rng, c) {
    var h = rng.range(0.5, 1.0);
    var b = [[0, 0.07, 0, 1.2, 0.14, 1.0, 'wood'], [0, 0.14 + h / 2, 0, 1.1, h, 0.92, c || 'cardboard']];
    if (rng.chance(0.6)) b.push([rng.range(-0.2, 0.2), 0.14 + h + 0.15, rng.range(-0.1, 0.1), 0.6, 0.3, 0.5, c || 'cardboard']);
    return b;
  }
  /* pallet rack along x: steel frames, a pair of yellow beams per level, pallets of cartons with a few gaps */
  function rack(bays, levels, rng) {
    var b = [], bw = 2.7, L = bays * bw, lh = 1.45, i, l, hgt;
    for (i = 0; i <= bays; i++) b.push([-L / 2 + i * bw, (levels * lh + 0.2) / 2, 0, 0.1, levels * lh + 0.2, 1.1, 'steel']);
    for (l = 1; l < levels; l++) b.push([0, l * lh, 0.45, L, 0.12, 0.1, 'safety'], [0, l * lh, -0.45, L, 0.12, 0.1, 'safety']);
    for (i = 0; i < bays; i++) for (l = 0; l < levels; l++) {
      if (rng.chance(0.16)) continue;
      hgt = rng.range(0.7, 1.1);
      b.push([-L / 2 + (i + 0.5) * bw + rng.range(-0.1, 0.1), l * lh + (l ? 0.06 : 0) + hgt / 2, 0, rng.range(1.9, 2.4), hgt, 0.94, rng.pick(['cardboard', 'cardboard', 'cardboard', 'wood', 'light'])]);
    }
    return b;
  }
  /* post at the origin, striped arm reaching toward +x */
  function barrier(len) {
    return [[0, 0.55, 0, 0.3, 1.1, 0.3, 'dark'], [len / 2, 1.0, 0, len, 0.12, 0.1, 'white'], [len * 0.3, 1.0, 0, len * 0.16, 0.13, 0.11, 'hazard'], [len * 0.72, 1.0, 0, len * 0.16, 0.13, 0.11, 'hazard']];
  }
  /* strongroom door: hinge at the origin, door reaching toward -x, outer face toward +z */
  function vaultDoor() {
    return [[-0.95, 1.0, 0, 1.9, 1.9, 0.3, 'metal', 0, 'cz'], [-0.95, 1.0, 0.2, 0.7, 0.7, 0.12, 'steel', 0, 'cz'],
      [-0.95, 1.0, 0.28, 1.2, 0.1, 0.05, 'dark'], [-0.95, 1.0, 0.28, 0.1, 1.2, 0.05, 'dark'], [-0.02, 1.0, 0, 0.22, 1.5, 0.3, 'steel']];
  }
  function toolChest() { return [[0, 0.5, 0, 0.9, 0.9, 0.5, 'hazard'], [0, 0.97, 0, 0.94, 0.05, 0.54, 'dark'], [0, 0.55, 0.255, 0.8, 0.04, 0.02, 'dark']]; }
  function tireStack(n) { n = n || 4; return [[0, n * 0.12, 0, 0.68, n * 0.24, 0.68, 'rubber', 0, 'cy'], [0, n * 0.24 + 0.01, 0, 0.34, 0.02, 0.34, 'metal', 0, 'cy']]; }
  /* double-sided shop shelf along x, 0.9 deep: goods on top and down both faces */
  function gondola(len, rng) {
    var cols = ['cont1', 'cont3', 'plant', 'paint4', 'hazard', 'paper', 'cardboard', 'cont2', 'safety'], n = Math.round(len / 0.7), w = len / n, i;
    var b = [[0, 0.07, 0, len, 0.14, 0.9, 'dark'], [0, 0.72, 0, len, 1.16, 0.1, 'white'], [0, 1.32, 0, len, 0.04, 0.84, 'white'],
      [0, 0.42, 0.25, len - 0.1, 0.56, 0.4, rng.pick(cols)], [0, 0.42, -0.25, len - 0.1, 0.56, 0.4, rng.pick(cols)]];
    for (i = 0; i < n; i++) b.push([-len / 2 + (i + 0.5) * w, 1.47, 0, w - 0.12, 0.26, 0.7, rng.pick(cols)]);
    return b;
  }
  /* 2.2 x 5.4, nose toward +z: white with a green band, light bar and a cross on the roof */
  function ambulance() {
    return [[0, 0.4, 1.7, 2.24, 0.8, 0.8, 'rubber', 0, 'cx'], [0, 0.4, -1.6, 2.24, 0.8, 0.8, 'rubber', 0, 'cx'],
      [0, 1.0, 1.95, 2.1, 1.1, 1.5, 'white'], [0, 1.8, 1.85, 2.1, 0.55, 1.3, 'black'], [0, 2.13, 1.8, 2.0, 0.12, 1.1, 'white'],
      [0, 1.55, -0.75, 2.2, 2.2, 3.9, 'white'], [0, 1.25, -0.75, 2.24, 0.3, 3.94, 'medical'],
      [0, 2.72, 0.9, 1.4, 0.14, 0.3, 'screen', 0, 'e'], [0, 2.67, -0.9, 1.2, 0.04, 0.36, 'medical'], [0, 2.67, -0.9, 0.36, 0.04, 1.2, 'medical']];
  }
  function wheelchair() {
    return [[0, 0.5, 0, 0.5, 0.1, 0.5, 'dark'], [0, 0.82, -0.24, 0.5, 0.55, 0.06, 'dark'], [-0.3, 0.3, -0.08, 0.06, 0.6, 0.6, 'steel', 0, 'cx'], [0.3, 0.3, -0.08, 0.06, 0.6, 0.6, 'steel', 0, 'cx']];
  }
  /* forks toward +z, carrying a pallet at height up */
  function forklift(rng, up) {
    up = up == null ? 0.25 : up;
    var b = [[0, 0.3, -0.7, 1.16, 0.6, 0.6, 'rubber', 0, 'cx'], [0, 0.33, 0.5, 1.24, 0.66, 0.66, 'rubber', 0, 'cx'],
      [0, 0.62, -0.2, 1.06, 0.6, 1.8, 'safety'], [0, 1.07, -0.82, 1.06, 0.3, 0.56, 'dark'], [0, 1.02, -0.2, 0.5, 0.2, 0.5, 'black'],
      [0, 2.12, -0.25, 1.0, 0.06, 1.3, 'dark'], [-0.46, 1.52, -0.86, 0.07, 1.2, 0.07, 'dark'], [0.46, 1.52, -0.86, 0.07, 1.2, 0.07, 'dark'],
      [-0.34, 1.35, 0.84, 0.1, 2.5, 0.14, 'steel'], [0.34, 1.35, 0.84, 0.1, 2.5, 0.14, 'steel'],
      [0, up + 0.3, 0.95, 0.9, 0.5, 0.06, 'dark'], [-0.25, up + 0.03, 1.5, 0.12, 0.06, 1.1, 'dark'], [0.25, up + 0.03, 1.5, 0.12, 0.06, 1.1, 'dark']];
    return b.concat(K.xf(palletLoad(rng), 0, 1.55, Q, up + 0.06));
  }
  /* forks toward +z; the operator stands at (0, -1.25) facing +z */
  function palletJack(rng) {
    return [[0, 0.1, 0.25, 0.56, 0.1, 1.2, 'hazard'], [0, 0.3, -0.5, 0.5, 0.5, 0.3, 'hazard'], [0, 0.85, -0.62, 0.06, 0.7, 0.06, 'dark'], [0, 1.2, -0.66, 0.4, 0.06, 0.1, 'dark']]
      .concat(K.xf(palletLoad(rng), 0, 0.3, Q, 0.15));
  }
  /* yard tractor with a 20 ft container on its trailer, nose toward +z, 7.7 long */
  function tractor(paint, c) {
    return [[0, 0.45, 3.2, 2.4, 0.9, 0.9, 'rubber', 0, 'cx'], [0, 0.45, 1.6, 2.4, 0.9, 0.9, 'rubber', 0, 'cx'], [0, 0.45, -2.9, 2.4, 0.9, 0.9, 'rubber', 0, 'cx'],
      [0, 0.85, 0, 2.0, 0.25, 7.6, 'dark'], [0, 1.6, 3.1, 2.2, 1.3, 1.5, paint], [0, 2.4, 3.05, 2.2, 0.5, 1.3, 'black'], [0, 2.7, 3.0, 2.1, 0.12, 1.1, paint],
      [0, 2.27, -0.9, 2.44, 2.59, 5.8, c]];
  }
  /* small airliner, nose toward +z: 9.7 long, 7.6 span, fin 4.75 high in the airline's color */
  function plane(tail) {
    return [
      [0, 1.65, 0.2, 1.7, 1.7, 6.2, 'white', 0, 'cz'], [0, 1.6, 3.75, 1.4, 1.4, 0.9, 'white', 0, 'cz'], [0, 1.52, 4.45, 0.9, 0.9, 0.6, 'white', 0, 'cz'],
      [0, 1.75, -3.5, 1.35, 1.35, 1.2, 'white', 0, 'cz'], [0, 1.9, -4.5, 0.9, 0.9, 0.9, 'white', 0, 'cz'],
      [0, 2.02, 3.55, 1.1, 0.34, 0.5, 'black'], [-0.84, 1.85, 0.2, 0.04, 0.16, 5.4, 'dark'], [0.84, 1.85, 0.2, 0.04, 0.16, 5.4, 'dark'],
      [-2.2, 1.25, -0.1, 3.4, 0.16, 1.7, 'white', -0.42], [2.2, 1.25, -0.1, 3.4, 0.16, 1.7, 'white', 0.42],
      [-3.72, 1.6, -0.85, 0.1, 0.6, 0.7, tail, -0.42], [3.72, 1.6, -0.85, 0.1, 0.6, 0.7, tail, 0.42],
      [-1.9, 0.95, 0.45, 0.75, 0.75, 1.5, 'metal', 0, 'cz'], [1.9, 0.95, 0.45, 0.75, 0.75, 1.5, 'metal', 0, 'cz'],
      [-1.9, 0.95, 1.22, 0.5, 0.5, 0.06, 'black', 0, 'cz'], [1.9, 0.95, 1.22, 0.5, 0.5, 0.06, 'black', 0, 'cz'],
      [0, 3.1, -4.0, 0.16, 1.6, 1.5, tail], [0, 4.3, -4.45, 0.16, 0.9, 0.9, tail],
      [-1.1, 2.0, -4.3, 1.8, 0.1, 0.8, 'white', -0.35], [1.1, 2.0, -4.3, 1.8, 0.1, 0.8, 'white', 0.35],
      [0, 0.26, 3.2, 0.3, 0.52, 0.52, 'rubber', 0, 'cx'], [0, 0.6, 3.2, 0.08, 0.5, 0.08, 'steel'],
      [-1.0, 0.3, -0.5, 0.5, 0.6, 0.6, 'rubber', 0, 'cx'], [1.0, 0.3, -0.5, 0.5, 0.6, 0.6, 'rubber', 0, 'cx'], [0, 0.72, -0.5, 2.3, 0.14, 0.2, 'steel'],
      [0, 2.56, -1.0, 0.14, 0.14, 0.14, 'lamp', 0, 'e']];
  }

  /* ------------------------------------------------------------------ plot builder */
  function Plot(ground, kerb, opts, rng, mirror) {
    this.b = []; this.a = [];
    this.free = mirror !== false;       // both front corners are empty, so the label can stay on the left either way
    this.flip = opts && opts.flip != null ? !!opts.flip : this.free ? rng.chance(0.5) : false;
    this.box(0, -0.03, 0, 15.8, 0.06, 11.8, ground);
    this.box(0, -0.01, 5.95, 16, 0.1, 0.1, kerb).box(0, -0.01, -5.95, 16, 0.1, 0.1, kerb);
    this.box(7.95, -0.01, 0, 0.1, 0.1, 11.8, kerb).box(-7.95, -0.01, 0, 0.1, 0.1, 11.8, kerb);
    this.add(docPost(), 0, 5.2);
  }
  var PP = Plot.prototype;
  PP.box = function (x, y, z, w, h, d, c, ry, f) { this.b.push([x, y, z, w, h, d, c, ry || 0, f || '']); return this; };
  /* flat patch lying on the ground, by its corners; top is its upper surface */
  PP.flat = function (x0, z0, x1, z1, c, top) { top = top || L1; return this.box((x0 + x1) / 2, top / 2, (z0 + z1) / 2, Math.abs(x1 - x0), top, Math.abs(z1 - z0), c); };
  /* block by its corners, h high, standing on y0 */
  PP.block = function (x0, z0, x1, z1, h, c, y0, f) { return this.box((x0 + x1) / 2, (y0 || 0) + h / 2, (z0 + z1) / 2, Math.abs(x1 - x0), h, Math.abs(z1 - z0), c, 0, f); };
  /* straight wall along x or z with a dark cap; reaches 0.1 past both ends so corners close */
  PP.wall = function (x0, z0, x1, z1, h, c, cap) {
    h = h || WH;
    var hz = Math.abs(z1 - z0) < 1e-6, len = (hz ? Math.abs(x1 - x0) : Math.abs(z1 - z0)) + 0.2;
    var x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    this.box(x, h / 2, z, hz ? len : 0.2, h, hz ? 0.2 : len, c || 'white');
    return this.box(x, h + 0.02, z, hz ? len + 0.02 : 0.22, 0.04, hz ? 0.22 : len + 0.02, cap || 'black');
  };
  /* glazed wall: low base, glass, dark top rail */
  PP.glass = function (x0, z0, x1, z1, h) {
    h = h || WH;
    var hz = Math.abs(z1 - z0) < 1e-6, len = hz ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
    var x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    this.box(x, 0.08, z, hz ? len : 0.16, 0.16, hz ? 0.16 : len, 'white');
    this.box(x, 0.16 + (h - 0.22) / 2, z, hz ? len : 0.05, h - 0.22, hz ? 0.05 : len, 'glass', 0, 'g');
    return this.box(x, h - 0.03, z, hz ? len : 0.09, 0.06, hz ? 0.09 : len, 'black');
  };
  /* posts and two rails */
  PP.fence = function (x0, z0, x1, z1, h, c, step) {
    h = h || 1.1; c = c || 'steel';
    var hz = Math.abs(z1 - z0) < 1e-6, len = hz ? Math.abs(x1 - x0) : Math.abs(z1 - z0), n = Math.max(1, Math.round(len / (step || 2.2))), i, t;
    var x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    this.box(x, h - 0.05, z, hz ? len : 0.06, 0.07, hz ? 0.06 : len, c);
    this.box(x, h * 0.5, z, hz ? len : 0.04, 0.05, hz ? 0.04 : len, c);
    for (i = 0; i <= n; i++) { t = i / n; this.box(x0 + (x1 - x0) * t, h / 2, z0 + (z1 - z0) * t, 0.1, h, 0.1, c); }
    return this;
  };
  PP.add = function (boxes, x, z, ry, y) { var t = K.xf(boxes, x || 0, z || 0, ry || 0, y || 0), i; for (i = 0; i < t.length; i++) this.b.push(t[i]); return this; };
  /* a place for one of the site's own people */
  PP.who = function (x, z, ry, pose) { this.a.push({ t: 'visitor', x: x, z: z, ry: ry || 0, pose: pose || 'stand' }); return this; };
  /* a chair with a person on it */
  PP.seat = function (x, z, ry, c) { this.add(chair(c), x, z, ry); return this.who(x, z, ry, 'sit'); };
  PP.done = function () {
    var b = this.b, a = this.a, i;
    if (this.flip) {
      for (i = 0; i < b.length; i++) { b[i][0] = 0 - b[i][0]; b[i][7] = 0 - b[i][7]; }
      for (i = 0; i < a.length; i++) { a[i].x = 0 - a[i].x; a[i].ry = 0 - a[i].ry; }
    }
    return { boxes: b, anchors: a, w: 16, d: 12, port: [0, 5.2], sign: [this.flip && !this.free ? 6.5 : -6.5, 5.2] };
  };

  /* ------------------------------------------------------------------ home */
  S.define('home', function (opts, rng) {
    var p = new Plot('grass', 'concrete', opts, rng);
    var paint = rng.pick(['paint1', 'paint4', 'hazard', 'cont2', 'paint3']), accent = rng.pick(['hazard', 'cont2', 'paint4', 'cont3']);
    // house plan: living room in front, kitchen behind it, bedroom on the right
    p.flat(-7, -5.2, 1.6, 2.0, 'wood', L2).flat(-6.9, -5.1, -2.1, -2.0, 'light', L3);
    p.wall(-7, -5.2, 1.6, -5.2).wall(-7, -5.2, -7, 2.0).wall(1.6, -5.2, 1.6, 2.0);
    p.glass(-6.9, 2.0, -1.8, 2.0).wall(-1.75, 2.0, -1.7, 2.0).wall(-0.3, 2.0, 1.6, 2.0);
    p.wall(-2.0, -5.2, -2.0, -2.5).wall(-2.0, -1.2, 1.6, -1.2);
    p.box(-0.5, 0.6, 1.45, 1.1, 1.16, 0.06, 'woodDark', 1.75);                    // front door, open
    p.flat(-1.5, 2.12, -0.5, 2.8, 'dark', L2);                                    // door mat
    p.block(-7.75, -4.1, -7.1, -3.3, 3.6, 'brick').block(-7.8, -4.15, -7.05, -3.25, 0.12, 'dark', 3.6);   // chimney
    // kitchen: counter with sink and hob, fridge, round table
    p.block(-6.9, -5.1, -3.2, -4.5, 0.9, 'white').block(-6.9, -5.1, -3.2, -4.45, 0.05, 'woodDark', 0.9);
    p.block(-6.0, -5.0, -5.2, -4.6, 0.03, 'metal', 0.95).block(-4.4, -5.0, -3.6, -4.55, 0.03, 'black', 0.95);
    p.block(-3.05, -5.05, -2.2, -4.35, 1.8, 'metal');
    p.box(-4.6, 0.37, -2.9, 0.2, 0.74, 0.2, 'woodDark', 0, 'cy').box(-4.6, 0.76, -2.9, 1.15, 0.06, 1.15, 'wood', 0, 'cy');
    p.add(chair('fabric2'), -4.6, -2.1, PI).add(chair('fabric2'), -5.4, -2.9, Q).add(chair('fabric2'), -3.8, -2.9, -Q);
    // living room: sofa, coffee table, television, bookshelf
    p.flat(-6.0, -1.3, -3.6, 1.5, 'fabric', L3);
    p.add(sofa(2.2, accent), -6.35, 0.1, Q);
    p.block(-5.3, -0.45, -4.7, 0.65, 0.38, 'wood');
    p.block(-3.45, -0.7, -3.0, 0.9, 0.45, 'woodDark').box(-3.2, 0.85, 0.1, 0.07, 0.8, 1.3, 'dark').box(-3.245, 0.85, 0.1, 0.02, 0.7, 1.2, 'screen', 0, 'e');
    p.add(plant(1.1), -2.6, 1.55);
    p.block(-1.7, -1.08, 0.5, -0.78, 1.6, 'wood').box(-0.6, 1.1, -0.765, 2.0, 0.3, 0.03, 'cont1').box(-0.6, 0.6, -0.765, 2.0, 0.3, 0.03, 'paint4');
    // bedroom
    p.flat(-1.7, -4.4, 1.3, -2.1, 'light', L3);
    p.add(bed(1.6, accent), -0.2, -3.95);
    p.block(0.9, -2.75, 1.5, -1.35, 1.9, 'wood');
    p.block(-1.8, -5.0, -1.3, -4.55, 0.5, 'wood').box(-1.55, 0.62, -4.78, 0.2, 0.24, 0.2, 'lamp', 0, 'cye');
    // garden: path, driveway with the car, beds, hedges, trees
    p.flat(-1.5, 2.1, -0.5, 5.9, 'concrete', L1);
    p.flat(3.4, -1.4, 6.6, 5.9, 'concrete', L1);
    p.add(car(paint, rng.pick(['sedan', 'hatch', 'suv'])), 5.0, 1.8);
    p.block(-6.6, 2.25, -1.9, 2.7, 0.22, 'plant');
    p.box(-5.6, 0.3, 2.47, 0.3, 0.18, 0.3, 'hazard').box(-4.2, 0.3, 2.47, 0.3, 0.18, 0.3, 'safety').box(-2.8, 0.3, 2.47, 0.3, 0.18, 0.3, 'paper');
    p.block(-7.75, 2.4, -7.3, 4.3, 0.7, 'plant').block(-5.2, 5.3, -1.9, 5.75, 0.6, 'plant').block(0.9, 5.3, 3.0, 5.75, 0.6, 'plant').block(7.25, -1.6, 7.75, 4.3, 0.7, 'plant');
    p.add(tree(5.4, 1.5), 6.2, -4.0).add(tree(3.0, 0.85), -4.1, 3.9);
    p.flat(2.3, -5.3, 4.5, -3.1, 'woodDark', L1).block(2.5, -5.1, 4.3, -4.8, 0.25, 'plant').block(2.5, -4.35, 4.3, -4.05, 0.3, 'plant').block(2.5, -3.6, 4.3, -3.3, 0.2, 'plant');
    p.add(lamp(1.6), -0.15, 3.1);
    p.box(1.9, 0.16, 3.6, 0.32, 0.32, 0.32, 'hazard', 0, 'cy');
    // on the path, on the sofa, in the kitchen, at the car
    p.who(-1.0, 3.7, 0).who(-6.35, 0.1, Q, 'sit').who(-5.0, -3.9, PI).who(3.7, 2.1, Q);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ office */
  S.define('office', function (opts, rng) {
    var p = new Plot('concrete', 'mid', opts, rng), i;
    var accent = rng.pick(['paint4', 'cont2', 'hazard', 'cont3']);
    p.flat(-6.8, -5.2, 6.8, 2.4, 'light', L2).flat(-6.4, -3.1, -0.7, 0.6, 'fabric', L3);
    p.wall(-4.6, -5.2, 6.8, -5.2).wall(-6.8, -3.4, -6.8, 2.4).wall(6.8, -5.2, 6.8, 2.4);
    p.glass(-6.7, 2.4, -1.0, 2.4).glass(1.0, 2.4, 6.7, 2.4);
    // the rest of the block: a stair core left standing at the back corner
    p.block(-6.9, -5.3, -4.6, -3.4, 6.2, 'light');
    for (i = 0; i < 3; i++) p.box(-5.75, 1.7 + i * 1.75, -3.385, 1.9, 0.95, 0.05, 'glass').box(-4.585, 1.7 + i * 1.75, -4.35, 0.05, 0.95, 1.5, 'glass');
    p.block(-7.0, -5.4, -4.5, -3.3, 0.14, 'roofing', 6.2).box(-5.9, 6.59, -4.5, 0.9, 0.5, 0.7, 'metal');
    // reception on the axis of the door (first anchor)
    p.block(-1.2, 0.2, 1.2, 0.85, 1.0, 'white').block(-1.25, 0.15, 1.25, 0.9, 0.06, 'wood', 1.0).box(0, 0.5, 0.86, 1.8, 0.6, 0.03, accent);
    p.box(-0.5, 1.22, 0.45, 0.5, 0.32, 0.05, 'dark').box(-0.5, 1.22, 0.415, 0.44, 0.26, 0.02, 'screen', 0, 'e');
    p.seat(0, -0.35, 0);
    // open plan: six desks back to back
    p.add(bench(3), -3.5, -1.2);
    p.who(-3.5, -2.2, 0, 'sit');
    // glazed meeting room
    p.glass(2.6, -5.1, 2.6, -2.7).glass(3.6, -1.4, 6.7, -1.4);
    p.box(4.7, 0.72, -3.3, 2.6, 0.06, 1.1, 'wood').box(4.7, 0.345, -3.3, 1.8, 0.69, 0.4, 'woodDark');
    for (i = 0; i < 3; i++) p.add(chair(), 3.85 + i * 0.85, -4.2, 0).add(chair(), 3.85 + i * 0.85, -2.4, PI);
    p.box(4.3, 0.76, -3.3, 0.3, 0.02, 0.22, 'paper').box(5.2, 0.765, -3.2, 0.34, 0.03, 0.24, 'dark');
    p.box(6.45, 1.25, -3.3, 0.06, 0.8, 1.5, 'dark').box(6.41, 1.25, -3.3, 0.02, 0.7, 1.4, 'screen', 0, 'e').box(6.45, 0.42, -3.3, 0.1, 0.85, 0.5, 'dark');
    p.who(4.7, -4.2, 0, 'sit');
    // lounge
    p.flat(3.0, -0.8, 6.4, 1.9, 'fabric2', L3);
    p.add(sofa(2.0, accent), 6.15, 0.55, -Q).add(armchair(accent), 3.9, 0.55, Q).add(plant(1.3), 6.3, 1.95);
    p.box(4.95, 0.2, 0.55, 0.8, 0.4, 0.8, 'wood', 0, 'cy');
    // kitchenette, printer, cabinets, board
    p.block(-6.7, 1.0, -6.1, 2.3, 0.9, 'white').block(-6.7, 1.0, -6.05, 2.3, 0.05, 'woodDark', 0.9).box(-6.4, 1.12, 1.3, 0.3, 0.34, 0.3, 'dark').box(-6.4, 0.97, 1.9, 0.36, 0.04, 0.3, 'metal');
    p.block(-4.9, 1.7, -4.1, 2.25, 0.9, 'light').box(-4.5, 0.93, 1.97, 0.7, 0.06, 0.45, 'dark').box(-4.4, 0.99, 1.97, 0.3, 0.06, 0.22, 'paper');
    p.add(plant(1.2), -2.0, 1.9).add(plant(1.0), 2.1, 1.9);
    p.block(-4.3, -5.05, -0.9, -4.6, 1.05, 'metal').box(-3.6, 1.2, -4.82, 0.5, 0.3, 0.3, 'paper').box(-2.3, 1.14, -4.82, 0.7, 0.18, 0.32, 'cardboard').add(plant(0.8), -1.3, -4.82, 0, 1.05);
    p.box(1.0, 1.35, -4.75, 1.9, 1.0, 0.05, 'white').box(0.15, 0.95, -4.75, 0.06, 1.9, 0.06, 'steel').box(1.85, 0.95, -4.75, 0.06, 1.9, 0.06, 'steel');
    p.box(0.6, 1.5, -4.72, 0.22, 0.22, 0.02, 'safety').box(1.0, 1.3, -4.72, 0.22, 0.22, 0.02, 'medical').box(1.45, 1.55, -4.72, 0.22, 0.22, 0.02, 'hazard');
    // forecourt
    p.flat(-1.0, 2.52, 1.0, 5.9, 'light', L1);
    p.block(-4.8, 3.3, -3.4, 4.7, 0.4, 'mid').add(tree(2.9, 0.85), -4.1, 4.0, 0, 0.3).block(3.4, 3.3, 4.8, 4.7, 0.4, 'mid').add(tree(2.9, 0.85), 4.1, 4.0, 0, 0.3);
    p.who(-5.6, 1.6, -Q);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ bank */
  S.define('bank', function (opts, rng) {
    var p = new Plot('concrete', 'mid', opts, rng), k, a;
    var VX = -4.25, VZ = -2.95;                                   // middle of the strongroom
    p.flat(-6.6, -5.2, 6.6, 2.6, 'white', L2);
    p.wall(-6.6, -5.2, 6.6, -5.2).wall(-6.6, -5.2, -6.6, 2.6).wall(6.6, -5.2, 6.6, 2.6).wall(-6.6, 2.6, -1.7, 2.6).wall(1.7, 2.6, 6.6, 2.6);
    // a brass medallion set in the marble floor, on the axis of the door
    p.box(0, 0.075, 0.2, 3.2, 0.03, 3.2, 'cont3', 0, 'cy').box(0, 0.105, 0.2, 2.5, 0.03, 2.5, 'white', 0, 'cy').box(0, 0.135, 0.2, 1.1, 0.03, 1.1, 'cont3', 0, 'cy');
    // portico: stone plinth, four columns, beam
    p.block(-4.8, 2.72, 4.8, 4.5, 0.1, 'mid').flat(-5.2, 4.5, 5.2, 4.9, 'white', L1);
    [-3.9, -1.9, 1.9, 3.9].forEach(function (x) {
      p.box(x, 0.2, 3.6, 0.84, 0.2, 0.84, 'white').box(x, 1.95, 3.6, 0.56, 3.3, 0.56, 'white', 0, 'cy').box(x, 3.7, 3.6, 0.84, 0.2, 0.84, 'white');
    });
    p.box(0, 4.05, 3.6, 9.0, 0.5, 0.66, 'white').box(0, 4.38, 3.6, 9.4, 0.16, 1.0, 'light');
    // strongroom: an eight-sided ring of thick steel, open toward the hall, its round door swung out
    for (k = 0; k < 8; k++) {
      if (k === 2) continue;
      a = k * PI / 4;
      p.box(VX + 1.94 * Math.cos(a), 0.625, VZ + 1.94 * Math.sin(a), 0.42, 1.25, 1.78, 'steel', 0 - a);
    }
    p.box(VX, 0.075, VZ, 3.6, 0.03, 3.6, 'metal', 0, 'cy');
    p.add(vaultDoor(), VX + 0.89, VZ + 2.15, 1.31);
    // inside: deposit boxes, gold bars on a pallet, bundles of notes
    p.block(VX - 0.7, VZ - 1.72, VX + 0.7, VZ - 1.37, 1.15, 'metal').box(VX, 0.42, VZ - 1.36, 1.3, 0.03, 0.02, 'dark').box(VX, 0.8, VZ - 1.36, 1.3, 0.03, 0.02, 'dark');
    p.block(-5.75, -3.45, -4.65, -2.45, 0.3, 'dark').box(-5.2, 0.37, -2.95, 0.9, 0.14, 0.8, 'safety').box(-5.2, 0.51, -2.95, 0.64, 0.14, 0.56, 'safety').box(-5.2, 0.65, -2.95, 0.36, 0.14, 0.3, 'safety');
    p.block(-3.75, -3.5, -2.85, -2.7, 0.4, 'steel').box(-3.52, 0.48, -3.1, 0.36, 0.16, 0.2, 'medical').box(-3.08, 0.48, -3.1, 0.36, 0.16, 0.2, 'medical').box(-3.3, 0.64, -3.1, 0.36, 0.16, 0.2, 'medical');
    // teller counter with a glass screen, three positions
    p.block(-1.4, -3.3, 6.2, -2.5, 1.05, 'woodDark').block(-1.5, -3.4, 6.3, -2.4, 0.06, 'white', 1.05);
    p.box(2.4, 1.41, -2.55, 7.6, 0.6, 0.04, 'glass', 0, 'g');
    [-1.4, 1.13, 3.67, 6.2].forEach(function (x) { p.box(x, 1.46, -2.9, 0.06, 0.7, 0.8, 'woodDark'); });
    [-0.1, 2.4, 4.9].forEach(function (x) { p.box(x + 0.5, 1.27, -3.15, 0.4, 0.3, 0.04, 'screen', 0, 'e'); });
    p.block(-1.2, -5.05, 6.4, -4.6, 0.9, 'wood');
    p.who(2.4, -3.95, 0);
    // adviser's desk with two guest chairs
    p.add(desk({ paper: true }), 4.6, 0.3, PI).add(chair('fabric2'), 4.15, 1.25, PI).add(chair('fabric2'), 5.05, 1.25, PI);
    p.who(4.6, -0.32, 0, 'sit');
    // a rope line in front of the tellers, cash machine, bench, plants, lamps
    [0.2, 2.0, 3.8, 5.6].forEach(function (x, i) {
      p.box(x, 0.48, -1.55, 0.1, 0.96, 0.1, 'safety', 0, 'cy');
      if (i) p.box(x - 0.9, 0.86, -1.55, 1.72, 0.05, 0.04, 'hazard');
    });
    p.block(-6.45, 0.4, -5.75, 1.3, 1.7, 'dark').box(-5.73, 1.25, 0.85, 0.03, 0.35, 0.45, 'screen', 0, 'e').box(-5.7, 0.95, 0.85, 0.12, 0.06, 0.5, 'metal');
    p.block(-5.0, 1.8, -2.6, 2.3, 0.45, 'wood');
    p.add(plant(1.3), -2.1, 2.05).add(plant(1.3), 2.1, 2.05).add(plant(1.1), 6.1, 2.1);
    p.add(lamp(2.4), -5.6, 4.0).add(lamp(2.4), 5.6, 4.0);
    // a banker at the strongroom door, a second teller
    p.who(-2.0, -0.6, -Q).who(4.9, -3.95, 0);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ factory */
  S.define('factory', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng), i, x0;
    p.flat(-7.2, -4.8, 3.4, 2.6, 'concrete', L2);
    p.wall(-7.2, -4.8, -7.2, 2.6, WH, 'brick').wall(3.4, -4.8, 3.4, -1.0, WH, 'brick').wall(3.4, 1.2, 3.4, 2.6, WH, 'brick');
    p.wall(-7.2, 2.6, -1.0, 2.6, WH, 'brick').wall(1.0, 2.6, 3.4, 2.6, WH, 'brick');
    // sawtooth back wall: four north-light teeth
    for (i = 0; i < 4; i++) {
      x0 = -7.2 + i * 2.65;
      p.block(x0, -4.93, x0 + 0.89, -4.67, 2.9, 'roofing').block(x0 + 0.89, -4.93, x0 + 1.77, -4.67, 2.3, 'roofing').block(x0 + 1.77, -4.93, x0 + 2.65, -4.67, 1.7, 'roofing');
    }
    // chimney with smoke, two tanks
    p.box(-6.3, 2.7, -5.4, 1.0, 5.4, 1.0, 'brick', 0, 'cy').box(-6.3, 4.5, -5.4, 1.04, 0.4, 1.04, 'white', 0, 'cy').box(-6.3, 5.47, -5.4, 1.12, 0.14, 1.12, 'dark', 0, 'cy');
    p.box(-6.05, 5.95, -5.35, 0.7, 0.4, 0.7, 'white', 0.3, 'cy').box(-5.55, 6.4, -5.3, 1.0, 0.5, 1.0, 'white', 0.1, 'cy');
    [[4.9, 3.6], [6.8, 4.4]].forEach(function (t) {
      p.box(t[0], t[1] / 2, -4.6, 1.8, t[1], 1.8, 'metal', 0, 'cy').box(t[0], t[1] + 0.12, -4.6, 1.3, 0.24, 1.3, 'metal', PI / 8, 'cy').box(t[0], 1.0, -4.6, 1.84, 0.25, 1.84, 'safety', 0, 'cy');
    });
    p.box(3.75, 1.7, -4.4, 0.9, 0.22, 0.22, 'steel', 0, 'cx');
    // line: conveyor from the machines out to the yard
    p.flat(-7.0, 1.55, 3.2, 1.7, 'safety', L3).flat(-7.0, -1.0, 3.2, -0.88, 'safety', L3);
    p.block(-5.8, -0.3, 4.7, 0.5, 0.2, 'steel', 0.6).block(-5.7, -0.22, 4.6, 0.42, 0.06, 'black', 0.8);
    [-5.4, -2.2, 1.0, 4.2].forEach(function (x) { p.box(x, 0.3, 0.1, 0.1, 0.6, 0.7, 'steel'); });
    [[-4.6, 'metal', 0.3], [-3.0, 'metal', 0.3], [-1.2, 'paint4', 0.4], [0.4, 'paint4', 0.4], [1.9, 'cardboard', 0.42], [3.9, 'cardboard', 0.42]].forEach(function (u) {
      p.box(u[0], 0.86 + u[2] / 2, 0.1, 0.5, u[2], 0.5, u[1]);
    });
    // machining centre
    p.block(-6.6, -4.4, -4.0, -2.6, 1.9, 'light').box(-5.5, 1.2, -2.59, 1.3, 0.7, 0.04, 'glass').box(-5.3, 2.0, -3.6, 1.2, 0.2, 0.8, 'mid');
    p.box(-4.15, 0.7, -2.4, 0.35, 1.4, 0.3, 'mid').box(-4.15, 1.25, -2.24, 0.28, 0.22, 0.03, 'screen', 0, 'e').box(-6.2, 2.02, -4.0, 0.16, 0.24, 0.16, 'lamp', 0, 'cye');
    // press
    p.block(-3.2, -4.3, -1.6, -2.9, 0.9, 'paint4').box(-3.05, 1.7, -3.6, 0.3, 1.6, 1.2, 'paint4').box(-1.75, 1.7, -3.6, 0.3, 1.6, 1.2, 'paint4');
    p.block(-3.2, -4.3, -1.6, -2.9, 0.6, 'paint4', 2.5).box(-2.4, 2.0, -3.6, 0.8, 1.0, 0.8, 'steel').box(-2.4, 1.0, -3.6, 0.7, 0.2, 0.7, 'metal').box(-2.4, 1.1, -2.975, 1.6, 0.08, 0.05, 'safety');
    // moulding machine with hopper
    p.block(-0.6, -4.2, 3.0, -2.9, 1.0, 'cont2').block(-0.5, -4.1, 1.0, -3.0, 0.8, 'light', 1.0).box(2.0, 1.25, -3.55, 1.8, 0.5, 0.5, 'steel', 0, 'cx');
    p.box(2.3, 1.8, -3.55, 0.6, 0.6, 0.6, 'metal').box(2.3, 2.2, -3.55, 0.9, 0.2, 0.9, 'metal').box(0.25, 1.4, -2.98, 0.5, 0.35, 0.03, 'screen', 0, 'e');
    // packing robot on its yellow plate
    p.flat(1.1, -2.3, 2.7, -0.7, 'safety', L3).box(1.9, 0.25, -1.5, 0.6, 0.5, 0.6, 'dark', 0, 'cy').box(1.9, 1.05, -1.5, 0.3, 1.1, 0.3, 'hazard');
    p.box(1.9, 1.6, -0.82, 0.24, 0.24, 1.6, 'hazard').box(1.9, 1.5, -0.12, 0.18, 0.36, 0.18, 'dark').box(1.9, 1.33, -0.12, 0.5, 0.08, 0.4, 'dark');
    // cabinet, workbench, material, drums
    p.block(-7.05, 0.7, -6.6, 1.5, 1.8, 'mid').box(-6.83, 1.9, 1.1, 0.14, 0.2, 0.14, 'lamp', 0, 'cye');
    p.block(-6.4, 1.95, -4.4, 2.45, 0.84, 'steel').block(-6.5, 1.9, -4.3, 2.48, 0.06, 'woodDark', 0.84).box(-4.8, 1.0, 2.2, 0.25, 0.2, 0.3, 'dark');
    p.add(palletLoad(rng, 'metal'), -6.3, -1.75).add(palletLoad(rng), 5.6, -1.7).add(palletLoad(rng), 6.9, -1.5, 0.2).add(palletLoad(rng), 5.6, 0.1);
    p.box(-3.4, 0.45, 2.1, 0.6, 0.9, 0.6, 'cont2', 0, 'cy').box(-2.7, 0.45, 2.15, 0.6, 0.9, 0.6, 'cont3', 0, 'cy');
    // yard: skip, gate, fence
    p.block(5.6, 2.2, 7.6, 3.3, 1.2, 'cont1').block(5.7, 2.3, 7.5, 3.2, 0.04, 'dark', 1.2).box(6.3, 1.3, 2.7, 0.7, 0.2, 0.4, 'metal', 0.4);
    p.add(barrier(3.6), 1.3, 4.9);
    p.fence(-5.0, 4.9, -1.2, 4.9, 1.1, 'steel');
    p.flat(-0.9, 2.72, 0.9, 5.9, 'concrete', L1);
    // at the line, at the machine, at the bench, in the yard
    p.who(-2.0, 1.05, PI).who(-4.15, -1.85, PI).who(-5.5, 1.4, 0).who(5.6, 1.1, PI);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ workshop */
  S.define('workshop', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng);
    var paints = rng.shuffle(PAINTS);
    p.flat(-7.2, -5.2, 3.2, 1.6, 'concrete', L2);
    p.wall(-7.2, -5.2, 3.2, -5.2).wall(-7.2, -5.2, -7.2, 1.6).wall(3.2, -5.2, 3.2, 1.6);
    // two bays: door frame, lift, a car in the air
    [-7.2, -2.0, 3.2].forEach(function (x) { p.box(x, 1.4, 1.6, 0.3, 2.8, 0.3, 'steel'); });
    p.box(-2.0, 2.92, 1.6, 10.7, 0.3, 0.36, 'steel');
    [-4.6, 0.6].forEach(function (cx, k) {
      p.box(cx - 1.5, 1.2, -1.9, 0.3, 2.4, 0.45, 'paint4').box(cx + 1.5, 1.2, -1.9, 0.3, 2.4, 0.45, 'paint4');
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { p.box(cx + sx * 1.05, 1.6, -1.9 + sz * 0.375, 1.1, 0.1, 0.14, 'safety', sx * sz * 0.82); }); });
      p.add(car(paints[k], k ? 'suv' : 'sedan'), cx, -1.9, k ? PI : 0, 1.42);
      p.flat(cx - 2.25, -4.2, cx - 2.13, 1.3, 'safety', L3).flat(cx + 2.13, -4.2, cx + 2.25, 1.3, 'safety', L3);
    });
    p.box(-4.6, 0.08, -1.2, 0.7, 0.1, 0.7, 'dark', 0, 'cy');
    // back wall: bench with vise, tool board, chests
    p.block(-6.8, -5.0, -3.7, -4.5, 0.86, 'steel').block(-6.9, -5.05, -3.6, -4.45, 0.06, 'woodDark', 0.86).box(-4.2, 1.02, -4.7, 0.25, 0.2, 0.3, 'dark').box(-6.0, 0.98, -4.75, 0.5, 0.12, 0.3, 'metal');
    p.box(-5.3, 1.72, -5.12, 3.2, 0.95, 0.06, 'light').box(-6.2, 1.75, -5.08, 0.08, 0.6, 0.03, 'dark').box(-5.3, 1.8, -5.08, 0.5, 0.08, 0.03, 'dark').box(-4.4, 1.7, -5.08, 0.3, 0.3, 0.03, 'hazard');
    p.add(toolChest(), -2.6, -4.7).add(toolChest(), -1.4, -4.7).add(toolChest(), 2.5, -0.2, -Q);
    // tires, drums, diagnostic cart
    p.add(tireStack(4), 2.7, -4.6).add(tireStack(3), 2.7, -3.8).add(tireStack(5), 1.9, -4.65);
    p.box(-6.7, 0.45, 0.9, 0.6, 0.9, 0.6, 'cont2', 0, 'cy').box(-6.7, 0.45, 0.2, 0.6, 0.9, 0.6, 'paint4', 0, 'cy');
    p.box(2.4, 0.45, -1.5, 0.6, 0.9, 0.5, 'mid').box(2.4, 1.1, -1.5, 0.06, 0.36, 0.5, 'dark').box(2.36, 1.1, -1.5, 0.02, 0.3, 0.44, 'screen', 0, 'e');
    // yard: a customer's car waiting, a tire on a pole as the shop sign
    p.flat(4.5, -2.9, 4.62, 1.9, 'white', L1).flat(7.0, -2.9, 7.12, 1.9, 'white', L1);
    p.add(car(paints[2], 'hatch'), 5.8, -0.6);
    p.box(6.6, 2.6, -4.9, 0.2, 5.2, 0.2, 'steel').box(6.6, 5.6, -4.9, 1.5, 1.5, 0.45, 'rubber', 0, 'cz').box(6.6, 5.6, -4.9, 0.7, 0.7, 0.5, 'metal', 0, 'cz');
    p.add(tireStack(3), 5.6, -4.8).add(tireStack(2), 4.9, -4.5);
    p.flat(-6.9, 1.95, -2.3, 2.1, 'safety', L1).flat(-1.7, 1.95, 2.9, 2.1, 'safety', L1);
    p.add(car(paints[3], 'sedan'), -3.3, 4.0, Q);
    // beside the lift, between the bays at the tools, at the waiting car, at the bench
    p.who(-2.6, -0.9, -Q).who(-2.0, -3.9, PI).who(4.45, -0.3, Q).who(-6.3, -4.0, PI);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ warehouse */
  S.define('warehouse', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng);
    var livery = rng.pick(['cont2', 'paint4', 'hazard', 'cont3']);
    p.flat(-7.4, -5.2, 1.2, 3.0, 'concrete', L2);
    p.wall(-7.4, -5.2, 1.2, -5.2).wall(-7.4, -5.2, -7.4, 3.0).wall(-7.4, 3.0, -1.0, 3.0).wall(0.4, 3.0, 1.2, 3.0);
    p.wall(1.2, -5.2, 1.2, -4.0).wall(1.2, -0.4, 1.2, 3.0);
    // dock door with a truck backed up to it
    p.box(1.2, 1.7, -3.85, 0.3, 3.4, 0.3, 'steel').box(1.2, 1.7, -0.55, 0.3, 3.4, 0.3, 'steel').box(1.2, 3.25, -2.2, 0.36, 0.3, 3.6, 'steel').box(1.2, 2.85, -2.2, 0.16, 0.5, 3.0, 'metal');
    p.box(1.42, 0.9, -3.85, 0.14, 0.5, 0.3, 'rubber').box(1.42, 0.9, -0.55, 0.14, 0.5, 0.3, 'rubber');
    p.add(truck(livery, 'white', livery, 6.2), 4.75, -2.2, Q);
    p.box(1.9, 0.45, -4.3, 0.24, 0.9, 0.24, 'safety', 0, 'cy').box(1.9, 0.45, -0.1, 0.24, 0.9, 0.24, 'safety', 0, 'cy');
    // three pallet racks with aisles between them
    [-6.6, -4.3, -2.0].forEach(function (x) { p.add(rack(2, 3, rng), x, -2.2, Q); });
    p.flat(-7.2, 0.8, -1.3, 0.92, 'safety', L3).flat(-1.3, -5.0, -1.18, 2.8, 'safety', L3);
    // receiving lane: forklift with a pallet up, pallets waiting
    p.add(forklift(rng, 0.9), -0.1, 1.2, PI);
    p.add(palletLoad(rng), -0.55, -4.45).add(palletLoad(rng), 0.6, -4.45);
    // packing table, pallet jack
    p.block(-6.5, 2.05, -4.7, 2.7, 0.84, 'metal').block(-6.6, 1.95, -4.6, 2.75, 0.06, 'wood', 0.84);
    p.box(-6.1, 1.05, 2.35, 0.5, 0.3, 0.4, 'cardboard').box(-5.4, 1.0, 2.4, 0.4, 0.2, 0.4, 'cardboard').box(-4.95, 0.98, 2.4, 0.26, 0.16, 0.26, 'dark');
    p.add(palletJack(rng), -3.2, 1.75, -Q);
    // yard: van, empty pallets, light mast
    p.add(car(livery, 'van'), 5.6, 2.0);
    p.block(2.2, 0.6, 3.4, 1.6, 0.9, 'wood').box(2.8, 0.97, 1.1, 1.2, 0.14, 1.0, 'wood', 0.2);
    p.add(mast(6.4), 7.5, -5.0, Q);
    p.flat(-1.1, 3.12, 0.9, 5.9, 'concrete', L1);
    // packing, receiving at the dock, on the pallet jack, the driver
    p.who(-5.6, 1.45, 0).who(0.45, -3.3, Q).who(-1.95, 1.75, -Q).who(6.9, -0.35, PI);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ depot */
  S.define('depot', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng), i, x, len;
    var livery = rng.pick(['cont2', 'paint4', 'hazard', 'cont3']);
    // three trucks nose out in marked bays
    for (i = 0; i < 4; i++) p.flat(-7.61 + i * 3.1, -5.4, -7.49 + i * 3.1, 2.7, 'white', L1);
    for (i = 0; i < 3; i++) {
      x = -6.0 + i * 3.1; len = i === 1 ? 6.4 : 7.5;
      p.add(truck(livery, i === 2 ? 'light' : 'white', livery, len), x, -5.1 + len / 2);
      p.block(x - 0.9, -5.5, x + 0.9, -5.36, 0.14, 'safety');
    }
    // fuel island with two pumps and a tank
    p.block(4.6, -0.2, 5.6, 3.2, 0.18, 'concrete');
    [0.6, 2.4].forEach(function (z) { p.box(5.1, 0.93, z, 0.6, 1.5, 0.45, 'white').box(5.1, 1.25, z, 0.62, 0.3, 0.3, 'screen', 0, 'e').box(5.1, 1.74, z, 0.66, 0.12, 0.5, 'hazard'); });
    p.box(6.9, 1.15, 1.5, 1.5, 1.5, 3.4, 'white', 0, 'cz').box(6.9, 1.15, 1.5, 1.54, 1.54, 0.4, 'hazard', 0, 'cz').box(6.9, 0.2, 0.4, 1.3, 0.4, 0.3, 'concrete').box(6.9, 0.2, 2.6, 1.3, 0.4, 0.3, 'concrete');
    // dispatch office
    p.flat(3.6, -5.3, 7.5, -2.2, 'light', L2);
    p.wall(3.6, -5.3, 7.5, -5.3).wall(7.5, -5.3, 7.5, -2.2).wall(3.6, -5.3, 3.6, -2.2).glass(4.8, -2.2, 7.4, -2.2);
    p.add(desk({ paper: true }), 5.9, -3.5, PI);
    p.box(6.9, 0.85, -5.18, 0.9, 0.5, 0.04, 'woodDark').box(6.6, 0.9, -5.15, 0.08, 0.14, 0.02, 'safety').box(6.9, 0.9, -5.15, 0.08, 0.14, 0.02, 'safety').box(7.2, 0.9, -5.15, 0.08, 0.14, 0.02, 'safety');
    p.block(3.75, -5.15, 4.5, -4.6, 1.1, 'metal').add(plant(1.0), 7.1, -2.6);
    // yard: mast, fence, gate, cones, a roll cage
    p.add(mast(6.5), 2.6, -5.4);
    p.fence(-7.7, -5.7, -7.7, 2.8, 1.5, 'steel', 2.9).fence(-7.7, -5.7, 3.3, -5.7, 1.5, 'steel', 2.8);
    p.add(barrier(3.6), 1.3, 5.0);
    [-4.9, -3.6, -2.3, -1.0].forEach(function (bx) { p.box(bx, 0.4, 5.3, 0.22, 0.8, 0.22, 'safety', 0, 'cy'); });
    p.box(2.7, 0.25, 3.3, 0.3, 0.5, 0.3, 'hazard', 0, 'cy').box(3.5, 0.25, 4.2, 0.3, 0.5, 0.3, 'hazard', 0, 'cy').box(-7.2, 0.25, 3.6, 0.3, 0.5, 0.3, 'hazard', 0, 'cy');
    p.box(4.2, 0.1, -1.5, 0.8, 0.2, 0.7, 'steel').box(4.2, 0.75, -1.5, 0.7, 1.1, 0.6, 'cardboard');
    // a driver at his cab, the dispatcher, at the pump, in front of the first truck
    p.who(1.95, 1.5, -Q).who(5.9, -4.12, 0, 'sit').who(4.05, 1.5, Q).who(-6.0, 3.3, 0);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ port */
  S.define('port', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng);
    var cc = rng.shuffle(CONTS), crane = rng.pick(['hazard', 'safety', 'paint4']), funnel = rng.pick(['hazard', 'cont2', 'paint4']);
    // water, and a ship alongside: hull with a stepped bow, deck, bridge and funnel at the stern
    p.flat(-7.9, -5.9, 7.9, -3.0, 'water', L1);
    p.flat(5.9, -5.0, 7.3, -4.92, 'white', L2).flat(4.4, -3.5, 5.6, -3.42, 'white', L2).flat(6.4, -3.9, 7.5, -3.82, 'white', L2);
    p.block(-7.9, -5.9, 3.8, -3.5, 1.3, 'paint2').block(3.8, -5.9, 4.9, -4.0, 1.3, 'paint2').block(4.9, -5.9, 5.7, -4.7, 1.3, 'paint2');
    p.block(-7.88, -5.88, 3.82, -3.48, 0.3, 'hazard');
    p.block(-7.8, -5.8, 3.7, -3.6, 0.08, 'mid', 1.3);
    p.block(-7.7, -5.8, -5.7, -3.7, 2.6, 'white', 1.38).block(-7.8, -5.86, -5.5, -3.6, 0.9, 'white', 3.98);
    p.box(-5.49, 4.5, -4.73, 0.04, 0.4, 2.0, 'black').box(-6.65, 4.5, -3.59, 2.0, 0.4, 0.04, 'black');
    p.box(-7.0, 5.5, -5.0, 0.8, 1.24, 0.9, funnel).box(-7.0, 6.2, -5.0, 0.84, 0.3, 0.94, 'black').box(-6.0, 5.6, -4.5, 0.08, 1.4, 0.08, 'steel');
    p.box(-3.95, 2.675, -4.7, 2.9, 2.59, 2.3, cc[0]).box(-3.95, 5.265, -4.7, 2.9, 2.59, 2.3, cc[1]).box(2.15, 2.675, -4.7, 2.9, 2.59, 2.3, cc[2]);
    if (rng.chance(0.5)) p.box(2.15, 5.265, -4.7, 2.9, 2.59, 2.3, cc[0]);
    // quay: apron, coping with bollards and fenders, crane rails
    p.flat(-7.9, -3.0, 7.9, -0.9, 'concrete', L1);
    p.block(-7.9, -3.12, 7.9, -2.82, 0.3, 'light');
    [-6.6, -2.4, 5.4].forEach(function (x) { p.box(x, 0.5, -2.97, 0.36, 0.4, 0.36, 'dark', 0, 'cy'); });
    [-5.0, -1.0, 3.0].forEach(function (x) { p.box(x, 0.3, -3.2, 0.7, 0.5, 0.16, 'rubber'); });
    p.flat(-7.9, -2.57, 7.9, -2.43, 'steel', L2).flat(-7.9, 0.33, 7.9, 0.47, 'steel', L1);
    // ship-to-shore gantry crane lowering a container into the empty slot
    [-2.8, 1.0].forEach(function (x) {
      p.box(x, 2.9, -2.5, 0.32, 5.8, 0.32, crane).box(x, 2.9, 0.4, 0.32, 5.8, 0.32, crane).box(x, 5.65, -1.05, 0.3, 0.3, 2.6, crane);
    });
    p.box(-0.9, 0.5, -2.5, 4.1, 0.3, 0.3, crane).box(-0.9, 0.5, 0.4, 4.1, 0.3, 0.3, crane);
    p.box(-0.9, 5.65, -2.5, 4.1, 0.3, 0.3, crane).box(-0.9, 5.65, 0.4, 4.1, 0.3, 0.3, crane);
    p.box(-1.65, 6.0, -2.0, 0.3, 0.4, 7.6, crane).box(-0.15, 6.0, -2.0, 0.3, 0.4, 7.6, crane);
    p.box(-0.9, 6.55, 0.9, 2.2, 0.7, 1.6, 'white');
    p.box(-0.9, 5.7, -4.7, 1.3, 0.24, 1.1, 'dark').box(-1.4, 5.12, -4.7, 0.05, 0.92, 0.05, 'black').box(-0.4, 5.12, -4.7, 0.05, 0.92, 0.05, 'black');
    p.box(-0.9, 4.6, -4.7, 2.9, 0.14, 0.5, 'safety').box(-0.9, 3.23, -4.7, 2.9, 2.59, 2.3, cc[1]);
    // a yard tractor under the crane with the next box
    p.add(tractor('white', cc[2]), 3.6, -1.05, -Q);
    // container stacks either side of the lane
    [[-6.2, 0, 0], [-3.2, 0, 1], [-6.2, 1, 2], [3.2, 0, 2], [6.2, 0, 0], [6.2, 1, 1], [3.2, 1, 0]].forEach(function (s) {
      p.box(s[0], 1.295 + s[1] * 2.59, 2.3, 2.9, 2.59, 2.44, cc[s[2]]);
    });
    p.flat(-1.56, 0.9, -1.44, 4.3, 'safety', L1).flat(1.44, 0.9, 1.56, 4.3, 'safety', L1);
    // gate: cabin, barrier, fence, lights
    p.block(-2.5, 4.2, -0.9, 5.7, 2.3, 'white').box(-1.7, 1.55, 4.95, 1.64, 0.6, 1.54, 'glass').box(-1.7, 2.36, 4.95, 1.9, 0.12, 1.8, 'roofing');
    p.add(barrier(3.2), 1.0, 5.0);
    p.fence(-5.0, 5.5, -2.7, 5.5, 1.5, 'steel', 2.5);
    p.add(mast(6.6), 7.5, 0.2, Q).add(mast(6.6), -7.5, 0.2, Q);
    // watching the lift from the apron, checking boxes in the lane, a line handler, the tractor driver
    p.who(-4.4, -1.7, PI).who(0.4, 3.0, -Q).who(-6.0, -1.3, PI).who(0.7, 1.2, PI);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ airport */
  S.define('airport', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng, false);        // the terminal fills one front corner: not mirrored unless asked
    var tail = rng.pick(['paint4', 'hazard', 'cont2', 'cont3']), i;
    // a strip of runway behind a grass verge with edge lights
    p.flat(-7.9, -5.9, 7.9, -3.9, 'dark', L1);
    [-6.0, -2.4, 1.2].forEach(function (x) { p.flat(x - 0.8, -4.98, x + 0.8, -4.82, 'white', L2); });
    p.flat(-7.9, -4.02, 7.9, -3.94, 'white', L2);
    [-5.6, -5.25, -4.55, -4.2].forEach(function (z) { p.flat(6.2, z - 0.1, 7.7, z + 0.1, 'white', L2); });
    p.flat(-7.9, -3.9, 7.9, -3.2, 'grass', L1);
    for (i = 0; i < 5; i++) p.box(-7.0 + i * 3.5, 0.1, -3.7, 0.14, 0.14, 0.14, 'lamp', 0, 'e');
    p.box(-7.2, 1.6, -3.5, 0.08, 3.2, 0.08, 'steel').box(-6.7, 3.0, -3.5, 1.0, 0.3, 0.3, 'hazard').box(-6.55, 3.0, -3.5, 0.24, 0.32, 0.32, 'white');
    // the aircraft on its stand, nose toward the terminal side
    p.flat(-6.4, -0.06, 4.4, 0.06, 'safety', L1).flat(4.3, -0.6, 4.42, 0.6, 'safety', L1).flat(-6.46, -3.2, -6.34, -0.06, 'safety', L1);
    p.add(plane(tail), -1.3, 0, Q);
    [1.2, 0.9, 0.6, 0.3].forEach(function (h, k) { p.block(0.65, 0.95 + k * 0.36, 1.55, 1.31 + k * 0.36, h, 'light'); });
    p.box(-1.9, 0.25, 4.15, 0.3, 0.5, 0.3, 'hazard', 0, 'cy').box(-2.1, 0.25, -4.1 + 0.55, 0.3, 0.5, 0.3, 'hazard', 0, 'cy');
    // control tower
    p.box(6.4, 2.3, -2.3, 1.3, 4.6, 1.3, 'white', 0, 'cy').box(6.4, 4.7, -2.3, 2.3, 0.2, 2.3, 'light', PI / 8, 'cy').box(6.4, 5.3, -2.3, 2.1, 1.0, 2.1, 'glass', PI / 8, 'cy');
    p.box(6.4, 5.9, -2.3, 2.5, 0.2, 2.5, 'white', PI / 8, 'cy').box(6.4, 6.4, -2.3, 0.08, 0.8, 0.08, 'steel').box(6.4, 6.86, -2.3, 0.18, 0.14, 0.18, 'lamp', 0, 'cye');
    // terminal: gate desk, seats, departures board
    p.flat(2.2, 2.4, 7.5, 5.5, 'light', L2);
    p.wall(7.5, 2.4, 7.5, 5.5).wall(2.2, 5.5, 7.5, 5.5).wall(2.2, 2.4, 2.2, 3.2).wall(2.2, 4.6, 2.2, 5.5).glass(2.3, 2.4, 7.4, 2.4);
    p.block(2.9, 3.2, 4.3, 3.8, 1.05, 'white').block(2.85, 3.15, 4.35, 3.85, 0.06, 'woodDark', 1.05).box(3.2, 1.27, 3.4, 0.4, 0.3, 0.04, 'screen', 0, 'e');
    p.box(7.37, 1.35, 4.0, 0.06, 0.9, 1.8, 'dark').box(7.33, 1.35, 4.0, 0.02, 0.8, 1.7, 'screen', 0, 'e');
    for (i = 0; i < 3; i++) p.add(chair(), 4.9 + i * 0.6, 3.9, PI).add(chair(), 4.9 + i * 0.6, 4.9, PI);
    p.box(4.45, 0.3, 4.9, 0.3, 0.6, 0.45, tail).box(6.65, 0.25, 3.9, 0.3, 0.5, 0.4, 'cont1');
    // baggage tug with two carts
    p.box(-1.5, 0.55, 4.7, 1.3, 0.7, 1.0, 'safety').box(-1.75, 1.2, 4.7, 0.7, 0.6, 0.9, 'dark').box(-1.1, 0.25, 4.7, 0.5, 0.5, 1.1, 'rubber', 0, 'cz').box(-1.95, 0.25, 4.7, 0.5, 0.5, 1.1, 'rubber', 0, 'cz');
    [-3.0, -4.5].forEach(function (x, k) {
      p.box(x, 0.46, 4.7, 1.3, 0.12, 0.9, 'steel').box(x, 0.2, 4.7, 0.4, 0.4, 1.0, 'rubber', 0, 'cz');
      p.box(x - 0.3, 0.72, 4.7, 0.5, 0.4, 0.7, k ? 'cont2' : 'cont1').box(x + 0.32, 0.67, 4.65, 0.45, 0.3, 0.6, k ? 'cont3' : 'paint4');
    });
    // marshalling the aircraft, at the gate desk, waiting at the gate, loading bags
    p.who(4.9, 0, -Q).who(3.6, 2.82, 0).who(5.5, 3.9, PI, 'sit').who(-5.0, 3.6, 0);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ court */
  S.define('court', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng);
    var flag = rng.pick(['paint4', 'hazard', 'cont2']);
    p.flat(-6.2, -5.2, 6.2, 2.3, 'wood', L2).flat(-0.6, -1.5, 0.6, 2.3, 'hazard', L3);
    p.wall(-6.2, -5.2, 6.2, -5.2).wall(-6.2, -5.2, -6.2, 2.3).wall(6.2, -5.2, 6.2, 2.3).wall(-6.2, 2.3, -1.3, 2.3).wall(1.3, 2.3, 6.2, 2.3);
    // temple front: podium, steps, six columns, beam and stepped gable
    p.block(-5.2, 2.42, 5.2, 3.9, 0.45, 'fabric2').block(-5.2, 3.9, 5.2, 4.3, 0.3, 'light').block(-5.2, 4.3, 5.2, 4.7, 0.15, 'light');
    [-4.25, -2.55, -0.85, 0.85, 2.55, 4.25].forEach(function (x) { p.box(x, 2.15, 3.15, 0.52, 3.4, 0.52, 'white', 0, 'cy').box(x, 3.94, 3.15, 0.8, 0.18, 0.8, 'white'); });
    p.box(0, 4.25, 3.15, 9.6, 0.44, 0.62, 'white').box(0, 4.63, 3.15, 9.0, 0.32, 0.5, 'white').box(0, 4.95, 3.15, 6.0, 0.32, 0.5, 'white').box(0, 5.27, 3.15, 3.0, 0.32, 0.5, 'white');
    // behind the bench: panelling with the scales, two flags
    p.box(0, 1.45, -5.0, 4.6, 2.9, 0.14, 'woodDark');
    p.box(0, 2.0, -4.9, 0.08, 1.1, 0.05, 'safety').box(0, 2.5, -4.9, 1.5, 0.08, 0.05, 'safety').box(-0.65, 2.1, -4.9, 0.5, 0.08, 0.05, 'safety').box(0.65, 2.25, -4.9, 0.5, 0.08, 0.05, 'safety');
    [-2.9, 2.9].forEach(function (x, k) { p.box(x, 1.5, -4.8, 0.06, 3.0, 0.06, 'metal').box(x, 2.3, -4.62, 0.05, 1.2, 0.36, k ? 'white' : flag); });
    // the bench, with the judge behind it (first anchor)
    p.block(-2.0, -4.1, 2.0, -3.3, 1.0, 'woodDark').block(-2.1, -4.2, 2.1, -3.2, 0.06, 'wood', 1.0).box(0, 0.5, -3.28, 3.0, 0.6, 0.03, 'wood');
    p.box(0.6, 1.1, -3.6, 0.2, 0.08, 0.12, 'black').box(-0.5, 1.07, -3.6, 0.3, 0.02, 0.22, 'paper');
    p.seat(0, -4.5, 0, 'black').box(0, 0.9, -4.73, 0.52, 1.1, 0.08, 'black');
    // counsel standing in the well (second anchor), counsel tables
    p.who(0, -0.9, PI);
    [-2.0, 2.0].forEach(function (x) {
      p.box(x, 0.72, -0.9, 1.8, 0.06, 0.7, 'wood').box(x, 0.345, -0.9, 1.6, 0.69, 0.5, 'woodDark').box(x - 0.3, 0.76, -0.9, 0.3, 0.02, 0.22, 'paper');
      p.add(chair('fabric2'), x - 0.4, -0.25, PI).add(chair('fabric2'), x + 0.4, -0.25, PI);
    });
    // clerk, witness stand, jury box
    p.block(-0.8, -2.3, 0.8, -1.7, 0.74, 'wood').box(0, 0.82, -2.0, 0.3, 0.14, 0.24, 'dark');
    p.seat(0, -2.7, 0);
    p.block(2.6, -2.95, 3.8, -2.85, 1.0, 'woodDark').block(3.7, -3.9, 3.8, -2.95, 1.0, 'woodDark').add(chair('fabric2'), 3.15, -3.4, 0);
    p.block(-4.4, -3.8, -4.3, -0.9, 0.9, 'woodDark').block(-5.0, -3.7, -4.6, -1.0, 0.45, 'wood').block(-5.9, -3.7, -5.5, -1.0, 0.6, 'wood');
    // the bar and the public benches
    p.block(-5.9, 0.25, -0.9, 0.35, 0.9, 'woodDark').block(0.9, 0.25, 5.9, 0.35, 0.9, 'woodDark');
    [0.65, 1.45].forEach(function (z) {
      p.block(-5.6, z, -1.0, z + 0.4, 0.45, 'wood').block(-5.6, z + 0.4, -1.0, z + 0.48, 0.9, 'wood');
      p.block(1.0, z, 5.6, z + 0.4, 0.45, 'wood').block(1.0, z + 0.4, 5.6, z + 0.48, 0.9, 'wood');
    });
    p.who(3.0, 0.85, PI, 'sit');
    p.add(lamp(2.4), -6.0, 3.9).add(lamp(2.4), 6.0, 3.9);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ government */
  S.define('government', function (opts, rng) {
    var p = new Plot('grass', 'concrete', opts, rng), i, a;
    var fl = rng.shuffle([['paint4', 'white', 'hazard'], ['cont2', 'white', 'cont3'], ['hazard', 'safety', 'hazard'], ['paint4', 'safety', 'paint4'], ['white', 'cont2', 'white']]);
    var DZ = 2.3;                                                 // the rotunda stands astride the doorway
    p.flat(-6.6, -5.2, 6.6, 2.0, 'light', L2);
    p.wall(-6.6, -5.2, 6.6, -5.2).wall(-6.6, -5.2, -6.6, 2.0).wall(6.6, -5.2, 6.6, 2.0).wall(-6.6, 2.0, -1.3, 2.0).wall(1.3, 2.0, 6.6, 2.0);
    p.flat(-2.6, 2.12, 2.6, 5.9, 'concrete', L1);
    // domed entrance rotunda: eight columns, ring beam, stepped copper dome, lantern, and the flag on top
    for (i = 0; i < 8; i++) { a = (i + 0.5) * PI / 4; p.box(1.9 * Math.cos(a), 1.65, DZ + 1.9 * Math.sin(a), 0.34, 3.3, 0.34, 'white', 0, 'cy'); }
    p.box(0, 3.5, DZ, 4.0, 0.4, 4.0, 'white', 0, 'cy');
    [[3.5, 0.5], [3.1, 0.45], [2.5, 0.4], [1.6, 0.3]].forEach(function (t, k) { p.box(0, [3.95, 4.425, 4.85, 5.2][k], DZ, t[0], t[1], t[0], 'cont2', 0, 'cy'); });
    p.box(0, 5.53, DZ, 0.7, 0.36, 0.7, 'white', 0, 'cy').box(0, 6.3, DZ, 0.08, 1.2, 0.08, 'metal').box(0, 6.93, DZ, 0.16, 0.1, 0.16, 'safety', 0, 'cy');
    for (i = 0; i < 3; i++) p.box(0.56, 6.7 - i * 0.2, DZ, 1.0, 0.2, 0.05, fl[2][i]);
    // two more flags in round beds either side of the way in
    [-3.9, 3.9].forEach(function (x, k) {
      p.box(x, 0.15, 3.7, 1.9, 0.3, 1.9, 'concrete', 0, 'cy').box(x, 0.34, 3.7, 1.6, 0.1, 1.6, 'plant', PI / 8, 'cy');
      p.box(x, 2.7, 3.7, 0.12, 5.4, 0.12, 'metal').box(x, 5.46, 3.7, 0.22, 0.12, 0.22, 'safety', 0, 'cy');
      for (i = 0; i < 3; i++) p.box(x + 0.81, 5.1 - i * 0.3, 3.7, 1.5, 0.3, 0.05, fl[k][i]);
    });
    p.block(-6.5, 2.15, -3.0, 2.6, 0.5, 'plant').block(3.0, 2.15, 6.5, 2.6, 0.5, 'plant');
    // counter with three windows: glass, privacy fins, number displays, screens; an officer at the first (first anchor)
    p.block(-5.6, -1.75, 1.8, -1.05, 1.05, 'light').block(-5.7, -1.85, 1.9, -0.95, 0.06, 'wood', 1.05);
    p.box(-1.9, 1.41, -1.1, 7.4, 0.6, 0.04, 'glass', 0, 'g');
    [-5.6, -3.13, -0.67, 1.8].forEach(function (x) { p.box(x, 0.85, -0.65, 0.08, 1.7, 0.8, 'steel'); });
    [-4.37, -1.9, 0.57].forEach(function (x) { p.box(x, 1.82, -1.1, 0.5, 0.22, 0.08, 'screen', 0, 'e').box(x + 0.6, 1.27, -1.55, 0.4, 0.3, 0.04, 'screen', 0, 'e'); });
    p.box(-3.6, 1.14, -1.4, 0.3, 0.1, 0.22, 'paper').box(-1.2, 1.16, -1.4, 0.3, 0.14, 0.22, 'paper');
    p.seat(-4.37, -2.35, 0).add(chair(), -1.9, -2.35, 0);
    // registry: three rows of shelving with boxes on top, a clerk among the files (second anchor)
    p.wall(2.6, -5.2, 2.6, -1.6).wall(3.8, -0.4, 6.6, -0.4);
    [3.5, 4.7, 5.9].forEach(function (x, k) {
      p.block(x - 0.25, -4.9, x + 0.25, -1.9, 1.9, 'metal').box(x + 0.265, 1.2, -3.4, 0.03, 0.9, 2.6, ['cont1', 'paint4', 'cont3'][k]);
      p.box(x, 2.03, -4.3 + k * 0.3, 0.42, 0.26, 0.6, 'cardboard').box(x, 2.0, -2.7 + k * 0.2, 0.42, 0.2, 0.5, 'paper');
    });
    p.who(4.1, -1.1, PI);
    p.seat(0.57, -2.35, 0);
    // back office: cabinets with stacks of paper, a sorting table
    p.block(-6.4, -5.05, -2.4, -4.6, 1.1, 'metal').box(-5.6, 1.2, -4.82, 0.5, 0.2, 0.34, 'paper').box(-4.6, 1.25, -4.82, 0.4, 0.3, 0.3, 'cardboard').box(-3.3, 1.18, -4.82, 0.6, 0.16, 0.34, 'paper');
    p.block(-1.6, -4.9, 0.4, -4.3, 0.74, 'wood').box(-1.1, 0.84, -4.6, 0.3, 0.2, 0.22, 'paper').box(-0.2, 0.79, -4.6, 0.3, 0.1, 0.22, 'paper');
    // public side: two rows of seats, ticket machine, a desk for filling in forms, plants
    for (i = 0; i < 4; i++) p.add(chair('fabric'), -5.5 + i * 0.62, 0.4, PI).add(chair('fabric'), -5.5 + i * 0.62, 1.25, PI);
    p.box(-2.75, 0.65, 0.95, 0.3, 1.3, 0.4, 'dark').box(-2.59, 1.05, 0.95, 0.02, 0.26, 0.3, 'screen', 0, 'e');
    p.block(3.4, 0.9, 5.4, 1.4, 1.05, 'wood').box(3.9, 1.07, 1.15, 0.3, 0.03, 0.22, 'paper').box(4.8, 1.08, 1.15, 0.3, 0.05, 0.22, 'paper');
    p.add(plant(1.3), 6.2, 1.6).add(plant(1.3), 2.65, 1.5);
    // the doorkeeper outside, beside the rotunda
    p.who(2.5, 3.25, 0);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ clinic */
  S.define('clinic', function (opts, rng) {
    var p = new Plot('grass', 'concrete', opts, rng), i;
    p.flat(-7, -5.2, 2.4, 2.2, 'white', L2);
    p.wall(-7, -5.2, 2.4, -5.2).wall(-7, -5.2, -7, 2.2).wall(2.4, -5.2, 2.4, 2.2).glass(-6.9, 2.2, -0.9, 2.2).wall(0.9, 2.2, 2.4, 2.2);
    p.wall(-7, -0.9, -3.2, -0.9).wall(-1.6, -5.2, -1.6, -2.6);
    p.flat(-1.0, 2.32, 1.0, 5.9, 'concrete', L1);
    // reception with a green top and cross (first anchor)
    p.block(-0.9, 0.1, 1.5, 0.7, 1.0, 'white').block(-0.95, 0.05, 1.55, 0.75, 0.06, 'medical', 1.0);
    p.box(0.3, 0.55, 0.71, 0.5, 0.16, 0.03, 'medical').box(0.3, 0.55, 0.71, 0.16, 0.5, 0.03, 'medical');
    p.box(1.0, 1.22, 0.4, 0.5, 0.32, 0.05, 'dark').box(1.0, 1.22, 0.365, 0.44, 0.26, 0.02, 'screen', 0, 'e');
    p.seat(0.3, -0.5, 0);
    // ward: two beds, a curtain between them, drip stand, monitor; a doctor at the bedside (second anchor)
    p.add(bed(0.95, 'medical', true), -5.9, -3.95).add(bed(0.95, 'medical', true), -3.9, -3.95);
    p.box(-4.9, 0.95, -3.9, 0.05, 1.9, 2.3, 'medical');
    p.box(-6.6, 0.9, -4.7, 0.05, 1.8, 0.05, 'metal').box(-6.6, 1.62, -4.7, 0.14, 0.26, 0.08, 'paper');
    p.box(-3.15, 0.6, -4.75, 0.3, 1.2, 0.3, 'light').box(-3.15, 1.38, -4.72, 0.4, 0.3, 0.06, 'dark').box(-3.15, 1.38, -4.685, 0.34, 0.24, 0.02, 'screen', 0, 'e');
    p.who(-2.9, -3.4, -Q);
    // waiting room
    for (i = 0; i < 4; i++) p.add(chair('fabric'), -6.2 + i * 0.7, -0.4, 0);
    p.box(-3.0, 0.2, 1.2, 0.7, 0.4, 0.7, 'wood', 0, 'cy').box(-3.0, 0.42, 1.2, 0.3, 0.03, 0.22, 'paper');
    p.add(plant(1.2), -6.4, 1.7).add(wheelchair(), -1.9, 1.3, 0.5);
    // ambulance on the drive, a stretcher behind it
    p.flat(3.0, -5.9, 7.9, 5.9, 'asphalt', L1).flat(4.05, -4.6, 4.17, 1.4, 'safety', L2).flat(6.63, -4.6, 6.75, 1.4, 'safety', L2);
    p.add(ambulance(), 5.4, -1.6);
    p.box(5.4, 0.09, -5.1, 1.6, 0.18, 0.5, 'dark').box(5.4, 0.4, -5.1, 1.2, 0.44, 0.12, 'steel').box(5.4, 0.7, -5.1, 1.9, 0.16, 0.6, 'white').box(5.75, 0.81, -5.1, 1.1, 0.06, 0.62, 'medical');
    p.who(3.6, -0.9, Q);
    // consulting room: desk, couch, light box
    p.add(desk({ paper: true }), 1.75, -3.6, -Q).add(bed(0.75, 'paper', true), -0.6, -3.95);
    p.box(0.9, 0.9, -5.07, 1.0, 0.44, 0.04, 'screen', 0, 'e');
    p.who(1.13, -3.6, Q, 'sit');
    // a green cross on the forecourt and one on a pole at the back; planting under the window
    p.box(-3.9, 0.015, 4.0, 2.6, 0.03, 2.6, 'white', 0, 'cy').flat(-4.9, 3.7, -2.9, 4.3, 'medical', L2).flat(-4.2, 3.0, -3.6, 5.0, 'medical', L2);
    p.box(2.75, 2.1, -5.5, 0.16, 4.2, 0.16, 'steel').box(2.75, 4.9, -5.5, 1.7, 1.7, 0.12, 'white').box(2.75, 4.9, -5.43, 1.3, 0.42, 0.06, 'medical').box(2.75, 4.9, -5.43, 0.42, 1.3, 0.06, 'medical');
    p.block(-6.8, 2.4, -1.2, 2.85, 0.45, 'plant');
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ shop */
  S.define('shop', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng), i;
    var aw = rng.pick(['hazard', 'cont2', 'paint4', 'cont3']);
    p.flat(-7.9, 2.52, 7.9, 5.9, 'concrete', L1);
    p.flat(-6.4, -5.2, 6.4, 2.4, 'wood', L2);
    p.wall(-6.4, -5.2, 6.4, -5.2).wall(-6.4, -5.2, -6.4, 2.4).wall(6.4, -5.2, 6.4, 2.4);
    p.glass(-6.3, 2.4, -1.1, 2.4).glass(1.1, 2.4, 6.3, 2.4);
    p.box(-1.1, 0.6, 2.9, 0.06, 1.16, 1.0, 'woodDark').box(1.1, 0.6, 2.9, 0.06, 1.16, 1.0, 'woodDark');
    // striped awning over the shop front
    p.box(0, 2.35, 3.15, 12.8, 0.08, 1.3, 'white').box(0, 2.2, 3.79, 12.8, 0.22, 0.04, 'white');
    for (i = 0; i < 8; i++) p.box(-5.6 + i * 1.6, 2.37, 3.15, 0.8, 0.1, 1.32, aw);
    [-6.3, -1.3, 1.3, 6.3].forEach(function (x) { p.box(x, 1.15, 3.72, 0.08, 2.3, 0.08, 'steel'); });
    // checkout by the door (first anchor)
    p.block(1.6, 0.3, 3.9, 1.1, 0.9, 'woodDark').block(1.55, 0.25, 3.95, 1.15, 0.05, 'white', 0.9);
    p.box(2.2, 1.1, 0.7, 0.4, 0.3, 0.36, 'dark').box(2.2, 1.34, 0.6, 0.3, 0.2, 0.03, 'screen', 0, 'e').box(3.2, 0.965, 0.7, 0.9, 0.03, 0.5, 'black');
    p.who(2.7, -0.3, 0);
    // shelves: four gondolas, a wall of goods, a chiller
    p.add(gondola(3.6, rng), -4.7, -1.4, Q).add(gondola(3.6, rng), -2.4, -1.4, Q).add(gondola(2.8, rng), 3.0, -2.5, Q).add(gondola(2.8, rng), 5.2, -2.5, Q);
    p.who(-3.55, -1.4, -Q);
    p.block(-6.2, -5.05, -0.4, -4.65, 1.9, 'white').box(-3.3, 0.5, -4.63, 5.6, 0.3, 0.03, 'cont3').box(-3.3, 1.0, -4.63, 5.6, 0.3, 0.03, 'cont1').box(-3.3, 1.5, -4.63, 5.6, 0.3, 0.03, 'paint4');
    p.block(0.6, -5.05, 6.2, -4.5, 1.9, 'metal').box(3.4, 1.0, -4.48, 5.4, 1.5, 0.03, 'glass').box(3.4, 1.84, -4.47, 5.4, 0.1, 0.03, 'screen', 0, 'e');
    // window displays, baskets
    p.block(-6.1, 1.5, -1.5, 2.2, 0.3, 'light').box(-5.4, 0.7, 1.85, 0.4, 0.8, 0.4, 'cont2', 0, 'cy').box(-4.2, 0.55, 1.85, 0.6, 0.5, 0.4, 'hazard').box(-3.0, 0.6, 1.85, 0.5, 0.6, 0.5, 'cont3').box(-2.1, 0.45, 1.85, 0.4, 0.3, 0.4, 'paint4');
    p.block(4.3, 1.5, 6.1, 2.2, 0.3, 'light').box(4.8, 0.65, 1.85, 0.5, 0.7, 0.5, 'plant', PI / 8, 'cy').box(5.6, 0.55, 1.85, 0.5, 0.5, 0.4, 'safety');
    p.box(1.25, 0.3, 1.9, 0.5, 0.6, 0.4, aw);
    // on the pavement: crates of produce, a row of nested trolleys, a board, pots
    p.block(-5.1, 3.5, -2.6, 4.25, 0.7, 'wood').block(2.6, 3.5, 5.1, 4.25, 0.7, 'wood');
    [-4.7, -3.85, -3.0].forEach(function (x, k) { p.box(x, 0.78, 3.88, 0.72, 0.16, 0.62, ['hazard', 'safety', 'plant'][k]); });
    [3.0, 3.85, 4.7].forEach(function (x, k) { p.box(x, 0.78, 3.88, 0.72, 0.16, 0.62, ['cont3', 'plant', 'hazard'][k]); });
    p.box(7.1, 0.2, 3.27, 0.44, 0.4, 1.26, 'dark');
    [2.85, 3.27, 3.69].forEach(function (z) { p.box(7.1, 0.62, z, 0.5, 0.46, 0.36, 'metal').box(7.1, 0.91, z - 0.2, 0.5, 0.12, 0.05, aw); });
    p.box(-1.9, 0.5, 4.9, 0.6, 1.0, 0.08, 'dark', 0.25);
    p.add(plant(1.0), -1.75, 3.3).add(plant(1.0), 1.75, 3.3);
    // the round shop sign on a pole behind
    p.box(7.1, 2.5, -5.0, 0.16, 5.0, 0.16, 'steel').box(7.1, 5.6, -5.0, 1.5, 1.5, 0.2, aw, 0, 'cz').box(7.1, 5.6, -5.0, 0.9, 0.9, 0.24, 'white', 0, 'cz');
    // behind the till, stocking a shelf, at the crates outside, at the back shelves
    p.who(-3.85, 5.0, PI).who(-3.55, -4.05, PI);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ dealership */
  S.define('dealership', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng);
    // paints that stand out on the white showroom floor; the hero car also has to stand out on its dark turntable
    var hero = rng.pick(['hazard', 'cont3', 'paint3']);
    var row = rng.shuffle(['paint4', 'cont2', 'paint2', 'hazard', 'cont3'].filter(function (c) { return c !== hero; }));
    var kinds = rng.shuffle(['sedan', 'hatch', 'suv']), banner = rng.pick(['cont2', 'hazard', 'paint4', 'cont3']);
    p.flat(-7, -5.2, 7, 2.6, 'white', L2);
    p.wall(-7, -5.2, 7, -5.2).wall(-7, -5.2, -7, -1.0).wall(7, -5.2, 7, -1.0);
    // glass on three sides: mullions, and a tall frame around the door
    p.glass(-7, -0.9, -7, 2.6).glass(7, -0.9, 7, 2.6).glass(-6.9, 2.6, -1.2, 2.6).glass(1.2, 2.6, 6.9, 2.6);
    [-7, -4.1, 4.1, 7].forEach(function (x) { p.box(x, 0.63, 2.6, 0.12, 1.26, 0.12, 'black'); });
    p.box(-1.2, 1.2, 2.6, 0.14, 2.4, 0.14, 'black').box(1.2, 1.2, 2.6, 0.14, 2.4, 0.14, 'black').box(0, 2.47, 2.6, 2.54, 0.14, 0.14, 'black');
    // the hero car on a lit turntable behind the glass, a salesperson beside it (first anchor)
    p.box(-4.4, 0.085, 0, 4.8, 0.05, 4.8, 'lamp', 0, 'cye').box(-4.4, 0.13, 0, 4.44, 0.14, 4.44, 'dark', 0, 'cy');
    p.add(car(hero, 'suv'), -4.4, 0, 0.6, 0.2);
    p.box(-2.0, 0.5, 2.0, 0.3, 1.0, 0.2, 'dark').box(-2.0, 1.02, 2.0, 0.34, 0.04, 0.26, 'paper');
    p.who(-1.6, 1.0, -Q);
    // three more in a herringbone row, noses toward the door, each with its price stand
    [-0.2, 2.4, 5.0].forEach(function (x, k) {
      p.add(car(row[k], kinds[k]), x, -2.55, -0.35);
      p.box(x + 0.45, 0.5, 0.1, 0.3, 1.0, 0.2, 'dark').box(x + 0.45, 1.02, 0.1, 0.34, 0.04, 0.26, 'paper');
    });
    // sales desk at the back with two guest chairs (second anchor), brochures, plants
    p.add(desk({ paper: true }), -4.6, -3.95, PI).add(chair('fabric2'), -5.05, -3.05, PI).add(chair('fabric2'), -4.15, -3.05, PI);
    p.who(-4.6, -4.57, 0, 'sit');
    p.box(-2.3, 0.7, -4.93, 0.9, 1.4, 0.3, 'dark').box(-2.3, 0.95, -4.77, 0.7, 0.7, 0.03, 'paper');
    p.add(plant(1.4), -6.5, -4.7).add(plant(1.4), 6.5, 2.1).add(plant(1.4), -6.5, 2.1);
    // feather flags along the back, lights along the glass front
    [-6, -3, 0, 3, 6].forEach(function (x) { p.box(x, 2.6, -5.62, 0.07, 5.2, 0.07, 'steel').box(x + 0.36, 3.5, -5.62, 0.66, 3.2, 0.04, banner); });
    p.flat(-1.2, 2.72, 1.2, 5.9, 'concrete', L1);
    [-6, -3.6, 3.6, 6].forEach(function (x) { p.box(x, 0.2, 3.0, 0.1, 0.4, 0.1, 'dark').box(x, 0.46, 3.0, 0.18, 0.12, 0.18, 'lamp', 0, 'cye'); });
    // looking over the row, and at the door of the last car
    p.who(2.2, 0.95, PI).who(6.3, -1.6, -1.92);
    return p.done();
  }, { group: 'site' });

  /* ------------------------------------------------------------------ datacenter */
  S.define('datacenter', function (opts, rng) {
    var p = new Plot('asphalt', 'concrete', opts, rng), i;
    // perimeter fence with a sliding gate and a camera
    p.fence(-7.6, -5.6, -7.6, 4.2, 1.8, 'steel', 4.9).fence(7.6, -5.6, 7.6, 4.2, 1.8, 'steel', 4.9).fence(-7.6, -5.6, 7.6, -5.6, 1.8, 'steel', 5);
    p.fence(-7.6, 4.2, -1.6, 4.2, 1.8, 'steel', 3.0).fence(1.6, 4.2, 7.6, 4.2, 1.8, 'steel', 3.0);
    p.fence(0.4, 4.34, 2.8, 4.34, 1.6, 'metal', 2.4);
    p.box(-1.9, 1.5, 4.2, 0.1, 3.0, 0.1, 'dark').box(-1.75, 2.95, 4.35, 0.3, 0.16, 0.2, 'white').box(-1.75, 2.95, 4.47, 0.1, 0.1, 0.04, 'black');
    // data hall: three rows of racks with status lights, yellow cable trays, a glazed hot aisle
    p.flat(-6.6, -3.6, 1.6, 2.3, 'light', L2);
    p.wall(-6.6, -3.6, 1.6, -3.6).wall(-6.6, -3.6, -6.6, 2.3).wall(-6.6, 2.3, 0.1, 2.3).wall(1.5, 2.3, 1.6, 2.3).wall(1.6, -3.6, 1.6, 0.6).wall(1.6, 1.9, 1.6, 2.2);
    [-2.9, -1.1, 0.7].forEach(function (z) {
      for (i = 0; i < 5; i++) {
        p.box(-5.4 + i * 1.2, 1.0, z, 1.16, 2.0, 1.0, 'black');
        p.box(-5.4 + i * 1.2 + rng.range(-0.1, 0.1), rng.range(0.5, 1.7), z + 0.51, 0.9, 0.05, 0.02, 'screen', 0, 'e');
      }
      p.box(-3.0, 2.06, z, 6.0, 0.08, 0.3, 'safety');
    });
    p.box(-3.0, 2.03, -0.2, 6.0, 0.05, 0.8, 'glass', 0, 'g').box(0.03, 1.0, -0.2, 0.04, 2.0, 0.8, 'glass', 0, 'g');
    // a technician with a cart in the cold aisle (first anchor)
    p.box(-3.4, 0.45, 1.8, 0.6, 0.9, 0.45, 'mid').box(-3.4, 0.92, 1.8, 0.4, 0.03, 0.3, 'dark').box(-3.4, 1.06, 1.68, 0.36, 0.24, 0.02, 'screen', 0, 'e');
    p.who(-2.4, 1.75, PI);
    // control room: wall of screens, two desks (second anchor)
    p.flat(1.6, -1.2, 6.2, 2.3, 'light', L2).flat(1.8, -1.0, 6.0, 2.1, 'fabric', L3);
    p.wall(1.6, -1.2, 6.2, -1.2).wall(6.2, -1.2, 6.2, 2.3).glass(2.9, 2.3, 6.1, 2.3);
    p.box(4.0, 1.45, -0.95, 3.4, 1.3, 0.08, 'dark').box(4.0, 1.45, -0.9, 3.2, 1.1, 0.02, 'screen', 0, 'e').box(2.6, 0.4, -0.95, 0.1, 0.8, 0.1, 'dark').box(5.4, 0.4, -0.95, 0.1, 0.8, 0.1, 'dark');
    p.add(desk(), 3.2, 0.6).add(desk({ chair: false, paper: true }), 4.9, 0.6);
    p.who(3.2, 1.22, PI, 'sit');
    // plant yard behind: chillers with fans, generator with exhaust, fuel tank, radio mast
    p.flat(-6.7, -5.45, 0.9, -3.72, 'concrete', L2);
    [-5.3, -2.9, -0.5].forEach(function (x) {
      p.box(x, 0.65, -4.6, 2.0, 1.3, 1.3, 'metal').box(x - 0.5, 1.34, -4.6, 0.8, 0.08, 0.8, 'dark', 0, 'cy').box(x + 0.5, 1.34, -4.6, 0.8, 0.08, 0.8, 'dark', 0, 'cy').box(x, 0.5, -3.83, 0.22, 0.22, 0.3, 'steel', 0, 'cz');
    });
    p.block(2.1, -5.3, 5.1, -3.9, 1.8, 'cont2').box(3.6, 0.9, -3.88, 2.0, 1.0, 0.03, 'dark').box(4.6, 2.3, -4.9, 0.3, 1.0, 0.3, 'dark', 0, 'cy');
    p.box(6.3, 0.85, -4.6, 1.1, 1.1, 1.6, 'white', 0, 'cz').box(6.3, 0.85, -4.6, 1.14, 1.14, 0.3, 'hazard', 0, 'cz').box(6.3, 0.15, -4.6, 1.0, 0.3, 1.2, 'concrete');
    p.box(7.1, 3.4, -3.0, 0.2, 6.8, 0.2, 'steel').box(6.93, 5.6, -3.0, 0.14, 0.8, 0.8, 'white', 0, 'cx').box(7.1, 4.6, -2.83, 0.7, 0.7, 0.14, 'white', 0, 'cz').box(7.1, 6.3, -3.0, 0.9, 0.06, 0.06, 'steel').box(7.1, 6.87, -3.0, 0.16, 0.12, 0.16, 'lamp', 0, 'cye');
    // forecourt inside the fence
    p.flat(-0.8, 2.42, 2.9, 4.2, 'concrete', L1).flat(-1.0, 4.2, 1.0, 5.9, 'concrete', L1);
    [-4.6, -3.2, -1.8].forEach(function (x) { p.box(x, 0.4, 3.0, 0.22, 0.8, 0.22, 'safety', 0, 'cy'); });
    // at the plant, at the gate
    p.who(1.3, -4.6, -Q).who(-1.0, 3.4, 0);
    return p.done();
  }, { group: 'site' });

})(typeof window !== 'undefined' ? window : globalThis);
