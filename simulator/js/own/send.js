/* Cutaway, map your own company (beta): what travels between people, and what comes out of it.
   Pages Invitations, Send it back (for somebody who was invited) and Results. The page itself never sends anything: a link is
   copied, an e-mail is opened ready in the visitor's own mail program, a file is saved. Frame and builders: js/own/sheet.js. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {}), S = M.S, T = M.ui, ACT = M.act, esc = T.esc;

  /* links lead to this page when it is on the web, otherwise to the public one */
  M.base = function () { var l = root.location || {}; return /^https?:$/.test(l.protocol || '') && !/(^|\.)(claude\.ai|claude\.site|claudeusercontent\.com|anthropic\.com)$/.test(l.hostname || '') ? l.origin + l.pathname : 'https://bytarc.com/simulator/'; };
  M.letter = function (c, key, link) {
    var p = c.people[key], by = c.people[c.meKey] || c.people[c.topKey] || {}, co = c.name || 'our company';
    return { subject: 'Your part of the map of ' + co, body: 'Hello ' + (M.first(p.name) || 'there') + ',\n\n' + (c.kind === 'part' ? 'We are' : 'I am') + ' drawing a map of ' + co + ': who does what, and how our work goes from one person to the next. Please fill in your part. It takes about 15 minutes and you do not need an account.\n\n'
      + (link ? 'Open this link in your browser:\n' + link : 'The attached file holds your invitation. Open ' + M.base() + ' , choose "Map your own company", then "Open a file or a link".') + '\n\nAt the end you get your answers as a link or a file. Please send it back to me. What you type stays in your browser until you send it.\n\n' + (M.first(by.name) || '') };
  };
  function mailto(to, l) { return 'mailto:' + encodeURIComponent(to || '').replace(/%40/g, '@') + '?subject=' + encodeURIComponent(l.subject) + '&body=' + encodeURIComponent(l.body); }
  M.mailto = mailto;
  var MAIL_MAX = 1900;                          // longer addresses are cut by some mail programs
  function asked(c, k) { var p = c.people[k]; if (p && p.status === 'named') M.setPerson(c, k, { status: 'asked' }); }

  /* ---------- the owner's side ---------- */
  function merged() { return S.merged ? '<div class="mc-merged" role="status"><b>' + esc((S.merged.name || 'Somebody') + ' sent an answer' + (S.merged.added + S.merged.changed ? ': ' + S.merged.added + ' new, ' + S.merged.changed + ' updated.' : '. There is nothing new in it.')) + '</b>' + (S.merged.notes && S.merged.notes.length ? '<ul class="mc-list">' + S.merged.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '</div>' : ''; }
  function answerBox() { return '<section class="mc-back"><h3>Got an answer?</h3><div class="mc-row">' + T.field('x:answer', '', '', { label: 'The link you got back', ph: 'Paste the link you got back', max: 400000 }) + T.btn('answer', 'Add it', { cls: 'btn--primary' }) + T.btn('pick', 'Open a file', { icon: 'doc' }) + '</div></section>'; }
  function toAsk(c, wait) {                    // everybody who can be asked, with the ways to do it
    var max = S.all ? 1e9 : 30;
    return '<ul class="mc-inv">' + wait.slice(0, max).map(function (p) {
      var w = M.inviteLink(c, p.key), n = M.first(p.name) || 'them';
      return '<li><div class="mc-inv__who">' + T.dot(p) + '<b>' + esc(p.name || 'No name yet') + '</b><span>' + esc(p.title || 'No job title yet') + '</span><em class="' + (p.status === 'asked' ? 'is-asked' : '') + '">' + (p.status === 'asked' ? (p.at ? 'Asked on ' + T.day(p.at) : 'Asked already') : 'Not asked yet') + '</em></div><div class="mc-inv__do">'
        + (w.long ? '' : T.btn('inv-copy', 'Copy the invitation', { k: p.key, cls: 'btn--sm', icon: 'doc', size: 14 })) + (w.long ? '' : T.btn('inv-mail', 'Write the e-mail', { k: p.key, cls: 'btn--sm', icon: 'send', size: 14, title: p.email ? 'Opens your mail program with a message to ' + p.email : 'Opens your mail program. There is no address for ' + n + ' yet' }))
        + T.btn('inv-file', w.long ? 'Save the invitation as a file' : 'As a file', { k: p.key, cls: 'btn--sm' + (w.long ? '' : ' btn--ghost'), icon: 'arrowDown', size: 14 }) + (c.looking ? '' : T.btn('inv-see', 'See what they get', { k: p.key, cls: 'btn--sm btn--ghost' })) + '</div></li>';
    }).join('') + '</ul>' + (wait.length > 30 ? T.btn('more', S.all ? 'Show fewer' : 'Show all ' + wait.length, { cls: 'btn--sm' }) : '');
  }
  function names(done) { return '<h3 class="mc-h2">Described <span class="num">' + done.length + '</span></h3><p class="mc-names">' + done.slice(0, 60).map(function (p) { return '<span>' + T.dot(p) + esc(p.name || p.title) + '</span>'; }).join('') + '</p>'; }
  var HOLDS = 'A link holds the name, the job and the hand-offs of that person, and the names of the people around them. It holds nothing the others have answered.';
  M.pages.invite = { html: function (c) {
    var list = M.tree(c).map(function (x) { return x.p; }).filter(function (p) { return p.key !== c.meKey; }), wait = list.filter(function (p) { return p.status !== 'done'; }), done = list.filter(function (p) { return p.status === 'done'; }), h = T.head('Ask the others for their part');
    if (!list.length) return h + '<p class="mc-empty">There is nobody else on the map yet.</p>' + T.btn('go', 'Add your team', { k: 'team', cls: 'btn--primary' });
    h += '<p class="mc-lead">Everybody gets a link of their own with what is known about them so far. This page does not send it. You copy it, or open an e-mail that is ready to go. Whoever has a team can ask it in the same way.</p>' + merged() + answerBox();
    if (wait.length) h += '<h3 class="mc-h2">Still to come <span class="num">' + wait.length + '</span></h3>' + toAsk(c, wait);
    if (done.length) h += names(done);
    return h + T.note(HOLDS, 'lock');
  } };
  function inviteUrl(k) { return M.base() + M.inviteLink(S.c, k).hash; }
  ACT['inv-copy'] = function (k) { if (S.c.looking) return look(); var c = S.c, l = M.letter(c, k, inviteUrl(k)), n = M.nameOf(c, k); T.copy(l.body, function () { asked(c, k); T.touch(true); T.say('Nothing was sent. Paste it into a mail or a chat to ' + n + '.', 'Invitation copied'); }); };
  ACT['inv-mail'] = function (k) { if (S.c.looking) return look();
    var c = S.c, p = c.people[k], url = inviteUrl(k), href = mailto(p.email, M.letter(c, k, url));
    function leave(h) { asked(c, k); T.touch(true); root.location.href = h; }
    if (href.length <= MAIL_MAX) { leave(href); T.say('Look at it in your mail program and send it yourself.', 'E-mail prepared'); return; }
    T.copy(url, function () { leave(mailto(p.email, M.letter(c, k, '(paste the link here, it is already copied)'))); T.say('The link is copied. Paste it where the e-mail says so.', 'E-mail prepared'); });
  };
  ACT['inv-file'] = function (k) { if (S.c.looking) return look(); var c = S.c; T.download(M.fileName(c, 'invitation ' + M.nameOf(c, k)), M.exportInvite(M.invite(c, k, 0))); asked(c, k); T.touch(true); T.say('Send the file to ' + M.nameOf(c, k) + ' yourself.', 'Saved in your downloads'); };
  ACT['inv-see'] = function (k) { M.save(); var c = M.fromInvite(JSON.parse(JSON.stringify(M.invite(S.c, k, 0)))); if (!c) return; S.look = { c: S.c, step: S.step }; S.c = c; S.who = null; S.flow = null; S.step = 'start'; S.drawn = null; c.looking = true; T.render(true); T.say('This is what ' + M.nameOf(c, k) + ' sees first. Go back with "Back to your map".', 'A look at the invitation'); };
  ACT['look-end'] = function () { if (!S.look) return; S.c = S.look.c; S.step = S.look.step; S.look = null; S.who = null; S.flow = null; S.drawn = null; T.render(true); };
  ACT.answer = function () { var x = S.el.main.querySelector('[data-f="x:answer"]'), v = x ? x.value.trim() : ''; if (!v) { if (x) x.focus(); return; } if (/#join=/.test(v)) { T.say('This is the invitation itself. The answer is the link that person gets at the end.', 'Not an answer'); return; } M.take(v); };
  ACT.pick = function () { S.el.file.click(); };

  /* ---------- the invited person's side ---------- */
  M.pages.send = { html: function (c) {
    var by = c.from && c.from.name || 'the person who asked you', me = c.people[c.meKey] || {}, mine = M.flowsOf(c, me.key), ho = M.handoffs(c).filter(function (x) { return x.from === me.key || x.to === me.key; }).length, team = M.reports(c, me.key).length, open = T.told(c).length, gaps = [];
    if (!me.title) gaps.push(['you', 'Your job title is still open.']); if (!me.about) gaps.push(['you', 'What you do, in a sentence or two, is still open.']); if (!mine.length) gaps.push(['flows', 'There is no workflow yet.']);
    mine.forEach(function (f) { if (!f.steps.length) gaps.push(['flows', '"' + (f.name || 'A workflow without a name') + '" has no steps yet.']); else if (!f.times) gaps.push(['flows', 'How often "' + (f.name || 'a workflow') + '" happens is still open.']); }); if (open) gaps.push(['handoffs', OS.plural(open, 'question') + ' about hand-offs ' + (open === 1 ? 'is' : 'are') + ' still open.']);
    var h = T.head('Send your part back to ' + M.first(by), M.and(['Your job'].concat(mine.length ? [OS.plural(mine.length, 'workflow')] : [], ho ? [OS.plural(ho, 'hand-off')] : [], team ? [OS.plural(team, 'person', 'people') + ' in your team'] : [])) + '. Nothing has been sent so far.') + merged(), url = partUrl();
    if (gaps.length) h += '<div class="mc-gaps"><b>You can send it as it is, or finish this first:</b><ul>' + gaps.slice(0, 6).map(function (g) { return '<li><button type="button" data-mc="go" data-k="' + g[0] + '">' + esc(g[1]) + '</button></li>'; }).join('') + '</ul></div>';
    h += '<div class="mc-sendbox">' + (url.length > M.LINK_MAX ? '<p>Your answers are too long for a link, so they go as a file.</p>' + T.btn('part-file', 'Save my answers as a file', { cls: 'btn--primary mc-big', icon: 'arrowDown' })
      : T.btn('part-copy', 'Copy the link with my answers', { cls: 'btn--primary mc-big', icon: 'doc' }) + T.btn('part-mail', 'Write the e-mail', { cls: 'mc-big', icon: 'send' }) + T.btn('part-file', 'As a file', { cls: 'btn--ghost mc-big', icon: 'arrowDown', title: 'Save your answers as a file' })) + '</div><p class="mc-lead">Then send it to ' + esc(M.first(by)) + ' the way you always write to each other. You can change your answers later and send them again. The newer ones count.</p>';
    /* and so on down the line: a report can be asked from here. The answer comes back here and goes up with this part */
    var under = M.branch(c, me.key), wait = under.filter(function (p) { return p.status !== 'done'; }), done = under.filter(function (p) { return p.status === 'done'; });
    if (under.length) h += '<h3 class="mc-h2">Your team can fill in their part too</h3><p class="mc-lead">Ask them in the same way. Add their answers here first, then everything goes to ' + esc(M.first(by)) + ' together with yours.</p>' + answerBox() + (wait.length ? toAsk(c, wait) : '') + (done.length ? names(done) : '');
    return h + T.note('The link and the file hold your answers' + (done.some(function (p) { return p.at > 0; }) ? ' and those of your team' : '') + '. Whoever has them can read them.', 'lock');
  } };
  function partUrl() { return M.base() + M.link('part', M.part(S.c)); }
  M.partUrl = partUrl;
  function sent(c) { if (c.people[c.meKey]) M.setPerson(c, c.meKey, { status: 'done' }); T.touch(); }
  function partLetter(c, link) { var by = c.from && c.from.name || ''; return { subject: 'My part of the map of ' + (c.name || 'our company'), body: 'Hello ' + (M.first(by) || '') + ',\n\nhere is my part:\n' + link + '\n\nOpen it in the browser where you keep the map.\n\n' + (M.first(M.nameOf(c, c.meKey)) || '') }; }
  ACT['part-copy'] = function () { var c = S.c; if (c.looking) return look(); sent(c); T.copy(partUrl(), function () { T.say('Now send it back yourself. Nothing was sent by this page.', 'Link copied'); }); };
  ACT['part-mail'] = function () { var c = S.c; if (c.looking) return look(); sent(c); var u = partUrl(), h = mailto('', partLetter(c, u)); if (h.length <= MAIL_MAX) { root.location.href = h; T.say('Put in the address and send it yourself.', 'E-mail prepared'); } else T.copy(u, function () { root.location.href = mailto('', partLetter(c, '(paste the link here, it is already copied)')); T.say('The link is copied. Paste it where the e-mail says so.', 'E-mail prepared'); }); };
  ACT['part-file'] = function () { var c = S.c; if (c.looking) return look(); sent(c); T.download(M.fileName(c, 'answers ' + M.nameOf(c, c.meKey)), M.exportPart(M.part(c))); T.say('Send the file back yourself.', 'Saved in your downloads'); };
  function look() { T.say('You are only looking at the invitation of somebody else.', 'Nothing to send'); }

  /* ---------- results ---------- */
  function owners(c) { return [{ id: '', name: 'Nobody yet' }].concat(M.tree(c).map(function (x) { return { id: x.p.key, name: (x.p.name || 'No name yet') + (x.p.title ? ', ' + x.p.title : '') }; })); }
  M.pages.results = { html: function (c) {
    var pr = M.progress(c), t = M.totals(c), rank = M.ranking(c), h = T.head('Where could AI help first?');
    if (!rank.length) return h + '<p class="mc-empty">The answer comes from the workflows. Describe one and it appears here.</p>' + T.btn('go', 'Go to the workflows', { k: 'flows', cls: 'btn--primary' });
    h += '<dl class="mc-figs"><div><dt>Described</dt><dd class="num">' + pr.done + '<small> of ' + pr.total + '</small></dd></div><div><dt>Workflows</dt><dd class="num">' + pr.flows + '</dd></div><div><dt>By hand, a week</dt><dd class="num">' + T.hours(t.hoursNow) + '</dd></div><div class="is-ai"><dt>Could come back, about</dt><dd class="num">' + T.hours(t.hoursBack) + '</dd></div></dl>';
    h += '<div class="mc-row mc-resp">' + T.select('x:ai', 'Who brings the suggestions in?', c.aiKey, owners(c)) + (t.agreed || t.live ? '<p class="mc-hint">' + (t.agreed ? 'Agreed so far: about ' + T.hours(t.agreed) + ' a week.' : '') + (t.live ? ' Live: ' + T.hours(t.live) + ' a week.' : '') + '</p>' : '') + '</div>';
    h += '<div class="seg mc-seg" role="group" aria-label="Sort the results">' + ['flow', 'team'].map(function (x) { return '<button type="button" data-mc="by" data-k="' + x + '" aria-pressed="' + ((S.by || 'flow') === x) + '">' + (x === 'flow' ? 'By workflow' : 'By team') + '</button>'; }).join('') + '</div>';
    if (S.by === 'team') {
      var teams = M.byTeam(c), most = teams.length ? teams[0].hoursBack || 1 : 1;
      h += '<ol class="mc-rank">' + teams.map(function (x) { return '<li><div class="mc-rank__row"><b>' + esc(x.name) + '</b><span>' + OS.plural(x.people, 'person', 'people') + ', ' + OS.plural(x.flows, 'workflow') + '</span><i class="mc-rank__bar"><i style="width:' + Math.max(1, Math.round(x.hoursBack / most * 100)) + '%"></i></i><em class="num">' + T.hours(x.hoursBack) + '<small> of ' + T.hours(x.hoursNow) + '</small></em></div></li>'; }).join('') + '</ol>';
    } else {
      var top = rank[0].a.hoursBack || 1, max = S.all ? 1e9 : 25;
      h += '<ol class="mc-rank">' + rank.slice(0, max).map(function (r) {
        var on = S.see === r.f.key, sug = on ? M.suggest(r.f, r.a, c) : null, p = c.people[r.f.owner], tm = p && c.teams[p.team], st = r.f.ai.state;
        return '<li class="is-' + st + '"><div class="mc-rank__row"><button type="button" data-mc="see" data-k="' + r.f.key + '" aria-expanded="' + on + '"><b>' + esc(r.f.name || 'Workflow without a name') + '</b><span>' + esc(M.nameOf(c, r.f.owner) + (tm ? ', ' + tm.name : '')) + (r.a.sure === 'good' ? '' : ' (still rough)') + '</span></button><i class="mc-rank__bar"><i style="width:' + Math.max(1, Math.round(r.a.hoursBack / top * 100)) + '%"></i></i><em class="num">' + T.hours(r.a.hoursBack) + '<small> of ' + T.hours(r.a.hoursNow) + '</small></em>' + T.select('x:state:' + r.f.key, '', st, M.STATES, { label: 'State of the suggestion for ' + (r.f.name || 'this workflow'), cls: 'mc-rank__st' }) + '</div>'
          + (on ? '<div class="mc-rank__more"><p>' + esc(sug.summary) + (sug.start ? ' ' + esc(sug.start) : '') + '</p><p><b>What stays with a person:</b> ' + esc(sug.stays) + '</p>' + (sug.tools.length ? '<p><b>What it needs:</b> ' + esc(sug.tools.join(', ')) + '</p>' : '') + (st === 'live' ? T.field('x:hours:' + r.f.key, 'Hours a week it really gives back', r.f.ai.hours == null ? '' : r.f.ai.hours, { max: 6, cls: 'mc-f--n', help: 'Estimated: ' + T.hours(r.a.hoursBack) }) : '') + T.btn('flow-go', 'Open the workflow', { k: r.f.key, cls: 'btn--sm' }) + '</div>' : '') + '</li>';
      }).join('') + '</ol>' + (rank.length > 25 ? T.btn('more', S.all ? 'Show fewer' : 'Show all ' + rank.length, { cls: 'btn--sm' }) : '');
    }
    return h + '<p class="mc-hint">Hours a week that could come back, of the hours done by hand. The list is about work, it does not rank people.</p>' + T.rulesTable()
      + '<section class="mc-back mc-share"><h3>Show it to everybody</h3><p class="mc-lead">Save the map as a file and send it around. Whoever opens it on this page can walk through the building and shadow anyone in it. The file holds everything on the map.</p>' + T.btn('file-save', 'Save as file', { icon: 'arrowDown' }) + '</section>';
  } };
  ACT.by = function (k) { S.by = k; T.render(); };
  ACT.see = function (k) { S.see = S.see === k ? null : k; T.render(); };
})(typeof window !== 'undefined' ? window : globalThis);
