/* Cutaway: the script of the company tutorial. A small robot called Buddy walks the visitor through the company and
   presents its people, and they talk back.

   OS.BuddyScript.build(world) -> { company, chapters: [{ id, kind, title, sub, deptId, steps: [{ go, who, say, show, look, section }] }] }

   Pure: data in, data out. No DOM, no THREE, no timers, and the same world always gives the same script.
   js/ui/buddy.js plays it. The data shape is described in docs/CONTRACT-2.md, "Company tutorial script";
   tools/test-buddy-script.js checks every rule and prints any script for reading.

   Part 1  words     data turned into sentences a voice can read
   Part 2  facts     what the world holds, seen from a tour: who leads, who does what, which way the stairs go
   Part 3  chapters  welcome, leaders, one per department, outside, wrap
   Part 4  know      what Buddy knows about each company that no table says, written by hand, one block per industry.
                     Every line of it is optional: without it the line is built from the data alone. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var BS = (OS.BuddyScript = OS.BuddyScript || {});
  var KNOW = (BS.know = BS.know || {});
  var MAX = 200;                                          // characters in one line, about twelve seconds of speech

  /* ====================================================================================================
     Part 1. Words.
     ==================================================================================================== */

  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  var ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
  /* words that keep their capital inside a sentence */
  var PROPER = {};
  ('Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February April June July August September October November December '
    + 'Excel Outlook Teams Slack Zoom Jira Salesforce Workday Epic Guidewire Claude Gemini Copilot Bates Portugal Lisbon Porto Europe European '
    + 'Aderant Aidoc Ashby Carta Databricks Datadog Decagon Feedzai Figma Fleetio Geotab Git Glia Gong Google Gorgias Harvey Intercom Kantata Legora Linear Looker Loomstack Loopio Manhattan Microsoft Nostro Paradox Pigment Python Shopify Swift Temenos Tractable Vanta Verint Vertafore Westlaw Verisma Verra Waystar Zendesk Zubie Snowflake Stripe Tableau NetSuite HubSpot Notion Ramp Relativity Lexis').split(' ').forEach(function (w) { PROPER[w] = 1; });

  function str(s) { return String(s == null ? '' : s); }
  function trim(s) { return str(s).replace(/^\s+|\s+$/g, ''); }
  function noEnd(s) { return str(s).replace(/[\s.;,:]+$/, ''); }
  function fmt(v) { return (Math.round(v * 10) / 10).toLocaleString('en-US'); }
  function num(n) { return n === Math.round(n) && n >= 0 && n <= 12 ? NUM[n] : fmt(n); }
  function uc1(s) { s = str(s); return s.charAt(0).toUpperCase() + s.slice(1); }
  /* lower the first letter of an ordinary word, not of an acronym, a product or a weekday */
  var TEAM1 = /^(Underwriting|Compliance|Finance|Marketing|Quality|Legal|Procurement|Claims|Engineering|Security|Operations|Sales|Treasury|Planning|Purchasing|Actuarial|Accounting|Production|Maintenance|Merchandising|Pricing|Risk|Support|Product|Staffing)(?=,| or | and [A-Z]| (?:asks|sends|wants|needs|sees|finds|reports|closes|decides|changes|flags|says|approves|plans|gets)\b)/;
  function lc1(s) {
    s = str(s);
    var m = /^(A|[A-Z][a-z]+(?:[-'][A-Za-z]+)*)(?=$|[\s,.;:?)\/])/.exec(s);
    return m && !PROPER[m[1]] && !TEAM1.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  }
  /* a job title or a party's name in running speech: "Claims Adjuster" -> "claims adjuster", "IT Service Desk Analyst" -> "IT service desk analyst" */
  function lower(s) { return str(s).replace(/, (?:Strategy|Operations|Transformation|Data (?:and|&) AI)$/, '').split(' ').map(function (w) { return /^[A-Z][a-z]+(?:-[A-Za-z][a-z]+)*,?$/.test(w) && !PROPER[w.replace(',', '')] ? w.toLowerCase() : w; }).join(' '); }
  function art(w) {
    var f = str(w).split(/[\s,]/)[0];
    if (/^[A-Z0-9&]{2,}$/.test(f)) return /^[AEFHILMNORSX]/.test(f) ? 'an' : 'a';
    if (/^(uni|use|usa|util|euro|one\b|once)/i.test(f)) return 'a';
    return /^(hour|honest|heir)/i.test(f) || /^e[A-Z]/.test(f) || /^[aeiou]/i.test(f) ? 'an' : 'a';
  }
  function plural(t) {
    t = str(t);
    var c = /^([^,]+), (.+)$/.exec(t);
    if (c) return plural(c[1]) + ' for ' + c[2];
    var of = /^(\S+(?: \S+)*?) (of|for|to) (.+)$/.exec(t);
    if (of) return plural(of[1]) + ' ' + of[2] + ' ' + of[3];
    if (/(staff|counsel|crew)$/i.test(t)) return /crew$/i.test(t) ? t + 's' : t;
    if (/man$/.test(t)) return t.slice(0, -2) + 'en';
    if (/[^aeiou]y$/.test(t)) return t.slice(0, -1) + 'ies';
    return t + (/(s|x|ch|sh)$/.test(t) ? 'es' : 's');
  }
  function list(a) { a = a.filter(Boolean); return a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function dept(name) { return /\b(Office|Center|Centre|Ward|Store|Branch|Dock|Warehouse|Workshop|Counter|Lot|Department|Tower|Hub|Lab|Practice|Committee)$/.test(name) ? 'the ' + name : name; }

  /* the last guard on every line: what a voice cannot read is spelled out, nothing doubled */
  function clean(t) {
    return str(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D"]/g, '')
      .replace(/\bS&OP\b/g, 'sales and operations planning').replace(/\bFP&A\b/g, 'financial planning').replace(/\bSAP S\/4HANA\b/g, 'SAP').replace(/\s*&\s*/g, ' and ')
      .replace(/€\s?([\d.,]*\d)\s?M\b/g, '$1 million euros').replace(/€\s?([\d.,]*\d)\s?k\b/g, '$1 thousand euros').replace(/€\s?([\d.,]*\d)/g, '$1 euros')
      .replace(/(\d)\s?%/g, '$1 percent').replace(/\b24\/7\b/g, 'around the clock').replace(/(\w)\/(\w)/g, '$1 or $2')
      .replace(/\s*[\u2012-\u2015]\s*/g, ', ').replace(/!+/g, '.')
      .replace(/\s+/g, ' ').replace(/\s+([,.?])/g, '$1').replace(/,\s*([,.?])/g, '$1').replace(/\.{2,}/g, '.').replace(/\?\./g, '?')
      .replace(/^\s+|\s+$/g, '');
  }
  function sentences(text) {
    var out = [], re = /([.?])\s+(?=[A-Z0-9])/g, last = 0, m;
    text = trim(text);
    while ((m = re.exec(text))) { out.push(text.slice(last, m.index + 1)); last = re.lastIndex; }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function sent(s) { s = noEnd(trim(s)); return !s ? '' : uc1(s) + (/\?$/.test(s) ? '' : '.'); }

  /* A colon is for the eye. "I run the floor: I keep the queue moving" becomes two sentences, and
     "I sign for two numbers: the price and the reserves" becomes "I sign for two numbers, the price and the reserves". */
  var CLAUSE = /^(I|we|you|they|it|he|she|there|nobody|everybody|everyone|somebody|if|when|then|two|three|four|most|half|either|neither|sometimes|this|that)\b/i;
  function plain(text) {
    return sentences(text).map(function (s) {
      var m = /^(.*?[^\d\s]):\s+(.+)$/.exec(s) || /^(.*?[^\d\s]);\s+(.+)$/.exec(s);
      if (!m) return s;
      var tail = plain(m[2]);
      if (CLAUSE.test(tail) || !/:/.test(s)) return sent(m[1]) + ' ' + uc1(tail);
      return (m[1] + tail).length < MAX - 4 && OS.hash(s) % 4 ? m[1] + ', ' + lc1(tail) : sent(m[1]) + ' That means ' + lc1(tail);
    }).join(' ');
  }
  /* how many sentences a line has, and whether two pieces go into one line: at most two sentences, at most MAX characters */
  function count(t) { return (str(t).match(/[.?](?= |$)/g) || []).length; }
  function fit(a, b) { return (a + ' ' + b).length <= MAX && count(a) + count(b) <= 2; }
  /* a text in as few lines as possible, and among those the split without a tiny leftover */
  function pack(text, max) {
    var s = sentences(text), n = s.length, best = [];
    best[n] = { n: 0, min: 1e9, lines: [] };
    for (var i = n - 1; i >= 0; i--) for (var k = 1; k <= 2 && i + k <= n; k++) {
      var line = s.slice(i, i + k).join(' '), rest = best[i + k], o = { n: rest.n + 1, min: Math.min(rest.min, line.length), lines: [line].concat(rest.lines) };
      if (k > 1 && line.length > max) break;
      if (!best[i] || o.n < best[i].n || (o.n === best[i].n && o.min > best[i].min)) best[i] = o;
    }
    return best[0].lines;
  }

  /* ---------- times and savings ---------- */
  function timeWords(t) {
    if (!t || !(t.value > 0)) return '';
    var v = t.value, u = t.unit;
    if (u === 'h' && v < 1 && v !== 0.5) return Math.round(v * 60 / 5) * 5 + ' minutes';
    if (u === 'min' && v >= 60) { v = v / 60; u = 'h'; }
    if (u === 'h' && v > 1 && v < 1.5) return v === 1.25 ? 'an hour and a quarter' : Math.round(v * 60 / 5) * 5 + ' minutes';
    if (u === 'h' && v > 1.5 && v < 2) return 'an hour and a half';
    if (u === 'h' && v > 2 && v < 10 && v !== Math.round(v)) v = Math.round(v * 2) / 2;
    if (u === 'min' && v > 1 && v < 10 && v !== Math.round(v)) v = Math.round(v * 2) / 2;
    var one = u === 'min' ? 'minute' : u === 'h' ? 'hour' : 'day', w = Math.floor(v), half = v - w === 0.5;
    if (half && !w) return 'half ' + (u === 'h' ? 'an ' : 'a ') + one;
    if (v === 1) return (u === 'h' ? 'an ' : 'one ') + one;
    if (half) return w === 1 ? (u === 'h' ? 'an ' : 'a ') + one + ' and a half' : num(w) + ' and a half ' + one + 's';
    return num(v) + ' ' + one + 's';
  }
  /* what a time is counted per: "claim" -> "for each claim", "100 samples" -> "for every 100 samples" */
  function perWords(per, k) {
    per = trim(per); if (!per) return '';
    if (/^\d/.test(per)) return 'for every ' + per;
    if (/ per /.test(per)) return 'per ' + per;
    return ['for each ', 'per ', 'for every '][(k || 0) % 3] + per;
  }
  /* a big number next to something everybody knows */
  function scale(t) {
    var h = !t ? 0 : t.unit === 'h' ? t.value : t.unit === 'days' ? t.value * 8 : t.value / 60;
    if (h >= 7 && h <= 9) return 'a whole working day';
    if (h >= 14 && h <= 18) return 'two working days';
    if (h >= 22 && h <= 26) return 'three working days';
    if (h >= 36 && h <= 44) return 'a full working week';
    if (h >= 72 && h <= 90) return 'two full working weeks';
    if (h >= 110 && h <= 125) return 'three full working weeks';
    if (h >= 180) return num(Math.round(h / 40)) + ' full working weeks';
    return '';
  }
  function shareWords(pct) {
    return pct <= 22 ? 'a fifth' : pct <= 27 ? 'a quarter' : pct <= 31 ? 'almost a third' : pct <= 35 ? 'a third' : pct <= 39 ? 'more than a third' : pct <= 44 ? 'about 40 percent'
      : pct <= 49 ? 'almost half' : pct <= 52 ? 'half' : pct <= 60 ? 'more than half' : pct <= 64 ? 'well over half' : pct <= 68 ? 'two thirds' : pct <= 72 ? 'about 70 percent'
      : pct <= 77 ? 'three quarters' : pct <= 82 ? 'four fifths' : pct <= 87 ? 'about 85 percent' : 'nine tenths';
  }
  /* "about 13 hours per representative" -> { hours: 13, amount: 'about 13 hours', whom: 'representative', tail: '' } */
  function weekOf(wf) {
    var s = noEnd(wf.saving && wf.saving.perWeek), m = /^(?:about\s+)?([\d.]+)\s+(hours?|minutes?|days?)\b(.*)$/i.exec(s);
    if (!m) return null;
    var u = m[2].toLowerCase(), v = parseFloat(m[1]), rest = m[3].replace(/^\s+(?:a|per) week\b/, '').replace(/,\s+every week$/, '');
    var o = { hours: /^min/.test(u) ? v / 60 : /^day/.test(u) ? v * 8 : v, amount: 'about ' + timeWords({ value: v, unit: /^min/.test(u) ? 'min' : /^day/.test(u) ? 'days' : 'h' }) };
    var per = /^\s+per\s+([^,]+?)(?:\s+and\s+\d.*)?(,.*)?$/.exec(rest);
    o.once = /\bper request\b/.test(rest);                                    // counted per piece of work, not per week
    if (per && !o.once) {                                                     // "recruiter during a hiring round": who, and when; "person in Finance" stays as it is
      var q = /^(.+?)(\s(?:in|during|before|while|at|for)\s.+)$/.exec(per[1]);
      o.whom = q && q[1] !== 'person' ? q[1] : per[1]; o.when = q && q[1] !== 'person' ? q[2] : '';
      o.season = /^ (in|during|before|while) /.test(o.when);
    } else o.where = rest.replace(/,.*$/, '');
    var tail = (per ? per[2] : (/(,.*)$/.exec(rest) || [])[1]) || '';
    o.tail = /^, (averaged|at)\b/.test(tail) ? tail : '';
    return o;
  }
  /* the weekly saving as a sentence of its own */
  function weekLine(wf, k) {
    var w = weekOf(wf); if (!w) return '';
    if (w.once) return uc1(w.amount + ' come back ' + trim(w.where)) + '.';
    if (w.when) { var wk = /^ in a week\b/.test(w.when) ? '' : ' a week'; return ['Every ' + w.whom + ' gets ' + w.amount + wk + ' back', 'That hands ' + w.amount + wk + ' back to every ' + w.whom][k % 2] + w.when + w.tail + '.'; }
    if (w.whom) return ['Every ' + w.whom + ' gets ' + w.amount + ' a week back', 'That hands ' + w.amount + ' a week back to every ' + w.whom, 'Per week that is ' + w.amount + ' for each ' + w.whom,
      uc1(w.amount) + ' a week, for every single ' + w.whom][k % 4] + w.tail + '.';
    return ['That frees ' + w.amount + ' a week' + w.where, 'In a week that is ' + w.amount + w.where][k % 2] + w.tail + '.';
  }

  /* the words before the verb of a step such as "Intake specialist handles vulnerable callers" */
  function subject(text) {
    var w = str(text).split(/\s+/), out = [];
    for (var i = 0; i < w.length && i < 8; i++) {
      if (i > 0 && /^[a-z]+(s|es),?$/.test(w[i]) && !/^(sales|claims|operations|accounts|systems|solutions|payments|returns|services|analytics|records|customs|logistics|communications|contracts|success|business|access|process|compliance|finance|and)$/.test(w[i])) break;
      out.push(w[i]);
    }
    return out.length < w.length ? out.join(' ') : '';
  }
  /* "Representative handles complex contacts" -> "The representative handles complex contacts" */
  var TEAMS = /^(Underwriting|Compliance|Finance|Marketing|Quality|Legal|Procurement|Claims|Engineering|Security|Operations|Sales|HR|IT|Treasury|Planning|Purchasing|Receivables|Payables|Accounts|Supply|Fleet|Inspections)$/;
  function theStep(text) {
    var s = noEnd(plain(text));
    if (/^(A|An|The|Every|Each|Any|All|People|Nobody|No|One|Two|Only|Someone|Somebody|It|They|Humans?)\b/.test(s)) return sent(s);
    var sub = subject(s), last = sub.split(' ').pop() || '';
    if (!sub) return sent(/^[A-Z][a-z]+s\b/.test(s) ? s : 'The ' + lc1(s));                       // "Physicians decide", "Accountants post"
    if (TEAMS.test(sub.replace(/,.*$/, '').split(' ')[0]) && (sub.split(' ').length === 1 || /,/.test(sub))) return sent(s);
    return sent('The ' + lc1(s));
  }

  /* one word of a data text without its ending, for telling which line of a person belongs to which workflow */
  var STOP = {};
  ('about above after again against alone along already also always another because been before being between both could does down each either even every everybody first five four from half have here hour hours into '
    + 'itself just keep keeps last late later less like long made make makes many minute minutes more morning most much need needs never next nobody none nothing often once only other over own part same send sends several '
    + 'should since some something still such take takes than that their them then there these they thing this those three through time times together turn twice under until very wait waits week weeks what when where '
    + 'which while whole will with within without work would year years your days day afternoon noon lunch evening they early start starts begin end ends spend read reads check checks new one two').split(' ').forEach(function (w) { STOP[w] = 1; });
  function stem(w) { return w.replace(/'s$/, '').replace(/(ations?|ments?|ings?|ers?|ies|ed|es|s|e|y)$/, ''); }
  function stems(text) { var o = {}; (str(text).toLowerCase().match(/[a-z][a-z'-]{2,}/g) || []).forEach(function (w) { if (!STOP[w]) { var k = stem(w); if (k.length > 2) o[k] = 1; } }); return o; }

  /* ====================================================================================================
     Part 2. Facts. One Tour object per build: the world as a guide sees it, and the pen that writes the steps.
     ==================================================================================================== */

  var LEVEL_WORDS = [['one of the C-suite', 'of the C-suite'], ['one director', 'directors'], ['one manager', 'managers'], ['one senior', 'seniors'], ['one on staff', 'on staff'], ['one intern', 'interns']];

  var LATER = /^(Then|After that|From then on|Next|Later|Between|The rest|The last|Last)\b/;

  function Tour(world) {
    var org = world.org, people = world.people, size = world.sizeIdx, know = KNOW[org.id] || {};
    var seed = 'buddy:' + org.id + '|' + size, bags = {}, said = {};
    var T = { world: world, org: org, size: size, know: know, co: org.company, count: OS.SIZES[size].n };

    /* Several wordings of the same thing: each is used once before any comes back, in an order that depends on the company.
       An empty wording does not apply here, a wording that would be too long is left for another time. */
    T.pick = function (slot, arr) {
      var b = bags[slot] || (bags[slot] = { left: [], n: 0, last: -1 });
      for (var round = 0; round < 3; round++) {
        if (!b.left.length) {
          b.left = OS.rng(OS.hash(seed + '|' + slot + '|' + b.n++)).shuffle(arr.map(function (x, i) { return i; }));
          if (b.left.length > 1 && b.left[b.left.length - 1] === b.last) b.left.unshift(b.left.pop());
        }
        for (var i = b.left.length - 1; i >= 0; i--) {
          var k = b.left[i], t = k < arr.length && arr[k] ? clean(arr[k]) : '';
          if (t && t.length <= MAX) { b.left.splice(i, 1); b.last = k; return t; }
        }
        b.left = [];
      }
      return '';
    };
    /* a line written by hand, with its placeholders filled; a placeholder nobody can fill drops the line */
    T.fill = function (text, p, more) {
      if (!text) return '';
      var o = { co: org.company, count: fmt(T.count) }, ok = true, k;
      if (p) { o.name = p.name; o.first = p.first; o.title = p.title; }
      for (k in more || {}) o[k] = more[k];
      var t = String(text).replace(/\{(\w+)\}/g, function (m, key) { if (o[key] == null || o[key] === '') { ok = false; return ''; } return o[key]; });
      return ok ? clean(t) : '';
    };

    /* ---------- places ---------- */
    T.floor = function (i) { return i === 0 ? 'the ground floor' : 'floor ' + i; };
    T.floors = function (a) {
      if (a.length < 2) return T.floor(a[0]);
      var up = a.filter(function (i) { return i > 0; });
      return (a[0] === 0 ? 'the ground floor and ' : '') + (up.length === 1 ? 'floor ' + up[0] : 'floors ' + list(up));
    };
    T.stairs = function (from, to) { var n = Math.abs(to - from); return n === 1 ? 'one floor ' + (to > from ? 'up' : 'down') : num(n) + ' floors ' + (to > from ? 'up' : 'down'); };

    /* ---------- people ---------- */
    T.p = function (id) { return people[id]; };
    T.holders = function (roleId) { return world.roles[roleId] ? world.roles[roleId].people : []; };
    T.oneOf = function (p) {
      var n = T.holders(p.roleId).length, t = lower(p.title);
      if (p.isLead) return 'one of the team leads among the ' + plural(t);
      return n === 1 ? (p.levelIdx <= 1 ? 'our ' + p.title : 'our only ' + t) : 'one of our ' + num(n) + ' ' + plural(t);
    };
    T.lead = function (d) { return people[d.headId]; };
    T.hasHead = function (d) { var h = T.lead(d); return h.isHead || h.isExec; };
    /* "one director, one manager, three seniors, seven on staff and one trainee" */
    T.levels = function (ids) {
      var n = [0, 0, 0, 0, 0, 0], young = '';
      ids.forEach(function (id) { var p = people[id]; n[p.levelIdx]++; if (p.levelIdx === 5) { var m = /(trainee|apprentice|resident|intern)/i.exec(p.title); if (m && young !== 'intern') young = !young || young === m[1].toLowerCase() ? m[1].toLowerCase() : 'intern'; } });
      return n.map(function (c, i) {
        if (!c) return '';
        if (i === 5 && young) return num(c) + ' ' + (c === 1 ? young : young + 's');
        return c === 1 ? LEVEL_WORDS[i][0] : num(c) + ' ' + LEVEL_WORDS[i][1];
      }).filter(Boolean);
    };
    /* the biggest roles of a department in words: "four claims adjusters and two claims intake specialists" */
    T.bigRoles = function (d, n) {
      var c = {}, order = [];
      d.people.forEach(function (id) { var r = people[id].roleId; if (people[id].levelIdx < 2) return; if (!c[r]) { c[r] = 0; order.push(r); } c[r]++; });
      return order.filter(function (r) { return c[r] > 1; }).sort(function (a, b) { return c[b] - c[a]; }).slice(0, n).map(function (r) { return num(c[r]) + ' ' + plural(lower(world.roles[r].title)); });
    };

    /* What somebody says about the own job, first person, straight from the dataset. `day` keeps its order; sentences
       that were written with a colon are left out when enough others are there, because they sound like a list. */
    T.voice = function (p) {
      var day = (p.day || []).filter(function (s) { return s && !/\b(salary|salaries|wages?|bonus(es)?)\b/i.test(s); }), easy = day.filter(function (s) { return !/[:;]/.test(s); });
      return { about: plain(p.about || ''), pain: plain(p.pain || ''), day: easy.length >= 2 ? easy : day.map(plain), first: p.ai && p.ai.first ? sent(plain(p.ai.first)) : '' };
    };
    T.fresh = function (p, s) { return !!s && !said[p.roleId + '|' + s]; };
    T.told = function (p, s) { said[p.roleId + '|' + s] = 1; };
    /* the next one or two sentences of this person's day. With a workflow: the ones that fit it best. */
    T.dayLine = function (p, wf) {
      var left = T.voice(p).day.filter(function (s) { return T.fresh(p, s); }), at = 0, best = -1, two = false;
      if (!left.length) return '';
      function join(i) { return i + 1 < left.length && (left[i] + ' ' + left[i + 1]).length <= MAX; }
      var mid = /^(?:Next|Then|After that|Later)\b(?!,? (?:I|we|the|my|our) )|\bcomes? next\b/;           // "Next is ...": nobody starts an answer with that
      if (!wf) { while (at < left.length - 1 && mid.test(left[at])) at++; two = join(at); }
      else left.forEach(function (s, i) {
        var b = join(i), v = T.fits(s, wf) + (b ? 0.6 * T.fits(left[i + 1], wf) : 0) - (LATER.test(s) ? 0.5 : 0) - (mid.test(s) ? 1 : 0) - i * 0.05;
        if (v > best) { best = v; at = i; two = b && T.fits(left[i + 1], wf) > 0.5; }
      });
      var out = uc1(left[at].replace(/^(Then|After that,?|Next,?|Later,?|From then on,?|Otherwise,?) (?=(?:I|we|the|my|our) )/, ''));
      T.told(p, left[at]);
      if (two) { T.told(p, left[at + 1]); out += ' ' + left[at + 1]; }
      return out;
    };
    T.once = function (p, s) { if (!T.fresh(p, s)) return ''; T.told(p, s); return s; };

    /* ---------- workflows ---------- */
    T.runs = function (d) { return d.workflows.filter(function (wf) { return world.workflows[wf.id] && world.workflows[wf.id].flows.length; }); };
    T.sleeps = function (d) { return d.workflows.filter(function (wf) { return !(world.workflows[wf.id] && world.workflows[wf.id].flows.length); }); };
    /* the documents of a workflow in the order they travel, one flow per hand-off */
    T.chain = function (wfId) {
      var best = {};
      world.workflows[wfId].flows.forEach(function (i) { var f = world.flows[i]; if (!best[f.order] || f.copy < best[f.order].copy) best[f.order] = f; });
      return Object.keys(best).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return best[k]; });
    };
    /* how rare a word is in this company: a shared rare word says more than a shared common one */
    var df = {}, wfStems = {}, nWf = 0;
    org.departments.forEach(function (d) {
      (d.workflows || []).forEach(function (wf) {
        nWf++;
        var s = wfStems[wf.id] = stems([wf.name, wf.trigger, wf.manual.pain, wf.ai.summary].concat(wf.manual.steps, wf.ai.steps.map(function (x) { return x.text; }), wf.flows.map(function (f) { return f.doc + ' ' + f.what; })).join(' '));
        Object.keys(s).forEach(function (k) { df[k] = (df[k] || 0) + 1; });
      });
    });
    T.fits = function (text, wf) {
      var a = stems(text), b = wfStems[wf.id], v = 0, n = 0;
      Object.keys(a).forEach(function (k) { n++; if (b[k]) v += Math.log(1 + nWf / df[k]); });
      return n ? v / Math.sqrt(n + 3) : 0;
    };
    /* hours a week this workflow would give back to the company at this size, and how that was counted */
    /* what a workflow gives back per week in the whole company, for the ranking in the last chapter: hours per person times the
       people who have that job. What only counts in a season is left out, because "a week" would not be true all year */
    T.weekTotal = function (wf, d) {
      var w = weekOf(wf); if (!w || w.once || w.season) return { hours: 0 };
      if (!w.whom) return { hours: w.hours };
      function job(words) {                                                   // the role with these words, in the department of the workflow first
        var want = words.toLowerCase().split(/\s+/), here = null, any = null;
        Object.keys(world.roles).forEach(function (id) {
          var ro = world.roles[id], t = ro.title.toLowerCase().split(/\s+/), n = ro.people.length;
          if (ro.level === 'outside' || !n || want.length > t.length || want[want.length - 1] !== t[t.length - 1] || !want.every(function (x) { return t.indexOf(x) >= 0; })) return;
          if (ro.deptId === d.id && (!here || n > here.people.length)) here = ro;
          if (!any || n > any.people.length) any = ro;
        });
        return here || any;
      }
      function total(n, who) { return { hours: w.hours * n, n: n, who: who, each: w.hours }; }
      if (/^person in /.test(w.whom)) return total(d.people.length, num(d.people.length) + ' people');
      if (w.whom === 'lawyer') {
        var law = world.people.filter(function (p) { return !p.outside && /\b(partner|associate|attorney|counsel)\b/i.test(p.title); }).length;
        return total(law, num(law) + ' lawyers');
      }
      var jobs = w.whom.split(/ and /).map(job);
      if (!jobs.every(Boolean)) return { hours: w.hours };
      return total(jobs.reduce(function (z, ro) { return z + ro.people.length; }, 0), list(jobs.map(function (ro) { return num(ro.people.length) + ' ' + (ro.people.length > 1 ? plural(lower(ro.title)) : lower(ro.title)); })));
    };

    /* ---------- the pen ---------- */
    /* add a step. A line that is too long goes on in the next step, same speaker. */
    T.add = function (steps, o) {
      var parts = pack(clean(o.say), MAX);
      parts.forEach(function (say, i) {
        var s = {};
        if (i === 0) { if (o.go) s.go = o.go; }
        s.who = o.who == null ? 'bot' : o.who;
        s.say = say;
        if (i === 0 && o.show) s.show = o.show;
        if (o.look != null) s.look = o.look;
        if (o.section) s.section = o.section;
        steps.push(s);
      });
      return parts.length;
    };
    return T;
  }

  /* ---------- how Buddy talks about documents, steps and savings ---------- */

  function docName(f) { return lc1(clean(f.doc)); }
  /* "loss runs", "photos and receipts": several, "list of open items", "status": one */
  function many(d) { var h = str(d).split(/ (?:of|for|from|to|on|with|in|about) /)[0]; return / and /.test(h) || (/s$/.test(h) && !/(ss|us|is|news)$/.test(h)); }

  /* somebody in a document's way: the first name when we have met, else the job */
  function whoIs(T, id, known) {
    var p = T.p(id), t = lower(p.title);
    if (p.outside) return 'the ' + t;
    if (known[id]) return p.first;
    if (p.levelIdx <= 1) return 'the ' + p.title;
    return (T.holders(p.roleId).length === 1 ? 'the ' : art(t) + ' ') + t;
  }
  /* "up to a business analyst in IT and Data on floor 5", "back to Rita", "out to the policyholder".
     `seen` holds who has sent something before: only to them does a paper go back. */
  function hop(T, f, known, seen) {
    var a = T.p(f.fromId), b = T.p(f.toId), w = whoIs(T, f.toId, known);
    if (b.outside) return (seen[f.toRef] ? 'back to ' : 'out to ') + w;
    if (seen[f.toId]) return 'back to ' + w;
    var d = T.world.deptById[b.deptId], says = d && b.title.toLowerCase().indexOf(d.name.toLowerCase().split(/[\s,]/)[0]) >= 0, other = d && !says && d.id !== f.deptId && !known[f.toId] ? ' in ' + dept(d.name) : '';
    if (a.outside || a.floor === b.floor) return 'to ' + w + other;
    if (b.floor === T.here) return (b.floor > a.floor ? 'up here to ' : 'down here to ') + w;      // Buddy and the visitor stand on that floor
    return (b.floor > a.floor ? 'up to ' : 'down to ') + w + other + ' on ' + T.floor(b.floor);
  }
  function papers(T, wf, known) {
    var c = T.chain(wf.id); if (!c.length) return '';
    /* first the document that starts it, then the most travelled of the others, then the last one */
    var rest = c.slice(1), mid = rest.filter(function (f) { return f.crossFloor || f.external; })[0] || rest[0], end = rest.filter(function (f) { return f !== mid && f.order > (mid ? mid.order : 0); }).pop();
    var a = c[0], seen = {}, A = whoIs(T, a.fromId, known), h1 = hop(T, a, known, {}), d1 = docName(a);
    seen[a.fromId] = seen[a.fromRef] = 1;
    if (!mid) return T.pick('paper1', ['One paper does the work here, the ' + d1 + ', from ' + A + ' ' + h1 + '.', 'Watch the ' + d1 + ' go from ' + A + ' ' + h1 + '.', 'It is a single hand-off, the ' + d1 + ', from ' + A + ' ' + h1 + '.']);
    function leg(f) { var t = (at === f.fromId ? '' : 'from ' + whoIs(T, f.fromId, known) + ' ') + hop(T, f, known, seen); at = f.toId; seen[f.fromId] = seen[f.fromRef] = 1; return t; }
    var at = a.toId, d2 = docName(mid), h2 = leg(mid), d3 = '', h3 = '';
    if (end) { d3 = docName(end); h3 = leg(end); }
    var n = uc1(num(c.length));
    var three = end ? T.pick('paper3', [
      'Watch the ' + d1 + ' go from ' + A + ' ' + h1 + '. Then comes the ' + d2 + ', ' + h2 + ', and at the end the ' + d3 + ', ' + h3 + '.',
      n + ' papers travel for this. The ' + d1 + ' from ' + A + ' ' + h1 + ', the ' + d2 + ' ' + h2 + ', and last the ' + d3 + ', ' + h3 + '.',
      'First you see the ' + d1 + ', from ' + A + ' ' + h1 + '. The ' + d2 + ' goes ' + h2 + ', and the ' + d3 + ' closes it, ' + h3 + '.',
      'Follow the ' + d1 + ' from ' + A + ' ' + h1 + ', then the ' + d2 + ' ' + h2 + '. What comes out is the ' + d3 + ', ' + h3 + '.'
    ]) : '';
    if (three) return three;
    return T.pick('paper2', [
      'Watch the ' + d1 + ' go from ' + A + ' ' + h1 + ', and then the ' + d2 + ' go ' + h2 + '.',
      'You can see the ' + d1 + ' leave ' + A + ' and go ' + h1 + '. After that comes the ' + d2 + ', ' + h2 + '.',
      'First the ' + d1 + ', from ' + A + ' ' + h1 + '. Then the ' + d2 + ', ' + h2 + '.',
      'Follow the ' + d1 + ' from ' + A + ' ' + h1 + '. Right behind it is the ' + d2 + ', ' + h2 + '.',
      'It begins with the ' + d1 + ', from ' + A + ' ' + h1 + '. The ' + d2 + ' goes ' + h2 + '.'
    ]) || T.pick('paper1', ['Watch the ' + d1 + ' go from ' + A + ' ' + h1 + '.', 'Look for the ' + d1 + ', from ' + A + ' ' + h1 + '.']) || clean('Watch the ' + d1 + '.');
  }

  /* a workflow's name in a sentence: "the month-end close", "complaint handling" */
  function wfName(wf) {
    var s = lc1(clean(wf.name)), head = s.split(/ (?:of|for|from|to|in|with|on|by|at) /)[0], parts = head.split(' and ');
    function mass(x) { return /(ing|tion|ment|sis|ance|ence|age|ity|ery|intake|care|coverage|dispatch|putaway|logistics|triage)$/.test(x); }   // "claims handling", "the month-end close"
    return (!/(package|checklist)$/.test(s) && (/^\w+ing\b/.test(s) || mass(parts[0]) || mass(head)) ? '' : 'the ') + s;
  }

  /* the steps by hand, as something the visitor could be doing: "First you ..., then you ..." */
  function task(s) {
    s = noEnd(str(s).replace(/:\s.*$/, ''));
    var m = /^((?:For|After|Before|At|When|If|On|In|Once|During|With|By|From|Every|Each|Where|While|Until|As)\b[^,]*), (.+)$/.exec(s);   // "At close, remove access" -> "remove access at close"
    return m ? lc1(m[2]) + ' ' + (m[1] === 'For a change' ? 'if something changes' : lc1(m[1])) : lc1(s);
  }
  var OWN = /^(?:Finance|[A-Z][a-z]+ (?:manager|specialist|lead|team|clerk|director|partner)) [a-z]+s\b/;
  function byHand(T, wf, p, lines, heard) {
    var all = wf.manual.steps.filter(function (x) { return !OWN.test(x); });     // "Finance chases missing time sheets": not something the visitor would do
    var h = stems(heard || ''), s = all.filter(function (x) { var k = Object.keys(stems(x)), c = k.filter(function (z) { return h[z]; }).length; return !heard || c / Math.max(1, k.length) < 0.5; });
    if (s.length < 2) s = all;
    var begun = s[0] !== all[0]; s = s.map(task);                 // the first step was told by somebody already
    var n = s.length, F = p ? p.first : '', a = s[0], b = s[1], c = '', best = 0, i, j;
    if (lines > 1 && n > 3 && (a + b).length < 150 && (s[n - 2] + s[n - 1]).length < 150) {
      return [T.pick('hand2', ['By hand, you ' + a + ', and then you ' + b + '.', 'The old way, you ' + a + ', and then you ' + b + '.', 'First you ' + a + ', and next you ' + b + '.', 'Without AI, you ' + a + ', and after that you ' + b + '.', 'As things are today, you ' + a + ', then you ' + b + '.']),
        T.pick('hand2b', ['After that you ' + s[n - 2] + ', and at the end you ' + s[n - 1] + '.', 'Then you ' + s[n - 2] + ', and to finish you ' + s[n - 1] + '.', 'And it goes on, you ' + s[n - 2] + ', and you ' + s[n - 1] + '.', 'You still have to ' + s[n - 2] + ' and then ' + s[n - 1] + '.', 'Further down the line you ' + s[n - 2] + ', and finally you ' + s[n - 1] + '.'])].filter(Boolean);
    }
    /* one line: the first step and the two that say most without making it too long */
    for (i = 1; i < n; i++) for (j = i + 1; j < n; j++) { var len = (a + s[i] + s[j]).length; if (len <= 148 && len > best) { best = len; b = s[i]; c = s[j]; } }
    if (!c) for (best = 0, i = 1; i < n; i++) if ((a + s[i]).length <= 160 && s[i].length > best) { best = s[i].length; b = s[i]; }
    var on = begun && T.pick(c ? 'more3' : 'more2', c ? ['And there is more, you ' + a + ', then you ' + b + ', and at the end you ' + c + '.', 'After that you ' + a + ', then ' + b + ', and finally ' + c + '.', 'Somebody also has to ' + a + ', then ' + b + ', and then ' + c + '.', F && F + ' also has to ' + a + ', then ' + b + ', and then ' + c + '.', 'That is only one part of it, because you also ' + a + ', ' + b + ', and ' + c + '.']
      : ['And there is more, you ' + a + ', and then you ' + b + '.', 'After that you ' + a + ', and then you ' + b + '.', 'Somebody also has to ' + a + ', and then ' + b + '.', F && F + ' also has to ' + a + ', and then ' + b + '.', 'That is only one part of it, because you also ' + a + ', and then ' + b + '.']);
    if (on) return [on];
    return [T.pick(c ? 'hand3' : 'hand1', c ? [
      'By hand, you ' + a + ', you ' + b + ', and then you ' + c + '.',
      'The old way, you ' + a + ', then ' + b + ', and finally ' + c + '.',
      'Somebody has to ' + a + ', then ' + b + ', and then ' + c + '.',
      F && F + ' has to ' + a + ', then ' + b + ', and then ' + c + '.',
      'First you ' + a + ', then you ' + b + ', and at the end you ' + c + '.',
      'Without AI, you ' + a + ', you ' + b + ', and you ' + c + '.',
      'As things are today, you ' + a + ', you ' + b + ', and you ' + c + '.',
      'If it landed on your desk, you would ' + a + ', then ' + b + ', and then ' + c + '.'
    ] : [
      'By hand, you ' + a + ', and then you ' + b + '.', 'Somebody has to ' + a + ', then ' + b + '.', F && F + ' has to ' + a + ', and then ' + b + '.', 'First you ' + a + ', and next you ' + b + '.',
      'Without AI, you ' + a + ', and after that you ' + b + '.', 'If it landed on your desk, you would ' + a + ', and then ' + b + '.'
    ]) || clean('By hand, you ' + a + '.')];
  }
  function handTime(T, wf) {
    var t = timeWords(wf.manual.time), per = perWords(wf.manual.time.per, OS.hash(wf.id) % 3), big = scale(wf.manual.time); if (!t) return '';
    if (big === t) big = '';
    return T.pick(big ? 'timebig' : 'time', big ? [
      'That is ' + t + ' ' + per + ', ' + big + '.', uc1(t) + ' ' + per + ', think of it as ' + big + '.', 'All in all, ' + t + ' ' + per + ', in other words ' + big + '.', 'It takes ' + t + ' ' + per + ', and that is ' + big + '.'
    ] : ['That is ' + t + ' ' + per + '.', 'It takes ' + t + ' ' + per + '.', 'Count on ' + t + ' ' + per + '.', 'All in all, ' + t + ' ' + per + '.', uc1(t) + ' ' + per + ', every time.']);
  }
  /* the same time as the end of the sentence before it */
  function handTail(T, wf, line) {
    var t = timeWords(wf.manual.time), per = perWords(wf.manual.time.per, OS.hash(wf.id) % 3);
    return t ? clean(noEnd(line) + T.pick('tail', [', and that takes ' + t + ' ' + per + '.', ', ' + t + ' ' + per + ' in all.', ', and all of it takes ' + t + ' ' + per + '.', ', which makes ' + t + ' ' + per + '.'])) : '';
  }
  function stuck(T, wf) {
    var s = sent(plain(wf.manual.pain));
    if (count(s) > 1) return s;
    return T.pick('stuck', ['Here is where it hurts. ' + s, 'The trouble is this. ' + s, 'And the weak spot? ' + s, 'Ask around and you hear the same thing. ' + s, 'So where does it get stuck? ' + s, 'What goes wrong? ' + s, 'Everybody here knows the problem. ' + s, 'It sounds simple, and it is not. ' + s]) || s;
  }
  function withAI(T, wf, brief) {
    var s = sent(plain(wf.ai.summary)); if (brief) s = sentences(s)[0];
    var l = lc1(s).replace(/^aI\b/, 'AI'), self = /^(An? )?AI\b/.test(s), one = count(s) < 2;
    return T.pick('ai', ['There is another way, where ' + l, 'This is the part where ' + l, 'In the new way ' + l, 'With the tools of today ' + l, 'Now imagine that ' + l, 'The tools for this exist, so ' + l,
      !self && 'Once an AI helps, ' + l, !self && 'Bring in AI, and ' + l, one && 'And with AI? ' + s, one && 'What can AI do about it? ' + s, one && 'This is where AI comes in. ' + s]) || s;
  }
  function numbers(T, wf) {
    var A = timeWords(wf.manual.time), B = timeWords(wf.ai.time), per = perWords(wf.manual.time.per, OS.hash(wf.id + 'ai') % 3), sh = wf.saving ? shareWords(wf.saving.pct) : '';
    if (!A || !B || A === B) return '';
    var mu = /^(.+) (minutes|hours|days)$/, x = mu.exec(A), y = mu.exec(B), same = x && y && x[2] === y[2], C = same ? y[1] : B, Z = same ? x[1] : A;       // "from 25 minutes to six"
    return T.pick('numbers', [
      'By our estimate it drops from ' + A + ' to ' + C + ' ' + per + '.', 'We estimate ' + B + ' ' + per + ', down from ' + A + '.', uc1(A) + ' by hand, about ' + C + ' with AI, ' + per + '.',
      'That would bring ' + A + ' down to ' + C + ' ' + per + '.', 'The estimate is ' + B + ' instead of ' + Z + ', ' + per + '.', 'From ' + A + ' to ' + C + ' ' + per + ', roughly.',
      sh && uc1(sh) + ' of the time goes away, from ' + A + ' to ' + C + ' ' + per + '.', 'Our estimate, ' + B + ' ' + per + ' where it was ' + Z + '.'
    ]);
  }
  function stays(T, wf) {
    var h = (wf.ai.steps || []).filter(function (s) { return s.by === 'human'; })[0]; if (!h) return '';
    var s = theStep(h.text);
    if (count(s) > 1) return s;
    var l = lc1(s);
    return T.pick('stays', ['People keep the last word, because ' + l, 'What does not change is that ' + l, 'The judgment stays human, as ' + l, 'A person stays in charge, since ' + l, noEnd(s) + ', and that part stays human.', 'Still, ' + l]) || s;
  }

  var ASK_DAY = function (f) { return [f + ', how does that look from your chair?', 'What do you do with it, ' + f + '?', f + ', take us through it.', 'How does that start for you, ' + f + '?', f + ', what is your part in it?', 'What happens when it reaches you, ' + f + '?', f + ', how do you go about it?', 'And what do you do, ' + f + '?', 'Show us, ' + f + '.', f + ', what would we see you do?'].map(function (s) { return /[.?]$/.test(s) ? s : s + '.'; }); };
  var ASK_PAIN = function (f) { return [f + ', where does it get stuck?', 'And what slows you down, ' + f + '?', f + ', what is the annoying part?', 'What would you change about it, ' + f + '?', f + ', why does it take so long?', 'And the part nobody enjoys, ' + f + '?', f + ', what costs you the most time?', 'What do you grumble about, ' + f + '?', f + ', is it really that bad?', 'Where do the hours go, ' + f + '?']; };

  /* ====================================================================================================
     Part 3. Chapters.
     ==================================================================================================== */

  /* what a visitor sees on arrival, by the way the floor is furnished: only for a department nobody wrote a line about */
  var KIND = {
    office: 'Desks, screens and a lot of paper that is not on paper anymore.', exec: 'Glass offices, a long table and the best view of the building.', callcenter: 'Headsets, rows of desks and one big wallboard that everybody keeps an eye on.',
    control: 'Everybody faces the same wall of screens, and the map on it is live.', trading: 'More screens than people, and everybody watches the same few numbers.', branch: 'A counter, a queue and a few seats. This is the front door of the company.',
    ward: 'Beds along the wall and a nurse station in the middle.', clinic: 'A triage desk, treatment bays and people who wait.', lab: 'Benches, instruments and fridges with labels on everything.',
    factory: 'Machines, a conveyor and yellow lines on the floor. Please stay inside them.', warehouse: 'Racks up to the ceiling, forklifts and packing tables.', dock: 'Dock doors, trucks behind them and lanes full of pallets.',
    lot: 'Rows of parked cars, a return lane and a wash bay.', garage: 'Lifts, tool chests and the smell of tires.', store: 'Shelves, displays and checkouts. This is where the customers are.',
    engineering: 'Two screens for everyone, whiteboards full of boxes and arrows, and a server room.', studio: 'Large shared tables and boards full of pinned paper.', legal: 'Bookshelves, files and doors that can be closed.'
  };

  /* Who talks about which workflow: up to `max` people besides the head, each for the workflow their own words fit best.
     The holder of the role who is really in the document chain comes first; on several floors the walk only goes up. */
  function cast(T, d, runs, max) {
    var w = T.world, pairs = [], by = {}, used = {}, roles = {};
    d.people.forEach(function (id) { var p = T.p(id); if (id !== d.headId && !p.isExec) roles[p.roleId] = 1; });
    Object.keys(roles).forEach(function (r) {
      var p = T.p(w.roles[r].people[0]), v = T.voice(p); if (!v.day.length && !v.pain && !v.about) return;
      runs.forEach(function (wf) {
        var inIt = wf.flows.some(function (f) { return f.from === r || f.to === r; }), day = Math.max.apply(null, v.day.map(function (s) { return T.fits(s, wf); }).concat(0)), pain = T.fits(v.pain, wf);
        pairs.push({ role: r, wf: wf, pain: pain, day: day, score: (inIt ? 1.2 : 0) + pain + day * 0.8 - p.levelIdx * 0.01 });
      });
    });
    pairs.sort(function (a, b) { return b.score - a.score || (a.role < b.role ? -1 : 1); });
    pairs.forEach(function (x) {
      if (by[x.wf.id] || used[x.role] || Object.keys(used).length >= max || x.score < 1.5) return;
      by[x.wf.id] = x; used[x.role] = 1;
    });
    Object.keys(by).forEach(function (id) {
      var x = by[id], all = w.roles[x.role].people.filter(function (q) { return q !== d.headId; }), inChain = {};
      T.chain(id).forEach(function (f) { inChain[f.fromId] = inChain[f.toId] = 1; });
      x.all = all; x.person = all.filter(function (q) { return inChain[q]; })[0]; if (x.person == null) x.person = all[0];
    });
    return by;
  }

  /* one workflow, told in one of several orders so that no two in a row sound the same */
  function workflow(T, steps, d, wf, i, n, o) {
    var w = T.world, g = o.guest, p = g ? T.p(g.person) : null, know = T.know.wf && T.know.wf[wf.id], known = o.known, nm = wfName(wf), sec = clean(wf.name), one = /^(the )?first/i.test(nm);
    var name = n === 1 ? T.pick('wfonly', ['One workflow matters most here, ' + nm + '.', 'The work to look at here is ' + nm + '.', 'There is one big routine here, ' + nm + '.'])
      : i === 0 ? T.pick('wffirst', [!one && 'First, ' + nm + '.', 'We start with ' + nm + '.', !one && 'Take ' + nm + ' first.', !one && 'The first one is ' + nm + '.', 'Let us begin with ' + nm + '.', 'Number one here is ' + nm + '.'])
      : i === n - 1 ? T.pick('wflast', ['And the last one, ' + nm + '.', 'That leaves ' + nm + '.', 'The last one is ' + nm + '.', 'Finally, ' + nm + '.', 'One more, ' + nm + '.'])
      : T.pick('wfmid', ['Next, ' + nm + '.', 'Then there ' + (/^the /.test(nm) && many(nm) ? 'are ' : 'is ') + nm + '.', 'The ' + (ORD[i] || 'next') + ' one is ' + nm + '.', 'On to ' + nm + '.', 'Now ' + nm + '.']);
    var trig = sent(plain(wf.trigger)), own = /^(Every|At|When|It|On|Once|One|Daily|Law|Planning)\b/.test(trig);
    var scene = know ? T.fill(know, p) : own ? trig : T.pick('trigger', ['It starts when ' + lc1(trig), 'It begins the moment ' + lc1(trig), 'What sets it off? ' + trig, trig + ' That is how it starts.', 'It all begins when ' + lc1(trig)]);
    function add(x) { x.section = sec; T.add(steps, x); }
    var carry = '';                                                         // a short leftover goes in front of Buddy's next line
    function buddy(say, look) {
      if (carry && say && fit(carry, say)) say = carry + ' ' + say; else if (carry) add({ say: carry });
      carry = ''; if (say) add({ say: say, look: look });
    }
    var heard = '';
    function person(q, say) { if (say) { add({ who: q.id, say: say }); heard += ' ' + say; } }
    function leave(say) { if (carry) buddy(''); carry = say; }
    if (p && p.floor !== o.at.floor) { name = T.pick('up', ['Up here on ' + T.floor(p.floor) + ' it is about ' + nm + '.', 'We came up to ' + T.floor(p.floor) + ' for ' + nm + '.', 'This is ' + T.floor(p.floor) + ' now, and here you see ' + nm + '.']); o.at.floor = p.floor; }
    T.here = o.at.floor;
    var open = clean(name + ' ' + scene);
    var time = handTime(T, wf), nums = numbers(T, wf), k = OS.hash(T.org.id + wf.id), human = count(sent(plain(wf.ai.summary))) > 1, extra = human || k % 2 ? weekLine(wf, k >>> 3) || (human ? '' : stays(T, wf)) : stays(T, wf), pap = function () { return papers(T, wf, known); };
    /* what changes with AI: the idea, the time, and what a week or the people keep, when there is room for it.
       `brief`: idea and time in one line, for a workflow that nobody of the team talks about */
    function ai(brief) {
      var s = withAI(T, wf, brief);
      if (nums && fit(s, nums)) return buddy(s + ' ' + nums);
      buddy(s); buddy(nums && extra && fit(nums, extra) ? nums + ' ' + extra : nums || extra);
    }
    /* the steps by hand with the time behind them, and a question at the end if there is room; `look`: whom the camera shows,
       because the next line is theirs */
    function hand(lines, q, ask, look) {
      var h = byHand(T, wf, q, lines, heard), z = h.length - 1, late = '', tail = time && count(h[z]) < 2 ? handTail(T, wf, h[z]) : '';
      if (ask && tail && fit(tail, ask)) h[z] = tail + ' ' + ask;
      else if (fit(h[z], time)) h[z] += ' ' + time;
      else if (tail && tail.length <= MAX) h[z] = tail;
      else late = time;
      h.forEach(function (s, j) { buddy(s, j === z && !late ? look : undefined); });
      if (late && ask) buddy(fit(late, ask) ? late + ' ' + ask : late, look); else if (late) leave(late);
    }
    /* where it gets stuck; behind a leftover the plain fact is enough */
    function trouble() { var s = sent(plain(wf.manual.pain)); buddy(carry && fit(carry, s) ? s : stuck(T, wf)); }
    function meet(asks) {
      var ask = T.pick(asks === ASK_DAY ? 'askday' : 'askpain', asks(p.first)), one = T.oneOf(p), t = p.station;
      var at = t === 'counter' ? 'Behind the counter you find ' : t === 'bench' ? 'At the bench you find ' : t === 'machine' ? 'At the machine you find ' : t === 'bay' ? 'By the bay you find ' : t === 'floor' ? 'Hard to catch, but here is ' : t === 'office' ? 'In this office you find ' : 'At this desk you find ';
      known[p.id] = 1;
      buddy(T.pick('meet', ['This is ' + p.name + ', ' + one + '. ' + ask, 'Meet ' + p.name + ', ' + one + '. ' + ask, at + p.name + ', ' + one + '. ' + ask, 'Say hello to ' + p.name + ', ' + one + '. ' + ask, 'Here is ' + p.name + ', ' + one + '. ' + ask, p.name + ' does this every day, as ' + one + '. ' + ask]), p.id);
    }
    add({ go: p ? { person: p.id } : undefined, say: open, show: { wfId: wf.id } });
    if (p) {
      var shape = (o.shape + i) % 3, pain = T.voice(p).pain; if (!T.fresh(p, pain)) pain = '';
      if (shape === 0) {                                                    // the person tells the day, then the trouble
        meet(ASK_DAY); person(p, T.dayLine(p, wf));
        if (pain) { hand(1, p, T.pick('askpain', ASK_PAIN(p.first)), p.id); person(p, T.once(p, pain)); } else { hand(1, null); trouble(); }
        ai(); buddy(pap());
      } else if (shape === 1) {                                             // the steps first, then the person on the trouble
        hand(1, null); meet(pain ? ASK_PAIN : ASK_DAY); person(p, pain ? T.once(p, pain) : T.dayLine(p, wf)); ai(); buddy(pap());
      } else {                                                              // the documents first
        meet(ASK_DAY); person(p, T.dayLine(p, wf)); buddy(pap()); hand(1, p); trouble(); ai();
      }
      return;
    }
    if ((o.shape + i) % 2) { hand(n < 3 ? 2 : 1, null); trouble(); ai(true); buddy(pap()); }
    else { buddy(pap()); hand(1, null); trouble(); ai(true); }
  }

  /* the head's boss in half a sentence: "and reports to Omar Reis, the Chief Operating Officer, up on floor 5" */
  function bossWords(T, p) {
    var b = p.managerId != null ? T.p(p.managerId) : null; if (!b) return '';
    return 'reports to ' + b.name + ', the ' + (b.levelIdx <= 1 ? b.title : lower(b.title)) + (b.floor === p.floor ? '' : ', ' + (b.floor > p.floor ? 'up on ' : 'down on ') + T.floor(b.floor));
  }
  /* some outside parties are a group: one of their people is "from the ambulance crew", not "an ambulance crew" */
  var GROUP = /(Crew|Team|Authority|Regulator|Shop|Agency|Bank|Office|Company|Court|Provider|Network|Unit|Procurement|Platform)$/;
  /* of these there is one, "the court", while there are many clients */
  var SINGLE = /(^Bank|Regulator|Authority|Unit|Court|Office|State|Counsel|Team|Procurement|Crew|Reinsurer|Cloud Provider|Protection Agency)$/;
  function oneFrom(s) { var t = lower(s.name); return GROUP.test(s.name) ? 'from the ' + t : /Counsel$/.test(s.name) ? t : art(t) + ' ' + t; }
  /* visitors on this floor: "two policyholders and an insurance broker" */
  function visitors(T, d) {
    return list(T.world.stakeholders.filter(function (s) { return s.onsiteDept === d.id && s.visitorIds.length; }).map(function (s) { var n = s.visitorIds.length, t = lower(s.name), g = GROUP.test(s.name); return n === 1 ? (g ? 'somebody ' : '') + oneFrom(s) : num(n) + ' ' + (g ? 'people from the ' + t : plural(t)); }));
  }
  function deptSub(T, d) {
    var fl = d.floors.length > 1 ? 'Floors ' + (d.floors[0] === 0 ? 'G' : d.floors[0]) + (d.floors.length > 2 ? ' to ' : ' and ') + d.floors[d.floors.length - 1] : d.floor === 0 ? 'Ground floor' : 'Floor ' + d.floor;
    var n = T.runs(d).length;
    return fl + ' · ' + OS.plural(d.people.length, 'person', 'people') + ' · ' + OS.plural(n, 'workflow');
  }

  function department(T, d, idx) {
    var w = T.world, steps = [], know = (T.know.dept && T.know.dept[d.id]) || [], h = T.lead(d), n = d.people.length, runs = T.runs(d), sleeps = T.sleeps(d), D = dept(d.name), solo = n === 1;
    var mates = w.floors[d.floor].deptIds.filter(function (id) { return id !== d.id; }).map(function (id) { return dept(w.deptById[id].name); });
    var known = {}, at = { floor: d.floor }, sec = 'Where we are';
    function add(x) { if (!x.section) x.section = sec; T.add(steps, x); }

    /* arrival: what this place is, how many people of which level, who is visiting */
    add({ go: { dept: d.id }, show: { deptId: d.id }, say: T.fill(know[0]) || clean('This is ' + D + '. ' + (KIND[d.kind] || KIND.office)) });
    var job = noEnd(plain(d.purpose));
    if (!know[0]) add({ say: T.pick('purpose', ['The job in one sentence. The team ' + lc1(job) + '.', 'In plain words, ' + D + ' ' + lc1(job) + '.', 'What do they do? The team ' + lc1(job) + '.', uc1(D) + ' ' + lc1(job) + '.']) || sent('The team ' + lc1(job)) });
    if (!solo) {
      var lv = list(T.levels(d.people)), big = T.bigRoles(d, 2), vis = visitors(T, d), where = d.floors.length > 1 ? 'on ' + T.floors(d.floors) : 'on ' + T.floor(d.floor) + (mates.length ? ', next to ' + list(mates) + ',' : '');
      var same = T.levels(d.people).length === 1, all = same && (n === 2 ? 'both ' : 'all of them ') + lv.replace(/^\S+ /, '').replace(/^(directors|managers|seniors)$/, '$1');
      var crowd = same ? T.pick('same', [uc1(num(n)) + ' people work here, ' + all + '.', uc1(where) + ' you find ' + num(n) + ' people, ' + all + '.', 'There are ' + num(n) + ' of them, ' + all + '.']) : T.pick('people', [
        uc1(num(n)) + ' people work here, ' + lv + '.', 'The team ' + where + ' has ' + num(n) + ' people, ' + lv + '.', 'Count the clothes and you get ' + lv + ', ' + num(n) + ' people in all.',
        uc1(where) + ' you find ' + num(n) + ' people, ' + lv + '.', big.length > 1 && uc1(num(n)) + ' people in all, ' + lv + '. The biggest groups are the ' + big.join(' and the ') + '.'
      ]) || clean(uc1(num(n)) + ' people work here, ' + lv + '.');
      var guests = vis && T.pick('guests', ['In cream you see ' + vis + '.', 'Plus ' + vis + ' in cream, from outside.', 'And the cream clothes over there are ' + vis + '.']);
      if (guests && fit(crowd, guests)) { crowd += ' ' + guests; vis = ''; }
      add({ say: crowd });
      if (vis) add({ say: /^(an?|somebody) /.test(vis) && !/ and /.test(vis) ? T.pick('visitor', ['Whoever wears cream is a visitor. Today that is ' + vis + '.', 'We have a guest here today, ' + vis + ', in cream.', 'The one in cream does not work for ' + T.co + '. That is ' + vis + '.'])
        : T.pick('visitors', ['The people in cream do not work for ' + T.co + '. Today that is ' + vis + '.', 'In cream you see visitors, today ' + vis + '.', 'We have guests on this floor, ' + vis + '. They wear cream.']) });
    }
    /* the head, or whoever holds the place together while the company is small */
    sec = 'Who leads it';
    known[h.id] = 1;
    var boss = bossWords(T, h), ask = T.pick('askhead', [h.first + ', what does your day look like?', 'How does a normal day go, ' + h.first + '?', h.first + ', how do you spend the day?', 'Tell us about your day, ' + h.first + '.', 'Where does your day go, ' + h.first + '?', h.first + ', what are you busy with?']);
    var raw0 = d.raw.roles[0].title, intro;
    if (h.isExec && !h.managerId && h.id === w.topId) intro = T.pick('top2', [h.name + ' has the last word here, as ' + h.title + '. ' + ask, 'This is the desk of ' + h.name + ', ' + h.title + '. ' + ask]);
    else if (T.hasHead(d)) intro = T.pick('head', [h.name + ' leads ' + D + ', as ' + h.title + (boss ? ', and ' + boss : '') + '. ' + ask, boss && 'This is ' + h.name + ', ' + h.title + ', who ' + boss + '. ' + ask, 'In charge here is ' + h.name + ', ' + h.title + ', who ' + boss + '. ' + ask, h.levelIdx === 1 && 'The orange clothes belong to ' + h.name + ', ' + h.title + (boss ? ', who ' + boss : '') + '. ' + ask]);
    else if (solo) intro = T.pick('solo', [D + ' is one person, ' + h.name + ', ' + lower(h.title) + '. ' + ask, 'The whole department sits on this one chair, and today that is ' + h.name + ', ' + lower(h.title) + '. ' + ask,
      'A company of ' + T.count + ' has one person for this, ' + h.name + ', ' + lower(h.title) + '. ' + ask, 'There is no ' + raw0 + ' yet, only ' + h.name + ', ' + lower(h.title) + ', and that has to be enough. ' + ask, 'Say hello to ' + h.name + ', ' + lower(h.title) + ' and the entire team. ' + ask]);
    else intro = T.pick('nohead', ['There is no ' + raw0 + ' yet, so ' + h.name + ', ' + lower(h.title) + ', keeps the team together. ' + ask, 'The one everybody turns to here is ' + h.name + ', ' + lower(h.title) + (boss ? ', who ' + boss : '') + '. ' + ask, 'Nobody has the title of ' + raw0 + ' at this size, so ' + h.name + ', ' + lower(h.title) + ', does the leading on the side. ' + ask]);
    add({ go: { person: h.id }, look: h.id, say: intro || clean(h.name + ', ' + h.title + '. ' + ask) });
    add({ who: h.id, say: T.dayLine(h) || T.voice(h).about });

    /* the rest of the C-suite is presented in the executive office */
    d.people.forEach(function (id) {
      var p = T.p(id); if (!p.isExec || id === h.id) return;
      var under = T.world.org.departments.filter(function (x) { return x.exec === p.roleId && w.deptById[x.id] && x.id !== d.id; }).map(function (x) { return x.name; }), hand = T.know.who && T.know.who[p.roleId];
      sec = 'The C-suite'; known[id] = 1;
      add({ go: { person: id }, look: id, say: T.fill(hand, p) || T.pick('exec', [p.name + ' is our ' + p.title + '.' + (under.length ? ' ' + list(under) + (under.length === 1 ? ' reports' : ' report') + ' here.' : ''), 'This is ' + p.name + ', ' + p.title + '.' + (under.length ? ' ' + (under.length === 1 ? 'The head of ' + under[0] + ' reports' : 'The heads of ' + list(under) + ' report') + ' to this desk.' : ''), 'Next door is ' + p.name + ', ' + p.title + '.' + (under.length ? ' From here the line goes down to ' + list(under) + '.' : '')]) });
      add({ who: id, say: T.once(p, T.voice(p).about) });
    });

    var aide = d.people.filter(function (id) { return T.p(id).roleId === 'exec_cos' && id !== h.id; })[0], aideLine = aide != null && T.know.who ? T.fill(T.know.who.exec_cos, T.p(aide)) : '';
    if (aideLine) {
      sec = 'Next to the C-suite'; known[aide] = 1;
      add({ go: { person: aide }, look: aide, say: aideLine });
      add({ who: aide, say: T.once(T.p(aide), T.voice(T.p(aide)).about) });
    }

    /* every workflow once */
    var by = cast(T, d, runs, n - 1 < 1 ? 0 : d.floors.length > 2 ? 3 : 2), order = runs.slice(), last = h;
    if (d.floors.length > 1) {                                             // on several floors the walk only goes up: guests of the first floor first
      order.forEach(function (wf) { var x = by[wf.id]; if (x) x.floors = x.all.map(function (q) { return T.p(q).floor; }); });
      var guests = order.filter(function (wf) { return by[wf.id]; }), step = guests.length;
      guests.forEach(function (wf, i) {
        var x = by[wf.id], want = d.floors[Math.min(d.floors.length - 1, Math.floor((i + 1) * d.floors.length / (step + 1) + 0.001))];
        var fit = x.all.filter(function (q) { return T.p(q).floor === want; }), keep = fit.indexOf(x.person) >= 0;
        if (!keep && fit.length) x.person = fit[0];
      });
      var pos = {}; order.forEach(function (wf, i) { pos[wf.id] = i; });
      var fl = d.floor; order.forEach(function (wf) { var x = by[wf.id]; if (x) { if (T.p(x.person).floor < fl) delete by[wf.id]; else fl = T.p(x.person).floor; } });
    }
    var ctx = { known: known, at: at, shape: OS.hash('shape:' + T.org.id + T.size + d.id) % 6 };
    order.forEach(function (wf, i) {
      ctx.guest = by[wf.id] || null; if (!ctx.guest && i === 0 && solo) ctx.guest = null;
      workflow(T, steps, d, wf, i, order.length, ctx);
      if (by[wf.id]) last = T.p(by[wf.id].person);
    });
    if (sleeps.length) {
      sec = 'Not yet at this size';
      var names = sleeps.map(wfName);
      add({ say: T.pick('sleep' + (sleeps.length > 1 ? 's' : ''), sleeps.length > 1
        ? ['With ' + T.count + ' people nobody has time yet for ' + list(names) + '. That work arrives when the company grows.', 'What you do not see here yet is ' + list(names) + '. Look at a bigger size and it is there.', uc1(list(names)) + ' will come later. A company of ' + T.count + ' has nobody for that yet.']
        : ['There is no ' + names[0].replace(/^the /, '') + ' yet. With ' + T.count + ' people, nobody is there to do it.', uc1(names[0]) + ' only starts when the company is bigger.', 'One thing is missing at this size, ' + names[0] + '. Look at a bigger company and it is there.', 'And ' + names[0] + '? That has to wait until there are more people.'])
        || 'More routines belong to this department, but they only start when the company is bigger.', show: 'none' });
    }
    /* no document moves here yet: then the person has the word a little longer */
    if (!runs.length) {
      var hard = T.voice(h).pain;
      sec = 'The person behind it';
      var tools = (h.tools || []).slice(0, 3).map(function (t) { t = noEnd(clean(t.replace(/\s*\(.*?\)/g, ''))); return /\s\S*[a-z]$/.test(t) && !/[A-Z][a-z]*$/.test(t) ? 'the ' + lc1(t) : t; });
      var talk = T.fresh(h, hard) ? T.once(h, hard) : tools.length > 1 ? 'Mostly ' + list(tools) + '.' : '';
      if (talk) {
        add({ look: h.id, show: 'none', say: T.pick('quiet', ['No paper of its own leaves this corner yet, but there is plenty to do.', 'It is quiet here, and that does not mean it is easy.']) + ' ' + (tools.length > 1 && /^Mostly/.test(talk) ? h.first + ', what is open on your screen all day?' : 'What is the hard part, ' + h.first + '?') });
        add({ who: h.id, say: talk });
      }
    }
    /* the way out: what somebody here would give away first, and one thing to remember */
    sec = 'To take away';
    var q = at.floor === h.floor ? h : last, wish = T.voice(q).first, wants = !!wish && !!T.fresh(q, wish) && (idx % 2 === 0 || !know[1] || !runs.length);
    if (wants) {
      add({ look: q.id, show: 'none', say: T.pick('askfirst', ['One last question, ' + q.first + '. If an AI started here on Monday, what should it bring you first?', q.first + ', if you could have one thing from an AI tomorrow, what would it be?', 'Before we go, ' + q.first + '. What would you want an AI to do for you first?', 'And if you had one wish, ' + q.first + '? What should an AI take over first?', q.first + ', what would you hand over to an AI without thinking twice?']) });
      add({ who: q.id, say: T.once(q, wish) });
    }
    if (know[1]) add({ show: 'none', say: T.fill(know[1]) });
    else if (!wants) add({ show: 'none', say: d.meetings.length ? T.pick('meeting', ['If you want to see them all in one room, come to the ' + lc1(d.meetings[0]) + '.', 'The meeting to sit in on here is the ' + lc1(d.meetings[0]) + '.']) : 'That is ' + D + '.' });
    return { id: 'dept:' + d.id, kind: 'dept', title: clean(d.name), sub: deptSub(T, d), deptId: d.id, steps: steps };
  }

  /* ---------- welcome ---------- */
  function welcome(T) {
    var w = T.world, org = T.org, steps = [], hello = (T.know.hello || []), top = w.floors.length - 1, sum = sentences(plain(org.summary));
    function add(sec, say, x) { x = x || {}; x.section = sec; x.say = say; T.add(steps, x); }
    add('Hello', T.fill(hello[0]) || clean('Hello, I am Buddy. Welcome to ' + T.co + ', ' + art(org.sector) + ' ' + lc1(org.sector) + '.'), { go: { floor: 0, place: 'lobby' }, show: 'none' });
    add('What we do', T.fill(hello[1]) || clean(T.co + ' ' + lc1(sum[0])));
    if (hello[2]) add('What we do', T.fill(hello[2]));

    /* how big it is */
    var by = w.depts.slice().sort(function (a, b) { return b.people.length - a.people.length; }), big = by[0], small = by.filter(function (d) { return d.kind !== 'exec'; }).pop() || by[by.length - 1];
    var miss = org.departments.filter(function (d) { return !w.deptById[d.id]; }).map(function (d) { return d.name; }), ones = w.depts.filter(function (d) { return d.people.length === 1; }).length;
    var N = fmt(T.count), size = [
      N + ' people work here, and that is everybody. ' + (miss.length ? 'There is nobody for ' + list(miss) + ' yet.' : ones > 1 ? uc1(num(ones)) + ' of the departments are just one person.' : 'Most of them do two jobs.'),
      N + ' people work here. The biggest team is ' + dept(big.name) + ' with ' + num(big.people.length) + ', the smallest is ' + dept(small.name) + ' with ' + num(small.people.length) + '.',
      N + ' people work here, and every department has a floor of its own. ' + uc1(dept(big.name)) + ' alone has ' + num(big.people.length) + '.',
      N + ' people work here. ' + uc1(dept(big.name)) + ' alone is ' + num(big.people.length) + ' of them, more than some whole companies.'
    ][T.size];
    add('How big it is', size);

    /* the building from the bottom up, in one or two lines */
    var bits = [], seen = {};
    w.floors.forEach(function (f) {
      var names = f.deptIds.filter(function (id) { return !seen[id]; }).map(function (id) { seen[id] = 1; return id; }); if (!names.length) return;
      var d = w.deptById[names[0]], where = d.floors.length > 1 ? T.floors(d.floors) : T.floor(f.index);
      names = names.map(function (id) { return dept(w.deptById[id].name); });
      bits.push([where, names.length === 2 ? names.join(' next to ') : list(names)]);
    });
    var stops = bits.map(function (b) { return b[0] + (/^floors| and /.test(b[0]) ? ' are ' : ' is ') + b[1]; }), last = bits[bits.length - 1], lines = [];
    if (bits.length > 1) stops[stops.length - 1] = 'and at the very top, on ' + last[0] + ', ' + (/ next to |, | and [A-Z].* and /.test(last[1]) ? 'you find ' : 'is ') + last[1];
    var half = stops.length < 4 ? stops.length : Math.ceil(stops.length / 2);
    for (var hi = half; hi > 1 && ('From the bottom up, ' + stops.slice(0, hi).join(', ') + '.').length > MAX; hi--);
    lines = [stops.slice(0, hi), stops.slice(hi)].filter(function (x) { return x.length; }).map(function (x, i) { return uc1((i ? '' : 'from the bottom up, ') + x.join(', ') + '.'); });
    if (lines.some(function (x) { return x.length > MAX; })) lines = ['From the bottom up you pass one department after the other, ' + dept(w.depts[0].name) + ' on ' + T.floor(0) + ', ' + dept(w.depts[1].name) + ' above it, and so on.', uc1(dept(w.depts[w.depts.length - 1].name)) + ' is at the very top, on ' + T.floor(top) + '.'];
    lines.forEach(function (x) { add('The building', x); });
    var groups = w.stakeholders.filter(function (s) { return !SINGLE.test(s.name); }), single = w.stakeholders.filter(function (s) { return SINGLE.test(s.name); });
    var out = groups.map(function (s) { return plural(lower(s.name)); }).concat(single.map(function (s) { return (/Counsel$/.test(s.name) ? '' : 'the ') + lower(s.name) + (/Procurement$/.test(s.name) ? ' office' : ''); }));
    add('Who is outside', T.pick('outsiders', ['Nobody works alone. Around the building you find the ' + list(out) + '.', 'And outside these walls are the ' + list(out) + '. We meet them near the end.', 'The company also lives with people who are not on its payroll, the ' + list(out) + '.']) || clean('Around the building you find the ' + list(out) + '.'));
    add('How this works', T.pick('how', ['The chapters are in the panel, so jump to any of them, make me faster or slower, and choose whether you follow me and look where I look. Shall we?', 'You decide the route. Pick a chapter in the panel, set my speed, and turn follow and gaze on or off as you like.', 'Every chapter stands on its own, so jump around as you like, set my speed, and switch follow and gaze off if you prefer. Shall we go?']));
    return { id: 'welcome', kind: 'welcome', title: 'Welcome to ' + (T.co.length <= 29 ? T.co : 'the company'), sub: 'Lobby · ' + N + ' people · ' + OS.plural(w.floors.length, 'floor') + ' · ' + OS.plural(w.depts.length, 'department'), steps: steps };
  }

  /* ---------- leaders: up to the top person, then down floor by floor past everybody who runs a department ---------- */
  function leaders(T) {
    var w = T.world, steps = [], top = T.p(w.topId), sec = 'The top', who = T.know.who || {}, at = top.floor;
    var heads = w.depts.filter(function (d) { return d.headId !== w.topId; }).slice().reverse();
    heads.sort(function (a, b) { return T.lead(b).floor - T.lead(a).floor; });
    function add(x) { if (!x.section) x.section = sec; T.add(steps, x); }
    add({ go: { floor: at, place: 'lift' }, show: 'none', say: T.pick('climb', ['We start at the top, on ' + T.floor(at) + ', and walk down from there. On the way you meet ' + num(heads.length + 1) + ' people who keep ' + T.co + ' running.',
      'This is ' + T.floor(at) + ', as high as it goes. From here we take the stairs down and say hello to everybody who runs a part of ' + T.co + '.']) });
    add({ say: 'The clothes tell you who is who. Violet is the C-suite, orange a director, yellow a manager, green a senior, blue is staff, grey an intern, and cream comes from outside.' });
    /* "Down the stairs to floor 1." and "This is Rita Sousa, ..." in one breath */
    function arrive(dn, line, p) {
      var t = line, m = /^(And this|This|Here) is /.exec(line);
      if (m) t = noEnd(dn) + ', and ' + (m[1] === 'Here' ? 'here' : 'this') + line.slice(m[1].length);
      else if (/^Meet /.test(line)) t = noEnd(dn) + ', and now meet' + line.slice(4);
      else if (line.indexOf(p.name + ',') === 0) t = 'On ' + T.floor(p.floor) + (/ is the one /.test(line) ? ' ' : ' we find ') + line;
      else if (count(line) < 2) t = dn + ' ' + line;
      return t.length <= MAX && count(t) <= 2 ? t : line;
    }
    function talk(p, line, lone) {
      var v = T.voice(p), about = pack(v.about, MAX), ask;
      add({ go: { person: p.id }, look: p.id, say: line });
      add({ who: p.id, say: about[0] }); T.told(p, v.about);
      if (about[1]) add({ who: p.id, say: about[1] });
      if (!v.pain) return;
      if (lone) { ask = T.pick('worry', ['And what keeps you awake at night, ' + p.first + '?', 'What worries you most, ' + p.first + '?', p.first + ', what would you fix first?', 'And the part you do not put in the annual report, ' + p.first + '?', 'What goes wrong more often than you like, ' + p.first + '?', 'What eats up your week, ' + p.first + '?', p.first + ', what costs you the most time?', 'What do you wish were easier, ' + p.first + '?']); add({ look: p.id, say: ask }); }
      add({ who: p.id, say: T.once(p, v.pain) });
    }
    talk(top, T.fill(who[top.roleId], top) || T.pick('topintro', ['This is ' + top.name + ', ' + top.title + '. Every line of the org chart ends at this desk.', 'Here is ' + top.name + ', ' + top.title + '. When nobody else can decide, it ends up in this office.']), true);
    var execs = T.p(w.topId).reports.concat().map(T.p).filter(function (p) { return p.isExec; });
    if (execs.length === 1) add({ look: 'bot', say: 'One more person up here wears violet, ' + execs[0].name + ', the ' + execs[0].title + '. The chapter of the top floor tells you more.' });
    else if (execs.length) add({ look: 'bot', say: T.pick('suite', ['The rest of the C-suite sits up here too, the ' + list(execs.map(function (p) { return p.title; })) + '. You meet them in the chapter of the top floor.', uc1(num(execs.length)) + ' more people up here wear violet, the ' + list(execs.map(function (p) { return p.title; })) + '.']) || uc1(num(execs.length)) + ' more people up here wear violet. You meet them in the chapter of the top floor.' });
    heads.forEach(function (d, i) {
      var p = T.lead(d), D = dept(d.name), n = d.people.length, raw0 = d.raw.roles[0].title, t = lower(p.title), job = lc1(noEnd(plain(d.purpose))), line;
      sec = clean(d.name);
      if (p.isHead) line = T.fill(who[p.roleId], p) || T.pick('headline', ['This is ' + p.name + ', ' + p.title + '. The team here ' + job + '.', p.name + ' runs ' + D + '. That is the team that ' + job + '.', 'Meet ' + p.name + ', ' + p.title + ', with ' + num(n) + ' people in ' + D + '.']);
      else if (n === 1) line = T.pick('lsolo', [D + ' is ' + p.name + ', ' + t + ', and nobody else yet.', 'One person for the whole of ' + D + '. This is ' + p.name + ', ' + t + '.', p.name + ' is ' + art(t) + ' ' + t + ', and for now that makes ' + p.first + ' the entire ' + d.name + ' department.', 'For ' + D + ' we have ' + p.name + ', ' + t + '. A bigger company has a ' + raw0 + ' for this.', 'Here is ' + p.name + ', ' + t + '. If it is about ' + D + ', it lands on this desk.', 'And this is ' + p.name + ', ' + t + ', our one and only for ' + D + '.']);
      else line = T.pick('lnohead', ['There is no ' + raw0 + ' yet, so ' + p.name + ', ' + t + ', speaks for ' + D + '.', p.name + ', ' + t + ', is the one people turn to in ' + D + '.', 'In ' + D + ' there are ' + num(n) + ' people and no head yet. ' + p.name + ', ' + t + ', keeps it together.', 'For ' + D + ' you want ' + p.name + ', ' + t + '. The title of ' + raw0 + ' is still free.']);
      if (p.floor !== at) { var dn = T.pick('down', [uc1(T.stairs(at, p.floor)) + '.', 'Down the stairs to ' + T.floor(p.floor) + '.', 'Next stop, ' + T.floor(p.floor) + '.', 'Mind the step, this is ' + T.floor(p.floor) + '.', 'And down again, to ' + T.floor(p.floor) + '.']); at = p.floor; line = arrive(dn, line, p); }
      talk(p, line, i % 3 === 1);
    });
    return { id: 'leaders', kind: 'leaders', title: 'The people who run it', sub: 'From ' + (top.floor === 0 ? 'the ground floor' : 'floor ' + top.floor + ' down to the lobby') + ' · ' + num(heads.length + 1) + ' people', steps: steps };
  }

  /* ---------- outside: guests in the house from the top floor down, then out of the door to the others ---------- */
  function outside(T) {
    var w = T.world, steps = [], know = T.know.sh || {}, inside = [], away = [], known = {};
    w.stakeholders.forEach(function (s) {
      var v = s.visitorIds.slice().sort(function (a, b) { return T.p(b).floor - T.p(a).floor || a - b; })[0];
      if (v != null) inside.push({ s: s, p: T.p(v) }); else away.push({ s: s, p: T.p(s.repIds[0]) });
    });
    inside.sort(function (a, b) { return b.p.floor - a.p.floor; });
    var all = inside.concat(away);
    function docs(s, dir) {
      var seen = {}, out = [];
      s.flows.forEach(function (i) { var f = w.flows[i], d = docName(f); if ((dir === 'in' ? f.fromRef : f.toRef) === s.id && !seen[d]) { seen[d] = 1; out.push(d); } });
      return out;
    }
    var first = all[0];
    T.add(steps, { go: { person: first.p.id }, show: 'none', section: 'Not on the payroll', say: T.pick('outintro', [
      uc1(num(all.length)) + ' kinds of people are not employed by ' + T.co + ', and nothing here works without them. ' + (inside.length ? uc1(num(inside.length)) + (inside.length === 1 ? ' is' : ' are') + ' in the house today.' : ''),
      'Now the people in cream. None of them works for ' + T.co + ', and still half of the paper in this building comes from them or goes to them.'
    ]) });
    all.forEach(function (x, i) {
      var s = x.s, p = x.p, k = know[s.id] || [], sec = clean(s.name), t = lower(s.name), ins = docs(s, 'in'), outs = docs(s, 'out'), th = 'the ' + t, step = { section: sec, go: { person: p.id }, look: p.id };
      /* without a line of its own: the description from the data as one sentence, "Insures the insurer: takes a share" -> "The reinsurer insures the insurer, takes a share" */
      var desc = sent(str(s.about).replace(/:\s+/g, ', ')), line = T.fill(k[0], p) || clean(/^(?!This)[A-Z][a-z]+s\b/.test(desc) ? uc1(th) + ' ' + lc1(desc) : desc);
      var say = T.pick(x.p.atSite ? 'outaway' : 'outin', p.atSite ? ['This is ' + p.name + '. ', 'Here is ' + p.name + '. ', 'Say hello to ' + p.name + '. '] : ['This is ' + p.name + ', ' + oneFrom(s) + '. ', 'Meet ' + p.name + ', ' + oneFrom(s) + '. ', 'Here is ' + p.name + ', ' + oneFrom(s) + '. ']);
      if (x === away[0]) say = (inside.length ? 'Now we leave the building. ' : '') + say;
      if (s.flows.length) step.show = { shId: s.id }; else step.show = 'none';
      step.say = clean(say + ' ' + line); T.add(steps, step);
      var doing = !p.atSite && p.tasks.filter(function (z) { return !/\{(n|co|amt|bigamt|time|name)\}/.test(z); });
      var own = T.fill(k[1], p) || (doing && doing.length ? T.pick('doing', ['I am ' + lc1(noEnd(OS.fillTask(doing[p.seed % doing.length], OS.rng(p.seed)))) + '.']) : '');
      if (own) T.add(steps, { section: sec, who: p.id, say: own });
      var a = ins.slice(0, 3), b = outs.slice(0, 3), A = list(a.map(function (z) { return 'the ' + z; })), B = list(b.map(function (z) { return 'the ' + z; }));
      var mA = a.length > 1 || many(a[0]), mB = b.length > 1 || many(b[0]);
      var trade = a.length && b.length ? T.pick('trade', ['What comes in from here is ' + A + '. What goes back is ' + B + '.', uc1(th) + ' sends us ' + A + ', and gets ' + B + ' in return.', 'Watch the documents. ' + uc1(A) + (mA ? ' come' : ' comes') + ' this way, and ' + B + (mB ? ' go' : ' goes') + ' back.', 'We wait for ' + A + '. They wait for ' + B + '.'])
        || T.pick('trade1', ['What comes in from here is the ' + a[0] + '. What goes back is the ' + b[0] + '.', uc1(th) + ' sends us the ' + a[0] + ', and gets the ' + b[0] + ' in return.'])
        : a.length ? T.pick('tradein', ['From here we get ' + A + '.', uc1(th) + ' sends us ' + A + '.']) : b.length ? T.pick('tradeout', ['From us they get ' + B + '.', 'What we send here is ' + B + '.', 'The traffic goes one way, ' + B + ', from us to them.'])
        : T.pick('tradenone', ['With ' + T.count + ' people there are no papers between us yet. That starts when the company grows.', 'At this size the two sides have nothing to send each other yet.']);
      T.add(steps, { section: sec, say: trade });
    });
    return { id: 'outside', kind: 'outside', title: 'Outside the walls', sub: OS.plural(all.length, 'outside party', 'outside parties') + (inside.length ? ' · ' + inside.length + ' in the house today' : ''), steps: steps };
  }

  /* ---------- wrap: where the time goes ---------- */
  function wrap(T) {
    var w = T.world, steps = [], runs = [];
    w.depts.forEach(function (d) { T.runs(d).forEach(function (wf) { runs.push({ wf: wf, d: d, t: T.weekTotal(wf, d) }); }); });
    runs.sort(function (a, b) { return b.t.hours - a.t.hours || b.wf.saving.pct - a.wf.saving.pct; });
    function add(sec, say, x) { x = x || {}; x.section = sec; x.say = say; T.add(steps, x); }
    add('All of it at once', T.pick('all', ['Back in the lobby. Look up, this is every document of ' + T.co + ' at the same time, from ' + num(runs.length) + ' workflows.', 'Here we are again, where we started. And this is what ' + T.co + ' looks like with all ' + num(runs.length) + ' workflows running at once.']), { go: { floor: 0, place: 'lobby' }, show: { all: true } });
    var a = runs[0], b = runs[1], c = runs[2];
    function hrs(x) { var h = Math.round(x.t.hours); return h >= 20 ? 'about ' + fmt(h >= 100 ? Math.round(h / 10) * 10 : Math.round(h / 5) * 5) + ' hours a week' : 'about ' + timeWords({ value: Math.max(1, h), unit: 'h' }) + ' a week'; }
    add('Where the time goes', T.pick('most', ['Most of the time is hidden in ' + wfName(a.wf) + ', in ' + dept(a.d.name) + '. AI could give back ' + hrs(a) + ' there.', 'If you change one thing only, change ' + wfName(a.wf) + ' in ' + dept(a.d.name) + '. By our estimate it gives back ' + hrs(a) + '.']));
    if (a.t.n > 1) add('Where the time goes', 'Why so much? Because ' + a.t.who + ' do it, and each of them would win about ' + timeWords({ value: a.t.each, unit: 'h' }) + ' a week.');
    if (b && c) add('Where the time goes', T.pick('nexttwo', ['After that come ' + wfName(b.wf) + ' with ' + hrs(b) + ', and ' + wfName(c.wf) + ' with ' + hrs(c) + '.', 'Second is ' + wfName(b.wf) + ', ' + hrs(b) + '. Third is ' + wfName(c.wf) + ', ' + hrs(c) + '.']));
    /* the worst bottleneck: the job that loses the biggest part of its week */
    var worst = null;
    w.depts.forEach(function (d) { d.people.forEach(function (id) { var p = T.p(id); if (p.ai && p.ai.hours && (!worst || p.ai.hours > worst.ai.hours)) worst = p; }); });
    if (worst) {
      var wt = lower(worst.title), first = noEnd(plain(worst.ai.first || ''));
      var an = (T.holders(worst.roleId).length > 1 ? art(wt) : 'the') + ' ' + wt;
      add('The worst bottleneck', T.pick('worst', ['The worst bottleneck is the desk of ' + an + '. About ' + num(worst.ai.hours) + ' of 40 hours a week could go to an AI.', 'Nobody loses more of the week than ' + an + '. About ' + num(worst.ai.hours) + ' of 40 hours are work an AI could take over.']));
      if (first) add('The worst bottleneck', T.pick('worstfirst', ['What should go first? ' + sent(first), 'And the first thing to hand over? ' + sent(first)]));
    }
    add('What next', T.pick('honest', ['All of these numbers are estimates. The workflow panel says what each of them rests on.', 'Please take the numbers as estimates. For each workflow you can read what they are based on.']));
    add('What next', T.pick('next', ['Now you. Click anybody and shadow them for a day, open the org chart to see who reports to whom, or look at the rankings to see where AI would help most.', 'What next? Shadow somebody you liked, open the org chart, or check the rankings to compare every job in the building.']));
    add('Goodbye', T.fill(T.know.bye) || clean('That was ' + T.co + '. Come back any time, I am always in the lobby.'), { show: 'none' });
    return { id: 'wrap', kind: 'wrap', title: 'Where the time goes', sub: 'Biggest savings · worst bottleneck · what next', steps: steps };
  }

  BS.build = function (world) {
    var T = Tour(world), chapters = [welcome(T), leaders(T)];
    world.depts.forEach(function (d, i) { chapters.push(department(T, d, i)); });
    chapters.push(outside(T), wrap(T));
    return { company: world.org.company, chapters: chapters };
  };

  /* ====================================================================================================
     Part 4. What Buddy knows about each company. Written by hand, one block per industry:
     hello  two lines for the welcome          who   how Buddy presents an executive or a head, by role id
     dept   on arrival, and one to take away   wf    what sets a workflow off, as a small scene
     sh     an outside party, and what one of them says        bye  the last line
     {co} {name} {first} {title} {count} are filled in. Times, savings and head counts come from the data, never from here.
     ==================================================================================================== */

  KNOW.insurance = {
    hello: [
      'Hello, I am Buddy, the robot in this building. Welcome to {co}, where people pay a little every year so that one fire or one flood does not ruin them.',
      'Many pay a premium and few have a loss, and what is left after claims and costs keeps the lights on. It is a mutual, so it belongs to its policyholders.'
    ],
    who: {
      ceo: 'This is {name}, {title}. When a storm crosses the coast at night, {first} wants to know the number by breakfast.',
      coo: '{name} is our {title}. When the phones go wild after a storm, {first} moves people around until they stop.',
      cuo: 'Meet {name}, {title}. Nobody here says no to a bad risk as politely as {first}.',
      cfo: 'This is {name}, {title}. The money for claims that nobody has reported yet is already set aside, and {first} sleeps better because of it.',
      cio: '{name}, {title}. Three systems carry the whole company, policy, claims and billing, and all three have {first}\'s phone number.',
      cro: '{name} is the {title}. The job is to spoil the party, kindly, and before the regulator does.',
      cs_head: 'This is {name}, {title}. Whatever went wrong in somebody\'s house today, {first}\'s team hears about it first.',
      claims_head: '{name}, {title}. People meet their insurer twice, when they buy and when something breaks, and this is where the second meeting happens.',
      uw_head: 'This is {name}, {title}. Before {co} promises to pay for a factory fire, somebody in this team has to like the factory.',
      dist_head: 'Meet {name}, {title}. Most customers never call us, they call a broker, and {first} knows the brokers.',
      act_head: '{name}, {title}. Ask what it should cost to insure a house by the river, and this is who does the math.',
      fin_controller: 'This is {name}, {title}. In the first two weeks of the month, please knock softly.',
      it_head: '{name}, {title}. Everybody in the house wants something changed in the system, and everybody wants it first.',
      rlc_head: 'Here is {name}, {title}. When the regulator writes a letter, this is the desk it lands on.',
      exec_cos: 'This is {name}, {title}. Executives decide quickly and forget quickly, so {first} writes it down before the second part happens.'
    },
    dept: {
      customer_service: ['This is Customer Service, the voice of {co}. A bill nobody understands, a new car, a complaint, it all starts with a headset.', 'People say insurance is about money. Sit here for an hour and you find out that it is mostly about explaining.'],
      claims: ['Welcome to Claims. Every kitchen fire, every burst pipe and every dented door ends up on one of these desks.', 'A claim is a promise coming due. How fast we keep it is what people remember, long after they forget the price.'],
      underwriting: ['This is Underwriting. Brokers bring factories, fleets and warehouses, and here somebody decides if we want them, and at what price.', 'A good underwriter is not the one who says no. It is the one who knows what a yes has to cost.'],
      distribution: ['Sales and Broker Distribution. Brokers bring in most of the business, and this team makes sure they think of us first.', 'A broker often asks several insurers the same question. The first good answer has the best chance, so speed is worth money here.'],
      actuarial: ['It is quiet in Actuarial and Pricing. They read thousands of old claims to work out what the next one will cost.', 'An insurer sells its product before it knows what it costs. This team turns that from a bet into a calculation.'],
      finance: ['This is Finance. Premiums come in, claim payments go out, and every euro needs a policy number next to it.', 'The regulator does not ask if we had a good year. It asks if we could still pay after a terrible one.'],
      it: ['This is IT and Data. The policy system, the claims system and the billing system live here, and when one stops, everybody comes running.', 'If somebody tells you a new price is approved but not live yet, there is usually a test that still has to be run by hand.'],
      risk_legal: ['Risk, Legal and Compliance. Here they read what nobody else wants to read, rules, contracts and letters from the regulator.', 'When this team does its job well, nothing happens. Try putting that on a dashboard.'],
      exec_office: ['This is the Executive Office. It looks calm, but every quarter the whole company sends its numbers up here.', 'The board sees {co} through one document a quarter. Now you know how many hands it takes to write it.']
    },
    wf: {
      service_inquiry: 'Somebody is on the phone with a bill in one hand and one question, why is it more than last year?',
      policy_change: 'A customer bought a car on Saturday and wants it insured before the drive to work on Monday.',
      complaint: 'A customer is unhappy with a decision, a price or the way somebody spoke, and wants it put right.',
      fnol: 'The car is in a ditch, the driver is fine but shaky, and now the phone rings here.',
      settlement: 'The photos, the statement and the quotes are in, and now an adjuster has to put a number on the damage.',
      fraud_investigation: 'Two claims, the same dent, the same photo, and an adjuster with a funny feeling about it.',
      submission: 'A broker sends an email with a dozen attachments, and somewhere inside is a warehouse that needs insurance.',
      policy_issue: 'The broker said yes, so now the promise has to become a document, and every word in it counts.',
      renewal: 'Sixty days before a policy runs out, somebody has to look back at the year and name a new price.',
      broker_onboarding: 'A new brokerage wants to place business with us, and before the first quote there is a pile of paper.',
      broker_review: 'A broker is coming in for the quarterly talk, and nobody wants to sit there without the numbers.',
      direct_sale: 'Somebody wants car insurance tonight, fills in a form on the website and waits for a call.',
      rate_review: 'A product has cost more than planned for a whole quarter, so its price has to move.',
      reserving: 'The quarter closes, and Finance asks the hardest question in the house, what do we still owe for things that already happened?',
      reinsurance_renewal: 'Even we buy insurance, it runs out at the end of December, and the new treaty needs one good number for the worst storm.',
      claim_payment: 'The claim is approved, and somewhere a customer keeps checking the bank account and waits for the money.',
      premium_recon: 'A broker sends one big transfer for a whole month, with a statement that says which policies it pays for.',
      close: 'The month is over, and the ledger, the claims system and the bank all have to tell the same story.',
      it_change: 'The pricing committee says yes to new rates on a Tuesday, and that does not mean a customer can buy them on Wednesday.',
      it_service_desk: 'An adjuster is locked out of the system, and the day stops until somebody opens the door again.',
      it_data_request: 'The regulator wants a figure that is in no report, so somebody has to go and find it.',
      reg_change: 'A new rule is published, long and full of footnotes, and somebody has to read it to know if it is about us.',
      contract_review: 'A department has found the perfect vendor and would like to sign today, and Legal would like to read it first.',
      coverage_opinion: 'The customer says the policy covers it, the adjuster says it does not, and now there is a lawyer at the table.',
      board_pack: 'In three weeks the board meets, and every department still has to explain its quarter.',
      board_minutes: 'The meeting is over, the chairs are still warm, and now somebody has to write down what was decided.',
      hiring: 'A manager finally gets the yes for a new adjuster, and the question is how long the chair stays empty.'
    },
    sh: {
      sh_policyholder: ['Policyholders pay a little every year and hope never to need us, and when something does happen, all of this is for them.', 'I want to know if I am covered, how much I get, and when. My kitchen is still wet.'],
      sh_broker: ['Brokers stand between us and the companies we insure, and they can take the business they bring somewhere else.', 'My client needs an answer this week. If your quote takes ten days, the client will be somebody else\'s client.'],
      sh_repair: ['The repair shop fixes the dented cars and the wet floors, and sends the bill straight to us, not to the customer.', 'I could start on that car today. What I am waiting for is the approval, and after that, the money.'],
      sh_vendor: ['Our core systems and AI tools run in this vendor\'s cloud, so the friendship is close and the contracts are long.', 'My demo takes twenty minutes. The security questions that come after it take me two weeks.'],
      sh_reinsurer: ['Even an insurer has an insurer, and this one takes a share of the big losses and a share of the premium for it.', 'Show me clean data on your buildings and you get a fair price. Show me gaps and I assume the worst.'],
      sh_regulator: ['The regulator wants to know two things, that we could pay after a terrible year, and that we treat people fairly.', 'I read the solvency figures every quarter. When two numbers do not agree, I write a letter.'],
      sh_bank: ['Every premium comes in through the bank, and every claim payment goes out through it.', 'I get the payment file from Finance. If a name is wrong in the file, it is wrong in the transfer.']
    },
    bye: 'That was {co}. I hope you never need the claims team, but if you do, now you know who picks up the phone.'
  };

  KNOW.hospital = {
    hello: [
      'Hello, I am Buddy, and this is {co}. Just one rule, when a bed comes round the corner, we step aside.',
      'People come here sick, and most of them go home better. Every visit leaves notes, orders and codes behind, because the bill goes to an insurer, and the insurer reads everything.'
    ],
    who: {
      ceo: 'This is {name}, {title}. A hospital never closes, so this job does not either.',
      cmo: '{name}, {title}. When two departments disagree about what is best for a patient, {first} is the one they both call.',
      cno: 'Meet {name}, {title}. Most of the hands that touch a patient here belong to nurses, and {first} stands up for all of them.',
      cfo: '{name}, {title}. Care comes first and money second, but somebody has to make the second part work.',
      coo: 'This is {name}, {title}. A free bed, a clean operating room and a scanner that works, that is what {first} calls a good day.',
      cio: '{name}, {title}. Everybody here opens the patient record all day long, and {first} is the one who gets the call when it is slow.',
      ed_chief: 'This is {name}, {title}. The door of this department is open all night, and nobody who comes through it has an appointment.',
      ward_chief: '{name}, {title}. Getting patients better is one half of the job, and sending them home at the right moment is the other.',
      surg_chief: 'Here is {name}, {title}. {first} needs two calendars, one for the plan and one for the surprises.',
      dx_head: 'Meet {name}, {title}. Most diagnoses in this hospital wait for something from this team, a picture or a number.',
      rx_head: '{name}, {title}. Before a pill reaches a bed, somebody in this team has asked twice if it is the right one.',
      rev_head: 'This is {name}, {title}. Nobody becomes a nurse to think about bills, so {first}\'s team does the thinking.',
      it_head: '{name}, {title}. If the record goes down, the hospital goes back to paper, and {first} would like that never to happen.',
      nsg_head: 'This is {name}, {title}. Every ward needs enough nurses on every shift, also on a Sunday night, and {first} has to solve that puzzle.',
      exec_quality: '{name}, {title}. A hospital can learn from its bad days, if somebody makes it sit down and look at them.'
    },
    dept: {
      ed: ['This is the Emergency Department. Some walk in, some come by ambulance, and the first question is always who cannot wait.', 'If you ever have to sit in this waiting room for a long time, take it as good news. Somebody else was in more danger than you.'],
      ward: ['The Inpatient Ward. Patients sleep here, eat here and get better here, and somebody is awake all night for them.', 'On a ward the day does not end, it is handed over. What nobody wrote down goes home with the last shift.'],
      surgery: ['Surgery and Operating Theaters. What you know from television is the last hour, and the days before it are calls, letters and checklists.', 'An operation is rarely canceled by something big. It is a letter, a blood test or a signature that is missing.'],
      diagnostics: ['Imaging and Laboratory. The doctors ask the questions, and this is where the pictures and the numbers come from.', 'Most results are normal, and that is the hard part. The one that matters looks almost like all the others.'],
      pharmacy: ['Welcome to the Pharmacy. They read every order twice here, because a drug that helps one patient can harm the next.', 'Ask patients what they take at home and you get a story. The pharmacy has to turn the story into a list.'],
      access_billing: ['Patient Access and Billing. For many patients this is the first voice of the hospital, and months later the last letter.', 'A typo in the first phone call comes back weeks later as an unpaid bill. That is why the beginning and the end share a department.'],
      records_it: ['Health Records and IT. Everything anybody writes about a patient is kept here, there in a second, and only for the right people.', 'The record is the memory of the hospital. This team makes sure that it is complete, and that it can keep a secret.'],
      nursing_ops: ['Nursing Administration and HR. The screens on the wall show every bed in the house, and the grid shows who is on duty.', 'When a patient waits for a bed, the bed is often already empty. It is the news that travels slowly.'],
      exec_office: ['This is the Executive Office. There are no patients up here, only their numbers, and people who worry about both.', 'The trustees read one report a month. Behind every figure in it there is a bed, and somebody in it.']
    },
    wf: {
      triage: 'A child with a fever, a man with chest pain and a cut finger come through the same door, and somebody has to say who goes first.',
      ed_charting: 'A physician takes the next patient from the board, and from the first question on there is something to write down.',
      nurse_charting: 'Blood pressure, pain, one more pillow, it takes a nurse a minute to do and longer to write down for the next shift.',
      discharge: 'The best sentence of the day is, you can go home, and then somebody has to put in writing what happens after that.',
      stay_review: 'A patient lies in a bed, and far away an insurer asks if that bed was really necessary.',
      or_schedule: 'A surgeon decides to operate, and now the patient needs a date, a room, a team and a few hours nobody else has taken.',
      preop: 'The operation is booked, and before anybody goes to sleep for it, a lot of small papers have to end up in one place.',
      rad_report: 'The scan is done, the pictures are in the list, and somewhere a doctor is waiting to hear what they show.',
      lab_results: 'The machine has just finished a run of samples, most of them are fine, and one of them may not be.',
      med_rec: 'A new patient hears a simple question, what do you take at home, and the answer is often, a small white one.',
      med_prior_auth: 'The doctor has chosen the drug, the patient needs it, and the insurer says, not before we have agreed.',
      drug_shortage: 'The wholesaler calls, and a drug this hospital gives every day will not arrive this week.',
      scheduling: 'The phone rings, or a referral comes out of the fax, because yes, there is still a fax, and somebody needs an appointment.',
      coding: 'The patient has gone home, and now the whole stay has to be turned into codes, because that is what a bill is made of.',
      denials: 'There is a letter from an insurer with a short code in it, and what it means is, we are not paying for this.',
      cdi_review: 'After a day in the bed, a specialist opens the chart and asks if it really says how sick this patient is.',
      record_release: 'A lawyer, another hospital or a former patient would like a copy of a record, and it sounds like a quick favor.',
      service_desk: 'It is shift change, a nurse cannot log in, and the patients are not going to wait for a password.',
      bed_flow: 'The emergency physician has decided that this patient stays, and now the search for a bed begins.',
      nurse_roster: 'The new six-week schedule opens, and the first sick call arrives before it is finished.',
      nurse_hiring: 'A ward is one nurse short, the position is approved, and the good ones will not be looking for long.',
      quality_reporting: 'A month of patients has gone home, and now somebody has to prove how well they were looked after.',
      board_report: 'In two weeks the trustees meet, and they want to see the whole hospital on a few pages.'
    },
    sh: {
      sh_patient: ['Patients are the reason for all of this, they come in sick or hurt, and later a part of the bill finds them too.', 'I have told my story three times now. I do not mind, as long as somebody writes it down.'],
      sh_inpatient: ['An inpatient stays for at least one night, and should leave with a plan for home, not only with a signature.', 'The nights are long in here. Every morning I ask the same thing, can I go home today?'],
      sh_family: ['Relatives wait, answer questions when the patient cannot, and take over the care at home.', 'Nobody can tell me how long it will take. So I watch that door and look at every face that comes out of it.'],
      sh_ems: ['The ambulance crew brings patients in, and hands over in two minutes everything that happened on the way.', 'I say what we found, what we gave and when. Then I clean the stretcher, because the next call is waiting.'],
      sh_insurer: ['The health insurer pays most of every bill, but it likes to be asked first, and it reads every claim.', 'Send me a complete file and I pay. Send me half a file and I have questions, and we both lose a week.'],
      sh_referrer: ['Many patients have a doctor outside who sends them here, and who looks after them again when they leave.', 'I send you my patient, and what I get back is a letter. When the letter is late, I am guessing.'],
      sh_regulator: ['The state gives this hospital its license, and wants to see in return how safe the care is.', 'A hospital that reports its mistakes does not worry me. A hospital that has none does.']
    },
    bye: 'That was {co}. If you ever come here as a patient, you know how many people stand behind the one at your bed.'
  };

  KNOW.logistics = {
    hello: [
      'Hello, I am Buddy, and please mind the forklifts. Welcome to {co}, where other people\'s goods come in, wait a while and go out again, on the right truck if all goes well.',
      'Almost nothing you see here is ours. We earn by storing and handling goods for others, and from the small difference between what a customer pays for a truck and what the truck costs us.'
    ],
    who: {
      ceo: 'This is {name}, {title}. When a big customer leaves, a whole hall stands empty, so {first} looks after the big ones personally.',
      coo: '{name}, {title}. A truck that is late at six in the morning is on {first}\'s mind at five past six.',
      cco: 'Meet {name}, {title}. Winning a contract is easy if the price is low enough, but {first} has to win it and still earn something.',
      cfo: 'This is {name}, {title}. The profit on a single pallet is small, and {first} can tell you how small.',
      cio: '{name}, {title}. A label nobody can scan stops one truck, and a system nobody can reach stops all of them.',
      dock_head: 'This is {name}, {title}. A door without a truck costs money, and a truck without a door costs more.',
      wh_head: '{name}, {title}. When something is not where the system says it is, this is who wants to know why.',
      ctl_head: 'Here is {name}, {title}. Not one of the trucks out there belongs to us, and still {first} has to know where each of them is.',
      fwd_head: '{name}, {title}. While we talk, some of our containers are out at sea, and their papers had better arrive before they do.',
      cus_head: 'Meet {name}, {title}. Nothing crosses a border because it is urgent, it crosses because the paper is right.',
      cs_head: 'This is {name}, {title}. Where is my shipment is a question that {first}\'s team hears more often than good morning.',
      sol_head: '{name}, {title}. When a new customer asks if we can do something, {first}\'s team finds out how, and what it costs.',
      fin_head: '{name}, {title}. Every pallet somebody moves should end up on an invoice, and {first} goes looking for the ones that do not.',
      exec_cos: 'This is {name}, {title}. Somebody has to remember what was decided last week, and ask about it this week.'
    },
    dept: {
      dock: ['Cross-Dock and Yard. Everything begins and ends at these doors, trucks back in, pallets come off, and other pallets go on.', 'A driver who had to wait remembers it for a long time. On a good dock nobody stands still.'],
      warehouse: ['This is Warehouse Operations. Racks up to the ceiling, and behind every label is something that belongs to a customer.', 'People think a warehouse is about space, but it is about steps. Whoever saves steps gets the truck out on time.'],
      control: ['The Transport Control Tower. On that wall are trucks we do not own, with goods we do not own, on a promise that is ours.', 'The best call from this room is the one we make before the customer notices. The second best is an honest one.'],
      forwarding: ['Freight Forwarding. A container needs one ship and a stack of documents, and this team worries more about the documents.', 'A ship does not wait for a missing paper. The container does, and every day it waits at the port costs money.'],
      customs: ['Customs and Trade Compliance. Shelves full of rules, and people who can tell you the tariff code of a rubber boot.', 'One wrong digit in a code can mean the wrong duty for years. That is why nobody in this room likes to hurry.'],
      service: ['Customer Service and Accounts. The calls here come in two kinds, where is it, and why is it broken.', 'Customers forgive a late truck more easily than a late answer.'],
      solutions: ['Solutions and Improvement. Whiteboards, test data, and engineers who draw a warehouse before anybody moves a shelf.', 'A new customer does not begin with the first pallet. It begins with two computer systems that have to learn each other\'s language.'],
      finance: ['Finance and Billing. Out there things get moved, and in here every move has to become a line on an invoice.', 'Nobody steals the money that goes missing here. It is simply never written down.'],
      exec_office: ['This is the Executive Office. From up here the hub looks like a drawing, and down there it is people, weather and traffic.', 'Once a month the bank and the board read about all of this in one pack. Now you know where the numbers come from.']
    },
    wf: {
      dock_appointment: 'A carrier wants to deliver on Thursday at nine, and so does everybody else.',
      gate_yard: 'A truck pulls up at the gate, and the driver, on the road since four, only wants to know which door.',
      receiving: 'The truck is on the door, the seal is cut, and now somebody has to count what really came out of it.',
      picking: 'The orders for the afternoon truck drop into the system, and the goods are spread over the whole hall.',
      pack_dispatch: 'A full cart arrives at the packing bench and needs a box, a label, papers and a place on the right truck.',
      cycle_count: 'The system says there are plenty, and a picker stands in front of an empty shelf.',
      load_tender: 'It is early afternoon, we know tomorrow\'s orders, and we do not know tomorrow\'s trucks.',
      track_trace: 'On the map one truck has stopped moving, and it could be a coffee, or it could be a problem.',
      carrier_onboarding: 'A carrier we have never met offers a truck for tonight, at a good price, but is it really who it says it is?',
      ocean_booking: 'A customer has goods ready in three weeks and needs a place on a ship.',
      arrival_release: 'The ship is a few days out, and from the moment the container is on land, a clock is ticking.',
      spot_quote: 'Somebody writes, what does it cost from my door to that door, and several others got the same email.',
      hs_classification: 'A customer adds new products, and customs wants to know exactly what each one is, a toy or sporting goods.',
      customs_declaration: 'The papers of a container are here before the container is, and every line on them has to be declared.',
      party_screening: 'There is a new customer with a new name, and before anything moves, somebody checks that this name is on no list.',
      order_entry: 'One order arrives as a spreadsheet, the next one as a few friendly lines in an email, and the warehouse can read neither.',
      status_inquiry: 'Where is my shipment is a fair question, and the answer lives in three different systems.',
      cargo_claim: 'A delivery arrives with a crushed corner, and the customer signs for it, takes a photo and wants the money back.',
      tender_response: 'A company is looking for somebody to run its warehouse, and sends a thick document with a deadline.',
      edi_onboarding: 'The contract is signed, everybody shakes hands, and then the two computer systems meet for the first time.',
      slotting: 'The season turns, and what nobody wanted in spring is now picked all day long, from the farthest corner of the hall.',
      freight_audit: 'A carrier sends the bill for a load, but was it really that far, that heavy, and only once?',
      customer_billing: 'The period closes, and every pallet, every label and every extra hour has to find its way onto an invoice.',
      monthly_pack: 'The month is over, and the board and the bank want to see how it went.',
      peak_hiring: 'Peak season is coming, and the plan says we need many more hands than we have.',
      account_review: 'A big customer comes in for the quarterly talk, and should not know more about our mistakes than we do.'
    },
    sh: {
      sh_shipper: ['The goods in our racks belong to shippers, manufacturers and retailers who send the orders and pay for every move.', 'I never look at your racks, I look at my own shelves in the store. If they are full, you are doing well.'],
      sh_consignee: ['The consignee is whoever opens the door when the truck arrives, a store, a factory or somebody at home.', 'I sign for what I can see. If a carton is wet I write it down, because tomorrow nobody will believe me.'],
      sh_driver: ['Truck drivers work for other companies, but without them not one pallet would leave this building.', 'Give me a door number and a coffee and I am happy. Give me two hours in the yard and I am not.'],
      sh_carrier: ['Road carriers own the trucks, we offer them a load, they say yes or no, and after the delivery they send the bill.', 'I would take more of your loads if I heard about them earlier in the day.'],
      sh_ocean: ['The shipping line sells space on its ships and issues the most important paper of all, the bill of lading.', 'My ship sails on Sunday. If your instructions arrive on Monday, they are for the next ship.'],
      sh_customs: ['Customs decides what may come in, what has to be opened, and what stays where it is.', 'Most of the time I only read. When the description says parts and nothing else, I start opening boxes.'],
      sh_insurer: ['When something breaks, gets wet or disappears on the way, the cargo insurer pays the part above the deductible.', 'With photos, a signed delivery note and a date I can decide. Without them I have to ask again.']
    },
    bye: 'That was {co}. Next time a parcel is at your door on the right day, think of all the doors it went through before.'
  };

  KNOW.bank = {
    hello: [
      'Good day, I am Buddy. Welcome to {co}, where some people leave their money, and others come because they do not have enough of it yet.',
      'That is the whole business. We pay a little interest to those who save, take a little more from those who borrow, and live on the difference and a few fees.'
    ],
    who: {
      ceo: 'This is {name}, {title}. A bank lives on trust, and trust is the one thing {first} cannot borrow from anybody.',
      cbo: '{name}, {title}. Savers want more interest, borrowers want to pay less, and {first} sits in the middle.',
      cfo: 'Meet {name}, {title}. If a bad year comes, the capital has to be there already, so {first} counts it before anybody needs it.',
      cro: '{name} is our {title}. While others look at what a loan can earn, {first} asks how the money comes back.',
      coo: '{name}, {title}. Nobody ever calls to say that a payment arrived on time, and {first} is quite happy with that.',
      cio: 'This is {name}, {title}. A bank used to be a vault, now it is mostly software, and {first} looks after the keys.',
      branch_head: '{name}, {title}. You can do nearly everything on the phone now, and still people come in when it really matters.',
      contact_head: 'Meet {name}, {title}. People call about a lost card or a strange payment, they are worried, and {first}\'s team answers.',
      lending_head: 'This is {name}, {title}. Giving money away is easy, the skill is to find the people who bring it back.',
      ops_head: '{name}, {title}. A digit in the wrong place is not a typo here, it is somebody\'s rent.',
      treasury_head: 'Here is {name}, {title}. In the evening the bank needs enough cash for the next morning, and {first} is the one who makes sure.',
      risk_head: '{name}, {title}. If money has a bad past, somebody here should notice, and better today than after the newspapers do.',
      finance_head: 'This is {name}, {title}. At the end of the month every account in the house has to agree with the books, to the cent.',
      tech_head: '{name}, {title}. Some of the code in this bank is older than the people who look after it, and {first} knows which parts.',
      exec_cos: 'Meet {name}, {title}. The people on this floor have too many meetings, and {first} sees to it that they are the right ones.'
    },
    dept: {
      branch: ['The Retail Branch. A counter, a queue, and a few chairs for the conversations that take longer.', 'People change their password at home. They come here for what scares them a little, a first account, a house, a loss.'],
      contact: ['Welcome to the Customer Contact Center. Most calls are about a card, a payment or a login, and every caller thinks the problem is rare.', 'Easy questions and hard ones wait in the same line. Take the easy ones out, and the hard ones finally get the time they need.'],
      lending: ['This is Lending and Credit. Somebody wants a house or a new machine, and here people work out if we will see our money again.', 'Loans go wrong slowly. The first signs are usually in a document that nobody had time to read.'],
      ops: ['Payments and Operations, our engine room. Money leaves and arrives all day, and you only hear about it when something goes wrong.', 'Nearly all payments go through on their own. The few that do not take up most of the day here.'],
      treasury: ['Treasury and Markets. There are more screens than people, and they watch interest rates the way farmers watch the sky.', 'A bank borrows for tomorrow and lends for thirty years. This team keeps that gap from swallowing us.'],
      risk: ['Risk and Compliance. They know who our customers are, and they notice when an account starts to behave like somebody else.', 'Most alarms in this room are false. The job is to look at each one as if it were real.'],
      finance: ['This is Finance. Every movement of money leaves a line here, and once a month all the lines have to add up.', 'For the regulator a good story is not enough and a number alone is not enough. This team has to have both.'],
      tech: ['Technology. The cards, the payments and the app run on what these people build, day and night.', 'In a bank, changing ten lines of code is quick. Showing that you were allowed to change them is what takes the time.'],
      exec_office: ['The Executive Office. Somebody has to say how much risk is too much, and in the end it is said up here.', 'When the regulator asks one question, half the building helps to answer it. And then somebody checks what we said last time.']
    },
    wf: {
      account_opening: 'Somebody starts a new job and needs an account for the first salary.',
      business_onboarding: 'Two people have founded a company and need an account for their first invoice, and we need to know who owns what.',
      service_contacts: 'A card does not work at the supermarket, there is a queue behind it, and the phone rings here.',
      complaints: 'A customer has paid a fee and does not see why, and this time it is not a question, it is a complaint.',
      credit_memo: 'A bakery wants a loan for a second shop, and somebody has to write down why that is a good idea, or why not.',
      mortgage: 'A couple has found the house, the seller gives them a few weeks, and the papers start to move.',
      annual_review: 'A loan has been running quietly for a year, and it is time to ask if the company behind it is still healthy.',
      payment_investigation: 'The money left on Monday, it is Thursday now, and somebody asks us where it is.',
      card_disputes: 'A customer looks at a line on the card statement and says, that was not me.',
      loan_disbursement: 'The contract is signed, the builder is waiting, and the customer asks for the first part of the money.',
      trade_confirmation: 'A dealer has just bought dollars with two clicks, and now both sides have to agree on what they agreed.',
      alco_pack: 'In ten days the committee that watches interest rates and cash sits down, and it wants to see everything on a few pages.',
      aml_alert: 'An account that only ever saw a salary suddenly moves a lot of money, and an alarm goes off.',
      sar_filing: 'An investigator has looked at a case from every side, finds no good explanation, and now it has to be reported.',
      kyc_review: 'We have known this customer for years, and the rules say, look again anyway.',
      reg_reporting: 'The quarter ends, and the regulator wants to know how much we would have left on a very bad day.',
      month_end_close: 'It is the last working day of the month, and while the branch closes at the usual time, the books close when they are right.',
      service_desk: 'A new colleague starts today, with a smile, a laptop and no access to anything.',
      software_change: 'A business team would like one small change in the payment system, and in a bank there are no small changes.',
      board_pack: 'Three weeks until the board sits down, and every department owes somebody a page.',
      supervisory_request: 'There is a letter from the regulator with a list of questions in it, and a date.'
    },
    sh: {
      sh_customer: ['Personal customers bring their salary and their savings, and without them there would be nothing to lend.', 'I come in perhaps twice a year, and then it matters. Today I would like to talk to a person.'],
      sh_business: ['Business customers run their accounts and payments through us, and they borrow when they want to grow.', 'I know my company inside out. What I do not have is three weeks to collect papers about it.'],
      sh_appraiser: ['Before we lend against a house, somebody independent has to say what it is worth, and that is the appraiser.', 'The owners show me the new kitchen. I look at the roof.'],
      sh_correspondent: ['When money has to travel abroad, a larger bank carries it for us, through its own accounts and currencies.', 'I pass payments on all day long. If yours has a wrong code in it, it stops with me until somebody answers.'],
      sh_card_network: ['The card network carries card payments from bank to bank, and it sets the rules and the deadlines.', 'My rulebook is long, but one part is short. If your answer comes after the deadline, you have lost.'],
      sh_fiu: ['When we report something suspicious, the report goes here, to people who put such pieces together.', 'One report tells me little. Ten reports from ten banks about the same name tell me a lot.'],
      sh_regulator: ['The regulator gave us our license, and comes by to see if we still deserve it.', 'I like to ask the same question in two departments. Then I lay the two answers next to each other.']
    },
    bye: 'That was {co}. The next time your card simply works, think of the people here who made sure that you never noticed them.'
  };

  KNOW.software = {
    hello: [
      'Hey, I am Buddy, welcome to {co}. You cannot touch what we make, but thousands of people click through it every working day.',
      'Customers pay by the year, for every person who uses it. Winning one is expensive, so the money only comes if they stay, and stay, and stay.'
    ],
    who: {
      ceo: 'This is {name}, {title}. In a young software company there are always three good ideas and money for one, and {first} has to pick.',
      cto: '{name}, {title}. If the product is down, nothing else in this building matters, and {first} knows it better than anybody.',
      cpo: 'Meet {name}, {title}. Everybody here has a wish for the product, and {first} is the one who says, not this year.',
      cro: '{name}, {title}. A quarter has thirteen weeks, and {first} knows that most of the deals seem to wait for the last one.',
      cco: 'This is {name}, {title}. Selling once is nice, but {first} thinks about the day a year later when the customer decides again.',
      cfo: '{name}, {title}. We are paid for a year up front and earn it month by month, and {first} never mixes up the two.',
      sup_head: 'This is {name}, {title}. If you want to know what is wrong with the product, skip the roadmap and ask {first}.',
      sales_head: '{name}, {title}. Every salesperson is an optimist, and {first} has to turn that into a number people can plan with.',
      mkt_head: 'Meet {name}, {title}. Before anybody buys us they have to know that we exist, and that is where {first} comes in.',
      cs_head: '{name}, {title}. A customer who stops logging in will not complain, they just leave, and {first} wants to notice earlier.',
      prod_head: 'Here is {name}, {title}. The list of wishes never gets shorter, and {first} decides what is on top of it.',
      eng_head: '{name}, {title}. The people here write code all day, lately some of the code writes itself, and {first} answers for both.',
      plat_head: 'This is {name}, {title}. When a phone buzzes at three in the morning, it belongs to somebody on {first}\'s team.',
      fin_head: '{name}, {title}. Two things run out in a growing company, cash and good people, and {first} looks after both.',
      exec_cos: '{name}, {title}. Ideas are cheap up here, so {first} writes down who promised what, and until when.'
    },
    dept: {
      support: ['This is Customer Support. When somebody out there clicks and nothing happens, the message lands in this room.', 'Support reads the truth about the product every day. The clever companies let the engineers read along.'],
      sales: ['Sales. There is a bell somewhere that rings when a contract is signed, and in between it is mostly calendars and calls.', 'The best salespeople here are not the ones who talk most. They remember what the customer said last time.'],
      marketing: ['Marketing. Their job is done when a stranger has read something of ours and thinks, that is exactly my problem.', 'Good marketing brings the right people, not the most people. A long list is worth nothing if nobody calls it back.'],
      success: ['Customer Success. The contract is signed, and now this team makes sure that people really use what they have paid for.', 'Nobody cancels on the day the contract ends. They decided months ago, on a day when nobody called them.'],
      product: ['Product and Design, with sticky notes, sketches and arguments about one button. In here they decide what we do not build, and that is most of it.', 'A good product team hears a hundred wishes and finds the one problem behind them.'],
      engineering: ['Engineering. It is quiet, but behind every pair of headphones somebody is changing the product right now.', 'Writing code has become fast. Reading it, understanding it and daring to change it has not.'],
      platform: ['Platform and Security. The wall shows whether the product is alive, and if a graph turns red, everybody here stands up.', 'You will never hear about a good day in this room. No outage, no leak, no news.'],
      finance: ['Finance and People, the numbers and the humans of the company behind the same door.', 'A young company can survive a bad month. It cannot survive not knowing that it had one.'],
      exec_office: ['The Executive Office. It is smaller than people expect, and there are more spreadsheets than speeches.', 'Four times a year the investors sit at this table. What they see took weeks, and much of that was looking for the right number.']
    },
    wf: {
      ticket_resolution: 'It is Monday morning, a customer cannot find a button, and the chat window opens.',
      bug_triage: 'A customer writes, it does not work, and somebody has to find out what it is.',
      quality_coaching: 'A new week begins, and a team lead opens a few of last week\'s conversations to see how they went.',
      outbound_prospecting: 'A young salesperson gets a list of companies that have never heard of us, and has to write to them without sounding like everybody else.',
      demo_proposal: 'The demo went well, everybody smiled, and the buyer said, send me something in writing.',
      forecast: 'It is the day before the forecast call, and every deal is going great, if you ask the person who owns it.',
      content_production: 'The calendar says there should be a new article this week, and the page is still empty.',
      lead_routing: 'Late in the evening somebody fills in the form on our website, and it is a big customer, or a student with homework.',
      renewal_review: 'Four months before a contract ends, somebody should ask one honest question, will they stay?',
      qbr_prep: 'In two weeks a customer wants to hear what they got for their money.',
      customer_onboarding: 'The ink is dry, Sales is celebrating, and the new customer asks, so what do we do on Monday?',
      feature_spec: 'Support has a wish list, Sales has a wish list, and every list says urgent.',
      design_prototype: 'An idea has been approved, and before anybody builds it, a few real users should get lost in it first.',
      release_notes: 'A new version goes out, and somebody has to explain to customers what changed, in words they would use themselves.',
      feature_dev: 'The plan is clear, the ticket is on the board, and an engineer opens an empty file.',
      code_review: 'An engineer says, I am done, and in a good team that is the moment when somebody else looks at it.',
      dependency_upgrades: 'Our product stands on software that other people wrote, and one of those pieces has just reached the end of its life.',
      incident_response: 'In the middle of the night a phone buzzes, a graph falls, and the first customers are writing.',
      security_questionnaire: 'A big buyer loves the product, and has only a few small questions about security, three hundred of them.',
      vuln_remediation: 'A scanner went through our code over night, and in the morning it has a long list of worries.',
      month_end_close: 'We were paid for whole years, and now somebody has to say how much of that belongs to this month.',
      recruiting: 'A team lead gets the green light to hire one more person, and would have liked them to start yesterday.',
      vendor_invoices: 'A bill comes in by email for a tool that somebody signed up for last spring, and nobody remembers who.',
      board_deck: 'In three weeks the investors want to hear how it is going, and they want it on slides.',
      contract_review: 'The buyer says yes, and their lawyers send the contract back with a lot of red in it.',
      exec_meetings: 'The leaders of the company meet, and everybody should have read the same pages before they do.'
    },
    sh: {
      sh_prospect: ['A prospect may become a customer, with a problem, a budget, and three of our competitors on the list.', 'I have seen four demos this week. The one I remember is the one that used my own example.'],
      sh_customer: ['Customers use the product every day and decide once a year whether that goes on.', 'My team only notices your product when it changes. So please tell me before you move the buttons.'],
      sh_partner: ['Implementation partners are consultants who recommend us to their clients and set everything up for them.', 'If I put my name on your product, it has to work in front of my client. Show me early what is coming.'],
      sh_cloud: ['The product does not run in this building, it runs on servers that we rent from a cloud provider, by the minute.', 'You pay me for what you use, and sometimes for what you forgot to switch off.'],
      sh_auditor: ['Once a year an outside auditor tests if we protect data the way we say we do, and big buyers ask for that report first.', 'You tell me that you check who has access, and that is good. Now show me the day you did it.'],
      sh_investor: ['The investors gave the money that built all this, and they sit on the board.', 'I do not mind bad news. I mind bad news that everybody but me knew about for two months.']
    },
    bye: 'That was {co}. If you ever wonder what happens after you click on help, you have now shaken hands with it.'
  };

  KNOW.lawfirm = {
    hello: [
      'Good morning, I am Buddy, welcome to {co}. If a door is closed here, it is not rude, there is usually somebody\'s secret behind it.',
      'The firm sells time and judgment, most of it by the hour. What the client takes home is paper, a contract, a motion, an opinion, and every word in it can be read by the other side.'
    ],
    who: {
      mp: 'This is {name}, {title}. The partners own this firm together, so {first} leads people who are all used to being in charge.',
      coo: '{name}, {title}. Lawyers think about the case, and {first} thinks about everything that has to work so that they can.',
      cfo: 'Meet {name}, {title}. An hour of work is worth nothing until somebody writes it down, bills it and gets it paid.',
      gc: '{name}, {title}. Yes, even lawyers need a lawyer, and {first} is the one this firm turns to.',
      cko: 'This is {name}, {title}. An invented quotation in a court filing makes the news, so {first} tests every new tool hard before anybody may use it.',
      intake_head: 'This is {name}, {title}. Before we take a new client, somebody has to be sure we are not already on the other side.',
      lit_head: '{name}, {title}. When a client is taken to court, this is the phone that rings.',
      corp_head: 'Here is {name}, {title}. When one company buys another, the lights on this floor stay on.',
      re_head: '{name}, {title}. A building can stand for a hundred years, and {first} wants to know what was signed in every one of them.',
      disc_head: 'Meet {name}, {title}. Somewhere in a few hundred thousand emails is the one that decides the case, and this team goes and finds it.',
      know_head: '{name}, {title}. Somebody in this firm has solved your problem before, and {first} knows where the answer is kept.',
      fin_head: 'This is {name}, {title}. Asking partners to send their bills on time takes patience and a certain sense of humor.',
      it_head: '{name}, {title}. Clients trust us with things they would not tell their own families, and it all sits on systems that {first} looks after.',
      exec_cos: '{name}, {title}. The committee decides once a month, and {first} is the reason that something happens in between.'
    },
    dept: {
      intake: ['Intake and Client Development, our front door. New clients come in here, and not all of them get past the first question.', 'It feels odd to turn work away. But one client who should not have come in can cost more than ten who did.'],
      litigation: ['This is Litigation. People think of the courtroom, but most of the work is reading, writing, and reading again.', 'A trial is the part that everybody sees. Most cases end long before that, and usually because one side was better prepared.'],
      corporate: ['Corporate and M&A. Two companies want to become one, and this team writes down what that means, for hundreds of pages.', 'When a deal is announced, the photo shows two people shaking hands. Behind the camera somebody is still looking for a signature page.'],
      realestate: ['Real Estate and Finance. Behind every building is a pile of paper, and some of it is older than anybody in this room.', 'In this department the past never quite goes away. Somebody sold a strip of land in 1962, and today it stops a deal.'],
      discovery: ['The Paralegal and Discovery Center. Boxes used to be piled up here, now it is screens, and there is far more to read than before.', 'The lawyers get the applause. The date they did not miss, and the document they found in time, come from this room.'],
      knowledge: ['Knowledge and Research. It still looks like a library, and it is where the firm keeps everything it has already learned.', 'Clients do not like to pay for something we should already know. This team makes sure that we do.'],
      finance: ['Finance and Billing. What the lawyers did all month is turned into an invoice here, line by line.', 'Most of the money is not lost in court. It is lost on a Friday evening, when nobody remembers what they did on Tuesday.'],
      it_ops: ['This is IT and Operations. Documents, passwords, the mail and the archive, if it has to be found again, it goes through here.', 'A lawyer who cannot open a file still costs money by the hour. In this room they hear about it quickly.'],
      management: ['The Management Committee. The big table is for the partners who own the firm, so everybody at it is a little bit the boss.', 'In a law firm the most valuable things go home every evening. A good committee thinks about why they come back in the morning.']
    },
    wf: {
      conflict_check: 'A partner comes back from lunch with a new client, which is wonderful, unless we have ever worked against them.',
      pitch_rfp: 'A large company is choosing its law firms for the next years, and has sent its questions to all of them.',
      ocg_review: 'A new client signs, and sends along its own rules for lawyers, forty pages, with a chapter on what it will never pay for.',
      pleading_draft: 'A client has just been sued, the clock says 21 days, and the page is still white.',
      case_chronology: 'Everybody in the case tells the story differently, and somebody has to put it in order, day by day.',
      depo_prep: 'Next week a witness will answer questions under oath, and we get to ask them only once.',
      due_diligence: 'A client wants to buy a company, the seller opens a door, and behind it are thousands of contracts.',
      contract_draft: 'Both sides agree on the big things, and whoever writes the first draft gets to choose the words for all the small ones.',
      closing: 'The date for the closing is set, and the list of what must be there on that day is longer than anybody likes.',
      lease_abstract: 'A client buys a whole street of buildings, and every tenant in it has a contract with a few surprises.',
      title_review: 'Before you buy land, somebody should check who else has a right to it, back to the beginning.',
      loan_docs: 'A bank has said yes to a loan on a building, on two pages, and those two pages now become a very thick folder.',
      doc_review: 'The other side asks for every email about one project, there are hundreds of thousands, and some of them are secret.',
      docketing: 'The court sends a short order, and hidden in the third paragraph is a date that nobody may miss.',
      trial_binder: 'The trial is near, every piece of evidence needs a number and a place in a binder, and then somebody changes one.',
      research_memo: 'A partner asks what sounds like a simple question, has any court ever said no to this?',
      precedent_bank: 'A deal has closed, the contract was a good one, and the next team should not have to invent it again.',
      client_alert: 'This morning a court changed a rule, and by tonight our clients should hear from us what it means for them.',
      time_entry: 'It is seven in the evening, and a lawyer has worked for four clients today and tries to remember in which order.',
      prebill: 'Before a client sees the bill for the month, the partner goes through it with a pen and winces a little.',
      cost_recovery: 'An expert sends us an invoice for work on a case, and if nobody writes down which case, we have just made a present.',
      service_desk: 'A lawyer cannot open a document, and the hearing is in an hour.',
      security_questionnaire: 'A bank trusts us with its secrets, and once a year it wants to know exactly where we keep them.',
      mail_filing: 'The first courier of the day puts a stack of envelopes on the counter, and one of them could be from a court.',
      mgmt_pack: 'The partners meet in a week, and they would like to know how the firm is doing before they start arguing about it.',
      lateral_dd: 'A well known lawyer would like to join us, everybody is charmed, and that is exactly when we have to check.',
      summer_recruiting: 'The law schools open their doors, and every firm in town is looking for the same twenty students.'
    },
    sh: {
      sh_client: ['Clients come with a problem or a plan, and they read the invoice as carefully as the advice.', 'I do not need to know what the law says. I need to know what you would do if you were me.'],
      sh_opposing: ['On the other side of every case sits another law firm, polite, well prepared, and paid to disagree with us.', 'I read every page you send me, and I am hoping for a mistake. I am sure you do the same with mine.'],
      sh_reporter: ['The court reporter writes down every word a witness says, and weeks later a lawyer quotes from it.', 'Please, one at a time. If two people talk at once, neither of them is in my transcript.'],
      sh_court: ['The court takes what we file, gives orders and sets dates, and it never calls to remind anybody.', 'I have hundreds of cases on my list. A short and honest brief is a kindness.'],
      sh_expert: ['Sometimes a case turns on numbers or on concrete, and then an outside expert explains it to the jury.', 'I do not take sides, I take measurements. You may not like all of them.'],
      sh_title: ['The title company checks who really owns a property, insures the answer, and holds the money until everybody has signed.', 'I once found an owner nobody had heard of for forty years. That is why you ask me first.'],
      sh_state: ['The state office keeps the list of companies, and a deal needs its paper that says, yes, this company exists.', 'You would be surprised how many people try to sell a company that forgot to file its yearly report.']
    },
    bye: 'That was {co}. What you have seen here stays between us, of course, and please, always read before you sign.'
  };

  KNOW.consulting = {
    hello: [
      'Hello, I am Buddy, welcome to {co}. If a desk is empty today, that is a good sign, it means somebody is with a client.',
      'We sell the time of clever people, by the day or for a fixed price. The hard part is to have the right ones free in the week when somebody needs them.'
    ],
    who: {
      mp: 'This is {name}, {title}. In a partnership everybody has an opinion, and in the end somebody has to have the last one.',
      coo: '{name}, {title}. Somebody has to ask whether we should take a job at all, and it does not always make {first} popular.',
      cfo: 'Meet {name}, {title}. An empty day in a calendar is money that never comes back, so {first} watches the calendars too.',
      cpo: '{name}, {title}. Every evening everything this firm owns walks out of the door, and {first} wants it to come back in the morning.',
      cgo: 'This is {name}, {title}. We lose more proposals than we win, like everybody does, and {first} wants to know exactly why.',
      bd_head: '{name}, {title}. Answering every request would be easy, and choosing the ones we can win is the real job.',
      strat_head: 'This is {name}, {title}. At the end of a project {first} stands in front of a board and has to say one clear sentence.',
      ops_head: '{name}, {title}. A saving on a slide is worth nothing, {first} wants to see it in the client\'s accounts a year later.',
      data_head: 'Here is {name}, {title}. Clients ask for artificial intelligence, and quite often {first} starts by asking for a clean table.',
      res_head: '{name}, {title}. Fast people like the first number they find, and {first} likes the right one.',
      tal_head: 'Meet {name}, {title}. When three partners want the same consultant on the same Monday, {first} knows how that ends.',
      fin_head: 'This is {name}, {title}. Consultants can work out anything, except where they put the taxi receipt from last Tuesday.',
      it_head: '{name}, {title}. Our people work in trains, hotels and other people\'s offices, and {first} keeps the clients\' secrets safe in all of them.',
      exec_cos: '{name}, {title}. Partners are hard to get into one room, and {first} even gets them to stick to the agenda.'
    },
    dept: {
      bd: ['Business Development. A client has a question, five firms want to answer it, and in here we write our version.', 'A proposal is a promise with a price on it. The best ones sound as if we had already started.'],
      strategy: ['The Strategy Practice. The whiteboards are full, the cups are empty, and somewhere there is a sentence that explains it all.', 'Clients rarely lack ideas. What they pay for is somebody who says which three to forget.'],
      ops: ['Operations and Transformation. These are the people who stay after the presentation, when it has to work on a Tuesday morning.', 'Everybody likes change, as long as it happens on another floor. This team spends its days on the floor where it happens.'],
      data: ['The Data and AI Practice. Clients send their data, and it is never as clean as they said it would be.', 'The clever model at the end takes a week. The weeks before it go into finding out what the columns mean.'],
      research: ['Research and Knowledge. Every slide in this firm that has a source at the bottom has probably been through this room.', 'This firm has answered most questions before. The trick is to remember that, before somebody starts again from zero.'],
      talent: ['Staffing and Talent. The board on the wall shows who works where, and partners come by to look at it, and to argue with it.', 'A project goes well when the right three people meet. Somebody in this room made sure that they did.'],
      finance: ['Finance and Contracts. Good advice only becomes money when somebody has written down the hours and sent the bill.', 'Consultants tell other companies how to get paid faster. This team tells the consultants.'],
      it: ['IT and Workplace. A laptop, a badge and a safe place for client files, nobody starts a project without a visit here.', 'Our clients let us see things that their own people do not get to see. That only works as long as nothing ever leaks.'],
      exec_office: ['The Partners and Executive Office. The partners own the firm, so this table is a board, a family and a debating club.', 'The hardest word in consulting is no. If it is said at all, it is said in this room.']
    },
    wf: {
      rfp_proposal: 'A company has a problem and asks five firms how they would solve it, and we have two weeks, like the other four.',
      sow_draft: 'The client says yes on the phone, and now somebody has to write down what exactly they said yes to.',
      pipeline_update: 'Tomorrow the partners talk about future work, it is Sunday evening, and half of it is only in their heads.',
      interview_synthesis: 'We need to talk to twenty people who really know this market, and remember tomorrow what they said today.',
      client_deck: 'The client\'s leaders meet on Thursday, it is Monday night, the story is clear, and the slides are not there yet.',
      market_model: 'A client asks how big a market really is, and a number is quick, but a number you can defend takes longer.',
      status_report: 'It is Friday, and the client wants to know on one page if the project is still on track.',
      process_mapping: 'We ask a client how an order moves through the company, and six people give us seven answers.',
      change_comms: 'In six weeks hundreds of people will have to work in a new way, and so far nobody has told them.',
      data_cleaning: 'The client\'s data has arrived, fourteen files, nobody wrote down what is in them, and one is called final new two.',
      analysis_dashboard: 'The data is finally clean, and there are ten questions on the board with a Friday next to them.',
      ai_prototype: 'A client has read a lot about AI, picked one idea, and would like to touch it in four weeks.',
      market_research: 'By Wednesday a team has to know a market it had never heard of on Monday.',
      knowledge_search: 'A consultant asks into the round if we have ever done something like this, and somebody is sure that we have.',
      sanitize_case: 'A project is over, everybody is tired, and the good parts should go into the library without the client\'s name on them.',
      staffing_request: 'A contract is signed, the client wants to start in ten days, and we need a team that does not exist yet.',
      utilization_forecast: 'The first question on a Monday is always who has nothing to do, and who has too much.',
      case_interviews: 'We are looking for a dozen new people, and hundreds would like to come.',
      time_expenses: 'It is five o\'clock on a Friday, and between a consultant and the weekend there is only a time sheet.',
      milestone_invoice: 'The client has accepted the report, and that is the moment to send the bill, not three weeks later.',
      contract_review: 'A new client is ready to start on Monday, and has sent a contract that its own lawyers wrote.',
      security_questionnaire: 'Before a bank shares one single file with us, it has a few hundred questions about how we lock our doors.',
      workspace_setup: 'A project begins, and the team needs a safe place for the client\'s files before the first one arrives.',
      partner_pack: 'On the second Tuesday of the month the partners meet, and they all want to see the numbers first.',
      engagement_acceptance: 'A new company wants to hire us, and it happens to compete with somebody we already work for.',
      review_round: 'Twice a year everybody in the firm finds out how they are doing, and somebody has to be fair to all of them.'
    },
    sh: {
      sh_sponsor: ['The sponsor is the person at the client who has the problem and the budget, and who has to defend us to colleagues.', 'If it goes well, it was my idea, and if it goes badly, it was my idea too. So please tell me early.'],
      sh_client_team: ['Next to every project there is a client team that gives us data and time, and later has to live with what we suggest.', 'You will be gone in three months, and I will still be here. So let us build something I can keep running.'],
      sh_procurement: ['Procurement is the part of the client that asks for offers, compares prices, and pays our invoices.', 'I am sure your team is wonderful. I still need the order number on the invoice, or it comes back to you.'],
      sh_expert: ['Now and then we talk to somebody who spent thirty years in an industry, and pay for one hour of their memory.', 'Ask me the question you are embarrassed about. That is usually the one I can really answer.'],
      sh_freelancer: ['When a project needs a skill we do not have, we bring in an independent specialist for a few weeks.', 'I can start on Monday, and I am good at it. But on day one somebody has to tell me what has already been tried.'],
      sh_data_vendor: ['Market data providers sell the reports and company figures that our models are built on.', 'My numbers are good, but they are estimates too. I always write down how I got there, and people rarely read that part.'],
      sh_candidate: ['Candidates would like to work here, and as a consulting firm has no machines, they are its raw material.', 'I solved your case about the coffee shops. I would also like to know if people here are ever home for dinner.']
    },
    bye: 'That was {co}. A consultant would give you a summary with three points now, and I will simply say, it was good to have you.'
  };

  KNOW.manufacturer = {
    hello: [
      'Hello, I am Buddy, welcome to {co}. If you have drunk a glass of water today, a pump has already worked for you, and perhaps it was one of ours.',
      'We build pumps and the drives that turn them, nearly every one made to order. A pump is sold once and then needs parts and care for thirty years, and that is where we really live.'
    ],
    who: {
      ceo: 'This is {name}, {title}. A new machine costs more than a house and stays for twenty years, so {first} thinks twice.',
      coo: '{name}, {title}. A pump is made of a few hundred parts, and it is {first}\'s problem that all of them have to be here on the same day.',
      cto: 'Meet {name}, {title}. Moving water is an old problem, and {first} still finds a way to do it with a little less electricity.',
      cco: '{name}, {title}. Salespeople like to promise early delivery, and {first} has to look the factory in the eye afterwards.',
      cfo: 'This is {name}, {title}. You see castings on those shelves, and {first} sees cash that is standing still.',
      wh_head: 'This is {name}, {title}. Castings come in heavy and rough, pumps go out heavy and polished, and it all passes this desk.',
      prod_head: '{name}, {title}. When you hear metal being cut, that is one of {first}\'s machines earning its money.',
      qa_head: 'Here is {name}, {title}. Every pump is tested with water before it leaves, and if it leaks, it leaks here and not at the customer\'s.',
      mnt_head: '{name}, {title}. A good machinist hears when a machine is unhappy, and {first} is the person they come to next.',
      eng_head: 'Meet {name}, {title}. One changed line on a drawing can change what forty people do tomorrow.',
      sc_head: '{name}, {title}. A pump that waits for one seal is just very expensive scrap, and {first} has seen that happen.',
      sales_head: 'This is {name}, {title}. Some of the pumps we look after are older than the people who repair them.',
      fin_head: '{name}, {title}. Everybody knows what a pump sells for, and {first} knows what it really cost.',
      exec_cos: 'Meet {name}, {title}. In a factory the urgent things always win, so {first} looks after the important ones.'
    },
    dept: {
      warehouse: ['Warehouse and Logistics. Watch your feet, what stands on these pallets is mostly iron, and it does not move for anybody.', 'A shelf that is empty and a shelf that is full by mistake cost the same. In both cases somebody next door is waiting.'],
      production: ['Production and Assembly. It smells of oil and warm metal, a rough casting goes in at one end, and a pump comes out at the other.', 'The best machinists here know things that are written down nowhere. The factory should learn them before they retire.'],
      quality: ['This is Quality. It is the only room where people are happy when they find something wrong.', 'You cannot inspect quality into a pump at the end. You can only find out where it got lost.'],
      maintenance: ['Maintenance. While the machines run nobody thinks of this team, and when one of them stops, everybody does.', 'The cheapest repair is the one that is done on a Sunday, before anybody knew it was needed.'],
      engineering: ['Engineering and R&D. A pump begins as a curve on a screen, how much water, how high, and with how little power.', 'An engineer can improve a pump forever. Somebody has to say, this one is good, now build it.'],
      supply_chain: ['Supply Chain and Procurement. These people think months ahead, because a casting takes that long to arrive.', 'Buying too much costs money quietly. Buying too little stops the hall out there, and you hear it at once.'],
      sales_service: ['Sales and Service. Two kinds of calls come in here, from people who need a pump, and from people whose pump has stopped.', 'The first pump is sold by a salesperson. The second one is sold by the technician who came on a rainy night.'],
      finance_hr: ['Finance and HR. Money and people, and in a factory both of them have to be there on time.', 'A pump can leave on time, work perfectly, and still have lost us money. In here they find out why.'],
      exec_office: ['The Executive Office. If the wind is right you can hear the hall from up here, and that is quite healthy for the people at this table.', 'Every month they ask four questions, was it on time, was it good, what did it cost, and did everybody go home safe.']
    },
    wf: {
      goods_receipt: 'A truck backs up to the dock with castings we ordered months ago, but are they all there, and are they the right ones?',
      outbound_ship: 'A pump has passed its last test, and now it needs a crate, a truck and a thick envelope of papers.',
      stock_count: 'The system says there are twelve seals in the bin, and a picker looks into it and sees none.',
      prod_schedule: 'New orders come in, a machine is down, and on Friday somebody has to say what the hall builds next week.',
      shift_handover: 'One shift takes off its gloves, the next one puts them on, and in between is what one has to tell the other.',
      visual_inspection: 'A crate of fresh castings lies on the bench, and somewhere in one of them could be a hole as small as a pinhead.',
      ncr_capa: 'Something is not as it should be, a part, a test or a paper, and now nobody may simply put it aside.',
      warranty_returns: 'A parcel comes back from a customer with a broken part in it, and a letter that is not very friendly.',
      pred_maint: 'A bearing never breaks without a warning, it only gives the warning very, very quietly.',
      work_orders: 'A machine has stopped in the middle of a job, and three people are standing around it.',
      eco: 'Somebody has found a better way to make a part, which sounds simple, but the old part is already in forty orders.',
      design_review: 'A designer says the new pump on the screen is ready, and somebody else should look before it becomes metal.',
      rfq_po: 'We need two hundred bearings, and three companies would love to sell them to us, at three prices.',
      po_expedite: 'A supplier promised the motors for Tuesday, today is Monday, and nobody has heard anything.',
      demand_forecast: 'Nobody knows how many pumps the world will want in half a year, and still somebody has to put a number on it, every month.',
      cpq_quote: 'A water company writes, so much water, so high up, day and night, what would you build for us, and for how much?',
      order_entry: 'A customer says yes, and says it with a scanned document that somebody has to type in again.',
      service_parts: 'A farmer calls about a pump that is twenty years old, it has stopped, and the label is too rusty to read.',
      three_way_match: 'An invoice arrives, but did we order that, did it really come, and is that the price we agreed on?',
      month_close: 'The month is over, and in five days we have to know what it really cost to make all this.',
      hourly_hiring: 'A new shift needs machinists, and every factory in the region is looking for the same people.',
      ops_review: 'Once a month everybody who runs something sits at one table and has to say how it went.',
      capex: 'A department wants a machine that costs as much as a small house, and everybody is sure that it will pay off.'
    },
    sh: {
      sh_customer: ['Our customers are factories and water utilities that buy a pump and would like to forget that it exists.', 'If your pump stops, a town has no water, and nobody calls you. They call me.'],
      sh_distributor: ['Distributors keep our standard pumps and spare parts on their own shelves, and sell them to smaller plants.', 'A plumber stands at my counter and needs it today. If I do not have yours, I sell somebody else\'s.'],
      sh_supplier: ['We do not pour our own iron, so foundries and other factories make our castings, motors, seals and bearings.', 'A casting needs weeks, not days. If you change the drawing, please call me before I pour, not after.'],
      sh_driver: ['Truck drivers bring us rough iron and take away finished pumps, and they do not like to wait for either.', 'It is two tons, it is top heavy, and it has to stand straight. So yes, I check every strap myself.'],
      sh_auditor: ['The auditor checks that we really work the way our handbook says, and watches when we test for pressure and explosions.', 'I pick one pump and ask to see everything about it, from the iron to the crate. One is enough.'],
      sh_bank: ['The bank pays our suppliers when we say so, and vouches for us when a city orders something big.', 'Before a city pays you in advance, it wants to know that somebody pays it back if you fail. That is me.'],
      sh_customs: ['When a pump goes abroad, customs wants to know what it is, and sometimes what else it could be used for.', 'Most pumps only move water, and a few could move other things. That is why I ask where it is going.']
    },
    bye: 'That was {co}. The next time water simply comes out of the wall, think of somebody here with oil on their hands.'
  };

  KNOW.retailer = {
    hello: [
      'Hi, I am Buddy, welcome to {co}, where we sell things that make a home feel like one. You may touch the cushions, everybody does.',
      'We buy furniture, textiles and kitchen things from factories, and sell them for more, in our stores and online. It sounds easy, until you own ten thousand cushions in the wrong color.'
    ],
    who: {
      ceo: 'This is {name}, {title}. A store is quickly opened and hard to close, so {first} signs every one of them personally.',
      cmo: '{name}, {title}. What people will want on their sofa next autumn is decided this spring, and {first} has to be right.',
      coo: 'Meet {name}, {title}. Customers see a full shelf, and {first} sees the ship, the truck and the night shift behind it.',
      cco: '{name}, {title}. Someone who is angry about a late lamp can still become a regular, and {first} believes in that.',
      cfo: 'This is {name}, {title}. Every chair in the warehouse has been paid for already, and {first} would like that money back.',
      cio: '{name}, {title}. If the registers stop on a Saturday in December, nobody in the building sleeps, and {first} least of all.',
      store_head: 'This is {name}, {title}. {first} can walk into a store, look around for ten seconds and tell you how the week is going.',
      dc_head: '{name}, {title}. You click on a lamp in the evening, and by the next morning it is the problem of {first}\'s team.',
      ecom_head: 'Here is {name}, {title}. The biggest store we have is the one without walls, and {first} runs it.',
      merch_head: 'Meet {name}, {title}. Somebody has to say no to nine beautiful vases and yes to the tenth.',
      mkt_head: '{name}, {title}. Half of the job is to make people want something, and the other half is to stop giving it away too cheaply.',
      supply_head: 'This is {name}, {title}. Too little on the shelf loses a sale, too much of it loses money, and {first} walks the line in between.',
      fin_head: '{name}, {title}. Many small sales come in here every day, and in the evening they have to add up.',
      it_head: 'Meet {name}, {title}. In a store nobody sees the technology, until a customer stands there with a full cart and the register does not move.',
      exec_cos: '{name}, {title}. Every department has a plan, and {first} makes sure that it is the same one.'
    },
    dept: {
      store: ['The Flagship Store. This is where strangers become customers, some come for a bowl and leave with a sofa.', 'All the plans upstairs come down to one moment here, somebody picks a thing up, turns it over, and looks at the price.'],
      dc: ['The Distribution Center. It is the store without the pretty lights, the same cushions, only a lot more of them.', 'Customers never come here, and still this is the place that decides whether they order again.'],
      ecom: ['E-commerce and Customer Care. One half of the room fills the online store, the other half talks to the people who shopped there.', 'Online nobody can feel the blanket. The picture, the words and an honest answer have to do it.'],
      merch: ['Merchandising and Buying. Fabric samples, color cards, and people who are already living in next autumn.', 'A buyer spends a lot of money on a feeling, and finds out half a year later whether it was a good one.'],
      marketing: ['This is Marketing, posters, emails and shop windows. If you have ever bought a candle you did not need, it may have started here.', 'The easiest way to sell something is to make it cheaper. It is also the easiest way to stop earning.'],
      supply: ['Supply Chain and Planning. In here people think in weeks of stock, and a sunny weekend can ruin a good plan.', 'When a shelf is empty, customers blame the store. The reason is usually a decision that was made in this room weeks ago.'],
      finance: ['Finance. The registers down in the store tell one story, the bank tells another, and here the two of them have to agree.', 'In retail the profit on one plate is a few coins. That is why somebody counts the coins.'],
      it: ['This is IT, with the registers, the scanners, the online store and the warehouse. If it beeps, it belongs to them.', 'Everybody notices technology on the day it fails. This team works hard to be boring.'],
      exec_office: ['The Executive Office. It has the best view in the house, and people who would really rather be down in the store.', 'On Monday morning they talk about what happened by Saturday night. In this business a week is a long time.']
    },
    wf: {
      rostering: 'By Thursday everybody in the store wants to know when they work the week after next, and Saturday is always the hard one.',
      loss_prevention: 'A self-checkout beeps, and on the shelf there is one lamp less than there should be.',
      seasonal_hiring: 'Ten weeks before the holidays the store starts to look for extra hands, and so does the whole street.',
      pick_pack: 'Somebody at home has pressed the buy button, and here a screen says, one lamp, two cushions.',
      returns: 'A parcel comes back, the curtains were lovely, but too short, and the customer would like the money.',
      receiving: 'A truck stands at the dock with four hundred boxes, and the papers say that there should be four hundred and ten.',
      care_contacts: 'A customer writes at midnight, my sofa was supposed to come today, where is it?',
      listings: 'A new lamp has arrived, and online it does not exist until somebody has written its page.',
      fraud_review: 'A very big order comes from a brand new customer, and it is a lucky day, or a stolen card.',
      assortment_planning: 'Outside it is spring, and at this table they decide which blankets people will want when it snows.',
      markdowns: 'The garden chairs did not sell, and they will not get younger, so what are they worth today?',
      supplier_onboarding: 'A buyer comes back from a fair in love with a small factory, and before we order a single bowl, somebody has to check it.',
      promo_planning: 'Next quarter needs its sales weekends, and last year we took twenty percent off everything, but was that clever?',
      campaign_production: 'The campaign is approved, and now the same picture is needed as a poster, a banner, a post and a window.',
      loyalty_email: 'It is Tuesday, on Thursday our regular customers get their email, and somebody has to know what to say to them.',
      forecast_replen: 'Every week somebody has to guess how many candles every single store is going to sell.',
      purchase_orders: 'The number is decided, now it has to become an order, and the factory has to say yes.',
      inventory_planning: 'Once a month the people who sell, buy, store and pay sit down, and each of them brings a different number.',
      invoice_match: 'A supplier sends the bill for the cushions, but were there as many, and did they really cost that?',
      sales_recon: 'The store closes, somebody counts the drawer, and the sum should be the one on the receipts.',
      it_tickets: 'It is Saturday, there is a long line, and register three has gone dark.',
      change_delivery: 'Somebody has a good idea for the online store, and it gets in line behind all the other good ideas.',
      data_requests: 'A buyer asks how the blue one sold in the smaller stores, and it sounds like a five minute question.',
      business_review: 'On Saturday night the week is over, and by Monday morning the people on this floor want to know how it was.',
      lease_review: 'In a year the contract for one of our stores runs out, so do we stay, do we leave, or do we ask for a better rent?'
    },
    sh: {
      sh_shopper: ['Shoppers walk in to look around, to buy, to pick up a parcel, or to bring something back.', 'I only came in for a candle. Do you have this one in green, and is it cheaper online?'],
      sh_online_customer: ['Online customers never see any of us, they see a page, a parcel, and sometimes a chat window.', 'I took the day off to wait for the sofa. If it is not coming, I would like to know before noon.'],
      sh_supplier: ['Suppliers are the factories and brands that make what we sell, and many of them work on our autumn in the spring.', 'If you tell me the quantity early, I can buy the fabric well. If you change it late, one of us pays for that.'],
      sh_driver: ['Delivery drivers bring us full trucks and take away thousands of small parcels.', 'Ring the bell, carry the box, take a picture, next door. And please, put your name on the bell.'],
      sh_landlord: ['We do not own most of our stores, the landlord does, and the contract is long and very exact.', 'I like a tenant who stays. But if the date for the renewal passes, the paper decides and not the friendship.'],
      sh_payment: ['When somebody pays with a card, a payment provider handles it, sends us the money, and takes a small part.', 'Most of your customers are honest. When one of them says, that was not me, I ask you to prove it.'],
      sh_consumer_agency: ['This office looks after shoppers, and if a product is dangerous or a price is not honest, it steps in.', 'If a lamp gets too hot, I want it off the shelf today. We can talk about the reasons tomorrow.']
    },
    bye: 'That was {co}, and thank you for walking with me. If you go home with a cushion, I will not tell anybody.'
  };

  KNOW.carrental = {
    hello: [
      'Hello, I am Buddy, welcome to {co}. Somebody has just landed, has two children and four suitcases, and would like the keys, so let us see what has to happen first.',
      'We buy cars, rent them out by the day or the month, and sell them again. A car earns money while somebody drives it, and while it stands there and looks nice, it only costs.'
    ],
    who: {
      ceo: 'This is {name}, {title}. There are two people at the top here, and this one looks after the airports, the brand and the long view.',
      ceo2: 'And this is {name}, the other {title}. Yes, there are two of them, and as far as I can tell they really do talk to each other.',
      cfo: '{name}, {title}. Most of the cars out there belong to a bank in some way, and {first} is the one the bank calls.',
      coo: 'Meet {name}, {title}. If you ever get your keys in two minutes, somebody on {first}\'s side has done everything right.',
      cbo: '{name}, {title}. The same car can cost three times as much on Friday as on Tuesday, and {first} can explain why.',
      lot_head: 'This is {name}, {title}. A car that stands dirty in the yard is a car that somebody at the counter is waiting for.',
      counter_head: '{name}, {title}. Three planes land at once, everybody wants a car, and {first} knows that feeling well.',
      shop_head: 'Here is {name}, {title}. Every car on a lift is a car that is not earning, and still {first} will never hurry a brake.',
      svc_head: '{name}, {title}. People ring this hub from the roadside, from the airport, and sometimes from the wrong country.',
      fleet_head: 'Meet {name}, {title}. Most people buy a car every few years, and {first} buys them by the hundred and has to sell them again too.',
      rev_head: '{name}, {title}. On this team\'s screens a rainy bank holiday looks like a number, and the number changes all day.',
      mkt_head: 'This is {name}, {title}. Every booking that comes straight to us saves a commission, so {first} would like to meet you before the comparison sites do.',
      tfp_head: '{name}, {title}. Software, bookkeeping and new colleagues, all behind one door, and {first} says it is never boring.',
      exec_cos: '{name}, {title}. With two people at the top, somebody has to know what both of them said yes to.'
    },
    dept: {
      lot: ['The Vehicle Lot and Returns. You can smell the shampoo, cars roll in dusty at one end and leave shiny at the other.', 'Nobody remembers a clean car. Everybody remembers the one with sand in it.'],
      counter: ['This is the Rental Counter. People arrive tired, a bit late, and they all want the same thing, a key.', 'The holiday begins at this desk. Five friendly minutes here are worth more than any poster.'],
      workshop: ['Fleet Workshop and Damage. Up on the lift is a car that should be on the road, and next to it somebody is looking at a scratch.', 'A scratch is a small thing. The argument about who made it can last for months.'],
      service: ['The Customer Service Hub. The phones here know every motorway in the country, and every way to lose a key.', 'When somebody stands next to a broken car in the dark, they do not want an apology first. They want to know when help comes.'],
      fleet: ['Fleet Planning and Remarketing. This team buys cars it does not love and sells them before it could start to.', 'A car loses value while we talk about it. The art is to let it go on the right day.'],
      revenue: ['Revenue and Capacity Management. The wall is full of prices, and most of them will be different tomorrow.', 'A car that stood still yesterday cannot be rented out for yesterday. That is why nobody in here likes to wait.'],
      marketing: ['Marketing and E-Commerce. They have about three seconds, between somebody typing the words car rental and clicking on somebody else.', 'The best click is worth nothing if there is no car left. So these people should talk to the yard more often than you would think.'],
      tfp: ['Tech, Finance and People. If you ask me it is three departments that share a coffee machine.', 'The keys, the money and the colleagues at the counter all begin on a screen in this room.'],
      exec_office: ['The Executive Office, two chief executives and one table. From the window you can count the cars that are not rented.', 'What they really decide up here is how many cars to own. Nearly everything else follows from that.']
    },
    wf: {
      return_inspection: 'It is late, it is raining, and a renter drives into the return lane and wants to catch a plane.',
      turnaround: 'A family has just handed back a car full of sand, and in an hour the next family wants to get into it.',
      checkin: 'A plane has landed, forty people walk towards the counter, and everybody has a reservation somewhere on a phone.',
      extension: 'A renter calls from the beach, the weather is lovely, could I keep the car until Sunday?',
      overdue: 'A car should have been back at noon, it is four now, nobody picks up the phone, and it is late, or it is gone.',
      maintenance_wo: 'A light comes on in a dashboard, and for the car it is a small thing, and for the plan it is a hole.',
      outside_repair: 'A door is badly dented, we cannot fix that here, so a body shop looks at it and names a price.',
      damage_charge: 'A car comes back with a scratch, and the renter says, that was there before.',
      reservation_contact: 'Somebody wants a car for Friday, or wants a different one, or wants to know if the ski rack fits.',
      billing_dispute: 'A renter looks at the final bill at home, finds a line about fuel, and does not agree with it.',
      fines_tolls: 'Weeks after a holiday a letter arrives, because one of our cars drove a little too fast, and we did not drive it.',
      fleet_plan: 'Somebody has to know in winter how many small cars people will want in August.',
      fleet_order: 'The summer needs more cars than we have, and new ones are easy to order, and hard to get ready for the road.',
      remarketing: 'A car has done its kilometers for us, and now it should find somebody new, quickly, and at a good price.',
      pricing: 'It is seven in the morning, a trade fair has just been announced, and all our prices are from yesterday.',
      fleet_moves: 'At the airport they have run out of cars, and in the city twenty of them stand in the sun and do nothing.',
      corporate_rate: 'A company with a lot of traveling salespeople would like a special price, but how special may it be?',
      campaign_reporting: 'We spent a lot on ads last week, it is Monday, and somebody has to say what we got for it.',
      search_bidding: 'Somebody types, cheap car airport Friday, and in that second there is an auction, and we have to know our price.',
      creative_production: 'The summer offer needs pictures, a headline and a page where people land, and then the same again for the next market.',
      platform_change: 'Marketing would like one new button on the website, which sounds small, and it touches every booking we have.',
      broker_recon: 'A travel site sends its monthly list with thousands of bookings, and a few euros are missing here and there.',
      seasonal_hiring: 'In June the planes are full, and the yard needs people who can start before that.',
      monthly_pack: 'The board wants to know how the month was, and the banks want to know if their cars are still worth something.',
      concession_bid: 'Once in five years the airport asks who may stand in its arrival hall, and if you lose, you are across the street.'
    },
    sh: {
      sh_renter: ['The renter books a car, signs at the counter and pays for the days, and for whatever else happens on the way.', 'I reserved a small red one three months ago. Please do not tell me that it is a van today.'],
      sh_returner: ['A few days later the same person is back, with the keys, sand on the seats, and one eye on the clock.', 'It is full, it is on time, and that scratch was there before. Can somebody please look now, while I am still here?'],
      sh_ota: ['Travel sites compare us with everybody else, bring us many bookings, and keep a piece of each one.', 'My visitors sort by price. If yours is wrong for ten minutes, a hundred people have already seen it.'],
      sh_adplatform: ['Search engines and social networks sell us attention, one click at a time, and the bill comes every month.', 'I will spend whatever you allow me to spend. Whether the clicks turn into rentals is something you have to tell me.'],
      sh_manufacturer: ['Carmakers sell us new cars in large numbers, and often promise to buy them back at a fixed price.', 'I can give you a very good price. In return I need to know in autumn what you want in spring.'],
      sh_bodyshop: ['For bigger dents, and for cars that have broken down, there are body shops and tow trucks.', 'The door is done quickly. What takes a week is waiting for somebody to tell me that I may start.'],
      sh_authority: ['Police, cities and toll roads write to the owner of a car, and that is always us, whoever was driving.', 'To me your car is a number plate. Tell me who drove it and I will write to them instead.']
    },
    bye: 'That was {co}. When you rent a car next time, take pictures before you leave, and you did not hear that from me.'
  };
})(typeof window !== 'undefined' ? window : globalThis);
