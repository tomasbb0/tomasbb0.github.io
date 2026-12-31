/* Cutaway, map your own company (beta): from the entered company to the building.
   M.toOrg(company) writes a dataset in the shape of js/data/*.js (docs/DATA_SCHEMA.md) and OS.buildWorld makes a world from
   it like for the ten examples. What is different, because these are real people and not a pattern:
     org.exact    every person is one position, held by exactly that person; org.counts says how many hold each
     org.plan     which team sits on which floor, as entered
     org.names    who they are. Nobody gets an invented name, pay is never asked for and never shown
   Missing answers are filled in so that the building stands, and say that they are open.
   Three functions of the engine are wrapped for such a company only: OS.headcount(s), OS.buildWorld, OS.Potential. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {});
  var ID = (M.ID = 'mine');
  var FULL = 100, PART = 50, SITES = 14;           // people on one floor, people in one part of a floor, plots around the building
  M.FULL = FULL;

  function text(s, max) { s = String(s == null ? '' : s).replace(/\{(?=\w+\})/g, '{\u2060'); return max && s.length > max ? M.line(s, max - 3) + '...' : s; }      // {name} typed by a visitor is not a placeholder
  function end(s) { s = String(s || '').replace(/[\s.;,:]+$/, ''); return s ? s + '.' : ''; }
  function round1(v) { return Math.round(v * 10) / 10; }
  M.first = function (name) {
    var w = String(name || '').split(' ').filter(function (x) { return x && !/^(dr|prof|eng|dipl|ing|mr|mrs|ms|herr|frau|sr|sra|dra|arq)\.?$/i.test(x); });
    return w[0] || String(name || '');
  };
  function last(name) { var w = String(name || '').split(' '); return w.length > 1 ? w[w.length - 1] : ''; }
  function firstPerson(s) { return /^(i|i'm|i’m|my|we|our|ich|wir|mein|meine|eu|nos|sou|sao|tenho|faco|je|yo|soy)\b/.test(M.fold(s)); }

  /* where the building differs from the drawing, said before somebody wonders */
  M.floorNotes = function (c) {
    var on = [], none = [], out = [], i, name = function (f) { return f ? 'floor ' + f : 'the ground floor'; }, up = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    M.seating(c).forEach(function (t) { on[t.floor] = (on[t.floor] || 0) + t.people.length + t.open; });
    for (i = 0; i < c.floors; i++) { if (!on[i]) none.push(i); else if (on[i] > FULL) out.push(up(name(i)) + ' has ' + on[i] + ' people. A floor of the building holds ' + FULL + ', so it goes on one floor higher up.'); }
    if (none.length && none.length < c.floors) out.push(up(M.and(none.map(name))) + (none.length > 1 ? ' have nobody yet and are' : ' has nobody yet and is') + ' left out of the building.');
    return out;
  };

  /* where somebody stands or sits, from the place the team works in */
  function station(p, kind) {
    var t = M.fold(p.title);
    if (/^(exec|director)$/.test(p.level)) return 'office';
    if (/\b(reception|receptionist|cashier|teller|front desk|counter|empfang|rececionista|recepcionista|caixa|kasse)\b/.test(t)) return 'counter';
    if (!p.hands) return 'desk';
    return { factory: 'bench', warehouse: 'floor', dock: 'floor', lot: 'floor', garage: 'bay', store: 'floor', ward: 'bay', clinic: 'bay', lab: 'bench', branch: 'counter' }[kind] || 'desk';
  }
  /* what somebody is doing right now: their own steps, as "Checking the invoice" */
  function tasksOf(c, p, flows) {
    var out = [];
    flows.forEach(function (f) { f.steps.slice(0, 4).forEach(function (s) { var g = M.ing(s.text); out.push(text(g ? g.charAt(0).toUpperCase() + g.slice(1) : 'Working on "' + (f.name || 'a workflow') + '": ' + s.text, 110).replace(/[\s.]+$/, '')); }); });
    if (out.length) return out.slice(0, 8);
    var job = M.similarJobs(p.title, p.team && c.teams[p.team] ? c.teams[p.team].name : '', 1)[0], like = job && !job.role.short ? (job.role.tasks || []).filter(function (t) { return t.indexOf('{') < 0; }).slice(0, 3) : [];
    return like.length ? like.map(function (t) { return 'Waiting to describe this job (a similar one: ' + t.charAt(0).toLowerCase() + t.slice(1) + ')'; }) : ['Waiting to describe this job'];
  }
  function hoursText(h, title) {
    if (!(h > 0)) return '';
    var m = Math.round(h * 60); if (m < 1) return '';
    return m < 60 ? 'about ' + (m >= 10 ? Math.round(m / 5) * 5 : m) + ' minutes per ' + title : 'about ' + round1(h) + (round1(h) === 1 ? ' hour per ' : ' hours per ') + title;
  }
  function time(min) { return min >= 120 ? { value: round1(min / 60), unit: 'h', per: 'run' } : { value: min > 0 && min < 10 ? Math.max(0.1, round1(min)) : Math.round(min), unit: 'min', per: 'run' }; }

  /* Who sits where, for the drawing and for the building: [{ key, name, kind, floor, people, open }]. Whoever has no team sits
     with their boss. Seats nobody has a name for belong to the teams first; what is left of the size of the company is spread
     over the teams nobody has counted. Without any team every floor is one */
  M.seating = function (c, top) {
    top = top || c.people[c.topKey] || null;
    var n = Math.max(1, c.floors || 1), by = {}, home = {}, i, sum = 0, max = M.LIMITS.people;
    var teams = M.teamList(c).map(function (t) { return { key: t.key, name: t.name, kind: t.kind, floor: Math.min(t.floor, n - 1), size: t.size, people: [], open: 0 }; }), none = !teams.length;
    if (none) for (i = 0; i < n; i++) teams.push({ key: 'level' + i, name: n < 2 ? 'Everybody' : i ? 'Floor ' + i : 'Ground floor', kind: i && i === n - 1 ? 'exec' : 'office', floor: i, size: 0, people: [], open: 0, made: true });
    teams.forEach(function (t) { by[t.key] = t; });
    var first = none ? teams[teams.length - 1] : teams[0], order = M.tree(c).map(function (x) { return x.p; }); if (!order.length && top) order = [top];
    order.forEach(function (p) { var t = p.team && by[p.team] || p.boss && home[p.boss] || (p !== top && top && home[top.key]) || first; home[p.key] = t; t.people.push(p); });
    teams.forEach(function (t) { t.open = Math.max(0, t.size - t.people.length); sum += t.people.length + t.open; });
    var spare = Math.max(0, Math.min(c.size || 0, max) - sum), into = teams.filter(function (t) { return !t.size && t.kind !== 'exec'; }); if (!into.length) into = teams.filter(function (t) { return !t.size; }); if (!into.length) into = teams;
    for (i = 0; i < spare; i++) into[i % into.length].open++;
    return teams;
  };

  M.toOrg = function (c) {
    var people = M.vals(c.people), names = {}, counts = {}, top = c.people[c.topKey] || null;
    if (!top) { top = { key: 'nobody', name: '', title: 'Owner', level: 'exec', team: null, boss: null, status: 'named', about: '', day: [], tools: [], pain: '', hands: false }; people = [top]; }
    var title = function (p) { return text(p.title || (p === top ? 'Owner' : 'Job title still open'), 60); };
    var rid = function (k) { return 'r_' + k; };

    var teams = M.seating(c, top).filter(function (t) { return t.people.length + t.open > 0; }), home = {}; teams.forEach(function (t) { t.people.forEach(function (p) { home[p.key] = t; }); });

    var est = {}, flowsOf = {};
    people.forEach(function (p) { flowsOf[p.key] = []; });
    M.vals(c.flows).forEach(function (f) { if (flowsOf[f.owner]) { flowsOf[f.owner].push(f); est[f.key] = M.assess(f, c); } });

    function role(p, t, boss) {
      var fl = flowsOf[p.key], open = M.isOpen(c, p), hours = 0, best = null, tools = p.tools.slice();
      fl.forEach(function (f) { var a = est[f.key]; hours += a.hoursBack; if (a.first >= 0 && (!best || a.steps[a.first].saved * a.week > best.v)) best = { v: a.steps[a.first].saved * a.week, s: a.steps[a.first] }; f.steps.forEach(function (s) { if (s.tool && tools.indexOf(s.tool) < 0) tools.push(s.tool); }); });
      var g = best ? M.ing(best.s.text) : null, pain = p.pain || fl.map(function (f) { return f.pain; }).filter(Boolean)[0] || '';
      var r = { id: rid(p.key), title: title(p), level: p.level, sizes: [1, 1, 1], station: station(p, t.kind), hands: !!p.hands, tasks: tasksOf(c, p, fl), salary: null,
        about: open ? 'I have not described my job yet, so this part of the map is still open.' : p.about ? text(firstPerson(p.about) ? end(p.about) : 'My job in my own words: ' + end(p.about), 420) : 'I work here as ' + title(p) + '. The rest of my job is still open on this map.',
        day: p.day.map(function (d) { return text(end(d)); }), pain: text(end(pain)), tools: tools.slice(0, 6).map(function (x) { return text(x, 44); }),
        ai: best && hours > 0 ? { hours: Math.min(32, round1(hours)), first: text(g || 'the step "' + best.s.text + '"', 110) } : null };
      if (boss) r.reportsTo = rid(boss.key);
      names[r.id] = { key: p.key, name: p.name || title(p), first: M.first(p.name) || title(p), last: last(p.name), open: open, voice: p.voice || null };
      counts[r.id] = 1;
      return r;
    }
    function bossOf(p) { return p === top ? null : c.people[p.boss] || top; }

    /* outside parties: each a plot next to the building. Too many of them share one */
    var weight = {}; M.vals(c.flows).forEach(function (f) { f.gets.forEach(function (d) { weight[d.from] = (weight[d.from] || 0) + 1; }); f.gives.forEach(function (d) { weight[d.to] = (weight[d.to] || 0) + 1; }); });
    var outs = M.vals(c.outside).sort(function (a, b) { return (weight[b.key] || 0) - (weight[a.key] || 0) || (a.key < b.key ? -1 : 1); }), shown = outs.length > SITES ? outs.slice(0, SITES - 1) : outs, sid = {};
    var STAY = { store: 'browsing', branch: 'counter', clinic: 'waiting', ward: 'bed' }, hall = teams.filter(function (t) { return STAY[t.kind]; })[0], greeted = false;
    var stakeholders = shown.map(function (s) {
      sid[s.key] = 'sh_' + s.key;
      var o = { id: sid[s.key], name: text(s.name, 40), kind: s.kind, about: text(end(s.about) || (OS.SH_KINDS[s.kind] || 'Outside party') + ' of ' + (c.name || 'this company') + '. Not described yet.') };
      if (s.kind === 'customer' && hall && !greeted) { greeted = true; o.onsite = { dept: 't_' + hall.key, place: STAY[hall.kind], count: [2, 2, 2], doing: ['Waiting to be served', 'Asking a question'] }; }
      return o;
    });
    if (outs.length > shown.length) { stakeholders.push({ id: 'sh_more', name: 'Other outside parties', kind: 'partner', about: OS.plural(outs.length - shown.length, 'more party', 'more parties') + ' this company deals with, together on one plot.' }); outs.slice(shown.length).forEach(function (s) { sid[s.key] = 'sh_more'; }); }

    function ref(k) { return flowsOf[k] ? rid(k) : sid[k] || null; }
    function workflow(f) {
      var a = est[f.key], s = M.suggest(f, a, c), own = c.people[f.owner], fl = [];
      function hand(d, from, to) { if (from && to && from !== to) fl.push({ doc: text(d.doc || 'Something not named yet', 60), from: from, to: to, what: text(end(d.what) || 'What is in it has not been described yet.') }); }
      f.gets.forEach(function (d) { hand(d, ref(d.from), rid(f.owner)); }); f.gives.forEach(function (d) { hand(d, rid(f.owner), ref(d.to)); });
      return { id: 'w_' + f.key, name: text(f.name || 'Workflow without a name', 60), trigger: text(end(f.trigger) || 'What starts it is still open.'),
        manual: { steps: f.steps.length ? f.steps.map(function (x) { return text(x.text + (x.tool ? ' (' + x.tool + ')' : ''), 150); }) : ['Not described yet'], time: time(a.minutes), pain: text(end(f.pain)) },
        ai: { summary: text(s.summary), tools: s.tools, steps: s.steps.length ? s.steps.map(function (x) { return { by: x.by, text: text(x.text, 150) }; }) : [{ by: 'human', text: 'Describe the steps first' }], time: time(a.after) },
        saving: { pct: a.pct, perWeek: hoursText(a.hoursBack, title(own)) },
        basis: 'Estimate. Based on simple rules for each kind of step and on the times entered here' + (a.gaps.length ? '. Still rough: ' + a.gaps[0] : '.'),
        flows: fl, open: a.sure !== 'good' };
    }

    var tot = M.count(c), prog = M.progress(c), floors = [];
    var depts = teams.map(function (t) {
      var list = t.people.filter(function (p) { return p !== top; }), inTeam = {}; t.people.forEach(function (p) { inTeam[p.key] = 1; });
      list.sort(function (a, b) { var x = bossOf(a), y = bossOf(b); return (inTeam[x.key] && x !== top ? 1 : 0) - (inTeam[y.key] && y !== top ? 1 : 0) || M.LEVELS.indexOf(a.level) - M.LEVELS.indexOf(b.level); });      // whoever leads the team first
      var head = t.people.indexOf(top) >= 0 ? top : list[0] || top;
      var d = { id: 't_' + t.key, name: text(t.name, 60), purpose: 'Has ' + OS.plural(t.people.length + t.open, 'person', 'people') + (t.open ? ', ' + t.open + ' of them without a name so far' : '') + '.', exec: rid(list[0] ? bossOf(list[0]).key : top.key), kind: t.kind, place: t.kind, meetings: ['Team meeting'], head: rid(head.key),
        roles: list.map(function (p) { return role(p, t, bossOf(p)); }), workflows: [], floor: t.floor };
      if (t.open) {
        var seat = { id: 'o_' + t.key, title: 'Open seat', level: 'staff', sizes: [t.open, t.open, t.open], station: { factory: 'bench', warehouse: 'floor', dock: 'floor', lot: 'floor', garage: 'bay', store: 'floor', lab: 'bench' }[t.kind] || 'desk', tasks: ['Waiting for a name and a description'], reportsTo: rid(head.key),
          about: 'I am a seat in ' + t.name + ' that nobody has a name for yet.', day: [], pain: '', tools: [], salary: null, ai: null };
        d.roles.push(seat); counts[seat.id] = t.open; names[seat.id] = { key: null, name: 'Open seat', first: 'Open seat', last: '', open: true, seats: true };
      }
      t.people.forEach(function (p) { flowsOf[p.key].forEach(function (f) { d.workflows.push(workflow(f)); }); });
      d._top = t.people.indexOf(top) >= 0;
      floors[t.floor] = (floors[t.floor] || []).concat([d.id]);
      return d;
    });
    var boss = role(top, home[top.key] || teams[0], null); boss.short = ''; boss.level = 'exec';
    var plan = []; floors.forEach(function (list, f) { if (list && list.length) plan.push({ floor: f, depts: list }); });
    var org = { id: ID, exact: true, sample: !!c.sample, label: c.sample ? 'Sample company' : 'Your company', sizeName: 'Beta', company: text(c.name || 'Your company', 60), sector: text(c.sector || 'Not described yet', 80),
      summary: text(end(c.about)) || OS.plural(tot.total, 'person', 'people') + ' on ' + OS.plural(plan.length, 'floor') + '. ' + (prog.done ? prog.done + ' of them ' + (prog.done === 1 ? 'has' : 'have') + ' described their work so far.' : 'Nobody has described their work yet.'),
      valueChain: [], stakeholders: stakeholders, execs: [boss], departments: depts, quests: [], quiz: [], counts: counts, names: names, plan: plan };
    org.sizeIdx = sizeFor(org);
    return org;
  };

  /* The smallest of the four buildings that takes the fullest floor. Measured with js/core/layout.js: the numbers leave some
     room to spare, a vehicle workshop and a loading dock need more of it than desks do. */
  var FIT = [36, 56, 84, FULL], TEAMS = [4, 5, 6, 99], WIDE = { garage: 2.2, dock: 1.8, lot: 1.3, branch: 1.1 };
  function sizeFor(org) {
    var n = {}, need = 0;
    org.departments.forEach(function (d) { n[d.id] = d.roles.reduce(function (a, r) { return a + (org.counts[r.id] || 0); }, d._top ? 1 : 0) * (WIDE[d.place] || 1); });
    org.plan.forEach(function (f) {
      var sum = Math.min(FULL, f.depts.reduce(function (a, id) { return a + n[id]; }, 0)), i = 0;
      while (i < 3 && (sum > FIT[i] || f.depts.length > TEAMS[i])) i++;
      need = Math.max(need, i);
    });
    return need;
  }

  /* ---------- the world of an exact company ---------- */
  function exactWorld(org, build, seed) {
    // the engine puts the leaders into the department of kind "exec": for this company that is wherever the top person sits
    org.departments.forEach(function (d) { d.kind = d._top ? 'exec' : d.place === 'exec' ? 'office' : d.place; });
    var w; try { w = build(org, 1, seed); } finally { org.departments.forEach(function (d) { d.kind = d.place; }); }
    var seats = 0;
    w.people.forEach(function (p) {
      if (p.outside) { p.name = p.first = p.title; p.last = ''; return; }                   // nobody outside gets an invented name
      var who = org.names[p.roleId]; if (!who) return;
      p.name = who.seats ? 'Open seat ' + (++seats) : who.name; p.first = who.seats ? p.name : who.first; p.last = who.last; p.mapKey = who.key; p.open = who.open; p.seat = !!who.seats;
      p.voice = who.voice || OS.voiceOf(who.first);
    });
    w.depts.forEach(function (d) { d.kind = d.raw.place; var h = w.roles[d.raw.head]; if (h && h.people.length) d.headId = h.people[0]; });
    w.people.forEach(function (p) { if (!p.outside) p.isHead = p.id !== w.topId && !p.seat && w.deptById[p.deptId].headId === p.id && p.reports.length > 0; });

    // floors as entered: each team one part, a team of more than PART people several, a floor with more than FULL people continues on the next
    var floors = [];
    function open(from) { var f = { index: floors.length, deptIds: [], units: [], count: 0, staff: [], visitors: [], entered: from }; floors.push(f); return f; }
    w.depts.forEach(function (d) { d.floors = []; });
    org.plan.forEach(function (pl) {
      var f = open(pl.floor);
      pl.depts.forEach(function (id) {
        var d = w.deptById[id]; if (!d) return;
        var k = Math.max(1, Math.ceil(d.people.length / PART)), at = 0;
        for (var i = 0; i < k; i++) {
          var part = d.people.slice(at, at += Math.ceil((d.people.length - at) / (k - i)));
          if (f.units.length && f.count + part.length > FULL) f = open(pl.floor);
          f.units.push({ deptId: id, kind: d.kind, part: i, parts: k, staff: part, visitors: [], floor: f.index }); f.count += part.length;
          if (f.deptIds.indexOf(id) < 0) f.deptIds.push(id); if (d.floors.indexOf(f.index) < 0) d.floors.push(f.index);
          for (var q = 0; q < part.length; q++) { w.people[part[q]].floor = f.index; f.staff.push(part[q]); }
        }
      });
    });
    w.depts.forEach(function (d) { d.floor = d.floors[0]; });
    floors.forEach(function (f) {
      f.label = f.index === 0 ? 'G' : String(f.index);
      f.name = f.deptIds.map(function (id) { var d = w.deptById[id]; return d.name + (d.floors.length > 1 ? ' (' + (d.floors.indexOf(f.index) + 1) + ' of ' + d.floors.length + ')' : ''); }).join(' + ');
      f.kinds = f.units.map(function (u) { return u.kind; });
    });
    w.stakeholders.forEach(function (s) { s.visitorIds.forEach(function (id) { var p = w.people[id], d = w.deptById[p.deptId], f = floors[d.floor]; p.floor = f.index; f.visitors.push(id); f.units.filter(function (u) { return u.deptId === d.id; })[0].visitors.push(id); }); });
    w.floors = floors;
    w.flows.forEach(function (f) { f.fromFloor = w.people[f.fromId].floor; f.toFloor = w.people[f.toId].floor; f.crossFloor = f.fromFloor !== f.toFloor; });
    w.sizeIdx = org.sizeIdx;
    return w;
  }

  /* The street door. The example companies never have a workshop, a ward, a clinic or a laboratory alone on the ground floor;
     a mapped company may, and such a team fills the whole front with its own things. So the place for the door is a passage
     while the floor is furnished (2, see FP.isFree in js/core/layout.js). Where an inner wall or a line of machines ends up in
     it, the floor counts as tight: the building is laid out again, a little wider, with the door at the best gap of this try.
     Until then, and if nothing better turns up, a door will do whose middle 1.6 meters are free: people still get in. */
  var FP = OS.LayoutParts && OS.LayoutParts.FP, street = { world: null, x: 0, n: 0, been: {} };
  function mapped(F) { return F.fl.index === 0 && !!F.L.world.org.exact && !F.hall; }
  function hasDoor(F) { return (F.openings || []).some(function (o) { return o.kind === 'door'; }); }
  function bestGap(F) {
    var lo = F.ox + 2.9, hi = -F.ox - 2.9, best = 0, least = 1e9, x, b = F.span(F.zS - 2.2, F.zS - 0.4, F.oz);
    for (x = Math.ceil(lo * 2) / 2; x <= hi; x += 0.5) {
      var a = F.span(x - 1.3, x + 1.3, F.ox), n = Math.abs(x) / 1000 + (street.been[x] || 0) * 3, i, j;
      for (i = a[0]; i <= a[1]; i++) for (j = b[0]; j <= b[1]; j++) if (F.occ[j * F.cols + i] || F.keep[j * F.cols + i] === 2) { n++; break; }
      if (n < least) { least = n; best = x; }
    }
    return best;
  }
  function narrow(deep) { return function (x0, z0, x1, z1, keep) { var m = (x0 + x1) / 2; return FP.isFree.call(this, m - 0.8, z1 - deep, m + 0.8, z1, keep); }; }
  if (FP && FP.furnish && FP.entrance && FP.mark && FP.span && FP.isFree && !FP.furnish.exact) {
    var furnish0 = FP.furnish, entrance0 = FP.entrance;
    FP.furnish = function () {
      if (!mapped(this)) return furnish0.apply(this, arguments);
      if (street.world !== this.L.world) street = { world: this.L.world, x: 0, n: 0, been: {} };
      var self = this, x = street.x, hold = function (v) { self.mark(self.keep, x - 1.3, self.zS - 2.3, x + 1.3, self.zS - 0.3, v); };
      hold(2); furnish0.apply(this, arguments); if (!hasDoor(this)) hold(1);
    };
    FP.entrance = function () {
      entrance0.apply(this, arguments); if (!mapped(this) || hasDoor(this)) return;
      var x = bestGap(this), deep; street.been[street.x] = (street.been[street.x] || 0) + 1;
      for (deep = 1.8; deep > 0.8 && !hasDoor(this); deep -= 0.9) {
        this.warn = this.warn.filter(function (w) { return w !== 'no room for an entrance'; });
        this.isFree = narrow(deep); entrance0.apply(this, arguments); delete this.isFree;
      }
      if (++street.n < 3 || !hasDoor(this)) { street.x = x; this.tight = true; }
    };
    FP.furnish.exact = true;
    var layout0 = OS.buildLayout;      // every layout starts from nothing: the same company gives the same building again
    OS.buildLayout = function () { street = { world: null, x: 0, n: 0, been: {} }; return layout0.apply(this, arguments); };
  }

  if (OS.buildWorld && !OS.buildWorld.exact) {
    var build0 = OS.buildWorld, all0 = OS.headcounts, one0 = OS.headcount;
    OS.headcounts = function (org) { return org && org.exact ? [org.counts, org.counts, org.counts, org.counts] : all0(org); };
    OS.headcount = function (org, i) { return org && org.exact ? org.counts : one0(org, i); };
    OS.buildWorld = function (org, sizeIdx, seed) { return org && org.exact ? exactWorld(org, build0, seed) : build0(org, sizeIdx, seed); };
    OS.buildWorld.exact = true;
  }

  /* The estimates behind the cards, the shadowing and the progress pie. For the own company they count hours, never money:
     nobody's pay is asked for here. People without an estimate have no entry, so nothing is shown for them */
  var cacheOf = null, cache = null;
  function entries() {
    var org = (root.ORGSIM_DATA || {})[ID]; if (!org) return [];
    if (cacheOf === org) return cache;
    cacheOf = org; cache = [];
    function put(r, d, level) {
      if (!org.names[r.id] || org.names[r.id].seats || !r.ai) return;
      cache.push({ key: ID + ':' + r.id, orgId: ID, orgLabel: org.label, company: org.company, roleId: r.id, title: r.title, level: level, levelIdx: OS.levelIndex(level), deptId: d ? d.id : '', deptName: d ? d.name : '', sizes: [1, 1, 1, 1], headcount: 1,
        salary: null, salaryMid: 0, estimated: true, hours: r.ai.hours, pct: Math.min(1, r.ai.hours / 40), hourly: 0, valuePerPerson: 0, value: r.ai.hours, first: r.ai.first, pain: r.pain });
    }
    var td = org.departments.filter(function (d) { return d._top; })[0]; put(org.execs[0], td, 'exec');
    org.departments.forEach(function (d) { d.roles.forEach(function (r) { put(r, d, r.level); }); });
    return cache;
  }
  var P = OS.Potential;
  if (P && !P.exact) {
    var org0 = P.org, get0 = P.get, tot0 = P.total;
    P.org = function (id) { return id === ID ? entries() : org0(id); };
    P.get = function (id, roleId) { return id === ID ? entries().filter(function (e) { return e.roleId === roleId; })[0] || null : get0(id, roleId); };
    P.total = function (id) { return id === ID ? entries().reduce(function (a, e) { return a + e.value; }, 0) : tot0(id); };
    P.exact = true;
  }

  /* puts the company where the engine looks for datasets. OS.ORG_ORDER stays as it is: the start map is about the ten examples */
  M.register = function (c) { root.ORGSIM_DATA = root.ORGSIM_DATA || {}; return (root.ORGSIM_DATA[ID] = M.toOrg(c)); };
})(typeof window !== 'undefined' ? window : globalThis);
