/* Cutaway: the spoken voice. A thin layer over the browser's speech synthesis (window.speechSynthesis). It finds
   the most natural English voice installed for a woman and for a man, speaks one line at a time, sentence by
   sentence, and tells the caller when the line is over. No audio ships with the page: how natural it sounds
   depends on the voices on the viewer's machine, and a browser or a sandboxed frame may refuse to speak at all.

     OS.Voice.available()             can a line be spoken here? False without the API, after a refusal, and when
                                      voices are installed but none of them is English
     OS.Voice.voices()                the English voices installed, best first: { f: [...], m: [...], other: [...] },
                                      each { name, lang, gender, score, local }
     OS.Voice.pick('f' | 'm')         the voice a woman or a man gets: { name, lang, gender, score, local, borrowed, pitch, words } or null
                                      (words: true once that voice has reported word boundaries, false once it spoke without any)
     OS.Voice.speak(text, opts)       opts { voice: 'f' | 'm', seed, rate, volume, onstart, onsentence, onboundary, onend }. True when
                                      the line was taken. Positions count in characters of `text`:
                                      onsentence({ char, end, index, count }) when a sentence begins to be said (every voice),
                                      onboundary({ char, end, name }) at each word (only voices that report words),
                                      onend({ ok, reason, chars, voice }) once: 'end', or 'cancel', 'interrupted',
                                      'timeout', 'stalled', 'refused', 'gesture', 'error' with ok false
     OS.Voice.cancel()                cut the line          OS.Voice.pause()  OS.Voice.resume()
     OS.Voice.speaking()              a line is being spoken, is about to be, or is paused       OS.Voice.paused()
     OS.Voice.setRate(rate)           for the sentences of the current line that have not started yet
     OS.Voice.setVoice('f' | 'm', name)   a choice by name (null clears it), kept in the store key 'voice' { f, m }
     OS.Voice.state()                 { api, available, reason, voices, english, f, m, speaking, paused, armed }
     OS.Voice.retry()                 forget a refusal and try again (from a click)
     OS.Voice.spoken(text)            the text as the synthesizer gets it (amounts of money spelled out)
   Emits 'voice:changed' on OS.bus when voices arrive, a choice changes or speech turns out to be refused.

   Nothing is spoken before the visitor has clicked, tapped or pressed a key in the page: browsers refuse it, and a
   headless run of the page must stay silent. Every call is safe when speech is missing: it does nothing. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var Voice = (OS.Voice = OS.Voice || {});

  var synth = null, Utter = null;
  try { synth = root.speechSynthesis || null; Utter = root.SpeechSynthesisUtterance || null; } catch (e) { synth = null; }   // a sandboxed frame may throw on the mere access
  var api = !!(synth && Utter && typeof synth.speak === 'function' && typeof synth.cancel === 'function');

  var START_LOCAL = 3500, START_NET = 7000;   // ms a sentence may take to start before it counts as lost (network voices fetch their audio)
  var CANCEL_GAP = 70;                         // ms between cancel() and the next speak(): Chrome and Safari drop an utterance handed over in the same breath
  var LONG_PAUSE = 8000;                       // after a pause this long resume() is not trusted: Chrome has let go of the audio by then
  var MAX_NET = 140, MAX_LOCAL = 240;          // characters per utterance: Chrome cuts a network voice off after about 15 seconds

  function now() { return Date.now(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fn(f) { return typeof f === 'function' ? f : null; }
  function safe(f, arg) { try { f(arg); } catch (e) { if (root.console) console.error('[voice] callback', e); } }
  function emit() { try { if (OS.bus) OS.bus.emit('voice:changed', Voice.state()); } catch (e) { /* nobody listening */ } }
  function storeGet() { try { var v = OS.store ? OS.store.get('voice', null) : null; return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function storeSet(v) { try { if (OS.store) OS.store.set('voice', v); } catch (e) { /* no storage */ } }
  function words(s) { var o = {}; s.split(/\s+/).forEach(function (w) { if (w) o[w] = 1; }); return o; }

  /* ====================================================================================================
     Which voice. Browsers say nothing about gender or quality, so both are read from the name: every system
     ships a known cast, and the better voices carry a mark (Natural, Neural, Premium, Enhanced, Siri, Google).
     ==================================================================================================== */

  var NAMES_F = words(
    'samantha victoria allison ava susan karen moira tessa fiona veena kate serena zoe nicky martha catherine stephanie matilda isha joelle noelle sangeeta agnes kathy princess vicki flo grandma sandy shelley ' +   // macOS, iOS
    'zira hazel heera linda eva hayley ' +                                                                                                                                                                            // Windows
    'aria jenny ana michelle emma libby maisie sonia natasha emily neerja clara molly leah luna yan asilia ezinne rosa imani');                                                                                     // Edge, online
  var NAMES_M = words(
    'alex daniel tom oliver lee rishi fred aaron arthur gordon evan nathan jamie bruce junior ralph eddy grandpa reed rocko ' +
    'david mark george ravi james richard sean ' +
    'guy christopher eric roger steffan andrew brian ryan thomas william connor prabhat liam mitchell luke wayne sam chilemba abeo elimu');
  /* Android names its voices by code (en-us-x-sfg-local). These are the codes whose gender is known. */
  var XCODE = { sfg: 'f', iob: 'f', iog: 'f', tpc: 'f', tpf: 'f', iol: 'm', iom: 'm', tpd: 'm',
    gba: 'f', gbc: 'f', gbg: 'f', fis: 'f', gbb: 'm', gbd: 'm', rjs: 'm', aua: 'f', auc: 'f', aub: 'm', aud: 'm', ahp: 'f', cxx: 'f', enc: 'f', ene: 'm', end: 'm' };
  var NOVELTY = words('albert bad bahh bells boing bubbles cellos wobble deranged good jester hysterical organ pipe superstar trinoids whisper zarvox');   // macOS joke voices: never
  var ELOQUENCE = words('eddy flo grandma grandpa reed rocko sandy shelley');     // macOS 13 and iOS 16: clear but robotic
  var OLD_MAC = words('fred junior kathy ralph bruce agnes vicki princess');      // the voices of the 1990s
  var APPLE = words('samantha victoria allison ava susan karen moira tessa fiona veena kate serena zoe stephanie matilda isha joelle noelle sangeeta daniel tom oliver lee rishi evan nathan jamie');
  var APPLE_NEW = words('aaron nicky arthur martha gordon catherine');            // the compact Siri voices offered as system voices
  var CHILD = words('ana maisie junior');                                         // a child's voice on an adult
  var FAVORITE = { ava: 2, andrew: 2, emma: 1, brian: 1, zoe: 1, samantha: 1, daniel: 1 };   // ties inside one class of quality go to the voices that carry a long text best

  function langOf(v) { return String((v && v.lang) || '').replace(/_/g, '-').toLowerCase(); }   // Android says en_US
  function isEnglish(v) { var l = langOf(v); return l === 'en' || l.indexOf('en-') === 0 || (!l && /english/i.test(String(v.name || ''))); }
  function firstName(name) {
    var n = String(name || '').replace(/^\s*(microsoft|google|apple|samsung|chrome os)\s+/i, '');
    var w = (/^[A-Za-z\u00C0-\u00FF]+/.exec(n) || [''])[0].toLowerCase();
    return w.replace(/(multilingual|expressive|neural|turbo)$/, '');     // Edge: AvaMultilingual, NeerjaExpressive
  }
  function describe(v, k) {
    var name = String(v.name || ''), uri = '';
    try { uri = String(v.voiceURI || ''); } catch (e) { uri = ''; }
    var hay = (name + ' ' + uri).toLowerCase(), first = firstName(name), lang = langOf(v), x, q;
    /* "female" contains "male", and Android writes #female_1: test the longer word first, with letters as the only boundary */
    var g = /(^|[^a-z])(female|woman)([^a-z]|$)/.test(hay) ? 'f' : /(^|[^a-z])(male|man)([^a-z]|$)/.test(hay) ? 'm' : NAMES_F[first] ? 'f' : NAMES_M[first] ? 'm' : null;
    if (!g && /^google us english$/i.test(name)) g = 'f';
    if (!g) { x = /(?:^|[^a-z])en[-_][a-z]{2}-x-([a-z]{3})(?:[^a-z]|$)/.exec(hay); if (x && XCODE[x[1]]) g = XCODE[x[1]]; }
    if (NOVELTY[first]) q = -1;
    else if (/natural|neural/.test(hay)) q = 100;                     // Edge "Online (Natural)", neural voices anywhere
    else if (/premium/.test(hay)) q = 94;                             // Apple, downloaded
    else if (/siri/.test(hay)) q = /compact/.test(hay) ? 74 : 90;
    else if (/enhanced/.test(hay)) q = 84;                            // Apple, downloaded
    else if (/^google\b/.test(hay)) q = 70;                           // Chrome's network voices
    else if (/^microsoft\b/.test(hay)) q = 40;                        // the desktop voices of Windows
    else if (ELOQUENCE[first] || /eloquence/.test(hay)) q = 12;
    else if (OLD_MAC[first]) q = 8;
    else if (/espeak|festival|flite|pico/.test(hay)) q = 4;
    else if (first === 'alex') q = 64;
    else if (APPLE_NEW[first]) q = 62;
    else if (APPLE[first]) q = 50;                                    // the voices every Mac and iPhone has
    else q = 30;                                                      // Android, Chrome OS, anything unknown
    if (q >= 0) {
      q += lang === 'en-us' || lang === 'en-gb' ? 3 : /^en-(ie|au|ca|nz)$/.test(lang) ? 2 : 0;   // any English is fine; these only settle ties
      if (v.localService) q += 2;                                     // works offline and reports each word as it is said
      if (v['default']) q += 1;
      if (CHILD[first]) q -= 30;
      q += FAVORITE[first] || 0;
    }
    return { name: name, lang: String(v.lang || ''), gender: g, score: q, local: !!v.localService, voice: v, k: k };
  }

  var list = [], total = 0, listKey = '', cache = {}, bad = {};
  function load() {
    var vs = [];
    try { vs = synth.getVoices() || []; } catch (e) { vs = []; }
    var key = '', out = [], i, d;
    for (i = 0; i < vs.length; i++) key += (vs[i] && vs[i].name) + '|' + (vs[i] && vs[i].lang) + ';';
    if (key === listKey) return false;
    for (i = 0; i < vs.length; i++) {
      if (!vs[i] || !isEnglish(vs[i])) continue;
      d = describe(vs[i], i);
      if (d.score >= 0) out.push(d);
    }
    out.sort(function (a, b) { return b.score - a.score || a.k - b.k; });
    list = out; total = vs.length; listKey = key; cache = {};
    emit();
    return true;
  }
  /* The voice for a gender: the visitor's own choice if it is installed, else the best of that gender. A voice of
     unknown gender loses 15 points, one of the other gender 40: it is used only when nothing else is there. */
  function pickFor(g) {
    if (g !== 'f' && g !== 'm') g = null;
    var key = g || 'any';
    if (cache[key] !== undefined) return cache[key];
    var want = g ? storeGet()[g] : null, best = null, bestS = -1e9, i, d, s;
    if (want && !bad[want]) for (i = 0; i < list.length; i++) if (list[i].name === want) return (cache[key] = list[i]);
    for (i = 0; i < list.length; i++) {
      d = list[i]; if (bad[d.name]) continue;
      s = d.score - (!g || d.gender === g ? 0 : d.gender == null ? 15 : 40);
      if (s > bestS) { bestS = s; best = d; }
    }
    return (cache[key] = best);
  }
  /* A woman's line in a man's voice (or the reverse) is moved far enough to be told apart; a voice nobody can
     place leans the right way. Not every engine obeys pitch. */
  function basePitch(d, g) {
    if (!g) return 1;
    if (!d) return g === 'f' ? 1.15 : 0.8;
    if (d.gender === g) return 1;
    if (d.gender == null) return g === 'f' ? 1.18 : 0.84;
    return g === 'f' ? 1.5 : 0.62;
  }
  /* each person a little higher or lower, a little quicker or slower, always the same for the same person */
  function vary(seed) {
    var r = null;
    try { r = OS.rng ? OS.rng((((+seed || 0) >>> 0) ^ 0x51ed27) || 1) : null; } catch (e) { r = null; }
    var a = r ? r() : 0.5, b = r ? r() : 0.5;
    return { pitch: 0.93 + a * 0.14, rate: 0.96 + b * 0.08 };
  }

  /* ====================================================================================================
     What is said. The line is cut into sentences (long ones at a comma), and amounts of money are spelled
     the way a person says them. Every piece remembers where it sits in the line, so a word boundary reported
     by the synthesizer can be turned back into a position in the text on screen.
     ==================================================================================================== */

  var RE_SAY = /€\s?(\d+(?:[.,]\d+)*)\s?(k|K|m|M|bn|B)?(?![A-Za-z0-9])|\bIT\b/g;
  function spoken(src) {
    var map = [], out = '', last = 0, m, rep;
    RE_SAY.lastIndex = 0;
    while ((m = RE_SAY.exec(src))) {
      if (m[0] === 'IT') rep = 'I T';                                        // the department, not the pronoun
      else rep = m[1] + (!m[2] ? '' : /k/i.test(m[2]) ? ' thousand' : /^m$/i.test(m[2]) ? ' million' : ' billion') + (m[1] === '1' && !m[2] ? ' euro' : ' euros');
      out += src.slice(last, m.index);
      map.push({ o: out.length, ol: rep.length, s: m.index, sl: m[0].length });
      out += rep; last = m.index + m[0].length;
    }
    return { say: out + src.slice(last), map: map.length ? map : null };
  }
  /* a position in the spoken sentence -> a position in the sentence as written. Inside a rewritten amount every
     word stands for the whole amount: its start when a word begins there, its end when a word ends there. */
  function back(c, k, end) {
    var m = c.map, d = 0, i, r;
    if (m) for (i = 0; i < m.length; i++) {
      r = m[i];
      if (k < r.o) break;
      if (k < r.o + r.ol) return end && k > r.o ? r.s + r.sl : r.s;
      d = (r.s + r.sl) - (r.o + r.ol);
    }
    return clamp(k + d, 0, c.len);
  }
  function chunks(text, max) {
    var out = [], re = /([.?!]["')\]]?)\s+(?=["'(\[]?[A-Z€0-9])/g, last = 0, m;
    function one(a, z) { var sp = spoken(text.slice(a, z)); out.push({ start: a, len: z - a, say: sp.say, map: sp.map }); }
    function add(a, z) {
      var lim, cut, k;
      while (a < z && /\s/.test(text.charAt(a))) a++;
      while (z > a && /\s/.test(text.charAt(z - 1))) z--;
      while (z - a > max) {
        lim = a + max; cut = -1;
        for (k = lim; k > a + max * 0.45 && cut < 0; k--) if (/[,;:]/.test(text.charAt(k - 1)) && /\s/.test(text.charAt(k))) cut = k;
        for (k = lim; k > a + max * 0.45 && cut < 0; k--) if (/\s/.test(text.charAt(k))) cut = k;
        if (cut < 0) cut = lim;
        one(a, cut); a = cut;
        while (a < z && /\s/.test(text.charAt(a))) a++;
      }
      if (z > a) one(a, z);
    }
    while ((m = re.exec(text))) { add(last, m.index + m[1].length); last = re.lastIndex; }
    add(last, text.length);
    return out;
  }

  /* ====================================================================================================
     Speaking. One line at a time, and of that line one sentence at a time is with the synthesizer: that is
     what makes a cut, a pause and a lost sentence manageable. A clock looks at it four times a second,
     because start and end events go missing in every browser now and then.
     ==================================================================================================== */

  var cur = null, held = false, seq = 0, watchT = null, cutAt = 0;
  var doc = root.document || null, listening = false, GESTURES = ['pointerup', 'mousedown', 'keydown', 'touchend', 'click'];
  var blocked = false, why = '', fails = 0, armed = false, unlocked = false;
  var heard = {};          // voice name -> true once it has reported a word, false once it spoke a sentence without reporting any

  function watchOn() { if (!watchT) watchT = setInterval(watch, 250); }
  function watchOff() { if (watchT) { clearInterval(watchT); watchT = null; } }
  function hush() {
    try {
      if (synth.speaking || synth.pending) cutAt = now();                 // something was really cut: the next utterance keeps its distance
      synth.cancel();
      if (synth.paused) synth.resume();                                    // cancel() leaves the paused flag standing, and a paused synthesizer starts nothing
    } catch (e) { /* refused: nothing to stop */ }
  }
  /* let go of the utterance in flight: its late events must not be taken for those of the next one */
  function release(job) {
    job.tok++;
    if (job.timer) { clearTimeout(job.timer); job.timer = null; }
    if (job.check) { clearTimeout(job.check); job.check = null; }
    var u = job.u; job.u = null;
    if (u) { try { u.onstart = u.onend = u.onerror = u.onboundary = u.onresume = null; } catch (e) { /* ignore */ } }
  }
  function done(job, ok, reason) {
    if (cur === job) { cur = null; held = false; watchOff(); }
    release(job);
    var cb = job.onend; job.onend = null;
    if (cb) safe(cb, { ok: !!ok, reason: reason, chars: job.at, voice: job.name });
  }
  /* a sentence that never started, stopped half way or was refused. Twice in a row, or one plain refusal,
     and speech counts as unavailable here: the caller's button shows it and nothing else changes. */
  function lost(job, reason) {
    hush();
    var was = blocked;
    if (reason === 'refused') { blocked = true; why = 'refused'; }
    else if (++fails >= 2) { blocked = true; why = reason === 'timeout' ? 'silent' : 'failed'; }
    done(job, false, reason);
    if (blocked && !was) emit();
  }
  function drop(reason) {
    var job = cur; if (!job) return;
    cur = null; held = false; watchOff();
    release(job); hush();
    var cb = job.onend; job.onend = null;
    if (cb) safe(cb, { ok: false, reason: reason, chars: job.at, voice: job.name });
  }
  function adopt(job, d) {
    job.voice = d ? d.voice : null; job.name = d ? d.name : ''; job.local = d ? d.local : false;
    job.pitch = basePitch(d, job.g) * job.vary.pitch;
  }
  function begun(job) {
    if (job.began) return;
    job.began = now(); fails = 0;
    var c = job.chunks[job.i];
    if (!job.started) { job.started = true; if (job.onstart) safe(job.onstart, { voice: job.name, local: job.local, words: heard[job.name] }); }
    if (cur === job && c && job.onsentence) safe(job.onsentence, { char: c.start, end: c.start + c.len, index: job.i, count: job.chunks.length });
  }
  function word(job, c, e) {
    var ci = e ? +e.charIndex : NaN, len = e && e.name !== 'sentence' ? +e.charLength : 0, mm;
    if (!(ci >= 0)) return;
    var at = job.from + ci;
    if (at >= c.say.length) return;
    if (!(len > 0)) { mm = /^\S+/.exec(c.say.slice(at)); len = mm ? mm[0].length : 1; }   // Safari gives no length
    job.cb++; job.bounds++; job.lastAt = at; job.lastEnd = Math.min(c.say.length, at + len);
    if (job.name) heard[job.name] = true;
    var a = c.start + back(c, at), z = c.start + back(c, job.lastEnd, true);
    job.at = a;
    if (job.onboundary) safe(job.onboundary, { char: a, end: Math.max(a, z), name: 'word' });
  }
  function sentenceOver(job) {
    var c = job.chunks[job.i], share;
    if (job.name && !job.cb && heard[job.name] === undefined) heard[job.name] = false;
    release(job);
    fails = 0;
    if (held) {
      /* Over while on hold. If it ended the moment it was asked to pause and was not nearly done, the pause ended it
         (Android does that): it is said again on resume, from the last word that was heard. If it ended later, this
         system does not pause at all and the sentence was simply said to its end. */
      share = job.cb ? job.lastEnd / Math.max(1, c.say.length) : (job.pausedAt - job.began - job.heldMs) / Math.max(1, job.expMs);
      if (!job.began || (now() - job.pausedAt < 350 && share < 0.75)) { if (job.lastAt > job.from) job.from = job.lastAt; }
      else { job.i++; job.from = 0; job.at = c.start + c.len; }
      job.waiting = true;
      return;
    }
    job.i++; job.from = 0; job.at = c.start + c.len;
    if (job.i >= job.chunks.length) done(job, true, 'end'); else say(job);
  }
  function broke(job, err) {
    err = String(err || '');
    if (err === 'interrupted' || err === 'canceled') {
      if (held) { sentenceOver(job); return; }
      done(job, false, 'interrupted');                                  // somebody else emptied the queue
      return;
    }
    if (err === 'not-allowed') {
      /* Refused. If the browser itself has not counted a click yet (the first key was Escape, say), that is no verdict
         on this page: wait for the next real click. Otherwise speech is not allowed here. */
      var ua = null;
      try { ua = root.navigator && root.navigator.userActivation; } catch (e) { ua = null; }
      if (ua && ua.hasBeenActive === false) { armed = false; listen(); hush(); done(job, false, 'gesture'); return; }
      lost(job, 'refused');
      return;
    }
    if (job.name && !job.swapped && /^(network|voice-unavailable|language-unavailable|synthesis-unavailable|synthesis-failed)$/.test(err)) {
      /* this voice cannot be had right now: the next best takes over, from this sentence on. Without a network that
         goes for every network voice, so the choice falls on one that is installed. */
      bad[job.name] = 1; cache = {};
      if (err === 'network') list.forEach(function (x) { if (!x.local) bad[x.name] = 1; });
      var d = pickFor(job.g);
      if (d && d.name !== job.name) { job.swapped = true; release(job); adopt(job, d); emit(); say(job); return; }
    }
    lost(job, 'error');
  }
  /* hand the next sentence to the synthesizer */
  function say(job) {
    if (cur !== job || job.u) return;
    job.timer = null;
    if (held) { job.waiting = true; return; }
    var c = job.chunks[job.i], txt, u, tok;
    if (!c) { done(job, true, 'end'); return; }
    txt = job.from > 0 ? c.say.slice(job.from) : c.say;
    if (!/[A-Za-z0-9]/.test(txt)) { job.i++; job.from = 0; say(job); return; }     // nothing to pronounce
    try {
      u = new Utter(txt);
      if (job.voice) { u.voice = job.voice; u.lang = job.voice.lang || 'en-US'; } else u.lang = 'en-US';
      u.rate = clamp(job.rate * job.vary.rate, 0.5, 2); u.pitch = clamp(job.pitch, 0, 2); u.volume = job.volume;
    } catch (e) { lost(job, 'error'); return; }
    tok = ++job.tok;
    function mine() { return cur === job && job.tok === tok; }
    job.u = u; job.sent = now(); job.began = 0; job.heldMs = 0; job.quiet = 0; job.cb = 0; job.waiting = false;
    if (!job.from) { job.lastAt = 0; job.lastEnd = 0; }
    job.expMs = txt.length * 72 / u.rate + 600; job.maxMs = job.expMs * 2.2 + 4000;
    u.onstart = function () { if (mine()) begun(job); };
    u.onboundary = function (e) { if (mine()) { begun(job); word(job, c, e); } };
    u.onend = function () { if (mine()) sentenceOver(job); };
    u.onerror = function (e) { if (mine()) broke(job, e && e.error); };
    try { if (synth.paused) synth.resume(); synth.speak(u); } catch (e2) { lost(job, 'error'); return; }
    watchOn();
  }
  function watch() {
    var job = cur;
    if (!job) { watchOff(); return; }
    if (held) return;                                                      // on hold no deadline runs
    if (!job.u) {                                                          // between two sentences: the next one is on a timer, or should be
      if (!job.timer && ++job.idle > 8) { job.idle = 0; say(job); }
      return;
    }
    job.idle = 0;
    var t = now(), sp = false, pe = false;
    try { sp = !!synth.speaking; pe = !!synth.pending; } catch (e) { /* counts as silent */ }
    if (!job.began) {
      if (t - job.sent < (job.local ? START_LOCAL : START_NET)) return;
      if (sp) { begun(job); return; }                                      // speaking by its own account: only the start event is missing
      lost(job, 'timeout');
      return;
    }
    var ran = t - job.began - job.heldMs;
    if (!sp && !pe) { if (++job.quiet >= 2 && ran > 400) sentenceOver(job); return; }   // the end event went missing
    job.quiet = 0;
    if (ran > job.maxMs) lost(job, 'stalled');
  }
  /* say the sentence in flight once more, from the last word that was heard */
  function again(job) {
    release(job);
    if (job.lastAt > job.from) job.from = job.lastAt;
    hush();
    job.timer = setTimeout(function () { say(job); }, CANCEL_GAP);
  }

  /* ====================================================================================================
     Public
     ==================================================================================================== */

  Voice.available = function () { return api && !blocked && !(total > 0 && !list.length); };
  Voice.voices = function () {
    var out = { f: [], m: [], other: [] };
    list.forEach(function (d) { out[d.gender || 'other'].push({ name: d.name, lang: d.lang, gender: d.gender, score: d.score, local: d.local }); });
    return out;
  };
  Voice.pick = function (g) {
    var d = api ? pickFor(g) : null;
    if (!d) return null;
    g = g === 'f' || g === 'm' ? g : null;
    return { name: d.name, lang: d.lang, gender: d.gender, score: d.score, local: d.local, borrowed: !!g && d.gender !== g, pitch: basePitch(d, g),
      words: heard[d.name] === undefined ? null : heard[d.name] };         // has it reported the words it speaks: yes, no, not heard yet
  };
  Voice.setVoice = function (g, name) {
    if (g !== 'f' && g !== 'm') return false;
    var st = storeGet(), next = { f: st.f || null, m: st.m || null };
    next[g] = name ? String(name) : null;
    storeSet(next); cache = {};
    emit();
    return true;
  };
  Voice.speak = function (text, opts) {
    opts = opts || {};
    text = String(text == null ? '' : text);
    if (cur) drop('cancel');                                               // one voice at a time: the line before is cut
    if (!api || !armed || !Voice.available() || !/[A-Za-z0-9]/.test(text)) return false;
    var g = opts.voice === 'f' || opts.voice === 'm' ? opts.voice : null;
    var job = { id: ++seq, g: g, chunks: null, i: 0, from: 0, at: 0, tok: 0, u: null, timer: null, check: null,
      vary: vary(opts.seed), rate: clamp(+opts.rate || 1, 0.6, 1.8), volume: opts.volume == null ? 1 : clamp(+opts.volume || 0, 0, 1),
      onend: fn(opts.onend), onstart: fn(opts.onstart), onsentence: fn(opts.onsentence), onboundary: fn(opts.onboundary),
      started: false, bounds: 0, cb: 0, waiting: false, swapped: false, lastAt: 0, lastEnd: 0, began: 0, sent: 0, heldMs: 0, quiet: 0, idle: 0, pausedAt: 0, expMs: 0, maxMs: 0 };
    adopt(job, pickFor(g));
    job.chunks = chunks(text, job.local ? MAX_LOCAL : MAX_NET);
    if (!job.chunks.length) return false;
    cur = job; held = false;
    hush();                                                                // an empty queue, and a synthesizer that is not left paused
    var wait = CANCEL_GAP - (now() - cutAt);
    if (wait > 0) job.timer = setTimeout(function () { say(job); }, wait); else say(job);
    return cur === job;
  };
  Voice.cancel = function () {
    if (cur) drop('cancel'); else if (api && armed) hush();
    return true;
  };
  Voice.pause = function () {
    var job = cur;
    if (!job || held) return false;
    held = true; job.pausedAt = now();
    if (job.check) { clearTimeout(job.check); job.check = null; }
    if (job.u) { try { synth.pause(); } catch (e) { /* the sentence runs on; nothing new starts */ } }
    return true;
  };
  Voice.resume = function () {
    var job = cur;
    if (!job || !held) return false;
    held = false;
    var away = now() - (job.pausedAt || now());
    if (!job.u) {                                                          // paused between two sentences, or the pause ended the one in flight
      if (!job.timer) { job.waiting = false; hush(); job.timer = setTimeout(function () { say(job); }, CANCEL_GAP); }
      return true;
    }
    job.heldMs += away;
    if (!job.began) job.sent = now();                                      // paused before it started: the wait for its start begins again
    if (away > LONG_PAUSE) { again(job); return true; }
    try { synth.resume(); } catch (e) { again(job); return true; }
    job.check = setTimeout(function () {                                   // a pause that never resumes: look, and say the sentence again if it did not come back
      job.check = null;
      if (cur !== job || held || !job.u) return;
      var sp = false, pa = true;
      try { sp = !!synth.speaking; pa = !!synth.paused; } catch (e2) { sp = false; }
      if (pa || !sp) again(job);
    }, 900);
    return true;
  };
  Voice.speaking = function () { return !!cur; };
  Voice.paused = function () { return !!cur && held; };
  Voice.setRate = function (rate) { if (cur) cur.rate = clamp(+rate || 1, 0.6, 1.8); };
  Voice.spoken = function (text) { return spoken(String(text == null ? '' : text)).say; };
  Voice.state = function () {
    var f = api ? pickFor('f') : null, m = api ? pickFor('m') : null;
    return { api: api, available: Voice.available(), reason: !api ? 'missing' : blocked ? why : total > 0 && !list.length ? 'no-english' : '',
      voices: total, english: list.length, f: f ? f.name : null, m: m ? m.name : null, speaking: !!cur, paused: !!cur && held, armed: armed };
  };
  Voice.retry = function () {
    if (!api) return false;
    blocked = false; why = ''; fails = 0; bad = {}; cache = {};
    emit();
    return Voice.available();
  };
  /* The page has had its click: speech may start. iOS speaks only if the first utterance of a page is handed over
     inside a tap, so a silent one goes out right here and every later line is allowed. */
  Voice.unlock = function () {
    armed = true;
    if (unlocked || !api) return;
    unlocked = true;
    if (cur) return;
    try { var u = new Utter(' '); u.volume = 0; u.rate = 2; synth.speak(u); } catch (e) { /* refused: the first line will find out */ }
  };

  /* how a line is cut, spelled out and varied: js/ui/voice-natural.js speaks by the same rules */
  Voice.parts = { chunks: chunks, back: back, vary: vary };

  if (!api) return;

  /* voices arrive late in Chrome and on Android, and not every browser says when */
  load();
  try {
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', load);
    else synth.onvoiceschanged = load;
  } catch (e) { /* the polls below still find them */ }
  [250, 800, 2000, 5000].forEach(function (ms) { setTimeout(function () { if (!total) load(); }, ms); });

  listen();
  if (doc && root.addEventListener) {
    /* leaving the page must not leave a voice talking in an empty room */
    root.addEventListener('pagehide', function () { if (cur) drop('cancel'); });
    root.addEventListener('online', function () { bad = {}; cache = {}; });       // the network is back: its voices get another chance
  }

  /* the first click, tap or key press of a visitor arms the voice */
  function onGesture(e) {
    if (e && e.isTrusted === false) return;                                // a scripted event is not a visitor
    unlisten();
    Voice.unlock();
  }
  function listen() {
    if (listening || !doc || !doc.addEventListener) return;
    listening = true;
    GESTURES.forEach(function (ev) { doc.addEventListener(ev, onGesture, true); });
  }
  function unlisten() {
    listening = false;
    GESTURES.forEach(function (ev) { doc.removeEventListener(ev, onGesture, true); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
