/* Cutaway: people act while they talk. Whoever speaks, and everybody close to the camera, gets a face that moves and arms with
   elbows. The mouth forms the words and follows the loudness of the voice, the eyes blink and look at the listener, brows, head and
   body go along, and the hands make gestures that fit what is being said, with rests in between and a temper of their own per person.
   Where the head is too small on the screen to see any of it, a live close-up of the face appears in the speech bubble.

     OS.Act.speak(id, what)   for whoever lets somebody talk: { text, at: letters said so far, on, level: 0 to 1 } (only text is needed),
                              true: they talk, the words are not known, false: done. Who is shadowed is looked after here already.
     OS.Act.state(id)         what somebody is doing at this moment (tests), or null
   js/render.js asks for the rest: reset, frame, slot, draw, fresh, tint. The close-up is css/acting.css. At most MAX people act at a time (FEW with the quality 'Fastest'), each with EXTRA more boxes.
   Nothing is allocated per frame, and everything that looks random comes from the person's own seed. Works in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), Act = (OS.Act = {}), doc = root.document, PI = Math.PI;
  var MAX = 40, FEW = 26, PARTS = 15, EXTRA = 23, NEAR = 22, FAR = 26;                          // metres: from FAR to NEAR the acting fades in
  Act.MAX = MAX; Act.PARTS = PARTS; Act.EXTRA = EXTRA;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function soft(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function wrap(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }

  /* ====================================================================================================
     1. Reading a line: what the mouth does letter by letter, and which gesture goes with which words.
     Everything is measured in letters: a letter is one unit, a comma or a full stop is a pause of a few.
     ==================================================================================================== */
  /* how open, how wide (-1 round, 1 wide), teeth, tongue, how long */
  var SHAPE = { ' ': [0.12, 0, 0.1, 0, 1], '.': [0, 0, 0, 0, 1], M: [0, 0.05, 0, 0, 1], A: [1, 0.15, 0.25, 0.25, 1.5], O: [0.74, -0.62, 0, 0, 1.5], U: [0.36, -1, 0, 0, 1.3], E: [0.6, 0.5, 0.35, 0.1, 1.25], I: [0.32, 0.95, 0.6, 0, 1.25],
    F: [0.14, 0.15, 1, 0, 1], S: [0.2, 0.5, 1, 0, 0.85], T: [0.28, 0.3, 0.7, 0.4, 0.6], R: [0.34, -0.4, 0.2, 0, 0.7], J: [0.34, -0.55, 0.9, 0, 1], K: [0.42, 0.1, 0.1, 0, 0.6], L: [0.44, 0.25, 0.25, 1, 0.75], D: [0.3, 0.25, 0.4, 1, 0.8] };
  var DIGIT = ['ziro', 'wan', 'tu', 'thri', 'for', 'faiv', 'siks', 'sevn', 'eit', 'nain'];
  var NAMES = { A: 'EI', B: 'MI', C: 'SI', D: 'TI', E: 'I', F: 'EF', G: 'JI', H: 'EIJ', I: 'AI', J: 'JEI', K: 'KEI', L: 'EL', M: 'EM', N: 'ET', O: 'OU', P: 'MI', Q: 'KIU', R: 'AR', S: 'ES', T: 'TI', U: 'IU', V: 'FI', W: 'TAMIU', X: 'EKS', Y: 'UAI', Z: 'SI' };
  var SOUND = [[/^i$/, 'AI'], [/^you/, 'IU'], [/^(to|do|who)$/, 'TU'], [/igh/g, 'AI'], [/^([^aeiou]+)y$/, '$1AI'], [/i([^aeiouwr])e(s|d)?$/, 'AI$1$2'], [/a([^aeiouwr])e(s|d)?$/, 'EI$1$2'], [/o([^aeiouwr])e(s|d)?$/, 'O$1$2'], [/u([^aeiouwr])e(s|d)?$/, 'IU$1$2'],
    [/[ts]ion/g, 'JET'], [/tch|sh|ch/g, 'J'], [/th/g, 'D'], [/ph|gh$/g, 'F'], [/wh|qu/g, 'U'], [/ck|ng/g, 'K'], [/oo/g, 'U'], [/ou|ow/g, 'AU'], [/oa|oe|au|aw/g, 'O'], [/ee|ea|ie/g, 'I'], [/ai|ay|ei|ey/g, 'EI'],
    [/([AEIOUaeiou].*)e$/, '$1'], [/[bpm]/g, 'M'], [/c(?=[eiyEI])|[sz]/g, 'S'], [/[ckgqxh]/g, 'K'], [/[tdn]/g, 'T'], [/[fv]/g, 'F'], [/j/g, 'J'], [/w/g, 'U'], [/[yi]/g, 'I'], [/l/g, 'L'], [/r/g, 'R'], [/a/g, 'A'], [/[eu]/g, 'E'], [/o/g, 'O'], [/[^A-Z]/g, ''], [/(.)\1+/g, '$1']];
  function sounds(word) {
    var w = word.normalize ? word.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : word, i, out = '';
    if (/^[A-Z]{2,5}s?$/.test(w)) { for (i = 0; i < w.length; i++) out += NAMES[w[i]] || 'S'; return out; }
    w = w.toLowerCase().replace(/\u20ac/g, 'iuro').replace(/%/g, 'persent').replace(/\d/g, function (d) { return DIGIT[+d]; });
    for (i = 0; i < SOUND.length; i++) w = w.replace(SOUND[i][0], SOUND[i][1]);
    return w || 'E';
  }
  var LIGHT = ' a an the of to and or is are was were be been in on at it its for with as by from that than but so if i we you my our your me us he she they them his her do does did have has had can could will would this there not am ';

  /* which gesture fits which words: the one that fits best is made, with a little luck, and not the same one twice in a row */
  var FITS = [
    [/\b(hi|hello|hey|good (morning|afternoon|evening)|goodbye|bye|see you|welcome)\b/, 'wave', 12],
    [/\b(let me think|good question|hm+|maybe|perhaps|i think|i guess|i wonder|depends|probably)\b/, 'chin', 8],
    [/\b(no one|nobody|nothing|cannot|can't|don't|doesn't|didn't|won't|isn't|never|without|none|no|not)\b/, 'no', 7],
    [/\b(problems?|stuck|slows?|slowly|waits?|waiting|late|delays?|errors?|mistakes?|wrong|goes wrong|hurts?|missing|chas(e|es|ing)|heavy|hard|difficult|pressure|risks?|pain|lost|twice|suspicious|disputed|worst|annoying)\b/, 'press', 6],
    [/\bfrom\b.+\bto\b|\bbetween\b.+\band\b|\bby hand\b.+\bwith ai\b/, 'span', 6.5],
    [/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|first|second|third|half|percent|\d[\d.,]*)\b|\d/, 'count', 4.6],
    [/\b(all|every|everyone|everybody|everything|whole|together|team|department|company|building|altogether|same)\b/, 'all', 4],
    [/\b(here|this|these|look|show|floor|desk|screen|right here|over there)\b/, 'here', 3.8],
    [/\b(then|next|after|after that|finally|once|step|starts?|begins?|now|later)\b/, 'next', 3.6],
    [/\b(send|sends|sent|give|gives|pays?|paid|hands?|receives?|gets?|goes to|requests?|deliver|share)\b/, 'give', 3.3],
    [/\b(you|your|yours|you're)\b/, 'you', 3.5], [/\b(i|i'm|i'll|me|my|mine|myself)\b/, 'self', 3.1],
    [/\b(yes|sure|of course|exactly|right|glad|thanks?|nice|good|great|happy)\b/, 'yes', 3],
    [/\b(most|many|more|lots?|big|large|huge|long|hours|days|weeks|months|years|important)\b/, 'big', 3],
    [/\b(few|little|small|short|less|only|just|quick|quickly|seconds|minutes)\b/, 'small', 2.7],
    [/\b(writes?|types?|enters?|e-?mails?|spreadsheet|computer|system|ai|machine|software|numbers)\b/, 'type', 2.6]];
  var PLAIN = ['beat', 'beat', 'open', 'roll', 'beat', 'open'];
  var FINGERS = { one: 1, first: 1, two: 2, second: 2, three: 3, third: 3, four: 4, five: 5 };
  var JOIN = ' and but because so when if while which who then or although before after ';

  /* everything about one line, made once when it starts. P: the temper of whoever says it */
  function read(text, P, seed) {
    var T = { text: text, len: 0, n: 0, u: [], o: [], d: [], e: [], g: [], wa: [], wu: [], we: [], cues: [], beats: [], stops: [] }, re = /\S+/g, m, u = 0, rnd = OS.rng((seed ^ OS.hash(text)) >>> 0 || 1);
    var cl = null, clauses = [], lastBeat = -9;
    function put(at, s, k) { T.u.push(at); T.o.push(s[0] * k); T.d.push(s[1]); T.e.push(s[2]); T.g.push(s[3]); }
    while ((m = re.exec(text))) {
      var core = m[0].replace(/^[^A-Za-z0-9\u20ac\u00c0-\u024f]+|[^A-Za-z0-9%\u00c0-\u024f]+$/g, ''), low = core.toLowerCase(), pause = /[.?!]["')\]]*$/.test(m[0]) ? 6.5 : /[;:]$/.test(m[0]) ? 4 : /[,\u2026]$/.test(m[0]) ? 3 : 0, i, k, sum = 0, at = u;
      T.wa.push(m.index); T.wu.push(u);
      if (core) {
        var light = LIGHT.indexOf(' ' + low + ' ') >= 0, snd = sounds(core), len = core.length + (core.match(/\d/g) || []).length * 2.6 + (/^[A-Z]{2,5}s?$/.test(core) ? core.length * 1.6 : 0);
        for (i = 0; i < snd.length; i++) sum += SHAPE[snd[i]][4];
        for (i = 0, k = 0; i < snd.length; i++) { put(u + k / sum * len, SHAPE[snd[i]], light ? 0.62 : i < 3 ? 1.05 : 0.9); k += SHAPE[snd[i]][4]; }
        if (cl && cl.n >= 4 && JOIN.indexOf(' ' + low + ' ') >= 0) cl = null;                  // a new thought begins
        if (!cl) { cl = { a: m.index, z: 0, ue: 0, n: 0, q: false, w: T.wa.length - 1 }; clauses.push(cl); }
        cl.n++; u += len;
        if (!light && core.length > 3 && at - lastBeat > 7) { T.beats.push(at + 0.5); lastBeat = at; }
      }
      T.we.push(u); if (cl) { cl.z = m.index + m[0].length; cl.ue = u; }
      if (pause) { put(u, SHAPE['.'], 1); if (cl) cl.q = /\?/.test(m[0]); if (pause > 6) T.stops.push(u); u += pause; cl = null; }
      else { put(u, SHAPE[' '], 1); u += 0.7; }
    }
    put(u, SHAPE['.'], 1); T.n = T.u.length; T.len = u;
    /* gestures: one per clause at most, and a clause without one now and then */
    var last = '', before = '', run = 0;
    clauses.forEach(function (c) {
      var t = text.slice(c.a, c.z).toLowerCase().replace(/\u2019/g, "'"), best = null, bs = 2.2 + rnd() * 1.6, f, r, s, w;
      for (f = 0; f < FITS.length; f++) if ((r = FITS[f][0].exec(t))) {
        s = FITS[f][2] + rnd() * 2.2 - (FITS[f][1] === last ? 5 : FITS[f][1] === before ? 2 : 0);
        if (s > bs) { bs = s; best = { k: FITS[f][1], at: c.a + r.index, word: r[0] }; }
      }
      if (c.q && bs < 9) best = { k: 'ask', at: c.a + Math.floor((c.z - c.a) * 0.45), word: '' };
      if (!best) { if (c.n < 3) return; best = { k: PLAIN[Math.floor(rnd() * PLAIN.length)], at: c.a + Math.floor((c.z - c.a) * 0.3), word: '' }; }
      var sure = best.k === 'wave' || best.k === 'ask' || best.k === 'no' || best.k === 'chin' || (best.k === 'count' && c.n < 9);
      if (rnd() > (sure ? 0.97 : P.rate * (run > 1 ? 0.55 : 1.1))) { run = 0; before = last; last = ''; return; }                    // the hands rest
      run++; before = last; last = best.k;
      for (w = c.w; w + 1 < T.wa.length && T.wa[w + 1] <= best.at; w++);
      T.cues.push({ k: best.k, u: T.wu[w], ue: c.ue, n: FINGERS[best.word] || (/^\d$/.test(best.word) ? +best.word : 0), other: rnd() < 0.2, big: 0.85 + rnd() * 0.3 });
      if (c.ue - T.wu[w] > 40 && rnd() < P.rate) {                        // a long one: a second, smaller one before it ends
        for (f = c.ue - (c.ue - T.wu[w]) * 0.4; w + 1 < T.wa.length && T.wu[w + 1] <= f; w++);
        last = PLAIN[Math.floor(rnd() * PLAIN.length)]; T.cues.push({ k: last, u: T.wu[w], ue: c.ue, n: 0, other: rnd() < 0.3, big: 0.7 + rnd() * 0.3 });
      }
    });
    return T;
  }

  /* what people nearby say to each other without a sound */
  var SMALL = ['So I looked at the numbers again, and from Monday to Friday we were late four times.', 'Can you look at this one? I think something is missing.', 'No, that is not how we do it. First we check the file, then we send it.',
    'It is a small change, but everyone in the team has to know about it.', 'I told them twice, and nobody answered. What should I do now?', 'Did you see the message I sent you this morning?', 'We are stuck on this problem because the system is so slow today.',
    'Let me think. Maybe we can move the meeting to three.', 'That was a lot of work, but it looks much better now.', 'You and I should go through the whole list together.', 'If the customer says yes, we start right away. If not, we wait.', 'Exactly. That is what I said to my manager.',
    'How many do we have left? Two, or three?', 'Thank you, that helps me. I will write it down here.', 'The first step is easy. The second one takes most of my time.', 'Honestly, I never liked that form. It asks for everything twice.'];
  var ANSWER = ['Yes, of course.', 'No, not yet.', 'I think so too.', 'Really? Why is that?', 'Right, that makes sense.', 'Good. Then we do it like this.', 'Sure, I can send it to you.', 'Hm, maybe.'];

  /* ====================================================================================================
     2. Gestures. A hand: x outward from the middle of the body, y over the floor for somebody standing, z forward, in metres;
     then where the palm looks (outward, up, forward), how flat the hand is, how far the elbow stands off.
     A gesture: keys [seconds, leading hand, other hand] (0: that hand rests), the shortest and longest time, and what the face does:
     br brows up, ba brows worried, sm smile, ti head tilt, sh shoulders, le lean, nod, shake, look: hands, away, front.
     fix: the hand has to be exactly there (chest, chin); desk: at the table in front, however the body is turned; n: fingers; high: the hand is up at the face.
     ==================================================================================================== */
  function h(x, y, z, px, py, pz, flat, off) { return [x, y, z, px, py, pz, flat, off]; }
  var G = {
    wave: { high: 1, min: 1.35, max: 1.65, fix: 1, keys: [[0, h(0.4, 1.53, 0.2, 0, 0, 1, 1, 1), 0]], osc: 1, br: 0.7, sm: 1, ti: 1, nod: 0.6 },
    self: { min: 0.75, max: 1.9, fix: 1, keys: [[0, h(0.04, 1.2, 0.195, 0, 0.1, -1, 0.95, 0.6), 0]], sm: 0.35, nod: 0.6 },
    you: { min: 0.8, max: 1.7, keys: [[0, h(0.21, 1.1, 0.27, 0, 1, 0.1, 0.9, 0.3), 0], [0.2, h(0.19, 1.19, 0.47, 0, 0.9, 0.45, 1, 0.35), 0]], br: 0.5, le: 0.5, nod: 0.4 },
    count: { high: 1, min: 0.95, max: 1.9, keys: [[0, h(0.21, 1.31, 0.29, -0.1, 0, 1, 0, 0.35), 0]], br: 0.35, look: 'hands' },
    many: { high: 1, min: 0.95, max: 1.8, keys: [[0, h(0.23, 1.3, 0.29, 0, 0, 1, 1, 0.4), 0]], br: 0.4 },
    here: { min: 0.8, max: 1.6, desk: 1, keys: [[0, h(0.24, 1.2, 0.3, -0.5, -0.5, 0, 0.2, 0.4), 0], [0.2, h(0.19, 1.13, 0.5, -0.3, -1, 0, 0, 0.45), 0]], n: 1, look: 'front' },
    no: { min: 0.8, max: 1.4, keys: [[0, h(0.04, 1.18, 0.33, -0.2, -1, 0.3, 1, 0.45), 0], [0.24, h(0.4, 1.16, 0.3, 0.2, -1, 0.3, 1, 0.5), 0]], br: -0.2, ba: 0.25, shake: 1 },
    press: { min: 1.1, max: 2, keys: [[0, h(0.17, 1.24, 0.33, 0, -1, 0.15, 1, 0.55), h(0.17, 1.24, 0.33, 0, -1, 0.15, 1, 0.55)], [0.24, h(0.17, 1.09, 0.36, 0, -1, 0.15, 1, 0.55), h(0.17, 1.09, 0.36, 0, -1, 0.15, 1, 0.55)],
      [0.62, h(0.18, 1.17, 0.35, 0, -1, 0.15, 1, 0.55), h(0.18, 1.17, 0.35, 0, -1, 0.15, 1, 0.55)], [0.8, h(0.18, 1.08, 0.36, 0, -1, 0.15, 1, 0.55), h(0.18, 1.08, 0.36, 0, -1, 0.15, 1, 0.55)]], br: 0.35, ba: 1, sm: -0.7, le: 0.4 },
    ask: { min: 0.95, max: 1.8, keys: [[0, h(0.36, 1.16, 0.3, 0.15, 1, 0.3, 1, 0.3), h(0.36, 1.16, 0.3, 0.15, 1, 0.3, 1, 0.3)]], br: 1, sm: 0.25, ti: 1.4, sh: 1 },
    span: { min: 1.15, max: 2.2, keys: [[0, 0, h(0.24, 1.17, 0.36, -1, 0, 0.2, 1, 0.3)], [0.36, h(0.26, 1.17, 0.36, -1, 0, 0.2, 1, 0.3), h(0.24, 1.15, 0.36, -1, 0, 0.2, 1, 0.3)]], look: 'hands', br: 0.2 },
    chin: { high: 1, min: 1.2, max: 2.4, fix: 1, keys: [[0, h(0.03, 1.37, 0.215, 0, 0.5, -1, 0.2, 0.35), h(-0.06, 1.06, 0.215, 0, 0, -1, 0.8, 0.35)]], br: 0.4, ba: 0.3, ti: 0.8, look: 'away' },
    all: { min: 0.95, max: 1.8, keys: [[0, h(0.1, 1.15, 0.38, -0.2, 0.5, 1, 1, 0.35), h(0.1, 1.15, 0.38, -0.2, 0.5, 1, 1, 0.35)], [0.26, h(0.42, 1.2, 0.27, 0.2, 0.7, 0.7, 1, 0.6), h(0.42, 1.2, 0.27, 0.2, 0.7, 0.7, 1, 0.6)]], br: 0.4, sm: 0.45 },
    next: { min: 0.85, max: 1.5, keys: [[0, h(0.02, 1.14, 0.36, -1, 0, 0.2, 1, 0.3), 0], [0.2, h(0.13, 1.23, 0.37, -1, 0, 0.2, 1, 0.35), 0], [0.38, h(0.28, 1.13, 0.37, -1, 0, 0.2, 1, 0.3), 0]], nod: 0.6 },
    big: { min: 0.95, max: 1.8, keys: [[0, h(0.09, 1.18, 0.36, -1, 0, 0.2, 1, 0.4), h(0.09, 1.18, 0.36, -1, 0, 0.2, 1, 0.4)], [0.25, h(0.37, 1.21, 0.32, -1, 0, 0.2, 1, 0.6), h(0.37, 1.21, 0.32, -1, 0, 0.2, 1, 0.6)]], br: 0.8 },
    small: { min: 0.85, max: 1.5, keys: [[0, h(0.17, 1.18, 0.35, -1, 0, 0.2, 1, 0.4), h(0.17, 1.18, 0.35, -1, 0, 0.2, 1, 0.4)], [0.22, h(0.065, 1.17, 0.37, -1, 0, 0.2, 1, 0.4), h(0.065, 1.17, 0.37, -1, 0, 0.2, 1, 0.4)]], br: -0.15, le: 0.3 },
    type: { min: 0.9, max: 1.6, desk: 1, keys: [[0, h(0.12, 1.11, 0.4, 0, -1, 0, 0.7, 0.3), h(0.12, 1.11, 0.4, 0, -1, 0, 0.7, 0.3)]], osc: 3, look: 'front' },
    give: { min: 0.85, max: 1.6, keys: [[0, h(0.13, 1.09, 0.25, 0, 1, 0, 1, 0.3), 0], [0.26, h(0.27, 1.16, 0.46, 0.15, 1, 0.25, 1, 0.35), 0]], le: 0.3, nod: 0.4 },
    open: { min: 0.85, max: 2.2, keys: [[0, h(0.25, 1.12, 0.34, -0.2, 1, 0.25, 1, 0.3), h(0.25, 1.12, 0.34, -0.2, 1, 0.25, 1, 0.3)]], br: 0.3 },
    beat: { min: 0.75, max: 2.4, keys: [[0, h(0.19, 1.14, 0.36, -0.8, 0.45, 0.2, 0.75, 0.3), 0]] },
    roll: { min: 1.05, max: 1.8, keys: [[0, h(0.16, 1.15, 0.34, -0.3, 0.1, -0.8, 0.9, 0.45), 0]], osc: 2 },
    yes: { min: 0.75, max: 1.4, keys: [[0, h(0.21, 1.07, 0.36, 0, 1, 0.25, 0.9, 0.3), 0]], sm: 0.7, br: 0.3, nod: 1.6 }
  };
  /* between gestures: [leading hand, other hand] */
  var HANG = h(0.314, 0.749, 0.035, -1, 0, 0, 0.35, 0.12);
  var STAND = [[HANG, HANG], [h(0.03, 1.025, 0.245, 0, 0, -1, 1, 0.5), h(0.05, 0.995, 0.187, 0, 0, -1, 1, 0.5)], [HANG, h(0.262, 0.925, 0.03, -0.3, 0, -1, 0.6, 1.3)], [h(0.17, 1.03, 0.28, -0.8, 0.3, 0, 0.7, 0.3), HANG], [h(0.15, 1.02, 0.27, -0.8, 0.2, 0, 0.7, 0.35), h(0.15, 1.02, 0.27, -0.8, 0.2, 0, 0.7, 0.35)]];
  var DESK = [[h(0.13, 1.1, 0.36, -0.3, -1, 0, 0.85, 0.35), h(0.15, 1.1, 0.34, -0.3, -1, 0, 0.85, 0.35)], [h(0.14, 1.1, 0.35, -0.3, -1, 0, 0.85, 0.35), h(0.2, 0.93, 0.07, -0.2, -1, 0, 0.85, 0.15)], [h(0.035, 1.158, 0.35, 0, -1, 0, 1, 0.5), h(0.05, 1.092, 0.35, 0, -1, 0, 1, 0.5)]];
  var KNEES = [[h(0.13, 0.955, 0.26, 0, -1, 0, 0.85, 0.3), h(0.13, 0.955, 0.26, 0, -1, 0, 0.85, 0.3)], [h(0.03, 1.005, 0.25, 0, -1, 0, 1, 0.45), h(0.05, 0.95, 0.25, 0, -1, 0, 1, 0.45)]];
  var KEYS = h(0.15, 1.095, 0.45, 0, -1, 0, 0.75, 0.3), MOUSE = h(0.28, 1.095, 0.43, 0, -1, 0, 0.6, 0.25), BENCH = h(0.21, 0.965, 0.36, 0, -1, 0, 0.7, 0.25), FLY = h(0.4, 1.0, 0.24, -0.5, -0.5, 0.3, 1, 0.5);
  /* how high the table is that somebody sits at; a seat that is not in here has none in front of it */
  var TABLE = { desk: 0.74, deskExec: 0.74, deskCall: 0.74, deskTrading: 0.75, receptionDesk: 0.74, nurseStation: 0.74, tableMeeting: 0.74, tableStudio: 0.92, kitchen: 0.74 };

  /* ====================================================================================================
     3. Who acts. Every joint, brow and lip is a spring with a place it wants to be: nothing ever jumps.
     ==================================================================================================== */
  /* torso yaw, pitch, roll; head yaw, pitch, roll; eyes across, down; brows left, right, worried; mouth open, wide, smile, teeth, tongue;
     shoulders, fingers, walking, typing, leaning; then per arm the 8 numbers of a hand (right one first: it is at -x) */
  var TY = 0, TP = 1, TR = 2, HY = 3, HP = 4, HR = 5, GX = 6, GY = 7, BL = 8, BR = 9, BA = 10, MO = 11, MW = 12, SM = 13, TE = 14, TO = 15, SH = 16, FI = 17, WK = 18, KB = 19, LE = 20, ARM = 21, N = ARM + 16;
  var SPEED = new Float64Array(N);
  [4.5, 6, 5, 8, 9, 6, 42, 42, 15, 15, 12, 42, 30, 8, 36, 30, 11, 14, 8, 8, 5, 11, 11, 11, 12, 12, 12, 12, 8, 11, 11, 11, 12, 12, 12, 12, 8].forEach(function (w, i) { SPEED[i] = w; });

  function temper(seed) {                                                // somebody's way of talking
    var r = OS.rng((seed ^ 0x5bd1e995) >>> 0 || 1); r();
    var a = Math.floor(r() * 5), b = (a + 1 + Math.floor(r() * 4)) % 5;
    return { lead: r() < 0.88 ? 0 : 1, zest: 0.78 + r() * 0.42, rate: 0.62 + r() * 0.34, tempo: 0.94 + r() * 0.14, nod: 0.65 + r() * 0.6, away: 0.18 + r() * 0.4, warm: r(), tilt: (r() < 0.5 ? -1 : 1) * (0.02 + r() * 0.045), brow: 0.7 + r() * 0.5, rest: [a, b], blink: 2.6 + r() * 1.8 };
  }
  function Actor() {
    this.x = new Float64Array(N); this.v = new Float64Array(N); this.t = new Float64Array(N);
    this.w = new Float64Array(8); this.o = new Float64Array(6);                                         // what the hands do on top of the springs: walking, typing, waving
    this.id = -1; this.e = null; this.head = null; this.fresh = false; this.dist = 0; this.hx = this.hv = this.fx = this.fv = 0; this.fl = new Float64Array(2);      // the lower end of long hair, on the back and in front, and how long the strands in front are now
  }
  function rnd(A) { A.r = (A.r * 16807) % 2147483647; return A.r / 2147483647; }
  function wipe(A, id, e) {                                               // a place is given to somebody
    var i; for (i = 0; i < N; i++) A.x[i] = A.v[i] = A.t[i] = 0; for (i = 0; i < 6; i++) A.o[i] = 0; A.w[0] = A.w[1] = A.w[4] = A.w[5] = A.hx = A.fx = 9; A.hv = A.fv = 0; A.fl[0] = A.fl[1] = 9; A.wom = false;
    A.id = id; A.e = e; A.seed = (e.seed || 0) + id * 7919; A.P = temper((e.seed || 0) + 1); A.r = (A.seed * 16807 + 11) % 2147483647 || 1;
    A.bl = 0; A.out = false; A.fresh = true; A.dist = 0; A.dy = 0; A.sit = false; A.table = 0; A.snap = true;
    A.look = 0; A.lx = A.ly = A.lz = 0; A.turned = 1; A.ax = A.ay = A.aT = 0; A.jT = A.jx = A.jy = 0; A.screen = false; A.shake = 0; A.shk = 0;      // the eyes and the head
    A.lid = 1; A.bT = 0.4 + rnd(A) * 2.5; A.bP = -1; A.blinks = 0;                                                                            // eyelids
    A.g = null; A.gn = ''; A.gt = 0; A.gi = 0; A.gz = 0; A.gh = 0; A.gf = 0; A.gb = 1; A.gestures = 0; A.rest = 0; A.restN = 0; A.home = 0; A.homeT = 0;      // the hands
    A.on = false; A.said = false; A.held = false; A.T = null; A.line = null; A.u = 0; A.vi = A.ci = A.bi = A.si = 0; A.wi = -1; A.wT = 0; A.sU = 0; A.rate = 15; A.level = null; A.loud = 0; A.hush = 0; A.quiet = 9; A.hadVoice = false; A.think = false; A.wide = 0;      // the words
    A.head = null; A.turn = -1; A.gap = 0; A.lines = 0; A.nodT = 1 + rnd(A) * 3; A.glT = 2 + rnd(A) * 7; A.gl = 0;                            // the company
    A.m = null; A.mo = A.mx = 0; A.c = null; A.cb = A.cx = 0; A.fy = A.fp = 0;                                                                // for the close-up
  }

  var actors = [], slots = new Int16Array(0), last = -1, scanT = 0, told = {}, eye = { x: 0, y: 0, z: 0 }, star = -1, calm = 1, seen = [], lastDt = 0, frames = 0, eyes = false;
  for (var q1 = 0; q1 < MAX; q1++) actors.push(new Actor());

  /* a new building: nobody acts yet. n: how many people it has */
  Act.reset = function (n) { slots = new Int16Array(n + 1).fill(-1); actors.forEach(function (A) { A.id = -1; A.e = null; A.head = null; }); told = {}; star = -1; scanT = 0; last = -1; };
  Act.slot = function (id) { return id < slots.length ? slots[id] : -1; };
  Act.idAt = function (slot) { return actors[slot].id; };
  /* is there somebody new on this place since this was asked last? Then their boxes need colours */
  Act.fresh = function (slot) { var A = actors[slot], f = A.fresh && A.id >= 0; if (f) A.fresh = false; return f; };
  Act.repaint = function () { actors.forEach(function (A) { A.fresh = true; }); };

  Act.speak = function (id, what) {
    id = +id; if (!(id >= 0)) return false;
    var known = !!what && typeof what === 'object', on = what === true || (known && what.on !== false && (what.text != null || what.on === true)), t = told[id];
    if (!on) { delete told[id]; return false; }
    if (!t) t = told[id] = { text: null, at: -1, level: null };
    t.text = known && what.text ? String(what.text) : null; t.at = known && what.at != null && isFinite(what.at) ? +what.at : -1; t.level = known && what.level != null && isFinite(what.level) ? +what.level : null;
    return true;
  };

  /* places for the people near the camera: whoever speaks always has one, and nobody loses theirs before they have faded out */
  function scan(cam, ents) {
    var i, e, d, dx, dy, dz, A, s, want = 0, far, worst, most = OS.quality && OS.quality() === 'fastest' ? FEW : MAX;      // on a slow computer only the nearest act
    seen.length = 0; for (s = most; s < MAX; s++) { A = actors[s]; if (A.id >= 0 && A.id !== star && !told[A.id]) A.out = true; }
    for (i = 0; i < ents.length; i++) {
      if (slots[i] >= 0) continue; e = ents[i]; if (!e.vis || e.pose === 'lie') continue;
      dx = e.wx - cam.x; dy = e.wy + 1.3 - cam.y; dz = e.wz - cam.z; d = dx * dx + dy * dy + dz * dz;
      if (i === star || told[i]) d = 0; else if (d > FAR * FAR) continue;
      e.actD = d; seen.push(e);
    }
    if (seen.length > 1) seen.sort(nearer);
    for (i = 0; i < seen.length; i++) {
      for (s = 0; s < most && actors[s].id >= 0; s++);
      if (s < most) { wipe(actors[s], seen[i].id, seen[i]); slots[seen[i].id] = s; continue; }
      worst = Math.sqrt(seen[i].actD) + 2.5; far = -1;                     // everybody is taken: whoever is clearly further away makes room
      for (s = 0; s < most; s++) { A = actors[s]; if (!A.out && A.id !== star && !told[A.id] && A.dist > worst) { worst = A.dist; far = s; } }
      if (far < 0 || ++want > 3) break;
      if (seen[i].actD === 0) { drop(actors[far]); wipe(actors[far], seen[i].id, seen[i]); slots[seen[i].id] = far; } else actors[far].out = true;
    }
  }
  function nearer(a, b) { return a.actD - b.actD; }
  function drop(A) { if (A.id >= 0 && A.id < slots.length) slots[A.id] = -1; A.id = -1; A.e = null; A.head = null; }

  /* who talks with whom, a few times a second: those whose arms are 'talk' have a talk with whoever is next to them */
  function leads(A) { return A.e.arms === 'talk' && !A.e.moving && A.id !== star && !told[A.id]; }
  function atMeeting(e) { return e.pose === 'sit' && !!e.at && e.at.prop === 'tableMeeting'; }
  function company() {
    var i, j, A, B, a, b, d, r, meet, best, bd;
    for (i = 0; i < MAX; i++) actors[i].head = null;
    for (i = 0; i < MAX; i++) {
      A = actors[i]; if (A.id < 0 || !leads(A)) continue;
      A.head = A; a = A.e; meet = atMeeting(a); r = meet ? 4 : 1.75; best = null; bd = r;
      for (j = 0; j < MAX; j++) {
        B = actors[j]; if (B === A || B.id < 0 || B.head || B.id === star || told[B.id]) continue; b = B.e;
        if (b.tile !== a.tile || b.moving || leads(B)) continue;
        d = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z)); if (d >= r) continue;
        if (meet) { if (atMeeting(b)) B.head = A; } else if (d < bd) { bd = d; best = B; }
      }
      if (best) best.head = A;
    }
  }
  function other(A, k) { for (var i = 0; i < MAX; i++) if (actors[i].id >= 0 && actors[i].head === A && actors[i] !== A && k-- === 0) return actors[i]; return null; }      // the k-th of those who listen to A
  function others(A) { for (var i = 0, n = 0; i < MAX; i++) if (actors[i].id >= 0 && actors[i].head === A && actors[i] !== A) n++; return n; }
  /* one talk without a sound: a few lines, a pause, now and then an answer from the others */
  function converse(A, dt) {
    var who = A.turn >= 0 && A.turn < slots.length && slots[A.turn] >= 0 ? actors[slots[A.turn]] : null, n;
    if (who && who.head === A && who.on) return;
    if ((A.gap -= dt) > 0) return;
    who = A; n = others(A);
    if (n && A.lines > 0 && rnd(A) < 0.62) who = other(A, Math.floor(rnd(A) * n)) || A;
    A.lines = who === A ? A.lines + 1 : 0; A.turn = who.id; A.gap = 0.5 + rnd(A) * 1.1;
    say(who, who === A || rnd(A) < 0.45 ? SMALL[Math.floor(rnd(A) * SMALL.length)] : ANSWER[Math.floor(rnd(A) * ANSWER.length)]); who.rate = 14.5 * who.P.tempo;
  }

  /* ---------- a line starts, goes on, ends ---------- */
  function say(A, text) {
    var grown = A.on && A.T && text.length > A.T.text.length && text.indexOf(A.T.text) === 0;
    A.T = read(text, A.P, A.seed);
    if (grown) { A.u = Math.min(A.u, A.T.len); A.ci = Math.min(A.ci, A.T.cues.length); A.bi = Math.min(A.bi, A.T.beats.length); A.vi = 0; A.si = 0; return; }      // an answer that is still being written: carry on
    A.on = true; A.u = -1.2; A.vi = A.ci = A.bi = A.si = 0; A.wi = -1; A.wT = 0; A.sU = 0; A.hush = 0; A.held = false; A.gz = 0; A.v[SH] += 1.1 * calm;      // a breath first; the gesture of the line before ends
    if (++A.restN % 2 === 0) A.rest = 1 - A.rest;
    if (rnd(A) < A.P.away) away(A, 0.5 + rnd(A) * 0.7);
  }
  function stop(A) { A.on = false; A.level = null; }
  function away(A, s) { A.aT = s; A.ax = (rnd(A) < 0.5 ? -1 : 1) * (0.28 + rnd(A) * 0.3); A.ay = rnd(A) < 0.6 ? -0.2 : 0.22; }

  /* where the mouth is in the line. at: how many letters have been begun, -1 when nobody can tell; byWord: it is told word by word, else by the sentence */
  function follow(A, at, byWord, dt) {
    var T = A.T, w = A.wi, lim = T.len, k, was = A.u;
    if (at >= 0) {
      while (w + 1 < T.wa.length && T.wa[w + 1] < at) w++;
      if (w > A.wi) {
        k = byWord ? w : A.wi + 1;                                        // from here on; and what came before tells the pace
        if (A.wi >= 0 && (byWord ? w === A.wi + 1 && A.wT > 0.06 : A.wT > 0.8)) A.rate += (clamp((T.wu[k] - A.sU) / A.wT, 9, 26) - A.rate) * (byWord ? 0.3 : 0.5);
        A.wi = w; A.wT = 0; A.sU = T.wu[k]; A.u = Math.max(A.u, T.wu[k]);
      }
      A.wT += dt; lim = w >= 0 ? T.we[w] : 0;
    }
    A.u = Math.max(A.u, Math.min(lim, A.u + A.rate * dt)); A.hush = A.u > was + 1e-6 ? 0 : A.hush + dt;      // waiting for the next word: the mouth closes
  }

  /* ---------- hands ---------- */
  function hand(A, i, p, big, desk) {
    var b = ARM + i * 8, t = A.t, s = i ? 1 : -1, x = p[0], y = p[1], z = p[2], c, n, X;
    if (big !== 1) { x = 0.2 + (x - 0.2) * big; y = 1.1 + (y - 1.1) * big; z = 0.3 + (z - 0.3) * big; }
    X = s * x;
    if (desk && A.table) { c = Math.cos(A.x[TY] * desk); n = Math.sin(A.x[TY] * desk); x = X; X = x * c - z * n; z = x * n + z * c; if (big !== 1 || desk === 1 && y > 1) z = Math.max(0.26, z); }      // towards the desk, however far the body has turned away from it
    t[b] = X; t[b + 1] = y; t[b + 2] = z; t[b + 3] = s * p[3]; t[b + 4] = p[4]; t[b + 5] = p[5]; t[b + 6] = p[6]; t[b + 7] = p[7];
  }
  function begin(A, name, cue) {
    var g = G[name]; A.g = g; A.gn = name; A.gt = 0; A.gi = 0; A.gz = cue.ue; A.gf = g.n || (name === 'count' ? cue.n : 0); A.gb = g.fix ? 1 : A.P.zest * cue.big * mix(0.5, 1, calm); A.gh = cue.other && !g.fix ? 1 - A.P.lead : A.P.lead; A.gestures++;
    if (g.high && A.look) { var side = wrap(Math.atan2(A.lx - A.e.wx, A.lz - A.e.wz) - A.e.ry); if (Math.abs(side) > 0.5) A.gh = side < 0 ? 1 : 0; }      // seen from the side, a raised hand would hide the face: they take the other one
    if (g.nod) A.v[HP] += 1.5 * g.nod * A.P.nod * calm;
    if (g.shake) A.shake = 1;
    if (g.look === 'away') away(A, 0.9 + rnd(A) * 0.6);
  }
  function lay(A) {                                                       // where both hands belong now
    var e = A.e, g = A.g, i, L = A.P.lead, k = null, p, r = A.P.rest[A.rest], set;
    if (g) { while (A.gi + 1 < g.keys.length && A.gt >= g.keys[A.gi + 1][0]) A.gi++; k = g.keys[A.gi]; L = A.gh; }
    set = A.sit ? A.table ? DESK[r % 3] : KNEES[r % 2] : STAND[A.quiet < 1.2 ? r : r === 2 ? 0 : r % 2];                        // somebody who does not talk stands plainer
    for (i = 0; i < 2; i++) {
      p = k ? (i === L ? k[1] : k[2]) : 0;
      if (p) hand(A, i, p, A.gb, g.desk);
      else if (e.moving) hand(A, i, HANG, 1);
      else if (e.arms === 'fly') hand(A, i, FLY, 1);
      else if (e.arms === 'work' && A.quiet >= 1.2) hand(A, i, A.sit ? (i === 0 && A.home === 1 ? MOUSE : KEYS) : BENCH, 1);
      else { p = (k && A.sit && set[1][0] < 0.06 ? A.table ? DESK[0] : KNEES[0] : set)[i === L ? 0 : 1]; hand(A, i, p, 1, p[1] < 1 ? 1 : 0.5); }      // folded hands come apart when one of them has something to say; what lies on the table stays there when the body turns
    }
  }
  function beat(A) {                                                      // a stressed word: head, brows and hand mark it
    if (rnd(A) < 0.16) A.wide = 1;
    var p = 0.55 + rnd(A) * 0.6, v = A.v, b;
    v[HP] += 1.5 * p * A.P.nod * calm; v[TP] += 0.3 * p * calm; if (p > 0.85) { v[BL] += 7 * A.P.brow; v[BR] += 7 * A.P.brow; }
    if (A.e.moving) return;
    if (A.g) { v[ARM + A.gh * 8 + 1] -= 1.25 * p * A.P.zest * calm; if (A.g.keys[A.gi][2]) v[ARM + (1 - A.gh) * 8 + 1] -= 1.1 * p * A.P.zest * calm; }
    else if (rnd(A) < 0.4) { b = ARM + A.P.lead * 8; v[b + 1] += 0.55 * p * calm; v[b + 2] += 0.3 * p * calm; }
  }

  /* ---------- one person, one frame ---------- */
  function step(A, dt, time) {
    var e = A.e, P = A.P, x = A.x, v = A.v, t = A.t, o = A.o, g, T = A.T, i, k, s, sd = A.seed % 100, amp = mix(0.45, 1, calm), sat = A.sit, prop = (e.at || e.home || e).prop;
    A.sit = e.pose === 'sit'; A.dy = A.sit ? (e.seatH || 0.46) - 0.74 : 0; A.table = A.sit && TABLE[prop] ? TABLE[prop] - A.dy + 0.075 : 0;
    A.quiet = A.on ? 0 : A.quiet + dt;

    /* the words: the mouth, and the gestures and beats that belong to them */
    t[MO] = t[MW] = t[TE] = t[TO] = 0;
    if (A.on && !A.held && T) {
      var ahead = A.u + A.rate * 0.035; i = A.vi; while (i + 1 < T.n && T.u[i + 1] <= ahead) i++; A.vi = i;
      k = ahead < 0 ? 0 : 1 - soft((A.hush - 0.07) / 0.12);
      if (A.level != null) { A.loud += (A.level - A.loud) * Math.min(1, dt * 32); k = clamp(0.12 + 1.15 * A.loud, 0, 1.12) * soft((A.loud - 0.015) / 0.07) * (A.hush > 0.25 ? 0.7 : 1); }
      A.wide = Math.max(0, A.wide - dt * 2.4); t[MO] = T.o[i] * k * mix(0.62, 1, soft(A.wide * 1.4));      // all the way open only now and then, at a word that matters
      t[MW] = T.d[i] * Math.min(1, k * 1.4); t[TE] = T.e[i] * Math.min(1, k * 2); t[TO] = T.g[i] * Math.min(1, k * 1.5);
      while (A.ci < T.cues.length && A.u >= T.cues[A.ci].u - A.rate * 0.24) {
        g = T.cues[A.ci]; if (A.g && A.gt < A.g.min && A.u < g.ue) break;                              // the hands are not free yet
        A.ci++; if (A.u <= g.ue + 2) begin(A, g.k === 'count' && !(g.n >= 1 && g.n <= 3) ? 'many' : g.k, g);
      }
      while (A.bi < T.beats.length && A.u >= T.beats[A.bi]) { A.bi++; beat(A); }
      while (A.si < T.stops.length && A.u >= T.stops[A.si]) { A.si++; if (rnd(A) < 0.5 && A.bP < 0) A.bT = Math.min(A.bT, 0.05); if (rnd(A) < P.away * 0.7) away(A, 0.5 + rnd(A) * 0.6); }      // the end of a sentence: a blink, a look away
      if (A.u >= T.len - 0.01 && !A.said) A.on = false;
    }
    if (A.g) { A.gt += dt * P.tempo; if (A.gt > A.g.min && !A.think && (!A.on || A.u >= A.gz - 1 || A.gt > A.g.max)) { A.g = null; A.gn = ''; } }
    g = A.g;
    if ((A.homeT -= dt) < 0) { A.home = rnd(A) < 0.32 ? 1 : 0; A.homeT = A.home ? 1.5 + rnd(A) * 2.5 : 4 + rnd(A) * 6; if (!A.on && rnd(A) < 0.25) A.rest = 1 - A.rest; }
    lay(A);

    /* the face around it */
    t[BL] = t[BR] = (g && g.br || 0) * 0.9 + 0.12 * Math.sin(time * 0.83 + sd) + (A.on ? 0.08 : 0); if (g && g.br > 0.3 && A.seed % 3 === 0) t[A.seed % 2 ? BL : BR] *= 0.5;      // some lift one brow more than the other
    t[BA] = g && g.ba || 0; t[SM] = (g && g.sm || 0) + P.warm * (A.on ? 0.38 : 0.3) + (A.gl > 0 ? 0.6 : 0); t[SH] = g && g.sh || 0; t[LE] = g && g.le || 0; t[FI] = g && A.gf ? 1 : 0;
    t[WK] = e.moving ? 1 : 0; t[KB] = !g && A.quiet >= 1.2 && !e.moving && e.arms === 'work' ? 1 : 0;

    /* where to look */
    var yaw = 0, pit = 0, ax = 0, ay = 0, busy = !A.look && !A.on && e.arms === 'work', dx, dz;
    if (A.look) {
      dx = A.lx - e.wx; dz = A.lz - e.wz; k = Math.sqrt(dx * dx + dz * dz); yaw = wrap(Math.atan2(dx, dz) - e.ry); pit = clamp(-Math.atan2(A.ly - (e.wy + 1.56 + A.dy), Math.max(0.3, k)), -0.42, 0.5);
      if (Math.abs(yaw) > 2.2 && yaw * A.turned < 0) yaw += A.turned * 2 * PI; else if (Math.abs(yaw) > 0.3) A.turned = yaw < 0 ? -1 : 1;      // somebody right behind them: they do not switch shoulders
      if (e.moving && Math.abs(yaw) > 1.1 && (time * 0.4 + sd) % 1 > 0.34) { yaw = 0; pit = 0.03; }                                       // on their feet they look back now and then, not all the time
    } else if (busy || A.screen) { yaw = 0.12 * Math.sin(time * 0.37 + sd) * Math.sin(time * 0.21 + sd * 2); pit = 0.1 + (A.home || Math.sin(time * 0.5 + sd * 3) > 0.72 ? 0.14 : 0); }
    else { yaw = 0.35 * Math.sin(time * 0.19 + sd) * Math.sin(time * 0.11 + sd * 2); pit = 0.03; }
    if (A.aT > 0) { A.aT -= dt; ax = A.ax; ay = A.ay; }
    else if (g && g.look && A.gt > 0.05 && A.gt < 0.75) {
      if (g.look === 'front') { ax = A.table ? -yaw * 0.8 : (A.gh ? 1 : -1) * 0.3; ay = 0.25; } else if (g.look === 'hands') { ax = (A.gh ? 1 : -1) * 0.16; ay = 0.24; }
    }
    if ((A.jT -= dt) < 0) { A.jT = 0.45 + rnd(A) * 1.5; A.jx = (rnd(A) - 0.5) * (busy ? 0.3 : 0.12); A.jy = (rnd(A) - 0.5) * 0.09; }        // eyes are never quite still
    var lim = A.sit ? 0.72 : 0.55, ty = clamp(yaw * 0.42 * soft(Math.abs(yaw) / 0.7), -lim, lim) * (e.moving ? 0.4 : 1), hy = clamp(yaw - ty, -1.12, 1.12);
    A.fy = ty + hy; A.fp = pit;
    k = 0; if (A.shake > 0) { A.shake -= dt / 0.95; k = Math.sin(clamp(1 - A.shake, 0, 1) * PI) * 0.2 * amp * Math.sin((1 - A.shake) * PI * 4.2); }
    s = Math.sin(time * 0.7 + sd) * 0.5 + Math.sin(time * 1.13 + sd * 2) * 0.5;
    t[TY] = ty + (A.on ? 0.05 * Math.sin(time * 0.9 + sd) * amp : 0) + (e.moving ? Math.sin(e.phase || 0) * 0.09 : 0); t[TR] = (A.on ? 0.018 : 0.006) * s * amp;
    t[TP] = (A.on ? 0.035 : busy && A.sit ? 0.05 : 0.01) + x[LE] * 0.09 * amp + 0.008 * Math.sin(time * 1.5 + sd);
    t[HY] = hy + ax * 0.6 * amp + (A.on ? 0.035 * Math.sin(time * 1.7 + sd) * amp : 0); x[HY] += k - A.shk; A.shk = k;
    t[HP] = pit + ay * 0.55 * amp - x[TP] * 0.6; t[HR] = P.tilt + (g && g.ti ? (P.tilt < 0 ? -1 : 1) * 0.1 * g.ti * amp : 0) - x[TR] * 0.7 + 0.02 * s * amp;
    t[GX] = clamp((yaw + ax + A.jx - x[TY] - x[HY]) / 0.5, -1, 1); t[GY] = clamp((pit + ay + A.jy - x[TP] - x[HP]) / 0.42, -1, 1);

    /* the springs */
    for (i = 0; i < N; i++) {
      var w = SPEED[i], f, d, q; if (i >= ARM && g && A.gt < 0.6) w *= 1.18; f = w * dt; k = 1 / (1 + f + 0.48 * f * f + 0.235 * f * f * f);
      if (A.snap && i >= ARM) { x[i] = t[i]; v[i] = 0; continue; }
      d = x[i] - t[i]; q = (v[i] + w * d) * dt; v[i] = (v[i] - w * q) * k; x[i] = t[i] + (d + q) * k;
    }
    if (A.sit !== sat && !A.snap) for (i = ARM; i < N; i++) { x[i] = t[i]; v[i] = 0; }      // sat down or got up all at once, as the simulation does it
    A.snap = false;

    /* on top of them: steps, keys, a waving hand */
    var ph = Math.sin(e.phase || 0) * x[WK], key = x[KB];
    for (i = 0; i < 2; i++) {
      s = i ? 1 : -1; o[i * 3] = o[i * 3 + 1] = o[i * 3 + 2] = 0;
      if (x[WK] > 0.01 && (d = x[WK] * (1 - soft((x[ARM + i * 8 + 1] - 0.8) / 0.2))) > 0) { k = ph * s * -0.55; f = 0.592 - 0.09 * Math.max(0, Math.sin(k)); o[i * 3 + 2] = d * (f * Math.sin(k) - 0.035); o[i * 3 + 1] = d * (0.591 - f * Math.cos(k)); }      // straight on the way back, a little bent on the way forward; a hand that is busy does not swing
      if (key > 0.01) {
        if (i === 0 && A.home === 1) { o[0] += key * Math.sin(time * 1.9 + sd) * 0.02; o[2] += key * Math.sin(time * 1.3 + sd) * 0.015; }
        else { k = Math.sin(time * 0.9 + sd) > -0.55 ? 1 : 0.1; o[i * 3 + 1] += key * k * Math.max(0, Math.sin(time * 11.3 + sd + i * 2.4)) * 0.022; o[i * 3] += key * Math.sin(time * 1.7 + sd + i) * 0.018; }
      }
    }
    if (g && g.osc) {
      i = A.gh; s = i ? 1 : -1; k = A.gt;
      if (g.osc === 1) o[i * 3] += s * 0.095 * amp * Math.sin((k - 0.22) * 2 * PI * 2.2) * soft((k - 0.18) / 0.2) * soft((1.5 - k) / 0.25);
      else if (g.osc === 2) { o[i * 3 + 1] += 0.055 * amp * Math.sin(k * 9.5) * soft(k / 0.3); o[i * 3 + 2] += 0.055 * amp * Math.cos(k * 9.5) * soft(k / 0.3); }
      else for (i = 0; i < 2; i++) o[i * 3 + 1] += 0.03 * amp * Math.max(0, Math.sin(k * 15 + i * 3)) * soft(k / 0.25);
    }

    /* eyelids */
    if (A.bP >= 0) { A.bP += dt; A.lid = A.bP < 0.06 ? 1 - A.bP / 0.06 : A.bP < 0.1 ? 0 : A.bP < 0.21 ? (A.bP - 0.1) / 0.11 : 1; if (A.bP >= 0.21) { A.bP = -1; A.bT = rnd(A) < 0.1 ? 0.12 : P.blink * (0.55 + rnd(A) * 0.95); } }
    else if ((A.bT -= dt) < 0) { A.bP = 0; A.blinks++; }
  }

  /* ---------- everybody, once per frame, before they are drawn ---------- */
  var line = { id: -1, text: '', at: -1, byWord: false, on: false, held: false, voiced: false, rate: 0, t: 0, beat: null, screen: false, think: false }, THINK = { ue: 0, n: 0, other: false, big: 1 };
  /* what the person who is shadowed says right now */
  function shadowed() {
    var S = OS.Shadow, s, l = line; l.id = -1; l.think = false;
    if (!S || !S.active || !S.active()) return;
    s = S.live ? S.live() : null;
    if (s) {
      l.id = s.id; l.text = s.text || ''; l.on = !!l.text && s.phase !== 'idle' && s.phase !== 'askwait'; l.held = !!s.paused || !!s.vCov; l.voiced = !!s.vOn; l.byWord = !!s.vB; l.beat = s.beat; l.screen = !!s.lapOpen; l.think = s.phase === 'askwait'; l.t = s.phase === 'ask' ? 0 : (s.tBeat || 0) / 1000 / (s.speed || 1);
      l.at = s.vB ? s.vCap : s.vT > s.vSentDue ? s.len : s.vSent; l.rate = Math.max(1.2, ((s.dwell || 55 * s.len + 1400) - 950) / 1000) / (s.speed || 1);
    } else if ((s = S.state()) && s.active) {                             // without that call: the public snapshot, a little less exact
      l.id = s.id; l.text = s.line || ''; l.on = !!l.text && s.phase !== 'idle' && s.phase !== 'askwait'; l.held = !!s.paused; l.voiced = !!s.voiced; l.byWord = false; l.beat = null; l.screen = !!s.laptop; l.think = s.phase === 'askwait'; l.t = 0;
      l.at = l.text.length; l.rate = (55 * l.text.length + 450) / 1000 / (s.speed || 1);
    }
  }
  var stillT = 0, still = false;
  function motionless() { if (--stillT < 0) { stillT = 90; still = !!(OS.reducedMotion && OS.reducedMotion()); } return still; }      // asked now and then: the question is not free

  Act.frame = function (time, cam) {
    var S = OS.Sim, ents = S && S.ents, dt, i, A, B, who, e, d, dx, dy, dz, t, pl;
    if (!ents || slots.length < ents.length) return;
    dt = lastDt = last < 0 ? 0 : clamp(time - last, 0, 0.1); last = time; frames++; calm = motionless() ? 0.35 : 1;
    /* the listener: the visitor who walks about, seen from outside or not, else whoever looks at the building */
    pl = S.player; if (pl && pl.active && pl.wx != null && (!pl.hide || eyes)) { eye.x = pl.wx; eye.y = pl.wy + 1.58; eye.z = pl.wz; } else { eye.x = cam.x; eye.y = cam.y; eye.z = cam.z; }
    shadowed(); if (line.id !== star) { if (star >= 0 && star < slots.length && slots[star] >= 0) { A = actors[slots[star]]; A.said = A.screen = A.think = false; stop(A); A.T = null; } star = line.id; scanT = 0; }
    if ((scanT -= dt) <= 0) { scanT = 0.2; eyes = !!(OS.Cam && OS.Cam.walkState && OS.Cam.walkState().firstPerson); scan(cam, ents); company(); }

    for (i = 0; i < MAX; i++) {
      A = actors[i]; if (A.id < 0) continue; e = A.e;
      if (ents[A.id] !== e || !e.vis || e.pose === 'lie') { drop(A); continue; }
      t = told[A.id]; dx = e.wx - cam.x; dy = e.wy + 1.3 - cam.y; dz = e.wz - cam.z; A.dist = d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (A.id === star || t) { d = 1; A.out = false; } else d = A.out ? 0 : soft((FAR - d) / (FAR - NEAR));
      A.bl += clamp(d - A.bl, -dt / 0.35, dt / 0.35); if (A.bl <= 0 && d <= 0) { drop(A); continue; }
      A.look = 0;

      /* who says what, and who looks at whom */
      if (A.id === star) {
        A.said = true; A.screen = line.screen;
        if (line.on) {
          if (!A.T || A.line !== line.beat || A.T.text !== line.text) { A.line = line.beat; say(A, line.text); A.rate = 14.5; A.hadVoice = false; if (!line.voiced && line.t > 0.6) A.u = Math.min(A.T.len, line.t * A.T.len / line.rate); }
          A.held = line.held; A.level = line.voiced && OS.Voice && OS.Voice.level ? OS.Voice.level() : null;
          if (line.voiced) A.hadVoice = true; else if (A.hadVoice) A.u = A.T.len; else A.rate = clamp((A.T.len + 1) / line.rate, 9, 24);      // the voice has said it to the end; or there is none, and the line takes as long as it stays
          if (!A.held) follow(A, line.voiced ? line.at : -1, line.byWord, dt);
          A.on = A.u < A.T.len - 0.01 || line.voiced;
        } else stop(A);
        if (line.think && !A.think && !A.on) begin(A, 'chin', THINK); A.think = line.think;                                                     // an answer is being looked for: hand to the chin until it comes
        if (!A.screen || (time * 0.13 + A.seed) % 1 < 0.4) { A.look = 1; A.lx = eye.x; A.ly = eye.y; A.lz = eye.z; }
      } else if (t) {
        A.said = !!t.text;
        if (t.text) { if (!A.T || A.T.text !== t.text) { say(A, t.text); A.rate = 15 * A.P.tempo; } A.level = t.level; follow(A, t.at, true, dt); A.on = A.u < A.T.len - 0.01; }
        else { if (!A.on && (A.gap -= dt) <= 0) { say(A, SMALL[Math.floor(rnd(A) * SMALL.length)]); A.rate = 14.5 * A.P.tempo; A.gap = 0.3 + rnd(A) * 0.6; } if (A.on) follow(A, -1, false, dt); }
        A.look = 1; A.lx = eye.x; A.ly = eye.y; A.lz = eye.z;
      } else {
        A.said = false; B = A.head;
        if (B === A) converse(A, dt);
        if (A.on) { if (B && B.turn === A.id) follow(A, -1, false, dt); else stop(A); }
        if (B) {                                                         // look at whoever has the word; they look at one of the others
          who = B.turn >= 0 && slots[B.turn] >= 0 ? actors[slots[B.turn]] : B; if (who === A) who = B !== A ? B : other(A, Math.floor(time / 3.1 + A.seed) % Math.max(1, others(A)));
          if (who && who !== A && who.e) { A.look = 1; A.lx = who.e.wx; A.ly = who.e.wy + 1.56 + who.dy; A.lz = who.e.wz; if (!A.on && who.on && (A.nodT -= dt) < 0) { A.nodT = 1.4 + rnd(A) * 3.4; A.v[HP] += 1.7 * A.P.nod * calm; } }
        } else if (!e.moving) {                                          // a look at the visitor who comes by, and a smile
          if (A.gl > 0) { A.gl -= dt; A.look = 1; A.lx = eye.x; A.ly = eye.y; A.lz = eye.z; }
          else if ((A.glT -= dt) < 0) { A.glT = 5 + rnd(A) * 9; dx = eye.x - e.wx; dz = eye.z - e.wz; if (dx * dx + dz * dz < 14 && Math.abs(eye.y - e.wy - 1.3) < 1.2 && Math.abs(wrap(Math.atan2(dx, dz) - e.ry)) < 1.5) A.gl = 1.1 + rnd(A) * 1.1; }
        }
      }
      step(A, dt, time);
    }
  };

  /* ====================================================================================================
     4. Drawing: the 15 boxes that everybody has (js/render.js has just put them where a stiff figure has them) and EXTRA more:
     lower arms 2, neck, mouth, teeth, tongue, corners of the mouth 2, brows 2, thumbs 2, fingers 3, whites of the eyes 2; for a woman also
     two strands of hair over the shoulders, the shoulders themselves, a second step of the chest, the hips, and hair that lies on the back.
     A frame: three axes and a place, 12 numbers.
     ==================================================================================================== */
  var Fr = new Float64Array(12), Ft = new Float64Array(12), Fh = new Float64Array(12), Fb = new Float64Array(12), Fu = new Float64Array(12), Ff = new Float64Array(12), Fd = new Float64Array(12);
  var HIP = 0.8, UP = 0.27, LOW = 0.33;                                  // where the upper body turns; shoulder to elbow; elbow to the middle of the hand
  var WIDE = 0.295, THICK = 1;                                           // of whoever is drawn right now: how far out the shoulders are, how strong the arms
  function box(m, k, f, x, y, z, sx, sy, sz) {
    m[k] = f[0] * sx; m[k + 1] = f[1] * sx; m[k + 2] = f[2] * sx; m[k + 3] = 0; m[k + 4] = f[3] * sy; m[k + 5] = f[4] * sy; m[k + 6] = f[5] * sy; m[k + 7] = 0;
    m[k + 8] = f[6] * sz; m[k + 9] = f[7] * sz; m[k + 10] = f[8] * sz; m[k + 11] = 0;
    m[k + 12] = f[9] + f[0] * x + f[3] * y + f[6] * z; m[k + 13] = f[10] + f[1] * x + f[4] * y + f[7] * z; m[k + 14] = f[11] + f[2] * x + f[5] * y + f[8] * z; m[k + 15] = 1;
  }
  function none(m, k) { for (var i = 0; i < 16; i++) m[k + i] = 0; }
  /* a frame inside another: moved, then turned by yaw, pitch (nodding forward) and roll */
  function inner(r, f, x, y, z, a, b, c) {
    var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c), i, X, Y, Z;
    var x0 = ca * cc + sa * sb * sc, x1 = cb * sc, x2 = -sa * cc + ca * sb * sc, y0 = -ca * sc + sa * sb * cc, y1 = cb * cc, y2 = sa * sc + ca * sb * cc, z0 = sa * cb, z1 = -sb, z2 = ca * cb;
    for (i = 0; i < 3; i++) {
      X = f[i]; Y = f[3 + i]; Z = f[6 + i]; r[9 + i] = f[9 + i] + X * x + Y * y + Z * z;
      r[i] = X * x0 + Y * x1 + Z * x2; r[3 + i] = X * y0 + Y * y1 + Z * y2; r[6 + i] = X * z0 + Y * z1 + Z * z2;
    }
  }
  /* a frame by its axes and its place, given inside f */
  function axes(r, f, ax, ay, az, bx, by, bz, cx, cy, cz, px, py, pz) {
    for (var i = 0, X, Y, Z; i < 3; i++) { X = f[i]; Y = f[3 + i]; Z = f[6 + i]; r[i] = X * ax + Y * ay + Z * az; r[3 + i] = X * bx + Y * by + Z * bz; r[6 + i] = X * cx + Y * cy + Z * cz; r[9 + i] = f[9 + i] + X * px + Y * py + Z * pz; }
  }
  /* the body and the table of whoever is drawn right now, for elbows and lower arms that want to go around them. LIES: elbow and way to the middle of the hand, both arms. ROW: height over the floor and way to the front
     of a point given in the space of the upper body, which turns, leans and tilts; TOP: the table top, 0: none */
  var LIES = new Float64Array(12), ROW = new Float64Array(6), TURN = 0, TOP = 0, EDGE = 0.22, SIDE = 0.23, FRONT = 0.13, BUST = 0;
  function free(x, y, z, r, low) {                                        // how much room there is around a point of the lower arm; below 0: it is in something. r, low: how much it needs to the body, and above the table
    var a = Math.abs(x) - SIDE, b = Math.abs(z) - FRONT - (BUST ? BUST * soft((y - 0.3) / 0.05) : 0), c = y - 0.59, d;
    d = a > 0 || b > 0 || c > 0 ? Math.sqrt((a > 0 ? a * a : 0) + (b > 0 ? b * b : 0) + (c > 0 ? c * c : 0)) : Math.max(a, b, c);
    d -= r; if (TOP) { a = HIP + ROW[0] * x + ROW[1] * y + ROW[2] * z - TOP - low; b = EDGE - 0.05 - ROW[3] * x - ROW[4] * y - ROW[5] * z; if (b > 0) a += b * 1.6; if (a < d) d = a; }
    return d;
  }
  /* one arm in the space of the upper body: the shoulder is fixed, the hand is where it is wanted, the elbow follows.
     w: how the hands i are turned and bent and how far the elbows are lifted at this moment; u, l, d, th: the places of upper arm, lower arm, hand and thumb among the boxes; fg: of the three fingers, or -1 */
  function arm(w, i, m, u, l, d, th, fg, s, hx, hy, hz, px, py, pz, flat, off, up, bl, fingers, ext) {
    var Sx = s * WIDE, Sy = 1.34 - HIP + up, dx = hx - Sx, dy = hy - HIP - Sy, dz = hz, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, k;
    var len = clamp(L, 0.13, 0.59999); dx /= L; dy /= L; dz /= L;
    var ca = Math.min(1, (UP * UP + len * len - LOW * LOW) / (2 * UP * len)), sa = Math.sqrt(1 - ca * ca);
    var ex = s * off, ey = -0.8, ez = -0.45, dot = ex * dx + ey * dy + ez * dz; ex -= dot * dx; ey -= dot * dy; ez -= dot * dz; k = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1; ex /= k; ey /= k; ez /= k;      // the elbow: down, back and a little out
    /* it moves out and up around the line from shoulder to hand until the lower arm is clear of body and table */
    var ox = s * (dy * ez - dz * ey), oy = s * (dz * ex - dx * ez), oz = s * (dx * ey - dy * ex), was = 0, now = 0, c, q, Hx = Sx + dx * len, Hy = Sy + dy * len, Hz = dz * len, best = -9, at = 0;
    if (w[4 + i] === 9 || (TURN + i) % 3 === 0) {                         // every third frame is enough, the elbow takes its time anyway
      if (bl > 0.3) for (q = 0; q < 9; q++) {
        c = Math.cos(q * 0.2); k = Math.sin(q * 0.2); var X = Sx + UP * (dx * ca + (ex * c + ox * k) * sa), Y = Sy + UP * (dy * ca + (ey * c + oy * k) * sa), Z = UP * (dz * ca + (ez * c + oz * k) * sa);
        now = Math.min(free(X, Y, Z, 0.066 * THICK, 0.1), free(mix(X, Hx, 0.3), mix(Y, Hy, 0.3), mix(Z, Hz, 0.3), 0.075 * THICK, 0.075), free(mix(X, Hx, 0.55), mix(Y, Hy, 0.55), mix(Z, Hz, 0.55), 0.075 * THICK, 0.07), free(mix(X, Hx, 0.8), mix(Y, Hy, 0.8), mix(Z, Hz, 0.8), 0.06 * THICK, 0.066));
        if (now >= 0) { at = q === 0 ? 0 : q - 1 + was / (was - now); break; }
        if (now - q * 0.012 > best) { best = now - q * 0.012; at = q; } was = now;
      }
      w[6 + i] = at * 0.2;
    }
    if (w[4 + i] === 9) w[4 + i] = w[6 + i]; else w[4 + i] += (w[6 + i] - w[4 + i]) * Math.min(1, lastDt * 14);
    c = Math.cos(w[4 + i]); k = Math.sin(w[4 + i]); ex = ex * c + ox * k; ey = ey * c + oy * k; ez = ez * c + oz * k;
    var ux = dx * ca + ex * sa, uy = dy * ca + ey * sa, uz = dz * ca + ez * sa, Ex = Sx + ux * UP, Ey = Sy + uy * UP, Ez = uz * UP;
    var lx = (Sx + dx * len - Ex) / LOW, ly = (Sy + dy * len - Ey) / LOW, lz = (dz * len - Ez) / LOW; k = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1; lx /= k; ly /= k; lz /= k;
    LIES[i * 6] = Ex; LIES[i * 6 + 1] = Ey; LIES[i * 6 + 2] = Ez; LIES[i * 6 + 3] = lx * 0.33; LIES[i * 6 + 4] = ly * 0.33; LIES[i * 6 + 5] = lz * 0.33;
    /* the elbow is a hinge: both halves share the axis they bend around, so that their edges meet */
    var gx = dy * ez - dz * ey, gy = dz * ex - dx * ez, gz = dx * ey - dy * ex;
    axes(Fu, Ft, gx, gy, gz, -ux, -uy, -uz, gz * uy - gy * uz, gx * uz - gz * ux, gy * ux - gx * uy, Sx, Sy, 0);
    k = ux * lx + uy * ly + uz * lz; var bend = Math.min(1.1, Math.sqrt(Math.max(0, 1 - k) / Math.max(0.1, 1 + k)));      // the more it is bent, the further both reach past the elbow to fill the corner, but no spike when it is bent a lot
    box(m, u, Fu, 0, -(UP + 0.068 * bend) / 2, 0, 0.13 * THICK, UP + 0.068 * bend, 0.15 * THICK);
    var kx = gz * ly - gy * lz, ky = gx * lz - gz * lx, kz = gy * lx - gx * ly;
    axes(Ff, Ft, gx, gy, gz, -lx, -ly, -lz, kx, ky, kz, Ex, Ey, Ez);
    k = (1 - 0.09 * bl) * THICK; box(m, l, Ff, 0, -(0.27 - 0.074 * bend) / 2, 0, 0.13 * k, 0.27 + 0.074 * bend, 0.15 * k);
    /* the hand: rolled so that the palm looks where it should, and bent at the wrist for the rest */
    var a = px * gx + py * gy + pz * gz - s * 0.18, b = px * kx + py * ky + pz * kz, y = clamp(-(px * lx + py * ly + pz * lz) / (Math.sqrt(px * px + py * py + pz * pz) || 1), -0.8, 0.8) * 0.85, n = w[i];
    if (w[i] === 9) { w[i] = Math.atan2(s * b, -s * a); w[i + 2] = y; } else { k = lastDt * 13; w[i] = wrap(n + clamp(wrap(Math.atan2(s * b, -s * a) - n), -k, k)); k = lastDt * 8; w[i + 2] += clamp(y - w[i + 2], -k, k); }      // a hand turns over as fast as a hand can
    var cr = Math.cos(w[i] * bl), sr = Math.sin(w[i] * bl);
    var X0 = gx * cr - kx * sr, X1 = gy * cr - ky * sr, X2 = gz * cr - kz * sr, Z0 = kx * cr + gx * sr, Z1 = ky * cr + gy * sr, Z2 = kz * cr + gz * sr;
    var sb = w[i + 2] * bl, cb = Math.sqrt(1 - sb * sb), N0 = -s * X0, N1 = -s * X1, N2 = -s * X2;
    axes(Fd, Ft, -s * (N0 * cb - lx * sb), -s * (N1 * cb - ly * sb), -s * (N2 * cb - lz * sb), -lx * cb - N0 * sb, -ly * cb - N1 * sb, -lz * cb - N2 * sb, Z0, Z1, Z2, Ex + lx * 0.27, Ey + ly * 0.27, Ez + lz * 0.27);
    flat *= bl; var fist = bl * (1 - flat); k = 0.5 + 0.5 * THICK;
    box(m, d, Fd, 0, -0.06 - flat * 0.018, 0, (mix(0.115, 0.05, flat) - fist * 0.012) * k, (mix(0.13, 0.165, flat) - fist * 0.02) * k, (mix(0.135, 0.108, flat) - fist * 0.02) * k);
    if (bl > 0.03) box(m, th, Fd, -s * (0.012 + fist * 0.05), -0.045 - flat * 0.012, mix(0.03, 0.066, flat), 0.034 * bl, mix(0.06, 0.08, flat) * bl, mix(0.07, 0.036, flat) * bl); else none(m, th);
    if (fg >= 0) for (i = 0; i < 3; i++) { k = i < fingers ? ext * bl : 0; if (k < 0.04) none(m, fg + i * 16); else box(m, fg + i * 16, Fd, s * 0.012, -0.11 - 0.05 * k, 0.036 - i * 0.034, 0.027, 0.1 * k, 0.027); }
  }

  /* Long hair that hangs: the upper end is at the back of the head and goes where the head goes, the lower end stays behind the body and
     comes after it a moment later. h: the box in the space of the head, tail: a ponytail, else what lies on the back, yaw: of the head */
  function hang(A, m, k, h, tail, yaw, sway) {
    var y = h[1] + h[4] / 2, z = h[2], dx = Fh[9] + Fh[3] * y + Fh[6] * z - Ft[9], dy = Fh[10] + Fh[4] * y + Fh[7] * z - Ft[10], dz = Fh[11] + Fh[5] * y + Fh[8] * z - Ft[11], i;
    var x = dx * Ft[0] + dy * Ft[1] + dz * Ft[2], back = -0.117 - h[5] / 2, n = x * (tail ? 0.7 : 0.45) + sway; y = dx * Ft[3] + dy * Ft[4] + dz * Ft[5]; z = dx * Ft[6] + dy * Ft[7] + dz * Ft[8];      // the upper end, seen from the upper body
    if (A.hx === 9) { A.hx = n; A.hv = 0; }
    for (i = 0; i < 2; i++) { A.hv += ((n - A.hx) * 130 - A.hv * 13) * lastDt / 2; A.hx += A.hv * lastDt / 2; }
    dx = x - A.hx; dy = y - (0.6 + h[1] - h[4] / 2); dz = z - (tail ? Math.min(z * 0.8 - 0.03, back) : back); n = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= n; dy /= n; dz /= n;      // along the hair, upwards
    yaw *= tail ? 0.6 : 0.35; var ax = Math.cos(yaw), az = -Math.sin(yaw), ay; n = ax * dx + az * dz; ax -= n * dx; ay = -n * dy; az -= n * dz; n = Math.sqrt(ax * ax + ay * ay + az * az) || 1; ax /= n; ay /= n; az /= n;
    axes(Fb, Ft, ax, ay, az, dx, dy, dz, ay * dz - az * dy, az * dx - ax * dz, ax * dy - ay * dx, x, y, z); box(m, k, Fb, 0, -h[4] / 2, 0, h[3], h[4], h[5]);
  }

  /* and in front it falls over the shoulders down to the chest: two strands that lie on the body, their inner part hidden in it, and follow the
     head a little and a little late. h: [how far out, how wide, how long], a: how far they are drawn to the side, grow: 0 to 1 */
  function fall(A, yaw, roll, sway) {
    var n = 0.05 * Math.sin(yaw) - 0.06 * roll + sway, i; if (A.fx === 9) { A.fx = n; A.fv = 0; }
    for (i = 0; i < 2; i++) { A.fv += ((n - A.fx) * 110 - A.fv * 13) * lastDt / 2; A.fx += A.fv * lastDt / 2; }
  }
  /* how long a strand may be: where an arm lies so close to the chest that the hair would come out in front of it, it ends on that arm. An arm further in front
     simply hides a part of it. j: 0 or 1, s: its side */
  function room(A, j, s, h) {
    var full = h[2], n = full, x = s * h[0] + A.fx * 0.7, i, k, t, y;
    for (i = 0; i < 12; i += 6) for (k = 0; k < 6; k++) {
      t = k * 0.2; y = 0.606 - LIES[i + 1] - LIES[i + 4] * t - 0.062; if (y > n) continue;
      t = soft((h[1] / 2 + 0.07 - Math.abs(LIES[i] + LIES[i + 3] * t - x)) / 0.04) * soft((0.16 - LIES[i + 2] - LIES[i + 5] * t) / 0.035) * soft((LIES[i + 2] + LIES[i + 5] * t) / 0.04);
      n = Math.min(n, mix(full, Math.max(0.05, y), t));
    }
    k = A.fl[j]; return A.fl[j] = k === 9 ? n : k + (n - k) * Math.min(1, lastDt * (n < k ? 26 : 9));
  }
  function strand(m, k, s, h, long, a, yaw, grow) {
    var top = 0.606, y = top - long * grow, out = s * a > 0 ? 0.1 : 1, x0 = s * (h[0] + 0.02) + a * 0.7 * out, x1 = s * (h[0] - 0.014) + a * 1.25 * out, z0 = 0.139, z1 = 0.139 + 0.042 * soft((long * grow - 0.08) / 0.12), dx = x0 - x1, dy = top - y, dz = z0 - z1, n = Math.sqrt(dx * dx + dy * dy + dz * dz);
    dx /= n; dy /= n; dz /= n; yaw *= 0.22; var ax = Math.cos(yaw), az = -Math.sin(yaw), ay, t = ax * dx + az * dz; ax -= t * dx; ay = -t * dy; az -= t * dz; t = Math.sqrt(ax * ax + ay * ay + az * az); ax /= t; ay /= t; az /= t;
    axes(Fb, Ft, ax, ay, az, dx, dy, dz, ay * dz - az * dy, az * dx - ax * dz, ax * dy - ay * dx, x0, top, z0); box(m, k, Fb, 0, -n / 2, -0.033, h[1], n, 0.066);
  }

  /* m: the matrices of the people mesh, o: where the 15 boxes of this person start in it, xo: where the EXTRA ones start, L: how they look (OS.Render.look) */
  Act.draw = function (m, o, xo, slot, e, L) {
    var A = actors[slot], q = A.x, bl = A.bl, wom = L.f, hair = L.hair, long = L.long; A.m = m; A.mo = o; A.mx = xo; WIDE = wom ? 0.258 : 0.295; THICK = wom ? 0.89 : 1;
    var time = last, ph = e.phase || 0, c = Math.cos(e.ry), s = Math.sin(e.ry), seed = e.seed || 0, sit = A.sit, i, k, a;
    Fr[0] = c; Fr[1] = 0; Fr[2] = -s; Fr[3] = 0; Fr[4] = 1; Fr[5] = 0; Fr[6] = s; Fr[7] = 0; Fr[8] = c; Fr[9] = e.wx; Fr[10] = e.wy + A.dy + (e.moving ? Math.abs(Math.cos(ph)) * 0.035 : 0); Fr[11] = e.wz;
    inner(Ft, Fr, 0, HIP, 0, q[TY] * bl, q[TP] * bl, q[TR] * bl);
    var br = (Math.sin(time * 1.55 + seed % 7) * 0.5 + 0.5) * bl;           // breathing
    box(m, o + 64, Ft, 0, 0.29 + 0.002 * br, 0, (wom ? 0.32 : 0.46) + 0.004 * br, 0.58 + 0.004 * br, (wom ? 0.215 : 0.26) + 0.01 * br);
    if (wom) {                                                            // that box is the waist; the chest is a soft slope, narrower than the shoulders
      k = soft(bl * 1.6); inner(Fb, Ft, 0, 0.425 + 0.003 * br, 0.012, 0, -0.2, 0); box(m, o + 224, Fb, 0, 0, 0, 0.34, 0.2, 0.225 + 0.006 * br);
      inner(Fb, Ft, 0, 0.424 + 0.003 * br, 0.068, 0, -0.33, 0); box(m, xo + 320, Fb, 0, 0, 0, 0.3, 0.125, 0.15 * k);
      box(m, xo + 304, Ft, 0, 0.503, 0, mix(0.32, 0.39, k), 0.158, 0.222); box(m, xo + 336, Ft, 0, 0.055, 0, mix(0.32, 0.352, k), 0.15, 0.226);
    } else { none(m, o + 224); for (i = 19; i < 23; i++) none(m, xo + i * 16); }
    TURN = frames + slot; TOP = A.table ? A.table - 0.075 : 0; SIDE = wom ? 0.169 : 0.23; FRONT = wom ? 0.115 : 0.13; BUST = wom ? 0.06 : 0; A.wom = wom;
    ROW[0] = Ft[1]; ROW[1] = Ft[4]; ROW[2] = Ft[7]; for (i = 0; i < 3; i++) ROW[3 + i] = Ft[i * 3] * s + Ft[i * 3 + 2] * c;
    /* arms: from the stiff ones of far away to their own */
    var a0, a1, sw = e.moving ? Math.sin(ph) : 0, up = Math.max(-0.4, q[SH]) * 0.035 * bl + 0.004 * br;
    if (e.moving) { a0 = -sw * 0.55; a1 = sw * 0.55; } else if (e.arms === 'work') { k = Math.sin(time * 7 + seed) * 0.06; a0 = (sit ? -1.15 : -0.75) + k; a1 = (sit ? -1.15 : -0.75) - k; }
    else if (e.arms === 'talk') { a0 = -0.25 + Math.sin(time * 2.3 + seed) * 0.3; a1 = -0.2; } else if (e.arms === 'fly') { a0 = -0.5 + Math.sin(time * 2.6) * 0.12; a1 = -0.5 - Math.sin(time * 2.6) * 0.12; } else a0 = a1 = sit ? -0.45 : 0;
    for (i = 0; i < 2; i++) {
      a = i ? a1 : a0; k = ARM + i * 8; s = i ? 1 : -1;
      var hx = (q[k] + A.o[i * 3]) * (wom ? 0.93 : 1), hy = q[k + 1] + A.o[i * 3 + 1], hz = q[k + 2] + A.o[i * 3 + 2], near = (1 - soft((Math.abs(hx) - 0.2) / 0.1)) * soft((hy - 0.74) / 0.14), low;
      if (wom && near > 0) hy += 0.085 * near * soft((0.25 - hz) / 0.05) * soft((hy - 1.1) / 0.08) * (1 - soft((hy - 1.24) / 0.08));      // a hand on the heart lies higher
      if (near > 0) hz = Math.max(hz, mix(hz, wom ? 0.176 + 0.046 * soft((hy - 1.05) / 0.08) * (1 - soft((hy - 1.22) / 0.08)) : 0.19, near));      // not through the body
      if (TOP) {                                                                                                  // not through the table
        low = soft((ROW[3] * hx + ROW[4] * (hy - HIP) + ROW[5] * hz - 0.07) / 0.12); k = TOP + 0.073 - HIP - ROW[0] * hx - ROW[1] * (hy - HIP) - ROW[2] * hz;
        if (low > 0 && k > 0) hy += k * low; k = ARM + i * 8;
      }
      else if (sit && hy < 0.95) hy = mix(hy, 0.95, soft((hz - 0.02) / 0.1));                                             // nor through their own legs
      hx = mix(s * WIDE, hx, bl); hy = mix(1.34 - 0.6 * Math.cos(a), hy, bl); hz = mix(-0.6 * Math.sin(a), hz, bl);
      arm(A.w, i, m, o + (5 + i) * 16, xo + i * 16, o + (11 + i) * 16, xo + (10 + i) * 16, i === A.gh ? xo + 192 : -1, s, hx, hy, hz, q[k + 3], q[k + 4], q[k + 5], q[k + 6], q[k + 7] * bl, up, bl, A.gf, q[FI]);
    }
    /* head */
    inner(Fh, Ft, 0, 0.6, 0, q[HY] * bl, q[HP] * bl, q[HR] * bl);
    var open = clamp(q[MO], 0, 1.1) * bl, jaw = open * 0.02, smile = q[SM] * bl, lid;
    box(m, o + 112, Fh, 0, 0.15 - jaw / 2, 0, 0.3, 0.3 + jaw, 0.3);
    if (!hair) none(m, o + 128); else { s = seed & 1 ? 1 : -1; inner(Fb, Fh, hair[0] * s, hair[1], hair[2], 0, hair[6], hair[7] * s * bl); box(m, o + 128, Fb, 0, 0, 0, hair[3], hair[4], hair[5]); }
    k = L.front && bl > 0.05 ? soft(bl * 1.6) : 0; a = e.moving ? Math.sin(ph) * 0.03 * bl : 0;
    if (!long) none(m, o + 208); else if (L.hang) hang(A, m, o + 208, long, L.hang === 2, q[HY] * bl, a);
    else { a = long[1] + long[4] / 2; lid = mix(a - long[4], -0.02, k); box(m, o + 208, Fh, long[0], (a + lid) / 2, long[2], long[3], a - lid, long[5]); a = e.moving ? Math.sin(ph) * 0.03 * bl : 0; }      // it ends at the shoulders, so that it can turn; what hangs lower is a box of its own
    if (wom) { if (k && L.back) hang(A, m, xo + 352, L.back, false, q[HY] * bl, a); else none(m, xo + 352); }
    if (k) fall(A, q[HY] * bl, q[HR] * bl, e.moving ? Math.sin(ph) * 0.012 * bl : 0);
    for (i = 0; i < 2; i++) if (k && (a = L.front[seed & 1 ? 1 - i : i])) strand(m, xo + (17 + i) * 16, i ? 1 : -1, a, room(A, i, i ? 1 : -1, a), A.fx, q[HY] * bl, k); else none(m, xo + (17 + i) * 16);
    /* eyes, brows, mouth */
    var full = mix(0.062, 0.055, bl) * (1 + 0.16 * clamp((q[BL] + q[BR]) / 2, -1, 1) * bl - 0.1 * Math.max(0, smile)); lid = Math.max(0.009, full * A.lid);
    k = soft(bl * 1.6); a = (full - lid) * 0.32;
    for (i = 0; i < 2; i++) {                                              // the white of the eye stays, the dark of it looks around in it
      s = i ? 0.075 : -0.075;
      box(m, o + (9 + i) * 16, Fh, s + q[GX] * 0.017 * bl, 0.175 - q[GY] * 0.01 * bl - a, 0.1515, mix(0.05, 0.036, k), Math.min(lid, mix(0.062, 0.049, k)), 0.02);
      if (k > 0.02 && lid > 0.014) box(m, xo + (15 + i) * 16, Fh, s, 0.175 - a, 0.1495, 0.068 * k, lid * 0.98, 0.02); else none(m, xo + (15 + i) * 16);
    }
    if (k < 0.02) { for (i = 2; i < 10; i++) none(m, xo + i * 16); return; }
    box(m, xo + 32, Ft, 0, 0.6, 0.004, 0.15, 0.13 * k, 0.16);
    var w = (0.104 + 0.03 * q[MW] + 0.012 * Math.max(0, smile)) * k, high = (0.0085 + 0.064 * open) * k, my = 0.069 - 0.0245 * open;
    box(m, xo + 48, Fh, 0, my, 0.1435, w, high, 0.02);
    a = clamp(q[TE], 0, 1) * soft((open - 0.05) / 0.12); if (a > 0.05) box(m, xo + 64, Fh, 0, my + high / 2 - 0.0085 * a - 0.0015, 0.145, w * 0.84, 0.017 * a, 0.02); else none(m, xo + 64);
    a = soft((open - 0.3) / 0.35) * 0.75 + clamp(q[TO], 0, 1) * soft((open - 0.12) / 0.15) * 0.5; if (a > 0.05) box(m, xo + 80, Fh, 0, my - high / 2 + 0.009 * a + 0.001, 0.1442, w * 0.62, 0.018 * a, 0.02); else none(m, xo + 80);
    for (i = 0; i < 2; i++) {
      s = i ? 1 : -1;
      inner(Fb, Fh, s * (w / 2 + 0.003), my + smile * 0.013 + high * 0.12, 0.1433, 0, 0, s * clamp(smile, -1, 1.2) * 0.42); box(m, xo + (6 + i) * 16, Fb, 0, 0, 0, 0.018 * k * (1 - 0.6 * open), 0.0085 * k, 0.02);
      inner(Fb, Fh, s * 0.077, 0.226 + q[i ? BR : BL] * 0.019 * bl, 0.149, 0, 0, -s * (q[BA] * 0.32 + 0.05) * bl); box(m, xo + (8 + i) * 16, Fb, 0, 0, 0, 0.068 * k, 0.0155 * k, 0.022);
    }
  };

  /* the colours of the EXTRA boxes, from those the person has already. c: the colours of the mesh, b: the person's first box, x: their first extra one, slot: their place */
  var INK = null;
  function rgb(hex) { if (root.THREE) { var c = new root.THREE.Color(hex); return [c.r, c.g, c.b]; } return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; }); }
  Act.tint = function (c, b, x, slot) {
    var A = actors[slot]; A.c = c; A.cb = b; A.cx = x;
    if (!INK) INK = { mouth: rgb('#4A171C'), teeth: rgb('#F7F4EE'), white: rgb('#F4F3EF'), tongue: rgb('#C2606A') };
    function same(to, from, k) { for (var i = 0; i < 3; i++) c[(x + to) * 3 + i] = c[(b + from) * 3 + i] * k; }
    function ink(to, v) { for (var i = 0; i < 3; i++) c[(x + to) * 3 + i] = v[i]; }
    same(0, 5, 1); same(1, 6, 1); same(2, 7, 0.93); ink(3, INK.mouth); ink(4, INK.teeth); ink(5, INK.tongue); ink(6, INK.mouth); ink(7, INK.mouth); same(8, 8, 0.85); same(9, 8, 0.85);
    for (var i = 10; i < 15; i++) same(i, 11, 0.97); ink(15, INK.white); ink(16, INK.white); same(17, 13, 1); same(18, 13, 1); same(19, 4, 1); same(20, 4, 1); same(21, 4, 1); same(22, 13, 1);
  };

  /* ====================================================================================================
     5. The close-up. From the floor plan a head is a few pixels high, so the face of whoever speaks is shown live in their speech bubble:
     a small canvas of its own with the same boxes. Light and perspective are worked out here, the graphics card only fills them in.
     ==================================================================================================== */
  var FW = 96, FH = 112, LITTLE = 40, ENOUGH = 48, HIGH = 0.68, AWAY = 1.9;      // pixels; head heights on the screen; metres that fit into the picture, metres the camera is away
  var face = { on: false, cv: null, gl: null, bad: 0, y: 0, p: 0, id: -1, at: new Float64Array(3) }, mesh = null, used = 0;
  function makeFace() {
    var cv = doc.createElement('canvas'), gl = null, p;
    cv.className = 'sh-face'; cv.width = FW * 2; cv.height = FH * 2; cv.setAttribute('aria-hidden', 'true');
    try { gl = cv.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true }); } catch (e) { gl = null; }
    if (!gl) { face.bad = 9; return false; }
    function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    if (!mesh) mesh = new Float32Array((PARTS - 4 + EXTRA) * 3 * 6 * 7);
    p = gl.createProgram(); shader(gl.VERTEX_SHADER, 'attribute vec4 p; attribute vec3 c; varying vec3 v; void main() { gl_Position = p; v = c; }'); shader(gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 v; void main() { gl_FragColor = vec4(v, 1.0); }');
    gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'c'); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, mesh.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.viewport(0, 0, FW * 2, FH * 2);
    cv.addEventListener('webglcontextlost', function () { if (face.cv !== cv) return; showFace(false); if (cv.parentNode) cv.parentNode.removeChild(cv); face.cv = face.gl = null; face.bad++; });
    face.cv = cv; face.gl = gl; return true;
  }
  function showFace(on) {
    var b = doc.querySelector('.sh-bubble'), box = b && b.firstElementChild, s = OS.Shadow.live && OS.Shadow.live();
    if (on && !box) return;
    if (on && !face.cv && (face.bad > 2 || !makeFace())) return;
    if (on && face.cv.parentNode !== box) box.insertBefore(face.cv, box.firstChild);
    face.on = on; if (b) b.classList.toggle('has-face', on); if (s) s.bW = 0;                          // the bubble has another size now: it is measured again
  }
  var F3 = new Float64Array(12);                                          // the camera of the close-up: right, up, forward, place
  function boxFaces(m, k, c, q, lx, ly, lz) {                             // the sides of one box that can be seen, lit
    if (m[k] * m[k] + m[k + 1] * m[k + 1] + m[k + 2] * m[k + 2] < 1e-9) return;
    var a, s, i, j, f = 1 / Math.tan(Math.atan(HIGH / 2 / AWAY)), wide = f * FH / FW;
    for (a = 0; a < 12; a += 4) for (s = -0.5; s < 1; s += 1) {
      var ax = m[k + a], ay = m[k + a + 1], az = m[k + a + 2], cx = m[k + 12] + ax * s, cy = m[k + 13] + ay * s, cz = m[k + 14] + az * s;
      if (((F3[9] - cx) * ax + (F3[10] - cy) * ay + (F3[11] - cz) * az) * s <= 0) continue;
      var l = (s < 0 ? -1 : 1) / (Math.sqrt(ax * ax + ay * ay + az * az) || 1), ny = ay * l, sun = Math.max(0, (ax * lx + ay * ly + az * lz) * l) * 0.52, u = k + (a + 4) % 12, v = k + (a + 8) % 12, g = 0.5 * ny + 0.5;
      var r0 = Math.min(1, c[q] * (0.52 + 0.14 * g + sun)), r1 = Math.min(1, c[q + 1] * (0.54 + 0.13 * g + sun * 0.97)), r2 = Math.min(1, c[q + 2] * (0.57 + 0.11 * g + sun * 0.92));
      for (i = 0; i < 6; i++) {                                           // two triangles
        j = i < 3 ? i : i === 3 ? 0 : i - 2; var su = j === 0 || j === 3 ? -0.5 : 0.5, sv = j < 2 ? -0.5 : 0.5;
        var x = cx + m[u] * su + m[v] * sv - F3[9], y = cy + m[u + 1] * su + m[v + 1] * sv - F3[10], z = cz + m[u + 2] * su + m[v + 2] * sv - F3[11], d = x * F3[6] + y * F3[7] + z * F3[8];
        mesh[used++] = (x * F3[0] + y * F3[1] + z * F3[2]) * wide; mesh[used++] = (x * F3[3] + y * F3[4] + z * F3[5]) * f; mesh[used++] = d * 1.6667 - 2; mesh[used++] = d;      // 0.75 to 3 metres
        mesh[used++] = r0; mesh[used++] = r1; mesh[used++] = r2;
      }
    }
  }
  function paintFace(A, dt) {
    var gl = face.gl, m = A.m, c = A.c, e = A.e, i, k; if (!gl || !m || !c) return;
    var at = face.at, h = A.mo + 7 * 16 + 12, hx = m[h] - e.wx, hy = m[h + 1] - e.wy, hz = m[h + 2] - e.wz;      // where the head is, beside the place they stand or sit
    if (face.id !== A.id) { face.id = A.id; face.y = A.fy; face.p = A.fp; at[0] = hx; at[1] = hy; at[2] = hz; }
    k = Math.min(1, dt * 3.5); face.y += (A.fy - face.y) * k; face.p += (A.fp - face.p) * k; k = Math.min(1, dt * 2.6); at[0] += (hx - at[0]) * k; at[1] += (hy - at[1]) * k; at[2] += (hz - at[2]) * k;
    /* a little beside the way they look, so that the head has a side */
    var yaw = e.ry + face.y + (A.seed % 2 ? 0.3 : -0.3), up = -face.p + 0.03, cp = Math.cos(up), dx = Math.sin(yaw) * cp, dy = Math.sin(up), dz = Math.cos(yaw) * cp, l = Math.sqrt(dx * dx + dz * dz) || 1;
    F3[0] = dz / l; F3[1] = 0; F3[2] = -dx / l; F3[6] = -dx; F3[7] = -dy; F3[8] = -dz;
    F3[3] = F3[1] * F3[8] - F3[2] * F3[7]; F3[4] = F3[2] * F3[6] - F3[0] * F3[8]; F3[5] = F3[0] * F3[7] - F3[1] * F3[6];
    F3[9] = e.wx + at[0] + dx * AWAY; F3[10] = e.wy + at[1] - 0.06 + dy * AWAY; F3[11] = e.wz + at[2] + dz * AWAY;
    var lx = -0.5 * F3[0] + 0.62 * F3[3] + 0.6 * dx, ly = 0.62 * F3[4] + 0.6 * dy, lz = -0.5 * F3[2] + 0.62 * F3[5] + 0.6 * dz;                                        // the light comes over the left shoulder
    used = 0; for (i = 4; i < PARTS; i++) boxFaces(m, A.mo + i * 16, c, (A.cb + i) * 3, lx, ly, lz); for (i = 0; i < EXTRA; i++) boxFaces(m, A.mx + i * 16, c, (A.cx + i) * 3, lx, ly, lz);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh); gl.drawArrays(gl.TRIANGLES, 0, used / 7);
  }
  function closeUp() {
    var A = star >= 0 && star < slots.length && slots[star] >= 0 ? actors[slots[star]] : null, R = OS.Render, px, want = false, b;
    if (A && A.m && R && R.camera && line.id === star) { px = 0.3 * (R.size().h / 2) / (Math.tan(R.camera.fov * PI / 360) * A.dist); want = px < (face.on ? ENOUGH : LITTLE); }
    if (want !== face.on && (!want || face.bad < 3)) showFace(want);
    if (face.on && (b = face.cv.parentNode) && !b.parentNode.classList.contains('is-off')) paintFace(A, lastDt);
  }
  if (doc && OS.bus) OS.bus.on('tick', closeUp);
  Act.face = function () { return face.on ? face.cv : null; };              // the canvas while it is shown

  function r3(v) { return +v.toFixed(3); }
  Act.state = function (id) {
    var s = Act.slot(+id), A = s >= 0 ? actors[s] : null; if (!A || A.id < 0) return null;
    return { slot: s, extra: A.mx / 16, blend: r3(A.bl), speaking: !!(A.on && !A.held), mouth: r3(A.x[MO]), wide: r3(A.x[MW]), lid: r3(A.lid), blinks: A.blinks, gesture: A.gn, gestures: A.gestures, unit: +A.u.toFixed(1), rate: +A.rate.toFixed(1),
      head: [A.x[TY] + A.x[HY], A.x[HP], A.x[HR]].map(r3), torso: [A.x[TY], A.x[TP], A.x[TR]].map(r3), hands: [0, 1].map(function (i) { return [0, 1, 2].map(function (k) { return r3(A.x[ARM + i * 8 + k] + A.o[i * 3 + k]); }); }), brows: r3((A.x[BL] + A.x[BR]) / 2), looks: !!A.look, talk: A.head ? A.head.id : -1 };
  };
  Act.count = function () { var n = 0; for (var i = 0; i < MAX; i++) if (actors[i].id >= 0) n++; return n; };
  Act.read = function (text, seed) { return read(text, temper(seed || 1), seed || 1); };          // for tests: how a line is understood
})(typeof window !== 'undefined' ? window : globalThis);
