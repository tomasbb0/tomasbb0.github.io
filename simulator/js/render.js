/* Cutaway: the 3D view. Turns a layout (js/core/layout.js) into three.js meshes: one group per floor and per
   stakeholder site, block people as one instanced mesh, floor lettering as decals, and floating labels.
   It only draws: where people are comes from js/sim.js, where the camera is from js/camera.js. */
(function () {
  'use strict';
  var OS = window.OS, T = window.THREE;
  var R = (OS.Render = {});

  var PARTS = 15;                      // boxes per person: 2 legs, 2 shins, torso, 2 arms, head, hair, 2 eyes, 2 hands, long hair, bust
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
  var people = null, peopleCap = 0, moverBase = 0, movers = [], looks = [], actBase = 0, actShown = [];      // from actBase on: the extra boxes of the people who act (js/ui/acting.js)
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
  var fontsReady = false, hemiBase = 0.7;
  /* Speed against quality (OS.setQuality in js/main.js). 'default' is the look the simulator was made with; the two others draw
     the same scene with less work.
     dpr: the most pixels per CSS pixel on a sharp screen.
     soft: three's soft shadow filter for every pixel; without it only along the edges of the shadows (see lightFilter).
     every: while only people move, shadows are worked out again every n-th frame. 0: only when the building itself changes, and
     people cast a soft stain on the floor instead of a real shadow (see stains). */
  var QUALITY = { fastest: { dpr: 1.25, soft: false, every: 0 }, faster: { dpr: 1.5, soft: false, every: 3 }, 'default': { dpr: 2, soft: true, every: 1 } };
  var quality = QUALITY['default'], sinceShade = 0, stains = null, stainTex = null, canSkip = false;

  /* ------------------------------------------------------------------ setup */
  R.init = function (cv) {
    canvas = cv;
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    canSkip = lightFilter();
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

    openGround(mats.ground); openGround(mats.grid);
    madeOf(mats.flat, true); madeOf(mats.opaque, false); screens(mats.glow);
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
    var dpr = Math.min(window.devicePixelRatio || 1, R.maxDpr || 2, quality.dpr);
    if (w === size.w && h === size.h && dpr === size.dpr) return;
    size.w = w; size.h = h; size.dpr = dpr;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
  };
  R.size = function () { return size; };
  R.limitDpr = function (max) { R.maxDpr = max; R.resize(); };      // a computer that cannot keep up (js/main.js)

  /* ------------------------------------------------------------------ speed against quality */
  R.setQuality = function (id) {
    var q = QUALITY[id] || QUALITY['default'], type = q.soft || !canSkip ? T.PCFSoftShadowMap : T.BasicShadowMap, k;
    quality = q; R.maxDpr = 0; sinceShade = 0;
    renderer.shadowMap.autoUpdate = q.every === 1; staleShadows();
    if (renderer.shadowMap.type !== type) { renderer.shadowMap.type = type; for (k in mats) if (mats[k].isMeshLambertMaterial) mats[k].needsUpdate = true; }
    if (people) people.castShadow = q.every > 0;
    R.resize();
  };
  /* something that casts a shadow has moved: they are worked out again with the next frame */
  function staleShadows() { renderer.shadowMap.needsUpdate = true; }
  /* The soft shadow filter reads the map 16 times for every pixel, although nearly all of them are either fully lit or fully in
     shade. For the faster options three's plain filter, which the default look does not use, is replaced: five readings spread
     over the same area first (one in each of its rows and columns, so that thin lines are not missed), and the soft filter
     itself only where they disagree, so along the edges. */
  function lightFilter() {
    var c = T.ShaderChunk.shadowmap_pars_fragment, plain = /shadow\s*=\s*texture2DCompare\(\s*shadowMap\s*,\s*shadowCoord\.xy\s*,\s*shadowCoord\.z\s*\)\s*;/;
    var soft = c.match(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)([\s\S]*?)#elif defined\( SHADOWMAP_TYPE_VSM \)/);
    if (!soft || !plain.test(c)) return false;
    function at(x, y) { return 'texture2DCompare( shadowMap, spot + vec2( ' + x + ', ' + y + ' ) * texel, shadowCoord.z )'; }
    var first = 'vec2 texel = vec2( 1.0 ) / shadowMapSize, spot = shadowCoord.xy - fract( shadowCoord.xy * shadowMapSize + 0.5 ) * texel;\n'
      + 'float five = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) + ' + [at('-1.0', '0.0'), at('0.0', '2.0'), at('1.0', '-1.0'), at('2.0', '1.0')].join(' + ') + ';\n'
      + 'if ( five < 0.5 ) shadow = 0.0;\nelse if ( five < 4.5 ) {' + soft[1] + '}';
    T.ShaderChunk.shadowmap_pars_fragment = c.replace(plain, function () { return first; });
    return true;
  }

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

  /* ------------------------------------------------------------------ what floors, walls and things are made of
     Everything is still plain boxes. A box whose color key stands for a material (pal.finish, MADE) carries a number for it on its
     corners, and the material draws the pattern in the shader, in the coordinates of the floor: oak boards, terrazzo,
     carpet, wooden slats, leaves, a picture on a screen. Patterns that get too small for the screen melt into their color.
     Rugs are boxes too; the shader rounds their corners. */
  var FIN = { oak: 1, chevron: 2, terrazzo: 3, concrete: 4, carpet: 5, vinyl: 6, slat: 7, leaf: 8, grain: 9, town: 10, rug: 20, rugO: 21, screen: 30 };
  var MADE = { leaf: 'leaf', leaf2: 'leaf', leaf3: 'leaf', leaf4: 'leaf', plant: 'leaf', tree: 'leaf', tree2: 'leaf', skyline: 'town', wood: 'grain', woodDark: 'grain', rug: 'rug', rugO: 'rugO', screen: 'screen' };
  var tint = { uChip1: { value: new T.Color() }, uChip2: { value: new T.Color() }, uChip3: { value: new T.Color() }, uRug2: { value: new T.Color() }, uTown: { value: new T.Color() } };
  var NOISE = 'float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\n'
    + 'float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }\n';
  function finishCode(key) { return FIN[(pal.finish && pal.finish[key]) || MADE[key]] || 0; }
  function madeOf(mat, rugs) {
    mat.onBeforeCompile = function (sh) {
      Object.keys(tint).forEach(function (k) { sh.uniforms[k] = tint[k]; });
      sh.vertexShader = 'attribute float aMat; varying float vMat; varying vec3 vAt; varying vec3 vFace;\n' + (rugs ? 'attribute vec4 aRug; varying vec4 vRug;\n' : '')
        + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vAt = position; vFace = normal;' + (rugs ? ' vRug = aRug;' : ''));
      sh.fragmentShader = 'varying float vMat; varying vec3 vAt; varying vec3 vFace; uniform vec3 uChip1; uniform vec3 uChip2; uniform vec3 uChip3; uniform vec3 uRug2; uniform vec3 uTown;\n' + (rugs ? 'varying vec4 vRug;\n' : '') + NOISE + [
        // a thin line of width w at distance d, when a pixel is px wide: it gets paler instead of flickering
        'float hair(float d, float w, float px){ return clamp((w + px) * 0.5 - d, 0.0, min(w, px)) / px; }',
        'float side(float v, float w){ return (0.5 - abs(fract(v / w) - 0.5)) * w; }',
        'vec3 boards(vec3 c, vec2 p, float w, float len, vec2 px){',
        '  float r = floor(p.y / w), o = h21(vec2(r, 3.7)) * len, t = h21(vec2(r, floor((p.x + o) / len) + 0.5));',
        '  float see = clamp(1.7 - px.y / w * 3.0, 0.0, 1.0), near = clamp(1.4 - px.y * 90.0, 0.0, 1.0);',
        '  float s = max(hair(side(p.y, w), 0.007, px.y), hair(side(p.x + o, len), 0.007, px.x));',
        '  return c * (1.0 + (t - 0.5) * 0.17 * see + (soft(vec2(p.x * 1.3 + t * 40.0, p.y * 42.0)) - 0.5) * 0.075 * near) * (1.0 - 0.34 * s); }',
        'vec3 chevron(vec3 c, vec2 p, vec2 px){',
        '  float cw = 0.62, w = 0.125, k = floor(p.x / cw), f = fract(p.x / cw), q = p.y + (mod(k, 2.0) < 0.5 ? f : 1.0 - f) * cw * 0.8, e = px.y + px.x * 0.8;',
        '  float t = h21(vec2(floor(q / w), k + 0.5)), see = clamp(1.7 - e / w * 2.4, 0.0, 1.0), near = clamp(1.4 - e * 80.0, 0.0, 1.0);',
        '  float s = max(hair(side(q, w), 0.007, e), hair(side(p.x, cw), 0.007, px.x)), up = (mod(k, 2.0) < 0.5 ? 1.0 : -1.0);',
        '  return c * (1.0 + ((t - 0.5) * 0.2 + up * 0.028) * see + (soft(vec2(p.x * 2.0 + t * 30.0, q * 44.0)) - 0.5) * 0.08 * near) * (1.0 - 0.36 * s); }',
        'float chip(vec2 p, float s, float px, out float h){',
        '  vec2 id = floor(p / s), f = fract(p / s) - 0.5; h = h21(id); float g = h21(id + 17.3), a = h * 6.283; f -= (vec2(h, g) - 0.5) * 0.42;',
        '  f = vec2(cos(a) * f.x - sin(a) * f.y, sin(a) * f.x + cos(a) * f.y); f.y *= 1.3 + g; float r = 0.1 + 0.19 * h21(id + 5.1), d = max(abs(f.x) * 0.86 + abs(f.y) * 0.5, abs(f.y)) - r;',
        '  return (1.0 - smoothstep(-px / s, px / s, d)) * step(0.24, g) * clamp(1.6 - px / s * 3.4, 0.0, 1.0); }',
        'vec3 terrazzo(vec3 c, vec2 p, float px){ float h, k, a = chip(p, 0.115, px, h), b = chip(p + 3.1, 0.05, px, k);',
        '  c *= 1.0 + (soft(p * 0.7) - 0.5) * 0.03; c = mix(c, k < 0.5 ? c * 0.86 : uChip3, b * 0.5);',
        '  return mix(c, h < 0.36 ? uChip1 : h < 0.68 ? uChip2 : uChip3, a * 0.62); }',
        'vec3 concrete(vec3 c, vec2 p, vec2 px){ float n = soft(p * 0.55) * 0.6 + soft(p * 2.3 + 9.0) * 0.4, s = max(hair(side(p.x, 3.0), 0.008, px.x), hair(side(p.y, 3.0), 0.008, px.y));',
        '  return c * (0.955 + 0.09 * n + (soft(p * 60.0) - 0.5) * 0.03 * clamp(1.3 - px.x * 70.0, 0.0, 1.0)) * (1.0 - 0.16 * s); }',
        'vec3 carpet(vec3 c, vec2 p, float px){ float t = h21(floor(p / 0.5)), near = clamp(1.5 - px * 150.0, 0.0, 1.0);',
        '  return c * (1.0 + (t - 0.5) * 0.05 * clamp(1.6 - px * 5.0, 0.0, 1.0) + (h21(floor(p * vec2(170.0, 90.0))) - 0.5) * 0.12 * near); }',
        'vec3 vinyl(vec3 c, vec2 p, float px){ return c * (1.0 + (soft(p * 0.8) - 0.5) * 0.028 + (h21(floor(p * 120.0)) - 0.5) * 0.045 * clamp(1.4 - px * 110.0, 0.0, 1.0)); }',
        'vec3 made(vec3 c, float m, vec3 at, vec3 face){',
        '  vec2 p = at.xz; vec2 px = max(fwidth(p), vec2(0.0004)); float e = max(px.x, px.y);',
        '  if (m < 6.5) { if (abs(face.y) < 0.5) return c;',
        '    if (m < 1.5) return boards(c, p, 0.2, 2.4, px); if (m < 2.5) return chevron(c, p, px); if (m < 3.5) return terrazzo(c, p, e); if (m < 4.5) return concrete(c, p, px); if (m < 5.5) return carpet(c, p, e); return vinyl(c, p, e); }',
        '  if (m < 7.5) { if (face.y > 0.5) return c; float a = abs(face.x) + abs(face.y) > 0.5 ? at.z : at.x, w = 0.08, q = max(fwidth(a), 0.0004), gone = clamp(q / w * 2.0 - 0.7, 0.0, 1.0);',
        '    return c * (1.0 + (h21(vec2(floor(a / w), 1.5)) - 0.5) * 0.14 * (1.0 - gone)) * (1.0 - 0.5 * mix(hair(side(a, w), 0.022, q), 0.27, gone)); }',
        '  if (m < 8.5) { vec2 q = (abs(face.y) > 0.5 ? at.xz : abs(face.x) > 0.5 ? at.zy : at.xy) * 9.0; float d = max(fwidth(q.x), fwidth(q.y)), see = clamp(1.5 - d, 0.0, 1.0);',
        '    q += floor(at.yy * 3.0); return c * (1.0 + (h21(floor(q)) - 0.5) * 0.3 * see + (h21(floor(q * 0.5) + 7.0) - 0.5) * 0.14 * see); }',
        '  if (m < 9.5) { vec2 q = abs(face.y) > 0.5 ? at.xz : abs(face.x) > 0.5 ? at.zy : at.xy; float near = clamp(1.4 - max(fwidth(q.x), fwidth(q.y)) * 60.0, 0.0, 1.0);',
        '    return c * (1.0 + (soft(vec2(q.x * 1.6, q.y * 34.0)) - 0.5) * 0.09 * near); }',
        // the city far away: some windows show, and in the evening they are lit
        '  if (m < 10.5) { if (abs(face.y) > 0.5) return c; vec2 q = vec2(dot(at.xz, vec2(-face.z, face.x)) / 5.5, at.y / 4.2), i = floor(q), f = fract(q); float see = clamp(1.7 - max(fwidth(q.x), fwidth(q.y)) * 2.0, 0.0, 1.0);',
        '    return mix(c, uTown, see * step(0.68, h21(i)) * step(0.22, f.x) * step(f.x, 0.78) * step(0.25, f.y) * step(f.y, 0.75) * (0.35 + 0.65 * h21(i + 3.3))); }',
        '  return c; }',
        rugs ? 'float rugCut = 1.0;' : ''].join('\n') + '\n'
        + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vMat > 0.5) {\n' + (rugs ? [
          '  if (vMat > 19.5) { vec2 h = vRug.zw; float r = vMat > 20.5 ? min(h.x, h.y) : min(0.55, min(h.x, h.y)); vec2 q = abs(vRug.xy) - h + r; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r, px = max(fwidth(d), 0.0005);',
          '    rugCut = clamp(0.5 - d / px, 0.0, 1.0); if (rugCut < 0.02) discard;',
          '    float near = clamp(1.5 - max(fwidth(vRug.x), fwidth(vRug.y)) * 90.0, 0.0, 1.0);',
          '    diffuseColor.rgb = mix(diffuseColor.rgb, uRug2, clamp(hair(abs(d + 0.16), 0.07, px) + 0.0, 0.0, 1.0));',
          '    diffuseColor.rgb *= 1.0 + (h21(floor(vRug.xy * vec2(120.0, 60.0))) - 0.5) * 0.12 * near; } else'].join('\n') : '')
          + '  diffuseColor.rgb = made(diffuseColor.rgb, vMat, vAt, vFace);\n}')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>' + (rugs ? '\ngl_FragColor.a *= rugCut;' : ''));
    };
    mat.customProgramCacheKey = function () { return 'made' + rugs; };
    if (rugs) mat.alphaToCoverage = true;                             // smooth edges for the rugs
  }
  /* screens show something: a head line, a list, text or a chart, different from screen to screen. Nothing on them can be read */
  function screens(mat) {
    mat.onBeforeCompile = function (sh) {
      sh.vertexShader = 'attribute float aMat; attribute vec4 aRug; varying float vMat; varying vec4 vRug;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vRug = aRug;');
      sh.fragmentShader = 'varying float vMat; varying vec4 vRug;\n' + NOISE + [
        'vec3 page(vec3 c, vec2 p, vec2 s, float seed){',
        '  float u = clamp(s.y / 11.0, 0.026, 0.2), px = max(fwidth(p.x), fwidth(p.y)), see = clamp(1.5 - px / u * 1.6, 0.0, 1.0); vec2 g = p / u, n = s / u; float id = floor(seed * 97.0);',
        '  vec3 back = c * 0.21 + vec3(0.02, 0.028, 0.036), col = back; float top = n.y - g.y;',
        '  if (top < 1.3) col = mix(back, c, 0.22 + 0.5 * step(0.35, top) * step(top, 0.95) * step(0.6, g.x) * step(g.x, 3.4));',
        '  else { float split = n.x * 0.3; bool left = g.x < split && n.x > 9.0;',
        '    if (left) { float r = floor(top - 1.6), w = 0.35 + 0.5 * h21(vec2(r, id)); col = mix(back * 1.5, c, 0.6 * step(0.7, g.x) * step(g.x, split * w) * step(0.3, fract(top - 1.6)) * step(fract(top - 1.6), 0.72)); }',
        '    else { float x = n.x > 9.0 ? g.x - split : g.x, wide = n.x > 9.0 ? n.x - split : n.x, h = n.y - 2.4;',
        '      if (seed < 0.4) { float r = floor(top - 1.7), w = h21(vec2(r, id + 3.0)), in0 = 0.8 + floor(h21(vec2(floor(r / 3.0), id)) * 3.0); col = mix(back, h21(vec2(r, id + 9.0)) < 0.25 ? c.gbr * vec3(1.0, 0.9, 0.8) : c, 0.75 * step(in0, x) * step(x, in0 + (wide - in0 - 1.0) * (0.25 + 0.7 * w)) * step(0.28, fract(top - 1.7)) * step(fract(top - 1.7), 0.7) * step(0.12, w)); }',
        '      else if (seed < 0.75) { float b = floor(x / 1.5), v = 0.2 + 0.75 * h21(vec2(b, id)); col = mix(back, b == floor(wide / 1.5 * 0.6) ? c.gbr : c, 0.85 * step(0.3, fract(x / 1.5)) * step(g.y - 0.7, v * h) * step(0.7, g.y) * step(x, wide - 0.6)); }',
        '      else { float v = 0.7 + h * (0.35 + 0.3 * sin(x * 0.55 + id) + 0.16 * sin(x * 1.7 + id * 2.0)), d = abs(g.y - v); col = mix(back, c, max(0.9 * (1.0 - smoothstep(0.2, 0.42, d)), 0.28 * step(g.y, v))); if (fract(g.y / 2.0) < 0.06) col += c * 0.08; } } }',
        '  return mix(c * 0.5 + vec3(0.01, 0.014, 0.018), col, see); }',
        // a large screen shows a board of live numbers: tiles with a curve, bars, a ring or a list
        'vec3 board(vec3 c, vec2 p, vec2 s, float seed){',
        '  float u = s.y / 16.0, px = max(fwidth(p.x), fwidth(p.y)) / u, see = clamp(1.7 - px, 0.0, 1.0), id = floor(seed * 97.0); vec2 g = p / u, n = s / u;',
        '  vec3 back = c * 0.155 + vec3(0.012, 0.022, 0.036), warm = vec3(1.0, 0.8, 0.5), col = back; float top = n.y - g.y;',
        '  if (top < 1.8) { col = mix(back * 1.5, c, 0.8 * step(0.6, g.x) * step(g.x, 5.0) * step(0.6, top) * step(top, 1.2)); col = mix(col, warm, step(abs(g.x - n.x + 1.2), 0.32) * step(abs(top - 0.9), 0.32)); }',
        '  else { float cols = max(2.0, floor(n.x / 9.0)), h = n.y - 1.8, cw = n.x / cols, row = step(h * 0.42, g.y), k = floor(g.x / cw);',
        '    vec2 q = g - vec2(k * cw, row * h * 0.42) - 0.35, z = vec2(cw, mix(h * 0.42, h * 0.58, row)) - 0.7;',
        '    if (q.x > 0.0 && q.y > 0.0 && q.x < z.x && q.y < z.y) { float r = h21(vec2(k + row * 7.0, id)); col = back * 1.75;',
        '      if (r < 0.34) { float v = z.y * (0.3 + 0.12 * sin(q.x * 0.9 + id + k) + 0.07 * sin(q.x * 2.3 + id * 2.0) + 0.34 * q.x / z.x), d = abs(q.y - v); col = mix(col, c, max(0.95 * (1.0 - smoothstep(0.1, 0.24 + px, d)), 0.26 * step(q.y, v))); }',
        '      else if (r < 0.6) { float b = floor(q.x / 0.95), v = 0.2 + 0.68 * h21(vec2(b, id + k)); col = mix(col, b == floor(z.x * 0.7) ? warm : c, 0.85 * step(0.25, fract(q.x / 0.95)) * step(q.y, v * z.y) * step(b * 0.95 + 0.95, z.x)); }',
        '      else if (r < 0.8) { vec2 o = q - z * 0.5; float R = min(z.x, z.y) * 0.34, a = atan(o.x, o.y) / 6.2832 + 0.5; col = mix(col, a < 0.25 + 0.6 * h21(vec2(id, k)) ? c : c * 0.32, (1.0 - smoothstep(0.4, 0.5 + px, abs(length(o) - R)))); }',
        '      else { float j = floor(q.y / 1.1), w = h21(vec2(j, id + k)); col = mix(col, w > 0.8 ? warm : c, 0.65 * step(0.4, fract(q.y / 1.1)) * step(0.4, q.x) * step(q.x, 0.4 + (z.x - 0.8) * (0.3 + 0.65 * w))); } } }',
        '  return mix(c * 0.42 + vec3(0.01, 0.014, 0.018), col, see); }'].join('\n') + '\n'
        + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vMat > 29.5 && vRug.z > 0.12 && vRug.w > 0.08) diffuseColor.rgb = vRug.z > 1.15 && vRug.w > 0.7 ? board(diffuseColor.rgb, vRug.xy, vRug.zw, fract(vMat)) : page(diffuseColor.rgb, vRug.xy, vRug.zw, fract(vMat));');
    };
    mat.customProgramCacheKey = function () { return 'screens'; };
  }
  /* geometry of a baked batch with the number of its material on every corner. list: the boxes it was baked from, in order */
  function geoMade(b, list, local) {
    var g = geo(b), nv = b.position.length / 3, M = new Float32Array(nv), Q = local ? new Float32Array(nv * 4) : null, P = b.position, v = 0, k;
    list.forEach(function (it) {
      var round = it[8].indexOf('c') >= 0, n = round ? 50 : 24, m = finishCode(it[6]), c = Math.cos(it[7]), s = Math.sin(it[7]), x, z, f, a, e;
      if (m === 30) m += 0.02 + 0.96 * (Math.abs(Math.sin(it[0] * 12.9898 + it[2] * 78.233 + it[1] * 3.1) * 43758.5453) % 1);
      for (k = 0; k < n; k++) M[v + k] = m;
      if (Q && m >= 30 && !round) for (k = 0; k < 24; k++) {              // where on the face, in meters, and how big the face is
        f = k >> 2; a = f < 2 ? it[5] : it[3]; e = f === 2 || f === 3 ? it[5] : it[4];
        Q[(v + k) * 4] = k % 4 === 1 || k % 4 === 2 ? a : 0; Q[(v + k) * 4 + 1] = k % 4 > 1 ? e : 0; Q[(v + k) * 4 + 2] = a; Q[(v + k) * 4 + 3] = e;
      } else if (Q && m >= 20) for (k = 0; k < n; k++) {
        x = P[(v + k) * 3] - it[0]; z = P[(v + k) * 3 + 2] - it[2];
        Q[(v + k) * 4] = x * c - z * s; Q[(v + k) * 4 + 1] = x * s + z * c; Q[(v + k) * 4 + 2] = it[3] / 2; Q[(v + k) * 4 + 3] = it[5] / 2;
      }
      v += n;
    });
    if (v !== nv) { M.fill(0); if (Q) Q.fill(0); }                        // the batch was baked some other way: no patterns
    else if (list.length && list[0][8].indexOf('e') >= 0) {               // light has no shady side: every face of a glowing box in its full color
      var C = b.color, at; v = 0;
      list.forEach(function (it) { var round = it[8].indexOf('c') >= 0, n = round ? 50 : 24; at = (v + (round ? 32 : 8)) * 3; for (k = 0; k < n; k++) { C[(v + k) * 3] = C[at]; C[(v + k) * 3 + 1] = C[at + 1]; C[(v + k) * 3 + 2] = C[at + 2]; } v += n; });
    }
    g.setAttribute('aMat', new T.BufferAttribute(M, 1)); if (Q) g.setAttribute('aRug', new T.BufferAttribute(Q, 4));
    return g;
  }
  /* sides that face east and west are a little darker, so that a box keeps its shape in even light; at night things near a lamp are
     brighter and warmer than those in the corners */
  function shadeBox(b, light) {
    var P = b.position, N = b.normal, C = b.color, n = P.length / 3, e = pal.evening.box, i, k, l;
    for (i = 0; i < n; i++) {
      k = 1 - 0.085 * Math.abs(N[i * 3]) - (N[i * 3 + 1] < -0.5 ? 0.16 : 0);
      if (light) { l = Math.min(1.4, light.lit(P[i * 3], P[i * 3 + 2])); C[i * 3] *= k * (e[0][0] + e[0][1] * l); C[i * 3 + 1] *= k * (e[1][0] + e[1][1] * l); C[i * 3 + 2] *= k * (e[2][0] + e[2][1] * l); }
      else { C[i * 3] *= k; C[i * 3 + 1] *= k; C[i * 3 + 2] *= k; }
    }
    return b;
  }
  /* what hangs under the ceiling is seen from below: the bright floor lights it, so its underside is not the dark side */
  function under(b, list, y) {
    var v = 0; list.forEach(function (it) {
      var round = it[8].indexOf('c') >= 0, n = round ? 50 : 24, i, j;
      if (it[1] > y) for (i = v; i < v + n; i++) if (b.normal[i * 3 + 1] < -0.5) for (j = 0; j < 3; j++) b.color[i * 3 + j] = Math.min(1, b.color[i * 3 + j] * (round ? 1.15 : 1.7));
      v += n;
    });
  }
  function bakeTile(t) {
    var plan = t.plan, flat = new OS.Batch(), objs = new OS.Batch(), isFloor = plan.type === 'floor', d = isFloor ? OS.Building.dress(plan, pal) : { items: plan.batch.items, cut: [] };
    d.items.forEach(function (it) { if (it[8] !== 'x') (it[1] + it[4] / 2 <= 0.07 && it[8].indexOf('e') < 0 ? flat : objs).items.push(it); });      // 'x': the lift shaft, drawn with its doors
    // what is only there while the walls are cut open comes last, so that leaving out the end of a mesh hides it (showInner)
    var tail = { opaque: 0, glow: 0 }; d.cut.forEach(function (it) { objs.items.push(it); tail[it[8] ? 'glow' : 'opaque'] += it[8].indexOf('c') >= 0 ? 96 : 36; });
    var old = []; t.group.children.forEach(function (c) { if (c.userData.baked) old.push(c); });
    old.forEach(function (c) { t.group.remove(c); c.geometry.dispose(); });
    if (isFloor && !t.lamps) { t.lamps = OS.Building.lamps(plan); t.light = OS.Building.light(plan, t.lamps); }
    var light = isFloor && theme === 'dark' ? t.light : null;
    function kind(b, k) { return b.items.filter(function (it) { return (it[8].indexOf('g') >= 0 ? 'glass' : it[8].indexOf('e') >= 0 ? 'glow' : 'opaque') === k; }); }
    function add(b, k, mat, cast, recv, order, src) {
      if (!b[k].count) return null;
      if (k === 'opaque' && isFloor) shadeBox(b[k], src === flat ? null : light);
      var m = new T.Mesh(geoMade(b[k], kind(src, k), src === flat || k === 'glow'), mat); m.castShadow = cast; m.receiveShadow = recv; m.userData.baked = true; if (order) m.renderOrder = order;
      t.group.add(m);
      return m;
    }
    var f = flat.bake(pal), o = objs.bake(pal);
    t.flat = add(f, 'opaque', mats.flat, mode === 'stack', true, 0, flat);
    t.low = [[add(o, 'opaque', mats.opaque, true, true, 0, objs), tail.opaque], [add(o, 'glow', mats.glow, false, false, 0, objs), tail.glow]];
    add(o, 'glass', mats.glass, false, false, 5, objs); add(f, 'glass', mats.glass, false, false, 5, flat);
    dropInner(t);                                                     // what is only there at full height is made when it is first needed
  }
  /* Through somebody's eyes, with the walls on: inner walls and glass up to the ceiling, the lamps, the front of the lifts. Only
     the floor one stands on has them, and the ones next to it as far as they are on screen. */
  function dropInner(t) { (t.inner || []).forEach(function (m) { t.group.remove(m); m.geometry.dispose(); }); t.inner = null; t.innerOn = 0; }
  /* what only those see who walk on a floor and look through their own eyes. on: 2 with outer walls and ceilings (rooms up to the
     ceiling, lamps and what else hangs there), 1 without them (the lamps alone), 0 nothing */
  function showInner(t, on) {
    if ((t.innerOn || 0) === on) return;
    if (t.inner) dropInner(t);
    t.innerOn = on; staleShadows();
    if (on) {
      var full = on > 1, H = L.floorH - 0.3, up = full ? OS.Building.uppers(t.plan, H) : new OS.Batch(), lamps = OS.Building.hang(t.lamps, full ? H : 2.9, full ? t.plan : null), light = theme === 'dark' ? t.light : null; t.inner = [];
      OS.Sight.hang(t.plan, up.items.concat(lamps.items));               // a name of somebody outside that lies behind them does not show (outlook)
      if (full) OS.Building.dress(t.plan, pal).items.forEach(function (it) { if (it[4] === 1.15 && it[3] === 0.036) up.items.push([it[0], (1.15 + 2.9) / 2, it[2], it[3], 1.75, it[5], it[6], 0, '']); });
      up.items = up.items.concat(lamps.items);
      var b = up.bake(pal); shadeBox(b.opaque, light); under(b.opaque, up.items.filter(function (it) { return !/[eg]/.test(it[8]); }), H - 0.55);
      [['opaque', mats.opaque], ['glow', mats.glow], ['glass', mats.glass]].forEach(function (q) {
        if (!b[q[0]].count) return;
        var m = new T.Mesh(geoMade(b[q[0]], up.items.filter(function (it) { return (it[8].indexOf('g') >= 0 ? 'glass' : it[8].indexOf('e') >= 0 ? 'glow' : 'opaque') === q[0]; }), q[0] === 'glow'), q[1]);
        m.castShadow = false; m.receiveShadow = q[0] === 'opaque'; if (q[0] === 'glass') m.renderOrder = 5; t.group.add(m); t.inner.push(m);
      });
    }
    (t.low || []).forEach(function (q) { if (q[0] && q[1]) q[0].geometry.setDrawRange(0, on < 2 ? Infinity : q[0].geometry.index.count - q[1]); });
  }

  /* ------------------------------------------------------------------ staircases, outer walls, ceilings, roof, entrance
     The shapes come from js/core/building.js; here is what stands where and when. They are extra meshes on each floor's
     group, nothing of the floor itself changes.
     Going up:   link   the whole staircase to the floor above, as tall as the floors stand apart
                 cut    one flight and its landing, cut open like the walls: one floor shown alone, floors on the move
     Going down: well   the stairwell with the staircase in it, under a floor that is shown alone. The ground opens above it
                 lite   steps drawn inside the slab, where the ground must stay closed
                 none of the two when the floor below is really there: then its own staircase comes up
     With R.walls: wallA and wallG (posts and glass), ceil (seen from below only), roof (on the top floor).
     leaves: the two sliding doors of the entrance. R.stairPath is the line a walker takes along a staircase. */
  var stairGeo = {}, doorOpen = 0, hole = { value: new T.Vector4(1, 1, 0, 0) };      // hole: x0, z0, x1, z1 of the opening in the ground
  /* the ground and its grid leave the opening above a stairwell free */
  function openGround(mat) {
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uHole = hole;
      sh.vertexShader = 'varying vec2 vHole;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHole = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform vec4 uHole; varying vec2 vHole;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vHole.x > uHole.x && vHole.x < uHole.z && vHole.y > uHole.y && vHole.y < uHole.w) discard;');
    };
  }
  function buildShell() {
    var BB = OS.Building, k;
    for (k in stairGeo) stairGeo[k].dispose();
    stairGeo = {};
    if (!mats.facade) mats.facade = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }); paneOpacity();
    if (!mats.ceil) mats.ceil = new T.MeshBasicMaterial({ vertexColors: true });      // evenly lit, by its own lamps
    var H = L.floorH - 0.3, n = L.floors.length;
    function mesh(t, g, mat, cast, order) { var m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = cast; m.visible = false; if (order) m.renderOrder = order; t.group.add(m); return m; }
    tiles.forEach(function (t) {
      ['link', 'cut', 'well', 'lite', 'wallA', 'wallG', 'ceil', 'roof'].forEach(function (key) { if (t[key]) { t.group.remove(t[key]); t[key].geometry.dispose(); t[key] = null; } });
      if (t.leaves) t.leaves.forEach(function (g) { t.group.remove(g); g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); });
      t.leaves = null;
      var p = t.plan; if (p.type !== 'floor') return;
      var f = BB.facade(p.W, p.D, H, p.index === 0 ? p.openings : [], pal), top = p.index === n - 1;
      t.wallA = mesh(t, geo(f.opaque), mats.opaque, true);
      t.wallG = mesh(t, geo(f.glass), mats.facade, false, 6);
      t.ceil = mesh(t, geo(BB.ceiling(p.W, p.D, H, top ? [] : BB.holes(p.well, p.index + 1 === n - 1), pal, BB.way(p))), mats.ceil, false);
      if (top) t.roof = mesh(t, geo(BB.roof(p.W, p.D, H, pal)), mats.opaque, true);
      if (p.entry) {
        var lf = BB.doorLeaf(p.entry.w / 2, BB.DOOR_H - 0.02, pal);
        t.leaves = [-1, 1].map(function (side) {
          var g = new T.Group(), a = new T.Mesh(geo(lf.opaque), mats.opaque), b = new T.Mesh(geo(lf.glass), mats.facade);
          a.castShadow = true; b.renderOrder = 6; g.add(a); g.add(b); g.userData.side = side; t.group.add(g); return g;
        });
      }
    });
    placeLeaves(); showShell(); lift.stale = true;
  }
  /* the mesh for one kind of staircase on a floor, made when it is first needed. Floors with the same stairwell share the shape */
  function stairMesh(t, key, H) {
    var p = t.plan, d = p.well, top = p.index === L.floors.length - 1, name = [key, d.sz, d.zl1, d.zl0, key === 'link' ? H.toFixed(3) : key === 'lite' ? top : ''].join('|');
    var g = stairGeo[name];
    if (!g) {
      var BB = OS.Building;
      g = stairGeo[name] = geo(key === 'link' ? BB.stairs(d, H, pal) : key === 'cut' ? BB.stairsCut(d, L.floorH, pal) : key === 'well' ? BB.well(d, L.floorH, pal) : BB.wellLite(d, top, pal));
    }
    if (!t[key]) { t[key] = new T.Mesh(g, mats.opaque); t[key].castShadow = key !== 'lite'; t[key].receiveShadow = true; t.group.add(t[key]); }
    t[key].geometry = g; t[key].visible = true;
  }
  /* how far above this floor the next one stands right now, or 0 when it is not above it */
  function gapAbove(i) {
    var a = L.floors[i] && tiles[L.floors[i].tile], b = L.floors[i + 1] && tiles[L.floors[i + 1].tile];
    return a && b && a.shown && b.shown && Math.abs(a.x - b.x) < 0.01 && Math.abs(a.z - b.z) < 0.01 ? b.y - a.y : 0;
  }
  function showShell() {
    if (!L) return;
    staleShadows();
    var still = trans.t >= 1, n = L.floors.length, real = guests ? L.floorH : L.floorH * R.gap(), open = false;
    function joined(i) { return still && (stacked() || guests) && Math.abs(gapAbove(i) - real) < 0.02; }
    tiles.forEach(function (t) {
      var p = t.plan; if (p.type !== 'floor') return;
      ['link', 'cut', 'well', 'lite'].forEach(function (k) { if (t[k]) t[k].visible = false; });
      var i = p.index, gap = gapAbove(i), alone = still && t.shown && !stacked() && !flatLay(mode);
      if (t.shown && i < n - 1) {
        if (joined(i)) stairMesh(t, 'link', real);
        else if (R.walls && (gap <= 0 || gap > L.floorH - 0.02)) stairMesh(t, 'link', L.floorH);
        else stairMesh(t, 'cut');
      }
      if (t.shown && i > 0 && !joined(i - 1)) {
        if (alone) { stairMesh(t, 'well'); open = true; hole.value.set(t.x + OS.Building.STAIR.x0, t.z + p.well.zl0, t.x + OS.Building.STAIR.x1, t.z + p.well.sz); }
        else stairMesh(t, 'lite');
      }
      if (!t.wallA) return;
      t.wallA.visible = t.wallG.visible = !!R.walls; t.ceil.visible = R.ceilOn();
      t.ceil.castShadow = mode === 'walk';                          // indoors is in the shade of its ceiling; on the floor plan the light comes in
      if (t.roof) t.roof.visible = R.roofOn();
    });
    if (guests) hole.value.set(-L.W / 2, -L.D / 2, L.W / 2, L.D / 2);      // the floor below stands under the ground: no ground inside the building
    else if (!open) hole.value.set(1, 1, 0, 0);
  }
  /* The roof lies on the building seen from outside and on foot. On the floor plan nobody could look into the top floor. */
  R.roofOn = function () { return !!R.walls && !R.openTop && (mode === 'stack' || (mode === 'walk' && !flatLay(mode))); };
  /* While somebody drops in through the top of the building (js/camera.js, C.dropIn), the roof is off. */
  R.openTop = false;
  R.setOpenTop = function (on) { if (R.openTop === !!on) return; R.openTop = !!on; showShell(); };
  /* Ceilings belong to a building that stands. Laid flat (the satellite, and walking in it) every floor stays open from above, also with Walls on: the owner's rule. */
  R.ceilOn = function () { return !!R.walls && !flatLay(mode); };
  R.setWalls = function (on) { R.walls = !!on; showShell(); };

  /* the sliding doors: they open for the player, from either side */
  function placeLeaves() {
    staleShadows();
    tiles.forEach(function (t) {
      if (!t.leaves) return;
      var e = t.plan.entry, w = e.w / 2;
      t.leaves.forEach(function (g) { g.position.set(e.x + g.userData.side * (w / 2 + doorOpen * (w - 0.12)), 0, e.zw - 0.24); });
    });
  }
  function stepDoors(dt) {
    var pl = OS.Sim && OS.Sim.player, t = L && L.floors[0] && tiles[L.floors[0].tile], want = 0; if (!t || !t.leaves) return;
    if (mode === 'walk' && t.shown && pl && pl.active && tiles[pl.tile]) {
      var at = tiles[pl.tile], e = t.plan.entry, dx = at.x + pl.x - t.x - e.x, dz = at.z + pl.z - t.z - e.zw, dy = at.y + (pl.y || 0) - t.y;
      if (Math.abs(dy) < 2 && Math.abs(dx) < e.w / 2 + 1.6 && Math.abs(dz) < 3.4) want = 1;
    }
    if (doorOpen === want) return;
    doorOpen += OS.clamp(want - doorOpen, -dt * 1.9, dt * 2.6);
    placeLeaves();
  }
  R.doorOpen = function () { return doorOpen; };

  /* ------------------------------------------------------------------ the lifts
     The shapes come from js/core/building.js (LIFT, liftShaft, liftLeaf, liftColumn). Each is one InstancedMesh for the whole
     building, so the lifts cost the same few draw calls with two floors or with fifteen. Only floors on screen take up a place in
     them (slot: which one, or -1):
       shaft, glow   walls, frames and cabins, and their lamps: one instance per floor
       leaves        the doors: four on each floor, the pair of the first lift, then the pair of the second
       cols          the four corner columns: up to the ceiling, or on to the floor above when one stands straight overhead, so
                     that one shaft can be followed through the whole building
       shade         a plain box that nobody sees: it casts the shadow
     ghost: the shaft and the doors of one floor as glass, while they stand between the view from behind and the player.
     signs: the display inside the cabins of the player's floor.
     R.rideLift is the ride: into the cabin, doors shut, the floor changes behind them, doors open. The doors themselves open for
     the player like those of the entrance; nobody else uses the lifts. */
  var lift = { stale: true, mesh: [], slot: [], open: [], was: [], glass: 0, at: -1, arm: 0, room: 0, cut: 0, near: false, stay: false, ride: null, px: 0, pz: 0, ptile: -1, shown: '' };
  function put(mesh, i, x, y, z, sx, sy, sz, turned) {               // turned: half round about the upright
    var a = mesh.instanceMatrix.array, o = i * 16, c = turned ? -1 : 1, k;
    for (k = 0; k < 15; k++) a[o + k] = 0;
    a[o] = sx * c; a[o + 5] = sy; a[o + 10] = sz * c; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
    mesh.instanceMatrix.needsUpdate = true;
  }
  function buildLifts() {
    var BB = OS.Building, F = BB.LIFT, H = L.floorH - 0.3, n = L.floors.length, sh = BB.liftShaft(H, pal), shaft = geo(sh.opaque), leaf = geo(BB.liftLeaf(pal)), col = geo(BB.liftColumn(pal));
    lift.mesh.forEach(function (m) { scene.remove(m); m.geometry.dispose(); if (m.dispose) m.dispose(); });
    lift.mesh = []; lift.was = []; lift.stale = false; lift.shown = '';
    if (lift.L !== L) { lift.L = L; lift.open = []; lift.at = -1; lift.glass = 0; lift.stay = false; }
    if (!mats.ghost) {
      mats.shade = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: T.FrontSide });      // also what is inside it lies in the shade
      mats.ghostDepth = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      mats.ghost = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    }
    function add(m, order) { m.frustumCulled = false; if (order) { m.renderOrder = order; m.visible = false; } scene.add(m); lift.mesh.push(m); return m; }
    function many(g, mat, count, order) { var m = new T.InstancedMesh(g, mat, count); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.receiveShadow = mat === mats.opaque || mat === mats.ghost; return add(m, order); }
    lift.shaft = many(shaft, mats.opaque, n); lift.glow = many(geo(sh.glow), mats.glow, n); lift.leaves = many(leaf, mats.opaque, n * 4); lift.cols = many(col, mats.opaque, n * 4);
    lift.shade = many(new T.BoxGeometry(F.x1 - F.x0 + 0.1, H - 0.1, F.deep), mats.shade, n); lift.shade.castShadow = true; lift.shaft.name = 'lifts';
    lift.shade.onBeforeRender = function () { this.count = 0; }; lift.shade.onAfterRender = function () { this.count = lift.shaft.count; };      // drawn for the shadows only
    // the glass: first only its depth, then its nearest faces, so that the walls behind one another do not add up to a fog
    lift.ghost = [many(shaft, mats.ghostDepth, 1, 998), many(leaf, mats.ghostDepth, 4, 998), many(col, mats.ghostDepth, 4, 998), many(shaft, mats.ghost, 1, 999), many(leaf, mats.ghost, 4, 999), many(col, mats.ghost, 4, 999)];
    for (var q = 0; q < 3; q++) lift.ghost[q + 3].instanceMatrix = lift.ghost[q].instanceMatrix;
    if (!lift.cv) { lift.cv = document.createElement('canvas'); lift.cv.width = 128; lift.cv.height = 148; mats.sign = new T.MeshBasicMaterial({ map: new T.CanvasTexture(lift.cv) }); }
    staleShadows();
    lift.signs = F.x.map(function () { var m = add(new T.Mesh(new T.PlaneGeometry(0.25, 0.289), mats.sign)); m.rotation.y = Math.PI; m.visible = false; return m; });
  }
  /* the display: the floor, and an arrow while the lift is on its way (dir 1 up, -1 down) */
  function liftSign(text, dir) {
    var key = text + '|' + dir; if (lift.shown === key) return; lift.shown = key;
    var g = lift.cv.getContext('2d'), s = -dir * 13;
    g.fillStyle = '#0B1622'; g.fillRect(0, 0, 128, 148); g.fillStyle = '#FFC45E'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = FONT.display(String(text).length > 2 ? 58 : 88); g.fillText(text, 64, dir ? 96 : 80);
    if (dir) { g.beginPath(); g.moveTo(64, 28 + s); g.lineTo(86, 28 - s); g.lineTo(42, 28 - s); g.closePath(); g.fill(); }
    mats.sign.map.needsUpdate = true;
  }
  /* everything of the lifts that stands still, wherever the floors are right now */
  function placeLifts() {
    var F = OS.Building.LIFT, H = L.floorH - 0.3, far = L.floorH * EXPLODE, k, n = 0;
    L.floors.forEach(function (p, i) {
      var t = tiles[p.tile], q = lift.slot[i] = t.shown ? n++ : -1; if (q < 0) return;
      var pale = lift.glass > 0 && lift.at === i, s = pale ? 0 : 1, z = t.z + p.lift.zl, gap = guests ? 0 : gapAbove(i), up = H;      // guests: floors that are only on screen as neighbours of the one the player walks on
      if (gap > H + 0.3) up = H + (gap - 0.3 - H) * OS.clamp(1 - (gap - far) / 3, 0, 1);      // floors that are lifted off for a look inside take leave of the columns
      put(lift.shaft, q, t.x, t.y, z, s, s, s); put(lift.glow, q, t.x, t.y, z, s, s, s);
      put(lift.shade, q, t.x + (F.x0 + F.x1) / 2, t.y + H / 2, z - F.deep / 2 - 0.04, 1, 1, 1);      // behind the doors: they get the sun
      for (k = 0; k < 4; k++) {
        put(lift.cols, q * 4 + k, t.x + F.col[k][0], t.y, z + F.col[k][1], s, up * s, s);
        if (pale) put(lift.ghost[2], k, t.x + F.col[k][0], t.y, z + F.col[k][1], 1, up, 1);
      }
      if (pale) put(lift.ghost[0], 0, t.x, t.y, z, 1, 1, 1);
      placeLiftDoors(i);
    });
    lift.shaft.count = lift.glow.count = lift.shade.count = n; lift.leaves.count = lift.cols.count = n * 4;
  }
  function placeLiftDoors(i) {
    var F = OS.Building.LIFT, p = L.floors[i], t = tiles[p.tile], z = t.z + p.lift.zl, q = lift.slot[i], pale = lift.glass > 0 && lift.at === i, on = pale ? 0 : 1, c, s, x, o; if (!(q >= 0)) return;
    for (c = 0; c < 2; c++) for (s = 0; s < 2; s++) {
      o = OS.easeInOut(lift.open[i * 2 + c] || 0) * F.slide; x = t.x + F.x[c] + (s ? o : -o);
      put(lift.leaves, q * 4 + c * 2 + s, x, t.y, z, on, on, on, !s);
      if (pale) put(lift.ghost[1], c * 2 + s, x, t.y, z, 1, 1, 1, !s);
    }
  }
  function liftsMoved() {
    var ch = false;
    L.floors.forEach(function (p, i) { var t = tiles[p.tile], w = lift.was[i]; if (!w || w[0] !== t.x || w[1] !== t.y || w[2] !== t.z || w[3] !== t.shown) { lift.was[i] = [t.x, t.y, t.z, t.shown]; ch = true; } });
    return ch;
  }
  /* Is somebody at x, z (z counted from the front wall, south is positive) about to use the door at cx? Within 2.2 m of it now,
     or on the way of the next half second: then it stands open in time also for someone who runs. */
  function atLift(cx, x, z, vx, vz) {
    var F = OS.Building.LIFT, dx = x - cx, l2 = vx * vx + vz * vz, k;
    if (z < 0 ? Math.abs(dx) > F.inner + 0.05 : z < 2.7 && x < F.x0) return false;       // beside or behind the shaft, in the other cabin, in the room next door
    k = l2 > 0.2 ? OS.clamp(-(dx * vx + z * vz) / l2, 0, 0.55) : 0; dx += vx * k; z += vz * k;
    return dx * dx + z * z < 4.84;
  }
  function stepLiftDoors(dt) {
    var F = OS.Building.LIFT, pl = OS.Sim && OS.Sim.player, t = pl && tiles[pl.tile], r = lift.ride, n = L.floors.length, here = -1, x = 0, z = 0, vx = 0, vz = 0, i, c, o, want, ch, slow = OS.reducedMotion() ? 0.16 : 1, hurry;
    if (mode === 'walk' && pl && pl.active && t && t.shown && t.plan.lift) {
      here = t.plan.index; x = pl.x; z = pl.z - t.plan.lift.zl;
      if (lift.ptile === pl.tile && dt > 0.001) { vx = (x - lift.px) / dt; vz = (z - lift.pz) / dt; if (vx * vx + vz * vz > 900) vx = vz = 0; }
      lift.px = x; lift.pz = z;
    }
    lift.ptile = here < 0 ? -1 : pl.tile; hurry = Math.max(1, (vx * vx + vz * vz) / 42);      // somebody flies in: the doors keep up
    for (i = 0; i < n; i++) {
      ch = false;
      for (c = 0; c < 2; c++) {
        o = lift.open[i * 2 + c] || 0;
        want = i !== here ? 0 : r ? (r.c === c && r.doors ? 1 : 0) : Math.abs(pl.y || 0) < 2.6 && atLift(F.x[c], x, z, vx, vz) ? 1 : 0;
        if (o === want) continue;
        lift.open[i * 2 + c] = want > o ? Math.min(1, o + dt * hurry / (0.42 * slow)) : tiles[L.floors[i].tile].shown ? Math.max(0, o - dt / (0.46 * slow)) : 0;
        ch = true;
      }
      if (ch) placeLiftDoors(i);
    }
    lift.signs.forEach(function (m, c) {
      m.visible = here >= 0 && !xray.ids && !lift.glass && x > F.x0 - 1 && x < F.x1 + 1 && z < 5;
      if (m.visible) m.position.set(t.x + F.x[c] - (F.half + 0.08 + F.inner) / 2, t.y + 1.84, t.z + t.plan.lift.zl - 0.153);
    });
    if (here >= 0 && !r) liftSign(L.floors[here].label, 0);
  }

  /* the ride. o: { labels, change: called once, behind shut doors, to move the player to the other floor, done: called when the doors open } */
  R.rideLift = function (to, o) {
    var pl = OS.Sim && OS.Sim.player, t = pl && tiles[pl.tile], F = OS.Building.LIFT, q = t && t.plan.lift, C = OS.Cam, quick = OS.reducedMotion();
    if (lift.ride || mode !== 'walk' || !pl || !pl.active || !q || !L.floors[to] || !lift.shaft) return false;
    var c = Math.abs(pl.x - F.x[0]) <= Math.abs(pl.x - F.x[1]) ? 0 : 1, inside = pl.z < q.zl - 0.15, eyes = pl.hide && !lift.near, z1 = q.zl - (eyes ? 1.9 : 1.1), way = Math.abs(pl.x - F.x[c]) + Math.abs(pl.z - z1), turn = Math.PI - C.state.yaw;
    while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2;
    lift.ride = { to: to, from: t.plan.index, o: o || {}, c: c, doors: !inside, ph: 'in', t: 0, tt: 0, quick: quick, x0: pl.x, z0: pl.z, x1: F.x[c], z1: z1, zm: Math.max(pl.z, q.zl + 0.9), inside: inside, L: L,
      dur: quick ? 0.02 : OS.clamp(way / 5, inside ? 0.25 : 0.5, 0.7), yaw: C.state.yaw, turn: turn, pitch: C.state.pitch, pitch1: eyes ? 0.03 : 0.32 };
    return true;
  };
  function endRide() { var r = lift.ride; lift.ride = null; if (r && r.o.done) r.o.done(); }
  function stepRide(dt) {
    var r = lift.ride, pl = OS.Sim && OS.Sim.player, C = OS.Cam, k, u, n, i, each; if (!r) return;
    if (mode !== 'walk' || r.L !== L || !pl || !pl.active || !tiles[pl.tile] || !tiles[pl.tile].plan.lift) { endRide(); return; }      // called off: another view, another company
    r.t += dt; r.tt += dt;
    // the look turns to the doors while the player walks in and while they shut; after that the mouse is free again
    k = r.quick ? 1 : Math.min(1, r.tt / (r.dur + 0.28)); if (r.turned !== 1) { u = OS.easeInOut(k); C.goal.yaw = C.state.yaw = r.yaw + r.turn * u; C.goal.pitch = C.state.pitch = r.pitch + (r.pitch1 - r.pitch) * u; r.turned = k; }
    if (r.ph === 'in') {
      if (!r.inside && r.t <= dt && (lift.open[r.from * 2 + r.c] || 0) < 0.5) { r.t = 0; }      // the doors first
      k = OS.easeInOut(Math.min(1, r.t / r.dur)); u = pl.x; n = pl.z;
      if (r.inside) { pl.x = r.x0 + (r.x1 - r.x0) * k; pl.z = r.z0 + (r.z1 - r.z0) * k; }
      else { i = 1 - k; pl.x = i * i * r.x0 + (1 - i * i) * r.x1; pl.z = i * i * r.z0 + 2 * i * k * r.zm + k * k * r.z1; }      // a bend that goes through the middle of the opening
      u = Math.abs(pl.x - u) + Math.abs(pl.z - n); r.steps = u > 0.002; pl.phase = (pl.phase || 0) + u * 3.4; pl.ry = r.inside ? 0 : Math.PI * (1 - OS.easeInOut(OS.clamp(k * 2 - 0.9, 0, 1)));
      if (k > 0.8) r.doors = false;
      if (k >= 1) { r.ph = 'shut'; pl.ry = 0; r.steps = false; if (r.quick) { C.state.tx = tiles[pl.tile].x + pl.x; C.state.tz = tiles[pl.tile].z + pl.z; } }      // no gliding where motion is not wanted
    } else if (r.ph === 'shut') {
      if (!(lift.open[r.from * 2 + r.c] > 0) && r.turned === 1 && ((pl.hide && !lift.near) || lift.arm >= 1)) { changeFloor(r); r.ph = 'run'; r.t = 0; }
    }
    if (r.ph === 'run') {
      n = Math.abs(r.to - r.from); each = Math.min(0.15, 0.72 / n); i = r.quick ? n : Math.min(n, 1 + Math.floor(r.t / each));
      liftSign(L.floors[r.from + (r.to > r.from ? i : -i)].label, r.to > r.from ? 1 : -1);
      if (r.t >= (r.quick ? 0.3 : Math.max(0.5, n * each + 0.12))) { lift.stay = true; endRide(); }
    }
  }
  /* The floor changes and nobody sees it: the player keeps the place in the cabin, and the view moves along at once instead of gliding there. */
  function changeFloor(r) {
    var pl = OS.Sim.player, C = OS.Cam, s = C.state, g = C.goal, a = tiles[pl.tile], ax = a.x, ay = a.y, az = a.z + a.plan.lift.zl, x = pl.x, z = pl.z - a.plan.lift.zl, look = [g.yaw, g.pitch, s.yaw, s.pitch], b;
    if (r.o.change) r.o.change();
    b = tiles[pl.tile]; if (!b.plan.lift) return;
    pl.x = x; pl.z = b.plan.lift.zl + z; pl.y = 0; pl.ry = 0;
    s.tx += b.x - ax; s.ty += b.y - ay; s.tz += b.z + b.plan.lift.zl - az;
    g.yaw = look[0]; g.pitch = look[1]; s.yaw = look[2]; s.pitch = look[3];
    lift.open[b.plan.index * 2] = lift.open[b.plan.index * 2 + 1] = 0; lift.ptile = -1;
  }

  /* does the line from the head at x, y, z (z from the front wall) to the view, len away, meet the shaft? c: the cabin the head is in, or -1 */
  function shaftBetween(i, c, x, y, z, ux, uy, uz, len) {
    var F = OS.Building.LIFT, H = L.floorH - 0.3, t0 = 0, t1 = len, k, a, b, box = [[F.x0 - 0.15, F.x1 + 0.15, x, ux], [0, H, y, uy], [-F.deep - 0.18, 0, z, uz]];
    for (k = 0; k < 3; k++) {
      if (Math.abs(box[k][3]) < 1e-6) { if (box[k][2] < box[k][0] || box[k][2] > box[k][1]) return false; continue; }
      a = (box[k][0] - box[k][2]) / box[k][3]; b = (box[k][1] - box[k][2]) / box[k][3];
      t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); if (t0 >= t1) return false;
    }
    if (c < 0) return true;
    k = x + ux * t1 - F.x[c];                                        // from inside a cabin: out at the top, out through doors that stand open, or not out at all
    if (Math.abs(k) < F.inner && (y + uy * t1 > H - 0.02 || (t1 >= len - 0.01 && z + uz * len > 0.1 - F.deep) || (z + uz * t1 > -0.02 && Math.abs(k) < F.half && y + uy * t1 < F.h && lift.open[i * 2 + c] > 0.7))) return false;
    return true;
  }
  function reach(u, lo, hi) { return u > 1e-6 ? hi / u : u < -1e-6 ? lo / u : 1e9; }
  /* The view from behind. While the lift is on its way it stays inside the closed cabin with the player, until they step out.
     Otherwise it is where js/camera.js puts it, and a shaft that stands between it and the player turns to glass. With Walls the outer
     wall stands right behind the lifts: there the view comes in as far as the back of the cabins (cut: metres), instead of lying
     outside behind the beam over the windows. Too close behind the player (near) it looks past them. */
  function liftView(dt) {
    var F = OS.Building.LIFT, pl = OS.Sim && OS.Sim.player, t = pl && tiles[pl.tile], C = OS.Cam, on = mode === 'walk' && pl && pl.active && !pl.hide && t && t.shown && t.plan.lift && C, pale = 0, was = lift.glass, here = on ? t.plan.index : -1, lo = here > 0 && tiles[L.floors[here - 1].tile];
    if (lo && lo.shown && lo.x === t.x && lo.z === t.z && C.state.ty < t.y - 0.1) { t = lo; here--; }      // on the last flight up they belong to the next floor already, but the shaft beside their head is still the one below
    if (on) {
      var s = C.state, p = camera.position, x = s.tx - t.x, y = s.ty - t.y, z = s.tz - t.z - t.plan.lift.zl, ux = p.x - s.tx, uy = p.y - s.ty, uz = p.z - s.tz, len = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1, c = -1, k, e, back = 0.3 - F.deep, out = 0;
      ux /= len; uy /= len; uz /= len;
      for (k = 0; k < 2; k++) if (Math.abs(x - F.x[k]) < F.inner && z < 0 && z > -F.deep) c = k;
      if (c < 0 && !lift.ride) lift.stay = false;
      if (R.ceilOn() && y > 0 && y < L.floorH && z > back && z + uz * len < back && x > F.x0 - 1 && x < F.x1 + 1) out = len - (back - z) / uz;
      lift.cut += OS.clamp(out - lift.cut, -dt * 12, dt * 30); len = Math.max(0.3, len - lift.cut);
      var inside = c >= 0 && (lift.ride || lift.stay || out > 0) ? 1 : 0;
      lift.arm += OS.clamp(inside - lift.arm, -dt * 2.4, dt * (OS.reducedMotion() ? 20 : 3.4));
      if (lift.arm > 0) {
        if (c >= 0) lift.room = Math.max(0.5, Math.min(reach(ux, F.x[c] - F.inner + 0.1 - x, F.x[c] + F.inner - 0.1 - x), reach(uy, 0.2 - y, F.cab - 0.12 - y), reach(uz, back - z, -0.18 - z)));
        e = OS.easeInOut(lift.arm); len += (Math.min(len, lift.room || len) - len) * e;
        camera.fov += (68 - camera.fov) * e; camera.near = 0.08; camera.updateProjectionMatrix();
      }
      if (lift.arm > 0 || lift.cut > 0) p.set(s.tx + ux * len, s.ty + uy * len, s.tz + uz * len);
      if ((lift.near = len < 0.85)) pl.hide = true;
      if (!inside && !xray.ids && shaftBetween(here, c, x, y, z, ux, uy, uz, len)) pale = 1;
    } else { lift.arm = lift.cut = 0; lift.near = false; if (!lift.ride) lift.stay = false; }
    var other = here !== lift.at; if (other) { lift.at = here; lift.glass = 0; }
    lift.glass += OS.clamp(pale - lift.glass, -dt * 4, dt * 6);
    if ((was > 0) !== (lift.glass > 0) || (other && was > 0)) placeLifts();
    lift.ghost.forEach(function (m) { m.visible = lift.glass > 0; });
    mats.ghost.opacity = 1 - 0.8 * OS.easeInOut(lift.glass);
  }
  function stepLifts(dt) {
    if (!L || !people) return;
    if (lift.stale) buildLifts();
    if (liftsMoved()) placeLifts();
    if (lift.ride) OS.Sim.player.moving = !!lift.ride.steps;         // js/camera.js holds the player still during the ride, but not their legs on the way in
    stepLiftDoors(dt); liftView(dt);
  }
  /* for the checks: how far the doors of a floor stand open, where the ride is, how tall the columns of a floor are, how pale the shaft is */
  R.liftState = function (i) { return { open: [lift.open[i * 2] || 0, lift.open[i * 2 + 1] || 0], ride: lift.ride ? lift.ride.ph : '', col: !lift.cols || !(lift.slot[i] >= 0) ? 0 : lift.glass > 0 && lift.at === i ? lift.ghost[2].instanceMatrix.array[5] : lift.cols.instanceMatrix.array[lift.slot[i] * 64 + 5], glass: lift.glass, arm: lift.arm, cut: lift.cut, sign: lift.shown }; };

  /* The way up from floor i to the floor above it, as points { x, z, y, st } in the lower floor's own coordinates, y counted
     from its slab. st on a point: the number of steps of the flight that ends there. The last step of a flight is the edge of
     the landing (or of the floor) it leads to. From point sw on, the walker is on the upper floor's own flight.
     H: how far apart the two slabs stand; with one floor shown, as far as they do in the closed building.
     spread: both floors are on screen, one above the other. */
  R.stairPath = function (i) {
    var lo = L && L.floors[i], hi = L && L.floors[i + 1]; if (!lo || !hi || !lo.stairUp || !lo.well) return null;
    var S = OS.Building.STAIR, d = lo.well, gap = stacked() || guests ? gapAbove(i) : 0, both = gap > L.floorH - 0.02 && gap < L.floorH * EXPLODE + 0.02;
    var H = both ? gap : L.floorH, f = OS.Building.flights(H), st = S.risers, more = st * S.tread - S.run, P = [], y = 0, sw = 0, k, zm = d.sz + S.deep / 2, zn = (d.zl0 + d.zl1) / 2;
    function add(x, z, yy, n) { P.push({ x: x, z: z, y: yy, st: n || 0 }); }
    add(S.xw, d.sz + 0.5, 0); add(S.xw, d.sz, 0);
    for (k = 0; k < f.n; k++) {
      if (k === f.n - 1) sw = P.length - 1;
      y += f.rise;
      if (k % 2 === 0) { add(S.xw, d.zl1 - more, y, st); add(S.xw, Math.min(zn, d.zl1 - more), y); add(S.xe, Math.min(zn, d.zl1 - more), y); add(S.xe, d.zl1, y); }
      else { add(S.xe, d.sz + more, y, st); if (k < f.n - 1) { add(S.xe, zm, y); add(S.xw, zm, y); add(S.xw, d.sz, y); } }
    }
    add(S.xe, d.sz + 0.7, H);
    return { pts: P, sw: sw, H: H, spread: both, from: i, to: i + 1, lower: lo.tile, upper: hi.tile };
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
        g.globalAlpha = Math.min(1, tx.alpha * 1.35); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'alphabetic';      // the small names stand on wood and carpet now: stronger than on the white floor
        g.font = fam(Math.round(hpx / 1.24));
        g.fillText(tx.t, r.x + 2, r.y + hpx * 0.8);
        g.globalAlpha = 1;
        var wm = tx.s * 1.24 * wpx / hpx, hm = tx.s * 1.24;
        if (tx.maxW && wm > tx.maxW) { hm *= tx.maxW / wm; wm = tx.maxW; }
        var x0 = tx.a === 'center' ? tx.x - wm / 2 : tx.a === 'right' ? tx.x - wm : tx.x, z1 = tx.z + hm * 0.2, z0 = z1 - hm;
        var list = per.get(jobs[i].t); if (!list) { list = []; per.set(jobs[i].t, list); }
        list.push({ x0: x0, x1: x0 + wm, z0: z0, z1: z1, uv: decalAtlas.uv(r), v: tx.v, z: tx.z, h: hm });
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
        if (q.v != null) {                                           // upright on a wall, facing the street, whichever way the camera looks
          var b0 = q.v - q.h / 2, b1 = q.v + q.h / 2;
          P.set([q.x0, b0, q.z, q.x1, b0, q.z, q.x1, b1, q.z, q.x0, b1, q.z], k * 12);
        } else P.set([q.x0, y, q.z1, q.x1, y, q.z1, q.x1, y, q.z0, q.x0, y, q.z0], k * 12);
        U.set([u0, v0, u1, v0, u1, v1, u0, v1], k * 8);
        U2.set(q.v != null ? [u0, v0, u1, v0, u1, v1, u0, v1] : [u1, v1, u0, v1, u0, v0, u1, v0], k * 8);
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
    hemi.color.set(theme === 'dark' ? pal.evening.sky : '#FFFFFF'); hemi.groundColor.set(theme === 'dark' ? pal.evening.earth : '#D2C9BD');
    hemiBase = theme === 'dark' ? 0.8 : 0.72; hemi.intensity = hemiBase * (1 + INDOOR * indoor); sun.intensity = theme === 'dark' ? 0.24 : 0.48;
    sun.color.set(theme === 'dark' ? '#B9CDEE' : '#FFF1DA');                              // moonlight, or a warm morning
    tint.uChip1.value.set(pal.chip1); tint.uChip2.value.set(pal.chip2); tint.uChip3.value.set(pal.chip3); tint.uRug2.value.set(pal.rug2); tint.uTown.value.set(theme === 'dark' ? pal.led : pal.skyline).multiplyScalar(theme === 'dark' ? 1.15 : 0.93);
    skyTexture();
    var line = new T.Color(pal.line);
    ring.material.color.copy(line); hoverRing.material.color.copy(line); beacon.material.color.copy(line);
    hint.material.color.set(theme === 'dark' ? '#FF5CB6' : '#C40F78');
  }

  R.setTheme = function (th) {
    theme = th === 'dark' ? 'dark' : 'light';
    applyTheme();
    if (!world) return;
    tiles.forEach(bakeTile); buildShell();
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
    buildShell();
    buildDecals(); R._flip = null;
    labelAtlas.reset(); labelCells = {};
    prepLabels();
    buildPeople();
    buildEnvironment(); buildPools();
    R.arrange(mode, floorSel, true);
  };

  /* ------------------------------------------------------------------ sky, surroundings, light pools */
  var skyTex = null, env = null, clouds = null, cloudBase = 0, cloudShow = 1;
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
    R.outdoors = blocked;                                            // [x0, z0, x1, z1] of what stands outside: first the building with its ring road, then plots, their roads and trees (js/camera.js lands beside them)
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
    var cb = new OS.Batch(), roofY = (L.floors.length - 1) * L.floorH * EXPLODE, cloudLift = roofY > 80 ? roofY - 60 : 0; cloudBase = 70 + cloudLift;
    for (i = 0; i < 16; i++) {
      var cx0 = rng.range(-420, 420), cz0 = rng.range(-420, 420), cy0 = rng.range(70, 125) + cloudLift, n = rng.int(3, 5);
      for (var q = 0; q < n; q++) cb.box(cx0 + rng.range(-9, 9), cy0 + rng.range(-2, 2), cz0 + rng.range(-6, 6), rng.range(9, 20), rng.range(3, 5.5), rng.range(8, 15), 'cloud');
    }
    var cbaked = cb.bake(pal);
    var baked = b.bake(pal);
    env = new T.Group();
    clouds = new T.Mesh(geo(cbaked.opaque), mats.cloud || (mats.cloud = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.9, fog: true })));
    clouds.castShadow = false; clouds.receiveShadow = false; env.add(clouds);
    var lit = b.items.filter(function (it) { return it[8].indexOf('e') >= 0; }), m = new T.Mesh(geoMade(baked.opaque, b.items.filter(function (it) { return !it[8]; }), true), mats.flat); m.receiveShadow = true; m.castShadow = false; env.add(m);
    if (baked.glow.count) env.add(new T.Mesh(geoMade(baked.glow, lit, true), mats.glow));
    scene.add(env);
    env.visible = !flatLay(mode);
  }
  /* The light on a floor: one picture over the whole slab that makes it darker under furniture and along walls and, at night,
     brighter under every lamp. It multiplies what lies below it (twice the picture, so that it can also make things brighter). */
  function buildPools() {
    tiles.forEach(function (t) {
      var old = t.group.children.filter(function (c) { return c.userData.pools; });
      old.forEach(function (c) { t.group.remove(c); c.geometry.dispose(); c.material.map.dispose(); c.material.dispose(); });
      t.pool = null; if (t.plan.type !== 'floor' || !t.light) return;
      var q = t.light, W = t.plan.W, D = t.plan.D, n = q.nx * q.nz, px = new Uint8Array(n * 4), dark = theme === 'dark', e = pal.evening.floor, i, j, h, k = 0, a, l;
      for (j = 0; j < q.nz; j++) for (i = 0; i < q.nx; i++, k += 4) {
        a = q.ao[j * q.nx + i]; l = q.lit((i + 0.5) * q.c - W / 2, (j + 0.5) * q.c - D / 2);
        if (dark) { l = Math.min(1.5, l); a = 1 - 0.55 * a; for (h = 0; h < 3; h++) px[k + h] = Math.min(255, 127.5 * a * (e[h][0] + e[h][1] * l)); }
        else { a = 1 - 0.4 * a; l = 0.915 + 0.04 * Math.min(1, l); px[k] = Math.min(255, 127.5 * a * l * 1.01); px[k + 1] = 127.5 * a * l; px[k + 2] = 127.5 * a * (l - 0.012); }
        px[k + 3] = 255;
      }
      var tex = new T.DataTexture(px, q.nx, q.nz, T.RGBAFormat); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
      var P = [], U = [], I = [], v = 0, sx = q.nx * q.c, sz = q.nz * q.c;
      OS.Building.minus([-W / 2, -D / 2, W / 2, D / 2], t.plan.index > 0 && t.plan.well ? OS.Building.holes(t.plan.well, t.plan.index === L.floors.length - 1) : []).forEach(function (r) {
        P.push(r[0], 0.045, r[3], r[2], 0.045, r[3], r[2], 0.045, r[1], r[0], 0.045, r[1]);
        [[r[0], r[3]], [r[2], r[3]], [r[2], r[1]], [r[0], r[1]]].forEach(function (c) { U.push((c[0] + W / 2) / sx, (c[1] + D / 2) / sz); });
        I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4;
      });
      var bg = new T.BufferGeometry();
      bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); bg.setIndex(I);
      var m = new T.Mesh(bg, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.userData.pools = true; m.renderOrder = 3; m.visible = !xray.ids; t.group.add(m); t.pool = m;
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
  var xray = { ids: null, key: '', solid: null, meshes: [], colored: false, items: {}, navs: {} };
  R.setXray = function (ids) {
    var key = ids && ids.length ? ids.slice().sort(function (a, b) { return a - b; }).join(',') : '';
    if (key === xray.key) return;
    xray.key = key; xray.ids = key ? ids.slice() : null; xray.set = null;
    if (xray.ids) { xray.set = {}; xray.ids.forEach(function (id) { xray.set[id] = 1; }); }
    applyXray();
  };
  R.xray = function () { return xray.ids ? xray.ids.slice() : null; };
  /* What the player can still bump into while everything else is glass (js/camera.js): the grid of that floor with only the solid
     furniture in it, and the stairwell, where there is no floor to stand on. null when nothing is highlighted. */
  R.glassNav = function (plan) {
    if (!xray.ids || !plan || !plan.nav) return null;
    var had = xray.navs[plan.tile]; if (had && had.of === plan.nav) return had;
    var g = plan.nav.g, b = new Uint8Array(g.blocked.length), i, j, k;
    (xray.items[plan.tile] || []).forEach(function (it) {
      if (it[1] - it[4] / 2 > 1.2 || it[1] + it[4] / 2 < 0.25) return;      // hangs above the head, or lies flat on the floor
      var c = Math.abs(Math.cos(it[7])), s = Math.abs(Math.sin(it[7])), hx = (it[3] * c + it[5] * s) / 2, hz = (it[3] * s + it[5] * c) / 2;
      for (j = Math.max(0, plan.nav.cj(it[2] - hz)); j <= Math.min(g.rows - 1, plan.nav.cj(it[2] + hz)); j++)
        for (i = Math.max(0, plan.nav.ci(it[0] - hx)); i <= Math.min(g.cols - 1, plan.nav.ci(it[0] + hx)); i++) { k = j * g.cols + i; if (g.blocked[k]) b[k] = 1; }
    });
    (plan.well && plan.index > 0 ? OS.Building.holes(plan.well, plan.index === OS.layout.floors.length - 1) : []).forEach(function (q) {      // the hole over the stairs: nothing to stand on
      for (j = Math.max(0, plan.nav.cj(q[1])); j <= Math.min(g.rows - 1, plan.nav.cj(q[3] - 0.01)); j++)
        for (i = Math.max(0, plan.nav.ci(q[0])); i <= Math.min(g.cols - 1, plan.nav.ci(q[2] - 0.01)); i++) { k = j * g.cols + i; if (g.blocked[k]) b[k] = 1; }
    });
    var nav = new OS.Nav({ cols: g.cols, rows: g.rows, cell: g.cell, ox: g.ox, oz: g.oz, blocked: b }); nav.of = plan.nav;
    return (xray.navs[plan.tile] = nav);
  };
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
    paneOpacity();
    if (mats.ceil) { mats.ceil.transparent = on; mats.ceil.opacity = on ? 0.1 : 1; mats.ceil.depthWrite = !on; mats.ceil.needsUpdate = true; }
    mats.glow.transparent = on; mats.glow.opacity = on ? 0.16 : 1; mats.glow.depthWrite = !on; mats.glow.needsUpdate = true;      // screens and lamps too
    if (mats.decal) mats.decal.opacity = on ? 0.14 : 1;
    mats.flat.alphaToCoverage = !on; tiles.forEach(function (t) { if (t.pool) t.pool.visible = !on; });
    if (sun) { sun.castShadow = on ? false : shadowsOn; renderer.shadowMap.needsUpdate = true; }
    clearXraySolids(); xray.items = {}; xray.navs = {};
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
      xray.items[k] = b.items.filter(function (it) { return !/[ge]/.test(it[8] || ''); });      // glass and lamps stay see-through, so they stop nobody
      var baked = b.bake(pal);
      if (baked.opaque && baked.opaque.count) { var m = new T.Mesh(geo(baked.opaque), mats.solid); m.userData.xray = true; m.renderOrder = 1; t.group.add(m); xray.meshes.push(m); }
    });
    xray.solid = new T.InstancedMesh(people.geometry, mats.peopleSolid, (xray.ids.length + 1) * (PARTS + actParts()));      // the people who take part, and the player
    xray.solid.instanceMatrix.setUsage(T.DynamicDrawUsage); xray.solid.frustumCulled = false; xray.solid.renderOrder = 1;
    scene.add(xray.solid);
  }
  /* each frame: the solid copies of the people who take part, and of the player, stand exactly where the pale originals stand */
  function updateXray() {
    if (!xray.solid || !people || !world) return;
    var src = people.instanceMatrix.array, dst = xray.solid.instanceMatrix.array, sc = people.instanceColor ? people.instanceColor.array : null, c = new T.Color(), k, q, id, n = xray.ids.length, X = actParts(), all = PARTS + X, s, at;
    for (k = 0; k <= n; k++) {
      id = k < n ? xray.ids[k] : world.people.length;                // the last one is the player
      dst.set(src.subarray(id * PARTS * 16, (id + 1) * PARTS * 16), k * all * 16);
      if (sc) for (q = 0; q < PARTS; q++) { c.fromArray(sc, (id * PARTS + q) * 3); xray.solid.setColorAt(k * all + q, c); }
      if (!X) continue;
      s = OS.Act.slot(id); at = actBase + s * X;                     // face, lower arms and fingers, if they act
      if (s < 0) { hide(dst, (k * all + PARTS) * 16, X); continue; }
      dst.set(src.subarray(at * 16, (at + X) * 16), (k * all + PARTS) * 16);
      if (sc) for (q = 0; q < X; q++) { c.fromArray(sc, (at + q) * 3); xray.solid.setColorAt(k * all + PARTS + q, c); }
    }
    if (xray.solid.instanceColor) xray.solid.instanceColor.needsUpdate = true;
    xray.solid.instanceMatrix.needsUpdate = true;
  }

  /* ------------------------------------------------------------------ people */
  function actParts() { return OS.Act ? OS.Act.EXTRA : 0; }
  function buildPeople() {
    if (xray.ids || xray.solid) { xray.ids = null; xray.key = ''; applyXray(); }     // a new world: back to solid before the old figures go

    if (people) { scene.remove(people); people.dispose(); }
    movers = [];
    tiles.forEach(function (t, k) {
      (t.plan.movers || []).forEach(function (m) { for (var i = 0; i < m.n; i++) movers.push({ tile: k, m: m, i: i, s: 0.42 + ((i * 37) % 5) * 0.04 }); });
    });
    var n = world.people.length + 1;
    moverBase = n * PARTS;
    actBase = moverBase + movers.length; actShown = [];
    peopleCap = actBase + (OS.Act ? OS.Act.MAX : 0) * actParts();
    looks = world.people.map(look); if (OS.Act) OS.Act.reset(world.people.length);
    people = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mats.people, peopleCap);
    people.instanceMatrix.setUsage(T.DynamicDrawUsage);
    people.castShadow = quality.every > 0; people.receiveShadow = true; people.frustumCulled = false;
    scene.add(people);
    if (stains) { scene.remove(stains); stains.dispose(); stains = null; }
    colorPeople();
  }
  /* The fastest option leaves people out of the shadow map. Each of them gets a soft stain on the floor instead, as long and as
     dark as their shadow and pointing the way it falls. */
  function stainMesh() {
    if (!stainTex) {
      var c = document.createElement('canvas'), g; c.width = 64; c.height = 32; g = c.getContext('2d');
      var put = g.createImageData(64, 32), i, j, u, v, a;
      for (j = 0; j < 32; j++) for (i = 0; i < 64; i++) {            // a rounded bar with soft edges, the feet at the left
        u = (i + 0.5) / 64; v = Math.abs((j + 0.5) / 32 - 0.5) * 2;
        a = OS.clamp((1 - v) / 0.55, 0, 1) * OS.clamp(u / 0.12, 0, 1) * OS.clamp((1 - u) / 0.2, 0, 1);
        put.data[(j * 64 + i) * 4 + 3] = Math.round(255 * a * a * (3 - 2 * a));
      }
      g.putImageData(put, 0, 0); stainTex = new T.CanvasTexture(c); stainTex.flipY = false;
    }
    if (!mats.stain) mats.stain = new T.MeshBasicMaterial({ map: stainTex, color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    var q = new T.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2); q.translate(0.5, 0, 0);      // lies flat and reaches from 0 to 1 along x
    stains = new T.InstancedMesh(q, mats.stain, world.people.length + 1);
    stains.instanceMatrix.setUsage(T.DynamicDrawUsage); stains.frustumCulled = false; stains.renderOrder = 1; stains.castShadow = stains.receiveShadow = false;
    scene.add(stains);
  }
  function updateStains() {
    var on = quality.every === 0 && shadowsOn && !xray.ids && !(mode === 'walk' && R.ceilOn()) && !!people && !!world && !!OS.Sim.ents;      // under a ceiling there is no sun, and in the see-through building no shadows
    if (stains) stains.visible = on;
    if (!on) return;
    if (!stains) stainMesh();
    var dx = sun.target.position.x - sun.position.x, dy = sun.position.y - sun.target.position.y, dz = sun.target.position.z - sun.position.z, flat = Math.sqrt(dx * dx + dz * dz), c = dx / flat, s = -dz / flat, slope = flat / dy;
    var a = stains.instanceMatrix.array, ents = OS.Sim.ents, n = ents.length, pl = OS.Sim.player, i, e;
    function lay(o, x, y, z, high) {                                  // high: how tall the body is that casts it
      if (!high) { for (var k = 0; k < 16; k++) a[o + k] = 0; return; }
      var len = high * slope + 0.36, wide = 0.66;
      a[o] = c * len; a[o + 1] = 0; a[o + 2] = -s * len; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = 1; a[o + 6] = 0; a[o + 7] = 0;
      a[o + 8] = s * wide; a[o + 9] = 0; a[o + 10] = c * wide; a[o + 11] = 0; a[o + 12] = x - c * 0.2; a[o + 13] = y + 0.045; a[o + 14] = z + s * 0.2; a[o + 15] = 1;
    }
    for (i = 0; i < n; i++) { e = ents[i]; lay(i * 16, e.wx, e.wy, e.wz, !e.vis || e.pose === 'lie' ? 0 : e.pose === 'sit' ? 1.05 : 1.6); }
    lay(n * 16, pl ? pl.wx : 0, pl ? pl.wy : 0, pl ? pl.wz : 0, pl && pl.active && !pl.hide && !(pl.y > 0.05) && tiles[pl.tile] ? 1.6 : 0);
    stains.instanceMatrix.needsUpdate = true;
  }

  var SKIN = ['skinA', 'skinA', 'skinB', 'skinB', 'skinC', 'skinD'], HAIR = ['hairA', 'hairA', 'hairB', 'hairB', 'hairC', 'hairD', 'hairE'];
  function colorPeople() {
    if (!people) return;
    var c = new T.Color(), n = world.people.length;
    function paint(i, clothes, seed) {
      var b = i * PARTS, pants = pal[seed % 3 === 0 ? 'pantsB' : 'pants'], skin = pal[SKIN[seed % SKIN.length]], hair = pal[HAIR[(seed >> 3) % HAIR.length]];
      c.set(pants); people.setColorAt(b, c); people.setColorAt(b + 1, c); people.setColorAt(b + 2, c); people.setColorAt(b + 3, c);
      c.set(clothes); people.setColorAt(b + 4, c); people.setColorAt(b + 5, c); people.setColorAt(b + 6, c); people.setColorAt(b + 14, c);
      c.set(skin); people.setColorAt(b + 7, c); people.setColorAt(b + 11, c); people.setColorAt(b + 12, c);
      c.set(hair); people.setColorAt(b + 8, c); c.multiplyScalar(0.93); people.setColorAt(b + 13, c);
      c.set(pal.eye); people.setColorAt(b + 9, c); people.setColorAt(b + 10, c);
    }
    for (var i = 0; i < n; i++) { var p = world.people[i]; paint(i, p.outside ? OS.OUTSIDE.color : OS.LEVELS[p.levelIdx].color, p.seed); }
    paint(n, R.playerColor || OS.LEVELS[5].color, 12345);
    c.set(pal.cardboard);
    for (var k = 0; k < movers.length; k++) people.setColorAt(moverBase + k, c);
    people.instanceColor.needsUpdate = true;
    if (OS.Act) OS.Act.repaint();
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

  /* How somebody looks goes with the voice they speak with, person.voice (js/core/expand.js), and with nothing else: 'f' has long hair and a
     woman's figure, 'm' short hair or none. Clothes and colours are the same for all, they say the level.
     Hair is one or two boxes in the space of the head, y from the neck up: [x, y, z, width, height, depth, pitch, roll]. The second one hangs down:
     hang 0 it turns with the head, 1 it lies on the back, 2 it is a ponytail. Whoever is near enough to act (js/ui/acting.js) has more of it: front, a strand
     over each shoulder down to the chest: [how far out, how wide, how long], and back, the part that lies on the back where hang is 0. */
  var SHORT = { f: false, hair: [0, 0.27, -0.05, 0.33, 0.18, 0.26, 0, 0], long: null, hang: 0 }, BALD = { f: false, hair: null, long: null, hang: 0 }, LONG = [
    { f: true, name: 'straight, with a fringe', hair: [0, 0.307, -0.004, 0.37, 0.112, 0.332, 0, 0], long: [0, 0.13, -0.035, 0.39, 0.41, 0.25, 0, 0], hang: 0, back: [0, -0.1, -0.128, 0.35, 0.36, 0.05], front: [[0.13, 0.09, 0.32], [0.13, 0.09, 0.32]] },
    { f: true, name: 'down the back', hair: [0, 0.165, -0.032, 0.388, 0.395, 0.262, 0, 0], long: [0, -0.17, -0.128, 0.31, 0.42, 0.05, 0, 0], hang: 1, front: [[0.13, 0.09, 0.35], [0.132, 0.085, 0.28]] },
    { f: true, name: 'a ponytail', hair: [0, 0.172, -0.042, 0.354, 0.381, 0.226, 0, 0], long: [0, -0.05, -0.198, 0.13, 0.6, 0.094, 0, 0], hang: 2, front: [[0.128, 0.1, 0.34], [0.14, 0.05, 0.17]] },
    { f: true, name: 'wavy, parted at the side', hair: [0.014, 0.312, -0.008, 0.352, 0.12, 0.336, 0, 0.19], long: [0, 0.1, -0.035, 0.42, 0.44, 0.255, 0, 0], hang: 0, back: [0, -0.1, -0.13, 0.38, 0.32, 0.07], front: [[0.128, 0.105, 0.33], [0.134, 0.09, 0.25]] }];
  function look(p) { var s = p && p.seed || 0; return p && p.voice === 'f' ? LONG[(s >>> 6) % LONG.length] : s % 17 === 3 ? BALD : SHORT; }
  R.look = look;

  /* one stiff figure. L: how they look */
  function figure(a, b, X, Y, Z, e, time, L) {
    var c = Math.cos(e.ry), s = Math.sin(e.ry), seed = e.seed || 0, f = L.f, h = L.hair, l = L.long, ax = f ? 0.258 : 0.295, aw = f ? 0.115 : 0.13, ad = f ? 0.135 : 0.15;
    var k = b * 16;
    if (e.pose === 'lie') {
      var H = e.lieH || 0.62;
      part(a, k, X, Y, Z, c, s, -0.105, H + 0.09, -0.62, 0, 0, 0, 0.17, 0.17, 0.82, 0);
      part(a, k + 16, X, Y, Z, c, s, 0.105, H + 0.09, -0.62, 0, 0, 0, 0.17, 0.17, 0.82, 0);
      hide(a, k + 32, 2);
      part(a, k + 64, X, Y, Z, c, s, 0, H + 0.11, 0.05, 0, 0, 0, f ? 0.338 : 0.46, 0.22, 0.58, 0);
      part(a, k + 80, X, Y, Z, c, s, -ax, H + 0.08, 0.02, 0, 0, 0, aw, 0.14, 0.52, 0);
      part(a, k + 96, X, Y, Z, c, s, ax, H + 0.08, 0.02, 0, 0, 0, aw, 0.14, 0.52, 0);
      part(a, k + 112, X, Y, Z, c, s, 0, H + 0.14, 0.5, 0, 0, 0, 0.3, 0.26, 0.3, 0);
      if (!h) hide(a, k + 128, 1); else part(a, k + 128, X, Y, Z, c, s, 0, H + 0.15, 0.64, 0, 0, 0, 0.32, 0.22, 0.12, 0);
      hide(a, k + 144, 4);
      if (f) {                                                            // the hair lies on the pillow
        part(a, k + 208, X, Y, Z, c, s, 0, H + 0.045, 0.49, 0, 0, 0, 0.45, 0.07, 0.42, 0);
        part(a, k + 224, X, Y, Z, c, s, 0, H + 0.205, 0.16, 0, 0, 0, 0.32, 0.08, 0.17, 0);
      } else hide(a, k + 208, 2);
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
    part(a, k + 64, X, Y, Z, c, s, 0, 1.09 + dy, 0, 0, 0, 0, f ? 0.32 : 0.46, 0.58, f ? 0.215 : 0.26, 0);
    part(a, k + 80, X, Y, Z, c, s, -ax, 1.34 + dy, 0, 0, -0.27, 0, aw, 0.54, ad, armL);
    part(a, k + 96, X, Y, Z, c, s, ax, 1.34 + dy, 0, 0, -0.27, 0, aw, 0.54, ad, armR);
    part(a, k + 112, X, Y, Z, c, s, 0, 1.55 + dy, 0, 0, 0, 0, 0.3, 0.3, 0.3, 0);
    if (h) part(a, k + 128, X, Y, Z, c, s, h[0], 1.4 + h[1] + dy, h[2], 0, 0, 0, h[3], h[4], h[5], h[6]); else hide(a, k + 128, 1);
    if (l) part(a, k + 208, X, Y, Z, c, s, l[0], 1.4 + l[1] + l[4] / 2 + dy, l[2], 0, -l[4] / 2, 0, l[3], l[4], l[5], L.hang === 2 ? Math.abs(sw) * 0.1 : 0); else hide(a, k + 208, 1);
    if (f) part(a, k + 224, X, Y, Z, c, s, 0, 1.24 + dy, 0.014, 0, 0, 0, 0.39, 0.25, 0.225, -0.12); else hide(a, k + 224, 1);
    // eyes (they blink) and hands
    var blink = ((time * 0.9 + (seed % 97) * 0.37) % 4.2) < 0.11 ? 0.012 : 0.062;
    part(a, k + 144, X, Y, Z, c, s, -0.075, 1.575 + dy, 0.151, 0, 0, 0, 0.05, blink, 0.02, 0);
    part(a, k + 160, X, Y, Z, c, s, 0.075, 1.575 + dy, 0.151, 0, 0, 0, 0.05, blink, 0.02, 0);
    part(a, k + 176, X, Y, Z, c, s, -ax, 1.34 + dy, 0, 0, -0.6, 0, aw - 0.015, 0.13, ad - 0.015, armL);
    part(a, k + 192, X, Y, Z, c, s, ax, 1.34 + dy, 0, 0, -0.6, 0, aw - 0.015, 0.13, ad - 0.015, armR);
  }

  function updatePeople(time) {
    var S = OS.Sim; if (!people || !S || !S.ents) return;
    var a = people.instanceMatrix.array, ents = S.ents, n = ents.length, i, e, t, act = OS.Act, X = actParts(), s, top = 0;
    for (i = 0; i < n; i++) {
      e = ents[i]; t = tiles[e.tile];
      if (!t || !t.shown) { e.vis = false; continue; }
      e.vis = true; e.wx = t.x + e.x; e.wy = t.y; e.wz = t.z + e.z;
    }
    var pl = S.player;
    if (pl && pl.active && tiles[pl.tile]) {
      t = tiles[pl.tile]; pl.wx = t.x + pl.x; pl.wy = t.y + (pl.y || 0); pl.wz = t.z + pl.z;
      if (pl.hide) hide(a, n * PARTS * 16, PARTS); else figure(a, n * PARTS, pl.wx, pl.wy, pl.wz, pl, time, SHORT);
    } else hide(a, n * PARTS * 16, PARTS);
    if (act) act.frame(time, camera.position);                       // who acts now, and how; the others are stiff figures
    for (i = 0; i < n; i++) {
      e = ents[i]; if (!e.vis) { hide(a, i * PARTS * 16, PARTS); continue; }
      figure(a, i * PARTS, e.wx, e.wy, e.wz, e, time, looks[i] || SHORT);
      if (act && (s = act.slot(i)) >= 0) act.draw(a, i * PARTS * 16, (actBase + s * X) * 16, s, e, looks[i] || SHORT);
    }
    if (act) for (s = 0; s < act.MAX; s++) {
      if ((i = act.idAt(s)) >= 0) { actShown[s] = true; top = s + 1; if (act.fresh(s)) { act.tint(people.instanceColor.array, i * PARTS, actBase + s * X, s); people.instanceColor.needsUpdate = true; } }
      else if (actShown[s]) { actShown[s] = false; hide(a, (actBase + s * X) * 16, X); }
    }
    people.count = actBase + top * X;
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
  /* Walking on one floor, close to the stairs: the floors above and below stand where they belong, so that stairs are simply stairs
     (js/camera.js, stepGuests, asks for them and moves them). guests = { at: the floor that rests at y 0, off: how far the building has
     sunk below that, lo, hi: the floors on screen, up: how far
     the ones above have lifted off again }. On the stairs off follows the feet: the player climbs, the building goes down
     under them, the street stays where it is, and the floor they arrive on is the one that rests on the ground. */
  var guests = null, guestsMoved = false;
  R.guests = function () { return guests; };
  R.setGuests = function (at, off, lo, hi, up) {
    if (!L || (at == null && !guests)) return;
    var was = guests; guests = at == null ? null : { at: at, off: off, lo: lo, hi: hi, up: up || 0 };
    tiles.forEach(function (t) {
      var p = t.plan; if (p.type !== 'floor') return;
      var on = guests ? p.index >= lo && p.index <= hi : p.index === floorSel, y0 = t.y;
      if (on !== t.shown) guestsMoved = true;
      t.y = t.ty = t.fy = on ? (guests ? (p.index - at) * L.floorH - off + (p.index > at ? guests.up : 0) : 0) : (p.index - floorSel) * 60;
      t.x = t.z = t.tx = t.tz = t.fx = t.fz = 0; t.shown = t.willShow = on;
      if (Math.abs(t.y - y0) > 1e-6) guestsMoved = true;
      t.group.position.set(0, t.y, 0); t.group.visible = on;
    });
    if (!was || !guests || was.lo !== lo || was.hi !== hi || !was.up !== !guests.up) showShell();
  };
  /* a floor that is only on screen as a neighbour of the one the player walks on: its people keep their titles to themselves, and lines still go by the lift */
  R.guest = function (t) { return !!guests && t.plan.type === 'floor' && t.plan.index !== floorSel; };
  R.arrange = function (m, fsel, instant) {
    mode = m; floorSel = fsel; guests = null;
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
    showShell();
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
  R.moving = function () { return trans.t < 1 || !!lift.ride; };      // also while the lift carries the player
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
    staleShadows();
  }
  R.setShadows = function (on) { shadowsOn = !!on; sun.castShadow = shadowsOn && !xray.ids; renderer.shadowMap.needsUpdate = true; mats.opaque.needsUpdate = true; mats.flat.needsUpdate = true; mats.people.needsUpdate = true; mats.ground.needsUpdate = true; };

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
      var e = ents[i]; if (!e.vis || (guests && R.guest(tiles[e.tile]))) continue;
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
  var named = [], namedAt = { x: 0, y: 0, d: 0 }, frameNo = 0;
  R.namedRects = function () { return named; };
  function personLabels(time) {
    var S = OS.Sim, ents = S.ents, n = ents.length, cam = camera.position, sid = sel.id, hov = sel.hover;
    var walk = mode === 'walk', map = mode === 'map', stack = mode === 'stack';
    named.length = 0; frameNo++;
    var selP = sid != null ? world.people[sid] : null;
    for (var i = 0; i < n; i++) {
      var e = ents[i]; if (!e.vis) continue;
      var p = world.people[i];
      var inv = !!(xray.set && xray.set[i]);
      if (xray.set && !inv && i !== sid && i !== hov) { e.lv = 0; continue; }       // see-through building: only those who take part are named
      var near = inv || i === sid || i === hov || (selP && (p.managerId === sid || selP.managerId === i));
      if (stack && !near && p.floor >= 0 && p.floor !== floorSel) { e.lv = 0; continue; }
      if (guests && R.guest(tiles[e.tile])) { e.lv = 0; continue; }
      var top = e.pose === 'lie' ? (e.lieH || 0.6) + 0.5 : e.pose === 'sit' ? (e.seatH || 0.46) + 1.0 : 1.82;
      var dx = e.wx - cam.x, dy = e.wy - cam.y, dz = e.wz - cam.z, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      var ppm = R.ppm(dist);
      // readable when a person is at least about 14 px tall; fades out below that
      var a = near ? 1 : OS.clamp((ppm * 1.7 - (map ? 26 : walk ? 12 : 15)) / 12, 0, 1);
      if (walk && !near) a *= OS.clamp((30 - dist) / 8, 0, 1);
      if (a <= 0.02 || (!inv && stacked() && underSlab(e.wx, e.wy + 1, e.wz))) { e.lv = 0; continue; }
      var sc = near ? 1.08 : OS.clamp(ppm / 26, 0.72, 1);
      if (near && p._cell && a > 0.3 && R.project(e.wx, e.wy + top, e.wz, namedAt)) named.push({ x0: namedAt.x - p._cell.w * sc / 2 - 3, x1: namedAt.x + p._cell.w * sc / 2 + 3, y0: namedAt.y - 5 - p._cell.h * sc - 2, y1: namedAt.y - 3 });
      var lx = e.wx, ly = e.wy + top, lz = e.wz;
      if (walk && R.walkAll && !flatLay(mode) && !xray.ids && i !== sid && i !== hov && tiles[e.tile] && tiles[e.tile].plan.type === 'floor') {
        var ft = tiles[e.tile], u = entry(ft, lx, ly, lz);
        if (u > 0) {
          var ox = cam.x + (lx - cam.x) * u, oy = cam.y + (ly - cam.y) * u, oz = cam.z + (lz - cam.z) * u;
          if (e.inSight == null || (i + frameNo) % 20 === 0) e.inSight = OS.Sight.free(ft.plan, ox - ft.x, oy - ft.y, oz - ft.z, lx - ft.x, ly - ft.y, lz - ft.z) > 0.97;      // looked up now and then: it is a walk past every box of the floor
          if (!e.inSight) { e.lv = 0; continue; }
          u = front(ft, lx, ly, lz, p._cell.w * sc, p._cell.h * sc, 5, u);
          lx = cam.x + (lx - cam.x) * u; ly = cam.y + (ly - cam.y) * u; lz = cam.z + (lz - cam.z) * u;
        } else e.inSight = null;
      }
      if (walk && !near && behind(lx, ly, lz)) { e.lv = 0; continue; }
      if (walk && !xray.ids && i !== sid && i !== hov && lx === e.wx && lz === e.wz) { var pane = outlook(e, lx, ly, lz, p._cell.w * sc, p._cell.h * sc, 5); if (pane === false && !near) { e.lv = 0; continue; } if (pane) { lx = pane.x; ly = pane.y; lz = pane.z; } }
      want(e, p._cell, lx, ly, lz, sc, a, i === sid ? 100 : i === hov ? 95 : near ? 80 : 50 - p.levelIdx * 5 - dist * 0.01);
      if (p.isYou && p._youCell) (walk && lab2.pos ? R.labelBehind : R.label)(p._youCell, e.wx, e.wy + top, e.wz, 1, Math.max(a, OS.clamp((ppm * 1.7 - 6) / 8, 0, 1)), 30);
    }
    var pl = S.player;
    if (pl && pl.active && !pl.hide) R.label(R.youCell, pl.wx, pl.wy + 1.85, pl.wz, 1, 1);
  }
  /* On foot and in flight the sign of a floor stands beside the building, where that floor ends on the left of the picture, or on the
     right when its left end is out of sight: clear of its own post and railing, which used to bury half of it. Null: no end is in view. */
  var camR = new T.Vector3(), camF = new T.Vector3();
  function signSpot(t, y, w) {
    var p = t.plan, hw = p.W / 2 + 0.55, hd = p.D / 2 + 0.55, c = camera.position, lo = null, hi = null, loEnd = true, hiEnd = true, k, unit = R.ppm(1);
    camR.setFromMatrixColumn(camera.matrixWorld, 0); camF.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    for (k = 0; k < 4; k++) {
      var x = t.x + (k & 1 ? hw : -hw), z = t.z + (k & 2 ? hd : -hd), vx = x - c.x, vy = y - c.y, vz = z - c.z;
      var r = vx * camR.x + vy * camR.y + vz * camR.z, f = vx * camF.x + vy * camF.y + vz * camF.z;
      if (f < 0.4) { if (r < 0) loEnd = false; else hiEnd = false; continue; }      // that corner is behind us: on this side the floor goes on past the edge of the picture
      if (!lo || r / f < lo.s) lo = { s: r / f, x: x, z: z, f: f };
      if (!hi || r / f > hi.s) hi = { s: r / f, x: x, z: z, f: f };
    }
    function fits(e, dir, ends) { if (!e || !ends) return false; var X = size.w / 2 + e.s * unit; return dir < 0 ? X - w - 10 > 4 && X < size.w + w : X + w + 10 < size.w - 4 && X > -w; }
    var a = fits(lo, -1, loEnd), b = fits(hi, 1, hiEnd), dir = a && b ? (t.side || -1) : a ? -1 : b ? 1 : 0, e = dir < 0 ? lo : hi;
    if (!dir) return null;
    if (t.side && t.side !== dir) t.lv = 0;                            // the other end now: it fades in there
    t.side = dir;
    var off = dir * (w / 2 + 8) / (unit / e.f);
    return { x: e.x + camR.x * off, y: y + camR.y * off, z: e.z + camR.z * off };
  }
  /* A name seen from outside its floor is drawn where the look enters that floor, in front of the posts, the railing and the edges of the
     slabs, so that nothing cuts it in half; when something inside stands between, it is not drawn at all. u: how far along the look. */
  function entry(t, x, y, z) {
    var o = camera.position, lo = [t.x - t.plan.W / 2 - 0.55, t.y - 0.5, t.z - t.plan.D / 2 - 0.55], hi = [t.x + t.plan.W / 2 + 0.55, t.y + L.floorH + 0.05, t.z + t.plan.D / 2 + 0.55];
    var a = [o.x, o.y, o.z], d = [x - o.x, y - o.y, z - o.z], u = 0, i, q0, q1;
    if (a[0] > lo[0] && a[0] < hi[0] && a[1] > lo[1] && a[1] < hi[1] && a[2] > lo[2] && a[2] < hi[2]) return 0;      // on the same floor
    for (i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) continue; q0 = (lo[i] - a[i]) / d[i]; q1 = (hi[i] - a[i]) / d[i]; u = Math.max(u, Math.min(q0, q1)); }
    return u < 1 ? u : 0;
  }
  /* The same for the whole width of the name: seen at an angle the near corner of the building stands in front of one half of it, so it is drawn at the depth where the first
     of its corners meets the building. All its floors, unless we are between them. w, h, up: its size and its lift in pixels; u: what entry() gave for its foot. */
  var camU = new T.Vector3(), camR2 = new T.Vector3(), camF2 = new T.Vector3();
  function front(t, x, y, z, w, h, up, u) {
    var c = camera.position, hw = t.plan.W / 2 + 0.55, hd = t.plan.D / 2 + 0.55, lo = Infinity, hi = -Infinity, k;
    for (k = 0; k < tiles.length; k++) if (tiles[k].shown && tiles[k].plan.type === 'floor') { lo = Math.min(lo, tiles[k].y - 0.5); hi = Math.max(hi, tiles[k].y + L.floorH + 0.6); }
    if (Math.abs(c.x - t.x) < hw && Math.abs(c.z - t.z) < hd && c.y > lo && c.y < hi) { lo = t.y - 0.5; hi = t.y + L.floorH + 0.05; }
    camR2.setFromMatrixColumn(camera.matrixWorld, 0); camU.setFromMatrixColumn(camera.matrixWorld, 1); camF2.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    var m = ((x - c.x) * camF2.x + (y - c.y) * camF2.y + (z - c.z) * camF2.z) / R.ppm(1);      // metres to a pixel where the name belongs
    for (k = 0; k < 5; k++) {
      var ox = k === 4 ? 0 : (k & 1 ? 1 : -1) * (w / 2 + 4) * m, oy = k === 4 ? 0 : (k & 2 ? up + h + 3 : up - 3) * m;
      var dx = x + camR2.x * ox + camU.x * oy - c.x, dy = y + camR2.y * ox + camU.y * oy - c.y, dz = z + camR2.z * ox + camU.z * oy - c.z, a = 0, b = 1, q0, q1;
      if (Math.abs(dx) > 1e-9) { q0 = (t.x - hw - c.x) / dx; q1 = (t.x + hw - c.x) / dx; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1)); } else if (Math.abs(c.x - t.x) > hw) continue;
      if (Math.abs(dy) > 1e-9) { q0 = (lo - c.y) / dy; q1 = (hi - c.y) / dy; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1)); } else if (c.y < lo || c.y > hi) continue;
      if (Math.abs(dz) > 1e-9) { q0 = (t.z - hd - c.z) / dz; q1 = (t.z + hd - c.z) / dz; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1)); } else if (Math.abs(c.z - t.z) > hd) continue;
      if (a <= b && a > 0 && a < u) u = a;
    }
    return u;
  }
  /* The name of a document on its line (js/satellite.js): where to draw it so that the building does not cut it, or null when it is not behind the glass of a floor, or
     when something in the room stands in front of it. o keeps the answer to that for a third of a second. */
  var spotAt = { x: 0, y: 0, z: 0 };
  R.front = function (o, x, y, z, w, h, up) {
    if (mode !== 'walk' || flatLay(mode) || xray.ids) return null;
    if (behind(x, y, z)) return false;
    var pane = outlook(o, x, y, z, w, h, up); if (pane !== null || !R.walkAll) return pane;
    var c = camera.position, t = null, k, u;
    for (k = 0; k < tiles.length && !t; k++) { var q = tiles[k]; if (q.shown && q.plan.type === 'floor' && Math.abs(x - q.x) < q.plan.W / 2 && Math.abs(z - q.z) < q.plan.D / 2 && y > q.y - 0.4 && y < q.y + L.floorH) t = q; }
    if (!t || !(u = entry(t, x, y, z))) return null;
    if (o.frontOn !== t || frameNo - o.frontAt > 20 || frameNo < o.frontAt) { o.frontOn = t; o.frontAt = frameNo; o.frontOk = OS.Sight.free(t.plan, c.x + (x - c.x) * u - t.x, c.y + (y - c.y) * u - t.y, c.z + (z - c.z) * u - t.z, x - t.x, y - t.y, z - t.z) > 0.97; }
    if (!o.frontOk) return null;
    u = front(t, x, y, z, w, h, up, u);
    spotAt.x = c.x + (x - c.x) * u; spotAt.y = c.y + (y - c.y) * u; spotAt.z = c.z + (z - c.z) * u; return spotAt;
  };
  /* On foot outside: does the building stand between us and this spot, which is outside too? Names seen through it, in pieces between two rows of posts, only clutter it. */
  function behind(x, y, z) {
    if (mode !== 'walk' || flatLay(mode) || xray.ids) return false;
    var c = camera.position, hw = L.W / 2, hd = L.D / 2, lo = Infinity, hi = -Infinity, k, f = null, a = 0, b = 1, d, q0, q1;
    for (k = 0; k < tiles.length; k++) if (tiles[k].shown && tiles[k].plan.type === 'floor') { f = tiles[k]; lo = Math.min(lo, f.y); hi = Math.max(hi, f.y + (R.walls ? L.floorH : 1.2)); }
    if (!f || (Math.abs(c.x - f.x) < hw && Math.abs(c.z - f.z) < hd) || (Math.abs(x - f.x) < hw && Math.abs(z - f.z) < hd)) return false;
    d = x - c.x; if (Math.abs(d) > 1e-9) { q0 = (f.x - hw - c.x) / d; q1 = (f.x + hw - c.x) / d; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1)); } else if (Math.abs(c.x - f.x) > hw) return false;
    d = z - c.z; if (Math.abs(d) > 1e-9) { q0 = (f.z - hd - c.z) / d; q1 = (f.z + hd - c.z) / d; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1)); } else if (Math.abs(c.z - f.z) > hd) return false;
    d = y - c.y; if (Math.abs(d) > 1e-9) { q0 = (lo - c.y) / d; q1 = (hi - c.y) / d; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1)); } else if (c.y < lo || c.y > hi) return false;
    return a < b;
  }
  /* From a room, through its windows: a name that belongs outside is drawn just inside the glass, whole, instead of in pieces between the posts. False: something in
     the room or the ceiling would cut it, so it does not show at all. Null: we are not on a floor, or the name is on this same floor. */
  function outlook(o, x, y, z, w, h, up) {
    var c = camera.position, t = null, k; if (mode !== 'walk' || flatLay(mode)) return null;
    for (k = 0; k < tiles.length && !t; k++) { var q = tiles[k]; if (q.shown && q.plan.type === 'floor' && Math.abs(c.x - q.x) < q.plan.W / 2 && Math.abs(c.z - q.z) < q.plan.D / 2 && c.y > q.y && c.y < q.y + L.floorH) t = q; }
    if (!t) return null;
    var hw = t.plan.W / 2 - 0.3, hd = t.plan.D / 2 - 0.3; if (Math.abs(x - t.x) < hw + 0.6 && Math.abs(z - t.z) < hd + 0.6) return null;
    camR2.setFromMatrixColumn(camera.matrixWorld, 0); camU.setFromMatrixColumn(camera.matrixWorld, 1); camF2.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    var m = ((x - c.x) * camF2.x + (y - c.y) * camF2.y + (z - c.z) * camF2.z) / R.ppm(1), u = 1, lo = 1e9, hi = -1e9; if (m <= 0) return null;
    var up2 = R.walls ? L.floorH - 0.92 : R.walkAll && t.plan.index < L.floors.length - 1 ? L.floorH * R.gap() - 0.5 : 1e9;      // the solid band over the windows, or the slab of the next floor
    for (k = 0; k < 4; k++) {
      var ox = (k & 1 ? 1 : -1) * (w / 2 + 4) * m, oy = (k & 2 ? up + h + 3 : up - 3) * m, dx = x + camR2.x * ox + camU.x * oy - c.x, dy = y + camR2.y * ox + camU.y * oy - c.y, dz = z + camR2.z * ox + camU.z * oy - c.z; lo = Math.min(lo, dy); hi = Math.max(hi, dy);
      if (Math.abs(dx) > 1e-9) u = Math.min(u, (t.x + (dx > 0 ? hw : -hw) - c.x) / dx);
      if (Math.abs(dz) > 1e-9) u = Math.min(u, (t.z + (dz > 0 ? hd : -hd) - c.z) / dz);
    }
    if (u <= 0 || u >= 1) return null;
    if (c.y + hi * u > t.y + up2 || c.y + lo * u < t.y + (R.walls ? 0.44 : 0.05)) return false;      // where it meets the outer wall there is no window: over the glass, or under it (also from the stairs, where the eye is higher than the window)
    spotAt.x = c.x + (x - c.x) * u; spotAt.y = c.y + (y - c.y) * u; spotAt.z = c.z + (z - c.z) * u;
    if (o.paneOn !== t || !(frameNo - o.paneAt < 20)) { o.paneOn = t; o.paneAt = frameNo; o.paneOk = true;
      for (k = -1; k <= 1 && o.paneOk; k++) {                          // its left end, its middle, its right end
        var sx = k * w / 2 * m * u, sy = (up + h / 2) * m * u;
        var way = [t.plan, c.x - t.x, c.y - t.y, c.z - t.z, spotAt.x + camR2.x * sx + camU.x * sy - t.x, spotAt.y + camR2.y * sx + camU.y * sy - t.y, spotAt.z + camR2.z * sx + camU.z * sy - t.z]; o.paneOk = OS.Sight.free.apply(null, way) > 0.97 && OS.Sight.hung.apply(null, way) > 0.97;
      }
    }
    return o.paneOk ? spotAt : false;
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
      if (mode === 'walk' && !flat && p.type === 'floor') {
        var spot = inside ? null : signSpot(t, y, cell.w * sc);
        if (!spot && !inside && t.cellShort) { spot = signSpot(t, y, t.cellShort.w); if (spot) { cell = t.cellShort; sc = 1; } }
        if (!spot || underSlab(spot.x, y + 0.4, spot.z)) a = 0; else { x = spot.x; y = spot.y; z = spot.z; }
        t.sign = a ? { x: x, y: y, z: z, w: cell.w * sc, h: cell.h * sc } : null;      // read by t-signs.js
      }
      if (mode === 'walk' && !flat && p.type !== 'floor' && a > 0.02 && behind(x, y, z)) a = 0;
      if (mode === 'walk' && !flat && p.type !== 'floor' && a > 0.02) { var pane = outlook(t, x, y, z, cell.w * sc, cell.h * sc, 4); if (pane === false) a = 0; if (pane) { x = pane.x; y = pane.y; z = pane.z; } }
      if (mode === 'walk' && flat && p.type === 'floor') a = OS.clamp((d - 9) / 8, 0, 1);            // on foot among the plates: a floor's name shows from a little way off
      want(t, cell, x, y, z, sc, a, p.type === 'floor' ? (p.index === floorSel ? 78 : 72) : 64, p.type === 'floor' && mode !== 'map' ? -10 : 4);
    });
  }
  function marks(dt, time) {
    var S = OS.Sim, e;
    var close = OS.Cam && OS.Cam.kind() === 'cine';
    e = !close && sel.id != null && S.ents[sel.id] && S.ents[sel.id].vis ? S.ents[sel.id] : null;
    var eyes = e && mode === 'walk' && OS.Sim.player.hide && Math.abs(camera.position.x - e.wx) + Math.abs(camera.position.z - e.wz) < 5;      // right in front of them, seen through the eyes, the ring would lie across the desk
    ring.visible = !!e && !eyes; beacon.visible = !!e && !(OS.Shadow && OS.Shadow.active && OS.Shadow.active());   // while shadowing the talk bubble sits where the beacon would be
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

  /* under a ceiling the sun is gone and the lamps are on: a little more light from all round */
  var indoor = 0, INDOOR = 0.4;
  /* the outer panes: from inside they hold the light of the room, from the street one looks through them into the building. In
     the evening the light of the rooms stands in them */
  function paneOpacity() {
    var m = mats.facade, out = 1 - indoor, lit = theme === 'dark' ? out : 0; if (!m) return;
    m.opacity = xray.ids ? 0.06 : 0.3 - (theme === 'dark' ? 0.1 : 0.15) * out;
    m.color.setRGB(1 + 0.62 * lit, 1 - 0.07 * lit, 1 - 0.43 * lit); m.emissive.setRGB(0.35 * lit, 0.2 * lit, 0.1 * lit);
  }
  function indoorLight(dt) {
    var c = camera.position, eyes = OS.Cam && OS.Cam.walkState && OS.Cam.walkState().firstPerson, on = mode === 'walk' && !!L, inside = on && R.ceilOn(), at = null, door = null, made = false, want, i, t, p, v;
    // the floor the eyes are on. On the stairs, level with a slab, it is the one they come out on
    if (on) for (i = 0; i < tiles.length && !at; i++) { t = tiles[i]; p = t.plan; if (p.type === 'floor' && t.shown && c.y > t.y - 0.3 && c.y < t.y + L.floorH - 0.3 && Math.abs(c.x - t.x) < p.W / 2 && Math.abs(c.z - t.z) < p.D / 2) at = t; }
    // from the street, close to the entrance: the lobby (and with Walls the floor above it) is lit before one goes in
    if (on && eyes && !at) for (i = 0; i < tiles.length && !door; i++) { t = tiles[i]; p = t.plan; if (p.type === 'floor' && p.entry && t.shown && c.y > t.y - 0.3 && c.y < t.y + L.floorH && Math.abs(c.x - t.x) < p.W / 2 + 14 && Math.abs(c.z - t.z) < p.D / 2 + 26) door = t; }
    for (i = 0; i < tiles.length; i++) {
      t = tiles[i]; p = t.plan; if (p.type !== 'floor') continue;
      // the floors above and below are seen through the stairwell: they get their rooms and lamps as well, one floor a picture
      var next = at && t !== at && t.shown && Math.abs(p.index - at.plan.index) === 1 && Math.abs(t.x - at.x) + Math.abs(t.z - at.z) < 0.02 && (guests || Math.abs(t.y - at.y) < L.floorH + 0.1);
      if (door && t.shown && (t === door || inside && p.index === door.plan.index + 1 && Math.abs(t.x - door.x) + Math.abs(t.z - door.z) < 0.02 && Math.abs(t.y - door.y) < L.floorH + 0.1)) next = true;
      v = eyes && (t === at || next) ? inside ? 2 : 1 : 0;
      if (next && v && (t.innerOn || 0) !== v) { if (made) continue; made = true; }
      showInner(t, v);
    }
    want = at && inside ? 1 : 0;
    if (indoor === want) return;
    indoor += OS.clamp(want - indoor, -dt * 2.5, dt * 2.5);
    hemi.intensity = hemiBase * (1 + INDOOR * indoor); paneOpacity();
  }

  R.frame = function (dt, time) {
    R.resize();
    var moved = stepTiles(dt) || guestsMoved; guestsMoved = false;
    stepRide(dt);
    if (OS.Cam) OS.Cam.apply(camera, dt);
    stepDoors(dt); stepLifts(dt); indoorLight(dt);
    var flip = OS.Cam ? Math.cos(OS.Cam.state.yaw) < -0.15 : false;
    if (flip !== R._flip) { R._flip = flip; tiles.forEach(function (t) { if (t.decal) t.decal.visible = !flip; if (t.decalFlip) t.decalFlip.visible = flip; }); }
    camera.updateMatrixWorld();
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    updatePeople(time); updateXray(); updateStains();
    if (quality.every > 1 && (moved || ++sinceShade >= quality.every)) { sinceShade = 0; staleShadows(); }
    if (clouds) {                                                      // seen from above (all floors, a tall building) they would drift between the view and the building
      var cs = mode !== 'walk' && camera.position.y > cloudBase - 25 ? 0 : 1; cloudShow += (cs - cloudShow) * (OS.reducedMotion() ? 1 : 1 - Math.exp(-5 * dt)); if (Math.abs(cs - cloudShow) < 0.01) cloudShow = cs;
      clouds.visible = cloudShow > 0; mats.cloud.opacity = 0.9 * cloudShow;
      if (!OS.reducedMotion()) clouds.position.x = ((time * 1.4) % 240) - 120;
    }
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
