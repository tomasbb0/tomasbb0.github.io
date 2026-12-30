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
    if (!m || PROPER[m[1]] || (guard && guard[m[1]])) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }
  function noEnd(s) { return String(s == null ? '' : s).replace(/[\s.;,:]+$/, ''); }
  function sent(s) { s = String(s == null ? '' : s).replace(/^\s+|\s+$/g, ''); if (!s) return ''; return /[.?]["')]?$/.test(s) ? s : s.replace(/[;,:]+$/, '') + '.'; }
  function list(a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.length === 2 ? a[0] + ' and ' + a[1] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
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
    return String(s || '').split(' ').map(function (w) { return /^[A-Z][a-z]+(?:[-'][A-Za-z]+)*[,]?$/.test(w) && !PROPER[w] ? w.toLowerCase() : w; }).join(' ');
  }
  function hoursWords(h) { return h === 1 ? 'one hour' : fmtNum(h) + ' hours'; }
  function timeWords(t) {
    if (!t || !(t.value > 0)) return '';
    var v = fmtNum(t.value), one = t.value === 1;
    return v + ' ' + (t.unit === 'min' ? (one ? 'minute' : 'minutes') : t.unit === 'h' ? (one ? 'hour' : 'hours') : t.unit === 'days' ? (one ? 'day' : 'days') : t.unit);
  }
  function euro(v) {
    if (OS.fmtEuro) return OS.fmtEuro(v);
    return v >= 1e6 ? '€' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1000 ? '€' + Math.round(v / 1000) + 'k' : '€' + Math.round(v);
  }
  function salaryWords(s) { return s ? (OS.fmtSalary ? OS.fmtSalary(s) : euro(s[0]) + ' to ' + euro(s[1])) : ''; }
  function euroFull(v) { return '€' + Math.round(v).toLocaleString('en-US'); }
  /* the last guard on every line: nothing the style rules forbid, nothing doubled */
  function clean(t) {
    return String(t == null ? '' : t)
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

  /* a stable voice: the same person picks the same phrasing every time, and never the same lead-in twice running */
  function voice(seed) {
    var used = {};
    return {
      pick: function (slot, arr) { var k = used[slot] || 0; used[slot] = k + 1; return arr[(OS.hash(seed + '|' + slot) + k) % arr.length]; },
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
    var set = {}, eat = function (t) { String(t || '').replace(/\b[a-z][a-z-]{2,}\b/g, function (w) { set[w] = 1; return w; }); };
    (org.departments || []).forEach(function (d) {
      eat(d.purpose); (d.roles || []).forEach(function (r) { (r.tasks || []).forEach(eat); });
      (d.workflows || []).forEach(function (w) { eat(w.trigger); eat(w.manual && w.manual.pain); ((w.manual && w.manual.steps) || []).forEach(eat); eat(w.ai && w.ai.summary); (w.flows || []).forEach(function (f) { eat(f.what); eat(f.doc); }); });
    });
    return (corpora[org.id] = set);
  }

  /* ---------------------------------------------------------------------------------------------------- */
  Shadow.buildScript = function (person, world, visit) {
    world = world || OS.world;
    var org = world.org, P = world.people, v = visit || 0;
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

    /* words that keep their capital inside a sentence: single-word departments and the products people name */
    var guard = {}, common = commonWords(org);
    function product(t) {   // "Guidewire ClaimCenter", "Excel", "nCino": a name. "Board portal": a description
      var w = String(t).split(/[\s,(]+/);
      if (w.length === 1 || /[A-Z0-9]/.test(w[0].slice(1)) || /^[A-Z0-9]/.test(w[1])) guard[w[0]] = 1;
    }
    (org.departments || []).forEach(function (d) { if (d.name && d.name.indexOf(' ') < 0) guard[d.name] = 1; (d.workflows || []).forEach(function (w) { ((w.ai && w.ai.tools) || []).forEach(product); }); });
    String(company).split(/\s+/).forEach(function (w) { guard[w] = 1; });
    world.people.forEach(function (q) { (q.tools || []).forEach(product); });
    /* a tool in a sentence: descriptions take "the", product names stand alone */
    function theTool(t) {
      var w = String(t).split(' ');
      if (w.length < 2 || !/^(screen|portal|dashboard|system|queue|viewer|machine|tablet|checklist|calendar|board|tool|app|console|terminal|scanner|workbench|library|database|inbox|tracker|planner|register|log|folder|drive|site|model|workbook|sheet|spreadsheet|templates|files|reports|lookup|softphone|handheld|intake|module|platform|workspace|notebook|editor|feed|map|monitor|panel|list|schedule|plan|scorecards|station|unit|reader|printer|radio|display)$/.test(w[w.length - 1])) return t;
      var plain = !guard[w[0]] && !PROPER[w[0]] && /^[A-Z][a-z]+$/.test(w[0]) && common[w[0].toLowerCase()] && !/[A-Z0-9]/.test(w.slice(1).join(''));
      return 'the ' + (plain ? lcv(t) : t);
    }
    function L(s) { return lc1(s, guard); }
    function theDept(name) { return /\b(Office|Center|Centre|Department|Ward|Store|Tower|Committee|Branch|Counter|Workshop|Practice|Desk|Laboratory)$/.test(name) ? 'the ' + name : name; }
    function floorWords(idx) { var f = world.floors[idx]; return !f ? 'another floor' : f.label === 'G' ? 'the ground floor' : 'floor ' + f.label; }
    function task(k) {
      var ts = person.tasks || []; if (!ts.length) return '';
      var r = V.rng('task' + k), plain = ts.filter(function (t) { return t.indexOf('{') < 0; }), pool = plain.length > k ? plain : ts;
      var t = pool[(OS.hash(org.id + person.roleId) + k * 7 + (person.seed || 0)) % pool.length];
      return lcv(noEnd(OS.fillTask ? OS.fillTask(t, r) : t));
    }
    function tasks(n, budget) {
      var out = [], seen = {}, len = 0;
      for (var k = 0; k < 14 && out.length < n; k++) {
        var t = task(k); if (!t || seen[t]) continue;
        seen[t] = 1;
        if (budget && out.length && len + t.length > budget) continue;
        out.push(t); len += t.length;
      }
      return out;
    }

    /* ---- the people and parties around this person ---- */
    function entity(ref) { return world.entity(ref); }
    /* someone holding a role, the way this person would point at them */
    function holder(ref) {
      var ent = entity(ref), ids = (ent.people || []).filter(function (id) { return id !== person.id && P[id]; });
      if (!ids.length) return null;
      if (mgr && mgr.roleId === ref) return mgr;
      var mine = reports.filter(function (q) { return q.roleId === ref; }); if (mine.length) return mine[0];
      var team = ids.filter(function (id) { return P[id].managerId === person.managerId && P[id].floor === person.floor; }); if (team.length) return P[team[0]];
      var near = ids.filter(function (id) { return P[id].floor === person.floor; }); if (near.length) return P[near[(person.seed || 0) % near.length]];
      var inside = ids.filter(function (id) { return P[id].floor >= 0; }); if (inside.length) return P[inside[0]];
      return P[ids[0]];
    }
    /* "our Credit Manager" when there is one, "a Senior Claims Adjuster" when there are several */
    function titled(q) { return (world.roles[q.roleId] && world.roles[q.roleId].people.length === 1 ? 'our ' : art(q.title) + ' ') + q.title; }
    /* how a party is named in a sentence about documents */
    function party(ref) {
      var ent = entity(ref);
      if (ent.kind === 'stakeholder') return { ok: true, out: true, ref: ref, text: 'the ' + lowerName(ent.title), name: lowerName(ent.title) };
      if (ent.kind !== 'role') return { ok: false };
      var n = (ent.people || []).filter(function (id) { return id !== person.id; }).length;
      if (!n) return { ok: false };
      if (mgr && mgr.roleId === ref) return { ok: true, ref: ref, text: 'my manager, ' + mgr.first, subj: 'my manager, ' + mgr.first + ',', name: mgr.first, person: mgr };
      if (reports.some(function (q) { return q.roleId === ref; })) return { ok: true, ref: ref, text: art(ent.title) + ' ' + ent.title + ' on my team', name: ent.title };
      return { ok: true, ref: ref, text: (ent.people.length === 1 ? 'our ' : art(ent.title) + ' ') + ent.title + inDept(ent), name: ent.title };
    }
    /* " in Underwriting" for a colleague from another department, unless the title already says so */
    function inDept(ent) {
      if (!ent.deptId || ent.deptId === person.deptId || !ent.deptName) return '';
      var tw = String(ent.title).toLowerCase().split(/[\s,]+/), dw = String(ent.deptName).toLowerCase().split(/[\s,]+/);
      var same = dw.some(function (d) { return d.length > 3 && tw.some(function (t) { return t.slice(0, 6) === d.slice(0, 6); }); });
      return same ? '' : ' in ' + theDept(ent.deptName);
    }
    /* one sentence on what a document is, whatever shape the dataset's description has */
    var explained = {};
    function whatLine(docName, what) {
      var w = String(what || '').replace(/^\s+|\s+$/g, ''); if (!w || explained[docName]) return '';
      explained[docName] = 1;
      var d = 'The ' + L(docName);
      if (WHAT_VERB.test(w)) return sent(d + ' ' + lcv(w));
      if (WHAT_WH.test(w)) return sent(d + ' says ' + lcv(w));
      if (w.indexOf(':') >= 0) return 'A word on the ' + L(docName) + '. ' + sent(w);
      return sent(d + ', ' + V.pick('what', ['in short', 'in one line', 'put simply']) + ': ' + L(w));
    }

    /* ---- workflows this person can talk about, worst bottleneck first ---- */
    var wfs = workflowsOf(org, person.roleId).filter(function (it) { return !world.workflows || world.workflows[it.wf.id]; }).map(function (it) {
      var d = (org.departments || []).filter(function (x) { return x.id === it.deptId; })[0] || {};
      var own = it.deptId === person.deptId;
      var rel = it.role === 'does' && savedForMe(it.wf.saving && it.wf.saving.perWeek, title) ? 'mine' : own ? (it.role === 'does' ? 'ours' : 'near') : d.exec === person.roleId ? 'oversee' : 'theirs';
      return { wf: it.wf, id: it.wf.id, name: it.wf.name, label: L(it.wf.name), deptId: it.deptId, deptName: d.name || '', hours: it.hours || savedHours(it.wf), pct: it.pct || 0, rel: rel };
    });
    var relRank = { mine: 0, ours: 1, near: 2, oversee: 2, theirs: 3 };
    wfs = wfs.map(function (w, k) { w.k = k; return w; }).sort(function (a, b) { return relRank[a.rel] - relRank[b.rel] || b.hours - a.hours || a.k - b.k; });
    if (!wfs.length) {
      (org.departments || []).forEach(function (d) {
        if (d.exec !== person.roleId && !(person.isExec && person.id === world.topId)) return;
        (d.workflows || []).forEach(function (wf) { if (!world.workflows || world.workflows[wf.id]) wfs.push({ wf: wf, id: wf.id, name: wf.name, label: L(wf.name), deptId: d.id, deptName: d.name, hours: savedHours(wf), pct: wf.saving ? wf.saving.pct : 0, rel: d.exec === person.roleId ? 'oversee' : 'theirs' }); });
      });
      wfs.sort(function (a, b) { return (a.rel === b.rel ? 0 : a.rel === 'oversee' ? -1 : 1) || b.hours - a.hours || b.pct - a.pct; });
      wfs = wfs.slice(0, 5);
    }
    wfs.forEach(function (w) {
      w.flows = (w.wf.flows || []).filter(function (f) { return (f.from === person.roleId) !== (f.to === person.roleId); }).map(function (f) {
        var out = f.from === person.roleId, who = party(out ? f.to : f.from);
        return who.ok ? { doc: f.doc, what: f.what, out: out, who: who } : null;
      }).filter(Boolean);
      w.chip = w.name;
      w.saves = w.hours > 0 ? fmtNum(w.hours) + ' h a week' : w.pct ? w.pct + '% faster' : '';
    });

    /* ---- who this person trades documents with, counted over every workflow of the organization ---- */
    var tally = {}, order = 0;
    (org.departments || []).forEach(function (d) {
      if (world.deptById && !world.deptById[d.id]) return;
      (d.workflows || []).forEach(function (wf) {
        (wf.flows || []).forEach(function (f) {
          var out = f.from === person.roleId, inn = f.to === person.roleId;
          if (out === inn) return;
          var ref = out ? f.to : f.from, t = tally[ref] || (tally[ref] = { ref: ref, n: 0, out: [], inn: [], first: order++, what: {} });
          t.n++; var arr = out ? t.out : t.inn; if (arr.indexOf(f.doc) < 0) arr.push(f.doc); t.what[f.doc] = f.what;
        });
      });
    });
    var contacts = Object.keys(tally).map(function (k) { var t = tally[k]; t.who = party(t.ref); t.ent = entity(t.ref); return t; }).filter(function (t) { return t.who.ok; });
    contacts.sort(function (a, b) { return b.n - a.n || a.first - b.first; });
    var inside = contacts.filter(function (t) { return !t.who.out; }), outside = contacts.filter(function (t) { return t.who.out; });

    /* sentences about the documents that move between me and one counterpart. name: how I call them here */
    function docLines(t, name, max) {
      var out = t.out.slice(0, max || 2).map(function (d) { return 'the ' + L(d); }), inn = t.inn.slice(0, max || 2).map(function (d) { return 'the ' + L(d); });
      var lines = [];
      if (out.length && inn.length) lines.push(V.pick('docboth', ['I send ' + name + ' ' + list(out) + ', and I get ' + list(inn) + ' back.', 'From me ' + name + ' gets ' + list(out) + '. Coming the other way: ' + list(inn) + '.', 'I hand ' + name + ' ' + list(out) + ', and I get ' + list(inn) + ' in return.']));
      else if (out.length) lines.push(V.pick('docout', ['I send ' + name + ' ' + list(out) + '.', 'What goes from me to ' + name + ' is ' + list(out) + '.', 'From my side, ' + name + ' gets ' + list(out) + '.']));
      else if (inn.length) lines.push(V.pick('docin', [uc1(name) + ' sends me ' + list(inn) + '.', 'What I get from ' + name + ' is ' + list(inn) + '.', 'From ' + name + ' I receive ' + list(inn) + '.']));
      var main = t.out[0] || t.inn[0];
      if (main && t.what[main]) lines.push(whatLine(main, t.what[main]));
      return lines;
    }

    /* ---- the stops of the tour ---- */
    var places = { peer: null, lead: null, room: null };
    var onFloor = function (q) { return q && q.floor === person.floor && q.id !== person.id; };
    var peerT = null, peer = null, peerFar = null;
    inside.some(function (t) { var h = holder(t.ref); if (onFloor(h)) { peerT = t; peer = h; return true; } if (!peerFar && h) peerFar = { t: t, p: h }; return false; });
    var visitorT = null, visitor = null;
    if (outside.length && (!inside.length || outside[0].n > inside[0].n)) {
      var sh = world.stakeholderById && world.stakeholderById[outside[0].ref];
      var here = sh ? sh.visitorIds.filter(function (id) { return P[id] && P[id].floor === person.floor; }) : [];
      if (here.length) { visitorT = outside[0]; visitor = P[here[0]]; }
    }
    if (!peer && !visitor) {   // nobody to trade paper with on this floor: the nearest teammate will do
      var mates = (floor ? floor.staff : []).map(function (id) { return P[id]; }).filter(function (q) { return onFloor(q) && q.managerId === person.managerId && (!mgr || q.id !== mgr.id); });
      if (mates.length) peer = mates[(person.seed || 0) % mates.length];
    }
    var teamHere = reports.filter(onFloor), lead = null, leadKind = '';
    if (teamHere.length) { lead = teamHere.filter(function (q) { return !peer || q.id !== peer.id; })[0] || null; leadKind = lead ? 'team' : ''; }
    if (!lead && mgr && onFloor(mgr) && (!peer || peer.id !== mgr.id)) { lead = mgr; leadKind = 'mgr'; }
    places.peer = visitor ? visitor.id : peer ? peer.id : null;
    places.lead = lead ? lead.id : null;

    /* ---- building blocks ---- */
    function topic(id, label, kicker) { return { id: id, label: label, kicker: kicker, auto: [], ask: [], beats: [], resume: '', sections: {} }; }
    function B(text, o) {
      var parts = pack(clean(text), 210), out = [];
      parts.forEach(function (t, i) {
        var b = { text: t };
        if (o) for (var k in o) b[k] = o[k];
        if (i > 0 && b.walk) b.walk = false;
        out.push(b);
      });
      return out;
    }
    function add(t, text, o) { if (!text) return; B(text, o).forEach(function (b) { if (b.sec && t.sections[b.sec] == null) t.sections[b.sec] = t.beats.length; t.beats.push(b); }); }
    function opener(t, auto, ask) { t.auto = auto ? B(auto) : []; t.ask = ask ? B(ask) : []; }

    var T = {}, saidBasis = {}, nBasis = 0;
    var shortTitle = ((org.execs || []).filter(function (e) { return e.id === person.roleId; })[0] || {}).short || '';
    var senior = person.level === 'exec' || person.level === 'director';

    /* =============================== intro =============================== */
    (function () {
      var t = (T.intro = topic('intro', 'Who are you?', 'Introduction'));
      var hello = person.level === 'intern'
        ? V.pick('hi', ['Hi, I am ' + first + '. I am still learning this job myself, so you get the honest version.', 'Hello, I am ' + first + '. You picked the trainee to shadow, so you will see the job the way a beginner does.'])
        : senior
          ? V.pick('hi', ['Welcome. I am ' + person.name + '.', 'Good to meet you. I am ' + person.name + '.', 'Come in. I am ' + person.name + ', and for a while my job is yours to watch.'])
          : V.pick('hi', ['Hi, I am ' + first + '. So you are my shadow today.', 'Hello, I am ' + person.name + '. I hear you are following me around for a while.', 'Welcome. I am ' + first + '. Stay close and I will show you the job from the inside.', 'Good, you found me. I am ' + first + '.', 'Hi there, I am ' + first + '. Ask me anything while we go.']);
      var role = roleCount === 1
        ? (person.isExec ? 'I am the ' + title + ' of ' + company + '.' : V.pick('role1', ['I am the ' + title + ' here at ' + company + '.', 'My title is ' + title + ', and I am the only one here at ' + company + '.']))
        : V.pick('role', ['I am ' + art(title) + ' ' + title + ' here at ' + company + '.', 'I work at ' + company + ' as ' + art(title) + ' ' + title + '.', 'My title is ' + title + '. There are ' + num(roleCount) + ' of us at ' + company + '.']);
      add(t, hello + ' ' + role);
      if (person.about) add(t, sent(person.about));
      else {
        var ts = tasks(3, 150);
        if (ts.length) add(t, V.pick('about0', ['In practice that means ' + list(ts) + '.', 'On a normal day you will find me ' + list(ts.slice(0, 2).concat(ts[2] ? ['or ' + ts[2]] : [])).replace(/ and or /, ' or ') + '.', 'What that looks like: ' + list(ts) + '.']));
      }
      if (dept.name && dept.purpose) add(t, V.pick('dept', [
        'I work in ' + theDept(dept.name) + ', the part of ' + company + ' that ' + lcv(sent(dept.purpose)),
        'My department is ' + theDept(dept.name) + '. It is the team that ' + lcv(sent(dept.purpose)),
        uc1(theDept(dept.name)) + ' is where I belong. This is the department that ' + lcv(sent(dept.purpose))]));
      if (person.isExec) {
        var mine = (world.depts || []).filter(function (d) { return d.exec === person.roleId && d.id !== person.deptId; }).map(function (d) { return d.name; });
        if (mine.length === 1) add(t, V.pick('exd1', [uc1(theDept(mine[0])) + ' reports to me.', 'One department reports to me: ' + mine[0] + '.']));
        else if (mine.length > 1) add(t, uc1(num(mine.length)) + ' departments report to me: ' + list(mine) + '.');
      }
      var m = mgr
        ? V.pick('mgr', ['I report to ' + mgr.name + ', ' + titled(mgr) + '.', 'My manager is ' + mgr.name + ', ' + titled(mgr) + '.', 'The person above me is ' + mgr.name + ', ' + titled(mgr) + '.'])
        : V.pick('top', ['I am at the top of the chart, so there is nobody above me in this building.', 'Nobody in this building is above me. Whatever goes wrong here ends up on my desk.']);
      var r, n = reports.length, total = 0;
      (function count(list0) { list0.forEach(function (q) { total++; count((q.reports || []).map(function (id) { return P[id]; }).filter(Boolean)); }); })(reports);
      if (!n) r = V.pick('rep0', ['Nobody reports to me. What I answer for is my own work.', 'I have no team of my own. I answer for what leaves my hands.', 'No one reports to me, so the only work I answer for is mine.']);
      else if (n === 1) r = 'One person reports to me: ' + reports[0].name + ', ' + (world.roles[reports[0].roleId].people.length === 1 ? 'our' : art(reports[0].title)) + ' ' + reports[0].title + '.';
      else {
        var by = {}, keys = [];
        reports.forEach(function (q) { if (!by[q.title]) { by[q.title] = 0; keys.push(q.title); } by[q.title]++; });
        keys.sort(function (a, b) { return by[b] - by[a]; });
        if (keys.length === 1) r = uc1(num(n)) + ' people report to me directly, all of them as ' + keys[0] + '.';
        else {
          var shown = keys.slice(0, 3).map(function (k) { return num(by[k]) + ' as ' + k; }), restN = keys.slice(3).reduce(function (a, k) { return a + by[k]; }, 0);
          r = uc1(num(n)) + ' people report to me directly: ' + list(shown.concat(restN ? [restN === 1 ? 'one in another role' : num(restN) + ' in other roles'] : [])) + '.';
        }
        if (total > n + 2) r += ' ' + V.pick('reptot', ['Counting their teams, I am responsible for ' + total + ' people.', 'With the people under them, that makes ' + total + '.']);
      }
      add(t, m + ' ' + r);
      if (person.isYou) add(t, V.pick('you', ['I hear this is the seat you are heading for. Then watch closely, the details matter.', 'They tell me you are aiming for this very seat. Good. Then you should see all of it.']));
      t.resume = 'So, as I was saying about who I am.';
    })();

    /* =============================== tour =============================== */
    (function () {
      var t = (T.tour = topic('tour', 'Show me around', 'Tour'));
      opener(t,
        V.pick('tourA', ['Before we sit down, let me show you around.', 'Come on, I will walk you around first.', 'Let me show you the floor before we sit down.']),
        V.pick('tourQ', ['Sure, let me show you around.', 'Good idea. Come with me.', 'A tour it is. Follow me.']));
      if (floor) {
        var others = floor.deptIds.filter(function (id) { return id !== person.deptId; }).map(function (id) { return world.deptById[id].name; });
        var fw = floorWords(person.floor);
        add(t, world.floors.length === 1
          ? V.pick('fl1', ['The whole company fits on this one floor.', 'There is only this one floor, so you will meet everybody sooner or later.'])
          : others.length ? 'This is ' + fw + '. ' + V.pick('fl2', ['We share it with ' + list(others) + '.', uc1(dept.name) + ' shares it with ' + list(others) + '.'])
            : 'This is ' + fw + V.pick('fl3', ['. ' + uc1(theDept(dept.name)) + ' has it to itself.', ', and all of it belongs to ' + theDept(dept.name) + '.']), { at: 'desk' });
      }
      /* stop 1: the counterpart */
      if (visitor) {
        add(t, V.pick('vw', ['Most of my documents go to someone outside the company, and one of them happens to be here today.', 'The party I trade the most documents with is not an employee at all. Come, one of them is visiting.']), { at: 'peer', walk: true });
        add(t, 'This is ' + visitor.name + ', ' + art(lowerName(visitor.title)) + ' ' + lowerName(visitor.title) + ', here on a visit.', { at: 'peer' });
        docLines(visitorT, 'the ' + visitorT.who.name).forEach(function (l) { add(t, l, { at: 'peer' }); });
      } else if (peer && peerT) {
        add(t, V.pick('pw', ['First, someone you should meet.', 'First stop: ' + peer.first + '.', 'Let me start with ' + peer.first + '.']), { at: 'peer', walk: true });
        var topPeer = inside[0] === peerT || inside[0].n === peerT.n;
        var pUnique = world.roles[peer.roleId].people.length === 1, pIs = mgr && peer.id === mgr.id ? 'mgr' : reports.indexOf(peer) >= 0 ? 'rep' : '';
        var pDept = peer.deptId !== person.deptId && world.deptById[peer.deptId] ? ' from ' + world.deptById[peer.deptId].name : '';
        add(t, pIs === 'mgr' ? 'This is ' + peer.name + ', ' + titled(peer) + ' and my manager. ' + (topPeer ? V.pick('pm', ['More documents move between the two of us than between me and anyone else.', 'No other desk trades as many documents with mine.']) : 'A good share of my documents goes across this desk.')
          : pUnique ? 'This is ' + peer.name + ', our ' + peer.title + pDept + '. ' + (topPeer ? V.pick('pu', ['More of my documents go through ' + peer.first + ' than through anyone else here.', 'Nobody on this floor trades more documents with me.']) : 'A good share of my documents goes through ' + peer.first + '.')
            : 'This is ' + peer.name + pDept + '. ' + peer.first + ' is ' + art(peer.title) + ' ' + peer.title + (pIs === 'rep' ? ' on my team' : '') + ', ' + (topPeer ? V.pick('pr', ['the role I trade the most documents with.', 'and no role sends me more documents or gets more from me.']) : 'a role I trade documents with all the time.'), { at: 'peer' });
        docLines(peerT, peer.first).forEach(function (l) { add(t, l, { at: 'peer' }); });
      } else if (peer) {
        add(t, V.pick('pw0', ['First, someone you should meet.', 'Let me start with ' + peer.first + '.']), { at: 'peer', walk: true });
        add(t, 'This is ' + peer.name + ', ' + (world.roles[peer.roleId].people.length === 1 ? 'our' : art(peer.title)) + ' ' + peer.title + '. ' + V.pick('mate', ['We are on the same team, so ' + peer.first + ' is the first person I ask when I am stuck.', 'We work side by side most days.']), { at: 'peer' });
      } else if (peerFar) {
        add(t, 'The person I trade the most documents with is not on this floor: ' + peerFar.p.name + ', ' + (world.roles[peerFar.p.roleId].people.length === 1 ? 'our' : art(peerFar.p.title)) + ' ' + peerFar.p.title + (peerFar.p.floor >= 0 ? ', up on ' + floorWords(peerFar.p.floor).replace(/^the /, 'the ') : '') + '.');
        docLines(peerFar.t, peerFar.p.first, 1).forEach(function (l) { add(t, l); });
      }
      /* stop 2: my team or my manager */
      if (lead && leadKind === 'team') {
        add(t, V.pick('lw', ['Now my team.', 'Next, the people who report to me.']), { at: 'lead', walk: true });
        add(t, 'This is ' + lead.name + ', ' + (world.roles[lead.roleId].people.length === 1 ? 'our' : art(lead.title)) + ' ' + lead.title + '. ' + (reports.length === 1 ? lead.first + ' is the one person who reports to me.' : lead.first + ' is one of the ' + num(reports.length) + ' people who report to me.'), { at: 'lead' });
      } else if (lead) {
        add(t, V.pick('mw', ['Now my manager.', 'Next, the person I report to.']), { at: 'lead', walk: true });
        add(t, 'This is ' + lead.name + ', ' + titled(lead) + '. ' + V.pick('ma', ['When I need a decision that is above my level, ' + lead.first + ' is who I ask.', 'Everything I cannot decide alone goes to ' + lead.first + '.']), { at: 'lead' });
      } else if (mgr && mgr.floor !== person.floor && mgr.floor >= 0) {
        add(t, 'My manager, ' + mgr.name + ', sits on ' + floorWords(mgr.floor) + ', so we will skip that walk.');
      }
      /* stop 3: the meeting room */
      var meets = (dept.meetings || []).map(function (m) { return 'the ' + L(m); });
      places.room = 0;
      var roomIntro = V.pick('rw', ['One more stop: the meeting room.', 'Last stop, the room where we meet.']);
      add(t, roomIntro, { at: 'room', walk: true });
      add(t, '{room}. ' + (meets.length ? 'We meet here for ' + list(meets.slice(0, 2)) + '.' : 'If you cannot find me at my place, look here.'), { at: 'room', room: true });
      if (meets.length > 2) add(t, uc1(list(meets.slice(2, 4))) + ' ' + (meets.slice(2, 4).length > 1 ? 'happen' : 'happens') + ' here too.', { at: 'room' });
      t.noRoom = meets.length ? 'Our fixed meetings are ' + list(meets.slice(0, 4)) + '.' : '';
      add(t, V.pick('bw', ['That is the tour. Back to my place.', 'Now you have seen the floor. Let us go back.']), { at: 'desk', walk: true });
      add(t, V.pick('home', ['And this is where I work. Most of my day happens right here.', 'Here we are again. This is my place.']), { at: 'desk' });
      t.resume = V.pick('tourR', ['Right, I was showing you around.', 'Now, back to the tour.']);
    })();

    /* =============================== laptop =============================== */
    (function () {
      var t = (T.laptop = topic('laptop', 'Show me your screen', 'The screen'));
      opener(t,
        V.pick('lapA', ['Sit down with me. I will show you what is on my screen.', 'Pull up a chair. Time to look at my screen.', 'Now the part you came for: my screen.']),
        V.pick('lapQ', ['My screen? Sure, sit down.', 'Of course. Pull up a chair.']));
      var tl = (person.tools || []).filter(Boolean);
      if (tl.length > 1) {
        add(t, V.pick('tools', [uc1(num(tl.length)) + ' things are open all day: ' + list(tl) + '.', 'This is what I keep open: ' + list(tl) + '.', 'On my screen all day: ' + list(tl) + '.']), { at: 'laptop' });
        add(t, V.pick('tool1', ['The one I spend most of my day in is ' + theTool(tl[0]) + '.', 'If you watched me for a week, you would mostly see ' + theTool(tl[0]) + '.']), { at: 'laptop' });
      } else if (tl.length === 1) add(t, 'One thing is open all day: ' + theTool(tl[0]) + '.', { at: 'laptop' });
      else add(t, V.pick('tool0', ['Everything I do passes through this screen sooner or later.', 'Whatever I do, it ends up on this screen at some point.']), { at: 'laptop' });
      add(t, wfs.length > 1 ? 'I take part in ' + num(wfs.length) + ' of the workflows mapped in this building.'
        : wfs.length === 1 ? 'I take part in one of the workflows mapped in this building.'
          : 'None of the mapped workflows runs through my hands, so I will tell you about my day instead.', { at: 'laptop' });
      t.resume = 'Back to my screen.';
    })();

    /* =============================== one topic per workflow =============================== */
    wfs.forEach(function (w, wi) {
      var wf = w.wf, t = (T['wf:' + w.id] = topic('wf:' + w.id, w.name, w.name));
      t.wfId = w.id;
      var subj = w.rel === 'mine' ? 'I' : w.rel === 'ours' || w.rel === 'near' ? 'we' : 'they';
      opener(t,
        wi === 0 ? (w.rel === 'mine' ? V.pick('wfA0', ['Let me pull up the one that costs me the most time: ' + w.label + '.', 'I will start with my biggest time sink: ' + w.label + '.', 'First the heavy one: ' + w.label + '.'])
          : w.rel === 'theirs' ? V.pick('wfA0t', ['Let me pull up one that crosses my desk: ' + w.label + '.', 'I will start with a workflow I only touch: ' + w.label + '.'])
            : w.rel === 'oversee' ? V.pick('wfA0v', ['Let me pull up the one that costs my people the most time: ' + w.label + '.', 'I will start with the heaviest workflow I answer for: ' + w.label + '.'])
              : V.pick('wfA0o', ['Let me pull up the one that costs my department the most time: ' + w.label + '.', 'I will start with the heaviest workflow in my department: ' + w.label + '.', 'First the heavy one around here: ' + w.label + '.']))
          : V.pick('wfA', ['Here is another one: ' + w.label + '.', 'Next on my screen: ' + w.label + '.', 'There is one more you should see: ' + w.label + '.', 'Back to the screen. This one is ' + w.label + '.']),
        V.pick('wfQ', ['Sure. ' + uc1(w.label) + '.', uc1(w.label) + '. Good one to ask about.', 'Let me pull it up: ' + w.label + '.']));
      var lap = function (mode, step) { return { at: 'laptop', lap: { wfId: w.id, mode: mode, step: step } }; };
      function meta(sec, mode, step, extra) { var o = lap(mode, step); o.sec = sec; if (extra) for (var k in extra) o[k] = extra[k]; return o; }

      /* whose work it is, and what starts it */
      var relLine = w.rel === 'mine' ? V.pick('relm', ['This one is my own work. I do the steps myself.', 'I do this one myself, so I know every step.', 'This is work I do myself, start to finish.', 'Another one that is mine from the first step to the last.'])
        : w.rel === 'ours' ? V.pick('relo', ['It belongs to my department, and I am one link in it.', 'It runs through my department. I handle one part of it.', 'We run this one as a team, and a piece of it is mine.', 'This is department work, and I have a hand in it.'])
          : w.rel === 'near' ? V.pick('reln', ['I am not the one doing the steps, but it runs right next to me.', 'It is not my own work, but it happens in my department and I see it up close.', 'My colleagues do this one. I watch it happen every day.', 'Not my steps, but my department, so I know it well.'])
            : w.rel === 'oversee' ? V.pick('relv', ['It runs in ' + theDept(w.deptName) + ', which reports to me. I do not do the steps. I answer for the result.', 'This one lives in ' + theDept(w.deptName) + '. My people do the work and I carry the outcome.', 'It belongs to ' + theDept(w.deptName) + ', one of my departments. I see the result, not the steps.', uc1(theDept(w.deptName)) + ' runs it for me. What reaches my desk is the outcome.'])
              : V.pick('relt', ['It is run by ' + theDept(w.deptName) + ', not by us. I come into it at one point.', 'This one belongs to ' + theDept(w.deptName) + '. I touch it at one point.', 'The work is done in ' + theDept(w.deptName) + '. One document of it crosses my desk.', uc1(theDept(w.deptName)) + ' runs this one. I only see a corner of it.', 'This is not our work. It belongs to ' + theDept(w.deptName) + ', and I meet it in passing.', 'Credit for this one goes to ' + theDept(w.deptName) + '. I am on the edge of it.']);
      var trig = noEnd(wf.trigger), trigLine = '';
      if (trig) trigLine = /^(A|An|The)\s/.test(trig) && trig.indexOf(':') < 0 && trig.indexOf('. ') < 0
        ? V.pick('trig', ['It starts when ', 'It begins when ', 'It kicks off when ', 'The starting point is always the same: ', 'It gets going when ']) + lcv(trig) + '.'
        : V.pick('trig2', ['Here is what sets it off. ', 'It always starts the same way. ', 'The trigger is simple. ', 'You can tell when it is about to start. ']) + sent(trig);
      add(t, relLine + ' ' + trigLine, meta('start', 'manual', -1));

      /* the documents that pass through my hands */
      var nMan = ((wf.manual && wf.manual.steps) || []).length, nAi = ((wf.ai && wf.ai.steps) || []).length;
      function paper(at) {
        if (!w.flows.length) return;
        var ins = w.flows.filter(function (f) { return !f.out; }), outs = w.flows.filter(function (f) { return f.out; }), parts = [];
        if (ins.length) parts.push(uc1(ins[0].who.subj || ins[0].who.text) + ' sends me the ' + L(ins[0].doc));
        if (outs.length) parts.push('I send the ' + L(outs[0].doc) + ' to ' + outs[0].who.text);
        var lead = w.rel === 'theirs' || w.rel === 'oversee' ? V.pick('pap1', ['Here is where I come in. ', 'My part is this. ', 'This is the point where it reaches me. ', 'What I see of it is one exchange. ', 'It touches my desk like this. ', 'My share of it is small. ']) : V.pick('pap2', ['On paper, my part looks like this. ', 'Here is the paperwork that passes through my hands. ', 'Now the documents. ', 'A word on the paper trail. ', 'As for what crosses my desk: ', 'The documents tell the same story. ']);
        add(t, lead + parts.join(', and ') + '.', meta('paper', 'manual', at));
        var f0 = ins[0] || outs[0];
        add(t, whatLine(f0.doc, f0.what), meta('paper', 'manual', at));
        var more = w.flows.filter(function (f) { return f !== ins[0] && f !== outs[0]; }).slice(0, 2);
        if (more.length) add(t, more.map(function (f, k) { return f.out ? (k ? 'And the ' : 'The ') + L(f.doc) + ' goes from me to ' + f.who.text + '.' : uc1(f.who.subj || f.who.text) + ' also sends me the ' + L(f.doc) + '.'; }).join(' '), meta('paper', 'manual', at));
      }
      if (w.rel === 'theirs' || w.rel === 'oversee') paper(-1);

      /* by hand, one beat per step */
      var steps = (wf.manual && wf.manual.steps) || [], roleWords = {};
      (org.departments || []).forEach(function (d) { roleWords[d.name.split(/[\s,]/)[0].toLowerCase()] = 1; });
      steps.forEach(function (raw, i) {
        var s = noEnd(raw), firstWord = s.split(/[\s,]/)[0], second = (s.split(/\s+/)[1] || '');
        var subjIn = stepSubject(s);
        var clause = STEP_PREP.test(s) || (subjIn && (roleWords[firstWord.toLowerCase()] || Object.keys(world.roles).some(function (id) { return nameFits(subjIn, world.roles[id].title); })) && !/^(the|a|an|all|any|each|every|new|open|missing)$/i.test(second));
        var line;
        if (clause) {
          var body = STEP_PREP.test(s) ? lcv(s) : s;
          line = i === 0 ? V.pick('m0', ['Done by hand, it goes like this. ', 'Here is the manual way. ', 'By hand, step by step. ', 'Let me go through it the way it is done by hand. ', 'This is how it runs without any AI. ', 'The manual version comes first. ', 'Without AI, the steps are these. ']) + uc1(body) + '.'
            : body.indexOf(':') >= 0 ? V.pick('mc2', ['Then comes this. ', 'Next step. ']) + uc1(body) + '.'
              : i === steps.length - 1 ? 'And finally: ' + body + '.' : V.pick('mc', ['Then this: ', 'Next: ', 'After that: ']) + body + '.';
        } else {
          var act = subj + ' ' + lcv(s);
          line = i === 0 ? V.pick('m0', ['Done by hand, it goes like this. ', 'Here is the manual way. ', 'By hand, step by step. ', 'Let me go through it the way it is done by hand. ', 'This is how it runs without any AI. ', 'The manual version comes first. ', 'Without AI, the steps are these. ']) + 'First ' + act + '.'
            : i === steps.length - 1 && steps.length > 2 ? V.pick('ml', ['Finally ', 'And at the end ', 'Last of all, ']) + act + '.'
              : V.pick('mm', ['Then ', 'Next ', 'After that ', 'Once that is done, ']) + act + '.';
        }
        add(t, line, meta('manual', 'manual', i, { n: i + 1, of: steps.length }));
      });
      var mt = wf.manual && wf.manual.time, at = wf.ai && wf.ai.time, per = (mt && mt.per) || (at && at.per) || '';
      if (mt && timeWords(mt)) add(t, V.pick('mt', ['Altogether it comes to about ' + timeWords(mt) + (per ? ' per ' + per : '') + '.', 'All of that takes about ' + timeWords(mt) + (per ? ' per ' + per : '') + '.', 'By hand that adds up to about ' + timeWords(mt) + (per ? ' per ' + per : '') + '.', 'Count about ' + timeWords(mt) + (per ? ' per ' + per : '') + ' when it is done by hand.']), meta('manual', 'manual', nMan));
      if (w.rel !== 'theirs' && w.rel !== 'oversee') paper(nMan);

      /* where it hurts */
      if (wf.manual && wf.manual.pain) add(t, V.pick('pain', ['Here is where it hurts. ', 'And this is the sore spot. ', 'This is the part that wears people down. ', 'What goes wrong with it? ', 'The weak point is easy to name. ', 'Now the trouble with it. ', 'Why is that a problem? ']) + sent(wf.manual.pain), meta('pain', 'manual', nMan));

      /* with AI, one beat per step */
      var ai = wf.ai || {}, aiSteps = ai.steps || [];
      if (ai.summary || aiSteps.length) add(t, V.pick('ai0', ['Now the same work with AI. ', 'Now look at it with AI in the loop. ', 'Here is how it goes with AI. ', 'And now the version with AI. ', 'Switch to the AI way. ', 'With AI the picture changes. ', 'Compare that with the AI version. ']) + sent(ai.summary || ''), meta('ai', 'ai', -1));
      var prev = '';
      aiSteps.forEach(function (s, i) {
        var human = s.by === 'human', txt = noEnd(s.text), who = stepSubject(txt), mineStep = human && (nameFits(who, title) || (shortTitle && (' ' + who + ' ').indexOf(' ' + shortTitle + ' ') >= 0));
        var lead = !human
          ? (i === 0 ? V.pick('a0', ['The AI goes first: ', 'It opens with the machine: ', 'Step one is automatic: '])
            : prev === 'human' ? V.pick('ab', ['Back to the AI: ', 'Then the machine again: '])
              : V.pick('an', ['Still automatic: ', 'Also the AI: ', 'No person needed here either: ', 'The machine keeps going: ']))
          : mineStep ? V.pick('hm', ['This part stays with me: ', 'Here I come back in: ', 'This is still my call: '])
            : prev === 'human' ? V.pick('hh', ['And so does this: ', 'One more step for a person: '])
              : V.pick('hn', ['Here a person takes over: ', 'This part stays human: ', 'A person still does this: ']);
        add(t, (txt.indexOf(':') >= 0 ? lead.replace(/:\s*$/, '. ') : lead) + txt + '.', meta('ai', 'ai', i, { n: i + 1, of: aiSteps.length, by: human ? 'human' : 'ai' }));
        prev = human ? 'human' : 'ai';
      });
      if (mt && at && timeWords(mt) && timeWords(at)) add(t, V.pick('at', ['By hand it was about ' + timeWords(mt) + (per ? ' per ' + per : '') + '. With AI it is about ' + timeWords(at) + '.', 'So instead of about ' + timeWords(mt) + (per ? ' per ' + per : '') + ', it takes about ' + timeWords(at) + '.']), meta('ai', 'ai', nAi));
      var sv = wf.saving || {}, wk = weekPhrase(sv.perWeek), amt = weekAmount(sv.perWeek);
      if (sv.pct || wk) {
        var s1 = sv.pct ? V.pick('sv', ['That is ' + sv.pct + ' percent less time.', 'A cut of ' + sv.pct + ' percent.', 'So ' + sv.pct + ' percent of the time goes away.', 'The time drops by ' + sv.pct + ' percent.']) : '';
        var s2 = !wk ? '' : w.rel === 'mine' && amt ? V.pick('svm', ['For me it would mean ' + amt + ' back.', 'I would get ' + amt + ' back.']) : V.pick('svo', ['It gives back ' + wk + '.', 'In hours: ' + wk + '.', 'That frees ' + wk + '.', 'The gain is ' + wk + '.']);
        add(t, (s1 + ' ' + s2).replace(/^\s+/, ''), meta('ai', 'ai', nAi));
      }
      var tl = (ai.tools || []).filter(Boolean);
      if (tl.length) add(t, V.pick('tl', ['If you want names, the tools for this are ', 'The tools that do this today: ', 'In practice that means tools like ', 'Products that do this: ', 'On the market for this: ']) + list(tl) + '.', meta('ai', 'ai', nAi));
      var basis = String(wf.basis || '').replace(/^\s*Estimate\.\s*/i, '');
      var basisNew = basis && !saidBasis[basis]; saidBasis[basis] = 1;
      if (wf.basis) add(t, (nBasis++ ? V.pick('bs2', ['Again, estimates. ', 'Same caveat as before: these are estimates. ', 'Estimates again, not measurements. ', 'As before, read the numbers as estimates. ', 'The usual warning applies. These are estimates. ', 'And once more, nobody measured this here. ']) : V.pick('bs', ['Treat those numbers as an estimate. ', 'One caveat: the numbers are an estimate. ', 'These figures are estimates, not measurements. ', 'A word of caution on the numbers. They are estimates. ', 'None of this was measured here. It is an estimate. '])) + (basisNew && basis.length <= 200 ? sent(basis) : ''), meta('ai', 'ai', nAi));
      t.resume = 'Back to ' + w.label + '.';
    });

    /* =============================== the list of workflows =============================== */
    (function () {
      var t = (T.workflows = topic('workflows', 'Explain a workflow', 'Workflows'));
      var names = wfs.slice(0, 4).map(function (w) { return w.label; });
      if (wfs.length > 1) {
        add(t, V.pick('wl', ['Happy to. I take part in ' + num(wfs.length) + ' of the workflows mapped here.', 'Gladly. There are ' + num(wfs.length) + ' I can walk you through.']));
        add(t, V.pick('wl1', ['The heaviest is ', 'The one that costs the most time is ']) + names[0] + '. Then comes ' + names[1] + '.' + (names[2] ? ' After that, ' + names[2] + '.' : '') + (wfs.length > 3 ? ' And ' + num(wfs.length - 3) + ' more.' : ''));
        add(t, V.pick('wl2', ['Tell me which one, or I will start with the one that costs the most time.', 'Which one? If you do not mind, I will start with the biggest time sink.']));
      } else if (wfs.length === 1) add(t, 'There is one workflow I can walk you through: ' + names[0] + '.');
      else add(t, 'None of the mapped workflows runs through my hands. Ask me about my day instead.');
      t.resume = '';
    })();

    /* =============================== my day =============================== */
    (function () {
      var t = (T.day = topic('day', 'Your day', 'My day'));
      opener(t,
        V.pick('dayA', ['Now let me walk you through a normal day.', 'So what does a whole day look like? Roughly this.', 'Let me take you through my day, start to finish.']),
        V.pick('dayQ', ['My day? Sure.', 'A normal day goes like this.', 'Glad you asked. Here is a normal day.']));
      var day = (person.day || []).filter(Boolean);
      if (day.length) day.forEach(function (d, i) { add(t, sent(d), { n: i + 1, of: day.length }); });
      else {
        var ts = tasks(4), forms = [function (x) { return 'Part of the day I am ' + x + '.'; }, function (x) { return 'Then there is ' + x + '.'; }, function (x) { return 'A good share of my time goes on ' + x + '.'; }, function (x) { return 'And somewhere in between I am ' + x + '.'; }];
        add(t, V.pick('day0', ['No two days are identical, but they are built from the same pieces.', 'My days do not follow a script, but the pieces repeat.']));
        ts.forEach(function (x, i) { add(t, forms[i % forms.length](x), { n: i + 1, of: ts.length }); });
        var ms = (dept.meetings || []).slice(0, 2).map(function (m) { return 'the ' + L(m); });
        if (ms.length) add(t, 'And there are the meetings: ' + list(ms) + '.');
      }
      var now = task(5 + v);
      if (now) add(t, V.pick('dayE', ['Right before you walked up, I was ' + now + '.', 'When you arrived I was in the middle of ' + now + '.', 'To give you an idea, just now I was ' + now + '.']));
      t.resume = 'Back to my day.';
    })();

    /* =============================== what slows me down =============================== */
    (function () {
      var t = (T.bottleneck = topic('bottleneck', 'What slows you down?', 'Bottleneck'));
      opener(t,
        V.pick('bnA', ['If you ask me what slows this job down most, I do not have to think long.', 'Now the honest part: what slows me down.', 'You should also hear what gets in my way.']),
        V.pick('bnQ', ['What slows me down? I do not have to think long.', 'Good question, and I have the answer ready.']));
      var top = wfs.filter(function (w) { return w.rel !== 'theirs'; }).slice().sort(function (a, b) { return b.hours - a.hours || b.pct - a.pct; })[0] || wfs[0];
      if (person.pain) add(t, sent(person.pain));
      else if (top) add(t, V.pick('bn0', ['It is the hand work in ' + top.label + '. Nothing else comes close.', 'One workflow, mostly: ' + top.label + '.', 'The answer is ' + top.label + ', and the part of it that is still done by hand.']));
      if (top) {
        var mt = top.wf.manual && top.wf.manual.time, wk = weekPhrase(top.wf.saving && top.wf.saving.perWeek);
        add(t, (person.pain ? (top.rel === 'mine' ? V.pick('bn1', ['The workflow with the most hours to win is ' + top.label + '.', 'If you count hours, the biggest prize is ' + top.label + '.']) : top.rel === 'oversee' || top.rel === 'theirs' ? 'Among the workflows I answer for, the most hours to win are in ' + top.label + '.' : V.pick('bn1o', ['In my department, the workflow with the most hours to win is ' + top.label + '.', 'Across my department, the biggest prize in hours is ' + top.label + '.'])) + ' ' : '') + (mt && timeWords(mt) ? 'By hand it takes about ' + timeWords(mt) + (mt.per ? ' per ' + mt.per : '') + '.' : ''));
        if (wk) add(t, V.pick('bn2', ['With AI that workflow gives back ' + wk + '.', 'Run it with AI and you win back ' + wk + '.']));
      }
      var firstAi = person.ai && person.ai.first ? noEnd(person.ai.first) : '';
      if (firstAi) add(t, V.pick('bn3', ['If I could hand one thing to a machine tomorrow, it would be this: ', 'What I would automate first: ', 'The first thing I would give away: ']) + L(firstAi) + '.');
      else if (top) {
        var tls = ((top.wf.ai && top.wf.ai.tools) || []).slice(0, 2);
        add(t, V.pick('bn3b', ['If I could hand one thing to a machine tomorrow, it would be that workflow.', 'That workflow is what I would automate first.']) + (tls.length ? ' The tools exist already, ' + list(tls) + ' for example.' : ''));
      }
      var hours = pot ? pot.hours : person.ai && typeof person.ai.hours === 'number' ? person.ai.hours : null;
      if (hours != null) {
        var share = Math.round(hours / WEEK * 100), known = person.ai && typeof person.ai.hours === 'number';
        add(t, known ? V.pick('bn4', ['All told, AI could take about ' + fmtNum(hours) + ' of my ' + WEEK + ' hours a week. That is ' + share + ' percent of my week.', 'Add it all up and AI could take about ' + hours + ' hours a week off me, which is ' + share + ' percent of my week.'])
          : 'For someone at my level, a fair guess is about ' + fmtNum(hours) + ' hours a week, or ' + share + ' percent of the week. That is an estimate, not a measurement.');
      }
      add(t, V.pick('bn5', ['So if you came here looking for a bottleneck, that is the one.', 'If you build AI for a living, that is where I would point you first.', 'That is where I would start, if it were up to me.']));
      t.resume = 'Back to what slows me down.';
    })();

    /* =============================== who I work with =============================== */
    (function () {
      var t = (T.people = topic('people', 'Who do you work with?', 'People'));
      opener(t,
        V.pick('ppA', ['You should also know who I depend on, and who depends on me.', 'Now the people. Nothing here gets done alone.', 'Let me tell you who my work passes through.']),
        V.pick('ppQ', ['Who do I work with? Let me count.', 'Good question. Nothing here gets done alone.']));
      var ins = inside.slice(0, 3), outs = outside.slice(0, 2);
      ins.forEach(function (c, i) {
        var h = holder(c.ref), unique = c.ent.people.length === 1, isMgr = h && mgr && h.id === mgr.id, mineRep = h && reports.indexOf(h) >= 0;
        var who = h ? h.name + ', ' + (isMgr ? 'my manager' : (unique ? 'our ' : art(c.ent.title) + ' ') + c.ent.title + (mineRep ? ' on my team' : inDept(c.ent))) : (unique ? 'our ' : art(c.ent.title) + ' ') + c.ent.title + inDept(c.ent);
        var call = h ? h.first : 'the ' + c.ent.title;
        add(t, (i === 0 ? V.pick('pp1', ['Inside the company, most of my documents go back and forth with ' + who + '.', 'Inside these walls, the busiest line runs between me and ' + who + '.'])
          : i === 1 ? V.pick('pp2', ['Then there is ' + who + '.', 'Second on the list: ' + who + '.']) : V.pick('pp3', ['And ' + who + '.', 'Third: ' + who + '.'])));
        docLines(c, call, i === 0 ? 2 : 1).slice(0, i === 0 ? 2 : 1).forEach(function (l) { add(t, l); });
      });
      if (!ins.length) add(t, mgr ? 'Inside the company my line is short: I take my work from ' + mgr.name + ', ' + titled(mgr) + ', and hand it back.' : 'Inside the company, everything reaches me through the people who report to me.');
      if (reports.length > 1) add(t, V.pick('ppr', ['Then there are the ' + num(reports.length) + ' people who report to me. Much of what I know reaches me through them.', 'And my own team, ' + num(reports.length) + ' people. A good part of my day is their questions.']));
      if (outs.length) {
        var kindWords = { customer: 'our customer', supplier: 'one of our suppliers', partner: 'a partner of ours', authority: 'an authority we answer to' };
        outs.forEach(function (c, i) {
          var sh = world.stakeholderById && world.stakeholderById[c.ref], kw = sh && kindWords[sh.kind] ? ', ' + kindWords[sh.kind] : '';
          add(t, i === 0 ? V.pick('po1', ['Outside the building I deal with ' + c.who.text + kw + '.', 'My line to the outside world is ' + c.who.text + kw + '.']) : 'And with ' + c.who.text + kw + '.');
          docLines(c, c.who.text, 1).slice(0, i === 0 ? 2 : 1).forEach(function (l) { add(t, l); });
        });
      } else add(t, V.pick('po0', ['No document of mine goes straight to anyone outside. It always passes through a colleague first.', 'On paper I never deal with outsiders directly. My documents go to colleagues, and they carry them on.']));
      t.resume = 'Back to the people I work with.';
    })();

    /* =============================== pay =============================== */
    (function () {
      var t = (T.pay = topic('pay', 'What does it pay?', 'Pay in Portugal'));
      opener(t,
        V.pick('payA', ['One thing nobody asks out loud: what this job pays.', 'You have not asked, but you are wondering what this job pays.']),
        V.pick('payQ', ['What does it pay? Fair question.', 'The pay. Sure, I will be straight with you.']));
      var sal = person.salary || (pot && pot.salary) || null, est = !person.salary;
      if (sal) {
        add(t, V.pick('pay1', ['In Portugal, ' + art(title) + ' ' + title + ' earns about ' + salaryWords(sal) + ' a year. That is gross base pay.', 'For ' + art(title) + ' ' + title + ' in Portugal, count about ' + salaryWords(sal) + ' a year in gross base pay.']));
        var m0 = Math.round(sal[0] / 14 / 50) * 50, m1 = Math.round(sal[1] / 14 / 50) * 50;
        add(t, 'Salaries here usually come in 14 payments, so that is roughly ' + euroFull(m0) + ' to ' + euroFull(m1) + ' a month before tax.');
        add(t, est ? 'I should say that is a typical range for my level, not a figure for my exact position.'
          : V.pick('pay3', ['It is an estimate for the Lisbon and Porto market, without bonus.', 'Take it as an estimate for Lisbon and Porto. Bonus is not in it.']));
        if (mgr && mgr.salary && mgr.title !== title) add(t, V.pick('pay4', ['For comparison, the level above me, ' + mgr.title + ', is at about ' + salaryWords(mgr.salary) + '.', 'One step up, ' + art(mgr.title) + ' ' + mgr.title + ' is at about ' + salaryWords(mgr.salary) + '.']));
      } else add(t, 'I do not have a figure for my position that I would trust, so I would rather not guess.');
      t.resume = 'Back to the pay.';
    })();

    /* =============================== what AI could take over =============================== */
    (function () {
      var t = (T.ai = topic('ai', 'What could AI take over?', 'AI and my week'));
      var hours = pot ? pot.hours : person.ai && typeof person.ai.hours === 'number' ? person.ai.hours : null;
      var known = person.ai && typeof person.ai.hours === 'number', share = hours != null ? Math.round(hours / WEEK * 100) : 0;
      opener(t,
        V.pick('aiA', ['You are probably wondering how much of this a machine could do.', 'Now the question everyone has: how much of my week could AI take over.']),
        share >= 28 ? V.pick('aiQ1', ['How much could AI take over? A lot, honestly.', 'More than I like to admit.']) : share <= 12 ? V.pick('aiQ2', ['Less than you might think.', 'Not as much as the headlines say.']) : V.pick('aiQ3', ['A fair share, but not the part that matters most.', 'Enough to change my week, not enough to replace it.']));
      if (hours != null) add(t, known ? V.pick('ai1', ['My estimate is about ' + fmtNum(hours) + ' hours of my ' + WEEK + '-hour week. That is ' + share + ' percent.', 'I put it at about ' + fmtNum(hours) + ' hours a week, which is ' + share + ' percent of my time.'])
        : 'I have no measured figure, so take the usual one for my level: about ' + fmtNum(hours) + ' hours a week, ' + share + ' percent of the time.');
      var firstAi = person.ai && person.ai.first ? noEnd(person.ai.first) : '';
      if (firstAi) add(t, V.pick('ai2', ['The first thing to go would be ', 'It would start with ']) + L(firstAi) + '.');
      var keep = null;
      wfs.some(function (w) { return ((w.wf.ai && w.wf.ai.steps) || []).some(function (s) { if (s.by === 'human' && (w.rel === 'mine' || w.rel === 'ours')) { keep = s.text; return true; } return false; }); });
      if (keep) add(t, V.pick('ai3', ['What stays with a person, for example: ', 'And what would stay human: ']) + noEnd(keep) + '.');
      if (pot && pot.valuePerPerson > 0) {
        add(t, V.pick('ai4', ['In money: an hour of my work costs the company about ' + euro(pot.hourly) + ' with social security, so those hours are worth about ' + euro(pot.valuePerPerson) + ' a year for one person.', 'Put a price on it. My hour costs the company about ' + euro(pot.hourly) + ' with social security, so that is about ' + euro(pot.valuePerPerson) + ' a year for one person in my seat.']));
        add(t, pot.headcount > 1 ? 'At its large size ' + company + ' has ' + pot.headcount + ' people in my role, so it adds up to about ' + euro(pot.value) + ' a year.'
          : 'I am the only one in this role, so that is the whole figure for ' + company + '.');
        add(t, V.pick('ai6', ['It is an estimate: hours a week, times ' + ((OS.Potential && OS.Potential.WEEKS) || 46) + ' working weeks, times the loaded cost of an hour.', 'All of it is an estimate, built from hours a week, ' + ((OS.Potential && OS.Potential.WEEKS) || 46) + ' working weeks and the loaded cost of an hour.']));
      }
      add(t, V.pick('ai7', ['None of that removes the job. It removes the part of it I like least.', 'It would not make the job disappear. It would give the hours back to the part that needs a person.']));
      t.resume = 'Back to AI and my week.';
    })();

    /* ---- the default path: what this person says when the player clicks nothing ---- */
    var wfKeys = wfs.map(function (w) { return 'wf:' + w.id; });
    var talk = ['day', 'bottleneck', 'people', 'ai', 'pay'], loop = ['tour', 'laptop'], i = 0;
    while (i < Math.max(wfKeys.length, talk.length)) { if (wfKeys[i]) loop.push(wfKeys[i]); if (talk[i]) loop.push(talk[i]); i++; }

    return {
      personId: person.id, orgId: org.id, roleId: person.roleId, name: person.name, first: first, title: title, level: person.level, visit: v,
      company: company, deptName: dept.name || '',
      salary: person.salary || (pot && pot.salary) || null, salaryEstimated: !person.salary,
      hours: pot ? pot.hours : person.ai && typeof person.ai.hours === 'number' ? person.ai.hours : null,
      value: pot ? pot.value : 0,
      workflows: wfs.map(function (w) { return { id: w.id, name: w.name, label: w.label, saves: w.saves, hours: w.hours, pct: w.pct, rel: w.rel }; }),
      topics: T, first0: 'intro', loop: loop, places: places,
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
        out.push('   ' + b.text + (tag ? '   {' + tag.replace(/^\s+/, '') + '}' : ''));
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
    if (ok && S === s && s.queue && s.queue[s.idx + 1]) hook('Voice', 'prepare', s.queue[s.idx + 1].text, { voice: s.p.voice, seed: s.p.seed, rate: rate });   // the line after this one is made while this one is said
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
  function openLaptop(beat) {
    var s = S; if (!s || s.lapOpen || !s.lapWanted) return;
    if (has('Render', 'moving') && OS.Render.moving()) s.deskPending = true; else hook('Cam', 'deskView', s.id);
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
    if (s.deskPending && s.lapOpen && !OS.Render.moving()) { s.deskPending = false; hook('Cam', 'deskView', s.id); }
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
    if (p.tools && p.tools.length) L.push('On their screen: ' + p.tools.join(', ') + '.');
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
    ui.root.classList.toggle('is-min', on); ui.dock.classList.toggle('is-min', on);
    var label = on ? 'Show the words, the topics and the facts' : 'Fold the conversation away';
    ui.min.setAttribute('aria-expanded', on ? 'false' : 'true'); ui.min.setAttribute('aria-label', label); ui.min.title = label;
    ui.minIco.innerHTML = icon(on ? 'chevUp' : 'chevDown', 16);
    if (keep) storeSet('shadow.min', on ? 1 : 0);
    layoutSoon();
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
      h += '<button type="button" class="sh-chip" data-sh="topic" data-id="' + id + '"' + (on ? ' aria-current="true"' : '') + '><span>' + esc(MAIN_LABEL[id] || sc.topics[id].label) + '</span></button>';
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
    var hx = null, hy = null, seen = true;
    if (!hidden) {
      if (has('Sim', 'pos') && has('Render', 'project')) {
        var p = null; try { p = OS.Sim.pos(s.id); } catch (e) { p = null; }
        if (!p || p.vis === false) seen = false;
        else {
          proj.vis = true;
          /* the top of the head, as js/render.js places the name label there; the bubble sits just above that label */
          var en = OS.Sim.ents && OS.Sim.ents[s.id], pose = en && en.pose, up = pose === 'lie' ? ((en && en.lieH) || 0.6) + 0.5 : pose === 'sit' ? ((en && en.seatH) || 0.46) + 1.0 : 1.82;
          var ok; try { ok = OS.Render.project(p.x, p.y + up, p.z, proj); } catch (e2) { ok = false; }
          if (ok === false || proj.vis === false || !isFinite(proj.x) || !isFinite(proj.y)) seen = false; else { hx = proj.x; hy = proj.y - 24; }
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
