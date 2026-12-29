/* Cutaway: what people do. Everyone has a home station from the layout. Most of the time they work there;
   now and then a team walks to a meeting room, someone gets a coffee, someone carries a document to a colleague,
   and people without a fixed place (pickers, lot attendants, shoppers) keep moving. Tasks change every 20 to 40 s.
   No rendering here: js/render.js reads the entities. Works in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var S = (OS.Sim = { ents: [], player: { tile: 0, x: 0, z: 0, ry: 0, pose: 'stand', moving: false, phase: 0, active: false, seed: 4242, arms: 'idle' } });
  var world = null, L = null, rng = null, floors = [], taskN = 0;
  var SPEED = 1.35, AWAY_MAX = 0.2;

  function seatH(prop) { return OS.Render && OS.Render.seatHeight ? OS.Render.seatHeight(prop) : 0.46; }
  function lieH(prop) { return OS.Render && OS.Render.lieHeight ? OS.Render.lieHeight(prop) : 0.62; }
  function cap(s) { s = String(s).toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }

  S.init = function (w, layout) {
    world = w; L = layout; rng = OS.rng(OS.hash(w.org.id + ':sim:' + w.sizeIdx)); taskN = 0;
    S.ents = w.people.map(function (p) {
      var st = L.home[p.id] || { tile: 0, x: 0, z: 0, ry: 0, pose: 'stand', ax: 0, az: 0 };
      var staff = !p.outside;
      return { id: p.id, tile: st.tile, x: st.x, z: st.z, ry: st.ry || 0, pose: st.pose || 'stand', seatH: seatH(st.prop), lieH: lieH(st.prop),
        arms: staff && !st.roam ? 'work' : 'idle', moving: false, phase: rng() * 6, seed: p.seed, vis: false, wx: 0, wy: 0, wz: 0,
        home: st, roam: !!st.roam, state: 'home', timer: rng.range(4, 40), taskT: rng.range(6, 38), path: null, pi: 0, then: null, dest: null, staff: staff };
    });
    floors = L.floors.map(function (plan) {
      return { plan: plan, staff: world.floors[plan.index].staff.slice(), meetT: rng.range(10, 45), away: 0 };
    });
    w.people.forEach(function (p) { p.activity = 'working'; });
  };

  function setTask(p, text, activity) {
    p.task = text; if (activity) p.activity = activity;
    if (OS.state && OS.state.selectedId === p.id) OS.bus.emit('person:task', { id: p.id });
  }
  function nextTask(e) {
    var p = world.people[e.id];
    e.taskT = rng.range(20, 40);
    if (e.state !== 'home' || !p.tasks || !p.tasks.length) return;
    taskN++;
    setTask(p, OS.fillTask(p.tasks[(p.seed + taskN + e.id) % p.tasks.length], OS.rng(p.seed + taskN * 7919)), p.outside ? p.activity : 'working');
  }

  /* send someone from where they are to a seat or spot. dest: { x, z, ry, pose, ax, az, prop } */
  function go(e, dest, onArrive) {
    var plan = L.tiles[e.tile]; if (!plan.nav) return false;
    var fromA = e.at || e.home, sx = fromA.ax != null ? fromA.ax : e.x, sz = fromA.az != null ? fromA.az : e.z;
    var tx = dest.ax != null ? dest.ax : dest.x, tz = dest.az != null ? dest.az : dest.z;
    var path = plan.nav.path(sx, sz, tx, tz, 12000);
    if (!path) return false;
    var pts = [[sx, sz]].concat(path.slice(1));
    if (dest.ax != null) pts.push([dest.x, dest.z]);
    e.path = pts; e.pi = 0; e.dest = dest; e.then = onArrive || null;
    e.pose = 'stand'; e.moving = true; e.arms = 'idle';
    return true;
  }
  function arrive(e) {
    var d = e.dest;
    e.x = d.x; e.z = d.z; e.ry = d.ry || 0; e.pose = d.pose || 'stand'; e.moving = false; e.path = null; e.at = d;
    e.seatH = seatH(d.prop); e.lieH = lieH(d.prop);
    var f = e.then; e.then = null; if (f) f(e);
  }
  function goHome(e) {
    var p = world.people[e.id];
    if (e.busySeat) { e.busySeat.busy = false; e.busySeat = null; }
    e.state = 'back'; p.activity = 'walking';
    if (!go(e, e.home, function (x) { x.state = 'home'; x.at = null; x.arms = x.staff ? 'work' : 'idle'; x.timer = rng.range(18, 60); x.taskT = 0.1; floorOf(x).away--; })) {
      e.dest = e.home; e.then = null; arrive(e); e.state = 'home'; e.at = null; e.arms = e.staff ? 'work' : 'idle'; e.timer = rng.range(18, 60); e.taskT = 0.1; floorOf(e).away--;
    }
  }
  function floorOf(e) { return floors[e.tile] || { away: 0 }; }
  function free(e) { return e.state === 'home' && !e.roam && e.staff && e.pose !== 'lie'; }

  function startMeeting(F) {
    var plan = F.plan, rooms = plan.seats.meeting.filter(function (m) { return !m.busy && m.seats.length >= 3; });
    if (!rooms.length) return;
    var room = rng.pick(rooms);
    // a manager with people around them, else any small group from one department
    var cands = F.staff.map(function (id) { return S.ents[id]; }).filter(free);
    if (cands.length < 3) return;
    var lead = null, tries = 0;
    while (!lead && tries++ < 8) { var c = rng.pick(cands), pc = world.people[c.id]; if (pc.reports.length || tries > 6) lead = c; }
    var pl = world.people[lead.id];
    var team = cands.filter(function (c) { var q = world.people[c.id]; return c !== lead && (q.managerId === lead.id || q.managerId === pl.managerId || q.deptId === pl.deptId); });
    team = rng.shuffle(team).slice(0, Math.min(room.seats.length - 1 - (room.taken || 0), rng.int(2, 4)));
    if (team.length < 2 || F.away + team.length + 1 > Math.max(3, F.staff.length * 0.34)) return;
    var dept = world.deptById[pl.deptId], topic = dept && dept.meetings.length ? rng.pick(dept.meetings) : 'Team sync';
    var group = [lead].concat(team), stay = rng.range(26, 46), left = group.length;
    room.busy = true;
    group.forEach(function (e, k) {
      var seat = room.seats[(room.taken || 0) + k]; if (!seat) return;
      var p = world.people[e.id];
      e.state = 'go'; F.away++; p.activity = 'walking';
      setTask(p, 'Walking to ' + cap(room.name) + ' for the ' + topic.toLowerCase(), 'walking');
      var ok = go(e, { x: seat.x, z: seat.z, ry: seat.ry, pose: 'sit', ax: seat.ax, az: seat.az, prop: 'tableMeeting' }, function (x) {
        x.state = 'stay'; x.timer = stay; x.arms = k === 0 ? 'talk' : 'idle';
        setTask(world.people[x.id], 'In ' + cap(room.name) + ': ' + topic, 'meeting');
        x.leave = function () { if (--left <= 0) room.busy = false; };
      });
      if (!ok) { e.state = 'home'; F.away--; p.activity = 'working'; if (--left <= 0) room.busy = false; }
    });
  }
  function startBreak(e, F) {
    var seats = F.plan.seats.kitchen.filter(function (s) { return !s.busy; });
    if (!seats.length) return false;
    var seat = rng.pick(seats), p = world.people[e.id];
    if (!go(e, { x: seat.x, z: seat.z, ry: seat.ry, pose: seat.pose || 'stand', ax: seat.ax, az: seat.az, prop: 'kitchen' }, function (x) {
      x.state = 'stay'; x.timer = rng.range(10, 22); setTask(world.people[x.id], 'Taking a short break in the kitchen', 'break');
    })) return false;
    seat.busy = true; e.busySeat = seat; e.state = 'go'; F.away++;
    setTask(p, 'Heading to the kitchen for a coffee', 'walking');
    return true;
  }
  function startVisit(e, F) {
    var p = world.people[e.id];
    // carry a real document to its receiver when both sit on this floor, else drop by the manager or a report
    var fl = world.flows.filter(function (f) { return f.fromId === e.id && !f.crossFloor && !world.people[f.toId].outside; });
    var targetId = null, doc = null;
    if (fl.length && rng.chance(0.7)) { var f = rng.pick(fl); targetId = f.toId; doc = f.doc; }
    else if (p.managerId != null && world.people[p.managerId].floor === p.floor && rng.chance(0.6)) targetId = p.managerId;
    else { var reps = p.reports.filter(function (id) { return world.people[id].floor === p.floor; }); if (reps.length) targetId = rng.pick(reps); }
    if (targetId == null || targetId === e.id) return false;
    var te = S.ents[targetId], tp = world.people[targetId], h = te.home;
    if (te.state !== 'home' || h.ax == null) return false;
    var ang = Math.atan2(h.x - h.ax, h.z - h.az);
    var spot = { x: h.ax, z: h.az, ry: ang, pose: 'stand', prop: null };
    if (!go(e, spot, function (x) {
      x.state = 'stay'; x.timer = rng.range(6, 11); x.arms = 'talk';
      setTask(world.people[x.id], doc ? 'Handing the ' + doc + ' to ' + tp.name : 'Checking a question with ' + tp.name, 'working');
    })) return false;
    e.state = 'go'; F.away++;
    setTask(p, doc ? 'Taking the ' + doc + ' to ' + tp.name : 'Walking over to ' + tp.name, 'walking');
    return true;
  }
  function roamNext(e) {
    var plan = L.tiles[e.tile], p = world.people[e.id], pts = plan.roam && plan.roam[p.deptId];
    if (!pts || !pts.length) { e.timer = 30; return; }
    var q = rng.pick(pts);
    if (!go(e, { x: q.x, z: q.z, ry: rng.range(-3.14, 3.14), pose: 'stand', prop: null }, function (x) { x.state = 'home'; x.at = { ax: x.x, az: x.z }; x.timer = rng.range(2.5, 9); x.arms = x.staff && rng.chance(0.6) ? 'work' : 'idle'; })) { e.timer = 6; return; }
    e.state = 'go';
  }

  function move(e, dt) {
    var pts = e.path, step = SPEED * dt * (e.fast ? 1.75 : e.roam ? 0.9 : 1), guard = 0;
    while (step > 0 && e.path && guard++ < 6) {
      var q = pts[e.pi + 1];
      if (!q) { arrive(e); return; }
      var dx = q[0] - e.x, dz = q[1] - e.z, d = Math.sqrt(dx * dx + dz * dz);
      if (d <= step) { e.x = q[0]; e.z = q[1]; e.pi++; step -= d; e.phase += d * 3.6; if (e.pi >= pts.length - 1) { arrive(e); return; } }
      else { e.x += dx / d * step; e.z += dz / d * step; e.phase += step * 3.6; e.ry = OS.dampAngle(e.ry, Math.atan2(dx, dz), 12, dt); step = 0; }
    }
  }

  S.update = function (dt) {
    if (!world) return;
    dt = Math.min(dt, 0.1);
    var i, e, F;
    for (i = 0; i < floors.length; i++) {
      F = floors[i]; F.meetT -= dt;
      if (F.meetT <= 0) { F.meetT = rng.range(40, 95); if (F.away < F.staff.length * AWAY_MAX) startMeeting(F); }
    }
    for (i = 0; i < S.ents.length; i++) {
      e = S.ents[i];
      if (e.path) { move(e, dt); continue; }
      if (e.held) {                                          // being shadowed: steered from outside; standing still, they turn to the visitor
        var pv = S.player;
        if (pv && pv.active && pv.tile === e.tile && e.pose !== 'sit' && e.pose !== 'lie') { var fx = pv.x - e.x, fz = pv.z - e.z; if (fx * fx + fz * fz > 0.2) e.ry = OS.dampAngle(e.ry, Math.atan2(fx, fz), 7, dt); }
        continue;
      }
      e.taskT -= dt; if (e.taskT <= 0) nextTask(e);
      if (e.tile >= floors.length) continue;                 // at a stakeholder site: stays put
      e.timer -= dt;
      if (e.timer > 0) continue;
      F = floors[e.tile];
      if (e.state === 'stay') { if (e.leave) { e.leave(); e.leave = null; } goHome(e); continue; }
      if (e.state !== 'home') { e.timer = 5; continue; }
      if (e.roam) { roamNext(e); continue; }
      e.timer = rng.range(20, 55);
      if (!e.staff || e.pose === 'lie' || F.away >= F.staff.length * AWAY_MAX) continue;
      var r = rng();
      if (r < 0.42) startVisit(e, F); else if (r < 0.62) startBreak(e, F);
    }
    separate(dt);
  };

  /* ------------------------------------------------------------------ keeping apart
     People on their feet never stand in one another, nor in the visitor: whoever comes closer than SEP is eased
     away, half the distance each (all of it when the other one sits or is the visitor). Looked up through a grid
     of cells, so the cost grows with the number of people on their feet, not with its square. */
  var SEP = 0.62, CELL = 1.3;
  function separate(dt) {
    var grid = {}, list = [], i, e, o, key, a, b, c, cx, cz, dx, dz, d, push, nx, nz, plan, k = Math.min(1, dt * 9), pl = S.player;
    for (i = 0; i < S.ents.length; i++) {
      e = S.ents[i];
      if (e.pose === 'sit' || e.pose === 'lie') continue;
      list.push(e); key = e.tile + ':' + Math.floor(e.x / CELL) + ':' + Math.floor(e.z / CELL); (grid[key] || (grid[key] = [])).push(e);
    }
    if (pl && pl.active && !((pl.y || 0) > 0.6)) { key = pl.tile + ':' + Math.floor(pl.x / CELL) + ':' + Math.floor(pl.z / CELL); (grid[key] || (grid[key] = [])).push(pl); }
    for (i = 0; i < list.length; i++) {
      e = list[i]; cx = Math.floor(e.x / CELL); cz = Math.floor(e.z / CELL);
      for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) {
        c = grid[e.tile + ':' + (cx + a) + ':' + (cz + b)]; if (!c) continue;
        for (var j = 0; j < c.length; j++) {
          o = c[j]; if (o === e) continue;
          dx = e.x - o.x; dz = e.z - o.z; d = Math.sqrt(dx * dx + dz * dz);
          if (d >= SEP) continue;
          if (d < 0.001) { var an = (e.id || 0) * 2.399; dx = Math.cos(an); dz = Math.sin(an); d = 1; push = SEP; }      // exactly the same spot: each to their own side
          else push = SEP - d;
          push *= (o === pl ? 1 : 0.5) * k;
          nx = e.x + dx / d * push; nz = e.z + dz / d * push;
          plan = L.tiles[e.tile];
          if (!plan || !plan.nav || plan.nav.openAt(nx, nz)) { e.x = nx; e.z = nz; }
        }
      }
    }
  }

  /* ------------------------------------------------------------------ shadowing: one person steered from outside */
  /* on: take the person out of the random schedule and bring them to their place, then cb(). off: release them. */
  S.hold = function (id, on, cb) {
    var e = S.ents[id]; if (!e) { if (cb) cb(); return; }
    if (on) {
      e.held = true; e.fast = true;
      if (e.leave) { e.leave(); e.leave = null; }
      if (e.busySeat) { e.busySeat.busy = false; e.busySeat = null; }
      var F = floors[e.tile];
      if (F && e.state !== 'home' && e.state !== 'guided') F.away = Math.max(0, F.away - 1);
      e.state = 'guided';
      S.sendHome(id, cb);
    } else {
      e.held = false; e.fast = false; e.timer = rng.range(10, 30); e.taskT = 0.2;
      S.sendHome(id, function () { e.state = 'home'; });
    }
  };
  /* walk to dest { x, z, ry, pose, ax, az, prop } on the person's own floor. cb(arrived). */
  S.send = function (id, dest, cb) {
    var e = S.ents[id]; if (!e) { if (cb) cb(false); return false; }
    e.state = 'guided';
    var ok = go(e, dest, function () { if (cb) cb(true); });
    if (!ok && cb) cb(false);
    return ok;
  };
  /* walk up to another person on the same floor and face them */
  S.sendToPerson = function (id, otherId, cb) {
    var e = S.ents[id], o = S.ents[otherId];
    if (!e || !o || o.tile !== e.tile || o === e) { if (cb) cb(false); return false; }
    var h = o.at || o.home, ax = h.ax != null ? h.ax : o.x, az = h.az != null ? h.az : o.z;
    return S.send(id, { x: ax, z: az, ry: Math.atan2(o.x - ax, o.z - az), pose: 'stand', prop: null }, cb);
  };
  S.sendHome = function (id, cb) {
    var e = S.ents[id]; if (!e) { if (cb) cb(false); return false; }
    var done = function (x) { x.at = null; x.state = x.held ? 'guided' : 'home'; x.arms = x.staff && !x.roam ? 'work' : 'idle'; if (cb) cb(true); };
    if (!e.path && !e.at && Math.abs(e.x - e.home.x) < 0.05 && Math.abs(e.z - e.home.z) < 0.05) { e.pose = e.home.pose || 'stand'; done(e); return true; }
    if (!go(e, e.home, done)) { e.dest = e.home; e.then = null; arrive(e); done(e); }
    return true;
  };
  S.arms = function (id, mode) { var e = S.ents[id]; if (e && !e.moving) e.arms = mode; };
  S.setTask = function (id, text) { var p = world && world.people[id]; if (p) setTask(p, text); };
  /* places on a floor a guide can walk a visitor to */
  S.places = function (floorIdx) {
    var plan = L && L.floors[floorIdx]; if (!plan) return { meeting: [], kitchen: null, lobby: null, lift: null };
    var meet = plan.seats.meeting.filter(function (m) { return m.seats.length; }).map(function (m) { var q = m.seats[m.seats.length - 1]; return { name: cap(m.name), x: q.x, z: q.z, ax: q.ax, az: q.az, ry: q.ry }; });
    var k = plan.seats.kitchen[0];
    return { meeting: meet, kitchen: k ? { x: k.x, z: k.z, ax: k.ax, az: k.az, ry: k.ry } : null, lobby: plan.lobby ? { x: plan.lobby.x, z: plan.lobby.z } : null, lift: plan.lift ? { x: plan.lift.x, z: plan.lift.z } : null };
  };

  /* where a person is right now, in world coordinates (after the renderer placed them) */
  S.pos = function (id) { var e = S.ents[id]; return e ? { x: e.wx, y: e.wy, z: e.wz, vis: e.vis } : null; };
})(typeof window !== 'undefined' ? window : globalThis);
