/* Cutaway: prop kit B. Factory, warehouse, dock, vehicles and garage (docs/PROPS_SPEC.md, Catalog B).
   Every prop is a function (opts, rng) -> { boxes, foot, anchors } in local space: y up, floor at 0,
   +z is the front. Primitives are plain arrays [x, y, z, w, h, d, color, ry, flags]; no three.js here,
   so the file also loads in node. Nothing is taller than 3.9 m (floors are 4.3 m apart). */
(function (root) {
  'use strict';
  var OS = root.OS; var P = OS.Props, K = P.kit;
  var PI = Math.PI, HP = Math.PI / 2;

  /* ---------------------------------------------------------------- helpers */
  // b: a box given by its center. s: a box standing on height y0 (y0 is its underside).
  function b(o, x, y, z, w, h, d, c, ry, fl) { o.push([x, y, z, w, h, d, c, ry || 0, fl || '']); }
  function s(o, x, y0, z, w, h, d, c, ry, fl) { o.push([x, y0 + h / 2, z, w, h, d, c, ry || 0, fl || '']); }
  function num(v, lo, hi, def) { v = v == null || isNaN(+v) ? def : Math.round(+v); return v < lo ? lo : v > hi ? hi : v; }
  function add(o, list) { for (var i = 0; i < list.length; i++) o.push(list[i]); }
  function staff(x, z, ry, pose) { return { t: 'staff', x: x, z: z, ry: ry, pose: pose || 'stand' }; }
  function visitor(x, z, ry, pose) { return { t: 'visitor', x: x, z: z, ry: ry, pose: pose || 'stand' }; }

  /* one axle: a wheel on each side, axle along x. r radius, t tire width, half: centerline to the outer tire face.
     hub: color of the rim disc, or 0 for a plain tire. */
  function axle(o, z, r, t, half, hub) {
    for (var k = -1; k <= 1; k += 2) {
      b(o, k * (half - t / 2), r, z, t, r * 2, r * 2, 'rubber', 0, 'cx');
      if (hub !== 0) b(o, k * (half - t / 2 + 0.018), r, z, t, r * 1.06, r * 1.06, hub || 'metal', 0, 'cx');
    }
  }
  /* a small swivel caster under a cart corner */
  function caster(o, x, z, r) { b(o, x, r, z, 0.05, r * 2, r * 2, 'rubber', 0, 'cx'); }

  /* ---------------------------------------------------------------- vehicles (front toward +z) */
  var PAINTS = ['paint1', 'paint2', 'paint3', 'paint4'];

  /* L, W overall; r wheel radius; gc ground clearance; belt: top of the painted body; top: roof height;
     hood, tail: length of bonnet and boot deck; ws, rw: how far the windscreen and rear window lean in. */
  var CAR = {
    hatch: { L: 4.0, W: 1.76, r: 0.31, gc: 0.17, belt: 0.88, top: 1.45, hood: 1.02, tail: 0.14, ws: 0.36, rw: 0.14, axF: 1.26, axR: -1.2 },
    sedan: { L: 4.4, W: 1.8, r: 0.32, gc: 0.17, belt: 0.88, top: 1.42, hood: 1.2, tail: 0.98, ws: 0.36, rw: 0.34, axF: 1.38, axR: -1.3 },
    suv: { L: 4.3, W: 1.9, r: 0.38, gc: 0.26, belt: 1.02, top: 1.74, hood: 1.14, tail: 0.14, ws: 0.3, rw: 0.1, axF: 1.3, axR: -1.26 },
    van: { L: 4.5, W: 1.86, r: 0.33, gc: 0.18, belt: 1.0, top: 1.86, hood: 0.68, tail: 0.0, ws: 0.34, rw: 0, axF: 1.5, axR: -1.4, cab: 1.25 }
  };
  function carBoxes(variant, paint) {
    var c = CAR[variant] || CAR.hatch, o = [], W = c.W, f = c.L / 2, hw = W / 2, k;
    var y0 = c.gc + 0.14, zb = -f + 0.05, zn = f - 0.05;                  // underside, rear and nose of the painted body
    var cabF = zn - c.hood, cabR = zb + c.tail, roofY = c.top - 0.07, g1 = (roofY - c.belt) * 0.48;
    s(o, 0, c.gc, 0, W - 0.06, 0.24, c.L, 'dark');                                               // bumpers and sills in one piece
    s(o, 0, y0, (cabF + zn) / 2, W, c.belt - 0.07 - y0, zn - cabF, paint);                       // bonnet, a little lower than the belt
    if (c.cab) {
      var cabB = cabF - c.cab;                                                                   // panel van: windows only around the cab
      s(o, 0, y0, (cabB + cabF) / 2, W, c.belt - y0, cabF - cabB, paint);
      s(o, 0, y0, (zb + cabB) / 2, W, roofY - y0, cabB - zb, paint);                             // load space
      s(o, 0, c.belt, (cabB + cabF - 0.02) / 2, W - 0.14, g1, cabF - 0.02 - cabB, 'black');
      s(o, 0, c.belt + g1, (cabB + cabF - c.ws) / 2, W - 0.22, roofY - c.belt - g1, cabF - c.ws - cabB, 'black');
      s(o, 0, roofY, (zb + 0.03 + cabF - c.ws + 0.02) / 2, W - 0.16, 0.07, cabF - c.ws + 0.02 - zb - 0.03, paint);
      b(o, 0, c.belt + 0.34, zb - 0.008, W - 0.56, 0.4, 0.03, 'black');                           // rear door windows
    } else {
      s(o, 0, y0, (zb + cabF) / 2, W, c.belt - y0, cabF - zb, paint);                            // body under the cabin and the boot
      s(o, 0, c.belt, (cabR + cabF - 0.02) / 2, W - 0.16, g1, cabF - 0.02 - cabR, 'black');       // glass, lower step
      s(o, 0, c.belt + g1, (cabR + c.rw + cabF - c.ws) / 2, W - 0.26, roofY - c.belt - g1, cabF - c.ws - cabR - c.rw, 'black'); // glass, upper step
      s(o, 0, roofY, (cabR + c.rw + cabF - c.ws) / 2, W - 0.2, 0.07, cabF - c.ws - cabR - c.rw + 0.04, paint);                // roof
    }
    for (k = -1; k <= 1; k += 2) {
      b(o, k * (hw - 0.3), y0 + (c.belt - y0) * 0.6, zn + 0.005, 0.36, 0.12, 0.05, 'lamp', 0, 'e');   // headlights
      b(o, k * (hw - 0.21), c.belt - 0.17, zb - 0.005, 0.3, 0.13, 0.05, 'hazard', 0, 'e');            // tail lights
      b(o, k * (hw + 0.06), c.belt + 0.07, cabF - 0.14, 0.14, 0.1, 0.1, paint);                       // door mirrors
    }
    b(o, 0, y0 + 0.13, zn + 0.005, W * 0.42, 0.1, 0.03, 'black');                                     // grille
    if (variant === 'sedan') s(o, 0, c.top, -0.1, 0.9, 0.012, 0.7, 'black');                          // sunroof
    if (variant === 'suv') {
      for (k = -1; k <= 1; k += 2) s(o, k * (hw - 0.24), c.top, (cabR + cabF) / 2 - 0.12, 0.06, 0.06, 2.0, 'dark');  // roof rails
      b(o, 0, c.belt - 0.14, zb - 0.09, 0.64, 0.64, 0.16, 'rubber', 0, 'cz');                         // spare wheel on the tailgate
      b(o, 0, c.belt - 0.14, zb - 0.1, 0.3, 0.3, 0.16, 'metal', 0, 'cz');
    }
    axle(o, c.axF, c.r, 0.22, hw + 0.025);
    axle(o, c.axR, c.r, 0.22, hw + 0.025);
    return o;
  }
  P.define('car', function (opts, rng) {
    var v = CAR[opts.variant] ? opts.variant : 'hatch', c = CAR[v];
    var paint = opts.paint || rng.pick(PAINTS);
    var tail = v === 'suv' ? 0.13 : 0;                                    // the spare wheel sticks out behind
    return { boxes: carBoxes(v, paint), foot: [[0, -tail / 2, c.W, c.L + tail]],
      anchors: [visitor(-1.25, 0.3, HP), staff(1.25, -0.6, -HP)] };
  }, { group: 'vehicle', variants: [
    { variant: 'hatch', paint: 'paint1' }, { variant: 'sedan', paint: 'paint2' }, { variant: 'suv', paint: 'paint3' }, { variant: 'van', paint: 'paint4' },
    { variant: 'hatch', paint: 'brand' }, { variant: 'sedan', paint: 'paint4' }, { variant: 'suv', paint: 'paint2' }, { variant: 'van', paint: 'brand' }] });

  /* forward-control truck cab. zF: front face, top: roof height. Paint below, a dark glass band, and a roof
     that is set back so the windscreen shows from straight above. */
  function cab(o, zF, W, len, top, paint) {
    var gl = 0.72, yG = top - 0.14 - gl, k;
    s(o, 0, 0.5, zF - len / 2, W, yG - 0.5, len, paint);                                  // lower cab
    s(o, 0, yG, zF - 0.02 - len * 0.31, W - 0.08, gl, len * 0.62, 'black');                // windscreen and side windows
    s(o, 0, yG, zF - len * 0.81, W, gl, len * 0.38, paint);                               // back wall of the cab
    s(o, 0, top - 0.14, zF - len / 2 - 0.14, W - 0.04, 0.14, len - 0.28, paint);          // roof
    s(o, 0, 0.36, zF - 0.04, W + 0.04, 0.34, 0.16, 'dark');                               // bumper
    b(o, 0, 1.04, zF + 0.012, W * 0.56, 0.4, 0.03, 'black');                              // grille
    for (k = -1; k <= 1; k += 2) {
      b(o, k * (W / 2 - 0.3), 0.6, zF + 0.045, 0.32, 0.13, 0.03, 'lamp', 0, 'e');         // headlights
      s(o, k * (W / 2 + 0.07), yG + 0.06, zF - 0.3, 0.14, 0.5, 0.12, 'dark');             // mirrors
    }
  }
  /* cargo doors seen from behind: a seam, two lock rods, tail lights and an under-run bar. z: the rear face. */
  function rearDoors(o, z, W, y0, y1, rods) {
    var h = y1 - y0 - 0.16, k;
    b(o, 0, (y0 + y1) / 2, z - 0.008, 0.03, h, 0.02, 'mid');
    for (k = -1; k <= 1; k += 2) {
      if (rods !== 0) b(o, k * 0.34, (y0 + y1) / 2, z - 0.012, 0.035, h + 0.08, 0.03, 'metal');
      b(o, k * (W / 2 - 0.2), y0 - 0.07, z - 0.008, 0.26, 0.1, 0.03, 'hazard', 0, 'e');
    }
    s(o, 0, 0.48, z + 0.07, W - 0.2, 0.12, 0.1, 'dark');
  }
  function truckBox(paint) {
    var o = [], k;
    s(o, 0, 0.6, -0.9, 0.9, 0.28, 6.0, 'dark');                                           // chassis
    cab(o, 3.94, 2.36, 1.85, 2.62, paint);
    s(o, 0, 0.5, 3.0, 2.38, 0.62, 1.24, 'dark');                                          // wheel arch
    s(o, 0, 2.62, 2.62, 2.0, 0.62, 1.0, paint);                                           // air deflector
    axle(o, 3.0, 0.48, 0.3, 1.2);
    axle(o, -2.3, 0.48, 0.56, 1.23);
    b(o, -0.98, 0.72, 0.9, 0.5, 0.5, 1.1, 'metal', 0, 'cz');                              // fuel tank
    s(o, 0.98, 0.48, 0.9, 0.42, 0.42, 0.8, 'mid');                                        // battery box
    for (k = -1; k <= 1; k += 2) b(o, k * 1.21, 0.64, -0.75, 0.05, 0.12, 1.5, 'mid');     // side guards
    s(o, 0, 0.9, -1.0, 2.44, 0.15, 5.9, 'dark');                                          // box floor
    s(o, 0, 1.05, -1.0, 2.5, 2.35, 5.9, 'paint3');                                         // box
    s(o, 0, 1.45, -1.0, 2.52, 0.55, 5.6, paint);                                          // livery band
    for (k = 0; k < 4; k++) s(o, 0, 3.4, -3.1 + k * 1.4, 2.3, 0.025, 0.07, 'mid');           // roof ribs
    rearDoors(o, -3.95, 2.5, 1.05, 3.4);
    return o;
  }
  function truckSemi(paint) {
    var o = [], k;
    s(o, 0, 0.62, 3.2, 0.9, 0.28, 4.0, 'dark');                                           // tractor chassis
    cab(o, 6.19, 2.46, 2.1, 2.9, paint);
    s(o, 0, 0.5, 5.25, 2.48, 0.66, 1.3, 'dark');
    s(o, 0, 2.9, 5.0, 2.3, 0.86, 1.7, paint);                                             // high roof fairing
    axle(o, 5.25, 0.5, 0.3, 1.25);
    axle(o, 2.55, 0.5, 0.58, 1.25, 0);
    for (k = -1; k <= 1; k += 2) b(o, k * 0.98, 0.72, 3.85, 0.5, 0.5, 1.0, 'metal', 0, 'cz');   // tanks
    s(o, 0, 1.08, -1.15, 2.5, 0.14, 10.1, 'dark');                                        // trailer floor
    s(o, 0, 1.22, -1.15, 2.56, 2.55, 10.1, 'paint3');                                      // trailer
    s(o, 0, 1.62, -1.15, 2.58, 0.6, 9.8, paint);
    s(o, 0, 0.6, -4.1, 1.0, 0.48, 2.9, 'dark');                                           // bogie
    for (k = 0; k < 2; k++) axle(o, -4.75 + k * 1.3, 0.5, 0.4, 1.26, 0);
    for (k = 0; k < 4; k++) s(o, 0, 3.77, -5.2 + k * 2.7, 2.36, 0.025, 0.07, 'mid');         // roof ribs
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 0.85, 0.3, 1.3, 0.12, 0.78, 0.12, 'steel');                                // landing gear, raised
      b(o, k * 1.25, 0.72, -0.6, 0.05, 0.14, 3.2, 'mid');                                 // side guards
    }
    rearDoors(o, -6.2, 2.56, 1.22, 3.77, 0);
    return o;
  }
  function truckTow(paint) {
    var o = [], k;
    s(o, 0, 0.58, -0.9, 0.9, 0.26, 4.6, 'dark');                                          // chassis
    cab(o, 3.19, 2.3, 1.75, 2.5, paint);
    s(o, 0, 0.5, 2.35, 2.32, 0.58, 1.1, 'dark');
    s(o, 0, 2.5, 2.2, 1.3, 0.12, 0.26, 'safety', 0, 'e');                                 // amber light bar
    axle(o, 2.35, 0.44, 0.28, 1.17);
    axle(o, -1.9, 0.44, 0.5, 1.2);
    s(o, 0, 0.96, -0.92, 2.4, 0.12, 4.56, 'steel');                                       // flatbed
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 1.17, 1.08, -0.92, 0.06, 0.1, 4.56, 'dark');                               // bed rails
      s(o, k * 0.72, 1.08, -0.95, 0.46, 0.015, 4.3, 'metal');                             // wheel tracks
      s(o, k * 1.0, 0.5, 0.3, 0.38, 0.42, 1.2, paint);                                    // side lockers
      b(o, k * 1.0, 0.86, -3.215, 0.26, 0.1, 0.03, 'hazard', 0, 'e');                     // tail lights
    }
    s(o, 0, 1.08, 1.3, 2.3, 1.0, 0.08, 'dark');                                           // headboard
    s(o, 0, 2.08, 1.3, 2.34, 0.08, 0.1, 'safety');
    s(o, 0, 1.08, 0.98, 0.5, 0.28, 0.4, 'dark');                                          // winch
    b(o, 0, 1.3, 0.93, 0.56, 0.2, 0.2, 'metal', 0, 'cx');
    s(o, 0, 0.3, -3.0, 0.3, 0.14, 0.44, 'dark');                                          // wheel lift
    s(o, 0, 0.28, -3.17, 1.5, 0.1, 0.12, 'dark');
    b(o, 0, 1.02, -3.207, 2.4, 0.12, 0.02, 'safety');                                     // marker strip on the tail
    return o;
  }
  P.define('truck', function (opts, rng) {
    var kind = opts.kind === 'semi' || opts.kind === 'tow' ? opts.kind : 'box';
    var paint = opts.paint || rng.pick(PAINTS);
    if (kind === 'semi') return { boxes: truckSemi(paint), foot: [[0, 0, 2.6, 12.5]], anchors: [visitor(-1.8, 5.2, HP)] };
    if (kind === 'tow') return { boxes: truckTow(paint), foot: [[0, 0, 2.4, 6.5]], anchors: [visitor(-1.7, 2.3, HP)] };
    return { boxes: truckBox(paint), foot: [[0, 0, 2.5, 8.0]], anchors: [visitor(-1.75, 3.0, HP)] };
  }, { group: 'vehicle', variants: [{ kind: 'box', paint: 'brand' }, { kind: 'semi', paint: 'paint4' }, { kind: 'tow', paint: 'paint2' }, { kind: 'box', paint: 'paint3' }] });

  /* the short bonnet, cab and glass shared by the van and the ambulance. cabB: back of the cab, zn: nose. */
  function vanCab(o, W, cabB, zn, paint, roofTop) {
    var cabF = zn - 0.72, k;
    s(o, 0, 0.36, (cabF + zn) / 2, W, 0.76, zn - cabF, paint);                            // bonnet
    s(o, 0, 0.36, (cabB + cabF) / 2, W, 0.84, cabF - cabB, paint);                        // doors
    s(o, 0, 1.2, (cabB + cabF - 0.02) / 2, W - 0.14, 0.5, cabF - 0.02 - cabB, 'black');    // glass, lower step
    s(o, 0, 1.7, (cabB + cabF - 0.38) / 2, W - 0.2, 0.4, cabF - 0.38 - cabB, 'black');     // glass, upper step
    s(o, 0, 2.1, (cabB + cabF - 0.52) / 2, W - 0.04, roofTop - 2.1, cabF - 0.52 - cabB, paint);  // roof over the cab
    for (k = -1; k <= 1; k += 2) {
      b(o, k * (W / 2 - 0.32), 0.88, zn + 0.005, 0.36, 0.14, 0.05, 'lamp', 0, 'e');
      b(o, k * (W / 2 + 0.08), 1.42, cabF - 0.2, 0.16, 0.24, 0.1, 'dark');
    }
    b(o, 0, 0.62, zn + 0.005, W * 0.45, 0.16, 0.03, 'black');
  }
  P.define('van', function (opts, rng) {
    var o = [], paint = opts.paint || rng.pick(PAINTS), k;
    s(o, 0, 0.2, 0, 1.94, 0.28, 5.2, 'dark');
    vanCab(o, 2.0, 0.6, 2.55, paint, 2.42);
    s(o, 0, 0.36, -0.975, 2.0, 2.06, 3.15, paint);                                        // load space
    b(o, 0, 0.95, -0.9, 2.02, 0.1, 3.0, 'mid');                                           // rub strip, both sides
    for (k = 0; k < 2; k++) s(o, 0, 2.42, -0.3 - k * 1.3, 1.8, 0.025, 0.07, 'mid');       // roof ribs
    b(o, 0, 1.76, -2.555, 1.3, 0.44, 0.02, 'black');                                       // rear windows
    b(o, 0, 1.35, -2.56, 0.03, 1.8, 0.03, 'mid');                                         // door seam
    for (k = -1; k <= 1; k += 2) b(o, k * 0.9, 1.5, -2.56, 0.14, 0.5, 0.03, 'hazard', 0, 'e');
    axle(o, 1.6, 0.36, 0.24, 1.02);
    axle(o, -1.5, 0.36, 0.24, 1.02);
    return { boxes: o, foot: [[0, 0, 2.0, 5.2]], anchors: [visitor(-1.5, 1.2, HP)] };
  }, { group: 'vehicle', variants: [{ paint: 'brand' }, { paint: 'paint3' }] });

  P.define('ambulance', function () {
    var o = [], k;
    s(o, 0, 0.2, 0, 1.96, 0.28, 5.6, 'dark');
    vanCab(o, 2.0, 0.85, 2.75, 'paint3', 2.2);
    s(o, 0, 0.42, -0.95, 2.2, 2.2, 3.6, 'paint3');                                         // treatment box
    s(o, 0, 1.0, -0.95, 2.22, 0.3, 3.3, 'medical');                                       // stripe
    s(o, 0, 0.82, 1.44, 2.02, 0.22, 1.0, 'medical');
    b(o, 0, 1.86, -0.25, 2.21, 0.42, 0.8, 'black');                                        // side windows
    s(o, 0, 2.62, 0.55, 1.5, 0.14, 0.26, 'screen', 0, 'e');                               // light bar
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 0.85, 2.62, -2.55, 0.22, 0.1, 0.22, 'screen', 0, 'e');                     // rear beacons
      b(o, k * 0.98, 1.5, -2.76, 0.14, 0.5, 0.03, 'hazard', 0, 'e');
    }
    s(o, 0, 2.62, -1.15, 0.42, 0.02, 1.4, 'medical');                                     // cross on the roof
    s(o, 0, 2.62, -1.15, 1.4, 0.022, 0.42, 'medical');
    b(o, 0, 1.85, -2.755, 1.3, 0.44, 0.02, 'black');
    b(o, 0, 1.4, -2.76, 0.03, 1.9, 0.03, 'mid');
    axle(o, 1.8, 0.36, 0.24, 1.02);
    axle(o, -1.6, 0.36, 0.26, 1.09);
    return { boxes: o, foot: [[0, 0, 2.2, 5.6]], anchors: [visitor(-1.6, 1.4, HP)] };
  }, { group: 'vehicle' });

  P.define('shuttleBus', function (opts) {
    var o = [], paint = opts.paint || 'brand', k, zs = [-1.95, -0.65, 0.65, 1.95];
    s(o, 0, 0.24, 0, 2.34, 0.3, 7.0, 'dark');
    s(o, 0, 0.42, 0, 2.4, 0.98, 6.92, paint);                                             // lower body
    s(o, 0, 1.4, 0, 2.32, 0.92, 6.84, 'black');                                            // window band
    s(o, 0, 2.32, -0.12, 2.4, 0.16, 6.68, paint);                                         // cant rail, set back at the windscreen
    s(o, 0, 2.48, -0.12, 2.16, 0.14, 6.44, 'paint3');                                      // roof cap
    for (k = 0; k < zs.length; k++) s(o, 0, 1.4, zs[k], 2.36, 0.92, 0.12, 'paint3');       // pillars, both sides
    s(o, 0, 1.4, -3.28, 2.38, 0.92, 0.34, paint);                                         // rear corner
    b(o, 0, 2.4, 3.225, 1.5, 0.13, 0.03, 'screen', 0, 'e');                               // destination display
    s(o, 0, 2.62, -1.2, 1.4, 0.2, 1.7, 'mid');                                            // air conditioning
    s(o, 0, 2.62, 1.4, 0.7, 0.05, 0.7, 'dark');                                           // roof hatch
    b(o, 0, 1.9, -3.455, 1.7, 0.6, 0.02, 'black');                                        // rear window
    b(o, 1.2, 1.3, 2.62, 0.03, 1.7, 0.86, 'black');                                       // door
    for (k = -1; k <= 1; k += 2) {
      b(o, k * 1.3, 1.95, 3.3, 0.14, 0.4, 0.1, 'dark');                                   // mirrors
      b(o, k * 0.8, 0.8, 3.465, 0.36, 0.14, 0.03, 'lamp', 0, 'e');
      b(o, k * 0.95, 1.0, -3.465, 0.2, 0.3, 0.03, 'hazard', 0, 'e');
    }
    s(o, 0, 0.42, 1.75, 2.42, 0.56, 1.1, 'dark');                                         // wheel arches
    s(o, 0, 0.42, -2.0, 2.42, 0.56, 1.1, 'dark');
    axle(o, 1.75, 0.44, 0.28, 1.22);
    axle(o, -2.0, 0.44, 0.5, 1.22);
    return { boxes: o, foot: [[0, 0, 2.4, 7.0]], anchors: [visitor(1.75, 2.62, -HP)] };
  }, { group: 'vehicle', variants: [{ paint: 'brand' }, { paint: 'paint3' }] });

  /* ---------------------------------------------------------------- cartons and pallets */
  var KRAFT = ['cardboard', 'cardboard', 'cardboard', 'wood', 'fabric2'];
  function kraft(rng) { return rng.pick(KRAFT); }
  /* a pallet standing on y0, w wide (x) and d deep (z), 0.14 high. Fork pockets face +z and -z.
     plain: a single slab, for racks where there are many. */
  function pallet(o, x, y0, z, plain, w, d) {
    w = w || 1.2; d = d || 1.0;
    if (plain) { s(o, x, y0, z, w, 0.13, d, 'woodDark'); return; }
    s(o, x, y0 + 0.09, z, w, 0.05, d, 'wood');
    for (var k = -1; k <= 1; k++) s(o, x + k * (w / 2 - 0.08), y0, z, 0.14, 0.09, d, 'woodDark');
  }
  /* cartons on a pallet: y0 is the pallet top, h the height they may take, w by d the pallet. */
  function load(o, rng, x, y0, z, h, w, d) {
    w = (w || 1.2) - 0.12; d = (d || 1.0) - 0.12;
    var t = rng.int(0, 3), c = kraft(rng), h1;
    if (t === 0) s(o, x, y0, z, w, h * rng.range(0.72, 1), d, c);                         // one tight block
    else if (t === 1) {                                                                   // two columns of different height
      s(o, x - w / 4 - 0.005, y0, z, w / 2 - 0.01, h * rng.range(0.8, 1), d, c);
      s(o, x + w / 4 + 0.005, y0, z, w / 2 - 0.01, h * rng.pick([0.45, 0.7, 0.95]), d - 0.03, kraft(rng));
    } else if (t === 2) {                                                                 // a full layer and a loose box on top
      h1 = h * rng.range(0.4, 0.58);
      s(o, x, y0, z, w, h1, d, c);
      s(o, x + rng.range(-0.18, 0.18), y0 + h1, z + rng.range(-0.08, 0.08), w * 0.55, Math.min(h - h1, 0.34), d * 0.6, kraft(rng), rng.range(-0.25, 0.25));
    } else {                                                                              // two layers, the upper one short
      h1 = h * 0.5;
      s(o, x, y0, z, w, h1, d, c);
      s(o, x - w * 0.14, y0 + h1, z, w * 0.72, h1 * rng.range(0.7, 0.95), d - 0.04, kraft(rng));
    }
  }

  /* ---------------------------------------------------------------- warehouse */
  P.define('rackPallet', function (opts, rng) {
    var bays = num(opts.bays, 1, 4, 2), levels = num(opts.levels, 2, 4, 3);
    var o = [], L = bays * 2.8, pitch = levels >= 4 ? 0.98 : 1.3, room = pitch - 0.35;      // room: height left for cartons
    var H = Math.min(3.85, (levels - 1) * pitch + 0.13 + room + 0.2), i, k, lv, bay, x;
    for (i = 0; i <= bays; i++) {                                                         // upright frames
      x = i === 0 ? -L / 2 + 0.05 : i === bays ? L / 2 - 0.05 : -L / 2 + i * 2.8;
      for (k = -1; k <= 1; k += 2) s(o, x, 0, k * 0.47, 0.1, H, 0.08, 'steel');
      s(o, x, 0.32, 0, 0.05, 0.05, 0.86, 'steel');
      if (i === 0 || i === bays) s(o, x, H - 0.45, 0, 0.05, 0.05, 0.86, 'steel');
    }
    for (lv = 1; lv < levels; lv++) for (k = -1; k <= 1; k += 2) s(o, 0, lv * pitch - 0.1, k * 0.525, L - 0.04, 0.1, 0.05, 'safety');   // beams
    for (lv = 0; lv < levels; lv++) for (bay = 0; bay < bays; bay++) for (k = -1; k <= 1; k += 2) {
      var px = -L / 2 + bay * 2.8 + 1.4 + k * 0.66, y0 = lv * pitch, r = rng();
      if (r < (lv === 0 ? 0.1 : 0.2)) continue;                                           // an empty slot
      if (r < 0.24 && lv === 0) { for (i = 0; i < 3; i++) pallet(o, px + (i % 2) * 0.03, i * 0.145, 0, true); continue; } // spare pallets
      pallet(o, px, y0, 0, true);
      if (r < 0.3) continue;                                                              // an empty pallet
      load(o, rng, px, y0 + 0.13, 0, room);
    }
    return { boxes: o, foot: [[0, 0, L, 1.1]], anchors: [] };
  }, { group: 'warehouse', variants: [{ bays: 1, levels: 2 }, { bays: 2, levels: 3 }, { bays: 3, levels: 4 }, { bays: 4, levels: 3 }] });

  P.define('rackShelf', function (opts, rng) {
    var o = [], ys = [0.15, 0.6, 1.05, 1.5], BIN = ['fabric', 'fabric', 'steel', 'mid', 'cardboard', 'cardboard', 'safety', 'hazard'], k, lv, i;
    for (k = -1; k <= 1; k += 2) { s(o, k * 0.97, 0, 0.27, 0.05, 1.98, 0.05, 'steel'); s(o, k * 0.97, 0, -0.27, 0.05, 1.98, 0.05, 'steel'); }
    for (k = -1; k <= 1; k += 2) s(o, 0, 1.93, k * 0.27, 1.9, 0.05, 0.04, 'steel');       // top rails; the top is open so the bins show from above
    for (lv = 0; lv < ys.length; lv++) {
      s(o, 0, ys[lv] - 0.03, 0, 1.92, 0.03, 0.56, 'metal');
      for (i = 0; i < 4; i++) {
        var c = rng.pick(BIN), bx = -0.72 + i * 0.48;
        if (rng.chance(0.1)) continue;
        if (c === 'cardboard') s(o, bx, ys[lv], rng.range(-0.04, 0.04), 0.38, rng.range(0.2, 0.34), 0.44, c);
        else s(o, bx, ys[lv], 0.03, 0.42, 0.2, 0.5, c);                                   // a picking bin, proud of the shelf edge
      }
    }
    return { boxes: o, foot: [[0, 0, 2.0, 0.6]], anchors: [] };
  }, { group: 'warehouse' });

  P.define('boxStack', function (opts, rng) {
    var n = num(opts.n, 1, 12, 6), o = [], SLOT = [[-0.27, -0.2], [0.27, -0.2], [-0.27, 0.2], [0.27, 0.2]], i;
    var order = [0, 1, 2, 3];
    for (i = 0; i < n; i++) {
      var layer = Math.floor(i / 4);
      if (i % 4 === 0 && layer > 0) order = rng.shuffle(order);
      var q = SLOT[order[i % 4]];
      if (n === 1) q = [0, 0];
      else if (n <= 3) q = i < 2 ? [i ? 0.27 : -0.27, 0] : [rng.range(-0.12, 0.12), 0];   // two side by side, a third on top
      var y = n <= 3 ? (i < 2 ? 0 : 0.36) : layer * 0.36;
      s(o, q[0] + rng.range(-0.025, 0.025), y, q[1] + rng.range(-0.02, 0.02), rng.range(0.46, 0.52), 0.36, rng.range(0.34, 0.39), kraft(rng), rng.range(-0.09, 0.09));
    }
    return { boxes: o, foot: [n <= 3 ? [0, 0, n === 1 ? 0.55 : 1.08, 0.45] : [0, 0, 1.1, 0.85]], anchors: [] };
  }, { group: 'warehouse', variants: [{ n: 3 }, { n: 6 }, { n: 10 }] });

  /* a roll cage 0.8 x 0.7, open toward +z. lite: fewer bars, for the cages under the sorter chutes. */
  function rollCage(rng, lite) {
    var o = [], k, j, y;
    s(o, 0, 0.14, 0, 0.8, 0.05, 0.7, 'steel');
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) {
      s(o, k * 0.385, 0.19, j * 0.335, 0.03, 1.5, 0.03, 'steel');
      if (!lite) caster(o, k * 0.32, j * 0.27, 0.07);
    }
    for (j = 0; j < (lite ? 1 : 2); j++) {
      y = j ? 0.9 : 1.66;
      s(o, 0, y, -0.335, 0.78, 0.03, 0.02, 'steel');
      for (k = -1; k <= 1; k += 2) s(o, k * 0.385, y, 0, 0.02, 0.03, 0.68, 'steel');
    }
    var top = 0.19, m = rng.int(2, lite ? 2 : 4);                                         // parcels inside
    for (j = 0; j < m && top < 1.3; j++) {
      var ph = rng.range(0.24, 0.42);
      s(o, rng.range(-0.06, 0.06), top, rng.range(-0.05, 0.03), rng.range(0.48, 0.68), ph, rng.range(0.4, 0.56), rng.pick(['cardboard', 'cardboard', 'paper', 'fabric2', 'fabric']), rng.range(-0.12, 0.12));
      top += ph;
    }
    return o;
  }
  P.define('rollCage', function (opts, rng) {
    return { boxes: rollCage(rng, false), foot: [[0, 0, 0.8, 0.7]], anchors: [] };
  }, { group: 'warehouse' });

  P.define('forklift', function (opts, rng) {
    var o = [], k, loaded = opts.load != null ? !!opts.load : rng.chance(0.55), lift = loaded ? 0.14 : 0;
    s(o, 0, 0.18, -1.12, 1.08, 0.56, 0.36, 'dark');                                       // counterweight
    s(o, 0, 0.18, -0.74, 1.1, 0.66, 0.44, 'safety');                                      // engine hood
    s(o, 0, 0.1, -0.1, 0.96, 0.3, 0.9, 'dark');                                           // floor of the cab
    s(o, 0, 0.4, 0.21, 1.1, 0.5, 0.18, 'safety');                                         // dash cowl
    for (k = -1; k <= 1; k += 2) s(o, k * 0.47, 0.57, 0.0, 0.2, 0.1, 0.44, 'safety');     // fenders
    s(o, 0, 0.4, -0.22, 0.5, 0.07, 0.46, 'black');                                        // seat
    s(o, 0, 0.47, -0.47, 0.5, 0.45, 0.1, 'black');
    s(o, 0, 0.9, 0.17, 0.06, 0.12, 0.06, 'black');                                        // steering column and wheel
    b(o, 0, 1.04, 0.14, 0.3, 0.04, 0.3, 'black', 0, 'cy');
    for (k = -1; k <= 1; k += 2) {                                                        // overhead guard
      s(o, k * 0.48, 0.84, -0.56, 0.06, 1.26, 0.06, 'dark');
      s(o, k * 0.48, 0.9, 0.26, 0.06, 1.2, 0.06, 'dark');
      s(o, k * 0.48, 2.1, -0.15, 0.06, 0.05, 0.88, 'dark');
    }
    for (k = 0; k < 3; k++) s(o, 0, 2.1, -0.56 + k * 0.41, 0.9, 0.05, 0.05, 'dark');
    for (k = -1; k <= 1; k += 2) s(o, k * 0.3, 0.06, 0.37, 0.1, 2.2, 0.1, 'dark');        // mast
    s(o, 0, 2.16, 0.37, 0.7, 0.1, 0.1, 'dark');
    b(o, 0, 1.12, 0.37, 0.08, 1.9, 0.08, 'metal', 0, 'cy');                               // lift cylinder
    s(o, 0, 0.12 + lift, 0.45, 0.96, 0.42, 0.05, 'black');                                // fork carriage
    s(o, 0, 0.98 + lift, 0.45, 0.96, 0.05, 0.05, 'black');                                // load backrest
    for (k = -1; k <= 1; k += 2) s(o, k * 0.26, 0.04 + lift, 0.885, 0.12, 0.05, 0.83, 'dark');    // forks
    b(o, 0, 0.99, -0.8, 0.7, 0.3, 0.3, 'white', 0, 'cx');                                 // gas bottle
    s(o, 0.36, 2.15, -0.5, 0.1, 0.1, 0.1, 'lamp', 0, 'cye');                              // beacon
    axle(o, 0.1, 0.3, 0.22, 0.6);
    axle(o, -1.0, 0.21, 0.18, 0.57, 0);
    if (loaded) {                                                                         // a euro pallet on the forks
      pallet(o, 0, 0.09 + lift, 0.89, true, 1.16, 0.8);
      load(o, rng, 0, 0.22 + lift, 0.89, 0.72, 1.16, 0.8);
    }
    return { boxes: o, foot: [[0, 0, 1.2, 2.6]], anchors: [staff(0, -0.2, 0, 'sit')] };
  }, { group: 'warehouse', variants: [{ load: false }, { load: true }] });

  P.define('palletJack', function () {
    var o = [], k;
    for (k = -1; k <= 1; k += 2) s(o, k * 0.19, 0.05, 0.22, 0.16, 0.07, 1.15, 'hazard');  // forks
    s(o, 0, 0.05, -0.52, 0.54, 0.3, 0.3, 'hazard');                                       // head
    b(o, 0, 0.5, -0.52, 0.14, 0.3, 0.14, 'metal', 0, 'cy');                               // pump
    b(o, 0, 0.09, -0.6, 0.3, 0.18, 0.18, 'rubber', 0, 'cx');                              // steer wheels
    for (k = -1; k <= 1; k += 2) b(o, k * 0.19, 0.04, 0.68, 0.1, 0.08, 0.08, 'rubber', 0, 'cx');
    s(o, 0, 0.6, -0.66, 0.05, 0.62, 0.05, 'black');                                       // tiller
    s(o, 0, 1.17, -0.69, 0.34, 0.08, 0.06, 'black');
    return { boxes: o, foot: [[0, 0, 0.6, 1.6]], anchors: [staff(0, -1.15, 0)] };
  }, { group: 'warehouse' });

  P.define('cartPick', function (opts, rng) {
    var o = [], k, j, lv, ys = [0.15, 0.58, 1.01], TOTE = ['fabric', 'fabric', 'steel', 'cardboard', 'safety'];
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) {
      caster(o, k * 0.24, j * 0.4, 0.06);
      s(o, k * 0.285, 0.12, j * 0.48, 0.03, j < 0 ? 1.02 : 0.92, 0.03, 'steel');
    }
    for (lv = 0; lv < 3; lv++) {
      s(o, 0, ys[lv] - 0.03, 0, 0.6, 0.03, 0.98, 'metal');
      for (j = -1; j <= 1; j += 2) {
        if (lv === 2 && j < 0) { s(o, 0.05, ys[lv], -0.26, 0.3, 0.02, 0.22, 'paper', 0.3); continue; }   // the pick list
        s(o, 0, ys[lv], j * 0.23, 0.5, lv === 2 ? 0.2 : 0.26, 0.42, rng.pick(TOTE));
      }
    }
    s(o, 0, 1.1, -0.5, 0.6, 0.04, 0.04, 'dark');                                          // push handle
    return { boxes: o, foot: [[0, 0, 0.6, 1.0]], anchors: [staff(0, -0.85, 0)] };
  }, { group: 'warehouse' });

  P.define('packTable', function (opts, rng) {
    var o = [], k;
    s(o, 0, 0.86, 0, 2.0, 0.05, 0.9, 'wood');                                             // top at 0.91
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 0.95, 0, 0, 0.06, 0.86, 0.8, 'steel');
      s(o, k * 0.9, 0.91, -0.42, 0.05, 0.87, 0.05, 'steel');                              // posts of the back frame
    }
    s(o, 0, 0.24, 0, 1.84, 0.03, 0.74, 'metal');                                          // lower shelf
    s(o, -0.42, 0.27, 0, 0.9, 0.14, 0.6, 'cardboard');                                    // flat carton stock
    b(o, 0.5, 0.47, 0, 0.5, 0.4, 0.4, 'white', 0, 'cx');                                  // roll of bubble wrap
    s(o, 0, 1.5, -0.33, 1.86, 0.03, 0.26, 'metal');                                       // top shelf
    s(o, -0.62, 1.53, -0.33, 0.4, 0.2, 0.22, kraft(rng));
    s(o, 0.1, 1.53, -0.33, 0.3, 0.14, 0.2, kraft(rng), 0.1);
    b(o, -0.3, 1.33, -0.36, 0.86, 0.2, 0.2, 'cardboard', 0, 'cx');                        // roll of kraft paper
    s(o, 0.6, 1.0, -0.39, 0.44, 0.34, 0.03, 'dark');                                      // screen
    s(o, 0.6, 1.03, -0.372, 0.38, 0.28, 0.012, 'screen', 0, 'e');
    s(o, -0.15, 0.91, 0.02, 0.5, 0.3, 0.4, 'cardboard');                                  // the carton being packed
    s(o, -0.15, 1.21, -0.16, 0.5, 0.18, 0.02, 'cardboard');                               // its open flap
    s(o, -0.7, 0.91, -0.02, 0.4, 0.26, 0.34, kraft(rng), 0.15);                           // a sealed one
    s(o, -0.7, 1.17, -0.02, 0.07, 0.006, 0.345, 'paper', 0.15);
    s(o, 0.36, 0.91, 0.1, 0.36, 0.05, 0.36, 'metal');                                     // scale
    s(o, 0.36, 0.96, 0.1, 0.24, 0.14, 0.2, 'fabric2', -0.2);
    s(o, 0.78, 0.91, 0.1, 0.22, 0.16, 0.26, 'dark');                                      // label printer
    s(o, 0.78, 0.96, 0.25, 0.1, 0.006, 0.08, 'paper');
    s(o, 0.08, 0.91, 0.33, 0.16, 0.07, 0.06, 'hazard');                                   // tape gun
    return { boxes: o, foot: [[0, 0, 2.0, 0.9]], anchors: [staff(0, 0.75, PI)] };
  }, { group: 'warehouse' });

  P.define('stretchWrapper', function (opts, rng) {
    var o = [];
    b(o, 0, 0.025, 0.05, 1.5, 0.05, 1.5, 'dark', 0, 'cy');                                // base
    b(o, 0, 0.09, 0.05, 1.42, 0.08, 1.42, 'steel', 0, 'cy');                              // turntable
    s(o, 0, 0, -0.69, 0.56, 0.3, 0.22, 'dark');                                           // mast
    s(o, 0, 0.3, -0.69, 0.26, 2.0, 0.2, 'paint4');
    s(o, 0, 0.95, -0.54, 0.36, 0.5, 0.12, 'dark');                                        // film carriage
    b(o, 0.25, 1.2, -0.52, 0.14, 0.5, 0.14, 'white', 0, 'cy');                            // film roll
    s(o, -0.27, 1.25, -0.69, 0.26, 0.4, 0.16, 'light');                                   // controls
    b(o, -0.27, 1.5, -0.605, 0.16, 0.1, 0.012, 'screen', 0, 'e');
    pallet(o, 0, 0.13, 0.05, true);
    s(o, 0, 0.26, 0.05, 1.04, 0.62, 0.86, kraft(rng));                                    // two layers of cartons
    s(o, 0, 0.88, 0.05, 1.04, 0.56, 0.86, kraft(rng));
    s(o, 0, 0.27, 0.05, 1.1, 0.92, 0.92, 'glass', 0, 'g');                                // film, wrapped half way up
    return { boxes: o, foot: [[0, 0, 1.6, 1.6]], anchors: [] };
  }, { group: 'warehouse' });

  /* ---------------------------------------------------------------- dock */
  P.define('dockDoor', function () {
    var o = [], k;
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 1.58, 0, 0, 0.24, 2.9, 0.5, 'steel');                                      // frame posts, covering the wall ends
      s(o, k * 1.52, 0.7, -0.31, 0.3, 0.55, 0.12, 'rubber');                              // bumpers, outside
      s(o, k * 1.58, 1.3, -0.33, 0.24, 1.45, 0.16, 'rubber');                             // dock shelter, sides
      s(o, k * 1.43, 2.96, 0.62, 0.05, 0.05, 0.86, 'steel');                              // overhead tracks, inside
      s(o, k * 1.0, 0.02, 1.1, 0.1, 0.044, 1.7, 'safety');                                // edges of the leveler
    }
    s(o, 0, 2.9, 0, 3.4, 0.3, 0.5, 'steel');                                              // header
    s(o, 0, 2.75, -0.33, 3.4, 0.45, 0.16, 'rubber');                                      // shelter head
    for (k = 0; k < 3; k++) s(o, 0, 1.55 + k * 0.455, -0.06, 2.92, 0.445, 0.06, k === 1 ? 'light' : 'white');   // door sections, half open
    b(o, 0, 2.23, -0.06, 1.7, 0.2, 0.07, 'glass');                                        // window slot
    s(o, 0, 1.5, -0.06, 2.92, 0.05, 0.08, 'rubber');                                      // bottom seal
    s(o, 0, 2.99, 0.62, 2.84, 0.05, 0.82, 'white');                                       // sections already rolled in under the roof
    s(o, 0, 0.02, 1.1, 2.1, 0.04, 1.7, 'steel');                                          // leveler plate
    s(o, 0, 0.02, 0.3, 2.1, 0.048, 0.08, 'dark');                                         // its hinge
    s(o, 0, 0.016, -0.5, 2.0, 0.03, 0.46, 'metal');                                       // lip toward the truck
    s(o, 1.76, 2.0, -0.1, 0.12, 0.36, 0.12, 'dark');                                      // signal for the driver
    b(o, 1.76, 2.27, -0.165, 0.07, 0.07, 0.02, 'hazard', 0, 'e');
    b(o, 1.76, 2.12, -0.165, 0.07, 0.07, 0.02, 'medical', 0, 'e');
    return { boxes: o, foot: [[-1.58, 0, 0.24, 0.6], [1.58, 0, 0.24, 0.6]], anchors: [], w: 3.4, d: 0.6 };
  }, { group: 'dock' });

  P.define('sorter', function (opts, rng) {
    var o = [], CX = [-2.625, -0.875, 0.875, 2.625], i, k;
    s(o, 0, 0, -0.72, 6.8, 0.6, 0.56, 'mid');                                             // enclosed frame
    s(o, 0, 0.6, -0.72, 7.0, 0.2, 0.72, 'steel');                                         // belt bed
    s(o, 0, 0.8, -0.7, 6.9, 0.05, 0.6, 'rubber');                                         // belt, top at 0.85
    s(o, 0, 0.8, -1.05, 7.0, 0.24, 0.06, 'steel');                                        // back guard
    for (k = -1; k <= 1; k += 2) s(o, -3.25, 0.8, -0.72 + k * 0.36, 0.06, 0.78, 0.06, 'dark');   // scanner arch at the infeed
    s(o, -3.25, 1.58, -0.72, 0.12, 0.08, 0.8, 'dark');
    s(o, -3.25, 1.54, -0.72, 0.05, 0.04, 0.56, 'screen', 0, 'e');
    for (i = 0; i < 4; i++) {
      s(o, CX[i], 0.85, -0.98, 0.56, 0.14, 0.1, 'safety');                                // pusher
      s(o, CX[i], 0.66, -0.2, 0.72, 0.05, 0.34, 'steel');                                 // chute, two steps down
      s(o, CX[i], 0.5, 0.12, 0.72, 0.05, 0.34, 'steel');
      s(o, CX[i], 0, 0.2, 0.6, 0.5, 0.05, 'steel');                                       // chute leg
      add(o, K.xf(rollCage(rng, true), CX[i], 0.7, 0));
      if (i !== 2) s(o, Math.min(3.1, CX[i] + rng.range(0.5, 1.2)), 0.85, -0.7 + rng.range(-0.08, 0.08), rng.range(0.3, 0.46), rng.range(0.16, 0.3), rng.range(0.26, 0.4), rng.pick(['cardboard', 'cardboard', 'paper', 'fabric2']), rng.range(-0.4, 0.4));
    }
    var foot = [[0, -0.72, 7.0, 0.76]];
    for (i = 0; i < 4; i++) foot.push([CX[i], 0.37, 0.9, 1.46]);
    return { boxes: o, foot: foot, anchors: [staff(-1.75, 0.32, PI), staff(0, 0.32, PI), staff(1.75, 0.32, PI)], w: 7.0, d: 2.2 };
  }, { group: 'dock' });

  /* a barrier: cabinet at the origin, a striped arm reaching len toward +z, and a rest post at its tip. */
  function barrier(len) {
    var o = [], n = Math.max(2, Math.round(len / 0.55)), seg = len / n, i;
    s(o, 0, 0, 0, 0.34, 1.05, 0.34, 'safety');
    s(o, 0, 1.05, 0, 0.38, 0.05, 0.38, 'dark');
    s(o, 0, 1.1, 0, 0.1, 0.09, 0.1, 'lamp', 0, 'cye');
    s(o, 0, 0.86, -0.3, 0.1, 0.14, 0.28, 'dark');                                         // counterweight
    for (i = 0; i < n; i++) s(o, 0, 0.88, 0.17 + seg * (i + 0.5), i % 2 ? 0.068 : 0.07, 0.1, seg, i % 2 ? 'hazard' : 'white');
    s(o, 0, 0, len + 0.1, 0.08, 0.86, 0.08, 'steel');                                     // rest post
    s(o, 0, 0.82, len + 0.1, 0.2, 0.05, 0.08, 'steel');
    return o;
  }
  P.define('gatehouse', function () {
    var o = [], k;
    s(o, 0, 0, 0, 2.4, 0.04, 2.0, 'mid');                                                 // floor
    s(o, 0, 0, -0.95, 2.4, 2.2, 0.1, 'white');                                            // solid back wall
    s(o, 0, 0.04, 0.95, 2.4, 0.96, 0.1, 'white');                                         // front wall under the window
    s(o, 1.15, 0.04, 0, 0.1, 0.96, 1.8, 'white');
    s(o, -1.15, 0.04, -0.35, 0.1, 0.96, 1.1, 'white');
    s(o, -1.15, 0.04, 0.55, 0.06, 2.0, 0.7, 'mid');                                       // door
    s(o, 0, 1.0, 0.95, 2.2, 1.1, 0.04, 'glass', 0, 'g');
    s(o, 1.15, 1.0, 0, 0.04, 1.1, 1.8, 'glass', 0, 'g');
    s(o, -1.15, 1.0, -0.35, 0.04, 1.1, 1.1, 'glass', 0, 'g');
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 1.15, 0, 0.95, 0.12, 2.2, 0.12, 'dark');                                   // front corner posts
      s(o, k * 1.15, 2.1, 0, 0.1, 0.1, 1.8, 'dark');                                      // roof frame, open so the guard shows from above
    }
    s(o, 0, 2.1, 0.95, 2.2, 0.1, 0.1, 'dark');
    s(o, 0, 2.2, 1.07, 2.5, 0.06, 0.46, 'dark');                                          // visor over the window
    s(o, 0, 1.0, 1.04, 0.9, 0.04, 0.2, 'metal');                                          // sill
    s(o, 0, 0.7, 0.62, 1.9, 0.04, 0.5, 'wood');                                           // desk
    s(o, 0.5, 0.74, 0.7, 0.42, 0.3, 0.04, 'dark', 0.25);
    s(o, 0.492, 0.76, 0.672, 0.36, 0.25, 0.012, 'screen', 0.25, 'e');
    s(o, -0.45, 0.74, 0.6, 0.25, 0.012, 0.32, 'paper', -0.15);
    s(o, 0, 0.4, 0, 0.44, 0.06, 0.44, 'fabric');                                          // chair
    s(o, 0, 0.46, -0.22, 0.44, 0.46, 0.05, 'fabric');
    b(o, 0, 0.2, 0, 0.08, 0.4, 0.08, 'dark', 0, 'cy');
    s(o, -0.7, 1.15, -0.88, 0.5, 0.6, 0.06, 'mid');                                       // key cabinet
    add(o, K.xf(barrier(3.2), 1.0, -1.45, HP));                                           // barrier behind the booth, arm along +x
    return { boxes: o, foot: [[0, 0, 2.4, 2.0], [1.0, -1.45, 0.4, 0.4]],
      anchors: [staff(0, 0, 0, 'sit'), visitor(0, 1.55, PI)] };
  }, { group: 'dock' });

  P.define('container', function (opts, rng) {
    var c = /^cont[123]$/.test(opts.color) ? opts.color : rng.pick(['cont1', 'cont2', 'cont3']), o = [], i, k, j;
    s(o, 0, 0, 0, 2.44, 0.14, 6.06, 'dark');                                              // base frame
    s(o, 0, 0.1, 0, 2.36, 2.45, 5.98, c);                                                 // body
    for (i = 0; i < 11; i++) s(o, 0, 0.14, -2.6 + i * 0.52, 2.44, 2.43, 0.26, c);         // corrugation, proud of the sides and the roof
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) s(o, k * 1.14, 2.47, j * 2.95, 0.16, 0.12, 0.16, 'dark');   // corner castings
    b(o, 0, 1.3, 3.0, 0.03, 2.2, 0.03, 'dark');                                           // doors at the front
    for (k = -1; k <= 1; k += 2) for (j = 1; j <= 2; j++) b(o, k * (j * 0.5 - 0.18), 1.3, 3.005, 0.035, 2.3, 0.03, 'metal');
    return { boxes: o, foot: [[0, 0, 2.44, 6.06]], anchors: [], h: 2.59 };
  }, { group: 'dock', variants: [{ color: 'cont1' }, { color: 'cont2' }, { color: 'cont3' }] });

  P.define('bollard', function () {
    var o = [];
    b(o, 0, 0.03, 0, 0.3, 0.06, 0.3, 'dark', 0, 'cy');
    b(o, 0, 0.5, 0, 0.2, 0.9, 0.2, 'safety', 0, 'cy');
    b(o, 0, 0.72, 0, 0.215, 0.12, 0.215, 'black', 0, 'cy');
    b(o, 0, 0.975, 0, 0.16, 0.05, 0.16, 'safety', 0, 'cy');
    return { boxes: o, foot: [[0, 0, 0.3, 0.3]], anchors: [] };
  }, { group: 'dock' });

  P.define('yardCone', function () {
    var o = [];
    s(o, 0, 0, 0, 0.38, 0.04, 0.38, 'hazard');
    b(o, 0, 0.14, 0, 0.26, 0.2, 0.26, 'hazard', 0, 'cy');
    b(o, 0, 0.33, 0, 0.2, 0.18, 0.2, 'white', 0, 'cy');
    b(o, 0, 0.51, 0, 0.14, 0.18, 0.14, 'hazard', 0, 'cy');
    b(o, 0, 0.66, 0, 0.08, 0.12, 0.08, 'hazard', 0, 'cy');
    return { boxes: o, foot: [[0, 0, 0.38, 0.38]], anchors: [] };
  }, { group: 'dock' });

  /* ---------------------------------------------------------------- factory */
  /* a stack light: green, amber and red glowing rings on a short pole, standing on y0 */
  function stackLight(o, x, y0, z) {
    s(o, x, y0, z, 0.03, 0.06, 0.03, 'dark');
    var C = ['medical', 'safety', 'hazard'];
    for (var i = 0; i < 3; i++) b(o, x, y0 + 0.09 + i * 0.065, z, 0.09, 0.06, 0.09, C[i], 0, 'cye');
  }
  /* a control panel face on a +z surface: glowing screen above a dark key field. (x, y) center of the screen, z the surface. */
  function panelFace(o, x, y, z, w) {
    b(o, x, y, z + 0.007, w, w * 0.72, 0.014, 'screen', 0, 'e');
    b(o, x, y - w * 0.62, z + 0.007, w, w * 0.34, 0.014, 'dark');
  }

  P.define('workbench', function (opts, rng) {
    var o = [], k, j;
    s(o, 0, 0.82, 0, 2.0, 0.08, 0.8, 'wood');                                             // heavy top at 0.9
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) s(o, k * 0.92, 0, j * 0.33, 0.08, 0.82, 0.08, 'steel');
    s(o, 0, 0.2, 0, 1.8, 0.04, 0.66, 'steel');                                            // lower shelf
    s(o, 0.6, 0.4, 0.02, 0.62, 0.42, 0.7, 'steel');                                       // drawer unit
    for (j = 0; j < 2; j++) b(o, 0.6, 0.52 + j * 0.2, 0.378, 0.34, 0.03, 0.02, 'dark');
    s(o, -0.45, 0.24, 0, 0.52, 0.22, 0.3, 'hazard');                                      // tool box on the shelf
    s(o, -0.45, 0.46, 0, 0.2, 0.04, 0.04, 'dark');
    s(o, -0.72, 0.9, 0.22, 0.2, 0.07, 0.3, 'dark');                                       // vise on the front corner
    s(o, -0.72, 0.97, 0.13, 0.2, 0.13, 0.07, 'dark');
    s(o, -0.72, 0.97, 0.3, 0.2, 0.13, 0.07, 'dark');
    b(o, -0.72, 1.0, 0.41, 0.04, 0.04, 0.16, 'metal', 0, 'cz');
    s(o, 0, 0.9, -0.37, 2.0, 0.62, 0.04, 'light');                                        // tool board
    s(o, -0.6, 1.08, -0.345, 0.05, 0.26, 0.02, 'woodDark');                               // hammer
    s(o, -0.6, 1.32, -0.345, 0.16, 0.06, 0.03, 'dark');
    s(o, -0.25, 1.05, -0.345, 0.05, 0.34, 0.02, 'metal');                                 // spanner
    s(o, 0.25, 1.12, -0.345, 0.42, 0.13, 0.015, 'metal');                                 // saw
    s(o, 0.72, 1.06, -0.345, 0.07, 0.24, 0.02, 'hazard');                                 // pliers
    s(o, 0.05, 0.9, 0.05, 0.5, 0.05, 0.3, 'metal', rng.range(-0.25, 0.25));               // the job on the bench
    b(o, 0.45, 0.96, -0.12, 0.16, 0.12, 0.16, 'steel', 0, 'cy');
    return { boxes: o, foot: [[0, 0, 2.0, 0.8]], anchors: [staff(0, 0.7, PI)] };
  }, { group: 'factory' });

  P.define('assemblyStation', function () {
    var o = [], k, i, BIN = ['fabric', 'safety', 'fabric', 'hazard', 'fabric'];
    s(o, 0, 0.86, 0.03, 1.8, 0.05, 0.8, 'light');                                         // top at 0.91
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 0.86, 0, 0.03, 0.06, 0.86, 0.7, 'metal');
      s(o, k * 0.86, 0.91, -0.4, 0.06, 1.05, 0.06, 'metal');                              // uprights
    }
    s(o, 0, 0.91, 0.1, 1.5, 0.012, 0.56, 'fabric');                                       // bench mat
    s(o, 0, 1.9, -0.4, 1.8, 0.08, 0.11, 'metal');                                         // overhead beam
    s(o, 0.4, 1.9, -0.17, 0.05, 0.05, 0.38, 'metal');                                     // tool rail
    s(o, 0, 1.86, -0.33, 1.2, 0.04, 0.1, 'lamp', 0, 'e');                                 // task light
    s(o, 0.4, 1.42, 0.0, 0.015, 0.48, 0.015, 'black');                                    // screwdriver on a balancer
    s(o, 0.4, 1.16, 0.0, 0.06, 0.26, 0.06, 'safety');
    s(o, 0, 1.2, -0.3, 1.66, 0.03, 0.24, 'metal');                                        // shelf with parts bins
    for (i = 0; i < 5; i++) s(o, -0.66 + i * 0.33, 1.23, -0.3, 0.28, 0.16, 0.22, BIN[i]);
    s(o, -0.55, 1.5, -0.4, 0.44, 0.3, 0.03, 'dark');                                      // work instructions
    b(o, -0.55, 1.65, -0.38, 0.38, 0.24, 0.012, 'screen', 0, 'e');
    s(o, -0.1, 0.91, 0.08, 0.62, 0.04, 0.44, 'dark');                                     // fixture with a half-built pump
    b(o, -0.2, 1.16, 0.08, 0.22, 0.4, 0.4, 'steel', 0, 'cx');
    b(o, -0.06, 1.16, 0.08, 0.06, 0.3, 0.3, 'metal', 0, 'cx');
    b(o, 0.05, 1.16, 0.08, 0.2, 0.08, 0.08, 'metal', 0, 'cx');
    b(o, -0.2, 1.41, 0.08, 0.14, 0.12, 0.14, 'steel', 0, 'cy');
    b(o, 0.55, 1.07, 0.12, 0.36, 0.3, 0.3, 'brand', 0, 'cx');                             // its motor, waiting
    return { boxes: o, foot: [[0, 0, 1.8, 0.9]], anchors: [staff(0, 0.75, PI)] };
  }, { group: 'factory' });

  P.define('machineCNC', function () {
    var o = [];
    s(o, -0.28, 0, -0.17, 2.04, 0.22, 1.46, 'dark');                                      // base
    s(o, -0.28, 0.22, -0.17, 2.04, 1.68, 1.46, 'white');                                  // enclosure
    s(o, -0.28, 1.68, -0.17, 2.06, 0.14, 1.48, 'paint4');                                 // colored band
    s(o, -0.42, 0.62, 0.565, 1.24, 1.0, 0.03, 'light');                                   // sliding door
    b(o, -0.42, 1.18, 0.585, 0.9, 0.6, 0.02, 'black');                                    // window: dark inside, glass in front
    b(o, -0.42, 1.18, 0.6, 0.94, 0.64, 0.02, 'glass', 0, 'g');
    s(o, 0.1, 0.9, 0.59, 0.04, 0.5, 0.04, 'dark');
    s(o, -0.28, 1.9, -0.17, 1.84, 0.02, 1.26, 'mid');                                     // roof panel
    s(o, -0.5, 1.9, -0.3, 0.8, 0.2, 0.8, 'white');                                        // spindle head housing
    s(o, 0.3, 1.9, -0.6, 0.5, 0.08, 0.2, 'dark');
    s(o, 1.02, 0, -0.4, 0.56, 1.8, 1.0, 'light');                                         // electrical cabinet
    b(o, 1.305, 1.3, -0.4, 0.02, 0.3, 0.6, 'mid');
    s(o, 1.02, 1.8, -0.4, 0.4, 0.015, 0.8, 'mid');
    stackLight(o, 1.1, 1.8, -0.7);
    s(o, 1.0, 1.36, 0.33, 0.08, 0.08, 0.5, 'mid');                                        // arm of the control pendant
    s(o, 1.0, 1.0, 0.62, 0.46, 0.66, 0.12, 'light');
    panelFace(o, 1.0, 1.44, 0.68, 0.36);
    b(o, 1.16, 1.06, 0.69, 0.05, 0.05, 0.02, 'hazard');
    s(o, -1.05, 0, 0.74, 0.44, 0.5, 0.3, 'steel');                                        // chip bin
    s(o, -1.05, 0.5, 0.74, 0.38, 0.04, 0.24, 'metal');
    b(o, -0.28, 0.07, 0.565, 2.0, 0.1, 0.012, 'safety');
    return { boxes: o, foot: [[0, 0, 2.6, 1.8]], anchors: [staff(1.0, 1.25, PI)] };
  }, { group: 'factory' });

  P.define('machinePress', function () {
    var o = [], k;
    s(o, 0, 0, -0.05, 1.8, 0.8, 1.3, 'dark');                                             // bed
    s(o, 0, 0.8, 0, 1.16, 0.1, 0.9, 'metal');                                             // bolster
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 0.72, 0.8, -0.1, 0.36, 1.1, 1.1, 'steel');                                 // columns
      b(o, k * 0.42, 1.4, 0.3, 0.07, 1.0, 0.07, 'metal', 0, 'cy');                        // guide rods
      s(o, k * 0.84, 0.8, 0.52, 0.08, 1.05, 0.08, 'safety');                              // light curtain
    }
    s(o, 0, 1.9, -0.1, 1.8, 0.48, 1.2, 'steel');                                          // crown
    b(o, 0.4, 2.49, -0.3, 0.55, 0.22, 0.22, 'paint4', 0, 'cx');                           // drive motor and flywheel guard
    s(o, -0.45, 2.38, -0.1, 0.5, 0.2, 0.9, 'dark');
    b(o, 0, 2.14, 0.506, 1.0, 0.22, 0.014, 'paint4');
    s(o, 0, 1.38, -0.05, 1.0, 0.52, 0.8, 'dark');                                         // ram
    s(o, 0, 1.26, -0.05, 0.7, 0.12, 0.56, 'metal');                                       // dies and the sheet between them
    s(o, 0, 0.9, -0.05, 0.7, 0.14, 0.56, 'metal');
    s(o, 0.04, 1.04, -0.05, 0.86, 0.02, 0.44, 'light');
    s(o, 0.62, 0, 0.66, 0.34, 0.95, 0.16, 'light');                                       // two-hand control
    s(o, 0.62, 0.95, 0.66, 0.42, 0.06, 0.18, 'dark');
    for (k = -1; k <= 1; k += 2) b(o, 0.62 + k * 0.13, 1.03, 0.66, 0.08, 0.04, 0.08, 'medical', 0, 'cy');
    b(o, 0.62, 1.03, 0.66, 0.06, 0.05, 0.06, 'hazard', 0, 'cy');
    s(o, -0.72, 1.25, 0.47, 0.3, 0.44, 0.06, 'light');                                    // control box on the column
    b(o, -0.72, 1.53, 0.507, 0.22, 0.16, 0.014, 'screen', 0, 'e');
    b(o, 0, 0.66, 0.606, 1.7, 0.12, 0.012, 'safety');
    return { boxes: o, foot: [[0, 0, 1.8, 1.5]], anchors: [staff(0, 1.1, PI)] };
  }, { group: 'factory' });

  P.define('machineMold', function () {
    var o = [], i;
    s(o, 0, 0, 0, 3.6, 0.12, 1.3, 'dark');                                                // plinth and machine bed
    s(o, 0, 0.12, 0, 3.56, 0.68, 1.2, 'light');
    s(o, -0.85, 0.8, 0, 1.8, 1.05, 1.2, 'white');                                         // clamping unit under its guard
    s(o, -0.85, 1.72, 0, 1.82, 0.1, 1.22, 'paint4');
    s(o, -0.85, 1.85, 0, 1.6, 0.02, 1.0, 'mid');                                          // roof panel
    b(o, -0.75, 1.3, 0.605, 1.0, 0.56, 0.02, 'black');
    b(o, -0.75, 1.3, 0.62, 1.04, 0.6, 0.02, 'glass', 0, 'g');
    s(o, -0.2, 1.05, 0.615, 0.04, 0.4, 0.04, 'dark');
    stackLight(o, -1.5, 1.85, -0.4);
    s(o, 1.0, 0.8, 0, 1.5, 0.28, 0.7, 'mid');                                             // injection unit: carriage, barrel, heater bands
    b(o, 0.72, 1.3, 0, 1.1, 0.3, 0.3, 'steel', 0, 'cx');
    for (i = 0; i < 3; i++) b(o, 0.36 + i * 0.26, 1.3, 0, 0.1, 0.36, 0.36, 'hazard', 0, 'cx');
    s(o, 1.5, 1.08, 0, 0.5, 0.5, 0.6, 'paint4');                                          // screw drive
    s(o, 1.08, 1.45, 0, 0.22, 0.2, 0.22, 'metal');                                        // hopper
    s(o, 1.08, 1.65, 0, 0.4, 0.2, 0.4, 'metal');
    s(o, 1.08, 1.85, 0, 0.62, 0.3, 0.62, 'metal');
    s(o, 1.08, 2.13, 0, 0.5, 0.03, 0.5, 'safety');                                        // granulate
    s(o, 0.3, 0.8, 0.52, 0.5, 0.72, 0.14, 'light');                                       // operator panel
    panelFace(o, 0.3, 1.3, 0.59, 0.38);
    return { boxes: o, foot: [[0, 0, 3.6, 1.4]], anchors: [staff(0.3, 1.2, PI)] };
  }, { group: 'factory' });

  P.define('robotArm', function () {
    var o = [], k;
    s(o, 0, 0, 0, 1.4, 0.03, 1.4, 'safety');                                              // keep-out plate
    b(o, 0, 0.2, 0, 0.56, 0.34, 0.56, 'dark', 0, 'cy');                                   // pedestal
    b(o, 0, 0.5, 0, 0.44, 0.26, 0.44, 'hazard', 0, 'cy');                                 // turret
    b(o, 0, 0.76, 0, 0.32, 0.32, 0.36, 'dark', 0, 'cz');                                  // shoulder
    s(o, 0, 0.76, 0, 0.2, 0.8, 0.22, 'hazard');                                           // lower arm, upright
    b(o, 0, 1.56, 0, 0.28, 0.28, 0.32, 'dark', 0, 'cz');                                  // elbow
    s(o, 0.72, 1.48, 0, 1.4, 0.16, 0.18, 'hazard');                                       // upper arm, reaching out along +x
    b(o, 1.5, 1.56, 0, 0.16, 0.22, 0.22, 'dark', 0, 'cx');                                // wrist
    s(o, 1.5, 1.3, 0, 0.1, 0.16, 0.1, 'hazard');                                          // third segment, pointing down
    s(o, 1.5, 1.24, 0, 0.36, 0.06, 0.14, 'dark');                                         // gripper holding a carton
    for (k = -1; k <= 1; k += 2) s(o, 1.5 + k * 0.165, 1.0, 0, 0.03, 0.24, 0.12, 'dark');
    s(o, 1.5, 0.92, 0, 0.3, 0.28, 0.3, 'cardboard');
    s(o, -0.5, 0.03, -0.5, 0.3, 0.62, 0.3, 'light');                                      // controller
    b(o, -0.5, 0.5, -0.343, 0.18, 0.12, 0.014, 'screen', 0, 'e');
    return { boxes: o, foot: [[0, 0, 1.4, 1.4]], anchors: [] };
  }, { group: 'factory' });

  P.define('conveyor', function (opts) {
    var len = num(opts.len, 2, 12, 4), o = [], n = Math.max(2, Math.round(len / 2.4) + 1), step = len > 8 ? 2 : 1, i, k, x;
    s(o, 0, 0.79, 0, len - 0.1, 0.06, 0.62, 'rubber');                                    // belt, top at 0.85
    for (k = -1; k <= 1; k += 2) {
      s(o, 0, 0.7, k * 0.36, len, 0.2, 0.08, 'steel');                                    // side frames
      b(o, k * (len / 2 - 0.1), 0.76, 0, 0.18, 0.18, 0.64, 'metal', 0, 'cz');             // end pulleys
    }
    for (i = 0; i < n; i++) {                                                             // legs
      x = -len / 2 + 0.25 + i * (len - 0.5) / (n - 1);
      for (k = -1; k <= 1; k += 2) s(o, x, 0, k * 0.34, 0.07, 0.7, 0.07, 'steel');
      s(o, x, 0.2, 0, 0.05, 0.05, 0.62, 'steel');
    }
    for (x = -len / 2 + 1; x < len / 2 - 0.2; x += 2) b(o, x, 0.62, 0, 0.1, 0.1, 0.62, 'metal', 0, 'cz');   // return rollers
    for (x = -len / 2 + 0.5; x < len / 2 - 0.2; x += step) s(o, x, 0.85, 0, 0.04, 0.008, 0.6, 'mid');       // cleats on the belt
    s(o, len / 2 - 0.55, 0.36, 0, 0.42, 0.32, 0.3, 'dark');                               // drive
    s(o, len / 2 - 0.28, 0.6, 0.375, 0.46, 0.32, 0.06, 'safety');
    return { boxes: o, foot: [[0, 0, len, 0.8]], anchors: [] };
  }, { group: 'factory', variants: [{ len: 2 }, { len: 4 }, { len: 8 }, { len: 12 }] });

  /* an electric motor lying along x: brand colored body from x0 toward +x, with a dark fan cover. cy: shaft height. */
  function motor(o, x0, cy, z, len, dia) {
    b(o, x0 + len / 2, cy, z, len, dia, dia, 'brand', 0, 'cx');
    b(o, x0 + len + 0.03, cy, z, 0.08, dia + 0.02, dia + 0.02, 'dark', 0, 'cx');
  }
  P.define('testRig', function () {
    var o = [], k;
    s(o, 0, 0, 0, 2.4, 0.1, 1.1, 'dark');                                                 // skid and deck
    s(o, 0, 0.1, 0, 2.3, 0.06, 1.0, 'steel');
    b(o, -0.8, 0.71, -0.15, 0.64, 1.1, 0.64, 'steel', 0, 'cy');                           // water tank
    b(o, -0.8, 1.29, -0.15, 0.5, 0.06, 0.5, 'dark', 0, 'cy');
    s(o, 0.15, 0.16, 0.1, 0.9, 0.2, 0.4, 'mid');                                          // the pump under test
    motor(o, 0.17, 0.56, 0.1, 0.5, 0.36);
    b(o, 0, 0.56, 0.1, 0.22, 0.44, 0.44, 'steel', 0, 'cx');
    b(o, -0.365, 0.56, 0.1, 0.51, 0.14, 0.14, 'metal', 0, 'cx');                          // suction line from the tank
    b(o, 0, 1.06, 0.1, 0.12, 0.6, 0.12, 'metal', 0, 'cy');                                // riser
    b(o, -0.4, 1.4, 0.1, 0.92, 0.12, 0.12, 'metal', 0, 'cx');                             // return line over the tank
    b(o, -0.45, 1.4, 0.1, 0.2, 0.2, 0.2, 'dark', 0, 'cx');                                // flow meter
    b(o, -0.12, 1.4, 0.1, 0.04, 0.2, 0.2, 'dark', 0, 'cx');
    b(o, 0, 1.1, 0.22, 0.22, 0.22, 0.03, 'hazard', 0, 'cz');                              // valve wheels
    s(o, -0.36, 0.63, 0.1, 0.03, 0.1, 0.03, 'dark');
    b(o, -0.36, 0.74, 0.1, 0.2, 0.03, 0.2, 'hazard', 0, 'cy');
    for (k = -1; k <= 1; k += 2) s(o, 0.78 + k * 0.3, 0.16, 0.42, 0.05, 1.5, 0.05, 'steel');   // gauge panel
    s(o, 0.78, 1.0, 0.42, 0.74, 0.62, 0.05, 'light');
    for (k = 0; k < 2; k++) {
      b(o, 0.56 + k * 0.23, 1.46, 0.452, 0.2, 0.2, 0.014, 'dark', 0, 'cz');
      b(o, 0.56 + k * 0.23, 1.46, 0.458, 0.15, 0.15, 0.014, 'paper', 0, 'cz');
    }
    b(o, 1.0, 1.46, 0.452, 0.18, 0.13, 0.014, 'screen', 0, 'e');
    b(o, 0.78, 1.14, 0.452, 0.56, 0.07, 0.014, 'dark');
    return { boxes: o, foot: [[0, 0, 2.4, 1.2]], anchors: [staff(0.5, 1.1, PI)] };
  }, { group: 'factory' });

  P.define('pumpUnit', function () {
    var o = [], k;
    s(o, 0, 0.06, 0, 1.1, 0.06, 0.5, 'dark');                                             // skid
    for (k = -1; k <= 1; k += 2) s(o, 0, 0, k * 0.19, 1.1, 0.06, 0.1, 'dark');
    s(o, 0.22, 0.12, 0, 0.4, 0.06, 0.3, 'mid');
    motor(o, -0.03, 0.35, 0, 0.5, 0.36);
    s(o, 0.2, 0.52, 0, 0.16, 0.08, 0.14, 'mid');                                          // terminal box
    s(o, -0.11, 0.24, 0, 0.14, 0.2, 0.22, 'safety');                                      // coupling guard
    s(o, -0.3, 0.12, 0, 0.18, 0.1, 0.3, 'mid');
    b(o, -0.3, 0.36, 0, 0.2, 0.44, 0.44, 'steel', 0, 'cx');                               // pump casing
    b(o, -0.3, 0.63, 0, 0.14, 0.14, 0.14, 'steel', 0, 'cy');                              // discharge, up
    b(o, -0.3, 0.71, 0, 0.22, 0.03, 0.22, 'metal', 0, 'cy');
    b(o, -0.46, 0.36, 0, 0.12, 0.16, 0.16, 'steel', 0, 'cx');                             // suction, on the end
    b(o, -0.535, 0.36, 0, 0.03, 0.24, 0.24, 'metal', 0, 'cx');
    return { boxes: o, foot: [[0, 0, 1.1, 0.5]], anchors: [] };
  }, { group: 'factory' });

  P.define('palletStack', function (opts, rng) {
    var levels = num(opts.levels, 1, 3, 2), o = [], y = 0.14, lv, k;
    pallet(o, 0, 0, 0);
    for (lv = 0; lv < levels; lv++) {
      var h = rng.range(0.3, 0.38), half = lv === levels - 1 && lv > 0 && rng.chance(0.5);   // the top layer may be half full
      for (k = -1; k <= (half ? -1 : 1); k += 2) {
        if (lv % 2 === 0) s(o, k * 0.272, y, 0, 0.535, h, 0.88, kraft(rng));
        else s(o, 0, y, k * 0.222, 1.08, h, 0.435, kraft(rng));
      }
      y += h;
    }
    return { boxes: o, foot: [[0, 0, 1.2, 1.0]], anchors: [] };
  }, { group: 'factory', variants: [{ levels: 1 }, { levels: 2 }, { levels: 3 }] });

  P.define('toolChest', function () {
    var o = [], k, j;
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) caster(o, k * 0.38, j * 0.19, 0.05);
    s(o, 0, 0.1, 0, 0.9, 0.8, 0.5, 'hazard');                                             // roll cabinet
    for (j = 0; j < 4; j++) b(o, 0, 0.26 + j * 0.18, 0.256, 0.7, 0.03, 0.02, 'metal');    // drawer pulls
    s(o, 0, 0.9, 0, 0.92, 0.03, 0.52, 'dark');
    s(o, 0, 0.93, -0.04, 0.7, 0.36, 0.4, 'hazard');                                       // top chest
    for (j = 0; j < 2; j++) b(o, 0, 1.04 + j * 0.14, 0.166, 0.5, 0.025, 0.02, 'metal');
    s(o, 0, 1.29, -0.04, 0.72, 0.03, 0.42, 'dark');
    b(o, 0.47, 0.75, 0, 0.03, 0.04, 0.3, 'metal');                                        // push handle
    return { boxes: o, foot: [[0, 0, 0.9, 0.5]], anchors: [] };
  }, { group: 'factory' });

  P.define('controlCabinet', function () {
    var o = [], i, C = ['medical', 'safety', 'hazard'];
    s(o, 0, 0, 0, 0.8, 0.1, 0.45, 'dark');
    s(o, 0, 0.1, 0, 0.8, 1.6, 0.45, 'light');
    b(o, 0, 0.9, 0.228, 0.02, 1.5, 0.01, 'mid');                                          // door seam
    b(o, -0.2, 1.4, 0.231, 0.26, 0.18, 0.014, 'screen', 0, 'e');
    for (i = 0; i < 3; i++) b(o, 0.12 + i * 0.1, 1.45, 0.232, 0.05, 0.05, 0.016, C[i], 0, 'e');
    b(o, 0.22, 1.1, 0.238, 0.13, 0.13, 0.03, 'hazard');                                   // main switch
    b(o, 0.22, 1.1, 0.26, 0.03, 0.1, 0.02, 'black');
    b(o, -0.05, 0.9, 0.236, 0.03, 0.18, 0.024, 'dark');
    b(o, -0.2, 0.3, 0.229, 0.3, 0.1, 0.012, 'mid');                                       // vents
    b(o, 0.2, 0.3, 0.229, 0.3, 0.1, 0.012, 'mid');
    stackLight(o, 0.25, 1.7, 0);
    return { boxes: o, foot: [[0, 0, 0.8, 0.45]], anchors: [] };
  }, { group: 'factory' });

  P.define('safetyFence', function (opts) {
    var len = Math.max(1, Math.min(12, +opts.len || 2)), n = Math.max(1, Math.round(len / 2)), o = [], i, x;
    for (i = 0; i <= n; i++) {
      x = (-len / 2 + 0.03) + i * (len - 0.06) / n;
      s(o, x, 0, 0, 0.06, 1.3, 0.06, 'safety');
      s(o, x, 0, 0, 0.16, 0.02, 0.16, 'dark');
    }
    s(o, 0, 1.2, 0, len - 0.06, 0.05, 0.04, 'safety');
    s(o, 0, 0.14, 0, len - 0.06, 0.05, 0.04, 'safety');
    s(o, 0, 0.19, 0, len - 0.12, 1.01, 0.012, 'glass', 0, 'g');                           // mesh infill
    return { boxes: o, foot: [[0, 0, len, 0.12]], anchors: [] };
  }, { group: 'factory', variants: [{ len: 2 }, { len: 4 }] });

  P.define('drum', function (opts, rng) {
    var o = [], c = rng.pick(['paint4', 'paint4', 'cont2', 'hazard']);
    b(o, 0, 0.45, 0, 0.57, 0.88, 0.57, c, 0, 'cy');
    b(o, 0, 0.31, 0, 0.6, 0.04, 0.6, c, 0, 'cy');                                         // rolling hoops
    b(o, 0, 0.6, 0, 0.6, 0.04, 0.6, c, 0, 'cy');
    b(o, 0, 0.895, 0, 0.6, 0.03, 0.6, 'dark', 0, 'cy');                                   // rim, lid and bung
    b(o, 0, 0.915, 0, 0.5, 0.012, 0.5, c, 0, 'cy');
    b(o, 0.14, 0.93, 0.08, 0.08, 0.03, 0.08, 'metal', 0, 'cy');
    return { boxes: o, foot: [[0, 0, 0.6, 0.6]], anchors: [] };
  }, { group: 'factory' });

  /* ---------------------------------------------------------------- garage */
  P.define('carLift', function (opts, rng) {
    var o = [], up = opts.car !== false, yA = up ? 1.55 : 0.08, k, j;
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 1.52, 0, 0, 0.28, 3.1, 0.36, 'paint4');                                    // posts
      s(o, k * 1.5, 0, 0, 0.5, 0.03, 0.7, 'dark');
      s(o, k * 1.34, Math.max(0.03, yA - 0.16), 0, 0.14, 0.42, 0.44, 'dark');             // carriages
      for (j = -1; j <= 1; j += 2) {                                                      // swing arms and pads
        s(o, k * 0.95, yA, j * 0.425, 0.1, 0.07, 1.1, 'dark', Math.atan2(-k * 0.7, j * 0.85));
        b(o, k * 0.6, yA + 0.095, j * 0.85, 0.16, 0.05, 0.16, 'rubber', 0, 'cy');
      }
    }
    s(o, 0, 3.1, 0, 3.32, 0.14, 0.2, 'paint4');                                           // top beam
    s(o, 1.52, 1.0, 0.26, 0.24, 0.5, 0.16, 'dark');                                       // power unit
    b(o, 1.52, 0.84, 0.3, 0.16, 0.32, 0.16, 'metal', 0, 'cy');
    s(o, 1.52, 1.55, 0.2, 0.12, 0.14, 0.06, 'safety');
    if (up) {
      add(o, K.xf(carBoxes(rng.pick(['hatch', 'sedan', 'hatch']), opts.paint || rng.pick(PAINTS)), 0, 0, 0, 1.5));
      s(o, 0.15, 0, 0.7, 0.5, 0.12, 0.4, 'dark');                                         // drain pan under the engine
    }
    return { boxes: o, foot: [[0, 0, 3.4, 4.8]], anchors: [staff(2.0, 0.5, -HP)], w: 3.4, d: 4.8 };
  }, { group: 'garage', variants: [{ car: true }, { car: false }] });

  P.define('tireRack', function (opts, rng) {
    var o = [], k, j, lv, i, y0;
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) s(o, k * 0.87, 0, j * 0.21, 0.05, 2.0, 0.05, 'steel');
    for (lv = 0; lv < 3; lv++) {
      y0 = 0.22 + lv * 0.62;
      for (j = -1; j <= 1; j += 2) s(o, 0, y0 - 0.04, j * 0.17, 1.74, 0.04, 0.04, 'steel');
      for (i = 0; i < 5; i++) if (!rng.chance(0.12)) b(o, -0.66 + i * 0.33, y0 + 0.28, 0, 0.27, 0.56, 0.56, 'rubber', 0, 'cx');   // tires standing side by side
    }
    return { boxes: o, foot: [[0, 0, 1.8, 0.5]], anchors: [] };
  }, { group: 'garage' });

  P.define('tireStack', function (opts, rng) {
    var o = [], n = rng.int(3, 5), i, x = 0, z = 0;
    for (i = 0; i < n; i++) {
      x = rng.range(-0.025, 0.025); z = rng.range(-0.025, 0.025);
      b(o, x, 0.1 + i * 0.2, z, 0.62, 0.2, 0.62, 'rubber', rng.range(0, 0.7), 'cy');
    }
    b(o, x, n * 0.2 + 0.003, z, 0.34, 0.008, 0.34, 'black', 0, 'cy');                     // the hole of the top tire
    return { boxes: o, foot: [[0, 0, 0.66, 0.66]], anchors: [] };
  }, { group: 'garage' });

  P.define('diagnosticCart', function () {
    var o = [], k, j;
    for (k = -1; k <= 1; k += 2) for (j = -1; j <= 1; j += 2) caster(o, k * 0.29, j * 0.19, 0.05);
    s(o, 0, 0.1, 0, 0.7, 0.75, 0.5, 'light');
    b(o, 0, 0.3, 0.253, 0.7, 0.08, 0.012, 'hazard');
    b(o, 0, 0.58, 0.253, 0.6, 0.02, 0.012, 'mid');
    b(o, 0, 0.7, 0.26, 0.3, 0.03, 0.02, 'dark');
    s(o, 0, 0.85, 0, 0.74, 0.03, 0.54, 'dark');                                           // top
    s(o, 0, 0.88, -0.18, 0.05, 0.3, 0.05, 'dark');                                        // screen on a post
    s(o, 0, 1.12, -0.17, 0.5, 0.36, 0.04, 'dark');
    b(o, 0, 1.3, -0.146, 0.44, 0.3, 0.012, 'screen', 0, 'e');
    s(o, -0.06, 0.88, 0.1, 0.4, 0.02, 0.14, 'mid');                                       // keyboard
    s(o, 0.27, 0.88, 0.1, 0.1, 0.05, 0.18, 'hazard');                                     // scan tool
    return { boxes: o, foot: [[0, 0, 0.7, 0.5]], anchors: [staff(0, 0.65, PI)] };
  }, { group: 'garage' });

  P.define('washArch', function () {
    var o = [], k;
    for (k = -1; k <= 1; k += 2) {
      s(o, k * 1.88, 0, 0, 0.44, 2.7, 1.6, 'light');                                      // towers
      s(o, k * 1.88, 2.3, 0, 0.46, 0.25, 1.62, 'brand');
      s(o, 0, 2.7, k * 0.65, 4.2, 0.3, 0.3, 'light');                                     // two beams; the gap shows the brushes from above
      b(o, k * 1.25, 1.3, 0.25, 0.62, 2.2, 0.62, 'paint4', 0, 'cy');                      // side brushes
      b(o, k * 1.25, 2.55, 0.25, 0.1, 0.3, 0.1, 'dark', 0, 'cy');
      s(o, k * 1.02, 0, 0, 0.06, 0.1, 2.0, 'safety');                                     // wheel guides
    }
    b(o, 0, 2.05, -0.3, 2.3, 0.56, 0.56, 'paint4', 0, 'cx');                              // roof brush
    s(o, 1.88, 1.9, 0.82, 0.16, 0.36, 0.05, 'dark');                                      // go / stop signal at the entry
    b(o, 1.88, 2.17, 0.85, 0.08, 0.08, 0.014, 'hazard', 0, 'e');
    b(o, 1.88, 2.01, 0.85, 0.08, 0.08, 0.014, 'medical', 0, 'e');
    s(o, 2.12, 1.0, 0, 0.05, 0.6, 0.4, 'dark');                                           // operator panel
    b(o, 2.15, 1.42, 0, 0.014, 0.2, 0.3, 'screen', 0, 'e');
    return { boxes: o, foot: [[-1.88, 0, 0.44, 2.0], [1.88, 0, 0.44, 2.0]], anchors: [staff(2.6, 0, -HP)], w: 4.2, d: 2.0 };
  }, { group: 'garage' });

  P.define('fuelPump', function () {
    var o = [], k, z;
    s(o, 0, 0, 0, 0.9, 0.14, 2.2, 'concrete');                                            // island
    for (k = -1; k <= 1; k += 2) {
      z = k * 0.5;
      s(o, 0, 0, k * 1.03, 0.9, 0.16, 0.14, 'safety');
      b(o, 0, 0.5, k * 0.98, 0.14, 0.72, 0.14, 'safety', 0, 'cy');                        // guard posts
      s(o, 0, 0.14, z, 0.52, 1.25, 0.4, 'white');                                         // dispenser
      s(o, 0, 1.39, z, 0.56, 0.16, 0.44, 'brand');
      s(o, 0, 1.02, z, 0.54, 0.24, 0.3, 'screen', 0, 'e');                                // display, both faces
      s(o, 0, 0.5, z, 0.58, 0.32, 0.12, 'black');                                         // nozzles, both faces
    }
    s(o, 0, 0.14, 0, 0.1, 2.5, 0.1, 'steel');                                             // price pole
    s(o, 0, 2.15, 0, 0.14, 0.55, 0.8, 'brand');
    b(o, 0, 2.3, 0, 0.16, 0.14, 0.6, 'screen', 0, 'e');
    return { boxes: o, foot: [[0, 0, 0.9, 2.2]], anchors: [visitor(-0.95, 0.5, HP), visitor(0.95, -0.5, -HP)] };
  }, { group: 'garage' });

  P.define('vacuumStation', function () {
    var o = [];
    s(o, 0, 0, 0, 0.9, 0.06, 0.7, 'concrete');
    b(o, -0.15, 0.71, 0, 0.5, 1.3, 0.5, 'steel', 0, 'cy');                                // canister
    b(o, -0.15, 0.95, 0, 0.52, 0.14, 0.52, 'brand', 0, 'cy');
    b(o, -0.15, 1.42, 0, 0.42, 0.12, 0.42, 'dark', 0, 'cy');
    s(o, -0.15, 1.02, 0.25, 0.2, 0.26, 0.06, 'dark');                                     // coin box
    b(o, -0.15, 1.2, 0.283, 0.12, 0.07, 0.012, 'screen', 0, 'e');
    s(o, 0.32, 0.06, 0, 0.07, 2.3, 0.07, 'steel');                                        // boom that carries the hose
    s(o, 0.32, 2.3, 0.4, 0.06, 0.06, 0.88, 'steel');
    s(o, 0.32, 1.12, 0.8, 0.05, 1.18, 0.05, 'black');
    s(o, 0.32, 0.96, 0.8, 0.08, 0.16, 0.14, 'dark');
    return { boxes: o, foot: [[0, 0, 0.9, 0.7]], anchors: [] };
  }, { group: 'garage' });

  /* the post stands at the origin and the 3.2 m arm reaches toward +z */
  P.define('barrierGate', function () {
    return { boxes: barrier(3.2), foot: [[0, 0, 0.4, 0.4], [0, 3.3, 0.15, 0.15]], anchors: [] };
  }, { group: 'garage' });
})(typeof window !== 'undefined' ? window : globalThis);
