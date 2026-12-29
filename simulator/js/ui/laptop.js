/* Cutaway: the laptop view (OS.Laptop).
   When the person the player shadows sits down, this shows what is on their screen: the system they work in,
   their queue, one work item as a record, and how that work gets done by hand and with AI.
   Everything on the screen is generated from the dataset: the person's tasks and tools, the workflow's steps,
   documents, times and tools. Invented values (references, names, amounts, dates) come from a seeded random
   and stay the same for the same person.

   OS.Laptop.open(personId, { wfId, mode, auto, focus })   close()   isOpen()
   OS.Laptop.show(wfId)   setMode('manual' | 'ai')   step(i)   play()   pause()
   OS.Laptop.setBounds({ top, bottom, left, right })       pixels kept free on each side; null puts a side back to its default
   OS.Laptop.state()      { id, wfId, mode, step, count, playing, done } or null
   Events: laptop:opened { id }, laptop:closed {}, laptop:step { wfId, mode, step, count, done }
   Test hooks: OS.Laptop.advance(ms) runs the clock by hand; the hash options laptop=<personId>, laptoprole=<roleId>,
   laptopwf, laptopmode, laptopstep open the laptop in a given state after the world is built; laptopanim=0 switches the
   opening animation off, for headless screenshots of the real page. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var L = (OS.Laptop = OS.Laptop || {});
  var D = root.document;

  /* timing, in milliseconds */
  var T_HAND = 2700, T_AI = 850, T_HUMAN = 2900, HOLD_HAND = 2600, HOLD_AI = 4600, IDLE = 4000, REARM = 14000;
  var MID = 0.5;                       // how far into a step a still picture of it is
  var MAX_W = 1180;

  function esc(s) { return OS.esc(s); }
  function icon(n, s) { return OS.ui && OS.ui.icon ? OS.ui.icon(n, s) : ''; }
  function has(set, w) { return w ? set.indexOf(' ' + w + ' ') >= 0 : false; }
  function cap(s) { s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function bare(w) { return String(w || '').toLowerCase().replace(/[,.;:]+$/, ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clip(s, max) {
    s = String(s);
    if (s.length <= max) return s;
    var c = s.slice(0, max + 1), k = c.lastIndexOf(' ');
    return c.slice(0, k > max * 0.5 ? k : max).replace(/[,;:\s]+$/, '') + '…';
  }

  /* ================= words =================
     Tasks in the data are written as "Reading the statement ...". In a queue they read better as things
     to do: "Read the statement ...". Only the first word changes. */
  var ING_KEEP = ' bring string spring thing nothing something everything anything morning evening ceiling during sibling sterling ';
  var ING_IRR = { lying: 'lie', tying: 'tie', dying: 'die', being: 'be', seeing: 'see', overseeing: 'oversee', agreeing: 'agree', disagreeing: 'disagree', freeing: 'free', queueing: 'queue', queuing: 'queue', controlling: 'control', patrolling: 'patrol', programming: 'program', quizzing: 'quiz', panicking: 'panic', owing: 'owe', using: 'use', reusing: 'reuse', cataloging: 'catalog', developing: 'develop', redeveloping: 'redevelop', syncing: 'sync', creating: 'create', recreating: 'recreate', intervening: 'intervene', convening: 'convene', caching: 'cache', adding: 'add', forecasting: 'forecast', reforecasting: 'reforecast', broadcasting: 'broadcast', casting: 'cast', contrasting: 'contrast', deburring: 'deburr' };
  var E_STEMS = ' writ rewrit expedit invit cit recit excit unit ignit quot misquot not denot vot promot devot complet delet compet deplet rout rerout past wast tast chang exchang arrang rearrang challeng plung loung guid persuad scal rescal sal wholesal inhal exhal stor restor explor ignor scor rescor underscor bor ador implor phon telephon clon zon postpon ston adher interfer ';
  var NO_E = ' pencil stencil council gossip gallop limit edit audit visit credit debit deposit exhibit inherit merit profit benefit solicit pilot pivot ballot target budget market ticket bracket interpret packet open listen happen threaten fasten soften harden burden garden reckon summon abandon pardon iron button bottom blossom custom offer differ suffer buffer usher label relabel model remodel cancel travel level panel tunnel channel counsel signal total equal dial trial margin ';
  function vow(s, i) {
    if (i < 0) return false;
    var ch = s.charAt(i);
    if (ch === 'u' && s.charAt(i - 1) === 'q') return false;
    return 'aeiou'.indexOf(ch) >= 0 || (ch === 'y' && i > 0);
  }
  function baseOfIng(word) {
    var w = word.toLowerCase();
    if (ING_IRR[w]) return ING_IRR[w];
    if (!/ing$/.test(w) || w.length < 5 || has(ING_KEEP, w)) return null;
    var s = w.slice(0, -3), n = s.length, a = s.charAt(n - 1), b = s.charAt(n - 2), c = s.charAt(n - 3);
    if (n < 2) return null;
    if (s.indexOf('-') >= 0) { var cut = s.lastIndexOf('-'), tail = baseOfIng(s.slice(cut + 1) + 'ing'); return tail ? s.slice(0, cut + 1) + tail : null; }
    if (has(E_STEMS, s)) return s + 'e';
    if (has(NO_E, s)) return s;
    if (a === b && 'bdgmnprt'.indexOf(a) >= 0) return s.slice(0, -1);                 // running, setting, planning
    if (a === 'y' && n > 2 && !vow(s, n - 2)) return s;                                 // studying, replying
    var single = vow(s, n - 2) && !vow(s, n - 3), e = false;                            // one vowel before the last letter
    switch (a) {
      case 'v': case 'u': case 'c': e = true; break;                                    // approve, issue, balance
      case 'z': e = b !== 'z'; break;                                                   // analyze
      case 's': e = !/(ss|ous|ius|bus|gas|bias|focus|canvas)$/.test(s); break;          // chase, close; not pass, focus
      case 't': e = b === 'a' ? !(c === 'e' || c === 'o') : b === 'u' ? c !== 'o' : false; break;   // update, dispute; not treat, scout, meet
      case 'g': e = b === 'd' || b === 'r' || (b !== 'n' && vow(s, n - 2)); break;     // judge, charge, manage, triage; not bring
      case 'd': e = single; break;                                                      // decide, code; not read, load, send
      case 'l': e = 'bcdfgkpstz'.indexOf(b) >= 0 || (single && 'iuoy'.indexOf(b) >= 0); break;   // handle, file, schedule; not label, mail, call
      case 'r': e = single && b !== 'e' && b !== 'o'; break;                            // prepare, hire, configure; not order, monitor, clear
      case 'n': e = single && (b === 'i' || b === 'u'); break;                          // examine, tune; not open, clean, question
      case 'm': case 'k': case 'p': case 'b': e = single; break;                        // time, make, type, describe; not confirm, check, help
      default: e = false;
    }
    return e ? s + 'e' : s;
  }
  var ING_VERB = ' adding binding calling checking color-correcting confirming drawing printing releasing removing reviewing tagging watching handling reporting indexing waiting pointing ';
  function imperative(text) {
    var t = String(text), m = /^([A-Za-z][A-Za-z-]*ing)\b/.exec(t);
    if (!m) return t;
    var base = baseOfIng(m[1]);
    if (!base) return t;
    t = cap(base) + t.slice(m[1].length);
    /* "... and documenting the wound": a verb that follows changes with the first, when it clearly is a verb */
    return t.replace(/(,| and| or| then) ([a-z][a-z-]*ing)\b(?=( \S+)?)/g, function (all, lead, g, next) {
      var b = baseOfIng(g), nx = bare(String(next || '').trim());
      var sure = has(ING_VERB, g) || (nx && (has(' the a an each every all any its their his her this that these those it them up down through what which where two three four five six several both ', nx) || /^[\d€]/.test(nx)));
      return b && sure ? lead + ' ' + b : all;
    });
  }

  /* A manual step such as "Calculate the settlement against limits, deductible and depreciation" becomes one
     line of the record's worksheet: what it is about ("Settlement") and the things ticked off one at a time
     ("Limits", "Deductible", "Depreciation"). Every word is the dataset's own. When a sentence does not
     parse, the line simply carries the step text. */
  var VERBS = ' acknowledge adapt add address adjust agree align allocate amend answer apply approve argue arrange ask assemble assess assign attach audit block book break brief build calculate call carry charge chart chase check choose circulate clarify clean clear click close code collect compare configure confirm connect copy correct count crate create crop cut decide decline deliver deploy describe design dictate dig dispute document download draft draw drive email enter escalate estimate explain export extract fax fetch file fill find finish fix flag format gather generate get give go greet group guess hand have hold hunt identify insert inspect interview investigate invoice issue join key link list listen load log look mail make map mark match merge model move name negotiate note number open order pack park pass paste pay phone photograph pick plot post prepare present price print process produce proofread propose publish pull query radio raise rank rate read rebalance rebook rebuild recalculate receive reconcile reconstruct record recruit redo redraw refer reformat refuel register reject rekey release remove repeat reply report request reread rerun research reset resize resubmit retype return review revise rewrite roll route run save scan schedule score screen scroll search select send sequence set share sign sketch sort split spot spread stop strip submit summarize tag take tell test text tick trace track trade translate try turn type underwrite unload update upload value verify wait walk weigh wire work write hang tie tailor instruct wrap stamp notify inform remind train coach teach visit meet attend lead plan prioritize triage diagnose treat examine admit discharge transfer escort wash wipe refill lift stack place put store label swipe tap press drop cancel void refund bill forecast staff hire install patch debug monitor reopen archive delete keep let start begin end continue ensure sample survey observe supervise recount reprice renew reissue reassign reschedule reorder restock resend replace swap rotate tighten calibrate grease vacuum credit challenge ';
  var NOUNISH = ' invoice document report order change issue record schedule quote index text audit damage note load date time stock charge value price rate name number score map model design process query review release request list count file mail fax call check post key screen work copy group link rank tag mark flag draft trade chart plot test track trace label bill staff store credit forecast plan sample survey patch refund transfer visit discharge lead swap stamp wrap lift monitor archive start end drop press stack place wash ';
  var PARTICLES = ' up out down off through around over back ';
  var PREPS = ' into in on onto from to for with against by at until before after while through across between so when if because since as using via per during under inside within without than where toward towards that who unless once about around such every each over outside ';
  var LEADPREPS = ' for on with to about from into at against ';
  var DETS = ' the a an each every all any its their his her both some this that these those same ';
  var WH = ' what which whether how who why where when ';
  var PRON = ' it them him us ';
  var ADJ = ' new old open late missing changed existing current past recent unconfirmed overdue planned expired signed internal external local final ';
  var K_READ = /^(read|reread|review|check|search|find|look|compare|verify|match|reconcile|research|investigate|inspect|scan|screen|listen|spot|hunt|test|track|trace|dig|scroll|query|identify|audit|proofread|open|download|pull|export|extract|fetch|collect|gather|get|receive|take|count|weigh|walk|interview|photograph|click)$/;
  var K_TYPE = /^(type|key|rekey|retype|enter|fill|update|log|record|copy|paste|code|tag|mark|add|insert|list|map|number|tick|apply|set|reset|book|rebook|schedule|block|save|link|name|sequence|sort|group|split|rank|format|reformat|clean|strip|remove|correct|fix|amend|adjust|resize|crop|register|upload|attach|flag|note|configure|load|post|file)$/;
  var K_WRITE = /^(write|rewrite|draft|build|rebuild|prepare|assemble|create|document|describe|summarize|sketch|draw|redraw|chart|plot|design|translate|dictate|generate|make|model|revise|adapt|reconstruct|merge|produce|report)$/;
  var K_CALC = /^(calculate|recalculate|rate|price|estimate|score|value|allocate|decide|choose|select|pick|guess|assess|underwrite|approve|propose|charge|pay|invoice|rebalance|spread|work|run|rerun)$/;
  var K_SEND = /^(send|email|ask|chase|phone|call|request|submit|resubmit|circulate|release|issue|order|assign|brief|tell|explain|present|negotiate|answer|reply|refer|pass|hand|give|deliver|publish|share|route|radio|raise|print|mail|fax|text|wait|hold|have|clarify|confirm|argue|dispute|recruit|greet|agree|escalate|return|trade|acknowledge|address)$/;
  function isVerb(w) { return has(VERBS, w); }
  function stripDet(words) { var w = words.slice(); while (w.length > 1 && has(DETS, bare(w[0]))) w.shift(); return w; }
  /* one entry of a list: "the purchase agreement" -> "purchase agreement". The last entry loses what trails it: "paint by hand" -> "paint" */
  function cleanItem(s, last) {
    var w = stripDet(String(s).trim().split(' ')), out = [], i, b;
    for (i = 0; i < w.length; i++) {
      b = bare(w[i]);
      if (i > 0 && has(' is are was were ' + PRON, b)) break;
      if (i > 0 && (last || w.length > 4) && has(PREPS, b)) { if (out.length > 1 && /ed$/.test(out[out.length - 1])) out.pop(); break; }
      out.push(w[i]);
    }
    while (out.length && has(PREPS + DETS + ' and or of again too also twice first later manually separately ', bare(out[out.length - 1]))) out.pop();
    return out.join(' ').replace(/[,;:.]+$/, '');
  }
  function okItem(s) { var w = s.split(' '); return !!s && s.length <= 30 && w.length <= 4 && !has(WH + PRON + PREPS, bare(w[0])) && !/\d{3}/.test(s); }
  function splitList(phrase, needComma) {
    var comma = phrase.indexOf(',') >= 0, i, k;
    if (needComma && !comma) return [];
    var parts = phrase.split(comma ? /,\s*(?:and\s+|or\s+)?|\s+and\s+|\s+or\s+/ : /\s+and\s+/), n = parts.length;
    if (!comma && (has(ADJ, bare(parts[0])) || / of /.test(phrase))) return [];
    parts = parts.map(function (p, x) { return cleanItem(p, x === n - 1); }).filter(Boolean);
    /* a verb at the head of an entry, or "the" inside one, means the sentence went on to its next action: "..., hang the keys" */
    for (i = 0; i < parts.length; i++) {
      var w = parts[i].split(' '), f = bare(w[0]), clause = isVerb(f) && (!has(NOUNISH, f) || (w.length > 1 && i === parts.length - 1));
      for (k = 1; k < w.length && !clause; k++) if (has(DETS, bare(w[k]))) clause = true;
      if (clause) { parts = parts.slice(0, i); break; }
    }
    var good = parts.filter(okItem), seen = {};
    for (i = 0; i < good.length; i++) { if (seen[good[i].toLowerCase()]) return []; seen[good[i].toLowerCase()] = 1; }
    return good.length >= 2 && good.length >= parts.length - 1 ? good.slice(0, 6).map(cap) : [];
  }
  /* a list later in the sentence: "... for vitals, pain, skin, lines, intake and output" */
  function tailList(words) {
    var c = -1, i, start, end = words.length;
    for (i = 0; i < words.length; i++) if (/,$/.test(words[i])) { c = i; break; }
    if (c < 0) return [];
    for (start = c; start > 0; start--) {                  // the first entry is the noun phrase that ends at the first comma
      var b = bare(words[start - 1]);
      if (has(PREPS + DETS + PARTICLES + ' and or ', b) || /[:;]$/.test(words[start - 1]) || (isVerb(b) && !has(NOUNISH, b)) || c - start >= 3) break;
    }
    for (i = c + 1; i < words.length; i++) {               // the list ends with the entry after "and" or "or"
      if (/^(and|or)$/.test(bare(words[i]))) { end = Math.min(words.length, i + 5); break; }
      if (/[;:.]$/.test(words[i])) { end = i + 1; break; }
    }
    return splitList(words.slice(start, end).join(' '), true);
  }
  function parseStep(text) {
    var t = String(text).replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
    var w = t.replace(/,?\s+(\w+) by \1\b/g, '').split(' '), n = w.length, v0 = bare(w[0]), i = 1, j;
    var out = { verb: '', label: clip(t, 46), items: [], kind: 'do', text: t };
    if (!isVerb(v0)) return out;
    out.kind = K_WRITE.test(v0) ? 'write' : K_TYPE.test(v0) ? 'type' : K_CALC.test(v0) ? 'calc' : K_SEND.test(v0) ? 'send' : K_READ.test(v0) ? 'read' : 'do';
    /* the verbs: "Request and compare", "Print, tab and index", "Look up", "Wait for" */
    while (i < n - 1 && /,$/.test(w[i - 1])) i++;
    while (i < n - 1 && /^(and|or)$/.test(bare(w[i]))) i += 2;
    if (i < n - 1 && has(PARTICLES, bare(w[i]))) i++;
    if (i < n - 1 && has(LEADPREPS, bare(w[i])) && !(bare(w[i]) === 'to' && isVerb(bare(w[i + 1])))) i++;
    if (i > n) i = n;
    out.verb = w.slice(0, i).join(' ').replace(/,$/, '');
    /* what the verbs act on, up to the next clause */
    var obj = [], whLed = has(WH, bare(w[i]));
    for (j = i; j < n; j++) {
      var cur = bare(w[j]), prev = bare(w[j - 1]), nxt = bare(w[j + 1]), nx2 = bare(w[j + 2]);
      if (j === i) { if ((has(PREPS, cur) && !has(DETS, cur) && !whLed) || has(PRON, cur)) break; }
      else if (whLed) { if (/^(and|or)$/.test(cur) && isVerb(nxt) && !has(NOUNISH, nxt)) break; }
      else {
        if (cur === 'to' && ((/^\d/.test(prev) && /^\d/.test(nxt)) || prev === 'right')) { obj.push(w[j]); continue; }
        if (has(PREPS, cur) || cur === 'then' || has(WH, cur)) break;
        if (has(' the a an its their ', cur) && !/,$/.test(w[j - 1]) && !has(DETS + ' of and or ', prev)) break;   // "the renter | a copy", "the statements | the customer made"
        if (/^(and|or)$/.test(cur)) {
          if (nxt === 'then' || has(WH, nxt)) break;
          if (nx2 && !has(DETS, nxt) && (has(DETS + PRON + WH + PARTICLES, nx2) || /^\d/.test(nx2))) break;
          if (isVerb(nxt) && !has(NOUNISH, nxt)) break;
          if (isVerb(nxt) && nx2 && !has(PREPS, nx2) && obj.join(' ').indexOf(',') < 0) break;      // "equipment and request system access"
        }
      }
      obj.push(w[j]);
      if (/[;:]$/.test(w[j])) { j++; break; }
      if (/,$/.test(w[j]) && !whLed && (has(' then often usually sometimes ' + PREPS, nxt) || (isVerb(nxt) && !has(NOUNISH, nxt)) || (nx2 && has(DETS + PRON + WH, nx2) && !has(DETS, nxt)))) { j++; break; }
    }
    var rest = w.slice(j);
    obj = stripDet(obj);
    while (obj.length && has(PREPS + DETS + ' and or of ', bare(obj[obj.length - 1]))) obj.pop();
    var phrase = obj.join(' ').replace(/[,;:]+$/, '');
    var inObj = phrase && !whLed ? splitList(phrase, false) : [];
    if (inObj.length) { out.label = out.verb; out.items = inObj; return out; }
    out.label = phrase ? cap(clip(phrase, 40)) : out.verb;
    out.items = tailList(rest);
    return out;
  }

  var STOP = ' with from that this into each every their them what when which about above after before while until over under than then also only more most some such very have been were will would could should there here where both between through during against around other another same next last first late team work system hand time list file form data note notes report request review check prepare update write send call read ask chase compare approve sign book plan build answer collect track ';
  function stem(w) { w = w.toLowerCase(); var s = w.replace(/(ing|ed|es|s)$/, ''); return s.length >= 4 ? s : w; }
  function keys(text) {
    var out = {}, m, re = /[A-Za-z][A-Za-z'-]{3,}/g;
    while ((m = re.exec(String(text)))) { var k = stem(m[0]); if (!has(STOP, k) && !has(STOP, m[0].toLowerCase())) out[k] = 1; }
    return out;
  }

  /* saving.perWeek ("about 10 hours per intake specialist") as a sentence, the way the workflow panel says it */
  function weekSentence(perWeek) {
    var s = String(perWeek == null ? '' : perWeek).replace(/^\s+|[\s.]+$/g, '');
    if (!s) return '';
    var m = /^(about\s+)?((?:\d[\d.,]*|half an?|an?)(?:\s+to\s+\d[\d.,]*)?\s+(?:hours?|minutes?|days?))(\s+(?:a|per|each|every)\s+week)?\b(.*)$/i.exec(s);
    if (!m) return 'Saves ' + esc(s) + (/\bweek(ly)?\b/i.test(s) ? '' : ' a week') + '.';
    var rest = m[4] || '', said = !!m[3] || /\bweek(ly)?\b/i.test(rest);
    return 'Saves <b>' + esc((m[1] || '') + m[2] + (m[3] || (said ? '' : ' a week'))) + '</b>' + esc(rest) + '.';
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(d, withTime) { return MONTHS[d.getMonth()] + ' ' + d.getDate() + (withTime ? ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : ''); }
  function fmtAge(min) { return min < 60 ? Math.max(1, Math.round(min)) + ' min' : min < 2880 ? Math.round(min / 60) + ' h' : Math.round(min / 1440) + ' d'; }
  function fmtElapsed(v, unit) {
    if (unit === 'h') { var m = Math.round(v * 60); return Math.floor(m / 60) + ':' + pad(m % 60); }
    if (unit === 'min') { var s = Math.round(v * 60); return Math.floor(s / 60) + ':' + pad(s % 60); }
    return (Math.round(v * 10) / 10).toFixed(1);
  }
  function minutesOf(t) { return t ? t.value * (t.unit === 'h' ? 60 : t.unit === 'days' ? 480 : 1) : 0; }
  function initials2(s) {
    var w = String(s).replace(/[^A-Za-z ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return 'WK';
    return (w.length > 1 ? w[0].charAt(0) + w[1].charAt(0) : w[0].slice(0, 2)).toUpperCase();
  }

  /* ================= model: what is on this person's screen ================= */

  function workflowsOf(org, roleId) {
    if (OS.Potential && OS.Potential.workflowsOf) return OS.Potential.workflowsOf(org, roleId);
    var out = [];
    (org.departments || []).forEach(function (d) {
      (d.workflows || []).forEach(function (wf) {
        var touches = (wf.flows || []).some(function (f) { return f.from === roleId || f.to === roleId; });
        var own = d.roles.some(function (r) { return r.id === roleId; });
        if (touches || own) out.push({ wf: wf, deptId: d.id, hours: 0, pct: wf.saving ? wf.saving.pct : 0, role: touches ? 'does' : 'near' });
      });
    });
    return out;
  }
  function usable(wf) { return wf && wf.manual && wf.ai && (wf.manual.steps || []).length && (wf.ai.steps || []).length && wf.manual.time && wf.ai.time; }
  /* the system this job lives in, when the person's own tools are not known: usually the last AI tool listed is the system of record */
  function sysFromWf(wf) {
    var t = wf && wf.ai && wf.ai.tools ? wf.ai.tools : [];
    for (var i = t.length - 1; i >= 0; i--) if (t[i] && t[i].length <= 34 && !/\b(or|for)\b/.test(t[i]) && !/^(Claude|GPT|Gemini|ChatGPT|Copilot|Llama|Mistral)/i.test(t[i])) return t[i];
    return '';
  }
  function genVals(seed) {
    var v = {};
    ['n', 'name', 'co', 'amt', 'bigamt', 'pct', 'count'].forEach(function (k) { v[k] = OS.fillTask('{' + k + '}', OS.rng(OS.hash(seed + '|' + k))); });
    v.n2 = OS.fillTask('{n}', OS.rng(OS.hash(seed + '|n2')));
    var r = OS.rng(OS.hash(seed + '|time'));
    v.time = pad(r.int(8, 17)) + ':' + r.pick(['00', '15', '30', '45']);
    return v;
  }
  function fill(tpl, v) { return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); }
  function kindOf(wf) {
    var per = wf && wf.manual && wf.manual.time ? String(wf.manual.time.per || '') : '';
    return per.replace(/\s+per\s+.*$/, '').replace(/^[\d.,]+\s+/, '').trim() || 'item';
  }
  function entryOf(ctx, wfId) {
    for (var i = 0; i < ctx.wfs.length; i++) if (ctx.wfs[i].wf.id === wfId) return ctx.wfs[i];
    return null;
  }
  function refFor(ctx, it, entry) {
    var kind = entry ? kindOf(entry.wf) : ctx.dept ? ctx.dept.name : 'work';
    var m = /\b([A-Z]{2,5})-(\d{4,6})\b/.exec(it.title);
    function fits(pre) {                       // "PN" fits "policy number", "CL" fits "claim": the letters appear in that order
      var word = (kind + ' number').toUpperCase().replace(/[^A-Z]/g, ''), at = 0;
      if (pre.charAt(0) !== word.charAt(0)) return false;
      for (var i = 0; i < pre.length; i++) { at = word.indexOf(pre.charAt(i), at) + 1; if (!at) return false; }
      return true;
    }
    if (m && fits(m[1])) return m[0];
    var pre = ctx.prefixes.filter(fits)[0] || ctx.orgPrefixes.filter(fits)[0] || initials2(kind);
    return pre + '-' + it.vals.n2;
  }

  function buildCtx(p) {
    var w = OS.world, org = w.org;
    var ctx = { world: w, person: p, now: Date.now(), dept: p.deptId ? w.deptById[p.deptId] || null : null };
    var sh = p.outside && w.stakeholderById ? w.stakeholderById[p.stakeholderId] : null;
    ctx.wfs = workflowsOf(org, p.roleId).filter(function (e) { return usable(e.wf); });
    var tools = (p.tools || []).filter(Boolean);
    ctx.sys = tools[0] || sysFromWf(ctx.wfs.length ? ctx.wfs[0].wf : null) || ((ctx.dept ? ctx.dept.name : p.title) + ' workspace');
    ctx.tabs = tools.slice(1, 4);
    ctx.company = p.outside ? (sh ? sh.name : 'Outside party') : org.company;
    ctx.prefixes = [];
    var count = {};
    (p.tasks || []).forEach(function (t) { var m, re = /\b([A-Z]{2,5})-\{n\}/g; while ((m = re.exec(t))) count[m[1]] = (count[m[1]] || 0) + 1; });
    ctx.prefixes = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
    var all = {};
    Object.keys(w.roles).forEach(function (id) { var raw = w.roles[id].raw; ((raw && raw.tasks) || []).forEach(function (t) { var m, re = /\b([A-Z]{2,5})-\{n\}/g; while ((m = re.exec(t))) all[m[1]] = (all[m[1]] || 0) + 1; }); });
    ctx.orgPrefixes = Object.keys(all).sort(function (a, b) { return all[b] - all[a]; });
    ctx.queue = buildQueue(ctx);
    return ctx;
  }

  /* "My queue": the person's own tasks as work items, plus the documents the role receives or sends */
  function buildQueue(ctx) {
    var p = ctx.person, w = ctx.world, items = [], seen = {};
    var R = OS.rng(OS.hash(w.org.id + '|' + p.roleId + '|' + p.seed + '|queue'));
    function item(tpl, src, key, wfId) {
      var seed = OS.hash(p.seed + '|' + key), v = genVals(seed);
      return { tpl: tpl, title: imperative(fill(tpl, v)), vals: v, seed: seed, src: src, wfId: wfId || null, score: wfId ? 3 : 0 };
    }
    function push(it) { if (items.length < 8 && !seen[it.title]) { seen[it.title] = 1; items.push(it); return true; } return false; }
    function docItem(e, f, i) {
      var inb = f.to === p.roleId, other = w.entity(inb ? f.from : f.to).title;
      return item((inb ? 'Review: ' : 'Prepare: ') + f.doc + (inb ? ' from ' : ' for ') + other, 'doc', 'd' + e.wf.id + i, e.wf.id);
    }
    function mine(f) { return f.from === p.roleId || f.to === p.roleId; }
    function has1(wfId) { return items.some(function (it) { return it.wfId === wfId; }); }
    var tasks = (p.tasks || []).slice(0, 6);
    tasks.forEach(function (t, i) { push(item(t, 'task', 't' + i)); });

    /* which workflow each task belongs to: the one whose name, documents and steps share most words with it */
    var wk = ctx.wfs.map(function (e) {
      return { id: e.wf.id, strong: keys(e.wf.name + ' ' + (e.wf.flows || []).map(function (f) { return f.doc; }).join(' ')), weak: keys((e.wf.manual.steps || []).join(' ') + ' ' + (e.wf.trigger || '')) };
    });
    items.forEach(function (it) {
      var ks = keys(it.tpl), best = null, bs = 0;
      wk.forEach(function (x) { var s = 0; for (var k in ks) s += x.strong[k] ? 2 : x.weak[k] ? 1 : 0; if (s > bs) { bs = s; best = x.id; } });
      if (bs >= 2) { it.wfId = best; it.score = bs; }
    });
    /* a workflow no task speaks of is in the queue as the document this role gets or sends in it */
    ctx.wfs.slice(0, 4).forEach(function (e) {
      if (has1(e.wf.id)) return;
      var fl = e.wf.flows || [], k = -1;
      fl.forEach(function (f, i) { if (f.from === p.roleId) k = i; });
      if (k < 0) fl.some(function (f, i) { if (f.to === p.roleId) { k = i; return true; } return false; });
      if (k >= 0) push(docItem(e, fl[k], k));
    });
    ctx.wfs.forEach(function (e) { (e.wf.flows || []).forEach(function (f, i) { if (items.length < 7 && mine(f)) push(docItem(e, f, i)); }); });
    tasks.forEach(function (t, i) { if (items.length < 6 && /\{(n|name|co|amt|bigamt)\}/.test(t)) { var it = item(t, 'task', 'r' + i), twin = items.filter(function (x) { return x.tpl === t; })[0]; it.wfId = twin ? twin.wfId : null; push(it); } });
    (ctx.dept && ctx.dept.meetings ? ctx.dept.meetings : []).forEach(function (m, i) { if (items.length < 6) push(item('Prepare: ' + m, 'meeting', 'm' + i)); });
    /* the role is near a workflow without being in its documents: one of its open tasks stands for it */
    ctx.wfs.slice(0, 3).forEach(function (e) {
      if (has1(e.wf.id)) return;
      var free = items.filter(function (it) { return !it.wfId && it.src === 'task'; });
      if (free.length) free[0].wfId = e.wf.id;
    });
    items = R.shuffle(items);
    var unit = ctx.wfs.length ? ctx.wfs[0].wf.manual.time.unit : 'h';
    var span = unit === 'min' ? [3, 200] : unit === 'days' ? [600, 20000] : [20, 4000];
    items.forEach(function (it, i) {
      if (!it.wfId && ctx.wfs.length) it.wfId = ctx.wfs[0].wf.id;
      it.index = i;
      it.age = Math.round(span[0] * Math.pow(span[1] / span[0], R()));
      it.status = R.pick(['In progress', 'In progress', 'Waiting', 'Due today', 'New']);
      it.ref = refFor(ctx, it, entryOf(ctx, it.wfId));
    });
    var byAge = items.slice().sort(function (a, b) { return a.age - b.age; });
    if (byAge.length) { byAge[0].status = 'New'; if (byAge.length > 3) byAge[byAge.length - 1].status = R.chance(0.55) ? 'Overdue' : 'Waiting'; }
    return items;
  }

  var MONEY = [['settlement', 'Settlement'], ['premium', 'Premium'], ['reserve', 'Reserve'], ['mortgage', 'Loan amount'], ['loan', 'Loan amount'], ['refund', 'Refund'], ['chargeback', 'Disputed amount'], ['invoice', 'Invoice total'], ['purchase order', 'Order value'], ['payment', 'Payment'], ['quote', 'Quote total'], ['pricing', 'Price'], ['price', 'Price'], ['budget', 'Budget'], ['payroll', 'Payroll'], ['salary', 'Salary'], ['billing', 'Invoice total'], ['fee', 'Fee'], ['revenue', 'Revenue'], ['cost', 'Cost'], ['credit', 'Credit'], ['charge', 'Charge'], ['amount', 'Amount']];
  /* an amount only where the work is plainly about money: the workflow or its document says so, or the task itself names a sum */
  function moneyLabel(wf, docName, title) {
    var head = (wf.name + ' ' + (docName || '')).toLowerCase(), body = ((wf.flows || []).map(function (f) { return f.doc; }).join(' ') + ' ' + (wf.manual.steps || []).join(' ')).toLowerCase(), i;
    for (i = 0; i < MONEY.length; i++) if (new RegExp('\\b' + MONEY[i][0]).test(head)) return MONEY[i][1];
    if (/€\d/.test(title || '')) { for (i = 0; i < MONEY.length; i++) if (new RegExp('\\b' + MONEY[i][0] + '(s|es)?\\b').test(body)) return MONEY[i][1]; return 'Amount'; }
    return '';
  }
  /* a name for the other side of a document: the colleague this person really exchanges it with, or an invented contact */
  function nameFor(ctx, refId, v, wfId, docName) {
    var w = ctx.world, p = ctx.person, sh = w.stakeholderById[refId];
    if (sh) return sh.kind === 'customer' && /compan|business|corporate|client|merchant|shipper|retailer|account|firm|employer|store|tenant|fleet/i.test(sh.name) ? v.co : v.name;
    var ids = w.workflows[wfId] ? w.workflows[wfId].flows : [];
    for (var i = 0; i < ids.length; i++) {
      var f = w.flows[ids[i]];
      if (f && f.doc === docName && (f.fromId === p.id || f.toId === p.id)) return w.people[f.fromId === p.id ? f.toId : f.fromId].name;
    }
    var ro = w.roles[refId];
    return ro && ro.people.length ? w.people[ro.people[0]].name : '';
  }
  function norm(a) { var s = a.reduce(function (x, y) { return x + y; }, 0) || 1, c = 0; return a.map(function (x) { var o = { w: x / s, cum: c / s }; c += x; return o; }); }

  /* one work item of the queue as a record of one workflow */
  function buildRecord(ctx, it, entry) {
    var w = ctx.world, p = ctx.person, wf = entry.wf, me = p.roleId, flows = wf.flows || [], v = it.vals, i;
    var pi = -1;
    flows.forEach(function (f, k) { if (f.from === me) pi = k; });                       // the last document this role sends
    if (pi < 0) for (i = 0; i < flows.length; i++) if (flows[i].to === me) { pi = i; break; }   // or the first it receives
    var involved = pi >= 0;
    if (pi < 0 && flows.length) pi = 0;
    var pf = pi >= 0 ? flows[pi] : null, kind = kindOf(wf), ref = refFor(ctx, it, entry);
    var rec = { wf: wf, entry: entry, item: it, kind: kind, ref: ref, pi: pi, involved: involved, plural: /^\s*[\d.,]+\s+\S/.test(String(wf.manual.time.per || '')), title: pf ? pf.doc : wf.name, what: pf ? pf.what || '' : '', trigger: wf.trigger || '' };

    rec.docs = flows.map(function (f, k) {
      return { i: k, doc: f.doc, what: f.what || '', from: f.from === me ? 'You' : w.entity(f.from).title, to: f.to === me ? 'You' : w.entity(f.to).title,
        rel: f.to === me ? 'in' : f.from === me ? 'out' : 'other', primary: k === pi, pages: 2 + OS.hash(it.seed + f.doc) % 9,
        thing: /(samples?|specimens?|totes?|parcels?|pallets?|cartons?|doses?|kits?|keys|loads?|lots?|batch(es)?|prototypes?|items?|cars?|vehicles?|calls?|handoffs?)$/i.test(f.doc) };   // handed over, not written
    });

    /* header fields */
    var cp = null;
    if (pf) {
      var other = pf.from === me ? pf.to : pf.to === me ? pf.from : pf.to;
      cp = { label: w.entity(other).title, value: nameFor(ctx, other, v, wf.id, pf.doc) };
    }
    var money = moneyLabel(wf, pf ? pf.doc : '', it.title), am = /€[\d.,]+M?/.exec(it.title), amount = am ? am[0].replace(/[.,]$/, '') : p.levelIdx <= 1 ? v.bigamt : v.amt;
    var unit = wf.manual.time.unit, opened = new Date(ctx.now - it.age * 60000);
    var due = new Date(opened.getTime() + (unit === 'min' ? 4 * 3600e3 : unit === 'days' ? 10 * 864e5 : 2 * 864e5));
    var left = due.getTime() - ctx.now, late = left < 0, hrs = Math.abs(left) / 3600e3;
    var rel = hrs < 1 ? (late ? 'just passed' : 'within the hour') : hrs < 36 ? Math.round(hrs) + ' h ' + (late ? 'late' : 'left') : Math.round(hrs / 24) + ' days ' + (late ? 'late' : 'left');
    rec.fields = [];
    if (cp) rec.fields.push({ label: cp.label, value: cp.value || 'Nobody in this seat yet' });
    rec.fields.push(money ? { label: money, value: amount } : { label: 'Priority', value: OS.hash(it.seed + 'pr') % 4 === 0 ? 'High' : 'Normal' });
    rec.fields.push({ label: 'Owner', value: p.name });
    rec.fields.push({ label: 'Opened', value: fmtDate(opened, true) });
    rec.fields.push({ label: 'Due', value: fmtDate(due, unit === 'min') + ', ' + rel, warn: late });
    rec.fields.push({ label: 'Hands-on time', value: '', clock: true });

    /* worksheet: one line per manual step */
    var inbound = rec.docs.filter(function (d) { return !d.primary && (d.rel === 'in' || d.i < pi); }), ni = 0;
    function matchDoc(text) {
      var ks = keys(text), best = -1, bs = 0;
      rec.docs.forEach(function (d) { var dk = keys(d.doc), s = 0; for (var k in dk) if (ks[k]) s++; if (s > bs) { bs = s; best = d.i; } });
      return best;
    }
    rec.rows = wf.manual.steps.map(function (s) {
      var ps = parseStep(s), r = { label: ps.label, items: ps.items, kind: ps.kind, text: s, doc: -1, val: '', blocks: 0 };
      if (rec.docs.length) {
        var m = matchDoc(s);
        var md = m >= 0 ? rec.docs[m] : null;
        if (r.kind === 'read') r.doc = md && !md.primary && (md.rel === 'in' || md.i < pi) ? m : inbound.length ? inbound[ni++ % inbound.length].i : -1;
        else if (r.kind === 'write') r.doc = md && md.rel === 'out' ? m : pi;
        else if (r.kind === 'send') r.doc = md && md.rel === 'out' ? m : -1;
      }
      if (!r.items.length && (r.kind === 'type' || r.kind === 'calc')) {
        if (money && /(amount|sum|total|price|premium|settlement|reserve|payment|refund|fee|cost|budget|credit|charge|deductible|balance|rent|discount)s?$/i.test(r.label)) r.val = amount;
        else if (/(date|deadline|eta|arrival time)s?$/i.test(r.label)) r.val = fmtDate(due);
        else if (cp && cp.value && /(name|caller|payee)s?$/i.test(r.label)) r.val = cp.value;
        else if (/(number|reference)s?$/i.test(r.label)) r.val = ref;
        else if (r.kind === 'type') r.blocks = 3 + OS.hash(s) % 3;
      }
      return r;
    });

    /* steps of both ways; with AI, each AI step fills its share of the same worksheet */
    var ai = wf.ai.steps.map(function (s) {
      return { by: s.by === 'human' ? 'human' : 'ai', text: s.text, rows: [], review: /approv|sign|review|check|confirm|decid|verif|edit|correct|validat|accept|reject|releas|authori|agree|final|judg|choos|select|sampl|audit|inspect|read/i.test(s.text) };
    }), aiIdx = [];
    ai.forEach(function (s, k) { if (s.by === 'ai') aiIdx.push(k); });
    rec.rows.forEach(function (r, ri) {
      r.aiStep = aiIdx.length ? aiIdx[Math.min(aiIdx.length - 1, Math.floor(ri * aiIdx.length / rec.rows.length))] : 0;
      ai[r.aiStep].rows.push(ri);
    });
    rec.firstAi = aiIdx.length ? aiIdx[0] : -1;
    rec.lastAi = aiIdx.length ? aiIdx[aiIdx.length - 1] : -1;
    rec.steps = { manual: rec.rows.map(function (r) { return { by: 'hand', text: r.text }; }), ai: ai };
    var KW = { read: 1.2, write: 1.5, type: 1.2, calc: 1, send: 0.7, 'do': 1 };
    var humans = ai.length - aiIdx.length;
    rec.weights = { manual: norm(rec.rows.map(function (r) { return KW[r.kind] || 1; })), ai: norm(ai.map(function (s) { return s.by === 'ai' && humans ? 0.05 : 1; })) };

    /* the comparison */
    var tm = wf.manual.time, ta = wf.ai.time, share = minutesOf(tm) > 0 ? OS.clamp(minutesOf(ta) / minutesOf(tm), 0.02, 1) : 1;
    rec.time = { manual: tm, ai: ta, share: share };
    rec.pct = wf.saving && isFinite(wf.saving.pct) ? wf.saving.pct : Math.round((1 - share) * 100);
    rec.week = wf.saving ? weekSentence(wf.saving.perWeek) : '';
    rec.tools = (wf.ai.tools || []).filter(Boolean);
    rec.basis = String(wf.basis || '').replace(/^\s*Estimates?\.\s*/i, '');
    rec.pain = wf.manual.pain || '';
    rec.summary = wf.ai.summary || '';
    rec.amount = money ? amount : '';
    rec.money = money;
    rec.cp = cp;

    /* what happened before the person opened it */
    var log = [{ at: fmtDate(opened, true), who: 'System', text: cap(kind) + ' ' + ref + ' opened' }], step = Math.max(1, Math.min(90, it.age / 4));
    rec.docs.filter(function (d) { return !d.primary && d.i < pi; }).slice(-2).forEach(function (d, k) {
      log.push({ at: fmtDate(new Date(opened.getTime() + (k + 1) * step * 60000), true), who: d.from, text: d.rel === 'in' ? d.doc + ' received' : d.doc + ' sent to ' + d.to });
    });
    log.push({ at: fmtDate(new Date(opened.getTime() + 3 * step * 60000), true), who: 'System', text: 'Assigned to ' + p.name });
    rec.log0 = log;
    return rec;
  }

  /* ================= state ================= */
  var el = null, dom = {}, ctx = null, st = null, bounds = { top: null, bottom: null, left: null, right: null };
  var raf = 0, lastTs = 0, prevFocus = null, overlayClosedAt = 0;

  function steps() { return st && st.rec ? st.rec.steps[st.mode] : []; }
  function reduced() { return OS.reducedMotion ? OS.reducedMotion() : false; }
  function hashOpt(k) {
    var out = null;
    String(root.location ? root.location.hash : '').replace(/^#/, '').split('&').forEach(function (kv) {
      var i = kv.indexOf('='), name = decodeURIComponent(i < 0 ? kv : kv.slice(0, i));
      if (name === k) out = i < 0 ? '1' : decodeURIComponent(kv.slice(i + 1));
    });
    return out;
  }
  function emitStep() {
    var n = steps().length;
    OS.bus.emit('laptop:step', { wfId: st.rec ? st.rec.wf.id : null, mode: st.mode, step: st.done ? -1 : st.step, count: n, done: !!st.done });
  }

  /* ================= html ================= */
  var PAUSE = '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8.500 5v14M15.500 5v14"/></svg>';
  var POINTER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 2.500l14.500 9-6.300 1.300 3.600 7-2.700 1.400-3.600-7.100L6 18.500z"/></svg>';
  function chromeHtml() {
    var p = ctx.person, lv = p.outside ? '' : ' lv-' + p.level;
    var tabs = '<span class="lp-tab is-on"><i class="lp-mark" aria-hidden="true">' + esc(initials2(ctx.sys)) + '</i><span>' + esc(ctx.sys) + '</span></span>' +
      ctx.tabs.map(function (t) { return '<span class="lp-tab"><span>' + esc(t) + '</span></span>'; }).join('');
    return '<div class="lp-tabs"><div class="lp-tabs__list" aria-label="Open on this screen">' + tabs + '</div><span class="lp-co">' + esc(ctx.company) + '</span></div>' +
      '<div class="lp-appbar"><span class="lp-app">' + esc(ctx.sys) + '</span>' +
      '<span class="lp-crumb">' + (ctx.dept ? '<span>' + esc(ctx.dept.name) + '</span>' : '') + '<span>My queue</span><span class="lp-crumb__ref num"></span></span>' +
      '<span class="lp-user" title="' + esc(p.name + ', ' + p.title) + '"><i class="lvdot' + lv + '"></i><span class="lp-user__n">' + esc(p.name) + '</span><span class="lp-user__t">' + esc(p.title) + '</span></span></div>';
  }
  function queueHtml() {
    var p = ctx.person;
    return '<header class="lp-ph"><span class="lp-ph__t">My queue</span><span class="lp-ph__n num">' + ctx.queue.length + ' open</span></header>' +
      '<p class="lp-who">' + esc(p.name) + ', ' + esc(p.title) + ' at ' + esc(ctx.company) + '</p>' +
      '<ul class="lp-q scroll">' + ctx.queue.map(function (it, i) {
        return '<li><button type="button" class="lp-qi" data-lp="item" data-k="' + i + '"><span class="lp-qi__top"><span class="lp-qi__ref num">' + esc(it.ref) + '</span><span class="lp-qi__age num">' + esc(fmtAge(it.age)) + '</span></span>' +
          '<span class="lp-qi__t">' + esc(it.title) + '</span><span class="lp-qi__st"></span></button></li>';
      }).join('') + '</ul>';
  }
  function recordHtml() {
    var r = st.rec, h = '';
    h += '<div class="lp-rec__scroll scroll"><div class="lp-now" aria-live="off"><span class="lp-now__k"></span><span class="lp-now__t"></span></div>';
    h += '<div class="lp-gate" hidden><span class="lp-gate__ico">' + icon('user', 16) + '</span><div class="lp-gate__body" role="status"><b class="lp-gate__t"></b><span class="lp-gate__s"></span></div><button type="button" class="lp-gate__btn" data-lp="approve">' + icon('check', 14) + '<span>Approve</span></button></div>';
    h += '<header class="lp-rhead"><div class="lp-rhead__top"><span class="lp-kind">' + esc(r.kind) + '</span><span class="lp-ref num">' + esc(r.ref) + '</span><span class="lp-status"></span></div>';
    h += '<h2 class="lp-title">' + esc(r.title) + '</h2>' + (r.what ? '<p class="lp-what">' + esc(r.what) + '</p>' : '') + '</header>';
    h += '<dl class="lp-fields">' + r.fields.map(function (f) {
      return '<div class="lp-f' + (f.clock ? ' lp-f--clock' : '') + (f.warn ? ' is-warn' : '') + '"><dt>' + esc(f.label) + '</dt><dd class="num">' + esc(f.value) + '</dd></div>';
    }).join('') + '</dl>';
    if (r.trigger) h += '<p class="lp-trig">' + icon('bolt', 13) + '<span><b>Starts when</b> ' + esc(lowerFirst(r.trigger)) + '</span></p>';
    h += '<div class="lp-cols"><section class="lp-ws"><h3 class="lp-h"><span>Work on ' + (r.plural ? 'these ' : 'this ') + esc(r.kind) + '</span><span class="lp-ws__n num"></span></h3><ol class="lp-rows">';
    h += r.rows.map(function (row, i) {
      var val = row.val ? '<span class="lp-val num" data-full="' + esc(row.val) + '"></span>' : row.blocks ? blocksHtml(row.blocks, i) : '';
      var its = row.items.length ? '<span class="lp-its">' + row.items.map(function (x, k) { return '<span class="lp-it"><i class="lp-tick"></i><span>' + esc(x) + '</span></span>'; }).join('') + '</span>' : '';
      return '<li class="lp-row" data-r="' + i + '" title="' + esc(row.text) + '"><i class="lp-row__mark"></i><div class="lp-row__main"><span class="lp-row__lab">' + esc(row.label) + '</span>' + val + its + '</div></li>';
    }).join('');
    h += '</ol></section><div class="lp-side">';
    if (r.docs.length) {
      h += '<section class="lp-docs"><h3 class="lp-h"><span>Documents</span><span class="num">' + r.docs.length + '</span></h3><ul>';
      var order = r.docs.slice().sort(function (a, b) { return (b.primary ? 1 : 0) - (a.primary ? 1 : 0) || a.i - b.i; });
      h += order.map(function (d) {
        return '<li><button type="button" class="lp-doc' + (d.primary ? ' is-primary' : '') + '" data-lp="doc" data-d="' + d.i + '" title="' + esc(d.what) + '">' + icon('doc', 14) +
          '<span class="lp-doc__name">' + esc(d.doc) + '</span><span class="lp-doc__who">' + esc(d.from) + ' to ' + esc(d.to) + '</span><span class="lp-doc__st"></span></button></li>';
      }).join('');
      h += '</ul></section>';
    }
    h += '<section class="lp-act"><h3 class="lp-h"><span>Activity</span></h3><ol class="lp-log"></ol></section></div></div></div>';
    h += '<aside class="lp-view" hidden></aside>';
    return h;
  }
  function lowerFirst(s) { s = String(s || ''); return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function blocksHtml(n, seed) {
    var h = '<span class="lp-blk" aria-hidden="true">';
    for (var i = 0; i < n; i++) h += '<i style="width:' + (14 + OS.hash('b' + seed + i) % 30) + 'px"></i>';
    return h + '</span>';
  }
  function notesHtml() {
    var p = ctx.person, day = (p.day || []).filter(Boolean), h = '<div class="lp-rec__scroll scroll lp-notes">';
    h += '<header class="lp-rhead"><div class="lp-rhead__top"><span class="lp-kind">Notes</span><span class="lp-ref num">' + esc(fmtDate(new Date(ctx.now))) + '</span></div>';
    h += '<h2 class="lp-title">' + (day.length ? 'My day' : 'On my plate') + '</h2>' + (p.about ? '<p class="lp-what">' + esc(p.about) + '</p>' : ctx.dept && ctx.dept.purpose ? '<p class="lp-what">' + esc(ctx.dept.name + ': ' + lowerFirst(ctx.dept.purpose)) + '</p>' : '') + '</header>';
    var lines = day.length ? day : ctx.queue.slice(0, 5).map(function (it) { return it.title; });
    h += '<ol class="lp-day">' + lines.map(function (s, i) { return '<li><span class="lp-day__n num">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>';
    if (p.pain) h += '<section class="lp-note"><h3 class="lp-h"><span>What slows me down</span></h3><p>' + esc(p.pain) + '</p></section>';
    if (ctx.dept && ctx.dept.meetings && ctx.dept.meetings.length) h += '<section class="lp-note"><h3 class="lp-h"><span>Meetings this week</span></h3><p>' + esc(ctx.dept.meetings.join(', ')) + '</p></section>';
    return h + '</div>';
  }
  function howHtml() {
    var r = st.rec, h = '';
    if (!r) {
      var p = ctx.person, a = p.ai;
      h += '<div class="lp-how__head"><span class="kicker">How this gets done</span><p class="lp-none">No documented workflow runs through this role, so there is nothing to play by hand and with AI. The notes show the day instead.</p></div>';
      h += '<div class="lp-how__scroll scroll">';
      if (a && typeof a.hours === 'number') {
        h += '<div class="lp-pot"><span class="kicker">What AI could take over <span class="lp-est">Estimate</span></span><div class="lp-pot__n"><b class="display num">' + esc(OS.fmtNum(a.hours)) + ' h</b><span>a week, ' + Math.round(a.hours / 40 * 100) + '% of a 40-hour week</span></div>';
        if (a.first) h += '<p class="lp-pot__f"><b>First:</b> ' + esc(lowerFirst(a.first)) + '</p>';
        h += '</div>';
      }
      return h + '</div>';
    }
    var e = r.entry, many = ctx.wfs.length > 1 || !entryOf(ctx, r.wf.id);
    var at = ctx.wfs.indexOf(e);
    h += '<div class="lp-how__head"><span class="kicker lp-how__k"><span>How this gets done</span>' + (at >= 0 && ctx.wfs.length > 1 ? '<span class="num">Workflow ' + (at + 1) + ' of ' + ctx.wfs.length + '</span>' : e.role === 'near' ? '<span>Team workflow</span>' : '') + '</span><div class="lp-pickwrap">';
    var inner = '<span class="lp-pick__name">' + esc(r.wf.name) + '</span>';
    h += many ? '<button type="button" class="lp-pick" data-lp="pick" aria-haspopup="listbox" aria-expanded="false" title="Pick another workflow">' + inner + icon('chevDown', 16) + '</button><div class="lp-menu scroll" role="listbox" aria-label="Workflows of this role, worst bottleneck first" hidden></div>' : '<div class="lp-pick lp-pick--one">' + inner + '</div>';
    h += '</div><div class="lp-ctl"><div class="seg lp-seg" role="group" aria-label="Way of working">' +
      '<button type="button" data-lp="mode" data-mode="manual" aria-pressed="false">' + icon('hand', 14) + '<span>By hand</span></button>' +
      '<button type="button" data-lp="mode" data-mode="ai" aria-pressed="false">' + icon('sparkle', 14) + '<span>With AI</span></button></div>' +
      '<button type="button" class="btn lp-play" data-lp="play"></button></div></div>';
    h += '<div class="lp-how__scroll scroll"><ol class="lp-steps"></ol><p class="lp-lede"></p><div class="lp-more">';
    if (r.tools.length) h += '<span class="kicker">Tools that do this today</span><div class="lp-tools">' + r.tools.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>';
    if (r.basis) h += '<p class="lp-basis"><span class="lp-est">Estimate</span> ' + esc(r.basis) + '</p>';
    h += '</div></div>';
    h += '<div class="lp-clock"><div class="lp-clock__h"><span class="kicker">Hands-on time per ' + esc(r.wf.manual.time.per || r.kind) + '</span>' + (r.week ? '' : '<span class="lp-est">Estimate</span>') + '<span class="lp-run num"></span></div><div class="lp-clock__g">' +
      '<span class="lp-t__lab">By hand</span><span class="lp-t__track"><i class="lp-t__fill lp-t__fill--hand"></i></span><span class="lp-t__val lp-t__val--hand num"></span>' +
      '<span class="lp-t__lab lp-t__lab--ai">With AI</span><span class="lp-t__track lp-t__track--ai"><i class="lp-t__saved"></i><i class="lp-t__fill lp-t__fill--ai"></i></span><span class="lp-t__val lp-t__val--ai num"></span>' +
      '<b class="lp-pct display num">' + (r.pct > 0 ? '-' : r.pct < 0 ? '+' : '') + Math.abs(r.pct) + '%</b></div>' +
      (r.week ? '<p class="lp-week">' + r.week + ' <span class="lp-est">Estimate</span></p>' : '') + '</div>';
    return h;
  }
  function menuHtml() {
    var cur = st.rec ? st.rec.wf.id : null, max = 0.1;
    ctx.wfs.forEach(function (e) { if (e.hours > max) max = e.hours; });
    return ctx.wfs.map(function (e, i) {
      var wf = e.wf, on = wf.id === cur;
      return '<button type="button" class="lp-opt' + (on ? ' is-on' : '') + '" role="option" aria-selected="' + (on ? 'true' : 'false') + '" data-lp="wf" data-wf="' + esc(wf.id) + '"><span class="lp-opt__n num">' + (i + 1) + '</span>' +
        '<span class="lp-opt__b"><span class="lp-opt__name">' + esc(wf.name) + '</span><span class="lp-opt__bar"><i style="width:' + Math.round(OS.clamp(e.hours / max, 0.04, 1) * 100) + '%"></i></span>' +
        '<span class="lp-opt__sub">' + esc(wf.saving && wf.saving.perWeek ? cap(String(wf.saving.perWeek).replace(/[\s.]+$/, '')) : OS.fmtTime(wf.manual.time) + ' by hand, ' + OS.fmtTime(wf.ai.time) + ' with AI') + (e.role === 'near' ? '. Team workflow' : '') + '</span></span>' +
        '<span class="lp-opt__h num">' + (e.hours ? '<b>' + esc(OS.fmtNum(e.hours)) + ' h</b><span>a week</span>' : '<b>' + (wf.saving ? '-' + wf.saving.pct + '%' : '') + '</b>') + '</span></button>';
    }).join('');
  }
  function stepsHtml() {
    var list = steps(), ai = st.mode === 'ai';
    return list.map(function (s, i) {
      return '<li class="lp-step" data-by="' + s.by + '"><button type="button" class="lp-step__btn" data-lp="step" data-i="' + i + '"><span class="lp-step__mark num">' + (ai ? icon(s.by === 'ai' ? 'sparkle' : 'user', 13) : i + 1) + '</span>' +
        '<span class="lp-step__body"><span class="lp-step__text">' + esc(s.text) + '</span>' + (ai ? '<span class="lp-step__by"></span>' : '') + '</span></button></li>';
    }).join('') + '<li class="lp-ptr" aria-hidden="true">' + POINTER + '</li>';
  }
  function viewHtml(v) {
    var r = st.rec, d = v.d >= 0 ? r.docs[v.d] : null, i, h = '';
    var tag = { read: 'Reading', write: 'Writing', draft: 'Drafted by AI', summary: 'Summary by AI', peek: 'Preview' }[v.mode];
    h += '<header class="lp-view__h">' + icon(v.mode === 'summary' ? 'sparkle' : 'doc', 14) + '<b>' + esc(v.mode === 'summary' ? r.ref : d.doc) + '</b><span class="lp-view__tag">' + tag + '</span>' +
      (v.mode === 'peek' ? '<button type="button" class="lp-view__x" data-lp="unpeek" aria-label="Close the preview">' + icon('close', 14) + '</button>' : '') + '</header><div class="lp-view__b">';
    if (v.mode === 'summary') {
      var facts = [];
      if (r.cp && r.cp.value) facts.push([r.cp.label, r.cp.value]);
      if (r.amount) facts.push([r.money, r.amount]);
      var read = r.docs.filter(function (x) { return !x.primary && (x.rel === 'in' || x.i < r.pi); }).length;
      if (read) facts.push(['Documents', read + ' read']);
      facts.push(['Open points', String(1 + OS.hash(r.ref) % 3)]);
      h += '<dl class="lp-sum">' + facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd class="num">' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>';
    } else {
      h += '<p class="lp-view__meta">' + esc(d.from) + ' to ' + esc(d.to) + '</p>' + (d.what ? '<p class="lp-view__what">' + esc(d.what) + '</p>' : '');
    }
    h += '<div class="lp-lines">';
    var n = v.mode === 'summary' ? 3 : 6, seed = OS.hash((d ? d.doc : 'sum') + r.ref);
    for (i = 0; i < n; i++) h += '<i style="width:' + (i === n - 1 ? 38 + seed % 30 : 78 + (seed >> (i * 3)) % 22) + '%"></i>';
    h += '<span class="lp-band"></span></div></div><footer class="lp-view__f num"></footer>';
    return h;
  }

  /* ================= mounting ================= */
  function mount() {
    var p = ctx.person;
    el = D.createElement('div');
    el.className = 'lp' + (hashOpt('laptopanim') === '0' ? ' lp--still' : '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Laptop of ' + p.name + ', ' + p.title);
    el.innerHTML = '<div class="lp-scrim"></div><div class="lp-device"><div class="lp-lid"><i class="lp-cam"></i>' +
      '<button type="button" class="lp-close" data-lp="close" aria-label="Close the laptop and return to the building" title="Close the laptop (Esc)"><span>Close</span>' + icon('close', 14) + '</button>' +
      '<div class="lp-screen" tabindex="-1">' + chromeHtml() +
      '<div class="lp-ptabs" role="tablist" aria-label="Parts of the screen">' + [['queue', 'Queue'], ['record', 'Record'], ['steps', 'Steps']].map(function (t) {
        return '<button type="button" role="tab" class="lp-ptab" data-lp="tab" data-tab="' + t[0] + '" aria-selected="false">' + t[1] + '</button>';
      }).join('') + '<span class="lp-user" title="' + esc(p.name + ', ' + p.title) + '"><i class="lvdot' + (p.outside ? '' : ' lv-' + p.level) + '"></i><span class="lp-user__n">' + esc(p.name) + '</span></span></div>' +
      '<div class="lp-panes"><section class="lp-pane lp-queue" aria-label="My queue">' + queueHtml() + '</section><section class="lp-pane lp-rec" aria-label="Selected work item"></section><section class="lp-pane lp-how" aria-label="How this gets done"></section></div>' +
      '</div></div><div class="lp-base"><i></i></div></div>';
    D.body.appendChild(el);
    D.body.classList.add('is-laptop');
    dom = { device: el.querySelector('.lp-device'), screen: el.querySelector('.lp-screen'), queue: el.querySelector('.lp-queue'), rec: el.querySelector('.lp-rec'), how: el.querySelector('.lp-how'),
      qi: [].slice.call(el.querySelectorAll('.lp-qi')), crumb: el.querySelector('.lp-crumb__ref') };
    el.addEventListener('click', onClick);
    root.addEventListener('resize', layout);
    D.addEventListener('keydown', onKey, true);
    D.addEventListener('pointerdown', onOutside, true);
    setTab(st.tab);
    layout();
  }
  function q(sel, base) { return (base || el).querySelector(sel); }
  function qa(sel, base) { return [].slice.call((base || el).querySelectorAll(sel)); }

  /* (re)build the record and the steps pane for the current work item and workflow */
  function renderWork() {
    var r = st.rec;
    st.view = null; st.peek = -1; st.logKey = '';
    dom.rec.innerHTML = r ? recordHtml() : notesHtml();
    dom.how.innerHTML = howHtml();
    el.classList.toggle('lp--notes', !r);
    dom.crumb.textContent = r ? r.ref : 'Notes';
    dom.qi.forEach(function (b, i) { var on = i === st.item; b.classList.toggle('is-sel', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (dom.qi[st.item]) ensureVisible(q('.lp-q'), dom.qi[st.item].parentNode, 6);
    dom.recScroll = q('.lp-rec__scroll', dom.rec);
    if (!r) { dom.steps = null; paintQueue(); return; }
    dom.rows = qa('.lp-row', dom.rec).map(function (li) {
      return { li: li, val: q('.lp-val', li), blk: qa('.lp-blk > i', li), its: qa('.lp-it', li) };
    });
    dom.docs = {};
    qa('.lp-doc', dom.rec).forEach(function (b) { dom.docs[b.getAttribute('data-d')] = { b: b, st: q('.lp-doc__st', b) }; });
    dom.status = q('.lp-status', dom.rec); dom.gate = q('.lp-gate', dom.rec); dom.view = q('.lp-view', dom.rec); dom.log = q('.lp-log', dom.rec);
    dom.wsN = q('.lp-ws__n', dom.rec); dom.fclock = q('.lp-f--clock dd', dom.rec); dom.nowK = q('.lp-now__k', dom.rec); dom.nowT = q('.lp-now__t', dom.rec);
    dom.menu = q('.lp-menu', dom.how); dom.pick = q('button.lp-pick', dom.how); dom.play = q('.lp-play', dom.how); dom.lede = q('.lp-lede', dom.how);
    dom.stepsBox = q('.lp-steps', dom.how); dom.howScroll = q('.lp-how__scroll', dom.how);
    dom.fillHand = q('.lp-t__fill--hand', dom.how); dom.fillAi = q('.lp-t__fill--ai', dom.how); dom.saved = q('.lp-t__saved', dom.how);
    dom.valHand = q('.lp-t__val--hand', dom.how); dom.valAi = q('.lp-t__val--ai', dom.how); dom.clock = q('.lp-clock', dom.how);
    dom.trackAi = q('.lp-t__track--ai', dom.how); dom.run = q('.lp-run', dom.how);
    renderMode();
  }
  /* the steps list belongs to the mode */
  function renderMode() {
    var r = st.rec;
    if (!r) return;
    el.setAttribute('data-mode', st.mode);
    qa('[data-lp="mode"]', dom.how).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === st.mode ? 'true' : 'false'); });
    dom.lede.innerHTML = st.mode === 'ai' ? (r.summary ? icon('sparkle', 13) + '<span>' + esc(r.summary) + '</span>' : '') : (r.pain ? icon('clock', 13) + '<span>' + esc(r.pain) + '</span>' : '');
    dom.stepsBox.innerHTML = stepsHtml();
    dom.steps = qa('.lp-step', dom.stepsBox).map(function (li) { return { li: li, by: q('.lp-step__by', li), mark: q('.lp-step__mark', li) }; });
    dom.ptr = q('.lp-ptr', dom.stepsBox);
    dom.howScroll.scrollTop = 0;
    st.lastStep = -2;
    paint();
  }

  /* ================= painting: everything that depends on the step and how far into it we are ================= */
  function setTxt(node, v) { if (node && node._t !== v) { node._t = v; node.textContent = v; } }
  function setCls(node, cls, on) { on = !!on; var k = '_c' + cls; if (node && node[k] !== on) { node[k] = on; node.classList.toggle(cls, on); } }
  function setAttr(node, a, v) { var k = '_a' + a; if (node && node[k] !== v) { node[k] = v; node.setAttribute(a, v); } }
  function ensureVisible(box, node, padPx, padBottom) {
    if (!box || !node) return;
    var b = box.getBoundingClientRect(), n = node.getBoundingClientRect();
    if (padBottom == null) padBottom = padPx;
    if (n.top < b.top + padPx) box.scrollTop += n.top - b.top - padPx;
    else if (n.bottom > b.bottom - padBottom) box.scrollTop += Math.min(n.bottom - b.bottom + padBottom, n.top - b.top - padPx);
    if (n.left < b.left + padPx) box.scrollLeft += n.left - b.left - padPx;
    else if (n.right > b.right - padPx) box.scrollLeft += n.right - b.right + padPx;
  }
  function paintQueue() {
    ctx.queue.forEach(function (it, i) {
      var node = dom.qi[i]; if (!node) return;
      var s = it.status, sel = i === st.item && st.rec;
      if (sel) s = st.statusText || 'In progress';
      var tag = q('.lp-qi__st', node);
      setTxt(tag, s);
      setAttr(tag, 'data-s', sel ? (st.statusKind || '') : s === 'Overdue' ? 'warn' : s === 'Waiting' ? 'later' : '');
    });
  }
  function paint() {
    var r = st.rec;
    if (!r || !dom.steps) return;
    var list = steps(), n = list.length, ai = st.mode === 'ai', done = !!st.done, i = done ? n : st.step;
    var active = !done && i >= 0 && i < n, t = active ? st.t : 0;
    if (reduced() && active) t = t >= 1 ? 1 : MID;
    var cur = active ? list[i] : null, human = !!cur && cur.by === 'human';
    var u = OS.clamp((t - 0.12) / 0.74, 0, 1);            // by hand: how far the work of this step has got
    var aiHit = t >= 0.45, approved = t >= 0.84;           // with AI: the moment the fields land, the moment the person approves

    /* steps list */
    dom.steps.forEach(function (s, k) {
      var isDone = done || k < i || (k === i && ai && (list[k].by === 'ai' ? aiHit && t >= 0.9 : approved));
      var isOn = active && k === i && !isDone;
      setCls(s.li, 'is-done', isDone); setCls(s.li, 'is-active', isOn); setCls(s.li, 'is-wait', isOn && human);
      if (isOn) s.li.firstChild.setAttribute('aria-current', 'step'); else s.li.firstChild.removeAttribute('aria-current');
      if (s.by) setTxt(s.by, list[k].by === 'ai' ? (isDone ? 'Done by AI' : isOn ? 'AI is working' : 'AI') : (isDone ? 'Done by a person' : isOn ? (list[k].review ? 'Review and approve' : 'Waiting for a person') : 'A person'));
    });
    var showPtr = active && (!ai || human);
    setCls(dom.ptr, 'is-on', showPtr);
    setCls(dom.ptr, 'is-click', showPtr && (ai ? approved : t >= 0.88));
    if (showPtr) { var top = dom.steps[i].li.offsetTop; if (dom.ptr._y !== top) { dom.ptr._y = top; dom.ptr.style.transform = 'translateY(' + top + 'px)'; } }
    if (st.lastStep !== i) {
      st.lastStep = i;
      if (active) { ensureVisible(dom.howScroll, dom.steps[i].li, 8); }
      else if (done) dom.howScroll.scrollTop = 0;
    }

    /* worksheet */
    var doneRows = 0, activeRow = -1, rowState = [];
    r.rows.forEach(function (row, k) {
      var s = 'todo', p = 0;
      if (done) s = 'done';
      else if (!ai) { if (k < i) s = 'done'; else if (k === i && active) { s = t >= 0.88 ? 'done' : 'active'; p = u; } }
      else if (i >= 0) { if (row.aiStep < i || (row.aiStep === i && (list[i].by === 'ai' ? aiHit : approved))) s = 'done'; else if (row.aiStep === i) { s = 'active'; p = 0; } }
      rowState.push(s);
      if (s === 'done') doneRows++;
      if (s === 'active') activeRow = k;
      var d = dom.rows[k], byAi = ai && s !== 'todo';
      setCls(d.li, 'is-done', s === 'done'); setCls(d.li, 'is-active', s === 'active'); setCls(d.li, 'is-ai', byAi);
      var parts = row.items.length + (row.val || row.blocks ? 1 : 0), got = s === 'done' ? parts : Math.floor(p * parts + 0.001);
      d.its.forEach(function (node, x) { setCls(node, 'is-done', s === 'done' || x < got); setCls(node, 'is-cur', s === 'active' && !ai && x === got); });
      if (d.val) {
        var full = row.val, frac = s === 'done' ? 1 : s === 'active' && !ai ? OS.clamp(p * 1.15, 0, 1) : 0;
        setTxt(d.val, full.slice(0, Math.round(full.length * frac)));
        setCls(d.val, 'is-typing', s === 'active' && !ai);
      }
      if (d.blk.length) {
        var nb = s === 'done' ? d.blk.length : s === 'active' && !ai ? Math.round(p * d.blk.length) : 0;
        d.blk.forEach(function (b, x) { setCls(b, 'is-in', x < nb); });
        setCls(d.blk[0].parentNode, 'is-typing', s === 'active' && !ai);
      }
    });
    setTxt(dom.wsN, doneRows + ' of ' + r.rows.length + (ai && doneRows ? ' by AI' : ''));

    /* status, gate */
    var gate = active && ai && human && !approved;
    var review = human && cur.review;
    var status = done ? (ai ? 'Done with AI' : 'Done by hand') : !active ? 'In progress' : ai ? (human ? (approved ? (review ? 'Approved' : 'Done') : review ? 'Needs review' : 'With a person') : 'AI is working') : 'In progress';
    var sk = done ? 'ok' : gate ? 'gate' : active && ai && !human ? 'ai' : '';
    st.statusText = status; st.statusKind = sk;
    setTxt(dom.status, status); setAttr(dom.status, 'data-s', sk);
    setCls(dom.gate, 'is-on', active && ai && human);
    setCls(dom.gate, 'is-ok', active && ai && human && approved);
    if (active && ai && human) {
      if (dom.gate.hidden) dom.gate.hidden = false;
      setTxt(q('.lp-gate__t', dom.gate), review ? (approved ? 'Approved' : 'Review and approve') : approved ? 'Done by a person' : 'Stays with a person');
      setTxt(q('.lp-gate__s', dom.gate), cur.text);
      setTxt(q('.lp-gate__btn span', dom.gate), review ? 'Approve' : 'Done');
    } else if (!dom.gate.hidden) dom.gate.hidden = true;

    /* documents */
    r.docs.forEach(function (d) {
      var node = dom.docs[d.i]; if (!node) return;
      var linked = [], x, on = false, all = true, kind = '';
      for (x = 0; x < r.rows.length; x++) if (r.rows[x].doc === d.i) { linked.push(x); kind = kind || r.rows[x].kind; if (rowState[x] === 'active') on = true; if (rowState[x] !== 'done') all = false; }
      all = all && linked.length > 0;
      var txt, c = '';
      if (d.primary) {
        if (done) { txt = d.rel === 'in' ? 'Done' : d.thing ? 'Handed over' : 'Sent'; c = 'ok'; }
        else if (gate) { txt = review ? 'Needs review' : 'With a person'; c = 'gate'; }
        else if (on) { txt = ai ? (d.thing ? 'AI is working' : 'AI is drafting') : d.thing ? 'Working' : 'Writing'; c = ai ? 'ai' : 'on'; }
        else if (all || (ai && i > r.lastAi && i >= 0)) { txt = d.thing ? 'Ready' : ai ? 'Drafted by AI' : 'Draft'; c = ai ? 'ai' : 'ok'; }
        else txt = d.rel === 'in' ? 'Received' : 'To do';
      } else if (on) { txt = ai ? (d.thing ? 'AI is checking' : 'AI is reading') : kind === 'send' ? 'Sending' : d.thing ? 'In hand' : 'Open'; c = ai ? 'ai' : 'on'; }
      else if (all) { txt = ai ? (d.thing ? 'Checked by AI' : 'Read by AI') : kind === 'send' ? 'Sent' : d.thing ? 'Checked' : 'Read'; c = ai ? 'ai' : 'ok'; }
      else if (d.rel === 'in' || d.i < r.pi) txt = d.rel === 'in' ? 'Received' : 'On file';
      else { txt = 'Later'; c = 'later'; }
      setTxt(node.st, txt); setAttr(node.st, 'data-s', c);
      setCls(node.b, 'is-on', on || st.peek === d.i);
    });

    /* the open document */
    var v = null;
    if (active && !ai) {
      var row = r.rows[i];
      if (t < 0.88 && row.doc >= 0 && !r.docs[row.doc].thing && (row.kind === 'read' || row.kind === 'write')) v = { mode: row.kind, d: row.doc, p: u };
    } else if (active && ai && r.pi >= 0) {
      if (!r.docs[r.pi].thing && (i > r.lastAi || (i === r.lastAi && aiHit))) v = { mode: 'draft', d: r.pi, p: 1 };
      else if (r.firstAi >= 0 && (i > r.firstAi || (i === r.firstAi && aiHit))) v = { mode: 'summary', d: -1, p: 1 };
    }
    if (!v && !active && st.peek >= 0 && r.docs[st.peek]) v = { mode: 'peek', d: st.peek, p: 1 };
    var key = v ? v.mode + v.d : '';
    if (key !== (st.view || '')) {
      st.view = key;
      if (v) { dom.view.innerHTML = viewHtml(v); dom.view.setAttribute('data-m', v.mode); dom.view.hidden = false; dom.lines = qa('.lp-lines > i', dom.view); dom.band = q('.lp-band', dom.view); dom.viewF = q('.lp-view__f', dom.view); }
      else dom.view.hidden = true;
    }
    if (v) {
      var nl = dom.lines.length, doc = v.d >= 0 ? r.docs[v.d] : null;
      if (v.mode === 'write') {
        var shown = Math.max(1, Math.ceil(v.p * nl));
        dom.lines.forEach(function (ln, x) { setCls(ln, 'is-off', x >= shown); setCls(ln, 'is-last', x === shown - 1); });
        setTxt(dom.viewF, 'Line ' + shown + ' of ' + nl + ', typed by hand');
      } else if (v.mode === 'read') {
        var at = Math.min(nl - 1, Math.floor(v.p * nl));
        if (dom.band._i !== at) { dom.band._i = at; dom.band.style.transform = 'translateY(' + (at * 100) + '%)'; }
        setTxt(dom.viewF, 'Page ' + Math.min(doc.pages, 1 + Math.floor(v.p * doc.pages)) + ' of ' + doc.pages + ', read line by line');
      } else setTxt(dom.viewF, v.mode === 'draft' ? 'Written in seconds. A person still reads it.' : v.mode === 'summary' ? 'Read from the documents on file' : doc ? doc.pages + ' pages' : '');
    }

    /* keep the line being worked on in sight: clear of the banner on top and of a document docked at the bottom */
    var rowKey = activeRow + '|' + key + '|' + (active && ai && human);
    if (st.lastRow !== rowKey) {
      st.lastRow = rowKey;
      var size = el.getAttribute('data-size'), now = dom.nowK ? dom.nowK.parentNode : null;
      if (activeRow >= 0) ensureVisible(dom.recScroll, dom.rows[activeRow].li, 10 + (dom.gate.hidden ? 0 : dom.gate.offsetHeight) + (size === 'narrow' && now ? now.offsetHeight : 0), 12 + (v && el.getAttribute('data-rec') === '1' ? dom.view.offsetHeight + 10 : 0));
      else if (!active && !done) dom.recScroll.scrollTop = 0;
    }

    /* activity log */
    var doneSteps = done ? n : Math.max(0, i) + (active && ai && (cur.by === 'ai' ? aiHit && t >= 0.9 : approved) ? 1 : 0);
    if (!active && !done) doneSteps = 0;
    var lk = st.mode + doneSteps;
    if (lk !== st.logKey) {
      st.logKey = lk;
      var rows = r.log0.slice();
      for (var s2 = 0; s2 < doneSteps && s2 < n; s2++) rows.push({ at: 'Now', who: !ai ? 'You' : list[s2].by === 'ai' ? 'AI' : 'A person', text: list[s2].text, by: !ai ? 'hand' : list[s2].by });
      dom.log.innerHTML = rows.reverse().slice(0, 9).map(function (e) {
        return '<li' + (e.by ? ' data-by="' + e.by + '"' : '') + '><span class="lp-log__at num">' + esc(e.at) + '</span><span class="lp-log__who">' + esc(e.who) + '</span><span class="lp-log__t">' + esc(e.text) + '</span></li>';
      }).join('');
    }

    /* the clock: two bars on one scale */
    var W = r.weights[st.mode], frac = done ? 1 : active ? W[i].cum + W[i].w * OS.clamp(st.t, 0, 1) : -1;
    var tm = r.time.manual, ta = r.time.ai, share = r.time.share, running = frac >= 0 && !done;
    var handW = !ai && frac >= 0 ? frac : 1, aiW = (ai && frac >= 0 ? frac : 1) * share;
    var hw = Math.round(handW * 1000) / 10 + '%', aw = Math.round(aiW * 1000) / 10 + '%';
    if (dom.fillHand._w !== hw) { dom.fillHand._w = hw; dom.fillHand.style.width = hw; }
    if (dom.fillAi._w !== aw) { dom.fillAi._w = aw; dom.fillAi.style.width = aw; }
    if (!dom.trackAi._s) { dom.trackAi._s = 1; dom.trackAi.style.setProperty('--lp-share', Math.round(share * 1000) / 10 + '%'); }
    var total = ai ? ta : tm, runTxt = running ? fmtElapsed(total.value * frac, total.unit) + ' of ' + OS.fmtTime(total) : '';
    setTxt(dom.valHand, OS.fmtTime(tm)); setTxt(dom.valAi, OS.fmtTime(ta));
    setTxt(dom.run, runTxt);
    setCls(dom.clock, 'is-hand', !ai && running); setCls(dom.clock, 'is-ai', ai && running); setCls(dom.clock, 'is-final', done && ai);
    setTxt(dom.fclock, running ? runTxt : OS.fmtTime(total) + (ai ? ' with AI' : ' by hand'));

    /* the caption that stands in for the steps pane on a phone */
    setTxt(dom.nowK, (ai ? 'With AI' : 'By hand') + (active ? ', step ' + (i + 1) + ' of ' + n : done ? ', done in ' + OS.fmtTime(total) : ', ' + n + ' steps') + (running ? ' · ' + runTxt : ''));
    setTxt(dom.nowT, active ? cur.text : done ? (ai ? 'Saves ' + Math.abs(r.pct) + '% of the hands-on time. Estimate.' : (r.pain || '')) : (ai ? r.summary : r.pain) || '');

    /* transport */
    var playing = st.run === 'play';
    if (dom.play._p !== playing) { dom.play._p = playing; dom.play.innerHTML = playing ? PAUSE + '<span>Pause</span>' : icon('play', 13) + '<span>Play</span>'; dom.play.setAttribute('aria-label', playing ? 'Pause the steps' : 'Play the steps'); }
    paintQueue();
  }

  /* ================= the player ================= */
  function durOf(s) { return s.by === 'hand' ? T_HAND : s.by === 'ai' ? T_AI : T_HUMAN; }
  function goStep(i, t) {
    var changed = st.step !== i || st.done;
    st.step = i; st.t = t == null ? 0 : t; st.done = false;
    if (changed) emitStep();
  }
  function finish() {
    st.done = true; st.step = -1; st.t = 0;
    emitStep();
    if (st.loop) { st.run = 'hold'; st.wait = st.mode === 'ai' ? HOLD_AI : HOLD_HAND; }
    else { st.run = 'stopped'; arm(REARM); }
  }
  function tick(dt) {
    if (!st) return;
    if (st.run === 'idle') {
      st.wait -= dt;
      if (st.wait <= 0) { st.loop = true; st.run = 'play'; st.peek = -1; goStep(0, 0); paint(); }
      return;
    }
    if (st.run === 'hold') {
      st.wait -= dt;
      if (st.wait <= 0) { st.mode = st.mode === 'ai' ? 'manual' : 'ai'; st.done = false; st.step = -1; renderMode(); st.run = 'play'; goStep(0, 0); paint(); }
      return;
    }
    if (st.run !== 'play') return;
    var list = steps();
    if (!list.length) { st.run = 'stopped'; return; }
    if (st.done || st.step < 0) goStep(0, 0);
    st.t += dt / durOf(list[st.step]);
    if (st.t >= 1) { if (st.step >= list.length - 1) finish(); else goStep(st.step + 1, 0); }
    paint();
  }
  function frame(ts) {
    raf = 0;
    if (!el || !st) return;
    var dt = lastTs ? Math.min(120, ts - lastTs) : 16;
    lastTs = ts;
    tick(dt);
    if (st && st.run !== 'stopped') raf = root.requestAnimationFrame(frame);
  }
  function wake() { if (!raf && el && st && st.run !== 'stopped' && root.requestAnimationFrame) { lastTs = 0; raf = root.requestAnimationFrame(frame); } }
  /* start by itself after a quiet while */
  function arm(delay) {
    if (!st || !st.autoOk || !st.rec) return;
    st.loop = false; st.run = 'idle'; st.wait = delay;
    wake();
  }
  function halt() { if (st) { st.loop = false; st.run = 'stopped'; } }

  function pickItemFor(wfId) {
    var best = -1;
    ctx.queue.forEach(function (it, i) { if (it.wfId === wfId && (best < 0 || it.score > ctx.queue[best].score)) best = i; });
    if (best < 0 && ctx.queue.length) {                                                  // no work item of that kind in the queue: the last one becomes it
      best = ctx.queue.length - 1;
      var it = ctx.queue[best], e = findEntry(wfId);
      it.wfId = wfId; it.ref = refFor(ctx, it, e);
      var b = dom.qi && dom.qi[best]; if (b) q('.lp-qi__ref', b).textContent = it.ref;
    }
    return best;
  }
  /* a workflow of this role, or any workflow of the organization when the caller asks for one by id */
  function findEntry(wfId) {
    var e = entryOf(ctx, wfId);
    if (e) return e;
    var w = ctx.world.workflows && ctx.world.workflows[wfId];
    if (w && usable(w.wf)) return { wf: w.wf, deptId: w.deptId, hours: 0, pct: w.wf.saving ? w.wf.saving.pct : 0, role: 'near' };
    var found = null;
    (ctx.world.org.departments || []).forEach(function (d) { (d.workflows || []).forEach(function (wf) { if (wf.id === wfId && usable(wf)) found = { wf: wf, deptId: d.id, hours: 0, pct: wf.saving ? wf.saving.pct : 0, role: 'near' }; }); });
    return found;
  }
  function showWf(wfId, itemIdx, quiet) {
    var e = wfId ? findEntry(wfId) : null;
    if (wfId && !e) return false;
    if (!e && ctx.wfs.length) {
      var home = ctx.wfs.filter(function (x) { return x.deptId === ctx.person.deptId; });
      e = home.filter(function (x) { return x.role === 'does'; })[0] || home[0] || ctx.wfs[0];
    }
    closeMenu();
    if (!e) { st.rec = null; st.item = ctx.queue.length ? 0 : -1; st.step = -1; st.done = false; renderWork(); return true; }
    st.item = itemIdx != null ? itemIdx : pickItemFor(e.wf.id);
    st.rec = buildRecord(ctx, ctx.queue[st.item] || { title: '', vals: genVals(ctx.person.seed), seed: ctx.person.seed, age: 60 }, e);
    st.step = -1; st.t = 0; st.done = false; st.lastRow = -2;
    renderWork();
    if (!quiet) emitStep();
    return true;
  }
  function setModeInner(mode) {
    mode = mode === 'ai' ? 'ai' : 'manual';
    if (!st.rec) { st.mode = mode; return; }
    var changed = st.mode !== mode;
    st.mode = mode; st.step = -1; st.t = 0; st.done = false; st.peek = -1;
    renderMode();
    if (changed) emitStep();
  }

  /* ================= layout ================= */
  function layout() {
    if (!el) return;
    var vw = root.innerWidth, vh = root.innerHeight, phone = vw < 560, b = bounds;
    var m = phone ? 6 : 12;
    var top = b.top != null ? b.top : phone ? 6 : 10, left = b.left != null ? b.left : m, right = b.right != null ? b.right : m;
    var bottom = b.bottom != null ? b.bottom : Math.round(vh * (phone ? 0.42 : 0.36));
    var aw = Math.max(240, vw - left - right), ah = Math.max(220, vh - top - bottom), w = Math.min(aw, MAX_W);
    var s = dom.device.style;
    s.left = Math.round(left + (aw - w) / 2) + 'px'; s.top = Math.round(top) + 'px'; s.width = Math.round(w) + 'px'; s.height = Math.round(ah) + 'px';
    el.style.setProperty('--lp-bottom', Math.round(top + ah) + 'px');
    var size = phone || w < 540 ? 'narrow' : w < 900 ? 'mid' : 'wide';
    var rec1 = size !== 'wide' || w * 0.96 - 18 - 232 - 336 < 540 ? '1' : '2';      // the record body in one column or two
    if (el.getAttribute('data-size') !== size || el.getAttribute('data-rec') !== rec1) { el.setAttribute('data-size', size); el.setAttribute('data-rec', rec1); if (st) { st.lastStep = -2; st.lastRow = -2; } }
    el.classList.toggle('lp--short', ah < 400);
    if (st && st.rec && dom.steps) paint();
  }
  function setTab(tab) {
    st.tab = tab === 'queue' || tab === 'steps' ? tab : 'record';
    el.setAttribute('data-tab', st.tab);
    qa('.lp-ptab').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === st.tab ? 'true' : 'false'); });
    if (st.rec && dom.steps) { st.lastStep = -2; st.lastRow = -2; paint(); }
  }

  /* ================= input ================= */
  function openMenu() {
    if (!dom.menu || !dom.pick) return;
    dom.menu.innerHTML = menuHtml();
    dom.menu.hidden = false;
    dom.pick.setAttribute('aria-expanded', 'true');
    st.menu = true;
    var on = q('.lp-opt.is-on', dom.menu) || q('.lp-opt', dom.menu);
    if (on && el.contains(D.activeElement)) try { on.focus(); } catch (e) { /* ignore */ }
  }
  function closeMenu() {
    if (!st || !st.menu) return;
    st.menu = false;
    if (dom.menu) dom.menu.hidden = true;
    if (dom.pick) dom.pick.setAttribute('aria-expanded', 'false');
  }
  function onOutside(e) { if (st && st.menu && dom.menu && !dom.menu.contains(e.target) && !(dom.pick && dom.pick.contains(e.target))) closeMenu(); }
  function uiMode(mode) {
    halt(); setModeInner(mode);
    if (st.rec) { st.run = 'play'; goStep(0, 0); paint(); wake(); }
  }
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-lp]') : null;
    if (!t || !el.contains(t)) return;
    var a = t.getAttribute('data-lp');
    if (a === 'close') L.close();
    else if (a === 'mode') uiMode(t.getAttribute('data-mode'));
    else if (a === 'play') { if (st.run === 'play') { halt(); paint(); } else { st.loop = false; st.run = 'play'; st.peek = -1; if (st.done || st.step < 0) goStep(0, 0); paint(); wake(); } }
    else if (a === 'step') { halt(); st.peek = -1; goStep(+t.getAttribute('data-i'), MID); paint(); }
    else if (a === 'pick') { if (st.menu) closeMenu(); else openMenu(); }
    else if (a === 'wf') { var had = dom.pick; halt(); showWf(t.getAttribute('data-wf')); arm(1200); if (had && dom.pick) try { dom.pick.focus(); } catch (err) { /* ignore */ } }
    else if (a === 'item') { var k = +t.getAttribute('data-k'), it = ctx.queue[k]; if (it && k !== st.item) { if (st.rec) { halt(); showWf(it.wfId, k); arm(REARM); } else { st.item = k; dom.qi.forEach(function (b, x) { b.classList.toggle('is-sel', x === k); }); } } if (el.getAttribute('data-size') === 'narrow' && st.rec) setTab('record'); }
    else if (a === 'doc') { if (st.run !== 'play') { var d = +t.getAttribute('data-d'); halt(); if (st.step >= 0 && !st.done) { st.step = -1; emitStep(); } st.peek = st.peek === d ? -1 : d; paint(); } }
    else if (a === 'unpeek') { st.peek = -1; paint(); }
    else if (a === 'tab') setTab(t.getAttribute('data-tab'));
    else if (a === 'approve') { if (st.step >= 0 && st.t < 0.84) { st.t = 0.84; paint(); } }
  }
  function stepBy(d) {
    var n = steps().length;
    if (!n) return;
    halt(); st.peek = -1;
    var i = st.done ? (d > 0 ? n - 1 : n - 1) : st.step + d;
    if (st.step < 0 && !st.done) i = d > 0 ? 0 : n - 1;
    goStep(OS.clamp(i, 0, n - 1), MID);
    paint();
  }
  function onKey(e) {
    if (!el || !st || e.metaKey || e.ctrlKey || e.altKey) return;
    var tg = e.target && e.target.tagName, inside = el.contains(D.activeElement), k = e.key;
    if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (k === 'Escape') {
      if ((OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen()) || Date.now() - overlayClosedAt < 80) return;
      if (st.menu) { closeMenu(); if (dom.pick) try { dom.pick.focus(); } catch (err) { /* ignore */ } e.preventDefault(); e.stopPropagation(); return; }
      if (inside || !D.activeElement || D.activeElement === D.body || D.activeElement.tagName === 'CANVAS') { e.preventDefault(); e.stopPropagation(); L.close(); }
      return;
    }
    if (!inside) return;
    if (st.menu && (k === 'ArrowDown' || k === 'ArrowUp')) {
      var opts = qa('.lp-opt', dom.menu), at = opts.indexOf(D.activeElement), to = opts[OS.clamp(at + (k === 'ArrowDown' ? 1 : -1), 0, opts.length - 1)];
      if (to) to.focus();
      e.preventDefault(); return;
    }
    if (k === 'ArrowDown' || k === 'ArrowRight') { stepBy(1); e.preventDefault(); e.stopPropagation(); }
    else if (k === 'ArrowUp' || k === 'ArrowLeft') { stepBy(-1); e.preventDefault(); e.stopPropagation(); }
    else if ((k === 'm' || k === 'M') && st.rec) { uiMode(st.mode === 'ai' ? 'manual' : 'ai'); e.preventDefault(); e.stopPropagation(); }
  }

  /* ================= public ================= */
  L.open = function (personId, opts) {
    opts = opts || {};
    var w = OS.world, p = w && w.people ? w.people[personId] : null;
    if (!p || !D) return false;
    if (el && ctx && ctx.person === p) {
      if (opts.wfId) L.show(opts.wfId);
      if (opts.mode) L.setMode(opts.mode);
      return true;
    }
    if (el) L.close();
    ctx = buildCtx(p);
    st = { mode: (opts.mode || hashOpt('laptopmode')) === 'ai' ? 'ai' : 'manual', step: -1, t: 0, done: false, run: 'stopped', loop: false, wait: 0, rec: null, item: -1, tab: 'record',
      autoOk: opts.auto !== false, peek: -1, menu: false };
    prevFocus = D.activeElement;
    mount();
    var want = opts.wfId || hashOpt('laptopwf');
    if (!want || !showWf(want, null, true)) showWf(null, null, true);
    OS.bus.emit('laptop:opened', { id: p.id });
    if (D.fonts && D.fonts.ready && D.fonts.ready.then) D.fonts.ready.then(function () {
      if (!el || !st) return;
      if (dom.qi[st.item]) ensureVisible(q('.lp-q'), dom.qi[st.item].parentNode, 6);
      st.lastStep = -2; st.lastRow = -2;
      if (st.rec) paint();
    });
    if (opts.focus !== false && !D.body.classList.contains('is-shadowing')) try { dom.screen.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    arm(IDLE);
    return true;
  };
  L.close = function () {
    if (!el) return;
    halt();
    if (raf && root.cancelAnimationFrame) root.cancelAnimationFrame(raf);
    raf = 0;
    el.removeEventListener('click', onClick);
    root.removeEventListener('resize', layout);
    D.removeEventListener('keydown', onKey, true);
    D.removeEventListener('pointerdown', onOutside, true);
    var inside = el.contains(D.activeElement);
    el.parentNode.removeChild(el);
    el = null; dom = {}; ctx = null; st = null;
    D.body.classList.remove('is-laptop');
    if (inside && prevFocus && prevFocus.focus && D.contains(prevFocus)) try { prevFocus.focus(); } catch (e) { /* gone */ }
    prevFocus = null;
    OS.bus.emit('laptop:closed', {});
  };
  L.isOpen = function () { return !!el; };
  L.show = function (wfId) {
    if (!el) return false;
    halt();
    var ok = showWf(wfId);
    arm(REARM);
    return ok;
  };
  L.setMode = function (mode) {
    if (!el) return;
    halt(); setModeInner(mode); arm(REARM);
  };
  /* highlight step i of the current mode: the steps before it are done, it is under way. -1 for none; past the last one shows everything done */
  L.step = function (i) {
    if (!el || !st.rec) return;
    var n = steps().length;
    halt(); st.peek = -1;
    i = Math.round(+i);
    if (!(i >= 0)) { var had = st.step >= 0 || st.done; st.step = -1; st.t = 0; st.done = false; if (had) emitStep(); }
    else if (i >= n) { var was = st.done; st.done = true; st.step = -1; st.t = 0; if (!was) emitStep(); }
    else goStep(i, MID);
    paint();
    arm(REARM);
  };
  L.play = function () {
    if (!el || !st.rec) return;
    st.loop = false; st.run = 'play'; st.peek = -1;
    if (st.done || st.step < 0) goStep(0, 0);
    paint(); wake();
  };
  L.pause = function () { if (!el) return; halt(); if (st.rec) paint(); };
  L.setBounds = function (b) {
    b = b || {};
    ['top', 'bottom', 'left', 'right'].forEach(function (k) { if (k in b) bounds[k] = b[k] == null || !isFinite(b[k]) ? null : Math.max(0, +b[k]); });
    layout();
  };
  L.state = function () {
    if (!el) return null;
    return { id: ctx.person.id, wfId: st.rec ? st.rec.wf.id : null, mode: st.mode, step: st.done ? -1 : st.step, count: steps().length, playing: st.run === 'play', done: !!st.done, auto: st.run === 'idle' || st.loop };
  };
  /* test hook: run the clock by hand, in small slices, as the animation loop would */
  L.advance = function (ms) { for (var left = +ms || 0; left > 0 && st; left -= 40) tick(Math.min(40, left)); if (st && st.rec) paint(); };
  L._model = function (personId) { var p = OS.world.people[personId]; if (!p) return null; var c = buildCtx(p); c.records = c.wfs.map(function (e) { var k = -1; c.queue.forEach(function (it, i) { if (k < 0 && it.wfId === e.wf.id) k = i; }); return buildRecord(c, c.queue[k < 0 ? 0 : k], e); }); return c; };
  L._words = { imperative: imperative, parseStep: parseStep, baseOfIng: baseOfIng };

  if (OS.bus) {
    OS.bus.on('overlay:closed', function () { overlayClosedAt = Date.now(); });
    OS.bus.on('world:built', function () {
      if (el) L.close();
      if (!D) return;
      var pid = hashOpt('laptop'), role = hashOpt('laptoprole'), w = OS.world;
      if (pid == null && !role) return;
      var id = pid != null && pid !== '' && w.people[+pid] ? +pid : role && w.roles[role] && w.roles[role].people.length ? w.roles[role].people[0] : -1;
      if (id < 0) return;
      root.setTimeout(function () {
        if (OS.world !== w || !L.open(id)) return;
        var s = hashOpt('laptopstep');
        if (s != null) L.step(+s);
      }, 0);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
