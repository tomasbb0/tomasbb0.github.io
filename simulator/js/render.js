/* Cutaway: the 3D view. Turns a layout (js/core/layout.js) into three.js meshes: one group per floor and per
   stakeholder site, block people as one instanced mesh, floor lettering as decals, and floating labels.
   It only draws: where people are comes from js/sim.js, where the camera is from js/camera.js. */
(function () {
  'use strict';
  var OS = window.OS, T = window.THREE;
  var R = (OS.Render = {});

  var PARTS = 13;                      // boxes per person: 2 legs, 2 shins, torso, 2 arms, head, hair, 2 eyes, 2 hands
  var EXPLODE = 2.15;                  // vertical spread of the floors in the "all floors" view
  var SEAT_H = { tableStudio: 0.72, stool: 0.72, forklift: 0.95, gatehouse: 0.5, wheelchair: 0.52, sofa: 0.42, armchair: 0.42, beanbag: 0.3, waitingBench: 0.45 };
  var LIE_H = { bedPatient: 0.62, examTable: 0.8, gurney: 0.84, operatingTable: 0.95, scanner: 0.86, bed: 0.62, displayBed: 0.55 };
  R.EXPLODE = EXPLODE; R.PEEL = 42; R.peel = false;
  R.walls = false;                     // outer walls on: glass all round every floor, and the stacked floors close up to their real height
  R.gap = function () { return R.walls ? 1 : EXPLODE; };      // how far apart the floors of the stacked views are, in floor heights

  var renderer, scene, camera, hemi, sun, ground, gridLines, canvas;
  var pal = null, theme = 'light';
  var world = null, L = null;
  var tiles = [];                      // { plan, group, x, y, z, fx, fy, fz, tx, ty, tz, shown, willShow }
  var trans = { t: 1, dur: 0.9 };
  var mats = {};
  var people = null, peopleCap = 0, moverBase = 0, movers = [];
  var decalAtlas = null, labelAtlas = null, labelCells = {}, labelMesh = null, labelCap = 2600, labelN = 0;
  var lab = { pos: null, uv: null, dim: null };
  var lab2 = { pos: null, uv: null, dim: null }, labelMesh2 = null, label2Cap = 2600, labelN2 = 0;
  var lab0 = { pos: null, uv: null, dim: null }, labelMesh0 = null, label0Cap = 400, labelN0 = 0;      // labels the workflow lines pass in front of (floor titles in the all floors view)   // labels that floors and objects hide (document names)
  var ring = null, hoverRing = null, beacon = null, hint = null;
  var vp = new T.Matrix4(), tmpV = new T.Vector3(), tmpC = new T.Color();
  var size = { w: 1, h: 1, dpr: 1 };
  var sel = { id: null, hover: null, hintId: null, hintPos: null, hintT: 0 };
  var mode = 'stack', floorSel = 0;
  var shadowsOn = true;
  var fontsReady = false;

  /* ------------------------------------------------------------------ setup */
  R.init = function (cv) {
    canvas = cv;
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(35, 1, 0.5, 2400);
    hemi = new T.HemisphereLight(0xffffff, 0xcfd6dd, 0.78);
    scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 0.34);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
    scene.add(sun); scene.add(sun.target);

    mats.opaque = new T.MeshLambertMaterial({ vertexColors: true });
    mats.flat = new T.MeshLambertMaterial({ vertexColors: true });
    mats.glow = new T.MeshBasicMaterial({ vertexColors: true });
    mats.glass = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false });
    mats.people = new T.MeshLambertMaterial({ color: 0xffffff });
    mats.ground = new T.MeshLambertMaterial({ color: 0xffffff });
    mats.grid = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });

    ground = new T.Mesh(new T.PlaneGeometry(3000, 3000), mats.ground);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.34; ground.receiveShadow = true;
    scene.add(ground);
    var gp = [], G = 900, step = 10;
    for (var i = -G; i <= G; i += step) { gp.push(-G, 0, i, G, 0, i, i, 0, -G, i, 0, G); }
    var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
    gridLines = new T.LineSegments(gg, mats.grid); gridLines.position.y = -0.33;
    scene.add(gridLines);

    // selection ring, hover ring, beacon above the selected person, hint pulse
    function ringMesh(r0, r1, op) {
      var m = new T.Mesh(new T.RingGeometry(r0, r1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, depthTest: false, side: T.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = 20; m.visible = false; scene.add(m); return m;
    }
    ring = ringMesh(0.52, 0.66, 0.95);
    hoverRing = ringMesh(0.5, 0.56, 0.7);
    hint = ringMesh(0.8, 1.0, 0.9);
    beacon = new T.Mesh(new T.ConeGeometry(0.22, 0.5, 4), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, opacity: 0.95 }));
    beacon.rotation.x = Math.PI; beacon.renderOrder = 21; beacon.visible = false; scene.add(beacon);

    decalAtlas = new Atlas(2048, 2048);
    labelAtlas = new Atlas(2048, 4096);
    labelAtlas.tex.generateMipmaps = false; labelAtlas.tex.minFilter = T.LinearFilter;
    mats.decal = new T.MeshBasicMaterial({ map: decalAtlas.tex, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    buildLabelMesh();
    R.renderer = renderer; R.scene = scene; R.camera = camera;
    R.resize();
  };

  R.resize = function () {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, R.maxDpr || 2);
    if (w === size.w && h === size.h && dpr === size.dpr) return;
    size.w = w; size.h = h; size.dpr = dpr;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
  };
  R.size = function () { return size; };
  R.setQuality = function (maxDpr) { R.maxDpr = maxDpr; R.resize(); };

  /* ------------------------------------------------------------------ atlases */
  function Atlas(w, h) {
    this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h;
    this.g = this.c.getContext('2d');
    this.tex = new T.CanvasTexture(this.c);
    this.tex.anisotropy = 4; this.tex.premultiplyAlpha = true;
    this.reset();
  }
  Atlas.prototype.reset = function () { this.x = 0; this.y = 0; this.rowH = 0; this.g.clearRect(0, 0, this.c.width, this.c.height); this.tex.needsUpdate = true; };
  Atlas.prototype.alloc = function (w, h) {
    w = Math.ceil(w) + 4; h = Math.ceil(h) + 4;
    if (w > this.c.width) return null;
    if (this.x + w > this.c.width) { this.x = 0; this.y += this.rowH; this.rowH = 0; }
    if (this.y + h > this.c.height) return null;
    var r = { x: this.x + 2, y: this.y + 2, w: w - 4, h: h - 4 };
    this.x += w; this.rowH = Math.max(this.rowH, h);
    return r;
  };
  Atlas.prototype.uv = function (r) { var W = this.c.width, H = this.c.height; return [r.x / W, 1 - (r.y + r.h) / H, r.w / W, r.h / H]; };

  var FONT = {
    display: function (px) { return '800 ' + px + 'px "Big Shoulders Display", "Barlow Condensed", "Arial Narrow", sans-serif'; },
    mono: function (px) { return '500 ' + px + 'px "IBM Plex Mono", ui-monospace, Menlo, monospace'; },
    body: function (px, w) { return (w || 600) + ' ' + px + 'px "IBM Plex Sans", system-ui, -apple-system, sans-serif'; }
  };

  /* ------------------------------------------------------------------ labels (always face the camera, constant size on screen) */
  function buildLabelMesh() {
    var g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    lab.pos = new T.InstancedBufferAttribute(new Float32Array(labelCap * 3), 3); lab.pos.setUsage(T.DynamicDrawUsage);
    lab.uv = new T.InstancedBufferAttribute(new Float32Array(labelCap * 4), 4); lab.uv.setUsage(T.DynamicDrawUsage);
    lab.dim = new T.InstancedBufferAttribute(new Float32Array(labelCap * 4), 4); lab.dim.setUsage(T.DynamicDrawUsage);
    g.setAttribute('iPos', lab.pos); g.setAttribute('iUv', lab.uv); g.setAttribute('iDim', lab.dim);
    mats.label = new T.ShaderMaterial({
      uniforms: { map: { value: labelAtlas.tex }, uView: { value: new T.Vector2(1, 1) } },
      vertexShader: [
        'attribute vec3 iPos; attribute vec4 iUv; attribute vec4 iDim;',
        'uniform vec2 uView; varying vec2 vUv; varying float vA;',
        'void main() {',
        '  vec4 clip = projectionMatrix * viewMatrix * vec4(iPos, 1.0);',
        '  vec2 off = vec2(position.x * iDim.x, position.y * iDim.y + iDim.w);',
        '  clip.xy += off * 2.0 / uView * clip.w;',
        '  gl_Position = clip; vUv = iUv.xy + uv * iUv.zw; vA = iDim.z;',
        '}'].join('\n'),
      fragmentShader: [
        'uniform sampler2D map; varying vec2 vUv; varying float vA;',
        'void main() { vec4 c = texture2D(map, vUv) * vA; if (c.a < 0.02) discard; gl_FragColor = c; }'].join('\n'),
      transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
    labelMesh = new T.Mesh(g, mats.label);
    labelMesh.frustumCulled = false; labelMesh.renderOrder = 30;
    scene.add(labelMesh);
    // the same quads once more, drawn with the depth test on: for names that must not show through a floor
    var g2 = new T.InstancedBufferGeometry();
    g2.setAttribute('position', g.getAttribute('position')); g2.setAttribute('uv', g.getAttribute('uv')); g2.setIndex(g.getIndex());
    lab2.pos = new T.InstancedBufferAttribute(new Float32Array(label2Cap * 3), 3); lab2.pos.setUsage(T.DynamicDrawUsage);
    lab2.uv = new T.InstancedBufferAttribute(new Float32Array(label2Cap * 4), 4); lab2.uv.setUsage(T.DynamicDrawUsage);
    lab2.dim = new T.InstancedBufferAttribute(new Float32Array(label2Cap * 4), 4); lab2.dim.setUsage(T.DynamicDrawUsage);
    g2.setAttribute('iPos', lab2.pos); g2.setAttribute('iUv', lab2.uv); g2.setAttribute('iDim', lab2.dim);
    mats.label2 = mats.label.clone(); mats.label2.depthTest = true;
    mats.label2.uniforms.map = mats.label.uniforms.map;                // one atlas, whatever is put in it later
    labelMesh2 = new T.Mesh(g2, mats.label2); labelMesh2.frustumCulled = false; labelMesh2.renderOrder = 29;
    scene.add(labelMesh2);
    // and once more under the workflow lines (they are drawn at 10 to 12): no depth test, so the title itself is never cut by its floor
    var g0 = new T.InstancedBufferGeometry();
    g0.setAttribute('position', g.getAttribute('position')); g0.setAttribute('uv', g.getAttribute('uv')); g0.setIndex(g.getIndex());
    lab0.pos = new T.InstancedBufferAttribute(new Float32Array(label0Cap * 3), 3); lab0.pos.setUsage(T.DynamicDrawUsage);
    lab0.uv = new T.InstancedBufferAttribute(new Float32Array(label0Cap * 4), 4); lab0.uv.setUsage(T.DynamicDrawUsage);
    lab0.dim = new T.InstancedBufferAttribute(new Float32Array(label0Cap * 4), 4); lab0.dim.setUsage(T.DynamicDrawUsage);
    g0.setAttribute('iPos', lab0.pos); g0.setAttribute('iUv', lab0.uv); g0.setAttribute('iDim', lab0.dim);
    mats.label0 = mats.label.clone(); mats.label0.depthTest = false;
    mats.label0.uniforms.map = mats.label.uniforms.map;
    labelMesh0 = new T.Mesh(g0, mats.label0); labelMesh0.frustumCulled = false; labelMesh0.renderOrder = 9;
    scene.add(labelMesh0);
  }

  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* a label cell in the atlas. style: role (needs color), doc, step, floor, site, you, tag. Returns { uv, w, h } in css px, or null. */
  R.labelCell = function (text, style, color) {
    var key = style + '|' + text + '|' + (color || '');
    if (labelCells[key] !== undefined) return labelCells[key];
    var g = labelAtlas.g, dark = theme === 'dark', S = 2, w, h, r, tw;
    var ink = dark ? '#0A1622' : '#FFFFFF', pill = dark ? 'rgba(234,242,249,0.94)' : 'rgba(18,34,47,0.9)';
    var accent = dark ? '#FF5CB6' : '#C40F78', onAccent = dark ? '#22061A' : '#FFFFFF';
    text = String(text);
    if (style === 'step') {
      h = 22 * S; w = h; r = labelAtlas.alloc(w, h); if (!r) return (labelCells[key] = null);
      g.fillStyle = accent; g.beginPath(); g.arc(r.x + w / 2, r.y + h / 2, h / 2 - 1, 0, Math.PI * 2); g.fill();
      g.strokeStyle = onAccent; g.lineWidth = 2; g.stroke();
      g.fillStyle = onAccent; g.font = FONT.display(15 * S); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, r.x + w / 2, r.y + h / 2 + 1);
    } else if (style === 'floor' || style === 'site') {
      var parts = text.split('\n'), big = parts[0], small = parts[1] || '';
      g.font = FONT.display(17 * S); var bw = g.measureText(big).width;
      g.font = FONT.mono(9.5 * S); var sw = small ? g.measureText(small.toUpperCase()).width + 12 * S : 0;
      h = 24 * S; w = Math.ceil(bw + sw + 20 * S); r = labelAtlas.alloc(w, h); if (!r) return (labelCells[key] = null);
      g.fillStyle = dark ? 'rgba(16,36,58,0.92)' : 'rgba(255,255,255,0.94)'; rr(g, r.x, r.y, w, h, 5 * S); g.fill();
      g.strokeStyle = dark ? '#3E617F' : '#B9C6D2'; g.lineWidth = 2; rr(g, r.x + 1, r.y + 1, w - 2, h - 2, 5 * S); g.stroke();
      g.fillStyle = dark ? '#EAF2F9' : '#12222F'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = FONT.display(17 * S); g.fillText(big, r.x + 10 * S, r.y + h / 2 + 1);
      if (small) { g.fillStyle = dark ? '#A8BCCE' : '#44576A'; g.font = FONT.mono(9.5 * S); g.fillText(small.toUpperCase(), r.x + 10 * S + bw + 10 * S, r.y + h / 2 + 1); }
    } else {
      var isDoc = style === 'doc', isYou = style === 'you';
      g.font = FONT.body(11.5 * S, 600); tw = g.measureText(text).width;
      var lead = style === 'role' ? 15 * S : isDoc ? 15 * S : 0;
      h = 20 * S; w = Math.ceil(tw + lead + 16 * S); r = labelAtlas.alloc(w, h); if (!r) return (labelCells[key] = null);
      var own = isDoc && color ? color : null, ownInk = null;          // a document's tag in the colour of its line
      if (own) { var cn = parseInt(own.slice(1), 16), lum = (0.299 * (cn >> 16 & 255) + 0.587 * (cn >> 8 & 255) + 0.114 * (cn & 255)) / 255; ownInk = lum > 0.6 ? '#0A1622' : '#FFFFFF'; }
      g.fillStyle = own || (isDoc || isYou ? accent : pill); rr(g, r.x, r.y, w, h, h / 2); g.fill();
      if (style === 'role') {
        g.fillStyle = color || '#888'; rr(g, r.x + 6 * S, r.y + h / 2 - 5 * S, 10 * S, 10 * S, 2.5 * S); g.fill();
        if (color === OS.OUTSIDE.color) { g.strokeStyle = dark ? '#44576A' : '#74859A'; g.lineWidth = 1.5; g.stroke(); }
      }
      if (isDoc) {  // a little sheet of paper
        g.fillStyle = ownInk || onAccent; var px = r.x + 7 * S, py = r.y + h / 2 - 5.5 * S;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + 5.5 * S, py); g.lineTo(px + 8.5 * S, py + 3 * S); g.lineTo(px + 8.5 * S, py + 11 * S); g.lineTo(px, py + 11 * S); g.closePath(); g.fill();
      }
      g.fillStyle = ownInk || (isDoc || isYou ? onAccent : ink); g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = FONT.body(11.5 * S, 600); g.fillText(text, r.x + 8 * S + lead, r.y + h / 2 + 1);
    }
    labelAtlas.tex.needsUpdate = true;
    return (labelCells[key] = { uv: labelAtlas.uv(r), w: w / S, h: h / S });
  };

  /* queue one label for this frame. (x, y, z) is the anchor in the world; the label sits above it. */
  /* like R.label, but hidden by whatever stands in front of the spot it is anchored to */
  R.labelBehind = function (cell, x, y, z, scale, alpha, lift) {
    if (!cell || !lab2.pos || labelN2 >= label2Cap || alpha <= 0.02) return;
    var i = labelN2++;
    lab2.pos.array[i * 3] = x; lab2.pos.array[i * 3 + 1] = y; lab2.pos.array[i * 3 + 2] = z;
    lab2.uv.array[i * 4] = cell.uv[0]; lab2.uv.array[i * 4 + 1] = cell.uv[1]; lab2.uv.array[i * 4 + 2] = cell.uv[2]; lab2.uv.array[i * 4 + 3] = cell.uv[3];
    lab2.dim.array[i * 4] = cell.w * scale; lab2.dim.array[i * 4 + 1] = cell.h * scale; lab2.dim.array[i * 4 + 2] = alpha; lab2.dim.array[i * 4 + 3] = lift == null ? 5 : lift;
  };
  /* like R.label, but the workflow lines and their documents pass in front of it */
  R.labelUnder = function (cell, x, y, z, scale, alpha, lift) {
    if (!cell || !lab0.pos || labelN0 >= label0Cap || alpha <= 0.02) return;
    var i = labelN0++;
    lab0.pos.array[i * 3] = x; lab0.pos.array[i * 3 + 1] = y; lab0.pos.array[i * 3 + 2] = z;
    lab0.uv.array[i * 4] = cell.uv[0]; lab0.uv.array[i * 4 + 1] = cell.uv[1]; lab0.uv.array[i * 4 + 2] = cell.uv[2]; lab0.uv.array[i * 4 + 3] = cell.uv[3];
    lab0.dim.array[i * 4] = cell.w * scale; lab0.dim.array[i * 4 + 1] = cell.h * scale; lab0.dim.array[i * 4 + 2] = alpha; lab0.dim.array[i * 4 + 3] = lift == null ? 5 : lift;
  };
  R.label = function (cell, x, y, z, scale, alpha, lift) {
    if (!cell || labelN >= labelCap || alpha <= 0.02) return;
    var i = labelN++;
    lab.pos.array[i * 3] = x; lab.pos.array[i * 3 + 1] = y; lab.pos.array[i * 3 + 2] = z;
    lab.uv.array[i * 4] = cell.uv[0]; lab.uv.array[i * 4 + 1] = cell.uv[1]; lab.uv.array[i * 4 + 2] = cell.uv[2]; lab.uv.array[i * 4 + 3] = cell.uv[3];
    lab.dim.array[i * 4] = cell.w * scale; lab.dim.array[i * 4 + 1] = cell.h * scale; lab.dim.array[i * 4 + 2] = alpha; lab.dim.array[i * 4 + 3] = lift == null ? 5 : lift;
  };

  /* ------------------------------------------------------------------ world */
  function disposeTiles() {
    tiles.forEach(function (t) {
      scene.remove(t.group);
      t.group.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    });
    tiles = [];
  }

  function geo(b) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(b.position, 3));
    g.setAttribute('normal', new T.BufferAttribute(b.normal, 3));
    g.setAttribute('color', new T.BufferAttribute(b.color, 3));
    g.setIndex(new T.BufferAttribute(b.index, 1));
    g.computeBoundingSphere();
    return g;
  }

  function bakeTile(t) {
    var plan = t.plan, flat = new OS.Batch(), objs = new OS.Batch();
    plan.batch.items.forEach(function (it) { (it[1] + it[4] / 2 <= 0.07 ? flat : objs).items.push(it); });
    var old = []; t.group.children.forEach(function (c) { if (c.userData.baked) old.push(c); });
    old.forEach(function (c) { t.group.remove(c); c.geometry.dispose(); });
    function add(b, mat, cast, recv, order) {
      if (!b.count) return null;
      var m = new T.Mesh(geo(b), mat); m.castShadow = cast; m.receiveShadow = recv; m.userData.baked = true; if (order) m.renderOrder = order;
      t.group.add(m);
      return m;
    }
    var f = flat.bake(pal), o = objs.bake(pal);
    t.flat = add(f.opaque, mats.flat, mode === 'stack', true); add(f.glow, mats.glow, false, false);
    add(o.opaque, mats.opaque, true, true); add(o.glow, mats.glow, false, false);
    add(o.glass, mats.glass, false, false, 5); add(f.glass, mats.glass, false, false, 5);
  }

  /* ------------------------------------------------------------------ staircases that reach the next floor
     A floor's own geometry has the first flight (west half, rising north to a landing 1.89 m up) and, sunk under its slab,
     the last flight of the staircase that comes from below (east half, arriving at its front edge). With the floors spread
     apart, the two flights in between are built here, so that a staircase is whole from slab to slab. R.stairPath is the
     line a walker takes along it: flight, landing, flight, landing, as far as the next floor. */
  var ST_RUN = 2.7, ST_RISE = 1.89, ST_XW = 1.45, ST_XE = 3.55;
  function stairDims(plan) {
    var up = plan && plan.stairUp; if (!up) return null;
    var sz = up.z0, zl1 = sz - ST_RUN, zl0 = Math.min(zl1 - 0.9, -plan.D / 2 + 0.65);     // the landing reaches the north wall
    return { sz: sz, zl0: zl0, zl1: zl1, zl: (zl0 + zl1) / 2 };
  }
  function buildStairLinks() {
    tiles.forEach(function (t) {
      if (t.link) { t.group.remove(t.link); t.link.geometry.dispose(); t.link = null; }
      var plan = t.plan, d = plan.type === 'floor' && L.floors[plan.index + 1] ? stairDims(plan) : null; if (!d) return;
      var H = L.floorH * EXPLODE, g = (H - 2 * ST_RISE) / 2; if (g < 0.4) return;
      var n = Math.max(6, Math.round(g / 0.21)), tr = ST_RUN / n, rs = g / n, b = new OS.Batch(), i, y;
      for (i = 0; i < n; i++) {
        y = ST_RISE + (i + 1) * rs;                                  // second flight: east half, rising to the south
        b.box(ST_XE, y - rs, d.zl1 + (i + 0.5) * tr, 1.9, rs * 2, tr, 'stair');
        y = ST_RISE + g + (i + 1) * rs;                              // third flight: west half, rising to the north
        b.box(ST_XW - 0.03, y - rs, d.sz - (i + 0.5) * tr, 1.9, rs * 2, tr, 'stair');
      }
      b.box(2.5, ST_RISE + g - 0.07, d.sz + 0.65, 4.1, 0.14, 1.3, 'stair');                       // landing half way, over the way in
      b.box(2.5, H - ST_RISE - 0.07, (d.zl0 + d.zl1) / 2, 4.1, 0.14, d.zl1 - d.zl0, 'stair');   // landing under the floor above
      // a rail on the open side of each flight and round the landings, and four posts that carry the lot
      for (i = 0; i < 4; i++) b.box(i % 2 ? 4.62 : 0.38, H / 2, i < 2 ? d.zl0 + 0.06 : d.sz + 1.24, 0.12, H, 0.12, 'wallTop');
      b.box(2.5, ST_RISE + g + 0.5, d.sz + 1.27, 4.1, 0.06, 0.06, 'wallTop'); b.box(2.5, H - ST_RISE + 0.5, d.zl0 + 0.05, 4.1, 0.06, 0.06, 'wallTop');
      b.box(2.5, ST_RISE + 0.5, d.zl0 + 0.05, 4.1, 0.06, 0.06, 'wallTop');
      var bk = b.bake(pal), m = new T.Mesh(geo(bk.opaque), mats.opaque);
      m.castShadow = true; m.receiveShadow = true; m.visible = false;
      t.group.add(m); t.link = m;
    });
    showStairLinks();
  }
  /* ------------------------------------------------------------------ outer walls
     The building is normally shown cut open. With R.walls on, every floor gets its curtain wall: glass between slim posts,
     a solid band at the foot and one under the slab above. The top floor gets a roof in the all floors view, so that from
     outside the building reads as an ordinary tower. Extra meshes on each floor's group; nothing of the floor itself changes. */
  function buildFacades() {
    if (!mats.facade) mats.facade = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide });
    var topIdx = L.floors.length - 1;
    tiles.forEach(function (t) {
      ['wallA', 'wallG', 'roof'].forEach(function (k) { if (t[k]) { t.group.remove(t[k]); t[k].geometry.dispose(); t[k] = null; } });
      var p = t.plan; if (p.type !== 'floor') return;
      var W = p.W, D = p.D, H = L.floorH - 0.3, foot = 0.42, head = 0.62, hx = W / 2, hz = D / 2, b = new OS.Batch(), g = new OS.Batch(), i, x, z;
      [-hz, hz].forEach(function (zz) { b.box(0, (foot - 0.3) / 2, zz, W + 0.22, foot + 0.3, 0.2, 'wallTop'); b.box(0, H - head / 2, zz, W + 0.22, head, 0.2, 'core'); });
      [-hx, hx].forEach(function (xx) { b.box(xx, (foot - 0.3) / 2, 0, 0.2, foot + 0.3, D + 0.22, 'wallTop'); b.box(xx, H - head / 2, 0, 0.2, head, D + 0.22, 'core'); });
      var nx = Math.max(2, Math.round(W / 2.4)), nz = Math.max(2, Math.round(D / 2.4));
      for (i = 0; i <= nx; i++) { x = -hx + i * W / nx; b.box(x, H / 2, -hz, 0.1, H, 0.16, 'wallTop'); b.box(x, H / 2, hz, 0.1, H, 0.16, 'wallTop'); }
      for (i = 1; i < nz; i++) { z = -hz + i * D / nz; b.box(-hx, H / 2, z, 0.16, H, 0.1, 'wallTop'); b.box(hx, H / 2, z, 0.16, H, 0.1, 'wallTop'); }
      var gh = H - foot - head, gy = foot + gh / 2;
      g.box(0, gy, -hz, W, gh, 0.05, 'glassWall'); g.box(0, gy, hz, W, gh, 0.05, 'glassWall'); g.box(-hx, gy, 0, 0.05, gh, D, 'glassWall'); g.box(hx, gy, 0, 0.05, gh, D, 'glassWall');
      var bb = b.bake(pal), gb = g.bake(pal);
      t.wallA = new T.Mesh(geo(bb.opaque), mats.opaque); t.wallA.castShadow = true; t.wallA.receiveShadow = true;
      t.wallG = new T.Mesh(geo(gb.opaque), mats.facade); t.wallG.renderOrder = 6;
      t.group.add(t.wallA); t.group.add(t.wallG);
      if (p.index === topIdx) {                                     // the roof: a slab, a parapet, a plant room and a mast
        var r = new OS.Batch(), ry = H + 0.15;
        r.box(0, ry, 0, W + 0.5, 0.3, D + 0.5, 'core');
        [-hz, hz].forEach(function (zz) { r.box(0, ry + 0.45, zz, W + 0.5, 0.6, 0.22, 'wallTop'); });
        [-hx, hx].forEach(function (xx) { r.box(xx, ry + 0.45, 0, 0.22, 0.6, D + 0.5, 'wallTop'); });
        r.box(-W * 0.18, ry + 1.25, -D * 0.12, Math.min(9, W * 0.24), 2.2, Math.min(7, D * 0.3), 'core');
        r.box(W * 0.2, ry + 0.75, D * 0.18, 3.2, 1.2, 2.4, 'metal'); r.box(W * 0.2 + 4, ry + 0.75, D * 0.18, 3.2, 1.2, 2.4, 'metal');
        r.box(W * 0.3, ry + 3.6, -D * 0.28, 0.14, 7, 0.14, 'dark');
        t.roof = new T.Mesh(geo(r.bake(pal).opaque), mats.opaque); t.roof.castShadow = true; t.roof.receiveShadow = true;
        t.group.add(t.roof);
      }
    });
    showFacades();
  }
  function showFacades() {
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i]; if (!t.wallA) continue;
      t.wallA.visible = t.wallG.visible = !!R.walls;
      if (t.roof) t.roof.visible = !!R.walls && mode === 'stack';   // only from outside: with the roof on nobody could look into the top floor
    }
  }
  R.setWalls = function (on) { R.walls = !!on; showFacades(); showStairLinks(); };

  /* they belong to the views that spread the floors: gone while the floors move, and where a floor is lifted off to look in */
  function showStairLinks() {
    var on = stacked() && trans.t >= 1 && !R.walls;                 // closed up behind walls, the two flights of each floor meet as they are
    for (var i = 0; i < tiles.length; i++) { var t = tiles[i]; if (t.link) t.link.visible = on && !(mode === 'stack' && R.peel && t.plan.index === floorSel); }
  }
  /* The way up from floor i to the floor above it, as points { x, z, y, st } in the lower floor's own coordinates, y counted
     from its slab. st on a point: the number of treads of the flight that ends there. From point sw on, the walker is on
     the upper floor's own flight. H: how far apart the two slabs are on screen right now (with one floor shown, two flights). */
  R.stairPath = function (i) {
    var lo = L && L.floors[i], hi = L && L.floors[i + 1], d = stairDims(lo); if (!d || !hi) return null;
    var tl = tiles[lo.tile], th = tiles[hi.tile], both = stacked() && !!tl && !!th && tl.shown && th.shown;
    var Ht = both ? th.y - tl.y : 0, mid = Ht > 2 * ST_RISE + 0.8;            // spread far enough apart for the two flights in between
    var H = mid || (both && Ht > 2 * ST_RISE - 0.2) ? Ht : 2 * ST_RISE, g = mid ? (H - 2 * ST_RISE) / 2 : 0, n = Math.max(6, Math.round(g / 0.21)), P = [];
    var up = mid ? 0 : H - 2 * ST_RISE;                                        // floors closed up: the landing makes up the little that the two flights fall short
    function add(x, z, y, st) { P.push({ x: x, z: z, y: y, st: st || 0 }); }
    add(ST_XW, d.sz + 0.5, 0); add(ST_XW, d.sz, 0);
    add(ST_XW, d.zl1, ST_RISE, 9); add(ST_XW, d.zl, ST_RISE); add(ST_XE, d.zl, ST_RISE + up); add(ST_XE, d.zl1, ST_RISE + up);
    if (mid) {
      add(ST_XE, d.sz, ST_RISE + g, n); add(ST_XE, d.sz + 0.65, ST_RISE + g); add(ST_XW, d.sz + 0.65, ST_RISE + g); add(ST_XW, d.sz, ST_RISE + g);
      add(ST_XW, d.zl1, H - ST_RISE, n); add(ST_XW, d.zl, H - ST_RISE); add(ST_XE, d.zl, H - ST_RISE); add(ST_XE, d.zl1, H - ST_RISE);
    }
    var sw = P.length - 1;
    add(ST_XE, d.sz, H, 9); add(ST_XE, d.sz + 0.7, H);
    return { pts: P, sw: sw, H: H, spread: both, from: i, to: i + 1, lower: lo.tile, upper: hi.tile };
  };

  /* ------------------------------------------------------------------ outer walls
     The building is normally shown cut open. With R.walls on, every floor gets its curtain wall: glass between slim posts,
     a solid band at the foot and one under the slab above. The top floor gets a roof in the all floors view, so that from
     outside the building reads as an ordinary tower. Extra meshes on each floor's group; nothing of the floor itself changes. */
  function buildFacades() {
    if (!mats.facade) mats.facade = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide });
    var topIdx = L.floors.length - 1;
    tiles.forEach(function (t) {
      ['wallA', 'wallG', 'roof'].forEach(function (k) { if (t[k]) { t.group.remove(t[k]); t[k].geometry.dispose(); t[k] = null; } });
      var p = t.plan; if (p.type !== 'floor') return;
      var W = p.W, D = p.D, H = L.floorH - 0.3, foot = 0.42, head = 0.62, hx = W / 2, hz = D / 2, b = new OS.Batch(), g = new OS.Batch(), i, x, z;
      [-hz, hz].forEach(function (zz) { b.box(0, (foot - 0.3) / 2, zz, W + 0.22, foot + 0.3, 0.2, 'wallTop'); b.box(0, H - head / 2, zz, W + 0.22, head, 0.2, 'core'); });
      [-hx, hx].forEach(function (xx) { b.box(xx, (foot - 0.3) / 2, 0, 0.2, foot + 0.3, D + 0.22, 'wallTop'); b.box(xx, H - head / 2, 0, 0.2, head, D + 0.22, 'core'); });
      var nx = Math.max(2, Math.round(W / 2.4)), nz = Math.max(2, Math.round(D / 2.4));
      for (i = 0; i <= nx; i++) { x = -hx + i * W / nx; b.box(x, H / 2, -hz, 0.1, H, 0.16, 'wallTop'); b.box(x, H / 2, hz, 0.1, H, 0.16, 'wallTop'); }
      for (i = 1; i < nz; i++) { z = -hz + i * D / nz; b.box(-hx, H / 2, z, 0.16, H, 0.1, 'wallTop'); b.box(hx, H / 2, z, 0.16, H, 0.1, 'wallTop'); }
      var gh = H - foot - head, gy = foot + gh / 2;
      g.box(0, gy, -hz, W, gh, 0.05, 'glassWall'); g.box(0, gy, hz, W, gh, 0.05, 'glassWall'); g.box(-hx, gy, 0, 0.05, gh, D, 'glassWall'); g.box(hx, gy, 0, 0.05, gh, D, 'glassWall');
      var bb = b.bake(pal), gb = g.bake(pal);
      t.wallA = new T.Mesh(geo(bb.opaque), mats.opaque); t.wallA.castShadow = true; t.wallA.receiveShadow = true;
      t.wallG = new T.Mesh(geo(gb.opaque), mats.facade); t.wallG.renderOrder = 6;
      t.group.add(t.wallA); t.group.add(t.wallG);
      if (p.index === topIdx) {                                     // the roof: a slab, a parapet, a plant room and a mast
        var r = new OS.Batch(), ry = H + 0.15;
        r.box(0, ry, 0, W + 0.5, 0.3, D + 0.5, 'core');
        [-hz, hz].forEach(function (zz) { r.box(0, ry + 0.45, zz, W + 0.5, 0.6, 0.22, 'wallTop'); });
        [-hx, hx].forEach(function (xx) { r.box(xx, ry + 0.45, 0, 0.22, 0.6, D + 0.5, 'wallTop'); });
        r.box(-W * 0.18, ry + 1.25, -D * 0.12, Math.min(9, W * 0.24), 2.2, Math.min(7, D * 0.3), 'core');
        r.box(W * 0.2, ry + 0.75, D * 0.18, 3.2, 1.2, 2.4, 'metal'); r.box(W * 0.2 + 4, ry + 0.75, D * 0.18, 3.2, 1.2, 2.4, 'metal');
        r.box(W * 0.3, ry + 3.6, -D * 0.28, 0.14, 7, 0.14, 'dark');
        t.roof = new T.Mesh(geo(r.bake(pal).opaque), mats.opaque); t.roof.castShadow = true; t.roof.receiveShadow = true;
        t.group.add(t.roof);
      }
    });
    showFacades();
  }
  function showFacades() {
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i]; if (!t.wallA) continue;
      t.wallA.visible = t.wallG.visible = !!R.walls;
      if (t.roof) t.roof.visible = !!R.walls && mode === 'stack';   // only from outside: with the roof on nobody could look into the top floor
    }
  }
  R.setWalls = function (on) { R.walls = !!on; showFacades(); showStairLinks(); };

  /* they belong to the views that spread the floors: gone while the floors move, and where a floor is lifted off to look in */
  function showStairLinks() {
    var on = stacked() && trans.t >= 1 && !R.walls;                 // closed up behind walls, the two flights of each floor meet as they are
    for (var i = 0; i < tiles.length; i++) { var t = tiles[i]; if (t.link) t.link.visible = on && !(mode === 'stack' && R.peel && t.plan.index === floorSel); }
  }
  /* The way up from floor i to the floor above it, as points { x, z, y, st } in the lower floor's own coordinates, y counted
     from its slab. st on a point: the number of treads of the flight that ends there. From point sw on, the walker is on
     the upper floor's own flight. H: how far apart the two slabs are on screen right now (with one floor shown, two flights). */
  R.stairPath = function (i) {
    var lo = L && L.floors[i], hi = L && L.floors[i + 1], d = stairDims(lo); if (!d || !hi) return null;
    var tl = tiles[lo.tile], th = tiles[hi.tile], spread = stacked() && !!tl && !!th && tl.shown && th.shown && th.y - tl.y > 2 * ST_RISE + 0.8;
    var H = spread ? th.y - tl.y : 2 * ST_RISE, g = (H - 2 * ST_RISE) / 2, n = Math.max(6, Math.round(g / 0.21)), P = [];
    function add(x, z, y, st) { P.push({ x: x, z: z, y: y, st: st || 0 }); }
    add(ST_XW, d.sz + 0.5, 0); add(ST_XW, d.sz, 0);
    add(ST_XW, d.zl1, ST_RISE, 9); add(ST_XW, d.zl, ST_RISE); add(ST_XE, d.zl, ST_RISE); add(ST_XE, d.zl1, ST_RISE);
    if (spread) {
      add(ST_XE, d.sz, ST_RISE + g, n); add(ST_XE, d.sz + 0.65, ST_RISE + g); add(ST_XW, d.sz + 0.65, ST_RISE + g); add(ST_XW, d.sz, ST_RISE + g);
      add(ST_XW, d.zl1, H - ST_RISE, n); add(ST_XW, d.zl, H - ST_RISE); add(ST_XE, d.zl, H - ST_RISE); add(ST_XE, d.zl1, H - ST_RISE);
    }
    var sw = P.length - 1;
    add(ST_XE, d.sz, H, 9); add(ST_XE, d.sz + 0.7, H);
    return { pts: P, sw: sw, H: H, spread: spread, from: i, to: i + 1, lower: lo.tile, upper: hi.tile };
  };

  /* floor lettering: room names, department names, the big floor number */
  function buildDecals() {
    decalAtlas.reset();
    var g = decalAtlas.g, jobs = [];
    tiles.forEach(function (t) {
      var old = t.group.children.filter(function (c) { return c.userData.decal; });
      old.forEach(function (c) { t.group.remove(c); c.geometry.dispose(); });
      (t.plan.texts || []).forEach(function (tx) { jobs.push({ t: t, tx: tx }); });
    });
    // biggest first so the wide department names get full rows
    jobs.sort(function (a, b) { return b.tx.s - a.tx.s; });
    var per = new Map();
    for (var pass = 0, scale = 1; pass < 5; pass++) {
      decalAtlas.reset(); per = new Map(); var ok = true;
      for (var i = 0; i < jobs.length && ok; i++) {
        var tx = jobs[i].tx, fam = tx.f === 'display' ? FONT.display : FONT.mono;
        var ppm = Math.min(150, Math.max(40, 46 / Math.max(0.2, tx.s) + 60)) * scale;   // pixels per meter
        var hpx = Math.max(12, Math.round(tx.s * ppm * 1.24));
        g.font = fam(Math.round(hpx / 1.24));
        var wpx = Math.ceil(g.measureText(tx.t).width) + 4;
        if (wpx > 2000) { g.font = fam(Math.round(hpx / 1.24 * 2000 / wpx)); hpx = Math.round(hpx * 2000 / wpx); wpx = 2000; }
        var r = decalAtlas.alloc(wpx, hpx); if (!r) { ok = false; break; }
        var col = tx.c === 'supergraphic' ? pal.supergraphic : pal.line;
        g.globalAlpha = tx.alpha; g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        g.font = fam(Math.round(hpx / 1.24));
        g.fillText(tx.t, r.x + 2, r.y + hpx * 0.8);
        g.globalAlpha = 1;
        var wm = tx.s * 1.24 * wpx / hpx, hm = tx.s * 1.24;
        if (tx.maxW && wm > tx.maxW) { hm *= tx.maxW / wm; wm = tx.maxW; }
        var x0 = tx.a === 'center' ? tx.x - wm / 2 : tx.a === 'right' ? tx.x - wm : tx.x, z1 = tx.z + hm * 0.2, z0 = z1 - hm;
        var list = per.get(jobs[i].t); if (!list) { list = []; per.set(jobs[i].t, list); }
        list.push({ x0: x0, x1: x0 + wm, z0: z0, z1: z1, uv: decalAtlas.uv(r) });
      }
      R._decalScale = ok ? scale : 0;      // read by R.debug: below 1 the floor lettering had to shrink to fit its texture
      if (ok) break;
      // the lettering of a big building does not fit: first a taller texture, then smaller letters
      if (decalAtlas.c.height < 4096) { decalAtlas.tex.dispose(); decalAtlas = new Atlas(2048, 4096); mats.decal.map = decalAtlas.tex; mats.decal.needsUpdate = true; g = decalAtlas.g; }
      else scale *= 0.72;
    }
    per.forEach(function (list, t) {
      var P = new Float32Array(list.length * 12), U = new Float32Array(list.length * 8), U2 = new Float32Array(list.length * 8), I = new Uint16Array(list.length * 6);
      list.forEach(function (q, k) {
        var y = 0.03, u0 = q.uv[0], v0 = q.uv[1], u1 = q.uv[0] + q.uv[2], v1 = q.uv[1] + q.uv[3];
        P.set([q.x0, y, q.z1, q.x1, y, q.z1, q.x1, y, q.z0, q.x0, y, q.z0], k * 12);
        U.set([u0, v0, u1, v0, u1, v1, u0, v1], k * 8);
        U2.set([u1, v1, u0, v1, u0, v0, u1, v0], k * 8);
        I.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6);
      });
      [U, U2].forEach(function (uv, n) {
        var bg = new T.BufferGeometry();
        bg.setAttribute('position', new T.BufferAttribute(P, 3)); bg.setAttribute('uv', new T.BufferAttribute(uv, 2)); bg.setIndex(new T.BufferAttribute(I, 1));
        var m = new T.Mesh(bg, mats.decal); m.userData.decal = true; m.userData.flip = n === 1; m.renderOrder = 2; m.visible = n === 0; t.group.add(m);
        if (n) t.decalFlip = m; else t.decal = m;
      });
    });
    decalAtlas.tex.needsUpdate = true;
  }

  function applyTheme() {
    pal = OS.palette(theme, world ? world.org.id : null);
    scene.fog = new T.Fog(pal.sky, 260, 1500);
    mats.ground.color.set(pal.ground); mats.grid.color.set(pal.groundLine);
    hemi.color.set(theme === 'dark' ? '#DDEBFA' : '#FFFFFF'); hemi.groundColor.set(theme === 'dark' ? '#4F6C86' : '#BFCAD4');
    hemi.intensity = theme === 'dark' ? 0.74 : 0.7; sun.intensity = theme === 'dark' ? 0.46 : 0.46;
    sun.color.set(theme === 'dark' ? '#CFE2FF' : '#FFF4E0');
    skyTexture();
    var line = new T.Color(pal.line);
    ring.material.color.copy(line); hoverRing.material.color.copy(line); beacon.material.color.copy(line);
    hint.material.color.set(theme === 'dark' ? '#FF5CB6' : '#C40F78');
  }

  R.setTheme = function (th) {
    theme = th === 'dark' ? 'dark' : 'light';
    applyTheme();
    if (!world) return;
    tiles.forEach(bakeTile); buildStairLinks(); buildFacades();
    buildDecals(); R._flip = null;
    labelAtlas.reset(); labelCells = {};
    prepLabels();
    colorPeople();
    buildEnvironment(); buildPools();
  };
  R.theme = function () { return theme; };

  /* build everything for a new world. Call OS.Sim.init first. */
  R.setWorld = function (w, layout, m, fsel) {
    world = w; L = layout;
    if (m) mode = m;
    if (fsel != null) floorSel = fsel;
    disposeTiles();
    applyTheme();
    L.tiles.forEach(function (plan) {
      var group = new T.Group();
      scene.add(group);
      var t = { plan: plan, group: group, x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0, shown: true, willShow: true };
      tiles.push(t);
      bakeTile(t);
    });
    buildStairLinks(); buildFacades();
    buildDecals(); R._flip = null;
    labelAtlas.reset(); labelCells = {};
    prepLabels();
    buildPeople();
    buildEnvironment(); buildPools();
    R.arrange(mode, floorSel, true);
  };

  /* ------------------------------------------------------------------ sky, surroundings, light pools */
  var skyTex = null, env = null, poolTex = null, clouds = null;
  function skyTexture() {
    var c = document.createElement('canvas'); c.width = 4; c.height = 256;
    var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, pal.skyTop); gr.addColorStop(0.62, pal.sky); gr.addColorStop(1, pal.sky);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    if (skyTex) skyTex.dispose();
    skyTex = new T.CanvasTexture(c);
    scene.background = skyTex;
  }
  /* streets, trees, lamps and a far skyline around the building, so that walking out or flying off shows a place */
  function buildEnvironment() {
    if (env) { scene.remove(env); env.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); env = null; }
    if (!L) return;
    var b = new OS.Batch(), rng = OS.rng(OS.hash('env:' + world.org.id + ':' + world.sizeIdx)), hw = L.W / 2 + 5.5, hd = L.D / 2 + 5.5, i;
    var roadY = -0.315, RW = 5;
    function road(x0, z0, x1, z1) {
      var horiz = Math.abs(z1 - z0) < 0.01, len = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
      b.box((x0 + x1) / 2, roadY, (z0 + z1) / 2, horiz ? len + RW : RW, 0.05, horiz ? RW : len + RW, 'asphalt');
      for (var q = 2; q < len - 1; q += 5) b.box(horiz ? Math.min(x0, x1) + q : x0, roadY + 0.03, horiz ? z0 : Math.min(z0, z1) + q, horiz ? 2 : 0.14, 0.012, horiz ? 0.14 : 2, 'white');
    }
    road(-hw, -hd, hw, -hd); road(-hw, hd, hw, hd); road(-hw, -hd, -hw, hd); road(hw, -hd, hw, hd);
    var blocked = [[-hw - RW, -hd - RW, hw + RW, hd + RW]];
    L.sites.forEach(function (s) {
      var x = s.stack.x, z = s.stack.z;
      blocked.push([x - 9.5, z - 7.5, x + 9.5, z + 7.5]);
      // a spur from the ring road to the plot
      if (Math.abs(z) > hd) { var zz = z > 0 ? hd : -hd, cx = OS.clamp(x, -hw, hw); road(cx, zz, cx, z > 0 ? z - 6 : z + 6); if (Math.abs(x) > hw) road(cx, z > 0 ? z - 6 - RW / 2 : z + 6 + RW / 2, x, z > 0 ? z - 6 - RW / 2 : z + 6 + RW / 2); blocked.push([Math.min(cx, x) - RW, Math.min(zz, z) - RW, Math.max(cx, x) + RW, Math.max(zz, z) + RW]); }
      else { var xx = x > 0 ? hw : -hw; road(xx, z, x > 0 ? x - 8 : x + 8, z); blocked.push([Math.min(xx, x) - RW, z - RW, Math.max(xx, x) + RW, z + RW]); }
    });
    function free(x, z, r) { for (var k = 0; k < blocked.length; k++) { var q = blocked[k]; if (x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r) return false; } return true; }
    // trees
    var span = Math.max(hw, hd) + 62, placed = 0;
    for (i = 0; i < 900 && placed < 90; i++) {
      var tx = rng.range(-span, span), tz = rng.range(-span, span);
      if (!free(tx, tz, 2.2)) continue;
      var sc = rng.range(0.8, 1.5), col = rng.chance(0.5) ? 'tree' : 'tree2';
      b.box(tx, -0.34 + 0.8 * sc, tz, 0.32 * sc, 1.6 * sc, 0.32 * sc, 'woodDark');
      b.box(tx, -0.34 + 2.3 * sc, tz, 2.0 * sc, 1.7 * sc, 2.0 * sc, col, rng.range(0, 1.5));
      b.box(tx, -0.34 + 3.5 * sc, tz, 1.2 * sc, 1.1 * sc, 1.2 * sc, col, rng.range(0, 1.5));
      blocked.push([tx - 1.4, tz - 1.4, tx + 1.4, tz + 1.4]); placed++;
    }
    // lamps along the ring road
    for (i = -1; i <= 1; i += 2) {
      for (var lx = -hw + 4; lx < hw; lx += 14) { lamp(lx, i * (hd + RW / 2 + 0.6)); }
      for (var lz = -hd + 8; lz < hd - 4; lz += 14) { lamp(i * (hw + RW / 2 + 0.6), lz); }
    }
    function lamp(x, z) { b.box(x, 1.7, z, 0.14, 4.1, 0.14, 'dark'); b.box(x, 3.8, z, 0.6, 0.12, 0.3, 'dark'); b.box(x, 3.72, z, 0.46, 0.06, 0.22, 'lamp', 0, 'e'); }
    // far skyline
    for (i = 0; i < 84; i++) {
      var ang = i / 84 * Math.PI * 2 + rng.range(-0.02, 0.02), rad = rng.range(430, 640), hh = rng.range(18, 110) * (rng.chance(0.15) ? 1.6 : 1), ww = rng.range(22, 52);
      b.box(Math.cos(ang) * rad, hh / 2 - 0.4, Math.sin(ang) * rad, ww, hh, rng.range(22, 46), 'skyline', ang);
    }
    // a few slow clouds, for anyone who flies up there. They stay above the roof of the spread-out building
    var cb = new OS.Batch(), roofY = (L.floors.length - 1) * L.floorH * EXPLODE, cloudLift = roofY > 80 ? roofY - 60 : 0;
    for (i = 0; i < 16; i++) {
      var cx0 = rng.range(-420, 420), cz0 = rng.range(-420, 420), cy0 = rng.range(70, 125) + cloudLift, n = rng.int(3, 5);
      for (var q = 0; q < n; q++) cb.box(cx0 + rng.range(-9, 9), cy0 + rng.range(-2, 2), cz0 + rng.range(-6, 6), rng.range(9, 20), rng.range(3, 5.5), rng.range(8, 15), 'cloud');
    }
    var cbaked = cb.bake(pal);
    var baked = b.bake(pal);
    env = new T.Group();
    clouds = new T.Mesh(geo(cbaked.opaque), mats.cloud || (mats.cloud = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.9, fog: true })));
    clouds.castShadow = false; clouds.receiveShadow = false; env.add(clouds);
    var m = new T.Mesh(geo(baked.opaque), mats.flat); m.receiveShadow = true; m.castShadow = false; env.add(m);
    if (baked.glow.count) env.add(new T.Mesh(geo(baked.glow), mats.glow));
    scene.add(env);
    env.visible = !flatLay(mode);
  }
  /* soft pools of light on the floors at night */
  function buildPools() {
    tiles.forEach(function (t) {
      var old = t.group.children.filter(function (c) { return c.userData.pools; });
      old.forEach(function (c) { t.group.remove(c); c.geometry.dispose(); });
      if (theme !== 'dark' || t.plan.type !== 'floor') return;
      if (!poolTex) {
        var c = document.createElement('canvas'); c.width = c.height = 128;
        var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        poolTex = new T.CanvasTexture(c);
        mats.pool = new T.MeshBasicMaterial({ map: poolTex, color: 0xBFE0FF, transparent: true, opacity: 0.12, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      }
      var W = t.plan.W, D = t.plan.D, P = [], U = [], I = [], n = 0, step = 9, r = 6.4;
      for (var x = -W / 2 + step / 2 + 1; x < W / 2 - 2; x += step) for (var z = -D / 2 + step / 2 + 1; z < D / 2 - 2; z += step) {
        P.push(x - r, 0.045, z + r, x + r, 0.045, z + r, x + r, 0.045, z - r, x - r, 0.045, z - r);
        U.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4;
      }
      var bg = new T.BufferGeometry();
      bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); bg.setIndex(I);
      var m = new T.Mesh(bg, mats.pool); m.userData.pools = true; m.renderOrder = 3; t.group.add(m);
    });
  }

  function prepLabels() {
    if (!world) return;
    world.people.forEach(function (p) {
      p._cell = R.labelCell(shortTitle(p.title), 'role', p.outside ? OS.OUTSIDE.color : OS.LEVELS[p.levelIdx].color);
      if (p.isYou) p._youCell = R.labelCell(p.youNote || 'Your future seat', 'you');
    });
    tiles.forEach(function (t) {
      var p = t.plan;
      if (p.type === 'floor') t.cell = R.labelCell((p.index === 0 ? 'G' : 'F' + p.label) + '\n' + clip(p.name, 44), 'floor');
      else { var sh = world.stakeholderById[p.shId]; t.cell = R.labelCell(clip(p.name, 30) + '\n' + (OS.SH_KINDS[sh.kind] || ''), 'site'); t.cellShort = R.labelCell(clip(p.name, 30), 'site'); }
    });
    for (var i = 1; i <= 9; i++) R.labelCell(String(i), 'step');
    R.youCell = R.labelCell('You', 'you');
  }
  function clip(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function shortTitle(s) { return clip(s, 30); }

  /* ------------------------------------------------------------------ see-through building
     When one workflow is being followed, everything turns pale glass so that its path can be seen through floors and
     walls; only the people who take part, and the desks and chairs they sit at, stay solid. R.setXray(ids) with the
     ids of those people turns it on, R.setXray(null) off. Solids are extra meshes on top of the pale originals. */
  var xray = { ids: null, key: '', solid: null, meshes: [], colored: false };
  R.setXray = function (ids) {
    var key = ids && ids.length ? ids.slice().sort(function (a, b) { return a - b; }).join(',') : '';
    if (key === xray.key) return;
    xray.key = key; xray.ids = key ? ids.slice() : null; xray.set = null;
    if (xray.ids) { xray.set = {}; xray.ids.forEach(function (id) { xray.set[id] = 1; }); }
    applyXray();
  };
  R.xray = function () { return xray.ids ? xray.ids.slice() : null; };
  function clearXraySolids() {
    xray.meshes.forEach(function (m) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); }); xray.meshes = [];
    if (xray.solid) { scene.remove(xray.solid); xray.solid.dispose(); xray.solid = null; }
    xray.colored = false;
  }
  function applyXray() {
    var on = !!xray.ids;
    [mats.opaque, mats.flat].forEach(function (m) { m.transparent = on; m.opacity = on ? 0.13 : 1; m.depthWrite = !on; m.needsUpdate = true; });
    mats.people.transparent = on; mats.people.opacity = on ? 0.16 : 1; mats.people.depthWrite = !on; mats.people.needsUpdate = true;
    mats.glass.opacity = on ? 0.08 : 0.34;
    if (mats.facade) mats.facade.opacity = on ? 0.06 : 0.3;
    mats.glow.transparent = on; mats.glow.opacity = on ? 0.16 : 1; mats.glow.depthWrite = !on; mats.glow.needsUpdate = true;      // screens and lamps too
    if (mats.decal) mats.decal.opacity = on ? 0.14 : 1;
    if (sun) { sun.castShadow = on ? false : shadowsOn; renderer.shadowMap.needsUpdate = true; }
    clearXraySolids();
    if (!on || !world || !people) return;
    if (!mats.solid) { mats.solid = new T.MeshLambertMaterial({ vertexColors: true }); mats.peopleSolid = new T.MeshLambertMaterial({ color: 0xffffff }); }
    var home = OS.layout && OS.layout.home, byTile = {};
    xray.ids.forEach(function (id) { var h = home && home[id]; if (h && h.tile != null) (byTile[h.tile] = byTile[h.tile] || []).push(h); });
    Object.keys(byTile).forEach(function (k) {
      var t = tiles[k]; if (!t || !t.plan || !t.plan.batch) return;
      var b = new OS.Batch(), hs = byTile[k];
      t.plan.batch.items.forEach(function (it) {
        if (it[1] + it[4] / 2 <= 0.07 || it[3] > 3.4 || it[5] > 3.4) return;      // not the floor, not walls: the furniture at the desk
        for (var i = 0; i < hs.length; i++) { var dx = it[0] - hs[i].x, dz = it[2] - hs[i].z; if (dx * dx + dz * dz < 2.9) { b.items.push(it); break; } }
      });
      var baked = b.bake(pal);
      if (baked.opaque && baked.opaque.count) { var m = new T.Mesh(geo(baked.opaque), mats.solid); m.userData.xray = true; m.renderOrder = 1; t.group.add(m); xray.meshes.push(m); }
    });
    xray.solid = new T.InstancedMesh(people.geometry, mats.peopleSolid, (xray.ids.length + 1) * PARTS);      // the people who take part, and the player
    xray.solid.instanceMatrix.setUsage(T.DynamicDrawUsage); xray.solid.frustumCulled = false; xray.solid.renderOrder = 1;
    scene.add(xray.solid);
  }
  /* each frame: the solid copies of the people who take part, and of the player, stand exactly where the pale originals stand */
  function updateXray() {
    if (!xray.solid || !people || !world) return;
    var src = people.instanceMatrix.array, dst = xray.solid.instanceMatrix.array, sc = people.instanceColor ? people.instanceColor.array : null, c = new T.Color(), k, q, id, n = xray.ids.length;
    for (k = 0; k <= n; k++) {
      id = k < n ? xray.ids[k] : world.people.length;                // the last one is the player
      dst.set(src.subarray(id * PARTS * 16, (id + 1) * PARTS * 16), k * PARTS * 16);
      if (sc) for (q = 0; q < PARTS; q++) { c.fromArray(sc, (id * PARTS + q) * 3); xray.solid.setColorAt(k * PARTS + q, c); }
    }
    if (xray.solid.instanceColor) xray.solid.instanceColor.needsUpdate = true;
    xray.solid.instanceMatrix.needsUpdate = true;
  }

  /* ------------------------------------------------------------------ people */
  function buildPeople() {
    if (xray.ids || xray.solid) { xray.ids = null; xray.key = ''; applyXray(); }     // a new world: back to solid before the old figures go

    if (people) { scene.remove(people); people.dispose(); }
    movers = [];
    tiles.forEach(function (t, k) {
      (t.plan.movers || []).forEach(function (m) { for (var i = 0; i < m.n; i++) movers.push({ tile: k, m: m, i: i, s: 0.42 + ((i * 37) % 5) * 0.04 }); });
    });
    var n = world.people.length + 1;
    moverBase = n * PARTS;
    peopleCap = moverBase + movers.length;
    people = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mats.people, peopleCap);
    people.instanceMatrix.setUsage(T.DynamicDrawUsage);
    people.castShadow = true; people.receiveShadow = true; people.frustumCulled = false;
    scene.add(people);
    colorPeople();
  }

  var SKIN = ['skinA', 'skinA', 'skinB', 'skinB', 'skinC', 'skinD'], HAIR = ['hairA', 'hairA', 'hairB', 'hairB', 'hairC', 'hairD', 'hairE'];
  function colorPeople() {
    if (!people) return;
    var c = new T.Color(), n = world.people.length;
    function paint(i, clothes, seed) {
      var b = i * PARTS, pants = pal[seed % 3 === 0 ? 'pantsB' : 'pants'], skin = pal[SKIN[seed % SKIN.length]], hair = pal[HAIR[(seed >> 3) % HAIR.length]];
      c.set(pants); people.setColorAt(b, c); people.setColorAt(b + 1, c); people.setColorAt(b + 2, c); people.setColorAt(b + 3, c);
      c.set(clothes); people.setColorAt(b + 4, c); people.setColorAt(b + 5, c); people.setColorAt(b + 6, c);
      c.set(skin); people.setColorAt(b + 7, c); people.setColorAt(b + 11, c); people.setColorAt(b + 12, c);
      c.set(hair); people.setColorAt(b + 8, c);
      c.set(pal.eye); people.setColorAt(b + 9, c); people.setColorAt(b + 10, c);
    }
    for (var i = 0; i < n; i++) { var p = world.people[i]; paint(i, p.outside ? OS.OUTSIDE.color : OS.LEVELS[p.levelIdx].color, p.seed); }
    paint(n, R.playerColor || OS.LEVELS[5].color, 12345);
    c.set(pal.cardboard);
    for (var k = 0; k < movers.length; k++) people.setColorAt(moverBase + k, c);
    people.instanceColor.needsUpdate = true;
  }
  R.setPlayerColor = function (hex) { R.playerColor = hex; if (people && world) colorPeople(); };

  /* one box of a figure: rotate by rx about the local x axis at the pivot, then by heading (c, s), then place. */
  function part(a, o, X, Y, Z, c, s, px, py, pz, ox, oy, oz, sx, sy, sz, rx) {
    var ca = 1, sa = 0;
    if (rx) { ca = Math.cos(rx); sa = Math.sin(rx); }
    var lx = px + ox, ly = py + oy * ca - oz * sa, lz = pz + oy * sa + oz * ca;
    a[o] = c * sx; a[o + 1] = 0; a[o + 2] = -s * sx; a[o + 3] = 0;
    a[o + 4] = sa * s * sy; a[o + 5] = ca * sy; a[o + 6] = sa * c * sy; a[o + 7] = 0;
    a[o + 8] = ca * s * sz; a[o + 9] = -sa * sz; a[o + 10] = ca * c * sz; a[o + 11] = 0;
    a[o + 12] = X + lx * c + lz * s; a[o + 13] = Y + ly; a[o + 14] = Z - lx * s + lz * c; a[o + 15] = 1;
  }
  function hide(a, o, n) { for (var i = 0; i < n * 16; i++) a[o + i] = 0; }

  function figure(a, b, X, Y, Z, e, time) {
    var c = Math.cos(e.ry), s = Math.sin(e.ry), seed = e.seed || 0, hairLong = seed % 5 === 1, bald = seed % 17 === 3;
    var k = b * 16;
    if (e.pose === 'lie') {
      var H = e.lieH || 0.62;
      part(a, k, X, Y, Z, c, s, -0.105, H + 0.09, -0.62, 0, 0, 0, 0.17, 0.17, 0.82, 0);
      part(a, k + 16, X, Y, Z, c, s, 0.105, H + 0.09, -0.62, 0, 0, 0, 0.17, 0.17, 0.82, 0);
      hide(a, k + 32, 2);
      part(a, k + 64, X, Y, Z, c, s, 0, H + 0.11, 0.05, 0, 0, 0, 0.46, 0.22, 0.58, 0);
      part(a, k + 80, X, Y, Z, c, s, -0.295, H + 0.08, 0.02, 0, 0, 0, 0.13, 0.14, 0.52, 0);
      part(a, k + 96, X, Y, Z, c, s, 0.295, H + 0.08, 0.02, 0, 0, 0, 0.13, 0.14, 0.52, 0);
      part(a, k + 112, X, Y, Z, c, s, 0, H + 0.14, 0.5, 0, 0, 0, 0.3, 0.26, 0.3, 0);
      if (bald) hide(a, k + 128, 1); else part(a, k + 128, X, Y, Z, c, s, 0, H + 0.15, 0.64, 0, 0, 0, 0.32, 0.22, 0.12, 0);
      hide(a, k + 144, 4);
      return;
    }
    var sit = e.pose === 'sit', H2 = sit ? (e.seatH || 0.46) : 0, dy = sit ? H2 - 0.74 : 0;
    var ph = e.phase || 0, sw = e.moving ? Math.sin(ph) : 0, bob = e.moving ? Math.abs(Math.cos(ph)) * 0.035 : 0;
    var armL, armR;
    if (e.moving) { armL = -sw * 0.55; armR = sw * 0.55; }
    else if (e.arms === 'work') { var j = Math.sin(time * 7 + seed) * 0.06; armL = (sit ? -1.15 : -0.75) + j; armR = (sit ? -1.15 : -0.75) - j; }
    else if (e.arms === 'talk') { armL = -0.25 + Math.sin(time * 2.3 + seed) * 0.3; armR = -0.2; }
    else if (e.arms === 'fly') { armL = -0.5 + Math.sin(time * 2.6) * 0.12; armR = -0.5 - Math.sin(time * 2.6) * 0.12; }
    else { armL = sit ? -0.45 : 0; armR = sit ? -0.45 : 0; }
    Y += bob;
    if (sit) {
      part(a, k, X, Y, Z, c, s, -0.105, H2 + 0.06, 0.2, 0, 0, 0, 0.17, 0.17, 0.46, 0);
      part(a, k + 16, X, Y, Z, c, s, 0.105, H2 + 0.06, 0.2, 0, 0, 0, 0.17, 0.17, 0.46, 0);
      part(a, k + 32, X, Y, Z, c, s, -0.105, H2 / 2, 0.4, 0, 0, 0, 0.16, H2, 0.16, 0);
      part(a, k + 48, X, Y, Z, c, s, 0.105, H2 / 2, 0.4, 0, 0, 0, 0.16, H2, 0.16, 0);
    } else {
      part(a, k, X, Y, Z, c, s, -0.105, 0.8, 0, 0, -0.4, 0, 0.17, 0.8, 0.2, sw * 0.6);
      part(a, k + 16, X, Y, Z, c, s, 0.105, 0.8, 0, 0, -0.4, 0, 0.17, 0.8, 0.2, -sw * 0.6);
      hide(a, k + 32, 2);
    }
    part(a, k + 64, X, Y, Z, c, s, 0, 1.09 + dy, 0, 0, 0, 0, 0.46, 0.58, 0.26, 0);
    part(a, k + 80, X, Y, Z, c, s, -0.295, 1.34 + dy, 0, 0, -0.27, 0, 0.13, 0.54, 0.15, armL);
    part(a, k + 96, X, Y, Z, c, s, 0.295, 1.34 + dy, 0, 0, -0.27, 0, 0.13, 0.54, 0.15, armR);
    part(a, k + 112, X, Y, Z, c, s, 0, 1.55 + dy, 0, 0, 0, 0, 0.3, 0.3, 0.3, 0);
    if (bald) hide(a, k + 128, 1);
    else if (hairLong) part(a, k + 128, X, Y, Z, c, s, 0, 1.58 + dy, -0.08, 0, 0, 0, 0.34, 0.36, 0.2, 0);
    else part(a, k + 128, X, Y, Z, c, s, 0, 1.67 + dy, -0.05, 0, 0, 0, 0.33, 0.18, 0.26, 0);
    // eyes (they blink) and hands
    var blink = ((time * 0.9 + (seed % 97) * 0.37) % 4.2) < 0.11 ? 0.012 : 0.062;
    part(a, k + 144, X, Y, Z, c, s, -0.075, 1.575 + dy, 0.151, 0, 0, 0, 0.05, blink, 0.02, 0);
    part(a, k + 160, X, Y, Z, c, s, 0.075, 1.575 + dy, 0.151, 0, 0, 0, 0.05, blink, 0.02, 0);
    part(a, k + 176, X, Y, Z, c, s, -0.295, 1.34 + dy, 0, 0, -0.6, 0, 0.115, 0.13, 0.135, armL);
    part(a, k + 192, X, Y, Z, c, s, 0.295, 1.34 + dy, 0, 0, -0.6, 0, 0.115, 0.13, 0.135, armR);
  }

  function updatePeople(time) {
    var S = OS.Sim; if (!people || !S || !S.ents) return;
    var a = people.instanceMatrix.array, ents = S.ents, n = ents.length, i, e, t;
    for (i = 0; i < n; i++) {
      e = ents[i]; t = tiles[e.tile];
      if (!t || !t.shown) { hide(a, i * PARTS * 16, PARTS); e.vis = false; continue; }
      e.vis = true; e.wx = t.x + e.x; e.wy = t.y; e.wz = t.z + e.z;
      figure(a, i * PARTS, e.wx, e.wy, e.wz, e, time);
    }
    var pl = S.player;
    if (pl && pl.active && tiles[pl.tile]) {
      t = tiles[pl.tile]; pl.wx = t.x + pl.x; pl.wy = t.y + (pl.y || 0); pl.wz = t.z + pl.z;
      if (pl.hide) hide(a, n * PARTS * 16, PARTS); else figure(a, n * PARTS, pl.wx, pl.wy, pl.wz, pl, time);
    } else hide(a, n * PARTS * 16, PARTS);
    for (i = 0; i < movers.length; i++) {
      var mv = movers[i], m = mv.m, tt = tiles[mv.tile], o = (moverBase + i) * 16;
      if (!tt.shown) { hide(a, o, 1); continue; }
      var len = m.x1 - m.x0, u = ((time * m.speed + mv.i * len / m.n) % len + len) % len;
      part(a, o, tt.x, tt.y, tt.z, 1, 0, m.x0 + u, m.y + mv.s / 2, m.z, 0, 0, 0, mv.s + 0.08, mv.s, mv.s, 0);
    }
    people.instanceMatrix.needsUpdate = true;
  }
  R.seatHeight = function (prop) { return SEAT_H[prop] || 0.46; };
  R.lieHeight = function (prop) { return LIE_H[prop] || 0.62; };

  /* ------------------------------------------------------------------ arranging the tiles */
  function flatLay(m) { return m === 'map' || (m === 'walk' && R.walkLayout === 'map'); }      // everything laid flat side by side: the satellite view, and walking in it
  function targetFor(t, m, fsel) {
    var p = t.plan;
    if (flatLay(m)) return [p.map.x, 0, p.map.z, true];
    if (p.type !== 'floor') return [p.stack.x, 0, p.stack.z, true];
    if (m === 'stack' || (m === 'walk' && R.walkAll)) return [0, p.index * L.floorH * R.gap() + (m === 'stack' && R.peel && p.index > fsel ? R.PEEL : 0), 0, true];
    if (p.index === fsel) return [0, 0, 0, true];
    return [0, (p.index - fsel) * 60, 0, false];
  }
  R.arrange = function (m, fsel, instant) {
    mode = m; floorSel = fsel;
    if (!tiles.length) return;
    tiles.forEach(function (t) {
      var g = targetFor(t, m, fsel);
      t.fx = t.x; t.fy = t.y; t.fz = t.z; t.tx = g[0]; t.ty = g[1]; t.tz = g[2]; t.willShow = g[3];
      if (g[3] && !t.shown) {
        // a floor coming into view starts where it would be if it had been lifted off
        if (!flatLay(m) && t.plan.type === 'floor') { t.fx = g[0]; t.fz = g[2]; t.fy = g[1] + (t.y >= 0 ? 60 : -60); }
        t.shown = true;
      }
      if (instant) { t.x = g[0]; t.y = g[1]; t.z = g[2]; t.shown = g[3]; }
      if (t.flat) t.flat.castShadow = m === 'stack' || (m === 'walk' && R.walkAll);
    });
    trans.t = instant ? 1 : 0;
    trans.dur = OS.reducedMotion() ? 0.01 : 0.95;
    fitShadow();
    applyTiles();
  };
  function applyTiles() {
    tiles.forEach(function (t) { t.group.position.set(t.x, t.y, t.z); t.group.visible = t.shown; });
    if (env) env.visible = !flatLay(mode);
    showStairLinks(); showFacades();
  }
  function stepTiles(dt) {
    if (trans.t >= 1) return false;
    trans.t = Math.min(1, trans.t + dt / trans.dur);
    var e = OS.easeInOut(trans.t);
    tiles.forEach(function (t) {
      t.x = OS.lerp(t.fx, t.tx, e); t.y = OS.lerp(t.fy, t.ty, e); t.z = OS.lerp(t.fz, t.tz, e);
      if (trans.t >= 1) t.shown = t.willShow;
    });
    applyTiles();
    return true;
  }
  R.moving = function () { return trans.t < 1; };
  /* which floor counts as the current one, without moving anything (used when the player flies between floors) */
  R.focusFloor = function (i) { floorSel = i; };
  function stacked() { return mode === 'stack' || (mode === 'walk' && R.walkAll); }
  R.tile = function (k) { return tiles[k]; };
  R.tiles = function () { return tiles; };
  R.mode = function () { return mode; };

  function fitShadow() {
    if (!L) return;
    var cx = 0, cy = 0, cz = 0, rad;
    if (flatLay(mode)) rad = Math.max(L.mapSize.w, L.mapSize.d) * 0.56;
    else if (stacked()) { var Hh = (L.floors.length - 1) * L.floorH * R.gap() + (mode === 'stack' && R.peel ? R.PEEL : 0); cy = Hh / 2; rad = Math.max(L.W, L.D) * 0.8 + Hh * 0.45 + 30; }
    else rad = Math.max(L.W, L.D) * 0.62 + 34;
    var d = rad * 2.2 + 60;
    sun.target.position.set(cx, cy, cz);
    if (stacked()) sun.position.set(cx + 0.4 * d, cy + 0.74 * d, cz + 0.54 * d);
    else sun.position.set(cx - 0.42 * d, cy + 0.82 * d, cz + 0.4 * d);
    var sc = sun.shadow.camera;
    sc.left = -rad; sc.right = rad; sc.top = rad; sc.bottom = -rad; sc.near = 1; sc.far = d + rad * 2.4;
    sc.updateProjectionMatrix();
    var big = flatLay(mode) || stacked() ? 4096 : 2048;
    sun.shadow.mapSize.set(big, big);
    if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  }
  R.setShadows = function (on) { shadowsOn = !!on; sun.castShadow = shadowsOn; renderer.shadowMap.needsUpdate = true; mats.opaque.needsUpdate = true; mats.flat.needsUpdate = true; mats.people.needsUpdate = true; mats.ground.needsUpdate = true; };

  /* ------------------------------------------------------------------ projection and picking */
  /* world point -> css pixels. Returns false when behind the camera. out: { x, y, d } */
  R.project = function (x, y, z, out) {
    var e = vp.elements;
    var w = e[3] * x + e[7] * y + e[11] * z + e[15];
    if (w <= 0.01) return false;
    out.x = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / w * 0.5 + 0.5) * size.w;
    out.y = (1 - ((e[1] * x + e[5] * y + e[9] * z + e[13]) / w * 0.5 + 0.5)) * size.h;
    out.d = w;
    return true;
  };
  /* css pixels -> the point on the horizontal plane at height y. Returns { x, z } or null. */
  var ray = new T.Raycaster(), ndc = new T.Vector2();
  R.rayAt = function (cx, cy) {
    ndc.set(cx / size.w * 2 - 1, -(cy / size.h * 2 - 1));
    ray.setFromCamera(ndc, camera);
    return ray.ray;
  };
  R.groundPoint = function (cx, cy, y) {
    var r = R.rayAt(cx, cy);
    if (Math.abs(r.direction.y) < 1e-4) return null;
    var t = ((y || 0) - r.origin.y) / r.direction.y;
    if (t < 0) return null;
    return { x: r.origin.x + r.direction.x * t, z: r.origin.z + r.direction.z * t, t: t };
  };
  /* pixels per meter at a given view depth */
  R.ppm = function (depth) { return size.h / (2 * Math.tan(camera.fov * Math.PI / 360) * depth); };

  var pr = { x: 0, y: 0, d: 0 };
  /* is a world point hidden behind the slab of a higher floor (all-floors view)? */
  function underSlab(x, y, z) {
    if (!stacked()) return false;
    var o = camera.position, dx = x - o.x, dy = y - o.y, dz = z - o.z;
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i]; if (t.plan.type !== 'floor' || !t.shown) continue;
      var sy = t.y - 0.15;
      if (sy <= y + 0.5 || sy >= o.y) continue;
      var u = (sy - o.y) / dy; if (u <= 0 || u >= 1) continue;
      var hx = o.x + dx * u - t.x, hz = o.z + dz * u - t.z;
      if (Math.abs(hx) <= L.W / 2 && Math.abs(hz) <= L.D / 2) return true;
    }
    return false;
  }
  R.pickPerson = function (cx, cy) {
    var S = OS.Sim; if (!S || !S.ents) return null;
    var best = null, bs = 1e9, ents = S.ents;
    for (var i = 0; i < ents.length; i++) {
      var e = ents[i]; if (!e.vis) continue;
      var h = e.pose === 'lie' ? (e.lieH || 0.6) + 0.15 : e.pose === 'sit' ? 0.95 : 1.0;
      if (!R.project(e.wx, e.wy + h, e.wz, pr)) continue;
      var rad = Math.max(13, R.ppm(pr.d) * 0.62), dx = pr.x - cx, dy = pr.y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > rad) continue;
      var score = d / rad + pr.d * 0.002;
      if (score < bs && !underSlab(e.wx, e.wy + h, e.wz)) { bs = score; best = i; }
    }
    return best;
  };
  /* which floor or site tile is under the cursor (nearest hit along the ray). Returns the tile index or null. */
  R.pickTile = function (cx, cy) {
    var r = R.rayAt(cx, cy), best = null, bt = 1e9;
    if (Math.abs(r.direction.y) < 1e-4) return null;
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i]; if (!t.shown) continue;
      var u = (t.y - r.origin.y) / r.direction.y; if (u <= 0 || u >= bt) continue;
      var hx = r.origin.x + r.direction.x * u - t.x, hz = r.origin.z + r.direction.z * u - t.z;
      if (Math.abs(hx) <= t.plan.W / 2 && Math.abs(hz) <= t.plan.D / 2) { bt = u; best = i; }
    }
    return best;
  };

  R.setSelected = function (id) { sel.id = id; };
  R.setHover = function (id) { sel.hover = id; };
  /* pulse a ring at a person (id) or a world point ({x, y, z}) for a few seconds: "look here" */
  R.pulse = function (target, seconds) { if (typeof target === 'number') { sel.hintId = target; sel.hintPos = null; } else { sel.hintId = null; sel.hintPos = target; } sel.hintT = seconds || 6; };

  /* ------------------------------------------------------------------ frame */
  var cands = [], placed = [];
  /* ask for a label; the ones that would overlap a more important one are faded out */
  function want(owner, cell, x, y, z, sc, a, pri, lift) {
    if (!cell || a <= 0.02) { if (owner) owner.lv = 0; return; }
    cands.push({ o: owner, c: cell, x: x, y: y, z: z, s: sc, a: a, p: pri, l: lift == null ? 5 : lift });
  }
  function flushLabels(dt) {
    cands.sort(function (a, b) { return b.p - a.p; });
    placed.length = 0;
    var k = Math.min(1, dt * 9);
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i], show = false;
      if (R.project(c.x, c.y, c.z, pr)) {
        var w = c.c.w * c.s, h = c.c.h * c.s, x0 = pr.x - w / 2 - 3, x1 = pr.x + w / 2 + 3, y1 = pr.y - c.l + 1, y0 = y1 - h - 2;
        show = true;
        for (var j = 0; j < placed.length; j += 4) { if (x0 < placed[j + 2] && x1 > placed[j] && y0 < placed[j + 3] && y1 > placed[j + 1]) { show = false; break; } }
        if (c.p >= 90) show = true;
        if (show) placed.push(x0, y0, x1, y1);
      }
      var o = c.o, lv = show ? 1 : 0;
      if (o) { o.lv = (o.lv || 0) + (lv - (o.lv || 0)) * k; lv = o.lv; }
      // on foot a title or a place name is part of the scene: a floor, a wall or a person in front hides it. The picked and the pointed-at person keep theirs on top
      // in the all floors view the title of a floor or a site lies under the workflow lines and their documents
      if (lv * c.a > 0.02) (mode === 'stack' && c.o && c.o.plan && lab0.pos ? R.labelUnder : mode === 'walk' && c.p < 90 && lab2.pos ? R.labelBehind : R.label)(c.c, c.x, c.y, c.z, c.s, c.a * lv, c.l);
    }
    cands.length = 0;
  }
  /* where the titles of the people who matter right now are on screen: the names on the lines keep clear of them */
  var named = [], namedAt = { x: 0, y: 0, d: 0 };
  R.namedRects = function () { return named; };
  function personLabels(time) {
    var S = OS.Sim, ents = S.ents, n = ents.length, cam = camera.position, sid = sel.id, hov = sel.hover;
    var walk = mode === 'walk', map = mode === 'map', stack = mode === 'stack';
    named.length = 0;
    var selP = sid != null ? world.people[sid] : null;
    for (var i = 0; i < n; i++) {
      var e = ents[i]; if (!e.vis) continue;
      var p = world.people[i];
      var inv = !!(xray.set && xray.set[i]);
      if (xray.set && !inv && i !== sid && i !== hov) { e.lv = 0; continue; }       // see-through building: only those who take part are named
      var near = inv || i === sid || i === hov || (selP && (p.managerId === sid || selP.managerId === i));
      if (stack && !near && p.floor >= 0 && p.floor !== floorSel) { e.lv = 0; continue; }
      var top = e.pose === 'lie' ? (e.lieH || 0.6) + 0.5 : e.pose === 'sit' ? (e.seatH || 0.46) + 1.0 : 1.82;
      var dx = e.wx - cam.x, dy = e.wy - cam.y, dz = e.wz - cam.z, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      var ppm = R.ppm(dist);
      // readable when a person is at least about 14 px tall; fades out below that
      var a = near ? 1 : OS.clamp((ppm * 1.7 - (map ? 26 : walk ? 12 : 15)) / 12, 0, 1);
      if (walk && !near) a *= OS.clamp((30 - dist) / 8, 0, 1);
      if (a <= 0.02 || (!inv && stacked() && underSlab(e.wx, e.wy + 1, e.wz))) { e.lv = 0; continue; }
      var sc = near ? 1.08 : OS.clamp(ppm / 26, 0.72, 1);
      if (near && p._cell && a > 0.3 && R.project(e.wx, e.wy + top, e.wz, namedAt)) named.push({ x0: namedAt.x - p._cell.w * sc / 2 - 3, x1: namedAt.x + p._cell.w * sc / 2 + 3, y0: namedAt.y - 5 - p._cell.h * sc - 2, y1: namedAt.y - 3 });
      want(e, p._cell, e.wx, e.wy + top, e.wz, sc, a, i === sid ? 100 : i === hov ? 95 : near ? 80 : 50 - p.levelIdx * 5 - dist * 0.01);
      if (p.isYou && p._youCell) (walk && lab2.pos ? R.labelBehind : R.label)(p._youCell, e.wx, e.wy + top, e.wz, 1, Math.max(a, OS.clamp((ppm * 1.7 - 6) / 8, 0, 1)), 30);
    }
    var pl = S.player;
    if (pl && pl.active && !pl.hide) R.label(R.youCell, pl.wx, pl.wy + 1.85, pl.wz, 1, 1);
  }
  function tileLabels() {
    var cam = camera.position;
    var close = OS.Cam && OS.Cam.kind() === 'cine';
    var inside = L && Math.abs(cam.x) < L.W / 2 + 2 && Math.abs(cam.z) < L.D / 2 + 2;   // camera within the building's footprint
    var flat = flatLay(mode);
    tiles.forEach(function (t) {
      if (!t.shown || !t.cell || close) { t.lv = 0; return; }
      var p = t.plan, x, y, z, cell = t.cell;
      if (p.type === 'floor') {
        if (mode === 'floor' || (mode === 'walk' && !R.walkAll && !flat)) { t.lv = 0; return; }
        x = t.x - p.W / 2; z = t.z + p.D / 2; y = t.y + 0.4;
        if (flat) { x = t.x; z = t.z - p.D / 2; y = mode === 'walk' ? 3.4 : 0.2; }
      } else { x = t.x; y = t.y + (mode === 'map' ? 0.2 : 3.2); z = t.z - (mode === 'map' ? p.D / 2 : 0); }
      var dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      var room = R.ppm(d) * (p.W + 3), sc = OS.clamp(room / cell.w, 0.5, 1);
      if (sc < 0.72 && t.cellShort) { cell = t.cellShort; sc = OS.clamp(room / cell.w, 0.5, 1); }
      var a = p.type === 'floor' ? 1 : OS.clamp((R.ppm(d) * 16 - 30) / 30, 0, 1);
      if (stacked() && p.type !== 'floor' && underSlab(x, y, z)) a = 0;
      if (mode === 'walk' && !flat && p.type === 'floor' && (inside || underSlab(x, y + 0.4, z))) a = 0;
      if (mode === 'walk' && flat && p.type === 'floor') a = OS.clamp((d - 9) / 8, 0, 1);            // on foot among the plates: a floor's name shows from a little way off
      want(t, cell, x, y, z, sc, a, p.type === 'floor' ? (p.index === floorSel ? 78 : 72) : 64, p.type === 'floor' && mode !== 'map' ? -10 : 4);
    });
  }
  function marks(dt, time) {
    var S = OS.Sim, e;
    var close = OS.Cam && OS.Cam.kind() === 'cine';
    e = !close && sel.id != null && S.ents[sel.id] && S.ents[sel.id].vis ? S.ents[sel.id] : null;
    ring.visible = !!e; beacon.visible = !!e && !(OS.Shadow && OS.Shadow.active && OS.Shadow.active());   // while shadowing the talk bubble sits where the beacon would be
    if (e) {
      var pu = 1 + Math.sin(time * 4) * 0.06;
      ring.position.set(e.wx, e.wy + 0.06, e.wz); ring.scale.set(pu, pu, 1);
      var top = e.pose === 'lie' ? 1.6 : e.pose === 'sit' ? 2.0 : 2.45;
      beacon.position.set(e.wx, e.wy + top + 0.55 + Math.sin(time * 3) * 0.1, e.wz); beacon.rotation.y = time * 1.5;
    }
    e = sel.hover != null && sel.hover !== sel.id && S.ents[sel.hover] && S.ents[sel.hover].vis ? S.ents[sel.hover] : null;
    hoverRing.visible = !!e;
    if (e) hoverRing.position.set(e.wx, e.wy + 0.05, e.wz);
    if (sel.hintT > 0) {
      sel.hintT -= dt;
      var hp = sel.hintPos;
      if (sel.hintId != null) { var he = S.ents[sel.hintId]; hp = he && he.vis ? { x: he.wx, y: he.wy, z: he.wz } : null; }
      hint.visible = !!hp;
      if (hp) { var k = (time * 0.9) % 1; hint.position.set(hp.x, hp.y + 0.07, hp.z); hint.scale.set(1 + k * 2.6, 1 + k * 2.6, 1); hint.material.opacity = (1 - k) * 0.9; }
    } else hint.visible = false;
  }

  R.frame = function (dt, time) {
    R.resize();
    var moved = stepTiles(dt);
    if (OS.Cam) OS.Cam.apply(camera, dt);
    var flip = OS.Cam ? Math.cos(OS.Cam.state.yaw) < -0.15 : false;
    if (flip !== R._flip) { R._flip = flip; tiles.forEach(function (t) { if (t.decal) t.decal.visible = !flip; if (t.decalFlip) t.decalFlip.visible = flip; }); }
    camera.updateMatrixWorld();
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    updatePeople(time); updateXray();
    if (clouds && !OS.reducedMotion()) clouds.position.x = ((time * 1.4) % 240) - 120;
    labelN = 0; labelN2 = 0; labelN0 = 0;
    if (world) {
      // on the floor plan and the satellite map the names of documents lie under the titles and the name tags: they are written first
      var tagsFirst = mode === 'map' || mode === 'floor';
      marks(dt, time);
      if (tagsFirst && OS.Sat) OS.Sat.frame(dt, time);
      tileLabels();
      personLabels(time);
      flushLabels(dt);
      if (!tagsFirst && OS.Sat) OS.Sat.frame(dt, time);
    }
    labelMesh.geometry.instanceCount = labelN;
    lab.pos.needsUpdate = true; lab.uv.needsUpdate = true; lab.dim.needsUpdate = true;
    mats.label.uniforms.uView.value.set(size.w, size.h);
    if (labelMesh0) { labelMesh0.geometry.instanceCount = labelN0; lab0.pos.needsUpdate = true; lab0.uv.needsUpdate = true; lab0.dim.needsUpdate = true; mats.label0.uniforms.uView.value.set(size.w, size.h); }
    if (labelMesh2) { labelMesh2.geometry.instanceCount = labelN2; lab2.pos.needsUpdate = true; lab2.uv.needsUpdate = true; lab2.dim.needsUpdate = true; mats.label2.uniforms.uView.value.set(size.w, size.h); }
    var hiY = Math.max(0, camera.position.y), fogFar = Math.max(flatLay(mode) ? 2600 : 900 + hiY * 3, hiY * 4);
    ground.scale.setScalar(Math.max(1, hiY / 250));                  // from very high up the ground still reaches the horizon
    mats.grid.transparent = true; mats.grid.opacity = OS.clamp(1.25 - hiY / 900, 0, 1); gridLines.visible = mats.grid.opacity > 0.01;      // the drafting grid ends somewhere: it fades before its edge shows
    scene.fog.near = fogFar * 0.45; scene.fog.far = fogFar;
    if (!R.noDraw) renderer.render(scene, camera);
    return moved;
  };

  /* fonts arrive after the first frame: draw the lettering again once they are in */
  R.refreshText = function () {
    fontsReady = true;
    if (!world) return;
    buildDecals(); R._flip = null;
    labelAtlas.reset(); labelCells = {};
    prepLabels();
    if (OS.Sat && OS.Sat.relabel) OS.Sat.relabel();
  };
  R.palette = function () { return pal; };
  R.debug = function () {
    var cells = Object.keys(labelCells), nulls = cells.filter(function (k) { return labelCells[k] === null; });
    return { labelCells: cells.length, labelMissing: nulls.length, labelRows: labelAtlas.y + labelAtlas.rowH, decalRows: decalAtlas.y + decalAtlas.rowH, decalScale: R._decalScale, labelsDrawn: labelN, labelsBehind: labelN2, tiles: tiles.length, instances: peopleCap };
  };
})();
