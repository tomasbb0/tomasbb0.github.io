/* Cutaway: the game layer (OS.Game).
   Discoveries, XP and rank, quests, the quest tracker, the XP badge and the guide overlay
   (quests, collection, quiz, all organizations). It listens to engine events and drives the 3D view
   only through the documented actions (OS.hintStep, OS.setSize when it exists, and the data-* links).

   Public API
     OS.Game.mountTracker(container)  quest card for the HUD        -> { el, update(), destroy() }
     OS.Game.mountBadge(container)    rank and XP button            -> { el, update(), destroy() }
     OS.Game.openGuide(tab)           'quests' | 'collection' | 'quiz' | 'orgs' (default: the tab used last)
     OS.Game.rank()                   { levelId, name, color, xp, floorXp, nextXp, progress, nextName, index }
     OS.Game.ranks()                  the six rungs with their XP thresholds
     OS.Game.progress(orgId)          { depts, roles, docs, workflows, stakeholders, quests: {found, total}, found, total, percent }
     OS.Game.activeQuest()            { questId, quest, stepIndex, step, total, status } or null
     OS.Game.setActiveQuest(id)       OS.Game.xp()
     OS.Game.getState() / setState(obj) / reset()     plain JSON, see "state" below
   Listens to  world:built, dept:visited, person:selected, flow:clicked, workflow:opened, floor:changed, mode:changed
   Emits       game:changed { reason }   after every change of progress
               game:rank { levelId, name, color, promoted }   when the rank changes
   Saved with  OS.store under 'progress' (and 'tracker' for the folded state of the tracker)
   Check with  tools/harness-game.html (options are listed at the top of that file; #tests=1 runs the logic checks) */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var G = (OS.Game = OS.Game || {});
  var D = root.document || null;

  /* ---------- rules ---------- */
  var KEY = 'progress', UI_KEY = 'tracker', VERSION = 1;
  var XP = { depts: 20, roles: 10, stakeholders: 10, docs: 15, workflows: 15, step: 10, quiz: 10, shadow: 40 };
  var RANK_XP = [0, 150, 400, 800, 1400, 2200];   /* Intern, Staff, Senior, Manager, Director, C-suite */
  var CATS = [
    { id: 'depts', name: 'Departments', short: 'Departments', how: 'Visit a floor' },
    { id: 'roles', name: 'Roles', short: 'Roles', how: 'Click a person' },
    { id: 'docs', name: 'Documents', short: 'Documents', how: 'Catch one in satellite view' },
    { id: 'workflows', name: 'Workflows', short: 'Workflows', how: 'Open a workflow' },
    { id: 'stakeholders', name: 'Outside parties', short: 'Outside', how: 'Click a visitor or a site' }
  ];
  /* what each rung of the ladder means in a real organization: shown on promotion */
  var RANK_NOTE = {
    intern: 'Interns learn the work by watching it and helping with the simple cases.',
    staff: 'Staff do the work itself. Every claim, order or ticket passes through their hands.',
    senior: 'Seniors take the hard cases and coach the people around them.',
    manager: 'Managers run a team and approve what is above its authority.',
    director: 'Directors run a whole department and answer to the C-suite.',
    exec: 'The C-suite sets direction, allocates money and answers to the board.'
  };
  var LEARN_MS = 7000;    /* how long the tracker keeps the line just learned on screen */
  var CHAIN_MS = 1800;    /* pause before a step that is already true completes by itself */
  var PROMO_MS = 6000;    /* the promotion memo dismisses itself */
  var MOMENT_MS = 900;    /* a memo waits this long, so the toasts of the same event are read first */

  /* ---------- small helpers ---------- */
  function esc(s) { return OS.esc(s); }
  function now() { return Date.now(); }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function map() { return Object.create(null); }
  function icon(n, s) { return OS.ui && OS.ui.icon ? OS.ui.icon(n, s) : ''; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function uniqStrings(a) {
    var out = [], seen = map();
    if (Array.isArray(a)) a.forEach(function (v) { if ((typeof v === 'string' || typeof v === 'number') && !seen[v]) { seen[v] = 1; out.push(String(v)); } });
    return out;
  }
  function sizeName(s) { return (OS.SIZES[s] || {}).name || 'another'; }
  /* "a Claims Adjuster", "an Underwriter", "an HR Partner" */
  function article(t) {
    var w = String(t).trim().split(/[\s-]/)[0] || '';
    if (/^[A-Z0-9&]{2,}$/.test(w)) return /^[AEFHILMNORSX8]/.test(w) ? 'an' : 'a';
    if (/^(uni|use|usa|util|eu|one|once)/i.test(w)) return 'a';
    if (/^(hour|honest|heir|honor)/i.test(w)) return 'an';
    return /^[aeiou]/i.test(w) ? 'an' : 'a';
  }
  function aTitle(t) { return article(t) + ' ' + t; }

  /* ---------- state ---------- */
  function freshOrg() { return { depts: [], roles: [], docs: [], workflows: [], stakeholders: [], quests: {}, quiz: [], activeQuest: null }; }
  function fresh() { return { v: VERSION, xp: 0, orgs: {} }; }
  /* Both normalizers start from the defaults and copy what is valid, so an older save gains the new fields
     and a save written by a newer version keeps the fields this version does not know. */
  function normOrg(raw) {
    var o = freshOrg();
    if (!isObj(raw)) return o;
    Object.keys(raw).forEach(function (k) { if (!has(o, k)) o[k] = clone(raw[k]); });
    ['depts', 'roles', 'docs', 'workflows', 'stakeholders', 'quiz'].forEach(function (k) { o[k] = uniqStrings(raw[k]); });
    if (isObj(raw.quests)) Object.keys(raw.quests).forEach(function (id) {
      var q = raw.quests[id]; if (!isObj(q)) return;
      var e = clone(q), n = Math.floor(Number(q.step));
      e.step = n > 0 && isFinite(n) ? n : 0; e.done = q.done === true;
      o.quests[id] = e;
    });
    o.activeQuest = typeof raw.activeQuest === 'string' ? raw.activeQuest : null;
    return o;
  }
  function normalize(raw) {
    var s = fresh();
    if (!isObj(raw)) return s;
    Object.keys(raw).forEach(function (k) { if (!has(s, k)) s[k] = clone(raw[k]); });
    var xp = Math.floor(Number(raw.xp));
    s.xp = xp > 0 && isFinite(xp) ? xp : 0;
    if (isObj(raw.orgs)) Object.keys(raw.orgs).forEach(function (id) { s.orgs[id] = normOrg(raw.orgs[id]); });
    return s;
  }

  var state = fresh();
  var world = null, org = null, orgId = null, ix = null;
  var silent = false;                 /* harness and tests: no toasts, no moments */
  var here = map(), sel = null, lastWf = null;   /* what is true right now: departments in view, selected person, open workflow */
  var learn = null, learnSeq = 0, learnT = null, chainT = null;

  function save() { try { OS.store.set(KEY, state); } catch (e) { /* storage is optional */ } }
  function load() { try { state = normalize(OS.store.get(KEY, null)); } catch (e) { state = fresh(); } }
  /* progress of the organization in view: rd() never creates an entry, wr() does */
  function rd() { return orgId && has(state.orgs, orgId) ? state.orgs[orgId] : freshOrg(); }
  function wr() { if (!orgId) return null; return has(state.orgs, orgId) ? state.orgs[orgId] : (state.orgs[orgId] = freshOrg()); }

  /* ---------- rank: the player climbs the hierarchy the game teaches ---------- */
  function ladder() { return OS.LEVELS.slice().reverse(); }
  function rankIdx(xp) { var i = 0; for (var k = 0; k < RANK_XP.length; k++) if (xp >= RANK_XP[k]) i = k; return i; }
  function rankFor(xp) {
    var L = ladder(), i = rankIdx(xp), lv = L[i], next = L[i + 1] || null;
    var floor = RANK_XP[i], nx = next ? RANK_XP[i + 1] : null;
    return { levelId: lv.id, name: lv.name, color: lv.color, xp: xp, floorXp: floor, nextXp: nx,
      progress: nx == null ? 1 : OS.clamp((xp - floor) / (nx - floor), 0, 1), nextName: next ? next.name : null, index: i };
  }
  G.rank = function () { return rankFor(state.xp); };
  G.ranks = function () { return ladder().map(function (l, i) { return { levelId: l.id, name: l.name, color: l.color, xp: RANK_XP[i] }; }); };

  /* ---------- the raw dataset, indexed: what exists at which company size ---------- */
  /* people in a role at each of the four sizes: the fitted headcount of js/core/expand.js, or the dataset's own numbers without it */
  function countsOf(o, r) {
    if (typeof OS.headcounts === 'function') { try { return OS.headcounts(o).map(function (h) { return h[r.id] || 0; }); } catch (e) { /* fall through */ } }
    return r.sizes || [];
  }
  function buildIndex(o) {
    var x = { count: map(), title: map(), roleDept: map(), roleLevel: map(), deptRoles: map(), deptName: map(), wfDept: map(), wf: map(), docFlows: map(), sh: map() };
    var depts = o.departments || [];
    var execDept = depts.filter(function (d) { return d.kind === 'exec'; })[0] || depts[depts.length - 1];
    depts.forEach(function (d) { x.deptRoles[d.id] = []; x.deptName[d.id] = d.name; });
    (o.execs || []).forEach(function (e) {
      x.count[e.id] = countsOf(o, e); x.title[e.id] = e.title; x.roleLevel[e.id] = 'exec';
      if (execDept) { x.roleDept[e.id] = execDept.id; x.deptRoles[execDept.id].push(e.id); }
    });
    depts.forEach(function (d) {
      (d.roles || []).forEach(function (r) { x.count[r.id] = countsOf(o, r); x.title[r.id] = r.title; x.roleLevel[r.id] = r.level; x.roleDept[r.id] = d.id; x.deptRoles[d.id].push(r.id); });
      (d.workflows || []).forEach(function (w) {
        x.wfDept[w.id] = d.id; x.wf[w.id] = w;
        (w.flows || []).forEach(function (f) { (x.docFlows[f.doc] = x.docFlows[f.doc] || []).push({ doc: f.doc, from: f.from, to: f.to, what: f.what, deptId: d.id, wfId: w.id }); });
      });
    });
    (o.stakeholders || []).forEach(function (s) { x.sh[s.id] = s; x.title[s.id] = s.name; });
    return x;
  }
  function countAt(x, ref, s) { if (x.sh[ref]) return 2; var c = x.count[ref]; return c ? (c[s] || 0) : 0; }
  function deptAt(x, deptId, s) { return (x.deptRoles[deptId] || []).some(function (r) { return countAt(x, r, s) > 0; }); }
  function flowAt(x, f, s) { var a = countAt(x, f.from, s), b = countAt(x, f.to, s); return deptAt(x, f.deptId, s) && a > 0 && b > 0 && (f.from !== f.to || a > 1); }
  function stepTarget(step) { return step ? step[step.type] : null; }
  function existsAt(x, step, s) {
    var t = stepTarget(step);
    switch (step.type) {
      case 'dept': return deptAt(x, t, s);
      case 'role': return countAt(x, t, s) > 0 && !x.sh[t];
      case 'stakeholder': return !!x.sh[t];
      case 'workflow': return x.wfDept[t] != null && deptAt(x, x.wfDept[t], s);
      case 'doc': return (x.docFlows[t] || []).some(function (f) { return flowAt(x, f, s); });
    }
    return false;
  }
  function existsNow(step) {
    var t = stepTarget(step), w = world;
    switch (step.type) {
      case 'dept': return !!w.deptById[t];
      case 'role': return !!(w.roles[t] && !w.roles[t].stakeholder && w.roles[t].people.length);
      case 'stakeholder': return !!w.stakeholderById[t];
      case 'workflow': return !!w.workflows[t];
      case 'doc': return w.flows.some(function (f) { return f.doc === t; });
    }
    return false;
  }
  function targetName(step) {
    var t = stepTarget(step);
    if (step.type === 'dept') return ix.deptName[t] || t;
    if (step.type === 'workflow') return ix.wf[t] ? ix.wf[t].name : t;
    if (step.type === 'doc') return t;
    return ix.title[t] || t;
  }
  /* { ok: true } or { ok: false, text, sizeIdx (smallest size where the target exists, or null) } */
  function stepStatus(step) {
    if (!step || !world) return { ok: true };
    if (existsNow(step)) return { ok: true };
    var best = null;
    for (var s = 0; s < OS.SIZES.length; s++) if (s !== world.sizeIdx && existsAt(ix, step, s)) { best = s; break; }
    var nm = targetName(step), at = 'at ' + sizeName(world.sizeIdx).toLowerCase() + ' size', what;
    if (step.type === 'dept') what = nm + ' does not exist as a department ' + at + '.';
    else if (step.type === 'role') what = 'Nobody holds the role ' + nm + ' ' + at + '.';
    else if (step.type === 'doc') {
      /* name the missing people: which roles a small company does without is the lesson here */
      var gone = [], f0 = (ix.docFlows[nm] || [])[0];
      if (f0) [f0.from, f0.to].forEach(function (ref) { if (!countAt(ix, ref, world.sizeIdx) && gone.indexOf(ix.title[ref]) < 0) gone.push(ix.title[ref]); });
      what = 'No ' + nm + ' is sent ' + at + (gone.length ? ', because nobody holds the role ' + gone.join(' or ') + ' yet.' : ', because the people who handle it are not there yet.');
    }
    else if (step.type === 'workflow') what = 'The workflow ' + nm + ' is not run ' + at + '.';
    else what = nm + ' is not part of this organization.';
    return { ok: false, what: what, sizeIdx: best, fix: best == null ? '' : 'Switch the company to ' + sizeName(best) + ' (' + OS.SIZES[best].people + ') to continue.' };
  }
  G._existsAt = function (o, step, s) { return existsAt(buildIndex(o), step, s); };

  /* ---------- quests ---------- */
  function quests() { return (org && org.quests) || []; }
  function questById(id) { var l = quests(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function qRead(o, q) { var e = o && has(o.quests, q.id) ? o.quests[q.id] : null; var step = e ? e.step : 0; var done = !!(e && e.done) || step >= q.steps.length; return { step: done ? q.steps.length : step, done: done }; }
  function qWrite(o, q) { return has(o.quests, q.id) ? o.quests[q.id] : (o.quests[q.id] = { step: 0, done: false }); }
  function activeId() {
    var o = rd(), l = quests(); if (!l.length) return null;
    var a = o.activeQuest && questById(o.activeQuest);
    if (a && !qRead(o, a).done) return a.id;
    for (var i = 0; i < l.length; i++) if (!qRead(o, l[i]).done) return l[i].id;
    return null;
  }
  /* the quest in play and its current step, or null when there is none or all are done */
  function active() {
    var id = activeId(); if (!id) return null;
    var q = questById(id), s = qRead(rd(), q);
    return { quest: q, index: s.step, step: q.steps[s.step], total: q.steps.length };
  }
  G.activeQuest = function () { var a = active(); return a ? { questId: a.quest.id, quest: a.quest, stepIndex: a.index, step: a.step, total: a.total, status: stepStatus(a.step) } : null; };

  function completeStep(q) {
    var o = wr(), e = qWrite(o, q), i = e.step, n = q.steps.length, step = q.steps[i];
    if (!step) return;
    e.step = i + 1;
    state.xp += XP.step;
    learn = { id: ++learnSeq, org: orgId, quest: q.id, index: i, total: n, text: step.learn || '', until: now() + LEARN_MS };
    clearTimeout(learnT); learnT = setTimeout(renderTrackers, LEARN_MS + 60);
    /* the last step gets a short toast: the recap memo that follows repeats its line */
    if (e.step >= n) toast({ xp: XP.step, kicker: 'Step ' + (i + 1) + ' of ' + n, title: step.learn || step.text || '' });
    else toast({ xp: XP.step, kicker: 'Step ' + (i + 1) + ' of ' + n, title: step.learn || step.text || '', tone: 'gm-learn', ms: 5200 });
    if (e.step >= n) {
      e.done = true;
      state.xp += q.xp || 0;
      o.activeQuest = null;
      var nextId = activeId();
      o.activeQuest = nextId;
      moment({ kind: 'quest', quest: q, next: nextId ? questById(nextId) : null, company: org.company });
    } else o.activeQuest = q.id;
    scheduleChain();
  }
  function questEvent(type, id) {
    var a = active();
    if (!a || !a.step || a.step.type !== type || stepTarget(a.step) !== id) return false;
    completeStep(a.quest);
    return true;
  }
  /* A step whose target is already in front of the player (they stand on that floor, have that person selected
     or that workflow open) would otherwise wait for an event that never comes. It completes after a short pause. */
  function presentMatch(step) {
    if (!step) return false;
    var t = stepTarget(step);
    if (step.type === 'dept') return !!here[t];
    if (step.type === 'role') return !!sel && !sel.outside && sel.roleId === t;
    if (step.type === 'stakeholder') return !!sel && !!sel.outside && sel.stakeholderId === t;
    if (step.type === 'workflow') return !!lastWf && lastWf.id === t;
    return false;
  }
  function scheduleChain() { clearTimeout(chainT); chainT = setTimeout(runChain, CHAIN_MS); }
  function runChain() {
    chainT = null;
    var a = active(); if (!a || !presentMatch(a.step)) return false;
    return change('quest', function () { completeStep(a.quest); return true; });
  }
  G.setActiveQuest = function (id) {
    var q = questById(id); if (!orgId || !q || qRead(rd(), q).done) return false;
    if (activeId() === id && rd().activeQuest === id) return true;
    return change('quest', function () { wr().activeQuest = id; learn = null; scheduleChain(); return true; });
  };
  /* only for a step whose target exists at no size (a data fault): move on without XP so the quest cannot dead-end */
  function skipStep() {
    var a = active(); if (!a) return;
    var st = stepStatus(a.step); if (st.ok || st.sizeIdx != null) return;
    change('quest', function () {
      var o = wr(), e = qWrite(o, a.quest); e.step = a.index + 1;
      if (e.step >= a.total) { e.done = true; o.activeQuest = null; o.activeQuest = activeId(); }
      return true;
    });
  }

  /* ---------- changes: save, promote, redraw, tell the page ---------- */
  function toast(t) { if (!silent && OS.ui && OS.ui.toast) OS.ui.toast(t); }
  function change(reason, fn) {
    var before = rankIdx(state.xp);
    if (!fn()) return false;
    save();
    var r = rankFor(state.xp);
    if (r.index !== before) {
      if (r.index > before) moment({ kind: 'rank', rank: r, company: org ? org.company : '' });
      OS.bus.emit('game:rank', { levelId: r.levelId, name: r.name, color: r.color, promoted: r.index > before });
    }
    renderAll();
    OS.bus.emit('game:changed', { reason: reason });
    return true;
  }
  function discover(cat, id, kicker, title) {
    if (!orgId || id == null) return false;
    id = String(id);
    if (world.stats[cat].indexOf(id) < 0 || rd()[cat].indexOf(id) >= 0) return false;
    wr()[cat].push(id);
    state.xp += XP[cat];
    toast({ xp: XP[cat], kicker: kicker, title: title });
    /* the last tile of a shelf deserves a word */
    var all = world.stats[cat], got = map(), n = 0;
    rd()[cat].forEach(function (v) { got[v] = 1; });
    all.forEach(function (v) { if (got[v]) n++; });
    if (n === all.length && n > 1) CATS.forEach(function (c) { if (c.id === cat) toast({ kicker: 'Shelf complete', title: 'All ' + n + ' ' + c.name.toLowerCase() + ' found' }); });
    return true;
  }

  /* ---------- engine events ---------- */
  function onWorld(e) {
    var w = (e && e.world) || OS.world || null;
    var before = orgId;
    world = w; org = w ? w.org : null; orgId = org ? org.id : null; ix = org ? buildIndex(org) : null;
    here = map(); sel = null; lastWf = null; clearTimeout(chainT);
    if (before !== orgId) learn = null;
    quiz = null;
    renderAll();
    OS.bus.emit('game:changed', { reason: 'world' });
  }
  OS.bus.on('world:built', onWorld);
  OS.bus.on('floor:changed', function () { here = map(); lastWf = null; });
  OS.bus.on('mode:changed', function () { here = map(); lastWf = null; });
  OS.bus.on('dept:visited', function (e) {
    var id = e && e.deptId; if (!world || id == null) return;
    here[id] = 1;
    if (lastWf && lastWf.deptId !== id) lastWf = null;
    change('dept', function () {
      var a = discover('depts', id, 'New department', ix.deptName[id] || id);
      var b = questEvent('dept', id);
      return a || b;
    });
  });
  OS.bus.on('person:selected', function (e) {
    if (!world) return;
    var p = e && e.person; if (!p && e && e.id != null) p = world.people[e.id];
    sel = p || null;
    if (!p) return;
    change('person', function () {
      var a, b;
      if (p.outside) { a = discover('stakeholders', p.stakeholderId, 'New outside party', ix.title[p.stakeholderId] || p.title); b = questEvent('stakeholder', p.stakeholderId); }
      else { a = discover('roles', p.roleId, 'New role', p.title || ix.title[p.roleId]); b = questEvent('role', p.roleId); }
      return a || b;
    });
  });
  OS.bus.on('flow:clicked', function (e) {
    var f = e && e.flow; if (!world || !f || !f.doc) return;
    change('doc', function () {
      var a = discover('docs', f.doc, 'New document', f.doc);
      var b = questEvent('doc', f.doc);
      return a || b;
    });
  });
  OS.bus.on('workflow:opened', function (e) {
    var id = e && e.wfId; if (!world || id == null) return;
    lastWf = { id: id, deptId: e.deptId != null ? e.deptId : ix.wfDept[id] };
    change('workflow', function () {
      var a = discover('workflows', id, 'New workflow', ix.wf[id] ? ix.wf[id].name : id);
      var b = questEvent('workflow', id);
      return a || b;
    });
  });

  /* a position ticked as understood after shadowing: XP once per position and company type */
  OS.bus.on('shadow:understood', function (e) {
    if (!world || !e || !e.value || e.roleId == null) return;
    if (e.orgId && e.orgId !== orgId) return;
    change('shadow', function () {
      var o = wr(); if (!o) return false;
      var list = o.shadowed || (o.shadowed = []), id = String(e.roleId);
      if (list.indexOf(id) >= 0) return false;
      list.push(id);
      state.xp += XP.shadow;
      toast({ xp: XP.shadow, kicker: 'Position understood', title: (ix && ix.title[id]) || id });
      return true;
    });
  });

  /* ---------- public state API ---------- */
  G.getState = function () { return clone(state); };
  function replaceState(next, reason) {
    var before = rankIdx(state.xp);
    state = next; learn = null; quiz = null; clearTimeout(chainT);
    save();
    var r = rankFor(state.xp);
    if (r.index !== before) OS.bus.emit('game:rank', { levelId: r.levelId, name: r.name, color: r.color, promoted: false });
    renderAll();
    OS.bus.emit('game:changed', { reason: reason });
  }
  G.setState = function (obj) {
    var next; try { next = normalize(clone(obj)); } catch (e) { next = fresh(); }
    replaceState(next, 'restore');
    return G.getState();
  };
  G.reset = function () { replaceState(fresh(), 'reset'); };
  G.xp = function () { return state.xp; };
  /* found and total per category, plus one overall percent. Works for any dataset, loaded or not in the 3D view. */
  G.progress = function (id) {
    id = id || orgId;
    var data = (org && org.id === id) ? org : (root.ORGSIM_DATA || {})[id];
    var o = has(state.orgs, id) ? state.orgs[id] : freshOrg();
    var out = { orgId: id, found: 0, total: 0, percent: 0 };
    if (!data) return out;
    var st = (world && org && org.id === id) ? world.stats : OS.orgStats(data);
    CATS.forEach(function (c) {
      var all = st[c.id] || [], set = map(), n = 0;
      o[c.id].forEach(function (v) { set[v] = 1; });
      all.forEach(function (v) { if (set[v]) n++; });
      out[c.id] = { found: n, total: all.length };
      out.found += n; out.total += all.length;
    });
    var qd = 0; (data.quests || []).forEach(function (q) { if (qRead(o, q).done) qd++; });
    out.quests = { found: qd, total: (data.quests || []).length };
    out.found += qd; out.total += out.quests.total;
    out.percent = out.total ? Math.floor(out.found / out.total * 100) : 0;
    return out;
  };
  G._silent = function (v) { silent = !!v; };
  G._reload = function () { load(); renderAll(); };
  G._settle = function () { var n = 0; while (chainT != null && n++ < 20) { clearTimeout(chainT); if (!runChain()) break; } };

  /* ---------- rendering plumbing ---------- */
  var trackers = [], badges = [];
  var prefs = { collapsed: null };
  var quiz = null, guide = null;
  /* redraw a region and put the keyboard focus back on the control that had it */
  var FOCUS_ATTRS = ['data-gm', 'data-tab', 'data-i', 'data-quest', 'data-dept', 'data-ref', 'data-workflow'];
  function swap(el, html) {
    var a = D.activeElement, sel2 = '';
    if (a && a !== el && el.contains(a)) FOCUS_ATTRS.forEach(function (k) { var v = a.getAttribute(k); if (v != null) sel2 += '[' + k + '="' + String(v).replace(/["\\]/g, '\\$&') + '"]'; });
    el.innerHTML = html;
    if (sel2) { var n = el.querySelector(sel2); if (n) try { n.focus(); } catch (e) { /* gone */ } }
  }
  function renderTrackers() { trackers.forEach(renderTracker); }
  function renderAll() {
    if (!D) return;
    renderTrackers();
    badges.forEach(renderBadge);
    if (guide) guide.refresh();
  }
  function segments(n, done, cls, fresh) {
    var h = '<span class="gm-seg' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + done + ' of ' + n + ' done">';
    for (var i = 0; i < n; i++) h += '<i class="' + (i < done ? 'is-done' + (fresh && i === done - 1 ? ' is-fresh' : '') : i === done ? 'is-now' : '') + '"></i>';
    return h + '</span>';
  }

  /* ---------- quest tracker (HUD card) ---------- */
  function trackerHTML(m) {
    if (!world) return '';
    var list = quests(), a = active(), collapsed = isCollapsed();
    var kicker, title, count, body, seg = '', cls = '', line = '';
    if (!list.length) {
      kicker = 'Free exploration'; title = 'No guided quests here yet'; count = '';
      body = '<p class="gm-tracker__text">Click people, visit floors and catch documents to fill the collection.</p>'
        + '<div class="gm-tracker__actions"><button type="button" class="btn" data-gm="guide">' + icon('book') + 'Open the guide</button></div>';
    } else if (!a) {
      cls = ' is-complete';
      kicker = 'Quests'; title = list.length === 1 ? 'Quest complete' : 'All ' + list.length + ' quests complete'; count = '<span class="gm-count gm-count--ok">' + icon('check', 20) + '</span>';
      body = '<p class="gm-tracker__text">You followed every guided process at ' + esc(org.company) + '. Check what stuck in the quiz, or explore another type of organization.</p>'
        + '<div class="gm-tracker__actions"><button type="button" class="btn btn--primary" data-gm="quiz">' + icon('question') + 'Take the quiz</button>'
        + '<button type="button" class="btn" data-gm="orgs">' + icon('grid') + 'Other organizations</button></div>';
    } else {
      var q = a.quest, st = stepStatus(a.step), qi = list.indexOf(q);
      kicker = 'Quest ' + (qi + 1) + ' of ' + list.length;
      title = q.title; line = a.step.text;   /* folded to one line, the tracker shows what to do next */
      count = '<span class="gm-count" aria-label="Step ' + (a.index + 1) + ' of ' + a.total + '"><b>' + (a.index + 1) + '</b><i>/' + a.total + '</i></span>';
      var showLearn = !!(learn && learn.org === orgId && learn.quest === q.id && now() < learn.until && learn.text), isNew = showLearn && m.learnSeen !== learn.id;
      seg = segments(a.total, a.index, '', isNew);
      body = '';
      if (showLearn) {
        body += '<div class="gm-learn' + (isNew ? ' is-new' : '') + '"><span class="gm-learn__ico">' + icon('check', 14) + '</span><p><span class="kicker">Learned</span>' + esc(learn.text) + '</p></div>';
        m.learnSeen = learn.id;
      } else if (a.index === 0 && q.intro) body += '<p class="gm-tracker__intro">' + esc(q.intro) + '</p>';
      body += '<div class="gm-tracker__step"><span class="kicker">Step ' + (a.index + 1) + ' of ' + a.total + '</span><p class="gm-tracker__text">' + esc(a.step.text) + '</p></div>';
      if (!st.ok) {
        var canSwitch = st.sizeIdx != null && typeof OS.setSize === 'function';
        body += '<div class="gm-note"><span class="kicker">Not at this company size</span><p>' + esc(st.what) + (st.fix ? ' ' + esc(st.fix) : ' This step cannot be completed.') + '</p></div>';
        body += '<div class="gm-tracker__actions">'
          + (canSwitch ? '<button type="button" class="btn btn--primary" data-gm="size" data-size="' + st.sizeIdx + '">Switch to ' + esc(sizeName(st.sizeIdx)) + '</button>' : '')
          + (st.sizeIdx == null ? '<button type="button" class="btn" data-gm="skip">Skip this step</button>' : '')
          + '<button type="button" class="btn" data-gm="quests">' + icon('flag') + 'All quests</button></div>';
      } else {
        body += '<div class="gm-tracker__actions"><button type="button" class="btn btn--primary" data-gm="hint">' + icon('locate') + 'Show me</button>'
          + '<button type="button" class="btn" data-gm="quests">' + icon('flag') + 'All quests</button></div>';
      }
    }
    return '<section class="gm-tracker panel' + cls + (collapsed ? ' is-collapsed' : '') + '" aria-label="Quest tracker">'
      + '<button type="button" class="gm-tracker__head" data-gm="collapse" aria-expanded="' + (collapsed ? 'false' : 'true') + '" title="' + (collapsed ? 'Expand the quest tracker' : 'Collapse the quest tracker') + '">'
      + '<span class="gm-tracker__flag">' + icon('flag', 16) + '</span>'
      + '<span class="gm-tracker__id"><span class="kicker">' + esc(kicker) + '</span><span class="gm-tracker__title"' + (collapsed && line ? ' title="' + esc(title) + '"' : '') + '>' + esc(collapsed && line ? line : title) + '</span></span>'
      + count
      + '<span class="gm-tracker__chev">' + icon(collapsed ? 'chevUp' : 'chevDown', 16) + '</span>'
      + '</button>'
      + seg
      + (collapsed ? '' : '<div class="gm-tracker__body">' + body + '</div>')
      + '</section>';
  }
  /* the card is rebuilt on every change; when the change is its folding, the new one grows or shrinks into place */
  var trackerWas = null;
  function renderTracker(m) {
    var c = isCollapsed(), h0 = m.el && m.el.firstElementChild ? m.el.firstElementChild.offsetHeight : 0;
    swap(m.el, trackerHTML(m));
    var n = m.el && m.el.firstElementChild;
    if (n && trackerWas != null && trackerWas !== c && h0 && n.animate) {
      var h1 = n.offsetHeight;
      try { n.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 260, easing: 'ease' }); } catch (e) { /* no animation, no harm */ }
    }
    trackerWas = c;
  }
  /* until the player chooses, the tracker is folded on phone-width windows, where it would cover the building */
  /* while the walk view has its side panels folded (js/hud.js), the tracker is its one line too, until it is opened by hand */
  var foldOpen = false;
  function hudFolded() { try { return !!(OS.Hud && OS.Hud.folded && OS.Hud.folded()); } catch (e) { return false; } }
  function isCollapsed() { if (hudFolded()) return !foldOpen; return prefs.collapsed == null ? (root.innerWidth || 1024) < 640 : !!prefs.collapsed; }
  function onTrackerClick(e) {
    var t = e.target.closest && e.target.closest('[data-gm]'); if (!t) return;
    var act = t.getAttribute('data-gm'), a = active();
    if (act === 'collapse') {
      if (hudFolded()) foldOpen = !foldOpen;                             // a choice for this stretch of walking only
      else { prefs.collapsed = !isCollapsed(); try { OS.store.set(UI_KEY, prefs); } catch (err) { /* optional */ } }
      renderTrackers();
    }
    else if (act === 'hint') { if (a && a.step) OS.hintStep(a.step); }
    else if (act === 'quests') G.openGuide('quests');
    else if (act === 'quiz') G.openGuide('quiz');
    else if (act === 'orgs') G.openGuide('orgs');
    else if (act === 'guide') G.openGuide('collection');
    else if (act === 'skip') skipStep();
    else if (act === 'size') { if (typeof OS.setSize === 'function') OS.setSize(+t.getAttribute('data-size')); }
  }
  G.mountTracker = function (container) {
    if (!D || !container) return null;
    var m = { el: OS.ui.el('div', { class: 'gm-tracker-host' }), learnSeen: 0 };
    m.el.addEventListener('click', onTrackerClick);
    container.appendChild(m.el);
    trackers.push(m);
    renderTracker(m);
    return { el: m.el, update: function () { renderTracker(m); }, destroy: function () { var i = trackers.indexOf(m); if (i >= 0) trackers.splice(i, 1); m.el.remove(); } };
  };

  /* ---------- XP badge (top bar) ---------- */
  var RING = 2 * Math.PI * 15;
  function ringSVG(progress, size) {
    return '<svg class="gm-ring" width="' + size + '" height="' + size + '" viewBox="0 0 36 36" aria-hidden="true">'
      + '<circle class="gm-ring__track" cx="18" cy="18" r="15"/>'
      + '<circle class="gm-ring__arc" cx="18" cy="18" r="15" stroke-dasharray="' + (RING * progress).toFixed(2) + ' ' + RING.toFixed(2) + '" transform="rotate(-90 18 18)"/>'
      + '<rect class="gm-ring__dot" x="13.5" y="13.5" width="9" height="9" rx="2.5"/></svg>';
  }
  function renderBadge(m) {
    var r = G.rank(), b = m.el.firstChild;
    var label = 'Rank ' + r.name + ', ' + fmt(r.xp) + ' XP' + (r.nextName ? ', ' + fmt(r.nextXp - r.xp) + ' XP to ' + r.nextName : '') + '. Open the guide';
    if (!b) {
      m.el.innerHTML = '<button type="button" class="gm-badge" data-gm="guide">' + ringSVG(r.progress, 26)
        + '<span class="gm-badge__txt"><span class="gm-badge__rank"></span><span class="gm-badge__xp"><b class="num"></b><i>XP</i></span></span></button>';
      b = m.el.firstChild;
    }
    b.className = 'gm-badge gm-rank--' + r.levelId;
    b.setAttribute('aria-label', label); b.setAttribute('title', label);
    b.querySelector('.gm-ring__arc').style.strokeDasharray = (RING * r.progress).toFixed(2) + ' ' + RING.toFixed(2);
    b.querySelector('.gm-badge__rank').textContent = r.name;
    countTo(b.querySelector('.gm-badge__xp b'), m.xp == null ? r.xp : m.xp, r.xp);
    if (m.xp != null && r.xp > m.xp) { void b.offsetWidth; b.classList.add('is-bump'); }   /* reading the width restarts the animation */
    m.xp = r.xp;
  }
  /* the XP number runs up to its new value */
  function countTo(node, from, to) {
    clearInterval(node._gmT);
    if (from === to || OS.reducedMotion()) { node.textContent = fmt(to); return; }
    var t0 = now(), ms = 480;
    node._gmT = setInterval(function () {
      var k = Math.min(1, (now() - t0) / ms);
      node.textContent = fmt(from + (to - from) * OS.easeOut(k));
      if (k >= 1) clearInterval(node._gmT);
    }, 32);
  }
  G.mountBadge = function (container) {
    if (!D || !container) return null;
    var m = { el: OS.ui.el('span', { class: 'gm-badge-host' }), xp: null };
    m.el.addEventListener('click', function (e) { if (e.target.closest('[data-gm="guide"]')) G.openGuide(); });
    container.appendChild(m.el);
    badges.push(m);
    renderBadge(m);
    return { el: m.el, update: function () { renderBadge(m); }, destroy: function () { var i = badges.indexOf(m); if (i >= 0) badges.splice(i, 1); m.el.remove(); } };
  };

  /* ---------- moments: promotion memo and quest recap, one at a time ---------- */
  var mQueue = [], mCur = null, mLayer = null;
  function memoDate() { var d = new Date(), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return pad2(d.getDate()) + ' ' + M[d.getMonth()] + ' ' + d.getFullYear(); }
  function memoHead(kind, ref) {
    return '<div class="gm-memo__head"><span class="kicker">' + esc(kind) + '</span><span class="kicker">' + esc(ref) + '</span></div>';
  }
  function memoRows(rows) {
    return '<dl class="gm-memo__rows">' + rows.map(function (r) { return '<div><dt class="kicker">' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function momentHTML(m) {
    if (m.kind === 'rank') {
      var r = G.rank();
      return '<div class="gm-memo gm-memo--rank gm-rank--' + r.levelId + '" role="status">'
        + memoHead('Internal memo', memoDate())
        + memoRows([['To', 'You'], ['From', 'People team' + (m.company ? ', ' + m.company : '')], ['Re', 'Promotion, effective today']])
        + '<div class="gm-memo__main"><span class="gm-memo__swatch"></span><div><span class="kicker">Your new rank</span><div class="gm-memo__rank display">' + esc(r.name) + '</div></div>'
        + '<div class="gm-memo__xp"><span class="kicker">Total</span><div class="display num">' + fmt(r.xp) + '<small>XP</small></div></div></div>'
        + '<p class="gm-memo__note">' + esc(RANK_NOTE[r.levelId] || '') + '</p>'
        + '<div class="gm-memo__foot"><span class="kicker">' + (r.nextName ? 'Next: ' + esc(r.nextName) + ' at ' + fmt(r.nextXp) + ' XP' : 'Top of the ladder') + '</span><button type="button" class="btn btn--ghost" data-gm="dismiss">Dismiss</button></div>'
        + '</div>';
    }
    var q = m.quest;
    return '<div class="gm-memo gm-memo--quest" role="status">'
      + memoHead('Quest complete', memoDate())
      + '<div class="gm-memo__main"><div><span class="kicker">' + esc(m.company || '') + '</span><div class="gm-memo__title">' + esc(q.title) + '</div></div>'
      + '<div class="gm-memo__xp"><span class="kicker">Reward</span><div class="display num">+' + fmt(q.xp || 0) + '<small>XP</small></div></div></div>'
      + '<div class="gm-memo__recap scroll"><span class="kicker">What you learned</span><ol>' + q.steps.map(function (s) { return '<li>' + esc(s.learn || s.text) + '</li>'; }).join('') + '</ol></div>'
      + '<div class="gm-memo__foot"><span class="kicker">' + (m.next ? 'Next quest: ' + esc(m.next.title) : 'All quests complete') + '</span>'
      + (m.next ? '' : '<button type="button" class="btn" data-gm="quiz">' + icon('question') + 'Take the quiz</button>')
      + '<button type="button" class="btn btn--primary" data-gm="dismiss">' + (m.next ? 'Continue' : 'Close') + '</button></div>'
      + '</div>';
  }
  var mWait = null;
  function armMoment(ms) {
    mWait = setTimeout(function () {
      mWait = null;
      if ((OS.Shadow && OS.Shadow.active && OS.Shadow.active()) || (OS.Buddy && OS.Buddy.active && OS.Buddy.active()) || (OS.Ask && OS.Ask.isOpen && OS.Ask.isOpen())) { armMoment(1500); return; }   /* a memo waits until shadowing is over, or somebody to shadow is chosen: it would cover the talk or the list */
      nextMoment();
    }, ms);
  }
  function moment(m) {
    if (silent || !D) return;
    mQueue.push(m);
    if (!mCur && mWait == null) armMoment(MOMENT_MS);
  }
  /* Centered, unless toasts are in the way: then as far below them as the window allows.
     Where even that is not enough (a phone, a long recap) the toasts step aside while the memo is up. */
  function placeMoment(card) {
    var free = Math.max(0, mLayer.clientHeight - 32 - card.offsetHeight), stack = D.querySelector('.toast-stack');
    var bottom = stack && stack.children.length ? stack.getBoundingClientRect().bottom : 0;
    var need = bottom ? Math.max(0, bottom + 10 - (16 + free / 2)) : 0, shift = Math.min(free / 2, need);
    card.style.marginTop = shift > 0 ? Math.round(shift * 2) + 'px' : '';
    D.documentElement.classList.toggle('gm-over-toasts', need > shift + 1);
  }
  function nextMoment() {
    mCur = mQueue.shift() || null;
    if (!mCur) { if (mLayer) { mLayer.remove(); mLayer = null; } D.documentElement.classList.remove('gm-over-toasts'); return; }
    /* several promotions in a row: only the last one matters */
    while (mCur.kind === 'rank' && mQueue.length && mQueue[0].kind === 'rank') mCur = mQueue.shift();
    if (!mLayer) { mLayer = OS.ui.el('div', { class: 'gm-moments' }); D.body.appendChild(mLayer); }
    var m = mCur, timer = 0, gone = false;
    mLayer.innerHTML = momentHTML(m);
    var card = mLayer.firstChild;
    placeMoment(card);
    function close(then) {
      if (gone) return; gone = true; clearTimeout(timer);
      card.classList.add('is-out');
      setTimeout(function () { if (card.parentNode) card.remove(); nextMoment(); if (then) then(); }, OS.reducedMotion() ? 0 : 200);
    }
    m.close = close;
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gm]'), act = b && b.getAttribute('data-gm');
      if (act === 'quiz') close(function () { G.openGuide('quiz'); });
      else if (act === 'dismiss' || m.kind === 'rank') close();
    });
    if (m.kind === 'rank') timer = setTimeout(close, PROMO_MS);
  }
  if (D) root.addEventListener('keydown', function (e) {
    if (!mCur || !mCur.close) return;
    if (e.key === 'Escape' || e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); mCur.close(); }
  }, true);

  /* ---------- quiz: handwritten questions mixed with ones built from the world in view ---------- */
  var ROUND = 6;
  var GENERAL_TOOL = /claude|gpt|gemini|copilot|chatgpt|llm|language model|openai|anthropic|mistral|llama/i;
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim(); }
  function capFirst(s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function endDot(s) { s = String(s).trim(); return /[.!?]$/.test(s) ? s : s + '.'; }
  function listText(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  /* "the Chief Financial Officer" when one person holds it, "a Claims Adjuster" when several do */
  function refPhrase(id) {
    var t = ix.title[id] || id, sh = ix.sh[id], ro = world.roles[id];
    if (sh) return (sh.kind === 'authority' ? 'the ' : article(t) + ' ') + t;
    return (ro && ro.people.length === 1 ? 'the ' : article(t) + ' ') + t;
  }
  /* two names that share most of their words ("Information request letter", "Request for information") read as one thing */
  var FILLER = { a: 1, an: 1, the: 1, of: 1, 'for': 1, to: 1, and: 1, or: 1, 'in': 1, on: 1, by: 1, 'with': 1, from: 1, at: 1 };
  function words(s) { return norm(s).split(' ').filter(function (w) { return w && !FILLER[w]; }).map(function (w) { return w.length > 4 ? w.replace(/(es|s)$/, '') : w; }); }
  function alike(a, b) {
    var A = words(a), B = words(b), set = map(), both = 0;
    if (!A.length || !B.length) return false;
    A.forEach(function (w) { set[w] = 1; });
    B.forEach(function (w) { if (set[w]) { both++; set[w] = 0; } });
    return both / (A.length + B.length - both) >= 0.6;
  }
  /* up to n entries of pool that cannot be mistaken for the answer, for each other or for anything in avoid.
     firstWord: also keep the first words apart, so two products of one vendor never sit side by side */
  function distinct(answer, pool, n, avoid, firstWord) {
    var out = [], taken = [answer].concat(avoid || []), first = map();
    if (firstWord) first[norm(answer).split(' ')[0]] = 1;
    for (var i = 0; i < pool.length && out.length < n; i++) {
      var c = pool[i], k = norm(c), f = k.split(' ')[0];
      if (!k || (firstWord && first[f]) || taken.some(function (t) { return norm(t) === k || alike(t, c); })) continue;
      taken.push(c); first[f] = 1; out.push(c);
    }
    return out;
  }
  function withOptions(q, answer, wrong, r) {
    if (wrong.length < 2) return null;
    q.options = r.shuffle([answer].concat(wrong));
    q.answer = q.options.indexOf(answer);
    return q;
  }
  function byScore(a, b) { return b.s - a.s; }
  function staffedTitles() {
    var n = map();
    Object.keys(world.roles).forEach(function (id) { var ro = world.roles[id]; if (ro.people.length) { var k = norm(ro.title); n[k] = (n[k] || 0) + 1; } });
    return n;
  }
  /* the boss a role has on paper, before empty roles are skipped (mirrors js/core/expand.js) */
  function paperBoss(id) {
    var ex = (org.execs || []).filter(function (e) { return e.id === id; })[0];
    if (ex) return ex === org.execs[0] ? null : (ex.reportsTo || org.execs[0].id);
    var d = (org.departments || []).filter(function (x) { return x.id === ix.roleDept[id]; })[0]; if (!d) return null;
    if (d.roles[0].id === id) return d.exec;
    var raw = d.roles.filter(function (x) { return x.id === id; })[0];
    return (raw && raw.reportsTo) || d.roles[0].id;
  }

  /* candidates are cheap descriptions; a question is only written out for the ones that make the round */
  function candWritten() {
    return (org.quiz || []).map(function (h) {
      if (!h || !h.q || !Array.isArray(h.options) || h.options.length < 2 || !(h.answer >= 0 && h.answer < h.options.length)) return null;
      var seen = map(), dup = false;
      h.options.forEach(function (o) { var k = norm(o); if (seen[k]) dup = true; seen[k] = 1; });
      return dup ? null : { key: 'h:' + OS.hash(h.q).toString(36), kind: 'written', h: h };
    }).filter(Boolean);
  }
  function candReports(titles) {
    var out = [], w = world;
    Object.keys(w.roles).forEach(function (id) {
      var ro = w.roles[id]; if (ro.stakeholder || !ro.people.length || titles[norm(ro.title)] > 1) return;
      var boss = null, mixed = false;
      ro.people.forEach(function (pid) { var p = w.people[pid], b = p.managerId == null ? '' : w.people[p.managerId].roleId; if (boss == null) boss = b; else if (boss !== b) mixed = true; });
      if (mixed || !boss || boss === id) return;
      out.push({ key: 'r:' + id, kind: 'reports', role: id, boss: boss });
    });
    return out;
  }
  function candDocs(titles) {
    var out = [], seen = map();
    world.flows.forEach(function (f) {
      var k = 'd:' + f.doc + '|' + f.fromRef + '|' + f.toRef; if (seen[k]) return; seen[k] = 1;
      if (titles[norm(ix.title[f.fromRef] || '')] > 1 || titles[norm(ix.title[f.toRef] || '')] > 1) return;
      out.push({ key: k, kind: 'doc', flow: f });
    });
    return out;
  }
  function wfList() { return Object.keys(world.workflows).map(function (id) { return world.workflows[id]; }); }
  function toolsOf(wf) { return ((wf.ai && wf.ai.tools) || []).filter(function (t) { return typeof t === 'string' && t; }); }
  function candSaving() {
    return wfList().filter(function (e) { var s = e.wf.saving; return s && typeof s.pct === 'number' && s.pct >= 10 && s.pct <= 95 && e.wf.manual && e.wf.ai; })
      .map(function (e) { return { key: 's:' + e.wf.id, kind: 'saving', wf: e.wf }; });
  }
  function candTools() {
    return wfList().filter(function (e) { return toolsOf(e.wf).some(function (t) { return !GENERAL_TOOL.test(t); }); })
      .map(function (e) { return { key: 't:' + e.wf.id, kind: 'tool', wf: e.wf, deptId: e.deptId }; });
  }

  function makeWritten(c) { return { key: c.key, kind: 'written', q: c.h.q, options: c.h.options.slice(), answer: c.h.answer, why: c.h.why || '' }; }
  function makeReports(c, r) {
    var w = world, ro = w.roles[c.role], boss = w.roles[c.boss], pool = [];
    Object.keys(w.roles).forEach(function (id) {
      var o = w.roles[id]; if (o.stakeholder || !o.people.length || id === c.role || id === c.boss) return;
      pool.push({ t: o.title, s: (o.deptId === ro.deptId ? 2 : 0) + (o.deptId === boss.deptId ? 1 : 0) + (Math.abs(o.levelIdx - boss.levelIdx) <= 1 ? 2 : 0) + (o.levelIdx < ro.levelIdx ? 1 : 0) + r() * 2.5 });
    });
    pool.sort(byScore);
    var paper = paperBoss(c.role), dept = ix.deptName[boss.deptId], why;
    var who = capFirst(refPhrase(c.role)), to = refPhrase(c.boss);
    if (paper && paper !== c.boss && ix.title[paper]) why = 'At ' + sizeName(w.sizeIdx).toLowerCase() + ' size nobody holds the role ' + ix.title[paper] + ' yet, so ' + refPhrase(c.role) + ' reports straight to ' + to + '.';
    else if (boss.level === 'exec') why = who + ' reports to ' + to + ', a member of the C-suite.';
    else why = who + ' reports to ' + to + (dept && boss.deptId === ro.deptId ? ' inside ' + dept : dept ? ', who sits in ' + dept : '') + '.';
    return withOptions({ key: c.key, kind: 'reports', q: 'Who does ' + refPhrase(c.role) + ' report to?', why: why },
      boss.title, distinct(boss.title, pool.map(function (p) { return p.t; }), 3, [ro.title]), r);
  }
  function makeDoc(c, r) {
    var f = c.flow, same = map(), pool = [];
    /* every document that really goes from this sender to this receiver is a right answer, so none of them may be a wrong option */
    Object.keys(ix.docFlows).forEach(function (d) {
      ix.docFlows[d].forEach(function (x) {
        if (x.from === f.fromRef && x.to === f.toRef) same[d] = 1;
      });
    });
    Object.keys(ix.docFlows).forEach(function (d) {
      if (same[d]) return;
      var best = 0;
      ix.docFlows[d].forEach(function (x) { var s = (x.wfId === f.wfId ? 3 : x.deptId === f.deptId ? 2 : 0) + (x.from === f.fromRef || x.to === f.toRef ? 1.5 : 0) + (x.from === f.toRef || x.to === f.fromRef ? 0.5 : 0); if (s > best) best = s; });
      pool.push({ t: d, s: best + r() * 2 });
    });
    pool.sort(byScore);
    var wf = ix.wf[f.wfId];
    return withOptions({ key: c.key, kind: 'doc', q: 'Which document does ' + refPhrase(f.fromRef) + ' send to ' + refPhrase(f.toRef) + '?',
      why: endDot(f.what || f.doc) + (wf ? ' It travels in the workflow \u201C' + wf.name + '\u201D.' : '') },
      f.doc, distinct(f.doc, pool.map(function (p) { return p.t; }), 3, Object.keys(same)), r);
  }
  function makeSaving(c, r) {
    var wf = c.wf, p = Math.round(wf.saving.pct), feasible = [], k, i, v, vals = [p];
    var LO = 10, HI = 95;   /* four options at least 15 points apart, all inside a believable range */
    for (k = 0; k <= 3; k++) if (p - 15 * k >= LO && p + 15 * (3 - k) <= HI) feasible.push(k);
    if (!feasible.length) return null;
    k = r.pick(feasible);
    for (v = p, i = 0; i < k; i++) { v -= 15 + Math.min((v - LO) - 15 * (k - i), r.int(0, 7)); vals.unshift(v); }
    for (v = p, i = 0; i < 3 - k; i++) { v += 15 + Math.min((HI - v) - 15 * (3 - k - i), r.int(0, 7)); vals.push(v); }
    var per = wf.manual.time && wf.manual.time.per ? ' per ' + wf.manual.time.per : '';
    return { key: c.key, kind: 'saving', q: 'About how much hands-on time does AI save in \u201C' + wf.name + '\u201D?',
      options: vals.map(function (x) { return 'About ' + x + '%'; }), answer: k,
      why: 'By hand it takes about ' + OS.fmtTime(wf.manual.time) + per + '. With AI it takes about ' + OS.fmtTime(wf.ai.time) + ', which is ' + p + '% less.' };
  }
  function makeTool(c, r) {
    var wf = c.wf, own = toolsOf(wf), good = own.filter(function (t) { return !GENERAL_TOOL.test(t); });
    if (!good.length) return null;
    /* a wrong option must not be a sibling of a tool this workflow does use: same vendor or a shared product word rules it out */
    var ownKey = map(), ownWord = map(), pool = [], seen = map();
    own.forEach(function (t) { var k = norm(t); ownKey[k] = 1; k.split(' ').forEach(function (w, i) { if (i === 0 || w.length >= 6) ownWord[w] = 1; }); });
    Object.keys(ix.wf).forEach(function (id) {
      if (id === wf.id) return;
      toolsOf(ix.wf[id]).forEach(function (t) {
        var k = norm(t);
        if (seen[k] || ownKey[k] || GENERAL_TOOL.test(t) || k.split(' ').some(function (w, i) { return (i === 0 || w.length >= 6) && ownWord[w]; })) return;
        seen[k] = 1;
        pool.push({ t: t, s: (ix.wfDept[id] !== c.deptId ? 1 : 0) + r() * 2 });
      });
    });
    pool.sort(byScore);
    var answer = r.pick(good);
    return withOptions({ key: c.key, kind: 'tool', q: 'Which of these tools is used for \u201C' + wf.name + '\u201D?',
      why: wf.name + ' uses ' + listText(own) + '. ' + endDot((wf.ai && wf.ai.summary) || '') },
      answer, distinct(answer, pool.map(function (p) { return p.t; }), 3, own, true), r);
  }
  /* six questions: up to three handwritten, the rest generated, new ones before ones already answered */
  function buildRound(seed) {
    if (!world) return [];
    var r = OS.rng(seed || 1), answered = map();
    rd().quiz.forEach(function (k) { answered[k] = 1; });
    function order(list) { var s = r.shuffle(list); return s.filter(function (c) { return !answered[c.key]; }).concat(s.filter(function (c) { return answered[c.key]; })); }
    var titles = staffedTitles();
    var hand = order(candWritten());
    var pools = { reports: order(candReports(titles)), doc: order(candDocs(titles)), saving: order(candSaving()), tool: order(candTools()) };
    var makers = { reports: makeReports, doc: makeDoc, saving: makeSaving, tool: makeTool };
    var round = [], used = map();
    function add(q) { if (!q || used[q.key]) return false; used[q.key] = 1; round.push(q); return true; }
    var nHand = Math.min(hand.length, Math.floor(ROUND / 2));
    hand.slice(0, nHand).forEach(function (c) { add(makeWritten(c)); });
    var kinds = r.shuffle(Object.keys(pools)), moved = true;
    while (round.length < ROUND && moved) {
      moved = false;
      for (var k = 0; k < kinds.length && round.length < ROUND; k++) {
        var pool = pools[kinds[k]];
        while (pool.length) { if (add(makers[kinds[k]](pool.shift(), r))) { moved = true; break; } }
      }
    }
    hand.slice(nHand).forEach(function (c) { if (round.length < ROUND) add(makeWritten(c)); });
    return r.shuffle(round);
  }
  G._quizRound = buildRound;
  G._quiz = function () { return quiz; };

  var quizSeed = null;
  function quizStart() {
    var seed = quizSeed != null ? quizSeed++ : ((now() & 0x7fffffff) || 1);
    quiz = { org: orgId, size: world.sizeIdx, round: buildRound(seed), i: 0, picked: null, first: false, results: [], gained: 0, done: false };
  }
  function quizAnswer(i) {
    var q = quiz && !quiz.done && quiz.round[quiz.i];
    if (!q || quiz.picked != null || !(i >= 0 && i < q.options.length)) return;
    quiz.picked = i; quiz.first = false;
    var right = i === q.answer;
    quiz.results.push(right);
    if (right && rd().quiz.indexOf(q.key) < 0) {
      quiz.first = true; quiz.gained += XP.quiz;
      change('quiz', function () { wr().quiz.push(q.key); state.xp += XP.quiz; return true; });
    } else if (guide) guide.refresh();
    focusIn('[data-gm="next"]');
  }
  function quizNext() {
    if (!quiz || quiz.done || quiz.picked == null) return;
    quiz.i++; quiz.picked = null;
    if (quiz.i >= quiz.round.length) quiz.done = true;
    if (guide) { guide.refresh(); guide.pane.scrollTop = 0; }
    focusIn(quiz.done ? '[data-gm="again"]' : '[data-gm="answer"]');
  }
  function focusIn(sel2) { if (!guide) return; var n = guide.pane.querySelector(sel2); if (n) try { n.focus(); } catch (e) { /* gone */ } }

  /* ---------- guide overlay ---------- */
  var TABS = [{ id: 'quests', name: 'Quests' }, { id: 'collection', name: 'Collection' }, { id: 'quiz', name: 'Quiz' }, { id: 'orgs', name: 'All organizations' }];
  var lastTab = 'quests';

  function emptyHTML(ic, title, text) {
    return '<div class="gm-empty">' + icon(ic, 28) + '<h3>' + esc(title) + '</h3><p class="muted">' + esc(text) + '</p></div>';
  }
  function meterHTML(found, total) { return '<span class="gm-meter" aria-hidden="true"><i style="width:' + (total ? (found / total * 100).toFixed(1) : 0) + '%"></i></span>'; }
  function rankBarHTML() {
    var r = G.rank(), L = G.ranks();
    var h = '<div class="gm-rankbar gm-rank--' + r.levelId + '">'
      + '<div class="gm-rankbar__now"><span class="gm-rankbar__swatch"></span><div><span class="kicker">Your rank</span><div class="gm-rankbar__name display">' + esc(r.name) + '</div></div></div>'
      + '<div class="gm-rankbar__xp"><span class="kicker">Total</span><div class="display num">' + fmt(r.xp) + '<small>XP</small></div></div>'
      + '<div class="gm-rankbar__path"><span class="kicker">' + (r.nextName ? fmt(r.nextXp - r.xp) + ' XP to ' + esc(r.nextName) : 'Top of the ladder') + '</span><ol class="gm-ladder" aria-label="Rank ladder">';
    L.forEach(function (l, i) {
      var cls = i < r.index ? 'is-past' : i === r.index ? 'is-now' : i === r.index + 1 ? 'is-next' : '';
      h += '<li class="gm-rank--' + l.levelId + (cls ? ' ' + cls : '') + '"' + (i === r.index + 1 ? ' style="--gm-f:' + r.progress.toFixed(3) + '"' : '') + (i === r.index ? ' aria-current="true"' : '') + ' title="' + esc(l.name + ', from ' + fmt(l.xp) + ' XP. ' + (RANK_NOTE[l.levelId] || '')) + '">'
        + '<i class="gm-ladder__dot"></i><span class="gm-ladder__name">' + esc(l.name) + '</span><span class="gm-ladder__xp num">' + fmt(l.xp) + '</span></li>';
    });
    return h + '</ol></div></div>';
  }
  function tabsHTML(tab) {
    var p = world ? G.progress() : null;
    var meta = { quests: p && p.quests.total ? p.quests.found + '/' + p.quests.total : '', collection: p ? p.percent + '%' : '' };
    return TABS.map(function (t) {
      return '<button type="button" class="tab" role="tab" data-tab="' + t.id + '" aria-selected="' + (t.id === tab ? 'true' : 'false') + '" tabindex="' + (t.id === tab ? '0' : '-1') + '">'
        + esc(t.name) + (meta[t.id] ? '<span class="gm-tab__n num">' + meta[t.id] + '</span>' : '') + '</button>';
    }).join('');
  }
  function missingHTML(step) {
    var st = stepStatus(step);
    return st.ok ? '' : '<div class="gm-note"><span class="kicker">Not at this company size</span><p>' + esc(st.what) + (st.fix ? ' ' + esc(st.fix) : '') + '</p></div>';
  }

  function questsHTML() {
    var list = quests(), o = rd(), act = activeId();
    if (!world) return emptyHTML('flag', 'No organization loaded', 'Pick an organization type to see its quests.');
    if (!list.length) return emptyHTML('flag', 'No guided quests here yet', 'Explore freely: click people, visit floors and catch documents to fill the collection.');
    var h = '<div class="gm-quests">';
    list.forEach(function (q, qi) {
      var s = qRead(o, q), on = q.id === act, n = q.steps.length;
      h += '<article class="gm-quest' + (s.done ? ' is-done' : on ? ' is-active' : '') + '">'
        + '<header class="gm-quest__head"><div class="gm-quest__id"><span class="kicker">Quest ' + (qi + 1) + ' of ' + list.length + (s.done ? ' / complete' : on ? ' / active' : s.step > 0 ? ' / paused' : '') + '</span>'
        + '<h3 class="gm-quest__title">' + esc(q.title) + '</h3><p class="gm-quest__intro">' + esc(q.intro || '') + '</p></div>'
        + '<div class="gm-quest__reward"><span class="kicker">' + (s.done ? 'Earned' : 'Reward') + '</span><div class="display num">' + fmt(q.xp || 0) + '<small>XP</small></div></div></header>'
        + '<div class="gm-quest__bar">' + segments(n, s.step, on ? '' : 'gm-seg--idle') + '<span class="kicker">' + s.step + ' of ' + n + ' steps</span><span class="gm-quest__act">'
        + (s.done ? '<span class="chip">' + icon('check', 13) + 'Complete</span>'
          : on ? '<span class="chip gm-chip--on">Active quest</span><button type="button" class="btn" data-gm="hint">' + icon('locate') + 'Show me</button>'
            : '<button type="button" class="btn btn--primary" data-gm="start" data-quest="' + esc(q.id) + '">' + icon('play') + (s.step > 0 ? 'Resume' : 'Start') + '</button>')
        + '</span></div><ol class="gm-steps">';
      q.steps.forEach(function (st, i) {
        var cls = i < s.step ? 'is-done' : i === s.step ? (on ? 'is-now' : 'is-next') : '';
        h += '<li class="' + cls + '"><span class="gm-steps__mark">' + (i < s.step ? icon('check', 13) : pad2(i + 1)) + '</span><div class="gm-steps__txt"><p>' + esc(st.text) + '</p>'
          + (i < s.step && st.learn ? '<p class="gm-steps__learn">' + esc(st.learn) + '</p>' : '')
          + (i === s.step && on ? missingHTML(st) : '') + '</div></li>';
      });
      h += '</ol></article>';
    });
    return h + '</div>';
  }

  function tileHTML(cat, id) {
    var name, mark, attr = '', here = true, tip = '';
    if (cat === 'depts') { name = ix.deptName[id]; mark = icon('building', 14); here = !!world.deptById[id]; attr = ' data-dept="' + esc(id) + '"'; tip = 'Go to ' + name; }
    else if (cat === 'roles') { name = ix.title[id]; mark = '<i class="lvdot lv-' + esc(ix.roleLevel[id]) + '"></i>'; here = !!(world.roles[id] && world.roles[id].people.length); attr = ' data-ref="' + esc(id) + '"'; tip = 'Find ' + aTitle(name) + ' in the building'; }
    else if (cat === 'docs') { name = id; mark = icon('doc', 14); tip = ix.docFlows[id] ? ix.docFlows[id][0].what : ''; }
    else if (cat === 'workflows') { name = ix.wf[id] ? ix.wf[id].name : id; mark = icon('route', 14); here = !!world.workflows[id]; attr = ' data-workflow="' + esc(id) + '"'; tip = 'Open this workflow'; }
    else { name = ix.title[id]; mark = '<i class="lvdot gm-outdot" style="--c:' + esc(OS.OUTSIDE.color) + '"></i>'; attr = ' data-ref="' + esc(id) + '"'; tip = 'Find the ' + name; }
    if (cat !== 'docs' && !here) { attr = ''; tip = 'Not at this company size'; }
    var tag = attr ? 'button type="button"' : 'span';
    return '<' + tag + ' class="gm-tile is-found' + (here ? '' : ' is-away') + '"' + attr + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + mark + '<span>' + esc(name || id) + '</span></' + (attr ? 'button' : 'span') + '>';
  }
  function collectionHTML() {
    if (!world) return emptyHTML('grid', 'No organization loaded', 'Pick an organization type to start a collection.');
    var p = G.progress(), o = rd(), st = world.stats, away = 0;
    var top = '<div class="gm-coll"><section class="gm-coll__top">'
      + '<div class="gm-coll__pct"><span class="kicker">Explored</span><div class="gm-coll__n"><div class="gm-big display num">' + p.percent + '<i class="gm-unit">%</i></div><span class="kicker">' + p.found + ' of ' + p.total + ' found</span></div></div>'
      + '<div class="gm-coll__chain"><span class="kicker">Value chain / ' + esc(org.company) + '</span><ol class="gm-chain">'
      + (org.valueChain || []).map(function (s, i) { return '<li><b class="num">' + (i + 1) + '</b><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>'
      + '<p class="gm-coll__sum">' + esc(org.summary || '') + '</p></div></section>';
    var h = '';
    CATS.forEach(function (c) {
      var all = st[c.id] || [], n = p[c.id], found = map();
      o[c.id].forEach(function (v) { found[v] = 1; });
      h += '<section class="gm-shelf"><header class="gm-shelf__head"><h3 class="gm-shelf__name">' + esc(c.name) + '</h3><span class="gm-shelf__how kicker">' + esc(c.how) + ' / +' + XP[c.id] + ' XP each</span>' + meterHTML(n.found, n.total)
        + '<span class="gm-shelf__count num" aria-label="' + n.found + ' of ' + n.total + ' found"><b>' + n.found + '</b>/' + n.total + '</span></header>';
      /* roles and documents are filed by department, so a gap says where to look */
      var groups = [];
      if (c.id === 'roles' || c.id === 'docs') {
        var by = map();
        all.forEach(function (id) { var d = c.id === 'roles' ? ix.roleDept[id] : (ix.docFlows[id] ? ix.docFlows[id][0].deptId : ''); (by[d] = by[d] || []).push(id); });
        (org.departments || []).forEach(function (d) { if (by[d.id]) groups.push({ dept: d.id, ids: by[d.id] }); });
      } else groups.push({ dept: null, ids: all });
      var deptFound = map(); o.depts.forEach(function (v) { deptFound[v] = 1; });
      groups.forEach(function (g) {
        var k = g.ids.filter(function (id) { return found[id]; }).length;
        h += '<div class="gm-group">' + (g.dept ? '<div class="gm-group__name kicker"><span>' + (deptFound[g.dept] ? esc(ix.deptName[g.dept]) : 'Department not found yet') + '</span><span class="num">' + k + '/' + g.ids.length + '</span></div>' : '') + '<div class="gm-tiles">'
          + g.ids.map(function (id) { return found[id] ? tileHTML(c.id, id) : '<span class="gm-tile is-blank" role="img" aria-label="Not found yet"></span>'; }).join('') + '</div></div>';
      });
      h += '</section>';
    });
    away = h.split('gm-tile is-found is-away').length - 1;
    return top + (away ? '<p class="gm-coll__key kicker"><i class="gm-tile is-away"></i>Found at a larger size: ' + OS.plural(away, 'tile') + ' with a dashed edge ' + (away === 1 ? 'does' : 'do') + ' not exist at ' + esc(sizeName(world.sizeIdx).toLowerCase()) + ' size</p>' : '') + h + '</div>';
  }

  function quizHTML() {
    if (!world) return emptyHTML('question', 'No organization loaded', 'Pick an organization type to play its quiz.');
    if (!quiz || quiz.org !== orgId || quiz.size !== world.sizeIdx) quizStart();
    var n = quiz.round.length, i, h;
    if (!n) return emptyHTML('question', 'No questions yet', 'This organization does not have enough people and workflows for a quiz.');
    var dots = '<span class="gm-qdots" aria-hidden="true">';
    for (i = 0; i < n; i++) dots += '<i class="' + (i < quiz.results.length ? (quiz.results[i] ? 'is-right' : 'is-wrong') : i === quiz.i && !quiz.done ? 'is-now' : '') + '"></i>';
    dots += '</span>';
    if (quiz.done) {
      var right = quiz.results.filter(Boolean).length;
      var line = right === n ? 'Every answer right. You know how this place runs.' : right >= Math.ceil(n * 0.6) ? 'Most of it stuck. The misses are worth one more look.' : 'Worth another walk through the building. The answers are below.';
      h = '<div class="gm-result"><header class="gm-result__head"><div class="gm-result__score"><span class="kicker">Round score</span><div class="gm-big display num">' + right + '<small>/' + n + '</small></div>' + dots + '</div>'
        + '<div class="gm-result__say"><p class="gm-result__line">' + line + '</p><p class="gm-result__xp">' + (quiz.gained ? '<b class="num">+' + quiz.gained + ' XP</b> this round. ' : 'No new XP this round. ') + 'XP counts the first time you get a question right. So far you have ' + OS.plural(rd().quiz.length, 'question') + ' right in this organization.</p>'
        + '<div class="gm-result__acts"><button type="button" class="btn btn--primary" data-gm="again">' + icon('refresh') + 'Play again</button><button type="button" class="btn" data-gm="tab" data-to="collection">' + icon('grid') + 'Open the collection</button></div></div></header>'
        + '<ol class="gm-review">';
      quiz.round.forEach(function (q, k) {
        var ok = quiz.results[k];
        h += '<li class="' + (ok ? 'is-right' : 'is-wrong') + '"><span class="gm-review__mark">' + icon(ok ? 'check' : 'close', 13) + '</span><div><p class="gm-review__q">' + esc(q.q) + '</p><p class="gm-review__a"><b>' + esc(endDot(q.options[q.answer])) + '</b> ' + esc(q.why) + '</p></div></li>';
      });
      return h + '</ol></div>';
    }
    var q = quiz.round[quiz.i], picked = quiz.picked, shown = picked != null;
    h = '<div class="gm-quiz"><header class="gm-quiz__head"><span class="kicker">Question ' + (quiz.i + 1) + ' of ' + n + '</span>' + dots
      + '<span class="kicker gm-quiz__src">' + (q.kind === 'written' ? 'How this kind of organization works' : esc(org.company) + ' at ' + esc(sizeName(world.sizeIdx).toLowerCase()) + ' size') + '</span></header>'
      + '<h3 class="gm-quiz__q">' + esc(q.q) + '</h3><div class="gm-opts" role="group" aria-label="Answers">';
    q.options.forEach(function (o, k) {
      var cls = !shown ? '' : k === q.answer ? ' is-right' : k === picked ? ' is-wrong' : ' is-off';
      h += '<button type="button" class="gm-opt' + cls + '" data-gm="answer" data-i="' + k + '"' + (shown ? ' disabled' : '') + '><span class="gm-opt__key">' + 'ABCDEF'.charAt(k) + '</span><span class="gm-opt__txt">' + esc(o) + '</span>'
        + (shown && k === q.answer ? '<span class="gm-opt__mark">' + icon('check', 16) + '</span>' : shown && k === picked ? '<span class="gm-opt__mark">' + icon('close', 16) + '</span>' : '') + '</button>';
    });
    h += '</div>';
    if (shown) {
      var good = picked === q.answer;
      h += '<div class="gm-why ' + (good ? 'is-right' : 'is-wrong') + '" role="status"><span class="kicker">' + (good ? (quiz.first ? 'Correct / +' + XP.quiz + ' XP' : 'Correct / already counted') : 'Not quite') + '</span><p>' + esc(q.why) + '</p></div>'
        + '<div class="gm-quiz__foot"><button type="button" class="btn btn--primary" data-gm="next">' + (quiz.i + 1 < n ? 'Next question' : 'See the result') + icon('arrowRight') + '</button></div>';
    } else h += '<p class="gm-quiz__hint kicker">Pick one answer<span class="gm-quiz__keys">, or press 1 to ' + q.options.length + '</span></p>';
    return h + '</div>';
  }

  function orgsHTML() {
    var all = root.ORGSIM_DATA || {}, ids = (OS.ORG_ORDER || []).filter(function (id) { return !!all[id]; });
    if (org && ids.indexOf(orgId) < 0) ids.unshift(orgId);
    if (!ids.length) return emptyHTML('building', 'No organizations loaded', 'Datasets appear here as they are added.');
    var started = 0, cards = '';
    ids.forEach(function (id) {
      var d = id === orgId ? org : all[id], p = G.progress(id), cells = CATS.map(function (c) { return [c.short, p[c.id]]; }).concat([['Quests', p.quests]]);
      if (p.found) started++;
      cards += '<article class="gm-org' + (id === orgId ? ' is-here' : '') + (p.found ? '' : ' is-new') + '">'
        + (id === orgId ? '<span class="gm-org__here">You are here</span>' : '')
        + '<div class="gm-org__top"><div class="gm-org__id"><span class="kicker">' + esc(d.label || id) + '</span><h3 class="gm-org__name">' + esc(d.company || '') + '</h3><p class="gm-org__sector">' + esc(d.sector || '') + '</p></div>'
        + '<div class="gm-org__pct display num" aria-label="' + p.percent + ' percent explored">' + p.percent + '<i class="gm-unit">%</i></div></div>'
        + meterHTML(p.found, p.total)
        + '<dl class="gm-org__cats">' + cells.map(function (c) { return '<div><dt class="kicker">' + c[0] + '</dt><dd class="num">' + c[1].found + '<i>/' + c[1].total + '</i></dd></div>'; }).join('') + '</dl></article>';
    });
    return '<div class="gm-orgs"><header class="gm-orgs__head"><div class="gm-orgs__n"><span class="kicker">Organization types</span><div class="gm-big display num">' + started + '<small>of ' + ids.length + ' started</small></div></div>'
      + '<p>Each organization type keeps its own collection, quests and quiz. Your XP and rank carry across all of them, so every new type you explore moves you up the same ladder.</p></header>'
      + '<div class="gm-orgs__grid">' + cards + '</div></div>';
  }

  function subLine() { return org ? org.company + ' / ' + org.label + ' / ' + sizeName(world.sizeIdx) : 'No organization loaded'; }
  function onGuideClick(e) {
    if (!guide) return;
    var t = e.target.closest('[data-tab]');
    if (t) { guide.show(t.getAttribute('data-tab')); return; }
    if (e.target.closest('[data-dept],[data-ref],[data-workflow],[data-person]')) { var ov = guide.ov; setTimeout(function () { ov.close(); }, 0); return; }   /* the shared link handler does the rest */
    var b = e.target.closest('[data-gm]'); if (!b) return;
    var act = b.getAttribute('data-gm');
    if (act === 'start') { G.setActiveQuest(b.getAttribute('data-quest')); if (guide) guide.ov.close(); }
    else if (act === 'hint') { var a = active(); guide.ov.close(); if (a && a.step) OS.hintStep(a.step); }
    else if (act === 'answer') quizAnswer(+b.getAttribute('data-i'));
    else if (act === 'next') quizNext();
    else if (act === 'again') { quiz = null; guide.refresh(); guide.pane.scrollTop = 0; focusIn('[data-gm="answer"]'); }
    else if (act === 'tab') guide.show(b.getAttribute('data-to'));
  }
  function onGuideKey(e) {
    if (!guide || e.altKey || e.ctrlKey || e.metaKey) return;
    var tab = e.target.closest && e.target.closest('[role="tab"]');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var i = TABS.map(function (t) { return t.id; }).indexOf(guide.tab), n = TABS.length;
      guide.show(TABS[(i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n].id);
      var cur2 = guide.tabs.querySelector('[aria-selected="true"]'); if (cur2) cur2.focus();
      e.preventDefault(); return;
    }
    if (guide.tab === 'quiz' && quiz && !quiz.done && quiz.picked == null) {
      var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(String(e.key).toLowerCase());
      if (k >= 0 && k < quiz.round[quiz.i].options.length) { e.preventDefault(); quizAnswer(k); }
    }
  }
  G.openGuide = function (tab, opts) {
    if (!D || !OS.ui || !OS.ui.overlay) return null;
    if (opts && opts.seed != null) quizSeed = +opts.seed;
    tab = TABS.some(function (t) { return t.id === tab; }) ? tab : lastTab;
    if (guide) { guide.show(tab); return guide.ov; }
    var el = OS.ui.el('div', { class: 'gm-guide' });
    el.innerHTML = '<div class="gm-guide__rank"></div><div class="tabs" role="tablist" aria-label="Guide sections"></div><div class="gm-guide__pane scroll" role="tabpanel" tabindex="-1"></div>';
    var ov = OS.ui.overlay({ id: 'gm-guide', title: 'Guide', sub: subLine(), body: el, onClose: function () { guide = null; } });
    var panes = { quests: questsHTML, collection: collectionHTML, quiz: quizHTML, orgs: orgsHTML };
    guide = {
      ov: ov, el: el, rank: el.children[0], tabs: el.children[1], pane: el.children[2], tab: null,
      refresh: function () {
        ov.setSub(subLine());
        guide.rank.innerHTML = rankBarHTML();
        swap(guide.tabs, tabsHTML(guide.tab));
        /* on a narrow screen the tab strip scrolls: keep the open tab in sight */
        var on = guide.tabs.querySelector('[aria-selected="true"]'), strip = guide.tabs;
        if (on && on.offsetLeft < strip.scrollLeft + 8) strip.scrollLeft = on.offsetLeft - 8;
        else if (on && on.offsetLeft + on.offsetWidth > strip.scrollLeft + strip.clientWidth - 8) strip.scrollLeft = on.offsetLeft + on.offsetWidth - strip.clientWidth + 8;
        guide.pane.setAttribute('data-pane', guide.tab);
        swap(guide.pane, panes[guide.tab]());
      },
      show: function (t) {
        if (!panes[t]) return;
        var moved = guide.tab !== t;
        guide.tab = lastTab = t;
        guide.refresh();
        if (moved) guide.pane.scrollTop = 0;
      }
    };
    el.addEventListener('click', onGuideClick);
    ov.panel.addEventListener('keydown', onGuideKey);   /* on the dialog, so the keys also work while the close button has the focus */
    guide.show(tab);
    return ov;
  };

  /* ---------- start ---------- */
  load();
  try { var p = OS.store.get(UI_KEY, null); if (isObj(p) && typeof p.collapsed === 'boolean') prefs.collapsed = p.collapsed; } catch (e) { /* optional */ }
  if (D && root.addEventListener) {
    var wasNarrow = (root.innerWidth || 1024) < 640;
    root.addEventListener('resize', function () { var n = (root.innerWidth || 1024) < 640; if (n !== wasNarrow) { wasNarrow = n; if (prefs.collapsed == null) renderTrackers(); } });
  }
  if (OS.bus && OS.bus.on) OS.bus.on('hud:fold', function () { foldOpen = false; renderTrackers(); });
  if (OS.world) onWorld({ world: OS.world });
})(typeof window !== 'undefined' ? window : globalThis);
