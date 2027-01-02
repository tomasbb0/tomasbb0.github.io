/* Cutaway: the HUD. Everything on screen that is not the 3D canvas: the top bar, the card that is
   always in the top right (the hierarchy legend plus whatever is selected), the floor picker, the
   hint bar, the view buttons, the satellite filter, the start screen and the onboarding.
   It reads OS.world and OS.state and calls actions. It never writes state and never touches the canvas.

   Public: OS.Hud.init(), OS.Hud.insets(), OS.Hud.showStart(), OS.Hud.hideStart(), OS.Hud.refresh(),
   OS.Hud.panels(), OS.Hud.isAway(key), OS.Hud.putAway(key, on), OS.Hud.allAway(on): see "putting panels away". */
(function () {
  'use strict';
  var OS = (window.OS = window.OS || {});
  var Hud = (OS.Hud = OS.Hud || {});
  var ui = OS.ui, esc = OS.esc, bus = OS.bus, doc = document, glide = OS.Glide;      // js/ui/glide.js: opening, shutting and changing height

  /* ---------- words ---------- */
  var MODES = [
    { id: 'floor', name: 'Floor plan', icon: 'plan', what: 'One floor, cut open',
      hint: 'Drag to move. Double-click and keep holding, then drag, to turn and tilt the view (right-drag works too). Scroll to zoom. Click a person.',
      touch: 'Drag to move. Twist two fingers to rotate, or double-tap and drag to tilt. Pinch to zoom. Tap a person.' },
    { id: 'stack', name: 'All floors', icon: 'stack', what: 'The whole building',
      hint: 'Click a floor to open it. Drag to move. Double-click and keep holding, then drag, to turn and tilt the building.',
      touch: 'Tap a floor to open it. Drag to move, twist two fingers to rotate, double-tap and drag to tilt.' },
    { id: 'walk', name: 'Walk', icon: 'walk', what: 'Go inside on foot',
      hint: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk, <kbd>W</kbd> twice runs. {look} <kbd>Space</kbd> jumps, twice flies: <kbd>Space</kbd> up, <kbd>Shift</kbd> down, touching the floor ends it. <kbd>F</kbd> first person, <kbd>B</kbd> whole building, <kbd>E</kbd> stairs and lifts. <kbd>H</kbd> folds these panels.',
      touch: 'Stick to walk, push it past the rim to run. Up jumps, twice flies: hold Up to rise and Down to sink. View switches to first person. Drag to look, tap a person to talk.' },
    { id: 'map', name: 'Satellite', icon: 'satellite', what: 'Every document on the move',
      hint: 'Every arrow is a document on its way. Click a moving document to see what it is. Drag to move. Double-click and keep holding, then drag, to turn and tilt the map.',
      touch: 'Every arrow is a document on its way. Tap a moving document to see what it is. Twist two fingers to rotate, double-tap and drag to tilt.' }
  ];
  var ACTIVITY = { working: 'Working', walking: 'Walking', meeting: 'In a meeting', 'break': 'On a break' };
  var PLACES = { counter: 'at a service counter', waiting: 'in the waiting area', bed: 'in a treatment bay', browsing: 'looking around', vehicle: 'beside their vehicle', meeting: 'in a meeting room', lobby: 'near the entrance' };
  var SITES = { court: 'a courthouse', port: 'a port terminal', airport: 'an airport', government: 'a government office', depot: 'a depot', workshop: 'a workshop', dealership: 'a dealership', datacenter: 'a data center', bank: 'a bank', clinic: 'a clinic', warehouse: 'a warehouse', factory: 'a factory', shop: 'a shop', home: 'their home', office: 'their office' };
  var CAMERA = [
    { cmd: 'zoomIn', label: 'Zoom in', icon: 'plus' },
    { cmd: 'zoomOut', label: 'Zoom out', icon: 'minus' },
    { cmd: 'rotateLeft', label: 'Rotate left', icon: 'rotL' },
    { cmd: 'rotateRight', label: 'Rotate right', icon: 'rotR' },
    { cmd: 'fit', label: 'Fit the building in view', icon: 'fit' },
    { cmd: 'tilt', label: 'Flat from above, and back to 3D. Double-click, keep holding and drag turns and tilts by hand', text: '2D' }
  ];
  var COACH = [
    { title: 'Click a person', touchTitle: 'Tap a person', text: 'The card shows what they are doing right now, who they report to and how their department works, by hand and with AI.' },
    { title: 'Open Satellite', text: 'Every floor and every outside party laid flat, with each document moving along its arrow.' },
    { title: 'Follow the quest', text: 'The tracker in the bottom left walks you through one real process, one step at a time.' }
  ];

  /* the panels that stand in the view. Each can be put away down to a small tab, its ear: 'at' is the edge it goes to */
  var PANELS = {
    top: { name: 'the top bar', icon: 'menu', at: 'up' },
    flows: { name: 'the Workflows bar', icon: 'route', at: 'up' },
    legend: { name: 'who is who', icon: 'users', at: 'up' },
    card: { name: 'the card', icon: 'building', at: 'right' },
    floors: { name: 'the floor list', icon: 'stack', at: 'left' },
    quest: { name: 'the quest', icon: 'flag', at: 'left' },
    hint: { name: 'the hint', icon: 'info', at: 'down' },
    key: { name: 'the colours of the lines', icon: 'drops', at: 'down' },
    cam: { name: 'the camera buttons', icon: 'fit', at: 'right' },
    walk: { name: 'the walking menu', icon: 'walk', at: 'down' }
  };

  /* ---------- icons the shell does not have, same 24-unit stroke style ---------- */
  var EXTRA = {
    rotR: '<path d="M19.500 12a7.500 7.500 0 11-2.200-5.300M19.500 4v4h-4"/>',
    rotL: '<path d="M4.500 12a7.500 7.500 0 102.200-5.300M4.500 4v4h4"/>',
    moon: '<path d="M19.500 14.200A8 8 0 019.800 4.500a8 8 0 109.700 9.700z"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.600"/>',
    drops: '<circle cx="8" cy="9" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="12" cy="15.500" r="4"/>',
    pointer: '<path d="M6.500 3.500l11.500 8-5 1.300 2.900 5.700-2.300 1.200-2.900-5.700-4.200 3.500v-14z"/>'
  };
  function ico(name, size) {
    if (!EXTRA[name]) return ui.icon(name, size);
    var s = size || 16;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + EXTRA[name] + '</svg>';
  }
  /* the mark: a section marker, the drafting symbol for "the building is cut here" */
  function mark(size) {
    var s = size || 20;
    return '<svg class="hud-mark" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">'
      + '<circle class="hud-mark__ring" cx="12" cy="12" r="7.5"/><path class="hud-mark__fill" d="M4.500 12a7.500 7.500 0 0115 0z"/><path class="hud-mark__cut" d="M1 12h22"/></svg>';
  }
  /* a small person whose clothes carry the level color: the legend swatch and the avatar */
  function figure(level, size) {
    var w = size || 14, h = Math.round(w * 1.3), out = level === 'outside';
    return '<svg class="hud-fig ' + (out ? 'hud-fig--out' : 'lv-' + esc(level)) + '"' + (out ? ' style="--c:' + esc(OS.OUTSIDE.color) + '"' : '')
      + ' width="' + w + '" height="' + h + '" viewBox="0 0 20 26" aria-hidden="true">'
      + '<rect class="hud-fig__head" x="6.500" y="1" width="7" height="7" rx="2.200"/>'
      + '<path class="hud-fig__body" d="M3 25v-9.500A4.500 4.500 0 017.500 11h5a4.500 4.500 0 014.500 4.500V25z"/></svg>';
  }

  /* ---------- state ---------- */
  var R = {};                       // element references
  var S = {
    ready: false, sel: null, flow: null, showAll: false, menu: null, sheet: 'peek', start: false,
    coach: -1, prompt: null, hintOff: {}, lastInsets: '', dragPx: null,
    fold: true, away: {}, before: null, put: {},      // see "putting panels away"
    wfOpen: null                    // { deptId, wfId }: a workflow the engine asked to show (workflow:request)
  };
  var insetCache = null, insetAt = 0;
  var mounted = { wf: null, flow: null };
  function $(id) { return doc.getElementById(id); }
  function world() { return OS.world || null; }
  function state() { return OS.state || {}; }
  function touch() { return !!(OS.isTouch && OS.isTouch()); }
  function click() { return touch() ? 'Tap' : 'Click'; }
  function modeInfo(id) { for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i]; return MODES[0]; }
  function size() { return R.root ? R.root.getAttribute('data-size') : 'wide'; }
  function has(mod, fn) { return !!(OS[mod] && typeof OS[mod][fn] === 'function'); }
  function vis(el) { return !!(el && el.isConnected !== false && el.offsetParent !== null); }
  function onFoot() { return state().mode === 'walk'; }
  function shadowing() { return doc.body.classList.contains('is-shadowing'); }
  /* new contents take the place of the old ones under the keyboard: the button that was in focus has it again afterwards */
  function keepFocus(host, fn) {
    var a = doc.activeElement, k = a && a !== host && host.contains(a) && a.getAttribute('data-hud'), v = k ? a.getAttribute('data-v') : null; fn();
    if (!k || host.contains(doc.activeElement)) return;
    var n = host.querySelector('[data-hud="' + k + '"]' + (v != null ? '[data-v="' + v.replace(/["\\]/g, '\\$&') + '"]' : '')); if (n) safe(function () { n.focus({ preventScroll: true }); });
  }
  function safe(fn, fallback) { try { return fn(); } catch (e) { if (window.console) console.error('[hud]', e); return fallback; } }

  /* ---------- skeleton ---------- */
  function build() {
    var h = '';
    h += '<header class="hud-top" id="hud-top">'
      + '<div class="hud-bar hud-top__brand panel">'
      +   '<button type="button" class="hud-word" id="hud-wordmark" data-hud="start" title="Back to the start screen" aria-label="Cutaway. Back to the start screen">' + mark(20) + '<span class="hud-word__text">Cutaway</span></button>'
      +   '<i class="hud-bar__sep" aria-hidden="true"></i>'
      +   '<button type="button" class="hud-org" id="hud-org" data-hud="menu" data-v="org" aria-haspopup="true" aria-expanded="false">'
      +     '<span class="hud-org__text"><span class="hud-org__label" id="hud-org-label"></span><span class="hud-org__sub" id="hud-org-sub"></span></span>' + ico('chevDown', 14)
      +   '</button>' + ear('top')
      + '</div>'
      + '<div class="hud-bar hud-top__size panel"><div class="seg hud-size" id="hud-size" role="group" aria-label="Company size"></div></div>'
      + '<div class="hud-top__view"><div class="hud-bar panel"><div class="seg hud-modes" id="hud-modes" role="group" aria-label="View"></div></div>'
      +   '<div class="hud-filter panel" id="hud-filter" hidden><span class="hud-in" id="hud-filter-in"></span>' + ear('flows') + '</div></div>'
      + '<div class="hud-bar hud-top__tools panel">'
      +   '<button type="button" class="btn btn--ghost hud-tool hud-tool--chart" id="hud-chart" data-hud="chart" title="Org chart (O)">' + ico('chart') + '<span>Org chart</span></button>'
      +   '<span class="hud-slot" id="hud-atlas"></span>'
      +   '<span class="hud-slot" id="hud-buddy"></span>'
      +   '<div class="hud-badge" id="hud-badge"></div>'
      +   '<span class="hud-slot" id="hud-music"></span>'
      +   '<button type="button" class="btn btn--ghost btn--icon hud-tool" id="hud-quality" data-hud="menu" data-v="quality" aria-haspopup="true" aria-expanded="false" title="Speed and quality" aria-label="Speed and quality">' + ico('gauge', 18) + '</button>'
      +   '<button type="button" class="btn btn--ghost btn--icon hud-tool" id="hud-theme" data-hud="theme"></button>'
      +   '<button type="button" class="btn btn--ghost btn--icon hud-tool" id="hud-help" data-hud="help" title="Help (?)" aria-label="Help: show the hints and the short tour again">' + ico('question', 18) + '</button>'
      +   '<span class="hud-platform" id="hud-platform"><claude-people></claude-people><claude-comment></claude-comment><claude-share></claude-share></span>'
      +   '<button type="button" class="btn btn--ghost btn--icon hud-tool hud-tool--more" id="hud-more" data-hud="menu" data-v="more" aria-haspopup="true" aria-expanded="false" aria-label="More">' + ico('more', 18) + '</button>' + ear('top')
      + '</div>'
      + '</header>';

    h += '<nav class="hud-floors" id="hud-floors" aria-label="Floors"><div class="hud-floors__panel panel"><div class="hud-floors__list scroll" id="hud-floor-list"></div><div class="hud-floors__foot">' + ear('floors') + '<button type="button" class="btn btn--ghost btn--icon btn--sm hud-pin" data-hud="pin" data-v="floors" aria-pressed="false" title="Keep the floor names open" aria-label="Keep the floor names open">' + ico('pin', 14) + '</button></div></div></nav>';

    h += '<aside class="hud-card" id="hud-card" aria-label="Legend and details">' + ear('card', 'hud-ear--side') + '<div class="hud-card__panel panel">'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm hud-pin hud-pin--card" data-hud="pin" data-v="card" aria-pressed="false" title="Keep the company card open" aria-label="Keep the company card open">' + ico('pin', 14) + '</button>'
      + '<div class="hud-legend" id="hud-legend"><div class="hud-in"></div>' + ear('legend') + '</div>'
      + '<div class="hud-sheet" id="hud-sheet">'
      +   '<div class="hud-sheet__bar" id="hud-sheet-bar"><button type="button" class="hud-sheet__grab" id="hud-grab" data-hud="sheet" aria-label="Open the details" aria-expanded="false"><i></i><span class="hud-peek" id="hud-peek"></span></button><span class="hud-sheet__x" id="hud-sheet-x"></span>' + ear('card', '', 'down') + '</div>'
      +   '<div class="hud-body scroll" id="hud-body" tabindex="-1"></div>'
      + '</div></div></aside>';

    h += '<div class="hud-dock" id="hud-dock">'
      + '<div class="hud-hints" id="hud-hints"><div class="hud-lift panel" id="hud-lift" role="group" aria-label="Lift: pick a floor" hidden></div><div class="hud-flowkey panel" id="hud-flowkey" aria-label="What the colours of the workflow lines mean" hidden><span class="hud-in"></span>' + ear('key') + '</div><div class="hud-prompt" id="hud-prompt" role="status" hidden></div><div class="hud-hint panel" id="hud-hint" hidden><span class="hud-in"></span>' + ear('hint') + '</div></div>'
      + '<div class="hud-tracker" id="hud-tracker"></div>'
      + '</div>';

    h += '<div class="hud-view panel" id="hud-view" role="group" aria-label="Camera">'
      + CAMERA.map(function (c) { return '<button type="button" class="btn btn--ghost btn--icon" data-hud="cam" data-v="' + c.cmd + '" title="' + c.label + '" aria-label="' + c.label + '">' + (c.text ? '<b class="hud-view__t">' + c.text + '</b>' : ico(c.icon, 18)) + '</button>'; }).join('')
      + ear('cam') + '</div>';

    h += '<div class="hud-walk panel" id="hud-walk" role="group" aria-label="Moving">'
      + '<div class="hud-walk__who" id="hud-walk-who" role="group" aria-label="The person you picked" hidden>'
      + '<button type="button" class="btn btn--ghost" data-hud="walk-shadow">' + ico('users', 16) + '<span>Shadow</span><small class="hud-walk__k"><kbd>T</kbd></small></button>'
      + '<button type="button" class="btn btn--ghost" data-hud="walk-wf" aria-pressed="false">' + ico('route', 16) + '<span>Workflows</span><small class="hud-walk__k"><kbd>R</kbd></small></button></div>'
      + '<button type="button" class="btn btn--ghost" data-hud="walk-fly" aria-pressed="false" title="Fly: press Space twice. Then Space goes up and Shift goes down. With Walls on you fly up to the ceiling, with Walls off as high as you like. Touching the floor ends it, Space twice starts it again">' + ico('send', 16) + '<span>Fly</span><small class="hud-walk__k"><kbd>Space</kbd> twice</small></button>'
      + '<button type="button" class="btn btn--ghost" data-hud="walk-view" aria-pressed="true" title="First person: you see with your own eyes. Off: you see yourself from behind (F)">' + ico('eye', 16) + '<span>First person</span><small class="hud-walk__k"><kbd>F</kbd></small></button>'
      + '<button type="button" class="btn btn--ghost" data-hud="walk-follow" aria-pressed="true" title="Auto follow: when you stand still, you follow the person you are shadowing">' + ico('locate', 16) + '<span>Auto follow</span></button>'
      + '<button type="button" class="btn btn--ghost" data-hud="walk-lock" aria-pressed="true" title="Lock mouse: moving the mouse turns the view, as in a game. Esc lends you the cursor. Off: the cursor stays free and dragging turns the view (L)">' + ico('lock', 16) + '<span>Lock mouse</span><small class="hud-walk__k"><kbd>L</kbd></small></button>'
      + '</div>';
    h += '<div class="hud-menu panel" id="hud-menu" hidden></div>';
    h += '<div class="hud-coach" id="hud-coach" role="dialog" aria-label="Short tour" hidden></div><i class="hud-ring" id="hud-ring" hidden></i>';
    h += '<section class="hud-start" id="hud-start" aria-label="Start" hidden><div class="hud-start__panel panel" hidden></div></section>';
    R.root.innerHTML = h;

    ['top', 'org', 'size', 'modes', 'filter', 'chart', 'badge', 'quality', 'theme', 'help', 'more', 'floors', 'card', 'legend', 'sheet', 'grab', 'peek', 'body',
      'dock', 'hints', 'prompt', 'hint', 'tracker', 'view', 'menu', 'coach', 'ring', 'start', 'flowkey', 'lift'].forEach(function (k) { R[k] = $('hud-' + k); });
    R.floorList = $('hud-floor-list'); R.sheetX = $('hud-sheet-x'); R.sheetBar = $('hud-sheet-bar'); R.panel = R.card.querySelector('.hud-card__panel'); R.startPanel = R.start.firstElementChild; R.orgLabel = $('hud-org-label'); R.orgSub = $('hud-org-sub');

    // three layouts, and walking: on or off in whichever layout is showing
    R.modes.innerHTML = ['floor', 'stack', 'map'].map(function (id) {
      var m = modeInfo(id);
      return '<button type="button" data-hud="mode" data-v="' + m.id + '" aria-pressed="false" title="' + m.name + ': ' + m.what.toLowerCase() + ' (' + (MODES.indexOf(m) + 1) + ')">' + ico(m.icon) + '<span>' + m.name + '</span></button>';
    }).join('') + '<i class="hud-modes__sep" aria-hidden="true"></i>'
      + '<button type="button" class="hud-modes__walk" data-hud="mode" data-v="walk" aria-pressed="false" title="Walk: go inside on foot, in the layout that is showing. Press again to look from outside (3)">' + ico('walk') + '<span>Walk</span></button>'
      + '<button type="button" class="hud-modes__walls" data-hud="walls" aria-pressed="false" title="Walls: glass outer walls and ceilings on every floor. Walking inside starts with them. In All floors the building closes up into a tower. Off: the building cut open (5)">' + ico('building') + '<span>Walls</span></button>';
    R.size.innerHTML = sizeButtons();

    R.walk = $('hud-walk'); R.who = $('hud-walk-who'); R.walk.insertAdjacentHTML('beforeend', ear('walk'));
    if (has('Atlas', 'mount')) safe(function () { OS.Atlas.mount($('hud-atlas')); });
    if (has('Ask', 'mount')) safe(function () { OS.Ask.mount(R.top.querySelector('.hud-top__tools')); });
    if (has('Music', 'mount')) safe(function () { OS.Music.mount($('hud-music')); });
    if (has('Game', 'mountBadge')) safe(function () { OS.Game.mountBadge(R.badge); });
    if (has('Game', 'mountTracker')) safe(function () { OS.Game.mountTracker(R.tracker); });
    R.quest = R.tracker.querySelector('.gm-tracker-host'); if (R.quest) R.tracker.insertAdjacentHTML('beforeend', ear('quest', 'hud-ear--side'));
    R.chart.disabled = !has('OrgChart', 'open');
    R.quality.hidden = !OS.QUALITY;
  }
  function sizeButtons() {
    return OS.SIZES.map(function (s, i) {
      var n = (String(s.people).match(/[\d,]+/) || [''])[0];
      return '<button type="button" data-hud="size" data-v="' + i + '" aria-pressed="false" title="' + esc(s.name + ': ' + s.people) + '">' + esc(s.name) + (n ? '<span class="hud-size__n num">' + n + '</span>' : '') + '</button>';
    }).join('');
  }

  /* ---------- top bar ---------- */
  function renderTop() {
    var w = world(); if (!w) return;
    R.orgLabel.textContent = w.org.label;
    R.orgSub.innerHTML = '<span class="hud-org__co">' + esc(w.org.company) + '</span><span class="hud-org__sz">' + esc(w.org.sizeName || OS.SIZES[w.sizeIdx].name) + ' · ' + OS.fmtNum(w.staffCount) + ' people</span>';
    R.org.title = w.org.label + ': ' + w.org.company + '. Change the organization type';
    pressed(R.size, String(w.sizeIdx));
  }
  function pressed(group, value) {
    Array.prototype.forEach.call(group.querySelectorAll('[data-v]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === value ? 'true' : 'false'); });
  }
  /* ---------- the lift ----------
     Stepping into the lift, or in front of its doors, shows its floors. A click on one, or its number on the keyboard, starts
     the ride: js/render.js walks the player into the cabin, shuts the doors, and opens them again on that floor (R.rideLift).
     It keeps quiet after a ride until the player has stepped out, so that arriving does not ask again. */
  function liftOpen() { return !!S.lift; }
  function openLift() {
    var w = world(); if (!w || !R.lift || S.riding) return;
    var cur = state().floor, h = '<div class="hud-lift__head"><span class="kicker">Lift</span><span class="hud-lift__note">' + (touch() ? 'Pick a floor' : 'Click a floor, or press its number') + '</span>'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm" data-hud="lift-close" title="Close" aria-label="Close the floor list">' + ico('close', 14) + '</button></div><div class="hud-lift__list scroll">';
    w.floors.slice().reverse().forEach(function (f) {
      var here = f.index === cur;
      h += '<button type="button" class="hud-lift__f" data-hud="lift-go" data-v="' + f.index + '"' + (here ? ' disabled aria-current="true"' : '') + ' title="' + esc(floorName(f) + ': ' + f.name) + '">'
        + '<span class="hud-floor__label">' + esc(f.label) + '</span><span class="hud-lift__name">' + esc(f.name) + '</span><span class="hud-lift__here">' + (here ? 'You are here' : '') + '</span></button>';
    });
    S.lift = true; S.liftKeys = '';
    glide.open(R.lift, { fill: function () {
      R.lift.innerHTML = h + '</div>';
      R.lift.setAttribute('data-many', w.floors.length > 8 ? '1' : '0');      // a tall building: two columns, so that every floor is on show
      var here = R.lift.querySelector('[aria-current]'), list = R.lift.querySelector('.hud-lift__list');
      if (here && list && list.scrollHeight > list.clientHeight) list.scrollTop = here.offsetTop - list.offsetTop - list.clientHeight / 2 + here.offsetHeight / 2;
    } });
    renderPrompt(); layoutSoon();
  }
  function closeLift() {
    clearTimeout(S.liftKeyT); S.liftKeys = '';
    if (!S.lift) return;
    S.lift = false;
    glide.shut(R.lift, { done: function () { R.lift.innerHTML = ''; layoutSoon(); } });
    renderPrompt(); layoutSoon();
  }
  function rideLift(to) {
    var w = world(); if (!w || S.riding) return;
    to = OS.clamp(to | 0, 0, w.floors.length - 1); if (to === state().floor) return;
    function arrived() { S.riding = false; R.root.setAttribute('data-riding', '0'); renderPrompt(); }
    S.riding = true; S.liftQuiet = true; closeLift(); renderPrompt(); R.root.setAttribute('data-riding', '1');
    if (OS.Render.rideLift(to, { change: function () { OS.takeLift(to); }, done: arrived })) return;
    OS.takeLift(to); arrived();                                      // no cabin to be seen: straight there
  }
  /* a floor's number typed while the list is open: one digit, or two when the building has ten floors or more */
  function liftKey(k) {
    var w = world(), n = w ? w.floors.length : 0; if (!n) return false;
    if (k === 'g' || k === 'G') { rideLift(0); return true; }
    if (!(k >= '0' && k <= '9' && k.length === 1)) return false;
    clearTimeout(S.liftKeyT);
    S.liftKeys = (S.liftKeys || '') + k;
    var v = +S.liftKeys, more = n > 10 && S.liftKeys.length === 1 && v > 0 && v * 10 < n;      // could be the first digit of a two-digit floor
    if (more) S.liftKeyT = setTimeout(function () { var x = +S.liftKeys; S.liftKeys = ''; if (x < n) rideLift(x); }, 650);
    else { S.liftKeys = ''; if (v < n) rideLift(v); }
    return true;
  }

  /* the key to the colours of the workflow lines: shown while lines are coloured by something and are on screen */
  function renderFlowKey() {
    if (!R.flowkey) return;
    var st = state(), key = OS.Sat && OS.Sat.colorKey ? OS.Sat.colorKey() : [];
    var show = key.length > 0 && !S.start && (st.mode === 'map' || !!st.flowFilter) && !shadowing();
    glide.show(R.flowkey, show, { wide: 'both', done: layoutSoon, fill: function () {
      R.flowkey.firstElementChild.innerHTML = key.map(function (k) { return '<span class="hud-flowkey__i"><i style="background:' + esc(k.color) + '"></i>' + esc(k.name) + '</span>'; }).join('');
    } });
  }
  /* the Workflows button in the walk options: lit while documents are being shown, and its tooltip says which */
  function syncFlowsBtn() {
    var b = R.walk && R.walk.querySelector('[data-v="flows"]'); if (!b) return;
    var f = state().flowFilter, o = f ? filterInfo() : null;
    b.setAttribute('aria-pressed', f ? 'true' : 'false');
    b.title = f ? 'Workflows: showing ' + (o.kind ? o.kind.toLowerCase() + ' ' : '') + o.label + ', ' + OS.plural(o.n, 'document') + '. Click to change' : 'Workflows: choose which documents fly between the desks while you walk';
  }
  function syncMode() {
    var mode = state().mode || 'floor';
    var lay = mode === 'walk' ? ((OS.walkLayout && OS.walkLayout()) || 'floor') : mode;
    R.root.setAttribute('data-mode', mode); R.root.setAttribute('data-layout', lay);
    Array.prototype.forEach.call(R.modes.querySelectorAll('button'), function (b) { var v = b.getAttribute('data-v'), on = b.getAttribute('data-hud') === 'walls' ? !!(OS.walls && OS.walls()) : v === 'walk' ? mode === 'walk' : v === lay; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    syncFold(); syncFlowsBtn(); syncPins();
    glide.show(R.view, mode !== 'walk', { wide: 'both' }); glide.show(R.walk, mode === 'walk', { wide: 'both' });
    renderHint(); renderFilter(); syncAway(); layout();
  }
  function syncTheme() {
    var dark = OS.theme() === 'dark';
    R.theme.innerHTML = ico(dark ? 'sun' : 'moon', 18);
    R.theme.title = R.theme.ariaLabel = dark ? 'Switch to the light theme' : 'Switch to the dark theme';
    R.theme.setAttribute('aria-label', R.theme.title);
  }

  /* ---------- legend: always there ---------- */
  function renderLegend() {
    var w = world(); if (!w) return;
    var counts = {}, inside = 0, away = 0;
    w.people.forEach(function (p) {
      if (p.outside) { if (p.atSite) away++; else inside++; }
      else counts[p.level] = (counts[p.level] || 0) + 1;
    });
    var rows = OS.LEVELS.map(function (l) {
      var n = counts[l.id] || 0;
      return '<li class="hud-lg' + (n ? '' : ' is-zero') + '" data-level="' + l.id + '" title="' + esc(l.name + ': ' + OS.plural(n, 'person', 'people') + ' in the building') + '">' + figure(l.id, 13) + '<span class="hud-lg__name">' + esc(l.name) + '</span><span class="hud-lg__n num">' + n + '</span></li>';
    });
    rows.push('<li class="hud-lg hud-lg--out' + (inside ? '' : ' is-zero') + '" data-level="outside" title="' + esc(OS.OUTSIDE.name + ': ' + OS.plural(inside, 'visitor') + ' in the building, ' + away + ' more at their own sites') + '">' + figure('outside', 13) + '<span class="hud-lg__name">' + esc(OS.OUTSIDE.name) + '</span><span class="hud-lg__n num">' + inside + '</span></li>');
    var bar = OS.LEVELS.map(function (l) { var n = counts[l.id] || 0; return n ? '<i class="lv-' + l.id + '" style="flex-grow:' + n + '"></i>' : ''; }).join('');
    R.legend.firstElementChild.innerHTML = '<div class="hud-legend__head"><span class="kicker">Who is who</span><span class="hud-legend__total num">' + OS.fmtNum(w.staffCount) + ' people</span></div>'
      + '<p class="hud-legend__note">The color of the clothes shows the level.</p>'
      + '<div class="hud-legend__bar" aria-hidden="true">' + bar + '</div>'
      + '<ul class="hud-legend__list">' + rows.join('') + '</ul>';
    markLegend();
  }
  function markLegend() {
    var w = world(), p = w && S.sel != null ? w.people[S.sel] : null, lv = p ? p.level : null;
    R.legend.classList.toggle('has-sel', !!lv);
    Array.prototype.forEach.call(R.legend.querySelectorAll('.hud-lg'), function (li) { li.classList.toggle('is-on', li.getAttribute('data-level') === lv); });
  }

  /* ---------- card body ---------- */
  function unmount() {
    ['wf', 'flow'].forEach(function (k) { var m = mounted[k]; mounted[k] = null; if (m && m.destroy) safe(function () { m.destroy(); }); });
  }
  function selected() { var w = world(); return w && S.sel != null ? w.people[S.sel] || null : null; }
  /* the card glides from the height it has to the height of what comes in. A card that goes away takes its contents along. */
  function renderBody(keepScroll) {
    var away = isAway('card'), draw = function () { drawBody(keepScroll); };
    if (size() === 'narrow' || (away && R.panel.hidden)) { draw(); return; }
    if (away) { S.put.card = true; R.root.setAttribute('data-cardaway', '1'); glide.shut(R.panel, { wide: true, done: function () { draw(); layoutSoon(); } }); }
    else if (R.panel.hidden || glide.state(R.panel) === 'shut') { S.put.card = false; R.root.setAttribute('data-cardaway', '0'); glide.open(R.panel, { wide: true, fill: draw, done: layoutSoon }); }
    else glide.change(R.panel, draw);
  }
  function drawBody(keepScroll) {
    var w = world(); if (!w) return;
    var top = R.body.scrollTop;
    unmount();
    var p = selected(), req = request(), apart = !!req && !(p && !p.outside && p.deptId === req.deptId);
    R.body.innerHTML = (S.flow ? flowHtml() : '') + (apart ? requestHtml(w.deptById[req.deptId]) : '')
      + (p ? (p.outside ? outsideHtml(p, apart) : staffHtml(p, apart)) : orgHtml());
    R.root.setAttribute('data-sel', p ? (p.outside ? 'outside' : 'staff') : 'none');
    R.root.setAttribute('data-card', p || S.flow || req ? 'detail' : 'org');      // 'org': only the company overview, which the folded walk view leaves out
    R.body.scrollTop = keepScroll ? top : 0;       // before the modules mount: a requested workflow scrolls itself into view
    mount(p, req, apart);
    if (has('Ask', 'decorate')) safe(function () { OS.Ask.decorate(R.body, p, req); });
    renderPeek(p);
    markLegend();
    syncEar('card');
    var name = R.body.querySelector('.hud-about .hud-sub');         // the short company card ends under the company's trade, wherever that is
    if (name && name.offsetHeight) R.root.style.setProperty('--hud-short-h', Math.ceil(name.getBoundingClientRect().bottom - name.closest('.hud-about').getBoundingClientRect().top + 13) + 'px');
  }
  /* the workflow the engine asked for, while its department still exists */
  function request() { var w = world(), q = S.wfOpen; return w && q && w.deptById[q.deptId] && w.workflows[q.wfId] ? q : null; }
  function wfTitle(d) { return 'How ' + esc(d.name) + ' works: by hand and with AI'; }
  function requestHtml(d) {
    return '<div class="hud-sec hud-wf"><div class="hud-wf__head"><h3 class="hud-wf__title">' + wfTitle(d) + '</h3>'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm hud-x" data-hud="wf-close" aria-label="Close these workflows">' + ico('close', 16) + '</button></div>'
      + '<div class="hud-mount" id="hud-wf"></div></div>';
  }
  function closeBtn() {
    return '<button type="button" class="btn btn--ghost btn--icon hud-x" data-hud="close" title="Close (Esc)" aria-label="Close and clear the selection">' + ico('close', 18) + '</button>';
  }
  function stat(value, label, tone) {
    return '<div class="hud-stat' + (tone ? ' hud-stat--' + tone : '') + '"><dt class="hud-stat__k">' + esc(label) + '</dt><dd class="hud-stat__v num">' + esc(value) + '</dd></div>';
  }
  /* average saving across every workflow in the building, weighted by how many each department has */
  function avgSaving() {
    var w = world(), sum = 0, n = 0;
    if (has('Workflows', 'summary')) {
      w.depts.forEach(function (d) { var s = safe(function () { return OS.Workflows.summary(d.id); }); if (s && s.count) { sum += s.avgPct * s.count; n += s.count; } });
    } else {
      Object.keys(w.workflows).forEach(function (id) { var wf = w.workflows[id].wf; if (wf.saving && isFinite(wf.saving.pct)) { sum += wf.saving.pct; n++; } });
    }
    return n ? Math.round(sum / n) : null;
  }
  function orgHtml() {
    var w = world(), o = w.org, avg = avgSaving();
    var h = '<div class="hud-sec hud-about">'
      + '<div class="kicker">' + esc(o.label) + ' · ' + esc(o.sizeName || OS.SIZES[w.sizeIdx].name) + '</div>'
      + '<h2 class="hud-title">' + esc(o.company) + '</h2>'
      + '<div class="hud-sub">' + esc(o.sector) + '</div>'
      + '<p class="hud-text">' + esc(o.summary) + '</p></div>';
    if (o.valueChain && o.valueChain.length) {
      h += '<div class="hud-sec"><div class="kicker">How the work flows, start to finish</div><ol class="hud-chain">'
        + o.valueChain.map(function (s, i) { return '<li><span class="hud-chain__n num">' + (i + 1) + '</span><span class="hud-chain__t">' + esc(s) + '</span></li>'; }).join('') + '</ol></div>';
    }
    h += '<div class="hud-sec hud-sec--flush"><dl class="hud-stats">'
      + stat(OS.fmtNum(w.staffCount), 'People') + stat(w.floors.length, w.floors.length === 1 ? 'Floor' : 'Floors') + stat(w.depts.length, 'Departments')
      + stat(Object.keys(w.workflows).length, 'Workflows') + stat(w.stakeholders.length, 'Outside parties')
      + (avg != null ? stat('-' + avg + '%', 'Time with AI, est.', 'good') : '')
      + '</dl></div>';
    h += '<div class="hud-sec"><p class="hud-cue">' + ico('pointer', 18) + '<span><b>' + click() + ' anyone in the building.</b> You will see what they are doing right now, who they report to and how their department works.</span></p></div>';
    return h;
  }
  /* title-block cells under a name: a small label over a value, hairlines between */
  function fact(label, valueHtml, wide) { return '<div class="hud-fact' + (wide ? ' hud-fact--wide' : '') + '"><dt>' + label + '</dt><dd>' + valueHtml + '</dd></div>'; }
  function deptLink(d) { return '<button type="button" class="hud-link" data-dept="' + esc(d.id) + '" title="Go to ' + esc(d.name) + '"><span>' + esc(d.name) + '</span></button>'; }
  function floorName(f) { return f ? (f.index === 0 ? 'Ground floor' : 'Floor ' + f.label) : ''; }
  function floorShort(f) { return f ? (f.index === 0 ? 'Ground' : f.label) : ''; }
  function nowHtml(p) {
    var a = ACTIVITY[p.activity] ? p.activity : 'working';
    return '<div class="hud-sec hud-now"><div class="hud-row"><span class="kicker">Doing right now</span><span class="hud-state hud-state--' + a + '" id="hud-state"><i></i>' + ACTIVITY[a] + '</span></div>'
      + '<p class="hud-now__task" id="hud-task" aria-live="polite">' + esc(p.task || 'Between two tasks') + '</p></div>';
  }
  function reportsHtml(p) { return '<div class="hud-sec hud-rel" id="hud-reports">' + reportsIn(p) + '</div>'; }
  function reportsIn(p) {
    var w = world(), n = p.reports.length;
    if (!n) return '<div class="kicker">Direct reports</div><p class="hud-none">None. Nobody reports to ' + esc(p.first) + '.</p>';
    var list = S.showAll ? p.reports : p.reports.slice(0, 6);
    return '<div class="hud-row"><span class="kicker">Direct reports</span><span class="hud-count num">' + n + '</span></div>'
      + '<div class="hud-people">' + list.map(function (id) { return ui.personLink(w.people[id]); }).join('') + '</div>'
      + (n > 6 ? '<button type="button" class="btn btn--sm hud-all" data-hud="reports-all" aria-expanded="' + (S.showAll ? 'true' : 'false') + '">' + (S.showAll ? 'Show the first six' : 'Show all ' + n) + ico(S.showAll ? 'chevUp' : 'chevDown', 13) + '</button>' : '');
  }
  /* blue collar: work done mainly with the hands or with equipment. White collar: office, professional or clinical work */
  function collarTag(p) {
    var c = OS.collarOf ? OS.collarOf(p) : null; if (!c) return '';
    return '<span class="hud-collar" data-collar="' + c + '" title="' + (c === 'blue' ? 'Blue collar: work done mainly with the hands or with equipment' : 'White collar: office, professional or clinical work') + '">'
      + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 9L6 4L3 9l5 8l4-8zM12 9l6-5l3 5l-5 8l-4-8z"/></svg>'
      + (c === 'blue' ? 'Blue collar' : 'White collar') + '</span>';
  }
  /* the name of the line or the document under the cursor: what it is, from whom to whom, in which workflow */
  Hud.flowTip = function (flow, x, y) {
    var t = R.tip; if (!t) return;
    if (!flow || S.menu || shadowing()) { if (!t.hidden) glide.shut(t, { fade: true, ms: 120 }); S.tipId = null; return; }
    if (S.tipId !== flow.id) {
      var w = world(), a = w.people[flow.fromId], b = w.people[flow.toId], e = w.workflows[flow.wfId];
      S.tipId = flow.id;
      t.innerHTML = '<b>' + esc(flow.doc) + '</b><span>' + esc(a ? a.title : 'Somebody') + ' to ' + esc(b ? b.title : 'somebody') + '</span>' + (e ? '<i>' + esc(e.wf.name) + '</i>' : '');
    }
    glide.open(t, { fade: true, ms: 120 });
    var W = R.root.clientWidth, H = R.root.clientHeight, tw = t.offsetWidth, th = t.offsetHeight;
    t.style.left = Math.round(Math.max(8, Math.min(W - tw - 8, x + 16 + tw > W - 8 ? x - tw - 12 : x + 16))) + 'px';
    t.style.top = Math.round(Math.max(8, Math.min(H - th - 8, y + 18 + th > H - 8 ? y - th - 12 : y + 18))) + 'px';
  };
  function staffHtml(p, apart) {
    var w = world(), d = w.deptById[p.deptId], mgr = p.managerId != null ? w.people[p.managerId] : null, f = w.floors[p.floor];
    var role = p.id === w.topId ? 'Employee · top executive' : p.isExec ? 'Employee · executive' : p.isHead ? 'Employee · head of department' : p.isLead ? 'Employee · team lead' : 'Employee';
    var h = '<div class="hud-sec hud-id">'
      + '<div class="hud-id__fig">' + figure(p.level, 28) + '</div>'
      + '<div class="hud-id__main"><div class="kicker">' + role + '</div><h2 class="hud-title">' + esc(p.name) + '</h2><div class="hud-sub">' + esc(p.title) + '</div>' + collarTag(p) + '</div>'
      + closeBtn() + '</div>'
      + '<dl class="hud-facts">' + fact('Level', '<i class="lvdot lv-' + esc(p.level) + '"></i>' + esc(OS.level(p.level).name))
      + (d ? fact('Department', deptLink(d), true) : '') + (f ? fact('Floor', esc(floorShort(f))) : '') + '</dl>';
    var pot = OS.Potential && OS.Potential.get ? OS.Potential.get(w.org.id, p.roleId) : null;
    if (pot) {
      h += '<dl class="hud-facts hud-facts--pay">'
        + fact('Pay in Portugal', '<span class="num">' + esc(OS.fmtSalary(pot.salary)) + '</span><span class="hud-rough">a year' + (pot.estimated ? ', rough' : ', est.') + '</span>', true)
        + fact('AI could take', '<span class="num">' + esc(OS.fmtNum(pot.hours)) + ' h a week</span><span class="hud-rough">' + Math.round(pot.pct * 100) + '%</span>', true) + '</dl>';
    }
    if (p.isYou) h += '<div class="hud-sec hud-you">' + ico('flag', 16) + '<span><b>' + esc(p.youNote || 'Your future seat') + '.</b> This is the position you are heading for. Shadow it to see the job from the inside.</span></div>';
    var hlOn = !!(OS.highlighted && OS.highlighted() === p.id);
    h += '<div class="hud-sec hud-shadow"><button type="button" class="btn btn--primary hud-shadow__btn" data-hud="shadow"' + (has('Shadow', 'start') ? '' : ' disabled') + '>' + ico('users', 17) + 'Shadow ' + esc(p.first) + '</button>'
      + (p.outside ? '' : '<button type="button" class="btn hud-shadow__hl" data-hud="highlight" aria-pressed="' + (hlOn ? 'true' : 'false') + '" title="Everything turns to glass except ' + esc(p.first) + ', the documents to and from ' + esc(p.first) + ', the people at the other end and what they work at. Click again to end it.">' + ico('route', 16) + 'Highlight workflows</button>')
      + '<p class="hud-shadow__note">' + esc(p.first) + ' walks you through the job, shows the laptop and explains what slows the work down.</p></div>';
    h += nowHtml(p);
    h += '<div class="hud-sec hud-rel"><div class="kicker">Reports to</div>'
      + (mgr ? '<div class="hud-people hud-people--boss">' + ui.personLink(mgr) + '</div>' : '<p class="hud-none">Nobody. ' + esc(p.first) + ' is the top executive.</p>') + '</div>';
    h += reportsHtml(p);
    h += '<div class="hud-sec hud-actions"><button type="button" class="btn" data-hud="find">' + ico('locate') + 'Find in building</button>'
      + '<button type="button" class="btn" data-hud="chart"' + (has('OrgChart', 'open') ? '' : ' disabled') + '>' + ico('chart') + 'Org chart</button></div>';
    if (d && !apart) h += '<div class="hud-sec hud-wf"><div class="hud-wf__head"><h3 class="hud-wf__title">' + wfTitle(d) + '</h3></div><div class="hud-mount" id="hud-wf"></div></div>';
    return h;
  }
  function outsideHtml(p, apart) {
    var w = world(), sh = w.stakeholderById[p.stakeholderId], d = p.deptId ? w.deptById[p.deptId] : null, f = p.floor >= 0 ? w.floors[p.floor] : null;
    var kind = sh ? OS.SH_KINDS[sh.kind] || sh.kind : '';
    var visiting = !p.atSite && !!d;
    var h = '<div class="hud-sec hud-id">'
      + '<div class="hud-id__fig">' + figure('outside', 28) + '</div>'
      + '<div class="hud-id__main"><div class="kicker">' + esc(OS.OUTSIDE.name) + ' · not an employee</div><h2 class="hud-title">' + esc(p.name) + '</h2><div class="hud-sub">' + esc(sh ? sh.name : p.title) + '</div>' + collarTag(p) + '</div>'
      + closeBtn() + '</div>'
      + '<dl class="hud-facts">' + (kind ? fact('Kind', esc(kind)) : '')
      + (visiting ? fact('Visiting', deptLink(d), true) + fact('Floor', esc(floorShort(f)))
        : fact('Where', 'At ' + esc(SITES[sh && sh.site] || 'their own site'), true) + fact('In the building', 'No'))
      + '</dl>';
    h += nowHtml(p);
    h += '<div class="hud-sec hud-rel"><div class="kicker">Where</div><p class="hud-where">'
      + (visiting ? 'Inside the building, ' + esc(PLACES[p.place] || 'with the team') + ' on ' + esc(floorName(f).toLowerCase()) + ', as a visitor to ' + esc(d.name) + '.'
        : 'At ' + esc(SITES[sh && sh.site] || 'their own site') + ', outside the building. ' + esc(w.org.company) + ' reaches them by document.') + '</p></div>';
    h += '<div class="hud-sec hud-actions"><button type="button" class="btn" data-hud="find">' + ico('locate') + (p.atSite ? 'Find on the map' : 'Find in building') + '</button></div>';
    if (sh && !apart) h += '<div class="hud-sec hud-wf"><div class="hud-wf__head"><h3 class="hud-wf__title">Documents with ' + esc(w.org.company) + '</h3></div><div class="hud-mount" id="hud-wf"></div></div>';
    return h;
  }
  function flowHtml() {
    return '<div class="hud-sec hud-flow"><button type="button" class="btn btn--ghost btn--icon hud-x hud-flow__x" data-hud="flow-close" title="Close this document" aria-label="Close this document">' + ico('close', 18) + '</button>'
      + '<div class="hud-mount" id="hud-flow"></div></div>';
  }
  /* plain versions, used only when js/ui/workflows.js is not loaded */
  function plainDept(d) {
    if (!d.workflows.length) return '<p class="hud-none">No workflows recorded for this department.</p>';
    return '<ul class="hud-plain">' + d.workflows.map(function (wf) {
      return '<li><b>' + esc(wf.name) + '</b><span class="hud-plain__row"><span>By hand ' + esc(OS.fmtTime(wf.manual && wf.manual.time)) + '</span><span>With AI ' + esc(OS.fmtTime(wf.ai && wf.ai.time)) + '</span>'
        + (wf.saving ? '<span class="chip chip--good num">-' + esc(wf.saving.pct) + '%</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }
  function plainStakeholder(sh) {
    var w = world(), docs = [], seen = {};
    sh.flows.forEach(function (id) { var f = w.flows[id]; if (f && !seen[f.doc]) { seen[f.doc] = 1; docs.push(f); } });
    return '<p class="hud-text">' + esc(sh.about) + '</p>' + (docs.length ? '<ul class="hud-plain">' + docs.map(function (f) {
      return '<li><b>' + esc(f.doc) + '</b><span class="hud-plain__row"><span>' + (f.fromRef === sh.id ? 'Sends it to' : 'Receives it from') + '</span>' + ui.refLink(f.fromRef === sh.id ? f.toRef : f.fromRef) + '</span></li>';
    }).join('') + '</ul>' : '<p class="hud-none">No documents at this company size.</p>');
  }
  function plainFlow(f) {
    var w = world();
    return '<div class="hud-plainflow"><div class="kicker">Document in transit</div><h3 class="hud-title hud-title--sm">' + esc(f.doc) + '</h3><p class="hud-text">' + esc(f.what) + '</p>'
      + '<div class="hud-people">' + ui.personLink(w.people[f.fromId]) + ui.personLink(w.people[f.toId]) + '</div>'
      + '<p class="hud-none">Part of ' + esc(f.wfName) + '.</p></div>';
  }
  function mount(p, req, apart) {
    var w = world(), el;
    if (S.flow && (el = $('hud-flow'))) {
      if (has('Workflows', 'renderFlow')) mounted.flow = safe(function () { return OS.Workflows.renderFlow(el, S.flow); });
      if (!mounted.flow && !el.firstChild) el.innerHTML = plainFlow(S.flow);
    }
    el = $('hud-wf');
    if (!el) return;
    if (apart || !p) {
      var rd = w.deptById[req.deptId];
      if (has('Workflows', 'renderDept')) mounted.wf = safe(function () { return OS.Workflows.renderDept(el, rd.id, { openWfId: req.wfId, heading: false }); });
      if (!mounted.wf && !el.firstChild) el.innerHTML = plainDept(rd);
    } else if (p.outside) {
      var sh = w.stakeholderById[p.stakeholderId];
      if (has('Workflows', 'renderStakeholder')) mounted.wf = safe(function () { return OS.Workflows.renderStakeholder(el, sh.id); });
      if (!mounted.wf && !el.firstChild) el.innerHTML = plainStakeholder(sh);
    } else {
      var d = w.deptById[p.deptId];
      if (has('Workflows', 'renderDept')) mounted.wf = safe(function () { return OS.Workflows.renderDept(el, d.id, req ? { openWfId: req.wfId, heading: false } : { heading: false }); });
      if (!mounted.wf && !el.firstChild) el.innerHTML = plainDept(d);
    }
  }
  /* the one line a phone shows while the sheet is down */
  function renderPeek(p) {
    var w = world();
    R.peek.innerHTML = p
      ? figure(p.level, 15) + '<span class="hud-peek__t"><b>' + esc(p.name) + '</b><span>' + esc(p.outside ? (w.stakeholderById[p.stakeholderId] || {}).name || p.title : p.title) + '</span></span>'
      : mark(18) + '<span class="hud-peek__t"><b>' + esc(w.org.company) + '</b><span>' + click() + ' anyone in the building</span></span>';
    R.sheetX.innerHTML = p ? closeBtn() : '';
  }
  function refreshTask(id) {
    var p = selected(); if (!p || p.id !== id) return;
    var t = $('hud-task'), s = $('hud-state'); if (!t) return;
    var a = ACTIVITY[p.activity] ? p.activity : 'working';
    t.textContent = p.task || 'Between two tasks';
    t.classList.remove('is-new'); void t.offsetWidth; t.classList.add('is-new');
    if (s) { s.className = 'hud-state hud-state--' + a; s.innerHTML = '<i></i>' + ACTIVITY[a]; }
  }

  /* ---------- floor picker ---------- */
  function renderFloors() {
    var w = world(); if (!w) return;
    var cur = state().floor, h = '';
    w.floors.slice().reverse().forEach(function (f) {
      var n = f.staff.length + f.visitors.length;
      var title = floorName(f) + ': ' + f.name + '. ' + OS.plural(f.staff.length, 'person', 'people') + (f.visitors.length ? ' and ' + OS.plural(f.visitors.length, 'visitor') : '') + '.';
      h += '<button type="button" class="hud-floor" data-hud="floor" data-v="' + f.index + '" aria-pressed="' + (f.index === cur ? 'true' : 'false') + '" title="' + esc(title) + '" aria-label="' + esc(title) + '">'
        + '<span class="hud-floor__label">' + esc(f.label) + '</span>'
        + '<span class="hud-floor__name">' + f.deptIds.map(function (id) { return '<span>' + esc(w.deptById[id].name) + '</span>'; }).join('') + '</span>'
        + '<span class="hud-floor__n num">' + n + '</span></button>';
    });
    R.floorList.innerHTML = h;
    syncEar('floors');
  }
  function syncFloor() {
    syncEar('floors');
    pressed(R.floorList, String(state().floor));
    var on = R.floorList.querySelector('[aria-pressed="true"]');
    if (on && on.scrollIntoView && R.floorList.scrollHeight > R.floorList.clientHeight) on.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- hint bar and walk prompt ---------- */
  /* the walk view with its panels folded says only what a newcomer cannot guess; ? gives the long version back */
  var LOOK_LOCK = 'The mouse turns the view: <kbd>Esc</kbd> lends you the cursor, a step or a click on the scene locks the mouse again, <kbd>L</kbd> switches the lock off and on.', LOOK_DRAG = 'Drag to look around, <kbd>L</kbd> locks the mouse.';
  var FOLD_LOCK = 'the mouse looks around, <kbd>Esc</kbd> switches between looking and the cursor', FOLD_DRAG = 'drag to look around, <kbd>L</kbd> locks the mouse';
  function mouseLocks() { return !(OS.Cam && OS.Cam.walkState) || OS.Cam.walkState().mouseLook; }      // off by choice, or because the browser keeps the cursor
  var FOLD_HINT = '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk, {look}. Click a person to meet them, <kbd>/</kbd> finds somebody to shadow. <kbd>H</kbd> panels, <kbd>?</kbd> all keys.';
  var FOLD_TOUCH = 'Stick to walk, push it past the rim to run. Up twice flies. Drag to look, tap a person to talk.';
  function renderHint() {
    var m = modeInfo(state().mode), lock = S.hintLock = mouseLocks(), off = isAway('hint');
    var text = S.fold && onFoot() ? (touch() ? FOLD_TOUCH : FOLD_HINT.replace('{look}', lock ? FOLD_LOCK : FOLD_DRAG)) : touch() ? m.touch : m.hint.replace('{look}', lock ? LOOK_LOCK : LOOK_DRAG);
    if (!R.hint.hidden && S.hintIs === m.id + off + text) return;
    S.hintIs = m.id + off + text; S.put.hint = off;
    glide.show(R.hint, true, { wide: 'both', ghost: off && R.hint.getAttribute('data-away') !== '1', done: layoutSoon, fill: function () {
      R.hint.setAttribute('data-away', off ? '1' : '0');
      R.hint.firstElementChild.innerHTML = '<span class="kicker hud-hint__mode">' + m.name + '</span><span class="hud-hint__text">' + text + '</span>';
    } });
    syncEar('hint');
  }
  /* on foot, with somebody picked: two more buttons in the walking menu, each with its key, so that they work with the mouse locked too */
  function whoWalks() { var p = selected(); return p && state().mode === 'walk' && !S.start && !doc.body.classList.contains('is-shadowing') && !doc.body.classList.contains('is-laptop') ? p : null; }
  function lit() { return !!(OS.Render && OS.Render.xray && OS.Render.xray()); }
  function escLocks() { return lit() && state().mode === 'walk' && !doc.body.classList.contains('is-shadowing') && !!OS.camera && !touch() && mouseLocks(); }
  function renderWho() {
    var p = whoWalks(), x = R.card && R.card.querySelector('.hud-x');
    if (x) x.title = escLocks() ? 'Close' : 'Close (Esc)';
    if (p) {
      var bs = R.who.querySelector('[data-hud="walk-shadow"]'), bf = R.who.querySelector('[data-hud="walk-wf"]'), on = !!(OS.highlighted && OS.highlighted() === p.id);
      bs.title = 'Shadow ' + p.first + ': hear about the job from the person who does it (T)'; bs.setAttribute('aria-label', 'Shadow ' + p.first);
      if (R.who.hidden) bf.hidden = !!p.outside; else glide.show(bf, !p.outside);
      bf.setAttribute('aria-pressed', on ? 'true' : 'false'); bf.setAttribute('aria-label', 'Workflows of ' + p.first);
      bf.title = on ? 'Everything back to normal (R)' : 'The workflows of ' + p.first + ' light up, everything else turns to glass that you can walk through (R)';
    }
    if (!!p !== !R.who.hidden || glide.state(R.who)) glide.show(R.who, !!p, { wide: getComputedStyle(R.walk).flexDirection === 'row', done: layoutSoon });
  }
  function shadowPicked() { var p = whoWalks(); if (p && OS.shadow) OS.shadow(p.id); }
  function flowsOfPicked() { var p = whoWalks(); if (p && !p.outside && OS.highlightPerson && OS.highlightPerson(p.id) && OS.camera) OS.camera('capture'); }      // lit up: the mouse goes back to looking around
  /* what E does here; not while the lift shows its floors or is on its way */
  function renderPrompt() {
    glide.show(R.prompt, !!S.prompt && !S.lift && !S.riding, { done: layoutSoon, fill: function () {
      R.prompt.innerHTML = esc(S.prompt).replace(/\b(Press|Hold|Tap) ([A-Z][a-z]*|[A-Z])\b/, function (m, verb, key) { return verb + ' <kbd>' + key + '</kbd>'; });
    } });
  }

  /* ---------- satellite filter ---------- */
  function filterInfo() {
    var w = world(), f = state().flowFilter, o = { kind: '', label: 'All documents', n: w.flows.length };
    if (!f) return o;
    if (f.none) { o.kind = 'None'; o.label = 'No workflows'; o.n = 0; o.sub = 'no lines, no documents'; o.kicker = 'Workflows hidden'; }
    else if (f.all) { o.kind = 'All'; o.label = 'workflows'; }
    else if (f.flowId != null && w.flows[f.flowId]) { var fl0 = w.flows[f.flowId], pa0 = w.people[fl0.fromId], pb0 = w.people[fl0.toId]; o.kind = 'Document'; o.label = fl0.doc; o.n = 1; o.sub = (pa0 ? pa0.title : 'Somebody') + ' to ' + (pb0 ? pb0.title : 'somebody'); }
    else if (f.doc != null) {
      var df = w.flows.filter(function (x) { return x.doc === f.doc; }), d0 = df[0], dA = d0 && w.people[d0.fromId], dB = d0 && w.people[d0.toId];
      o.kind = 'Document'; o.label = f.doc; o.n = df.length; o.sub = df.length === 1 ? (dA ? dA.title : 'Somebody') + ' to ' + (dB ? dB.title : 'somebody') : OS.plural(df.length, 'hand-off');
    }
    else if (f.find != null) { o.kind = 'Search'; o.kicker = 'Everything called'; o.label = '\u201C' + f.find + '\u201D'; o.n = w.flows.filter(function (x) { return OS.Sat.finds(x, f.find); }).length; }
    else if (f.stage) { o.kind = 'Stage'; o.label = ((OS.Sat.STAGES || []).filter(function (x) { return x.id === f.stage; })[0] || { name: f.stage }).name; o.n = w.flows.filter(function (x) { return x.stage === f.stage; }).length; }
    else if (f.level) { o.kind = 'Level'; o.label = OS.level(f.level).name; o.n = w.flows.filter(function (x) { var a = w.people[x.fromId], b = w.people[x.toId]; return (a && !a.outside && a.level === f.level) || (b && !b.outside && b.level === f.level); }).length; }
    else if (f.shId) { var sh0 = (w.stakeholders || []).filter(function (x) { return x.id === f.shId; })[0]; o.kind = 'Stakeholder'; o.label = sh0 ? sh0.name : f.shId; o.n = w.flows.filter(function (x) { return x.fromRef === f.shId || x.toRef === f.shId; }).length; }
    else if (f.deptOf && w.deptById[f.deptOf]) { o.kind = 'Department'; o.label = w.deptById[f.deptOf].name; o.n = w.flows.filter(function (x) { var a = w.people[x.fromId], b = w.people[x.toId]; return (a && a.deptId === f.deptOf) || (b && b.deptId === f.deptOf); }).length; o.sub = OS.plural(o.n, 'document') + ' in and out'; }
    else if (f.deptId && w.deptById[f.deptId]) { o.kind = 'Department'; o.label = w.deptById[f.deptId].name; o.n = w.flows.filter(function (x) { return x.deptId === f.deptId; }).length; }
    else if (f.wfId && w.workflows[f.wfId]) { o.kind = 'Workflow'; o.label = w.workflows[f.wfId].wf.name; o.n = w.workflows[f.wfId].flows.length; }
    else if (f.floor != null && w.floors[f.floor]) { o.kind = 'Floor'; o.label = floorName(w.floors[f.floor]) + ': ' + w.floors[f.floor].name; o.n = w.flows.filter(function (x) { return OS.Sat.onFloor(x, f.floor); }).length; }
    else if (f.personId != null && w.people[f.personId]) { o.kind = 'Person'; o.label = w.people[f.personId].name; o.n = w.flows.filter(function (x) { return x.fromId === f.personId || x.toId === f.personId; }).length; }
    return o;
  }
  /* The Workflows bar hangs under the view switch in every view. It always carries the Workflows button; on the satellite
     map, and whenever some documents are singled out, it also says which, with a cross that ends it. */
  function renderFilter() {
    var w = world(), mode = state().mode;
    if (!w || S.start || shadowing()) { glide.shut(R.filter, { wide: 'both' }); return; }
    var o = filterInfo(), f = state().flowFilter, map = mode === 'map', say = map || !!f;
    var h = (say ? '<span class="hud-filter__what"><span class="kicker">' + (o.kicker || (o.kind ? 'Showing ' + o.kind.toLowerCase() : 'Showing')) + '</span><span class="hud-filter__name"><b>' + esc(o.label) + '</b>' + (o.sub ? '' : '<span class="hud-filter__n num">' + OS.plural(o.n, 'document') + '</span>') + '</span>'
        + (o.sub ? '<span class="hud-filter__sub">' + esc(o.sub) + '</span>' : '') + '</span>'
        + (o.kind ? '<button type="button" class="btn btn--ghost btn--icon btn--sm" data-hud="filter-clear" title="' + (f && f.flowId != null ? 'Back to what was shown before' : map ? 'Show all documents' : 'Stop showing these documents') + '" aria-label="Stop showing these documents">' + ico('close', 14) + '</button>' : '') : '')
      + '<button type="button" class="btn btn--sm hud-filter__pick" data-hud="menu" data-v="flows" aria-haspopup="true" aria-expanded="' + (S.menu === 'flows' ? 'true' : 'false') + '" title="Workflows: which documents fly between the desks, how they are coloured, and how they pass between floors">' + ico('route', 14) + '<span>Workflows</span>' + ico('chevDown', 12) + '</button>';
    if (!R.filter.hidden && glide.state(R.filter) !== 'shut' && h === S.filterIs) return;
    S.filterIs = h;
    glide.open(R.filter, { wide: 'both', done: layoutSoon, fill: function () {
      R.filter.setAttribute('data-say', say ? '1' : '0'); R.filter.setAttribute('data-on', f ? '1' : '0');
      keepFocus(R.filter, function () { R.filter.firstElementChild.innerHTML = h; });
    } });
  }

  /* ---------- menus: organization type, satellite filter, phone overflow ---------- */
  function orgIds() { var D = window.ORGSIM_DATA || {}; return (OS.ORG_ORDER || []).filter(function (id) { return D[id]; }); }
  function menuHtml(kind) {
    var w = world(), D = window.ORGSIM_DATA || {}, h = '';
    if (kind === 'org') {
      h += '<div class="hud-menu__head"><span class="kicker">Organization type</span><span class="hud-menu__note">Changes the building at once</span></div>';
      h += '<div class="hud-menu__size"><span class="kicker">Size</span><div class="seg hud-size" role="group" aria-label="Company size">' + sizeButtons() + '</div></div>';
      h += '<div class="hud-menu__list scroll" role="group" aria-label="Organization type">' + orgIds().map(function (id, i) {
        var o = D[id], on = w && w.org.id === id;
        return '<button type="button" class="hud-opt" data-hud="org" data-v="' + esc(id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
          + '<span class="hud-opt__n num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>'
          + '<span class="hud-opt__t"><b>' + esc(o.label) + '</b><span>' + esc(o.company) + ' · ' + esc(o.sector) + '</span></span>'
          + '<span class="hud-opt__on">' + (on ? ico('check', 16) : '') + '</span></button>';
      }).join('') + '</div>';
    } else if (kind === 'filter') {
      var f = state().flowFilter;
      h += '<div class="hud-menu__head"><span class="kicker">Show the documents of</span></div><div class="hud-menu__list scroll">';
      h += '<button type="button" class="hud-opt" data-hud="filter-clear" aria-pressed="' + (f ? 'false' : 'true') + '"><span class="hud-opt__t"><b>All documents</b><span>' + OS.plural(w.flows.length, 'document') + ' on the move</span></span><span class="hud-opt__on">' + (f ? '' : ico('check', 16)) + '</span></button>';
      w.depts.forEach(function (d) {
        var n = w.flows.filter(function (x) { return x.deptId === d.id; }).length, on = f && f.deptId === d.id;
        h += '<button type="button" class="hud-opt" data-hud="filter-dept" data-v="' + esc(d.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (n ? '' : ' disabled') + '><span class="hud-opt__t"><b>' + esc(d.name) + '</b><span>' + OS.plural(n, 'document') + ' in ' + OS.plural(d.workflows.length, 'workflow') + '</span></span><span class="hud-opt__on">' + (on ? ico('check', 16) : '') + '</span></button>';
      });
      h += '</div>';
    } else if (kind === 'flows') {
      var ff = state().flowFilter, mapV = state().mode === 'map', selP = selected(), fl = w.floors[state().floor];
      var opt = function (v, title, sub, on, off) {
        return '<button type="button" class="hud-opt" data-hud="flows" data-v="' + esc(v) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (off ? ' disabled' : '') + '><span class="hud-opt__t"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span><span class="hud-opt__on">' + (on ? ico('check', 16) : '') + '</span></button>';
      };
      var nOf = function (test) { return w.flows.filter(test).length; };
      h += '<div class="hud-menu__head"><span class="kicker">Workflows</span><span class="hud-menu__note">' + (mapV ? 'Documents on the map' : state().mode === 'walk' ? 'Documents on the move while you walk' : 'Documents on the move in the building') + '</span></div><div class="hud-menu__list scroll">';
      h = h.replace('<div class="hud-menu__list scroll">', '<div class="hud-menu__find">' + ico('search', 16) + '<input type="search" id="hud-flows-find" class="hud-menu__input" placeholder="Type to find a workflow, a document or a person" autocomplete="off" spellcheck="false" aria-label="Find a workflow, a document, a department, a stakeholder or a person" value="' + esc(S.flowsFind || '') + '"></div>'
        + '<div class="hud-menu__found scroll" id="hud-flows-found" role="group" aria-label="Found" hidden></div><div class="hud-menu__list scroll">');
      if (!mapV) h += '<p class="hud-menu__tip">' + ico('info', 14) + '<span>Click a flying document or its line: only that hand-off, its two people and their desks stay solid. Everything else turns to glass until you click something else.</span></p>';
      var cb = OS.Sat.colorBy ? OS.Sat.colorBy() : 'none';
      h += '<div class="hud-menu__color"><span class="kicker">Colour by</span><div class="seg" role="group" aria-label="Colour the workflow lines by">' + (OS.Sat.COLOR_MODES || []).map(function (m) {
        return '<button type="button" data-hud="flowcolor" data-v="' + m.id + '" aria-pressed="' + (cb === m.id ? 'true' : 'false') + '">' + esc(m.name) + '</button>'; }).join('') + '</div></div>';
      if (!(OS.Sat.laid ? OS.Sat.laid() : mapV)) {                     // with the floors side by side there is no choice: always desk to desk
        var vl = OS.Sat.viaLift ? OS.Sat.viaLift() : false;
        h += '<div class="hud-menu__color"><span class="kicker">Between floors</span><div class="seg" role="group" aria-label="How documents travel between floors">'
          + '<button type="button" data-hud="flowlift" data-v="0" aria-pressed="' + (vl ? 'false' : 'true') + '" title="A straight line from desk to desk, through the floors">Straight</button>'
          + '<button type="button" data-hud="flowlift" data-v="1" aria-pressed="' + (vl ? 'true' : 'false') + '" title="To the lift, up or down the shaft, and out of the lift">By the lift</button></div></div>';
      }
      if (OS.Sat.trails) h += '<div class="hud-menu__color"><span class="kicker">Lines</span><div class="seg" role="group" aria-label="How the workflow lines look">' + [['1', 'Light trails', 'Every document is a light that pulls a tail behind it'], ['0', 'Plain lines', 'Thin lines without light']].map(function (m) { return '<button type="button" data-hud="flowtrails" data-v="' + m[0] + '" aria-pressed="' + ((m[0] === '1') === OS.Sat.trails()) + '" title="' + m[2] + '">' + m[1] + '</button>'; }).join('') + '</div></div>';
      h += opt('nothing', 'No workflows', 'No lines and no flying documents', !!(ff && ff.none));
      h += mapV ? opt('off', 'All documents', 'Every document of every workflow', !ff) : opt('off', 'One at a time', 'Only one document at a time drifts by', !ff);
      if (!mapV) h += opt('all', 'All workflows', OS.plural(w.flows.length, 'document') + ' in ' + OS.plural(Object.keys(w.workflows).length, 'workflow'), !!(ff && ff.all));
      if (fl) h += opt('floor', 'This floor', floorName(fl) + ': ' + OS.plural(nOf(function (x) { return OS.Sat.onFloor(x, fl.index); }), 'document') + ' leave from it or arrive on it', !!(ff && ff.floor != null));
      h += selP ? opt('person', selP.name, 'The person you picked: ' + OS.plural(nOf(function (x) { return x.fromId === selP.id || x.toId === selP.id; }), 'document'), !!(ff && ff.personId === selP.id))
        : opt('person', 'One person', 'Click somebody first, then come back here', false, true);
      var open = S.flowsOpen || (S.flowsOpen = {});
      var sec = function (key, title, count, active, body) {             // a group that folds: its header says how many choices it holds
        var on = open[key] != null ? open[key] : !!active;
        return '<button type="button" class="hud-menu__fold" data-hud="flows-sec" data-v="' + key + '" aria-expanded="' + (on ? 'true' : 'false') + '"><span class="kicker">' + esc(title) + '</span><span class="hud-menu__foldn num">' + count + '</span>' + ico('chevDown', 14) + '</button>'
          + '<div class="hud-menu__group"' + (on ? '' : ' hidden') + '>' + body() + '</div>';
      };
      var wfs = []; w.depts.forEach(function (d) { d.workflows.forEach(function (wf) { var e = w.workflows[wf.id]; if (e && e.flows.length) wfs.push({ wf: wf, d: d, n: e.flows.length }); }); });
      h += sec('wf', mapV ? 'By workflow' : 'One workflow, the rest see-through', wfs.length, ff && ff.wfId, function () {
        return wfs.map(function (o) { return opt('wf:' + o.wf.id, o.wf.name, o.d.name + ' · ' + OS.plural(o.n, 'document'), !!(ff && ff.wfId === o.wf.id)); }).join('');
      });
      var stg = (OS.Sat.STAGES || []).map(function (x) { return { x: x, n: nOf(function (f) { return f.stage === x.id; }) }; }).filter(function (o) { return o.n > 0; });
      var stgSub = { first: 'Where each workflow starts', mid: 'Hand-offs on the way', last: 'What each workflow delivers' };
      h += sec('stage', 'By stage', stg.length, ff && ff.stage, function () {
        return stg.map(function (o) { return opt('stage:' + o.x.id, o.x.name, stgSub[o.x.id] + ': ' + OS.plural(o.n, 'document'), !!(ff && ff.stage === o.x.id)); }).join('');
      });
      var teams = w.depts.filter(function (d) { return nOf(function (x) { return x.deptId === d.id; }) > 0; });
      h += sec('team', 'By department', teams.length, ff && ff.deptId, function () {
        return teams.map(function (d) { return opt('dept:' + d.id, d.name, OS.plural(nOf(function (x) { return x.deptId === d.id; }), 'document') + ' in ' + OS.plural(d.workflows.length, 'workflow'), !!(ff && ff.deptId === d.id)); }).join('');
      });
      var shs = (w.stakeholders || []).map(function (x) { return { x: x, n: nOf(function (f) { return f.fromRef === x.id || f.toRef === x.id; }) }; }).filter(function (o) { return o.n > 0; });
      if (shs.length) h += sec('sh', 'By stakeholder', shs.length, ff && ff.shId, function () {
        return shs.map(function (o) { return opt('sh:' + o.x.id, o.x.name, (o.x.kind ? o.x.kind.charAt(0).toUpperCase() + o.x.kind.slice(1) + ' · ' : '') + OS.plural(o.n, 'document') + ' in and out', !!(ff && ff.shId === o.x.id)); }).join('');
      });
      var lv = OS.LEVELS.map(function (L) { return { L: L, n: nOf(function (x) { var a = w.people[x.fromId], b = w.people[x.toId]; return (a && !a.outside && a.level === L.id) || (b && !b.outside && b.level === L.id); }) }; }).filter(function (o) { return o.n > 0; });
      h += sec('level', 'By seniority', lv.length, ff && ff.level, function () {
        return lv.map(function (o) { return opt('level:' + o.L.id, o.L.name, OS.plural(o.n, 'document') + ' sent or received at this level', !!(ff && ff.level === o.L.id)); }).join('');
      });
      h += '</div>';
    } else if (kind === 'quality') {                                   // stays open, so that the options can be compared with the building in view
      var qn = OS.quality();
      h += '<div class="hud-menu__head"><span class="kicker">Speed and quality</span></div><div class="hud-menu__list">' + OS.QUALITY.map(function (q) {
        var on = q.id === qn;
        return '<button type="button" class="hud-opt" data-hud="quality" data-v="' + esc(q.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (q.soon ? ' disabled' : '') + '><span class="hud-opt__t"><b>' + esc(q.name) + '</b><span>' + esc(q.text) + '</span></span><span class="hud-opt__on">' + (on ? ico('check', 16) : '') + '</span></button>';
      }).join('') + '</div>';
    } else if (kind === 'more') {
      var dark = OS.theme() === 'dark';
      h += '<div class="hud-menu__list">'
        + '<button type="button" class="hud-opt" data-hud="chart"' + (has('OrgChart', 'open') ? '' : ' disabled') + '>' + ico('chart', 18) + '<span class="hud-opt__t"><b>Org chart</b></span></button>'
        + (has('Game', 'openGuide') ? '<button type="button" class="hud-opt" data-hud="guide">' + ico('book', 18) + '<span class="hud-opt__t"><b>Guide: quests, collection, quiz</b></span></button>' : '')
        + (has('Buddy', 'available') && OS.Buddy.available() && !($('hud-buddy').firstChild || {}).offsetWidth ? '<button type="button" class="hud-opt" data-hud="tutorial">' + ico('play', 18) + '<span class="hud-opt__t"><b>Tutorial: Buddy shows you round</b></span></button>' : '')
        + '<button type="button" class="hud-opt" data-hud="theme">' + ico(dark ? 'sun' : 'moon', 18) + '<span class="hud-opt__t"><b>' + (dark ? 'Light theme' : 'Dark theme') + '</b></span></button>'
        + (OS.QUALITY ? '<button type="button" class="hud-opt" data-hud="menu" data-v="quality">' + ico('gauge', 18) + '<span class="hud-opt__t"><b>Speed and quality: ' + esc((OS.QUALITY.filter(function (q) { return q.id === OS.quality(); })[0] || {}).name || '') + '</b></span></button>' : '')
        + (anyUp() ? '<button type="button" class="hud-opt" data-hud="all-away" data-v="1">' + ico('minus', 18) + '<span class="hud-opt__t"><b>Put all panels away</b></span></button>' : '')
        + (canReturn() ? '<button type="button" class="hud-opt" data-hud="all-away" data-v="0">' + ico('grid', 18) + '<span class="hud-opt__t"><b>Bring all panels back</b></span></button>' : '')
        + '<button type="button" class="hud-opt" data-hud="help">' + ico('question', 18) + '<span class="hud-opt__t"><b>Show the hints again</b></span></button>'
        + '</div>';
    }
    return h;
  }
  function menuAnchor(kind) { return kind === 'org' ? R.org : kind === 'more' ? R.more : kind === 'quality' ? (R.quality.offsetParent !== null ? R.quality : R.more) : kind === 'flows' ? flowsAnchor() : R.filter.querySelector('[data-v="filter"]') || R.filter; }
  /* Type and find, in the Workflows menu: workflows first, then documents, departments, stakeholders and people who send
     or receive something. Every word typed has to be somewhere in the name. Picking a result singles it out. */
  function findFlows(q) { glide.change(R.menu, function () { drawFound(q); }); }
  function drawFound(q) {
    S.flowsFind = q = String(q == null ? '' : q);
    var box = $('hud-flows-found'), list = R.menu.querySelector('.hud-menu__list'); if (!box) return;
    var words = q.trim().toLowerCase().split(/\s+/).filter(Boolean), w = world(), out = [];
    if (!words.length || !w) { box.hidden = true; box.innerHTML = ''; if (list) list.hidden = false; placeMenu(); return; }
    function hit(text) { text = String(text || '').toLowerCase(); for (var i = 0; i < words.length; i++) if (text.indexOf(words[i]) < 0) return false; return true; }
    function rank(text) { var t = String(text || '').toLowerCase(), i = t.indexOf(words[0]); return i === 0 ? 0 : i > 0 && /\s/.test(t.charAt(i - 1)) ? 0.5 : 1; }
    function docs(n) { return OS.plural(n, 'document'); }
    w.depts.forEach(function (d) { d.workflows.forEach(function (wf) { var e = w.workflows[wf.id]; if (e && e.flows.length && hit(wf.name)) out.push({ k: 'Workflow', v: 'wf:' + wf.id, t: wf.name, s: d.name + ' · ' + docs(e.flows.length), r: rank(wf.name) }); }); });
    // one row per document name: it stands for every hand-off of that document, not only the first one
    var seen = {}, names = [];
    w.flows.forEach(function (f) { if (!hit(f.doc)) return; if (!seen[f.doc]) { seen[f.doc] = []; names.push(f.doc); } seen[f.doc].push(f); });
    names.forEach(function (d) {
      var fs = seen[d], a = w.people[fs[0].fromId], b = w.people[fs[0].toId];
      out.push({ k: 'Document', v: 'doc:' + d, t: d, s: fs.length > 1 ? OS.plural(fs.length, 'hand-off') : (a ? a.title : 'Somebody') + ' to ' + (b ? b.title : 'somebody'), r: rank(d) + 2 });
    });
    var called = q.trim().replace(/\s+/g, ' '), nWf = out.filter(function (o) { return o.k === 'Workflow'; }).length, nAll = w.flows.filter(function (f) { return OS.Sat.finds(f, called); }).length;
    if (nWf + names.length > 1) out.push({ k: 'All', v: 'find:' + called, t: 'All that match \u201C' + called + '\u201D', s: (nWf ? OS.plural(nWf, 'workflow') + ', ' : '') + docs(nAll), r: -1 });
    w.depts.forEach(function (d) { var n = w.flows.filter(function (x) { return x.deptId === d.id; }).length; if (n && hit(d.name)) out.push({ k: 'Department', v: 'dept:' + d.id, t: d.name, s: docs(n), r: rank(d.name) + 4 }); });
    (w.stakeholders || []).forEach(function (x) { var n = w.flows.filter(function (f) { return f.fromRef === x.id || f.toRef === x.id; }).length; if (n && hit(x.name)) out.push({ k: 'Stakeholder', v: 'sh:' + x.id, t: x.name, s: docs(n) + ' in and out', r: rank(x.name) + 4 }); });
    w.people.forEach(function (p) {
      if (!hit(p.name + ' ' + p.title)) return;
      var n = w.flows.filter(function (f) { return f.fromId === p.id || f.toId === p.id; }).length;
      if (n) out.push({ k: 'Person', v: 'person:' + p.id, t: p.name, s: p.title + ' · ' + docs(n), r: Math.min(rank(p.name), rank(p.title)) + 6 });
    });
    out.sort(function (x, y) { return x.r - y.r; });
    var total = out.length; out = out.slice(0, 14);
    box.innerHTML = out.length ? out.map(function (o) {
      return '<button type="button" class="hud-opt" data-hud="flows" data-v="' + esc(o.v) + '"><span class="hud-opt__t"><b>' + esc(o.t) + '</b><span><i class="hud-menu__kind">' + o.k + '</i>' + esc(o.s) + '</span></span></button>';
    }).join('') + (total > out.length ? '<p class="hud-none">' + (total - out.length) + ' more. Type another word to narrow it down.</p>' : '')
      : '<p class="hud-none">Nothing here is called that. Try a document, a department or a job title.</p>';
    box.hidden = false; if (list) list.hidden = true;
    placeMenu();
  }
  function flowsAnchor() {
    var a = S.menuFrom;
    if (vis(a) && a.getAttribute('data-v') === 'flows') return a;
    a = R.filter.querySelector('[data-v="flows"]'); if (vis(a) && !(S.menuFrom && R.walk.contains(S.menuFrom) && vis(R.walk))) return a;
    var b = R.walk.querySelector('[data-v="flows"]'); return vis(b) ? b : a;
  }
  function openMenu(kind) {
    if (S.menu === kind) { closeMenu(true); return; }
    closeMenu(false);
    if (!world()) return;
    S.menu = kind;
    var a = menuAnchor(kind), at = a && a.getAttribute('data-v'); if (a) a.setAttribute('aria-expanded', 'true');
    if (S.menuAt !== at) glide.leave(R.menu, { fixed: true });        // the one that was open rolls up under its own button; under the same button one menu turns into the other
    S.menuAt = at;
    glide.open(R.menu, { done: placeMenu, fill: function () {
      ['org', 'filter', 'flows', 'quality', 'more'].forEach(function (k) { R.menu.classList.toggle('hud-menu--' + k, k === kind); });
      drawMenu();
      var first = R.menu.querySelector('[aria-pressed="true"]:not(.hud-size button)') || R.menu.querySelector('.hud-opt:not([disabled])'), find = kind === 'flows' && !touch() ? $('hud-flows-find') : null;
      if (find) safe(function () { find.focus({ preventScroll: true }); find.select(); });
      else if (first) safe(function () { first.focus({ preventScroll: false }); });
    } });
  }
  /* the open menu's contents, again when something in them has changed: it keeps its place in the list and the button in focus */
  function drawMenu() {
    var l = R.menu.querySelector('.hud-menu__list'), top = l && S.menuIs === S.menu ? l.scrollTop : 0;
    keepFocus(R.menu, function () { R.menu.innerHTML = menuHtml(S.menu); });
    if (S.menu === 'org') pressed(R.menu.querySelector('.hud-size'), String(world().sizeIdx));
    if (S.menu === 'flows' && S.flowsFind) drawFound(S.flowsFind);
    placeMenu();
    l = R.menu.querySelector('.hud-menu__list'); if (l && top) l.scrollTop = top;
    S.menuIs = S.menu;
  }
  function refreshMenu(kind) { if (S.menu === kind) glide.change(R.menu, drawMenu, { done: placeMenu }); }
  function closeMenu(refocus) {
    if (!S.menu) return;
    var a = menuAnchor(S.menu);
    S.menu = null;
    glide.shut(R.menu, { done: function () { R.menu.innerHTML = ''; S.menuIs = null; } });
    Array.prototype.forEach.call(R.root.querySelectorAll('[data-hud="menu"]'), function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (refocus && a && a.focus) safe(function () { a.focus(); });
  }
  function placeMenu() {
    if (!S.menu) return;
    var a = menuAnchor(S.menu), hud = R.root.getBoundingClientRect(), m = R.menu, pad = 8;
    if (!a) return;
    var r = a.getBoundingClientRect(), host = (a.closest('.panel') || a).getBoundingClientRect();
    m.style.bottom = 'auto';
    if (S.menu === 'flows' && R.walk.contains(a)) {                  // above the walk options, which sit at the bottom of the screen
      var topEdge = (R.top.getBoundingClientRect().bottom - hud.top) + pad;
      m.style.top = 'auto'; m.style.bottom = Math.round(hud.height - (host.top - hud.top) + 6) + 'px';
      m.style.maxHeight = Math.max(160, host.top - hud.top - topEdge - 6) + 'px';
      var fw2 = m.offsetWidth;
      if (size() === 'narrow') { m.style.left = pad + 'px'; m.style.right = pad + 'px'; return; }
      m.style.right = 'auto'; m.style.left = Math.round(Math.max(pad, Math.min(host.right - hud.left - fw2, hud.width - fw2 - pad))) + 'px';
      return;
    }
    m.style.maxHeight = Math.max(160, hud.height - host.bottom - pad - 6) + 'px';
    m.style.top = Math.round(host.bottom - hud.top + 6) + 'px';
    var mw = m.offsetWidth, left = S.menu === 'more' ? host.right - mw : S.menu === 'org' || S.menu === 'flows' ? host.left : r.right - mw;
    if (size() === 'narrow') { m.style.left = pad + 'px'; m.style.right = pad + 'px'; return; }
    m.style.right = 'auto';
    m.style.left = Math.round(Math.max(pad, Math.min(left - hud.left, hud.width - mw - pad))) + 'px';
  }

  /* ---------- start screen ---------- */
  function startHtml() {
    var w = world(), D = window.ORGSIM_DATA || {}, ids = orgIds(), cur = w ? w.org.id : state().orgId;
    var rank = has('Game', 'rank') ? safe(function () { return OS.Game.rank(); }) : null;
    var back = !!(rank && rank.xp > 0);
    var h = '<div class="hud-start__scroll scroll">';
    h += '<div class="hud-start__brand"><div class="kicker hud-start__kick">' + mark(14) + '<span>Organization simulator</span></div>'
      + '<h1 class="hud-logo" aria-label="Cutaway"><span class="hud-logo__top" aria-hidden="true">Cutaway</span><span class="hud-logo__low" aria-hidden="true">Cutaway</span>'
      + '<i class="hud-logo__cut" aria-hidden="true"></i><span class="hud-logo__mark" aria-hidden="true">' + mark(26) + '</span></h1>'
      + '<p class="hud-start__lead">Walk inside a company and watch how the work really moves.</p></div>';
    h += '<div class="hud-start__pick"><div class="hud-start__step"><span class="hud-start__num num">1</span><span class="kicker">Choose an organization</span></div>'
      + '<div class="hud-orgs" role="group" aria-label="Organization type">' + ids.map(function (id, i) {
        var o = D[id], on = id === cur, pr = has('Game', 'progress') ? safe(function () { return OS.Game.progress(id); }) : null;
        return '<button type="button" class="hud-pick" data-hud="org" data-v="' + esc(id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
          + '<span class="hud-pick__n num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>'
          + '<span class="hud-pick__t"><b>' + esc(o.label) + '</b><span class="hud-pick__co">' + esc(o.company) + '</span><span class="hud-pick__fact">' + esc(o.sector) + '</span></span>'
          + (pr && pr.percent > 0 ? '<span class="hud-pick__pct num" title="Explored so far">' + pr.percent + '%</span>' : '')
          + '</button>';
      }).join('') + '</div></div>';
    h += '</div><div class="hud-start__foot">'
      + '<div class="hud-start__size"><div class="hud-start__step"><span class="hud-start__num num">2</span><span class="kicker">Choose a size</span></div>'
      + '<div class="hud-sizes" role="group" aria-label="Company size">' + OS.SIZES.map(function (s, i) {
        var on = w ? w.sizeIdx === i : state().sizeIdx === i, bars = '';
        for (var k = 0; k < [1, 3, 5, 7][i]; k++) bars += '<i></i>';
        return '<button type="button" class="hud-pick hud-pick--size" data-hud="size" data-v="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
          + '<span class="hud-pick__t"><b>' + esc(s.name) + '</b><span class="hud-pick__fact">' + esc(s.people) + '</span></span><span class="hud-pick__bars" aria-hidden="true">' + bars + '</span></button>';
      }).join('') + '</div></div>'
      + '<div class="hud-start__go"><div class="hud-start__rank">'
      + (back ? figure(rank.levelId, 12) + '<span>Welcome back, <b>' + esc(rank.name) + '</b> · <span class="num">' + esc(OS.fmtNum(rank.xp)) + ' XP</span></span>'
        : figure('intern', 12) + '<span>You start as an <b>Intern</b></span>')
      + '</div><button type="button" class="btn btn--primary hud-enter" id="hud-enter" data-hud="enter">' + (back ? 'Continue' : 'Enter the building') + ico('arrowRight', 18) + '</button></div>'
      + '</div>';
    return h;
  }
  function drawStart() {
    var sc = R.start.querySelector('.hud-start__scroll'), top = sc ? sc.scrollTop : 0;
    keepFocus(R.startPanel, function () { R.startPanel.innerHTML = startHtml(); });
    sc = R.start.querySelector('.hud-start__scroll'); if (sc) sc.scrollTop = top;
  }
  function renderStart() { if (S.start) glide.change(R.startPanel, drawStart); }
  Hud.showStart = function () {
    if (!R.root) Hud.init();
    if (S.start) return;
    closeMenu(false); endCoach(false);
    S.start = true; renderFilter();
    R.root.setAttribute('data-start', '1');
    R.start.hidden = false;
    glide.open(R.startPanel, { fill: drawStart, done: layoutSoon });
    syncFold(); renderFlowKey();
    layout();
    var b = $('hud-enter'); if (b) safe(function () { b.focus({ preventScroll: true }); });
    bus.emit('start:shown', {});
  };
  Hud.hideStart = function () {
    if (!S.start) return;
    S.start = false; renderFilter();
    R.root.setAttribute('data-start', '0');
    glide.shut(R.startPanel, { done: function () { R.start.hidden = true; R.startPanel.innerHTML = ''; layoutSoon(); } });
    syncFold(); renderFlowKey();
    layout();
    bus.emit('start:hidden', {});
    if (!OS.store.get('hud.onboarded', false)) setTimeout(function () { if (!S.start) startCoach(0); }, 700);
  };

  /* ---------- onboarding: three coach steps, one at a time ---------- */
  function coachTarget(i) {
    var t = i === 1 ? R.modes.querySelector('[data-v="map"]') : i === 2 ? R.quest : null;
    return vis(t) ? t : null;                                // step 0 points at the building itself
  }
  function startCoach(i) {
    if (S.start) return;
    while (i < COACH.length && i > 0 && !coachTarget(i)) i++;  // skip a step whose target is not on screen
    if (i >= COACH.length) { endCoach(true); return; }
    closeMenu(false);
    var c = COACH[i], last = true, k;
    for (k = i + 1; k < COACH.length; k++) if (coachTarget(k)) last = false;
    var h = '<i class="hud-coach__tip" aria-hidden="true"></i>'
      + '<div class="hud-row"><span class="kicker">Tip ' + (i + 1) + ' of ' + COACH.length + '</span>'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm" data-hud="coach-end" title="Skip the tour" aria-label="Skip the tour">' + ico('close', 14) + '</button></div>'
      + '<p class="hud-coach__title">' + (touch() && c.touchTitle ? c.touchTitle : c.title) + '</p><p class="hud-coach__text">' + c.text + '</p>'
      + '<div class="hud-coach__btns"><button type="button" class="btn btn--sm btn--primary" data-hud="coach-next">' + (last ? 'Got it' : 'Next') + '</button></div>';
    if (S.coach >= 0) glide.leave(R.coach, { fixed: true });   // the tip before it rolls up where it stands
    S.coach = i;
    glide.open(R.coach, { done: placeCoach, fill: function () {
      R.coach.innerHTML = h; S.coachH = 0;
      placeCoach();
      var b = R.coach.querySelector('[data-hud="coach-next"]'); if (b) safe(function () { b.focus({ preventScroll: true }); });
    } });
  }
  function endCoach(remember) {
    if (S.coach < 0) return;
    S.coach = -1; glide.shut(R.ring, { fade: true }); glide.shut(R.coach, { done: function () { R.coach.innerHTML = ''; } });
    if (remember !== false) OS.store.set('hud.onboarded', true);
  }
  function placeCoach() {
    if (S.coach < 0) return;
    var hud = R.root.getBoundingClientRect(), c = R.coach, t = coachTarget(S.coach), pad = 8;
    if (!glide.state(c)) S.coachH = c.offsetHeight;            // while it unrolls it is placed as it will stand
    var cw = c.offsetWidth, ch = S.coachH || c.offsetHeight, x, y, side;
    if (t) {
      var r = t.getBoundingClientRect(), mid = r.left + r.width / 2 - hud.left;
      side = r.top - hud.top > hud.height / 2 ? 'above' : 'below';
      x = mid - cw / 2;
      y = side === 'below' ? r.bottom - hud.top + 12 : r.top - hud.top - ch - 12;
      x = Math.max(pad, Math.min(x, hud.width - cw - pad));
      c.style.setProperty('--tip-x', Math.round(Math.max(18, Math.min(mid - x, cw - 18))) + 'px');
      glide.shut(R.ring, { fade: true });
    } else {
      var ins = Hud.insets(), fx = ins.left + (hud.width - ins.left - ins.right) / 2, fy = ins.top + (hud.height - ins.top - ins.bottom) / 2;
      side = 'center';
      x = Math.max(pad, Math.min(fx - cw / 2, hud.width - cw - pad));
      y = Math.max(ins.top + pad, Math.min(fy + 34, hud.height - ins.bottom - ch - pad));
      glide.open(R.ring, { fade: true });
      R.ring.style.left = Math.round(fx) + 'px'; R.ring.style.top = Math.round(Math.max(ins.top + 30, y - 44)) + 'px';
      c.style.setProperty('--tip-x', Math.round(fx - x) + 'px');
    }
    c.setAttribute('data-side', side);
    y = Math.max(pad, y); c.style.left = Math.round(x) + 'px';
    c.style.top = side === 'above' ? 'auto' : Math.round(y) + 'px'; c.style.bottom = side === 'above' ? Math.round(hud.height - y - ch) + 'px' : 'auto';      // it unrolls away from what it points at
  }

  /* ---------- phone bottom sheet ---------- */
  function setSheet(st) {
    var up = sheetUp();
    S.sheet = st; S.dragPx = null;
    if (sheetUp() && !stickSheet() && isAway('card')) setSlot(slot('card'), false);      // whoever opens the details wants to see them
    R.root.setAttribute('data-sheet', st);
    R.grab.setAttribute('aria-expanded', st === 'peek' ? 'false' : 'true');
    R.grab.setAttribute('aria-label', st === 'peek' ? 'Open the details' : st === 'half' ? 'Open the details to full height' : 'Lower the details');
    if (up && !sheetUp()) {                                  // the details stay in sight until the sheet is down
      R.root.classList.add('is-lowering'); clearTimeout(S.lowerT); S.lowerT = setTimeout(function () { R.root.classList.remove('is-lowering'); }, 300);
    }
    liftSheet(); layout(); syncAway();
  }
  function sheetUp() { return size() === 'narrow' && (S.sheet !== 'peek' || !!S.pull); }
  /* a phone on foot: the stick and the Use button have the bottom corners. The card is a tab between them, or it is up and they wait */
  function stickSheet() { return size() === 'narrow' && touch() && onFoot(); }
  /* what gives way while the sheet is up: the line in its bar, the hint and the quest below, the legend above */
  function liftSheet() {
    var up = sheetUp();
    glide.show(R.peek, !up); glide.show(R.sheetX, !up, { fade: true });
    glide.show(R.dock, !up, { done: layoutSoon }); glide.show(R.legend, !up, { done: layoutSoon });
  }
  function sheetHeights() {
    var H = R.root.clientHeight, top = R.top.getBoundingClientRect().bottom - R.root.getBoundingClientRect().top;
    var full = Math.max(200, H - top - 8);
    return { peek: 62, half: Math.min(full, Math.max(260, Math.round(H * 0.5))), full: full };
  }
  function bindSheet() {
    var pid = null, y0 = 0, h0 = 0, moved = false, lastY = 0, lastT = 0, vel = 0, swallow = false;
    R.sheetBar.addEventListener('pointerdown', function (e) {
      if (size() !== 'narrow' || e.button > 0 || (e.target.closest && e.target.closest('.hud-x, .hud-ear'))) return;
      pid = e.pointerId; y0 = lastY = e.clientY; lastT = e.timeStamp; h0 = R.sheet.getBoundingClientRect().height; moved = false; vel = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (pid == null || e.pointerId !== pid) return;
      var dy = e.clientY - y0;
      if (!moved && Math.abs(dy) < 6) return;
      if (!moved) { moved = true; S.pull = true; liftSheet(); R.root.setAttribute('data-sheet', 'drag'); safe(function () { R.sheetBar.setPointerCapture(pid); }); }
      var hs = sheetHeights(), dt = Math.max(1, e.timeStamp - lastT);
      vel = (e.clientY - lastY) / dt; lastY = e.clientY; lastT = e.timeStamp;
      S.dragPx = Math.max(hs.peek, Math.min(hs.full, h0 - dy));
      R.root.style.setProperty('--hud-sheet-h', S.dragPx + 'px');
      e.preventDefault();
    }, { passive: false });
    function end(e) {
      if (pid == null || e.pointerId !== pid) return;
      pid = null;
      if (!moved) return;
      swallow = true; setTimeout(function () { swallow = false; }, 60);
      var hs = sheetHeights(), h = S.dragPx == null ? h0 : S.dragPx, order = ['peek', 'half', 'full'], best = 'peek', bd = 1e9;
      order.forEach(function (k) { var d = Math.abs(hs[k] - h); if (d < bd) { bd = d; best = k; } });
      S.pull = false;
      if (Math.abs(vel) > 0.6) { var i = order.indexOf(S.sheet === 'drag' ? best : S.sheet); best = order[Math.max(0, Math.min(2, i + (vel < 0 ? 1 : -1)))]; }
      setSheet(best);
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    R.sheetBar.addEventListener('click', function (e) { if (swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  /* ---------- layout: which arrangement, how tall the top is, where the free area is ---------- */
  var layoutQueued = false;
  function layoutSoon() { if (layoutQueued) return; layoutQueued = true; setTimeout(function () { layoutQueued = false; layout(); }, 30); }
  function layout() {
    var root = R.root; if (!root || !S.ready) return;
    var W = root.clientWidth, H = root.clientHeight; if (!W || !H) return;
    var sz = W < 640 && !(W >= 540 && H < 480) ? 'narrow' : W < 1100 ? 'mid' : 'wide', low = H < 480 && sz === 'mid', slim = sz === 'mid' && !low && W < 880, kind = sz + (low ? ' low' : '') + (slim ? ' slim' : '') + (touch() ? ' touch' : '');
    root.setAttribute('data-short', H < 620 ? '1' : '0'); S.short = sz === 'mid' && !low && H < 700;
    root.setAttribute('data-touch', touch() ? '1' : '0');
    if (S.kind !== kind) {                                   // another arrangement: every panel is in its place in it at once
      S.kind = kind; S.low = low; root.setAttribute('data-low', low ? '1' : '0');          // low: a phone lying on its side
      root.setAttribute('data-size', sz); root.setAttribute('data-slim', slim ? '1' : '0');
      if (sz !== 'narrow' && S.sheet !== 'peek') { S.sheet = 'peek'; root.setAttribute('data-sheet', 'peek'); }
      glide.now(function () {
        liftSheet(); S.put = {}; topBars().concat(R.panel).forEach(function (b) { b.hidden = false; });
        R.top.setAttribute('data-away', '0'); fitTop();                                       // the number of rows counts for its tab too
        syncAway();
      });
    }
    if (root.getAttribute('data-fold') !== (folded() ? '1' : '0')) { syncFold(); renderHint(); syncAway(); }
    var top = R.top;
    if (!isAway('top') && !topBars().some(function (b) { return glide.state(b); })) fitTop();
    if (sz === 'narrow') {
      var hs = sheetHeights();
      if (S.dragPx == null) root.style.setProperty('--hud-sheet-h', hs[S.sheet] + 'px');
    }
    // the hint stands above the quest where there is no room for it beside the quest
    root.setAttribute('data-dock', sz === 'mid' || (sz === 'wide' && W < 1400 && folded()) ? '1' : '0');
    // the camera buttons lie in a row (0) where there is width for it, otherwise in one column (1), or two where one would be too tall
    if (!glide.state(R.view) && !R.view.hidden) {
      var cols = W >= 1280 || (sz === 'mid' && W >= 1000) ? '0' : '1', tall = 8;
      if ((sz === 'narrow' || low) && !isAway('cam')) {
        Array.prototype.forEach.call(R.view.children, function (b) { if (b.offsetHeight) tall += b.offsetHeight + 2; });
        if (tall > R.floors.offsetHeight + 1) cols = '2';
      }
      if (cols !== R.view.getAttribute('data-cols')) glide.change(R.view, function () { R.view.setAttribute('data-cols', cols); }, { wide: 'both', done: layoutSoon });
    }
    // an open card on a small touch screen: no room for the stick and its buttons, they wait until it is down again (css/stage.css)
    doc.body.classList.toggle('is-card-up', touch() && !shadowing() && !S.start && !(sz === 'narrow' && doc.body.classList.contains('is-buddy')) && (sz === 'narrow' ? sheetUp() : low && !isAway('card')));
    var tr = top.getBoundingClientRect(), rr = root.getBoundingClientRect(), cr = sz !== 'narrow' && !isAway('card') && !shadowing() ? box(R.card) : null;
    doc.documentElement.style.setProperty('--hud-top-h', Math.round(tr.bottom - rr.top) + 'px');
    doc.documentElement.style.setProperty('--hud-card-r', cr ? Math.round(rr.right - cr.left + 2) + 'px' : '0px');      // the touch buttons of the walk view stand beside an open card
    // the Workflows bar hangs under the view switch: when that is above the floor list, the list starts below it
    var fb = R.filter.hidden ? null : R.filter.getBoundingClientRect(), fl0 = R.floors.getBoundingClientRect();
    root.style.setProperty('--hud-bar-h', fb && sz !== 'narrow' && fb.width && fb.left < fl0.left + 80 ? Math.max(0, Math.round(fb.bottom + 8 - fl0.top)) + 'px' : '0px');
    insetCache = null;
    placeMenu(); placeCoach();
    var ins = JSON.stringify(Hud.insets());
    if (ins !== S.lastInsets) { S.lastInsets = ins; bus.emit('hud:insets', JSON.parse(ins)); }
  }
  /* the top bar: one row when the four clusters fit, otherwise two or three; then it tightens step by step. The frames are
     as wide as what is in them, so the names of the views decide: on a phone they stay complete and lose their pictures. */
  function fitTop() {
    var sz = size(), top = R.top, avail = top.clientWidth, need, tight, kids = top.children;
    top.setAttribute('data-tight', '0'); top.setAttribute('data-bare', '0'); top.setAttribute('data-more', '0'); top.setAttribute('data-tour', '1');      // data-tour 0: no room, the Tutorial button waits in the More menu
    top.style.removeProperty('--hud-brand-max');
    if (sz === 'narrow') {
      if (wants(kids[3]) > avail) top.setAttribute('data-tour', '0');
      top.setAttribute('data-rows', wants(kids[0]) + 8 + wants(kids[3]) > avail ? '3' : '2');
      for (tight = 1; tight <= 2 && wants(R.modes.parentNode) > avail; tight++) top.setAttribute('data-bare', String(tight));
    } else if (S.low) {
      var sum = function () { var n = 16; Array.prototype.forEach.call(kids, function (k) { n += natural(k); }); return n; };
      top.setAttribute('data-rows', '1');
      for (tight = 0; tight <= 3; tight++) { top.setAttribute('data-tight', String(tight)); if (sum() <= avail) break; }
      if (tight > 3) {                                                 // height is what such a window has least of: signs for the views that are off, then for Walk and Walls too (their color says that they are on), then a shorter company name, and only then a second row
        top.setAttribute('data-tight', '3'); top.setAttribute('data-bare', '1'); if (sum() > avail) top.setAttribute('data-bare', '2'); if (sum() > avail) top.setAttribute('data-tour', '0');
        need = sum() - natural(kids[0]);
        if (avail - need < 96) { top.setAttribute('data-bare', '0'); top.setAttribute('data-rows', '2'); }
        else if (sum() > avail) top.style.setProperty('--hud-brand-max', Math.floor(avail - need) + 'px');
      }
    } else {
      top.setAttribute('data-rows', '1');
      need = (kids.length - 1) * 8;
      Array.prototype.forEach.call(kids, function (k) { need += natural(k); });
      if (need > avail) {
        top.setAttribute('data-rows', '2');
        tight = 0; var one = function () { return rowWidth(['hud-top__brand', 'hud-top__tools']) > avail; };
        while (tight < 3 && (one() || rowWidth(['hud-top__view', 'hud-top__size']) > avail)) top.setAttribute('data-tight', String(++tight));
        if (one() || rowWidth(['hud-top__view', 'hud-top__size']) > avail) {      // still too wide: the sizes get a row of their own, and the labels come back as far as they fit
          top.setAttribute('data-rows', '3');
          for (tight = 0; tight <= 3; tight++) { top.setAttribute('data-tight', String(tight)); if (!one() && rowWidth(['hud-top__view']) <= avail && rowWidth(['hud-top__size']) <= avail) break; }
          if (tight > 3) { top.setAttribute('data-tight', '3'); if (one()) top.setAttribute('data-more', '1');      // org chart, speed, theme and help move into the More menu, as on a phone
            if (one()) top.style.setProperty('--hud-brand-max', Math.max(120, Math.floor(avail - rowWidth(['hud-top__tools']) - 8)) + 'px'); }      // the company's name is cut short rather than running into the tools
        }
      }
    }
  }
  /* the width a bar would have with nothing around it */
  function wants(el) { var s = el.style, w = s.width, m = s.maxWidth, r; s.width = 'max-content'; s.maxWidth = 'none'; r = Math.ceil(el.getBoundingClientRect().width); s.width = w; s.maxWidth = m; return r; }
  /* the width a top bar cluster wants, even while the grid is squeezing it */
  function natural(el) {
    if (!el || el.offsetParent === null) return 0;
    var w = R.filter && el.contains(R.filter) ? 0 : Math.max(el.offsetWidth, el.scrollWidth);
    for (var i = 0; i < el.children.length; i++) { var c = el.children[i]; if (c !== R.filter && c.offsetParent !== null) w = Math.max(w, c.scrollWidth, c.offsetWidth); }      // the Workflows bar hangs below, it takes no room in the row
    return w;
  }
  function rowWidth(classes) {
    var w = (classes.length - 1) * 8;
    classes.forEach(function (c) { var e = R.top.querySelector('.' + c); if (e && e.offsetParent !== null) w += natural(e); });
    return w;
  }
  function box(el) { if (!el || el.hidden) return null; var r = el.getBoundingClientRect(); return r.width && r.height ? r : null; }
  /* how much of each edge the panels cover right now, in CSS pixels. The engine asks several times a
     second, so the answer is measured when the layout changes (and at most once a second otherwise). */
  Hud.insets = function () {
    var now = Date.now();
    if (!insetCache || now - insetAt > 1000) { insetCache = measureInsets(); insetAt = now; }
    return { top: insetCache.top, right: insetCache.right, bottom: insetCache.bottom, left: insetCache.left };
  };
  function measureInsets() {
    var o = { top: 0, right: 0, bottom: 0, left: 0 }, root = R.root;
    if (!root || !S.ready) return o;
    var hud = root.getBoundingClientRect(), W = hud.width, H = hud.height, r, sz = size();
    if (S.start) {
      r = box(R.start.querySelector('.hud-start__panel'));
      if (r) { if (r.width < W * 0.62) o.left = r.right - hud.left + 8; else o.bottom = H - (r.top - hud.top) + 8; }
      return round(o);
    }
    function stands(el, k) { return isAway(k) ? null : box(el); }       // a tab takes no room away from the scene
    r = stands(R.top, 'top'); if (r) o.top = r.bottom - hud.top;
    r = stands(R.filter, 'flows'); if (r) o.top = Math.max(o.top, r.bottom - hud.top);
    if (sz === 'narrow') {
      r = stands(R.legend, 'legend'); if (r) o.top = Math.max(o.top, r.bottom - hud.top);
      r = stands(R.sheet, 'card'); if (r) o.bottom = H - (r.top - hud.top);
      [[R.hint, 'hint'], [R.tracker, 'quest'], [R.flowkey, 'key']].forEach(function (x) { var b = stands(x[0], x[1]); if (b && b.height > 4) o.bottom = Math.max(o.bottom, H - (b.top - hud.top)); });
    } else {
      r = cardCovers() ? box(R.panel) : null; if (r) o.right = W - (r.left - hud.left);
      r = stands(R.floors, 'floors'); if (r) o.left = r.right - hud.left;
      var free = W - o.left - o.right;
      [[R.hint, 'hint'], [R.prompt, ''], [R.tracker, 'quest']].forEach(function (x) {            // a bottom piece counts when it spans most of the free width
        var b = x[1] ? stands(x[0], x[1]) : box(x[0]); if (b && (b.width > free * 0.5 || sz === 'mid')) o.bottom = Math.max(o.bottom, H - (b.top - hud.top));
      });
    }
    o.top += 8; if (o.right) o.right += 8; if (o.left) o.left += 8; o.bottom += 8;
    if (OS.Buddy && OS.Buddy.active && OS.Buddy.active()) o.bottom = Math.max(o.bottom, OS.Buddy.insets().bottom);      // the panel of the tutorial
    if (OS.Shadow && OS.Shadow.active && OS.Shadow.active() && OS.Shadow.insets) {     // the shadowing header and conversation
      var si = OS.Shadow.insets();
      o.top = Math.max(o.top, si.top || 0); o.bottom = Math.max(o.bottom, si.bottom || 0); o.right = Math.max(o.right, si.right || 0); o.left = Math.max(o.left, si.left || 0);
    }
    return round(o);
  }
  function round(o) { for (var k in o) o[k] = Math.max(0, Math.round(o[k])); return o; }

  /* ---------- floors and company card: short until hovered, or pinned open ----------
     With a mouse, the floors panel shows only its numbers and the company card only the company's name; the mouse
     over one opens it in place, on top of the scene, and its pin keeps it open. Kept under 'hud.pins'. A card that
     shows a person or a document is always open. css: .hud[data-pin-floors], .hud[data-pin-card]. */
  function syncPins() {
    if (!R.root) return;
    ['floors', 'card'].forEach(function (k) {
      var on = !!(S.pins && S.pins[k]), b = R.root.querySelector('[data-hud="pin"][data-v="' + k + '"]');
      R.root.setAttribute('data-pin-' + k, on ? '1' : '0');
      if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? 'Pinned open. Click to let it fold again' : (k === 'floors' ? 'Keep the floor names open' : 'Keep the company card open'); b.setAttribute('aria-label', b.title); }
    });
  }
  /* does the card take room away from the scene right now? Not while it is only the short company line. */
  function cardCovers() { return !isAway('card') && (touch() || size() === 'narrow' || !!(S.pins && S.pins.card) || detail()); }

  /* ---------- putting panels away ----------
     Every panel that stands in the view has a small button, its ear. A click rolls the panel up until nothing is left but
     the ear, which is then a tab with the panel's sign on it; another click brings the panel back. It is the panel itself
     that shrinks, so a tab stands in its panel's own place and cannot lie on anything. The H key puts everything away, and
     brings back what stood there before. Kept under 'hud.away' (what was put away or taken out by hand) and 'hud.before'
     (what H brings back); the hint line has a memory for each view, under 'hud.hints'. On foot the company card and the
     legend of a phone start as tabs, and so does the company card of a phone on its side. A click on somebody asks for
     their card, so its tab lasts until the next click. css: .hud-ear, [data-away="1"], .hud[data-cardaway="1"]. */
  var SLOTS = ['top', 'flows', 'legend', 'walklegend', 'card', 'walkcard', 'person', 'floors', 'quest', 'key', 'cam', 'walk'].concat(MODES.map(function (m) { return 'hint:' + m.id; }));
  function ear(k, cls, at) {
    return '<button type="button" class="hud-ear' + (cls ? ' ' + cls : '') + '" data-hud="ear" data-v="' + k + '" data-at="' + (at || PANELS[k].at) + '" aria-expanded="true">'
      + '<span class="hud-ear__i">' + ico(PANELS[k].icon, 16) + '</span><span class="hud-ear__n num"></span>' + ico('chevDown', 14) + '</button>';
  }
  function detail() { return !!(selected() || S.flow || request()); }       // the card is about somebody or something, not about the company
  function slot(k) {
    if (k === 'card') return detail() ? 'person' : onFoot() ? 'walkcard' : 'card';
    if (k === 'legend') return onFoot() ? 'walklegend' : 'legend';
    return k === 'hint' ? 'hint:' + modeInfo(state().mode).id : k;
  }
  function slotAway(s) {
    if (s.indexOf('hint:') === 0) return !!S.hintOff[s.slice(5)];
    return S.away[s] != null ? !!S.away[s] : startsAway(s);
  }
  function startsAway(s) { return s === 'walkcard' || s === 'walklegend' ? !!S.fold : s === 'card' && !!S.low && touch(); }
  function setSlot(s, on) { if (s.indexOf('hint:') === 0) S.hintOff[s.slice(5)] = on ? 1 : 0; else S.away[s] = on ? 1 : 0; }
  function keepAway() {
    var o = {}; for (var s in S.away) if (s !== 'person') o[s] = S.away[s];
    OS.store.set('hud.away', o); OS.store.set('hud.before', S.before); OS.store.set('hud.hints', S.hintOff);
  }
  function isAway(k) {
    if (shadowing() && (k === 'top' || k === 'flows' || k === 'walk')) return false;      // while somebody is being shadowed the view belongs to the conversation
    if (k === 'card' && stickSheet()) return !sheetUp();
    return slotAway(slot(k));
  }
  /* the panels that stand in this view now, open or as their tabs */
  function panels() {
    var up = sheetUp(), nar = size() === 'narrow', sh = shadowing();
    if (!world() || S.start) return [];
    return Object.keys(PANELS).filter(function (k) {
      if (k === 'cam') return !onFoot(); if (sh) return false;
      return k === 'walk' ? onFoot() : k === 'legend' ? nar && !up : k === 'quest' ? !!R.quest && !up : k === 'hint' ? !up : k === 'key' ? !up && !R.flowkey.hidden && glide.state(R.flowkey) !== 'shut' : true;
    });
  }
  function anyUp() { return panels().some(function (k) { return !isAway(k); }); }
  function canReturn() { return panels().some(function (k) { var s = slot(k); return isAway(k) && !(S.before ? S.before[s] : startsAway(s)); }); }      // allAway(false) would bring something back
  function putAway(k, on, keep) {
    if (!PANELS[k] || isAway(k) === !!on) return;
    if (k === 'card' && size() === 'narrow') {
      if (stickSheet()) { setSheet(on ? 'peek' : 'half'); return; }
      setSlot(slot(k), on);
      if (on) S.sheetWas = S.sheet;
      setSheet(on ? 'peek' : S.sheetWas || 'peek');
    } else setSlot(slot(k), on);
    if (keep !== false) keepAway();
    syncAway(); layoutSoon();
  }
  function allAway(on) {
    if (on) {
      var b = S.before; S.before = {};
      SLOTS.forEach(function (s) { S.before[s] = slotAway(s) && (!b || b[s]) ? 1 : 0; });      // one panel taken out in between does not make it forget the others
      SLOTS.forEach(function (s) { setSlot(s, true); });
      if (sheetUp()) setSheet('peek');
      if (!OS.store.get('hud.awaytold', false) && ui.toast) { OS.store.set('hud.awaytold', true); ui.toast({ kicker: 'All panels are away', title: touch() ? 'The small tabs bring them back' : 'H brings them back, or click a tab', ms: 5200 }); }
    } else {
      SLOTS.forEach(function (s) { if (S.before) setSlot(s, S.before[s]); else if (s.indexOf('hint:') === 0) setSlot(s, false); else delete S.away[s]; });
      S.before = null;
    }
    keepAway(); syncAway(); layoutSoon();
  }
  /* every panel as it should be now: what differs from what stands there glides */
  function syncAway() {
    if (!R.root || !world()) return;
    for (var k in PANELS) { if (S.put[k] !== isAway(k)) applyAway(k, isAway(k)); syncEar(k); }
  }
  function applyAway(k, on) {
    var el = { flows: R.filter, floors: R.floors.firstElementChild, key: R.flowkey, cam: R.view, walk: R.walk, legend: R.legend }[k];
    S.put[k] = on;
    if (k === 'top') topAway(on);
    else if (k === 'hint') renderHint();
    else if (k === 'quest') { if (R.quest) glide.show(R.quest, !on, { wide: 'both', done: layoutSoon }); }
    else if (k === 'card' && size() !== 'narrow') { R.root.setAttribute('data-cardaway', on ? '1' : '0'); glide.show(R.panel, !on, { wide: true, done: layoutSoon }); }
    else if (k === 'card') glide.change(R.sheet, function () { R.root.setAttribute('data-cardaway', on ? '1' : '0'); }, { wide: 'both', ghost: on, also: ['left', 'bottom'], done: layoutSoon });
    else glide.change(el, function () { el.setAttribute('data-away', on ? '1' : '0'); }, { wide: 'both', ghost: on, done: layoutSoon });
  }
  /* the top bar is several bars. One of them shrinks to the tab (the tools; on a phone the company's bar), the others roll up. */
  function topBars() { return [R.org.parentNode, R.size.parentNode, R.modes.parentNode, R.top.lastElementChild]; }
  function topAway(on) {
    var bars = topBars(), home = size() === 'narrow' ? bars[0] : bars[3], rest = bars.filter(function (b) { return b !== home; }), gone;
    function mark() { R.top.setAttribute('data-away', on ? '1' : '0'); }
    if (on) { rest.forEach(function (b) { glide.shut(b); }); glide.change(home, mark, { wide: 'both', ghost: true, done: layoutSoon }); return; }
    gone = rest.filter(function (b) { return b.hidden; });              // they are measured together, as they will stand; then each unrolls
    glide.change(home, function () { mark(); gone.forEach(function (b) { b.hidden = false; }); if (S.ready) fitTop(); }, { wide: 'both', done: layoutSoon });
    gone.forEach(function (b) { b.hidden = true; });
    rest.forEach(function (b) { glide.open(b); });
  }
  function syncEar(k) {
    var on = isAway(k), what = PANELS[k].name, n = '', p, c, w = world();
    if (k === 'card') { p = selected(); what = p ? 'the card of ' + p.name : S.flow ? 'the card of this document' : detail() ? 'the card of this workflow' : 'the company card'; }
    else if (k === 'floors') { c = w && w.floors[state().floor]; n = c ? c.label : ''; }
    else if (k === 'quest') { c = R.quest && R.quest.querySelector('.gm-count'); n = c ? c.textContent : ''; }
    Array.prototype.forEach.call(R.root.querySelectorAll('.hud-ear[data-v="' + k + '"]'), function (b) {
      if (b.closest('.is-ghost')) return;                              // the copy that fades keeps the look it had
      b.setAttribute('aria-expanded', on ? 'false' : 'true');
      b.title = (on ? 'Show ' : 'Put away ') + what + (touch() ? '' : '. H: all panels'); b.setAttribute('aria-label', (on ? 'Show ' : 'Put away ') + what);
      b.querySelector('.hud-ear__n').textContent = n;
      if (k === 'card') b.querySelector('.hud-ear__i').innerHTML = p ? figure(p.outside ? 'outside' : p.level, 13) : ico(S.flow ? 'route' : 'building', 16);
    });
  }
  Hud.panels = function () { return S.ready ? panels() : []; };
  Hud.isAway = function (k) { return S.ready && !!PANELS[k] && isAway(k); };
  Hud.putAway = function (k, on, keep) { if (S.ready) putAway(k, on !== false, keep); };
  Hud.allAway = function (on) { if (S.ready) allAway(on !== false); };

  /* ---------- walking: the short forms ----------
     On foot the scene has the screen: a one-line hint, the floors as numbers, the quest as its next step (js/ui/game.js
     listens to 'hud:fold'), and the company card as its tab. Clicking a person or a document brings the card for it.
     The ? key gives the long forms until the next visit. css: .hud[data-fold="1"]. */
  function folded() { return !S.start && ((!!S.fold && onFoot()) || !!S.low || !!S.short); }       // a low window has no room for the long forms either
  function syncFold() {
    if (!R.root) return;
    var f = folded(), was = R.root.getAttribute('data-fold') === '1';
    R.root.setAttribute('data-fold', f ? '1' : '0');
    if (f !== was) bus.emit('hud:fold', { folded: f });
  }
  function setFold(on, keep) {
    S.fold = !!on; delete S.away.walkcard; delete S.away.walklegend;
    if (keep !== false) { OS.store.set('hud.walkfold', S.fold); keepAway(); }
    syncFold(); renderHint(); syncAway(); layout(); layoutSoon();
  }
  /* A click on the scene, away from the card: whatever specific thing the card was showing goes away (a document,
     a requested workflow, the picked person) and the card is the short company line again. True if there was something. */
  Hud.dismiss = function () {
    if (!S.ready) return false;
    var did = false;
    if (S.flow) { S.flow = null; did = true; }
    if (S.wfOpen) { S.wfOpen = null; did = true; }
    if (did) renderBody(false);
    if (state().selectedId != null || S.sel != null) { OS.selectPerson(null); did = true; }
    if (did && size() === 'narrow' && S.sheet !== 'peek') setSheet('peek');
    return did;
  };
  /* true for a moment after a click outside a menu closed it: that click is not also meant for the scene */
  Hud.menuJustClosed = function () { return !!S.menuShut && Date.now() - S.menuShut < 450; };
  Hud.folded = function () { return S.ready ? folded() : false; };
  Hud.setFold = function (on, keep) { if (S.ready) setFold(on, keep); };

  /* ---------- actions from the HUD's own controls ---------- */
  function openChart() { if (has('OrgChart', 'open')) OS.OrgChart.open(); }
  function openGuide() { if (has('Game', 'openGuide')) OS.Game.openGuide(); }
  function help() {
    if (S.fold && onFoot() && !S.low) setFold(false, false);
    S.hintOff = {}; OS.store.set('hud.hints', {});
    ['top', 'flows', 'floors', 'quest', 'cam', 'walk'].forEach(function (k) { putAway(k, false); });      // the tour points at them
    renderHint(); layout();
    if (!S.start) startCoach(0);
  }
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-hud]') : null;
    if (!t || t.disabled || !R.root.contains(t)) return;
    var a = t.getAttribute('data-hud'), v = t.getAttribute('data-v'), p;
    switch (a) {
      case 'mode': if (OS.pickView) OS.pickView(v); else OS.setMode(v); break;
      case 'walls': if (OS.setWalls) OS.setWalls(!OS.walls()); break;
      case 'size': if (OS.setSize && +v !== (world() || {}).sizeIdx) OS.setSize(+v); break;
      case 'org': if (OS.setOrg && v !== ((world() || {}).org || {}).id) OS.setOrg(v); if (!S.start) closeMenu(true); break;
      case 'menu': S.menuFrom = t; openMenu(v); break;
      case 'floor': OS.setFloor(+v); break;
      case 'cam': if (OS.camera) OS.camera(v); break;
      case 'quality': OS.setQuality(v); break;
      case 'theme': if (OS.setTheme) OS.setTheme(OS.theme() === 'dark' ? 'light' : 'dark'); closeMenu(false); break;
      case 'help': closeMenu(false); help(); break;
      case 'chart': closeMenu(false); openChart(); break;
      case 'tutorial': closeMenu(false); OS.Buddy.start(); break;
      case 'guide': closeMenu(false); openGuide(); break;
      case 'start': if (has('Atlas', 'openMap')) OS.Atlas.openMap({}); else Hud.showStart(); break;
      case 'shadow': p = selected(); if (p && OS.shadow) OS.shadow(p.id); break;
      case 'highlight': p = selected(); if (p && OS.highlightPerson && OS.highlightPerson(p.id) && whoWalks() && OS.camera) OS.camera('capture'); break;
      case 'walk-shadow': shadowPicked(); break;
      case 'walk-wf': flowsOfPicked(); break;
      case 'walk-fly': if (OS.camera) OS.camera('fly'); break;
      case 'walk-view': if (OS.camera) OS.camera('view'); break;
      case 'walk-all': if (OS.setWalkAll && OS.Render) OS.setWalkAll(!OS.Render.walkAll); break;
      case 'walk-follow': if (has('Shadow', 'setFollow')) OS.Shadow.setFollow(!OS.Shadow.following()); break;
      case 'walk-lock': if (OS.camera) OS.camera('look'); break;
      case 'flowcolor':                                                 // recolour and keep the menu open, so the choices can be tried one after the other
        if (OS.setFlowColor) OS.setFlowColor(v);
        refreshMenu('flows');
        break;
      case 'flowtrails': case 'flowlift':
        if (t.getAttribute('data-hud') === 'flowtrails') OS.Sat.setTrails(v === '1'); else if (OS.setFlowLift) OS.setFlowLift(v === '1');
        refreshMenu('flows');
        break;
      case 'flows-sec':                                                 // fold or unfold one group of the Workflows menu: it unrolls in place
        if (S.menu === 'flows') {
          var fo = S.flowsOpen || (S.flowsOpen = {}), was = t.getAttribute('aria-expanded') === 'true';
          fo[v] = !was; t.setAttribute('aria-expanded', was ? 'false' : 'true');
          glide.show(t.nextElementSibling, !was);
        }
        break;
      case 'lift-go': rideLift(+v); break;
      case 'lift-close': closeLift(); S.liftQuiet = true; break;
      case 'pin': S.pins[v] = !S.pins[v]; OS.store.set('hud.pins', S.pins); syncPins(); if (t.blur) t.blur(); layout(); layoutSoon(); break;
      case 'flows':
        if (OS.setWalkFlows) {
          var st2 = state();
          OS.setWalkFlows(v === 'nothing' ? { none: true } : v === 'all' ? { all: true } : v === 'floor' ? { floor: st2.floor } : v === 'person' ? (st2.selectedId != null ? { personId: st2.selectedId } : null)
            : v.indexOf('dept:') === 0 ? { deptId: v.slice(5) } : v.indexOf('sh:') === 0 ? { shId: v.slice(3) } : v.indexOf('level:') === 0 ? { level: v.slice(6) } : v.indexOf('stage:') === 0 ? { stage: v.slice(6) } : v.indexOf('wf:') === 0 ? { wfId: v.slice(3) } : v.indexOf('doc:') === 0 ? { doc: v.slice(4) } : v.indexOf('find:') === 0 ? { find: v.slice(5) } : v.indexOf('flow:') === 0 ? { flowId: +v.slice(5) } : v.indexOf('person:') === 0 ? { personId: +v.slice(7) } : null);
          S.flowsFind = '';
        }
        closeMenu(true); break;
      case 'enter': Hud.hideStart(); break;
      case 'close': OS.selectPerson(null); break;
      case 'find': p = selected(); if (p) OS.selectPerson(p.id, { locate: true }); if (size() === 'narrow') setSheet('peek'); break;
      case 'reports-all': S.showAll = !S.showAll; p = selected(); var el = $('hud-reports'); if (p && el) glide.change(el, function () { keepFocus(el, function () { el.innerHTML = reportsIn(p); }); }); break;
      case 'flow-close': S.flow = null; bus.emit('flow:closed', {}); renderBody(false); if (size() === 'narrow' && !selected()) setSheet('peek'); break;
      case 'wf-close': S.wfOpen = null; renderBody(true); break;
      case 'ear': putAway(v, !isAway(v)); break;
      case 'all-away': closeMenu(true); allAway(v === '1'); break;
      case 'filter-clear': if (OS.clearFlows) OS.clearFlows(); else if (OS.setFlowFilter) OS.setFlowFilter(null); closeMenu(true); break;
      case 'filter-dept': if (OS.setFlowFilter) OS.setFlowFilter({ deptId: v }); closeMenu(true); break;
      case 'sheet': setSheet(S.sheet === 'peek' ? 'half' : S.sheet === 'half' && sheetHeights().full > sheetHeights().half + 8 ? 'full' : 'peek'); break;
      case 'coach-next': startCoach(S.coach + 1); break;
      case 'coach-end': endCoach(true); break;
    }
  }
  function onKey(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName, k = e.key;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    var overlay = !!(ui.overlayOpen && ui.overlayOpen());
    if (liftOpen() && !overlay) {
      if (k === 'Escape') { closeLift(); S.liftQuiet = true; e.preventDefault(); return; }
      if (liftKey(k)) { e.preventDefault(); e.stopPropagation(); return; }
    }
    if (k === 'Escape') {
      if (overlay) return;
      if (S.menu) closeMenu(true);
      else if (S.coach >= 0) endCoach(true);
      else if (S.start) { if (state().started) Hud.hideStart(); }
      else if (escLocks()) OS.camera('lock');                         // a workflow is highlighted: Esc switches between looking around and the cursor, what is lit up stays
      else if (S.flow) { S.flow = null; bus.emit('flow:closed', {}); renderBody(false); }
      else if (state().selectedId != null || S.sel != null) OS.selectPerson(null);
      else if (S.sheet !== 'peek') setSheet('peek');
      else if (state().mode === 'walk' && !doc.body.classList.contains('is-shadowing') && OS.camera && !touch()) OS.camera('lock');   // nothing left to close: Esc takes the mouse back for looking around (it gives it up by itself, the browser sees to that)
      return;
    }
    if (S.menu && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End')) {   // inside a menu the arrows move through it
      var items = Array.prototype.filter.call(R.menu.querySelectorAll('.hud-opt:not([disabled])'), vis), i = items.indexOf(doc.activeElement);
      if (items.length) { i = k === 'Home' ? 0 : k === 'End' ? items.length - 1 : (i + (k === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[i].focus(); }
      e.preventDefault(); e.stopPropagation(); return;
    }
    if (overlay || S.start) return;
    if (k === '5') { if (OS.setWalls) OS.setWalls(!OS.walls()); e.preventDefault(); return; }
    if (k >= '1' && k <= '4' && k.length === 1) { if (OS.pickView) OS.pickView(MODES[+k - 1].id); else OS.setMode(MODES[+k - 1].id); e.preventDefault(); }
    else if (k === 'o' || k === 'O') { openChart(); e.preventDefault(); }
    else if (k === 'g' || k === 'G') { openGuide(); e.preventDefault(); }
    else if (k === '?') { help(); e.preventDefault(); }
    else if ((k === 't' || k === 'T') && whoWalks()) { if (!e.repeat) shadowPicked(); e.preventDefault(); }
    else if ((k === 'r' || k === 'R') && whoWalks()) { if (!e.repeat) flowsOfPicked(); e.preventDefault(); }
    else if ((k === 'h' || k === 'H') && !shadowing()) { allAway(anyUp()); e.preventDefault(); }
  }

  /* ---------- events from the engine ---------- */
  function onWorld() {
    var w = world(); if (!w) return;
    unmount();
    S.flow = null; S.showAll = false; S.wfOpen = null;
    var id = state().selectedId;
    S.sel = id != null && w.people[id] ? id : null;
    if (S.menu) closeMenu(false);
    delete S.away.person;
    renderTop(); renderLegend(); renderFloors(); renderBody(false); renderFilter(); renderHint(); renderStart(); syncAway();
    layout();
  }
  function bind() {
    R.root.addEventListener('click', onClick);
    R.root.addEventListener('input', function (e) { if (e.target && e.target.id === 'hud-flows-find') findFlows(e.target.value); });
    R.root.addEventListener('keydown', function (e) {
      if (!e.target || e.target.id !== 'hud-flows-find') return;
      if (e.key === 'Enter') { var first = R.menu.querySelector('#hud-flows-found .hud-opt'); if (first) first.click(); e.preventDefault(); }
      else if (e.key === 'Escape') { if (e.target.value) { e.target.value = ''; findFlows(''); } else closeMenu(true); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'ArrowDown') { var nx = R.menu.querySelector('#hud-flows-found .hud-opt') || R.menu.querySelector('.hud-menu__list .hud-opt:not([disabled])'); if (nx) nx.focus(); e.preventDefault(); }
    });
    doc.addEventListener('keydown', onKey);
    doc.addEventListener('pointerdown', function (e) {
      if (S.menu && !R.menu.contains(e.target) && !(e.target.closest && e.target.closest('[data-hud="menu"]'))) { closeMenu(false); S.menuShut = Date.now(); }
    }, true);
    bindSheet();
    var evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    function live() { R.root.classList.add('is-live'); evs.forEach(function (n) { window.removeEventListener(n, live, true); }); }
    evs.forEach(function (n) { window.addEventListener(n, live, true); });   // nothing animates on a page nobody has touched yet
    window.addEventListener('resize', layoutSoon);
    if (window.ResizeObserver) { var ro = new ResizeObserver(layoutSoon); [R.root, R.top, R.card, R.dock, R.floors, R.badge, R.tracker].forEach(function (el) { ro.observe(el); }); }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layoutSoon, function () { /* fonts are optional */ });

    bus.on('world:built', onWorld);
    bus.on('person:selected', function (m) {
      var id = m && m.id != null ? m.id : null;
      if (id !== S.sel) { S.showAll = false; if (id != null) { S.flow = null; delete S.away.person; } }
      S.sel = id;
      var who = selected();                                   // a requested workflow stays while its department is on the card
      if (S.wfOpen && !(who && !who.outside && who.deptId === S.wfOpen.deptId)) S.wfOpen = null;
      renderBody(false);
      if (size() === 'narrow') setSheet(id != null ? (S.sheet === 'peek' ? 'half' : S.sheet) : (S.flow ? S.sheet : 'peek'));
      else layoutSoon();
    });
    bus.on('person:task', function (m) { if (m) refreshTask(m.id); });
    bus.on('floor:changed', syncFloor);
    bus.on('mode:changed', syncMode);
    bus.on('theme:changed', syncTheme);
    bus.on('quality:changed', function () {
      refreshMenu('quality');
    });
    bus.on('filter:changed', function () { renderFilter(); if (S.menu === 'filter') closeMenu(false); syncFlowsBtn(); layoutSoon(); });
    bus.on('filter:changed', function () {                              // the card's Highlight workflows button follows what is shown
      var b = R.root && R.root.querySelector('[data-hud="highlight"]'), p = selected();
      if (b) b.setAttribute('aria-pressed', p && OS.highlighted && OS.highlighted() === p.id ? 'true' : 'false');
    });
    bus.on('flowcolor:changed', function () { renderFlowKey(); layoutSoon(); });
    bus.on('walk:lift', function (m) { if (m && m.inside) { if (!S.liftQuiet && !S.riding) openLift(); } else { S.liftQuiet = false; closeLift(); } });
    bus.on('walk:liftask', function () { S.liftQuiet = false; if (liftOpen()) closeLift(); else openLift(); });
    ['mode:changed', 'shadow:started', 'world:built'].forEach(function (ev) { bus.on(ev, function () { closeLift(); S.liftQuiet = false; }); });
    ['filter:changed', 'mode:changed', 'world:built', 'shadow:started', 'shadow:ended'].forEach(function (ev) { bus.on(ev, function () { setTimeout(function () { renderFlowKey(); if (ev.indexOf('shadow') === 0) { renderFilter(); syncAway(); layoutSoon(); } }, 0); }); });
    bus.on('flow:clicked', function (m) {
      if (!m || !m.flow) return;
      S.flow = m.flow; delete S.away.person; renderBody(false);
      if (size() === 'narrow' && S.sheet === 'peek') setSheet('half');
    });
    bus.on('workflow:request', function (m) {
      var w = world(), entry = w && m && w.workflows[m.wfId]; if (!entry) return;
      var deptId = m.deptId && w.deptById[m.deptId] ? m.deptId : entry.deptId, p = selected();
      var same = S.wfOpen && S.wfOpen.deptId === deptId, own = p && !p.outside && p.deptId === deptId;
      S.wfOpen = { deptId: deptId, wfId: m.wfId }; delete S.away.person;
      if (mounted.wf && mounted.wf.open && (own || same) && $('hud-wf')) safe(function () { mounted.wf.open(m.wfId); });   // already on the card: open it in place
      else renderBody(false);
      if (size() === 'narrow') setSheet('full');
    });
    bus.on('walk:state', function (m) {
      if (!R.walk || !m) return;
      var bf = R.walk.querySelector('[data-hud="walk-fly"]'), bv = R.walk.querySelector('[data-hud="walk-view"]');
      if (bf) bf.setAttribute('aria-pressed', m.flying ? 'true' : 'false');
      if (bv) bv.setAttribute('aria-pressed', m.firstPerson ? 'true' : 'false');
      var bk = R.walk.querySelector('[data-hud="walk-lock"]');
      if (bk) bk.setAttribute('aria-pressed', m.mouseLook ? 'true' : 'false');
      if (R.hint && S.hintLock !== mouseLocks()) { renderHint(); layoutSoon(); }                    // the line below says how to look around now
    });
    bus.on('walk:layout', function () { syncMode(); });
    bus.on('walls:changed', function () { syncMode(); });
    bus.on('shadow:follow', function (m) { var b = R.walk && R.walk.querySelector('[data-hud="walk-follow"]'); if (b) b.setAttribute('aria-pressed', m && m.on ? 'true' : 'false'); });
    ['shadow:started', 'shadow:ended', 'laptop:opened', 'laptop:closed'].forEach(function (ev) { bus.on(ev, function () { setTimeout(layout, 60); }); });
    ['person:selected', 'filter:changed', 'mode:changed', 'world:built', 'shadow:started', 'shadow:ended', 'laptop:opened', 'laptop:closed', 'walk:state'].forEach(function (ev) { bus.on(ev, function () { setTimeout(renderWho, 0); }); });
    bus.on('walk:prompt', function (m) { S.prompt = m && m.text ? String(m.text) : null; renderPrompt(); layoutSoon(); });
    bus.on('game:changed', function () { if (S.start) renderStart(); setTimeout(function () { syncEar('quest'); }, 0); layoutSoon(); });
  }

  /* ---------- public ---------- */
  Hud.init = function () {
    if (S.ready) return Hud;
    var root = $('hud');
    if (!root) { root = doc.createElement('div'); root.id = 'hud'; doc.body.appendChild(root); }
    root.classList.add('hud');
    root.setAttribute('data-size', 'wide'); root.setAttribute('data-sheet', 'peek'); root.setAttribute('data-start', '0'); root.setAttribute('data-sel', 'none');
    root.setAttribute('data-fold', '0'); root.setAttribute('data-card', 'org'); root.setAttribute('data-pin-floors', '0'); root.setAttribute('data-pin-card', '0');
    R.root = root;
    R.tip = doc.createElement('div'); R.tip.className = 'hud-tip panel'; R.tip.hidden = true; R.tip.setAttribute('role', 'tooltip');
    S.hintOff = OS.store.get('hud.hints', {}) || {};
    S.fold = OS.store.get('hud.walkfold', true) !== false;
    S.away = OS.store.get('hud.away', null) || {}; S.before = OS.store.get('hud.before', null);
    S.pins = OS.store.get('hud.pins', null) || {};
    build(); root.appendChild(R.tip);
    bind();
    S.ready = true;
    syncTheme();
    if (world()) onWorld();
    syncMode();
    return Hud;
  };
  Hud.refresh = function () { if (S.ready) { onWorld(); syncMode(); syncFloor(); } };
  /* hooks for the harness: put the HUD in a state that normally needs a click or a drag */
  Hud._sheet = function (st) { if (S.ready) setSheet(st); };
  Hud._coach = function (i) { if (S.ready) { if (i < 0) endCoach(false); else startCoach(i); } };
  Hud._menu = function (kind) { if (S.ready) openMenu(kind); };
})();
