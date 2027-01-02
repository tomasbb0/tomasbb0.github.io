/* Cutaway: Buddy, the robot that shows you round the company.
   A tour in chapters: the company, its leaders, one chapter for each department with every workflow, the outside
   parties, the wrap-up. Buddy goes ahead, up and down the real stairs, and you walk behind; the people it presents get up,
   turn to you and answer in their own voices; the documents of a workflow fly while it is explained.
   What is said, by whom and where comes from js/ui/buddy-script.js (OS.BuddyScript.build(world), built once at every start;
   the data shape is in the last section of docs/CONTRACT-2.md). This file plays it.

     OS.Buddy.available()             is there a script to play?
     OS.Buddy.start(o)                begin in the company that is open. o { chapter: id or index, step }
     OS.Buddy.open(orgId, size, o)    enter a company and begin there (from the start map)
     OS.Buddy.stop()                  end it: everything is put back as it was
     OS.Buddy.active()                is a tour running?           OS.Buddy.state()      where it is (for tests)
     OS.Buddy.jump(chapter, step)     go to a chapter at once      OS.Buddy.next()  prev()  pause(on)
     OS.Buddy.set(name, value)        'speed' 0.75 to 2, 'follow', 'gaze', 'voice': kept in the store under buddy.*
     OS.Buddy.insets()                how much of the screen the panel covers (js/hud.js asks)
   Emits 'buddy:started', 'buddy:step', 'buddy:ended'. A button anywhere with data-buddy="<orgId>" or data-buddy="here"
   starts a tour.

   Part 1 the robot, Part 2 its way through the building, Part 3 the people it presents and the view, Part 4 the tour
   (steps, words and voice), Part 5 the panel, Part 6 start, end and events. Every other module is optional. */
(function (root) {
  'use strict';
  var OS = root.OS, doc = root.document, T = root.THREE, PI = Math.PI;
  if (!OS || !OS.bus || !doc) return;
  var Buddy = (OS.Buddy = OS.Buddy || {});
  var S = null;                                                        // the tour that is running

  function has(mod, fn) { return !!(OS[mod] && typeof OS[mod][fn] === 'function'); }
  /* every hook into another module is optional: a missing one is skipped and the tour goes on */
  function hook(mod, fn) {
    if (!has(mod, fn)) return undefined;
    try { return OS[mod][fn].apply(OS[mod], Array.prototype.slice.call(arguments, 2)); }
    catch (e) { if (root.console) console.error('[buddy] OS.' + mod + '.' + fn, e); return undefined; }
  }
  function storeGet(k, d) { try { return OS.store ? OS.store.get(k, d) : d; } catch (e) { return d; } }
  function storeSet(k, v) { try { if (OS.store) OS.store.set(k, v); } catch (e) { /* no storage */ } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function damp(a, b, rate, dt) { return a + (b - a) * (1 - Math.exp(-rate * dt)); }
  function wrap(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  function dampAngle(a, b, rate, dt) { return a + wrap(b - a) * (1 - Math.exp(-rate * dt)); }
  function calm() { return !!(OS.reducedMotion && OS.reducedMotion()); }
  function esc(s) { return OS.esc ? OS.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  /* ====================================================================================================
     Part 1. The robot: flat-coloured prisms and boxes, 1.4 m tall, floating. Its face is a screen with two eyes that
     blink and a mouth of bars that move with the words. Its own small group in the scene, in its own materials, so that
     it stays solid when the building turns to glass. It looks along +z.
     ==================================================================================================== */
  var COLORS = {
    light: { shell: '#FCFDFE', shell2: '#D5DFE8', dark: '#22384C', face: '#0F1D2A', glow: '#19A7DB', eye: '#8DEBFF', doc: '#C40F78' },
    dark: { shell: '#E4EEF6', shell2: '#8FA9BE', dark: '#1B3850', face: '#050D15', glow: '#6FD6FF', eye: '#A8F1FF', doc: '#FF5CB6' }
  };
  var bot = null;                                                      // the parts, made at the first tour and kept
  var BARS = 7;

  /* a box with cut corners, seen from the front: w by h, d deep, c the cut */
  function chamfer(w, h, d, c) {
    var s = new T.Shape(), x = w / 2, y = h / 2;
    s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.lineTo(x, -y + c); s.lineTo(x, y - c); s.lineTo(x - c, y); s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c); s.closePath();
    var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
  }
  function buildBot() {
    if (bot) return bot;
    if (!T || !OS.Render || !OS.Render.scene) return null;
    var L = function () { return new T.MeshLambertMaterial({ flatShading: true }); }, B = function (o) { return new T.MeshBasicMaterial(o || {}); };
    var m = { shell: L(), shell2: L(), dark: L(), face: B(), glow: B(), eye: B(), heart: B(), halo: B({ transparent: true, opacity: 0.2, depthWrite: false }) };
    var g = new T.Group(), lift = new T.Group(), head = new T.Group(), b = { group: g, lift: lift, head: head, m: m, bars: [], back: [], theme: '' };
    function add(parent, geo, mat, x, y, z, shade) { var q = new T.Mesh(geo, mat); q.position.set(x || 0, y || 0, z || 0); q.castShadow = !!shade; parent.add(q); return q; }
    g.name = 'buddy'; g.visible = false; g.add(lift);
    b.halo = add(g, new T.CircleGeometry(0.34, 16), m.halo, 0, 0.03, 0); b.halo.rotation.x = -PI / 2; b.halo.renderOrder = 3;
    // the hover: a small cone with a ring of light round it
    add(lift, new T.CylinderGeometry(0.17, 0.07, 0.13, 8), m.dark, 0, 0.225, 0, true);
    b.ring = add(lift, new T.CylinderGeometry(0.205, 0.185, 0.035, 8), m.glow, 0, 0.3, 0);
    // the body and its shoulders, the light on the chest
    add(lift, new T.CylinderGeometry(0.27, 0.2, 0.4, 8), m.shell, 0, 0.515, 0, true);
    add(lift, new T.CylinderGeometry(0.15, 0.27, 0.085, 8), m.shell2, 0, 0.757, 0, true);
    b.heart = add(lift, chamfer(0.12, 0.05, 0.03, 0.015), m.heart, 0, 0.6, 0.243); b.heart.rotation.x = -0.16;
    add(lift, new T.CylinderGeometry(0.06, 0.06, 0.08, 8), m.dark, 0, 0.83, 0);
    // the head turns by itself: a cut box, the screen in front, a light on each side, an aerial
    head.position.set(0, 0.86, 0); lift.add(head);
    add(head, chamfer(0.58, 0.42, 0.34, 0.09), m.shell, 0, 0.21, 0, true);
    add(head, chamfer(0.5, 0.33, 0.02, 0.07), m.face, 0, 0.21, 0.175);
    [-1, 1].forEach(function (k) {
      var ear = add(head, new T.CylinderGeometry(0.075, 0.075, 0.035, 8), m.shell2, k * 0.305, 0.21, 0); ear.rotation.z = PI / 2;
      var li = add(head, new T.CylinderGeometry(0.042, 0.042, 0.012, 8), m.glow, k * 0.326, 0.21, 0); li.rotation.z = PI / 2;
    });
    add(head, new T.BoxGeometry(0.018, 0.1, 0.018), m.dark, 0, 0.465, -0.04);
    b.tip = add(head, new T.OctahedronGeometry(0.036), m.glow, 0, 0.54, -0.04);
    b.eyes = [-1, 1].map(function (k) { return add(head, chamfer(0.075, 0.115, 0.012, 0.02), m.eye, k * 0.115, 0.255, 0.19); });
    var bar = new T.BoxGeometry(0.02, 1, 0.012);
    for (var i = 0; i < BARS; i++) b.bars.push(add(head, bar, m.eye, (i - (BARS - 1) / 2) * 0.034, 0.12, 0.19));
    // seen from behind, while it leads the way: the same mouth as a small wave, so that one sees it speak
    add(head, chamfer(0.3, 0.12, 0.01, 0.035), m.face, 0, 0.21, -0.174);
    for (i = 0; i < 5; i++) b.back.push(add(head, bar, m.glow, (i - 2) * 0.045, 0.21, -0.183));
    // two arms, hung at the shoulders; one of them points
    b.arms = [-1, 1].map(function (k) {
      var a = new T.Group(); a.position.set(k * 0.315, 0.715, 0); lift.add(a);
      add(a, new T.CylinderGeometry(0.052, 0.052, 0.07, 8), m.dark, 0, 0, 0).rotation.z = PI / 2;
      add(a, chamfer(0.075, 0.25, 0.085, 0.02), m.shell, 0, -0.15, 0, true);
      add(a, chamfer(0.085, 0.085, 0.095, 0.025), m.shell2, 0, -0.315, 0, true);
      return { g: a, side: k, x: 0.12, z: k * 0.12 };
    });
    OS.Render.scene.add(g);
    bot = b; paintBot();
    return b;
  }
  function paintBot() {
    if (!bot) return;
    var th = OS.theme && OS.theme() === 'dark' ? 'dark' : 'light', c = COLORS[th];
    bot.theme = th;
    for (var k in bot.m) if (c[k]) bot.m[k].color.set(c[k]);
    bot.m.halo.color.set(c.glow); bot.m.heart.color.set(S && S.showing ? c.doc : c.glow);
    bot.m.halo.opacity = th === 'dark' ? 0.3 : 0.2;
  }
  /* Seen from behind it passes right before the lens where a staircase turns back: there it fades instead of filling the picture. k: 1 = all of it */
  function fadeBot(k) {
    if (bot.fade === k) return; bot.fade = k;
    for (var n in bot.m) if (n !== 'halo') { var m = bot.m[n], on = k < 1; if (m.transparent !== on) { m.transparent = on; m.needsUpdate = true; } m.opacity = k; }
  }
  /* how wide the mouth is open at a place of the line: vowels open it, consonants half, a space closes it */
  function mouthAt(text, i) {
    var c = text.charAt(i).toLowerCase();
    if (!c || /[\s.,;:?!]/.test(c)) return 0.05;
    return /[aeiouy]/.test(c) ? 1 : /[mbpf]/.test(c) ? 0.12 : 0.5;
  }
  /* the pose of this frame. p { x, y, z, ry, lift, headYaw, headPitch, move 0..1, talk 0..1, point: null | { side, yaw, pitch }, t } */
  function poseBot(p, dt) {
    var b = bot, t = p.t, still = calm(), i;
    b.group.position.set(p.x, p.y, p.z); b.group.rotation.y = p.ry;
    b.lift.position.y = (p.lift || 0) + (still ? 0 : Math.sin(t * 2.1) * 0.022);
    b.lean = damp(b.lean || 0, p.move * 0.16, 6, dt); b.lift.rotation.x = b.lean;                      // it leans into the way it goes
    b.head.rotation.y = p.headYaw; b.head.rotation.x = p.headPitch - b.lean;
    b.head.rotation.z = still ? 0 : Math.sin(t * 0.7) * 0.03 + (p.talk > 0.05 ? Math.sin(t * 2.7) * 0.035 : 0);
    // eyes: a blink every few seconds, sometimes two; a smile makes them a little lower
    var cyc = (t * 0.8 + 0.4) % 3.1, blink = cyc < 0.1 || (cyc > 0.26 && cyc < 0.34 && Math.floor(t * 0.8 / 3.1) % 3 === 0) ? 0.1 : 1;
    b.lid = damp(b.lid == null ? 1 : b.lid, blink * (p.glad ? 0.72 : 1), 38, dt);
    b.eyes.forEach(function (e, k) { e.scale.y = Math.max(0.06, b.lid); e.position.x = (k ? 1 : -1) * 0.115 + clamp(p.glance || 0, -1, 1) * 0.022; });
    // mouth: a smile of bars at rest, a wave while it speaks
    b.open = damp(b.open || 0, p.talk, 22, dt);
    for (i = 0; i < BARS; i++) {
      var u = (i - (BARS - 1) / 2) / ((BARS - 1) / 2), w = b.open * (0.45 + 0.55 * Math.abs(Math.sin(t * 13 + i * 1.7))) * (1 - 0.45 * u * u);
      b.bars[i].scale.y = 0.02 + w * 0.085; b.bars[i].position.y = 0.112 + u * u * 0.03 * (1 - Math.min(1, b.open * 2));
    }
    for (i = 0; i < b.back.length; i++) b.back[i].scale.y = 0.014 + b.open * 0.06 * Math.abs(Math.sin(t * 11 + i * 1.3));
    // arms: they hang, swing a little while it speaks, and one points
    b.arms.forEach(function (a) {
      var ax = 0.12 + p.move * 0.45, az = a.side * 0.14, q = p.point;
      if (p.talk > 0.02 || p.gesture) { ax = -0.55 - 0.35 * Math.sin(t * 2.3 + a.side) * (still ? 0 : 1); az = a.side * 0.3; }
      if (q && q.side === a.side) { ax = -PI / 2 + q.pitch; az = 0; a.ty = q.yaw; } else a.ty = 0;
      a.x = damp(a.x, ax, 7, dt); a.z = damp(a.z, az, 7, dt); a.y = dampAngle(a.y || 0, a.ty, 7, dt);
      a.g.rotation.order = 'YXZ'; a.g.rotation.set(a.x, a.y, a.z);
    });
    b.tip.rotation.y = t * 1.6; b.tip.scale.setScalar(1 + (p.talk > 0.05 ? 0.25 * Math.abs(Math.sin(t * 6)) : 0));
    b.ring.scale.set(1 + 0.05 * Math.sin(t * 4.2), 1, 1 + 0.05 * Math.sin(t * 4.2));
  }

  /* ====================================================================================================
     Part 2. The way: a route over the floors (OS.Nav) and the staircases (OS.Render.stairPath), walked at an even pace
     that waits for the visitor. S.me is Buddy as the camera's walker sees it: { tile, x, z, y, ry, moving }.
     ==================================================================================================== */
  var PACE = 3.6, PACE_MAX = 4.7, AHEAD = 2.7;                         // metres a second, the avatar's own walk (js/camera.js); Buddy keeps this many metres ahead of it
  var MAX_STAIRS = 3;                                                  // more floors than that at once: by lift
  var CLIMB = 2.7, CORNER = 1.9;                                       // the visitor's pace on a staircase behind Buddy, and on its landings, where the view turns half round
  var LEASH = 6.2, PATIENCE = 9;                                       // metres it lets the visitor fall behind; seconds before it fetches them
  var GROUND = -0.3;

  function planOf(tile) { return OS.layout ? OS.layout.tiles[tile] : null; }
  function isFloor(plan) { return !!plan && plan.type === 'floor'; }
  function player() { return OS.Sim && OS.Sim.player; }
  function dist(ax, az, bx, bz) { return Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz)); }
  function line(pts) {                                                 // the length of a way, point by point
    var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + dist(pts[i].x, pts[i].z, pts[i - 1].x, pts[i - 1].z)); return L;
  }
  function at(pts, len, s, out) {
    var k = 0, n = pts.length; while (k < n - 2 && s > len[k + 1]) k++;
    var a = pts[k], b = pts[Math.min(n - 1, k + 1)], l = len[k + 1] - len[k], u = l > 1e-6 ? clamp((s - len[k]) / l, 0, 1) : 1;
    out.x = a.x + (b.x - a.x) * u; out.z = a.z + (b.z - a.z) * u; out.y = (a.y || 0) + ((b.y || 0) - (a.y || 0)) * u; return out;
  }
  function floorLeg(plan, x, z, tx, tz) {
    var p = plan.nav && plan.nav.path(x, z, tx, tz, 60000); if (!p || !p.length) return null;
    var pts = [{ x: x, z: z }]; for (var i = 1; i < p.length; i++) pts.push({ x: p[i][0], z: p[i][1] });
    if (plan.nav.openAt(tx, tz)) { if (pts.length > 1) pts.pop(); pts.push({ x: tx, z: tz }); }
    return { tile: plan.tile, pts: pts, len: line(pts) };
  }
  /* legs from one place to another, or null when only a jump gets there (another part of town, too many floors, no way through) */
  function route(from, to) {
    var a = planOf(from.tile), b = planOf(to.tile), legs = [], x = from.x, z = from.z, i, l;
    if (!isFloor(a) || !isFloor(b)) return null;
    if (a !== b) {
      if (Math.abs(a.index - b.index) > MAX_STAIRS || !has('Render', 'stairPath')) return null;
      var up = b.index > a.index;
      for (i = a.index; i !== b.index; i += up ? 1 : -1) {
        var lower = up ? i : i - 1, sp = OS.Render.stairPath(lower); if (!sp) return null;
        var P = sp.pts, foot = up ? P[0] : P[P.length - 1], out = up ? P[P.length - 1] : P[0];
        l = floorLeg(OS.layout.floors[i], x, z, foot.x, foot.z); if (!l) return null;
        l.pts.push({ x: foot.x, z: foot.z }); l.len = line(l.pts); legs.push(l);
        legs.push({ stairs: lower, up: up }); x = out.x; z = out.z;
      }
    }
    l = floorLeg(b, x, z, to.x, to.z); if (!l) return null;
    legs.push(l); return legs;
  }
  function stairsOf(leg) {                                             // the staircase as it stands now: with the floors spread or closed up
    var p = OS.Render.stairPath(leg.stairs); if (!p) return leg.path || null;
    if (leg.path && Math.abs(leg.path.H - p.H) < 0.01 && leg.path.spread === p.spread) return leg.path;
    var f = leg.path ? leg.s / leg.L : null, was = leg.path && leg.upper;
    p.len = line(p.pts); leg.path = p; leg.L = p.len[p.len.length - 1]; S.stairs = p;
    p.turns = []; for (var i = 1; i < p.pts.length; i++) if (Math.abs(p.pts[i].x - p.pts[i - 1].x) > 0.5) p.turns.push([p.len[i - 1], p.len[i]]);
    if (f == null) leg.s = leg.up ? 0 : leg.L;
    else leg.s = was ? Math.max(p.len[p.sw], f * leg.L) : Math.min(p.len[p.sw] - 0.01, f * leg.L);
    return p;
  }
  function legLeft(leg) { return leg.stairs != null ? (leg.path ? (leg.up ? leg.L - leg.s : leg.s) : 12) : leg.len[leg.len.length - 1] - (leg.s || 0); }
  function wayLeft() { var n = 0; if (S.way) for (var i = S.leg; i < S.way.length; i++) n += legLeft(S.way[i]); return n; }

  /* how far the visitor is behind, along the way */
  function gap() {
    var me = S.me, pl = player(), st = hook('Cam', 'onStairs') || null, leg = S.way && S.way[S.leg], P, foot, done, L;
    if (!pl || !pl.active) return 0;
    if (leg && leg.stairs != null && leg.path) {
      P = leg.path.pts; done = leg.up ? leg.s : leg.L - leg.s; foot = leg.up ? P[0] : P[P.length - 1];
      if (st && st.from === leg.stairs) return done - (leg.up ? st.at : 1 - st.at) * leg.L;
      if (pl.tile === (leg.up ? leg.path.lower : leg.path.upper)) return done + dist(pl.x, pl.z, foot.x, foot.z);
      return pl.tile === (leg.up ? leg.path.upper : leg.path.lower) ? 0 : 99;
    }
    if (st) {                                                          // the visitor is still on the stairs that lead here
      var pm = planOf(me.tile), sp = OS.Render.stairPath(st.from); if (!pm || !sp) return 99;
      if (pm.index !== st.from && pm.index !== st.to) return 99;
      L = line(sp.pts); L = L[L.length - 1]; foot = pm.index === st.to ? sp.pts[sp.pts.length - 1] : sp.pts[0];
      return (pm.index === st.to ? 1 - st.at : st.at) * L + dist(foot.x, foot.z, me.x, me.z);
    }
    return pl.tile === me.tile ? dist(pl.x, pl.z, me.x, me.z) : 99;
  }
  /* Up and down the stairs Buddy goes ahead as far as the far corner of the next landing, looks back from there, and goes on when the visitor
     is about to step onto it: that way it is in view on every flight. Metres it may still go. */
  function toLanding(leg) {
    var st = hook('Cam', 'onStairs'), pl = player(), P = leg.path, n = P.turns.length, i, t, by = halfWide() < 0.5 ? -0.2 : 0.7, q = leg.up ? 0 : leg.L;      // where the visitor is on this staircase, measured from below
    if (st && st.from === leg.stairs) q = st.at * leg.L; else if (pl && pl.tile === (leg.up ? P.upper : P.lower)) q = leg.L - q;
    for (i = 0; i < n; i++) {
      t = P.turns[leg.up ? i : n - 1 - i];
      if (leg.up ? leg.s <= t[1] + 0.02 && q < t[0] - by : leg.s >= t[0] - 0.02 && q > t[1] + by) return leg.up ? t[1] - leg.s : leg.s - t[0];
    }
    return 99;
  }
  /* How far off the middle of the view Buddy is for a visitor who sees through their own eyes: it does not run off before they have turned to it. */
  var fO = { x: 0, y: 0, z: 0 };
  function outOfView() {
    var C = OS.Cam, pl = player(), half, off;
    if (!S.follow || !pl || pl.wx == null || OS.state.mode !== 'walk' || camKind() !== 'walk' || !gazing() || !C.walkState().firstPerson || !inWorld(fO) || dist(fO.x, fO.z, pl.wx, pl.wz) < 1.1) return 0;
    half = halfWide(); off = Math.abs(wrap(Math.atan2(-(fO.x - pl.wx), -(fO.z - pl.wz)) - C.goal.yaw));
    return clamp((off - half * 0.6) / clamp(half * 0.85, 0.3, 0.7), 0, 1);
  }
  /* One moment of walking. True while there is way left. */
  var spot = { x: 0, y: 0, z: 0 }, ahead = { x: 0, y: 0, z: 0 };
  function stepWay(dt) {
    var me = S.me, leg = S.way && S.way[S.leg];
    if (!leg) { me.v = damp(me.v, 0, 8, dt); me.moving = false; return false; }
    var stairs = leg.stairs != null, path = stairs ? stairsOf(leg) : null;
    if (stairs && !path) { S.way = null; return false; }
    if (!stairs && leg.s == null) leg.s = 0;
    var g = S.follow ? gap() : 0, lim = LEASH, slack = S.follow ? clamp((lim - g) / 1.8, 0, 1) : 1;
    var left, v = (S.follow ? clamp(PACE + (AHEAD - g) * 1.5, 1, PACE_MAX) : PACE) * slack;
    if (stairs && S.follow && OS.state.mode === 'walk' && !hook('Cam', 'walkState').firstPerson) v = clamp((1.9 - g) * 4, 0, PACE_MAX);      // seen from behind the two stay close together, so that both are in the picture
    else if (stairs && S.follow) { left = toLanding(leg); v = Math.min(g < 3.4 ? PACE_MAX : v, left > 90 ? 99 : left * 3.5); if (left < 0.05) slack = 1; if (g > 2.2) v *= 1 - 0.85 * outOfView(); }
    else if (S.follow) v *= (1 - 0.85 * outOfView()) * (me.past && me.ox * me.ox + me.oz * me.oz > 0.8 ? 0.3 : 1);      // it is going round the visitor: its way waits
    if (S.leg === S.way.length - 1) v = Math.min(v, 0.5 + wayLeft() * 2.4);
    me.v = damp(me.v, v, 5, dt);
    S.behind = slack < 0.08 ? S.behind + dt : 0;
    if (S.behind > PATIENCE) { S.behind = 0; fetchVisitor(); return !!S.way; }      // stuck behind something: they are brought along
    var step = me.v * dt, pts = stairs ? path.pts : leg.pts, len = stairs ? path.len : leg.len, sgn = stairs && !leg.up ? -1 : 1, end = stairs ? leg.L : len[len.length - 1];
    leg.s = clamp(leg.s + step * sgn, 0, end);
    at(pts, len, leg.s, spot); at(pts, len, clamp(leg.s + sgn * 0.55, 0, end), ahead);
    if (stairs) {
      leg.upper = leg.s >= len[path.sw] - 1e-4;
      me.tile = leg.upper ? path.upper : path.lower; me.y = leg.upper ? spot.y - path.H : spot.y; me.on = leg;
    } else { me.tile = leg.tile; me.y = 0; me.on = null; }
    me.x = spot.x; me.z = spot.z;
    var hx = ahead.x - spot.x, hz = ahead.z - spot.z;
    if (hx * hx + hz * hz > 1e-4) me.dir = Math.atan2(hx, hz);
    me.moving = me.v > 0.12;
    if (sgn > 0 ? leg.s >= end - 0.02 : leg.s <= 0.02) { S.leg++; if (S.leg >= S.way.length) { S.way = null; me.on = null; return false; } }
    return true;
  }
  function pace() {
    var st = hook('Cam', 'onStairs'), P = S.stairs, q, i; if (!st || !P || P.from !== st.from) return 0; q = st.at * P.len[P.len.length - 1];
    for (i = 0; i < P.turns.length; i++) if (q > P.turns[i][0] - 0.5 && q < P.turns[i][1] + 0.3) return halfWide() < 0.5 ? 1.35 : CORNER;      // a phone shows a third of what a desk screen shows: more time for the turn
    return CLIMB;
  }
  /* What the visitor walks behind (OS.Cam.lead): Buddy itself on a floor. On a staircase first its foot, and as soon as Buddy is
     a few steps up, the floor it leads to: that is what makes them climb after it. */
  function pull() {
    var me = S.me, o = S.tow, l = me.on, pl = player(), q = S.place, P, foot, out, d;
    o.ry = me.dir; o.moving = me.moving; o.tile = me.tile; o.x = me.x; o.z = me.z; o.pace = pace();
    if (S.own > 0 && !S.way && pl) { o.tile = pl.tile; o.x = pl.x; o.z = pl.z; o.moving = false; return; }
    if (q && q.there && pl && pl.tile === me.tile && !l) {             // they have a place of their own at this stop: from there they only turn towards Buddy
      d = dist(pl.x, pl.z, me.x, me.z); o.moving = false; if (d > 1.9) { o.x = pl.x + (me.x - pl.x) * 1.9 / d; o.z = pl.z + (me.z - pl.z) * 1.9 / d; }
    }
    if (!l || !l.path) return;
    P = l.path.pts; foot = l.up ? P[0] : P[P.length - 1]; out = l.up ? P[P.length - 1] : P[0]; o.moving = true;
    if ((l.up ? l.s : l.L - l.s) > 0.7) { o.tile = l.up ? l.path.upper : l.path.lower; o.x = out.x; o.z = out.z + 1.6; }
    else { o.tile = l.up ? l.path.lower : l.path.upper; o.x = foot.x; o.z = foot.z + 0.6; }
  }
  function lead() { pull(); hook('Cam', 'lead', S.follow && isFloor(planOf(S.me.tile)) ? S.tow : null, { swing: false }); }
  /* where that is in the world; false while the floor it is on is not on screen */
  function inWorld(out) {
    var me = S.me, R = OS.Render, t = R.tile(me.tile), l = me.on, o;
    if (t && t.shown) { out.x = t.x + me.x + me.ox; out.y = t.y + me.y; out.z = t.z + me.z + me.oz; return true; }
    var P = l && l.path ? l.path : hook('Cam', 'onStairs') ? S.stairs : null, up = l ? l.upper : P && me.tile === P.upper;
    if (P && (l || up || me.tile === P.lower)) {                       // on the stairs between a floor on screen and one that is not, or just off them with the visitor still on their way
      o = R.tile(up ? P.lower : P.upper);
      if (o && o.shown) { out.x = o.x + me.x + me.ox; out.z = o.z + me.z + me.oz; out.y = o.y + me.y + (up ? P.H : -P.H); return true; }
    }
    return false;
  }

  /* Buddy keeps a little to one side of the way, so that the way ahead stays in view, and never comes nearer to the visitor than KEEP:
     where their ways cross it glides round them, on the side that is free. (me.ox, me.oz) is how far it is off its way. */
  var ASIDE = 0.42, KEEP = 0.95;
  function stepAside(dt) {
    var me = S.me, pl = player(), plan = planOf(me.tile), n = isFloor(plan) && !me.on ? plan.nav : null, near = pl && pl.active && pl.tile === me.tile && !me.on;
    var sx = Math.cos(me.dir), sz = -Math.sin(me.dir), want = 0, k = me.side || 1, tx, tz, cx, cz, cd, td, a0, da, a, q, m, u, f;
    function room(side, by) { return !n || (n.openAt(me.x + sx * side * by, me.z + sz * side * by) && n.openAt(me.x + sx * side * by + Math.sin(me.dir) * 0.7, me.z + sz * side * by + Math.cos(me.dir) * 0.7)); }
    if (S.way && n && wayLeft() > 1) { if (!room(k, 0.62) && room(-k, 0.62)) k = -k; if (room(k, 0.62)) want = ASIDE * k; me.side = k; }
    me.wx = damp(me.wx || 0, sx * want, 4, dt); me.wz = damp(me.wz || 0, sz * want, 4, dt);
    if (!near || me.seen !== me.tile || !(S.way || pl.moving || me.past)) { me.ox = damp(me.ox, me.wx, 7, dt); me.oz = damp(me.oz, me.wz, 7, dt); me.past = 0; me.seen = me.tile; me.lx = me.x + me.ox; me.lz = me.z + me.oz; return; }
    tx = me.x + me.wx - pl.x; tz = me.z + me.wz - pl.z; cx = me.lx - pl.x; cz = me.lz - pl.z; cd = Math.sqrt(cx * cx + cz * cz) || 0.01; td = Math.sqrt(tx * tx + tz * tz) || 0.01;
    m = (tx - cx) * (tx - cx) + (tz - cz) * (tz - cz); u = m > 1e-6 ? clamp(-(cx * (tx - cx) + cz * (tz - cz)) / m, 0, 1) : 0; q = dist(cx + (tx - cx) * u, cz + (tz - cz) * u, 0, 0);      // how near the straight way there passes
    if (q < KEEP) {
      a0 = Math.atan2(cx, cz); da = wrap(Math.atan2(tx, tz) - a0); f = da < 0 ? -1 : 1;
      if (!me.past) { me.past = f; if (n) { a = a0 + f * 0.9; if (!n.openAt(pl.x + Math.sin(a) * KEEP, pl.z + Math.cos(a) * KEEP) && n.openAt(pl.x + Math.sin(a0 - f * 0.9) * KEEP, pl.z + Math.cos(a0 - f * 0.9) * KEEP)) me.past = -f; } }
      if (me.past !== f && Math.abs(da) > 0.6) da -= f * PI * 2;
      a = a0 + clamp(da, -4.4 * dt, 4.4 * dt); m = cd > KEEP ? Math.max(KEEP, cd - 4 * dt) : Math.min(KEEP, cd + 6 * dt);
      cx = Math.sin(a) * m; cz = Math.cos(a) * m;
    } else {
      me.past = 0; m = Math.sqrt(m); u = m < 1e-4 ? 1 : Math.min(1, Math.max(5.4, m * 5) * dt / m); cx += (tx - cx) * u; cz += (tz - cz) * u;
    }
    me.lx = pl.x + cx; me.lz = pl.z + cz; me.ox = me.lx - me.x; me.oz = me.lz - me.z;
  }
  /* The visitor comes along without a stop: a few times a second their avatar is sent towards a spot a little further on Buddy's way than
     Buddy itself, and Buddy keeps the distance. Into a staircase it goes by itself, and up it. At the end there is a place of their own
     (S.place.vx, vz), from where both Buddy and whoever is presented are in view; they are sent there once per stop. */
  var tugAt = { x: 0, y: 0, z: 0 };
  /* Whoever walks or flies by hand does as they like: nothing pulls them back and nothing turns their view until three seconds after they have
     stopped. While Buddy explains what one can do here, until that chapter is over: that is where they try it all. */
  function stepOwn(dt) {
    var k, any = !!hook('Cam', 'walkState').flying; for (k in S.held) any = true;
    if (any && OS.state.mode === 'walk') S.own = chapterOf(S.ch).id === 'guide' ? 1e9 : 3;
    else if (S.own > 0 && S.own < 1e8 && (S.own -= dt) <= 0 && S.place) S.place.sent = 0;      // then back to where both can be seen, unless Auto follow is off
  }
  function stepVisitor(dt) {
    if (S.own > 0) { S.tug = 0; return; }
    var me = S.me, pl = player(), q = S.place, leg = S.way && S.way[S.leg], plan; if (!S.follow || OS.state.mode !== 'walk' || !pl || !pl.active || camKind() === 'orbit') return;
    if (hook('Cam', 'onStairs') || !(plan = planOf(pl.tile)) || !isFloor(plan)) return;
    if (q && q.vx != null && pl.tile === q.tile && !me.on && (!S.way || (S.leg === S.way.length - 1 && wayLeft() < 3.2))) {
      if (pl.moving && q.there) S.tug = 0; else S.tug = (S.tug || 0) + dt;
      if (!q.there || (S.tug > 0.4 && q.sent < 5 && dist(pl.x, pl.z, q.vx, q.vz) > 0.5)) { q.there = true; q.sent = (q.sent || 0) + 1; S.tug = 0; if (dist(pl.x, pl.z, q.vx, q.vz) > 0.35) hook('Cam', 'walkTo', q.vx, q.vz); }
      return;
    }
    if (!leg || (!me.on && !leg.pts) || S.tow.tile !== pl.tile) return;      // Buddy is on the stairs or past them: Cam.lead takes the avatar into the flight and up
    S.tug = (S.tug || 0) + dt; if (S.tug < (pl.moving && dist(pl.x, pl.z, tugAt.x, tugAt.z) > 1.4 ? 0.9 : 0.12)) return; S.tug = 0;
    if (me.on) { tugAt.x = S.tow.x; tugAt.z = S.tow.z; }
    else if (pl.tile === me.tile && dist(pl.x, pl.z, me.x, me.z) > 2.2) at(leg.pts, leg.len, leg.s + 1, tugAt);
    else return;
    hook('Cam', 'walkTo', tugAt.x, tugAt.z);
  }

  /* ---------- jumping: a chapter picked from the list, a walk skipped, a lift ride ---------- */
  function fade() { var f = doc.getElementById('stage-fade'); if (!f) return; f.classList.add('is-on'); clearTimeout(fade.t); fade.t = setTimeout(function () { f.classList.remove('is-on'); }, 380); }
  /* What must not be seen happening (a jump, the cut from the long shot back to the eyes) waits until the picture is covered. */
  function veil(fn) { fade(); if (S.veil) S.veil.list.push(fn); else S.veil = { t: calm() ? 0 : 0.13, list: [fn] }; }
  function stepVeil(dt) { var v = S.veil, s = S; if (!v || (v.t -= dt) > 0) return; S.veil = null; v.list.forEach(function (f) { if (S === s) f(); }); }
  function standAt(tile, x, z) {                                       // the visitor stands there, on a floor or in front of a site on the map
    var plan = planOf(tile), pl = player(); if (!plan || !pl) return;
    if (isFloor(plan)) {
      if (OS.state.floor !== plan.index && OS.setFloor) OS.setFloor(plan.index, { keepPlayer: true });
      hook('Cam', 'placePlayer', plan.index, { x: x, z: z, yaw: 0 });
      if (plan.nav.openAt(x, z)) { pl.x = x; pl.z = z; }
      return;
    }
    var g = OS.Render.tile(OS.layout.floors[0].tile), t = OS.Render.tile(tile); if (!g || !t) return;
    hook('Cam', 'placePlayer', 0, 'lobby');
    pl.tile = OS.layout.floors[0].tile; pl.x = t.tx + x - g.tx; pl.z = t.tz + z - g.tz; pl.y = GROUND - (g.ty || 0);
  }
  /* a free spot a couple of steps from Buddy, on the side the visitor should stand */
  function besideMe(place) {
    var me = place || S.me, plan = planOf(me.tile), n = plan && plan.nav, a, r, x, z;
    if (place && place.vx != null) return { x: place.vx, z: place.vz };
    if (!n) return { x: me.x, z: me.z + 2.4 };
    for (r = 2.2; r > 0.9; r -= 0.5) for (a = 0; a < 12; a++) {
      var an = PI + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * PI / 6 + (S.me.ry || 0); x = me.x + Math.sin(an) * r; z = me.z + Math.cos(an) * r;
      if (n.openAt(x, z) && n.clear(x, z, me.x, me.z)) return { x: x, z: z };
    }
    return { x: me.x, z: me.z };
  }
  function fetchVisitor() {
    if (!S || S.me.on) { if (S && S.me.on) skipWay(); return; }
    veil(function () { S.jumps = (S.jumps || 0) + 1; var q = besideMe(S.way ? null : S.place); standAt(S.me.tile, q.x, q.z); lead(); faceUp(q); });
  }
  /* both are at the place at once (behind the veil, except when the tour begins) */
  function jumpTo(place) {
    var me = S.me; S.place = place; S.way = null; me.v = 0; me.moving = false; S.behind = 0; place.there = true; place.sent = 9;
    function arrive() {
      var q; if (S.place !== place) return;                            // somewhere else was picked meanwhile
      S.jumps = (S.jumps || 0) + 1; closeFilm(true); layoutFor(place); me.on = null; me.y = me.ox = me.oz = me.wx = me.wz = me.past = 0; me.seen = -1; me.tile = place.tile; me.x = place.x; me.z = place.z;
      q = besideMe(place); standAt(place.tile, q.x, q.z);
      me.ry = me.dir = Math.atan2(q.x - me.x, q.z - me.z);
      S.zoom = null; if (S.ownZoom && S.ownDist) OS.Cam.goal.dist = S.ownDist;      // whatever distance the new place came with is not one the visitor chose
      guestsAtOnce(); lead(); faceUp(q);
    }
    if (me.tile < 0) { fade(); arrive(); } else veil(arrive);
  }
  function skipWay() { if (S && S.place) jumpTo(S.place); }
  /* set off for a place: on foot, or at once where nobody can walk */
  function goTo(place) {
    var me = S.me, legs = null; stepVeil(9);
    S.place = place;
    if (me.tile === place.tile && dist(me.x, me.z, place.x, place.z) < 0.5) { S.way = null; return; }
    if (isFloor(planOf(place.tile)) && (S.film ? S.film.layout : layoutNow()) !== 'map') { layoutFor(place); legs = route(me, place); }
    if (!legs) { jumpTo(place); return; }
    S.fromTile = me.tile; S.way = legs; S.leg = 0; S.behind = 0;
    lead();
  }
  function layoutNow() { return OS.Render.walkLayout || 'floor'; }      // a page that was opened on foot has not named it yet
  /* the building for the people in it, the map laid flat for the outside parties. True when the two places are in the same picture. */
  function layoutFor(place) {
    var site = !isFloor(planOf(place.tile)), want = site ? 'map' : S.layout === 'map' ? 'floor' : S.layout;
    if (OS.state.mode !== 'walk' || S.byHand) return;
    if (S.film) S.film.layout = want;                                  // the long shot has a layout of its own: this is the one it goes back to
    else if (layoutNow() !== want && OS.setWalkLayout) { S.mine = true; try { OS.setWalkLayout(want); } finally { S.mine = false; } }
  }

  /* ---------- which spot belongs to a step's `go` ----------
     A place is where Buddy stands (x, z) and where the visitor stands (vx, vz), chosen so that the visitor sees both Buddy and whatever
     it presents: OS.Sight says what is in the way of a look. Buddy is two metres ahead and to one side, never in front of it. */
  var EYE = 1.6, FACE = 1.5;                                           // heights: the visitor's eyes, Buddy's face when it has come up to them
  function see(plan, ax, ay, az, bx, by, bz) { var v = plan.batch && has('Sight', 'free') ? hook('Sight', 'free', plan, ax, ay, az, bx, by, bz) : 1; return v == null ? 1 : v; }
  function canReach(plan, x, z) { var n = plan.nav, r = plan.reached || (plan.reached = n.reach(plan.lobby.x, plan.lobby.z)), i = n.ci(x), j = n.cj(z); return n.open(i, j) && !!r[j * n.g.cols + i]; }
  function nearOpen(plan, x, z) { var c = plan.nav && plan.nav.nearestOpen(x, z, 14); return c ? (plan.nav.openAt(x, z) ? { x: x, z: z } : { x: plan.nav.cx(c[0]), z: plan.nav.cz(c[1]) }) : { x: x, z: z }; }
  function people(tile, but) { return OS.Sim.ents.filter(function (e) { return e.tile === tile && e.id !== but; }); }
  /* where others are or may be soon, within r metres of a spot: where they stand now, and their seats */
  function others(tile, but, x, z, r) {
    var out = [], w = OS.world, L = OS.layout, E = OS.Sim.ents, i, e, h;
    for (i = 0; i < w.people.length; i++) {
      if (i === but) continue; e = E[i]; h = L.home[i];
      if (e && e.tile === tile && !(e.path && e.path.length) && dist(e.x, e.z, x, z) < r) out.push({ x: e.x, z: e.z });
      if (h && h.tile === tile && dist(h.x, h.z, x, z) < r && !(e && dist(e.x, e.z, h.x, h.z) < 0.2 && e.tile === tile)) out.push({ x: h.x, z: h.z });
    }
    return out;
  }
  function crowded(list, x, z) { for (var i = 0; i < list.length; i++) if (dist(list[i].x, list[i].z, x, z) < 0.75) return true; return false; }
  /* how much of a nuisance they are: right beside a spot, or with their head in the look from there to (tx, tz) */
  function bother(list, x, z, tx, tz) {
    var c = 0, d = tx == null ? 0 : dist(x, z, tx, tz) || 0.01, i, o, n, k, side;
    for (i = 0; i < list.length; i++) {
      o = list[i]; n = dist(o.x, o.z, x, z); if (n < 1.2) c += (1.2 - n) * 2.5; if (!d) continue;
      k = ((o.x - x) * (tx - x) + (o.z - z) * (tz - z)) / d; side = Math.abs((o.x - x) * (tz - z) - (o.z - z) * (tx - x)) / d;
      if (k > 0.3 && k < d - 0.2 && side < 0.46) c += (0.46 - side) * 9;
    }
    return c;
  }
  /* a site has no plan of where one can walk: a spot is free when nothing solid stands within an arm's length of it */
  function roomAt(plan, x, z) {
    var h, k, a = 0.36; if (!plan.batch) return true;
    for (h = 0.35; h < 1.8; h += 0.45) for (k = 0; k < 4; k++) if (see(plan, x - a * Math.cos(k * PI / 4), h, z - a * Math.sin(k * PI / 4), x + a * Math.cos(k * PI / 4), h, z + a * Math.sin(k * PI / 4)) < 1) return false;
    return true;
  }
  function standing(plan, x, z) { return plan.nav ? canReach(plan, x, z) : Math.abs(x) < plan.W / 2 + 1.5 && z > -plan.D / 2 && z < plan.D / 2 + 3 && roomAt(plan, x, z); }
  /* the room a spot is in (offices, meeting rooms, the kitchen); null out on the floor. One can look over the walls, but nobody is presented over one. */
  function roomOf(plan, x, z) { var l = plan.rooms || [], i, r; for (i = 0; i < l.length; i++) { r = l[i]; if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return r; } return null; }
  /* where one comes onto a floor: off the stairs, or the lobby */
  function doorOf(plan, from) {
    if (from && from.tile === plan.tile) return from;
    var a = from && planOf(from.tile), r = isFloor(a) && a.index > plan.index ? plan.stairUp : isFloor(a) ? plan.stairDown : null;
    return r ? { x: (r.x0 + r.x1) / 2, z: r.z1 + 1 } : plan.lobby || { x: 0, z: 0 };
  }
  /* metres on foot from one spot to another near it: a glass wall between the two would send the visitor all the way round */
  function onFoot(plan, ax, az, bx, bz) {
    var p, m = 0, i; if (!plan.nav || plan.nav.clear(ax, az, bx, bz)) return dist(ax, az, bx, bz);
    p = plan.nav.path(ax, az, bx, bz, 3000); if (!p || !p.length) return 99;
    for (i = 1; i < p.length; i++) m += dist(p[i][0], p[i][1], p[i - 1][0], p[i - 1][1]); return m;
  }
  /* Buddy's spot for a visitor at (x, z) who looks along yaw: ahead, to one side, free, and with its face in view */
  function aheadOf(plan, list, x, z, yaw, off, but) {
    var best = null, thin = halfWide() < 0.5, mine = roomOf(plan, x, z), its = but ? roomOf(plan, but.x, but.z) : mine; [0, 0.14, -0.13, 0.3].forEach(function (o, i) { [2, 1.75, 2.3].forEach(function (d, j) { [1, -1].forEach(function (s) {
      var a = yaw + s * (off + o), bx = x - Math.sin(a) * d, bz = z - Math.cos(a) * d, r = roomOf(plan, bx, bz), c = i * 0.35 + j * 0.3 + (s < 0 ? 0.05 : 0) + (r === mine || r === its ? 0 : 1.2) + (thin ? Math.max(0, off + o - 0.5) * 12 : 0);      // a phone held upright: both have to fit
      if (best && c >= best.c) return; c += bother(list, x, z, bx, bz) * 0.6 + bother(list, bx, bz) * 0.4;
      if ((best && c >= best.c) || !standing(plan, bx, bz) || crowded(list, bx, bz) || (but && dist(bx, bz, but.x, but.z) < 0.95)) return;
      if (see(plan, x, EYE, z, bx, FACE, bz) < 1) return;
      var m = onFoot(plan, x, z, bx, bz); if (m > 5.5) return; c += Math.max(0, m - d - 0.6) * 0.35; if (best && c >= best.c) return;
      best = { x: bx, z: bz, c: c };
    }); }); });
    return best;
  }
  function placeOf(go, from) {
    var L = OS.layout, w = OS.world, plan, q, yaw, i, b, list, spots, name = '';
    if (!go) return null;
    if (go.person != null) return placeAt(go.person, from);
    if (go.dept) {
      var d = w.deptById[go.dept]; plan = d && L.floors[d.floors && d.floors.length ? d.floors[0] : d.floor]; if (!plan) return null;
      spots = (d.people || []).map(function (id) { return L.home[id]; }).filter(function (h) { return h && h.tile === plan.tile; }).map(function (h) { return { x: h.x, z: h.z, y: h.pose === 'sit' ? 1.3 : 1.55 }; });
      if (!spots.length) for (i = 0; i < plan.zones.length; i++) if (plan.zones[i].deptId === go.dept) spots.push({ x: (plan.zones[i].x0 + plan.zones[i].x1) / 2, z: (plan.zones[i].z0 + plan.zones[i].z1) / 2, y: 1.3 });
      return overlook(plan, spots, from, d.name);
    }
    plan = L.floors[go.floor]; if (!plan) return null;
    var pl = hook('Sim', 'places', go.floor) || {}, at0 = go.x != null ? go : pl[go.place];
    if (go.x != null || (at0 && go.place !== 'lobby' && go.place !== 'lift')) return overlook(plan, [{ x: at0.ax != null ? at0.ax : at0.x, z: at0.az != null ? at0.az : at0.z, y: 1.2 }], from, go.place ? 'the ' + go.place : '');
    // the lobby, or out of the lift: a look into the floor where it is open and people are
    q = nearOpen(plan, plan.lobby.x, plan.lobby.z); list = people(plan.tile); name = 'the ' + go.place;
    yaw = has('Sight', 'open') ? hook('Sight', 'open', plan, q.x, q.z, list) : PI; if (yaw == null) yaw = PI;
    for (i = 0; i < 9 && !b; i++) b = aheadOf(plan, list, q.x, q.z, yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, 0.36);
    if (b) return { tile: plan.tile, x: b.x, z: b.z, vx: q.x, vz: q.z, yaw: yaw, name: name };
    return { tile: plan.tile, x: q.x, z: q.z, name: name };
  }
  /* a spot on a floor from which most of these places can be seen, not far from where one comes from */
  function overlook(plan, spots, from, name) {
    var cx = 0, cz = 0, best = null, list = people(plan.tile), i, r, a, x, z, n, c, b, W = plan.W / 2 - 0.5, D = plan.D / 2 - 0.5; from = doorOf(plan, from);
    spots.forEach(function (h) { cx += h.x / spots.length; cz += h.z / spots.length; });
    var some = spots.slice().sort(function (p, q) { return dist(p.x, p.z, cx, cz) - dist(q.x, q.z, cx, cz); }).filter(function (h, k, l) { return k % Math.ceil(l.length / 12) === 0; });
    var tries = []; [4.6, 3.6, 6, 7.5, 2.8].forEach(function (r) { for (i = 0; i < 16; i++) { a = i * PI / 8; x = cx + Math.sin(a) * r; z = cz + Math.cos(a) * r; if (Math.abs(x) < W && Math.abs(z) < D && canReach(plan, x, z) && !crowded(list, x, z)) tries.push({ x: x, z: z, a: a, c: (roomOf(plan, x, z) === roomOf(plan, cx, cz) ? 0 : 1.5) + dist(x, z, from.x, from.z) * 0.09 + Math.abs(r - 4.6) * 0.25 }); } });
    tries.sort(function (p, q) { return p.c - q.c; });
    for (i = 0; i < tries.length; i++) {
      r = tries[i]; if (best && r.c - 4 >= best.c) break;              // even with everybody in view it would not be better
      n = 0; some.forEach(function (h) { if (see(plan, r.x, EYE, r.z, h.x, h.y, h.z) > 0.93) n++; });
      c = r.c - 4 * n / some.length; if (best && c >= best.c) continue;
      b = aheadOf(plan, list, r.x, r.z, r.a, 0.42); if (!b || (best && c + b.c >= best.c)) continue;
      best = { c: c + b.c, tile: plan.tile, x: b.x, z: b.z, vx: r.x, vz: r.z, yaw: r.a, name: name };
    }
    if (best) return best;
    b = nearOpen(plan, cx, cz); return { tile: plan.tile, x: b.x, z: b.z, name: name };
  }
  /* where somebody is while they are presented: beside the chair when there is room to get up, otherwise in it */
  function spotOf(id) {
    var h = OS.layout.home[id], e = ent(id), up; if (!h) return null;
    up = h.pose !== 'sit' || (h.ax != null && isFloor(planOf(h.tile)) && planOf(h.tile).nav.openAt(h.ax, h.az) && dist(h.x, h.z, h.ax, h.az) < 1.8);
    return { tile: h.tile, x: h.pose === 'sit' && up ? h.ax : h.x, z: h.pose === 'sit' && up ? h.az : h.z, ry: h.ry || 0, up: up, y: up ? 1.55 : ((e && e.seatH) || 0.46) + 0.81 };
  }
  /* half the width of the picture through the eyes, as an angle: 0.84 on a desk screen, 0.31 on a phone held upright */
  function halfWide() { var cam = OS.Render && OS.Render.camera; return Math.atan(Math.tan(35 * PI / 180) * ((cam && cam.aspect) || 1.6)); }
  /* Presenting somebody: the visitor two or three steps in front of them with nothing in between, Buddy to one side of that look. */
  function placeAt(id, from) {
    var p = OS.world.people[id], q = p && spotOf(id), best = null, tries = [], plan, list, i, r, a, x, z, b; if (!q) return null;
    plan = planOf(q.tile); from = plan.nav ? doorOf(plan, from) : { x: 0, z: plan.D / 2 }; list = others(q.tile, +id, q.x, q.z, 5.5); var room = roomOf(plan, q.x, q.z), side = clamp(halfWide() * 0.7, 0.36, 0.58), far = side < 0.5 ? 2.9 : 2.4;
    [2.4, 2.1, 2.75, 1.85, 3.1].forEach(function (r) { for (i = 0; i < 24; i++) {
      a = i * PI / 12; if (!q.up && Math.abs(wrap(a - q.ry)) > 1.35) continue;                  // whoever cannot get up is seen from the front
      x = q.x + Math.sin(a) * r; z = q.z + Math.cos(a) * r;
      if (standing(plan, x, z) && !crowded(list, x, z)) { b = roomOf(plan, x, z); tries.push({ x: x, z: z, a: a, c: Math.abs(r - far) * 1.1 + dist(x, z, from.x, from.z) * 0.1 + (b === room ? 0 : b ? 2.4 : 0.8) + bother(list, x, z, q.x, q.z) }); }
    } });
    tries.sort(function (m, n) { return m.c - n.c; });
    for (i = 0; i < tries.length; i++) {
      r = tries[i]; if (best && r.c >= best.c) break;
      x = q.x + Math.sin(r.a) * 0.17; z = q.z + Math.cos(r.a) * 0.17;
      if (see(plan, r.x, EYE, r.z, x, q.y - 0.2, z) < 1 || see(plan, r.x, EYE, r.z, x, q.y, z) < 1 || see(plan, r.x, EYE, r.z, x, q.y - 0.1, z) < 1) continue;      // from the chin to the eyes, a thin shelf in between counts
      if (see(plan, r.x, EYE, r.z, x, q.y - 0.5, z) < 1) { r.c += 0.7; if (best && r.c >= best.c) continue; }       // and rather the shoulders too
      b = aheadOf(plan, list, r.x, r.z, r.a, side, q); if (!b || (best && r.c + b.c >= best.c)) continue;
      best = { c: r.c + b.c, tile: q.tile, x: b.x, z: b.z, vx: r.x, vz: r.z, person: id, name: p.name };
    }
    if (best) return best;
    if (!plan.nav) return { tile: q.tile, x: q.x + 1.15, z: q.z + 1.3, vx: q.x - 0.95, vz: q.z + 3, person: id, name: p.name };
    b = tries[0] || nearOpen(plan, q.x, q.z);                          // a corner nobody gets a free look into: as near as one can stand
    return { tile: q.tile, x: b.x, z: b.z, person: id, name: p.name };
  }

  /* ====================================================================================================
     Part 3. The people it presents, and the view.
     Whoever is presented is taken out of the day's routine (OS.Sim.hold), gets up when the visitor arrives, turns to them,
     and sits down again when Buddy moves on. S.guests holds them by id.
     ==================================================================================================== */
  var settling = [];                                                   // seats that turn back after somebody was presented sitting

  function ent(id) { return OS.Sim && OS.Sim.ents ? OS.Sim.ents[id] : null; }
  function invite(id) {
    var g, e = ent(id); if (!e || S.guests[id]) return;
    g = S.guests[id] = { id: +id, up: 0, ready: false, t: 0 }; delete S.aside[id]; fromHere(e);
    if (has('Sim', 'hold')) hook('Sim', 'hold', +id, true, function () { g.ready = true; }); else g.ready = true;
  }
  function release(id) {
    var e = ent(id); if (!S.guests[id]) return; delete S.guests[id];
    acting(id, false); hook('Sim', 'arms', +id, 'idle');
    if (!e) return;
    if (e.pose === 'sit' && !e.path && !e.at) settling.push(+id);
    hook('Sim', 'hold', +id, false);
    for (id in S.aside) if (S.aside[id] === e.id) { delete S.aside[id]; if (ent(id) && !S.guests[id]) turnBack(ent(id)); }
  }
  function releaseBut(keep) { for (var id in S.guests) if (keep.indexOf(+id) < 0) release(id); }
  /* faces and gestures, where they exist (OS.Act): told every frame how far the line is, once more when it is over */
  function acting(id, on) { if (has('Act', 'speak')) hook('Act', 'speak', +id, { text: on ? S.text : '', at: on ? S.shown : 0, on: !!on, level: on && S.vOn && has('Voice', 'level') ? hook('Voice', 'level') : undefined }); }
  function rises(e) { var q = e.home.pose === 'sit' && spotOf(e.id); return !!q && q.up; }
  /* OS.Sim plans a way from the last place somebody stood at: whoever is called in the middle of a walk starts from where they are */
  function fromHere(e) { if (e.path) e.at = { x: e.x, z: e.z, ax: e.x, az: e.z }; }
  function turnBack(e) { fromHere(e); hook('Sim', 'hold', e.id, true); hook('Sim', 'hold', e.id, false); }
  /* A colleague who drops by stands where the guest gets up, or between the guest and the visitor: their visit is over, whoever is still
     coming turns back. now: behind the veil, so they are at their desk at once. */
  function clearSpot(e, h, now) {
    var E = OS.Sim.ents, i, o, d, x = h.ax != null ? h.ax : h.x, z = h.az != null ? h.az : h.z, P = S.place && S.place.person === e.id && S.place.vx != null ? S.place : null;
    function inTheWay(d) {
      var lx = x - P.vx, lz = z - P.vz, u = ((d.x - P.vx) * lx + (d.z - P.vz) * lz) / (lx * lx + lz * lz || 1);
      return dist(d.x, d.z, P.vx, P.vz) < 0.75 || dist(d.x, d.z, P.x, P.z) < 0.75 || (u > 0 && u < 1 && dist(d.x, d.z, P.vx + lx * u, P.vz + lz * u) < 0.5);
    }
    for (i = 0; i < E.length; i++) {
      o = E[i]; if (o === e || o.tile !== e.tile || o.held || (o.state !== 'stay' && o.state !== 'go')) continue;
      d = o.state === 'go' ? o.path && o.dest : o.at; if (!d || (dist(d.x, d.z, x, z) > 0.9 && !(P && d.pose !== 'sit' && inTheWay(d)))) continue;
      if (now || o.state === 'go') { turnBack(o); if (now) atOnce(o); } else o.timer = 0;
    }
  }
  /* On a full floor several people have one and the same place (js/core gives it out more than once). While one of them is presented, the others
     stand a step aside, where they hide neither the face nor Buddy. */
  function standAside(e, now) {
    var P = S.place, h = e.home, n, E = OS.Sim.ents, i, o, k, r, a, x, z, c, best; if (!P || P.person !== e.id || P.vx == null || !has('Sim', 'send')) return;
    n = planOf(e.tile).nav; if (!n) return;
    for (i = 0; i < E.length; i++) {
      o = E[i]; if (o === e || o.tile !== e.tile || o.held || S.guests[o.id] || S.aside[o.id] != null || (o.state !== 'home' && o.state !== 'back' && o.state !== 'guided') || dist(o.home.x, o.home.z, h.x, h.z) > 0.7) continue;
      best = null;
      for (r = 1.05; r < 2.3; r += 0.3) for (k = 0; k < 16; k++) {
        a = k * PI / 8; x = h.x + Math.sin(a) * r; z = h.z + Math.cos(a) * r; if (!n.openAt(x, z) || dist(x, z, P.vx, P.vz) < 1.1 || dist(x, z, P.x, P.z) < 0.9) continue;
        c = Math.abs(wrap(Math.atan2(x - P.vx, z - P.vz) - Math.atan2(h.x - P.vx, h.z - P.vz))); if (c < 0.3 && !(c > 0.17 && dist(x, z, P.vx, P.vz) > dist(h.x, h.z, P.vx, P.vz) + 0.5)) continue;
        c = r + dist(x, z, o.x, o.z) * 0.3; for (var id in S.aside) { var q = ent(id), t = q && q.tile === o.tile && (q.dest || q.at); if (t && dist(t.x, t.z, x, z) < 0.7) c += 9; }
        if (!best || c < best.c) best = { c: c, x: x, z: z };
      }
      if (!best || best.c > 9) continue;
      S.aside[o.id] = e.id; fromHere(o); hook('Sim', 'send', o.id, { x: best.x, z: best.z, ry: Math.atan2(P.vx - best.x, P.vz - best.z), pose: 'stand', prop: null }); if (now) atOnce(o);
    }
  }
  var bodyAt = { tile: -1, x: 0, z: 0 };
  /* The visitor, Buddy and the guests stand still for minutes, and OS.Sim walks people in straight lines: whoever comes up against one of them is
     led round, goes on to the next point where theirs is taken, and turns back where it was the last one. */
  function unstick(dt) {
    var E = OS.Sim.ents, pl = player(), me = S.me, at = [], i, k, o, q, b, id, bx, bz, dx, dz, l, side, n, m;
    if (pl && pl.active) {                                             // standing, or walking on the spot because somebody is in the way
      m = S.vx != null ? dist(pl.x, pl.z, S.vx, S.vz) : 1; S.vx = pl.x; S.vz = pl.z; S.still = dt > 0 && m / dt < 0.3 ? (S.still || 0) + dt : 0;
      if (S.still > 0.35) at.push(pl);
    }
    if (!S.way && me.tile >= 0) { bodyAt.tile = me.tile; bodyAt.x = me.x + me.ox; bodyAt.z = me.z + me.oz; at.push(bodyAt); }
    for (id in S.guests) { o = ent(id); if (o && !o.path && o.pose === 'stand') at.push(o); }
    for (i = 0; i < E.length; i++) {
      o = E[i]; q = o.path && o.path[o.pi + 1]; if (!q) continue;
      for (k = 0; k < at.length; k++) {
        b = at[k]; if (b === o || b.tile !== o.tile) continue; bx = b.x - o.x; bz = b.z - o.z; if (bx * bx + bz * bz > 0.72) continue;
        if (dist(b.x, b.z, q[0], q[1]) < 0.78) { if (o.pi + 2 < o.path.length) { o.pi++; if (!o.path.led) o.path.round = null; } else if (o.state === 'go' && !o.held) turnBack(o); break; }
        dx = q[0] - o.x; dz = q[1] - o.z; l = Math.sqrt(dx * dx + dz * dz) || 1; dx /= l; dz /= l; if (bx * dx + bz * dz < 0.02) continue;      // already past them
        m = bx * dz - bz * dx; side = m > 0 ? -1 : 1; n = planOf(o.tile).nav;      // on the side on which they already are; across only from straight ahead
        if (n && !n.openAt(o.x + dz * side * 0.45, o.z - dx * side * 0.45)) side = Math.abs(m) < 0.15 && n.openAt(o.x - dz * side * 0.45, o.z + dx * side * 0.45) ? -side : 0;
        if (side) { o.x += dz * side * 1.3 * dt; o.z -= dx * side * 1.3 * dt; } else { o.x += dx * 1.9 * dt; o.z += dz * 1.9 * dt; }      // too narrow to go round: straight past
        break;
      }
    }
  }
  /* Nobody walks through the middle of a talk, right before the visitor's eyes: whose way leads between the visitor and Buddy, or the guest,
     or closely past one of them, takes another one, found once for each arrangement with the place of the talk closed for the search. */
  function goRound() {
    var pl = player(), me = S.me, E = OS.Sim.ents, n, g, i, o, a, w = S.round; if (S.way || !pl || !pl.active || pl.tile !== me.tile || !(S.still > 0.35) || !(n = planOf(pl.tile).nav)) return;
    g = S.place && S.place.person != null ? ent(S.place.person) : null; if (g && (g.tile !== pl.tile || g.path)) g = null;
    a = [pl.x, pl.z, me.x + me.ox, me.z + me.oz, g ? g.x : me.x + me.ox, g ? g.z : me.z + me.oz, pl.tile];
    if (!w || a.some(function (v, k) { return Math.abs(v - w[k]) > 0.3; })) w = S.round = a;
    for (i = 0; i < E.length; i++) {
      o = E[i]; if (o.tile !== pl.tile || o.held) continue;
      if (!o.path) { if (o.pose === 'stand' && o.timer > 0 && (o.state === 'stay' || (o.roam && o.state === 'home')) && toTalk(o.x, o.z, w) < 0.5) o.timer = 0; continue; }      // was just standing there: goes on
      if (o.path.round === w || !n.openAt(o.x, o.z)) continue;         // still behind their desk: a moment later
      o.path.round = w; if (toTalk(o.x, o.z, w) < 0.62) continue;      // on the way out of it
      if (o.roam && o.dest && o.dest.ax == null && toTalk(o.dest.x, o.dest.z, w) < 0.62) stopShort(o, w);
      if (cuts(o, w)) detour(o, n, w);
    }
  }
  /* whoever walks about and was going to stop right there stops a little before */
  function stopShort(o, w) {
    var P = o.path, x = o.x, z = o.z, k, i, m, a, b;
    for (k = o.pi + 1; k < P.length; k++) {
      m = Math.ceil(dist(x, z, P[k][0], P[k][1]) / 0.25) || 1;
      for (i = 1; i <= m; i++) { a = x + (P[k][0] - x) * i / m; b = z + (P[k][1] - z) * i / m; if (toTalk(a, b, w) < 0.8 && k === P.length - 1) { a = x + (P[k][0] - x) * (i - 1) / m; b = z + (P[k][1] - z) * (i - 1) / m; P.length = k; P.push([a, b]); o.dest = { x: a, z: b, ry: o.dest.ry, pose: 'stand', prop: null }; return; } }
      x = P[k][0]; z = P[k][1];
    }
  }
  function toLine(x, z, ax, az, bx, bz) { var dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return dist(x, z, ax + dx * u, az + dz * u); }
  function toTalk(x, z, w) { return Math.min(toLine(x, z, w[0], w[1], w[2], w[3]), toLine(x, z, w[0], w[1], w[4], w[5])); }
  function cuts(o, w) {
    var P = o.path, x = o.x, z = o.z, k, m, i, l;
    for (k = o.pi + 1; k < P.length; k++) { l = dist(x, z, P[k][0], P[k][1]); m = Math.ceil(l / 0.3) || 1; for (i = 1; i <= m; i++) if (toTalk(x + (P[k][0] - x) * i / m, z + (P[k][1] - z) * i / m, w) < 0.5) return true; x = P[k][0]; z = P[k][1]; }
    return false;
  }
  function detour(o, n, w) {
    var g = n.g, shut = [], i, j, k, d = o.dest, p, q, x0 = Math.min(w[0], w[2], w[4]) - 0.7, x1 = Math.max(w[0], w[2], w[4]) + 0.7, z0 = Math.min(w[1], w[3], w[5]) - 0.7, z1 = Math.max(w[1], w[3], w[5]) + 0.7;
    function long(q, k, x, z) { for (var l = 0; k < q.length; k++) { l += dist(x, z, q[k][0], q[k][1]); x = q[k][0]; z = q[k][1]; } return l; }
    if (!d) return;
    for (j = Math.max(0, n.cj(z0)); j <= Math.min(g.rows - 1, n.cj(z1)); j++) for (i = Math.max(0, n.ci(x0)); i <= Math.min(g.cols - 1, n.ci(x1)); i++) {
      k = j * g.cols + i; if (!g.blocked[k] && toTalk(n.cx(i), n.cz(j), w) < 0.62) { g.blocked[k] = 1; shut.push(k); }
    }
    try { p = n.path(o.x, o.z, d.ax != null ? d.ax : d.x, d.az != null ? d.az : d.z, 12000); } finally { shut.forEach(function (k) { g.blocked[k] = 0; }); }
    if (!p || p.length < 2) return;
    q = [[o.x, o.z]].concat(p.slice(1)); if (d.ax != null) q.push([d.x, d.z]);
    if (long(q, 1, o.x, o.z) > long(o.path, o.pi + 1, o.x, o.z) + 9) return;                  // a long way round only for that: rather straight past
    q.round = w; q.led = true; o.path = q; o.pi = 0;
  }
  /* the rest of somebody's way is skipped */
  function atOnce(e) { var q = e && e.path; if (q && q.length > 1) { e.pi = q.length - 2; e.x = q[q.length - 1][0]; e.z = q[q.length - 1][1]; } }
  function guestsAtOnce() { for (var id in S.guests) { var e = ent(id); if (e) { atOnce(e); clearSpot(e, e.home, true); standAside(e, true); } } }
  function stepGuests(dt) {
    var here = S.place && S.place.person != null && !S.way ? S.place.person : null, id, g, e, h, u, a, pl = player();
    unstick(dt); goRound();
    for (id in S.guests) {
      g = S.guests[id]; e = ent(id); if (!e) continue; h = e.home; clearSpot(e, h); standAside(e);
      if (!g.ready || e.path) continue; g.t += dt;
      if (g.id === here && g.up < 1 && rises(e)) {                     // up from the chair and beside it
        g.up = Math.min(1, g.up + dt / 0.6); u = g.up * g.up * (3 - 2 * g.up);
        e.pose = g.up > 0.28 ? 'stand' : 'sit'; e.x = h.x + (h.ax - h.x) * u; e.z = h.z + (h.az - h.z) * u; e.phase += dt * 5;
      } else if (e.pose === 'stand') {                                 // nobody who passes by pushes them off their spot (OS.Sim keeps people apart)
        u = g.up >= 1 && h.ax != null; e.x = damp(e.x, u ? h.ax : h.x, 12, dt); e.z = damp(e.z, u ? h.az : h.z, 12, dt);
      }
      if (!pl || pl.wx == null || !e.vis || e.pose === 'lie') continue;
      a = Math.atan2(pl.wx - e.wx, pl.wz - e.wz);
      if (e.pose === 'sit') a = h.ry + clamp(wrap(a - h.ry), -0.8, 0.8);          // no way out of the seat: it turns as far as a chair turns
      if (g.id === here) e.ry = dampAngle(e.ry, a, 6, dt);
    }
  }
  function stepSettling(dt) {
    for (var i = settling.length - 1; i >= 0; i--) {
      var e = ent(settling[i]), d = e ? wrap((e.home.ry || 0) - e.ry) : 0;
      if (!e || e.path || e.held || e.pose !== 'sit' || Math.abs(d) < 0.01) { if (e && Math.abs(d) < 0.02) e.ry = e.home.ry || 0; settling.splice(i, 1); continue; }
      e.ry = dampAngle(e.ry, e.home.ry || 0, 6, dt);
    }
  }
  /* where the face of a person is, in the world */
  function faceOf(id, out) {
    var e = ent(id); if (!e || !e.vis) return false;
    out.x = e.wx; out.z = e.wz; out.y = e.wy + (e.pose === 'sit' ? (e.seatH || 0.46) + 0.81 : e.pose === 'lie' ? (e.lieH || 0.62) + 0.2 : 1.55); return true;
  }

  /* ---------- the view ----------
     Auto gaze turns the view to Buddy on the way and to whoever speaks after that, and steps back to show the whole workflow
     while its documents fly. It waits whenever the visitor looks round by hand (OS.Cam.sinceLook), and a press on the scene ends the long shot. */
  var REST = 2.4;                                                      // seconds after a look by hand before the view turns by itself again
  var fA = { x: 0, y: 0, z: 0 }, fB = { x: 0, y: 0, z: 0 };
  function camKind() { return hook('Cam', 'kind'); }
  function gazing() { return S.gaze && !S.paused && !(S.own > 0) && !(has('Cam', 'sinceLook') && OS.Cam.sinceLook() < REST); }
  function face() { return 1.07 + (S.me.lift || 0); }                  // the height of Buddy's face over its feet
  /* the view swings like a head: it starts and ends softly and never whips round */
  function turnTo(yaw, pitch, dt, w, top) {
    var G = OS.Cam.goal, e = wrap(yaw - G.yaw), n = Math.max(1, Math.ceil(dt / 0.034)), h = dt / n, i; top = top || 2.2;
    for (i = 0; i < n; i++) { S.yv = clamp(S.yv + (w * w * e - 2 * w * S.yv) * h, -top, top); G.yaw += S.yv * h; e -= S.yv * h; S.pv = clamp(S.pv + (w * w * (pitch - G.pitch) - 2 * w * S.pv) * h, -0.9, 0.9); G.pitch += S.pv * h; }
  }
  /* Seen from behind, once per stop: the side from which neither the visitor's own back nor a wall hides Buddy or whoever is presented. */
  function backWide() { var cam = OS.Render && OS.Render.camera; return Math.tan(20 * PI / 180) * ((cam && cam.aspect) || 1.6); }
  function behindView(q) {
    var walls = !!hook('Render', 'ceilOn'); if (q.back && q.back.walls === walls) return q.back; if (q.vx == null) return null;
    /* behind outer walls js/camera.js keeps the view inside them, so near a wall it comes closer */
    function reach(vx, vz, D) { var hw = plan.W / 2 - 0.35, hd = plan.D / 2 - 0.35; return !walls ? D : Math.min(D, Math.max(2.2, Math.min(vx ? ((vx > 0 ? hw : -hw) - q.vx) / vx : 99, vz ? ((vz > 0 ? hd : -hd) - q.vz) / vz : 99))); }
    var D = clamp(1.75 / backWide(), 5, 10.5), half = Math.atan(backWide()) * 0.84, plan = planOf(q.tile), h = q.person != null ? spotOf(q.person) : null, base = h ? Math.atan2(-(h.x - q.vx), -(h.z - q.vz)) : q.yaw != null ? q.yaw : Math.atan2(-(q.x - q.vx), -(q.z - q.vz)), best = null;
    [0.5, -0.5, 0.8, -0.8, 0.25, -0.25, 1.15, -1.15].concat(half < 0.3 ? [0.1, -0.1, 0.38, -0.38, 0.65, -0.65] : []).forEach(function (o, i) { [0.4, 0.62].forEach(function (p, j) {
      var yaw = base + o, vx = Math.sin(yaw) * Math.cos(p), vz = Math.cos(yaw) * Math.cos(p), r = reach(vx, vz, D), cx = q.vx + vx * r, cz = q.vz + vz * r, cy = 1.45 + Math.sin(p) * r, c = i * 0.12 + j * 0.3, me = Math.atan2(q.vx - cx, q.vz - cz);
      function hid(x, y, z) { var a = Math.abs(wrap(Math.atan2(x - cx, z - cz) - me)); return (see(plan, cx, cy, cz, x, y, z) < 0.97 ? 3 : 0) + Math.max(0, Math.min(0.2, half * 0.6) - a) * 12 + Math.max(0, a - half) * 60; }
      c += hid(q.x, 1.15, q.z) + (h ? hid(h.x, h.y, h.z) : 0) + (see(plan, cx, cy, cz, q.vx, 1.4, q.vz) < 0.95 ? 2 : 0);
      if (!best || c < best.c) best = { c: c, yaw: yaw, pitch: p, walls: walls };
    }); });
    return (q.back = best);
  }
  function stepView(dt) {
    var C = OS.Cam, G = C && C.goal, pl = player(), me = S.me; if (!G || !pl) return;
    if (S.film) { stepFilm(dt); return; }
    if (S.glide) { stepGlide(dt); return; }
    if (OS.state.mode !== 'walk') { stepOutside(dt); return; }
    if (camKind() !== 'walk' || !gazing() || pl.wx == null) { S.yv = S.pv = 0; return; }
    var eyes = C.walkState().firstPerson, walking = !!S.way, b = inWorld(fA), who = S.look, p = S.place && S.place.person, near = false, q;
    if (b) { fA.y += face(); if (walking) { q = eyes && halfWide() < 0.6 ? 0.25 : 0.75; fA.x -= (me.wx || 0) * q; fA.z -= (me.wz || 0) * q; } }            // on the way the look goes along the way, Buddy a little beside the middle
    if (!walking) { near = p != null && faceOf(p, fB); if (who !== 'bot' && who != null && who !== p) near = faceOf(who, fB) || near; }
    if (!b && !near) { S.yv = S.pv = 0; return; }
    if (!near) { fB.x = fA.x; fB.y = fA.y; fB.z = fA.z; } else if (!b) { fA.x = fB.x; fA.y = fB.y; fA.z = fB.z; }
    var k = !near ? 0 : who === 'bot' ? 0.42 : S.step.who === 'bot' && halfWide() < 0.5 ? 0.5 : 0.72, fx = fA.x + (fB.x - fA.x) * k, fy = fA.y + (fB.y - fA.y) * k, fz = fA.z + (fB.z - fA.z) * k;
    var dx = fx - pl.wx, dz = fz - pl.wz, d = Math.sqrt(dx * dx + dz * dz); if (d < 0.9) { S.yv = damp(S.yv, 0, 6, dt); G.yaw += S.yv * dt; return; }      // it is just passing: no whirl
    var yaw = Math.atan2(-dx, -dz), st = hook('Cam', 'onStairs'), steep = !!(st || me.on), pitch = eyes ? clamp(Math.atan2(pl.wy + EYE - fy, d), steep ? -0.5 : -0.4, steep ? 0.62 : 0.5) : 0.4, half, yA, sep, a, m;
    half = halfWide(); yA = Math.atan2(-(fA.x - pl.wx), -(fA.z - pl.wz));
    if (eyes && near) {                                                // both faces in the picture as far as it is wide enough, whoever speaks for certain
      sep = wrap(Math.atan2(-(fB.x - pl.wx), -(fB.z - pl.wz)) - yA); a = Math.abs(sep); m = half * 0.72;
      yaw = yA + (sep < 0 ? -1 : 1) * (a <= 2 * m ? clamp(a * k, a - m, m) : half < 0.5 && a < half * 1.8 ? a / 2 : who === 'bot' ? m : a - m);
    } else if (!near && !walking && S.place && S.place.yaw != null && pl.tile === S.place.tile && dist(pl.x, pl.z, S.place.vx, S.place.vz) < 1.2) { m = Math.min(half * 0.5, Math.max(0.04, half - 0.25)); yaw = yA + clamp(wrap(S.place.yaw - yA) * 0.45, -m, m); }      // Buddy and what it talks about; Buddy whole on a narrow screen too
    if (!st) S.lid = 0;
    if (!eyes) {                                                       // seen from behind: past the visitor's own back
      if (st) { yaw = 0; pitch = hallPitch(st); if (S.cut) { S.cut = false; C.state.pitch = G.pitch = pitch; S.pv = 0; } }      // from the hall, where every staircase begins and ends (R.stairPath)
      else if (walking) yaw += 0.36;
      else { q = S.place && S.place.tile === pl.tile && dist(pl.x, pl.z, S.place.vx, S.place.vz) < 1.2 ? behindView(S.place) : null; yaw = q ? q.yaw : yaw + 0.45; pitch = q ? q.pitch : 0.45; }
    }
    if (eyes && walking && dt > 0) {
      m = S.yt != null ? clamp(wrap(yaw - S.yt) / dt, -1.9, 1.9) : 0; S.yt = yaw; S.yr = damp(S.yr || 0, m, 6, dt); yaw += S.yr * (half < 0.5 ? 0.24 : steep ? 0.16 : 0.26);
    } else { S.yt = null; S.yr = 0; }
    turnTo(yaw, pitch, dt, eyes && walking && half < 0.5 ? 7.5 : eyes && steep ? 6 : walking ? (eyes ? 4.2 : 3) : 3.6, eyes && half >= 0.5 ? 1.9 : 2.2);      // the narrow picture of a phone follows more closely
    if (!eyes) {                                                       // the distance is set once for the way and once for the talk; whoever zooms by hand keeps their own
      var want = clamp(1.75 / backWide(), st ? 9.5 : walking ? 7 : 5, 10.5);
      if (S.zoom != null && Math.abs(G.dist - S.zoom) > 0.25 && !S.zooming) S.ownZoom = true;
      if (S.ownZoom) S.ownDist = G.dist; else { S.zooming = Math.abs(G.dist - want) > 0.05; G.dist = damp(G.dist, want, 2, dt); S.zoom = G.dist; }
    } else { S.zoom = null; S.ownZoom = false; }
  }
  /* On a staircase seen from the hall js/camera.js keeps the view under the floor above, by coming closer. Flatter instead: then the whole
     flight stays in the picture, Buddy with it. In the middle of the landing the view changes sides of a floor, in one cut. */
  function hallPitch(st) {
    var P = S.stairs, C = OS.Cam, R = OS.Render, s, q, on = -1, lid, r; if (!st.spread || !P || !P.pts || P.from !== st.from || !R.tile(P.lower)) return 0.46;
    s = st.at * P.len[P.len.length - 1]; r = OS.Building.flights(P.H).rise;
    for (q = 1; q < P.pts.length; q++) if (P.pts[q].st && (on < 0 || s > (P.len[q - 3] + P.len[q - 2]) / 2)) on++;
    q = on + (on % 2 ? 3 : 2); if (S.lid && S.lid !== q) S.cut = true; S.lid = q; lid = R.tile(P.lower).y + r * q - 0.45;
    return clamp(Math.asin(clamp((lid - C.state.ty) / OS.Cam.goal.dist, 0.02, 0.9)), 0.03, 0.46);
  }
  /* the views from outside: keep Buddy in the picture */
  function stepOutside(dt) {
    var R = OS.Render, me = S.me, t = R.tile(me.tile); if (!t || !S.follow || R.moving()) return;
    S.focusT = (S.focusT || 0) + dt; if (S.focusT < (me.moving ? 0.5 : 1.6)) return; S.focusT = 0;
    if (OS.state.mode === 'floor' && isFloor(t.plan) && OS.state.floor !== t.plan.index) { OS.setFloor(t.plan.index); return; }
    if (gazing()) hook('Cam', 'focus', t.x + me.x, t.y + me.y, t.z + me.z, OS.state.mode === 'floor' ? 34 : 60);
  }

  /* ---------- the long shot of a workflow ---------- */
  function flowsOf(show) {
    var w = OS.world; if (!show || !w) return [];
    if (show.wfId) return (w.workflows[show.wfId] ? w.workflows[show.wfId].flows : []).map(function (i) { return w.flows[i]; }).filter(Boolean);
    return w.flows.filter(function (f) {
      if (show.all) return true;
      if (show.flowId != null) return f.id === show.flowId;
      if (show.shId) { var a = w.people[f.fromId], b = w.people[f.toId], s = shOf(show.shId); return !!s && ((a && a.outside && a.siteIdx === s.siteIdx) || (b && b.outside && b.siteIdx === s.siteIdx)); }
      return show.deptId ? f.deptId === show.deptId : false;
    });
  }
  function shOf(id) { return (OS.world.stakeholders || []).filter(function (s) { return s.id === id; })[0] || null; }
  /* Which lines are told from far: those in which Buddy names a document of the workflow that is flying (where none does, the second
     line it says alone), what goes in and out of an outside party, and the first two lines about everything at once. */
  function farLines(c) {
    var st = c.steps, far = [], i, j, k, show = null, run, docs;
    if (c.far) return c.far;
    for (i = 0; i < st.length; i = j) {
      if (st[i].show !== undefined) show = st[i].show; run = [];
      for (j = i; j < st.length && (j === i || st[j].show === undefined); j++) if (st[j].who === 'bot' && !(st[j].go && st[j].go.person != null) && (st[j].look == null || st[j].look === 'bot')) run.push(j);
      if (!show || show === 'none' || show.deptId || show.floor != null) continue;
      if (show.all) run = run.slice(0, 2);
      else if (show.wfId) {
        docs = flowsOf(show).map(function (f) { return String(f.doc || '').toLowerCase(); }).filter(function (d) { return d.length > 3; });
        k = run.filter(function (n) { var t = st[n].say.toLowerCase(); return docs.some(function (d) { return t.indexOf(d) >= 0; }); });
        run = k.length ? k : run.slice(1, 2);
      }
      run.forEach(function (n) { far[n] = true; });
    }
    return (c.far = far);
  }
  function filmWanted() {
    return !!(S.step && S.far && S.gaze && !S.paused && S.showing && S.phase !== 'done' && (S.phase !== 'way' || S.film) && !S.way && OS.state.mode === 'walk' && S.noFilm !== S.showKey && !S.byHand && has('Cam', 'deskView'));
  }
  /* The floors its documents touch (one floor stays as it is; more than one: the whole building, one floor over the other), and the points
     that have to be in the picture: both ends of every document and the top of its way. */
  function reach(show) {
    var L = OS.layout, o = { pairs: [], lo: 1e9, hi: -1e9 };
    function end(id) { var h = L.home[id], p = h && planOf(h.tile); if (!p) return null; if (isFloor(p)) { o.lo = Math.min(o.lo, p.index); o.hi = Math.max(o.hi, p.index); } return { tile: h.tile, x: h.x, z: h.z, floor: isFloor(p) }; }
    flowsOf(show).forEach(function (f) { var a = end(f.fromId), b = end(f.toId); if (a && b) o.pairs.push([a, b]); });
    return o;
  }
  function pointsOf(r) {
    var R = OS.Render, out = [];
    r.pairs.forEach(function (q) {
      var e = q.map(function (h) { var t = R.tile(h.tile); return { x: t.tx + h.x, y: t.ty + 1.25, z: t.tz + h.z }; }), a = e[0], b = e[1], len = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z));
      out.push(a, b, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 4 + (Math.max(a.y, b.y) + clamp(len * 0.3, 2.4, 16)) / 2, z: (a.z + b.z) / 2 });      // the bow that js/satellite.js draws
    });
    return out;
  }
  /* Where the camera stands so that all these points just fill the free part of the picture, seen from this side: measured along the picture's
     own three directions (right, up, into it), so nothing is cut off and nothing is smaller than it has to be. */
  function fitView(pts, yaw, pitch) {
    var z = OS.Render.size(), m = hook('Hud', 'insets') || {}, w = Math.max(160, z.w - (m.left || 0) - (m.right || 0)), h = Math.max(160, z.h - (m.top || 56) - (m.bottom || 0)), t = Math.tan(17 * Math.PI / 180) / z.h;
    var th = t * Math.max(w * 0.62, w - 190), tv = t * Math.max(h * 0.62, h - 160), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), a0 = -1e9, a1 = -1e9, b0 = -1e9, b1 = -1e9, d0 = 1e9, d1 = -1e9;
    pts.forEach(function (p) {
      var a = p.x * cy - p.z * sy, b = -p.x * sy * sp + p.y * cp - p.z * cy * sp, d = -p.x * sy * cp - p.y * sp - p.z * cy * cp;
      a1 = Math.max(a1, a - th * d); a0 = Math.max(a0, -a - th * d); b1 = Math.max(b1, b - tv * d); b0 = Math.max(b0, -b - tv * d); d0 = Math.min(d0, d); d1 = Math.max(d1, d);
    });
    var a = (a1 - a0) / 2, b = (b1 - b0) / 2, c = (d0 + d1) / 2, dist = Math.max(15, Math.max((a0 + a1) / th, (b0 + b1) / tv) / 2 + c);
    return { x: a * cy - b * sy * sp - c * sy * cp, y: b * cp - c * sp, z: -a * sy - b * cy * sp - c * cy * cp, yaw: yaw, pitch: pitch, dist: dist };
  }
  /* how much the names of the documents, one at the top of every line, would cover one another in that view */
  function namesCovered(pts, f) {
    var k = OS.Render.size().h / 2 / Math.tan(17 * PI / 180), cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), cp = Math.cos(f.pitch), sp = Math.sin(f.pitch), q = [], n = 0, i, j, x, y, z, w;
    for (i = 2; i < pts.length; i += 3) { x = pts[i].x - f.x; y = pts[i].y - f.y; z = pts[i].z - f.z; w = k / Math.max(1, f.dist - x * sy * cp - y * sp - z * cy * cp); q.push([(x * cy - z * sy) * w, (-x * sy * sp + y * cp - z * cy * sp) * w]); }
    for (i = 0; i < q.length; i++) for (j = 0; j < i; j++) n += Math.max(0, 1 - Math.abs(q[i][0] - q[j][0]) / 140) * Math.max(0, 1 - Math.abs(q[i][1] - q[j][1]) / 30);
    return n;
  }
  function frameOf(r) {
    var pts = pointsOf(r), map = layoutNow() === 'map', pitch = map ? 0.8 : layoutNow() === 'stack' ? 0.36 : 0.66, now = OS.Cam.state.yaw, best = null, bs = 1e9;
    [0.3, 0.6, 0.9, -0.3, -0.6, -0.9].forEach(function (y) { var f = fitView(pts, y, pitch), v = f.dist * (1 + 0.08 * Math.abs(wrap(y - now))) * (1 + 0.06 * namesCovered(pts, f)); if (v < bs) { bs = v; best = f; } });
    best.pts = pts; best.map = map; return best;
  }
  function openFilm() {
    var C = OS.Cam, G = C.goal, f, r = reach(S.showing), here = planOf(S.me.tile), old = S.film, stack = r.lo !== r.hi || (here && isFloor(here) && here.index !== r.lo);
    if (r.hi < 0) { S.noFilm = S.showKey; return; }
    if (!old) S.film = { t: 0, was: { yaw: G.yaw, pitch: G.pitch, dist: G.dist }, layout: layoutNow() };
    S.film.key = S.showKey;
    if (layoutNow() !== 'map' && OS.setWalkLayout) { r.want = stack ? 'stack' : S.film.layout; if (layoutNow() !== r.want) { S.mine = true; try { OS.setWalkLayout(r.want); } finally { S.mine = false; } } }
    if (!old) { hook('Cam', 'deskView', OS.world.people[0].id); if (camKind() !== 'cine') { S.film = null; S.noFilm = S.showKey; return; } }
    f = S.film.f = frameOf(r); f.yaw = C.state.yaw + wrap(f.yaw - C.state.yaw); aim(f);
    doc.body.classList.add('is-buddy-film');
  }
  function aim(f) { var G = OS.Cam.goal; G.tx = f.x; G.ty = f.y; G.tz = f.z; G.yaw = f.yaw; G.pitch = f.pitch; G.dist = f.dist; }
  function stepFilm(dt) {
    var f = S.film, v; f.t += dt;
    if (camKind() !== 'cine') { S.film = null; doc.body.classList.remove('is-buddy-film'); return; }          // the view was changed from outside
    v = fitView(f.f.pts, f.f.yaw + (calm() ? 0 : Math.sin(f.t * 0.12) * 0.22), f.f.pitch); aim(v);      // a slow drift to and fro, so that the depth of the building shows
  }
  /* Back to walking behind Buddy: seen from behind the view comes down in a little over a second; through the eyes it cannot fly
     into a head, so the picture fades for a moment. now: no waiting for the fade. */
  function closeFilm(now) {
    var C = OS.Cam, G = C.goal, s = C.state, f = S.film, pl = player(); if (!f) return;
    if (!now && C.walkState().firstPerson && !calm()) { if (!f.cut) { f.cut = true; veil(function () { if (S.film && S.film.cut) closeFilm(true); }); } return; }
    S.film = null; doc.body.classList.remove('is-buddy-film');
    var from = { yaw: s.yaw, pitch: s.pitch, dist: s.dist };
    hook('Cam', 'deskView', null);
    if (layoutNow() !== f.layout && OS.setWalkLayout && OS.state.mode === 'walk') { S.mine = true; try { OS.setWalkLayout(f.layout); } finally { S.mine = false; } }
    if (C.walkState().firstPerson || calm()) {
      var t = OS.Render.tile(pl.tile); if (t && camKind() === 'walk') C.set({ tx: t.tx + pl.x, ty: t.ty + (pl.y || 0) + 1.6, tz: t.tz + pl.z }, true);
      if (gazing() && pl.tile === S.me.tile && camKind() === 'walk') faceUp(pl);      // the fade opens on Buddy and whoever it talks about
      return;
    }
    S.glide = { t: 0, from: from, to: { yaw: G.yaw, pitch: G.pitch, dist: G.dist } };
    stepGlide(0);
  }
  function stepGlide(dt) {
    var g = S.glide, G = OS.Cam.goal, u, e; g.t += dt / clamp(0.9 + Math.abs(wrap(g.to.yaw - g.from.yaw)) * 0.6, 1.1, 2.4); u = Math.min(1, g.t); e = u * u * (3 - 2 * u);
    if (camKind() !== 'walk' || (g.t > 0.05 && has('Cam', 'sinceLook') && OS.Cam.sinceLook() < 0.2)) { G.dist = g.to.dist; S.glide = null; return; }
    G.yaw = g.from.yaw + wrap(g.to.yaw - g.from.yaw) * e; G.pitch = g.from.pitch + (g.to.pitch - g.from.pitch) * e;
    G.dist = Math.exp(Math.log(Math.max(0.5, g.from.dist)) * (1 - e) + Math.log(Math.max(0.5, g.to.dist)) * e);
    if (u >= 1) { S.glide = null; S.zoom = G.dist; }
  }

  /* ====================================================================================================
     Part 4. The tour: which line, when it begins (Buddy has arrived, the visitor is there, the person is at their place),
     how fast its words appear, the voice that says it, and what comes next.
     S.phase: 'way' on the way or waiting, 'type' the words appear, 'hold' the line stands, 'done' after the last one.
     ==================================================================================================== */
  var TYPE_MS = 24, CHAR_MS = 52, HOLD_MS = 1100, VOICE_GAP = 300;
  var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  var BOT = { voice: 'm', seed: 90210 };                               // Buddy's own voice: always the same one

  /* What the visitor can do: a chapter of its own after the welcome, told in the lobby. The script is about the company, this is about the page.
     [heading, line, the buttons that glow meanwhile, what flies]. A visitor who has heard it once is not told again, except by picking it. */
  function guideOf() {
    var fingers = !!(OS.isTouch && OS.isTouch()), small = root.innerWidth < 640, words = 'one two three four five six seven eight nine ten eleven twelve'.split(' ');
    function num(l) { var n = (l || []).length; return words[n - 1] || String(n); }
    function t(keys, touch) { return fingers ? touch : keys; }
    var l = [
      ['Your turn', 'One thing before we set off. Here is what you can do in this building yourself, and you can try it while I talk. If you know your way around, skip this chapter.', '[data-bud="skipch"]'],
      ['Walking', t('You walk with W, A, S and D, and W twice makes you run.', 'You walk with the stick down there, and if you push it past the rim, you run.') + ' The stairs are ordinary stairs, and the lift takes you to the floor you pick.', t('', '.stage-joy')],
      ['Flying', t('Space is a jump, and Space twice makes you fly. Then Space takes you up and Shift takes you down,', 'Up is a jump, and Up twice makes you fly. Then hold Up to rise and Down to sink,') + ' and as soon as your feet touch a floor you walk again.', t('[data-hud="walk-fly"]', '.stage-pad .is-up, .stage-pad .is-down')],
      ['Looking around', t('F changes between your own eyes and a view from behind. L locks the mouse, so that it turns your head as in a game, and Esc gives you the cursor back.', 'The eye changes between your own eyes and a view from behind. Drag across the picture to look around.'), t('[data-hud="walk-view"], [data-hud="walk-lock"]', '[data-hud="walk-view"], .stage-pad .is-view')],
      ['The views', 'Up there you choose how the building stands. One floor cut open, all floors, or the satellite view with everybody the company deals with. Walls takes the glass and the ceilings away, or puts them back.' + t(' The keys 1 to 5 do the same.', ''), '#hud-modes'],
      ['People', t('Click', 'Tap') + ' anybody, and a card tells you what they are doing right now, who they report to and how their department works. ' + t('Then T shadows them through their day, and R lights up their workflows.', 'From there you can shadow them, or light up their workflows.'), root.innerWidth < 1000 ? '' : '[data-hud="walk-shadow"], [data-hud="walk-wf"]'],
      ['Documents', 'Every line in the air is a document on its way from one person to another. Under Workflows you pick a single process, and only its documents stay, numbered from first to last.', '.hud-filter__pick', { all: true }],
      ['Shadowing', 'With Shadow someone, up there, you find the right person. Type a job, a department or a wish, such as somebody who approves payments. You spend the day at their side and see what an AI could take over.', '.ask-tool', 'none'],
      ['The overview', 'The org chart shows who reports to whom. The ranking sorts every job by what an AI could save there, and the percentage counts how much of that you have ticked as understood.', '#hud-chart, #hud-atlas button'],
      ['Other companies', (small ? 'At the top' : 'At the top left') + ' you change the company. There are ' + num(OS.ORG_ORDER) + ' of them, from a hospital to a law firm, and each comes in ' + num(OS.SIZES) + ' sizes.', '#hud-org, #hud-size'],
      ['The small buttons', small ? 'Behind the three dots are the org chart, the quests, day and night, speed and quality, and the hints, whenever you need them again.' : 'The small buttons are for music, for speed and quality, and for day and night. The question mark shows the hints again whenever you need them.', small ? '#hud-more' : '#hud-music button, #hud-quality, #hud-theme, #hud-help'],
      ['And me', 'And down here you steer me. Pause me, skip a line, jump to a chapter, make me faster or slower. Without auto follow and auto gaze you walk and look for yourself, and I wait for you.', '.bud-ctl'],
      ['Off we go', 'That is all. Come, let us meet the people who run this place.']
    ];
    return { id: 'guide', kind: 'guide', title: 'What you can do here', sub: 'Walking \u00b7 views \u00b7 people \u00b7 documents', steps: l.map(function (x, i) {
      var s = { who: 'bot', section: x[0], say: x[1] }; if (x[2]) s.mark = x[2]; if (x[3]) s.show = x[3];
      if (!i) { s.go = { floor: 0, place: 'lobby' }; s.show = 'none'; } if (x[0] === 'People') s.pick = true; return s;
    }) };
  }
  /* "Click anybody": Buddy does it once with somebody near, where there is room for the card, and lets go of them with the line */
  function demoPick(on) {
    var id = S.pick, pl = player(), plan = planOf(S.me.tile), best = null, bd = 14;
    if (!on) { S.pick = null; if (id != null && OS.state.selectedId === id) OS.selectPerson(null); return; }
    if (root.innerWidth < 1000 || !OS.selectPerson || !pl || pl.tile !== S.me.tile || OS.state.selectedId != null || OS.state.mode !== 'walk') return;
    OS.Sim.ents.forEach(function (e, k) {
      var p = OS.world.people[k], d = p && !p.outside && e.tile === pl.tile && !e.moving ? dist(e.x, e.z, pl.x, pl.z) : 99;
      if (d > 1.2 && d < bd && see(plan, pl.x, EYE, pl.z, e.x, 1.3, e.z) > 0.9) { bd = d; best = k; }
    });
    if (best != null) { S.pick = best; OS.selectPerson(best); }
  }
  function guideHeard(yes) { if (yes) storeSet('buddy.guide', 1); return +storeGet('buddy.guide', 0) === 1; }
  /* the buttons a line is about glow, and Buddy points at them */
  function setMark(sel) {
    if (S.mark) S.mark.els.forEach(function (e) { e.classList.remove('bud-mark'); });
    S.mark = sel && doc.querySelectorAll ? { sel: sel, t: 0, els: [], at: null } : null; stepMark(0);
  }
  function stepMark(dt) {
    var m = S.mark, els, r, w = { x: 0, y: 0, z: 0 }, q = { x: 0, y: 0, vis: true }; if (!m || (m.t -= dt) > 0) return; m.t = 0.4;      // the page writes its buttons anew now and then
    els = Array.prototype.filter.call(doc.querySelectorAll(m.sel), function (e) { return e.offsetWidth > 0; });
    m.els.forEach(function (e) { if (els.indexOf(e) < 0) e.classList.remove('bud-mark'); }); els.forEach(function (e) { e.classList.add('bud-mark'); }); m.els = els; m.at = null;
    if (els.length && inWorld(w) && hook('Render', 'project', w.x, w.y + 1.2, w.z, q) !== false && isFinite(q.x)) { r = els[0].getBoundingClientRect(); m.at = { x: r.left + r.width / 2 - q.x, y: r.top + r.height / 2 - q.y }; }
  }

  function chapterOf(i) { return S.script.chapters[i]; }
  function personOf(id) { return OS.world && id != null && id !== 'bot' ? OS.world.people[id] : null; }
  function speakerOf(st) { var p = personOf(st.who); return p ? { voice: p.voice, seed: p.seed } : BOT; }
  function lastOf(ch, i, key) { var s = chapterOf(ch).steps; for (; i >= 0; i--) if (s[i][key] !== undefined) return s[i][key]; return undefined; }
  function firstGo(ch) { var c = chapterOf(ch); return c.deptId ? { dept: c.deptId } : { floor: 0, place: 'lobby' }; }
  /* Where a line is said. The script names the places; besides that Buddy walks to whoever speaks or is spoken to when they are further off
     than one talks, or when they are not in one picture with Buddy from where the visitor stands. now: the place of the line before. */
  function goOf(st, now) {
    var id = personOf(st.who) ? +st.who : personOf(st.look) ? +st.look : null, h, q; if (st.go) now = st.go;
    if (id == null || !(h = spotOf(id)) || (now && now.person != null && +now.person === id)) return now;
    q = !now ? null : S && S.place && S.goKey === JSON.stringify(now) ? S.place : placeOf(now, null); if (!q || q.tile !== h.tile) return { person: id };
    if (q.vx == null) return dist(q.x, q.z, h.x, h.z) < 3 ? now : { person: id };
    var off = Math.abs(wrap(Math.atan2(h.x - q.vx, h.z - q.vz) - Math.atan2(q.x - q.vx, q.z - q.vz))), d = dist(q.vx, q.vz, h.x, h.z);
    return off < 0.95 && d < (now.person != null ? 4.5 : 6) && (!planOf(q.tile).nav || see(planOf(q.tile), q.vx, EYE, q.vz, h.x, h.y - 0.1, h.z) > 0.93) ? now : { person: id };
  }
  /* the place of line i of a chapter that is not reached line by line */
  function goAt(ch, i) { var s = chapterOf(ch).steps, now = firstGo(ch), k; for (k = 0; k <= i; k++) now = goOf(s[k], now); return now; }

  /* step i of chapter ch. jump: picked by hand, so whatever comes before it (place, documents) is made up for and a long way is not walked */
  function enter(ch, i, jump) {
    var c = chapterOf(ch), st = c.steps[i], go, key, place = null, keep = [], nx, ch0 = S.ch, pl = player(), off;
    cutVoice(); quiet();
    S.ch = ch; S.i = i; S.step = st; S.look = st.look != null ? st.look : st.who; S.phase = 'way'; S.wait = 0; S.waiting = false;
    S.text = String(st.say || ''); S.len = S.text.length; S.shown = 0; S.t = 0; S.far = !!farLines(c)[i];
    S.showNext = jump ? lastOf(ch, i, 'show') : st.show; if (jump && S.showNext === undefined) S.showNext = 'none';
    go = jump ? goAt(ch, i) : goOf(st, i === 0 && ch !== ch0 && c.deptId ? firstGo(ch) : S.go); S.go = go;
    if (go) { key = JSON.stringify(go); if (key !== S.goKey) { place = placeOf(go, S.me); if (place) S.goKey = key; } }
    // who has to be at their place: whoever is being presented, whoever speaks or is looked at, and whoever comes next
    [place ? place.person : S.place && S.place.person, st.who, st.look].forEach(function (id) { if (personOf(id)) keep.push(+id); });
    nx = c.steps[i + 1]; if (nx) [nx.go && nx.go.person, nx.who].forEach(function (id) { if (personOf(id)) keep.push(+id); });
    releaseBut(keep); keep.forEach(invite);
    if (place) {
      // somewhere of their own, in the air or on another floor: Buddy fetches them for the next stop
      off = S.own > 0 && S.follow && pl && (hook('Cam', 'walkState').flying || pl.tile !== S.me.tile || gap() > 9) && (place.tile !== pl.tile || dist(place.x, place.z, pl.x, pl.z) > 9); S.own = 0;
      if (off) jumpTo(place);
      else if (jump && (place.tile !== S.me.tile || dist(place.x, place.z, S.me.x, S.me.z) > 9 || S.way)) jumpTo(place);
      else goTo(place);
      S.place = place;
    }
    if (ch !== ch0) S.own = Math.min(S.own, 3);
    if (jump) S.noFilm = '';
    remember();
    paintStep(ch !== ch0 || !!jump);
    OS.bus.emit('buddy:step', { chapter: c.id, index: i, who: st.who });
  }
  function begin() {
    var st = S.step, was = S.showKey;
    setShow(S.showNext); S.showAge = S.showKey === was ? S.showAge + 1 : 0;
    S.phase = 'type'; S.t = 0; S.shown = calm() ? S.len : 0; S.dwell = CHAR_MS * S.len + HOLD_MS; S.waiting = false; S.vWant = true;
    if (personOf(st.who)) { hook('Sim', 'arms', +st.who, 'talk'); acting(st.who, true); S.acting = +st.who; }
    if (st.pick) demoPick(true);
    paintLine(true); setMark(st.mark);
  }
  /* is somebody whom a line is about at their place already? */
  function isThere(id) { var g; if (!personOf(id) || !ent(id)) return true; g = S.guests[id]; return !!g && g.ready && g.t > 0.35; }
  function quiet() { setMark(null); if (S.pick != null) demoPick(false); if (S.acting != null) { acting(S.acting, false); hook('Sim', 'arms', S.acting, 'idle'); S.acting = null; } }
  function advance() {
    var c = chapterOf(S.ch);
    if (S.i + 1 < c.steps.length) { enter(S.ch, S.i + 1); return; }
    markSeen(c.id); var n = S.ch + 1; if (c.id === 'guide') guideHeard(true); else if (chapterOf(n) && chapterOf(n).id === 'guide' && guideHeard()) n++;
    if (n < S.script.chapters.length) { enter(n, 0); return; }
    cutVoice(); quiet(); S.phase = 'done'; S.film && closeFilm(); setShow('none'); forget(); paintStep(true);
  }
  function setShow(show) {
    if (show === undefined) return;
    var f = show && show !== 'none' ? show : null, key = f ? JSON.stringify(f) : '';
    if (key === S.showKey) return;
    S.showKey = key; S.showing = f; S.showAge = 0;
    doc.body.classList.toggle('is-buddy-none', !f);                    // nothing is shown: nothing is announced either (css/buddy.css)
    if (OS.setWalkFlows) { try { OS.setWalkFlows(f || { none: true }); } catch (e) { if (root.console) console.error('[buddy] flows', e); } }
    paintBot();
  }
  /* is the visitor there to listen? */
  function together() {
    var pl = player(), t; if (S.veil) return false; if (OS.state.mode !== 'walk' || !pl || !pl.active) return true;
    if (S.own > 1e8) return true;                                      // they are trying things out while Buddy talks
    if (!isFloor(planOf(S.me.tile))) { t = OS.Render.tile(S.me.tile); return !t || pl.wx == null || dist(pl.wx, pl.wz, t.x + S.me.x, t.z + S.me.z) < 14; }
    return S.follow ? gap() < 5.4 || S.wait > 7 : gap() < 9;
  }
  function talk(dt) {
    var st = S.step, ms = dt * 1000, n, pl = player();
    if (S.phase === 'done') return;
    S.rest = S.film || (!S.way && !(pl && pl.moving) && Math.abs(S.yv || 0) < 0.3) ? (S.rest || 0) + dt : 0;      // since when everybody stands and the view has come to rest
    if (S.phase === 'way') {
      if (!S.way) S.wait += dt;
      if (S.way) {                                                     // the last steps to where it is going: it starts to speak
        if (!(st.who === 'bot' && S.leg === S.way.length - 1 && wayLeft() < 4.2 && (!S.follow || gap() < 6) && isThere(st.look))) return;
      } else {
        if (!together()) { if (!S.waiting && S.wait > 0.8) { S.waiting = true; paintLine(true); } return; }
        if (S.wait < 6 && !(isThere(st.who) && isThere(st.look))) return;
        if (OS.Render.moving() && S.wait < 3) return;
      }
      begin();
    }
    if (S.vWant) sayAloud();
    S.t += ms * S.speed;
    if (S.vOn && (S.vT += ms) > S.vMax) voiceOver(false);              // a voice that never reports its end does not hold the tour up
    if (S.phase === 'type') {
      n = Math.min(S.len, Math.floor(S.t / TYPE_MS));
      if (S.vOn) n = Math.max(S.shown, Math.min(n, voiceShown(), S.shown + Math.max(1, Math.round(ms * S.speed / TYPE_MS))));      // the words appear as they are said
      if (n !== S.shown) { S.shown = n; paintLine(false); }
      if (n >= S.len) S.phase = 'hold';
    }
    if (S.phase === 'hold') {
      if (!S.vOn && S.acting != null && S.t > S.len * TYPE_MS + 200) quiet();
      if (S.t >= S.dwell && !S.vOn && !S.vWant && !S.way && (S.rest > 0.5 || !S.follow || S.t > S.dwell + 4000)) advance();      // a short line said on arrival: first the look at whoever it is about
    }
  }
  /* 0 closed, 1 wide open: the mouth of whoever speaks this line */
  function mouth() {
    if (S.phase === 'type') return S.vOn && S.shown >= voiceShown() && S.vB ? 0.1 : mouthAt(S.text, S.shown);
    return S.phase === 'hold' && S.vOn ? 0.25 + 0.75 * Math.abs(Math.sin(S.time * 8.3) * Math.sin(S.time * 3.1 + 1)) : 0;
  }

  /* ---------- the voice: as in js/ui/shadow.js, Part 2 ----------
     vWant the line waits to be said, vOn it is being said, vTok changes with every line so that late calls of an old one are ignored,
     vB and vCap: the voice reports its words, vSent and vSentDue: it reports only its sentences */
  function canSpeak() { try { return has('Voice', 'speak') && has('Voice', 'available') && !!OS.Voice.available(); } catch (e) { return false; } }
  function voiceRate() { return clamp(1 + (S.speed - 1) * 0.45, 0.85, 1.5); }
  function cutVoice() {
    if (!S) return;
    S.vTok = (S.vTok || 0) + 1; S.vOn = S.vB = S.vWant = false;
    if (has('Voice', 'speaking') && hook('Voice', 'speaking')) hook('Voice', 'cancel');
    hook('Sfx', 'hush');
  }
  function sayAloud() {
    var s = S, st = s.step, sp = speakerOf(st), tok, rate, pk, ok, nx;
    s.vWant = false; if (!s.text) return;
    if (!s.voice || !canSpeak()) { mumble(sp); return; }
    tok = ++s.vTok; rate = voiceRate(); pk = hook('Voice', 'pick', sp.voice);
    s.vOn = true; s.vT = 0; s.vCap = 0; s.vCapT = 0; s.vSent = 0; s.vSentDue = 900; s.vB = !!(pk && pk.words === true); s.vMax = (s.len * 120 + 5000) / rate;
    ok = hook('Voice', 'speak', s.text, { voice: sp.voice, seed: sp.seed, rate: rate,
      onsentence: function (e) { if (S !== s || s.vTok !== tok || !e) return; s.vSent = Math.max(s.vSent, e.end); s.vSentDue = s.vT + (e.end - e.char) * 80 / rate + 2500; },
      onboundary: function (e) { if (S !== s || s.vTok !== tok || !e) return; s.vB = true; s.vCap = Math.max(s.vCap, e.end > e.char ? e.end : e.char + 1); s.vCapT = s.vT; },
      onend: function (r) { if (S === s && s.vTok === tok) voiceOver(!!(r && r.ok)); } });
    if (!ok && S === s && s.vTok === tok) { s.vOn = false; mumble(sp); return; }
    nx = chapterOf(s.ch).steps[s.i + 1]; if (nx && S === s) { sp = speakerOf(nx); hook('Voice', 'prepare', String(nx.say || ''), { voice: sp.voice, seed: sp.seed, rate: rate }); }
  }
  function voiceOver(ok) { S.vOn = false; S.vB = false; if (ok) S.dwell = Math.max(S.len * TYPE_MS, S.t + VOICE_GAP * S.speed); }
  function voiceShown() { return S.vB ? Math.floor(S.vCap + Math.max(0, S.vT - S.vCapT - 500) * 0.012) : S.vT > S.vSentDue ? S.len : S.vSent; }
  /* no voice for this line: a moment of mumbling, if the sound effects are there and on */
  function mumble(sp) {
    if (!has('Sfx', 'mumble') || S.phase !== 'type' || (has('Sfx', 'enabled') && !hook('Sfx', 'enabled'))) return;
    hook('Sfx', 'mumble', { voice: sp.voice, seed: sp.seed, dur: clamp(S.len * TYPE_MS / 1000 / S.speed + 0.3, 0.7, 4.5) });
  }
  /* pause, a panel over the scene, the tab in the background: the voice stops and goes on with the tour */
  function covered() { return !!((OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen()) || doc.body.classList.contains('is-atlas') || doc.body.classList.contains('is-laptop')); }
  function gate() {
    if (!S) return; var hold = !!(S.paused || S.cov || doc.hidden); if (hold === !!S.vHold) return;
    S.vHold = hold; if (hold) { hook('Voice', 'pause'); hook('Sfx', 'hush'); } else hook('Voice', 'resume');
  }

  /* ---------- steering ---------- */
  function sizeKey() { return OS.state.orgId + ':' + OS.state.sizeIdx; }
  function markSeen(id) { var all = storeGet('buddy.seen', {}) || {}, k = sizeKey(), l = all[k] || []; if (l.indexOf(id) < 0) l.push(id); all[k] = l; storeSet('buddy.seen', all); }
  function seen(id) { var all = storeGet('buddy.seen', {}) || {}, l = all[sizeKey()]; return !!l && l.indexOf(id) >= 0; }
  function remember() { storeSet('buddy.at', { on: sizeKey(), chapter: chapterOf(S.ch).id, step: S.i }); }
  function forget() { storeSet('buddy.at', null); }
  Buddy.next = function () {
    if (!S || S.phase === 'done') return;
    if (S.phase === 'way' && (S.way || S.waiting)) { if (S.paused) Buddy.pause(false); S.waiting = false; S.wait = 0; skipWay(); paintLine(true); return; }      // on the way: be there at once
    S.t = 0; advance(); if (S.paused) Buddy.pause(false);
  };
  Buddy.prev = function () {
    if (!S) return; var c;
    if (S.phase === 'done') { c = S.script.chapters.length - 1; enter(c, chapterOf(c).steps.length - 1, true); }
    else if (S.i > 0) enter(S.ch, S.i - 1, true);
    else if (S.ch > 0) enter(S.ch - 1, chapterOf(S.ch - 1).steps.length - 1, true);
    else enter(0, 0, true);
    if (S.paused) Buddy.pause(false);
  };
  Buddy.jump = function (ch, i) {
    if (!S) return false; var l = S.script.chapters, k = -1, n;
    if (typeof ch === 'number') k = ch; else for (n = 0; n < l.length; n++) if (l[n].id === ch) k = n;
    if (!l[k]) return false;
    enter(k, clamp(i | 0, 0, l[k].steps.length - 1), true); if (S.paused) Buddy.pause(false);
    return true;
  };
  Buddy.pause = function (on) { if (!S) return; S.paused = on == null ? !S.paused : !!on; if (S.paused && S.film) closeFilm(); if (S.paused) hook('Cam', 'lead', null); else lead(); gate(); paintCtl(); };
  Buddy.set = function (name, v) {
    if (name === 'speed') { v = +v; if (SPEEDS.indexOf(v) < 0) return; if (S) { S.speed = v; hook('Voice', 'setRate', voiceRate()); } }
    else if (name === 'follow') { v = !!v; if (S) { S.follow = v; lead(); S.wait = 0; } }
    else if (name === 'gaze') { v = !!v; if (S) { S.gaze = v; if (!v && S.film) closeFilm(); S.ownZoom = false; S.zoom = null; } }
    else if (name === 'voice') { v = !!v; if (S && S.voice !== v) { S.voice = v; if (!v) cutVoice(); else { hook('Voice', 'unlock'); if (S.phase === 'type' || S.phase === 'hold') S.vWant = true; } OS.bus.emit('buddy:voice', { on: v }); } }
    else return;
    storeSet('buddy.' + name, name === 'speed' ? v : v ? 1 : 0); paintCtl();
  };

  /* ====================================================================================================
     Part 5. The panel at the bottom: the face and the line of whoever speaks, the controls, the list of chapters; and the
     small tag over the head of the speaker. Everything that opens or folds glides (css/buddy.css).
     ==================================================================================================== */
  var ui = null;
  var SVG = {
    prev: '<path d="M18.5 5.5v13L9 12z"/><path d="M5.8 5.5v13"/>', next: '<path d="M5.500 5.500v13L15 12z"/><path d="M18.200 5.500v13"/>',
    pause: '<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="2.600"/>',
    voice: '<path d="M4 9.500h3.200L12 5.500v13l-4.800-4H4z"/><path d="M15.500 9.200a4 4 0 010 5.600M18.200 6.600a7.600 7.600 0 010 10.800"/>',
    mute: '<path d="M4 9.500h3.200L12 5.500v13l-4.800-4H4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'
  };
  function ico(name, size) {
    if (!SVG[name]) return OS.ui && OS.ui.icon ? OS.ui.icon(name, size) : '';
    return '<svg class="ico" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG[name] + '</svg>';
  }
  function build() {
    if (ui) return;
    var r = doc.createElement('section'), h = '';
    r.id = 'buddy'; r.className = 'bud'; r.hidden = true; r.setAttribute('data-size', sizeFor(root.innerWidth)); r.setAttribute('aria-label', 'Company tutorial');
    h += '<div class="bud-list" id="bud-list" aria-hidden="true"><div class="bud-list__in panel"><div class="bud-list__head"><b class="display">Chapters</b><span class="bud-list__sum"></span>'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm" data-bud="list" title="Close the list (Esc)" aria-label="Close the list of chapters">' + ico('close', 16) + '</button></div><div class="bud-list__body scroll"></div></div></div>';
    h += '<div class="bud-panel panel">'
      + '<div class="bud-say"><div class="bud-face" aria-hidden="true"></div>'
      +   '<div class="bud-text"><div class="bud-who"><b class="bud-name"></b><span class="bud-role"></span><span class="bud-sec kicker"></span></div>'
      +     '<p class="bud-line" aria-hidden="true"><span class="bud-on"></span><span class="bud-rest"></span></p><div class="bud-more"></div></div>'
      +   '<span class="bud-corner"><button type="button" class="btn btn--ghost btn--icon btn--sm bud-q" data-bud="pause"></button><button type="button" class="btn btn--ghost btn--icon btn--sm bud-q" data-bud="next" title="Next (.)" aria-label="Next line">' + ico('next', 16) + '</button><button type="button" class="btn btn--ghost btn--icon btn--sm bud-fold" data-bud="fold"></button></span></div>'
      + '<div class="bud-ctl" role="group" aria-label="Tutorial controls">'
      +   '<button type="button" class="btn btn--ghost bud-chap" data-bud="list" aria-haspopup="true" aria-controls="bud-list" title="Chapters (C)">' + ico('menu', 16) + '<span class="bud-chap__t"></span><span class="bud-chap__n num"></span>' + ico('chevUp', 14) + '</button>'
      +   '<span class="bud-go"><button type="button" class="btn btn--ghost btn--icon" data-bud="prev" title="Previous (,)" aria-label="Previous line">' + ico('prev', 18) + '</button>'
      +     '<button type="button" class="btn btn--icon bud-pause" data-bud="pause"></button>'
      +     '<button type="button" class="btn btn--ghost btn--icon" data-bud="next" title="Next (.)" aria-label="Next line">' + ico('next', 18) + '</button></span>'
      +   '<span class="seg bud-speed" role="group" aria-label="Speed">' + SPEEDS.map(function (v) { return '<button type="button" data-bud="speed" data-v="' + v + '" class="num" title="Speed ' + v + ' times">' + v + 'x</button>'; }).join('') + '</span>'
      +   '<button type="button" class="btn btn--ghost bud-speed1 num" data-bud="speed1"></button>'
      +   '<span class="bud-opts">'
      +     '<button type="button" class="btn btn--ghost bud-opt" data-bud="follow" title="Auto follow: you walk behind Buddy by yourself. Off: walk with W A S D, Buddy waits for you">' + ico('walk', 16) + '<span>Auto follow</span></button>'
      +     '<button type="button" class="btn btn--ghost bud-opt" data-bud="gaze" title="Auto gaze: the view turns to whoever speaks and steps back to show a whole workflow. Looking round by hand pauses it">' + ico('eye', 16) + '<span>Auto gaze</span></button>'
      +     '<button type="button" class="btn btn--ghost bud-opt" data-bud="voice"></button></span>'
      +   '<button type="button" class="btn bud-end" data-bud="end" title="End the tutorial (Esc). Everything goes back to how it was">' + ico('close', 15) + '<span>End</span></button>'
      + '</div><i class="bud-prog" aria-hidden="true"><i></i></i></div><div class="sr-only" aria-live="polite" id="bud-live"></div>';
    r.innerHTML = h;
    var tag = doc.createElement('div'); tag.className = 'bud-tag is-off'; tag.setAttribute('aria-hidden', 'true'); tag.innerHTML = '<i></i><i></i><i></i><b></b>';
    doc.body.appendChild(tag); doc.body.appendChild(r);
    function q(s) { return r.querySelector(s); }
    ui = { root: r, tag: tag, tagName: tag.querySelector('b'), list: q('.bud-list'), body: q('.bud-list__body'), sum: q('.bud-list__sum'), panel: q('.bud-panel'), face: q('.bud-face'), name: q('.bud-name'), role: q('.bud-role'), sec: q('.bud-sec'),
      on: q('.bud-on'), rest: q('.bud-rest'), line: q('.bud-line'), more: q('.bud-more'), fold: q('.bud-fold'), chap: q('.bud-chap'), chapT: q('.bud-chap__t'), chapN: q('.bud-chap__n'), pause: q('.bud-pause'), speed1: q('.bud-speed1'), voice: q('[data-bud="voice"]'),
      prog: q('.bud-prog > i'), live: q('#bud-live'), faceKey: '', open: false };
    r.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-bud]'); if (b && S) press(b.getAttribute('data-bud'), b.getAttribute('data-v')); });
  }
  function press(what, v) {
    if (what === 'list') openList(!ui.open);
    else if (what === 'prev') Buddy.prev();
    else if (what === 'next') Buddy.next();
    else if (what === 'pause') { if (S.phase === 'done') Buddy.jump(0, 0); else Buddy.pause(); }
    else if (what === 'speed') Buddy.set('speed', +v);
    else if (what === 'speed1') Buddy.set('speed', SPEEDS[(SPEEDS.indexOf(S.speed) + 1) % SPEEDS.length]);
    else if (what === 'follow' || what === 'gaze' || what === 'voice') Buddy.set(what, !S[what]);
    else if (what === 'fold') setFold(!ui.root.classList.contains('is-min'), true);
    else if (what === 'skip') { skipWay(); paintLine(true); }
    else if (what === 'skipch') { guideHeard(true); enter(S.ch + 1, 0, true); }
    else if (what === 'fetch') { S.waiting = false; S.wait = 0; fetchVisitor(); paintLine(true); }
    else if (what === 'resume') { var a = S.resume; S.resume = null; if (a) Buddy.jump(a.ch, a.i); }
    else if (what === 'ch') { openList(false); Buddy.jump(+v, 0); }
    else if (what === 'end') Buddy.stop();
  }
  function setFold(on, keep) {
    ui.root.classList.toggle('is-min', !!on); if (keep) storeSet('buddy.min', on ? 1 : 0); if (on) openList(false);
    ui.fold.innerHTML = ico(on ? 'chevUp' : 'chevDown', 16); ui.fold.title = on ? 'Show the whole panel' : 'Make the panel small'; ui.fold.setAttribute('aria-label', ui.fold.title); ui.fold.setAttribute('aria-expanded', on ? 'false' : 'true');
    layoutSoon();
  }
  function openList(on) {
    if (!ui || ui.open === !!on) return; ui.open = !!on;
    if (on) paintList();
    ui.root.classList.toggle('is-list', ui.open); ui.list.setAttribute('aria-hidden', ui.open ? 'false' : 'true'); ui.chap.setAttribute('aria-expanded', ui.open ? 'true' : 'false');
    if (on) { if (ui.root.classList.contains('is-min')) setFold(false); var c = ui.body.querySelector('[aria-current="true"]'); if (c) { try { c.focus({ preventScroll: true }); } catch (e) { /* older browsers */ } ui.body.scrollTop += c.getBoundingClientRect().top - ui.body.getBoundingClientRect().top - 60; } if (doc.exitPointerLock && doc.pointerLockElement) doc.exitPointerLock(); }
    else if (ui.list.contains(doc.activeElement)) ui.chap.focus({ preventScroll: true });
  }

  /* ---------- faces: the robot's, and people as the building shows them (same skin, hair and clothes) ---------- */
  var SKIN = ['skinA', 'skinA', 'skinB', 'skinB', 'skinC', 'skinD'], HAIR = ['hairA', 'hairA', 'hairB', 'hairB', 'hairC', 'hairD', 'hairE'];
  function rect(x, y, w, h, c, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (more || '') + '/>'; }
  function botFace(size) {
    var b = '', i; for (i = 0; i < 7; i++) b += rect(20.5 + i * 3.4, 39 - Math.pow((i - 3) / 3, 2) * 2.4, 2, 1.8, 'var(--bud-eye)', ' class="bud-bar"');
    return '<svg class="bud-bot" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true"><path d="M31 6h2v7h-2z" fill="var(--bud-dark)"/><circle cx="32" cy="5.500" r="2.600" fill="var(--bud-glow)"/>'
      + rect(3.5, 26, 6, 13, 'var(--bud-shell2)', ' rx="1.500"') + rect(54.5, 26, 6, 13, 'var(--bud-shell2)', ' rx="1.500"')
      + '<path d="M15 12h34l7 7v25l-7 7H15l-7-7V19z" fill="var(--bud-shell)" stroke="var(--rule)" stroke-width="1"/><path d="M17.500 16.500h29l5 5v20l-5 5h-29l-5-5v-20z" fill="var(--bud-screen)"/>'
      + '<g class="bud-eyes">' + rect(22, 23, 5, 9, 'var(--bud-eye)', ' rx="1"') + rect(37, 23, 5, 9, 'var(--bud-eye)', ' rx="1"') + '</g>' + b + '</svg>';
  }
  function manFace(p) {
    var pal = OS.Render && OS.Render.palette ? OS.Render.palette() || {} : {}, s = p.seed || 0, skin = pal[SKIN[s % 6]] || '#D9A17A', hair = pal[HAIR[(s >> 3) % 7]] || '#2A2320', long = s % 5 === 1, bald = s % 17 === 3;
    var wear = p.outside ? (OS.OUTSIDE && OS.OUTSIDE.color) || '#8895A2' : (OS.LEVELS && OS.LEVELS[p.levelIdx] || {}).color || '#4FA8E0';
    return '<svg class="bud-man" viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">' + rect(9, 50, 46, 16, wear, ' rx="2"') + (long && !bald ? rect(17, 14, 30, 34, hair, ' rx="1"') : '') + rect(19, 17, 26, 29, skin, ' rx="1"') + (bald ? '' : rect(17.5, 11.5, 29, 9.5, hair, ' rx="1"'))
      + '<g class="bud-eyes">' + rect(25, 28, 4.200, 5, pal.eye || '#1E2630') + rect(35, 28, 4.200, 5, pal.eye || '#1E2630') + '</g><g class="bud-mouth">' + rect(27.5, 38.5, 9, 2, '#7A3B35') + '</g></svg>';
  }
  function paintFace() {
    var p = personOf(S.step.who), key = (p ? p.id : 'bot') + '|' + (OS.theme ? OS.theme() : ''); if (key === ui.faceKey) return; ui.faceKey = key;
    ui.face.innerHTML = p ? manFace(p) : botFace(56); ui.face.setAttribute('data-who', p ? 'person' : 'bot');
    ui.eyes = ui.face.querySelector('.bud-eyes'); ui.mouth = ui.face.querySelector('.bud-mouth'); ui.barsEl = Array.prototype.slice.call(ui.face.querySelectorAll('.bud-bar'));
  }
  function moveFace(open, blink) {
    var i, v, key = Math.round(open * 20) + '|' + blink + '|' + (open > 0.04 ? Math.floor(S.time * 24) : 0); if (key === ui.moveKey) return; ui.moveKey = key;
    if (ui.eyes) ui.eyes.style.transform = blink ? 'scaleY(0.12)' : '';
    if (ui.mouth) ui.mouth.style.transform = 'scale(' + (1 - open * 0.18).toFixed(2) + ',' + (1 + open * 3.4).toFixed(2) + ')';
    for (i = 0; i < ui.barsEl.length; i++) { v = 1 + open * 4.6 * (0.45 + 0.55 * Math.abs(Math.sin(S.time * 13 + i * 1.7))) * (1 - 0.4 * Math.pow((i - 3) / 3, 2)); ui.barsEl[i].style.transform = 'scaleY(' + v.toFixed(2) + ')'; }
  }

  /* ---------- painting ---------- */
  function floorWords(tile) { var p = planOf(tile), f = isFloor(p) && OS.world.floors[p.index]; return f ? (f.index === 0 ? 'the ground floor' : 'floor ' + f.label) : ''; }
  function text(el, s) { if (el.textContent !== s) el.textContent = s; }
  function paintStep(rebuild) {
    if (!ui) return; var c = chapterOf(S.ch), st = S.step, p = personOf(st.who), done = S.phase === 'done';
    paintFace();
    text(ui.name, p ? p.name : 'Buddy'); text(ui.role, p ? p.title : done ? 'the tutorial is over' : 'your guide');
    text(ui.sec, done ? '' : st.section || c.title); ui.root.setAttribute('data-who', p ? 'person' : 'bot');
    text(ui.chapT, done ? 'Chapters' : c.title); text(ui.chapN, done ? '' : (S.i + 1) + ' of ' + c.steps.length);
    ui.prog.style.transform = 'scaleX(' + (done ? 1 : (S.i + 1) / c.steps.length).toFixed(4) + ')';
    if (rebuild) { if (ui.open) paintList(); paintCtl(); }
    paintLine(true);
  }
  /* the words not said yet keep their place, unseen, so that the line does not jump about while it grows */
  /* the panel grows and shrinks with what it says instead of jumping; the next line goes on from where it is */
  function grow(box, h0) {
    if (ui.grows) { ui.grows.cancel(); ui.grows = null; }
    var h1 = box.offsetHeight; if (!h0 || Math.abs(h1 - h0) < 2 || calm() || doc.hidden || !box.animate) return;
    ui.grows = box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 220, easing: 'cubic-bezier(0.3, 0.6, 0.3, 1)' });
    ui.grows.onfinish = function () { ui.grows = null; layoutSoon(); };
  }
  function paintLine(fresh) {
    if (!ui || !S) return; var box = ui.line.parentNode, h0 = fresh ? box.offsetHeight : 0, way = S.phase === 'way', done = S.phase === 'done', t = S.text, n = S.shown, b = '', where;
    if (done) { text(ui.on, 'That was the whole tour. Pick a chapter to see it again, or end the tutorial and walk around on your own.'); text(ui.rest, ''); }
    else if (way && (S.way || S.waiting)) {
      where = S.place ? S.place.name : ''; var fl = S.place ? floorWords(S.place.tile) : '';
      text(ui.on, S.waiting ? 'Buddy is waiting for you' + (fl ? ' on ' + fl : '') + '.' : 'On the way to ' + (where || fl) + (where && fl && S.place.tile !== S.fromTile ? ', ' + fl : '') + '.'); text(ui.rest, '');
      if (S.waiting) b = '<button type="button" class="btn btn--sm" data-bud="fetch">' + ico('locate', 14) + '<span>Take me there</span></button>';
      else if (wayLeft() > 18) b = '<button type="button" class="btn btn--sm" data-bud="skip" title="Be there at once (.)">' + ico('next', 14) + '<span>Skip the walk</span></button>';
    } else {
      while (n > 0 && n < t.length && /\S/.test(t.charAt(n - 1)) && /\S/.test(t.charAt(n)) && S.phase !== 'type') n++;
      text(ui.on, t.slice(0, n)); text(ui.rest, t.slice(n));
    }
    if (fresh) {
      if (!done && !b && chapterOf(S.ch).id === 'guide') b = '<button type="button" class="btn btn--sm" data-bud="skipch">' + ico('next', 14) + '<span>Skip this chapter</span></button>';
      if (S.resume && !done && !b) b = '<button type="button" class="btn btn--sm" data-bud="resume">' + ico('refresh', 14) + '<span>Go on where you left off: ' + esc(S.resume.title) + '</span></button>';
      if (ui.moreHtml !== b) { ui.moreHtml = b; ui.more.innerHTML = b; layoutSoon(); }
      ui.line.classList.toggle('is-status', done || (way && !!(S.way || S.waiting)));
      if (!way) text(ui.live, (personOf(S.step.who) ? personOf(S.step.who).name : 'Buddy') + ': ' + t);
      grow(box, h0);
    }
  }
  function paintCtl() {
    if (!ui || !S) return; var r = ui.root, can = canSpeak(), done = S.phase === 'done';
    Array.prototype.forEach.call(r.querySelectorAll('[data-bud="pause"]'), function (b) { b.innerHTML = ico(done ? 'refresh' : S.paused ? 'play' : 'pause', b === ui.pause ? 18 : 16); b.title = done ? 'Start again' : S.paused ? 'Go on (P)' : 'Pause (P)'; b.setAttribute('aria-label', b.title); });
    r.classList.toggle('is-paused', !!S.paused);
    Array.prototype.forEach.call(r.querySelectorAll('.bud-speed button'), function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-v') === S.speed ? 'true' : 'false'); });
    text(ui.speed1, S.speed + 'x'); ui.speed1.title = 'Speed ' + S.speed + ' times. Click for the next one'; ui.speed1.setAttribute('aria-label', ui.speed1.title);
    ['follow', 'gaze'].forEach(function (k) { r.querySelector('[data-bud="' + k + '"]').setAttribute('aria-pressed', S[k] ? 'true' : 'false'); });
    ui.voice.setAttribute('aria-pressed', S.voice && can ? 'true' : 'false'); ui.voice.classList.toggle('is-na', !can);
    ui.voice.innerHTML = ico(S.voice && can ? 'voice' : 'mute', 16) + '<span>Voice</span>'; ui.voice.title = !can ? 'Voice: this browser cannot speak here' : S.voice ? 'Voice: Buddy and the people speak. Click to turn it off' : 'Voice is off. Click to hear them'; ui.voice.setAttribute('aria-label', ui.voice.title);
  }
  function minutes(c) { var ms = 0; c.steps.forEach(function (s) { ms += CHAR_MS * String(s.say || '').length + HOLD_MS + (s.go ? 3500 : 0); }); return Math.max(1, Math.round(ms / 60000 / (S ? S.speed : 1))); }
  function paintList() {
    var groups = [['To begin with', ['welcome', 'guide', 'leaders']], ['Department by department', ['dept']], ['Around it', ['outside', 'wrap']]], h = '', sum = 0;
    groups.forEach(function (g) {
      var items = ''; S.script.chapters.forEach(function (c, i) {
        if (g[1].indexOf(c.kind) < 0) return; var m = minutes(c), on = i === S.ch && S.phase !== 'done', ok = seen(c.id) || (c.id === 'guide' && guideHeard()); sum += m;
        items += '<button type="button" class="bud-ch' + (ok ? ' is-seen' : '') + '" data-bud="ch" data-v="' + i + '" aria-current="' + (on ? 'true' : 'false') + '"><span class="bud-ch__n num">' + (ok && !on ? ico('check', 14) : i + 1) + '</span><span class="bud-ch__t"><b>' + esc(c.title) + '</b><small>' + esc(c.sub || '') + '</small></span><span class="bud-ch__m num">' + m + ' min</span></button>';
      });
      if (items) h += '<div class="bud-grp"><div class="kicker">' + g[0] + '</div><div class="bud-grp__in">' + items + '</div></div>';
    });
    ui.body.innerHTML = h; text(ui.sum, S.script.chapters.length + ' chapters, about ' + sum + ' minutes at this speed. Jump to any of them.');
  }

  /* ---------- where things sit ---------- */
  var laid = 0;
  function sizeFor(w) { return w >= 1180 ? 'wide' : w >= 760 ? 'mid' : 'narrow'; }
  function layoutSoon() { if (laid) return; laid = setTimeout(function () { laid = 0; layout(); }, 0); }
  function layout() {
    if (!S || !ui) return; var W = root.innerWidth, H = root.innerHeight, size = sizeFor(W), b;
    if (ui.root.getAttribute('data-size') !== size) ui.root.setAttribute('data-size', size);
    b = ui.panel.getBoundingClientRect(); S.covers = b.height ? Math.round(H - b.top) : 0;
    var w = doc.querySelector('.hud-walk'), ww = w ? w.offsetWidth : 0; S.col = size === 'narrow' && ww ? w.getBoundingClientRect() : null; doc.body.classList.toggle('is-buddy-wide', ww > 0 && (W - Math.min(1060, W - 24)) / 2 > ww + 22);      // the moving options: beside the panel where there is room, over it where there is not
    doc.documentElement.style.setProperty('--bud-h', S.covers + 'px');
    if (size === 'narrow' || W < 900) { var top = 0; Array.prototype.forEach.call(doc.querySelectorAll('.hud-top > *'), function (n) { var q = n.getBoundingClientRect(); if (q.height && q.bottom < H * 0.4) top = Math.max(top, q.bottom); }); doc.documentElement.style.setProperty('--bud-top', Math.round(top || 104) + 'px'); S.bars = top + 30; }
  }
  Buddy.insets = function () { return { top: 0, left: 0, right: 0, bottom: S && ui ? (S.covers || 0) + 6 : 0 }; };
  /* the tag over whoever speaks */
  var tp = { x: 0, y: 0, vis: true }, tw = { x: 0, y: 0, z: 0 };
  function placeTag() {
    var on = (S.phase === 'type' || (S.phase === 'hold' && (S.vOn || S.t < S.dwell - 300))) && !S.cov, id = S.step.who, ok = false, p = personOf(id), y = 0;
    if (on) { if (p) { ok = faceOf(id, tw); y = 0.42; } else { ok = inWorld(tw); y = 1.62 + (S.me.lift || 0); } }
    if (ok) { tp.vis = true; ok = hook('Render', 'project', tw.x, tw.y + y, tw.z, tp) !== false && tp.vis !== false && isFinite(tp.x) && tp.y > 40 && tp.y < root.innerHeight - (S.covers || 0) - 4; }
    if (!ok) { if (!ui.tag.classList.contains('is-off')) ui.tag.classList.add('is-off'); return; }
    text(ui.tagName, p ? p.first || p.name : 'Buddy'); ui.tag.classList.remove('is-off'); ui.tag.classList.toggle('is-bot', !p);
    if (S.bars && root.innerWidth < 900) tp.y = Math.max(tp.y, S.bars);      // under the bars of a small window, not over them
    if (S.col && tp.y > S.col.top && tp.y - 26 < S.col.bottom) tp.x = Math.max(tp.x, S.col.right + 8 + (ui.tagW = ui.tag.offsetWidth || ui.tagW || 70) / 2);      // beside the walking options, not over them
    ui.tag.style.transform = 'translate3d(' + Math.round(tp.x) + 'px,' + Math.round(tp.y) + 'px,0) translate(-50%,-100%)';
  }

  /* ====================================================================================================
     Part 6. One frame of the tour, start and end, and what happens around it.
     ==================================================================================================== */
  var w0 = { x: 0, y: 0, z: 0 }, w1 = { x: 0, y: 0, z: 0 }, w2 = { x: 0, y: 0, z: 0 };
  /* how Buddy holds itself: the body open to the visitor and to whoever is presented, the head to the one it means */
  function holdSelf(dt) {
    var me = S.me, b = bot, pl = player(), st = S.step, seenNow = inWorld(w0), walking = !!S.way && me.v > 0.25, open = st.who === 'bot' ? mouth() : 0;
    b.group.visible = seenNow; b.halo.visible = !me.on; if (!seenNow) return;
    var cam = OS.Render.camera.position, vx = cam.x, vy = cam.y, vz = cam.z, k = 1;
    if (camKind() === 'walk' && !OS.Cam.walkState().firstPerson) k = clamp(Math.round((Math.sqrt((w0.x - vx) * (w0.x - vx) + (w0.y + 1 - vy) * (w0.y + 1 - vy) + (w0.z - vz) * (w0.z - vz)) - 1.3) * 25) / 25, 0, 1);
    fadeBot(k); if (!k) b.group.visible = false;
    if (OS.state.mode === 'walk' && pl && pl.active && pl.wx != null) { vx = pl.wx; vz = pl.wz; vy = pl.wy + 1.55; }
    var p = !S.way && S.place && S.place.person != null && faceOf(S.place.person, w1) ? S.place.person : null, toV = Math.atan2(vx - w0.x, vz - w0.z), toP = p != null ? Math.atan2(w1.x - w0.x, w1.z - w0.z) : 0;
    var talking = S.phase === 'type' || S.phase === 'hold', body, look, ly = vy, ld = dist(vx, vz, w0.x, w0.z), part = S.len ? S.shown / S.len : 1, eyes = OS.state.mode === 'walk' && OS.Cam.walkState().firstPerson;
    me.lift = damp(me.lift == null ? (eyes ? 0.45 : 0.06) : me.lift, eyes ? 0.45 : 0.06, 3, dt); var fh = face();                    // it comes up to the eyes of whoever looks through their own
    if (walking) { body = talking ? toV : me.dir; look = talking || (Math.sin(S.time * 0.9) > 0.8 && ld < 9) ? toV : me.dir; }
    else {
      body = p != null ? toV + wrap(toP - toV) * 0.42 : toV; look = toV;
      if (st.who !== 'bot' && faceOf(st.who, w2)) { look = Math.atan2(w2.x - w0.x, w2.z - w0.z); ly = w2.y; ld = dist(w2.x, w2.z, w0.x, w0.z); }
      else if (p != null && talking && part < 0.5) { look = toP; ly = w1.y; ld = dist(w1.x, w1.z, w0.x, w0.z); }
    }
    if (look === me.dir) { ly = w0.y + fh; ld = 4; }
    me.ry = dampAngle(me.ry, body, walking ? 7 : 4.5, dt);
    me.hy = damp(me.hy || 0, clamp(wrap(look - me.ry), -2, 2), 7, dt);
    me.hp = damp(me.hp || 0, clamp(-Math.atan2(ly - w0.y - fh, Math.max(0.6, ld)), -0.5, 0.35), 6, dt);
    var point = null, rel;
    if (p != null && talking && st.who === 'bot' && st.go && part < 0.85) { rel = wrap(toP - me.ry); point = { side: rel >= 0 ? 1 : -1, yaw: rel, pitch: -Math.atan2(w1.y - 0.25 - w0.y - 0.72 - me.lift, Math.max(0.6, dist(w1.x, w1.z, w0.x, w0.z))) }; }
    else if (S.mark && S.mark.at && talking && !walking && part < 0.8) { rel = clamp(S.mark.at.x / Math.max(320, root.innerWidth) * 2, -1, 1) * 1.15; point = { side: rel >= 0 ? 1 : -1, yaw: rel, pitch: S.mark.at.y < 0 ? -0.75 : 0.35 }; }
    poseBot({ x: w0.x, y: w0.y, z: w0.z, ry: me.ry, lift: me.lift, headYaw: me.hy, headPitch: me.hp, move: clamp(me.v / 3, 0, 1), talk: open, point: point, gesture: st.who === 'bot' && talking && open > 0.02, glad: st.who !== 'bot' || !talking, glance: Math.sin(S.time * 0.5) * 0.5, t: S.time }, dt);
  }
  /* after a jump the view looks at Buddy and whoever is there from the first picture on. q: where the visitor stands */
  function faceUp(q) {
    var C = OS.Cam, me = S.me, P = S.place && S.place.tile === me.tile ? S.place : null, eyes, yaw, h; if (!C || !C.goal || !S.gaze || camKind() !== 'walk') return;
    eyes = C.walkState().firstPerson; yaw = Math.atan2(-(me.x - q.x), -(me.z - q.z)); h = P && P.person != null ? spotOf(P.person) : null;
    if (h) yaw += wrap(Math.atan2(-(h.x - q.x), -(h.z - q.z)) - yaw) * 0.5; else if (P && P.yaw != null) yaw += wrap(P.yaw - yaw) * 0.45;
    var v = !eyes && P ? behindView(P) : null; if (v) yaw = v.yaw;
    C.goal.yaw = C.state.yaw = yaw + (v || eyes ? 0 : 0.45); C.goal.pitch = C.state.pitch = eyes ? 0.05 : v ? v.pitch : 0.45; S.glide = null; S.yv = S.pv = 0;
  }
  function frame(dt) {
    var s = S, cov = covered(), want, blink;
    s.time += dt;
    if (cov !== s.cov) { s.cov = cov; gate(); }
    stepVeil(dt); if (S !== s) return;
    stepOwn(dt);
    if (!s.paused && !cov) { stepWay(dt); talk(dt); if (S !== s) return; stepAside(dt); stepVisitor(dt); } else { s.me.v = 0; s.me.moving = false; }
    pull();
    if ((s.themeT = (s.themeT || 0) + dt) > 0.4) { s.themeT = 0; if (OS.theme && bot.theme !== (OS.theme() === 'dark' ? 'dark' : 'light')) { paintBot(); paintFace(); } layout(); }
    if (s.mark) stepMark(dt);
    stepGuests(dt); holdSelf(dt); if (s.acting != null) acting(s.acting, true);
    if (!cov) {
      want = filmWanted();
      if (want && s.film) s.film.cut = false;
      if (want && (!s.film || s.film.key !== s.showKey)) { s.glide = null; openFilm(); }
      else if (!want && s.film) closeFilm();
      stepView(dt);
    }
    blink = bot.lid != null && bot.lid < 0.5; if (personOf(s.step.who)) { var c = (s.time * 0.9 + ((personOf(s.step.who).seed || 0) % 97) * 0.37) % 4.2; blink = c < 0.12; }
    moveFace(mouth(), blink); placeTag();
  }

  Buddy.available = function () { return !!(T && OS.Render && OS.Render.scene && OS.BuddyScript && typeof OS.BuddyScript.build === 'function'); };
  Buddy.active = function () { return !!S; };
  Buddy.start = function (o) {
    o = o || {}; var st = OS.state, R = OS.Render, C = OS.Cam, script = null, at0, k = 0, i = 0, r = null, L;
    if (!OS.world || !Buddy.available()) return false;
    if (S) end();
    if (OS.Shadow && OS.Shadow.active && OS.Shadow.active() && OS.endShadow) OS.endShadow();
    if (OS.ui && OS.ui.closeOverlay) OS.ui.closeOverlay();
    if (!st.started && OS.enterOrg) OS.enterOrg(st.orgId, st.sizeIdx);
    try { script = OS.BuddyScript.build(OS.world); } catch (e) { if (root.console) console.error('[buddy] script', e); }
    if (!script || !script.chapters || !(script.chapters = script.chapters.filter(function (c) { return c.steps && c.steps.length; })).length || !buildBot()) return false;
    if (script.chapters[0].kind === 'welcome' && script.chapters[1] && script.chapters[1].kind !== 'guide') script.chapters.splice(1, 0, guideOf());
    build(); L = OS.layout; if (doc.pointerLockElement && doc.exitPointerLock) doc.exitPointerLock();      // the panel has buttons: the mouse is free
    S = { script: script, ch: -1, i: 0, step: null, phase: 'way', time: 0, wait: 0, text: '', len: 0, shown: 0, t: 0, dwell: 0, guests: {}, aside: {}, own: 0, held: {}, showKey: null, showing: null, showAge: 0, noFilm: '', goKey: '',
      me: { tile: -1, x: 0, z: 0, y: 0, ry: 0, dir: 0, v: 0, moving: false, ox: 0, oz: 0 }, yv: 0, pv: 0, tow: { tile: 0, x: 0, z: 0, ry: 0, moving: false }, way: null, leg: 0, behind: 0, cov: false, paused: false, layout: st.mode === 'walk' && layoutNow() === 'stack' ? 'stack' : 'floor', byHand: false,
      speed: +storeGet('buddy.speed', 1), follow: +storeGet('buddy.follow', 1) !== 0, gaze: +storeGet('buddy.gaze', 1) !== 0, voice: +storeGet('buddy.voice', 1) !== 0,
      back: { mode: st.mode, floor: st.floor, layout: layoutNow(), goal: { tx: C.goal.tx, ty: C.goal.ty, tz: C.goal.tz, yaw: C.goal.yaw, pitch: C.goal.pitch, dist: C.goal.dist }, filter: st.flowFilter, picked: !!(OS.walkFlows && OS.walkFlows()), sel: st.selectedId } };
    if (SPEEDS.indexOf(S.speed) < 0) S.speed = 1;
    if (st.selectedId != null && OS.selectPerson) OS.selectPerson(null);
    doc.body.classList.add('is-buddy'); softly('bud-first'); ui.root.hidden = false; setFold(+storeGet('buddy.min', 0) === 1);
    S.mine = true;
    try { if (st.mode !== 'walk') OS.setMode('walk'); if (layoutNow() !== S.layout && OS.setWalkLayout) OS.setWalkLayout(S.layout); } finally { S.mine = false; }
    if (!C.walkState().firstPerson) C.set({ pitch: 0.3, dist: 5.6 });
    at0 = storeGet('buddy.at', null);                                  // where the last tour of this company was left
    if (at0 && at0.on === sizeKey()) script.chapters.forEach(function (c, n) { if (c.id === at0.chapter && c.steps[at0.step] && (n > 0 || at0.step > 2)) r = { ch: n, i: at0.step, title: c.title }; });
    S.resume = r;
    if (o.chapter != null) { script.chapters.forEach(function (c, n) { if (c.id === o.chapter || n === o.chapter) k = n; }); i = clamp(o.step | 0, 0, script.chapters[k].steps.length - 1); S.resume = null; }
    hook('Voice', 'unlock');
    enter(k, i, true); paintCtl(); layout();
    OS.bus.emit('buddy:started', { orgId: st.orgId, sizeIdx: st.sizeIdx }); if (S && S.voice) OS.bus.emit('buddy:voice', { on: true });
    return true;
  };
  Buddy.open = function (orgId, size, o) {
    if (S) end();
    if (orgId && orgId !== 'here' && OS.enterOrg) OS.enterOrg(orgId, size == null || size === '' ? undefined : +size);
    return Buddy.start(o);
  };
  Buddy.stop = function () { end(); };
  /* the panels of the page that make room for the tour fade away, and back in when it is over (css/buddy.css) */
  var soft = 0;
  function softly(cls) {
    clearTimeout(soft); doc.body.classList.remove('bud-first', 'bud-back'); if (calm() || doc.hidden) return;
    doc.body.classList.add(cls); soft = setTimeout(function () { doc.body.classList.remove(cls); }, cls === 'bud-first' ? 190 : 260);
  }
  /* o.gone: another company or size stands, its people are new. o.view false: somebody else has taken the view over (o.keep: whom they hold) */
  function end(o) {
    var s = S, st = OS.state, R = OS.Render, C = OS.Cam, b; if (!s) return; o = o || {}; b = s.back;
    cutVoice(); s.mine = true;
    if (s.film) { if (o.gone) doc.body.classList.remove('is-buddy-film'); else closeFilm(true); }
    if (s.glide) { C.goal.yaw = s.glide.to.yaw; C.goal.pitch = s.glide.to.pitch; C.goal.dist = s.glide.to.dist; }
    if (o.gone) settling = []; else { quiet(); if (o.keep != null) delete s.guests[o.keep]; releaseBut([]); }
    hook('Cam', 'lead', null);
    openList(false); S = null;
    if (bot) bot.group.visible = false;
    doc.body.classList.remove('is-buddy', 'is-buddy-wide', 'is-buddy-none'); doc.documentElement.style.removeProperty('--bud-h'); doc.documentElement.style.removeProperty('--bud-top');
    if (ui.root.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch (e) { /* ignore */ } }
    if (OS.Glide) OS.Glide.leave(ui.root, { fade: true, fixed: true }); else ui.root.hidden = true;      // a copy of the panel fades, the panel itself is gone at once
    softly('bud-back'); ui.tag.classList.add('is-off'); s.showing = null; paintBot();
    if (o.gone) { if (b.mode !== 'walk') setTimeout(function () { if (!S && st.mode === 'walk' && !(OS.Shadow && OS.Shadow.active && OS.Shadow.active())) OS.setMode(b.mode); }, 0); }
    else {
      if (b.picked) OS.setWalkFlows(b.filter); else if (OS.setFlowFilter) OS.setFlowFilter(b.filter);
      if (o.view !== false) {
        if (b.mode !== 'walk') { if (st.mode === 'walk') { st.floor = b.floor; OS.setMode(b.mode); OS.bus.emit('floor:changed', { floor: st.floor }); C.set(b.goal); } }
        else if (st.mode === 'walk') {
          var far = layoutNow() === 'map'; if (layoutNow() !== b.layout) OS.setWalkLayout(b.layout);
          if (far && b.layout !== 'map') { OS.setFloor(0, { keepPlayer: true }); hook('Cam', 'placePlayer', 0, 'lobby'); }      // they stood in front of an outside party: back in the lobby
          if (!C.walkState().firstPerson) C.set({ pitch: b.goal.pitch, dist: b.goal.dist });
        }
        if (b.sel != null && OS.world.people[b.sel] && OS.selectPerson) OS.selectPerson(b.sel);
      }
    }
    OS.bus.emit('buddy:ended', { gone: !!o.gone }); OS.bus.emit('buddy:voice', { on: false });
  }
  Buddy.script = function () { return S ? S.script : null; };          // as it is played, the chapter about the page included
  Buddy.state = function () {
    if (!S) return { active: false }; var c = chapterOf(S.ch), p = planOf(S.me.tile), o = {}, v = player(), on = inWorld(o);
    return { at: on ? { x: o.x, y: o.y, z: o.z, face: o.y + face() } : null, away: on && v && v.wx != null ? dist(o.x, o.z, v.wx, v.wz) : null, active: true, chapter: c.id, ch: S.ch, i: S.i, n: c.steps.length, chapters: S.script.chapters.map(function (x) { return x.id; }), phase: S.phase, who: S.step.who, text: S.text, shown: S.shown, line: ui.on.textContent, floor: isFloor(p) ? p.index : -1, tile: S.me.tile, x: S.me.x, z: S.me.z, y: S.me.y,
      onStairs: !!S.me.on, moving: S.me.moving, way: !!S.way, left: wayLeft(), waiting: S.waiting, gap: gap(), place: S.place, guests: Object.keys(S.guests).map(Number), show: S.showKey, film: !!S.film, paused: S.paused, covered: S.cov, speed: S.speed, follow: S.follow, gaze: S.gaze, voice: S.voice, speaking: !!S.vOn, visible: !!(bot && bot.group.visible), layout: S.layout, jumps: S.jumps || 0 };
  };

  /* ---------- around it ---------- */
  function mount() {
    var h = doc.getElementById('hud-buddy'); if (!h || h.firstChild || !Buddy.available()) return;
    h.innerHTML = '<button type="button" class="btn btn--ghost hud-tool bud-open" data-buddy="here" title="Tutorial: Buddy the robot shows you round this company">' + botFace(20) + '<span>Tutorial</span></button>';
  }
  Buddy.icon = botFace; Buddy.mount = mount;
  Buddy.parts = { goOf: goOf, placeOf: placeOf, route: route, farLines: farLines, spotOf: spotOf, see: see, behindView: behindView, canReach: canReach, onFoot: onFoot };      // for tools/test-buddy.js
  doc.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-buddy]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (S && b.getAttribute('data-buddy') === 'here') { openList(!ui.open); return; }      // pressed again while it runs: its chapters
    Buddy.open(b.getAttribute('data-buddy'), b.getAttribute('data-size'));
  }, true);
  OS.bus.on('tick', function (e) { var dt = (e && e.dt) || 0; if (settling.length) stepSettling(dt); if (S) frame(Math.min(0.1, dt)); });
  OS.bus.on('world:built', function () { settling = []; if (S) end({ gone: true }); mount(); });
  OS.bus.on('shadow:started', function (m) { if (S) end({ view: false, keep: m && m.id }); });
  OS.bus.on('voice:changed', function () { paintCtl(); });
  OS.bus.on('walk:layout', function (m) { if (!S || S.mine || !m) return; S.byHand = m.layout === 'map'; if (m.layout !== 'map') S.layout = m.layout; S.film = null; });      // the visitor chose how the building stands: that stays
  OS.bus.on('mode:changed', function (m) {
    if (!S || S.mine) return; S.film = null; S.glide = null; doc.body.classList.remove('is-buddy-film');
    if (m && m.mode === 'walk') setTimeout(function () { if (S && OS.state.mode === 'walk') { S.layout = layoutNow() === 'stack' ? 'stack' : 'floor'; S.byHand = layoutNow() === 'map'; S.wait = 0; fetchVisitor(); } }, 0);      // back on foot: next to Buddy, not in the lobby
    layoutSoon();
  });
  ['hud:insets', 'overlay:closed'].forEach(function (ev) { OS.bus.on(ev, function () { if (S) layoutSoon(); }); });
  doc.addEventListener('visibilitychange', gate);
  root.addEventListener('resize', function () { if (S) layoutSoon(); });
  function leaveFilm() { if (S && S.film) { S.noFilm = S.showKey; closeFilm(); } }      // the visitor takes the view: the long shot of this workflow is over
  doc.addEventListener('pointerdown', function (e) { if (S && e.target && e.target.id === 'stage') { if (ui.open) openList(false); leaveFilm(); } }, true);
  doc.addEventListener('wheel', function (e) { if (S && e.target && e.target.id === 'stage') leaveFilm(); }, { capture: true, passive: true });
  root.addEventListener('keydown', function (e) {
    var t = e.target, k = e.key, l, i, m; if (!S || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || covered()) return;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (k === 'Escape') {
      if (ui.open) openList(false);
      else { m = doc.getElementById('hud-menu'); if ((m && !m.hidden) || OS.state.selectedId != null || doc.pointerLockElement) return; end(); }      // first whatever else is open, then the tour
    } else if (ui.open && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight')) {
      l = Array.prototype.slice.call(ui.body.querySelectorAll('.bud-ch')); i = l.indexOf(doc.activeElement); m = k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1;
      if (l.length) l[(Math.max(i, i < 0 && m > 0 ? -1 : 0) + m + l.length) % l.length].focus();
    } else if (k === 'p' || k === 'P') { if (!e.repeat) press('pause'); }
    else if (k === ',' || k === '[') Buddy.prev();
    else if (k === '.' || k === ']') Buddy.next();
    else if (k === 'c' || k === 'C') openList(!ui.open);
    else { if (/^(w|a|s|d|arrow\w+| )$/i.test(k)) { S.held[k.toLowerCase()] = 1; if (k !== ' ') leaveFilm(); } return; }
    e.preventDefault(); e.stopPropagation();
  }, true);
  /* keys, the stick and the two buttons of a phone: held down */
  root.addEventListener('keyup', function (e) { if (S && e.key) delete S.held[e.key.toLowerCase()]; }, true);
  root.addEventListener('blur', function () { if (S) S.held = {}; });
  doc.addEventListener('pointerdown', function (e) { if (S && e.target && e.target.closest && e.target.closest('.stage-joy, .stage-pad')) S.held.finger = 1; }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { doc.addEventListener(n, function () { if (S) delete S.held.finger; }, true); });
})(typeof window !== 'undefined' ? window : globalThis);
