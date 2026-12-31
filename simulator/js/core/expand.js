/* Cutaway: turns one organization dataset and a size into a concrete world:
   named people with reporting lines, departments on floors, outside stakeholders with their sites,
   and document flows between specific people. Pure data, no rendering. Works in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  var FIRST = ['Ana', 'Bruno', 'Carla', 'Diogo', 'Elena', 'Filipe', 'Grace', 'Hugo', 'Inês', 'João', 'Kira', 'Lucas', 'Marta', 'Nuno', 'Olivia', 'Pedro', 'Quinn', 'Rita', 'Sofia', 'Tiago', 'Uma', 'Vasco', 'Wendy', 'Xavier', 'Yara', 'Zoe', 'Adam', 'Beatriz', 'Chen', 'Daniela', 'Emil', 'Fatima', 'Gabriel', 'Hannah', 'Ivan', 'Julia', 'Kenji', 'Laura', 'Miguel', 'Nadia', 'Omar', 'Paula', 'Rafael', 'Sara', 'Ursula', 'Victor', 'Wei', 'Ximena', 'Yusuf', 'Amara', 'Camila', 'Dmitri', 'Esther', 'Felix', 'Gloria', 'Henrik', 'Isabel', 'Jamal', 'Katya', 'Leo', 'Maya', 'Noah', 'Oksana', 'Priya', 'Selma', 'Theo', 'Valentina', 'William', 'Aisha', 'Bernardo', 'Clara', 'David', 'Eva', 'Francisco', 'Helena', 'Igor', 'Joana', 'Karim', 'Lena', 'Mateus', 'Nina', 'Oscar', 'Petra', 'Ricardo', 'Simone', 'Tariq', 'Vera', 'Zara', 'Anton', 'Bianca', 'Caio', 'Dalia', 'Enzo', 'Freya', 'Goran', 'Ingrid'];
  var LAST = ['Almeida', 'Batista', 'Carvalho', 'Duarte', 'Esteves', 'Ferreira', 'Gomes', 'Henriques', 'Lopes', 'Martins', 'Nunes', 'Oliveira', 'Pereira', 'Ramos', 'Santos', 'Teixeira', 'Vieira', 'Silva', 'Costa', 'Rocha', 'Müller', 'Schmidt', 'Rossi', 'Bianchi', 'García', 'Fernández', 'Dubois', 'Laurent', 'Novak', 'Kowalski', 'Andersson', 'Nielsen', 'Jansen', 'de Vries', 'Murphy', 'Byrne', 'Smith', 'Taylor', 'Brown', 'Wilson', 'Clark', 'Lewis', 'Walker', 'Hall', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips', 'Evans', 'Turner', 'Tanaka', 'Sato', 'Kim', 'Park', 'Chen', 'Wang', 'Li', 'Zhang', 'Singh', 'Patel', 'Khan', 'Ahmed', 'Hassan', 'Ali', 'Okafor', 'Mensah', 'Diallo', 'Ndlovu', 'Haddad', 'Cohen', 'Levi', 'Petrov', 'Ivanov', 'Popescu', 'Horvat', 'Yilmaz', 'Demir', 'Moreau', 'Lindqvist', 'Virtanen', 'Marques', 'Pinto', 'Sousa', 'Cardoso', 'Reis', 'Fonseca'];
  var COMPANIES = ['Alder & Pine', 'Brightside Foods', 'Calder Freight', 'Dunmore Hotels', 'Eastbank Motors', 'Fernhill Dairy', 'Greyrock Mining', 'Hollis Pharma', 'Ironbridge Steel', 'Juniper Cafes', 'Kestrel Air Cargo', 'Larkfield Textiles', 'Mossgate Builders', 'Northwind Energy', 'Oakhurst Schools', 'Pinecrest Clinics', 'Quayside Marine', 'Redfern Plastics', 'Silverline Transit', 'Thornbury Farms'];

  /* Per size: how floors fill up, and how many copies of every document flow travel between different pairs of people.
     cap: people on a floor, max: zones on a floor. Startup and mid-size companies share floors, a large company gives
     every department a floor of its own. A corporation (`part`) also keeps every floor to one department, but a
     department is cut into parts of at most about `part` people, two to a floor: two wings around the core. */
  var FLOORS = [{ cap: 9, max: 4 }, { cap: 16, max: 2 }, { cap: 9999, max: 1 }, { cap: 9999, max: 2, part: 50 }];
  var COPIES = [1, 1, 2, 4];
  var WIDE = 14, SNAP = 4;

  /* fill the placeholders of a task template */
  OS.fillTask = function (tpl, r) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) {
      switch (k) {
        case 'n': return String(r.int(10000, 99999));
        case 'name': return r.pick(FIRST) + ' ' + r.pick(LAST);
        case 'co': return r.pick(COMPANIES);
        case 'amt': { var v = r.range(500, 48000); var p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return '€' + (Math.round(v / p) * p).toLocaleString('en-US'); }
        case 'bigamt': return '€' + r.range(0.2, 38).toFixed(1) + 'M';
        case 'pct': return String(r.int(2, 30));
        case 'count': return String(r.int(3, 40));
        case 'time': return (r.int(8, 17) < 10 ? '0' : '') + r.int(8, 17) + ':' + r.pick(['00', '15', '30', '45']);
        default: return m;
      }
    });
  };

  /* which kind of physical place an outside party has, unless the dataset says so */
  OS.inferSite = function (sh) {
    if (sh.site) return sh.site;
    var n = (sh.name + ' ' + (sh.about || '')).toLowerCase();
    var rules = [
      [/\bcourt|tribunal|\bjudge/, 'court'], [/\bport\b|\bterminal|ocean carrier|shipping line|\bvessel/, 'port'], [/airline|airport|air cargo/, 'airport'],
      [/customs|regulator|authority|tax|ministry|agency of|supervis|council|police|registry|government|inspector|certification|notified body/, 'government'],
      [/truck|driver|haulier|carrier|courier|parcel|tow|freight/, 'depot'], [/body shop|repair|workshop|garage|mechanic/, 'workshop'],
      [/dealer|car manufacturer|automaker|vehicle manufacturer|used-car|remarket/, 'dealership'],
      [/cloud|data center|datacenter|hosting|data vendor|data provider/, 'datacenter'],
      [/bank|investor|lender|payment provider|acquirer|financ|shareholder|venture/, 'bank'],
      [/hospital|clinic|physician|doctor|ambulance|medical provider|gp\b/, 'clinic'],
      [/distributor|wholesal|warehouse|consignee|receiver/, 'warehouse'],
      [/supplier|manufacturer|factory|brand|vendor of parts|component/, 'factory'],
      [/shop|store|retailer|merchant/, 'shop'],
      [/patient|policyholder|renter|shopper|customer|consumer|relative|family|candidate|resident|borrower|account holder|traveler|tenant/, 'home']
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(n)) return rules[i][1];
    return sh.kind === 'authority' ? 'government' : sh.kind === 'supplier' ? 'factory' : sh.kind === 'payer' ? 'bank' : sh.kind === 'customer' ? 'home' : 'office';
  };

  /* size-independent totals for one dataset: what there is to discover */
  OS.orgStats = function (org) {
    var roles = [], docs = [], wfs = [], seen = {};
    (org.execs || []).forEach(function (e) { roles.push(e.id); });
    (org.departments || []).forEach(function (d) {
      d.roles.forEach(function (r) { roles.push(r.id); });
      (d.workflows || []).forEach(function (w) { wfs.push(w.id); (w.flows || []).forEach(function (f) { if (!seen[f.doc]) { seen[f.doc] = 1; docs.push(f.doc); } }); });
    });
    return { depts: (org.departments || []).map(function (d) { return d.id; }), roles: roles, docs: docs, workflows: wfs, stakeholders: (org.stakeholders || []).map(function (s) { return s.id; }), quests: (org.quests || []).map(function (q) { return q.id; }) };
  };

  /* ------------------------------------------------------------------ headcount
     How many people hold each role at each company size. A dataset gives three numbers per role,
     sizes: [startup, mid, large], which are the shape of the company. The app needs exact totals
     (OS.SIZES[i].n: 16, 64, 256 and 1,024 employees), so the numbers are fitted here:
       sizes 0 to 2   start from the dataset and move people into (or out of) the senior and staff roles,
                      in proportion to their size, until the total is exact. A role that has nobody stays
                      empty, the other levels keep the dataset's numbers, and no role shrinks as the company grows.
       size 3         grows the fitted Large company by level: C-suite and department heads stay as they are,
                      every manager role gets one manager for every nine direct reports (a manager role nobody
                      reports to triples), seniors, staff and interns take the rest in proportion.
     A dataset whose own total is far from the target (the small sample) keeps its numbers, and four times
     its Large total at size 3. Pure: depends on the dataset only. Returns { roleId: n } for execs and roles. */
  var HC = typeof WeakMap === 'function' ? new WeakMap() : null;
  /* n whole units split over the weights: largest remainder, ties to the bigger weight, then to the earlier one */
  function share(n, weights) {
    var W = 0, out = [], order = [], rest = n, i;
    for (i = 0; i < weights.length; i++) W += weights[i];
    if (!(W > 0) || n <= 0) return weights.map(function () { return 0; });
    for (i = 0; i < weights.length; i++) { var q = n * weights[i] / W, f = Math.floor(q + 1e-9); out.push(f); rest -= f; order.push({ i: i, r: q - f, w: weights[i] }); }
    order.sort(function (a, b) { return (Math.abs(b.r - a.r) > 1e-9 ? b.r - a.r : 0) || b.w - a.w || a.i - b.i; });
    for (i = 0; i < rest; i++) out[order[i % order.length].i]++;
    return out;
  }
  function hcItems(org) {
    var items = [];
    (org.execs || []).forEach(function (e, i) { items.push({ id: e.id, level: 'exec', sizes: e.sizes || [], top: i === 0, boss: null }); });
    (org.departments || []).forEach(function (d) {
      (d.roles || []).forEach(function (ro, ri) { items.push({ id: ro.id, level: ro.level, sizes: ro.sizes || [], top: false, boss: ri === 0 ? null : (ro.reportsTo || d.roles[0].id) }); });
    });
    return items;
  }
  var GROW = [['senior', 'staff'], ['intern'], ['manager'], ['director'], ['exec']];
  function hcFit(items, v, floorOf, target) {
    var sum = 0, t, i;
    for (i = 0; i < v.length; i++) sum += v[i];
    var diff = target - sum;
    for (t = 0; t < GROW.length && diff !== 0; t++) {
      var idx = [], w = [];
      for (i = 0; i < items.length; i++) {
        if (GROW[t].indexOf(items[i].level) < 0 || items[i].top) continue;
        var room = diff > 0 ? v[i] : v[i] - floorOf(i);
        if (room > 0) { idx.push(i); w.push(room); }
      }
      if (!idx.length) continue;
      var take = diff > 0 ? diff : Math.min(-diff, w.reduce(function (a, b) { return a + b; }, 0));
      var parts = share(take, w);
      for (i = 0; i < idx.length; i++) v[idx[i]] += diff > 0 ? parts[i] : -parts[i];
      diff += diff > 0 ? -take : take;
    }
    return v;
  }
  function hcCorp(items, large, target) {
    var byId = {}, v = large.slice(), i, mgr = [], ic = [], reports = {};
    items.forEach(function (it, k) { byId[it.id] = k; });
    function bossOf(k) { var b = items[k].boss, guard = 0; while (b != null && byId[b] != null && large[byId[b]] === 0 && guard++ < 12) b = items[byId[b]].boss; return b != null && byId[b] != null ? byId[b] : -1; }
    items.forEach(function (it, k) {
      if (!large[k]) return;
      if (it.level === 'manager') mgr.push(k); else if (it.level === 'senior' || it.level === 'staff' || it.level === 'intern') ic.push(k);
      var b = bossOf(k); if (b >= 0) (reports[b] = reports[b] || []).push(k);
    });
    var fixed = 0;
    for (i = 0; i < items.length; i++) if (mgr.indexOf(i) < 0 && ic.indexOf(i) < 0) fixed += large[i];
    var icW = ic.map(function (k) { return large[k]; });
    mgr.forEach(function (k) { v[k] = Math.round(large[k] * 3); });
    for (var pass = 0; pass < 8; pass++) {
      var m = 0; mgr.forEach(function (k) { m += v[k]; });
      var parts = share(Math.max(0, target - fixed - m), icW);
      ic.forEach(function (k, q) { v[k] = Math.max(large[k], parts[q]); });
      var changed = false;
      mgr.forEach(function (k) {
        var R = 0; (reports[k] || []).forEach(function (q) { R += v[q]; });
        // a manager of people: one for every nine direct reports. A manager role nobody reports to (a counsel, a risk manager) simply triples
        var n = R > 0 ? Math.max(large[k], Math.round(R / 9)) : Math.round(large[k] * 3);
        if (R / n > 12) n = Math.ceil(R / 12);
        if (n !== v[k]) { v[k] = n; changed = true; }
      });
      if (!changed) break;
    }
    // the passes may stop one step short of settling: whatever is left over goes to (or comes from) seniors and staff
    return hcFit(items, v, function (k) { return large[k]; }, target);
  }
  function hcBuild(org) {
    var items = hcItems(org), all = [], prev = null, s;
    function near(total, target) { return Math.abs(total - target) <= target * 0.25; }
    var full = true;
    for (s = 0; s < 3; s++) {
      var raw = items.map(function (it) { return it.sizes[s] || 0; });
      var v = raw.map(function (n, k) { return prev ? Math.max(n, prev[k]) : n; });
      var target = OS.SIZES[s].n, ok = near(raw.reduce(function (a, b) { return a + b; }, 0), target);
      if (s === 2) full = ok;
      if (ok) hcFit(items, v, (function (p, vv) { var lo = vv.map(function (n, k) { return Math.max(p ? p[k] : 0, Math.min(n, 1)); }); return function (k) { return lo[k]; }; })(prev, v), target);
      all.push(v); prev = v;
    }
    var largeTotal = prev.reduce(function (a, b) { return a + b; }, 0);
    all.push(hcCorp(items, prev, full ? OS.SIZES[3].n : largeTotal * 4));
    return all.map(function (v) { var o = {}; items.forEach(function (it, k) { o[it.id] = v[k]; }); return o; });
  }
  OS.headcounts = function (org) {
    var c = HC && HC.get(org);
    if (!c) { c = hcBuild(org); if (HC) HC.set(org, c); }
    return c;
  };
  OS.headcount = function (org, sizeIdx) { return OS.headcounts(org)[OS.clamp(sizeIdx | 0, 0, OS.SIZES.length - 1)]; };
  /* visitors of an outside party inside the building: the dataset gives three numbers, a corporation has one and a half times the Large one */
  OS.visitorCount = function (onsite, sizeIdx) {
    var c = (onsite && onsite.count) || [];
    return sizeIdx >= 3 ? Math.round((c[2] || 0) * 1.5) : c[sizeIdx] || 0;
  };

  OS.buildWorld = function (org, sizeIdx, seed) {
    if (OS.applyExtras) OS.applyExtras();
    sizeIdx = OS.clamp(sizeIdx | 0, 0, OS.SIZES.length - 1);
    var hc = OS.headcount(org, sizeIdx);
    var r = OS.rng(OS.hash(org.id + '|' + sizeIdx + '|' + (seed || 0)));
    var people = [], roles = {}, usedNames = {};
    var execDept = org.departments.filter(function (d) { return d.kind === 'exec'; })[0] || org.departments[org.departments.length - 1];

    function name() {
      for (var k = 0; k < 400; k++) { var f = r.pick(FIRST), l = r.pick(LAST), n = f + ' ' + l; if (!usedNames[n]) { usedNames[n] = 1; return [n, f, l]; } }
      return ['Alex Morgan ' + people.length, 'Alex', 'Morgan'];
    }
    function role(id, title, level, deptId, raw) { return (roles[id] = { id: id, title: title, level: level, levelIdx: OS.levelIndex(level), deptId: deptId, people: [], raw: raw }); }
    function person(ro, extra) {
      var nm = name();
      var p = { id: people.length, name: nm[0], first: nm[1], last: nm[2], roleId: ro.id, title: ro.title, level: ro.level, levelIdx: ro.levelIdx,
        deptId: ro.deptId, floor: 0, managerId: null, reports: [], isExec: false, isHead: false, outside: false,
        station: 'desk', tasks: (ro.raw && ro.raw.tasks) || [], task: '', activity: 'working', seed: r.int(1, 1e9),
        voice: OS.voiceOf(nm[1]) };                          // 'f' or 'm', everybody has it: the spoken voice, the pitch of mumbling, and how they look (js/render.js)
      if (ro.raw && !ro.stakeholder) { p.salary = ro.raw.salary || null; p.about = ro.raw.about || ''; p.day = ro.raw.day || []; p.pain = ro.raw.pain || ''; p.tools = ro.raw.tools || []; p.ai = ro.raw.ai || null; }
      if (extra) for (var k in extra) p[k] = extra[k];
      p.task = p.tasks.length ? OS.fillTask(p.tasks[p.seed % p.tasks.length], OS.rng(p.seed)) : '';
      people.push(p); ro.people.push(p.id);
      return p;
    }

    // ---- roles (all, even those with nobody at this size, so titles always resolve)
    org.execs.forEach(function (e) { role(e.id, e.title, 'exec', execDept.id, e); });
    org.departments.forEach(function (d) { d.roles.forEach(function (ro) { role(ro.id, ro.title, ro.level, d.id, ro); }); });

    // ---- staff
    org.execs.forEach(function (e) { for (var k = 0; k < (hc[e.id] || 0); k++) person(roles[e.id], { isExec: true, station: 'office' }); });
    org.departments.forEach(function (d) {
      d.roles.forEach(function (ro, ri) {
        for (var k = 0; k < (hc[ro.id] || 0); k++) person(roles[ro.id], { isHead: ri === 0, station: ro.station || (ro.level === 'director' ? 'office' : 'desk') });
      });
    });
    var staffCount = people.length;
    if (org.you && roles[org.you.role] && roles[org.you.role].people.length) { var me = people[roles[org.you.role].people[0]]; me.isYou = true; me.youNote = org.you.note || 'Your future seat'; }

    // ---- reporting lines
    var top = roles[org.execs[0].id].people[0];
    function bossRoleOf(id) {
      var ex = org.execs.filter(function (e) { return e.id === id; })[0];
      if (ex) return ex === org.execs[0] ? null : ex.reportsTo || org.execs[0].id;
      var ro = roles[id], d = org.departments.filter(function (x) { return x.id === ro.deptId; })[0];
      if (d.roles[0].id === id) return d.exec;
      return ro.raw.reportsTo || d.roles[0].id;
    }
    function bossesOf(id) {
      var b = bossRoleOf(id), guard = 0;
      while (b && roles[b].people.length === 0 && guard++ < 12) b = bossRoleOf(b);
      return b ? roles[b].people : [];
    }
    var load = {};
    Object.keys(roles).forEach(function (id) {
      var bosses = bossesOf(id);
      roles[id].people.forEach(function (pid) {
        if (pid === top) return;
        var list = bosses.length ? bosses : [top];
        var best = list[0];
        list.forEach(function (b) { if ((load[b] || 0) < (load[best] || 0)) best = b; });
        if (best === pid) best = top;
        load[best] = (load[best] || 0) + 1;
        people[pid].managerId = best; people[best].reports.push(pid);
      });
    });
    // A corporation is too wide for the reporting lines of the dataset: a department head would end up with
    // forty people. Whoever has more than WIDE direct reports hands groups of seniors, staff or interns of one
    // role to team leads, the largest group first, until no more than WIDE report directly: a group keeps one
    // lead for every nine people and the others report to a lead of their own role. Managers always stay direct.
    if (sizeIdx >= 3) {
      people.slice().forEach(function (b) {
        if (b.reports.length <= WIDE) return;
        var groups = {}, order = [];
        b.reports.forEach(function (id) { var q = people[id]; if (q.levelIdx < 3) return; if (!groups[q.roleId]) { groups[q.roleId] = []; order.push(q.roleId); } groups[q.roleId].push(id); });
        var pos = {}; order.forEach(function (rid, i) { pos[rid] = i; });
        order.sort(function (x, y) { return groups[y].length - groups[x].length || pos[x] - pos[y]; });
        order.forEach(function (rid) {
          var g = groups[rid]; if (g.length < 5 || b.reports.length <= WIDE) return;
          var k = Math.ceil(g.length / 9), moved = {};
          g.slice(0, k).forEach(function (id) { people[id].isLead = true; });
          g.slice(k).forEach(function (id, i) { var lead = people[g[i % k]]; people[id].managerId = lead.id; lead.reports.push(id); moved[id] = 1; });
          b.reports = b.reports.filter(function (id) { return !moved[id]; });
        });
      });
    }

    // ---- departments present at this size, with a seating order that keeps teams together
    var depts = [], deptById = {};
    org.departments.forEach(function (d) {
      var ids = people.filter(function (p) { return p.deptId === d.id; }).map(function (p) { return p.id; });
      if (!ids.length) return;
      ids.sort(function (a, b) { return people[a].levelIdx - people[b].levelIdx || a - b; });
      var order = [], seen = {};
      (function walk(list) {
        list.forEach(function (id) {
          if (seen[id] || people[id].deptId !== d.id) return;
          seen[id] = 1; order.push(id);
          walk(people[id].reports.slice().sort(function (a, b) { return people[a].levelIdx - people[b].levelIdx || a - b; }));
        });
      })(ids);
      var o = { id: d.id, name: d.name, purpose: d.purpose, kind: d.kind, exec: d.exec, meetings: d.meetings || [], workflows: d.workflows || [], people: order, headId: order[0], floor: 0, floors: [], raw: d };
      depts.push(o); deptById[d.id] = o;
    });

    // ---- floors (see FLOORS). A floor holds units: { deptId, kind, part, parts, staff, visitors, floor }, one zone each.
    //      floor.deptIds lists each department once, dept.floors every floor the department is on, dept.floor the first.
    var cfg = FLOORS[sizeIdx];
    function splitDept(d, k) {
      var ids = d.people, n = ids.length;
      if (k <= 1) return [ids.slice()];
      // a team starts at everyone who reports to the head, to an executive or to somebody in another department
      var start = ids.map(function (id, i) { var m = people[id].managerId; return i === 0 || m == null || people[m].deptId !== d.id || people[m].isHead || people[m].isExec; });
      var cuts = [0], j, q;
      for (j = 1; j < k; j++) {
        var ideal = Math.round(n * j / k), best = ideal, bd = 1e9, prev = cuts[cuts.length - 1];
        for (q = ideal - SNAP; q <= ideal + SNAP; q++) if (q > prev + SNAP && q < n - SNAP && start[q] && Math.abs(q - ideal) < bd) { bd = Math.abs(q - ideal); best = q; }
        cuts.push(Math.max(best, prev + 1));
      }
      cuts.push(n);
      var out = [];
      for (j = 0; j < k; j++) out.push(ids.slice(cuts[j], cuts[j + 1]));
      return out;
    }
    var floors = [], unitsOf = {};
    depts.forEach(function (d) {
      // a corporation: full floors of cfg.max parts each (a department of a handful of people stays in one piece)
      var nd = d.people.length, parts = splitDept(d, !cfg.part || nd < 20 ? 1 : cfg.max * Math.ceil(nd / (cfg.max * cfg.part)));
      unitsOf[d.id] = parts.map(function (ids, i) { return { deptId: d.id, kind: d.kind, part: i, parts: parts.length, staff: ids, visitors: [], floor: 0 }; });
      unitsOf[d.id].forEach(function (u) {
        var f = floors[floors.length - 1], n = u.staff.length;
        if (!f || f.units.length >= cfg.max || f.count + n > cfg.cap || (cfg.part && f.deptIds[0] !== d.id)) { f = { index: floors.length, deptIds: [], units: [], count: 0, staff: [], visitors: [] }; floors.push(f); }
        f.units.push(u); f.count += n; u.floor = f.index;
        if (f.deptIds.indexOf(d.id) < 0) f.deptIds.push(d.id);
        if (d.floors.indexOf(f.index) < 0) d.floors.push(f.index);
        u.staff.forEach(function (id) { people[id].floor = f.index; f.staff.push(id); });
      });
      d.floor = d.floors[0];
    });
    floors.forEach(function (f) {
      f.label = f.index === 0 ? 'G' : String(f.index);
      f.name = f.deptIds.map(function (id) { var d = deptById[id]; return d.name + (d.floors.length > 1 ? ' (' + (d.floors.indexOf(f.index) + 1) + ' of ' + d.floors.length + ')' : ''); }).join(' + ');
      f.kinds = f.units.map(function (u) { return u.kind; });
    });

    // ---- outside stakeholders: a site each, with their own people there, plus visitors inside the building
    var stakeholders = [], shById = {};
    (org.stakeholders || []).forEach(function (s, i) {
      var sh = { id: s.id, name: s.name, kind: s.kind, about: s.about, site: OS.inferSite(s), siteIdx: i, repIds: [], visitorIds: [], onsiteDept: null, flows: [], raw: s };
      var ro = role(s.id, s.name, 'outside', null, { tasks: [] });
      ro.stakeholder = true;
      for (var k = 0; k < 2; k++) {
        var p = person(ro, { outside: true, stakeholderId: s.id, atSite: true, floor: -1, siteIdx: i, siteSlot: k, station: 'site', deptId: null });
        sh.repIds.push(p.id);
      }
      var os = s.onsite, nv = os && deptById[os.dept] ? OS.visitorCount(os, sizeIdx) : 0;
      if (nv > 0) {
        sh.onsiteDept = os.dept;
        var us = unitsOf[os.dept];                         // a department on several floors has its visitors on all of them
        for (var v = 0; v < nv; v++) {
          var u = us[v % us.length];
          var q = person(ro, { outside: true, stakeholderId: s.id, atSite: false, floor: u.floor, deptId: os.dept, place: os.place, station: 'visitor', tasks: os.doing });
          q.task = OS.fillTask(os.doing[q.seed % os.doing.length], OS.rng(q.seed));
          sh.visitorIds.push(q.id); floors[q.floor].visitors.push(q.id); u.visitors.push(q.id);
        }
      }
      stakeholders.push(sh); shById[s.id] = sh;
    });

    // ---- document flows between specific people
    var flows = [], workflows = {};
    function pickPerson(refId, k, other) {
      var sh = shById[refId];
      if (sh) {
        // prefer a visitor standing on the same floor as the person they deal with
        if (other != null) { var same = sh.visitorIds.filter(function (id) { return people[id].floor === people[other].floor; }); if (same.length) return same[k % same.length]; }
        return sh.repIds[0];
      }
      var list = roles[refId] ? roles[refId].people : [];
      if (!list.length) return null;
      if (other != null) {
        var o = people[other];
        if (o.managerId != null && people[o.managerId].roleId === refId) return o.managerId;
        var rep = o.reports.filter(function (id) { return people[id].roleId === refId; });
        if (rep.length) return rep[k % rep.length];
        var team = list.filter(function (id) { return people[id].managerId === o.managerId && id !== other; });
        if (team.length) return team[k % team.length];
        var floorMates = list.filter(function (id) { return people[id].floor === o.floor && id !== other; });
        if (floorMates.length) return floorMates[k % floorMates.length];
      }
      var pick = list[(OS.hash(refId) + k * 3) % list.length];
      return pick === other && list.length > 1 ? list[(list.indexOf(pick) + 1) % list.length] : pick;
    }
    depts.forEach(function (d) {
      d.workflows.forEach(function (wf) {
        var entry = (workflows[wf.id] = { wf: wf, deptId: d.id, flows: [] });
        var copies = COPIES[sizeIdx];
        wf.flows.forEach(function (f, order) {
          for (var k = 0; k < copies; k++) {
            var fromSh = !!shById[f.from], toSh = !!shById[f.to];
            var a, b;
            if (fromSh) { b = pickPerson(f.to, k, null); a = b == null ? null : pickPerson(f.from, k, b); }
            else { a = pickPerson(f.from, k, null); b = a == null ? null : pickPerson(f.to, k, a); }
            if (a == null || b == null || a === b) continue;
            if (k > 0 && flows.some(function (x) { return x.wfId === wf.id && x.order === order && x.fromId === a && x.toId === b; })) continue;
            var fl = { id: flows.length, wfId: wf.id, wfName: wf.name, deptId: d.id, order: order, copy: k, doc: f.doc, what: f.what,
              fromRef: f.from, toRef: f.to, fromId: a, toId: b,
              fromFloor: people[a].floor, toFloor: people[b].floor,
              crossFloor: people[a].floor !== people[b].floor,
              external: fromSh || toSh };
            flows.push(fl); entry.flows.push(fl.id);
            if (fromSh) shById[f.from].flows.push(fl.id);
            if (toSh) shById[f.to].flows.push(fl.id);
          }
        });
      });
    });

    /* Nobody is left without a document. The copies above give a few holders of a role its hand-offs; every other holder
       of a role that takes part in a workflow gets one hand-off of their own, with the person they would really deal
       with (their manager, one of their reports, a team mate, somebody on their floor, the outside party's visitor).
       Colleagues in one role do not all get the same hand-off: each starts from a different one of the role's. */
    var touched = {}, defsOf = {};
    flows.forEach(function (f) { touched[f.fromId] = 1; touched[f.toId] = 1; });
    depts.forEach(function (d) {
      d.workflows.forEach(function (wf) {
        wf.flows.forEach(function (f, order) {
          [f.from, f.to].forEach(function (ref, side) { if (roles[ref] && !(side === 1 && f.from === f.to)) (defsOf[ref] = defsOf[ref] || []).push({ d: d, wf: wf, f: f, order: order }); });
        });
      });
    });
    people.forEach(function (p) {
      if (p.outside || touched[p.id]) return;
      var defs = defsOf[p.roleId]; if (!defs || !defs.length) return;
      // first with somebody who really holds the other role; failing that, in a company too small to staff that role,
      // with whoever covers it: the head of its department, or one's own manager
      for (var pass = 0; pass < 2 && !touched[p.id]; pass++) {
        for (var t = 0; t < defs.length; t++) {
          var df = defs[(p.id + t) % defs.length], f = df.f, sends = f.from === p.roleId, otherRef = sends ? f.to : f.from, o = null;
          if (pass === 0) o = pickPerson(otherRef, p.id, p.id);
          else if (roles[otherRef] && !roles[otherRef].people.length) {
            var od = deptById[roles[otherRef].deptId], hd = od && od.headId != null && people[od.headId] ? od.headId : null;
            o = hd != null && hd !== p.id ? hd : p.managerId != null ? p.managerId : top !== p.id ? top : null;
          }
          if (o == null || o === p.id) continue;
          var a = sends ? p.id : o, b = sends ? o : p.id, fromSh = !!shById[f.from], toSh = !!shById[f.to];
          var fl = { id: flows.length, wfId: df.wf.id, wfName: df.wf.name, deptId: df.d.id, order: df.order, copy: 100 + p.id, doc: f.doc, what: f.what,
            fromRef: f.from, toRef: f.to, fromId: a, toId: b,
            fromFloor: people[a].floor, toFloor: people[b].floor,
            crossFloor: people[a].floor !== people[b].floor,
            external: fromSh || toSh, own: true };
          if (pass === 1) fl.cover = otherRef;                          // the other end is covered by somebody who does not hold that role
          flows.push(fl); workflows[df.wf.id].flows.push(fl.id);
          if (fromSh) shById[f.from].flows.push(fl.id);
          if (toSh) shById[f.to].flows.push(fl.id);
          touched[a] = 1; touched[b] = 1;
          break;
        }
      }
    });

    // what the people at a stakeholder's own site are doing: derived from the documents they exchange
    stakeholders.forEach(function (sh) {
      var t = [];
      (org.departments || []).forEach(function (d) { (d.workflows || []).forEach(function (wf) { wf.flows.forEach(function (f) {
        if (f.from === sh.id) t.push('Preparing the ' + f.doc.toLowerCase() + ' for ' + org.company);
        if (f.to === sh.id) t.push('Reading the ' + f.doc.toLowerCase() + ' from ' + org.company);
      }); }); });
      if (!t.length) t.push('Waiting to hear from ' + org.company);
      sh.repIds.forEach(function (id, i) { people[id].tasks = t; people[id].task = t[(people[id].seed + i) % t.length]; });
    });

    var world = {
      org: org, sizeIdx: sizeIdx, seed: seed || 0,
      people: people, staffCount: staffCount, topId: top,
      roles: roles, depts: depts, deptById: deptById, floors: floors,
      stakeholders: stakeholders, stakeholderById: shById,
      flows: flows, workflows: workflows,
      stats: OS.orgStats(org)
    };
    /* resolve any id used in a flow (role, exec or stakeholder) to something printable */
    world.entity = function (refId) {
      var sh = shById[refId];
      if (sh) return { kind: 'stakeholder', id: refId, title: sh.name, level: 'outside', deptId: null, deptName: 'Outside the organization', people: sh.visitorIds.concat(sh.repIds) };
      var ro = roles[refId];
      if (!ro) return { kind: 'unknown', id: refId, title: refId, level: 'staff', deptId: null, deptName: '', people: [] };
      var dn = org.departments.filter(function (x) { return x.id === ro.deptId; })[0];
      return { kind: 'role', id: refId, title: ro.title, level: ro.level, deptId: ro.deptId, deptName: dn ? dn.name : '', people: ro.people };
    };
    return world;
  };
})(typeof window !== 'undefined' ? window : globalThis);
