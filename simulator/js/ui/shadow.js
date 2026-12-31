/* Cutaway: shadowing. The player follows one person, who talks in a bubble over their head, walks them
   around, sits down at the laptop and explains the job: responsibilities, the day, every workflow by hand
   and with AI, the bottlenecks, the people, the pay.

     OS.Shadow.start(personId)      begin (switches cleanly when someone else is already being shadowed)
     OS.Shadow.stop()               end and hand everything back
     OS.Shadow.active()             true while someone is being shadowed
     OS.Shadow.state()              a plain snapshot: who, which topic and line, paused, speed, understood, laptop
     OS.Shadow.say(text)            another module puts one line in the bubble; the talk then carries on
     OS.Shadow.topic(id, arg)       jump to a topic: intro | day | tour | workflows | bottleneck | people | pay | ai | laptop
                                    'workflows' with arg = workflow id (or { wfId, section: 'manual' | 'ai' | 'pain' }) opens that one
     OS.Shadow.buildScript(person, world?, visit?)   the whole conversation as data (works in node, no DOM)
     OS.Shadow.insets()             how much of the top and the bottom of the screen the shadowing panels cover
     OS.Shadow.voice()              is the spoken voice on (the speaker button; store key shadow.voice, on by default)
     OS.Shadow.setVoice(on)         turn it on or off; emits 'shadow:voice' { on }

   Part 1 of this file writes the script from the data (pure, no DOM). Part 2 plays it: timing, the default
   path, steering, walking and the laptop through the engine hooks of docs/CONTRACT-2.md (every hook is
   optional), and the spoken voice through OS.Voice (js/ui/voice.js). Part 3 is the interface: bubble,
   dialogue panel, header strip.
   Test hooks (hash options, only read when present): shadowstep, shadowtopic, shadowwf, shadowsec, shadowok,
   shadowpause, shadowplay, shadowspeed, shadowsay, shadowwait (ms before the jump), shadowrun (engine seconds after it),
   shadowmin=1 (folded), shadowvoice=0|1 (the Voice button, for this visit only). */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var Shadow = (OS.Shadow = OS.Shadow || {});

  /* ====================================================================================================
     Part 1. The script: data in, a conversation out. First person, one voice per person.
     ==================================================================================================== */

  var WEEK = 40;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  var PROPER = {};
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'January', 'February', 'April', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
    'Excel', 'Outlook', 'Teams', 'Word', 'Slack', 'Zoom', 'Jira', 'Salesforce', 'Workday', 'Claude', 'Gemini', 'Copilot', 'Portugal', 'Lisbon', 'Porto', 'Europe', 'European'].forEach(function (w) { PROPER[w] = 1; });

  function num(n) { return n === Math.round(n) && n >= 0 && n <= 12 ? NUM[n] : fmtNum(n); }
  function fmtNum(v) { return OS.fmtNum ? OS.fmtNum(v) : String(Math.round(v * 10) / 10); }
  function uc1(s) { s = String(s == null ? '' : s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function lcv(s) { s = String(s == null ? '' : s); return s.charAt(0).toLowerCase() + s.slice(1); }   // for words known to be verbs or articles
  /* lowercase the first letter only when the first word is an ordinary capitalized word (not an acronym, a product, a weekday) */
  function lc1(s, guard) {
    s = String(s == null ? '' : s);
    var m = /^(A|[A-Z][a-z]+(?:[-'][A-Za-z]+)*)(?=$|[\s,.;:?)\/])/.exec(s);
    if (!m || PROPER[m[1]] || (guard && guard[m[1]] && !/^(Maintenance|Operations) (request|work|plan|schedule|history|backlog|dashboard|wallboard|queue|window|order|log)/.test(s))) return s;   // the maintenance request is not the department
    return s.charAt(0).toLowerCase() + s.slice(1);
  }
  function noEnd(s) { return String(s == null ? '' : s).replace(/[\s.;,:]+$/, ''); }
  function sent(s) { s = String(s == null ? '' : s).replace(/^\s+|\s+$/g, ''); if (!s) return ''; return /[.?]["')]?$/.test(s) ? s : s.replace(/[;,:]+$/, '') + '.'; }
  /* "a, b and c". When an item has an "and" of its own the last one is set off: "Litigation, Corporate and M&A, and Real Estate and Finance" */
  function list(a) {
    a = a.filter(Boolean); if (a.length < 2) return a[0] || '';
    return a.slice(0, -1).join(', ') + (a.some(function (x) { return / and /.test(x); }) ? ', and ' : ' and ') + a[a.length - 1];
  }
  /* a title the way it is said: "Engagement Manager, Operations" -> "Engagement Manager for Operations" */
  function ttl(t) { return String(t == null ? '' : t).replace(/^(Principal|Engagement Manager), /, '$1 for ').replace(/^Partner, /, 'Partner and ').replace(/ & /g, ' and '); }
  /* "a" or "an" for a title: acronyms go by the sound of their first letter */
  function art(w) {
    w = String(w || '');
    var first = w.split(/[\s,]/)[0];
    if (/^[A-Z0-9&]{2,}$/.test(first) || /^[A-Z][A-Z]/.test(first)) return /^[AEFHILMNORSX]/.test(first) ? 'an' : 'a';
    if (/^(uni|use|usa|util|euro|one\b|once)/i.test(first)) return 'a';
    if (/^(hour|honest|heir)/i.test(first)) return 'an';
    if (/^e[A-Z]/.test(first)) return 'an';                       // eDiscovery
    return /^[aeiou]/i.test(first) ? 'an' : 'a';
  }
  /* an outside party's name in running speech: "Insurance Broker" -> "insurance broker", acronyms stay */
  function lowerName(s) {
    return String(s || '').replace(/\bFP&A\b/g, 'Financial Planning').split(' ').map(function (w) { return /^[A-Z][a-z]+(?:[-'][A-Za-z]+)*[,]?$/.test(w) && !PROPER[w] ? w.toLowerCase() : w; }).join(' ');
  }
  function hoursWords(h) { return h === 1 ? 'one hour' : fmtNum(h) + ' hours'; }
  function timeWords(t) {
    if (!t || !(t.value > 0)) return '';
    var v = fmtNum(t.value), one = t.value === 1;
    if (t.unit === 'h' && t.value < 1) return t.value === 0.5 ? 'half an hour' : Math.max(5, 5 * Math.round(t.value * 12)) + ' minutes';
    return v + ' ' + (t.unit === 'min' ? (one ? 'minute' : 'minutes') : t.unit === 'h' ? (one ? 'hour' : 'hours') : t.unit === 'days' ? (one ? 'day' : 'days') : t.unit);
  }
  function euro(v) {
    if (OS.fmtEuro) return OS.fmtEuro(v);
    return v >= 1e6 ? '€' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1000 ? '€' + Math.round(v / 1000) + 'k' : '€' + Math.round(v);
  }
  function salaryWords(s) { return s ? (OS.fmtSalary ? OS.fmtSalary(s) : euro(s[0]) + ' to ' + euro(s[1])) : ''; }
  function euroFull(v) { return '€' + Math.round(v).toLocaleString('en-US'); }
  /* the last guard on every line: nothing the style rules forbid, nothing doubled, nothing a voice cannot say (brackets, "70%", "#4711", "a 8 percent rise") */
  function clean(t) {
    return String(t == null ? '' : t)
      .replace(/\s*\(([^()]*)\)(?=\s*[.,;:?]|$)/g, ', $1').replace(/\s*\(([^()]*)\)/g, ', $1,').replace(/(\d)\s*%/g, '$1 percent').replace(/#(?=\d)/g, '').replace(/\s&\s/g, ' and ')
      .replace(/\b([Aa]) (?=8|1[18](?!\d))/g, '$1n ')
      .replace(/(\d)\s*[\u2012-\u2015]\s*(\d)/g, '$1 to $2').replace(/\s*[\u2012-\u2015]\s*/g, ', ')
      .replace(/!+/g, '.').replace(/\s+/g, ' ').replace(/\s+([,.;:?])/g, '$1').replace(/([,;:])\./g, '.')
      .replace(/\.{2,}/g, '.').replace(/\?\./g, '?').replace(/,\s*,/g, ',').replace(/:\s*:/g, ':').replace(/^\s+|\s+$/g, '');
  }
  /* cut a long line at sentence ends so no beat is a wall of text */
  function sentences(text) {
    var out = [], re = /([.?]["')]?)\s+(?=[A-Z"'(€0-9])/g, last = 0, m;
    while ((m = re.exec(text))) { out.push(text.slice(last, m.index + m[1].length)); last = re.lastIndex; }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function pack(text, max) {
    var parts = sentences(text), out = [], cur = '';
    parts.forEach(function (s) {
      if (cur && (cur + ' ' + s).length > max) { out.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s;
    });
    if (cur) out.push(cur);
    return out;
  }

  /* "about 10 hours per intake specialist" -> "about 10 hours a week per intake specialist" (the dataset's words, "a week" placed) */
  function weekPhrase(perWeek) {
    var s = noEnd(String(perWeek == null ? '' : perWeek).replace(/^\s+/, ''));
    if (!s) return '';
    var m = /^(about\s+)?((?:\d[\d.,]*|half an?|an?)(?:\s+to\s+\d[\d.,]*)?\s+(?:hours?|minutes?|days?))(\s+(?:a|per|each|every)\s+week)?\b(.*)$/i.exec(s);
    if (!m) return s + (/\bweek(ly)?\b/i.test(s) ? '' : ' a week');
    var rest = m[4] || '', said = !!m[3] || /\bweek(ly)?\b/i.test(rest);
    return (m[1] || '') + m[2] + (m[3] || (said ? '' : ' a week')) + rest;
  }
  /* just the amount of a saving: "about 10 hours a week" */
  function weekAmount(perWeek) {
    var m = /^(about\s+)?((?:\d[\d.,]*|half an?|an?)(?:\s+to\s+\d[\d.,]*)?\s+(?:hours?|minutes?|days?))/i.exec(String(perWeek || '').replace(/^\s+/, ''));
    return m ? (m[1] || 'about ') + m[2] + ' a week' : '';
  }

  /* does a role phrase from the data ("intake specialist", "senior representative") name this title? */
  function nameFits(phrase, title) {
    var a = String(phrase || '').toLowerCase().replace(/[^a-z0-9&\s-]/g, ' ').split(/\s+/).filter(Boolean);
    var t = String(title || '').toLowerCase().replace(/[^a-z0-9&\s-]/g, ' ').split(/\s+/).filter(Boolean);
    if (!a.length || !t.length || a.length > t.length) return false;
    if (a[a.length - 1] !== t[t.length - 1]) return false;
    for (var i = 0; i < a.length; i++) if (t.indexOf(a[i]) < 0) return false;
    return true;
  }
  /* is this workflow's saving counted per person in my own role? ("about 12 hours per adjuster") */
  function savedForMe(perWeek, title) {
    var s = String(perWeek || '').toLowerCase(), t = String(title || '').toLowerCase();
    if (!s || !t) return false;
    if (s.indexOf(t) >= 0) return true;
    var m = /\b(?:per|for the|for each)\s+(.+)$/.exec(s); if (!m) return false;
    var rest = m[1].split(/,| who | in | during | before | while | on | for | at | when | plus | so | every | each /)[0];
    return rest.split(/\s+and\s+/).some(function (alt) { return nameFits(alt.replace(/^\d+\s+per\s+/, ''), t); });
  }
  /* the words before the verb of a step such as "Intake specialist handles vulnerable callers" */
  function stepSubject(text) {
    var w = String(text || '').split(/\s+/), out = [];
    for (var i = 0; i < w.length && i < 7; i++) {
      if (i > 0 && /^[a-z]+(s|es),?$/.test(w[i]) && !/^(sales|claims|operations|accounts|systems|solutions|payments|returns|services|analytics|records|customs|logistics|communications|contracts|success|business|access|process|compliance|finance)$/.test(w[i])) break;
      out.push(w[i]);
    }
    return out.length < w.length ? out.join(' ') : '';
  }

  var WHAT_VERB = /^(Asks|Tells|Confirms|Lists|Shows|Declares|Corrects|Offers|Answers|Warns|Says|Requests|Releases|Rejects|Proposes|Instructs|Flags|Explains|Describes|Gives|Sets|Summarizes|Authorizes|Records|Notifies|Certifies|Compares|Invites)\b/;
  var WHAT_WH = /^(What|Which|How|Who|Where|Why|Whether|When)\b/;
  var STEP_PREP = /^(For|After|At|Before|When|If|Once|On|In|During|Every|Each|With|Without|Until|By|From|While|As)\b/;

  /* ---- a small grammar. A role describes itself in the first person ("I spread the open files and coach them on the hard
     calls") and its tasks as "Approving a reserve increase"; a talk needs the same facts said of a colleague ("Grace spreads
     the open files and coaches us on the hard calls") or of oneself ("I approve..."). Everything here is judged by the verb
     lists below; where a word could be a noun or a verb and nothing tells which, the answer is '' and the caller says
     something else. ---- */
  var LEX = {}, FROM3 = { has: 'have', is: 'am', does: 'do', goes: 'go' }, THIRD = { have: 'has', be: 'is', am: 'is', do: 'does', go: 'goes' };
  /* just as often a noun: a verb only when an object follows */
  ('tie wake account abstract address audit balance benchmark bid bill block book box brief buy call cause chair change charge chart check chock claim clean click close code comment commission control copy cost count cover credit cut demo design dig dispute document draft drive email end estimate exchange export feed figure file film fit flag flash forecast format fund grade grant grease group guard guess hand hang hire host hunt image issue kit label lack license line list load lock log machine map mark market mask match mean measure message mix model mount name note number offer order park phone photograph pin plan plant point position post price print process profile prompt query quote radio rank rate reach reconcile record refund reorder report request result return review reward round rule sample save scope score screen segment sequence service shape signal space staff stage state store supply support survey tab target test text time top trade transport trigger tour update upgrade vacuum value vary vet wheel work wrap').split(' ').forEach(function (v) { LEX[v] = 1; });
  /* a verb wherever it follows a comma or "and" */
  ('haggle develop accept acknowledge act adapt add adjust admit advise agree align allocate allow amend analyze answer apply approve arbitrate archive argue arrange ask assemble assess assign attach automate become begin believe bring build calculate calibrate capture carry challenge chase choose circulate clarify classify clear coach collect combine come commit compare compile complete compound configure confirm connect contain convert coordinate correct counsel create crop crossmatch deburr debrief debug decide declare decline deepen defend define deliver deploy describe determine diagnose dictate direct disclose discuss dispatch divert do download draw drop edit enforce enroll enter escalate evaluate examine execute expedite explain extract fetch fill find finish fix follow forward gather generate get give go greet grow guide handle happen have hear help hold identify import improve index induce inform insert inspect instruct interpret interview investigate invite invoice join judge keep know launch lay lead learn leave let listen live locate lodge authorize look lose maintain make manage meet mentor merge miss monitor move need negotiate notify observe open operate organize outline override oversee own overpay pack pair pass paste patch pay perform pick pitch place play plug practice prepare present press prevent prioritize probe produce proofread propose protect prove publish pull push put qualify question raise read rearrange reassess reassign rebalance rebill rebook rebuild recalculate receive recertify recheck recommend reconstruct recount recover recruit redesign redline redraw reduce refer refill reforecast refresh refuel refuse register rehearse reissue reject rekey relabel release rely remain remap remove renew reopen repair repeat replace replan reply represent reproduce rerun rescan reschedule research resequence reset reshuffle resize resolve respond restart restock restore retest retouch retrain retrace retype reveal revise rework rewrite ride roll rotate route run say scan schedule scroll search see select sell send separate serve set settle shadow share shelve ship show sign simulate sit size sketch solve sort speak spend split spot spread stand start stay steer step stop strap strip structure study submit suggest summarize supervise suspect suture swap sync synthesize tag tailor take talk teach tell tender think tick tidy tighten touch trace track train transfer translate treat triage trust try tune turn type unblock uncover understand underwrite unload unlock unpack upload use validate verify visit wait walk want warn watch wear weigh welcome win wipe wire withdraw write').split(' ').forEach(function (v) { LEX[v] = 2; });
  var AUX = /^(can|cannot|could|may|might|must|shall|should|will|would|did|had|was)$/, ADVERB = /^(never|also|always|often|only|still|usually|rarely|then|personally)$/;
  var MODAL = /^(can|cannot|could|may|might|must|shall|should|will|would|did|do|not|to|we|they|you|who|that|which|I|people|customers|others)$/;
  var OBJ = /^(the|a|an|any|every|each|all|both|its|it|them|their|our|my|us|me|this|that|these|those|what|which|who|whom|whose|how|whether|when|where|why|if|until|before|after|two|three|five|one|anything|everything|nothing|anyone|everyone|back)$/i;
  var PHRASAL = /^(work (out|through|with|on|to|for)|mark up|hand (over|out)|report (to|on|back)|rule on|call (until|back|in|on)|sample claim)$/;
  var LIKELY = /^(check|review|forecast|hand|vet|count|file|block|clean|log|order|book|draft|call|phone|plan|cut|issue|close|change|sample|score|time|report|query|post|price|store)$/;   // seldom the first half of a compound noun
  var PREP = /^(of|for|in|on|at|from|by|with|and|or|to|per|across|under|between|as|is|are|that|who)$/;
  function third(v) { return THIRD[v] || (AUX.test(v) || ADVERB.test(v) ? v : /(s|x|z|ch|sh)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : /[^aeiou]o$/.test(v) ? v + 'es' : v + 's'); }
  Object.keys(LEX).forEach(function (v) { var t = third(v); if (!FROM3[t]) FROM3[t] = v; });
  function bare(w) { return w ? w.replace(/[,;:.]+$/, '') : ''; }
  /* what a department is for, said by somebody in it: "Investigates reported losses and pays the customer." -> "We investigate reported losses and pay the customer" */
  var ONLY3 = { cares: 'care', papers: 'paper', stabilizes: 'stabilize', develops: 'develop', crates: 'crate', houses: 'house', bills: 'bill', bids: 'bid', forecasts: 'forecast', funds: 'fund', trades: 'trade', secures: 'secure', positions: 'position', reconciles: 'reconcile' };
  function weDo(purpose) {
    var w = lcv(noEnd(purpose)).split(' '), first = bare(w[0]), we = !!(ONLY3[first] || FROM3[first]);
    for (var i = 0; i < w.length; i++) {
      var b = bare(w[i]), v = ONLY3[b] || FROM3[b], prev = i ? w[i - 1] : ',';
      if (!v || !(/[,:]$/.test(prev) || /^(and|or|then|but)$/.test(prev))) continue;
      if (/^(claims|sales|scans|costs)$/.test(b) || (/^(drives|fixes|disputes|changes)$/.test(b) && /^(to|and|by)$/.test(w[i + 1] || ''))) continue;   // "pumps and drives", "features, fixes and the upgrades"
      w[i] = (!we && /:$/.test(prev) ? 'we ' : '') + v + w[i].slice(b.length);
    }
    return (we ? 'We ' : 'We are the ') + w.join(' ');
  }
  /* "reviewing" -> "review", "planning" -> "plan", "tying" -> "tie" */
  function unIng(w) {
    var s = w.replace(/ing$/, ''), c = [s, s + 'e', /(.)\1$/.test(s) ? s.slice(0, -1) : '', /y$/.test(s) ? s.slice(0, -1) + 'ie' : ''];
    if (s === w) return '';
    for (var i = 0; i < c.length; i++) if (c[i] && LEX[c[i]]) return c[i];
    return '';
  }
  /* The verbs of a verb phrase: the first word, and every later word after a comma, "and", "or", "then" or "but" that is a
     verb of the same subject. Verbs of an inner clause ("what we build or replace") are left alone.
     base(word) names the verb behind a word or '', change(word) gives the new form. */
  function eachVerb(text, base, change) {
    var w = String(text).split(' '), out = [], last = 0, inner = 0, item = 0, noun = /^(am|is)$/.test(w[0]), i;
    for (i = 0; i < w.length; i++) {
      var prev = i ? w[i - 1] : '', b = bare(w[i]), tail = w[i].slice(b.length), joiner = /^(and|or|then|but)$/.test(prev) ? prev : /[,;]$/.test(prev) ? ',' : '', len = i - item - (joiner && joiner !== ',' ? 1 : 0);
      if (joiner) item = i;
      if (i === 0 || (i === last + 1 && ADVERB.test(bare(w[last])))) { out.push(change(b) + tail); last = i; continue; }
      var v = base(b), kind = joiner && v ? LEX[v] || 2 : 0;
      if (!kind) { if (v && MODAL.test(prev)) inner = i; out.push(w[i]); continue; }
      if (inner > last) {                                              // "whether we settle or go to trial", "who build and run"
        var rest = w.slice(i).join(' ').split(/[,;:.]/)[0];
        if (joiner === 'or' || (joiner === ',' && / or /.test(rest)) || (joiner === 'and' && w[inner - 1] === 'who' && i - 2 === inner)) { inner = i; out.push(w[i]); continue; }
      }
      var next = bare(w[i + 1]), sure = kind === 2 || (i - 1 === last && joiner === ',') || OBJ.test(next) || (i - 2 === last && joiner !== ',') || (joiner === 'and' && !next && len > 1) || (/^(and|or)$/.test(next) && LEX[base(bare(w[i + 2]))] === 2) || PHRASAL.test(v + ' ' + next);
      if (!sure) {
        if (noun || len <= 1 || !next || PREP.test(next) || /,$/.test(w[i])) { out.push(w[i]); continue; }   // "every call, chat and email": a list of nouns
        if (!LIKELY.test(v)) return '';
      }
      out.push(change(b) + tail); last = i;
    }
    return out.join(' ');
  }
  /* a verb phrase in the base form, said of somebody else. What stands after a colon is left as it is */
  function says3(vp) {
    var k = vp.indexOf(': '), t = eachVerb(k > 0 ? vp.slice(0, k) : vp, function (b) { return LEX[b] ? b : ''; }, third);
    return t && k > 0 ? t + vp.slice(k) : t;
  }
  /* a phrase in the third person, said of myself or of several people: "reviews, corrects and approves" -> "review, correct and approve" */
  function says1(vp) {
    var k = vp.search(/[;:] /), t = eachVerb(k > 0 ? vp.slice(0, k) : vp, function (b) { return FROM3[b] || ''; }, function (b) { return FROM3[b] || b; });
    return t && k > 0 ? t + vp.slice(k) : t;
  }
  /* The note under an estimate is written for the eye. Said aloud it is a sentence or two: what the figure counts, or who
     reports it, and that this is the maker itself. The whole note stays on the screen (js/ui/laptop.js). Returns ways to say it. */
  function saidSource(note) {
    var b = String(note || '').replace(/^\s*Estimate\.\s*/i, ''), m, x, co, vb, tail;
    var less = /\b([Cc]ut (?:to|heavily|because|for)|[Dd]iscounted|[Hh]alved|[Rr]educed here|[Ss]et lower|low end|[Cc]autious)\b/.test(b);
    var none = /\b[Nn]o (?:single |law firm |audited |published |vendor |independent |measured |insurance |or |study |time |rental )*(?:figure|benchmark|time|study|vendor)|publish(?:es)? no\b|has been published/.test(b);
    if (!b) return [];
    /* 1. what part of the work it is: "matching, payee checks and posting are about 70% of the handling time" */
    m = /(?:automated|automate)[^:.;]*: ([^.;:]+?) (are|is) (about|over|roughly|a little over|a little under|around|nearly) (half|a third|two thirds|three quarters|a quarter|\d+%)( [^.;,(]*)?/.exec(b)
      || /^([A-Z][^.;:]+?) (are|is) (about|over|roughly|a little over|around|nearly) (half|a third|two thirds|three quarters|a quarter|\d+%)( [^.;,(]*)?/.exec(b);
    if (m) {
      tail = (m[5] || '').replace(/ and (?:are|is|agents|contract)\b.*$/, ''); if (!tail || tail.length > 46) tail = ' of the work';
      x = (/^[A-Z][a-z]/.test(m[1]) ? m[1].charAt(0).toLowerCase() + m[1].slice(1) : m[1]) + ' ' + m[2] + ' ' + m[3] + ' ' + m[4] + tail;
      return none ? ['Nobody has measured it, so it is an estimate: ' + x + ', and that part goes to the software.', 'It is an estimate, there is no measured figure. It counts on this: ' + x + '.']
        : ['It is an estimate: ' + x + ', and that part goes to the software.', 'The estimate counts on this: ' + x + ', and the software takes that part.'];
    }
    /* 2. somebody who uses such a tool, or somebody who sells it */
    m = /^Based on (one|two) ((?:large |US |global |European )*(?:health system|hospital|renter|firm|insurer|bank|retailer)s?)\b/.exec(b);
    if (m) return ['The figure comes from ' + m[1] + ' ' + m[2] + (m[1] === 'one' ? ' that has' : ' that have') + ' tried it, not from us, so it is an estimate.'];
    m = /(?:^|[.;:(] ?|\band |Based on |Vendor-reported: )([A-Z][\w&'+-]*(?:\.[a-z]+)?(?: (?:[A-Z][\w&'+-]*|AI))*),? (?:which )?(reports|reporting|says|saying|claims|advertises|projects)( that)? ((?:[^.;()]|\.(?=\d))+)/.exec(b);
    if (m && /^(Vendors?|Hospitals|Finance|One|The|No|In|An?|Independent|Evidence|Practitioner|Manual|Reported|Evidence|August|AI-)/.test(m[1])) m = null;
    if (m) { co = m[1]; vb = { reporting: 'reports', saying: 'says', projects: 'expects' }[m[2]] || m[2]; x = (m[3] || '') + ' ' + m[4]; }
    else if ((m = /Based on ([A-Z][\w&'+-]*(?:\.[a-z]+)?(?: [A-Z][\w&'+-]*)*),? (?:whose customers report|(?:customer )?figures(?: of|:)?) ((?:[^.;()]|\.(?=\d))+)/.exec(b))) { co = m[1]; vb = 'reports'; x = ' ' + m[2]; }
    else if ((m = /(?:vendor-reported (?:results|figures)? ?(?:for|from) |Based on (?:a )?)([A-Z][\w&'+-]*(?:\.[a-z]+)?(?: [A-Z][\w&'+-]*)*)(?: recruiting agents| customer cases?| figures for [^(]*)? \(([^;)]*\d[^;)]*)/.exec(b))) { co = m[1]; vb = 'reports'; x = ' ' + m[2]; }
    if (m) {
      co = co.replace(/ (?:MacroPoint|Classify|Service Advisor)\b.*$/, '');
      x = x.replace(/,? vendor-reported.*$/, '').replace(/,? and (?=[A-Z]).*$/, '').replace(/\s+$/, '');
      if (x.length > 100 && x.lastIndexOf(', ', 100) > 25) x = x.slice(0, x.lastIndexOf(', ', 100));
      if (x.length > 100 && x.lastIndexOf(' and ', 100) > 25 && /\d/.test(x.slice(0, x.lastIndexOf(' and ', 100)))) x = x.slice(0, x.lastIndexOf(' and ', 100));
      if (/\d[\d.,]*(?:%| to \d+%| times| minutes| hours| days|-second| milliseconds| million)/.test(x) && x.length <= 118) return less ? [co + ' sells it and ' + vb + x + '. The estimate stays below that.', 'It starts from what the maker says: ' + co + ' ' + vb + x + '. We count on less.']
        : [co + ' sells it and ' + vb + x + '. That is the maker speaking, so take it as an estimate.', 'The figure comes from the maker itself: ' + co + ' ' + vb + x + '.'];
      if (/publish(?:es)? no|no published|no measured/.test(b)) return [co + ' sells such a tool but has published no measured figure, so this is an estimate.'];
      return less ? ['It starts from what ' + co + ' says about its own product, and we count on less.'] : ['The figure rests on what ' + co + ' says about its own product, so take it as an estimate.'];
    }
    /* 3. research */
    m = /\b(20\d\d) (?:[A-Z]\w+ |academic |independent |peer-reviewed )*(?:randomized )?(trial|study|review|benchmark)\b/.exec(b) || /(?:trial|study|review) .{0,60}?\b(20\d\d)\b/.exec(b);
    if (m) return ['There is a study from ' + m[1] + ' behind it, but not one about us, so it stays an estimate.', 'It leans on a study from ' + m[1] + '. Nobody has measured it here, so it is an estimate.'];
    /* 4. the steps it counts */
    m = /(?:steps|checks|figure)[^:.;(]*automated[^:.;(]*(?:: | \()([^.;:)]+)/.exec(b) || /(?:Based on|Assumes) (?:automating|removing) (?:the )?([^.(;]+?)(?:,? about| \(|,? a little|[.;])/.exec(b);
    if (m) {
      x = m[1].replace(/ (?:are|is|run|runs|go|goes|come|comes|stay|stays)\b.*$/, '').replace(/,? about .*$/, '');
      if (x.length <= 130) return none ? ['Nobody has measured it. The estimate counts what the software takes over: ' + x + '.'] : ['It is an estimate. It counts what the software takes over: ' + x + '.', 'The estimate counts what goes to the software: ' + x + '.'];
    }
    m = /Based on (?:the )?([^.;:(]+?) steps? (?:being )?automated/.exec(b);
    if (m && m[1].length < 110 && !/share of/.test(m[1])) return ['It is an estimate that counts the ' + m[1] + ' steps as done by software.', 'The estimate gives the ' + m[1] + ' steps to the software.'];
    if (/[Vv]endor|[A-Z]\w+-reported/.test(b) && !/No vendor|vendor figure is/.test(b)) return less ? ['It starts from figures of the people who sell such tools, and we count on less.'] : ['It rests on figures from the people who sell such tools, so take it as an estimate.'];
    return none ? ['It is an estimate. Nobody has published a measured figure for this work.', 'Nobody has measured this, so read it as an estimate.'] : ['Read it as an estimate. How it was made is written here on the screen.'];
  }
  /* What a product is for, where its name says so: "HappyRobot (carrier voice agents)", "Claude Opus 5.6 for report drafting" */
  function toolBit(x) {
    var m = /^(.+?) \(([^)]+)\)$/.exec(x), use = '', n = x;
    if (m) { n = m[1]; if (/^(?:[a-z]|AI-)/.test(m[2]) && !/^(formerly|help desk|pilot)/.test(m[2])) use = m[2].replace(/^(\S+ \S.*) (agent|assistant|platform|tool|module)$/, '$1'); if (m[2] === 'pilot') n = 'the pilot of ' + n; }
    else if ((m = /^(.+?) (?:for|over|as|to|with) (?:the |a )?([a-z].+)$/.exec(x))) { n = m[1]; use = / for /.test(x) ? m[2] : ''; }
    return { n: n.replace(/^(\S+\.ai) (AI .+)$/, '$2 from $1'), use: use };
  }
  /* "AI reads the statement and drafts the letter" -> "reading and drafting": what the products of that work do */
  var AIVERB = 'read draft match compare check score route answer write flag forecast schedule transcribe summarize classify extract book track price screen sort collect monitor propose predict rank suggest search post reconcile assemble test scan pull code chase watch triage review detect calculate inspect translate verify assign spot map measure trace book capture source'.split(' ');
  function ingOf(v) { return /(?:scan|plan|map|spot|get|set|run)$/.test(v) ? v + v.slice(-1) + 'ing' : /[^e]e$/.test(v) ? v.slice(0, -1) + 'ing' : v + 'ing'; }
  function cap0(t) { return /^[a-z][A-Z]/.test(t) ? t : uc1(t); }       // "Symplr", but "nCino" as it is written
  function aiDoes(summary) {
    var s = String(summary || '').split(/\.(?:\s|$)/)[0].toLowerCase(), seen = [], w = s.split(/[^a-z-]+/);
    w.forEach(function (x, i) {
      if (/^(a|an|the|first|its|their|each|every|of|for|in|from|to|with|by|on|new|quick|short|no)$/.test(w[i - 1] || '')) return;
      var v = AIVERB.filter(function (b) { return x === b || x === b + 's' || x === b + 'es' || (/y$/.test(b) && x === b.slice(0, -1) + 'ies'); })[0];
      if (v && seen.indexOf(v) < 0) seen.push(v);
    });
    return list(seen.slice(0, 2).map(ingOf));
  }
  /* on the way to the meeting room, said by somebody who works in that kind of place */
  var ROOMWALK = {
    office: ['Last stop, the room for {M}.', 'And now the room where you find us for {M}.', 'One more door. {Mc} {is} held in there.', 'Away from the desks for a minute, to the room we book for {M}.'],
    callcenter: ['Out of earshot of the phones now, to the room for {M}.', 'Away from the headsets for a minute. {Mc} {is} held next door.', 'Some things cannot be said between two calls. For {M} we go in here.'],
    warehouse: ['Mind the forklifts on the way. We are going to the room for {M}.', 'Off the floor for a minute, to the room where we hold {M}.'],
    dock: ['Keep an eye on the forklifts as we cross. The room over there is for {M}.', 'Away from the doors for a minute, to the room where we hold {M}.'],
    factory: ['Stay inside the marked walkway. We are going to the room for {M}.', 'Away from the machines for a minute, to the room where we hold {M}.'],
    garage: ['Watch your step, the floor can be oily. The room for {M} is this way.', 'Away from the lifts for a minute, to the room where we hold {M}.'],
    lot: ['In from the cars for a minute, to the room for {M}.', 'Look left and right, cars come in all day. We are going to the room for {M}.'],
    clinic: ['Quietly past the patients now, to the room for {M}.', 'Keep the way free for the beds. The room for {M} is this way.'],
    ward: ['Quietly past the patients now, to the room for {M}.', 'Out of the patients\u2019 hearing, to the room for {M}.'],
    lab: ['Do not touch anything on the way. We are going to the room for {M}.', 'Away from the samples for a minute, to the room where we hold {M}.'],
    legal: ['What is said in the next room stays in there. It is where we hold {M}.', 'Not everything here is said across the desks. For {M} we go in there.'],
    trading: ['Away from the prices for a minute, to the room for {M}.', 'In the next room nobody looks at a price. {Mc} {is} held in there.'],
    engineering: ['Away from the keyboards for a minute, to the room for {M}.', 'Now to the room we book for {M}.'],
    control: ['Away from the big screens for a minute, to the room for {M}.', 'Now to the room we use for {M}.'],
    studio: ['Ideas get picked apart in the next room. It is where we hold {M}.', 'Now to the room where our drafts are judged, or at least where we hold {M}.'],
    exec: ['One more door. Behind it we hold {M}.', 'Most of our talking happens in the next room. {Mc} {is} held in there.'],
    branch: ['Away from the customers for a minute, to the room for {M}.', 'Staff only from here. This is the way to the room for {M}.'],
    store: ['Staff only from here. This is the way to the room for {M}.', 'Away from the customers for a minute, to the room for {M}.']
  };
  /* a task without its placeholders: "Negotiating a settlement on claim CL-{n}" -> "Negotiating a settlement", '' when that leaves nothing to say */
  function plainTask(t) {
    t = noEnd(t); if (t.indexOf('{') < 0) return t;
    var s = t.replace(/:\s*\{.*$/, '').replace(/,?\s+(?:(?:starting|ordered)\s+)?(on|for|of|from|to|at|with|in)\s+(?:(?:[a-z]+\s+){0,2})(?:[A-Z]{1,5}-)?\{\w+\}%?(?=$|\s+(?:on|for|of|from|to|at|with|in|and|before|after|against|between|into|under|over|above|by|that|who|the)\b|,)/g, '');
    return s.indexOf('{') >= 0 || s.split(' ').length < 3 || /\b(due|by|is|are|the|a|an|and its .*|and their .*)$/.test(s) ? '' : s;
  }
  /* a task as a verb phrase in the base form: "Reviewing the chart and calling the ward" -> "review the chart and call the ward" */
  function taskVP(t) {
    var w = String(t).split(' '), v = unIng(bare(w[0]).toLowerCase()), i; if (!v) return '';
    w[0] = v + (/,$/.test(w[0]) ? ',' : '');
    for (i = 1; i < w.length; i++) if (/ing[,]?$/.test(w[i]) && (/^(and|or|then|but)$/.test(w[i - 1]) || /,$/.test(w[i - 1]))) { var b = unIng(bare(w[i])); if (b) w[i] = b + w[i].slice(bare(w[i]).length); }
    return w.join(' ');
  }
  /* what a role says of itself, taken apart: ["spread the open files, approve reserves ...", "decide ..."], verbs in the base form */
  function clausesOf(about) {
    return String(about || '').split(/(?:[:.;]\s+|,?\s+(?:and then|and|but|so|then)\s+|,\s+)(?=I\s)/).map(function (s) { var m = /^I\s+(.+)$/.exec(s); return m ? noEnd(m[1].split(/\.\s/)[0]) : ''; }).filter(Boolean);
  }
  /* The description of a document is a whole sentence ("The car is safe and back in stock"), the name of a thing ("The
     returns with commentary", "A fault the service desk cannot fix"), a verb without its subject ("Asks whether...") or a
     question ("Which arguments to make"). Anything that is not clear counts as a thing that is only ever put after a colon. */
  var DET = /^(the|a|an|its|his|her|their|our|my|your|this|these|those|what|which|who|how|whether|when|where|why|every|each|any|all|no|new|it|them|him|us|me|two|three|one|more|not|missing|details|\d+)$/;
  var SAYS = /^(confirms|agrees|accepts|declines|says|decides|applies|sends|refuses|approves|asks|delivers|explains|describes|registers|states|proposes|arrives|complains|comes|goes|happens|becomes|receives|answers on|signs off|signs for|calls or|adds or|hands back)$/;
  var PERSONAL = /^(Asks|Tells|Confirms|Lists|Declares|Corrects|Offers|Answers|Warns|Requests|Releases|Rejects|Proposes|Instructs|Flags|Explains|Describes|Authorizes|Notifies|Certifies|Invites|Approves)\b(?! (?:that|and|to|with|from|for|up|by|of|on|in)\b)/;
  var IMPERSONAL = /^(Shows|Records|Says|Sets|Summarizes|Compares|Gives)\b(?! (?:that|and|to|with|from|for|up|by|of|on|in)\b)/;
  function kindOfWhat(t) {
    var w = String(t || '').split(' '), det = /^(The|A|An|Another|One|Two|Each|Every|This)$/.test(w[0]), sure = true, i;
    if (/^(Asks|Confirms|Warns|Shows|Answers) (for|to|that|on)\b/.test(t) && !/^Answers (to|that|on)\b/.test(t)) return /^Shows/.test(t) ? 'it' : 'does';
    if (/^Approves, |^(Starts|Admits|Aligns|Books|Returns|Bills|Blocks|Stops|Holds|Takes|Names) (the|a|an) |^Claims the money |^Reports (a|an|the) |^Reports that (?!(?:show|list|say|match|do|need|are|were|have|come|go)\b)/.test(t)) return 'does';
    if (PERSONAL.test(t)) return 'does';
    if (IMPERSONAL.test(t)) return 'it';
    if (WHAT_WH.test(t)) return 'asks';
    if (/[,:;]$/.test(w[0])) return 'thing';
    for (i = 1; i < w.length && i < 9; i++) {
      var b = bare(w[i]), next = bare(w[i + 1]), v = FROM3[b], ends = /[,;:.]$/.test(w[i]);
      if (/^(is|are|was|were|has|have|can|cannot|will|must|may|needs|says|wants|did|does)$/.test(b)) return 'sentence';
      if (det && v && /s$/.test(b) && (SAYS.test(b) || SAYS.test(b + ' ' + next) || (!ends && i > 1 && DET.test(next)) || (/,$/.test(w[i]) && LEX[v] === 2 && LEX[FROM3[next]] === 2) || /^(bills|pays|applies) for$/.test(b + ' ' + next))) return 'sentence';
      if (det && v && i > 1 && !ends && /s$/.test(b) && next && !PREP.test(next)) sure = false;                  // "The repair shop prices parts"
      if (ends || /^(with|for|that|which|who|of|by|from|to|and|in|on|at|as|whose|where|when|before|after|under|over|per|than|about|against|because|so|if|the|a|an|this|each|every|our|its|their)$/.test(b)) break;
    }
    return sure ? 'thing' : 'loose';
  }
  /* several of them: "Claims Adjuster" -> "Claims Adjusters", "Director of Claims" -> "Directors of Claims", "Principal, Strategy" -> "Principals" */
  function plural(t) {
    t = String(t); var m = /^(.*\b(?:Director|Head|Chief|VP|President))( of .*)$/i.exec(t), k = t.indexOf(', '), tail = '';
    if (m) { t = m[1]; tail = m[2]; } else if (k > 0 && !/(manager|analyst|officer|specialist|engineer|agent)$/i.test(t.slice(k))) t = t.slice(0, k);
    return (/(counsel|staff|s)$/i.test(t) ? t : /[^aeiou]y$/i.test(t) ? t.slice(0, -1) + 'ies' : /(x|ch|sh)$/i.test(t) ? t + 'es' : t + 's') + tail;
  }
  /* is the name of a document plural ("Daily time entries") or singular ("Bill of lading", "Status report") */
  function isMany(doc) { var h = String(doc).split(/ (?:of|for|to|from|with|on|in|by) /)[0]; return /s$/i.test(h) && !/(ss|us|is|news|series)$/i.test(h); }
  /* the words of a text that carry meaning, cut to their stems, to see whether two texts speak of the same thing */
  var SMALL = {}, DULL = {}, stemCache = {};
  ('a an the and or of to in on at for from with by is are was were be been it its this that these those what which who how when where whether if not no any all each every new one two three more most than into over out up down off as so per before after until while them they their there then has have had do does did can may must will would should could cannot his her our your my we us you me also only still same other others another about between under above own very every').split(' ').forEach(function (w) { SMALL[w] = 1; });
  ('request report notice list order pack approval confirm note file summary proposal plan letter query agreement schedule memo form update brief alert decision ticket check statement sheet instruct review document record work day week month team open first last time name number draft send make take keep need manager').split(' ').forEach(function (w) { DULL[stem(w)] = 1; });
  function stem(w) { w = w.toLowerCase().replace(/[^a-z0-9]/g, ''); if (w.length > 4) w = w.replace(/(ations?|ings?|ed|ies|es|s|ers?|ments?|als?)$/, ''); return w.slice(0, 6); }
  function stems(t) {
    if (stemCache[t]) return stemCache[t];
    var o = {}; String(t || '').split(/[\s\/-]+/).forEach(function (w) { if (!w || SMALL[w.toLowerCase().replace(/[^a-z]/g, '')]) return; var s = stem(w); if (s.length > 2) o[s] = 1; });
    return (stemCache[t] = o);
  }
  /* how much two texts have in common: 1 for every telling word they share, a little for the dull ones ("request", "report") */
  /* the same for a tool and a task: words half the house uses ("patient", "client", "store") only count together with another one */
  var HOUSEWORD = {}; 'patient call data design research court regulator client insurer product business bank account sales store customer claim carrier machine phone payment rental firm weekly monthly candidate company site audit booking opening stock location quality'.split(' ').forEach(function (w) { HOUSEWORD[stem(w)] = 1; });
  function fitsTool(task, tool) { var x = stems(task), y = stems(tool), n = 0; for (var k in x) if (y[k]) n += DULL[k] ? 0.2 : HOUSEWORD[k] ? 0.5 : 1; return n; }
  function shared(a, b) { var x = stems(a), y = stems(b), n = 0; for (var k in x) if (y[k]) n += DULL[k] ? 0.2 : 1; return n; }

  /* a stable voice: the same person picks the same phrasing every time, and never the same lead-in twice running */
  function voice(seed) {
    var used = {}, gone = {};
    return {
      pick: function (slot, arr) {
        var k = used[slot] || 0, h = OS.hash(seed + '|' + slot) + k, i, t; used[slot] = k + 1;
        for (i = 0; i < arr.length; i++) { t = arr[(h + i) % arr.length]; if (!gone[t]) { gone[t] = 1; return t; } }
        for (i = 0; i < arr.length; i++) gone[arr[i]] = 0;
        t = arr[h % arr.length]; gone[t] = 1; return t;
      },
      rng: function (slot) { return OS.rng(OS.hash(seed + '|' + slot)); }
    };
  }

  function workflowsOf(org, roleId) {
    if (OS.Potential && OS.Potential.workflowsOf) return OS.Potential.workflowsOf(org, roleId);
    var out = [];
    org.departments.forEach(function (d) {
      (d.workflows || []).forEach(function (wf) {
        var touches = (wf.flows || []).some(function (f) { return f.from === roleId || f.to === roleId; });
        var own = d.roles.some(function (r) { return r.id === roleId; });
        if (!touches && !own) return;
        var per = (wf.saving && wf.saving.perWeek) || '', m = /about ([\d.]+)/.exec(per), hrs = m ? parseFloat(m[1]) : 0;
        if (/minute/.test(per)) hrs = hrs / 60;
        out.push({ wf: wf, deptId: d.id, hours: hrs, pct: wf.saving ? wf.saving.pct : 0, role: touches ? 'does' : 'near' });
      });
    });
    out.sort(function (a, b) { return (a.role === b.role ? 0 : a.role === 'does' ? -1 : 1) || b.hours - a.hours || b.pct - a.pct; });
    return out;
  }
  function savedHours(wf) {
    var per = (wf.saving && wf.saving.perWeek) || '', m = /about ([\d.]+)/.exec(per), hrs = m ? parseFloat(m[1]) : 0;
    if (/minute/.test(per)) hrs = hrs / 60; else if (/\bdays?\b/.test(per) && !/hour/.test(per)) hrs = hrs * 8;
    return hrs;
  }

  var corpora = {};
  function commonWords(org) {
    if (corpora[org.id]) return corpora[org.id];
    var set = { maintenance: 1, operations: 1 }, eat = function (t) { String(t || '').replace(/\b[a-z][a-z-]{2,}\b/g, function (w) { set[w] = 1; return w; }); };
    (org.departments || []).forEach(function (d) {
      eat(d.purpose); (d.roles || []).forEach(function (r) { (r.tasks || []).forEach(eat); });
      (d.workflows || []).forEach(function (w) { eat(w.trigger); eat(w.manual && w.manual.pain); ((w.manual && w.manual.steps) || []).forEach(eat); eat(w.ai && w.ai.summary); (w.flows || []).forEach(function (f) { eat(f.what); eat(f.doc); }); });
    });
    return (corpora[org.id] = set);
  }

  /* what the visitor sees on a floor, by the kind of department (docs/DATA_SCHEMA.md says how each kind is furnished) */
  var PLACE = {
    callcenter: ['The board on the wall shows who is waiting, and everybody here looks at it.', 'Headsets on. The board on the wall tells us how the queue is doing.'],
    control: ['Every desk faces the same wall of screens.', 'Nobody here needs to ask how it is going. It is on the wall.'],
    trading: ['These are the dealing desks. More screens than people.', 'Dealing desks, all of them facing the prices.'],
    branch: ['This is the customer hall, so we keep our voices down near the counter.', 'Customers wait right here, so mind what you say out loud.'],
    ward: ['Beds around the sides, the nurse station in the middle. We keep our voices down.', 'There are patients in these beds, so we talk quietly.'],
    clinic: ['Patients are being seen here, so we stay out of the bays.', 'If a curtain is closed, we wait outside.'],
    lab: ['Benches, instruments and fridges. Look at everything, touch nothing.', 'Please keep your hands off the benches.'],
    factory: ['Stay inside the lines on the floor. The machines do not wait for visitors.', 'The machines are running, so stay on my side of the line.'],
    warehouse: ['Racks, packing tables and forklifts. Look both ways before you cross an aisle.', 'Mind the forklifts. They are heavier than they look.'],
    dock: ['Trucks back up to these doors, so stay next to me.', 'Doors on one side, staging lanes on the other. Never walk behind a truck.'],
    lot: ['Cars come and go here all the time, so look both ways.', 'Return lane, wash bay, fuel pump. Watch out for cars backing up.'],
    garage: ['Do not stand under a lift, even an empty one.', 'Lifts, tool chests and tires. Watch your step.'],
    store: ['We share this floor with the customers, and they go first.', 'If a customer asks us something on the way, you wait. That is the job.'],
    engineering: ['Mostly you will hear keyboards.', 'Two screens a desk and a lot of whiteboard.'],
    studio: ['Shared tables, and the work in progress hangs on the boards.', 'Look at the boards on the way. That is the work before it is finished.'],
    legal: ['Books, files and people reading.', 'It is quiet here because everybody is reading.']
  };
  var STATION = { office: 'This is my office.', desk: 'This is my desk.', counter: 'This is my counter.', bench: 'This is my bench.', machine: 'This is my machine.', bay: 'This is my bay.', floor: 'I have no desk of my own. This is as close as it gets.' };
  /* what somebody standing next to me has to know, by the kind of place. An office is told apart by the name of the department */
  var RULE = {
    callcenter: ['If I put one finger up, somebody is on the line.', 'I may have to stop in the middle of a sentence. The queue decides that, not me.'],
    control: ['If something turns red on the wall, I stop talking. Do not take it personally.', 'My eyes will go to the wall now and then. I am still listening.'],
    trading: ['If I stop in the middle of a sentence, a price has moved.', 'We talk fast in here. Tell me when I should slow down.'],
    branch: ['When a customer steps up, you are just somebody I am training.', 'Customers first, you second. You will see why.'],
    ward: ['If a patient calls, I go, and you wait at the door.', 'What you hear about a patient stays on this floor.'],
    clinic: ['When a patient comes in, you step back and we talk later.', 'What you hear about a patient stays in here.'],
    lab: ['Touch nothing, ask everything.', 'In here a mix-up is the one thing nobody forgives, so I double-check while I talk.'],
    factory: ['Safety glasses first, questions second.', 'If I raise my hand, you stop where you are.'],
    warehouse: ['Good shoes and open eyes, that is all I ask.', 'If something beeps behind you, step aside first and look later.'],
    dock: ['Stay where the drivers can see you.', 'When a truck backs in, nobody talks and everybody looks.'],
    lot: ['Stay where the drivers can see you.', 'The cars are quiet these days, so look before you step.'],
    garage: ['Hands in your pockets until I say so.', 'If you hear me swear, it was a bolt, not you.'],
    store: ['If a shopper walks up, they come before you and me.', 'Out here we smile first and talk about it later.'],
    engineering: ['If I stare at the screen and say nothing, I am not ignoring you.', 'Stop me when I use a word you do not know. I will not notice it myself.'],
    studio: ['You may have an opinion in here. Everybody does.', 'Nothing on these boards is finished, so be kind.'],
    legal: ['Whatever names you hear in here stay in here.', 'I choose my words carefully. That is not about you, that is the job.'],
    exec: ['What you hear in this office stays in this office.', 'People will walk in on us. That is how it works up here.']
  };
  var RULE_OFFICE = [
    [/claims/i, ['Behind every file here somebody had a bad day. Keep that in mind.', 'You will hear about water, fire and bent metal all day.']],
    [/underwriting/i, ['Half of this job is saying no politely.', 'You will hear me ask what could go wrong. That is not me being gloomy, that is the job.']],
    [/actuarial/i, ['You will hear the word probably a lot in here.', 'We are the people who ask how often, and how bad.']],
    [/lending|credit/i, ['Everybody who comes to us wants money. My first question is how it comes back.', 'You will hear me ask the same question in ten ways: can they pay it back.']],
    [/payments/i, ['Everything here has a cut-off time, so forgive me if I look at the clock.', 'We only get noticed when something goes wrong.']],
    [/paralegal|intake/i, ['Whatever names you hear in here stay in here.', 'Deadlines come from a court or a client, never from us. So we keep moving.']],
    [/strategy|transformation/i, ['I will say the client, never the name. You will get used to it.', 'If you see a slide with a red circle on it, that is from last night.']],
    [/customer success/i, ['When a customer goes quiet, I get nervous. Now you know what I look at first.', 'I may get a call from a customer. Then you listen and I nod.']],
    [/sales|distribution/i, ['If the phone rings and it is a customer, you wait. Everybody here does.', 'You will hear the word no today. I hear it every day.']],
    [/staffing|people|hr\b|talent/i, ['Some of what I look at is about people, so now and then I will turn it away from you.', 'If somebody closes the door, we take a walk.']],
    [/freight/i, ['Somewhere a ship is late while we talk.', 'We talk in ports and cut-offs here. Ask when I lose you.']],
    [/finance|billing|contracts/i, ['Ask me anything, only not on the last two days of the month.', 'You will hear me say that a number does not tie. That means the day just got longer.']],
    [/planning|supply/i, ['Here everything comes down to what arrives when.', 'I plan for a living, and the plan is wrong by noon. You will see.']]
  ];
  function ruleOf(dept) {
    if (RULE[dept.kind]) return RULE[dept.kind];
    for (var i = 0; i < RULE_OFFICE.length; i++) if (RULE_OFFICE[i][0].test(dept.name || '')) return RULE_OFFICE[i][1];
    return null;
  }
  /* the way back at the end of the tour */
  var BACK = { callcenter: 'the queue', control: 'the wall', trading: 'the prices', branch: 'the counter', ward: 'my beds', clinic: 'the bays', lab: 'the bench', factory: 'the machines', warehouse: 'the aisles', dock: 'the doors', lot: 'the cars', garage: 'the lifts', store: 'the customers', engineering: 'the screens', studio: 'the boards', legal: 'the files' };
  /* verbs that say what a manager decides, and openings that every manager could use */
  var DECIDES = /^(decide|approve|sign|set|spread|rule|check|coach|choose|assign|balance|review|release|plan|take|confirm|clear|unblock|hand)\b/, HOLLOW = /^(run|lead|manage|head|own|direct|supervise|oversee|look after|am (?:responsible|accountable|in charge|the|an? (?:graduate|trainee|intern|student))|answer (?:to|for))\b[^:]{0,60}$/;

  /* ---------------------------------------------------------------------------------------------------- */
  Shadow.buildScript = function (person, world, visit) {
    world = world || OS.world;
    var org = world.org, P = world.people, v = visit || 0, me = person.roleId;
    var V = voice(org.id + ':' + person.roleId + ':' + person.name + ':' + v);
    var first = person.first || String(person.name).split(' ')[0], title = person.title;
    var rawDept = (org.departments || []).filter(function (d) { return d.id === person.deptId; })[0] || null;
    var dept = (world.deptById && world.deptById[person.deptId]) || rawDept || { id: person.deptId, name: '', purpose: '', meetings: [] };
    var mgr = person.managerId != null ? P[person.managerId] : null;
    var reports = (person.reports || []).map(function (id) { return P[id]; }).filter(Boolean);
    var pot = OS.Potential && OS.Potential.get ? OS.Potential.get(org.id, person.roleId) : null;
    var floor = world.floors && world.floors[person.floor];
    var roleCount = world.roles[person.roleId] ? world.roles[person.roleId].people.length : 1;
    var company = org.company || 'this company';
    var hands = false;      // a job done with the hands, not at a screen: "Watch me work" instead of "Show me your screen"
    try { hands = !!(OS.Laptop && OS.Laptop.kindOf && OS.Laptop.kindOf(person, world) === 'hands'); } catch (eK) { hands = false; }
    /* who is talking: a chief, the head of a department, a manager, a beginner, somebody on their feet, a specialist, somebody at a desk */
    var R = person.level === 'exec' ? 'exec' : person.level === 'director' ? 'head' : person.level === 'manager' ? 'mgr' : person.level === 'intern' ? 'new' : hands ? 'hands' : person.level === 'senior' ? 'pro' : 'desk';
    function say(slot, by) { return V.pick(slot, by[R] || by.any); }

    /* words that keep their capital inside a sentence: single-word departments and the products people name */
    var guard = {}, deptWord = {}, common = commonWords(org);
    function product(t) {   // "Guidewire ClaimCenter", "Excel", "nCino": a name. "Board portal": a description
      var w = String(t).split(/[\s,(]+/);
      if (w.length === 1 || /[A-Z0-9]/.test(w[0].slice(1)) || /^[A-Z0-9]/.test(w[1])) guard[w[0]] = 1;
    }
    (org.departments || []).forEach(function (d) { if (d.name && d.name.indexOf(' ') < 0) guard[d.name] = deptWord[d.name] = 1; (d.workflows || []).forEach(function (w) { ((w.ai && w.ai.tools) || []).forEach(product); }); });
    String(company).split(/\s+/).forEach(function (w) { if (!common[w.toLowerCase()]) guard[w] = 1; });
    world.people.forEach(function (q) { (q.tools || []).forEach(product); });
    /* "Handheld scanner (Manhattan Active WM)" is read aloud as "Handheld scanner for Manhattan Active WM" */
    function spoken(t) { return String(t).replace(/\s*\(([^)]*)\)/g, function (m, x) { return /^(pilot|beta|preview)$/i.test(x) ? ', still a ' + x : ' for ' + lc1(x, guard); }); }
    /* a tool in a sentence: descriptions take "the", product names stand alone */
    var TOOLWORD = /^(Action|Length|Ad|Aged|Airline|Calibration|Close|Device|Dictation|Flow|Headcount|Inbound|Integration|Knowledge|Laptop|Minutes|Monitoring|Postmortems|Pricing|Reconciliation|Reconciliations|Record|Roadmap|Tagging|Underwriting|Virtual|Web|Wiring|Applicant|Catastrophe|Claims|Competency|Competitor|Customs|Demurrage|Document|Engineering|Guided|Handheld|Incident|Label|License|Marketing|Navigation|Online|Printed|Project|Register|Remote|Returns|Scale|Shared|Site|Softphone|Sprint|Tablet|Telephony|Throughput|Transport)$/;
    function theTool(t) {
      var bareName = String(t).replace(/\s*\(.*$/, ''), w = bareName.split(' '), head = bareName.replace(/ (?:in|with|for|by|of|over|from|on) .*$/, '').split(' ');
      if (/^(Softphone|Pager|Microscope|Runbooks|Phone|Register|Terminal)$/.test(bareName)) return 'the ' + bareName.toLowerCase();
      /* "Desk phone", "Parts catalog", "Action tracker in Excel": a description, not a product */
      if ((head.length > 1 || (w.length > 1 && TOOLWORD.test(w[0]))) && !/^(Linear|Swift|Word|Teams|Epic|Harvey|Notion|Slack|Loop|Raft|Highway|Gong|Ramp|Clay|Front)$/.test(w[0]) && (TOOLWORD.test(w[0]) || /^[A-Z][a-z]*(?:-[a-z]+)+$/.test(w[0]) || (!guard[w[0]] && !PROPER[w[0]] && /^[A-Z][a-z]+$/.test(w[0]) && common[w[0].toLowerCase()])) && !/[A-Z0-9]/.test(head.slice(1).join('')))
        return (/(messaging|analytics|search|monitoring|access|software|scheduling|reporting|triage)$/.test(head[head.length - 1]) ? '' : 'the ') + bareName.charAt(0).toLowerCase() + bareName.slice(1);
      var kind = /^(screen|portal|dashboard|system|queue|viewer|machine|tablet|checklist|calendar|board|tool|app|console|terminal|scanner|workbench|library|database|inbox|tracker|planner|register|log|folder|drive|site|model|workbook|sheet|spreadsheet|templates|files|reports|report|lookup|softphone|handheld|intake|module|platform|workspace|notebook|editor|feed|map|monitor|panel|list|schedule|plan|scorecards|station|unit|reader|printer|radio|display|cabinet|calculator|roster|chart|wallboard|template|builder|center|roadmap|forecast|guide|ranking|sample|room|microphone|assistant|clearinghouse|view|pipeline|environment|helpdesk|base)$/;
      if (w.length < 2 || !(kind.test(w[w.length - 1]) || kind.test(head[head.length - 1])) || /^(PowerPoint|Word|Excel|Outlook|Teams) with /.test(bareName)) return spoken(t);
      var plain = TOOLWORD.test(w[0]) || !guard[w[0]] && !PROPER[w[0]] && /^[A-Z][a-z]+$/.test(w[0]) && common[w[0].toLowerCase()] && !/[A-Z0-9]/.test(w.slice(1).join(''));
      return 'the ' + (plain ? bareName.charAt(0).toLowerCase() + bareName.slice(1) : bareName);
    }
    /* "Claims with missing values" -> "claims with missing values", but "Claims approves" (the department) stays */
    function L(s) { var m = /^([A-Z][a-z]+) ([a-z]+)\b/.exec(s); return m && deptWord[m[1]] && !FROM3[m[2]] && !LEX[m[2]] && !/^(and|or|is|are|has|can|will|must|does)$/.test(m[2]) ? s.charAt(0).toLowerCase() + s.slice(1) : lc1(s, guard); }
    function theDept(name) { return /\b(Office|Center|Centre|Department|Ward|Store|Tower|Committee|Branch|Counter|Workshop|Practice|Desk)$/.test(name) ? 'the ' + name : name; }
    function floorWords(idx) { var f = world.floors[idx]; return !f ? 'another floor' : f.label === 'G' ? 'the ground floor' : 'floor ' + f.label; }
    function task(k) {
      var ts = person.tasks || []; if (!ts.length) return '';
      var r = V.rng('task' + k), plain = ts.filter(function (t) { return t.indexOf('{') < 0; }), pool = plain.length > k ? plain : ts;
      var t = pool[(OS.hash(org.id + person.roleId) + k * 7 + (person.seed || 0)) % pool.length];
      return lcv(noEnd(OS.fillTask ? OS.fillTask(t, r) : t)).replace(/\b([a-z]+) \1-(?=\d)/i, '$1 ');       // "bug BUG-80941"
    }

    /* ---- the people and parties around this person ---- */
    function entity(ref) { return world.entity(ref); }
    /* the people this person really exchanges documents with, one for every role or party */
    var real = {};
    (world.flows || []).forEach(function (f) {
      if (f.fromId === person.id && real[f.toRef] == null) real[f.toRef] = f.toId;
      else if (f.toId === person.id && real[f.fromRef] == null) real[f.fromRef] = f.fromId;
    });
    /* someone holding a role, the way this person would point at them */
    function holder(ref) {
      var ent = entity(ref), ids = (ent.people || []).filter(function (id) { return id !== person.id && P[id]; });
      if (!ids.length) return null;
      if (mgr && mgr.roleId === ref) return mgr;
      var mine = reports.filter(function (q) { return q.roleId === ref; }); if (mine.length) return mine.filter(function (q) { return q.id === real[ref]; })[0] || mine[0];
      if (real[ref] != null && P[real[ref]] && P[real[ref]].roleId === ref) return P[real[ref]];
      var team = ids.filter(function (id) { return P[id].managerId === person.managerId && P[id].floor === person.floor; }); if (team.length) return P[team[0]];
      var near = ids.filter(function (id) { return P[id].floor === person.floor; }); if (near.length) return P[near[(person.seed || 0) % near.length]];
      var inside = ids.filter(function (id) { return P[id].floor >= 0; }); if (inside.length) return P[inside[0]];
      return P[ids[0]];
    }
    /* everybody below this person, at any depth */
    var under = {}, nUnder = 0;
    (function walk(list0) { list0.forEach(function (q) { if (!q || under[q.id]) return; under[q.id] = 1; nUnder++; walk((q.reports || []).map(function (id) { return P[id]; })); }); })(reports);
    function only(roleId) { return !!world.roles[roleId] && world.roles[roleId].people.length === 1; }
    /* A full name, and what I call that person afterwards: the first name, unless I have already spoken of somebody else with the same one */
    function full(q) { var f = q.first || String(q.name).split(' ')[0]; return q.name === f + ' ' + f ? f : q.name; }
    var pend = {}, met = {}, shownOne = false, owner = {}, second = {}; owner[first] = person.id;      // met: who has been introduced in this topic
    function fn(q) {                                                  // "Vasco", and "the other Vasco" once both have been introduced
      var f = q.first || String(q.name).split(' ')[0]; if (owner[f] == null) owner[f] = q.id; if (owner[f] === q.id) return f;
      if (second[f] == null) second[f] = q.id; return second[f] === q.id && met[q.id] ? 'the other ' + f : full(q);
    }
    if (mgr) fn(mgr);
    /* "our Credit Manager" when there is one, "a Senior Claims Adjuster" when there are several */
    function titled(q) { return (only(q.roleId) ? 'our ' : art(q.title) + ' ') + ttl(q.title); }
    /* an outside party: "the repair shop". A hospital's "Inpatient" is a patient to the people who look after them */
    function party(ent) { return 'the ' + lowerName(ent.title).replace(/^inpatient$/, 'patient'); }
    /* " in Underwriting" for a colleague from another department, unless the title already says so */
    function inDept(ent) {
      if (!ent.deptId || ent.deptId === person.deptId || !ent.deptName) return '';
      var tw = String(ent.title).toLowerCase().split(/[\s,]+/), dw = String(ent.deptName).toLowerCase().split(/[\s,]+/);
      var same = dw.some(function (d) { return d.length > 3 && tw.some(function (t) { return t.slice(0, 6) === d.slice(0, 6); }); });
      return same ? '' : ' in ' + theDept(ent.deptName);
    }
    /* Names inside a sentence. The first time in a topic somebody gets a full name and a job, afterwards a first name. END is
       the comma that closes the job title: dropped in front of a full stop, a comma in the middle of a sentence. */
    var END = '\u0001';
    function commas(s) { return String(s).replace(/\u0001(?=\s*[.,;:?]|\s*$)/g, '').replace(/\u0001/g, ','); }
    function known(ref) { var ent = entity(ref); return ent.kind === 'stakeholder' || (ent.kind === 'role' && (ent.people || []).some(function (id) { return id !== person.id; })); }
    function outsider(ref) { return entity(ref).kind === 'stakeholder'; }
    function called(ref) {
      var ent = entity(ref); if (ent.kind === 'stakeholder') return party(ent);
      var h = holder(ref); if (!h) return 'our ' + ttl(ent.title);
      if (met[h.id]) return fn(h);
      met[h.id] = 1;
      if (mgr && h.id === mgr.id) return 'my manager, ' + fn(h) + END;
      fn(h); return full(h) + ', ' + (reports.indexOf(h) >= 0 && !only(h.roleId) ? 'one of my ' + lowerName(plural(h.title)) : titled(h) + inDept(ent)) + END;
    }
    /* a sentence made with that name. When the wording leaves the name out, nobody was introduced */
    function naming(ref, make) {
      var h = holder(ref), was = h && met[h.id], s = make(called(ref));
      if (h && !was && s.indexOf(fn(h)) < 0) met[h.id] = 0;
      return s;
    }
    /* somebody in a hand-off that is not mine: "the policyholder", "a claims intake specialist", "Grace" */
    function other(ref) {
      if (ref === me) return 'me';
      var ent = entity(ref); if (ent.kind === 'stakeholder') return party(ent);
      var h = holder(ref), f1 = h && h.first; if (h && (met[h.id] || (mgr && h.id === mgr.id))) return f1 && owner[f1] === h.id && second[f1] != null && met[second[f1]] ? full(h) : fn(h);      // two Dalias in one topic: the whole name
      return (only(ref) ? 'our ' : art(lowerName(ent.title)) + ' ') + lowerName(ent.title);
    }

    /* ---- what a colleague does, in their own words turned round ---- */
    var told = {};
    var meRe = new RegExp('\\b(with|to|for|from|by|and) (?:the|our) (?:' + [title, ((org.execs || []).filter(function (e) { return e.id === me; })[0] || {}).short].filter(Boolean).map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?=$|[,.;]| and | on | about | before | after )', 'i');
    function toMe(t) { return execMe(roleCount === 1 ? t.replace(meRe, '$1 me') : t); }
    /* "every number the CFO presents" -> "every number I present", "in words the CFO can sign", "for the accountable executive to sign" */
    function execMe(t) {
      if (!person.isExec || !shortTitle0) return t;
      return t.replace(new RegExp('\\bthe ' + shortTitle0 + '(?= (can|will|may|must|has to)\\b)', 'g'), 'I').replace(new RegExp('\\bthe ' + shortTitle0 + ' ([a-z]+s)\\b', 'g'), function (x, v) { return FROM3[v] ? 'I ' + FROM3[v] : x; })
        .replace(new RegExp('\\b' + shortTitle0 + ' (sign-off|approval)\\b', 'g'), 'my $1').replace(/\b(for|to|by) the accountable executive\b/g, '$1 me');
    }
    /* a clause as I would say it of them: the "them" of my manager is "us" when it speaks of people like me. '' when it only makes sense in the first person */
    function turned(q, about, c) {
      if (/\b(I|my|me|mine|myself)\b/.test(c)) return '';
      if (!/\b(them|their|they)\b/.test(c)) return c;
      if (mgr && q.id === mgr.id && shared(plural(title).split(' ').pop(), about) > 0) return c.replace(/\bthem\b/g, 'us').replace(/\btheir\b/g, 'our').replace(/\bthey\b/g, 'we');
      return /^\S+ (them|their)\b/.test(c) || !/[a-z]{3,}s\b.*\b(them|their|they)\b/.test(c) ? '' : c;
    }
    /* the clause of somebody's own description that says most about `hint`. several: said of all people in that role */
    function fact(q, hint, max, several) {
      var raw = (world.roles[q.roleId] || {}).raw || {}, about = raw.about || '', best = null, boss = !!mgr && q.id === mgr.id;
      if (q.roleId === me) return '';
      clausesOf(about).forEach(function (c, i) {
        var key = q.roleId + '|' + c, t = told[key] ? '' : turned(q, about, c), vp = !t ? '' : several ? t.replace(/^am\b/, 'are') : says3(t);
        if (!vp || vp.length > (max || 150)) return;
        if (HOLLOW.test(c)) return;
        var score = shared(c, hint || '') * 2 + (boss && DECIDES.test(c) ? 0.8 : 0) - i * 0.1;
        if (!best || score > best.score) best = { key: key, vp: toMe(vp), score: score };
      });
      if (!best) return '';
      told[best.key] = 1; return best.vp;
    }
    /* one of somebody's tasks, as an activity: "auditing five closed files for payment accuracy" */
    function chore(q, hint, need, tool) {
      var best = null;
      (q.tasks || []).forEach(function (t, i) {
        var key = q.roleId + '|' + t, s = told[key] ? '' : plainTask(t); if (!s || s.length > 110) return;
        var hit = tool ? fitsTool(s, hint) : shared(s, hint || ''), score = hit - i * 0.05; if (hit >= (need || 0) && (!best || score > best.score)) best = { key: key, text: toMe(lcv(s)), score: score };
      });
      if (!best) return '';
      told[best.key] = 1; return best.text;
    }
    /* a sentence about somebody: what they do, or else one of their tasks. n: how I call them */
    function about(q, hint, n) {
      var f = fact(q, hint), c = f || q.roleId === me ? '' : chore(q, hint);
      return f ? uc1(n) + ' ' + f + '.' : c ? choreOf(q, c, n) : '';
    }
    function choreOf(q, c, n) {
      var vp = only(q.roleId) ? says3(taskVP(c)) : '';
      return V.pick('chore', ['Part of ' + n + "'s job is " + c + '.', 'You may well find ' + n + ' ' + c + '.', vp ? uc1(n) + ' is the one who ' + vp + '.' : uc1(c) + ', that is the kind of thing ' + n + ' does.']);
    }
    /* somebody new in the talk, with what they do: "Katya Young, a Nursing Assistant, takes the vital signs." or in two sentences */
    function present(q, where, hint, intro) {
      var f = fact(q, hint), c = f || q.roleId === me ? '' : chore(q, hint), who = full(q) + ', ' + titled(q) + where, one = who + ', ' + f + '.', n;
      var firstOne = !shownOne; shownOne = true;
      fn(q); met[q.id] = 1; n = fn(q);
      if (f && one.length < 200 && !intro) return one;
      return (intro || (firstOne ? V.pick('meet1', ['First there is ', 'I will start with ']) : V.pick('meetq', ['Then there is ', 'And there is ', 'I also work with ']))) + who + '.' + (f ? ' ' + uc1(n) + ' ' + f + '.' : c ? ' ' + choreOf(q, c, n) : '');
    }
    /* a line of somebody's day that names people like me: "Elena ends with the team managers on leakage audit findings" */
    function dayWithMe(q) {
      var w = title.toLowerCase().split(' ').pop(), hit = '';
      (q.day || []).some(function (d) {
        var m = /^(?:Then |After that |Later |In between |Next )?I ([a-z]+ .+)$/.exec(noEnd(d)); if (!m || /\b(I|my|me|mine|myself)\b/.test(m[1]) || m[1].toLowerCase().indexOf(w) < 0 || told[q.roleId + '|' + d]) return false;
        var vp = says3(m[1]); if (!vp || vp.length > 170) return false;
        told[q.roleId + '|' + d] = 1; hit = toMe(vp); return true;
      });
      return hit;
    }

    var shortTitle0 = ((org.execs || []).filter(function (e) { return e.id === me; })[0] || {}).short || '';
    /* ---- one hand-off in a sentence or two, from where I stand. n names the other side ---- */
    var PAPER = /\b(list|sheet|tote|form|report|file|pack|ticket|card|kit|tag|label|samples?|keys|slip|notes?|record|log|folder|letter|memo|statement|invoice|drawings?|chart|binder|certificate|doses|parcel|pallet|manifest|receipt|brief|deck|packet|checklist|roster|spares|parts)$/i;
    var FACE = /^(branch|store|ward|clinic|lot|dock|garage)$/.test(dept.kind || '');                 // people from outside stand in front of us here
    var toldDoc = {};
    /* "hands me", "I send": the verb goes with who speaks and with what is handed over */
    function gives(f, n) {
      var out = outsider(f.ref), a = out ? (FACE ? ['gives', 'gives'] : ['sends', 'sends']) : !PAPER.test(f.doc) ? ['gives', 'sends'] : R === 'hands' ? ['hands', 'brings'] : R === 'exec' || R === 'head' || R === 'mgr' ? ['brings', 'gives'] : ['sends', 'gives'];
      if (R === 'hands' && !out && !PAPER.test(f.doc)) a = ['gives', 'gives'];
      var v = V.pick('verb', [0, 1]) ? a[0] : a[1];
      if (f.out) v = v === 'brings' && R !== 'hands' ? 'send' : v.slice(0, -1);
      return f.out ? 'I ' + v + ' ' + n + ' the ' + L(f.doc) : uc1(n) + ' ' + v + ' me the ' + L(f.doc);
    }
    /* the sentence behind "Asks...", "Tells the department head...": whoever is addressed becomes "me" or the name I use. '' when it is no such sentence */
    var meNoun = lowerName(title).split(' ').pop(), meIn = new RegExp('\\b(?:the|an?) ((?:[a-z]+ ){0,2}?)' + meNoun + "('s)?(?![a-z-])", 'i');
    /* "supervises, checks and signs the file" said of myself: "supervise, check and sign the file" */
    function iForm(t) {
      var w = t.split(' ');
      return w.map(function (x, i) {
        var b = bare(x), v = FROM3[b], prev = i ? w[i - 1] : '', next = bare(w[i + 1]);
        if (!v || (i && !/,$/.test(prev) && !/^(and|or|then|but)$/.test(prev))) return x;
        return !i || LEX[v] === 2 || !next || /[,.;]$/.test(x) || !PREP.test(next) ? v + x.slice(b.length) : x;
      }).join(' ');
    }
    /* A text that names my job from outside, said by me: "narratives the partner wants" -> "narratives I want", "for the partner to sign" -> "for me to sign" */
    function asMe(t, otherTitle) {
      t = execMe(t);
      if (otherTitle && lowerName(otherTitle).split(' ').pop() === meNoun) return t;
      return t.split('. ').map(function (s) {
        var m = meIn.exec(s); if (!m || (m[1] && !nameFits(m[1] + meNoun, title))) return s;
        var head = s.slice(0, m.index), rest = s.slice(m.index + m[0].length), prep = /\b(by|to|for|with|from)\s$/.test(head), next = (/^ ([a-z]+)/.exec(rest) || [])[1] || '';
        if (m[2]) return head + 'my' + rest;
        if (prep && /^, who /.test(rest)) return head + 'me, and I ' + iForm(rest.slice(6));
        if (prep) return !rest || /^[,;:.]/.test(rest) || /^(to|and|or|for|with|in|on|at|before|after|when|against|as)$/.test(next) ? head + 'me' + rest : s;
        return FROM3[next] || /^(can|cannot|will|may|must)$/.test(next) ? head + 'I ' + iForm(rest.slice(1)) : s;
      }).join('. ');
    }
    var ADDRESSED = /^(Asks|Tells|Instructs|Notifies|Invites) (?!for\b|whether\b|if\b|which\b|what\b|how\b|when\b|to\b|that\b|why\b|where\b|who\b)((?:(?:the|a|an) )?[A-Za-z-]+(?: [a-z'-]+){0,5}?) (to|not to|for|that|whether|which|what|how|when|where|who|from which|the|a|an|its) (.+)$/;
    var PERSON = [[/^physician$/, /hospitalist|physician|surgeon|doctor/i], [/^lawyer$/, /associate|partner|attorney|counsel/i], [/^first responder$/, /reliability/i], [/^MLRO$/, /risk/i], [/^practice head$/, /head/i], [/^manager$/, /charge nurse|manager|head/i], [/^(ward|emergency) nurse$/, /nurse/i]];
    function isTitle(phrase, t) { return nameFits(phrase, t) || PERSON.some(function (x) { return x[0].test(phrase) && x[1].test(t); }); }
    function spokenWhat(f, w, k, n) {
      var N = uc1(n), them = f.out ? n : 'me', m = ADDRESSED.exec(w), s, there = entity(f.ref).title;
      if (m) return (f.out ? 'I ' + FROM3[lcv(m[1])] : N + ' ' + lcv(m[1])) + ' ' + them + ' ' + m[3] + ' ' + (/ team$|^[a-z]+$/i.test(m[2]) && / team$/i.test(m[2]) ? m[4].replace(/^its\b/, f.out ? 'their' : 'our') : m[4]);
      if (/^Asks (whether|if|for|which|what|how|why|when|where|who)\b/.test(w)) return (f.out ? 'I ask ' : N + ' asks ') + them + ' ' + w.slice(5);
      if ((m = /^Reports (that .+)$/.exec(w)) && k === 'does') return (f.out ? 'I tell ' : N + ' tells ') + them + ' ' + m[1];      // told to somebody, not reported
      if (k === 'does') { s = f.out ? says1(lcv(w)) : lcv(w); return !s ? '' : (f.out ? 'I ' : N + ' ') + s; }
      if (k === 'asks') return (f.out ? 'I tell ' : N + ' tells ') + them + ' ' + L(w);
      /* "The emergency nurse tells the ward nurse what was done": the two of them are the one who sends it and the one who gets it */
      if ((k === 'sentence' || k === 'loose') && !outsider(f.ref) && (m = /^(?:The|A|An) ((?:[A-Za-z]+ ){0,2}?[A-Za-z]+) (cannot|has|[a-z]+s) (.+)$/.exec(w)) && isTitle(m[1], f.out ? person.title : there)) {
        var rest = m[3].replace(/^(?:the|a|an) ((?:[a-z]+ )?[a-z]+) (?=what|which|whether|that|to|how|when)/, function (all, x) { return isTitle(x, f.out ? there : person.title) ? them + ' ' : all; });
        s = m[2] + ' ' + rest; if (f.out) s = says1(s); if (s) return (f.out ? 'I ' : N + ' ') + s;
      }
      return '';
    }
    function pass(f, n, again) {
      var D = 'the ' + L(f.doc), many = isMany(f.doc), k = kindOfWhat(noEnd(f.what)), w = asMe(noEnd(f.what), entity(f.ref).title), N = uc1(n), them = many ? 'Those are ' : 'That is ', be = many ? ' are' : ' is', key = f.doc + '|' + f.ref + (f.out ? '>' : '<');
      if (k === 'loose' && w.toLowerCase().indexOf('the ' + lowerName(entity(f.ref).title)) === 0) k = 'sentence';      // "The repair shop prices parts and labor"
      if (k === 'loose' && /^(The|A|An) \S+ \S+s\b/.test(w) && spokenWhat(f, w, k, n)) k = 'sentence';
      if (again || toldDoc[key]) return clause(f, n, w, k) + '.';
      toldDoc[key] = 1;
      var own = spokenWhat(f, w, k, n), echo = shared(w.split(' ')[0], f.doc) > 0, art0 = /^(The|A|An) /.test(w);
      function join(head) { return head + (k === 'loose' || w.indexOf(': ') > 0 || (head + w).length > 205 ? '. ' + uc1(w) : ': ' + L(w)) + '.'; }
      if (own) {
        if (k === 'does' && f.out && !ADDRESSED.test(w) && !/^(Asks|Reports) /.test(w) && !outsider(f.ref) && shared(entity(f.ref).title, w) <= 0) return V.pick('outDoes', [own + '. ' + N + ' gets that from me as ' + D + '.', 'With ' + D + ' ' + own + '. It goes to ' + n + '.', N + ' gets ' + D + ' from me. In ' + (many ? 'them' : 'it') + ' ' + own + '.']);
        return V.pick(f.out ? 'ownOut' : 'ownIn', [own + '. ' + them + D + '.', 'With ' + D + (f.out ? ' ' : ', ') + (f.out ? own : lcn(own, n)) + '.', uc1(D) + be + ' how ' + (f.out ? own : lcn(own, n)) + '.'].slice(0, echo || k === 'sentence' ? 1 : 3));
      }
      if (k === 'does') return N + ' gets ' + D + ' from me. ' + (many ? 'They ' : 'It ') + lcv(w) + '.';
      if (k === 'it') return gives(f, n) + '. ' + (many ? 'They ' + says1(lcv(w)) : 'It ' + lcv(w)) + '.';
      if (k === 'sentence') return uc1(w) + '. ' + (f.out ? V.pick('outSaid', [N + ' hears that from me, in ' + D + '.', N + ' gets that from me as ' + D + '.'])
        : outsider(f.ref) ? V.pick('inSaid', ['That reaches me as ' + D + '.', 'I get that as ' + D + '.', 'For me that is ' + D + '.']) : V.pick('inSaid2', ['I hear it from ' + n + ', in ' + D + '.', 'I get that from ' + n + ' as ' + D + '.']));
      var g = gives(f, n), a = join(g), b = art0 && k !== 'loose' && w.indexOf(': ') < 0 ? g + '. ' + them + L(w) + '.' : a;
      if (f.out) return V.pick('outThing', [a, join(N + ' gets ' + D + ' from me'), b, R === 'exec' || R === 'head' ? a : join('What ' + n + ' needs from me is ' + D)].slice(0, many ? 3 : 4));
      return V.pick('inThing', [a, R === 'exec' ? join('What reaches me from ' + n + ' is ' + D) : join('From ' + n + ' I get ' + D), b, join(uc1(D) + (many ? ' come' : ' comes') + ' from ' + n)].slice(0, 4));
    }
    function gives0(f, n) { return new RegExp('^(?:I [a-z]+ ' + esc0(n) + '|' + esc0(uc1(n)) + ' [a-z]+ me) the ' + esc0(L(f.doc))); }
    function esc0(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    /* the same in the middle of a sentence: "the insurer asks me ..." */
    function lcn(s, n) { return n + s.slice(n.length); }
    /* the short form, for what has been explained before: "I ask Katya whether the policy was in force", "Vasco hands me the pick list" */
    function clause(f, n, w, k, more) {
      k = k || kindOfWhat(noEnd(f.what)); w = w || asMe(noEnd(f.what), entity(f.ref).title);
      var s = w.length < 100 && w.indexOf(': ') < 0 ? spokenWhat(f, w, k, n) : '';
      return s || gives(f, n) + (more && k === 'thing' && w.length < 85 && w.indexOf(': ') < 0 ? ': ' + L(w) : '');
    }
    /* is there more to say of it than that it changes hands? */
    function speaksOf(f) { var w = noEnd(f.what); return w.length < 100 && w.indexOf(': ') < 0 && !!spokenWhat(f, w, kindOfWhat(w), 'x'); }
    /* everything that passes between me and one side, short: "I ask Katya whether the policy was in force, and the coverage confirmation comes back." */
    function between(c, n, short) {
      short = short || n;
      var fl = c.flows, a = fl[0], b = fl.filter(function (f) { return f.out !== a.out; })[0], rest, s;
      if (!toldDoc[a.doc + '|' + a.ref + (a.out ? '>' : '<')]) s = pass(a, n);
      else if (!b) s = speaksOf(a) ? clause(a, n) + '.' : clause(a, n, null, null, true).replace(gives0(a, n), function (x) { return V.pick('one', a.out ? ['What ' + n + ' gets from me is the ' + L(a.doc), 'I am the one who gives ' + n + ' the ' + L(a.doc), x] : ['What I get from ' + n + ' is the ' + L(a.doc), 'It is ' + n + ' who gives me the ' + L(a.doc), x]); }) + '.';
      else if (a.wf === b.wf) {
        if (b.k < a.k) { s = a; a = b; b = s; }
        s = clause(a, n) + (a.out ? ', and the ' + L(b.doc) + (isMany(b.doc) ? ' come' : ' comes') + ' back.' : ', and the ' + L(b.doc) + (isMany(b.doc) ? ' go' : ' goes') + ' back to ' + short + '.');
      } else s = clause(a, n) + '. And ' + (b.out ? clause(b, short) : lcn(uc1(clause(b, short)), short)) + '.';
      rest = fl.filter(function (f) { return s.indexOf(L(f.doc)) < 0 && f !== a && f !== b; });
      if (rest.length) s += ' ' + V.pick('also', ['Also between us: ', 'There is more between us: ', 'And then there is ', 'Not to forget ']) + list(rest.slice(0, 3).map(function (f) { return 'the ' + L(f.doc); })) + '.';
      return s;
    }
    /* somebody else's hand-off, before or after mine: "the policyholder asks a claims intake specialist for ...", no full stop */
    function passes(f) {
      var a = other(f.from), b = other(f.to), w = noEnd(f.what), k = kindOfWhat(w);
      if (k === 'asks' && w.length < 110) return a + ' tells ' + b + ' ' + L(w);
      var ad = ADDRESSED.exec(w); if (ad && w.length < 120) return a + ' ' + lcv(ad[1]) + ' ' + b + ' ' + ad[3] + ' ' + ad[4];
      if (k === 'does' && w.length < 120 && /^Reports that /.test(w)) return a + ' tells ' + b + ' ' + w.slice(8);
      if (k === 'does' && w.length < 120) return a + ' ' + (/^Asks (whether|if|for|which|what|how|why|when|where|who)\b/.test(w) ? 'asks ' + b + ' ' + w.slice(5) : lcv(w));
      if (k === 'sentence' && w.length < 120 && outsider(f.from)) return L(w);
      return a + ' gives ' + b + ' the ' + L(f.doc);
    }

    /* ---- workflows this person can talk about, worst bottleneck first ---- */
    /* Who does the steps: the role the weekly saving is counted for ("about 12 hours per adjuster"), one entry for every
       role named. Empty when the data names nobody ("across the executive office"). */
    function doersOf(wf, deptId) {
      var m = /\b(?:per|for the|for each)\s+(.+)$/i.exec(String((wf.saving && wf.saving.perWeek) || '')), out = [];
      if (m) m[1].split(/,| who | in | during | before | while | on | for | at | when | plus | so | every | each /)[0].split(/\s+and\s+/).forEach(function (alt) {
        alt = alt.replace(/^\d+\s+per\s+/, '');
        var fit = Object.keys(world.roles).filter(function (id) { return !world.roles[id].stakeholder && nameFits(alt, world.roles[id].title); });
        var own = fit.filter(function (id) { return world.roles[id].deptId === deptId; }); if (own.length) fit = own;
        var low = fit.filter(function (id) { return world.roles[id].levelIdx > 2; }); if (low.length) fit = low;
        if (fit.length) out.push({ one: alt, ids: fit, people: [].concat.apply([], fit.map(function (id) { return world.roles[id].people; })) });
      });
      return out;
    }
    function entry(wf, d, role, hours, pct) {
      var doers = doersOf(wf, d.id), all = [].concat.apply([], doers.map(function (x) { return x.people; })), own = d.id === person.deptId, boss = d.exec === person.roleId;
      var does = doers.some(function (x) { return x.ids.indexOf(me) >= 0; }), mineToo = all.filter(function (id) { return under[id]; });
      var fl = []; (wf.flows || []).forEach(function (f, k) {
        if ((f.from === me) === (f.to === me)) return;
        var out = f.from === me, ref = out ? f.to : f.from; if (known(ref)) fl.push({ k: k, doc: f.doc, what: f.what, out: out, ref: ref });
      });
      return { wf: wf, id: wf.id, name: wf.name, label: L(wf.name), chip: wf.name, deptId: d.id, deptKind: d.kind || '', deptName: d.name || '', hours: hours, pct: pct, flows: fl, doers: doers, crew: all, mine: mineToo,
        rel: does ? 'mine' : own ? (role === 'does' ? 'ours' : 'near') : boss ? 'oversee' : 'theirs',
        /* where I stand: I do it, my people do it, I run the department above it, I am one link in it, it happens beside me, or I only touch it */
        stand: does ? 'doer' : person.isExec && !own ? (boss || mineToo.length ? 'exec' : 'touch') : own || mineToo.length ? (person.isHead || mineToo.length ? 'boss' : fl.length ? 'link' : 'near') : 'touch',
        saves: hours > 0 ? fmtNum(hours) + ' h a week' : pct ? pct + '% faster' : '' };
    }
    var wfs = workflowsOf(org, person.roleId).filter(function (it) { return !world.workflows || world.workflows[it.wf.id]; }).map(function (it) {
      return entry(it.wf, (org.departments || []).filter(function (x) { return x.id === it.deptId; })[0] || {}, it.role, it.hours || savedHours(it.wf), it.pct || 0);
    });
    var relRank = { mine: 0, ours: 1, near: 2, oversee: 2, theirs: 3 };
    wfs = wfs.map(function (w, k) { w.k = k; return w; }).sort(function (a, b) { return relRank[a.rel] - relRank[b.rel] || b.hours - a.hours || a.k - b.k; });
    if (!wfs.length) {
      (org.departments || []).forEach(function (d) {
        if (d.exec !== person.roleId && !(person.isExec && person.id === world.topId)) return;
        (d.workflows || []).forEach(function (wf) { if (!world.workflows || world.workflows[wf.id]) wfs.push(entry(wf, d, 'near', savedHours(wf), wf.saving ? wf.saving.pct : 0)); });
      });
      wfs.sort(function (a, b) { return (a.rel === b.rel ? 0 : a.rel === 'oversee' ? -1 : 1) || b.hours - a.hours || b.pct - a.pct; });
      wfs = wfs.slice(0, 5);
    }
    function names(list0, max) { var a = list0.slice(0, max || 3).map(function (w) { return w.label; }); if (list0.length > a.length) a.push(num(list0.length - a.length) + ' more'); return list(a); }
    /* the people who do the steps, as I would call them: "my adjusters", "the investigators", "Zara", "they". many: plural verbs */
    function crewOf(w) {
      /* one person does it: introduced where the name is really said (see add), afterwards only the first name */
      if (w.crew.length === 1 && w.crew[0] !== person.id) { var r = P[w.crew[0]]; return { get s() { if (met[r.id]) return fn(r); var x = called(r.roleId); if (!mgr || r.id !== mgr.id) { met[r.id] = 0; pend[r.id] = full(r); } return x; }, get they() { return met[r.id] ? fn(r) : this.s; }, many: false }; }
      if (!w.crew.length) return { s: w.deptId === person.deptId ? 'my colleagues' : 'they', they: 'they', many: true };
      return { s: ((w.stand === 'boss' && w.mine.length) || w.mine.length === w.crew.length ? 'my ' : 'the ') + w.doers.filter(function (x) { return x.people.length; }).map(function (x) { return x.people.length > 1 ? plural(x.one) : x.one; }).join(' and '), they: 'they', many: true };
    }

    /* ---- who this person exchanges documents with, over every workflow: my own work counts most, then my department's ---- */
    var tally = {}, order = 0;
    (org.departments || []).forEach(function (d) {
      if (world.deptById && !world.deptById[d.id]) return;
      (d.workflows || []).forEach(function (wf) {
        var mineWf = wfs.filter(function (w) { return w.id === wf.id; })[0], weight = !mineWf ? 1 : { doer: 4, link: 3, boss: 3, exec: 2, near: 2, touch: 1 }[mineWf.stand];
        (wf.flows || []).forEach(function (f, k) {
          var out = f.from === me; if (out === (f.to === me)) return;
          var ref = out ? f.to : f.from; if (!known(ref)) return;
          var t = tally[ref] || (tally[ref] = { ref: ref, n: 0, w: 0, first: order++, flows: [] });
          t.n++; t.w += weight; if (!t.flows.some(function (x) { return x.doc === f.doc; })) t.flows.push({ doc: f.doc, what: f.what, out: out, ref: ref, w: weight, wf: wf.id, k: k });
        });
      });
    });
    var contacts = Object.keys(tally).map(function (k) { var t = tally[k]; t.ent = entity(t.ref); t.out = t.ent.kind === 'stakeholder'; t.who = t.out ? null : holder(t.ref); t.flows.sort(function (a, b) { return b.w - a.w; }); return t; });
    contacts.sort(function (a, b) { return b.w - a.w || a.first - b.first; });
    var inside = contacts.filter(function (t) { return !t.out && t.who; }), outside = contacts.filter(function (t) { return t.out; });
    function docsOf(t) { return t.flows.map(function (f) { return f.doc + ' ' + f.what; }).join(' '); }
    function isMgr(q) { return !!mgr && q.id === mgr.id; }
    function isRep(q) { return reports.indexOf(q) >= 0; }

    /* ---- the stops of the tour: a colleague I hand things to or get things from, then my manager or somebody of my team ---- */
    var places = { peer: null, lead: null, room: null };
    var onFloor = function (q) { return !!q && q.floor === person.floor && q.id !== person.id; };
    var peerT = null, peer = null, peerFar = null, visitorT = null, visitor = null, lead = null, leadKind = '';
    var here = inside.filter(function (t) { return onFloor(t.who); });
    if (outside.length && (!inside.length || outside[0].w > inside[0].w)) {
      var sh = world.stakeholderById && world.stakeholderById[outside[0].ref];
      var guests = sh ? sh.visitorIds.filter(function (id) { return P[id] && P[id].floor === person.floor; }) : [];
      if (guests.length) { visitorT = outside[0]; visitor = P[guests[0]]; }
    }
    peerT = here.filter(function (t) { return !isMgr(t.who); })[0] || here[0] || null; if (peerT) peer = peerT.who;
    if (!peer && inside.length) peerFar = inside.filter(function (t) { return t.who.floor >= 0 && !isMgr(t.who); })[0] || null;
    if (!peer && !visitor) {   // nobody on this floor to exchange anything with: the nearest teammate will do
      var mates = (floor ? floor.staff : []).map(function (id) { return P[id]; }).filter(function (q) { return onFloor(q) && q.managerId === person.managerId && !isMgr(q); });
      if (mates.length) peer = mates.filter(function (q) { return q.roleId !== me; })[0] || mates[(person.seed || 0) % mates.length];
    }
    if (mgr && onFloor(mgr) && (!peer || peer.id !== mgr.id) && (!reports.length || (peer && isRep(peer)))) { lead = mgr; leadKind = 'mgr'; }
    if (!lead) {
      var teamHere = reports.filter(function (q) { return onFloor(q) && (!peer || q.id !== peer.id); });
      lead = teamHere.filter(function (q) { return inside.some(function (t) { return t.ref === q.roleId; }) && (!peer || q.roleId !== peer.roleId); })[0] || teamHere.filter(function (q) { return !peer || q.roleId !== peer.roleId; })[0] || teamHere[0] || null;
      if (lead) leadKind = 'team'; else if (mgr && onFloor(mgr) && (!peer || peer.id !== mgr.id)) { lead = mgr; leadKind = 'mgr'; }
    }
    places.peer = visitor ? visitor.id : peer ? peer.id : null;
    places.lead = lead ? lead.id : null;

    /* ---- building blocks ---- */
    function topic(id, label, kicker) { met = {}; pend = {}; shownOne = false; return { id: id, label: label, kicker: kicker, auto: [], ask: [], beats: [], resume: '', sections: {} }; }
    function B(text, o) {
      var parts = pack(clean(commas(text)), 210), out = [];
      parts.forEach(function (t, i) {
        var b = { text: t };
        if (o) for (var k in o) b[k] = o[k];
        if (i > 0 && b.walk) b.walk = false;
        out.push(b);
      });
      return out;
    }
    var said = {};
    function add(t, text, o) {
      if (!text) return;
      text = execMe(text);
      B(text, o).forEach(function (b) {
        if (said[b.text] && b.n == null) return;                       // a step of a workflow is always told, everything else only once
        said[b.text] = 1;
        for (var id in pend) if (b.text.indexOf(pend[id]) >= 0) { met[id] = 1; delete pend[id]; }
        if (b.sec && t.sections[b.sec] == null) t.sections[b.sec] = t.beats.length;
        t.beats.push(b);
      });
    }
    function opener(t, auto, ask) { t.auto = auto ? B(auto) : []; t.ask = ask ? B(ask) : []; }

    var T = {}, saidBasis = {};
    var shortTitle = ((org.execs || []).filter(function (e) { return e.id === person.roleId; })[0] || {}).short || '';
    /* how many people hold each job in a list of people: "six claims adjusters, three senior claims adjusters and two others" */
    function rollWithMe(ids) {
      var same = ids.filter(function (id) { return id !== person.id && P[id].roleId === me; }).length, rest = ids.filter(function (id) { return P[id].roleId !== me; }).map(function (id) { return P[id]; });
      var kinds = rest.filter(function (q, i) { return rest.findIndex(function (o) { return o.roleId === q.roleId; }) === i; }).length;
      return (same ? 'me and ' + (same === 1 ? 'one other ' + lowerName(title) : num(same) + ' other ' + lowerName(plural(title))) : 'me') + (rest.length ? (kinds > 1 ? ', ' : / and /.test(roll(rest)) ? ', and ' : ' and ') + roll(rest) : '');
    }
    function roll(list0, max, byRank) {
      var by = {}, keys = [], rest = 0;
      list0.forEach(function (q) { if (!by[q.roleId]) { by[q.roleId] = []; keys.push(q.roleId); } by[q.roleId].push(q); });
      keys.sort(function (a, b) { return byRank ? by[a][0].levelIdx - by[b][0].levelIdx : by[b].length - by[a].length; });
      var shown = keys.slice(0, max || 3).map(function (k) { var n = by[k].length, name = by[k][0].title; return n === 1 ? (only(k) ? 'the' : art(name)) + ' ' + lowerName(name) : num(n) + (k === me ? ' other ' : ' ') + lowerName(plural(name)); });
      keys.slice(max || 3).forEach(function (k) { rest += by[k].length; });
      if (rest) shown.push(rest === 1 ? 'one other' : num(rest) + ' others');
      return list(shown);
    }

    /* The topics are written in the order in which they are played, so that a person is introduced where the name falls first
       and a document is explained where it comes up first. */
    var WRITE = {};
    /* =============================== intro =============================== */
    WRITE.intro = function () {
      var t = (T.intro = topic('intro', 'Who are you?', 'Introduction'));
      var hello = say('hi', {
        exec: ['Welcome. I am ' + person.name + '.', 'Good to meet you. I am ' + person.name + '.', 'Come in. I am ' + person.name + ', and for a while my job is yours to watch.'],
        head: ['Welcome. I am ' + person.name + '.', 'Good to meet you. I am ' + person.name + '.', 'Come in. I am ' + person.name + '. Ask me anything, I will answer what I can.'],
        mgr: ['Hello, I am ' + person.name + '. You are with me today, so you will hear a lot of questions.', 'Hi, I am ' + first + '. Stay close, people stop me all the time.', 'Good, you found me. I am ' + first + '.'],
        pro: ['Hello, I am ' + person.name + '. I hear you are following me around for a while.', 'Hi, I am ' + first + '. Ask me anything while we go.', 'Welcome. I am ' + first + '. I will show you the job from the inside.'],
        desk: ['Hi, I am ' + first + '. So you are my shadow today.', 'Hello, I am ' + person.name + '. I hear you are following me around for a while.', 'Good, you found me. I am ' + first + '.', 'Hi there, I am ' + first + '. Ask me anything while we go.'],
        hands: ['Hi, I am ' + first + '. Stay next to me and we will be fine.', 'Hello, I am ' + first + '. So you are my shadow today. I hope you have good shoes.', 'Hi there, I am ' + first + '. I talk while I work, so keep up.'],
        'new': ['Hi, I am ' + first + '. I am still learning this job myself, so you get the honest version.', 'Hello, I am ' + first + '. You picked the beginner to shadow, so you will see the job the way a beginner does.']
      });
      var role = roleCount === 1
        ? (person.isExec ? 'I am the ' + ttl(title) + ' of ' + company + '.' : V.pick('role1', ['I am the ' + ttl(title) + ' here at ' + company + '.', 'I am the ' + ttl(title) + ', the only one at ' + company + '.']))
        : V.pick('role', ['I am one of the ' + num(roleCount) + ' ' + plural(ttl(title)) + ' at ' + company + '.', 'I work at ' + company + ' as ' + art(title) + ' ' + ttl(title) + ', one of ' + num(roleCount) + '.', 'I am ' + art(title) + ' ' + ttl(title) + ' here at ' + company + '. There are ' + num(roleCount) + ' of us.']);
      add(t, hello + ' ' + role);
      var rules = ruleOf(dept); if (rules) add(t, V.pick('rule', rules.concat([''])));
      if (person.about) add(t, sent(person.about));
      else { var c0 = chore(person), c1 = chore(person); if (c0) add(t, 'In practice that means ' + list([c0, c1]) + '.'); }
      if (dept.name && dept.purpose) {
        var DN = theDept(dept.name), we = sent(weDo(dept.purpose));
        add(t, person.isHead ? V.pick('depth', ['I run ' + DN + '. ' + we, 'I am responsible for ' + DN + '. ' + we]) : person.isExec ? V.pick('deptx', ['This is ' + DN + '. ' + we, 'You are in ' + DN + '. ' + we])
          : V.pick('dept', ['I work in ' + DN + '. ' + we, 'My department is ' + DN + '. ' + we, 'This is ' + DN + '. ' + we]));
      }
      if (person.isExec) {
        var lands = (world.depts || []).filter(function (d) { return d.exec === person.roleId && d.id !== person.deptId; }).map(function (d) { return d.name; });
        if (lands.length === 1) add(t, V.pick('exd1', ['One department reports to me, ' + theDept(lands[0]) + '.', 'What I answer for is ' + theDept(lands[0]) + '.']));
        else if (lands.length > 1) add(t, uc1(num(lands.length)) + ' departments report to me: ' + list(lands) + '.');
      }
      /* above me: not just a name, but what that person decides */
      var m = '';
      if (!mgr) m = V.pick('top', ['Nobody in this building is above me.', 'I am at the top of the chart, so there is nobody above me in this building.']);
      else if (mgr.roleId === me) m = 'I report to ' + full(mgr) + ', who does the same job as I do and leads our group of ' + num(mgr.reports.length) + '.';
      else m = (R === 'exec' && mgr.managerId == null ? 'There is one person above me, ' + full(mgr) + ', ' + titled(mgr) + '.'
        : say('boss', { hands: ['My boss is ' + full(mgr) + ', ' + titled(mgr) + '.', 'The one who tells me where to go is ' + full(mgr) + ', ' + titled(mgr) + '.'], 'new': ['I report to ' + full(mgr) + ', ' + titled(mgr) + '.', 'When I do not know, I ask ' + full(mgr) + ', ' + titled(mgr) + ', my manager.'],
          any: ['I report to ' + full(mgr) + ', ' + titled(mgr) + '.', (/partner|counsel|principal|attorney/i.test(title) ? 'I answer to ' : 'My manager is ') + full(mgr) + ', ' + titled(mgr) + '.'] })) + ' ' + (met[mgr.id] = 1, about(mgr, title + ' ' + (person.tasks || []).join(' '), fn(mgr)));
      if (mgr) met[mgr.id] = 1;
      add(t, m);
      /* below me, or beside me */
      var n = reports.length;
      if (n > 1) add(t, person.isLead && reports.every(function (q) { return q.roleId === me; }) ? 'I lead a group of ' + num(n) + ', all of them ' + lowerName(plural(title)) + ' like me.'
        : (reports.every(function (q) { return q.roleId === reports[0].roleId; }) ? uc1(num(n)) + ' ' + lowerName(plural(reports[0].title)) + ' report to me directly.' : uc1(num(n)) + ' people report to me directly: ' + roll(reports) + '.') + (nUnder > n + 2 ? ' ' + V.pick('reptot', ['Counting their teams, I am responsible for ' + nUnder + ' people.', 'With the people under them, that makes ' + nUnder + '.']) : ''));
      else if (n === 1) add(t, 'One person reports to me, ' + full(reports[0]) + ', ' + titled(reports[0]) + '. ' + about(reports[0], title, fn(reports[0])));
      else if (mgr && mgr.reports.length > 1 && mgr.roleId !== me) add(t, V.pick('besides', ['Under ' + fn(mgr) + ' we are ' + num(mgr.reports.length) + ': ', uc1(fn(mgr)) + ' has ' + num(mgr.reports.length) + ' of us: ']) + rollWithMe(mgr.reports) + '.');
      else add(t, 'Nobody reports to me.');
      if (person.isYou) add(t, V.pick('you', ['I hear this is the seat you are heading for. Then watch closely, the details matter.', 'They tell me you are aiming for this very seat. Good. Then you should see all of it.']));
      t.resume = 'So, as I was saying about who I am.';
    };

    /* =============================== tour =============================== */
    /* a meeting of my department and what I do in it, or what somebody else does. Taken from tasks and days that name the meeting */
    function meetL(m) { return /^([A-Z]{2}|Monday|Tuesday|Wednesday|Thursday|Friday)/.test(m) ? m : m.charAt(0).toLowerCase() + m.slice(1); }
    function meetingLine(name) {
      var tail = name.toLowerCase().split(' ').slice(-2).join(' '), short = name.split(/ (?:with|for|of|on) /)[0].split(' ').pop(), i, q, s, m;      // "for the review", in the room of the large-loss review
      if (/^[A-Z][a-z]/.test(short)) short = short.toLowerCase();
      if (tail.indexOf(' ') < 0) return '';
      function names0(t) { return String(t).toLowerCase().indexOf(tail) >= 0; }
      function it(t) { var e = t.toLowerCase().indexOf(tail) + tail.length, m = /^(.*)\b(?:the|a|an) [^,]*$/.exec(t.slice(0, e)); return m && t.slice(0, e).length - m[1].length < name.length + 8 ? m[1] + 'the ' + short + t.slice(e) : t; }
      for (i = 0; i < (person.tasks || []).length; i++) { s = plainTask(person.tasks[i]); if (s && names0(s) && !told[me + '|' + person.tasks[i]]) { told[me + '|' + person.tasks[i]] = 1; return V.pick('meetMe', [uc1(it(lcv(s))) + ' is part of my job.', 'For me that means ' + it(lcv(s)) + '.']); } }
      var crowd = (mgr && mgr.deptId === person.deptId ? [mgr] : []).concat((dept.people || []).map(function (id) { return P[id]; }).filter(function (x) { return x && x.id !== person.id && x.roleId !== me && !isMgr(x); }));
      for (i = 0; i < crowd.length; i++) {
        q = crowd[i];
        for (var j = 0; j < (q.tasks || []).length; j++) {
          s = plainTask(q.tasks[j]); if (!s || !names0(s) || told[q.roleId + '|' + q.tasks[j]]) continue;
          m = says3(taskVP(s)); if (!m) continue;
          told[q.roleId + '|' + q.tasks[j]] = 1;
          return (met[q.id] ? uc1(fn(q)) : full(q) + ', ' + titled(q) + ',') + ' ' + it(m) + '.';
        }
      }
      return '';
    }
    WRITE.tour = function () {
      var t = (T.tour = topic('tour', 'Show me around', 'Tour'));
      opener(t,
        say('tourA', { hands: ['Come on, I will walk you round first. Then you can watch.', 'First you should know where everything is. Come.'], any: ['Before we sit down, let me show you around.', 'Come on, I will walk you around first.', 'Let me show you the floor before we sit down.'] }),
        V.pick('tourQ', ['Sure, let me show you around.', 'Good idea. Come with me.', 'A tour it is. Follow me.']));
      if (floor) {
        var fw = uc1(floorWords(person.floor)), D = theDept(dept.name), others = floor.deptIds.filter(function (id) { return id !== person.deptId; }).map(function (id) { return world.deptById[id].name; });
        var crowd = floor.staff.map(function (id) { return P[id]; }).filter(function (q) { return q.deptId === person.deptId && q.id !== person.id; });
        var folk = crowd.length > 1 ? roll(crowd, 3, dept.kind === 'exec') : '';
        add(t, (world.floors.length === 1 ? 'The whole company fits on this one floor. ' + (folk ? 'In ' + D + ' you will find ' + folk + ', and me.' : '')
          : others.length ? fw + ' is shared by ' + list([D].concat(others.map(theDept))) + '. ' + (folk ? 'From my side there are ' + folk + '.' : '')
            : V.pick('fl', [fw + ' is all ' + dept.name.replace(/^the /, '') + ': ' + folk + '.', 'This is ' + floorWords(person.floor) + ', and everybody you see is ' + (/^the /.test(D) ? 'from ' + D : 'in ' + D) + ': ' + folk + '.', 'We have all of ' + floorWords(person.floor) + ' to ourselves: ' + folk + '.'])), { at: 'desk' });
        var pl = PLACE[dept.kind]; if (pl) add(t, V.pick('place', pl), { at: 'desk' });
      }
      /* stop 1: the counterpart */
      if (visitor) {
        met[visitor.id] = 1;
        add(t, V.pick('vw', ['Come, one of the people I do this for is here today.', 'You are in luck, somebody from outside is here.']), { at: 'peer', walk: true });
        add(t, 'This is ' + full(visitor) + ', ' + art(lowerName(visitor.title)) + ' ' + party(visitor).slice(4) + '. ' + uc1(clause(visitorT.flows[0], party(visitorT.ent))) + '.', { at: 'peer' });
      } else if (peer) {
        var f0 = peerT ? peerT.flows[0] : null, my0 = f0 ? 'my ' + L(f0.doc) : '', s0 = f0 && isMany(f0.doc);
        var way = V.pick('pw', !f0 ? ['First stop: ' + fn(peer) + '.', 'Let me start with ' + fn(peer) + '.'] : f0.out ? ['First, the place where ' + my0 + (s0 ? ' end up.' : ' ends up.'), 'First stop: ' + fn(peer) + ', who is waiting for ' + my0 + '.', uc1(my0) + (s0 ? ' go to ' : ' goes to ') + fn(peer) + ', so we start there.', 'We start with ' + fn(peer) + ', who gets ' + my0 + '.'].concat(R === 'exec' || R === 'head' ? ['Let me introduce you to ' + fn(peer) + ' on the way.'] : ['Come and meet ' + fn(peer) + ' first.'])
          : ['First, the place where ' + my0 + (s0 ? ' come from.' : ' comes from.'), 'First stop: ' + fn(peer) + ', because without ' + fn(peer) + ' I have no ' + L(f0.doc) + '.', uc1(my0) + (s0 ? ' come from ' : ' comes from ') + fn(peer) + ', so we start there.', 'We start with ' + fn(peer) + ', who gives me ' + my0 + '.'].concat(R === 'exec' || R === 'head' ? ['Let me introduce you to ' + fn(peer) + ' on the way.'] : ['Come and meet ' + fn(peer) + ' first.']));
        add(t, way, { at: 'peer', walk: true });
        var pd = peer.deptId !== person.deptId && world.deptById[peer.deptId] ? inDept({ title: peer.title, deptId: peer.deptId, deptName: world.deptById[peer.deptId].name }) : '', same = peer.roleId === me;
        if (same) { met[peer.id] = 1; add(t, 'This is ' + full(peer) + ', ' + titled(peer) + ' like me' + (isMgr(peer) ? ' and my manager' : '') + '.', { at: 'peer' }); }
        else add(t, present(peer, pd + (isMgr(peer) ? ' and my manager' : ''), title + ' ' + (peerT ? docsOf(peerT) : ''), 'This is '), { at: 'peer' });
        if (peerT && (way.indexOf(L(f0.doc)) < 0 || speaksOf(f0))) add(t, uc1(clause(f0, fn(peer))) + '.', { at: 'peer' });
        else if (peerT) { /* the document was named on the way */ }
        else if (mgr && peer.managerId === mgr.id) { if (same) add(t, V.pick('twin', ['We do the same work and share it out between us. ' + uc1(fn(mgr)) + ' is the manager for both of us.', 'If I am away, ' + fn(peer) + ' does what I do. We both report to ' + fn(mgr) + '.']), { at: 'peer' }); else { var lb = t.beats[t.beats.length - 1], bo = ' We both report to ' + fn(mgr) + '.'; if (lb.at === 'peer' && lb.text.length + bo.length < 215) lb.text += bo; } }
      } else if (peerFar) {
        var pq = peerFar.who; met[pq.id] = 1;
        add(t, 'Somebody you should know sits elsewhere, ' + full(pq) + ', ' + titled(pq) + (pq.floor !== person.floor ? ', on ' + floorWords(pq.floor) : '') + '. ' + clause(peerFar.flows[0], fn(pq)) + '.');
      }
      /* stop 2: my manager or somebody of my team */
      if (lead) {
        var lt = tally[lead.roleId], top0 = lead.managerId == null, lf0 = lt && holder(lead.roleId) && holder(lead.roleId).id === lead.id ? lt.flows[0] : null;
        var way1 = lf0 && V.pick('lw0', [1, 0, 1]) ? (lf0.out ? V.pick('lwo', ['Now ' + (leadKind === 'team' ? fn(lead) : 'my manager') + ', where my ' + L(lf0.doc) + (isMany(lf0.doc) ? ' go.' : ' goes.'), 'Next, the one who gets the ' + L(lf0.doc) + ' from me' + (leadKind === 'team' ? '.' : ', my manager.')]) : V.pick('lwi', ['Next, the one who gives me the ' + L(lf0.doc) + (leadKind === 'team' ? '.' : ', my manager.'), 'Now ' + (leadKind === 'team' ? fn(lead) : 'my manager') + '. That is where the ' + L(lf0.doc) + (isMany(lf0.doc) ? ' come' : ' comes') + ' from.'])) : leadKind === 'team' ? V.pick('lw', ['Now somebody from my team.', 'Next, ' + fn(lead) + ', who works for me.', 'And over here is ' + fn(lead) + ', from my team.'])
          : lead.isHead && lead.deptId === person.deptId && !person.isExec && V.pick('mwh', [1, 0, 1]) ? V.pick('mwr', ['Now the person who runs ' + theDept(dept.name) + '.', 'Next, the head of ' + theDept(dept.name) + '.']) : say('mw', { exec: top0 ? ['Now the one person above me.', 'And the corner everybody looks at when a decision is due.'] : ['Now the person I report to.'], hands: ['Now the boss.', 'Come, you should meet the boss too.'], any: ['Now my manager.', 'Next, the person I report to.', 'And this way to my manager.'] });
        add(t, way1, { at: 'lead', walk: true });
        if (lead.roleId === me) { met[lead.id] = 1; add(t, 'This is ' + full(lead) + ', ' + titled(lead) + ' like me.', { at: 'lead' }); }
        else add(t, present(lead, '', title + ' ' + (lt ? docsOf(lt) : ''), 'This is '), { at: 'lead' });
        if (lf0 && (way1.indexOf(L(lf0.doc)) < 0 || speaksOf(lf0))) add(t, uc1(clause(lf0, fn(lead))) + '.', { at: 'lead' });
      } else if (mgr && mgr.floor !== person.floor && mgr.floor >= 0 && !peerFar) {
        add(t, 'My manager, ' + full(mgr) + ', sits on ' + floorWords(mgr.floor) + ', so we will skip that walk.');
      }
      /* stop 3: the meeting room */
      var meets = (dept.meetings || []).slice(), told1 = '', which = '', k;
      places.room = 0;
      for (k = 0; k < meets.length && !told1; k++) { told1 = meetingLine(meets[k]); if (told1) which = meets[k]; }
      if (!which) which = meets[0];
      var M0 = which ? 'the ' + meetL(which) : '', restM = meets.filter(function (m) { return m !== which; }).map(function (m) { return 'the ' + meetL(m); }).slice(0, 2);
      add(t, M0 ? V.pick('rw', (ROOMWALK[dept.kind] || ROOMWALK.office).map(function (x) { return x.replace('{M}', M0).replace('{is}', isMany(M0) ? 'are' : 'is').replace('{Mc}', uc1(M0)); })) : V.pick('rw', ['One more stop: the meeting room.', 'And the meeting room, then we are done.']), { at: 'room', walk: true });
      var more = restM.length ? (told1 ? V.pick('rm', [uc1(list(restM)) + (restM.length > 1 ? ' are' : ' is') + ' in here too.', 'We also use it for ' + list(restM) + '.']) : V.pick('rm', ['We also use it for ' + list(restM) + '.', uc1(list(restM)) + (restM.length > 1 ? ' are' : ' is') + ' in here as well.'])) : '';
      if (told1 && ('{room}. ' + told1 + ' ' + more).length < 190) told1 += ' ' + more;
      add(t, '{room}. ' + (told1 || more || 'If you cannot find me at my place, look here.'), { at: 'room', room: true });
      if (told1 && more && told1.indexOf(more) < 0) add(t, more, { at: 'room' });
      t.noRoom = meets.length ? 'Our fixed meetings are ' + list(meets.slice(0, 4).map(function (m) { return 'the ' + meetL(m); })) + '.' : '';
      var home = BACK[dept.kind] || ({ office: 'my office', counter: 'my counter', bench: 'my bench', machine: 'my machine' })[person.station] || 'my desk';
      add(t, V.pick('bw', ['That is the tour. Back to ' + home + '.', 'Now you have seen the floor. Back to ' + home + ' then.', 'Enough walking. ' + uc1(home) + (/s$/.test(home) ? ' are' : ' is') + ' waiting.']), { at: 'desk', walk: true });
      /* home: where I stand or sit, and what I do there */
      var st = STATION[person.station] || STATION.desk, h1 = chore(person, dept.name), h2 = h1 ? chore(person) : '';
      if (person.station === 'bay' && dept.kind === 'ward') st = 'These are my beds.';
      add(t, st + (h1 ? ' ' + V.pick('home', ['This is where you find me ' + h1 + (h2 ? ', or ' + h2 : '') + '.', 'Come by and you will find me ' + h1 + (h2 ? ' or ' + h2 : '') + '.']) : ''), { at: 'desk' });
      t.resume = V.pick('tourR', ['Right, I was showing you around.', 'Now, back to the tour.']);
    };

    /* =============================== laptop =============================== */
    /* which of the workflows are mine, my department's or only pass by. withNames: say them, not only count them */
    function shareLine(withNames) {
      var by = { doer: [], boss: [], link: [], near: [], exec: [], touch: [] }, out = [];
      wfs.forEach(function (w) { by[w.stand].push(w); });
      var ours = by.link.concat(by.near), C = function (a) { return num(a.length); };
      if (!wfs.length) return 'None of the mapped workflows runs through my hands, so I will tell you about my day instead.';
      if (!withNames) {
        var a0 = by.doer.concat(by.boss, by.exec, by.link)[0], o1 = by.doer.length - 1, extra = [];
        if (!a0) return by.near.length ? 'I do none of the mapped workflows myself, but I sit right next to ' + names(by.near, 2) + '.' : 'None of the mapped workflows is mine. I am a stop on the way in ' + names(by.touch, 2) + '.';
        out.push(a0.stand === 'doer' ? V.pick('shd', ['The work you will see most is ' + a0.label, 'My own work is ' + a0.label, 'What I spend my hours on is ' + a0.label]) + (o1 > 0 ? ', and ' + num(o1) + ' more' : '')
          : a0.stand === 'boss' ? (person.isHead ? 'My department runs ' : 'My team does ') + (by.boss.length === 1 ? a0.label : num(by.boss.length) + ' workflows, and ' + a0.label + ' takes the most hours')
            : a0.stand === 'exec' ? (by.exec.length === 1 ? 'What runs below me is ' + a0.label : uc1(num(by.exec.length)) + ' workflows run in departments that report to me, ' + a0.label + ' among them') : 'What I have a hand in is ' + names(by.link, 2));
        if (a0.stand === 'doer' && by.boss.length) extra.push('my team does ' + num(by.boss.length) + (by.boss.length === 1 ? ' more' : ' others'));
        if (a0.stand !== 'link' && by.link.length) extra.push('I have a part in ' + names(by.link, 1));
        if (by.touch.length) extra.push('in ' + (by.touch.length === 1 ? by.touch[0].label : num(by.touch.length) + ' more') + ' I am only a stop on the way');
        return out[0] + '.' + (extra.length ? ' ' + uc1(list(extra)) + '.' : '');
      }
      if (by.doer.length) out.push((by.doer.length === 1 ? 'One is my own work: ' : uc1(C(by.doer)) + ' are my own work: ') + names(by.doer) + '.');
      if (by.boss.length) out.push((person.isHead ? 'My department runs ' : 'My team does ') + (by.boss.length === 1 ? 'one: ' : C(by.boss) + ': ') + names(by.boss) + '.');
      if (by.exec.length) out.push((by.exec.length === 1 ? 'One runs' : uc1(C(by.exec)) + ' run') + ' in departments that report to me: ' + names(by.exec) + '.');
      if (ours.length) out.push((by.link.length ? 'In ' + theDept(dept.name) + ' I also have a part in ' : 'Next to me in ' + theDept(dept.name) + ' there ' + (ours.length === 1 ? 'is ' : 'are ')) + names(by.link.length ? by.link : ours) + '.');
      if (by.touch.length) out.push('And I touch ' + (by.touch.length === 1 ? 'one' : C(by.touch)) + ' that ' + (by.touch.length === 1 ? 'belongs' : 'belong') + (by.touch.length === 1 ? ' to another department: ' : ' to other departments: ') + names(by.touch) + '.');
      return out.join(' ');
    }
    WRITE.laptop = function () {
      /* People whose job is done with their hands have no screen to show: for them this topic is "Watch me work"
         (OS.Laptop.kindOf decides; the view itself is drawn by js/ui/laptop.js). */
      var t = (T.laptop = topic('laptop', hands ? 'Watch me work' : 'Show me your screen', hands ? 'At work' : 'The screen'));
      if (hands) opener(t,
        V.pick('lapA', ['Stand here and watch me work for a moment.', 'Come closer. The best way to learn this job is to watch it.', 'Now the part you came for: the work itself.']),
        V.pick('lapQ', ['Watch me work? Sure, stand right here.', 'Of course. Stay close and watch.']));
      else opener(t,
        say('lapA', { exec: ['Sit down. This is what a day looks like from my screen.', 'Take the other chair. I will show you what I look at before I decide.'], 'new': ['My screen is mostly things I am still learning. Sit down, I will show you.', 'Pull up a chair. I show you what they showed me in my first week.'], any: ['Sit down with me. I will show you what is on my screen.', 'Pull up a chair. Time to look at my screen.', 'Now the part you came for: my screen.'] }),
        V.pick('lapQ', ['My screen? Sure, sit down.', 'Of course. Pull up a chair.']));
      var tl = (person.tools || []).filter(Boolean), said = 0;
      if (tl.length > 1) add(t, hands ? V.pick('tools', ['This is what I work with: ' + list(tl.map(theTool)) + '.', uc1(num(tl.length)) + ' things are with me all day: ' + list(tl.map(theTool)) + '.'])
        : V.pick('tools', ['On my screen all day: ' + list(tl.map(theTool)) + '.', uc1(num(tl.length)) + ' things are open all day: ' + list(tl.map(theTool)) + '.', 'This is what I keep open: ' + list(tl.map(theTool)) + '.']), { at: 'laptop' });
      else if (tl.length === 1) add(t, (hands ? 'One thing is with me all day: ' : 'One thing is open all day: ') + theTool(tl[0]) + '.', { at: 'laptop' });
      else add(t, hands ? 'Most of what I do never touches a screen.' : 'Everything I do passes through this screen sooner or later.', { at: 'laptop' });
      /* what I use them for, where a task of mine names the same thing */
      tl.forEach(function (x) { if (said > 1) return; var c = chore(person, x, 1, true), tn = theTool(x); if (c && c.toLowerCase().indexOf(tn.toLowerCase()) >= 0) { c = c.replace(new RegExp(' (?:on|in|with|against|from|into|through) ' + esc0(tn) + '(?=$| )', 'i'), ''); if (c.toLowerCase().indexOf(tn.toLowerCase()) >= 0) c = ''; } if (c) { said++; add(t, V.pick('toolFor', [uc1(theTool(x)) + (isMany(theTool(x)) ? ' are' : ' is') + ' for ' + c + '.', 'I need ' + theTool(x) + ' for ' + c + '.', 'If you see me in ' + theTool(x) + ', I am ' + c + '.'].slice(/s$/.test(theTool(x)) && !/s$/.test(theTool(x).split(' ')[0]) ? 0 : /s$/.test(theTool(x)) ? 1 : 0, hands || /\b(tablet|handheld|scanner|phone|radio|microphone|camera|meter|headset|printer|laptop|machine|monitor|reader|pager|softphone|microscope|scale|console|panel)\b/i.test(tn) ? 2 : 3)), { at: 'laptop' }); } });
      if (!said && tl.length > 1) add(t, V.pick('tool1', hands ? ['The one I could not do the job without is ' + theTool(tl[0]) + '.', 'Take ' + theTool(tl[0]) + ' away and I stand still.'] : ['The one I use most is ' + theTool(tl[0]) + '.', 'Most of my time goes into ' + theTool(tl[0]) + '.']), { at: 'laptop' });
      add(t, shareLine(false), { at: 'laptop' });
      t.resume = hands ? 'Back to the work.' : 'Back to my screen.';
    };

    /* =============================== one topic per workflow =============================== */
    /* "An adjuster receives a claim..." is "I receive a claim..." when I am that adjuster */
    function trigger(wf, ours, mine) {
      var trig = noEnd(wf.trigger); if (!trig) return '';
      var m = /^(?:A|An|The) ((?:[a-z-]+ ){0,3}[a-z-]+) ([a-z]+s) (.+)$/.exec(trig), vp = m && FROM3[m[2]] && nameFits(m[1], title) ? says1(m[2] + ' ' + m[3]) : '';
      if (vp) return V.pick('trigMe', ['It starts when I ', 'It begins when I ']) + vp + '.';
      return /^(A|An|The)\s/.test(trig) && trig.indexOf(':') < 0 && trig.indexOf('. ') < 0
        ? say('trig', { exec: ['It starts when ', 'The trigger: ', 'It begins when '], hands: ['It starts when ', mine ? 'My cue: ' : 'The cue: '], 'new': ['It starts, that much I know by now, when ', 'It begins when ', 'It starts when '], any: ['It starts when ', 'It begins when ', 'What sets it off: ', 'It gets going when '] }) + lcv(ours ? asMe(trig) : trig) + '.'
        : /^(At|Every|It is|Each|Daily|Quarter end)\b/.test(trig) ? V.pick('trig2', ['When does it run? ', 'You can set your watch by it. ']) + sent(trig) : V.pick('trig3', ['It starts when ', 'It begins when ']) + L(trig) + '.';
    }
    /* the step of the manual version where a document of mine moves, -1 when the words do not say so clearly */
    function stepOf(wf, f) {
      var best = -1, top = 0, tie = false;
      ((wf.manual && wf.manual.steps) || []).forEach(function (s, i) {
        var n = shared(s, f.doc), a = /\b(approv|sign|authori)/i, sure = n >= 2 || (n >= 1 && a.test(s) && a.test(f.doc));
        if (!sure || n < top) return;
        tie = n === top; top = n; best = i;
      });
      return tie ? -1 : best;
    }
    /* a step with its own subject ("Finance checks the numbers", "At month end...") is said as it stands */
    var roleWords = {}; (org.departments || []).forEach(function (d) { roleWords[d.name.split(/[\s,]/)[0].toLowerCase()] = 1; });
    function ownSubject(s) {
      if (STEP_PREP.test(s)) return true;
      var second = s.split(/\s+/)[1] || '', firstWord = s.split(/[\s,]/)[0], subj = stepSubject(s); if (!subj || LEX[firstWord.toLowerCase()] === 2) return false;
      return (!!roleWords[firstWord.toLowerCase()] || Object.keys(world.roles).some(function (id) { return nameFits(subj, world.roles[id].title); })) && !/^(the|a|an|all|any|each|every|new|open|missing)$/i.test(second);
    }
    /* what stays with a person: "Adjuster reviews and approves" is "I review and approve" from the adjuster, "Grace approves" from Grace's people */
    var BARE0 = /^(The|A|An|Each|Every|All|Any|One|Two|Three|Four|Five|Some|Most|Many|Both|If|When|While|For|On|In|At|With|After|Before|Once|No|Nobody|Nothing|Only|It|They|We|I|You|This|These|Those|Its|Their|My|Our|What|Whoever|Everything|Everyone|Anything|Somebody|Someone|People|HR|IT|AI|Then|Later|Until|By|From|To|During|Where|Which|Who|How|Counsel|Leadership|Management)$/;
    var TEAMWORD = /^(marketing|operations|finance|engineering|legal|compliance|underwriting|leadership|management|treasury|procurement|sales|quality|payable|receivable|support|security|billing|purchasing|logistics|maintenance|production|dispatch|merchandising|planning|customs|pharmacy|nursing|accounting|counsel)$/i;
    function withThe(t) {
      var w = t.split(' '), caps = /^[A-Z]{2,5}$/.test(w[0]), plain = !caps && common[w[0].toLowerCase()] && /^[a-z]/.test(w[1] || ''), i, b;
      if (BARE0.test(bare(w[0])) || (!caps && !plain && L(t) === t) || (caps && !/^[a-z]/.test(w[1] || ''))) return t;
      for (i = 1; i < w.length && i < 12; i++) { if (/[,;:]$/.test(w[i - 1])) return t; b = bare(w[i]); if (/^(is|has|was)$/.test(b) || (i < 7 && FROM3[b] && /s$/.test(b))) break; }
      if (i >= 12 || i >= w.length || TEAMWORD.test(w[i - 1])) return t;
      return 'The ' + (caps ? t : plain ? t.charAt(0).toLowerCase() + t.slice(1) : L(t));
    }
    /* "Commercial lead sets price and margin" -> "The commercial lead sets ...". Teams and departments go without: "Finance posts it" */
    function humanThe(t) {
      var w = t.split(' '), i, b, u = withThe(t); if (u !== t) return u;
      if (/^(Head|Director) of /.test(t)) return 'The ' + t.charAt(0).toLowerCase() + t.slice(1);
      if (BARE0.test(bare(w[0])) || !/^[A-Z][a-z]+$/.test(w[0]) || TEAMWORD.test(w[0]) || (org.departments || []).some(function (d) { return d.name.split(/ and |, | & | /)[0] === w[0] && !/^[a-z]/.test(w[1] || ''); })) return t;
      for (i = 1; i < w.length && i < 8; i++) { if (/[,;:]$/.test(w[i - 1])) return t; b = bare(w[i]); if (FROM3[b] && /s$/.test(b) && !(LEX[FROM3[b]] !== 2 && /^[a-z]+s$/.test(bare(w[i + 1])) && FROM3[bare(w[i + 1])])) break; }
      return i >= 8 || i >= w.length || TEAMWORD.test(w[i - 1]) ? t : 'The ' + t.charAt(0).toLowerCase() + t.slice(1);
    }
    function humanStep(w, txt) {
      var words = txt.split(' '), i, k = -1;
      for (i = 1; i < words.length && i < 9; i++) {
        var b = bare(words[i]); if (/^(and|or|the|of|a|an)$/.test(b) || /,$/.test(words[i - 1])) continue;
        if (FROM3[b] || /^(can|cannot|must|may|still)$/.test(b) || (LEX[b] && / (and|or) \S/.test(' ' + words.slice(0, i).join(' ')) && (LEX[b] === 2 || /^(and|or)$/.test(words[i + 1] || '') || OBJ.test(words[i + 1] || ''))) || (LEX[b] && /[^s]s$/.test(words[i - 1]) && !/^(sales|claims|operations|accounts|systems|solutions|payments|returns|services|analytics|records|customs|logistics|communications|contracts|success|business|access|process|compliance)$/i.test(words[i - 1]))) { k = i; break; }
      }
      if (k < 0) return { me: false, text: humanThe(txt) };
      var subj = words.slice(0, k).join(' ').replace(/^(The|A|An) (?=[a-z]+$)/, ''), rest = words.slice(k).join(' '), parts = subj.split(/ and | or |, /), here = w.deptId === person.deptId || w.stand === 'exec' || w.stand === 'boss';
      function fits(p, t, q) { p = p.replace(/^(The|A|An) /, ''); var one = p.replace(/s$/, ''); return nameFits(p, t) || nameFits(one, t) || (!!q && !!shortTitle && p === shortTitle); }
      var meAt = parts.map(function (p) { return fits(p, title, true) && (here || p.split(' ').length > 1 || p === shortTitle); }).indexOf(true);
      if (meAt >= 0 && parts.length === 1) { var vp = says1(rest); if (vp) return { me: true, text: 'I ' + vp }; }
      if (parts.length > 1 && FROM3[bare(words[k])] && nameFits(subj.replace(/^(The|A|An) /, ''), title)) { var vq = says1(rest); if (vq) return { me: true, text: 'I ' + vq }; }
      if (meAt >= 0 && parts.length > 1 && subj.indexOf(' or ') < 0 && !FROM3[bare(words[k])]) { var rest0 = parts.filter(function (p, j) { return j !== meAt; }).map(function (p) { return Object.keys(world.roles).some(function (id) { return nameFits(p, world.roles[id].title); }) ? 'the ' + lowerName(p) : L(p); }); return { me: true, text: uc1(list(rest0)) + ' and I ' + rest }; }
      if (parts.length === 1 && FROM3[bare(words[k])]) {
        if (here && mgr && mgr.roleId !== me && fits(subj, mgr.title)) return { me: false, name: fn(mgr), text: uc1(fn(mgr)) + ' ' + rest };
        var mineRole = w.mine.length ? w.doers.filter(function (x) { return x.ids.some(function (id) { return fits(subj, world.roles[id].title); }); })[0] : null, base = mineRole ? says1(rest) : '';
        if (mineRole && mineRole.people.length > 1 && base) return { me: false, name: 'my ' + plural(mineRole.one), text: 'My ' + plural(mineRole.one) + ' ' + base };
        if (!TEAMWORD.test(subj) && Object.keys(world.roles).some(function (id) { return fits(subj, world.roles[id].title); })) return { me: false, name: 'the', text: 'The ' + lowerName(subj) + ' ' + rest };
      }
      return { me: false, text: humanThe(txt) };
    }
    /* what passes through my hands in this workflow, in order, with what comes before and after it. A list of sentences */
    function story(w) {
      var fl = w.wf.flows || [], m = w.flows, out = [], prior = null, next = null, j;
      if (!m.length) return out;
      var a = m[0], z = m[m.length - 1];
      function whole(f) { return f.from !== me && f.to !== me && known(f.from) && known(f.to); }
      for (j = a.k - 1; j >= 0 && !prior; j--) if (whole(fl[j]) && (a.out || fl[j].to === a.ref)) prior = fl[j];
      for (j = z.k + 1; j < fl.length && !next; j++) if (whole(fl[j]) && z.out && fl[j].from === z.ref) next = fl[j];
      var chained = !!next; for (j = z.k + 1; j < fl.length && !next; j++) if (whole(fl[j])) next = fl[j];
      var open = a.k === 0 && a.out ? V.pick('stFirst', ['On paper it starts with me. ', 'The first document in it is mine. ', 'It is me who sets the papers going. ', '']) : '';
      if (prior && !(a.k === 0 && a.out)) out.push(V.pick('stPrior', ['Before it gets to me, ', 'It starts further up: ', 'Before my part, ']) + passes(prior) + '.');
      var full = w.stand === 'doer' ? 4 : 3;
      m.slice(0, full).forEach(function (f, i) { var s = uc1(naming(f.ref, function (x) { return pass(f, x); })); out.push(i === 0 && open && (open + s).length < 215 ? open + s : s); });
      if (m.length > full) out.push((m.length === full + 1 ? 'One more goes' : uc1(num(m.length - full)) + ' more go') + ' through my hands in this one: ' + list(m.slice(full).map(function (f) { return 'the ' + L(f.doc); })) + '.');
      if (next) out.push((chained ? V.pick('stNext', ['From there, ', 'After that, ']) : V.pick('stLater', ['Later on, ', 'Further down, '])) + passes(next) + '.');
      else if (z.k === fl.length - 1 && z.out && m.length <= full) { var end = V.pick('stLast', [' With that it is closed.', ' After that there is no more paper in it.', ' That is the last one in it.', '']), x = out.length - 1; if (out[x].length + end.length < 215) out[x] += end; }
      return out;
    }

    wfs.forEach(function (w, wi) { WRITE['wf:' + w.id] = function () {
      var wf = w.wf, t = (T['wf:' + w.id] = topic('wf:' + w.id, w.name, w.name)), S = w.stand, deptN = theDept(w.deptName);
      t.wfId = w.id;
      opener(t,
        wi === 0 ? (S === 'doer' ? V.pick('wfA0', ['Let me pull up the one that costs me the most time: ' + w.label + '.', 'I will start with my biggest time sink: ' + w.label + '.', 'First the heavy one: ' + w.label + '.'])
          : S === 'touch' ? V.pick('wfA0t', ['Let me show you one that crosses my desk: ' + w.label + '.', 'I will start with a workflow I only touch: ' + w.label + '.'])
            : S === 'exec' ? V.pick('wfA0v', ['Let me pull up the one that costs my people the most time: ' + w.label + '.', 'I will start with the heaviest workflow I answer for: ' + w.label + '.'])
              : V.pick('wfA0o', ['Let me pull up the one that costs ' + (S === 'boss' ? 'my people' : 'my department') + ' the most time: ' + w.label + '.', 'First the heavy one around here: ' + w.label + '.']))
          : S === 'doer' ? V.pick('wfAd', ['The next one is mine as well: ' + w.label + '.', 'More of my own work: ' + w.label + '.'])
            : S === 'touch' ? V.pick('wfAt', ['Now one from ' + deptN + ': ' + w.label + '.', deptN === w.deptName ? w.deptName + ' has one that passes by me: ' + w.label + '.' : 'Here is one that passes by me: ' + w.label + '.'])
              : S === 'near' ? V.pick('wfAn', ['Now one I only watch: ' + w.label + '.', 'This one happens next to me: ' + w.label + '.'])
                : V.pick('wfA', ['Here is another one: ' + w.label + '.', 'Next one: ' + w.label + '.', 'There is one more you should see: ' + w.label + '.']),
        V.pick('wfQ', ['Sure. ' + uc1(w.label) + '.', uc1(w.label) + '. Good one to ask about.', 'Let me pull it up: ' + w.label + '.']));
      function meta(sec, mode, step, extra) { var o = { at: 'laptop', lap: { wfId: w.id, mode: mode, step: step } }; o.sec = sec; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
      var nMan = ((wf.manual && wf.manual.steps) || []).length, nAi = ((wf.ai && wf.ai.steps) || []).length, c = crewOf(w), nCrew = S === 'boss' ? w.mine.length : w.crew.length;

      /* whose work it is, where I stand in it, and what starts it */
      var nf = w.flows.length, verb = c.many ? '' : 's', docs = nf === 1 ? 'one document' : num(nf) + ' documents';
      var relLine = S === 'doer' ? V.pick('relm', ['This one is my own work.', 'I do this one myself, every step of it.', 'These steps are mine.', 'This is work I do with my own hands.'].slice(0, hands ? 4 : 3))
        : S === 'boss' ? (c.they === 'they' && !w.crew.length ? 'This one runs in my department and I answer for it.'
          : V.pick('relb', [uc1(c.s) + (c.many ? ' do' : ' does') + ' this one. I answer for it' + (nf ? ' and come in for ' + docs + '.' : '.'), 'This is work for ' + c.s + '. ' + (nf ? 'I see ' + docs + ' of it.' : 'None of the documents in it come to me.')]))
          : S === 'exec' ? V.pick('relv', [uc1(deptN) + ' runs it, and ' + deptN + ' reports to me. ' + (nf ? 'What I see of it is ' + docs + '.' : 'None of the documents in it come up to me.'), 'It runs in ' + deptN + '. I do not do the steps, I answer for the result.' + (nf ? '' : ' No document of it reaches my desk.')])
            : S === 'link' ? V.pick('relo', [uc1(c.s) + (c.many ? ' do' : ' does') + ' the steps. My part is ' + docs + '.', 'This belongs to ' + (c.s === 'my colleagues' ? 'several of us' : c.s) + '. I come in for ' + docs + '.'])
              : S === 'near' ? V.pick('reln', ['This is not my work. ' + uc1(c.s) + (c.many ? ' do' : ' does') + ' it, and none of the documents in it are mine.', uc1(c.s) + (c.many ? ' do' : ' does') + ' this one. I only see it happen.'])
                : V.pick('relt', [uc1(deptN) + ' runs this one. My part in it is ' + docs + '.', 'This one belongs to ' + deptN + '. I touch it with ' + docs + '.', 'It is not our work, it is ' + (/s$/.test(w.deptName) ? 'that of ' + deptN : deptN + "'s") + '. ' + uc1(docs) + ' of it ' + (nf === 1 ? 'is' : 'are') + ' mine.']);
      add(t, relLine + ' ' + trigger(wf, w.deptId === person.deptId, w.stand === 'doer'), meta('start', 'manual', -1));

      /* the documents that pass through my hands, told in order */
      function paper(at) { story(w).forEach(function (s) { add(t, s, meta('paper', 'manual', at)); }); }
      if (w.rel === 'theirs' || w.rel === 'oversee') paper(-1);

      /* by hand, one beat per step, said of whoever does it */
      var steps = (wf.manual && wf.manual.steps) || [], asides = {};
      if (S !== 'doer') w.flows.forEach(function (f) { var i = stepOf(wf, f); if (i >= 0 && asides[i] == null) asides[i] = f.out ? V.pick('asideO', ['That part comes from me.', 'That is where I come in.']) : V.pick('asideI', ['That one comes to me.', 'That is the part that reaches me.']); });
      steps.forEach(function (raw, i) {
        var s = noEnd(raw), line, lastOne = i === steps.length - 1 && steps.length > 2;
        if (ownSubject(s)) line = (i === 0 ? '' : V.pick('mc', ['Then: ', 'Next: '])) + (STEP_PREP.test(s) && i ? lcv(s) : s) + '.';
        else if (S === 'doer') line = (i === 0 ? say('m0', { hands: ['It goes like this. I ', 'First I ', 'Watch. I '], 'new': ['The way they taught me: I ', 'Step one, straight from my notes: I '], pro: ['By hand, the way I learned it: I ', 'First I ', 'I always begin the same way. I '], any: ['First I ', 'By hand it starts like this. I ', 'The manual way: I ', 'I start like this. I '] })
          : lastOne ? say('ml', { hands: ['And at the end I ', 'Last thing: I '], 'new': ['And at the very end I ', 'Last, I '], any: ['Last, I ', 'And then I ', 'To finish, I '] }) : say('mm', { hands: ['Then I ', 'I ', 'Then I ', 'I '], 'new': ['Then I ', 'After that I ', 'I '], pro: ['Then I ', 'I ', 'From there I ', 'I '], any: ['Then I ', 'I ', 'Next I ', 'I '] })) + lcv(s) + '.';
        else {
          var vp = c.many ? lcv(s) : says3(lcv(s)), who = i === 0 ? c.s : c.they;
          if (!vp) line = V.pick('mx', ['Then it is this: ', 'Next comes this: ']) + lcv(s) + '.';
          else line = i === 0 ? say('t0', { exec: ['By hand, ' + who + ' first ', 'This is what we pay for today: ' + who + ' '], head: ['Without AI, ' + who + ' first ', 'This is how it runs today: ' + who + ' '], mgr: ['Without AI, ' + who + ' first ', 'This is how it goes today: ' + who + ' '], 'new': ['As far as I have seen, ' + who + ' first ', 'By hand it starts like this: ' + who + ' '], hands: ['What I see from here: ' + who + ' ', 'By hand, ' + who + ' first '], any: ['Without AI, ' + who + ' first ', 'By hand it starts like this: ' + who + ' ', 'The manual way: ' + who + ' '] }) + vp + '.'
            : uc1((lastOne ? V.pick('tl', ['last, ', 'and then ', 'to finish, ']) : V.pick('tm', ['then ', '', 'next ', ''])) + who + ' ' + vp) + '.';
        }
        add(t, line + (asides[i] ? ' ' + asides[i] : ''), meta('manual', 'manual', i, { n: i + 1, of: steps.length }));
      });
      var mt = wf.manual && wf.manual.time, at = wf.ai && wf.ai.time, per = (mt && mt.per) || (at && at.per) || '', PER = per ? ' per ' + per : '', MT = timeWords(mt), AT = timeWords(at);
      if (MT) add(t, S === 'doer' ? V.pick('mtd', ['That takes me about ' + MT + PER + '.', 'About ' + MT + ' of my time' + PER + ', all by hand.', 'By hand that is about ' + MT + PER + '.'])
        : S === 'boss' ? (nCrew > 1 ? V.pick('mtb', ['That is about ' + MT + PER + ', and I have ' + num(nCrew) + ' people doing it.', 'Count about ' + MT + PER + ' by hand, with ' + num(nCrew) + ' of my people on it.']) : 'By hand that takes about ' + MT + PER + '.')
          : S === 'exec' ? V.pick('mtx', ['By hand that costs us about ' + MT + PER + '.', 'The price of it is about ' + MT + PER + '.'])
            : S === 'touch' ? V.pick('mtt', ['For them that adds up to about ' + MT + PER + '.', 'They need about ' + MT + PER + ' for it.'])
              : V.pick('mto', ['Done by hand, that is about ' + MT + PER + '.', 'All of it takes about ' + MT + PER + '.']), meta('manual', 'manual', nMan));
      if (w.rel !== 'theirs' && w.rel !== 'oversee') paper(nMan);

      /* where it hurts */
      var pain = noEnd(wf.manual && wf.manual.pain);
      if (pain) { var pl = pain.indexOf(':') >= 0 ? '' : S === 'touch' || S === 'near' ? V.pick('pain', ['The trouble with it: ', '', 'Where it goes wrong: ', '', 'What they tell me: '])
          : say('paind', { exec: ['Why I care: ', 'What it does to us: ', ''], head: ['What I have to answer for: ', 'What it does to us: ', ''], mgr: ['What my team tells me: ', 'Where it hurts: ', ''], hands: ['The part I would change: ', 'What gets on everybody\'s nerves: ', ''], 'new': ['What surprised me: ', 'Nobody told me this before I came: ', ''], pro: ['The weak spot: ', 'I have seen it go wrong often enough: ', ''], any: ['The weak spot: ', '', 'What is wrong with it: ', ''] }); add(t, (pl ? pl + L(pain) : pain) + '.', meta('pain', 'manual', nMan)); }

      /* with AI, one beat per step: what the software does, and who stays in it */
      var ai = wf.ai || {}, aiSteps = ai.steps || [], prev = '';
      if (ai.summary || aiSteps.length) add(t, (S === 'touch' || S === 'near' ? V.pick('ai0t', ['Now with AI. ', 'With AI it changes. ', 'This is the version with AI. ', 'The same work with AI. ', 'And this is how it could go. ']) : say('ai0', { exec: ['Now the version I would pay for. ', 'Now with AI. ', 'With AI it would look like this. '], head: ['Now the way I would like to run it. ', 'With AI it changes. ', 'The same work with AI. '], mgr: ['Now with AI. ', 'With AI my week would look different here. ', 'The same work with AI. '], hands: ['Now the same job with AI. ', 'And this is how it could go. ', 'With AI it changes. '], 'new': ['With AI it looks different. ', 'Now the version they may teach the next one. '], any: ['Now with AI. ', 'With AI it changes. ', 'This is the version with AI. ', 'The same work with AI. '] })) + sent(S === 'doer' ? asMe(ai.summary || '') : ai.summary || ''), meta('ai', 'ai', -1));
      aiSteps.forEach(function (s, i) {
        var txt = noEnd(s.text), colon = txt.indexOf(':') >= 0, line, h;
        if (s.by !== 'human') {
          txt = withThe(txt); if (S === 'doer') txt = asMe(txt);
          var ld = i === 0 ? say('a0', { hands: ['The machine goes first: ', 'It starts without us: '], exec: ['Nobody has to start it: ', 'The first part takes no hours from anybody: ', 'The first part happens by itself: '], any: ['The software goes first: ', 'The first part is automatic: ', 'It starts without anybody: '] }) : prev === 'human' ? V.pick('ab', ['Then the software again: ', 'After that it is automatic again: ']) : '';
          line = ld ? (colon ? ld.replace(/: $/, '. ') + txt : ld + L(txt)) : txt;
        } else {
          h = humanStep(w, txt);
          line = h.me ? (/^I /.test(h.text) ? say('hm', { exec: ['Then it comes to me. ', 'This stays on my desk. '], head: ['Then it comes to me. ', 'This stays with me. '], hands: ['And then me again. ', 'This stays with me. '], 'new': ['This part would still be mine. ', 'Then it is my turn. '], any: ['Then it is my turn. ', 'This stays with me. ', 'Here they still need me. '] }) : V.pick('hm2', ['This stays with people. ', 'Here it needs us. '])) + h.text
            : h.name ? (prev === 'human' ? '' : V.pick('hn', ({ clinic: ['Here somebody has to look at the patient or the chart. ', 'This part is not left to software. ', ''], ward: ['This part is not left to software. ', 'Then a person takes over. ', ''], lab: ['A second pair of eyes comes in here. ', 'This part is not left to software. ', ''], legal: ['This is not a decision for software. ', 'Judgment comes in here. ', ''], exec: ['Judgment comes in here. ', 'Here somebody has to answer for it. ', ''], trading: ['Here somebody has to answer for it. ', 'Then a person takes over. ', ''], warehouse: ['Hands are needed here. ', 'Then a person takes over. ', ''], dock: ['Hands are needed here. ', 'Then a person takes over. ', ''], factory: ['Hands are needed here. ', 'Then a person takes over. ', ''], garage: ['Hands are needed here. ', 'Then a person takes over. ', ''], engineering: ['Here the software stops and waits. ', 'Then a person takes over. ', ''], control: ['Here the software stops and waits. ', 'Then a person takes over. ', ''], callcenter: ['This is where the software hands over. ', 'Then a person takes over. ', ''], branch: ['This is where the software hands over. ', 'Then a person takes over. ', ''] })[w.deptKind] || ['Then a person takes over. ', 'This stays with a person. ', 'Here the software stops. ', ''])) + h.text
              : (prev === 'human' || (S === 'doer' && asMe(txt) !== txt) ? '' : V.pick('hp', ['This part stays human. ', 'Here a person comes in. ', ''])) + (S === 'doer' ? asMe(h.text) : h.text);
        }
        add(t, line + '.', meta('ai', 'ai', i, { n: i + 1, of: aiSteps.length, by: s.by === 'human' ? 'human' : 'ai' }));
        prev = s.by === 'human' ? 'human' : 'ai';
      });

      /* the figures, and what they mean where I stand */
      var sv = wf.saving || {}, wk = weekPhrase(sv.perWeek), amt = weekAmount(sv.perWeek), each = savedHours(wf), whole = /^about [\d.]+ hours? per [a-z -]+(, averaged over [a-z -]+)?$/i.test(noEnd(sv.perWeek));
      var pc = sv.pct ? sv.pct + ' percent less' : '', MS = mt && at && mt.unit === at.unit && !(at.unit === 'h' && at.value < 1) ? fmtNum(mt.value) : MT, fig = '';
      if (MT && AT) fig = V.pick('fig', ['The estimate is about ' + AT + PER + ' instead of ' + MS + '.' + (pc ? ' That is ' + pc + '.' : ''), 'By estimate it drops from about ' + MS + ' to about ' + AT + PER + '.' + (pc ? ' That is ' + pc + '.' : ''), 'About ' + AT + PER + ' then, not ' + MS + '. That is an estimate' + (pc ? ', and ' + pc : '') + '.']);
      else if (pc) fig = 'By estimate that is ' + pc + ' time.';
      var gain = !wk ? '' : S === 'doer' && amt ? V.pick('svm', ['For me it would mean ' + amt + ' back.', 'I would get ' + amt + ' back.'])
        : (S === 'boss' || S === 'exec') && whole && nCrew > 1 && each >= 1 ? V.pick('svb', ['With ' + num(nCrew) + ' people on it, ' + (S === 'boss' ? 'my team' : 'the company') + ' gets back about ' + fmtNum(Math.round(each * nCrew)) + ' hours a week.', 'That is ' + wk + ', and ' + (S === 'boss' ? 'I have ' : 'we have ') + num(nCrew) + ' of them.'])
          : S === 'touch' ? V.pick('svt', ['The hours go back to ' + deptN + ': ' + wk + '.', 'It gives back ' + wk + '.', 'That is their time: ' + wk + '.']) : V.pick('svo', ['It gives back ' + wk + '.', 'That frees ' + wk + '.']);
      add(t, (fig + ' ' + gain).replace(/^\s+/, ''), meta('ai', 'ai', nAi));
      /* the products and the source of the numbers, from those who own the work */
      if (S !== 'touch' && S !== 'near') {
        var tb = (ai.tools || []).filter(Boolean).map(toolBit).filter(function (x, i, a) { return a.map(function (y) { return y.n; }).indexOf(x.n) === i && (person.tools || []).every(function (y) { return y.indexOf(x.n) < 0; }); }), tu = tb.filter(function (x) { return x.use; }).slice(0, 2), tp = tb.filter(function (x) { return !x.use; });
        if (tu.length > 1) add(t, V.pick('tools2', ['For ' + tu[0].use + ' there is ' + tu[0].n + ', and for ' + tu[1].use + ' ' + tu[1].n + '.', 'Two names: ' + tu[0].n + ' for ' + tu[0].use + ', and ' + tu[1].n + ' for ' + tu[1].use + '.']), meta('ai', 'ai', nAi));
        else if (tu.length) add(t, V.pick('tools1', ['For ' + tu[0].use + ' there is ' + tu[0].n + (tp.length ? ', and ' + tp[0].n + ' covers other steps.' : '.'), 'Look at ' + tu[0].n + ' for ' + tu[0].use + (tp.length ? ', and at ' + tp[0].n + ' for the rest.' : '.')]), meta('ai', 'ai', nAi));
        else if (tp.length) {
          var pn = tp.slice(0, 2).map(function (x) { return x.n; }), dw = aiDoes(ai.summary) || 'that part', many = pn.length > 1;
          add(t, V.pick('tools0', R === 'exec' || R === 'head' ? ['If somebody asks me who sells that: ' + list(pn) + (many ? ' do' : ' does') + ' the ' + dw + '.', 'For the ' + dw + ' the first ' + (many ? 'names' : 'name') + ' I would call ' + (many ? 'are ' : 'is ') + list(pn) + '.', cap0(list(pn)) + (many ? ' sell' : ' sells') + ' software for that kind of ' + dw + '.']
            : [cap0(list(pn)) + (many ? ' do' : ' does') + ' that kind of ' + dw + '.', 'For the ' + dw + ' you can buy ' + pn.join(' or ') + '.', 'The ' + dw + ' is what ' + list(pn) + (many ? ' are' : ' is') + ' made for.']).replace(/kind of that part/, 'kind of work').replace(/(?:For|for) the that part/, 'For that part').replace(/[Tt]he that part/, 'That part'), meta('ai', 'ai', nAi));
        }
        /* the source of the numbers in a sentence; the whole note is on the screen */
        if (wf.basis && !saidBasis[wf.basis]) { saidBasis[wf.basis] = 1; add(t, V.pick('bs', saidSource(wf.basis)), meta('ai', 'ai', nAi)); }
      }
      t.resume = 'Back to ' + w.label + '.';
    }; });

    /* =============================== the list of workflows =============================== */
    WRITE.workflows = function () {
      var t = (T.workflows = topic('workflows', 'Explain a workflow', 'Workflows'));
      if (wfs.length > 1) {
        add(t, V.pick('wl', ['Happy to. ', 'Gladly. ', 'Sure. ']) + shareLine(true));
        add(t, say('wl2', { exec: ['Pick one. Left to me, it would be ' + wfs[0].label + '.', 'Which one interests you? My choice would be ' + wfs[0].label + '.'], head: ['Pick one. I would open with ' + wfs[0].label + '.', 'Which one interests you? My choice would be ' + wfs[0].label + '.'],
          mgr: ['Which one do you want to see? My vote is ' + wfs[0].label + '.', 'You choose. If you do not, we do ' + wfs[0].label + ' first.'], hands: ['Say which one. Otherwise we do ' + wfs[0].label + ' first.', 'Which one? If it is all the same to you, ' + wfs[0].label + '.'],
          'new': ['Pick one. I would take ' + wfs[0].label + '.', 'Which one? The first I was shown here was ' + wfs[0].label + '.'].slice(0, 1), pro: ['You choose. The obvious place to start is ' + wfs[0].label + '.', 'Tell me which one. Otherwise I start with ' + wfs[0].label + '.'], any: ['Which one? If you leave it to me, I start with ' + wfs[0].label + '.', 'Tell me which one. Otherwise I start with ' + wfs[0].label + '.', 'Pick one. If you cannot decide, we take ' + wfs[0].label + '.'] }));
      } else if (wfs.length === 1) add(t, 'There is one workflow I can walk you through: ' + wfs[0].label + '.');
      else add(t, 'None of the mapped workflows runs through my hands. Ask me about my day instead.');
      t.resume = '';
    };

    /* =============================== my day =============================== */
    var shift = hands && /\bshift\b/i.test([].concat(person.day || [], person.tasks || [], person.about || '').join(' '));
    WRITE.day = function () {
      var t = (T.day = topic('day', 'Your day', 'My day'));
      opener(t,
        shift ? V.pick('dayAs', ['Now let me walk you through a shift.', 'So what does a whole shift look like? Like this.'])
          : say('dayA', { exec: ['Now my day. It is mostly other people bringing me things to decide.', 'So what does a day look like from up here? Roughly this.'].slice(1), 'new': ['My day is still the day of somebody who asks a lot. Like this.', 'So what do they let me do all day? This.'], mgr: ['Now my day. Half of it belongs to other people.', 'So what does a day look like when a team hangs on it? Roughly this.'], any: ['Now let me walk you through a normal day.', 'So what does a whole day look like? Roughly this.', 'Let me take you through my day, start to finish.'] }),
        shift ? V.pick('dayQs', ['My shift? Sure.', 'A normal shift goes like this.']) : V.pick('dayQ', ['My day? Sure.', 'A normal day goes like this.', 'Glad you asked. Here is a normal day.']));
      var day = (person.day || []).filter(Boolean);
      if (day.length) day.forEach(function (d, i) { add(t, sent(d), { n: i + 1, of: day.length }); });
      else {
        var ts = []; for (var k = 0; k < 9 && ts.length < 4; k++) { var x = task(k); if (x && ts.indexOf(x) < 0) ts.push(x); }
        var forms = [function (x) { return 'Part of the day I am ' + x + '.'; }, function (x) { return 'Then there is ' + x + '.'; }, function (x) { return 'A good share of my time goes on ' + x + '.'; }, function (x) { return 'And somewhere in between I am ' + x + '.'; }];
        ts.forEach(function (x, i) { add(t, forms[i % forms.length](x), { n: i + 1, of: ts.length }); });
        var ms = (dept.meetings || []).slice(0, 2).map(function (m) { return 'the ' + L(m); });
        if (ms.length) add(t, 'And there are the meetings: ' + list(ms) + '.');
      }
      var now = task(5 + v);
      if (now) add(t, V.pick('dayE', ['Right before you walked up, I was ' + now + '.', 'When you arrived I was in the middle of ' + now + '.', 'Just now I was ' + now + '.']));
      t.resume = 'Back to my day.';
    };

    /* =============================== what slows me down =============================== */
    WRITE.bottleneck = function () {
      var t = (T.bottleneck = topic('bottleneck', 'What slows you down?', 'Bottleneck'));
      opener(t,
        say('bnA', { exec: ['You should also hear what keeps me waiting.', 'Now the honest part: what slows me down.'], mgr: ['You should also hear what holds my team up, me included.', 'Now the honest part: what slows me down.'], hands: ['What gets in my way? That is quickly told.', 'If you ask me what slows this job down, I do not have to think long.'], 'new': ['Now the honest part: what slows me down, apart from being new.', 'You should also hear what I trip over.'], any: ['Now the honest part: what slows me down.', 'You should also hear what gets in my way.', 'If you ask me what slows this job down, I do not have to think long.'] }),
        V.pick('bnQ', ['What slows me down? I do not have to think long.', 'Good question, and I have the answer ready.']));
      if (person.pain) add(t, sent(person.pain));
      /* the workflow it belongs to: the one that speaks of the same things, else the heaviest one I do or run */
      var pool = wfs.filter(function (w) { return w.stand === 'doer' || w.stand === 'boss' || w.stand === 'exec'; }), hit = null, best = 1.9;
      if (person.pain) pool.forEach(function (w) { var n = shared(person.pain, w.name + ' ' + w.wf.manual.steps.join(' ') + ' ' + w.wf.manual.pain); if (n > best) { best = n; hit = w; } });
      var top = hit || pool.slice().sort(function (a, b) { return b.hours - a.hours || a.k - b.k; })[0] || (person.pain ? null : wfs[0]);
      if (top) {
        var mt = top.wf.manual && top.wf.manual.time, MT = timeWords(mt), PER = mt && mt.per ? ' per ' + mt.per : '', amt = weekAmount(top.wf.saving && top.wf.saving.perWeek), wk = weekPhrase(top.wf.saving && top.wf.saving.perWeek), crew = top.stand === 'boss' ? top.mine.length : top.crew.length;
        add(t, top.stand === 'doer' ? (hit ? V.pick('bn1', ['The workflow behind that is ' + top.label + '. ', 'That is ' + top.label + ' in one sentence. ']) : V.pick('bn1b', ['By the hours, my biggest one is ' + top.label + '. ', 'Count the hours and it is ' + top.label + '. '])) + (MT ? 'By hand it takes me about ' + MT + PER + '. ' : '') + (amt ? 'With AI I would get ' + amt + ' back.' : '')
          : top.stand === 'boss' ? (hit ? V.pick('bn2h', ['You see it best in ' + top.label + '. ', 'It shows most in ' + top.label + '. ']) : V.pick('bn2', ['In my team the hours go into ' + top.label + '. ', 'The one that costs my people the most is ' + top.label + '. '])) + (MT ? 'By hand that is about ' + MT + PER + (crew > 1 ? ', and ' + num(crew) + ' people do it' : '') + '. ' : '') + (wk ? 'AI could give back ' + wk + '.' : '')
            : top.stand === 'exec' ? (hit ? V.pick('bn3h', ['It comes from ' + top.label + '. ', 'Look at ' + top.label + ' and you see why. ']) : V.pick('bn3x', ['Of everything that runs below me, ' + top.label + ' costs the most. ', 'Among the workflows I answer for, look at ' + top.label + ' first. '])) + (MT ? 'By hand that is about ' + MT + PER + '. ' : '') + (wk ? 'AI could give back ' + wk + '.' : '')
              : 'The heaviest workflow I come near is ' + top.label + '.');
      }
      var firstAi = person.ai && person.ai.first ? noEnd(person.ai.first) : '';
      if (firstAi) add(t, V.pick('bn3', ['If I could have one thing tomorrow, it would be this: ', 'What I would automate first: ', 'What I would ask for first: ']) + L(firstAi) + '.');
      else if (top) {
        var tls = ((top.wf.ai && top.wf.ai.tools) || []).slice(0, 2).map(function (x) { return x.replace(/\s*\([^)]*\)/g, ''); });
        add(t, V.pick('bn3b', ['If I could hand one thing to a machine tomorrow, it would be that workflow.', 'That workflow is what I would automate first.']) + (tls.length ? ' The tools exist already, ' + list(tls) + ' for example.' : ''));
      }
      t.resume = 'Back to what slows me down.';
    };

    /* =============================== who I work with =============================== */
    WRITE.people = function () {
      var t = (T.people = topic('people', 'Who do you work with?', 'People')), used = {};
      opener(t,
        say('ppA', { exec: ['You should also know the people who bring me things.', 'Now the people. I only know what they tell me.'], head: ['Now the people. A department is not its chart.', 'You should also know who I count on.'], mgr: ['Now the people. Most of my work is theirs.', 'Let me tell you who does what around me.'], 'new': ['Now the people who put up with my questions.', 'Let me tell you who I learn from and who I work for.'], hands: ['Now the people. You cannot do this job alone.', 'Let me tell you who is before me and who comes after.'], any: ['You should also know who I depend on, and who depends on me.', 'Let me tell you who my work comes from and where it goes.'] }),
        V.pick('ppQ', ['Who do I work with? Let me count.', 'Sure. Let me go through them.']));
      /* the person above me: what they decide, and what goes up and down */
      function up() {
        if (!mgr) return;
        met[mgr.id] = 1; used[mgr.roleId] = 1;
        var c = tally[mgr.roleId], twin = mgr.roleId === me, dm = twin ? '' : dayWithMe(mgr), M = fn(mgr);
        add(t, say('up', { hands: ['My boss is ' + full(mgr) + '.', 'Above me is ' + full(mgr) + '.'], any: ['Above me is ' + full(mgr) + '.', (/partner|counsel|principal|attorney/i.test(title) ? 'The one I answer to is ' : 'My manager is ') + full(mgr) + '.', 'Then there is ' + (/partner|counsel|principal|attorney/i.test(title) ? 'the person I answer to, ' : 'my manager, ') + full(mgr) + '.'] }) + ' ' + (twin ? uc1(M) + ' does the same work and leads our group.' : dm ? uc1(M) + ' ' + dm + '.' : about(mgr, title + ' ' + (c ? docsOf(c) : dept.name), M)));
        if (c) add(t, uc1(between(c, M)));
        else if (!twin) {
          var c3 = chore(mgr, title + ' ' + (person.tasks || []).join(' '), 1);
          if (c3) add(t, V.pick('meet', ['On paper nothing goes straight from me to ' + M + '. We meet over ' + c3 + '.', 'I do not send ' + M + ' any papers. Where we do meet is ' + c3 + '.']));
        }
      }
      /* the people below me, role by role: what they do and what passes between us */
      function team() {
        if (!reports.length) return;
        var by = {}, keys = []; reports.forEach(function (q) { if (!by[q.roleId]) { by[q.roleId] = []; keys.push(q.roleId); } by[q.roleId].push(q); });
        if (keys.length === 1 && keys[0] === me) { add(t, 'My group does what I do, ' + num(reports.length) + ' of them. I share out the work and take the questions.'); return; }
        keys = keys.filter(function (k) { return k !== me; });
        keys.sort(function (a, b) { return (tally[b] ? tally[b].w : 0) - (tally[a] ? tally[a].w : 0) || by[b].length - by[a].length; });
        keys.slice(0, 3).forEach(function (k) {
          var g = by[k], q = holder(k) || g[0], c = tally[k], many = g.length > 1;
          used[k] = 1;
          if (many) {
            var f = fact(q, title + ' ' + (c ? docsOf(c) : ''), 150, true), who = lowerName(plural(q.title)), ch = f ? '' : chore(q, title);
            add(t, f ? 'My ' + num(g.length) + ' ' + who + ' ' + f + '.' : 'I have ' + num(g.length) + ' ' + who + '.' + (ch ? ' Their work is things like ' + ch + '.' : ''));
          } else add(t, present(q, '', title + ' ' + (c ? docsOf(c) : '')));
          if (c) { add(t, uc1(naming(k, function (n1) { return between(c, n1, holder(k) ? fn(holder(k)) : n1); }))); }
        });
        if (keys.length > 3) add(t, 'And ' + roll(reports.filter(function (q) { return keys.indexOf(q.roleId) >= 3; }), 4) + '.');
      }
      /* colleagues: who they are, and what I get from them or give them */
      function across(max) {
        inside.filter(function (c) { return !used[c.ref] && !isMgr(c.who) && !isRep(c.who); }).slice(0, max).sort(function (a, b) { return a.first - b.first; }).forEach(function (c, i) {
          used[c.ref] = 1;
          add(t, present(c.who, inDept(c.ent), title + ' ' + docsOf(c)));
          add(t, uc1(between(c, fn(c.who))));
        });
      }
      /* the world outside */
      function out() {
        if (outside.length) {
          outside.slice(0, 2).forEach(function (c, i) {
            var n = party(c.ent);
            var bt = between(c, n), f0 = c.flows[0]; if (B(uc1(bt)).some(function (b) { return said[b.text]; })) bt = (f0.out ? 'What ' + n + ' gets from me is the ' : 'What I get from ' + n + ' is the ') + L(f0.doc) + '.';      // told word for word in its workflow already
            add(t, (i ? 'And there is ' + n + '. ' : say('po1', { hands: ['From outside I see ' + n + '. ', 'And then ' + n + ', from outside. '], any: ['Outside the building I deal with ' + n + '. ', 'My line to the outside is ' + n + '. ', 'Then there is somebody who does not work here, ' + n + '. '] })) + uc1(bt));
          });
          if (outside.length > 2) add(t, 'I also have ' + list(outside.slice(2, 5).map(function (c) { return party(c.ent); })) + ' to deal with.');
          return;
        }
        /* nobody outside: who in my team or my department has them instead */
        var best = null;
        (org.departments || []).forEach(function (d) { (d.workflows || []).forEach(function (wf) { (wf.flows || []).forEach(function (f) {
          [[f.from, f.to], [f.to, f.from]].forEach(function (p) {
            if (!outsider(p[0]) || outsider(p[1]) || p[1] === me || !known(p[1])) return;
            var ro = world.roles[p[1]], n = ro.people.some(function (id) { return under[id]; }) ? 3 : ro.deptId === person.deptId ? 2 : 0;
            if (n && (!best || n > best.n)) best = { n: n, party: p[0], role: p[1], ro: ro };
          });
        }); }); });
        if (best) {
          var bh = holder(best.role), P0 = party(entity(best.party)), who = best.ro.people.length === 1 && bh ? (met[bh.id] ? fn(bh) : full(bh) + ', ' + titled(bh)) : (best.n === 3 && best.ro.people.every(function (id) { return under[id]; }) ? 'my ' : 'our ') + lowerName(plural(best.ro.title));
          add(t, V.pick('po0', [uc1(P0) + ' never hears from me directly. That line belongs to ' + who + '.', 'I have no line to ' + P0 + '. ' + uc1(who) + (/s$/.test(who) && best.ro.people.length > 1 ? ' have' : ' has') + ' that one.']));
        }
      }
      if (reports.length) { team(); up(); across(R === 'exec' ? 2 : 2); } else if (R === 'new') { up(); across(3); } else { across(3); up(); }
      out();
      t.resume = 'Back to the people I work with.';
    };

    /* =============================== pay =============================== */
    WRITE.pay = function () {
      var t = (T.pay = topic('pay', 'What does it pay?', 'Pay in Portugal'));
      opener(t,
        V.pick('payA', ['One thing nobody asks out loud: what this job pays.', 'You have not asked, but you are wondering what this job pays.']),
        V.pick('payQ', ['What does it pay? Fair question.', 'The pay. Sure, I will be straight with you.']));
      var sal = person.salary || (pot && pot.salary) || null, est = !person.salary;
      if (sal) {
        var pc = chore(person), PS = salaryWords(sal);
        if (pc) add(t, say('payc', { exec: ['For ' + pc + ', and for being the one who answers when it goes wrong, count about ' + PS + ' a year in Portugal, gross base pay.', 'A chair like this pays about ' + PS + ' a year in Portugal, gross base pay. For that you get somebody ' + pc + '.'],
          hands: ['For ' + pc + ', and for everything else you have seen me do, you get about ' + PS + ' a year in Portugal, gross base pay.', 'So what does ' + pc + ' pay? About ' + PS + ' a year in Portugal, gross base pay.'],
          any: ['So what does ' + pc + ' pay? About ' + PS + ' a year in Portugal, gross base pay.', 'For ' + pc + ' and all the rest you have seen, count about ' + PS + ' a year in Portugal, gross base pay.', 'Somebody has to pay me for ' + pc + '. In Portugal that is about ' + PS + ' a year, gross base pay.'] }));
        else add(t, say('pay1', { exec: ['A chair like this one pays about ' + salaryWords(sal) + ' a year in Portugal, gross base pay.', 'In Portugal, count about ' + salaryWords(sal) + ' a year for it, gross and before any bonus.'], any: ['In Portugal this job pays about ' + salaryWords(sal) + ' a year. That is gross base pay.', 'Count about ' + salaryWords(sal) + ' a year in Portugal, gross base pay.', 'My kind of job is at about ' + salaryWords(sal) + ' a year in Portugal, gross base pay.'] }));
        var m0 = Math.round(sal[0] / 14 / 50) * 50, m1 = Math.round(sal[1] / 14 / 50) * 50;
        var MO = euroFull(m0) + ' to ' + euroFull(m1);
        var EST = est ? 'That is a typical range for my level, not a figure for my exact position.' : V.pick('pay3', R === 'exec' ? ['An estimate for Lisbon and Porto. What comes on top is agreed one by one.', 'An estimate for Lisbon and Porto, without bonus.'] : ['An estimate for Lisbon and Porto, without bonus.', 'Take it as an estimate for Lisbon and Porto. Bonus is not in it.', 'That is an estimate for Lisbon and Porto, and it leaves the bonus out.']);
        add(t, V.pick('pay2', ['Salaries here usually come in 14 payments, so that is roughly ' + MO + ' a month before tax.', 'On the payslip that is roughly ' + MO + ' before tax, 14 times a year.', 'Paid out in the usual 14 parts, it comes to roughly ' + MO + ' each time, before tax.', 'Divide it by the usual 14 payments and you are at roughly ' + MO + ' before tax.']) + ' ' + EST);
        var below = reports.filter(function (q) { return q.salary && q.roleId !== me; })[0];
        if (mgr && mgr.salary && mgr.title !== title) add(t, V.pick('pay4', ['For comparison, the level above me, ' + ttl(mgr.title) + ', is at about ' + salaryWords(mgr.salary) + '.', 'One step up, as ' + ttl(mgr.title) + ', it would be about ' + salaryWords(mgr.salary) + '.', 'The next job up is ' + ttl(mgr.title) + ', at about ' + salaryWords(mgr.salary) + '.', 'The job above mine, ' + ttl(mgr.title) + ', pays about ' + salaryWords(mgr.salary) + '.']));
        if (below) add(t, V.pick('pay5', ['And on my team, somebody who starts as ' + ttl(below.title) + ' is at about ' + salaryWords(below.salary) + '.', 'For the job of ' + ttl(below.title) + ', on my team, it is about ' + salaryWords(below.salary) + '.']));
      } else add(t, 'I do not have a figure for my position that I would trust, so I would rather not guess.');
      t.resume = 'Back to the pay.';
    };

    /* =============================== what AI could take over =============================== */
    WRITE.ai = function () {
      var t = (T.ai = topic('ai', 'What could AI take over?', 'AI and my week'));
      var hours = pot ? pot.hours : person.ai && typeof person.ai.hours === 'number' ? person.ai.hours : null;
      var known0 = person.ai && typeof person.ai.hours === 'number', share = hours != null ? Math.round(hours / WEEK * 100) : 0;
      opener(t,
        V.pick('aiA', ['You are probably wondering how much of this a machine could do.', 'Now the question everyone has: how much of my week could AI take over.']),
        share >= 28 ? V.pick('aiQ1', ['How much could AI take over? A lot, honestly.', 'More than I like to admit.']) : share <= 12 ? V.pick('aiQ2', ['Less than you might think.', 'Not as much as the headlines say.']) : V.pick('aiQ3', ['A fair share, but not the part that matters most.', 'Enough to change my week, not enough to replace it.']));
      var firstAi = person.ai && person.ai.first ? noEnd(person.ai.first) : '', goes = firstAi ? ' ' + V.pick('ai2', ['It would start here: ', 'What I would ask for first: ', 'The first hours would come from this: ']) + L(firstAi) + '.' : '';
      if (hours != null) add(t, (known0 ? V.pick('ai1', ['My estimate is about ' + fmtNum(hours) + ' hours of my ' + WEEK + '-hour week. That is ' + share + ' percent.', 'I put it at about ' + fmtNum(hours) + ' hours a week, which is ' + share + ' percent of my time.'])
        : 'I have no measured figure, so take the usual one for my level: about ' + fmtNum(hours) + ' hours a week, ' + share + ' percent of the time.') + goes);
      else if (goes) add(t, goes.slice(1));
      /* what stays: the steps the data leaves with me, else with the people of my own workflows */
      var kept = [], theirs = '';
      wfs.forEach(function (w) { ((w.wf.ai && w.wf.ai.steps) || []).forEach(function (s) {
        if (s.by !== 'human') return; var h = humanStep(w, noEnd(s.text));
        if (h.me && /^I /.test(h.text)) { if (kept.indexOf(h.text) < 0) kept.push(h.text); } else if (!theirs && (w.stand === 'doer' || w.stand === 'boss' || w.stand === 'link')) theirs = h.text;
      }); });
      if (kept.length) add(t, V.pick('ai3', ['What stays with me: ', 'And this I would keep: ']) + kept[0] + '.' + (kept[1] ? ' And ' + kept[1] + '.' : ''));
      else if (theirs) add(t, V.pick('ai3b', ['What stays with a person around here: ', 'And what would stay human: ']) + (/^[A-Z][a-z]+ [a-z]+s\b/.test(theirs) && !/^(The|My) /.test(theirs) ? theirs : lcv(theirs)) + '.');
      if (pot && pot.valuePerPerson > 0) {
        var HR = euro(pot.hourly), VP = euro(pot.valuePerPerson), TV = euro(pot.value), HC = pot.headcount;
        var money = V.pick('ai4', ['In money: an hour of my work costs the company about ' + HR + ' with social security, so those hours are worth about ' + VP + ' a year.', 'Put a price on it. My hour costs the company about ' + HR + ' with social security, so that is about ' + VP + ' a year for one person in my seat.', 'Worth about ' + VP + ' a year, if you count my hour at what it costs with social security, about ' + HR + '.', 'My hour costs about ' + HR + ' with social security. Over a year those hours come to about ' + VP + '.']);
        money += ' ' + (HC > 1 ? V.pick('ai5', ['At its large size ' + company + ' has ' + num(HC) + ' people in my role, so it adds up to about ' + TV + ' a year.', 'With ' + (HC === 2 ? 'both' : 'all ' + num(HC)) + ' of us, at the largest size of ' + company + ', it is about ' + TV + ' a year.', company + ' has up to ' + num(HC) + ' ' + lowerName(plural(title)) + '. Together that is about ' + TV + ' a year.'])
          : V.pick('ai5b', ['I am the only one in this role, so that is the whole figure for ' + company + '.', 'There is only one of me at ' + company + ', so that is all of it.']));
        add(t, money);
        add(t, R === 'exec' || R === 'head' ? V.pick('ai6', ['It is an estimate: hours a week, times ' + ((OS.Potential && OS.Potential.WEEKS) || 46) + ' working weeks, times the loaded cost of an hour.', 'All of it is an estimate, built from hours a week, ' + ((OS.Potential && OS.Potential.WEEKS) || 46) + ' working weeks and the loaded cost of an hour.']) : '');
      }
      t.resume = 'Back to AI and my week.';
    };

    /* ---- the default path: what this person says when the player clicks nothing ---- */
    var wfKeys = wfs.map(function (w) { return 'wf:' + w.id; });
    var talk = ['day', 'bottleneck', 'people', 'ai', 'pay'], loop = ['tour', 'laptop'], i = 0;
    while (i < Math.max(wfKeys.length, talk.length)) { if (wfKeys[i]) loop.push(wfKeys[i]); if (talk[i]) loop.push(talk[i]); i++; }
    ['intro'].concat(loop, ['workflows']).forEach(function (k) { WRITE[k](); });

    return {
      personId: person.id, orgId: org.id, roleId: person.roleId, name: person.name, first: first, title: title, level: person.level, visit: v,
      company: company, deptName: dept.name || '',
      salary: person.salary || (pot && pot.salary) || null, salaryEstimated: !person.salary,
      hours: pot ? pot.hours : person.ai && typeof person.ai.hours === 'number' ? person.ai.hours : null,
      value: pot ? pot.value : 0,
      workflows: wfs.map(function (w) { return { id: w.id, name: w.name, label: w.label, saves: w.saves, hours: w.hours, pct: w.pct, rel: w.rel }; }),
      topics: T, first0: 'intro', loop: loop, places: places, hands: hands,
      mains: ['intro', 'day', 'tour', 'workflows', 'bottleneck', 'people', 'pay', 'ai', 'laptop'],
      lines: {
        wait: V.pick('wait', ['This way.', 'Follow me.', 'Come along.']),
        back: V.pick('backhome', ['One moment, I am on my way back to my place.', 'Give me a second, I am walking back to my place.']),
        resume: V.pick('resume', ['Now, where were we.', 'Where was I.', 'Right, back to it.']),
        again: V.pick('again', ['We have been around once. Stay as long as you like, I will go through it again.', 'That is the whole round. I am happy to go through it once more.']),
        understood: V.pick('ok', ['Good. If my job makes sense to you now, I did mine.', 'Glad it makes sense. Stay as long as you like.']),
        unsure: V.pick('nok', ['Fair enough. Stay as long as you need.', 'No hurry. Ask me whatever is still unclear.']),
        think: V.pick('think', ['Let me think.', 'Good question. Give me a second.', 'Hm. Let me think about that.'])
      }
    };
  };

  /* the full script as plain text, for reading it through (tools/harness-shadow.html#dump=1 and node) */
  Shadow.dumpScript = function (person, world, visit) {
    var s = Shadow.buildScript(person, world, visit), out = [];
    out.push('=== ' + s.name + ', ' + s.title + ' (' + s.level + '), ' + s.deptName + ', ' + s.company + ' ===');
    out.push('path: intro > ' + s.loop.join(' > ') + ' > (again)');
    ['intro'].concat(s.loop, s.mains.filter(function (k) { return k !== 'intro' && s.loop.indexOf(k) < 0; })).forEach(function (k) {
      var t = s.topics[k]; if (!t) return;
      out.push(''); out.push('[' + k + '] chip: "' + t.label + '"');
      if (t.auto.length) out.push('   (auto)  ' + t.auto.map(function (b) { return b.text; }).join(' '));
      if (t.ask.length) out.push('   (asked) ' + t.ask.map(function (b) { return b.text; }).join(' '));
      t.beats.forEach(function (b) {
        var tag = (b.at ? '@' + b.at + (b.walk ? '>' : '') : '') + (b.lap ? ' ' + b.lap.mode + (b.lap.step >= 0 ? '#' + (b.lap.step + 1) : '') : '');
        out.push('   ' + (b.room ? b.text.replace('{room}', 'This is the meeting room') : b.text) + (tag ? '   {' + tag.replace(/^\s+/, '') + '}' : ''));
      });
    });
    return out.join('\n');
  };

  if (!root.document) return;   // node: only the script builder

  /* ====================================================================================================
     Part 2. Playing the script: the clock, the default path, steering, the world.
     ==================================================================================================== */

  var doc = root.document;
  var TYPE_MS = 22, CHAR_MS = 55, HOLD_MS = 1400, WALK_MAX = 12000;
  var SPEEDS = [1, 1.5, 2, 0.75];
  var S = null, ui = null, sample = null, sampleTried = false, askOff = false, askCoolUntil = 0;
  var lastTick = 0, lastOwn = 0, timer = null, localDone = {};
  var proj = { x: 0, y: 0, vis: true }, live = false;

  function has(mod, fn) { return !!(OS[mod] && typeof OS[mod][fn] === 'function'); }
  /* every engine hook is optional: a missing one is skipped and the talk goes on */
  function hook(mod, fn) {
    if (!has(mod, fn)) return undefined;
    try { return OS[mod][fn].apply(OS[mod], Array.prototype.slice.call(arguments, 2)); }
    catch (e) { if (root.console) console.error('[shadow] OS.' + mod + '.' + fn, e); return undefined; }
  }
  function hashOpts() {
    var o = {}, h = String((root.location && root.location.hash) || '').replace(/^#/, '');
    if (h.indexOf('shadow') < 0) return o;
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), val = i < 0 ? '1' : kv.slice(i + 1);
      if (k.indexOf('shadow') !== 0 || k === 'shadow') return;
      try { val = decodeURIComponent(val); } catch (e) { /* keep raw */ }
      o[k.slice(6)] = val;
    });
    return o;
  }
  function storeGet(k, d) { try { return OS.store ? OS.store.get(k, d) : d; } catch (e) { return d; } }
  function storeSet(k, val) { try { if (OS.store) OS.store.set(k, val); } catch (e) { /* no storage */ } }

  /* ---------- the spoken voice (js/ui/voice.js, optional like every other module) ----------
     Each line is said aloud as it starts, in a woman's or a man's voice after the person (p.voice, p.seed). The talk
     waits for the voice before the next line, the words on screen follow the voice (word by word where it reports
     its words, sentence by sentence otherwise), and whatever replaces the line cuts the speech. With the voice off,
     or where the browser cannot speak, the person mumbles instead (OS.Sfx.mumble) when sounds are on. The Voice
     button keeps its state in the store key shadow.voice. s.v* is the state of the line being said:
       vWant  the line on screen has not been handed to the voice yet     vPend  it waits because the talk is on hold
       vOn    the voice is on this line (the talk waits for it)           vT, vMax  ms it has been, and the safety cap
       vB, vCap, vCapT   the voice reports its words: the text may show up to vCap, reported at vT = vCapT
       vSent, vSentDue   it does not: the text may show up to the end of the sentence begun, the next one is due at vT = vSentDue
       vTok   changes with every line, so a late callback of an old line is ignored */
  var voiceOn = true;
  var VOICE_GAP = 320;                                  // ms of quiet after a spoken line before the next one starts
  var ICO_SPK = '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>';
  var ICO_VOICE = ICO_SPK + '<path d="M15.5 9.2a4 4 0 010 5.6M18.2 6.6a7.6 7.6 0 010 10.8"/></svg>';
  var ICO_MUTE = ICO_SPK + '<path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  var ICO_NOVOICE = ICO_SPK + '<path d="M15.5 9.2a4 4 0 010 5.6M3.5 3.5l17 17"/></svg>';        // struck through: this browser or this page cannot speak
  function voiceCan() { try { return has('Voice', 'speak') && has('Voice', 'available') && !!OS.Voice.available(); } catch (e) { return false; } }
  function voiceRate(s) { return Math.max(0.85, Math.min(1.5, 1 + (s.speed - 1) * 0.45)); }   // the speed button's 0.75x, 1x, 1.5x, 2x: 0.89, 1, 1.23, 1.45
  function voiceHeld(s) { return !!s.paused || !!s.vCov || !!doc.hidden; }
  /* cut what is being said: the line on screen is about to change, or shadowing ends */
  function voiceCut() {
    var s = S;
    if (s) { s.vTok = (s.vTok || 0) + 1; s.vOn = false; s.vB = false; s.vWant = false; s.vPend = false; }
    if (has('Voice', 'speaking') && hook('Voice', 'speaking')) hook('Voice', 'cancel');
    if (has('Sfx', 'hush')) hook('Sfx', 'hush');                             // and the mumbling that stands in for the voice
  }
  /* the line on screen changed: the one before is cut now, the new one is said from the next frame (several changes in one go count once) */
  function voiceLine() { var s = S; if (!s) return; voiceCut(); s.vWant = true; }
  function voiceStart(s) {
    s.vWant = false;
    var text = s.text; if (!text) return;
    if (voiceHeld(s)) { s.vPend = true; return; }                          // paused or covered: it is said when the talk goes on
    if (!voiceOn || !voiceCan()) { mumble(s); return; }
    var tok = ++s.vTok, rate = voiceRate(s), pk = hook('Voice', 'pick', s.p.voice);
    s.vOn = true; s.vT = 0; s.vCap = 0; s.vCapT = 0; s.vSent = 0; s.vSentDue = 900;
    s.vB = !!(pk && pk.words === true);                                     // a voice known to report its words leads the typing from the first letter
    s.vMax = (text.length * 120 + 5000) / rate;                            // the safety cap: nearly twice the time the line takes to say, and five seconds
    var ok = hook('Voice', 'speak', text, { voice: s.p.voice, seed: s.p.seed, rate: rate,
      onsentence: function (e) { if (S !== s || s.vTok !== tok || !e) return; s.vSent = Math.max(s.vSent, e.end); s.vSentDue = s.vT + (e.end - e.char) * 80 / rate + 2500; },
      onboundary: function (e) { if (S !== s || s.vTok !== tok || !e) return; s.vB = true; s.vCap = Math.max(s.vCap, e.end > e.char ? e.end : e.char + 1); s.vCapT = s.vT; },
      onend: function (r) { if (S === s && s.vTok === tok) voiceOver(s, !!(r && r.ok)); } });
    if (ok && S === s && s.queue && s.queue[s.idx + 1]) hook('Voice', 'prepare', textOf(s, s.queue[s.idx + 1]), { voice: s.p.voice, seed: s.p.seed, rate: rate });   // the line after this one is made while this one is said
    if (!ok && S === s && s.vTok === tok && s.vOn) { s.vOn = false; mumble(s); }
    else if (ok && S === s && s.vOn) hook('Sim', 'arms', s.id, 'talk');     // also for a line shown all at once (previous, next)
  }
  function voiceOver(s, ok) {
    s.vOn = false; s.vB = false;
    if (ok && (s.phase === 'type' || s.phase === 'hold')) s.dwell = Math.max(s.dwell, s.tBeat + VOICE_GAP * s.speed);
    if (s.phase !== 'type') hook('Sim', 'arms', s.id, s.lapOpen ? 'work' : 'idle');   // said to the end: the hands rest (while it types, the typing ends them)
  }
  /* How far the words may be shown while the voice is on the line. A voice that reports its words: up to the word being
     said, then slowly on if it goes quiet about where it is. Any other voice: up to the end of the sentence it has begun,
     typed at the normal pace; if no sentence begins when one is due, everything (the line must never stay blank). */
  function voiceShown(s) {
    if (s.vB) return Math.floor(s.vCap + Math.max(0, s.vT - s.vCapT - 500) * 0.012);
    return s.vT > s.vSentDue ? s.len : s.vSent;
  }
  /* pausing and resuming follow the talk: the Pause button, a panel over the scene, the tab in the background */
  function voiceGate() {
    var s = S; if (!s) return;
    var hold = voiceHeld(s);
    if (hold === !!s.vHold) return;
    s.vHold = hold;
    if (hold) { hook('Voice', 'pause'); if (has('Sfx', 'hush')) hook('Sfx', 'hush'); }
    else if (s.vPend) voiceLine();
    else hook('Voice', 'resume');
  }
  /* no spoken voice for this line: a moment of mumbling while the words are typed, if the sound effects are there and on */
  function mumble(s) {
    if (!has('Sfx', 'mumble') || s.fill || s.phase !== 'type') return;
    try { if (has('Sfx', 'enabled') && !OS.Sfx.enabled()) return; } catch (e) { return; }
    hook('Sfx', 'mumble', { voice: s.p.voice, seed: s.p.seed, dur: Math.max(0.7, Math.min(4.5, s.len * TYPE_MS / 1000 / (s.speed || 1) + 0.3)) });
  }
  function setVoiceOn(on, keep) {
    voiceOn = !!on;
    if (keep) storeSet('shadow.voice', voiceOn ? 1 : 0);
    var s = S;
    if (s) {
      if (!voiceOn) voiceCut();
      else if (!s.vOn && !s.vWant && !s.vPend && s.phase !== 'ask' && s.phase !== 'askwait') voiceLine();   // turned on in the middle of a line: that line is said
    }
    paintVoice();
    OS.bus.emit('shadow:voice', { on: voiceOn });
  }
  function paintVoice() {
    if (!ui || !ui.voice) return;
    var st = null; try { st = has('Voice', 'state') ? OS.Voice.state() : null; } catch (e) { st = null; }
    var can = !!(st && st.available), on = voiceOn && can, who = S ? S.script.first : 'the person';
    var name = can && S ? st[S.p.voice === 'm' ? 'm' : 'f'] : null;
    var label = !st || !st.api ? 'Voice: this browser cannot speak'
      : st.reason === 'no-english' ? 'Voice: no English voice is installed on this device'
        : !can ? (st.reason === 'refused' ? 'Voice: this page was not allowed to speak' : 'Voice: the browser did not answer when asked to speak') + '. Click to try again'
          : voiceOn ? 'Voice on: ' + who + ' speaks every line' + (name ? ' (voice: ' + name + ')' : '') + '. Click to turn it off' : 'Voice off. Click to hear ' + who + ' speak';
    var key = (on ? 1 : 0) + '|' + (can ? 1 : 0) + '|' + label;
    if (key === ui.voiceKey) return;
    ui.voiceKey = key;
    ui.voice.setAttribute('aria-pressed', on ? 'true' : 'false');
    ui.voice.classList.toggle('is-na', !can);
    ui.voice.setAttribute('aria-disabled', can || (st && st.api && st.reason !== 'no-english') ? 'false' : 'true');   // a refusal can be tried again, a missing voice cannot
    ui.voice.setAttribute('aria-label', label); ui.voice.title = label;
    ui.voice.innerHTML = on ? ICO_VOICE : can ? ICO_MUTE : ICO_NOVOICE;
  }

  /* ---------- understood: Atlas owns the progress, Shadow only asks and tells ---------- */
  function isDone(orgId, roleId) {
    if (has('Atlas', 'isDone')) { try { return !!OS.Atlas.isDone(orgId, roleId); } catch (e) { /* fall through */ } }
    return !!localDone[orgId + ':' + roleId];
  }
  function setDone(s, value) {
    value = !!value;
    localDone[s.orgId + ':' + s.roleId] = value;
    if (has('Atlas', 'setDone')) hook('Atlas', 'setDone', s.orgId, s.roleId, value);
    OS.bus.emit('shadow:understood', { orgId: s.orgId, roleId: s.roleId, value: value });
  }

  /* ---------- where things are ---------- */
  function roomOf(s) {
    if (s.room !== undefined) return s.room;
    var pl = hook('Sim', 'places', s.p.floor), list = pl && pl.meeting ? pl.meeting : null;
    if (!list) return (s.room = has('Sim', 'places') ? null : { name: 'the meeting room', dest: null });
    if (!list.length) return (s.room = null);
    var q = list[(s.p.seed || 0) % list.length], m = /^meeting\s*(\d+)$/i.exec(q.name || '');
    var name = m ? 'meeting room ' + m[1] : /board/i.test(q.name || '') ? 'the boardroom' : 'the ' + String(q.name || 'meeting room').toLowerCase();
    var ax = q.ax != null ? q.ax : q.x, az = q.az != null ? q.az : q.z;
    return (s.room = { name: name, dest: { x: ax, z: az, ry: q.ax != null ? Math.atan2(q.x - ax, q.z - az) : (q.ry || 0), pose: 'stand', prop: null } });
  }
  function handsOn(p) { try { return !!(OS.Laptop && OS.Laptop.kindOf && OS.Laptop.kindOf(p) === 'hands'); } catch (e) { return false; } }
  function openLaptop(beat) {
    var s = S; if (!s || s.lapOpen || !s.lapWanted) return;
    if (has('Render', 'moving') && OS.Render.moving()) s.deskPending = true; else hook('Cam', 'deskView', s.id, { hands: handsOn(s.p) });
    var wfId = beat && beat.lap ? beat.lap.wfId : s.script.workflows[0] ? s.script.workflows[0].id : null;
    s.lapOpen = true; s.lapWf = wfId; s.lapMode = null; s.lapStep = null; s.lapMine = true;
    hook('Laptop', 'open', s.id, { wfId: wfId, mode: beat && beat.lap ? beat.lap.mode : 'manual', focus: false });
    s.lapMine = false; s.boundsKey = '';
    if (beat) syncLaptop(beat);
    layout();
  }
  function closeLaptop() {
    var s = S; if (!s || !s.lapOpen) return;
    s.lapOpen = false; s.lapMine = true; s.deskPending = false;
    hook('Laptop', 'close');
    s.lapMine = false;
    hook('Cam', 'deskView', null);
    layoutSoon();
  }
  function syncLaptop(b) {
    var s = S, l = b && b.lap; if (!s || !s.lapOpen || !l) return;
    if (s.lapWf !== l.wfId) { hook('Laptop', 'show', l.wfId); s.lapWf = l.wfId; s.lapMode = null; s.lapStep = null; }
    if (l.mode && s.lapMode !== l.mode) { hook('Laptop', 'setMode', l.mode); s.lapMode = l.mode; s.lapStep = null; }
    if (l.step != null && s.lapStep !== l.step) { hook('Laptop', 'step', l.step); s.lapStep = l.step; }
  }
  /* send the person somewhere. Leaves s.moving true while they are on their way. */
  function goTo(target, beat) {
    var s = S, token = ++s.moveToken, ok;
    function done() {
      if (S !== s || s.moveToken !== token) return;
      s.moving = false; s.loc = target;
      if (target === 'laptop') openLaptop(s.beat && s.beat.lap ? s.beat : beat);   // the line being said by now, not the one that sent them off
    }
    if (target !== 'laptop' && s.lapOpen) closeLaptop();
    s.moving = true; s.moveT = 0; s.goal = target; s.goalBeat = beat;
    if (target === 'desk' || target === 'laptop') ok = hook('Sim', 'sendHome', s.id, done);
    else if (target === 'peer' || target === 'lead') ok = s.script.places[target] != null ? hook('Sim', 'sendToPerson', s.id, s.script.places[target], done) : false;
    else if (target === 'room') { var r = roomOf(s); ok = r && r.dest ? hook('Sim', 'send', s.id, r.dest, done) : false; }
    if ((ok === undefined || ok === false) && s.moving && s.moveToken === token) done();   // no hook, another floor, no way through: stay and keep talking
    return s.moving;
  }

  /* ---------- the script in play ---------- */
  function textOf(s, b) {
    var t = b.text;
    if (b.room) { var r = roomOf(s); t = t.replace('{room}', 'This is ' + (r ? r.name : 'the meeting room')); }
    return t;
  }
  function tourBeats(s, t) {
    if (roomOf(s)) return t.beats.slice();
    var out = t.beats.filter(function (b) { return b.at !== 'room'; }), at = 0;
    for (var i = 0; i < out.length; i++) if (out[i].at === 'desk' && out[i].walk) at = i;
    if (t.noRoom) out.splice(at, 0, { text: t.noRoom });
    return out;
  }
  function playTopic(key, via, o) {
    var s = S, sc = s.script; o = o || {};
    if (key === 'workflows' && sc.workflows.length === 1) key = 'wf:' + sc.workflows[0].id;
    var visit = s.visits[key] || 0, src = sc;
    if (visit) { try { src = Shadow.buildScript(s.p, s.world, visit); } catch (e) { src = sc; } }   // heard before: the same facts, phrased a little differently
    var t = src.topics[key] || sc.topics[key]; if (!t) return false;
    s.visits[key] = visit + 1;
    var beats = key === 'tour' ? tourBeats(s, t) : t.beats.slice();
    var open = o.section ? [] : (via === 'ask' ? t.ask : t.auto).slice();
    if (o.prefix) open.unshift({ text: o.prefix, bridge: true });
    s.queue = open.concat(beats); s.topic = t; s.topicKey = key; s.via = via;
    s.trail.push({ key: key, queue: s.queue, topic: t, via: via }); if (s.trail.length > 14) s.trail.shift();
    var start = 0;
    if (o.section && t.sections[o.section] != null) start = t.sections[o.section];
    if (o.index != null) start = Math.max(0, Math.min(s.queue.length - 1, o.index | 0));
    if (/^wf:/.test(key)) { var w = sc.workflows.filter(function (x) { return 'wf:' + x.id === key; })[0]; hook('Sim', 'setTask', s.id, 'Explaining ' + (w ? w.label : 'a workflow') + ' to a visitor'); }
    else hook('Sim', 'setTask', s.id, key === 'tour' ? 'Showing a visitor around the floor' : 'Explaining the job to a visitor');
    paintChips(); paintProgress(true);
    play(start, o);
    return true;
  }
  function nextKey() {
    var s = S, loop = s.script.loop, n = loop.length;
    for (var k = 0; k < n * 2 + 2; k++) {
      s.pos++;
      if (s.pos >= n) { s.pos = 0; s.lap++; s.newLap = true; }
      var key = loop[s.pos];
      if (!s.script.topics[key]) continue;
      if (key === s.topicKey && n > 1) continue;      // never the same block twice in a row
      if (s.heard[key] === s.lap) continue;           // the player already asked for it in this round
      return key;
    }
    return loop[Math.max(0, s.pos)] || 'day';
  }
  function topicDone() {
    var s = S;
    s.heard[s.topicKey] = s.lap;
    if (s.resume) {
      var r = s.resume; s.resume = null;
      s.queue = r.queue; s.topic = r.topic; s.topicKey = r.key; s.via = 'auto';
      s.queue.splice(r.idx, 0, { text: s.script.lines.resume + ' ' + r.topic.resume, bridge: true });
      s.trail.push({ key: r.key, queue: s.queue, topic: r.topic, via: 'auto' });
      paintChips(); paintProgress(true);
      play(r.idx);
      return;
    }
    var key = nextKey(), again = s.newLap; s.newLap = false;
    playTopic(key, 'auto', again ? { prefix: s.script.lines.again } : null);
  }
  /* say one line. Everything on screen follows from s.beat, s.text, s.shown and s.phase. */
  function speak(b, instant) {
    var s = S;
    s.beat = b; s.text = textOf(s, b); s.len = s.text.length;
    var whole = instant || (OS.reducedMotion && OS.reducedMotion());
    s.tBeat = instant ? s.len * TYPE_MS : 0; s.shown = whole ? s.len : 0;
    s.dwell = CHAR_MS * s.len + HOLD_MS;
    s.phase = whole ? 'hold' : 'type'; s.fill = false;
    hook('Sim', 'arms', s.id, instant ? (s.lapOpen ? 'work' : 'idle') : 'talk');
    if (ui) {
      ui.live.textContent = s.text;
      var nowT = Date.now(); ui.bubble.classList.remove('is-new');
      if (live && !instant && nowT - (s.spokeAt || 0) > 200) { void ui.bubble.offsetWidth; ui.bubble.classList.add('is-new'); }
      s.spokeAt = nowT;
    }
    paintLine(true); paintKick(); paintProgress(false);
    voiceLine();
  }
  function play(i, o) {
    var s = S; o = o || {};
    if (i >= s.queue.length) { topicDone(); return; }
    s.idx = Math.max(0, i); s.virtual = null;
    var b = s.queue[s.idx], need = b.at;
    if (need === 'laptop' && !s.lapWanted) need = s.loc === 'desk' || s.loc === 'laptop' ? null : 'desk';   // the player closed the screen: talk on without it
    if (need && s.loc !== need && !(s.moving && s.goal === need)) goTo(need, b);
    else if (need === 'laptop' && !s.lapOpen && !s.moving) openLaptop(b);
    if (s.moving && !b.walk && !o.instant) {
      s.beat = b; s.phase = 'wait'; s.fill = true; s.text = s.script.lines.wait; s.len = s.text.length; s.shown = s.len; s.tBeat = 0; s.dwell = 0;
      paintLine(true); paintKick(); paintProgress(false);
      voiceLine();
    } else speak(b, !!o.instant);
    syncLaptop(b);
    paintCtl();
  }
  function advance() {
    var s = S;
    if (s.virtual) { var after = s.virtual.after; s.virtual = null; play(after); return; }
    play(s.idx + 1);
  }
  function stepBack() {
    var s = S;
    if (s.virtual) { var a = s.virtual.after; s.virtual = null; cancelAsk(); play(Math.max(0, a - 1), { instant: true }); return; }
    if (s.idx > 0) { play(s.idx - 1, { instant: true }); return; }
    if (s.trail.length > 1) {
      s.trail.pop();
      var prev = s.trail[s.trail.length - 1];
      s.queue = prev.queue; s.topic = prev.topic; s.topicKey = prev.key; s.via = prev.via;
      paintChips(); paintProgress(true);
      play(s.queue.length - 1, { instant: true });
    }
  }
  /* one tick of the conversation, dt in milliseconds */
  function frame(dt) {
    var s = S; if (!s) return;
    if (s.moving) {
      s.moveT += dt;
      if (s.moveT >= WALK_MAX) { s.moveToken++; s.moving = false; s.loc = s.goal; if (s.goal === 'laptop') openLaptop(s.beat && s.beat.lap ? s.beat : s.goalBeat); }   // waited long enough: say it anyway
    }
    if (s.deskPending && s.lapOpen && !OS.Render.moving()) { s.deskPending = false; hook('Cam', 'deskView', s.id, { hands: handsOn(s.p) }); }
    if (followOn && OS.state && OS.state.mode !== 'walk' && !s.lapOpen) {
      s.focusT = (s.focusT || 0) + dt;
      if ((s.moving && s.focusT > 700) || (s.wasMoving && !s.moving)) { s.focusT = 0; focusGuide(s); }
    }
    s.wasMoving = s.moving;
    /* a modal overlay or the industry map over the scene: the talk waits, nobody is listening */
    var covered = !!((OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen()) || doc.body.classList.contains('is-atlas'));
    if (covered !== !!s.vCov) { s.vCov = covered; voiceGate(); }
    if (s.vWant) voiceStart(s);
    if (!s.paused && !covered) {
      if (s.phase === 'wait') { if (!s.moving) speak(s.beat); }
      else if (s.phase === 'type' || s.phase === 'hold') {
        s.tBeat += dt * s.speed;
        if (s.vOn && (s.vT += dt) > s.vMax) voiceOver(s, false);          // the safety cap: a voice that never reports its end does not hold the talk up
        if (s.phase === 'type') {
          var n = Math.min(s.len, Math.floor(s.tBeat / TYPE_MS));
          if (s.vOn) n = Math.max(s.shown, Math.min(n, voiceShown(s), s.shown + Math.max(1, Math.round(dt * s.speed / TYPE_MS))));   // the words appear as they are said, typed and not dropped in
          if (n !== s.shown) { s.shown = n; paintLine(false); }
          if (n >= s.len) {
            if (!s.vOn) hook('Sim', 'arms', s.id, s.lapOpen ? 'work' : 'idle');   // with the voice on the line, the hands keep talking until it has finished
            if (s.beat.ask && s.asking) s.phase = 'askwait'; else s.phase = 'hold';
          }
        }
        if (s.phase === 'hold' && s.tBeat >= s.dwell && !s.vOn && !(s.beat.walk && s.moving)) advance();   // with the voice on, not before the line has been said
      }
    }
    if (!S) return;
    paintTick();
    var now = Date.now();
    if (now - s.clockAt >= 500) { s.clockAt = now; paintClock(); layout(); }
    placeBubble();
  }

  /* ---------- asking Claude, in character (only where the page has the `sample` capability) ---------- */
  function trySample() {
    if (sampleTried) return; sampleTried = true;
    try {
      var c = root.claude;
      if (!c || typeof c.use !== 'function') return;
      Promise.resolve(c.use('sample')).then(function (fn) { sample = typeof fn === 'function' ? fn : null; paintAsk(); }, function () { sample = null; });
    } catch (e) { sample = null; }
  }
  function askPrompt(s, q) {
    var p = s.p, w = s.world, org = w.org, sc = s.script, L = [];
    var dept = w.deptById[p.deptId] || {}, mgr = p.managerId != null ? w.people[p.managerId] : null;
    L.push('You are playing one character in "Cutaway", a learning game about how organizations work. A visitor is shadowing the character at work and asks a question. Answer in character, in the first person.');
    L.push('');
    L.push('CHARACTER');
    L.push('Name: ' + p.name + '. Title: ' + p.title + ' (' + ((OS.level && OS.level(p.level).name) || p.level) + ' level). Company: ' + org.company + ', ' + (org.sector || org.label || '') + '.');
    if (dept.name) L.push('Department: ' + dept.name + '. ' + (dept.purpose || ''));
    L.push(mgr ? 'Reports to: ' + mgr.name + ', ' + mgr.title + '.' : 'Top of the organization chart.');
    L.push('Direct reports: ' + (p.reports.length ? p.reports.length + ' (' + p.reports.slice(0, 8).map(function (id) { return w.people[id].title; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') + ')' : 'none') + '.');
    if (p.about) L.push('In their own words: ' + p.about);
    if (p.day && p.day.length) L.push('A typical day: ' + p.day.join(' '));
    else if (p.tasks && p.tasks.length) L.push('Typical tasks: ' + p.tasks.slice(0, 6).join('; ').replace(/\{\w+\}/g, '...'));
    if (p.pain) L.push('What slows them down: ' + p.pain);
    if (p.tools && p.tools.length) L.push((sc.hands ? 'What they work with: ' : 'On their screen: ') + p.tools.join(', ') + '.');
    if (sc.salary) L.push('Pay for this position in Portugal: about ' + salaryWords(sc.salary) + ' a year gross base (an estimate' + (sc.salaryEstimated ? ' for the level' : '') + ').');
    if (sc.hours != null) L.push('Hours a week current AI could take over: about ' + sc.hours + ' of 40 (an estimate).' + (p.ai && p.ai.first ? ' First to automate: ' + p.ai.first + '.' : ''));
    if (dept.meetings && dept.meetings.length) L.push('Regular meetings: ' + dept.meetings.join(', ') + '.');
    sc.workflows.slice(0, 5).forEach(function (x) {
      var wf = (w.workflows[x.id] || {}).wf; if (!wf || !wf.manual || !wf.ai) return;
      try {
      L.push('');
      L.push('WORKFLOW: ' + wf.name + ' (' + (x.rel === 'mine' ? 'the character does these steps' : x.rel === 'theirs' ? 'run by ' + ((org.departments.filter(function (d) { return d.id === (w.workflows[x.id] || {}).deptId; })[0] || {}).name || 'another department') + ', the character only exchanges documents' : x.rel === 'oversee' ? 'runs in a department that reports to the character' : 'runs in the character\'s department') + ')');
      L.push('Starts when: ' + wf.trigger);
      L.push('By hand: ' + wf.manual.steps.join('; ') + '. Takes ' + timeWords(wf.manual.time) + ' per ' + wf.manual.time.per + '. Pain: ' + wf.manual.pain);
      L.push('With AI: ' + wf.ai.summary + ' Steps: ' + wf.ai.steps.map(function (st) { return '[' + (st.by === 'human' ? 'person' : 'AI') + '] ' + st.text; }).join('; ') + '. Takes ' + timeWords(wf.ai.time) + '. Tools: ' + (wf.ai.tools || []).join(', ') + '.');
      L.push('Saving: ' + (wf.saving.pct || 0) + ' percent, ' + (wf.saving.perWeek || '') + ' (estimate).');
      var fl = wf.flows.filter(function (f) { return f.from === p.roleId || f.to === p.roleId; });
      if (fl.length) L.push('Documents through the character\'s hands: ' + fl.map(function (f) { return f.doc + ' (' + w.entity(f.from).title + ' to ' + w.entity(f.to).title + ': ' + f.what + ')'; }).join(' '));
      } catch (e) { /* leave this workflow out */ }
    });
    L.push('');
    L.push('RULES');
    L.push('Speak as ' + p.first + ' would to a curious visitor: warm, plain, specific. Two to four short sentences, at most 80 words. Use only the facts above. If the answer is not in them, say what you do know from this job and that the rest is beyond your desk. Call every number an estimate. Plain text only: no lists, no headings, no markdown, no emojis, no exclamation marks, no dashes. American English.');
    L.push('');
    L.push('The visitor asks: ' + q);
    return L.join('\n');
  }
  function cancelAsk() {
    var s = S; if (!s || !s.asking) return;
    var a = s.asking; s.asking = null;
    try { if (a.ctl) a.ctl.abort(); } catch (e) { /* ignore */ }
    paintAsk();
  }
  function note(text) { if (ui) ui.note.textContent = text || ''; }
  function ask(q) {
    var s = S; q = clean(q).slice(0, 240);
    if (!s || !sample || askOff || !q) return false;
    if (Date.now() < askCoolUntil) { note('Too many questions for now. Try again in a little while.'); return false; }
    cancelAsk();
    var after = s.virtual ? s.virtual.after : s.phase === 'hold' ? s.idx + 1 : s.idx;
    var a = { q: q, ctl: typeof AbortController === 'function' ? new AbortController() : null };
    s.paused = false; s.asking = a; note('');
    speak({ text: s.script.lines.think, ask: true, kick: 'Your question' });
    s.virtual = { after: after };
    paintAsk(); paintCtl();
    function mine() { return S === s && s.asking === a; }
    var opts = { onText: function (u) { if (!mine() || !u) return; s.beat = { text: '', ask: true, ai: true, kick: 'Answer to your question' }; s.text = clean(u.text); s.len = s.text.length; s.shown = s.len; s.phase = 'ask'; paintLine(true); paintKick(); } };
    if (a.ctl) opts.signal = a.ctl.signal;
    var pr;
    try { pr = sample(askPrompt(s, q), opts); } catch (e) { pr = Promise.reject(e); }
    Promise.resolve(pr).then(function (res) {
      if (!mine()) return;
      s.asking = null;
      s.beat = { text: '', ask: true, ai: true, kick: 'Answer to your question' };
      s.text = clean((res && res.text) || s.text); s.len = s.text.length; s.shown = s.len;
      s.phase = 'hold'; s.tBeat = 0; s.dwell = CHAR_MS * s.len + HOLD_MS + 1600;
      if (res && res.truncated) note('The answer was cut short.');
      if (ui) ui.live.textContent = s.text;
      paintLine(true); paintKick(); paintAsk();
      voiceLine();                                                        // the answer is said once all of it is there
    }, function (err) {
      if (!mine()) return;
      s.asking = null;
      var code = err && err.code, kept = err && err.text ? clean(err.text) : '';
      if (code === 'not_granted' || code === 'sampling_disabled' || code === 'not_declared' || code === 'capability_disabled' || code === 'capability_removed') { askOff = true; }
      else if (code === 'rate_limited') { askCoolUntil = Date.now() + 45000; note('Too many questions for now. Try again in a little while.'); }
      else if (code === 'session_expired') note('Sign in again to ask questions.');
      else if (code === 'refused') { kept = ''; note('That question could not be answered. Try asking it another way.'); }
      else if (code !== 'cancelled') note(kept ? 'The answer was interrupted.' : 'The answer did not arrive. You can ask again.');
      paintAsk();
      if (kept && code !== 'cancelled') { s.text = kept; s.len = kept.length; s.shown = s.len; s.phase = 'hold'; s.tBeat = 0; s.dwell = CHAR_MS * s.len + HOLD_MS; paintLine(true); }
      else advance();
    });
    return true;
  }

  /* ====================================================================================================
     Part 3. The interface: bubble over the head, dialogue panel, header strip.
     ==================================================================================================== */

  function icon(name, size) { return OS.ui && OS.ui.icon ? OS.ui.icon(name, size) : ''; }
  function esc(s) { return OS.esc ? OS.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var ICO_PAUSE = '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
  var MAIN_LABEL = { intro: 'Who are you?', day: 'Your day', tour: 'Show me around', workflows: 'Explain a workflow', bottleneck: 'What slows you down?', people: 'Who do you work with?', pay: 'What does it pay?', ai: 'What could AI take over?', laptop: 'Show me your screen' };

  function build() {
    if (ui) return ui;
    var r = doc.createElement('div');
    r.className = 'sh-root'; r.hidden = true;
    r.innerHTML =
      '<div class="sh-bubble is-off" aria-hidden="true"><div class="sh-bubble__in"><span class="sh-bubble__who" data-r="bWho"></span>' +
        '<p class="sh-bubble__text"><span class="sh-typed" data-r="bTyped"></span><span class="sh-rest" data-r="bRest"></span></p><i class="sh-bubble__tail"></i></div></div>' +
      '<header class="sh-head panel" role="region" aria-label="Shadowing">' +
        '<div class="sh-head__who"><span class="kicker">Shadowing</span><b class="sh-head__name" data-r="name"></b></div>' +
        '<dl class="sh-head__facts">' +
          '<div class="sh-fact"><dt>Time</dt><dd class="num" data-r="time">0:00</dd></div>' +
          '<div class="sh-fact" data-r="payBox"><dt>Pay in Portugal</dt><dd data-r="pay"></dd></div>' +
          '<div class="sh-fact" data-r="aiBox"><dt>AI could take</dt><dd data-r="ai"></dd></div>' +
        '</dl>' +
        '<div class="sh-head__acts">' +
          '<button type="button" class="btn sh-ok" data-sh="ok" aria-pressed="false" title="Tick this once you understand the position. It fills the map."><span class="sh-ok__box">' + icon('check', 14) + '</span><span data-r="okText">I understand this position</span></button>' +
          '<button type="button" class="btn btn--ghost sh-stop" data-sh="stop" title="Stop shadowing (Esc)">' + icon('close', 16) + '<span>Stop<span class="sh-stop__long"> shadowing</span></span></button>' +
        '</div>' +
        '<p class="sh-head__worth" data-r="worth" hidden></p>' +
      '</header>' +
      '<section class="sh-dock panel" role="region" aria-label="Conversation">' +
        '<div class="sh-dock__top">' +
          '<div class="sh-who"><i class="lvdot" data-r="dot"></i><b data-r="who"></b><span class="sh-who__title" data-r="title"></span></div>' +
          '<div class="sh-ctl" role="group" aria-label="Playback">' +
            '<button type="button" class="btn btn--ghost btn--icon sh-ctl__b" data-sh="back" aria-label="Previous line" title="Previous line">' + icon('chevLeft', 16) + '</button>' +
            '<button type="button" class="btn btn--icon sh-ctl__b sh-ctl__play" data-sh="pause" aria-label="Pause" title="Pause" data-r="play">' + ICO_PAUSE + '</button>' +
            '<button type="button" class="btn btn--ghost btn--icon sh-ctl__b" data-sh="next" aria-label="Next line" title="Next line">' + icon('chevRight', 16) + '</button>' +
            '<button type="button" class="btn btn--ghost sh-ctl__b sh-ctl__speed num" data-sh="speed" data-r="speed" title="Reading speed">1x</button>' +
            '<button type="button" class="btn btn--ghost btn--icon sh-ctl__b sh-ctl__voice" data-sh="voice" data-r="voice" aria-pressed="false" aria-label="Voice" title="Voice">' + ICO_MUTE + '</button>' +
            '<button type="button" class="btn btn--ghost sh-ctl__b sh-ctl__min" data-sh="min" data-r="min" aria-expanded="true" aria-label="Fold the conversation away" title="Fold the conversation away"><span class="sh-ctl__minlabel">Options</span><span data-r="minIco">' + icon('chevDown', 16) + '</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="sh-kick"><span class="kicker" data-r="kick"></span><span class="sh-kick__ai" data-r="aiTag" hidden>' + icon('sparkle', 12) + 'AI-generated, may be wrong</span></div>' +
        '<p class="sh-line" data-r="line" aria-hidden="true"><span class="sh-typed" data-r="lTyped"></span><span class="sh-rest" data-r="lRest"></span></p>' +
        '<div class="sh-prog" data-r="prog" aria-hidden="true"></div>' +
        '<div class="sh-opts" data-r="opts">' +
          '<div class="sh-chips sh-chips--ctx" data-r="ctx" role="group" hidden></div>' +
          '<div class="sh-chips sh-chips--main" data-r="chips" role="group" aria-label="Topics"></div>' +
        '</div>' +
        '<form class="sh-ask" data-r="ask" hidden>' +
          '<label class="sr-only" for="sh-ask-q">Ask your own question</label>' +
          '<input id="sh-ask-q" class="field" type="text" maxlength="240" autocomplete="off" enterkeyhint="send" placeholder="Ask your own question" data-r="q">' +
          '<button type="submit" class="btn" data-r="askBtn">' + icon('sparkle', 15) + '<span>Ask</span></button>' +
          '<p class="sh-ask__note" data-r="note" aria-live="polite"></p>' +
        '</form>' +
        '<p class="sr-only" aria-live="polite" data-r="live"></p>' +
      '</section>';
    ui = { root: r, bubble: r.querySelector('.sh-bubble'), head: r.querySelector('.sh-head'), dock: r.querySelector('.sh-dock'), okBtn: r.querySelector('.sh-ok') };
    [].forEach.call(r.querySelectorAll('[data-r]'), function (n) { ui[n.getAttribute('data-r')] = n; });
    r.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-sh]'); if (!t || !S) return;
      act(t.getAttribute('data-sh'), t);
    });
    ui.ask.addEventListener('submit', function (e) { e.preventDefault(); if (S && ask(ui.q.value)) ui.q.value = ''; });
    ui.line.addEventListener('click', function () { if (S && S.phase === 'type') { S.tBeat = S.len * TYPE_MS; S.shown = S.len; paintLine(false); } });
    doc.body.appendChild(r);
    return ui;
  }
  function act(what, el) {
    var s = S; if (!s) return;
    if (what === 'stop') Shadow.stop();
    else if (what === 'ok') { var val = !isDone(s.orgId, s.roleId); setDone(s, val); paintOk(); Shadow.say(val ? s.script.lines.understood : s.script.lines.unsure); }
    else if (what === 'back') stepBack();
    else if (what === 'next') { cancelAsk(); if (s.phase === 'wait') speak(s.beat, true); else advance(); }
    else if (what === 'pause') { s.paused = !s.paused; paintCtl(); }
    else if (what === 'speed') {
      s.speed = SPEEDS[(SPEEDS.indexOf(s.speed) + 1) % SPEEDS.length]; storeSet('shadow.speed', s.speed); paintCtl();
      hook('Voice', 'setRate', voiceRate(s)); if (s.vOn) s.vMax = (s.len * 120 + 5000) / voiceRate(s);   // the voice takes the new pace from its next sentence
    }
    else if (what === 'voice') {
      if (voiceCan()) setVoiceOn(!voiceOn, true);
      else if (has('Voice', 'retry')) { hook('Voice', 'retry'); if (voiceCan()) setVoiceOn(true, true); else paintVoice(); }   // refused before: this click is a fresh try
    }
    else if (what === 'min') setMin(!ui.dock.classList.contains('is-min'), true);
    else if (what === 'map') { var wfId = el.getAttribute('data-wf'); Shadow.stop(); if (typeof OS.showWorkflowOnMap === 'function') OS.showWorkflowOnMap(wfId); }
    else if (what === 'topic') Shadow.topic(el.getAttribute('data-id'), el.getAttribute('data-sec') ? { section: el.getAttribute('data-sec') } : undefined);
    if (S && S.vWant) voiceStart(S);   // said from inside the click where that is possible: some browsers (iOS) want the first words of a page to come from a tap
  }

  /* Folded, the panels shrink to the name, previous, pause, next and the timeline: the bubble carries the talk.
     The choice is kept for the next person. */
  function setMin(on, keep) {
    if (!ui) return;
    on = !!on;
    var turn = function () { ui.root.classList.toggle('is-min', on); ui.dock.classList.toggle('is-min', on); };
    if (keep && S && ui.dock.animate && !(OS.reducedMotion && OS.reducedMotion())) glide(turn); else { glideEnd(); turn(); }
    var label = on ? 'Show the words, the topics and the facts' : 'Fold the conversation away';
    ui.min.setAttribute('aria-expanded', on ? 'false' : 'true'); ui.min.setAttribute('aria-label', label); ui.min.title = label;
    ui.minIco.innerHTML = icon(on ? 'chevUp' : 'chevDown', 16);
    if (keep) storeSet('shadow.min', on ? 1 : 0);
    layoutSoon();
  }

  /* The fold glides (js/ui/game.js does the same with its card): both boxes go from the size they have to the size they get, the
     controls slide to their new place, the words, topics and facts fade where they stand and are taken away at the end. The state
     itself changes at once. A second click half way starts from what is on the screen at that moment. */
  var GLIDE_MS = 280, GLIDE_FADE = '.sh-kick, .sh-line, .sh-opts, .sh-ask, .sh-head__facts, .sh-head__worth', GLIDE_MOVE = '.sh-dock__top, .sh-dock > .sh-prog, .sh-head__who, .sh-head__acts', gliding = null;
  function glideLook() {
    return [ui.head, ui.dock].map(function (box) {
      var b = box.getBoundingClientRect(), look = { box: box, w: b.width, h: b.height, parts: [] };
      Array.prototype.forEach.call(box.querySelectorAll(GLIDE_FADE + ', ' + GLIDE_MOVE), function (e) {
        var r = e.getBoundingClientRect(), cs; if (r.width < 1 || r.height < 1) return;
        cs = root.getComputedStyle(e);
        look.parts.push({ e: e, x: r.left - b.left - box.clientLeft, y: r.top - b.top - box.clientTop, w: r.width, h: r.height, o: +cs.opacity, d: cs.display });
      });
      return look;
    });
  }
  function glide(turn) {
    var was = glideLook(), now, g; glideEnd(); turn(); layout(); now = glideLook();
    g = gliding = { anims: [], kept: [], t: 0 };
    function run(e, from, to, mid) { g.anims.push(e.animate(mid ? [from, mid, to] : [from, to], { duration: GLIDE_MS, easing: 'ease', fill: 'both' })); }
    function same(list, e) { return list.filter(function (x) { return x.e === e; })[0]; }
    ui.root.classList.add('is-gliding');
    was.forEach(function (a, i) {
      var b = now[i];
      run(a.box, { width: a.w + 'px', height: a.h + 'px' }, { width: b.w + 'px', height: b.h + 'px' });
      a.parts.forEach(function (p) {
        var q = same(b.parts, p.e), st = p.e.style;
        if (q) return run(p.e, { transform: 'translate(' + (p.x - q.x + (p.e.classList.contains('sh-head__acts') ? p.w - q.w : 0)) + 'px,' + (p.y - q.y) + 'px)', opacity: p.o }, { transform: 'none', opacity: q.o });      // the buttons of the header hold on to its right edge
        g.kept.push({ e: p.e, css: p.e.getAttribute('style') });
        st.display = p.d; st.position = 'absolute'; st.left = p.x + 'px'; st.top = p.y + 'px'; st.width = p.w + 'px'; st.height = p.h + 'px'; st.minHeight = '0'; st.maxHeight = 'none'; st.margin = '0';
        run(p.e, { opacity: p.o }, { opacity: 0 }, { opacity: 0, offset: 0.5 });          // the words are gone before the controls slide over their place
      });
      b.parts.forEach(function (q) { if (!same(a.parts, q.e)) run(q.e, { opacity: 0 }, { opacity: q.o }, { opacity: 0, offset: 0.4 }); });
    });
    layout();
    (function follow() { if (gliding !== g) return; layout(); placeBubble(); root.requestAnimationFrame(follow); })();
    g.anims[0].onfinish = function () { if (gliding === g) glideEnd(); };
    g.t = setTimeout(function () { if (gliding === g) glideEnd(); }, GLIDE_MS + 220);       // a tab in the background plays no animation
  }
  function glideEnd() {
    var g = gliding; if (!g) return; gliding = null; clearTimeout(g.t);
    g.anims.forEach(function (a) { a.onfinish = null; a.cancel(); });
    g.kept.forEach(function (k) { if (k.css == null) k.e.removeAttribute('style'); else k.e.setAttribute('style', k.css); });
    if (ui) { ui.root.classList.remove('is-gliding'); layout(); }
  }

  /* ---------- painting ---------- */
  function paintHead() {
    var s = S, sc = s.script;
    ui.name.textContent = sc.name;
    ui.who.textContent = sc.name; ui.title.textContent = sc.title;
    ui.dot.className = 'lvdot lv-' + sc.level;
    ui.bWho.textContent = sc.first;
    ui.payBox.hidden = !sc.salary; ui.pay.textContent = sc.salary ? salaryWords(sc.salary) + (sc.salaryEstimated ? ' (level)' : '') : '';
    ui.aiBox.hidden = sc.hours == null; ui.ai.textContent = sc.hours != null ? fmtNum(sc.hours) + ' h a week' : '';
    ui.payBox.title = 'Gross base pay per year in Portugal. An estimate.'; ui.aiBox.title = 'Hours of a 40-hour week current AI could take over. An estimate.';
    ui.q.placeholder = 'Ask ' + sc.first + ' your own question';
    paintOk(); paintClock();
  }
  function paintOk() {
    var s = S; if (!s || !ui) return;
    var on = isDone(s.orgId, s.roleId);
    ui.okBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    ui.okBtn.classList.toggle('btn--primary', !on);
    ui.okText.textContent = on ? 'Position understood' : 'I understand this position';
    ui.okBtn.title = on ? 'Click to take it back' : 'Tick this once you know the position well enough';
    var worth = '';
    if (on && has('Atlas', 'share')) {
      var v = s.script.value || 0, tot = OS.Potential && OS.Potential.total ? OS.Potential.total(s.orgId) : 0, shr = null;
      try { shr = OS.Atlas.share(s.orgId); } catch (e) { shr = null; }
      var org = s.world.org.label || 'industry';
      if (v > 0 && tot > 0) { var pc = v / tot * 100; worth = 'Worth ' + (pc < 10 ? (Math.round(pc * 10) / 10) : Math.round(pc)) + '% of the ' + org.toLowerCase() + ' map'; }
      if (typeof shr === 'number' && isFinite(shr)) worth += (worth ? '. ' : '') + Math.round(shr * 100) + '% of it understood';
    }
    ui.worth.hidden = !worth; ui.worth.textContent = worth;
    layoutSoon();
  }
  function paintClock() {
    var s = S; if (!s || !ui) return;
    var sec = Math.max(0, Math.floor((Date.now() - s.t0) / 1000)), m = Math.floor(sec / 60), ss = sec % 60;
    ui.time.textContent = m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function paintCtl() {
    var s = S; if (!s || !ui) return;
    ui.play.innerHTML = s.paused ? icon('play', 16) : ICO_PAUSE;
    ui.play.setAttribute('aria-label', s.paused ? 'Play' : 'Pause'); ui.play.title = s.paused ? 'Play' : 'Pause';
    ui.play.classList.toggle('is-paused', !!s.paused);
    ui.speed.textContent = s.speed + 'x'; ui.speed.setAttribute('aria-label', 'Reading speed ' + s.speed + ' times. Click to change.');
    ui.root.classList.toggle('is-paused', !!s.paused);
    voiceGate();                                                          // Pause pauses the voice, Play lets it go on
  }
  function paintKick() {
    var s = S, b = s.beat || {}, t = s.topic, parts = [];
    if (b.kick) parts.push(b.kick);
    else if (b.say) parts.push('By the way');
    else {
      parts.push(t ? t.kicker : '');
      if (s.fill) parts.push('On the way');
      else if (b.sec === 'manual') parts.push(b.n ? 'By hand, step ' + b.n + ' of ' + b.of : 'By hand');
      else if (b.sec === 'ai') parts.push(b.n ? 'With AI, step ' + b.n + ' of ' + b.of + (b.by === 'human' ? ', a person' : ', automatic') : 'With AI');
      else if (b.sec === 'pain') parts.push('Why it hurts');
      else if (b.sec === 'paper') parts.push('The paperwork');
      else if (b.n) parts.push(b.n + ' of ' + b.of);
    }
    ui.kick.textContent = parts.filter(Boolean).join(' \u00b7 ');
    ui.aiTag.hidden = !b.ai;
    ui.dock.classList.toggle('is-ai', !!b.ai);
  }
  /* the line in the panel is laid out whole and revealed letter by letter, so nothing jumps while it types */
  function paintLine(fresh) {
    var s = S; if (!s || !ui) return;
    var t = s.text || '', n = Math.min(s.shown, t.length);
    ui.lTyped.textContent = t.slice(0, n); ui.lRest.textContent = t.slice(n);
    ui.dock.classList.toggle('is-typing', s.phase === 'type' && n < t.length);
    ui.dock.classList.toggle('is-waiting', s.phase === 'askwait');
    /* bubble: short lines whole, long lines sentence by sentence as they are typed */
    var a = 0, z = t.length;
    if (t.length > 110) {
      var parts = sentences(t), at = 0;
      for (var i = 0; i < parts.length; i++) { var st = t.indexOf(parts[i], at), en = st + parts[i].length; at = en; a = st; z = en; if (n < en) break; }
    }
    var shown = t.length > 110 ? Math.max(a, Math.min(n, z)) : s.phase === 'ask' ? n : z;
    if (shown < z) shown = Math.max(shown, a + (/^\s*\S+/.exec(t.slice(a, z)) || [''])[0].length);      // it starts with the first word, never empty
    if (s.phase === 'askwait') { ui.bTyped.textContent = t; ui.bRest.textContent = ''; }
    else { ui.bTyped.textContent = t.slice(a, shown); ui.bRest.textContent = t.slice(shown, z); }
    var key = a + ':' + z + ':' + t.length;
    if (fresh || key !== s.bKey) { s.bKey = key; s.bW = 0; }
  }
  function paintProgress(rebuild) {
    var s = S; if (!s || !ui) return;
    var n = s.queue.length;
    if (rebuild || ui.prog.childElementCount !== n) { var h = ''; for (var i = 0; i < n; i++) h += '<i></i>'; ui.prog.innerHTML = h; ui.prog.classList.toggle('is-dense', n > 16); }   // many lines: the slim column draws them closer
    var kids = ui.prog.children;
    for (var k = 0; k < kids.length; k++) kids[k].className = k < s.idx ? 'is-done' : k === s.idx ? 'is-now' : '';
    paintTick();
  }
  function paintTick() {
    var s = S; if (!s || !ui) return;
    var cur = ui.prog.children[s.idx]; if (!cur) return;
    var p = s.virtual || s.phase === 'wait' || !s.dwell ? (s.virtual ? 1 : 0) : Math.max(0, Math.min(s.vOn ? 0.96 : 1, s.tBeat / s.dwell));   // not full while the voice is still on the line
    if (Math.abs(p - (s.pShown || 0)) > 0.004 || p === 0 || p === 1) { s.pShown = p; cur.style.setProperty('--p', p.toFixed(3)); }
  }
  function chip(label, attrs, extra, cls) {
    var a = ''; for (var k in attrs) a += ' ' + k + '="' + esc(attrs[k]) + '"';
    return '<button type="button" class="sh-chip' + (cls ? ' ' + cls : '') + '"' + a + '><span>' + esc(label) + '</span>' + (extra ? '<span class="sh-chip__n num">' + esc(extra) + '</span>' : '') + '</button>';
  }
  function paintChips() {
    var s = S; if (!s || !ui) return;
    var sc = s.script, key = s.topicKey || '', h = '', c = '';
    var inWf = /^wf:/.test(key) ? key.slice(3) : null;
    if (inWf) {
      var w = sc.workflows.filter(function (x) { return x.id === inWf; })[0];
      c += '<span class="sh-chips__label kicker" title="' + esc(w ? w.name : '') + '">This workflow</span>';
      c += chip('By hand', { 'data-sh': 'topic', 'data-id': key, 'data-sec': 'manual' }, '', 'sh-chip--ctx');
      c += chip('With AI', { 'data-sh': 'topic', 'data-id': key, 'data-sec': 'ai' }, '', 'sh-chip--ctx');
      c += chip('Why it hurts', { 'data-sh': 'topic', 'data-id': key, 'data-sec': 'pain' }, '', 'sh-chip--ctx');
      c += chip('Show it on the map', { 'data-sh': 'map', 'data-wf': inWf, title: 'Leaves shadowing and shows this workflow\'s documents on the map' }, '', 'sh-chip--ctx sh-chip--out');
      if (sc.workflows.length > 1) c += chip('Another workflow', { 'data-sh': 'topic', 'data-id': 'workflows' }, '', 'sh-chip--ctx');
    } else if ((key === 'workflows' || key === 'laptop') && sc.workflows.length) {
      c += '<span class="sh-chips__label kicker">Which workflow?</span>';
      sc.workflows.forEach(function (x) { c += chip(x.name, { 'data-sh': 'topic', 'data-id': 'wf:' + x.id, title: x.saves ? 'Could save ' + x.saves : '' }, x.saves, 'sh-chip--ctx'); });
    }
    ui.ctx.innerHTML = c; ui.ctx.hidden = !c;
    sc.mains.forEach(function (id) {
      if (!sc.topics[id] || (id === 'workflows' && !sc.workflows.length)) return;
      var on = id === key || (id === 'workflows' && inWf);
      h += '<button type="button" class="sh-chip" data-sh="topic" data-id="' + id + '"' + (on ? ' aria-current="true"' : '') + '><span>' + esc((id === 'laptop' && sc.topics[id] && sc.topics[id].label) || MAIN_LABEL[id] || sc.topics[id].label) + '</span></button>';
    });
    ui.chips.innerHTML = h;
    layoutSoon();
  }
  function paintAsk() {
    if (!ui) return;
    var on = !!sample && !askOff;
    ui.ask.hidden = !on;
    if (S) { ui.askBtn.disabled = !!S.asking; ui.dock.classList.toggle('is-asking', !!S.asking); }
    layoutSoon();
  }

  /* ---------- placing things ---------- */
  var layoutQueued = false;
  function layoutSoon() { if (layoutQueued) return; layoutQueued = true; setTimeout(function () { layoutQueued = false; layout(); }, 0); }
  function visibleBox(sel) {
    var e = doc.querySelector(sel); if (!e) return null;
    var b = e.getBoundingClientRect(); return b.width > 4 && b.height > 4 ? b : null;
  }
  /* Two arrangements. On a wide screen both panels form one column on the right, where the person card sits
     otherwise, and the whole scene stays free. On a narrower one the header sits in the gap of the HUD's top bar
     (or under it) and the conversation is a strip along the bottom. css/shadow.css reads data-place. */
  var SIDE_MIN_W = 900;
  function publish(headBottom, dockH) {
    var hbot = Math.round(headBottom);
    if (hbot !== S.headB) { S.headB = hbot; doc.documentElement.style.setProperty('--sh-head-b', hbot + 'px'); }
    var dh = Math.max(0, Math.round(dockH));
    if (dh !== S.dockH) { S.dockH = dh; doc.documentElement.style.setProperty('--sh-dock-h', dh + 'px'); }
  }
  function layout() {
    if (!S || !ui) return;
    var W = root.innerWidth, H = root.innerHeight, narrow = W <= 640, side = W >= SIDE_MIN_W;
    var place = side ? 'side' : 'bottom';
    if (ui.root.getAttribute('data-place') !== place) {
      ui.root.setAttribute('data-place', place);
      var topRow = ui.dock.querySelector('.sh-dock__top'), ctl = ui.dock.querySelector('.sh-ctl');
      if (side) topRow.insertBefore(ui.prog, ctl); else ui.dock.insertBefore(ui.prog, ui.opts);
    }
    var bb = visibleBox('.hud-top__brand'), tb = visibleBox('.hud-top__tools'), top = 8, l = 8, r = W - 8;
    var vb = visibleBox('.hud-top__view'), under = Math.max(bb && bb.top < 90 ? bb.bottom : 0, tb && tb.top < 90 ? tb.bottom : 0), hb, d;
    var row1 = under;                                                                  // the first row of the HUD's top bar
    if (vb && vb.top < 150) { if (vb.top >= row1 - 4) under = Math.max(under, vb.bottom); else if (bb) bb = { top: bb.top, bottom: bb.bottom, right: Math.max(bb.right, vb.right) }; }
    if (side) {
      ui.head.style.maxWidth = '';
      ui.head.style.setProperty('--sh-head-top', Math.round((tb && tb.top < 90 ? tb.bottom : 0) + 8) + 'px');
      hb = ui.head.getBoundingClientRect();
      S.free = { top: row1 + 8, bottom: H - 8, left: 8, right: hb.left - 8, w: W, h: H };
      publish(hb.bottom, 0);
    } else {
      ui.head.style.maxWidth = '';
      var hw = ui.head.offsetWidth;
      if (bb && bb.top < 90) l = bb.right + 8;
      if (tb && tb.top < 90) r = tb.left - 8;
      if (narrow || r - l < hw) { top = under + 8; l = 8; r = W - 8; }
      var cx = Math.max(l + hw / 2, Math.min(r - hw / 2, W / 2));
      ui.head.style.setProperty('--sh-head-top', Math.round(top) + 'px');
      ui.head.style.setProperty('--sh-head-x', Math.round(cx) + 'px');
      d = ui.dock.getBoundingClientRect(); hb = ui.head.getBoundingClientRect();
      S.free = { top: hb.bottom + 8, bottom: d.top - 8, left: 8, right: W - 8, w: W, h: H };
      publish(hb.bottom, H - d.top);
    }
    /* the laptop keeps clear of both panels: beside the column, or between header and strip */
    if (S.lapOpen && has('Laptop', 'setBounds')) {
      var lb = side ? { top: Math.round(S.free.top), bottom: 12, left: null, right: Math.round(W - S.free.right + 4) }
                    : { top: Math.round(S.free.top), bottom: Math.round(H - S.free.bottom), left: null, right: null };
      var bk = place + ':' + lb.top + ':' + lb.bottom + ':' + lb.right;
      if (bk !== S.boundsKey) { S.boundsKey = bk; hook('Laptop', 'setBounds', lb); }
    }
  }
  /* how much of each side of the screen the shadowing panels cover: the camera keeps its subject in the rest */
  Shadow.insets = function () {
    if (!S || !S.free) return { top: 0, bottom: 0, left: 0, right: 0 };
    var f = S.free;
    var folded = ui && ui.root.classList.contains('is-min');
    return { top: Math.round(f.top), bottom: Math.round(f.h - f.bottom), left: 0, right: folded ? 0 : Math.max(0, Math.round(f.w - f.right - 8)) };
  };
  Shadow.place = function () { return ui && ui.root.getAttribute('data-place') || null; };

  /* the bubble follows the head: above it, tail pointing down, never off the free part of the screen */
  function placeBubble() {
    var s = S; if (!s || !ui) return;
    var b = ui.bubble, hidden = doc.body.classList.contains('is-laptop') || (OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen());
    var hx = null, hy = null, fy = null, seen = true;
    if (!hidden) {
      if (has('Sim', 'pos') && has('Render', 'project')) {
        var p = null; try { p = OS.Sim.pos(s.id); } catch (e) { p = null; }
        if (!p || p.vis === false) seen = false;
        else {
          proj.vis = true;
          /* the top of the head, as js/render.js places the name label there; the bubble sits just above that label */
          var en = OS.Sim.ents && OS.Sim.ents[s.id], pose = en && en.pose, up = pose === 'lie' ? ((en && en.lieH) || 0.6) + 0.5 : pose === 'sit' ? ((en && en.seatH) || 0.46) + 1.0 : 1.82;
          var ok; try { ok = OS.Render.project(p.x, p.y + up, p.z, proj); } catch (e2) { ok = false; }
          if (ok === false || proj.vis === false || !isFinite(proj.x) || !isFinite(proj.y)) seen = false;
          else {
            hx = proj.x; hy = proj.y - 24;
            if (en && pose !== 'lie' && OS.Sight && OS.Sight.face && OS.Render.project(p.x, p.y + OS.Sight.face(en) + 0.16, p.z, proj)) fy = proj.y;   // the top of the face
          }
        }
      } else { hx = root.innerWidth / 2; hy = root.innerHeight * 0.46; }
    }
    if (hidden || !seen) { if (!b.classList.contains('is-off')) b.classList.add('is-off'); return; }
    if (b.classList.contains('is-off')) { b.classList.remove('is-off'); s.bW = 0; }
    if (!s.bW) { s.bW = b.offsetWidth; s.bH = b.offsetHeight; }
    var f = s.free || { top: 8, bottom: root.innerHeight - 8, w: root.innerWidth }, w = s.bW, h = s.bH;
    var fl = f.left != null ? f.left : 8, fr = f.right != null ? f.right : f.w - 8;
    var x = Math.max(fl, Math.min(fr - w, hx - w / 2));
    var y = hy - h - 14, loose = false;
    if (y < f.top) { y = f.top; loose = hy < y + h + 4; }
    if (y + h > f.bottom) { y = Math.max(f.top, f.bottom - h); loose = true; }
    if (hx < x + 14 || hx > x + w - 14) loose = loose || hx < x - 30 || hx > x + w + 30;
    /* a long line that does not fit above the head would lie on the face. With the box open the same words stand there, so the bubble waits */
    var over = fy != null && y + h > fy - (s.bOver ? 8 : 0) && !ui.root.classList.contains('is-min');
    if (over !== s.bOver) { s.bOver = over; b.classList.toggle('is-over', over); }
    var tail = Math.max(18, Math.min(w - 18, hx - x));
    x = Math.round(x); y = Math.round(y);
    if (x !== s.bx || y !== s.by) { s.bx = x; s.by = y; b.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
    if (tail !== s.bt) { s.bt = tail; b.style.setProperty('--sh-tail', Math.round(tail) + 'px'); }
    if (loose !== s.bLoose) { s.bLoose = loose; b.classList.toggle('is-loose', loose); }
  }

  /* ---------- test hooks: jump straight to a state for a screenshot ---------- */
  function applyOpts(s, o) {
    if (o.speed) { var sp = parseFloat(o.speed); if (sp > 0) s.speed = sp; }
    if (o.ok === '1' || o.ok === '0') setDone(s, o.ok === '1');
    if (o.min === '1' || o.min === '0') setMin(o.min === '1');
    if (o.voice === '1' || o.voice === '0') setVoiceOn(o.voice === '1');
    var sc = s.script, key = null, idx = o.step != null ? Math.max(0, parseInt(o.step, 10) || 0) : null, sec = o.sec || null;
    if (o.wf != null) { var w = /^\d+$/.test(o.wf) ? sc.workflows[+o.wf] : sc.workflows.filter(function (x) { return x.id === o.wf; })[0]; if (w) key = 'wf:' + w.id; }
    else if (o.topic) key = o.topic;
    if (key && sc.topics[key]) {
      s.resume = null;
      playTopic(key, 'ask', sec ? { section: sec, instant: true } : { index: idx || 0, instant: true });
      if (sec && idx) play(Math.min(s.queue.length - 1, s.idx + idx), { instant: true });
    } else if (idx != null) {   // a step of the default path, counted from the first line of the introduction
      var left = idx, keys = ['intro'].concat(sc.loop), found = false;
      for (var k = 0; k < keys.length && !found; k++) {
        var t = sc.topics[keys[k]]; if (!t) continue;
        var n = t.auto.length + t.beats.length;
        if (left < n) { s.pos = k - 1; playTopic(keys[k], 'auto', { index: left, instant: true }); found = true; } else left -= n;
      }
    }
    if (key || idx != null || o.pause === '1') s.paused = o.play !== '1';
    if (o.say) Shadow.say(o.say);
    if (+o.run > 0 && typeof OS.advance === 'function') { try { OS.advance(+o.run); } catch (e) { /* test hook only */ } }
    paintCtl(); paintOk(); layout(); placeBubble();
  }

  /* ====================================================================================================
     Public
     ==================================================================================================== */
  function end(gone) {
    var s = S; if (!s) return;
    cancelAsk();
    voiceCut();
    S = null;
    if (timer) { clearInterval(timer); timer = null; }
    if (s.lapOpen || doc.body.classList.contains('is-laptop')) hook('Laptop', 'close');
    hook('Cam', 'deskView', null);
    hook('Cam', 'follow', null);
    if (!gone) { hook('Sim', 'arms', s.id, 'idle'); hook('Sim', 'hold', s.id, false); }
    doc.body.classList.remove('is-shadowing');
    doc.documentElement.style.removeProperty('--sh-dock-h'); doc.documentElement.style.removeProperty('--sh-head-b');
    if (ui) {
      if (ui.root.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch (e) { /* ignore */ } }
      ui.root.hidden = true; ui.bubble.classList.add('is-off');
    }
    OS.bus.emit('shadow:ended', { id: s.id });
  }

  Shadow.start = function (personId) {
    var world = OS.world; if (!world) return false;
    var p = world.people[personId]; if (!p || p.outside) return false;
    if (S) end(false);
    build(); trySample();
    var script;
    try { script = Shadow.buildScript(p, world, 0); } catch (e) { if (root.console) console.error('[shadow] script', e); return false; }
    var sp = +storeGet('shadow.speed', 1); if (SPEEDS.indexOf(sp) < 0) sp = 1;
    var s = (S = { id: p.id, p: p, world: world, orgId: world.org.id, roleId: p.roleId, script: script,
      t0: Date.now(), clockAt: 0, speed: sp, paused: false,
      queue: [], idx: 0, topic: null, topicKey: '', via: 'auto', trail: [], visits: {}, heard: {}, lap: 0, pos: -1, resume: null, newLap: false, virtual: null,
      beat: null, text: '', len: 0, shown: 0, tBeat: 0, dwell: 0, phase: 'idle', fill: false,
      loc: null, goal: null, moving: false, moveT: 0, moveToken: 0, lapOpen: false, lapWanted: true, lapMine: false, asking: null });
    doc.body.classList.add('is-shadowing');
    ui.root.hidden = false;
    setMin(+storeGet('shadow.min', 0) === 1);
    voiceOn = +storeGet('shadow.voice', 1) !== 0;
    paintHead(); paintCtl(); paintAsk(); paintVoice();
    /* take the person out of the schedule; they walk back to their place while the player arrives */
    s.moving = true; s.goal = 'desk'; s.moveT = 0;
    var token = ++s.moveToken, arrived = function () { if (S !== s || s.moveToken !== token) return; s.moving = false; s.loc = 'desk'; };
    if (hook('Sim', 'hold', s.id, true, arrived) === undefined && !has('Sim', 'hold')) arrived();
    followOn = +storeGet('shadow.follow', 1) !== 0;
    hook('Cam', 'follow', followOn ? s.id : null);
    OS.bus.emit('shadow:follow', { on: followOn });
    OS.bus.emit('shadow:started', { id: s.id, orgId: s.orgId, roleId: s.roleId });
    if (S !== s) return true;
    playTopic('intro', 'auto');
    if (s.moving) {   // still on the way back: a word while walking, then the introduction
      s.queue.unshift({ text: script.lines.back, at: 'desk', walk: true, bridge: true });
      paintProgress(true); play(0);
    }
    lastOwn = Date.now();
    if (!timer) timer = setInterval(function () {
      if (!S) return;
      var now = Date.now();
      if (now - lastTick < 300 || doc.hidden) { lastOwn = now; return; }   // the engine's own frames drive the talk when they run
      frame(Math.min(250, now - lastOwn)); lastOwn = now;
    }, 60);
    var o = hashOpts();
    layout();
    if (Object.keys(o).length) {
      if (+o.wait > 0) setTimeout(function () { if (S === s) applyOpts(s, o); }, +o.wait); else applyOpts(s, o);
    }
    placeBubble();
    if (S === s && s.vWant) voiceStart(s);   // the first line, still inside the click that started the shadowing (see act)
    return true;
  };
  Shadow.stop = function () { if (!S) return false; end(false); return true; };
  Shadow.active = function () { return !!S; };
  Shadow.live = function () { return S; };      // for js/ui/acting.js, every frame and without a copy: read only (but bW = 0 has the bubble measured again)
  Shadow.state = function () {
    var s = S; if (!s) return { active: false };
    return { active: true, id: s.id, personId: s.id, orgId: s.orgId, roleId: s.roleId, name: s.script.name,
      topic: s.topicKey, index: s.idx, count: s.queue.length, via: s.via, line: s.text, shown: s.shown, phase: s.phase,
      paused: !!s.paused, speed: s.speed, lap: s.lap, moving: !!s.moving, at: s.loc, laptop: !!s.lapOpen,
      understood: isDone(s.orgId, s.roleId), asking: !!s.asking, canAsk: !!sample && !askOff, voice: voiceOn, voiced: !!s.vOn,
      elapsed: Math.floor((Date.now() - s.t0) / 1000), workflows: s.script.workflows.map(function (w) { return w.id; }) };
  };
  /* the Voice button from outside (a menu, a key): is the spoken voice on, and turn it on or off for this and later visits */
  Shadow.voice = function () { return voiceOn; };
  Shadow.setVoice = function (on) { setVoiceOn(on, true); return voiceOn; };
  /* one line from outside, in this person's bubble; the talk then carries on where it was */
  Shadow.say = function (text) {
    var s = S; text = clean(text);
    if (!s || !text) return false;
    cancelAsk();
    var after = s.virtual ? s.virtual.after : s.phase === 'hold' ? s.idx + 1 : s.idx;
    speak({ text: text, say: true }, !!s.paused);   // paused: the line still has to be readable
    s.virtual = { after: after };
    return true;
  };
  Shadow.topic = function (id, arg) {
    var s = S; if (!s) return false;
    var key = String(id || ''), o = { }, wfId = null;
    if (arg && typeof arg === 'object') { wfId = arg.wfId || arg.id || null; if (arg.section) o.section = arg.section; }
    else if (arg != null && arg !== '') { if (/^wf:/.test(key)) o.section = String(arg); else wfId = String(arg); }
    if (key === 'workflow' || key === 'wf') key = wfId ? 'wf:' + wfId : 'workflows';
    else if (key === 'workflows' && wfId) key = 'wf:' + wfId;
    if (key === 'workflows' && s.script.workflows.length === 1) key = 'wf:' + s.script.workflows[0].id;
    if (!s.script.topics[key]) return false;
    cancelAsk();
    if (s.via === 'auto' && s.topicKey !== key && s.topic && s.topic.resume && s.idx < s.queue.length - 1 && !s.resume) s.resume = { key: s.topicKey, queue: s.queue, idx: s.virtual ? s.virtual.after : s.idx, topic: s.topic };
    else if (s.resume && s.resume.key === key) s.resume = null;
    if (key === 'laptop' || /^wf:/.test(key)) s.lapWanted = true;
    s.paused = false; s.virtual = null;
    playTopic(key, 'ask', o);
    paintCtl();
    return true;
  };

  /* ---------- the world around it ---------- */
  OS.bus.on('tick', function (e) { lastTick = Date.now(); if (S) frame(((e && e.dt) || 0) * 1000); });
  OS.bus.on('world:built', function () { if (S) end(true); });     // another organization or size: these people are gone
  OS.bus.on('laptop:closed', function () {
    var s = S; if (!s || s.lapMine || !s.lapOpen) return;           // the player shut the screen: talk on without it
    s.lapOpen = false; s.lapWanted = false; hook('Cam', 'deskView', null); layoutSoon();
  });
  OS.bus.on('laptop:opened', function (m) { var s = S; if (s && !s.lapMine && m && m.id === s.id) { s.lapOpen = true; s.lapWanted = true; s.lapWf = null; s.lapMode = null; s.lapStep = null; layoutSoon(); } });
  OS.bus.on('atlas:changed', function () { if (S) paintOk(); });
  OS.bus.on('voice:changed', function () { paintVoice(); });       // voices arrived late, or the browser refused to speak
  doc.addEventListener('visibilitychange', function () { if (S) voiceGate(); });   // nobody listens to a tab in the background
  ['hud:insets', 'mode:changed', 'overlay:closed'].forEach(function (ev) { OS.bus.on(ev, function () { if (S) layoutSoon(); }); });
  /* Auto follow: on foot the player's avatar walks behind the person whenever the player stands still; in the other
     views the camera keeps the person in sight. Off, the player is free and the talk carries on. */
  var followOn = true;
  function focusGuide(s) {
    if (!followOn || !OS.state || OS.state.mode === 'walk' || s.lapOpen || !has('Cam', 'focus')) return;
    var p = null; try { p = has('Sim', 'pos') ? OS.Sim.pos(s.id) : null; } catch (e) { p = null; }
    if (p && p.vis !== false && isFinite(p.x)) hook('Cam', 'focus', p.x, p.y, p.z);
    else if (OS.selectPerson) { try { OS.selectPerson(s.id, { locate: true }); } catch (e2) { /* ignore */ } }
  }
  Shadow.following = function () { return followOn; };
  Shadow.setFollow = function (on) {
    followOn = !!on; storeSet('shadow.follow', followOn ? 1 : 0);
    if (S) { hook('Cam', 'follow', followOn ? S.id : null); if (followOn) focusGuide(S); }
    OS.bus.emit('shadow:follow', { on: followOn });
  };
  OS.bus.on('mode:changed', function () {
    var s = S; if (!s) return;
    if (s.lapOpen) { s.deskPending = true; return; }             // the desk shot comes back once the building has settled
    if (OS.state && OS.state.mode === 'walk') hook('Cam', 'follow', followOn ? s.id : null);
    else setTimeout(function () { if (S === s) focusGuide(s); }, 350);
  });
  root.addEventListener('resize', function () { if (S) { S.bW = 0; layout(); placeBubble(); } });
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { doc.addEventListener(ev, function () { live = true; }, { capture: true, passive: true }); });
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !S || e.defaultPrevented) return;
    if (OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen()) return;
    var t = e.target;
    if (S.asking) { cancelAsk(); advance(); return; }
    if (t && ui && t === ui.q && ui.q.value) { ui.q.value = ''; return; }
    if (doc.body.classList.contains('is-laptop') && S.lapOpen) { closeLaptop(); S.lapWanted = false; return; }   // first Esc leaves the screen, the next one leaves the person
    Shadow.stop();
  });
})(typeof window !== 'undefined' ? window : globalThis);
