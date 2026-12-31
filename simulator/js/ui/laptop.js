/* Cutaway: what the person being shadowed works with (OS.Laptop).
   Two kinds of view behind one surface, chosen by the job:
     'screen'  their computer. The job decides which one (setupOf): an office laptop with a browser, a desk monitor with
               windows over each other, a wide monitor with two pages side by side, a laptop with a dock, two monitors, a counter
               terminal, a tablet (a tough one on the floor) or a clinical workstation. On it five to eight programs from the
               tools the role really uses: system of record, mail, chat, calendar or rota or dock plan, spreadsheet, document,
               dashboard, board, code, portal, softphone, map, pictures and so on. Every one opens and can be clicked around in.
               Where there is no room for a machine (a phone) the same programs show in one plain window.
     'hands'   a job done with the hands and equipment: no computer. The scene stays visible and a compact work sheet docks at
               the side where the person does not stand: the job in hand, what they hold, and the device they carry, if any.
   Beside either one stands the lesson: how the job gets done by hand and with AI, step by step. A step plays in the program
   where it happens ("email the customer" opens the mail with the draft); what has no program of its own plays in the system
   of record. All of it is generated from the dataset. Invented values (references, names, amounts, dates) come from a
   seeded random and stay the same for the same person. How a job sits, writes and decides: setupOf, firstTab, voiceOf, dashKind.

   OS.Laptop.open(personId, { wfId, mode, auto, focus, tab })   close()   isOpen()
   OS.Laptop.show(wfId)   setMode('manual' | 'ai')   step(i)   play()   pause()
   OS.Laptop.tab(id)                                       brings a tab to the front and returns the id of the front tab; tabs() lists them
   OS.Laptop.setBounds({ top, bottom, left, right })       pixels kept free on each side; null puts a side back to its default
   OS.Laptop.insets()                                      pixels of each side a 'hands' work sheet covers, for the camera
   OS.Laptop.state()      { id, kind, tab, wfId, mode, step, count, playing, done, auto } or null
   OS.Laptop.kindOf(person)   'screen' or 'hands', from the data alone (also runs in node). A 'hands' view sets body.is-watch next to body.is-laptop
   Events: laptop:opened { id }, laptop:closed {}, laptop:step { wfId, mode, step, count, done }, laptop:tab { tab, kind, name, by: 'visitor' | 'step' }
   Test hooks: OS.Laptop.advance(ms) runs the clock by hand; _model(personId) and _screens(personId, wfId) give the content without a
   browser; the hash options laptop=<personId>, laptoprole=<roleId>, laptopwf, laptopmode, laptopstep, laptoptab open the laptop
   in a given state after the world is built; laptopanim=0 switches the opening animation off, for headless screenshots. */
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

  /* ================= names without brands =================
     The data names the real products a role works with. A screen here shows what a program is for: no product name, no logo.
     PLAIN holds the whole names, PLAIN_IN what is cut from the end ("Claims register in Excel"), PLAIN_AT what is cut from the
     start ("SAP S/4HANA bills of materials"). REAL_NAMES = true brings the names of the data back. */
  var REAL_NAMES = false, plainOf = {}, PLAIN = {};
  ('Excel=Spreadsheet|Google Sheets=Spreadsheet|Word=Documents|Google Docs=Documents|PowerPoint=Slides|Google Slides=Slides|think-cell=Chart builder|PowerPoint with think-cell=Slides with chart builder|PowerPoint with the firm template=Slides with the firm template|Outlook=Mail|Gmail=Mail|Outlook calendar=Calendar|Google Calendar=Calendar|Outlook room calendar=Room calendar|Teams=Team chat|Slack=Team chat|Teams chat=Team chat|Teams admin center=Chat admin center|Google Meet=Video calls|' +
    'Word with Litera Check=Documents with proofreading|Word with Litera Compare=Document comparison|Litera Compare=Document comparison|Word with tracked changes=Draft with tracked changes|Adobe Acrobat=PDF reader|DocuSign=E-signatures|Litera Foundation=Matter experience|Litera Transact=Closing room|Harvey workflow builder=Drafting workflows|Ironclad=Contract workflow|Kira=Contract review|Microsoft PowerScribe One=Radiology dictation|' +
    'Instagram and TikTok=Social accounts|Intercom Fin=Support assistant|Intercom Fin reports=Support assistant reports|PagerDuty=On-call alerts|Paradox chat assistant=Applicant chat|Jira=Issue board|Linear=Issue board|Linear roadmap=Product roadmap|Linear tickets=Tickets|Jira tickets=Tickets|Productboard=Product ideas|LaunchNotes=Release notes|symplr Time and Scheduling=Time and scheduling|' +
    'Claude Code=Coding assistant|Code editor with Claude Code=Code editor with assistant|Cursor=Code editor|Databricks=Data notebooks|Databricks SQL editor=SQL editor|Datadog=Service monitoring|Datadog logs=Service logs|GitHub=Code repository|GitHub Actions=Build pipeline|GitHub insights=Repository insights|Google BigQuery=Data warehouse|Snowflake=Data warehouse|Guidewire Studio=Policy system editor|PolicyCenter test environment=Policy test environment|Epic build environment=Chart build environment|Hex=Analysis notebook|Semgrep=Code scanner|Sentry=Error tracker|Snyk=Dependency scanner|incident.io=Incident console|Vanta=Compliance checks|Stripe Billing=Subscription billing|Microsoft Entra admin center=Identity admin center|Microsoft Purview=Data protection center|Microsoft 365 Copilot=Office assistant|' +
    'Figma=Design files|Canva=Design templates|Adobe Illustrator=Illustration editor|Adobe Photoshop=Photo editor|Adobe GenStudio for Performance Marketing=Ad studio|Dovetail=User research notes|Visio=Diagram editor|PTC Creo=3D design|PTC Windchill=Product data|PTC ServiceMax=Field service|PTC ServiceMax on a tablet=Service tablet|Siemens Opcenter APS=Production scheduling|Siemens Opcenter X Quality=Quality system|IBM Maximo=Maintenance system|IBM Maximo on a tablet=Maintenance tablet|Kinaxis Maestro=Supply planning|Tacton CPQ=Quote configurator|' +
    'Guidewire ClaimCenter=Claims system|Guidewire ClaimCenter payments=Claim payments|Guidewire ClaimCenter reports=Claims reports|Guidewire PolicyCenter=Policy system|Guidewire BillingCenter=Premium billing|ClaimCenter document inbox=Claims document inbox|WTW Radar=Pricing model|Verisk ClaimSearch=Industry claims search|Tractable estimates=Photo estimates|' +
    'Fenergo CLM=Client onboarding|Temenos user administration=Core banking users|Murex MX.3=Treasury system|Moody\'s Lending Suite=Credit analysis|Pega Smart Investigate=Payment investigations|Visa Resolve Online and Mastercom=Card dispute portals|ICE Encompass=Mortgage system|Regnology Reporting Hub=Regulatory reporting|Regnology Risk Hub=Risk reporting|BlackLine=Account reconciliation|Swift messaging=Payment messaging|Swift messaging and archive=Payment messaging and archive|NICE Actimize X-Sight=Alert management|NICE Actimize X-Sight cases=Alert cases|Glia Banker=Customer chat console|Glia reporting=Chat reporting|NICE CXone reporting=Contact center reporting|NICE CXone wallboard=Contact center wallboard|' +
    'Epic ASAP=Emergency chart|Epic Beaker=Lab system|Epic OpTime=Operating room record|Epic Resolute=Patient billing|Epic Resolute dashboards=Billing dashboards|Epic Willow Inpatient=Pharmacy system|Epic Willow Inpatient verification queue=Order verification queue|Epic Payer Platform=Payer platform|Epic access audit log=Chart access audit log|Epic ASAP tracking board=ED tracking board|Epic OpTime schedule=OR schedule|Epic OpTime scheduling=OR scheduling|Epic MyChart messages=Patient messages|Epic Rover handheld=Ward handheld|CellaVision=Blood cell viewer|Solventum 360 Encompass=Medical coding|CoverMyMeds=Prior authorizations|Surescripts Medication History=Medication history|Waystar=Claims clearinghouse|Waystar clearinghouse=Claims clearinghouse|Verisma request queue=Records request queue|Aidoc aiOS worklist flags=AI worklist flags|Aidoc aiOS override report=AI override report|' +
    'Aderant Expert Sierra=Practice management|Aderant Expert Sierra dashboards=Practice dashboards|Aderant Expert Sierra reports=Practice reports|Aderant BillBlast=E-billing|Aderant Milana=Court docketing|Aderant Onyx=Billing guideline check|iManage Work=Document management|iManage Work admin console=Document admin console|Relativity=Document review|Opus 2=Case management|Intapp Conflicts=Conflicts check|Intapp DealCloud=Deal register|Intapp Intake=Client intake|Intapp Terms=Engagement terms|Intapp Time=Time entry|Westlaw=Legal research|Lexis+=Case law search|LexisNexis CaseMap+=Case facts|' +
    'Kantata=Project accounting|Kantata reports=Project reports|Kantata approvals=Project approvals|AlphaSense=Market research search|Loopio=Proposal library|Pigment=Financial planning|Workday Adaptive Planning=Financial planning|Power BI=Business reports|Looker Studio dashboards=Report dashboards|' +
    'SAP S/4HANA=ERP system|SAP S/4HANA reports=ERP reports|SAP S/4HANA Finance=Finance ledger|SAP Ariba=Sourcing system|SAP Digital Manufacturing reports=Manufacturing reports|SAP Digital Manufacturing terminal=Manufacturing terminal|SAP Extended Warehouse Management=Warehouse management|NetSuite=ERP system|NetSuite reports=ERP reports|Oracle Transportation Management=Transport management|Manhattan Active Warehouse Management=Warehouse management|Manhattan Active WM activity export=Warehouse activity export|CargoWise=Freight system|' +
    'Salesforce=CRM|Salesforce reports=CRM reports|Salesforce forecast=Sales forecast|Salesforce Financial Services Cloud=Client CRM|Salesforce Agentforce=Service agent console|HubSpot=Marketing automation|HubSpot dashboards=Marketing dashboards|Gainsight=Customer success|Gong=Call insights|Gong Engage sequences=Outreach sequences|LinkedIn=Professional network|LinkedIn Recruiter=Candidate search|Zendesk=Helpdesk|Zendesk Guide=Help center articles|Zendesk dashboards=Helpdesk dashboards|Gorgias dashboards=Helpdesk dashboards|' +
    'ServiceNow=IT service desk|Workday=HR system|Workday HCM=HR system|Workday Recruiting=Recruiting|Ashby=Recruiting|Ashby scorecards=Interview scorecards|Google Analytics=Web analytics|Google Ads=Search ads|Google Ads and LinkedIn Ads=Search and social ads|Google Ads and Search Ads 360=Search ads manager|Meta Ads Manager=Social ads manager|Klaviyo=Email campaigns|Shopify admin=Online store admin|Shopify order admin=Online orders|Shopify analytics=Online store analytics|Akeneo Product Cloud=Product information|' +
    'Fleetio=Fleet maintenance|Autorola Fleet Monitor=Fleet remarketing monitor|Geotab fault codes=Vehicle fault codes|INDICATA Market Tracker=Used-car market tracker|RateGain Rev-AI=Revenue management|RateGain Rev-AI forecast=Revenue forecast|Renthub RhAI=Damage and fines|UVeye or ProovStation scan viewer=Vehicle scan viewer|UVeye or ProovStation scan results=Vehicle scan results').split('|').forEach(function (x) { var i = x.indexOf('='); PLAIN[x.slice(0, i)] = x.slice(i + 1); });
  var PLAIN_IN = /\s+(?:in|on) (?:Excel(?: and PDF)?|Word|PowerPoint|Outlook|Gmail|Google (?:Sheets|Docs|Slides)|InDesign|Jira|iManage Work|Epic OpTime)\b|\s*\(Manhattan Active WM\)/g;
  var PLAIN_AT = /^(?:Epic(?: Resolute| Willow Inpatient| Grand Central| OpTime| ASAP)?|SAP S\/4HANA|NetSuite|Salesforce|ServiceNow|Kantata|nCino|Temenos|Guidewire PolicyCenter|Guidewire ClaimCenter|NICE CXone|Glia|Gong|Word|Excel|PTC Windchill|INDICATA|Geotab or Zubie|Geotab|Waystar|CargoWise|Jira|Power BI|GitHub|Databricks|Looker Studio|Carta Healthcare|Decagon|Feedzai|FloQast|Loopio|Pigment|RateHighway|Verra Mobility|OPENLANE|Fleetio|BlackLine|Gorgias|Aderant Expert Sierra) (?=[a-z])/;
  function plain(n) { if (ownCo()) return n;
    if (REAL_NAMES || !n) return n;
    if (plainOf[n]) return plainOf[n];
    var o = PLAIN[n] || n.replace(PLAIN_IN, '').replace(PLAIN_AT, '');
    return (plainOf[n] = PLAIN[o] || cap(o));
  }
  /* the same inside a sentence or a list: what is left of product names in the words of a program */
  var IN_TEXT = [['(?:Guidewire )?ClaimCenter', 'the claims system'], ['(?:Guidewire )?PolicyCenter', 'the policy system'], ['(?:SAP S\\/4HANA|SAP|NetSuite)', 'the ERP system'], ['Salesforce', 'the CRM'], ['Epic(?= chart)', 'the'], ['Epic(?= [a-z])', 'the chart'], ['Excel', 'a spreadsheet'], ['PowerPoint', 'slides'], ['think-cell', 'the chart builder'], ['Outlook', 'mail'], ['(?:Microsoft )?Teams(?= (?:chat|call|message))', 'team'], ['Google Ads', 'search ads'], ['Meta Ads', 'social ads'], ['Google', 'the search engine'],
    ['LinkedIn', 'the professional network'], ['ServiceNow', 'the service desk'], ['Slack', 'team chat'], ['GitHub', 'the code repository'], ['Jira', 'the issue board'], ['Zendesk', 'the helpdesk'], ['Shopify', 'the online store'], ['Manhattan Active(?: WM)?', 'the warehouse system'], ['Power BI', 'the business reports'], ['(?:iOS|IOS)', 'mobile web'], ['Android', 'app']].map(function (x) { return [new RegExp('\\b(?:the )?' + x[0] + '\\b', 'g'), x[1]]; });
  function plainText(h) { if (REAL_NAMES || ownCo()) return h; for (var i = 0; i < IN_TEXT.length; i++) if (h.search(IN_TEXT[i][0]) >= 0) h = h.replace(IN_TEXT[i][0], IN_TEXT[i][1]); return h; }
  function nm(t) { return t.shown || (t.shown = plain(t.name)); }

  /* ================= a company somebody mapped themselves (org.exact) =================
     These are real people. The screens show what was entered about them and nothing else: their steps, papers, programs and
     day, and who gives what to whom. Outside parties keep the name they were given, there are no amounts and no made-up
     colleagues, customers or figures, and the panel beside the screen says that this is an example. */
  function ownCo() { return !!(OS.world && OS.world.org && OS.world.org.exact); }
  var SOFT = /software|program|system|\bapps?\b|portal|online|web ?sites?|database|excel|spread ?sheet|\bcad\b|\bcrm\b|\berp\b|calendar|mail|\bword\b|teams|slack|list\b/i;
  var THING = /\b(?:van|truck|lorry|cars?|bikes?|bicycle|trailer|forklift|laser|saw|drill|hammer|screwdriver|workbench|bench|ladder|tablet|laptop|computer|notebook|notepad|diary|papers?|forms?|phone|telephone|mobile|radio|camera|caliper|gauge|tape|knife|knives|oven|stove|mixer|grill|fryer|machines?|press|lathe|router|tools?|toolbox|keys?|pens?|pencil|folders?|binders?|calculator|till|scale|scales|scissors|needle|iron|brush|hands?|whiteboard|blackboard|board|terminal|printer|scanner|vacuum|mop|crane|pump|gloves|uniform)\b/i;
  function isProgram(t) { return SOFT.test(t) || !(THING.test(t) || PHYSICAL.test(t)); }
  function ownName(id, no) { var w = OS.world, s = w.stakeholderById[id], r = w.roles[id]; return s ? s.name : r && r.people.length ? w.people[r.people[0]].name : no ? '' : w.entity(id).title; }
  function ownFlows(c) { var me = c.person.roleId, out = [], seen = {}; c.wfs.slice(0, 6).forEach(function (e) { (e.wf.flows || []).forEach(function (f, i) { var d = f.to === me ? 'in' : f.from === me ? 'out' : ''; if (!d || seen[d + f.doc + e.wf.id]) return; seen[d + f.doc + e.wf.id] = 1; out.push({ e: e, f: f, i: i, d: d }); }); }); return out; }
  /* the fields of a work item: only what the workflow says */
  function ownData(c, it) {
    var e = entryOf(c, it.wfId) || c.wfs[0], me = c.person.roleId, m = null, fl, inn, out; if (!e) return { f: [], t: null };
    fl = e.wf.flows || []; inn = fl.filter(function (f) { return f.to === me; })[0]; out = fl.filter(function (f) { return f.from === me; }).pop();
    e.wf.manual.steps.some(function (s) { m = /\(([^()]+)\)\s*$/.exec(s); return !!m; });
    return { f: [['Workflow', e.wf.name], ['Starts', String(e.wf.trigger || '').replace(/[\s.]+$/, '')], ['Comes from', inn ? ownName(inn.from) : ''], ['Goes to', out ? ownName(out.to) : ''], ['Paper', out ? out.doc : inn ? inn.doc : ''], ['Program', m ? m[1] : ''], ['By hand', OS.fmtTime(e.wf.manual.time)]].filter(function (x) { return x[1]; }), t: null };
  }
  var MAPNOTE = { name: 'Company map', first: 'Company map', role: 'Automatic message', out: false, sys: true, kind: 'system' };
  function ownMails(c) {
    var p = c.person, inb = [], sent = [], t = c.now - 7 * 6e4;
    ownFlows(c).forEach(function (x) {
      var f = x.f, it = itemsOf(c, x.e.wf.id)[0] || spare(c, x.e.wf.id, 'mail' + x.i), k = contactOf(c, x.d === 'in' ? f.from : f.to, it, x.e.wf.id, f.doc), thing = thingDoc(f.doc);
      if (!k.name) return;
      (x.d === 'in' ? inb : sent).push({ who: k, subj: f.doc, body: [(x.d === 'in' ? 'Hello ' + firstOf(p.name) : 'Hello' + (k.out ? '' : ' ' + k.first)) + ',', f.doc + ': ' + low(String(f.what || '').replace(/\s+$/, '')), 'It belongs to "' + x.e.wf.name + '".', 'Kind regards\n' + (x.d === 'in' ? k.name : p.name)], att: thing ? [] : [{ doc: f.doc, wfId: x.e.wf.id, d: x.i, what: f.what || '', pages: 1 }], ref: it.ref });
    });
    if (!inb.length) inb.push({ who: MAPNOTE, subj: sent.length ? 'Nothing comes in yet' : 'No papers entered yet', body: ['For ' + p.name + ' the map does not say yet what comes in, and from whom.', 'Add what this person gets and gives. It then shows up here.'], att: [], ref: '', sys: true });
    inb.forEach(function (m, i) { m.id = 'i' + i; m.at = t; m.unread = false; t -= 47 * 6e4; }); t = c.now - 33 * 6e4;
    sent.forEach(function (m, i) { m.id = 's' + i; m.at = t; m.unread = false; t -= 71 * 6e4; });
    return { inbox: inb, sent: sent, unread: 0 };
  }
  function ownChats(c) {
    var p = c.person, me = asContact(p), t = c.now - 130 * 6e4, msgs = [];
    ownFlows(c).slice(0, 8).forEach(function (x) { var k = contactOf(c, x.f.from, { vals: genVals(1) }, x.e.wf.id, x.f.doc); if (k.out || !k.name) return; msgs.push({ me: x.d === 'out', who: x.d === 'out' ? me : k, text: x.f.doc + ' for "' + x.e.wf.name + '": done.', at: t }); t += 13 * 6e4; });
    if (!msgs.length) msgs.push({ me: false, who: MAPNOTE, text: 'The map does not say yet what this person gets and gives. Add it, and it shows up here.', at: t });
    return [{ id: 'c0', name: slug(c.dept ? c.dept.name : 'team'), sub: c.dept ? c.dept.name : c.company, msgs: msgs, unread: 0 }];
  }
  /* a dashboard without invented results: what this team does, how long it takes by hand, and the estimate with AI */
  function ownDash(a) {
    var c = ctx, top = c.person.levelIdx === 0, D = c.world.org.departments.filter(function (d) { return top || (c.dept && d.id === c.dept.id); }), P = c.world.people.filter(function (x) { return !x.outside && (top || x.deptId === c.person.deptId); }), L = [], max = 1, steps = 0, ai = 0;
    D.forEach(function (d) { (d.workflows || []).forEach(function (w) { if (!usable(w)) return; L.push(w); max = Math.max(max, minutesOf(w.manual.time)); steps += w.manual.steps.length; ai += w.ai.steps.filter(function (s) { return s.by === 'ai'; }).length; }); });
    L.sort(function (x, y) { return minutesOf(y.manual.time) - minutesOf(x.manual.time); });
    function tile(t, v) { return '<div><span>' + t + '</span><b class="num">' + v + '</b><em>from the company map</em></div>'; }
    return dashTop(a, '<span class="db-sub">' + (top ? 'All teams' : 'This team') + '</span>') + '<div class="db-body scroll"><div class="db-kpi">' + tile('People', P.length) + tile('Workflows', L.length) + tile('Steps by hand', steps) + tile('Steps AI could take', ai) + '</div>' +
      '<section class="db-c db-c--w db-c--t"><h3>Time by hand, and the estimate with AI</h3><table class="so-t num"><thead><tr><th>Workflow</th><th>Starts</th><th class="r">By hand</th><th class="r">With AI</th></tr></thead><tbody>' + (L.length ? L.slice(0, 12).map(function (w) { return '<tr><td><b>' + esc(w.name) + '</b><i class="db-own" style="width:' + Math.round(minutesOf(w.manual.time) / max * 100) + '%"></i></td><td>' + esc(brief(String(w.trigger || '').replace(/[\s.]+$/, ''), 40)) + '</td><td class="r">' + esc(OS.fmtTime(w.manual.time)) + '</td><td class="r">' + esc(OS.fmtTime(w.ai.time)) + '</td></tr>'; }).join('') : '<tr><td colspan="4">No workflow has been entered yet.</td></tr>') + '</tbody></table></section>' +
      '<section class="db-c db-c--w db-c--t"><h3>Who is in it</h3><table class="so-t"><thead><tr><th>Name</th><th>Job</th></tr></thead><tbody>' + P.slice(0, 14).map(function (x) { return '<tr><td><b>' + esc(x.name) + '</b></td><td>' + esc(x.title) + '</td></tr>'; }).join('') + '</tbody></table></section></div>';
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
    v.seed = seed; if (ownCo()) { v.name = v.co = 'Customer'; v.amt = v.bigamt = ''; }
    return v;
  }
  function fill(tpl, v) { return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); }
  function kindOf(wf) {
    if (ownCo()) return 'work item';
    var per = wf && wf.manual && wf.manual.time ? String(wf.manual.time.per || '') : '';
    return per.replace(/\s+per\s+.*$/, '').replace(/^[\d.,]+\s+/, '').trim() || 'item';
  }
  function entryOf(ctx, wfId) {
    for (var i = 0; i < ctx.wfs.length; i++) if (ctx.wfs[i].wf.id === wfId) return ctx.wfs[i];
    return null;
  }
  function refFor(ctx, it, entry) {
    if (ownCo()) return initials2(entry ? entry.wf.name : 'Work item') + '-' + (101 + OS.hash(it.seed + 'ref') % 890);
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

  /* screen or hands: decided in js/ui/laptop-load.js, because a talk asks for it before this file is there */
  if (!L.kindOf && typeof require === 'function') require('./laptop-load.js');                                            // the checks in node load this file alone
  var kindOfPerson = L.kindOf;

  /* ================= what is open on this person's computer =================
     The data names the tools of a role ("Guidewire ClaimCenter", "Broker statements in Excel and PDF", "Desk phone").
     The name says what kind of program it is, and the kind decides how the tab is drawn. First match wins. */
  var KINDS = [
    ['sor', /\bswift\b/i],
    ['dash', /message (?:queue )?monitor/i],
    ['list', /(?:ashby|interview) scorecards|(?:risk|obligations) register|^register of|research request (?:tracker|queue|log)|(?:issue|data quality) log$|litigation list/i],
    ['doc', /\bfolders?$|lease files$|tablet for site audits|battlecards|statement$/i],
    ['sheet', /\bmatrix$|\bcalculator$/i],
    ['code', /^terminal$/i],
    ['doc', /specifications? in word|message specifications|work instructions?\b(?! editor)|copy deck in word|one-pager/i],
    ['cal', /calendar|\brotas?\b|roster|shift (?:plan|schedule)|(?:staff|unit|physician|technologist|technician|dock|posted|production|on-call|delivery|optime) schedul|scheduling|pagerduty schedules|appointment sheet|workshop bay plan|room booking|staffing grid|assignment sheet|social media scheduler/i],
    ['mail', /\boutlook\b|\bgmail\b|\binbox\b|mailbox|email queue|mailroom|\bfax inbox/i],
    ['slides', /powerpoint|google slides|think-cell|\bdeck\b|\bpack\b(?!ing)/i],
    ['sheet', /\bexcel\b|spreadsheet|google sheets|workbook|\bsheets?\b(?! manager)|pigment|triangle|adaptive planning/i],
    ['phone', /softphone|\bphones?\b|headset|telephony|switchboard|call recording|dialer|glia (?:banker|chat)|decagon/i],
    ['chat', /\bteams\b|\bslack\b|\bchat\b|messag|\bpager\b|pagerduty|radio\b|group text|intercom|google meet|instagram|social media/i],
    ['design', /figma|photoshop|illustrator|indesign|\bcanva\b|genstudio|\bcreo\b|\bcad\b|\bvisio\b|\bmiro\b|drawing|value stream|diagrams?\b|floor plan|cms editor|template editor|design system|brand (?:asset|guidelines)|dovetail|simulation software|mapping tool$/i],
    ['scan', /\bpacs\b|image viewer|scan (?:results|viewer)|scan viewer|photo|microscope|cellavision|x-ray|thermal camera|camera|ecg viewer|\btractable\b|ultrasound/i],
    ['code', /code editor|claude code|\bcursor\b|github|\bgit\b|ci pipeline|\bsql\b|databricks|snowflake|bigquery|\bhex\b|notebooks|semgrep|\bsnyk\b|\bsentry\b|staging environment|test runner|guidewire studio|epic (?:build|test) environment|api documentation|policycenter test|tag manager|log search|datadog logs/i],
    ['board', /\bjira\b|\blinear\b|kanban|\bboard\b(?!\s+(?:pack|report|meeting|license))|roadmap|backlog in|productboard|\bplanner\b|action tracker|initiative tracker|milestone tracker|objectives tracker/i],
    ['map', /\bmaps?\b|geotab|track(?:ing)? (?:sites|pages|websites)|and tracking|tracking pages|fleet (?:monitor|map)|navigation app|mapping and geocoding|open load|control tower|vehicle location/i],
    ['dash', /dashboards?|power bi|tableau|looker|\bkpi\b|scorecards?|analytics|wallboard|\bdatadog\b|monitor(?:ing)?\b|insights|\breports?$|\breport\b.*(?:plan|broker)|quality control charts|status page|business review|forecast$|summary$|rategain|ratehighway|indicata|radar$/i],
    ['find', /portals?\b|lookup|databases?\b|registry|\bsearch\b|screening|directory|catalog|library|market data|research|westlaw|lexis|bloomberg|alphasense|websites?|\bsites?\b|intranet|\bwiki\b|sharepoint|shared drive|knowledge|help center|\bglean\b|records site|reference|rulebooks|bulletins|comparison sites|cocounsel|capital iq|credit bureau|\bguide\b|linkedin$|surescripts|copilot|data dictionary|extranets?$/i],
    ['doc', /\bword\b|acrobat|\bpdfs?\b|templates?\b|\bminutes\b|google docs|policy (?:documents|wording)|\bwording\b|playbook|checklist|manuals?\b|binder|\bnotes?\b|\bdocs\b|procedure|litera|contract folder|memos?\b|charter|protocol|filings|compare|redaction|dictation|docusign|powerscribe|ironclad|\bkira\b|legora|harvey|invoices and packing/i],
    ['sor', /./]
  ];
  function toolKind(name) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][1].test(name)) return KINDS[i][0]; return 'sor'; }
  /* a system of record looks like its trade: a patient chart, a teller screen, a stock system and a claims file have little in common */
  var SUBS = [
    ['erp', /ledger|expenses|loopio/i], ['ticket', /cloud console/i], ['case', /workpapers/i],
    ['ehr', /\bepic\b|\bpatient|chart (?:review|deficiency)|medication|health record|\bemr\b|\behr\b|dispensing|anesthesia|critical call|instrument tray|\bor case\b|preference cards|waiting room|covermymeds|carta healthcare|solventum|waystar|verisma|symplr|vital signs|lab results/i],
    ['ticket', /servicenow|zendesk|gorgias|help ?desk|service desk|ticket|request queue|request tracker|incident|case queue|complaint|housekeeping|remote support|identity|admin (?:center|console)|user (?:admin|and device)|device (?:inventory|management)|entra|purview|vanta/i],
    ['bank', /temenos|core banking|payment system|\bswift\b|murex|teller|smartstream|ncino|fenergo|actimize|feedzai|encompass|lending suite|regnology|loan|mortgage|collateral|card management|balance sheet manager|nostro|suspense|counterparty/i],
    ['crm', /salesforce|hubspot|\bcrm\b|gainsight|\bgong\b|dealcloud|ashby|recruit|lead list|prospect|cpq|stripe billing|klaviyo|loyalty|ads\b|account plans|deal pipeline|agentforce/i],
    ['wms', /manhattan|warehouse|transportation management|\bwms?\b|\bdock\b|\byard\b|\bgate|rental|\bfleet|sorter|cargowise|customs|declaration|handheld|putaway|\bstock|store delivery|store pickup|pick list|fleetio|damage|tow partner|autorola|out-of-service|expected arrivals|reservation|key wall|shopify|self-checkout|^register\b(?! of)|renthub|clearance/i],
    ['erp', /\bsap\b|netsuite|oracle|dynamics|ledger|payables|purchas|ariba|coupa|maximo|windchill|opcenter|billing|payroll|workday|kantata|aderant|expert sierra|\bintapp|blackline|floqast|finance|invoice|servicemax|kinaxis|akeneo|maintenance|spare parts|work instruction|time and attendance|hr |training system|learning management|supplier|vendor/i]
  ];
  var SUB_BY_ORG = { hospital: 'ehr', bank: 'bank', logistics: 'wms', carrental: 'wms', manufacturer: 'erp', retailer: 'erp', software: 'ticket', consulting: 'erp' };
  function sorKind(name, orgId) { if (ownCo()) return 'case'; for (var i = 0; i < SUBS.length; i++) if (SUBS[i][1].test(name)) return SUBS[i][0]; return SUB_BY_ORG[orgId] || 'case'; }

  /* things on the desk or in the hand are not tabs on a screen */
  var PHYSICAL = /\bprinter\b(?! queue)|counting machine|signs machine|^(?:handheld |handheld barcode |barcode |book |license |wristband |mailroom |serial number |instrument tray |document )?scanner\b|key wall|whiteboard|printed|printout|microscope|clipboard|\bscale\b|microphone|^(?:desk |hospital |handheld |shared )?phone\b|two-way radio|ambulance radio|^pager$|^conveyor$|on a cart|vibration meter|alignment tool|payment terminal|card terminal|fuel card|dispensing cabinet$|^register$|thermal camera|light panel/i;
  /* "My queue": the person's own tasks as work items, plus the documents the role receives or sends */
  function buildQueue(ctx) {
    var p = ctx.person, w = ctx.world, items = [], seen = {};
    var R = OS.rng(OS.hash(w.org.id + '|' + p.roleId + '|' + p.seed + '|queue'));
    function item(tpl, src, key, wfId) {
      var seed = OS.hash(p.seed + '|' + key), v = genVals(seed); if (/\{amt\}/.test(tpl)) v.amt = fairSum(w.org.id, tpl, seed);
      return { tpl: tpl, title: imperative(fill(tpl, v)), vals: v, seed: seed, src: src, wfId: wfId || null, score: wfId ? 3 : 0 };
    }
    function push(it) { if (items.length < 8 && !seen[it.title]) { seen[it.title] = 1; items.push(it); return true; } return false; }
    function docItem(e, f, i) {
      var inb = f.to === p.roleId, other = w.entity(inb ? f.from : f.to).title;
      if (ctx.kind === 'hands') { var from = w.entity(inb ? f.from : f.to); return item(f.doc + (inb ? ' from ' : ' for ') + (from.kind === 'role' ? 'the ' : '') + other, 'doc', 'd' + e.wf.id + i, e.wf.id); }     // a thing that changes hands, not a file to review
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
      if (!/\{amt\}/.test(it.tpl)) it.vals.amt = fairSum(w.org.id, it.wfId ? entryOf(ctx, it.wfId).wf.name : '', it.seed);
    });
    var byAge = items.slice().sort(function (a, b) { return a.age - b.age; });
    if (byAge.length) { byAge[0].status = 'New'; if (byAge.length > 3) byAge[byAge.length - 1].status = R.chance(0.55) ? 'Overdue' : 'Waiting'; }
    return items;
  }

  var MONEY = [['settlement', 'Settlement'], ['premium', 'Premium'], ['reserve', 'Reserve'], ['mortgage', 'Loan amount'], ['loan', 'Loan amount'], ['refund', 'Refund'], ['chargeback', 'Disputed amount'], ['invoice', 'Invoice total'], ['purchase order', 'Order value'], ['payment', 'Payment'], ['quote', 'Quote total'], ['pricing', 'Price'], ['price', 'Price'], ['budget', 'Budget'], ['payroll', 'Payroll'], ['salary', 'Salary'], ['billing', 'Invoice total'], ['fee', 'Fee'], ['revenue', 'Revenue'], ['cost', 'Cost'], ['credit', 'Credit'], ['charge', 'Charge'], ['amount', 'Amount']];
  /* believable sums: a scratch costs hundreds, a truck for one night a thousand, a mortgage a few hundred thousand. The words of the
     task decide, else what this company deals in. [words, from, to] */
  var SUMS = [[/card on file|photos and the estimate|body shop estimate|bumper respray/i, 180, 2400], [/deposit of .* on a credit card/i, 300, 1200], [/reserve price/i, 8500, 19500], [/refunds? (?:totaling|worth)/i, 600, 4800], [/goodwill|service credit|fee refund/i, 15, 480], [/cash withdrawal/i, 5500, 18000], [/card payment/i, 35, 1900], [/compensation/i, 100, 1500],
    [/waiting time|detention/i, 90, 980], [/port storage/i, 280, 3600], [/full truck/i, 850, 2900], [/trucking and customs/i, 350, 3200], [/travel expenses/i, 180, 1900], [/partner expenses/i, 400, 3800], [/price difference/i, 40, 1900], [/inpatient claim/i, 4500, 28000], [/insurer payment/i, 240, 9800], [/shop package policy/i, 900, 6800], [/spindle rebuild/i, 6500, 24000], [/mortgage/i, 95000, 480000]];
  var SUMS_ORG = {
    carrental: [[/damage|estimate/i, 180, 2400], [/refund|dispute|notice/i, 25, 480], [/invoice|statement/i, 900, 26000], [/order|vehicle|\bbid\b/i, 14000, 48000], [/budget|campaign|report/i, 4000, 90000], [/./, 90, 1400]],
    retailer: [[/refund|return/i, 20, 480], [/invoice|payable/i, 300, 14000], [/purchase order|assortment|planning/i, 1500, 48000], [/lease/i, 6500, 32000], [/campaign|promotion/i, 2500, 60000], [/./, 15, 900]],
    hospital: [[/budget|board/i, 20000, 480000], [/drug|stock/i, 120, 6800], [/./, 240, 18000]], bank: [[/loan|credit/i, 180000, 4800000], [/dispute|chargeback/i, 25, 1900], [/./, 400, 48000]],
    insurance: [[/broker statement|payment run/i, 4000, 90000], [/submission|renewal|reinsur/i, 2800, 88000], [/quote|policy|premium/i, 280, 3900], [/invoice/i, 300, 18000], [/./, 600, 28000]],
    logistics: [[/accessorial|extra|waiting/i, 90, 980], [/claim/i, 120, 6800], [/duty|customs|declaration/i, 180, 9400], [/tender|pricing/i, 48000, 960000], [/invoice/i, 420, 24000], [/./, 850, 14000]],
    lawfirm: [[/invoice|bill/i, 4800, 96000], [/./, 1200, 60000]], consulting: [[/expense/i, 180, 1900], [/invoice/i, 18000, 240000], [/./, 80000, 900000]],
    software: [[/refund|credit/i, 20, 900], [/invoice/i, 240, 28000], [/contract|renewal|proposal|quote|demo/i, 9600, 184000], [/./, 400, 28000]], manufacturer: [[/quote|order|cycle/i, 1800, 210000], [/invoice/i, 320, 48000], [/./, 400, 28000]]
  };
  function fairSum(org, text, seed) {
    var L = SUMS.concat(SUMS_ORG[org] || [[/./, 400, 28000]]), R = OS.rng(OS.hash(seed + '|sum')), i, v, p;
    for (i = 0; i < L.length; i++) if (L[i][0].test(text)) { v = Math.exp(R.range(Math.log(L[i][1]), Math.log(L[i][2]))); p = v < 10000 ? 1 : v < 90000 ? 10 : 500; return euro(Math.round(v / p) * p); }
    return '';
  }
  /* an amount only where the work is plainly about money: the workflow or its document says so, or the task itself names a sum */
  function moneyLabel(wf, docName, title) {
    if (ownCo()) return '';
    var head = (wf.name + ' ' + (docName || '')).toLowerCase(), body = ((wf.flows || []).map(function (f) { return f.doc; }).join(' ') + ' ' + (wf.manual.steps || []).join(' ')).toLowerCase(), i;
    for (i = 0; i < MONEY.length; i++) if (new RegExp('\\b' + MONEY[i][0]).test(head)) return MONEY[i][1];
    if (/€\d/.test(title || '')) { for (i = 0; i < MONEY.length; i++) if (new RegExp('\\b' + MONEY[i][0] + '(s|es)?\\b').test(body)) return MONEY[i][1]; return 'Amount'; }
    return '';
  }
  /* a name for the other side of a document: the colleague this person really exchanges it with, or an invented contact */
  function nameFor(ctx, refId, v, wfId, docName) {
    var w = ctx.world, p = ctx.person, sh = w.stakeholderById[refId];
    if (sh && ownCo()) return sh.name; if (ownCo() && !w.workflows[wfId]) return ownName(refId, true);
    if (sh && sh.kind !== 'customer') return genVals(OS.hash((v.seed || 1) + refId)).name;                 // someone at the bank, the carrier, the authority
    if (sh) return /compan|business|corporate|client|merchant|shipper|retailer|account|firm|employer|store|tenant|fleet/i.test(sh.name) ? v.co : v.name;
    var ids = w.workflows[wfId] ? w.workflows[wfId].flows : [];
    for (var i = 0; i < ids.length; i++) {
      var f = w.flows[ids[i]];
      if (f && f.doc === docName && (f.fromId === p.id || f.toId === p.id)) return w.people[f.fromId === p.id ? f.toId : f.fromId].name;
    }
    var ro = w.roles[refId];
    return ro && ro.people.length ? w.people[ro.people[0]].name : '';
  }
  /* whose case it is: the customer of the workflow, or the outside party nearest to it */
  function partyOf(ctx, wf, v) {
    if (ownCo()) { var me = ctx.person.roleId, fl = wf.flows || [], fo = fl.filter(function (f) { return f.from === me; })[0] || fl.filter(function (f) { return f.to === me; })[0]; return fo ? { label: fo.from === me ? 'Goes to' : 'Comes from', value: ownName(fo.from === me ? fo.to : fo.from), id: null } : { label: 'Team', value: ctx.dept ? ctx.dept.name : ctx.company, id: null }; }
    var w = ctx.world, best = null;
    (wf.flows || []).forEach(function (f) { [f.from, f.to].forEach(function (id) { var sh = w.stakeholderById[id]; if (sh && (!best || (sh.kind === 'customer' && best.kind !== 'customer'))) best = sh; }); });
    if (!best && ctx.wfs.length) best = w.stakeholders.map(function (s) { return w.stakeholderById[s.id] || s; }).filter(function (s) { return s.kind === 'customer'; })[0] || null;
    return best ? { label: best.name, value: nameFor(ctx, best.id, v), id: best.id } : { label: 'Contact', value: v.name, id: null };
  }
  function norm(a) { var s = a.reduce(function (x, y) { return x + y; }, 0) || 1, c = 0; return a.map(function (x) { var o = { w: x / s, cum: c / s }; c += x; return o; }); }

  /* one work item of the queue as a record of one workflow */
  /* the document a person sends last in a workflow, or else the first one they get */
  function primaryOf(flows, me) {
    var pi = -1, i; flows.forEach(function (f, k) { if (f.from === me) pi = k; });
    if (pi < 0) for (i = 0; i < flows.length; i++) if (flows[i].to === me) return i;
    return pi;
  }
  /* the amount of a work item and what it is called: the title says it, or else it fits the rank and the kind of paper */
  function sumOf(ctx, it, wf) {
    if (!wf) (ctx.wfs || []).some(function (e) { if (e.wf.id === it.wfId) wf = e.wf; return wf; });
    var fl = wf ? wf.flows || [] : [], pi = wf ? primaryOf(fl, ctx.person.roleId) : -1, l = wf ? moneyLabel(wf, fl.length ? fl[Math.max(0, pi)].doc : '', it.title) : '', am = /€[\d.,]+M?/.exec(it.title || '');
    return { l: l, v: am ? am[0].replace(/[.,]$/, '') : ctx.person.levelIdx <= 1 && !/refund|charge|estimate|fee|price|settlement|premium|dispute|payment|invoice/i.test(l) ? it.vals.bigamt : it.vals.amt };
  }
  var SAMESUM = /^(?:Payment|Disputed amount|Invoice total|Quote total|Order value|Loan amount|Budget|Refund|Credit|Amount)$/, MAINSUM = /^(?:Amount|Net amount|Net value|Loan amount|Amount due)$/;
  function buildRecord(ctx, it, entry) {
    var w = ctx.world, p = ctx.person, wf = entry.wf, me = p.roleId, flows = wf.flows || [], v = it.vals, i;
    var pi = primaryOf(flows, me);
    var involved = pi >= 0;
    if (pi < 0 && flows.length) pi = 0;
    var pf = pi >= 0 ? flows[pi] : null, kind = kindOf(wf), ref = refFor(ctx, it, entry);
    var rec = { wf: wf, entry: entry, item: it, kind: kind, ref: ref, pi: pi, involved: involved, plural: /^\s*[\d.,]+\s+\S/.test(String(wf.manual.time.per || '')), title: pf ? pf.doc : wf.name, what: pf ? pf.what || '' : '', trigger: wf.trigger || '' };

    rec.docs = flows.map(function (f, k) {
      return { i: k, doc: f.doc, what: f.what || '', from: f.from === me ? 'You' : w.entity(f.from).title, to: f.to === me ? 'You' : w.entity(f.to).title,
        rel: f.to === me ? 'in' : f.from === me ? 'out' : 'other', primary: k === pi, pages: ownCo() ? 1 : 2 + OS.hash(it.seed + f.doc) % 9,
        thing: /(samples?|specimens?|totes?|parcels?|pallets?|cartons?|doses?|kits?|keys|loads?|lots?|batch(es)?|prototypes?|items?|cars?|vehicles?|calls?|handoffs?)$/i.test(f.doc) };   // handed over, not written
    });

    /* header fields */
    var cp = null;
    if (pf) {
      var other = pf.from === me ? pf.to : pf.to === me ? pf.from : pf.to;
      cp = { label: ownCo() ? (pf.from === me ? 'Goes to' : 'Comes from') : w.entity(other).title, value: nameFor(ctx, other, v, wf.id, pf.doc) };
    }
    var sum = sumOf(ctx, it, wf), money = sum.l, amount = sum.v;
    var unit = wf.manual.time.unit, opened = new Date(ctx.now - it.age * 60000);
    var due = new Date(opened.getTime() + (unit === 'min' ? 4 * 3600e3 : unit === 'days' ? 10 * 864e5 : 2 * 864e5));
    var left = due.getTime() - ctx.now, late = left < 0, hrs = Math.abs(left) / 3600e3;
    var rel = hrs < 1 ? (late ? 'just passed' : 'within the hour') : hrs < 36 ? Math.round(hrs) + ' h ' + (late ? 'late' : 'left') : Math.round(hrs / 24) + ' days ' + (late ? 'late' : 'left');
    rec.fields = [];
    if (cp) rec.fields.push({ label: cp.label, value: cp.value || 'Nobody in this seat yet' });
    rec.fields.push(money ? { label: money, value: amount } : { label: 'Priority', value: OS.hash(it.seed + 'pr') % 4 === 0 ? 'High' : 'Normal' });
    rec.fields.push({ label: 'Owner', value: p.name });
    rec.fields.push({ label: 'Opened', value: fmtDate(opened, true) });
    var today = due.toDateString() === new Date(ctx.now).toDateString();
    rec.fields.push({ label: 'Due', value: today ? 'Today, ' + hhmm(due) + (late ? ', late' : '') : fmtDate(due, unit === 'min') + (unit === 'min' ? late ? ', late' : '' : ', ' + rel), warn: late });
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
    rec.party = partyOf(ctx, wf, v);
    if (rec.amount && SAMESUM.test(money) && !ownCo() && ctx.tabs) {                      // the papers say what the system says
      var F0 = fieldsOf(ctx, it, tradeFor(ctx, rec)), f0 = F0.filter(function (f) { return MAINSUM.test(f[0]) && /^€/.test(f[1]); })[0], n0 = f0 ? numOf(f0[1]) : 0;
      if (n0 && f0[0] === 'Net amount' && Math.abs(n0 * 1.23 - numOf(rec.amount)) > 2) rec.amount = euro(n0 * 1.23);
      else if (n0 && f0[0] !== 'Net amount' && Math.abs(n0 - numOf(rec.amount)) > 1) rec.amount = f0[1];
    }

    /* what happened before the person opened it */
    var log = [{ at: fmtDate(opened, true), who: 'System', text: cap(kind) + ' ' + ref + ' opened' }], step = Math.max(1, Math.min(90, it.age / 4));
    rec.docs.filter(function (d) { return !d.primary && d.i < pi; }).slice(-2).forEach(function (d, k) {
      log.push({ at: fmtDate(new Date(opened.getTime() + (k + 1) * step * 60000), true), who: d.from, text: d.rel === 'in' ? d.doc + ' received' : d.doc + ' sent to ' + d.to });
    });
    log.push({ at: fmtDate(new Date(opened.getTime() + 3 * step * 60000), true), who: 'System', text: 'Assigned to ' + p.name });
    rec.log0 = log;
    return rec;
  }

  /* ================= the day around the work =================
     What the other tabs show: people, mail, chat, calendar, numbers, papers. It all hangs on the queue, so the same
     references, names and amounts turn up in every program. */
  function plural(doc) { return /[^s]s$/i.test(doc) && !/(status|analysis|basis|process|address|access|series|news|canvas|premises)$/i.test(doc); }
  function many(kind) {                                     // "claim" -> "claims", "policy" -> "policies", "order lines" stays
    var k = String(kind || 'item');
    return plural(k) ? k : /[^aeiou]y$/i.test(k) ? k.slice(0, -1) + 'ies' : /(s|x|ch|sh)$/i.test(k) ? k + 'es' : k + 's';
  }
  function slug(s) { return String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function say(tpl, v) { return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : ''; }); }
  function firstOf(name) { return String(name || '').split(' ')[0]; }
  function low(s) { s = String(s || ''); return /^(?:[A-Z][a-z]|A )/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function euro(n) { return '€' + Math.round(n).toLocaleString('en-US'); }
  function numOf(s) { var m = /([\d.,]+)\s*(M|k)?/.exec(String(s || '').replace(/€/g, '')); if (!m) return 0; return parseFloat(m[1].replace(/,/g, '')) * (m[2] === 'M' ? 1e6 : m[2] === 'k' ? 1e3 : 1); }
  var WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function hhmm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function when(ms, now) {                                  // how a mail list writes a time
    var a = new Date(ms), b = new Date(now), days = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
    return days <= 0 ? hhmm(a) : days === 1 ? 'Yesterday' : days < 6 ? WEEK[a.getDay()] : fmtDate(a);
  }

  /* the colleagues around this person: boss, reports, neighbors, and whoever they exchange documents with */
  function circleOf(ctx) {
    var w = ctx.world, P = w.people, p = ctx.person, o = { mgr: null, reports: [], peers: [], partners: [] }, seen = {};
    seen[p.id] = 1;
    if (p.managerId != null && P[p.managerId]) { o.mgr = P[p.managerId]; seen[o.mgr.id] = 1; }
    (p.reports || []).forEach(function (id) { if (P[id] && !seen[id]) { seen[id] = 1; o.reports.push(P[id]); } });
    if (o.mgr) (o.mgr.reports || []).forEach(function (id) { if (P[id] && !seen[id] && o.peers.length < 6) { seen[id] = 1; o.peers.push(P[id]); } });
    w.flows.forEach(function (f) {
      var id = f.fromId === p.id ? f.toId : f.toId === p.id ? f.fromId : -1, x = id >= 0 ? P[id] : null;
      if (x && !x.outside && !seen[id] && o.partners.length < 6) { seen[id] = 1; o.partners.push(x); }
    });
    o.near = (o.mgr ? [o.mgr] : []).concat(o.reports.slice(0, 3), o.partners.slice(0, 3), o.peers.slice(0, 3));
    return o;
  }
  /* who stands behind a role or an outside party for this person: the colleague they really exchange it with, or an invented contact */
  function contactOf(ctx, refId, it, wfId, doc) {
    var w = ctx.world, sh = w.stakeholderById[refId], name = nameFor(ctx, refId, it.vals, wfId, doc);
    if (sh) return { name: name, first: ownCo() ? sh.name : firstOf(it.vals.name), role: sh.name, out: true, kind: sh.kind, id: null };
    var ro = w.roles[refId], x = null;
    if (ro) ro.people.some(function (id) { if (w.people[id].name === name) { x = w.people[id]; return true; } return false; });
    return { name: name || w.entity(refId).title, first: firstOf(name) || 'team', role: w.entity(refId).title, out: false, kind: 'colleague', id: x ? x.id : null, level: x ? x.level : null };
  }
  function asContact(x) { return { name: x.name, first: x.first || firstOf(x.name), role: x.title, out: false, kind: 'colleague', id: x.id, level: x.level }; }
  function itemsOf(ctx, wfId) { return ctx.queue.filter(function (it) { return it.wfId === wfId; }); }
  function spare(ctx, wfId, key) {                          // another work item of the same kind, for whoever writes about something not in the queue
    var v = genVals(OS.hash(ctx.person.seed + '|' + key)), it = { title: '', vals: v, tpl: '', seed: OS.hash(ctx.person.seed + key), age: 600, wfId: wfId };
    it.ref = refFor(ctx, it, entryOf(ctx, wfId));
    return it;
  }
  function wordsFor(ctx, it, e, doc) {
    var p = ctx.person, wf = e ? e.wf : null, kind = wf ? kindOf(wf) : 'item', fl = wf ? wf.flows || [] : [], d = doc || (fl.filter(function (f) { return f.to === p.roleId; })[0] || fl[0] || {}).doc || 'file', c = ctx.circle, r = OS.rng(OS.hash(it.seed + '|words'));
    var meets = ctx.dept && ctx.dept.meetings ? ctx.dept.meetings : [];
    return { me: p.first || firstOf(p.name), ref: it.ref, kind: kind, kinds: many(kind), doc: low(d), Doc: d, are: plural(d) ? 'are' : 'is', it: plural(d) ? 'them' : 'it', cp: it.vals.name, amt: it.vals.amt, time: r.pick(['11:00', '12:00', '15:00', '16:00', '17:00']),
      n: ctx.queue.length, late: ctx.queue.filter(function (x) { return x.status === 'Overdue' || x.status === 'Due today'; }).length || 1, sys: ctx.sysName, meet: meets.length ? low(meets[OS.hash(it.seed) % meets.length]) : 'team meeting',
      dept: ctx.dept ? ctx.dept.name : ctx.company, boss: c.mgr ? c.mgr.first : 'the office', peer: c.peers.length ? c.peers[0].first : 'the team', co: ctx.company };
  }

  /* ---------- mail ---------- */
  var SUBJ = ['{Doc} for {ref}', '{ref}: {doc}', '{Doc}, {ref}', 'Re: {doc} for {ref}'];
  var M_OPEN = ['The {doc} for {ref} {are} attached.', 'Here {are} the {doc} for {ref}.', '{ref} is ready for you. The {doc} {are} attached.', 'Please find the {doc} for {ref} attached.'];
  var M_MID = ['Everything is complete from my side.', 'Two lines changed since the last version. Both are marked.', 'One page is still missing. I will send it this afternoon.', 'I checked the names and the dates twice.', 'Please read the second page first, that is the difficult part.', 'The open question from last week is answered on the last page.'];
  var M_ASK = ['Can you confirm once you have {it}?', 'Call me if something does not add up.', 'If you can look at {it} before {time}, I can close my part today.', 'Tomorrow is fine, there is no rush.', 'Tell me if you need anything else from me.'];
  var M_OUT = { customer: ['I sent everything you asked for. When can I expect an answer?', 'Is there anything else you need from me? I would like to have this settled this week.', 'I tried to call this morning but could not get through. Please write back.'], supplier: ['Please confirm that you received it. We can start as soon as we have your answer.', 'Our contact for questions is in the signature. We are here until 17:00.'], authority: ['Please answer in writing and quote {ref} in your reply.', 'The time limit starts today. A late answer is treated as no answer.'], payer: ['Please check the amounts and come back to us with any difference.', 'We process it with the next run once you confirm.'], partner: ['I copied my colleague, who takes over next week.', 'Let us know if the dates still work on your side.'] };
  function mailsOf(ctx) {
    if (ownCo()) return ownMails(ctx);
    var p = ctx.person, seed = p.seed, now = ctx.now, R = OS.rng(OS.hash(seed + '|mail')), inb = [], sent = [], c = ctx.circle, seen = {};
    function doc(e, f, i) { return { doc: f.doc, wfId: e.wf.id, d: i, what: f.what || '', pages: 2 + OS.hash(seed + f.doc) % 9 }; }
    ctx.wfs.slice(0, 6).forEach(function (e) {
      (e.wf.flows || []).forEach(function (f, i) {
        var mine = f.to === p.roleId ? 'in' : f.from === p.roleId ? 'out' : '';
        if (!mine || seen[mine + f.doc] || thingDoc(f.doc)) return;
        seen[mine + f.doc] = 1;
        var l = itemsOf(ctx, e.wf.id), it = l.length ? l[i % l.length] : spare(ctx, e.wf.id, 'mail' + i), k = contactOf(ctx, mine === 'in' ? f.from : f.to, it, e.wf.id, f.doc), v = wordsFor(ctx, it, e, f.doc), r = OS.rng(OS.hash(seed + '|' + mine + e.wf.id + i));
        if (!k.name) return;
        v.cp = k.name;
        var body = mine === 'in'
          ? [(k.out && k.kind !== 'supplier' ? 'Dear ' + v.me : 'Hi ' + v.me) + ',', say(r.pick(M_OPEN), v), k.out ? say(r.pick(M_OUT[k.kind] || M_ASK), v) : say(r.pick(M_MID), v) + ' ' + say(r.pick(M_ASK), v), 'Thank you,\n' + (k.out ? k.name : k.first)]
          : [(k.out ? 'Dear ' + firstOf(k.name) : 'Hi ' + k.first) + ',', say(r.pick(M_OPEN), v), say(r.pick(M_MID), v), 'Kind regards,\n' + p.name];
        (mine === 'in' ? inb : sent).push({ who: k, subj: say(r.pick(SUBJ), v), body: body, att: [doc(e, f, i)], ref: it.ref });
      });
    });
    var chief = p.levelIdx === 0, q0 = ctx.queue[0] || spare(ctx, null, 'q'), e0 = ctx.wfs[0] || null, v0 = wordsFor(ctx, q0, q0.wfId ? entryOf(ctx, q0.wfId) : e0);
    function add(k, subj, body, o) { inb.push({ who: k, subj: say(subj, v0), body: body.map(function (b) { return say(b, v0); }), att: [], ref: q0.ref, flag: o && o.flag, sys: o && o.sys }); }
    if (c.mgr) add(asContact(c.mgr), R.pick(['{ref}, short status please', 'Numbers for the {meet}', 'One thing before the {meet}']), ['Hi {me},', R.pick(['Can you give me a short status on {ref} before the {meet}? Two lines are enough.', 'For the {meet} I need the open {kinds}, the oldest one and what blocks it. Two lines are enough.']), 'Thanks,\n' + c.mgr.first], { flag: true });
    if (chief || (p.levelIdx === 1 && c.reports.some(function (x) { return x.levelIdx <= 2; }))) c.reports.filter(function (x) { return x.levelIdx <= 2 && (x.levelIdx || deptWords(ctx, x).xdept !== ctx.company); }).slice(0, chief ? 5 : 3).forEach(function (x, i) {
      var w = deptWords(ctx, x), T = [
        ['{xdept}: the week in four lines', ['{xk1}.', '{xk2}.', 'What went well: nobody waited longer than two days.', 'What I need: a decision on one position. The page is in your approvals.']],
        ['Trial result: {xwf}', ['We ran it for three weeks. It took {xai} per {xper} instead of {xman}, and a person still checks every result.', 'The team would like to keep it. I need your yes for the first three months.', 'If you agree, we start on the first of next month.']],
        ['Decision needed by Friday, {xdept}', ['Two people leave at the end of the quarter. We can replace both, or replace one and change how we do {xwf}.', 'My advice is the second way. The figures are on one page.', 'Can we talk for ten minutes tomorrow?']],
        ['Budget {xdept}, last version', ['The last version is in the shared folder. It is 2% above the first draft, all of it for training.', 'Please tell me by Thursday if I should cut it.']],
        ['Risk to watch in {xdept}', ['{xlate} {xkinds} are past the limit and two of them are large.', 'I have put my best two people on them. You will have an update tomorrow at noon.']]][(i + p.seed) % 5];
      add(asContact(x), say(T[0], w), ['Hi {me},'].concat(T[1].map(function (b) { return say(b, w); }), ['Best regards,\n' + x.first]), { flag: i === 1 });
    });
    if (!chief && c.reports.length) add(asContact(R.pick(c.reports.slice(0, 5))), '{ref}: can you approve?', ['Hi {me},', '{ref} is above my limit. The {doc} {are} in the file and {cp} is waiting for an answer.', 'Can you approve it or tell me what is missing?', 'Thank you'], { flag: true });
    if (c.peers.length) add(asContact(R.pick(c.peers)), R.pick(['Cover for Thursday afternoon', 'Handover notes']), ['Hi {me},', R.pick(['I am out on Thursday afternoon. Could you keep an eye on my {kinds}? Nothing is urgent, the list is in the shared folder.', 'My handover notes are in the shared folder. Three {kinds} are waiting for an answer, the rest is up to date.']), 'I owe you one.']);
    if (!p.outside && !chief) add({ name: ctx.sysName, first: ctx.sysName, role: 'Automatic message', out: false, sys: true, kind: 'system' }, ctx.queue.length > 1 ? '{late} of your {n} open items need attention' : 'One item needs attention', ['This is an automatic message from {sys}.'].concat(ctx.queue.slice(0, 4).map(function (it) { return it.ref + ' (' + low(it.status) + '): ' + it.title; })), { sys: true });
    var top = ctx.world.people[ctx.world.topId];
    var all = ['Dear all,', 'On Thursday at 16:00 we look at the year so far and at what comes next. Everyone is welcome, in the building or by video.', 'Send your questions to my office before Wednesday evening.', top ? top.name + '\n' + top.title : ''];
    if (top && top.id === p.id) sent.push({ who: { name: 'All staff', first: 'all', role: ctx.world.staffCount + ' people', out: false, kind: 'group' }, subj: 'All staff: where we stand', body: all, att: [], ref: '' });
    if (top && top.id !== p.id && !p.outside) add(asContact(top), 'All staff: where we stand', all);
    /* people who are new here still get the mail that everybody gets */
    if (inb.length < 9 && !p.outside) {
      var near = c.near.length ? c.near : c.peers.length ? c.peers : top ? [top] : [], hr = ctx.world.people.filter(function (x) { return !x.outside && x.id !== p.id && /people|human|\bhr\b|talent|office manager|workplace/i.test(x.title); }), who = function (i, l) { return asContact(l.length ? l[(i + p.seed) % l.length] : near[0]); };
      if (near.length) [
        [who(0, hr), 'Your training plan', ['Hi {me},', 'The two courses you asked for are booked. The first one is on Tuesday at 10:00 in the training room.', 'If the time does not suit you, tell me by Friday and I look for another one.']],
        [who(1, near), 'Notes from the {meet}', ['Hi {me},', 'The notes are in the shared folder. Your part is on the second page: {ref} until the end of the week.', 'Ask me if anything is unclear.']],
        [who(2, hr), 'Please confirm your days off', ['Hi {me},', 'We close the plan for the next quarter on Thursday. Please check your days in the system and confirm them.', 'Thank you']],
        [who(3, near), 'How I check {kinds}', ['Hi {me},', 'You asked how I check {kinds}. I read the {doc} first, then the names and dates, and only then the amounts.', 'Take {ref} as an example, everything is in there.']],
        [who(4, hr), 'The canteen is closed on Friday', ['Dear all,', 'The canteen is closed on Friday because of repairs. There will be sandwiches at the reception from 12:00.']]
      ].slice(0, 9 - inb.length).forEach(function (m) { add(m[0], m[1], m[2]); });
    }
    inb = R.shuffle(inb).slice(0, 13);
    var t = now - 1000 * 60 * R.int(2, 12);
    inb.forEach(function (m, i) { m.id = 'i' + i; m.at = t; m.unread = i < 2 || (i < 6 && R.chance(0.4)); t -= 1000 * 60 * (i < 5 ? R.int(9, 70) : R.int(120, 900)); });
    t = now - 1000 * 60 * R.int(20, 60);
    sent.forEach(function (m, i) { m.id = 's' + i; m.at = t; m.unread = false; t -= 1000 * 60 * R.int(60, 700); });
    return { inbox: inb, sent: sent, unread: inb.filter(function (m) { return m.unread; }).length };
  }
  function thingDoc(doc) { return /(samples?|specimens?|totes?|parcels?|pallets?|cartons?|doses?|kits?|keys|loads?|lots?|batch(es)?|prototypes?|items?|cars?|vehicles?|calls?|handoffs?)$/i.test(doc); }

  /* ---------- chat ---------- */
  /* ---------- how people here write ----------
     The same tools, but a surgeon, a lawyer, a welder and a chief do not write to each other in the same way. voiceOf decides
     which set of short conversations and mails is used: 'chief', 'head', 'care', 'law', 'build', 'front', 'floor' or 'desk'. */
  function voiceOf(c, x) {
    x = x || c.person; var d = x.deptId ? c.world.deptById[x.deptId] : null, dk = d ? d.kind : '', org = c.world.org.id;
    if (x.outside) return 'desk';
    if (x.levelIdx === 0) return 'chief';
    if (x.levelIdx <= 2) return 'head';
    if (org === 'hospital' && has(' clinic ward lab ', dk)) return 'care';
    if (org === 'lawfirm' && has(' legal office ', dk) && !/finance|billing/i.test(d.name)) return 'law';
    if (has(' engineering studio ', dk) || (dk === 'control' && org === 'software')) return 'build';
    if (has(' callcenter branch store ', dk)) return 'front';
    if (has(' warehouse dock factory lot garage lab ', dk) || (dk === 'control' && org === 'logistics')) return 'floor';
    return 'desk';
  }
  /* what a head of department would write about: the figures of their own department, taken from the data of that department */
  function deptWords(c, x) {
    var d = x.levelIdx === 0 ? c.world.org.departments.filter(function (y) { return y.exec === x.roleId && y.kind !== 'exec'; })[0] || null : x.deptId ? c.world.deptById[x.deptId] : null, wf = d ? (d.workflows || []).filter(usable)[0] : null, R = OS.rng(OS.hash(x.seed + '|own')), k = wf ? kindOf(wf) : 'item', open = R.int(38, 190);
    var kv = kpiVals({ world: c.world, person: { roleId: '', levelIdx: d ? 2 : 0 }, dept: d }), line = function (x) { return x ? x.t + ': ' + fig(x.v, x.u) + (x.d ? ', ' + (x.d > 0 ? 'up ' : 'down ') + unitText(x.d, x.u) + ' on last week' : ', as last week') : ''; };
    return { xk1: line(kv[0]), xk2: line(kv[1]), xdept: d ? d.name : c.company, xkinds: many(k), xkind: k, xopen: open, xlate: R.int(3, Math.max(5, Math.round(open / 8))), xdone: R.int(60, 310), xwf: wf ? low(wf.name) : 'the daily work', xman: wf ? OS.fmtTime(wf.manual.time) : '2 h', xai: wf && wf.ai ? OS.fmtTime(wf.ai.time) : '1 h', xper: wf && wf.manual.time.per ? wf.manual.time.per : k };
  }
  /* 0 is the other side, 1 is the person on this screen */
  var T_BOSS = {
    head: [
      [0, 'Can you bring the numbers for the {meet}?', 1, 'Yes. Open {kinds}, the oldest ones and what blocks them.', 0, 'Perfect. Keep it to one page.', 1, 'One page it is.'],
      [0, 'How is the team this week?', 1, 'Two people out until Thursday. We are at {n} open {kinds}, {late} of them close to the limit.', 0, 'Do you need help from another team?', 1, 'Not yet. If {ref} is not closed by {time}, I will ask.'],
      [0, '{cp} asked me about {ref}.', 1, 'I know. My team is on it.', 0, 'Good. Give them an answer today, either way.', 1, 'Will do, before {time}.']
    ],
    care: [
      [0, 'How does your list look?', 1, '{n} open. {cp} is the one I watch.', 0, 'Do you need a second pair of hands?', 1, 'Between four and five, yes.', 0, 'I will send somebody.'],
      [0, 'Is the {doc} for {cp} in the chart?', 1, 'Not yet. I finish it after this round.', 0, 'Please before {time}, the next shift needs it.', 1, 'It will be there.']
    ],
    law: [
      [0, 'Where are we with {ref}?', 1, 'The {doc} {are} nearly done. One point needs your view.', 0, 'Put it on one page, with your recommendation first.', 1, 'You have it before {time}.'],
      [0, 'The client called about {ref}.', 1, 'I can answer them today.', 0, 'Please send me the draft first.', 1, 'Of course. In your inbox in an hour.']
    ],
    build: [
      [0, 'Can we still ship {ref} this week?', 1, 'Yes, if the review is done tomorrow.', 0, 'Who is reviewing?', 1, '{peer}. I asked this morning.', 0, 'Good. Tell me early if it slips.'],
      [0, 'Quick one: how long would {ref} take you?', 1, 'Two days with tests. One if we leave out the old format.', 0, 'Leave it out for now.', 1, 'Then you have it on Thursday.']
    ],
    front: [
      [0, 'How long is the queue?', 1, 'Six people. I am finishing {ref} now.', 0, 'I will open a second desk.', 1, 'Thank you, that helps.'],
      [0, '{cp} was very happy with you yesterday.', 1, 'That is nice to hear.', 0, 'I put it in your file. What did you do?', 1, 'I called back when I said I would.']
    ],
    floor: [
      [0, 'Are we on time for {time}?', 1, 'Yes, if {ref} gets through in the next hour.', 0, 'What do you need?', 1, 'One more person until lunch.', 0, 'Take somebody from the other line.'],
      [0, 'What happened with {ref}?', 1, 'The {doc} did not match. I stopped it and wrote it down.', 0, 'Good that you stopped it.']
    ],
    desk: [
      [0, 'Morning {me}. How does your list look?', 1, '{n} open, {late} of them close to the limit. {ref} is the one that worries me.', 0, 'What is missing?', 1, 'The {doc}. I asked for {it} again this morning.', 0, 'Fine. If nothing is here by {time}, tell me and I will call them myself.'],
      [0, '{cp} asked me about {ref}.', 1, 'I know. I am on it right now.', 0, 'Good. Give them an answer today, either way.', 1, 'Will do, before {time}.']
    ]
  };
  var T_REPORT = [
    [0, '{ref} is above my limit. Can you approve it?', 1, 'Is the {doc} in the file?', 0, 'Since this morning, yes.', 1, 'Then I will look at it before {time}.', 0, 'Thank you. {cp} is waiting.'],
    [0, 'I am stuck on {ref}. {cp} does not answer.', 1, 'Write once more and put me in copy.', 0, 'Done.', 1, 'If nothing comes by tomorrow, we go on without it.'],
    [0, 'Could I swap my Friday with someone?', 1, 'Ask the others first. If somebody agrees, it is fine with me.', 0, 'Somebody did.', 1, 'Then I will change the plan now.'],
    [0, 'The two new people start on Monday. Who shows them around?', 1, 'You take the first day, I take the second.', 0, 'Then I will prepare their accounts today.']
  ];
  /* a chief and the heads who report to them: numbers, people, money and decisions, not single cases */
  var T_CHIEF = [
    [0, '{xdept} stands at {xopen} open {xkinds}, {xlate} past the limit. Two people are out until Thursday.', 1, 'What do you need from me?', 0, 'Your yes for two temporary people until the end of the month.', 1, 'You have it. Send me one line so that it is on file.'],
    [0, 'The pages for the {meet} are ready. Do you want to see them first?', 1, 'Yes, tonight. Please mark what changed since the last time.', 0, 'Three pages, the changes are in the margin.'],
    [0, 'We tried the new way for {xwf}: {xai} per {xper} instead of {xman}.', 1, 'With the same quality?', 0, 'A person still checks every one. We found fewer mistakes than before.', 1, 'Then show it to the others on Monday.'],
    [0, 'I have two good people for the open position in my team.', 1, 'Which one would you take?', 0, 'The second one. Less experience, better questions.', 1, 'Then go ahead.'],
    [0, 'A journalist asked for a comment on our figures.', 1, 'No comment before Thursday. After that I take the call myself.', 0, 'Understood, I will tell them.']
  ];
  var T_PEER = {
    head: [
      [0, 'Can one of your people help mine until Friday?', 1, 'From tomorrow, yes. For how many hours?', 0, 'Mornings would be enough.', 1, 'Then it is a deal.'],
      [0, 'Are you ready for the {meet}?', 1, 'My page is done. Yours?', 0, 'Almost. I am waiting for one number.']
    ],
    care: [
      [0, 'Can you look in on {cp} while I finish the round?', 1, 'Of course. Anything I should watch?', 0, 'Only the pain score. It was six at noon.', 1, 'I will write it down.'],
      [0, 'Is {cp} back from imaging?', 1, 'Ten minutes ago. The report is not in yet.', 0, 'Then I go and talk to the family first.'],
      [0, 'Break at two?', 1, 'If it stays quiet.', 0, 'It never does.', 1, 'Then we go one after the other.']
    ],
    law: [
      [0, 'Which version of the {doc} do we work from?', 1, 'Number seven, in the file. Eight is mine and not ready.', 0, 'Then I take seven.'],
      [0, 'Can you read two pages for me before {time}?', 1, 'Send them. Anything I should look for?', 0, 'The dates in the second paragraph.', 1, 'You have it back in half an hour.'],
      [0, 'How do we cite a statement taken by video?', 1, 'Like any other, with the date and the minute.', 0, 'Perfect, thank you.']
    ],
    build: [
      [0, 'Can you look at my change for {ref}?', 1, 'In ten minutes. Are there tests?', 0, 'Two, both green.', 1, 'Then it will be quick.'],
      [0, 'Something is red since nine.', 1, 'That was me, sorry. The fix is on its way.', 0, 'Green again. Thanks.'],
      [0, 'Does anybody still use the old export?', 1, 'Only one team, on Mondays.', 0, 'Then I leave it alone until Tuesday.']
    ],
    front: [
      [0, 'There are four people waiting. Can you help?', 1, 'Two minutes, I only have to finish with {cp}.', 0, 'Great.'],
      [0, 'What do I say when somebody asks about {ref}?', 1, 'That they get the answer in writing by {time}.', 0, 'Good, thank you.'],
      [0, 'Lunch at half past twelve?', 1, 'Yes. You first, then me.', 0, 'I bring you something.']
    ],
    floor: [
      [0, 'Is the space next to you free?', 1, 'From ten to eleven. After that I need it.', 0, 'Then I put {ref} there now.'],
      [0, 'The label printer is out again.', 1, 'Take mine until lunch.', 0, 'Thanks, coming over.'],
      [0, 'Can you take over at two?', 1, 'Yes. What is open?', 0, '{ref} and the clean-up. The rest is done.', 1, 'Fine, see you at two.']
    ],
    desk: [
      [0, 'Do you have the {doc} for {ref}? I cannot find {it} in {sys}.', 1, 'Yes, since yesterday. I just attached {it}.', 0, 'Got it, thank you.'],
      [0, 'Lunch at half past twelve?', 1, 'Yes. I only want to finish {ref} first.', 0, 'I will wait downstairs.'],
      [0, 'Is {sys} slow for you too?', 1, 'It was at nine. Signing in again helped.', 0, 'That did it. Thanks.'],
      [0, 'I can take one of your {kinds} if you are full.', 1, 'Take {ref}, please. Everything is in the file.', 0, 'On it.']
    ]
  };
  var T_PARTNER = [
    [0, 'I am sending you the {doc} for {ref} in a minute.', 1, 'Thanks. Is everything final?', 0, 'Yes, checked this morning.', 1, 'Then I can finish my part today.'],
    [0, 'Quick question on {ref}: who signs the {doc}?', 1, '{boss} does. I will ask for it now.', 0, 'Thank you, that helps.'],
    [0, 'Did you get the {doc}?', 1, 'I did. One question: is {ref} the right number?', 0, 'Let me check. Yes, it is.', 1, 'Good, then we are done.']
  ];
  /* what is said in the channel of a team in the morning */
  var T_TEAM = {
    care: ['Handover is done. {cp} needs a new line, the rest was quiet.', 'I take the first two rooms.', 'I start with {cp}.', 'Thank you. Please write down everything before {time}.'],
    law: ['Deadlines this week are on the board. Two of them are on Thursday.', 'I have the first one.', 'I am on {ref}, the {doc} {are} next.', 'Thank you. Nothing leaves the house without a second pair of eyes.'],
    build: ['Last night was calm, everything ran through.', 'I take the two small ones.', 'I am on {ref} until noon.', 'Good. Please keep the board up to date.'],
    front: ['We open in ten minutes. Two people are ill today.', 'I can stay until six.', 'I take the first desk.', 'Thank you both. Coffee is on me.'],
    floor: ['First truck is here, second one is late.', 'I start on the left side.', 'I take {ref}.', 'Good. Gloves and vests, please, everybody.'],
    desk: ['Good morning. {new} new {kinds} came in overnight.', 'I take the first two.', 'I will take {ref}.', 'Thank you. {Meet} as usual, please be on time.'],
    head: ['Good morning. {new} new {kinds} came in overnight.', 'I take the first two.', 'Please start with {ref}, that one is close to the limit.', 'Done by noon.'],
    chief: ['Pages for the {meet} are due on Thursday. Mine are in the folder.', 'Mine follow this afternoon.', 'Thank you. Two pages each, the decision first.', 'Can we move my part to the beginning? I have to leave at four.', 'Yes. You start.']
  };
  /* what the team said yesterday, per department (somebody | this person | somebody else); x = the chiefs */
  var EVE = {
    insurance: { x: 'The storm in the north: 640 claims since Friday.|How many adjusters do we have there?|22, six more from tomorrow.', customer_service: 'The storm line had 310 calls today, the wait is back to two minutes.|Thank you. Who stays until eight?|Two of us. The rest go home now.', claims: 'The roofer in Faro can only come on Thursday, so three files wait.|I call the customers and tell them.|Good. I put the emergency cover in the notes.', underwriting: 'The bakery chain wants cover for 14 shops by Monday.|Do we have the loss history?|Five years, clean. One water damage in 2023.', distribution: 'Alder Insurance asks for two more points of commission.|What do they bring us?|€14.6M. I would give one point, not two.', actuarial: 'The reserve for 2024 moved by €1.1M after the storm file.|Is that one claim or many?|Many small ones. I checked the ten largest.', finance: 'The reinsurer paid the October share, €3.4M.|Good. Is it booked?|Booked and matched.', it: 'The nightly run finished at 4:10, forty minutes late.|What held it up?|One table without an index. It is fixed for tonight.', risk_legal: 'The regulator asks for the complaints list until the 15th.|I have the first half.|I finish the second half tomorrow.' },
    bank: { x: 'The regulator moved the visit to the 14th.|Good. Who comes with me?|I do. You get the figures the day before.', branch: 'The counting machine jams with the new fifties.|Use the second one, I call the technician.|He comes tomorrow at nine.', contact: 'Forty calls about the new app screen since noon.|What do they ask?|Where the card limit went. I put the answer in the notes.', lending: 'The valuation for the flat in Porto came in €12,000 lower.|Then the loan is above 80%.|Yes. I ask the customer for a larger down payment.', ops: 'A batch of 1,204 payments came in without the purpose field.|Do we send them back?|No, repaired by hand, all out before the cut-off.', treasury: 'Euro funding is five points cheaper after the announcement.|Then we roll the one month.|Done at 2.41.', risk: 'Eleven alerts on one name, all the same salary payment.|False hits?|Yes. I write the rule change.', finance: 'Two branches sent their figures late again.|Which ones?|Faro and Braga. I have them now.', tech: 'Login was slow between 14:02 and 14:19.|Did customers notice?|About 900 had to try again. The pool is larger now.' },
    hospital: { x: 'Emergency had more than 40 patients three evenings in a row.|What do we need to open ward 2C?|Six nurses. Four come from the agency until the new ones start.', ed: 'Two ambulances at once at five, both seen in ten minutes.|Well done. How is the boy in bay 4?|Arm in a cast, on his way home.', ward: 'Bed 12 is free after four, the new patient comes from emergency.|I prepare the pump and the chart.|Thank you. The family is on the way.', surgery: 'Theater 3 ran 50 minutes over, the last hip moves to tomorrow.|Does the patient know?|I told her. She can eat now.', diagnostics: 'The analyzer failed the noon control, we ran it again.|And now?|Within limits. Eight samples repeated.', pharmacy: 'Two orders of the same blood thinner for bed 7.|Did you call the ward?|Yes, one is stopped.', access_billing: 'The insurer wants one more paper for the knee operation.|Which one?|The therapy report. I asked the clinic for it.', records_it: 'The label printers on 3A are offline.|Network or printer?|Network. The socket is swapped tomorrow at seven.', nursing_ops: 'Two nurses are out tonight on ward 2B.|Can the pool cover it?|One from the pool, one stays four hours longer.' },
    software: { x: 'The outage on Tuesday took 41 minutes. The report is public.|Any customer who wants to talk?|Two. I call both today.', support: 'Nine tickets about the calendar sync since lunch.|Same cause?|Yes, engineering has it. I wrote an answer we can all use.', sales: 'The logistics customer signed, 240 seats.|Great! When do they start?|The 12th. Success has the notes.', marketing: 'The film has 4,100 views after a day.|Where do people stop?|At 38 seconds, when we show the settings.', success: 'The bakery group uses only two of its nine workflows.|Do you call them?|Tomorrow at ten. I bring the approval template.', product: 'Six of eight people did not find the second approver.|What did they click?|The gear. I move it to the step itself.', engineering: 'The build is red since 15:40.|Mine, the export test. Give me ten minutes.|Green again. Thank you.', platform: 'The queue reached 40,000 at noon.|Who noticed?|The alert did. Two more workers run now.', finance: 'The cloud bill is €318k, nine less than last month.|Why?|The old test systems are gone.' },
    lawfirm: { x: 'The hospital group wants fixed fees for everything.|Can we do that without losing money?|For leases and supply contracts yes. Disputes stay by the hour.', intake: 'One of the new names is a subsidiary of a client.|Which client?|The pump maker. I sent it to the conflicts partner.', litigation: 'The court moved the hearing to the 21st.|Good, that gives us nine more days.|The exhibits are numbered up to 64.', corporate: 'They want the indemnity cap at 10%.|Our client said 20.|I offer 15 and keep the exceptions.', realestate: 'The landlord signed, the tenant wants the parking in writing.|How many spaces?|Twelve. I add it to the annex.', discovery: 'Batch 14 is done, 2,300 documents.|How many did the second check change?|Forty. Mostly emails with lawyers in copy.', knowledge: 'The share purchase form still names the old court rules.|I change it today.|Send it to Corporate when it is live.', finance: 'The client refuses two hours of travel on the invoice.|Is it in their rules?|Yes. We take them off.', it_ops: 'Three people cannot open files from home.|Since when?|Since the update last night. The old version is back.' },
    consulting: { x: 'The grocery group decides on Thursday.|Who presents?|Emil and I. The slides are final tonight.', bd: 'The offer for the grocery group is at 31 pages.|They asked for 20.|I move the references to the end.', strategy: 'The client sent sales for 380 stores, 32 are missing.|Which ones?|All in the south. I ask their finance team.', ops: 'Changeover on line 2 took 27 minutes today.|It was 61 in October!|And the crew did it alone.', data: 'The store file has 38 numbers twice.|The same shop?|Yes, since the merger. I joined them.', research: 'Who knows somebody in hospital purchasing?|I do, from the clinic project.|Thank you, I write to her today.', talent: 'Strategy needs two people from the 12th.|One is free, one ends on the 19th.|I ask if they can wait a week.', finance: 'The bank has not signed the new rates.|Then we invoice the old ones?|Until the 31st, yes.', it: 'Four laptops for the new people are ready.|With the client tools?|All but one, the license comes tomorrow.' },
    manufacturer: { x: 'The castings for size 65 are late again.|How late?|Nine days. The second foundry sends samples on Monday.', warehouse: 'Bin B-04 was empty, the system said 40.|Where were they?|One row up. I counted the whole rack.', production: 'Station 3 waited 25 minutes for seals.|Wrong size?|Right size, wrong box. It has a new label now.', quality: 'Two housings from the same cast have pores.|Is the rest on hold?|All 46. The foundry gets the photos.', maintenance: 'The bearing on machine 7 runs at 71 degrees.|Can it wait until Saturday?|Yes, if we look at it every shift.', engineering: 'The new impeller gains two points at low flow.|And at full flow?|The same as before. I send the curve.', supply_chain: 'The castings come nine days late.|All of them?|60 pieces. The rest is on the truck.', sales_service: 'The water works ask for six pumps instead of four.|Same date?|Yes. I check it with planning.', finance_hr: 'Twelve people came to the open day.|How many can weld?|Five. Two start next week on trial.' },
    retailer: { x: 'Rugs sold out in eleven stores on Saturday.|When is the next delivery?|The 14th. We move 90 pieces from the south until then.', store: 'The lamp wall is done, it looks great.|Did the price tags fit?|All but three. They come with the next truck.', dc: 'The late truck brought 412 cartons.|Do we put them away tonight?|Half of them. The rug aisle is full.', ecom: 'The size filter hides the round rugs.|Since the update?|Yes. IT changes it tonight.', merch: 'The supplier takes 6% off if we order the whole color.|How many pieces?|1,200. That is five weeks of sales.', marketing: 'The second mail was opened by 26%.|Better than the first. Which line?|The one with the name of the store.', supply: 'Rugs are out in eleven stores.|When does the ship land?|The 14th. We move 90 pieces until then.', finance: 'Two stores closed the till with a difference.|A large one?|€14 and €9. Both found.', it: 'The till in Braga froze again.|The same one?|Number 3. It gets a new disk tomorrow.' },
    logistics: { x: 'Site South was at 93% on time last week.|What do they need?|A second forklift driver at night. The new one starts on Monday.', dock: 'The truck from Vigo is two hours late.|Which door?|Door 7, the electronics wait in lane C.', warehouse: 'We shipped 4,210 lines today.|Any short?|Nine, all from the same pallet.', control: 'The driver is stuck before the bridge.|How long?|An hour. The customer moved the slot to 17:30.', forwarding: 'The vessel skips Sines this week.|What is on it for us?|Eleven containers. Six can go over Lisbon.', customs: 'The lamp shipment needs the test report.|Did you ask the supplier?|Yes, it comes tonight.', service: 'The pharmacy misses one box.|Where was it last scanned?|Door 3. We found it, it goes out at six.', solutions: 'The new customer sends orders without a unit.|All of them?|One in five. The default is set now.', finance: 'The electronics customer disputes the waiting time.|Do we have the gate log?|Yes, 96 minutes. I send it.' },
    carrental: { x: 'The airline wants an answer on the price by Friday.|What is our lowest?|€40 a day. Below that we lose money on every car.', lot: 'Thirty returns between ten and eleven.|Did we get them washed?|All but four. They go out tomorrow.', counter: 'The family with the van lost their voucher.|Did you find it?|In the airline mail. They are on the road.', workshop: 'The windshield for the SUV is in.|Can the car go out tonight?|At seven, the glue needs two hours.', service: 'A customer is locked out of the car in Faro.|Is help on the way?|The partner is there in 25 minutes.', fleet: 'The buyer takes 40 compacts at 2% under market.|All with a service book?|37 of them. I look for the other three.', revenue: 'Faro is at 94% for the long weekend.|Then we go up eight euro.|Done, and SUVs for seven days or more.', marketing: 'Van rental costs us €24 a booking.|The goal is 17.|I lowered the bids and added the airport.', tfp: 'The card terminal in Porto is slow.|Our network?|The provider. They swap the line tomorrow.' }
  };
  function chatsOf(ctx) {
    if (ownCo()) return ownChats(ctx);
    var p = ctx.person, c = ctx.circle, R = OS.rng(OS.hash(p.seed + '|chat')), out = [], used = {}, now = ctx.now, k = 0, vo = voiceOf(ctx), chief = vo === 'chief', me = asContact(p);
    function words(i) { var it = ctx.queue.length ? ctx.queue[i % ctx.queue.length] : spare(ctx, null, 'c' + i), v = wordsFor(ctx, it, entryOf(ctx, it.wfId)); v['new'] = 3 + p.seed % 7; v.Meet = cap(v.meet); return v; }
    function lines(tpl, v, other, back) {
      var o = [], t = now - back * 60000;
      for (var i = 0; i < tpl.length; i += 2) { o.push({ me: tpl[i] === 1, who: tpl[i] === 1 ? me : typeof tpl[i] === 'object' ? tpl[i] : other, text: say(tpl[i + 1], v), at: t }); t += R.int(1, 6) * 60000; }
      return o;
    }
    function old(v, i) { var z = words(i + 3), y; for (y in v) if (y.charAt(0) === 'x') z[y] = v[y]; return z; }      // yesterday it was about another piece of work
    function dm(x, pool, tag, own) {
      if (!x) return;
      var i = R.int(0, pool.length - 1), v; while (used[tag + i] && pool.some(function (u, y) { return !used[tag + y]; })) i = (i + 1) % pool.length;
      used[tag + i] = 1; k++; v = words(k); if (own) { var w = deptWords(ctx, x), z; for (z in w) v[z] = w[z]; }
      var who = asContact(x);
      out.push({ id: 'd' + k, dm: true, name: x.name, who: who, on: R.chance(0.7), sub: x.title, msgs: lines(pool[(i + 1) % pool.length], old(v, k), who, 1440 + k * 31 + R.int(12, 90)).concat(lines(pool[i], v, who, k * 23 + R.int(12, 40))) });
    }
    dm(c.mgr, T_BOSS[vo] || T_BOSS.desk, 'b');
    c.reports.slice(0, chief ? 5 : 3).forEach(function (x) { if (chief || x.levelIdx <= 2) dm(x, T_CHIEF, 'c', true); else dm(x, T_REPORT, 'r'); });
    if (!chief) c.partners.slice(0, 2).forEach(function (x) { dm(x, T_PARTNER, 'x'); });
    c.peers.slice(0, c.reports.length ? 1 : 3).forEach(function (x) { dm(x, T_PEER[vo] || T_PEER.desk, 'p'); });
    var ch = [], team = (vo === 'head' && c.reports.length > 1 ? c.reports : c.peers.length > 1 ? c.peers : c.reports.length > 1 ? c.reports : c.near).slice(0, 4).map(asContact), v = words(1), e = ctx.wfs[0], boss = c.mgr ? asContact(c.mgr) : null, T = T_TEAM[vo] || T_TEAM.desk, eve = [];
    var said = (EVE[ctx.world.org.id] || {})[chief ? 'x' : ctx.dept ? ctx.dept.id : '']; if (said) said = said.split('|');
    if (team.length > 1) eve = lines(said ? [team[1], said[0], 1, said[1], team[0], said[2]] : vo === 'care' ? [team[1], 'Quiet afternoon. {cp} walked to the window and back.', 1, 'Good news. I tell the family.', team[0], 'I stay until the night team is here.'] : vo === 'floor' ? [team[1], 'Everything is out, nothing left on the floor.', 1, '{ref} went with the last one.', team[0], 'Good day. See you tomorrow.'] : [team[1], 'The {doc} for {ref} {are} done and filed.', 1, 'Thank you, I told {cp}.', team[0], 'Good work. See you tomorrow.'], words(4), null, 1440 + 60);
    if (team.length > 1) ch.push({ name: chief ? 'leadership' : slug(ctx.dept ? ctx.dept.name : 'team'), sub: (chief ? team.length + 3 : team.length + 9) + ' members', msgs: eve.concat(lines(chief ? [team[0], T[0], team[1], T[1], 1, T[2], team[2] || team[0], T[3], 1, T[4]] : vo === 'head' ? [team[0], T[0], team[1], T[1], 1, T[2], team[0], T[3]] : [team[0], T[0], team[1], T[1], 1, T[2]].concat(boss ? [boss, T[3]] : []), v, null, 190)) });
    if (chief && c.reports.length > 1) ch.push({ name: 'figures', sub: 'Every Monday, five lines from each department', msgs: c.reports.slice(0, 4).map(function (x, i) { var w = deptWords(ctx, x); return { me: false, who: asContact(x), text: say('{xdept}: {xopen} open {xkinds}, {xlate} past the limit, {xdone} done last week.', w), at: now - (150 - i * 9) * 60000 }; }).concat([{ me: true, who: me, text: 'Thank you. We talk about the red ones on Thursday.', at: now - 100 * 60000 }]) });
    else if (e && team.length) ch.push({ name: slug(e.wf.name).split('-').slice(0, 3).join('-').replace(/-(?:and|of|to|the|for|from|with)$/, ''), sub: 'About: ' + e.wf.name, msgs: lines([team[0], 'The {doc} for {ref} {are} still missing.', 1, vo === 'head' ? 'Who asked for {it}, and when?' : 'I asked for {it} an hour ago.', team[team.length - 1], 'Found {it}. {ref} was in the wrong folder.'], words(2), null, 96) });
    var top = ctx.world.people[ctx.world.topId], mine = top && top.id === p.id, any = team[0] || boss || me;
    if (top) ch.push({ name: 'general', sub: ctx.world.staffCount + ' members', msgs: lines([mine ? 1 : asContact(top), 'A good week so far. Thank you all for the work behind it.', any, 'The coffee machine on our floor works again.', mine ? team[1] || any : 1, 'Best news of the day.'], v, null, 320) });
    ch.forEach(function (x, i) { x.id = 'c' + i; });
    out = ch.concat(out);
    out.forEach(function (t, i) { t.unread = i === 0 ? 0 : R.chance(0.35) ? R.int(1, 3) : 0; });
    return out;
  }

  /* ---------- calendar ---------- */
  /* "Then I read statements and photos, call the customer ..." -> "Read statements and photos" */
  function dayTitle(s) {
    var t = String(s).replace(/\s+/g, ' ').trim().replace(/^The (?:last|first) (?:hour|half hour) (?:is|goes (?:to|on|into)) /i, ''), m = /^(?:[^.:;]{0,48}?\s)?I (?!am\b|have\b|get\b|spend\b)([a-z][^,.:;]*)/.exec(t) || /^(?:[^.:;,]{0,48}?\s)?[Ww]e ([a-z][^,.:;]*)/.exec(t);
    var out = m ? m[1] : t.split(/[,.:;]/)[0].replace(/^(?:Then|First|Next|Later|Finally|Before lunch|After lunch|In the morning|In the afternoon|At the end of the day)\s+/i, '');
    return cap(brief(out.replace(/\s+(?:and|or|with|for|to|of|in|on|at|the|a|my)$/, ''), 44));
  }
  function eventsOf(ctx) {
    var p = ctx.person, R = OS.rng(OS.hash(p.seed + '|cal')), day = (p.day || []).filter(Boolean), meets = ctx.dept && ctx.dept.meetings ? ctx.dept.meetings : [], today = new Date(ctx.now), wd = (today.getDay() + 6) % 7, c = ctx.circle;
    if (wd > 4) wd = 4;
    var ev = [], busy = [[], [], [], [], []], lead = p.levelIdx <= 2;
    function free(d, a, b) { return busy[d].every(function (x) { return b <= x[0] || a >= x[1]; }); }
    function put(d, a, len, title, kind, note, who) { if (!free(d, a, a + len)) return false; busy[d].push([a, a + len]); ev.push({ id: 'e' + ev.length, d: d, a: a, b: a + len, title: title, kind: kind, note: note || '', who: who || '' }); return true; }
    function seek(d, from, len, title, kind, note, who) { for (var a = from; a <= 18 - len; a += 0.5) if (put(d, a, len, title, kind, note, who)) return true; return false; }
    var starts = [8.5, 10, 13.5, 16];
    day.slice(0, 4).forEach(function (s, i) {
      var at = /(\d{1,2}):(\d\d)/.exec(s), h = at ? +at[1] + (+at[2] >= 30 ? 0.5 : 0) : /after lunch/i.test(s) ? 13.5 : /last hour|end of the day|before I leave|evening/i.test(s) ? 16.5 : starts[i];
      seek(wd, OS.clamp(h, 8, 17), i === 0 ? 1 : 1.5, dayTitle(s), 'work', s, '');
    });
    if (ownCo()) { ctx.queue.forEach(function (it, i) { var dd = i % 5; if (dd !== wd) seek(dd, [9, 13.5, 10.5, 15][i % 4], 1.5, brief(it.title, 44), 'work', it.title, it.ref); }); return { list: ev, today: wd, monday: new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7)) }; }
    var room = ['Meeting room 1', 'Meeting room 2', 'By video', 'Boardroom'];
    meets.forEach(function (m, i) { var dly = /daily|morning|shift|huddle|stand-up/i.test(m), t = /morning|huddle|stand-up|briefing/i.test(m) ? 8 : [11.5, 15, 9.5, 14][i % 4]; if (dly) for (var d = 0; d < 5; d++) put(d, t, 0.5, m, 'meet', 'Every day', room[i % 4]) || seek(d, t + 0.5, 0.5, m, 'meet', 'Every day', room[i % 4]); else seek((wd + i * 2) % 5, t, 1, m, 'meet', 'Every week', room[i % 4]); });
    for (var d = 0; d < 5; d++) put(d, 12.5, 1, 'Lunch', 'free', '', '');
    if (c.mgr) seek((wd + 1 + p.seed % 3) % 5, 11, 0.5, c.mgr.first + ', one to one', 'one', c.mgr.name + ', ' + c.mgr.title, 'By video');
    c.reports.slice(0, lead ? 5 : 2).forEach(function (x, i) { seek(i % 5, 14 + (i % 2) * 1.5, 0.5, x.first + ', one to one', 'one', x.name + ', ' + x.title, 'My office'); });
    ctx.queue.forEach(function (it, i) { var dd = i % 5; if (dd !== wd && ev.filter(function (e) { return e.d === dd; }).length < (lead ? 6 : 4)) seek(dd, R.pick([9, 9.5, 10.5, 14, 15]), R.pick([1, 1.5]), brief(it.title, 44), 'work', it.title, it.ref); });
    return { list: ev, today: wd, monday: new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7)) };
  }

  /* ---------- numbers: one sheet per workflow, whose marked line is the record in hand ---------- */
  var NEG = /deductible|depreciation|discount|rebate|refund|allowance|tax withheld|credit|write-?off|deposit/i, CAPS = /limit|authority|ceiling|budget|target|plan/i;
  var WORDY = /\b(?:managers?|owners?|officers?|directors?|partners?|lawyers?|clerks?|analysts?|nurses?|witness(?:es)?|teams?|supervisors?|asking|wishes|plate|offen[sc]e|phase|industry|source|fact|names?|identity|address|descriptions?|location|status|role|type|line|goals|dates?)\b|^(?:times?|size)$/i;
  /* what stands under a heading: money, a share, hours, days, a weight, a score, a count, or a mark that something is there */
  var UNIT = [['ratio', /debt service cover/i], ['pct', /percent|\brates?$|ratios?$|utilization|sell-through|accuracy|^margin$|capacity gain|on-time|service levels?$|uplift/i], ['hours', /\bhours?$|labor time|waiting time|cycle times?|downtime|overtime/i], ['days', /\bdays?\b|^term$|length|delivery window/i], ['kg', /weight/i], ['score', /scores?$|^fall$|pain/i],
    ['money', /amounts?$|prices?$|premium$|costs?$|\bfees?$|spend|sales$|revenue|^rent$|refunds?$|charges?$|^tax$|^net$|depreciation|^reserves?|deductible|^limits?$|^paid$|savings|billings|collections|accruals|expenses|debt|deposits?$|^duty$|values?$|^fuel|freight|linehaul|^paint$|unbilled|write-downs|discounts?$|^travel$|arrears|compensation|quotes?$|^retention$|^parts$|interest$|^extras$|surcharge|redress|sums insured|guarantee|^loans?$|^exposures$/i],
    ['count', /clicks|conversions|sign-ups|form fills|\bunits$|quantit|volumes?$|^cases$|claims$|customers|^contacts$|tickets|complaints|cancellations|no-shows|errors|duplicates|questions|^jobs$|lanes|containers|pallet|orders?$|order lines|shipments|seat|pull requests|closed issues|stock|inventory|^people$|registers|voids|no-sales|doses|new items|floats|depositions|^open$|^checked$|^to do$|^boxes$|spaces|photos|users?$|messages|emails/i]];
  function unitOf(t) { for (var i = 0; i < UNIT.length; i++) if (UNIT[i][1].test(t)) return UNIT[i][0]; return 'chk'; }
  function figureFor(t, u, R) {
    if (u === 'pct') return +(/accuracy|on-time|service|utiliz|sell-through/i.test(t) ? R.range(62, 98.5) : /duty|interest|fee|tax/i.test(t) ? R.range(1.5, 12) : R.range(6, 41)).toFixed(1);
    if (u === 'ratio') return +R.range(0.92, 2.35).toFixed(2);
    if (u === 'hours') return +R.range(0.3, /overtime|^hours|approved/i.test(t) ? 9.5 : 4.2).toFixed(1);
    if (u === 'days') return R.int(2, 30); if (u === 'kg') return R.int(12, 520) * 10; if (u === 'score') return R.int(0, 8);
    if (u === 'money') return /sales|revenue|billings|value/i.test(t) ? R.int(40, 620) * 100 : R.int(12, 880) * 10;
    return /clicks/i.test(t) ? R.int(420, 9200) : /conversions|sign-ups|form fills/i.test(t) ? R.int(6, 240) : /unit|quantit|volume|stock|inventory|pallet/i.test(t) ? R.int(12, 900) : R.int(0, 24);
  }
  /* the head of the first column: "Claim no.", but a meeting, a pack or a person is just numbered */
  var NUMBERED = /(?:claim|invoice|case|order|ticket|contract|quote|policy|loan|lease|shipment|delivery|alert|dispute|permit|batch|container|declaration|bid|tender|matter|payment|card|vehicle|\bcar|load|admission|complaint|incident|product|submission|proposal|campaign|promotion|memo|prescription|mortgage|renewal|returned part|reservation|booking|appointment|work item)$/i;
  function colHead(x) { return cap(plainText(x.replace(/^(?:check|measure|warn|collect|compare|confirm|review|copy|gather|count|list|note)\s+(?=[a-z])/i, ''))); }
  function sheetOf(ctx, rec) {
    if (ownCo()) return null;
    var seed = OS.hash(ctx.person.seed + '|sheet|' + rec.wf.id), R = OS.rng(seed), money = !!rec.money, best = null;
    rec.rows.forEach(function (r, i) { var l = r.items.filter(function (x) { return !WORDY.test(x) && !/^\d/.test(x) && x.toLowerCase() !== rec.party.label.toLowerCase(); }), s = l.length + (r.kind === 'calc' ? 3 : r.kind === 'type' ? 1 : 0); if (l.length > 1 && r.items.length <= 5 && (!best || s > best.s)) best = { s: s, items: l.slice(0, 4), i: i }; });
    if (!best && !rec.rows.some(function (r) { return r.kind === 'calc'; })) return null;
    var items = best ? best.items : money ? ['Net', 'Tax'] : ['Open', 'Checked', 'To do'], U = items.map(unitOf), cash = U.filter(function (u, i) { return u === 'money' && !CAPS.test(items[i]); }).length, marks = U.filter(function (u) { return u === 'chk'; }).length;
    var base = money && best ? cash ? 'Amount' : rec.money : null, first = 3 + (base ? 1 : 0), at0 = function (re) { for (var i = 0; i < items.length; i++) if (re.test(items[i])) return i; return -1; };
    /* the last column: a sum where all of it is money or counts, else what this list is for */
    var spend = at0(/spend|cost/i), conv = at0(/conversions|sign-ups|form fills/i), sale = at0(/sales|revenue/i), mar = at0(/^margin$/i), bill = at0(/^billings$/i), coll = at0(/^collections$/i), mode = bill >= 0 && coll >= 0 ? 'got' : spend >= 0 && conv >= 0 ? 'per' : sale >= 0 && mar >= 0 ? 'share' : cash + (base ? 1 : 0) > 1 && cash ? 'sum' : U.every(function (u) { return u === 'count'; }) ? 'sum' : marks > 1 ? 'frac' : U.every(function (u) { return u === 'pct' || u === 'score'; }) ? 'avg' : 'ok';
    var total = mode === 'got' ? 'Collected' : mode === 'per' ? 'Cost per result' : mode === 'share' ? 'Margin, amount' : mode === 'frac' ? 'Complete' : mode === 'avg' ? 'Average' : mode === 'ok' ? 'Result' : money && cash ? rec.money : 'Total';
    if (base === total) total = 'Total'; if (base && items.some(function (x) { return x.toLowerCase() === base.toLowerCase(); })) base = 'Amount due';
    if (items.some(function (x) { return x.toLowerCase() === total.toLowerCase(); })) total = 'Result';
    var cols = [{ t: NUMBERED.test(rec.kind) && rec.kind.length < 15 ? cap(rec.kind) + ' no.' : 'Number', k: 'ref', w: 92 }, { t: rec.party.label, k: 'name', w: 136 }, { t: 'Date', k: 'date', w: 62 }];
    if (base) cols.push({ t: base, k: 'n', u: 'money', w: 78 });
    items.forEach(function (x, i) { cols.push({ t: colHead(x), k: U[i] === 'chk' ? 'c' : 'n', u: U[i], w: 82, sign: mode !== 'sum' || U[i] !== (cash ? 'money' : 'count') ? 0 : base ? (NEG.test(x) ? -1 : CAPS.test(x) ? 0 : 1) : CAPS.test(x) ? 0 : NEG.test(x) ? -1 : 1 }); });
    cols.push({ t: total, k: mode === 'frac' || mode === 'ok' ? 'c' : 'sum', u: mode === 'avg' ? U[0] : mode === 'got' ? 'pct' : mode === 'per' ? 'cents' : mode === 'sum' && !cash ? 'count' : 'money', w: 88 }, { t: 'Status', k: 'st', w: 88 });
    var rows = [], amount = money ? numOf(rec.amount) || 4200 : 0, at = 4 + seed % 3, nRows = 15, q = ctx.queue.filter(function (it) { return it !== rec.item; });
    for (var i = 0; i < nRows; i++) {
      var me = i === at, it = me ? rec.item : q[i < at ? i : i - 1], v = it ? it.vals : genVals(OS.hash(seed + 'r' + i)), row = [], sum = 0, big = Math.round(me ? amount : Math.max(80, amount * R.range(0.2, 1.8))), full = me || R.chance(0.62), gap = R.int(0, Math.max(0, marks - 1)), nth = 0;
      var parts = items.map(function (x, j) { if (U[j] === 'chk') return full || nth++ !== gap && R.chance(0.8) ? 'OK' : R.pick(['Open', 'Missing']); if (U[j] === 'money' && money) return base ? (CAPS.test(x) ? Math.ceil(big * R.range(1.3, 3) / 500) * 500 : Math.round(big * R.range(0.03, 0.2))) : 0; return figureFor(x, U[j], R); });
      if (money && !base) { parts[0] = Math.round(big / 1.23); for (var z = 1; z < parts.length; z++) parts[z] = z === parts.length - 1 ? big - parts[0] : 0; }
      if (mode === 'got') parts[coll] = Math.round(parts[bill] * R.range(0.55, 0.99) / 10) * 10;
      if (mode === 'per') parts[spend] = Math.round(parts[conv] * R.range(4, 38));
      var add = 0; items.forEach(function (x, j) { var c = cols[first + j]; if (c.sign) add += c.sign * parts[j]; });
      row.push(me ? rec.ref : it ? it.ref : refFor(ctx, { title: '', vals: v }, rec.entry), me ? rec.party.value : /^[A-Z]/.test(rec.party.value) && rec.party.value === rec.item.vals.co ? v.co : v.name, fmtDate(new Date(ctx.now - (i * 0.9 + R.range(0.1, 0.9)) * 864e5)));
      if (base) row.push(mode === 'sum' ? big - add : big);
      parts.forEach(function (x) { row.push(x); });
      var good = parts.filter(function (x, j) { return U[j] === 'chk' && x === 'OK'; }).length, all = good === marks;
      sum = mode === 'got' ? +(parts[coll] / parts[bill] * 100).toFixed(1) : mode === 'per' ? parts[spend] / Math.max(1, parts[conv]) : mode === 'share' ? Math.round(parts[sale] * parts[mar] / 100) : mode === 'frac' ? good + ' of ' + marks : mode === 'ok' ? all ? 'OK' : 'Check' : mode === 'avg' ? +(parts.reduce(function (a, b) { return a + b; }, 0) / parts.length).toFixed(1) : base ? big : add;
      row.push(sum, me ? 'In progress' : all ? R.pick(['Done', 'Done', 'Checked']) : R.pick(['Open', 'Waiting']));
      rows.push(row);
    }
    var L = first + items.length - 1, fx = mode === 'got' ? function (r) { return '=' + A1(first + coll, r) + '/' + A1(first + bill, r); } : mode === 'per' ? function (r) { return '=' + A1(first + spend, r) + '/' + A1(first + conv, r); } : mode === 'share' ? function (r) { return '=' + A1(first + sale, r) + '*' + A1(first + mar, r); } : mode === 'frac' ? function (r) { return '=COUNTIF(' + A1(first, r) + ':' + A1(L, r) + ',"OK")&" of ' + marks + '"'; } : mode === 'avg' ? function (r) { return '=AVERAGE(' + A1(first, r) + ':' + A1(L, r) + ')'; } : mode === 'ok' ? function (r) { return '=IF(COUNTBLANK(' + A1(first, r) + ':' + A1(L, r) + ')=0,"OK","Check")'; } : null;
    return { cols: cols, rows: rows, at: at, money: money, first: first, items: items.length, calcRow: best ? best.i : -1, fx: fx, name: brief(rec.wf.name, 34) };
  }
  /* a register: the fields of the trade as columns, one line per work item. For every spreadsheet no step counts in */
  function registerOf(ctx, a, rec) {
    var T = tradeOf(ctx, a.name, rec), t = TR[T], want = (t.l || '').split('~').filter(Boolean), names = parts(t.f).map(function (x) { return x[0]; }), rows = [], items = ctx.queue.slice(0, 9), i, F, cols, k;
    names.forEach(function (n) { if (want.length < 6 && want.indexOf(n) < 0) want.push(n); });
    for (i = items.length; i < 16 && !ownCo(); i++) { var v = genVals(OS.hash(ctx.person.seed + a.name + 'reg' + i)); items.push({ ref: refFor(ctx, { title: '', vals: v }, rec ? rec.entry : ctx.wfs[0]), seed: OS.hash(ctx.person.seed + a.name + 'reg' + i), vals: v, title: '', status: ['Done', 'Done', 'Open', 'Waiting', 'Done'][i % 5] }); }
    items.forEach(function (it) { F = fieldsOf(ctx, it, T); rows.push([it.ref].concat(want.map(function (n) { return valOf(F, n); }), [it.status])); });
    cols = [{ t: 'Number', k: 'ref', w: 92 }].concat(want.map(function (n, j) { var num = rows.every(function (r) { return !r[j + 1] || isNum(r[j + 1]); }), w = rows.reduce(function (m, r) { return Math.max(m, String(r[j + 1]).length); }, n.length); return { t: n, k: num ? 'v' : 'x', w: OS.clamp(Math.round(w * 6.4) + 14, 66, 190) }; }), [{ t: 'Status', k: 'st', w: 88 }]);
    k = Math.max(0, st && st.item >= 0 && st.item < 9 ? st.item : 0);
    return { cols: cols, rows: rows, at: k, first: 1, items: 0, calcRow: -1, fx: null, name: rec ? brief(rec.wf.name, 34) : nm(a) };
  }
  function A1(c, r) { return String.fromCharCode(65 + c) + (r + 2); }       // row 1 holds the headers

  /* ---------- papers ---------- */
  var DOC_TYPES = [
    ['bill', /(invoice|quote|quotation|estimate|bill|pre-bill|remittance|remittance advice|voucher|purchase order|credit note|statement)s?$/i],
    ['table', /(list|log|schedule|roster|rota|sheet|manifest|forecast|export|extract|tracker|index|timesheet|budget|model|scorecard|checklist|calendar|comparison|table|run file|figures|targets|ranking|snapshot|listing|entries)s?$|\b(?:payment|data|order|customer) file$/i],
    ['contract', /(agreement|contract|terms|policy|lease|treaty|endorsement|amendment|mandate|markup|redline|intent|statement of work|guidelines|settings|procedure)s?$/i],
    ['letter', /(letter|notice|reply|response|acknowledgment|reminder|invitation|confirmation|email|inquiry|query|complaint|question|note|advice|announcement|offer|appeal|objection|notification|feedback|comment|alert|message|escalation)s?$/i],
    ['pack', /(pack|deck|presentation|storyline|one-pager)s?$/i],
    ['form', /(request|form|order|approval|authorization|application|referral|requisition|permit|certificate|claim|ticket|card|booking|receipt|record|declaration|instruction|assignment|prescription|consent|registration|submission|sign-off|filing|lading|decision|acceptance|attestation|questionnaire|return|payment|assessment|check)s?$/i],
    ['report', /./]
  ];
  function docType(name) { for (var i = 0; i < DOC_TYPES.length; i++) if (DOC_TYPES[i][1].test(name)) return DOC_TYPES[i][0]; return 'report'; }
  var GOODS = {
    insurance: ['Front bumper', 'Headlight unit', 'Paint, two panels', 'Labor, 6 hours'], bank: ['Loan processing', 'Property valuation', 'Registry entry', 'Account set-up'], hospital: ['Chest X-ray, two views', 'Blood count', 'Room, one night', 'Medication, day 1'],
    software: ['Platform, annual plan', 'Extra seats, 25', 'Onboarding', 'Priority support'], lawfirm: ['Document review, 12 hours', 'Contract drafting, 6 hours', 'Court filing fee', 'Travel'], consulting: ['Discovery, two weeks', 'Workshop, two days', 'Data model', 'Final report'],
    manufacturer: ['Pump housing PH-200', 'Impeller, bronze', 'Shaft seal kit', 'Motor, 15 kW'], retailer: ['Oak side table', 'Linen cushion, set of 4', 'Wool throw', 'Table lamp'], logistics: ['Pallet storage, 40 places', 'Pick and pack, 1,200 lines', 'Transport, 2 trailers', 'Customs entry'], carrental: ['Compact car, 3 days', 'Fuel', 'Extra driver', 'Cleaning']
  };
  /* what a chief approves, or what a department that only supports the others buys */
  var GOODS_BY = [
    [/\bIT\b|technolog|\btech\b|platform|records/i, ['Laptops, 12', 'Support contract, 1 year', 'Extra storage, 2 TB', 'Network switch']],
    [/people|\bHR\b|talent|staffing/i, ['Job ad, 30 days', 'Training, two days', 'Health checks, 25', 'Temporary staff, 2 weeks']],
    [/marketing/i, ['Photo day in the studio', 'Printing, 5,000 leaflets', 'Ad space, two weeks', 'Short film, 30 seconds']],
    [/financ|accounting|risk|legal|executive|management|research|knowledge/i, ['Office rent, one month', 'External audit, stage 1', 'Software licenses, 40', 'Cleaning, one month']]
  ];
  function goods(ctx) {
    var org = ctx.world.org.id, D = ctx.world.org.departments, n = ctx.dept ? ctx.dept.name : '', core = GOODS[org] || ['Work, 8 hours', 'Material', 'Transport', 'Documentation'], sd = OS.hash(ctx.person.seed + 'goods');
    if (ctx.person.levelIdx <= 1) return ['Two positions, ', 'Training budget, ', 'New laptops, ', 'Travel, '].map(function (t, i) { return t + D[(sd + i * 3) % D.length].name; });
    if (/financ|accounting/i.test(n) && has(' lawfirm manufacturer retailer logistics ', org)) return core;
    for (var i = 0; i < GOODS_BY.length; i++) if (GOODS_BY[i][0].test(n)) return GOODS_BY[i][1];
    return core;
  }
  /* ================= the fields of each trade =================
     What a record really holds in the system of its trade: a claim has a policy, a loss date and a reserve, a load has a pickup
     window and pallets. One line per trade: f fields, t a table (title; columns; rows), p the stages, n the menu, r the rail, l the
     fields that become columns in a list. A field is "Label:value"; choices are parted by ~; a value may hold
       e600..14000 euros   n5..60 a whole number   f2.9..6.4 with decimals   d-34..-3 a date, days from now   t-7..-1 a date with
       the time, hours from now   h8..17 a time   #HO-7 a code with seven digits   @name @co @last @city @me ... from the world.
     The same record gives the same values in every program. */
  var TR = {
    own: { p: 'Open~In work~Checked~Done', n: 'Work~Papers~People', r: 'Steps~Papers~People~History', l: 'Workflow~Goes to~Program', f: 'Workflow:|Starts:|Comes from:|Goes to:|Paper:|Program:|By hand:', t: '' },
    claim: { p: 'Reported~Assigned~Investigation~Evaluation~Settled', n: 'Desktop~Claims~Exposures~Reserves~Payments~Reports', r: 'Summary~Loss details~Exposures~Parties~Notes~Documents~Payments', l: 'Date of loss~Cause of loss~Reserve',
      f: 'Policy no.:#HO-7|Date of loss:d-34..-3|Cause of loss:Water damage~Storm~Kitchen fire~Theft~Rear-end collision~Hail on a car|Loss location:@city|Reserve:|Paid to date:|Deductible:€250~€500~€1,000', t: '@expo' },
    policy: { p: 'Submission~Quoted~Referred~Bound~Issued', n: 'Desktop~Accounts~Policies~Quotes~Renewals~Reports', r: 'Summary~Risk details~Locations~Coverages~Pricing~Loss history~Documents', l: 'Insured~Line of business~Annual premium',
      f: 'Insured:@co|Line of business:Commercial property~Motor fleet~Public liability~Cyber~Home|Policy period:@year|Broker:@last Brokers~@last and @last|Annual premium:|Limit:€1M~€2.5M~€5M~€10M|Loss ratio, 5 years:n18..74%', t: '@cov' },
    bill: { p: 'Invoiced~Due~Reminder~Notice~Cancelled', n: 'Desktop~Accounts~Invoices~Payments~Producers~Reports', r: 'Summary~Invoices~Payments~Payment plan~Disbursements~Notes', l: 'Payment plan~Amount due~Past due', f: 'Account:#BA-6|Payment plan:Monthly, 12 parts~Quarterly~Annual|Amount due:e120..4800|Past due:€0~€0~e90..900|Next invoice:d3..28|Last payment:d-40..-4|Paid by:Direct debit~Bank transfer~Card', t: 'Invoices;Invoice:#IN-6|Due:d-60..20|Amount:e90..1400|Status:Paid~Paid~Open~Overdue;4' },
    account: { l: 'Account~Product~Available balance', f: 'Customer no.:#7|Account:@iban|Product:Current account~Savings account~Business account~Premium account|Available balance:e240..38400|Arranged overdraft:€0~€500~€1,000~€2,000|Customer since:n2004..2022y|Identity check due:d20..420', t: 'Mandates;Name:@name|Right:!Holder~Signatory, alone|Card:#**4|Valid until:d200..1400;2' },
    loan: { p: 'Application~Analysis~Credit decision~Documents~Funded', n: 'Desktop~Pipeline~Borrowers~Collateral~Covenants~Reports', r: 'Summary~Financials~Collateral~Covenants~Pricing~Decision~Documents', l: 'Borrower~Facility~Loan amount', f: 'Borrower:@co|Facility:Term loan~Revolving credit~Mortgage~Equipment loan|Loan amount:@amt|Term:n5..25 years|Interest:f2.9..6.4%|Loan to value:n42..84%|Internal rating:BB+~BBB-~BBB~A-~B+', t: '@coll' },
    alert: { p: 'Alerted~Assigned~Reviewed~Escalated~Decided', n: 'Alerts~Cases~Customers~Lists~Reports~Rules', r: 'Summary~Transactions~Customer~Network~Earlier alerts~Evidence~Decision', l: 'Scenario~Score~Flagged amount', f: 'Scenario:Rapid movement of funds~Payments just below the limit~High-risk country~Unusual cash deposits~Name match|Score:n52..97 of 100|Customer risk:Low~Medium~High|Flagged amount:|Transactions:n5..42|Look-back:90 days~180 days~12 months|Report due:d2..28', t: 'Largest transactions;Date:d-60..-2|Counterparty:@co|Country:PT~ES~AE~CY~GB~LT|Amount:e900..48000;4;desc' },
    kyc: { p: 'Collect~Verify~Screen~Rate~Approve', n: 'Tasks~Clients~Structures~Screening~Reviews~Reports', r: 'Summary~Structure~Owners~Screening~Risk rating~Documents~Decision', l: 'Legal form~Risk rating~Next review', f: 'Legal form:Limited company~Public company~Partnership~Family company|Registration no.:#9|Country:Portugal~Spain~Luxembourg~Ireland|Beneficial owners:n1..3|Expected turnover:e200000..9000000|Risk rating:Low~Medium~High|Next review:d90..720', t: '@own' },
    payment: { p: 'Received~Matched~Investigation~Answered~Closed', n: 'Queue~Payments~Messages~Returns~Counterparties~Reports', r: 'Summary~Messages~Parties~Charges~Notes~History', l: 'Value date~Beneficiary~Amount', f: 'Amount:@amt|Value date:d-4..1|Sender:@name|Beneficiary:@co|Beneficiary bank:@bic|Message type:pacs.008~pacs.009|Charges:SHA~OUR~BEN', t: 'Messages;Time:h8..14|Message:!pacs.008 sent~pacs.002 accepted~camt.056 recall~camt.029 answer|Direction:!Out~In~Out~In|State:!Matched~Matched~Sent~Waiting;4;asc' },
    trade: { p: 'Quoted~Dealt~Confirmed~Settled~Matured', n: 'Positions~Deals~Limits~Cash~Curves~Reports', l: 'Instrument~Notional~Maturity', f: 'Instrument:Government bond~Interest rate swap~FX forward~Term deposit|Notional:e2000000..60000000|Trade date:d-12..-1|Maturity:=Instrument:d700..2900~d1400..2900~d30..180~d30..90|Rate:=Instrument:f2.3..3.4%~f2.2..2.9%~f1.05..1.11~f1.9..2.6%|Counterparty:@last Bank~@last & Co.|Limit used:n22..91%', t: '@pos' },
    reg: { p: 'Collect~Fill~Validate~Sign off~Submitted', n: 'Returns~Cells~Validation~Submissions~Calendar', l: 'Return~Submission due~Validation errors', f: 'Return:Own funds~Liquidity coverage~Large exposures~Operational risk~Solvency|Reference date:d-30..-5|Submission due:d4..40|Cells filled:n240..3900|Validation errors:n0..14|Version:n1..4|Signed off by:@name', t: 'Templates;Template:C 01.00~C 02.00~C 72.00~C 73.00|Cells:n40..900|Errors:n0..6|State:Validated~Validated~Open;4' },
    ed: { n: 'Track board~Chart~Orders~Results~Notes~Discharge', r: 'Triage~Results~Orders~Medications~Notes~Discharge', l: 'Chief complaint~Acuity~Arrival', f: 'Chief complaint:Chest pain~Shortness of breath~Abdominal pain~Fall, hip pain~Fever and cough~Headache|Acuity:=Chief complaint:ESI 2~ESI 2~ESI 3~ESI 3~ESI 3~ESI 4|Arrival:t-7..-1|Mode of arrival:=Chief complaint:Ambulance~Ambulance~Walk-in~Ambulance~Walk-in~Walk-in|Attending:Dr. @last|Bed:ED n2..24|Disposition:Pending~Admit~Discharge', t: '@lab' },
    inpt: { l: 'Admitting diagnosis~Attending~Expected discharge', f: 'Admitting diagnosis:Community-acquired pneumonia~Heart failure~Hip fracture~Cellulitis~COPD exacerbation~Atrial fibrillation|Admitted:t-160..-20|Attending:Dr. @last|Expected discharge:d0..4|Diet:=Admitting diagnosis:Regular~Cardiac~Regular~Regular~Regular~Cardiac|Activity:=Admitting diagnosis:Up with help~Up with help~Bed rest~Walks alone~Up with help~Walks alone|Weight:n52..108 kg', t: '@lab' },
    or: { n: 'Schedule~Cases~Preference cards~Counts~Implants~Reports', r: 'Case~Readiness~Times~Counts~Implants~Notes', l: 'Procedure~Surgeon~Scheduled start', f: 'Procedure:Total hip replacement~Gallbladder removal, laparoscopic~Knee arthroscopy~Hernia repair~Appendectomy|Surgeon:Dr. @last|Room:OR n1..8|Scheduled start:h10..16|Estimated length:=Procedure:110 min~75 min~45 min~60 min~50 min|Anesthesia:=Procedure:Spinal~General~General~Spinal~General|Side:=Procedure:Left~Not applicable~Right~Left~Not applicable', t: 'Readiness;Check:Consent signed~History and physical~Blood type and screen~Implant on site~Site marked|By:?@name|At:?h7..9|State:Done~Done~Done~Missing;5;asc' },
    lab: { n: 'Worklist~Specimens~Results~Quality control~Reports', r: 'Specimen~Results~Earlier results~Quality control~Notes', l: 'Specimen~Collected~Priority', f: 'Specimen:Blood, EDTA~Serum|Accession no.:#8|Collected:t-6..-1|Ordered by:Dr. @last|Priority:Routine~STAT~Timed|Analyzer:=Specimen:Hematology line 2~Chemistry line 1|Delta check:Passed~Passed~Review', t: '@lab' },
    rx: { n: 'Verify~Patients~Dispense~Clinical~Inventory~Reports', r: 'Order~Allergies~Interactions~Labs~Medications~Notes', l: 'Medication order~Frequency~Ordered by', f: 'Medication order:Vancomycin 1 g IV~Warfarin 5 mg~Cefazolin 2 g IV~Meropenem 1 g IV~Amiodarone 200 mg|Frequency:=Medication order:Every 12 h~Once a day~Every 8 h~Every 8 h~Twice a day|Ordered by:Dr. @last|Weight:n48..104 kg|Creatinine clearance:n24..118 mL/min|Interaction check:=Medication order:None~1 severe~None~1 moderate~1 severe|First dose due:h16..21', t: '@med' },
    img: { n: 'Worklist~Exams~Protocols~Reports~Teaching', r: 'Exam~Priors~Report~Critical results~Notes', l: 'Exam~Priority~Performed', f: 'Exam:CT chest with contrast~CT head~Chest X-ray, 2 views~MRI lumbar spine~Ultrasound abdomen|Accession no.:#8|Priority:STAT~Urgent~Routine|Ordered by:Dr. @last|Performed:t-5..-1|Images:=Exam:n280..460~n90..180~2~n140..260~n24..48|Reason for exam:=Exam:Chest pain~Fall~Cough and fever~Back pain~Abdominal pain', t: 'Earlier exams;Exam:Chest X-ray~CT head~CT abdomen~Ultrasound|Date:d-900..-20|Read by:Dr. @last|Result:No change~New finding~Normal;3;desc' },
    hbill: { p: 'Registered~Coded~Billed~Denied~Paid', n: 'Work queues~Accounts~Claims~Denials~Payments~Reports', r: 'Account~Coverage~Charges~Claims~Remittance~Notes', l: 'Payer~Total charges~Denial code', f: 'Payer:National Health Plan~Unity Health~Meridian Insurance~Coastal Mutual|Admission:d-40..-12|DRG:194~470~291~603~690|Total charges:|Expected payment:|Denial code:CO-16~CO-50~CO-197~None|Days in receivables:n8..96', t: '@chg' },
    chart: { p: 'Received~Checked~Collected~Reviewed~Sent', n: 'Requests~Charts~Abstraction~Audit~Reports', r: 'Request~Chart~Pages~Authorization~Audit log', l: 'Request type~Pages~Received', f: 'Request type:Release of records~Audit~Abstraction|Requested by:Insurer~Attorney~Patient|Dates of service:d-200..-90|Pages:|Authorization:Valid~Expires soon|Received:d-9..-1|Fee:€0~€18~€35', t: 'Documents in this request;Document:Discharge summary~Lab results~Operative note~Imaging report|Date:d-200..-90|Pages:n2..64|State:Ready~Ready~Missing;4;asc' },
    dev: { n: 'Inbox~My issues~Projects~Cycles~Views', r: 'Mine~My team~Backlog~In review~Done', l: 'Type~Priority~Estimate', f: 'Summary:@task|Type:Story~Bug~Task|Priority:High~Medium~Low|Sprint:Sprint n41..58|Estimate:1 point~2 points~3 points~5 points~8 points|Component:@part|Fix version:f4.10..4.90|Reporter:@name', t: 'Linked issues;Key:#@pre-4|Summary:@bug|State:Done~In review~To do;4' },
    support: { r: 'Mine~My team~Unassigned~On hold~Solved', l: 'Organization~Plan~Product area', f: 'Organization:@co|Plan:Team~Business~Enterprise|Priority:Normal~High~Urgent|Type:Question~Problem~Incident|Product area:Connectors~Billing~Sign-in~Workflow builder|Open tickets:n1..6|Satisfaction:Good~Not rated~Good', t: 'Earlier tickets;Ticket:#5|Subject:Export stops at 10,000 rows~Invoice to the wrong address~Cannot sign in with company login~Webhook sent twice|Solved:d-200..-9|Rating:Good~Not rated;3;desc' },
    deal: { p: 'Qualify~Discovery~Proposal~Negotiation~Closed', n: 'Home~Accounts~Contacts~Opportunities~Activities~Reports', l: 'Account~Close date~Amount', f: 'Account:@co|Amount:@amt|Close date:d6..80|Probability:20%~40%~60%~75%~90%|Forecast:=Probability:Pipeline~Pipeline~Best case~Best case~Commit|Lead source:Website~Referral~Event~Outbound|Next step:=Probability:Book a first call~Book a demo~Send the proposal~Legal review~Get the signature', t: 'Buying group;Name:@name|Role:!Economic buyer~Champion~Technical evaluator|Last contact:d-20..-1|Stance:For~Neutral~For;3;desc' },
    hr: { p: 'Applied~Screen~Interview~Offer~Hired', n: 'Home~People~Jobs~Candidates~Time off~Reports', r: 'Profile~Job~Interviews~Pay~Documents~Notes', l: 'Position~Start date~Salary band', f: 'Position:@role|Department:@dept|Contract:Permanent~Fixed term~Part time|Start date:d14..80|Salary band:B2~C1~C3~D1|Hiring manager:@name|Location:@city', t: 'Stages;Step:!Application review~Phone interview~Team interview~Reference check|Date:?d-24..-2|With:@name|Result:!Passed~Passed~Passed~Open;4;asc' },
    ap: { p: 'Received~Matched~Approved~Posted~Paid', n: 'My home~Invoices~Payments~Suppliers~Journals~Reports', l: 'Supplier~Due date~Net amount', f: 'Supplier:@sup|Invoice no.:#6|Invoice date:d-34..-4|Due date:d-3..26|Net amount:@net|VAT, 23%:@vat|Purchase order:#PO-6', t: '@post' },
    matter: { p: 'Opened~Drafting~Review~Filed~Closed', n: 'Workspaces~Matters~Documents~Email~Checked out~Reports', r: 'Overview~Correspondence~Drafts~Filings~Research~Billing~Notes', l: 'Client~Practice~Next deadline', f: 'Client:@co|Matter no.:#5-000n1..9|Practice:@prac|Responsible partner:@name|Next deadline:d2..30|Fee arrangement:Hourly~Fixed fee~Capped fee|Unbilled time:e2400..48000', t: 'Latest time entries;Date:d-12..-1|Timekeeper:@name|Work:Review of documents~Drafting~Call with the client~Research|Hours:f0.3..6.5;4;desc' },
    intake: { p: 'Request~Conflicts~Terms~Engagement~Opened', n: 'Requests~Clients~Conflicts~Terms~Matters~Reports', r: 'Request~Parties~Conflicts~Identity~Fees~Engagement letter', l: 'New client~Conflict search~Expected fees', f: 'New client:@co|Adverse parties:n1..5|Practice:@prac|Originating partner:@name|Expected fees:e20000..400000|Conflict search:3 hits, 1 open~3 hits, all cleared|Engagement letter:Draft~Sent~Signed', t: 'Search hits;Party:@co|Relation:!Former client~Adverse party~Related company|Matter:#5-000n1..9|Result:!Cleared~Cleared~Open;3' },
    docket: { p: 'Filed~Served~Calendared~Answered~Heard', n: 'Calendar~Cases~Deadlines~Filings~Rules~Reports', r: 'Case~Deadlines~Filings~Parties~Rules~Reminders', l: 'Court~Next event~Deadline', f: 'Court:District Court~Court of Appeal~Commercial Court|Case no.:#4 of 2026|Judge:Judge @last|Next event:Answer due~Hearing~Expert report~Discovery cut-off|Rule:30 days from service~10 days~20 days|Deadline:d1..20|Reminders:14, 7 and 2 days', t: 'Deadlines;Event:!Answer~Witness list~Expert report~Hearing|Due:d-6..90|Rule:!30 days~20 days~20 days~Set by the court|State:!Done~Open~Open~Open;4;asc' },
    review: { p: 'Collected~Processed~First pass~Second pass~Produced', n: 'Workspaces~Documents~Batches~Productions~Reports', r: 'Batch~Coding~Family~History~Notes', l: 'Custodian~Documents~Reviewed', f: 'Custodian:@name|Documents:n12000..480000|Reviewed:n20..96%|Responsive:n8..41%|Privileged:n1..9%|Batch:n101..890|Production due:d3..30', t: 'Documents in this batch;Control no.:#DOC-6|File:Email~Spreadsheet~Contract~Presentation|From:@name|Coding:Responsive~Not responsive~Privileged;4' },
    lbill: { p: 'Time in~Pre-bill~Partner review~Sent~Paid', n: 'Home~Time~Pre-bills~Invoices~Clients~Reports', l: 'Client~Fees~Realization', f: 'Client:@co|Matter no.:#5-000n1..9|Period:@month|Fees:e9200..96000|Disbursements:e120..2200|Write-down:n0..9%|Realization:n88..99%', t: 'Latest time entries;Date:d-28..-1|Timekeeper:@name|Hours:f0.3..7.5|Rate:€180~€240~€320~€450;4;desc' },
    project: { p: 'Won~Staffed~Diagnostic~Delivery~Closed', n: 'Home~Projects~Staffing~Time~Expenses~Reports', r: 'Overview~Plan~Team~Budget~Time~Invoices', l: 'Client~Engagement~Booked', f: 'Client:@co|Engagement:Cost program~Market entry~Operating model~Pricing review|Phase:Diagnostic~Design~Delivery|Budget:n320..2400 h|Booked:n18..97%|Margin:n28..47%|Ends:d12..140', t: 'Team;Name:@name|Role:Engagement manager~Consultant~Analyst|Planned h:n40..160|Booked h:n20..150;4' },
    prod: { p: 'Created~Released~Started~Confirmed~Delivered', n: 'My home~Orders~Work centers~Materials~Confirmations~Reports', l: 'Material~Order quantity~Finish', f: 'Material:Pump PV-10440~Impeller 180 mm~Casing DN 80~Shaft 32 mm|Order quantity:n14..240 pcs|Confirmed:n2..12 pcs|Scrap:n0..2 pcs|Work center:CNC-04~ASM-02~TST-01~PNT-01|Start:d-6..-1|Finish:d2..14', t: '@ops' },
    po: { p: 'Request~Quoted~Ordered~Confirmed~Received', n: 'My home~Requests~Quotes~Orders~Suppliers~Reports', l: 'Supplier~Delivery date~Net value', f: 'Supplier:@sup|Order no.:45#8|Net value:@amt|Delivery date:d4..60|Payment terms:30 days net~60 days net~14 days, 2%|Delivery terms:DAP~FCA~EXW~CIF|Deliver to:@city', t: '@goods' },
    so: { p: 'Inquiry~Configured~Quoted~Ordered~Shipped', n: 'My home~Quotes~Orders~Customers~Price lists~Reports', l: 'Customer~Requested date~Net value', f: 'Customer:@co|Configuration:PV-10440, DN 80, 11 kW~PV-10620, DN 100, 18 kW~PV-10280, DN 50, 5 kW|Discount:n2..18%|Net value:@amt|Requested date:d20..90|Delivery terms:DAP~EXW~CIF|Payment terms:30 days net~30% in advance', t: '@goods' },
    qn: { p: 'Reported~Contained~Cause found~Corrected~Verified', n: 'My home~Notifications~Inspections~Actions~Suppliers~Reports', r: 'Report~Containment~Root cause~Actions~Measurements~Costs', l: 'Defect~Found at~Quantity affected', f: 'Part no.:#PV-5|Lot:#L-6|Defect:Porosity~Burr on the edge~Diameter out of tolerance~Paint run~Wrong label|Found at:Incoming inspection~Final test~Customer|Quantity affected:n1..60 pcs|Disposition:Rework~Scrap~Use as is~Return to supplier|Report due:d3..20', t: '@meas' },
    maint: { p: 'Reported~Planned~In work~Tested~Closed', n: 'Start~Work orders~Assets~Plans~Spare parts~Reports', r: 'Work order~Asset~Plan~Parts~Safety~History', l: 'Asset~Work type~Planned labor', f: 'Asset:CNC-04 machining center~Compressor 2~Paint line~Crane, 5 t|Location:Hall A~Hall B~Yard|Work type:Preventive~Corrective~Inspection|Last service:d-180..-20|Downtime:f0.5..9.5 h|Planned labor:f1.0..8.0 h|Permit:Lockout needed~None', t: 'Spare parts;Part:Bearing 6206~V-belt SPA 1250~Seal kit~Filter element|Needed:n1..4|On hand:n0..12|Bin:@bin;3' },
    part: { p: 'In work~In review~Approved~Released~Obsolete', n: 'Home~Parts~Drawings~Changes~Products~Reports', r: 'Details~Structure~Drawings~Where used~Changes~History', l: 'Part no.~Revision~State', f: 'Part no.:#PV-5|Revision:B~C~D~E|State:In work~In review~Released|Material:Stainless 1.4408~Cast iron GJL-250~Steel S355|Weight:f0.4..86.0 kg|Where used:n2..14 products|Effective from:d10..90', t: 'Parts list;Item:0010 Casing~0020 Impeller~0030 Shaft~0040 Seal~0050 Bearing|Part no.:#PV-5|Qty:n1..4|Rev.:A~B~C;5' },
    order: { p: 'Placed~Paid~Packed~On the way~Delivered', n: 'Home~Orders~Products~Customers~Discounts~Analytics', r: 'Mine~My team~Unassigned~On hold~Solved', l: 'Placed~Order total~Shipping', f: 'Placed:t-90..-4|Order total:|Payment:Card~Pay later~Wallet|Shipping:Home delivery~Store pickup~Two-person delivery|Delivery date:d1..12|Tracking no.:#9|Earlier orders:n0..9', t: '@items' },
    sku: { p: 'Idea~Sampled~Listed~On sale~Marked down', n: 'Home~Products~Prices~Stock~Suppliers~Reports', r: 'Article~Texts~Pictures~Prices~Stock~Channels', l: 'Article~Retail price~Sell-through', f: 'Article:#6|Category:Furniture~Lighting~Textiles~Kitchen~Decor|Season:Spring 2027~Autumn 2026~All year|Cost price:e12..240|Retail price:e39..690|On hand:n40..860|Sell-through:n31..92%', t: 'Stock by store;Store:Lisbon~Porto~Braga~Faro~Coimbra|On hand:n2..64|Sold, 4 weeks:n1..48|Weeks of cover:n2..14;5' },
    till: { n: 'Today~Registers~Receipts~Refunds~Cash~Reports', l: 'Register~Takings~Cash difference', f: 'Register:n1..8|Cashier:@name|Takings:|Receipts:n48..260|Voids:n0..5|Refunds:e0..640|Cash difference:', t: '@till' },
    load: { p: 'Planned~Tendered~Accepted~On the road~Delivered', n: 'Loads~Orders~Carriers~Appointments~Rates~Exceptions', l: 'Origin~Destination~Pickup', f: 'Origin:@city|Destination:@city2|Pickup:d0..0, h6..9|Delivery:d1..2, h8..17|Equipment:Curtain trailer~Reefer~Box truck~Mega trailer|Pallets:n8..33|Weight:n3200..23800 kg', t: '@stops' },
    wms: { l: 'Client~Lines~Carrier cut-off', f: 'Client:@co|Order type:Store order~Online order~Wholesale|Lines:n4..64|Units:n70..1800|Wave:n1..9|Dock door:n2..28|Carrier cut-off:h16..19', t: '@pick' },
    freight: { p: 'Booked~Picked up~Departed~Arrived~Delivered', n: 'Shipments~Bookings~Consolidations~Documents~Rates~Exceptions', l: 'Mode~From~Arrival', f: 'Mode:Sea, full container~Sea, shared container~Air|From:=Mode:Shanghai~Santos~New York|To:=Mode:Sines~Leixoes~Lisbon|Unit:=Mode:@cont~@cont~#075-8|Departure:|Arrival:|Delivery terms:=Mode:FOB~CIF~FCA', t: '@mile' },
    customs: { p: 'Data in~Classified~Lodged~Checked~Released', n: 'Declarations~Goods~Tariff~Licenses~Duties~Reports', r: 'Declaration~Goods~Values~Documents~Duties~Messages', l: 'Commodity code~Customs value~Duty rate', f: 'Declaration no.:26PT#8|Commodity code:8413.70|Country of origin:CN~BR~US~TR|Customs value:|Duty rate:0%~2.7%~6.5%~12%|Procedure:4000 Free circulation~1000 Export~5100 Processing|Packages:n8..60', t: 'Goods lines;Line:1 Main goods~2 Spare parts~3 Accessories~4 Printed matter|Commodity code:!8413.70~8413.91~9403.60~4911.10|Net weight:n40..5200 kg|Value:e900..60000;4' },
    rental: { l: 'Car group~Plate~Return due', f: 'Car group:Economy~Compact~SUV~Van~Premium|Plate:@plate|Pick-up:t-90..-8|Return due:t2..120|Day rate:=Car group:e28..34~e35..44~e54..69~e58..74~e78..98|Mileage out:n4200..61000 km|Deposit:=Car group:€300~€300~€600~€600~€1,200', t: '@rent' },
    damage: { p: 'Reported~Photographed~Estimated~Charged~Closed', n: 'Files~Cars~Estimates~Charges~Shops~Reports', r: 'File~Photos~Estimate~Renter~Charges~Letters', l: 'Plate~Damage~Estimate', f: 'Plate:@plate|Car:Compact, petrol~SUV, hybrid~Van, diesel~Economy, electric|Damage:Scratch, rear door~Dent, front wing~Cracked bumper~Scratched wheel|Found at:Return~Pick-up~Wash bay|Estimate:|Excess:€900~€1,200~€0|Photos:n4..18', t: '@est' },
    fleet: { p: 'Ordered~Registered~On rent~For sale~Sold', n: 'Cars~Orders~Registrations~Costs~Sales~Reports', r: 'Car~Contract~Costs~Mileage~Condition~Sale', l: 'Plate~Mileage~Market value', f: 'Plate:@plate|Chassis no.:@vin|First registered:d-900..-200|Mileage:n9000..68000 km|Holding period:n8..26 months|Book value:e8200..26500|Market value:', t: 'Costs, last 12 months;Cost:!Service~Tires~Insurance~Damage repair|Bookings:n1..9|Amount:e90..1900;4' },
    shop: { p: 'Reported~Planned~In the bay~Tested~Ready', n: 'Work orders~Cars~Plan~Parts~Vendors~Reports', r: 'Work order~Car~Inspection~Parts~Labor~History', l: 'Plate~Work~Ready by', f: 'Plate:@plate|Work:Service~Brakes~Tires~Bodywork|Odometer:n9000..68000 km|Labor:f0.5..6.5 h|Parts:|Bay:n1..6|Ready by:d1..3, h10..18', t: '@parts' },
    it: { l: 'Caller~Category~Answer due', f: 'Caller:@name|Category:Access~Laptop~Network~Business software|Affected item:=Category:Shared folder~#LT-5~VPN gateway~Expense program|Impact:1 person~Department~Whole site|Urgency:Low~Medium~High|Assignment group:=Category:Service desk~Service desk~Network~Applications|Answer due:h16..18', t: 'Tasks;Task:!Call the user~Check the account~Fix and test~Update the article|Group:Service desk~Network~Applications|State:!Done~Done~Open~Open;4' },
    risk: { p: 'Identified~Assessed~Treated~Tested~Accepted', n: 'Home~Risks~Controls~Findings~Policies~Reports', r: 'Overview~Assessment~Controls~Evidence~Actions~History', l: 'Category~Residual risk~Next review', f: 'Category:Operational~Conduct~Data protection~Third party|Inherent risk:High~High~Medium|Control:Quarterly review~Four-eyes check~Automatic block|Residual risk:Low~Medium|Evidence:n1..9 files|Last tested:d-160..-20|Next review:d10..200', t: 'Controls;Control:Access review~Four-eyes check~Vendor check~Daily report|Owner:@name|Tested:d-160..-10|Result:Effective~Effective~Weak;4' },
    camp: { p: 'Brief~Built~Approved~Live~Reported', n: 'Overview~Campaigns~Audiences~Content~Reports', r: 'Campaign~Audience~Ads~Budget~Results', l: 'Channel~Spent~Cost per result', f: 'Channel:Search~Social~Email~Affiliates|Budget:|Spent:|Clicks:|Conversions:|Cost per result:|Ends:d4..60', t: '@camp' },
    appr: { p: 'Drafted~Checked~On the agenda~Decided~Recorded', l: 'Requested by~Forum~Decision on', f: 'Requested by:@name|Department:@dept|Amount:@amt|Forum:Management committee~Board~Credit committee|Papers due:d1..9|Decision on:d5..24|Papers:n2..9 files', t: 'Sign-offs;Name:@name|Role:Finance~Legal~Risk~Sponsor|State:Approved~Approved~Waiting;4' },
    research: { p: 'Asked~Scoped~Searching~Checked~Delivered', n: 'Requests~Library~Sources~Experts~Alerts~Reports', r: 'Request~Scope~Sources~Findings~Experts~Files', l: 'Engagement~Question type~Answer due', f: 'Engagement:@co|Asked by:@name|Question type:Market size~Benchmark~Company profile~Expert call|Sources:n3..24|Time booked:f1.0..9.5 h|Confidence:High~Medium|Answer due:d1..6, h10..17', t: 'Sources;Source:Annual report~Trade statistics~Expert call~Press article|Date:d-300..-6|Covers:Prices~Volumes~Market shares~Costs|Checked:Yes~Yes~Open;4' },
    bed: { n: 'Requests~Bed board~Rooms~Transport~Staff~Reports', r: 'Request~Room~Patient~Transport~Notes', l: 'Unit~Room~Request', f: 'Unit:5 West~6 East~Intensive care~Maternity|Room:n201..618|Request:Discharge cleaning~Isolation cleaning~Patient transport~Admission bed|Requested:t-4..-1|Priority:Routine~Urgent~Patient waiting|Isolation:None~Contact~Droplet|Assigned to:@name', t: 'Beds on this unit;Bed:12 A~12 B~14 A~16 B~18 A|State:Occupied~Clean~Cleaning~Occupied|Nurse:@name|Ready at:h11..19;5' },
    rate: { p: 'Collected~Compared~Proposed~Approved~Live', n: 'Overview~Rates~Competitors~Rules~Stations~Reports', r: 'Round~Stations~Competitors~Rules~Limits~History', l: 'Station~Car group~New rate', f: 'Station:Lisbon Airport~Porto Airport~Faro Airport~Lisbon City|Car group:Economy~Compact~SUV~Van|Pick-up from:d4..24|Rental length:3 to 4 days~5 to 7 days~Weekend~8 days and more|Booked for these days:n58..94%|Lowest in the market:=Car group:e24..27~e31..34~e49..53~e53..57|Our rate:=Car group:e28..31~e35..39~e54..60~e58..64|New rate:=Car group:e32..34~e40..43~e61..66~e65..70|Limit per change:15%', t: 'Competitors, same dates;Company:!Costa Cars~Iberia Drive~Union Mobility~Atlantic Rent|Desk:!Airport~Shuttle~Airport~Shuttle|Rate a day:e26..58|Cars left:Many~Few~Many~Sold out;4' },
    move: { p: 'Forecast~Balanced~Proposed~Approved~Moving', n: 'Overview~Forecast~Cars~Transfers~Drivers~Reports', r: 'Plan~Stations~Transfers~Drivers~Costs~History', l: 'From~To~Cars to move', f: 'From:Lisbon City~Porto City~Faro City|To:=From:Lisbon Airport~Porto Airport~Faro Airport|Cars to move:n4..18|Car group:Economy~Compact~SUV~Mixed|Leaves:t2..20|Drivers:n2..6|Cost per car:e18..42|Reason:Weekend demand~Late flights~Group booking', t: '@stations' },
    roster: { p: 'Requests in~Drafted~Checked~Published~Running', n: 'Today~Schedule~Requests~Open shifts~People~Reports', r: 'Schedule~Open shifts~Requests~Overtime~Rules~History', l: 'Shifts~Filled~Publish by', f: 'Starts:d6..20|Shifts:n84..320|Filled:n88..99%|Requests off:n3..18|Overtime so far:n4..38 h|Temporary staff:n0..6|Publish by:d2..5', t: 'Open shifts;Day:d6..20|Shift:Early, 07:00~Late, 15:00~Night, 23:00|Needs:@role|State:Offered~Open~Filled~Open;4;asc' },
    contact: { n: 'Contacts~Customers~Queues~Recordings~Quality~Reports', r: 'Contact~Customer~Earlier contacts~Notes~Follow-up', l: 'Channel~Topic~Handling time', f: 'Channel:Phone~Chat~Email~Callback|Queue:Service~Complaints~Priority~Callbacks|Topic:Address change~Payment question~Status question~Complaint|Waiting time:n1..6 min|Handling time:n3..14 min|Identity check:Passed~Passed~Open|Contacts, 30 days:n4..9', t: 'Earlier contacts;Date:d-60..-1|Channel:Phone~Email~Chat|Agent:@name|Outcome:Solved~Call back~Passed on~Solved;4;desc' },
    exp: { n: 'My reports~To approve~Trips~Receipts~Policy', l: 'Employee~Trip~Total', f: 'Employee:@name|Trip:@city~@city2|Project:#EN-5|Receipts:|Total:|Nights:n1..4|Paid with:Company card~Own money', t: '@trip' },
    fine: { p: 'Received~Matched~Charged~Answered~Closed', n: 'Notices~Cases~Authorities~Charges~Letters~Reports', r: 'Notice~Rental~Renter~Charges~Letters', l: 'Authority~Offense~Fine', f: 'Notice no.:#8|Authority:City of Lisbon~Highway operator~City of Porto~Traffic police|Offense:Speeding, 14 km/h over~Unpaid toll~Parking~Bus lane|Date of offense:d-60..-9|Plate:@plate|Fine:e12..240|Answer due:d3..28', t: 'Charges to the renter;Charge:Fine~Handling fee~Toll|Amount:e5..240|Paid by:Card on file~Transfer|State:Posted~Posted~Open;3' },
    contract: { p: 'Requested~Drafted~Negotiated~Signed~Renewed', n: 'Home~Contracts~Requests~Parties~Obligations~Reports', r: 'Overview~Terms~Obligations~Changes~Signatures', l: 'Counterparty~Contract type~Ends', f: 'Counterparty:@co|Contract type:Supply~Services~Lease~Framework|Signed:d-900..-90|Ends:d60..900|Notice period:30 days~60 days~90 days|Yearly value:e12000..480000|Renewal:Automatic~By agreement', t: 'Obligations;Obligation:Yearly report~Insurance certificate~Price review~Security audit|Owner:@name|Due:d5..300|State:Open~Done;4' },
    compl: { p: 'Received~Acknowledged~Investigated~Answered~Closed', n: 'Complaints~Customers~Answers~Causes~Reports', r: 'Complaint~Time line~Letters~Decision~Lessons', l: 'About~Received by~Answer due', f: 'Received by:Letter~Phone~Email~Portal|About:Delay~Amount paid~Tone of the call~Wrong information|Answer due:d3..26|Upheld:Open~Yes~In part|Payment offered:€0~€50~€120|Regulator informed:No~No~Yes|Earlier complaints:n0..2', t: 'Time line;Date:?d-14..-1|Step:!Received~Acknowledged~Answer from the department~Reply to the customer|By:?@name|State:!Done~Done~Done~Open;4;asc' }
  };
  /* which trade a program belongs to: the words of its name first, then the company and the department */
  var TR_BY = [[/research and knowledge|market research|expert (?:network|call)/, 'research'], [/bed (?:request|board)|housekeeping/, 'bed'], [/cxone|supervisor console|customer service console|softphone/, 'contact'], [/kantata expenses|expense/, 'exp'], [/authority web|toll report|verra/, 'fine'], [/data request/, 'it'], [/loomstack/, 'support'], [/prospect|tender/, 'deal'], [/^approvals$/, 'appr'],
    [/claimcenter|claims? (?:system|register|cent)|industry claims|claimsearch|adjuster/, 'claim'], [/policycenter|\bpolic(?:y|ies)\b.*(?:issu|quote)|underwriting|submission|guidewire studio/, 'policy'], [/billingcenter/, 'bill'], [/actimize|feedzai|fraud|adverse media/, 'alert'], [/fenergo|account opening|know your|mandate/, 'kyc'],
    [/pega|swift|payment (?:system|run)|payments? (?:repair|invest)|nostro|visa resolve|dispute|card management/, 'payment'], [/murex/, 'trade'], [/regnology|supervisory/, 'reg'], [/ncino|ice encompass|moody|loan|mortgage|lender|covenant/, 'loan'], [/temenos|teller|glia|core banking|online banking|account administration/, 'account'],
    [/epic asap|triage|tracking board/, 'ed'], [/optime|anesthesia|surgical|\bor (?:case|status)/, 'or'], [/beaker|analyzer|cellavision|lab results|critical call/, 'lab'], [/willow|medication|covermymeds|surescripts|dispens|compound/, 'rx'], [/aidoc|pacs|radiolog|imaging|ct stud/, 'img'], [/resolute|waystar|solventum|registration|payer|denial/, 'hbill'], [/verisma|carta healthcare|chart review|audit log|abstract/, 'chart'], [/\bepic\b|inpatient|discharge|open admissions/, 'inpt'],
    [/relativity|labeling|privilege/, 'review'], [/milana|docket|court (?:elec|rules)|litigation list/, 'docket'], [/intapp (?:conflicts|intake|terms)|ethical wall|lateral partner/, 'intake'], [/aderant|billblast|intapp time|onyx/, 'lbill'], [/imanage|opus 2|data room|\bopen closings/, 'matter'], [/kantata|timesheet/, 'project'],
    [/windchill|bills? of materials|item master|drawing|configured|pump selection/, 'part'], [/opcenter x quality|corrective action|nonconform|torque|chemical/, 'qn'], [/complaint/, 'compl'], [/maximo|servicemax|spare parts/, 'maint'], [/ariba|purchas|supplier quotes|sourcing/, 'po'], [/tacton|sales orders|order history/, 'so'], [/opcenter aps|digital manufacturing|production order|routing|assembly|material planning|maestro|stock check|goods receipt|deliveries|product costing/, 'prod'],
    [/shopify|gorgias|open order lines|held order|dispute case tracker/, 'order'], [/akeneo|item setup|price list|price change|netsuite inventory|sell-through/, 'sku'], [/register (?:back|trans)/, 'till'], [/oracle transportation|open deliveries|route/, 'load'], [/customs|declaration|classification|clearance|denied party|tariff/, 'customs'], [/cargowise|open shipments/, 'freight'], [/manhattan|gatehouse|expected arrivals|warehouse|load file/, 'wms'],
    [/damage/, 'damage'], [/fleetio|workshop/, 'shop'], [/fleet (?:module|view)|manufacturer order|valuation|autorola/, 'fleet'], [/rental|reservation|overdue rental|counter tablet/, 'rental'],
    [/ashby|workday|applicant|payroll|hr information|recruiter|onboarding system|visitor/, 'hr'], [/servicenow|entra|identity|device management|it request|user and device|scheduler|integration log|remote|runbook|license tracker|printer queue/, 'it'], [/blackline|ledger|payable|receivable|netsuite|s\/4hana|invoice|expenses|stripe|project financials|proposal$/, 'ap'], [/risk|compliance|obligation|vanta|purview|audit|incident|near-miss|quality log|ai models|trust center/, 'risk'], [/lease|contract/, 'contract'],
    [/hubspot|klaviyo|\bads\b|campaign|customer data platform|meta ads/, 'camp'], [/salesforce|gainsight|gong|dealcloud|crm|pipeline|open contacts|lead (?:list|routing)/, 'deal'], [/zendesk|status page|support|admin console/, 'support'], [/jira|linear|tickets|productboard|launchnotes|cloud console|workflow builder/, 'dev'], [/approvals|board packs|board reports|committee|readiness/, 'appr']];
  var TR_ORG = { insurance: 'claim', bank: 'account', hospital: 'inpt', software: 'support', lawfirm: 'matter', consulting: 'project', manufacturer: 'prod', retailer: 'order', logistics: 'load', carrental: 'rental' };
  var TR_DEPT = [[/workshop|damage/, 'damage'], [/research and knowledge/, 'research'], [/customer contact|customer service|contact center/, 'contact'], [/underwriting|actuarial/, 'policy'], [/lending/, 'loan'], [/payments/, 'payment'], [/customs/, 'customs'], [/freight/, 'freight'], [/buying/, 'sku'], [/quality/, 'qn'], [/r&d/, 'part'], [/maintenance/, 'maint'], [/procurement|supply chain/, 'po'], [/emergency/, 'ed'], [/surgery/, 'or'], [/pharmacy/, 'rx'], [/imaging|laboratory/, 'lab'], [/marketing/, 'camp'], [/^finance|accounting|billing/, 'ap'], [/\bhr\b|talent|people/, 'hr'], [/sales|business development/, 'deal'], [/risk|compliance|security/, 'risk'], [/\bit\b|technology|workplace/, 'it'], [/engineering|product/, 'dev']];
  var ANY_SYS = /^(?:sap s\/4hana|netsuite|sap|servicenow|workday|salesforce)(?: finance| reports)?$/i;
  var TR_WORK = [[/invoice|payable|receivable/, 'ap'], [/maintenance|breakdown|spare part|lubricat/, 'maint'], [/nonconform|quality|defect|inspection|complaint|scrap/, 'qn'], [/purchase|supplier|sourcing|buy(?:ing|er)|\brfq|vendor/, 'po'], [/bill of materials|engineering change|drawing|item master|\bparts?\b/, 'part'], [/sales order|quot|customer order|configur/, 'so'], [/production|routing|work order|schedul|capacity|material|shift|assembl/, 'prod'], [/invoice|payable|receivable|expense|ledger|journal|month.end|close|budget|forecast|payment|cash|cost|tax|price/, 'ap'], [/hire|hiring|candidate|onboard|payroll|absence|training/, 'hr'], [/contract/, 'contract'], [/audit|risk|incident|safety/, 'risk']];
  function tradeOf(c, name, rec) {
    if (ownCo()) return 'own';
    var s = String(name || '').toLowerCase(), i, id = c.world.org.id, dk = c.dept ? c.dept.kind : '', q;
    if (ANY_SYS.test(s) && !(dk === 'exec' && !rec)) { q = ((rec ? rec.kind + ' ' + rec.wf.name : '') + ' ' + (c.dept ? c.dept.name : '')).toLowerCase(); if (!/^(?:servicenow|workday|salesforce)/.test(s)) for (i = 0; i < TR_WORK.length; i++) if (TR_WORK[i][0].test(q) && (!/finance|accounting|billing/i.test(c.dept ? c.dept.name : '') || has(' ap po contract hr ', TR_WORK[i][1]))) return TR_WORK[i][1]; }
    for (i = 0; i < TR_BY.length; i++) if (TR_BY[i][0].test(s)) return TR_BY[i][1] === 'loan' && id === 'hospital' ? 'hbill' : TR_BY[i][1] === 'compl' && id === 'manufacturer' ? 'qn' : TR_BY[i][1];
    if (/renthub/.test(s)) return dk === 'garage' ? 'damage' : 'fine';
    if (dk === 'exec') return 'appr';
    if (id !== 'lawfirm' || dk !== 'legal') for (q = (c.dept ? c.dept.name : '').toLowerCase(), i = 0; i < TR_DEPT.length; i++) if (TR_DEPT[i][0].test(q)) return TR_DEPT[i][1];
    return TR_ORG[id] || 'appr';
  }
  var CITIES = ['Lisbon', 'Porto', 'Braga', 'Faro', 'Coimbra', 'Setubal', 'Madrid', 'Seville', 'Vigo', 'Evora'], LAB = [['Hemoglobin', 'g/dL', 12, 16, 1], ['White cells', '10^9/L', 4, 11, 1], ['Potassium', 'mmol/L', 3.5, 5.1, 1], ['Creatinine', 'mg/dL', 0.6, 1.3, 2], ['Sodium', 'mmol/L', 136, 145, 0], ['Lactate', 'mmol/L', 0.5, 2, 1], ['Glucose', 'mg/dL', 70, 140, 0], ['C-reactive protein', 'mg/L', 0, 5, 0]],
    HEM = [['Hemoglobin', 'g/dL', 12, 16, 1], ['White cells', '10^9/L', 4, 11, 1], ['Platelets', '10^9/L', 150, 400, 0], ['Hematocrit', '%', 36, 46, 0], ['Mean cell volume', 'fL', 80, 100, 0]], CHEM = [['Potassium', 'mmol/L', 3.5, 5.1, 1], ['Sodium', 'mmol/L', 136, 145, 0], ['Creatinine', 'mg/dL', 0.6, 1.3, 2], ['Glucose', 'mg/dL', 70, 140, 0], ['C-reactive protein', 'mg/L', 0, 5, 0]],
    MED = [['Enoxaparin', '40 mg', 'SC', 'Once a day'], ['Ceftriaxone', '1 g', 'IV', 'Every 24 h'], ['Furosemide', '40 mg', 'IV', 'Twice a day'], ['Metoprolol', '25 mg', 'Oral', 'Twice a day'], ['Pantoprazole', '40 mg', 'Oral', 'Once a day'], ['Insulin lispro', '4 units', 'SC', 'With meals'], ['Paracetamol', '1 g', 'Oral', 'Every 8 h']], MEAS = [['Bore diameter', 80, 0.03], ['Overall length', 214.5, 0.2], ['Face runout', 0, 0.05], ['Keyway width', 10, 0.02], ['Shaft seat', 32, 0.016]], OPSTEP = ['0010 Saw to length', '0020 Turn', '0030 Mill keyway', '0040 Deburr', '0050 Assemble', '0060 Pressure test'];
  /* what the engineers of each company build */
  var BUILDS = { software: ['LS', 'Workflow builder~Billing~Connectors~Editor~Public API', 'Retry failed webhooks~Page through the audit log~Wrong time zone in schedules~Empty payload stops the run'], consulting: ['DA', 'Demand model~Interview analysis~Client dashboard~Data pipeline', 'Clean the store master data~Backtest on 24 months~Wrong currency in two files~Refresh the client dashboard'], carrental: ['CR', 'Booking funnel~Rate service~Counter app~Fleet view', 'Rate missing for one-way rentals~Slow search at the airport~Counter app logs out~Wrong tax on extras'], retailer: ['RT', 'Online store~Stock service~Checkout~Loyalty', 'Stock shows zero after sync~Voucher counted twice~Slow category page~Pickup time is missing'], bank: ['BK', 'Payments~Mobile app~Card service~Reporting', 'Transfer limit not updated~Push message sent twice~Slow login at 9:00~Wrong value date'],
    manufacturer: ['PV', 'Pump controller~Test bench~Drawing export~Sensor board', 'Pressure reading drifts~Restart after power loss~Export drops one layer~Alarm comes too late'], logistics: ['LG', 'Customer interface~Label printing~Slotting model~Rate engine', 'Order file has no unit~Labels print twice~Wrong dock on the plan~Late status message'], other: ['IT', 'Interface~Reporting~Access~Mobile app', 'Nightly load runs long~Two fields swapped~Report misses one unit~Old rights still open'] };
  function dayOf(ms) { var d = new Date(ms), y = d.getFullYear(); return fmtDate(d) + (y === new Date(workNow()).getFullYear() || Math.abs(ms - workNow()) < 120 * 864e5 ? '' : ', ' + y); }
  function money3(v) { var p = Math.pow(10, Math.max(0, Math.floor(Math.log(Math.max(1, v)) / Math.LN10) - 2)); return Math.round(v / p) * p; }
  /* turns "e600..14000", "#HO-7" and "@name" into a value; R decides, so the same seed gives the same value */
  function made(spec, R, c, it, amount) {
    if (spec.indexOf('@') >= 0) { var dv = BUILDS[c.world.org.id] || BUILDS.other; spec = spec.replace('@pre', dv[0]).replace('@comp', dv[1]).replace('@bug', dv[2]); }
    var o = spec.split('~'), s = o[o.length > 1 ? R.int(0, o.length - 1) : 0], v = null, now = c.now;
    function world(k) {
      v = v || genVals(R.int(1, 1e9));
      if (k === 'task' || k === 'part') { var tk = taskFor(c, it); return k === 'task' ? tk.t : tk.c; }
      if (k === 'name') return v.name; if (k === 'co' || k === 'co2') return v.co; if (k === 'last') return genVals(R.int(1, 1e9)).name.split(' ').slice(-1)[0]; if (k === 'sup') return R.pick(SUPPLIER[c.world.org.id] || SUPPLIER.other); if (k === 'prac') return /litig|disput|paralegal|discovery/i.test(c.dept ? c.dept.name : '') ? 'Litigation' : /real estate/i.test(c.dept ? c.dept.name : '') ? 'Real estate' : R.pick(['Corporate', 'Litigation', 'Real estate', 'Employment']); if (k === 'me') return c.person.name;
      if (k === 'city') return CITIES[R.int(0, 5)]; if (k === 'city2') return CITIES[R.int(6, 9)];
      if (k === 'amt') return euro(amount); if (k === 'net') return euro(amount / 1.23); if (k === 'vat') return euro(amount - amount / 1.23);
      if (k === 'iban') return 'PT50 ' + R.int(1000, 9999) + ' **** ' + R.int(1000, 9999); if (k === 'bic') return R.pick(['BRXAPTPL', 'CTLNESMM', 'NRVADEFF', 'LMRNFRPP']);
      if (k === 'plate') return R.pick('ABCDEFGH'.split('')) + R.pick('KLMNPRST'.split('')) + '-' + R.int(10, 99) + '-' + R.pick('VXZTUJ'.split('')) + R.pick('ABCDEF'.split(''));
      if (k === 'vin') return 'VX1' + R.pick(['A', 'B', 'K']) + R.int(10, 99) + 'ZE' + R.int(100000, 999999); if (k === 'cont') return R.pick(['TRLU', 'CTNU', 'BKLU']) + ' ' + R.int(100000, 999999) + ' ' + R.int(0, 9);
      if (k === 'bin') return R.pick(['A', 'B', 'C']) + '-' + pad(R.int(1, 18)) + '-' + pad(R.int(1, 6)); if (k === 'year') { var y = new Date(now).getFullYear(); return 'Jan 1 to Dec 31, ' + (y + 1); } if (k === 'month') { var m = new Date(now - 30 * 864e5); return MONTHS[m.getMonth()] + ' ' + m.getFullYear(); }
      if (k === 'dept') return R.pick(c.world.org.departments).name; if (k === 'role') { var l = c.world.people.filter(function (p) { return !p.outside && p.levelIdx >= 3; }); return l.length ? l[R.int(0, l.length - 1)].title : 'Analyst'; }
      return '';
    }
    return s.replace(/#([A-Z*0-9]*?-?)(\d)(?![\d])/g, function (m, p, n) { var lo = Math.pow(10, +n - 1); return p + R.int(lo, lo * 10 - 1); })
      .replace(/(^|[\s,0])([dthenf])(-?\d+(?:\.\d+)?)\.\.(-?\d+(?:\.\d+)?)(y?)/g, function (m, sp, k, a, b, y) {
        var x = +a, z = +b, r;
        if (k === 'd') r = dayOf(now + R.int(x, z) * 864e5); else if (k === 't') r = fmtDate(new Date(now + R.range(x, z) * 36e5), true); else if (k === 'h') r = pad(R.int(x, z)) + ':' + R.pick(['00', '15', '30', '45']);
        else if (k === 'e') r = '€' + money3(R.range(x, z)).toLocaleString('en-US'); else if (k === 'f') r = R.range(x, z).toFixed(/\.\d\d$/.test(b) ? 2 : 1); else r = y ? String(R.int(x, z)) : R.int(x, z).toLocaleString('en-US');
        return sp + r;
      }).replace(/@(\w+)/g, function (m, k) { return world(k); }).replace(/^1 (file|day|product|year|month)s\b/, '1 $1');
  }
  function parts(s) { return s.split('|').map(function (x) { var i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; }); }
  /* the sums a trade deals in, when the work item names none */
  var SIZE = { ap: [380, 26000], po: [900, 88000], so: [4200, 240000], deal: [6000, 180000], loan: [90000, 3800000], payment: [180, 64000], appr: [18000, 760000] };
  function valOf(F, l) { for (var i = 0; i < F.length; i++) if (F[i][0] === l) return F[i][1]; return ''; }
  function putVal(F, l, v) { for (var i = 0; i < F.length; i++) if (F[i][0] === l) { F[i][1] = v; return; } }
  function colSum(t, h) { var k = t.head.indexOf(h); return t.rows.reduce(function (n, r) { return n + numOf(r[k]); }, 0); }
  function split(total, n, R) { var w = [], s = 0, i, x, o = [], left = Math.round(total); for (i = 0; i < n; i++) { w.push(R.range(0.6, 1.8)); s += w[i]; } for (i = 0; i < n - 1; i++) { x = Math.round(total * w[i] / s); if (x > 400) x = Math.round(x / 10) * 10; o.push(x); left -= x; } o.push(left); return o; }
  function num(n) { return Math.round(n).toLocaleString('en-US'); }
  var COVERS = { 'Commercial property': ['Buildings', 'Stock and contents', 'Business interruption', 'Machinery breakdown'], 'Motor fleet': ['Third-party liability', 'Own damage', 'Theft', 'Roadside help'], 'Public liability': ['Bodily injury', 'Property damage', 'Product recall', 'Legal costs'], Cyber: ['Data recovery', 'Business interruption', 'Extortion', 'Legal costs'], Home: ['Building', 'Contents', 'Liability', 'Water damage'] };
  var SHOPITEM = [['Oak dining table', 649], ['Linen sofa cover', 129], ['Wall lamp, brass', 79], ['Wool rug 160 x 230', 299], ['Dining chair', 119], ['Storage box, 40 L', 18], ['Bed linen, double', 59]], CARPART = [['Brake pads, front', 64], ['Oil filter', 12], ['Tire 205/55 R16', 89], ['Wiper set', 24], ['Brake disc', 72], ['Cabin filter', 18]];
  var ADS = { software: ['Brand', 'Workflow automation', 'Connectors', 'Compared with others'], retailer: ['Brand', 'Sofas', 'Lighting', 'New customers'], insurance: ['Brand', 'Home insurance', 'Small business', 'Cyber'], carrental: ['Brand', 'Airport weekend', 'Long stay', 'New customers'], bank: ['Brand', 'Current account', 'Mortgage', 'Business account'], other: ['Brand', 'Case studies', 'Events', 'New customers'] };
  var SUPPLIER = { manufacturer: ['Halden Castings', 'Norvik Bearings', 'Tessaro Motors', 'Lindmark Seals', 'Brisa Packaging', 'Corvo Fasteners'], retailer: ['Casa Norte Furniture', 'Lume Lighting', 'Fiordo Textiles', 'Olaria Ceramics', 'Brisa Packaging'], other: ['Norvik Cloud Services', 'Brisa Office Supplies', 'Halden Facility Care', 'Lindmark Print', 'Tessaro Travel', 'Corvo Security'] };
  var PRICE = { 'Pump PV-10440, DN 80': 4180, 'Motor, 11 kW': 960, 'Base plate, galvanized': 210, 'Start-up on site': 1450, 'Pump housing PH-200': 640, 'Impeller, bronze': 285, 'Shaft seal kit': 74, 'Motor, 15 kW': 1180, 'Oak side table': 88, 'Linen cushion, set of 4': 26, 'Wool throw': 31, 'Table lamp': 22 };
  var SELLS = { manufacturer: ['Pump PV-10440, DN 80', 'Motor, 11 kW', 'Base plate, galvanized', 'Start-up on site'] };
  /* the tables that need more than choices: they have to add up, or to fit the fields above them */
  var TABLES = {
    '@lab': function (c, R, F) {
      var s = valOf(F, 'Specimen'), L = s === 'Blood, EDTA' ? HEM : s ? CHEM : LAB, a = s ? 0 : R.int(0, 6);
      return { t: s ? 'Results' : 'Latest results', head: ['Test', 'Result', 'Unit', 'Reference', 'Flag'], rows: [0, 1, 2, 3, 4].map(function (k) { var x = L[(a + k) % L.length], w = x[3] - x[2], v = Math.max(x[2] ? x[2] * 0.6 : 0, R.range(x[2] - w * 0.2, x[3] + w * 0.32)), y = +v.toFixed(x[4]); return [x[0], y.toFixed(x[4]), x[1], x[2] + ' to ' + x[3], y > x[3] ? 'High' : y < x[2] ? 'Low' : '']; }) };
    },
    '@med': function (c, R) { var a = R.int(0, 6); return { t: 'Active medications', head: ['Medication', 'Dose', 'Route', 'Frequency', 'Next'], rows: [0, 1, 2, 3].map(function (k) { return MED[(a + k) % MED.length].concat([pad(R.int(16, 22)) + ':00']); }) }; },
    '@meas': function (c, R) { return { t: 'Measurements', head: ['Feature', 'Nominal', 'Tolerance', 'Measured', 'Result'], rows: MEAS.map(function (x) { var d = x[2] < 0.1 ? 3 : 2, v = x[1] + R.range(x[1] ? -1 : 0, 1.4) * x[2]; return [x[0], x[1].toFixed(d) + ' mm', x[1] ? '+/- ' + x[2] : 'max. ' + x[2], v.toFixed(d), Math.abs(v - x[1]) > x[2] ? 'Out' : 'OK']; }) }; },
    '@ops': function (c, R) { var a = R.int(1, 3); return { t: 'Operations', head: ['Operation', 'Work center', 'Setup', 'Run per piece', 'State'], rows: OPSTEP.map(function (x, k) { return [x, ['SAW-01', 'CNC-02', 'CNC-04', 'BNC-01', 'ASM-02', 'TST-01'][k], R.int(2, 12) * 5 + ' min', R.range(1.2, 14).toFixed(1) + ' min', k < a ? 'Confirmed' : k === a ? 'Started' : 'Open']; }).slice(0, 5) }; },
    '@goods': function (c, R, F, it, amount, id) {
      var g = id === 'so' && SELLS[c.world.org.id] ? SELLS[c.world.org.id] : goods(c), part = split(amount, Math.min(4, g.length), R);
      if (g.every(function (x) { return PRICE[x]; })) {
        var sum = g.reduce(function (n, x) { return n + (x === 'Start-up on site' ? 0 : PRICE[x]); }, 0), q = Math.max(1, Math.round(amount / sum)), rows = g.map(function (x, k) { var n = x === 'Start-up on site' ? 1 : q, p = PRICE[x] * R.range(0.96, 1.04); p = Math.round(p * 2) / 2; return [String((k + 1) * 10), x, String(n), '€' + p.toLocaleString('en-US', { minimumFractionDigits: 2 }), euro(p * n)]; }), tot = rows.reduce(function (n, r) { return n + numOf(r[4]); }, 0);
        putVal(F, 'Net value', euro(tot)); return { t: 'Items', head: ['Item', 'Description', 'Qty', 'Unit price', 'Net value'], rows: rows };
      }
      return { t: 'Items', head: ['Item', 'Description', 'Qty', 'Unit price', 'Net value'], rows: g.slice(0, 4).map(function (x, k) { var m = /, (\d+)$/.exec(x), n = m ? +m[1] : /start-up|contract|audit|rent|ad |day/i.test(x) ? 1 : R.pick([1, 2, 4, 5, 8, 10]); return [String((k + 1) * 10), m ? x.replace(/, \d+$/, '') : x, String(n), '€' + (part[k] / n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), euro(part[k])]; }) };
    },
    '@post': function (c, R, F) { var n = numOf(valOf(F, 'Net amount')), v = numOf(valOf(F, 'VAT, 23%')), a = R.pick([['6221 Services', '4100 Operations'], ['6241 Software', '6100 IT'], ['6266 Cleaning and care', '7300 Facilities'], ['6233 Office supplies', '4200 Office'], ['6251 Travel', '5200 Marketing']]); return { t: 'Postings', head: ['Account', 'Cost center', 'Debit', 'Credit'], rows: [[a[0], a[1], euro(n), ''], ['2432 Input VAT, 23%', '', euro(v), ''], ['2211 Suppliers', '', '', euro(n + v)]] }; },
    '@expo': function (c, R, F) {
      var car = /collision|car$/i.test(valOf(F, 'Cause of loss')), L = (car ? ['Own damage', 'Third-party damage', 'Rental car'] : ['Building', 'Contents', 'Loss of use']), who = genVals(R.int(1, 1e9)).name, o = genVals(R.int(1, 1e9)).name;
      if (car) putVal(F, 'Policy no.', valOf(F, 'Policy no.').replace('HO-', 'AU-'));
      return { t: 'Exposures', head: ['Coverage', 'Claimant', 'Reserve', 'Paid', 'Status'], rows: L.map(function (x, k) { var r = money3(R.range(k ? 400 : 1900, k ? 6200 : 14800)), done = k === 2 && R.chance(0.5); return [x, car && k === 1 ? o : who, euro(r), euro(done ? r : money3(r * R.range(0, 0.7))), done ? 'Closed' : 'Open']; }) };
    },
    '@cov': function (c, R, F) { var lim = numOf(valOf(F, 'Limit')) || 1e6; return { t: 'Coverages', head: ['Coverage', 'Limit', 'Deductible', 'Premium'], rows: (COVERS[valOf(F, 'Line of business')] || COVERS.Home).map(function (x, k) { return [x, euro(lim * [1, 0.5, 0.25, 0.1][k]), R.pick(['€1,000', '€2,500', '€5,000']), euro(money3(R.range(0.0011, 0.0034) * lim * [1, 0.6, 0.4, 0.2][k] + 240))]; }) }; },
    '@coll': function (c, R, F, it, amount) { var v = split(amount / ((parseFloat(valOf(F, 'Loan to value')) || 60) / 100), 3, R), a = R.int(0, 3), L = ['Commercial building', 'Apartment', 'Machinery', 'Receivables']; return { t: 'Collateral', head: ['Type', 'Valuation', 'Valued on', 'Charge'], rows: v.map(function (x, k) { return [L[(a + k) % 4], euro(x), dayOf(c.now - R.int(20, 380) * 864e5), k === 2 ? 'Second' : 'First']; }) }; },
    '@own': function (c, R, F) { var n = +valOf(F, 'Beneficial owners') || 2, s = split(100, n, R), i, rows = []; for (i = 0; i < n; i++) rows.push([genVals(R.int(1, 1e9)).name, 'Beneficial owner', s[i] + '%', R.chance(0.75) ? 'Clear' : 'Open']); rows.push([genVals(R.int(1, 1e9)).name, 'Director', '', 'Clear']); if (n < 3) rows.push([genVals(R.int(1, 1e9)).name, 'Signatory', '', 'Clear']); return { t: 'Related parties', head: ['Name', 'Role', 'Share', 'Screening'], rows: rows }; },
    '@pos': function (c, R) { return { t: 'Positions', head: ['Instrument', 'Notional', 'Market value', 'Rate'], rows: [['Bond 2.6% 2031', 2.7, 1], ['Swap, 5 years', 2.5, 0], ['Currency forward, USD', 1.08, 0], ['Deposit, 3 months', 2.2, 1]].map(function (x) { var n = R.int(4, 80) * 500000, v = n * (x[2] ? R.range(0.965, 1.018) : R.range(-0.021, 0.024)); return [x[0], euro(n), (v < 0 ? '-' : '') + euro(money3(Math.abs(v))), (x[1] + R.range(-0.04, 0.04)).toFixed(2) + (x[1] === 1.08 ? '' : '%')]; }) }; },
    '@mile': function (c, R, F) {
      var d = -R.int(9, 20), late = R.chance(0.5), days = [0, 3, 5, 6, R.int(17, 26)], n = ['Booked', 'Handed in', 'Loaded', 'Departed', 'Arrival'], D = function (x) { return dayOf(c.now + x * 864e5); };
      putVal(F, 'Departure', D(d + 6)); putVal(F, 'Arrival', D(d + days[4]));
      return { t: 'Milestones', head: ['Event', 'Planned', 'Actual', 'State'], rows: n.map(function (x, k) { var p = d + days[k], a = p + (k === 2 && late ? 1 : 0), past = a <= 0; return [x, D(p), past ? D(a) : '', past ? (a > p ? 'Late' : 'Done') : 'Planned']; }) };
    },
    '@chg': function (c, R) { var k = R.int(2, 7); return { t: 'Charges', head: ['Code', 'Units', 'Charge', 'State'], rows: [['0120 Room and care, per day', k, 1180], ['99223 Initial hospital care', 1, 312], ['71046 Chest X-ray, 2 views', R.int(1, 2), 84], ['85025 Complete blood count', k, 27], ['96365 IV infusion, first hour', R.int(1, 4), 146]].map(function (x) { return [x[0], String(x[1]), euro(x[1] * x[2] * R.range(0.95, 1.08)), R.chance(0.8) ? 'Posted' : 'Held']; }) }; },
    '@items': function (c, R) { var a = R.int(0, 6); return { t: 'Items', head: ['Item', 'Article', 'Qty', 'Price', 'Total'], rows: [0, 1, 2].map(function (k) { var x = SHOPITEM[(a + k * 2) % 7], n = x[1] > 400 ? 1 : R.int(1, 4); return [x[0], String(R.int(210000, 989999)), String(n), euro(x[1]), euro(n * x[1])]; }) }; },
    '@till': function (c, R) { var cash = R.int(320, 1900), gone = R.pick([0, 0, -5, 2]); return { t: 'Takings by payment', head: ['Payment', 'Register', 'Counted', 'Difference'], rows: [['Cards', R.int(2400, 7800), 0], ['Cash', cash, gone], ['Gift cards', R.int(60, 420), 0], ['Pay later', R.int(90, 980), 0]].map(function (x) { return [x[0], euro(x[1]), euro(x[1] + x[2]), (x[2] < 0 ? '-' : x[2] > 0 ? '+' : '') + '€' + Math.abs(x[2])]; }) }; },
    '@stations': function (c, R, F) { var from = valOf(F, 'From'), to = valOf(F, 'To'), n = +valOf(F, 'Cars to move') || 6, rows = [[to, R.int(60, 140), -n], [from, R.int(30, 90), n + R.int(1, 6)]]; ['Lisbon Airport', 'Porto Airport', 'Faro Airport'].forEach(function (x) { if (x !== to && rows.length < 4) rows.push([x, R.int(40, 120), R.int(-3, 5)]); }); return { t: 'Tomorrow by station', head: ['Station', 'Needed', 'On site', 'Short or over'], rows: rows.map(function (x) { return [x[0], String(x[1]), String(x[1] + x[2]), (x[2] > 0 ? '+' : '') + x[2]]; }) }; },
    '@stops': function (c, R, F) { var a = R.int(1, 2); return { t: 'Stops', head: ['Stop', 'City', 'Window', 'Pallets', 'State'], rows: [['1 Pickup', valOf(F, 'Origin'), '06:00 to 10:00'], ['2 Drop', CITIES[1 + R.int(0, 4)], '11:00 to 13:00'], ['3 Drop', valOf(F, 'Destination'), '14:00 to 17:00']].map(function (x, k) { var p = +valOf(F, 'Pallets') || 12, m = Math.round(p * 0.4); return x.concat([String(k === 0 ? p : k === 1 ? m : p - m), k < a ? 'Done' : k === a ? 'On the way' : 'Planned']); }) }; },
    '@pick': function (c, R) { var a = R.int(0, 6); return { t: 'Lines', head: ['Article', 'Ordered', 'Picked', 'Location', 'State'], rows: [0, 1, 2, 3].map(function (k) { var x = SHOPITEM[(a + k) % 7], n = R.int(2, 48), z = k < 2 ? n : k === 2 ? R.int(0, n - 1) : 0; return [x[0], String(n), String(z), R.pick(['A', 'B', 'C']) + '-' + pad(R.int(1, 24)) + '-' + pad(R.int(1, 6)), z === n ? 'Picked' : z ? 'Picking' : 'Open']; }) }; },
    '@rent': function (c, R, F) { var h = R.int(3, 70), d = Math.ceil(h / 24) + R.int(1, 6), t0 = new Date(c.now - h * 36e5), p = numOf(valOf(F, 'Day rate')) || 40; t0.setHours(OS.clamp(t0.getHours(), 8, 20), R.pick([0, 15, 30, 45]), 0, 0); putVal(F, 'Pick-up', fmtDate(t0, true)); putVal(F, 'Return due', fmtDate(new Date(t0.getTime() + d * 864e5), true)); return { t: 'Charges', head: ['Charge', 'Days', 'Per day', 'Total'], rows: [['Car', d, p], [R.pick(['Full cover', 'Extra driver']), d, R.pick([9, 14, 19])], [R.pick(['Child seat', 'Navigation', 'Toll device']), d, R.pick([4, 6, 7])]].map(function (x) { return [x[0], String(x[1]), euro(x[2]), euro(x[1] * x[2])]; }) }; },
    '@est': function (c, R, F) { var x = valOf(F, 'Damage'), h = R.range(0.8, 4.2); return { t: 'Estimate lines', head: ['Line', 'Hours', 'Price'], rows: [[/bumper/.test(x) ? 'Bumper, replace' : /wheel/.test(x) ? 'Wheel, refinish' : /wing/.test(x) ? 'Front wing, pull dent' : 'Rear door, repair', h.toFixed(1), euro(h * 58 + (/bumper/.test(x) ? 240 : 0))], ['Paint, 2 coats', (h * 0.7).toFixed(1), euro(h * 0.7 * 58 + 85)], ['Small parts', '', euro(R.int(14, 62))], ['Days out of service, 2', '', euro(R.int(56, 130))]] }; },
    '@parts': function (c, R) { var a = R.int(0, 5); return { t: 'Parts', head: ['Part', 'Needed', 'On hand', 'Price each', 'Total'], rows: [0, 1, 2].map(function (k) { var x = CARPART[(a + k) % 6], n = /tire/i.test(x[0]) ? R.pick([2, 4]) : R.int(1, 2); return [x[0], String(n), String(R.int(0, 16)), euro(x[1]), euro(n * x[1])]; }) }; },
    '@trip': function (c, R, F) { var n = +valOf(F, 'Nights') || 1, d = -R.int(6, 20); return { t: 'Lines', head: ['Type', 'Date', 'Amount', 'Receipt'], rows: [['Flight', R.int(96, 280), 0], ['Hotel, ' + n + (n > 1 ? ' nights' : ' night'), n * R.int(98, 152), n], ['Taxi', R.int(14, 38), 0], ['Meals', (n + 1) * R.int(22, 41), n], ['Parking', R.int(9, 34), n]].map(function (x, k) { return [x[0], dayOf(c.now + (d + x[2]) * 864e5), euro(x[1]), k === 2 && R.chance(0.5) ? 'Missing' : 'Yes']; }) }; },
    '@camp': function (c, R) { return { t: 'Ad groups', head: ['Ad group', 'Clicks', 'Conversions', 'Cost'], rows: (ADS[c.world.org.id] || ADS.other).map(function (x, k) { var n = R.int(420, 7800), q = n * R.range(0.4, 1.9) / (k ? 1 : 2); return [x, num(n), num(n * R.range(0.012, 0.055)), euro(q)]; }) }; }
  };
  /* totals in the head follow the table below */
  var TOTALS = {
    claim: function (F, t) { putVal(F, 'Reserve', euro(colSum(t, 'Reserve'))); putVal(F, 'Paid to date', euro(colSum(t, 'Paid'))); }, policy: function (F, t) { putVal(F, 'Annual premium', euro(colSum(t, 'Premium'))); },
    alert: function (F, t, R) { putVal(F, 'Flagged amount', euro(money3(colSum(t, 'Amount') * R.range(1.05, 1.5)))); }, reg: function (F, t) { putVal(F, 'Cells filled', num(colSum(t, 'Cells'))); putVal(F, 'Validation errors', num(colSum(t, 'Errors'))); },
    hbill: function (F, t, R) { var s = colSum(t, 'Charge'); putVal(F, 'Total charges', euro(s)); putVal(F, 'Expected payment', euro(s * R.range(0.42, 0.68))); }, chart: function (F, t) { putVal(F, 'Pages', num(colSum(t, 'Pages'))); }, order: function (F, t) { putVal(F, 'Order total', euro(colSum(t, 'Total'))); },
    till: function (F, t) { var d = t.rows[1][3]; putVal(F, 'Takings', euro(colSum(t, 'Register'))); putVal(F, 'Cash difference', d); }, customs: function (F, t) { putVal(F, 'Customs value', euro(colSum(t, 'Value'))); }, damage: function (F, t) { putVal(F, 'Estimate', euro(colSum(t, 'Price'))); }, shop: function (F, t) { putVal(F, 'Parts', euro(colSum(t, 'Total'))); },
    fleet: function (F, t, R) { putVal(F, 'Market value', euro(money3(numOf(valOf(F, 'Book value')) * R.range(0.94, 1.12)))); }, exp: function (F, t) { putVal(F, 'Total', euro(colSum(t, 'Amount'))); putVal(F, 'Receipts', t.rows.filter(function (r) { return r[3] === 'Yes'; }).length + ' of ' + t.rows.length); },
    camp: function (F, t, R) { var s = colSum(t, 'Cost'), n = colSum(t, 'Conversions') || 1; putVal(F, 'Spent', euro(s)); putVal(F, 'Clicks', num(colSum(t, 'Clicks'))); putVal(F, 'Conversions', num(n)); putVal(F, 'Cost per result', '€' + (s / n).toFixed(2)); putVal(F, 'Budget', euro(Math.ceil(s / R.range(0.45, 0.92) / 500) * 500)); }
  };
  /* dates and times of a table run in one direction */
  function series(spec, n, R, c, dir) {
    var m = /^([dth])(-?\d+)\.\.(-?\d+)$/.exec(spec), o = [], i; if (!m) return null;
    for (i = 0; i < n; i++) o.push(m[1] === 'h' ? R.int(m[2] * 4, m[3] * 4 + 3) * 15 : m[1] === 't' ? R.range(+m[2], +m[3]) * 60 : R.int(+m[2], +m[3]) * 1440);
    o.sort(function (a, b) { return dir === 'desc' ? b - a : a - b; });
    return o.map(function (x) { return m[1] === 'h' ? pad(Math.floor(x / 60)) + ':' + pad(x % 60) : m[1] === 't' ? fmtDate(new Date(c.now + x * 60000), true) : dayOf(c.now + x * 60000); });
  }
  function choiceTable(c, it, id, spec) {
    var b = spec.split(';'), cols = parts(b[1]), n = +b[2], dv = BUILDS[c.world.org.id] || BUILDS.other, seed = it.seed + '|' + id + '|', a = OS.hash(seed + 'a') % 7, rows = [], i;
    cols = cols.map(function (x) { return [x[0], x[1].replace('@bug', dv[2])]; });
    var run = cols.map(function (x, k) { return b[3] ? series(x[1].replace(/^\?/, ''), n, OS.rng(OS.hash(seed + 's' + k)), c, b[3]) : null; });
    for (i = 0; i < n; i++) {
      rows.push(cols.map(function (x, k) {
        var s = x[1].replace(/^\?/, ''), o = s.replace(/^!/, '').split('~');
        if (run[k]) return run[k][i];
        if (o.length > 1 && (s.charAt(0) === '!' || x[0] === 'Summary')) s = o[i % o.length]; else if (k === 0 && o.length > 1) s = o[(/^\d/.test(o[0]) || n >= o.length ? i : a + i) % o.length];
        return made(s, OS.rng(OS.hash(seed + i + '|' + k)), c, it, 1000);
      }));
      if (/^(?:Open|Missing|Planned|To do|Waiting)$/.test(rows[i][cols.length - 1])) cols.forEach(function (x, k) { if (x[1].charAt(0) === '?') rows[i][k] = ''; });
    }
    return { t: b[0], head: cols.map(function (x) { return x[0]; }), rows: rows };
  }
  /* what the title of the work item already says about the loss */
  var CAUSE = [[/hail/i, 'Hail on a car'], [/water|leak|flood|pipe/i, 'Water damage'], [/storm|wind|roof/i, 'Storm'], [/fire|smoke/i, 'Kitchen fire'], [/theft|stolen|burgl|break-in/i, 'Theft'], [/collision|rear-end|\bcar\b|vehicle|motor|windshield|crash/i, 'Rear-end collision']];
  /* one work item in one trade: { f: [[label, value]], t: table }. A value may follow the choice of another field ("=Procedure:...") */
  function tradeData(c, it, id) {
    var T = TR[id]; if (!T) return { f: [], t: null }; it._d = it._d || {}; if (id === 'own') return it._d.own || (it._d.own = ownData(c, it)); if (it._d[id]) return it._d[id];
    var seed = it.seed + '|' + id + '|', R = OS.rng(OS.hash(seed + 'all')), sz = SIZE[id] || [400, 20000], sum = sumOf(c, it), amount = numOf(sum.v), at = {}, F, t;
    if (!amount || amount > sz[1] * 30 || amount < sz[0] * 0.3 && !(SAMESUM.test(sum.l) && !/^(?:loan|deal|so)$/.test(id))) amount = money3(Math.exp(R.range(Math.log(sz[0]), Math.log(sz[1]))) * (c.person.levelIdx <= 1 && has(' appr deal po so loan ', id) ? 6 : 1));
    F = parts(T.f).map(function (x) {
      var s = x[1], r = OS.rng(OS.hash(seed + x[0])), m = /^=([^:]+):(.*)$/.exec(s), o = (m ? m[2] : s).split('~'), k = m ? at[m[1]] % o.length : o.length > 1 ? r.int(0, o.length - 1) : 0;
      if (x[0] === 'Cause of loss') CAUSE.forEach(function (y) { if (y[0].test(it.title || '') && o.indexOf(y[1]) >= 0) k = o.indexOf(y[1]); });
      at[x[0]] = k; return [x[0], made(o[k], r, c, it, amount)];
    });
    t = !T.t ? null : TABLES[T.t] ? TABLES[T.t](c, R, F, it, amount, id) : choiceTable(c, it, id, T.t);
    if (t && TOTALS[id]) TOTALS[id](F, t, R);
    return (it._d[id] = { f: F.filter(function (x) { return x[1]; }), t: t });
  }
  function fieldsOf(c, it, id) { return tradeData(c, it, id).f; }
  function tableOf(c, it, id) { return tradeData(c, it, id).t; }
  function isNum(v) { return /^[-+]?€?[\d.,]+(?:%| (?:h|kg|km|min|pcs|t|m))?$/.test(v); }

  /* the trade of a person's own system of record: papers and lists speak of the same things */
  function tradeFor(c, rec) { var t = (c.tabs || []).filter(function (x) { return x.kind === 'sor'; })[0], n = t ? t.name : c.tools[0] || '', x = rec && foreignOf(c, rec, n); return x ? x[1] : tradeOf(c, n, rec); }
  function nameRole(p) { return p.name + (p.role && p.role !== p.name ? ', ' + p.role : ''); }

  /* what a document of this record says, as paragraphs, lines and tables made from the record */
  function paperOf(ctx, rec, di) {
    var d = rec.docs[di], p = ctx.person, type = docType(d.doc), f = rec.wf.flows[di], seed = OS.hash(rec.ref + d.doc), R = OS.rng(seed), it = rec.item;
    var from = f.from === p.roleId ? asContact(p) : contactOf(ctx, f.from, it, rec.wf.id, d.doc), to = f.to === p.roleId ? asContact(p) : contactOf(ctx, f.to, it, rec.wf.id, d.doc);
    var next = rec.docs[di + 1], amount = rec.amount || '', v = wordsFor(ctx, it, rec.entry, d.doc), checks = [];
    rec.rows.forEach(function (r) { if (r.items.length) checks.push([r.label, r.items]); else checks.push([r.label, []]); });
    var o = { type: type, title: d.doc, from: from, to: to, ref: rec.ref, date: fmtDate(new Date(ctx.now - (it.age || 60) * 30000)), pages: d.pages, d: di, house: from.out ? from.name : ctx.company, houseSub: from.out ? from.role : ctx.world.org.sector, what: d.what };
    if (ownCo()) { o.type = 'form'; o.fields = [['Reference', rec.ref], ['Date', o.date], ['From', nameRole(from)], ['For', nameRole(to)], ['Workflow', rec.wf.name], ['Starts', String(rec.wf.trigger || '').replace(/[\s.]+$/, '')]].filter(function (x) { return x[1]; }); o.ticks = checks.map(function (c) { return c[0]; }).slice(0, 6); o.reason = d.what; return o; }
    if (type === 'bill') {
      var total = numOf(amount) || Math.round(R.range(300, 6000)), g = goods(ctx), w = g.map(function () { return R.range(0.5, 2); }), s = w.reduce(function (a, b) { return a + b; }, 0), left = Math.round(total / 1.23), net = left;
      o.lines = g.map(function (x, i) { var a = i === g.length - 1 ? left : Math.round(net * w[i] / s); left -= a; return [x, R.int(1, 4), a]; });
      o.net = net; o.total = Math.round(total);
    } else if (type === 'table') {
      var tt = tradeFor(ctx, rec), cs = (TR[tt].l || '').split('~').filter(Boolean).slice(0, 2);
      o.head = ['No.', cap(rec.kind)].concat(cs, ['State']); o.lines = ctx.queue.slice(0, 8).map(function (x, i) { var F = fieldsOf(ctx, x, tt); return [i + 1, x.ref].concat(cs.map(function (c) { return valOf(F, c); }), [x === it ? 'In progress' : x.status]); });
    } else if (type === 'letter') {
      o.paras = [(to.out ? 'Dear ' + firstOf(to.name) : 'Hi ' + to.first) + ',', say(from.out ? 'I am writing about {ref}.' : 'This is about {ref}.', v) + ' ' + d.what,
        (amount ? 'The amount we are talking about is ' + amount + '. ' : '') + R.pick(['We checked the file line by line and found one point that needs your answer.', 'All papers are in the file and nothing is missing from our side.', 'The details are on the next page, in the order in which they happened.']),
        'Please answer by ' + fmtDate(new Date(ctx.now + 5 * 864e5)) + ' and quote ' + rec.ref + '.', 'Kind regards,'];
    } else if (type === 'contract') {
      o.paras = checks.slice(0, 4).map(function (c, i) { return (i + 1) + '. ' + c[0] + '. ' + (c[1].length ? 'This covers ' + c[1].map(low).join(', ') + '.' : 'As described in the file for ' + rec.ref + '.') + ' ' + ['Both sides confirm this in writing.', 'Changes need the signature of both sides.', 'It applies from the date of signature.', 'Either side may ask for a review once a year.'][i % 4]; });
    } else if (type === 'form') {
      o.fields = [['Reference', rec.ref], ['Date', o.date], ['From', nameRole(from)], ['For', nameRole(to)]];
      if (amount) o.fields.push([rec.money, amount]);
      fieldsOf(ctx, it, tradeFor(ctx, rec)).forEach(function (f) { if (o.fields.length < 10 && !o.fields.some(function (x) { return x[0] === f[0]; })) o.fields.push([f[0], f[1]]); });
      o.ticks = (checks.filter(function (c) { return c[1].length; })[0] || ['', ['Complete', 'Signed', 'Copied to the file']])[1].slice(0, 5);
      o.reason = d.what;
    } else {
      o.paras = [d.what + ' ' + say('This one covers {ref}', v) + ', ' + rec.party.value + '.'];
      o.checks = checks.slice(0, 5);
      o.end = [amount ? rec.money + ': ' + amount + '.' : '', R.pick(['No open points.', 'One point is open and marked in the file.', 'Two points need an answer before we go on.']), next ? 'Next: ' + low(next.doc) + ' to ' + (next.to === 'You' ? 'you' : next.to) + '.' : ''].filter(Boolean).join(' ');
    }
    return o;
  }

  /* ---------- a manager's numbers ---------- */
  /* the figures a department looks at: what its open work is called | label ~ value ~ unit ~ good (+ more is better, - less is better).
     Heads and chiefs see them for the whole house, a team lead sees the open work of the team and the rates. x.role = a chief's own set */
  var KPI = {
    insurance: {
      customer_service: 'calls|Answered in 20 s~78.4~%~+;Waiting time~1.9~min~-;Solved at the first call~71.2~%~+;Customer rating~4.3~of 5~+;Calls today~2140~~+', claims: 'claims|Open claims~4180~~-;Paid this week~6.2~M~-;Days to close~23.4~days~-;Reopened~4.1~%~-;Fraud checks~86~~-',
      underwriting: 'submissions|Written premium this month~21.4~M~+;Quotes accepted~31.5~%~+;Time to quote~2.4~days~-;Quotes out~318~~+;Above own authority~12~~-', distribution: 'broker files|New business this month~9.8~M~+;Renewed~87.2~%~+;Commission rate~13.9~%~-;Broker rating~4.1~of 5~+;Active brokers~312~~+',
      actuarial: 'reviews|Loss ratio~63.4~%~-;Margin in reserves~4.8~%~+;Rate change this year~6.2~%~+;Model error~2.9~%~-;Large losses~17~~-', finance: 'entries|Premium not yet paid~14.6~M~-;Time to close a month~5.2~days~-;Cost ratio~28.9~%~-;Paid on time~96.3~%~+;Cash~212~M~+',
      it: 'tickets|Systems up~99.9~%~+;Fixed within 4 h~91.4~%~+;Failed changes~3.4~%~-;Cloud cost this month~412~k~-;Open tickets~286~~-', risk_legal: 'cases|Solvency ratio~187~%~+;Answered in 10 days~94.6~%~+;Findings overdue~6.5~%~-;Complaints this month~41~~-;Contracts in review~57~~-',
      'x.ceo': 'decisions|Combined ratio~96.4~%~-;Written premium this year~864~M~+;Solvency ratio~187~%~+;Renewed~87.2~%~+;Customer rating~4.3~of 5~+', 'x.coo': 'decisions|Open claims~4180~~-;Answered in 20 s~78.4~%~+;Cost ratio~28.9~%~-;Days to close a claim~23.4~days~-;Paperless policies~68.5~%~+',
      'x.cuo': 'decisions|Loss ratio~61.8~%~-;Written premium this month~21.4~M~+;Rate change this year~6.2~%~+;Renewed~87.2~%~+;Quotes accepted~31.5~%~+', 'x.cfo': 'decisions|Result this year~41.7~M~+;Combined ratio~96.4~%~-;Cash~212~M~+;Return on investments~3.4~%~+;Cost ratio~28.9~%~-', 'x.cro': 'risk_legal', 'x.cio': 'it'
    },
    bank: {
      branch: 'customer files|Deposits~148~M~+;Waiting time~6.4~min~-;Appointments kept~88.5~%~+;Customer rating~4.4~of 5~+;Accounts opened this week~36~~+', contact: 'calls|Answered in 30 s~81.2~%~+;Waiting time~1.4~min~-;Solved at the first call~74.8~%~+;Customer rating~4.4~of 5~+;Calls today~3820~~+',
      lending: 'applications|Paid out this month~58.3~M~+;Days to a decision~8.6~days~-;Approved~63.8~%~+;More than 90 days late~1.7~%~-;Open applications~742~~-', ops: 'payments to repair|Payments today~48200~~+;Without a touch~96.8~%~+;Returned~0.4~%~-;Time to repair~34~min~-;Waiting for repair~134~~-',
      treasury: 'deals|Liquidity coverage~142~%~+;Limits used~71.4~%~-;Interest margin~2.3~%~+;Value at risk, one day~2.1~M~-;Cash at the central bank~860~M~+', risk: 'alerts|Alerts decided in 5 days~92.4~%~+;False alerts~88.1~%~-;Checks overdue~5.8~%~-;Days per case~3.6~days~-;Open alerts~318~~-',
      finance: 'entries|Result this month~7.9~M~+;Cost to income~54.2~%~-;Capital ratio~15.8~%~+;Time to close a month~4.1~days~-;Open entries~211~~-', tech: 'tickets|Payments platform up~99.9~%~+;Fixed within 4 h~93.0~%~+;Failed changes~3.1~%~-;Changes this week~52~~+;Open tickets~341~~-',
      'x.ceo': 'decisions|Result this year~92.4~M~+;Capital ratio~15.8~%~+;Deposits~4380~M~+;Cost to income~54.2~%~-;Customer rating~4.4~of 5~+', 'x.cbo': 'decisions|Deposits~4380~M~+;Mortgages paid out this month~58.3~M~+;New accounts this month~1840~~+;Customer rating~4.4~of 5~+;Digital customers~71.6~%~+', 'x.cfo': 'finance', 'x.cro': 'risk', 'x.coo': 'ops', 'x.cio': 'tech'
    },
    hospital: {
      ed: 'patients|Seen within 4 hours~83.6~%~+;Time to a doctor~24~min~-;Left unseen~1.8~%~-;Waiting for a bed~9~~-;Patients here now~41~~-', ward: 'patients|Beds in use~92.4~%~-;Length of stay~4.6~days~-;Home before noon~31.5~%~+;Back within 30 days~8.9~%~-;Falls this month~7~~-',
      surgery: 'cases|Theaters in use~76.5~%~+;First case on time~81.3~%~+;Change between cases~31~min~-;Cancelled on the day~3.2~%~-;Cases today~38~~+', diagnostics: 'results|Results within 60 min~93.4~%~+;Scan to report~228~min~-;Rejected samples~1.2~%~-;Critical results called~98.9~%~+;Samples today~1860~~+',
      pharmacy: 'orders|Drug spending this month~1.8~M~-;Checked within 30 min~91.7~%~+;Waste~2.3~%~-;Mistakes stopped~47~~+;Out of stock~11~~-', access_billing: 'accounts|Claims refused~6.8~%~-;Days to payment~43.2~days~-;Calls answered in 60 s~79.5~%~+;Paid at the desk this month~126~k~+;Waiting for approval~318~~-',
      records_it: 'tickets|Systems up~99.9~%~+;Coded within 3 days~88.7~%~+;Fixed within 4 h~90.2~%~+;Records to code~286~~-;Open tickets~412~~-', nursing_ops: 'shifts to fill|Shifts covered~94.5~%~+;Overtime~4.9~%~-;Sick leave~5.3~%~-;Agency hours this month~740~h~-;Open positions~38~~-',
      'x.ceo': 'decisions|Quality score~88.1~%~+;Beds in use~92.4~%~-;Result this month~1.9~M~+;Length of stay~4.6~days~-;Patient rating~4.2~of 5~+', 'x.cmo': 'decisions|Back within 30 days~8.9~%~-;Length of stay~4.6~days~-;Quality score~88.1~%~+;Infections this month~4~~-;Seen within 4 hours~83.6~%~+', 'x.cno': 'nursing_ops', 'x.coo': 'surgery', 'x.cio': 'records_it',
      'x.cfo': 'decisions|Revenue this month~38.6~M~+;Claims refused~6.8~%~-;Days to payment~43.2~days~-;Cost per stay~5840~eur~-;Cash~96~M~+'
    },
    software: {
      support: 'tickets|First answer~108~min~-;Solved in one day~71.5~%~+;Customer rating~4.6~of 5~+;Sent to engineering~9.3~%~-;Open tickets~264~~-', sales: 'deals|New contracts this quarter~4.2~M~+;Won~27.4~%~+;Days to sign~62.0~days~-;Forecast against plan~96.8~%~+;Open deals~318~~+',
      marketing: 'campaigns|Leads this week~1240~~+;Leads to meetings~11.8~%~+;Cost per lead~86~eur~-;Visits this week~48200~~+;Sign-ups this week~960~~+', success: 'accounts|Renewed~92.6~%~+;Revenue kept and grown~112~%~+;Customer rating~4.5~of 5~+;At risk~5.4~%~-;Reviews this month~41~~+',
      product: 'ideas|Active every week~61.8~%~+;Time to the first run~14~min~-;New feature used by~34.2~%~+;Released this month~9~~+;Open ideas~412~~-', engineering: 'changes|Commit to live~2.1~days~-;Failed changes~4.2~%~-;Bugs fixed in a day~64.5~%~+;Merged this week~86~~+;Open bugs~137~~-',
      platform: 'alerts|Service up~99.9~%~+;Time to fix~38~min~-;Error budget left~62.0~%~+;Cloud cost this month~318~k~-;Alerts this week~126~~-', finance: 'invoices|Recurring revenue~48.2~M~+;Gross margin~79.1~%~+;Paid on time~91.8~%~+;Time to close a month~5.0~days~-;Open positions~33~~-',
      'x.ceo': 'decisions|Recurring revenue~48.2~M~+;Growth in a year~31.4~%~+;Renewed~92.6~%~+;Cash lasts for~26~months~+;Active every week~61.8~%~+', 'x.cto': 'engineering', 'x.cpo': 'product', 'x.cro': 'sales', 'x.cco': 'success', 'x.cfo': 'finance'
    },
    lawfirm: {
      intake: 'new matters|New matters this month~64~~+;Checked in a day~87.3~%~+;Pitches won~38.5~%~+;Days to open a matter~3.2~days~-;Pitches open~21~~+', litigation: 'matters|Open matters~186~~+;Time booked the same day~72.6~%~+;Billed of worked~89.4~%~+;Hours booked this month~6840~h~+;Deadlines in 7 days~43~~-',
      corporate: 'deals|Fees this month~4.1~M~+;Billed of worked~91.2~%~+;Time booked the same day~69.8~%~+;Closing this month~9~~+;Open deals~47~~+', realestate: 'transactions|Fees this month~2.2~M~+;Billed of worked~88.1~%~+;Time booked the same day~74.0~%~+;Closing this month~23~~+;Open transactions~92~~+',
      discovery: 'documents|Reviewed today~21400~~+;Reviewers agree~94.8~%~+;Changed in the second check~3.9~%~-;Deliveries this week~7~~+;Documents to review~184000~~-', knowledge: 'questions|Answered in a day~88.2~%~+;Forms up to date~81.5~%~+;Reader rating~4.4~of 5~+;Questions this week~96~~+;Clauses reviewed~124~~+',
      finance: 'invoices|Billed this month~8.9~M~+;Days until paid~74.0~days~-;Written off~2.8~%~-;Billed of worked~89.8~%~+;Not yet billed~21.3~M~-', it_ops: 'tickets|Systems up~99.9~%~+;Solved at the first call~68.4~%~+;Fixed within 4 h~89.1~%~+;Laptops to replace~34~~-;Open tickets~143~~-',
      'x.mp': 'decisions|Billed this year~92.4~M~+;Billed of worked~89.8~%~+;Hours per lawyer~1684~h~+;Days until paid~74.0~days~-;New matters this month~64~~+', 'x.coo': 'decisions|Cost per lawyer~148~k~-;Billed of worked~89.8~%~+;Days to open a matter~3.2~days~-;Office space used~71.5~%~+;Staff who left~8.4~%~-', 'x.cfo': 'finance', 'x.cko': 'knowledge',
      'x.gc': 'decisions|Conflicts checked in a day~87.3~%~+;Client terms in review~26~~-;Training done~93.8~%~+;Days per question~2.1~days~-;Open complaints~3~~-'
    },
    consulting: {
      bd: 'proposals|Pipeline~38.4~M~+;Won~41.3~%~+;Days to a proposal~9.5~days~-;Client rating~4.5~of 5~+;Due this week~7~~-', strategy: 'client tasks|Time on clients~74.2~%~+;On budget~86.4~%~+;Client rating~4.5~of 5~+;Margin on projects~39.8~%~+;Projects running~18~~+',
      ops: 'client tasks|Time on clients~77.0~%~+;On budget~82.9~%~+;Client rating~4.4~of 5~+;Savings delivered~68.1~%~+;Projects running~14~~+', data: 'client tasks|Time on clients~71.5~%~+;On budget~79.6~%~+;Client rating~4.6~of 5~+;Tests passed~93.8~%~+;Projects running~11~~+',
      research: 'requests|Answered in a day~82.1~%~+;Notes used again~46.3~%~+;Rating by teams~4.3~of 5~+;Hours per request~5~h~-;Expert calls this week~28~~+', talent: 'staffing requests|Time on clients~74.2~%~+;Offers accepted~68.9~%~+;Left this year~14.2~%~-;Days to fill a team~4.8~days~-;Free next week~23~~-',
      finance: 'invoices|Billed this month~11.7~M~+;Margin on projects~38.6~%~+;Days until paid~61.0~days~-;Contracts signed on time~84.2~%~+;Not yet billed~6.4~M~-', it: 'tickets|Systems up~99.9~%~+;Solved at the first call~70.2~%~+;Fixed within 4 h~92.5~%~+;Devices up to date~96.8~%~+;Open tickets~88~~-',
      'x.mp': 'decisions|Billed this year~124~M~+;Time on clients~74.2~%~+;Won~41.3~%~+;Margin on projects~38.6~%~+;Client rating~4.5~of 5~+', 'x.coo': 'talent', 'x.cfo': 'finance', 'x.cpo': 'talent', 'x.cgo': 'bd'
    },
    manufacturer: {
      warehouse: 'picks|Stock right~98.6~%~+;Space used~87.4~%~-;Picked on time~95.2~%~+;Stock~14.2~M~-;Late to the line~9~~-', production: 'orders|Equipment effectiveness~74.1~%~+;On schedule~91.8~%~+;Scrap~1.9~%~-;Pumps built today~118~~+;Open orders~264~~-',
      quality: 'complaints|Right first time~96.8~%~+;Days per complaint~8.4~days~-;Suppliers without a fault~93.1~%~+;Cost of scrap this month~84~k~-;Parts on hold~46~~-', maintenance: 'work orders|Machines ready~94.6~%~+;Planned work done~88.2~%~+;Time to repair~162~min~-;Breakdowns this week~11~~-;Open work orders~73~~-',
      engineering: 'changes|Projects on time~72.5~%~+;Days per change~12.4~days~-;Tests passed~91.4~%~+;Drawings released~31~~+;Open changes~58~~-', supply_chain: 'purchase orders|Suppliers on time~89.7~%~+;Stock cover~41.0~days~-;Savings this year~1.6~M~+;Orders confirmed~93.5~%~+;Critical parts~14~~-',
      sales_service: 'quotes|Orders this month~9.4~M~+;Won~33.6~%~+;Delivered on time~91.8~%~+;Days to a quote~2.8~days~-;Service visits this week~37~~+', finance_hr: 'invoices|Cost against plan~101.8~%~-;Sick leave~4.7~%~-;Time to close a month~6.0~days~-;Paid on time~94.4~%~+;Open positions~27~~-',
      'x.ceo': 'decisions|Orders this month~9.4~M~+;Backlog~27.8~M~+;Delivered on time~91.8~%~+;Margin~34.1~%~+;Accidents this year~6~~-', 'x.coo': 'production', 'x.cto': 'engineering', 'x.cco': 'sales_service', 'x.cfo': 'decisions|Result this month~1.3~M~+;Margin~34.1~%~+;Stock~31.5~M~-;Cash~22.6~M~+;Cost against plan~101.8~%~-'
    },
    retailer: {
      store: 'tasks|Sales today~38.4~k~+;Customers who buy~24.6~%~+;Basket~42~eur~+;Hours against plan~101.2~%~-;Customers today~1210~~+', dc: 'orders|Shipped on time~98.1~%~+;Picked right~99.7~%~+;Space used~88.3~%~-;Lines per hour~94~~+;Orders waiting~1420~~-',
      ecom: 'questions|Sales today~214~k~+;Visitors who buy~2.6~%~+;Basket~78~eur~+;Sent back~17.9~%~-;Open questions~186~~-', merch: 'products|Margin~48.6~%~+;Sold of the season~61.4~%~+;Reduced items~18.2~%~-;Stock cover~66.0~days~-;Orders open~132~~-',
      marketing: 'campaigns|Sales from campaigns~1.9~M~+;Mails opened~23.8~%~+;Cost per order~9~eur~-;Spend against plan~97.4~%~+;New customers this month~6140~~+', supply: 'orders|On the shelf~95.9~%~+;Suppliers on time~88.4~%~+;Stock cover~66.0~days~-;Forecast accuracy~83.5~%~+;Gaps today~146~~-',
      finance: 'invoices|Sales this month~18.4~M~+;Margin~48.6~%~+;Time to close a month~5.0~days~-;Paid on time~92.7~%~+;Stock~52.7~M~-', it: 'tickets|Tills up~99.9~%~+;Fixed within 4 h~90.8~%~+;Failed changes~3.7~%~-;Stores with a fault~4~~-;Open tickets~231~~-',
      'x.ceo': 'decisions|Sales this week~4.6~M~+;Same stores, year on year~3.1~%~+;Margin~48.6~%~+;Online share~27.4~%~+;Stock cover~66.0~days~-', 'x.cmo': 'merch', 'x.coo': 'store', 'x.cco': 'ecom', 'x.cfo': 'finance', 'x.cio': 'it'
    },
    logistics: {
      dock: 'trucks|Turned in 60 min~86.9~%~+;Doors in use~78.1~%~+;Damaged pallets~0.3~%~-;Trucks today~84~~+;Waiting at the gate~6~~-', warehouse: 'orders|Shipped on time~97.8~%~+;Picked right~99.7~%~+;Space used~91.3~%~-;Lines per hour~112~~+;Orders waiting~860~~-',
      control: 'loads|On time~94.6~%~+;Empty kilometers~11.8~%~-;Price against market~98.4~%~-;Loads on the road~236~~+;Late now~14~~-', forwarding: 'shipments|On time~88.9~%~+;Days to book~1.3~days~-;Storage charges this month~46~k~-;Files without a paper~29~~-;Open shipments~418~~-',
      customs: 'declarations|Cleared without a stop~95.2~%~+;Corrected~1.6~%~-;Time per declaration~26~min~-;Duty this month~3.7~M~-;Waiting for papers~22~~-', service: 'questions|Solved the same day~83.7~%~+;First answer~72~min~-;Customer rating~4.2~of 5~+;Claims open~36~~-;Open questions~143~~-',
      solutions: 'requests|Messages without a fault~99.4~%~+;Projects on time~78.0~%~+;Days to connect a customer~18.0~days~-;Savings this year~2.2~M~+;Open requests~61~~-', finance: 'invoices|Billed this month~24.6~M~+;Days until paid~47.0~days~-;Disputed~1.9~%~-;Margin~8.7~%~+;Invoices waiting~512~~-',
      'x.ceo': 'decisions|Revenue this month~24.6~M~+;Margin~8.7~%~+;On time~96.8~%~+;Picked right~99.7~%~+;Accidents this year~9~~-', 'x.coo': 'warehouse', 'x.cco': 'decisions|New contracts this year~14.2~M~+;Won~31.8~%~+;Customers renewed~93.1~%~+;Customer rating~4.2~of 5~+;Offers open~37~~+', 'x.cfo': 'finance', 'x.cio': 'solutions'
    },
    carrental: {
      lot: 'cars|Cars ready~88.6~%~+;Turned in 45 min~81.4~%~+;Damage found~4.6~%~-;Returns today~164~~+;Waiting for a wash~27~~-', counter: 'rentals|Waiting time~9.2~min~-;With extra cover~38.5~%~+;Customer rating~4.1~of 5~+;Pick-ups today~142~~+;Upgrades today~24~~+',
      workshop: 'cases|Cars off the road~6.8~%~-;Days in the workshop~3.4~days~-;Damage paid back~71.6~%~+;Repairs this week~63~~+;Open damage cases~118~~-', service: 'calls|Answered in 30 s~76.3~%~+;Waiting time~2.6~min~-;Solved at the first call~69.7~%~+;Customer rating~4.0~of 5~+;Calls today~1960~~+',
      fleet: 'cars|In use~78.2~%~+;Price against market~101.3~%~+;Days to sell~26.0~days~-;Sold this month~214~~+;Cars in the fleet~8640~~+', revenue: 'pricing rounds|In use~78.2~%~+;Price per day~46~eur~+;Revenue per car and day~36~eur~+;Booked for next week~71.5~%~+;Prices changed today~412~~+',
      marketing: 'campaigns|Bookings this week~6180~~+;Cost per booking~17~eur~-;Direct bookings~43.8~%~+;Spend against plan~97.9~%~+;Visits this week~92400~~+', tfp: 'tickets|Systems up~99.9~%~+;Time to close a month~6.0~days~-;Fixed within 4 h~88.6~%~+;Cloud cost this month~96~k~-;Open tickets~72~~-',
      'x.ceo': 'decisions|Revenue this week~2.8~M~+;In use~78.2~%~+;Price per day~46~eur~+;Customer rating~4.1~of 5~+;Cars in the fleet~8640~~+', 'x.ceo2': 'service', 'x.coo': 'counter', 'x.cbo': 'marketing', 'x.cfo': 'decisions|Result this month~1.1~M~+;Cost per car and day~27~eur~-;Damage paid back~71.6~%~+;Days until paid~21.0~days~-;Cash~34.8~M~+'
    }
  };
  /* { n: what the open work is called, k: [{ t, u, v, good }] } for this person */
  function kpiOf(c) {
    var K = KPI[c.world.org.id] || KPI.insurance, r = c.person.roleId, dp = c.dept ? c.dept.id : '', s = K['x.' + r] || (c.person.levelIdx > 0 && K[dp]) || K['x.ceo'] || K['x.mp'], p, own = !K['x.' + r];
    if (s.indexOf('|') < 0) s = K[s]; p = s.split('|');
    return { n: own && p[0] === 'decisions' ? 'requests' : p[0], k: p[1].split(';').map(function (x) { var f = x.split('~'); return { t: f[0], v: +f[1], u: f[2], good: f[3] === '-' ? -1 : 1 }; }) };
  }
  /* the same figures for everybody who looks at them, with the change on last week */
  function kpiVals(c) {
    return kpiOf(c).k.map(function (m) {
      var R = OS.rng(OS.hash(c.world.org.id + m.t + 'd')), pct = m.u === '%', d = R.range(-1, 1), step = pct ? Math.min(2.4, (m.v > 90 ? 100.2 - Math.min(100, m.v) : m.v) * 0.09) : m.u === 'of 5' ? 0.1 : m.v * 0.05;
      d = d * step; if (!pct && /this (?:year|month)$/.test(m.t)) d = m.v * (/month$/.test(m.t) ? 0.21 : 0.019) * R.range(0.8, 1.2);                // a sum of the year only grows
      if (!pct && m.u !== 'of 5' && m.u !== 'M' && m.u !== 'days') d = Math.round(d); return { t: m.t, u: m.u, v: m.v, good: m.good, d: +d.toFixed(1) };
    });
  }
  function unitText(d, u) { return u === '%' ? Math.abs(d).toFixed(1) + ' points' : u === 'of 5' ? Math.abs(d).toFixed(1) : fig(Math.abs(d), u); }
  function kpiTile(x, mon) { return '<div><span>' + esc(x.t) + '</span><b class="num">' + esc(fig(x.v, x.u)) + '</b>' + (x.d ? '<em class="' + ((x.d > 0) === (x.good > 0) ? 'up' : 'dn') + '">' + (x.d > 0 ? '+' : '-') + esc(unitText(x.d, x.u)) + ' on last ' + (mon ? 'month' : 'week') + '</em>' : '<em>unchanged</em>') + '</div>'; }
  function kpisOf(ctx) {
    var p = ctx.person, c = ctx.circle, R = OS.rng(OS.hash(p.seed + '|dash')), team = c.reports.length ? c.reports.slice(0, 8) : c.peers.slice(0, 6), KP = kpiOf(ctx), rows, open = 0, late = 0;
    rows = team.map(function (x) { var o = R.int(3, 19), l = Math.min(o, R.int(0, 4)); open += o; late += l; return { who: asContact(x), open: o, late: l, done: R.int(6, 34), age: R.range(0.4, 6) }; });
    if (!rows.length) { open = ctx.queue.length; late = 1; }
    var trend = [], v = open * R.range(0.9, 1.4) + 6; for (var i = 0; i < 12; i++) { v = Math.max(4, v * R.range(0.86, 1.13)); trend.push(Math.round(v)); }
    trend.push(open || 8);
    var done = rows.reduce(function (a, r) { return a + r.done; }, 0) || R.int(20, 60);
    var rate = kpiVals(ctx).filter(function (x) { return x.u && !has(' k M ', x.u); }).slice(0, 2);
    return { rows: rows, trend: trend, n: KP.n, tiles: [{ t: 'Open ' + KP.n, v: open, u: '', good: -1, d: trend[12] - trend[11] }, { t: 'Past the limit', v: late, u: '', good: -1, d: R.int(-3, 2) }].concat(rate.length > 1 ? rate : [{ t: 'Done this week', v: done, u: '', good: 1, d: R.int(-6, 12) }].concat(rate)),
      by: ctx.wfs.slice(0, 5).map(function (x) { return [x.wf.name, R.int(6, 48)]; }) };
  }
  /* ---------- the tabs ---------- */
  /* which mail, chat and office programs this company uses: the ones its own roles name most */
  function houseOf(org) {
    if (houseOf[org.id]) return houseOf[org.id];
    var t = ' ', all = (org.execs || []).slice();
    (org.departments || []).forEach(function (d) { all = all.concat(d.roles); });
    all.forEach(function (r) { t += (r.tools || []).join(' | ') + ' | '; });
    function n(re) { return (t.match(re) || []).length; }
    var g = n(/gmail|google (?:docs|sheets|slides|calendar)/gi) > n(/outlook|excel|\bword\b|powerpoint/gi), slack = n(/\bslack\b/gi) > n(/\bteams\b/gi);
    return (houseOf[org.id] = { g: g, mail: g ? 'Gmail' : 'Outlook', cal: g ? 'Google Calendar' : 'Outlook calendar', chat: slack ? 'Slack' : 'Teams', sheet: g ? 'Google Sheets' : 'Excel', doc: g ? 'Google Docs' : 'Word', slides: g ? 'Google Slides' : 'PowerPoint',
      host: slug(String(org.company).split(/\s+/)[0]) + '.local', bar: org.id === 'software' || org.id === 'consulting' });
  }
  /* a program keeps its color wherever it turns up; what is not in the list gets one from its name */
  var HUES = [[/guidewire|claimcenter|policycenter|billingcenter/i, 214, 60], [/\bepic\b/i, 348, 56], [/\bsap\b/i, 204, 80], [/salesforce/i, 199, 78], [/hubspot/i, 14, 74], [/servicenow/i, 152, 44], [/workday/i, 212, 70], [/netsuite/i, 190, 48], [/oracle/i, 8, 58], [/temenos/i, 268, 46], [/zendesk/i, 168, 46], [/jira/i, 217, 74],
    [/linear/i, 236, 44], [/kantata/i, 282, 40], [/aderant/i, 232, 46], [/imanage/i, 186, 58], [/relativity/i, 24, 72], [/ncino/i, 194, 60], [/murex/i, 224, 40], [/manhattan/i, 206, 46], [/cargowise/i, 210, 66], [/excel|sheets/i, 148, 50], [/\bword\b|google docs/i, 214, 60], [/powerpoint|slides/i, 16, 70], [/outlook/i, 207, 72],
    [/gmail/i, 6, 66], [/slack/i, 302, 34], [/teams/i, 240, 40], [/figma/i, 262, 58], [/github|claude code|cursor/i, 216, 14], [/adobe|indesign|photoshop|illustrator/i, 326, 52], [/datadog/i, 262, 44], [/power bi/i, 44, 72], [/tableau|looker/i, 212, 46], [/shopify/i, 92, 42], [/gorgias/i, 20, 50], [/harvey|legora|cocounsel/i, 30, 22], [/lexis|westlaw/i, 4, 56]];
  var SPARE_HUES = [205, 222, 246, 270, 294, 330, 352, 14, 30, 44, 96, 150, 172, 188], KIND_HUE = { mail: [207, 70], chat: [246, 42], cal: [207, 66], sheet: [148, 48], doc: [214, 58], slides: [16, 68], phone: [156, 52], map: [172, 44], board: [226, 56] };
  function tintOf(name, kind) {
    for (var i = 0; i < HUES.length; i++) if (HUES[i][0].test(name)) return [HUES[i][1], HUES[i][2]];
    if (KIND_HUE[kind]) return KIND_HUE[kind];
    var h = OS.hash('hue' + name); return [SPARE_HUES[h % SPARE_HUES.length], 38 + (h >> 6) % 26];
  }
  /* the system the colleagues next door name most, for a role whose own tools do not include one */
  function deptSystem(ctx) {
    var org = ctx.world.org, own = ctx.person.deptId, best = '', bs = 0, n = {};
    (org.departments || []).forEach(function (d) { if (d.id === own) d.roles.forEach(function (r) { (r.tools || []).forEach(function (t) {
      if (PHYSICAL.test(t) || toolKind(t) !== 'sor') return;
      var key = t.replace(/ (?:release|repair|request|change and incident|ticket) queue$| (?:reports|work queues|exports?|data exports|payments|change requests|incidents|expenses|approvals|staffing view|project financials|data files)$/i, '');
      n[key] = (n[key] || 0) + (/ system\b/i.test(key) || HUES.some(function (x) { return x[0].test(key); }) ? 3 : 1); if (n[key] > bs) { bs = n[key]; best = key; }
    }); }); });
    return best;
  }
  function buildTabs(ctx) {
    var p = ctx.person, org = ctx.world.org, h = ctx.house, dk = ctx.dept ? ctx.dept.kind : '', out = [], n = {};
    var top = p.levelIdx <= 1, lead = p.levelIdx <= 2, e0 = ctx.wfs[0], kind = e0 ? kindOf(e0.wf) : 'item';
    function add(k, name, own) {
      if (!name || out.length >= 8) return;
      n[k] = (n[k] || 0) + 1;
      var t = tintOf(name, k);
      out.push({ id: k + (n[k] > 1 ? n[k] : ''), kind: k, name: name, own: !!own, sub: subOf(k, name, org.id), nth: n[k] - 1, h: t[0], s: t[1] });
    }
    (p.tools || []).filter(function (t) { return t && (ownCo() ? isProgram(t) : !PHYSICAL.test(t)); }).slice(0, 5).forEach(function (t) {
      var k = toolKind(t); if (ownCo() && !has(' mail chat cal sheet doc ', k)) k = 'sor';
      if (k === 'sor' && n.sor) k = 'list';
      else if (k === 'dash' && n.dash) {                                                  // a second dashboard only if it shows something else
        var d0 = out.filter(function (x) { return x.kind === 'dash'; })[0].name, m0 = metricOf(d0), m1 = metricOf(t);
        if (n.dash > 1 || !/dashboards?\b|wallboard|analytics|power bi|looker|rategain|ratehighway|forecast|summary$/i.test(t) || (dashKind(ctx, d0) === dashKind(ctx, t) && (m0 && m0.t) === (m1 && m1.t))) k = 'list';
      }
      else if (n[k] && has(' mail chat cal phone doc slides board map scan design ', k)) { if (k === 'board' || k === 'map') k = 'list'; else return; }
      add(k, t, true);
    });
    var calc = ctx.wfs.slice(0, 3).some(function (e) { return e.wf.manual.steps.some(function (s) { return K_CALC.test(bare(s.split(' ')[0])) || /spreadsheet|excel|\bsheet\b/i.test(s); }); });
    var cc = dk === 'callcenter', clin = has(' ward clinic lab ', dk), phys = has(' warehouse dock factory lot garage store branch ', dk);
    var plan = p.outside ? ['sor', 'mail', 'doc', 'cal'] : top ? ['sor', 'dash', 'mail', 'cal', 'doc', 'chat'] : lead ? ['sor', 'mail', 'dash', 'chat', 'cal', calc ? 'sheet' : 'doc', 'doc'] : cc ? ['sor', 'phone', 'chat', 'find', 'mail', 'doc'] : clin ? ['sor', 'chat', 'list', 'doc', 'mail']
      : phys ? ['sor', 'list', 'chat', 'doc', 'mail'] : dk === 'studio' ? ['sor', 'board', 'chat', 'mail', 'doc'] : dk === 'control' ? ['sor', org.id === 'logistics' ? 'map' : 'dash', 'mail', 'chat', 'doc', 'sheet'] : dk === 'engineering' ? ['sor', 'board', 'chat', 'mail', 'doc'] : calc ? ['sor', 'mail', 'doc', 'sheet', 'chat', 'cal'] : ['sor', 'mail', 'doc', 'chat', 'cal', 'list'];
    if (ownCo()) plan = lead ? ['sor', 'dash', 'mail', 'cal', 'doc'] : ['sor', 'mail', 'cal', 'doc'];
    var want = top || lead ? 7 : clin || phys ? 6 : 7, dn = ctx.dept ? ctx.dept.name : ctx.company;
    /* no system among their own tools: chiefs and their office approve, engineers have single tickets open beside the board, everybody else shares the one of the department */
    var sys = deptSystem(ctx), brd = out.filter(function (t) { return t.kind === 'board' && /^(?:linear|jira)\b/i.test(t.name); })[0], coder = !!n.code && dk === 'engineering';
    var sysT = sys ? tradeOf(ctx, sys, null) : '';
    if (coder && sys && !has(' dev it support risk ', sysT)) sys = '';
    var names = { sor: top || dk === 'exec' ? 'Approvals' : brd && (!sys || (coder && !has(' ticket wms ', sorKind(sys, org.id)))) ? brd.name.split(' ')[0] + ' tickets' : coder && !has(' ticket wms ', sys ? sorKind(sys, org.id) : '') ? dn.split(',')[0] + ' tickets' : sys || dn + ' workspace', list: 'Open ' + many(kind), dash: p.level === 'exec' ? 'Company dashboard' : dn + ' dashboard', mail: h.mail, cal: h.cal, chat: h.chat, sheet: h.sheet, doc: h.doc, slides: h.slides, find: 'Knowledge base', board: 'Team board', phone: 'Softphone', map: 'Live map' };
    if (ownCo()) { names.sor = 'My work'; names.dash = p.levelIdx === 0 ? 'Company in numbers' : 'Team in numbers'; }
    if (names.sor && out.some(function (t) { return t.name === names.sor; })) names.sor = top ? 'Approvals' : dn + ' workspace';
    plan.forEach(function (k) { if (!n[k] && (out.length < want || k === 'sor')) add(k, names[k], false); });
    return out;
  }
  function subOf(k, name, org) {
    if (ownCo()) return k === 'sor' ? 'case' : '';
    if (k === 'sor') return name === 'Approvals' ? 'erp' : sorKind(name, org);
    if (k === 'cal') return /roster|rota\b|shift|staff|nurse assignment|physician sched|technologist|technician|absence|on-call|pagerduty|posted sched|time and sched/i.test(name) ? 'rota' : /dock|bay plan|optime|production sched|room|delivery|appointment|change cal/i.test(name) ? 'lanes' : /content|promotion|launch|social|proposal|closing|campaign/i.test(name) ? 'month' : '';
    if (k === 'board') return /asap|\bed tracking/i.test(name) ? 'ed' : /or status/i.test(name) ? 'or' : /ready line/i.test(name) ? 'ready' : /board portal/i.test(name) ? 'papers' : /productboard/i.test(name) ? 'prio' : /job board/i.test(name) ? 'jobs' : /change control/i.test(name) ? 'ecr' : /roadmap|timeline|milestone|initiative|program tracker/i.test(name) ? 'road' : /bed board|tracking board|yard|load board/i.test(name) ? 'slots' : 'cards';
    if (k === 'code') return /insights/i.test(name) ? 'ins' : /^claude code$|^terminal$/i.test(name) ? /^t/i.test(name) ? 'sh' : 'term' : /\bhex\b|notebook|^databricks$/i.test(name) ? 'nb' : /sql|snowflake|bigquery|databricks|query/i.test(name) ? 'sql' : /semgrep|snyk/i.test(name) ? 'sec' : /actions|pipeline|test runner/i.test(name) ? 'ci' : /sentry/i.test(name) ? 'err' : /\blogs?\b/i.test(name) ? 'log'
      : /api doc/i.test(name) ? 'api' : /(?:staging|test|build) environment/i.test(name) ? 'app' : /pull request|github$|\bgit\b/i.test(name) ? 'pr' : 'ed';
    if (k === 'design') return /visio|value stream|process map/i.test(name) ? 'lanes' : /mapping/i.test(name) ? 'emap' : /simulation/i.test(name) ? 'flow' : /layout|floor plan/i.test(name) ? 'floor' : /creo|cad|drawing|diagram|plan/i.test(name) ? 'plan' : /dovetail|research repo/i.test(name) ? 'notes' : /mail/i.test(name) ? 'mail' : /\bcms\b|website|page editor/i.test(name) ? 'cms' : /photoshop|photo/i.test(name) ? 'photo' : /indesign|display guide/i.test(name) ? 'shelf' : /illustrator/i.test(name) ? 'info' : /figma/i.test(name) ? 'ui' : 'brand';
    if (k === 'scan') return org === 'hospital' ? (/cella|microscope/i.test(name) ? 'cells' : 'xray') : org === 'carrental' ? 'car' : org === 'insurance' ? 'meta' : 'cams';
    if (k === 'phone') return /record/i.test(name) ? 'rec' : /dealer/i.test(name) ? 'deal' : /chat|console|glia/i.test(name) ? 'chats' : 'dial';
    if (k === 'find') return findSub(name);
    return '';
  }
  function tabBy(ctx, kind) { for (var i = 0; i < ctx.tabs.length; i++) if (ctx.tabs[i].kind === kind) return ctx.tabs[i]; return null; }
  function tabId(id) { for (var i = 0; ctx && i < ctx.tabs.length; i++) if (ctx.tabs[i].id === id) return ctx.tabs[i]; return null; }

  /* which tab each step of a workflow plays in, and what is done there. A program the step names wins, then the kind of
     step (read, type, write, calculate, send); what is left happens in the system of record. */
  var NAME_STOP = ' system report reports screen queue tablet with from under rules list lists tool tools daily weekly monthly online data work order orders customer client patient team ';
  var SITE = /\b(?:[a-z][a-z-]+ ){0,3}(?:portal|website|web site|registry|database|bureau)s?\b/i;
  /* some work of a person lives in a system of another trade: a hire is not kept in the claims system */
  var FOREIGN = [[/^(?:hire|candidate|summer associate|lateral candidate|consultant reviewed|candidate interviewed)/i, 'hr', 'HR system', /recruit|ashby|applicant|^workday/i], [/^(?:invoice|month-end close|monthly close|quarterly return cycle)/i, 'ap', 'ERP system', /ledger|^netsuite$|^sap s.4hana$/i], [/^(?:contract|agreement|statement of work)$/i, 'contract', 'Contract register', /contract/i], [/^ticket$/i, 'it', 'IT service desk', /servicenow|service desk/i],
    [/^(?:board pack|board report|board deck|executive meeting|quarterly review|monthly pack|weekly pack|meeting)$/i, 'appr', 'Approvals', /^approvals$/i], [/^complaint$/i, 'compl', 'Complaints log', /complaint/i], [/^(?:regulatory change|finding|questionnaire)$/i, 'risk', 'Compliance register', /compliance|vanta|obligation/i], [/^(?:sourcing event|purchase order)$/i, 'po', 'Purchase orders', /purchas|ariba|sourcing/i], [/^(?:campaign|email campaign)$/i, 'camp', 'Campaigns', /campaign|klaviyo|hubspot/i]];
  var ALONG = { dev: ' it risk ', support: ' it compl ', matter: ' contract ', contact: ' compl ', lbill: ' ap appr ', intake: ' contract ', project: ' contract hr appr ', it: ' risk ', risk: ' it compl ', reg: ' ap appr ', trade: ' appr ', deal: ' contract ', ap: ' appr contract po ', po: ' ap contract ', qn: ' compl ', maint: ' it ', kyc: ' risk ', alert: ' risk compl ' }, sysCache = {};
  /* the same per company: [kinds of records, trade]. The system is a tool of the people there, else a plain name */
  var HOME = {
    insurance: [[/^(?:rate review|submission|renewal|quote|policy|policy change)$/i, 'policy'], [/^broker(?: review)?$/i, 'deal'], [/^(?:claim|disputed claim|case)$/i, 'claim'], [/^broker statement$/i, 'ap']],
    bank: [[/^(?:mortgage|loan|credit memo)$/i, 'loan'], [/^(?:alert|report)$/i, 'alert'], [/^(?:business customer|account)$/i, 'account']],
    hospital: [[/^six-week unit schedule$/i, 'roster'], [/^denied claim$/i, 'hbill']],
    software: [[/^(?:renewal|new customer|business review|prospect|lead|qualified demo|weekly forecast)$/i, 'deal'], [/^(?:bug report|feature ticket|pull request|major upgrade|feature spec|tested prototype)$/i, 'dev']],
    lawfirm: [[/^documents$/i, 'review'], [/^court notice$/i, 'docket'], [/^(?:deposition|trial|motion|memo|chronology|closing|agreement|lease|property|loan)$/i, 'matter'], [/^(?:pre-bill|monthly pack)$/i, 'lbill'], [/^new client matter$/i, 'intake']],
    consulting: [[/^(?:pack|weekly update|30-page deck|interview|model|change pack|process|weekly report|engagement|consultant|staffing request|research brief)$/i, 'project'], [/^(?:proposal|weekly forecast)$/i, 'deal']],
    manufacturer: [[/^weekly schedule$/i, 'prod'], [/^(?:quote|monthly cycle)$/i, 'so'], [/^drawing package$/i, 'part'], [/^(?:delivery|bins counted|shipment)$/i, 'wms'], [/^weekly route$/i, 'maint']],
    retailer: [[/^weekly schedule$/i, 'roster'], [/^lease$/i, 'contract'], [/^day of sales$/i, 'till'], [/^(?:order|held order|return)$/i, 'order'], [/^(?:product|weekly price review|promotion|category assortment plan)$/i, 'sku'], [/^supplier$/i, 'po']],
    logistics: [[/^(?:tender|account review)$/i, 'deal'], [/^slotting review$/i, 'wms'], [/^(?:declaration|product|screening alert)$/i, 'customs'], [/^(?:late load|load|new carrier)$/i, 'load'], [/^(?:customer invoice|carrier invoice)$/i, 'ap']],
    carrental: [[/^(?:pricing round|market)$/i, 'rate'], [/^(?:daily plan|monthly plan)$/i, 'move'], [/^proposal$/i, 'deal'], [/^broker statement$/i, 'ap'], [/^(?:damage file|estimate)$/i, 'damage'], [/^work order$/i, 'shop'], [/^(?:vehicle|bid)$/i, 'fleet'], [/^weekly cycle$/i, 'camp'], [/^notice$/i, 'fine'], [/^(?:rental|return|car|overdue car)$/i, 'rental']]
  };
  var SYSTEM = { claim: 'Claims system', policy: 'Policy system', deal: 'CRM', ap: 'Finance ledger', loan: 'Loan pipeline', alert: 'Alert cases', account: 'Core banking', roster: 'Staff schedule', hbill: 'Patient billing', dev: 'Issue tracker', review: 'Document review', docket: 'Court docketing', matter: 'Matter files', lbill: 'Time and billing', intake: 'Client intake', project: 'Project workspace', prod: 'Production orders', so: 'Sales orders', part: 'Parts and drawings', wms: 'Warehouse management', maint: 'Maintenance system', contract: 'Contract register', till: 'Store back office', order: 'Order desk', sku: 'Item master', po: 'Purchase orders',
    customs: 'Customs declarations', load: 'Transport management', rate: 'Rate manager', move: 'Fleet planner', damage: 'Damage files', shop: 'Workshop orders', fleet: 'Fleet ledger', camp: 'Campaigns', fine: 'Fines and tolls', rental: 'Rental system' };
  var SEEN_TOO = { claim: ' policy ', policy: ' claim deal ', loan: ' account alert ', account: ' alert loan payment ', kyc: ' alert account ', alert: ' account ', inpt: ' hbill ', ed: ' hbill ', or: ' hbill ', chart: ' hbill ', matter: ' docket review intake lbill ', docket: ' matter review ', review: ' matter docket ', intake: ' matter ', support: ' deal ', deal: ' support policy so ', prod: ' part wms so maint ', part: ' prod so ', so: ' part deal prod ', po: ' wms prod sku part so ', wms: ' prod po load order customs freight so ', load: ' wms ap freight ', freight: ' customs load ', customs: ' freight ', order: ' sku wms ', sku: ' po order ', till: ' roster order sku ', rental: ' damage fleet fine shop ', damage: ' shop rental fine fleet ', shop: ' damage fleet rental ', fleet: ' shop rental damage ', fine: ' damage rental ', contact: ' policy claim deal rental order account loan ', maint: ' prod ', qn: ' prod part wms ', dev: ' project ', project: ' deal ', camp: ' deal sku ', bill: ' policy claim ap ', ap: ' po lbill ', lbill: ' project ', bed: ' roster ', hr: ' roster ' };
  function foreignOf(c, rec, name) {
    if (ownCo()) return null;
    var T = tradeOf(c, name, rec), i, x, L = HOME[c.world.org.id] || [];
    if (T === 'appr') return null;
    for (i = 0; i < FOREIGN.length; i++) if (FOREIGN[i][0].test(rec.kind)) { x = FOREIGN[i]; return x[1] === T || has(ALONG[T] || '', x[1]) ? null : x; }
    for (i = 0; i < L.length; i++) if (L[i][0].test(rec.kind)) { x = L[i][1]; return x === T || has(ALONG[T] || '', x) || has(SEEN_TOO[T] || '', x) ? null : [null, x, SYSTEM[x], null]; }
    return null;
  }
  /* what this company calls its system for that trade: a tool of the people who work with it, else a plain name */
  function systemFor(c, x) {
    var k = c.world.org.id + '|' + x[1], w = c.world, best = null;
    if (sysCache[k]) return sysCache[k];
    var n = {}, top = 0;
    if (x[1] !== 'appr') Object.keys(w.roles).forEach(function (id) { ((w.roles[id].raw && w.roles[id].raw.tools) || []).forEach(function (t) {
      if (PHYSICAL.test(t) || toolKind(t) !== 'sor' || plain(t).length > 24) return;
      if (x[3]) { if (!best && x[3].test(t)) best = t; return; }
      if (ANY_SYS.test(t) || /console|sign-in|gate|handheld|terminal|screen$|library|log$|files$|list|dashboard|report|notes/i.test(plain(t)) || tradeOf({ world: w, dept: null }, t, null) !== x[1] || !trNamed(t)) return;
      n[t] = (n[t] || 0) + 1; if (n[t] > top) { top = n[t]; best = t; }                  // the one most people there work with
    }); });
    return (sysCache[k] = best || x[2]);
  }
  function trNamed(t) { t = t.toLowerCase(); return TR_BY.some(function (x) { return x[0].test(t); }); }      // its name says the trade, not only the company
  function trOf(a, r) { return a.tr || tradeOf(ctx, a.name, r); }
  /* the record a system shows: the one in hand, or, when that one lives in another system, one of its own */
  function recIn(a) {
    var r = st.rec, e = null, it = null; a.still = false;
    if (!r || !r.home || r.home === a.id) return r;
    if (a.otherOf !== r) {
      a.otherOf = r; a.other = null;
      ctx.wfs.some(function (x) { if (x === r.entry || foreignOf(ctx, { kind: kindOf(x.wf), wf: x.wf }, a.name)) return false; e = x; return true; });
      if (e) { it = itemsOf(ctx, e.wf.id)[0] || spare(ctx, e.wf.id, 'own'); a.other = buildRecord(ctx, it, e); }
    }
    if (!a.other) return r;
    a.still = true; return a.other;
  }
  function planOf(ctx, rec) {
    var tabs = ctx.tabs, home = tabBy(ctx, 'sor') || tabs[0] || { id: 'sor' };
    function first() { for (var i = 0; i < arguments.length; i++) { var t = tabBy(ctx, arguments[i]); if (t) return t; } return null; }
    function named(text) {
      var best = null; text = text.toLowerCase();
      tabs.forEach(function (t) { var w = t.name.toLowerCase().split(/[^a-z0-9]+/).filter(function (x) { return x.length >= 4 && !has(NAME_STOP, x); }), s = w.filter(function (x) { return text.indexOf(x.replace(/s$/, '')) >= 0; }).length; if (!best && w.length > 1 && s === w.length) best = t; });
      return best;
    }
    var talk = /\b(ask|chase|brief|tell|explain|escalate|clarify|argue|negotiate|agree|wait|call|phone|ring|radio|interview|remind|greet|discuss|recruit|meet)\b/i;
    function at(t, act) { return { tab: (t || home).id, act: t ? act : 'work' }; }
    var ACT = { sheet: 'calc', doc: 'write', slides: 'write', design: 'write', code: 'write', mail: 'send', chat: 'talk', phone: 'talk', cal: 'book', find: 'look', map: 'look', scan: 'look', dash: 'look', list: 'look', board: 'move', sor: 'work' };
    /* a site or program the person does not keep open gets a tab of its own for as long as this workflow is on the screen */
    if (!rec.extras) rec.extras = [];
    function more(id, kind, name, sub) {
      var x = rec.extras.filter(function (t) { return t.id === id; })[0]; if (x) return x;
      if (tabs.length + rec.extras.length >= 8) return null;
      var c = tintOf(name, kind); x = { id: id, kind: kind, name: name, own: false, sub: sub || '', nth: 0, h: c[0], s: c[1] }; rec.extras.push(x); return x;
    }
    var fo = home.kind === 'sor' ? foreignOf(ctx, rec, home.name) : null, h2 = null; rec.home = null;
    if (fo) { var sy = systemFor(ctx, fo); if (!tabs.some(function (t) { return nm(t) === plain(sy); })) h2 = more('sor2', 'sor', sy, subOf('sor', sy, ctx.world.org.id)); if (h2) { h2.tr = fo[1]; if (h2.sub === 'ehr' || h2.sub === 'bank' || h2.sub === 'wms') h2.sub = 'case'; rec.home = h2.id; home = h2; } }
    function site(s) {
      var m = SITE.exec(s), w = m[0].toLowerCase().split(' '), name, own = null;
      while (w.length > 1 && (has(DETS + PREPS + ' and or then ', w[0]) || isVerb(w[0]))) w.shift();
      name = cap(w.join(' '));
      tabs.forEach(function (t) { if (t.kind === 'find' && (!t.own || t.name.toLowerCase().indexOf(w[0]) >= 0)) own = own || t; });
      return own || (w.length > 1 ? more('site', 'find', name, 'rows') : null) || first('find');
    }
    var coder = tabs.some(function (t) { return t.kind === 'code'; });
    function codeSub(list) { for (var i = 0, l = list.split(' '), t; i < l.length; i++) if ((t = tabs.filter(function (x) { return x.kind === 'code' && x.sub === l[i]; })[0])) return t; return null; }
    function codeTab(ai) { return codeSub(ai ? 'term ed nb sql app' : 'ed nb sql app term sh'); }
    /* an engineer has a window for each kind of step: review, logs, findings, the product under test, queries, code */
    function codeStep(s, k) {
      var t; if (!coder || (k === 'send' && talk.test(s))) return null;
      if (/\btickets?\b|\baccounts?\b|\baccess\b/i.test(s) && !/linked ticket|\bcode\b|\bscripts?\b|\bbranch/i.test(s)) return home.kind === 'sor' ? at(home, 'work') : null;
      if (/pull request|\bdiffs?\b|review comments|(?:every|each) changed|comments on bugs|ranked comments|next revision|\bmerg(?:e[sd]?|ing)\b|code review/i.test(s) && (t = codeSub('pr'))) return at(t, 'work');
      if (/\blogs?\b|error tracking|stack trace|\btraces?\b|\balerts?\b/i.test(s) && (t = codeSub('err log'))) return at(t, 'work');
      if (/\bstaging\b|test environment|test workspace/i.test(s) && (t = codeSub('app'))) return at(t, 'work');
      if (/\bscanners?\b|\bfindings?\b|vulnerab/i.test(s) && (t = codeSub('sec'))) return at(t, 'work');
      if (/\bquer(?:y|ies)\b|\bsql\b/i.test(s) && (t = codeSub('sql nb'))) return at(t, 'write');
      if (/\b(?:designs?|specs?|requirements?)\b/i.test(s) && !/\bwrite the code\b/i.test(s)) return null;
      return /\bcode\b|\btests?\b|\bfix(?:es)?\b|\bpatch|\bscripts?\b|\bmigration|\bbranch\b|\bbuild\b|\bnotebooks?\b|\blibrary\b|\bpipelines?\b|\breproduce\b/i.test(s) && (t = codeTab(false)) ? at(t, k === 'read' && !/\b(?:write|fix|upgrade|test,)/i.test(s) ? 'work' : 'write') : null;
    }
    function paperTab() { return first('doc') || more('doc', 'doc', ctx.house.doc); }
    var manual = rec.rows.map(function (r) {
      var s = r.text, k = r.kind, doc = r.doc >= 0 ? rec.docs[r.doc] : null, t;
      if (/\b(excel|spreadsheets?|workbook)\b/i.test(s) && (t = first('sheet'))) return at(t, 'calc');
      if (/\b(e-?mails?|inbox|mailbox)\b/i.test(s) && (t = first('mail'))) return at(t, k === 'read' || k === 'type' ? 'read' : 'send');
      if ((t = named(s))) return at(t, t.kind === 'doc' && k === 'read' ? 'read' : ACT[t.kind] || 'work');
      if (/\b(slides?|deck|powerpoint)\b/i.test(s) && (t = first('slides'))) return at(t, 'write');
      if (/\b(calendars?|diary|time slots?|slots?|appointments?|roster|rota)\b/i.test(s) && k !== 'read' && (t = first('cal'))) return at(t, 'book');
      if ((t = codeStep(s, k))) return t;
      if (SITE.test(s) && k !== 'write' && !ownCo()) return at(site(s), 'look');
      if (/\bphotos?|images?\b/i.test(s) && k === 'read' && (t = first('scan'))) return at(t, 'look');
      if (k === 'write') return at(first('design') || paperTab(), 'write');
      if (k === 'calc' && rec.wf.manual.time.unit !== 'min') return at(first('sheet'), 'calc');
      if (k === 'send') return talk.test(s) ? at((t = first('phone', 'chat', 'mail')), t && t.kind === 'mail' ? 'send' : 'talk') : at((t = first('mail', 'chat')), t && t.kind === 'chat' ? 'talk' : 'send');
      if (k === 'read' && doc && !doc.thing && (t = paperTab())) return at(t, 'read');
      return at(null);
    });
    /* with AI the work stays in one place: the steps land in the system of record, the draft in the document, and the person decides where the result is */
    var written = rec.pi >= 0 && !rec.docs[rec.pi].thing, docT = written ? paperTab() : first('doc'), last = home;
    var ai = rec.steps.ai.map(function (s, i) {
      var c = codeStep(s.text, 'type'), ct = c && c.act !== 'work' || /\b(?:fix|implement|generated|drafted)/i.test(s.text) ? coder && codeTab(true) : null;
      if (s.by === 'ai' && (c ? c.tab !== home.id : ct && /\bcode\b/i.test(s.text))) { last = ct || tabs.filter(function (t) { return t.id === c.tab; })[0]; return { tab: last.id, act: ct ? 'write' : 'work' }; }
      if (s.by !== 'ai' && last.kind === 'code') { ct = /\bstaging\b/i.test(s.text) && codeSub('app') || codeSub('pr'); if (ct) last = ct; }
      if (s.by === 'ai') { var w = written && docT && i === rec.lastAi && /draft|writ|prepar|generat|letter|report|summar|compos|creat|produc|assembl|propos/i.test(s.text); last = w ? docT : home; return { tab: last.id, act: w ? 'draft' : 'work' }; }
      return { tab: last.id, act: 'review' };
    });
    return { manual: manual, ai: ai };
  }

  /* ---------- the setup: which computer this job is done at ----------
     Eight ways to sit at one: an office laptop with a browser, a desk monitor with windows over each other, a wide monitor
     with two pages next to each other, a creative's laptop with a dock, two monitors, a counter terminal, a tablet (a
     tough one on the floor) and a clinical workstation. The job decides (title, level, department), the role picks the
     variant, the person the wallpaper. win: 'max' one program at a time, 'float' windows over each other, 'slots' two next
     to each other. vw: how many pixels wide the desktop is, ar: the widest shape of the device, w: its largest width. */
  var SETUPS = {
    office: { win: 'max', vw: 1240, ar: 1.95, w: 1180, web: true }, desk: { win: 'float', vw: 1300, ar: 1.82, w: 1180 }, split: { win: 'slots', vw: 1400, ar: 2.15, w: 1360, web: true }, mac: { win: 'float', vw: 1240, ar: 1.72, w: 1140 },
    duo: { win: 'slots', vw: 1360, ar: 2.1, w: 1360 }, term: { win: 'max', vw: 980, ar: 1.44, w: 900 }, pad: { win: 'max', vw: 980, ar: 1.44, w: 940 }, clin: { win: 'max', vw: 1240, ar: 1.72, w: 1140 }
  };
  var FLOOR = ' warehouse dock factory garage lot store ';
  var SETUP_BY = [
    ['clin', /physician|surgeon|anesthes|radiologist|hospitalist|resident|charge nurse|case manager|pharmacist|pharmacy supervisor|laborator|chief of (?:emergency|hospital|surgery)|perioperative|house supervisor|nurse educator|imaging manager|medication history|clinical documentation/, 'hospital'],
    ['term', /teller|reception|patient access rep|rental sales|desk agent|\bgate|receiving clerk|mail clerk|branch trainee|personal banker|management trainee|order desk/],
    ['office', /\btrainee|\bintern\b|apprentice|graduate|fellow|summer|recruit|talent|\bhr\b|human resources|people partner|customer support|support operations|support team/],
    ['duo', /dealer|service desk|it support|dispatch|track and trace|transport planner|control tower|transport planning|capacity|reliability|security (?:analyst|engineer|and)|fraud analyst|\baml\b|scheduler|hydraulic|mechanical design|firmware|test bench|liquidity|workforce|systems administrator|platform engineer|patient flow|staffing coordinator|catastrophe|roadside|revenue manager|performance marketing|maintenance planner|demand plan|merchandise planner|inventory controller|integration developer|pricing analyst/],
    ['split', /executive assistant|underwriting assistant|(?:litigation|corporate|estate) associate|paralegal(?! manager)|reserving|actuarial analyst|cost accountant|reinsurance accountant|project accountant|revenue accountant|payable|receivable|billing|reconcil|\bcoder|abstract|docket|\bkyc\b|classif|declarant|collections|credit control|freight audit|sales audit|trust account|payroll|time and expense|purchase order|replenish|disputes|appeals|investigat|mortgage|loan|payments officer|treasury operations|contracts|librar|pipeline analyst|fines|claims intake|claims agent|cargo claims|conflicts|materials planner|parts coordinator|release of info|fleet administrator|defleet|ocean freight|air freight|documentation|proposal|quality assurance|technical writer|researcher|document review|ediscovery|medication access|regulatory reporting/],
    ['mac', /design|market|\bbrand|content|creative|campaign|social|software|developer|\bai\b|data scien|\bproduct|\bcrm\b|martech|e-commerce|merchandis|innovation|legal engineer|engineering|consultant|co-chief/],
    ['desk', /counsel|attorney|partner(?!s)|associate|legal|law clerk|secretary|actuar|accountant|controller|treasur|financ|analyst|strateg|compliance|\brisk|assistant|chief of staff|underwrit|people|sourcing|officer|planning|moderator|auditor/]
  ];
  function setupOf(c) {
    var p = c.person, org = c.world.org.id, t = p.title.toLowerCase(), dk = c.dept ? c.dept.kind : '', lvl = p.levelIdx, id = '', rug = false, seed = OS.hash(org + '|' + p.roleId), i;
    if (lvl === 0) id = /information|technolog|product|knowledge/.test(t) || has(' software consulting carrental ', org) ? 'mac' : /financ|risk|counsel|managing partner/.test(t) ? 'desk' : 'pad';
    if (!id && lvl >= 2 && has(FLOOR, dk) && /supervisor|foreman|shift|team lead|fleet planner|repair|damage m|assessor|loss prevention|store manager|warehouse|dock/.test(t)) { id = 'pad'; rug = true; }
    for (i = 0; !id && i < SETUP_BY.length; i++) if (SETUP_BY[i][1].test(t) && (!SETUP_BY[i][2] || SETUP_BY[i][2] === org)) id = SETUP_BY[i][0];
    if (!id) id = has(' software consulting ', org) ? 'mac' : 'office';
    var S = SETUPS[id];
    return { id: id, win: S.win, vw: S.vw, ar: S.ar, w: S.w, web: !!S.web, rug: rug, v: (seed >>> 3) % 2, night: rug || (id === 'duo' && !/marketing|merchandise|staffing|demand|workforce/.test(t)) || (id === 'mac' && /software|developer|engineer/.test(t)), wall: OS.hash(p.seed + '|wall') % 6, hue: (OS.hash(p.seed + '|hue') % 24) * 15 };
  }

  /* what is open when the visitor looks over their shoulder */
  var OPEN_BY = [[/radiologist/, 'scan'], [/^strategy consultant|^(?:engagement manager|principal), strategy|^change management lead/, 'slides doc'], [/^operations consultant/, 'design sheet'], [/chief executive|managing partner|co-chief/, 'slides dash cal doc'], [/counsel|attorney|paralegal|associate|legal|secretary|conflicts|\bpartner\b(?! sales)/, 'doc slides find mail'], [/engineer|developer|data scien/, 'code design board dash'], [/design|creative|brand|content|visual/, 'design doc cal'], [/dispatch|track|transport|dealer|reliab|security|liquidity|capacity|flow/, 'map dash board sheet'],
    [/schedul|staffing|assistant|surgery/, 'cal mail list'], [/analyst|actuar|planner|pricing|financ|account|controller|treasur|buyer/, 'sheet dash list'], [/marketing|campaign|growth|social/, 'dash design cal'], [/coder|review|abstract|classif|declar|payable|processor/, 'doc sor']];
  function firstTab(c) {
    var t = c.person.title.toLowerCase(), want = '', i;
    if (c.dept && c.dept.kind === 'legal' && c.person.levelIdx <= 2) want = ['doc', 'mail doc', 'sor doc', 'find doc', 'cal doc'][OS.hash(c.person.roleId + 'c') % 5];       // partners do not all have a paper open
    for (i = 0; !want && i < OPEN_BY.length; i++) if (OPEN_BY[i][0].test(t)) want = OPEN_BY[i][1];
    if (!want && c.person.levelIdx <= 2) want = 'dash board list cal';
    if (!want && c.tabs[0] && c.tabs[0].own && !(tabBy(c, 'sor') || { own: true }).own) return c.tabs[0].id;                                            // their own tool before a system borrowed from the department
    want = (want || 'sor').split(' ');
    for (i = 0; i < want.length; i++) { var x = tabBy(c, want[i]); if (x) return x.id; }
    return c.tabs[0] ? c.tabs[0].id : 'sor';
  }

  function once(fn) { var v, done = false; return function () { if (!done) { v = fn(); done = true; } return v; }; }
  /* the moment a screen shows: the real time during working hours, else a moment of the same day (of Monday, on a weekend),
     so that nobody's day looks over when somebody visits at night */
  function workNow() {
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), wd = d.getDay(), k = 560 + m % 430;
    if (wd === 0 || wd === 6) d.setDate(d.getDate() + (wd ? 2 : 1));
    if (wd === 0 || wd === 6 || m < 540 || m > 1020) d.setHours(Math.floor(k / 60), k % 60, 0, 0);
    return d.getTime();
  }
  function buildCtx(p) {
    var w = OS.world, org = w.org;
    var c = { world: w, person: p, now: workNow(), dept: p.deptId ? w.deptById[p.deptId] || null : null, kind: kindOfPerson(p, w) };
    var sh = p.outside && w.stakeholderById ? w.stakeholderById[p.stakeholderId] : null;
    c.wfs = workflowsOf(org, p.roleId).filter(function (e) { return usable(e.wf); });
    c.company = p.outside ? (sh ? sh.name : 'Outside party') : org.company;
    c.house = houseOf(org);
    c.prefixes = [];
    var count = {};
    (p.tasks || []).forEach(function (t) { var m, re = /\b([A-Z]{2,5})-\{n\}/g; while ((m = re.exec(t))) count[m[1]] = (count[m[1]] || 0) + 1; });
    c.prefixes = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
    var all = {};
    Object.keys(w.roles).forEach(function (id) { var raw = w.roles[id].raw; ((raw && raw.tasks) || []).forEach(function (t) { var m, re = /\b([A-Z]{2,5})-\{n\}/g; while ((m = re.exec(t))) all[m[1]] = (all[m[1]] || 0) + 1; }); });
    c.orgPrefixes = Object.keys(all).sort(function (a, b) { return all[b] - all[a]; });
    c.tools = (p.tools || []).filter(Boolean);
    c.queue = buildQueue(c); if (ownCo()) c.queue.forEach(function (it, i) { it.status = i < 2 ? 'Today' : 'Open'; it.age = 30 + i * 18; var we = entryOf(c, it.wfId); it.vals.name = it.vals.co = we ? we.wf.name : c.dept ? c.dept.name : c.company; });
    c.setup = setupOf(c);
    c.tabs = buildTabs(c);
    c.first = firstTab(c);
    var sor = tabBy(c, 'sor');
    c.sysName = sor ? nm(sor) : plain(c.tools[0]) || 'the system';
    c.circle = circleOf(c);
    c.mails = once(function () { return mailsOf(c); });
    c.chats = once(function () { return chatsOf(c); });
    c.events = once(function () { return eventsOf(c); });
    c.kpis = once(function () { return kpisOf(c); });
    return c;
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
  function q(sel, base) { return (base || el).querySelector(sel); }
  function qa(sel, base) { return [].slice.call((base || el).querySelectorAll(sel)); }
  function setTxt(node, v) { if (node && node._t !== v) { node._t = v; node.textContent = v; } }
  function setCls(node, cls, on) { on = !!on; var k = '_c' + cls; if (node && node[k] !== on) { node[k] = on; node.classList.toggle(cls, on); } }
  function setAttr(node, a, v) { var k = '_a' + a; if (node && node[k] !== v) { node[k] = v; node.setAttribute(a, v); } }
  function setHid(node, on) { if (node && node.hidden !== !!on) node.hidden = !!on; }
  /* a list starts with a whole row, never with half of one */
  function snapTop(box) {
    var l = box && box.scrollTop > 0 ? box.children : [], i, y; if (box) box.style.paddingBottom = '';
    for (i = 0; i < l.length; i++) {
      y = l[i].offsetTop - l[0].offsetTop; if (y < box.scrollTop - 2) continue;
      if (y + box.clientHeight > box.scrollHeight) box.style.paddingBottom = Math.ceil(y + box.clientHeight - box.scrollHeight) + 'px';
      box.scrollTop = y; return;
    }
  }
  function ensureVisible(box, node, padPx, padBottom) {
    if (!box || !node) return;
    var b = box.getBoundingClientRect(), n = node.getBoundingClientRect();
    if (!b.height || !n.height) return;
    if (padBottom == null) padBottom = padPx;
    var k = b.height / (box.offsetHeight || b.height), t0 = (n.top - b.top) / k, t1 = (n.bottom - b.bottom) / k, l0 = (n.left - b.left) / k, l1 = (n.right - b.right) / k;   // a screen is drawn smaller than it is laid out
    if (t0 < padPx) box.scrollTop += t0 - padPx;
    else if (t1 > -padBottom) box.scrollTop += Math.min(t1 + padBottom, t0 - padPx);
    if (l0 < padPx) box.scrollLeft += l0 - padPx;
    else if (l1 > -padPx) box.scrollLeft += l1 + padPx;
  }

  /* ================= drawing kit shared by the programs ================= */
  var GL = {
    mail: '<path d="M3.500 6h17v12.500h-17z"/><path d="M4 6.500l8 6.500 8-6.500"/>', cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="1.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>', sheet: '<rect x="3.500" y="4.500" width="17" height="15" rx="1"/><path d="M3.500 9.500h17M3.500 14.500h17M9.500 4.500v15"/>',
    chat: '<path d="M4 5h16v11H10l-4.500 3.500V16H4z"/>', phone: '<path d="M6.500 3.500h3L11 8 9 9.500a12 12 0 005.500 5.500l1.500-2 4.500 1.500v3c0 1.100-.9 2-2 2A15.500 15.500 0 014.500 5.500c0-1.100.9-2 2-2z"/>', clip: '<path d="M19 11.500L11.500 19A4.500 4.500 0 015 12.500l8-8a3 3 0 014.500 4.500l-8 8a1.500 1.500 0 01-2-2l7-7"/>',
    dash: '<path d="M4.500 19.500V11M10 19.500V5M15.500 19.500v-6M21 19.500H3"/>', board: '<rect x="3.500" y="4.500" width="4.800" height="15" rx="1"/><rect x="9.700" y="4.500" width="4.800" height="9" rx="1"/><rect x="15.900" y="4.500" width="4.800" height="12" rx="1"/>', code: '<path d="M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 4.500l-3 15"/>', globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>',
    map: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0113 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>', pen: '<path d="M4 20l1-4.500L16.500 4a1.500 1.500 0 012 0L20 5.500a1.500 1.500 0 010 2L8.500 19z"/>', slides: '<rect x="3.500" y="5" width="17" height="11.500" rx="1"/><path d="M12 16.500V20M8.500 20h7"/>', scan: '<path d="M4 8V4.500h3.500M20 8V4.500h-3.500M4 16v3.500h3.500M20 16v3.500h-3.500"/><circle cx="12" cy="12" r="3.500"/>',
    list: '<path d="M8.500 6.500h12M8.500 12h12M8.500 17.500h12M4 6.500h.500M4 12h.500M4 17.500h.500"/>', file: '<path d="M6.500 3.500h7.500l4 4v13H6.500z"/><path d="M14 3.500v4h4"/>', folder: '<path d="M3.500 6.500h6l2 2.500h9v10h-17z"/>', wifi: '<path d="M3 9.500a13 13 0 0118 0M6 13a8.500 8.500 0 0112 0M9 16.300a4.300 4.300 0 016 0"/><circle cx="12" cy="19" r=".6"/>', bat: '<rect x="3" y="8" width="16" height="8.500" rx="2"/><path d="M21.500 11v2.500"/><rect x="5" y="10" width="10" height="4.500" rx=".6" fill="currentColor" stroke="none"/>',
    sound: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4.500 4.500 0 010 6M18 6.500a8 8 0 010 11"/>', back: '<path d="M14.500 6l-6 6 6 6"/>', fwd: '<path d="M9.500 6l6 6-6 6"/>', reload: '<path d="M19 12a7 7 0 11-2-5M19 4v4h-4"/>', dots: '<path d="M6 12h.010M12 12h.010M18 12h.010" stroke-width="3"/>', bell: '<path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 1.500h-15zM10 20.500h4"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',
    mic: '<rect x="9.500" y="3.500" width="5" height="10" rx="2.500"/><path d="M6 11.500a6 6 0 0012 0M12 17.500v3"/>', pause: '<path d="M8.500 5v14M15.500 5v14"/>', swap: '<path d="M4 8.500h14l-3.500-3.500M20 15.500H6l3.500 3.500"/>', branch: '<circle cx="7" cy="5.500" r="2"/><circle cx="7" cy="18.500" r="2"/><circle cx="17" cy="8.500" r="2"/><path d="M7 7.500v9M17 10.500c0 4-10 2-10 6"/>', win: '<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="2.200"/>',
    scanner: '<path d="M8 3.500h8a1 1 0 011 1v9l-2 2v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4l-2-2v-9a1 1 0 011-1z"/><path d="M9.500 6h5v5h-5z"/>', tablet: '<rect x="5" y="3.500" width="14" height="17" rx="1.500"/><path d="M10.500 18h3"/>', radio: '<rect x="7" y="8" width="10" height="12.500" rx="1.500"/><path d="M9.500 8V3M10 11.500h4M10 14h4"/>', printer: '<path d="M7 9V4h10v5M7 16H4.500V9h15v7H17"/><path d="M7 13.500h10v6.500H7z"/>', cart: '<path d="M3.500 5h2.500l2 10h9.500l2-7H7"/><circle cx="9.500" cy="18.500" r="1.500"/><circle cx="16.500" cy="18.500" r="1.500"/>',
    truck: '<path d="M3 6.500h10.500V16H3zM13.500 10H18l3 3v3h-7.500z"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>', lift: '<path d="M4 17V8h5l3 5v4M12 17V4M12 17h8"/><circle cx="6" cy="18.500" r="1.700"/><circle cx="11" cy="18.500" r="1.700"/>', wrench: '<path d="M14.500 6a4.500 4.500 0 016-1l-3 3 1.500 1.500 3-3a4.500 4.500 0 01-6 5.500L8 20a2 2 0 01-3-3l8-8a4.500 4.500 0 011.500-3z"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.500 2.500M13.500 9.500l2 2"/>', pulse: '<path d="M3 12.500h4l2-6 4 12 2.500-8 1.500 2h4"/>', machine: '<rect x="3.500" y="9" width="17" height="10.500" rx="1"/><path d="M7 9V5h6v4M7 13h4M15.500 12.500v4"/>',
    box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>', gauge: '<path d="M4.500 17a8.500 8.500 0 1115 0"/><path d="M12 13l4-5"/><circle cx="12" cy="13" r="1.300"/>', camera: '<path d="M4 7.500h4l1.500-2.500h5L16 7.500h4v11.500H4z"/><circle cx="12" cy="13" r="3.300"/>', drop: '<path d="M12 3.500s6 6.500 6 11a6 6 0 01-12 0c0-4.500 6-11 6-11z"/>', tag: '<path d="M4 4h8l8.500 8.500-8 8L4 12z"/><circle cx="8" cy="8" r="1.300"/>', till: '<path d="M5 12h14v8H5zM7.500 12l1.500-7h8l1 7M10 8h5"/>'
  };
  function gl(name, size) {
    if (!GL[name]) return icon(name, size);
    return '<svg class="ico" width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + GL[name] + '</svg>';
  }
  var KIND_GL = { mail: 'mail', cal: 'cal', sheet: 'sheet', chat: 'chat', phone: 'phone', dash: 'dash', board: 'board', code: 'code', find: 'globe', map: 'map', design: 'pen', slides: 'slides', scan: 'scan', list: 'list', doc: 'file' };
  /* the little mark on a tab: its own color, letters for a named system, a sign for the everyday programs */
  function fav(t) { return '<i class="fav" style="--h:' + t.h + ';--s:' + t.s + '%" aria-hidden="true">' + (KIND_GL[t.kind] ? gl(KIND_GL[t.kind], 11) : esc(initials2(nm(t)))) + '</i>'; }
  function av(name, cls) { return '<i class="av' + (cls ? ' ' + cls : '') + '" style="--h:' + (OS.hash('av' + name) % 24) * 15 + '" aria-hidden="true">' + esc(initials2(name)) + '</i>'; }
  function st4(s) { return s === 'Overdue' ? 'bad' : s === 'Due today' ? 'due' : s === 'Waiting' ? 'hold' : s === 'New' ? 'new' : 'go'; }
  function chip(s) { return '<span class="pl pl--' + st4(s) + '">' + esc(s) + '</span>'; }
  function spark(vals, w, h, cls) {
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), n = vals.length, d = vals.map(function (v, i) { return (i ? 'L' : 'M') + (i * w / (n - 1)).toFixed(1) + ' ' + (h - 2 - (v - lo) / ((hi - lo) || 1) * (h - 4)).toFixed(1); }).join('');
    return '<svg class="' + (cls || 'spk') + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
  }
  function walk(seed, n, mid, sway) { var r = OS.rng(OS.hash(seed)), o = [], v = mid; for (var i = 0; i < n; i++) { v += (mid - v) * 0.35 + r.range(-sway, sway); o.push(v); } return o; }
  function typed(full, u) { full = String(full); return u >= 1 ? full : full.slice(0, Math.round(full.length * Math.max(0, u))); }
  function btn(act, k, cls, inner, extra) { return '<button type="button" class="' + cls + '" data-lp="app" data-act="' + act + '" data-k="' + esc(k) + '"' + (extra || '') + '>' + inner + '</button>'; }
  function appTop(a, nav, find) {
    return '<header class="ap-top"><i class="ap-logo" aria-hidden="true">' + esc(initials2(nm(a))) + '</i><b class="ap-name">' + esc(nm(a)) + '</b>' + (nav ? '<span class="ap-nav" aria-hidden="true">' + nav.map(function (n, i) { return '<span' + (i === (nav.on || 0) ? ' class="is-on"' : '') + '>' + esc(n) + '</span>'; }).join('') + '</span>' : '') +
      (find === false ? '' : '<span class="ap-find" aria-hidden="true">' + icon('search', 12) + '<span>' + esc(brief(find || 'Search', 22)) + '</span></span>') + '<span class="ap-me" aria-hidden="true">' + gl('bell', 14) + av(ctx.person.name) + '</span></header>';
  }
  function mdate(ms, t) { return fmtDate(new Date(ms), t); }
  /* ================= the programs =================
     Each one: html(a) draws it, paint(a, s) shows how far the current step has got in it and returns the thing being
     worked on (the mouse goes there), click(a, act, k, node) answers the visitor. a is the tab: { id, kind, sub, name,
     v: what the visitor has chosen in it }. s is the scene: { here, act, row, i, u, t, ai, by, hit, ok, done }. */
  var APPS = {};

  /* ---------- the system of record: seven trades, one record ---------- */
  var NAV = {
    'case': ['Desktop', 'Cases', 'Parties', 'Documents', 'Payments', 'Reports'], ehr: ['Patient lists', 'Chart', 'Orders', 'Results', 'Notes', 'Secure chat'], bank: ['Customer', 'Accounts', 'Payments', 'Cards', 'Limits', 'Journal'], crm: ['Home', 'Accounts', 'Contacts', 'Deals', 'Activities', 'Reports'],
    wms: ['Work', 'Orders', 'Stock', 'Locations', 'Carriers', 'Exceptions'], erp: ['My home', 'Orders', 'Items', 'Partners', 'Postings', 'Reports'], ticket: ['Queue', 'Assets', 'Changes', 'Knowledge', 'Reports']
  };
  /* the same dense operations screen speaks of cars at a rental company and of the shop floor in a store */
  var OPS = {
    carrental: { nav: ['Rentals', 'Reservations', 'Cars', 'Returns', 'Damage', 'Rates'], q: 'Open rentals', z: [['On rent', 0, 0], ['Ready', 9, 14], ['In cleaning', 3, 7], ['In the workshop', 2, 6]], t: 'Cars by group', h: ['Group', 'Ready', 'Due back'], r: ['Economy', 'Compact', 'SUV', 'Van', 'Premium', 'Electric'] },
    store: { nav: ['Today', 'Orders', 'Stock', 'Pickups', 'Returns', 'Prices'], q: 'To do in the store', z: [['Shelves filled', 82, 16], ['Pickups ready', 55, 40], ['Returns checked', 48, 45], ['Prices changed', 61, 38]], t: 'Stock in this store', h: ['Section', 'On shelf', 'Back room'], r: ['Furniture', 'Lighting', 'Textiles', 'Kitchen', 'Decor'] }
  };
  function opsOf() { var o = ctx.world.org.id; return OPS[o] || (o === 'retailer' && ctx.dept && ctx.dept.kind === 'store' ? OPS.store : null); }
  var RAIL = { 'case': ['Summary', 'Parties', 'Exposures', 'Notes', 'Documents', 'Payments', 'History'], ehr: ['Summary', 'Chart review', 'Results', 'Orders', 'Medications', 'Notes', 'Plan of care'], ticket: ['Mine', 'My team', 'Unassigned', 'On hold', 'Solved'] };
  var QHEAD = { 'case': 'My queue', ehr: 'My list', bank: 'Open items', crm: 'My accounts', wms: 'Work queue', erp: 'My worklist', ticket: 'Assigned to me' };
  function queueHtml(a) {
    return '<header class="so-ph"><span>' + esc(a.sub === 'wms' && opsOf() ? opsOf().q : QHEAD[a.sub] || 'My queue') + '</span><span class="num">' + ctx.queue.length + ' open</span></header>' +
      '<ul class="so-q scroll">' + ctx.queue.map(function (it, i) {
        return '<li><button type="button" class="lp-qi" data-lp="item" data-k="' + i + '"><span class="lp-qi__ref num">' + esc(it.ref) + '</span><span class="lp-qi__who">' + esc(it.vals.name) + '</span><span class="lp-qi__t">' + esc(has(' wms bank ', a.sub) ? it.title : phrase(it.title, a.sub === 'ehr' ? 26 : 44)) + '</span>' +
          '<span class="lp-qi__st"></span><span class="lp-qi__age num">' + esc(fmtAge(it.age)) + '</span></button></li>';
      }).join('') + '</ul>';
  }
  function docsHtml(r, still) {
    if (!r.docs.length) return '';
    var order = r.docs.slice().sort(function (x, y) { return (y.primary ? 1 : 0) - (x.primary ? 1 : 0) || x.i - y.i; });
    return '<section class="so-docs"><h3 class="so-h"><span>Documents</span><span class="num">' + r.docs.length + '</span></h3><ul>' + order.map(function (d) {
      return '<li><' + (still ? 'span' : 'button type="button" data-lp="doc" data-d="' + d.i + '"') + ' class="lp-doc' + (d.primary ? ' is-primary' : '') + '" title="' + esc(d.what) + '">' + gl(d.thing ? 'box' : 'file', 14) + '<span class="lp-doc__name">' + esc(d.doc) + '</span><span class="lp-doc__who">' + esc(brief(d.from === 'You' ? 'To ' + d.to : 'From ' + d.from, 25)) + '</span><span class="lp-doc__st">' + (still ? d.rel === 'in' ? 'Received' : 'Draft' : '') + '</span></' + (still ? 'span' : 'button') + '></li>';
    }).join('') + '</ul></section>';
  }
  function rowsHtml(r) {
    return '<ol class="lp-rows">' + r.rows.map(function (row, i) {
      var val = row.val ? '<span class="lp-val num"></span>' : row.blocks ? '<span class="lp-val lp-val--t" data-full="' + esc(noteFor(r, row, i)) + '"></span>' : '';
      var its = row.items.length ? '<span class="lp-its">' + row.items.map(function (x) { return '<span class="lp-it"><i class="lp-tick"></i><span>' + esc(x) + '</span></span>'; }).join('') + '</span>' : '';
      return '<li class="lp-row" data-r="' + i + '" title="' + esc(row.text) + '"><i class="lp-row__mark"></i><div class="lp-row__main"><span class="lp-row__lab">' + esc(row.label) + '</span>' + val + its + '</div></li>';
    }).join('') + '</ol>';
  }
  /* a short entry for a field the data gives no value for */
  function noteFor(r, row, i) { var o = ['Done, see file', 'Checked ' + fmtDate(new Date(ctx.now)), 'Filed under ' + r.ref, 'Complete', 'Entered, ' + ctx.person.first.charAt(0) + '. ' + (ctx.person.last || '').charAt(0) + '.']; return o[OS.hash(row.text + i) % o.length]; }
  function stagesOf(a, r, other) { var t = TR[trOf(a, r)]; return t && t.p ? t.p.split('~') : other; }
  function bannerHtml(a, r) {
    var sub = a.sub, it = r ? r.item : ctx.queue[0], who = r ? r.party.value : it ? it.vals.name : ctx.person.name, seed = OS.hash((r ? r.ref : 'x') + 'ban'), R = OS.rng(seed);
    if (sub === 'ehr') return '<div class="so-ban so-ban--ehr">' + av(who) + '<b>' + esc(who) + '</b><span>' + R.int(19, 88) + ' y, ' + R.pick(['F', 'M']) + '</span><span class="num">MRN ' + R.int(2100000, 8900000) + '</span><span>Room ' + R.int(2, 6) + R.pick(['04', '08', '12', '17', '21']) + R.pick(['A', 'B']) + '</span><span class="so-warn">Allergy: ' + R.pick(['penicillin', 'latex', 'none known', 'sulfa drugs', 'iodine contrast']) + '</span><span>' + R.pick(['Full code', 'Fall risk', 'Isolation: none', 'Diet: regular']) + '</span></div>';
    if (sub === 'bank') return '<div class="so-ban so-ban--bank num" aria-hidden="true"><span>FN <b>' + R.int(2100, 7900) + '</b></span><span>TERM ' + pad(R.int(2, 40)) + '</span><span>USER ' + esc(slug(ctx.person.name).replace(/-/g, '').slice(0, 8).toUpperCase()) + '</span><span>' + esc(r ? r.ref : 'READY') + '</span><span class="so-ban__r">F1 Help&nbsp;&nbsp;F3 Exit&nbsp;&nbsp;F8 Post</span></div>';
    if (sub === 'crm') { var on = 1 + seed % 3; return '<div class="so-ban so-path" aria-hidden="true">' + stagesOf(a, r, ['New', 'Contacted', 'Proposal', 'Agreement', 'Closed']).map(function (x, i) { return '<span class="' + (i < on ? 'is-past' : i === on ? 'is-on' : '') + '">' + x + '</span>'; }).join('') + '</div>'; }
    if (sub === 'wms') return '<div class="so-ban so-zones" aria-hidden="true">' + ((opsOf() || {}).z || [['Inbound', 38, 60], ['Storage', 60, 36], ['Picking', 38, 60], ['Dispatch', 30, 62]]).map(function (y, i, l) { var x = y[0], f = function (e) { return e[2] ? e[1] + OS.hash(ctx.person.seed + e[0]) % e[2] : 0; }, v = y[2] ? f(y) : 100 - l.reduce(function (n, e) { return n + f(e); }, 0); return '<span><em>' + x + '</em><b class="num">' + v + '%</b><i><u style="width:' + v + '%"></u></i></span>'; }).join('') + '</div>';
    if (sub === 'erp') { var late = ctx.queue.filter(function (x) { return x.status === 'Overdue' || x.status === 'Due today'; }).length; return '<div class="so-ban so-kpi" aria-hidden="true">' + [['Open', ctx.queue.length], ['Due or late', late], ['Posted today', 4 + seed % 21], [r && r.money ? r.money : 'On hold', r && r.amount ? r.amount : 1 + seed % 4]].map(function (x) { return '<span><em>' + esc(x[0]) + '</em><b class="num">' + esc(x[1]) + '</b></span>'; }).join('') + '</div>'; }
    if (sub === 'case') { var s = 1 + seed % 2; return '<div class="so-ban so-steps" aria-hidden="true">' + stagesOf(a, r, ['Opened', 'Assigned', 'In review', 'Decided', 'Closed']).map(function (x, i) { return '<span class="' + (i <= s ? 'is-past' : i === s + 1 ? 'is-on' : '') + '"><i></i>' + x + '</span>'; }).join('') + '</div>'; }
    return '';
  }
  /* the block only this trade has: vital signs, last movements, a contact, stock by location, line items, the customer's own words */
  function tradeHtml(a, r) {
    var sub = a.sub, seed = OS.hash((r ? r.ref : 'x') + sub), R = OS.rng(seed), it = r ? r.item : ctx.queue[0], who = r ? r.party.value : it ? it.vals.name : '', h = '';
    function box(t, inner) { return '<section class="so-box"><h3 class="so-h"><span>' + esc(t) + '</span></h3>' + inner + '</section>'; }
    if (sub === 'ehr') return box('Vital signs, last 12 h', '<div class="so-vit">' + [['Heart rate', 78, 9, ''], ['Blood pressure', 124, 8, '/78'], ['Oxygen', 97, 1.4, '%'], ['Temperature', 37.1, 0.4, ' C']].map(function (x, i) { var w = walk(seed + x[0], 14, x[1], x[2]), last = w[13]; return '<div><span>' + x[0] + '</span>' + spark(w, 90, 22) + '<b class="num">' + (i === 3 ? last.toFixed(1) : Math.min(i === 2 ? 100 : 999, Math.round(last))) + x[3] + '</b></div>'; }).join('') + '</div>');
    if (sub === 'bank') { var bal = R.int(900, 48000); return box('Last movements', '<table class="so-t num"><tbody>' + [0, 1, 2, 3, 4].map(function (i) { var v = R.int(12, 1900) * (R.chance(0.35) ? 1 : -1), row = '<tr><td>' + mdate(ctx.now - (i + 1) * 864e5 * 1.3) + '</td><td>' + esc(R.pick(['Card payment', 'Transfer in', 'Direct debit', 'Standing order', 'Fee', 'Salary'])) + '</td><td class="r' + (v < 0 ? '' : ' up') + '">' + (v < 0 ? '-' : '+') + Math.abs(v).toLocaleString('en-US') + '</td><td class="r">' + bal.toLocaleString('en-US') + '</td></tr>'; bal -= v; return row; }).join('') + '</tbody></table>'); }
    if (sub === 'crm') return box('Contact', '<div class="so-card">' + av(who) + '<div><b>' + esc(who) + '</b><span>' + esc(r ? r.party.label : 'Contact') + '</span><span>' + gl('phone', 12) + ' last call ' + R.int(1, 9) + ' days ago</span></div></div><p class="so-next"><b>Next</b> ' + esc(it ? it.title : 'Call back') + '</p>');
    if (sub === 'wms' && !opsOf() && trOf(a, r) === 'load') {                             // where the truck is: times and places of today
      var F = r ? fieldsOf(ctx, r.item, 'load') : [], from = valOf(F, 'Origin') || 'Faro', to = valOf(F, 'Destination') || 'Madrid', t0 = ctx.now - R.int(150, 330) * 60000;
      return box('Tracking', '<table class="so-t num"><tbody>' + [['At the pickup', from], ['Loaded and sealed', from], ['On the road', 'to ' + to], ['Last position', 'A2, km ' + R.int(38, 290)]].map(function (x, i) { return '<tr><td>' + hhmm(new Date(t0 + i * (ctx.now - t0 - 240000) / 3)) + '</td><td>' + x[0] + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table>');
    }
    if (sub === 'wms' && opsOf()) { var O = opsOf(); return box(O.t, '<table class="so-t num"><thead><tr>' + O.h.map(function (x, i) { return '<th' + (i ? ' class="r"' : '') + '>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + O.r.slice(0, 5).map(function (x) { return '<tr><td>' + x + '</td><td class="r">' + R.int(2, 38) + '</td><td class="r">' + R.int(0, 21) + '</td></tr>'; }).join('') + '</tbody></table>'); }
    if (sub === 'wms') return box('Stock by location', '<table class="so-t num"><thead><tr><th>Location</th><th class="r">On hand</th><th class="r">Reserved</th></tr></thead><tbody>' + [0, 1, 2, 3].map(function () { var n = R.int(8, 260); return '<tr><td>' + R.pick(['A', 'B', 'C', 'D']) + '-' + pad(R.int(1, 24)) + '-' + pad(R.int(1, 9)) + '</td><td class="r">' + n + '</td><td class="r">' + R.int(0, n) + '</td></tr>'; }).join('') + '</tbody></table>');
    if (sub === 'erp') {                                                                  // who has to release it, up to which amount
      var up = [ctx.circle.mgr].concat(ctx.circle.peers || []).filter(Boolean).slice(0, 2), lim = [5000, 25000, 100000];
      return box('Release', '<table class="so-t"><tbody>' + [ctx.person].concat(up).map(function (p, i) { return '<tr><td><b>' + esc(p.name) + '</b><br>up to ' + euro(lim[i]) + '</td><td class="r">' + (i ? 'Waiting' : 'In work') + '</td></tr>'; }).join('') + '</tbody></table>');
    }
    if (sub === 'ticket') return box('First reply due in', '<div class="so-sla"><b class="num">' + R.int(0, 3) + ':' + pad(R.int(4, 58)) + '</b><i><u style="width:' + R.int(35, 85) + '%"></u></i></div>');
    return h;
  }
  /* the head of a record: whose it is, what it is worth, when it is due, and the fields of the trade */
  function headOf(r, T) {
    var F = fieldsOf(ctx, r.item, T), seen = {}, out = [], n = numOf(r.amount), money = r.money && r.amount && !F.some(function (f) { return f[0] === r.money || /^€/.test(f[1]) && (f[0] === 'Amount' || Math.abs(numOf(f[1]) - n) < 1); });
    function add(l, v, w) { var k = l.toLowerCase(); if (!v || seen[k]) return; seen[k] = 1; out.push({ label: l, value: v, warn: w }); }
    r.fields.forEach(function (f) { if (f.label === 'Due' && !ownCo()) add('Due', f.value, f.warn); });
    if (r.cp && r.cp.value) add(r.cp.label, r.cp.value);
    if (money) add(r.money, r.amount);
    F.forEach(function (f) { add(f[0], f[1]); });
    if (out.length < 8) add('Owner', ctx.person.name);
    return out.slice(0, 9);
  }
  function tradeTable(r, T) {
    var t = tableOf(ctx, r.item, T); if (!t || !t.rows.length) return '';
    var nums = t.head.map(function (x, i) { return i > 0 && t.rows.every(function (l) { return !l[i] || isNum(l[i]); }) && t.rows.some(function (l) { return l[i]; }); });
    return '<section class="so-tt"><h3 class="so-h"><span>' + esc(t.t) + '</span><span class="num">' + t.rows.length + '</span></h3><table class="so-t num"><thead><tr>' + t.head.map(function (x, i) { return '<th' + (nums[i] ? ' class="r"' : '') + '>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + t.rows.map(function (l) { return '<tr>' + l.map(function (x, i) { return '<td' + (nums[i] ? ' class="r"' : /^(?:High|Out|Overdue|Missing|Late|Weak)$/.test(x) ? ' class="bad"' : '') + '>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>';
  }
  var TODO = { own: 'Steps' }; ('claim=Activities|policy=Underwriting steps|bill=Open activities|account=Service steps|loan=Credit file checklist|alert=Review steps|kyc=Checks|payment=Repair steps|trade=Deal steps|reg=Return checklist|ed=Care tasks|inpt=Care tasks|or=Case checklist|lab=Specimen steps|rx=Verification steps|img=Reading steps|hbill=Account activities|chart=Request steps|dev=Subtasks|support=Tasks on this ticket|deal=Open activities|hr=Checklist|ap=Posting steps|matter=Matter tasks|intake=Intake checklist|docket=Docket steps|review=Review steps|lbill=Billing steps|project=Project tasks|prod=Process steps|po=Purchasing steps|so=Order steps|qn=Tasks and actions|maint=Job steps|part=Change tasks|order=Order tasks|sku=Listing steps|till=Cash-up steps|load=Load tasks|wms=Tasks|freight=Shipment tasks|customs=Declaration checklist|rental=Agreement steps|damage=File tasks|fleet=Car tasks|shop=Job card|it=Tasks|risk=Assessment steps|camp=Launch checklist|appr=Approval steps|contract=Contract tasks|research=Research steps|bed=Steps|contact=Contact steps|rate=Rate steps|move=Plan steps|roster=Schedule steps|exp=Report steps|compl=Answer steps|fine=Notice steps').split('|').forEach(function (x) { x = x.split('='); TODO[x[0]] = x[1]; });
  function recordHtml(a, r) {
    var h = '';
    h += '<header class="lp-rhead"><div class="lp-rhead__top"><span class="lp-kind">' + esc(r.kind) + '</span><span class="lp-ref num">' + esc(r.ref) + '</span><span class="lp-status"></span></div>';
    h += '<h2 class="lp-title">' + esc(r.title) + '</h2>' + (r.what ? '<p class="lp-what">' + esc(r.what) + '</p>' : '') + '</header>';
    if (a.sub === 'ticket') h += '<div class="so-msg">' + av(r.party.value) + '<p><b>' + esc(r.party.value) + '</b> <span>' + esc(r.party.label) + ', ' + esc(fmtAge(r.item.age || 60)) + ' ago</span><br>' + esc(say('Hello, this is about {ref}. ', { ref: r.ref })) + ['It worked yesterday and stopped this morning.', 'It has been like this since Monday.', 'I have a deadline at 16:00 and cannot go on without it.', 'The colleague next to me has the same problem.'][OS.hash(r.ref + 'msg') % 4] + ' Can you tell me when it will be done?</p></div>';
    var T = trOf(a, r);
    h += '<dl class="lp-fields">' + headOf(r, T).map(function (f) { return '<div class="lp-f' + (f.warn ? ' is-warn' : '') + '" title="' + esc(f.label + ': ' + f.value) + '"><dt>' + esc(f.label) + '</dt><dd class="num">' + esc(f.value) + '</dd></div>'; }).join('') + '</dl>';
    return h + tradeTable(r, T) + '<section class="lp-ws"><h3 class="so-h"><span>' + esc(TODO[T] || 'Activities') + '</span><span class="lp-ws__n num"></span></h3>' + rowsHtml(r) + '</section>';
  }
  function notesHtml() {
    var p = ctx.person, day = (p.day || []).filter(Boolean), h = '';
    h += '<header class="lp-rhead"><div class="lp-rhead__top"><span class="lp-kind">Notes</span><span class="lp-ref num">' + esc(fmtDate(new Date(ctx.now))) + '</span></div>';
    h += '<h2 class="lp-title">' + (day.length ? 'My day' : 'On my plate') + '</h2>' + (p.about ? '<p class="lp-what">' + esc(p.about) + '</p>' : ctx.dept && ctx.dept.purpose ? '<p class="lp-what">' + esc(ctx.dept.name + ': ' + low(ctx.dept.purpose)) + '</p>' : '') + '</header>';
    var lines = day.length ? day : ctx.queue.slice(0, 5).map(function (it) { return it.title; });
    h += '<ol class="lp-day">' + lines.map(function (s, i) { return '<li><span class="lp-day__n num">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>';
    if (p.pain) h += '<section class="lp-note"><h3 class="so-h"><span>What slows me down</span></h3><p>' + esc(p.pain) + '</p></section>';
    if (ctx.dept && ctx.dept.meetings && ctx.dept.meetings.length) h += '<section class="lp-note"><h3 class="so-h"><span>Meetings this week</span></h3><p>' + esc(ctx.dept.meetings.join(', ')) + '</p></section>';
    return h;
  }
  APPS.sor = {
    html: function (a) {
      var r = recIn(a), T = TR[trOf(a, r)] || {}, nav = (a.sub === 'wms' && opsOf() ? opsOf().nav : T.n ? T.n.split('~') : NAV[a.sub] || NAV['case']).slice(), rail = RAIL[a.sub] && (T.r ? T.r.split('~') : RAIL[a.sub]);
      if (/^(?:linear|jira)/i.test(a.name)) { nav = ['Inbox', 'My tickets', 'Projects', 'Views']; nav.on = 1; }
      if (a.name === 'Approvals') nav = ['Home', 'To approve', 'Approved', 'Sent back', 'Rules']; nav.on = 1; if (a.sub === 'case' && r && !T.n) nav[1] = cap(many(r.kind)); if (a.sub === 'ticket' || a.sub === 'wms' || a.sub === 'bank') nav.on = 0;
      return appTop(a, nav, 'Search ' + (a.name === 'Approvals' ? 'approvals' : r ? many(r.kind) : 'records')) + bannerHtml(a, r) + '<div class="so-body' + (rail ? ' has-rail' : '') + '">' +
        (rail ? '<div class="so-rail" aria-hidden="true">' + rail.map(function (x, i) { return '<span' + (i === 0 ? ' class="is-on"' : '') + '>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
        '<section class="so-queue" aria-label="' + esc(QHEAD[a.sub] || 'My queue') + '">' + queueHtml(a) + '</section>' +
        '<section class="so-rec scroll" aria-label="Selected work item">' + (r ? recordHtml(a, r) : notesHtml()) + '</section>' +
        '<section class="so-side scroll" aria-label="Papers and history">' + tradeHtml(a, r) + (r ? docsHtml(r, a.still) + '<section class="so-act"><h3 class="so-h"><span>History</span></h3><ol class="lp-log"></ol></section>' : '') + '</section></div>';
    },
    mount: function (a, d) {
      d.qi = qa('.lp-qi', d.el); d.rec = q('.so-rec', d.el); d.qbox = q('.so-q', d.el);
      var sel = a.still ? ctx.queue.indexOf(a.other.item) : st.item;
      d.qi.forEach(function (b, i) { var on = i === sel; b.classList.toggle('is-sel', on); if (on) b.setAttribute('aria-current', 'true'); });
      if (d.qi[sel]) { ensureVisible(d.qbox, d.qi[sel].parentNode, 4); snapTop(d.qbox); }
      if (!st.rec) return;
      if (a.still) {                                                                     // nothing of the lesson happens here: it stands as it was left
        var o = a.other; setTxt(q('.lp-status', d.el), o.item.status || 'Open'); setAttr(q('.lp-status', d.el), 'data-s', o.item.status === 'Overdue' ? 'warn' : ''); setTxt(q('.lp-ws__n', d.el), '0 of ' + o.rows.length);
        q('.lp-log', d.el).innerHTML = o.log0.slice().reverse().map(function (e) { return '<li><span class="lp-log__at num">' + esc(e.at) + '</span><span class="lp-log__who">' + esc(e.who) + '</span><span class="lp-log__t">' + esc(e.text) + '</span></li>'; }).join('');
      }
      d.rows = qa('.lp-row', d.el).map(function (li) { var v = q('.lp-val', li); return { li: li, val: v, full: v ? v.getAttribute('data-full') : '', its: qa('.lp-it', li) }; });
      d.docs = {}; qa('.lp-doc', d.el).forEach(function (b) { d.docs[b.getAttribute('data-d')] = { b: b, st: q('.lp-doc__st', b) }; });
      d.status = q('.lp-status', d.el); d.log = q('.lp-log', d.el); d.wsN = q('.lp-ws__n', d.el); d.fclock = q('.lp-f--clock dd', d.el); d.logKey = ''; d.rowKey = '';
    },
    paint: function (a, s) {
      var d = a.dom, r = st.rec, act = null, f = s.f;
      ctx.queue.forEach(function (it, i) {
        var node = d.qi[i]; if (!node) return;
        var tag = node._tag || (node._tag = q('.lp-qi__st', node)), sel = i === st.item && r && !a.still;
        setTxt(tag, sel ? f.status : it.status); setAttr(tag, 'data-s', sel ? f.sk : it.status === 'Overdue' ? 'warn' : it.status === 'Waiting' ? 'later' : '');
      });
      if (!r || a.still) return null;
      f.rows.forEach(function (x, k) {
        var n = d.rows[k], row = r.rows[k], done = x === 'done', on = x === 'active', p = on ? s.u : 0;
        setCls(n.li, 'is-done', done); setCls(n.li, 'is-active', on); setCls(n.li, 'is-ai', s.ai && x !== 'todo');
        var parts = row.items.length + (n.val ? 1 : 0), got = done ? parts : s.ai ? 0 : Math.floor(p * parts + 0.001);
        n.its.forEach(function (node, i) { setCls(node, 'is-done', done || i < got); setCls(node, 'is-cur', on && !s.ai && i === got); if (on && !s.ai && i === got) act = node; });
        if (n.val) { setTxt(n.val, typed(row.val || n.full, done ? 1 : on && !s.ai ? OS.clamp(p * 1.15, 0, 1) : 0)); setCls(n.val, 'is-typing', on && !s.ai); if (on && !s.ai && !row.items.length) act = n.val; }
        if (on && !act) act = n.li;
      });
      setTxt(d.wsN, f.nDone + ' of ' + r.rows.length + (s.ai && f.nDone ? ' by AI' : ''));
      setTxt(d.status, f.status); setAttr(d.status, 'data-s', f.sk);
      if (d.fclock) setTxt(d.fclock, f.clock);
      r.docs.forEach(function (x) { var n = d.docs[x.i]; if (!n) return; setTxt(n.st, f.docs[x.i][0]); setAttr(n.st, 'data-s', f.docs[x.i][1]); setCls(n.b, 'is-on', f.docs[x.i][2]); });
      if (f.logKey !== d.logKey) {
        d.logKey = f.logKey;
        d.log.innerHTML = f.log().map(function (e) { return '<li' + (e.by ? ' data-by="' + e.by + '"' : '') + '><span class="lp-log__at num">' + esc(e.at) + '</span><span class="lp-log__who">' + esc(e.who) + '</span><span class="lp-log__t">' + esc(e.text) + '</span></li>'; }).join('');
      }
      var key = f.active + '|' + s.act + st.mode;
      if (d.rowKey !== key) { d.rowKey = key; if (f.active >= 0) ensureVisible(d.rec, d.rows[f.active].li, 14, 30); else if (!s.i && !s.done) d.rec.scrollTop = 0; }
      return s.here ? act || (f.active >= 0 ? d.rows[f.active].li : null) : null;
    }
  };

  /* ---------- a work list or report of a system: one table, filters that work ---------- */
  APPS.list = {
    rows: function (a) {
      if (a.rows) return a.rows;
      var R = OS.rng(OS.hash(ctx.person.seed + '|list|' + a.name)), out = ctx.queue.map(function (it, i) { return { k: i, ref: it.ref, title: it.title, it: it, st: it.status, age: it.age }; });
      var pool = []; ctx.wfs.forEach(function (e) { (e.wf.flows || []).forEach(function (f) { pool.push([f.doc, e.wf.id]); }); });
      for (var i = 0; i < 12 && !ownCo(); i++) { var v = genVals(OS.hash(a.name + ctx.person.seed + i)), p = pool.length ? pool[R.int(0, pool.length - 1)] : ['Request', null], e = entryOf(ctx, p[1]); out.push({ k: -1, ref: refFor(ctx, { title: '', vals: v }, e), title: p[0], it: { seed: OS.hash(a.name + ctx.person.seed + 'f' + i), vals: v, title: '' }, st: R.pick(['New', 'In progress', 'Waiting', 'Due today', 'Overdue']), age: Math.round(R.range(20, 9000)) }); }
      return (a.rows = R.shuffle(out).slice(0, 18));
    },
    html: function (a) {
      var v = a.v, f = v.f || 'All', all = this.rows(a), rows = all.filter(function (r) { return f === 'All' || (f === 'Mine' ? r.k >= 0 : f === 'Late' ? r.st === 'Overdue' || r.st === 'Due today' : r.st === 'Waiting'); });
      var T = trOf(a), cols = (TR[T].l || '').split('~').filter(Boolean), val = function (r) { var F = fieldsOf(ctx, r.it, T); return cols.map(function (c) { var x = F.filter(function (f) { return f[0] === c; })[0]; return x ? x[1] : ''; }); }, right = cols.map(function (c, k) { return all.every(function (r) { return isNum(val(r)[k]); }); });
      return appTop(a, null, 'Filter this list') + '<div class="li-bar"><b>' + esc(nm(a)) + '</b><span class="num">' + rows.length + ' of ' + all.length + '</span><span class="li-f" role="group" aria-label="Filter">' + ['All', 'Mine', 'Late', 'Waiting'].map(function (x) { return btn('f', x, 'li-fb' + (x === f ? ' is-on' : ''), x, ' aria-pressed="' + (x === f) + '"'); }).join('') + '</span></div>' +
        '<div class="li-t scroll"><table><thead><tr><th>Number</th><th>What</th>' + cols.map(function (c, k) { return '<th class="c' + (k ? 3 : 2) + (right[k] ? ' r' : '') + '">' + esc(c) + '</th>'; }).join('') + '<th>State</th><th class="r">Age</th></tr></thead><tbody>' + rows.map(function (r, i) {
          return '<tr' + (v.sel === i ? ' class="is-sel"' : '') + '><td class="num">' + (r.k >= 0 ? btn('open', r.k, 'li-a', esc(r.ref)) : esc(r.ref)) + '</td><td>' + esc(r.title) + '</td>' + val(r).map(function (x, k) { return '<td class="num c' + (k ? 3 : 2) + (right[k] ? ' r' : '') + '">' + esc(x) + '</td>'; }).join('') + '<td>' + chip(r.st) + '</td><td class="r num">' + esc(fmtAge(r.age)) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    },
    paint: function (a, s) {
      var tr = a.dom.tr || (a.dom.tr = qa('tbody tr', a.dom.el)), at = s.here && s.act === 'look' ? Math.min(tr.length - 1, Math.floor(s.u * Math.min(7, tr.length))) : -1;
      tr.forEach(function (n, i) { setCls(n, 'is-read', i === at); setCls(n, 'is-ai', s.here && s.ai && s.hit); });
      if (at >= 0) ensureVisible(q('.li-t', a.dom.el), tr[at], 30, 10);
      return at >= 0 ? tr[at] : null;
    },
    click: function (a, act, k) { if (act === 'f') { a.v.f = k; redraw(a, '[data-act="f"][data-k="' + k + '"]'); } else if (act === 'open') pickItem(+k, true); }
  };

  /* ---------- mail ---------- */
  function draftFor(r, row) {                                // what this person writes when a step says "send"
    var d = row && row.doc >= 0 ? r.docs[row.doc] : r.pi >= 0 ? r.docs[r.pi] : null, f = d ? r.wf.flows[d.i] : null, to = r.party.value, role = r.party.label;
    if (f) { var other = f.from === ctx.person.roleId ? f.to : f.to === ctx.person.roleId ? f.from : f.to, k = contactOf(ctx, other, r.item, r.wf.id, f.doc); to = k.name || w0(other); role = k.role; }
    var doc = d ? d.doc : r.kind, v = { ref: r.ref, doc: low(doc), are: plural(doc) ? 'are' : 'is', step: low(row ? row.text : r.wf.name) };
    return { to: to, role: role, subj: cap(doc) + ', ' + r.ref, doc: d && !d.thing ? doc : '', body: ['Hello ' + firstOf(to) + ',', say(d && !d.thing ? 'The {doc} for {ref} {are} attached.' : 'This is about {ref}.', v) + (d && d.what ? ' ' + d.what : ''), 'Please write back if anything is missing.', 'Kind regards,\n' + ctx.person.name] };
  }
  function w0(ref) { return ctx.world.entity(ref).title; }
  APPS.mail = {
    box: function (a) { var m = ctx.mails(); return a.v.box === 'sent' ? m.sent : m.inbox; },
    html: function (a) {
      var m = ctx.mails(), box = a.v.box || 'inbox', list = this.box(a), sel = a.v.sel || (list[0] && list[0].id), cur = list.filter(function (x) { return x.id === sel; })[0] || list[0], g = /gmail|google/i.test(a.name), late = ctx.queue.length;
      var dn = ctx.dept ? ctx.dept.name : 'Team';
      return '<div class="ml' + (g ? ' ml--g' : '') + '"><nav class="ml-side" aria-label="Folders"><span class="ml-new" aria-hidden="true">' + gl('pen', 13) + 'New mail</span>' +
        btn('box', 'inbox', 'ml-f' + (box === 'inbox' ? ' is-on' : ''), gl('mail', 13) + '<span>Inbox</span><b class="num">' + (m.unread || '') + '</b>') + btn('box', 'sent', 'ml-f' + (box === 'sent' ? ' is-on' : ''), icon('send', 13) + '<span>Sent</span><b class="num"></b>') +
        '<span class="ml-f" aria-hidden="true">' + gl('file', 13) + '<span>Drafts</span><b class="num">' + (ownCo() ? '' : 1) + '</b></span><span class="ml-f" aria-hidden="true">' + gl('folder', 13) + '<span>Archive</span></span><em aria-hidden="true">Shared</em><span class="ml-f" aria-hidden="true">' + gl('folder', 13) + '<span>' + esc(dn) + '</span><b class="num">' + (ownCo() ? '' : late + 6) + '</b></span></nav>' +
        '<ul class="ml-list scroll" aria-label="Messages">' + list.map(function (x) {
          return '<li>' + btn('msg', x.id, 'ml-i' + (x === cur ? ' is-sel' : '') + (x.unread ? ' is-new' : ''), '<span class="ml-i__f">' + esc(box === 'sent' ? 'To: ' + x.who.name : x.who.name) + '</span><span class="ml-i__t num">' + esc(when(x.at, ctx.now)) + '</span><span class="ml-i__s">' + (x.flag ? icon('flag', 11) : '') + esc(x.subj) + '</span><span class="ml-i__p">' + (x.att.length ? gl('clip', 11) : '') + esc(x.body.slice(1).join(' ')) + '</span>') + '</li>';
        }).join('') + '</ul><article class="ml-read scroll">' + (cur ? this.read(cur, box) : '<p class="ml-none">Nothing here yet.</p>') + '</article>' +
        '<div class="ml-comp" hidden><header><b>New message</b><span class="ml-comp__st"></span></header><div class="ml-line"><span>To</span><b class="ml-to"></b></div><div class="ml-line"><span>Subject</span><b class="ml-sub"></b></div><div class="ml-text"></div><footer><span class="ml-send">' + icon('send', 12) + 'Send</span><span class="ml-att"></span></footer></div></div>';
    },
    read: function (m, box) {
      return '<h2>' + esc(m.subj) + '</h2><header>' + av(m.who.name) + '<p><b>' + esc(m.who.name) + '</b> <span>' + esc(m.who.role) + '</span><br><span>' + (box === 'sent' ? 'From ' : 'To ') + esc(ctx.person.name) + ', ' + esc(when(m.at, ctx.now)) + '</span></p></header>' +
        m.body.map(function (b) { return '<p class="ml-p">' + esc(b).replace(/\n/g, '<br>') + '</p>'; }).join('') +
        m.att.map(function (x) { return btn('att', x.wfId + '|' + x.d, 'ml-a', gl('file', 18) + '<span><b>' + esc(x.doc) + '.pdf</b><span>' + (x.pages === 1 ? '1 page. ' : x.pages + ' pages. ') + esc(x.what) + '</span></span>'); }).join('');
    },
    mount: function (a, d) { d.comp = q('.ml-comp', d.el); d.to = q('.ml-to', d.el); d.sub = q('.ml-sub', d.el); d.text = q('.ml-text', d.el); d.send = q('.ml-send', d.el); d.att = q('.ml-att', d.el); d.cst = q('.ml-comp__st', d.el); d.ps = qa('.ml-p', d.el); },
    paint: function (a, s) {
      var d = a.dom, wr = s.here && (s.act === 'send' || s.act === 'draft'), rd = s.here && s.act === 'read', at = -1;
      setHid(d.comp, !wr);
      if (rd) at = Math.min(d.ps.length - 1, Math.floor(s.u * d.ps.length));
      d.ps.forEach(function (p, i) { setCls(p, 'is-read', i === at); });
      if (!wr) return rd ? d.ps[at] : null;
      var m = draftFor(st.rec, s.row), u = s.ai ? 1 : s.u, body = m.body.join('\n\n');
      setTxt(d.to, typed(m.to + ', ' + m.role, u * 8)); setTxt(d.sub, typed(m.subj, u * 5 - 0.6)); setTxt(d.text, typed(body, (u - 0.3) / 0.62));
      setTxt(d.att, m.doc && u > 0.9 ? m.doc + '.pdf' : ''); setCls(d.att, 'is-on', !!m.doc && u > 0.9); setCls(d.comp, 'is-sent', !s.ai && s.t >= 0.88); setTxt(d.cst, !s.ai && s.t >= 0.88 ? 'Sent' : s.ai ? 'Drafted by AI' : '');
      return u > 0.96 ? d.send : u < 0.125 ? d.to : u < 0.32 ? d.sub : d.text;
    },
    click: function (a, act, k) {
      if (act === 'box') { a.v.box = k; a.v.sel = null; redraw(a, '[data-act="box"][data-k="' + k + '"]'); }
      else if (act === 'msg') { a.v.sel = k; var m = this.box(a).filter(function (x) { return x.id === k; })[0], b = ctx.mails(); if (m && m.unread) { m.unread = false; b.unread = Math.max(0, b.unread - 1); badges(); } redraw(a, '[data-act="msg"][data-k="' + k + '"]', '.ml-list'); }
      else if (act === 'att') { var x = k.split('|'); openPaper(x[0], +x[1]); }
    }
  };

  /* ---------- chat ---------- */
  APPS.chat = {
    html: function (a) {
      var all = ctx.chats(), sel = a.v.sel || (all[0] && all[0].id), cur = all.filter(function (t) { return t.id === sel; })[0] || all[0];
      function item(t) { return '<li>' + btn('to', t.id, 'ct-i' + (t === cur ? ' is-on' : '') + (t.unread ? ' is-new' : ''), (t.dm ? av(t.name, 'av--s') + '<i class="ct-dot' + (t.on ? ' is-on' : '') + '"></i>' : '<i class="ct-h" data-n="' + esc(t.name.slice(0, 2)) + '" aria-hidden="true">#</i>') + '<span>' + esc(t.name) + '</span>' + (t.unread ? '<b class="num">' + t.unread + '</b>' : '')) + '</li>'; }
      return '<div class="ct"><nav class="ct-side scroll" aria-label="Conversations"><b class="ct-co">' + esc(ctx.company) + '</b><em>Channels</em><ul>' + all.filter(function (t) { return !t.dm; }).map(item).join('') + '</ul><em>Direct messages</em><ul>' + all.filter(function (t) { return t.dm; }).map(item).join('') + '</ul></nav>' +
        '<section class="ct-main">' + (cur ? '<header><b>' + (cur.dm ? '' : '# ') + esc(cur.name) + '</b><span>' + esc(cur.sub) + '</span></header><ol class="ct-log scroll">' + cur.msgs.map(function (m, i) { var day = when(m.at, ctx.now), d0 = i ? when(cur.msgs[i - 1].at, ctx.now) : ''; day = /:/.test(day) ? 'Today' : day; d0 = /:/.test(d0) ? 'Today' : d0; return (day !== d0 ? '<li class="ct-day"><span>' + day + '</span></li>' : '') + '<li class="' + (m.me ? 'is-me' : '') + '">' + av(m.who.name) + '<div><p><b>' + esc(m.who.name) + '</b><span class="num">' + hhmm(new Date(m.at)) + '</span></p><p class="ct-t">' + esc(m.text) + '</p></div></li>'; }).join('') + '<li class="is-me ct-mine" hidden>' + av(ctx.person.name) + '<div><p><b>' + esc(ctx.person.name) + '</b><span class="num">now</span></p><p class="ct-t"></p></div></li></ol><div class="ct-in"><span class="ct-in__t"></span><span class="ct-in__p">Write to ' + esc(cur.name) + '</span>' + icon('send', 14) + '</div>' : '') + '</section></div>';
    },
    mount: function (a, d) { d.inT = q('.ct-in__t', d.el); d.inP = q('.ct-in__p', d.el); d.box = q('.ct-in', d.el); d.log = q('.ct-log', d.el); d.mine = q('.ct-mine', d.el); d.mineT = d.mine ? q('.ct-t', d.mine) : null; if (d.log) d.log.scrollTop = d.log.scrollHeight; },
    paint: function (a, s) {
      var d = a.dom, on = s.here && s.act === 'talk'; if (!d.log) return null;
      var txt = on ? 'About ' + st.rec.ref + ': ' + low(s.row ? s.row.text : st.rec.title) + '. Do you have five minutes?' : '', sent = on && s.t >= 0.88;
      setTxt(d.inT, on && !sent ? typed(txt, s.u * 1.1) : ''); setHid(d.inP, on && !sent); setCls(d.box, 'is-typing', on && !sent);
      if (d.mine.hidden === sent) { d.mine.hidden = !sent; if (sent) { setTxt(d.mineT, txt); d.log.scrollTop = d.log.scrollHeight; } }
      return on ? (sent ? d.mine : d.box) : null;
    },
    click: function (a, act, k) { if (act !== 'to') return; a.v.sel = k; ctx.chats().forEach(function (t) { if (t.id === k) t.unread = 0; }); badges(); redraw(a, '[data-act="to"][data-k="' + k + '"]', '.ct-side'); }
  };

  /* ---------- calendar ---------- */
  /* ---------- schedules that are not somebody's own calendar: a rota of people, docks or theaters by the hour, a month of campaigns ---------- */
  var LANES = [[/dock|delivery|appointment|inbound/i, 'Dock', 8, 6], [/bay plan|workshop|lift/i, 'Lift', 6, 7], [/optime|theater/i, 'Theater', 6, 7], [/production/i, 'Line', 4, 6], [/room/i, 'Room', 7, 8], [/change/i, 'Window', 5, 8], [/./, 'Place', 6, 7]];
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function calBar(a, t, extra) { return '<header class="cl-bar"><b title="' + esc(nm(a)) + '">' + esc(brief(nm(a), 30)) + '</b><span class="cl-sub">' + esc(t) + '</span>' + (extra || '') + '</header>'; }
  var CAL = {
    rota: function (a) {
      var w = ctx.world, p = ctx.person, seen = {}, l = [], now = new Date(ctx.now), wd = (now.getDay() + 6) % 7, m0 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd), call = /call|pagerduty/i.test(a.name), abs = /absence/i.test(a.name), cnt = [0, 0, 0, 0, 0, 0, 0], sel = a.v.row != null ? +a.v.row : 0;
      var K = call ? [['Primary', 'P'], ['Backup', 'B'], ['', '']] : abs ? [['Holiday', 'Holiday'], ['Sick', 'Sick'], ['Training', 'Training'], ['', '']] : [['Early', '06-14'], ['Day', '08-17'], ['Late', '14-22'], ['Night', '22-06'], ['Off', 'Off']];
      function add(x) { if (x && !x.outside && !seen[x.id] && l.length < 13) { seen[x.id] = 1; l.push(x); } }
      ctx.circle.reports.forEach(add); if (!l.length) { add(p); ctx.circle.peers.forEach(add); } w.people.some(function (x) { if (x.deptId === p.deptId && x.levelIdx >= 3) add(x); return l.length >= 13; });
      var rows = l.map(function (x, i) {
        var h = OS.hash(x.seed + a.name), sh = h % 7 < 3 ? 0 : h % 7 < 5 ? 1 : h % 7 < 6 ? 2 : 3, off = h % 6, c = DOW.map(function (d, j) { var k; if (call) return j === i % 7 || j === (i + 1) % 7 ? 0 : j === (i + 3) % 7 ? 1 : 2; if (abs) return (h >>> (j + 3)) % 9 === 0 ? h % 3 : 3; k = j === off || j === (off + 1) % 7 ? 4 : sh; if (k < 4) cnt[j]++; return k; });
        return { x: x, c: c };
      });
      var cur = rows[Math.min(sel, rows.length - 1)] || { x: p, c: [] }, hrs = cur.c.filter(function (k) { return k < 4; }).length * 8;
      return '<div class="cl cl--rota">' + calBar(a, 'Week of ' + fmtDate(m0), '<span class="ro-key">' + K.filter(function (k) { return k[0]; }).map(function (k, i) { return '<span><i data-k="' + (abs || call ? i : i) + '"></i>' + k[0] + '</span>'; }).join('') + '</span>') + '<div class="ro cl-grid scroll' + (call ? ' ro--call' : abs ? ' ro--abs' : '') + '"><table><thead><tr><th>Name</th>' + DOW.map(function (d, j) { return '<th class="' + (j === wd ? 'is-on' : '') + '">' + d + ' <b class="num">' + new Date(m0.getTime() + j * 864e5 + 36e5 * 3).getDate() + '</b></th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r, i) { return '<tr class="' + (i === sel ? 'is-sel' : '') + '"><th>' + btn('row', i, 'ro-n', av(r.x.name, 'av--s') + '<span><b>' + esc(r.x.name) + '</b><span>' + esc(brief(r.x.title, 24)) + '</span></span>') + '</th>' + r.c.map(function (k, j) { return '<td class="' + (j === wd ? 'is-on' : '') + '">' + (K[k][1] ? '<i class="num" data-k="' + k + '">' + K[k][1] + '</i>' : '') + (i === 0 && j === (wd + 1) % 7 ? '<i class="cl-new num" hidden><b></b></i>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>' + (call || abs ? '' : '<tfoot><tr><th>People on shift</th>' + cnt.map(function (n) { return '<td class="num' + (n < rows.length * 0.55 ? ' low' : '') + '">' + n + '</td>'; }).join('') + '</tr></tfoot>') + '</table></div>' +
        '<div class="bd-d"><b>' + esc(cur.x.name) + '</b><span>' + esc(cur.x.title) + '</span>' + (call || abs ? '' : '<span class="num">' + hrs + ' hours this week</span>') + '</div></div>';
    },
    lanes: function (a) {
      var L = LANES.filter(function (x) { return x[0].test(a.name); })[0], now = new Date(ctx.now), H = OS.clamp(now.getHours() + now.getMinutes() / 60, L[3] + 0.6, L[3] + 12.4), T0 = L[3], W = 13, sd = OS.hash((ctx.person.deptId || '') + a.name), R = OS.rng(sd), E = [], q0 = 0, i, sel = a.v.sel, free = null;
      function pc(h) { return ((h - T0) / W * 100).toFixed(2); }
      for (i = 0; i < L[2]; i++) for (var t = T0 + R.int(0, 2) * 0.5; t < T0 + W - 1; ) {
        var len = R.pick([1, 1.5, 2, 2.5]), gap = R.pick([0, 0, 0.5, 1]); if (t + len > T0 + W) len = T0 + W - t;
        var it = R.chance(0.42) && q0 < ctx.queue.length ? ctx.queue[q0++] : null, v = it ? it.vals : genVals(OS.hash(sd + 'l' + E.length));
        E.push({ i: i, a: t, b: t + len, ref: it ? it.ref : '', who: L[1] === 'Theater' || L[1] === 'Room' ? v.name : L[1] === 'Line' ? R.pick(GOODS.manufacturer.slice(0, 3)) : v.co, s: t + len < H ? 'done' : t < H ? (R.chance(0.2) ? 'late' : 'run') : 'plan', t: it ? it.title : '' });
        if (!free && t > H && gap >= 0.5 && len > 1) free = { i: i, a: t + len, b: t + len + gap };
        t += len + gap;
      }
      var cur = sel != null ? E[sel] : E.filter(function (e) { return e.s === 'run'; })[0] || E[0], hh = function (h) { return pad(Math.floor(h)) + ':' + pad(Math.round(h % 1 * 60)); }, SAY = { done: 'Done', late: 'Running late', run: 'Now', plan: 'Planned' };
      if (!free) free = { i: 1, a: T0 + W - 1, b: T0 + W };
      return '<div class="cl cl--lanes">' + calBar(a, 'Today, ' + fmtDate(now), '<span class="ro-key">' + ['run', 'plan', 'late', 'done'].map(function (k) { return '<span><i data-s="' + k + '"></i>' + SAY[k] + '</span>'; }).join('') + '</span>') + '<div class="la cl-grid scroll"><div class="la-h num"><span></span><div>' + [0, 2, 4, 6, 8, 10, 12].map(function (h) { return '<i style="left:' + (h / W * 100).toFixed(2) + '%">' + pad(T0 + h) + ':00</i>'; }).join('') + '</div></div>' +
        Array.apply(null, Array(L[2])).map(function (x, r) { return '<div class="la-r"><b>' + L[1] + ' <span class="num">' + (r + 1) + '</span></b><div>' + E.map(function (e, n) { return e.i !== r ? '' : btn('ev', n, 'la-e' + (e === cur ? ' is-sel' : ''), '<b>' + esc(e.b - e.a > 1.5 ? e.who : e.b - e.a > 1 ? brief(e.who, 14) : e.who.split(' ')[0].slice(0, 9)) + '</b><span class="num">' + esc(e.b - e.a < 2 ? hh(e.a) : e.ref || hh(e.a) + ' to ' + hh(e.b)) + '</span>', ' data-s="' + e.s + '" style="left:' + pc(e.a) + '%;width:' + ((e.b - e.a) / W * 100 - 0.3).toFixed(2) + '%"'); }).join('') + (free.i === r ? '<div class="la-e cl-new" hidden style="left:' + pc(free.a) + '%;width:' + ((free.b - free.a) / W * 100).toFixed(2) + '%"><b></b></div>' : '') + '<i class="la-now" style="left:' + pc(H) + '%"></i></div></div>'; }).join('') + '</div>' +
        '<div class="bd-d"><b>' + L[1] + ' ' + (cur.i + 1) + '</b><span class="num">' + hh(cur.a) + ' to ' + hh(cur.b) + '</span><span>' + esc(cur.who) + '</span><span>' + esc(cur.ref ? cur.ref + ': ' + cur.t : SAY[cur.s]) + '</span></div></div>';
    },
    month: function (a) {
      var now = new Date(ctx.now), y = now.getFullYear(), m = now.getMonth(), off = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), R = OS.rng(OS.hash(ctx.person.seed + a.name)), D0 = {}, docs = [], sel = a.v.sel, all = [], cells = '', i;
      ctx.wfs.slice(0, 5).forEach(function (e) { (e.wf.flows || []).forEach(function (f) { if (!thingDoc(f.doc) && docs.indexOf(f.doc) < 0) docs.push(f.doc); }); });
      ctx.queue.forEach(function (it) { all.push([it.title, it.ref]); }); docs.slice(0, 14).forEach(function (d) { all.push([d, '']); });
      all.forEach(function (x, k) { var d = 1 + (R.int(0, nd - 1)), g = 0; while (((off + d - 1) % 7 > 4 || (D0[d] && D0[d].length > 1)) && g++ < 40) d = d % nd + 1; (D0[d] = D0[d] || []).push([x, k]); });
      for (i = 0; i < Math.ceil((off + nd) / 7) * 7; i++) { var n = i - off + 1, ok = n > 0 && n <= nd; cells += '<div class="mo-d' + (ok ? '' : ' is-out') + (n === now.getDate() ? ' is-on' : '') + '">' + (ok ? '<b class="num">' + n + '</b>' + (D0[n] || []).map(function (x) { return btn('ev', x[1], 'mo-e' + (String(x[1]) === String(sel) ? ' is-sel' : ''), esc(brief(x[0][0], 40)), ' style="--e:' + (OS.hash(x[0][0]) % 8) * 45 + '"'); }).join('') + (n === Math.min(nd, now.getDate() + 1) || (now.getDate() === nd && n === nd) ? '<div class="mo-e cl-new" hidden><b></b></div>' : '') : '') + '</div>'; }
      var cur = sel != null ? all[+sel] : all[0];
      return '<div class="cl cl--month">' + calBar(a, MON[m] + ' ' + y) + '<div class="mo-h">' + DOW.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div><div class="mo cl-grid scroll">' + cells + '</div>' + (cur ? '<div class="bd-d">' + (cur[1] ? '<b class="num">' + esc(cur[1]) + '</b>' : '') + '<span>' + esc(cur[0]) + '</span><span>' + esc(ctx.person.name) + '</span></div>' : '') + '</div>';
    }
  };

  APPS.cal = {
    html: function (a) {
      if (a.sub) return CAL[a.sub](a);
      var E = ctx.events(), wk = a.v.week != null ? a.v.week : ctx.person.levelIdx <= 2, days = wk ? [0, 1, 2, 3, 4] : [E.today], sel = E.list.filter(function (e) { return e.id === a.v.sel; })[0], now = new Date(ctx.now), H = now.getHours() + now.getMinutes() / 60, T0 = 8, T1 = 18.5;
      function pct(h) { return ((h - T0) / (T1 - T0) * 100).toFixed(2); }
      var next = sel || E.list.filter(function (e) { return e.d === E.today && e.b > H && e.kind !== 'free'; }).sort(function (x, y) { return x.a - y.a; })[0] || E.list[0];
      var m0 = new Date(now.getFullYear(), now.getMonth(), 1), off = (m0.getDay() + 6) % 7, nd = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), cells = '';
      for (var i = 0; i < 42 && (i < off + nd || i % 7); i++) { var n = i - off + 1; cells += '<i' + (n === now.getDate() ? ' class="is-on"' : '') + '>' + (n > 0 && n <= nd ? n : '') + '</i>'; }
      function t(h) { return pad(Math.floor(h)) + ':' + pad(Math.round(h % 1 * 60)); }
      return '<div class="cl"><aside class="cl-side"><b class="cl-m">' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][now.getMonth()] + ' ' + now.getFullYear() + '</b><div class="cl-mini num" aria-hidden="true">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<em>' + x + '</em>'; }).join('') + cells + '</div>' +
        (next ? '<div class="cl-next"><em>' + (sel ? 'Selected' : 'Up next') + '</em><b>' + esc(next.title) + '</b><span class="num">' + WEEK[next.d + 1] + ', ' + t(next.a) + ' to ' + t(next.b) + '</span>' + (next.who ? '<span>' + esc(next.who) + '</span>' : '') + (next.note ? '<p>' + esc(next.note) + '</p>' : '') + '</div>' : '') + '</aside>' +
        '<section class="cl-main"><header class="cl-bar"><b>' + (wk ? 'This week' : 'Today') + '</b><span role="group" aria-label="View">' + btn('v', 'day', 'li-fb' + (wk ? '' : ' is-on'), 'Day', ' aria-pressed="' + !wk + '"') + btn('v', 'week', 'li-fb' + (wk ? ' is-on' : ''), 'Week', ' aria-pressed="' + !!wk + '"') + '</span></header>' +
        '<div class="cl-grid scroll" style="--n:' + days.length + '"><div class="cl-hd"><span></span>' + days.map(function (d) { var x = new Date(E.monday.getTime() + d * 864e5 + 36e5 * 3); return '<span class="' + (d === E.today ? 'is-on' : '') + '">' + WEEK[x.getDay()] + ' <b class="num">' + x.getDate() + '</b></span>'; }).join('') + '</div><div class="cl-body"><div class="cl-h num" aria-hidden="true">' + [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(function (h) { return '<i style="top:' + pct(h) + '%">' + pad(h) + ':00</i>'; }).join('') + '</div>' +
        days.map(function (d) { return '<div class="cl-d' + (d === E.today ? ' is-on' : '') + '">' + E.list.filter(function (e) { return e.d === d; }).map(function (e) { return btn('ev', e.id, 'cl-e cl-e--' + e.kind + (e.b - e.a < 1 ? ' cl-e--s' : e.b - e.a > 1 ? ' cl-e--l' : '') + (e === sel ? ' is-sel' : ''), '<b>' + esc(e.title) + '</b><span class="num">' + t(e.a) + (e.who ? ', ' + esc(e.who) : '') + '</span>', ' style="top:' + pct(e.a) + '%;height:' + ((e.b - e.a) / (T1 - T0) * 100).toFixed(2) + '%"'); }).join('') + (d === E.today ? '<div class="cl-e cl-e--new" hidden><b></b><span class="num"></span></div>' + (H > T0 && H < T1 ? '<i class="cl-now" style="top:' + pct(H) + '%"></i>' : '') : '') + '</div>'; }).join('') + '</div></div></section></div>';
    },
    fit: function (a) { var box = q('.cl-side', a.dom.el), n = box && q('.cl-next', box), p = n && q('p', n), low = n ? box.getBoundingClientRect().bottom - 3 : 0; if (!n) return; n.style.display = ''; if (p) { p.hidden = false; p.hidden = p.getBoundingClientRect().bottom > low; } if (n.getBoundingClientRect().bottom > low) n.style.display = 'none'; },   // a note is shown whole or not at all
    mount: function (a, d) { this.fit(a); d.nw = q(a.sub ? '.cl-new' : '.cl-e--new', d.el); d.nwB = d.nw ? q('b', d.nw) : null; d.grid = q('.cl-grid', d.el); },
    paint: function (a, s) {
      var d = a.dom, on = s.here && s.act === 'book'; if (!d.nw) return null;
      setHid(d.nw, !on); if (d.nwOn !== on) { d.nwOn = on; APPS.cal.fit(a); } if (!on) return null;
      if (!a.sub && !d.slot) { var E = ctx.events(), t = 9; [9, 10, 11.5, 14, 15, 15.5, 16.5, 17, 17.5].some(function (h) { t = h; return E.list.every(function (e) { return e.d !== E.today || e.b <= h || e.a >= h + 1; }); }); d.slot = t; d.nw.style.top = ((t - 8) / 10.5 * 100) + '%'; d.nw.style.height = (1 / 10.5 * 100) + '%'; }
      setTxt(d.nwB, typed(a.sub ? st.rec.ref : st.rec.ref + ': ' + (s.row ? s.row.text : st.rec.title), s.ai ? 1 : s.u * (a.sub ? 2 : 1))); if (d.seen !== s.i) { d.seen = s.i; ensureVisible(d.grid, d.nw, 30); }
      return d.nw;
    },
    click: function (a, act, k) { if (act === 'v') { a.v.week = k === 'week'; redraw(a, '[data-act="v"][data-k="' + k + '"]'); } else if (act === 'ev' || act === 'row') { a.v[act === 'row' ? 'row' : 'sel'] = k; redraw(a, '[data-act="' + act + '"][data-k="' + k + '"]', '.cl-grid'); } }
  };

  /* ---------- spreadsheet ---------- */
  function cellTxt(S, c, v) { var u = (S.cols[c] || {}).u; return typeof v !== 'number' ? v : u === 'pct' ? v.toFixed(1) + '%' : u === 'hours' ? v.toFixed(1) : u === 'cents' || u === 'ratio' ? v.toFixed(2) : v.toLocaleString('en-US'); }
  function markCls(v) { return v === 'Missing' ? 'is-no' : v === 'Open' || v === 'Check' ? 'is-wait' : v === 'OK' ? 'is-yes' : ''; }
  APPS.sheet = {
    model: function (a) {
      if (a.model && a.modelRec === st.rec) return a.model;
      a.modelRec = st.rec;
      if (st.rec && !a.nth) a.model = sheetOf(ctx, st.rec) || registerOf(ctx, a, st.rec);
      else { var e = ctx.wfs[Math.min(ctx.wfs.length - 1, 1)] || null, rec = e ? buildRecord(ctx, itemsOf(ctx, e.wf.id)[0] || spare(ctx, e.wf.id, 'sheet'), e) : null; a.model = rec ? sheetOf(ctx, rec) || registerOf(ctx, a, rec) : registerOf(ctx, a, null); }
      return a.model;
    },
    html: function (a) {
      var S = this.model(a), n = S.cols.length, g = /google/i.test(a.name), sumC = n - 2, L0 = 'ABCDEFGHIJKLMNOP'.split(''), pad2 = Math.max(0, 10 - n), i, h;
      var file = a.own ? nm(a) : S.name;
      h = '<div class="xl' + (g ? ' xl--g' : '') + '"><div class="xl-top"><i class="ap-logo" aria-hidden="true">' + gl('sheet', 12) + '</i><b>' + esc(brief(file, 44)) + '</b><span class="xl-saved">Saved</span><span class="ap-me" aria-hidden="true">' + av(ctx.person.name) + '</span></div><div class="xl-rib" aria-hidden="true">' + (g ? ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools'] : ['File', 'Home', 'Insert', 'Formulas', 'Data', 'Review', 'View']).map(function (x, j) { return '<span' + (j === 1 && !g ? ' class="is-on"' : '') + '>' + x + '</span>'; }).join('') + '</div>' +
        '<div class="xl-fx"><span class="xl-ref num"></span><i>fx</i><span class="xl-f num"></span></div><div class="xl-grid scroll" tabindex="0" role="group" aria-label="Spreadsheet, arrow keys move the selection"><table class="num"><colgroup><col style="width:34px">' + S.cols.map(function (c) { return '<col style="width:' + c.w + 'px">'; }).join('') + '<col span="' + (pad2 || 1) + '" style="width:72px"></colgroup><thead><tr><th></th>' + L0.slice(0, n + (pad2 || 1)).map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
      h += '<tr class="xl-hd"><th>1</th>' + S.cols.map(function (c, x) { return '<td data-c="' + x + '" data-r="-1"' + (c.k === 'n' || c.k === 'sum' || c.k === 'v' ? ' class="r"' : '') + '>' + esc(c.t) + '</td>'; }).join('') + '<td></td>'.repeat(pad2 || 1) + '</tr>';
      S.rows.forEach(function (r, y) { h += '<tr' + (y === S.at ? ' class="is-rec"' : '') + '><th>' + (y + 2) + '</th>' + r.map(function (v, x) { return '<td data-c="' + x + '" data-r="' + y + '"' + (typeof v === 'number' || S.cols[x].k === 'v' ? ' class="r' + (S.cols[x].k === 'sum' ? ' b' : '') + '"' : S.cols[x].k === 'c' ? ' class="c ' + markCls(v) + '"' : '') + '>' + esc(cellTxt(S, x, v)) + '</td>'; }).join('') + '<td></td>'.repeat(pad2 || 1) + '</tr>'; });
      if (S.items) h += '<tr class="xl-sum"><th>' + (S.rows.length + 2) + '</th>' + S.cols.map(function (c, x) { return '<td data-c="' + x + '" data-r="' + S.rows.length + '" class="' + (c.k === 'c' ? 'c' : 'r') + '">' + esc(x === 0 ? 'Total' : APPS.sheet.foot(S, x)) + '</td>'; }).join('') + '<td></td>'.repeat(pad2 || 1) + '</tr>';
      for (i = 0; i < 6; i++) h += '<tr><th>' + (S.rows.length + 3 + i) + '</th>' + '<td></td>'.repeat(n + (pad2 || 1)) + '</tr>';
      return h + '</tbody></table></div><div class="xl-foot"><span class="is-on">' + esc(S.name) + '</span><span aria-hidden="true">' + MONTHS[(new Date(ctx.now).getMonth() + 11) % 12] + '</span><span aria-hidden="true">Lists</span><span class="xl-stat num"></span></div></div>';
    },
    mount: function (a, d) {
      d.grid = q('.xl-grid', d.el); d.ref = q('.xl-ref', d.el); d.f = q('.xl-f', d.el); d.stat = q('.xl-stat', d.el); d.cells = {};
      qa('td[data-c]', d.el).forEach(function (t) { d.cells[t.getAttribute('data-c') + ',' + t.getAttribute('data-r')] = t; });
      var S = this.model(a); this.select(a, a.v.c != null ? a.v.c : S.cols.length - 2, a.v.r != null ? a.v.r : S.at, true);
    },
    /* the last line: a sum, for shares and scores the average, for marks how many are there */
    foot: function (S, c, how) {
      var C = S.cols[c], v = S.rows.map(function (r) { return r[c]; }), n = v.length, avg = C.u === 'pct' || C.u === 'score' || C.u === 'cents' || C.u === 'ratio', t;
      if (C.k === 'c') { if (/ of /.test(v[0]) || C.t === 'Result') return ''; t = v.filter(function (x) { return x === 'OK'; }).length; return how ? '=COUNTIF(' + A1(c, 0) + ':' + A1(c, n - 1) + ',"OK")' : String(t); }
      if (C.k !== 'n' && C.k !== 'sum') return ''; if (how) return '=' + (avg ? 'AVERAGE' : 'SUM') + '(' + A1(c, 0) + ':' + A1(c, n - 1) + ')';
      t = v.reduce(function (x, y) { return x + y; }, 0); return cellTxt(S, c, avg ? +(t / n).toFixed(C.u === 'cents' || C.u === 'ratio' ? 2 : 1) : C.u === 'hours' ? +t.toFixed(1) : t);
    },
    formula: function (S, c, r) {
      var k = S.cols[c].k;
      if (r === S.rows.length) return c === 0 ? 'Total' : this.foot(S, c, true);
      if (r < 0) return S.cols[c].t;
      if (c === S.cols.length - 2 && S.fx) return S.fx(r);
      if (k === 'sum' && S.items) { var o = '=', x0 = S.first; if (x0 > 3) o += A1(3, r); for (var i = 0; i < S.items; i++) { var s = S.cols[x0 + i].sign; if (s) o += (s < 0 ? '-' : o === '=' ? '' : '+') + A1(x0 + i, r); } return o; }
      return String(cellTxt(S, c, S.rows[r][c])).replace(/^(\d{1,3}(?:,\d{3})+)$/, function (x) { return x.replace(/,/g, ''); });
    },
    select: function (a, c, r, quiet) {
      var d = a.dom, S = this.model(a); c = OS.clamp(c, 0, S.cols.length - 1); r = OS.clamp(r, -1, S.rows.length - (S.items ? 0 : 1));
      if (d.cur) d.cur.classList.remove('is-cur');
      d.cur = d.cells[c + ',' + r]; if (!d.cur) return; d.cur.classList.add('is-cur');
      if (!quiet) { a.v.c = c; a.v.r = r; ensureVisible(d.grid, d.cur, 26); }
      setTxt(d.ref, A1(c, r)); setTxt(d.f, this.formula(S, c, r));
      var t = 0, k = S.cols[c].k; if (k === 'n' || k === 'sum') S.rows.forEach(function (x) { t += x[c]; }); setTxt(d.stat, k === 'n' || k === 'sum' ? 'Average ' + cellTxt(S, c, +(t / S.rows.length).toFixed(t / S.rows.length > 100 ? 0 : 1)) + (S.cols[c].u === 'pct' ? '' : '   Sum ' + (+t.toFixed(1)).toLocaleString('en-US')) : 'Count ' + S.rows.length);
    },
    paint: function (a, s) {
      var d = a.dom, S = this.model(a), on = s.here && s.act === 'calc', n = S.items + 1, x0 = S.first, cur = null, self = this;
      if (a.nth && on) on = false;
      for (var i = 0; i < n; i++) {
        var c = i === n - 1 ? S.cols.length - 2 : x0 + i, cell = d.cells[c + ',' + S.at]; if (!cell || !S.items) break;
        var full = cellTxt(S, c, S.rows[S.at][c]), p = on ? (s.ai ? (s.hit ? 1 : 0) : OS.clamp(s.u * n - i, 0, 1)) : 1;
        setTxt(cell, typed(String(full), p * 1.6)); setCls(cell, 'is-new', on && p > 0 && !s.ai); setCls(cell, 'is-ai', s.ai && s.f && (s.f.rows[S.calcRow] === 'done'));
        if (on && !s.ai && p < 1 && !cur) { cur = cell; if (d.at !== c + '|' + s.i) { d.at = c + '|' + s.i; self.select(a, c, S.at, true); ensureVisible(d.grid, cell, 26); } }
      }
      return on ? cur || d.cells[(S.cols.length - 2) + ',' + S.at] : null;
    },
    cell: function (a, t) { this.select(a, +t.getAttribute('data-c'), +t.getAttribute('data-r')); },
    key: function (a, k) { var m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k], S = this.model(a); if (!m || !a.dom.grid.contains(D.activeElement)) return false; this.select(a, (a.v.c != null ? a.v.c : S.cols.length - 2) + m[0], (a.v.r != null ? a.v.r : S.at) + m[1]); return true; }
  };
  /* ---------- document or PDF viewer: the paper this person is working on, as a page ---------- */
  function paperHtml(o) {
    var h = '<header class="pg-h"><b>' + esc(o.house) + '</b><span>' + esc(o.houseSub) + '</span></header><h2>' + esc(o.title) + '</h2>', L = function (s, c) { return '<p class="pg-l' + (c ? ' ' + c : '') + '">' + esc(s) + '</p>'; };
    if (o.type !== 'form') h += '<dl class="pg-m"><div><dt>Reference</dt><dd class="num">' + esc(o.ref) + '</dd></div><div><dt>Date</dt><dd>' + esc(o.date) + '</dd></div><div><dt>From</dt><dd>' + esc(nameRole(o.from)) + '</dd></div><div><dt>To</dt><dd>' + esc(o.to.name) + ', ' + esc(o.to.role) + '</dd></div></dl>';
    if (o.type === 'bill') h += L(o.what) + '<table class="pg-t num"><thead><tr><th>Description</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead><tbody>' + o.lines.map(function (l) { return '<tr class="pg-l"><td>' + esc(l[0]) + '</td><td class="r">' + l[1] + '</td><td class="r">' + euro(l[2]) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td colspan="2">Net</td><td class="r">' + euro(o.net) + '</td></tr><tr><td colspan="2">Tax, 23%</td><td class="r">' + euro(o.total - o.net) + '</td></tr><tr class="pg-l"><td colspan="2"><b>Total</b></td><td class="r"><b>' + euro(o.total) + '</b></td></tr></tfoot></table>';
    else if (o.type === 'table') h += L(o.what) + '<table class="pg-t num"><thead><tr>' + o.head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + o.lines.map(function (l) { return '<tr class="pg-l">' + l.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    else if (o.type === 'form') h += '<dl class="pg-f">' + o.fields.map(function (f) { return '<div class="pg-l"><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl><h3>Reason</h3>' + L(o.reason) + '<h3>Checked</h3><p class="pg-c pg-l">' + o.ticks.map(function (t) { return '<span><i></i>' + esc(t) + '</span>'; }).join('') + '</p><div class="pg-sign"><span>' + esc(o.from.name) + '</span><span>Signature of ' + esc(o.to.role) + '</span></div>';
    else if (o.type === 'letter' || o.type === 'contract') h += o.paras.map(function (p) { return L(p); }).join('') + '<div class="pg-sign"><span>' + esc(o.from.name) + '</span>' + (o.type === 'contract' ? '<span>' + esc(o.to.name) + '</span>' : '') + '</div>';
    else h += o.paras.map(function (p) { return L(p); }).join('') + '<h3>What was checked</h3><ul>' + o.checks.map(function (c) { return '<li class="pg-l"><b>' + esc(c[0]) + '</b>' + (c[1].length ? ': ' + esc(c[1].map(low).join(', ')) : '') + '</li>'; }).join('') + '</ul><h3>Result</h3>' + L(o.end);
    return h;
  }
  function docExt(o) { return o.type === 'bill' || o.from.out ? 'pdf' : o.type === 'table' ? 'pdf' : 'docx'; }
  APPS.doc = {
    at: function (a) { var r = st.rec; if (!r || !r.docs.length) return -1; return a.v.d != null && r.docs[a.v.d] ? a.v.d : a.v.rec === r.ref && a.v.auto != null ? a.v.auto : Math.max(0, r.pi); },
    title: function (a) { var i = st ? this.at(a) : -1; if (i < 0) return a.own ? nm(a) : 'My notes'; return a.own ? nm(a) : st.rec.docs[i].doc; },
    html: function (a) {
      var r = st.rec, i = this.at(a), head = function (t, ext) { return '<div class="dc-top"><i class="ap-logo" aria-hidden="true">' + gl('file', 12) + '</i><b>' + esc(t) + (ext ? '.' + ext : '') + '</b><span class="dc-tools" aria-hidden="true">' + (ext === 'pdf' ? ['Page 1 of ' + (r ? r.docs[i].pages : 1), '100%', 'Find', 'Comment'] : ['File', 'Home', 'Insert', 'Layout', 'Review']).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span><span class="ap-me" aria-hidden="true">' + av(ctx.person.name) + '</span></div>'; };
      if (i < 0) return '<div class="dc">' + head('My notes', 'docx') + '<div class="dc-body"><div class="dc-view scroll"><article class="pg">' + notesHtml() + '</article></div></div></div>';
      var o = paperOf(ctx, r, i);
      return '<div class="dc">' + head(o.title + ', ' + r.ref, docExt(o)) + '<div class="dc-body"><nav class="dc-side scroll" aria-label="Papers of this ' + esc(r.kind) + '"><em>In this file</em>' + r.docs.map(function (d) { return btn('doc', d.i, 'dc-i' + (d.i === i ? ' is-on' : ''), '<span class="dc-th" aria-hidden="true"><i></i><i></i><i></i></span><span>' + esc(d.doc) + '</span>'); }).join('') + '</nav>' +
        '<div class="dc-view scroll"><article class="pg pg--' + o.type + '">' + paperHtml(o) + '</article></div><aside class="dc-notes"><em>' + (ownCo() ? 'About this paper' : 'Comments') + '</em><div class="dc-c">' + av(o.to.name) + '<p><b>' + esc(o.to.name) + '</b>' + esc(ownCo() ? 'Gets this paper. The workflow is called  + r.wf.name + .' : ['Please add the date of the first contact.', 'Is this the final version?', 'I would put the result first.', 'Checked. Good to go from my side.'][OS.hash(o.ref + o.title) % 4]) + '</p></div><div class="dc-c dc-c--ai" hidden><i class="av">' + icon('sparkle', 12) + '</i><p><b>AI draft</b>Written from ' + Math.max(1, r.docs.length - 1) + ' papers in the file. A person still reads it.</p></div></aside></div></div>';
    },
    mount: function (a, d) { d.ls = qa('.pg-l', d.el); d.view = q('.dc-view', d.el); d.pg = q('.pg', d.el); d.ai = q('.dc-c--ai', d.el); d.full = d.ls.map(function (n) { return n.children.length ? null : n.textContent; }); },
    paint: function (a, s) {
      var d = a.dom, r = st.rec, w = s.here && (s.act === 'write' || s.act === 'draft' || s.act === 'review'), rd = s.here && s.act === 'read', want = null;
      if (!r) return null;
      if (s.here && !s.explore) want = s.row && s.row.doc >= 0 ? s.row.doc : Math.max(0, r.pi);
      if (want != null && r.docs[want] && want !== this.at(a)) { a.v.d = null; a.v.rec = r.ref; a.v.auto = want; redraw(a); d = a.dom; retitle(); }
      var n = d.ls.length, at = -1, prim = this.at(a) === r.pi, aiDone = s.ai && prim && (s.done || s.act === 'review' || (s.act === 'draft' && s.hit));
      if (rd) at = Math.min(n - 1, Math.floor(s.u * n)); else if (w && !s.ai) at = Math.min(n - 1, Math.floor(s.u * n));
      d.ls.forEach(function (x, i) {
        setCls(x, 'is-read', rd && i === at); setCls(x, 'is-off', w && !aiDone && (s.ai || i > at)); setCls(x, 'is-cur', w && !s.ai && i === at && s.u < 1); setCls(x, 'is-ai', aiDone);
        if (d.full[i] != null) setTxt(x, w && !s.ai && i === at ? typed(d.full[i], s.u * n - i) : d.full[i]);
      });
      setHid(d.ai, !aiDone);
      var key = s.i + '|' + at; if (at >= 0 && d.key !== key) { d.key = key; ensureVisible(d.view, d.ls[at], 40, 40); } else if (at < 0 && d.key) { d.key = ''; d.view.scrollTop = 0; }
      return at >= 0 ? d.ls[at] : s.here && s.act === 'review' ? d.ls[Math.min(1, n - 1)] : null;
    },
    click: function (a, act, k) { if (act === 'doc') { a.v.d = +k; redraw(a, '[data-act="doc"][data-k="' + k + '"]'); retitle(); } }
  };

  /* ---------- dashboards: what a leader or a control desk looks at all day ----------
     The name of the tool and the place decide the layout: 'board' (one figure against the plan and where it comes from), 'sales'
     (money by line against the plan), 'wall' (the wallboard of a shift), 'status' (systems up or down), 'limits' (how much of
     each limit is used), 'vital' (a patient monitor), 'team' (open work by person). */
  var METRIC = [
    [/combined ratio/i, 'Combined ratio', '%', 96.4, -1], [/loss ratio/i, 'Loss ratio', '%', 61.8, -1], [/solvency/i, 'Solvency ratio', '%', 187, 1], [/liquidity/i, 'Liquidity coverage', '%', 142, 1], [/covenant/i, 'Limits used', '%', 58, -1], [/risk appetite|limit monitor|credit bureau/i, 'Limits used', '%', 64, -1],
    [/staffing/i, 'Shifts covered', '%', 94.5, 1], [/overtime/i, 'Overtime this month', 'h', 412, -1], [/availability|uptime/i, 'Availability', '%', 98.7, 1], [/on-time/i, 'First case on time', '%', 81.3, 1], [/turnaround|throughput/i, 'Turnaround', 'min', 47, -1], [/length of stay/i, 'Length of stay', 'days', 4.6, -1],
    [/utili[sz]ation|occupancy/i, 'Utilization', '%', 78.2, 1], [/effectiveness/i, 'Equipment effectiveness', '%', 74.1, 1], [/accuracy/i, 'Forecast accuracy', '%', 83.5, 1], [/quality|scorecard|control chart|hydraulic/i, 'Right first time', '%', 96.8, 1],
    [/deposit/i, 'Deposits', 'M', 212, 1], [/premium/i, 'Written premium', 'k', 3840, 1], [/new business/i, 'New business', 'k', 1260, 1], [/order intake/i, 'Order intake', 'k', 2150, 1], [/drug|cloud cost|spend/i, 'Spending this month', 'k', 318, -1], [/demurrage/i, 'Demurrage and detention', 'k', 46, -1], [/profitability/i, 'Store margin', '%', 11.4, 1],
    [/marketing|hubspot|campaign|pacing|affiliate|web analytics|product analytics|looker/i, 'Visits this week', '', 48200, 1], [/used-car|market tracker|indicata/i, 'Average sale price', 'eur', 17450, 1], [/sales|shopify|store|sell-through|pipeline|forecast|revenue|rev-ai|renewal|business review|performance dashboard/i, 'Sales this week', 'k', 864, 1], [/out-of-service/i, 'Cars out of service', '', 38, -1]
  ];
  function metricOf(name) { for (var i = 0; i < METRIC.length; i++) if (METRIC[i][0].test(name)) return { t: METRIC[i][1], u: METRIC[i][2], v: METRIC[i][3], good: METRIC[i][4] }; return null; }
  function fig(v, u) { return u === '%' ? v.toFixed(1) + '%' : u === 'k' ? '€' + Math.round(v).toLocaleString('en-US') + 'k' : u === 'M' ? '€' + (v >= 1000 ? (v / 1000).toFixed(2) + 'B' : v.toFixed(v >= 100 ? 0 : 1) + 'M') : u === 'eur' ? '€' + Math.round(v).toLocaleString('en-US') : u === 'days' ? v.toFixed(1) + ' days' : u === 'of 5' ? v.toFixed(1) + ' of 5' : Math.round(v).toLocaleString('en-US') + (u ? ' ' + u : ''); }
  function dashKind(c, name) {
    var dk = c.dept ? c.dept.kind : '', lv = c.person.levelIdx, it = dk === 'engineering' || /\b(cio|cto|information|technology)\b/i.test(c.person.title);
    if (/patient monitor/i.test(name)) return 'vital';
    if (/limit monitor|covenant|credit bureau|risk appetite|solvency|liquidity/i.test(name)) return 'limits';
    if (/datadog|uptime|incident|monitoring|load monitor|interface monitor|message (?:queue )?monitor|event monitoring/i.test(name) || (it && /availability/i.test(name)) || (/platform|IT and|technology|records and IT|workplace|\bIT\b/i.test(name) && it)) return 'status';
    if (/wallboard|shift|queue|throughput|staffing|emergency|yard|gate log|lot and|turnaround dashboard|workshop|ward dashboard|theaters dashboard/i.test(name) || (lv >= 2 && has(' callcenter warehouse dock factory lot garage ', dk))) return 'wall';
    var m = metricOf(name);
    if (m && (m.u === 'k' || m.u === 'M' || m.u === 'eur' || /visits/i.test(m.t)) && m.good > 0) return 'sales';
    return m || lv <= 1 ? 'board' : 'team';
  }
  /* where a figure comes from: the departments for a chief, the people for a head, else the processes */
  var LINES = {
    insurance: ['Motor', 'Home', 'Commercial property', 'Liability', 'Cyber', 'Marine'], bank: ['Current accounts', 'Savings', 'Term deposits', 'Business accounts', 'Mortgages'], manufacturer: ['Centrifugal pumps', 'Submersible pumps', 'Variable speed drives', 'Spare parts', 'Service contracts'],
    retailer: ['Furniture', 'Textiles', 'Lighting', 'Kitchen', 'Decor', 'Online store'], logistics: ['Road freight', 'Air freight', 'Ocean freight', 'Storage', 'Customs'], carrental: ['Economy', 'Compact', 'SUV', 'Vans', 'Premium', 'Electric'], software: ['Starter plan', 'Team plan', 'Business plan', 'Enterprise plan', 'Services']
  };
  function sourcesOf(c, m) {
    var w = c.world, p = c.person, o, L = LINES[w.org.id];
    if (m && L && p.levelIdx <= 2 && !(p.levelIdx === 2 && /sales|account|branch|store/i.test(p.title)) && (has(' k M eur ', m.u) && m.good > 0 || /ratio|margin/i.test(m.t) && !/solvency/i.test(m.t))) return { t: 'By line', l: L.map(function (n) { return { n: n, s: '' }; }) };
    if (p.levelIdx === 0) { o = w.org.departments.filter(function (d) { return d.kind !== 'exec'; }); var own = o.filter(function (d) { return d.exec === p.roleId; }); if (own.length > 1) o = own; o = o.map(function (d) { var x = null; w.people.some(function (y) { if (!y.outside && y.deptId === d.id && y.levelIdx === 1) { x = y; return true; } return false; }); return { n: d.name, s: x ? x.name : '' }; }); return { t: 'By department', l: o.slice(0, 9) }; }
    if (c.circle.reports.length > 1) return { t: 'By team', l: c.circle.reports.slice(0, 7).map(function (x) { return { n: x.name, s: x.title }; }) };
    return { t: 'By process', l: c.wfs.slice(0, 6).map(function (e) { return { n: e.wf.name, s: OS.fmtTime(e.wf.manual.time) + ' by hand' }; }) };
  }
  function dashData(c, a) {
    if (a.dd) return a.dd;
    var name = a.name, R = OS.rng(OS.hash(c.person.seed + '|' + name)), m = metricOf(name), K = c.kpis(), e = c.wfs[0], src = sourcesOf(c, m), T, i, v, plan;
    var ex = !m || c.person.levelIdx <= 1; if (!m) { m = kpiOf(c).k[0]; m = { t: m.t, u: m.u, v: m.v, good: m.good }; src = sourcesOf(c, m); }
    v = m.v * (ex ? 1 : R.range(0.94, 1.05)); if (m.u === '%' && v > 99.9 && m.v < 100) v = 99.2;
    plan = m.v * (m.good > 0 ? 1.015 : 0.98); if (m.u === '%' && m.v < 100) plan = Math.min(99.5, plan);
    T = walk(OS.hash(c.person.seed + name + 't'), 13, v, m.v * (m.u === '%' ? 0.012 : 0.06)); T[12] = v; if (m.u === '%' && m.v < 100) T = T.map(function (x) { return Math.min(99.8, x); });
    var part = src.l.map(function () { return R.range(0.6, 1.5); }), sum = part.reduce(function (x, y) { return x + y; }, 0), add = m.u === 'k' || m.u === 'M' || m.u === '' || m.u === 'h';
    var rows = src.l.map(function (x, k) { var y = add ? v * part[k] / sum : m.u === 'eur' ? v * (0.8 + part[k] * 0.2) : m.u === '%' ? Math.min(m.v < 100 ? 99.7 : 400, v + (part[k] - 1) * m.v * 0.05) : v * (0.7 + part[k] * 0.3), g = y * (add ? R.range(0.88, 1.16) : R.range(0.98, 1.03)); return { n: x.n, s: x.s, v: y, plan: g, d: (y - g) / g * 100, w: walk(OS.hash(c.person.seed + x.n), 9, 50, 9) }; });
    return (a.dd = { m: m, v: v, plan: plan, T: T, src: src.t, rows: rows, d: T[12] - T[11], per: K.n });
  }
  function dashTop(a, extra) {
    var mon = a.v.p === 'month';
    return '<header class="db-top"><i class="ap-logo" aria-hidden="true">' + gl('dash', 12) + '</i><b>' + esc(nm(a)) + '</b>' + (ctx.dept && a.name.indexOf(ctx.dept.name) < 0 ? '<span class="db-sub">' + esc(ctx.dept.name) + '</span>' : '') + (extra || '<span class="li-f" role="group" aria-label="Period">' + btn('p', 'week', 'li-fb' + (mon ? '' : ' is-on'), 'Week', ' aria-pressed="' + !mon + '"') + btn('p', 'month', 'li-fb' + (mon ? ' is-on' : ''), 'Month', ' aria-pressed="' + mon + '"') + '</span>') + '</header>';
  }
  function waitHtml(n, title) { return '<section class="db-c db-c--t"><h3>' + (title || 'Waiting for a decision') + '</h3><table class="num"><tbody>' + ctx.queue.slice(0, n).map(function (it, i) { return '<tr class="db-r"><td>' + btn('open', i, 'li-a', esc(it.ref)) + '</td><td>' + esc(it.title) + '</td><td>' + chip(it.status) + '</td></tr>'; }).join('') + '</tbody></table></section>'; }
  function lineHtml(T, plan, W, H) {
    var hi = Math.max.apply(null, T.concat(plan || 0)), lo = Math.min.apply(null, T.concat(plan || hi)), pd = (hi - lo) * 0.18 || 1, y = function (v) { return (H - (v - lo + pd) / (hi - lo + pd * 2) * H).toFixed(1); }, line = T.map(function (v, i) { return (i ? 'L' : 'M') + (i * W / (T.length - 1)).toFixed(1) + ' ' + y(v); }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="' + line + 'L' + W + ' ' + H + 'L0 ' + H + 'z"/>' + (plan ? '<path class="pn" d="M0 ' + y(plan) + 'H' + W + '" vector-effect="non-scaling-stroke"/>' : '') + '<path class="ln" d="' + line + '" vector-effect="non-scaling-stroke"/></svg>';
  }
  function delta(d, m, unit) { var good = d === 0 ? 0 : (d > 0) === (m.good > 0) ? 1 : -1; return '<em class="' + (good > 0 ? 'up' : good < 0 ? 'dn' : '') + '">' + (d > 0 ? '+' : d < 0 ? '-' : '') + unit + '</em>'; }
  var DASH = {
    board: function (a) {
      var Q = dashData(ctx, a), m = Q.m, mon = a.v.p === 'month', T = mon ? Q.T.slice().reverse().map(function (v, i) { return v * (1 + (i % 3 - 1) * 0.004); }) : Q.T, d = T[12] - T[11], ok = (Q.v - Q.plan) * m.good >= 0;
      if (mon) { T[12] = Q.v; d = T[12] - T[11]; }
      return dashTop(a) + '<div class="db-body db-body--board scroll"><section class="db-hero"><span>' + esc(m.t) + '</span><b class="num">' + esc(fig(Q.v, m.u)) + '</b>' + delta(d, m, fig(Math.abs(d), m.u)).replace('</em>', ' on last ' + (mon ? 'month' : 'week') + '</em>') + '<p class="num"><i class="' + (ok ? 'ok' : 'bad') + '"></i>' + (ok ? 'On plan' : 'Off plan') + ', plan ' + esc(fig(Q.plan, m.u)) + '</p></section>' +
        '<section class="db-c db-c--w"><h3>Last 13 ' + (mon ? 'months' : 'weeks') + ' against the plan</h3>' + lineHtml(T, Q.plan, 420, 104) + '<p class="db-x num"><span>' + esc(fig(T[0], m.u)) + '</span><span>now ' + esc(fig(T[12], m.u)) + '</span></p></section>' +
        '<div class="db-kpi">' + kpiVals(ctx).filter(function (x) { return x.t !== m.t; }).slice(0, 4).map(function (x) { return kpiTile(x, mon); }).join('') + '</div>' +
        '<section class="db-c db-c--s"><h3>' + Q.src + '</h3><table class="num"><tbody>' + Q.rows.map(function (r) { return '<tr class="db-r"><td><b>' + esc(r.n) + '</b>' + (r.s ? '<span>' + esc(r.s) + '</span>' : '') + '</td><td>' + spark(r.w, 64, 18) + '</td><td class="r"><b>' + esc(fig(r.v, m.u)) + '</b></td><td class="r">' + delta(+r.d.toFixed(1), m, Math.abs(r.d).toFixed(1) + '%') + '</td></tr>'; }).join('') + '</tbody></table></section>' + waitHtml(5) + '</div>';
    },
    sales: function (a) {
      var Q = dashData(ctx, a), m = Q.m, mon = a.v.p === 'month', f = mon ? 4.2 : 1, days = mon ? ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], R = OS.rng(OS.hash(ctx.person.seed + a.name + (mon ? 'm' : 'w'))), C = days.map(function () { return [R.range(0.45, 1), R.range(0.45, 0.95)]; }), max = 1; if (m.u === 'eur') f = 1;
      Q.rows.forEach(function (r) { max = Math.max(max, r.v, r.plan); });
      return dashTop(a) + '<div class="db-body db-body--sales scroll"><section class="db-c db-c--c"><h3>' + esc(mon ? m.t.replace('this week', 'this month') : m.t) + '</h3><p class="db-big num"><b>' + esc(fig(Q.v * f, m.u)) + '</b>' + delta(+((Q.v / Q.plan - 1) * 100).toFixed(1), m, Math.abs((Q.v / Q.plan - 1) * 100).toFixed(1) + '% against plan') + '</p><div class="db-cols" aria-hidden="true">' + C.map(function (c, i) { return '<span><i style="height:' + Math.round(c[1] * 100) + '%"></i><u style="height:' + Math.round(c[0] * 100) + '%"></u><em>' + days[i] + '</em></span>'; }).join('') + '</div><p class="db-key"><span><i></i>This year</span><span><i></i>Last year</span></p></section>' +
        '<section class="db-c db-c--h"><h3>' + Q.src + ', against the plan</h3><ul>' + Q.rows.map(function (r) { return '<li class="db-r"><span><b>' + esc(r.n) + '</b></span><i><u class="' + (r.v < r.plan * 0.93 ? 'low' : '') + '" style="width:' + (r.v / max * 100).toFixed(1) + '%"></u><s style="left:' + (r.plan / max * 99).toFixed(1) + '%"></s></i><b class="num">' + esc(fig(r.v * f, m.u)) + '</b></li>'; }).join('') + '</ul></section>' + waitHtml(5, 'Open points') + '</div>';
    },
    wall: function (a) {
      var org = ctx.world.org.id, dk = ctx.dept ? ctx.dept.kind : '', K = ctx.kpis(), R = OS.rng(OS.hash(ctx.person.seed + a.name + 'wall')), n = K.rows.length, now = new Date(ctx.now), H = now.getHours();
      if (!has(' callcenter ward clinic lab lot garage factory store branch warehouse dock ', dk)) dk = { hospital: 'ward', carrental: 'lot', manufacturer: 'factory', retailer: 'store', logistics: 'warehouse' }[org] || 'office';
      if (/contact|call|phone/i.test(a.name)) dk = 'callcenter'; if (/staffing/i.test(a.name)) dk = 'staffing';
      var per = ctx.wfs[0] ? many(kindOf(ctx.wfs[0].wf)) : 'cases';
      var S = dk === 'staffing' ? [['Shifts covered', R.int(91, 98), -93, '%'], ['Open shifts tonight', R.int(1, 6), 5, ''], ['On duty now', R.int(62, 118), 0, ''], [org === 'hospital' ? 'Patients per nurse' : 'Hours of overtime', org === 'hospital' ? R.int(4, 5) + '.' + R.int(1, 9) : R.int(12, 60), 0, ''], ['From an agency', R.int(3, 12), 0, ''], ['Called in sick', R.int(2, 8), 7, '']] : dk === 'office' ? [['Open ' + per, R.int(120, 460), 0, ''], ['New today', R.int(18, 74), 0, ''], ['Closed today', R.int(16, 80), 0, ''], ['Past the limit', R.int(2, 14), 10, ''], ['Oldest', R.int(2, 9), 7, ' days'], ['At work', Math.max(6, n + 5), 0, '']] : dk === 'callcenter' ? [['Calls waiting', R.int(2, 9), 6, ''], ['Longest wait', R.int(1, 4) + ':' + pad(R.int(5, 55)), 0, ''], ['Answered in 20 s', R.int(71, 93), -80, '%'], ['Free to answer', R.int(1, 5), 0, ''], ['Calls today', R.int(210, 640), 0, ''], ['Given up', R.int(2, 9), 7, '%']]
        : has(' ward clinic lab ', dk) ? [['Patients here', R.int(18, 46), 0, ''], ['Waiting for a bed', R.int(1, 7), 5, ''], ['Longest wait', R.int(1, 3) + ':' + pad(R.int(5, 55)), 0, ''], ['Going home today', R.int(3, 11), 0, ''], ['Beds free', R.int(1, 6), 0, ''], ['On shift', Math.max(6, n + 5), 0, '']]
        : has(' lot garage ', dk) ? [['Cars ready', R.int(24, 71), 0, ''], [dk === 'lot' ? 'In cleaning' : 'On the lifts', R.int(3, 9), 8, ''], ['Due back today', R.int(31, 88), 0, ''], ['In the workshop', R.int(5, 17), 14, ''], ['Average turnaround', R.int(28, 63), 55, ' min'], ['On shift', Math.max(6, n + 4), 0, '']]
        : dk === 'factory' ? [['Pumps today', R.int(118, 210), 0, ''], ['Plan by now', R.int(130, 200), 0, ''], ['Lines running', R.int(3, 4) + ' of 4', 0, ''], ['Minutes stopped', R.int(4, 58), 40, ''], ['Rework', R.int(1, 6), 5, ''], ['Days without accident', R.int(41, 312), 0, '']]
        : has(' store branch ', dk) ? [['Sales today', '€' + R.int(9, 38) + 'k', 0, ''], ['Visitors', R.int(240, 910), 0, ''], ['Waiting at the till', R.int(1, 8), 6, ''], ['Tills open', R.int(2, 5), 0, ''], ['Pickups ready', R.int(4, 26), 0, ''], ['On shift', Math.max(6, n + 4), 0, '']]
        : [['Lines to pick', R.int(180, 940), 0, ''], ['Picked per hour', R.int(82, 131), 0, ''], ['Trucks at the dock', R.int(2, 9), 0, ''], ['Late loads', R.int(0, 5), 3, ''], ['Ready to leave', R.int(6, 24), 0, ''], ['On shift', Math.max(8, n + 6), 0, '']];
      var hrs = [], i; for (i = 7; i <= 19; i++) hrs.push([i, i > H ? 0 : R.range(0.3, 1), R.range(0.55, 0.85)]);
      var SAY = dk === 'office' ? ['Working', 'In a meeting', 'On a call', 'Break'] : dk === 'callcenter' ? ['On a call', 'Free', 'Writing up', 'Break'] : has(' ward clinic lab ', dk) ? ['With a patient', 'At the station', 'On rounds', 'Break'] : ['Working', 'On the floor', 'Handover', 'Break'];
      /* who is here: the people of a team, or every department for somebody who runs more than one */
      var units = n > 2 && dk !== 'staffing' ? null : ctx.world.org.departments.filter(function (d) { return d.kind !== 'exec' && (org !== 'hospital' || dk !== 'staffing' || has(' ward clinic lab ', d.kind)); }).slice(0, 8).map(function (d) { var m = 6 + OS.hash(d.id + 'crew') % 19, k = OS.hash(d.id + ctx.person.seed) % 5; return { n: d.name, of: m, on: m - (k > 2 ? k - 2 : 0) }; });
      return dashTop(a, '<span class="db-live num"><i></i>Live, ' + hhmm(now) + '</span>') + '<div class="db-body db-body--wall scroll"><div class="db-tiles">' + S.map(function (x) { var v = parseFloat(x[1]), warn = x[2] > 0 ? v >= x[2] : x[2] < 0 ? v < -x[2] : false; return '<div class="db-tile' + (warn ? ' is-warn' : '') + '"><span>' + x[0] + '</span><b class="num">' + x[1] + x[3] + '</b></div>'; }).join('') + '</div>' +
        '<section class="db-c db-c--hr"><h3>Today by the hour, against the usual</h3><div class="db-hrs" aria-hidden="true">' + hrs.map(function (h) { return '<span class="' + (h[0] === H ? 'is-now' : '') + '"><i style="bottom:' + Math.round(h[2] * 100) + '%"></i><u style="height:' + Math.round(h[1] * 100) + '%"></u><em class="num">' + pad(h[0]) + '</em></span>'; }).join('') + '</div></section>' +
        '<section class="db-c db-c--on"><h3>' + (units ? 'On shift by department' : 'On shift') + '</h3><ul>' + (units ? units.map(function (u) { return '<li class="db-r"><div class="db-on"><i data-k="' + (u.of - u.on > 1 ? 1 : 0) + '"></i><b>' + esc(u.n) + '</b><em class="num">' + u.on + ' of ' + u.of + '</em></div></li>'; }).join('') : '') + (units ? [] : K.rows).slice(0, 8).map(function (r, j) { var z = OS.hash(r.who.name + 'st') % 5, k = z > 3 ? 0 : z; return '<li class="db-r">' + btn('who', j, 'db-on' + (a.v.sel === String(j) ? ' is-on' : ''), '<i data-k="' + k + '"></i><b>' + esc(r.who.name) + '</b><span>' + SAY[k] + '</span><em class="num">' + r.done + ' done</em>') + '</li>'; }).join('') + '</ul></section>' + waitHtml(4, 'Needs somebody now') + '</div>';
    },
    status: function (a) {
      var w = ctx.world, cnt = {}, R = OS.rng(OS.hash(ctx.person.seed + a.name + 'st')), names;
      Object.keys(w.roles).forEach(function (id) { ((w.roles[id].raw && w.roles[id].raw.tools) || []).forEach(function (t) { if (!PHYSICAL.test(t) && toolKind(t) !== 'dash' && t.length < 26) { var n = plain(t); cnt[n] = (cnt[n] || 0) + w.roles[id].people.length; } }); });
      names = Object.keys(cnt).sort(function (x, y) { return cnt[y] - cnt[x] || (x < y ? -1 : 1); }).slice(0, 9);
      var bad = R.int(0, Math.max(0, names.length - 1)), L = names.map(function (n, i) { var s = i === bad ? 1 : 0, b = []; for (var k = 0; k < 30; k++) b.push(k === 29 && s ? 1 : R.chance(0.03) ? 2 : R.chance(0.05) ? 1 : 0); return { n: n, s: s, b: b, u: (99.99 - b.filter(function (x) { return x; }).length * R.range(0.02, 0.09)).toFixed(2), ms: s ? R.int(640, 1900) : R.int(38, 240) }; });
      return dashTop(a, '<span class="db-live num"><i class="warn"></i>1 of ' + names.length + ' slow</span>') + '<div class="db-body db-body--status scroll"><section class="db-c db-c--sv"><h3>Systems, last 30 days</h3><ul>' + L.map(function (x) { return '<li class="db-r"><i data-k="' + x.s + '"></i><b>' + esc(x.n) + '</b><span class="db-up" aria-hidden="true">' + x.b.map(function (k) { return '<i data-k="' + k + '"></i>'; }).join('') + '</span><em class="num">' + x.u + '%</em><em class="num">' + x.ms + ' ms</em></li>'; }).join('') + '</ul></section>' +
        '<section class="db-c db-c--w"><h3>Requests per minute</h3>' + lineHtml(walk(OS.hash(a.name + ctx.person.seed), 28, 420, 46), 0, 420, 84) + '<p class="db-x num"><span>6 hours ago</span><span>now</span></p></section>' +
        '<section class="db-c db-c--al"><h3>Alerts</h3><ol>' + [[L[bad].n, 'Answers take ' + L[bad].ms + ' ms, usual is under 250 ms', 1]].concat(names.filter(function (n, i) { return i !== bad; }).slice(2, 6).map(function (n, i) { return [n, ['Back to normal after a restart', 'Nightly backup finished', 'Certificate renewed for one year', 'Disk is 71% full'][i], 0]; })).map(function (x, i) { return '<li class="db-r"><time class="num">' + hhmm(new Date(ctx.now - (i * i * 38 + 4) * 60000)) + '</time><i data-k="' + x[2] + '"></i><p><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</p></li>'; }).join('') + '</ol></section>' + waitHtml(4, 'Open tickets') + '</div>';
    },
    limits: function (a) {
      var R = OS.rng(OS.hash(ctx.person.seed + a.name + 'lim')), Q = dashData(ctx, a), own = /solvency|liquidity|risk appetite|covenant/i.test(a.name), seen = {}, L = [];
      if (own && !has(' insurance bank ', ctx.world.org.id)) [['Net debt to earnings', 'At most 3 times'], ['Interest cover', 'At least 4 times'], ['Equity', 'At least 25%'], ['Cash headroom', 'At least €10M'], ['Capital spending', 'At most €18M a year'], ['Guarantees given', 'At most €6M']].forEach(function (x) { L.push({ n: x[0], s: x[1] }); });
      else if (own) [['Solvency', 'Own funds'], ['Liquidity', 'Cash and bonds'], ['Largest single risk', 'One counterparty'], ['Interest rates', 'Up 200 points'], ['Operational losses', 'Last 12 months'], ['Outsourcing', 'Critical suppliers'], ['Cyber', 'Open findings']].forEach(function (x) { L.push({ n: x[0], s: x[1] }); });
      else { ctx.queue.forEach(function (it) { if (!seen[it.vals.co] && L.length < 8) { seen[it.vals.co] = 1; L.push({ n: it.vals.co, s: it.ref }); } }); for (var i = 0; L.length < 7; i++) { var g = genVals(OS.hash(ctx.person.seed + 'co' + i)); if (!seen[g.co]) { seen[g.co] = 1; L.push({ n: g.co, s: '' }); } } }
      L.forEach(function (x, i) { x.lim = [5, 10, 15, 20, 25, 40][R.int(0, 5)]; x.u = i === 1 ? 0.93 : R.range(0.18, 0.86); });
      return dashTop(a, '<span class="db-live num"><i></i>As of ' + hhmm(new Date(ctx.now)) + '</span>') + '<div class="db-body db-body--limits scroll"><section class="db-c db-c--g"><h3>' + esc(Q.m.t) + '</h3><p class="db-big num"><b>' + esc(fig(Q.v, Q.m.u)) + '</b>' + delta(+Q.d.toFixed(1), Q.m, fig(Math.abs(Q.d), Q.m.u)).replace('</em>', ' on last week</em>') + '</p>' + lineHtml(Q.T, Q.plan, 420, 64) + '</section>' +
        '<section class="db-c db-c--lm"><h3>' + (own ? (has(' insurance bank ', ctx.world.org.id) ? 'Limits set by the board' : 'Limits agreed with the lenders') : 'Limits by counterparty') + '</h3><ul>' + L.map(function (x) { var u = Math.round(x.u * 100); return '<li class="db-r"><span><b>' + esc(x.n) + '</b>' + (x.s ? '<small class="num">' + esc(x.s) + '</small>' : '') + '</span><i><u data-k="' + (u > 90 ? 2 : u > 75 ? 1 : 0) + '" style="width:' + u + '%"></u></i><b class="num">' + u + '%</b><em class="num">' + (own ? (u > 90 ? 'Close to the limit' : 'Inside') : '€' + (x.lim * (1 - x.u)).toFixed(1) + 'M free of €' + x.lim + 'M') + '</em></li>'; }).join('') + '</ul></section>' + waitHtml(4, 'Requests above a limit') + '</div>';
    },
    vital: function (a) {
      var it = ctx.queue[Math.max(0, st.item)] || { vals: { name: '' }, seed: 3 }, R = OS.rng(OS.hash(ctx.person.seed + 'vital')), hr = R.int(58, 82), sp = R.int(97, 100), bp = [R.int(104, 132), R.int(58, 78)], co = R.int(33, 39), W = 600, x, d;
      function wave(k) { d = 'M0 30'; for (x = 0; x < W; x += 75) d += k === 0 ? 'l18 0q5 -7 10 0l7 0l3 5l5 -31l5 34l3 -8l8 0q8 -12 16 0' : k === 1 ? 'q9 -26 20 -23q10 3 14 12q4 -5 9 -3q14 11 32 14' : 'l6 0l4 -22l30 -2l4 24l31 0'; return '<svg viewBox="0 0 ' + W + ' 40" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" vector-effect="non-scaling-stroke"/></svg>'; }
      return '<div class="vt num"><header><b>' + esc(it.vals.name) + '</b><span>Theater ' + R.int(1, 8) + '</span><span>Adult</span><span class="r">' + hhmm(new Date(ctx.now)) + '</span></header>' + [['Pulse', 'per minute', hr, 'g', 0], ['Oxygen', '%', sp, 'c', 1], ['Breath, CO2', 'mmHg', co, 'y', 2]].map(function (v) { return '<div class="vt-r db-r vt--' + v[3] + '"><div class="vt-w">' + wave(v[4]) + '</div><p><span>' + v[0] + '</span><b>' + v[2] + '</b><em>' + v[1] + '</em></p></div>'; }).join('') +
        '<footer><p class="vt--w db-r"><span>Blood pressure</span><b>' + bp[0] + '/' + bp[1] + '</b><em>mean ' + Math.round((bp[0] + 2 * bp[1]) / 3) + ', every 5 min</em></p><p class="vt--o db-r"><span>Temperature</span><b>' + R.range(35.8, 36.7).toFixed(1) + '</b><em>C</em></p><p class="vt--p db-r"><span>Breaths</span><b>' + R.int(10, 14) + '</b><em>per minute</em></p><p class="vt--v db-r"><span>Gas</span><b>' + R.range(1.6, 2.2).toFixed(1) + '</b><em>% at the end of a breath</em></p></footer></div>';
    },
    team: function (a) {
      var K = ctx.kpis(), mon = a.v.p === 'month', f = mon ? 4.2 : 1, max = 1, sel = a.v.sel, lead = K.rows.length > 1, x = sel != null ? K.rows[sel] : null;
      K.rows.forEach(function (r) { max = Math.max(max, r.open); });
      var T = K.trend.map(function (v) { return Math.round(v * (mon ? 3.6 : 1)); });
      return dashTop(a) + '<div class="db-body scroll"><div class="db-kpi">' + K.tiles.map(function (t) { return kpiTile(t, mon); }).join('') + '</div>' +
        '<section class="db-c db-c--l"><h3>' + esc(K.tiles[0].t) + ', last ' + T.length + ' ' + (mon ? 'months' : 'weeks') + '</h3>' + lineHtml(T, 0, 300, 96) + '<p class="db-x num"><span>' + T[0] + '</span><span>now ' + T[T.length - 1] + '</span></p></section>' +
        '<section class="db-c db-c--b"><h3>' + (lead ? 'Open work by person' : 'Work by process') + '</h3><ul>' + (lead ? K.rows.map(function (r, i) { return '<li>' + btn('who', i, 'db-b' + (sel === String(i) ? ' is-on' : ''), '<span>' + esc(r.who.name) + '</span><i><u style="width:' + Math.round(r.open / max * 100) + '%"><u style="width:' + Math.round(r.late / Math.max(1, r.open) * 100) + '%"></u></u></i><b class="num">' + r.open + '</b>') + '</li>'; }).join('') : K.by.map(function (b) { return '<li><span class="db-b"><span>' + esc(b[0]) + '</span><i><u style="width:' + Math.round(b[1] / 48 * 100) + '%"></u></i><b class="num">' + b[1] + '</b></span></li>'; }).join('')) + '</ul></section>' +
        (x ? '<section class="db-c db-c--t"><h3>' + esc(x.who.name) + ', ' + esc(x.who.role) + '</h3><dl class="db-d"><div><dt>Open</dt><dd class="num">' + x.open + '</dd></div><div><dt>Past the limit</dt><dd class="num">' + x.late + '</dd></div><div><dt>Done this week</dt><dd class="num">' + x.done + '</dd></div><div><dt>Average age</dt><dd class="num">' + x.age.toFixed(1) + ' days</dd></div></dl></section>' : '') + waitHtml(6) + '</div>';
    }
  };
  APPS.dash = {
    html: function (a) { if (ownCo()) return '<div class="db db--own">' + ownDash(a) + '</div>'; a.lay = a.lay || dashKind(ctx, a.name); var h = DASH[a.lay](a); return a.lay === 'vital' ? h : '<div class="db db--' + a.lay + '">' + h + '</div>'; },
    /* the last table shows as many whole rows as there is room for; half a row at the lower edge would look like a mistake */
    fit: function (a) {
      var box = q('.db-body', a.dom.el), sets = box && box.clientHeight ? [[qa('tbody tr', box.lastElementChild), 1], [qa('.db-c--on li', box), 4], [qa('.db-c--s tbody tr', box), 5]] : [], all = sets.reduce(function (l, x) { return l.concat(x[0]); }, []);
      function over() { return box.scrollHeight - box.clientHeight > 1; }
      all.forEach(function (x) { x.hidden = false; });
      if (!all.length || !over()) return;
      sets.forEach(function (x) { for (var n = x[0].length; n > x[1] && over(); n--) x[0][n - 1].hidden = true; });
      if (over()) all.forEach(function (x) { x.hidden = false; });                                                                                      // a narrow window scrolls
    },
    mount: function (a) { this.fit(a); },
    paint: function (a, s) {
      var tr = a.dom.tr || (a.dom.tr = qa('.db-r', a.dom.el)), on = s.here && s.act === 'look', at = on ? Math.min(tr.length - 1, Math.floor(s.u * tr.length)) : -1;
      tr.forEach(function (n, i) { setCls(n, 'is-read', i === at); });
      if (at >= 0 && a.dom.at !== at) { var box = q('.db-body', a.dom.el); if (box) ensureVisible(box, tr[at], 12, 12); } a.dom.at = at;
      return at >= 0 ? tr[at] : null;
    },
    click: function (a, act, k) { if (act === 'open') pickItem(+k, true); else { a.v[act === 'p' ? 'p' : 'sel'] = act === 'who' && a.v.sel === k ? null : k; redraw(a, '[data-act="' + act + '"][data-k="' + k + '"]', '.db-body'); } }
  };

  /* ---------- a site to look things up: a register or portal with hits, or a knowledge base with articles ---------- */
  /* A search page looks like its trade: a law library, a price screen of a trading room, shops with prices, a booking page for
     trips or freight, profiles of people, courses, the portal of an authority or a customer. What is left is the search in a register. */
  function findSub(name) {
    if (/westlaw|lexis|legal research|case summar/i.test(name)) return 'law';
    if (/alphasense|filings|financials database|accounts database|expert network|broker research/i.test(name)) return 'docs';
    if (/market data/i.test(name)) return 'market';
    if (/keyword|search ads|google ads/i.test(name)) return 'words';
    if (/competitor website|comparison site|parts catalog|product catalog|manufacturer order|catering|auction/i.test(name)) return 'shop';
    if (/travel|transport booking|airline|carrier|freight exchange/i.test(name)) return 'trip';
    if (/linkedin|staffing agency|appraiser panel/i.test(name)) return 'people';
    if (/training|e-learning|courses?\b/i.test(name)) return 'course';
    if (/knowledge|library|help center|wiki|intranet|guide|reference|polic|rulebook|bulletin|catalog|sharepoint|glean|shared drive|copilot|dictionary/i.test(name)) return 'read';
    if (/stroke|survey|filing portal|reporting portal/i.test(name)) return 'desk';
    if (/registry|registration|sanction|screening|lookup|adverse|database|records|ownership|directory|medication history/i.test(name)) return 'rows';
    return /portal|bank|estimate|vendor/i.test(name) ? 'desk' : 'rows';
  }
  var SHOP = {
    retailer: [['Sofa, three seats', 'sofa', 899], ['Floor lamp, black', 'lamp', 119], ['Wool rug, 160 x 230', 'rug', 249], ['Dinner table, oak', 'table', 549], ['Stoneware set, 12', 'bowl', 89], ['Armchair, linen', 'chair', 329]],
    carrental: [['Economy, five doors', 'car', 34], ['Compact, automatic', 'car', 47], ['SUV, five seats', 'car', 68], ['Van, nine seats', 'car', 96], ['Electric, compact', 'car', 55], ['Premium sedan', 'car', 112]],
    insurance: [['Motor, full cover', 'shield', 412], ['Motor, basic', 'shield', 198], ['Home, 120 m2', 'shield', 236], ['Home and contents', 'shield', 318], ['Travel, family', 'shield', 74], ['Small business', 'shield', 690]]
  };
  var PIC = { sofa: 'M6 34v-9q0-7 7-7h38q7 0 7 7v9M4 27h7v9h42v-9h7v15H4zM10 42v4M54 42v4', lamp: 'M24 8h16l6 16H18zM32 24v26M22 50h20', rug: 'M8 14h48v32H8zM14 20h36v20H14zM22 26h20v8H22z', table: 'M6 22h52v5H6zM12 27v22M52 27v22', bowl: 'M8 26h48q-3 20-24 20T8 26zM24 46h16v4H24z', chair: 'M18 8h26v20H18zM14 26h34v10H14zM18 36v14M44 36v14', car: 'M6 38v-9l9-3 7-9h20l9 10 7 3v8zM17 38a5 5 0 1010 0 5 5 0 10-10 0M40 38a5 5 0 1010 0 5 5 0 10-10 0', shield: 'M32 7l20 7v14q0 15-20 23-20-8-20-23V14zM23 29l7 7 12-14', box: 'M8 20l24-11 24 11v24L32 55 8 44zM8 20l24 11 24-11M32 31v24' };
  function picHtml(k) { return '<svg viewBox="0 0 64 58" aria-hidden="true"><path d="' + (PIC[k] || PIC.box) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>'; }
  var LAW = [
    [/litig|dispute|claim/i, ['A duty to keep e-mail begins when a claim is likely', 'An expert report that comes late is left out', 'A settlement agreed by e-mail is binding', 'Both sides share the cost of a large review', 'Privilege is not lost by a mistake in production', 'No judgment without a hearing when facts are disputed', 'Interest runs from the first letter']],
    [/corporat|transact|m&a|finance|real estate/i, ['The seller answers for a wrong warranty', 'A board has to compare two offers', 'A material change lets the buyer walk away', 'Money in escrow is released after the claim period', 'A minority may inspect the books', 'A promise not to compete holds for two years', 'An earn-out needs good faith on both sides']],
    [/./, ['A late notice does not end the contract', 'An exclusion has to be clear to the reader', 'An answer is due within a fair time', 'Damage in stages counts as one event', 'The agent binds the company', 'The duty to defend is wider than the duty to pay', 'A change of terms needs a signature']]
  ];
  var COURSES = ['Data protection, once a year', 'Safety at work', 'A difficult conversation', 'Fraud: what to look for', 'Passwords and strange e-mail', 'First aid, refresher', 'Writing clear notes'];
  var TOWNS = ['Porto', 'Lisbon', 'Madrid', 'Seville', 'Valencia', 'Bilbao', 'Paris', 'Lyon', 'Milan'], PORTS = ['Leixoes', 'Sines', 'Rotterdam', 'Antwerp', 'Hamburg', 'Valencia', 'Genoa', 'Santos'];
  var FOUND = {
    law: function (a, R, seed) {
      var dn = ctx.dept ? ctx.dept.name : '', T = LAW.filter(function (x) { return x[0].test(dn); })[0][1], off = seed % 7;
      return { q: low(T[off]).split(' ').slice(0, 5).join(' '), rows: T.map(function (x, i) { var u = genVals(OS.hash(seed + 'law' + i)), w = genVals(OS.hash(seed + 'v' + i)); return { t: u.co + ' v. ' + (w.co === u.co ? String(w.name).split(' ').pop() : w.co), sub: R.pick(['Court of Appeal', 'Supreme Court', 'Commercial Court', 'High Court']) + ', ' + R.int(2009, 2025), say: T[(off + i) % 7], n: R.int(3, 118), f: i % 5 === 3 ? 'n' : i % 3 === 2 ? 'm' : 'y' }; }) };
    },
    docs: function (a, R, seed) {
      var co = st.rec ? st.rec.item.vals.co : genVals(seed).co, y = new Date(ctx.now).getFullYear();
      return { q: co, rows: [['Annual report ' + (y - 1), '184 pages'], ['Call with investors, third quarter', 'Transcript, 22 pages'], ['Broker note: margins hold', '9 pages'], ['Interview with a former buyer', 'Expert call, 45 min'], ['Press release: new plant', '2 pages'], ['Sector review, Europe', '61 pages'], ['Accounts filed with the registry', '38 pages']].map(function (x, i) { return { t: x[0], sub: (i === 5 ? 'All companies' : co) + ', ' + mdate(ctx.now - R.int(3, 260) * 864e5), say: ['Sales grew by ' + R.int(2, 14) + '% and the order book is full until the summer.', 'Prices went up twice in the year, volumes stayed level.', 'The largest customer stands for ' + R.int(9, 31) + '% of sales.', 'Management expects a flat first half and a stronger second half.', 'Two plants run at ' + R.int(71, 94) + '% of what they could make.'][(seed + i) % 5], n: x[1], f: 'y' }; }) };
    },
    market: function (a, R) {
      return { q: 'EUR/USD', rows: [['EUR/USD', 1.08, 4], ['EUR/GBP', 0.85, 4], ['EUR/CHF', 0.95, 4], ['Interbank 3 months', 2.61, 3], ['Interbank 12 months', 2.48, 3], ['Swap, 5 years', 2.37, 3], ['Government bond, 10 years', 2.52, 3], ['Oil, a barrel', 74.2, 2], ['Gold, an ounce', 2412, 1], ['Shares, Europe', 512, 1]].map(function (x, i) { var v = x[1] * R.range(0.985, 1.015), d = R.range(-0.9, 0.9); return { t: x[0], v: v.toFixed(x[2]), d: d, w: walk(OS.hash(a.name + x[0]), 30, x[1], x[1] * 0.006), p: x[2], hi: (v * 1.006).toFixed(x[2]), lo: (v * 0.994).toFixed(x[2]), i: i }; }) };
    },
    words: function (a, R) {
      var W = { carrental: ['car rental airport', 'cheap car hire', 'suv rental', 'one way rental', 'van hire weekend', 'electric car rental', 'monthly car rental', 'car rental no deposit'], retailer: ['oak dinner table', 'three seat sofa', 'wool rug', 'floor lamp', 'stoneware set', 'linen curtains', 'small armchair', 'bedside table'], insurance: ['car insurance quote', 'home insurance', 'cheap car insurance', 'insurance for landlords', 'cyber insurance', 'boat insurance', 'insurance for a small business', 'travel insurance'] }[ctx.world.org.id] || ['workflow software', 'approval tool', 'invoice automation', 'project planning', 'team calendar', 'document signing', 'task board', 'customer portal'];
      return { q: W[0], rows: W.map(function (x) { return { t: x, n: R.int(9, 740) * 100, c: R.range(0.3, 4.8), d: R.range(-22, 31), w: walk(OS.hash(x), 12, 50, 9), r: R.int(1, 9) }; }) };
    },
    shop: function (a, R) {
      var org = ctx.world.org.id, L = SHOP[org] || goods(ctx).concat(['Spare parts, set', 'Small tools']).slice(0, 6).map(function (x, i) { return [x, 'box', 40 + i * 95]; }), S = ['Casa Norte', 'Urban Living', 'Homefair', 'Nord and Sons', 'Marketplace', 'Direct shop'], unit = org === 'carrental' ? ' a day' : org === 'insurance' ? ' a year' : '';
      return { q: low(L[0][0].split(',')[0]), rows: L.map(function (x, i) { var our = x[2], v = Math.round(our * R.range(0.86, 1.12)); return { t: x[0], k: x[1], sub: S[(i + R.int(0, 2)) % 6], v: v, our: our, u: unit, d: (v / our - 1) * 100, w: walk(OS.hash(a.name + x[0]), 12, v, v * 0.03) }; }) };
    },
    trip: function (a, R) {
      var sea = /carrier|ocean|transport|freight|shipping/i.test(a.name) && !/travel|airline/i.test(a.name), P = sea ? PORTS : TOWNS, s = R.int(0, 2), e = 3 + R.int(0, 4), base = ctx.now + 3 * 864e5, L = [];
      for (var i = 0; i < 7; i++) { var h = sea ? R.int(4, 26) * 24 : R.int(70, 260) / 60, at = new Date(new Date(base).setHours(6 + i * 2, R.pick([5, 20, 35, 50]), 0, 0) + (sea ? i * 864e5 : 0)), to = new Date(at.getTime() + h * 36e5); L.push({ t: sea ? fmtDate(at) + ' to ' + fmtDate(to) : hhmm(at) + ' to ' + hhmm(to), sub: sea ? Math.round(h / 24) + ' days, ' + R.pick(['direct', 'one change of ship', 'direct']) : OS.fmtTime ? Math.floor(h) + ' h ' + pad(Math.round(h % 1 * 60)) + ' min, ' + R.pick(['direct', 'one stop', 'direct']) : '', by: (sea ? ['Blue Anchor Line', 'North Sea Carriers', 'Atlantic Box', 'Iberia Feeder'] : ['Morning flight', 'Fast train', 'Night train', 'Low fare flight'])[R.int(0, 3)], v: sea ? R.int(78, 246) * 10 : R.int(39, 289), left: R.int(1, 9) }); }
      return { q: P[s] + ' to ' + P[e], from: P[s], to: P[e], day: fmtDate(new Date(base)), sea: sea, rows: L };
    },
    people: function (a, R, seed) {
      var T = Object.keys(ctx.world.roles).map(function (id) { return ctx.world.roles[id].title; }).filter(function (t) { return t && t.length < 34 && !/chief|head|director/i.test(t); }), want = T.length ? T[seed % T.length] : 'Analyst', L = [];
      for (var i = 0; i < 7; i++) { var v = genVals(OS.hash(seed + 'pp' + i)); L.push({ t: v.name, sub: i % 3 === 2 ? 'Senior ' + low(want) : want, co: v.co, city: R.pick(TOWNS), y: R.int(2, 17), open: i % 3 === 0, was: genVals(OS.hash(seed + 'was' + i)).co }); }
      return { q: low(want), want: want, rows: L };
    },
    course: function (a, R) {
      var L = ctx.wfs.slice(0, 3).map(function (e) { return { t: e.wf.name, sub: 'For ' + (ctx.dept ? ctx.dept.name : 'everybody'), body: e.wf.manual.steps }; }).concat(COURSES.map(function (x) { return { t: x, sub: 'For everybody', body: ['What it is about', 'An example from last year', 'What you do', 'Who can help', 'Short test'] }; })).slice(0, 8);
      L.forEach(function (x, i) { x.p = i === 0 ? 60 : i === 1 ? 25 : R.pick([0, 100, 100, 0]); x.min = R.int(3, 12) * 5; }); return { q: 'my courses', rows: L };
    },
    desk: function (a, R) {
      var L = ctx.queue.slice(0, 8).map(function (it, i) { return { t: it.ref, sub: phrase(it.title, 40), who: it.vals.name, at: ctx.now - (it.age + 90) * 60000, s: ['Received', 'In review', 'Question for you', 'Approved'][(i + R.int(0, 3)) % 4], pages: R.int(1, 24) }; });
      return { q: L[0] ? L[0].t : '', rows: L };
    }
  };
  var FTOP = { law: ['Cases', 'Statutes', 'My folders'], docs: ['Search', 'Watch list', 'Alerts'], market: ['Rates', 'Currencies', 'News'], words: ['Keywords', 'Campaigns', 'Budget'], shop: ['Prices', 'Compare', 'History'], trip: ['Book', 'My bookings', 'Rules'], people: ['People', 'Jobs', 'Messages'], course: ['My courses', 'Catalog', 'Certificates'], desk: ['New request', 'Sent', 'Messages'] };
  function pctOf(d, n) { return (d > 0 ? '+' : d < 0 ? '-' : '') + Math.abs(d).toFixed(n == null ? 1 : n) + '%'; }
  /* one row of the list, and what stands beside or below it */
  var FROW = {
    law: function (r) { return '<i class="fd-fl fd-fl--' + r.f + '"></i><b>' + esc(r.t) + '</b><span>' + esc(r.sub) + '</span><p>' + esc(r.say) + '</p>'; },
    docs: function (r) { return '<b>' + esc(r.t) + '</b><span>' + esc(r.sub) + '</span><p>' + esc(r.say) + '</p>'; },
    market: function (r) { return '<b>' + esc(r.t) + '</b><em class="num">' + r.v + '</em><em class="num ' + (r.d < 0 ? 'dn' : 'up') + '">' + pctOf(r.d, 2) + '</em>' + spark(r.w, 70, 16); },
    words: function (r) { return '<b>' + esc(r.t) + '</b><em class="num">' + r.n.toLocaleString('en-US') + '</em><em class="num">€' + r.c.toFixed(2) + '</em>' + spark(r.w, 80, 16) + '<em class="num ' + (r.d < 0 ? 'dn' : 'up') + '">' + pctOf(r.d, 0) + '</em>'; },
    shop: function (r) { return picHtml(r.k) + '<b>' + esc(r.t) + '</b><span>' + esc(r.sub) + '</span><em class="num">€' + r.v + r.u + '</em><em class="num ' + (r.d < 0 ? 'dn' : 'up') + '">' + pctOf(r.d) + ' to ours</em>'; },
    trip: function (r) { return '<b class="num">' + r.t + '</b><span>' + esc(r.by) + ', ' + esc(r.sub) + '</span><em class="num">€' + r.v.toLocaleString('en-US') + '</em>'; },
    people: function (r) { return av(r.t) + '<b>' + esc(r.t) + '</b><span>' + esc(r.sub) + '</span><span>' + esc(r.co) + ', ' + r.city + '</span>' + (r.open ? '<em>Open to offers</em>' : ''); },
    course: function (r) { return '<b>' + esc(r.t) + '</b><span>' + r.min + ' min. ' + esc(r.sub) + '</span><i class="fd-pr"><u style="width:' + r.p + '%"></u></i>'; },
    desk: function (r) { return '<b class="num">' + esc(r.t) + '</b><span>' + esc(r.sub) + '</span><em class="num">' + mdate(r.at) + '</em><em class="pl pl--' + (r.s === 'Approved' ? 'new' : r.s === 'Received' ? 'hold' : r.s === 'In review' ? 'go' : 'due') + '">' + r.s + '</em>'; }
  };
  var FTHS = {
    law: function (x) { return '<h2>' + esc(x.t) + '</h2><p class="fd-m">' + esc(x.sub) + '. Cited ' + x.n + ' times. ' + (x.f === 'y' ? 'Still good law.' : x.f === 'm' ? 'Later cases limit it.' : 'Overruled in part.') + '</p><h3>What the court said</h3><p><mark>' + esc(x.say) + '.</mark> The court looked at what each side knew at the time and at what it did with it.</p><h3>Why it matters here</h3><ol><li>A note written in the same week weighs more than a statement made later.</li><li>The side that waits carries the cost of waiting.</li><li>What was agreed in writing stands, also when it was short.</li></ol><p class="fd-m">' + (st.rec ? 'Saved to the folder of ' + esc(st.rec.ref) + ' by ' + esc(ctx.person.name) : 'Not in a folder yet') + '</p>'; },
    docs: function (x) { return '<h2>' + esc(x.t) + '</h2><p class="fd-m">' + esc(x.sub) + '. ' + esc(x.n) + '</p><p><mark>' + esc(x.say) + '</mark></p><p>The figures are for the full year and were checked by the auditor. One segment was sold in the spring and is no longer included.</p><h3>Found in this paper</h3><ol><li>Sales by region, page 12</li><li>Costs of material and energy, page 31</li><li>Plans for the next two years, page 47</li></ol>'; },
    market: function (x) { return '<h2>' + esc(x.t) + '</h2><p class="fd-big num"><b>' + x.v + '</b><em class="' + (x.d < 0 ? 'dn' : 'up') + '">' + pctOf(x.d, 2) + ' today</em></p>' + lineHtml(x.w, 0, 420, 150) + '<p class="db-x num"><span>08:00</span><span>' + hhmm(new Date(ctx.now)) + '</span></p><dl><div><dt>High</dt><dd class="num">' + x.hi + '</dd></div><div><dt>Low</dt><dd class="num">' + x.lo + '</dd></div><div><dt>My alert</dt><dd class="num">Above ' + x.hi + '</dd></div></dl>'; },
    words: function (x) { return '<h2>' + esc(x.t) + '</h2><p class="fd-m">Our advert is in place ' + x.r + '</p>' + lineHtml(x.w, 0, 420, 90) + '<dl><div><dt>Searches a month</dt><dd class="num">' + x.n.toLocaleString('en-US') + '</dd></div><div><dt>Cost of a click</dt><dd class="num">€' + x.c.toFixed(2) + '</dd></div><div><dt>Clicks last week</dt><dd class="num">' + Math.round(x.n / 41).toLocaleString('en-US') + '</dd></div></dl>'; },
    shop: function (x) { return '<div class="fd-pic">' + picHtml(x.k) + '</div><div><h2>' + esc(x.t) + '</h2><p class="fd-m">' + esc(x.sub) + ', seen today</p><dl><div><dt>Their price</dt><dd class="num">€' + x.v + x.u + '</dd></div><div><dt>Our price</dt><dd class="num">€' + x.our + x.u + '</dd></div><div><dt>Difference</dt><dd class="num ' + (x.d < 0 ? 'dn' : 'up') + '">' + pctOf(x.d) + '</dd></div></dl></div>'; },
    trip: function (x, M) { return '<h2>' + esc(M.q) + '</h2><p class="fd-m">' + x.t + '. ' + esc(x.sub) + '</p><dl><div><dt>' + (M.sea ? 'Carrier' : 'With') + '</dt><dd>' + esc(x.by) + '</dd></div><div><dt>' + (M.sea ? 'For' : 'Traveler') + '</dt><dd>' + esc(st.rec ? st.rec.party.value : ctx.person.name) + '</dd></div><div><dt>Price</dt><dd class="num">€' + x.v.toLocaleString('en-US') + '</dd></div><div><dt>Left</dt><dd>' + x.left + (M.sea ? ' containers' : ' seats') + '</dd></div><div><dt>Changes</dt><dd>Free until two days before</dd></div></dl><span class="fd-go">Book</span>'; },
    people: function (x, M) { return '<header class="fd-ph">' + av(x.t) + '<div><h2>' + esc(x.t) + '</h2><p>' + esc(x.sub) + ' at ' + esc(x.co) + '</p><p class="fd-m">' + x.city + (x.open ? '. Open to offers' : '') + '</p></div></header><h3>Work so far</h3><dl><div><dt class="num">' + (new Date(ctx.now).getFullYear() - Math.min(3, x.y)) + ' to now</dt><dd>' + esc(x.sub) + ', ' + esc(x.co) + '</dd></div><div><dt class="num">' + (new Date(ctx.now).getFullYear() - 3 - Math.ceil(x.y / 2)) + ' to ' + (new Date(ctx.now).getFullYear() - 3) + '</dt><dd>' + esc(M.want) + ', ' + esc(x.was) + '</dd></div></dl><h3>My note</h3><p>' + x.y + ' years in the job. ' + (x.open ? 'Call this week.' : 'Write first, then call.') + '</p>'; },
    course: function (x) { return '<div class="fd-vid" aria-hidden="true">' + icon('play', 26) + '<span class="num">' + Math.max(1, Math.round(x.min * x.p / 100)) + ':00 of ' + x.min + ':00</span></div><h2>' + esc(x.t) + '</h2><p class="fd-m">' + (x.p >= 100 ? 'Done' : x.p ? x.p + '% done' : 'Not started') + '</p><ol>' + x.body.slice(0, 6).map(function (b) { return '<li>' + esc(phrase(b, 80)) + '</li>'; }).join('') + '</ol>'; },
    desk: function (x) { var n = { Received: 1, 'In review': 2, 'Question for you': 2, Approved: 3 }[x.s]; return '<h2 class="num">' + esc(x.t) + '</h2><p class="fd-m">' + esc(x.sub) + '. For ' + esc(x.who) + '</p><ul class="fd-tl">' + ['Sent by ' + ctx.person.name, 'Received', x.s === 'Question for you' ? 'Question: please send page 2 again' : 'In review', 'Answer'].map(function (s, i) { return '<li class="' + (i <= n ? 'is-past' : '') + '"><b>' + esc(s) + '</b><span class="num">' + (i <= n ? mdate(x.at + i * 36e5 * 5, true) : 'Open') + '</span></li>'; }).join('') + '</ul><div class="fd-up">' + gl('clip', 16) + '<span>' + x.pages + (x.pages === 1 ? ' page' : ' pages') + ' attached. Drop another file here</span></div>'; }
  };
  var FHEAD = { market: ['', 'Last', 'Today', ''], words: ['Keyword', 'Searches', 'A click', 'One year', 'Change'], desk: ['Number', 'What', 'Sent', 'State'] };
  APPS.find = {
    model: function (a) {
      var r = st.rec, key = (r ? r.ref + r.wf.id : '-') + a.name; if (a.mk === key) return a.md; a.mk = key;
      var seed = OS.hash(ctx.person.seed + key), R = OS.rng(seed), who = r ? r.party.value : ctx.person.name, out = [], i;
      if (FOUND[a.sub]) return (a.md = FOUND[a.sub](a, R, seed));
      if (a.sub === 'read') {
        ctx.wfs.slice(0, 6).forEach(function (e) { out.push({ t: 'How to: ' + low(e.wf.name), sub: e.wf.manual.steps.length + ' steps, updated ' + mdate(ctx.now - R.int(3, 200) * 864e5), body: e.wf.manual.steps, note: e.wf.trigger || '' }); });
        ctx.wfs.slice(0, 4).forEach(function (e) { var f = (e.wf.flows || [])[0]; if (f) out.push({ t: 'What belongs in a ' + low(f.doc), sub: 'Reference, 1 page', body: [f.what, 'It goes from ' + w0(f.from) + ' to ' + w0(f.to) + '.', 'Always quote the reference number.'], note: '' }); });
        if (!out.length) out.push({ t: 'Welcome to ' + ctx.company, sub: 'Start here', body: [ctx.world.org.summary], note: '' });
        return (a.md = { q: r ? low(r.title) : 'how to', rows: out });
      }
      var parts = String(who).split(' '), last = parts[parts.length - 1], places = ['Porto', 'Lisbon', 'Braga', 'Coimbra', 'Faro', 'Aveiro', 'Leiria'];
      for (i = 0; i < 7; i++) { var v = genVals(OS.hash(seed + 'f' + i)), hit = i === 0 ? who : i < 3 ? firstOf(v.name) + ' ' + last : v.name; out.push({ t: hit, sub: R.pick(places) + ', no. ' + R.int(100000, 999999), score: i === 0 ? 98 : i < 3 ? R.int(58, 81) : R.int(12, 45), date: mdate(ctx.now - R.int(1, 300) * 864e5), st: i === 0 ? 'Match' : i < 3 ? 'Similar' : 'No match' }); }
      return (a.md = { q: who, rows: out });
    },
    html: function (a) {
      var M = this.model(a), sel = a.v.sel != null && M.rows[a.v.sel] ? +a.v.sel : 0, x = M.rows[sel], read = a.sub === 'read', S = a.sub, H = FHEAD[S];
      if (FOUND[S]) return '<div class="fd fd--' + S + '"><header class="fd-top"><i class="ap-logo" aria-hidden="true">' + esc(initials2(nm(a))) + '</i><b>' + esc(nm(a)) + '</b>' + FTOP[S].map(function (t, i) { return '<span aria-hidden="true"' + (i ? '' : ' class="is-on"') + '>' + t + '</span>'; }).join('') + '<span class="ap-me" aria-hidden="true">' + av(ctx.person.name) + '</span></header>' +
        '<div class="fd-q"><span class="fd-in">' + icon('search', 14) + '<span class="fd-t"></span></span>' + (S === 'trip' ? '<span class="fd-x"><em>Leaves</em>' + esc(M.day) + '</span><span class="fd-x"><em>For</em>' + (M.sea ? 'One container' : 'One person') + '</span>' : '') + '<span class="fd-go">Search</span></div>' +
        '<div class="fd-body">' + (H ? '<div class="fd-l"><div class="fd-h" aria-hidden="true">' + H.map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div>' : '') + '<ul class="fd-r scroll" aria-label="Results">' + M.rows.map(function (r, i) { return '<li>' + btn('hit', i, 'fd-i' + (i === sel ? ' is-sel' : ''), FROW[S](r)) + '</li>'; }).join('') + '</ul>' + (H ? '</div>' : '') + '<article class="fd-d scroll">' + (x ? FTHS[S](x, M) : '') + '</article></div></div>';
      return '<div class="fd fd--' + a.sub + '"><header class="fd-top"><i class="ap-logo" aria-hidden="true">' + gl(read ? 'book' : 'globe', 13) + '</i><b>' + esc(nm(a)) + '</b><span aria-hidden="true">' + (read ? 'Articles' : 'Search') + '</span><span aria-hidden="true">' + (read ? 'Topics' : 'My requests') + '</span><span aria-hidden="true">Help</span><span class="ap-me">' + (read ? '' : '<span>Signed in for ' + esc(ctx.company) + '</span>') + '</span></header>' +
        '<div class="fd-q"><span class="fd-in">' + icon('search', 14) + '<span class="fd-t"></span></span><span class="fd-go">Search</span></div><div class="fd-body"><ul class="fd-r scroll" aria-label="Results">' + M.rows.map(function (r, i) {
          return '<li>' + btn('hit', i, 'fd-i' + (i === sel ? ' is-sel' : ''), '<b>' + esc(r.t) + '</b><span>' + esc(r.sub) + '</span>' + (read ? '' : '<em class="fd-s fd-s--' + (r.score > 90 ? 'y' : r.score > 50 ? 'm' : 'n') + '">' + r.st + ' ' + r.score + '%</em>')) + '</li>';
        }).join('') + '</ul><article class="fd-d scroll"><h2>' + esc(x.t) + '</h2><p class="fd-m">' + esc(x.sub) + '</p>' + (read ? (x.note ? '<p>' + esc(x.note) + '</p>' : '') + (x.body.length > 2 ? '<ol>' + x.body.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ol>' : x.body.map(function (b) { return '<p>' + esc(b) + '</p>'; }).join(''))
          : '<dl><div><dt>Result</dt><dd>' + esc(x.st) + ', ' + x.score + '%</dd></div><div><dt>Last update</dt><dd>' + esc(x.date) + '</dd></div><div><dt>Requested for</dt><dd class="num">' + esc(st.rec ? st.rec.ref : '') + '</dd></div><div><dt>Requested by</dt><dd>' + esc(ctx.person.name) + '</dd></div></dl><p>' + (x.score > 90 ? 'The entry matches in name, place and number. An extract can be added to the file.' : x.score > 50 ? 'The family name matches, the rest does not. Check the date of birth or the company number.' : 'This entry has nothing to do with the request.') + '</p>') + '</article></div></div>';
    },
    mount: function (a, d) { d.t = q('.fd-t', d.el); d.li = qa('.fd-i', d.el); d.box = q('.fd-r', d.el); d.in = q('.fd-in', d.el); },
    paint: function (a, s) {
      var d = a.dom, on = s.here && s.act === 'look', u = on && !s.ai ? s.u : 1, n = d.li.length, at = on && !s.ai && u > 0.3 ? Math.min(n - 1, Math.floor((u - 0.3) / 0.7 * n)) : -1;
      setTxt(d.t, typed(this.model(a).q, u / 0.25)); d.li.forEach(function (x, i) { setCls(x, 'is-off', on && !s.ai && u < 0.3); setCls(x, 'is-read', i === at); });
      if (at >= 0) ensureVisible(d.box, d.li[at], 6);
      return on ? (at >= 0 ? d.li[at] : d.in) : null;
    },
    click: function (a, act, k) { a.v.sel = k; redraw(a, '[data-act="hit"][data-k="' + k + '"]', '.fd-r'); }
  };

  /* ---------- phone work: the desk of somebody who takes calls, recordings with a score sheet, customer chats, a dealer's lines ----------
     TALKS: q = why people call (reason | kind), t = one talk (C customer, A our person), r = two answers that fit next, w = how a call ends, k = what the screen knows; by company or company.department */
  var TALKS = {
    insurance: { q: ['Premium went up by €64|Renewal', 'Second reminder, already paid|Billing', 'Needs proof of insurance today|Certificate', 'Wants to add a driver|Change', 'When does the adjuster come?|Claim', 'Sold the car, wants to cancel|Cancellation', 'Moves to Leiria on the 1st|New address'], t: ['C|My renewal is €64 more than last year. No claim, nothing.', 'A|I understand. Is it the house or the car?', 'C|The house.', 'A|I see it. The building sum went up with the building costs, that is €41. The rest is the storm cover.', 'C|Can I take the storm cover out?', 'A|You can, but then the roof is not covered in a storm. With a higher deductible you save €38 and keep it.', 'C|Tell me more about the deductible.'], r: ['With €500 instead of €250 you pay €574 a year.', 'I can send you both versions by email.'], w: ['Explained', 'Policy changed', 'Callback', 'Sent to Claims', 'Complaint'], k: ['Policy|Home, since 2017', 'Premium|€612 a year', 'Open claims|None', 'Paid by|Direct debit'] },
    'insurance.claims': { q: ['Water through the ceiling|Home, urgent', 'Car hit in a parking lot|Motor', 'Hail on the roof|Storm', 'Bike stolen at the station|Contents', 'Asks for the claim number|Open claim', 'Glass door broken|Home', 'Needs a tow truck|Motor, urgent'], t: ['C|There is water coming through the kitchen ceiling!', 'A|First of all: is the main valve closed?', 'C|Yes, my neighbor closed it ten minutes ago.', 'A|Good. Switch off the power in the kitchen and take photos before you move anything.', 'C|Done. I have about ten photos.', 'A|A drying company can be there between four and six. Is somebody at home?', 'C|I am here all day.'], r: ['The company calls you before it comes.', 'The claim number comes by text message.'], w: ['Claim opened', 'Help sent', 'Not covered', 'Callback', 'Wrong team'], k: ['Policy|Home and contents', 'Deductible|€250', 'Water damage|Covered', 'Earlier claims|1, in 2021'] },
    'insurance.distribution': { q: ['Quote for a new car|Motor', 'Moves house on the 1st|Home', 'Compares two offers|Life', 'Wants to pay monthly|Billing', 'Cover for a small shop|Business', 'Baby on the way|Life', 'Wants to sign today|Motor'], t: ['C|I pick up the new car on Friday. What does it cost with you?', 'A|Who else will drive it?', 'C|My daughter. She is nineteen.', 'A|With her it is €684 a year, without her €512.', 'C|That is a lot for one name.', 'A|It goes down to €598 after a year without a claim.', 'C|Send me both. I decide tonight.'], r: ['Both offers are valid for 14 days.', 'I call you tomorrow at ten.'], w: ['Quote sent', 'Sold', 'Callback', 'Too expensive', 'Not insurable'], k: ['Customer|Since 2019', 'Policies|Home, motor', 'Renewal|Mar 1', 'Claims|None in four years'] },
    'insurance.it': { q: ['Mail on the phone stopped|Account', 'Printer on floor 2|Hardware', 'Claims system is slow|Program', 'New laptop is not here|Order', 'No sound in calls|Headset', 'File deleted by mistake|Files', 'Needs access to a folder|Access'], t: ['C|I changed my password and now the mail on my phone is dead.', 'A|Does the laptop work?', 'C|The laptop is fine.', 'A|Then the phone still has the old password. Open the settings, then accounts.', 'C|Found it. It asks me for it.', 'A|Type the new one and wait ten seconds.', 'C|Now they are all coming in. Thank you!'], r: ['I close the ticket then.', 'The tablet needs the new one too, if you have one.'], w: ['Solved on the call', 'Ticket opened', 'Second line', 'Callback', 'No answer'], k: ['Device|Laptop, 2 years old', 'System|Up to date', 'Place|Floor 2', 'Open tickets|1'] },
    bank: { q: ['Card refused in Madrid|Cards', 'Transfer has not arrived|Payments', 'Login code does not come|App', 'A fee of €7.50|Accounts', 'Lost the wallet|Cards, urgent', 'New address|Personal data', 'Wants a higher limit|Cards'], t: ['C|I am in Madrid and my card was refused. Twice.', 'A|I am sorry. What did you want to pay?', 'C|The hotel, €480.', 'A|I see both tries. Your daily limit is €400, that is the reason.', 'C|Can you raise it? They are waiting for me.', 'A|Yes. Please confirm €1,000 until midnight in the app.', 'C|Confirmed. Now it works!'], r: ['The limit goes back to €400 at midnight.', 'You can change it yourself in the app, under Cards.'], w: ['Solved', 'Card replaced', 'Back office', 'Complaint', 'Fraud case'], k: ['Customer|Since 2011', 'Account|Everyday', 'Cards|2 active', 'Last login|Today, 08:12'] },
    'bank.risk': { q: ['Transfer on hold, €4,800|Transfer', 'Two payments at night|Card', 'Login from a new phone|App', 'Got a call from "the bank"|Scam', 'Card copied at a station|Card', 'Did not order anything|Online', 'Wants the money back|Recall'], t: ['A|We stopped a transfer of €4,800. Did you order it?', 'C|Yes. Somebody from the bank called and said my account is not safe.', 'A|That was not us. We never ask you to move money.', 'C|But he knew my name and my card number.', 'A|They buy these lists. Did you give him a code?', 'C|One, from the text message.', 'A|I block the access now. Your money is still here.'], r: ['You get a new card in three days.', 'Please report it to the police. I send you the form.'], w: ['Stopped in time', 'Customer ordered it', 'Card replaced', 'Police report', 'Money recalled'], k: ['Alert|First payment to this name', 'Amount|€4,800', 'Phone|New since 08:40', 'Risk|91 of 100'] },
    hospital: { q: ['What are the €85 for?|Bill', 'Insurance has changed|Record', 'Wants to pay in parts|Payment plan', 'Approval for the MRI|Authorization', 'Moves the appointment|Schedule', 'Bill came twice|Bill', 'Receipt for the tax office|Receipt'], t: ['C|I got a bill for €85, but my insurance pays everything.', 'A|Let me look. It is for the visit on the 4th, right?', 'C|Yes, with my knee.', 'A|Your insurer paid €340. The €85 are the part that your plan leaves to you.', 'C|Nobody told me that.', 'A|I am sorry. You can pay in three parts, without interest.', 'C|Then three parts, please.'], r: ['The first part is due on the 15th.', 'You get the plan by email today.'], w: ['Explained', 'Payment plan', 'Sent to the insurer', 'Bill corrected', 'Callback'], k: ['Visit|Orthopedics, the 4th', 'Billed|€425', 'Insurer paid|€340', 'Open|€85'] },
    software: { q: ['Approval mails do not come|Workflow', 'Calendar does not sync|Connection', 'Cannot sign in|Access', 'Needs an old invoice|Billing', 'Slow since this morning|Speed', 'How do I copy a workflow?|Question', 'Export has strange letters|Export'], t: ['C|Since yesterday nobody here gets the approval mails.', 'A|For all workflows or for one?', 'C|Only purchase orders.', 'A|I see it: step two has no person any more. Somebody left your company?', 'C|Oh. Yes, on Friday.', 'A|Choose a new person there, then the 14 waiting ones go out at once.', 'C|They are coming in. Great!'], r: ['You can also name a deputy, then it does not happen again.', 'I send you the two steps by email.'], w: ['Solved', 'Bug reported', 'Wish noted', 'Waiting for customer', 'Second line'], k: ['Plan|Business, 240 seats', 'Customer|Since March 2023', 'Open tickets|2', 'Role|Office manager'] },
    'software.sales': { q: ['First talk, 240 seats|Logistics', 'Demo for the finance team|Food', 'Price and contract|Energy', 'Second demo with IT|Hospital group', 'Why they left the old tool|Building', 'Renewal, 90 seats|Agency', 'Security questions|Bank'], t: ['A|What happens today when somebody wants to buy something?', 'C|They write me an email. And then I forget it.', 'A|How many is that in a week?', 'C|Forty, maybe fifty. One was late last month and we paid a fee.', 'A|How much was the fee?', 'C|€1,200. My boss still talks about it.', 'A|Let me show you how that one would look here.'], r: [], w: [], k: ['Deal|€31,200 a year', 'Stage|Demo', 'Decides|Head of finance', 'Next|Test for two weeks'] },
    retailer: { q: ['Lamp arrived with a bent foot|Damage', 'Where is my sofa?|Delivery', 'Wrong color|Return', 'Voucher does not work|Payment', 'Change the address|Order', 'Refund is not here yet|Refund', 'Does the rug fit under a bed?|Question'], t: ['C|The lamp came today and the foot is bent.', 'A|Oh no. Can you send me a photo with the link I just sent?', 'C|Sent. You see it in the second one.', 'A|Yes, clearly. A new one leaves tonight and is with you on Thursday.', 'C|Do I have to send the old one back?', 'A|No. And you do not pay anything.', 'C|That was easy. Thank you.'], r: ['You get the tracking link tonight.', 'Keep the bulb, the new lamp comes without one.'], w: ['New item sent', 'Refund', 'Return label', 'Carrier asked', 'Answered'], k: ['Order|3 items, €214', 'Delivered|Today, 11:20', 'Customer|Since 2020', 'Returns|1 of 9 orders'] },
    logistics: { q: ['Where are my 12 pallets?|Tracking', 'Two boxes missing|Shortage', 'Can you come on Friday?|Slot', 'Needs the signed paper|Proof', 'Pallet is damaged|Claim', 'Add 40 pieces|Order', 'Price for Vigo|Quote'], t: ['C|We expect 12 pallets and the gate is still empty.', 'A|One moment. The truck left us at 9:40 and is near Pombal.', 'C|So when is it here?', 'A|At 13:20. There was an accident on the A1.', 'C|Our dock closes at 14:00.', 'A|That fits. The driver calls you half an hour before.', 'C|Good, then two people stay here.'], r: ['I send you the live link.', 'Should the driver use gate B?'], w: ['Answered', 'New slot', 'Claim opened', 'Control desk', 'Callback'], k: ['Service|Next day', 'On time|96.1% this month', 'Open orders|7', 'Goods in|Until 14:00'] },
    'logistics.control': { q: ['Gate says no slot|Truck 172', 'Stuck before the bridge|Truck 214', 'Flat tire, A1, km 148|Truck 331', 'Free truck for Porto tonight?|Carrier', 'Four hours left|Truck 088', 'Trailer shows 7 degrees|Truck 152', 'Empty in Setúbal|Carrier'], t: ['C|I am at the gate and they have no slot for me.', 'A|Which number do they see?', 'C|L-4127.', 'A|That is the old load. Show them L-4172, door 7.', 'C|One second. Yes, now they open.', 'A|Good. How are your hours?', 'C|Four left. Enough for the way back.'], r: ['I tell the customer that you are in.', 'The next load is at 17:30 in Porto.'], w: ['Solved', 'New slot', 'New truck', 'Customer informed', 'Carrier pays'], k: ['Load|L-4172, 22 pallets', 'Hours left|4:05', 'Next stop|Porto, 17:30', 'Trailer|Cooled, 4 degrees'] },
    carrental: { q: ['Charged €62 for fuel|Invoice', 'Comes two hours later|Return', 'Car does not start|Breakdown, urgent', 'Wants a larger car|Booking', 'Child seat is missing|Booking', 'Fine from Spain|Fines', 'Deposit still blocked|Payment'], t: ['C|You charged me €62 for fuel. But I filled the tank.', 'A|I check it. Do you have the receipt from the station?', 'C|Yes, from 8:50, right before the airport.', 'A|What does it say?', 'C|27 liters, €48.20.', 'A|Thank you. Our photo shows it full too. I take the charge off.', 'C|When do I get it back?'], r: ['In three to five days, on the same card.', 'You get a new invoice by email.'], w: ['Refund', 'Explained', 'Booking changed', 'Help sent', 'Complaint'], k: ['Booking|Compact, 4 days', 'Returned|09:14, one day ago', 'Fuel|8 of 8', 'Deposit|€300, released'] }
  };
  var MARKS = { sales: ['Asked before showing', 'Customer talked more', 'Price after the value', 'Next meeting agreed', 'Knows who decides', 'Notes in the deal'], rules: ['Said who is calling', 'Said that it is recorded', 'Asked what is needed', 'Explained what is not covered', 'No pressure', 'Named the 14 days to cancel'], all: ['Greeting and name', 'Checked who is calling', 'Let the customer finish', 'Right answer', 'Next step is clear', 'Notes in the record'] };
  function talkOf() { var o = ctx.world.org.id, d = ctx.dept ? ctx.dept.id : ''; if (o === 'insurance' && d === 'risk_legal') d = 'distribution'; return TALKS[o + '.' + d] || TALKS[o] || TALKS.insurance; }
  function telOf(n) { return '+351 9' + (10 + OS.hash(n) % 26) + ' ' + (100 + OS.hash(n + 1) % 899) + ' ' + (100 + OS.hash(n + 2) % 899); }
  function phTop(a, mid) { return '<header class="ph-top"><i class="ap-logo" aria-hidden="true">' + gl(a.sub === 'chats' ? 'chat' : 'phone', 12) + '</i><b>' + esc(nm(a)) + '</b>' + mid + '<span class="ap-me">' + av(ctx.person.name) + '</span></header>'; }
  APPS.phone = {
    html: function (a) {
      var T = talkOf(), Q = ctx.queue.slice(0, 7), from = Math.max(0, st.item) % Math.max(1, Q.length), cur = a.v.sel != null ? +a.v.sel : 0, it = (Q = Q.slice(from).concat(Q.slice(0, from)))[cur] || ctx.queue[0], v = it ? it.vals : genVals(1), why = T.q[cur % T.q.length].split('|'), L = T.t.map(function (x) { return [x.charAt(0), x.slice(2)]; }), R = OS.rng(OS.hash(ctx.person.seed + '|tel')), hold = !!a.v.hold, mute = !!a.v.mute, same = cur === 0;
      if (a.sub === 'deal') return this.deal(a);
      if (a.sub === 'rec') return this.rec(a, T, L);
      if (!same) L = [[T.t[0].charAt(0) === 'A' ? 'A' : 'C', why[0] + '.'], ['A', 'I open your file. One moment, please.']];
      var facts = '<dl class="ph-k">' + T.k.map(function (x) { x = x.split('|'); return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + (it ? '<div><dt>Record</dt><dd class="num">' + esc(it.ref) + '</dd></div>' : '') + '</dl>';
      var waits = Q.map(function (x, i) { return 415 - i * 52 - R.int(0, 30); });
      if (a.sub === 'chats') return '<div class="ph ph--ch">' + phTop(a, '<span class="ph-av"><i></i>Available</span><span class="ph-m num">3 of 4 chats</span>') + '<div class="ph-w"><section class="ph-q"><header><b>My chats</b></header><ul class="scroll">' + Q.map(function (x, i) { var y = T.q[i % T.q.length].split('|'); return (i === 3 ? '<li class="ph-sep">Waiting</li>' : '') + '<li>' + btn('call', i, 'ph-i' + (i === cur ? ' is-on' : ''), av(x.vals.name, 'av--s') + '<b>' + esc(x.vals.name) + '</b><span>' + esc(y[0]) + '</span><em class="num">' + (i < 3 ? hhmm(new Date(ctx.now - (i * 4 + 1) * 6e4)) : (i - 2) + ' min') + '</em>') + '</li>'; }).join('') + '</ul></section>' +
        '<section class="ph-tk"><header>' + av(v.name) + '<b>' + esc(v.name) + '</b><span>' + esc(why[1]) + ', from the ' + (cur % 2 ? 'website' : 'app') + '</span></header><ol class="ph-l ph-l--b scroll">' + L.map(function (x, i) { return '<li class="' + (x[0] === 'A' ? 'is-me' : '') + '"><p>' + esc(x[1]) + '</p><em class="num">' + hhmm(new Date(ctx.now - (L.length - i) * 5e4)) + '</em></li>'; }).join('') + '</ol><div class="ph-sg"><em>Suggested</em>' + T.r.map(function (x, i) { return btn('sug', i, a.v.sug === String(i) ? 'is-on' : '', esc(x)); }).join('') + '</div><p class="ph-note ph-note--c"></p></section>' +
        '<section class="ph-r scroll"><h3>Customer</h3>' + facts + '<h3>Close the chat as</h3><div class="ph-wr">' + T.w.map(function (x, i) { return btn('wrap', i, a.v.wrap === String(i) ? 'is-on' : '', esc(x), ' aria-pressed="' + (a.v.wrap === String(i)) + '"'); }).join('') + '</div></section></div></div>';
      return '<div class="ph">' + phTop(a, '<span class="ph-av is-busy"><i></i>' + (hold ? 'On hold' : 'On a call') + '</span><span class="ph-m num">' + (18 + ctx.person.seed % 17) + ' calls today</span><span class="ph-m num">4:' + pad(3 + ctx.person.seed % 50) + ' on average</span>') + '<div class="ph-w"><section class="ph-q"><header><b>Waiting</b><span class="num">' + (Q.length - 1) + '</span></header><ul class="scroll">' + Q.map(function (x, i) { var y = T.q[i % T.q.length].split('|'), u = /urgent/.test(y[1]); return '<li>' + btn('call', i, 'ph-i' + (i === cur ? ' is-on' : '') + (u ? ' is-hot' : ''), av(x.vals.name, 'av--s') + '<b>' + esc(x.vals.name) + '</b><span>' + esc(y[0]) + '</span><em class="num">' + (i === cur ? 'Now' : Math.floor(waits[i] / 60) + ':' + pad(waits[i] % 60)) + '</em>') + '</li>'; }).join('') + '</ul></section>' +
        '<section class="ph-tk"><header class="ph-now">' + av(v.name, 'av--l') + '<div><b class="ph-n">' + esc(v.name) + '</b><span class="num">' + telOf(v.name) + '</span></div><span class="ph-ok">' + gl('check', 11) + 'Checked</span><b class="ph-t num">2:14</b></header><div class="ph-b">' + btn('mute', '1', mute ? 'is-on' : '', gl('mic', 15) + '<span>Mute</span>', ' aria-pressed="' + mute + '"') + btn('hold', '1', hold ? 'is-on' : '', gl('pause', 15) + '<span>Hold</span>', ' aria-pressed="' + hold + '"') + '<span aria-hidden="true">' + gl('swap', 15) + '<span>Transfer</span></span><span class="ph-end" aria-hidden="true">' + gl('phone', 15) + '<span>End</span></span></div><h3 class="ph-h3">' + esc(why[0]) + ' <em>' + esc(why[1]) + '</em></h3><ol class="ph-l scroll">' + L.map(function (x, i) { return '<li class="' + (x[0] === 'A' ? 'is-me' : '') + '"><em class="num">' + Math.floor((8 + i * 19) / 60) + ':' + pad((8 + i * 19) % 60) + '</em><b>' + (x[0] === 'A' ? 'You' : esc(v.name.split(' ')[0])) + '</b><p>' + esc(x[1]) + '</p></li>'; }).join('') + '</ol></section>' +
        '<section class="ph-r scroll"><h3>What we know</h3>' + facts + '<h3>Notes</h3><p class="ph-note"></p><h3>The call ends as</h3><div class="ph-wr">' + T.w.map(function (x, i) { return btn('wrap', i, a.v.wrap === String(i) ? 'is-on' : '', esc(x), ' aria-pressed="' + (a.v.wrap === String(i)) + '"'); }).join('') + '</div><h3>Earlier</h3><ul class="ph-h"><li><b>' + mdate(ctx.now - 9 * 864e5) + '</b> Call, 4 min</li><li><b>' + mdate(ctx.now - 44 * 864e5) + '</b> Email, answered</li></ul></section></div></div>';
    },
    /* a recording: two voices as waves, the text beside it, points for every item of the score sheet */
    rec: function (a, T, L) {
      var tm = ctx.circle.reports.concat(ctx.circle.peers, [ctx.person]).slice(0, 6), at = a.v.at != null ? +a.v.at : 3, sel = a.v.sel != null ? +a.v.sel : 0, d = ctx.dept ? ctx.dept.id : '', M = MARKS[d === 'sales' ? 'sales' : d === 'risk_legal' ? 'rules' : 'all'], R = OS.rng(OS.hash(ctx.person.seed + '|rec' + sel)), len = [252, 386, 174, 431, 208, 297, 342][sel % 7], n = L.length, w = '', sc = 0, i;
      for (i = 0; i < 150; i++) { var l = Math.min(n - 1, Math.floor(i / 150 * n)), me = L[l][0] === 'A', h = (i % (150 / n) < 1.5 ? 1 : 3 + R.int(0, 13)); w += '<path class="' + (me ? 'a' : 'c') + (i / 150 <= (at + 0.5) / n ? ' on' : '') + '" d="M' + (i * 4 + 2) + ' ' + ((me ? 20 : 58) - h) + 'v' + 2 * h + '"/>'; }
      var P = M.map(function (m, k) { var ok = (OS.hash(ctx.person.seed + '|' + sel + '|' + m) % 10) > (k === 4 ? 5 : 1); sc += ok ? [15, 15, 15, 25, 15, 15][k] : 0; return [m, ok, [15, 15, 15, 25, 15, 15][k]]; });
      return '<div class="ph ph--rec">' + phTop(a, '<span class="ph-m">' + (d === 'sales' ? 'My talks' : 'To listen to') + '</span><span class="ph-m num">5 of 12 this week</span>') + '<div class="ph-w"><section class="ph-q"><header><b>Recordings</b></header><ul class="scroll">' + T.q.map(function (x, k) { var y = x.split('|'), p = tm[k % tm.length], ln = [252, 386, 174, 431, 208, 297, 342][k]; return '<li>' + btn('call', k, 'ph-i' + (k === sel ? ' is-on' : ''), av(p.name, 'av--s') + '<b>' + esc(y[0]) + '</b><span>' + esc(p.name) + ', ' + mdate(ctx.now - (k + 1) * 0.7 * 864e5) + '</span><em class="num">' + Math.floor(ln / 60) + ':' + pad(ln % 60) + '</em>') + '</li>'; }).join('') + '</ul></section>' +
        '<section class="ph-tk"><h3 class="ph-h3">' + esc(T.q[sel % 7].split('|')[0]) + ' <em>' + esc(T.q[sel % 7].split('|')[1]) + '</em></h3><div class="ph-wv"><svg viewBox="0 0 600 78" preserveAspectRatio="none" aria-hidden="true">' + w + '</svg><p class="num"><span>' + esc((d === 'sales' ? ctx.person : tm[sel % tm.length]).name.split(' ')[0]) + '</span><b class="ph-t">' + Math.floor(len * (at + 0.5) / n / 60) + ':' + pad(Math.floor(len * (at + 0.5) / n) % 60) + '</b><span>of ' + Math.floor(len / 60) + ':' + pad(len % 60) + '</span></p></div><ol class="ph-l scroll">' + L.map(function (x, k) { return '<li class="' + (x[0] === 'A' ? 'is-me' : '') + (k === at ? ' is-at' : '') + '">' + btn('at', k, '', '<em class="num">' + Math.floor(len * k / n / 60) + ':' + pad(Math.floor(len * k / n) % 60) + '</em><b>' + (x[0] === 'A' ? 'Us' : 'Customer') + '</b><span>' + esc(x[1]) + '</span>') + '</li>'; }).join('') + '</ol></section>' +
        '<section class="ph-r scroll"><h3>Score <b class="ph-sc num">' + sc + '</b></h3><ul class="ph-p">' + P.map(function (p) { return '<li class="' + (p[1] ? 'is-y' : 'is-n') + '">' + gl(p[1] ? 'check' : 'x', 11) + '<span>' + p[0] + '</span><b class="num">' + (p[1] ? p[2] : 0) + ' of ' + p[2] + '</b></li>'; }).join('') + '</ul><h3>Comment</h3><p class="ph-note"></p></section></div></div>';
    },
    /* a dealer: direct lines to other banks, prices, the written deal */
    deal: function (a) {
      var N = ['Harbor Trust', 'Lindau Bank', 'Rhone Credit', 'Polder Bank', 'Tagus Credit', 'Vigo Savings', 'Skerry Bank', 'Broker desk 1', 'Broker desk 2', 'Back office', 'Risk desk', 'Branch sales'], sel = a.v.sel != null ? +a.v.sel : 3, R = OS.rng(OS.hash('deal' + ctx.person.seed)), P = [['EUR/USD', 1.0842, 4, 0.0003], ['EUR/GBP', 0.8412, 4, 0.0003], ['EUR/CHF', 0.9418, 4, 0.0004], ['EUR 1 week', 2.36, 2, 0.04], ['EUR 1 month', 2.41, 2, 0.04], ['EUR 3 months', 2.38, 2, 0.04]], px = '1.0845', mio = [5, 3, 10, 2][sel % 4];
      return '<div class="ph ph--deal">' + phTop(a, '<span class="ph-av is-busy"><i></i>Line ' + (sel + 1) + '</span><span class="ph-m num">11 deals today</span>') + '<div class="ph-w"><section class="ph-g">' + N.map(function (n, i) { return btn('call', i, (i === sel ? 'is-on' : '') + (i === 6 ? ' is-ring' : ''), '<em class="num">' + (i + 1) + '</em><b>' + n + '</b><span>' + (i === sel ? 'Talking' : i === 6 ? 'Ringing' : i === 7 ? 'Loudspeaker' : 'Free') + '</span>'); }).join('') + '</section><section class="ph-tk"><table class="ph-px"><thead><tr><th>Market</th><th>We buy</th><th>We sell</th><th>Today</th></tr></thead><tbody>' + P.map(function (p) { var c = R.int(-9, 9); return '<tr><td>' + p[0] + '</td><td class="num b">' + p[1].toFixed(p[2]) + '</td><td class="num s">' + (p[1] + p[3]).toFixed(p[2]) + '</td><td class="num ' + (c < 0 ? 'dn' : 'up') + '">' + (c < 0 ? '' : '+') + (p[2] === 4 ? (c * 0.0004).toFixed(4) : (c / 100).toFixed(2)) + '</td></tr>'; }).join('') + '</tbody></table><ol class="ph-l scroll">' + [['C', 'eur usd in ' + mio + ' please'], ['A', '1.0842 / ' + px], ['C', 'buy'], ['A', 'done, you buy ' + mio + ' million eur at ' + px + ', value in two days'], ['C', 'agreed, thanks and bye']].map(function (x, i) { return '<li class="' + (x[0] === 'A' ? 'is-me' : '') + '"><em class="num">' + hhmm(new Date(ctx.now - (6 - i) * 2e4)) + '</em><b>' + (x[0] === 'A' ? 'You' : N[sel]) + '</b><p>' + x[1] + '</p></li>'; }).join('') + '</ol></section><section class="ph-r scroll"><h3>My position</h3><dl class="ph-k">' + [['USD', '-5.4 million'], ['GBP', '1.2 million'], ['CHF', '0.3 million'], ['Limit used', '38%'], ['Result today', '+€14,200']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd class="num">' + x[1] + '</dd></div>'; }).join('') + '</dl><h3>Note</h3><p class="ph-note"></p><b class="ph-t num">2:14</b></section></div></div>';
    },
    mount: function (a, d) { d.t = q('.ph-t', d.el); d.note = q('.ph-note', d.el); d.li = qa('.ph-l li', d.el); },
    paint: function (a, s) {
      var d = a.dom, on = s.here && s.act === 'talk', sec = on ? Math.round((s.ai ? 1 : s.t) * 214) : 134, n = d.li.length, T = talkOf();
      if (a.sub !== 'rec') setTxt(d.t, Math.floor(sec / 60) + ':' + pad(sec % 60));
      setTxt(d.note, on && s.row ? typed(cap(low(s.row.text)) + '.', s.u) : a.sub === 'chats' ? (a.v.sug != null ? T.r[+a.v.sug] : 'Write an answer') : a.sub === 'rec' ? 'Calm voice, good questions. The next step came late.' : a.sub === 'deal' ? 'Two sellers waiting above ' + '1.0850.' : 'Checked name and birthday. ' + T.w[0] + '.'); setCls(d.note, 'is-typing', on); setCls(d.note, 'is-hint', a.sub === 'chats' && !on && a.v.sug == null);
      d.li.forEach(function (x, i) { x.classList.toggle('is-off', a.sub !== 'rec' && on && !s.ai && i > Math.floor(s.u * n)); });
      return on ? d.note : null;
    },
    click: function (a, act, k) { if (act === 'call') { a.v.sel = k; a.v.hold = false; delete a.v.at; delete a.v.sug; delete a.v.wrap; } else if (act === 'at' || act === 'sug' || act === 'wrap') a.v[act] = a.v[act] === k && act !== 'at' ? null : k; else a.v[act] = !a.v[act]; redraw(a, '[data-act="' + act + '"][data-k="' + k + '"]', act === 'call' ? '.ph-q ul' : '.ph-r'); }
  };

  /* ---------- board: cards in columns, or the tiles of beds, rooms, doors and cars ---------- */
  var SLOT = { hospital: [['Bed', 201], ['OR', 1]], logistics: [['Door', 1], ['Load', 410]], carrental: [['Bay', 1], ['Row', 1]], manufacturer: [['Line', 1], ['Cell', 1]] };
  /* what stands on the agenda of the board of each company (title | Decide or Inform | pages); plans with lanes (lane: thing | start month | months | 0 done, 1 running, 2 planned, 3 late); lists with a score */
  var AGENDA = {
    insurance: ['Reinsurance for next year|Decide|18', 'Storm in the north, costs|Inform|7', 'New motor price from March|Decide|12'], bank: ['Dividend and capital plan|Decide|16', 'Visit of the regulator|Inform|8', 'Close two branches|Decide|11'], hospital: ['Open ward 2C|Decide|9', 'Falls and infections|Inform|12', 'New CT scanner, €1.4M|Decide|15'], software: ['Plan for three years|Decide|24', 'Outage on Tuesday|Inform|5', 'Office in Madrid|Decide|8'], lawfirm: ['New partners|Decide|10', 'Fixed fees for the hospital group|Inform|6', 'Office lease until 2034|Decide|13'],
    consulting: ['Shares of the partners|Decide|9', 'Grocery group, state of the work|Inform|7', 'Team in Porto|Decide|11'], manufacturer: ['Second foundry for castings|Decide|12', 'Accident in October|Inform|6', 'Line for small pumps, €6.2M|Decide|19'], retailer: ['Four new stores|Decide|14', 'Stock before the season|Inform|8', 'New partner for home delivery|Decide|10'], logistics: ['Night shift at site South|Decide|9', 'Contract with the electronics customer|Inform|12', '40 electric vans|Decide|17'], carrental: ['1,200 cars for the summer|Decide|16', 'Contract with the airline|Inform|7', 'Close the station in Braga|Decide|6']
  }, ROADS = {
    retailer: ['Mail:Winter sale|0|1.5|0;Spring lamps|2.1|1.3|1;Garden start|4|1.5|2', 'Stores:Winter windows|0|1.9|0;Spring wall|2.2|2|1;Garden corner|4.4|1.4|2', 'Social:Five living rooms|0.4|1.5|0;Before and after|2|2.4|1;Ask the gardener|4.6|1.3|2', 'Online ads:Sale|0.2|1.6|0;Lamps and rugs|2|2.1|3;Garden furniture|4.2|1.6|2', 'Print:Winter catalog|0|1.2|0;Spring catalog|1.6|1.5|1'],
    consulting: ['Line 2:Film the change|0|0.9|0;Tools on the wagon|0.95|0.9|0;One way for every crew|1.9|1.6|1;Handover|3.6|1|2', 'Purchasing:All suppliers|0|0.9|0;Offers for castings|1|1.5|3;New contracts|2.6|1.8|2', 'Warehouse:Count all bins|0.3|1|0;Fast parts to the front|1.4|1.7|1;Fewer walks|3.2|1.4|2', 'People:Training of 14 leaders|0.5|2.9|1;They train the others|3.6|1.9|2'],
    manufacturer: ['Pump control:Release 3.1|0|1.2|0;Sleep mode|1.25|1.5|1;Learns the night flow|3.2|2.2|2', 'Drive:Softer start|0|1.8|1;Smaller board|1.9|2.4|2', 'Service app:Read faults by phone|0.4|1.9|3;Parts list from a photo|2.6|2.2|2', 'Approvals:Noise test|0.6|1|0;Drinking water|1.8|1.6|1;Explosion proof|3.6|2|2'],
    carrental: ['Booking:Pay by phone|0|1.4|0;Price calendar|1.5|1.6|1;Group bookings|3.4|1.8|2', 'App:The phone is the key|0.2|2.5|3;Photos at return|2.9|1.6|2', 'Counter:Sign on the tablet|0|1.3|0;Fewer questions|1.4|1.4|1;Without a counter|3|2.4|2', 'Fleet:Fuel level from the car|0.6|1.8|1;Service by kilometers|2.6|2|2', 'Platform:New price service|0|1.9|1;Old system off|3.8|1.6|2']
  }, GRIDS = {
    prio: { nav: ['Features', 'Notes', 'Plan'], bar: ['214|notes from customers this month', '31|features on the list', '6|planned until spring'], h: ['Feature', 'Asked by', 'Worth', 'Work', 'Score', 'Release'], r: ['Say yes from the phone|41 customers|High|3 weeks|%92|January', 'Deputy when somebody is away|37 customers|High|2 weeks|%88|January', 'Budget next to every request|29 customers|High|5 weeks|%74|February', 'Ask back without saying no|26 customers|Middle|1 week|%71|February', 'Copy a workflow|22 customers|Middle|1 week|%66|February', 'Two people must agree|18 customers|High|4 weeks|%61|March', 'List for the auditor|17 customers|Middle|3 weeks|%55|March', 'Dark colors|15 customers|Low|2 weeks|%31|Not planned', 'Limits by department|11 customers|Middle|4 weeks|%48|March', 'Reminders in the chat|11 customers|Middle|2 weeks|%47|Later', 'Own logo in the mails|9 customers|Low|1 week|%29|Not planned', 'Import from a spreadsheet|8 customers|Middle|3 weeks|%38|Later'] },
    jobs: { nav: ['Open jobs', 'Candidates', 'Templates'], bar: ['7|jobs online', '118|people wrote this month', '31 days|until somebody signs'], h: ['Job', 'Place', 'Online since', 'Seen', 'Wrote', 'State'], r: ['Welder, evening shift|Hall 2|12 days|1,840|23|Interviews', 'Machinist, 5 axes|Hall 1|26 days|912|6|Few people', 'Electrician|Maintenance|8 days|1,104|14|Reading', 'Quality inspector|Laboratory|19 days|640|11|Interviews', 'Planner|Office|5 days|733|19|Reading', 'Service technician, north|On the road|33 days|588|4|Few people', 'Trainee, metal|Hall 1|41 days|2,310|41|Contract sent'] },
    ecr: { nav: ['Thursday', 'Open', 'Decided'], bar: ['Thursday, 14:00|next meeting', '8|changes to decide', '2|wait for a test'], h: ['Change', 'Part', 'Why', 'Cost', 'Old stock', 'Asked for'], r: ['ECR-2214|Impeller, size 65|Two points more at low flow|€18,400|Use up|Approve', 'ECR-2217|Housing, size 65|Second foundry|€42,000|Use up|Approve', 'ECR-2219|Shaft seal|Leaks at start|€6,100|Scrap 120|Approve', 'ECR-2220|Name plate|New address|€300|Scrap 40|Approve', 'ECR-2222|Control board|Part no longer made|€27,500|Last buy|Test first', 'ECR-2225|Bearing cover|Easier to open|€3,900|Use up|Talk', 'ECR-2226|Cable, 3 m|Customers ask for 5 m|€1,200|Use up|Talk', 'ECR-2229|Coating, drinking water|New rule from July|€88,000|Use up|Test first'] }
  };
  APPS.board = {
    cards: function (a) {
      if (a.cards) return a.cards;
      var R = OS.rng(OS.hash(ctx.person.seed + '|board|' + a.name)), team = [ctx.person].concat(ctx.circle.peers, ctx.circle.reports).slice(0, 7), out = [];
      ctx.queue.forEach(function (it, i) { out.push({ ref: it.ref, t: it.title, who: ctx.person.name, col: it.status === 'New' ? 0 : it.status === 'Waiting' ? 2 : it.status === 'Overdue' ? 1 : i % 4 === 3 ? 3 : 1, tag: it.status, k: i }); });
      ctx.wfs.slice(0, 5).forEach(function (e, j) { e.wf.manual.steps.slice(j % 2, j % 2 + 2).forEach(function (s) { out.push({ ref: refFor(ctx, { title: '', vals: genVals(OS.hash(s + a.name)) }, e), t: parseStep(s).label + ', ' + low(kindOf(e.wf)), who: R.pick(team).name, col: R.int(0, 3), tag: R.pick(['Small', 'Medium', 'Large']), k: -1 }); }); });
      return (a.cards = out.slice(0, 16));
    },
    html: function (a) {
      if (a.sub === 'slots') return this.slots(a);
      if (a.sub === 'papers' || a.sub === 'road') return this[a.sub](a);
      if (GRIDS[a.sub]) return this.grid(a);
      if (a.sub !== 'cards') return this.track(a);
      var C = this.cards(a), sel = a.v.sel, cur = sel != null ? C[sel] : null, cols = ['To do', 'In progress', 'Review', 'Done'];
      return appTop(a, ['Board', 'List', 'Timeline', 'Reports'], 'Filter cards') + '<div class="bd scroll">' + cols.map(function (c, i) { var l = C.map(function (x, n) { return [x, n]; }).filter(function (x) { return x[0].col === i; }); return '<section class="bd-c" data-col="' + i + '"><h3>' + c + ' <span class="num">' + l.length + '</span></h3><ul>' + l.map(function (x) { return '<li>' + btn('card', x[1], 'bd-k' + (String(x[1]) === String(sel) ? ' is-sel' : ''), '<span>' + esc(x[0].t) + '</span><em><b class="num">' + esc(x[0].ref) + '</b><i class="pl">' + esc(x[0].tag) + '</i>' + av(x[0].who, 'av--s') + '</em>') + '</li>'; }).join('') + '</ul></section>'; }).join('') + '</div>' +
        (cur ? '<div class="bd-d"><b class="num">' + esc(cur.ref) + '</b><span>' + esc(cur.t) + '</span><span>With ' + esc(cur.who) + '</span>' + (cur.k >= 0 ? btn('open', cur.k, 'li-fb', 'Open the record') : '') + (cur.col < 3 ? btn('next', sel, 'li-fb', 'Move to ' + low(cols[cur.col + 1])) : '') + '</div>' : '');
    },
    /* the papers for the next meeting of the board */
    papers: function (a) {
      var o = ctx.world.org.id, ex = ctx.world.people.filter(function (p) { return p.level === 'exec'; }), ceo = ex.filter(function (p) { return /chief executive|managing partner/i.test(p.title); })[0] || ex[0], cfo = ex.filter(function (p) { return /financ/i.test(p.title); })[0] || ex[1 % ex.length], ot = ex.filter(function (p) { return p !== ceo && p !== cfo; }).concat(ctx.world.people.filter(function (p) { return p.isHead && p.level !== 'exec'; })), sel = a.v.sel != null ? +a.v.sel : 3, A = (AGENDA[o] || AGENDA.bank).map(function (x) { return x.split('|'); }), T, d = function (n) { return new Date(ctx.now + n * 864e5); };
      T = [['09:00', 'Minutes of the last meeting', 'Chair', 'Decide', 6], ['09:05', 'Report of the management', ceo.name, 'Inform', 14], ['09:40', 'Figures of the quarter', cfo.name, 'Inform', 22], ['10:15', A[0][0], (ot[0] || cfo).name, A[0][1], +A[0][2]], ['10:50', A[1][0], (ot[1] || ceo).name, A[1][1], +A[1][2]], ['11:10', A[2][0], (ot[2] || cfo).name, A[2][1], +A[2][2]], ['11:45', 'Report of the audit committee', 'Committee chair', 'Inform', 9], ['12:05', 'Next meetings', 'Chair', 'Inform', 1]];
      var t = T[sel], pg = T.reduce(function (n, x) { return n + x[4]; }, 0), rd = [6, 14, 22, 0, 7, 0, 0, 1];
      return '<div class="bp"><header class="ds-top"><i class="ap-logo" aria-hidden="true">' + gl('file', 12) + '</i><b>' + esc(nm(a)) + '</b><span>' + esc(ctx.company) + '</span><span class="ap-me"><em>Confidential</em>' + av(ctx.person.name) + '</span></header><div class="bp-w"><nav class="bp-s scroll" aria-label="Meetings"><em>Coming</em>' + [['Audit committee', 9], ['Board meeting', 16], ['Board meeting', 77]].map(function (m, i) { return '<p class="' + (i === 1 ? 'is-on' : '') + '"><b>' + m[0] + '</b><span class="num">' + fmtDate(d(m[1])) + '</span></p>'; }).join('') + '<em>Past</em>' + [['Board meeting', -41], ['Pay committee', -52], ['Board meeting', -104]].map(function (m) { return '<p><b>' + m[0] + '</b><span class="num">' + fmtDate(d(m[1])) + '</span></p>'; }).join('') + '</nav>' +
        '<div class="bp-c scroll"><h2>Board meeting, ' + fmtDate(d(16)) + '</h2><p class="bp-i">09:00 to 12:30, large meeting room. 7 members, all have said yes. ' + pg + ' pages, you have read ' + rd.reduce(function (n, x) { return n + x; }, 0) + '.</p><table><thead><tr><th>Time</th><th>Item</th><th>Presents</th><th>For</th><th>Pages</th><th>Read</th></tr></thead><tbody>' + T.map(function (x, i) { return '<tr class="' + (i === sel ? 'is-sel' : '') + '"><td>' + btn('slot', i, '', '<span class="num">' + x[0] + '</span>') + '</td><td><b>' + esc(x[1]) + '</b></td><td>' + esc(x[2] === ctx.person.name ? 'You' : x[2]) + '</td><td><i class="' + (x[3] === 'Decide' ? 'tk-n' : 'tk-0') + '">' + x[3] + '</i></td><td class="num">' + x[4] + '</td><td>' + (rd[i] ? '<i class="tk-d">Read</i>' : '<i class="tk-w">Open</i>') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<aside class="bp-p scroll"><div class="bp-pg" aria-hidden="true"><em>' + esc(ctx.company) + '</em><b>' + esc(t[1]) + '</b><span>Paper ' + (sel + 1) + ', page 1 of ' + t[4] + '</span>' + [96, 88, 93, 71, 0, 95, 90, 82, 44].map(function (w) { return w ? '<i style="width:' + w + '%"></i>' : '<i class="x"></i>'; }).join('') + '</div>' + (t[3] === 'Decide' ? '<h3>To decide</h3><p>The board agrees to item ' + (sel + 1) + ', ' + esc(low(t[1])) + ', as described in the paper.</p><p class="bp-v"><span><b class="num">4</b> yes</span><span><b class="num">0</b> no</span><span><b class="num">3</b> open</span></p>' : '<h3>For information</h3><p>No vote. ' + Math.max(5, Math.round(t[4] * 1.4)) + ' minutes, questions at the end.</p>') + '<h3>My notes</h3><p class="bp-n">' + ['', 'Ask about the second half of the year.', 'Page 14: why is the forecast lower?', 'Check the largest risk before I say yes.', 'Good report, short.', 'Two open questions, see page 5.', '', ''][sel] + '</p></aside></div></div>';
    },
    /* a plan with lanes and months */
    road: function (a) {
      var o = ctx.world.org.id, sel = a.v.sel != null ? +a.v.sel : 1, n = -1, pick, m0 = new Date(ctx.now).getMonth() + 11, nowAt = (1 + new Date(ctx.now).getDate() / 31) / 6 * 100, S = ['Done', 'Running', 'Planned', 'Late'], team = [ctx.person].concat(ctx.circle.reports, ctx.circle.peers), MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      var rows = (ROADS[o] || ROADS.consulting).map(function (l) { var p = l.split(':'); return '<div class="or-r"><b>' + p[0] + '</b><div>' + p[1].split(';').map(function (x) { x = x.split('|'); n++; var who = team[n % team.length].name; if (n === sel || !pick) pick = x.concat(who, p[0]); return btn('slot', n, 'or-b or-b--' + ['done', 'run', 'plan', 'late'][+x[3]] + (n === sel ? ' is-sel' : ''), '<b>' + x[0] + '</b><span>' + esc(who) + '</span>', ' style="left:' + (x[1] / 6 * 100).toFixed(2) + '%;width:' + (x[2] / 6 * 100).toFixed(2) + '%"'); }).join('') + '</div></div>'; }).join('');
      return appTop(a, ['Timeline', 'List', 'Load'], 'Find in the plan') + '<div class="sl-bar">' + S.map(function (s, i) { return '<span class="sl-k" style="--c:' + ['#8E99A3', '#2C9A58', '#2F7FC1', '#D3212B'][i] + '">' + s + '</span>'; }).join('') + '</div><div class="or or--6 scroll"><div class="or-h"><b></b><div>' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<span>' + MN[(m0 + i) % 12] + '</span>'; }).join('') + '</div></div>' + rows + '<i class="or-n" style="--at:' + nowAt.toFixed(2) + '"></i></div><div class="bd-d"><b>' + pick[0] + '</b><span>' + pick[5] + '</span><span>With ' + esc(pick[4]) + '</span><span>' + S[+pick[3]] + '</span></div>';
    },
    grid: function (a) {
      var G = GRIDS[a.sub], sel = a.v.sel != null ? +a.v.sel : 0;
      return appTop(a, G.nav, 'Search') + '<div class="tk-bar">' + G.bar.map(function (b) { b = b.split('|'); return '<span><b class="num">' + b[0] + '</b> ' + b[1] + '</span>'; }).join('') + '</div><div class="tk scroll"><table class="tk-t tk-t--g"><thead><tr>' + G.h.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + G.r.map(function (r, i) { r = r.split('|'); return '<tr class="' + (i === sel ? 'is-sel' : '') + '"><td>' + btn('slot', i, '', '<b>' + r[0] + '</b>') + '</td>' + r.slice(1).map(function (x, k) { var last = k === r.length - 2; return '<td' + (/^[€\d%]/.test(x) ? ' class="num"' : '') + '>' + (x.charAt(0) === '%' ? '<span class="tk-p"><i style="width:' + x.slice(1) + '%"></i></span>' + x.slice(1) : last ? '<i class="' + (/^(January|Approve|Contract|Interviews)/.test(x) ? 'tk-d' : /^(Not|Few|Talk|Later)/.test(x) ? 'tk-0' : 'tk-w') + '">' + x + '</i>' : x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    },
    /* boards that are a table or a day plan in real life: the emergency department, transports, the theaters, the cars promised next */
    track: function (a) {
      var R = OS.rng(OS.hash(ctx.person.deptId + '|trk|' + a.sub)), sel = a.v.sel != null ? +a.v.sel : 0, now = ctx.now, T, H, B = '', bar, self = this, who = function (i) { return genVals(OS.hash(a.sub + 'who' + i)).name; }, short = function (n) { var p = n.split(' '); return p[p.length - 1] + ', ' + p[0].charAt(0); }, team = ctx.circle.reports.concat(ctx.circle.peers, [ctx.person]);
      function row(i, cells, cls) { return '<tr class="' + (cls || '') + (i === sel ? ' is-sel' : '') + '"><td>' + btn('slot', i, '', cells[0]) + '</td>' + cells.slice(1).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }
      function mark(x) { return /^Done/.test(x) ? '<i class="tk-d">' + x + '</i>' : /^(?:none|-)$/.test(x) ? '<i class="tk-0">none</i>' : '<i class="tk-w">' + x + '</i>'; }
      if (a.sub === 'ed') {
        T = ['Stroke alarm|1|Done|Done|Neurology is here', 'Car accident|1|2 of 4|Done|Theater 2 is ready', 'Chest pain|2|1 of 2|Done|Second blood test', 'Short of breath|2|Done|Done|Bed on ward 3A', 'Allergic reaction|2|none|none|Watch for two hours', 'Stomach pain|3|1 of 2|Waiting|Ultrasound', 'Fever, child|3|Done|none|Drinks, then home', 'Dizzy after a fall|3|Done|Waiting|CT of the head', 'Kidney stone|3|Done|Waiting|CT', 'Broken ankle|3|Done|Done|Surgery tomorrow', 'Headache|3|Waiting|none|Doctor again', 'Asthma|3|Done|none|Second inhalation', 'Wrist, fell off a bike|4|none|Waiting|Cast', 'Cut on the hand|4|none|none|Stitches', 'Back pain|4|none|none|Pain medicine', 'Nosebleed|5|none|none|Home']; T = R.shuffle(T);
        H = ['Bay', 'Patient', 'Age', 'Level', 'Reason', 'Since', 'Lab', 'Picture', 'Next']; B = T.map(function (x, i) { x = x.split('|'); return row(i, ['<b class="num">' + (i + 1) + '</b>', '<b>' + esc(short(who(i))) + '</b>', '<span class="num">' + (/child/.test(x[0]) ? 4 : R.int(19, 88)) + '</span>', '<i class="tk-l tk-l' + x[1] + '">' + x[1] + '</i>', x[0], '<span class="num">' + hhmm(new Date(now - R.int(12, 290) * 6e4)) + '</span>', mark(x[2]), mark(x[3]), x[4]], 'l' + x[1]); }).join('');
        bar = [['16 of 18', 'bays in use'], ['9', 'in the waiting room'], ['48 min', 'longest wait'], ['1', 'ambulance, in 8 min'], ['2', 'need a bed']];
      } else if (a.sub === 'ready') {
        H = ['Time', 'Customer', 'Booked', 'Car', 'Row', 'Fuel', 'State', 'Still to do']; var CL = ['Compact', 'SUV', 'Economy', 'Van', 'Premium', 'Electric'], SS = ['Ready|Nothing', 'Ready|Child seat is in', 'In the wash|12 min', 'Needs fuel|3 of 8', 'Ready|Nothing', 'Swap|Service light on', 'In the wash|20 min', 'Ready|Keys at desk 2'];
        B = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (i) { var s = SS[(i * 3 + 1) % 8].split('|'), rd = s[0] === 'Ready'; return row(i, ['<b class="num">' + hhmm(new Date(Math.ceil(now / 9e5) * 9e5 + i * 11 * 6e4)) + '</b>', '<b>' + esc(short(who(i + 60))) + '</b>', CL[(i * 5 + 1) % 6], '<span class="num">' + 'ABCDEFGHJKLMNP'.charAt(i) + 'V ' + R.int(10, 98) + ' ' + 'KLMRSTUVXZ'.charAt(R.int(0, 9)) + 'C</span>', rd ? 'Row ' + (1 + i % 4) + ', ' + R.int(1, 22) : 'Yard', '<span class="num">' + (s[0] === 'Needs fuel' ? '3' : '8') + ' of 8</span>', '<i class="' + (rd ? 'tk-d' : s[0] === 'Swap' ? 'tk-n' : 'tk-w') + '">' + s[0] + '</i>', s[1]]); }).join('');
        bar = [['14', 'pickups in the next hours'], ['8', 'ready'], ['3', 'in the wash'], ['1', 'needs fuel'], ['2', 'must be swapped']];
      } else {
        var OP = ['Hip replacement|Knee replacement|Shoulder|Hip replacement', 'Knee arthroscopy|Spine, L4 to L5|Ankle fracture|Shoulder', 'Gallbladder|Thyroid|Bowel resection|Hernia', 'Hernia|Gallbladder|Stomach|Liver biopsy', 'Cataract|Cataract|Retina|Glaucoma', 'Varicose veins|Tonsils|Carpal tunnel|Hernia', 'Cesarean|Hysterectomy|Ovarian cyst|Cesarean', 'Appendix|Hip fracture|Wrist fracture|Bleeding ulcer'], h0 = 7, W = 12, t = new Date(now), nowAt = OS.clamp((t.getHours() + t.getMinutes() / 60 - h0) / W * 100, 0, 100), n = -1, pick = null, rows = '';
        for (var r = 0; r < 8; r++) { var at = h0 + (r === 7 ? 1.5 : 0.5), bl = ''; while (at < (r === 5 ? 13 : 17.4)) { var len = R.pick(r === 4 || r === 5 ? [1, 1, 1.25] : r < 2 ? [1.5, 2, 2.5] : [1, 1.25, 1.5, 2, 2.5]), op = R.pick(OP[r].split('|')), end = at + len, x0 = (at - h0) / W * 100, st0 = x0 + len / W * 100 < nowAt ? 'done' : x0 < nowAt ? 'run' : 'plan'; n++; var info = { t: op, who: who(n + 90), at: at, end: end, r: r + 1, s: st0 }; if (n === sel || !pick) pick = info; bl += btn('slot', n, 'or-b or-b--' + st0 + (n === sel ? ' is-sel' : ''), '<b>' + op + '</b><span>' + esc(short(who(n + 90))) + '</span>', ' style="left:' + x0.toFixed(2) + '%;width:' + (len / W * 100 - 0.4).toFixed(2) + '%"'); at = end + 0.42; } rows += '<div class="or-r"><b>Theater ' + (r + 1) + '<small>' + ['Orthopedics', 'Orthopedics', 'General', 'General', 'Eye', 'Day cases', 'Gynecology', 'Emergency'][r] + '</small></b><div>' + bl + '</div></div>'; }
        var hm = function (x) { return pad(Math.floor(x)) + ':' + pad(Math.round((x % 1) * 60)); };
        return appTop(a, ['Today', 'Tomorrow', 'Week'], 'Find a case') + '<div class="or scroll"><div class="or-h"><b></b><div>' + [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(function (x) { return '<span class="num">' + pad(x) + ':00</span>'; }).join('') + '</div></div>' + rows + '<i class="or-n" style="--at:' + nowAt.toFixed(2) + '"></i></div><div class="bd-d"><b>Theater ' + pick.r + '</b><span>' + pick.t + ', ' + esc(pick.who) + '</span><span class="num">' + hm(pick.at) + ' to ' + hm(pick.end) + '</span><span>' + { done: 'Finished', run: 'Running now', plan: 'Planned' }[pick.s] + '</span></div>';
      }
      return appTop(a, a.sub === 'ed' ? ['All', 'Mine', 'Waiting room', 'Beds'] : ['Pickups', 'Returns', 'Yard'], 'Search') + '<div class="tk-bar">' + bar.map(function (b) { return '<span><b class="num">' + b[0] + '</b> ' + b[1] + '</span>'; }).join('') + '</div><div class="tk scroll"><table class="tk-t tk-t--' + a.sub + '"><thead><tr>' + H.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + B + '</tbody></table></div>';
    },
    slots: function (a) {
      var org = ctx.world.org.id, S = (SLOT[org] || [['Slot', 1]])[/\bor\b|load|ready|cell/i.test(a.name) ? 1 : 0] || ['Slot', 1], R = OS.rng(OS.hash(ctx.person.deptId + '|slots|' + a.name)), n = S[0] === 'OR' || S[0] === 'Line' || S[0] === 'Cell' ? 12 : 24, sel = a.v.sel != null ? +a.v.sel : 0, tiles = [], ST = org === 'hospital' ? ['Occupied', S[0] === 'OR' ? 'Next case waits' : 'Leaving today', 'Cleaning', 'Ready'] : ['In use', 'Waiting', 'Late', 'Free'], SH = [];
      for (var z = 0; z < n; z++) SH.push(ST[z * 24 / n < 15 ? 0 : z * 24 / n < 19 ? 1 : z * 24 / n < 21 ? 2 : 3]); SH = R.shuffle(SH);
      for (var i = 0; i < n; i++) { var v = genVals(OS.hash(a.name + i)), s = SH[i], at = new Date(ctx.now - R.int(4, s === 'Cleaning' || s === 'Free' || s === 'Ready' ? 50 : 420) * 60000); tiles.push({ n: S[0] + ' ' + (S[1] + i), who: /Free|Ready|Cleaning/.test(s) ? '' : org === 'logistics' || org === 'manufacturer' ? v.co : v.name, s: s, since: hhmm(at) }); }
      var c = tiles[sel], cnt = {}; tiles.forEach(function (t) { cnt[t.s] = (cnt[t.s] || 0) + 1; });
      var KEY = { Occupied: 0, 'In use': 0, 'Leaving today': 1, 'Next case waits': 1, Waiting: 1, Cleaning: 2, Late: 3, Ready: 4, Free: 4 }, half = function (k) { var d = new Date(ctx.now + (25 + k * 42) * 60000); return pad(d.getHours()) + ':' + (d.getMinutes() < 30 ? '00' : '30'); };
      var NEXT = { Occupied: 'next round at ' + pad(new Date(ctx.now).getHours() + 1) + ':00', 'Next case waits': 'the team is on its way', 'Leaving today': 'papers are at the desk', Cleaning: 'ready in ' + R.int(8, 25) + ' min', Ready: 'free for the next one', 'In use': 'done in ' + R.int(12, 55) + ' min', Waiting: 'waits for the next step', Late: R.int(12, 45) + ' min behind the plan', Free: 'free for the next one' };
      var bed = org === 'hospital' && S[0] === 'Bed', going = bed ? tiles.filter(function (t) { return t.s === 'Leaving today'; }) : [], M = bed ? [['Waiting for a bed', ['Emergency', 'Surgery', 'Clinic', 'Another ward', 'Emergency', 'Surgery'], ['Monitor needed', 'Single room', 'Near the station', 'Any bed', 'Isolation', 'Monitor needed']], ['Going home today', [1, 2, 3, 4, 5, 6].map(half), ['Papers ready', 'Waits for transport', 'Medicine to pick up', 'Family is coming', 'Last blood test', 'Papers ready']]]
        : org === 'hospital' ? [['Next on the list', ['Hip replacement', 'Gallbladder', 'Knee arthroscopy', 'Hernia repair', 'Cataract', 'Appendix'], ['Ready on the ward', 'Consent signed', 'In the waiting area', 'Ready on the ward', 'Consent signed', 'Blood is ordered']], ['Recovery room', ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4', 'Bay 5', 'Bay 6'], ['Awake', 'Asleep', 'Back to the ward soon', 'Awake', 'Asleep', 'Awake']]]
        : org === 'logistics' ? [['At the gate', ['12 pallets', '26 pallets', '33 pallets', '8 pallets', '18 pallets', '30 pallets'], ['Papers checked', 'Waits for a door', 'Early by 40 min', 'Waits for a door', 'Papers checked', 'Early by 10 min']], ['Leaving next', ['Porto', 'Madrid', 'Lisbon', 'Vigo', 'Valencia', 'Seville'], ['Loading', 'Sealed', 'Two pallets missing', 'Loading', 'Sealed', 'Loading']]]
        : org === 'carrental' ? [['Coming back next', ['Compact', 'SUV', 'Economy', 'Van', 'Premium', 'Electric'], ['On time', 'Calls: 20 min late', 'On time', 'On time', 'Leaves it at the airport', 'On time']], ['Promised next', ['Economy', 'Compact', 'SUV', 'Premium', 'Van', 'Compact'], ['Ready', 'In the wash', 'Ready', 'Needs fuel', 'Ready', 'In the wash']]]
        : [['Next in line', ['Pump, 40 units', 'Drive, 12 units', 'Impeller, 200', 'Pump, 8 units', 'Seal kit, 60', 'Drive, 25 units'], ['Material is here', 'Material is here', 'Waits for a tool', 'Material is here', 'Waits for castings', 'Material is here']], ['Needs somebody', ['Station 4', 'Station 11', 'Station 7', 'Station 2', 'Station 9', 'Station 5'], ['Tool change', 'First part to check', 'Label printer', 'Tool change', 'Crane booked', 'First part to check']]];
      var more = '<div class="sl-more">' + M.map(function (m, j) { return '<section><h3>' + m[0] + '</h3><table><tbody>' + m[1].map(function (x, i) { var g = genVals(OS.hash(a.name + j + 'more' + i)); if (bed && j) { if (!going[i]) return ''; g = { name: going[i].who + ', ' + going[i].n }; } return '<tr><td><b>' + esc(org === 'hospital' || org === 'carrental' ? g.name : org === 'logistics' ? g.co : 'Order ' + (4100 + OS.hash(a.name + j + i) % 800)) + '</b></td><td>' + x + '</td><td>' + m[2][i] + '</td></tr>'; }).join('') + '</tbody></table></section>'; }).join('') + '</div>';
      return appTop(a, ['Board', 'Arrivals', 'Departures'], 'Find a ' + (S[0] === 'OR' ? 'theater' : low(S[0]))) + '<div class="sl-bar">' + Object.keys(cnt).map(function (k) { return '<span class="sl-k" data-s="' + KEY[k] + '"><b class="num">' + cnt[k] + '</b> ' + esc(low(k)) + '</span>'; }).join('') + '</div><div class="sl-w scroll"><div class="sl">' + tiles.map(function (t, i) { return btn('slot', i, 'sl-t' + (i === sel ? ' is-sel' : ''), '<b>' + esc(t.n) + '</b><span>' + esc(t.who || low(t.s)) + '</span><em class="num">' + t.since + '</em>', ' data-s="' + KEY[t.s] + '"'); }).join('') + '</div>' + more + '</div><div class="bd-d"><b>' + esc(c.n) + '</b><span>' + esc(c.s) + (c.who ? ', ' + esc(c.who) : '') + '</span><span>Since ' + esc(c.since + ', ' + NEXT[c.s]) + '</span></div>';
    },
    mount: function (a, d) { d.k = qa('.bd-k, .sl-t, .tk-t tbody tr, .bp tbody tr, .or-b', d.el); },
    paint: function (a, s) { var on = s.here, i = 0, C = a.sub !== 'cards' ? null : this.cards(a); if (C) C.some(function (c, n) { if (c.k === st.item) { i = n; return true; } return false; }); var node = !C ? a.dom.k[0] : a.dom.k.filter(function (x) { return x.getAttribute('data-k') === String(i); })[0]; if (!node) return null; setCls(node, 'is-cur', on); setCls(node, 'is-moved', on && s.t >= 0.8); return on ? node : null; },
    click: function (a, act, k) { if (act === 'open') { pickItem(+k, true); return; } if (act === 'next') { this.cards(a)[k].col++; redraw(a, '[data-act="card"][data-k="' + k + '"]', '.bd'); return; } a.v.sel = a.v.sel === k && act === 'card' ? null : k; redraw(a, '[data-act="' + act + '"][data-k="' + k + '"]', act === 'slot' ? '.sl-w, .tk, .or, .bp-c' : '.bd'); }
  };

  /* ---------- code, and what else engineers and analysts have open ---------- */
  /* what the engineers of each company really change. k = words in the title of a work item that call for it, t = the change, c = component,
     f = file, at = number of its first line, d = the file with the change ("+" new, "-" gone), s = its test, n = tests in all, r = what a
     colleague asks in the review, e = the error users saw before, ask and done = the talk with the coding assistant */
  var SRC = {
    software: [
      { k: /webhook|retry|race|queue|nightly sync/i, t: 'Retry failed webhooks', c: 'Connectors', f: 'services/webhooks/retry.ts', at: 9, n: 12, e: 'DeliveryError: no answer after 10000 ms', r: 'After eight tries this is more than an hour. Do we show the next try to the customer?',
        ask: 'A webhook that fails is tried three times and then lost. Try eight times with longer waits, and add tests.', done: 'A failed webhook is now tried eight times: after 30 seconds, 1 minute, 2 minutes and so on. The owner gets one message when it gives up.',
        d: ` const queue = createQueue<Delivery>('webhooks')
-const MAX_TRIES = 3
+const MAX_TRIES = 8
+const BASE_MS = 30_000
 
 /** Called when the other side did not answer with a 2xx. */
 export async function onFailure(d: Delivery, reason: string) {
-  if (d.tries >= MAX_TRIES) return giveUp(d, reason)
-  await queue.add(d, { delay: 60_000 })
+  const tries = d.tries + 1
+  if (tries > MAX_TRIES) return giveUp(d, reason)
+
+  // 30 s, 1 min, 2 min ... and a little jitter, so that not all come back at once
+  const delay = BASE_MS * 2 ** (tries - 1) * (1 + Math.random() * 0.2)
+  await db.delivery.update(d.id, { tries, nextTryAt: new Date(Date.now() + delay) })
+  await queue.add({ ...d, tries }, { delay, jobId: d.id + ':' + tries })
 }
 
 async function giveUp(d: Delivery, reason: string) {
   await db.delivery.update(d.id, { state: 'failed', reason })
   await notifyOwner(d.workspaceId, 'webhook.failed', { url: d.url, reason })
 }`,
        s: ` test('waits longer after every failure', async () => {
   await onFailure(delivery({ tries: 2 }), 'timeout')
   expect(queue.add.lastCall.args[1].delay).toBeGreaterThanOrEqual(120_000)
 })
 
 test('gives up after eight tries and tells the owner once', async () => {
   await onFailure(delivery({ tries: 8 }), 'timeout')
   expect(queue.add.called).toBe(false)
   expect(notifyOwner.callCount).toBe(1)
 })` },
      { k: /audit|pagina|bulk export|export feature/i, t: 'Page through the audit log', c: 'Public API', f: 'api/audit/list.ts', at: 14, n: 9, e: 'QueryTimeout: the statement took longer than 30 s', r: 'What happens when the row behind the cursor is deleted between two calls?',
        ask: 'Add paging to the audit log endpoint. Large workspaces run into a timeout.', done: 'The endpoint now returns 50 rows at a time and a cursor for the next page. Old calls without a cursor still work.',
        d: ` const Query = object({
   workspace: uuid(),
   actor: uuid().optional(),
+  after: string().optional(),
+  limit: int().min(1).max(200).default(50),
 })
 
 export const listAuditLog = route('GET', '/v1/audit-log', async (req) => {
   const q = Query.parse(req.query)
   await requireRole(req.user, q.workspace, 'admin')
 
-  return db.auditLog.findMany({
-    where: { workspaceId: q.workspace, actorId: q.actor },
-    orderBy: { at: 'desc' },
-  })
+  const rows = await db.auditLog.findMany({
+    where: { workspaceId: q.workspace, actorId: q.actor },
+    orderBy: [{ at: 'desc' }, { id: 'desc' }],
+    cursor: q.after,
+    take: q.limit + 1,
+  })
+  const more = rows.length > q.limit
+  return { rows: rows.slice(0, q.limit), next: more ? rows[q.limit - 1].id : null }
 })`,
        s: ` test('returns fifty rows and a cursor', async () => {
   await seedAuditLog(workspace, 120)
   const page = await api.get('/v1/audit-log', { workspace })
   expect(page.rows).toHaveLength(50)
   expect(page.next).toBe(page.rows[49].id)
 })
 
 test('the last page has no cursor', async () => {
   const page = await api.get('/v1/audit-log', { workspace, limit: 200 })
   expect(page.next).toBeNull()
 })` },
      { k: /approval|endpoint|rules engine|settings screen|permission|spec\b/i, t: 'Approval steps with more than one approver', c: 'Workflow builder', f: 'services/approvals/decide.ts', at: 21, n: 17, e: 'Conflict: this step was decided before', r: 'Can the same person vote twice from the phone and the browser?',
        ask: 'An approval step should wait until enough people said yes. One no stops it.', done: 'Every vote is now stored. The run goes on when the needed number of yes votes is reached, and stops at the first no.',
        d: ` export async function decide(stepId: string, user: User, answer: 'yes' | 'no') {
   return db.transaction(async (tx) => {
     const step = await tx.approvalStep.lock(stepId)
     if (step.state !== 'waiting') throw new Conflict('This step was decided before')
     if (!step.approvers.includes(user.id)) throw new Forbidden()
 
-    await tx.approvalStep.update(stepId, { state: answer })
-    return resumeRun(tx, step.runId)
+    await tx.approvalVote.upsert({ stepId, userId: user.id, answer })
+    const votes = await tx.approvalVote.count({ stepId, answer: 'yes' })
+    const done = answer === 'no' || votes >= step.needed
+    if (!done) return { state: 'waiting', missing: step.needed - votes }
+
+    await tx.approvalStep.update(stepId, { state: answer, decidedAt: new Date() })
+    return resumeRun(tx, step.runId, answer === 'yes' ? step.onYes : step.onNo)
   })
 }`,
        s: ` test('waits for the second approver', async () => {
   const step = await approvalStep({ needed: 2, approvers: [ana.id, tom.id] })
   expect(await decide(step.id, ana, 'yes')).toEqual({ state: 'waiting', missing: 1 })
   expect(await decide(step.id, tom, 'yes')).toMatchObject({ state: 'running' })
 })
 
 test('one no is enough to stop', async () => {
   const step = await approvalStep({ needed: 2, approvers: [ana.id, tom.id] })
   expect(await decide(step.id, tom, 'no')).toMatchObject({ state: 'stopped' })
 })` },
      { k: /session|login|sign-?in|vulnerab|identity|image processing/i, t: 'New session after every sign-in', c: 'Access', f: 'services/auth/session.ts', at: 33, n: 14, e: 'SessionEnded: signed out while the request was running', r: 'Good. Please add the new limit of 14 days to the security page as well.',
        ask: 'Give people a new session after every sign-in, end the old one, and do not store the plain address.', done: 'The old session ends as soon as the new one exists. The address is stored as a hash and a session lasts 14 days at most.',
        d: ` export async function rotateSession(old: Session, req: Request) {
-  const id = randomId(16)
+  const id = randomId(32)
   const now = Date.now()
 
   await store.set(id, {
     userId: old.userId,
     startedAt: old.startedAt,
     seenAt: now,
-    ip: req.ip,
+    ipHash: await hash(req.ip),
+    expiresAt: Math.min(now + 8 * HOUR, old.startedAt + 14 * DAY),
   })
+  await store.delete(old.id)            // the old one must not work any longer
   return cookie('sid', id, { httpOnly: true, secure: true, sameSite: 'lax' })
 }`,
        s: ` test('the old session stops working', async () => {
   const old = await signIn(ana)
   await rotateSession(old, request())
   expect(await store.get(old.id)).toBeNull()
 })
 
 test('nobody stays signed in for more than 14 days', async () => {
   const s = await signIn(ana, { startedAt: daysAgo(13.9) })
   expect((await current(rotateSession(s, request()))).expiresAt).toBeLessThan(inDays(0.2))
 })` }
    ],
    bank: [
      { k: /payment message|mapping|iso|field/i, t: 'Structured addresses in payment messages', c: 'Payments', f: 'payments/mapping/CreditTransferMapper.kt', at: 31, n: 41, r: 'Do we have a test for a beneficiary without a post code?',
        ask: 'Payment messages have to carry structured addresses and the purpose of the payment.', done: 'Names and addresses are now sent in separate fields, and the purpose is filled when the customer gave none.',
        d: ` class CreditTransferMapper(private val calendar: BankCalendar) {
 
     fun toMessage(order: PaymentOrder) = CreditTransfer(
         endToEndId = order.reference.take(35),
         settlementDate = calendar.nextBusinessDay(order.valueDate),
         amount = Amount(order.currency, order.amount.setScale(2)),
         debtor = party(order.account.holder),
         creditor = party(order.beneficiary),
+        ultimateDebtor = order.onBehalfOf?.let(::party),
+        purpose = order.purposeCode ?: defaultPurpose(order),
         remittance = order.text.chunked(140).take(1),
     )
 
-    private fun party(p: Party) = PartyIdentification(p.name, p.address.lines)
+    /* only structured addresses are accepted from November on */
+    private fun party(p: Party) = PartyIdentification(
+        name = p.name.take(70),
+        address = StructuredAddress(p.street, p.houseNo, p.postCode, p.town, p.country),
+    )
 }`,
        s: ` class CreditTransferMapperTest {
     @Test
     fun "sends the address in separate fields"() {
         val message = mapper.toMessage(order(beneficiary = ana))
         assertEquals("1100-062", message.creditor.address.postCode)
         assertEquals("PT", message.creditor.address.country)
     }
 }` },
      { k: /interest|round|mortgage|loan/i, t: 'Round interest once, at the end of the month', c: 'Lending', f: 'lending/interest/DailyInterest.kt', at: 12, n: 28, r: 'Finance wants to see the difference for all open loans before this goes live.',
        ask: 'The monthly interest is off by a few cents. Round once at the end, not every day.', done: 'Daily interest keeps ten decimals and only the monthly sum is rounded. The difference was up to 15 cents a month.',
        d: ` object DailyInterest {
 
     /** Interest for one day, actual/360. */
     fun forDay(balance: BigDecimal, rate: BigDecimal): BigDecimal =
-        (balance * rate / DAYS).setScale(2, RoundingMode.HALF_UP)
+        balance.multiply(rate).divide(DAYS, 10, RoundingMode.HALF_EVEN)
 
     fun forMonth(loan: Loan, month: YearMonth): BigDecimal {
-        return month.days().sumOf { forDay(loan.balanceOn(it), loan.rateOn(it)) }
+        val exact = month.days().fold(BigDecimal.ZERO) { sum, day ->
+            sum + forDay(loan.balanceOn(day), loan.rateOn(day))
+        }
+        return exact.setScale(2, RoundingMode.HALF_UP)     // once, at the end
     }
 }`,
        s: ` class DailyInterestTest {
     @Test
     fun "thirty days give the interest of the contract"() {
         val loan = loan(balance = "186400.00", rate = "0.0315")
         assertEquals(BigDecimal("489.30"), DailyInterest.forMonth(loan, june))
     }
 }` },
      { k: /./, t: 'New card limit shows at once', c: 'Card service', f: 'cards/limits/CardLimitService.kt', at: 24, n: 19, r: 'Please also clear the limit when the card is blocked.',
        ask: 'After a limit change the mobile app shows the old limit for up to an hour. Fix it and write a test.', done: 'The cached limit is dropped in the same transaction as the change. The app shows the new limit on the next call.',
        d: ` @Service
 class CardLimitService(
     private val limits: LimitRepository,
+    private val cache: LimitCache,
     private val audit: AuditLog,
 ) {
     @Transactional
     fun change(card: CardId, amount: Money, by: UserId): Limit {
         val old = limits.forCard(card)
-        require(amount <= old.maximum)
+        require(amount <= old.maximum) { "Above the maximum of this card" }
 
         val new = limits.save(old.copy(daily = amount))
+        cache.evictAfterCommit(card)       // the app read the old limit for an hour
         audit.record("LIMIT_CHANGED", card, by, old.daily, new.daily)
         return new
     }
 }`,
        s: ` class CardLimitServiceTest {
     @Test
     fun "the app reads the new limit right after the change"() {
         service.change(card, euro(1500), ana)
         assertEquals(euro(1500), app.limitOf(card).daily)
     }
 }` }
    ],
    insurance: [
      { k: /endorse|tax|premium/i, t: 'Tax an endorsement on the difference only', c: 'Rating', f: 'rating/tax/PremiumTaxStep.java', at: 18, n: 36, r: 'Can we run last month again and list the policies that paid too much?',
        ask: 'An endorsement doubled the premium tax. Tax only the difference to the premium before.', done: 'An endorsement is now taxed on the difference. New policies and renewals are unchanged.',
        d: ` public final class PremiumTaxStep implements RatingStep {
 
     private final TaxTable taxes;
 
     @Override
     public Premium apply(PolicyChange change, Premium premium) {
         BigDecimal rate = taxes.rateFor(change.getLine(), change.getEffectiveDate());
-        BigDecimal tax = premium.getTotal().multiply(rate);
+        // the rest of the premium was taxed when the policy was issued
+        BigDecimal base = change.isEndorsement()
+                ? premium.getTotal().subtract(change.getPriorPremium())
+                : premium.getTotal();
+        BigDecimal tax = base.multiply(rate).setScale(2, RoundingMode.HALF_UP);
         return premium.withTax(tax);
     }
 }`,
        s: ` class PremiumTaxStepTest {
     @Test
     void taxesOnlyTheDifference() {
         Premium p = step.apply(endorsement(prior("420.00")), total("480.00"));
         assertEquals(new BigDecimal("5.40"), p.getTax());
     }
 }` },
      { k: /./, t: 'Driver age on the first day of cover', c: 'Rating', f: 'rating/motor/DriverAgeStep.java', at: 22, n: 29, r: 'The product team wants the cap for telematics only from January on.',
        ask: 'Use the age of the driver on the first day of cover, and cap the factor for telematics policies.', done: 'The age is taken on the first day of cover. Policies with telematics never pay more than the cap.',
        d: ` public final class DriverAgeStep implements RatingStep {
 
     private final FactorTable factors;
 
     @Override
     public Premium apply(Quote quote, Premium premium) {
-        int age = quote.getDriver().getAge();
+        int age = Period.between(quote.getDriver().getBirthDate(), quote.getStartDate()).getYears();
         BigDecimal factor = factors.lookup("driver_age", age);
+        if (quote.hasTelematics()) {
+            factor = factor.min(factors.lookup("telematics_cap", age));
+        }
         return premium.multiply(factor);
     }
 }`,
        s: ` class DriverAgeStepTest {
     @Test
     void countsTheBirthdayBeforeTheFirstDay() {
         Quote q = quote(born("2001-12-30"), starts("2026-12-31"));
         assertEquals(factor("driver_age", 25), step.factorOf(q));
     }
 }` }
    ],
    carrental: [
      { k: /margin|bidding|forecast|price|bookings?\b|uplift|market|demand/i, py: 1, t: 'Margin per booking as a bidding signal', c: 'Rate service', f: 'signals/margin.py', at: 11, n: 11, r: 'Twenty bookings are few for small stations. Can we take the region there?',
        ask: 'Publish the expected margin per booking by station and pick-up date. Count cancellations and commission.', done: 'The signal now takes off commission and cancellations, and leaves out dates with fewer than 20 bookings.',
        d: ` def margin_signal(bookings, costs, today):
     """Expected margin per booking, by station and pick-up date."""
     b = bookings[bookings.pickup >= today].merge(costs, on=["station", "car_group"])
-    b["margin"] = b.revenue - b.cost_per_day * b.days
+    b["margin"] = b.revenue - b.cost_per_day * b.days - b.commission
+    b["margin"] *= 1 - b.cancel_rate          # a cancelled booking earns nothing
     out = b.groupby(["station", "pickup"]).margin.agg(["mean", "count"])
-    return out["mean"]
+    return out.loc[out["count"] >= 20, "mean"].round(2)`,
        s: ` def test_commission_and_cancellations_count():
     signal = margin_signal(bookings(revenue=240, commission=36, cancel_rate=0.1), costs(), TODAY)
     assert signal["LIS", TODAY] == 129.60
 
 def test_small_numbers_are_left_out():
     assert ("FAO", TODAY) not in margin_signal(bookings(n=19), costs(), TODAY)` },
      { k: /./, t: 'Price for one-way rentals between regions', c: 'Rate service', f: 'services/rates/quote.ts', at: 27, n: 23, e: 'NoRate: no one-way fee from FAO to OPO, group SUV', r: 'Which fee do we show when both stations are in the same region?',
        ask: 'Some one-way rentals have no price. Use the fee between the two regions when there is none for the stations.', done: 'Every pair of stations now has a price: its own fee, else the one between the regions.',
        d: ` export function quote(req: RateRequest, rates: RateTable): Quote {
   const car = rates.daily.find((r) => r.station === req.from && r.group === req.group)
   if (!car) throw new NoRate(req)
 
   const lines = [{ code: 'RENTAL', amount: car.amount * rentalDays(req.pickUp, req.dropOff) }]
   if (req.from !== req.to) {
-    lines.push({ code: 'ONE_WAY', amount: rates.oneWay[req.from][req.to].amount })
+    const fee = rates.oneWay[req.from]?.[req.to] ?? rates.byRegion[region(req.from)][region(req.to)]
+    lines.push({ code: 'ONE_WAY', amount: fee.amount })
   }
-  return { lines, total: sum(lines) }
+  return { lines, total: sum(lines), currency: car.currency, validUntil: inMinutes(20) }
 }`,
        s: ` test('Faro to Porto has a price', () => {
   const q = quote(request({ from: 'FAO', to: 'OPO', group: 'SUV' }), rates)
   expect(q.lines.map((l) => l.code)).toEqual(['RENTAL', 'ONE_WAY'])
   expect(q.total).toBeGreaterThan(0)
 })` }
    ],
    retailer: [
      { k: /price|feed|import/i, t: 'Read prices with a decimal comma', c: 'Online store', f: 'jobs/price-import.ts', at: 16, n: 15, r: 'Please log how many rows were left out, the buyers ask for it.',
        ask: 'The price file uses decimal commas and some rows are empty. Read it correctly and write tests.', done: 'Prices with a comma are read correctly. Rows without a price are left out and counted.',
        d: ` export function readPrices(csv: string, today: Date): Price[] {
   return parse(csv, { delimiter: ';' })
-    .map((r) => ({ sku: r.sku, price: Number(r.price), from: new Date(r.from) }))
+    .map((r) => ({
+      sku: r.sku.trim(),
+      price: Number(r.price.replace(',', '.')),
+      from: startOfDay(r.from),
+    }))
+    .filter((p) => Number.isFinite(p.price) && p.price > 0)
     .filter((p) => p.from <= today)
 }`,
        s: ` test('24,90 is a price', () => {
   expect(readPrices('sku;price;from\\n118204;24,90;2026-12-01', today)[0].price).toBe(24.9)
 })
 
 test('a row without a price is left out', () => {
   expect(readPrices('sku;price;from\\n118204;;2026-12-01', today)).toEqual([])
 })` },
      { k: /gift|checkout|voucher|returns portal/i, t: 'Gift message at checkout', c: 'Checkout', f: 'checkout/gift.ts', at: 8, n: 18, r: 'The label printer only knows Latin letters. What happens with others?',
        ask: 'Add a gift message to checkout, 160 characters at most, and print it on the packing slip.', done: 'The message is saved with the order and printed on the slip. Longer texts are refused with a clear note.',
        d: ` export async function saveGift(cart: Cart, input: GiftInput) {
-  return carts.update(cart.id, { gift: input.wrap })
+  const text = input.message?.trim().replace(/\\s+/g, ' ') ?? ''
+  if (text.length > 160) throw new Invalid('message', 'A gift message has 160 characters at most')
+
+  await carts.update(cart.id, {
+    gift: input.wrap || text !== '',
+    giftMessage: text || null,
+    lines: input.wrap ? withLine(cart.lines, GIFT_WRAP) : withoutLine(cart.lines, GIFT_WRAP),
+  })
+  return totals(cart.id)
 }`,
        s: ` test('a message of 161 characters is refused', async () => {
   await expect(saveGift(cart, { message: 'x'.repeat(161) })).rejects.toThrow('160')
 })` },
      { k: /./, t: 'Keep the stock when the file has a gap', c: 'Stock service', f: 'stock/apply-sync.ts', at: 19, n: 22, r: 'Do we need to purge every product, or only those whose stock changed?',
        ask: 'Product pages show zero stock after the sync when a quantity is missing. Keep the old number and count open pickups.', done: 'A missing quantity keeps the old number. Units promised for pickup are taken off before the page shows them.',
        d: ` export async function applySync(file: StockFile) {
   for (const row of file.rows) {
-    await stock.set(row.sku, row.store, row.quantity ?? 0)
+    if (row.quantity == null) {
+      log.warn('no quantity in the file, keeping the old one', row)
+      continue
+    }
+    await stock.set(row.sku, row.store, row.quantity - (await openPickups(row)))
   }
   await cache.purge(file.rows.map((r) => 'product:' + r.sku))
   return { rows: file.rows.length, createdAt: file.createdAt }
 }`,
        s: ` test('a gap in the file does not empty the shelf', async () => {
   await stock.set('118204', 'LIS-1', 14)
   await applySync(file([{ sku: '118204', store: 'LIS-1', quantity: null }]))
   expect(await stock.get('118204', 'LIS-1')).toBe(14)
 })` }
    ],
    consulting: [
      { k: /contract|retrieval|agent|prototype|invoice|test case|use case|handover/i, py: 1, t: 'One passage per clause, with its neighbors', c: 'Contract search', f: 'search/find_clauses.py', at: 24, n: 31, r: 'The limit of 0.62 comes from which test set?',
        ask: 'Answers quote the same clause twice and miss the sentence before. Return each clause once with its context.', done: 'Each clause now comes back once, with the passage before and after it. Weak matches are left out.',
        d: ` def find_clauses(question, index, k=8):
     """The passages of the contracts that answer the question, best first."""
     hits = index.search(embed(question), limit=k * 4)
-    return hits[:k]
+    hits = [h for h in hits if h.score > 0.62]
+
+    seen, out = set(), []
+    for hit in rerank(question, hits):
+        clause = (hit.contract_id, hit.clause)
+        if clause in seen:
+            continue
+        seen.add(clause)
+        out.append(index.with_context(hit, before=1, after=1))
+    return out[:k]`,
        s: ` def test_no_clause_comes_back_twice():
     hits = find_clauses("Who can end the contract early?", index)
     assert len({(h.contract_id, h.clause) for h in hits}) == len(hits)
 
 def test_weak_matches_are_left_out():
     assert find_clauses("What is the weather like?", index) == []` },
      { k: /./, py: 1, t: 'One line per store, one currency', c: 'Data pipeline', f: 'pipeline/clean_sales.py', at: 17, n: 26, r: 'Which rate do we use for sales in December, the monthly or the daily one?',
        ask: 'Two client files are in another currency and some stores appear twice. Clean both and test it.', done: 'All sales are in euro at the monthly rate. 38 double stores were merged, the list is in the notebook.',
        d: ` def clean_sales(raw, stores, rates):
     """Sales per store and week, in euro, one line each."""
     df = raw.rename(columns=str.lower)
-    df["sales"] = df["sales"].astype(float)
+    df["store_id"] = df["store_id"].replace(same_store(stores))      # two numbers, one shop
+    df["month"] = df["week"].dt.to_period("M")
+    df = df.merge(rates, on=["currency", "month"], how="left", validate="many_to_one")
+    if df["rate"].isna().any():
+        raise ValueError(f"no rate for {df[df.rate.isna()].currency.unique()}")
+    df["sales"] = df["sales"].astype(float) * df["rate"]
     return df.groupby(["store_id", "week"], as_index=False)["sales"].sum()`,
        s: ` def test_two_numbers_one_shop():
     out = clean_sales(raw([("017", 100), ("B17", 50)]), stores, rates)
     assert out.sales.tolist() == [150.0]
 
 def test_a_missing_rate_stops_the_run():
     with raises(ValueError):
         clean_sales(raw(currency="XYZ"), stores, rates)` }
    ],
    manufacturer: [
      { k: /dry|unit test|fieldbus/i, fw: 1, t: 'Stop the pump when it runs dry', c: 'Pump controller', f: 'src/dry_run.c', at: 41, n: 64, r: 'Five seconds is long for the small sizes. Can the time come from the table?',
        ask: 'Stop the pump when it runs without water for five seconds, but not while it starts.', done: 'The check starts ten seconds after the motor. Five seconds below the curve stop the pump and raise alarm 27.',
        d: ` /* a pump without water takes far less power than its curve says */
 void dry_run_step(dry_run_t *d, float speed_rpm, float power_kw)
 {
     float least = curve_lookup(&d->min_power, speed_rpm);
 
-    if (power_kw < least)
-        drive_stop(STOP_DRY_RUN);
+    if (drive_runtime_ms() < DRY_RUN_START_MS) {
+        d->below_ms = 0;
+        return;
+    }
+    d->below_ms = power_kw < least ? d->below_ms + STEP_MS : 0;
+    if (d->below_ms >= DRY_RUN_LIMIT_MS) {
+        alarm_raise(ALARM_DRY_RUN);
+        drive_stop(STOP_DRY_RUN);
+    }
 }`,
        s: ` void test_stops_after_five_seconds_without_water(void)
 {
     run_for_ms(12000, RPM(2900), KW(7.4f));
     run_for_ms(4990, RPM(2900), KW(1.1f));
     TEST_FALSE(drive_is_stopped());
     run_for_ms(20, RPM(2900), KW(1.1f));
     TEST_EQUAL(STOP_DRY_RUN, drive_stop_reason());
 }` },
      { k: /./, fw: 1, t: 'Calm pressure control at low flow', c: 'Pump controller', f: 'src/pressure_ctrl.c', at: 58, n: 71, r: 'Please send the trace from the test bench before and after.',
        ask: 'The pressure loop swings at low flow. Add a dead band and stop the integral at the limits.', done: 'Small errors are ignored and the integral stops at the speed limits. On the bench the swing fell from 0.6 to 0.05 bar.',
        d: ` /* called every 10 ms from the control task */
 void pressure_ctrl_step(pressure_ctrl_t *c, float set_bar, float act_bar)
 {
     float err = set_bar - act_bar;
 
+    /* at low flow the noise of the sensor made the loop hunt */
+    if (fabsf(err) < c->dead_band)
+        err = 0.0f;
+
     float p = c->kp * err;
-    c->i += c->ki * err * DT_S;
-    drive_set_speed(p + c->i);
+    if (!c->at_limit)
+        c->i += c->ki * err * DT_S;
+
+    float out = p + c->i;
+    c->at_limit = out > c->max_rpm || out < c->min_rpm;
+    drive_set_speed(clampf(out, c->min_rpm, c->max_rpm));
 }`,
        s: ` void test_integral_stops_at_the_limit(void)
 {
     pressure_ctrl_t c = ctrl_default();
     for (int i = 0; i < 1000; i++)
         pressure_ctrl_step(&c, 6.0f, 2.0f);
     TEST_TRUE(c.at_limit);
     TEST_FLOAT(c.max_rpm, drive_speed(), 0.5f);
 }` }
    ],
    logistics: [
      { k: /ship|confirm|reject|tracking|event/i, t: 'Ship confirmation with every pallet number', c: 'Customer interface', f: 'maps/ship-confirm.ts', at: 13, n: 27, r: 'Their test system refuses more than 99 pallets in one message. Do we split?',
        ask: 'The customer rejects our ship confirmation because the pallet numbers are missing. Add them and send the net weight.', done: 'Every pallet is now a line of its own with its number and weight. Both test files were accepted.',
        d: ` export function shipConfirm(load: Load, partner: Partner): Segment[] {
   const out = [
     seg('HDR', load.orderNo, partner.code, stamp(load.leftAt)),
     seg('CAR', load.carrier.code, load.truckPlate),
   ]
-  out.push(seg('PAL', load.pallets.length))
+  for (const [i, p] of load.pallets.entries()) {
+    out.push(seg('PAL', i + 1, p.sscc.padStart(18, '0'), kg(p.gross - p.tare)))
+    for (const l of p.lines) out.push(seg('LIN', partner.itemOf(l.sku), l.units, l.batch ?? ''))
+  }
   return [...out, seg('END', out.length + 1)]
 }`,
        s: ` test('every pallet has its number and its lines', () => {
   const out = shipConfirm(load({ pallets: 3 }), partner)
   expect(out.filter((s) => s.id === 'PAL')).toHaveLength(3)
   expect(out[2].fields[1]).toMatch(/^[0-9]{18}$/)
 })` },
      { k: /./, t: 'Order lines without a unit', c: 'Customer interface', f: 'maps/order-in.ts', at: 22, n: 34, r: 'Is the default unit agreed in the onboarding sheet of every customer?',
        ask: 'Orders without a unit stop the whole file. Use the default unit of the customer and report the others.', done: 'A missing unit takes the default of the customer. An unknown one stops only its line and shows in the queue.',
        d: ` export function toOrderLine(s: Segment, partner: Partner): OrderLine {
   const [, lineNo, qty, unit, item] = s.fields
+  const code = unit || partner.defaultUnit
+  if (!UNITS[code]) throw new MapError('LINE_UNIT', lineNo, unit)
 
   return {
     line: Number(lineNo),
     sku: partner.items[item] ?? item,
-    quantity: Number(qty),
-    unit: UNITS[unit].id,
+    quantity: Number(qty) * UNITS[code].pieces,
+    unit: 'EA',
   }
 }`,
        s: ` test('a line without a unit takes the default of the customer', () => {
   const line = toOrderLine(seg('LIN', 1, 12, '', 'A-4471'), partner({ defaultUnit: 'CS' }))
   expect(line).toMatchObject({ quantity: 144, unit: 'EA' })
 })` }
    ]
  };
  /* what analysts ask their database: k = words in the title, f = file, q = query, h = heads of the result, g = one line of it (row number,
     random numbers of this person), n = lines, c = which column the chart shows */
  function pick2(R, a, b) { return R.range(a, b); }
  function sqlN(v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  var QRY = {
    insurance: [
      { k: /reserv|triangle|develop|quarterly|large loss|claims? run/i, f: 'paid_triangle.sql', n: 6, c: 2, h: ['accident_year', 'claims', 'm12', 'm24', 'm36', 'm48'],
        g: function (i, R) { var y = new Date(ctx.now).getFullYear() - i, a = R.range(6.1, 7.4), f = [1, 1.52, 1.74, 1.83], o = [String(y), sqlN(R.int(4200, 5900))]; f.forEach(function (x, j) { o.push(j <= i ? (a * x * (j ? R.range(0.985, 1.015) : 1)).toFixed(2) + 'M' : 'null'); }); return o; },
        q: `-- Motor liability, paid claims by accident year, in euro
SELECT c.accident_year,
       COUNT(DISTINCT c.claim_id) AS claims,
       SUM(p.amount) FILTER (WHERE p.month_no <= 12) AS m12,
       SUM(p.amount) FILTER (WHERE p.month_no <= 24) AS m24,
       SUM(p.amount) FILTER (WHERE p.month_no <= 36) AS m36,
       SUM(p.amount) FILTER (WHERE p.month_no <= 48) AS m48
FROM claims c
JOIN claim_payments p ON p.claim_id = c.claim_id
WHERE c.line = 'MOTOR_LIABILITY'
GROUP BY c.accident_year
ORDER BY c.accident_year DESC` },
      { k: /broker/i, f: 'broker_results.sql', n: 9, c: 4, h: ['broker', 'policies', 'premium', 'claims', 'loss_ratio'],
        g: function (i, R) { var p = R.int(180, 2400) * 1000, l = R.range(38, 96); return [genVals('broker' + i + ctx.world.org.id).co, sqlN(R.int(140, 2900)), sqlN(p), sqlN(Math.round(p * l / 100)), l.toFixed(1) + '%']; },
        q: `-- Result per broker, last 12 months
SELECT b.name AS broker,
       COUNT(DISTINCT p.policy_id) AS policies,
       SUM(p.earned_premium) AS premium,
       SUM(c.incurred) AS claims,
       ROUND(100.0 * SUM(c.incurred) / SUM(p.earned_premium), 1) AS loss_ratio
FROM policies p
JOIN brokers b ON b.broker_id = p.broker_id
LEFT JOIN claim_totals c ON c.policy_id = p.policy_id
WHERE p.earned_on >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY b.name
ORDER BY loss_ratio DESC` },
      { k: /./, f: 'loss_ratio_by_age.sql', n: 9, c: 5, h: ['age_band', 'region', 'policies', 'premium', 'claims', 'loss_ratio'],
        g: function (i, R) { var a = i % 3, p = R.int(400, 3900) * 1000, l = [88, 66, 58][a] + R.range(-9, 9); return [['18 to 24', '25 to 39', '40 to 64'][a], ['North', 'Lisbon', 'South'][Math.floor(i / 3)], sqlN(R.int(1900, 14800)), sqlN(p), sqlN(Math.round(p * l / 100)), l.toFixed(1) + '%']; },
        q: `-- Motor: loss ratio by age of the driver and region
SELECT p.age_band,
       p.region,
       COUNT(*) AS policies,
       SUM(p.earned_premium) AS premium,
       SUM(c.incurred) AS claims,
       ROUND(100.0 * SUM(c.incurred) / SUM(p.earned_premium), 1) AS loss_ratio
FROM policies p
LEFT JOIN claim_totals c ON c.policy_id = p.policy_id
WHERE p.line = 'MOTOR'
GROUP BY p.age_band, p.region
ORDER BY p.region, p.age_band` }
    ],
    hospital: [
      { k: /./, f: 'length_of_stay.sql', n: 8, c: 2, h: ['unit', 'discharges', 'avg_days', 'target', 'readmitted'],
        g: function (i, R) { var u = [['Heart failure', 5.1], ['Hip and knee', 2.9], ['Pneumonia', 4.6], ['Stroke', 5.8], ['General surgery', 3.7], ['Maternity', 2.3], ['Kidney', 4.9], ['Pediatrics', 2.8]][i]; return [u[0], sqlN(R.int(64, 420)), (u[1] + R.range(-0.4, 0.8)).toFixed(1), u[1].toFixed(1), R.range(3, 18).toFixed(1) + '%']; },
        q: `-- Average stay and readmissions, this quarter
SELECT g.name AS unit,
       COUNT(*) AS discharges,
       ROUND(AVG(d.days), 1) AS avg_days,
       g.target_days AS target,
       ROUND(100.0 * AVG(d.back_in_30_days), 1) AS readmitted
FROM discharges d
JOIN diagnosis_groups g ON g.group_id = d.group_id
WHERE d.discharged_on >= DATE_TRUNC('quarter', CURRENT_DATE)
GROUP BY g.name, g.target_days
ORDER BY discharges DESC` }
    ],
    software: [
      { k: /./, f: 'active_workspaces.sql', n: 4, c: 2, h: ['plan', 'workspaces', 'active_7d', 'runs_per_week', 'cancelled_30d'],
        g: function (i, R) { var p = [['Enterprise', 210, 96, 4180], ['Business', 1840, 88, 960], ['Team', 6200, 74, 240], ['Free', 31400, 31, 22]][i]; return [p[0], sqlN(p[1] + R.int(-40, 60)), (p[2] + R.range(-2, 2)).toFixed(1) + '%', sqlN(Math.round(p[3] * R.range(0.92, 1.1))), R.range(i * 0.6 + 0.2, i + 0.9).toFixed(1) + '%']; },
        q: `-- How active are the workspaces of each plan?
WITH runs AS (
  SELECT r.workspace_id, COUNT(*) AS runs
  FROM workflow_runs r
  WHERE r.started_at >= CURRENT_DATE - 7
  GROUP BY r.workspace_id
)
SELECT w.plan,
       COUNT(*) AS workspaces,
       ROUND(100.0 * COUNT(n.workspace_id) / COUNT(*), 1) AS active_7d,
       ROUND(AVG(n.runs)) AS runs_per_week,
       ROUND(100.0 * AVG(w.cancelled_30d), 1) AS cancelled_30d
FROM workspaces w
LEFT JOIN runs n ON n.workspace_id = w.workspace_id
GROUP BY w.plan` }
    ],
    retailer: [
      { k: /carrier|delivery|warehouse/i, f: 'delivery_days_by_carrier.sql', n: 5, c: 2, h: ['carrier', 'parcels', 'avg_days', 'on_time', 'lost'],
        g: function (i, R) { return [['Swift Parcel', 'Nordline', 'City Runner', 'Bulk and Home', 'Coastline Post'][i], sqlN(R.int(2100, 48000)), R.range(1.4, 4.8).toFixed(1), R.range(86, 99).toFixed(1) + '%', sqlN(R.int(0, 38))]; },
        q: `-- Days from the warehouse to the door, last 30 days
SELECT c.name AS carrier,
       COUNT(*) AS parcels,
       ROUND(AVG(p.delivered_on - p.shipped_on), 1) AS avg_days,
       ROUND(100.0 * AVG(p.on_time), 1) AS on_time,
       SUM(p.lost) AS lost
FROM parcels p
JOIN carriers c ON c.carrier_id = p.carrier_id
WHERE p.shipped_on >= CURRENT_DATE - 30
GROUP BY c.name
ORDER BY avg_days` },
      { k: /./, f: 'net_sales_by_store_size.sql', n: 9, c: 3, h: ['category', 'store_size', 'stores', 'net_sales', 'per_store'],
        g: function (i, R) { var s = [14, 37, 21][i % 3], v = R.int(90, 640) * 1000; return [['Rugs', 'Lighting', 'Garden'][Math.floor(i / 3)], ['Small', 'Medium', 'Large'][i % 3], String(s), sqlN(v), sqlN(Math.round(v / s))]; },
        q: `-- Net sales = sales - returns - discounts, without tax
SELECT i.category,
       s.size AS store_size,
       COUNT(DISTINCT s.store_id) AS stores,
       SUM(l.net_amount) AS net_sales,
       ROUND(SUM(l.net_amount) / COUNT(DISTINCT s.store_id)) AS per_store
FROM sales_lines l
JOIN stores s ON s.store_id = l.store_id
JOIN items i ON i.sku = l.sku
WHERE l.sold_on >= DATE_TRUNC('month', CURRENT_DATE)
GROUP BY i.category, s.size
ORDER BY i.category, stores` }
    ],
    carrental: [
      { k: /campaign|bid|budget|search|market|landing/i, f: 'cost_per_booking.sql', n: 7, c: 4, h: ['campaign', 'clicks', 'cost', 'bookings', 'cost_per_booking'],
        g: function (i, R) { var b = R.int(38, 640), c = b * R.range(7, 24); return [['Lisbon airport', 'Porto airport', 'Faro summer', 'Van rental', 'One-way Iberia', 'Weekend deals', 'Brand'][i], sqlN(Math.round(b * R.range(14, 32))), sqlN(c, 2), String(b), (c / b).toFixed(2)]; },
        q: `-- What does a booking cost per campaign? Last 7 days
SELECT a.campaign,
       SUM(a.clicks) AS clicks,
       SUM(a.cost) AS cost,
       COUNT(b.booking_id) AS bookings,
       ROUND(SUM(a.cost) / NULLIF(COUNT(b.booking_id), 0), 2) AS cost_per_booking
FROM ad_costs a
LEFT JOIN bookings b ON b.click_id = a.click_id
WHERE a.day >= CURRENT_DATE - 7
GROUP BY a.campaign
ORDER BY cost_per_booking` },
      { k: /./, f: 'booked_by_station.sql', n: 8, c: 3, h: ['station', 'car_group', 'cars', 'booked', 'avg_day_rate'],
        g: function (i, R) { return [['Lisbon Airport', 'Porto Airport', 'Faro Airport', 'Lisbon City'][Math.floor(i / 2)], i % 2 ? 'SUV' : 'Economy', String(R.int(40, 310)), R.range(52, 97).toFixed(1) + '%', (i % 2 ? R.range(52, 69) : R.range(26, 38)).toFixed(2)]; },
        q: `-- How full is the fleet in the next 14 days?
SELECT s.name AS station,
       f.car_group,
       COUNT(*) AS cars,
       ROUND(100.0 * AVG(f.booked_days / 14.0), 1) AS booked,
       ROUND(AVG(f.day_rate), 2) AS avg_day_rate
FROM fleet_days f
JOIN stations s ON s.station_id = f.station_id
WHERE f.day BETWEEN CURRENT_DATE AND CURRENT_DATE + 14
GROUP BY s.name, f.car_group
ORDER BY s.name, f.car_group` }
    ],
    consulting: [
      { k: /./, f: 'sales_by_region.sql', n: 8, c: 3, h: ['region', 'category', 'stores', 'sales', 'against_plan'],
        g: function (i, R) { return [['North', 'Center', 'Lisbon', 'South'][Math.floor(i / 2)], i % 2 ? 'Fresh food' : 'Household', String(R.int(18, 96)), sqlN(R.int(900, 7800) * 1000), (R.chance(0.5) ? '+' : '-') + R.range(0.4, 9.8).toFixed(1) + '%']; },
        q: `-- Client sales against the plan, year to date
SELECT r.name AS region,
       s.category,
       COUNT(DISTINCT s.store_id) AS stores,
       SUM(s.sales_eur) AS sales,
       ROUND(100.0 * (SUM(s.sales_eur) / SUM(p.plan_eur) - 1), 1) AS against_plan
FROM clean_sales s
JOIN regions r ON r.region_id = s.region_id
JOIN plan p ON p.store_id = s.store_id AND p.month = s.month
GROUP BY r.name, s.category
ORDER BY sales DESC` }
    ]
  };
  /* notebooks: text, code, what comes out. t = heading, x = text, a = first code cell, o = its result, b = second code cell, y = what the chart shows */
  var BOOKS = {
    consulting: [
      { k: /demand|forecast|backtest|baseline/i, t: 'Demand forecast against the client baseline', x: 'Weekly demand per product and store. The last 26 weeks were kept back: the model never saw them.', a: `history = load("clean_sales").query("week < @cut_off")
model = fit_demand(history, by=["store_id", "category"], seasons=52)
errors = compare(model, baseline, holdout)
errors.head()`, o: ['category', 'weeks', 'baseline_error', 'model_error', 'better_by'], g: function (i, R) { var b = R.range(17, 31), m = b * R.range(0.72, 0.9); return [['Fresh food', 'Household', 'Drinks', 'Garden', 'Pets'][i], '26', b.toFixed(1) + '%', m.toFixed(1) + '%', Math.round((1 - m / b) * 100) + '%']; },
        b: `plot(holdout.week, holdout.units, label="sold")
plot(holdout.week, model.predict(holdout), label="model")`, y: ['sold', 'model'] },
      { k: /./, t: 'Which customers are worth more than they cost?', x: 'Client data from January to November. Customers without a purchase in 12 months were left out before the groups were made.', a: `customers = load("customers").merge(orders_per_customer, on="customer_id")
groups = segment(customers, on=["orders", "margin", "days_since"], k=5)
groups.summary()`, o: ['group', 'customers', 'orders_a_year', 'margin', 'share_of_profit'], g: function (i, R) { return [['Regulars', 'Big baskets', 'Offer hunters', 'New this year', 'Fading'][i], sqlN(R.int(2100, 38000)), R.range(1, 14).toFixed(1), '€' + sqlN(R.range(4, 212), 2), [41, 28, 9, 14, 8][i] + '%']; },
        b: `profit = customers.groupby("month").margin.sum() / 1e6
plot(profit, label="profit")
plot(profit.rolling(3).mean(), label="average of 3 months")`, y: ['profit', 'average of 3 months'] }
    ],
    carrental: [
      { k: /./, t: 'Bookings by lead time and price', x: 'How bookings change when the price goes up, by car group. Trade fairs and holidays have a marker of their own.', a: `b = load("bookings").query("pickup >= '2025-01-01'")
curve = elasticity(b, price="day_rate", by=["car_group", "lead_days"])
curve.round(2)`, o: ['car_group', 'lead_days', 'bookings', 'day_rate', 'change_at_plus_10'], g: function (i, R) { return [['Economy', 'Economy', 'SUV', 'SUV', 'Van'][i], ['0 to 3', '14 to 30', '0 to 3', '14 to 30', '0 to 3'][i], sqlN(R.int(900, 14800)), R.range(28, 88).toFixed(2), '-' + R.range(3, 17).toFixed(1) + '%']; },
        b: `plot(week, actual, label="bookings")
plot(week, forecast, label="forecast")`, y: ['bookings', 'forecast'] }
    ]
  };
  /* log search: q = what was asked, v = services, m = [level, service, text] */
  var LOGS = {
    bank: { q: 'service:login AND duration_ms:>2000', v: ['login', 'accounts', 'cards', 'payments'], m: [['warn', 'login', 'slow answer from session store, 2412 ms, attempt 2 of 3'], ['info', 'login', 'customer signed in, device known, 3180 ms'], ['error', 'login', 'connection pool empty, waited 5000 ms, 200 of 200 in use'], ['info', 'accounts', 'balance read for 3 accounts, 41 ms'], ['warn', 'login', 'retry after timeout, node b2 answers again'], ['info', 'cards', 'limit read from cache, 2 ms'], ['error', 'login', 'request given up after 10000 ms, customer sees error 503'], ['info', 'payments', 'batch 0915 accepted, 1204 payments']] },
    retailer: { q: 'service:orders AND state:not_sent', v: ['orders', 'checkout', 'stock', 'pickup'], m: [['error', 'orders', 'warehouse refused order 7731904: post code missing'], ['info', 'orders', 'order 7731911 sent to warehouse, 3 lines'], ['warn', 'orders', 'order 7731904 parked, next try in 15 min'], ['info', 'checkout', 'payment confirmed, 84.90 EUR, order 7731915'], ['error', 'orders', 'warehouse refused order 7731886: unknown item 118204'], ['info', 'stock', 'sync finished, 41820 rows, 12 without a quantity'], ['info', 'pickup', 'order 7731702 ready in store LIS-1'], ['warn', 'checkout', 'price changed while in the cart, item 220417']] },
    other: { q: 'action:sign_in AND role:admin AND country:!home', v: ['auth', 'api', 'worker', 'billing'], m: [['warn', 'auth', 'admin signed in from a new country, second factor passed'], ['info', 'auth', 'session started, 14 days at most'], ['error', 'auth', 'five wrong passwords in 60 s, account locked for 15 min'], ['info', 'api', 'GET /v1/audit-log 200, 38 ms, 50 rows'], ['warn', 'auth', 'token used from two addresses within 10 s'], ['info', 'worker', 'run finished, 14 steps, 2.8 s'], ['info', 'auth', 'key rotated by the owner of the workspace'], ['error', 'billing', 'card declined, next try tomorrow at 09:00']] }
  };
  var FINDINGS = {
    deps: [['Critical', 'Memory overflow when a picture is resized', 'image-tools 4.2.1', '4.2.7', 'services/files'], ['High', 'Request smuggling through two length headers', 'http-front 2.9.0', '2.9.4', 'api'], ['High', 'Endless loop on a broken archive', 'zip-reader 1.14.0', '1.15.2', 'services/import'], ['Medium', 'Slow pattern on long addresses', 'mail-check 3.0.2', '3.1.0', 'web'], ['Medium', 'Weak random numbers in tests', 'fake-data 6.4.0', '7.0.0', 'tools'], ['Low', 'Old certificate list in the package', 'tls-roots 2026.2', '2026.11', 'services/webhooks']],
    rules: [['High', 'User input reaches a query without a check', 'sql-from-input', 'Use parameters', 'api/reports/export.ts:48'], ['High', 'Secret compared with ==', 'timing-compare', 'Use safeEqual()', 'services/webhooks/sign.ts:22'], ['Medium', 'Redirect to an address from the request', 'open-redirect', 'Check against the list', 'web/login/next.ts:15'], ['Medium', 'Cookie without the secure flag', 'cookie-flags', 'Add secure: true', 'services/auth/device.ts:31'], ['Low', 'Error text shows the file path', 'error-leak', 'Send a code only', 'api/errors.ts:9'], ['Low', 'Unused permission in the token', 'token-scope', 'Remove files:write', 'services/import/token.ts:17']]
  };
  var CALLS = [['Runs', [['POST', '/v1/workflows/:id/runs', 'Start a run'], ['GET', '/v1/runs/:id', 'Read a run'], ['POST', '/v1/runs/:id/cancel', 'Stop a run']]], ['Workflows', [['GET', '/v1/workflows', 'List workflows'], ['PATCH', '/v1/workflows/:id', 'Change a workflow']]], ['Webhooks', [['POST', '/v1/webhooks', 'Add a webhook'], ['DELETE', '/v1/webhooks/:id', 'Remove a webhook']]], ['Audit log', [['GET', '/v1/audit-log', 'List entries']]]];
  /* software under test: the page people see and what it sends */
  var TRYOUT = {
    insurance: { t: 'Motor policy, new quote', f: [['Driver born on', 'Dec 30, 2001'], ['First day of cover', 'Dec 31, 2026'], ['Post code', '1100-062'], ['Car', 'Compact, petrol, 2022'], ['Yearly distance', '12,000 km'], ['Telematics', 'Yes']], r: [['Base premium', '312.00'], ['Driver age, 25', '1.24'], ['Region', '1.08'], ['Telematics cap', '0.90'], ['Tax, 9%', '33.84'], ['Premium a year', '409.88']], b: 'Rate again', q: [['POST', '/rating/quote', '200', '184 ms'], ['GET', '/rating/factors?step=driver_age', '200', '22 ms'], ['GET', '/customers/lookup', '200', '61 ms']] },
    hospital: { t: 'Order set: chest pain, first hour', f: [['Heart tracing, 12 leads', 'Now'], ['Troponin', 'Now and after 1 h'], ['Aspirin', '300 mg, once'], ['Chest X-ray', 'Within 30 min'], ['Oxygen', 'Below 92% only'], ['Heart monitor', 'Continuous']], r: [['Orders in the set', '14'], ['Ticked at the start', '6'], ['Alert: aspirin allergy', 'Shown'], ['Alert: anticoagulant', 'Shown'], ['Duplicate check', 'Passed'], ['Version', '12, draft']], b: 'Test as a nurse', q: [['CHECK', 'Allergy rule', 'OK', '3 cases'], ['CHECK', 'Dose limits', 'OK', '8 cases'], ['CHECK', 'Print layout', 'Open', '1 case']] },
    software: { t: 'Workflow: new supplier approval', f: [['Trigger', 'Form is sent'], ['Step 1', 'Check the tax number'], ['Step 2', 'Approval, 2 of 3 people'], ['Step 3', 'Create the supplier'], ['Step 4', 'Send a message'], ['Time zone', 'Lisbon']], r: [['Run', 'No. 88213'], ['State', 'Waiting'], ['Yes votes', '1 of 2'], ['Waiting for', '1 approver'], ['Steps done', '1 of 4'], ['Started', '4 min ago']], b: 'Run again', q: [['POST', '/v1/workflows/118/runs', '202', '96 ms'], ['GET', '/v1/runs/88213', '200', '31 ms'], ['POST', '/v1/steps/3/decide', '200', '74 ms']] }
  };
  var FILES = {
    software: 'api/audit/list.ts api/runs/start.ts api/errors.ts services/approvals/decide.ts services/auth/session.ts services/webhooks/retry.ts services/webhooks/sign.ts web/editor/Canvas.tsx web/settings/Approvals.tsx',
    bank: 'cards/limits/CardLimitService.kt cards/limits/LimitCache.kt lending/interest/DailyInterest.kt lending/loan/Loan.kt payments/batch/BatchReader.kt payments/mapping/CreditTransferMapper.kt',
    insurance: 'billing/notice/DueNotice.java policy/change/PolicyChange.java rating/RatingStep.java rating/motor/DriverAgeStep.java rating/motor/RegionStep.java rating/tax/PremiumTaxStep.java',
    carrental: 'counter/session.ts services/rates/quote.ts services/rates/table.ts signals/margin.py signals/stations.py web/search/Results.tsx',
    retailer: 'checkout/gift.ts checkout/totals.ts jobs/feed.ts jobs/price-import.ts stock/apply-sync.ts stock/pickups.ts web/product/Stock.tsx',
    consulting: 'pipeline/clean_sales.py pipeline/rates.py search/find_clauses.py search/rerank.py',
    manufacturer: 'src/alarm.c src/drive.c src/dry_run.c src/main.c src/pressure_ctrl.c src/pressure_ctrl.h',
    logistics: 'maps/order-in.ts maps/ship-confirm.ts maps/units.ts partners/list.ts queue/watch.ts'
  };
  var TOK = new RegExp('(//.*$|/\\*.*?(?:\\*/|$)|^\\s*\\*(?:\\s.*|/)?$|^--.*$|(?:^|\\s)# .*$)|("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'|`[^`]*`)|\\b(' + ('import from export async function const let return await if else for of in throw new select where while try catch class extends implements interface type enum null true false this fun val var object private public protected override final package require is when static void float double int bool boolean struct def None True False not and or lambda with as raise except pass continue ' +
    'SELECT FROM WHERE GROUP BY ORDER JOIN LEFT ON AS AND OR COUNT SUM AVG ROUND LIMIT WITH DESC ASC BETWEEN INTERVAL DATE CASE WHEN THEN ELSE END DISTINCT HAVING FILTER NULL IS NOT IN').split(' ').join('|') + ')\\b|(\\b\\d[\\d_.]*[a-z]?\\b)|(@[A-Za-z_]\\w*)|([A-Za-z_]\\w*)(?=\\()', 'g');
  /* colors for a line of code: comment, text, keyword, number, annotation, call */
  function hue(line) {
    var out = '', at = 0;
    line.replace(TOK, function (m, com, str, key, num, deco) {
      var i = arguments[arguments.length - 2]; out += esc(line.slice(at, i)) + '<i class="' + (com ? 'c' : str ? 's' : key ? 'k' : num ? 'n' : deco ? 'd' : 'f') + '">' + esc(m) + '</i>'; at = i + m.length; return m;
    });
    return out + esc(line.slice(at));
  }
  function linesOf(t) { return t.split('\n').map(function (l) { return { m: l.charAt(0), s: l.slice(1) }; }); }
  function langOf(f) { return f.slice(f.lastIndexOf('.') + 1); }
  function baseOf(f) { return f.split('/').pop(); }
  function testOf(x) { var l = langOf(x.f), n = baseOf(x.f).replace(/\.\w+$/, ''), d = x.f.slice(0, x.f.lastIndexOf('/') + 1); return l === 'ts' ? d + n + '.test.ts' : l === 'py' || l === 'c' ? 'tests/test_' + n + '.' + l : d + n + 'Test.' + l; }
  function countOf(x) { var p = 0, m = 0; linesOf(x.d).forEach(function (l) { if (l.m === '+') p++; else if (l.m === '-') m++; }); return [p, m]; }
  function testNames(x) { var o = [], re = /test\('([^']+)'|fun "([^"]+)"|(?:def|void) (test_\w+)|void (\w+)\(\) \{/g, m; while ((m = re.exec(x.s))) o.push(m[1] || m[2] || (m[3] || m[4]).replace(/^test_/, '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, function (a, b, c) { return b + ' ' + c.toLowerCase(); })); return o; }
  /* the change behind a work item: the words of its title decide, else the item itself */
  function taskFor(c, it) {
    var L = SRC[c.world.org.id] || SRC.insurance, t = it ? it.title || '' : '', i;
    for (i = 0; i < L.length; i++) if (L[i].k.source !== '.' && L[i].k.test(t)) return L[i];
    return L[OS.hash((it ? it.seed : 'x') + 'src') % L.length];
  }
  function matchOf(L, t, seed) { for (var i = 0; i < L.length; i++) if (L[i].k.source !== '.' && L[i].k.test(t)) return L[i]; return L[L.length - 1]; }
  function codeItem() { return st.rec ? st.rec.item : ctx.queue[Math.max(0, st.item)] || ctx.queue[0] || null; }
  function repoName() { return slug(ctx.company.split(' ')[0]); }
  function branchOf(who, x) { return slug(who.split(' ')[0]) + '/' + slug(x.t); }
  function cdTop(a, mid, end) { return '<header class="cd-top"><i class="ap-logo" aria-hidden="true">' + gl('code', 12) + '</i><b>' + esc(nm(a)) + '</b>' + (mid || '') + (end || '') + '<span class="ap-me" aria-hidden="true">' + av(ctx.person.name) + '</span></header>'; }
  function srcLines(L, at, all) { return L.map(function (l, i) { return '<span class="cd-l' + (l.m === '+' || all ? ' is-new' : '') + (l.m === '+' && !all ? ' is-add' : '') + '" data-n="' + (at + i) + '">' + (hue(l.s) || ' ') + '</span>'; }).join(''); }
  function twoLines(seed, names) {
    var R = OS.rng(OS.hash(seed + 'nb')), a = [], b = [], i, v = 60, W = 560, H = 150, s = '';
    for (i = 0; i < 27; i++) { v = OS.clamp(v + R.range(-11, 11) + (62 - v) * 0.12, 18, 112); a.push(v); b.push(OS.clamp(v + R.range(-8, 8), 14, 118)); }
    function path(l) { return l.map(function (y, k) { return (k ? 'L' : 'M') + (34 + k * 20) + ' ' + (134 - y).toFixed(1); }).join(''); }
    for (i = 0; i < 4; i++) s += '<path class="nb-g" d="M34 ' + (134 - i * 38) + 'H554"/><text x="26" y="' + (138 - i * 38) + '" text-anchor="end">' + i * 20 + '</text>';
    return '<svg class="nb-ch" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + s + '<path class="nb-a" d="' + path(a) + '"/><path class="nb-b" d="' + path(b) + '"/></svg><p class="nb-k"><i class="a"></i>' + esc(names[0]) + '<i class="b"></i>' + esc(names[1]) + '</p>';
  }
  function resultOf(Q, seed) { var R = OS.rng(OS.hash(seed + Q.f)), o = [], i; for (i = 0; i < Q.n; i++) o.push(Q.g(i, R)); return o; }
  function outTable(h, rows) { return '<table class="cd-out num"><thead><tr>' + h.map(function (x, j) { return '<th' + (j && numeric(rows, j) ? ' class="r"' : '') + '>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr class="cd-r">' + r.map(function (x, j) { return '<td' + (j && numeric(rows, j) ? ' class="r"' : '') + (x === 'null' ? ' data-nil="1"' : '') + '>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
  function numeric(rows, j) { return rows.every(function (r) { return /^(?:null|[-+€]?[\d.,]+[%M]?)$/.test(r[j]); }); }

  var CODE = {
    /* an editor: files, tabs, the change in the margin, a small map of the file, a terminal below; firmware people see the values of the running drive */
    ed: function (a, x) {
      var two = +a.v.f === 1, test = testOf(x), L = linesOf(two ? x.s : x.d).filter(function (l) { return l.m !== '-'; }), at = two ? 7 : x.at, file = two ? test : x.f, dirs = {}, tree = '', names = testNames(x), dry = /dry/.test(x.f);
      (FILES[ctx.world.org.id] || FILES.insurance).split(' ').concat(test).sort().forEach(function (f) { var d = f.slice(0, f.lastIndexOf('/')); (dirs[d] = dirs[d] || []).push(f); });
      Object.keys(dirs).sort().forEach(function (d) {
        tree += '<span class="cd-d" aria-hidden="true">' + gl('folder', 12) + '<span>' + esc(d) + '</span></span>' + dirs[d].map(function (f) {
          var k = f === x.f ? 0 : f === test ? 1 : -1, inner = gl('file', 12) + '<span>' + esc(baseOf(f)) + '</span>' + (k < 0 ? '' : '<b>' + (k ? 'U' : 'M') + '</b>');
          return k < 0 ? '<span class="cd-f" aria-hidden="true">' + inner + '</span>' : btn('file', k, 'cd-f' + (f === file ? ' is-on' : ''), inner);
        }).join('');
      });
      var fw = x.fw ? '<div class="cd-panel"><p class="cd-pt" aria-hidden="true"><span class="is-on">Watch</span><span>Breakpoints</span><span>Trace</span><em>drive connected, running</em></p><table class="cd-w num"><tbody>' + (dry ? [['speed_rpm', '2900.0'], ['power_kw', '1.12'], ['least', '4.80'], ['d->below_ms', '3240']] : [['set_bar', '4.00'], ['act_bar', '3.98'], ['c->i', '1412.6'], ['c->at_limit', 'false']]).map(function (w) { return '<tr><td>' + esc(w[0]) + '</td><td>' + w[1] + '</td></tr>'; }).join('') + '</tbody></table></div>'
        : '<div class="cd-panel"><p class="cd-pt" aria-hidden="true"><span>Problems</span><span>Output</span><span class="is-on">Terminal</span></p><pre>$ make test only=' + esc(baseOf(x.f).replace(/\.\w+$/, '')) + '\n' + names.slice(0, 2).map(function (n, i) { return '  <b>ok</b>  ' + esc(n) + '  <i>' + (9 + i * 5) + ' ms</i>'; }).join('\n') + '\n  ' + x.n + ' tests, ' + x.n + ' passed</pre></div>';
      return cdTop(a, '<span class="cd-path">' + esc(repoName()) + '</span>', '<span class="cd-run" aria-hidden="true">' + gl('play', 11) + ' ' + (x.fw ? 'Debug' : 'Run tests') + '</span>') +
        '<div class="cd-body"><nav class="cd-tree scroll" aria-label="Files"><em>' + esc(repoName()) + '</em>' + tree + '</nav><div class="cd-main"><div class="cd-tabs">' + [x.f, test].map(function (f, i) { return btn('file', i, 'cd-t' + (f === file ? ' is-on' : ''), esc(baseOf(f)) + (i ? '' : '<i aria-hidden="true"></i>')); }).join('') + '</div><p class="cd-crumb" aria-hidden="true">' + esc(file.split('/').join(' > ')) + '</p>' +
        '<div class="cd-edit"><pre class="cd-src scroll" tabindex="0" aria-label="' + esc(file) + '"><code>' + srcLines(L, at) + '</code></pre><i class="cd-mini" aria-hidden="true">' + L.map(function (l) { var n = l.s.length, d = l.s.search(/\S/); return '<u' + (l.m === '+' ? ' class="a"' : '') + ' style="margin-left:' + Math.max(0, d) * 0.6 + 'px;width:' + Math.min(44, Math.max(0, n - Math.max(0, d)) * 0.6).toFixed(0) + 'px"></u>'; }).join('') + '</i></div>' + fw + '</div></div>' +
        '<footer class="cd-stat num" aria-hidden="true"><span>' + gl('branch', 11) + ' ' + esc(branchOf(ctx.person.name, x)) + '</span><span>0 errors, 0 warnings</span><span class="r">Ln ' + (at + 9) + ', Col 5</span><span>Spaces: ' + (/ts|c/.test(langOf(file)) && !x.fw ? 2 : 4) + '</span><span>UTF-8</span><span>' + langOf(file).toUpperCase() + '</span></footer>';
    },
    /* a coding assistant in a terminal: what was asked, what it read, changed and ran */
    term: function (a, x) {
      var L = linesOf(x.d), n = x.at - 1, o = [], c = countOf(x), first = -1, last = 0, test = testOf(x), rows = 0;
      L.forEach(function (l, i) { if (l.m !== '-') n++; l.n = l.m === '-' ? n + 1 : n; if (l.m !== ' ') { if (first < 0) first = i; last = i; } });
      L.forEach(function (l, i) { var near = l.m !== ' ' || (L[i - 1] && L[i - 1].m !== ' ') || (L[i + 1] && L[i + 1].m !== ' '); if (i < first - 1 || i > last + 1 || !near || rows > 15) return; rows++; o.push('<span class="tm-l is-new' + (l.m === '+' ? ' add' : l.m === '-' ? ' del' : '') + '" data-n="' + l.n + '"><b>' + (l.m === ' ' ? ' ' : l.m) + '</b> ' + hue(l.s) + '</span>'); });
      function call(what, on, res) { return '<p class="tm-c is-new"><b>' + what + '</b> ' + esc(on) + ' <span>' + res + '</span></p>'; }
      return cdTop(a, '<span class="cd-path">' + esc(repoName()) + ', ' + esc(branchOf(ctx.person.name, x)) + '</span>') + '<div class="tm scroll cd-src"><p class="tm-q"><b>&gt;</b> ' + esc(x.ask) + '</p><p class="tm-b is-new">I read the code and everything that calls it first.</p>' + call('Read', x.f, L.length + x.at + ' lines') + call('Search', (/(?:function|fun|def|void|class|object) (\w+)/.exec(x.d) || [0, 'main'])[1], '4 places in 3 files') + call('Edit', x.f, '+' + c[0] + ' -' + c[1]) + '<pre class="tm-d">' + o.join('') + '</pre>' + call('Write', test, x.s.split('\n').length + ' lines') + call('Run', 'make test', x.n + ' passed, 1.' + x.n % 10 + ' s') + '<p class="tm-b is-new">' + esc(x.done) + '</p></div>' +
        '<div class="tm-in" aria-hidden="true"><b>&gt;</b><i></i><span>Ask for a change</span></div><footer class="cd-stat num" aria-hidden="true"><span>asks before it changes a file</span><span class="r">' + (12 + x.n % 30) + '% of the context used</span></footer>';
    },
    /* a plain terminal: a fix goes to the test shop */
    sh: function (a, x) {
      var L = [['$', 'make test'], ['', x.n + ' tests, ' + x.n + ' passed, 2.4 s'], ['$', 'make build'], ['', 'web        412 kB   ok'], ['', 'jobs        88 kB   ok'], ['', 'handheld   196 kB   ok'], ['$', 'make deploy to=test-shop'], ['', 'waiting for approval ... approved by ' + (ctx.circle.mgr ? ctx.circle.mgr.name : 'the lead')], ['', 'copying 3 parts ... done'], ['', 'warming up ... 200 ok, 118 ms'], ['', 'live at test-shop, build ' + (3100 + x.n * 7)], ['$', 'tail -f logs/' + baseOf(x.f).replace(/\.\w+$/, '') + '.log'], ['', '16:41:07 info  ' + low(x.t)], ['', '16:41:09 info  41820 rows read, 0 left out'], ['', '16:41:12 info  done in 4.8 s']];
      return cdTop(a, '<span class="cd-path">~/' + esc(repoName()) + '</span>') + '<div class="tm scroll cd-src">' + L.map(function (l) { return '<p class="tm-s is-new">' + (l[0] ? '<b>$</b> ' : '') + esc(l[1]) + '</p>'; }).join('') + '<p class="tm-s"><b>$</b> <i class="tm-cur"></i></p></div>';
    },
    /* a change that waits for its review */
    pr: function (a, x, it) {
      var rev = /^review|agent|reads? /i.test(it ? it.title : ''), P = ctx.circle.peers, who = rev && P.length ? P[0].name : ctx.person.name, other = rev || !P.length ? ctx.person.name : P[0].name, test = testOf(x), two = +a.v.f === 1, L = linesOf(two ? x.s : x.d), o = (two ? 6 : x.at) - 1, n = o, c = countOf(x), no = 1800 + OS.hash(x.t + (it ? it.seed : '')) % 2400, marks = [], pane = +a.v.p || 0;
      var rows = L.map(function (l, i) { if (two) l.m = '+'; if (l.m !== '+') o++; if (l.m !== '-') n++; if (l.m === '+') marks.push(i); return '<span class="cd-l is-new' + (l.m === '+' ? ' add' : l.m === '-' ? ' del' : '') + '" data-o="' + (l.m === '+' ? '' : o) + '" data-n="' + (l.m === '-' ? '' : n) + '"><b>' + (l.m === ' ' ? ' ' : l.m) + '</b>' + (hue(l.s) || ' ') + '</span>'; });
      if (!two && marks.length) rows.splice(marks[Math.floor(marks.length * 0.6)] + 1, 0, '<div class="pr-say">' + av(other) + '<div><b>' + esc(other) + '</b> <em>' + (2 + no % 20) + ' min ago</em><p>' + esc(x.r) + '</p></div></div>');
      var K = [['Unit tests', x.n + ' passed'], ['Types and lint', 'no findings'], ['Security scan', 'no findings'], ['Build', '2 min 14 s'], ['Preview', 'running']];
      return cdTop(a, '<span class="cd-path">' + esc(repoName()) + ' / main</span>') + '<div class="pr-h"><h3>' + esc(x.t) + ' <span class="num">#' + no + '</span></h3><p><span class="pr-st">Open</span><b>' + esc(who) + '</b> wants to merge ' + (2 + no % 4) + ' commits from <code>' + esc(branchOf(who, x)) + '</code> into <code>main</code></p><nav>' + ['Files changed', 'Checks'].map(function (t, i) { return btn('pane', i, i === pane ? 'is-on' : '', t + ' <b class="num">' + (i ? K.length : 2) + '</b>'); }).join('') + '<span class="num"><b class="u">+' + (c[0] + x.s.split('\n').length) + '</b> <b class="d">-' + c[1] + '</b></span></nav></div>' +
        (pane ? '<ul class="pr-k scroll">' + K.map(function (k, i) { return '<li class="cd-r" data-ok="' + (i < 4 ? 1 : 0) + '"><i aria-hidden="true"></i><b>' + k[0] + '</b><span>' + k[1] + '</span></li>'; }).join('') + '<li class="pr-m"><span>' + esc(other) + (rev ? ' has to approve' : ' was asked for a review') + '. The change can be merged after one approval.</span></li></ul>'
          : '<div class="cd-body"><nav class="cd-tree scroll" aria-label="Files"><em>2 files</em>' + [x.f, test].map(function (f, i) { return btn('file', i, 'cd-f' + (i === (two ? 1 : 0) ? ' is-on' : ''), gl('file', 12) + '<span>' + esc(baseOf(f)) + '</span><b class="num">+' + (i ? x.s.split('\n').length : c[0]) + '</b>'); }).join('') + '</nav><div class="cd-main"><p class="cd-crumb">' + esc(two ? test : x.f) + '</p><pre class="cd-src scroll" tabindex="0" aria-label="' + esc(two ? test : x.f) + '"><code>' + rows.join('') + '</code></pre></div></div>');
    },
    /* a query and what came back */
    sql: function (a, x, it) {
      var Q = matchOf(QRY[ctx.world.org.id] || QRY.hospital, (it ? it.title : '') + ' ' + (st.rec ? st.rec.wf.name : '')), rows = resultOf(Q, ctx.person.seed + a.name), T = {}, al = {}, m, re = /(?:FROM|JOIN) (\w+)(?: (\w))?\b/g, chart = +a.v.o === 1, c = Q.c, max = 0, L = Q.q.split('\n');
      while ((m = re.exec(Q.q))) { T[m[1]] = T[m[1]] || []; if (m[2]) al[m[2]] = m[1]; }
      re = /\b([a-z])\.(\w+)/g; while ((m = re.exec(Q.q))) if (al[m[1]] && T[al[m[1]]].indexOf(m[2]) < 0) T[al[m[1]]].push(m[2]);
      var val = rows.map(function (r) { var v = numOf(r[c]) || 0; max = Math.max(max, v); return v; });
      return cdTop(a, '<span class="cd-path">' + esc(slug(ctx.company).replace(/-/g, '_')) + ', reporting</span>', '<span class="cd-run" aria-hidden="true">' + gl('play', 11) + ' Run</span>') + '<div class="cd-body"><nav class="cd-tree cd-tree--db" aria-label="Tables"><em>Tables</em>' + Object.keys(T).map(function (t) { return '<span class="cd-d">' + gl('sheet', 12) + '<span>' + esc(t) + '</span></span>' + T[t].slice(0, 6).map(function (f) { return '<span class="cd-f">' + esc(f) + '</span>'; }).join(''); }).join('') + '</nav><div class="cd-main"><div class="cd-tabs"><span class="cd-t is-on">' + esc(Q.f) + '<i aria-hidden="true"></i></span></div><pre class="cd-src scroll" tabindex="0" aria-label="' + esc(Q.f) + '"><code>' + srcLines(L.map(function (l) { return { m: ' ', s: l }; }), 1, true) + '</code></pre>' +
        '<div class="cd-res"><p class="cd-pt">' + ['Results', 'Chart'].map(function (t, i) { return btn('out', i, (i === 1) === chart ? 'is-on' : '', t); }).join('') + '<em class="num">' + rows.length + ' rows, 1.' + OS.hash(Q.f) % 10 + ' s</em></p><div class="scroll">' + (chart ? '<ul class="cd-bars">' + rows.map(function (r, i) { return '<li class="cd-r"><span>' + esc(r[0] + (/[a-z]/i.test(r[1]) ? ', ' + r[1] : '')) + '</span><i style="width:' + Math.max(2, val[i] / (max || 1) * 62).toFixed(0) + '%"></i><b class="num">' + esc(r[c]) + '</b></li>'; }).join('') + '</ul>' : outTable(Q.h, rows)) + '</div></div></div></div>';
    },
    /* a notebook: text, code, a table, a chart */
    nb: function (a, x, it) {
      var B = matchOf(BOOKS[ctx.world.org.id] || BOOKS.consulting, it ? it.title : ''), R = OS.rng(OS.hash(ctx.person.seed + a.name + B.t)), rows = [0, 1, 2, 3, 4].map(function (i) { return B.g(i, R); }), k = 11 + R.int(0, 40);
      function cell(n, code) { return '<div class="nb-c"><b class="num" aria-hidden="true">[' + n + ']</b><pre class="cd-src"><code>' + srcLines(code.split('\n').map(function (l) { return { m: ' ', s: l }; }), 1, true) + '</code></pre></div>'; }
      return cdTop(a, '<span class="cd-path">' + esc(slug(B.t).slice(0, 34).replace(/-\w*$/, '')) + '</span>', '<span class="cd-run" aria-hidden="true">' + gl('play', 11) + ' Run all</span>') + '<div class="nb scroll"><div class="nb-t"><h3>' + esc(B.t) + '</h3><p>' + esc(B.x) + '</p></div>' + cell(k, B.a) + '<div class="nb-o">' + outTable(B.o, rows) + '</div>' + cell(k + 1, B.b) + '<div class="nb-o">' + twoLines(ctx.person.seed + B.t, B.y) + '</div></div>';
    },
    /* log search: how many lines when, and the lines */
    log: function (a) {
      var D = LOGS[ctx.world.org.id] || LOGS.other, R = OS.rng(OS.hash(ctx.person.seed + a.name)), t = ctx.now, hot = R.int(17, 25), cnt = {}, rows = [], i, bars = '', sel = a.v.sel != null ? +a.v.sel : -1;
      for (i = 0; i < 40; i++) { var h = R.int(4, 13) + (Math.abs(i - hot) < 3 ? R.int(12, 26) : 0); bars += '<i style="height:' + h * 2.4 + '%"' + (Math.abs(i - hot) < 3 ? ' class="e"' : '') + '></i>'; }
      for (i = 0; i < 20; i++) { var m = D.m[(i * 3 + 1) % D.m.length]; t -= R.int(300, 19000); cnt[m[1]] = (cnt[m[1]] || 0) + R.int(9, 120); rows.push([t, m]); }
      return cdTop(a) + '<div class="lg-q"><code>' + esc(D.q) + '</code><span class="num">Last 4 hours</span></div><div class="lg-b" aria-hidden="true">' + bars + '</div><div class="cd-body"><nav class="cd-tree" aria-label="Services"><em>Service</em>' + D.v.map(function (v) { return '<span class="cd-f"><span>' + v + '</span><b class="num">' + (cnt[v] || 3) + '</b></span>'; }).join('') + '<em>Level</em><span class="cd-f"><span>error</span><b class="num">' + R.int(20, 90) + '</b></span><span class="cd-f"><span>warn</span><b class="num">' + R.int(60, 190) + '</b></span><span class="cd-f"><span>info</span><b class="num">' + R.int(900, 4800) + '</b></span></nav><div class="lg scroll">' + rows.map(function (r, i) {
        var d = new Date(r[0]); return btn('row', i, 'lg-r cd-r' + (i === sel ? ' is-on' : ''), '<span class="num">' + hhmm(d) + ':' + pad(d.getSeconds()) + '.' + String(r[0] % 1000 + 1000).slice(1) + '</span><b data-l="' + r[1][0] + '">' + r[1][0] + '</b><span>' + r[1][1] + '</span><span class="lg-m">' + esc(r[1][2]) + '</span>') + (i === sel ? '<dl class="lg-d"><dt>host</dt><dd>' + r[1][1] + '-' + (1 + i % 4) + '</dd><dt>trace</dt><dd class="num">' + (OS.hash('tr' + i) >>> 0).toString(16) + '</dd><dt>build</dt><dd class="num">' + (3100 + OS.hash(a.name) % 90) + '</dd></dl>' : '');
      }).join('') + '</div></div>';
    },
    /* one error with its trace */
    err: function (a, x, it) {
      var L = (SRC[ctx.world.org.id] || SRC.software).filter(function (s) { return s.e; }), sel = a.v.sel != null ? +a.v.sel : Math.max(0, L.indexOf(x)), e = L[sel] || L[0], R = OS.rng(OS.hash(e.t + ctx.person.seed)), D = linesOf(e.d).filter(function (l) { return l.m !== '+'; }), hit = 0, fn = (/(?:function|const|def) (\w+)/.exec(e.d) || [0, 'main'])[1], bars = '', i;
      D.some(function (l, k) { if (l.m === '-') { hit = k; return true; } return false; });
      for (i = 0; i < 30; i++) bars += '<i style="height:' + (i > 21 ? R.int(38, 100) : R.int(4, 22)) + '%"' + (i > 21 ? ' class="e"' : '') + '></i>';
      return cdTop(a, '<span class="cd-path">production, last 14 days</span>') + '<div class="cd-body"><nav class="er-l scroll" aria-label="Errors">' + L.map(function (s, i) { var r = OS.rng(OS.hash(s.t + ctx.person.seed)); return btn('row', i, 'cd-r' + (i === sel ? ' is-on' : ''), '<b>' + esc(s.e.split(':')[0]) + '</b><span>' + esc(s.e.split(': ').slice(1).join(': ')) + '</span><em class="num">' + sqlN(r.int(40, 2900)) + ' events, ' + esc(baseOf(s.f)) + '</em>'); }).join('') + '</nav><div class="cd-main scroll"><div class="er-h"><h3>' + esc(e.e) + '</h3><p>' + esc(e.f) + ' in ' + esc(fn) + '</p><dl class="num"><div><dt>Events</dt><dd>' + sqlN(R.int(320, 2900)) + '</dd></div><div><dt>People</dt><dd>' + R.int(18, 240) + '</dd></div><div><dt>First seen</dt><dd>' + fmtDate(new Date(ctx.now - 8 * 864e5)) + '</dd></div><div><dt>Last seen</dt><dd>' + R.int(1, 9) + ' min ago</dd></div></dl><div class="lg-b" aria-hidden="true">' + bars + '</div></div><p class="cd-crumb">' + esc(e.f) + ', line ' + (e.at + hit) + '</p><pre class="cd-src"><code>' +
        D.slice(Math.max(0, hit - 3), hit + 4).map(function (l, k) { var n = Math.max(0, hit - 3) + k; return '<span class="cd-l' + (n === hit ? ' del' : '') + '" data-n="' + (e.at + n) + '">' + (hue(l.s) || ' ') + '</span>'; }).join('') + '</code></pre><ul class="er-f num"><li>api/router.ts, line 88, in handle</li><li>lib/route.ts, line 41, in run</li><li>lib/server.ts, line 17, in onRequest</li></ul></div></div>';
    },
    /* findings of a scanner */
    sec: function (a) {
      var dep = !/semgrep|code|rule/i.test(a.name), F = dep ? FINDINGS.deps : FINDINGS.rules, sel = a.v.sel != null ? +a.v.sel : 0, f = F[sel], n = {}; F.forEach(function (x) { n[x[0]] = (n[x[0]] || 0) + 1; });
      return cdTop(a, '<span class="cd-path">' + esc(repoName()) + ', main, checked ' + (dep ? '20' : '6') + ' min ago</span>') + '<div class="sf-k">' + ['Critical', 'High', 'Medium', 'Low'].map(function (k) { return '<span data-v="' + k + '"><b class="num">' + (n[k] || 0) + '</b> ' + k + '</span>'; }).join('') + '</div><div class="cd-body"><div class="cd-main scroll"><table class="cd-out sf"><thead><tr><th>Severity</th><th>Finding</th><th>' + (dep ? 'Package' : 'Rule') + '</th><th>' + (dep ? 'Fixed in' : 'Fix') + '</th></tr></thead><tbody>' + F.map(function (x, i) { return '<tr class="cd-r' + (i === sel ? ' is-on' : '') + '"><td><b data-v="' + x[0] + '">' + x[0] + '</b></td><td>' + btn('row', i, '', esc(x[1])) + '</td><td class="num">' + esc(x[2]) + '</td><td class="num">' + esc(x[3]) + '</td></tr>'; }).join('') + '</tbody></table></div><aside class="sf-d"><b data-v="' + f[0] + '">' + f[0] + '</b><h3>' + esc(f[1]) + '</h3><dl><dt>' + (dep ? 'Package' : 'Rule') + '</dt><dd class="num">' + esc(f[2]) + '</dd><dt>Found in</dt><dd>' + esc(f[4]) + '</dd><dt>' + (dep ? 'Fixed in' : 'Fix') + '</dt><dd class="num">' + esc(f[3]) + '</dd><dt>Open since</dt><dd>' + fmtDate(new Date(ctx.now - (2 + sel * 5) * 864e5)) + '</dd><dt>Owner</dt><dd>' + esc((ctx.circle.peers[sel % Math.max(1, ctx.circle.peers.length)] || ctx.person).name) + '</dd></dl></aside></div>';
    },
    /* runs of the pipeline, or of the tests that click through the product */
    ci: function (a, x) {
      var e2e = /test runner|end-to-end/i.test(a.name), L = SRC[ctx.world.org.id] || SRC.software, P = [ctx.person].concat(ctx.circle.peers).map(function (p) { return p.name; }), sel = a.v.sel != null ? +a.v.sel : 0, no = 4100 + OS.hash(ctx.company) % 800, runs = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var s = L[(L.indexOf(x) + i + L.length) % L.length]; return { t: i % 4 === 3 ? 'main, every night' : s.t, w: P[i % P.length], ok: i !== 2, d: (4 + i * 7 % 5) + ' min ' + (10 + i * 13 % 48) + ' s', s: s }; }), r = runs[sel];
      var S = e2e ? [['Sign in with a code', 6], ['Create a workflow from the gallery', 14], ['Approve on the phone', 11], ['Invite a colleague', 9], ['Connect an account', 17], ['Change the plan', 12], ['Export the audit log', 8]] : [['Get the code', 9], ['Install', 41], ['Types and lint', 38], ['Unit tests, ' + r.s.n * 9, 74], ['Tests in the browser, 48', 126], ['Build', 52], [r.t.indexOf('main') ? 'Preview' : 'Send to staging', 33]], stop = r.ok ? 99 : e2e ? 2 : 4;
      return cdTop(a, '<span class="cd-path">' + esc(repoName()) + '</span>') + '<div class="cd-body"><nav class="er-l scroll" aria-label="Runs">' + runs.map(function (q, i) { return btn('row', i, 'cd-r' + (i === sel ? ' is-on' : ''), '<b><i class="ok" data-ok="' + (q.ok ? 1 : 0) + '" aria-hidden="true"></i>' + esc(q.t) + '</b><em class="num">#' + (no - i) + ', ' + esc(firstOf(q.w)) + ', ' + q.d + '</em>'); }).join('') + '</nav><div class="cd-main scroll"><div class="er-h"><h3>' + esc(r.t) + ' <span class="num">#' + (no - sel) + '</span></h3><p>' + (r.ok ? 'Passed' : 'Failed') + ' in ' + r.d + ', started by ' + esc(r.w) + '</p></div><ol class="ci-s">' + S.map(function (s, i) { var st0 = i < stop ? 1 : i === stop ? 0 : 2; return '<li data-ok="' + st0 + '"><i class="ok" data-ok="' + st0 + '" aria-hidden="true"></i><span>' + esc(s[0]) + '</span><b class="num">' + (st0 === 2 ? 'skipped' : s[1] + ' s') + '</b></li>'; }).join('') + '</ol>' + (r.ok ? '' : '<pre class="ci-e">' + (e2e ? 'Approve on the phone, 390 x 844\n  waited 5000 ms for the button "Approve"\n  the sheet with the details covers it' : 'Tests in the browser, 47 of 48 passed\n  bulk export: file has 0 rows, expected 120\n  tried twice, failed twice') + '</pre>') + '</div></div>';
    },
    /* the description of an interface, with an example that can be sent */
    api: function (a) {
      var flat = [], sel, c; CALLS.forEach(function (g) { g[1].forEach(function (x) { flat.push(x); }); }); sel = a.v.sel != null ? +a.v.sel : 0; c = flat[sel];
      var k = -1, get = c[0] === 'GET', Pm = [['id', 'text', c[1].indexOf(':id') > 0 ? 'Number of the ' + (/run/.test(c[1]) && !/workflows/.test(c[1]) ? 'run' : 'object') : ''], get ? ['limit', 'number', '50 if left out, 200 at most'] : ['input', 'object', 'Values for the first step'], get ? ['after', 'text', 'Cursor from the last page'] : ['wait', 'yes or no', 'Answer only when the run is done'], ['key', 'text', 'The same key never does the same thing twice']].filter(function (p) { return p[2]; });
      var req = c[0] + ' ' + c[1].replace(':id', '118') + '\nAuthorization: Bearer <your key>' + (get || c[0] === 'DELETE' ? '' : '\n\n{\n  "input": { "supplier": "Alder & Pine", "amount": 4200 },\n  "wait": false\n}'), res = c[0] === 'DELETE' ? '204' : get && c[1].indexOf(':id') < 0 ? '{\n  "rows": [\n    { "id": "118", "name": "Supplier approval", "active": true },\n    { "id": "121", "name": "New customer", "active": true }\n  ],\n  "next": "121"\n}' : '{\n  "id": "88213",\n  "workflow": "118",\n  "state": "running",\n  "steps_done": 1,\n  "started_at": "2026-12-31T15:41:07Z"\n}';
      return cdTop(a, '<span class="cd-path">Version 1</span>') + '<div class="cd-body"><nav class="cd-tree ad-n scroll" aria-label="Calls">' + CALLS.map(function (g) { return '<em>' + g[0] + '</em>' + g[1].map(function (x) { k++; return btn('row', k, 'cd-f cd-r' + (k === sel ? ' is-on' : ''), '<b data-m="' + x[0] + '">' + x[0] + '</b><span>' + x[2] + '</span>'); }).join(''); }).join('') + '</nav><div class="ad scroll"><h3>' + c[2] + '</h3><p class="ad-u num"><b data-m="' + c[0] + '">' + c[0] + '</b> ' + esc(c[1]) + '</p><h4>What you send</h4><dl>' + Pm.map(function (p) { return '<div><dt class="num">' + p[0] + ' <em>' + p[1] + '</em></dt><dd>' + p[2] + '</dd></div>'; }).join('') + '</dl><h4>Answers</h4><dl><div><dt class="num">' + (get ? '200' : c[0] === 'DELETE' ? '204' : '202') + '</dt><dd>Done</dd></div><div><dt class="num">404</dt><dd>There is nothing with this number</dd></div><div><dt class="num">429</dt><dd>More than 100 calls in 10 seconds</dd></div></dl></div><aside class="ad-x scroll"><em>Request</em><pre>' + req.split('\n').map(hue).join('\n') + '</pre><em>Answer</em><pre>' + res.split('\n').map(hue).join('\n') + '</pre></aside></div>';
    },
    /* how the teams deliver */
    ins: function (a) {
      var R = OS.rng(OS.hash(ctx.person.seed + a.name)), P = [].concat(ctx.circle.reports, ctx.circle.peers).slice(0, 7), bars = '', i, K = [['Merged this week', String(R.int(58, 112))], ['From first commit to live', R.range(1.4, 3.2).toFixed(1) + ' days'], ['Wait for the first review', R.range(2.1, 7.9).toFixed(1) + ' h'], ['Changes that had to be undone', R.range(1.2, 4.9).toFixed(1) + '%']];
      for (i = 0; i < 26; i++) bars += '<i style="height:' + R.int(38, 100) + '%"' + (i === 25 ? ' class="e"' : '') + '></i>';
      return cdTop(a, '<span class="cd-path">all teams, last 26 weeks</span>') + '<div class="in scroll"><div class="in-k">' + K.map(function (k) { return '<div><span>' + k[0] + '</span><b class="num">' + k[1] + '</b></div>'; }).join('') + '</div><section><h3>Merged changes per week</h3><div class="lg-b in-b" aria-hidden="true">' + bars + '</div></section><section><h3>By person, last 30 days</h3><table class="cd-out num"><thead><tr><th>Name</th><th class="r">Merged</th><th class="r">Reviews</th><th class="r">Open</th><th class="r">Oldest open</th></tr></thead><tbody>' + P.map(function (p) { return '<tr class="cd-r"><td>' + esc(p.name) + '</td><td class="r">' + R.int(4, 31) + '</td><td class="r">' + R.int(3, 44) + '</td><td class="r">' + R.int(0, 5) + '</td><td class="r">' + R.int(1, 9) + ' days</td></tr>'; }).join('') + '</tbody></table></section></div>';
    },
    /* the product in its test environment, and what it sends */
    app: function (a, x) {
      var T = TRYOUT[ctx.world.org.id] || TRYOUT.software;
      return '<p class="ap-test">Test environment. Nothing here reaches a customer.</p>' + cdTop(a, '<span class="cd-path">build ' + (3100 + x.n * 7) + '</span>') + '<div class="cd-body"><div class="cd-main scroll"><div class="ty"><h3>' + T.t + '</h3><dl>' + T.f.map(function (f) { return '<div class="cd-r"><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl><span class="cd-run" aria-hidden="true">' + T.b + '</span></div></div><aside class="ty-r"><h3>Result</h3><dl class="num">' + T.r.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl></aside></div><div class="cd-res ty-q"><p class="cd-pt" aria-hidden="true"><span class="is-on">Calls</span><span>Messages</span></p><table class="cd-out num"><tbody>' + T.q.map(function (q) { return '<tr><td>' + q[0] + '</td><td>' + esc(q[1]) + '</td><td>' + q[2] + '</td><td class="r">' + q[3] + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
  };
  APPS.code = {
    html: function (a) { var it = codeItem(); return '<div class="cd cd--' + a.sub + (has(' pr sql nb err sec ci api ins app ', a.sub) ? ' cd--day' : '') + '">' + (CODE[a.sub] || CODE.ed)(a, taskFor(ctx, it), it) + '</div>'; },
    mount: function (a, d) { d.l = qa('.is-new', d.el); d.box = q('.cd-src', d.el); d.r = qa('.cd-r', d.el); },
    paint: function (a, s) {
      var d = a.dom, term = a.sub === 'term', on = s.here && (s.act === 'write' || s.act === 'work'), typed = s.act === 'write' && (has(' ed sql nb ', a.sub) ? !s.ai : term && s.ai), n = d.l.length, at = on && n ? Math.min(n - 1, Math.floor(s.u * n)) : -1;
      if (n) {                                                                            // written line by line; a review goes through the lines instead
        d.l.forEach(function (x, i) { setCls(x, 'is-off', on && typed && i > at); setCls(x, 'is-cur', on && !s.ai && i === at); setCls(x, 'is-ai', on && s.ai && s.hit && !term); });
        if (at >= 0) ensureVisible(d.box, d.l[at], 20);
        return at >= 0 ? d.l[at] : s.here ? d.l[0] : null;
      }
      n = d.r.length; at = s.here && n ? Math.min(n - 1, Math.floor(s.u * Math.min(n, 4))) : -1;
      d.r.forEach(function (x, i) { setCls(x, 'is-cur', i === at); });
      return at >= 0 ? d.r[at] : null;
    },
    click: function (a, act, k) { a.v[act === 'file' ? 'f' : act === 'pane' ? 'p' : act === 'out' ? 'o' : 'sel'] = act === 'row' && a.sub === 'log' && String(a.v.sel) === String(k) ? -1 : +k; redraw(a, '[data-act="' + act + '"][data-k="' + k + '"]', act === 'row' ? '.er-l' : ''); }
  };

  /* ---------- slides: the deck this person works on ----------
     w = whose deck, t = its title, s = the slides after the cover: kind | title | data | note. nums takes the figures of the department;
     bars = unit # legend ~ legend # label ~ value ~ value; fall = unit # from ~ value; change ~ +-value; ... ; name of the sum;
     table = heads # rows; plan = what ~ first half month ~ half months ~ state (0 done, 1 running, 2 to come); text = points # what follows.
     {y} year, {q} quarter, {m} month, {n} next month, {w} week */
  var DECKS = {
    insurance: [
      { w: 'dist_head dist_bdm', t: 'Broker review, {q} {y}', s: ['nums|Broker business at a glance', 'bars|Ten brokers bring 46% of the premium, two of them lose money|%#Loss ratio~Commission#Harbor Cover~58~14;Alder Insurance~61~13;Tagus Brokers~64~14;Northway~66~15;Mercer Lane~71~15;Quay Partners~93~17;Solano Group~104~18|Motor and home, last 12 months', 'table|What we agree with each broker|Broker~Premium~Loss ratio~Next step#Harbor Cover~€18.2M~58%~New cyber cover;Alder Insurance~€14.6M~61%~Keep the terms;Tagus Brokers~€11.9M~64%~Visit in {n};Quay Partners~€7.4M~93%~Lower commission;Solano Group~€5.1M~104%~End motor business|Terms run from January to December', 'text|Three things brokers ask for|An answer to a quote within two days;One contact for claims above €50,000;Fewer papers for small businesses#We can promise the first two from {n} on. The third needs the new broker portal.|Survey among 212 brokers', 'plan|From review to signed terms|Meet the ten largest brokers~0~3~1;Agree the new commission~2~3~2;Sign the terms~4~2~2;Portal test with five brokers~3~4~2;Portal for everybody~7~4~2|'] },
      { w: '*', t: 'Plan and result, {q} {y}', s: ['nums|Where we stand', 'fall|Storms and repair costs took 3.5 points, new prices gave 1.6 back|%#Combined ratio, plan~94.5;Repair costs~+1.9;Storms~+1.6;New prices~-1.6;Combined ratio, now|All lines, year to date', 'bars|Motor is the only line above its plan|%#Plan~Now#Motor~66~71;Home~54~52;Commercial property~57~55;Liability~62~61;Cyber~48~44;Marine~59~58|Loss ratio, year to date', 'table|What we propose for the plan of next year|Measure~Effect~Who~From#Motor prices up 4.5%~-1.6 points~Underwriting~{n};Repair network, 60 garages~-0.7 points~Claims~April;Quotes without a call~-0.3 points~Distribution~June;Leave two broker contracts~-0.2 points~Distribution~{n}|Effect on the combined ratio', 'text|What we need from the committee|A yes to the motor prices by the 15th;Two people for the repair network;A decision on the broker portal#Without the motor prices the plan stands at 98.0%.|'] }
    ],
    hospital: [
      { w: 'surg_chief', t: 'Operating theaters, {q} {y}', s: ['nums|Theaters at a glance', 'bars|Three teams give back their time too late to be used again|%#Used~Given back late#General~84~4;Orthopedics~88~3;Heart~81~7;Eye~69~15;Ear, nose, throat~66~17;Plastic~63~19|Share of booked theater time', 'text|Why the first case starts late|Consent is not signed in 4 of 10 cases;The bed is not ready when the patient is called;The second nurse comes at 7:45, the first cut is planned for 7:30#Signing the day before would save 11 minutes per theater and day.|212 first cases', 'table|What we change|Change~From~Expected#Time goes back 7 days before~{n}~+4 points used;Consent on the day before~{n}~-11 min;Second nurse at 7:15~March~-6 min;Shared theater for eyes and ears~April~+3 points used|', 'plan|Until the summer|Agree the new rules~0~2~1;Consent on the day before~2~2~2;New shift for nurses~4~3~2;Shared theater~6~4~2;Review~10~1~2|'] },
      { w: '*', t: 'Quality and safety review, {m} {y}', s: ['nums|Where we stand', 'bars|Falls went down on five of six wards|#Before~Now#Ward 2A~4.1~2.6;Ward 2B~3.2~2.1;Ward 3A~2.9~2.0;Ward 3B~2.4~2.9;Heart~1.9~1.2;Children~0.6~0.5|Falls per 1,000 patient days', 'text|What helped|A round every two hours at night;A bed alarm for patients who fell before;Shoes with a grip on admission#Ward 3B started six weeks later and has no bed alarms yet.|', 'fall|Fewer days in hospital without more people coming back|days#Length of stay, before~5.3;Home before noon~-0.3;Weekend scans~-0.2;Waiting for a care place~-0.3;Sicker patients~+0.1;Length of stay, now|Inpatient wards', 'plan|Next steps|Bed alarms for ward 3B~0~2~1;Weekend scans for all wards~1~4~2;Care places with two homes~2~5~2;Pressure injury training~3~3~2;Next review~9~1~2|'] }
    ],
    software: [
      { w: 'mkt_head mkt_pmm mkt_designer prod_head', t: 'Launch: approvals on the phone', s: ['text|Four in ten approvals wait for somebody who is not at a desk|The median approval takes 19 hours, on a phone 40 minutes;Managers open 71% of our messages on a phone;Two of our three rivals have it already#Promise: say yes from anywhere, with everything you need to decide.|Product data, 6,200 workspaces', 'table|Who we talk to and what we say|Audience~Message~Channel#Admins~Fewer runs that wait~In the product, mail;Managers~Decide in ten seconds~Mail, events;Finance teams~Every yes is recorded~Webinar;New customers~Works on day one~Website, ads|', 'plan|Twelve weeks to launch|Test with 40 customers~0~3~0;Pictures and film~2~3~1;Prices and help pages~3~2~1;Training for sales~5~1~2;Launch day~6~1~2;Follow-up~7~4~2|', 'bars|The last launch: customers who saw the film used it twice as much|%#With film~Without#Week 1~34~18;Week 2~41~21;Week 4~48~24;Week 8~52~25|Share of active workspaces', 'text|How we know that it worked|30% of approvals on a phone after 8 weeks;Median time of an approval below 4 hours;900 new sign-ups in launch week#We stop the ads after week 3 if a sign-up costs more than €95.|'] },
      { w: 'cs_csm_sr', t: 'Business review with {c}', s: ['bars|Your teams run 38% more than in the last quarter|#Last quarter~This quarter#Finance~4200~6100;Purchasing~2900~4300;People~1800~2100;IT~1200~1400;Legal~300~600|Runs per week', 'text|What it brought|1,940 hours saved in the quarter;Invoices approved in 1.2 days, was 4.6;No approval got lost, 31 did in the quarter before#At 38 euro an hour this is €73,700 in three months.|', 'table|Open points from the last meeting|Point~Who~State#Sign-in with your own accounts~You~Done;Second approver~We~Live since {m};Report for the auditors~We~Test runs;Two more teams~You~Legal started|', 'plan|What comes next|Legal and Sales join~0~3~1;Approvals on the phone~2~2~2;Report for the auditors~1~2~1;Training for new admins~4~1~2;Renewal~8~2~2|', 'text|What we ask you for|A contact in Sales until the 15th;A look at the auditor report;A quote for our website#The renewal is due in five months. We send a draft in {n}.|'] },
      { w: '*', t: 'Board meeting, {m} {y}', s: ['nums|The quarter at a glance', 'fall|New customers and larger plans carried the year|€M#Start of the year~36.7;New customers~+9.6;Larger plans~+5.3;Smaller plans~-0.9;Left~-2.5;Now|Recurring revenue', 'bars|Every plan but the smallest is growing|€M#A year ago~Now#Enterprise~14.1~21.0;Business~13.6~17.4;Team~7.2~8.2;Starter~1.8~1.6|Recurring revenue', 'table|Three decisions for today|Decision~Cost~We propose#Office in Munich~€1.4M a year~Yes, from April;Second data center~€0.9M once~Yes;Lower price for Starter~€0.3M a year~Wait for the test|', 'text|What can go wrong|Two customers make 7% of the revenue, both renew in March;Hiring in engineering is 9 people behind;The new privacy rules need work until June#With hiring as it is now, the plan of next year moves by one quarter.|'] }
    ],
    lawfirm: [
      { w: 'intake_head', t: 'Pitch: advisers for a hospital group', s: ['text|What they are looking for|One firm for seven countries;Fixed fees for standard contracts;The same three people for five years#They leave their present firm because nobody could say what a matter would cost.|Talk with their general counsel', 'table|The team we propose|Who~Field~Did before#Litigation partner~Disputes~Two hospital groups;Corporate partner~Purchases~Sale of nine clinics;Real estate associate~Leases~140 leases in a year;Project manager~Costs~Monthly report on fees|', 'bars|Fixed fees save them about a quarter|€k#By the hour~Fixed#Supply contract~18~12;Lease~9~7;Employment case~31~24;Purchase of a clinic~210~165|Average of similar matters', 'plan|The way to a decision|Written offer~0~1~1;Questions from their side~1~1~2;Meeting~2~1~2;References~2~2~2;Decision~4~1~2|', 'text|Why us|34 matters for hospitals in three years;Offices in five of the seven countries;Every fee visible online, every day#Open: a partner firm for Poland and the Czech Republic.|'] },
      { w: '*', t: 'Management committee, {m} {y}', s: ['nums|The firm at a glance', 'bars|Corporate is ahead of its plan, litigation behind|€M#Plan~Billed#Litigation~34.1~31.2;Corporate and M&A~34.9~37.6;Real estate and finance~24.8~23.6|Billed this year', 'fall|We billed €92.4M and collected €87.9M|€M#Not yet paid, January~16.2;Billed~+92.4;Paid~-87.9;Written off~-2.6;Not yet paid, now|All practices', 'table|Decisions for today|Decision~Cost~We propose#Two partners from another firm~€1.9M a year~Yes, both;Rates up 4% in January~~Yes, not for fixed fees;Give back the 9th floor~-€0.6M a year~Yes, from June|', 'text|What clients told us|"Fast and clear, but the invoice was a surprise" was said 11 times;Seven of ten want a price before we start;Four ask who does the work, and why#From {n} on every new matter gets a budget on day one.|42 talks with clients'] }
    ],
    consulting: [
      { w: 'mp coo bd_crm exec_perf', t: 'Partner meeting, {m} {y}', s: ['nums|The firm at a glance', 'bars|Operations is full, strategy has room for two projects|%#Plan~Now#Strategy~76~74;Operations~76~77;Data and AI~72~72;Research~60~58|Time on clients', 'table|The largest offers|Client~Project~Value~Decision#Grocery group~Store network~€1.8M~{n};Regional bank~Branches~€1.2M~{n};Machine maker~Purchasing~€0.9M~February;Energy supplier~Forecast~€0.7M~February;City hospital~Theaters~€0.6M~March|Offers above €500,000', 'fall|Three large projects end in March|€M#Orders on hand~21.4;Ends by March~-8.6;Signed, starts soon~+4.9;Offers, weighted~+6.3;Orders in April|', 'text|Decisions for today|Who leads the bank offer until the 12th;Eight graduates to start in September;One set of slides for all practices#If the grocery group says yes, we need two managers from Operations.|'] },
      { w: 'ops_head ops_principal ops_em ops_sr ops_change ops_pmo', t: 'Steering committee 6: plant program', s: ['fall|€11.8M of the €16.0M are secured|€M#In the accounts~6.9;Signed, starts soon~+3.1;Agreed~+1.8;In work~+2.6;Idea~+1.6;Goal|Yearly effect at the end of the program', 'table|Two of eight measures need your help|Measure~Effect~State#Changeover in 25 minutes~€2.4M~On track;Fewer suppliers for castings~€3.1M~On track;Maintenance by plan~€1.7M~Two weeks late;Night shift in assembly~€1.9M~Needs a decision;Less scrap in machining~€1.2M~On track|', 'bars|Line 2 shows what the other lines can reach|%#Before~Now#Line 1~61~66;Line 2~63~78;Line 3~58~61;Line 4~67~70|Equipment effectiveness', 'plan|The next twelve weeks|Line 1 like line 2~0~5~1;Line 3 like line 2~3~5~2;New castings contract~0~3~1;Maintenance plan, all lines~2~6~2;Handover to the plant team~9~3~2|', 'text|What we ask the committee|Say yes to the night shift by Friday;Free two electricians for eight weeks;Name the person who takes over in the plant#Each week without the night shift costs €37,000.|'] },
      { w: 'bd_designer', t: 'Offer: store network review', s: ['text|What we understood|412 stores, sales flat for three years;Costs per store grow by 4% a year;The leases of 90 stores end within two years#The question is not how many stores to close, but where to be.|', 'plan|Twelve weeks, three steps|Data and store visits~0~4~2;Model for every store~3~4~2;Plan by region~6~4~2;Talks with landlords~7~5~2|', 'table|The team|Who~Role~Days a week#Partner~Leads the talks with you~1;Manager~On site~4;Two consultants~Model and visits~5;Data scientist~Store model~3|', 'bars|What similar projects brought|%#Expected~Reached#Pharmacy chain~8~11;Do-it-yourself stores~6~7;Fashion~9~8;Bakery chain~5~9|Profit of the store network', 'text|What it costs|€640,000 for twelve weeks, travel included;A third depends on the result;Start within two weeks after your yes#We suggest a first look at 40 stores in the north.|'] },
      { w: '*', t: 'Store network review, interim results', s: ['bars|38 of 412 stores lose money, most in small towns|#Stores~Lose money#Large cities~96~3;Suburbs~118~5;Medium towns~109~9;Small towns~89~21|Result before central costs, last 12 months', 'text|Stores close to each other take each other\'s customers|26 of the 38 have a sister store within 3 km;42% of their customers shop in both;Rents there are 18% above the market#Closing one of two keeps about 60% of the sales.|Loyalty card data, 1.9M customers', 'fall|Closing 22 and moving 16 stores lifts the profit by €14.6M|€M#Profit today~31.8;Close 22 stores~+6.2;Move 16 stores~+4.7;New rents~+3.7;Profit in two years|', 'table|Three ways to get there|~Slow~Balanced~Fast#Stores closed~12~22~34;Profit a year~+€7.9M~+€14.6M~+€17.1M;Cost once~€4.0M~€9.5M~€18.2M;Jobs that move~140~290~510|We recommend the balanced way', 'plan|What happens next|Check the list with the regions~0~2~1;Talks with 38 landlords~2~5~2;Works council~2~3~2;First eight stores~6~4~2|'] }
    ],
    manufacturer: [
      { w: 'coo sc_head sc_demand', t: 'Sales and operations plan, {n}', s: ['bars|Demand for submersible pumps is above what line 3 can build|#Demand~Line can build#Centrifugal~640~720;Submersible~410~340;Speed drives~290~310;Spare parts~980~1100|Pieces in {n}', 'table|Three ways to close the gap of 70 pumps|Way~Cost~Late orders#Saturday shifts, six weeks~€48,000~0;Let a partner build 40~€71,000~9;Deliver later~€0~31|We recommend the Saturday shifts', 'nums|Purchasing at a glance', 'fall|Castings decide the plan: 60 are missing in week 3|#Castings in stock~210;Needed~-410;On the way~+140;Castings missing|Size 65-160', 'text|To decide today|Saturday shifts on line 3 from the 9th;Air freight for 60 castings, €6,400;Tell three customers about a new date#Every week of delay moves €310,000 into the next quarter.|'] },
      { w: '*', t: 'Operations review, {m} {y}', s: ['nums|The month at a glance', 'bars|Orders are above last year in every group but service|€M#Last year~This year#Centrifugal~3.1~3.4;Submersible~2.0~2.6;Speed drives~1.2~1.5;Spare parts~1.1~1.2;Service~0.8~0.7|Orders in {m}', 'fall|Steel and freight cost us 1.3 points, prices gave 0.8 back|%#Margin, plan~34.6;Steel~-0.9;Freight~-0.4;Prices~+0.8;Margin now|', 'table|Money we want to spend|What~Cost~Pays back in#Test bench for large pumps~€420,000~2.6 years;Robot for line 2~€310,000~1.9 years;New roof, hall B~€180,000~Has to be done|Above €100,000', 'text|What we watch|One supplier makes all castings for size 65;Two service engineers retire in spring;Energy price for next year is open#A second foundry sends its first samples in {n}.|'] }
    ],
    retailer: [
      { w: 'mkt_head', t: 'Spring campaign {y1}', s: ['text|One idea: the room you already have|Seven of ten customers change one piece, not a room;Rugs, lamps and cushions make 61% of the spring sales;Last spring we showed whole rooms and sold 4% less#We show one new piece in five real homes.|2,300 customers asked', 'table|Where the money goes|Channel~Budget~Expected sales#Search and shopping ads~€180,000~€1.1M;Social media, short films~€140,000~€0.6M;Mail to members~€25,000~€0.7M;Windows of 72 stores~€95,000~€0.8M;Local radio~€40,000~€0.1M|', 'plan|From photo to store window|Photos in five homes~0~2~1;Films~1~3~1;Print for windows~3~2~2;Start online~5~5~2;Start in stores~6~4~2|', 'bars|Members buy more often when the mail names the store|%#Without store~With store#Opened~21~25;Clicked~2.1~3.4;Bought~0.6~1.1|Test with 40,000 members', 'nums|Marketing at a glance'] },
      { w: '*', t: 'Weekly business review, week {w}', s: ['nums|The week at a glance', 'bars|Rugs and lamps made the week, garden waits for the weather|€M#Last year~This year#Furniture~1.42~1.46;Textiles~0.88~0.97;Lighting~0.71~0.83;Kitchen~0.69~0.70;Decor~0.52~0.49;Garden~0.24~0.15|Net sales', 'table|Best and worst of the week|Product~Sold~Stock lasts#Floor lamp, black~412~2 weeks;Wool rug, 160 x 230~266~3 weeks;Stoneware set, 12~231~6 weeks;Garden bench, teak~9~41 weeks;Wall clock, brass~6~38 weeks|All stores and online', 'fall|Discounts cost 0.9 points of margin|%#Margin, plan~49.3;Discounts~-0.9;Freight~-0.3;More textiles~+0.5;Margin now|', 'text|What we do next week|Move 300 floor lamps from the north to Lisbon;Garden bench down 30% in ten stores;Order the wool rug again, 1,200 pieces#Open: the supplier can deliver the rugs in 5 weeks, we need them in 3.|'] }
    ],
    logistics: [
      { w: 'cco cs_bdm sol_design', t: 'Offer: warehouse for a pharmacy chain', s: ['text|What they need|41,000 order lines a day, 60,000 before holidays;Orders in by 18:00, in the store by 7:00;Cool storage for 3,200 pallets#Their present warehouse misses the time in one of nine deliveries.|Order data of 12 months', 'bars|Two shifts are enough until year three|Lines per day, thousands#Peak~We can do#Year 1~52~64;Year 2~57~64;Year 3~63~64;Year 4~69~78|', 'table|What it costs per year|~Year 1~Year 3#People~€3.4M~€3.9M;Building~€1.6M~€1.7M;Machines~€0.7M~€0.7M;Transport~€2.2M~€2.5M;Per order line~€0.74~€0.66|', 'plan|Nine months from yes to the first order|Contract~0~1~2;Shelves and cool room~1~4~2;Connect the systems~1~5~2;Hire and train 86 people~3~4~2;Test with 12 stores~6~2~2;Start~8~2~2|', 'text|Why they should choose us|Three pharmacy customers for more than five years;Cool chain checked by the authority in May;One price per line, no hidden extras#Open: who owns the stock of the slow products.|'] },
      { w: '*', t: 'Monthly performance, {m} {y}', s: ['nums|The month at a glance', 'bars|Site South lost time after the change of shelves|%#Goal~{m}#North~97~98.1;Center~97~97.4;Airport~97~96.9;South~97~93.2|Shipped on time', 'fall|Costs per order line are 3 cents above the plan|cents#Plan~81;Overtime in South~+4;Fuel~+1;Fewer empty trips~-2;Now|', 'table|What customers saw|Customer~On time~Picked right~Claims#Fashion store~98.4%~99.8%~2;Electronics~97.1%~99.7%~5;Pharmacy~99.2%~99.9%~0;Do-it-yourself~92.6%~99.1%~14|The four largest', 'plan|How South gets back on track|Second forklift driver at night~0~2~1;Fast products near the dock~0~3~1;Training for 22 people~2~3~2;Back to one shift~6~1~2|'] }
    ],
    carrental: [
      { w: 'rev_sales', t: 'Partner sales, {q} {y}', s: ['bars|Three partners bring two thirds of the bookings|Thousand days#Last year~This year#Airline~41~48;Travel site~38~36;Company contracts~29~34;Hotels~11~12;Small agencies~14~9|Rental days', 'table|Contracts that end soon|Partner~Days a year~Price per day~Ends#Airline~192,000~€41~March;Software company~18,400~€44~February;Building group~12,900~€39~March;Hotel chain~47,000~€46~June|', 'text|What we offer the airline|Same price until June, then 3% more;Cars for late flights until 1:00;One invoice a month#They have an offer of €39. We should not go below €40.|', 'fall|What a day with the airline leaves us|€#Price per day~41;Commission~-6;Car~-17;Cleaning and staff~-9;Damage~-2;Left|', 'plan|Until the contract ends|Offer to the airline~0~1~1;Visit~1~1~2;Test at two airports~2~4~2;New contract~5~1~2|'] },
      { w: '*', t: 'Performance, {m} {y}', s: ['nums|The week at a glance', 'bars|Airports are full, city stations are not|%#Last year~This year#Lisbon Airport~88~91;Porto Airport~84~87;Faro Airport~71~74;Lisbon City~69~62;Coimbra~64~58|Cars in use', 'fall|Damage and cleaning ate a third of the higher prices|€#Per car and day, last year~7.9;Price~+2.4;Damage~-0.5;Cleaning~-0.3;Cars~-0.6;This year|Left after all costs of the station', 'table|What we propose|Measure~Effect a year~From#Move 120 cars to airports~+€610,000~{n};Close Coimbra on Sundays~+€45,000~{n};Photos of the car at pick-up~+€280,000~March|', 'text|What we watch|New electric cars stay 9 days longer at the workshop;Used-car prices fell by 3% in two months;Two airports raise their fees in spring#Each point of cars in use is worth €390,000 a year.|'] }
    ]
  };
  var LMON = 'January February March April May June July August September October November December'.split(' ');
  function deckText(s) {
    var d = new Date(ctx.now), y = d.getFullYear(), m = d.getMonth();
    return s.replace(/\{(\w+)\}/g, function (x, k) { return k === 'y' ? y : k === 'y1' ? y + 1 : k === 'q' ? 'Q' + (Math.floor(m / 3) + 1) : k === 'm' ? LMON[m] : k === 'n' ? LMON[(m + 1) % 12] : k === 'w' ? Math.ceil(((d - new Date(y, 0, 1)) / 864e5 + 1) / 7) : k === 'c' ? genVals(ctx.person.seed + 'deck').co : x; });
  }
  function cells(s) { return s.split(';').map(function (r) { return r.split('~'); }); }
  function decimals(l) { return l.some(function (v) { return String(v).indexOf('.') >= 0; }) ? 1 : 0; }
  var SLIDE = {
    cover: function (m) { return '<h2 class="sd-b">' + esc(m.t) + '</h2>' + m.b.map(function (x) { return '<p class="sd-b">' + esc(x) + '</p>'; }).join(''); },
    nums: function () { return '<div class="sd-n">' + kpiVals(ctx).map(function (x) { return '<div class="sd-b"><span>' + esc(x.t) + '</span><b class="num">' + esc(fig(x.v, x.u)) + '</b><i class="' + (!x.d ? '' : (x.d > 0) === (x.good > 0) ? 'up' : 'dn') + '">' + (x.d ? (x.d > 0 ? '+' : '-') + esc(unitText(x.d, x.u)) : 'unchanged') + '</i></div>'; }).join('') + '</div>'; },
    bars: function (m) {
      var p = m.d.split('#'), L = p[1].split('~'), R = cells(p[2]), n = [], hi = 0, f; R.forEach(function (r) { n.push(r[1], r[2]); hi = Math.max(hi, +r[1], +r[2]); }); f = decimals(n);
      function col(v, c) { return '<i class="' + c + '" style="height:' + (Math.max(0.01, v / hi) * 100).toFixed(1) + '%"><b class="num">' + (f && hi < 10 && /\.\d\d/.test(n.join(' ')) ? (+v).toFixed(2) : (+v).toLocaleString('en-US', { minimumFractionDigits: f, maximumFractionDigits: f })) + '</b></i>'; }
      return '<p class="sd-l"><i class="a"></i>' + esc(L[0]) + '<i class="b"></i>' + esc(L[1]) + (p[0] ? '<em>in ' + esc(p[0] === '%' ? 'percent' : p[0]) + '</em>' : '') + '</p><div class="sd-c">' + R.map(function (r) { return '<div class="sd-b"><span>' + col(r[1], 'a') + col(r[2], 'b') + '</span><em>' + esc(r[0]) + '</em></div>'; }).join('') + '</div>';
    },
    fall: function (m) {
      var p = m.d.split('#'), R = cells(p[1]), run = 0, hi = -1e9, lo = 1e9, f = decimals(R.map(function (r) { return r[1] || 0; })), O = R.map(function (r, i) { var tot = i === 0 || i === R.length - 1, was = run; if (i < R.length - 1) run = tot ? +r[1] : run + +r[1]; hi = Math.max(hi, run, was || run); lo = Math.min(lo, run, i ? was : run); return { n: r[0], t: tot, a: was, b: run, v: tot ? run : +r[1] }; }), base = lo > (hi - lo) * 1.5 ? lo - (hi - lo) * 0.7 : Math.min(0, lo), H = hi - base || 1;
      return '<div class="sd-c sd-c--f">' + O.map(function (o) { var a = o.t ? (base > 0 ? base : 0) : o.a, b = o.b, l = Math.min(a, b), h = Math.abs(b - a); return '<div class="sd-b"><span><i class="' + (o.t ? 'a' : o.v > 0 ? 'p' : 'm') + '" style="bottom:' + ((l - base) / H * 100).toFixed(1) + '%;height:' + Math.max(1, h / H * 100).toFixed(1) + '%"><b class="num">' + (o.t ? '' : o.v > 0 ? '+' : '') + o.v.toFixed(f) + (o.t && p[0] ? (p[0] === '%' ? '%' : '') : '') + '</b></i></span><em>' + esc(o.n) + '</em></div>'; }).join('') + '</div>' + (p[0] && p[0] !== '%' ? '<p class="sd-l"><em>in ' + esc(p[0]) + '</em></p>' : '');
    },
    table: function (m) {
      var p = m.d.split('#'), H = p[0].split('~'), R = cells(p[1]);
      function mark(x) { var k = /^(?:on track|done|yes\b|live)/i.test(x) ? 'g' : /late|wait|started|test/i.test(x) && x.length < 24 ? 'y' : /decision/i.test(x) ? 'r' : ''; return (k ? '<i class="' + k + '"></i>' : '') + esc(x); }
      return '<table><thead><tr>' + H.map(function (h, i) { return '<th' + (i && R.every(function (r) { return /^[-+€]?[\d.,]/.test(r[i]) || !r[i]; }) ? ' class="r"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + R.map(function (r) { return '<tr class="sd-b">' + r.map(function (x, i) { return '<td' + (i && R.every(function (y) { return /^[-+€]?[\d.,]/.test(y[i]) || !y[i]; }) ? ' class="r num"' : '') + '>' + mark(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    },
    plan: function (m) {
      var R = cells(m.d), n = new Date(ctx.now).getMonth(), end = 0; R.forEach(function (r) { end = Math.max(end, +r[1] + +r[2]); }); end = Math.max(6, end + end % 2);
      var M = []; for (var i = 0; i < end / 2; i++) M.push(LMON[(n + 1 + i) % 12]);
      return '<div class="sd-pl"><p><span></span><b>' + M.map(function (x) { return '<u>' + (M.length > 4 ? x.slice(0, 3) : x) + '</u>'; }).join('') + '</b></p>' + R.map(function (r) { return '<p class="sd-b"><span>' + esc(r[0]) + '</span><b><i class="' + (r[3] === '1' ? 'a' : 'b') + '" style="left:' + (r[1] / end * 100).toFixed(1) + '%;width:' + (r[2] / end * 100).toFixed(1) + '%"></i></b></p>'; }).join('') + '</div><p class="sd-l"><i class="a"></i>running<i class="b"></i>to come</p>';
    },
    text: function (m) { var p = m.d.split('#'); return '<div class="sd-x"><ol>' + p[0].split(';').map(function (x) { return '<li><span class="sd-b">' + esc(x) + '</span></li>'; }).join('') + '</ol><aside class="sd-b">' + esc(p[1]) + '</aside></div>'; }
  };
  APPS.slides = {
    model: function (a) {
      var L = DECKS[ctx.world.org.id] || DECKS.consulting, D = L.filter(function (x) { return has(' ' + x.w + ' ', ctx.person.roleId); })[0] || L[L.length - 1];
      var out = [{ k: 'cover', t: deckText(D.t), b: [ctx.company, ctx.person.name + ', ' + fmtDate(new Date(ctx.now))] }].concat(D.s.map(function (x) { var p = deckText(x).split('|'); return { k: p[0], t: p[1], d: p[2] || '', n: p[3] || '' }; }));
      return out;
    },
    html: function (a) {
      var M = a.mod = this.model(a), i = Math.min(M.length - 1, a.v.s != null ? +a.v.s : 1), hue = { insurance: 212, bank: 204, hospital: 186, software: 252, lawfirm: 350, consulting: 158, manufacturer: 22, retailer: 12, logistics: 226, carrental: 38 }[ctx.world.org.id] || 212;
      function slide(m, x) { return '<div class="sd-p sd-p--' + m.k + '">' + (m.k === 'cover' ? '' : '<h2 class="sd-b">' + esc(m.t) + '</h2>') + SLIDE[m.k](m) + (m.k === 'cover' ? '' : '<footer><span>' + esc(ctx.company) + '</span><span>' + esc(m.n || '') + '</span><b class="num">' + (x + 1) + '</b></footer>') + '</div>'; }
      return '<div class="sd" style="--dk:' + hue + '"><header class="dc-top"><i class="ap-logo" aria-hidden="true">' + gl('slides', 12) + '</i><b>' + esc(M[0].t) + '</b><span class="dc-tools" aria-hidden="true"><span>Home</span><span>Insert</span><span>Design</span><span>Slide show</span></span><span class="ap-me" aria-hidden="true">' + av(ctx.person.name) + '</span></header><div class="sd-body"><nav class="sd-side scroll" aria-label="Slides">' + M.map(function (m, x) { return btn('s', x, 'sd-i' + (x === i ? ' is-on' : ''), '<span class="num">' + (x + 1) + '</span><span class="sd-th" aria-hidden="true">' + slide(m, x) + '</span>', ' aria-label="Slide ' + (x + 1) + ': ' + esc(m.t) + '"'); }).join('') + '</nav><div class="sd-stage">' + slide(M[i], i) + '</div></div></div>';
    },
    mount: function (a, d) { d.b = qa('.sd-stage .sd-b', d.el); d.full = d.b.map(function (n) { return n.children.length ? null : n.textContent; }); },
    paint: function (a, s) {
      var d = a.dom, on = s.here && s.act === 'write' && !s.ai, n = d.b.length, at = on ? Math.min(n - 1, Math.floor(s.u * n)) : -1;
      d.b.forEach(function (x, i) { setCls(x, 'is-off', on && i > at); if (d.full[i] != null) setTxt(x, on && i === at ? typed(d.full[i], s.u * n - i) : d.full[i]); setCls(x, 'is-cur', i === at && d.full[i] != null); setCls(x, 'is-ai', s.here && s.ai && s.hit); });
      return at >= 0 ? d.b[at] : null;
    },
    click: function (a, act, k) { a.v.s = +k; redraw(a, '[data-act="s"][data-k="' + k + '"]', '.sd-side'); },
    key: function (a, k) { var n = k === 'ArrowDown' || k === 'PageDown' ? 1 : k === 'ArrowUp' || k === 'PageUp' ? -1 : 0, i = a.v.s != null ? +a.v.s : 1; if (!n || i + n < 0 || i + n >= a.mod.length) return false; a.v.s = i + n; redraw(a, '[data-act="s"][data-k="' + (i + n) + '"]', '.sd-side'); return true; }
  };

  /* ---------- design tool: artboards, or a plan with measurements ---------- */
  /* ---------- design programs: product screens, a photo, a display plan, posts, ads, a web page, a mailing, research notes; or a drawing with measurements ---------- */
  function rc(x, y, w, h, c, r, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + c + '"' + (o || '') + '/>'; }
  function tx(x, y, s, t, c, o) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" fill="' + (c || '#20262D') + '"' + (o || '') + '>' + esc(t) + '</text>'; }
  var LAMP = function (x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M22 0h36l16 40H6z" fill="' + c + '"/><path d="M38 40h4v112h-4z" fill="#2B2F36"/><path d="M18 152h44v5H18z" fill="#2B2F36"/></g>'; },
    SOFA = function (x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + c + '"><path d="M20 30q0-22 22-22h136q22 0 22 22v34H20z"/><path d="M0 46q0-13 13-13t13 13v26h168V46q0-13 13-13t13 13v46H0z" fill-opacity=".86"/><path d="M12 92h8v11h-8zM200 92h8v11h-8z" fill="#4A3424"/><path d="M110 10v54" stroke="#fff" stroke-opacity=".35" stroke-width="2"/></g>'; },
    AUTO = function (x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M4 52q0-15 20-19l22-4Q64 6 92 6h30q26 0 44 23l22 5q14 4 14 17v11H4z" fill="' + c + '"/><path d="M62 28Q74 14 94 14h10v15H60zM111 14h12q17 0 30 15h-42z" fill="#DDEBF4"/><circle cx="48" cy="62" r="15" fill="#22262B"/><circle cx="48" cy="62" r="7" fill="#AEB7C0"/><circle cx="160" cy="62" r="15" fill="#22262B"/><circle cx="160" cy="62" r="7" fill="#AEB7C0"/></g>'; };
  var ART = {
    /* screens of the product, drawn next to each other */
    ui: function (T, sel) {
      var B = '#5B4BD6', web = T.shop ? '' : ['Vendor invoice|Alder & Pine|€4,200|2 of 3', 'New laptop|Maya Wang|€1,650|1 of 2', 'Travel|Leo Almeida|€890|Done', 'Contract|Northwind|€18,000|Late'].map(function (r, i) { var c = r.split('|'), y = 122 + i * 34; return rc(112, y, 258, 28, '#fff', 4, ' stroke="#E2E5EA"') + tx(122, y + 18, 11, c[0], '#20262D', ' font-weight="600"') + tx(210, y + 18, 11, c[1], '#5B6672') + tx(290, y + 18, 11, c[2]) + rc(326, y + 6, 38, 16, ['#EDEAFF', '#EDEAFF', '#DDF3E4', '#FCE3E0'][i], 8) + tx(345, y + 18, 9.5, c[3], ['#5B4BD6', '#5B4BD6', '#1D7A40', '#B4372B'][i], ' text-anchor="middle"'); }).join('');
      return '<svg viewBox="0 0 640 400" aria-hidden="true"><g class="ds-b" data-l="0">' + tx(24, 34, 11, 'Approvals, web', '#5B6672') + rc(24, 42, 360, 256, '#F7F8FA', 6) + rc(24, 42, 80, 256, '#1F1B3A', 6) + ['Home', 'Workflows', 'Approvals', 'Reports'].map(function (x, i) { return (i === 2 ? rc(30, 126, 68, 22, '#3D3580', 4) : '') + tx(38, 93 + i * 24, 10.5, x, i === 2 ? '#fff' : '#BDB8DA'); }).join('') + rc(36, 54, 16, 16, B, 4) + tx(112, 74, 17, 'Waiting for you', '#20262D', ' font-weight="700"') + rc(314, 58, 56, 22, B, 5) + tx(342, 73, 10.5, 'New', '#fff', ' text-anchor="middle" font-weight="600"') + tx(112, 105, 11, 'All 14', B, ' font-weight="700"') + tx(156, 105, 11, 'Late 1', '#5B6672') + tx(200, 105, 11, 'Done', '#5B6672') + web + '</g>' +
        '<g class="ds-b" data-l="1">' + tx(414, 34, 11, 'Approval, phone', '#5B6672') + rc(414, 42, 138, 284, '#fff', 16, ' stroke="#20262D" stroke-width="2"') + rc(462, 50, 42, 5, '#20262D', 3) + tx(428, 82, 11, 'Alder & Pine', '#5B6672') + tx(428, 108, 23, '€4,200', '#20262D', ' font-weight="700"') + ['Asked by|Leo Almeida', 'Budget|€11,300 left', 'Next|Finance'].map(function (r, i) { var c = r.split('|'); return tx(428, 138 + i * 34, 9.5, c[0], '#6C7886') + tx(428, 151 + i * 34, 11, c[1]); }).join('') + '</g><g class="ds-b" data-l="2">' + rc(426, 246, 114, 30, B, 7) + tx(483, 265, 12, 'Approve', '#fff', ' text-anchor="middle" font-weight="700"') + rc(426, 282, 114, 30, '#F0F1F4', 7) + tx(483, 301, 12, 'Say no', '#20262D', ' text-anchor="middle"') + '</g>' +
        '<g class="ds-b" data-l="3">' + tx(24, 324, 11, 'Buttons', '#5B6672') + [['Approve', B, '#fff'], ['Hover', '#4838BC', '#fff'], ['Wait', '#B9B2EE', '#fff'], ['Off', '#E6E8EC', '#8A94A0']].map(function (b, i) { return rc(24 + i * 92, 332, 82, 28, b[1], 6) + tx(65 + i * 92, 350, 11.5, b[0], b[2], ' text-anchor="middle" font-weight="600"'); }).join('') + '</g><g class="ds-b" data-l="4">' + [B, '#1F1B3A', '#DDF3E4', '#FCE3E0', '#F0F1F4'].map(function (c, i) { return '<circle cx="' + (426 + i * 28) + '" cy="350" r="11" fill="' + c + '"/>'; }).join('') + '</g>' +
        '<g class="ds-sel">' + [[24, 42, 360, 256], [414, 42, 138, 284], [426, 246, 114, 30], [24, 332, 358, 28], [414, 338, 140, 24]].map(function (b, i) { return i !== sel ? '' : '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '"/>' + [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (p) { return '<rect class="h" x="' + (b[0] + p[0] * b[2] - 3) + '" y="' + (b[1] + p[1] * b[3] - 3) + '" width="6" height="6"/>'; }).join('') + rc(b[0] + b[2] / 2 - 30, b[1] + b[3] + 6, 60, 16, '#1B7FE0', 3) + tx(b[0] + b[2] / 2, b[1] + b[3] + 18, 10, b[2] + ' x ' + b[3], '#fff', ' text-anchor="middle"'); }).join('') + '</g>' + rc(560, 230, 26, 26, '#E8663C', 13) + tx(573, 247, 10.5, T.peer, '#fff', ' text-anchor="middle" font-weight="700"') + '</svg>';
    },
    /* what marketing makes: the start of the website, an ad, a banner */
    brand: function (T, sel) {
      var A = T.c[0], C = T.c[1], pic = function (x, y, w, h, k) { return rc(x, y, w, h, C, 0) + '<circle cx="' + (x + w * 0.78) + '" cy="' + (y + h * 0.28) + '" r="' + h * 0.16 + '" fill="#fff" fill-opacity=".5"/>' + (T.pic === 'car' ? AUTO(x + w * 0.5 - 100 * k, y + h - 84 * k, k, A) : T.pic === 'home' ? SOFA(x + w * 0.42 - 100 * k, y + h - 106 * k, k, A) + LAMP(x + w - 84 * k, y + h - 160 * k, k, '#F1C04B') : [0, 1, 2].map(function (i) { return rc(x + w * 0.14 + i * w * 0.26, y + h * (0.62 - i * 0.16), w * 0.2, h * 0.2, i === 2 ? A : '#fff', 5) + (i ? '<path d="M' + (x + w * (0.08 + i * 0.26)) + ' ' + (y + h * (0.88 - i * 0.16)) + 'l' + w * 0.06 + ' ' + -h * 0.08 + '" stroke="' + A + '" stroke-width="2.5"/>' : ''); }).join('')); };
      return '<svg viewBox="0 0 640 400" aria-hidden="true"><g class="ds-b" data-l="0">' + tx(20, 30, 11, 'Website, start page', '#5B6672') + rc(20, 38, 372, 224, '#fff') + tx(36, 58, 11.5, T.co, A, ' font-weight="800"') + tx(376, 58, 9.5, 'Prices   Help   Sign in', '#5B6672', ' text-anchor="end"') + pic(210, 72, 182, 190, 0.78) + T.h.map(function (l, i) { return tx(36, 112 + i * 27, 23, l, '#20262D', ' font-weight="800"'); }).join('') + tx(36, 186, 10.5, T.s[0], '#5B6672') + tx(36, 200, 10.5, T.s[1], '#5B6672') + rc(36, 216, 92, 27, A, 5) + tx(82, 233, 11, T.b, '#fff', ' text-anchor="middle" font-weight="700"') + '</g>' +
        '<g class="ds-b" data-l="1">' + tx(414, 30, 11, 'Post, 1080 x 1080', '#5B6672') + rc(414, 38, 200, 200, A) + pic(414, 38, 200, 118, 0.62) + T.h.map(function (l, i) { return tx(428, 182 + i * 21, 18, l, '#fff', ' font-weight="800"'); }).join('') + tx(428, 228, 10, T.co, '#fff') + '</g><g class="ds-b" data-l="2">' + tx(20, 288, 11, 'Banner, 970 x 250', '#5B6672') + rc(20, 296, 372, 92, A) + pic(262, 296, 130, 92, 0.44) + tx(36, 334, 19, T.h[0], '#fff', ' font-weight="800"') + tx(36, 356, 19, T.h[1], '#fff', ' font-weight="800"') + tx(36, 376, 10, T.co, '#fff') + '</g><g class="ds-b" data-l="3">' + tx(414, 262, 11, 'Colors and type', '#5B6672') + [A, C, '#20262D', '#F1C04B', '#F0F1F4'].map(function (c, i) { return rc(414 + i * 40, 270, 34, 34, c, 4); }).join('') + tx(414, 338, 26, 'Aa', '#20262D', ' font-weight="800"') + tx(456, 330, 11, 'Headline, extra bold', '#20262D') + tx(456, 345, 11, 'Text, regular', '#5B6672') + '</g><g class="ds-sel">' + [[20, 38, 372, 224], [414, 38, 200, 200], [20, 296, 372, 92], [414, 268, 200, 84]].map(function (b, i) { return i === sel ? '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '"/>' : ''; }).join('') + '</g></svg>';
    },
    /* a photo being cut out and cleaned */
    photo: function (T, sel) {
      var ants = function (d) { return '<path class="ants" d="' + d + '"/>'; };
      return '<svg viewBox="0 0 640 400" aria-hidden="true"><g class="ds-b" data-l="3">' + rc(20, 14, 600, 372, '#E9DFD2') + rc(20, 282, 600, 104, '#B98F68') + '<path d="M20 282h600M140 282l-60 104M320 282v104M500 282l60 104" stroke="#A27B57" stroke-width="1.5"/></g><g class="ds-b" data-l="2">' + rc(20, 14, 600, 268, '#D7E3DC') + rc(76, 44, 120, 92, '#fff', 0, ' stroke="#5E6E66" stroke-width="5"') + '<path d="M80 128l34-42 24 26 18-20 36 36z" fill="#8FB3A1"/></g><g class="ds-b" data-l="1"><ellipse cx="300" cy="312" rx="190" ry="15" fill="#000" fill-opacity=".22"/><ellipse cx="520" cy="322" rx="46" ry="8" fill="#000" fill-opacity=".22"/></g><g class="ds-b" data-l="0">' + (T.pic === 'car' ? AUTO(110, 170, 1.9, '#C4483B') : SOFA(110, 134, 1.75, '#3F6E8C') + LAMP(470, 74, 1.6, '#F1C04B')) + '</g>' + (sel === 0 ? ants(T.pic === 'car' ? 'M108 168h390v150H108z' : 'M145 186q0-38 38-38h240q38 0 38 38l34 26v104H108V212zM480 74h58l26 64h-40v178h34v10h-70v-10h34V138h-68z') : '') + '<path d="M210 14v372M420 14v372M20 138h600M20 262h600" stroke="#fff" stroke-opacity=".5"/></svg>';
    },
    /* where every product stands on the shelf */
    shelf: function (T, sel) {
      var P = [[['lamp', 4], ['lamp', 4]], [['bowl', 6], ['bowl', 5]], [['cush', 5], ['cush', 5]], [['box', 4], ['box', 5]]], C = ['#D9A23B', '#4F8A8B', '#B65B4C', '#8A7A63'], n = 0, h = '';
      P.forEach(function (row, r) { row.forEach(function (p, b) { n++; var x0 = 40 + b * 236, y = 46 + r * 82, w = 224 / p[1]; h += '<g class="ds-b" data-l="' + (n - 1) + '">'; for (var i = 0; i < p[1]; i++) { var x = x0 + i * w + w / 2, on = n - 1 === sel ? '#1B7FE0' : C[r]; h += p[0] === 'lamp' ? LAMP(x - 16, y + 2, 0.4, on) : p[0] === 'bowl' ? '<path d="M' + (x - 14) + ' ' + (y + 44) + 'h28q-2 20-14 20t-14-20z" fill="' + on + '"/>' : p[0] === 'cush' ? rc(x - 16, y + 32, 32, 32, on, 7) : rc(x - 17, y + 36, 34, 28, on, 2); } h += '<circle cx="' + (x0 + 9) + '" cy="' + (y + 10) + '" r="9" fill="#20262D"/>' + tx(x0 + 9, y + 14, 10.5, String(n), '#fff', ' text-anchor="middle" font-weight="700"') + '</g>'; }); h += rc(34, 46 + r * 82 + 64, 472, 6, '#6B5B4B'); });
      return '<svg viewBox="0 0 640 400" aria-hidden="true">' + rc(20, 12, 600, 380, '#fff') + tx(34, 34, 14, 'Wall display, bay 1 and 2', '#20262D', ' font-weight="700"') + rc(30, 40, 6, 330, '#6B5B4B') + rc(267, 40, 6, 330, '#6B5B4B') + rc(504, 40, 6, 330, '#6B5B4B') + h + '<path d="M30 380h480M30 375v10M510 375v10M520 46v320M515 46h10M515 366h10" stroke="#8894A0"/>' + tx(270, 390, 10.5, '240 cm', '#5B6672', ' text-anchor="middle"') + tx(528, 210, 10.5, '200 cm', '#5B6672') + tx(536, 58, 10.5, 'Eye height', '#1D7A40') + tx(536, 72, 10.5, '150 to 170', '#1D7A40') + '</svg>';
    },
    /* the shape of an offer: three steps and what comes out */
    info: function (T, sel) {
      var S = [['Look', 'Weeks 1 to 4', 'Data, 40 visits'], ['Decide', 'Weeks 5 to 8', 'Model, options'], ['Do', 'Weeks 9 to 12', 'Plan, first steps']], K = ['#0F4C3A', '#1F7A5C', '#5FB08F'];
      return '<svg viewBox="0 0 640 400" aria-hidden="true">' + rc(20, 14, 600, 372, '#fff') + tx(44, 52, 20, 'Twelve weeks, three steps', '#0F4C3A', ' font-weight="800"') + S.map(function (s, i) { var x = 44 + i * 184; return '<g class="ds-b" data-l="' + i + '"><path d="M' + x + ' 78h160l22 38-22 38H' + x + 'l22-38z" fill="' + K[i] + '"/>' + tx(x + 34, 123, 21, s[0], '#fff', ' font-weight="800"') + tx(x + 8, 178, 11.5, s[1], '#5B6672') + tx(x + 8, 196, 12.5, s[2]) + '</g>'; }).join('') + '<g class="ds-b" data-l="3"><path d="M60 350V262h70v88zM150 350V240h70v110zM240 350V276h70v74z" fill="#CFE6DC"/><path d="M60 350h260" stroke="#20262D"/>' + tx(95, 254, 11.5, '€6.2M', '#0F4C3A', ' text-anchor="middle" font-weight="700"') + tx(185, 232, 11.5, '€8.4M', '#0F4C3A', ' text-anchor="middle" font-weight="700"') + tx(275, 268, 11.5, '€5.1M', '#0F4C3A', ' text-anchor="middle" font-weight="700"') + tx(60, 368, 11, 'What similar projects brought a year', '#5B6672') + '</g><g class="ds-b" data-l="4"><circle cx="430" cy="296" r="52" fill="none" stroke="#CFE6DC" stroke-width="20"/><circle cx="430" cy="296" r="52" fill="none" stroke="#1F7A5C" stroke-width="20" stroke-dasharray="228.7 400" transform="rotate(-90 430 296)"/>' + tx(430, 303, 20, '70%', '#0F4C3A', ' text-anchor="middle" font-weight="800"') + tx(500, 290, 11.5, 'of the work is done', '#20262D') + tx(500, 306, 11.5, 'by your own people', '#20262D') + '</g>' + (sel < 3 ? '<g class="ds-sel"><rect x="' + (40 + sel * 184) + '" y="74" width="190" height="84"/></g>' : '') + '</svg>';
    }
  };
  /* programs with a page in the middle instead of a drawing board */
  function pageTool(a, T, r) {
    var mail = a.sub === 'mail', sel = +a.v.l || 0, L = mail ? ['Header', 'Picture', 'Text', 'Button', 'Footer'] : T.pages;
    var car = '<svg viewBox="0 0 520 170" aria-hidden="true">' + rc(0, 0, 520, 170, T.c[1]) + '<circle cx="430" cy="44" r="24" fill="#fff" fill-opacity=".6"/>' + (T.pic === 'car' ? '<path d="M0 138h520v32H0z" fill="#6B7480"/>' + AUTO(150, 66, 1.05, T.c[0]) : T.pic === 'home' ? SOFA(120, 60, 1, T.c[0]) + LAMP(370, 18, 0.95, '#F1C04B') : [0, 1, 2].map(function (i) { return rc(70 + i * 140, 90 - i * 24, 104, 40, i === 2 ? T.c[0] : '#fff', 7); }).join('') + '<path d="M176 108l32-14M316 84l32-14" stroke="' + T.c[0] + '" stroke-width="3"/>') + '</svg>';
    var body = (mail ? '<p class="wb-h ds-b' + (sel === 0 ? ' is-pick' : '') + '" style="color:' + T.c[0] + '">' + esc(T.co) + '</p>' : '') + '<h2 class="ds-b">' + esc(T.h.join(' ')) + '</h2>' + (mail ? '' : '<p class="wb-l ds-b">' + esc(T.s.join(' ')) + '</p>') + '<div class="ds-b' + (mail && sel === 1 ? ' is-pick' : '') + '">' + car + '</div>' + T.p.map(function (x, i) { return '<p class="ds-b' + (mail && sel === 2 && !i ? ' is-pick' : '') + '">' + esc(x) + '</p>'; }).join('') + (mail ? '<p class="ds-b' + (sel === 3 ? ' is-pick' : '') + '"><b class="wb-b" style="background:' + T.c[0] + '">' + esc(T.b) + '</b></p><p class="wb-f ds-b' + (sel === 4 ? ' is-pick' : '') + '">You get this mail because you rented with us. Unsubscribe.</p>' : '');
    var F = mail ? [['Subject', T.h.join(' ')], ['Preview text', T.s[0]], ['Goes to', '48,210 customers'], ['Send on', 'Thursday, 10:00'], ['Test A', 'With the city name, 27% opened'], ['Test B', 'Without, 22% opened']] : [['Address', '/' + slug(T.h.join(' ')).slice(0, 26).replace(/-\w*$/, '')], ['Description', T.s[0]], ['Author', ctx.person.name], ['Goes live', fmtDate(new Date(ctx.now + 4 * 864e5)) + ', 09:00'], ['Languages', 'English, Portuguese, Spanish'], ['State', 'Draft, version 3']];
    return '<div class="wb"><header class="ds-top"><i class="ap-logo" aria-hidden="true">' + gl('pen', 12) + '</i><b>' + esc(nm(a)) + '</b><span>' + esc(r ? r.title + ', ' + r.ref : L[sel]) + '</span><span class="ap-me"><em>Saved</em>' + av(ctx.person.name) + '<em class="ds-share">' + (mail ? 'Send a test' : 'Preview') + '</em></span></header><div class="ds-body"><nav class="ds-side scroll" aria-label="' + (mail ? 'Blocks' : 'Pages') + '"><em>' + (mail ? 'Blocks' : 'Pages') + '</em>' + L.map(function (x, i) { return btn('l', i, i === sel ? 'is-on' : '', gl(mail ? 'sheet' : 'file', 11) + '<span>' + esc(x) + '</span>'); }).join('') + '</nav><div class="wb-c scroll"><p class="wb-t" aria-hidden="true"><b>B</b><i>I</i><u>U</u><span>Heading 1</span><span>Link</span><span>Picture</span></p><article class="wb-p' + (mail ? ' wb-p--m' : '') + '">' + body + '</article></div><aside class="wb-s"><em>' + (mail ? 'Mailing' : 'Page') + '</em><dl>' + F.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl></aside></div></div>';
  }
  /* interviews: what people said, sorted by theme */
  function notesTool(a, r) {
    var TH = [['Waiting for approvals', 14, [['I have to chase my boss every single time.', 'Office manager, 40 people'], ['On the train I cannot say yes. So it waits until nine.', 'Head of finance'], ['Nobody knows whose turn it is.', 'Buyer, food company']]], ['Setting up the first one', 11, [['I copied the example and then it was easy.', 'Assistant, law firm'], ['What is a trigger? I looked for a start button.', 'HR manager']]], ['Trust', 7, [['If it is money I want to see who said yes.', 'Accountant'], ['Our auditor asks for the list every year.', 'Controller, 300 people']]], ['Too many mails', 5, [['I get a mail for every step. I delete them all.', 'Team lead, logistics']]]], sel = +a.v.l || 0;
    return '<div class="wb"><header class="ds-top"><i class="ap-logo" aria-hidden="true">' + gl('doc', 12) + '</i><b>' + esc(nm(a)) + '</b><span>' + esc(r ? r.title + ', ' + r.ref : 'Eight interviews, December') + '</span><span class="ap-me">' + av(ctx.person.name) + '<em class="ds-share">Share</em></span></header><div class="ds-body"><nav class="ds-side scroll" aria-label="Themes"><em>Themes</em>' + TH.map(function (t, i) { return btn('l', i, i === sel ? 'is-on' : '', '<span>' + t[0] + '</span><b class="num">' + t[1] + '</b>'); }).join('') + '<em class="wb-2">Interviews</em>' + ['Office manager', 'Head of finance', 'Buyer', 'Assistant', 'HR manager', 'Accountant', 'Controller', 'Team lead'].map(function (x, i) { return '<span class="wb-i">' + gl('phone', 11) + '<span>' + x + '</span><b class="num">' + (31 + i * 7 % 19) + ' min</b></span>'; }).join('') + '</nav><div class="qt scroll">' + TH.map(function (t, i) { return '<section class="' + (i === sel ? 'is-on' : '') + '"><h3>' + t[0] + ' <span class="num">' + t[1] + ' notes</span></h3>' + t[2].map(function (q, k) { return '<blockquote class="ds-b" data-s="' + i + '"><p>' + esc(q[0]) + '</p><em>' + esc(q[1]) + ', ' + (4 + (i * 5 + k * 7) % 31) + ':' + pad((i * 17 + k * 23) % 60) + '</em></blockquote>'; }).join('') + '</section>'; }).join('') + '</div></div></div>';
  }
  function artOf(t) {
    var o = ctx.world.org.id, c = { software: ['#5B4BD6', '#D9D4FA'], retailer: ['#B4452F', '#F3DDCB'], carrental: ['#0E6A78', '#CFE6E2'], consulting: ['#1F7A5C', '#CFE6DC'] }[o] || ['#24598F', '#D5E3F0'], P = ctx.circle.peers[0];
    return { co: ctx.company, c: c, peer: P ? initials2(P.name) : 'AB', pic: o === 'carrental' ? 'car' : o === 'retailer' ? 'home' : 'flow', b: o === 'carrental' ? 'Book now' : o === 'retailer' ? 'Shop now' : 'Try it free',
      h: o === 'carrental' ? ['Winter sun,', 'open roads'] : o === 'retailer' ? ['One new piece,', 'a new room'] : ['Say yes', 'from anywhere'], s: o === 'carrental' ? ['Three days in the Algarve from €79.', 'Cancel free of charge until the day before.'] : o === 'retailer' ? ['Lamps, rugs and cushions for spring.', 'In all 72 stores and online.'] : ['Approvals now work on every phone.', 'With everything you need to decide.'],
      p: o === 'carrental' ? ['The coast is empty, the sun is still warm and the roads are yours. Pick up the car at the airport and be at the beach in twenty minutes.', 'Second driver and all kilometers are included until the end of February.'] : o === 'retailer' ? ['You do not have to change everything. Most of our customers start with one piece: a lamp next to the sofa, a rug under the table.', 'We asked five families to try it. This is what their rooms look like now.'] : ['Four in ten approvals wait for somebody who is not at a desk. From today a tap is enough: amount, budget and history are on one screen.', 'Every decision is recorded with name and time, so that the auditor finds it a year later.'],
      pages: o === 'carrental' ? ['Winter offers', 'Airports', 'Vans', 'Insurance', 'Help'] : o === 'retailer' ? ['Spring', 'Lighting', 'Rugs', 'Stores', 'Returns'] : ['Start page', 'Say yes from anywhere', 'Prices', 'Customers', 'Help center', 'What is new'] };
  }
  /* drawings of engineers and planners: a process with lanes, a map between two formats, a flow field, a wiring diagram, a warehouse */
  ART.lanes = function (T, sel) {
    var L = ['Planner', 'Crew', 'Warehouse'], B = [[0, 0, 'Order released', '2 min'], [2, 1, 'Fetch tools', '14 min'], [1, 1, 'Stop the line', '1 min'], [1, 2, 'Change parts', '26 min'], [1, 3, 'First piece', '11 min'], [0, 3, 'Release', '7 min'], [1, 4, 'Run', '']], x = function (c) { return 112 + c * 104; }, y = function (l) { return 62 + l * 106; };
    return '<svg viewBox="0 0 640 400" aria-hidden="true">' + rc(14, 14, 612, 372, '#fff') + tx(30, 36, 14, 'Changeover on line 2, today 61 min', '#20262D', ' font-weight="700"') + L.map(function (l, i) { return '<g class="ds-b" data-l="' + i + '">' + rc(14, y(i) - 12, 612, 102, i === sel ? '#EAF2FC' : i % 2 ? '#F6F7F9' : '#FFFFFF', 0, ' stroke="#CBD2DA"') + rc(14, y(i) - 12, 84, 102, '#DCE3EB') + tx(24, y(i) + 42, 12, l, '#20262D', ' font-weight="600"') + '</g>'; }).join('') + '<g fill="none" stroke="#4B5663" stroke-width="1.5"><path d="M156 114v52h60"/><path d="M260 190v84" stroke-dasharray="4 3"/><path d="M304 166h16M408 166h16M468 144V114M512 90h24q6 0 6 6v44"/></g>' + B.map(function (b, i) { var bad = b[3] === '14 min' || b[3] === '26 min'; return '<g class="ds-b" data-l="' + (3 + i) + '">' + rc(x(b[1]), y(b[0]) + 4, 88, 48, bad ? '#FCE6E4' : '#E4EFFB', i ? 4 : 22, ' stroke="' + (bad ? '#C4483B' : '#2A6CB8') + '" stroke-width="1.5"') + tx(x(b[1]) + 44, y(b[0]) + (b[3] ? 26 : 32), 10.5, b[2], '#20262D', ' text-anchor="middle" font-weight="600"') + (b[3] ? tx(x(b[1]) + 44, y(b[0]) + 41, 10.5, b[3], bad ? '#B4372B' : '#5B6672', ' text-anchor="middle"') : '') + '</g>'; }).join('') + '</svg>';
  };
  ART.emap = function (T, sel) {
    var A = ['HDR 01  order number', 'HDR 02  partner', 'HDR 04  date and time', 'LIN 01  line', 'LIN 02  quantity', 'LIN 03  unit', 'LIN 04  item', 'LIN 07  batch'], B = ['Order number', 'Customer', 'Ship by', 'Line', 'Pieces', 'Unit', 'Item', 'Batch'], K = [0, 1, 2, 3, 4, 4, 6, 7];
    return '<svg viewBox="0 0 640 400" aria-hidden="true">' + rc(14, 14, 612, 372, '#fff') + tx(34, 42, 13, 'Message of the customer', '#20262D', ' font-weight="700"') + tx(424, 42, 13, 'Our order', '#20262D', ' font-weight="700"') + A.map(function (t, i) { var y = 56 + i * 39, on = i === sel; return '<g class="ds-b" data-l="' + i + '"><path d="M216 ' + (y + 14) + 'C300 ' + (y + 14) + ' 330 ' + (70 + K[i] * 39) + ' 424 ' + (70 + K[i] * 39) + '" fill="none" stroke="' + (on ? '#1B7FE0' : '#9AA7B4') + '" stroke-width="' + (on ? 2.6 : 1.5) + '"/>' + rc(34, y, 182, 28, on ? '#DCEBFC' : '#F3F5F7', 3, ' stroke="#CBD2DA"') + tx(44, y + 18, 11, t) + '</g>'; }).join('') + B.map(function (t, i) { return rc(424, 56 + i * 39, 170, 28, i === 5 ? '#FFF1CC' : '#F3F5F7', 3, ' stroke="#CBD2DA"') + tx(434, 74 + i * 39, 11, t + (i === 5 ? ': always EA' : '')); }).join('') + rc(290, 212, 66, 24, '#20262D', 12) + tx(323, 228, 10.5, 'x pieces', '#fff', ' text-anchor="middle"') + '</svg>';
  };
  ART.flow = function (T, sel) {
    var K = ['#C0281E', '#E8742C', '#F5C23B', '#7CC465', '#33A3B8', '#2B5BB5'], a = '';
    for (var i = 0; i < 7; i++) a += '<path d="M0 -30C22 -50 34 -78 24 -112" transform="translate(286 204) rotate(' + i * 51.4 + ')" fill="none" stroke="#fff" stroke-width="7"/><path d="M8 -34C34 -56 46 -84 36 -118" transform="translate(286 204) rotate(' + i * 51.4 + ')" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="7 5"/>';
    return '<svg viewBox="0 0 640 400" aria-hidden="true"><defs><radialGradient id="lpfl"><stop offset="0" stop-color="#2B5BB5"/><stop offset=".28" stop-color="#33A3B8"/><stop offset=".5" stop-color="#7CC465"/><stop offset=".7" stop-color="#F5C23B"/><stop offset=".86" stop-color="#E8742C"/><stop offset="1" stop-color="#C0281E"/></radialGradient></defs>' + rc(14, 14, 612, 372, '#EEF1F4') + '<g class="ds-b" data-l="0"><path d="M286 62a142 142 0 1 0 142 142V46h76v170q0 158-190 158Q104 374 104 204 104 26 286 26h40v36z" fill="#33A3B8" fill-opacity=".45" stroke="#4B5663" stroke-width="2"/></g><g class="ds-b" data-l="1"><circle cx="286" cy="204" r="122" fill="url(#lpfl)"/>' + a + '<circle cx="286" cy="204" r="26" fill="#EEF1F4" stroke="#4B5663" stroke-width="2"/></g><g class="ds-b" data-l="2">' + K.map(function (c, k) { return rc(548, 60 + k * 38, 20, 38, c) + tx(576, 72 + k * 38, 11, String(28 - k * 5)); }).join('') + tx(546, 50, 11, 'Speed, m/s') + '</g>' + tx(30, 378, 11, '2.4 million cells, step 1,840 of 2,000', '#4B5663') + (sel === 3 ? '<path d="M120 204h332" stroke="#20262D" stroke-width="1.5" stroke-dasharray="8 4"/>' : '') + '</svg>';
  };
  ART.floor = function (T, sel) {
    var r = '', i, on = function (k) { return k === sel; }; for (i = 0; i < 9; i++) r += rc(58 + i * 38, 60, 12, 170, on(0) ? '#8DBCF0' : '#C9D3DD', 0, ' stroke="#5B6672"') + rc(72 + i * 38, 60, 12, 170, on(0) ? '#8DBCF0' : '#C9D3DD', 0, ' stroke="#5B6672"') + tx(71 + i * 38, 54, 9.5, String.fromCharCode(65 + i), '#4B5663', ' text-anchor="middle"');
    return '<svg viewBox="0 0 640 400" aria-hidden="true">' + rc(14, 14, 612, 372, '#fff') + rc(38, 34, 540, 304, '#FAFBFC', 0, ' stroke="#20262D" stroke-width="4"') + '<g class="ds-b" data-l="0">' + r + '</g><g class="ds-b" data-l="1">' + rc(424, 56, 136, 86, on(1) ? '#BFE3CC' : '#E2F2E7', 0, ' stroke="#3C8C5A" stroke-dasharray="5 3"') + tx(436, 76, 11.5, 'Fast products') + tx(436, 92, 10.5, '312 places', '#5B6672') + '</g><g class="ds-b" data-l="2">' + rc(424, 154, 136, 76, on(2) ? '#FFE09A' : '#FFF1CC', 0, ' stroke="#A87B12"') + tx(436, 174, 11.5, 'Packing, 8 tables') + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return rc(436 + (k % 4) * 29, 184 + Math.floor(k / 4) * 20, 22, 12, '#fff', 0, ' stroke="#A87B12"'); }).join('') + '</g><g class="ds-b" data-l="3">' + rc(56, 262, 504, 48, on(3) ? '#F6CDB8' : '#FBE9E0', 0, ' stroke="#B65B2C" stroke-dasharray="5 3"') + tx(66, 290, 11.5, 'Loading area') + '</g><g class="ds-b" data-l="4">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return rc(66 + k * 50, 330, 30, 14, on(4) ? '#1B7FE0' : '#20262D') + tx(81 + k * 50, 360, 10, String(k + 1), '#20262D', ' text-anchor="middle"'); }).join('') + '</g><path d="M48 246H410V250M410 246V150" fill="none" stroke="#1B7FE0" stroke-width="1.6" stroke-dasharray="6 4"/><path d="M38 376h540M38 371v10M578 371v10M600 34v304M595 34h10M595 338h10" stroke="#5B6672"/>' + rc(280, 368, 56, 15, '#fff') + tx(308, 380, 11, '96.0 m', '#20262D', ' text-anchor="middle"') + tx(606, 190, 11, '54.0', '#20262D') + '</svg>';
  };
  var TECH = {
    lanes: [['Now', [['Total', '61 min'], ['Line stands', '38 min'], ['Steps', '7']]], ['Goal', [['Total', '25 min'], ['Line stands', '12 min']]]],
    emap: [['Test file', [['Orders', '24'], ['Lines', '318'], ['Accepted', '311'], ['Open', '7']]], ['Rule', [['Unit CS', '12 pieces'], ['Unit EA', '1 piece'], ['Missing', 'CS']]]],
    flow: [['Result', [['Head', '42.6 m'], ['Power', '18.4 kW'], ['Efficiency', '81.3%'], ['Flow', '128 m3/h']]], ['Run', [['Speed', '2,900 rpm'], ['Water', '20 C'], ['Error', '0.0004']]]],
    floor: [['Building', [['Area', '5,184 m2'], ['Height', '10.5 m'], ['Doors', '10']]], ['Places', [['Pallets', '6,480'], ['Fast', '312'], ['Free', '9.4%']]], ['Walk per order', [['Now', '410 m'], ['New', '265 m']]]]
  };
  function artHtml(a) {
    var r = st.rec, T = artOf(a), sub = a.sub === 'ui' && ctx.dept && /market/i.test(ctx.dept.name) ? 'brand' : a.sub, sel, L, P;
    if (sub === 'cms' || sub === 'mail') return pageTool(a, T, r);
    if (sub === 'notes') return notesTool(a, r);
    L = { ui: ['Approvals, web', 'Approval, phone', 'Buttons, phone', 'Buttons', 'Colors'], brand: ['Start page', 'Post, square', 'Banner', 'Colors and type'], photo: [T.pic === 'car' ? 'Car, cut out' : 'Sofa and lamp', 'Shadow', 'Wall', 'Floor'], shelf: ['Lamp, brass', 'Lamp, black', 'Bowl, blue', 'Bowl, white', 'Cushion, clay', 'Cushion, sand', 'Basket, small', 'Basket, large'], info: ['Step 1, look', 'Step 2, decide', 'Step 3, do', 'Columns', 'Ring'], lanes: ['Planner', 'Crew', 'Warehouse', 'Order released', 'Fetch tools', 'Stop the line', 'Change parts', 'First piece'], emap: ['Order number', 'Partner', 'Date and time', 'Line', 'Quantity', 'Unit', 'Item', 'Batch'], flow: ['Housing', 'Impeller, 7 blades', 'Scale', 'Section'], wire: ['Q1 Breaker', 'K1 Contactor', 'F1 Overload relay', 'M Motor', 'Control circuit', 'H1 Lamp'], floor: ['Racks A to I', 'Fast products', 'Packing', 'Loading area', 'Doors 1 to 10'] }[sub] || ['Page'];
    sel = Math.min(L.length - 1, a.v.l != null ? +a.v.l : sub === 'ui' ? 1 : 0);
    function dl(l) { return '<dl>' + l.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd class="num">' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>'; }
    if (sub === 'photo') P = '<em>Histogram</em><svg class="ds-hg" viewBox="0 0 120 44" aria-hidden="true"><path d="M0 44L4 38 12 33 20 21 27 25 36 11 45 17 53 5 62 14 71 9 80 22 90 17 99 31 109 29 120 44z"/></svg><em>Light</em>' + [['Exposure', 62, '+0.30'], ['Contrast', 56, '+8'], ['Highlights', 34, '-22'], ['Shadows', 58, '+14'], ['Warmth', 47, '5,400 K']].map(function (s) { return '<p class="ds-sl"><span>' + s[0] + '</span><b class="num">' + s[2] + '</b><i><u style="left:' + s[1] + '%"></u></i></p>'; }).join('');
    else if (sub === 'shelf') P = '<em>' + esc(L[sel]) + '</em>' + dl([['Item', String(118204 + sel * 317)], ['Side by side', String([4, 4, 6, 5, 5, 5, 4, 5][sel])], ['In stock', String([12, 9, 24, 20, 15, 15, 8, 10][sel])], ['Price', '€' + [119, 119, 14, 14, 29, 29, 18, 34][sel]]]) + '<em>Rules</em><p>Labels face the door. New items at eye height. No gap wider than a hand.</p>';
    else if (TECH[sub]) P = TECH[sub].map(function (g) { return '<em>' + g[0] + '</em>' + dl(g[1]); }).join('');
    else P = '<em>Position</em>' + dl([['X', String([24, 414, 426, 24, 414][sel] || 24)], ['Y', String([42, 42, 246, 332, 338][sel] || 42)], ['W', String([1440, 390, 342, 320, 280][sel] || 320)], ['H', String([1024, 844, 88, 48, 48][sel] || 200)]]) + '<em>Colors</em><p class="ds-sw">' + [T.c[0], T.c[1], '#20262D'].map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</p><p class="num">' + T.c[0] + '</p><em>Text</em><p>' + (sub === 'ui' ? 'Title, 28, bold' : 'Headline, 64, extra bold') + '</p><p>Line height 120%</p>';
    return '<div class="ds ds--' + sub + '"><header class="ds-top"><i class="ap-logo" aria-hidden="true">' + gl('pen', 12) + '</i><b>' + esc(nm(a)) + '</b><span>' + esc(r ? r.title + ', ' + r.ref : T.h.join(' ')) + '</span><span class="ap-me"><em class="ds-zm num">' + (sub === 'photo' ? '66.7%' : '48%') + '</em>' + av(ctx.person.name) + '<em class="ds-share">' + (sub === 'photo' ? 'Export' : 'Share') + '</em></span></header><div class="ds-body">' +
      '<div class="ds-tl" aria-hidden="true">' + ['pen', 'sheet', 'slides', 'chat', 'globe', 'clip'].map(function (g, i) { return '<i' + (i ? '' : ' class="is-on"') + '>' + gl(g, 13) + '</i>'; }).join('') + '</div><nav class="ds-side scroll" aria-label="Layers"><em>' + (sub === 'shelf' ? 'Products' : 'Layers') + '</em>' + L.map(function (x, i) { return btn('l', i, i === sel ? 'is-on' : '', (sub === 'shelf' ? '<b class="num">' + (i + 1) + '</b>' : gl(i % 3 ? 'sheet' : 'pen', 11)) + '<span>' + esc(x) + '</span>'); }).join('') + '</nav><div class="ds-cv">' + ART[sub](T, sel) + '</div><aside class="ds-pr">' + P + '</aside></div></div>';
  }
  APPS.design = {
    html: function (a) {
      if (a.sub !== 'plan') return artHtml(a);
      var r = st.rec, R = OS.rng(OS.hash(ctx.person.seed + a.name)), h1 = 190 + R.int(0, 150), t = r ? r.title : 'Untitled', plan = a.sub === 'plan', L = r ? r.rows.slice(0, 6).map(function (x) { return brief(x.label, 24); }) : ['Frame', 'Title', 'Image'], sel = a.v.l != null ? +a.v.l : 1, art = '';
      if (plan && /creo|\bcad\b|drawing|solid|simulation/i.test(a.name)) {
        art = '<svg viewBox="0 0 480 270" aria-hidden="true"><g class="pl0"><path d="M96 208V96q0 -34 34 -34h34V44h64v18h18q46 0 62 34h46V78h24v96h-24v-18h-40q-16 40 -68 40h-18v12z"/><circle cx="196" cy="132" r="54"/><circle cx="196" cy="132" r="33"/><circle cx="196" cy="132" r="11"/><path d="M196 99c14 8 14 20 4 26M229 132c-8 14 -20 14 -26 4M196 165c-14 -8 -14 -20 -4 -26M163 132c8 -14 20 -14 26 -4"/><path d="M84 208h176v12H84z"/><circle cx="104" cy="214" r="3"/><circle cx="240" cy="214" r="3"/><path d="M168 44v18M224 44v18M354 86h24M354 166h24"/></g><g class="pl2"><path d="M196 34v194M70 132h326"/></g><g class="pl1"><path d="M84 240h176M84 234v12M260 234v12M412 78v96M406 78h12M406 174h12M250 132l58 -92h40"/></g>' +
          '<text x="160" y="254">' + (176 + R.int(0, 9) * 2) + '</text><text x="420" y="130">' + (90 + R.int(0, 8)) + '</text><text x="312" y="34">R ' + R.int(24, 38) + '.5</text>' + L.slice(0, 5).map(function (x, i) { return '<text x="330" y="' + (208 + i * 13) + '"' + (i === sel ? ' class="on"' : '') + '>' + (i + 1) + '  ' + esc(x) + '</text>'; }).join('') + '</svg>';
      } else if (plan) { var X = [40, 150, 285, 400]; art = '<svg viewBox="0 0 480 270" aria-hidden="true"><g class="pl0"><path d="M30 40h420v190H30zM150 40v110M285 40v190M400 40v90M150 150h135M285 130h165"/><path d="M90 150a18 18 0 0118-18M285 170a18 18 0 00-18 18"/><circle cx="92" cy="92" r="24"/><circle cx="92" cy="92" r="9"/><rect x="180" y="70" width="70" height="44"/><rect x="310" y="160" width="110" height="46"/><path d="M200 180h60v30h-60z"/></g><g class="pl1"><path d="M30 250h420M30 245v10M150 245v10M285 245v10M450 245v10"/></g>' + L.slice(0, 4).map(function (x, i) { return '<text x="' + (X[i] + 4) + '" y="' + (i % 2 ? 62 : 58) + '"' + (i === sel ? ' class="on"' : '') + '>' + esc(x) + '</text>'; }).join('') + '<text x="82" y="264">' + R.int(2, 9) + '.40</text><text x="208" y="264">' + R.int(2, 9) + '.75</text><text x="358" y="264">' + R.int(2, 9) + '.20</text></svg>'; }
      return '<div class="ds ds--' + a.sub + '"><header class="ds-top"><i class="ap-logo" aria-hidden="true">' + gl('pen', 12) + '</i><b>' + esc(nm(a)) + '</b><span>' + esc(t) + (r ? ', ' + esc(r.ref) : '') + '</span><span class="ap-me">' + av(ctx.person.name) + '<em class="ds-share">Share</em></span></header><div class="ds-body"><nav class="ds-side scroll" aria-label="Layers"><em>Layers</em>' + L.map(function (x, i) { return btn('l', i, i === sel ? 'is-on' : '', gl(i % 3 ? 'sheet' : 'pen', 11) + '<span>' + esc(x) + '</span>'); }).join('') + '</nav><div class="ds-cv">' + art + '</div><aside class="ds-pr"><em>' + (plan ? 'Measures' : 'Style') + '</em><dl><div><dt>X</dt><dd class="num">' + (24 + sel * 96) + '</dd></div><div><dt>Y</dt><dd class="num">' + (40 + sel * 12) + '</dd></div><div><dt>W</dt><dd class="num">' + (plan ? 340 : 320) + '</dd></div><div><dt>H</dt><dd class="num">' + (180 + sel * 20) + '</dd></div></dl>' + (plan ? '' : '<div class="ds-sw" aria-hidden="true">' + [0, 40, 190, 230].map(function (x) { return '<i style="background:hsl(' + (h1 + x) + ' 55% 52%)"></i>'; }).join('') + '</div>') + '<em>Comment</em><p>' + esc(ctx.circle.near[0] ? ctx.circle.near[0].first + ': ' : '') + (plan ? 'Please check this measure again.' : 'Can we try a shorter title?') + '</p></aside></div></div>';
    },
    paint: function (a, s) { var d = a.dom, n = d.n || (d.n = qa('.ds-b, .pl0, .pl1', d.el)), on = s.here && s.act === 'write' && !s.ai, k = n.length, at = on ? Math.min(k - 1, Math.floor(s.u * k)) : -1; n.forEach(function (x, i) { if (x.classList) { x.classList.toggle('is-off', on && i > at); x.classList.toggle('is-cur', i === at); x.classList.toggle('is-ai', !!(s.here && s.ai && s.hit)); } }); return at >= 0 ? n[at] : null; },
    click: function (a, act, k) { a.v.l = +k; redraw(a, '[data-act="l"][data-k="' + k + '"]'); }
  };

  /* ---------- live map ---------- */
  APPS.map = {
    model: function (a) {
      if (a.md) return a.md; var R = OS.rng(OS.hash(ctx.person.deptId + '|map|' + a.name)), P = [['Porto', 92, 62], ['Lisbon', 60, 214], ['Madrid', 300, 150], ['Vigo', 100, 22], ['Seville', 178, 258], ['Valencia', 424, 190], ['Bilbao', 330, 34], ['Zaragoza', 408, 92]], E = [[0, 1], [0, 3], [0, 2], [1, 2], [1, 4], [2, 5], [2, 6], [2, 7], [4, 2], [6, 7], [7, 5]], V = [], car = ctx.world.org.id === 'carrental';
      for (var i = 0; i < 9; i++) { var e = E[R.int(0, E.length - 1)], t = R.range(0.15, 0.85), it = ctx.queue[i], s = it && it.status === 'Overdue' ? 'Late' : R.pick(['On time', 'On time', 'On time', 'Late', 'Loading']); V.push({ n: (car ? 'Car ' : 'Truck ') + R.int(12, 98), x: P[e[0]][1] + (P[e[1]][1] - P[e[0]][1]) * t, y: P[e[0]][2] + (P[e[1]][2] - P[e[0]][2]) * t, a: P[e[0]][0], b: P[e[1]][0], s: s, eta: pad(R.int(9, 22)) + ':' + pad(R.int(0, 59)), ref: it ? it.ref : 'LD-' + R.int(10000, 99999), kmh: R.int(0, 88) }); }
      return (a.md = { P: P, E: E, V: V });
    },
    html: function (a) {
      var M = this.model(a), sel = a.v.sel != null ? +a.v.sel : 0, v = M.V[sel];
      return '<div class="mp"><nav class="mp-side"><header><b>' + esc(nm(a)) + '</b><span class="num">' + M.V.length + ' moving</span></header><ul class="scroll">' + M.V.map(function (x, i) { return '<li>' + btn('v', i, 'mp-i' + (i === sel ? ' is-on' : ''), '<b>' + esc(x.n) + '</b><span class="num">' + esc(x.ref) + '</span><span>' + x.a + ' to ' + x.b + '</span><em class="' + (x.s === 'Late' ? 'bad' : '') + '">' + x.s + ', ' + x.eta + '</em>') + '</li>'; }).join('') + '</ul></nav><div class="mp-map"><svg viewBox="0 0 480 290" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="mp-sea" d="M0 0h480v290H0z"/><path class="mp-land" d="M46 -5C70 10 60 40 66 70C58 110 40 150 36 205C40 240 70 262 96 262C130 272 150 295 160 300H490V-5z"/><g class="mp-rd">' + M.E.map(function (e) { var p = M.P[e[0]], s = M.P[e[1]]; return '<path d="M' + p[1] + ' ' + p[2] + 'Q' + ((p[1] + s[1]) / 2 + 8) + ' ' + ((p[2] + s[2]) / 2 - 8) + ' ' + s[1] + ' ' + s[2] + '"/>'; }).join('') + '</g>' + M.P.map(function (p) { return '<g class="mp-c"><circle cx="' + p[1] + '" cy="' + p[2] + '" r="3.4"/><text x="' + (p[1] + 6) + '" y="' + (p[2] - 5) + '">' + p[0] + '</text></g>'; }).join('') + M.V.map(function (x, i) { return '<g class="mp-v' + (x.s === 'Late' ? ' bad' : '') + (i === sel ? ' is-on' : '') + '" transform="translate(' + x.x.toFixed(1) + ' ' + x.y.toFixed(1) + ')"><circle r="' + (i === sel ? 9 : 5.500) + '"/><circle class="in" r="3"/></g>'; }).join('') + '</svg><div class="mp-card"><b>' + esc(v.n) + '</b><span class="num">' + esc(v.ref) + '</span><dl><div><dt>Next stop</dt><dd>' + v.b + '</dd></div><div><dt>Arrives</dt><dd class="num">' + v.eta + '</dd></div><div><dt>Speed</dt><dd class="num">' + v.kmh + ' km/h</dd></div></dl></div></div></div>';
    },
    paint: function (a, s) { var n = a.dom.n || (a.dom.n = qa('.mp-i', a.dom.el)), at = s.here && !s.ai ? Math.min(n.length - 1, Math.floor(s.u * 6)) : -1; n.forEach(function (x, i) { setCls(x, 'is-read', i === at); }); return at >= 0 ? n[at] : null; },
    click: function (a, act, k) { a.v.sel = k; redraw(a, '[data-act="v"][data-k="' + k + '"]', '.mp-side ul'); }
  };

  /* ---------- pictures: an X-ray with its report, blood cells by class, a car before and after, the data inside a photo, cameras of a store, a catalog of faults ---------- */
  function xrayArt(i, id, big, R) {
    var f = function (n) { return ' filter="url(#' + id + n + ')"'; }, j, a = '', y, lat = i === 1, mx = 104 + R.int(0, 16), my = 112 + R.int(0, 60), B = '<defs><filter id="' + id + 'a"><feGaussianBlur stdDeviation="6"/></filter><filter id="' + id + 'b"><feGaussianBlur stdDeviation="1.5"/></filter>' + (big ? '<filter id="' + id + 'n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 .8 0 0 0 0 .8 0 0 0 0 .8 0 0 0 .3 -.06"/></filter>' : '') + '</defs><rect width="320" height="330" fill="#030405"/>';
    if (lat) {
      for (j = 0; j < 9; j++) a += '<path d="M' + (226 - j) + ' ' + (62 + j * 21) + 'C186 ' + (58 + j * 21) + ' 132 ' + (76 + j * 20) + ' ' + (102 - j * 2) + ' ' + (104 + j * 19) + '"/>';
      B += '<g' + f('a') + '><path d="M70 60C96 28 214 22 250 60C276 120 274 240 262 340H62C54 240 48 120 70 60z" fill="#6F757A"/><path d="M104 74C140 44 200 56 216 92C230 150 226 220 214 262C170 232 124 244 88 268C80 196 80 116 104 74z" fill="#14171A"/><path d="M92 176C124 150 164 172 170 214C166 246 116 252 88 264z" fill="#A9AFB4"/><path d="M60 270C110 236 180 238 262 282V340H60z" fill="#B4B9BD"/></g><g fill="none"' + f('b') + '><path d="M232 48C250 120 246 220 236 322" stroke="#D4D8DB" stroke-width="21" stroke-dasharray="17 5" opacity=".42"/><path d="M84 84C74 130 72 180 78 232" stroke="#D4D8DB" stroke-width="7" opacity=".4"/><g stroke="#D5D9DC" stroke-width="5" opacity=".2">' + a + '</g></g>';
    } else {
      for (j = 0; j < 9; j++) { y = 66 + j * 20; var e = 86 - Math.min(j, 6) * 2; a += '<path d="M150 ' + y + 'C126 ' + (y - 12) + ' ' + (e + 8) + ' ' + (y - 2) + ' ' + e + ' ' + (y + 28) + 'M170 ' + y + 'C194 ' + (y - 12) + ' ' + (312 - e) + ' ' + (y - 2) + ' ' + (320 - e) + ' ' + (y + 28) + '"/>'; }
      B += '<g' + f('a') + '><path d="M14 128C26 74 96 58 126 44V10H194V44C224 58 294 74 306 128V340H14z" fill="#666C71"/><path d="M142 60C112 52 92 96 84 148C76 196 76 226 80 250C104 230 128 232 148 244C152 200 150 110 146 76zM178 60C208 52 228 96 236 148C244 196 244 226 240 252C216 232 196 234 174 244C170 200 170 110 174 76z" fill="#0E1113"/><path d="M144 66H176V170H144z" fill="#A3A9AE"/><path d="M148 ' + (146 + i) + 'C170 134 200 158 214 198C220 222 212 238 196 244H136C134 212 138 174 148 150z" fill="#B3B8BC"/><path d="M50 272C78 238 126 230 152 248C178 238 228 242 268 278V340H50z" fill="#B0B5B9"/></g><path d="M160 14V96" stroke="#22262A" stroke-width="9" opacity=".7"' + f('b') + '/><g fill="none" stroke="#DCE0E3"' + f('b') + '><g stroke-width="6.500" opacity=".24">' + a + '</g><path d="M160 36V322" stroke-width="16" stroke-dasharray="14 4" opacity=".2"/><path d="M146 70C118 60 88 66 46 84M174 70C202 60 232 66 274 84" stroke-width="7.500" opacity=".5"/><path d="M30 78C60 78 74 128 62 166M290 78C260 78 246 128 258 166" stroke-width="5" opacity=".28"/></g><g fill="#C5CACE" opacity=".5"' + f('b') + '><circle cx="28" cy="100" r="17"/><circle cx="292" cy="100" r="17"/></g>';
      if (!i) B += '<circle cx="' + mx + '" cy="' + my + '" r="6" fill="#C9CED2" opacity=".6"' + f('b') + '/>' + (big ? '<circle class="sc-mk" cx="' + mx + '" cy="' + my + '" r="15"/><path d="M' + (mx - 5) + ' ' + (my + 25) + 'h10M' + (mx - 5) + ' ' + (my + 22) + 'v6M' + (mx + 5) + ' ' + (my + 22) + 'v6" stroke="#FFE45C" stroke-width="1.300"/><text x="' + (mx + 10) + '" y="' + (my + 29) + '" font-size="9.500" fill="#FFE45C">6 mm</text>' : '');
      B += '<text x="24" y="36" font-size="15" font-weight="700" fill="#E9EDF0">R</text>';
    }
    return '<svg viewBox="0 0 320 330" aria-hidden="true">' + B + (big ? '<rect width="320" height="330" filter="url(#' + id + 'n)" opacity=".5"/>' : '') + '</svg>';
  }
  function carArt(i, c, id, mark, R) {
    var w = function (x) { var s = '', k; for (k = 0; k < 5; k++) s += '<path d="M' + x + ' 178l' + (13 * Math.cos(k * 1.257)).toFixed(1) + ' ' + (13 * Math.sin(k * 1.257)).toFixed(1) + '"/>'; return '<circle cx="' + x + '" cy="178" r="23" fill="#16181B"/><circle cx="' + x + '" cy="178" r="15" fill="#878F97"/><g stroke="#E3E7EA" stroke-width="4">' + s + '</g><circle cx="' + x + '" cy="178" r="4" fill="#59616A"/>'; }, x0 = 134 + R.int(0, 30), back = i === 3;
    return '<svg viewBox="0 0 320 240" aria-hidden="true"><defs><linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C3C8CC"/><stop offset=".62" stop-color="#E4E7E9"/><stop offset=".63" stop-color="#8E9499"/><stop offset="1" stop-color="#70767B"/></linearGradient><linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7E8E9A"/><stop offset=".5" stop-color="#2A343C"/><stop offset="1" stop-color="#46545F"/></linearGradient></defs><rect width="320" height="240" fill="url(#' + id + 'w)"/><path d="M40 0v149M150 0v149M262 0v149" stroke="#AEB4B9" stroke-width="2"/><path d="M0 214L70 152M320 214L250 152" stroke="#F3F5F6" stroke-width="4" opacity=".7"/>' + (i % 2 === 0 ?
      '<g' + (i ? ' transform="matrix(-1 0 0 1 320 0)"' : '') + '><ellipse cx="160" cy="200" rx="146" ry="8" fill="#000" fill-opacity=".36"/>' + [c, 'url(#' + id + 'b)'].map(function (f) { return '<path d="M16 168C13 146 20 136 40 132L84 124L118 97C127 90 137 88 149 88H194C210 88 222 92 234 102L258 124L292 131C306 134 311 144 310 156L309 170C309 177 305 180 299 180H29C21 180 17 176 16 168z" fill="' + f + '"/>'; }).join('') + '<path d="M96 125L123 103C129 98 136 96 145 96H158V125zM166 96H193C205 96 214 99 222 107L240 125H166z" fill="url(#' + id + 'g)"/><path d="M162 96V176M97 126C93 142 97 164 105 176M243 126C248 138 245 152 237 163" stroke="#000" stroke-opacity=".34" stroke-width="1.400" fill="none"/><path d="M134 137h15M206 137h15" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><path d="M18 148L42 138V147L18 155z" fill="#FBF6DC"/><path d="M297 134L308 139V152L297 149z" fill="#A9211A"/><path d="M16 168h293" stroke="#000" stroke-opacity=".3" stroke-width="3"/><circle cx="82" cy="178" r="27" fill="#1C1F22"/><circle cx="242" cy="178" r="27" fill="#1C1F22"/>' + w(82) + w(242) + (mark && !i ? '<path d="M' + x0 + ' 151l19 4-6 4 20 3" stroke="#F6F8F9" stroke-width="2" fill="none"/>' : '') + '</g>' + (mark && !i ? '<circle class="sc-mk" cx="' + (x0 + 17) + '" cy="157" r="24"/>' : '')
      : '<ellipse cx="160" cy="202" rx="92" ry="8" fill="#000" fill-opacity=".36"/><rect x="82" y="170" width="28" height="33" rx="6" fill="#16181B"/><rect x="210" y="170" width="28" height="33" rx="6" fill="#16181B"/>' + [c, 'url(#' + id + 'b)'].map(function (f) { return '<path d="M96 116L114 80C118 72 125 69 133 69H187C195 69 202 72 206 80L224 116C240 121 246 130 246 145V176C246 184 242 188 234 188H86C78 188 74 184 74 176V145C74 130 80 121 96 116z" fill="' + f + '"/>'; }).join('') + '<path d="M108 114L122 84C124 80 127 78 132 78H188C193 78 196 80 198 84L212 114z" fill="url(#' + id + 'g)"/><rect x="80" y="130" width="' + (back ? 25 : 35) + '" height="15" rx="6" fill="' + (back ? '#A9211A' : '#F6F2DA') + '"/><rect x="' + (back ? 215 : 205) + '" y="130" width="' + (back ? 25 : 35) + '" height="15" rx="6" fill="' + (back ? '#A9211A' : '#F6F2DA') + '"/><rect x="132" y="' + (back ? 136 : 160) + '" width="56" height="13" rx="2" fill="#F7F8F9" stroke="#59636C"/><text x="160" y="' + (back ? 146 : 170) + '" font-size="9" text-anchor="middle" fill="#20262D" font-weight="700">AV 41 LC</text>' + (back ? (mark ? '<path d="M208 168l18-2M212 172l12-1" stroke="#F6F8F9" stroke-width="1.600"/><circle class="sc-mk is-old" cx="217" cy="169" r="14"/>' : '') : '<path d="M128 136h64M128 142h64M128 148h64" stroke="#16181B" stroke-width="3"/>')) + '</svg>';
  }
  /* one white blood cell among red ones: 0 lobes, 1 round, 2 kidney, 3 orange grains, 4 dark grains */
  function cellArt(k, R) {
    var h = '', j, x, y, P = ['#C9B4E0', '#B9C4EC', '#C3C0DC', '#F0B9A8', '#B7A2D6'][k], r = [21, 14, 24, 21, 19][k]; for (j = 0; j < 7; j++) { x = 40 + 37 * Math.cos(j * 0.9 + R.int(0, 9) / 20); y = 40 + 37 * Math.sin(j * 0.9 + R.int(0, 9) / 20); h += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + R.int(10, 12) + '" fill="#E3A09C"/><circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="4.500" fill="#F2CFC9"/>'; }
    h += '<circle cx="40" cy="40" r="' + r + '" fill="' + P + '"/>'; var N = 'fill="#5B3A94"';
    h += k === 0 ? '<g ' + N + '><circle cx="32" cy="33" r="7.500"/><circle cx="46" cy="31" r="7"/><circle cx="49" cy="45" r="7.500"/><path d="M32 33L46 31L49 45" stroke="#5B3A94" stroke-width="4" fill="none"/></g>' : k === 1 ? '<circle cx="40" cy="40" r="11.500" ' + N + '/>' : k === 2 ? '<path d="M26 34C32 22 52 24 54 38C56 54 42 58 38 48C36 42 24 46 26 34z" ' + N + '/>' : '<circle cx="33" cy="40" r="8" ' + N + '/><circle cx="48" cy="39" r="8" ' + N + '/>';
    if (k > 2) for (j = 0; j < 26; j++) h += '<circle cx="' + (40 + R.int(-15, 15)) + '" cy="' + (40 + R.int(-15, 15)) + '" r="1.700" fill="' + (k === 3 ? '#E0672F' : '#2D1C5E') + '"/>';
    return '<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="#F8EFEC"/>' + h + '</svg>';
  }
  function camArt(k, R) {
    var P = function (x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="0" cy="0" r="6" fill="#C9B29C"/><path d="M-10 34V17C-10 9-5 8 0 8S10 9 10 17V34L6 58H-6z" fill="' + c + '"/></g>'; }, h = '', j;
    if (k === 0) h = '<path d="M96 30h128v112H96z" fill="#DDE6EA"/><path d="M160 30v112M96 30h128v112H96z" stroke="#59636B" stroke-width="4" fill="none"/>' + P(134, 92, 0.95, '#7C3B34') + P(206, 118, 1.25, '#39536B'); else if (k === 1) { for (j = 0; j < 4; j++) h += '<path d="M0 ' + (18 + j * 42) + 'L112 ' + (52 + j * 15) + 'V' + (62 + j * 15) + 'L0 ' + (44 + j * 42) + 'zM320 ' + (18 + j * 42) + 'L208 ' + (52 + j * 15) + 'V' + (62 + j * 15) + 'L320 ' + (44 + j * 42) + 'z" fill="' + ['#A3856A', '#8C9A8E', '#B09A6C', '#8A7F92'][j] + '"/>'; h += P(178, 82, 0.8, '#4E6A52') + P(136, 104, 1.1, '#5B4A6E'); } else if (k === 2) { for (j = 0; j < 3; j++) h += '<path d="M' + (20 + j * 104) + ' 104h74l10 58h-94z" fill="#59626A"/><path d="M' + (60 + j * 104) + ' 84h22v20h-22z" fill="#1F262B"/>'; h += P(34, 74, 1, '#2C5D86') + P(140, 74, 1, '#2C5D86') + P(170, 116, 1.25, '#8A5A3A'); } else if (k === 3) h = '<path d="M176 34h84v116h-84z" fill="#6B757C" stroke="#3F474D" stroke-width="4"/><path d="M36 104h84v52H36z" fill="#A98B63"/><path d="M46 70h62v34H46z" fill="#BFA277"/>' + P(150, 98, 1.15, '#3C4B57'); else if (k === 4) { for (j = 0; j < 5; j++) h += '<path d="M' + (14 + j * 62) + ' 42h50v98h-50z" fill="none" stroke="#7E878E" stroke-width="4"/><path d="M' + (20 + j * 62) + ' 74h38v20h-38zM' + (20 + j * 62) + ' 114h38v22h-38z" fill="#B59A72"/>'; } else { for (j = 0; j < 6; j++) h += '<path d="M' + (10 + j * 54) + ' ' + (j % 2 ? 96 : 62) + 'h40v24h-40z" fill="' + ['#8A9BA8', '#A5574B', '#5F7E95', '#C3C8CB', '#4F5A63', '#7D8F7A'][j] + '"/>'; }
    return '<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#8D969C"/><path d="M0 180L104 88H216L320 180z" fill="#B4BABE"/><path d="M0 0h320v26L216 46H104L0 26z" fill="#757E85"/>' + h + '<rect width="320" height="180" fill="#101820" fill-opacity=".2"/></svg>';
  }
  APPS.scan = {
    html: function (a) {
      var r = st.rec, sel = a.v.sel != null ? +a.v.sel : 0, seed = ctx.person.seed + (r ? r.ref : ''), R = OS.rng(OS.hash(seed + 'scan')), id = 'lpx' + (a.nth || 0), who = r ? r.party.value : ctx.company, sub = a.sub, name = nm(a), h, side, view, top = '', now = ctx.now;
      var paint = ['#8E1F24', '#2F5D86', '#D5D8DA', '#3C444B', '#A3ACB2', '#1F5C4A'][OS.hash(seed + 'c') % 6], col = function (l, f) { return l.map(function (x, i) { return btn('p', i, 'sc-i' + (i === sel ? ' is-on' : ''), f(i) + '<span>' + x + '</span>'); }).join(''); };
      function kv(l) { return '<dl>' + l.map(function (x) { return '<div' + (x[2] ? ' class="is-w"' : '') + '><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>'; }
      function over(p, d) { return '<span class="sc-tl num"><span>' + esc(who) + '</span><span>' + (31 + ctx.person.seed % 40) + ' years</span><span class="is-x">' + esc(r ? r.ref : '') + '</span></span><span class="sc-tr num">' + p + '<br>' + d + '</span><span class="sc-bl num">Window 1500, level -600<br>Zoom 62%</span>'; }
      if (sub === 'xray') {
        var N = ['Front, today', 'Side, today', 'Front, March', 'Front, 2025'], old = sel < 2 ? 2 : sel; side = col(N, function (i) { return xrayArt(i, id + i, false, OS.rng(OS.hash(seed + 'x'))); });
        top = '<span class="sc-tb" aria-hidden="true">' + ['scan', 'pen', 'swap', 'reload', 'tag'].map(function (g, i) { return '<i' + (i ? '' : ' class="is-on"') + '>' + gl(g, 13) + '</i>'; }).join('') + '</span>';
        view = '<div class="sc-two"><div class="sc-view">' + xrayArt(sel > 1 ? 0 : sel, id + 'm', true, OS.rng(OS.hash(seed + 'x'))) + over(sel === 1 ? 'Side' : 'Front', mdate(now)) + '</div><div class="sc-view sc-view--b">' + xrayArt(old, id + 'o', true, OS.rng(OS.hash(seed + 'x'))) + over(N[old].split(',')[0], N[old].split(', ')[1]) + '</div></div>';
        h = '<em>Question</em><p>Cough for three weeks. Pneumonia?</p><em>Findings</em><p class="sc-f"></p><em>Result</em><p>No pneumonia. Small spot on the right, 6 mm. New CT in three months.</p><p class="sc-sg">' + (ctx.person.roleId === 'dx_radiologist' ? 'Draft, not signed' : 'Read by radiology, ' + hhmm(new Date(now - 47 * 6e4))) + '</p>';
      } else if (sub === 'cells') {
        var C = [['Neutrophils', 61, 10], ['Lymphocytes', 28, 7], ['Monocytes', 7, 4], ['Eosinophils', 3, 3], ['Basophils', 1, 1]], n = -1, pick = 0;
        view = '<div class="sc-cl scroll">' + C.map(function (c, k) { var t = ''; for (var i = 0; i < c[2]; i++) { n++; if (n === sel) pick = k; t += btn('p', n, 'sc-c' + (n === sel ? ' is-on' : ''), cellArt(k, OS.rng(OS.hash(seed + n))), ' aria-label="' + c[0].slice(0, -1) + ' ' + (i + 1) + '"'); } return '<section><h3>' + c[0] + ' <b class="num">' + c[1] + '%</b></h3><div>' + t + '</div></section>'; }).join('') + '</div>';
        h = '<div class="sc-big">' + cellArt(pick, OS.rng(OS.hash(seed + sel))) + '</div>' + kv([['Class', C[pick][0].slice(0, -1)], ['Counted', '100 cells'], ['Red cells', 'Normal'], ['Platelets', '241, normal'], ['Sample', r ? r.ref : '']]) + '<em>Comment</em><p class="sc-f"></p>';
      } else if (sub === 'meta' || sub === 'car') {
        var M = ['Left side', 'Front', 'Right side', 'Rear']; side = col(M, function (i) { return carArt(i, paint, id + i, false, R); });
        if (sub === 'meta') { view = '<div class="sc-view">' + carArt(sel, paint, id + 'm', true, OS.rng(OS.hash(seed + 'k'))) + '<span class="sc-bl">photo_' + (1180 + sel) + '.jpg</span></div>'; h = '<em>Inside the file</em>' + kv([['Taken', mdate(now - 21 * 864e5) + ', 17:48', 1], ['Reported loss', mdate(now - 12 * 864e5)], ['Camera', 'Phone, 12 megapixels'], ['Place', '34 km from the accident', 1], ['Changed', sel ? 'No' : 'Saved again in an editor', !sel], ['Size', '3.1 MB, 4032 x 3024']]) + '<em>Seen before</em><p>' + (sel ? 'No other claim uses this picture.' : 'Same car, same scratch: claim CL-20418, in March.') + '</p><em>Note</em><p class="sc-f"></p>'; }
        else { var D0 = [['Door, front left', 'Scratch, 12 cm', '€180', 0, 'New'], ['Bumper, rear', 'Scuff, 4 cm', '€0', 3, 'Known'], ['Wheel, rear right', 'Curb mark', '€0', 2, 'Known']];
          view = '<div class="sc-two"><div class="sc-view">' + carArt(sel, paint, id + 'p', sel === 3, OS.rng(OS.hash(seed + 'k'))) + '<span class="sc-bl">At pickup<br>' + mdate(now - 4 * 864e5) + ', 09:14</span></div><div class="sc-view sc-view--n">' + carArt(sel, paint, id + 'm', true, OS.rng(OS.hash(seed + 'k'))) + '<span class="sc-bl">At return<br>' + mdate(now) + ', 08:52</span></div></div>';
          h = '<em>Found, 3 marks</em><ul class="sc-dm">' + D0.map(function (x, i) { return '<li>' + btn('p', x[3], (x[3] === sel ? 'is-on' : '') + (i ? '' : ' is-new'), '<b class="num">' + (i + 1) + '</b><span>' + x[0] + '<small>' + x[1] + '</small></span><em class="num">' + (i ? x[4] : x[2]) + '</em>') + '</li>'; }).join('') + '</ul><em>For the customer</em>' + kv([['New damage', '€180'], ['Deductible', '€900'], ['To pay', '€180']]) + '<em>Note</em><p class="sc-f"></p>'; }
      } else {
        var K = ['Entrance', 'Aisle 4', 'Checkout', 'Back door', 'Storage', 'Parking']; view = '<div class="sc-wall"><div class="sc-view">' + camArt(sel, R) + '<span class="sc-tl num">' + K[sel] + '</span><span class="sc-tr num"><i></i>' + mdate(now, true) + ':07</span></div><div class="sc-cams">' + K.map(function (x, i) { return btn('p', i, 'sc-i' + (i === sel ? ' is-on' : ''), camArt(i, R) + '<span>' + x + '</span>'); }).join('') + '</div></div><div class="sc-line"><p class="num">' + ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00'].map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</p><i class="b" style="left:0;width:43%"></i>' + [12, 21, 26, 38].map(function (x, i) { return '<i class="m' + (i === 2 ? ' is-h' : '') + '" style="left:' + x + '%"></i>'; }).join('') + '<i class="c" style="left:43%"></i></div>';
        h = '<em>Marked today</em>' + kv([['08:41', 'Delivery, back door'], ['10:12', 'Alarm at the entrance'], ['11:06', 'Two people, aisle 4, 14 min', 1], ['13:28', 'Till 2, refund without customer']]) + '<em>Note</em><p class="sc-f"></p>';
      }
      return '<div class="sc sc--' + sub + '"><header class="sc-top"><i class="ap-logo" aria-hidden="true">' + gl(sub === 'cams' ? 'camera' : 'scan', 12) + '</i><b>' + esc(name) + '</b><span class="num">' + esc(r ? r.ref : '') + '</span><span>' + esc(who) + '</span>' + top + '</header><div class="sc-body">' + (side ? '<nav class="sc-side scroll" aria-label="Pictures">' + side + '</nav>' : '') + '<div class="sc-mid">' + view + '</div><aside class="sc-n scroll">' + h + '</aside></div></div>';
    },
    mount: function (a, d) { d.f = q('.sc-f', d.el); d.view = q('.sc-mid', d.el); },
    paint: function (a, s) { var on = s.here && s.act === 'look', x = { xray: 'Both lungs are clear apart from one round spot on the right, 6 mm. Heart is not enlarged. No fluid.', cells: '100 white cells counted. Two moved to another class by hand.', car: 'Scratch of 12 cm on the door is new. The other two were there at pickup.', meta: 'Picture is older than the accident. Ask the customer for the original file.', cams: 'Clip from 11:06 to 11:20 saved.' }[a.sub]; setTxt(a.dom.f, on && !s.ai ? typed(x, s.u) : x); setCls(a.dom.view, 'is-look', on); setCls(a.dom.view, 'is-ai', s.here && s.ai && s.hit); return on ? q('.sc-mid .sc-mk', a.dom.el) || a.dom.f : null; },
    click: function (a, act, k) { a.v.sel = k; redraw(a, '[data-act="p"][data-k="' + k + '"]', q('.sc-side', a.el) ? '.sc-side' : '.sc-mid > div'); }
  };

  /* ================= the machine around the programs ================= */
  var POINTER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 2.500l14.500 9-6.300 1.300 3.600 7-2.700 1.400-3.600-7.100L6 18.500z"/></svg>';
  function label(t) {
    var l = t.kind === 'doc' ? APPS.doc.title(t) : '';
    if (l && l !== nm(t) && ctx.tabs.some(function (x) { return x !== t && nm(x) === l; })) l = nm(t);                  // the paper has the name of another program here: say which program shows it
    return l || (t.kind === 'sheet' && !t.own && st && st.rec ? brief(st.rec.wf.name, 30) + '.xlsx' : nm(t));
  }
  /* a sentence that fits two short lines: it ends before a small word (for, from, with ...), never in the middle of a thought */
  function phrase(s, max) {
    s = String(s); if (s.length <= max) return s;
    var re = /[,:] | (?:(that|who|which|whose|where|when|until|while|so|because|before|after)|in|with|for|on|from|by|under|and|or|to|of|at|between|behind|into|through|per|about|against|using|without|across|within|over|as) /g, m, cut = 0;
    while ((m = re.exec(s)) && m.index <= max) {
      if (m.index >= 12 && !(/ (?:and|or) /.test(m[0]) && / (?:between|both) /.test(s.slice(0, m.index + 1)))) cut = m.index;
      if (m[1] && cut) break;                                                                                          // what follows is a clause of its own
      re.lastIndex = m.index + 1;
    }
    if (cut) return s.slice(0, cut).replace(/[,;:]$/, '');
    var w = s.split(' '); while (w.length > 1 && w.join(' ').length > max) w.pop();
    while (w.length > 1 && /^(?:of|the|a|an|and|to|in|for|with|on|or|from|at|by|their|its|his|her|our|my|new|not|still)$/i.test(w[w.length - 1])) w.pop();
    return w.join(' ').replace(/[,;:]$/, '');
  }
  /* a name that fits its button: whole words are left out, never half of one */
  function brief(s, max) {
    s = String(s).replace(/\s*\([^)]*\)/g, '');
    if (s.length <= max) return s;
    var m = s.split(/ (?:in|with|for|on|from|by|under|and|or) /)[0], w;
    if (m.length >= 6) s = m;
    w = s.split(' '); while (w.length > 1 && w.join(' ').length > max) w.pop();
    while (w.length > 1 && /^(?:of|the|a|and|to|in|for|with|on|or|from)$/i.test(w[w.length - 1])) w.pop();
    return w.join(' ').replace(/[,;:]$/, '');
  }
  /* the names on the tabs: written out where there is room, else the longest gives way first */
  var ROOM = { office: [1110, 48], desk: [1070, 44], clin: [1190, 38], split: [0, 0, 21], mac: [0, 0, 24], duo: [0, 0, 28], term: [0, 0, 30], pad: [0, 0, 26], phone: [0, 0, 24] };
  function shortNames() {
    var R = ROOM[st.win === 'phone' ? 'phone' : ctx.setup.id], room = R[0] ? R[0] - Math.max(0, ctx.setup.vw - (st.vw || ctx.setup.vw)) : 0, l = ctx.tabs.map(function (t) { return t.kind === 'cal' && / calendar$/i.test(nm(t)) && nm(t).length < 18 ? 'Calendar' : label(t); }), max = ctx.setup.rug && st.win !== 'phone' ? 18 : R[2] || 30, o, w;
    do { o = l.map(function (n) { return brief(n, max); }); w = o.reduce(function (a, n) { return a + n.length * 6.3 + R[1]; }, 0); max--; } while (room && w > room && max > 7);
    return o.map(function (n) { return n.replace(/\.(xlsx|docx)$/, '\u200B.$1'); });       // a long file name may break before its ending
  }
  function stripHtml() {
    var names = shortNames();
    return ctx.tabs.map(function (t, i) {
      var on = t.id === st.tab, l = label(t);
      return '<button type="button" role="tab" class="lp-tab' + (on ? ' is-on' : '') + '" id="lp-t-' + t.id + '" data-lp="tab" data-tab="' + t.id + '" aria-selected="' + on + '" aria-controls="lp-stage" tabindex="' + (on ? 0 : -1) + '" title="' + esc(l) + '" aria-label="' + esc(l) + '">' + fav(t) + '<span class="lp-tab__t">' + esc(names[i]) + '</span><b class="lp-tab__n num" hidden></b><i class="lp-tab__now" aria-hidden="true"></i></button>';
    }).join('');
  }
  function urlOf(t) {
    var h = ctx.house.host, r = st.rec, k = r ? slug(many(r.kind)) + '/' + r.ref : 'home', s = slug(nm(t)).split('-').filter(function (w) { return !has(' the a of and in with on for ', w); }).slice(0, 2).join('-');
    if (t.kind === 'mail') return ['mail.' + h, '/' + (t.v.box || 'inbox')];
    if (t.kind === 'chat') return ['chat.' + h, '/' + slug(ctx.dept ? ctx.dept.name : 'team')];
    if (t.kind === 'cal') return ['calendar.' + h, '/' + (ctx.person.levelIdx <= 2 ? 'week' : 'day')];
    if (t.kind === 'doc' || t.kind === 'sheet' || t.kind === 'slides') return ['files.' + h, '/' + (r ? r.ref : 'my-files') + '/' + slug(label(t)).replace(/-xlsx$/, '')];
    if (t.kind === 'find' && t.sub !== 'read' && t.sub !== 'course') return [s + '.example', '/search'];
    if (t.kind === 'find') return ['know.' + h, '/articles'];
    if (t.kind === 'dash' || t.kind === 'list') return [s + '.' + h, '/' + (t.kind === 'dash' ? 'overview' : 'worklist')];
    return [s + '.' + h, '/' + k];
  }
  /* what stands in the title bar of a window */
  function winTitle(t) {
    var r = st.rec, n = label(t);
    if (t.kind === 'mail') return (t.v.box === 'sent' ? 'Sent' : 'Inbox') + ' - ' + nm(t);
    if (t.kind === 'doc') return n + (n === nm(t) ? '' : ' - ' + (t.own ? brief(nm(t), 24) : plain(ctx.house.doc)));
    if (t.kind === 'sheet') return n + (/\.xlsx$/.test(n) || !/excel|sheet/i.test(ctx.house.sheet) || n === plain(ctx.house.sheet) ? '' : ' - ' + plain(ctx.house.sheet));
    if (t.kind === 'sor' && r) return r.ref + ' - ' + n;
    return n;
  }
  var MENUS = { mail: 'File Edit View Mailbox Message Window Help', cal: 'File Edit View Calendar Window Help', doc: 'File Edit View Insert Format Tools Help', sheet: 'File Edit View Insert Format Data Help', slides: 'File Edit View Insert Slide Arrange Help', design: 'File Edit Object Type Select View Help', code: 'File Edit Selection View Run Terminal Help', chat: 'File Edit View Go Window Help' };
  function clockHtml() { return '<span class="os-clock num">' + hhmm(new Date(ctx.now)) + '</span>'; }
  function dayTxt() { var now = new Date(ctx.now); return WEEK[now.getDay()] + ' ' + fmtDate(now); }
  /* the line on top of the screen: a menu bar, a station line, a tablet's status line, the banner of a ward computer */
  function topHtml(S) {
    var p = ctx.person, dn = ctx.dept ? ctx.dept.name : ctx.company;
    if (S.id === 'mac') return '<div class="os os--bar" aria-hidden="true"><i class="os-mark">' + esc(ctx.company.charAt(0)) + '</i><b class="os-app"></b><span class="os-menu"></span><span class="os-r">' + gl('wifi', 14) + gl('bat', 15) + '<span class="num">' + dayTxt() + '</span>' + clockHtml() + '</span></div>';
    if (S.id === 'term') return '<div class="os os--term" aria-hidden="true"><b>' + esc(brief(dn, 26)) + '</b><span class="num">Station ' + pad(1 + OS.hash(p.seed + 'st') % 18) + '</span><span>' + esc(p.name) + '</span><span class="os-r"><span class="num">' + dayTxt() + '</span>' + clockHtml() + '</span></div>';
    if (S.id === 'pad') return '<div class="os os--pad" aria-hidden="true">' + clockHtml() + '<span class="num">' + dayTxt() + '</span>' + (S.rug ? '<b>' + esc(brief(dn, 30)) + '</b>' : '') + '<span class="os-r os-r--in">' + gl('wifi', 14) + gl('bat', 15) + '</span></div>';
    if (S.id === 'clin') return '<div class="os os--clin" aria-hidden="true"><i class="os-plus">' + icon('plus', 12) + '</i><b>' + esc(ctx.company) + '</b><span>' + esc(p.name + ', ' + p.title) + '</span><span class="os-r"><span class="num">Locks in ' + (4 + OS.hash(p.seed + 'lk') % 10) + ' min</span>' + clockHtml() + '</span></div>';
    return '';
  }
  function trayHtml() { return '<span class="os-r" aria-hidden="true">' + gl('wifi', 14) + gl('sound', 14) + '<span class="os-time num">' + clockHtml() + '<span>' + dayTxt() + '</span></span></span>'; }
  function stripShell(S) {
    var tabs = '<div class="lp-tabs" role="tablist" aria-label="Open on ' + esc(ctx.person.name) + '\'s screen"></div>';
    if (S.id === 'office') return tabs + '<span class="lp-plus" aria-hidden="true">' + icon('plus', 13) + '</span>';
    if (S.id === 'desk') return '<span class="os-start" aria-hidden="true">' + gl('win', 17) + '</span>' + tabs + trayHtml();
    if (S.id === 'split') return '<span class="lp-side" aria-hidden="true"><b>' + esc(brief(ctx.company, 18)) + '</b>' + icon('plus', 14) + '</span>' + tabs + '<span class="lp-me" aria-hidden="true">' + av(ctx.person.name) + '<span>' + esc(ctx.person.name) + '</span></span>';
    if (S.id === 'duo') return tabs + trayHtml();
    return tabs;
  }
  /* an office browser keeps the systems of the department one click away */
  function marksHtml() {
    var seen = {}, out = [];
    ctx.circle.near.concat(ctx.circle.peers).forEach(function (x) { (x.tools || []).forEach(function (t) { if (out.length < 6 && !seen[t] && !PHYSICAL.test(t) && toolKind(t) !== 'mail' && t.length < 26 && !ctx.tabs.some(function (y) { return y.name === t; })) { seen[t] = 1; out.push(t); } }); });
    return out.length < 3 ? '' : '<div class="lp-marks" aria-hidden="true">' + out.map(function (t) { var c = tintOf(t, toolKind(t)); return '<span><i style="--h:' + c[0] + ';--s:' + c[1] + '%"></i>' + esc(plain(t)) + '</span>'; }).join('') + '</div>';
  }
  function desktopHtml(S) {
    var h = '<div class="wp wp--' + S.wall + '" aria-hidden="true">', seen = {}, files = [];
    if (S.win !== 'float') return '';
    ctx.wfs.forEach(function (e) { (e.wf.flows || []).forEach(function (f) { var n = brief(f.doc, 20); if (files.length < (S.id === 'desk' ? 4 : 2) && !seen[n]) { seen[n] = 1; files.push([/report|table|list|sheet|budget|forecast|plan/i.test(n) ? 'sheet' : 'file', n]); } }); });
    files.unshift(['folder', brief(ctx.dept ? ctx.dept.name : 'Shared', 20)]);
    return h + '<span class="wp-i">' + files.map(function (f) { return '<span class="wp-' + f[0] + '">' + gl(f[0], 26) + '<em>' + esc(f[1]) + '</em></span>'; }).join('') + '</span></div>';
  }
  function footHtml(S) {
    if (S.id !== 'office') return '';
    var pins = ctx.tabs.filter(function (t) { return KIND_GL[t.kind]; }).slice(0, 5);
    return '<div class="os os--task" aria-hidden="true"><span class="os-start">' + gl('win', 15) + '</span><span class="os-search">' + icon('search', 12) + 'Search</span><span class="os-pins"><i class="is-on">' + gl('globe', 15) + '</i>' + pins.map(function (t) { return '<i style="--h:' + t.h + ';--s:' + t.s + '%">' + gl(KIND_GL[t.kind], 14) + '</i>'; }).join('') + '</span>' + trayHtml() + '</div>';
  }
  function screenHtml() {
    var S = ctx.setup, p = ctx.person;
    return '<div class="lp-scrim"></div><div class="lp-device"><div class="lp-lids"><div class="lp-lid"><i class="lp-cam"></i><div class="lp-screen" tabindex="-1"><div class="lp-view">' + topHtml(S) +
      '<div class="lp-win"><div class="lp-strip">' + stripShell(S) + '</div><div class="lp-main">' +
      (S.web ? '<div class="lp-addr"><span class="lp-nav" aria-hidden="true">' + gl('back', 15) + gl('fwd', 15) + gl('reload', 14) + '</span><span class="lp-url" aria-hidden="true">' + icon('lock', 11) + '<b></b><span></span></span><span class="lp-user" title="' + esc(p.name + ', ' + p.title) + '">' + av(p.name) + '<span class="lp-user__n">' + esc(p.name) + '</span></span></div>' + (S.id === 'office' && S.v ? marksHtml() : '') : '') +
      '<div class="lp-stage" id="lp-stage" role="tabpanel"><div class="lp-gate" hidden><span class="lp-gate__ico">' + icon('user', 16) + '</span><div class="lp-gate__body" role="status"><b class="lp-gate__t"></b><span class="lp-gate__s"></span></div><button type="button" class="lp-gate__btn" data-lp="approve">' + icon('check', 14) + '<span>Approve</span></button></div>' +
      '<div class="lp-apps">' + desktopHtml(S) + '</div><aside class="lp-ai" hidden aria-label="AI at work"></aside></div></div></div>' + footHtml(S) +
      '</div></div></div>' + (S.id === 'duo' ? '<div class="lp-lid lp-lid--2"><div class="lp-screen"><div class="lp-view"><div class="lp-apps lp-apps--2"></div></div></div></div>' : '') + '</div><div class="lp-base" aria-hidden="true"><i></i>' + (S.id === 'duo' ? '<i></i>' : '') + '</div>' +
      '<i class="lp-cur" aria-hidden="true">' + POINTER + '</i><button type="button" class="lp-close" data-lp="close" aria-label="Close the laptop and return to the building" title="Close the laptop (Esc)"><span>Close</span>' + icon('close', 14) + '</button></div><section class="lp-how" aria-label="How this gets done"></section>';
  }

  /* ---------- the lesson: how the job gets done, by hand and with AI ---------- */
  function howHtml() {
    var r = st.rec, h = '', hands = ctx.kind === 'hands';
    if (!r) {
      var a = ctx.person.ai;
      h += '<div class="lp-how__head"><span class="kicker">How this gets done</span><p class="lp-none">No documented workflow runs through this role, so there is nothing to play by hand and with AI. ' + (hands ? 'The day above shows the work instead.' : 'Look around on the screen instead: it shows the day.') + '</p></div><div class="lp-how__scroll scroll">';
      if (a && typeof a.hours === 'number') h += '<div class="lp-pot"><span class="kicker">What AI could take over <span class="lp-est">Estimate</span></span><div class="lp-pot__n"><b class="display num">' + esc(OS.fmtNum(a.hours)) + ' h</b><span>a week, ' + Math.round(a.hours / 40 * 100) + '% of a 40-hour week</span></div>' + (a.first ? '<p class="lp-pot__f"><b>First:</b> ' + esc(low(a.first)) + '</p>' : '') + '</div>';
      return h + '</div>';
    }
    var e = r.entry, many1 = ctx.wfs.length > 1 || !entryOf(ctx, r.wf.id), at = ctx.wfs.indexOf(e), inner = '<span class="lp-pick__name">' + esc(r.wf.name) + '</span>';
    h += '<div class="lp-how__bar"><div class="lp-now" aria-live="off"><span class="lp-now__k"></span><span class="lp-now__t"></span></div><button type="button" class="lp-more__b" data-lp="open" aria-expanded="false" aria-label="Show all steps">' + icon('chevUp', 18) + '</button></div>';
    h += '<div class="lp-how__head"><span class="kicker lp-how__k"><span>How this gets done</span>' + (at >= 0 && ctx.wfs.length > 1 ? '<span class="num">Workflow ' + (at + 1) + ' of ' + ctx.wfs.length + '</span>' : e.role === 'near' ? '<span>Team workflow</span>' : '') + '</span><div class="lp-pickwrap">';
    h += many1 ? '<button type="button" class="lp-pick" data-lp="pick" aria-haspopup="listbox" aria-expanded="false" title="Pick another workflow">' + inner + icon('chevDown', 16) + '</button><div class="lp-menu scroll" role="listbox" aria-label="Workflows of this role, worst bottleneck first" hidden></div>' : '<div class="lp-pick lp-pick--one">' + inner + '</div>';
    h += '</div><div class="lp-ctl"><div class="seg lp-seg" role="group" aria-label="Way of working"><button type="button" data-lp="mode" data-mode="manual" aria-pressed="false">' + icon('hand', 14) + '<span>By hand</span></button><button type="button" data-lp="mode" data-mode="ai" aria-pressed="false">' + icon('sparkle', 14) + '<span>With AI</span></button></div>' +
      '<button type="button" class="btn lp-play" data-lp="play"></button></div><p class="lp-lede"></p>' + (ownCo() ? '<p class="lp-exm">An example, made from your company map. Reference numbers and dates are not real.</p>' : '') + '</div>';
    h += '<div class="lp-how__scroll scroll"><ol class="lp-steps"></ol><button type="button" class="lp-back" data-lp="follow" hidden></button><div class="lp-more">';
    if (r.tools.length) h += '<span class="kicker">Tools that do this today</span><div class="lp-tools">' + r.tools.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>';
    if (r.basis) h += '<p class="lp-basis"><span class="lp-est">Estimate</span> ' + esc(r.basis) + '</p>';
    h += '</div></div>';
    return h + '<div class="lp-clock"><div class="lp-clock__h"><span class="kicker">Hands-on time per ' + esc(r.wf.manual.time.per || r.kind) + '</span>' + (r.week ? '' : '<span class="lp-est">Estimate</span>') + '<span class="lp-run num"></span></div><div class="lp-clock__g">' +
      '<span class="lp-t__lab">By hand</span><span class="lp-t__track"><i class="lp-t__fill lp-t__fill--hand"></i></span><span class="lp-t__val lp-t__val--hand num"></span><span class="lp-t__lab lp-t__lab--ai">With AI</span><span class="lp-t__track lp-t__track--ai"><i class="lp-t__saved"></i><i class="lp-t__fill lp-t__fill--ai"></i></span><span class="lp-t__val lp-t__val--ai num"></span>' +
      '<b class="lp-pct display num">' + (r.pct > 0 ? '-' : r.pct < 0 ? '+' : '') + Math.abs(r.pct) + '%</b></div>' + (r.week ? '<p class="lp-week">' + r.week + ' <span class="lp-est">Estimate</span></p>' : '') + '</div>';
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
    var list = steps(), ai = st.mode === 'ai', plan = st.rec.plan ? st.rec.plan[st.mode] : null;
    return list.map(function (s, i) {
      var t = plan && ctx.kind === 'screen' ? tabId(plan[i].tab) : null;
      return '<li class="lp-step" data-by="' + s.by + '"><button type="button" class="lp-step__btn" data-lp="step" data-i="' + i + '"><span class="lp-step__mark num">' + (ai ? icon(s.by === 'ai' ? 'sparkle' : 'user', 13) : i + 1) + '</span>' +
        '<span class="lp-step__body"><span class="lp-step__text">' + esc(s.text) + '</span>' + (ai ? '<span class="lp-step__by"></span>' : '') + (t ? '<span class="lp-step__at">' + fav(t) + '<span>' + esc(brief(label(t), 28)) + '</span></span>' : '') + '</span></button></li>';
    }).join('');
  }
  /* beside the program while AI works: what it read, what it found, what waits for the person */
  function aiHtml() {
    var r = st.rec, read = r.docs.filter(function (x) { return !x.primary && (x.rel === 'in' || x.i < r.pi); }).slice(0, 3), draft = r.pi >= 0 ? r.docs[r.pi] : null, facts = [[r.party.label, r.party.value]];
    if (r.amount) facts.push([r.money, r.amount]);
    if (!ownCo()) facts.push(['Open points', String(1 + OS.hash(r.ref) % 3)]);
    return '<header>' + icon('sparkle', 14) + '<b>' + esc(r.tools[0] || 'AI') + '</b><span class="lp-ai__st"></span></header><ul class="lp-ai__l"><li>' + icon('check', 12) + '<span>' + (read.length ? 'Read ' + esc(read.map(function (x) { return low(x.doc); }).join(', ')) : 'Read the record ' + esc(r.ref)) + '</span></li><li>' + icon('check', 12) + '<span>' + r.rows.length + ' fields filled in</span></li></ul>' +
      '<dl>' + facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd class="num">' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' + (draft && !draft.thing ? '<button type="button" class="lp-ai__d" data-lp="doc" data-d="' + r.pi + '">' + gl('file', 14) + '<span><b>' + esc(draft.doc) + '</b><span>Draft ready, open it</span></span></button>' : '') + '<p class="lp-ai__w"></p>';
  }

  /* ================= the work sheet of a hands-on job: no computer, the scene stays free ================= */
  var TOOL_GL = [[/scanner|handheld|barcode|rover/i, 'scanner'], [/tablet|instruction/i, 'tablet'], [/radio/i, 'radio'], [/print|label/i, 'printer'], [/cart|trolley/i, 'cart'], [/forklift|pallet|lift|crane/i, 'lift'], [/truck|trailer|navigation/i, 'truck'], [/key/i, 'key'], [/vital|cardiac|ecg|patient monitor/i, 'pulse'], [/scale|gauge|meter\b|measuring/i, 'gauge'], [/camera|photo|imaging|x-ray|\bct\b/i, 'camera'], [/register|till|payment|card/i, 'till'], [/phone|pager/i, 'phone'],
    [/wrench|tool|torque|kit/i, 'wrench'], [/list|sheet|checklist|paper|log\b|plan|schedule|manual|diagram|drawing/i, 'list'], [/machine|cnc|lathe|panel|console|conveyor|bench|controller|cabinet|terminal|analyzer/i, 'machine'], [/box|tote|pack/i, 'box'], [/wash|vacuum|pump|hose/i, 'drop'], [/tag|serial/i, 'tag']];
  function toolGl(t) { for (var i = 0; i < TOOL_GL.length; i++) if (TOOL_GL[i][0].test(t)) return TOOL_GL[i][1]; return 'file'; }
  var DEV = [['pager', /\bpager\b/i], ['truck', /forklift terminal|truck terminal|vehicle terminal/i], ['scanner', /handheld(?! phone| radio)|barcode|\bscanner\b|rover/i], ['tablet', /tablet|on a cart|maximo|servicemax|opcenter|workshop/i], ['terminal', /terminal|console|control panel|machine control|touch screen|monitor|register|screen/i], ['phone', /phone|navigation app/i]];
  function deviceOf(tools) { for (var i = 0; i < tools.length; i++) for (var j = 0; j < DEV.length; j++) if (DEV[j][1].test(tools[i])) return { kind: DEV[j][0], name: tools[i] }; return null; }
  var PLACE = { warehouse: 'Aisle {a}, bin {b}', dock: 'Door {a}', factory: 'Line {s}, station {b}', garage: 'Bay {s}', lot: 'Row {R}, space {a}', ward: 'Room 2{a}, bed {R}', clinic: 'Treatment bay {s}', lab: 'Bench {s}', store: 'Shop floor, aisle {s}', workshop: 'Bench {s}', branch: 'Counter {s}' };
  /* some jobs have a place of their own, whatever the department */
  var PLACE_BY = [[/cashier/i, 'Register {s}'], [/stockroom/i, 'Stockroom, bay {s}'], [/radiolog/i, 'X-ray room {s}'], [/phlebotom/i, 'Room 2{a}, bed {R}'], [/pharmacy/i, 'Pharmacy, bench {s}'], [/operating room|surgical/i, 'Operating room {s}'], [/triage/i, 'Triage room {s}'],
    [/field service/i, 'At the customer'], [/yard/i, 'Yard, spot {a}'], [/packer|crater/i, 'Packing bench {s}'], [/returns/i, 'Returns bench {s}'], [/sorter/i, 'Sorter, chute {a}'], [/inspect/i, 'Inspection bench {s}']];
  function placeOf(it) { if (ownCo()) return ctx.dept ? ctx.dept.name : ctx.company; var R = OS.rng(OS.hash(it.seed + '|place')), k = ctx.dept ? ctx.dept.kind : '', own = PLACE_BY.filter(function (x) { return x[0].test(ctx.person.title); })[0], tpl = own ? own[1] : PLACE[k]; return tpl ? say(tpl, { a: pad(R.int(2, 28)), b: pad(R.int(1, 9)), s: R.int(1, 6), R: R.pick(['A', 'B', 'C']) }) : ctx.dept ? ctx.dept.name : ctx.company; }
  function deviceHtml(dv) {
    var it = st.rec ? st.rec.item : ctx.queue[0], nx = ctx.queue.filter(function (x) { return x !== it; }).slice(0, 2), page = st.dev || 'now', care = ctx.world.org.id === 'hospital';
    if (!it) return '';
    if (dv.kind === 'pager') return '<div class="dv dv--pager"><div class="dv-s"><b>' + esc(placeOf(it)) + '</b><span>' + esc(brief(it.title, 40)) + '</span></div></div>';
    var now = '<span class="dv-k num">' + esc(it.ref) + '</span><b class="dv-b">' + esc(care ? it.vals.name : placeOf(it)) + '</b><span class="dv-t">' + esc(care ? placeOf(it) : brief(it.title, 44)) + '</span><i class="dv-p"><u></u></i><span class="dv-n num"></span>';
    var next = '<span class="dv-k">Next</span><ol>' + nx.map(function (x) { return '<li><b>' + esc(care ? x.vals.name : placeOf(x)) + '</b><span>' + esc(brief(x.title, 26)) + '</span></li>'; }).join('') + '</ol>';
    return '<div class="dv dv--' + dv.kind + '"><div class="dv-s">' + (page === 'now' ? now : next) + '</div><div class="dv-f">' + [['now', 'Now'], ['next', 'Next']].map(function (x) { return '<button type="button" data-lp="dev" data-k="' + x[0] + '" aria-pressed="' + (page === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  }
  function sheetHead() {
    var r = st.rec, it = r ? r.item : ctx.queue[0], p = ctx.person;
    return '<header class="wk-h"><span class="kicker">Watch me work</span><h2>' + esc(it ? it.title : p.title).replace(/\b[A-Z]{2,5}-\d+/g, '<span class="lp-nb">$&</span>') + '</h2><p><span class="num">' + esc(it ? it.ref : '') + '</span><span>' + esc(it ? placeOf(it) : ctx.dept ? ctx.dept.name : '') + '</span><span class="lp-status"></span></p></header>';
  }
  /* the day in lines, only for a job without a described workflow */
  function dayHtml() { var day = (ctx.person.day || []).filter(Boolean); return '<ol class="wk-day">' + (day.length ? day.slice(0, 5) : ctx.queue.slice(0, 4).map(function (x) { return x.title; })).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>'; }
  function watchHtml() {
    var p = ctx.person, dv = deviceOf(ctx.tools), T = ctx.tools.filter(function (t) { return !dv || t !== dv.name; }).slice(0, dv ? 4 : 5);
    return '<section class="wk" data-trade="' + esc(ctx.dept ? ctx.dept.kind : '') + '" tabindex="-1" aria-label="Work sheet of ' + esc(p.name) + '"><i class="wk-clip" aria-hidden="true"></i><button type="button" class="wk-x" data-lp="close" aria-label="Close the work sheet" title="Close the work sheet (Esc)">' + icon('close', 16) + '</button><div class="wk-top' + (dv ? ' has-dev' : '') + '">' + sheetHead() +
      '<div class="wk-hold">' + (ctx.tools.length ? '<span class="kicker">In my hands</span><ul>' + T.map(function (t) { return '<li title="' + esc(plain(t)) + '">' + gl(toolGl(t), 15) + '<span>' + esc(plain(t)) + '</span></li>'; }).join('') + '</ul>' : '') + '</div>' + (dv ? '<div class="wk-dev" role="group" aria-label="' + esc(dv.name) + '">' + deviceHtml(dv) + '</div>' : '') + '</div>' +
      '<div class="wk-none" hidden></div><div class="lp-how"></div></section>';
  }
  /* papers and things that pass through these hands: small tags, and one line about the one that is moving now */
  function papersHtml() {
    var r = st.rec; if (!r || !r.docs.length) return '';
    var l = r.docs.filter(function (d) { return d.rel !== 'other'; }); if (!l.length) l = r.docs.slice(0, 3);
    return '<div class="wk-docs"><span class="kicker">Passes through my hands</span><ul>' + l.slice(0, 5).map(function (d) { return '<li data-d="' + d.i + '" title="' + esc(d.what) + '">' + gl(d.thing ? 'box' : 'file', 13) + '<b>' + esc(brief(d.doc, 26)) + '</b><em class="lp-doc__st"></em></li>'; }).join('') + '</ul><p class="wk-paper" aria-live="off"></p></div>';
  }
  /* a low sheet has one row for the papers: the one in use and those that fit beside it */
  function fitPapers(again) {
    var ul = dom.sheet ? q('.wk-docs ul', dom.sheet) : null, l = ul ? [].slice.call(ul.children) : [], one = el.classList.contains('lp--tight') && el.getAttribute('data-dock') === 'side', on = -1, from = 0, key;
    l.forEach(function (n, i) { if (n.classList.contains('is-on')) on = i; });
    key = (one ? 'one' : 'all') + on + '|' + l.length; if (!l.length || (!again && ul._fit === key)) return; ul._fit = key;
    function show() { l.forEach(function (n, i) { n.hidden = i < from; }); if (one) { var y = l[from].offsetTop; l.forEach(function (n) { if (!n.hidden && n.offsetTop > y + 4) n._out = true; }); l.forEach(function (n) { if (n._out) { n._out = false; n.hidden = true; } }); } }
    show(); if (on > 0 && l[on].hidden) { from = on; show(); }
  }
  function paperLine(d, state) { return d.doc + (d.rel === 'in' ? ', from ' + d.from : d.rel === 'out' ? ', to ' + d.to : ', from ' + d.from + ' to ' + d.to) + (state ? '. ' + state : ''); }

  /* ================= mounting ================= */
  function mount() {
    var p = ctx.person, hands = ctx.kind === 'hands';
    el = D.createElement('div');
    el.className = 'lp ' + (hands ? 'lp--watch' : 'lp--screen') + (hashOpt('laptopanim') === '0' ? ' lp--still' : '') + (hands ? '' : ' is-v' + ctx.setup.v + (ctx.setup.rug ? ' is-rug' : ''));
    if (!hands) el.style.setProperty('--wh', ctx.setup.hue);
    el.setAttribute('data-kind', ctx.kind);
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', (hands ? 'Work sheet of ' : 'Laptop of ') + p.name + ', ' + p.title);
    el.innerHTML = hands ? watchHtml() : screenHtml();
    D.body.appendChild(el);
    D.body.classList.add('is-laptop');
    D.body.classList.toggle('is-watch', hands);
    dom = { hands: hands, device: q('.lp-device'), screen: q('.lp-screen') || q('.wk'), how: q('.lp-how'), sheet: q('.wk'), strip: q('.lp-tabs'), stage: q('.lp-stage'), apps: q('.lp-apps'), apps2: q('.lp-apps--2'), ai: q('.lp-ai'), gate: q('.lp-gate'), cur: q('.lp-cur'), url: q('.lp-url'), osApp: q('.os-app'), osMenu: q('.os-menu') };
    night();
    if (hands) dom.screen.setAttribute('tabindex', '-1');
    el.addEventListener('click', onClick);
    el.addEventListener('scroll', function (e) { if (dom && (e.target === dom.howScroll || e.target === dom.sheet)) moreBelow(); }, true);
    root.addEventListener('resize', layout);
    D.addEventListener('keydown', onKey, true);
    D.addEventListener('pointerdown', onOutside, true);
    layout();
  }

  /* ---------- windows ---------- */
  /* how large a window is on a desktop, in percent of the free part; its corner comes from its place in the row of programs */
  var GEO = { sor: [89, 90], list: [86, 84], dash: [90, 90], mail: [86, 86], cal: [87, 88], sheet: [91, 89], doc: [66, 97], slides: [84, 90], chat: [66, 80], find: [80, 86], phone: [60, 76], board: [90, 87], code: [90, 91], design: [92, 92], map: [84, 88], scan: [82, 90] }, CORNER = [[0, 0], [1, 0.35], [0.5, 1], [0.12, 0.8], [0.88, 0], [0.3, 0.3], [0.7, 0.9], [0.05, 0.5]];
  var ASIDE = { split: ' sor list dash chat phone board code design ', duo: ' map dash chat list phone ' };
  /* two programs next to each other: which side a program opens on */
  function slotOf(t) { if (t.slot == null) t.slot = ASIDE[ctx.setup.id] && has(ASIDE[ctx.setup.id], t.kind) ? 1 : 0; return t.slot; }
  function slotting() {
    if (ctx.setup.win !== 'slots') return;
    var l = ctx.tabs, n = [0, 0]; l.forEach(function (t) { n[slotOf(t)]++; });
    if (!n[0]) l[0].slot = 0; if (!n[1]) l[l.length - 1].slot = 1;
    [0, 1].forEach(function (s) { st.slot[s] = (l.filter(function (t) { return t.slot === s; })[0] || {}).id; });
  }
  /* the programs on the screen now, the one in front last */
  function showing() {
    if (st.win === 'float') return st.order.filter(tabId).slice(-3);
    if (st.win === 'slots') { var o = st.slot[slotOf(tabId(st.tab)) ? 0 : 1]; return o && o !== st.tab && tabId(o) ? [o, st.tab] : [st.tab]; }
    return [st.tab];
  }
  function place(css, at, size, a, b, pct, k) { var free = '(100% - ' + (a + b) + 'px)'; css[at] = 'calc(' + a + 'px + ' + free + ' * ' + ((100 - pct) * k / 100).toFixed(4) + ')'; css[size] = 'calc(' + free + ' * ' + (pct / 100).toFixed(4) + ')'; }
  function arrange() {
    var again = false, on = st.on = showing(), S = ctx.setup, F = S.id === 'desk' ? [0, 0, 122, 6] : S.v ? [98, 8, 12, 12] : [16, 8, 16, 96];       // pixels kept free around the windows: icons on the right, the dock below or on the left
    ctx.tabs.forEach(function (t) {
      var i = on.indexOf(t.id), top = t.id === st.tab, w, g, c, host;
      if (i < 0) { if (t.win) { t.win.hidden = true; t.win.classList.remove('is-front'); } return; }
      if (!t.win) openWin(t);
      if (!t.fresh) { if (top) build(t); else later(t); }
      w = t.win; if (w.hidden) again = true; w.hidden = false; host = st.win === 'slots' && dom.apps2 && slotOf(t) ? dom.apps2 : dom.apps; if (w.parentNode !== host) host.appendChild(w);
      w.className = 'w w--' + t.kind + (top ? ' is-front' : '') + (st.win === 'slots' ? ' is-s' + slotOf(t) : ''); w.style.zIndex = i + 1;
      setTxt(q('.w-t', w), winTitle(t));
      if (st.win === 'float') { g = GEO[t.kind]; c = CORNER[ctx.tabs.indexOf(t) % 8]; place(w.style, 'left', 'width', F[0], F[2], g[0], c[0]); place(w.style, 'top', 'height', F[1], F[3], g[1], c[1]); }
      else w.style.left = w.style.top = w.style.width = w.style.height = '';
    });
    if (again) refit();
  }
  /* what is shown whole or not at all depends on the size of its window */
  function refit() { ctx.tabs.forEach(function (t) { if (t.dom && t.dom.el && t.win && !t.win.hidden && APPS[t.kind].fit) APPS[t.kind].fit(t); }); }
  function openWin(t) {
    t.win = D.createElement('section'); t.win.setAttribute('data-w', t.id); t.win.style.setProperty('--h', t.h); t.win.style.setProperty('--s', t.s + '%');
    t.win.innerHTML = '<header class="w-bar" aria-hidden="true">' + fav(t) + '<b class="w-t"></b><span class="w-c"><i></i><i></i><i></i></span></header><div class="w-body"><div class="ap"></div></div>';
    t.el = q('.ap', t.win);
  }
  /* what stands behind is drawn a moment later, so that opening the screen stays quick */
  function later(t) { var mine = el; root.setTimeout(function () { if (el !== mine || !st || t.fresh || st.on.indexOf(t.id) < 0) return; build(t); if (APPS[t.kind].paint && st.last) APPS[t.kind].paint(t, st.last); }, 40); }
  /* programs have a night version; the theme decides, a few jobs use it by day as well */
  function night() { if (el) el.classList.toggle('lp--night', !!OS.theme && OS.theme() === 'dark'); }

  /* bring a tab to the front. by: 'visitor' (a click or a key) or 'step' (the lesson goes there) */
  function front(id, by) {
    var t = tabId(id), was = st.tab; if (!t || !dom.apps) return false;
    st.tab = id; st.slot[slotOf(t)] = id; st.order = st.order.filter(function (x) { return x !== id; }); st.order.push(id);
    qa('.lp-tab', dom.strip).forEach(function (b) { var on = b.getAttribute('data-tab') === id; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on) ensureVisible(dom.strip, b, 4); });
    dom.stage.setAttribute('aria-labelledby', 'lp-t-' + id);
    arrange(); address(t);
    if (was !== id && by) OS.bus.emit('laptop:tab', { tab: id, kind: t.kind, name: label(t), by: by });
    return true;
  }
  function address(t) {
    if (dom.url) { var u = urlOf(t); setTxt(q('b', dom.url), u[0]); setTxt(q('span', dom.url), u[1]); }
    if (dom.osApp) { setTxt(dom.osApp, brief(nm(t), 26)); var m = MENUS[t.kind] || 'File Edit View History Window Help'; if (dom.osMenu._m !== m) { dom.osMenu._m = m; dom.osMenu.innerHTML = m.split(' ').map(function (x) { return '<span>' + x + '</span>'; }).join(''); } }
  }
  function build(t) {
    if (!t.win) openWin(t);
    t.el.className = 'ap ap--' + t.kind + (t.sub ? ' is-' + t.sub : '') + (nightly(t) ? ' is-night' : '');
    t.el.style.setProperty('--h', t.h); t.el.style.setProperty('--s', t.s + '%');
    t.el.innerHTML = plainText(APPS[t.kind].html(t));
    t.dom = { el: t.el }; t.fresh = true;
    if (APPS[t.kind].mount) APPS[t.kind].mount(t, t.dom);
  }
  /* draw a program again after a click in it: the clicked thing keeps the focus, the named list keeps its place */
  /* programs that are dark by day as well: wallboards, a patient monitor, and what runs all night on a control desk */
  function nightly(t) {
    if (t.kind === 'dash') { t.lay = t.lay || dashKind(ctx, t.name); if (t.lay === 'wall' || t.lay === 'vital' || (t.lay === 'status' && ctx.setup.v)) return true; }
    return ctx.setup.night && has(' dash map chat list board phone code ', t.kind);
  }
  function redraw(t, focus, keep) {
    var had = t.el && t.el.contains(D.activeElement), box = keep ? q(keep, t.el) : null, top = box ? box.scrollTop : 0, left = box ? box.scrollLeft : 0;
    build(t);
    box = keep ? q(keep, t.el) : null; if (box) { box.scrollTop = top; box.scrollLeft = left; }
    if (had && focus) { var n = q(focus, t.el); if (n) try { n.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  /* what does not fit is left out whole, never cut: the last words of a tab name, the last files on the desktop */
  function fitShell() {
    if (!dom || dom.hands || !dom.strip) return;
    if (ctx.setup.id === 'mac') {                                                                                           // a dock at the side with more programs than fit: smaller icons
      var dock = dom.strip.closest('.lp-strip'), up = dock.offsetParent; dock.classList.remove('is-tight');
      if (el.classList.contains('is-v1') && up && dock.offsetHeight > up.clientHeight - 40) dock.classList.add('is-tight');
    }
    qa('.lp-tab__t', dom.strip).forEach(function (t) { for (var k = 0; k < 3 && / /.test(t.textContent) && t.scrollHeight - t.clientHeight > 2; k++) setTxt(t, t.textContent.replace(/[\s,]+(?:(?:and|of|for|the|in|to|by|with)\s+)?\S+$/, '')); });
    var marks = q('.lp-marks'); if (marks) [].forEach.call(marks.children, function (x) { x.hidden = false; x.hidden = x.offsetLeft + x.offsetWidth > marks.offsetLeft + marks.clientWidth - 8; });   // a bookmark is shown whole or not at all
    var box = q('.wp'), f = box ? qa('.wp-i > span', box) : [], H = box ? box.clientHeight - 4 : 0;
    f.forEach(function (x) { x.hidden = false; });
    f.filter(function (x) { return x.parentNode.offsetTop + x.offsetTop + x.offsetHeight > H; }).forEach(function (x) { x.hidden = true; });
  }
  function retitle() { var names = shortNames(); ctx.tabs.forEach(function (t, i) { var b = D.getElementById('lp-t-' + t.id), l = label(t); if (b) { setTxt(q('.lp-tab__t', b), names[i]); b.title = l; b.setAttribute('aria-label', l); } if (t.win) setTxt(q('.w-t', t.win), winTitle(t)); }); if (tabId(st.tab)) address(tabId(st.tab)); fitShell(); }
  function badges() {
    if (!dom.strip) return;
    ctx.tabs.forEach(function (t) {
      var n = t.kind === 'mail' ? ctx.mails().unread : t.kind === 'chat' ? ctx.chats().reduce(function (a, c) { return a + (c.unread || 0); }, 0) : 0, b = D.getElementById('lp-t-' + t.id), x = b ? q('.lp-tab__n', b) : null;
      if (x) { setTxt(x, n ? String(n) : ''); setHid(x, !n); }
    });
  }

  /* (re)build everything that hangs on the current work item and workflow */
  function renderWork() {
    var r = st.rec;
    st.logKey = '';
    if (dom.hands) {
      q('.wk-h').outerHTML = sheetHead();
      dom.how.innerHTML = howHtml() + papersHtml();
      dom.status = q('.wk-h .lp-status'); dom.dev = q('.wk-dev'); dom.paper = q('.wk-paper'); drawDevice();
      var none = q('.wk-none'); none.hidden = !!r; none.innerHTML = r ? '' : dayHtml();
      dom.pdocs = {}; qa('.wk-docs li').forEach(function (li) { dom.pdocs[li.getAttribute('data-d')] = { li: li, st: q('.lp-doc__st', li) }; });
    } else {
      ctx.tabs = ctx.base.slice();
      if (r) { r.extras = []; r.plan = planOf(ctx, r); ctx.tabs = ctx.base.concat(r.extras); }
      ctx.tabs.forEach(function (t) { t.fresh = false; t.v = t.v || {}; if (t.kind === 'doc') { t.v.d = null; t.v.auto = null; } if (t.kind === 'find' || t.kind === 'phone') t.v.sel = null; });
      qa('.w', dom.device).forEach(function (n) { if (!ctx.tabs.some(function (t) { return t.win === n; })) n.parentNode.removeChild(n); });
      if (!tabId(st.tab)) st.tab = ctx.tabs[0].id;
      dom.strip.innerHTML = stripHtml(); badges(); fitShell();
      front(st.tab);
      dom.how.innerHTML = howHtml();
      dom.ai.innerHTML = r ? aiHtml() : ''; dom.aiL = qa('.lp-ai__l li, .lp-ai dl > div, .lp-ai__d'); dom.aiS = q('.lp-ai__st'); dom.aiW = q('.lp-ai__w');
    }
    el.classList.toggle('lp--notes', !r);
    dom.steps = null;
    if (!r) { if (dom.gate) dom.gate.hidden = true; if (dom.ai) dom.ai.hidden = true; paint(); return; }
    dom.menu = q('.lp-menu', dom.how); dom.pick = q('button.lp-pick', dom.how); dom.play = q('.lp-play', dom.how); dom.lede = q('.lp-lede', dom.how); dom.nowK = q('.lp-now__k', dom.how); dom.nowT = q('.lp-now__t', dom.how);
    dom.stepsBox = q('.lp-steps', dom.how); dom.howScroll = q('.lp-how__scroll', dom.how); dom.back = q('.lp-back', dom.how);
    dom.fillHand = q('.lp-t__fill--hand', dom.how); dom.fillAi = q('.lp-t__fill--ai', dom.how); dom.trackAi = q('.lp-t__track--ai', dom.how); dom.run = q('.lp-run', dom.how);
    dom.valHand = q('.lp-t__val--hand', dom.how); dom.valAi = q('.lp-t__val--ai', dom.how); dom.clock = q('.lp-clock', dom.how);
    setOpen(st.open);
    renderMode();
  }
  function drawDevice() { var dv = deviceOf(ctx.tools); if (dom.dev && dv) { dom.dev.innerHTML = deviceHtml(dv); dom.dvP = q('.dv-p > u', dom.dev); dom.dvN = q('.dv-n', dom.dev); } }
  /* the steps list belongs to the mode */
  function renderMode() {
    var r = st.rec;
    if (!r) return;
    el.setAttribute('data-mode', st.mode);
    qa('[data-lp="mode"]', dom.how).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === st.mode ? 'true' : 'false'); });
    dom.lede.innerHTML = st.mode === 'ai' ? (r.summary ? icon('sparkle', 13) + '<span>' + esc(r.summary) + '</span>' : '') : (r.pain ? icon('clock', 13) + '<span>' + esc(r.pain) + '</span>' : '');
    dom.stepsBox.innerHTML = stepsHtml();
    dom.steps = qa('.lp-step', dom.stepsBox).map(function (li) { return { li: li, by: q('.lp-step__by', li) }; });
    dom.howScroll.scrollTop = 0;
    st.lastStep = -2;
    paint();
  }
  function setOpen(on) { st.open = !!on; el.setAttribute('data-open', on ? '1' : '0'); var b = q('.lp-more__b'); if (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Show only the current step' : 'Show all steps'); b.innerHTML = icon(on ? 'chevDown' : 'chevUp', 18); } }
  /* the list of steps fades out at its lower edge as long as there is more below */
  /* what scrolls: the list of steps, or on a very low work sheet the sheet itself */
  function stepsRoll() { return dom.hands && el.classList.contains('lp--short') && el.getAttribute('data-dock') === 'side' ? dom.sheet : dom.howScroll; }
  function moreBelow() { var b = dom && dom.howScroll ? stepsRoll() : null; if (!b) return; if (b !== dom.howScroll) setCls(dom.howScroll, 'is-more', false); setCls(b, 'is-more', b.scrollTop + b.clientHeight < b.scrollHeight - 6); }
  /* ================= painting: everything that depends on the step and how far into it we are ================= */
  /* the visitor looks around: for a while the lesson does not pull another tab to the front */
  function explore() { st.roam = Date.now(); if (st.run !== 'stopped') { halt(); } }
  function roaming() { return !!st.roam && Date.now() - st.roam < 15000; }

  /* the state of the record at this moment, the same for whichever program shows it */
  function factsOf(r, list, i, t, ai, done, active, human, hit, ok) {
    var f = { rows: [], active: -1, nDone: 0, docs: {} }, cur = active ? list[i] : null, gate = active && ai && human && !ok, review = human && cur.review;
    r.rows.forEach(function (row, k) {
      var s = 'todo';
      if (done) s = 'done';
      else if (!ai) { if (k < i) s = 'done'; else if (k === i && active) s = t >= 0.88 ? 'done' : 'active'; }
      else if (i >= 0) { if (row.aiStep < i || (row.aiStep === i && (list[i].by === 'ai' ? hit : ok))) s = 'done'; else if (row.aiStep === i) s = 'active'; }
      f.rows.push(s); if (s === 'done') f.nDone++; if (s === 'active') f.active = k;
    });
    f.gate = gate; f.review = review;
    f.status = done ? (ai ? 'Done with AI' : 'Done by hand') : !active ? 'In progress' : ai ? (human ? (ok ? (review ? 'Approved' : 'Done') : review ? 'Needs review' : 'With a person') : 'AI is working') : 'In progress';
    f.sk = done ? 'ok' : gate ? 'gate' : active && ai && !human ? 'ai' : '';
    r.docs.forEach(function (d) {
      var on = false, all = true, n = 0, kind = '', txt, c = '';
      r.rows.forEach(function (row, x) { if (row.doc !== d.i) return; n++; kind = kind || row.kind; if (f.rows[x] === 'active') on = true; if (f.rows[x] !== 'done') all = false; });
      all = all && n > 0;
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
      f.docs[d.i] = [txt, c, on];
    });
    var nd = done ? list.length : active ? i + (ai && (cur.by === 'ai' ? hit && t >= 0.9 : ok) ? 1 : 0) : 0;
    f.logKey = st.mode + nd;
    f.log = function () {
      var rows = r.log0.slice();
      for (var k = 0; k < nd && k < list.length; k++) rows.push({ at: 'Now', who: !ai ? 'You' : list[k].by === 'ai' ? 'AI' : 'A person', text: list[k].text, by: !ai ? 'hand' : list[k].by });
      return rows.reverse().slice(0, 9);
    };
    return f;
  }
  function paintFront(s) {
    var t = tabId(st.tab), node = null; st.last = s;
    st.on.forEach(function (id) { var x = tabId(id); if (x && x !== t && x.fresh && APPS[x.kind].paint) { s.here = s.at === id; APPS[x.kind].paint(x, s); } });
    s.here = !!s.at && s.at === st.tab;
    if (t && t.fresh && APPS[t.kind].paint) node = APPS[t.kind].paint(t, s);
    if (node && t.dom.lowAt !== s.i && t.el.offsetHeight > t.el.parentNode.clientHeight + 2) { t.dom.lowAt = s.i; ensureVisible(t.el.parentNode, node, 14); }                 // a phone on its side
    return node;
  }
  function moveCur(node, on, click) {
    setCls(dom.cur, 'is-on', !!(on && node)); setCls(dom.cur, 'is-click', !!click);
    if (!on || !node) return;
    var b = dom.device.getBoundingClientRect(), n = node.getBoundingClientRect(); if (!n.width || !b.width) return;
    var x = OS.clamp(n.left - b.left + Math.min(n.width * 0.72, n.width - 6, 260), 4, b.width - 22), y = OS.clamp(n.top - b.top + Math.min(n.height * 0.6, 30), 4, b.height - 22), k = Math.round(x) + ',' + Math.round(y);
    if (dom.cur._k !== k) { dom.cur._k = k; dom.cur.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; }
  }
  function paint() {
    if (!el || !st) return;
    var r = st.rec;
    if (!r || !dom.steps) { if (!dom.hands) paintFront({ here: false, at: '', act: '', i: -1, u: 0, t: 0, f: { rows: [], docs: {} } }); return; }
    var list = steps(), n = list.length, ai = st.mode === 'ai', done = !!st.done, i = done ? n : st.step;
    var active = !done && i >= 0 && i < n, t = active ? st.t : 0;
    if (reduced() && active) t = t >= 1 ? 1 : MID;
    var cur = active ? list[i] : null, human = !!cur && cur.by === 'human';
    var u = OS.clamp((t - 0.12) / 0.74, 0, 1);            // by hand: how far the work of this step has got
    var hit = t >= 0.45, ok = t >= 0.84;                   // with AI: the moment the fields land, the moment the person approves
    var f = factsOf(r, list, i, t, ai, done, active, human, hit, ok), gate = f.gate, review = f.review;
    var W = r.weights[st.mode], frac = done ? 1 : active ? W[i].cum + W[i].w * OS.clamp(st.t, 0, 1) : -1, tm = r.time.manual, ta = r.time.ai, share = r.time.share, running = frac >= 0 && !done, total = ai ? ta : tm;
    var runTxt = running ? fmtElapsed(total.value * frac, total.unit) + ' of ' + OS.fmtTime(total) : '';
    f.clock = running ? runTxt : OS.fmtTime(total) + (ai ? ' with AI' : ' by hand');

    /* the program in front */
    var plan = r.plan && active ? r.plan[st.mode][i] : null, roam = roaming();
    if (!dom.hands) {
      if (plan && plan.tab !== st.tab && !roam) front(plan.tab, 'step');
      var here = !!plan && plan.tab === st.tab, s = { here: here, at: plan ? plan.tab : '', act: plan ? plan.act : '', row: active && !ai ? r.rows[i] : null, i: active ? i : done ? n : -1, u: ai ? (hit ? 1 : 0) : u, t: t, ai: ai, by: cur ? cur.by : '', hit: hit || human, ok: ok, done: done, explore: roam, f: f };
      var node = paintFront(s);
      setCls(dom.gate, 'is-ok', active && ai && human && ok);
      if (active && ai && human) {
        setHid(dom.gate, false);
        setTxt(q('.lp-gate__t', dom.gate), review ? (ok ? 'Approved' : 'Review and approve') : ok ? 'Done by a person' : 'Stays with a person');
        setTxt(q('.lp-gate__s', dom.gate), cur.text); setTxt(q('.lp-gate__btn span', dom.gate), review ? 'Approve' : 'Done');
      } else setHid(dom.gate, true);
      moveCur(ai ? (human ? q('.lp-gate__btn', dom.gate) : null) : node, active && (!ai || human) && (here || (ai && human)), ai ? ok : t >= 0.88);
      qa('.lp-tab', dom.strip).forEach(function (b) { setCls(b, 'is-now', !!plan && b.getAttribute('data-tab') === plan.tab && plan.tab !== st.tab); setCls(b, 'is-ai', ai); });
      if (dom.back) { var away = !!plan && !here; setHid(dom.back, !away); if (away) setTxt(dom.back, 'This step happens in ' + label(tabId(plan.tab)) + '. Show it'); }
      setHid(dom.ai, !(ai && (active || done)));
      if (ai && (active || done)) {
        var got = done ? 99 : i - Math.max(0, r.firstAi) + (cur.by === 'ai' && !hit ? 0 : 1);
        dom.aiL.forEach(function (x, k) { setCls(x, 'is-in', got > Math.min(k, 2) && (x.className.indexOf('lp-ai__d') < 0 || done || i > r.lastAi || (i === r.lastAi && hit))); });
        setTxt(dom.aiS, done ? 'Finished' : human ? 'Waiting' : 'Working'); setCls(dom.ai, 'is-busy', active && !human);
        setTxt(dom.aiW, done ? 'Kept in the history of ' + r.ref + '.' : human ? 'Nothing leaves before a person says yes.' : 'Works through ' + r.ref + ' in the background.');
      }
    } else {
      setTxt(dom.status, f.status); setAttr(dom.status, 'data-s', f.sk);
      var line = '';
      Object.keys(dom.pdocs).forEach(function (k) { setTxt(dom.pdocs[k].st, f.docs[k][0]); setAttr(dom.pdocs[k].st, 'data-s', f.docs[k][1]); setCls(dom.pdocs[k].li, 'is-on', f.docs[k][2]); if (f.docs[k][2] || !line) line = paperLine(r.docs[k], f.docs[k][0]); });
      if (dom.paper) setTxt(dom.paper, line);
      fitPapers();
      if (dom.dvP) { var pw = Math.round((done ? 1 : active ? (i + (ai ? (hit ? 1 : 0) : u)) / n : 0) * 100) + '%'; if (dom.dvP._w !== pw) { dom.dvP._w = pw; dom.dvP.style.width = pw; } setTxt(dom.dvN, done ? 'Done' : active ? 'Step ' + (i + 1) + ' of ' + n : n + ' steps'); }
    }

    /* steps list */
    dom.steps.forEach(function (x, k) {
      var isDone = done || k < i || (k === i && ai && (list[k].by === 'ai' ? hit && t >= 0.9 : ok)), isOn = active && k === i && !isDone;
      setCls(x.li, 'is-done', isDone); setCls(x.li, 'is-active', isOn); setCls(x.li, 'is-wait', isOn && human);
      if (isOn) x.li.firstChild.setAttribute('aria-current', 'step'); else x.li.firstChild.removeAttribute('aria-current');
      if (x.by) setTxt(x.by, list[k].by === 'ai' ? (isDone ? 'Done by AI' : isOn ? 'AI is working' : 'AI') : (isDone ? 'Done by a person' : isOn ? (list[k].review ? 'Review and approve' : 'Waiting for a person') : 'A person'));
    });
    if (st.lastStep !== i) { st.lastStep = i; if (active) ensureVisible(stepsRoll(), dom.steps[i].li, 8, dom.hands ? 14 : 0); else if (done) stepsRoll().scrollTop = 0; moreBelow(); }

    /* the clock: two bars on one scale */
    var hw = Math.round((!ai && frac >= 0 ? frac : 1) * 1000) / 10 + '%', aw = Math.round((ai && frac >= 0 ? frac : 1) * share * 1000) / 10 + '%';
    if (dom.fillHand._w !== hw) { dom.fillHand._w = hw; dom.fillHand.style.width = hw; }
    if (dom.fillAi._w !== aw) { dom.fillAi._w = aw; dom.fillAi.style.width = aw; }
    if (!dom.trackAi._s) { dom.trackAi._s = 1; dom.trackAi.style.setProperty('--lp-share', Math.round(share * 1000) / 10 + '%'); }
    setTxt(dom.valHand, OS.fmtTime(tm)); setTxt(dom.valAi, OS.fmtTime(ta)); setTxt(dom.run, runTxt);
    setCls(dom.clock, 'is-hand', !ai && running); setCls(dom.clock, 'is-ai', ai && running); setCls(dom.clock, 'is-final', done && ai);

    /* the caption that stands in for the list where there is no room for it */
    setTxt(dom.nowK, (ai ? 'With AI' : 'By hand') + (active ? ', step ' + (i + 1) + ' of ' + n : done ? ', done in ' + OS.fmtTime(total) : ', ' + n + ' steps') + (running ? ' · ' + runTxt : ''));
    setTxt(dom.nowT, active ? cur.text : done ? (ai ? 'Saves ' + Math.abs(r.pct) + '% of the hands-on time. Estimate.' : (r.pain || '')) : (ai ? r.summary : r.pain) || '');

    var playing = st.run === 'play';
    if (dom.play._p !== playing) { dom.play._p = playing; dom.play.innerHTML = playing ? gl('pause', 14) + '<span>Pause</span>' : icon('play', 13) + '<span>Play</span>'; dom.play.setAttribute('aria-label', playing ? 'Pause the steps' : 'Play the steps'); }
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
      if (roaming()) return;
      st.wait -= dt;
      if (st.wait <= 0) { st.loop = true; st.run = 'play'; goStep(0, 0); paint(); }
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
    function worth(it) { return ctx.kind === 'hands' && it.src === 'doc' ? 0.5 : it.score; }                                              // with their hands: a piece of work before a paper
    ctx.queue.forEach(function (it, i) { if (it.wfId === wfId && (best < 0 || worth(it) > worth(ctx.queue[best]))) best = i; });
    if (best < 0 && ctx.queue.length) {                                                  // no work item of that kind in the queue: the last one becomes it
      best = ctx.queue.length - 1;
      var it = ctx.queue[best];
      it.wfId = wfId; it.ref = refFor(ctx, it, findEntry(wfId));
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
    st.rec = buildRecord(ctx, ctx.queue[st.item] || spare(ctx, e.wf.id, 'only'), e);
    st.step = -1; st.t = 0; st.done = false;
    renderWork();
    if (!quiet) emitStep();
    return true;
  }
  function setModeInner(mode) {
    mode = mode === 'ai' ? 'ai' : 'manual';
    if (!st.rec) { st.mode = mode; return; }
    var changed = st.mode !== mode;
    st.mode = mode; st.step = -1; st.t = 0; st.done = false;
    renderMode();
    if (changed) emitStep();
  }
  /* a line of any list opens its record in the system of record */
  function pickItem(k, bring) {
    var it = ctx.queue[k], home = tabBy(ctx, 'sor'); if (!it) return;
    halt();
    if (k !== st.item) { if (st.rec) showWf(it.wfId, k); else { st.item = k; ctx.tabs.forEach(function (t) { t.fresh = false; }); front(st.tab); paint(); } }
    if (bring && home) { front(home.id, 'visitor'); paint(); }
    arm(REARM);
  }
  /* an attachment or a paper opens as a page; the program for it opens with it when it was not on the screen yet */
  function openPaper(wfId, d) {
    if (dom.hands || !st.rec) return;
    if (st.rec.wf.id !== wfId) showWf(wfId);
    var t = tabBy(ctx, 'doc');
    if (!t) { t = { id: 'doc', kind: 'doc', name: ctx.house.doc, own: false, sub: '', nth: 0, h: 214, s: 58, v: {}, fresh: false }; st.rec.extras.push(t); ctx.tabs.push(t); dom.strip.innerHTML = stripHtml(); badges(); fitShell(); }
    t.v.d = d; t.fresh = false;
    front(t.id, 'visitor'); retitle(); paint();
  }

  /* ================= layout ================= */
  /* where the person stands on the screen, so that the work sheet can keep clear of them */
  function personBox() {
    try {
      if (!(OS.Sim && OS.Sim.pos && OS.Render && OS.Render.project)) return null;
      var p = OS.Sim.pos(ctx.person.id), a = {}, b = {}; if (!p) return null;
      OS.Render.project(p.x, p.y + 1.85, p.z, a); OS.Render.project(p.x, p.y, p.z, b); if (!a.vis) return null;
      var h = Math.max(60, Math.abs(b.y - a.y)); return { l: a.x - h * 0.22, r: a.x + h * 0.22, x: a.x, t: a.y };
    } catch (e) { return null; }
  }
  /* the camera may still be on its way when the sheet opens, and people move: look now and then whether it stands on the person */
  function keepClear() {
    var mine = el;
    root.setTimeout(function () {
      if (el !== mine || !dom || !dom.hands) return;
      var px = D.hidden || el.getAttribute('data-dock') !== 'side' ? null : personBox(), o = dom.px;
      if (px && (!o || Math.abs(px.l - o.l) + Math.abs(px.r - o.r) > 24)) layout();
      keepClear();
    }, 600);
  }
  function layout() {
    if (!el) return;
    var vw = root.innerWidth, vh = root.innerHeight, phone = vw < 560, b = bounds, m = phone ? 6 : 12;
    var top = b.top != null ? b.top : phone ? 6 : 10, left = b.left != null ? b.left : m, right = b.right != null ? b.right : m;
    var bottom = b.bottom != null ? b.bottom : Math.round(vh * (phone ? 0.42 : 0.36)), aw = Math.max(240, vw - left - right), ah = Math.max(220, vh - top - bottom), s;
    if (dom.hands) {
      var bar = aw < 620, wd = Math.min(aw > 900 ? 348 : 306, aw - 8), px = bar ? null : personBox(), x = left, who;
      dom.px = px;
      if (px) {
        var on = function (at) { return Math.max(0, Math.min(at + wd + 8, px.r) - Math.max(at - 8, px.l)); }, le = on(left), ri = on(vw - right - wd), now = dom.dockR ? ri : le, alt = dom.dockR ? le : ri;      // how much of the person each side would cover
        if (now > 0 && (!alt || alt + 24 < now)) dom.dockR = !dom.dockR;
        if (dom.dockR) x = vw - right - wd; else if (le > 0 && px.l - left - 8 >= 270) wd = Math.round(px.l - left - 8);
      }
      s = dom.sheet.style; who = bar ? 'bar' : 'side';
      if (bar) { x = left; wd = aw; }
      s.left = Math.round(x) + 'px'; s.width = Math.round(wd) + 'px';
      if (bar) { s.top = 'auto'; s.bottom = Math.round(bottom) + 'px'; s.maxHeight = Math.round(st && st.open ? ah * 0.82 : Math.min(ah * 0.5, 250)) + 'px'; }
      else { s.top = Math.round(top) + 'px'; s.bottom = 'auto'; s.maxHeight = Math.round(Math.min(ah, 860)) + 'px'; }
      el.setAttribute('data-dock', who); el.setAttribute('data-size', bar ? 'narrow' : 'mid');
      el.classList.toggle('lp--short', ah < 470); el.classList.toggle('lp--tight', ah < 760);
      ins = { top: 0, right: !bar && x > vw / 2 ? Math.round(vw - x + 8) : 0, bottom: bar ? Math.round(bottom + (dom.sheet.offsetHeight || 0) + 8) : 0, left: !bar && x <= vw / 2 ? Math.round(x + wd + 8) : 0 };
      if (st && st.rec && dom.steps) { paint(); fitPapers(true); }
      return;
    }
    /* a computer keeps its proportions: with room below, the lesson lies under it; on a wide and low screen it stands beside it.
       Where there is no room for the machine itself (a phone) one plain window is left of it, the same for every setup. */
    var S = ctx.setup, low = ah < 430, plain = aw < 560 || low, dock = aw < 560 ? 'bar' : low || (aw / ah > 1.72 && aw >= 880) ? 'side' : 'below', gap = 10, hw, hh, dw, dh, x0, hx, z, win, ar = plain ? 9 : S.ar;
    if (dock === 'side') { hw = plain ? Math.round(OS.clamp(aw * 0.31, 216, 262)) : aw >= 1180 ? 326 : 296; dh = hh = ah; dw = Math.min(aw - hw - gap, dh * ar, S.w * 1.15); x0 = left + (aw - dw - hw - gap) / 2; hx = x0 + dw + gap; }
    else if (dock === 'below') { hh = Math.round(OS.clamp(ah * 0.27, 160, 226)); dh = ah - hh - gap; dw = Math.min(aw, S.w, dh * ar); dh = Math.min(dh, Math.round(dw * 0.74)); hh = Math.min(ah - dh - gap, 250); hw = Math.min(aw, MAX_W); x0 = left + (aw - dw) / 2; hx = left + (aw - hw) / 2; }
    else { hh = st && st.open ? Math.round(ah * 0.74) : 104; dw = hw = aw; dh = ah - (104 + 6); x0 = hx = left; }
    win = plain ? 'phone' : S.win === 'slots' && dw < 960 || S.win === 'float' && dw < 700 ? 'max' : S.win; z = plain ? 1 : OS.clamp(dw / S.vw, win === 'slots' ? 0.88 : 0.96, 1.15);      // text never gets too small to read: a small machine shows less instead
    s = dom.device.style; s.left = Math.round(x0) + 'px'; s.top = Math.round(top) + 'px'; s.width = Math.round(dw) + 'px'; s.height = Math.round(dh) + 'px'; s.setProperty('--z', z.toFixed(4));
    s = dom.how.style; s.width = Math.round(hw) + 'px'; s.height = Math.round(hh) + 'px'; s.left = Math.round(hx) + 'px'; s.top = Math.round(dock === 'side' ? top : dock === 'below' ? top + dh + gap : top + ah - hh) + 'px';
    el.style.setProperty('--lp-bottom', Math.round(top + ah) + 'px');
    el.setAttribute('data-dock', dock); el.setAttribute('data-size', plain ? 'narrow' : dw < 860 ? 'mid' : 'wide'); el.setAttribute('data-setup', plain ? 'phone' : S.id); el.setAttribute('data-win', win); el.setAttribute('data-room', hw < 900 ? 'mid' : 'wide');
    el.classList.toggle('lp--short', dh < 430);
    if (!st) return;
    var wide = Math.round(dw / z), other = Math.abs(wide - (st.vw || 0)) > 8; st.vw = wide;
    if (st.win !== win) { st.win = win; if (st.on.length) { retitle(); arrange(); } } else if (other && st.on.length) retitle();
    fitShell();
    st.lastStep = -2;
    refit();
    if (st.rec && dom.steps) paint();
  }
  var ins = { top: 0, right: 0, bottom: 0, left: 0 };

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
    halt(); st.roam = 0; setModeInner(mode);
    if (st.rec) { st.run = 'play'; goStep(0, 0); paint(); wake(); }
  }
  function toTab(id, focus) {
    explore(); front(id, 'visitor'); paint();
    if (focus) { var b = D.getElementById('lp-t-' + id); if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-lp]') : null, cell = e.target.closest ? e.target.closest('.xl td[data-c]') : null, w = !dom.hands && e.target.closest ? e.target.closest('.w') : null;
    if (w && w.getAttribute('data-w') !== st.tab) { explore(); front(w.getAttribute('data-w'), 'visitor'); if (!t && !cell) paint(); }
    if (cell && !dom.hands) { explore(); APPS.sheet.cell(tabId(st.tab), cell); return; }
    if (!t || !el.contains(t)) return;
    var a = t.getAttribute('data-lp');
    if (a === 'close') L.close();
    else if (a === 'tab') toTab(t.getAttribute('data-tab'));
    else if (a === 'app') { explore(); var f = tabId(st.tab); if (f && APPS[f.kind].click) { APPS[f.kind].click(f, t.getAttribute('data-act'), t.getAttribute('data-k'), t); if (el) paint(); } }
    else if (a === 'mode') uiMode(t.getAttribute('data-mode'));
    else if (a === 'play') { st.roam = 0; if (st.run === 'play') { halt(); paint(); } else { st.loop = false; st.run = 'play'; if (st.done || st.step < 0) goStep(0, 0); paint(); wake(); } }
    else if (a === 'step') { halt(); st.roam = 0; goStep(+t.getAttribute('data-i'), MID); paint(); }
    else if (a === 'follow') { st.roam = 0; paint(); }
    else if (a === 'pick') { if (st.menu) closeMenu(); else openMenu(); }
    else if (a === 'wf') { var had = dom.pick; halt(); st.roam = 0; showWf(t.getAttribute('data-wf')); arm(1200); if (had && dom.pick) try { dom.pick.focus(); } catch (err) { /* ignore */ } }
    else if (a === 'item') { explore(); var k = +t.getAttribute('data-k'); if (k !== st.item) { pickItem(k); var b = q('.lp-qi[data-k="' + k + '"]'); if (b) try { b.focus({ preventScroll: true }); } catch (err2) { /* ignore */ } } }
    else if (a === 'doc') { explore(); if (st.rec) openPaper(st.rec.wf.id, +t.getAttribute('data-d')); }
    else if (a === 'open') { setOpen(!st.open); layout(); }
    else if (a === 'dev') { st.dev = t.getAttribute('data-k'); drawDevice(); paint(); var x = q('.dv-f [data-k="' + st.dev + '"]'); if (x) try { x.focus({ preventScroll: true }); } catch (err3) { /* ignore */ } }
    else if (a === 'approve') { if (st.step >= 0 && st.t < 0.84) { st.t = 0.84; paint(); } }
  }
  function stepBy(d) {
    var n = steps().length;
    if (!n) return;
    halt(); st.roam = 0;
    var i = st.done ? n - 1 : st.step + d;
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
    if (dom.strip && dom.strip.contains(D.activeElement)) {            // on the tab strip the arrows move between tabs
      var ids = ctx.tabs.map(function (t) { return t.id; }), c = ids.indexOf(st.tab), go = k === 'ArrowRight' ? c + 1 : k === 'ArrowLeft' ? c - 1 : k === 'Home' ? 0 : k === 'End' ? ids.length - 1 : null;
      if (go != null) { toTab(ids[(go + ids.length) % ids.length], true); e.preventDefault(); e.stopPropagation(); return; }
    }
    var f = !dom.hands && tabId(st.tab);
    if (f && f.dom && APPS[f.kind].key && APPS[f.kind].key(f, k)) { explore(); e.preventDefault(); e.stopPropagation(); return; }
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
      if (opts.tab) L.tab(opts.tab);
      return true;
    }
    if (el) L.close();
    ctx = buildCtx(p);
    ctx.base = ctx.tabs.slice();
    st = { mode: (opts.mode || hashOpt('laptopmode')) === 'ai' ? 'ai' : 'manual', step: -1, t: 0, done: false, run: 'stopped', loop: false, wait: 0, rec: null, item: -1, tab: ctx.first || ctx.tabs[0].id, order: ctx.tabs.slice(0, 3).map(function (t) { return t.id; }).reverse(), slot: [null, null], win: ctx.setup.win, on: [], last: null, autoOk: opts.auto !== false, menu: false, roam: 0, open: false, dev: 'now' };
    if (ctx.kind === 'screen') slotting();
    prevFocus = D.activeElement;
    mount();
    var want = opts.wfId || hashOpt('laptopwf'), t0 = opts.tab || hashOpt('laptoptab');
    if (!want || !showWf(want, null, true)) showWf(null, null, true);
    if (t0 && !dom.hands && tabId(t0)) front(t0);
    layout();
    OS.bus.emit('laptop:opened', { id: p.id });
    if (D.fonts && D.fonts.ready && D.fonts.ready.then) D.fonts.ready.then(function () { if (!el || !st) return; st.lastStep = -2; if (st.rec) paint(); });
    if (dom.hands) keepClear();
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
    el = null; dom = {}; ctx = null; st = null; ins = { top: 0, right: 0, bottom: 0, left: 0 };
    D.body.classList.remove('is-laptop');
    D.body.classList.remove('is-watch');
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
    halt();
    i = Math.round(+i);
    if (!(i >= 0)) { var had = st.step >= 0 || st.done; st.step = -1; st.t = 0; st.done = false; if (had) emitStep(); }
    else if (i >= n) { var was = st.done; st.done = true; st.step = -1; st.t = 0; if (!was) emitStep(); }
    else goStep(i, MID);
    paint();
    arm(REARM);
  };
  L.play = function () {
    if (!el || !st.rec) return;
    st.loop = false; st.run = 'play'; st.roam = 0;
    if (st.done || st.step < 0) goStep(0, 0);
    paint(); wake();
  };
  L.pause = function () { if (!el) return; halt(); if (st.rec) paint(); };
  /* the tab in front; with an id, brings that tab to the front first. Null for a hands-on job, which has no screen */
  L.tab = function (id) {
    if (!el || dom.hands) return null;
    if (id != null && tabId(id)) toTab(id);
    return st.tab;
  };
  L.tabs = function () { return el && !dom.hands ? ctx.tabs.map(function (t) { return { id: t.id, kind: t.kind, name: label(t), front: t.id === st.tab }; }) : []; };
  L.insets = function () { return { top: ins.top, right: ins.right, bottom: ins.bottom, left: ins.left }; };
  L.setBounds = function (b) {
    b = b || {};
    ['top', 'bottom', 'left', 'right'].forEach(function (k) { if (k in b) bounds[k] = b[k] == null || !isFinite(b[k]) ? null : Math.max(0, +b[k]); });
    layout();
  };
  L.state = function () {
    if (!el) return null;
    return { id: ctx.person.id, kind: ctx.kind, tab: dom.hands ? null : st.tab, wfId: st.rec ? st.rec.wf.id : null, mode: st.mode, step: st.done ? -1 : st.step, count: steps().length, playing: st.run === 'play', done: !!st.done, auto: st.run === 'idle' || st.loop };
  };
  /* test hook: run the clock by hand, in small slices, as the animation loop would */
  L.advance = function (ms) { for (var left = +ms || 0; left > 0 && st; left -= 40) tick(Math.min(40, left)); if (st && st.rec) paint(); };
  L._model = function (personId) { var p = OS.world.people[personId]; if (!p) return null; var c = buildCtx(p); c.base = c.tabs.slice(); c.records = c.wfs.map(function (e) { var k = -1; c.queue.forEach(function (it, i) { if (k < 0 && it.wfId === e.wf.id) k = i; }); var r = buildRecord(c, c.queue[k < 0 ? 0 : k], e); r.extras = []; c.tabs = c.base.slice(); r.plan = planOf(c, r); return r; }); return c; };
  /* test hook for node: every program on this person's screen, drawn as text, for each of their workflows */
  L._screens = function (personId, wfId) {
    var c0 = ctx, s0 = st, c = L._model(personId), out = [];
    if (!c || c.kind !== 'screen') return out;
    try {
      ctx = c;
      (c.records.length ? c.records : [null]).forEach(function (r) {
        if (wfId && (!r || r.wf.id !== wfId)) return;
        ctx.tabs = c.base.concat(r ? r.extras : []);
        st = { mode: 'manual', step: -1, t: 0, rec: r, item: r ? Math.max(0, c.queue.indexOf(r.item)) : c.queue.length ? 0 : -1, tab: c.first, order: [], slot: [null, null], win: c.setup.win, on: [] };
        ctx.tabs.forEach(function (t) { t.v = {}; });
        out.push({ wf: r ? r.wf.id : null, rec: r, tabs: ctx.tabs.map(function (t) { return { id: t.id, kind: t.kind, sub: t.sub, name: label(t), html: plainText(APPS[t.kind].html(t)) }; }) });
      });
    } finally { ctx = c0; st = s0; }
    return out;
  };
  L._words = { imperative: imperative, parseStep: parseStep, baseOfIng: baseOfIng, toolKind: toolKind };
  /* the real thing is here: whoever asks no longer waits */
  L.ready = function (cb) { if (cb) cb(L); };

  if (OS.bus) {
    OS.bus.on('overlay:closed', function () { overlayClosedAt = Date.now(); });
    OS.bus.on('theme:changed', night);
    OS.bus.on('world:built', function () { if (el) L.close(); fromHash(); });
    if (OS.world) fromHash();                                                                                              // fetched late: the building stands already
  }
  function fromHash() {
      if (!D) return;
      var pid = hashOpt('laptop'), role = hashOpt('laptoprole'), w = OS.world;
      if (pid == null && !role) return;
      var id = pid != null && pid !== '' && w.people[+pid] ? +pid : role && w.roles[role] && w.roles[role].people.length ? w.roles[role].people[0] : -1;
      if (id < 0) return;
      root.setTimeout(function () {
        if (OS.world !== w || !L.open(id)) return;
        var s = hashOpt('laptopstep'), t = hashOpt('laptoptab');
        if (s != null) L.step(+s);
        if (t) L.tab(t);
      }, 0);
  }
  if (L._arrived) L._arrived();
})(typeof window !== 'undefined' ? window : globalThis);
