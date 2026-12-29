/* Cutaway: turns one organization dataset and a size into a concrete world:
   named people with reporting lines, departments on floors, outside stakeholders with their sites,
   and document flows between specific people. Pure data, no rendering. Works in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  var FIRST = ['Ana', 'Bruno', 'Carla', 'Diogo', 'Elena', 'Filipe', 'Grace', 'Hugo', 'Inês', 'João', 'Kira', 'Lucas', 'Marta', 'Nuno', 'Olivia', 'Pedro', 'Quinn', 'Rita', 'Sofia', 'Tiago', 'Uma', 'Vasco', 'Wendy', 'Xavier', 'Yara', 'Zoe', 'Adam', 'Beatriz', 'Chen', 'Daniela', 'Emil', 'Fatima', 'Gabriel', 'Hannah', 'Ivan', 'Julia', 'Kenji', 'Laura', 'Miguel', 'Nadia', 'Omar', 'Paula', 'Rafael', 'Sara', 'Ursula', 'Victor', 'Wei', 'Ximena', 'Yusuf', 'Amara', 'Camila', 'Dmitri', 'Esther', 'Felix', 'Gloria', 'Henrik', 'Isabel', 'Jamal', 'Katya', 'Leo', 'Maya', 'Noah', 'Oksana', 'Priya', 'Selma', 'Theo', 'Valentina', 'William', 'Aisha', 'Bernardo', 'Clara', 'David', 'Eva', 'Francisco', 'Helena', 'Igor', 'Joana', 'Karim', 'Lena', 'Mateus', 'Nina', 'Oscar', 'Petra', 'Ricardo', 'Simone', 'Tariq', 'Vera', 'Zara', 'Anton', 'Bianca', 'Caio', 'Dalia', 'Enzo', 'Freya', 'Goran', 'Ingrid'];
  var LAST = ['Almeida', 'Batista', 'Carvalho', 'Duarte', 'Esteves', 'Ferreira', 'Gomes', 'Henriques', 'Lopes', 'Martins', 'Nunes', 'Oliveira', 'Pereira', 'Ramos', 'Santos', 'Teixeira', 'Vieira', 'Silva', 'Costa', 'Rocha', 'Müller', 'Schmidt', 'Rossi', 'Bianchi', 'García', 'Fernández', 'Dubois', 'Laurent', 'Novak', 'Kowalski', 'Andersson', 'Nielsen', 'Jansen', 'de Vries', 'Murphy', 'Byrne', 'Smith', 'Taylor', 'Brown', 'Wilson', 'Clark', 'Lewis', 'Walker', 'Hall', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips', 'Evans', 'Turner', 'Tanaka', 'Sato', 'Kim', 'Park', 'Chen', 'Wang', 'Li', 'Zhang', 'Singh', 'Patel', 'Khan', 'Ahmed', 'Hassan', 'Ali', 'Okafor', 'Mensah', 'Diallo', 'Ndlovu', 'Haddad', 'Cohen', 'Levi', 'Petrov', 'Ivanov', 'Popescu', 'Horvat', 'Yilmaz', 'Demir', 'Moreau', 'Lindqvist', 'Virtanen', 'Marques', 'Pinto', 'Sousa', 'Cardoso', 'Reis', 'Fonseca'];
  var COMPANIES = ['Alder & Pine', 'Brightside Foods', 'Calder Freight', 'Dunmore Hotels', 'Eastbank Motors', 'Fernhill Dairy', 'Greyrock Mining', 'Hollis Pharma', 'Ironbridge Steel', 'Juniper Cafes', 'Kestrel Air Cargo', 'Larkfield Textiles', 'Mossgate Builders', 'Northwind Energy', 'Oakhurst Schools', 'Pinecrest Clinics', 'Quayside Marine', 'Redfern Plastics', 'Silverline Transit', 'Thornbury Farms'];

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

  OS.buildWorld = function (org, sizeIdx, seed) {
    if (OS.applyExtras) OS.applyExtras();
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
        station: 'desk', tasks: (ro.raw && ro.raw.tasks) || [], task: '', activity: 'working', seed: r.int(1, 1e9) };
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
    org.execs.forEach(function (e) { for (var k = 0; k < e.sizes[sizeIdx]; k++) person(roles[e.id], { isExec: true, station: 'office' }); });
    org.departments.forEach(function (d) {
      d.roles.forEach(function (ro, ri) {
        for (var k = 0; k < ro.sizes[sizeIdx]; k++) person(roles[ro.id], { isHead: ri === 0, station: ro.station || (ro.level === 'director' ? 'office' : 'desk') });
      });
    });
    var staffCount = people.length;
    people.forEach(function (q) { q.voice = OS.voiceOf(q.first || String(q.name || '').split(' ')[0]); });   // 'f' or 'm': pitch of mumbling, spoken voice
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
      var o = { id: d.id, name: d.name, purpose: d.purpose, kind: d.kind, exec: d.exec, meetings: d.meetings || [], workflows: d.workflows || [], people: order, headId: order[0], floor: 0, raw: d };
      depts.push(o); deptById[d.id] = o;
    });

    // ---- floors: large gives every department its own floor, smaller sizes share
    var cfg = [{ cap: 9, max: 4 }, { cap: 16, max: 2 }, { cap: 9999, max: 1 }][sizeIdx];
    var floors = [];
    depts.forEach(function (d) {
      var f = floors[floors.length - 1];
      var n = d.people.length;
      if (!f || f.deptIds.length >= cfg.max || f.count + n > cfg.cap) { f = { index: floors.length, deptIds: [], count: 0, staff: [], visitors: [] }; floors.push(f); }
      f.deptIds.push(d.id); f.count += n; d.floor = f.index;
      d.people.forEach(function (id) { people[id].floor = f.index; f.staff.push(id); });
    });
    floors.forEach(function (f) {
      f.label = f.index === 0 ? 'G' : String(f.index);
      f.name = f.deptIds.map(function (id) { return deptById[id].name; }).join(' + ');
      f.kinds = f.deptIds.map(function (id) { return deptById[id].kind; });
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
      var os = s.onsite;
      if (os && deptById[os.dept] && os.count[sizeIdx] > 0) {
        sh.onsiteDept = os.dept;
        for (var v = 0; v < os.count[sizeIdx]; v++) {
          var q = person(ro, { outside: true, stakeholderId: s.id, atSite: false, floor: deptById[os.dept].floor, deptId: os.dept, place: os.place, station: 'visitor', tasks: os.doing });
          q.task = OS.fillTask(os.doing[q.seed % os.doing.length], OS.rng(q.seed));
          sh.visitorIds.push(q.id); floors[q.floor].visitors.push(q.id);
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
        var copies = sizeIdx === 2 ? 2 : 1;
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
