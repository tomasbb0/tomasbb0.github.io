/* Cutaway: documents in motion. Every flow of the world (one document from one person to another) is an arrow;
   a little sheet travels along it, step after step in the order of the workflow. In satellite view all arrows are
   drawn flat on the unfolded map; in the other views only the arrows of the selected person or filter are drawn,
   as arcs. A document that changes floor in a single-floor view leaves through the lift. */
(function () {
  'use strict';
  var OS = window.OS, T = window.THREE;
  var Sat = (OS.Sat = {});
  var SEG = 20;
  var world = null, L = null, scene = null;
  var items = [];                       // one per flow: { f, hot, pts (Float32Array of SEG+1 xyz), ok, len, cell }
  var runs = [];                        // one per workflow: { wfId, orders: [[item, ...], ...], k, t, wait, dur }
  var faint = null, hot = null, packets = null, packCap = 0;
  var filter = null, hoverItem = null, pinned = null, faintKey = '';
  var mats = {};
  var act = [];                         // packets on screen this frame: { it, x, y, z }
  var shots = [];                       // their light this frame: { it, t, dur, sz, px, str }
  var amb = { run: null, next: 3, rng: null };   // one document at a time drifts by when nothing is selected
  var pr = { x: 0, y: 0, d: 0 };

  function Rr() { return OS.Render; }
  function accent() { return Rr().theme() === 'dark' ? '#FF5CB6' : '#C40F78'; }

  Sat.init = function (sc) {
    scene = sc;
    // Lines and documents are part of the scene: floors, walls, furniture and people in front of them hide them
    // (they used to be painted over everything, which turned a busy building into a tangle).
    mats.faint = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthTest: true, depthWrite: false, side: T.DoubleSide });
    mats.hot = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, depthTest: true, depthWrite: false, side: T.DoubleSide });
    mats.pack = new T.MeshBasicMaterial({ color: 0xffffff, depthTest: true, depthWrite: false, transparent: true });
    faint = new T.Mesh(new T.BufferGeometry(), mats.faint); faint.frustumCulled = false; faint.renderOrder = 10; faint.visible = false; scene.add(faint);
    hot = new T.Mesh(new T.BufferGeometry(), mats.hot); hot.frustumCulled = false; hot.renderOrder = 11; scene.add(hot);
    initLight();
  };

  /* ---------- light trails ----------
     A document is a photon: a white-hot head with a soft round glow around its sheet, and a tail, which is the stretch of its line that it
     flew just now, thinner and fainter the longer ago. So a tail is long where the document is fast and short where it is slow, and when the
     document has arrived the light runs after it into the receiver. The lines of what is highlighted glow quietly themselves.
     Two meshes hold all of it, the glowing lines and the documents in the air, one draw call each. No second pass over the picture: the
     softness is in the shader. Dark theme: the light is added to what is behind it. Light theme: a white core in a strongly coloured band, like a neon tube. */
  var trails = true, cheap = false, light = null, beams = null, after = [], TAIL = 0.3, air = 0, calm = 1;
  var KIND = { tail: 0, glow: 1, line: 2, tip: 3 };
  function initLight() {
    mats.light = new T.ShaderMaterial({
      uniforms: { uAdd: { value: 0 }, uWhite: { value: 1 }, uFog: { value: new T.Vector2(260, 1500) } },
      vertexShader: 'attribute vec3 color; attribute vec4 aUv; varying vec4 vUv4; varying vec3 vCol; varying float vD;'
        + 'void main() { vUv4 = aUv; vCol = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uAdd, uWhite; uniform vec2 uFog; varying vec4 vUv4; varying vec3 vCol; varying float vD;'
        + 'void main() {'
        + '  float x = vUv4.x, y = abs(vUv4.y), k = vUv4.z, paper = 1.0 - uAdd, w = fwidth(vUv4.y) + 0.02, soft, body = 0.0, hot;'      // soft: the glow; body: a crisp band of the colour, on paper only; hot: how white the middle is
        + '  if (k < 0.5) { float f = mix(pow(x, 1.25), x * x, uAdd); soft = (exp(-5.0 * y * y) - 0.0067) * f * mix(0.6, 0.85, uAdd); hot = exp(-34.0 * y * y) * f * x;'
        + '    body = (1.0 - smoothstep(0.46 - w, 0.46 + w, y)) * f * paper; soft += hot * uAdd; hot = mix((1.0 - smoothstep(0.16 - w, 0.16 + w, y)) * x * x * 0.9, hot, uAdd); }'
        + '  else if (k < 1.5) { float e = 1.0 - min(1.0, length(vUv4.xy)); soft = mix(pow(e, 1.6) * 0.75, e * e * (0.35 + 0.65 * e), uAdd); hot = 0.0; }'
        + '  else if (k < 2.5) { float h = y * x, v = w * x; hot = exp(-2.0 * h * h) * 0.75 * uAdd; soft = (exp(-6.0 * y * y) - 0.0025) * mix(0.3, 0.42, uAdd) + hot; hot *= uWhite; body = (1.0 - smoothstep(1.0 - v, 1.0 + v, h)) * 0.96 * paper; }'
        + '  else { soft = 0.9; hot = 0.0; }'
        + '  float al = clamp(soft + body, 0.0, 1.0) * vUv4.w * (1.0 - smoothstep(uFog.x, uFog.y, vD));'
        + '  gl_FragColor = vec4(mix(vCol, vec3(1.0), clamp(hot * 0.95, 0.0, 1.0)) * al, al * paper);'
        + '}',
      extensions: { derivatives: true },                             // fwidth, for browsers without WebGL 2
      transparent: true, depthTest: true, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
    var two = [11.4, 11.5].map(function (ro) { var m = new T.Mesh(new T.BufferGeometry(), mats.light); m.frustumCulled = false; m.renderOrder = ro; m.visible = false; scene.add(m); return m; }); beams = two[0]; light = two[1];      // the glowing lines, and above them the documents in the air
    trails = OS.store.get('flowtrails', true) !== false; cheap = OS.state.quality === 'fastest';
    OS.bus.on('quality:changed', function (e) { cheap = e.id === 'fastest'; });
  }
  /* a page of writing on the sheets, to be seen when a document passes close by; from further away it is just bright paper */
  function page() {
    var c = document.createElement('canvas'), g = c.getContext('2d'), wide = [0.42, 0, 1, 0.92, 1, 0.64, 0, 1, 0.88, 0.5]; c.width = 64; c.height = 128;
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#A9B2BF';
    wide.forEach(function (w, i) { if (w) g.fillRect(13, 22 + i * 9, 38 * w, i ? 4 : 6); });
    var t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
  }
  /* where a document is after the share t of its flight: with light trails it glides more evenly, so that its tail can be seen all the way */
  function fly(t) { t = OS.clamp(t, 0, 1); return trails ? 0.5 - 0.5 * Math.cos(Math.PI * t) : OS.easeInOut(t); }
  /* "Light trails" or "Plain lines" in the Workflows menu. Kept, unless keep is false. */
  Sat.setTrails = function (on, keep) { trails = !!on; after.length = 0; Sat.relabel(); if (keep !== false) OS.store.set('flowtrails', trails); OS.bus.emit('flowtrails:changed', { on: trails }); };
  Sat.trails = function () { return trails; };
  /* for tests: what shines right now */
  Sat.light = function () { return { on: trails, visible: !!light && light.visible, documents: shots.length, arrived: after.length, glowing: !!beams && beams.visible, corners: (light && light.visible ? light.corners : 0) + (beams && beams.visible ? beams.corners : 0), calm: calm, cheap: cheap, mesh: light, beams: beams }; };

  Sat.setWorld = function (w, layout) {
    after.length = 0; shots.length = 0; air = 0;
    world = w; L = layout; filter = null; hoverItem = null; pinned = null; faintKey = '';
    items = w.flows.map(function (f) { return { f: f, hot: false, pts: new Float32Array((SEG + 1) * 3), ok: false, len: 1, cell: null, side: (f.id % 2 ? 1 : -1) }; });
    // where each document sits in its workflow: the first step, the final output, or a hand-off in between
    Object.keys(w.workflows).forEach(function (wfId) {
      var ids = w.workflows[wfId].flows, lo = 1e9, hi = -1e9;
      ids.forEach(function (fid) { var o = items[fid].f.order || 0; if (o < lo) lo = o; if (o > hi) hi = o; });
      ids.forEach(function (fid) { var it = items[fid], o = it.f.order || 0; it.f.stage = o === hi ? 'last' : o === lo ? 'first' : 'mid'; });
    });
    var rng = OS.rng(OS.hash(w.org.id + ':sat:' + w.sizeIdx));
    amb.run = null; amb.next = 3; amb.rng = OS.rng(OS.hash(w.org.id + ':amb'));
    runs = Object.keys(w.workflows).map(function (wfId) {
      var entry = w.workflows[wfId], orders = [];
      entry.flows.forEach(function (fid) { var it = items[fid]; (orders[it.f.order] = orders[it.f.order] || []).push(it); });
      orders = orders.filter(Boolean);
      return { wfId: wfId, orders: orders, k: 0, t: 0, wait: rng.range(0, 7), dur: 2 };
    }).filter(function (r) { return r.orders.length; });
    if (packets) { scene.remove(packets); packets.dispose(); }
    packCap = Math.max(8, items.length * 2);
    packets = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mats.pack, packCap);
    packets.instanceMatrix.setUsage(T.DynamicDrawUsage); packets.frustumCulled = false; packets.renderOrder = 12;
    scene.add(packets);
    Sat.relabel();
    mark();
  };
  Sat.relabel = function () {
    if (!world) return;
    items.forEach(function (it) { it.cell = Rr().labelCell(it.f.doc.length > 34 ? it.f.doc.slice(0, 33) + '…' : it.f.doc, 'doc'); });
    var c = new T.Color(accent()); mats.faint.color.set(0xffffff); mats.faint.vertexColors = true; mats.faint.needsUpdate = true; mats.hot.color.set(0xffffff); mats.hot.vertexColors = true; mats.hot.needsUpdate = true;   // every line carries its own colour, the faint ones too
    paint();
    if (packets) { var w2 = new T.Color(Rr().theme() !== 'dark' ? '#FFFFFF' : trails ? '#FFEFF8' : '#22061A'); for (var i = 0; i < packCap; i++) packets.setColorAt(i, i % 2 ? w2 : c); packets.instanceColor.needsUpdate = true; }
    var sheetPage = trails ? mats.page || (mats.page = page()) : null; if (mats.pack.map !== sheetPage) { mats.pack.map = sheetPage; mats.pack.needsUpdate = true; }
    faintKey = '';
  };

  /* ---------- colour coding: one colour, or by stage, by team, by the sender's seniority ---------- */
  var colorBy = 'none';
  var STAGES = [{ id: 'first', name: 'First step', color: '#2F80ED' }, { id: 'mid', name: 'In between', color: '#E6A100' }, { id: 'last', name: 'Final output', color: '#0E9E77' }];
  var TEAM_COLORS = ['#C40F78', '#2F80ED', '#0E9E77', '#E6A100', '#7C5CFC', '#E2622B', '#0BA5B5', '#8A6D3B', '#5C7CFA', '#2B8A3E', '#D9480F', '#868E96'];
  function teamColor(deptId) { var i = world.depts.indexOf(world.deptById[deptId]); return TEAM_COLORS[(i < 0 ? 0 : i) % TEAM_COLORS.length]; }
  function senderLevel(f) { var P = world.people, a = P[f.fromId], b = P[f.toId], p = a && !a.outside ? a : b && !b.outside ? b : null; return p ? p.level : null; }
  function colorOf(f) {
    if (colorBy === 'stage') { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === f.stage) return STAGES[i].color; }
    if (colorBy === 'team') return teamColor(f.deptId);
    if (colorBy === 'level') { var lv = senderLevel(f); return lv ? OS.level(lv).color : '#868E96'; }
    return accent();
  }
  function paint() {
    items.forEach(function (it) {
      (it.col || (it.col = new T.Color())).set(colorOf(it.f));
      // the tag of a document takes the colour of its line whenever a colour rule is on
      it.cell = Rr().labelCell(it.f.doc.length > 34 ? it.f.doc.slice(0, 33) + '…' : it.f.doc, 'doc', colorBy === 'none' ? '' : '#' + it.col.getHexString());
    });
    faintKey = '';
  }
  Sat.COLOR_MODES = [{ id: 'none', name: 'One colour' }, { id: 'stage', name: 'Stage' }, { id: 'team', name: 'Team' }, { id: 'level', name: 'Seniority' }];
  Sat.setColorBy = function (m) { colorBy = Sat.COLOR_MODES.some(function (x) { return x.id === m; }) ? m : 'none'; if (world) paint(); };
  Sat.colorBy = function () { return colorBy; };
  /* what each colour stands for right now: [{ name, color }], empty for one colour */
  Sat.colorKey = function () {
    if (!world || colorBy === 'none') return [];
    var seen = {};
    world.flows.forEach(function (f) { seen[colorBy === 'stage' ? f.stage : colorBy === 'team' ? f.deptId : (senderLevel(f) || 'outside')] = 1; });
    if (colorBy === 'stage') return STAGES.filter(function (x) { return seen[x.id]; }).map(function (x) { return { name: x.name, color: x.color }; });
    if (colorBy === 'team') return world.depts.filter(function (d) { return seen[d.id]; }).map(function (d) { return { name: d.name, color: teamColor(d.id) }; });
    return OS.LEVELS.filter(function (L) { return seen[L.id]; }).map(function (L) { return { name: L.name, color: L.color }; });
  };
  Sat.STAGES = STAGES;

  /* which arrows are emphasized */
  function matches(f, flt) {
    if (!flt || flt.none) return false;                               // { none: true }: no workflows at all, not even the one that drifts by
    if (flt.flowId != null) return f.id === flt.flowId;            // one document, the one that was clicked
    if (flt.all) return true;
    if (flt.doc != null) return f.doc === flt.doc;                 // every hand-off of a document with this name, whoever carries it
    if (flt.find != null) return Sat.finds(f, flt.find);           // everything whose document or whose workflow is called that
    if (flt.wfId) return f.wfId === flt.wfId;
    if (flt.deptId) return f.deptId === flt.deptId;
    if (flt.deptOf) { var Pd = OS.world && OS.world.people, da = Pd && Pd[f.fromId], db = Pd && Pd[f.toId]; return !!((da && da.deptId === flt.deptOf) || (db && db.deptId === flt.deptOf)); }   // everything a department's people send or receive
    if (flt.shId) return f.fromRef === flt.shId || f.toRef === flt.shId;       // an outside party: what it sends and what it receives
    if (flt.personId != null) return f.fromId === flt.personId || f.toId === flt.personId;
    if (flt.floor != null) return onFloor(f, flt.floor);
    if (flt.stage) return f.stage === flt.stage;
    if (flt.level) { var P = OS.world && OS.world.people, pa = P && P[f.fromId], pb = P && P[f.toId]; return !!((pa && !pa.outside && pa.level === flt.level) || (pb && !pb.outside && pb.level === flt.level)); }
    return false;
  }
  /* does this document leave from or arrive at somebody who works on that floor? (outside parties have no floor) */
  function onFloor(f, floor) {
    var P = OS.world && OS.world.people, a = P && P[f.fromId], b = P && P[f.toId];
    return !!((a && !a.outside && a.floor === floor) || (b && !b.outside && b.floor === floor));
  }
  Sat.onFloor = onFloor;
  /* the words typed in the Workflows menu: all of them somewhere in the document's name, or all in its workflow's name */
  var findQ = null, findW = [];
  Sat.finds = function (f, q) {
    if (q !== findQ) { findQ = q; findW = String(q).trim().toLowerCase().split(/\s+/).filter(Boolean); }
    if (!findW.length) return false;
    var e = world && world.workflows[f.wfId], a = f.doc.toLowerCase(), b = e ? e.wf.name.toLowerCase() : '', inA = true, inB = true;
    for (var i = 0; i < findW.length; i++) { if (a.indexOf(findW[i]) < 0) inA = false; if (b.indexOf(findW[i]) < 0) inB = false; }
    return inA || inB;
  };
  function mark() {
    var mode = OS.state.mode, flt = filter, selId = OS.state.selectedId;
    if (!flt && mode !== 'map' && mode !== 'walk' && selId != null) flt = { personId: selId };   // on foot the arcs of the selected person would cut across the whole view
    items.forEach(function (it) { it.hot = matches(it.f, flt) || it === hoverItem || it === pinned; });
    Sat.active = flt;
  }
  Sat.setFilter = function (f) { filter = f || null; after.length = 0; mark(); runs.forEach(function (r) { if (r.wait > 0.6) r.wait = 0.2; }); };
  Sat.refresh = mark;
  Sat.pin = function (flow) { pinned = flow ? items[flow.id] : null; mark(); };

  /* end point of a flow on screen right now: the person, wherever they are at this moment (at the desk, on the way to the
     kitchen, at somebody else's desk), or the lift when their floor is not shown */
  var A = { x: 0, y: 0, z: 0, ok: false, via: false };
  function endpoint(id, otherId, out) {
    var S = OS.Sim, e = S.ents[id], R = Rr(), t = R.tile(e.tile), h = isFinite(e.x) && isFinite(e.z) ? e : e.home;
    out.via = false;
    if (t && t.shown && !(R.guest && R.guest(t))) { out.x = t.x + h.x; out.y = t.y; out.z = t.z + h.z; out.ok = true; return; }
    if (laid()) { out.ok = false; return; }                          // the floors lie side by side: nothing goes by the lift, the line starts once its floor is there
    // hidden floor: go through the lift of the floor the other end is on
    var o = S.ents[otherId], ot = R.tile(o.tile);
    if (!ot || !ot.shown || (R.guest && R.guest(ot)) || ot.plan.type !== 'floor' || !ot.plan.lift) { out.ok = false; return; }
    out.x = ot.x + ot.plan.lift.x; out.y = ot.y; out.z = ot.z + ot.plan.lift.z - 1.2; out.ok = true; out.via = true;
  }
  /* Between two floors that are both on screen a document can take the lift instead of cutting through the slabs:
     from the desk to the lift on its floor, up or down the shaft, and from the lift to the other desk. */
  var viaLift = false;
  /* satellite view, seen from above or walked in: every floor lies open on the ground, so documents always fly from desk to
     desk there, whatever was chosen for the views in which the floors stand on each other */
  function laid() { return OS.state.mode === 'map' || (OS.state.mode === 'walk' && Rr().walkLayout === 'map'); }
  Sat.laid = laid;
  Sat.setViaLift = function (on) { viaLift = !!on; faintKey = ''; };
  Sat.viaLift = function () { return viaLift; };
  function liftPath(it, a, b, ta, tb) {
    var H = 1.25, ax = a.x, ay = a.y + H, az = a.z, bx = b.x, by = b.y + H, bz = b.z;
    var lax = ta.x + ta.plan.lift.x, laz = ta.z + ta.plan.lift.z - 1.2, lbx = tb.x + tb.plan.lift.x, lbz = tb.z + tb.plan.lift.z - 1.2;
    var l1 = Math.sqrt((lax - ax) * (lax - ax) + (laz - az) * (laz - az)), l2 = Math.sqrt((lbx - lax) * (lbx - lax) + (by - ay) * (by - ay) + (lbz - laz) * (lbz - laz)), l3 = Math.sqrt((bx - lbx) * (bx - lbx) + (bz - lbz) * (bz - lbz));
    var L = l1 + l2 + l3 || 0.001, p = it.pts, h1 = OS.clamp(l1 * 0.16, 0.5, 2), h3 = OS.clamp(l3 * 0.16, 0.5, 2);
    for (var i = 0; i <= SEG; i++) {
      var d = (0.02 + 0.96 * i / SEG) * L, t, x, y, z;
      if (d <= l1) { t = l1 ? d / l1 : 1; x = ax + (lax - ax) * t; z = az + (laz - az) * t; y = ay + Math.sin(t * Math.PI) * h1; }
      else if (d <= l1 + l2) { t = l2 ? (d - l1) / l2 : 1; x = lax + (lbx - lax) * t; z = laz + (lbz - laz) * t; y = ay + (by - ay) * t; }
      else { t = l3 ? (d - l1 - l2) / l3 : 1; x = lbx + (bx - lbx) * t; z = lbz + (bz - lbz) * t; y = by + Math.sin(t * Math.PI) * h3; }
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
    }
    it.len = L; it.via = false;
  }
  var P0 = { x: 0, y: 0, z: 0, ok: false, via: false }, P1 = { x: 0, y: 0, z: 0, ok: false, via: false };
  function curve(it, flat) {
    var f = it.f;
    endpoint(f.fromId, f.toId, P0); endpoint(f.toId, f.fromId, P1);
    it.ok = P0.ok && P1.ok && !(P0.via && P1.via);
    if (!it.ok) return;
    if (viaLift && !laid() && !P0.via && !P1.via) {
      var ea = OS.Sim.ents[f.fromId], eb = OS.Sim.ents[f.toId], ta = Rr().tile(ea.tile), tb = Rr().tile(eb.tile);
      if (ta && tb && ta !== tb && ta.plan.type === 'floor' && tb.plan.type === 'floor' && ta.plan.lift && tb.plan.lift) { liftPath(it, P0, P1, ta, tb); return; }
    }
    var ax = P0.x, az = P0.z, bx = P1.x, bz = P1.z, ay = P0.y + (flat ? 0.3 : 1.25), by = P1.y + (flat ? 0.3 : 1.25);
    var dx = bx - ax, dz = bz - az, len = Math.sqrt(dx * dx + dz * dz + (by - ay) * (by - ay)) || 0.001;
    it.len = len; it.via = P0.via || P1.via;
    var bend = (flat ? 0.16 : 0.07) * len * it.side, hl = Math.sqrt(dx * dx + dz * dz) || 1;
    var cx = (ax + bx) / 2 - dz / hl * bend, cz = (az + bz) / 2 + dx / hl * bend;
    var cy = flat ? 0.3 : Math.max(ay, by) + OS.clamp(len * 0.3, 2.4, 16);
    var p = it.pts;
    for (var i = 0; i <= SEG; i++) {
      var u = 0.02 + 0.96 * i / SEG, v = 1 - u, a = v * v, b = 2 * v * u, c = u * u;
      p[i * 3] = a * ax + b * cx + c * bx; p[i * 3 + 1] = a * ay + b * cy + c * by; p[i * 3 + 2] = a * az + b * cz + c * bz;
    }
  }
  function at(it, u, out) {
    var x = OS.clamp(u, 0, 1) * SEG, i = Math.min(SEG - 1, Math.floor(x)), fr = x - i, p = it.pts;
    out.x = p[i * 3] + (p[i * 3 + 3] - p[i * 3]) * fr; out.y = p[i * 3 + 1] + (p[i * 3 + 4] - p[i * 3 + 1]) * fr; out.z = p[i * 3 + 2] + (p[i * 3 + 5] - p[i * 3 + 2]) * fr;
  }

  /* camera-facing ribbons with an arrow head, for a list of items */
  function ribbons(list, mesh, widthPx, flat) {
    var cam = Rr().camera.position, n = list.length, ppm1 = Rr().ppm(1);
    var P = new Float32Array(n * ((SEG + 1) * 2 + 3) * 3), CL = new Float32Array(n * ((SEG + 1) * 2 + 3) * 3), I = new Uint32Array(n * (SEG * 6 + 3)), v = 0, ix = 0;
    for (var k = 0; k < n; k++) {
      var it = list[k], p = it.pts, base = v, cr = it.col ? it.col.r : 1, cg = it.col ? it.col.g : 1, cb = it.col ? it.col.b : 1;
      var mpp = widthPx * 0.5 / ppm1, w = 0;                         // half width in meters per meter of distance: the same pixels all along the line
      var sx = 0, sy = 0, sz = 0;
      for (var i = 0; i <= SEG; i++) {
        var a = Math.max(0, i - 1), b = Math.min(SEG, i + 1);
        var tx = p[b * 3] - p[a * 3], ty = p[b * 3 + 1] - p[a * 3 + 1], tz = p[b * 3 + 2] - p[a * 3 + 2];
        var vx = cam.x - p[i * 3], vy = cam.y - p[i * 3 + 1], vz = cam.z - p[i * 3 + 2];
        w = Math.max(0.5, Math.sqrt(vx * vx + vy * vy + vz * vz)) * mpp;
        sx = ty * vz - tz * vy; sy = tz * vx - tx * vz; sz = tx * vy - ty * vx;
        var sl = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        P[v * 3] = p[i * 3] + sx * w; P[v * 3 + 1] = p[i * 3 + 1] + sy * w; P[v * 3 + 2] = p[i * 3 + 2] + sz * w; v++;
        P[v * 3] = p[i * 3] - sx * w; P[v * 3 + 1] = p[i * 3 + 1] - sy * w; P[v * 3 + 2] = p[i * 3 + 2] - sz * w; v++;
        if (i < SEG) { var q = base + i * 2; I[ix++] = q; I[ix++] = q + 1; I[ix++] = q + 2; I[ix++] = q + 1; I[ix++] = q + 3; I[ix++] = q + 2; }
      }
      // arrow head: a fixed size on screen, pointing along the last stretch of the curve
      var he = SEG * 3, hp = (SEG - 1) * 3, dx = p[he] - p[hp], dy = p[he + 1] - p[hp + 1], dz = p[he + 2] - p[hp + 2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      var hl = Math.min(w * 12, it.len * 0.3), hw = w * 4.4, bx = p[he] - dx / dl * hl, by = p[he + 1] - dy / dl * hl, bz = p[he + 2] - dz / dl * hl;
      P[v * 3] = bx + sx * hw; P[v * 3 + 1] = by + sy * hw; P[v * 3 + 2] = bz + sz * hw; v++;
      P[v * 3] = bx - sx * hw; P[v * 3 + 1] = by - sy * hw; P[v * 3 + 2] = bz - sz * hw; v++;
      P[v * 3] = p[he]; P[v * 3 + 1] = p[he + 1]; P[v * 3 + 2] = p[he + 2]; v++;
      I[ix++] = v - 3; I[ix++] = v - 2; I[ix++] = v - 1;
      for (var c3 = base * 3; c3 < v * 3; c3 += 3) { CL[c3] = cr; CL[c3 + 1] = cg; CL[c3 + 2] = cb; }
    }
    var g = mesh.geometry;
    g.setAttribute('position', new T.BufferAttribute(P.subarray(0, v * 3), 3));
    g.setAttribute('color', new T.BufferAttribute(CL.subarray(0, v * 3), 3));
    g.setIndex(new T.BufferAttribute(I.subarray(0, ix), 1));
    g.setDrawRange(0, ix);
    void flat;
  }

  /* The light of one picture is written straight into the buffers of the graphics card. A buffer that the card is still reading must not be
     written to, or the page waits for the card (2 ms a picture): so each kind of thing has three buffers that take turns, everything about a
     corner lies together in them, and the list of triangles never changes. */
  var A = null, An = 0, FINE = SEG * 3, tb = new Float32Array((FINE + 1) * 3), q3 = { x: 0, y: 0, z: 0 }, stocks = {};
  function stripOf(n, more) { var t = []; for (var i = 0; i < n - 1; i++) t.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); return t.concat(more.map(function (k) { return n * 2 + k; })); }
  function begin(mesh, points, tip, items) {      // points along the band; tip: with an arrow head (lines) instead of a round glow (documents)
    var key = points + (tip ? 't' : 'g'), st = stocks[key] || (stocks[key] = { corners: points * 2 + (tip ? 3 : 4), tris: stripOf(points, tip ? [0, 1, 2] : [0, 1, 2, 1, 3, 2]), cap: 0, sets: [], turn: 0 });
    if (items > st.cap) {
      st.cap = Math.ceil(items * 1.5) + 8; st.sets.forEach(function (g) { g.dispose(); });
      var ix = new Uint32Array(st.cap * st.tris.length), n = 0; for (var i = 0; i < st.cap; i++) for (var j = 0; j < st.tris.length; j++) ix[n++] = i * st.corners + st.tris[j];
      var index = new T.BufferAttribute(ix, 1);
      st.sets = [0, 1, 2].map(function () {
        var ib = new T.InterleavedBuffer(new Float32Array(st.cap * st.corners * 10), 10), g = new T.BufferGeometry(); ib.setUsage(T.DynamicDrawUsage); g.buf = ib;
        g.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('color', new T.InterleavedBufferAttribute(ib, 3, 3)); g.setAttribute('aUv', new T.InterleavedBufferAttribute(ib, 4, 6)); g.setIndex(index); return g;
      });
    }
    st.turn = (st.turn + 1) % 3; mesh.geometry = st.sets[st.turn]; A = mesh.geometry.buf.array; An = 0;
    mesh.geometry.setDrawRange(0, items * st.tris.length);
  }
  function done(mesh) { var b = mesh.geometry.buf; b.updateRange.offset = 0; b.updateRange.count = An; b.needsUpdate = true; mesh.corners = An / 10; mesh.visible = An > 0; }
  /* the same as at(), but round where the points of the line make a corner */
  function smooth(it, u, out) {
    var x = OS.clamp(u, 0, 1) * SEG, i = Math.min(SEG - 1, Math.floor(x)), f = x - i, p = it.pts, b = i * 3, a = i ? b - 3 : b, c = b + 3, d = i < SEG - 1 ? c + 3 : c, f2 = f * f, f3 = f2 * f;
    var wa = (2 * f2 - f3 - f) / 2, wb = (3 * f3 - 5 * f2 + 2) / 2, wc = (4 * f2 - 3 * f3 + f) / 2, wd = (f3 - f2) / 2;
    out.x = wa * p[a] + wb * p[b] + wc * p[c] + wd * p[d]; out.y = wa * p[a + 1] + wb * p[b + 1] + wc * p[c + 1] + wd * p[d + 1]; out.z = wa * p[a + 2] + wb * p[b + 2] + wc * p[c + 2] + wd * p[d + 2];
  }
  function corner(x, y, z, u, v, k, a, c) { var B = A, o = An; B[o] = x; B[o + 1] = y; B[o + 2] = z; B[o + 3] = c.r; B[o + 4] = c.g; B[o + 5] = c.b; B[o + 6] = u; B[o + 7] = v; B[o + 8] = k; B[o + 9] = a; An = o + 10; }
  /* a band along n points (xyz in p) that always turns its flat side to the viewer. px: half width on screen, least: half width in meters it
     never falls below, thin: how much of the width is left at its start, halo (lines only): how many times wider than its core the band is */
  function band(p, n, px, least, thin, kind, str, col, cam, ppm1, halo) {
    var ux = 0, uy = 0, uz = 0, w = 0;
    for (var i = 0; i < n; i++) {
      var a = (i ? i - 1 : 0) * 3, b = (i < n - 1 ? i + 1 : i) * 3, o = i * 3, x = i / (n - 1);
      var tx = p[b] - p[a], ty = p[b + 1] - p[a + 1], tz = p[b + 2] - p[a + 2], vx = cam.x - p[o], vy = cam.y - p[o + 1], vz = cam.z - p[o + 2];
      w = Math.max(least, Math.max(0.5, Math.sqrt(vx * vx + vy * vy + vz * vz)) * px / ppm1) * (thin + (1 - thin) * x);
      var sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx, sl = Math.sqrt(sx * sx + sy * sy + sz * sz);
      if (sl > 1e-7) { ux = sx / sl; uy = sy / sl; uz = sz / sl; }                                        // a document that stands still has no direction: it keeps the last one
      sx = ux * w; sy = uy * w; sz = uz * w;
      corner(p[o] + sx, p[o + 1] + sy, p[o + 2] + sz, halo || x, 1, kind, str, col); corner(p[o] - sx, p[o + 1] - sy, p[o + 2] - sz, halo || x, -1, kind, str, col);
    }
    return w;
  }
  /* a highlighted line: a thin bright core in a soft halo, with its arrow head */
  function glowLine(it, corePx, halo, str, cam, ppm1, pieces) {
    var p = it.pts, line = p;
    if (pieces !== SEG) { line = tb; for (var j = 0; j <= pieces; j++) { smooth(it, j / pieces, q3); tb[j * 3] = q3.x; tb[j * 3 + 1] = q3.y; tb[j * 3 + 2] = q3.z; } }
    var w = band(line, pieces + 1, corePx * 0.5 * halo, 0, 1, KIND.line, str, it.col, cam, ppm1, halo) / halo, k = An - 20, P = A;
    var sx = (P[k] - P[k + 10]) / 2, sy = (P[k + 1] - P[k + 11]) / 2, sz = (P[k + 2] - P[k + 12]) / 2, sl = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1, he = SEG * 3, hp = he - 3;
    var dx = p[he] - p[hp], dy = p[he + 1] - p[hp + 1], dz = p[he + 2] - p[hp + 2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, hl = Math.min(w * 12, it.len * 0.3) / dl, hw = w * 4.4 / sl;
    var bx = p[he] - dx * hl, by = p[he + 1] - dy * hl, bz = p[he + 2] - dz * hl;
    corner(bx + sx * hw, by + sy * hw, bz + sz * hw, 1, 0, KIND.tip, str, it.col); corner(bx - sx * hw, by - sy * hw, bz - sz * hw, 1, 0, KIND.tip, str, it.col); corner(p[he], p[he + 1], p[he + 2], 1, 0, KIND.tip, str, it.col);
  }
  /* the photon: where its document was during the last TAIL of the flight, and the glow around the sheet. t runs on after the arrival:
     the tail catches up and the glow opens and fades at the receiver */
  function photon(e, cam, ppm1, cm) {
    var it = e.it, t = e.t, n = cheap ? 6 : 14, gone = OS.clamp((t - 1) / TAIL, 0, 1), i, x;
    for (i = 0; i < n; i++) { x = i / (n - 1); smooth(it, fly(t - TAIL * (1 - x)), q3); tb[i * 3] = q3.x; tb[i * 3 + 1] = q3.y; tb[i * 3 + 2] = q3.z; }
    band(tb, n, e.px, e.sz * 0.24, 0.16, KIND.tail, e.str * (1 - gone * gone), it.col, cam, ppm1);
    var o = (n - 1) * 3, vx = cam.x - tb[o], vy = cam.y - tb[o + 1], vz = cam.z - tb[o + 2], d = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1, near = Math.min(0.7, d * 0.08) / d;
    var hx = tb[o] + vx * near, hy = tb[o + 1] + vy * near, hz = tb[o + 2] + vz * near;                    // a step towards the viewer, so that the floor under it does not cut the glow
    var r = Math.max(d * e.px * 3 / ppm1, e.sz * 1.15) * (1 + 0.7 * gone), a = e.str * 0.8 * Math.min(1, t * 6) * (1 - gone);
    for (i = 0; i < 4; i++) { var gx = i & 1 ? 1 : -1, gy = i & 2 ? 1 : -1, rx = gx * r, ry = gy * r; corner(hx + cm[0] * rx + cm[4] * ry, hy + cm[1] * rx + cm[5] * ry, hz + cm[2] * rx + cm[6] * ry, gx, gy, KIND.glow, a, it.col); }
  }
  var q = { x: 0, y: 0, z: 0 }, q2 = { x: 0, y: 0, z: 0 }, faintT = 0;
  /* The names on the lines. While something is singled out every line carries its document's name all the time, not only
     while the sheet of paper flies by. The tags slide along their lines, and step above or below them where many lines meet,
     so that they lie neither on each other nor on the titles of the people: each one keeps the spot it has as long as that
     is free and on screen. With very many lines, those that find no room stay without (hovering still names them). */
  var TAG_AT = [0.5, 0.4, 0.6, 0.31, 0.69, 0.23, 0.77, 0.16, 0.84], TAG_OFF = [0], tp = { x: 0, y: 0, z: 0 }, tpr = { x: 0, y: 0, d: 0 }, placed = [];
  for (var tk = 1; tk <= 7; tk++) TAG_OFF.push(23 * tk, -23 * tk);
  function tagRect(it, u, off) {      // off: how many pixels above (or, below zero, under) its line
    at(it, u, tp); if (!Rr().project(tp.x, tp.y, tp.z, tpr)) return null;
    var w = it.cell.w / 2 + 3, h = it.cell.h / 2 + 1, y = tpr.y - (off || 0); return { x0: tpr.x - w, x1: tpr.x + w, y0: y - h, y1: y + h };
  }
  function tagSpot(it, W, H, far) {
    for (var o = 0; o < (far ? TAG_OFF.length : 1); o++) for (var k = 0; k < (o ? 5 : TAG_AT.length); k++) { var c = tagRect(it, TAG_AT[k], TAG_OFF[o]); if (c && tagFree(c, W, H)) { it.tu = TAG_AT[k]; it.to = TAG_OFF[o]; return c; } }
    return null;
  }
  function tagFree(r, W, H) {
    if (r.x1 < 24 || r.x0 > W - 24 || r.y0 < 4 || r.y1 > H - 4) return false;
    for (var i = 0; i < placed.length; i++) { var o = placed[i]; if (r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0) return false; }
    return true;
  }
  function placeTags(list, dt) {
    var R = Rr(), z = R.size(), i, it, r, must = list.length <= 16, room = 46 + (R.namedRects ? R.namedRects().length : 0);
    placed.length = 0; if (R.namedRects) R.namedRects().forEach(function (q0) { placed.push(q0); });
    for (i = 0; i < list.length; i++) list[i].tOn = false;
    for (var pass = 0; pass < 2; pass++) for (i = 0; i < list.length && placed.length < room; i++) {       // first those that have a spot, then the new ones
      it = list[i]; if (it.tOn || !it.cell || (pass === 0) !== (it.tu != null)) continue;
      r = it.tu != null ? tagRect(it, it.tu, it.to) : null;
      if (!r || !tagFree(r, z.w, z.h)) {
        r = tagSpot(it, z.w, z.h, must);
        if (!r) { if (!must) { it.tu = null; continue; } if (it.tu == null) { it.tu = 0.5; it.to = 0; } r = tagRect(it, it.tu, it.to); if (!r) continue; }
      }
      it.tOn = true; placed.push(r);
    }
    for (i = 0; i < list.length; i++) {
      it = list[i]; if (!it.tOn) { it.ts = it.tl = null; continue; }
      var ease = 1 - Math.exp(-7 * dt);
      it.ts = it.ts == null ? it.tu : it.ts + (it.tu - it.ts) * ease; it.tl = it.tl == null ? it.to || 0 : it.tl + ((it.to || 0) - it.tl) * ease;
      at(it, it.ts, tp); R.label(it.cell, tp.x, tp.y, tp.z, 1, 1, it.tl - 10);
    }
  }
  Sat.tags = function () { return items.filter(function (x) { return x.hot && x.ok && x.tOn; }).map(function (x) { return x.f.id; }); };   // for tests
  Sat.frame = function (dt, time) {
    if (!world || !packets) return;
    if ((OS.Cam && OS.Cam.kind() === 'cine' && !document.body.classList.contains('is-buddy-film')) || (OS.Shadow && OS.Shadow.active && OS.Shadow.active())) { faint.visible = false; hot.visible = false; packets.visible = false; light.visible = beams.visible = false; after.length = 0; return; }   // close shot at a desk, or shadowing someone on foot: no arrows
    var R = Rr(), mode = OS.state.mode, map = mode === 'map', settled = !R.moving();
    var flat = map && OS.Cam.state.pitch > 1.3, cam = R.camera.position, i, it;
    // above everything: on the satellite map, on the floor plan, and for a singled-out workflow. Elsewhere floors and furniture hide what is behind them
    var over = onTop || mode === 'map' || mode === 'floor';
    if (mats.hot.depthTest === over) { mats.hot.depthTest = !over; mats.faint.depthTest = !over; mats.pack.depthTest = !over; mats.light.depthTest = !over; }
    mark();
    var hidden = !!(filter && filter.none);
    // curves for everything that is drawn this frame
    var hotList = [], n = items.length;
    for (i = 0; i < n; i++) {
      it = items[i];
      if (it.hot || (map && !hidden)) curve(it, flat); else it.ok = false;
      if (it.hot && it.ok) hotList.push(it);
    }
    // outside satellite view, with nothing selected: let one document at a time travel, so the floor shows work moving
    var ambOn = !map && !Sat.active && settled && OS.state.started, ambList = [], g2, k2;
    if (!ambOn && amb.run) { amb.run.orders.forEach(function (g) { g.forEach(function (x) { x.amb = false; }); }); amb.run = null; amb.next = 2; }
    if (ambOn && !amb.run) {
      amb.next -= dt;
      if (amb.next <= 0) {
        amb.next = 1.5;
        // every step of every workflow whose two ends are both in view is a candidate
        var cands2 = [];
        runs.forEach(function (cr) {
          if (cr.wait > 1) return;
          cr.orders.forEach(function (g, k) {
            for (var x = 0; x < g.length; x++) { curve(g[x], false); if (g[x].ok && !g[x].via) { cands2.push([cr, k]); break; } }
          });
        });
        if (cands2.length) {
          var pk = cands2[Math.floor(amb.rng() * cands2.length)], cr2 = pk[0];
          g2 = cr2.orders[pk[1]];
          for (k2 = 0; k2 < g2.length; k2++) { curve(g2[k2], false); if (g2[k2].ok && !g2[k2].via) g2[k2].amb = true; }
          amb.run = cr2; cr2.k = pk[1]; cr2.ambK = pk[1]; cr2.t = 0; cr2.wait = 0; Sat.ambStarts = (Sat.ambStarts || 0) + 1;
        }
      }
    }
    if (amb.run) {
      g2 = amb.run.orders[amb.run.ambK];
      if (amb.run.k !== amb.run.ambK) { g2.forEach(function (x) { x.amb = false; }); amb.run = null; amb.next = 1.2 + amb.rng() * 2.6; }
      else for (k2 = 0; k2 < g2.length; k2++) if (g2[k2].amb) { curve(g2[k2], false); if (g2[k2].ok) ambList.push(g2[k2]); }
    }
    // all arrows, faintly (satellite only): rebuilt when the zoom changes enough
    faint.visible = (map && settled && !hidden) || ambList.length > 0;
    if (ambList.length) { faintKey = ''; ribbons(ambList, faint, 1.3, false); mats.faint.opacity = trails ? 0.4 : 0.6; }
    else if (faint.visible) {
      var key = world.org.id + world.sizeIdx + ':' + Math.round(Math.log(OS.Cam.state.dist) * 5) + ':' + Math.round(OS.Cam.state.yaw * 8) + ':' + (flat ? 'flat' : Math.round(OS.Cam.state.pitch * 10)) + ':' + Math.round(OS.Cam.state.tx / 12) + ',' + Math.round(OS.Cam.state.tz / 12);
      faintT -= dt;                                                // people walk about: the lines go along, as often as the size of the company allows
      if (key !== faintKey || faintT <= 0) { faintKey = key; faintT = OS.clamp(n / 1500, 0.08, 0.7); ribbons(items.filter(function (x) { return x.ok; }), faint, 1.1, true); }
      mats.faint.opacity = (colorBy !== 'none' ? 0.62 : R.theme() === 'dark' ? 0.3 : 0.22) * (Sat.active ? 0.45 : 1);      // coloured lines have to be strong enough for the colour to read
    }
    var glowing = trails && !cheap, corePx = onTop ? 2.6 : map ? 1.9 : 2.1;      // in the fastest option the lines stay plain and only the documents shine
    hot.visible = hotList.length > 0 && !glowing;
    if (hot.visible) ribbons(hotList, hot, corePx, flat);
    var tagged = hotList.length > 0 && settled && (onTop || (!!Sat.active && !Sat.active.all && hotList.length <= 40));
    if (tagged) placeTags(hotList, dt); else for (i = 0; i < hotList.length; i++) { hotList[i].tOn = false; hotList[i].ts = null; }

    // packets: each workflow plays its steps in order, again and again
    var arr = packets.instanceMatrix.array, pc = 0, focus = !!Sat.active;
    act.length = 0; shots.length = 0; if (!settled || !trails) after.length = 0;
    calm += (OS.clamp(Math.sqrt(10 / Math.max(1, air)), 0.34, 1) - calm) * (1 - Math.exp(-3 * dt));      // the more documents are in the air, the quieter each one
    for (i = 0; i < runs.length; i++) {
      var r = runs[i], grp = r.orders[r.k], live = false, maxLen = 1, j;
      for (j = 0; j < grp.length; j++) { it = grp[j]; if (it.ok && (it.hot || it.amb || (map && !focus))) { live = true; if (it.len > maxLen) maxLen = it.len; } }
      if (r.wait > 0) { r.wait -= dt; continue; }
      if (!live) { r.t = 0; r.k = (r.k + 1) % r.orders.length; r.wait = r.k === 0 ? 0.4 : 0.02; continue; }
      r.dur = OS.clamp(maxLen / (map ? 26 : 11), 1.5, 3.4);
      r.t += dt / r.dur;
      var u = fly(r.t);
      for (j = 0; j < grp.length; j++) {
        it = grp[j]; if (!it.ok || !(it.hot || it.amb || (map && !focus)) || pc + 2 > packCap) continue;
        at(it, u, q);
        var d = Math.sqrt((q.x - cam.x) * (q.x - cam.x) + (q.y - cam.y) * (q.y - cam.y) + (q.z - cam.z) * (q.z - cam.z));
        var m = 1 / R.ppm(d), sz = Math.max(0.42, (it.hot ? 13 : 9) * m), pop = Math.min(1, r.t * 6, (1 - Math.min(1, r.t)) * 6 + 0.4);
        if (it.col) packets.setColorAt(pc, it.col);
        if (trails) smooth(it, u, q);
        var top = OS.Cam.state.pitch > 1.3, foot = trails && !top ? q.y - sz * 0.64 * pop : q.y + 0.05;      // a photon sits on its line; on a plain line the sheet stands
        sheet(arr, pc++, q.x, foot, q.z, sz * pop, sz * 1.28 * pop, time + i);
        sheet(arr, pc++, q.x, trails && !top ? q.y - sz * 0.5 * pop : q.y + 0.08 + sz * 0.02, q.z, sz * 0.74 * pop, sz * 1.0 * pop, time + i);
        if (trails) shots.push({ it: it, t: r.t, dur: r.dur, sz: sz * pop, px: (it.hot ? 7.5 : 6.5) * (0.6 + 0.4 * calm), str: (it.hot ? 1 : 0.85) * (0.3 + 0.7 * calm) });
        act.push({ it: it, x: q.x, y: top ? q.y : foot + sz * 0.64 * pop, z: q.z, w: sz * pop, h: sz * 1.28 * pop });
        var la = it.hot ? 1 : OS.clamp((R.ppm(d) * 1.7 - 9) / 8, 0, 1);
        if (la > 0.02 && !it.tOn) {
          var ls = it.hot ? 1 : 0.9, lp = !over && it.cell && R.front ? R.front(it, q.x, q.y + 0.3, q.z, it.cell.w * ls, it.cell.h * ls, 12) : null;
          if (lp !== false) (over ? R.label : (R.labelBehind || R.label))(it.cell, lp ? lp.x : q.x, lp ? lp.y : q.y + 0.3, lp ? lp.z : q.z, ls, la, 12);
        }
      }
      if (r.t >= 1.12) { for (j = 0; j < shots.length; j++) if (grp.indexOf(shots[j].it) >= 0) { after.push(shots[j]); shots.splice(j--, 1); } r.t = 0; r.k = (r.k + 1) % r.orders.length; r.wait = r.k === 0 ? (focus ? 0.9 : 2.2) : 0.12; }
    }
    for (i = pc; i < packets.count; i++) for (var z0 = 0; z0 < 16; z0++) arr[i * 16 + z0] = 0;
    packets.count = Math.max(pc, 1); if (!pc) for (var z1 = 0; z1 < 16; z1++) arr[z1] = 0;
    packets.instanceMatrix.needsUpdate = true; if (packets.instanceColor) packets.instanceColor.needsUpdate = true;
    packets.visible = pc > 0;
    air = act.length;
    if (trails && (shots.length || after.length || (glowing && hotList.length))) {
      var cm = R.camera.matrixWorld.elements, ppm1 = R.ppm(1), nl = glowing ? hotList.length : 0, fog = scene.fog, dim = OS.clamp(Math.sqrt(16 / Math.max(1, nl)), 0.3, 1), dark = R.theme() === 'dark', own = dark ? 0.3 + 0.7 * dim : 0.72 + 0.28 * dim;      // with many lines the lines step back, so that the documents stand out
      mats.light.uniforms.uAdd.value = dark ? 1 : 0; mats.light.uniforms.uWhite.value = colorBy !== 'none' ? 0.2 : 0.25 + 0.75 * dim * dim;      // the lines keep their colour where it says something, and where there are many
      if (fog) mats.light.uniforms.uFog.value.set(fog.near, fog.far);
      var pieces = nl <= 60 ? FINE : nl <= 400 ? SEG : 12;             // few lines as smooth curves; with a thousand of them each one is short on the screen
      for (i = 0; i < after.length; i++) { after[i].t += dt / after[i].dur; if (after[i].t >= 1 + TAIL) after.splice(i--, 1); }
      if (nl) { begin(beams, pieces + 1, true, nl); for (i = 0; i < nl; i++) glowLine(hotList[i], corePx, 1.3 + 4.7 * dim * dim, own, cam, ppm1, pieces); done(beams); } else beams.visible = false;
      if (shots.length + after.length) {
        begin(light, cheap ? 6 : 14, false, shots.length + after.length);
        for (i = 0; i < after.length; i++) photon(after[i], cam, ppm1, cm);
        for (i = 0; i < shots.length; i++) photon(shots[i], cam, ppm1, cm);
        done(light);
      } else light.visible = false;
    } else light.visible = beams.visible = false;

    // step numbers on the arrows of one workflow
    if (Sat.active && Sat.active.wfId) {
      for (i = 0; i < hotList.length; i++) {
        it = hotList[i]; if (it.f.copy) continue;
        at(it, it.tOn ? it.ts : 0.5, q2);
        R.label(R.labelCell(String(Math.min(9, it.f.order + 1)), 'step'), q2.x, q2.y, q2.z, 1, 1, it.tOn ? (it.tl || 0) + 12 : -11);      // above its tag
      }
    }
  };
  /* a flat sheet lying in the plane the camera looks at (top-down: on the ground; otherwise: facing the viewer) */
  function sheet(a, i, x, y, z, w, h, t) {
    var o = i * 16, cam = OS.Cam.state, top = cam.pitch > 1.3;
    var sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), wob = Math.sin(t * 3) * 0.12;
    if (top) {
      var c = Math.cos(cam.yaw + wob), s = Math.sin(cam.yaw + wob);
      a[o] = c * w; a[o + 1] = 0; a[o + 2] = -s * w; a[o + 3] = 0;
      a[o + 4] = 0; a[o + 5] = 0.04; a[o + 6] = 0; a[o + 7] = 0;
      a[o + 8] = s * h; a[o + 9] = 0; a[o + 10] = c * h; a[o + 11] = 0;
    } else {
      // x axis: screen right; y axis: up; thin along the view direction
      a[o] = cy * w; a[o + 1] = 0; a[o + 2] = -sy * w; a[o + 3] = 0;
      a[o + 4] = 0; a[o + 5] = h; a[o + 6] = 0; a[o + 7] = 0;
      a[o + 8] = sy * 0.04; a[o + 9] = 0; a[o + 10] = cy * 0.04; a[o + 11] = 0;
    }
    a[o + 12] = x; a[o + 13] = y + (top ? 0 : h * 0.5); a[o + 14] = z; a[o + 15] = 1;
  }

  /* the flow under the cursor: a moving document first (anywhere on its sheet), then the line that passes nearest,
     measured to the line itself. Lines that are drawn strongly are caught from a little further off than faint ones. */
  Sat.pick = function (cx, cy, loose) {      // loose: to name a line under the cursor, faint lines count from further off than for a click
    if (!world || (filter && filter.none)) return null;
    var R = Rr(), best = null, bd = 1e9, i, dx, dy, d, top = OS.Cam.state.pitch > 1.3;
    for (i = 0; i < act.length; i++) {
      var a = act[i];
      if (!R.project(a.x, a.y, a.z, pr)) continue;
      var pm = R.ppm(pr.d), rx = Math.max(12, (top ? Math.max(a.w, a.h) : a.w) * pm / 2 + 5), ry = Math.max(14, (top ? Math.max(a.w, a.h) : a.h) * pm / 2 + 5);
      dx = (pr.x - cx) / rx; dy = (pr.y - cy) / ry; d = dx * dx + dy * dy;
      if (d <= 1 && d + pr.d * 1e-4 < bd) { bd = d + pr.d * 1e-4; best = a.it; }
    }
    if (best) return best.f;
    bd = 1e9;
    for (i = 0; i < items.length; i++) {
      var it = items[i]; if (!it.ok) continue;
      var strong = it.hot || it.amb;
      if (!strong && OS.state.mode !== 'map') continue;
      var p = it.pts, lim = strong ? 7.5 : 4.5, ok0 = R.project(p[0], p[1], p[2], pr), ax = pr.x, ay = pr.y;
      for (var k = 1; k <= SEG; k++) {
        var ok1 = R.project(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], pr), bx = pr.x, by = pr.y;
        if (ok0 && ok1) {
          if (!strong && R.ppm(pr.d) < (loose ? 2 : 5)) break;                       // faint lines only when zoomed in far enough to tell them apart
          var ex = bx - ax, ey = by - ay, el = ex * ex + ey * ey, t = el > 0 ? OS.clamp(((cx - ax) * ex + (cy - ay) * ey) / el, 0, 1) : 0;
          dx = ax + ex * t - cx; dy = ay + ey * t - cy; d = Math.sqrt(dx * dx + dy * dy) / lim;
          if (d <= 1 && d < bd) { bd = d; best = it; }
        }
        ok0 = ok1; ax = bx; ay = by;
      }
    }
    return best ? best.f : null;
  };
  /* for tests: where a flow's line and the documents in the air are on screen right now */
  Sat.screenLine = function (id) {
    var it = items[id], out = []; if (!it || !it.ok) return out;
    for (var k = 0; k <= SEG; k++) if (Rr().project(it.pts[k * 3], it.pts[k * 3 + 1], it.pts[k * 3 + 2], pr)) out.push([pr.x, pr.y]);
    return out;
  };
  Sat.screenDocs = function () {
    var R = Rr(), top = OS.Cam.state.pitch > 1.3, out = [];
    act.forEach(function (a) { if (!R.project(a.x, a.y, a.z, pr)) return; var pm = R.ppm(pr.d); out.push({ id: a.it.f.id, x: pr.x, y: pr.y, hw: (top ? Math.max(a.w, a.h) : a.w) * pm / 2, hh: (top ? Math.max(a.w, a.h) : a.h) * pm / 2, hot: !!a.it.hot }); });
    return out;
  };
  Sat.shown = function () { return items.filter(function (it) { return it.hot && it.ok; }).map(function (it) { return it.f.id; }); };
  /* While the building is see-through for one workflow, its lines and documents are drawn over everything, at full strength */
  var onTop = false;
  Sat.setOnTop = function (on) { onTop = !!on; if (mats.hot) mats.hot.opacity = onTop ? 1 : 0.96; };      // the depth test itself is set each frame (Sat.frame)
  Sat.onTop = function () { return onTop; };
  Sat.hover = function (flow) { var it = flow ? items[flow.id] : null; if (it !== hoverItem) { hoverItem = it; } };
  /* the world position of a flow's sender and receiver, to frame them */
  Sat.bounds = function (flt) {
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, n = 0, R = Rr();
    items.forEach(function (it) {
      if (!matches(it.f, flt)) return;
      [it.f.fromId, it.f.toId].forEach(function (id) {
        var e = OS.Sim.ents[id], t = R.tile(e.tile); if (!t) return;
        var x = t.tx + e.home.x, z = t.tz + e.home.z;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); n++;
      });
    });
    return n ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2 + 6, hd: (z1 - z0) / 2 + 6 } : null;
  };
})();
