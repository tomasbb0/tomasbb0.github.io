/* Cutaway, map your own company (beta): the drafting sheet on which a visitor describes a company, one question at a time.
   This file is the frame: window, steps, saving, keys, files and links, and the pages Company, Building, You and Your team.
   js/own/work.js has the pages Workflows and Hand-offs, js/own/send.js Invitations, Send it back and Results,
   js/own/enter.js the way into the building.
     OS.MapCo.open()  close()  isOpen()  entry(where): the button for the start map
   Everything a visitor types goes into the page through esc() or as a value, never as markup. Nothing is sent anywhere. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {}), D = root.document;
  var KEY = 'mapco', TAB = 'cutaway:mapco.open';
  var S = (M.S = { open: false, c: null, step: 'start', who: null, flow: null, person: null, el: {}, drawn: null, kept: true, undo: null, link: null });
  var T = (M.ui = {});                        // builders shared by the pages
  M.pages = {};
  M.STEPS = [{ id: 'company', name: 'Company' }, { id: 'building', name: 'Building' }, { id: 'you', name: 'You' }, { id: 'team', name: 'Your team' }, { id: 'flows', name: 'Workflows' }, { id: 'handoffs', name: 'Hand-offs' }, { id: 'invite', name: 'Invitations' }, { id: 'results', name: 'Results' }];
  M.STEPS_PART = [{ id: 'you', name: 'You' }, { id: 'team', name: 'Your team' }, { id: 'flows', name: 'Workflows' }, { id: 'handoffs', name: 'Hand-offs' }, { id: 'send', name: 'Send it back' }];

  /* ---------- builders: they return markup, every text escaped ---------- */
  function esc(s) { return OS.esc(String(s == null ? '' : s)); }
  function ico(n, z) { return OS.ui && OS.ui.icon ? OS.ui.icon(n, z || 16) : ''; }
  function attrs(o) { return Object.keys(o).map(function (k) { return o[k] == null || o[k] === false ? '' : ' ' + k + (o[k] === true ? '' : '="' + esc(o[k]) + '"'); }).join(''); }
  T.esc = esc; T.ico = ico;
  T.btn = function (act, text, o) {
    o = o || {};
    return '<button type="button" class="btn ' + (o.cls || '') + '"' + attrs({ 'data-mc': act, 'data-k': o.k, 'data-v': o.v, title: o.title, 'aria-label': o.label, disabled: o.off, 'aria-pressed': o.on == null ? null : o.on ? 'true' : 'false' }) + '>' + (o.icon ? ico(o.icon, o.size || 16) : '') + (text ? '<span>' + esc(text) + '</span>' : '') + '</button>';
  };
  T.field = function (path, label, value, o) {
    o = o || {};
    var a = attrs({ 'data-f': path, placeholder: o.ph, maxlength: o.max || (o.area ? 400 : 80), inputmode: o.num ? 'numeric' : null, type: o.area ? null : o.type || 'text', autocomplete: 'off', spellcheck: o.area ? 'true' : 'false', rows: o.area ? o.area : null, list: o.list, 'aria-label': label ? null : o.label, 'data-first': o.first });
    return '<label class="mc-f' + (o.cls ? ' ' + o.cls : '') + '">' + (label ? '<span class="mc-f__l">' + esc(label) + (o.opt ? ' <i>optional</i>' : '') + '</span>' : '') + (o.area ? '<textarea class="field"' + a + '>' + esc(value) + '</textarea>' : '<input class="field"' + a + ' value="' + esc(value == null ? '' : value) + '">') + (o.help ? '<span class="mc-f__h">' + esc(o.help) + '</span>' : '') + '</label>';
  };
  T.select = function (path, label, value, list, o) {
    o = o || {};
    return '<label class="mc-f' + (o.cls ? ' ' + o.cls : '') + '">' + (label ? '<span class="mc-f__l">' + esc(label) + '</span>' : '') + '<select class="field"' + attrs({ 'data-f': path, 'aria-label': label ? null : o.label }) + '>' + list.map(function (x) {
      return x.group ? '<optgroup label="' + esc(x.group) + '">' + x.list.map(opt).join('') + '</optgroup>' : opt(x);
    }).join('') + '</select></label>';
    function opt(x) { return '<option value="' + esc(x.id) + '"' + (String(x.id) === String(value == null ? '' : value) ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }
  };
  T.head = function (title, lead) { return '<h2 class="mc-h" tabindex="-1">' + esc(title) + '</h2>' + (lead ? '<p class="mc-lead">' + esc(lead) + '</p>' : ''); };
  T.note = function (text, kind) { return '<p class="mc-note' + (kind ? ' mc-note--' + kind : '') + '">' + ico(kind === 'warn' ? 'info' : kind === 'lock' ? 'lock' : 'info', 15) + '<span>' + esc(text) + '</span></p>'; };
  T.dot = function (p) { return '<i class="lvdot lv-' + esc(p.level) + '"></i>'; };
  T.hours = function (h) { if (!(h > 0)) return '0\u00a0h'; if (h < 1) return Math.max(1, Math.round(h * 60)) + '\u00a0min'; return (h < 10 ? Math.round(h * 10) / 10 : Math.round(h)) + '\u00a0h'; };      // number and unit never on two lines
  T.min = function (m) { return m >= 90 ? Math.round(m / 6) / 10 + '\u00a0h' : (m > 0 && m < 1 ? '1' : Math.round(m)) + '\u00a0min'; };
  function first(c, k) { return M.first(M.nameOf(c, k)); }
  T.first = first;

  /* ---------- keeping: everything stays in this browser, in one box ---------- */
  function sid(c) { return c.kind === 'part' ? c.id + '.' + c.meKey : c.id; }        // an invited person's part never replaces the owner's map
  function box() { var b = OS.store.get(KEY, null); return b && typeof b === 'object' && b.maps && typeof b.maps === 'object' ? b : { v: 1, cur: null, maps: {}, at: {} }; }
  M.kept = function () {
    var b = box();
    return Object.keys(b.maps).map(function (k) { var c = b.maps[k]; return c && typeof c === 'object' ? { sid: k, name: String(c.name || 'Company without a name'), part: c.kind === 'part', sample: c.sample === true, people: Object.keys(c.people || {}).length, at: +c.at || 0, cur: b.cur === k } : null; }).filter(Boolean).sort(function (a, b2) { return b2.at - a.at; });
  };
  function save() {
    clearTimeout(S.timer); S.timer = 0;
    if (!S.c || !S.dirty || S.c.looking) return;
    var b = box(), k = sid(S.c), ok = true;
    b.cur = k; b.maps[k] = S.c; b.at = b.at || {}; b.at[k] = { step: S.step, who: S.who, flow: S.flow };
    var all = Object.keys(b.maps); if (all.length > 12) all.sort(function (x, y) { return (+b.maps[x].at || 0) - (+b.maps[y].at || 0); }).slice(0, all.length - 12).forEach(function (x) { if (x !== k) { delete b.maps[x]; delete b.at[x]; } });
    try { ok = OS.store.set(KEY, b) !== false; if (ok) { var back = OS.store.get(KEY, null); ok = !!(back && back.maps && back.maps[k]); } } catch (e) { ok = false; }
    S.dirty = !ok; S.kept = ok; state();
  }
  M.save = save;
  function touch(again) {                      // something was answered: keep it, draw it
    S.dirty = true; if (!S.timer) S.timer = setTimeout(save, 400);
    if (again) render(); else { clearTimeout(S.later); S.later = setTimeout(function () { var e = S.step === 'building' && S.el.main.querySelector('.mc-sum'); if (e) e.outerHTML = sumLine(S.c); rail(); side(); foot(); }, 90); }
  }
  T.touch = touch;
  M.forget = function (k) { var b = box(); delete b.maps[k]; if (b.at) delete b.at[k]; if (b.cur === k) b.cur = null; OS.store.set(KEY, b); if (S.c && sid(S.c) === k) { S.c = null; S.dirty = false; } };
  M.recall = function (k) {                    // a kept map, cleaned like anything that comes from outside
    var b = box(), raw = b.maps[k || b.cur]; if (!raw) return null;
    var c = M.clean(raw).company, at = b.at && b.at[k || b.cur] || {};
    return { c: c, step: at.step, who: c.people[at.who] ? at.who : null, flow: c.flows[at.flow] ? at.flow : null };
  };
  function use(c, step, o) {                   // from now on this map is on the sheet
    if (S.look) { S.c = S.look.c; S.step = S.look.step; S.look = null; }
    save(); o = o || {};
    S.c = c; S.who = o.who || null; S.flow = o.flow || null; S.person = null; S.drawn = null; S.undo = null; S.merged = null; S.dirty = true;
    go(step || steps()[0].id, true); save();
  }
  M.use = use;
  function steps() { return S.c && S.c.kind === 'part' ? M.STEPS_PART : M.STEPS; }
  M.stepsOf = steps;
  M.who = function () { return S.who && S.c.people[S.who] ? S.who : S.c.meKey; };

  /* ---------- the window ---------- */
  M.isOpen = function () { return S.open; };
  M.open = function (o) {
    if (!D || !OS.ui) return;
    o = o || {};
    if (!S.open) {
      S.before = D.activeElement; S.open = true;
      var r = (S.root = OS.ui.el('div', { class: 'mc', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Map your own company', tabindex: '-1' }));
      r.innerHTML = '<header class="mc-top"><span class="mc-top__name">' + ico('building', 18) + '<b>Map your own company</b><span class="chip chip--accent">Beta</span></span><span class="mc-top__state" data-el="state" role="status"></span><span class="mc-top__tools" data-el="tools"></span></header>'
        + '<nav class="mc-rail" data-el="rail" aria-label="Steps"></nav><main class="mc-main scroll" data-el="main"></main><aside class="mc-side scroll" data-el="side" aria-label="Drawing"></aside><footer class="mc-foot" data-el="foot"></footer><input type="file" accept=".json,application/json,text/plain" data-el="file" hidden>';
      D.body.appendChild(r); D.body.classList.add('is-mapping'); if (OS.Glide) { r.hidden = true; OS.Glide.open(r, { fade: true }); }
      Array.prototype.forEach.call(r.querySelectorAll('[data-el]'), function (n) { S.el[n.getAttribute('data-el')] = n; });
      r.addEventListener('click', onFold); r.addEventListener('click', onClick); r.addEventListener('input', onInput); r.addEventListener('change', onChange);
      S.el.file.addEventListener('change', function () { var f = S.el.file.files[0]; S.el.file.value = ''; if (f) readFile(f); });
      r.addEventListener('dragover', function (e) { e.preventDefault(); }); r.addEventListener('drop', function (e) { e.preventDefault(); var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) readFile(f); });
      try { root.sessionStorage.setItem(TAB, '1'); } catch (e) { /* a private window */ }
    }
    if (o.step === 'start' || !S.c) { S.step = 'start'; if (!S.c) S.c = null; render(true); } else go(o.step || S.step, true);
    OS.bus.emit('mapco:opened', {});
  };
  function leave(r) { if (!OS.Glide) { r.remove(); return; } r.inert = true; OS.Glide.shut(r, { fade: true, done: function () { r.remove(); } }); }
  M.close = function () {
    if (!S.open) return;
    save(); if (S.look) { S.c = S.look.c; S.step = S.look.step; S.look = null; } S.open = false; leave(S.root); S.root = null; S.el = {}; D.body.classList.remove('is-mapping');
    try { root.sessionStorage.removeItem(TAB); } catch (e) { /* a private window */ }
    if (S.before && D.contains(S.before)) try { S.before.focus({ preventScroll: true }); } catch (e) { /* gone */ }
    OS.bus.emit('mapco:closed', {});
  };
  function go(step, top) {
    if (step !== 'start' && !M.pages[step]) step = steps()[0].id;
    if (step !== S.step) { S.person = null; S.merged = null; if (step !== 'flows') S.flow = null; }
    S.step = step; S.dirty = !!S.c; if (S.open) render(top !== false);
    if (S.c && !S.timer) S.timer = setTimeout(save, 400);
  }
  M.go = go;

  /* What folds on a page glides (OS.Glide). A summary opens and shuts its own box; a row with aria-expanded is written anew with
     the whole page, so what is new in it grows out of the row, and what is gone shrinks into it as a copy. */
  function onFold(e) {
    var s = e.target.closest && e.target.closest('summary'), d = s && s.parentNode, on; if (!d || !OS.Glide) return;
    e.preventDefault(); on = d.mcOn = !(d.mcOn == null ? d.open : d.mcOn);
    OS.Glide.change(d, function () { d.open = on; }, { undo: on ? null : function () { d.open = true; } });
  }
  function rows(m, fn) { Array.prototype.forEach.call(m.querySelectorAll('li [data-k][aria-expanded]'), function (b) { var li = b.closest('li'); fn(b.getAttribute('data-mc') + ' ' + b.getAttribute('data-k'), b.getAttribute('aria-expanded') === 'true', li, li.lastElementChild); }); }
  function unfolded(m) { var o = {}; rows(m, function (k, on, li, last) { if (on) o[k] = last; }); return o; }
  function glideRows(m, was) {
    rows(m, function (k, on, li, last) {
      if (on && !was[k]) { last.hidden = true; OS.Glide.open(last); }
      else if (!on && was[k]) { li.appendChild(was[k]); OS.Glide.leave(was[k]); was[k].remove(); }
    });
  }

  function render(top) {
    if (!S.open) return;
    var open = top === true || !OS.Glide ? null : unfolded(S.el.main);
    var m = S.el.main, was = m.scrollTop, a = D.activeElement, f = a && m.contains(a) ? a.getAttribute('data-f') : null, page = M.pages[S.step];
    S.root.setAttribute('data-step', S.step); S.root.setAttribute('data-kind', S.c ? S.c.kind : 'none');
    m.innerHTML = '<div class="mc-page">' + page.html(S.c) + '</div>'; if (open) glideRows(m, open);
    m.scrollTop = top === true ? 0 : was; if (top === true) S.root.scrollTop = 0;
    rail(); side(); foot(); state();
    var next = S.focus ? m.querySelector(S.focus) : top === true ? (root.innerWidth > 900 && m.querySelector('[data-first]')) || m.querySelector('.mc-h') : f ? m.querySelector('[data-f="' + f + '"]') : null;
    S.focus = null; if (next) try { next.focus({ preventScroll: top === true }); } catch (e) { /* ignore */ }
  }
  T.render = render;

  /* how far a step is: '' nothing yet, 'part', 'done', and a short word for the rail */
  function stepState(id) {
    var c = S.c, me = c.people[M.who()], n = M.count(c), mine, h, gaps;
    if (id === 'company') return [c.name && c.sector ? 'done' : c.name || c.sector ? 'part' : '', c.name];
    if (id === 'building') return [c.size && Object.keys(c.teams).length ? 'done' : c.size || c.floors > 1 ? 'part' : '', c.size ? OS.plural(n.total, 'person', 'people') + ', ' + OS.plural(c.floors, 'floor') : ''];
    if (id === 'you') return [!me ? '' : me.title && me.about && (me.day.length || me.pain) ? 'done' : 'part', me ? me.title || me.name : ''];
    if (id === 'team') { mine = me ? M.reports(c, me.key).length : 0; return [mine ? 'done' : n.named > 1 ? 'part' : '', n.named > 1 ? OS.plural(n.named, 'person', 'people') + ' with a name' : '']; }
    if (id === 'flows') { mine = me ? M.flowsOf(c, me.key) : []; gaps = mine.some(function (f) { return M.assess(f, c).sure !== 'good'; }); return [!mine.length ? '' : gaps ? 'part' : 'done', Object.keys(c.flows).length ? OS.plural(Object.keys(c.flows).length, 'workflow') : '']; }
    if (id === 'handoffs') { h = M.handoffs(c); gaps = h.filter(function (x) { return x.state === 'one' || x.state === 'no' || x.state === 'open'; }).length + told(c).length; return [!h.length && !told(c).length ? '' : gaps ? 'part' : 'done', gaps ? gaps + ' to settle' : h.length ? OS.plural(h.length, 'hand-off') : '']; }
    if (id === 'invite') { h = M.progress(c); return [h.named < 2 ? '' : h.done >= h.named ? 'done' : h.asked || h.done > 1 ? 'part' : '', h.asked ? h.asked + ' asked' : '']; }
    if (id === 'results') { h = M.totals(c); return [h.n ? 'done' : '', h.hoursBack > 0 ? T.hours(h.hoursBack) + ' a week' : '']; }
    return ['', ''];
  }
  function told(c) { return (c.told || []).filter(function (h) { return !c.confirms[h.key]; }); }
  T.told = told;
  /* only what changed is replaced: a button that is being clicked must not disappear under the pointer */
  function put1(e, html) { if (e.mcHtml !== html) { e.mcHtml = html; e.innerHTML = html; } }
  function rail() {
    var c = S.c, e = S.el.rail; if (!e) return;
    if (!c || S.step === 'start') { put1(e, ''); return; }
    var L = steps(), at = 0; L.forEach(function (s, i) { if (s.id === S.step) at = i; });
    put1(e, '<p class="mc-rail__now"><b>Step ' + (at + 1) + ' of ' + L.length + '</b> ' + esc(L[at].name) + '</p><ol>' + L.map(function (s, i) {
      var st = stepState(s.id);
      return '<li class="' + (st[0] ? 'is-' + st[0] : '') + '"><button type="button" data-mc="go" data-k="' + s.id + '"' + (i === at ? ' aria-current="step"' : '') + '><i class="mc-rail__no">' + (st[0] === 'done' ? ico('check', 14) : i + 1) + '</i><span><b>' + esc(s.id === 'you' && S.who && S.who !== c.meKey ? first(c, S.who) : s.name) + '</b>' + (st[1] ? '<em>' + esc(st[1]) + '</em>' : '') + '</span></button></li>';
    }).join('') + '</ol>');
  }
  function side() {
    var e = S.el.side, c = S.c, page = M.pages[S.step]; if (!e) return;
    var own = page.side && page.side(c); if (own) { put1(e, own); return; }
    var L = steps(), at = 0; L.forEach(function (s, i) { if (s.id === S.step) at = i; });
    put1(e, '<div class="mc-draw">' + M.draw(c, { me: M.who(), lines: S.step === 'flows' ? 'mine' : S.step === 'handoffs' || S.step === 'results' ? 'all' : '', sheet: 'Sheet ' + (at + 1) + ' of ' + L.length, known: S.drawn }) + '</div>'
      + '<p class="mc-key"><span><i class="mc-key__a"></i>job described</span><span><i class="mc-key__b"></i>name only</span><span><i class="mc-key__c"></i>open seat</span></p>' + (c.kind === 'map' ? open(c) : '') + (S.look ? '' : '<p class="mc-narrow">' + T.btn('file-save', 'Save as file', { cls: 'btn--sm', icon: 'arrowDown', size: 14 }) + T.btn('start', 'All maps', { cls: 'btn--sm', icon: 'menu', size: 14 }) + '</p>'));
    S.drawn = {}; Object.keys(c.people).forEach(function (k) { S.drawn[k] = 1; });
  }
  function open(c) {
    var list = M.missing(c); if (!list.length) return '';
    return '<details class="mc-open"' + (S.gaps ? ' open' : '') + '><summary data-mc="gaps">' + OS.plural(list.length, 'answer is', 'answers are') + ' still open</summary><ul>' + list.slice(0, 12).map(function (x) { return '<li><button type="button" data-mc="gap" data-k="' + esc(x.key || '') + '" data-v="' + x.step + '">' + esc(x.text) + '</button></li>'; }).join('') + (list.length > 12 ? '<li class="muted">and ' + (list.length - 12) + ' more</li>' : '') + '</ul></details>';
  }
  function state() {
    var e = S.el.state; if (!e) return;
    S.root.classList.toggle('is-unsaved', !!S.c && !S.kept && S.step !== 'start' && !S.look);
    put1(e, !S.c || S.step === 'start' || S.look ? '' : S.kept ? ico('lock', 13) + '<span>Saved in this browser only</span>' : ico('info', 13) + '<span class="is-warn">This browser does not keep it. Save it as a file.</span>');
    put1(S.el.tools, (S.look ? T.btn('look-end', 'Back to your map', { cls: 'btn--primary btn--sm', icon: 'chevLeft', size: 14 }) : '') + (S.c && S.step !== 'start' && !S.look ? T.btn('file-save', 'Save as file', { cls: 'btn--sm mc-wide', icon: 'arrowDown', size: 14 }) + T.btn('start', 'All maps', { cls: 'btn--sm mc-wide', icon: 'menu', size: 14 }) : '')
      + (S.c && S.c.kind === 'map' && Object.keys(S.c.people).length && S.step !== 'start' ? '<button type="button" class="btn btn--primary btn--sm" data-mc="enter" aria-label="Enter your company" title="Open what you have so far in the 3D building">' + ico('building', 14) + '<span>Enter<span class="mc-wide"> your company</span></span></button>' : '')
      + T.btn('close', '', { cls: 'btn--ghost btn--icon btn--sm', icon: 'close', size: 17, label: 'Close. Everything you typed is kept', title: 'Close (Esc)' }));
  }
  function foot() {
    var e = S.el.foot, c = S.c; if (!e) return;
    if (!c || S.step === 'start') { put1(e, ''); e.hidden = true; return; }
    e.hidden = false;
    var L = steps(), at = 0; L.forEach(function (s, i) { if (s.id === S.step) at = i; });
    var undo = S.undo ? '<span class="mc-undo" role="status">' + esc(S.undo.text) + ' ' + T.btn('undo', 'Undo', { cls: 'btn--sm' }) + '</span>' : '';
    if (S.step === 'flows' && S.flow) { put1(e, T.btn('flow-done', 'All workflows', { icon: 'chevLeft' }) + undo + '<span class="mc-sp"></span>' + T.btn('flow-done', 'Done', { cls: 'btn--primary', icon: 'check' })); return; }
    put1(e, (at > 0 ? T.btn('go', 'Back', { k: L[at - 1].id, icon: 'chevLeft' }) : T.btn('start', 'Back', { icon: 'chevLeft' })) + undo + '<span class="mc-sp"></span>' + (at < L.length - 1 ? T.btn('go', 'Next: ' + L[at + 1].name, { k: L[at + 1].id, cls: 'btn--primary mc-next' }) : c.kind === 'map' ? T.btn('enter', 'Enter your company', { cls: 'btn--primary', icon: 'building' }) : ''));
  }

  /* ---------- changing something, with a way back ---------- */
  function removing(text, fn) { var was = JSON.stringify(S.c); if (fn() === false) return; S.undo = { json: was, text: text }; clearTimeout(S.undoT); S.undoT = setTimeout(function () { S.undo = null; foot(); }, 12000); touch(true); }
  T.removing = removing;
  function ask(o) {                            // a small window of the simulator's own kind, on top of the sheet
    var b = OS.ui.el('div', { class: 'mc-ask', html: o.html }), api = OS.ui.overlay({ id: 'mapco', title: o.title, sub: o.sub || '', body: b, onClose: o.onClose });
    api.panel.classList.add('mc-askp');
    b.addEventListener('click', function (e) { var t = e.target.closest('[data-mc]'); if (t) o.act(t.getAttribute('data-mc'), b, api, t); });
    return api;
  }
  T.ask = ask;
  T.say = function (title, kicker) { OS.ui.toast({ title: title, kicker: kicker || 'Your map', ms: 5200 }); };
  T.copy = function (text, done) {
    function byHand() {
      var a = D.createElement('textarea'), ok = false; a.value = text; a.style.cssText = 'position:fixed;left:-999px;top:0'; D.body.appendChild(a); a.select();
      try { ok = D.execCommand('copy'); } catch (e) { ok = false; } a.remove();
      if (ok) done(true); else ask({ title: 'Copy it yourself', html: '<p class="mc-lead">This browser does not let the page copy. Select the text and copy it.</p><textarea class="field" rows="6" readonly>' + esc(text) + '</textarea>', act: function () {} });
    }
    if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(text).then(function () { done(true); }, byHand); else byHand();
  };
  T.download = function (name, text) {
    var u = root.URL.createObjectURL(new root.Blob([text], { type: 'application/json' })), a = D.createElement('a');
    a.href = u; a.download = name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { root.URL.revokeObjectURL(u); }, 4000);
  };

  /* ---------- files and links ---------- */
  function readFile(f) {
    if (f.size > M.LIMITS.file) { T.say('This file is too big to be a company map.', 'Not opened'); return; }
    var r = new root.FileReader(); r.onload = function () { M.take(String(r.result)); }; r.onerror = function () { T.say('The file could not be read.', 'Not opened'); }; r.readAsText(f);
  }
  function counts(c) { return OS.plural(Object.keys(c.people).length, 'person', 'people') + ' and ' + OS.plural(Object.keys(c.flows).length, 'workflow'); }
  function takeMap(x) {                        // a whole map. One that is here already is never replaced without asking
    var c = x.company, k = sid(c), raw = S.c && !S.look && sid(S.c) === k ? S.c : box().maps[k], here = raw ? M.clean(JSON.parse(JSON.stringify(raw))).company : null;
    function core(m) { return JSON.stringify([m.name, m.sector, m.about, m.size, m.floors, m.teams, m.people, m.outside, m.flows, m.confirms, m.aiKey]); }
    function open1() { use(c, 'company'); T.say(x.notes && x.notes.length ? x.notes[0] : counts(c) + ' are here.', 'Map opened'); }
    if (!here || core(here) === core(c)) { open1(); return true; }
    ask({ title: 'This map is already here', html: '<p class="mc-lead">In this browser: ' + counts(here) + ', last changed on ' + day(here.at) + '.<br>In the file: ' + counts(c) + ', last changed on ' + day(c.at) + '.</p><p class="mc-lead">Put together, everything from both stays, and of two versions of the same thing the newer one counts.</p><p class="mc-ask__foot">' + T.btn('both', 'Put both together', { cls: 'btn--primary' }) + T.btn('file', 'Use the file instead') + T.btn('here', 'Keep what is here', { cls: 'btn--ghost' }) + '</p>',
      act: function (a, el, api) {
        if (a !== 'both' && a !== 'file' && a !== 'here') return;
        api.close(); if (a === 'file') { S.c = null; S.dirty = false; open1(); return; }
        use(here, 'company'); if (a === 'both') { var r = M.merge(here, M.part(c)); touch(true); save(); T.say(r.added + ' new, ' + r.changed + ' updated.', 'Put together'); }
      } });
    return true;
  }
  /* text from a file, or a link that was pasted or opened. Says plainly what happened */
  M.take = function (text) {
    var hash = /#(join|part)=\S+/.exec(text), x = hash ? M.readLink(hash[0]) : M.readFile(text);
    if (!x.ok) { T.say(x.why, 'Not opened'); return false; }
    if (!S.open) M.open({ step: 'start' });
    if (x.type === 'map') return takeMap(x);
    if (x.type === 'invite') {
      var c = x.company, old = box().maps[sid(c)];
      if (old) {                               // opened a second time: what was typed stays, what others have said since then is added
        var o = M.clean(old).company; (c.told || []).forEach(function (h) { if (!(o.told || []).some(function (q) { return q.key === h.key; })) (o.told = o.told || []).push(h); }); c = o;
      }
      use(c, old ? 'you' : 'start'); S.step = old ? 'you' : 'start'; render(true); return true;
    }
    /* an answer goes into the map it belongs to. Somebody who was invited and has asked the own team adds it to the own part */
    var part = x.part, mine = S.c && !S.c.looking && S.c.id === part.id && (S.c.kind === 'map' || part.by !== S.c.meKey) ? S.c : null;
    if (!mine) {
      var maps = box().maps, k = maps[part.id] && maps[part.id].kind !== 'part' ? part.id : Object.keys(maps).filter(function (q) { var m = maps[q]; return m && m.kind === 'part' && m.id === part.id && m.meKey !== part.by; })[0];
      if (k) { use(M.clean(maps[k]).company, maps[k].kind === 'part' ? 'send' : 'invite'); mine = S.c; }
    }
    if (!mine) { T.say('This answer belongs to a map that is not in this browser. Open it where you started the map.', 'Not added'); return false; }
    var page = mine.kind === 'part' ? 'send' : 'invite';
    var r = M.merge(mine, part); go(page, true); S.merged = r; touch(true); save();
    return true;
  };
  function askOpen() {
    ask({ title: 'Open a file or a link', html: '<p class="mc-lead">A map you saved, an invitation, or an answer somebody sent back.</p>' + T.btn('pick', 'Choose a file', { icon: 'doc' }) + T.field('', 'Or paste the link here', '', { ph: 'https://...', max: 400000 }) + '<p class="mc-ask__foot">' + T.btn('ok', 'Open the link', { cls: 'btn--primary' }) + '</p>',
      act: function (a, b, api) { if (a === 'pick') { api.close(); S.el.file.click(); } if (a === 'ok') { var v = b.querySelector('input').value.trim(); if (!v) return; api.close(); M.take(v); } } });
  }

  /* ---------- what the visitor does ---------- */
  var ACT = (M.act = {
    close: function () { M.close(); }, start: function () { save(); S.step = 'start'; render(true); }, go: function (k) { if (S.c && S.c.kind === 'part' && S.step === 'start') S.dirty = true; go(k, true); },
    'new': function () { var c = M.create({}); use(c, 'company'); },
    sample: function () { use(M.sample(), 'results'); },
    kept: function (k) { var r = M.recall(k); if (r) use(r.c, r.step && r.step !== 'start' && M.pages[r.step] ? r.step : null, r); },
    forget: function (k) {
      var x = M.kept().filter(function (q) { return q.sid === k; })[0]; if (!x) return;
      ask({ title: 'Delete this map?', html: '<p class="mc-lead">"' + esc(x.name) + '" with ' + OS.plural(x.people, 'person', 'people') + ' is deleted from this browser. It cannot be brought back, unless you saved it as a file.</p><p class="mc-ask__foot">' + T.btn('no', 'Keep it') + T.btn('yes', 'Delete', { cls: 'btn--primary' }) + '</p>', act: function (a, b, api) { api.close(); if (a === 'yes') { M.forget(k); render(true); } } });
    },
    'file-open': askOpen,
    'file-save': function () { save(); T.download(M.fileName(S.c), M.exportFile(S.c)); T.say('It is in your downloads. Open it again on any computer with "Open a file".', 'Saved as a file'); },
    gaps: function () { S.gaps = !S.gaps; }, browse: function () { S.browse = !S.browse; render(true); },
    gap: function (k, v) { var c = S.c; if (v === 'you' && c.people[k]) S.who = k === c.meKey ? null : k; if (v === 'flows') { if (c.flows[k]) { S.who = c.flows[k].owner === c.meKey ? null : c.flows[k].owner; S.flow = k; S.step = 'flows'; } else if (c.people[k]) { S.who = k === c.meKey ? null : k; S.flow = null; } } go(v, true); if (v === 'team' && c.people[k]) { S.person = k; render(); } },
    undo: function () { if (!S.undo) return; var c = M.clean(JSON.parse(S.undo.json)).company; S.undo = null; S.c = c; if (S.flow && !c.flows[S.flow]) S.flow = null; touch(true); },
    size: function (k) { M.set(S.c, { size: +k }); touch(true); },
    floors: function (k) { var c = S.c, n = c.floors + (+k); if (n < 1 || n > M.LIMITS.floors) return; M.set(c, { floors: n }); M.vals(c.teams).forEach(function (t) { if (t.floor > n - 1) M.setTeam(c, t.key, { floor: n - 1 }); }); touch(true); },
    'team-add': function (k) { var t = M.addTeam(S.c, { name: '', kind: 'office', floor: +k }); S.c.teams[t.key].name = ''; S.focus = '[data-f="t:' + t.key + ':name"]'; touch(true); },
    'team-move': function (k, v) { var t = S.c.teams[k]; if (!t) return; M.setTeam(S.c, k, { floor: Math.max(0, Math.min(S.c.floors - 1, t.floor + (+v))) }); S.focus = '[data-mc="team-move"][data-k="' + k + '"][data-v="' + v + '"]:not([disabled]), [data-mc="team-move"][data-k="' + k + '"]:not([disabled])'; touch(true); },
    'team-del': function (k) { var t = S.c.teams[k]; if (t) removing('Team "' + (t.name || 'without a name') + '" removed.', function () { return M.removeTeam(S.c, k); }); },
    usual: function () { M.usual(S.c); touch(true); },
    me: function () { S.who = null; S.flow = null; render(true); },
    person: function (k) { if (S.step !== 'team') { if (!S.c.people[k]) return; S.step = 'team'; } S.person = S.person === k ? null : k; render(); },
    team: function (k) { if (S.step === 'building') { S.focus = '[data-f="t:' + k + ':name"]'; render(); } },
    'person-fill': function (k) { S.who = k === S.c.meKey ? null : k; go('you', true); },
    'person-add': function () { addPerson(); },
    'person-under': function (k) { S.under = k; S.person = null; S.focus = '[data-f="n:name"]'; render(); },
    'person-del': function (k) { var n = M.nameOf(S.c, k); removing(n + ' removed.', function () { if (k === S.c.meKey) return false; S.person = null; if (S.who === k) S.who = null; return M.removePerson(S.c, k); }); },
    paste: function () { askPaste(); },
    more: function () { S.all = !S.all; render(); },
    enter: function () { save(); if (M.enter) M.enter(); }
  });
  function onClick(e) {
    var t = e.target.closest && e.target.closest('[data-mc]'); if (!t || !S.root.contains(t) || t.disabled) return;
    var a = t.getAttribute('data-mc'); if (ACT[a]) ACT[a](t.getAttribute('data-k'), t.getAttribute('data-v'), t);
  }

  /* a field: c:name, p:<person>:title, t:<team>:size, n:name (the new person), w: and row fields are in work.js */
  var SET = (M.set1 = {
    c: function (c, a, v) { var o = {}; o[a[1]] = v; M.set(c, o); },
    t: function (c, a, v) { var o = {}; o[a[2]] = v; if (c.teams[a[1]]) M.setTeam(c, a[1], o); },
    p: function (c, a, v) {
      var p = c.people[a[1]], o = {}, k = a[2]; if (!p) return;
      if (k === 'title') { o.title = v; if (p.level === M.guessLevel(p.title)) o.level = M.guessLevel(v); if (p.hands === M.guessHands(p.title)) o.hands = M.guessHands(v); }
      else if (k === 'tools') o.tools = v.split(/[,;\n]+/); else if (k.slice(0, 3) === 'day') { var d = [0, 1, 2].map(function (i) { return p.day[i] || ''; }), el = S.el.main.querySelectorAll('[data-f^="p:' + p.key + ':day"]'); Array.prototype.forEach.call(el, function (x, i) { d[i] = x.value; }); o.day = d.concat(p.day.slice(3)); }
      else if (k === 'hands') o.hands = v === 'yes'; else if (k === 'team' || k === 'boss') o[k] = v || null; else o[k] = v;
      if (k === 'boss' && !v) o.boss = c.topKey === p.key ? null : c.topKey;
      M.setPerson(c, p.key, o); if (k === 'title') ['level', 'hands'].forEach(function (f) { var e = S.el.main.querySelector('[data-f="p:' + p.key + ':' + f + '"]'); var q = c.people[p.key]; if (e) e.value = f === 'level' ? q.level : q.hands ? 'yes' : 'no'; });      // what the title suggests is seen at once
      if (p.key === (c.meKey) && c.kind === 'map' && (k === 'about' || k === 'pain') && v) M.setPerson(c, p.key, { status: 'done' });
    },
    me: function (c, a, v) {                   // the first person of the map is made by typing a name
      if (!v.trim()) return; var o = { name: '', title: '' }; o[a[1]] = v; if (a[1] === 'title') o.name = '';
      var p = M.addPerson(c, o); M.set(c, { meKey: p.key }); var t = M.teamList(c).filter(function (x) { return x.kind === 'exec'; })[0]; if (t) M.setPerson(c, p.key, { team: t.key });
      var el = D.activeElement; if (el && el.getAttribute('data-f') === 'me:' + a[1]) Array.prototype.forEach.call(S.el.main.querySelectorAll('[data-f^="me:"]'), function (x) { x.setAttribute('data-f', 'p:' + p.key + ':' + x.getAttribute('data-f').slice(3)); });
    },
    n: function () {}, x: function () {}
  });
  function put(t) { var a = (t.getAttribute('data-f') || '').split(':'); if (a[0] && SET[a[0]]) { SET[a[0]](S.c, a, t.value, t); return a; } return null; }
  function onInput(e) { var t = e.target; if (!S.c || t.tagName === 'SELECT' || !t.getAttribute('data-f')) return; var a = put(t); if (a && a[0] !== 'n' && a[0] !== 'x') touch(); }
  function onChange(e) {
    var t = e.target; if (!S.c || t.tagName !== 'SELECT') return;
    var a = put(t); if (!a || a[0] === 'n') return; touch(a[0] !== 'x');
  }

  if (D && root.addEventListener) root.addEventListener('keydown', function (e) {
    if (!S.open || (OS.ui.overlayOpen && OS.ui.overlayOpen())) return;
    var t = e.target, tag = t && t.tagName, k = e.key;
    e.stopImmediatePropagation();              // the simulator underneath must not hear what is typed here
    if (k === 'Escape') { e.preventDefault(); if (S.step === 'flows' && S.flow) M.act['flow-done'](); else if (S.person) { S.person = null; render(); } else M.close(); return; }
    if (k === 'Tab') {
      var f = Array.prototype.filter.call(S.root.querySelectorAll('button, input, select, textarea, a[href], summary'), function (x) { return !x.disabled && x.offsetParent !== null; }), a = D.activeElement;
      if (!f.length) return; if (!S.root.contains(a)) { e.preventDefault(); f[0].focus(); } else if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (k !== 'Enter' || (tag !== 'INPUT' && tag !== 'TEXTAREA')) return;
    if (e.metaKey || e.ctrlKey) { e.preventDefault(); var n = S.el.foot.querySelector('.btn--primary'); if (n) n.click(); return; }
    if (tag === 'TEXTAREA') return;
    e.preventDefault();
    var path = t.getAttribute('data-f') || '';
    if (path.slice(0, 2) === 'n:') { addPerson(); return; }
    if (M.onEnterKey && M.onEnterKey(t, path)) return;
    var all = Array.prototype.slice.call(S.el.main.querySelectorAll('input, textarea, select')), i = all.indexOf(t); if (all[i + 1]) all[i + 1].focus(); else { var b = S.el.foot.querySelector('.btn--primary'); if (b) b.focus(); }
  }, true);

  /* ---------- pages: the first screen ---------- */
  M.pages.start = { html: function (c) {
    if (c && c.kind === 'part' && !S.browse) return welcomePart(c);
    var kept = M.kept(), h = '<p class="kicker">Beta</p>' + '<h2 class="mc-h mc-h--big" tabindex="-1">Map your own company</h2><p class="mc-lead mc-lead--big">Say who works there and what they do. Cutaway draws the building while you type. Then you walk through it and shadow anyone in it.</p>';
    h += '<p class="mc-cta">' + T.btn('new', kept.length ? 'Start a new map' : 'Start', { cls: 'btn--primary mc-big' }) + T.btn('sample', 'Try the sample company', { cls: 'mc-big' }) + T.btn('file-open', 'Open a file or a link', { cls: 'btn--ghost mc-big' }) + '</p>';
    if (kept.length) h += '<h3 class="mc-h3">Kept in this browser</h3><ul class="mc-kept">' + kept.map(function (x) { return '<li><button type="button" class="mc-kept__go" data-mc="kept" data-k="' + esc(x.sid) + '"><b>' + esc(x.name) + '</b><span>' + (x.sample ? 'Sample, ' : x.part ? 'Your part, ' : '') + OS.plural(x.people, 'person', 'people') + (x.at ? ', ' + day(x.at) : '') + '</span></button>' + T.btn('forget', '', { k: x.sid, cls: 'btn--ghost btn--icon btn--sm', icon: 'close', size: 14, label: 'Delete ' + x.name, title: 'Delete it from this browser' }) + '</li>'; }).join('') + '</ul>';
    h += T.note('It stays in this browser. It leaves only in the links and files you send yourself.', 'lock');
    h += '<div class="mc-two"><section><h3 class="mc-h3">What it does today</h3><ul class="mc-list"><li>You start with your own job, your team and your workflows.</li><li>You send each person a link. They fill in their part and send it back.</li><li>Every workflow gets an estimate of what AI could take over, with the rule behind it.</li></ul></section>'
      + '<section><h3 class="mc-h3">What this beta does not do</h3><ul class="mc-list mc-list--no"><li>It does not send e-mails. You copy the invitation or send it from your own mail program.</li><li>There are no accounts, and two people cannot edit one map at the same time.</li><li>No AI reads your answers. The estimates come from fixed rules that you can see and change.</li><li>People in the building do not have the voices or faces of your team.</li></ul></section></div>';
    return h;
  }, side: function (c) {
    var s = c && c.kind === 'part' ? c : M.sample();
    return '<div class="mc-draw">' + M.draw(s, { me: s.meKey, lines: 'all', sheet: s.sample ? 'Sample' : 'Section' }) + '</div><p class="mc-key"><span>' + (s.sample ? 'The sample company: 14 made-up people on three floors, with everything filled in.' : 'What is on the map so far.') + '</span></p>';
  } };
  function day(t) { var d = new Date(t); return d.getDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getMonth()]; }
  T.day = day;
  function welcomePart(c) {
    var by = c.from && c.from.name || 'Somebody', me = c.people[c.meKey];
    return '<p class="kicker">Invitation, beta</p><h2 class="mc-h mc-h--big" tabindex="-1">Hello ' + esc(M.first(me.name) || 'there') + '</h2><p class="mc-lead mc-lead--big">' + esc(by) + ' is mapping ' + esc(c.name || 'your company') + ' and asks you to fill in your part: what you do, how your workflows go, and who gets what from you.</p>'
      + '<ul class="mc-list"><li>It takes about 15 minutes. You can stop at any time and go on later in this browser.</li><li>At the end you send your part back yourself, as a link or a file.</li><li>' + esc(M.first(by)) + ' sees what you send back. It goes into the map of the company, where others can read it too.</li></ul>'
      + '<p class="mc-cta">' + T.btn('go', 'Start with your job', { k: 'you', cls: 'btn--primary mc-big' }) + (M.kept().length > 1 ? T.btn('browse', 'Other maps in this browser', { cls: 'btn--ghost mc-big' }) : '') + '</p>' + T.note('What you type stays in this browser until you send it back.', 'lock');
  }

  /* ---------- pages: company, building ---------- */
  M.pages.company = { html: function (c) {
    return T.head('What is your company called?') + T.field('c:name', '', c.name, { label: 'Name of the company', ph: 'Name of the company', cls: 'mc-f--big', first: true })
      + T.field('c:sector', 'What kind of company is it?', c.sector, { ph: 'Made-to-measure kitchens' }) + T.field('c:about', 'What would you tell a neighbour about it?', c.about, { area: 2, opt: true, ph: 'We plan, build and fit about 140 kitchens a year.' });
  } };
  var USUAL = [['Management', 'exec', 0.08], ['Sales', 'office', 0.2], ['Operations', 'office', 0.34], ['Finance', 'office', 0.1], ['Customer service', 'callcenter', 0.18], ['IT', 'engineering', 0.1]],
    LARGE = [['Management', 'exec', 0.06], ['Sales', 'office', 0.16], ['Marketing', 'studio', 0.08], ['Operations', 'office', 0.2], ['Projects', 'office', 0.14], ['Finance', 'office', 0.08], ['Customer service', 'callcenter', 0.16], ['IT', 'engineering', 0.12]];
  /* a first guess at the teams, so that the building stands at once: they add up to the size, and the floors are about equally full */
  M.usual = function (c) {
    var n = c.size || 12, f = c.floors, list = n < 9 ? USUAL.slice(0, 2) : n < 25 ? USUAL.slice(0, 4) : n < 150 ? USUAL : LARGE, sum = 0, k = 0, rest = n;
    list.forEach(function (x) { sum += x[2]; });
    var sizes = list.map(function (x) { var q = Math.max(1, Math.floor(n * x[2] / sum)); rest -= q; return q; }), order = sizes.map(function (q, i) { return i; }).sort(function (x, y) { return sizes[y] - sizes[x] || x - y; });
    while (rest > 0) { sizes[order[k++ % order.length]]++; rest--; }
    var fl = f - 1, on = 0;                    // from the top down; the next floor begins when this one is full enough, or when every floor below still needs a team
    list.forEach(function (x, i) { if (i && fl > 0 && (list.length - i <= fl || on + sizes[i] / 2 > n / f)) { fl--; on = 0; } on += sizes[i]; M.addTeam(c, { name: x[0], kind: x[1], size: sizes[i], floor: fl }); });
    var me = c.people[c.meKey], t = M.teamList(c).filter(function (x) { return x.kind === 'exec'; })[0]; if (me && !me.team && t) M.setPerson(c, me.key, { team: t.key });
  };
  function floorName(i) { return i ? 'Floor ' + i : 'Ground floor'; }
  T.floorName = floorName;
  function sumLine(c) {
    var teams = M.teamList(c), n = M.count(c), sum = teams.reduce(function (a, t) { return a + M.teamCount(c, t.key).size; }, 0), h = ''; if (!teams.length) return '<div class="mc-sum" hidden></div>';
    if (c.size) h = '<p>' + (sum === n.total && sum === c.size ? 'The teams add up to ' + sum + ' people.' : sum > c.size ? 'The teams add up to ' + sum + ', more than the ' + c.size + ' you gave. The larger number counts.' : 'The teams add up to ' + sum + ' of ' + c.size + ' people. The other ' + (c.size - sum) + ' get open seats.') + '</p>';
    return '<div class="mc-sum' + (c.size && sum > c.size ? ' is-warn' : '') + '">' + h + M.floorNotes(c).map(function (x) { return '<p class="mc-sum__n">' + esc(x) + '</p>'; }).join('') + '</div>';
  }
  M.pages.building = { html: function (c) {
    var teams = M.teamList(c), h = T.head('How big is it?');
    h += '<div class="mc-row mc-size">' + T.field('c:size', 'People who work there', c.size || '', { num: true, max: 4, ph: '14', cls: 'mc-f--num', first: true }) + '<div class="mc-f"><span class="mc-f__l">Floors</span><span class="mc-step">' + T.btn('floors', '', { k: -1, icon: 'minus', cls: 'btn--icon', label: 'One floor less', off: c.floors < 2 }) + '<b class="num">' + c.floors + '</b>' + T.btn('floors', '', { k: 1, icon: 'plus', cls: 'btn--icon', label: 'One floor more', off: c.floors >= M.LIMITS.floors }) + '</span></div>'
      + '<div class="mc-quick" role="group" aria-label="Usual sizes">' + [6, 14, 40, 120, 300].map(function (x) { return T.btn('size', String(x), { k: x, cls: 'btn--sm', on: c.size === x }); }).join('') + '</div></div>';
    h += '<h3 class="mc-h2">Who works on which floor?</h3>' + (teams.length ? '' : '<p class="mc-lead">Add your teams, or let the sheet put in the usual ones and change them. ' + T.btn('usual', 'Put in usual teams', { cls: 'btn--sm', icon: 'stack', size: 14 }) + '</p>');
    for (var i = c.floors - 1; i >= 0; i--) {
      h += '<section class="mc-floor"><h4><b>' + (i || 'G') + '</b><span>' + floorName(i) + '</span></h4><div>' + teams.filter(function (t) { return Math.min(t.floor, c.floors - 1) === i; }).map(function (t) {
        var k = 't:' + t.key + ':';
        return '<div class="mc-teamrow">' + T.field(k + 'name', '', t.name, { label: 'Name of the team', ph: 'Name of the team', max: 60 }) + T.select(k + 'kind', '', t.kind, M.PLACES, { label: 'What the place looks like' }) + T.field(k + 'size', '', t.size || '', { label: 'People in the team', ph: 'People', num: true, max: 4, cls: 'mc-f--n' })
          + (c.floors > 1 ? '<span class="mc-teamrow__mv">' + T.btn('team-move', '', { k: t.key, v: 1, icon: 'arrowUp', size: 14, cls: 'btn--ghost btn--icon btn--sm', label: 'One floor up: ' + t.name, title: 'One floor up', off: i >= c.floors - 1 }) + T.btn('team-move', '', { k: t.key, v: -1, icon: 'arrowDown', size: 14, cls: 'btn--ghost btn--icon btn--sm', label: 'One floor down: ' + t.name, title: 'One floor down', off: i < 1 }) + '</span>' : '') + T.btn('team-del', '', { k: t.key, icon: 'close', size: 14, cls: 'btn--ghost btn--icon btn--sm', label: 'Remove the team ' + t.name }) + '</div>';
      }).join('') + T.btn('team-add', 'Add a team', { k: i, icon: 'plus', size: 14, cls: 'btn--sm btn--ghost' }) + '</div></section>';
    }
    h += sumLine(c);
    return h;
  } };

  /* ---------- pages: you (or somebody you fill in for) ---------- */
  function forWhom(c) { return S.who && S.who !== c.meKey && c.people[S.who] ? '<p class="mc-for">' + T.dot(c.people[S.who]) + '<span>You are filling in for <b>' + esc(M.nameOf(c, S.who)) + '</b></span>' + T.btn('me', 'Back to yourself', { cls: 'btn--sm' }) + '</p>' : ''; }
  T.forWhom = forWhom;
  function levels() { return M.LEVELS.map(function (l) { return { id: l, name: OS.level(l).name }; }); }
  function teamsOf(c) { return [{ id: '', name: 'Not decided yet' }].concat(M.teamList(c).map(function (t) { return { id: t.key, name: t.name || 'Team without a name' }; })); }
  function peopleOf(c, not) { return M.tree(c).map(function (x) { return x.p; }).filter(function (p) { return p.key !== not && (!not || !M.isUnder(c, p.key, not)); }).map(function (p) { return { id: p.key, name: (p.name || 'No name yet') + (p.title ? ', ' + p.title : '') }; }); }
  M.pages.you = { html: function (c) {
    var p = c.people[M.who()], other = p && S.who && S.who !== c.meKey, b = p ? 'p:' + p.key + ':' : 'me:', h = forWhom(c), top = p && c.topKey === p.key;
    p = p || { name: '', title: '', about: '', day: [], tools: [], pain: '', level: 'exec', team: null };
    h += T.head(other ? 'Who is ' + (M.first(p.name) || 'it') + '?' : 'Who are you?') + '<div class="mc-row">' + T.field(b + 'name', 'Name', p.name, { ph: 'Name and surname', first: !p.name }) + T.field(b + 'title', 'Job title', p.title, { ph: 'Managing Director', first: !!p.name && !p.title }) + '</div>';
    if (!p.key) return h + '<p class="mc-hint">Type your name and the rest of the questions appear.</p>';
    h += '<div class="mc-row">' + (Object.keys(c.teams).length ? T.select(b + 'team', 'Team', p.team, teamsOf(c)) : '') + T.select(b + 'level', 'Level', p.level, levels()) + (c.kind === 'part' && p.boss ? '' : T.select('x:boss', 'Reports to', top ? '' : p.boss, [{ id: '', name: other ? 'Nobody, runs the company' : 'Nobody, I run it' }].concat(peopleOf(c, p.key), other ? [] : [{ id: '+', name: 'Somebody who is not here yet...' }]))) + '</div>';
    h += T.field(b + 'about', other ? 'What do they do, in their own words?' : 'What do you do? As you would tell somebody on their first day', p.about, { area: 2, ph: 'I look after the customers from the first visit to the signed drawing.' });
    h += '<h3 class="mc-h2">' + (other ? 'What would you see, sitting next to them for a day?' : 'What would I see, sitting next to you for a day?') + '</h3>' + T.field(b + 'tools', other ? 'What is open on their screen, or in their hands?' : 'What is open on your screen, or in your hands?', p.tools.join(', '), { ph: 'Excel, Outlook, the bookkeeping program', max: 400, help: 'Separate them with commas.' })
      + '<div class="mc-day"><span class="mc-f__l">The day, in three lines</span>' + ['In the morning I ...', 'Around midday ...', 'Before I go home ...'].map(function (x, i) { return T.field(b + 'day' + i, '', p.day[i] || '', { label: 'The day, line ' + (i + 1), ph: x, max: 220 }); }).join('') + '</div>'
      + T.field(b + 'pain', other ? 'What slows them down most?' : 'What slows you down most?', p.pain, { area: 2, ph: 'Typing numbers from paper into the bookkeeping, one invoice after the other.', max: 300 }) + '<div class="mc-row">' + T.select(b + 'hands', 'How is most of the work done?', p.hands ? 'yes' : 'no', [{ id: 'no', name: 'At a screen or with people' }, { id: 'yes', name: 'With the hands' }]) + T.select(b + 'voice', other ? 'Their voice in the building' : 'Your voice in the building', p.voice || '', [{ id: '', name: 'Picked from the first name' }, { id: 'f', name: 'A higher voice' }, { id: 'm', name: 'A lower voice' }]) + '</div>';
    return h;
  } };
  SET.x = function (c, a, v, t) {
    if (a[1] !== 'boss') return; var k = M.who();
    if (v === '+') { t.value = ''; askBoss(k); return; }
    if (!v) { if (c.topKey !== k) { var old = c.topKey; M.set(c, { topKey: k }); if (old && c.people[old] && !c.people[old].boss) M.setPerson(c, old, { boss: k }); } }
    else { if (c.topKey === k) { var up = v; while (c.people[up] && c.people[up].boss && c.people[up].boss !== k) up = c.people[up].boss; M.set(c, { topKey: up }); } M.setPerson(c, k, { boss: v }); }
    touch(true);
  };
  function askBoss(k) {
    ask({ title: 'Who do you report to?', html: T.field('', 'Name', '', { ph: 'Name and surname' }) + T.field('', 'Job title', '', { ph: 'Managing Director' }) + '<p class="mc-ask__foot">' + T.btn('ok', 'Add', { cls: 'btn--primary' }) + '</p>', act: function (a, b, api) {
      if (a !== 'ok') return; var f = b.querySelectorAll('input'); if (!f[0].value.trim() && !f[1].value.trim()) return;
      var c = S.c, p = M.addPerson(c, { name: f[0].value, title: f[1].value || 'Managing Director' }); if (c.topKey === k) M.set(c, { topKey: p.key }); M.setPerson(c, k, { boss: p.key }); api.close(); touch(true);
    } });
  }

  /* ---------- pages: the team ---------- */
  function addPerson() {
    var g = function (n) { var x = S.el.main.querySelector('[data-f="n:' + n + '"]'); return x ? x.value.trim() : ''; }, c = S.c, name = g('name'), title = g('title'), boss = g('boss') || M.who();
    if (!name && !title) { S.el.main.querySelector('[data-f="n:name"]').focus(); return; }
    if (Object.keys(c.people).length >= M.LIMITS.people) { T.say('A map holds ' + M.LIMITS.people + ' people at most.'); return; }
    var b = c.people[boss]; M.addPerson(c, { name: name, title: title, email: g('email'), team: g('team') || (b ? b.team : null), boss: boss }); S.under = boss; S.focus = '[data-f="n:name"]'; touch(true);
  }
  function askPaste() {
    ask({ title: 'Paste a list', html: '<p class="mc-lead">One person on each line: name, job title, e-mail. It works with a list copied from a spreadsheet too.</p><textarea class="field" rows="8" placeholder="Rui Esteves, Finance Manager, rui@example.com"></textarea><p class="mc-ask__foot">' + T.btn('ok', 'Add them', { cls: 'btn--primary' }) + '</p>', act: function (a, b, api) {
      if (a !== 'ok') return; var list = M.pasted(b.querySelector('textarea').value), c = S.c, boss = S.under && c.people[S.under] ? S.under : M.who(), room = M.LIMITS.people - Object.keys(c.people).length;
      list.slice(0, room).forEach(function (x) { M.addPerson(c, { name: x.name, title: x.title, email: x.email, boss: boss, team: c.people[boss] ? c.people[boss].team : null }); }); api.close(); touch(true); T.say(OS.plural(Math.min(room, list.length), 'person', 'people') + ' added, reporting to ' + M.nameOf(c, boss) + '.');
    } });
  }
  M.pages.team = { html: function (c) {
    var me = M.who(); if (!me) return T.head('Who reports to you?') + '<p class="mc-lead">First say who you are, then your team can report to you.</p>' + T.btn('go', 'Say who you are', { k: 'you', cls: 'btn--primary' });
    var under = S.under && c.people[S.under] ? S.under : me, tree = M.tree(c), h = forWhom(c) + T.head(under === c.meKey ? 'Who reports to you?' : 'Who reports to ' + first(c, under) + '?', c.kind === 'part' ? 'Names are enough. They will get an invitation of their own.' : 'Names are enough for now. They can fill in the rest themselves.');
    h += '<div class="mc-new"><div class="mc-row">' + T.field('n:name', 'Name', '', { ph: 'Name and surname', first: true }) + T.field('n:title', 'Job title', '', { ph: 'Finance Manager' }) + T.field('n:email', 'E-mail', '', { ph: 'For the invitation', type: 'email', max: 120, opt: true }) + '</div><div class="mc-row">' + T.select('n:boss', 'Reports to', under, peopleOf(c)) + (Object.keys(c.teams).length ? T.select('n:team', 'Team', c.people[under].team, teamsOf(c)) : '') + '<div class="mc-new__go">' + T.btn('person-add', 'Add', { cls: 'btn--primary', icon: 'plus' }) + T.btn('paste', 'Paste a list') + '</div></div></div>';
    var max = S.all ? 1e9 : 40; h += '<h3 class="mc-h2">On the map so far</h3><ul class="mc-tree">' + tree.slice(0, max).map(function (x) {
      var p = x.p, on = S.person === p.key, st = p.key === c.meKey ? 'You' : p.status === 'done' ? 'Described' : p.status === 'asked' ? 'Asked' : M.isOpen(c, p) ? 'Name only' : 'Filled in by you';
      return '<li style="--d:' + Math.min(x.depth, 7) + '"><button type="button" class="mc-tree__p" data-mc="person" data-k="' + p.key + '" aria-expanded="' + on + '">' + T.dot(p) + '<b>' + esc(p.name || 'No name yet') + '</b><span>' + esc(p.title || 'No job title yet') + '</span><em>' + st + '</em></button>' + (on ? editor(c, p) : '') + '</li>';
    }).join('') + '</ul>' + (tree.length > 40 ? T.btn('more', S.all ? 'Show fewer' : 'Show all ' + tree.length, { cls: 'btn--sm' }) : '');
    return h;
  } };
  function editor(c, p) {
    var b = 'p:' + p.key + ':';
    return '<div class="mc-edit"><div class="mc-row">' + T.field(b + 'name', 'Name', p.name) + T.field(b + 'title', 'Job title', p.title) + T.field(b + 'email', 'E-mail', p.email, { type: 'email', max: 120, opt: true }) + '</div><div class="mc-row">' + (p.key === c.topKey ? '' : T.select(b + 'boss', 'Reports to', p.boss, peopleOf(c, p.key))) + (Object.keys(c.teams).length ? T.select(b + 'team', 'Team', p.team, teamsOf(c)) : '') + T.select(b + 'level', 'Level', p.level, levels()) + '</div><p class="mc-edit__do">'
      + T.btn('person-fill', p.key === c.meKey ? 'Go to your page' : 'Fill in for ' + (M.first(p.name) || 'them'), { k: p.key, cls: 'btn--sm', icon: 'doc', size: 14 }) + T.btn('person-under', 'Add somebody below', { k: p.key, cls: 'btn--sm', icon: 'plus', size: 14 }) + (p.key === c.meKey ? '' : T.btn('person-del', 'Remove', { k: p.key, cls: 'btn--sm btn--ghost' })) + '</p></div>';
  }

  /* ---------- the way in, and what waits in the address ---------- */
  M.entry = function (where) { return '<button type="button" class="btn mc-entry mc-entry--' + where + '" data-mapco="open" title="Describe your own company and walk through it">' + ico('building') + '<span>Map your <span class="mc-entry__own">own </span>company</span><i class="chip chip--accent">Beta</i></button>'; };
  if (!D || !root.addEventListener) return;
  D.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-mapco]'); if (!t) return; e.preventDefault(); e.stopPropagation(); if (!S.c) { var r = M.recall(); if (r && !r.c.sample) { S.c = r.c; S.who = r.who; } } var v = t.getAttribute('data-mapco'); M.open({ step: v === 'open' ? 'start' : v === 'edit' ? (S.step === 'start' ? 'building' : S.step) : v }); }, true);
  function address() {
    var h = String(root.location.hash || ''); if (!/^#(join|part)=/.test(h)) return;
    S.link = h; try { root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (e) { /* a frame without history */ }      // answers do not stay in the address bar
  }
  address();                                   // before the simulator reads its own options from the address
  function arrive() {
    if (S.link) { var h = S.link; S.link = null; M.open({ step: 'start' }); M.take(h); return; }
    var was = null; try { was = root.sessionStorage.getItem(TAB); } catch (e) { /* a private window */ }
    if (was) { var r = M.recall(); if (r) { S.c = r.c; S.who = r.who; S.flow = r.flow; S.step = r.step && M.pages[r.step] ? r.step : 'start'; } M.open(r ? { step: S.step } : { step: 'start' }); if (r && r.flow && S.step === 'flows') { S.flow = r.flow; render(true); } }
  }
  D.addEventListener('DOMContentLoaded', function () { setTimeout(arrive, 0); });
  root.addEventListener('hashchange', function () { address(); if (S.link) arrive(); });
  root.addEventListener('pagehide', save); D.addEventListener('visibilitychange', function () { if (D.hidden) save(); });
})(typeof window !== 'undefined' ? window : globalThis);
