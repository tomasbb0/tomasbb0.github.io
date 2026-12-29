/* Cutaway: sound effects and ambience, synthesized live in the browser with the Web Audio API. No audio files, no libraries.

   OS.Sfx.enabled()   setEnabled(bool)   setVolume(0..1)   state() -> { on, volume, running, available }
   OS.Sfx.heard() -> [{ id, kind: 'talk'|'type'|'walk', level, pan }]   meter() -> peak of the output right now (both for checking)
   OS.Sfx.render(name, opts) -> Promise of an offline render, for measuring (section 5)
   OS.Sfx.play(name, opts)   'step' { surface: 'soft'|'hard', foot, gain, pan }   'jump'   'land' { strength 0..1, surface }
                             'select' { level 0..5, outside }   'chime'   'rank'   'key' { kind: 'letter'|'space'|'enter' }
                             returns the seconds the sound lasts, 0 when nothing sounds
   OS.Sfx.mumble({ voice: 'f'|'m', seed, dur, gain, pan })   speech nobody can understand; returns the seconds it lasts,
                             also when it cannot sound, so a caller can time a talk bubble with it. A new call for the
                             same seed replaces the old one. hush() ends all of it.
   Emits 'sfx:changed' on OS.bus with state(). Saves { on, vol } under the OS.store key 'sfx'. On by default.

   How it is built:
   1. Kit. The signal chain on one BaseAudioContext: a world bus (steps, wind, the people nearby) that is only open
      while the player walks, a direct bus (the select tone, chimes, what other modules ask for), a small room,
      the master gain and a soft limiter. The same kit runs on the live AudioContext and on an OfflineAudioContext
      (OS.Sfx.render, used by tools/harness-sfx.html to measure what nobody can listen to from there).
   2. Recipes. Every sound is a few lines that schedule oscillators and bursts of noise on a kit.
   3. Tracker. Once a frame it reads where the player is and who is near, and turns that into footfalls (in step
      with the avatar's legs), a take-off,
      a landing, wind, and up to four people heard by distance and direction.
   4. The live engine. One context of its own, created and resumed only inside a user gesture (a pointerdown, the
      pointerup of a touch, a keydown), suspended while the page is hidden or sounds are off.

   Every sound here is made from scratch for this page; none imitates the audio of an existing game. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var doc = root.document || null;
  var X = (OS.Sfx = OS.Sfx || {});

  var DEFAULT_VOL = 0.6;    /* where the level slider starts */
  var MASTER_DB = -13;      /* master level at that volume: the loudest effect then peaks near -14 dBFS (see LEVEL) */
  var SWING = 3.4;          /* radians the player's legs swing per metre walked (js/camera.js): half a turn, 0.92 m, is one footfall */
  var RADIUS = 7.5;         /* people further away than this are not heard */
  var NEAR = 1.2;           /* closer than this nobody gets any louder */
  var MAX_SRC = 4;          /* people heard at once */
  var MAX_TYPE = 3;         /* of which typists, so that a voice or a walker nearby always finds a place */
  var AHEAD = 0.14;         /* seconds of ambience handed to the audio clock ahead of the frame */
  var SCAN = 0.2;           /* how often the people nearby are chosen again */
  var ROOM = { world: 0.2, ui: 0.1, back: 1 };      /* how much of each bus goes through the room, and how much comes back */
  var PI = Math.PI, TAU = 6.2832;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function db(d) { return Math.pow(10, d / 20); }
  function gainFor(v) { return db(MASTER_DB) * Math.pow(clamp(v, 0, 1) / DEFAULT_VOL, 2); }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  /* seeded random numbers from the shared helper; a plain fallback keeps this file alive if it is ever loaded alone */
  function mkrng(seed) {
    if (OS.rng) return OS.rng(seed);
    var r = function () { return Math.random(); };
    r.range = function (lo, hi) { return lo + Math.random() * (hi - lo); };
    return r;
  }

  /* ================================================================
     1. Kit: buffers and the signal chain on one context
     ================================================================ */
  /* Two seconds of white noise per sample rate, from a fixed seed. Steps, key clicks, wind and breath all read it,
     each from its own place, so one buffer is enough. */
  var NOISE = {}, KEYS = {}, ROOMS = {};
  function noiseData(sr) {
    if (!NOISE[sr]) {
      var n = Math.floor(sr * 2), d = new Float32Array(n), r = mkrng('cutaway-sfx-noise'), i;
      for (i = 0; i < n; i++) d[i] = r() * 2 - 1;
      NOISE[sr] = d;
    }
    return NOISE[sr];
  }
  /* Ten key strokes, computed once: seven letter keys, two space bars and a return key. A typist plays several a
     second, so a stroke is one ready buffer and a gain instead of a handful of filters each time. A stroke is the cap
     reaching the plate (a few high modes that die in milliseconds), the case answering (lower, a little longer) and
     the touch itself (a breath of dulled noise). */
  function keyBank(sr) {
    if (KEYS[sr]) return KEYS[sr];
    var r = mkrng('cutaway-sfx-keys'), bank = [], v, i, m, n, d, kind, modes, t, x, lp, peak;
    for (v = 0; v < 10; v++) {
      kind = v < 7 ? 0 : v < 9 ? 1 : 2;
      n = Math.floor(sr * (kind ? 0.11 : 0.07)); d = new Float32Array(n); modes = []; lp = 0; peak = 0;
      for (i = 0; i < 3; i++) modes.push([r.range(2100, 4600) * (kind ? 0.8 : 1), r.range(0.0025, 0.005), r.range(0.1, 0.24), r() * TAU]);
      for (i = 0; i < 3; i++) modes.push([r.range(260, 980) * (kind === 1 ? 0.62 : kind === 2 ? 0.8 : 1), r.range(0.008, 0.018) * (kind ? 1.5 : 1), r.range(0.4, 0.9), r() * TAU]);
      for (i = 0; i < n; i++) {
        t = i / sr; x = 0;
        for (m = 0; m < modes.length; m++) x += modes[m][2] * Math.exp(-t / modes[m][1]) * Math.sin(TAU * modes[m][0] * t + modes[m][3]);
        lp += 0.35 * ((r() * 2 - 1) * Math.exp(-t / 0.0022) - lp);
        d[i] = (x + lp * 0.8) * Math.min(1, t / 0.0006) * Math.min(1, (n - i) / (sr * 0.005));       /* faded at both ends, so no edge of its own */
        if (Math.abs(d[i]) > peak) peak = Math.abs(d[i]);
      }
      for (i = 0; i < n; i++) d[i] /= peak || 1;
      bank.push(d);
    }
    KEYS[sr] = bank;
    return bank;
  }
  /* The room: half a second of noise that fades and darkens, as an office with carpet and ceiling tiles does.
     A little of it under every sound puts steps and voices in a place instead of inside the listener's head. */
  function impulse(ctx) {
    var sr = ctx.sampleRate, len = Math.floor(sr * 0.5), buf = ctx.createBuffer(2, len, sr), c, i;
    if (!ROOMS[sr]) {
      var r = mkrng('cutaway-sfx-room'), chans = [];
      for (c = 0; c < 2; c++) {
        var d = new Float32Array(len), lp = 0, t, a;
        for (i = 0; i < len; i++) {
          t = i / sr;
          a = 1 - Math.exp(-TAU * (1200 + 5200 * Math.exp(-t / 0.08)) / sr);
          lp += a * (r() * 2 - 1 - lp);
          d[i] = t < 0.006 ? 0 : lp * Math.min(1, (t - 0.006) / 0.004) * Math.exp(-(t - 0.006) / 0.085) * Math.min(1, (0.5 - t) / 0.05);
        }
        chans.push(d);
      }
      ROOMS[sr] = chans;
    }
    for (c = 0; c < 2; c++) buf.getChannelData(c).set(ROOMS[sr][c]);
    return buf;
  }
  /* The DynamicsCompressor of every browser adds its own make-up gain (they share the code). This is that sum, so it
     can be undone: below its threshold the limiter then changes nothing. Same sum as in js/ui/music.js. */
  function makeup(threshold, knee, ratio) {
    var lin = db(threshold), kneeLin = db(threshold + knee), slope = 1 / ratio, lo = 0.1, hi = 10000, k = 5, i, full;
    function toDb(x) { return 20 * Math.log(x) / Math.LN10; }
    function curve(x) { return x < lin ? x : lin + (1 - Math.exp(-k * (x - lin))) / k; }
    function slopeAt(x) { var x2 = x * 1.001; return x < lin ? 1 : (toDb(curve(x2)) - toDb(curve(x))) / (toDb(x2) - toDb(x)); }
    for (i = 0; i < 15; i++) { if (slopeAt(kneeLin) < slope) hi = k; else lo = k; k = Math.sqrt(lo * hi); }
    full = 1 < kneeLin ? curve(1) : db(toDb(curve(kneeLin)) + slope * (0 - threshold - knee));
    return Math.pow(1 / full, 0.6);
  }
  var LIMIT = { threshold: -9, knee: 9, ratio: 12, attack: 0.003, release: 0.25 };

  /* clock: a function that gives "now" in context time. The live kit reads the context; an offline render steps a
     clock of its own, because an offline context stands still until it renders. */
  function Kit(ctx, clock) {
    var sr = ctx.sampleRate, K = { ctx: ctx, sr: sr, live: !clock, now: clock || function () { return ctx.currentTime; } };
    var nd = noiseData(sr), trash = [];
    K.rnd = clock ? mkrng('cutaway-sfx-take') : Math.random;        /* variation: free when live, repeatable when measured */
    K.noise = ctx.createBuffer(1, nd.length, sr); K.noise.getChannelData(0).set(nd);
    K.keys = keyBank(sr).map(function (d) { var b = ctx.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); return b; });
    var world = ctx.createGain(), ui = ctx.createGain(), sum = ctx.createGain(), send = ctx.createGain(), sendUi = ctx.createGain();
    var room = ctx.createConvolver(), back = ctx.createGain(), low = ctx.createBiquadFilter();
    var master = ctx.createGain(), comp = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    world.gain.value = 0;                                            /* the tracker opens it while the player walks */
    send.gain.value = ROOM.world; sendUi.gain.value = ROOM.ui; back.gain.value = ROOM.back;
    room.buffer = impulse(ctx);
    low.type = 'highpass'; low.frequency.value = 32; low.Q.value = 0.7;
    comp.threshold.value = LIMIT.threshold; comp.knee.value = LIMIT.knee; comp.ratio.value = LIMIT.ratio;
    comp.attack.value = LIMIT.attack; comp.release.value = LIMIT.release;
    trim.gain.value = 1 / makeup(LIMIT.threshold, LIMIT.knee, LIMIT.ratio);
    master.gain.value = 0;
    world.connect(sum); ui.connect(sum);
    world.connect(send); ui.connect(sendUi); send.connect(room); sendUi.connect(room); room.connect(back); back.connect(sum);
    sum.connect(low); low.connect(master); master.connect(comp); comp.connect(trim); trim.connect(ctx.destination);
    K.world = world; K.ui = ui; K.master = master; K.comp = comp; K.out = trim;
    /* move the master toward a gain (calls can follow each other at any moment), or set it at once when tau is 0 */
    K.level = function (g, at, tau) {
      if (tau) master.gain.setTargetAtTime(g, at, tau);
      else { master.gain.cancelScheduledValues(at); master.gain.setValueAtTime(g, at); }
    };
    /* A finished sound leaves its last node connected. bin() notes when it is over, sweep() unplugs what is.
       An offline kit is thrown away whole, so it keeps no list. */
    K.bin = function (node, at) { if (K.live) trash.push([at, node]); };
    K.sweep = function (now) {
      var i;
      for (i = trash.length - 1; i >= 0; i--) if (trash[i][0] < now) { try { trash[i][1].disconnect(); } catch (e) { /* gone */ } trash.splice(i, 1); }
    };
    return K;
  }

  /* ================================================================
     2. Recipes: what each sound is made of
     ================================================================ */
  /* a burst of filtered noise: up in `att`, then down by 60 dB in `dur`. f2 sweeps the filter while it fades. */
  function burst(K, dst, t, o) {
    if (!(o.gain > 0)) return;
    var ctx = K.ctx, src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
    var att = o.att || 0.002, end = t + att + o.dur;
    src.buffer = K.noise; src.loop = true;
    flt.type = o.type || 'bandpass'; flt.Q.value = o.q || 0.8;
    flt.frequency.setValueAtTime(o.f, t);
    if (o.f2) flt.frequency.exponentialRampToValueAtTime(o.f2, end);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.gain, t + att);
    g.gain.exponentialRampToValueAtTime(o.gain * 0.001, end);
    g.gain.linearRampToValueAtTime(0, end + 0.004);
    src.connect(flt); flt.connect(g); g.connect(dst);
    src.start(t, K.rnd() * 1.7); src.stop(end + 0.01);
    K.bin(g, end + 0.05);
  }
  /* one oscillator with the same envelope: the body of a thump, a blip, a partial of a bell. f2 glides the pitch. */
  function tone(K, dst, t, o) {
    if (!(o.gain > 0)) return;
    var ctx = K.ctx, osc = ctx.createOscillator(), g = ctx.createGain(), att = o.att || 0.003, end = t + att + o.dur;
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + att + (o.glide || o.dur));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.gain, t + att);
    g.gain.exponentialRampToValueAtTime(o.gain * 0.001, end);
    g.gain.linearRampToValueAtTime(0, end + 0.004);
    osc.connect(g); g.connect(dst);
    osc.start(t); osc.stop(end + 0.01);
    K.bin(g, end + 0.05);
  }
  /* a place to the left or right for one short sound */
  function side(K, dst, pan, until) {
    if (!pan || !K.ctx.createStereoPanner) return dst;
    var p = K.ctx.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1); p.connect(dst);
    K.bin(p, until);
    return p;
  }
  /* The balance between the sounds, set from the measurements of tools/harness-sfx.html#report=1. With these, at the
     default level, a footfall peaks near -21 dBFS, the select tone near -17.5, the chimes near -15, a hard landing
     after a long fall near -14 (the loudest sound there is), a key stroke near -24 and a voice at arm's length near -17. */
  var LEVEL = { step: 1.39, jump: 1.72, land: 0.9, select: 1.45, chime: 1.5, rank: 1.47, key: 1.3, voice: 1.4 };
  function lvl(o, k) { return (o && o.gain != null ? Math.max(0, +o.gain || 0) : 1) * k; }

  var R = {};
  /* A footfall. Carpet: a muffled brush and a low thud, no edge at all. Hard floor: the dry tick of a sole on
     concrete, the heel, and a short knock under it. The two feet differ a little in pitch and side, and no two
     steps are the same. */
  R.step = function (K, dst, t, o) {
    var hard = o.surface === 'hard', foot = o.foot ? 1 : -1, g = lvl(o, LEVEL.step) * (0.8 + 0.4 * K.rnd()), tune = (1 + 0.05 * foot) * (0.93 + 0.14 * K.rnd());
    var out = o.placed ? dst : side(K, dst, (o.pan || 0) + 0.1 * foot, t + 0.3);        /* placed: the caller already put it somewhere */
    if (hard) {
      burst(K, out, t, { type: 'bandpass', f: 1900 * tune, q: 1.1, att: 0.001, dur: 0.035, gain: 0.34 * g });
      burst(K, out, t, { type: 'lowpass', f: 520 * tune, q: 0.7, att: 0.002, dur: 0.07, gain: 0.41 * g });
      tone(K, out, t, { f: 165 * tune, f2: 92 * tune, glide: 0.05, att: 0.002, dur: 0.07, gain: 0.34 * g });
      return 0.09;
    }
    burst(K, out, t, { type: 'lowpass', f: 380 * tune, q: 0.6, att: 0.004, dur: 0.09, gain: 0.4 * g });
    burst(K, out, t + 0.012, { type: 'bandpass', f: 1100 * tune, q: 0.8, att: 0.006, dur: 0.05, gain: 0.06 * g });
    tone(K, out, t, { f: 105 * tune, f2: 58 * tune, glide: 0.06, att: 0.004, dur: 0.085, gain: 0.3 * g });
    return 0.11;
  };
  /* Take-off: cloth and air swept upward, and the push off the floor under it. */
  R.jump = function (K, dst, t, o) {
    var g = lvl(o, LEVEL.jump);
    burst(K, dst, t, { type: 'bandpass', f: 420, f2: 1500, q: 1.4, att: 0.03, dur: 0.14, gain: 0.3 * g });
    tone(K, dst, t, { f: 140, f2: 250, glide: 0.09, att: 0.008, dur: 0.11, gain: 0.2 * g });
    return 0.2;
  };
  /* Landing: the weight arriving (a sine that drops fast) and the slap of the soles. A harder landing is lower,
     longer and louder. */
  R.land = function (K, dst, t, o) {
    var s = clamp(o.strength == null ? 0.4 : +o.strength || 0, 0, 1), hard = o.surface === 'hard', g = lvl(o, LEVEL.land) * (0.3 + 0.7 * s);
    tone(K, dst, t, { f: 118 - 30 * s, f2: 46 - 8 * s, glide: 0.09 + 0.07 * s, att: 0.003, dur: 0.16 + 0.16 * s, gain: 0.8 * g });
    burst(K, dst, t, { type: 'lowpass', f: 420 + 900 * s, f2: 180, q: 0.7, att: 0.002, dur: 0.07 + 0.07 * s, gain: 0.5 * g });
    if (hard) burst(K, dst, t, { type: 'bandpass', f: 1700, q: 1, att: 0.001, dur: 0.04, gain: 0.26 * g });
    else burst(K, dst, t + 0.01, { type: 'bandpass', f: 800, q: 0.7, att: 0.004, dur: 0.06, gain: 0.1 * g });
    return 0.2 + 0.2 * s;
  };
  /* Picking a person: one small mallet note. Its pitch is the person's place in the hierarchy, a step of a pentatonic
     scale per level with the top of the house lowest. Someone from outside gets two knocks on wood instead of a note. */
  var SCALE = [329.63, 392.0, 440.0, 493.88, 587.33, 659.25];
  R.select = function (K, dst, t, o) {
    var g = lvl(o, LEVEL.select), f, i, d;
    if (o.outside) {
      for (i = 0; i < 2; i++) {
        d = t + i * 0.085;
        tone(K, dst, d, { type: 'triangle', f: 560, f2: 500, glide: 0.03, att: 0.002, dur: 0.07, gain: (i ? 0.36 : 0.26) * g });
        burst(K, dst, d, { type: 'bandpass', f: 1500, q: 2, att: 0.001, dur: 0.02, gain: 0.2 * g });
      }
      return 0.17;
    }
    f = SCALE[clamp(Math.round(o.level == null ? 4 : +o.level || 0), 0, SCALE.length - 1)];
    tone(K, dst, t, { f: f, att: 0.004, dur: 0.22, gain: 0.4 * g });
    tone(K, dst, t, { f: f * 2, att: 0.004, dur: 0.12, gain: 0.07 * g });
    tone(K, dst, t, { f: f * 4, att: 0.002, dur: 0.06, gain: 0.08 * g });              /* the stick: a bar's overtone two octaves up, gone at once */
    return 0.24;
  };
  /* one small bell: a sine with two short partials above it */
  function bell(K, dst, t, f, g, dur) {
    tone(K, dst, t, { f: f, att: 0.005, dur: dur, gain: 0.5 * g });
    tone(K, dst, t, { f: f * 2, att: 0.004, dur: dur * 0.55, gain: 0.12 * g });
    tone(K, dst, t, { f: f * 3.01, att: 0.003, dur: dur * 0.3, gain: 0.05 * g });
  }
  /* "Understood": two notes, a fourth apart, the second above the first. */
  R.chime = function (K, dst, t, o) {
    var g = lvl(o, LEVEL.chime);
    bell(K, dst, t, 783.99, 0.6 * g, 0.7);
    bell(K, dst, t + 0.14, 1046.5, 0.7 * g, 0.9);
    return 1.05;
  };
  /* A promotion: four rising notes in fourths and a fifth, open rather than a major chord, so it is nobody's fanfare. */
  var RISE = [587.33, 783.99, 880.0, 1174.66];
  R.rank = function (K, dst, t, o) {
    var g = lvl(o, LEVEL.rank), i;
    for (i = 0; i < RISE.length; i++) bell(K, dst, t + i * 0.09, RISE[i], (0.42 + 0.1 * i) * g, i === RISE.length - 1 ? 1.1 : 0.4);
    tone(K, dst, t + 0.27, { f: 293.66, att: 0.02, dur: 0.9, gain: 0.12 * g });        /* the ground under the last note */
    return 1.4;
  };
  /* one key stroke from the bank */
  R.key = function (K, dst, t, o) {
    var kind = o.kind === 'space' ? 1 : o.kind === 'enter' ? 2 : 0, i = kind === 0 ? Math.floor(K.rnd() * 7) : kind === 1 ? 7 + Math.floor(K.rnd() * 2) : 9;
    var ctx = K.ctx, src = ctx.createBufferSource(), g = ctx.createGain(), buf = K.keys[Math.min(i, K.keys.length - 1)];
    src.buffer = buf; src.playbackRate.value = 0.92 + 0.16 * K.rnd();
    g.gain.value = 0.2 * lvl(o, LEVEL.key) * (0.65 + 0.5 * K.rnd()) * (kind === 2 ? 1.25 : 1);
    src.connect(g); g.connect(dst);
    src.start(t);
    K.bin(g, t + buf.duration + 0.1);
    return buf.duration;
  };

  /* a typist: strokes in bursts with pauses to read or think. st: { next, left, r, speed }. Writes every stroke that
     starts before `until` and moves st.next on. */
  function typeAhead(K, dst, st, now, until) {
    var t, kind, r = st.r;
    while (st.next < until) {
      t = Math.max(st.next, now + 0.01);
      if (st.left <= 0) { st.left = 3 + Math.floor(r() * r() * 26); st.next = t + 0.5 + 2.6 * r(); continue; }
      kind = r() < 0.15 ? 'space' : st.left === 1 && r() < 0.4 ? 'enter' : 'letter';
      R.key(K, dst, t, { kind: kind });
      st.left--;
      st.next = t + (0.075 + 0.13 * r() * r() + (r() < 0.07 ? 0.22 : 0)) / st.speed;       /* five to nine keys a second, with small hesitations */
    }
  }

  /* ---------------- mumbling: speech with the words taken out ---------------- */
  /* A voice is a buzz (the vocal folds) through three resonances (the mouth). Moving the resonances between vowel
     shapes a few times a second, with a small closing before each, gives syllables; a pitch that drifts down through
     a phrase and falls or rises at its end gives sentences. Nothing here says a word.
     VOWELS: the first three resonances in hertz of an adult man for nine vowels, textbook averages. A mumble keeps the
     jaw nearly shut, so every shape is pulled most of the way back to the neutral one, and the top is dulled. */
  var VOWELS = [[730, 1090, 2440], [530, 1840, 2480], [270, 2290, 3010], [570, 840, 2410], [300, 870, 2240], [640, 1190, 2390], [440, 1020, 2240], [660, 1720, 2410], [390, 1990, 2550]];
  var NEUTRAL = [490, 1400, 2500];
  /* what happens before a vowel: where the first two resonances start, how far the voice closes, for how long.
     Two hums through the nose, two full closures, two glides, and nothing at all (one vowel runs into the next). */
  var ONSETS = [
    { w: 0.24, f1: 250, f2: 1050, amp: 0.34, len: 0.065 }, { w: 0.16, f1: 240, f2: 1650, amp: 0.34, len: 0.06 },
    { w: 0.12, f1: 210, f2: 900, amp: 0.03, len: 0.045 }, { w: 0.12, f1: 210, f2: 1750, amp: 0.03, len: 0.04 },
    { w: 0.1, f1: 300, f2: 760, amp: 0.5, len: 0.05 }, { w: 0.1, f1: 300, f2: 2100, amp: 0.5, len: 0.05 },
    { w: 0.16, f1: 0, f2: 0, amp: 0.62, len: 0.02 }
  ];
  var FORMANT = { q: [4.5, 7, 8], gain: [1, -0.6, 0.2] };      /* wide and dull. The signs alternate so that two neighbours add up between their peaks instead of cancelling */
  /* One person's voice from their seed: a pitch inside the range of their kind (men about 100 to 135 Hz, women about
     185 to 240 Hz once the melody of a phrase is added), a tempo, the length of the throat (it moves every
     resonance), how far the jaw opens and how much the pitch moves. The same person always sounds the same. */
  function persona(voice, seed) {
    var f = voice === 'f', r = mkrng((((seed >>> 0) ^ 0x9e3779b9) >>> 0) || 1);
    return {
      f: f, seed: seed >>> 0,
      f0: f ? 196 + 32 * r() : 107 + 20 * r(),
      rate: 3.5 + 2.1 * r(),
      tract: (f ? 1.17 : 1) * (0.95 + 0.1 * r()),
      open: 0.45 + 0.2 * r(),
      lilt: 0.75 + 0.5 * r(),
      dark: (f ? 2700 : 2300) + 600 * r(),
      level: f ? 0.9 : 1                         /* fewer, stronger harmonics reach a woman's first resonance: evened out here */
    };
  }
  /* the buzz: every harmonic, falling off faster than a sawtooth, so it hums rather than rasps */
  function glottis(ctx) {
    var n = 40, re = new Float32Array(n + 1), im = new Float32Array(n + 1), i;
    for (i = 1; i <= n; i++) im[i] = 1 / Math.pow(i, 1.35);
    return ctx.createPeriodicWave(re, im);
  }
  function Voice(K, dst, P) {
    var ctx = K.ctx, osc = ctx.createOscillator(), amp = ctx.createGain(), lp = ctx.createBiquadFilter(), out = ctx.createGain();
    var hum = ctx.createBiquadFilter(), humG = ctx.createGain(), air = ctx.createBufferSource(), airF = ctx.createBiquadFilter(), airG = ctx.createGain();
    var F = [], on = false, i, f, g;
    if (!K.glottis) K.glottis = glottis(ctx);
    osc.setPeriodicWave(K.glottis); osc.frequency.value = P.f0;
    amp.gain.value = 0;
    for (i = 0; i < 3; i++) {
      f = ctx.createBiquadFilter(); g = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = NEUTRAL[i] * P.tract; f.Q.value = FORMANT.q[i]; g.gain.value = FORMANT.gain[i];
      osc.connect(f); f.connect(g); g.connect(amp);
      F.push(f);
    }
    hum.type = 'lowpass'; hum.frequency.value = 300; hum.Q.value = 0.6; humG.gain.value = 0.15;          /* the murmur that stays when the lips close */
    osc.connect(hum); hum.connect(humG); humG.connect(amp);
    air.buffer = K.noise; air.loop = true;                                                                /* a little breath in the voice */
    airF.type = 'bandpass'; airF.frequency.value = 1700 * P.tract; airF.Q.value = 0.9; airG.gain.value = 0.03;
    air.connect(airF); airF.connect(airG); airG.connect(amp);
    lp.type = 'lowpass'; lp.frequency.value = P.dark; lp.Q.value = 0.5;
    out.gain.value = LEVEL.voice * P.level;
    amp.connect(lp); lp.connect(out); out.connect(dst);
    return {
      K: K, P: P, osc: osc, amp: amp, F: F, out: out,
      start: function (t) { if (on) return; on = true; osc.start(t); air.start(t, K.rnd() * 1.5); },
      stop: function (t) { if (!on) return; try { osc.stop(t); air.stop(t); } catch (e) { /* already stopped */ } K.bin(out, t + 0.1); }
    };
  }
  function phraseLen(r) { return 0.8 + 1.7 * r() * (0.5 + 0.5 * r()); }        /* 0.8 to 2.5 s, the short ones more often */
  /* Write one phrase of `len` seconds on a voice from t0. r: the random numbers of this talker. */
  function phrase(V, t0, r, len) {
    var P = V.P, tr = P.tract, n = Math.max(2, Math.round(len * P.rate * (0.9 + 0.2 * r()))), main = Math.floor(r() * n), rise = r() < 0.28;
    var d = [], sum = 0, ts = t0, i, k, x, on, onLen, tv, stress, loud, vow, p;
    for (i = 0; i < n; i++) { d[i] = (0.75 + 0.5 * r()) * (i === main ? 1.3 : 1) * (i === n - 1 ? 1.25 : 1); sum += d[i]; }      /* the stressed and the last syllable take longer */
    for (i = 0; i < n; i++) {
      d[i] *= len / sum;
      stress = i === main ? 1 : 0.55 + 0.35 * r();
      loud = stress * (1 - 0.22 * i / (n - 1));                              /* a phrase trails off as the breath runs out */
      x = r() * (i === 0 ? 0.56 : 1);                                         /* a phrase starts on a hum or a vowel more often than on a closure */
      if (i === 0 && x > 0.4) x = 0.99;
      for (k = 0, on = ONSETS[0]; k < ONSETS.length; k++) { on = ONSETS[k]; x -= on.w; if (x < 0) break; }
      onLen = Math.min(on.len, d[i] * 0.4); tv = ts + onLen;
      vow = VOWELS[Math.floor(r() * VOWELS.length)];
      /* the closing */
      V.amp.gain.setTargetAtTime(on.amp * loud, ts, 0.012);
      if (on.f2) { V.F[0].frequency.setTargetAtTime(on.f1 * tr, ts, 0.012); V.F[1].frequency.setTargetAtTime(on.f2 * tr, ts, 0.014); }
      /* the vowel: the mouth opens into its shape while the voice comes up */
      V.amp.gain.setTargetAtTime(loud, tv, on.amp < 0.1 ? 0.007 : 0.018);
      for (k = 0; k < 3; k++) V.F[k].frequency.setTargetAtTime((NEUTRAL[k] + (vow[k] - NEUTRAL[k]) * P.open) * tr, tv, 0.02 + 0.008 * k);
      V.amp.gain.setTargetAtTime(loud * 0.55, ts + d[i] - Math.min(0.05, d[i] * 0.25), 0.02);
      /* the melody: down through the phrase, up on a stress, and a last fall, or a rise as in a question */
      p = P.f0 * (1 + (0.05 - 0.1 * i / (n - 1) + 0.035 * (stress - 0.7) / 0.3) * P.lilt) * (0.985 + 0.03 * r());
      if (i === n - 1) p *= rise ? 1.07 : 0.955;
      V.osc.frequency.setTargetAtTime(p, ts, 0.03);
      if (i === main || i === n - 1) V.osc.frequency.setTargetAtTime(p * (i === n - 1 && rise ? 1.06 : 0.965), tv + (d[i] - onLen) * 0.45, 0.05);
      ts += d[i];
    }
    V.amp.gain.setTargetAtTime(0, t0 + len - 0.04, 0.035);
    return len;
  }
  /* `total` seconds of talk on a chain of its own: phrases with a short breath between them, as between two clauses.
     Returns { until, cut(at) }: when it ends by itself, and a way to end it sooner. */
  function speak(K, dst, t0, o, r, total) {
    var ctx = K.ctx, g = ctx.createGain(), V, t = 0, rest, len;
    g.gain.value = lvl(o, 1);
    g.connect(side(K, dst, o.pan || 0, t0 + total + 0.6));
    V = Voice(K, g, persona(o.voice, o.seed));
    V.start(t0);
    for (;;) {
      rest = total - t;
      len = rest <= 2.5 ? rest : Math.min(phraseLen(r), rest - 1);        /* the last phrase ends exactly where the talk does */
      phrase(V, t0 + t, r, len);
      t += len;
      if (total - t < 0.5) break;
      t += 0.14 + 0.25 * r();
    }
    V.stop(t0 + total + 0.3);
    K.bin(g, t0 + total + 0.5);
    return { until: t0 + total, cut: function (at) { g.gain.setTargetAtTime(0, at, 0.03); V.stop(at + 0.25); } };
  }
  function talkRng(seed, take) { return mkrng((((seed >>> 0) * 2654435761) ^ ((take || 0) * 40503 + 977)) >>> 0 || 1); }

  /* ================================================================
     3. Tracker: from where the player is to what is heard
     ================================================================ */
  /* Which floors are hard underfoot. Zone kinds come from the datasets (js/core/layout.js gives every floor plan
     zones [{ kind, x0, x1, z0, z1 }] and rooms [{ kind, ... }]): workshops, stores and wards have no carpet. */
  var HARD = { factory: 1, warehouse: 1, dock: 1, lot: 1, garage: 1, store: 1, ward: 1, clinic: 1, lab: 1 };
  function surfaceAt(tile, x, z) {
    var L = OS.layout, plan = L && L.tiles && L.tiles[tile], i, q;
    if (!plan) return 'soft';
    if (plan.type !== 'floor') return 'hard';                                              /* a stakeholder's site: yards and counters */
    if (Math.abs(x) > plan.W / 2 || Math.abs(z) > plan.D / 2) return 'hard';               /* off the slab: the pavement around the building */
    for (i = 0; plan.rooms && i < plan.rooms.length; i++) {
      q = plan.rooms[i];
      if (q.kind === 'kitchen' && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) return 'hard';      /* tiles */
    }
    for (i = 0; plan.zones && i < plan.zones.length; i++) {
      q = plan.zones[i];
      if (x >= q.x0 && x <= q.x1 && z >= q.z0 - 0.5) return HARD[q.kind] ? 'hard' : 'soft';
    }
    return 'soft';
  }

  /* Wind while flying. Moving air is mostly low: a soft rumble under everything, and over it a band of rushing air, one
     per ear, that swells and thins in gusts and climbs as the speed grows; at speed a thin whistle comes and goes.
     Nothing in it holds still, and little of it is high: a steady hiss in the upper band is what falling water sounds like. */
  var WIND_GAIN = 0.6;
  function Wind(K) {
    var ctx = K.ctx, W = { idle: 0 }, n = null;
    function build(now) {
      var out = ctx.createGain(), srcs = [], oscs = [], loose = [], parts = [], s;
      out.gain.value = 0;
      function noise(at) { var b = ctx.createBufferSource(); b.buffer = K.noise; b.loop = true; b.start(now, at); srcs.push(b); return b; }
      function filt(type, f, q) { var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
      function sway(rate, depth, param) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(now); oscs.push(o); loose.push(g); }
      // the rumble: what is left of the noise under a couple of hundred hertz, rising and sinking slowly
      var r1 = filt('lowpass', 170, 0.5), r2 = filt('lowpass', 260, 0.5), rg = ctx.createGain(); rg.gain.value = 0.85;
      noise(0.61).connect(r1); r1.connect(r2); r2.connect(rg); rg.connect(out);
      sway(0.13, 0.28, rg.gain); sway(0.071, 0.18, rg.gain);
      // the rush: a band of air for each ear, its pitch and its strength both wandering, never together
      for (s = -1; s <= 1; s += 2) {
        var bp = filt('bandpass', 300, 1.6), lp = filt('lowpass', 1150, 0.4), gust = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
        gust.gain.value = 1.5; if (pn.pan) pn.pan.value = s * 0.6;
        noise(s < 0 ? 0.13 : 1.07).connect(bp); bp.connect(lp); lp.connect(gust); gust.connect(pn); pn.connect(out);
        sway(s < 0 ? 0.11 : 0.09, 95, bp.frequency); sway(s < 0 ? 0.31 : 0.37, 45, bp.frequency);
        sway(s < 0 ? 0.17 : 0.21, 0.7, gust.gain); sway(s < 0 ? 0.47 : 0.53, 0.33, gust.gain); sway(s < 0 ? 0.059 : 0.067, 0.37, gust.gain);
        parts.push({ bp: bp, lp: lp, pn: pn }); loose.push(gust);
      }
      // the whistle: a narrow band high up, only at speed, sliding about
      var wb = filt('bandpass', 1500, 18), wg = ctx.createGain(); wg.gain.value = 0;
      noise(1.53).connect(wb); wb.connect(wg); wg.connect(out);
      sway(0.07, 210, wb.frequency); sway(0.19, 80, wb.frequency);
      out.connect(K.world);
      n = { out: out, parts: parts, srcs: srcs, oscs: oscs, loose: loose.concat([r1, r2, rg, wb, wg]), wb: wb, wg: wg };
    }
    /* level 0..1 and the speed in metres a second */
    W.set = function (level, speed, now, dt) {
      if (level <= 0.001 && !n) return;
      if (!n) build(now);
      var v = Math.min(speed, 22), f = 240 + 17 * v;
      n.out.gain.setTargetAtTime(WIND_GAIN * Math.pow(level, 1.3), now, 0.25);
      n.parts[0].bp.frequency.setTargetAtTime(f, now, 0.35); n.parts[1].bp.frequency.setTargetAtTime(f * 1.12, now, 0.35);
      n.parts[0].lp.frequency.setTargetAtTime(850 + 26 * v, now, 0.4); n.parts[1].lp.frequency.setTargetAtTime(850 + 26 * v, now, 0.4);
      n.wb.frequency.setTargetAtTime(1150 + 50 * v, now, 0.5);
      n.wg.gain.setTargetAtTime(0.75 * Math.pow(Math.max(0, level - 0.4) / 0.6, 2), now, 0.4);
      W.idle = level > 0.001 ? 0 : W.idle + dt;
      if (W.idle > 1.6) W.kill();                                      /* long silent: stop computing air nobody hears */
    };
    W.kill = function () {
      if (!n) return;
      n.srcs.forEach(function (b) { try { b.stop(); } catch (e) { /* never started */ } });
      n.oscs.forEach(function (o) { try { o.stop(); } catch (e) { /* never started */ } });
      n.parts.forEach(function (p) { try { p.pn.disconnect(); } catch (e2) { /* gone */ } });
      n.loose.forEach(function (g) { try { g.disconnect(); } catch (e3) { /* gone */ } });
      try { n.out.disconnect(); } catch (e4) { /* gone */ }
      n = null; W.idle = 0;
    };
    return W;
  }

  /* s is a snapshot of the page for one frame:
     { open, tile, x, y, z (local to the tile, metres), wx, wy, wz (the same place in world coordinates),
       moving, grounded, flying, frozen, phase (the swing of the avatar's legs, radians), yaw (camera) or ry (avatar),
       ents, people, skipId } */
  function Tracker(K) {
    var T = { open: false, has: false, px: 0, py: 0, pz: 0, grounded: true, vdown: 0, speed: 0, pace: 0, phase: 0, walk: 0, since: 9, foot: 0, scan: 0, src: {}, log: null };
    var wind = Wind(K);
    function note(kind, a) { if (T.log) T.log.push([Math.round(K.now() * 1000) / 1000, kind, a]); }      /* offline renders keep a diary */

    /* ---- the people nearby ---- */
    /* what a person can be heard doing: walking, talking, or typing at a desk */
    function kindOf(e) { return e.moving ? 'walk' : e.arms === 'talk' ? 'talk' : e.arms === 'work' && e.pose === 'sit' ? 'type' : null; }
    /* Full level within arm's reach, then falling more gently than open air would (about 6 dB down at 3 m, 12 at 5 m),
       because a few metres is all there is to play with, and gone at the radius. */
    function falloff(d) { var x = d / RADIUS; return x >= 1 ? 0 : Math.pow(NEAR / Math.max(d, NEAR), 0.6) * (1 - x * x); }
    function source(e, kind, s, now) {
      var ctx = K.ctx, g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, who = (s.people && s.people[e.id]) || {};
      var seed = (who.seed || e.seed || e.id * 7919 + 13) >>> 0;
      var src = { id: e.id, e: e, kind: kind, g: g, p: p, lvl: -1, pan: -9, next: 0, left: 0, speed: 1, k: 0, voice: null, r: talkRng(seed, K.live ? Date.now() & 0xffff : 1) };
      g.gain.value = 0;
      if (p) { g.connect(p); p.connect(K.world); } else g.connect(K.world);
      if (kind === 'talk') { src.voice = Voice(K, g, persona(who.voice, seed)); src.voice.start(now); src.next = now + 0.05 + 0.4 * src.r(); }
      else if (kind === 'type') { src.speed = 0.75 + 0.6 * src.r(); src.left = 2 + Math.floor(src.r() * 12); src.next = now + 0.05 + 0.9 * src.r(); }
      else src.k = Math.floor((e.phase || 0) / PI);
      note('source', kind + ' ' + e.id);
      return src;
    }
    function release(src, now) {
      delete T.src[src.id];
      src.g.gain.setTargetAtTime(0, now, 0.05);
      if (src.voice) src.voice.stop(now + 0.35);
      K.bin(src.p || src.g, now + 0.6);
      note('release', src.kind + ' ' + src.id);
    }
    /* Who is heard: the nearest people on this floor who make a sound, at most MAX_SRC, of which at most MAX_TYPE
       typists. A voice counts as nearer than it is (it is what the ear looks for), and whoever is already heard keeps
       the place against someone only slightly nearer, so nobody flickers in and out. */
    function choose(s, now) {
      var ents = s.ents || [], list = [], keep = {}, n = 0, nt = 0, i, e, k, ddx, ddz, d2, cur, id;
      for (i = 0; i < ents.length; i++) {
        e = ents[i];
        if (!e || e.tile !== s.tile) continue;
        ddx = e.x - s.x; ddz = e.z - s.z; d2 = ddx * ddx + ddz * ddz + s.y * s.y;
        if (d2 >= RADIUS * RADIUS) continue;
        k = kindOf(e);
        if (!k || (k === 'talk' && e.id === s.skipId)) continue;
        cur = T.src[e.id];
        list.push([Math.sqrt(d2) * (k === 'talk' ? 0.6 : k === 'walk' ? 0.85 : 1) * (cur && cur.kind === k ? 0.85 : 1), e, k]);
      }
      list.sort(function (a, b) { return a[0] - b[0]; });
      for (i = 0; i < list.length && n < MAX_SRC; i++) {
        if (list[i][2] === 'type') { if (nt >= MAX_TYPE) continue; nt++; }
        keep[list[i][1].id] = list[i]; n++;
      }
      /* gone, doing something else now, or a new world reused the number for someone else */
      for (id in T.src) if (!keep[id] || keep[id][2] !== T.src[id].kind || keep[id][1] !== T.src[id].e) release(T.src[id], now);
      for (id in keep) if (!T.src[id]) T.src[id] = source(keep[id][1], keep[id][2], s, now);
    }
    /* one person for one frame: level from the distance, side from the angle between the view and them, and whatever
       their sound needs written ahead on the audio clock */
    function hear(src, s, now) {
      var e = src.e, ddx = e.x - s.x, ddz = e.z - s.z, d = Math.sqrt(ddx * ddx + ddz * ddz + s.y * s.y), level = falloff(d), right, pan, t, st;
      /* the view looks along (-sin yaw, -cos yaw), so its right-hand side is (cos yaw, -sin yaw); the avatar faces (sin ry, cos ry) */
      right = s.yaw != null ? ddx * Math.cos(s.yaw) - ddz * Math.sin(s.yaw) : ddz * Math.sin(s.ry) - ddx * Math.cos(s.ry);
      pan = clamp(right / Math.max(d, 0.9), -1, 1) * 0.85;             /* never hard in one ear, and in the middle when very close */
      if (Math.abs(level - src.lvl) > 0.003) { src.lvl = level; src.g.gain.setTargetAtTime(level, now, 0.07); }
      if (src.p && Math.abs(pan - src.pan) > 0.01) { src.pan = pan; src.p.pan.setTargetAtTime(pan, now, 0.07); }
      if (src.kind === 'talk') {
        if (src.next < now + AHEAD) {
          t = Math.max(src.next, now + 0.02);
          src.next = t + phrase(src.voice, t, src.r, phraseLen(src.r)) + 0.45 + 1.4 * src.r() * src.r();      /* then a pause: listening, thinking */
          note('phrase', src.id);
        }
      } else if (src.kind === 'type') typeAhead(K, src.g, src, now, now + AHEAD);
      else {
        st = Math.floor((e.phase || 0) / PI);                          /* the same phase that swings their legs: one footfall per half turn */
        if (st !== src.k) { src.k = st; R.step(K, src.g, now + 0.006, { surface: surfaceAt(e.tile, e.x, e.z), foot: st & 1, gain: 0.5, placed: true }); }
      }
    }

    T.update = function (dt, s) {
      var now = K.now(), at = now + 0.006, dx, dy, dz, flat, cut, v, stride, strength, id, dphi;
      if (!s || !s.open) { if (T.open) T.rest(); return; }
      if (!T.open) { T.open = true; T.has = false; K.world.gain.setTargetAtTime(1, now, 0.06); }
      dx = s.wx - T.px; dy = s.wy - T.py; dz = s.wz - T.pz; flat = Math.sqrt(dx * dx + dz * dz);
      T.px = s.wx; T.py = s.wy; T.pz = s.wz;
      /* placed somewhere else (stairs, lift, a new floor, the building rearranging): not a movement to hear */
      cut = !T.has || s.frozen || flat > 0.6 + 30 * dt || Math.abs(dy) > 0.8 + 60 * dt;
      if (cut) {
        T.has = true; T.grounded = s.grounded; T.vdown = 0; T.speed = 0; T.pace = 0; T.walk = 0; T.scan = 0;
        if (s.phase != null) T.phase = s.phase;
        wind.set(0, 0, now, dt);
        flat = 0; dy = 0;
      }
      T.speed += (Math.sqrt(flat * flat + dy * dy) / dt - T.speed) * (1 - Math.exp(-8 * dt));

      /* Footfalls follow the avatar's own legs. The page swings them by SWING radians for every metre walked (s.phase),
         and a foot lands at each full extension, half a turn apart: at a walk the sound is locked to exactly that, so
         ear and eye agree. In a sprint every swing would be more than seven footfalls a second, a rattle, so there the
         stride between two sounds grows with speed (up to 1.38 swings) and no longer keeps time with legs that are a
         blur by then. A snapshot without a phase gets the same rate from the distance covered. */
      dphi = s.phase != null ? s.phase - T.phase : flat * SWING;
      if (s.phase != null) T.phase = s.phase;
      if (s.grounded && s.moving && flat > 0 && dphi > 0 && dphi < PI) {
        T.pace += (flat / dt - T.pace) * (1 - Math.exp(-10 * dt));
        stride = PI * (1 + 0.38 * clamp((T.pace - 4.6) / 2.2, 0, 1));
        /* at a walk: how far the legs are past their last full extension (sin(phase) = +1 or -1), plus this frame */
        T.walk = stride > PI || s.phase == null ? T.walk + dphi : ((((s.phase - dphi - PI / 2) % PI) + PI) % PI) + dphi;
        T.since += dphi;
        if (T.walk >= stride) {
          T.walk -= stride;
          if (T.since > 0.45 * PI) {                                   /* not twice in a row where sprint and walk hand over */
            T.since = 0;
            T.foot = 1 - T.foot;
            v = { surface: surfaceAt(s.tile, s.x, s.z), foot: T.foot, gain: 0.85 + 0.3 * clamp((T.pace - 3) / 4, 0, 1) };
            R.step(K, K.world, at, v);
            note('step', v.surface + (T.foot ? ' R' : ' L'));
          }
        }
      } else if (s.grounded) T.pace *= Math.exp(-6 * dt);

      /* leaving the floor upward is a jump (or the start of a flight); walking off an edge makes no sound */
      if (T.grounded && !s.grounded && dy > 0.004) { R.jump(K, K.world, at, { gain: s.flying ? 0.7 : 1 }); note('jump', s.flying ? 'fly' : ''); }
      if (!T.grounded && s.grounded) {
        v = Math.max(T.vdown, -dy / dt);                               /* the frame of the landing itself is cut short by the floor */
        strength = clamp((v - 2.5) / 13, 0.08, 1);
        R.land(K, K.world, at, { strength: strength, surface: surfaceAt(s.tile, s.x, s.z) });
        note('land', Math.round(strength * 100) / 100);
        T.walk = 0; T.since = 9;
      }
      T.vdown = s.grounded ? 0 : Math.max(0, -dy / dt);
      T.grounded = s.grounded;

      /* air: only in flight, or in a fall fast enough to feel */
      if (!s.grounded && (s.flying || T.vdown > 8)) wind.set(0.08 + 0.92 * smooth((T.speed - 1) / 16), T.speed, now, dt);
      else wind.set(0, T.speed, now, dt);

      /* the people nearby: chosen a few times a second, heard every frame */
      T.scan -= dt;
      if (T.scan <= 0) { T.scan = SCAN; choose(s, now); }
      for (id in T.src) hear(T.src[id], s, now);
    };
    /* everything of the world goes quiet: the mode changed, a panel covers the page, sounds went off */
    T.rest = function () {
      var now = K.now(), id;
      T.open = false; T.has = false; T.scan = 0;
      K.world.gain.setTargetAtTime(0, now, 0.04);
      wind.kill();
      for (id in T.src) release(T.src[id], now);
    };
    T.wind = wind;
    T.heard = function () { var out = [], id; for (id in T.src) out.push({ id: T.src[id].id, kind: T.src[id].kind, level: T.src[id].lvl, pan: T.src[id].pan }); return out; };
    return T;
  }

  /* ================================================================
     4. The live engine
     ================================================================ */
  var saved = (OS.store && OS.store.get('sfx', null)) || {};
  var S = {
    on: saved.on !== false,                 /* sounds are on until someone turns them off */
    volume: typeof saved.vol === 'number' && isFinite(saved.vol) ? clamp(saved.vol, 0, 1) : DEFAULT_VOL,
    none: !(root.AudioContext || root.webkitAudioContext)       /* no Web Audio in this browser */
  };
  var A = null;                             /* { ctx, K, T, ... } once a gesture has created the context */
  var gestAt = 0, saveTimer = 0, wasRunning = false;
  var SNAP = { open: false };

  function save() { if (OS.store) OS.store.set('sfx', { on: S.on, vol: Math.round(S.volume * 100) / 100 }); }
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); }
  function running() { return !!(A && A.ctx.state === 'running'); }
  X.enabled = function () { return S.on; };
  X.state = function () { return { on: S.on, volume: S.volume, running: running(), available: !S.none }; };
  /* who is heard right now: [{ id, kind: 'talk'|'type'|'walk', level, pan }] (for a debug view; empty when nothing sounds) */
  X.heard = function () { return A && A.T ? A.T.heard() : []; };
  /* the peak of what left the limiter in the last 40 ms, 0..1: for a harness or a test that cannot listen */
  X.meter = function () {
    var peak = 0, i, v;
    if (!A || A.ctx.state !== 'running') return 0;
    try {
      if (!A.tap) { A.tap = A.ctx.createAnalyser(); A.tap.fftSize = 2048; A.tapBuf = new Float32Array(2048); A.K.out.connect(A.tap); }
      A.tap.getFloatTimeDomainData(A.tapBuf);
      for (i = 0; i < A.tapBuf.length; i++) { v = Math.abs(A.tapBuf[i]); if (v > peak) peak = v; }
    } catch (e) { return 0; }
    return peak;
  };
  function changed() { wasRunning = running(); if (OS.bus) OS.bus.emit('sfx:changed', X.state()); }

  /* the industry map or a panel covers the page: nothing of ours should be heard behind it */
  function covered() {
    try { return !!((doc && doc.body && doc.body.classList.contains('is-atlas')) || (OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen())); }
    catch (e) { return false; }
  }
  /* Browsers only let sound start from a click or a key. inGesture() says whether this very moment counts. */
  function inGesture() {
    var ua = root.navigator && root.navigator.userActivation;
    return ua ? !!ua.isActive : Date.now() - gestAt < 1000;
  }
  /* Create the context if there is none and ask it to run. Only ever called from a gesture. */
  function wake() {
    var AC = root.AudioContext || root.webkitAudioContext, ctx, p;
    if (!A) {
      if (S.none) return false;
      if (!AC) { S.none = true; changed(); return false; }
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; } }
      if (!ctx) { S.none = true; changed(); return false; }
      try { A = { ctx: ctx, K: Kit(ctx), T: null, quiet: true, wokeAt: 0, tickAt: 0, sleepTimer: 0, audioAt: -1, busy: 0, spoken: 0, spokeAt: 0, sp: null, played: {}, said: [], cov: false, tap: null, tapBuf: null }; A.T = Tracker(A.K); }
      catch (e3) { A = null; S.none = true; try { ctx.close(); } catch (e4) { /* never opened */ } changed(); return false; }
      ctx.onstatechange = function () { if (running() !== wasRunning) changed(); };
    }
    ctx = A.ctx;
    if (A.quiet) {                              /* the master was taken down (a new kit, sounds off, the page hidden): bring it back */
      A.quiet = false;
      clearTimeout(A.sleepTimer);
      A.K.level(gainFor(S.volume), ctx.currentTime, ctx.state === 'running' ? 0.03 : 0);       /* a stopped context has nothing to fade in, and the first sound keeps its attack */
    }
    if (ctx.state !== 'running') {
      A.wokeAt = Date.now();
      try { p = ctx.resume(); if (p && p.then) p.then(null, function () { /* refused: the next gesture asks again */ }); } catch (e5) { /* refused */ }
    }
    return true;
  }
  /* fade out fast, then stop the audio clock so nothing is computed while silent */
  function sleep() {
    if (!A) return;
    var ctx = A.ctx;
    clearTimeout(A.sleepTimer);
    A.quiet = true;
    try { A.T.rest(); A.K.level(0, ctx.currentTime, 0.03); } catch (e) { /* closed */ }
    A.sleepTimer = setTimeout(function () {
      var p;
      if (S.on && !(doc && doc.hidden)) return;
      try { p = ctx.suspend(); if (p && p.then) p.then(null, function () { /* already stopped */ }); } catch (e) { /* closed */ }
    }, 220);
  }
  /* Where the browser can be asked whether the page has its permission yet, ask: a start it would refuse is then
     never attempted (it would only log a warning). A mouse gives the permission when it presses, a finger when it lifts. */
  function allowed() {
    var ua = root.navigator && root.navigator.userActivation;
    return ua ? !!(ua.isActive || ua.hasBeenActive) : true;
  }
  function gesture(e) {
    if (e && e.isTrusted === false) return;       /* a scripted event is not a gesture: the browser would refuse the start and say so */
    gestAt = Date.now();
    if (S.on && !(doc && doc.hidden) && allowed()) wake();
  }
  /* can something scheduled now be heard? Also true for the moment between asking the context to run and it running:
     its clock stands still until then, so what is scheduled now sounds as soon as it starts. */
  function ready() {
    if (!A || !S.on || A.quiet || (doc && doc.hidden)) return false;
    return A.ctx.state === 'running' || Date.now() - A.wokeAt < 500;
  }

  X.setEnabled = function (on) {
    on = !!on;
    if (on === S.on) return X.state();
    S.on = on; save();
    if (on) { if (inGesture()) wake(); } else sleep();
    changed();
    return X.state();
  };
  X.setVolume = function (v) {
    S.volume = clamp(+v || 0, 0, 1);
    if (A && S.on && !A.quiet) { try { A.K.level(gainFor(S.volume), A.ctx.currentTime, 0.04); } catch (e) { /* closed */ } }
    saveSoon(); changed();
    return X.state();
  };
  /* One sound on the direct bus, now. Used by other modules and by the cues below; silent while sounds are off,
     before the first gesture, and while the map or a panel covers the page. */
  X.play = function (name, o) {
    var t;
    if (!R[name] || !ready() || covered()) return 0;
    t = Math.max(A.ctx.currentTime + 0.004, (o && o.at) || 0);
    /* the same sound twice in the same instant is one sound: a burst of events, or a test fast-forwarding the page */
    if (t - (A.played[name] == null ? -1 : A.played[name]) < 0.03) return 0;
    A.played[name] = t;
    try { A.K.sweep(A.ctx.currentTime); return R[name](A.K, A.K.ui, t, o || {}) || 0; }
    catch (e) { return 0; }
  };

  /* Speech nobody can understand, in the voice of one person: for a talk bubble when no spoken voice is available.
     { voice: 'f'|'m', seed, dur (seconds to fill; one phrase without it), gain, pan }. Returns the seconds it lasts,
     also when it stays silent (sounds off, no gesture yet, a panel in front), so the caller can keep its timing. */
  var takes = 0;
  X.mumble = function (o) {
    o = o || {};
    var r = talkRng(o.seed, ++takes), total = o.dur > 0 ? clamp(+o.dur, 0.4, 60) : phraseLen(r), t0, said;
    if (!ready() || covered()) return total;
    try {
      t0 = A.ctx.currentTime + 0.03;
      A.K.sweep(A.ctx.currentTime);
      hush(o.seed >>> 0, 1);                        /* a new line replaces the old one: nobody talks over themselves, and no more than two talk at once */
      said = speak(A.K, A.K.ui, t0, o, r, total);
      said.seed = o.seed >>> 0;
      A.said.push(said);
      A.spoken = t0 + total + 0.2;
      A.sp = null;                                  /* the ambience looks again at once: see spokenFor() */
    } catch (e) { /* silent, but the length still holds */ }
    return total;
  };
  /* End the talk that mumble() started: all of it, or one person's (seed). keep: how many other talkers may go on. */
  function hush(seed, keep) {
    var now, i, q, live = [];
    if (!A) return;
    now = A.ctx.currentTime;
    for (i = 0; i < A.said.length; i++) {
      q = A.said[i];
      if (q.until <= now) continue;
      if (seed == null || q.seed === seed) { try { q.cut(now); } catch (e) { /* over already */ } } else live.push(q);
    }
    while (keep != null && live.length > keep) { try { live.shift().cut(now); } catch (e2) { /* over already */ } }
    A.said = live;
    if (!live.length) A.spoken = Math.min(A.spoken, now + 0.1);
  }
  X.hush = function () { hush(null); };
  /* The person being shadowed, while something already speaks for them: the spoken voice (OS.Voice, if that module
     is loaded) or a mumble asked for through OS.Sfx.mumble. The ambience then leaves them out, so nobody talks twice.
     The leaving out lasts a moment longer than the speech, or every pause between two lines would let a stray mumble in. */
  var shadowId = null;                      /* who is being shadowed, from that module's own events */
  function spokenFor() {
    var v = OS.Voice, id = shadowId, now = Date.now(), st;
    try {
      if ((v && v.speaking && v.speaking()) || A.ctx.currentTime < A.spoken) A.spokeAt = now;
      if (now - A.spokeAt > 1200) return null;
      if (id == null && OS.Shadow && OS.Shadow.state) { st = OS.Shadow.state(); id = st && st.active !== false && st.id != null ? st.id : null; }      /* a session older than this listener */
      return id;
    } catch (e) { return null; }
  }

  /* ---- what the page itself asks for ---- */
  var lastSel = null, lastSelAt = 0;
  function cueRank() {
    if (!ready()) return;
    /* a promotion often comes from the very click that rang the "understood" chime: let that finish first */
    X.play('rank', { at: Math.max(A.ctx.currentTime + 0.02, A.busy + 0.1) });
  }
  if (OS.bus) {
    OS.bus.on('person:selected', function (e) {
      var p = e && e.person, now = Date.now();
      if (!p || e.id == null) { lastSel = null; return; }
      if (e.id === lastSel && now - lastSelAt < 250) return;         /* the same pick announced twice */
      lastSel = e.id; lastSelAt = now;
      X.play('select', { level: p.levelIdx, outside: !!p.outside });
    });
    OS.bus.on('shadow:understood', function (e) {
      if (!e || e.value !== true) return;
      if (X.play('chime')) A.busy = A.ctx.currentTime + 0.55;
    });
    OS.bus.on('game:rank', function (e) {
      if (!e || e.promoted !== true) return;
      setTimeout(cueRank, 60);
    });
    OS.bus.on('shadow:started', function (e) { shadowId = e && e.id != null ? e.id : null; if (A) A.sp = null; });
    OS.bus.on('shadow:ended', function () { shadowId = null; if (A) A.sp = null; hush(null); });      /* the talk is over: so is its mumbling */
    OS.bus.on('world:built', function () { if (A && A.T.open) { try { A.T.rest(); } catch (e) { /* closed */ } } });       /* other people now: start listening afresh */
    OS.bus.on('tick', function (e) {
      if (!A || !S.on || A.ctx.state !== 'running') return;
      var now = Date.now(), dt = Math.min(0.1, (e && e.dt) || 0.016), at = A.ctx.currentTime;
      /* frames run in a burst while no time passes (a test fast-forwarding the page): nothing in that is to be heard */
      if (at === A.audioAt) { A.T.has = false; return; }
      A.audioAt = at;
      if (now - A.tickAt > 400) A.T.has = false;                     /* frames stopped for a while: do not read that as a leap */
      A.tickAt = now;
      try {
        A.K.sweep(at);
        A.T.update(dt, sense(SNAP));
        if (SNAP.cov !== A.cov) { A.cov = SNAP.cov; if (A.cov) hush(null); }       /* the map or a panel came in front: a talk in flight stops too */
      } catch (err) { /* a frame without sound is better than a frame without a page */ }
    });
  }
  /* read the page for one frame */
  function sense(s) {
    var st = OS.state, sim = OS.Sim, cam = OS.Cam, pl = sim && sim.player, ws, tl, rn = OS.Render, id;
    s.cov = covered();
    s.open = !!(S.on && st && st.mode === 'walk' && pl && pl.active && !s.cov);
    if (!s.open) return s;
    ws = cam && cam.walkState ? cam.walkState() : null;
    tl = rn && rn.tile ? rn.tile(pl.tile) : null;
    s.grounded = ws ? !!ws.grounded : true; s.flying = ws ? !!ws.flying : false;
    s.frozen = !!(rn && rn.moving && rn.moving());
    s.tile = pl.tile; s.x = pl.x; s.z = pl.z; s.y = pl.y || 0; s.moving = !!pl.moving; s.phase = typeof pl.phase === 'number' ? pl.phase : null;
    s.wx = (tl ? tl.x : 0) + pl.x; s.wy = (tl ? tl.y : 0) + s.y; s.wz = (tl ? tl.z : 0) + pl.z;
    s.yaw = cam && cam.state && isFinite(cam.state.yaw) ? cam.state.yaw : null; s.ry = pl.ry || 0;
    s.ents = sim.ents; s.people = OS.world && OS.world.people;
    id = spokenFor();
    if (id !== A.sp) { A.sp = id; A.T.scan = 0; }           /* someone starts or stops being spoken for: choose again now, not in a fifth of a second */
    s.skipId = id;
    return s;
  }

  if (doc) {
    doc.addEventListener('pointerdown', gesture, true);
    doc.addEventListener('pointerup', gesture, true);          /* the moment a touch counts as a gesture */
    doc.addEventListener('keydown', gesture, true);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) sleep();                    /* the next pointerdown or keydown after coming back wakes it again */
    });
  }

  /* ================================================================
     5. Offline: render a sound without a sound card (the harness measures what it cannot hear)
     ================================================================ */
  /* name: any name play() knows, or
       'mumble'  { voice, seed, dur }                 the talk OS.Sfx.mumble makes
       'typing'  { seed }                             one typist for the whole length
       'wind'    { speed }                            flight at a steady speed, metres a second
       'scene'   { snap: function (t, dt) -> snapshot, fps }   the tracker run over a scripted walk; the result carries its diary
     Options for all: seconds, sampleRate, volume (0..1), take (a number: another set of the small variations),
     start (when the sound begins). The promise carries the context so a caller can watch it work.
     The sound begins 0.6 s into the render, not at once: the limiter of a fresh context holds the level down for its
     first fifth of a second (measured: a note at 0.05 s comes out 3 to 5 dB low), and the page's own context is long
     past that when anything plays. */
  var PREROLL = 0.6;
  var LENGTH = { step: 0.6, jump: 0.7, land: 1, select: 0.8, chime: 1.8, rank: 2.2, key: 0.5, mumble: 10.5, typing: 8, wind: 4, scene: 12 };
  X.render = function (name, o) {
    o = o || {};
    var OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('No OfflineAudioContext here'));
    if (!R[name] && !/^(mumble|typing|wind|scene)$/.test(name)) return Promise.reject(new Error('Unknown sound ' + name));
    var sr = o.sampleRate || 48000, start = o.start == null ? PREROLL : +o.start, secs = o.seconds || (LENGTH[name] || 1.5) + start, ctx = new OAC(2, Math.ceil(sr * secs), sr), clock = { t: 0 };
    var K = Kit(ctx, function () { return clock.t; }), info = { name: name, start: start }, dt = 1 / (o.fps || 60), out, T, st, W;
    K.master.gain.value = gainFor(o.volume == null ? DEFAULT_VOL : o.volume);
    if (o.take) K.rnd = mkrng('cutaway-sfx-take-' + o.take);          /* another take: the same sound with its other small variations */
    if (name === 'mumble') { info.dur = clamp(+o.dur || secs - start - 0.5, 0.4, secs); speak(K, K.ui, info.start, o, talkRng(o.seed, o.take || 1), info.dur); }
    else if (name === 'typing') {
      st = { next: info.start, left: 6, speed: o.speed || 1, r: talkRng(o.seed, 3) };
      typeAhead(K, K.ui, st, 0, secs - 0.2);
      info.dur = secs;
    } else if (name === 'wind') {
      K.world.gain.value = 1;
      W = Wind(K); W.set(0.08 + 0.92 * smooth(((o.speed == null ? 12 : o.speed) - 1) / 16), o.speed == null ? 12 : o.speed, 0, dt);
      info.dur = secs;
    } else if (name === 'scene') {
      T = Tracker(K); T.log = info.log = [];
      for (clock.t = 0; clock.t < secs; clock.t += dt) T.update(dt, o.snap(clock.t, dt, T));
      info.dur = secs;
    } else info.dur = R[name](K, K.ui, info.start, o);
    out = ctx.startRendering().then(function (buffer) { return { buffer: buffer, seconds: secs, sampleRate: sr, info: info }; });
    out.context = ctx;
    return out;
  };
  X.engine = { Kit: Kit, Tracker: Tracker, R: R, gainFor: gainFor, makeup: makeup, surfaceAt: surfaceAt, persona: persona, LIMIT: LIMIT, DEFAULT_VOL: DEFAULT_VOL, MASTER_DB: MASTER_DB, SWING: SWING, RADIUS: RADIUS, MAX_SRC: MAX_SRC };
})(typeof window !== 'undefined' ? window : globalThis);
