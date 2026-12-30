/* Cutaway: how each kind of department is furnished. One recipe per kind, so that a warehouse looks like a warehouse and a
   ward like a ward. A recipe gets a Zone (see layout.js): a rectangle of open floor from the corridor to the front wall, the
   people who work there grouped by station, the visitors, and helpers to place furniture. NEEDS says how wide the zone of a
   department has to be at a given depth; the plate of the building is made from that. Works in node. */
(function (root) {
  'use strict';
  var OS = root.OS, PI = Math.PI, HP = PI / 2, KINDS = OS.Layout.kinds, NEEDS = (OS.Layout.needs = OS.Layout.needs || {}), LP = OS.LayoutParts;

  function mid(a, b) { return (a + b) / 2; }
  function half(v) { return Math.round(v * 2) / 2; }
  function count(u, list) { return u.staff.filter(function (p) { return list.indexOf(p.station) >= 0; }).length; }
  function strip(u) { return LP.STRIP[u.world.sizeIdx]; }
  /* what the needs know about a department, for a zone that is being furnished */
  function unit(Z) { return { staff: Z.z.staff, visitors: Z.z.visitors, world: Z.F.L.world, heads: Z.by.office.length, extra: Z.extra, dept: Z.dept, ground: Z.ground, first: Z.z.first, kind: Z.kind }; }

  /* ---------------------------------------------------------------- departments that work at desks
     Benches of desks facing each other, one per team, with places to meet and to rest between them (layout.js: groupsOf,
     ZP.assign, ZP.fill). What stands between the benches makes the difference between the kinds. */
  var DESKS = {
    office: { desk: 'desk', opts: function (p) { return { monitors: p.levelIdx <= 3 ? 2 : 1, papers: p.id % 3 === 0 }; },
      main: ['lounge', 'meet', 'coffee', 'project', 'library', 'projectShort'], small: ['planter', 'booths', 'lockers', 'boards', 'shelves', 'print', 'cabinets'], features: ['breakArea', 'training', 'huddle', 'projectRoom', 'focus', 'canteen', 'lounges', 'hotdesks'] },
    exec: { desk: 'desk', opts: function () { return { monitors: 2, papers: true }; },
      main: ['lounge', 'library', 'meet', 'loungeWide', 'coffee'], small: ['credenzas', 'planter', 'shelves'], features: ['projectRoom', 'lounges', 'breakArea', 'huddle', 'focus', 'canteen'] },
    engineering: { desk: 'desk', opts: function (p) { return { monitors: p.id % 4 === 0 ? 3 : 2, laptop: p.id % 3 === 0 }; },
      main: ['project', 'beanbags', 'meet', 'lounge', 'projectShort'], small: ['boards', 'booths', 'planter', 'lockers', 'shelves'], features: ['games', 'huddle', 'projectRoom', 'focus', 'training', 'breakArea', 'lounges', 'hotdesks', 'canteen'] },
    legal: { desk: 'desk', opts: function () { return { monitors: 1, papers: true }; },
      main: ['reading', 'library', 'meet', 'lounge'], small: ['shelves', 'planter', 'cabinets', 'shelves'], features: ['stacks', 'huddle', 'projectRoom', 'lounges', 'breakArea', 'focus', 'training'] },
    trading: { desk: 'deskTrading', opts: function () { return {}; },
      main: ['meet', 'coffee', 'lounge', 'project'], small: ['ticker', 'planter', 'booths', 'lockers'], features: ['projectRoom', 'huddle', 'breakArea', 'focus', 'lounges', 'training'] },
    studio: { desk: 'desk', opts: function () { return { monitors: 2, papers: true }; }, table: true,
      main: ['lounge', 'pinup', 'beanbags', 'meet'], small: ['pins', 'planter', 'shelves', 'boards'], features: ['huddle', 'projectRoom', 'lounges', 'breakArea', 'training', 'focus'] },
    callcenter: { desk: 'deskCall', opts: function () { return {}; }, rows: true,
      main: ['lounge', 'coffee', 'meet'], small: ['planter', 'booths', 'lockers', 'cabinets'], features: ['breakArea', 'training', 'lounges', 'canteen', 'focus', 'huddle'] },
    control: { desk: 'desk', opts: function () { return { monitors: 3 }; }, rows: true, map: true,
      main: ['project', 'lounge', 'coffee', 'meet'], small: ['boards', 'planter', 'lockers', 'cabinets'], features: ['projectRoom', 'huddle', 'breakArea', 'focus', 'training', 'lounges'] }
  };
  function cellsForCounters(n) { return Math.ceil(n / 2); }
  var HELP = 4;                                                      // places at a help desk; everybody else of a service team sits at a bench
  function stripsFor(k, u, d) {
    var K = DESKS[k], n = K.rows ? 0 : count(u, ['counter']), c = 0, people = u.staff.filter(function (p) { return p.station !== 'office' && p.station !== 'floor' && (p.station !== 'counter' || K.rows || ++c > HELP); }).concat(u.extra);
    n = Math.min(HELP, n); if (u.ground && n && k !== 'engineering') n--;      // the one at the reception
    if (K.table) {
      var rows = LP.rowsFor(d, 'desk').length, g = LP.groupsOf(LP.teamsOf(people, u.world), 6, 6, false).length + u.heads + cellsForCounters(n);
      return Math.max(1, Math.ceil((g + (g > 2 ? Math.max(1, Math.round(g * 0.2)) : 0)) / rows - 0.01), u.heads);
    }
    return LP.strips(people, u.world, d, K.desk, u.heads + cellsForCounters(n), u.heads);
  }
  function deskNeed(k) {
    return function (u, d) { var n = stripsFor(k, u, d); return n === 1 && u.world.sizeIdx === 0 && u.staff.length <= 2 && !u.heads ? 3.05 : n * strip(u); };      // one or two people in a small company: an island of two desks
  }
  function deskKind(k) {
    var K = DESKS[k];
    return function (Z) {
      var u = unit(Z), left;
      var G = Z.grid(K.desk, stripsFor(k, u, Z.d())), people = Z.by.desk.concat(Z.by.bench, Z.by.machine, Z.by.bay, K.rows ? Z.by.counter.splice(0) : Z.by.counter.splice(HELP));
      left = Z.offices(G, Z.by.office);
      people = left.concat(people);
      Z.by.counter = Z.helpDesk(G, Z.by.counter);
      var q = K.table ? { ch: 6, c: 6 } : LP.capsOf(G.rows), teams = LP.teamsOf(people, u.world), free = G.cells.filter(function (c) { return !c.done && c.k > 0; }).length;
      var groups = LP.groupsOf(teams, q.ch, q.c, true);
      if (groups.length > free) groups = LP.groupsOf(teams, q.ch, q.c, false);
      left = K.table ? Z.tables(G, groups, K.opts) : Z.assign(G, groups, K.desk, K.opts);
      Z.fill(G, K);
      left.forEach(function (p) { Z.anywhere(p, K.desk, K.opts(p)); });
    };
  }

  /* rows of people who all look at the same wall of screens: call centers and control rooms. Blocks of up to six places with
     aisles between them, as many rows as fit between the screens and the windows. */
  function rowPlan(K, d) {
    var fw = K.map ? 1.75 : 1.35, top = K.map ? 2.5 : 1.9, pitch = K.map ? 2.4 : 2.2, n = 1 + Math.max(0, Math.floor((d - top - 1.35) / pitch + 0.01));
    return { fw: fw, top: top, rows: n, pitch: n > 1 ? Math.min(pitch + 0.5, (d - top - 1.35) / (n - 1)) : pitch };
  }
  var BLOCK = 6, WALK = 1.3;
  function rowWidth(cols, fw) { return cols * fw + Math.ceil(cols / BLOCK) * WALK + 0.4; }
  function rowNeed(k) {
    var plain = deskNeed(k), K = DESKS[k];
    return function (u, d) {
      var n = u.staff.filter(function (p) { return p.station !== 'office' && p.station !== 'floor'; }).length + u.heads + u.extra.length; if (n <= 4) return plain(u, d);
      var q = rowPlan(K, d); return rowWidth(Math.ceil(n / q.rows), q.fw) + (n > 14 ? strip(u) : 0);
    };
  }
  function rowKind(k) {
    var plain = deskKind(k), K = DESKS[k];
    return function (Z) {
      var people = Z.by.desk.concat(Z.by.counter, Z.by.bench, Z.by.machine, Z.by.bay, Z.by.office), F = Z.F; if (people.length <= 4) return plain(Z);
      Z.by.counter = [];
      var q = rowPlan(K, Z.d()), cols = Math.ceil(people.length / q.rows), rest = [], tot = Z.spans.reduce(function (a, s) { return a + s[1] - s[0]; }, 0), given = 0;
      // the columns are shared out among the parts of the zone, the blocks next to the hall or the neighbors, the free strips at the outer walls
      Z.spans.forEach(function (s, si) {
        var w = s[1] - s[0], want = si === Z.spans.length - 1 ? cols - given : Math.round(cols * w / tot), most = Math.floor((w - 0.4) / q.fw); while (most > 0 && rowWidth(most, q.fw) > w + 0.9) most--;
        var n = Math.max(0, Math.min(want, most)); given += n; if (!n) { rest.push([s[0], s[1]]); return; }
        var used = rowWidth(n, q.fw), side = Z.z.first && si === 0 ? 'E' : 'W', x0, blocks = Math.ceil(n / BLOCK), i, r, b, x, c = 0;
        if (w - used < 3.4) { x0 = s[0] + (w - used) / 2; } else if (side === 'E') { x0 = s[1] - used; rest.push([s[0], x0 - 0.1]); } else { x0 = s[0]; rest.push([x0 + used + 0.1, s[1]]); }
        x = x0 + 0.2 + WALK / 2;
        for (b = 0; b < blocks; b++) {
          var nb = Math.ceil((n - c) / (blocks - b)), bw = nb * q.fw, xc = x + bw / 2;
          var sw = Math.max(3, Math.min(8, Math.floor(bw))), two = F.atLift(xc - sw / 2, xc + sw / 2, Z.z0);
          F.put('screenWall', { w: sw, map: !!K.map }, xc, Z.z0 + (two ? 0.44 : 0.3), 0, { keepOk: true });
          if (two) F.put('screenWall', { w: sw }, xc, Z.z0 + 0.17, PI, { keepOk: true, check: false });      // people who come out of the lifts see screens, not the back of them
          for (r = 0; r < q.rows; r++) {
            var zr = Z.z0 + q.top + 0.4 + r * q.pitch; if (!F.isFree(x + 0.1, zr - 0.35, x + bw - 0.1, zr + 0.35, false)) continue;
            for (i = 0; i < nb && people.length; i++) { var p = people[0], pl = Z.put(K.desk, K.opts(p), x + (i + 0.5) * q.fw, zr, 0, { check: false }); if (pl && Z.seat(p, pl)) people.shift(); }
          }
          F.mark(F.keep, x - 0.4, Z.z0, x + bw + 0.4, Z.z1, 1);
          x += bw + WALK; c += nb;
        }
      });
      rest.forEach(function (s) { if (s[1] - s[0] < 3) return; var G = Z.grid('desk', 0, [s]); Z.fill(G, K); });
      people.forEach(function (p) { Z.anywhere(p, K.desk, K.opts(p)); });
    };
  }
  Object.keys(DESKS).forEach(function (k) { NEEDS[k] = DESKS[k].rows ? rowNeed(k) : deskNeed(k); KINDS[k] = DESKS[k].rows ? rowKind(k) : deskKind(k); });

  /* ---------------------------------------------------------------- hands-on departments: common parts */
  var LIFT = -2.25;
  function snapX(Z, v) { return Math.round((v - Z.F.ox - 0.25) * 2) / 2 + Z.F.ox + 0.25; }      // onto the lines where walls stand
  function snapZ(Z, v) { return Math.round((v - Z.F.oz - 0.25) * 2) / 2 + Z.F.oz + 0.25; }
  /* the width of a zone, shared out: a hall in front of the lifts (or as near to them as the zone reaches), stretches at the
     ends away from the lifts, and what remains for the main thing (list, one or two spans) */
  function space(Z) {
    var S = { list: [[Z.x0, Z.x1]] };
    S.hall = function (w) {
      w = Math.min(w, Z.w()); var a = Math.max(Z.x0, Math.min(Z.x1 - w, LIFT - w / 2)); if (a - Z.x0 < 4.5) a = Z.x0; if (Z.x1 - a - w < 4.5) a = Z.x1 - w;
      a = half(a - Z.F.ox) + Z.F.ox; S.list = [[Z.x0, a], [a + w, Z.x1]].filter(function (s) { return s[1] - s[0] > 0.6; }); return [a, a + w];
    };
    S.take = function (w) {
      if (!w) return null; var b = 0; S.list.forEach(function (s, i) { if (s[1] - s[0] > S.list[b][1] - S.list[b][0]) b = i; });
      var s = S.list[b]; if (!s) return null; w = Math.min(w, s[1] - s[0]); if (s[1] - s[0] - w < 1.5) w = s[1] - s[0];
      var west = Math.abs(s[0] - LIFT) > Math.abs(s[1] - LIFT), out = west ? [s[0], s[0] + w] : [s[1] - w, s[1]];
      if (west) s[0] += w; else s[1] -= w; if (s[1] - s[0] < 0.6) S.list.splice(b, 1); return out;
    };
    return S;
  }
  function spot(pl, lx, lz, ry) { var c = Math.cos(pl.rot), s = Math.sin(pl.rot); return { x: pl.x + lx * c + lz * s, z: pl.z - lx * s + lz * c, ry: ry + pl.rot, pose: 'stand' }; }
  /* the people of a hands-on department who work at desks, and heads without an office on the north side */
  function paperwork(u) { var n = u.staff.filter(function (p) { return p.station === 'desk'; }).concat(u.extra); return n.length <= 2 && (u.kind === 'ward' || u.kind === 'clinic') ? [] : n; }
  /* one or two people who do the paperwork of a ward or a clinic sit at its counter */
  function clerks(Z) { if (Z.by.desk.length <= 2) Z.by.counter = Z.by.counter.concat(Z.by.desk.splice(0)); }
  function deskCount(u) { var n = count(u, ['desk']) + u.extra.length; return count(u, ['counter']) + (n <= 2 && (u.kind === 'ward' || u.kind === 'clinic') ? n : 0); }
  function deskWidth(u, d) { var n = paperwork(u); return n.length + u.heads ? LP.strips(n, u.world, d, 'desk', u.heads, u.heads) * strip(u) : 0; }
  function within(Z, za, zb, fn) { var a = Z.z0, b = Z.z1, r; Z.z0 = za; Z.z1 = zb; r = fn(); Z.z0 = a; Z.z1 = b; return r; }      // work in a part of the depth
  function deskPart(Z, at, K, keep) {
    var people = Z.by.desk, heads = Z.by.office, q, left; Z.by.desk = []; Z.by.office = [];
    if (at) {
      var G = Z.grid('desk', LP.strips(people, Z.F.L.world, Z.d(), 'desk', heads.length, heads.length), [at]); people = Z.offices(G, heads).concat(people); heads = []; q = LP.capsOf(G.rows);
      left = people.length ? Z.assign(G, LP.groupsOf(LP.teamsOf(people, Z.F.L.world), q.ch, q.c, false), 'desk', DESKS.office.opts) : []; if (K !== false) Z.fill(G, K || DESKS.office); people = left;
    }
    if (keep) return heads.concat(people);
    heads.concat(people).forEach(function (p) { Z.anywhere(p, 'desk', { monitors: 2 }); });
  }
  /* things along the outer wall of a narrow stretch between walls, so that there is a way past them */
  function sideWall(Z, at, za, zb) {
    var F = Z.F, west = at[0] - F.ox < 1.2, x = west ? F.ox + 0.55 : -F.ox - 0.55, rot = west ? HP : -HP, z = za + 0.2, i = 0, L = [['locker', {}, 4, 0.92], ['vendingMachine', {}, 1, 1.1], ['waitingBench', {}, 2, 1.95], ['cupboard', {}, 3, 1.22], ['plantTall', {}, 1, 0.8]];
    while (i < 10) { var q = L[i++ % 5], len = q[2] * q[3]; if (z + len > zb) { if (i > 5) break; continue; } F.line(q[0], q[1], q[2], x, z + len / 2, rot, q[3]); z += len + 0.35; }
  }
  /* seats for people who wait: benches in a row, looking the way rot says */
  function waitRow(Z, n, x, z, rot) { Z.F.line('waitingBench', {}, n, x, z, rot, 1.95).forEach(function (b) { Z.F.pool('*', 'waiting', Z.F.seatsOf(b)); }); }
  /* counters with n positions, people behind them; returns the prop */
  function counter(Z, n, x, z, rot) {
    var pl = Z.put('serviceCounter', { positions: n }, x, z, rot, { keepOk: true }), i; if (!pl) return null;
    for (i = 0; i < n && Z.by.counter.length; i++) Z.seat(Z.by.counter.shift(), pl); Z.pool('counter', pl); return pl;
  }

  /* ---------------------------------------------------------------- care: beds and treatment places
     Places stand side by side with their heads to a wall: along the front wall and the windows, on a deep floor also back to
     back on a wall in the middle. A partition after every second place, a curtain between the two. The nurses' station stands
     where all of them can be seen. */
  var CARE = {
    bed: { pitch: 2.75, dep: 2.45, per: 1.6, spare: 1.35, prop: function () { return 'bedPatient'; } },
    exam: { pitch: 2.5, dep: 2.3, per: 1.5, spare: 1.25, prop: function (i) { return i % 3 === 2 ? 'bedPatient' : 'examTable'; } }
  };
  function careForm(C, d) { var f = d >= 5.4, s = d + 0.1, rows = s >= 4 * C.dep + 3.8 ? 4 : s >= 2 * C.dep + 1.6 ? 2 : 1, mid = s - rows * C.dep; return { f: f, s: s, rows: rows, mid: mid, side: rows === 1 ? mid < 2.7 : rows === 2 ? mid < 3.3 : false }; }
  /* places in a stretch of m pitches. st: nurses' stations */
  function careCap(q, m, st) { return q.rows === 1 ? m - (q.side ? 2 * st : 0) : q.rows === 2 ? 2 * m - 1 - (q.side ? 2 * st : 0) : 2 * m - 1 + Math.max(0, 2 * (m - 2) - 4 * Math.ceil(st / 2)); }
  function careWidth(C, d, n, st) { if (!n && !st) return 0; var q = careForm(C, d), m = 1; while (careCap(q, m, st) < n && m < 60) m++; return m * C.pitch + 0.3; }
  /* what stands in a bay that is not needed for a patient, so that no gap is left: dir 1: the wall is north of it */
  function careExtra(Z, i, xc, zw, dir, pitch) {
    var rot = dir > 0 ? 0 : PI, o = { keepOk: true }, light = Z.F.light, k = light ? (i % 3 === 2 ? 3 : 0) : i % 4, z = function (v) { return zw + dir * v; };
    if (k === 0) { Z.F.line('pharmacyShelf', {}, 2, xc, z(0.3), rot, 1.2); Z.put('medCart', {}, xc - (light ? 0 : 0.5), z(1.5), rot, o); if (!light) Z.put('medCart', {}, xc + 0.5, z(1.5), rot, o); }
    else if (k === 1) { [-0.75, 0, 0.75].forEach(function (x) { Z.put('wheelchair', {}, xc + x, z(0.75), rot, o); }); }
    else if (k === 2) { Z.put('sink', {}, xc - 0.75, z(0.35), rot, o); Z.put('labFridge', {}, xc + 0.05, z(0.45), rot, o); Z.put('bin', {}, xc + 0.8, z(0.3), rot, o); Z.put('medCart', {}, xc, z(1.6), rot, o); }
    else { Z.put('sofa', {}, xc, z(0.55), rot, o); Z.put('coffeeTable', {}, xc, z(1.45), rot, o); Z.put('plant', {}, xc + pitch / 2 - 0.45, z(1.4), rot, o); }
  }
  /* one stretch of places from xa to xb. n: places wanted, staff: who stands at them, st: stations, door: x of the way in from the corridor */
  function careStretch(Z, C, xa, xb, n, staff, st, door) {
    var F = Z.F, q = careForm(C, Z.d()), m = Math.max(1, Math.floor((xb - xa + 0.05) / C.pitch)), p = (xb - xa) / m, zf = F.zA, zN = zf + (q.f ? 0.12 : 0.2), zS = F.zS - 0.17, zc = snapZ(Z, (zN + zS) / 2), o = { keepOk: true };
    function X(i) { return snapX(Z, xa + i * p); }
    var rows = [], i, k, r, beds = [], dw = 1.25, skip = {};
    var di = door == null ? -1 : Math.max(0, Math.min(m - 1, Math.floor((door - xa) / p)));
    if (q.f) { var dx = di >= 0 ? (X(di) + X(di + 1)) / 2 : 0; F.wall(xa, zf, xb, zf, { gaps: di >= 0 ? [[dx - dw, dx + dw]] : [] }); if (di >= 0) F.mark(F.keep, dx - dw, zf - 1, dx + dw, zf + (q.rows === 1 ? 2 : C.dep + 1), 1); }
    if (q.rows > 1 && di >= 0) skip['N' + di] = 1;
    rows.push({ id: 'S', z: zS, dir: -1, a: 0, b: m }); if (q.rows > 1) rows.push({ id: 'N', z: zN, dir: 1, a: 0, b: m });
    // stations: in the middle, or in place of two bays beside the way in
    var stations = [], at = [];
    function station(x, z, rot) { var pl = Z.put('nurseStation', {}, x, z, rot, o); if (!pl) return; stations.push(pl); Z.seat(Z.by.counter[0], pl) && Z.by.counter.shift(); Z.seat(Z.by.counter[0], pl) && Z.by.counter.shift(); Z.pool('counter', pl); }
    if (q.rows === 4) {
      var blocks = Math.ceil(st / 2), a0 = 1, b0 = m - 1, w2 = Math.max(0, b0 - a0);
      for (k = 0; k < blocks; k++) at.push(a0 + Math.round((k + 0.5) * w2 / blocks) - 1);
      at.forEach(function (j) { j = Math.max(a0, Math.min(b0 - 2, j)); skip['C' + j] = skip['C' + (j + 1)] = 1; var x = (X(j) + X(j + 2)) / 2; station(x, zc + 1.35, 0); if (st > stations.length || m > 6) station(x, zc - 1.35, PI); F.line('pharmacyShelf', {}, 2, x, zc, 0, 1.2); });
      for (i = a0, k = a0; i <= b0; i++) if (i === b0 || skip['C' + i]) { if (i > k) F.wall(X(k), zc, X(i), zc, {}); k = i + 1; if (skip['C' + i]) continue; }
      rows.push({ id: 'C', z: zc + 0.12, dir: 1, a: a0, b: b0 }, { id: 'C', z: zc - 0.12, dir: -1, a: a0, b: b0 });
    } else if (st) {
      if (q.side) {
        for (k = 0; k < st; k++) { var side = di >= 0 ? (di + 3 + k * 2 <= m ? di + 1 + k * 2 : Math.max(0, di - 2 - k * 2)) : k * 2, id = q.rows === 1 ? 'S' : 'N'; if (side + 2 > m) break; skip[id + side] = skip[id + (side + 1)] = 1; station((X(side) + X(side + 2)) / 2, q.rows === 1 ? zS - 1 : zN + 1, q.rows === 1 ? PI : 0); }
      } else {
        var zs = q.rows === 1 ? zN + 1 : (zN + zS) / 2, room = xb - xa, slots = Math.max(st, Math.floor(room / 5.2)), xs = [];
        for (k = 0; k < slots; k++) xs.push(xa + (k + 0.5) * room / slots);
        if (q.rows === 1 && di >= 0) xs = xs.filter(function (x) { return Math.abs(x - (X(di) + X(di + 1)) / 2) > 2.9; });
        xs.forEach(function (x, j) {
          var here = stations.length < st && Math.floor((j + 1) * st / xs.length) > Math.floor(j * st / xs.length);
          if (here) { station(x, zs, 0); if (q.mid >= 5.2 && stations.length < st) station(x, zs - 1.9, PI); }
          else if (q.rows === 1) careExtra(Z, j, x, zN, 1, 3);
          else { F.line('pharmacyShelf', {}, 2, x, zs - 0.25, PI, 1.2); F.line('pharmacyShelf', {}, 2, x, zs + 0.25, 0, 1.2); Z.put('medCart', {}, x - 1.7, zs, HP, o); Z.put('wheelchair', {}, x + 1.75, zs, HP, o); }
        });
      }
    }
    // the places, the ones next to the way in first; partitions and curtains between them
    var spots = [];
    rows.forEach(function (R1) { for (i = R1.a; i < R1.b; i++) if (!skip[R1.id + i]) spots.push({ r: R1, i: i, far: Math.abs((X(i) + X(i + 1)) / 2 - (door == null ? (xa + xb) / 2 : door)) + (R1.id === 'N' ? 0.5 : 0) }); });
    spots.sort(function (a, b) { return a.far - b.far; });
    var most = Math.min(spots.length, Math.ceil(n * (F.light ? 1.1 : C.spare) + 0.5)), extra = 0;
    spots.forEach(function (s, j) {
      s.x = (X(s.i) + X(s.i + 1)) / 2;
      if (j < most) { var pl = Z.put(C.prop(j), {}, s.x, s.r.z + s.r.dir * 1.12, s.r.dir > 0 ? 0 : PI, o); if (pl) { pl.far = j; beds.push(pl); s.bed = 1; } }
      else careExtra(Z, extra++, s.x, s.r.z, s.r.dir, p);
    });
    rows.forEach(function (R1) {
      for (i = R1.a; i <= R1.b; i++) {
        var L0 = i > R1.a && !skip[R1.id + (i - 1)], R0 = i < R1.b && !skip[R1.id + i], x = X(i), za = R1.z, zb = R1.z + R1.dir * (C.dep - 0.1); if (!L0 && !R0) continue;
        if ((i - R1.a) % 2 === 0 || !L0 || !R0) { if (x - F.ox > 0.6 && -F.ox - x > 0.6) F.wall(x, Math.min(za, zb), x, Math.max(za, zb), {}); }
        else Z.put('curtain', {}, x, R1.z + R1.dir * 1.2, HP, { check: false });
      }
    });
    // one at every place, a second one where there are more people than places
    beds.forEach(function (pl) { Z.pool('bed', pl); });
    beds.forEach(function (pl) { if (staff.length && Z.seat(staff[0], pl)) staff.shift(); });
    beds.forEach(function (pl) { if (!staff.length) return; var s = spot(pl, -0.85, 0.35, HP); if (F.cellFree(s.x, s.z) && F.sit(staff[0], s, pl.name)) staff.shift(); });
    return beds;
  }
  function careStations(n, staff) { return n || staff > 2 ? Math.max(1, Math.ceil(n / 2)) : 0; }

  function wardNeed(u, d) {
    var bay = count(u, ['bay', 'bench', 'machine']), C = CARE.bed, n = Math.max(2, Math.ceil(bay / C.per), u.visitors.filter(function (p) { return p.place === 'bed'; }).length);
    return careWidth(C, d, n, careStations(deskCount(u), bay)) + deskWidth(u, d);
  }
  NEEDS.ward = wardNeed;
  KINDS.ward = function (Z) {
    var u = unit(Z), C = CARE.bed, S = space(Z), staff = Z.by.bay.concat(Z.by.bench, Z.by.machine), st = careStations(deskCount(u), staff.length); clerks(Z);
    var n = Math.max(2, Math.ceil(staff.length / C.per), Z.vis.bed.length), off = S.take(deskWidth(u, Z.d()));
    Z.by.bay = []; Z.by.bench = []; Z.by.machine = [];
    var tot = S.list.reduce(function (a, s) { return a + s[1] - s[0]; }, 0);
    S.list.forEach(function (s) { careStretch(Z, C, s[0], s[1], Math.ceil(n * (s[1] - s[0]) / tot), staff, st, Math.max(s[0] + 1.5, Math.min(s[1] - 1.5, LIFT))); st = Math.max(0, st - 1); });
    deskPart(Z, off, MEDICAL);
    staff.forEach(function (p) { Z.anywhere(p, 'labBench', {}); }); Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); }); Z.by.counter = [];
  };
  var MEDICAL = { main: ['meet', 'lounge', 'reading', 'coffee'], small: ['planter', 'shelves', 'lockers', 'cabinets'], features: ['huddle', 'breakArea', 'lounges'] };

  /* rooms side by side with a door to an inner corridor: operating theaters, scanners. One row at the windows, on a deep floor a
     second one along the front wall. ROOM: width, people in it */
  var ROOM = {
    theater: { w: 4.5, dep: 4.5, per: 4, name: 'THEATER', f: function (Z, x0, z0, x1, z1, dir, who) {
      var xc = mid(x0, x1), zc = mid(z0, z1), o = { keepOk: true }, pl = Z.put('operatingTable', {}, xc, zc + dir * 0.15, dir > 0 ? 0 : PI, o), back = dir > 0 ? z0 : z1; if (!pl) return;
      while (who.length && Z.seat(who[0], pl)) who.shift();
      var s = spot(pl, 1.45, 1.0, -PI * 0.75); if (who.length && Z.F.cellFree(s.x, s.z)) { Z.F.sit(who.shift(), s, 'operatingTable'); }
      Z.pool('bed', pl);
      Z.put('monitorVitals', {}, x0 + 0.5, back + dir * 0.45, dir > 0 ? 0 : PI, o); Z.put('pharmacyShelf', {}, x1 - 0.85, back + dir * 0.35, dir > 0 ? 0 : PI, o); Z.put('gasCylinders', {}, x0 + 0.3, zc, HP, o); Z.put('medCart', {}, x1 - 0.4, zc + dir * 0.6, -HP, o);
    } },
    scan: { w: 4.25, dep: 4.25, per: 3, name: 'SCANNER', f: function (Z, x0, z0, x1, z1, dir, who) {
      var xc = mid(x0, x1), o = { keepOk: true }, pl = Z.put('scanner', {}, xc, dir > 0 ? z0 + 1.55 : z1 - 1.55, dir > 0 ? 0 : PI, o); if (!pl) return;
      if (who.length && Z.seat(who[0], pl)) who.shift(); [1.2, 0.3].forEach(function (z) { var s = spot(pl, -0.95, z, HP); if (who.length && Z.F.cellFree(s.x, s.z)) Z.F.sit(who.shift(), s, 'scanner'); }); Z.pool('bed', pl);
      Z.put('sink', {}, x0 + 0.35, dir > 0 ? z1 - 0.9 : z0 + 0.9, HP, o);
    } }
  };
  function roomForm(R1, d) { var s = d + 0.2; return { rows: s >= 2 * R1.dep + 1.6 ? 2 : 1, dep: Math.min(R1.dep, s - 0.1) }; }
  function roomsWidth(k, d, people) { if (!people) return 0; var R1 = ROOM[k], q = roomForm(R1, d); return Math.ceil(Math.ceil(people / R1.per) / q.rows) * R1.w + 0.25; }
  function roomsStretch(Z, k, xa, xb, who) {
    var F = Z.F, R1 = ROOM[k], q = roomForm(R1, Z.d()), n = Math.max(1, Math.floor((xb - xa + 0.05) / R1.w)), total = Math.ceil(who.length / R1.per), r, i, zf = F.zA;
    for (r = 0; r < q.rows; r++) {
      var south = r === 0, m = q.rows === 1 ? n : south ? n : n, dir = south ? -1 : 1, z0 = south ? snapZ(Z, F.zS - q.dep) : zf, z1 = south ? F.zS : snapZ(Z, zf + q.dep), front = south ? z0 : z1, gaps = [];
      if (z0 < zf) z0 = front = zf;
      for (i = 0; i < m; i++) {
        var x0 = snapX(Z, xa + i * (xb - xa) / m), x1 = snapX(Z, xa + (i + 1) * (xb - xa) / m), xc = mid(x0, x1);
        if (x0 - F.ox < 0.6) x0 = F.ox + 0.25; if (-F.ox - x1 < 0.6) x1 = -F.ox - 0.25;
        gaps.push([xc - 0.85, xc + 0.85]); if (x0 - F.ox > 0.6) F.wall(x0, z0, x0, z1 - (south ? 0.15 : 0), {}); if (i === m - 1 && -F.ox - x1 > 0.6) F.wall(x1, z0, x1, z1 - (south ? 0.15 : 0), {});
        F.paint(x0 + 0.1, z0 + 0.1, x1 - 0.1, z1 - 0.1, k === 'theater' ? 'zoneC' : 'zoneB', 0.013); F.mark(F.keep, xc - 0.85, front - 1, xc + 0.85, front + 1, 1);
        var take = who.splice(0, Math.min(R1.per, Math.ceil(who.length / Math.max(1, total--)))), was = take.length;
        R1.f(Z, x0 + 0.1, z0 + (south ? 0.1 : 0.12), x1 - 0.1, z1 - (south ? 0.17 : 0.1), dir, take); Array.prototype.unshift.apply(who, take); void was;
        F.text(R1.name + ' ' + (r * m + i + 1), x0 + 0.3, south ? front + 0.42 : front - 0.2, 0.2, { alpha: 0.7, maxW: 1.6 });
      }
      F.wall(snapX(Z, xa), front, snapX(Z, xb), front, { gaps: gaps });
      if (!south) F.wall(snapX(Z, xa), zf, snapX(Z, xb), zf, {});
    }
    // the corridor between the rooms: scrub sinks, a gurney on its way, supplies
    var za = q.rows === 1 ? zf + 0.1 : snapZ(Z, zf + q.dep) + 0.1, zb = snapZ(Z, F.zS - q.dep) - 0.1, free = zb - za, o = { keepOk: true };
    if (free >= 3.4) for (i = 0; i < n; i++) {
      var x = xa + (i + 0.5) * (xb - xa) / n, zc = q.rows === 1 ? za + 0.8 : mid(za, zb);
      if (q.rows === 1) { if (i % 3 === 1) waitRow(Z, 2, x, za + 0.45, 0); else careExtra(Z, i, x, za, 1, 3); }
      else if (i % 3 === 0) { F.line('pharmacyShelf', {}, 2, x, zc - 0.22, PI, 1.2); F.line('pharmacyShelf', {}, 2, x, zc + 0.22, 0, 1.2); }
      else { var g = Z.put('gurney', {}, x, zc, HP, o); Z.pool('bed', g); Z.put('sink', {}, x + 1.7, zc, 0, o); }
    }
  }

  /* arrivals: the door from the street, a counter to register and seats to wait. On a shallow floor counter and seats stand
     on both sides of the way in, else the counter is at the back and the seats look at it */
  function hallNeed(co, wait, d) { if (!co && !wait) return 0; var reg = Math.min(4, Math.max(1, co)); return d < 5.4 ? 4.75 : Math.max(4.75, reg * 1.6 + 1.7); }
  function arrivals(Z, at, back) {
    var F = Z.F, x0 = at[0], x1 = at[1], w = x1 - x0, d = Z.d(), z0 = Z.z0, z1 = Z.z1, o = { keepOk: true }, wait = Math.max(1, Math.ceil((Z.vis.waiting.length + Z.vis.lobby.length) / 3)), reg = Math.min(4, Math.max(1, Z.by.counter.length)), xd, i;
    F.paint(x0 + 0.1, F.zA + 0.05, x1 - 0.1, F.zS - 0.15, 'zoneC', 0.014);
    if (d < 5.4) {
      reg = Math.min(2, reg); xd = half(x0 + 1.9 + 1.2 - F.ox) + F.ox; counter(Z, reg, x0 + 1.05, z1 - 1.85, HP);
      waitRow(Z, Math.min(2, Math.max(1, Math.floor((d - 0.3) / 1.95))), x1 - 0.4, z1 - (d > 3.9 ? 2.2 : 1.9), -HP); Z.put('plant', {}, x1 - 0.4, z0 + 0.3, 0, o);
      if (Z.ground) F.south(Z.z, (Z.gates || []).concat([[xd - 1.1, xd + 1.1, 'door']]));
      F.mark(F.keep, xd - 1.1, z0, xd + 1.1, z1, 1);
    } else {
      var cx = x0 + 0.3 + reg * 0.8, deep = d > 9, cz = z0 + (deep ? 2.1 : 1.35);
      counter(Z, reg, cx, cz, 0); F.line(back || 'pharmacyShelf', {}, Math.min(reg + 1, Math.floor(reg * 1.6 / 1.2)), cx, z0 + 0.3, 0, 1.2);
      xd = half(mid(x0, x1) - F.ox) + F.ox; if (Z.ground) F.south(Z.z, (Z.gates || []).concat([[xd - 1.25, xd + 1.25, 'door']]));
      // benches along both sides, the plants beside the door
      var len = z1 - cz - 1.9, k = Math.max(1, Math.min(4, Math.floor(len / 1.95)));
      var e = w >= 6 ? 0.62 : 0.4; waitRow(Z, k, x1 - e, z1 - 0.7 - k * 0.975, -HP); if (w >= 5.6 || wait > k) waitRow(Z, k, x0 + e, z1 - 0.7 - k * 0.975, HP);
      if (w >= 7.4 && len > 4.4) for (i = 0; i < Math.min(2, Math.floor((len - 2) / 1.7)); i++) waitRow(Z, Math.floor((w - 3.6) / 1.95), xd, cz + 2.6 + i * 1.7, PI);
      Z.put('plantTall', {}, x0 + e + 0.1, z1 - 0.35, 0, o); Z.put('plantTall', {}, x1 - e - 0.1, z1 - 0.35, 0, o);
      if (deep && w >= 5) { Z.put('kiosk', {}, x1 - 0.5, cz, -HP, o); Z.put('waterCooler', {}, x1 - 0.35, cz - 1.1, -HP, o); }
      F.mark(F.keep, xd - 1, cz + 0.6, xd + 1, z1, 1); F.mark(F.keep, x1 - 1.5, z0, x1 - 0.7, z1, 1);
    }
  }
  /* a covered bay for a vehicle that brings people: nose to the street, a gate in the front wall. Returns the gate */
  function bayWidth(d, len) { return d >= len + 0.4 ? 4.25 : len + 1; }
  function vehicleBay(Z, at, name, opts, len) {
    var F = Z.F, x0 = snapX(Z, at[0]), x1 = snapX(Z, at[1]), xc = mid(x0, x1), up = Z.d() >= len + 0.4, zb = up ? snapZ(Z, F.zS - len - 0.9) : snapZ(Z, F.zS - 3.1), pl, o = { keepOk: true };
    F.paint(x0, zb, x1, F.zS + 0.45, 'asphalt', 0.015);
    if (x0 - F.ox > 0.6) F.wall(x0, zb, x0, F.zS - 0.15, {}); if (-F.ox - x1 > 0.6) F.wall(x1, zb, x1, F.zS - 0.15, {});
    pl = Z.put(name, opts || {}, up ? xc + 0.4 : xc, up ? F.zS - 0.45 - len / 2 : F.zS - 1.6, up ? 0 : HP, o);
    if (pl && up) { Z.pool('vehicle', pl); F.pool(Z.dept.id, 'vehicle', [spot(pl, -1.55, -0.6, HP)]); }
    else if (pl) F.pool(Z.dept.id, 'vehicle', [{ x: xc - 0.9, z: zb - 0.45, ry: 0, pose: 'stand' }, { x: xc + 0.9, z: zb - 0.45, ry: 0, pose: 'stand' }]);
    (Z.gates = Z.gates || []).push(up ? [half(xc - 1.75 - F.ox) + F.ox, half(xc + 1.75 - F.ox) + F.ox, 'gate'] : [half(xc - 2.5 - F.ox) + F.ox, half(xc + 2.5 - F.ox) + F.ox, 'gate']);
    if (Z.d() > len + 2.6 && up) { var g = Z.put('gurney', {}, xc, zb - 1.1, HP, o); Z.pool('bed', g); }
    return pl;
  }

  function clinicParts(u, d) {
    var surg = /surg|theat|operat/i.test(u.dept.name), bay = count(u, ['bay', 'bench', 'machine']), co = deskCount(u), wait = u.visitors.filter(function (p) { return p.place === 'waiting'; }).length, veh = u.ground && u.visitors.some(function (p) { return p.place === 'vehicle'; });
    var reg = Math.min(d < 5.4 ? 2 : 4, co), st = Math.ceil((co - reg) / 2), C = CARE.exam; if (!co && u.world.sizeIdx === 0) wait = 0;
    return { surg: surg, hall: hallNeed(co, wait, d), amb: veh ? bayWidth(d, 5.6) : 0, desks: deskWidth(u, d), st: st, n: Math.ceil(bay / C.per), care: surg ? roomsWidth('theater', d, bay) : careWidth(C, d, Math.max(bay ? 2 : 0, Math.ceil(bay / C.per)), st) };
  }
  NEEDS.clinic = function (u, d) { var q = clinicParts(u, d); return q.hall + q.amb + q.desks + q.care; };
  KINDS.clinic = function (Z) {
    var u = unit(Z), d = Z.d(), q = clinicParts(u, d); clerks(Z);
    var S = space(Z), staff = Z.by.bay.concat(Z.by.bench, Z.by.machine), st = q.st;
    Z.by.bay = []; Z.by.bench = []; Z.by.machine = [];
    var h = q.hall ? S.hall(q.hall) : null, amb = q.amb ? S.take(q.amb) : null, off = S.take(q.desks);
    if (amb) vehicleBay(Z, amb, 'ambulance', {}, 5.6);
    if (h) arrivals(Z, h); else if (Z.gates) Z.F.south(Z.z, Z.gates);
    var tot = S.list.reduce(function (a, s) { return a + s[1] - s[0]; }, 0), n = Math.max(2, q.n);
    S.list.forEach(function (s, i) {
      if (q.surg) { var share = i === S.list.length - 1 ? staff.length : Math.round(staff.length * (s[1] - s[0]) / tot), who = staff.splice(0, share); roomsStretch(Z, 'theater', s[0], s[1], who); staff = who.concat(staff); return; }
      careStretch(Z, CARE.exam, s[0], s[1], Math.ceil(n * (s[1] - s[0]) / tot), staff, i ? 0 : st, h ? null : Math.max(s[0] + 1.5, Math.min(s[1] - 1.5, LIFT)));
    });
    deskPart(Z, off, MEDICAL);
    staff.forEach(function (p) { Z.anywhere(p, 'examTable', {}); }); Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); }); Z.by.counter = [];
  };

  /* laboratories: benches back to back with instruments, fume hoods and cold stores between them; scanners in rooms of their own,
     examination places beside them; the paperwork at desks */
  var LAB = { main: ['instruments', 'hoods', 'labIsland', 'coldStore'], small: ['cold', 'sinks', 'cabinets', 'lockers'], features: null };
  var PHARMACY = { main: ['drugShelves', 'coldStore', 'drugShelves', 'instruments'], small: ['drugs', 'cold', 'sinks'], features: null };
  function labParts(u, d) {
    var bay = count(u, ['bay']), k = 0, be = u.staff.filter(function (p) { return p.station === 'bench' || p.station === 'machine' || (p.station === 'counter' && ++k > 6); }), co = Math.min(6, count(u, ['counter'])), rooms = bay ? Math.min(u.world.sizeIdx < 2 ? 1 : 4, Math.ceil(bay / 3)) : 0, inRooms = Math.min(bay, rooms * 3), left = bay - inRooms, C = CARE.exam;
    var s = be.length || co ? LP.strips(be, u.world, d, 'labBench', Math.ceil(co / 2), 0) : 0; if (co) s = Math.max(s, Math.ceil(co / 2));
    return { rooms: rooms ? roomsWidth('scan', d, inRooms) : 0, inRooms: inRooms, n: Math.ceil(left / C.per), care: left ? careWidth(C, d, Math.max(2, Math.ceil(left / C.per)), 0) : 0, bench: s * strip(u), strips: s, desks: deskWidth(u, d) };
  }
  NEEDS.lab = function (u, d) { var q = labParts(u, d); return q.rooms + q.care + q.bench + q.desks; };
  KINDS.lab = function (Z) {
    var u = unit(Z), q = labParts(u, Z.d()), S = space(Z), bay = Z.by.bay, be = Z.by.bench.concat(Z.by.machine, Z.by.counter.splice(6)), left = [], K = /pharm/i.test(Z.dept.name) ? PHARMACY : LAB;
    Z.by.bay = []; Z.by.bench = []; Z.by.machine = [];
    var off = S.take(q.desks), rooms = q.rooms ? S.take(q.rooms) : null, care = q.care ? S.take(q.bench ? q.care : 99) : null;
    if (rooms) { var who = bay.splice(0, q.inRooms); roomsStretch(Z, 'scan', rooms[0], rooms[1], who); bay = who.concat(bay); }
    if (care) careStretch(Z, CARE.exam, care[0], care[1], Math.max(2, q.n), bay, 0, mid(care[0], care[1]));
    if (S.list.length) {
      var G = Z.grid('labBench', q.strips, S.list), c = LP.capsOf(G.rows); Z.by.counter = Z.helpDesk(G, Z.by.counter);
      if (be.length) left = Z.assign(G, LP.groupsOf(LP.teamsOf(be, u.world), 0, c.c, false), 'labBench', function () { return {}; });
      Z.fill(G, K);
    } else left = be;
    deskPart(Z, off, MEDICAL);
    left.concat(bay).forEach(function (p) { Z.anywhere(p, 'labBench', {}); }); Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); }); Z.by.counter = [];
    if (Z.vis.waiting.length) waitRow(Z, 1, mid(Z.x0, Z.x1), Z.z0 + 0.4, 0);
  };

  /* ---------------------------------------------------------------- customer hall */
  /* a branch: tellers opposite the way in, advisers in glass booths at the windows, the back office at desks */
  var TELLERS = [2, 4, 8, 8], ADVISERS = [2, 5, 8, 6], BOOTH = 2.75, PUBLIC = 8.4;      // PUBLIC: depth of the hall when the back office has room behind the counter
  function branchParts(u, d) {
    var i = u.world.sizeIdx, co = count(u, ['counter']), t = Math.min(co, d < 5.4 ? 2 : TELLERS[i]), desk = u.staff.filter(function (p) { return p.station === 'desk'; }).concat(u.extra), rest = u.staff.filter(function (p) { return p.station === 'counter'; }).slice(t);
    var adv = Math.min(desk.length, ADVISERS[i]); var few = desk.length + rest.length - adv <= 2 && !u.heads; if (few) { desk = desk.concat(rest); rest = []; adv = desk.length; }
    // whoever leads others sits with them; the first of the others are advisers
    var a = few ? desk : desk.filter(function (p) { return !p.reports.length; }).slice(0, adv), back = desk.filter(function (p) { return a.indexOf(p) < 0; }).concat(rest), rows = d >= 7.4 ? 2 : 1;
    var hall = d < 5.4 ? (i ? 5.5 : 4.5) : Math.max(6, t * 1.6 + 2.6), db = d - PUBLIC, ns = Math.floor((hall + 0.01) / 3.45), n = 0;
    if (db >= 3.5 && back.length > 4) { n = Math.min(back.length, ns * (LP.capsOf(LP.rowsFor(db - 0.3, 'desk')).c + 1)); while (n > 0 && LP.strips(back.slice(0, n), u.world, db - 0.3, 'desk', -1, 0) > ns) n--; }      // -1: no spare cell there
    var behind = back.slice(0, n), rest2 = back.slice(n);
    return { t: t, adv: a, back: back, rows: rows, behind: behind, rest: rest2, db: n ? db : 0, hall: hall, booths: Math.ceil(a.length / rows) * BOOTH + (a.length && i ? 0.25 : 0),
      desks: rest2.length + u.heads ? LP.strips(rest2, u.world, d, 'desk', u.heads, u.heads) * strip(u) : 0 };
  }
  NEEDS.branch = function (u, d) { var q = branchParts(u, d); return q.hall + q.booths + q.desks; };
  /* booths side by side, open to the room, the adviser with the back to the window (S) or to the corridor (N) */
  function booths(Z, xa, xb, people, south) {
    var F = Z.F, n = Math.max(1, Math.floor((xb - xa + 0.05) / BOOTH)), w = (xb - xa) / n, dir = south ? -1 : 1, back = south ? F.zS - 0.15 : F.zA, rot = south ? 0 : PI, i, o = { keepOk: true };
    if (!south) F.wall(snapX(Z, xa), back, snapX(Z, xb), back, { kind: 'glass' });
    for (i = 0; i <= n; i++) { var x = snapX(Z, xa + i * w); if (x - F.ox > 0.6 && -F.ox - x > 0.6) F.wall(x, Math.min(back, back + dir * 2.9), x, Math.max(back, back + dir * 2.9), { kind: 'glass' }); }
    for (i = 0; i < n; i++) {
      var xc = xa + (i + 0.5) * w, p = people.shift(), pl;
      if (!p && i % 2) { F.put('sofa', {}, xc, back + dir * 0.75, south ? PI : 0, o); F.put('coffeeTable', {}, xc, back + dir * 1.7, 0, o); continue; }
      F.paint(xa + i * w + 0.15, Math.min(back, back + dir * 2.9), xa + (i + 1) * w - 0.15, Math.max(back, back + dir * 2.9), 'zoneB', 0.013);
      pl = F.put('desk', { monitors: 1, papers: !!p }, xc, back + dir * 1.55, rot, o); if (p && (!pl || !Z.seat(p, pl))) Z.by.desk.push(p);
      [-0.42, 0.42].forEach(function (dx) { var c = F.put('chair', {}, xc + dx, back + dir * 2.55, south ? 0 : PI, { check: false }); F.pool('*', 'counter', F.seatsOf(c)); });
    }
  }
  /* the hall for customers. From the street the counter is at the back; on an upper floor, where they come from the lifts, at the windows */
  function tellers(Z, at, t, db) {
    var F = Z.F, d = Z.d() - db, x0 = at[0], x1 = at[1], w = x1 - x0, o = { keepOk: true }, down = Z.ground, zc = function (v) { return down ? Z.z0 + db + v : Z.z1 - db - v; }, rot = down ? 0 : PI, xc = mid(x0, x1), rental = F.L.world.org.id === 'carrental', back = rental ? 'keyWall' : 'depositBoxes', i;
    if (d < 5.4) { F.put(rental ? 'kiosk' : 'atm', {}, x1 - 0.5, Z.z0 + 0.6, -HP, o); arrivals(Z, at); return; }
    F.paint(x0 + 0.1, down ? F.zA + 0.05 + db : F.zA + 0.05, x1 - 0.1, down ? F.zS - 0.15 : F.zS - 0.15 - db, 'zoneC', 0.014);
    if (db) { var zw = snapZ(Z, zc(0)); F.wall(snapX(Z, x0), zw, snapX(Z, x1), zw, { gaps: [[x1 - 1.7, x1 - 0.7]] }); F.mark(F.keep, x1 - 1.7, zw - 1, x1 - 0.7, zw + 1, 1); F.mark(F.keep, x1 - 1.4, down ? zw - 0.8 : zw + 0.2, x1 - 1, down ? zw - 0.2 : zw + 0.8, 2); }
    var per = Math.min(5, t), k = Math.ceil(t / per), cw = t * 1.6 + (k - 1) * 0.9, x = xc - cw / 2, left = t, y = d > 9 ? 1.75 : 1.4;
    for (i = 0; i < k; i++) { var n = Math.ceil(left / (k - i)), xm = x + n * 0.8; counter(Z, n, xm, zc(y), rot); F.line(back, {}, Math.max(1, Math.floor(n * 1.6 / (rental ? 2.3 : 1.65))), xm, zc(0.32), rot, rental ? 2.3 : 1.65); x += n * 1.6 + 0.9; left -= n; }
    F.put('ticketDisplay', {}, x0 + 0.4, zc(y), rot, o); if (!db) F.put('plantTall', {}, x1 - 0.8, zc(0.5), 0, o);
    // the queue in front of the counter, then seats that look at it
    var y1 = y + 2.1, room = d - y1, len = Math.min(6, Math.max(2, cw - 1.6)), lines = Math.min(3, Math.max(1, Math.floor((room - 3.4) / 1.1) + 1));
    for (i = 0; i < lines; i++) F.put('queuePosts', { len: len }, xc + (i % 2 ? 0.5 : -0.5), zc(y1 + i * 1.1), 0, o);
    var y2 = y1 + (lines - 1) * 1.1 + 1.5, xd = half(xc - F.ox) + F.ox;
    if (down) {
      F.south(Z.z, (Z.gates || []).concat([[xd - 1.25, xd + 1.25, 'door']])); F.mark(F.keep, xd - 1.25, zc(y1 + (lines - 1) * 1.1 + 0.3), xd + 1.25, Z.z1, 1);
      // machines beside the door, for people who only want money or a ticket
      for (i = 0; i < Math.min(3, Math.floor((w / 2 - 1.9) / 1.05)); i++) { var m = F.put(rental ? 'kiosk' : 'atm', {}, xd - 2 - i * 1.05, Z.z1 - 0.35, PI, o); if (m) F.pool('*', 'counter', m.anchors.filter(function (q) { return q.t === 'visitor'; })); }
      F.put('promoStand', {}, xd + 1.9, Z.z1 - 0.5, PI, o); F.put('plantTall', {}, x1 - 0.72, Z.z1 - 0.35, 0, o);
    } else { F.put('kiosk', {}, x0 + 0.45, Z.z0 + 1.2, HP, o); F.put('promoStand', {}, x1 - 0.6, Z.z0 + 0.8, 0, o); F.mark(F.keep, xc - 1.25, Z.z0, xc + 1.25, zc(y1), 1); }
    // seats along the sides, on a deep floor also a lounge
    var side = Math.max(1, Math.min(3, Math.floor((d - y - 2.6) / 1.95))), zs = down ? Z.z1 - 1.5 - side * 0.975 : Z.z0 + 2.1 + side * 0.975;
    var e = w >= 6 ? 0.62 : 0.4; waitRow(Z, side, x1 - e, zs, -HP); if (w > 7) waitRow(Z, side, x0 + e, zs, HP);
    if (w >= 13 && room > 4) { F.set('lounge', x1 - 3.2, down ? Z.z1 - 3.4 : Z.z0 + 0.5, 0, {}); }
    F.mark(F.keep, x0 + 0.2, down ? Z.z0 + db : Z.z0, x1 - 0.2, down ? Z.z1 : Z.z1 - db, 1); void y2;
  }
  KINDS.branch = function (Z) {
    var u = unit(Z), q = branchParts(u, Z.d()), S = space(Z), h = S.hall(q.hall), off = S.take(q.desks), adv = q.adv.slice(), F = Z.F;
    Z.by.counter = Z.by.counter.filter(function (p) { return q.back.indexOf(p) < 0 && q.adv.indexOf(p) < 0; }); Z.by.desk = q.rest.slice();
    tellers(Z, h, q.t, q.db);
    if (q.db) {                                                      // the back office behind the counter
      var o = Z.by.office; Z.by.office = []; Z.by.desk = q.behind.slice();
      var left = within(Z, Z.ground ? Z.z0 : Z.z1 - q.db + 0.3, Z.ground ? Z.z0 + q.db - 0.3 : Z.z1, function () { return deskPart(Z, h, DESKS.office, true); }); Z.by.desk = q.rest.concat(left); Z.by.office = o;
    }
    S.list.forEach(function (s, i) {
      var last = i === S.list.length - 1, m = Math.max(1, Math.floor((s[1] - s[0] + 0.05) / BOOTH)), n = last ? adv.length : Math.min(adv.length, m * q.rows), mine = adv.splice(0, n), a = mine.splice(0, Math.min(m, q.rows > 1 ? Math.ceil(n / 2) : n));
      if (s[1] - s[0] < 2.4) return;
      booths(Z, s[0], s[1], a, true); var top = Z.z0 + 0.1, low = F.zS - 3.6;
      if (q.rows > 1) { booths(Z, s[0], s[1], mine, false); top = F.zA + 3.5; }
      adv = mine.concat(adv);
      // between the two rows of booths, or between the booths and the corridor: seats for those who wait
      if (low - top > 2.4) for (var k = 0, c = Math.max(1, Math.floor((s[1] - s[0]) / 4.6)); k < c; k++) F.set(low - top > 3.2 ? (k % 2 ? 'loungeWide' : 'lounge') : 'loungeWide', s[0] + (k + 0.5) * (s[1] - s[0]) / c, top + (low - top - (low - top > 3.2 ? 3.1 : 2.3)) / 2, 0, {});
      else if (low - top > 1.2) F.set('planter', mid(s[0], s[1]), top, 0, {});
    });
    Z.by.desk = Z.by.desk.concat(adv);
    if (off && Z.by.desk.length + Z.by.office.length) deskPart(Z, off, DESKS.office); else { Z.by.desk.concat(Z.by.office).forEach(function (p) { Z.anywhere(p, 'desk', { monitors: 1 }); }); Z.by.desk = []; Z.by.office = []; }
    Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); }); Z.by.counter = [];
  };

  /* ---------------------------------------------------------------- making things */
  /* A factory: bands from the corridor to the windows. A row of machines that face south, conveyor lines with stations on both
     sides, a row of machines that face north; marked walkways between them. On a shallow floor one line along the windows.
     A maintenance department has no machines of its own: workbenches, test rigs and stores. */
  var MACHINES = [['machineCNC', 2.63, 1.8], ['machinePress', 1.8, 1.45], ['machineMold', 3.6, 1.3], ['testRig', 2.4, 1.1]], GAP = 0.7, STATION = 1.95;
  function bands(d) { return d < 5 ? ['half'] : d < 6.2 ? ['line'] : d < 8.2 ? ['north', 'south'] : d < 11 ? ['north', 'line'] : d < 16.2 ? ['north', 'line', 'south'] : ['north', 'line', 'line', 'south']; }
  function makers(u) { return u.staff.filter(function (p) { return p.station === 'machine' || p.station === 'bay' || p.station === 'bench' || p.station === 'counter'; }); }
  function rowSet(w, turn) {                                         // which machines stand in a row w wide: groups of equal ones
    var out = [], x = 0, i = 0, left = w; while (left > 1.7 && i < 60) { var q = MACHINES[(turn + Math.floor(i / 3)) % MACHINES.length]; if (q[1] > left) { q = MACHINES[1]; if (q[1] > left) break; } out.push({ q: q, x: x + q[1] / 2 }); x += q[1] + GAP; left = w - x; i++; }
    var used = x - GAP; out.forEach(function (m) { m.x += (w - used) / 2; }); return out;
  }
  function bandCap(b, w) { return b === 'half' ? Math.max(1, Math.floor((w - 1) / STATION)) : b === 'line' ? 2 * Math.max(1, Math.floor((w - 1.6) / STATION)) : rowSet(w - 0.6, 0).length; }
  function lineWidth(d, n) { if (!n) return 0; var B = bands(d), w = 6; while (w < 90 && B.reduce(function (a, b) { return a + bandCap(b, w); }, 0) < n) w += 0.5; return w; }
  function shopParts(u, d) {                                         // maintenance: people at benches, the others walk
    var fl = u.staff.filter(function (p) { return p.station === 'floor'; }), n = Math.ceil(fl.length * 0.6); return { people: fl.slice(0, n), strips: n ? LP.strips(fl.slice(0, n), u.world, d, 'workbench', 0, 0) : 0 };
  }
  NEEDS.factory = function (u, d) { var m = makers(u).length; return (m ? lineWidth(d, m) : shopParts(u, d).strips * strip(u)) + deskWidth(u, d); };
  var TOOLS = { main: ['testing', 'pumps', 'partsRack', 'testing'], small: ['tools', 'shelfRow', 'drums', 'tools'], features: null };
  function machineRow(Z, xa, xb, z, dir, who, turn) {                // z: the line their backs stand on
    var F = Z.F, o = { keepOk: true };
    rowSet(xb - xa - 0.6, turn).forEach(function (m) {
      var pl = F.put(m.q[0], {}, xa + 0.3 + m.x, z + dir * (m.q[2] / 2 + 0.08), dir > 0 ? 0 : PI, o); if (pl && who.length && Z.seat(who[0], pl)) who.shift();
    });
  }
  function conveyorLine(Z, xa, xb, zc, who, half2) {
    var F = Z.F, w = xb - xa, n = Math.max(1, Math.floor((w - (half2 ? 1 : 1.6)) / STATION)), len = n * STATION, x0 = xa + (w - len) / 2, i, k, left = len, x = x0; (void i);
    while (left > 1.5) { var c = Math.min(12, left); F.put('conveyor', { len: c }, x + c / 2, zc, 0, { check: false }); x += c; left -= c; }
    for (k = 0; k < (half2 ? 1 : 2); k++) for (i = 0; i < n; i++) {
      var north = k === 0, pl = F.put('assemblyStation', {}, x0 + (i + 0.5) * STATION, zc + (north ? -0.87 : 0.87), north ? PI : 0, { check: false }); if (pl && who.length && Z.seat(who[0], pl)) who.shift();
    }
    if (!half2 && w - len > 3.4) { F.put('robotArm', {}, x0 - 1.4, zc, 0, { keepOk: true }); F.put('palletStack', { levels: 2 }, x0 + len + 0.9, zc, 0, { keepOk: true }); }
  }
  function walkway(F, xa, xb, z) { F.paint(xa, z - 0.62, xb, z - 0.54, 'safety', 0.02); F.paint(xa, z + 0.54, xb, z + 0.62, 'safety', 0.02); }
  KINDS.factory = function (Z) {
    var u = unit(Z), d = Z.d(), F = Z.F, S = space(Z), off = S.take(deskWidth(u, d)), who = Z.by.machine.concat(Z.by.bay, Z.by.bench, Z.by.counter), aisles = [], o = { keepOk: true };
    Z.by.machine = []; Z.by.bay = []; Z.by.bench = []; Z.by.counter = [];
    if (who.length) {
      var B = bands(d), tall = { half: 3.5, line: 5, north: 3.1, south: 3.1 }, sum = B.reduce(function (a, b) { return a + tall[b]; }, 0), gap = B.length > 1 ? Math.max(0, (d - sum) / (B.length - 1)) : 0;
      S.list.forEach(function (s, si) {
        var z = Z.z0, xa = s[0] + 0.1, xb = s[1] - 0.1; if (xb - xa < 3) return;
        B.forEach(function (b, bi) {
          if (b === 'half') { conveyorLine(Z, xa, xb, Z.z1 - 0.5, who, true); aisles.push({ x: mid(xa, xb), z0: Z.z0, z1: Z.z0 + 1.2, flat: true, x0: xa, x1: xb }); }
          else if (b === 'line') { conveyorLine(Z, xa, xb, z + 2.5, who); }
          else if (b === 'north') machineRow(Z, xa, xb, Z.z0, 1, who, si + Z.turn); else machineRow(Z, xa, xb, Z.z1 - 0.05, -1, who, si + Z.turn + 1);
          z += tall[b]; if (bi < B.length - 1) { if (gap > 0.9) walkway(F, xa, xb, z + gap / 2); aisles.push({ x: mid(xa, xb), z0: z - 0.6, z1: z + gap + 0.6 }); z += gap; }
        });
      });
      deskPart(Z, off, WORKS);
    } else {
      var q = shopParts(u, d), G = Z.grid('workbench', q.strips, S.list), mine = Z.by.floor.filter(function (p) { return q.people.indexOf(p) >= 0; }); Z.by.floor = Z.by.floor.filter(function (p) { return q.people.indexOf(p) < 0; });
      if (mine.length) mine = Z.assign(G, LP.groupsOf(LP.teamsOf(mine, u.world), 0, LP.capsOf(G.rows).c, false), 'workbench', function () { return {}; });
      Z.by.floor = Z.by.floor.concat(mine); Z.fill(G, TOOLS); deskPart(Z, off, WORKS);
    }
    who.forEach(function (p) { Z.anywhere(p, 'workbench', {}); });
  };

  /* ---------------------------------------------------------------- goods: racks with marked aisles, staging lanes, packing tables, loading bays */
  var RACK = 1.1, BAY = 2.8;
  /* double racks from the corridor to the windows with aisles wide enough for a forklift; on a shallow floor one row along the
     corridor side. Returns the aisles: [{ x, z0, z1 }] */
  function racks(Z, xa, xb, za, zb, levels) {
    var F = Z.F, w = xb - xa, d = zb - za, out = [], o = { keepOk: true }, i, n;
    if (d < 5.2) {
      n = Math.max(1, Math.floor((w - 0.2) / BAY)); for (i = n; i > 0; i -= 4) { var b = Math.min(4, i); F.put('rackPallet', { bays: b, levels: levels }, xa + 0.1 + (n - i + b / 2) * BAY, za + RACK / 2 + 0.05, 0, o); }
      F.paint(xa + 0.2, za + RACK + 0.3, xb - 0.2, za + RACK + 0.38, 'safety', 0.02); out.push({ x: mid(xa, xb), z0: za + RACK + 0.5, z1: zb, flat: true, x0: xa, x1: xb }); return out;
    }
    var blocks = d > 15.5 ? 2 : 1, all = Math.max(1, Math.floor((d - (blocks - 1) * 2.6 - (d < 7.6 ? 0.3 : 1.2)) / BAY)), bays = Math.min(4, Math.ceil(all / blocks)), two = 2 * RACK + 0.1;
    if (blocks > 1) {                                                 // two blocks behind each other with an aisle between them
      var b2 = Math.min(4, all - bays), gap = Math.min(3.6, (d - (bays + b2) * BAY) / 2), z2 = za + bays * BAY + gap;
      return racks(Z, xa, xb, za, za + bays * BAY + 0.35, levels).concat(racks(Z, xa, xb, z2, z2 + b2 * BAY + 0.35, levels));
    }
    var len = bays * BAY, zc = za + Math.min(0.6, (d - len) / 2) + len / 2;
    // singles at both ends, doubles between them
    var k = Math.max(0, Math.round((w - 2 * RACK - 3) / (two + 3))), A = (w - 2 * RACK - k * two) / (k + 1);
    while (k > 0 && A < 2.5) { k--; A = (w - 2 * RACK - k * two) / (k + 1); }
    if (A < 1.6) { F.put('rackPallet', { bays: bays, levels: levels }, mid(xa, xb), zc, HP, o); return [{ x: xa + 0.6, z0: zc - len / 2, z1: zc + len / 2 }]; }
    F.put('rackPallet', { bays: bays, levels: levels }, xa + RACK / 2, zc, HP, o);
    for (i = 0; i <= k; i++) {
      var x0 = xa + RACK + i * (A + two), x1 = x0 + A; out.push({ x: mid(x0, x1), z0: zc - len / 2, z1: zc + len / 2, w: A });
      F.paint(x0 + 0.18, zc - len / 2, x0 + 0.26, zc + len / 2, 'safety', 0.02); F.paint(x1 - 0.26, zc - len / 2, x1 - 0.18, zc + len / 2, 'safety', 0.02);
      if (i === k) F.put('rackPallet', { bays: bays, levels: levels }, x1 + RACK / 2, zc, -HP, o);
      else if (F.isFree(x1 + 0.1, zc - len / 2 + 0.1, x1 + two - 0.1, zc + len / 2 - 0.1, false)) {      // back to back: checked as one
        F.put('rackPallet', { bays: bays, levels: levels }, x1 + RACK / 2, zc, -HP, { check: false }); F.put('rackPallet', { bays: bays, levels: levels }, x1 + RACK * 1.5 + 0.1, zc, HP, { check: false });
      }
    }
    return out;
  }
  /* marked lanes with pallets that wait for a vehicle or for the racks */
  function lanes(Z, xa, xb, za, zb, turn) {
    var F = Z.F, n = Math.max(1, Math.floor((xb - xa + 0.3) / 1.9)), p = (xb - xa) / n, k = Math.max(1, Math.floor((zb - za) / 1.25)), i, j, o = { keepOk: true };
    var open = k < 2 ? -1 : n > 3 ? (3 - (turn || 0) % 4 + 4) % 4 : n > 1 ? 1 : 0;           // the lane that is being filled: a fork lift has room in it
    for (i = 0; i < n; i++) {
      var xc = xa + (i + 0.5) * p; F.paint(xc - 0.8, za, xc - 0.73, zb, 'safety', 0.02); F.paint(xc + 0.73, za, xc + 0.8, zb, 'safety', 0.02);
      var full = i === open ? (k > 3 ? 1 : 0) : Math.min(k, [k, Math.ceil(k * 0.6), k, 1][(i + (turn || 0)) % 4]);
      for (j = 0; j < full; j++) {
        if ((i + (turn || 0)) % 4 === 3) F.put('palletJack', {}, xc, zb - 1, 0, o);
        else if (F.light && j % 2) F.put('boxStack', { n: 3 }, xc, zb - 0.6 - j * 1.25, 0, o); else F.put('palletStack', { levels: 1 + (i + j) % 3 }, xc, zb - 0.6 - j * 1.25, 0, o);
      }
    }
    return open < 0 ? { x: mid(xa, xb), z0: za, z1: zb } : { x: xa + (open + 0.5) * p, z0: za, z1: zb - (k > 3 ? 1.5 : 0.2) };
  }
  /* people who work the floor: some on forklifts in the aisles, some with picking carts at the racks, the others walk */
  function crew(Z, aisles, share) {
    var F = Z.F, list = Z.by.floor, n = Math.floor(list.length * (share || 0.5)), j, o = { keepOk: true };
    function free(a, hl, turn) {                                     // a place in the aisle with nobody else around, hl to either side
      var L = a.z1 - a.z0, P = [0.3, 0.72, 0.5, 0.86, 0.14], had = (a.had = a.had || []), i, z;
      if (L < 2 * hl + 0.4) P = [0.5];
      for (i = 0; i < P.length; i++) { z = a.z0 + L * P[(i + turn) % P.length]; if (L >= 2 * hl + 0.4 && (z - hl < a.z0 - 0.4 || z + hl > a.z1 + 0.4)) continue; if (had.every(function (q) { return Math.abs(q[0] - z) >= q[1] + hl; })) { had.push([z, hl]); return z; } }
      return null;
    }
    for (var round = 0; round < 4 && n > 0; round++) for (j = 0; j < aisles.length && n > 0; j++) {
      var a = aisles[j], lift = (round + j) % 2 === 0, z = a.flat ? 0 : free(a, lift ? 1.75 : 1, round), p; if (z == null) continue;
      if (a.flat) { p = lift ? F.put('forklift', { load: true }, a.x0 + 2.2 + round * 4.5, a.z0 + 0.9, HP, o) : F.put('cartPick', {}, a.x0 + 4.6 + round * 4, a.z0 + 0.5, HP, o); }
      else if (lift) p = F.put('forklift', { load: j % 2 === 0 }, a.x, z, j % 2 ? 0 : PI, o);
      else p = F.put('cartPick', {}, a.x + ((j + round) % 2 ? 0.75 : -0.75), z, round % 2 ? PI : 0, o);
      if (p && Z.seat(list[0], p)) { list.shift(); n--; }
    }
  }
  var GOODS = { main: ['staging', 'wrapping', 'staging', 'cageField'], small: ['cages', 'shelfRow', 'cages', 'lockers'], features: null };
  /* who works at a table in the warehouse, and the bays for the vehicles of the ground floor */
  function packers(u) { return u.staff.filter(function (p) { return p.station === 'bench' || p.station === 'machine' || p.station === 'bay' || p.station === 'counter'; }); }
  function vehicles(u) { return u.visitors.filter(function (p) { return p.place === 'vehicle'; }).length; }
  function lorry(d) { return d >= 10.4 ? ['truck', 8] : ['van', 5.2]; }
  function whParts(u, d) {
    var i = u.world.sizeIdx, pk = packers(u), v = u.ground && i ? Math.max(1, vehicles(u)) : 0, L = lorry(d), fl = count(u, ['floor']);
    var aisles = Math.max(1, Math.ceil(fl / [3, 5, 10, 10][i])), rack = d < 5.2 ? Math.max(5.7, 2.8 * Math.ceil(fl / 3)) : 2 * RACK + aisles * 3 + (aisles - 1) * 2.3;
    return { pack: pk.length ? LP.strips(pk, u.world, d, 'packTable', 0, 0) : 0, bays: v, load: v ? v * bayWidth(d, L[1]) : 0, rack: rack, desks: deskWidth(u, d) };
  }
  NEEDS.warehouse = function (u, d) { var q = whParts(u, d); return q.pack * strip(u) + q.load + q.rack + q.desks; };
  /* the loading bays of a zone: the vehicles inside, their gates in the front wall, lanes with pallets behind them */
  function loading(Z, at, n, kinds) {
    var F = Z.F, d = Z.d(), L = lorry(d), i, w = (at[1] - at[0]) / n, up = d >= L[1] + 0.4;
    for (i = 0; i < n; i++) {
      var big = L[0] === 'truck', x0 = at[0] + i * w, pl = vehicleBay(Z, [x0, x0 + w], L[0], big ? { kind: 'box', paint: ['brand', 'paint3', 'paint4'][i % 3] } : { paint: i % 2 ? 'paint3' : 'brand' }, L[1]); void pl;
      if (up && d > L[1] + 3) lanes(Z, x0 + 0.3, x0 + w - 0.3, Z.z0 + 0.2, F.zS - L[1] - 1.7, i);
    }
  }
  /* on an upper floor drivers wait where the goods come out of the lift */
  function goodsIn(Z, a) { if (Z.ground && Z.gates) return; for (var i = 0; i < Z.vis.vehicle.length; i++) Z.F.pool(Z.dept.id, 'vehicle', [{ x: a.x - 0.6 + i * 1.2, z: a.z0 - 0.45, ry: 0, pose: 'stand' }]); }
  function streetDoor(Z, xd) {                                       // the staff door of a floor where only vehicles have gates
    if (!Z.ground) return; xd = half(xd - Z.F.ox) + Z.F.ox; Z.F.south(Z.z, (Z.gates || []).concat([[xd - 1, xd + 1, 'door']])); Z.F.mark(Z.F.keep, xd - 1, Z.z1 - 2, xd + 1, Z.z1, 2);
  }
  KINDS.warehouse = function (Z) {
    var u = unit(Z), d = Z.d(), q = whParts(u, d), S = space(Z), F = Z.F, off = S.take(q.desks), load = q.bays ? S.take(q.load) : null, pack = q.pack ? S.take(q.pack * strip(u)) : null, aisles = [], left = [];
    var pk = Z.by.bench.concat(Z.by.machine, Z.by.bay, Z.by.counter); Z.by.bench = []; Z.by.machine = []; Z.by.bay = []; Z.by.counter = [];
    if (load) loading(Z, load, q.bays);
    if (pack) { var G = Z.grid('packTable', q.pack, [pack]); left = Z.assign(G, LP.groupsOf(LP.teamsOf(pk, u.world), 0, LP.capsOf(G.rows).c, false), 'packTable', function () { return {}; }); Z.fill(G, GOODS); }
    S.list.forEach(function (s) { if (s[1] - s[0] > 3) aisles = aisles.concat(racks(Z, s[0] + 0.1, s[1] - 0.1, Z.z0 + 0.1, Z.z1 - 0.1, 3)); });
    if (aisles.length) { goodsIn(Z, aisles[0]); streetDoor(Z, aisles[Math.floor(aisles.length / 2)].x); } else if (Z.gates) F.south(Z.z, Z.gates);
    crew(Z, aisles, 0.55); deskPart(Z, off, WORKS);
    left.forEach(function (p) { Z.anywhere(p, 'packTable', {}); });
  };
  var WORKS = { main: ['meet', 'coffee', 'projectShort'], small: ['lockers', 'cabinets', 'boards'], features: ['huddle', 'breakArea'] };

  /* the dock: vehicles side by side at their doors, lanes with pallets behind the doors, sorting lines, the dispatch counter */
  var LINE = 7.7, ROWP = 3.2;                                        // a sorting line with the way past it
  function lineFit(w, cut, rows) { return Math.floor((w - cut + 0.01) / LINE) + (rows - 1) * Math.floor((w + 0.01) / LINE); }
  function dockParts(u, d) {
    var v = Math.max(u.ground ? 1 : 0, vehicles(u)), L = d >= 13.4 ? ['truck', 8] : ['van', 5.2], ma = count(u, ['machine', 'bench', 'bay']), co = count(u, ['counter']), sort = Math.ceil(ma / 3), deep = u.ground && d >= L[1] + 5.3, hd = deep ? d - L[1] - 1.4 : d;
    if (!u.ground) v = 0; if (v) v = Math.min([1, 2, 6, 8][u.world.sizeIdx], Math.max(v, Math.min(6, Math.ceil(count(u, ['floor']) / 7))));
    var rows = Math.max(1, Math.floor((hd - 2) / ROWP)), reg = Math.min(co, 5), rest = u.staff.filter(function (p) { return p.station === 'counter'; }).slice(reg), cut = co ? reg * 1.6 + 1.2 : 0, hall = Math.max(cut, 4);
    while (sort && lineFit(hall, cut, rows) < sort && hall < 90) hall += 0.5;
    var way = deep && u.first ? 3 : 0, load = way + v * (deep ? 3.75 : bayWidth(d, L[1])), pw = paperwork(u).concat(rest);
    return { v: v, way: way, deep: deep, hd: hd, L: L, sort: sort, rows: rows, reg: reg, rest: rest, cut: cut, hall: hall, load: load, desks: pw.length + u.heads ? LP.strips(pw, u.world, d, 'desk', u.heads, u.heads) * strip(u) : 0 };
  }
  NEEDS.dock = function (u, d) { var q = dockParts(u, d); return (q.deep ? Math.max(q.hall, q.load) : q.hall + q.load) + q.desks; };
  /* sorting lines in rows from the corridor to the doors. cut: what the counter takes of the first row at its east end */
  function sorting(Z, xa, xb, za, zb, n, cut) {
    var F = Z.F, o = { keepOk: true }, rows = Math.max(1, Math.floor((zb - za + 1) / ROWP)), pz = Math.min(4.6, (zb - za) / rows), r, i, all = [];
    for (r = 0; r < rows && all.length < n; r++) {
      var x1 = r ? xb : xb - (cut || 0), cols = Math.floor((x1 - xa + 0.01) / LINE), w = cols ? (x1 - xa) / cols : 0;
      for (i = 0; i < cols && all.length < n; i++) {
        var x = xa + (i + 0.5) * w, z = za + (r + 0.5) * pz - (pz > 3.6 ? 0.4 : 0.1), s = F.put('sorter', {}, x, z, 0, o); if (!s) continue; all.push(s);
        for (var k = 0; k < 3; k++) if (Z.by.machine.length && Z.seat(Z.by.machine[0], s)) Z.by.machine.shift();
        if (pz > 4.2) F.line('rollCage', {}, F.light ? 3 : 5, x, z + 2.1, 0, 1.1);
      }
    }
    return all;
  }
  KINDS.dock = function (Z) {
    var u = unit(Z), d = Z.d(), q = dockParts(u, d), S = space(Z), F = Z.F, way = q.way ? S.hall(q.way) : null, off = S.take(q.desks), o = { keepOk: true }, i, s;
    Z.by.machine = Z.by.machine.concat(Z.by.bench, Z.by.bay); Z.by.bench = []; Z.by.bay = []; Z.by.desk = Z.by.desk.concat(q.rest); Z.by.counter = Z.by.counter.filter(function (p) { return q.rest.indexOf(p) < 0; });
    var aisles = [], cw = q.cut;
    if (q.deep) {
      // the whole front is a yard under the roof; the dock wall with its doors lies behind it. People come in between the vehicles
      var whole = S.list.map(function (r) { return r.slice(); });
      if (way) { F.paint(way[0] + 0.1, F.zS - q.L[1] - 1.1, way[1] - 0.1, F.zS - 0.15, 'zoneC', 0.015); }
      var tot = S.list.reduce(function (a, r) { return a + r[1] - r[0]; }, 0), zd = snapZ(Z, F.zS - q.L[1] - 1.15), given = 0;
      S.list.forEach(function (r, ri) {
        var w = r[1] - r[0], n = Math.max(1, ri === S.list.length - 1 ? q.v - given : Math.round(q.v * w / tot)), xs = [], gaps = []; n = Math.min(n, Math.floor(w / 3.6)); given += n; if (n < 1) return;
        for (i = 0; i < n; i++) { var x = half(r[0] + (i + 0.5) * w / n - F.ox) + F.ox; xs.push(x); gaps.push([x - 1.5, x + 1.5]); }
        var xa = r[0] - F.ox < 1 ? F.ox + 0.25 : snapX(Z, r[0]), xb = -F.ox - r[1] < 1 ? -F.ox - 0.25 : snapX(Z, r[1]);
        F.wall(xa, zd, xb, zd, { gaps: gaps }); if (xa - F.ox > 0.6) F.wall(xa, zd, xa, F.zS - 0.15, {}); if (-F.ox - xb > 0.6) F.wall(xb, zd, xb, F.zS - 0.15, {});
        F.paint(xa, zd + 0.2, xb, F.zS + 0.45, 'asphalt', 0.014);
        xs.forEach(function (x, k) {
          F.put('dockDoor', {}, x, zd, PI, { check: false, noBlock: true });
          var t = F.put(q.L[0], q.L[0] === 'truck' ? { kind: 'box', paint: ['brand', 'paint3', 'brand', 'paint4'][k % 4] } : { paint: k % 2 ? 'paint3' : 'brand' }, x, zd + 0.55 + q.L[1] / 2, 0, o); if (t) F.pool(Z.dept.id, 'vehicle', [{ x: x + 1.85, z: zd - 0.7, ry: 0, pose: 'stand' }]);      // the driver waits inside, beside the door
          (Z.gates = Z.gates || []).push([half(x - 1.5 - F.ox) + F.ox, half(x + 1.5 - F.ox) + F.ox, 'gate']);
        });
      });
      // from the corridor to the doors: sorting lines and the counter, then the lanes
      var za = Z.z0 + 0.1, zl = zd - 0.6, ra = whole[0][0], rb = whole[whole.length - 1][1]; if (way) { ra = Math.min(ra, way[0]); rb = Math.max(rb, way[1]); }
      if (cw) dispatch(Z, rb - q.cut + 0.1, rb, za);
      var zs2 = Math.max(za + 2.6, zl - 2), n2 = q.sort ? sorting(Z, ra + 0.1, rb - 0.1, za, zs2, q.sort, q.cut).length : 0;
      if (zl - za > 5) S.list.forEach(function (r, ri) { aisles.push(lanes(Z, r[0] + 0.3, r[1] - 0.3, zl - 1.9, zl, ri)); }); else aisles.push({ x: mid(ra, rb), z0: zl - 1.6, z1: zl, n: n2 });
      if (way) streetDoor(Z, mid(way[0], way[1])); else F.south(Z.z, Z.gates);
    } else {
      if (q.v) { var at = S.take(q.load); loading(Z, at, q.v); }
      s = S.list.sort(function (a, b) { return b[1] - b[0] - a[1] + a[0]; });
      if (s.length) {
        var r = s[0], w = r[1] - r[0];
        if (cw) dispatch(Z, r[1] - Math.min(cw, w), r[1], Z.z0 + 0.1);
        var used = 1; while (used < q.rows && lineFit(w, cw, used) < q.sort) used++;
        var lines = Z.by.machine.length && lineFit(w, cw, used) ? sorting(Z, r[0] + 0.1, r[1] - 0.1, Z.z0 + 0.1, Z.z0 + 0.1 + Math.min(used * 4.4, d - (d > 7 ? 2.9 : d > 5 ? 2 : 0.1)), q.sort, cw).length : 0;
        if (d <= 7) w -= cw;
        if (lines && d < 7) aisles.push({ x: mid(r[0], r[1]), z0: Z.z1 - 2.2, z1: Z.z1 });
        else if (d > 7) {
          var top = Z.z0 + 0.1 + (lines ? Math.min(d - 3, used * 4.4 + 0.9) : cw ? 3.4 : 0.9), low = Z.z1 - 0.1, two = low - top > 8;
          if (two) { aisles.push(lanes(Z, r[0] + 0.3, r[1] - 0.3, top, (top + low) / 2 - 1.4, 1)); aisles.push(lanes(Z, r[0] + 0.3, r[1] - 0.3, (top + low) / 2 + 1.4, low, 0)); } else aisles.push(lanes(Z, r[0] + 0.3, r[1] - 0.3, Math.max(top, low - 5.1), low, 0));
        }
        else if (w > 3) aisles.push(lanes(Z, r[0] + 0.3, r[0] + w - 0.3, Z.z0 + (d > 5 ? 2 : 0.9), Z.z1 - 0.2, 0));
        s.slice(1).forEach(function (q2) { if (q2[1] - q2[0] > 2) aisles.push(lanes(Z, q2[0] + 0.3, q2[1] - 0.3, Z.z0 + 0.9, Z.z1 - 0.2, 1)); });
        streetDoor(Z, r[0] + Math.max(1.3, w / 2));
      } else if (Z.gates) F.south(Z.z, Z.gates);
    }
    if (!Z.ground && aisles.length) goodsIn(Z, aisles[0]);
    crew(Z, aisles, 0.3); deskPart(Z, off, q.deep ? false : WORKS); if (off && q.deep) sideWall(Z, off, Z.z0, Z.z1 - 5);
    Z.by.machine.forEach(function (p) { Z.anywhere(p, 'packTable', {}); }); Z.by.machine = [];
    Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); }); Z.by.counter = [];
  };
  function dispatch(Z, xa, xb, za) {
    var F = Z.F, n = Math.min(Z.by.counter.length, Math.max(1, Math.floor((xb - xa - 0.2) / 1.6))), xc = mid(xa, xb); if (!n) return;
    counter(Z, n, xc, za + 1.35, 0); F.put('whiteboard', {}, xc, za + 0.15, 0, { keepOk: true }); F.text('DISPATCH', xa + 0.2, za + 2.5, 0.24, { alpha: 0.7, maxW: 3 });
  }

  /* ---------------------------------------------------------------- vehicles */
  var PAINTS = ['paint1', 'paint2', 'paint3', 'paint4', 'brand', 'paint1', 'paint3'], VARIANTS = ['hatch', 'sedan', 'suv', 'hatch', 'hatch', 'sedan'], CARL = 4.3;
  function carOf(i) { return { variant: VARIANTS[i % VARIANTS.length], paint: PAINTS[(i * 3) % PAINTS.length] }; }
  function lotParts(u, d) {
    var i = u.world.sizeIdx, flat = d < 4.05, rows = flat ? 1 : d >= 20.4 ? 4 : d >= 12.2 ? 2 : 1, hands = count(u, ['bay', 'machine', 'bench', 'counter']);
    var want = Math.max([2, 5, 12, 16][i], hands + vehicles(u) + Math.ceil(count(u, ['floor']) * (i > 2 ? 0.08 : 0.15))), cols = Math.ceil(want / rows);
    return { flat: flat, rows: rows, cols: cols, cars: cols * (flat ? 5 : 2.5) + 0.5, wash: i > 0 ? 5.6 : 0, desks: deskWidth(u, d) };
  }
  NEEDS.lot = function (u, d) { var q = lotParts(u, d); return Math.max(q.cars, u.ground && u.first ? 6 : 0) + q.wash + q.desks + (u.ground && u.first ? 2.5 : 0); };
  /* the washing side of a car lot: the wash with a car in it at the front, a fuel pump and a vacuum with their cars behind it */
  function washing(Z, at, crew) {
    var F = Z.F, d = Z.d(), o = { keepOk: true }, x = half(at[0] + 2.35 - F.ox) + F.ox, z = Z.z1 - 2.3, w, c, k = 0; if (d < 4.4) { z = Z.z1 - d / 2; }
    F.paint(at[0] + 0.1, Z.z0, at[1] - 0.1, F.zS + (Z.ground ? 0.45 : -0.15), 'zoneC', 0.013);
    w = F.put('washArch', {}, x, z, 0, o); if (w) { if (crew.length && Z.seat(crew[0], w)) crew.shift(); F.put('car', { variant: 'sedan', paint: 'paint3' }, x, z, 0, { check: false, noBlock: true }); if (Z.ground) (Z.gates = Z.gates || []).push([x - 1.5, x + 1.5, 'gate']); }
    for (z -= 4.9; z - 2.1 > Z.z0; z -= 4.6, k++) {
      c = F.put('car', carOf(k + 3), x, z, 0, o); if (c && crew.length && Z.seat(crew[0], c)) crew.shift(); Z.pool('vehicle', c);
      if (k % 2) F.put('vacuumStation', {}, x - 1.85, z, HP, o); else F.put('fuelPump', {}, x - 1.7, z, 0, o);
      F.put('vacuumStation', {}, x + 2.2, z + 0.9, -HP, o);
    }
  }
  KINDS.lot = function (Z) {
    var u = unit(Z), d = Z.d(), q = lotParts(u, d), S = space(Z), F = Z.F, door = Z.ground && u.first ? S.hall(2.5) : null, off = S.take(q.desks), wash = q.wash ? S.take(q.wash) : null, crew = Z.by.bay.concat(Z.by.machine, Z.by.bench, Z.by.counter), cars = [], o = { keepOk: true };
    Z.by.bay = []; Z.by.machine = []; Z.by.bench = []; Z.by.counter = [];
    if (wash) washing(Z, wash, crew);
    if (door) F.paint(door[0] + 0.1, Z.z0, door[1] - 0.1, F.zS - 0.15, 'zoneC', 0.013);
    S.list.forEach(function (s, si) {
      var xa = s[0], w = s[1] - xa, k; if (w < 2.4) return;
      if (q.flat) {
        k = Math.max(1, Math.floor((w + 0.4) / 4.9)); F.paint(xa, Z.z0, s[1], F.zS + (Z.ground ? 0.45 : -0.15), 'asphalt', 0.012);
        for (var j = 0; j < k; j++) { var xf = xa + (j + 0.5) * w / k, c0 = F.put('car', carOf(j + si * 3), xf, Z.z1 - 1.2, HP, o); if (c0) cars.push(c0); if (Z.ground) (Z.gates = Z.gates || []).push([half(xf - 2.2 - F.ox) + F.ox, half(xf + 2.2 - F.ox) + F.ox, 'gate']); }
        return;
      }
      k = Math.max(1, Math.floor((w + 0.01) / 2.5)); var pitch = Math.min(3, Math.floor(w / k * 2) / 2), x0 = half(xa + (w - k * pitch) / 2 - F.ox) + F.ox, rows = [], i;
      // rows of parking places: at the front with the nose to the street, against the corridor, and from 20 m a double row between them
      rows.push([Z.z1 - 0.1 - CARL / 2, Z.ground ? 0 : PI]); if (q.rows > 1) rows.push([Z.z0 + 0.1 + CARL / 2, 0]);
      if (q.rows > 3) { var zm = mid(Z.z0, Z.z1); rows.push([zm - CARL / 2, PI], [zm + CARL / 2, 0]); }
      F.paint(xa, Z.z0, s[1], F.zS + (Z.ground ? 0.45 : -0.15), 'asphalt', 0.012);
      rows.forEach(function (r, ri) {
        for (i = 0; i <= k; i++) F.paint(x0 + i * pitch - 0.05, r[0] - CARL / 2, x0 + i * pitch + 0.05, r[0] + CARL / 2, 'white', 0.02);
        for (i = 0; i < k; i++) { var c = (i * 5 + ri * 3 + si) % 9 === 7 ? null : F.put('car', carOf(i + ri * 2 + si), x0 + (i + 0.5) * pitch, r[0], r[1], o); if (c) cars.push(c); }
        if (!ri && Z.ground) for (i = 0; i < k; i += 2) (Z.gates = Z.gates || []).push([x0 + i * pitch + 0.25, x0 + Math.min(k, i + 2) * pitch - 0.25, 'gate']);
      });
      // the lane: arrows, and an island with pumps where it is wide enough
      var za = Z.z0 + (q.rows > 1 ? CARL + 0.2 : 0.2), zb = Z.z1 - CARL - 0.2, lane = zb - za, zl = mid(za, zb);
      if (q.rows < 4 && lane > 7.6) { for (i = 0; i < Math.floor(w / 5); i++) F.put(i % 2 ? 'vacuumStation' : 'fuelPump', {}, xa + (i + 0.5) * w / Math.floor(w / 5), zl, HP, o); }
      else if (q.rows < 4 && lane > 2.6) for (i = 0; i < Math.floor(w / 4); i++) { var xm = xa + (i + 0.5) * w / Math.floor(w / 4); F.paint(xm - 0.8, zl - 0.06, xm + 0.8, zl + 0.06, 'white', 0.02); }
      if (q.rows === 1 && lane > 5) for (i = 0; i < Math.floor(w / 4.4); i++) F.set(['tools', 'shelfRow', 'drums'][i % 3], xa + (i + 0.5) * w / Math.floor(w / 4.4), Z.z0 + 0.55, 0);
    });
    // people at the cars: every second car first, then the others
    var order = cars.filter(function (c, i) { return i % 2 === 0; }).concat(cars.filter(function (c, i) { return i % 2; })), hands = crew.concat(Z.by.floor), n = crew.length + Math.floor(Z.by.floor.length * 0.35), done = {};
    order.forEach(function (c) { if (n > 0 && hands.length && Z.seat(hands[0], c)) { done[hands.shift().id] = 1; n--; } Z.pool('vehicle', c); });
    Z.by.floor = Z.by.floor.filter(function (p) { return !done[p.id]; }).concat(crew.filter(function (p) { return !done[p.id]; }));
    if (Z.ground) { if (door) streetDoor(Z, mid(door[0], door[1])); else F.south(Z.z, Z.gates || []); }
    deskPart(Z, off, WORKS);
  };
  /* A workshop: cars on lifts side by side with a mechanic on either side, tool chests between them. From 7.6 m of depth there are
     workbenches along the corridor, from 13.4 m a second row of lifts, from 16.2 m benches between the rows, from 21.4 m a third row. */
  var LIFTW = 4.5, BENCHW = 2.3;
  function garageParts(u, d) {
    var bay = count(u, ['bay', 'machine', 'counter']), who = u.staff.filter(function (p) { return p.station === 'bench'; }), flat = d < 5, rows = d >= 21.4 ? 3 : d >= 13.4 ? 2 : 1, n = Math.max(1, Math.ceil(bay / 2)), pitch = flat ? 5.6 : LIFTW, w = Math.ceil(n / rows) * pitch + 0.2;
    var row = Math.floor((w - 0.3) / BENCHW), room = rows < 2 ? (d >= 7.6 ? row : 0) : rows < 3 && d >= 16.2 ? 2 * row : 0, rest = who.slice(room);
    return { flat: flat, rows: rows, n: n, pitch: pitch, w: w, room: room, strips: rest.length ? LP.strips(rest, u.world, d, 'workbench', 0, 0) : 0, desks: deskWidth(u, d) };
  }
  NEEDS.garage = function (u, d) { var q = garageParts(u, d); return q.w + q.strips * strip(u) + q.desks; };
  KINDS.garage = function (Z) {
    var u = unit(Z), d = Z.d(), q = garageParts(u, d), S = space(Z), F = Z.F, off = S.take(q.desks), side = q.strips ? S.take(q.strips * strip(u)) : null, who = Z.by.bay.concat(Z.by.machine, Z.by.counter), bench = Z.by.bench, o = { keepOk: true }, over = [];
    Z.by.bay = []; Z.by.machine = []; Z.by.counter = []; Z.by.bench = [];
    S.list.forEach(function (s) {
      var w = s[1] - s[0], k = Math.max(1, Math.floor((w + 0.01) / q.pitch)), p = w / k, i, r, x, z, l;
      if (q.flat) {
        for (i = 0; i < k; i++) { x = s[0] + (i + 0.5) * p; l = F.put('carLift', { car: true }, x, Z.z1 - 1.8, HP, o); if (!l) continue; if (who.length && Z.seat(who[0], l)) who.shift(); if (who.length && F.sit(who[0], spot(l, 2, -1.2, -HP), 'carLift')) who.shift(); F.pool(Z.dept.id, 'vehicle', [spot(l, 2, 1.8, -HP)]); if (Z.ground) (Z.gates = Z.gates || []).push([half(x - 2.2 - F.ox) + F.ox, half(x + 2.2 - F.ox) + F.ox, 'gate']); }
        return;
      }
      for (r = 0; r < q.rows; r++) for (i = 0; i < k; i++) {
        x = s[0] + (i + 0.5) * p; z = r > 1 ? mid(Z.z0, Z.z1) : r ? Z.z0 + 2.5 : Z.z1 - 2.5; l = F.put('carLift', { car: true }, x, z, r === 1 ? PI : 0, o); if (!l) continue;
        if (who.length && Z.seat(who[0], l)) who.shift(); if (who.length && F.sit(who[0], spot(l, -2, -0.3, HP), 'carLift')) who.shift();
        F.pool(Z.dept.id, 'vehicle', [spot(l, -2, -1.5, HP)]);
        if (i < k - 1) F.put('toolChest', {}, x + p / 2, r > 1 ? z - 2 : r ? Z.z0 + 0.35 : Z.z1 - 0.35, r === 1 ? 0 : PI, o);
        if (!r && Z.ground) (Z.gates = Z.gates || []).push([half(x - 1.5 - F.ox) + F.ox, half(x + 1.5 - F.ox) + F.ox, 'gate']);
      }
      // the row of benches: people first, then tyres, tools and parts
      function row(z, dir) {
        var n = Math.floor((w - 0.3) / BENCHW), g = w / Math.max(1, n), j, pl;
        for (j = 0; j < n; j++) {
          var xb = s[0] + (j + 0.5) * g, take = bench.length && (j % 2 === 0 || bench.length > (n - j) / 2);
          if (take) { pl = F.put('workbench', {}, xb, z, dir > 0 ? 0 : PI, o); if (pl && Z.seat(bench[0], pl)) bench.shift(); }
          else if (j % 4 === 1) F.put('tireRack', {}, xb, z - dir * 0.12, dir > 0 ? 0 : PI, o); else if (j % 4 === 3) F.put('rackShelf', {}, xb, z - dir * 0.12, dir > 0 ? 0 : PI, o); else F.line('toolChest', {}, 2, xb, z - dir * 0.15, dir > 0 ? 0 : PI, 1);
        }
      }
      if (q.rows < 2 && d >= 6.3) row(Z.z0 + 0.5, 1);
      if (q.rows < 2 && d >= 11.4) for (i = 0; i < Math.floor(w / 6.2); i++) F.put('car', carOf(i + 2), s[0] + (i + 0.5) * w / Math.floor(w / 6.2), mid(Z.z0 + 1.6, Z.z1 - 5), HP, o);      // cars that wait for their turn
      if (q.rows === 2 && d >= 16.2) { var zm = mid(Z.z0, Z.z1); row(zm + 0.5, 1); row(zm - 0.5, -1); }
    });
    if (side) { var G = Z.grid('workbench', q.strips, [side]); over = Z.assign(G, LP.groupsOf(LP.teamsOf(bench, u.world), 0, LP.capsOf(G.rows).c, false), 'workbench', function () { return {}; }); bench = []; Z.fill(G, TOOLS); }
    if (Z.ground) { if (u.first && S.list.length) streetDoor(Z, S.list[0][0] + 0.6 + 0.5); else F.south(Z.z, Z.gates || []); }
    over.concat(bench, who).forEach(function (p) { Z.anywhere(p, 'workbench', {}); }); deskPart(Z, off, WORKS);
  };

  /* ---------------------------------------------------------------- shop floor
     The entrance lies in front of the lifts, the tills stand in a row beside it. Shelves run from front to back with aisles of two
     metres. A deep floor has a front part with tills, special offers and room sets, and the shelves behind it; on an upper floor the
     front part is the side where people come out of the lift. */
  var AISLE = 2.9, TILL = 2.5, FRONT = 5.1;
  function storeParts(u, d) {
    var i = u.world.sizeIdx, co = count(u, ['counter', 'bench', 'machine', 'bay']), fl = count(u, ['floor']), tills = Math.min(co, [1, 2, 6, 6][i]), info = Math.min(5, co - tills), deep = d >= 8, hall = u.first || !u.ground ? (i ? 4 : 3) : 0;
    var pay = tills * TILL + (info ? info * 1.6 + 1.3 : 0), len = (deep ? d - FRONT : d) - 1.2, stand = Math.max(2, 2 * Math.round(len / 3)), aisles = Math.max(i ? 3 : 2, Math.ceil(fl * 0.55 / stand)), shelves = aisles * AISLE + 0.8;
    return { co: co, tills: tills, info: info, deep: deep, hall: hall, pay: pay, shelves: shelves, desks: deskWidth(u, d), w: deep ? Math.max(hall + pay + 3, shelves) : hall + pay + shelves };
  }
  NEEDS.store = function (u, d) { var q = storeParts(u, d); return q.w + q.desks; };
  function shelves(Z, xa, xb, za, zb, spots) {
    var F = Z.F, w = xb - xa, d = zb - za, n = Math.floor((w - 1) / AISLE) + 1, p = n > 1 ? (w - 1) / (n - 1) : 0, blocks = d > 9.6 ? 2 : 1, L = (d - (blocks - 1) * 1.8) / blocks, m = Math.max(1, Math.floor(L / 3)), len = L < 2.9 ? 2 : m === 1 && L >= 5 ? 5 : 3, i, b, k; if (w < 1) return;
    for (b = 0; b < blocks; b++) {
      var zc = za + L / 2 + b * (L + 1.8);
      for (i = 0; i < n; i++) {
        var x = n > 1 ? xa + 0.5 + i * p : mid(xa, xb); F.line('shelfGondola', { len: len }, m, x, zc, HP, len + 0.02);
        for (k = 0; k < Math.max(1, m); k++) { var z = zc + (k - (m - 1) / 2) * len; if (i < n - 1) spots.push([(i * 7 + k * 3 + b * 5) % 11, { x: x + 0.95, z: z + 0.5, ry: -HP, pose: 'stand' }]); if (i) spots.push([(i * 5 + k * 4 + b * 3 + 6) % 11, { x: x - 0.95, z: z - 0.6, ry: HP, pose: 'stand' }]); }
      }
    }
  }
  function beside(S, way, w) {                                       // cuts w from the longest stretch, at the end next to the entrance
    var b = 0; S.list.forEach(function (s, i) { if (s[1] - s[0] > S.list[b][1] - S.list[b][0]) b = i; }); var s = S.list[b]; if (!s || !w) return null; w = Math.min(w, s[1] - s[0]);
    var east = s[0] >= way[1] - 0.1, at = east ? [s[0], s[0] + w] : [s[1] - w, s[1]]; if (east) s[0] += w; else s[1] -= w; if (s[1] - s[0] < 0.6) S.list.splice(b, 1); return { at: at, east: east };
  }
  function display(Z, xa, xb, za, zb, turn, spots) {                 // special offers, sofas and beds in groups 3 m wide
    var F = Z.F, w = xb - xa, n = Math.floor(w / 2.9), i, o = { keepOk: true }, d = zb - za, zc = mid(za, zb), two = d > 3.6;
    for (i = 0; i < n; i++) {
      var x = xa + (i + 0.5) * w / n, k = (i + turn) % 4;
      if (k === 0) { F.put('displayTable', {}, x, two ? zc - 0.95 : zc, 0, o); if (two) F.put('displayTable', {}, x, zc + 0.95, 0, o); }
      else if (k === 1) { F.put('displaySofa', {}, x, two ? zc - 1.1 : zc, 0, o); if (two) F.put('displaySofa', {}, x, zc + 1.1, PI, o); }
      else if (k === 2) { F.line('promoStand', {}, 2, x, two ? zc - 0.8 : zc, 0, 1.15); if (two) F.line('promoStand', {}, 2, x, zc + 0.8, 0, 1.15); }
      else { F.put('displayBed', {}, x, two ? zc : zc, 0, o); F.put('plantTall', {}, x + 1.2, za + 0.5, 0, o); }
      spots.push([20 + i, { x: xa + (i + 1) * w / n, z: zc, ry: HP, pose: 'stand' }]);
    }
  }
  KINDS.store = function (Z) {
    var u = unit(Z), d = Z.d(), q = storeParts(u, d), S = space(Z), F = Z.F, up = !Z.ground, way = q.hall ? S.hall(q.hall) : Z.x0 > LIFT ? [Z.x0, Z.x0] : [Z.x1, Z.x1], off = S.take(q.desks), who = Z.by.counter.concat(Z.by.bench, Z.by.machine, Z.by.bay), spots = [], o = { keepOk: true }, dir = up ? -1 : 1, i, x;
    Z.by.bench = []; Z.by.machine = []; Z.by.bay = []; Z.by.counter = who;
    var whole = S.list.map(function (s) { return s.slice(); }), zf0 = up ? Z.z0 : Z.z1 - FRONT, zf1 = up ? Z.z0 + FRONT : Z.z1, pay = beside(S, way, q.tills * TILL), east = pay && pay.east;
    // the tills start at the entrance; the service desk stands on the side that has more room
    if (pay) {
      var zt = q.deep ? (up ? Z.z0 + 2.9 : Z.z1 - 2.9) : mid(Z.z0, Z.z1), info = q.info ? beside(S, way, q.info * 1.6 + 1.3) : null, k = Math.max(1, Math.floor((pay.at[1] - pay.at[0] + 0.01) / TILL));
      for (i = 0; i < k; i++) { x = pay.at[0] + (i + 0.5) * (pay.at[1] - pay.at[0]) / k; var t = F.put('checkout', {}, x, zt, HP, o); if (t) { if (who.length && Z.seat(who[0], t)) who.shift(); Z.pool('counter', t); } }
      if (info) { var xi = mid(info.at[0], info.at[1]), zi = q.deep ? zt : Z.z1 - 1.75, n0 = Math.max(1, Math.min(q.info, Math.floor((info.at[1] - info.at[0] - 0.4) / 1.6))); if (who.length) counter(Z, n0, xi, zi, 0); F.put('cupboard', { w: 1.6 }, xi, zi - 1.75, 0, o); F.text('SERVICE', xi - n0 * 0.8, zi + 1.1, 0.24, { alpha: 0.7, maxW: 3 }); }
    }
    if (q.deep) {
      var zs0 = up ? Z.z0 + FRONT + 0.4 : Z.z0 + 0.3, zs1 = up ? Z.z1 - 0.8 : Z.z1 - FRONT - 0.4, ra = Math.min(way[0], whole.length ? whole[0][0] : way[0]), rb = Math.max(way[1], whole.length ? whole[whole.length - 1][1] : way[1]);
      shelves(Z, ra + (ra - F.ox < 1 ? 1.9 : 0.4), rb - (-F.ox - rb < 1 ? 1.9 : 0.4), zs0, zs1, spots);
      S.list.forEach(function (s, si) { display(Z, s[0] + (s[0] - F.ox < 1 ? 1.7 : 0.2), s[1] - (-F.ox - s[1] < 1 ? 1.7 : 0.2), zf0 + (up ? 0.6 : 0.4), zf1 - (up ? 0.4 : 0.6), si + Z.turn, spots); });
      // the outer walls: shelves along the back part, fitting rooms at the front
      [[ra - F.ox < 1, F.ox + 0.55, HP], [-F.ox - rb < 1, -F.ox - 0.55, -HP]].forEach(function (e, ei) {
        if (!e[0]) return; var n = Math.floor((zs1 - zs0) / 2.02); if (n) F.line('shelfWall', {}, n, e[1], mid(zs0, zs1), e[2], 2.02);
        if (ei === (east ? 0 : 1) || !pay) F.line('fittingRoom', {}, 3, e[1] + (ei ? -0.35 : 0.35), mid(zf0, zf1), e[2], 1.24);
      });
    } else S.list.forEach(function (s, si) {
      var w = s[1] - s[0]; if (w < 2.2) return; var we = s[0] - F.ox < 1, ee = -F.ox - s[1] < 1, a = s[0] + (we ? 1.9 : 0.2), b = s[1] - (ee ? 1.9 : 0.2);
      if (w > 10) { var c = b - 2.9; if (s[0] > way[0]) { display(Z, a, a + 2.9, Z.z0 + 0.3, Z.z1 - 0.3, si, spots); a += 3.4; } else { display(Z, c, b, Z.z0 + 0.3, Z.z1 - 0.3, si, spots); b -= 3.4; } }
      shelves(Z, a, b, Z.z0 + 0.3, Z.z1 - 0.3, spots); var n = Math.floor((d - 0.3) / 2.02);
      if (we && n) F.line('shelfWall', {}, n, F.ox + 0.55, mid(Z.z0, Z.z1), HP, 2.02); if (ee && n) F.line('shelfWall', {}, n, -F.ox - 0.55, mid(Z.z0, Z.z1), -HP, 2.02);
    });
    if (Z.ground && way[1] > way[0]) { var xd = half(mid(way[0], way[1]) - F.ox) + F.ox; F.south(Z.z, [[xd - 1.5, xd + 1.5, 'door']]); F.mark(F.keep, xd - 1.2, Z.z0, xd + 1.2, Z.z1, 1); }
    if (way[1] - way[0] > 3.6 && d > 4) { F.put('promoStand', {}, way[0] + 0.5, up ? Z.z0 + 2.4 : Z.z1 - 2.6, 0, o); F.line('cartShopping', {}, 2, way[1] - 0.45, up ? Z.z0 + 2.4 : Z.z1 - 2.6, 0, 0.6); }
    // people at the shelves, the others walk
    var n = Math.floor(Z.by.floor.length * 0.6); spots.sort(function (a, b) { return a[0] - b[0]; });
    for (i = 0; i < spots.length && n > 0; i++) { var a = spots[i][1]; if (!F.isFree(a.x - 0.25, a.z - 0.25, a.x + 0.25, a.z + 0.25, false)) continue; F.sit(Z.by.floor.shift(), a, 'shelfGondola'); n--; }
    who.splice(0).forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); }); deskPart(Z, off, WORKS);
  };
})(typeof window !== 'undefined' ? window : globalThis);
