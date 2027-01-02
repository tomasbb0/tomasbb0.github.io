/* Cutaway: the camera and everything the player does with mouse, touch and keys on the canvas.
   Ways of looking: orbit (floor plan and all floors), top-down (satellite), walk (third or first person,
   on foot or flying) and a fixed desk shot used while shadowing someone.
   The rig is a target point plus yaw, pitch and distance; the current values chase goal values. */
(function () {
  'use strict';
  var OS = window.OS, PI = Math.PI;
  var C = (OS.Cam = {});

  var s = { tx: 0, ty: 0, tz: 0, yaw: 0.5, pitch: 0.5, dist: 80 };   // where the camera is
  var g = { tx: 0, ty: 0, tz: 0, yaw: 0.5, pitch: 0.5, dist: 80 };   // where it is going
  var lim = { dmin: 5, dmax: 400, pmin: 0.3, pmax: 1.54 };
  var kind = 'orbit';                  // orbit | top | walk | cine
  var canvas = null, keys = {}, pointers = {}, npointers = 0, gesture = null;
  var joy = { x: 0, y: 0, el: null, knob: null, id: null }, useBtn = null, pad = null, btn = { up: false, down: false };
  var inset = { top: 0, right: 0, bottom: 0, left: 0 }, insetNow = { x: 0, y: 0 };
  var auto = null;                     // path the player follows after a tap: { pts, i }
  var prompt = null, lastDept = null;
  var climb = null, stairLatch = false, liftIn = false;   // a flight of stairs being walked; no second flight until the stairs are left; standing in the lift
  var mv = { fly: false, vy: 0, grounded: true, sprint: false, fall: false, lastSpace: -9999, lastFwd: -9999 };
  var fp = true;                       // first person: how walking starts, until the visitor chooses otherwise (kept in the store key 'firstperson')
  var startYaw = PI;                   // where the eyes look when walking starts (js/core/sight.js)
  var follow = { id: null, obj: null, swing: true, t: 0, key: null };     // who the player's avatar walks behind: a person (id), or any live thing { tile, x, z, ry, moving } (obj)
  var lookAt = -1e9;                   // when the view was last turned by hand
  var cine = null;                     // saved rig while a desk shot is on: { kind, lim, g, fp }
  var fovNow = 35, distNow = 80;
  /* Mouse look in walk view: the view turns toward where the cursor is, with no button held. x and y are the
     cursor's offset from the middle of the free part of the screen (-1..1); vx and vy the turn speed it gives. */
  var look = { on: true, active: false, x: 0, y: 0, vx: 0, vy: 0 };
  var lastTap = { t: -9999, x: 0, y: 0 };   // the last plain click, to recognise double-click-and-drag
  var drop = null;                     // on the way down out of the view, after a click on Walk (C.dropIn)
  var EYE = 1.6, BODY = 1.78, SLAB = 0.3, WALL = 1.25, GROUND = -0.3;
  C.idle = false;
  C.onClick = null; C.onHover = null; C.onAim = null; C.onUse = null; C.onFloor = null; C.onStairFloor = null; C.onMove = null; C.onPress = null;
  C.state = s; C.goal = g;

  function R() { return OS.Render; }
  function fov() { return R().camera.fov * PI / 180; }
  function freeSize() { var z = R().size(); return { w: Math.max(120, z.w - inset.left - inset.right), h: Math.max(120, z.h - inset.top - inset.bottom) }; }

  /* distance at which a box of the given half extents fits the free part of the screen */
  C.fitDist = function (hw, hh, hd, pitch, yaw) {
    var f = freeSize(), tv = Math.tan(35 * PI / 360), th = tv * f.w / f.h * (f.h / R().size().h), tvv = tv * (f.h / R().size().h);
    var sp = Math.sin(pitch), cp = Math.cos(pitch), y = yaw == null ? g.yaw : yaw, cy = Math.abs(Math.cos(y)), sy = Math.abs(Math.sin(y));
    var across = hw * cy + hd * sy, deep = hw * sy + hd * cy;   // half extents across the screen and into it
    var vExt = deep * sp + hh * cp;
    return Math.max(vExt / tvv, across / th) * 1.07 + deep * cp * 0.55;
  };

  C.set = function (o, instant) {
    for (var k in o) if (k in g) g[k] = o[k];
    g.dist = OS.clamp(g.dist, lim.dmin, lim.dmax); g.pitch = OS.clamp(g.pitch, lim.pmin, lim.pmax);
    if (instant) { for (var q in g) s[q] = g[q]; }
  };
  C.kind = function () { return kind; };

  /* the same direction, written so that the view turns the short way round */
  function nearYaw(y) { while (y - s.yaw > PI) y -= 2 * PI; while (y - s.yaw < -PI) y += 2 * PI; return y; }

  /* the standard view of each mode */
  C.preset = function (mode, instant) {
    var L = OS.layout; if (!L) return;
    var W = L.W, D = L.D;
    auto = null; cine = null; letGo();
    if (mode === 'map') {
      kind = 'top'; lim = { dmin: 14, dmax: 2000, pmin: 0.3, pmax: 1.555 };       // the same angle as the floor plan; it turns and tilts, down to flat from above
      var d = C.fitDist(L.mapSize.w / 2, 0, L.mapSize.d / 2, 0.92, 0);
      lim.dmax = 1e6;                                               // as high as the visitor likes
      C.set({ tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0.92, dist: d }, instant);
    } else if (mode === 'stack') {
      kind = 'orbit'; var H = (L.floors.length - 1) * L.floorH * R().gap();
      var ds = C.fitDist(W / 2, H / 2 + 3, D / 2, 0.5, 0.62);
      lim = { dmin: 8, dmax: ds * 2.2, pmin: 0.16, pmax: 1.5 };
      C.set({ tx: 0, ty: H / 2 - 2, tz: 0, yaw: 0.62, pitch: 0.5, dist: ds * 1.06 }, instant);
    } else if (mode === 'walk') {
      kind = 'walk'; walkLimits();
      C.set(fp ? { yaw: nearYaw(startYaw), pitch: 0.05, dist: 0.05 } : { yaw: PI, pitch: 0.52, dist: 9.5 }, instant);
    } else {
      kind = 'orbit';
      var df = C.fitDist(W / 2 + 1, 1, D / 2 + 1, 0.92, 0);
      lim = { dmin: 5, dmax: df * 2.4, pmin: 0.2, pmax: 1.5 };
      C.set({ tx: 0, ty: 0, tz: 0.5, yaw: 0, pitch: 0.92, dist: df }, instant);
    }
  };
  function walkLimits() { lim = fp ? { dmin: 0.05, dmax: 0.05, pmin: -1.35, pmax: 1.35 } : { dmin: 2.6, dmax: 1e5, pmin: 0.06, pmax: 1.45 }; }
  /* move the view to a point, zooming in if it is far away */
  C.focus = function (x, y, z, maxDist) {
    if (kind === 'walk' || kind === 'cine') return;
    g.tx = x; g.ty = kind === 'top' ? 0 : y; g.tz = z;
    if (maxDist && g.dist > maxDist) g.dist = Math.max(lim.dmin, maxDist);
  };
  C.command = function (cmd) {
    if (kind === 'cine') return;
    if (cmd === 'zoomIn') g.dist = OS.clamp(g.dist * 0.72, lim.dmin, lim.dmax);
    else if (cmd === 'zoomOut') g.dist = OS.clamp(g.dist * 1.38, lim.dmin, lim.dmax);
    else if (cmd === 'rotateLeft') g.yaw -= PI / 4;
    else if (cmd === 'rotateRight') g.yaw += PI / 4;
    else if (cmd === 'fit') C.preset(OS.state.mode);
    else if (cmd === 'tilt') { if (kind === 'top') g.pitch = g.pitch > 1.3 ? 0.92 : 1.555; }      // satellite: flat from above, and back to 3D
    else if (cmd === 'view') C.setFirstPerson(!fp);
    else if (cmd === 'fly') toggleFly();
    else if (cmd === 'look') C.setMouseLook(!C.walkState().mouseLook);
    else if (cmd === 'lock') { if (locked) unlock(); else C.lockPointer('esc'); }
    else if (cmd === 'capture') C.capture();
  };
  C.setInsets = function (i) { if (i) inset = i; };
  C.insets = function () { return inset; };   // read by tests

  /* first person on or off (walk view only) */
  C.setFirstPerson = function (on, keep) {
    fp = !!on; if (keep !== false) OS.store.set('firstperson', fp);
    if (kind === 'walk') { walkLimits(); if (fp) { g.pitch = OS.clamp(g.pitch * 0.3, lim.pmin, lim.pmax); g.dist = 0.05; } else { g.dist = 9.5; g.pitch = Math.max(0.42, g.pitch); } }
    OS.bus.emit('walk:state', C.walkState());
  };
  C.walkState = function () { return { flying: mv.fly, grounded: mv.grounded, sprint: mv.sprint, firstPerson: fp, following: follow.id, led: !!follow.obj, mouseLook: /\bis-(shadowing|buddy)\b/.test(document.body.className) ? locked : look.on && lockFails < 3, locked: locked }; };      // mouseLook is what the menu shows: not on where the browser keeps the cursor
  /* Lock mouse, one switch, on from the start and remembered. On: the mouse is captured when walking starts, on a walk key and on
     a click on the scene, and then turns the view; Esc lends the cursor until the next step. Off: the cursor stays free, dragging
     turns the view. */
  C.setMouseLook = function (on) {
    if (on) lockFails = 0;
    if (/\bis-(shadowing|buddy)\b/.test(document.body.className)) { if (on) C.lockPointer('hand'); else unlock(); return; }      // in a talk the cursor is free; here it is locked for the moment only, and how walking starts stays as it was
    look.on = !!on; lookOff();
    OS.store.set('lockmouse', look.on);
    if (kind === 'walk' && !OS.isTouch()) { if (look.on) C.lockPointer('hand'); else unlock(); }
    OS.bus.emit('walk:state', C.walkState());
  };
  C.mouseLook = function () { return look.on; };
  /* kept for js/main.js: with direct look nothing drifts, so there is nothing to hold */
  C.lookHold = function () {};
  /* the view no longer steers by where the cursor is, so the cursor stays the plain one (kept for js/main.js) */
  C.hoverCursor = function () { return ''; };

  /* ------------------------------------------------------------------ per frame */
  C.apply = function (cam, dt) {
    var Rr = R(), k = 1 - Math.exp(-(kind === 'walk' ? 10 : kind === 'cine' ? 4.5 : 6.5) * dt);
    if (C.idle && kind === 'orbit' && !npointers && !OS.reducedMotion()) g.yaw += dt * 0.07;
    var pl = OS.Sim.player;
    if (kind === 'walk') {
      var t = Rr.tile(pl.tile);
      if (t) { g.tx = t.x + pl.x; g.ty = t.y + (pl.y || 0) + (fp ? EYE : 1.45); g.tz = t.z + pl.z; }
    } else if (kind === 'cine' && cine && cine.who != null) watch(dt);
    s.tx += (g.tx - s.tx) * k; s.ty += (g.ty - s.ty) * k; s.tz += (g.tz - s.tz) * k;
    s.yaw += (g.yaw - s.yaw) * k; s.pitch += (g.pitch - s.pitch) * k; s.dist += (g.dist - s.dist) * k;
    var cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), sy = Math.sin(s.yaw), cy = Math.cos(s.yaw);
    var wantFov = kind === 'walk' ? (fp ? 70 : mv.fly ? 46 : 40) : kind === 'cine' ? 34 : 35;
    fovNow += (wantFov - fovNow) * (1 - Math.exp(-5 * dt));
    if (Math.abs(cam.fov - fovNow) > 0.02) cam.fov = fovNow;
    if (kind === 'walk' && fp) {
      cam.position.set(s.tx, s.ty, s.tz); cam.up.set(0, 1, 0);
      cam.lookAt(s.tx - sy * cp, s.ty - sp, s.tz - cy * cp);
    } else {
      // walking inside the stacked building: keep the camera under the slab above the player
      var dist = s.dist, lid = 1e9;
      var cs = kind === 'walk' && climb && climb.path.spread && sp > 0.02 ? climb.path : null;
      if (cs) {
        // on a staircase: under the landing or the floor above the walker's head. A flight that rises towards the view would hide the
        // walker from below, so there the view goes over its upper end and stays under the next one
        var ry = OS.Building.flights(cs.H).rise, on = -1, q;
        for (q = 1; q < cs.pts.length; q++) if (cs.pts[q].st && (on < 0 || climb.s > (cs.len[q - 3] + cs.len[q - 2]) / 2)) on++;      // from the middle of the landing on: beside it the flight that rises towards the view stands before the walker
        lid = Rr.tile(cs.lower).y + ry * (on + ((on % 2 === 1) === (cy >= 0) ? 3 : 2)) - 0.4;
        if (s.ty + dist * sp > lid) dist = Math.min(dist, Math.max(3.4, (lid - s.ty) / sp));
      } else if (kind === 'walk' && !drop && (Rr.walkAll || Rr.guests()) && sp > 0.02) {
        var tl = Rr.tiles();
        for (var i = 0; i < tl.length; i++) {
          var ft = tl[i]; if (ft.plan.type !== 'floor' || !ft.shown) continue;
          var bottom = ft.y - SLAB - 0.4;
          if (ft.y - SLAB > s.ty + 0.15 && over(ft, s.tx, s.tz) && s.ty + dist * sp > bottom) dist = Math.min(dist, Math.max(1.3, (bottom - s.ty) / sp));
        }
      }
      if (!cs && kind === 'walk' && Rr.ceilOn() && sp > 0.02) {                // behind outer walls there is a ceiling: the view from behind stays under it
        var ut = Rr.tile(pl.tile), under = ut && ut.plan.type === 'floor' ? ut.y + clearH() - 0.25 : 0;
        if (under && s.ty > ut.y && s.ty < under + 0.2 && over(ut, s.tx, s.tz) && s.ty + dist * sp > under) { dist = Math.min(dist, Math.max(2.2, (under - s.ty) / sp)); lid = Math.min(lid, under); }      // close under it the view flattens instead of going through
      }
      if (kind === 'walk') {                                            // and inside the outer walls, as long as there is some room behind the player
        var cutTo = drop || !Rr.ceilOn() ? 0 : Math.max(0, dist - Math.max(2.2, wallRoom(sy * cp, cy * cp)));
        wallCut += OS.clamp(cutTo - wallCut, -14 * dt, 30 * dt); dist -= wallCut;
      }
      distNow += (dist - distNow) * (dist < distNow ? 1 : k);
      cam.position.set(s.tx + distNow * sy * cp, Math.min(lid, s.ty + distNow * sp), s.tz + distNow * cy * cp);
      cam.up.set(-sy * sp, cp, -cy * sp);
      cam.lookAt(s.tx, s.ty, s.tz);
    }
    pl.hide = (kind === 'walk' && fp) || kind === 'cine';
    // keep the subject in the part of the screen the HUD leaves free
    var z = Rr.size(), ox = (inset.right - inset.left) / 2, oy = (inset.bottom - inset.top) / 2;
    insetNow.x += (ox - insetNow.x) * k; insetNow.y += (oy - insetNow.y) * k;
    if (Math.abs(insetNow.x) > 0.5 || Math.abs(insetNow.y) > 0.5) cam.setViewOffset(z.w, z.h, insetNow.x, insetNow.y, z.w, z.h);
    else if (cam.view && cam.view.enabled) cam.clearViewOffset();
    // high up, the near edge of the view moves away with the height (nothing is near up there), so that flat things on the ground do not flicker
    var up = Math.max(0, cam.position.y - roofY() - 60);
    cam.near = Math.max(kind === 'walk' && fp ? 0.12 : Math.max(0.3, s.dist * 0.02), up * 0.05); cam.far = Math.max(1200, s.dist * 6, cam.position.y * 6 + 1200);
    cam.updateProjectionMatrix();
  };

  /* meters per pixel at the target */
  function mpp() { return 2 * s.dist * Math.tan(fov() / 2) / R().size().h; }
  function pan(dx, dy) {
    var m = mpp(), sy = Math.sin(s.yaw), cy = Math.cos(s.yaw), f = 1 / Math.max(0.35, Math.sin(s.pitch));
    var x = -cy * dx * m - sy * dy * m * f, z = sy * dx * m - cy * dy * m * f;
    g.tx += x; g.tz += z; s.tx += x; s.tz += z;
    var L = OS.layout, lim2 = L ? Math.max(L.mapSize.w, L.mapSize.d) * 0.7 + 40 : 400;
    g.tx = OS.clamp(g.tx, -lim2, lim2); g.tz = OS.clamp(g.tz, -lim2, lim2);
  }
  function rotate(dx, dy) {
    lookAt = performance.now();
    var f = fp && kind === 'walk' ? 0.6 : 1;
    if (kind === 'walk') follow.t = Math.max(follow.t, 2.5);          // looking around by hand pauses the auto follow
    g.yaw -= dx * 0.0062 * f; s.yaw = g.yaw;
    g.pitch = OS.clamp(g.pitch + dy * 0.0052 * f, lim.pmin, lim.pmax); s.pitch = g.pitch;
  }
  function zoomAt(f, cx, cy) {
    if (kind === 'cine' || (kind === 'walk' && fp)) return;
    var nd = OS.clamp(g.dist * f, lim.dmin, lim.dmax), real = nd / g.dist;
    if (kind !== 'walk' && cx != null) {
      var p = R().groundPoint(cx, cy, s.ty);
      if (p && p.t < s.dist * 6) { g.tx += (p.x - g.tx) * (1 - real); g.tz += (p.z - g.tz) * (1 - real); }
    }
    g.dist = nd;
  }

  /* ------------------------------------------------------------------ walking, jumping, flying */
  C.placePlayer = function (floorIdx, where) {
    letGo();
    var plan = OS.layout.floors[floorIdx], pl = OS.Sim.player, q = where === 'stairUp' ? plan.stairUp : where === 'stairDown' ? plan.stairDown : null;
    if (where && typeof where === 'object') q = where;
    if (!q) q = plan.lobby;
    var cell = plan.nav.nearestOpen(q.x, q.z, 10);
    pl.tile = plan.tile; pl.x = cell ? plan.nav.cx(cell[0]) : q.x; pl.z = cell ? plan.nav.cz(cell[1]) : q.z; pl.y = 0;
    pl.ry = 0; pl.moving = false; pl.active = true; auto = null; lastDept = null; climb = null; stairLatch = false;
    mv.fly = false; mv.vy = 0; mv.grounded = true; mv.fall = false; mv.sprint = false;
    // through the eyes: out of the lift, or into the office where the view is open and people are; coming off the stairs the view stays as it was
    if (fp && OS.Sight && (where === 'lobby' || (where && where.yaw == null && typeof where === 'object'))) {
      startYaw = plan.lift && inRect(plan.lift, pl.x, pl.z, 0.1) ? Math.atan2(pl.x - plan.lobby.x, pl.z - plan.lobby.z) : OS.Sight.open(plan, pl.x, pl.z, onTile(plan.tile));
      if (kind === 'walk') C.set({ yaw: nearYaw(startYaw), pitch: 0.05 });
    }
    OS.bus.emit('walk:state', C.walkState());
  };
  function onTile(i) { return OS.Sim.ents.filter(function (e) { return e.tile === i; }); }
  /* In first person a talk begins face to face: where to stand and where to look so that nothing is between the eyes and the
     face. Null from behind, and where there is no such place. */
  C.beside = function (id) {
    var e = OS.Sim.ents[id], h = e && e.home, plan = e && OS.layout.tiles[h.tile != null ? h.tile : e.tile];
    if (!fp || !OS.Sight || !plan || plan.type !== 'floor') return null;
    var b = OS.Sight.beside(plan, { x: h.x, z: h.z, ry: h.ry || 0, pose: h.pose, seatH: e.seatH }, onTile(plan.tile).filter(function (o) { return o !== e; }));
    if (b) b.yaw = nearYaw(b.yaw);
    return b;
  };
  function inRect(r, x, z, pad) { return r && x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad; }
  function setPrompt(p) {
    var key = p ? p.text : null;
    if ((prompt ? prompt.text : null) === key) { prompt = p; return; }
    prompt = p;
    OS.bus.emit('walk:prompt', { text: key });
    if (useBtn) useBtn.hidden = !p || !OS.isTouch();     // with a keyboard the prompt line names the key, and the button would sit on the details card
  }
  C.use = function (down) {
    if (kind !== 'walk' || !prompt) return;
    var f = OS.state.floor, n = OS.layout.floors.length, to = f, where = 'lobby';
    if (prompt.type === 'up') { to = f + 1; where = 'stairDown'; }
    else if (prompt.type === 'down') { to = f - 1; where = 'stairUp'; }
    else if (prompt.type === 'lift') to = down ? (f - 1 + n) % n : (f + 1) % n;
    if (to === f || to < 0 || to >= n) return;
    if (prompt.type === 'lift') { OS.bus.emit('walk:liftask', {}); return; }          // E in the lift: show its floors
    if (C.onUse) C.onUse(to, where);
  };
  function toggleFly() {
    if (kind !== 'walk') return;
    letGo();                                                         // Space twice while dropping in: stay up here
    mv.fly = !mv.fly;
    if (mv.fly) { mv.vy = Math.max(mv.vy, 2.6); mv.grounded = false; mv.fall = false; auto = null; }
    else mv.fall = true;
    OS.bus.emit('walk:state', C.walkState());
  }
  function space() {
    var now = performance.now();
    if (now - mv.lastSpace < 320) { mv.lastSpace = -9999; toggleFly(); return; }
    mv.lastSpace = now;
    if (!mv.fly && mv.grounded) { mv.vy = 6.9; mv.grounded = false; auto = null; }      // about 1.3 m: over a desk, a partition, a person
  }
  C.jump = space;
  /* the height of the top of the building as it stands right now */
  function roofY() { var L = OS.layout; return L ? (stackedNow() ? (L.floors.length - 1) * L.floorH * R().gap() : 0) + L.floorH : 5; }
  function stackedNow() { return OS.state.mode === 'stack' || (OS.state.mode === 'walk' && R().walkAll); }
  function floorsShown() {
    var out = [], tl = R().tiles();
    for (var i = 0; i < tl.length; i++) if (tl[i].plan.type === 'floor' && tl[i].shown) out.push(tl[i]);
    return out;
  }
  function over(t, x, z) { return Math.abs(x - t.x) <= t.plan.W / 2 && Math.abs(z - t.z) <= t.plan.D / 2; }

  /* ---- the outer walls. With Walls on, glass, ceilings and the roof are solid; the way in and out is through the openings of
     the ground floor. IN and OUT: how near to the glass the player comes on either side. STEP: the step at a door. */
  var IN = 0.4, OUT = 0.35, STEP = 0.42, PARAPET = 0.85;
  function clearH() { return OS.layout.floorH - SLAB; }              // from a slab to the ceiling above it
  /* how far the view can go from the player in the direction vx, vz before it meets an outer wall of their floor; far when they are not inside */
  var wallCut = 0;
  function wallRoom(vx, vz) {
    var t = R().tile(OS.Sim.player.tile), p = t && t.plan, x, z, hw, hd, room = 1e9; if (!p || p.type !== 'floor') return room;
    x = s.tx - t.x; z = s.tz - t.z; hw = p.W / 2 - 0.35; hd = p.D / 2 - 0.35;
    if (Math.abs(x) >= hw || Math.abs(z) >= hd || s.ty < t.y - 0.1 || s.ty > t.y + clearH()) return room;
    if (Math.abs(vx) > 1e-6) room = Math.min(room, ((vx > 0 ? hw : -hw) - x) / vx);
    if (Math.abs(vz) > 1e-6) room = Math.min(room, ((vz > 0 ? hd : -hd) - z) / vz);
    return room;
  }
  /* the shaft of the lifts, with r metres around it: x and z on the floor. Its walls go up to the ceiling, all others end at WALL for whoever flies */
  function atShaft(plan, x, z, r) { var q = plan.lift; return !!q && q.zl != null && x > q.x0 - r && x < q.x1 + r && z > q.zn - r && z < q.zl + r; }
  function roofed(t) { return t.plan.index === OS.layout.floors.length - 1 && R().roofOn(); }
  /* the opening in the front of the ground floor at x, high enough for somebody whose feet are at y. Both in the floor's own coordinates */
  function openingAt(t, x, y) {
    if (t.plan.index !== 0) return null;
    var ops = t.plan.openings || [];
    for (var i = 0; i < ops.length; i++) if (x > ops[i].x0 + 0.25 && x < ops[i].x1 - 0.25 && y + BODY < ops[i].h + 0.05) return ops[i];
    return null;
  }
  /* 1 inside, 2 outside, 3 in an opening, 0 where the wall is */
  function side(t, x, z, y) {
    var lx = Math.abs(x - t.x), lz = Math.abs(z - t.z), W2 = t.plan.W / 2, D2 = t.plan.D / 2;
    if (lx <= W2 - IN && lz <= D2 - IN) return 1;
    if (lx >= W2 + OUT || lz >= D2 + OUT) return 2;
    return z > t.z && lz > D2 - IN - 0.01 && openingAt(t, x - t.x, y) ? 3 : 0;
  }
  /* the plant room on the roof, in the floor's own coordinates (js/core/building.js draws it) */
  function plantAt(t, x, z, pad) { var W = t.plan.W, D = t.plan.D; return Math.abs(x - t.x + W * 0.18) < Math.min(9, W * 0.24) / 2 + pad && Math.abs(z - t.z + D * 0.12) < Math.min(7, D * 0.3) / 2 + pad; }
  /* where a step from (ax, az) to (nx, nz) at height ay really ends: along the wall if it is in the way */
  function contain(floors, ax, az, nx, nz, ay) {
    for (var i = 0; i < floors.length; i++) {
      var t = floors[i], y = ay - t.y, H = clearH(), rf = roofed(t);
      if (y < -SLAB - 0.02 || y >= H + (rf ? PARAPET : 0)) {
        if (rf && y < H + 2.1 && y > H && plantAt(t, nx, nz, 0.3) && !plantAt(t, ax, az, 0.3)) { nx = ax; nz = az; }
        continue;
      }
      var a = side(t, ax, az, y), onRoof = rf && y > H, wasIn = onRoof && plantAt(t, ax, az, 0.3);
      var may = function (x, z) { var b = side(t, x, z, y); return !!b && (a === b || a === 3 || b === 3 || !a) && !(onRoof && !wasIn && plantAt(t, x, z, 0.3)); };
      if (may(nx, nz)) continue;
      if (may(nx, az)) nz = az;
      else if (may(ax, nz)) nx = ax;
      else if (a) { nx = ax; nz = az; }
      else {                                                        // the walls came on around somebody who stood in them
        var W2 = t.plan.W / 2, D2 = t.plan.D / 2, lx = ax - t.x, lz = az - t.z;
        if (Math.abs(lx) <= W2 && Math.abs(lz) <= D2) { nx = t.x + OS.clamp(lx, -W2 + IN, W2 - IN); nz = t.z + OS.clamp(lz, -D2 + IN, D2 - IN); }
        else if (Math.abs(lx) - W2 > Math.abs(lz) - D2) { nx = t.x + (lx < 0 ? -1 : 1) * (W2 + OUT); nz = az; }
        else { nx = ax; nz = t.z + (lz < 0 ? -1 : 1) * (D2 + OUT); }
      }
    }
    return [nx, nz];
  }

  /* On the stairs: the player keeps walking and rises or sinks a step at a time until the next floor is reached.
     climb = { to, where, dy, dur, t, vz, ry }. Nothing else moves the player meanwhile. */
  /* On the stairs the player follows the staircase itself (R.stairPath): flight, landing, flight, as far as the next floor,
     a tread at a time. Forward keeps going the way the stairs were taken, back turns round, letting go stops on the step.
     Taken without a key held (a click to walk there, or following somebody), the stairs are walked to their end. */
  function climbPath(lower, ex, ez, atTop) {
    var path = R().stairPath(lower); if (!path) return null;
    var P = path.pts, len = [0], i;
    if (ex != null) { var e = P[atTop ? P.length - 1 : 0]; e.x = ex; e.z = atTop ? Math.max(ez, P[P.length - 2].z + 0.02) : ez; }      // from where the player stands, not from the middle of the tread
    for (i = 1; i < P.length; i++) len.push(len[i - 1] + Math.sqrt((P[i].x - P[i - 1].x) * (P[i].x - P[i - 1].x) + (P[i].z - P[i - 1].z) * (P[i].z - P[i - 1].z)));
    path.len = len; path.L = len[len.length - 1];
    return path;
  }
  function startClimb(plan, up, manual) {
    stepGuests(0, OS.Sim.player, plan.index + (up ? 1 : -1));         // the floor this flight leads to is there from the first step
    var pl = OS.Sim.player, path = climbPath(up ? plan.index : plan.index - 1, pl.x, pl.z, !up); if (!path) return;
    climb = { path: path, s: up ? 0 : path.L, way: up ? 1 : -1, dir: up ? 1 : -1, self: !manual, upper: !up, ex: pl.x, ez: pl.z };
    auto = null; setPrompt(null);
    OS.bus.emit('walk:stairs', { on: true, from: plan.index, to: plan.index + (up ? 1 : -1) });
  }
  /* ---- the floors next door. With one floor on screen the ones above and below join it close to the stairs (R.setGuests in js/render.js),
     so that a flight leads to a floor that is there, with no change of picture on the way. With Walls on the ceiling hides them everywhere
     but in the stairwell; without, the floor above only comes for the climb and lifts off again when the player leaves the stairs below it. */
  var lift = 0;                                                      // seconds the floor above has been lifting off
  function stairsAway(plan, x, z) {
    var d = plan.well, S = OS.Building.STAIR; if (!d) return 1e9;
    var ex = Math.max(S.x0 - x, 0, x - S.x1), ez = Math.max(d.zl0 - z, 0, z - d.sz - 0.8);
    return Math.sqrt(ex * ex + ez * ez);
  }
  /* want: a flight to that floor is about to begin */
  function stepGuests(dt, pl, want) {
    var Rr = R(), L = OS.layout, n = L.floors.length, gs = Rr.guests(), t = Rr.tile(pl.tile);
    if (n < 2 || (Rr.walkLayout || 'floor') !== 'floor' || !t || t.plan.type !== 'floor') { if (gs) Rr.setGuests(null); return; }
    var i = t.plan.index, H = L.floorH, path = climb ? climb.path : null, away = stairsAway(t.plan, pl.x, pl.z), walls = !!Rr.walls;
    var near = walls ? 16 : 6;                                       // with Walls on one sees up through the stairwell from far away: from here on only the edge of the next slab
    if (!gs && !path && want == null && away > near) return;
    var at = gs ? gs.at : i, off = gs ? gs.off : 0, wasHi = gs ? gs.hi : i;
    if (!path && at !== i) { off -= (i - at) * H; at = i; }          // the same places, counted from the floor the player is on now
    // on the stairs the building goes down by as much as the feet go up; otherwise the player's floor comes to rest on the ground
    var goal = path ? (i - at) * H + pl.y : 0, step = (goal - off) * (1 - Math.exp(-(path ? 16 : 7) * dt));
    if (Math.abs(goal - off - step) < 0.003 || OS.reducedMotion()) step = goal - off;
    off += step; s.ty -= step;                                       // the view goes along with the building
    var lo = i - 1, hi = walls ? i + 2 : i, up = 0;
    if (path) { lo = path.from - 1; hi = path.to + (walls ? 1 : 0); }
    if (want != null) { lo = Math.min(lo, want); hi = Math.max(hi, want); }
    if (!path && want == null && !walls && wasHi > i) {              // off the stairs, below: the floor above lifts off
      lift += dt; hi = lift < 0.5 && !OS.reducedMotion() ? i + 1 : i; up = hi > i ? 180 * lift * lift : 0;
    } else lift = 0;
    if (!path && want == null && away > near + 3 && Math.abs(off) < 0.003 && hi <= i + (walls ? 2 : 0)) { Rr.setGuests(null); return; }
    Rr.setGuests(at, off, Math.max(0, lo), Math.min(n - 1, hi), up);
  }

  /* ---- Walk: the player drops out of the view, from exactly where it is, as after Space twice in flight. ---- */
  function letGo() { if (drop) { drop = null; R().setOpenTop(false); } }
  C.dropping = function () { return !!drop; };
  /* Where somebody who falls at (cx, cz) with the feet at cy lands. on: the floor that was looked at (one floor on screen, or the one the
     others are lifted off); null: whatever stands below. Straight down where there is something to stand on; from further away the way down
     leads to the nearest place that belongs to the picture. open: the building was cut open in that picture, so there was no roof to land on. */
  function landing(cx, cy, cz, yaw, on, open) {
    var Rr = R(), L = OS.layout, tl = Rr.tiles(), n = L.floors.length, W2 = L.W / 2, D2 = L.D / 2, t = null, i, f;
    if (on != null) t = tl[L.floors[on].tile];
    else if (Rr.walkLayout === 'map') {                              // over the map: straight down, on a floor or between two; from outside: onto the nearest floor
      var off = Math.abs(cx) > L.mapSize.w / 2 || Math.abs(cz) > L.mapSize.d / 2, near = 1e9;
      for (i = 0; i < n; i++) {
        f = tl[L.floors[i].tile]; var fx = Math.max(Math.abs(cx - f.tx) - W2, 0), fz = Math.max(Math.abs(cz - f.tz) - D2, 0), fd = Math.sqrt(fx * fx + fz * fz);
        if (fd < near && (off || fd === 0)) { near = fd; t = f; }
      }
    } else if (Math.abs(cx) <= W2 && Math.abs(cz) <= D2) {
      for (i = 0; i < n; i++) { f = tl[L.floors[i].tile]; if (f.ty <= cy + 0.4 && (!t || f.ty > t.ty)) t = f; }
      if (t && Rr.walls && !open && t.plan.index === n - 1 && cy >= t.ty + clearH()) return { tile: t.plan.tile, x: cx, z: cz, y: clearH() + 0.3 + (plantAt({ x: 0, z: 0, plan: t.plan }, cx, cz, 0.3) ? 2.2 : 0) };      // on the roof
    }
    if (t) {
      var lx = OS.clamp(cx - t.tx, -W2 + 1.2, W2 - 1.2), lz = OS.clamp(cz - t.tz, -D2 + 1.2, D2 - 1.2), nav = t.plan.nav, best = null, bs = -1e9, dx, dz;
      var led = Math.abs(lx - cx + t.tx) + Math.abs(lz - cz + t.tz) > 0.6, q = led ? 1 : 0.5, folk = onTile(t.plan.tile);
      // straight below: the nearest free spot that is nobody's back. Led in from outside: near the edge, where the floor lies open ahead and no head fills the view
      for (dx = led ? -8 : -3; dx <= (led ? 8 : 3); dx += q) for (dz = led ? -4 : -3; dz <= (led ? 4 : 3); dz += q) {
        var px = lx + dx, pz = lz + dz; if (Math.abs(px) > W2 - 1 || Math.abs(pz) > D2 - 1 || nav.room(px, pz, 0.27) < 0.27 || atShaft(t.plan, px, pz, 0)) continue;      // free, and not inside a lift
        var sc = -Math.sqrt(dx * dx + dz * dz) * (led ? 0.5 : 1), see = 9;
        folk.forEach(function (e) { var ex = e.x - px, ez = e.z - pz, d = Math.sqrt(ex * ex + ez * ez); if (d < 1) sc -= 9; else if (led && d < 5 && Math.abs(OS.angleDelta(yaw, Math.atan2(-ex, -ez))) < 0.45) sc -= 7 - d; });
        if (led) { var on = nav.slide(px, pz, -Math.sin(yaw) * 3.5, -Math.cos(yaw) * 3.5, 0.27); sc += 1.5 * ((px - on[0]) * Math.sin(yaw) + (pz - on[1]) * Math.cos(yaw)); }      // room to walk straight on
        if (led && OS.Sight && sc > bs - 10) { [-0.3, 0, 0.3].forEach(function (o) { see = Math.min(see, 9 * OS.Sight.free(t.plan, px, EYE, pz, px - Math.sin(yaw + o) * 9, EYE, pz - Math.cos(yaw + o) * 9)); }); sc += Math.min(see, 7) * 1.4; }
        if (sc > bs) { bs = sc; best = [px, pz]; }
      }
      if (!best) { var c = nav.nearestOpen(lx, lz, 24); best = c ? [nav.cx(c[0]), nav.cz(c[1])] : [t.plan.lobby.x, t.plan.lobby.z]; }
      return { tile: t.plan.tile, x: best[0], z: best[1], y: 0 };
    }
    var g0 = tl[L.floors[0].tile];                                   // the street
    if (Rr.walkLayout !== 'map') {                                   // beside the building: at most 26 m from it, not in its wall, not in somebody's yard or a tree, and with nothing in front of it
      var sx = cx < 0 ? -1 : 1, sz = cz < 0 ? -1 : 1, ox = Math.min(Math.abs(cx), W2), oz = Math.min(Math.abs(cz), D2), ex = Math.abs(cx) - ox, ez = Math.abs(cz) - oz, d = Math.sqrt(ex * ex + ez * ez);
      if (d < 0.01) { ez = d = 0.01; } ex /= d; ez /= d;
      var things = (Rr.outdoors || []).slice(1), clearAt = function (x, z, r) { return !things.some(function (b) { return x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r; }); };
      for (d = OS.clamp(d, 1.2, 26); d > 7.5; d -= 0.5) { for (var w = d; w > 7.5 && clearAt(sx * (ox + ex * w), sz * (oz + ez * w), w === d ? 1.5 : 0.4); w -= 1) { /* on towards the building */ } if (w <= 7.5) break; }
      cx = sx * (ox + ex * d); cz = sz * (oz + ez * d);
    }
    return { tile: g0.plan.tile, x: cx - g0.tx, z: cz - g0.tz, y: GROUND - g0.ty };
  }
  /* returns the floor it leads to */
  C.dropIn = function (on, open) {
    var Rr = R(), pl = OS.Sim.player, c = Rr.camera.position, yaw = s.yaw, pitch = s.pitch, cp = Math.cos(pitch), d0 = fp ? 0 : Math.min(s.dist, 9.5), eye = fp ? EYE : 1.45;
    var px = c.x - d0 * Math.sin(yaw) * cp, py = c.y - d0 * Math.sin(pitch) - eye, pz = c.z - d0 * Math.cos(yaw) * cp;
    var to = landing(px, py, pz, yaw, on, open), t = Rr.tile(to.tile), wy = t.ty + to.y, h = Math.max(0, py - wy);
    C.placePlayer(t.plan.index, { x: to.x, z: to.z, yaw: yaw });
    kind = 'walk'; auto = null; cine = null; walkLimits();
    g.yaw = s.yaw = yaw; g.pitch = s.pitch = pitch; s.dist = distNow = fp ? 0.05 : d0; g.dist = fp ? 0.05 : 9.5;
    s.tx = px; s.ty = py + eye; s.tz = pz;
    drop = { to: to, x: px, y: Math.max(py, wy), z: pz, t: 0, T: OS.reducedMotion() ? 0 : Math.min(1.7, Math.sqrt(2 * h / 38)), pitch: pitch, level: fp ? 0.05 : 0.46, since: performance.now() };      // 38: how fast one falls out of flight (stepWalk)
    mv.fall = true; mv.grounded = false;
    if (to.y === 0) Rr.setOpenTop(true);
    stepDrop(0, pl);
    return t.plan.index;
  };
  function stepDrop(dt, pl) {
    var o = drop, t = R().tile(o.to.tile), u, e, k; if (!t) { letGo(); return; }
    o.t += dt; u = o.T > 0 ? Math.min(1, o.t / o.T) : 1; e = u * u * (3 - 2 * u);
    var wx = OS.lerp(o.x, t.x + o.to.x, e), wz = OS.lerp(o.z, t.z + o.to.z, e), wy = OS.lerp(o.y, t.y + o.to.y, u * u);
    pl.x = wx - t.x; pl.z = wz - t.z; pl.y = wy - t.y; pl.moving = false; pl.arms = 'fly'; pl.ry = s.yaw + PI;
    if (lookAt < o.since) { k = OS.clamp((u - 0.25) / 0.75, 0, 1); g.pitch = o.pitch + (o.level - o.pitch) * k * k * (3 - 2 * k); }      // the eyes come level on the way, unless the mouse is turning them
    if (C.onMove) C.onMove(wx, wy, wz);
    if (u < 1) return;
    letGo(); mv.fall = false; mv.grounded = true; mv.vy = 0; pl.y = o.to.y; pl.arms = 'idle';
    OS.bus.emit('walk:state', C.walkState());
  }

  C.onStairs = function () { return climb ? { from: climb.path.from, to: climb.path.to, at: climb.s / climb.path.L, upper: climb.upper, spread: climb.path.spread } : null; };
  function endClimb(pl) {
    var c = climb; climb = null; if (!c) return;
    stairLatch = c.upper ? 'down' : 'up';                           // standing at the head (or the foot) of the flight just walked
    pl.y = 0; mv.vy = 0; mv.grounded = true;
    OS.bus.emit('walk:stairs', { on: false, floor: c.upper ? c.path.to : c.path.from });
  }
  function stepClimb(dt, pl) {
    var c = climb, path = c.path, P = path.pts, len = path.len, i;
    if (mv.fly) { climb = null; return false; }                     // took off: the stairs let go
    var nowP = R().stairPath(path.from) || {};
    if (!!nowP.spread !== path.spread || Math.abs((nowP.H || 0) - path.H) > 0.01) {                                // the floors were spread or closed up meanwhile: same place on the new staircase
      var fr = c.s / path.L, np = climbPath(path.from, c.ex, c.ez, c.way < 0); if (!np) { climb = null; return false; }
      c.path = path = np; P = path.pts; len = path.len; c.s = c.upper ? Math.max(len[path.sw], fr * path.L) : Math.min(len[path.sw] - 0.01, fr * path.L);
    }
    var mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + joy.x;
    var mz = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - joy.y;
    var manual = Math.sqrt(mx * mx + mz * mz) > 0.08;
    if (manual) { c.self = false; c.dir = mz < -0.3 && Math.abs(mz) >= Math.abs(mx) ? -c.way : c.way; follow.t = 2.5; }
    if (follow.t > 0) follow.t -= dt;
    if (!manual && !c.self && follow.obj && follow.t <= 0) {
      var lt = OS.layout.tiles[follow.obj.tile];
      if (lt && lt.type === 'floor') { if (lt.index >= path.to) { c.self = true; c.dir = 1; } else if (lt.index <= path.from) { c.self = true; c.dir = -1; } }
    }
    var go = manual || c.self, sp = mv.sprint ? 6.4 : (!manual && follow.obj && follow.obj.pace) || 4.1;
    if (go) c.s = OS.clamp(c.s + c.dir * sp * dt, 0, path.L);
    // where that is on the staircase
    var k = 0; while (k < len.length - 2 && c.s > len[k + 1]) k++;
    var a = P[k], b = P[k + 1], sl = len[k + 1] - len[k], u = sl > 1e-6 ? (c.s - len[k]) / sl : 1, y = a.y;
    if (b.st) { var e = u * b.st, f = Math.floor(e); y = a.y + (b.y - a.y) * Math.min(b.st, f + Math.min(1, (e - f) * 2.4)) / b.st; }   // treads, not a ramp
    else y = a.y + (b.y - a.y) * u;
    var upper = c.s >= len[path.sw] - 1e-4;
    if (upper !== c.upper) {                                        // the foot of the last flight: from here on it is the next floor
      c.upper = upper;
      var idx = upper ? path.to : path.from;
      if (path.spread) { if (C.onFloor) C.onFloor(idx); }
      else if (C.onStairFloor) C.onStairFloor(idx);
    }
    var tl = R().tiles(), nx = a.x + (b.x - a.x) * u, nz = a.z + (b.z - a.z) * u;
    pl.tile = upper ? path.upper : path.lower; pl.x = nx; pl.z = nz; pl.y = upper ? y - path.H : y;
    var hx = (b.x - a.x) * c.dir, hz = (b.z - a.z) * c.dir;
    if (go && (hx || hz)) pl.ry = OS.dampAngle(pl.ry, Math.atan2(hx, hz), 12, dt);
    pl.moving = go; if (go) pl.phase = (pl.phase || 0) + sp * dt * 3.4; pl.arms = 'idle';
    mv.vy = 0; mv.grounded = true;
    var t = tl[pl.tile]; if (t && C.onMove) C.onMove(t.x + pl.x, t.y + pl.y, t.z + pl.z);
    if ((c.dir > 0 && c.s >= path.L - 1e-4) || (c.dir < 0 && c.s <= 1e-4)) endClimb(pl);
    return true;
  }
  function stepWalk(dt) {
    var pl = OS.Sim.player, tl = R().tiles(), cur = tl[pl.tile];
    if (drop && pl.active) { stepDrop(dt, pl); return; }
    if (!pl.active || !cur || R().moving()) { pl.moving = false; return; }
    stepGuests(dt, pl);
    if (climb && stepClimb(dt, pl)) return;
    var ax = cur.x + pl.x, az = cur.z + pl.z, ay = cur.y + (pl.y || 0);
    var floors = floorsShown(), i, t;
    /* A workflow is highlighted and everything else is glass: glass stops nobody. Only floors, ceilings, the stairwell and the
       furniture that stays solid do (R.glassNav). When it turns solid again around the player, the step to a free spot below
       takes them out, flying or not. */
    var glass = !!(R().xray && R().xray()), nav = function (fl) { return (glass && R().glassNav(fl.plan)) || fl.plan.nav; };
    if (glass) mv.glass = true;
    // the floor being walked on: feet close to its slab
    var wt = null;
    for (i = 0; i < floors.length; i++) { t = floors[i]; if (over(t, ax, az) && ay - t.y > -0.05 && ay - t.y < WALL) wt = t; }

    var mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + joy.x;
    var mz = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - joy.y;
    if (keys.q) { g.yaw += dt * 1.9; lookAt = performance.now(); }
    var len = Math.sqrt(mx * mx + mz * mz), dx = 0, dz = 0;
    var run = mv.sprint || len > 1.6;
    var high = mv.fly && !mv.grounded ? Math.min(200, 1 + Math.max(0, ay - roofY() - 12) / 24) : 1;      // there is no limit to the height: above the roof, flying gets faster the higher it goes
    var speed = mv.fly && !mv.grounded ? (run ? 18 : 9.5) * high : (run ? 6.8 : 3.8);
    var manual = len > 0.08;
    if (manual) {
      auto = null; follow.t = 2.5;
      if (len > 1) { mx /= len; mz /= len; }
      var sy = Math.sin(s.yaw), cy = Math.cos(s.yaw);
      dx = (cy * mx - sy * mz) * speed * dt; dz = (-sy * mx - cy * mz) * speed * dt;
    } else if (wt && mv.grounded) {
      if (!auto && (follow.id != null || follow.obj)) stepFollow(dt, pl, wt);
      if (auto) {
        var q = auto.pts[auto.i], ex = q[0] - pl.x, ez = q[1] - pl.z, el = Math.sqrt(ex * ex + ez * ez), st = (auto.fast ? 4.4 : 3.6) * dt;
        if (el < Math.max(0.12, st)) { auto.i++; if (auto.i >= auto.pts.length) auto = null; }
        else { dx = ex / el * st; dz = ez / el * st; }
        var fe = fp && follow.id != null && follow.t <= 0 ? OS.Sim.ents[follow.id] : null;
        if (fe && fe.tile === pl.tile) eyesOn(fe, fe.x - pl.x, fe.z - pl.z, dt);                    // through the eyes the look stays on them on the way
      }
    }
    // sideways: furniture and walls when on a floor, otherwise only the edges of slabs
    var nx = ax, nz = az, stuck = false;
    if (wt && ((mv.grounded && !mv.fly) || (mv.glass && !glass))) {      // came down on a desk or a wall after a jump: step off to the nearest free spot
      var slx = ax - wt.x, slz = az - wt.z, nv = nav(wt);
      if (!nv.openAt(slx, slz) && Math.abs(slx) < wt.plan.W / 2 - 0.3 && Math.abs(slz) < wt.plan.D / 2 - 0.3) {
        var oc = nv.nearestOpen(slx, slz, 16);
        if (oc) { var ox = nv.cx(oc[0]) - slx, oz = nv.cz(oc[1]) - slz, ol = Math.sqrt(ox * ox + oz * oz) || 1, os = Math.min(ol, 7 * dt); nx = ax + ox / ol * os; nz = az + oz / ol * os; stuck = true; }
      }
    }
    if (!glass && !stuck) mv.glass = false;
    if (!stuck && (dx || dz)) {
      if (wt) {
        var lx = ax - wt.x, lz = az - wt.z, W2 = wt.plan.W / 2, D2 = wt.plan.D / 2;
        var tx2 = lx + dx, tz2 = lz + dz, np;
        var leaving = Math.abs(tx2) > W2 - 0.3 || Math.abs(tz2) > D2 - 0.3;
        if (leaving && nav(wt).openAt(OS.clamp(lx, -W2 + 0.1, W2 - 0.1), OS.clamp(lz, -D2 + 0.1, D2 - 0.1)) && (Math.abs(lx) > W2 - 0.55 || Math.abs(lz) > D2 - 0.55)) np = [tx2, tz2];
        else if (auto && !manual && nav(wt).openAt(tx2, tz2)) np = [tx2, tz2];      // on a planned path: go where the path goes
        else if (!mv.grounded && !mv.fly && ay - wt.y > 0.22) np = [OS.clamp(tx2, -W2 + 0.3, W2 - 0.3), OS.clamp(tz2, -D2 + 0.3, D2 - 0.3)];   // in a jump nothing that stands on the floor is in the way
        else np = nav(wt).slide(lx, lz, dx, dz, 0.27);
        nx = wt.x + np[0]; nz = wt.z + np[1];
      } else {
        nx = ax + dx; nz = az + dz;
        for (i = 0; i < floors.length; i++) {
          t = floors[i];
          var hitsSlab = ay < t.y - 0.02 && ay + BODY > t.y - SLAB;
          var intoFloor = ay >= t.y - 0.02 && ay - t.y < (atShaft(t.plan, nx - t.x, nz - t.z, 0.3) ? clearH() : WALL) && !nav(t).openAt(nx - t.x, nz - t.z) && Math.abs(nx - t.x) < t.plan.W / 2 - 0.2 && Math.abs(nz - t.z) < t.plan.D / 2 - 0.2;
          if (hitsSlab && t.y - ay <= STEP && nz > t.z && openingAt(t, nx - t.x, ay - t.y)) hitsSlab = false;      // the step at the entrance
          if (over(t, nx, nz) && ((hitsSlab && !over(t, ax, az)) || intoFloor)) { nx = ax; nz = az; break; }
        }
      }
    }
    if (R().walls && !glass) { var kept = contain(floors, ax, az, nx, nz, ay); nx = kept[0]; nz = kept[1]; }
    // up and down
    if (mv.fly) {
      var v = ((keys.space || btn.up) ? 1 : 0) - ((keys.shift || btn.down) ? 1 : 0);
      mv.vy += (v * (run ? 12 : 7.5) * high - mv.vy) * (1 - Math.exp(-9 * dt));
    } else mv.vy -= (mv.fall ? 38 : 18) * dt;
    var ny = ay + mv.vy * dt, support = GROUND, ceil = 1e9, top = 0;
    for (i = 0; i < floors.length; i++) {
      t = floors[i]; top = Math.max(top, t.y);
      var en = t.plan.entry;
      if (en && Math.abs(nx - t.x - en.x) < en.w / 2 + 0.5 && nz - t.z > en.z && nz - t.z < en.z + 1.1 && ay > t.y - 0.6) support = Math.max(support, t.y - 0.15);      // the step in front of the door
      if (!over(t, nx, nz)) continue;
      if (R().ceilOn()) {
        var under = t.y + clearH() - BODY - 0.05, rt = t.y + clearH() + 0.3, pt = rt + 2.2;
        if (ay > t.y - 0.05 && ay <= under + 0.05) ceil = Math.min(ceil, under);
        if (roofed(t)) { if (rt <= ay + 0.4) support = Math.max(support, rt); if (!glass && pt <= ay + 0.4 && plantAt(t, nx, nz, 0.3)) support = Math.max(support, pt); }
      }
      if (t.y <= ay + 0.4 && t.y > support) support = t.y;
      if (t.y - SLAB >= ay + 1.0 && t.y - SLAB - BODY - 0.05 < ceil) ceil = t.y - SLAB - BODY - 0.05;
    }
    var wasGrounded = mv.grounded;
    if (ny <= support) {
      if (mv.fly && mv.vy < 0.05) { mv.fly = false; wasGrounded = null; }      // feet on a floor, the roof or the street: flying is over until Space is pressed twice again
      ny = support; if (mv.vy < 0) mv.vy = 0; mv.grounded = true; mv.fall = false;
    }
    else mv.grounded = false;
    if (ny > ceil) {
      ny = ceil; if (mv.vy > 0) mv.vy = 0;
      if (mv.fly && R().ceilOn()) OS.bus.emit('walk:ceiling');
    }
    if (mv.grounded !== wasGrounded) OS.bus.emit('walk:state', C.walkState());
    // which floor carries the player now
    var best = null;
    for (i = 0; i < floors.length; i++) { t = floors[i]; if (over(t, nx, nz) && t.y <= ny + 0.4 && (!best || t.y > best.y)) best = t; }
    if (!best) { best = floors[0] || cur; for (i = 0; i < floors.length; i++) if (floors[i].plan.index === 0) best = floors[i]; }
    var mvx = nx - ax, mvz = nz - az, moved = Math.sqrt(mvx * mvx + mvz * mvz);
    var prevTile = pl.tile;
    pl.tile = best.plan.tile; pl.x = nx - best.x; pl.z = nz - best.z; pl.y = ny - best.y;
    if (dx || dz) pl.ry = OS.dampAngle(pl.ry, Math.atan2(dx, dz), 14, dt);
    else if (locked && !auto && follow.id == null && !follow.obj && mv.grounded) pl.ry = OS.dampAngle(pl.ry, s.yaw + PI, 9, dt);
    pl.moving = moved > 0.0005 && mv.grounded; pl.phase = (pl.phase || 0) + (mv.grounded ? moved * 3.4 : dt * 2);
    pl.arms = mv.grounded ? 'idle' : 'fly';
    if (auto && moved < 0.0004 && (dx || dz)) { if (wt && auto.back !== auto.i) { var cn = wt.plan.nav, ci = cn.ci(pl.x), cj = cn.cj(pl.z), si = Math.sign(cn.ci(auto.pts[auto.i][0]) - ci), sj = Math.sign(cn.cj(auto.pts[auto.i][1]) - cj), by = [[cn.cx(ci), cn.cz(cj)]]; if (si && sj) by.push(cn.open(ci, cj + sj) ? [cn.cx(ci), cn.cz(cj + sj)] : [cn.cx(ci + si), cn.cz(cj)]); auto.pts.splice.apply(auto.pts, [auto.i, 0].concat(by)); auto.back = auto.i + by.length; } else auto = null; }      // caught on a corner, in a door for example: once by way of the middle of this spot and round the corner, not across it
    if (pl.tile !== prevTile && best.plan.index !== OS.state.floor && over(best, nx, nz) && C.onFloor) C.onFloor(best.plan.index);
    if (C.onMove) C.onMove(nx, ny, nz);

    // stairs, lift, and which department the player is standing in
    var plan = best.plan, n = OS.layout.floors.length, p = null, onFloor = mv.grounded && over(best, nx, nz) && pl.y < 0.3;
    if (onFloor) {
      // stairs: walking onto a flight takes it, as stairs do; the next flight needs stepping off and on again
      var onUp = inRect(plan.stairUp, pl.x, pl.z, 0.05), onDown = !onUp && inRect(plan.stairDown, pl.x, pl.z, 0.05);
      if (stairLatch && !(stairLatch === 'up' ? onUp : onDown)) stairLatch = false;
      if ((onUp || onDown) && !stairLatch && !mv.fly && mvz < -0.0004 && OS.layout.floors[plan.index + (onUp ? 1 : -1)] && (!auto || inRect(onUp ? plan.stairUp : plan.stairDown, auto.pts[auto.pts.length - 1][0], auto.pts[auto.pts.length - 1][1], 0.3))) { startClimb(plan, onUp, manual); return; }   // walking at the flight takes it
      if (n > 1 && inRect(plan.lift, pl.x, pl.z, 0.4)) p = { type: 'lift', text: OS.isTouch() ? 'Lift: tap Use for the floors' : 'Lift: press E for the floors' };
      for (i = 0; i < plan.zones.length; i++) {
        var zn = plan.zones[i];
        if (pl.x >= zn.x0 && pl.x <= zn.x1 && pl.z >= zn.z0 - 0.5) { if (lastDept !== zn.deptId) { lastDept = zn.deptId; OS.bus.emit('dept:visited', { deptId: zn.deptId }); } break; }
      }
    }
    var inNow = !!(p && p.type === 'lift');
    if (inNow !== liftIn) { liftIn = inNow; OS.bus.emit('walk:lift', { inside: liftIn, floor: plan.index }); }
    setPrompt(p);
    if (follow.t > 0) follow.t -= dt;
  }

  /* keep the avatar a couple of steps behind the person being shadowed */
  function stepFollow(dt, pl, wt) {
    var e = follow.obj || OS.Sim.ents[follow.id]; if (!e) return;
    if (follow.t > 0) return;
    if (e.tile !== pl.tile) {
      // led by something that has gone to another floor: make for the stairs, which take the avatar up or down by themselves
      if (!follow.obj) return;
      var Lf = OS.layout, pp = Lf.tiles[pl.tile], ep = Lf.tiles[e.tile];
      if (!pp || !ep || pp.type !== 'floor' || ep.type !== 'floor' || pp.index === ep.index) return;
      var goUp = ep.index > pp.index, sr = goUp ? pp.stairUp : pp.stairDown; if (!sr) return;
      follow.next = (follow.next || 0) - dt; if (follow.next > 0) return; follow.next = 0.5;
      var sx = (sr.x0 + sr.x1) / 2, inside = inRect(sr, pl.x, pl.z, 0.05);
      if (inside && stairLatch === (goUp ? 'up' : 'down')) { auto = { pts: [[pl.x, pl.z], [sx, sr.z1 + 0.7]], i: 1, fast: true }; return; }      // just came off these stairs: step out first
      if (inside) { auto = { pts: [[pl.x, pl.z], [sx, sr.z0 + 0.04]], i: 1, fast: true }; return; }
      var sp2 = wt.plan.nav.path(pl.x, pl.z, sx, sr.z1 - 0.12, 30000);
      if (sp2 && sp2.length > 1) { sp2.push([sx, sr.z0 + 0.04]); auto = { pts: sp2, i: 1, fast: true }; }
      else auto = { pts: [[pl.x, pl.z], [sx, sr.z1 - 0.12], [sx, sr.z0 + 0.04]], i: 1, fast: true };
      return;
    }
    var ddx = e.x - pl.x, ddz = e.z - pl.z, d = Math.sqrt(ddx * ddx + ddz * ddz);
    // through the eyes: as soon as they stand or sit still, step to where their face can be seen, once per place they stop at
    if (fp && OS.Sight && !follow.obj && !e.moving) {
      var at = e.x.toFixed(1) + ' ' + e.z.toFixed(1) + ' ' + (e.ry || 0).toFixed(1);
      if (follow.key !== at) {
        follow.key = at;
        var off = Math.abs(OS.angleDelta(e.ry || 0, Math.atan2(-ddx, -ddz)));
        var up = OS.Sight.face(e) - 0.1, hid = d > 0.3 && OS.Sight.free(wt.plan, pl.x, EYE, pl.z, e.x - ddx / d * 0.16, up, e.z - ddz / d * 0.16) < 1;      // a curtain or a cupboard between the two
        if (d > 2.7 || d < 1.1 || off > 1.75 || hid) {
          var b = OS.Sight.beside(wt.plan, e, onTile(pl.tile).filter(function (o) { return o !== e; })), way = b && wt.plan.nav.path(pl.x, pl.z, b.x, b.z, 30000);
          if (way && way.length > 1) { auto = { pts: way, i: 1, fast: d > 5 }; return; }
        }
      }
    } else if (e.moving) follow.key = null;
    if (d > 2.7 || (e.moving && d > 2.0)) {
      follow.next = (follow.next || 0) - dt;
      if (follow.next <= 0) {
        follow.next = 0.45;
        // walk toward where they are now and stop a step and a half short
        var nav = wt.plan.nav, path = nav.path(pl.x, pl.z, e.x, e.z, 30000);
        if (!path || path.length < 2) { var bx = e.x - Math.sin(e.ry) * 1.5, bz = e.z - Math.cos(e.ry) * 1.5, cell = nav.nearestOpen(bx, bz, 8); if (cell) path = nav.path(pl.x, pl.z, nav.cx(cell[0]), nav.cz(cell[1]), 30000); }
        if (path && path.length > 1) {
          var last = path[path.length - 1], prev = path[path.length - 2], lx = last[0] - prev[0], lz = last[1] - prev[1], ll = Math.sqrt(lx * lx + lz * lz);
          if (ll > 1.5) path[path.length - 1] = [last[0] - lx / ll * 1.4, last[1] - lz / ll * 1.4]; else if (path.length > 2) path.pop();
          auto = { pts: path, i: 1, fast: d > 5 };
        }
      }
    } else if (!e.moving) {
      pl.ry = OS.dampAngle(pl.ry, Math.atan2(ddx, ddz), 6, dt);
    }
    // the view swings round slowly so the person stays ahead of the avatar
    eyesOn(e, ddx, ddz, dt);
  }
  function eyesOn(e, ddx, ddz, dt) {
    var d = Math.sqrt(ddx * ddx + ddz * ddz), v = fp ? 2.6 : 1.6;
    if (!follow.swing || d < (fp ? 0.8 : 1.3) || locked || npointers) return;
    g.yaw = OS.dampAngle(g.yaw, Math.atan2(-ddx, -ddz), v, dt);
    if (fp && OS.Sight) g.pitch += (OS.clamp(Math.atan2(EYE - OS.Sight.face(e) + 0.02, d), lim.pmin, lim.pmax) - g.pitch) * (1 - Math.exp(-v * dt));     // and at the height of their eyes
  }
  /* The avatar walks behind a live thing that is not a person of the simulation: obj = { tile, x, z, ry, moving }, kept up to
     date by its owner. Across floors the avatar takes the stairs after it. opts.swing false: the view is not turned for it. */
  C.lead = function (obj, opts) {
    follow.obj = obj || null; follow.swing = !(opts && opts.swing === false) || !obj; follow.t = 0; follow.next = 0;
    if (!obj) auto = null;
    OS.bus.emit('walk:state', C.walkState());
  };
  C.led = function () { return follow.obj; };
  /* seconds since the view was last turned by hand (mouse, drag or keys): what turns the view by itself waits for it */
  C.sinceLook = function () { return (performance.now() - lookAt) / 1000; };
  C.follow = function (id) {
    follow.id = id == null ? null : +id; follow.t = 0; follow.next = 0; follow.swing = true; follow.key = null;
    OS.bus.emit('walk:state', C.walkState());
  };
  /* a close shot over a person's shoulder at their desk. o.hands: somebody who works with their hands, filmed from where face and hands
     are in sight, and along when they walk on (watch). null goes back to what was before. */
  C.deskView = function (id, o) {
    if (id == null) {
      if (!cine) return;
      kind = cine.kind; lim = cine.lim; fp = cine.fp;
      for (var k in cine.g) g[k] = cine.g[k];
      cine = null;
      return;
    }
    var e = OS.Sim.ents[id], t = e && R().tile(e.tile); if (!t) return;
    if (!cine) cine = { kind: kind, lim: lim, fp: fp, g: { tx: g.tx, ty: g.ty, tz: g.tz, yaw: g.yaw, pitch: g.pitch, dist: g.dist } };
    kind = 'cine'; lim = { dmin: 1, dmax: 30, pmin: 0.05, pmax: 1.5 };
    cine.who = o && o.hands && OS.Sight ? +id : null; cine.at = null; cine.next = 0; if (cine.who != null) { watch(0); return; }
    var h = !e.at ? e.home : isFinite(e.at.x) ? e.at : e, x = t.x + h.x, z = t.z + h.z, ry = h.ry || 0;      // whoever is on their rounds has a place without a desk: where they stand
    var yaw = ry + PI + 0.42;
    while (yaw - s.yaw > PI) yaw -= 2 * PI; while (yaw - s.yaw < -PI) yaw += 2 * PI;
    g.tx = x + Math.sin(ry) * 0.55; g.tz = z + Math.cos(ry) * 0.55; g.ty = t.y + 1.02;
    g.yaw = yaw; g.pitch = 0.36; g.dist = 3.3;
  };
  function watch(dt) {
    var e = OS.Sim.ents[cine.who], t = e && R().tile(e.tile); if (!t || !isFinite(e.x + e.z)) return;
    var at = e.tile + ' ' + e.x.toFixed(1) + ' ' + e.z.toFixed(1) + ' ' + (e.ry || 0).toFixed(1); cine.next -= dt;
    g.tx = t.x + e.x; g.tz = t.z + e.z; g.ty = t.y + 1.02;
    if (cine.at === at || cine.next > 0) return;
    var b = OS.Sight.round(t.plan, e, onTile(e.tile).filter(function (o) { return o !== e; }), !!R().walls, e.moving ? g.yaw : null);
    cine.at = at; cine.next = 0.6; if (b) { g.yaw = nearYaw(b.yaw); g.pitch = b.pitch; g.dist = b.dist; }
  }
  C.walkTo = function (x, z) {
    var pl = OS.Sim.player, plan = OS.layout.tiles[pl.tile];
    if (!plan || !plan.nav || !plan.nav.nearestOpen(x, z, 4) || !mv.grounded) return false;
    var path = plan.nav.path(pl.x, pl.z, x, z, 30000);
    if (!path || path.length < 2) return false;
    auto = { pts: path, i: 1 };
    return true;
  };

  /* Mouse look, direct: the view turns by exactly as much as the mouse moves and rests when the mouse rests, as in a
     first-person game. There is no still zone and no speed that depends on where the cursor is. Crossing the part of
     the screen the panels leave free turns the view by LOOK.span, whatever the window's size, within LOOK.min and
     LOOK.max radians a pixel. Only the captured mouse looks around; a free cursor leaves the view alone. */
  var LOOK = { span: 3.84, min: 0.0028, max: 0.0052, tilt: 0.55 };     // 220 degrees across; 0.16 to 0.30 degrees a pixel; up and down at 55% of sideways
  function freeBox() {
    var z = R().size(), fw = Math.max(120, z.w - inset.left - inset.right), fh = Math.max(120, z.h - inset.top - inset.bottom);
    return { w: fw, h: fh, cx: inset.left + fw / 2, cy: inset.top + fh / 2 };
  }
  function lookBy(dx, dy) {
    if (!dx && !dy) return;
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable)) return;        // writing a question: the view holds still
    if (blocked() || document.body.classList.contains('is-laptop')) return;
    var k = OS.clamp(LOOK.span / freeBox().w, LOOK.min, LOOK.max) * (fp ? 0.6 : 1), p0 = g.pitch;     // through the eyes everything is nearer, so a little less
    g.yaw -= dx * k; s.yaw -= dx * k;                                  // mouse to the right: look to the right. Straight into the view, no easing
    g.pitch = OS.clamp(g.pitch + dy * k * LOOK.tilt, lim.pmin, lim.pmax); s.pitch += g.pitch - p0;
    follow.t = Math.max(follow.t, 1.5);                                // looking around by hand pauses the auto follow
    lookAt = performance.now();
  }
  function lookOff() { look.active = false; look.inside = false; }
  /* The pointer of the captured mouse: clicks go to what is under it. Through the eyes it is the middle of the view.
     From behind, the middle is the player's own back, so it sits above the head, on the floor a few steps ahead;
     tilting the view moves that spot nearer or further. */
  var aimEl = null, aimKey = '';
  C.aimPoint = function () { var b = freeBox(); return { x: b.cx, y: fp ? b.cy : b.cy - b.h * 0.24 }; };
  function placeAim() {
    if (!aimEl) return;
    var on = locked && kind === 'walk';
    if (!on) { if (!aimEl.hidden) { aimEl.hidden = true; aimKey = ''; } return; }
    var p = C.aimPoint(), key = Math.round(p.x) + ':' + Math.round(p.y);
    if (key !== aimKey) { aimKey = key; aimEl.style.left = Math.round(p.x) + 'px'; aimEl.style.top = Math.round(p.y) + 'px'; }
    if (aimEl.hidden) aimEl.hidden = false;
  }
  C.aimHot = function (on) { if (aimEl) aimEl.classList.toggle('is-hot', !!on); };

  C.step = function (dt) {
    placeAim();
    if (kind === 'walk') {
      if (locked) {
        if (blocked() || document.body.classList.contains('is-laptop')) unlock();
        else if ((lockHover += dt) > 0.12 && C.onAim) { lockHover = 0; C.onAim(); }
      }
      stepWalk(dt);
    }
    else {
      if (prompt) setPrompt(null);
      if (kind === 'cine') return;
      var px = (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0), py = (keys.arrowdown ? 1 : 0) - (keys.arrowup ? 1 : 0);
      if (px || py) pan(-px * 620 * dt, -py * 620 * dt);
      if (keys.q) g.yaw -= dt * 1.6;
      if (keys.e) g.yaw += dt * 1.6;
    }
  };

  /* ------------------------------------------------------------------ input */
  function typing(e) { var t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }
  function blocked() { return OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen(); }
  var locked = false, lockFails = 0, lockHow = '', lockTells = false, lockHover = 0, lockLeft = -1e9, lockWait = 0, lockAgain = false;
  /* how: 'hand' = L or the button, 'esc' = the Esc key, '' = by itself on a step or a click on the scene */
  C.lockPointer = function (how, again) {
    if (!canvas || !canvas.requestPointerLock) return false;
    lockHow = how || ''; lockTells = false; lockAgain = !!again; clearTimeout(lockWait);
    try { var r = canvas.requestPointerLock(); if (r && r.catch) { lockTells = true; r.catch(refused); } } catch (e) { return false; }
    return true;
  };
  /* The browser said no. Where it always will (a frame without the permission, or three times without a good reason) the page says
     so and dragging turns the view. Right after Esc, to the Esc key itself and while another window is in front every browser says
     no for the moment: that does not count, the next step or click on the scene asks again. Chrome gives both a SecurityError; only
     the time and its words ("... after the user has exited the lock") tell them apart. */
  function refused(e) {
    var why = e && e.name || '', how = lockHow, was = lockFails, since = performance.now() - lockLeft, early = since < 1400 || /exited/i.test(e && e.message || '');
    var never = why === 'NotSupportedError' || (why === 'SecurityError' && !early);
    lockHow = '';
    if (never) lockFails = 3; else if (how !== 'esc' && since > 2500 && why !== 'WrongDocumentError') lockFails++;
    var sel = OS.state.selectedId;
    if (!never && early && !lockAgain && (how || look.on) && mayLock()) {      // too soon after Esc: once more when the browser allows it again, unless somebody else is picked meanwhile
      lockWait = setTimeout(function () { if (mayLock() && OS.state.selectedId === sel) C.lockPointer(how, true); }, since < 1400 ? 1420 - since : 1300); return;
    }
    if (how || (lockFails >= 3 && was < 3)) OS.bus.emit('walk:lockrefused', { never: lockFails >= 3 });
    OS.bus.emit('walk:state', C.walkState());
  }
  function unlock() { if (locked) { try { document.exitPointerLock(); } catch (e) { /* ignore */ } } }
  /* The mouse is captured without being asked as soon as the player walks or clicks the scene, as in a first-person
     game: only then can the view keep turning past the edge of the screen. Not while shadowing (that conversation
     needs the cursor), not under a panel or the laptop, not on touch screens, and not after the browser said no
     three times in a row. Esc frees the mouse; so does picking a person, whose card needs the cursor. */
  C.capture = function () {
    return look.on && lockFails < 3 && mayLock() ? C.lockPointer('') : false;
  };
  function mayLock() { var c = document.body.classList; return kind === 'walk' && !locked && !OS.isTouch() && !blocked() && !c.contains('is-shadowing') && !c.contains('is-buddy') && !c.contains('is-laptop'); }

  C.attach = function (cv, uiRoot) {
    canvas = cv;
    cv.style.touchAction = 'none';
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('pointerlockerror', function () { if (!lockTells) refused(); });      // browsers that give no reason
    OS.bus.on('shadow:ended', function () { setTimeout(function () { OS.bus.emit('walk:state', C.walkState()); }, 0); });      // the menu shows the walking switches again
    document.addEventListener('pointerlockchange', function () {
      var was = locked; locked = document.pointerLockElement === cv; lookOff();
      if (locked && !was && !lockHow && /\bis-(shadowing|buddy)\b/.test(document.body.className)) { unlock(); return; }      // granted a moment too late: a talk has begun, which needs the cursor
      if (locked) { lockFails = 0; clearTimeout(lockWait); } else if (was) lockLeft = performance.now();
      OS.bus.emit('walk:lock', { locked: locked }); OS.bus.emit('walk:state', C.walkState());
    });
    OS.bus.on('person:selected', function (m) { if (m && m.id != null) unlock(); });      // their card and its buttons need the cursor
    OS.bus.on('shadow:started', unlock);
    try { look.on = OS.store.get('lockmouse', true) !== false; fp = OS.store.get('firstperson', true) !== false; } catch (e) { look.on = true; }
    document.addEventListener('mousemove', function (e) {
      if (!locked || kind !== 'walk') return;
      lookBy(e.movementX || 0, e.movementY || 0);
      if (C.onAim) C.onAim();                                              // whoever the view is turned to lights up: that is the aim, no cross needed
    });
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button > 2) return;
      if (locked) return;
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      lookOff();
      if (C.onPress) C.onPress();
      // a second press right after a click, held down: dragging now turns the view instead of moving it
      var nowT = performance.now(), turnDrag = e.button === 0 && (kind === 'orbit' || kind === 'top') && nowT - lastTap.t < 380 && Math.abs(e.clientX - lastTap.x) < 28 && Math.abs(e.clientY - lastTap.y) < 28;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: nowT, btn: e.button, mod: e.shiftKey || e.altKey || e.ctrlKey || e.metaKey, moved: 0, turn: turnDrag };
      if (turnDrag) { lastTap.t = -9999; cv.style.cursor = 'grabbing'; }
      npointers = Object.keys(pointers).length;
      gesture = npointers === 2 ? twoStart() : null;
      C.idle = false;
    });
    cv.addEventListener('pointermove', function (e) {
      var p = pointers[e.pointerId], rect = cv.getBoundingClientRect();
      if (!p) {
        if (e.pointerType === 'mouse' && !locked) {
          // A free cursor does not move the view (the owner's rule: only the captured mouse looks around), so that
          // going to a button or a person leaves the scene where it is. Esc, a walk key or a click on the scene captures.
          if (C.onHover) hoverAt(e.clientX - rect.left, e.clientY - rect.top);
        }
        return;
      }
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
      if (kind === 'cine') return;
      if (npointers === 1) {
        if (p.moved < 4) return;
        var turn = p.btn === 2 || p.btn === 1 || p.mod || p.turn;
        if (kind === 'walk') rotate(dx, dy);
        else if (turn) rotate(dx, dy);
        else pan(dx, dy);
      } else if (npointers === 2 && gesture) twoMove();
    });
    function up(e) {
      var p = pointers[e.pointerId]; if (!p) return;
      delete pointers[e.pointerId]; npointers = Object.keys(pointers).length; gesture = null;
      var rect = cv.getBoundingClientRect(), wasClick = npointers === 0 && p.moved < 7 && performance.now() - p.t < 600 && p.btn === 0;
      if (p.turn) {
        cv.style.cursor = '';
        // a plain double-click (no drag) zooms in on that spot, as on a map
        if (wasClick) zoomAt(0.58, e.clientX - rect.left, e.clientY - rect.top);
        return;
      }
      if (wasClick) {
        lastTap.t = performance.now(); lastTap.x = e.clientX; lastTap.y = e.clientY;
        if (C.onClick) C.onClick(e.clientX - rect.left, e.clientY - rect.top, e);
      }
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('click', function (e) { if (locked && C.onClick) { var b = freeBox(); C.onClick(b.cx, b.cy, e); } });
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      var rect = cv.getBoundingClientRect(), d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      zoomAt(Math.exp(OS.clamp(d, -240, 240) * (e.ctrlKey ? 0.009 : 0.0016)), e.clientX - rect.left, e.clientY - rect.top);
      C.idle = false;
    }, { passive: false });
    cv.addEventListener('pointerleave', function () { lookOff(); if (C.onHover) C.onHover(null); });

    window.addEventListener('keydown', function (e) {
      if (typing(e) || blocked() || e.metaKey || e.ctrlKey || e.altKey) return;
      var k = e.key.toLowerCase();
      if (k === 'shift') { keys.shift = true; return; }
      if (k === ' ' || k === 'spacebar') {
        if (kind === 'walk') { e.preventDefault(); if (!e.repeat) { space(); C.capture(); } keys.space = true; }
        return;
      }
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) {
        if (k === 'e' && kind === 'walk') { if (!e.repeat) C.use(e.shiftKey); e.preventDefault(); return; }
        if ((k === 'w' || k === 'a' || k === 's' || k === 'd') && kind !== 'walk') return;
        if ((k === 'w' || k === 'arrowup') && kind === 'walk' && !e.repeat) {
          var now = performance.now();
          if (now - mv.lastFwd < 320 && !mv.sprint) { mv.sprint = true; OS.bus.emit('walk:state', C.walkState()); }
          mv.lastFwd = now;
        }
        keys[k] = true; if (k.indexOf('arrow') === 0) e.preventDefault();
        if (kind === 'walk' && !e.repeat) C.capture();
      } else if (k === '+' || k === '=') C.command('zoomIn');
      else if (k === '-' || k === '_') C.command('zoomOut');
      else if (k === 'f' && kind !== 'walk') C.command('fit');
      else if ((k === 'f' || k === 'v') && kind === 'walk' && !e.repeat) C.setFirstPerson(!fp);                   // F for first person; V as in many games
      else if (k === 'l' && kind === 'walk' && !e.repeat && !document.body.classList.contains('is-laptop')) C.setMouseLook(!locked);   // L for lock
    });
    window.addEventListener('keyup', function (e) {
      var k = e.key.toLowerCase();
      if (k === 'shift') keys.shift = false;
      else if (k === ' ' || k === 'spacebar') keys.space = false;
      else {
        keys[k] = false;
        if ((k === 'w' || k === 'arrowup') && mv.sprint && !keys.w && !keys.arrowup) { mv.sprint = false; OS.bus.emit('walk:state', C.walkState()); }
      }
    });
    window.addEventListener('blur', function () { keys = {}; mv.sprint = false; btn.up = btn.down = false; lookOff(); });

    // on-screen controls for touch screens: a stick, Use, and a small pad to jump, fly, go down and change the view
    if (uiRoot) {
      joy.el = document.createElement('div'); joy.el.className = 'stage-joy'; joy.el.hidden = true;
      joy.knob = document.createElement('div'); joy.knob.className = 'stage-joy__knob'; joy.el.appendChild(joy.knob);
      joy.el.setAttribute('aria-label', 'Walk');
      uiRoot.appendChild(joy.el);
      var jmove = function (e) {
        var r = joy.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, m = r.width / 2 - 14;
        var x = (e.clientX - cx) / m, y = (e.clientY - cy) / m, l = Math.sqrt(x * x + y * y);
        var over2 = l > 1.25 ? 1.75 : 1;                          // pushing past the rim runs
        if (l > 1) { x /= l; y /= l; }
        joy.x = x * over2; joy.y = y * over2; joy.knob.style.transform = 'translate(' + x * m + 'px,' + y * m + 'px)';
      };
      joy.el.addEventListener('pointerdown', function (e) { joy.id = e.pointerId; joy.el.setPointerCapture(e.pointerId); jmove(e); e.preventDefault(); });
      joy.el.addEventListener('pointermove', function (e) { if (joy.id === e.pointerId) jmove(e); });
      var jend = function (e) { if (joy.id !== e.pointerId) return; joy.id = null; joy.x = 0; joy.y = 0; joy.knob.style.transform = ''; };
      joy.el.addEventListener('pointerup', jend); joy.el.addEventListener('pointercancel', jend);
      aimEl = document.createElement('div'); aimEl.className = 'stage-aim'; aimEl.hidden = true; aimEl.setAttribute('aria-hidden', 'true'); uiRoot.appendChild(aimEl);
      useBtn = document.createElement('button'); useBtn.type = 'button'; useBtn.className = 'stage-use'; useBtn.textContent = 'Use'; useBtn.hidden = true;
      useBtn.addEventListener('click', function () { C.use(false); });
      uiRoot.appendChild(useBtn);
      pad = document.createElement('div'); pad.className = 'stage-pad'; pad.hidden = true;
      var mk = function (label, cls, down, upFn, title) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'stage-pad__btn ' + cls; b.textContent = label; b.title = title; b.setAttribute('aria-label', title);
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } down(); });
        var end = function () { if (upFn) upFn(); };
        b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
        pad.appendChild(b); return b;
      };
      mk('Up', 'is-up', function () { space(); btn.up = true; }, function () { btn.up = false; }, 'Jump. Double tap to fly, hold to rise');
      mk('Down', 'is-down', function () { btn.down = true; }, function () { btn.down = false; }, 'Hold to sink while flying');
      mk('View', 'is-view', function () { C.setFirstPerson(!fp); }, null, 'Switch between first and third person');
      uiRoot.appendChild(pad);
    }
  };
  C.showStick = function (on) {
    var touch = OS.isTouch();
    if (joy.el) joy.el.hidden = !(on && touch);
    if (pad) pad.hidden = !(on && touch);
    if (useBtn && !on) useBtn.hidden = true;
    if (!on) { joy.x = 0; joy.y = 0; btn.up = btn.down = false; if (locked) { try { document.exitPointerLock(); } catch (e) { /* ignore */ } } }
  };

  var hoverQueued = false, hx = 0, hy = 0;
  function hoverAt(x, y) { hx = x; hy = y; if (hoverQueued) return; hoverQueued = true; requestAnimationFrame(function () { hoverQueued = false; if (C.onHover) C.onHover({ x: hx, y: hy }); }); }

  function two() { var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]]; return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x) }; }
  function twoStart() { for (var id in pointers) pointers[id].moved = 99; return two(); }
  function twoMove() {
    var n = two(), rect = canvas.getBoundingClientRect();
    if (gesture.d > 10 && n.d > 10) zoomAt(gesture.d / n.d, n.cx - rect.left, n.cy - rect.top);
    var da = n.ang - gesture.ang; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI;
    g.yaw -= da; s.yaw = g.yaw;
    if (kind !== 'walk') pan(n.cx - gesture.cx, n.cy - gesture.cy);
    s.dist = g.dist;
    gesture = n;
  }
})();
