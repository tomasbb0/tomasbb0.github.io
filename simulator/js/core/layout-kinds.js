/* Cutaway: how each kind of department is furnished. One recipe per kind, so that a warehouse looks
   like a warehouse and a ward like a ward. A recipe gets a Zone (see layout.js): a rectangle of open floor,
   the people who work there grouped by station, the visitors, and helpers to place props. Works in node. */
(function (root) {
  'use strict';
  var OS = root.OS, PI = Math.PI, KINDS = OS.Layout.kinds;

  function R(x0, z0, x1, z1) { return { x0: x0, z0: z0, x1: x1, z1: z1 }; }
  function inner(Z, m) { return R(Z.x0 + m, Z.z0 + 0.3, Z.x1 - m, Z.z1 - m); }
  function mid(a, b) { return (a + b) / 2; }
  function half(v) { return Math.round(v * 2) / 2; }

  /* try random spots inside a rect until the prop fits */
  function drop(Z, name, opts, rect, pad, rots) {
    for (var t = 0; t < 40; t++) {
      if (rect.x1 - rect.x0 < 2 || rect.z1 - rect.z0 < 2) return null;
      var x = half(Z.rng.range(rect.x0 + 1, rect.x1 - 1)), z = half(Z.rng.range(rect.z0 + 1, rect.z1 - 1));
      var pl = Z.put(name, opts || {}, x, z, Z.rng.pick(rots || [0, PI / 2, PI, -PI / 2]), { pad: pad == null ? 0.5 : pad });
      if (pl) return pl;
    }
    return null;
  }
  /* seat people one by one with fn(person) -> true when seated; returns those left */
  function each(list, fn) { return list.filter(function (p) { return !fn(p); }); }

  /* service counters for everyone with a counter station. Staff stand on the north side, customers south. */
  function counters(Z, x, z, place) {
    var out = [];
    while (Z.by.counter.length) {
      var n = Math.min(6, Z.by.counter.length, Math.max(1, Math.floor((Z.x1 - x - 0.5) / 1.6)));
      var pl = Z.put('serviceCounter', { positions: n }, x + n * 0.8, z, 0, { keepOk: true });
      if (!pl) break;
      for (var i = 0; i < n; i++) Z.seat(Z.by.counter.shift(), pl);
      Z.pool(place || 'counter', pl); out.push(pl);
      x += n * 1.6 + 1.5;
      if (x > Z.x1 - 2.5) break;
    }
    return out;
  }
  /* desks for the few people doing office work on a physical floor */
  function officeCorner(Z, people, rect) {
    if (!people.length) return;
    var left = Z.pods(rect, people, 'desk', function () { return { monitors: 2 }; });
    left.forEach(function (p) { Z.anywhere(p, 'desk', { monitors: 2 }); });
  }
  /* waiting benches for seated visitors */
  function benches(Z, x, z, n, rot) {
    for (var i = 0; i < n; i++) { var b = Z.put('waitingBench', {}, x + i * 2.3, z, rot || 0, { keepOk: true }); if (b) Z.F.pool(Z.dept.id, 'waiting', b.anchors.filter(function (a) { return a.t === 'seat'; })); }
  }
  /* rows of long props running north to south, repeated across the rect */
  function rowsNS(Z, rect, name, opts, len, depth, aisle, pair) {
    var placed = [];
    for (var x = rect.x0 + depth / 2; x + depth / 2 <= rect.x1 + 0.01; x += depth + aisle) {
      var k = 0;
      for (var z = rect.z0 + len / 2; z + len / 2 <= rect.z1 + 0.01; z += len + (++k % 2 === 0 ? 1.8 : 0.2)) {
        var pl = Z.put(name, opts, x, z, PI / 2, { keepOk: true });
        if (pl) placed.push(pl);
        if (pair) { var p2 = Z.put(name, opts, x + depth + 0.1, z, -PI / 2, { keepOk: true }); if (p2) placed.push(p2); }
      }
      if (pair) x += depth + 0.1;
    }
    return placed;
  }

  /* ---------------------------------------------------------------- desk-based kinds */
  function deskKind(desk, optsFn, decor, extra) {
    return function (Z) {
      var r = inner(Z, 0.75);
      if (extra) extra(Z, r);
      if (Z.by.counter.length) {
        var x = r.x0 + 1.6;
        Z.by.counter = each(Z.by.counter, function (p) {
          if (x > r.x1 - 1.6) return false;
          var pl = Z.put('receptionDesk', {}, x, r.z0 + 0.9, 0, { keepOk: true });
          if (pl && Z.seat(p, pl)) { Z.pool('counter', pl); x += 3.6; return true; }
          return false;
        });
        r.z0 += 2.8;
      }
      var hands = Z.by.bench.concat(Z.by.machine, Z.by.bay);
      if (hands.length) { var rows = Math.ceil(hands.length * 2.8 / (r.x1 - r.x0)); Z.cells(R(r.x0, r.z1 - rows * 2.8, r.x1, r.z1), hands, 'workbench', null, 2.8, 2.8, 0); r.z1 -= rows * 2.8 + 0.5; }
      var desks = Z.by.desk.concat(Z.by.office);
      var left = Z.pods(r, desks, desk, optsFn);
      left.forEach(function (p) { Z.anywhere(p, desk, optsFn ? optsFn(p) : {}); });
      if (Z.vis.lobby.length || Z.vis.waiting.length) { var s = drop(Z, 'sofa', {}, R(Z.x0, Z.z0, Z.x1, Z.z1), 0.4); if (s) Z.F.pool(Z.dept.id, 'lobby', s.anchors.filter(function (a) { return a.t === 'seat'; })); }
      Z.alongEdges(decor.edge, Math.round(Z.w() / 3.5));
      Z.scatter(decor.free, Math.round(Z.w() * Z.d() / 60));
    };
  }
  KINDS.office = deskKind('desk', function (p) { return { monitors: p.levelIdx <= 3 ? 2 : 1, papers: p.id % 3 === 0 }; },
    { edge: ['plant', 'filingCabinet', 'locker', 'bookshelf', 'printer', 'waterCooler'], free: ['plant', 'whiteboard', 'sofa', 'plantTall', 'phoneBooth', 'plant'] });
  KINDS.exec = deskKind('desk', function () { return { monitors: 2, papers: true }; },
    { edge: ['credenza', 'plantTall', 'bookshelf', 'plant'], free: ['sofa', 'armchair', 'coffeeTable', 'plantTall', 'lamp', 'armchair'] });
  KINDS.engineering = deskKind('desk', function (p) { return { monitors: p.id % 4 === 0 ? 3 : 2, laptop: p.id % 3 === 0 }; },
    { edge: ['kanbanBoard', 'locker', 'plant', 'whiteboard', 'bookshelf'], free: ['whiteboard', 'beanbag', 'plant', 'pingPong', 'beanbag', 'sofa', 'kanbanBoard'] });
  KINDS.legal = deskKind('desk', function () { return { monitors: 1, papers: true }; },
    { edge: ['bookshelf', 'bookshelf', 'filingCabinet', 'fileBoxes', 'bookshelf'], free: ['fileBoxes', 'plant', 'armchair', 'fileBoxes', 'whiteboard'] },
    function (Z, r) {
      // a few library aisles at the south end
      if (r.z1 - r.z0 < 12) return;
      var n = Math.min(4, Math.floor((r.x1 - r.x0) / 6));
      for (var i = 0; i < n; i++) for (var k = 0; k < 3; k++) {
        Z.put('bookshelf', {}, r.x0 + 1 + i * 6 + k * 1.05, r.z1 - 0.6, PI, { keepOk: true });
        Z.put('bookshelf', {}, r.x0 + 1 + i * 6 + k * 1.05, r.z1 - 2.6, 0, { keepOk: true });
      }
      r.z1 -= 4.2;
    });
  KINDS.trading = deskKind('deskTrading', function () { return {}; },
    { edge: ['plant', 'locker', 'waterCooler'], free: ['plant', 'whiteboard', 'plantTall'] },
    function (Z, r) {
      var n = Math.max(1, Math.min(3, Math.floor((r.x1 - r.x0) / 5)));
      for (var i = 0; i < n; i++) Z.put('tickerBoard', {}, r.x0 + (r.x1 - r.x0) * (i + 0.5) / n, r.z0 + 0.25, 0, { keepOk: true });
      r.z0 += 1.2;
    });

  KINDS.studio = function (Z) {
    var r = inner(Z, 0.75);
    if (Z.by.counter.length) { var rd = Z.put('receptionDesk', {}, r.x0 + 1.6, r.z0 + 0.9, 0, { keepOk: true }); if (rd && Z.seat(Z.by.counter[0], rd)) { Z.by.counter.shift(); Z.pool('counter', rd); } r.z0 += 2.8; }
    var makers = Z.by.desk.concat(Z.by.office, Z.by.bench, Z.by.machine, Z.by.bay);
    var x = r.x0, z = r.z0, cw = 4.6, cd = 4.2, table = null, n = 0;
    makers = each(makers, function (p) {
      if (!table || n >= 6) {
        if (x + cw > r.x1 + 0.01) { x = r.x0; z += cd; }
        if (z + cd > r.z1 + 0.01) return false;
        table = Z.put('tableStudio', {}, x + cw / 2, z + cd / 2, 0, { keepOk: true }); n = 0; x += cw;
        if (!table) return false;
      }
      if (Z.seat(p, table)) { n++; return true; }
      table = null; return false;
    });
    makers.forEach(function (p) { Z.anywhere(p, 'desk', { monitors: 2 }); });
    Z.alongEdges(['pinBoard', 'bookshelf', 'plant', 'printer', 'pinBoard'], Math.round(Z.w() / 3.5));
    Z.scatter(['sofa', 'plant', 'whiteboard', 'plantTall', 'armchair', 'coffeeTable'], Math.round(Z.w() * Z.d() / 55));
  };

  /* ---------------------------------------------------------------- call center and control room */
  KINDS.callcenter = function (Z) {
    var r = inner(Z, 0.75), control = Z.kind === 'control';
    var sw = Math.max(3, Math.min(8, Math.floor(Z.w() - 6)));
    Z.put('screenWall', { w: sw, map: control }, mid(r.x0, r.x1), r.z0 + 0.3, 0, { keepOk: true });
    var people = Z.by.desk.concat(Z.by.office, Z.by.counter, Z.by.bench, Z.by.machine, Z.by.bay);
    Z.by.counter = [];
    var left = Z.rowsNorth(R(r.x0, r.z0 + (control ? 3.6 : 2.8), r.x1, r.z1), people, control ? 'desk' : 'deskCall', function () { return control ? { monitors: 3 } : {}; }, control ? 2.8 : 2.35);
    left.forEach(function (p) { Z.anywhere(p, 'desk', { monitors: 2 }); });
    Z.alongEdges(['locker', 'waterCooler', 'plant', 'whiteboard'], Math.round(Z.w() / 4));
    Z.scatter(['plant', 'sofa'], 2);
  };
  KINDS.control = KINDS.callcenter;

  /* ---------------------------------------------------------------- customer hall */
  KINDS.branch = function (Z) {
    var r = inner(Z, 0.75), F = Z.F;
    var hallW = Math.max(6, (r.x1 - r.x0) * (Z.by.desk.length + Z.by.office.length ? 0.6 : 1));
    var cz = r.z0 + 2.6;
    var cs = counters(Z, r.x0 + 0.6, cz, 'counter');
    if (cs.length) {
      var c0 = cs[0];
      Z.put('queuePosts', { len: Math.min(5, c0.w || 4) }, c0.x, cz + 2.6, 0, {});
      Z.put(F.L.world.org.id === 'carrental' ? 'keyWall' : 'depositBoxes', {}, c0.x, r.z0 + 0.35, 0, { keepOk: true });
      Z.put('ticketDisplay', {}, r.x0 + hallW - 0.8, r.z0 + 0.3, 0, {});
    }
    benches(Z, r.x0 + 1.4, Math.min(r.z1 - 2.6, cz + 5.2), Math.max(2, Math.ceil((Z.vis.waiting.length + 1) / 3)));
    benches(Z, r.x0 + 1.4, Math.min(r.z1 - 1.2, cz + 6.8), Math.max(1, Math.floor(Z.vis.waiting.length / 3)), PI);
    var k1 = Z.put('kiosk', {}, r.x0 + hallW - 1.2, r.z1 - 3.5, PI / 2, {}), k2 = Z.put('atm', {}, r.x0 + hallW - 1.2, r.z1 - 1.8, PI / 2, {});
    Z.pool('counter', k1); Z.pool('counter', k2);
    // advisers at desks with guest chairs, beside the hall
    var advisers = Z.by.desk.concat(Z.by.office);
    if (advisers.length) {
      var ax = r.x0 + hallW + 1.5;
      F.wall(half(ax - 1) + 0.25, r.z0 + 1, half(ax - 1) + 0.25, r.z1 - 2, { kind: 'glass', gaps: [[half(mid(r.z0, r.z1)) - 1, half(mid(r.z0, r.z1)) + 1]] });
      var left = Z.cells(R(ax, r.z0 + 0.5, r.x1, r.z1), advisers, 'deskExec', null, 3.4, 3.6, PI, 'guest');
      left.forEach(function (p) { Z.anywhere(p, 'desk', {}); });
    }
    if (Z.vis.vehicle.length) Z.loadingBay('car', { paint: 'brand' }, Z.vis.vehicle.length);
    Z.alongEdges(['plant', 'promoStand', 'plantTall'], 3);
    Z.scatter(['plant', 'promoStand'], 2);
  };

  /* ---------------------------------------------------------------- care */
  function enclose(Z) {
    // a glass front toward the corridor, so beds and bays have a wall behind them
    var F = Z.F, xc = half(mid(Z.z.x0, Z.z.x1)), zw = F.zA + 0.25;
    var gaps = [[xc - 1.5, xc + 1.5]];
    if (Z.w() > 24) gaps = [[half(Z.z.x0 + Z.w() * 0.25) - 1.5, half(Z.z.x0 + Z.w() * 0.25) + 1.5], [half(Z.z.x0 + Z.w() * 0.75) - 1.5, half(Z.z.x0 + Z.w() * 0.75) + 1.5]];
    F.wall(Z.z.first ? F.ox + 0.25 : Z.z.x0, zw, Z.z.last ? -F.ox - 0.25 : Z.z.x1, zw, { kind: 'glass', gaps: gaps });
    gaps.forEach(function (g) { F.mark(F.keep, g[0], zw - 1.2, g[1], zw + 2.2, 1); });
    Z.z0 = zw + 0.4;
  }
  function bedRows(Z, r, name, staff, count, pitch, poolPlace, perBed) {
    var perRow = Math.max(1, Math.floor((r.x1 - r.x0) / pitch));
    var rows = [[r.z0 + 1.3, 0], [r.z1 - 1.3, PI], [r.z0 + 6.4, 0], [r.z1 - 6.4, PI]];
    var placed = 0;
    for (var b = 0; b < count; b++) {
      var row = Math.floor(b / perRow), col = b % perRow;
      if (row >= rows.length) break;
      if (row >= 2 && rows[3][0] - rows[2][0] < 3 && row === 3) break;
      var x = r.x0 + pitch / 2 + col * pitch + (r.x1 - r.x0 - perRow * pitch) / 2;
      var nm = typeof name === 'function' ? name(b) : name;
      var pl = Z.put(nm, {}, x, rows[row][0], rows[row][1], { keepOk: true });
      if (!pl) continue;
      placed++;
      for (var k = 0; k < (perBed || 1) && staff.length; k++) if (!Z.seat(staff[0], pl)) break; else staff.shift();
      Z.pool(poolPlace || 'bed', pl);
      if (col < perRow - 1 && pitch <= 3.6) Z.put('curtain', {}, x + pitch / 2, rows[row][0], PI / 2, { keepOk: true });
    }
    return placed;
  }
  KINDS.ward = function (Z) {
    enclose(Z);
    var r = inner(Z, 0.6), nurses = Z.by.bay;
    var beds = Math.max(nurses.length, Z.vis.bed.length, 3);
    bedRows(Z, r, 'bedPatient', nurses, beds, 3.2, 'bed');
    // nurse stations in the middle
    var xc = mid(r.x0, r.x1), zc = mid(r.z0, r.z1), k = 0;
    while (Z.by.counter.length && k < 3) {
      var ns = Z.put('nurseStation', {}, xc + (k === 0 ? 0 : (k % 2 ? -1 : 1) * 6.5), zc, 0, { keepOk: true });
      if (!ns) break;
      Z.seat(Z.by.counter.shift(), ns); if (Z.by.counter.length) Z.seat(Z.by.counter.shift(), ns);
      Z.pool('counter', ns); k++;
    }
    if (!k) Z.put('nurseStation', {}, xc, zc, 0, { keepOk: true });
    if (Z.vis.waiting.length) benches(Z, r.x0 + 1.5, zc + 3, Math.ceil(Z.vis.waiting.length / 3));
    officeCorner(Z, Z.by.desk.concat(Z.by.office), R(r.x0 + 0.5, zc - 2, Math.min(r.x1, r.x0 + 9), zc + 2));
    var hands = Z.by.bench.concat(Z.by.machine);
    hands.forEach(function (p) { Z.anywhere(p, 'labBench', {}); });
    Z.scatter(['medCart', 'wheelchair', 'monitorVitals', 'medCart', 'sink', 'plant'], Math.round(Z.w() / 4), null, 0.5);
  };
  KINDS.clinic = function (Z) {
    if (Z.vis.vehicle.length) Z.loadingBay('ambulance', {}, Z.vis.vehicle.length);
    enclose(Z);
    var r = inner(Z, 0.6), surgical = /surg|theat|operat/i.test(Z.dept.name), imaging = /imag|radiol|scan/i.test(Z.dept.name);
    var staff = Z.by.bay;
    var n = Math.max(surgical ? Math.ceil(staff.length / 3) : staff.length, Z.vis.bed.length, 2);
    var top = R(r.x0, r.z0, r.x1, r.z0 + (r.z1 - r.z0) * 0.62);
    bedRows(Z, top, surgical ? 'operatingTable' : function (b) { return b % 3 === 1 ? 'gurney' : 'examTable'; }, staff, n, surgical ? 5.4 : 3.4, 'bed', surgical ? 3 : 1);
    if (imaging) { var sc = drop(Z, 'scanner', {}, R(r.x0, mid(r.z0, r.z1) - 3, r.x1, r.z1), 0.6, [0]); if (sc) { if (Z.by.machine.length) Z.seat(Z.by.machine.shift(), sc); Z.pool('bed', sc); } }
    // registration and waiting on the south side
    var cz = r.z1 - 4.4;
    var cs = counters(Z, r.x0 + 0.8, cz, 'counter');
    benches(Z, r.x0 + 1.4, r.z1 - 1.4, Math.max(cs.length ? 2 : 0, Math.ceil(Z.vis.waiting.length / 3)), PI);
    officeCorner(Z, Z.by.desk.concat(Z.by.office), R(Math.max(r.x0, r.x1 - 9), cz - 1.2, r.x1, r.z1));
    Z.by.bench.concat(Z.by.machine).forEach(function (p) { Z.anywhere(p, 'labBench', {}); });
    Z.scatter(['medCart', 'monitorVitals', 'wheelchair', 'sink', 'plant', 'medCart'], Math.round(Z.w() / 4), null, 0.5);
  };
  KINDS.lab = function (Z) {
    var r = inner(Z, 0.7), pharm = /pharm/i.test(Z.dept.name);
    // instruments along the corridor side
    var eq = pharm ? ['pharmacyShelf', 'labFridge', 'pharmacyShelf', 'analyzer', 'pharmacyShelf'] : ['analyzer', 'fumeHood', 'labFridge', 'analyzer', 'fumeHood', 'labFridge'];
    var x = r.x0 + 1.2, i = 0, ops = Z.by.machine;
    while (x < r.x1 - 1.2 && i < 9) {
      var pl = Z.put(eq[i % eq.length], {}, x, r.z0 + 0.6, 0, { keepOk: true });
      if (pl && ops.length && pl.anchors.some(function (a) { return a.t === 'staff'; })) Z.seat(ops.shift(), pl);
      x += 2.4; i++;
    }
    var hasCounter = Z.by.counter.length > 0, cz = r.z1 - 2.8;
    var cs = counters(Z, r.x0 + 0.8, cz, 'counter');
    if (cs.length && pharm) for (var k = 0; k < Math.min(4, Math.floor((r.x1 - r.x0) / 1.5)); k++) Z.put('pharmacyShelf', {}, r.x0 + 1.4 + k * 1.5, cz - 2.4, 0, { keepOk: true });
    if (Z.vis.waiting.length) benches(Z, r.x0 + 1.4, r.z1 - 0.6, Math.ceil(Z.vis.waiting.length / 3), PI);
    var benchRect = R(r.x0, r.z0 + 2.9, r.x1, r.z1 - (hasCounter ? 6 : 0));
    var left = Z.cells(benchRect, Z.by.bench.concat(ops), 'labBench', null, 2.7, 3.1, function (row) { return row % 2 ? PI : 0; });
    Z.by.machine = [];
    left.concat(Z.by.bay).forEach(function (p) { Z.anywhere(p, 'labBench', {}); });
    officeCorner(Z, Z.by.desk.concat(Z.by.office), R(Math.max(r.x0, r.x1 - 9), Math.max(r.z0 + 3, r.z1 - 5), r.x1, r.z1));
    Z.alongEdges(['labFridge', 'gasCylinders', 'sink', 'locker'], Math.round(Z.w() / 5));
    Z.scatter(['medCart', 'plant', 'gasCylinders'], 3, null, 0.5);
  };

  /* ---------------------------------------------------------------- making things */
  KINDS.factory = function (Z) {
    var F = Z.F;
    if (Z.vis.vehicle.length) Z.loadingBay('truck', { kind: 'box', paint: 'brand' }, Z.vis.vehicle.length);
    var r = inner(Z, 0.7), w = r.x1 - r.x0;
    F.paint(r.x0, r.z0 - 0.2, r.x1, r.z0 - 0.08, 'safety', 0.02);
    var desks = Z.by.desk.concat(Z.by.office);
    var cornerW = desks.length ? Math.min(w, Math.ceil(desks.length / 2) * 1.6 + 1.2) : 0;
    if (desks.length) officeCorner(Z, desks, R(r.x0, r.z0, r.x0 + cornerW, r.z0 + 4.6));
    // a conveyor line across the middle
    var cz = half(r.z0 + (r.z1 - r.z0) * 0.52), len = Math.max(4, Math.min(12, Math.floor(w - 7)));
    var conv = w > 9 ? Z.put('conveyor', { len: len }, mid(r.x0, r.x1), cz, 0, { keepOk: true }) : null;
    if (conv) {
      F.movers.push({ type: 'boxes', x0: conv.x - len / 2 + 0.4, x1: conv.x + len / 2 - 0.4, z: cz, y: 0.99, n: Math.max(2, Math.round(len / 2.4)), speed: 0.55 });
      Z.put('robotArm', {}, conv.x - len / 2 - 1.3, cz, 0, { keepOk: true });
      Z.put('palletStack', { levels: 2 }, conv.x + len / 2 + 1.2, cz, 0, { keepOk: true });
      Z.put('palletStack', { levels: 1 }, conv.x + len / 2 + 1.2, cz + 1.4, 0, {});
    }
    var machines = ['machineCNC', 'machinePress', 'machineCNC', 'machineMold', 'machineCNC', 'testRig'];
    var ops = Z.by.machine;
    var north = R(r.x0 + (cornerW ? cornerW + 1 : 0), r.z0 + 0.2, r.x1, cz - 1.0), south = R(r.x0, cz + 1.2, r.x1, r.z1);
    var nNorth = Math.max(0, Math.floor((north.x1 - north.x0) / 4.6)) * (north.z1 - north.z0 >= 8.8 ? 2 : north.z1 - north.z0 >= 4.4 ? 1 : 0);
    var first = ops.slice(0, nNorth), rest = ops.slice(nNorth);
    var left = Z.cells(north, first, function (p, i) { return machines[i % machines.length]; }, null, 4.6, 4.4, 0);
    left = Z.cells(south, left.concat(rest), function (p, i) { return i % 3 === 2 ? 'testRig' : 'assemblyStation'; }, null, 3.4, 3.2, 0);
    left = Z.cells(south, left.concat(Z.by.bench, Z.by.bay), 'workbench', null, 2.8, 2.8, 0).filter(function (p) { return !F.stations[p.id]; });
    left.forEach(function (p) { Z.anywhere(p, 'workbench', {}); });
    Z.by.machine = [];
    if (Z.by.counter.length) counters(Z, r.x0 + 0.6, r.z1 - 1.8);
    Z.alongEdges(['controlCabinet', 'toolChest', 'drum', 'palletStack', 'locker'], Math.round(Z.w() / 4));
    Z.scatter(F.L.world.org.id === 'manufacturer' ? ['pumpUnit', 'palletStack', 'drum', 'pumpUnit', 'toolChest'] : ['palletStack', 'drum', 'toolChest', 'boxStack'], Math.round(Z.w() * Z.d() / 70), null, 0.6);
  };

  /* ---------------------------------------------------------------- storing and moving things */
  function floorCrew(Z, rect, props) {
    // people who work the floor: some on a vehicle or with a cart, the rest walk around
    Z.by.floor = each(Z.by.floor, function (p) {
      var k = p.id % 3;
      if (k === 2) return false;
      var pl = drop(Z, props[k], {}, rect, 0.7);
      return !!(pl && Z.seat(p, pl));
    });
  }
  KINDS.warehouse = function (Z) {
    var F = Z.F;
    if (Z.vis.vehicle.length || Z.ground) Z.loadingBay('truck', { kind: 'box', paint: 'brand' }, Math.max(1, Z.vis.vehicle.length));
    var r = inner(Z, 0.6), w = r.x1 - r.x0, narrow = w < 13;
    var west = narrow ? R(r.x0, r.z0, r.x1, r.z0 + 4.6) : R(r.x0, r.z0, r.x0 + Math.min(9, Math.max(5, w * 0.26)), r.z1);
    var east = narrow ? R(r.x0, r.z0 + 5.4, r.x1, r.z1) : R(west.x1 + 1.6, r.z0 + 0.4, r.x1, r.z1);
    var z = west.z0;
    if (Z.by.counter.length) { counters(Z, west.x0 + 0.4, z + 0.9); z += 3.2; }
    var desks = Z.by.desk.concat(Z.by.office);
    if (desks.length) { officeCorner(Z, desks, R(west.x0, z, west.x1, z + 4.2)); z += 4.8; }
    var packers = Z.by.bench.concat(Z.by.machine, Z.by.bay);
    var left = narrow ? packers : Z.cells(R(west.x0, z, west.x1, west.z1), packers, 'packTable', null, 2.9, 3.0, 0);
    // pallet racks in double rows with truck aisles
    var bays = east.z1 - east.z0 > 13 ? 2 : 1;
    rowsNS(Z, east, 'rackPallet', { bays: bays, levels: 3 }, bays * 2.8, 1.1, 3.4, true);
    left.forEach(function (p) { Z.anywhere(p, 'packTable', {}); });
    floorCrew(Z, R(Z.x0, Z.z0, Z.x1, Z.z1), ['forklift', 'cartPick']);
    for (var x = east.x0 + 2.4; x < east.x1; x += 5.7) F.paint(x - 0.05, east.z0, x + 0.05, east.z1, 'safety', 0.02);
    Z.alongEdges(['rackShelf', 'rollCage', 'boxStack', 'locker'], Math.round(Z.w() / 5));
    Z.scatter(['palletStack', 'boxStack', 'rollCage', 'palletJack', 'stretchWrapper'], Math.round(Z.w() * Z.d() / 80), null, 0.7);
  };
  KINDS.dock = function (Z) {
    var F = Z.F, d = Z.d(), small = d < 15;
    var veh = small ? 'van' : 'truck', vlen = small ? 5.2 : 8.0;
    var Y = vlen + 1.6;
    var zy = half(F.zS + 0.25 - Y) + 0.25;                 // dock wall, on a cell center line
    var xa = Z.z.first ? F.ox + 0.25 : Z.z.x0, xb = Z.z.last ? -F.ox - 0.25 : Z.z.x1;
    var nd = Math.max(1, Math.floor((Z.w() - 1.5) / 4.6)), doors = [], gaps = [], i;
    for (i = 0; i < nd; i++) { var dx = half(Z.x0 + (Z.w() - (nd - 1) * 4.6) / 2 + i * 4.6); doors.push(dx); gaps.push([dx - 1.5, dx + 1.5]); }
    F.wall(xa, zy, xb, zy, { t: 0.3, gaps: gaps });
    F.paint(xa, zy + 0.2, xb, F.zS + 0.45, 'asphalt', 0.014);
    Z.z.southDone = true;
    var nt = Math.max(1, Math.min(nd, Math.max(Z.vis.vehicle.length, Math.ceil(nd * 0.6))));
    doors.forEach(function (dx, k) {
      Z.put('dockDoor', {}, dx, zy, PI, { check: false, noBlock: true });
      F.paint(dx - 1.9, zy - 5, dx - 1.8, zy - 0.4, 'safety', 0.02); F.paint(dx + 1.8, zy - 5, dx + 1.9, zy - 0.4, 'safety', 0.02);
      if (k % Math.max(1, Math.round(nd / nt)) === 0 && nt > 0) {
        var t = Z.put(veh, veh === 'truck' ? { kind: 'box', paint: k % 2 ? 'paint3' : 'brand' } : { paint: 'paint3' }, dx, zy + 0.7 + vlen / 2, 0, { keepOk: true });
        if (t) { Z.pool('vehicle', t); nt--; }
      }
      Z.put(k % 2 ? 'rollCage' : 'palletStack', k % 2 ? {} : { levels: 2 }, dx - 0.8, zy - 2.6, 0, {});
      Z.put('palletStack', { levels: 1 }, dx + 0.8, zy - 3.4, 0, {});
    });
    if (Z.by.counter.length) { var gh = Z.put('gatehouse', {}, xb - 2.2, F.zS - 1.8, PI, { keepOk: true }); if (gh && Z.seat(Z.by.counter[0], gh)) { Z.by.counter.shift(); Z.pool('counter', gh); } }
    var r = R(Z.x0 + 0.6, Z.z0 + 0.3, Z.x1 - 0.6, zy - 5.4);
    Z.z1 = zy - 0.6;
    var ops = Z.by.machine, zrow = r.z0 + 1.6;
    while (ops.length && r.x1 - r.x0 > 8) {
      var s = Z.put('sorter', {}, mid(r.x0, r.x1), zrow, 0, { keepOk: true });
      if (!s) break;
      for (i = 0; i < 3 && ops.length; i++) Z.seat(ops.shift(), s);
      zrow += 4.2; if (zrow > r.z1 - 1) break;
    }
    var desks = Z.by.desk.concat(Z.by.office);
    if (desks.length) officeCorner(Z, desks, R(r.x0, zrow > r.z0 + 2 ? zrow - 0.4 : r.z0, r.x0 + Math.min(r.x1 - r.x0, 9), Math.max(zrow + 4, r.z1)));
    var left = Z.cells(R(Math.max(r.x0, r.x1 - 9), zrow > r.z0 + 2 ? zrow - 0.4 : r.z0, r.x1, Math.max(r.z1, zrow + 3)), Z.by.bench.concat(ops, Z.by.bay), 'packTable', null, 2.9, 3.0, 0);
    Z.by.machine = [];
    left.forEach(function (p) { Z.anywhere(p, 'packTable', {}); });
    Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); });
    floorCrew(Z, R(Z.x0, Z.z0, Z.x1, Z.z1), ['forklift', 'palletJack']);
    Z.scatter(['palletStack', 'rollCage', 'boxStack', 'bollard'], Math.round(Z.w() * (Z.z1 - Z.z0) / 60), null, 0.7);
  };

  /* ---------------------------------------------------------------- vehicles */
  var PAINTS = ['paint1', 'paint2', 'paint3', 'paint4', 'brand', 'paint1', 'paint3'], VARIANTS = ['hatch', 'sedan', 'suv', 'hatch', 'van', 'sedan'];
  KINDS.lot = function (Z) {
    var F = Z.F, r = R(Z.x0 + 0.6, Z.z0 + 0.3, Z.x1 - 0.6, Z.z1 - 0.2), w = r.x1 - r.x0, d = r.z1 - r.z0;
    var service = w > 16 ? Math.min(8, w * 0.28) : 0;
    var park = R(r.x0, r.z0, r.x1 - service - (service ? 0.8 : 0), r.z1);
    var crew = Z.by.bay.concat(Z.by.machine, Z.by.bench);
    if (service) {
      var sx = r.x1 - service / 2;
      var wash = Z.put('washArch', {}, sx, r.z0 + 2.6, 0, { keepOk: true });
      if (wash && crew.length) Z.seat(crew.shift(), wash);
      Z.put('car', { variant: 'sedan', paint: 'paint3' }, sx, r.z0 + 2.6, 0, { check: false, noBlock: true });
      Z.put('vacuumStation', {}, sx - 2.4, r.z0 + 6.8, 0, {});
      var fp = Z.put('fuelPump', {}, sx + 0.6, Math.min(r.z1 - 2.5, r.z0 + 10.5), 0, {}); Z.pool('vehicle', fp);
      F.paint(r.x1 - service - 0.45, r.z0, r.x1 - service - 0.35, r.z1, 'white', 0.02);
    }
    // parking rows: nose to the lane
    var rows = [[park.z0 + 2.5, 0]];
    if (d >= 12.5) rows.push([park.z1 - 2.5, PI]);
    if (d >= 24) rows.push([mid(park.z0, park.z1) - 2.4, PI], [mid(park.z0, park.z1) + 2.4, 0]);
    var n = Math.floor((park.x1 - park.x0) / 2.75), cars = [];
    rows.forEach(function (row, ri) {
      for (var i = 0; i <= n; i++) F.paint(park.x0 + i * 2.75 - 0.04, row[0] - 2.4, park.x0 + i * 2.75 + 0.04, row[0] + 2.4, 'white', 0.02);
      for (i = 0; i < n; i++) {
        if (Z.rng.chance(0.24)) continue;
        var c = Z.put('car', { variant: VARIANTS[(i + ri * 2) % VARIANTS.length], paint: PAINTS[(i * 3 + ri) % PAINTS.length] }, park.x0 + (i + 0.5) * 2.75, row[0], row[1], { keepOk: true });
        if (c) cars.push(c);
      }
    });
    cars = Z.rng.shuffle(cars);
    cars.forEach(function (c, i) { if (crew.length && i % 2 === 0) Z.seat(crew.shift(), c); Z.pool('vehicle', c); });
    Z.by.bay = []; Z.by.machine = []; Z.by.bench = [];
    crew.forEach(function (p) { Z.by.floor.push(p); });
    // gate on the south side
    var gx = half(mid(park.x0, park.x1));
    F.south(Z.z, [[gx - 3, gx + 3]], 'fence');
    Z.put('barrierGate', {}, gx - 3.2, F.zS - 0.4, PI / 2, { check: false, noBlock: true });
    if (Z.by.counter.length) { var gh = Z.put('gatehouse', {}, gx + 4.6, F.zS - 1.9, PI, { keepOk: true }); if (gh && Z.seat(Z.by.counter[0], gh)) { Z.by.counter.shift(); Z.pool('counter', gh); } }
    var kiosk = Z.put('kiosk', {}, gx - 5, F.zS - 1.4, PI, {}); Z.pool('counter', kiosk);
    officeCorner(Z, Z.by.desk.concat(Z.by.office), R(r.x1 - Math.max(service, 6), r.z1 - 5, r.x1, r.z1));
    Z.by.counter.forEach(function (p) { Z.anywhere(p, 'receptionDesk', {}); });
    Z.scatter(['bollard', 'yardCone', 'lamp'], 4, null, 0.4);
  };
  KINDS.garage = function (Z) {
    var n = Math.max(2, Z.vis.vehicle.length);
    Z.loadingBay('car', { paint: 'paint1' }, n);
    var r = inner(Z, 0.6), mech = Z.by.bay.concat(Z.by.machine);
    var rowsFit = Math.max(1, Math.floor((r.z1 - r.z0 - 0.5) / 6.4));
    var left = Z.cells(R(r.x0, r.z0, r.x1, r.z0 + Math.min(rowsFit, 2) * 6.4), mech, 'carLift', function (p, i) { return { car: i % 4 !== 3 }; }, 5.4, 6.4, 0);
    Z.by.bay = []; Z.by.machine = [];
    left = Z.cells(R(r.x0, r.z0 + 6.6, r.x1, r.z1), left.concat(Z.by.bench), 'workbench', null, 2.8, 2.8, 0);
    left.forEach(function (p) { Z.anywhere(p, 'workbench', {}); });
    if (Z.by.counter.length) counters(Z, r.x0 + 0.6, r.z1 - 2.6);
    officeCorner(Z, Z.by.desk.concat(Z.by.office), R(Math.max(r.x0, r.x1 - 8), Math.max(r.z0, r.z1 - 5), r.x1, r.z1));
    Z.alongEdges(['tireRack', 'toolChest', 'tireRack', 'locker', 'drum'], Math.round(Z.w() / 3.5));
    Z.scatter(['tireStack', 'diagnosticCart', 'toolChest', 'drum', 'tireStack'], Math.round(Z.w() * Z.d() / 55), null, 0.6);
  };

  /* ---------------------------------------------------------------- shop floor */
  KINDS.store = function (Z) {
    var F = Z.F;
    if (Z.vis.vehicle.length) Z.loadingBay('van', { paint: 'brand' }, Z.vis.vehicle.length);
    var r = inner(Z, 0.6), w = r.x1 - r.x0;
    // checkouts in a row near the entrance on the south-east
    var ckZ = r.z1 - 2.0, x = r.x1 - 1.8;
    Z.by.counter = each(Z.by.counter, function (p) {
      if (x < r.x0 + 1.5) return false;
      var pl = Z.put('checkout', {}, x, ckZ, 0, { keepOk: true });
      if (pl && Z.seat(p, pl)) { Z.pool('counter', pl); x -= 3.3; return true; }
      return false;
    });
    var gx = half(Math.max(r.x0 + 2.5, x - 1.5));
    if (Z.ground && !Z.z.southDone) F.south(Z.z, [[gx - 2, gx + 2]]);
    // returns desk and office corner on the corridor side
    var z0 = r.z0;
    var back = Z.by.bench.concat(Z.by.machine, Z.by.bay);
    if (back.length) { Z.cells(R(r.x0, z0, Math.min(r.x1, r.x0 + back.length * 2.9 + 0.1), z0 + 3), back, 'packTable', null, 2.9, 3.0, 0); }
    var desks = Z.by.desk.concat(Z.by.office);
    if (desks.length) officeCorner(Z, desks, R(Math.max(r.x0, r.x1 - Math.ceil(desks.length / 2) * 1.6 - 1), z0, r.x1, z0 + 4.2));
    if (back.length || desks.length) z0 += 4.8;
    // display area by the entrance, shelves in aisles behind it
    var shelves = R(r.x0 + 1.2, z0 + 0.4, r.x1 - 1.2, r.z1 - 6.2);
    rowsNS(Z, shelves, 'shelfGondola', { len: 3 }, 3.0, 1.0, 2.3, false);
    var disp = R(r.x0, r.z1 - 5.4, Math.max(r.x0 + 3, x - 2), r.z1);
    ['displayTable', 'displaySofa', 'promoStand', 'displayBed', 'displayTable'].forEach(function (nm, i) { if (i < Math.floor(w / 4)) drop(Z, nm, {}, disp, 0.5); });
    Z.alongEdges(['shelfWall', 'shelfWall', 'fittingRoom', 'shelfWall'], Math.round(Z.w() / 3));
    Z.scatter(['cartShopping', 'promoStand', 'plant', 'cartShopping'], Math.max(2, Math.round(w / 6)), null, 0.5);
  };
})(typeof window !== 'undefined' ? window : globalThis);
