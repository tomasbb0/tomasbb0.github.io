/* Cutaway, map your own company (beta): from the sheet into the building and back.
   In the building everything is the simulator's own (floors, people, workflows, org chart, shadowing). This file only adds a small
   bar with the way back, sends "Ranking" to the results of this company, and keeps seats without a name from being shadowed. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {}), D = root.document, S = M.S, T = M.ui, dock = null;

  M.inside = function () { return !!(OS.world && OS.world.org && OS.world.org.exact); };
  M.enter = function () {
    var c = S.c; if (!c || c.kind !== 'map') return;
    var org = M.register(c), again = M.inside();
    M.close();
    if (again && OS.state) OS.state.orgId = null;          // the same company with new answers has to be built again
    OS.enterOrg(M.ID, org.sizeIdx);
  };
  /* the size of this company is what was entered, so the way back sits where the size switch is for the examples */
  function bar() {
    var on = M.inside(); if (!D.body) return;
    D.body.classList.toggle('is-mine', on);
    if (!on) { if (dock) { dock.remove(); dock = null; } return; }
    if (!dock) { dock = D.createElement('div'); dock.className = 'mc-dock'; dock.setAttribute('role', 'group'); dock.setAttribute('aria-label', 'Your own company'); }
    var c = S.c || (M.recall() || {}).c, open = c && c.kind === 'map' ? M.vals(c.people).filter(function (p) { return M.isOpen(c, p); }).length : 0;
    dock.innerHTML = '<button type="button" class="btn btn--ghost btn--sm" data-mapco="edit" title="' + T.esc(open ? 'Back to the map. ' + OS.plural(open, 'person has', 'people have') + ' not described the job yet' : 'Back to the map') + '">' + T.ico('plan', 14) + '<span>Edit the map</span></button><button type="button" class="btn btn--ghost btn--sm" data-mapco="results" title="Which workflows AI could help with first">' + T.ico('gauge', 14) + '<span>Results</span></button>';
    place();
  }
  /* on a phone the header is full: there the bar takes the place of the guided quests, which a company of one's own does not have */
  function place() {
    if (!dock) return;
    var hud = D.querySelector('.hud'), slim = !!hud && hud.getAttribute('data-size') === 'narrow', host = D.querySelector(slim ? '.hud-dock' : '.hud-top__size');
    if (host && dock.parentNode !== host) { host.appendChild(dock); dock.classList.toggle('panel', slim); }
  }
  if (!D || !D.addEventListener || !OS.bus) return;
  OS.bus.on('world:built', bar); OS.bus.on('hud:insets', place);
  D.addEventListener('DOMContentLoaded', function () {
    var shadow = OS.shadow, A = OS.Atlas, rank = A && A.openRanking;
    if (shadow) OS.shadow = function (id) {
      var p = OS.world && OS.world.people[id];
      if (p && p.seat) { OS.ui.toast({ kicker: 'Open seat', title: 'Nobody has a name for this seat yet. Add the person on the map.' }); return; }
      return shadow.apply(this, arguments);
    };
    var light = OS.highlightPerson;      // nothing to light up means here: not described yet
    if (light) OS.highlightPerson = function (id) {
      var w = OS.world, p = w && w.org.exact && w.people[id];
      if (p && !w.flows.some(function (f) { return f.fromId === p.id || f.toId === p.id; })) {
        OS.ui.toast(p.seat ? { kicker: 'Open seat', title: 'Nobody has a name for this seat yet. Add the person on the map.' } : { kicker: 'Still open', title: p.first + ' has no hand-offs on the map yet.' }); return false;
      }
      return light.apply(this, arguments);
    };
    /* a workflow without a hand-off so far: its card and the map say that, instead of speaking of a company size */
    var OPEN = 'Nobody has said yet who gives what to whom in this workflow.', W = OS.Workflows, dept = W && W.renderDept;
    function each(root, what, f) { Array.prototype.forEach.call(root.querySelectorAll(what), f); }
    function noted(root) {
      each(root, '.wf-docs__off', function (p) { p.textContent = OPEN; each(p.parentNode, '.wf-docs__sum, .wf-doclist, .wf-mapbtn', function (x) { x.parentNode.removeChild(x); }); });
    }
    if (dept) {
      W.renderDept = function (el) { var r = dept.apply(W, arguments); if (M.inside() && el && el.querySelectorAll) noted(el); return r; };
      OS.bus.on('world:built', function () { setTimeout(function () { if (M.inside()) noted(D); }, 0); });      // an open card is drawn again by itself
    }
    ['showWorkflowOnMap', 'showWorkflowHere'].forEach(function (k) {
      var go = OS[k];
      if (go) OS[k] = function (id) { var e = M.inside() && OS.world.workflows[id]; if (e && !e.flows.length) { OS.ui.toast({ kicker: 'Still open', title: OPEN }); return; } return go.apply(OS, arguments); };
    });
    /* nobody is asked for their pay, so nobody in this company talks about it */
    var Sh = OS.Shadow, script = Sh && Sh.buildScript, not = function (k) { return k !== 'pay'; };
    if (script) Sh.buildScript = function (p, w) {
      var s = script.apply(this, arguments);
      if (s && w && w.org && w.org.exact) { if (s.mains) s.mains = s.mains.filter(not); if (s.loop) s.loop = s.loop.filter(not); }
      return s;
    };
    /* "Shadow someone" (js/ui/ask.js) searches the ten example companies. In a mapped company the org chart does that work:
       everybody is on it, it has a search field, and the card of whoever is chosen has the Shadow button. */
    var Ask = OS.Ask, ask = Ask && Ask.open, find = Ask && Ask.find, chart = OS.OrgChart;
    if (ask && chart && chart.open) Ask.open = function (o) {
      if (!M.inside() || (o && o.orgId) || (A && A.isMapOpen && A.isMapOpen())) return ask.apply(Ask, arguments);
      if (!chart.isOpen()) { chart.open(); OS.ui.toast({ kicker: 'Shadow someone', title: 'Choose a person here, then press Shadow on the card.' }); }
    };
    if (find) Ask.find = function (text, o) {      // on the map of the industries: the ten examples, without the people of the mapped company
      if (o && o.world && o.world.org && o.world.org.exact) o = Object.assign({}, o, { world: null, orgId: o.orgId === o.world.org.id ? null : o.orgId });
      return find.call(Ask, text, o);
    };
    if (rank) A.openRanking = function (o) {
      if (M.inside() && !(A.isMapOpen && A.isMapOpen()) && !(o && o.examples)) { if (!S.c) { var r = M.recall(); if (r) S.c = r.c; } M.open({ step: 'results' }); return null; }
      return rank.apply(A, arguments);
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
