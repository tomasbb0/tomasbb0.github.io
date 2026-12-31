/* Cutaway, map your own company (beta): the data.
   One plain object per company, pure functions around it, no page and no network. Works in node.
   Everything a visitor types is text and stays text: it is cleaned here and escaped where it is shown.

   company = { v, id, kind: 'map' | 'part', sample, name, sector, about, size, floors, topKey, meKey, aiKey, at,
     teams:   { key: { key, name, kind, floor, size, at } },
     people:  { key: { key, name, title, level, email, team, boss, status: 'named' | 'asked' | 'done', about, day[], tools[], pain, hands, voice: 'f' | 'm' | null, at } },
     outside: { key: { key, name, kind, about, at } },
     flows:   { key: { key, owner, name, trigger, times, per, minutes, steps: [{ text, tool, kind, min }], pain,
                       gets: [{ key, doc, from, what }], gives: [{ key, doc, to, what }], ai: { state, note, hours }, at } },
     confirms: { key of a get or give: { yes, by, at } } }
   `at` is when an entry was last changed (milliseconds): the newer answer wins when parts are put together.
   Everything hangs on OS.MapCo. Files: model.js (this), rules.js (AI potential), world.js (into the simulator),
   sample.js (the made-up company), js/ui/mapco.js (the screens). */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {});
  var V = (M.VERSION = 1);

  M.LIMITS = { people: 1000, floors: 30, teams: 60, flows: 1500, steps: 20, docs: 14, outside: 120, file: 6e6 };
  M.LEVELS = ['exec', 'director', 'manager', 'senior', 'staff', 'intern'];
  M.STATES = [
    { id: 'new', name: 'Suggestion' }, { id: 'agreed', name: 'Agreed' }, { id: 'building', name: 'Being built' }, { id: 'live', name: 'Live' }, { id: 'no', name: 'Not for us' }
  ];
  M.OUT_KINDS = [{ id: 'customer', name: 'Customer' }, { id: 'supplier', name: 'Supplier' }, { id: 'partner', name: 'Partner' }, { id: 'authority', name: 'Authority' }, { id: 'payer', name: 'Bank or insurer' }];
  /* the places a team can work in: the words people use, and the floor the simulator furnishes for them */
  M.PLACES = [
    { id: 'office', name: 'Office desks' }, { id: 'exec', name: 'Management offices' }, { id: 'callcenter', name: 'Phones and headsets' }, { id: 'engineering', name: 'Software and engineering' },
    { id: 'studio', name: 'Design studio' }, { id: 'legal', name: 'Law or files' }, { id: 'store', name: 'Shop' }, { id: 'branch', name: 'Counter with customers' }, { id: 'clinic', name: 'Practice or clinic' },
    { id: 'ward', name: 'Hospital ward' }, { id: 'lab', name: 'Laboratory' }, { id: 'garage', name: 'Vehicle workshop' }, { id: 'factory', name: 'Workshop or production' }, { id: 'warehouse', name: 'Warehouse' },
    { id: 'dock', name: 'Loading dock' }, { id: 'lot', name: 'Vehicle yard' }, { id: 'control', name: 'Control room' }, { id: 'trading', name: 'Trading desks' }
  ];
  M.PER = [{ id: 'day', name: 'a day' }, { id: 'week', name: 'a week' }, { id: 'month', name: 'a month' }, { id: 'year', name: 'a year' }];

  /* ---------- time and keys (tests set their own clock and their own dice) ---------- */
  var last = 0; M.now = function () { last = Math.max(last + 1, Date.now()); return last; };      // never the same twice: the later of two answers has to be the later one
  M.dice = function () {
    try { var a = new Uint32Array(1); root.crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); }
  };
  M.newKey = function (prefix) {
    var s = '', abc = 'abcdefghijkmnpqrstuvwxyz23456789';
    for (var i = 0; i < 7; i++) s += abc.charAt(Math.floor(M.dice() * abc.length) % abc.length);
    return (prefix || 'k') + s;
  };

  /* ---------- cleaning ---------- */
  var OWN = Object.prototype.hasOwnProperty;
  function own(o, k) { return OWN.call(o, k); }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function dict() { return Object.create(null); }
  function vals(o) { return Object.keys(o || {}).map(function (k) { return o[k]; }); }
  M.vals = vals;
  /* Control characters and the marks that turn the writing direction round are taken out (they could make a name look like
     something else); everything else, every alphabet and every sign, stays exactly as typed. */
  var CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069\uFEFF\uFFFE\uFFFF]/g;
  function cut(s, max) {
    if (s.length <= max) return s;
    var c = s.charCodeAt(max - 1); if (c >= 0xD800 && c <= 0xDBFF) max--;      // never half a sign
    return s.slice(0, max);
  }
  function line(v, max) {
    if (typeof v === 'number' && isFinite(v)) v = String(v);
    if (typeof v !== 'string') return '';
    return cut(v.replace(CTRL, '').replace(/[\s\u2028\u2029]+/g, ' ').trim(), max || 120).trim();
  }
  function lines(v, n, max) {
    var list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\r?\n|\u2028|\u2029/) : [];
    return list.map(function (x) { return line(x, max || 160); }).filter(Boolean).slice(0, n);
  }
  function num(v, lo, hi, dflt) {
    if (typeof v === 'string') v = parseFloat(v.replace(/\s/g, '').replace(',', '.'));
    return typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt;
  }
  function int(v, lo, hi, dflt) { var x = num(v, lo, hi, null); return x == null ? dflt : Math.round(x); }
  function pick(v, list, dflt) { return list.indexOf(v) >= 0 ? v : dflt; }
  function ids(list) { return list.map(function (x) { return x.id; }); }
  function stamp(v) { return num(v, 0, 8.64e15, 0); }
  M.line = line; M.lines = lines; M.num = num;
  /* a mail address is only ever put into a mailto: link, so it must look like one and carry nothing else */
  M.email = function (v) { v = line(v, 120).replace(/\s/g, ''); return /^[^\s@<>"'()?&=,;:\\%]+@[^\s@<>"'()?&=,;:\\%]+\.[^\s@<>"'()?&=,;:\\%]{2,}$/.test(v) ? v : ''; };

  /* the lower-case words of a text without accents: for comparing, never for showing */
  M.fold = function (s) {
    s = String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/œ/g, 'oe');
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* very old browser */ }
    return s;
  };
  M.words = function (s) { return M.fold(s).split(/[^a-z0-9\u0370-\uffff]+/).filter(function (w) { return w.length > 0; }); };

  /* which level a job title sounds like: only a first guess, the visitor can change it */
  var LV = [
    ['intern', /\b(intern|trainee|apprentice|working student|student|werkstudent\w*|praktikant\w*|azubi|auszubildende\w*|estagiari\w*|aprendiz|becari\w*|stagiaire)\b/],
    ['exec', /\b(ceo|cfo|coo|cto|cio|cmo|chro|cpo|cso|chief|founder|cofounder|co founder|president|managing director|managing partner|general manager|owner|geschaftsfuhr\w*|inhaber\w*|vorstand\w*|grunder\w*|diretora? geral|director general|directora general|gerente geral|administradora?|fundadora?|socia? gerente|socio gerente|proprietari\w*|pdg|gerant\w*)\b/],
    ['director', /\b(head|director|vp|vice president|partner|leiter\w*|bereichsleit\w*|\w+leit(er|erin|ung)|diretora?|directora?|directeur|directrice|responsavel)\b/],
    ['manager', /\b(manager|team lead|teamlead|team leader|supervisor|foreman|shift lead|teamleit\w*|coordenadora?|coordinador|gestora?|gerente|chefe|encarregad\w*|coordinator|principal|office manager|meister\w*|polier)\b/],
    ['senior', /\b(senior|lead|specialist|expert|engineer|architect|lawyer|doctor|physician|consultant|controller|especialista|engenheir\w*|ingenier\w*|berater\w*|jurist\w*|anwalt|anwaltin|advogad\w*|medic\w*|arzt|arztin)\b/]
  ];
  M.guessLevel = function (title) {
    var t = M.fold(title).replace(/[^a-z0-9\u0370-\uffff]+/g, ' ');
    if (/\b(executive|personal|office|management) assistant\b/.test(t) || /\bassistant to\b/.test(t)) return 'staff';
    for (var i = 0; i < LV.length; i++) if (LV[i][1].test(t)) return LV[i][0];
    return 'staff';
  };
  /* does a job use the hands more than a screen? a guess from the title, and from where the team works */
  var HANDS = /\b(driver|mechanic|carpenter|joiner|electrician|plumber|fitter|welder|painter|cook|chef|waiter|waitress|cleaner|nurse|picker|packer|forklift|machinist|operator|assembler|installer|technician|warehouse|gardener|baker|butcher|roofer|mason|tailor|hairdresser|cashier|barista|craftsman|craftswoman|worker|fahrer\w*|schreiner\w*|tischler\w*|monteur\w*|koch|kochin|lagerist\w*|elektriker\w*|motorista|carpinteir\w*|eletricista|canalizador\w*|cozinheir\w*|soldador\w*|pintora?|operari\w*|enfermeir\w*)\b/;
  M.guessHands = function (title) { return HANDS.test(M.fold(title).replace(/[^a-z0-9\u0370-\uffff]+/g, ' ')); };

  /* ---------- a new company ---------- */
  M.create = function (o) {
    o = o || {};
    var c = { v: V, id: M.newKey('c'), kind: 'map', sample: false, name: '', sector: '', about: '', size: 0, floors: 1, topKey: null, meKey: null, aiKey: null, at: M.now(),
      teams: {}, people: {}, outside: {}, flows: {}, confirms: {} };
    ['name', 'sector', 'about'].forEach(function (k) { if (o[k] != null) c[k] = line(o[k], k === 'about' ? 400 : 80); });
    if (o.size != null) c.size = int(o.size, 0, M.LIMITS.people, 0);
    if (o.floors != null) c.floors = int(o.floors, 1, M.LIMITS.floors, 1);
    return c;
  };

  /* every entry goes through one of these, typed or imported: known fields only, right type, right length */
  var SHAPE = {
    team: function (t) { return { name: line(t.name, 60), kind: pick(t.kind, ids(M.PLACES), 'office'), floor: int(t.floor, 0, M.LIMITS.floors - 1, 0), size: int(t.size, 0, M.LIMITS.people, 0) }; },
    person: function (p) {
      var title = line(p.title, 80);
      return { name: line(p.name, 80), title: title, level: pick(p.level, M.LEVELS, M.guessLevel(title)), email: M.email(p.email), team: typeof p.team === 'string' ? p.team : null, boss: typeof p.boss === 'string' ? p.boss : null,
        status: pick(p.status, ['named', 'asked', 'done'], 'named'), about: line(p.about, 400), day: lines(p.day, 8, 220), tools: lines(p.tools, 10, 60), pain: line(p.pain, 300), hands: typeof p.hands === 'boolean' ? p.hands : M.guessHands(title), voice: p.voice === 'f' || p.voice === 'm' ? p.voice : null };
    },
    outside: function (s) { return { name: line(s.name, 60), kind: pick(s.kind, ids(M.OUT_KINDS), 'customer'), about: line(s.about, 200) }; },
    flow: function (f) {
      function doc(side) {
        return function (d) { return isObj(d) ? { key: okKey(d.key) ? d.key : M.newKey('d'), doc: line(d.doc, 80), other: typeof d[side] === 'string' ? d[side] : '', what: line(d.what, 240) } : null; };
      }
      function put(list, side) {
        return (Array.isArray(list) ? list : []).slice(0, M.LIMITS.docs).map(doc(side)).filter(function (d) { return d && (d.doc || d.other); }).map(function (d) { var o = { key: d.key, doc: d.doc, what: d.what }; o[side] = d.other; return o; });
      }
      var ai = isObj(f.ai) ? f.ai : {};
      return { owner: typeof f.owner === 'string' ? f.owner : null, name: line(f.name, 80), trigger: line(f.trigger, 200), times: num(f.times, 0, 100000, 0), per: pick(f.per, ids(M.PER), 'week'), minutes: num(f.minutes, 0, 60000, 0),
        steps: (Array.isArray(f.steps) ? f.steps : []).slice(0, M.LIMITS.steps).map(function (s) {
          if (typeof s === 'string') s = { text: s };
          return isObj(s) ? { text: line(s.text, 200), tool: line(s.tool, 60), kind: typeof s.kind === 'string' && /^[a-z]{2,12}$/.test(s.kind) ? s.kind : null, min: num(s.min, 0, 60000, null) } : null;
        }).filter(function (s) { return s && s.text; }),
        pain: line(f.pain, 300), gets: put(f.gets, 'from'), gives: put(f.gives, 'to'),
        ai: { state: pick(ai.state, ids(M.STATES), 'new'), note: line(ai.note, 300), hours: num(ai.hours, 0, 100000, null) } };
    }
  };
  var STORE = { team: ['teams', 't'], person: ['people', 'p'], outside: ['outside', 'o'], flow: ['flows', 'w'] };
  function okKey(k) { return typeof k === 'string' && /^[a-z][a-z0-9]{2,23}$/.test(k); }
  M.okKey = okKey;

  function add(type, c, o, key) {
    var e = SHAPE[type](o || {}), box = c[STORE[type][0]];
    e.key = okKey(key) && !own(box, key) ? key : M.newKey(STORE[type][1]);
    while (own(box, e.key)) e.key = M.newKey(STORE[type][1]);
    e.at = o && o.at != null ? stamp(o.at) : M.now();
    box[e.key] = e; c.at = M.now();
    return e;
  }
  /* changes some fields of one entry and keeps the rest */
  function change(type, c, key, o) {
    var box = c[STORE[type][0]], old = own(box, key) ? box[key] : null; if (!old) return null;
    var next = {}; Object.keys(old).forEach(function (k) { next[k] = old[k]; }); Object.keys(o).forEach(function (k) { next[k] = o[k]; });
    var e = SHAPE[type](next); e.key = key; e.at = M.now();
    box[key] = e; c.at = e.at;
    return e;
  }
  M.addTeam = function (c, o, key) { return add('team', c, o, key); };
  M.addPerson = function (c, o, key) {
    var p = add('person', c, o, key);
    if (!c.topKey) c.topKey = p.key;
    return p;
  };
  M.addOutside = function (c, o, key) { return add('outside', c, o, key); };
  M.addFlow = function (c, o, key) { return add('flow', c, o, key); };
  M.setTeam = function (c, key, o) { return change('team', c, key, o); };
  M.setPerson = function (c, key, o) {
    if (o.boss !== undefined && o.boss != null && (o.boss === key || M.isUnder(c, o.boss, key))) { o = Object.assign({}, o); delete o.boss; }     // nobody reports to themselves, not even in a circle
    return change('person', c, key, o);
  };
  M.setOutside = function (c, key, o) { return change('outside', c, key, o); };
  M.setFlow = function (c, key, o) { return change('flow', c, key, o); };
  M.set = function (c, o) {
    if (o.name != null) c.name = line(o.name, 80);
    if (o.sector != null) c.sector = line(o.sector, 80);
    if (o.about != null) c.about = line(o.about, 400);
    if (o.size != null) c.size = int(o.size, 0, M.LIMITS.people, 0);
    if (o.floors != null) c.floors = int(o.floors, 1, M.LIMITS.floors, 1);
    if (o.aiKey !== undefined) c.aiKey = own(c.people, o.aiKey) ? o.aiKey : null;
    if (o.meKey !== undefined) c.meKey = own(c.people, o.meKey) ? o.meKey : null;
    if (o.topKey !== undefined && own(c.people, o.topKey)) { c.topKey = o.topKey; c.people[o.topKey].boss = null; }
    c.at = M.now();
    return c;
  };
  /* a person leaves the map: their reports move up to their boss, their workflows go, hand-offs with them lose that side */
  M.removePerson = function (c, key) {
    var p = own(c.people, key) ? c.people[key] : null; if (!p || Object.keys(c.people).length < 2) return false;
    if (c.topKey === key) {
      var heir = M.reports(c, key)[0] || vals(c.people).filter(function (q) { return q.key !== key; })[0];
      c.topKey = heir.key; heir.boss = null;
    }
    var up = c.topKey !== key && p.boss && p.boss !== key ? p.boss : c.topKey;
    delete c.people[key];
    vals(c.people).forEach(function (q) { if (q.boss === key) { q.boss = q.key === up || q.key === c.topKey ? null : up; } });
    vals(c.flows).forEach(function (f) { if (f.owner === key) delete c.flows[f.key]; });
    loosen(c, key);
    if (c.meKey === key) c.meKey = null;
    if (c.aiKey === key) c.aiKey = null;
    c.at = M.now();
    return true;
  };
  M.removeOutside = function (c, key) { if (!own(c.outside, key)) return false; delete c.outside[key]; loosen(c, key); c.at = M.now(); return true; };
  M.removeFlow = function (c, key) { if (!own(c.flows, key)) return false; delete c.flows[key]; c.at = M.now(); return true; };
  M.removeTeam = function (c, key) {
    if (!own(c.teams, key)) return false;
    delete c.teams[key]; vals(c.people).forEach(function (p) { if (p.team === key) p.team = null; }); c.at = M.now(); return true;
  };
  function loosen(c, key) {
    vals(c.flows).forEach(function (f) {
      f.gets.forEach(function (d) { if (d.from === key) d.from = ''; }); f.gives.forEach(function (d) { if (d.to === key) d.to = ''; });
    });
  }

  /* ---------- who is where ---------- */
  M.isUnder = function (c, key, boss) { var p = c.people[key], n = 0; while (p && p.boss && n++ < 2000) { if (p.boss === boss) return true; p = c.people[p.boss]; } return false; };
  M.reports = function (c, key) { return vals(c.people).filter(function (p) { return p.boss === key; }); };
  M.flowsOf = function (c, key) { return vals(c.flows).filter(function (f) { return f.owner === key; }); };
  M.nameOf = function (c, key) { return own(c.people, key) ? c.people[key].name || c.people[key].title || 'Somebody' : own(c.outside, key) ? c.outside[key].name || 'Somebody outside' : ''; };
  M.has = function (c, key) { return !!key && (own(c.people, key) || own(c.outside, key)); };
  M.teamList = function (c) { return vals(c.teams).sort(function (a, b) { return a.floor - b.floor || a.at - b.at || (a.key < b.key ? -1 : 1); }); };
  /* the people from the top down, each team after its boss: { p, depth } */
  M.tree = function (c) {
    var out = [], seen = dict(), kids = dict();
    vals(c.people).forEach(function (p) { if (p.key !== c.topKey) { var b = p.boss && own(c.people, p.boss) ? p.boss : c.topKey; (kids[b] = kids[b] || []).push(p); } });
    var todo = c.topKey && c.people[c.topKey] ? [{ p: c.people[c.topKey], depth: 0 }] : [];
    while (todo.length) {
      var x = todo.shift(); if (seen[x.p.key]) continue;
      seen[x.p.key] = 1; out.push(x);
      todo = (kids[x.p.key] || []).map(function (p) { return { p: p, depth: x.depth + 1 }; }).concat(todo);
    }
    vals(c.people).forEach(function (p) { if (!seen[p.key]) out.push({ p: p, depth: 1 }); });
    return out;
  };
  /* people of a team, and how many seats of it nobody has a name for yet */
  M.teamCount = function (c, key) {
    var n = vals(c.people).filter(function (p) { return p.team === key; }).length, t = c.teams[key];
    return { named: n, size: Math.max(n, t ? t.size : 0), open: Math.max(0, (t ? t.size : 0) - n) };
  };
  /* everybody: named people, the open seats of the teams, and what is left of the number given at the start */
  M.count = function (c) {
    var total = 0; M.seating(c).forEach(function (t) { total += t.people.length + t.open; });      // counted as in the building: who has no team yet takes a seat there
    return { named: Object.keys(c.people).length, total: total };
  };

  /* ---------- hand-offs: the same one told from both ends ---------- */
  var FILLER = { a: 1, an: 1, the: 1, of: 1, for: 1, to: 1, and: 1, or: 1, new: 1, 'with': 1, from: 1, my: 1, our: 1, their: 1, signed: 1, der: 1, die: 1, das: 1, und: 1, von: 1, o: 1, os: 1, as: 1, da: 1, 'do': 1, de: 1, e: 1, para: 1, com: 1, la: 1, el: 1, y: 1 };
  function docWords(s) { var w = M.words(s).map(function (x) { return x.length > 3 && /[^s]s$/.test(x) ? x.slice(0, -1) : x; }), k = w.filter(function (x) { return !FILLER[x]; }); return k.length ? k : w; }
  /* 0 to 1: how much two document names have in common */
  M.alike = function (a, b) {
    var x = docWords(a), y = docWords(b); if (!x.length || !y.length) return 0;
    if (x.join(' ') === y.join(' ')) return 1;
    var hit = x.filter(function (w) { return y.indexOf(w) >= 0; }).length;
    return hit / Math.min(x.length, y.length);
  };
  /* [{ id, doc, what, from, to, flows: [keys], state, ask }]
     state  both     each side has told it, or has said yes to it
            one      only one side has told it: `ask` is who can confirm it
            no       the other side says it does not happen
            outside  one end is a customer, a supplier or somebody else outside
            open     nobody has said yet who is at the other end */
  M.handoffs = function (c) {
    var out = [], gives = [], gets = [];
    vals(c.flows).forEach(function (f) {
      f.gives.forEach(function (d) { gives.push({ d: d, f: f, from: f.owner, to: d.to }); });
      f.gets.forEach(function (d) { gets.push({ d: d, f: f, from: d.from, to: f.owner }); });
    });
    var used = dict();
    function partner(g) {
      var best = null, bs = 0.45;
      gets.forEach(function (r) { if (used[r.d.key] || r.from !== g.from || r.to !== g.to) return; var s = M.alike(g.d.doc, r.d.doc); if (s > bs) { bs = s; best = r; } });
      return best;
    }
    function push(a, b, teller) {
      var x = { id: a.d.key, other: b ? b.d.key : null, doc: a.d.doc || (b && b.d.doc) || '', what: a.d.what || (b && b.d.what) || '', from: a.from, to: a.to, flows: b && b.f.key !== a.f.key ? [a.f.key, b.f.key] : [a.f.key], ask: null, state: 'open' };
      var inA = own(c.people, x.from), inB = own(c.people, x.to), told = teller === 'from' ? x.to : x.from, cf = c.confirms[a.d.key];
      if (!x.from || !x.to || !(inA || own(c.outside, x.from)) || !(inB || own(c.outside, x.to))) x.state = 'open';
      else if (!inA || !inB) x.state = 'outside';
      else if (b || x.from === x.to || (cf && cf.yes)) x.state = 'both';
      else { x.state = cf && cf.yes === false ? 'no' : 'one'; x.ask = told; }
      out.push(x);
    }
    gives.forEach(function (g) { var r = g.to && own(c.people, g.to) ? partner(g) : null; if (r) used[r.d.key] = 1; push(g, r, 'from'); });
    gets.forEach(function (r) { if (!used[r.d.key]) push(r, null, 'to'); });
    return out;
  };

  /* ---------- how far the map is, and what is missing, in plain words ---------- */
  M.answered = function (c, p) {        // how much of one person's part is there, 0 to 1
    var f = M.flowsOf(c, p.key), n = 0;
    if (p.title) n++; if (p.about) n++; if (p.day.length || p.pain) n++; if (p.tools.length) n++;
    if (f.length) n += 2; if (f.some(function (x) { return x.steps.length > 1; })) n++; if (f.some(function (x) { return x.gets.length || x.gives.length; })) n++;
    return n / 8;
  };
  M.isOpen = function (c, p) { return p.status !== 'done' && !M.flowsOf(c, p.key).length && !p.about; };
  M.progress = function (c) {
    var n = M.count(c), list = vals(c.people), done = list.filter(function (p) { return p.status === 'done'; }).length, h = M.handoffs(c), by = { both: 0, one: 0, no: 0, outside: 0, open: 0 };
    h.forEach(function (x) { by[x.state]++; });
    return { total: n.total, named: n.named, unnamed: n.total - n.named, done: done, asked: list.filter(function (p) { return p.status === 'asked'; }).length, share: n.total ? done / n.total : 0, flows: Object.keys(c.flows).length, handoffs: h.length, by: by };
  };
  /* [{ step, key, text }]: step is the page of the flow where it can be answered */
  M.missing = function (c) {
    var out = [], n = M.count(c);
    function say(step, key, text) { out.push({ step: step, key: key || null, text: text }); }
    if (!c.name) say('company', null, 'The company has no name yet.');
    if (!c.sector) say('company', null, 'What the company does is still open.');
    if (!c.size) say('company', null, 'How many people work there is still open.');
    if (!Object.keys(c.teams).length) say('building', null, 'There are no teams yet, so everybody sits on one floor.');
    var noTeam = Object.keys(c.teams).length ? vals(c.people).filter(function (p) { return !p.team; }) : [];
    if (noTeam.length) say('team', noTeam[0].key, noTeam.length === 1 ? (noTeam[0].name || 'One person') + ' has no team yet.' : noTeam.length + ' people have no team yet.');
    var loose = vals(c.people).filter(function (p) { return p.key !== c.topKey && !p.boss; });
    if (loose.length) say('team', loose[0].key, loose.length === 1 ? 'Nobody has said who ' + (loose[0].name || 'one person') + ' reports to.' : 'Nobody has said who ' + loose.length + ' people report to.');
    vals(c.people).forEach(function (p) {
      if (p.status !== 'done' && M.isOpen(c, p)) return;
      if (!p.title) say('you', p.key, (p.name || 'Somebody') + ' has no job title yet.');
      if (!M.flowsOf(c, p.key).length) say('flows', p.key, (p.name || 'Somebody') + ' has no workflow yet.');
    });
    vals(c.flows).forEach(function (f) {
      var q = '"' + (f.name || 'A workflow without a name') + '"';
      if (!f.steps.length) say('flows', f.key, q + ' has no steps yet.');
      else if (!f.minutes) say('flows', f.key, 'How long ' + q + ' takes is still open.');
      if (!f.times) say('flows', f.key, 'How often ' + q + ' happens is still open.');
      if (!f.gives.length) say('flows', f.key, 'Nobody receives anything from ' + q + ' yet.');
    });
    var h = M.handoffs(c), one = h.filter(function (x) { return x.state === 'one'; }).length, open = h.filter(function (x) { return x.state === 'open'; }).length, no = h.filter(function (x) { return x.state === 'no'; }).length;
    if (no) say('handoffs', null, OS.plural(no, 'hand-off') + ' where the two sides disagree.');
    if (one) say('handoffs', null, OS.plural(one, 'hand-off') + ' that only one side has told.');
    if (open) say('handoffs', null, OS.plural(open, 'hand-off') + ' without a name at the other end.');
    var wait = vals(c.people).filter(function (p) { return M.isOpen(c, p); }).length;
    if (wait) say('invite', null, OS.plural(wait, 'person has', 'people have') + ' not described their work yet.');
    if (n.total > n.named) say('team', null, OS.plural(n.total - n.named, 'seat has', 'seats have') + ' no name yet.');
    return out;
  };

  /* ---------- reading what comes from outside: the browser's store, a file, a link ---------- */
  /* any JSON to a sound company. Nothing here throws; notes say in plain words what had to be mended */
  M.clean = function (raw) {
    var notes = [], c = M.create(), map = dict(), k, note = function (t) { if (notes.length < 12) notes.push(t); };
    if (!isObj(raw)) return { company: c, notes: ['There was nothing in it.'] };
    if (okKey(raw.id)) c.id = raw.id;
    c.kind = raw.kind === 'part' ? 'part' : 'map'; c.sample = raw.sample === true;
    M.set(c, { name: raw.name, sector: raw.sector, about: raw.about, size: raw.size, floors: raw.floors });
    if (isObj(raw.from)) c.from = { name: line(raw.from.name, 80), key: okKey(raw.from.key) ? raw.from.key : null };
    function entries(box) {
      var o = raw[box], list = [];
      if (Array.isArray(o)) o.forEach(function (e, i) { if (isObj(e)) list.push([okKey(e.key) ? e.key : 'x' + i, e]); });
      else if (isObj(o)) Object.keys(o).forEach(function (key) { if (isObj(o[key])) list.push([key, o[key]]); });
      return list;
    }
    function load(type, max, word) {
      var box = STORE[type][0], list = entries(box), n = 0;
      if (list.length > max) note('Only the first ' + max + ' ' + word + ' were read.');
      list.slice(0, max).forEach(function (kv) {
        var e = SHAPE[type](kv[1]), key = okKey(kv[0]) && !own(c[box], kv[0]) && !map[kv[0]] ? kv[0] : M.newKey(STORE[type][1]);
        if (!e.name && type !== 'flow' && !(type === 'person' && e.title)) { n++; return; }
        map[kv[0]] = key; e.key = key; e.at = stamp(kv[1].at); c[box][key] = e;
      });
      if (n) note(OS.plural(n, 'entry', 'entries') + ' without a name ' + (n === 1 ? 'was' : 'were') + ' left out.');
    }
    load('team', M.LIMITS.teams, 'teams'); load('person', M.LIMITS.people, 'people'); load('outside', M.LIMITS.outside, 'outside parties'); load('flow', M.LIMITS.flows, 'workflows');
    function to(key, box) { var t = key && map[key]; return t && own(c[box], t) ? t : null; }
    var lost = 0, loop = 0, all = vals(c.people);
    all.forEach(function (p) { if (p.team && !(p.team = to(p.team, 'teams'))) lost++; if (p.boss && !(p.boss = to(p.boss, 'people'))) lost++; if (p.boss === p.key) p.boss = null; });
    if (all.length) {
      c.topKey = to(raw.topKey, 'people');
      if (!c.topKey) c.topKey = (all.filter(function (p) { return !p.boss; }).sort(function (a, b) { return M.LEVELS.indexOf(a.level) - M.LEVELS.indexOf(b.level); })[0] || all[0]).key;
      c.people[c.topKey].boss = null;
      // a circle of bosses is opened where it closes
      all.forEach(function (p) { var seen = dict(), q = p; while (q && q.boss) { if (seen[q.key]) { q.boss = null; loop++; break; } seen[q.key] = 1; q = c.people[q.boss]; } });
    }
    c.meKey = to(raw.meKey, 'people'); c.aiKey = to(raw.aiKey, 'people');
    var orphan = 0, docs = dict();
    vals(c.flows).forEach(function (f) {
      f.owner = to(f.owner, 'people');
      if (!f.owner) { if (!c.topKey) { delete c.flows[f.key]; return; } f.owner = c.topKey; orphan++; }
      function end(d, side) { if (docs[d.key]) d.key = M.newKey('d'); docs[d.key] = 1; if (!d[side]) return; var t = to(d[side], 'people') || to(d[side], 'outside'); if (!t) lost++; d[side] = t || ''; }
      f.gets.forEach(function (d) { end(d, 'from'); }); f.gives.forEach(function (d) { end(d, 'to'); });
    });
    if (Array.isArray(raw.told)) {                       // an invited person's map: what others say about them
      c.told = raw.told.filter(function (h) { return isObj(h) && okKey(h.key); }).slice(0, 60).map(function (h) { var t = to(h.other, 'people') || to(h.other, 'outside'); docs[h.key] = 1; return { key: h.key, give: h.give === true, other: t || '', doc: line(h.doc, 80), what: line(h.what, 240) }; });
    }
    if (isObj(raw.confirms)) for (k in raw.confirms) if (own(raw.confirms, k) && docs[k] && isObj(raw.confirms[k]) && typeof raw.confirms[k].yes === 'boolean') c.confirms[k] = { yes: raw.confirms[k].yes, by: to(raw.confirms[k].by, 'people'), at: stamp(raw.confirms[k].at) };
    if (lost) note(OS.plural(lost, 'link', 'links') + ' to a person or team that is not in the file ' + (lost === 1 ? 'was' : 'were') + ' left open.');
    if (loop) note(OS.plural(loop, 'reporting line') + ' ran in a circle and ' + (loop === 1 ? 'is' : 'are') + ' open now.');
    if (orphan) note(OS.plural(orphan, 'workflow') + ' without an owner now ' + (orphan === 1 ? 'belongs' : 'belong') + ' to ' + M.nameOf(c, c.topKey) + '.');
    if (raw.at != null) c.at = stamp(raw.at);
    return { company: c, notes: notes };
  };

  /* ---------- one file for everything ---------- */
  var MARK = 'cutaway company map';
  M.exportFile = function (c) { return JSON.stringify({ what: MARK, v: V, note: 'Open this file with "Map your own company" at bytarc.com/simulator. It holds what was typed there and nothing else.', company: c }, null, 1); };
  M.exportInvite = function (inv) { return JSON.stringify({ what: MARK + ', invitation', v: V, note: 'Open this file with "Map your own company" at bytarc.com/simulator.', invite: inv }); };
  M.exportPart = function (part) { return JSON.stringify({ what: MARK + ', one part', v: V, note: 'Send this file back to the person who invited you. They open it with "Map your own company".', part: part }, null, 1); };
  M.fileName = function (c, tail) {
    var s = M.fold(c.name || 'my company').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'company';
    return s + (tail ? '-' + M.fold(tail).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) : '') + '.cutaway.json';
  };
  /* text of a file to { ok, type: 'map' | 'part' | 'invite', company | part | invite, notes } or { ok: false, why } */
  M.readFile = function (text) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, why: 'This file is empty. Nothing was changed.' };
    if (text.length > M.LIMITS.file) return { ok: false, why: 'This file is too big to be a company map. Nothing was changed.' };
    var link = /#(join|part)=([\w.\-]+)/.exec(text);
    if (link && text.length < 60000 && text.trim().charAt(0) !== '{') return M.readLink('#' + link[1] + '=' + link[2]);
    var o; try { o = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { return { ok: false, why: 'This file is damaged or was not made here: it cannot be read. Nothing was changed.' }; }
    if (!isObj(o) || typeof o.what !== 'string' || o.what.indexOf(MARK) !== 0) return { ok: false, why: 'This is not a company map from Cutaway. Nothing was changed.' };
    if (typeof o.v === 'number' && o.v > V) return { ok: false, why: 'This file comes from a newer version of this page. Reload the page and try again.' };
    if (isObj(o.part)) { var p = cleanPart(o.part); return p ? { ok: true, type: 'part', part: p, notes: [] } : { ok: false, why: 'This part is damaged: it does not say which company it belongs to. Nothing was changed.' }; }
    if (isObj(o.invite)) { var ic = M.fromInvite(o.invite); return ic ? { ok: true, type: 'invite', company: ic, notes: [] } : { ok: false, why: 'This invitation is damaged. Ask for it again. Nothing was changed.' }; }
    if (!isObj(o.company)) return { ok: false, why: 'There is no company in this file. Nothing was changed.' };
    var r = M.clean(o.company);
    if (!Object.keys(r.company.people).length && !r.company.name) return { ok: false, why: 'There is no company in this file. Nothing was changed.' };
    return { ok: true, type: 'map', company: r.company, notes: r.notes };
  };

  /* ---------- invitations and parts: what travels between people ---------- */
  /* What the invited person needs and nothing else: the company's name, who asks, their own entry, names and titles of the
     others to pick from, and the hand-offs others have told with them. Never the others' answers. */
  /* everybody below somebody, the own reports first */
  M.branch = function (c, key) { var out = [], seen = dict(), row = [key]; seen[key] = 1; while (row.length) { var next = []; row.forEach(function (k) { M.reports(c, k).forEach(function (p) { if (!seen[p.key]) { seen[p.key] = 1; out.push(p); next.push(p.key); } }); }); row = next; } return out; };
  M.invite = function (c, key, short) {
    var p = c.people[key]; if (!p) return null;
    var me = c.people[c.meKey] || c.people[c.topKey] || {}, need = dict(), ho = [];
    M.handoffs(c).forEach(function (h) {
      if (h.from !== key && h.to !== key) return;
      need[h.from] = need[h.to] = 1;
      if (h.ask === key) ho.push([h.id, h.from === key ? 1 : 0, h.from === key ? h.to : h.from, h.doc, h.what]);      // 1: you give it, 0: you get it
    });
    need[key] = 1; if (p.boss) need[p.boss] = 1; if (me.key) need[me.key] = 1;
    vals(c.people).forEach(function (q) { if (!short || q.boss === key || (p.boss && q.boss === p.boss && short < 2)) need[q.key] = 1; });
    return { v: V, id: c.id, c: c.name, s: c.sector, by: me.name || '', byKey: me.key || null, me: key, top: c.topKey,
      t: M.teamList(c).filter(function (t) { return !short || t.key === p.team || vals(need).length && vals(c.people).some(function (q) { return need[q.key] && q.team === t.key; }); }).map(function (t) { return [t.key, t.name, t.kind, t.floor]; }),
      p: vals(c.people).filter(function (q) { return need[q.key]; }).map(function (q) { return [q.key, q.name, q.title, M.LEVELS.indexOf(q.level), q.boss || 0, q.team || 0].concat(q.key === key ? [] : q.status === 'done' ? [2] : q.status === 'asked' ? [1] : []); }),
      o: vals(c.outside).filter(function (s) { return !short || need[s.key]; }).map(function (s) { return [s.key, s.name, s.kind]; }), h: ho,
      e: p.email, a: p.about || p.day.length || p.tools.length || p.pain || p.voice ? { about: p.about, day: p.day, tools: p.tools, pain: p.pain, voice: p.voice || undefined } : 0, f: M.flowsOf(c, key).map(function (f) { return f; }) };
  };
  /* the invited person's own small map, made from an invitation: the same screens, their part only */
  M.fromInvite = function (inv) {
    if (!isObj(inv) || !okKey(inv.id) || !okKey(inv.me) || !Array.isArray(inv.p)) return null;
    var raw = { id: inv.id, kind: 'part', name: inv.c, sector: inv.s, from: { name: inv.by, key: inv.byKey }, meKey: inv.me, topKey: inv.top, teams: {}, people: {}, outside: {}, flows: Array.isArray(inv.f) ? inv.f : [], floors: 1 };
    (Array.isArray(inv.t) ? inv.t : []).forEach(function (t) { if (Array.isArray(t) && okKey(t[0])) { raw.teams[t[0]] = { name: t[1], kind: t[2], floor: t[3], at: 0 }; if (t[3] >= raw.floors) raw.floors = t[3] + 1; } });
    inv.p.forEach(function (p) { if (Array.isArray(p) && okKey(p[0])) raw.people[p[0]] = { name: p[1], title: p[2], level: M.LEVELS[p[3]], boss: p[4] || null, team: p[5] || null, status: p[6] === 2 ? 'done' : p[6] === 1 ? 'asked' : 'named', at: 0 }; });
    (Array.isArray(inv.o) ? inv.o : []).forEach(function (s) { if (Array.isArray(s) && okKey(s[0])) raw.outside[s[0]] = { name: s[1], kind: s[2], at: 0 }; });
    var me = own(raw.people, inv.me) ? raw.people[inv.me] : null; if (!me) return null;
    me.email = inv.e; if (isObj(inv.a)) ['about', 'day', 'tools', 'pain', 'voice'].forEach(function (k) { me[k] = inv.a[k]; });
    var c = M.clean(raw).company; if (!c.meKey) return null;
    c.told = (Array.isArray(inv.h) ? inv.h : []).filter(function (h) { return Array.isArray(h) && okKey(h[0]); }).slice(0, 60).map(function (h) { return { key: h[0], give: !!h[1], other: typeof h[2] === 'string' && M.has(c, h[2]) ? h[2] : '', doc: line(h[3], 80), what: line(h[4], 240) }; });
    c.size = 0; c.at = M.now();
    return c;
  };
  /* what goes back: everything answered in this browser for that company. Entries that came with the invitation and were
     not touched stay out (their `at` is 0). */
  M.part = function (c) {
    function fresh(box) { return vals(c[box]).filter(function (e) { return e.at > 0; }); }
    return { v: V, id: c.id, by: c.meKey, name: M.nameOf(c, c.meKey), at: M.now(), teams: fresh('teams'), people: fresh('people'), outside: fresh('outside'), flows: vals(c.flows), confirms: c.confirms };
  };
  function cleanPart(p) {
    if (!isObj(p) || !okKey(p.id)) return null;
    var out = { v: V, id: p.id, by: okKey(p.by) ? p.by : null, name: line(p.name, 80), at: stamp(p.at), teams: [], people: [], outside: [], flows: [], confirms: {} };
    ['team', 'person', 'outside', 'flow'].forEach(function (type) {
      var box = STORE[type][0];
      (Array.isArray(p[box]) ? p[box] : []).slice(0, 1500).forEach(function (e) { if (!isObj(e) || !okKey(e.key)) return; var x = SHAPE[type](e); x.key = e.key; x.at = stamp(e.at); out[box].push(x); });
    });
    if (isObj(p.confirms)) Object.keys(p.confirms).slice(0, 2000).forEach(function (k) { var x = p.confirms[k]; if (okKey(k) && isObj(x) && typeof x.yes === 'boolean') out.confirms[k] = { yes: x.yes, by: okKey(x.by) ? x.by : null, at: stamp(x.at) }; });
    return out;
  }
  M.cleanPart = cleanPart;
  /* Puts a part into the map. Parts can come in any order and more than once; nothing that is there gets lost.
     What a person says about their own job wins; otherwise the newer answer wins. Returns { ok, added, changed, notes } */
  M.merge = function (c, part) {
    part = cleanPart(part);
    if (!part) return { ok: false, why: 'This part is damaged. Nothing was changed.' };
    if (part.id !== c.id) return { ok: false, why: 'This part belongs to another company map, not to ' + (c.name || 'this one') + '. Nothing was changed.' };
    var notes = [], added = 0, changed = 0, alias = dict();
    function same(a, b) { return M.fold(a).replace(/[^a-z0-9\u0370-\uffff]/g, '') === M.fold(b).replace(/[^a-z0-9\u0370-\uffff]/g, ''); }
    /* somebody both sides have entered under different keys is one and the same person */
    ['teams', 'people', 'outside'].forEach(function (box) {
      part[box].forEach(function (e) {
        if (own(c[box], e.key) || !e.name) return;
        var twin = vals(c[box]).filter(function (x) { return x.name && same(x.name, e.name) && !part[box].some(function (y) { return y.key === x.key; }); });
        if (twin.length === 1) alias[e.key] = twin[0].key;
      });
    });
    function real(k) { return k && alias[k] ? alias[k] : k; }
    var me = real(part.by);
    part.teams.forEach(function (t) { var k = real(t.key), old = own(c.teams, k) ? c.teams[k] : null; t.key = k; if (!old) { c.teams[k] = t; added++; } else if (t.at > old.at && alias[k] == null && k === t.key && old.at !== t.at) { t.size = Math.max(t.size, old.size); c.teams[k] = t; } });
    part.people.forEach(function (p) {
      var k = real(p.key), old = own(c.people, k) ? c.people[k] : null, mine = k === me;
      p.key = k; p.team = real(p.team); p.boss = real(p.boss);
      if (!old) { if (Object.keys(c.people).length >= M.LIMITS.people) return; c.people[k] = p; added++; return; }
      if (old.at === p.at) return;
      if (!mine && old.status === 'done' && p.status !== 'done') return;                         // the person has spoken for themselves already
      if (!mine && old.at > p.at && !(p.status === 'done' && old.status !== 'done')) return;
      if (mine && old.status === 'done' && old.at > p.at) { notes.push('An older answer of ' + (old.name || 'this person') + ' was left aside: the newer one is on the map.'); return; }
      ['name', 'title', 'about', 'pain', 'email', 'team', 'boss', 'voice'].forEach(function (f) { if (!p[f] && old[f]) p[f] = old[f]; });     // an empty field never wipes out an answer
      ['day', 'tools'].forEach(function (f) { if (!p[f].length && old[f].length) p[f] = old[f]; });
      if (old.title && p.title && !same(old.title, p.title)) notes.push((p.name || 'Somebody') + ' was on the map as ' + old.title + ' and is ' + p.title + ' now.');
      if (old.boss && p.boss && old.boss !== p.boss) notes.push((p.name || 'Somebody') + ' reported to ' + M.nameOf(c, old.boss) + ' on the map and says otherwise.');
      if (k === c.topKey) p.boss = null;
      c.people[k] = p; changed++;
    });
    part.outside.forEach(function (s) { var k = real(s.key); s.key = k; if (!own(c.outside, k)) { c.outside[k] = s; added++; } });
    part.flows.forEach(function (f) {
      f.owner = real(f.owner);
      f.gets.forEach(function (d) { d.from = real(d.from) || ''; }); f.gives.forEach(function (d) { d.to = real(d.to) || ''; });
      var old = own(c.flows, f.key) ? c.flows[f.key] : null;
      if (!old) { c.flows[f.key] = f; added++; } else if (f.at > old.at) { if (old.ai.state !== 'new' && f.ai.state === 'new') f.ai = old.ai; c.flows[f.key] = f; changed++; }
    });
    Object.keys(part.confirms).forEach(function (k) { var x = part.confirms[k], old = own(c.confirms, k) ? c.confirms[k] : null; if (!old || x.at > old.at) { c.confirms[k] = { yes: x.yes, by: real(x.by), at: x.at }; changed++; } });
    // links to people who are neither here nor in the part are left open rather than lost
    var r = M.clean(JSON.parse(JSON.stringify(c)));
    ['teams', 'people', 'outside', 'flows', 'confirms', 'topKey', 'meKey', 'aiKey'].forEach(function (k) { c[k] = r.company[k]; });
    c.at = M.now();
    return { ok: true, by: me, name: part.name, added: added, changed: changed, notes: notes.concat(r.notes) };
  };

  /* ---------- links ----------
     #join=1.<check>.<data> and #part=1.<check>.<data>. The part of an address after # never leaves the browser that opens
     it. The data is packed (LZW over UTF-8, primed with the words every invitation holds) and written in the letters an
     address may hold. The check tells when a mail program has cut the link. */
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', BACK = dict();
  for (var i = 0; i < 64; i++) BACK[ABC.charAt(i)] = i;
  var PRIMER = '","0,0],["],["p"what":"","doc":"","to":"","from":"","steps":[{"text":"","tool":"","kind":null,"min":null},"key":"d"w"trigger":"","times":,"per":"week"month"day","minutes":,"pain":"","gets":[],"gives":[],"ai":{"state":"new","note":"","hours":null},"at":1798,"owner":"name":"title":"level":"staff"senior"manager"director"exec"email":"team":"boss":"status":"done"named","about":"","day":[],"tools":[],"hands":false},{"key":"p';
  function utf8(s) { var o = [], e = unescape(encodeURIComponent(s)); for (var k = 0; k < e.length; k++) o.push(e.charCodeAt(k)); return o; }
  function sound(s) { return s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1'); }       // half signs cannot be written as UTF-8
  function prime() {
    var t = { next: 256, map: dict(), list: [] }, b = utf8(PRIMER), w = '';
    for (var k = 0; k < 256; k++) { t.map[String.fromCharCode(k)] = k; t.list[k] = String.fromCharCode(k); }
    b.forEach(function (x) { var ch = String.fromCharCode(x); if (t.map[w + ch] != null) { w += ch; return; } t.map[w + ch] = t.next; t.list[t.next++] = w + ch; w = ch; });
    return t;
  }
  /* the n-th code is as wide as the list can be by then: both sides count the same, so no width is ever written down */
  var MAX_BITS = 15;
  function width(n) { var b = 9; while (b < MAX_BITS && n >= 1 << b) b++; return b; }
  function pack(s) {
    var t = prime(), base = t.next, w = '', count = 0, out = '', acc = 0, have = 0;
    function put(code) {
      var bits = width(base + count++);
      acc = acc << bits | code; have += bits;
      while (have >= 6) { have -= 6; out += ABC.charAt(acc >> have & 63); }
      acc &= (1 << have) - 1;
    }
    utf8(sound(s)).forEach(function (x) {
      var ch = String.fromCharCode(x);
      if (t.map[w + ch] != null) { w += ch; return; }
      put(t.map[w]); if (t.next < 1 << MAX_BITS) t.map[w + ch] = t.next++; w = ch;
    });
    if (w) put(t.map[w]);
    if (have) out += ABC.charAt(acc << (6 - have) & 63);
    return out;
  }
  function unpack(s) {
    var t = prime(), base = t.next, out = [], prev = null, count = 0, acc = 0, have = 0, k = 0;
    while (true) {
      var bits = width(base + count);
      while (have < bits && k < s.length) { var v = BACK[s.charAt(k++)]; if (v == null) return null; acc = acc << 6 | v; have += 6; }
      if (have < bits) break;
      have -= bits; count++;
      var code = acc >> have & (1 << bits) - 1, cur = t.list[code];
      acc &= (1 << have) - 1;
      if (cur == null) { if (prev == null || code !== t.next) return null; cur = prev + prev.charAt(0); }
      out.push(cur);
      if (prev != null && t.next < 1 << MAX_BITS) t.list[t.next++] = prev + cur.charAt(0);
      prev = cur;
    }
    try { return decodeURIComponent(escape(out.join(''))); } catch (e) { return null; }
  }
  M.pack = pack; M.unpack = unpack;
  function check(s) { return OS.hash(s).toString(36); }
  M.link = function (kind, obj) { var d = pack(JSON.stringify(obj)); return '#' + kind + '=1.' + check(d) + '.' + d; };
  M.readLink = function (hash) {
    var m = /#?(join|part)=([\w.\-]+)/.exec(String(hash || '')); if (!m) return null;
    var bad = { ok: false, type: m[1], why: 'This link is not complete. Mail programs sometimes cut long links. Ask for the file instead.' }, p = m[2].split('.');
    if (p.length !== 3) return bad;
    if (p[0] !== '1') return { ok: false, type: m[1], why: 'This link comes from a newer version of this page. Reload the page and try again.' };
    if (check(p[2]) !== p[1]) return bad;
    var s = unpack(p[2]), o; if (s == null) return bad;
    try { o = JSON.parse(s); } catch (e) { return bad; }
    if (m[1] === 'join') { var c = M.fromInvite(o); return c ? { ok: true, type: 'invite', company: c, notes: [] } : bad; }
    var part = cleanPart(o); return part ? { ok: true, type: 'part', part: part, notes: [] } : bad;
  };
  /* an invitation as a link: the full list of colleagues if it fits, else those around the person. { hash, short, long } */
  M.LINK_MAX = 4000;          // chats and mail programs of today take that; a link that was cut says so when it is opened
  M.inviteLink = function (c, key) {
    var h = '', s = 0, inv;
    for (; s < 3; s++) { inv = M.invite(c, key, s); if (s < 2 && JSON.stringify(inv).length > M.LINK_MAX * 3.5) continue; h = M.link('join', inv); if (h.length <= M.LINK_MAX) break; }      // packing makes it two to three times shorter, not more: what is far too long is not tried
    return { hash: h, short: s > 0, long: h.length > M.LINK_MAX };
  };

  /* several people pasted at once: one per line, as "Name, job title, mail" or copied out of a table. [{ name, title, email }] */
  M.pasted = function (text) {
    return String(text || '').split(/\r?\n/).map(function (row) {
      row = row.replace(/^\s*(?:[-*\u2022]|\d+[.)])\s+/, '');
      var mail = /[^\s,;<>()|\t]+@[^\s,;<>()|\t]+\.[^\s,;<>()|\t]+/.exec(row), rest = mail ? row.replace(mail[0], ' ') : row;
      var cells = rest.split(/\t|;|\||,|\s+[-\u2013\u2014]\s+|[<>()]/).map(function (x) { return line(x, 80); }).filter(Boolean);
      return { name: cells[0] || '', title: cells.slice(1).join(', ').slice(0, 80), email: mail ? M.email(mail[0]) : '' };
    }).filter(function (p) { return p.name; }).slice(0, 200);
  };
})(typeof window !== 'undefined' ? window : globalThis);
