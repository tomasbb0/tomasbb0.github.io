/* Cutaway, map your own company (beta): what AI could take over, by rules anybody can follow.
   No network and no hidden judgement. Every step of a workflow is one of eleven kinds of work. Each kind has a share that AI
   can usually take, written down below and shown on the page; the visitor can change the kind of any step.
     minutes with AI   = the sum over the steps of (minutes by hand x (1 - share))
     hours a week back = runs a week x (minutes by hand - minutes with AI) / 60
   The shares are rules of thumb. tools/test-mapco.js compares them with the workflows of the ten example companies (about 250).
   Second source: the closest of those workflows, found by common words, always named as the source. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {});

  /* does: what AI does in such a step. stays: what a person still does. words: how a step is recognised (first come, first served).
     English first, then the Portuguese and German words people are likely to type */
  M.KINDS = [
    { id: 'copy', name: 'Copy or type in', share: 0.85, does: 'fills in the fields from the document', stays: 'confirms the fields it was unsure about', why: 'The answer is already written down somewhere. It only has to move.',
      words: 'enter type key rekey retype copy paste fill record register log post update upload transcribe code index tag mark tick file scan save export import rename format list add apply merge transfer change remove rate copiar inserir introduzir registar registrar preencher lancar digitar guardar atualizar eintragen eingeben tippen erfassen ausfullen ubertragen kopieren ablegen speichern buchen aktualisieren' },
    { id: 'calc', name: 'Calculate', share: 0.8, does: 'does the sum the same way every time', stays: 'looks at the results that stand out', why: 'A sum has one right answer, so a machine can be checked.',
      words: 'calculate compute count recount sum total guess rerun price budget forecast estimate allocate split score rank model charge calcular contar somar orcamentar estimar berechnen rechnen zahlen kalkulieren schatzen' },
    { id: 'read', name: 'Read', share: 0.7, does: 'reads it first and lists what matters, with the place in the text', stays: 'reads the parts that matter', why: 'Reading is fast for AI. Knowing which part matters still needs somebody who knows the job.',
      words: 'read review extract skim screen study listen map brief ler rever analisar lesen durchlesen sichten auswerten' },
    { id: 'find', name: 'Look up or collect', share: 0.7, does: 'searches the systems and shows where each answer comes from', stays: 'judges whether it is the right one', why: 'The answer exists. The time goes into finding it.',
      words: 'search find look pull collect gather fetch download track trace hunt locate research procurar pesquisar recolher consultar reunir suchen nachschlagen sammeln abrufen recherchieren nachsehen heraussuchen' },
    { id: 'check', name: 'Check against a rule', share: 0.6, does: 'compares everything and shows only the differences', stays: 'looks into each difference', why: 'Comparing is easy for AI, but somebody has to answer for the exceptions.',
      words: 'check compare assess adjust align match verify validate reconcile confirm control investigate monitor audit test inspect correct proofread verificar comparar conferir validar controlar confirmar prufen uberprufen vergleichen abgleichen kontrollieren nachprufen' },
    { id: 'write', name: 'Write', share: 0.6, does: 'writes the first draft from the facts', stays: 'edits it and stands behind it', why: 'A first draft is quick to get. Making it right and yours is not.',
      words: 'write draft revise prepare rewrite rebuild summarize summarise document describe translate answer reply respond create design compile report sketch produce escrever redigir preparar elaborar responder criar traduzir resumir schreiben verfassen erstellen formulieren beantworten antworten entwerfen vorbereiten ubersetzen zusammenfassen' },
    { id: 'send', name: 'Send, sort or remind', share: 0.7, does: 'starts by itself, sends it to the right person and reminds them', stays: 'steps in when nobody answers', why: 'Who gets what is mostly the same every time.',
      words: 'send forward sort assign plan link connect route remind chase email mail schedule circulate distribute notify invite share submit publish print request order book reserve issue refer escalate wait archive raise enviar mandar encaminhar reencaminhar agendar marcar distribuir publicar encomendar pedir arquivar senden schicken versenden weiterleiten sortieren verteilen erinnern planen bestellen terminieren drucken' },
    { id: 'decide', name: 'Decide or approve', share: 0.15, does: 'lays out the facts and a proposal', stays: 'decides', why: 'Somebody has to answer for a decision. AI can only get it ready faster.',
      words: 'decide settle approve sign release choose select prioritize prioritise accept reject agree authorize authorise judge hold decidir aprovar assinar escolher autorizar priorizar entscheiden freigeben genehmigen unterschreiben auswahlen bewilligen' },
    { id: 'talk', name: 'Talk with people', share: 0.1, does: 'gets the points ready before and writes the notes after', stays: 'has the conversation', why: 'People want to deal with a person. Only the notes can go.',
      words: 'call phone ask meet discuss talk speak interview negotiate explain visit present coach train clarify consult advise greet welcome tell ligar telefonar falar conversar perguntar negociar visitar apresentar explicar reunir anrufen telefonieren sprechen besprechen fragen verhandeln erklaren besuchen beraten' },
    { id: 'hands', name: 'Work with the hands', share: 0, does: 'can only take the paperwork around it', stays: 'does it', why: 'Software does not carry, cut or repair anything.',
      words: 'pack load unload drive clean repair install carry weigh cut assemble deliver walk photograph measure mount paint wash cook serve stock restock stack move wrap saw drill sand glue weld fit unpack iron sew plant dig polish embalar carregar descarregar conduzir limpar reparar instalar montar entregar medir cortar pintar soldar cozinhar servir packen verpacken einpacken laden fahren reinigen putzen reparieren montieren einbauen messen schneiden sagen bohren schleifen lackieren liefern ausliefern kochen schweissen' },
    { id: 'other', name: 'Something else', share: 0.3, does: 'may help with part of it', stays: 'does the rest', why: 'The words do not tell what kind of work this is, so the guess is careful. Pick the kind yourself.', words: '' }
  ];
  /* words that say little by themselves: they count only when nothing better is in the step */
  var WEAK = { open: 'read', receive: 'read', see: 'read', take: 'other', get: 'find', give: 'send', set: 'copy', put: 'hands', pick: 'decide', build: 'write', make: 'write', fix: 'check', work: 'other', run: 'copy', go: 'read', abrir: 'read', receber: 'read', ver: 'read', fazer: 'write', offnen: 'read', erhalten: 'read', machen: 'write', holen: 'find' };
  var PAIRS = { 'look up': 'find', 'look at': 'read', 'sign off': 'decide', 'fill in': 'copy', 'fill out': 'copy', 'key in': 'copy', 'type in': 'copy', 'type up': 'copy', 'write down': 'copy', 'follow up': 'send', 'go through': 'read', 'go over': 'read', 'work out': 'calc', 'add up': 'calc', 'set up': 'copy', 'pick up': 'hands', 'hand over': 'send', 'take over': 'copy', 'put away': 'hands', 'run through': 'read', 'talk to': 'talk', 'speak to': 'talk', 'meet with': 'talk', 'pass on': 'send', 'send back': 'send', 'write to': 'write' };
  var NOUN_AFTER = {}; 'the a an this that these those each every all any my your our their his her its of for in on from by with at per new old open first second last next o os as um uma do da dos das no na de para der die das den dem ein eine einen im am zum zur mit'.split(' ').forEach(function (w) { NOUN_AFTER[w] = 1; });
  var KIND = {}, WORD = {};
  M.KINDS.forEach(function (k) { KIND[k.id] = k; k.words.split(' ').forEach(function (w) { if (w && !WORD[w]) WORD[w] = k.id; }); });
  M.kind = function (id) { return KIND[id] || KIND.other; };

  /* the plain form of an English verb: checks, checked, checking to check; copies to copy; planning to plan */
  function known(w, table) {
    if (table[w]) return w;
    var t = [], m;
    if (/ies$/.test(w)) t.push(w.slice(0, -3) + 'y'); if (/ied$/.test(w)) t.push(w.slice(0, -3) + 'y');
    if (/s$/.test(w)) t.push(w.slice(0, -1)); if (/es$/.test(w)) t.push(w.slice(0, -2)); if (/ed$/.test(w)) t.push(w.slice(0, -2), w.slice(0, -1));
    if ((m = /^(.+)ing$/.exec(w))) { t.push(m[1], m[1] + 'e'); if (/(.)\1$/.test(m[1])) t.push(m[1].slice(0, -1)); }
    if (/(.)\1ed$/.test(w)) t.push(w.slice(0, -3));
    for (var i = 0; i < t.length; i++) if (table[t[i]]) return t[i];
    return null;
  }
  /* what kind of work a step is, and the word that told: { kind, word }. word is '' when nothing was recognised */
  M.kindOf = function (text, hands) {
    var w = M.words(text), i, k, weak = null;
    for (i = 0; i < w.length; i++) {
      var pair = i + 1 < w.length ? w[i] + ' ' + w[i + 1] : '', noun = i > 0 && NOUN_AFTER[w[i - 1]];
      if (noun) continue;                                                                // "open the order": here order is a thing, not a step
      if (PAIRS[pair]) return { kind: PAIRS[pair], word: pair };
      k = known(w[i], WORD); if (k) { if (hands && (k === 'fit' || k === 'move')) return { kind: 'hands', word: k }; return { kind: WORD[k], word: k }; }
      if (!weak && (k = known(w[i], WEAK))) weak = { kind: hands && /^(pick|build|make|fix|take|put|set|get)$/.test(k) ? 'hands' : WEAK[k], word: k };
    }
    return weak || { kind: hands ? 'hands' : 'other', word: '' };
  };

  var WEEKS = { day: 5, week: 1, month: 12 / 52, year: 1 / 52 };
  M.perWeek = function (f) { return (f.times || 0) * (WEEKS[f.per] || 1); };
  M.MIN_STEP = 10;         // used, and said so, when nobody has given a time yet

  /* The estimate for one workflow:
     { minutes, after, saved, pct, week (runs), hoursNow, hoursBack, steps: [{ text, tool, kind, word, picked, min, share, saved }], first (index of the step that gives most), sure: 'good' | 'rough' | 'open', gaps: [text] } */
  M.assess = function (f, c) {
    var owner = c && c.people[f.owner], hands = !!(owner && owner.hands), gaps = [], n = f.steps.length, given = 0, free = 0;
    f.steps.forEach(function (s) { if (s.min != null) given += s.min; else free++; });
    var minutes = f.minutes || 0;
    if (!minutes && n) { minutes = given + free * M.MIN_STEP; if (free) gaps.push('Nobody has said how long it takes. ' + M.MIN_STEP + ' minutes for each step are assumed.'); }
    if (given > minutes) minutes = given;
    var each = free ? Math.max(0, minutes - given) / free : 0, scale = !free && given > 0 && minutes > given ? minutes / given : 1;     // times that do not add up to the whole are stretched to it
    var unknown = 0, steps = f.steps.map(function (s) {
      var g = s.kind && KIND[s.kind] ? { kind: s.kind, word: '' } : M.kindOf(s.text, hands), k = KIND[g.kind], min = s.min != null ? s.min * scale : each;
      if (!s.kind && !g.word) unknown++;
      return { text: s.text, tool: s.tool, kind: g.kind, word: g.word, picked: !!(s.kind && KIND[s.kind]), min: min, share: k.share, saved: min * k.share };
    });
    var saved = steps.reduce(function (a, s) { return a + s.saved; }, 0), first = -1;
    steps.forEach(function (s, i) { if (s.saved > 0 && (first < 0 || s.saved > steps[first].saved + 1e-9)) first = i; });
    var week = M.perWeek(f);
    if (!n) gaps.push('There are no steps yet, so nothing can be said about AI.');
    if (!week) gaps.push('Nobody has said how often it happens, so there are no hours a week yet.');
    if (n === 1) gaps.push('One step says little. Two to six make a better estimate.');
    if (unknown) gaps.push(OS.plural(unknown, 'step') + ' could not be recognised. Pick the kind of work.');
    return { minutes: minutes, after: Math.max(0, minutes - saved), saved: saved, pct: minutes > 0 ? Math.round(saved / minutes * 100) : 0, week: week, hoursNow: week * minutes / 60, hoursBack: week * saved / 60,
      steps: steps, first: first, sure: !n ? 'open' : gaps.length ? 'rough' : 'good', gaps: gaps };
  };

  function join(a) { return a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  M.and = join;
  M.join = join;
  var DOING = { copy: 'the typing', calc: 'the sums', read: 'the first reading', find: 'the searching', check: 'the comparing', write: 'the first draft', send: 'the sending and reminding' };
  /* the estimate in sentences, for the page, the shadowing and the workflow card: { summary, start, stays, steps: [{ by, text }], tools } */
  M.suggest = function (f, a, c) {
    var kinds = [], stay = [], seen = {}, who = c && c.people[f.owner] ? (c.people[f.owner].name || '').split(' ')[0] || 'the person' : 'the person';
    a.steps.forEach(function (s) { if (seen[s.kind]) return; seen[s.kind] = 1; if (DOING[s.kind]) kinds.push(DOING[s.kind]); else if (s.kind !== 'other') stay.push(s.kind); });
    var out = { summary: '', start: '', stays: '', steps: [], tools: [] };
    if (!a.steps.length) { out.summary = 'Not estimated yet: no steps have been described.'; out.stays = 'Everything, for now.'; return out; }
    out.summary = kinds.length ? 'AI takes ' + join(kinds) + '. A person checks the result' + (stay.length ? ' and keeps ' + join(stay.map(function (k) { return k === 'decide' ? 'the decision' : k === 'talk' ? 'the conversations' : 'the work with the hands'; })) : '') + '.'
      : 'There is little for AI here: ' + (stay.indexOf('hands') >= 0 ? 'this is work with the hands.' : 'this is about talking and deciding.');
    if (a.first >= 0 && a.pct >= 10) { var b = a.steps[a.first]; out.start = 'Start with step ' + (a.first + 1) + ', "' + b.text + '". AI ' + M.kind(b.kind).does + '; ' + who + ' ' + M.kind(b.kind).stays + '.'; }
    out.stays = join(a.steps.filter(function (s) { return s.share < 0.5; }).map(function (s) { return '"' + s.text + '"'; }).slice(0, 3)) || 'The check at the end.';
    var ai = false, human = false;
    a.steps.forEach(function (s) { var by = s.share >= 0.5 ? 'ai' : 'human'; if (by === 'ai') ai = true; else human = true; out.steps.push({ by: by, text: s.text }); });
    if (ai) out.steps.push({ by: 'human', text: 'Check what AI has prepared and correct it' });
    void human;
    var t = {}; a.steps.forEach(function (s) { t[s.kind] = 1; });
    if (t.copy || t.read) out.tools.push('Document reader');
    if (t.find || t.check) out.tools.push('Assistant with access to your files');
    if (t.write || t.read || t.talk) out.tools.push('General AI model such as Claude, ChatGPT or Gemini');
    if (t.send || t.calc || t.copy) out.tools.push('Automation between the tools you have');
    out.tools = out.tools.slice(0, 3);
    return out;
  };

  /* every workflow with its estimate, most hours back first: [{ f, a }] */
  M.ranking = function (c) {
    return M.vals(c.flows).map(function (f) { return { f: f, a: M.assess(f, c) }; }).sort(function (x, y) { return y.a.hoursBack - x.a.hoursBack || y.a.pct - x.a.pct || (x.f.key < y.f.key ? -1 : 1); });
  };
  /* the same by team: [{ key, name, people, flows, hoursNow, hoursBack, pct }] */
  M.byTeam = function (c) {
    var by = {}, out = [];
    M.ranking(c).forEach(function (r) {
      if (r.f.ai.state === 'no') return;
      var p = c.people[r.f.owner], k = p && p.team && c.teams[p.team] ? p.team : '';
      var o = by[k] || (by[k] = { key: k, name: k ? c.teams[k].name : 'No team yet', people: 0, flows: 0, hoursNow: 0, hoursBack: 0, pct: 0 });
      if (o.flows === 0) out.push(o);
      o.flows++; o.hoursNow += r.a.hoursNow; o.hoursBack += r.a.hoursBack;
    });
    out.forEach(function (o) { o.pct = o.hoursNow > 0 ? Math.round(o.hoursBack / o.hoursNow * 100) : 0; o.people = o.key ? M.teamCount(c, o.key).size : M.vals(c.people).filter(function (p) { return !p.team || !c.teams[p.team]; }).length; });
    return out.sort(function (x, y) { return y.hoursBack - x.hoursBack; });
  };
  M.totals = function (c) {
    var t = { hoursNow: 0, hoursBack: 0, agreed: 0, live: 0, n: 0, rough: 0 };
    M.ranking(c).forEach(function (r) { t.n++; t.hoursNow += r.a.hoursNow; if (r.f.ai.state === 'no') return; t.hoursBack += r.a.hoursBack; if (r.a.sure !== 'good') t.rough++; if (r.f.ai.state === 'agreed' || r.f.ai.state === 'building') t.agreed += r.a.hoursBack; if (r.f.ai.state === 'live') t.live += r.f.ai.hours != null ? r.f.ai.hours : r.a.hoursBack; });
    return t;
  };

  /* ---------- the examples: the workflows and positions of the ten companies ---------- */
  var STOP = {}; 'a an the of for to and or in on by with from at as is are be it its this that per each every all any into out up over not no new our your their my manager assistant head senior junior director chief lead officer specialist team staff member associate representative agent clerk coordinator worker employee mitarbeiter mitarbeiterin assistente tecnico tecnica technician o os as um uma de da do dos das e em para com der die das und von im zu mit'.split(' ').forEach(function (w) { STOP[w] = 1; });
  /* job words of other languages, in English, so that a similar position can be found for them too */
  var SAY = { buchhalter: 'accountant', buchhalterin: 'accountant', buchhaltung: 'accounting', contabilista: 'accountant', contabilidade: 'accounting', contable: 'accountant', bookkeeper: 'accountant', bookkeeping: 'accounting', vertrieb: 'sales', verkauf: 'sales', vendas: 'sales', vendedor: 'sales', vendedora: 'sales', ventas: 'sales', comercial: 'sales',
    einkauf: 'purchasing', einkaufer: 'buyer', einkauferin: 'buyer', compras: 'purchasing', procurement: 'purchasing', lager: 'warehouse', lagerist: 'warehouse', armazem: 'warehouse', personal: 'hr', recursos: 'hr', humanos: 'hr', people: 'hr', human: 'hr', kundenservice: 'customer', kundendienst: 'customer', atendimento: 'customer', support: 'customer',
    entwickler: 'engineer', entwicklerin: 'engineer', programador: 'engineer', programadora: 'engineer', developer: 'engineer', software: 'engineer', programmer: 'engineer', fahrer: 'driver', fahrerin: 'driver', motorista: 'driver', anwalt: 'lawyer', anwaltin: 'lawyer', advogado: 'lawyer', advogada: 'lawyer', attorney: 'lawyer', solicitor: 'lawyer', mechaniker: 'maintenance', mechanikerin: 'maintenance', mecanico: 'maintenance', mechanic: 'maintenance', ceo: 'executive', cfo: 'financial', coo: 'operating', cto: 'technology', cio: 'information',
    empfang: 'reception', rececao: 'reception', rececionista: 'receptionist', recepcionista: 'receptionist', pfleger: 'nurse', pflegerin: 'nurse', enfermeiro: 'nurse', enfermeira: 'nurse', finanzen: 'finance', financeiro: 'finance', financeira: 'finance', qualidade: 'quality', qualitat: 'quality', produktion: 'production', producao: 'production', bid: 'proposal', quotes: 'proposal', payroll: 'payroll', invoicing: 'billing' };
  function toks(s) { return M.words(s).map(function (w) { if (SAY[w]) w = SAY[w]; return w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w; }).filter(function (w) { return w.length > 1 && !STOP[w] && !/^\d+$/.test(w); }); }
  var LIB = null;
  function bag(parts) { var b = {}; parts.forEach(function (p) { toks(p[0]).forEach(function (w) { b[w] = Math.max(b[w] || 0, p[1]) + (b[w] ? 0.2 : 0); }); }); return b; }
  function library() {
    if (LIB) return LIB;
    var D = root.ORGSIM_DATA || {}, flows = [], roles = [], df = {}, n = 0;
    (OS.ORG_ORDER || []).forEach(function (id) {
      var org = D[id]; if (!org) return;
      org.departments.forEach(function (d) {
        (d.workflows || []).forEach(function (wf) {
          flows.push({ org: org, dept: d, wf: wf, bag: bag([[wf.name, 3], [(wf.flows || []).map(function (x) { return x.doc; }).join(' '), 1.6], [wf.manual.steps.join(' '), 1], [wf.trigger, 0.8], [d.name, 0.8]]) });
        });
        d.roles.forEach(function (r) { roles.push({ org: org, dept: d, role: r, own: toks(r.title), bag: bag([[r.title, 3], [d.name, 0.7]]) }); });
      });
      (org.execs || []).forEach(function (r) { roles.push({ org: org, dept: null, role: r, own: toks(r.title), bag: bag([[r.title, 3]]) }); });
    });
    flows.forEach(function (x) { n++; Object.keys(x.bag).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
    var rf = {}, rn = 0; roles.forEach(function (x) { rn++; Object.keys(x.bag).forEach(function (w) { rf[w] = (rf[w] || 0) + 1; }); });
    function finish(list, f, N) { list.forEach(function (x) { var s = 0; Object.keys(x.bag).forEach(function (w) { x.bag[w] *= Math.log(1 + N / f[w]); s += x.bag[w] * x.bag[w]; }); x.len = Math.sqrt(s) || 1; }); }
    finish(flows, df, n); finish(roles, rf, rn);
    if (!flows.length) return { flows: flows, roles: roles, df: df, rf: rf, n: 1, rn: 1 };          // not loaded yet: do not keep the empty list
    return (LIB = { flows: flows, roles: roles, df: df, rf: rf, n: n, rn: rn });
  }
  function nearest(list, q, f, N, need) {
    var len = 0, out = []; Object.keys(q).forEach(function (w) { q[w] *= Math.log(1 + N / (f[w] || 0.5)); len += q[w] * q[w]; }); len = Math.sqrt(len) || 1;
    list.forEach(function (x) { var s = 0, hit = []; Object.keys(q).forEach(function (w) { if (x.bag[w]) { s += q[w] * x.bag[w]; hit.push(w); } }); if (hit.length >= need) out.push({ x: x, score: s / len / x.len, words: hit }); });
    return out.sort(function (a, b) { return b.score - a.score; });
  }
  /* the closest example workflow, or null when nothing is really close: { org, dept, wf, score, words } */
  M.closest = function (f, min) {
    var L = library(), docs = f.gets.concat(f.gives).map(function (d) { return d.doc; }).join(' ');
    var r = nearest(L.flows, bag([[f.name, 3], [docs, 1.6], [f.steps.map(function (s) { return s.text; }).join(' '), 1], [f.trigger, 0.8]]), L.df, L.n, 3)[0];     // three words in common at least
    return r && r.score >= (min || 0.2) ? { org: r.x.org, dept: r.x.dept, wf: r.x.wf, score: r.score, words: r.words } : null;
  };
  /* positions like this one, best first, at most one per company: [{ org, dept, role, score }] */
  M.similarJobs = function (title, team, max) {
    var q = bag([[title, 3], [team || '', 0.7]]), L = library(), t = toks(title), top = /^(exec|director)$/.test(M.guessLevel(title)), seen = {};
    if (!t.length) return [];
    // a word of the title itself must be shared, and somebody who does not lead is not shown a member of the board
    return nearest(L.roles, q, L.rf, L.rn, 1).filter(function (r) { return r.score >= 0.34 && (r.x.dept || top) && t.some(function (w) { return r.x.own.indexOf(w) >= 0; }); })
      .map(function (r) { r.score *= 1 - 0.12 * Math.abs(M.LEVELS.indexOf(r.x.role.level || 'exec') - M.LEVELS.indexOf(M.guessLevel(title))); return r; }).sort(function (a, b) { return b.score - a.score; })
      .filter(function (r) { if (seen[r.x.org.id]) return false; seen[r.x.org.id] = 1; return true; }).slice(0, max || 3).map(function (r) { return { org: r.x.org, dept: r.x.dept, role: r.x.role, score: r.score }; });
  };
  /* the workflows of an example position, as a start to correct: steps, times and trigger, no names */
  M.jobFlows = function (job) {
    if (!job.dept) return [];
    var all = job.dept.workflows || [], mine = all.filter(function (wf) { return (wf.flows || []).some(function (x) { return x.from === job.role.id || x.to === job.role.id; }); });
    return (mine.length ? mine : all).slice(0, 3).map(function (wf) {
      var t = wf.manual.time;
      return { name: wf.name, trigger: wf.trigger, minutes: Math.round(t.value * ({ min: 1, h: 60, days: 480 }[t.unit] || 1)), steps: wf.manual.steps.map(function (s) { return { text: s }; }), pain: wf.manual.pain };
    });
  };

  /* "Check the invoice" to "checking the invoice": only for English words known to be verbs, else null */
  var TWICE = /^(cut|get|put|set|plan|run|stop|fit|wrap|tag|log|map|pin|sum|drop|swap|ship|scan|skim|sit|dig|step|trim|control|refer)$/;
  function verbing(w) { return /ie$/.test(w) ? w.slice(0, -2) + 'ying' : (/[^eoy]e$/.test(w) ? w.slice(0, -1) : TWICE.test(w) ? w + w.slice(-1) : w) + 'ing'; }
  M.ing = function (text) {
    var m = /^([A-Za-z]+)(\b[\s\S]*)$/.exec(String(text || '')); if (!m) return null;
    var w = m[1].toLowerCase(), rest = m[2];
    if (!(/ing$/.test(w) && w.length > 5)) { if (!EN[w] && !WEAK_EN[w]) return null; w = verbing(w); }
    // "cut and drill" becomes "cutting and drilling"
    return w + rest.replace(/(\band |, )([a-z]+)\b(?! of\b)/g, function (all, glue, v) { return EN[v] || WEAK_EN[v] || v === 'have' ? glue + verbing(v) : all; });
  };
  var EN = {}, WEAK_EN = {};
  M.KINDS.forEach(function (k) { k.words.split(' ').forEach(function (w) { if (w && !/(ar|er|ir|en|or|ern|eln)$/.test(w) || /^(enter|register|order|answer|gather|transfer|deliver|refer|monitor|consider|hear|clear|open|screen|listen)$/.test(w)) EN[w] = 1; }); });
  ['open', 'receive', 'take', 'get', 'give', 'set', 'put', 'pick', 'build', 'make', 'fix', 'work', 'run'].forEach(function (w) { WEAK_EN[w] = 1; });
})(typeof window !== 'undefined' ? window : globalThis);
