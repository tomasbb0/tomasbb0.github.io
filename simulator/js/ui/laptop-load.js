/* Cutaway: the small stand-in for js/ui/laptop.js. That file and css/laptop.css are large and nobody needs them before the
   first shadowing, so the page starts without them. This file stands in index.html in their place and
     - answers OS.Laptop.kindOf(person) itself: 'screen' or 'hands' (the talk asks right at its beginning; laptop.js uses the same function),
     - fetches the two files a few seconds after the building stands, when the browser has nothing to do; at once when a
       shadowing starts, when somebody opens a laptop, or when the address asks for one (#laptop, #laptoprole),
     - remembers what was asked in the meantime (open, show, setMode, step, play, pause, tab, setBounds) and does it as soon as
       they are there. laptop.js fills the same object, so OS.Laptop stays the same thing for everybody.
   OS.Laptop.ready(done, failed)   calls done(OS.Laptop) when the real one is there, at once if it already is. Starts the download.
   OS.Laptop.loaded                true from then on.
   A failed download says so in one line, tells the shadowing that there is no screen ('laptop:closed'), and is tried again at
   the next opening. Where a page has script and link tags for the two files as well, nothing is fetched twice. Runs in node too. */
(function (root) {
  'use strict';
  var OS = root.OS = root.OS || {}, D = root.document || null, L = OS.Laptop = OS.Laptop || {};
  if (L.kindOf) return;

  /* ---------- a job done at a screen, or with the hands? ----------
     Decided from the data alone: where the role works (the kind of department, the station), its title, its level and what it
     uses. A role's data may say hands: true or false. Managers and above, planners, clerks, analysts and anyone whose tools are
     mostly software are 'screen'; in doubt, 'screen'. */
  function has(set, w) { return w ? set.indexOf(' ' + w + ' ') >= 0 : false; }
  var HANDS_DEPT = ' warehouse dock lot garage factory ward store clinic lab workshop yard depot plant kitchen ';
  var SCREEN_DEPT = ' callcenter office engineering legal exec branch trading control studio ';
  var HANDS_STATION = ' floor bay bench machine ';
  var HANDS_TITLE = /\b(picker|packer|crater|forklift|operator|driver|mechanic|technician|technologist|electrician|machinist|welder|assembler|apprentice|loader|worker|porter|transporter|nursing assistant|nurse|phlebotomist|associate|stocker|cashier|cleaner|washer|detailer|valet|sorter|marshal|courier|orderly|agent)\b/i;
  var SCREEN_TITLE = /\b(manager|director|head|chief|officer|supervisor|lead|leader|planner|scheduler|coordinator|clerk|analyst|engineer|controller|accountant|buyer|dispatcher|administrator|designer|developer|scientist|pharmacist|physician|doctor|surgeon|anesthesiologist|radiologist|hospitalist|attending|resident|fellow|educator|trainer|recruiter|auditor|registrar|coder|biller|secretary|advisor|adviser|consultant|counsel|specialist|assessor|estimator|representative|it|service desk (?:technician|analyst|agent)|help desk|helpdesk)\b/i;
  var TRADE_TITLE = /\b(picker|packer|crater|forklift|operator|driver|mechanic|technician|technologist|electrician|machinist|welder|assembler|loader|porter|transporter|washer|detailer|sorter|marshal|courier)\b/i;
  var EQUIPMENT = /\b(handheld|scanner|tablet|radio|pager|printer|terminal|machine|truck|forklift|pallet|jack|cart|monitor|cabinet|conveyor|scale|meter|tools?|wrench|lift|key wall|keys|vacuum|hose|pump|panel|camera|checklist|printed|paper|clipboard|whiteboard|label|tray|bench|gauge|drill|lathe|cnc|crane|trailer|wash|microscope|analyzer|centrifuge|console|kit|sheets?|lists?|tester|register|till|tunnel|board|cards?)\b/i;
  var COMPUTER = /\b(laptop|desktop|workstation|pc)\b/i;
  function roleOverride(world, roleId) {
    var ro = world && world.roles ? world.roles[roleId] : null, raw = ro && ro.raw ? ro.raw : null;
    if (raw && typeof raw.hands === 'boolean') return raw.hands;
    var x = root.ORGSIM_EXTRA && world && world.org ? root.ORGSIM_EXTRA[world.org.id] : null, e = x && x.roles ? x.roles[roleId] : null;
    return e && typeof e.hands === 'boolean' ? e.hands : null;
  }
  function isEquipment(t) { return EQUIPMENT.test(t) && !/spreadsheet|in excel|google sheets|flowsheet|dashboard|portal/i.test(t); }
  function kindOfPerson(p, world) {
    world = world || OS.world;
    if (!p || p.outside) return 'screen';
    if (world && world.org && world.org.exact && /^(?:bench|floor|bay)$/.test(p.station)) return 'hands';                  // entered as a job done with the hands
    var forced = roleOverride(world, p.roleId);
    if (forced != null) return forced ? 'hands' : 'screen';
    var title = String(p.title || '');
    if (p.levelIdx <= 2 || SCREEN_TITLE.test(title)) return 'screen';
    var dept = world && world.deptById && p.deptId ? world.deptById[p.deptId] : null, dk = dept ? dept.kind : '';
    var dh = has(HANDS_DEPT, dk), sh = has(HANDS_STATION, p.station) && !has(SCREEN_DEPT, dk), desk = p.station === 'desk' || p.station === 'office';
    var ht = HANDS_TITLE.test(title), tools = (p.tools || []).filter(Boolean), equip = tools.filter(isEquipment).length, soft = tools.length - equip;
    var computer = tools.some(function (t) { return COMPUTER.test(t); });
    if (ht && (sh || (dh && !desk))) return computer || (tools.length >= 2 && !equip) ? 'screen' : 'hands';   // a hands-on title in a hands-on place
    if ((dh || TRADE_TITLE.test(title)) && tools.length && equip >= soft && !computer && !desk) return 'hands';                       // mostly equipment in the hands
    if (dh && sh && !tools.length) return 'hands';                                                                // no tools known: the place decides
    return 'screen';
  }
  /* takes a person of the world, or an id */
  L.kindOf = function (person, world) {
    world = world || OS.world;
    if (typeof person === 'number' && world && world.people) person = world.people[person];
    return kindOfPerson(person, world);
  };

  /* ---------- until the real one is there ---------- */
  L.loaded = false;
  var wish = null, frees = null, calls = [], state = 'none', slow = null, RANK = { show: 0, setMode: 1, step: 2, play: 3, pause: 3 };
  L.open = function (id, opts) {
    var w = OS.world, p = w && w.people ? w.people[id] : null;
    if (!p || !D) return false;
    wish = { id: id, opts: opts || {}, then: [], hands: L.kindOf(p) === 'hands' };
    root.clearTimeout(slow); slow = root.setTimeout(function () { if (wish && !L.loaded) say('One moment, the ' + thing() + ' is loading.', 2600); }, 1200);
    load();
    return true;
  };
  L.close = function () { wish = null; root.clearTimeout(slow); };
  ['show', 'setMode', 'step', 'play', 'pause', 'tab'].forEach(function (name) {
    L[name] = function () {                                            // a later wish replaces the earlier ones it would undo
      if (!wish) return name === 'tab' ? null : undefined;
      var r = RANK[name];
      wish.then = wish.then.filter(function (c) { return r == null ? c[0] !== name : RANK[c[0]] == null || RANK[c[0]] < r; });
      wish.then.push([name, [].slice.call(arguments)]);
      return name === 'tab' ? null : undefined;
    };
  });
  L.isOpen = function () { return false; };
  L.state = function () { return null; };
  L.tabs = function () { return []; };
  L.insets = function () { return { top: 0, right: 0, bottom: 0, left: 0 }; };
  L.setBounds = function (b) { frees = frees || {}; for (var k in b || {}) frees[k] = b[k]; };
  L.advance = function () {};
  L.ready = function (done, failed) { calls.push([done, failed]); load(); };
  /* laptop.js calls this with its last line: from here on every name above is the real thing */
  L._arrived = function () {
    var w = wish, c = calls; if (L.loaded) return;
    L.loaded = true; state = 'done'; wish = null; calls = []; root.clearTimeout(slow);
    if (frees) L.setBounds(frees);
    if (w) { L.open(w.id, w.opts); w.then.forEach(function (x) { L[x[0]].apply(L, x[1]); }); }
    c.forEach(function (x) { if (x[0]) x[0](L); });
  };

  /* ---------- fetching ---------- */
  if (!D) return;
  var at = D.currentScript && D.currentScript.getAttribute('src') || 'js/ui/laptop-load.js', base = at.replace(/js\/ui\/laptop-load\.js.*$/, ''), tail = /\?.*$/.exec(at) || [''];
  function thing() { return wish && wish.hands ? 'work sheet' : 'screen'; }
  function say(text, ms) { if (OS.ui && OS.ui.toast) OS.ui.toast({ title: text, ms: ms }); }
  function fetchOne(node, ok) {
    var over = false, t = root.setTimeout(function () { end(false); }, 45000);
    function end(good) { if (over) return; over = true; root.clearTimeout(t); if (good) return ok(); node.remove(); failed(); }
    node.onload = function () { end(true); }; node.onerror = function () { end(false); };
    return node;
  }
  function style(next) {                                               // where it stood in the page: before css/shadow.css
    if (D.querySelector('link[href*="css/laptop.css"]')) return next();
    var l = D.createElement('link'), s = D.querySelector('link[href*="css/shadow.css"]');
    l.rel = 'stylesheet'; l.href = base + 'css/laptop.css' + tail[0]; fetchOne(l, next);
    if (s) s.parentNode.insertBefore(l, s); else D.head.appendChild(l);
  }
  function load() {
    if (state !== 'none' || L.loaded) return;
    state = 'on the way';
    style(function () {                                                // the look first, so that nothing ever shows without it
      if (L.loaded) return;
      var s = D.createElement('script'); s.src = base + 'js/ui/laptop.js' + tail[0]; s.async = true;
      fetchOne(s, function () { if (!L.loaded) failed(); }); D.head.appendChild(s);
    });
  }
  function failed() {
    var w = wish, c = calls, what = thing(); if (L.loaded) return;
    state = 'none'; wish = null; calls = []; root.clearTimeout(slow);
    if (w) { say('The ' + what + ' could not be loaded. Check the connection and open it again.', 6000); if (OS.bus) OS.bus.emit('laptop:closed', { id: w.id }); }
    c.forEach(function (x) { if (x[1]) x[1](); });
  }
  if (!OS.bus) return;
  var later = null;
  OS.bus.on('world:built', function () {                               // other people now: an open wish is void
    if (L.loaded) return;
    wish = null; root.clearTimeout(later);
    if (/[#&]laptop(?:role)?(?:=|&|$)/.test(root.location ? root.location.hash : '')) return load();
    later = root.setTimeout(function () { if (root.requestIdleCallback) root.requestIdleCallback(load, { timeout: 6000 }); else load(); }, 4000);
  });
  OS.bus.on('shadow:started', load);
})(typeof window !== 'undefined' ? window : globalThis);
