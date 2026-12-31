/* Cutaway: the natural voices. Same OS.Voice as js/ui/voice.js, with a better mouth: the lines are spoken by a small speech model
   (Kokoro, Apache 2.0) on the visitor's own graphics card, in a worker (js/ui/voice-worker.js). Nothing is loaded before the visitor
   has said yes once: about 125 MB, kept by the browser. Until the voices are there, where they cannot run, and when they
   turn out too slow, the computer's own voice speaks as before, so the talk never stalls.

     OS.Voice.engine()              'neural' | 'system': who says the next line
     OS.Voice.setEngine(which)      the visitor's choice, kept in the store key 'voiceEngine'; 'neural' is the yes to the download
     OS.Voice.neural()              { choice, state, progress, kept (not from the network), reason, note }: state 'off', 'loading', 'starting', 'ready', 'failed', 'impossible'
     OS.Voice.prepare(text, opts)   make the first sentence of a line that comes soon (opts as for speak)
     OS.Voice.chooser(el)           draws the choice between Simple and Natural into el and keeps it true
   Emits 'voice:changed' like voice.js. The first shadowing asks once, in a bar inside its box; so does the tutorial, in Buddy's panel. */
(function (root) {
  'use strict';
  var OS = root.OS, Voice = OS && OS.Voice, doc = root.document;
  if (!Voice || !Voice.parts || !doc || !root.location || !root.URL) return;
  var P = Voice.parts, Sys = {}, AC = root.AudioContext || root.webkitAudioContext;
  ['available', 'pick', 'speak', 'cancel', 'pause', 'resume', 'speaking', 'paused', 'setRate', 'state', 'retry'].forEach(function (k) { Sys[k] = Voice[k]; });

  var RATE = 24000, PIECE = 110;                                        // samples a second; characters made in one go: short pieces come sooner and leave the picture smoother
  var CAST = { f: ['af_heart'], m: ['am_michael', 'bm_george'] };        // who speaks for a woman and for a man; person.seed picks, always the same one
  var LEVEL = { af_heart: 1.07, am_michael: 1.28, bm_george: 0.9 };     // they were recorded at different levels
  function here(p) { return new root.URL(p, doc.baseURI).href; }
  /* the files, each at a fixed version. On this computer the checks take them from the folder voice-files, so that nothing is downloaded. */
  var local = /^(localhost|127\.0\.0\.1)$/.test(root.location.hostname), BASE = local
    ? { hf: here('voice-files/hf/'), ort: here('voice-files/ort/'), lib: here('voice-files/kokoro-js/kokoro.web.js') }
    : { hf: 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/dd4401a9add81ac692d20e240d22ec9dda82cc29/', ort: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/', lib: 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js' };

  var WHY = {
    frame: 'Natural voices cannot be loaded in this view. They work on bytarc.com/simulator.',
    phone: 'Natural voices need a computer. Here your device speaks with its own voice.',
    browser: 'Natural voices need a recent Chrome or Edge on a computer.',
    memory: 'This computer has too little memory for the natural voices.',
    network: 'The natural voices could not be loaded. Check the connection and try again.',
    slow: 'This computer makes the natural voices too slowly, so the simple voice speaks.',
    start: 'The natural voices did not start here, so the simple voice speaks.'
  };
  function now() { return Date.now(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function safe(f, arg) { if (typeof f === 'function') try { f(arg); } catch (e) { if (root.console) console.error('[voice] callback', e); } }
  function stored() { try { var v = OS.store ? OS.store.get('voiceEngine', null) : null; return v === 'neural' || v === 'system' ? v : null; } catch (e) { return null; } }

  var choice = stored(), N = { state: 'off', progress: 0, reason: '', kept: false };
  /* inside another site's frame (an artifact on claude.ai) the files may not be loaded from elsewhere */
  var framed = root.origin === 'null'; try { framed = framed || (root.top !== root && !root.top.location.href); } catch (e) { framed = true; }
  var beside = false;                                                    // unless copies of them lie beside the page: then those are taken, and only the two scripts come from outside
  if (framed && root.fetch) root.fetch(here('voice-files/beside/list.json')).then(function (r) { return r.ok ? r.json() : null; }).then(function (l) {
    if (!l || !l.parts) return;
    var at = function (f) { return here('voice-files/beside/' + f); };
    beside = true; BASE = { hf: at(''), parts: l.parts.map(at), size: l.size, wasm: at(l.wasm), ort: BASE.ort, lib: BASE.lib };
    paint(); if (choice === 'neural' && N.state === 'off') start();
  })['catch'](function () { /* none there: the note says so */ });
  /* what stands in the way, told without loading anything */
  function obstacle() {
    var n = root.navigator || {}, ua = String(n.userAgent || '');
    if (framed && !beside) return 'frame';
    if (/Android|iPhone|iPad|iPod/.test(ua) || (n.maxTouchPoints > 1 && /Macintosh/.test(ua))) return 'phone';
    if (!n.gpu || !root.Worker || !AC) return 'browser';
    if (n.deviceMemory && n.deviceMemory < 4) return 'memory';
    return '';
  }
  function set(state, more) {
    N.state = state; if (more) for (var k in more) N[k] = more[k];
    paint(); try { if (OS.bus) OS.bus.emit('voice:changed', Voice.state()); } catch (e) { /* nobody listening */ }
  }

  /* ---------- the worker: it makes one sentence at a time ---------- */
  var W = null, busy = null, queue = [], later = [], made = new Map(), madeS = 0, seq = 0, pace = [], late = 0, tries = 0;
  function start() {
    if (W || N.state === 'ready') return;
    var o = obstacle(); if (o) { set('impossible', { reason: o }); return; }
    set('loading', { progress: 0, reason: '', kept: false }); tries = 0; launch();
  }
  function launch() {
    pace = []; late = 0;
    try { W = new root.Worker(here('js/ui/voice-worker.js')); } catch (e) { fail('start'); return; }
    W.onmessage = heard; W.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); fail('start'); };
    W.postMessage({ type: 'load', base: BASE, keep: 'cutaway-voices-1', cast: CAST.f.concat(CAST.m) });
  }
  function letGo() { if (W) { W.onmessage = W.onerror = null; W.terminate(); W = null; } busy = null; queue = []; later = []; }
  function fail(reason) { letGo(); set('failed', { reason: WHY[reason] ? reason : 'start' }); if (cur) handOver(cur); }
  function heard(e) {
    var m = e.data || {}, r, p;
    if (m.type === 'progress') { p = m.total ? m.loaded / m.total : 0; if (m.kept || p >= 1 || p - N.progress >= 0.01) set('loading', { progress: p, kept: !!m.kept }); }
    else if (m.type === 'starting') set('starting', { progress: 1 });
    else if (m.type === 'ready') { set('ready'); if (cur) next(cur); pump(); }
    else if (m.type === 'error') {
      if (m.on === 'load') {
        r = /http|fetch|network|failed to load|import/i.test(m.reason) ? 'network' : /webgpu|adapter/i.test(m.reason) ? 'browser' : 'start';
        if (r === 'network' && ++tries < 3 && root.navigator.onLine !== false) { letGo(); setTimeout(function () { if (choice === 'neural' && !W && N.state !== 'off') launch(); }, 1200 * tries); return; }      // a hiccup: once more, quietly; what was loaded is kept
        if (root.console) console.info('[voice] ' + m.reason); fail(r); return;
      }
      busy = null; if (++late >= 2) fail('start'); else { if (cur) handOver(cur); pump(); }
    } else if (m.type === 'audio') {
      r = busy; busy = null;
      if (r && r.id === m.id) {
        made.set(r.key, trim(m.pcm, r.voice)); madeS += m.pcm.length / RATE;
        made.forEach(function (v, k) { if (madeS > 150 && k !== r.key) { madeS -= v.pcm.length / RATE; made['delete'](k); } });      // two and a half minutes of speech are kept
        pace.push(m.pcm.length / RATE / Math.max(0.001, m.ms / 1000)); if (pace.length > 4) pace.shift();
        if (pace.length >= 3 && Math.max.apply(null, pace) < 1.3) { fail('slow'); return; }
      }
      if (cur) next(cur); pump();
    }
  }
  function pump() {
    if (busy || !W || N.state !== 'ready') return;
    busy = queue.shift() || later.shift() || null; if (!busy) return;
    busy.id = ++seq; W.postMessage({ type: 'say', id: busy.id, text: busy.text, voice: busy.voice, speed: busy.speed });
  }
  /* without the silence around it, at the common level, with soft edges */
  function trim(pcm, voice) {
    var n = pcm.length, a = 0, z = n - 1, i, peak = 0.01, g, out;
    while (a < n && Math.abs(pcm[a]) < 0.006) a++;
    while (z > a && Math.abs(pcm[z]) < 0.006) z--;
    out = pcm.slice(Math.max(0, a - 720), Math.min(n, z + 1680));
    for (i = 0; i < out.length; i++) if (Math.abs(out[i]) > peak) peak = Math.abs(out[i]);
    g = Math.min(LEVEL[voice] || 1, 0.96 / peak);
    for (i = 0; i < out.length; i++) out[i] *= g * Math.min(1, i / 240, (out.length - 1 - i) / 240);
    return { pcm: out, buf: null };
  }

  /* ---------- one line ---------- */
  var ctx = null, cur = null, held = false, timer = null;
  function audio() { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended' && !held) ctx.resume(); return ctx; }
  function lineOf(text, opts) {
    var g = opts.voice === 'm' ? 'm' : 'f', v = P.vary(opts.seed), l = CAST[g], r = OS.rng ? OS.rng((((+opts.seed || 0) >>> 0) ^ 0x2b7e15) || 1)() : 0;
    return { text: text, o: opts, who: l[Math.floor(r * l.length) % l.length], tone: 1 + (v.pitch - 1) * 0.7, own: v.rate, rate: clamp(+opts.rate || 1, 0.6, 1.8),
      list: P.chunks(text, PIECE).filter(function (c) { return /[A-Za-z0-9]/.test(c.say); }), i: 0, at: 0, begun: false, src: null, gain: null, t0: 0, len: 0, marks: [], mi: 0, next: 0, due: 0 };
  }
  /* what the worker is asked for: names with accents are said better without them */
  function order(job, c) {
    var speed = +clamp(job.rate * job.own / job.tone, 0.6, 1.6).toFixed(2), t = c.say.normalize ? c.say.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : c.say;
    return { key: job.who + '|' + speed + '|' + t, text: t, voice: job.who, speed: speed };
  }
  function open(r) { return !made.has(r.key) && !(busy && busy.key === r.key); }
  /* when each word is said: shared out by length; figures and capitals take longer than they look */
  function marksOf(c) {
    var re = /\S+/g, m, out = [], sum = 0;
    while ((m = re.exec(c.say))) {
      out.push({ at: sum, a: c.start + P.back(c, m.index), z: c.start + P.back(c, m.index + m[0].length, true) });
      sum += m[0].length + 1 + (m[0].match(/\d/g) || []).length * 3 + (/^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(m[0]) ? m[0].length * 1.5 : 0) + (/[,;:]$/.test(m[0]) ? 4 : 0);
    }
    out.forEach(function (x) { x.at /= sum || 1; }); return out;
  }
  function next(job) {
    if (cur !== job || job.src) return;
    var c = job.list[job.i], k, r, got;
    if (!c) { finish(job, true, 'end'); return; }
    queue = []; for (k = job.i; k < Math.min(job.list.length, job.i + 3); k++) { r = order(job, job.list[k]); if (open(r)) queue.push(r); }
    later = later.filter(function (x) { return open(x) && !queue.some(function (y) { return y.key === x.key; }); });
    pump();
    if (held) return;
    got = made.get(order(job, c).key);
    if (!got) { if (!job.due) job.due = now() + (N.state === 'ready' ? 4000 + c.say.length * 60 : 8000); return; }
    job.due = 0; play(job, c, got);
  }
  /* how loud the voice is at this moment, for the mouth of whoever speaks (js/ui/acting.js): everything that is said goes through here */
  var ear = null, wave = null, loudest = 0.08;
  function listen(x) { if (!ear) { ear = x.createAnalyser(); ear.fftSize = 1024; wave = new Float32Array(1024); ear.connect(x.destination); } return ear; }
  Voice.level = function () {                                             // 0 to 1, or null when this voice says nothing: the computer's own voice cannot be measured
    if (!cur || !ear) return null;
    if (held || !cur.src) return 0;
    var i, s = 0; ear.getFloatTimeDomainData(wave); for (i = 0; i < 1024; i++) s += wave[i] * wave[i];
    s = Math.sqrt(s / 1024); loudest = Math.max(0.05, s, loudest * 0.9992); return Math.min(1, Math.pow(s / loudest, 0.8));
  };
  function play(job, c, got) {
    var x = audio(), s = x.createBufferSource();
    if (!got.buf) { got.buf = x.createBuffer(1, got.pcm.length, RATE); got.buf.getChannelData(0).set(got.pcm); }
    if (!job.gain) { job.gain = x.createGain(); job.gain.gain.value = job.o.volume == null ? 1 : clamp(+job.o.volume || 0, 0, 1); job.gain.connect(listen(x)); }
    s.buffer = got.buf; s.playbackRate.value = job.tone; s.connect(job.gain);
    job.src = s; job.t0 = Math.max(x.currentTime + 0.015, job.next); job.len = got.pcm.length / RATE / job.tone; job.marks = marksOf(c); job.mi = 0;
    s.onended = function () { if (cur === job && job.src === s) said(job, c); };
    s.start(job.t0);
    if (!job.begun) { job.begun = true; safe(job.o.onstart, { voice: 'natural', local: true, words: true }); }
    if (cur === job) safe(job.o.onsentence, { char: c.start, end: c.start + c.len, index: job.i, count: job.list.length });
  }
  function word(job) { var m = job.marks[job.mi++]; job.at = m.a; safe(job.o.onboundary, { char: m.a, end: Math.max(m.a, m.z), name: 'word' }); }
  function said(job, c) {
    while (cur === job && job.mi < job.marks.length) word(job);
    if (cur !== job) return;
    job.at = c.start + c.len; job.src = null; job.next = ctx.currentTime + (/[.?!]["')\]]?$/.test(c.say) ? 0.22 : 0.07) / job.rate; job.i++; late = 0;
    next(job);
  }
  function tick() {
    var job = cur; if (!job) { clearInterval(timer); timer = null; return; }
    if (held) return;
    if (job.src) {
      if (ctx.state !== 'running') { if (!job.stuck) job.stuck = now(); ctx.resume(); if (now() - job.stuck > 2500) handOver(job); return; }   // the browser does not let the page make a sound
      job.stuck = 0;
      while (cur === job && job.mi < job.marks.length && (ctx.currentTime - job.t0) / job.len >= job.marks[job.mi].at) word(job);
      if (cur === job && ctx.currentTime > job.t0 + job.len + 1.2) said(job, job.list[job.i]);                                              // the end event went missing
    } else if (job.due && now() > job.due) { if (N.state === 'ready' && ++late >= 2) fail('slow'); else handOver(job); }
  }
  function quiet(job) {
    var s = job.src; job.src = null; queue = [];
    if (s) { s.onended = null; try { s.stop(); } catch (e) { /* not started */ } }
    if (job.gain) { try { job.gain.disconnect(); } catch (e2) { /* gone */ } job.gain = null; }
  }
  function finish(job, ok, reason) { if (cur === job) { cur = null; held = false; } quiet(job); safe(job.o.onend, { ok: ok, reason: reason, chars: job.at, voice: 'natural' }); }
  /* the computer's own voice says the rest of the line */
  function handOver(job) {
    var c = job.list[job.i], from = c ? c.start : 0, o = job.o, n = job.i, wasHeld = held; if (cur === job) { cur = null; held = false; } quiet(job);
    var ok = Sys.speak(job.text.slice(from), { voice: o.voice, seed: o.seed, rate: job.rate, volume: o.volume, onstart: job.begun ? null : o.onstart,
      onsentence: function (e) { safe(o.onsentence, { char: e.char + from, end: e.end + from, index: e.index + n, count: e.count + n }); },
      onboundary: function (e) { safe(o.onboundary, { char: e.char + from, end: e.end + from, name: e.name }); },
      onend: function (e) { safe(o.onend, { ok: e.ok, reason: e.reason, chars: e.chars + from, voice: e.voice }); } });
    if (!ok) safe(o.onend, { ok: false, reason: 'error', chars: job.at, voice: 'natural' }); else if (wasHeld) Sys.pause();
  }
  function clicked() { var u = root.navigator && root.navigator.userActivation; return u ? !!u.hasBeenActive : !!Sys.state().armed; }
  function mine() { return choice === 'neural' && (N.state === 'ready' || N.state === 'starting' || (N.state === 'loading' && N.kept)); }

  /* ---------- public: the calls of voice.js, sent to whoever speaks ---------- */
  Voice.engine = function () { return mine() ? 'neural' : 'system'; };
  Voice.setEngine = function (which) {
    if (which !== 'neural' && which !== 'system') return Voice.engine();
    choice = which; try { if (OS.store) OS.store.set('voiceEngine', which); } catch (e) { /* no storage */ }
    if (which === 'neural') start(); else { letGo(); made.clear(); madeS = 0; if (cur) handOver(cur); set('off', { progress: 0, reason: '' }); }
    return Voice.engine();
  };
  Voice.neural = function () { return { choice: choice, state: N.state, progress: N.progress, kept: N.kept, reason: N.reason, note: note() }; };
  Voice.available = function () { return mine() || Sys.available(); };
  Voice.pick = function (g) { return mine() ? { name: 'natural', lang: 'en', gender: g === 'm' ? 'm' : 'f', score: 120, local: true, borrowed: false, pitch: 1, words: true } : Sys.pick(g); };
  Voice.speak = function (text, opts) {
    opts = opts || {}; text = String(text == null ? '' : text);
    if (cur) finish(cur, false, 'cancel');
    if (!mine() || !clicked()) return Sys.speak(text, opts);
    if (Sys.speaking()) Sys.cancel();
    var job = lineOf(text, opts); if (!job.list.length) return false;
    cur = job; held = false; try { audio(); } catch (e) { cur = null; return Sys.speak(text, opts); }
    if (!timer) timer = setInterval(tick, 45);
    next(job); return true;
  };
  Voice.prepare = function (text, opts) {
    if (choice !== 'neural' || N.state !== 'ready' || !text) return false;
    var job = lineOf(String(text), opts || {}), r = job.list[0] && order(job, job.list[0]);
    if (r && open(r) && !later.some(function (x) { return x.key === r.key; })) { later.push(r); if (later.length > 3) later.shift(); pump(); }
    return !!r;
  };
  Voice.cancel = function () { if (cur) finish(cur, false, 'cancel'); return Sys.cancel(); };
  Voice.pause = function () { if (!cur) return Sys.pause(); if (held) return false; held = true; if (ctx) ctx.suspend(); return true; };
  Voice.resume = function () { if (!cur) return Sys.resume(); if (!held) return false; held = false; audio(); if (cur.due) cur.due = now() + 5000; next(cur); return true; };
  Voice.speaking = function () { return !!cur || Sys.speaking(); };
  Voice.paused = function () { return cur ? held : Sys.paused(); };
  Voice.setRate = function (rate) { if (cur) cur.rate = clamp(+rate || 1, 0.6, 1.8); else Sys.setRate(rate); };
  Voice.retry = function () { if (choice === 'neural' && N.state === 'failed') start(); return Sys.retry() || Voice.available(); };
  Voice.state = function () {
    var s = Sys.state(); s.engine = Voice.engine();
    if (mine()) { s.api = true; s.available = true; s.reason = ''; s.f = s.m = 'natural'; }
    if (cur) { s.speaking = true; s.paused = held; } return s;
  };

  /* ---------- the choice in the Sounds area, and the question in the first shadowing ---------- */
  var asking = false, spots = [], bar = null, barT = null;
  function note() {
    var o = N.state === 'impossible' ? N.reason : obstacle(); if (o) return WHY[o];
    if (N.state === 'loading') return N.kept ? 'Getting the natural voices ready.' : 'Loading the natural voices, ' + Math.round(N.progress * 100) + '%. Until then the simple voice speaks.';
    if (N.state === 'starting') return 'Getting the natural voices ready.';
    if (N.state === 'ready') return 'Spoken by your own computer. Nothing you hear is sent anywhere.';
    if (N.state === 'failed') return WHY[N.reason];
    if (asking) return 'A one-time download of about 125 MB, kept in this browser.';
    return choice === 'neural' ? 'The natural voices start with the next shadowing.' : 'The voice that came with this computer.';
  }
  var HTML = '<div class="vo-more"><div class="vo-more__in"><p class="vo-note" role="status"></p><i class="vo-load" aria-hidden="true"><b></b></i>' +
    '<div class="vo-acts"><button type="button" class="btn btn--sm btn--primary" data-vo="yes"></button><button type="button" class="btn btn--sm" data-vo="no"></button></div></div></div>';
  Voice.chooser = function (el) {
    if (!el || spots.indexOf(el) >= 0) return;
    el.classList.add('vo'); el.innerHTML = '<div class="vo-row" role="group" aria-label="Voice of the people you shadow"><span class="kicker">Voices</span><span class="vo-seg">' +
      '<button type="button" data-vo="system">Simple</button><button type="button" data-vo="neural">Natural</button></span></div>' + HTML;
    el.addEventListener('click', press); spots = spots.filter(function (x) { return x.isConnected; }).concat(el); paint();
  };
  function press(e) {
    var b = e.target.closest ? e.target.closest('[data-vo]') : null, k = b && b.getAttribute('data-vo'); if (!k) return;
    if (k === 'neural') { if (choice === 'neural' && N.state !== 'off' && N.state !== 'failed') return; if (choice === 'neural' || N.state === 'failed') Voice.setEngine('neural'); else { asking = true; paint(); } }
    else if (k === 'yes') { asking = false; Voice.setEngine('neural'); }
    else { asking = false; Voice.setEngine('system'); if (bar) shut(0); }
  }
  function paint() {
    var o = obstacle(), going = N.state === 'loading' || N.state === 'starting', on = going || N.state === 'ready' || (choice === 'neural' && N.state === 'off');
    spots.concat(bar ? [bar] : []).forEach(function (el) {
      var inBar = el === bar, q = asking || (inBar && choice == null) || (N.state === 'failed' && N.reason !== 'slow');
      [].forEach.call(el.querySelectorAll('.vo-seg button'), function (b) { var n = b.getAttribute('data-vo') === 'neural'; b.setAttribute('aria-pressed', (n ? on || asking : !on && !asking) ? 'true' : 'false'); b.disabled = n && !!o; });
      el.querySelector('.vo-note').textContent = inBar && choice == null ? 'Hear them in a natural voice? One download of about 125 MB, kept in this browser.' : inBar && N.state === 'ready' ? 'Ready. The natural voice speaks from the next line.' : note();
      el.querySelector('.vo-load').hidden = !going; el.querySelector('.vo-load b').style.transform = 'scaleX(' + (N.state === 'starting' ? 1 : N.progress) + ')'; el.classList.toggle('is-starting', N.state === 'starting' || (going && N.kept));
      el.querySelector('.vo-acts').hidden = !q || !!o;
      el.querySelector('[data-vo="yes"]').textContent = N.state === 'failed' ? 'Try again' : 'Download'; el.querySelector('[data-vo="no"]').textContent = inBar || N.state === 'failed' ? 'Keep the simple voice' : 'Not now';
    });
    if (bar && N.state === 'ready') shut(4500);
  }
  function shut(ms) { clearTimeout(barT); barT = setTimeout(function () { var b = bar; if (!b) return; bar = null; b.classList.remove('is-open'); setTimeout(function () { b.remove(); }, 400); }, ms); }
  function offer(box, on) {
    if (bar && choice == null && box && !box.parentNode.contains(bar)) { clearTimeout(barT); bar.remove(); bar = null; }      // still in the panel that has just shut
    if (bar || choice != null || obstacle() || !box || !on) return;
    bar = doc.createElement('div'); bar.className = 'vo vo-bar'; bar.innerHTML = HTML; bar.addEventListener('click', press);
    box.parentNode.insertBefore(bar, box.nextSibling); paint(); void bar.offsetHeight; bar.classList.add('is-open');
  }
  if (OS.bus) {
    OS.bus.on('shadow:started', function () { if (choice === 'neural' && !obstacle() && N.state === 'off') start(); else offer(doc.querySelector('.sh-dock__top'), !(OS.Shadow && OS.Shadow.voice) || OS.Shadow.voice()); });
    OS.bus.on('shadow:ended', function () { if (bar && choice == null) shut(0); });
    /* the tutorial (js/ui/buddy.js) says when Buddy begins to speak and when it falls silent */
    OS.bus.on('buddy:voice', function (e) {
      if (!e.on) { if (bar && choice == null && bar.closest('.bud')) shut(0); }
      else if (choice === 'neural' && !obstacle() && N.state === 'off') start(); else offer(doc.querySelector('.bud-say'), true);
    });
  }
  /* who said yes before finds the voices ready: they are taken from the browser's store once the building stands */
  if (choice === 'neural' && !obstacle()) root.addEventListener('load', function () { setTimeout(function () { if (choice === 'neural' && N.state === 'off') start(); }, 7000); });
  root.addEventListener('pagehide', function () { if (cur) finish(cur, false, 'cancel'); });
})(typeof window !== 'undefined' ? window : globalThis);
