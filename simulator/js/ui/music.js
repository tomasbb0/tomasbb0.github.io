/* Cutaway: background music, generated live in the browser with the Web Audio API. No audio files, no libraries.

   OS.Music.tracks() -> [{ id, name, mood }]     play(id?)  pause()  toggle()  next()  prev()
   OS.Music.setVolume(0..1)                       state() -> { playing, trackId, volume, waiting }
   OS.Music.mount(container)                      the top bar button and its popover
   Emits 'music:changed' on OS.bus with state(). Saves track, volume and on or off under the OS.store key 'music'.

   How it is built:
   1. Composer (pure code, no audio). A track is a small seeded composition program. It writes one section of
      40 to 90 seconds at a time: a chord path that drifts, pad voicings that move by the smallest step, a sparse
      lead in phrases of a few notes, and rests. It returns plain events { t, v, m, vel, dur }.
   2. Rig and player. A rig is the shared signal chain on one BaseAudioContext: dry bus, one convolution reverb,
      master gain, soft limiter. A player binds a composer to a rig at a start time and turns its events into
      oscillators. The same code runs on the live AudioContext and on an OfflineAudioContext (OS.Music.render,
      used by tools/harness-music.html to check levels without ears).
   3. Transport and control. One live context that is only ever started from a click, a lookahead scheduler,
      crossfades, a pause while the page is hidden, and the button with its popover.

   Every melody is written by the seeded random walk below. Nothing here is transcribed from existing music. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var doc = root.document || null;
  var M = (OS.Music = OS.Music || {});

  var LOOKAHEAD = 0.6;      /* seconds of music handed to the audio clock ahead of time */
  var TICK_MS = 100;        /* how often the scheduler wakes up */
  var GEN_AHEAD = 6;        /* the composer writes the next section this many seconds early */
  var XFADE = 2;            /* crossfade between two tracks, seconds */
  var DEFAULT_VOL = 0.6;    /* where the volume slider starts */
  var MASTER_DB = -14;      /* master level at that volume */
  var FLOOR = 0.001;        /* a struck tone is switched off once it has fallen this far (60 dB) */
  var REVERB = 2.4;         /* how much of the room comes back */
  var BUS = 3;              /* level of every bus into the master: tracks peak near full scale there, and near -14 dB after it */
  var DRY = { lead: 1, pad: 1, bass: 1 };
  var SEND = { lead: 0.5, pad: 0.3, bass: 0.05 };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function db(d) { return Math.pow(10, d / 20); }
  function gainFor(v) { return db(MASTER_DB) * Math.pow(clamp(v, 0, 1) / DEFAULT_VOL, 2); }
  function wpick(r, items, weights) {
    var sum = 0, i, x;
    for (i = 0; i < weights.length; i++) sum += weights[i];
    x = r() * sum;
    for (i = 0; i < items.length; i++) { x -= weights[i]; if (x < 0) return items[i]; }
    return items[items.length - 1];
  }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) if (b[k] != null) o[k] = b[k]; return o; }

  /* ================================================================
     1. Theory: modes, chord paths, voicing
     ================================================================ */
  var MODES = {
    ionian: [0, 2, 4, 5, 7, 9, 11],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    aeolian: [0, 2, 3, 5, 7, 8, 10]
  };
  /* the five degrees of each mode that never rub: the lead leans on them between chord tones */
  var PENTA = { ionian: [0, 1, 2, 4, 5], lydian: [0, 1, 2, 4, 5], mixolydian: [0, 1, 2, 4, 5], dorian: [0, 2, 3, 4, 6], aeolian: [0, 2, 3, 4, 6] };
  /* Where a chord likes to go next, by scale degree of its root: [next, weight]. Calm moves only (no hard
     cadences), and the one diminished chord of each mode is left out. Each section bends these weights a little. */
  var PROG = {
    ionian: { 0: [[3, 4], [5, 3], [4, 1.5], [2, 1], [1, 1]], 1: [[3, 2], [4, 2], [5, 1.5], [0, 1]], 2: [[3, 3], [5, 2.5], [0, 1]], 3: [[0, 4], [5, 2], [4, 2], [1, 1]], 4: [[5, 3], [3, 2.5], [0, 2.5]], 5: [[3, 4], [0, 2], [2, 1], [4, 1.5], [1, 1]] },
    lydian: { 0: [[1, 5], [4, 1.5], [5, 1.5], [2, 1.5], [6, 1]], 1: [[0, 5], [6, 1.5], [5, 1], [4, 1]], 2: [[0, 2.5], [1, 2.5], [5, 1.5]], 4: [[0, 3], [1, 2], [5, 1.5]], 5: [[1, 2.5], [0, 2.5], [4, 1], [2, 1]], 6: [[0, 3], [1, 2]] },
    mixolydian: { 0: [[6, 4], [3, 3.5], [4, 2], [5, 1.5], [1, 1]], 1: [[0, 2], [3, 2.5], [6, 2]], 3: [[0, 4], [6, 2.5], [5, 1], [1, 1]], 4: [[0, 2.5], [3, 2.5], [6, 2]], 5: [[3, 3], [6, 2], [0, 1.5]], 6: [[0, 4], [3, 3], [4, 1]] },
    dorian: { 0: [[3, 4.5], [6, 2], [1, 2], [2, 1.5], [4, 1]], 1: [[0, 3.5], [3, 2], [2, 1]], 2: [[3, 3], [0, 2], [6, 1.5]], 3: [[0, 4.5], [6, 1.5], [1, 1.5], [2, 1]], 4: [[0, 3], [3, 2.5]], 6: [[0, 3], [3, 2.5], [2, 1.5]] },
    aeolian: { 0: [[5, 4], [2, 2.5], [6, 2.5], [3, 2.5], [4, 1]], 2: [[5, 3], [6, 2.5], [0, 2], [3, 1.5]], 3: [[0, 3.5], [5, 2], [6, 2], [4, 1]], 4: [[0, 3], [5, 3], [3, 1.5]], 5: [[6, 3], [0, 3], [2, 2.5], [3, 1.5]], 6: [[0, 3.5], [5, 2.5], [2, 2.5]] }
  };
  var NOTE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

  /* A degree index counts scale steps from the tonic, seven to the octave, so a step in the melody is plus or minus one. */
  function semis(sec, d) { return Math.floor(d / 7) * 12 + sec.scale[mod(d, 7)]; }
  function degMidi(sec, d) { return sec.key + semis(sec, d); }
  function degPc(sec, d) { return mod(sec.key + sec.scale[mod(d, 7)], 12); }
  /* the pitch of one class closest to a target, kept inside a range */
  function near(pc, target, lo, hi) {
    var m = target + mod(pc - target + 6, 12) - 6;
    if (m < lo) m += 12 * Math.ceil((lo - m) / 12);
    if (m > hi) m -= 12 * Math.ceil((m - hi) / 12);
    return m;
  }
  /* seconds from the start of a section to one of its beats (the music box slows down at the end of some sections) */
  function secOf(sec, beat) {
    if (sec.ritFrom != null && beat > sec.ritFrom) { var x = beat - sec.ritFrom; return (beat + sec.ritK * x * x) * sec.beatSec; }
    return beat * sec.beatSec;
  }
  function chordAt(sec, beat) {
    var cs = sec.chords, i;
    for (i = cs.length - 1; i > 0; i--) if (beat >= cs[i].b0) return cs[i];
    return cs[0];
  }

  function makeChord(C, sec, rootDeg, bar, bars) {
    var T = C.track, m = T.meter;
    function up(off) { return semis(sec, rootDeg + off) - semis(sec, rootDeg); }
    var third = up(2), sev = up(6), nin = up(8) - 12, rootPc = degPc(sec, rootDeg);
    /* a third that sits a semitone under the tonic pulls hard toward it: often hang the chord on its fourth instead */
    var sus = mod(rootPc + third, 12) === mod(sec.key + 11, 12) && C.rng.chance(T.sus == null ? 0.6 : T.sus);
    var ch = {
      root: rootDeg, bar: bar, bars: bars, b0: bar * m, b1: (bar + bars) * m, rootPc: rootPc, sus: sus,
      degs: sus ? [rootDeg, rootDeg + 3, rootDeg + 4] : [rootDeg, rootDeg + 2, rootDeg + 4],
      third: sus ? up(3) : third,
      sev: !sus && !(third === 4 && sev === 10) ? sev : null,      /* no dominant sevenths: no tritone in the pad */
      nin: nin === 2 && (third === 4 || sus) ? 2 : null,           /* a ninth only where it is a whole tone from its neighbors */
      has7: false,
      held: []                                                     /* the pitches the pad and the comping really hold under this chord */
    };
    ch.pcs = [rootPc, mod(rootPc + ch.third, 12), mod(rootPc + 7, 12)];
    ch.name = NOTE[rootPc] + (sus ? 'sus' : third === 3 ? 'm' : '');
    return ch;
  }

  /* the chord path of one section: starts at home, then wanders by the table, bent by this section's leanings */
  function progression(C, sec) {
    var T = C.track, r = C.rng, table = PROG[sec.mode], out = [], bar = 0, rootDeg = 0, prev = -1, lean = {}, d, len, opts, w;
    for (d = 0; d < 7; d++) lean[d] = r.range(0.55, 1.6);
    while (bar < sec.bars) {
      len = wpick(r, T.chordBars.v, T.chordBars.w);
      if (bar + len > sec.bars) len = sec.bars - bar;
      if (sec.bars - (bar + len) === 1 && T.chordBars.v[0] > 1) len += 1;          /* no stray single bar at the end */
      out.push(makeChord(C, sec, rootDeg, bar, len));
      if (out.length > 1) out[out.length - 1].prev = out[out.length - 2];
      bar += len;
      opts = table[rootDeg];
      w = opts.map(function (o) { return o[1] * lean[o[0]] * (o[0] === prev && !T.sway ? 0.4 : 1); });
      prev = rootDeg;
      rootDeg = wpick(r, opts.map(function (o) { return o[0]; }), w);
    }
    return out;
  }

  /* One chord as pad voices, lowest first. Upper voices go to whichever tone is closest to where they already are. */
  function voiceChord(C, sec, ch, prev, P) {
    var r = C.rng, tonicPc = mod(sec.key, 12), bassPc = P.pedal ? tonicPc : ch.rootPc, off = bassPc !== ch.rootPc;
    var low = near(bassPc, P.low, P.low - 6, P.low + 5), want = P.voices - 1, tones, c, i;
    if (P.open) tones = [mod(tonicPc + 7, 12)];                        /* a bare fifth on the tonic: a drone, not a chord */
    else {
      tones = [mod(ch.rootPc + ch.third, 12), mod(ch.rootPc + 7, 12)];
      if (off) tones.push(ch.rootPc);
      if (tones.length < want && ch.sev != null && r.chance(P.p7)) { c = mod(ch.rootPc + ch.sev, 12); tones.push(c); ch.pcs.push(c); ch.has7 = true; }
      if (tones.length < want && ch.nin != null && r.chance(P.p9)) { c = mod(ch.rootPc + 2, 12); tones.push(c); ch.pcs.push(c); }
      if (tones.length < want && tones.indexOf(ch.rootPc) < 0 && !(ch.has7 && ch.sev === 11)) tones.push(ch.rootPc);
      tones = tones.slice(0, Math.max(1, want));
    }
    var base = [7, 14, 19, 24, 28], targets = [], up = [], best, a, b, m, d;
    for (i = 0; i < tones.length; i++) targets.push(prev && prev[i + 1] != null ? prev[i + 1] : low + base[i]);
    tones = tones.slice();
    while (tones.length) {
      best = null;
      for (a = 0; a < tones.length; a++) for (b = 0; b < targets.length; b++) {
        m = near(tones[a], targets[b], low + 3, low + 28); d = Math.abs(m - targets[b]);
        if (!best || d < best.d) best = { a: a, b: b, m: m, d: d };
      }
      up.push(best.m); tones.splice(best.a, 1); targets.splice(best.b, 1);
    }
    /* tidy: nothing close together low down (mud), no semitone rubs, no pitch twice */
    for (a = 0; a < 4; a++) {
      up.sort(function (x, y) { return x - y; });
      b = false;
      for (i = 0; i < up.length; i++) {
        m = i === 0 ? low : up[i - 1];
        if (up[i] - m < (m < 56 ? 5 : 2)) { up[i] += 12; b = true; }
      }
      if (!b) break;
    }
    up = up.filter(function (x) { return x <= low + 31; });
    var out = [{ m: low, lv: 1, wave: P.wave, pan: 0 }], pans = [-0.25, 0.25, -0.12, 0.12, 0];
    for (i = 0; i < up.length; i++) out.push({ m: up[i], lv: 0.82, wave: P.wave, pan: pans[i % 5] });
    if (P.sub) out.push({ m: low - 12, lv: P.sub, wave: 'sine', pan: 0 });
    if (P.top) {
      c = [mod(ch.rootPc + 7, 12), mod(ch.rootPc + ch.third, 12)];
      if (ch.nin != null) c.push(mod(ch.rootPc + 2, 12));
      out.push({ m: near(r.pick(c), P.topAt || 79, 74, 86), lv: P.top, wave: 'air', pan: r.range(-0.3, 0.3), late: r.range(1.5, 6) });
    }
    C.padPrev = [low].concat(up);
    return out;
  }

  /* ================================================================
     2. Composer: writes events, one section at a time
     ================================================================ */
  function put(C, sec, beat, ev) {
    ev.t = Math.max(0, sec.t0 + secOf(sec, beat) + (ev.late || 0));
    ev.n = C.seq++;
    C.queue.push(ev);
    C.count[ev.role] = (C.count[ev.role] || 0) + 1;
    return ev;
  }
  function ctl(C, t, name, value, tau) { C.queue.push({ t: Math.max(0, t), n: C.seq++, ctl: name, value: value, tau: tau }); }

  function padParams(T, K) {
    return merge(T.pad, { level: T.pad.level * K.pad, voices: K.voices, top: T.pad.top ? T.pad.top * (K.top == null ? 1 : K.top) : 0 });
  }
  /* sustained voices under everything: they swell in just before each chord and let go as the next one arrives
     (the very first chord of a piece swells twice as fast, so a click on Play is answered at once) */
  function padLayer(C, sec, P) {
    var r = C.rng, open = {}, prev = C.padKey === sec.key ? C.padPrev : null, lead = P.lead == null ? 0.5 : P.lead;
    C.padKey = sec.key;
    sec.chords.forEach(function (ch) {
      var notes = voiceChord(C, sec, ch, prev, P), now = {}, len = secOf(sec, ch.b1) - secOf(sec, ch.b0);
      prev = C.padPrev;
      notes.forEach(function (n) { ch.held.push(n.m); });
      notes.forEach(function (n, vi) {
        var key = n.wave + n.m, ev = open[key], late;
        if (ev) { ev.dur += len; now[key] = ev; return; }                 /* a tone both chords share is held, not struck again */
        late = -lead + (vi === 0 ? 0 : P.stagger ? r.range(P.stagger[0], P.stagger[1]) : vi * 0.14) + (n.late || 0);
        now[key] = put(C, sec, ch.b0, {
          v: 'pad', role: 'pad', bus: 'pad', m: n.m, vel: P.level * n.lv * r.range(0.9, 1.1), dur: len - late,
          att: P.att * r.range(0.85, 1.2) * (sec.index === 0 && ch.bar === 0 ? 0.5 : 1), rel: vi === 0 || n.wave === 'sine' ? P.rel * 0.5 : P.rel, wave: n.wave, det: P.det, width: P.width, pan: n.pan, late: late
        });
      });
      open = now;
    });
  }

  /* is this pitch a semitone or a minor ninth away from a pitch that is really being held */
  function touches(sec, ch, d) {
    var m = degMidi(sec, d), i, x;
    for (i = 0; i < ch.held.length; i++) { x = Math.abs(m - ch.held[i]); if (x === 1 || x === 13) return true; }
    return false;
  }
  /* how well a scale degree sits on a chord: chord tones best, then the five safe degrees, never a semitone above something held */
  function toneWeight(C, sec, ch, d, strong, last) {
    var L = C.track.lead, cls = mod(d, 7), pc = degPc(sec, d), i;
    if (touches(sec, ch, d)) return last || strong ? 0 : 0.08;
    for (i = 0; i < ch.degs.length; i++) if (mod(ch.degs[i], 7) === cls) return last ? (i === 0 ? L.endRoot : 1) : strong ? 1.9 : 1.2;
    if (last) return 0;
    for (i = 0; i < ch.pcs.length; i++) if (mod(pc - ch.pcs[i], 12) === 1) return strong ? 0 : 0.1;
    if (sec.penta.indexOf(cls) >= 0) return 1;
    if (L.color && L.color.indexOf(cls) >= 0) return strong ? L.colorW : Math.max(L.colorW, 0.5);
    return strong ? 0.06 : 0.5;
  }
  /* would this note rub against the chord that arrives while it is still ringing */
  function rubs(sec, ch, d) {
    var pc = degPc(sec, d), i;
    if (touches(sec, ch, d)) return true;
    if (pc === ch.rootPc) return false;
    for (i = 0; i < ch.pcs.length; i++) if (mod(pc - ch.pcs[i], 12) === 1) return true;
    return false;
  }
  /* the chord tone closest to a degree; one that rubs against something held counts as far away */
  function nearestChordDeg(sec, ch, from, R, beat) {
    var best = clamp(from, R.lo, R.hi), bd = 99, d, i, x;
    for (d = R.lo; d <= R.hi; d++) for (i = 0; i < ch.degs.length; i++) {
      if (mod(ch.degs[i], 7) !== mod(d, 7)) continue;
      x = Math.abs(d - from) + (touches(sec, ch, d) ? 20 : 0) + (ch.prev && beat != null && beat - ch.b0 < 1.5 && touches(sec, ch.prev, d) ? 6 : 0);
      if (x < bd) { bd = x; best = d; }
    }
    return best;
  }
  var STEP_W = [0, 1, 0.45, 0.2, 0.13];      /* repeat, step, third, fourth, fifth */
  /* is a pitch a semitone (or a minor ninth) from a note of this phrase that is still ringing */
  function clashes(C, m) {
    var i, x;
    for (i = 0; i < C.rung.length; i++) { x = Math.abs(m - C.rung[i]); if (x === 1 || x === 13) return true; }
    return false;
  }
  /* the next note of a free line: mostly steps, a leap now and then, turning back after a leap and toward the middle of the register */
  function pickDeg(C, sec, beat, from, dir, leapt, strong, last, R, before) {
    var r = C.rng, L = C.track.lead, ch = chordAt(sec, beat), soon = strong ? chordAt(sec, beat + 2.5) : null;
    var sw = L.stepW || STEP_W, ds = [], ws = [], s, d, w;
    if (soon === ch) soon = null;
    for (s = -4; s <= 4; s++) {
      d = from + s;
      w = sw[Math.abs(s)];
      if (!w || d < R.lo || d > R.hi || (s === 0 && from === before)) continue;
      if (dir && s * dir > 0) w *= 1.4;
      if (leapt && s * leapt > 0) w *= 0.35;
      if (d === before) w *= 0.45;                    /* do not see-saw between two notes */
      if (L.ring && clashes(C, degMidi(sec, d))) w *= 0.1;       /* undamped tones: keep semitones apart */
      if (s && (d - R.center) * s > 0) w *= 1 - 0.7 * Math.min(1, Math.abs(d - R.center) / R.span);
      if (L.rise && s > 0) w *= L.rise;
      w *= toneWeight(C, sec, ch, d, strong, last);
      if (soon && rubs(sec, soon, d)) w *= 0.15;
      if (ch.prev && beat - ch.b0 < 1.5 && touches(sec, ch.prev, d)) w *= 0.2;      /* the chord before is still fading */
      if (w > 0) { ds.push(d); ws.push(w); }
    }
    return ds.length ? wpick(r, ds, ws) : nearestChordDeg(sec, ch, from, R, beat);
  }
  /* a note of a remembered figure, moved by a step where the harmony under it has changed */
  function fitDeg(C, sec, beat, cand, step, strong, last, R, from, before) {
    var ch = chordAt(sec, beat), soon = strong ? chordAt(sec, beat + 2.5) : null, s = step >= 0 ? 1 : -1;
    var tries = [0, s, -s, 2 * s, -2 * s], best = cand, bw = 0, k, d, w;
    if (soon === ch) soon = null;
    for (k = 0; k < tries.length; k++) {
      d = cand + tries[k];
      if (d < R.lo || d > R.hi) continue;
      w = toneWeight(C, sec, ch, d, strong, last) * (k === 0 ? 1.5 : k < 3 ? 1 : 0.6);
      if (d === from) w *= from === before ? 0.02 : 0.5;          /* a note may come twice, not three times */
      if (C.track.lead.ring && clashes(C, degMidi(sec, d))) w *= 0.1;
      if (soon && rubs(sec, soon, d)) w *= 0.15;
      if (ch.prev && beat - ch.b0 < 1.5 && touches(sec, ch.prev, d)) w *= 0.2;
      if (w > bw) { bw = w; best = d; }
    }
    return bw > 0 ? best : nearestChordDeg(sec, ch, cand, R, beat);
  }

  function leadNote(C, sec, beat, ev) {
    var E = C.track.lead.echo, k, side;
    put(C, sec, beat, ev);
    if (!E) return;
    side = ev.pan >= 0 ? -1 : 1;
    for (k = 1; k <= E.n; k++) {
      put(C, sec, beat + k * E.beats, {
        v: E.voice || ev.v, role: 'echo', bus: 'lead', m: ev.m, vel: ev.vel * Math.pow(E.fb, k), dur: ev.dur,
        pan: (k % 2 ? side : -side) * E.pan, bright: Math.pow(0.72, k), late: ev.late
      });
    }
  }

  /* One phrase of the lead. Returns the beat of its last note. A section remembers its first figure and comes
     back to it (whole, cut short, upside down or one note longer), which is what makes a section sound like itself. */
  function phrase(C, sec, beat, limit, o) {
    var T = C.track, L = T.lead, r = C.rng, R = sec.reg, K = sec.kind, n, iois, steps = null, fromMotif = false, i, x;
    if (o && o.iois) {
      iois = o.iois.slice(); n = iois.length;
      if (C.motif && C.motif.steps.length >= n - 1 && r.chance(L.motifP)) { steps = C.motif.steps.slice(0, n - 1); fromMotif = true; }
    } else if (C.motif && r.chance(L.motifP)) {
      iois = C.motif.iois.slice(); steps = C.motif.steps.slice(); n = iois.length; fromMotif = true;
      x = r();
      if (x < 0.3 && n > 2) { n = r.int(2, n - 1); iois = iois.slice(0, n); steps = steps.slice(0, n - 1); }
      else if (x < 0.45) steps = steps.map(function (s) { return -s; });
      else if (x < 0.6 && n < 6) { iois.splice(n - 1, 0, L.ioi.v[r.int(0, 1)]); steps.push(r.pick([-1, 1, 2])); n++; }
    } else {
      n = wpick(r, L.len.v, L.len.w); iois = [];
      for (i = 0; i < n; i++) {
        x = wpick(r, L.ioi.v, L.ioi.w);
        if (x === 0.5 && i > 1 && iois[i - 1] === 0.5 && iois[i - 2] === 0.5) x = 1;      /* never more than three quick notes in a row */
        iois.push(x);
      }
    }
    /* keep only what fits before the limit */
    var b = beat, keep = 1;
    for (i = 0; i < n - 1; i++) { b += iois[i]; if (b > limit) break; keep = i + 2; }
    if (keep < n) { n = keep; iois = iois.slice(0, n); if (steps) steps = steps.slice(0, n - 1); }

    var aim = clamp(C.phraseStart == null ? R.center + r.int(-2, 2) : C.phraseStart + r.int(-3, 3), R.lo + 1, R.hi - 1);
    var d = nearestChordDeg(sec, chordAt(sec, beat), aim, R, beat), prev = d, before = null, dir = 0, leapt = 0, notes = [], got = [], st, last, strong, late;
    b = beat;
    C.rung = [];
    for (i = 0; i < n; i++) {
      last = n > 1 && i === n - 1;
      strong = last || iois[i] >= 1.5 || mod(b, T.meter) === 0;
      if (i > 0) {
        if (steps) {
          x = prev + steps[i - 1];
          if (x > R.hi || x < R.lo) x = prev - steps[i - 1];          /* at the edge of the register a figure turns around instead of sticking */
          d = fitDeg(C, sec, b, clamp(x, R.lo, R.hi), steps[i - 1], strong, last, R, prev, before);
        } else d = pickDeg(C, sec, b, prev, dir, leapt, strong, last, R, before);
        st = d - prev; got.push(st);
        if (st) dir = st > 0 ? 1 : -1;
        leapt = Math.abs(st) >= 3 ? dir : 0;
      }
      notes.push({ b: b, d: d, m: degMidi(sec, d) });
      C.rung.push(degMidi(sec, d));
      before = prev; prev = d; b += iois[i];
    }
    if (!fromMotif && !C.motif && n >= 3) C.motif = { iois: iois.slice(), steps: got };
    C.phraseStart = notes[0].d;

    for (i = 0; i < n; i++) {
      var nt = notes[i], vel, dur = null, pan;
      vel = L.vel * (K.vel || 1) * (0.84 + 0.3 * Math.sin(Math.PI * (i + 0.6) / (n + 0.2))) * r.range(0.93, 1.07) * (n > 1 && i === n - 1 ? 0.9 : 1);
      /* a tone rings on as if the pedal were down, until the line comes back to it or to a neighbor: then it is damped */
      if (!L.ring) for (x = i + 1; x < n; x++) if (Math.abs(notes[x].m - nt.m) <= 2) { dur = secOf(sec, notes[x].b) - secOf(sec, nt.b) + 0.1; break; }
      pan = L.wide ? r.range(-L.wide, L.wide) : clamp((nt.m - 67) / 48, -0.35, 0.35) + r.range(-0.04, 0.04);
      late = r.range(0, L.loose) + (n > 2 && i === n - 1 ? r.range(0.01, 0.045) : 0);
      leadNote(C, sec, nt.b, { v: L.voice, role: 'lead', bus: 'lead', m: nt.m, vel: vel, dur: dur, pan: pan, cents: L.wobble ? r.range(-L.wobble, L.wobble) : 0, late: late });
      if (L.octave && n > 1 && i === n - 1 && nt.m + 12 <= L.top && r.chance(L.octave)) {      /* the last note of a figure, doubled softly an octave up */
        put(C, sec, nt.b, { v: L.voice, role: 'lead', bus: 'lead', m: nt.m + 12, vel: vel * 0.45, dur: null, pan: -pan, late: late + r.range(0.03, 0.05) });
      }
    }
    return notes[n - 1].b;
  }

  /* one soft note far above everything else, dropped into a rest */
  function highNote(C, sec, beat) {
    var L = C.track.lead, r = C.rng, R = sec.reg, b = Math.round(beat * 2) / 2, ch, d;
    if (b >= sec.beats - 0.5) return;
    ch = chordAt(sec, b);
    d = nearestChordDeg(sec, ch, R.center + 7 + r.int(0, 3), { lo: R.center + 5, hi: R.center + 12 }, b);
    while (degMidi(sec, d) > 96) d -= 7;
    put(C, sec, b, { v: L.high || L.voice, role: 'high', bus: 'lead', m: degMidi(sec, d), vel: L.vel * 0.52 * r.range(0.9, 1.1), dur: null, pan: r.range(0.15, 0.4), late: r.range(0, 0.03) });
  }
  /* a low note that answers a call from the other end of the room */
  function lowAnswer(C, sec, beat) {
    var L = C.track.lead, r = C.rng, b = Math.round(beat), ch;
    if (b >= sec.beats - 1) return;
    ch = chordAt(sec, b);
    leadNote(C, sec, b, { v: L.voice, role: 'low', bus: 'lead', m: near(r.chance(0.65) ? ch.rootPc : mod(ch.rootPc + 7, 12), L.lowAt, L.lowAt - 6, L.lowAt + 5), vel: L.vel * 0.7 * r.range(0.9, 1.08), dur: null, pan: -0.25, late: r.range(0, 0.03) });
  }

  function leadLayer(C, sec) {
    var T = C.track, L = T.lead, K = sec.kind, r = C.rng, m = T.meter, stop = sec.beats - m * (L.tail == null ? 1.25 : L.tail), beat, end, rest;
    if (!(K.lead > 0)) return;
    C.motif = C.motif && r.chance(0.35) ? C.motif : null;         /* most sections find a new figure, some keep the last one */
    C.phraseStart = null;
    beat = sec.index === 0 ? L.first : r.int(0, L.entry == null ? m : L.entry);
    while (beat < stop) {
      end = phrase(C, sec, beat, stop);
      rest = r.range(L.rest[0], L.rest[1]) / (0.35 + K.lead);
      if (L.lowAt && r.chance(L.answer)) lowAnswer(C, sec, end + r.pick([2, 3]));
      if (rest >= m * 0.9 && r.chance(K.high || 0)) highNote(C, sec, end + rest * r.range(0.4, 0.65));
      beat = Math.max(beat + 1, Math.round(end + rest));
    }
  }

  /* the left hand: a low root where the harmony changes, sometimes opened into a fifth or a tenth, one slow note at a time */
  function leftHand(C, sec, amt) {
    var T = C.track, H = T.lh, r = C.rng, m = T.meter;
    sec.chords.forEach(function (ch) {
      var k, b, lowM, v, pat;
      for (k = 0; k < ch.bars; k++) {
        if (!r.chance(k === 0 ? amt : amt * 0.2)) continue;
        b = ch.b0 + k * m;
        lowM = near(ch.rootPc, H.center, H.center - 7, H.center + 4);
        v = H.vel * r.range(0.9, 1.08);
        pat = wpick(r, ['one', 'fifth', 'tenth', 'arp'], H.pat);
        put(C, sec, b, { v: H.voice, role: 'hand', bus: 'lead', m: lowM, vel: v, dur: null, pan: -0.24, late: r.range(0, 0.02) });
        if (pat === 'fifth' || pat === 'arp') put(C, sec, b + 1, { v: H.voice, role: 'hand', bus: 'lead', m: lowM + 7, vel: v * 0.78, dur: null, pan: -0.2, late: r.range(0, 0.025) });
        if (pat === 'tenth' || pat === 'arp') put(C, sec, b + 2, { v: H.voice, role: 'hand', bus: 'lead', m: lowM + 12 + ch.third, vel: v * 0.72, dur: null, pan: -0.14, late: r.range(0, 0.03) });
      }
    });
  }
  /* a round, slow bass: the root at the top of the bar, now and then a pickup into the next one */
  function bassLayer(C, sec, amt) {
    var T = C.track, B = T.bass, r = C.rng, m = T.meter;
    sec.chords.forEach(function (ch) {
      var lowM = near(ch.rootPc, B.center, B.center - 6, B.center + 5), k, b;
      for (k = 0; k < ch.bars; k++) {
        if (k > 0 && !r.chance(0.6 * amt)) continue;
        b = ch.b0 + k * m;
        put(C, sec, b, { v: 'bass', role: 'bass', bus: 'bass', m: lowM, vel: B.vel * r.range(0.9, 1.05), dur: sec.beatSec * (m - 1) * r.range(0.75, 1), late: r.range(0, 0.012) });
        if (r.chance(0.28 * amt)) put(C, sec, b + m - 1, { v: 'bass', role: 'bass', bus: 'bass', m: lowM + 7 <= B.center + 9 ? lowM + 7 : lowM - 5, vel: B.vel * 0.6, dur: sec.beatSec * 0.8, late: r.range(0, 0.012) });
      }
    });
  }
  /* two soft notes from the middle of the chord, off the beat */
  function compLayer(C, sec, amt) {
    var T = C.track, P = T.comp, r = C.rng, m = T.meter;
    sec.chords.forEach(function (ch) {
      var k, b, a, c;
      for (k = 0; k < ch.bars; k++) {
        if (!r.chance(0.42 * amt)) continue;
        b = ch.b0 + k * m + r.pick([1, 1, 2, 2.5]);
        a = near(mod(ch.rootPc + ch.third, 12), P.center, P.center - 5, P.center + 6);
        c = near(mod(ch.rootPc + (ch.has7 && ch.sev === 10 ? 10 : 7), 12), a + 6, a + 2, a + 13);
        ch.held.push(a, c);
        put(C, sec, b, { v: P.voice, role: 'comp', bus: 'lead', m: a, vel: P.vel * r.range(0.85, 1.05), dur: sec.beatSec * 1.8, pan: 0.2, late: r.range(0, 0.01) });
        put(C, sec, b, { v: P.voice, role: 'comp', bus: 'lead', m: c, vel: P.vel * r.range(0.8, 1), dur: sec.beatSec * 1.8, pan: 0.26, late: 0.012 + r.range(0, 0.012) });
      }
    });
  }

  /* --- the three kinds of piece --- */
  /* keys: pad, optional bass, left hand and comping, and a lead in phrases. Five of the tracks are this, tuned differently. */
  function genKeys(C, sec) {
    var T = C.track, K = sec.kind;
    if (T.pad) ctl(C, sec.t0, 'cut', K.cut || T.pad.cut, 4);
    if (T.pad && K.pad > 0) padLayer(C, sec, padParams(T, K));
    if (T.bass && K.bass > 0) bassLayer(C, sec, K.bass);
    if (T.lh && K.lh > 0) leftHand(C, sec, K.lh);
    if (T.comp && K.comp > 0) compLayer(C, sec, K.comp);
    leadLayer(C, sec);
  }
  /* music box: a waltz in two-bar figures with a bar or two of ringing between them, and a wind-down at the end of a section */
  var BOX_A = [[1, 1, 1], [2, 1], [1, 2], [1.5, 0.5, 1], [1, 0.5, 0.5, 1], [0.5, 0.5, 1, 1], [1, 1, 0.5, 0.5]];
  var BOX_B = [[3], [3], [2, 1], [1, 2], [1, 1, 1]];
  function genBox(C, sec) {
    var T = C.track, K = sec.kind, r = C.rng, m = T.meter, A = T.acc, lastBar = sec.bars - 2, bar, starts = [];
    if (T.pad) ctl(C, sec.t0, 'cut', K.cut || T.pad.cut, 4);
    if (T.pad && K.pad > 0) padLayer(C, sec, padParams(T, K));
    C.motif = C.motif && r.chance(0.4) ? C.motif : null;
    C.phraseStart = null;
    bar = sec.index === 0 ? 0 : r.int(0, 1);
    while (bar <= lastBar - 3) {
      if (r.chance(K.pad > 0 ? 0.3 + 0.7 * K.lead : 0.55 + 0.45 * K.lead)) { starts.push(bar); bar += wpick(r, [3, 4, 5], [1 + 2 * K.lead, 2, K.pad > 0 ? 0.6 : 0]); }      /* with no pad under it the box does not stay silent for long */
      else bar += 1;
    }
    starts.push(lastBar);
    starts.forEach(function (b0, i) {
      var closing = i === starts.length - 1, k, b, ch, lowM, v, pat;
      var first = r.pick(BOX_A), second = closing || first.length > 3 ? r.pick(BOX_B.slice(0, 3)) : r.pick(BOX_B);
      phrase(C, sec, b0 * m, sec.beats, { iois: first.concat(closing ? [3] : second) });
      if (!(K.acc > 0) || !r.chance(0.25 + 0.75 * K.acc)) return;
      pat = wpick(r, ['root', 'two', 'waltz'], [2, 2, 1 + 2 * K.acc]);
      for (k = 0; k < 2; k++) {
        b = (b0 + k) * m; ch = chordAt(sec, b);
        lowM = near(ch.rootPc, A.center, A.center - 6, A.center + 5);
        v = A.vel * r.range(0.9, 1.08);
        var bar = sec.beatSec * m, at = pat === 'two' ? r.pick([1, 2]) : 1;      /* low tines are stopped at the bar line so two chords never ring into each other */
        put(C, sec, b, { v: A.voice, role: 'hand', bus: 'lead', m: lowM, vel: v, dur: bar, pan: -0.22, cents: r.range(-3, 3), late: r.range(0, 0.012) });
        if (pat === 'two') put(C, sec, b + at, { v: A.voice, role: 'hand', bus: 'lead', m: lowM + r.pick([ch.third, 7]), vel: v * 0.72, dur: bar * (m - at) / m, pan: -0.1, cents: r.range(-3, 3), late: r.range(0, 0.015) });
        if (pat === 'waltz') {
          put(C, sec, b + 1, { v: A.voice, role: 'hand', bus: 'lead', m: lowM + ch.third, vel: v * 0.7, dur: bar * 2 / 3, pan: -0.12, cents: r.range(-3, 3), late: r.range(0, 0.015) });
          put(C, sec, b + 2, { v: A.voice, role: 'hand', bus: 'lead', m: lowM + 7, vel: v * 0.64, dur: bar / 3, pan: -0.06, cents: r.range(-3, 3), late: r.range(0, 0.015) });
        }
      }
    });
  }
  /* pads only: slow chords whose voices come in one after another, and a filter that opens and closes once a section */
  function genPads(C, sec) {
    var T = C.track, K = sec.kind, r = C.rng, len = sec.t1 - sec.t0;
    padLayer(C, sec, padParams(T, K));
    ctl(C, sec.t0, 'cut', K.cut, 5);
    ctl(C, sec.t0 + len * r.range(0.3, 0.45), 'cut', K.cut * r.range(1.15, 1.5), 8);
    ctl(C, sec.t0 + len * r.range(0.65, 0.8), 'cut', K.cut * r.range(0.8, 1), 8);
  }

  /* ---------- the tracks ----------
     key: MIDI note of the tonic. sec: shortest and longest section in seconds. shifts: where a section may wander for
     a while (a neighboring key or a sister mode) before it comes home. kinds: the characters a section can take (how
     busy each layer is, register, touch, how open the pad filter is); the first one opens the piece and no kind follows itself. lead.center and span are in scale steps above the tonic. */
  var TRACKS = [
    {
      id: 'paper-morning', name: 'Paper Morning', mood: 'Bright major, light piano',
      key: 62, mode: 'ionian', bpm: 72, meter: 4, sec: [46, 80], gain: 1.29, wet: 1, gen: genKeys,
      shifts: [{ semi: 5, mode: 'ionian', w: 1 }, { semi: 0, mode: 'lydian', w: 1 }], shiftP: 0.3,
      chordBars: { v: [1, 2, 4], w: [1.2, 3, 1] }, sus: 0.6,
      lead: { top: 88, voice: 'piano', vel: 0.62, center: 6, span: 5, len: { v: [2, 3, 4, 5, 6], w: [1, 2.2, 2.4, 1.5, 0.9] }, ioi: { v: [0.5, 1, 1.5, 2], w: [3, 4.5, 1, 1.5] }, rest: [4, 9], endRoot: 0.8, motifP: 0.55, color: [3, 6], colorW: 0.35, first: 1, loose: 0.018 },
      lh: { voice: 'piano', vel: 0.42, center: 47, pat: [3, 3, 2, 1.6] },
      pad: { level: 0.2, voices: 4, low: 50, wave: 'air', att: 3, rel: 1.9, det: 4, width: 0.55, p7: 0.35, p9: 0.45, cut: 1500 },
      kinds: [
        { id: 'theme', w: 3, lead: 0.7, lh: 0.62, pad: 1, high: 0.12 },
        { id: 'open', w: 2, lead: 0.42, lh: 0.5, pad: 1.1, high: 0.3, reg: 2, vel: 0.9 },
        { id: 'alone', w: 1.5, lead: 0.6, lh: 0.7, pad: 0, high: 0.1 },
        { id: 'lift', w: 1.5, lead: 0.8, lh: 0.55, pad: 0.9, high: 0.2, reg: 3, cut: 2000, vel: 1.05 }
      ]
    },
    {
      id: 'after-hours', name: 'Blueprint After Hours', mood: 'Slow minor, night piano',
      key: 57, mode: 'aeolian', bpm: 54, meter: 4, sec: [48, 86], gain: 1.14, wet: 1.25, gen: genKeys,
      shifts: [{ semi: 0, mode: 'dorian', w: 1.2 }, { semi: 3, mode: 'ionian', w: 1 }], shiftP: 0.3,
      chordBars: { v: [1, 2, 4], w: [0.6, 3, 1.4] }, sus: 0.5,
      lead: { top: 84, voice: 'felt', vel: 0.6, center: 7, span: 5, len: { v: [2, 3, 4, 5, 6], w: [1.6, 2.4, 2, 1, 0.4] }, ioi: { v: [0.5, 1, 1.5, 2], w: [1.2, 4.5, 1.2, 3] }, rest: [4, 9], endRoot: 1.2, motifP: 0.6, color: [1], colorW: 0.4, first: 2, loose: 0.024 },
      lh: { voice: 'felt', vel: 0.44, center: 43, pat: [4, 3, 1.5, 1] },
      pad: { level: 0.27, voices: 4, low: 45, wave: 'warm', att: 3.6, rel: 2.3, det: 5, width: 0.6, p7: 0.5, p9: 0.3, cut: 850 },
      kinds: [
        { id: 'night', w: 3, lead: 0.5, lh: 0.6, pad: 1, high: 0.15 },
        { id: 'hush', w: 2, lead: 0.22, lh: 0.3, pad: 1.1, high: 0.35, cut: 700, vel: 0.85 },
        { id: 'walk', w: 2, lead: 0.68, lh: 0.7, pad: 0.75, high: 0.1, cut: 1100 },
        { id: 'alone', w: 1.2, lead: 0.5, lh: 0.6, pad: 0, high: 0.15 }
      ]
    },
    {
      id: 'tracing-sky', name: 'Tracing Paper Sky', mood: 'Floating lydian bells',
      key: 63, mode: 'lydian', bpm: 56, meter: 6, sec: [50, 88], gain: 0.89, wet: 1.4, gen: genKeys,
      shifts: [{ semi: 0, mode: 'ionian', w: 1 }, { semi: 7, mode: 'lydian', w: 1 }], shiftP: 0.25,
      chordBars: { v: [1, 2], w: [2, 3] }, sway: true,
      lead: { top: 91, voice: 'glass', vel: 0.58, center: 9, span: 6, len: { v: [2, 3, 4, 5], w: [2, 3, 2, 1] }, ioi: { v: [0.5, 1, 1.5, 2], w: [1, 4, 2, 2] }, stepW: [0, 0.7, 1, 0.45, 0.6], rise: 1.5, rest: [5, 11], endRoot: 0.7, motifP: 0.5, color: [3, 6], colorW: 0.9, first: 2, loose: 0.03, ring: true, wide: 0.5, echo: { n: 2, beats: 0.75, fb: 0.42, pan: 0.55 } },
      pad: { level: 0.36, voices: 4, low: 51, wave: 'air', att: 4.5, rel: 2.8, det: 4, width: 0.7, p7: 0.5, p9: 0.6, cut: 1300, pedal: true },
      kinds: [
        { id: 'float', w: 3, lead: 0.55, pad: 1, high: 0.2 },
        { id: 'thin', w: 2, lead: 0.3, pad: 0.8, high: 0.4, reg: 3, vel: 0.88 },
        { id: 'glow', w: 2, lead: 0.7, pad: 1.1, high: 0.1, cut: 1700 },
        { id: 'bare', w: 1.2, lead: 0.45, pad: 0, high: 0.2 }
      ]
    },
    {
      id: 'load-bearing', name: 'Load Bearing', mood: 'Warm and low, with bass',
      key: 51, mode: 'ionian', bpm: 63, meter: 4, sec: [46, 78], gain: 1.08, wet: 0.85, gen: genKeys,
      shifts: [{ semi: 0, mode: 'mixolydian', w: 1.5 }, { semi: 5, mode: 'ionian', w: 1 }], shiftP: 0.35,
      chordBars: { v: [1, 2, 4], w: [0.8, 3, 1] }, sus: 0.7,
      lead: { top: 79, voice: 'felt', vel: 0.6, center: 9, span: 5, len: { v: [2, 3, 4, 5, 6], w: [1.5, 2.5, 2, 1, 0.4] }, ioi: { v: [0.5, 1, 1.5, 2], w: [1, 4, 1.5, 3] }, rest: [4, 9], endRoot: 1, motifP: 0.6, color: [6], colorW: 0.3, first: 2, loose: 0.022 },
      bass: { center: 41, vel: 0.8 },
      comp: { voice: 'glass', vel: 0.34, center: 60 },
      pad: { level: 0.32, voices: 4, low: 51, wave: 'warm', att: 3.2, rel: 2, det: 5, width: 0.5, p7: 0.55, p9: 0.35, cut: 800 },
      kinds: [
        { id: 'ground', w: 3, lead: 0.5, bass: 1, pad: 0.9, comp: 0.4, high: 0.05 },
        { id: 'settle', w: 2, lead: 0.3, bass: 0.8, pad: 1, comp: 0.6, high: 0.1, cut: 700, vel: 0.88 },
        { id: 'climb', w: 2, lead: 0.65, bass: 1, pad: 0.8, comp: 0.3, high: 0.1, reg: 2, cut: 1000, vel: 1.05 },
        { id: 'bare', w: 1.2, lead: 0.45, bass: 1, pad: 0, comp: 0.5, high: 0.05 }
      ]
    },
    {
      id: 'scale-model', name: 'Scale Model', mood: 'Music box waltz',
      key: 69, mode: 'ionian', bpm: 88, meter: 3, sec: [42, 74], gain: 1.7, wet: 1.1, gen: genBox, rit: 0.6,
      shifts: [{ semi: 5, mode: 'ionian', w: 1.4 }, { semi: -3, mode: 'ionian', w: 1 }], shiftP: 0.3,
      chordBars: { v: [1, 2, 4], w: [1, 3, 1] }, sus: 0.5,
      lead: { voice: 'box', vel: 0.62, center: 8, span: 6, stepW: [0.25, 1, 0.8, 0.35, 0.25], endRoot: 1.2, top: 93, motifP: 0.6, color: [3, 6], colorW: 0.3, loose: 0.014, ring: true, wide: 0.3, wobble: 3, octave: 0.25 },
      acc: { voice: 'box', vel: 0.4, center: 63 },
      pad: { level: 0.22, voices: 3, low: 57, wave: 'air', att: 3, rel: 2, det: 3, width: 0.5, p7: 0, p9: 0.3, cut: 1800 },
      kinds: [
        { id: 'tune', w: 3, lead: 0.7, acc: 0.6, pad: 0 },
        { id: 'slow', w: 2, lead: 0.45, acc: 0.4, pad: 1 },
        { id: 'high', w: 1.5, lead: 0.6, acc: 0.5, pad: 0, reg: 3 },
        { id: 'solo', w: 1.5, lead: 0.6, acc: 0, pad: 0.8 }
      ]
    },
    {
      id: 'north-light', name: 'North Light', mood: 'Wide pads, no melody',
      key: 49, mode: 'ionian', bpm: 30, meter: 4, sec: [48, 88], gain: 0.51, wet: 1.3, gen: genPads,
      shifts: [{ semi: 0, mode: 'lydian', w: 2 }, { semi: 5, mode: 'ionian', w: 1 }], shiftP: 0.4,
      chordBars: { v: [2, 3], w: [3, 2] }, sus: 1,
      pad: { level: 1, voices: 5, low: 49, wave: 'warm', att: 5.5, rel: 3.2, det: 6, width: 0.85, p7: 0.7, p9: 0.6, cut: 1100, lead: 1.5, stagger: [0, 5], sub: 0.3, top: 0.4 },
      kinds: [
        { id: 'open', w: 3, pad: 1, cut: 1400, top: 1 },
        { id: 'low', w: 2, pad: 1, cut: 750, top: 0 },
        { id: 'thin', w: 1.5, pad: 0.85, voices: 3, cut: 1100, top: 0.7 }
      ]
    },
    {
      id: 'empty-stairwell', name: 'Empty Stairwell', mood: 'Sparse notes, long echoes',
      key: 59, mode: 'dorian', bpm: 48, meter: 4, sec: [45, 85], gain: 0.95, wet: 1.6, gen: genKeys,
      shifts: [{ semi: 0, mode: 'aeolian', w: 1 }, { semi: 5, mode: 'dorian', w: 1 }], shiftP: 0.25,
      chordBars: { v: [2, 4], w: [2, 3] }, sus: 0.6,
      lead: { top: 84, voice: 'piano', vel: 0.66, center: 8, span: 6, len: { v: [1, 2, 3], w: [2.2, 2.6, 1.2] }, ioi: { v: [1, 1.5, 2, 3], w: [2, 2, 3, 1] }, stepW: [0, 0.5, 0.8, 0.9, 1], rest: [3.5, 7], endRoot: 1, motifP: 0.4, color: [5], colorW: 0.5, first: 0.5, tail: 0.5, entry: 1, loose: 0.03, lowAt: 50, answer: 0.3, echo: { n: 3, beats: 0.75, fb: 0.5, pan: 0.5, voice: 'felt' } },
      pad: { level: 0.3, voices: 2, low: 47, wave: 'air', att: 5, rel: 3, det: 4, width: 0.7, p7: 0, p9: 0, cut: 900, pedal: true, open: true },
      kinds: [
        { id: 'empty', w: 3, lead: 0.45, pad: 0, high: 0.2 },
        { id: 'draft', w: 2, lead: 0.3, pad: 1, high: 0.3, vel: 0.9 },
        { id: 'steps', w: 2, lead: 0.6, pad: 0.6, high: 0.1 }
      ]
    }
  ];
  var TRACK = {};
  TRACKS.forEach(function (t) { TRACK[t.id] = t; });

  function planSection(C) {
    var T = C.track, r = C.rng, idx = C.secIndex, K, shift = null, ks, L = T.lead;
    if (idx === 0) K = T.kinds[0];
    else { ks = T.kinds.filter(function (k) { return k !== C.prevKind; }); K = wpick(r, ks, ks.map(function (k) { return k.w; })); }
    C.prevKind = K;
    if (idx > 0 && !C.away && T.shifts && r.chance(T.shiftP)) shift = wpick(r, T.shifts, T.shifts.map(function (s) { return s.w; }));
    C.away = !!shift;
    var mode = shift ? shift.mode : T.mode, semi = shift ? shift.semi : 0;
    var beatSec = 60 / (T.bpm * r.range(0.97, 1.03)), barSec = beatSec * T.meter;
    var rit = !!(T.rit && r.chance(T.rit)), extra = rit ? beatSec * (0.05 * 4 * T.meter * T.meter + 2) : 0;
    var bars = Math.max(2, Math.round(r.range(T.sec[0], T.sec[1]) / barSec));
    while (bars * barSec + extra > 88 && bars > 2) bars--;
    while (bars * barSec + extra < 41) bars++;
    var sec = { index: idx, kind: K, t0: C.t, bars: bars, beats: bars * T.meter, beatSec: beatSec, barSec: barSec, key: T.key + semi, mode: mode, scale: MODES[mode], penta: PENTA[mode], home: !shift };
    if (rit) { sec.ritFrom = sec.beats - 2 * T.meter; sec.ritK = 0.05; }
    sec.t1 = sec.t0 + secOf(sec, sec.beats) + (rit ? beatSec * 2 : 0);
    if (L) {
      var c = L.center + (K.reg || 0) - Math.round(semi * 7 / 12);
      sec.reg = { center: c, lo: c - L.span, hi: c + L.span, span: L.span };
      while (degMidi(sec, sec.reg.hi) > L.top) sec.reg.hi--;            /* never shrill */
    }
    sec.chords = progression(C, sec);
    return sec;
  }
  function writeSection(C) {
    var sec = planSection(C);
    C.track.gen(C, sec);
    C.queue.sort(function (a, b) { return a.t - b.t || a.n - b.n; });
    C.sections.push({
      index: sec.index, t0: sec.t0, t1: sec.t1, kind: sec.kind.id, key: sec.key, mode: sec.mode, bars: sec.bars,
      chords: sec.chords.map(function (ch) { return { t: sec.t0 + secOf(sec, ch.b0), name: ch.name }; })
    });
    if (!C.keepAll && C.sections.length > 6) C.sections.shift();       /* stay flat over a long session */
    C.t = sec.t1; C.secIndex++;
  }
  function Composer(track, seed, keepAll) {
    var C = {
      track: track, rng: OS.rng((((seed >>> 0) ^ OS.hash(track.id)) >>> 0) || 1), keepAll: !!keepAll,
      t: 0, secIndex: 0, prevKind: null, away: false, queue: [], seq: 0, count: {}, sections: [],
      motif: null, phraseStart: null, padPrev: null, padKey: null, rung: []
    };
    /* every event that starts before mt (seconds of music), in order; writes more music when it runs low */
    C.until = function (mt) {
      var q = C.queue, i = 0;
      while (C.t < mt + GEN_AHEAD) writeSection(C);
      while (i < q.length && q[i].t < mt) i++;
      return q.splice(0, i);
    };
    return C;
  }

  /* ================================================================
     3. Voices: one event becomes a few oscillators
     ================================================================ */
  /* A struck tone is a handful of sine partials, each with its own decay: fast at first, then a long tail, like a
     string. Columns: frequency ratio, level, decay as a share of the fundamental's, detune in cents, and 1 where the
     partial gets louder with a harder touch. dec is the seconds the fundamental needs to die away at middle C. */
  var STRING = [[1, 1, 1, -1, 0], [1, 0.3, 0.93, 2.2, 0], [2, 0.4, 0.6, 2.5, 1], [3, 0.2, 0.42, 5.5, 1], [4, 0.11, 0.3, 10, 1], [5, 0.06, 0.22, 15, 1], [6, 0.035, 0.17, 22, 1], [7, 0.02, 0.13, 30, 1]];
  var TONES = {
    piano: { level: 0.3, att: 0.006, knee: 0.42, kneeAt: 0.22, dec: 5.2, decPow: 0.5, decMin: 1.3, decMax: 9, rel: 0.32, tilt: 0.28, bright: 1, parts: STRING },
    felt: { level: 0.3, att: 0.016, knee: 0.5, kneeAt: 0.3, dec: 4.6, decPow: 0.5, decMin: 1.3, decMax: 8, rel: 0.4, tilt: 0.3, bright: 0.6, parts: STRING.slice(0, 6) },
    box: { level: 0.24, att: 0.002, knee: 0.5, kneeAt: 0.07, dec: 3.6, decPow: 0.4, decMin: 1.1, decMax: 3.6, rel: 0.3, tilt: 0.2, bright: 1, parts: [[1, 1, 1, 0, 0], [2, 0.22, 0.55, 3, 0], [3.01, 0.07, 0.35, 0, 1], [5.4, 0.07, 0.05, 0, 1], [8.93, 0.02, 0.03, 0, 1]] },
    glass: { level: 0.27, att: 0.03, knee: 0.62, kneeAt: 0.5, dec: 6.2, decPow: 0.4, decMin: 2.2, decMax: 9, rel: 0.5, tilt: 0.25, bright: 1, parts: [[1, 1, 1, -0.8, 0], [1, 0.25, 0.9, 1.8, 0], [2, 0.16, 0.6, 2, 1], [3, 0.05, 0.4, 0, 1], [4.02, 0.03, 0.3, 0, 1]] }
  };

  /* Web Audio adds up the connections of an input in an order that changes from run to run, and float addition
     depends on the order. A bus fed by three or more sounding sources therefore never renders the same samples twice.
     So nothing here is summed more than two at a time: plus() is a two-input adder, and a Mixer (below) is a fixed
     tree of them with a row of slots, one sounding source per slot. */
  function plus(ctx, a, b) {
    if (!a) return b;
    var g = ctx.createGain();
    a.connect(g); b.connect(g);
    return g;
  }
  function panner(ctx, pan) {
    var pn;
    if (!ctx.createStereoPanner) return ctx.createGain();
    pn = ctx.createStereoPanner(); pn.pan.value = clamp(pan || 0, -1, 1);
    return pn;
  }
  /* send a finished voice into a free slot of its bus, and forget it when it is over */
  function patch(P, bus, node, from, to, oscs) {
    node.connect(P.mix[bus].slot(from, to + 0.06));
    if (!P.live) return;
    oscs.forEach(function (o) { P.live.push([to, o]); });
    oscs[0].onended = function () { try { node.disconnect(); } catch (e) { /* gone with its player */ } };
  }
  function strike(P, bus, t, ev) {
    var ctx = P.rig.ctx, V = TONES[ev.v] || TONES.piano, f = mtof(ev.m + (ev.cents || 0) / 100), vel = clamp(ev.vel, 0.04, 1), ratio = 261.63 / f;
    var peak = V.level * Math.pow(vel, 1.4) * clamp(Math.pow(ratio, V.tilt), 0.5, 1.6);
    var dec = clamp(V.dec * Math.pow(ratio, V.decPow), V.decMin, V.decMax);
    var lift = V.bright * (0.45 + 0.95 * vel) * (ev.bright == null ? 1 : ev.bright);
    var spread = clamp(Math.sqrt(400 / f), 0.35, 1.4), acc = null, oscs = [], last = 0, i, p, pf, a, t1, tk, te, th, lv, end, osc, g, pn;
    for (i = 0; i < V.parts.length; i++) {
      p = V.parts[i];
      pf = f * p[0] * Math.pow(2, p[3] * spread / 1200);
      a = peak * p[1] * (p[4] ? lift : 1);
      if (pf > 7000 || a < 2e-5) continue;
      t1 = t + V.att;
      tk = t1 + Math.min(V.kneeAt, dec * p[2] * 0.3);
      te = Math.max(t + dec * p[2], tk + 0.08);
      osc = ctx.createOscillator(); g = ctx.createGain();
      osc.frequency.value = pf;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a, t1);
      g.gain.exponentialRampToValueAtTime(a * V.knee, tk);
      th = ev.dur != null ? Math.max(t + ev.dur, tk + 0.03) : Infinity;
      if (th < te - 0.06) {                               /* the damper comes down before the string has died away */
        lv = a * V.knee * Math.pow(FLOOR / V.knee, (th - tk) / (te - tk));
        g.gain.exponentialRampToValueAtTime(lv, th);
        g.gain.exponentialRampToValueAtTime(lv * 0.03, th + V.rel);
        end = th + V.rel + 0.03;
      } else {
        g.gain.exponentialRampToValueAtTime(a * FLOOR, te);
        end = te + 0.03;
      }
      g.gain.linearRampToValueAtTime(0, end);
      osc.connect(g);
      osc.start(t); osc.stop(end + 0.02);
      acc = plus(ctx, acc, g);
      if (end + 0.02 > last) { last = end + 0.02; oscs.unshift(osc); } else oscs.push(osc);     /* oscs[0] is the one that stops last */
    }
    if (!acc) return;
    pn = panner(ctx, ev.pan);
    acc.connect(pn);
    patch(P, bus, pn, t, last, oscs);
  }
  /* a pad voice: two copies of one soft wave, a few cents apart and on opposite sides, swelling in and letting go slowly */
  var SWELL = (function () { var n = 33, c = [], i, x; for (i = 0; i < n; i++) { x = Math.sin(Math.PI / 2 * i / (n - 1)); c.push(x * x); } return c; })();
  function swell(P, bus, t, ev) {
    var rig = P.rig, ctx = rig.ctx, f = mtof(ev.m), wave = rig.waves[ev.wave];
    var peak = 0.062 * ev.vel * clamp(Math.pow(220 / f, 0.4), 0.45, 1.7);
    var att = ev.att, off = t + Math.max(ev.dur, att + 0.25), end = off + ev.rel * 7.5;
    var curve = new Float32Array(SWELL.length), acc = null, oscs = [], i, side, osc, g, pn;
    for (i = 0; i < curve.length; i++) curve[i] = SWELL[i] * peak;
    for (side = -1; side <= 1; side += 2) {
      osc = ctx.createOscillator(); g = ctx.createGain(); pn = panner(ctx, (ev.pan || 0) + side * ev.width);
      if (wave) osc.setPeriodicWave(wave);
      osc.frequency.value = f; osc.detune.value = side * ev.det;
      g.gain.value = 0;
      g.gain.setValueCurveAtTime(curve, t, att);
      g.gain.setTargetAtTime(0, off, ev.rel);
      osc.connect(g); g.connect(pn);
      osc.start(t); osc.stop(end);
      acc = plus(ctx, acc, pn); oscs.push(osc);
    }
    patch(P, bus, acc, t, end, oscs);
  }
  /* a round bass: three sines and no edge */
  var BASS = [[1, 1, 1], [2, 0.3, 0.55], [3, 0.09, 0.3]];
  function pluck(P, bus, t, ev) {
    var ctx = P.rig.ctx, f = mtof(ev.m), peak = 0.1 * ev.vel, th = t + Math.max(ev.dur, 0.4), mid = t + 0.035 + Math.min(0.5, (th - t) * 0.5), acc = null, oscs = [], i, p, a, osc, g;
    for (i = 0; i < BASS.length; i++) {
      p = BASS[i]; a = peak * p[1];
      osc = ctx.createOscillator(); g = ctx.createGain();
      osc.frequency.value = f * p[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a, t + 0.035);
      g.gain.exponentialRampToValueAtTime(a * 0.6, mid);
      g.gain.exponentialRampToValueAtTime(a * 0.36 * p[2], th);
      g.gain.exponentialRampToValueAtTime(a * 0.007 * p[2], th + 0.45);
      g.gain.linearRampToValueAtTime(0, th + 0.48);
      osc.connect(g);
      osc.start(t); osc.stop(th + 0.5);
      acc = plus(ctx, acc, g); oscs.push(osc);
    }
    patch(P, bus, acc, t, th + 0.5, oscs);
  }
  var VOICE = { piano: strike, felt: strike, box: strike, glass: strike, pad: swell, bass: pluck };

  /* ================================================================
     4. Rig and player
     ================================================================ */
  function makeWaves(ctx) {
    function wave(h) {
      var re = new Float32Array(h.length + 1), im = new Float32Array(h.length + 1), i;
      for (i = 0; i < h.length; i++) im[i + 1] = h[i];
      return ctx.createPeriodicWave(re, im);
    }
    var warm = [], n;
    for (n = 1; n <= 12; n++) warm.push((n % 2 ? 1 : 0.55) / Math.pow(n, 1.7));
    return { warm: wave(warm), air: wave([1, 0.1, 0.18, 0.025, 0.05, 0.008, 0.015]) };
  }
  /* The room: 3.4 seconds of noise that fades and darkens, made once per sample rate from a fixed seed. */
  var ROOM = {};
  function impulse(ctx) {
    var sr = ctx.sampleRate, len = Math.floor(sr * 3.4), buf = ctx.createBuffer(2, len, sr), c, i;
    if (!ROOM[sr]) {
      var r = OS.rng('cutaway-room'), chans = [], cut = 1 - Math.exp(-6.2832 * 150 / sr);
      for (c = 0; c < 2; c++) {
        var d = new Float32Array(len), lp = 0, hp = 0, tt, a, env;
        for (i = 0; i < len; i++) {
          tt = i / sr;
          a = 1 - Math.exp(-6.2832 * (900 + 7600 * Math.exp(-tt / 0.6)) / sr);        /* the tail loses its top as it fades */
          lp += a * (r() * 2 - 1 - lp);
          hp += cut * (lp - hp);                                                      /* and never had much bottom */
          env = tt < 0.012 ? 0 : Math.min(1, (tt - 0.012) / 0.03) * Math.exp(-(tt - 0.012) / 0.46) * Math.min(1, (3.4 - tt) / 0.4);
          d[i] = (lp - hp) * env;
        }
        chans.push(d);
      }
      ROOM[sr] = chans;
    }
    for (c = 0; c < 2; c++) buf.getChannelData(c).set(ROOM[sr][c]);
    return buf;
  }
  /* The DynamicsCompressor of every browser adds its own make-up gain (they share the code). This is that sum, so it
     can be undone: below its threshold the limiter then changes nothing. */
  function makeup(threshold, knee, ratio) {
    var lin = db(threshold), kneeLin = db(threshold + knee), slope = 1 / ratio, lo = 0.1, hi = 10000, k = 5, i, full;
    function toDb(x) { return 20 * Math.log(x) / Math.LN10; }
    function curve(x) { return x < lin ? x : lin + (1 - Math.exp(-k * (x - lin))) / k; }
    function slopeAt(x) { var x2 = x * 1.001; return x < lin ? 1 : (toDb(curve(x2)) - toDb(curve(x))) / (toDb(x2) - toDb(x)); }
    for (i = 0; i < 15; i++) { if (slopeAt(kneeLin) < slope) hi = k; else lo = k; k = Math.sqrt(lo * hi); }
    full = 1 < kneeLin ? curve(1) : db(toDb(curve(kneeLin)) + slope * (0 - threshold - knee));
    return Math.pow(1 / full, 0.6);
  }
  var LIMIT = { threshold: -9, knee: 9, ratio: 12, attack: 0.004, release: 0.3 };

  /* A row of slots over a fixed tree of two-input adders. slot(from, to) gives the first slot that is silent again
     at `from` and keeps it until `to`; if every slot is taken, the one that frees first (never heard so far: the
     rows are far wider than the music is dense). */
  var SLOTS = { lead: 32, pad: 32, bass: 4 }, STATS = { crowded: 0 };
  function Mixer(ctx, size, out) {
    var row = [], free = [], all = [], level = [], next, i, g;
    for (i = 0; i < size; i++) { g = ctx.createGain(); row.push(g); level.push(g); all.push(g); free.push(-1); }
    while (level.length > 1) {
      next = [];
      for (i = 0; i < level.length; i += 2) { g = ctx.createGain(); level[i].connect(g); if (level[i + 1]) level[i + 1].connect(g); next.push(g); all.push(g); }
      level = next;
    }
    level[0].connect(out);
    return {
      nodes: all,
      slot: function (from, to) {
        var best = 0, i;
        for (i = 0; i < size; i++) { if (free[i] <= from) { best = i; break; } if (free[i] < free[best]) best = i; }
        if (free[best] > from) STATS.crowded++;
        free[best] = to;
        return row[best];
      }
    };
  }

  /* the shared signal chain on one context: players -> dry and room -> master gain -> soft limiter -> out */
  function Rig(ctx) {
    var rig = { ctx: ctx, waves: makeWaves(ctx) };
    var sum = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), back = ctx.createGain();
    var pre = ctx.createBiquadFilter(), post = ctx.createBiquadFilter(), room = ctx.createConvolver(), low = ctx.createBiquadFilter();
    var master = ctx.createGain(), comp = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    pre.type = 'highpass'; pre.frequency.value = 240; pre.Q.value = 0.6;            /* keep the low end out of the room */
    post.type = 'lowpass'; post.frequency.value = 5600; post.Q.value = 0.6;
    room.buffer = impulse(ctx);
    back.gain.value = REVERB;
    low.type = 'highpass'; low.frequency.value = 30; low.Q.value = 0.7;
    comp.threshold.value = LIMIT.threshold; comp.knee.value = LIMIT.knee; comp.ratio.value = LIMIT.ratio;
    comp.attack.value = LIMIT.attack; comp.release.value = LIMIT.release;
    trim.gain.value = 1 / makeup(LIMIT.threshold, LIMIT.knee, LIMIT.ratio);
    master.gain.value = 0;
    wet.connect(pre); pre.connect(room); room.connect(post); post.connect(back); back.connect(sum); dry.connect(sum);
    sum.connect(low); low.connect(master); master.connect(comp); comp.connect(trim); trim.connect(ctx.destination);
    rig.dry = dry; rig.wet = wet; rig.back = back; rig.master = master; rig.comp = comp;
    /* move the master toward a gain; only ever setTargetAtTime, so calls can follow each other at any moment */
    rig.level = function (g, at, tau) { master.gain.setTargetAtTime(g, at, tau); };
    return rig;
  }

  /* a composer bound to a rig: t0 is the context time at which the piece starts */
  function Player(rig, id, seed, t0, keepLog) {
    var ctx = rig.ctx, T = TRACK[id];
    var P = { rig: rig, id: id, track: T, t0: t0, cursor: 0, live: keepLog ? null : [], log: keepLog ? [] : null, bus: {}, out: {}, killAt: Infinity, dead: false };
    var fadeD = ctx.createGain(), fadeW = ctx.createGain(), nodes = [fadeD, fadeW], dry = {}, wet = {}, pair;
    P.mix = {};
    fadeD.connect(rig.dry); fadeW.connect(rig.wet);
    ['lead', 'pad', 'bass'].forEach(function (name) {
      var inp = name === 'pad' ? ctx.createBiquadFilter() : ctx.createGain(), d = ctx.createGain(), w = ctx.createGain();
      if (name === 'pad') { inp.type = 'lowpass'; inp.frequency.value = (T.pad && T.pad.cut) || 1200; inp.Q.value = 0.4; }
      d.gain.value = BUS * T.gain * DRY[name]; w.gain.value = BUS * T.gain * SEND[name] * T.wet;
      inp.connect(d); inp.connect(w);
      P.bus[name] = inp; P.mix[name] = Mixer(ctx, SLOTS[name], inp);
      dry[name] = d; wet[name] = w;
      nodes.push(inp, d, w); nodes = nodes.concat(P.mix[name].nodes);
      P.out[name] = [d, w];
    });
    pair = plus(ctx, dry.lead, dry.pad); pair.connect(fadeD); dry.bass.connect(fadeD);         /* two at a time, here too */
    nodes.push(pair);
    pair = plus(ctx, wet.lead, wet.pad); pair.connect(fadeW); wet.bass.connect(fadeW);
    nodes.push(pair);
    P.composer = Composer(T, seed, keepLog);
    /* hand every event that starts before a context time to the audio clock */
    P.schedule = function (until) {
      var evs = P.composer.until(until - P.t0), i, ev;
      for (i = 0; i < evs.length; i++) {
        ev = evs[i];
        if (ev.ctl) { if (ev.ctl === 'cut') P.bus.pad.frequency.setTargetAtTime(ev.value, P.t0 + ev.t, ev.tau); continue; }
        VOICE[ev.v](P, ev.bus, P.t0 + ev.t, ev);
        if (P.log) P.log.push(ev);
      }
      P.cursor = until - P.t0;
      return evs.length;
    };
    P.fadeIn = function (at, secs) {
      fadeD.gain.value = 0; fadeW.gain.value = 0;
      fadeD.gain.setTargetAtTime(1, at, secs / 3.2); fadeW.gain.setTargetAtTime(1, at, secs / 3.2);
    };
    P.fadeOut = function (at, secs) {
      fadeD.gain.setTargetAtTime(0, at, secs / 4); fadeW.gain.setTargetAtTime(0, at, secs / 4);
      P.killAt = at + secs + 0.8;
    };
    P.prune = function (now) { if (P.live) P.live = P.live.filter(function (x) { return x[0] > now; }); };
    P.kill = function () {
      if (P.dead) return;
      P.dead = true;
      (P.live || []).forEach(function (x) { try { x[1].stop(); } catch (e) { /* already over */ } });
      nodes.forEach(function (n) { try { n.disconnect(); } catch (e) { /* gone */ } });
      P.live = [];
    };
    return P;
  }

  /* Render one track without a sound card. The harness uses this to measure what it cannot hear. The promise carries
     the context so a caller can watch context.currentTime. */
  M.render = function (id, o) {
    o = o || {};
    var OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext, T = TRACK[id];
    if (!OAC || !T) return Promise.reject(new Error(T ? 'No OfflineAudioContext here' : 'Unknown track ' + id));
    var sr = o.sampleRate || 48000, secs = o.seconds || 40, ctx = new OAC(2, Math.ceil(sr * secs), sr), rig = Rig(ctx), p, out;
    rig.master.gain.value = gainFor(o.volume == null ? DEFAULT_VOL : o.volume);
    if (o.reverb != null) rig.back.gain.value = REVERB * o.reverb;
    p = Player(rig, id, o.seed == null ? 1 : o.seed, o.start == null ? 0.05 : o.start, true);
    if (o.solo) Object.keys(p.out).forEach(function (k) { if (k !== o.solo) { p.out[k][0].gain.value = 0; p.out[k][1].gain.value = 0; } });      /* one bus alone, to weigh the balance */
    if (o.events) p.composer.until = function () { var e = o.events; o.events = []; return e; };      /* a given list of events instead of a composition */
    p.schedule(secs);
    out = ctx.startRendering().then(function (buffer) {
      return { buffer: buffer, events: p.log, sections: p.composer.sections, counts: p.composer.count, track: T, seconds: secs, sampleRate: sr, start: p.t0 };
    });
    out.context = ctx;
    return out;
  };
  /* the events alone, for statistics */
  M.compose = function (id, seed, seconds) {
    var C = Composer(TRACK[id], seed == null ? 1 : seed, true), events = C.until(seconds);
    return { events: events, sections: C.sections, counts: C.count };
  };
  M.engine = { TRACKS: TRACKS, TONES: TONES, Rig: Rig, Player: Player, Composer: Composer, gainFor: gainFor, makeup: makeup, LIMIT: LIMIT, DEFAULT_VOL: DEFAULT_VOL, MASTER_DB: MASTER_DB, STATS: STATS };

  /* ================================================================
     5. Transport: the one live context
     ================================================================ */
  var saved = (OS.store && OS.store.get('music', null)) || {};
  var S = {
    trackId: TRACK[saved.track] ? saved.track : TRACKS[0].id,
    volume: typeof saved.volume === 'number' && isFinite(saved.volume) ? clamp(saved.volume, 0, 1) : DEFAULT_VOL,
    on: false,                    /* the listener wants music */
    blocked: false,               /* wanted, but the browser has not let the context run */
    resume: saved.on === true,    /* it was on at the last visit: the first click on the page brings it back */
    played: false,
    none: false                   /* no Web Audio in this browser */
  };
  var A = null;                   /* { ctx, rig, cur, old[], timer, ... } once a click has created the context */
  var armed = false, saveTimer = 0, seedN = 0;

  function save() {
    if (OS.store) OS.store.set('music', { track: S.trackId, volume: Math.round(S.volume * 100) / 100, on: S.on || S.resume });
  }
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); }
  function waiting() { return S.blocked || (S.resume && !S.on); }
  M.state = function () { return { playing: S.on && !S.blocked, trackId: S.trackId, volume: S.volume, waiting: waiting() }; };
  M.tracks = function () { return TRACKS.map(function (t) { return { id: t.id, name: t.name, mood: t.mood }; }); };
  function changed() {
    paint();
    if (OS.bus) OS.bus.emit('music:changed', M.state());
  }
  function liveSeed() { return ((Date.now() % 2147483647) ^ Math.floor(Math.random() * 2147483647) ^ (++seedN * 2654435761)) >>> 0; }

  function audio() {
    if (A) return A;
    var AC = root.AudioContext || root.webkitAudioContext, ctx;
    if (!AC) return null;
    try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
    A = { ctx: ctx, rig: Rig(ctx), cur: null, old: [], timer: 0, wakeN: 0, wakeTimer: 0, sleepTimer: 0, sleeping: false, hidden: false, slept: false, pruneAt: 0 };
    ctx.onstatechange = function () {
      if (ctx.state === 'running') { if (S.on && !A.sleeping) begin(); }
      else if (S.on && !S.blocked && !A.sleeping && !(doc && doc.hidden)) refused();       /* stopped behind our back, a phone call for example */
    };
    return A;
  }
  /* A start that the browser did not allow. Nothing plays until a click; say so and wait for one. */
  function refused() {
    if (!S.on || S.blocked) return;
    S.blocked = true;
    stopTicker();
    arm();
    changed();
  }
  function arm() {
    if (armed || !doc) return;
    armed = true;
    doc.addEventListener('click', firstClick, true);
  }
  function disarm() {
    if (!armed) return;
    armed = false;
    doc.removeEventListener('click', firstClick, true);
  }
  /* the first click anywhere on the page, when music is wanted but not running yet. The control's own buttons handle themselves. */
  function firstClick(e) {
    if (!waiting()) { disarm(); return; }
    if (e.target && e.target.closest && e.target.closest('.mu-root, .mu-layer, .mu-hint')) return;
    M.play();
  }

  function startTicker() { if (!A.timer) A.timer = setInterval(tick, TICK_MS); }
  function stopTicker() { if (A && A.timer) { clearInterval(A.timer); A.timer = 0; } }
  function tick() {
    if (!A || !S.on || S.blocked || A.ctx.state !== 'running') return;
    var now = A.ctx.currentTime, p = A.cur, i, late;
    if (p) {
      late = now + 0.05 - (p.t0 + p.cursor);
      if (p.cursor > 0 && late > 0) p.t0 += late + 0.05;        /* the page stalled: slide the piece later instead of bunching notes up */
      p.schedule(now + LOOKAHEAD);
    }
    for (i = A.old.length - 1; i >= 0; i--) if (now >= A.old[i].killAt) { A.old[i].kill(); A.old.splice(i, 1); }
    if (now > A.pruneAt) { A.pruneAt = now + 5; if (p) p.prune(now); }
  }
  function switchTo(id, hard) {
    var now = A.ctx.currentTime, old = A.cur, p;
    if (old) { if (hard) old.kill(); else { old.fadeOut(now, XFADE); A.old.push(old); } }
    p = Player(A.rig, id, liveSeed(), now + (old && !hard ? 0.7 : 0.15));
    if (old && !hard) p.fadeIn(now, XFADE);
    A.cur = p;
  }
  function begin() {
    if (!S.on || !A) return;
    var was = S.blocked, now = A.ctx.currentTime;
    S.blocked = false; S.played = true;
    disarm();
    if (!A.cur || A.cur.id !== S.trackId) switchTo(S.trackId, !A.cur || A.slept);
    A.slept = false;
    A.rig.level(gainFor(S.volume), now, 0.12);
    startTicker(); tick();
    if (was) changed();
  }
  /* ask the context to run. Only a click (or a key) makes the browser say yes the first time. */
  function wake() {
    var ctx = A.ctx, token = ++A.wakeN, p;
    A.sleeping = false;
    clearTimeout(A.sleepTimer); clearTimeout(A.wakeTimer);
    if (ctx.state === 'running') { begin(); return; }
    try { p = ctx.resume(); } catch (e) { refused(); return; }
    if (p && p.then) p.then(function () { if (token !== A.wakeN) return; if (ctx.state === 'running') begin(); else refused(); }, function () { if (token === A.wakeN) refused(); });
    A.wakeTimer = setTimeout(function () { if (token !== A.wakeN || !S.on) return; if (ctx.state === 'running') begin(); else refused(); }, 700);
  }
  /* fade out fast, then stop the audio clock so nothing is computed while silent */
  function sleep() {
    if (!A) return;
    var ctx = A.ctx;
    A.wakeN++; clearTimeout(A.wakeTimer); clearTimeout(A.sleepTimer);
    stopTicker();
    if (ctx.state !== 'running') return;
    A.sleeping = true; A.slept = true;
    A.rig.level(0, ctx.currentTime, 0.05);
    A.sleepTimer = setTimeout(function () { if (A.sleeping) { try { ctx.suspend(); } catch (e) { /* closed */ } } }, 280);
  }

  M.play = function (id) {
    if (id != null && TRACK[id]) S.trackId = id;
    S.on = true; S.resume = false;
    save();
    if (!audio()) { S.on = false; S.none = true; save(); changed(); return M.state(); }
    if (A.slept && A.cur && A.cur.id === S.trackId) A.slept = false;        /* same piece: carry on where it stopped */
    wake();
    changed();
    return M.state();
  };
  M.pause = function () {
    S.on = false; S.blocked = false; S.resume = false;
    save(); disarm(); sleep();
    changed();
    return M.state();
  };
  M.toggle = function () { return S.on && !S.blocked ? M.pause() : M.play(); };
  function step(dir) {
    var i = TRACKS.indexOf(TRACK[S.trackId]), id = TRACKS[(i + dir + TRACKS.length) % TRACKS.length].id;
    if (S.on) return M.play(id);
    S.trackId = id; save(); changed();           /* not playing: only move the selection */
    return M.state();
  }
  M.next = function () { return step(1); };
  M.prev = function () { return step(-1); };
  M.setVolume = function (v) {
    S.volume = clamp(+v || 0, 0, 1);
    if (A && S.on && !S.blocked && !A.sleeping && A.ctx.state === 'running') A.rig.level(gainFor(S.volume), A.ctx.currentTime, 0.04);
    saveSoon(); changed();
    return M.state();
  };

  if (doc) {
    doc.addEventListener('visibilitychange', function () {
      if (!A) return;
      if (doc.hidden) { if (S.on && !S.blocked) { A.hidden = true; sleep(); A.slept = false; } }
      else if (A.hidden) { A.hidden = false; if (S.on) wake(); }
    });
    if (S.resume) arm();
  }

  /* ================================================================
     6. The control: a note button and a small popover
     ================================================================ */
  var ICON = {
    note: '<path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
    play: '<path d="M7.5 4.5v15L19 12 7.5 4.5z"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14"/>',
    prev: '<path d="M18.5 5.5v13l-9-6.5 9-6.5z"/><path d="M5.5 5.5v13"/>',
    next: '<path d="M5.5 5.5v13l9-6.5-9-6.5z"/><path d="M18.5 5.5v13"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function ico(name, size) {
    var s = size || 16;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }
  function esc(s) { return OS.esc ? OS.esc(s) : String(s).replace(/[&<>"']/g, ''); }
  function sheet() { try { return root.matchMedia('(max-width: 560px)').matches; } catch (e) { return false; } }

  var U = { root: null, btn: null, layer: null, pop: null, hint: null, open: false, keys: true, back: null };

  function buildButton() {
    U.root = doc.createElement('span');
    U.root.className = 'mu-root';
    U.btn = doc.createElement('button');
    U.btn.type = 'button';
    U.btn.setAttribute('aria-haspopup', 'dialog');
    U.btn.setAttribute('aria-expanded', 'false');
    U.btn.innerHTML = ico('note', 18) + '<i class="mu-dot" aria-hidden="true"></i>';
    U.btn.addEventListener('click', function () {
      if (U.open) closePop(true);
      else if (waiting()) M.play();                 /* in this state the button says "Click to turn music on", so it does that */
      else openPop();
    });
    U.root.appendChild(U.btn);
    /* shown under the bar after the browser refused a start: one button that starts the music, one that drops the wish */
    U.hint = doc.createElement('div');
    U.hint.className = 'mu-hint';
    U.hint.hidden = true;
    U.hint.setAttribute('role', 'status');
    U.hint.innerHTML = '<button type="button" class="mu-hint__go">' + ico('note', 14) + '<span>Click to turn music on</span></button>'
      + '<button type="button" class="mu-hint__no" aria-label="Leave the music off" title="Leave the music off">' + ico('close', 14) + '</button>';
    U.hint.querySelector('.mu-hint__go').addEventListener('click', function () { M.play(); });
    U.hint.querySelector('.mu-hint__no').addEventListener('click', function () { M.pause(); });
    doc.addEventListener('keydown', onKey, true);
    doc.addEventListener('pointerdown', onOutside, true);
    doc.addEventListener('focusin', onFocus, true);
    root.addEventListener('resize', place);
    if (OS.bus) OS.bus.on('overlay:opened', function () { closePop(false); });
  }
  function buildPop() {
    var h = '<div class="mu-scrim"></div><section class="mu-pop panel" id="mu-pop" role="dialog" aria-label="Music">';
    h += '<header class="mu-head"><span class="kicker">Music</span><span class="mu-status kicker" aria-live="polite"></span>'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm mu-close" data-mu="close" aria-label="Close the music controls">' + ico('close', 16) + '</button></header>';
    h += '<div class="mu-now"><span class="mu-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
      + '<div class="mu-now__t"><b class="mu-now__name display"></b><span class="mu-now__mood"></span></div></div>';
    h += '<div class="mu-transport">'
      + '<button type="button" class="btn btn--icon mu-skip" data-mu="prev" aria-label="Previous track" title="Previous track">' + ico('prev', 16) + '</button>'
      + '<button type="button" class="btn mu-play" data-mu="toggle"></button>'
      + '<button type="button" class="btn btn--icon mu-skip" data-mu="next" aria-label="Next track" title="Next track (N)">' + ico('next', 16) + '</button></div>';
    h += '<p class="mu-wait" role="status" hidden>Click to turn music on</p>';
    h += '<div class="mu-rule"><span class="kicker">Tracks</span><span class="kicker num">' + TRACKS.length + '</span></div>';
    h += '<div class="mu-list scroll" role="group" aria-label="Tracks">' + TRACKS.map(function (t, i) {
      return '<button type="button" class="mu-track" data-mu="track" data-id="' + esc(t.id) + '" aria-pressed="false">'
        + '<span class="mu-track__n num">' + (i < 9 ? '0' : '') + (i + 1) + '</span>'
        + '<span class="mu-track__t"><b>' + esc(t.name) + '</b><span>' + esc(t.mood) + '</span></span>'
        + '<span class="mu-track__on">' + ico('check', 16) + '</span></button>';
    }).join('') + '</div>';
    h += '<label class="mu-vol"><span class="kicker">Volume</span><input type="range" class="mu-vol__range" min="0" max="100" step="1" aria-label="Music volume"><output class="mu-vol__val num"></output></label>';
    h += '<p class="mu-note">Generated live in your browser, never the same twice.</p>';
    /* Sound effects (js/ui/sfx.js) are switched here too, so that everything audible has one place. The row is left
       out when that module is not loaded. It comes after the volume row: the code above and paint() find the music
       slider as the first .mu-vol__range in the popover. */
    if (OS.Sfx && OS.Sfx.setEnabled) {
      h += '<div class="mu-sfx" role="group" aria-label="Sound effects"><span class="kicker">Sounds</span>'
        + '<button type="button" class="mu-switch" role="switch" aria-checked="false" aria-label="Sounds" data-mu="sfx"><i aria-hidden="true"></i></button>'
        + '<input type="range" class="mu-vol__range mu-sfx__range" min="0" max="100" step="1" aria-label="Sound level">'
        + '<output class="mu-vol__val mu-sfx__val num"></output></div>'
        + '<p class="mu-note mu-sfx__note"></p>';
    }
    if (OS.Voice && OS.Voice.chooser) h += '<div class="mu-voice"></div>';     // simple or natural voices (js/ui/voice-natural.js)
    if (U.keys) h += '<p class="mu-keys"><kbd>M</kbd><span>play or pause</span><kbd>N</kbd><span>next track</span></p>';
    h += '</section>';
    U.layer = doc.createElement('div');
    U.layer.className = 'mu-layer';
    U.layer.hidden = true;
    U.layer.innerHTML = h;
    if (OS.Voice && OS.Voice.chooser) OS.Voice.chooser(U.layer.querySelector('.mu-voice'));
    U.pop = U.layer.querySelector('.mu-pop'); U.scrim = U.layer.querySelector('.mu-scrim');
    U.pop.hidden = U.scrim.hidden = true;
    U.layer.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-mu]') : null, a;
      if (!t) return;
      a = t.getAttribute('data-mu');
      if (a === 'close') closePop(true);
      else if (a === 'toggle') M.toggle();
      else if (a === 'prev') M.prev();
      else if (a === 'next') M.next();
      else if (a === 'track') M.play(t.getAttribute('data-id'));
      else if (a === 'sfx' && OS.Sfx) { OS.Sfx.setEnabled(!OS.Sfx.enabled()); sfxSample(); }
    });
    U.layer.querySelector('.mu-vol__range').addEventListener('input', function (e) { M.setVolume(+e.target.value / 100); });
    if (U.layer.querySelector('.mu-sfx__range')) {
      U.layer.querySelector('.mu-sfx__range').addEventListener('input', function (e) { OS.Sfx.setVolume(+e.target.value / 100); });
      U.layer.querySelector('.mu-sfx__range').addEventListener('change', sfxSample);
    }
    /* keys used in here stay in here: the arrows move through the tracks or the slider, not the camera */
    U.pop.addEventListener('keydown', function (e) {
      var k = e.key, items, i;
      if (k !== 'ArrowDown' && k !== 'ArrowUp' && k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'Home' && k !== 'End' && k !== ' ' && k !== 'Enter') return;
      e.stopPropagation();
      if (!e.target.classList || !e.target.classList.contains('mu-track') || k === ' ' || k === 'Enter' || k === 'ArrowLeft' || k === 'ArrowRight') return;
      items = Array.prototype.slice.call(U.pop.querySelectorAll('.mu-track'));
      i = items.indexOf(e.target);
      i = k === 'Home' ? 0 : k === 'End' ? items.length - 1 : (i + (k === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[i].focus();
      e.preventDefault();
    });
  }

  /* opening and shutting glide where js/ui/glide.js is loaded */
  function glide(el, on, o) {
    o = o || {};
    if (OS.Glide) { OS.Glide.show(el, on, o); return; }
    el.hidden = !on; if (on && o.fill) o.fill(); if (o.done) o.done();
  }
  function openPop() {
    if (U.open || !U.root) return;
    if (!U.layer) buildPop();
    if (U.layer.parentNode !== doc.body) doc.body.appendChild(U.layer);
    U.back = doc.activeElement;
    U.open = true;
    U.layer.hidden = false;
    U.btn.setAttribute('aria-expanded', 'true');
    glide(U.scrim, true, { fade: true });
    glide(U.pop, true, { fill: function () {
      paint(); place();
      try { U.pop.querySelector('.mu-play').focus({ preventScroll: true }); } catch (e) { /* no focus */ }
    } });
  }
  function closePop(refocus) {
    if (!U.open) return;
    U.open = false;
    glide(U.scrim, false, { fade: true });
    glide(U.pop, false, { done: function () { if (!U.open) U.layer.hidden = true; } });
    U.btn.setAttribute('aria-expanded', 'false');
    if (refocus) { try { U.btn.focus({ preventScroll: true }); } catch (e) { /* gone */ } }
    paint();
  }
  /* under the bar the button sits in, right edges aligned; above it when there is no room below; a sheet on phones (CSS) */
  function place() {
    if (!U.root) return;
    var host = ((U.root.closest && U.root.closest('.panel')) || U.btn).getBoundingClientRect(), W = root.innerWidth, H = root.innerHeight, pad = 8, gap = 6, st, w, below, above, up;
    if (U.hint && !U.hint.hidden) {                    /* on a phone the stylesheet places it, full width */
      U.hint.style.top = sheet() ? '' : Math.round(host.bottom + gap) + 'px';
      U.hint.style.right = sheet() ? '' : Math.round(Math.max(pad, W - host.right)) + 'px';
    }
    if (!U.open) return;
    st = U.pop.style;
    if (sheet()) { st.left = st.top = st.bottom = st.width = st.maxHeight = ''; U.pop.removeAttribute('data-side'); return; }
    w = Math.min(304, W - 2 * pad);
    below = H - host.bottom - gap - pad; above = host.top - gap - pad;
    up = below < 300 && above > below;
    st.width = w + 'px';
    st.left = Math.round(clamp(host.right - w, pad, Math.max(pad, W - w - pad))) + 'px';
    st.top = up ? '' : Math.round(host.bottom + gap) + 'px';
    st.bottom = up ? Math.round(H - host.top + gap) + 'px' : '';
    st.maxHeight = Math.max(140, up ? above : below) + 'px';
    U.pop.setAttribute('data-side', up ? 'up' : 'down');
  }
  function onKey(e) {
    if (!U.open || e.key !== 'Escape') return;
    e.preventDefault(); e.stopPropagation();
    closePop(true);
  }
  function onOutside(e) {
    if (!U.open) return;
    var t = e.target;
    if (U.pop.contains(t) || U.root.contains(t)) return;
    closePop(false);
  }
  function onFocus(e) {
    if (!U.open || sheet()) return;
    var t = e.target;
    if (t === doc.body || U.layer.contains(t) || U.root.contains(t)) return;
    closePop(false);
  }

  function paint() {
    if (!U.root) return;
    var st = S.on && !S.blocked ? 'on' : waiting() ? 'wait' : 'off', T = TRACK[S.trackId], pct = Math.round(S.volume * 100), q, i, hint;
    U.root.setAttribute('data-state', st);
    U.btn.setAttribute('aria-label', st === 'on' ? 'Music is on: ' + T.name + '. Open the music controls' : st === 'wait' ? 'Click to turn music on' : S.none ? 'Music is not available in this browser' : 'Music is off. Open the music controls');
    U.btn.title = st === 'wait' ? 'Click to turn music on' : 'Music' + (U.keys ? ' (M)' : '');
    hint = S.blocked && !U.open;
    if (hint !== !!U.hintOn) {
      U.hintOn = hint;
      glide(U.hint, hint, { fill: function () { if (U.hint.parentNode !== doc.body) doc.body.appendChild(U.hint); place(); } });
    }
    if (!U.layer) return;
    U.layer.setAttribute('data-state', st);
    U.layer.querySelector('.mu-status').textContent = st === 'on' ? 'Playing' : st === 'wait' ? 'Waiting' : S.none ? 'Not available' : S.played ? 'Paused' : 'Off';
    U.layer.querySelector('.mu-now__name').textContent = T.name;
    U.layer.querySelector('.mu-now__mood').textContent = T.mood;
    q = U.layer.querySelector('.mu-play');
    q.className = 'btn mu-play' + (st === 'on' ? '' : ' btn--primary');
    q.innerHTML = ico(st === 'on' ? 'pause' : 'play', 16) + '<span>' + (st === 'on' ? 'Pause' : 'Play') + '</span>';
    q.setAttribute('aria-label', st === 'on' ? 'Pause the music' : 'Play ' + T.name);
    q.disabled = S.none;
    glide(U.layer.querySelector('.mu-wait'), st === 'wait');
    q = U.layer.querySelectorAll('.mu-track');
    for (i = 0; i < q.length; i++) {
      q[i].setAttribute('aria-pressed', q[i].getAttribute('data-id') === S.trackId ? 'true' : 'false');
      q[i].disabled = S.none;
    }
    q = U.layer.querySelector('.mu-vol__range');
    if (+q.value !== pct) q.value = pct;
    q.style.setProperty('--mu-vol', pct + '%');
    q.setAttribute('aria-valuetext', pct + ' percent');
    U.layer.querySelector('.mu-vol__val').textContent = pct;
    paintSfx();
  }
  /* the Sounds row: on or off, the level, and one line that says what it covers (or why it cannot be had) */
  function paintSfx() {
    var row = U.layer && U.layer.querySelector('.mu-sfx'), st, pct, q;
    if (!row || !OS.Sfx) return;
    st = OS.Sfx.state(); pct = Math.round(st.volume * 100);
    row.setAttribute('data-on', st.on && st.available !== false ? '1' : '0');
    q = row.querySelector('.mu-switch');
    q.setAttribute('aria-checked', st.on && st.available !== false ? 'true' : 'false');
    q.title = st.on ? 'Turn sounds off' : 'Turn sounds on';
    q.disabled = st.available === false;
    q = row.querySelector('.mu-sfx__range');
    if (+q.value !== pct) q.value = pct;
    q.style.setProperty('--mu-vol', pct + '%');
    q.setAttribute('aria-valuetext', pct + ' percent');
    q.disabled = !st.on || st.available === false;
    row.querySelector('.mu-sfx__val').textContent = st.on && st.available !== false ? pct : 'Off';
    U.layer.querySelector('.mu-sfx__note').textContent = st.available === false ? 'Sounds are not available in this browser.' : 'Footsteps, voices nearby, clicks.';
  }
  /* one soft note at the level just chosen, so the switch and the slider can be judged by ear */
  function sfxSample() { if (OS.Sfx && OS.Sfx.enabled()) OS.Sfx.play('select', { level: 4 }); }
  if (OS.bus) OS.bus.on('sfx:changed', paintSfx);

  /* Put the control into a container (the top bar). Options: ghost (borderless button; default: on inside a HUD bar),
     keys (show the M and N hints; default on). Calling it again moves the same control. */
  M.mount = function (container, o) {
    if (!doc || !container) return null;
    o = o || {};
    if (!U.root) buildButton();
    if (o.keys != null) U.keys = !!o.keys;
    var ghost = o.ghost != null ? !!o.ghost : !!(container.closest && container.closest('.hud-bar'));
    U.btn.className = 'btn btn--icon mu-btn' + (ghost ? ' btn--ghost' : '');
    container.appendChild(U.root);
    paint();
    return { el: U.root, open: openPop, close: function () { closePop(false); } };
  };
  /* for the harness: open or close the popover without a click, and show a state without sound */
  M.ui = {
    open: openPop,
    close: function () { closePop(false); },
    isOpen: function () { return U.open; },
    place: place,
    pretend: function (st) { var k; for (k in st) S[k] = st[k]; changed(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
