/* Cutaway, map your own company (beta): the pages Workflows (a short interview for each one, with the estimate beside it)
   and Hand-offs (who gives what to whom, and where only one side has said so). Frame and builders: js/own/sheet.js. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {}), D = root.document, S = M.S, T = M.ui, esc = T.esc;

  function people(c, not) { return M.tree(c).map(function (x) { return x.p; }).filter(function (p) { return p.key !== not; }).map(function (p) { return { id: p.key, name: (p.name || 'No name yet') + (p.title ? ', ' + p.title : '') }; }); }
  function others(c, f) {
    var out = M.vals(c.outside).map(function (s) { return { id: s.key, name: s.name }; });
    return [{ id: '', name: 'Choose a person' }, { group: 'Works here', list: people(c, f.owner).concat([{ id: '+p', name: 'Somebody else who works here...' }]) }, { group: 'Outside', list: out.concat([{ id: '+o', name: 'A customer, supplier or somebody else...' }]) }];
  }

  /* ---------- the list ---------- */
  M.pages.flows = { html: function (c) { var f = S.flow && c.flows[S.flow]; if (!f) S.flow = null; return f ? editor(c, f) : list(c); }, side: function (c) { var f = S.flow && c.flows[S.flow]; return f ? estimate(c, f) : null; } };
  function list(c) {
    var k = M.who(), p = c.people[k]; if (!p) return T.head('What do you do again and again?') + '<p class="mc-lead">First say who you are.</p>' + T.btn('go', 'Say who you are', { k: 'you', cls: 'btn--primary' });
    var mine = M.flowsOf(c, k), own = k === c.meKey, h = T.head(own ? 'What do you do again and again?' : 'What does ' + T.first(c, k) + ' do again and again?', 'A workflow has a start, a few steps and a result that somebody gets. Three to six are enough.');
    if (c.kind === 'map' && Object.keys(c.people).length > 1) h += '<div class="mc-row mc-whose">' + T.select('x:who', 'Whose workflows?', k, people(c).map(function (x) { var n = M.flowsOf(c, x.id).length; return { id: x.id, name: x.name + (n ? ' (' + n + ')' : '') }; })) + '</div>';
    if (mine.length) h += '<ul class="mc-flows">' + mine.map(function (f) {
      var a = M.assess(f, c);
      return '<li><button type="button" data-mc="flow" data-k="' + f.key + '"><b>' + esc(f.name || 'No name yet') + '</b><span>' + (a.hoursNow > 0 ? T.hours(a.hoursNow) + ' a week by hand' + (a.sure === 'open' ? '' : ', about ' + T.hours(a.hoursBack) + ' could come back') : a.steps.length ? OS.plural(a.steps.length, 'step') + ', how often is still open' : 'No steps yet') + '</span>' + bar(a) + '</button></li>';
    }).join('') + '</ul>';
    h += '<p class="mc-cta">' + T.btn('flow-new', mine.length ? 'Add another workflow' : 'Add the first workflow', { icon: 'plus', cls: mine.length ? '' : 'btn--primary' }) + '</p>';
    var offer = [], had = {}; mine.forEach(function (f) { had[M.fold(f.name)] = 1; });
    if (p.title) M.similarJobs(p.title, p.team && c.teams[p.team] ? c.teams[p.team].name : '', 3).forEach(function (j) { M.jobFlows(j).slice(0, 2).forEach(function (x) { if (!had[M.fold(x.name)]) { had[M.fold(x.name)] = 1; offer.push({ x: x, job: j }); } }); });
    S.offer = offer;
    if (offer.length) h += '<h3 class="mc-h2">Easier to change than to write?</h3><p class="mc-lead">' + (own ? 'People with a job like yours' : 'People with a similar job') + ' in the example companies do this. Take one and change what is different.</p><ul class="mc-offer">' + offer.map(function (o, i) {
      return '<li><button type="button" data-mc="flow-take" data-k="' + i + '"><b>' + esc(o.x.name) + '</b><span>' + esc(o.job.role.title + ', ' + o.job.org.label) + '</span></button></li>'; }).join('') + '</ul>';
    return h;
  }
  function bar(a) { var w = a.minutes > 0 ? a.after / a.minutes * 100 : 100; return '<i class="mc-bar" aria-hidden="true"><i style="width:' + Math.round(w) + '%"></i></i>'; }
  T.bar = bar;

  /* ---------- one workflow, asked like a story ---------- */
  function stepRow(f, s, i, hands) {
    var auto = M.kindOf(s.text, hands), k = s.kind || '', kinds = [{ id: '', name: s.text ? (auto.word || hands ? M.kind(auto.kind).name : 'What kind of work is it?') : 'Kind of work' }].concat(M.KINDS.map(function (x) { return { id: x.id, name: x.name }; }));
    return '<li class="mc-srow"><i class="mc-srow__n">' + (i + 1) + '</i>' + T.field('s:text', '', s.text, { label: 'Step ' + (i + 1), ph: i ? 'And then?' : 'First I ...', max: 200, cls: 'mc-srow__t' }) + T.field('s:tool', '', s.tool, { label: 'Tool for step ' + (i + 1), ph: 'With what?', max: 60, cls: 'mc-srow__w' })
      + T.field('s:min', '', s.min == null ? '' : s.min, { label: 'Minutes for step ' + (i + 1), ph: 'min', num: true, max: 5, cls: 'mc-srow__m' }) + T.select('s:kind', '', k, kinds, { label: 'Kind of work in step ' + (i + 1), cls: 'mc-srow__k' }) + T.btn('row-del', '', { cls: 'btn--ghost btn--icon btn--sm', icon: 'close', size: 13, label: 'Remove step ' + (i + 1) }) + '</li>';
  }
  function docRow(c, f, d, side) {
    var get = side === 'from';
    return '<li class="mc-drow" data-k="' + esc(d.key || '') + '">' + T.field('d:doc', '', d.doc, { label: get ? 'What you need' : 'What you hand over', ph: get ? 'Signed drawing' : 'Cutting list', cls: 'mc-drow__d' }) + '<span class="mc-drow__w">' + (get ? 'from' : 'to') + '</span>' + T.select('d:who', '', d[side] || '', others(c, f), { label: get ? 'From whom' : 'To whom', cls: 'mc-drow__p' })
      + T.field('d:what', '', d.what, { label: 'What is in it', ph: 'What is in it?', max: 240, cls: 'mc-drow__x' }) + T.btn('row-del', '', { cls: 'btn--ghost btn--icon btn--sm', icon: 'close', size: 13, label: 'Remove this hand-off' }) + '</li>';
  }
  function rhythm(f) { var a = M.assess(f, S.c); return !a.week ? 'How many times? Then the hours a week appear here.' : !f.minutes && !a.hoursNow ? 'How many minutes? Working time only, without waiting.' : 'That is about ' + T.hours(a.hoursNow) + ' a week.'; }
  function editor(c, f) {
    var p = c.people[f.owner] || {}, hands = !!p.hands, own = f.owner === c.meKey, b = 'w:' + f.key + ':', you = own ? 'you' : T.first(c, f.owner), q = own ? 'do you' : 'does ' + you;
    return '<p class="mc-crumb">' + T.dot({ level: p.level || 'staff' }) + (own ? 'Your workflow' : 'Workflow of ' + esc(M.nameOf(c, f.owner))) + '</p><h2 class="sr-only mc-h" tabindex="-1">' + esc(f.name || 'New workflow') + '</h2>' + T.field(b + 'name', '', f.name, { label: 'Name of the workflow', ph: 'What do you call it?', cls: 'mc-f--big', first: !f.name })
      + '<section class="mc-q"><h3>What starts it?</h3>' + T.field(b + 'trigger', '', f.trigger, { label: 'What starts it?', ph: 'A signed drawing arrives', max: 200 }) + '</section>'
      + '<section class="mc-q"><h3>How often, and how long by hand?</h3><div class="mc-row mc-often">' + T.field(b + 'times', 'Times', f.times || '', { num: true, max: 6, ph: '3', cls: 'mc-f--n' }) + T.select(b + 'per', 'Every', f.per, [{ id: 'day', name: 'working day' }, { id: 'week', name: 'week' }, { id: 'month', name: 'month' }, { id: 'year', name: 'year' }], { cls: 'mc-f--per' }) + T.field(b + 'minutes', 'Minutes each time', f.minutes || '', { num: true, max: 6, ph: '45', cls: 'mc-f--n mc-f--mins' }) + '<p class="mc-hint" data-el2="rhythm">' + rhythm(f) + '</p></div></section>'
      + '<section class="mc-q"><h3>What ' + q + ' do, step by step?</h3><ol class="mc-srows" data-rows="steps">' + f.steps.concat([{ text: '', tool: '', min: null, kind: null }]).slice(0, M.LIMITS.steps).map(function (s, i) { return stepRow(f, s, i, hands); }).join('') + '</ol><p class="mc-hint">Start each step with what is done: check, type, write, call. Enter goes on to the next one.</p></section>'
      + '<section class="mc-q"><h3>What ' + q + ' need for it, and from whom?</h3><ul class="mc-drows" data-rows="gets">' + f.gets.concat(f.gets.length ? [] : [{}]).map(function (d) { return docRow(c, f, d, 'from'); }).join('') + '</ul>' + T.btn('row-add', 'Something else', { k: 'gets', icon: 'plus', size: 14, cls: 'btn--sm btn--ghost' }) + '</section>'
      + '<section class="mc-q"><h3>What ' + q + ' hand over, and to whom?</h3><ul class="mc-drows" data-rows="gives">' + f.gives.concat(f.gives.length ? [] : [{}]).map(function (d) { return docRow(c, f, d, 'to'); }).join('') + '</ul>' + T.btn('row-add', 'Something else', { k: 'gives', icon: 'plus', size: 14, cls: 'btn--sm btn--ghost' }) + '</section>'
      + '<section class="mc-q"><h3>What slows ' + (own ? 'you' : you) + ' down here?</h3>' + T.field(b + 'pain', '', f.pain, { label: 'What slows it down', area: 2, max: 300, ph: 'A hundred lines for one kitchen, and one typing mistake is one wrong board.' }) + '</section><p>' + T.btn('flow-del', 'Delete this workflow', { k: f.key, cls: 'btn--sm btn--ghost' }) + '</p>';
  }

  /* what stands in the rows, read from the page; a row somebody has just added may still be empty */
  function rows(name) { var r = S.el.main.querySelector('[data-rows="' + name + '"]'); return r ? Array.prototype.slice.call(r.children) : []; }
  function val(li, n) { var x = li.querySelector('[data-f="' + n + '"]'); return x ? x.value : ''; }
  function readSteps(c) {
    var f = c.flows[S.flow]; if (!f) return; var hands = !!(c.people[f.owner] || {}).hands;
    M.setFlow(c, f.key, { steps: rows('steps').map(function (li) { var m = val(li, 's:min').replace(',', '.'); return { text: val(li, 's:text'), tool: val(li, 's:tool'), min: m === '' ? null : +m, kind: val(li, 's:kind') || null }; }) });
    rows('steps').forEach(function (li) { var o = li.querySelector('[data-f="s:kind"] option'), t = val(li, 's:text'), g = M.kindOf(t, hands), s = !t ? 'Kind of work' : g.word || hands ? M.kind(g.kind).name : 'What kind of work is it?'; if (o && o.textContent !== s) o.textContent = s; });
  }
  function readDocs(c) {
    var f = c.flows[S.flow]; if (!f) return;
    function get(name, side) { return rows(name).map(function (li) { var k = li.getAttribute('data-k'), who = val(li, 'd:who'), o; if (!k) { k = M.newKey('d'); li.setAttribute('data-k', k); } o = { key: k, doc: val(li, 'd:doc'), what: val(li, 'd:what') }; o[side] = who.charAt(0) === '+' ? '' : who; return o; }); }
    M.setFlow(c, f.key, { gets: get('gets', 'from'), gives: get('gives', 'to') });
  }
  function renumber() { rows('steps').forEach(function (li, i) { li.querySelector('.mc-srow__n').textContent = i + 1; }); }
  function addStep(after) {
    var ol = S.el.main.querySelector('[data-rows="steps"]'), all = rows('steps'), last = all[all.length - 1], next = after ? after.nextElementSibling : null, c = S.c, f = c.flows[S.flow];
    if (next) { next.querySelector('input').focus(); return; }
    if (last && !val(last, 's:text') && last !== after) { last.querySelector('input').focus(); return; }
    if (all.length >= M.LIMITS.steps) return;
    ol.insertAdjacentHTML('beforeend', stepRow(f, { text: '', tool: '', min: null, kind: null }, all.length, !!(c.people[f.owner] || {}).hands)); ol.lastElementChild.querySelector('input').focus();
  }
  M.onEnterKey = function (t, path) { if (path.slice(0, 2) !== 's:') return false; if (path === 's:text' && t.value.trim()) addStep(t.closest('li')); else if (path === 's:text') { var n = S.el.main.querySelector('[data-rows="gets"] input'); if (n) n.focus(); } else addStep(t.closest('li')); return true; };

  var SET = M.set1, ACT = M.act;
  SET.w = function (c, a, v) {
    var f = c.flows[a[1]], o = {}; if (!f) return; o[a[2]] = a[2] === 'times' || a[2] === 'minutes' ? +String(v).replace(',', '.') || 0 : v; M.setFlow(c, f.key, o);
    var r = S.el.main.querySelector('[data-el2="rhythm"]'); if (r) r.textContent = rhythm(c.flows[f.key]);
  };
  SET.s = function (c) { readSteps(c); };
  SET.d = function (c, a, v, t) { if (v === '+p' || v === '+o') { t.value = ''; readDocs(c); somebody(t.closest('li'), v === '+p'); return; } readDocs(c); };
  var x0 = SET.x;
  SET.x = function (c, a, v, t) {
    if (a[1] === 'who') { S.who = v === c.meKey ? null : v; S.flow = null; T.render(true); }
    else if (a[1] === 'state' && c.flows[a[2]]) { M.setFlow(c, a[2], { ai: { state: v, note: c.flows[a[2]].ai.note, hours: c.flows[a[2]].ai.hours } }); T.touch(true); }
    else if (a[1] === 'hours' && c.flows[a[2]]) { M.setFlow(c, a[2], { ai: { state: c.flows[a[2]].ai.state, note: c.flows[a[2]].ai.note, hours: v === '' ? null : +String(v).replace(',', '.') } }); T.touch(); }
    else if (a[1] === 'ai') { M.set(c, { aiKey: v || null }); T.touch(true); }
    else x0(c, a, v, t);
  };
  function somebody(li, here) {               // the other end is not on the map yet
    T.ask({ title: here ? 'Who is it?' : 'Who is it, outside?', html: T.field('', here ? 'Name' : 'Name, or what you call them', '', { ph: here ? 'Name and surname' : 'Board supplier' }) + (here ? T.field('', 'Job title', '', { ph: 'Production Planner' }) : T.select('', 'What are they to you?', 'customer', M.OUT_KINDS)) + '<p class="mc-ask__foot">' + T.btn('ok', 'Add', { cls: 'btn--primary' }) + '</p>', act: function (a, b, api) {
      if (a !== 'ok') return; var c = S.c, n = b.querySelector('input').value.trim(), two = b.querySelectorAll('.field')[1].value, e; if (!n) return;
      if (here) { var me = c.people[c.flows[S.flow].owner]; e = M.addPerson(c, { name: n, title: two, boss: me && me.boss || c.topKey }); } else e = M.vals(c.outside).filter(function (s) { return M.fold(s.name) === M.fold(n); })[0] || M.addOutside(c, { name: n, kind: two });
      api.close(); readDocs(c); var f = c.flows[S.flow], k = li.getAttribute('data-k'), side = li.parentNode.getAttribute('data-rows') === 'gets' ? 'from' : 'to', box = side === 'from' ? 'gets' : 'gives', o = {};
      o[box] = f[box].slice(); var d = o[box].filter(function (x) { return x.key === k; })[0]; if (d) d[side] = e.key; else { d = { key: k, doc: '', what: '' }; d[side] = e.key; o[box].push(d); }
      M.setFlow(c, f.key, o); T.touch(true);
    } });
  }
  ACT.flow = function (k) { if (S.c.flows[k]) { S.flow = k; T.render(true); T.touch(); } };
  ACT['flow-new'] = function () { S.flow = M.addFlow(S.c, { owner: M.who(), name: '', per: 'week' }).key; T.touch(); T.render(true); };
  ACT['flow-take'] = function (i) { var o = S.offer && S.offer[+i]; if (!o) return; S.flow = M.addFlow(S.c, { owner: M.who(), name: o.x.name, trigger: o.x.trigger, minutes: o.x.minutes, steps: o.x.steps, pain: '', per: 'week' }).key; T.touch(); T.render(true); T.say('Taken from ' + o.job.org.label + '. Change what is different with you, and say how often it happens.', 'Example copied'); };
  ACT['flow-done'] = function () { var f = S.c.flows[S.flow], k = S.flow; if (f && !f.name && !f.steps.length && !f.trigger) M.removeFlow(S.c, k); S.flow = null; S.focus = '[data-mc="flow"][data-k="' + k + '"]'; T.touch(); T.render(true); };
  ACT['flow-del'] = function (k) { var f = S.c.flows[k]; if (f) T.removing('"' + (f.name || 'Workflow without a name') + '" deleted.', function () { S.flow = null; return M.removeFlow(S.c, k); }); };
  ACT['row-del'] = function (k, v, t) { var li = t.closest('li'), ul = li.parentNode, st = ul.getAttribute('data-rows') === 'steps'; li.remove(); if (st) { readSteps(S.c); renumber(); if (!ul.children.length) addStep(null); } else readDocs(S.c); T.touch(); };
  ACT['row-add'] = function (k) { var ul = S.el.main.querySelector('[data-rows="' + k + '"]'), f = S.c.flows[S.flow]; if (!ul || ul.children.length >= M.LIMITS.docs) return; ul.insertAdjacentHTML('beforeend', docRow(S.c, f, {}, k === 'gets' ? 'from' : 'to')); ul.lastElementChild.querySelector('input').focus(); };

  /* ---------- the estimate, with the rule for every step in sight ---------- */
  function rule(s) { var k = M.kind(s.kind); return s.share >= 0.05 ? 'AI ' + k.does + '. A person ' + k.stays + '.' : 'Stays with a person. ' + k.why; }
  function estimate(c, f) {
    var a = M.assess(f, c), sug = M.suggest(f, a, c), near = f.steps.length > 1 ? M.closest(f) : null, h = '<div class="mc-est"><p class="kicker">Estimate' + (a.sure === 'rough' ? ', still rough' : '') + '</p>';
    if (!a.steps.length) return h + '<p class="mc-lead">Write down the first step. The estimate appears here and grows with every step.</p>' + rulesTable() + '</div>';
    h += '<div class="mc-est__two"><p><span>By hand</span><b class="num">' + T.min(a.minutes) + '</b></p><p class="is-ai"><span>With AI, about</span><b class="num">' + T.min(a.after) + '</b></p></div>' + bar(a)
      + '<p class="mc-est__sum">' + (a.week > 0 ? '<b>About ' + T.hours(a.hoursBack) + ' a week</b> could come back, ' + a.pct + ' percent of the time.' : a.pct + ' percent of the time could come back.') + '</p>'
      + '<ol class="mc-est__steps">' + a.steps.map(function (s, i) { return '<li' + (i === a.first ? ' class="is-first"' : '') + '><b>' + esc(s.text) + '</b><span class="mc-est__k">' + esc(M.kind(s.kind).name) + '<em>' + Math.round(s.share * 100) + '%</em></span><i class="mc-bar"><i style="width:' + Math.round(100 - s.share * 100) + '%"></i></i><span>' + esc(rule(s)) + '</span></li>'; }).join('') + '</ol>'
      + (sug.start ? '<p class="mc-est__start">' + esc(sug.start) + '</p>' : '') + (a.gaps.length ? '<ul class="mc-list mc-est__gaps">' + a.gaps.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' : '')
      + (near ? '<p class="mc-est__near"><span class="kicker">Closest example</span>' + esc(near.wf.name) + ', ' + esc(near.dept.name) + ', ' + esc(near.org.label) + (near.wf.ai && near.wf.ai.summary ? '. There: ' + esc(near.wf.ai.summary) : '') + '</p>' : '') + rulesTable() + '</div>';
    return h;
  }
  function rulesTable() {
    return '<details class="mc-rules"><summary>How the estimate is made</summary><p>Every step is one kind of work. Each kind has a share that AI can usually take. By hand minutes times that share is what could come back. The shares are rules of thumb: across the example companies they hit the average, but a single workflow can be ten points off or more. If a step has the wrong kind, change it.</p><table><thead><tr><th>Kind of work</th><th>AI can take</th><th>Why</th></tr></thead><tbody>'
      + M.KINDS.map(function (k) { return '<tr><td>' + esc(k.name) + '</td><td class="num">' + Math.round(k.share * 100) + '%</td><td>' + esc(k.why) + '</td></tr>'; }).join('') + '</tbody></table></details>';
  }
  T.estimate = estimate; T.rulesTable = rulesTable;

  /* ---------- hand-offs ---------- */
  function hand(c, h, act) {
    return '<li class="mc-hand"><span class="mc-hand__doc">' + T.ico('doc', 14) + '<b>' + esc(h.doc || 'Something without a name') + '</b>' + (h.what ? '<span>' + esc(h.what) + '</span>' : '') + '</span><span class="mc-hand__who"><em>' + esc(M.has(c, h.from) ? M.nameOf(c, h.from) : 'Nobody yet') + '</em>' + T.ico('arrowRight', 14) + '<em>' + esc(M.has(c, h.to) ? M.nameOf(c, h.to) : 'Nobody yet') + '</em></span>' + (act ? '<span class="mc-hand__do">' + act + '</span>' : '') + '</li>';
  }
  function yesNo(k, on) { return T.btn('yes', 'Yes', { k: k, cls: 'btn--sm', icon: 'check', size: 13, on: on === true }) + T.btn('no', 'No', { k: k, cls: 'btn--sm', icon: 'close', size: 13, on: on === false }); }
  M.pages.handoffs = { html: function (c) {
    var me = c.meKey, all = M.handoffs(c), h = T.head('Who gives what to whom?', c.kind === 'part' ? 'Others have already named you. Say if it is right.' : 'Every hand-off has two ends. Where only one side has told it, something may be getting lost.');
    function group(title, list, act, max) { if (!list.length) return; var L = S.all ? list : list.slice(0, max || 12); h += '<h3 class="mc-h2">' + esc(title) + ' <span class="num">' + list.length + '</span></h3><ul class="mc-hands">' + L.map(function (x) { return hand(c, x, act ? act(x) : ''); }).join('') + '</ul>'; if (L.length < list.length) h += T.btn('more', 'Show all ' + list.length, { cls: 'btn--sm btn--ghost' }); }
    if (c.told && c.told.length) group('Others say this about you', c.told.map(function (t) { return { id: t.key, doc: t.doc, what: t.what, from: t.give ? me : t.other, to: t.give ? t.other : me }; }), function (x) { return yesNo(x.id, c.confirms[x.id] ? c.confirms[x.id].yes : null); }, 60);
    function st(s) { return all.filter(function (x) { return x.state === s; }); }
    group('The two sides do not agree', st('no'), function (x) { return '<span class="muted">' + esc(T.first(c, x.ask)) + ' says no.</span>' + T.btn('yes', 'It is settled', { k: x.id, cls: 'btn--sm' }); });
    var one = st('one'); group('You can answer these', one.filter(function (x) { return x.ask === me; }), function (x) { return yesNo(x.id, null); });
    group('Only one side has told it', one.filter(function (x) { return x.ask !== me; }), function (x) { return '<span class="muted">Ask ' + esc(M.nameOf(c, x.ask)) + '</span>' + (c.kind === 'map' ? T.btn('yes', 'They agree', { k: x.id, cls: 'btn--sm' }) : ''); });
    group('The other end is still open', st('open'), function (x) { return T.btn('flow-go', 'Fill it in', { k: x.flows[0], cls: 'btn--sm' }); });
    group('Both sides say so', st('both')); group('With somebody outside', st('outside'));
    if (!all.length && !(c.told && c.told.length)) h += '<p class="mc-empty">Hand-offs come from the workflows: what you need, and what you hand over. Describe a workflow and they appear here.</p>' + T.btn('go', 'Go to the workflows', { k: 'flows', cls: 'btn--primary' });
    return h;
  } };
  function settle(k, yes) { S.c.confirms[k] = { yes: yes, by: S.c.meKey, at: M.now() }; S.c.at = M.now(); T.touch(true); }
  ACT.yes = function (k) { settle(k, true); }; ACT.no = function (k) { settle(k, false); };
  ACT['flow-go'] = function (k) { var f = S.c.flows[k]; if (!f) return; S.who = f.owner === S.c.meKey ? null : f.owner; S.step = 'flows'; S.flow = k; T.render(true); };
  void D;
})(typeof window !== 'undefined' ? window : globalThis);
