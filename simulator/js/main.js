/* Cutaway: the glue. Builds the world for the chosen organization and size, owns OS.state, implements the
   actions the UI modules call (docs/CONTRACT.md and docs/HUD.md), turns clicks on the canvas into selections,
   and runs the frame loop. Loaded last. */
(function () {
  'use strict';
  var OS = window.OS, R = OS.Render, C = OS.Cam, S = OS.Sim, Sat = OS.Sat;
  var st = (OS.state = OS.state || {});
  st.orgId = null; st.sizeIdx = 1; st.mode = 'stack'; st.floor = 0; st.selectedId = null; st.wfFilter = null; st.flowFilter = null; st.started = false;
  var canvas = null, last = 0, time = 0, frames = 0, running = true, fade = null, dbg = {};

  function orgs() { return OS.ORG_ORDER.filter(function (id) { return window.ORGSIM_DATA && window.ORGSIM_DATA[id]; }); }
  function toast(title, kicker) { if (OS.ui && OS.ui.toast) OS.ui.toast({ title: title, kicker: kicker || '', ms: 3600 }); }
  function world() { return OS.world; }
  function tileOf(p) { return p.floor >= 0 ? p.floor : OS.layout.floors.length + p.siteIdx; }
  /* where a person's desk will be once the view has settled */
  function homePos(id) { var e = S.ents[id], t = R.tile(e.tile); return { x: t.tx + e.home.x, y: t.ty, z: t.tz + e.home.z, tile: t }; }

  /* ------------------------------------------------------------------ building a world */
  function build(orgId, sizeIdx) {
    var org = window.ORGSIM_DATA[orgId]; if (!org) return false;
    var first = !OS.world;
    st.orgId = orgId; st.sizeIdx = sizeIdx; st.selectedId = null; st.flowFilter = null; st.wfFilter = null;
    R.peel = false;
    var w = OS.buildWorld(org, sizeIdx, 1), layout = OS.buildLayout(w);
    OS.world = w; OS.layout = layout;
    st.floor = Math.min(st.floor, w.floors.length - 1);
    S.init(w, layout);
    S.player.active = st.mode === 'walk';
    R.setSelected(null); R.setHover(null);
    walkFlows = false; focusBack = undefined;                      // whatever was singled out belonged to the company before
    R.setWorld(w, layout, st.mode, st.floor);
    Sat.setWorld(w, layout);
    if (st.mode === 'walk') C.placePlayer(st.floor, 'lobby');
    C.follow(null);
    C.preset(st.mode, first);
    OS.store.set('last', { orgId: orgId, sizeIdx: sizeIdx });
    OS.bus.emit('world:built', { world: w });
    OS.bus.emit('person:selected', { id: null, person: null });
    OS.bus.emit('filter:changed', { filter: null });
    OS.bus.emit('floor:changed', { floor: st.floor });
    if (st.started && st.mode !== 'walk') visitFloor(st.floor);
    return true;
  }
  function visitFloor(i) {
    var f = OS.world.floors[i]; if (!f) return;
    f.deptIds.forEach(function (id) { OS.bus.emit('dept:visited', { deptId: id }); });
  }

  /* ------------------------------------------------------------------ actions */
  OS.setOrg = function (orgId) { if (orgId !== st.orgId) { st.floor = 0; build(orgId, st.sizeIdx); } };
  OS.setSize = function (i) { i = OS.clamp(i | 0, 0, OS.SIZES.length - 1); if (i !== st.sizeIdx) build(st.orgId, i); };

  var dropNext = false;                                              // Walk was picked: the player drops out of the view instead of starting in the lobby
  var talkNext = false;                                              // walking begins only because a talk does: the cursor stays free for it
  OS.setMode = function (mode) {
    if (['floor', 'stack', 'walk', 'map'].indexOf(mode) < 0 || !OS.world) return;
    if (mode === st.mode) { C.preset(mode); return; }
    // walking keeps what was on screen: one floor after the floor plan, the whole building after "all floors"
    // Walking is done in one of the three layouts: the floor plan, all floors, or the satellite map. It starts in the one that was showing.
    if (mode === 'walk' && st.mode !== 'walk') R.walkLayout = st.mode === 'stack' || st.mode === 'map' ? st.mode : 'floor';
    R.walkAll = mode === 'walk' && R.walkLayout === 'stack';
    var was = st.mode, sel = st.selectedId != null ? OS.world.people[st.selectedId] : null, fl0 = st.floor, falls = mode === 'walk' && dropNext, looked = R.peel || was === 'floor';
    if (sel && sel.floor >= 0 && mode === 'floor' && was !== 'floor') st.floor = sel.floor;      // whoever is selected stays in view: the floor plan opens on their floor
    st.mode = mode; dropNext = false;
    var whole = !R.peel, shut = !!R.walls, walls = wallsNow(); R.peel = false;
    R.walls = walls;                                                 // shown by the next step, R.arrange
    S.player.active = mode === 'walk';
    if (mode === 'walk' && !falls) C.placePlayer(st.floor, 'lobby');
    C.showStick(mode === 'walk');
    R.arrange(mode, st.floor, falls && whole && (walls === shut || !R.walkAll));      // walking keeps the layout, so nothing has to move, except the floors that were lifted off, and floors that stood apart and close up
    if (falls) { st.floor = C.dropIn(looked ? st.floor : null, !shut); R.focusFloor(st.floor); }
    else C.preset(mode);
    if (mode === 'map' && st.selectedId != null && !st.flowFilter) OS.setFlowFilter({ personId: st.selectedId });
    if (mode !== 'map' && !walkFlows && st.flowFilter && (st.flowFilter.personId != null || st.flowFilter.floor != null)) OS.setFlowFilter(null);   // what the Workflows menu picked stays from view to view
    Sat.refresh();
    OS.bus.emit('mode:changed', { mode: mode });
    if (walls !== shut) OS.bus.emit('walls:changed', { on: walls });
    var ua = window.navigator.userActivation;                      // walking starts with the mouse locked, when a click or a key brought us here (browsers allow it only then)
    if (mode === 'walk' && !talkNext && ua && ua.isActive && C.capture) C.capture();
    if (st.floor !== fl0) OS.bus.emit('floor:changed', { floor: st.floor });
    if (mode === 'floor') visitFloor(st.floor);
  };

  OS.setFloor = function (i, opts) {
    if (!OS.world) return;
    i = OS.clamp(i | 0, 0, OS.world.floors.length - 1);
    var changed = i !== st.floor, L = OS.layout, t;
    st.floor = i;
    if (st.mode === 'floor' || st.mode === 'walk') {
      if (changed && !(st.mode === 'walk' && (R.walkAll || R.walkLayout === 'map'))) { R.arrange(st.mode, i); if (st.mode === 'floor') C.set({ tx: 0, ty: 0, tz: 0.5 }); }
      else if (changed) R.focusFloor(i);
      if (st.mode === 'walk' && !(opts && opts.keepPlayer)) C.placePlayer(i, 'lobby');
    } else if (st.mode === 'stack') {
      R.peel = i < OS.world.floors.length - 1;
      R.arrange('stack', i);
      C.set({ tx: 0, ty: i * L.floorH * R.gap(), tz: 0, pitch: Math.max(C.goal.pitch, 0.78) });
      C.set({ dist: C.fitDist(L.W / 2, 3, L.D / 2, C.goal.pitch) * 1.2 });
    } else {
      t = R.tile(i);
      C.focus(t.tx, 0, t.tz, C.fitDist(L.W / 2, 0, L.D / 2, 1.555) * 1.1);
      OS.setFlowFilter({ floor: i });                              // satellite view: picking a floor lights up every document that leaves from it or arrives on it
    }
    OS.bus.emit('floor:changed', { floor: i });
    if (st.mode !== 'walk') visitFloor(i);
  };

  function locate(p) {
    var L = OS.layout, e = S.ents[p.id];
    if (p.floor < 0 && st.mode === 'walk') OS.setMode('map');
    if (p.floor >= 0 && (p.floor !== st.floor || (st.mode === 'stack' && !R.peel))) OS.setFloor(p.floor);
    var h = homePos(p.id);
    if (st.mode === 'walk') { if (e.home.ax != null) C.walkTo(e.home.ax, e.home.az); return; }
    C.focus(h.x, h.y, h.z, st.mode === 'map' ? 46 : st.mode === 'stack' ? 44 : 30);
    R.pulse(p.id, 3);
    void L;
  }
  OS.selectPerson = function (id, opts) {
    if (!OS.world) return;
    if (id != null && !OS.world.people[id]) id = null;
    if (focusBack !== undefined && st.flowFilter && st.flowFilter.glass && st.flowFilter.personId !== (id == null ? null : +id)) endFocus();   // "Highlight workflows" belongs to one person
    st.selectedId = id == null ? null : +id;
    R.setSelected(st.selectedId);
    Sat.pin(null);
    var p = st.selectedId == null ? null : OS.world.people[st.selectedId];
    if (p && opts && opts.locate) locate(p);
    if (st.mode === 'map') OS.setFlowFilter(p ? { personId: p.id } : null);
    else if (!p && st.flowFilter && st.flowFilter.personId != null) OS.setFlowFilter(null);
    Sat.refresh();
    OS.bus.emit('person:selected', { id: st.selectedId, person: p });
  };

  /* nearest person holding a role, exec or stakeholder id */
  function nearest(refId) {
    var ent = OS.world.entity(refId), ids = ent.people || [];
    if (!ids.length) return null;
    var best = null, bs = 1e9;
    ids.forEach(function (id) {
      var p = OS.world.people[id], sc = p.floor < 0 ? 50 : Math.abs(p.floor - st.floor) * 4;
      if (id === st.selectedId) sc += 2;
      if (sc < bs) { bs = sc; best = id; }
    });
    return best;
  }
  OS.locateRef = function (refId) {
    if (!OS.world) return;
    var id = nearest(refId), ent = OS.world.entity(refId);
    if (id == null) { toast('Nobody is a ' + ent.title + ' at this company size. Try a larger size.', 'Not here'); return; }
    OS.selectPerson(id, { locate: true });
  };
  OS.gotoDept = function (deptId) {
    if (!OS.world) return;
    var d = OS.world.deptById[deptId];
    if (!d) { toast('This department does not exist at this company size. Try a larger size.', 'Not here'); return; }
    if (d.floor !== st.floor || st.mode === 'stack' || st.mode === 'map') OS.setFloor(d.floor);
    var plan = OS.layout.floors[d.floor], zn = plan.zones.filter(function (z) { return z.deptId === deptId; })[0], t = R.tile(d.floor);
    if (zn) {
      var zx = (zn.x0 + zn.x1) / 2, zz = (zn.z0 + zn.z1) / 2;
      if (st.mode === 'walk') C.walkTo(zx, zz);
      else if (st.mode !== 'stack') C.focus(t.tx + zx, t.ty, t.tz + zz, C.fitDist((zn.x1 - zn.x0) / 2 + 2, 1, (zn.z1 - zn.z0) / 2 + 2, C.goal.pitch) * 1.1);
      R.pulse({ x: t.tx + zx, y: t.ty, z: t.tz + zz }, 4);
    }
    OS.bus.emit('dept:visited', { deptId: deptId });
  };
  OS.openWorkflow = function (wfId) {
    if (!OS.world) return;
    var entry = OS.world.workflows[wfId];
    if (!entry) { toast('This workflow is not running at this company size. Try a larger size.', 'Not here'); return; }
    var d = OS.world.deptById[entry.deptId], sel = st.selectedId != null ? OS.world.people[st.selectedId] : null;
    st.wfFilter = wfId;
    if (!sel || sel.deptId !== d.id) OS.selectPerson(d.headId, { locate: st.mode !== 'map' });
    OS.bus.emit('workflow:request', { deptId: d.id, wfId: wfId });
  };
  /* Which documents are shown. picked: chosen in the Workflows menu or by a click, so it stays from view to view.
     back: what to return to when a click on one document ends (undefined: nothing was singled out by a click). */
  var walkFlows = false, focusBack;
  function applyFilter(f, picked, back) {
    if (f && !(f.none || f.all || f.doc != null || f.find != null || f.wfId || f.deptOf || f.deptId || f.level || f.stage || f.shId || f.personId != null || f.floor != null || f.flowId != null)) f = null;
    st.flowFilter = f || null; walkFlows = !!(picked && f); focusBack = back;
    Sat.setFilter(st.flowFilter);
    OS.bus.emit('filter:changed', { filter: st.flowFilter });
  }
  OS.setFlowFilter = function (f) { applyFilter(f, false, undefined); };
  /* A click on one flying document, or on its line, in a view of the building: only that hand-off stays, with the person who
     sends it, the person who receives it and what they work at. Everything else turns to glass until something else is clicked. */
  function pickFlow(flow) {
    Sat.pin(flow); OS.bus.emit('flow:clicked', { flow: flow });
    if (!flow || (st.mode === 'map' && focusBack === undefined) || (st.flowFilter && st.flowFilter.flowId === flow.id)) return;
    applyFilter({ flowId: flow.id }, true, focusBack !== undefined ? focusBack : { f: st.flowFilter, picked: walkFlows });
  }
  function endFocus() {
    if (focusBack === undefined) return false;
    var b = focusBack, bf = b.f;
    // what a view lights up by itself belongs to that view: on the satellite map the selected person's documents, elsewhere nothing
    if (st.mode === 'map') { if (!bf && st.selectedId != null) bf = { personId: st.selectedId }; }
    else if (bf && !b.picked && (bf.personId != null || bf.floor != null)) bf = null;
    Sat.pin(null); applyFilter(bf, b.picked, undefined); return true;
  }
  OS.focusFlow = function (id) { var f = OS.world && OS.world.flows[id]; if (f) pickFlow(f); };
  /* "Highlight workflows" on a person's card, in every view, and kept when the view changes: that person, every hand-off to and from them,
     whoever is at the other end and what all of them work at stay solid; the rest turns to glass. The same call again, a
     click on anything else or the cross on the Workflows bar ends it and gives back what was shown before. */
  OS.highlightPerson = function (id) {
    var w = OS.world; if (!w || id == null || !w.people[id]) return false;
    id = +id;
    if (OS.highlighted() === id) { endFocus(); return false; }
    var n = 0; w.flows.forEach(function (fl) { if (fl.fromId === id || fl.toId === id) n++; });
    if (!n) { toast(w.people[id].first + ' sends and receives no documents at this company size.', 'No workflows'); return false; }
    Sat.pin(null);
    applyFilter({ personId: id, glass: true }, true, focusBack !== undefined ? focusBack : { f: st.flowFilter, picked: walkFlows });
    return true;
  };
  OS.highlighted = function () { return focusBack !== undefined && st.flowFilter && st.flowFilter.glass && st.flowFilter.personId != null ? st.flowFilter.personId : null; };
  OS.focusedFlow = function () { return focusBack !== undefined && st.flowFilter ? st.flowFilter.flowId : null; };
  /* the cross on the Workflows bar: a singled-out document gives back what was shown before, anything else clears */
  OS.clearFlows = function () { if (!endFocus()) applyFilter(null, false, undefined); };
  /* How the workflow lines and documents are coloured: 'none' (one colour), 'stage', 'team' or 'level'. Kept. */
  OS.setFlowColor = function (m) { Sat.setColorBy(m); OS.store.set('flowcolor', Sat.colorBy()); OS.bus.emit('flowcolor:changed', { by: Sat.colorBy() }); };
  /* Between floors: straight through the slabs, or by the lift. Kept. */
  OS.setFlowLift = function (on) { Sat.setViaLift(!!on); OS.store.set('flowlift', !!on); OS.bus.emit('flowlift:changed', { on: !!on }); };
  /* One workflow picked in a view of the building: everything else turns to pale glass, the people who take part stay solid */
  function syncXray() {
    var f = st.flowFilter, ids = null, w = OS.world;
    if (f && w && !(OS.Shadow && OS.Shadow.active && OS.Shadow.active())) {
      var list = f.flowId != null ? [f.flowId] : f.wfId && w.workflows[f.wfId] ? w.workflows[f.wfId].flows : null;
      if (!list && ((f.glass && f.personId != null && w.people[f.personId]) || f.doc != null || f.find != null)) {      // one person's documents, or all that share a name
        list = []; w.flows.forEach(function (fl) { if (f.personId != null ? fl.fromId === f.personId || fl.toId === f.personId : f.doc != null ? fl.doc === f.doc : Sat.finds(fl, f.find)) list.push(fl.id); });
      }
      if (list) {
        var seen = {}; ids = [];
        list.forEach(function (fid) { var fl = w.flows[fid]; if (!fl) return; [fl.fromId, fl.toId].forEach(function (id) { if (id != null && !seen[id] && w.people[id]) { seen[id] = 1; ids.push(id); } }); });
        if (!ids.length) ids = null;
      }
    }
    if (R.setXray) R.setXray(ids);
    if (Sat.setOnTop) Sat.setOnTop(!!ids);
  }
  /* Walk view: which documents fly between the desks while the player walks (the Workflows button in the walk options).
     { all: true }, { floor }, { deptId }, { wfId }, { personId } or null for none. It ends when the walk view is left. */
  OS.setWalkFlows = function (f) { applyFilter(f || null, true, undefined); };
  OS.walkFlows = function () { return walkFlows ? st.flowFilter : null; };
  /* from a workflow's card: single that workflow out in a view of the building */
  OS.showWorkflowHere = function (wfId) {
    if (!OS.world || !OS.world.workflows[wfId] || !OS.world.workflows[wfId].flows.length) { toast('This workflow is not running at this company size.', 'Not here'); return; }
    if (st.mode === 'map') OS.setMode('stack');
    OS.setWalkFlows({ wfId: wfId });
  };
  OS.showWorkflowOnMap = function (wfId) {
    if (!OS.world || !OS.world.workflows[wfId]) { toast('This workflow is not running at this company size.', 'Not here'); return; }
    if (st.mode !== 'map') OS.setMode('map');
    OS.setFlowFilter({ wfId: wfId });
    var b = Sat.bounds({ wfId: wfId });
    if (b) C.set({ tx: b.x, tz: b.z, dist: Math.max(40, C.fitDist(b.hw, 0, b.hd, 1.555) * 1.15) });
  };
  OS.hintStep = function (step) {
    if (!OS.world || !step) return;
    var w = OS.world, id, p;
    if (step.type === 'dept') return OS.gotoDept(step.dept);
    if (step.type === 'role' || step.type === 'stakeholder') {
      var ref = step.role || step.stakeholder; id = nearest(ref);
      if (id == null) { toast('Nobody here holds that role at this size. Try a larger company size.', 'Hint'); return; }
      p = w.people[id];
      if (p.floor < 0 && st.mode === 'walk') OS.setMode('floor');
      if (p.floor >= 0 && p.floor !== st.floor) OS.setFloor(p.floor);
      var h = homePos(id);
      if (st.mode === 'walk') C.walkTo(S.ents[id].home.ax, S.ents[id].home.az); else C.focus(h.x, h.y, h.z, 30);
      R.pulse(id, 9);
      toast('Click the person inside the pulsing ring.', 'Hint');
      return;
    }
    if (step.type === 'doc') {
      var fl = w.flows.filter(function (f) { return f.doc === step.doc; })[0];
      if (!fl) { toast('That document does not travel at this company size. Try a larger size.', 'Hint'); return; }
      OS.showWorkflowOnMap(fl.wfId);
      toast('Click the moving "' + step.doc + '".', 'Hint');
      return;
    }
    if (step.type === 'workflow') {
      var entry = w.workflows[step.workflow];
      if (!entry) { toast('That workflow is not running at this size. Try a larger size.', 'Hint'); return; }
      var d = w.deptById[entry.deptId];
      OS.gotoDept(d.id); R.pulse(d.headId, 9);
      toast('Click anyone in ' + d.name + ', then open "' + entry.wf.name + '" in the card.', 'Hint');
    }
  };
  OS.setTheme = function (th) {
    th = th === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', th);
    applyTheme();
  };
  function applyTheme() {
    var th = OS.theme();
    if (th === R.theme() && frames > 0) return;
    R.setTheme(th); Sat.relabel();
    OS.bus.emit('theme:changed', { theme: th });
  }
  OS.camera = function (cmd) { C.command(cmd); };
  /* walking with the whole building on screen, or only the floor the player is on */
  /* Which layout is walked in: 'floor' (the floor the player is on), 'stack' (all floors, spread) or 'map' (every floor and
     every outside party laid flat, as in the satellite view). null when not walking. */
  OS.walkLayout = function () { return st.mode === 'walk' ? (R.walkLayout || 'floor') : null; };
  OS.setWalkLayout = function (l) {
    if (st.mode !== 'walk' || (l !== 'floor' && l !== 'stack' && l !== 'map') || l === (R.walkLayout || 'floor')) return;
    R.walkLayout = l; R.walkAll = l === 'stack';
    var shut = !!R.walls, walls = R.walls = wallsNow();
    R.arrange('walk', st.floor);
    Sat.refresh();
    OS.bus.emit('walk:state', C.walkState());
    OS.bus.emit('walk:layout', { layout: l });
    if (walls !== shut) OS.bus.emit('walls:changed', { on: walls });
  };
  OS.setWalkAll = function (on) { OS.setWalkLayout(on ? 'stack' : 'floor'); };
  /* Outer walls on or off, in every view. Off is the cut-away building. On: glass all round each floor, and in the views
     that stack the floors they close up to their real height, so the building is a tower seen from outside. Kept.
     Whoever walks in the building starts with the walls on (the owner, 31 December); from outside it starts cut open, and so does the satellite,
     on foot too: laid flat, the upper floors have no door in the glass, and one walks from floor to floor there. It stays one switch for all
     views: walls put up from outside are there on foot too, and walls taken away on foot are gone from outside too. */
  OS.walls = function () { return !!R.walls; };
  function indoors() { return st.mode === 'walk' && R.walkLayout !== 'map'; }
  function wallsNow() { return indoors() ? OS.store.get('footwalls', true) !== false : !!OS.store.get('walls', false); }
  OS.setWalls = function (on) {
    on = !!on; if (on === !!R.walls) return;
    var foot = indoors();
    OS.store.set(foot ? 'footwalls' : 'walls', on);
    if (foot !== on) OS.store.set(foot ? 'walls' : 'footwalls', on);
    R.setWalls(on);
    if (OS.world) { R.arrange(st.mode, st.floor); if (st.mode === 'stack') { var keep = { yaw: C.goal.yaw, pitch: C.goal.pitch }; C.preset('stack'); C.set(keep); if (R.peel) OS.setFloor(st.floor); } }
    OS.bus.emit('walls:changed', { on: on });
  };
  /* Speed against quality. What each option leaves out is in js/render.js (QUALITY) and at the end of css/base.css; the two
     faster ones also draw at most every second picture on a 120 Hz screen (frame, below). Kept. */
  OS.QUALITY = [
    { id: 'fastest', name: 'Fastest', text: 'Easiest on the computer. People cast a simple shadow, and sharp screens get fewer pixels.' },
    { id: 'faster', name: 'Faster', text: 'Nearly the same picture for much less work.' },
    { id: 'default', name: 'Default', text: 'The full picture.' },
    { id: 'ultra', name: 'Ultra', text: 'Coming', soon: true }
  ];
  OS.quality = function () { return st.quality; };
  OS.setQuality = function (id, keep) {
    var q = OS.QUALITY.filter(function (o) { return o.id === id && !o.soon; })[0]; if (!q) return;
    st.quality = id; document.documentElement.setAttribute('data-quality', id);
    perf.n = perf.t = perf.low = 0; R.setShadows(true); R.setQuality(id);      // a new choice starts afresh, whatever was switched off for a slow computer
    if (keep !== false) OS.store.set('quality', id);
    OS.bus.emit('quality:changed', { id: id });
  };
  /* the view switch: a layout, or walking on and off. Walking keeps the layout; leaving it gives that layout seen from outside */
  OS.pickView = function (v) {
    if (v === 'walk') { dropNext = st.mode !== 'walk'; OS.setMode(dropNext ? 'walk' : R.walkLayout || 'floor'); dropNext = false; }
    else if (st.mode === 'walk') OS.setWalkLayout(v);
    else OS.setMode(v);
  };

  /* ------------------------------------------------------------------ shadowing and entering */
  function enterGame() {
    if (st.started) return;
    if (OS.Atlas && OS.Atlas.closeMap) { try { OS.Atlas.closeMap(); } catch (e) { /* ignore */ } }
    if (OS.Hud && OS.Hud.hideStart) { try { OS.Hud.hideStart(); } catch (e) { /* ignore */ } }
    if (!st.started) { st.started = true; C.idle = false; OS.bus.emit('start:hidden', {}); }
  }
  OS.enterOrg = function (orgId, sizeIdx) {
    if (!window.ORGSIM_DATA[orgId]) return;
    sizeIdx = sizeIdx == null ? st.sizeIdx : OS.clamp(sizeIdx | 0, 0, OS.SIZES.length - 1);
    if (OS.Shadow && OS.Shadow.active && OS.Shadow.active()) OS.Shadow.stop();
    if (orgId !== st.orgId || sizeIdx !== st.sizeIdx) { st.floor = 0; build(orgId, sizeIdx); }
    var was = st.started;
    enterGame();
    if (OS.Atlas && OS.Atlas.closeMap) { try { OS.Atlas.closeMap(); } catch (e) { /* ignore */ } }
    if (was) { st.floor = 0; if (st.mode !== 'floor') OS.setMode('floor'); else OS.setFloor(0); OS.bus.emit('floor:changed', { floor: 0 }); }
  };
  OS.shadow = function (id) {
    if (!OS.world || !OS.world.people[id]) return;
    var p = OS.world.people[id];
    if (!OS.Shadow || !OS.Shadow.start) { toast('Shadowing is still loading.', 'Shadow'); return; }
    if (p.outside) { toast('Only employees can be shadowed. Pick someone who works here.', 'Shadow'); return; }
    if (OS.ui && OS.ui.closeOverlay) OS.ui.closeOverlay();
    enterGame();
    OS.setWalkLayout('floor');                                       // already on foot, over the map or with all floors on screen: back to the one floor
    // the view shadowing starts from is handed back when it ends (not when one shadow replaces another)
    if (!(OS.Shadow.active && OS.Shadow.active())) shadowFrom = st.mode !== 'walk' ? { mode: st.mode, orgId: st.orgId, sizeIdx: st.sizeIdx } : null;
    if (st.mode !== 'walk') { st.floor = p.floor; talkNext = true; OS.setMode('walk'); talkNext = false; OS.bus.emit('floor:changed', { floor: st.floor }); }
    else if (p.floor !== st.floor) OS.setFloor(p.floor);
    var e = S.ents[id], h = e.home;
    var eye = C.beside(id);                                          // through the eyes: face to face with them
    C.placePlayer(p.floor, eye || { x: h.ax != null ? h.ax : h.x, z: (h.az != null ? h.az : h.z) + 1.2 });
    OS.selectPerson(id);
    C.set(eye ? { yaw: eye.yaw, pitch: eye.pitch } : { yaw: (h.ry || 0) + Math.PI + 0.6, pitch: 0.5, dist: 8.5 });
    OS.Shadow.start(id);
  };
  OS.shadowRole = function (orgId, roleId, sizeIdx) {
    var org = window.ORGSIM_DATA[orgId]; if (!org) return;
    var raw = null;
    org.execs.forEach(function (x) { if (x.id === roleId) raw = x; });
    org.departments.forEach(function (d) { d.roles.forEach(function (x) { if (x.id === roleId) raw = x; }); });
    if (!raw) { toast('That position is not in this organization.', 'Shadow'); return; }
    var order = [sizeIdx, orgId === st.orgId ? st.sizeIdx : null, 1, 2, 3, 0], size = null;
    for (var i = 0; i < order.length && size == null; i++) if (order[i] != null && OS.SIZES[order[i]] && (OS.headcount ? OS.headcount(org, order[i])[roleId] : raw.sizes[order[i]]) > 0) size = order[i];
    if (size == null) size = 2;
    if (OS.Shadow && OS.Shadow.active && OS.Shadow.active()) OS.Shadow.stop();
    if (orgId !== st.orgId || size !== st.sizeIdx) { st.floor = 0; build(orgId, size); }
    var ids = OS.world.roles[roleId] ? OS.world.roles[roleId].people : [];
    if (!ids.length) { toast('Nobody holds that position at this company size.', 'Shadow'); return; }
    OS.shadow(ids[0]);
  };
  OS.endShadow = function () { if (OS.Shadow && OS.Shadow.active && OS.Shadow.active()) OS.Shadow.stop(); };
  var shadowFrom = null;
  OS.bus.on('shadow:ended', function () {
    setTimeout(function () {
      if (!shadowFrom || (OS.Shadow && OS.Shadow.active && OS.Shadow.active())) return;   // another shadow took over
      var from = shadowFrom; shadowFrom = null;
      if (st.mode !== 'walk') return;                                                      // the player already went somewhere else
      OS.setMode(from.orgId === st.orgId && from.sizeIdx === st.sizeIdx ? from.mode : 'floor');
      if (st.selectedId != null && st.mode === 'floor') OS.selectPerson(st.selectedId, { locate: true });   // bring the person just shadowed back into view
    }, 0);
  });

  /* ------------------------------------------------------------------ pointer */
  /* With the mouse captured there is no cursor: a pointer on the screen (js/camera.js, C.aimPoint) shows where a click
     lands. Whoever is under it, or within a finger's width of it, lights up and is picked by the click. */
  var aimId = null;
  function aimAt() {
    var p = C.aimPoint(), id = R.pickPerson(p.x, p.y), r, k, a;
    for (r = 12; id == null && r <= 26; r += 14) for (k = 0; id == null && k < 8; k++) { a = k * Math.PI / 4; id = R.pickPerson(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); }
    return id;
  }
  function aim() {
    if (!OS.world || !st.started || st.mode !== 'walk') return;
    var id = aimAt(), flow = id == null ? Sat.pick(C.aimPoint().x, C.aimPoint().y) : null;
    if (C.aimHot) C.aimHot(id != null || !!flow);
    Sat.hover(flow); tip(flow, C.aimPoint().x, C.aimPoint().y);
    if (id === aimId) return;
    aimId = id; R.setHover(id);
  }
  function click(x, y) {
    if (!OS.world || !st.started) return;
    if (OS.Hud && OS.Hud.menuJustClosed && OS.Hud.menuJustClosed()) return;   // the click that closed a menu does nothing else
    if (st.mode === 'walk' && C.walkState().locked) {                // mouse captured: the click goes to whoever is being looked at
      var who = aimAt(), ap = C.aimPoint(), wf = who == null ? Sat.pick(ap.x, ap.y) : null;
      if (who != null) { endFocus(); OS.selectPerson(who); var hh = S.ents[who].at || S.ents[who].home; if (hh && hh.ax != null) C.walkTo(hh.ax, hh.az); }
      else if (wf) pickFlow(wf);
      else dismiss();
      return;
    }
    var id = R.pickPerson(x, y), flow = id == null ? Sat.pick(x, y) : null;
    if (id != null) {
      endFocus(); OS.selectPerson(id);
      if (st.mode === 'walk' && S.ents[id].tile === S.player.tile) { var h = S.ents[id].at || S.ents[id].home; if (h && h.ax != null) C.walkTo(h.ax, h.az); }
      return;
    }
    if (flow) { pickFlow(flow); return; }
    if (st.mode === 'walk') {
      if (C.walkState().locked) return;                             // mouse captured: handled above
      if (R.xray && R.xray() && C.capture && C.capture()) return;   // a workflow is highlighted: the click only takes the mouse back, what is lit up stays (R, the cross on the bar or a click on nothing with the mouse locked ends it)
      dismiss();                                                    // away from the card: it lets go of what it was showing
      if (C.capture && C.capture()) return;                         // a click on the scene captures the mouse, as in a first-person game
      var gp = R.groundPoint(x, y, 0); if (gp) C.walkTo(gp.x, gp.z); return;
    }
    // a click on empty space waits a moment: a second press right away makes it a double-click drag, which turns the view
    clearTimeout(emptyTimer);
    emptyTimer = setTimeout(function () { emptyTimer = 0; emptyClick(x, y); }, 270);
  }
  var emptyTimer = 0;
  /* a click away from everything: the card lets go of the person, document or workflow it was showing */
  function dismiss() {
    Sat.pin(null);
    var ended = endFocus();                                         // a click on nothing: the singled-out document lets go
    if (OS.Hud && OS.Hud.dismiss) return OS.Hud.dismiss() || ended;
    if (st.selectedId != null) { OS.selectPerson(null); return true; }
    return false;
  }
  function emptyClick(x, y) {
    if (!OS.world) return;
    if (dismiss()) return;
    var k = R.pickTile(x, y);
    if (k == null) return;
    var plan = OS.layout.tiles[k];
    if (plan.type === 'floor' && st.mode === 'stack') { st.floor = plan.index; OS.setMode('floor'); OS.bus.emit('floor:changed', { floor: st.floor }); }
    else if (plan.type === 'floor' && st.mode === 'map') {
      // satellite view: a click on a department's part of a floor lights up everything its people send and receive;
      // a click elsewhere on the floor, everything that leaves from the floor or arrives on it
      var gp = R.groundPoint(x, y, 0), t0 = R.tile(k), zn = null, zi;
      if (gp && t0) for (zi = 0; zi < plan.zones.length; zi++) { var zz = plan.zones[zi]; if (gp.x - t0.x >= zz.x0 && gp.x - t0.x <= zz.x1 && gp.z - t0.z >= zz.z0 - 0.5) { zn = zz; break; } }
      OS.setFloor(plan.index);
      if (zn && OS.world.deptById[zn.deptId]) OS.setFlowFilter({ deptOf: zn.deptId });
    }
    else if (plan.type === 'site') { var t = R.tile(k); C.focus(t.tx, 0, t.tz, st.mode === 'map' ? 44 : 40); }
  }
  /* names the line or the document under the cursor */
  function tip(flow, x, y) { if (OS.Hud && OS.Hud.flowTip) OS.Hud.flowTip(flow, x, y); }
  function hover(pt) {
    if (!OS.world || !pt || !st.started) { R.setHover(null); Sat.hover(null); tip(null); if (C.lookHold) C.lookHold(false); if (canvas) canvas.style.cursor = ''; return; }
    var id = R.pickPerson(pt.x, pt.y), flow = id == null ? Sat.pick(pt.x, pt.y, true) : null;
    R.setHover(id); Sat.hover(flow); tip(flow, pt.x, pt.y);
    if (C.lookHold) C.lookHold(id != null || !!flow);                // mouse look pauses over anything that can be clicked
    canvas.style.cursor = id != null || flow ? 'pointer' : (C.hoverCursor ? C.hoverCursor() : '');
  }

  /* ------------------------------------------------------------------ loop */
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (st.quality !== 'default' && now - last < 9.5) return;        // the faster options draw every second picture on a 120 Hz screen
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (document.hidden) return;
    tick(dt);
    if (frames >= 2 && !perf.shown) { perf.shown = true; var ld = document.getElementById('stage-load'); if (ld) ld.remove(); }
    perf.n++; perf.t += dt;
    if (perf.t >= 2.5) {
      var fps = perf.n / perf.t; perf.n = 0; perf.t = 0;
      if (fps < 24 && !dbg.run) { perf.low++; if (perf.low === 2) R.setShadows(false); else if (perf.low === 4) R.limitDpr(1); } else if (fps > 40) perf.low = Math.min(perf.low, 3);
    }
  }
  var perf = { n: 0, t: 0, low: 0 };
  function tick(dt) {
    time += dt; frames++;
    if (frames % 12 === 1 && OS.Hud && OS.Hud.insets) { try { C.setInsets(OS.Hud.insets()); } catch (e) { /* ignore */ } }
    S.update(dt);
    C.step(dt);
    R.frame(dt, time);
    OS.bus.emit('tick', tickEvt(dt));
  }
  /* run the simulation forward without waiting for frames (tests, and pages that are in the background) */
  OS.advance = function (seconds, step) { step = step || 1 / 60; for (var i = 0, n = Math.round(seconds / step); i < n; i++) tick(step); };
  var tickE = { dt: 0, time: 0 };
  function tickEvt(dt) { tickE.dt = dt; tickE.time = time; return tickE; }

  /* ------------------------------------------------------------------ boot */
  function parseHash() {
    var h = location.hash.replace(/^#/, ''), o = {};
    if (h.indexOf('=') < 0) return o;
    h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); });
    return o;
  }
  function snapshot() {
    var g = null; try { g = OS.Game && OS.Game.getState ? OS.Game.getState() : null; } catch (e) { g = null; }
    var at = null; try { at = OS.Atlas && OS.Atlas.getState ? OS.Atlas.getState() : null; } catch (e) { at = null; }
    return { orgId: st.orgId, sizeIdx: st.sizeIdx, mode: st.mode, floor: st.floor, started: st.started, game: g, atlas: at };
  }
  function start(saved) {
    saved = saved || {}; dbg = parseHash();
    canvas = document.getElementById('stage');
    var uiRoot = document.getElementById('stage-ui');
    fade = document.getElementById('stage-fade');
    if (!window.THREE) { fail('The 3D library did not load. Check the connection and reload.'); return; }
    try { R.init(canvas); } catch (e) { fail('This browser could not start WebGL, which the 3D view needs.'); return; }
    Sat.init(R.scene);
    C.attach(canvas, uiRoot);
    C.onClick = click; C.onHover = hover; C.onAim = aim;
    OS.aimed = function () { return aimId; };                       // who lights up while the mouse is captured (for tests)
    C.onPress = function () { if (emptyTimer) { clearTimeout(emptyTimer); emptyTimer = 0; } };
    OS.bus.on('floor:changed', function (m) {                       // 'this floor' follows the player up and down
      if (walkFlows && st.mode !== 'map' && st.flowFilter && st.flowFilter.floor != null && m && m.floor !== st.flowFilter.floor) OS.setWalkFlows({ floor: m.floor });
    });
    OS.bus.on('flow:closed', function () { endFocus(); Sat.pin(null); });      // its card was closed
    OS.bus.on('walk:lockrefused', function (m) { if (m && m.never) toast('Drag to look around', 'The browser keeps the cursor here'); else toast('Click the scene or press L', 'To lock the mouse'); });
    OS.bus.on('walk:lock', function (m) { if (!m || !m.locked) { aimId = null; R.setHover(null); if (C.aimHot) C.aimHot(false); } });
    OS.bus.on('walk:lock', function (m) {                           // said once: where the cursor went and how to get it back
      if (!m || !m.locked || OS.store.get('hud.locktold', false)) return;
      OS.store.set('hud.locktold', true); toast('Esc switches back to the cursor', 'The mouse now turns the view');
    });
    OS.bus.on('walk:ceiling', function () {                          // said once: why a flight ends here, and how to rise above the floor
      if (OS.store.get('hud.ceiltold', false)) return;
      OS.store.set('hud.ceiltold', true); toast(OS.isTouch() ? 'Tap Walls to open the building' : 'Press 5 to open the building', 'You reached the ceiling');
    });
    C.onFloor = function (i) { st.floor = i; R.focusFloor(i); OS.bus.emit('floor:changed', { floor: i }); };
    window.addEventListener('keydown', function (e) {
      var t = e.target;
      if (e.metaKey || e.ctrlKey || e.altKey || (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable))) return;
      if (OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen()) return;
      var k = e.key.toLowerCase();
      if (k === 'm' && OS.Music && !document.body.classList.contains('is-laptop')) OS.Music.toggle();
      else if (k === 'n' && OS.Music) OS.Music.next();
      else if (k === 'b' && st.mode === 'walk') OS.setWalkAll(!R.walkAll);
    });
    C.onUse = function (to, where, walked) {
      if (fade && !(walked && R.walkAll)) { fade.classList.add('is-on'); setTimeout(function () { fade.classList.remove('is-on'); }, 380); }   // walked up with the whole building on screen: nothing to hide
      OS.setFloor(to, { keepPlayer: true }); C.placePlayer(to, where);
    };
    /* on the stairs with one floor on screen: at the foot of the last flight the next floor takes its place, the player stays on the step */
    C.onStairFloor = function (to) {
      if (fade) { fade.classList.add('is-on'); setTimeout(function () { fade.classList.remove('is-on'); }, 300); }
      OS.setFloor(to, { keepPlayer: true }); R.arrange(st.mode, to, true);
    };
    /* The lift arrives: the player stands in the cabin on the floor that was picked, in the one of the two they were nearer to,
       and looks out. The doors, and the way in, are js/render.js (R.rideLift); nobody sees the floors change behind shut doors. */
    OS.takeLift = function (to) {
      var plan = OS.layout && OS.layout.floors[to], q = plan && plan.lift, x = S.player.x; if (!plan || st.mode !== 'walk') return;
      OS.setFloor(to, { keepPlayer: true }); R.arrange(st.mode, to, true);
      C.placePlayer(to, q ? { x: Math.abs(x - q.cabins[0]) <= Math.abs(x - q.cabins[1]) ? q.cabins[0] : q.cabins[1], z: q.zl - 1.9 } : 'lobby');
    };
    if (dbg.theme) document.documentElement.setAttribute('data-theme', dbg.theme);
    OS.setQuality(dbg.quality || OS.store.get('quality', 'default'), false);
    if (!document.documentElement.getAttribute('data-quality')) OS.setQuality('default', false);      // a stored name nobody knows any more
    R.setTheme(OS.theme());
    Sat.setColorBy(OS.store.get('flowcolor', 'none'));
    Sat.setViaLift(!!OS.store.get('flowlift', false));
    OS.bus.on('shadow:started', function () { if (OS.highlighted() != null) endFocus(); });
    ['filter:changed', 'mode:changed', 'shadow:started', 'shadow:ended', 'world:built'].forEach(function (ev) { OS.bus.on(ev, function () { setTimeout(syncXray, 0); }); });
    if (saved.game && OS.Game && OS.Game.setState) { try { OS.Game.setState(saved.game); } catch (e) { /* ignore */ } }
    if (saved.atlas && OS.Atlas && OS.Atlas.setState) { try { OS.Atlas.setState(saved.atlas); } catch (e) { /* ignore */ } }

    var lastPick = OS.store.get('last', null) || {}, list = orgs();
    if (!list.length) { fail('No organization data was loaded.'); return; }
    var orgId = dbg.org || saved.orgId || lastPick.orgId || 'insurance';
    if (list.indexOf(orgId) < 0) orgId = list[0];
    var sizeIdx = dbg.size != null ? +dbg.size : saved.sizeIdx != null ? saved.sizeIdx : lastPick.sizeIdx != null ? lastPick.sizeIdx : 1;
    if (dbg.fp != null) C.setFirstPerson(String(dbg.fp) !== '0', false);             // for one visit only: #fp=0 walks seen from behind
    var resume = !!saved.started || dbg.start === '0' || !!dbg.mode;
    st.mode = resume ? (dbg.mode || saved.mode || 'floor') : 'stack';
    st.floor = dbg.floor != null ? +dbg.floor : saved.floor || 0;
    st.started = resume;
    R.walls = wallsNow();                                            // as they were left

    if (dbg.nohud) { OS.Hud = null; var hudEl = document.getElementById('hud'); if (hudEl) hudEl.style.display = 'none'; }
    if (OS.Hud && OS.Hud.init) { try { OS.Hud.init(); } catch (e) { if (window.console) console.error(e); } }
    if (dbg.panels != null && OS.Hud && OS.Hud.setFold) OS.Hud.setFold(dbg.panels === '0', false);   // test hook: panels=1 keeps the walk view's panels open, panels=0 folds them, for this visit only
    build(orgId, OS.clamp(sizeIdx | 0, 0, OS.SIZES.length - 1));
    C.showStick(st.mode === 'walk');

    OS.bus.on('start:hidden', function () { st.started = true; C.idle = false; if (st.mode === 'stack') { st.floor = 0; OS.setMode('floor'); OS.bus.emit('floor:changed', { floor: 0 }); } else visitFloor(st.floor); });
    OS.bus.on('start:shown', function () { st.started = false; C.idle = true; if (st.mode !== 'stack') OS.setMode('stack'); });
    function rank() { try { if (OS.Game && OS.Game.rank) R.setPlayerColor(OS.Game.rank().color); } catch (e) { /* ignore */ } }
    OS.bus.on('game:changed', rank); OS.bus.on('game:rank', rank); rank();

    if (!resume) {
      C.idle = true;
      // the industry map is the way in; the plain start screen stays as a fallback
      var opened = false;
      if (OS.Atlas && OS.Atlas.openMap) { try { OS.Atlas.openMap({ start: true }); opened = true; } catch (e) { if (window.console) console.error(e); } }
      if (!opened) { if (OS.Hud && OS.Hud.showStart) OS.Hud.showStart(); else { st.started = true; C.idle = false; } }
    } else OS.bus.emit('mode:changed', { mode: st.mode });

    // theme follows the viewer; text is drawn again when the web fonts arrive
    new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) { /* older browsers */ }
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 40px "Big Shoulders Display"'), document.fonts.load('600 24px "IBM Plex Sans"'), document.fonts.load('500 24px "IBM Plex Mono"')])
        .then(function () { R.refreshText(); }, function () { /* keep fallback fonts */ });
    }
    window.addEventListener('resize', function () { R.resize(); });
    if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(snapshot);

    // test hooks: only when the address carries options (never on the published page)
    if (dbg.sel != null) setTimeout(function () { OS.selectPerson(+dbg.sel, { locate: dbg.locate !== '0' }); }, 300);
    if (dbg.wf) setTimeout(function () { OS.showWorkflowOnMap(dbg.wf); }, 300);
    if (dbg.shadow != null) setTimeout(function () { OS.shadow(+dbg.shadow); }, 350);
    if (dbg.atlas && OS.Atlas) setTimeout(function () { if (dbg.atlas === 'rank') OS.Atlas.openRanking({}); else OS.Atlas.openMap({}); }, 350);
    if (dbg.desk != null) setTimeout(function () { var q = OS.world.people[+dbg.desk]; if (!q) return; st.floor = q.floor; OS.setMode('walk'); C.placePlayer(q.floor, { x: S.ents[q.id].home.ax, z: S.ents[q.id].home.az + 1.2 }); OS.selectPerson(q.id); C.deskView(q.id); }, 350);
    if (dbg.walkall) setTimeout(function () { OS.setWalkAll(true); }, 350);
    if (dbg.walls != null) setTimeout(function () { OS.setWalls(dbg.walls !== '0' && dbg.walls !== 0); }, 300);
    if (dbg.walklayout) setTimeout(function () { OS.setWalkLayout(dbg.walklayout); }, 350);
    if (dbg.fly) setTimeout(function () { C.command('fly'); S.player.y = +dbg.fly; }, 450);
    if (dbg.dept) setTimeout(function () { OS.setFlowFilter({ deptId: dbg.dept }); }, 300);
    if (dbg.cam) setTimeout(function () { var a = dbg.cam.split(',').map(Number); C.set({ yaw: a[0], pitch: a[1], dist: a[2], tx: a[3] || 0, tz: a[4] || 0 }, true); }, 400);
    if (dbg.run) setTimeout(function () { R.noDraw = true; for (var i = 0, n = Math.round(+dbg.run * 30); i < n; i++) tick(1 / 30); R.noDraw = false; tick(1 / 30); }, 700);
    if (dbg.log) setTimeout(function () {
      var e = st.selectedId != null ? S.ents[st.selectedId] : null, p = st.selectedId != null ? OS.world.people[st.selectedId] : null;
      console.log('[dbg] ' + JSON.stringify({ frames: frames, time: Math.round(time * 100) / 100, sel: st.selectedId, mode: st.mode, floor: st.floor, people: OS.world.people.length, flows: OS.world.flows.length,
        cam: [C.state.tx, C.state.ty, C.state.tz, C.state.yaw, C.state.pitch, C.state.dist].map(function (v) { return Math.round(v * 10) / 10; }),
        ent: e ? { tile: e.tile, x: e.x, z: e.z, vis: e.vis, wx: e.wx, wz: e.wz, pose: e.pose, state: e.state } : null, person: p ? { title: p.title, floor: p.floor, task: p.task, act: p.activity } : null, warn: OS.layout.warn.length,
        render: R.debug(),
        amb: Sat.ambStarts || 0,
        states: S.ents.reduce(function (a, x) { a[x.state] = (a[x.state] || 0) + 1; return a; }, {}), moving: S.ents.filter(function (x) { return x.moving; }).map(function (x) { return x.id + '@' + x.tile; }).slice(0, 12), acts: OS.world.people.reduce(function (a, x) { a[x.activity] = (a[x.activity] || 0) + 1; return a; }, {}) }));
    }, +dbg.log);
    if (dbg.px) setTimeout(function () { var a = dbg.px.split(',').map(Number); S.player.x = a[0]; S.player.z = a[1]; if (a[2] != null) C.set({ yaw: a[2] }, true); }, 400);

    last = performance.now();
    requestAnimationFrame(frame);
  }
  function fail(msg) {
    var el = document.getElementById('stage-error');
    if (el) { el.textContent = msg; el.hidden = false; }
  }
  window.addEventListener('error', function (e) { if (window.console) console.error('[cutaway]', e.message); });

  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(window.claude && window.claude.hot && window.claude.hot.data || {}); });
  else start(window.claude && window.claude.hot && window.claude.hot.data || {});
})();
