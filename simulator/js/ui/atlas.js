/* Cutaway: the atlas (OS.Atlas).
   1. Progress: which positions the player has ticked as understood, and how much of all AI potential that is.
   2. The industry map: the game's outside and its start screen. One plot per organization type, a pie per plot,
      one pie for the whole district. A position counts for as much as its yearly value is of the total.
   3. The bottleneck ranking: every position of every industry, by absolute or relative potential.
      Clicking a row drops the player straight into shadowing that position in that kind of company.
   4. A compact control for the top bar.

   Public API
     OS.Atlas.isDone(orgId, roleId)            OS.Atlas.setDone(orgId, roleId, value) -> true when something changed
     OS.Atlas.share(orgId?)                    0..1: value of understood positions / OS.Potential.total(orgId?)
     OS.Atlas.count(orgId?)                    { done, total } positions
     OS.Atlas.valueDone(orgId?)                euros a year of the understood positions
     OS.Atlas.getState() / setState(obj) / reset()        plain JSON: { v: 1, done: { orgId: { roleId: timestamp } } }
     OS.Atlas.openMap({ start, orgId })        OS.Atlas.closeMap()        OS.Atlas.isMapOpen()
     OS.Atlas.openRanking({ orgId, metric, q })           OS.Atlas.closeRanking()
     OS.Atlas.mount(container)                 -> { el, update(), destroy() }
   Listens to  shadow:understood { orgId, roleId, value }, world:built
   Emits       atlas:changed { reason, orgId, roleId } after every change of progress,
               start:shown {} when the map opens as the start screen, start:hidden {} when that map closes
   Saved with  OS.store under 'atlas' (and 'atlas.ui' for the metric used last)
   Entering    the map calls OS.enterOrg or OS.shadowRole first and then closes itself, so the engine builds the
               organization before start:hidden fires. While the map is open document.body carries is-atlas.
   Your seat   a dataset may mark one position as the player's own: ORGSIM_DATA[orgId].you = { role, note }. It gets a
               small flag on its plot, one highlighted row in the industry sheet and a tag on its row in the ranking.
   Motion      runs only after the player has touched the page: a page that has just loaded, or a screenshot, is in
               its end state (the pies sweep in when the map is opened by a click).
   Test hooks  options in location.hash, read once: atlasorg=bank (plot or ranking scope), atlasmetric=rel, atlasq=text,
               atlasdone=all | 35 | bank | bank:40 | bank:teller | top10 (comma separated; kept in memory, never saved)
   Check with  tools/harness-atlas.html (options at the top of that file; #tests=1 runs the checks) */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var A = (OS.Atlas = OS.Atlas || {});
  var D = root.document || null;

  var KEY = 'atlas', UI_KEY = 'atlas.ui', VERSION = 1, PAGE = 80;

  /* ---------- small helpers ---------- */
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function esc(s) { return OS.esc(s); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function okKey(k) { return typeof k === 'string' && k !== '' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype'; }
  function emit(evt, payload) { if (OS.bus) OS.bus.emit(evt, payload || {}); }
  function warn(e) { if (root.console) root.console.error('[atlas]', e); }
  function fn(name) { return typeof OS[name] === 'function'; }

  /* the numbers always come fresh from OS.Potential: nothing here is cached across world:built */
  var NONE = { all: function () { return []; }, org: function () { return []; }, get: function () { return null; }, rank: function () { return []; }, total: function () { return 0; } };
  function P() { return OS.Potential || NONE; }
  function data() { return root.ORGSIM_DATA || {}; }
  function orgIds() { var d = data(); return (OS.ORG_ORDER || Object.keys(d)).filter(function (id) { return !!d[id]; }); }
  function entries(orgId) { return orgId ? P().org(orgId) : P().all(); }
  function refresh() { try { if (OS.applyExtras) OS.applyExtras(); } catch (e) { warn(e); } }

  function euro(v) { return OS.fmtEuro ? OS.fmtEuro(v) : '€' + Math.round(v); }
  function pay(s) { return OS.fmtSalary ? OS.fmtSalary(s) : ''; }
  function num(v) { return OS.fmtNum ? OS.fmtNum(v) : String(Math.round(v * 10) / 10); }
  /* never rounds up: 99.96 percent is not "100%" until everything is understood */
  function pctText(share, digits) {
    if (!(share > 0)) return '0%';
    if (share >= 1) return '100%';
    var m = Math.pow(10, digits || 0), v = Math.floor(share * 100 * m + 1e-7) / m;
    if (v <= 0) return '<' + (1 / m) + '%';
    return v.toFixed(digits || 0) + '%';
  }
  function pctHtml(share, digits) { return esc(pctText(share, digits).replace('%', '')) + '<i>%</i>'; }
  function people(n) { return n === 1 ? 'person' : 'people'; }

  /* ---------- progress ---------- */
  var state = fresh(), volatile = false;
  function fresh() { return { v: VERSION, done: {} }; }
  function normalize(raw) {
    var s = fresh();
    if (!isObj(raw) || !isObj(raw.done)) return s;
    Object.keys(raw.done).forEach(function (orgId) {
      var src = raw.done[orgId], dst = null;
      if (!okKey(orgId) || !isObj(src)) return;
      Object.keys(src).forEach(function (roleId) {
        var t = src[roleId] === true ? Date.now() : Number(src[roleId]);
        if (!okKey(roleId) || typeof src[roleId] === 'string' || !isFinite(t) || t <= 0) return;
        (dst = dst || {})[roleId] = Math.round(t);
      });
      if (dst) s.done[orgId] = dst;
    });
    return s;
  }
  function save() { if (volatile) return; try { OS.store.set(KEY, state); } catch (e) { /* storage is optional */ } }
  function load() { try { state = normalize(OS.store.get(KEY, null)); } catch (e) { state = fresh(); } }
  function tally(orgId) {
    var list = entries(orgId), value = 0, done = 0, i, e;
    for (i = 0; i < list.length; i++) { e = list[i]; if (A.isDone(e.orgId, e.roleId)) { value += e.value; done++; } }
    return { value: value, done: done, total: list.length };
  }

  A.isDone = function (orgId, roleId) { var o = own(state.done, orgId) ? state.done[orgId] : null; return !!(o && own(o, roleId)); };
  A.share = function (orgId) {
    var total = P().total(orgId);
    if (!(total > 0)) return 0;
    var t = tally(orgId);
    if (t.done === t.total) return 1;                       /* everything ticked is exactly full, whatever the rounding */
    return clamp(t.value / total, 0, 1);
  };
  A.count = function (orgId) { var t = tally(orgId); return { done: t.done, total: t.total }; };
  A.valueDone = function (orgId) { return tally(orgId).value; };
  A.setDone = function (orgId, roleId, value) {
    if (orgId == null || roleId == null) return false;
    orgId = String(orgId); roleId = String(roleId);
    if (!okKey(orgId) || !okKey(roleId)) return false;
    var on = !!value;
    if (on === A.isDone(orgId, roleId)) return false;       /* Shadow calls this and also emits shadow:understood: the second one is a no-op */
    var before = A.share();
    if (on) { if (!own(state.done, orgId)) state.done[orgId] = {}; state.done[orgId][roleId] = Date.now(); }
    else { delete state.done[orgId][roleId]; if (!Object.keys(state.done[orgId]).length) delete state.done[orgId]; }
    save();
    var after = A.share();
    if (on && after > before) announce(orgId, roleId, after);
    emit('atlas:changed', { reason: on ? 'tick' : 'untick', orgId: orgId, roleId: roleId });
    return true;
  };
  A.getState = function () { return clone(state); };
  A.setState = function (obj) {
    var next; try { next = normalize(clone(obj)); } catch (e) { next = fresh(); }
    state = next; save();
    emit('atlas:changed', { reason: 'restore' });
    return A.getState();
  };
  A.reset = function () { state = fresh(); save(); emit('atlas:changed', { reason: 'reset' }); };

  function announce(orgId, roleId, share) {
    var e = P().get(orgId, roleId);
    if (!e || !D || !OS.ui || !OS.ui.toast) return;
    try { OS.ui.toast({ tone: 'atlas', kicker: 'Understood', title: e.title + ' · ' + euro(e.value) + '\u00a0a\u00a0year · map\u00a0' + pctText(share, 1), ms: 4200 }); } catch (err) { warn(err); }
  }

  /* ---------- options in the address, for screenshots and tests only ---------- */
  var HASH = {};
  (function () {
    try {
      String(root.location.hash || '').replace(/^#/, '').split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i > 0 && kv.slice(0, 5) === 'atlas') HASH[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
      });
    } catch (e) { /* no address to read */ }
  })();
  function fromSpec(spec) {
    var s = fresh(), now = Date.now();
    function tick(e) { if (!own(s.done, e.orgId)) s.done[e.orgId] = {}; s.done[e.orgId][e.roleId] = now; }
    function part(list, pct, seed) {
      var r = OS.rng ? OS.rng('atlas:' + seed) : null, mix = r ? r.shuffle(list) : list.slice();
      mix.slice(0, Math.round(list.length * clamp(pct, 0, 100) / 100)).forEach(tick);
    }
    String(spec).split(',').forEach(function (tok) {
      var m; tok = tok.trim();
      if (!tok || tok === 'none') return;
      if (tok === 'all') P().all().forEach(tick);
      else if (/^\d+(\.\d+)?$/.test(tok)) orgIds().forEach(function (id) { part(P().org(id), +tok, id); });
      else if ((m = /^top(\d+)$/.exec(tok))) P().rank('abs').slice(0, +m[1]).forEach(tick);
      else if ((m = /^([\w-]+):(\d+(?:\.\d+)?)$/.exec(tok))) part(P().org(m[1]), +m[2], m[1]);
      else if ((m = /^([\w-]+):([\w-]+)$/.exec(tok))) { var e = P().get(m[1], m[2]); if (e) tick(e); }
      else P().org(tok).forEach(tick);
    });
    return s;
  }

  /* ---------- drawing: mark, icons, pies ---------- */
  var ICON = {
    rank: '<path d="M4 6h16M4 12h11M4 18h6"/>',
    area: '<rect x="4.500" y="4.500" width="15" height="15" rx="1"/><path d="M4.500 12h7.500V4.500"/>',
    coin: '<circle cx="12" cy="12" r="8.500"/><path d="M15 8.500a4 4 0 100 7M7.500 11h6M7.500 13.500h5"/>',
    pie: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500V12l6 6"/>'
  };
  function ico(name, size) {
    if (!ICON[name]) return OS.ui.icon(name, size);
    var s = size || 16;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }
  /* the section marker of the wordmark: the drafting symbol for "the building is cut here" */
  function mark(size) {
    var s = size || 20;
    return '<svg class="at-mark" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><circle class="at-mark__ring" cx="12" cy="12" r="7.5"/>'
      + '<path class="at-mark__fill" d="M4.500 12a7.500 7.500 0 0115 0z"/><path class="at-mark__cut" d="M1 12h22"/></svg>';
  }
  /* a true pie: the understood share is one wedge from 12 o'clock, clockwise. The wedge is the stroke of a circle
     of half the radius, so it can sweep with a plain transition. Two hairline hands keep a tiny share visible. */
  function pieSvg(share, opts) {
    var p = clamp(share || 0, 0, 1) * 100, o = opts || {}, extra = '';
    if (o.ticks) {
      var d = '', i, a, r1, c, s;
      for (i = 0; i < 40; i++) {
        a = i * Math.PI / 20; r1 = i % 10 === 0 ? 61 : i % 5 === 0 ? 58 : 55.5; c = Math.sin(a); s = -Math.cos(a);
        d += 'M' + (50 + c * 52).toFixed(2) + ' ' + (50 + s * 52).toFixed(2) + 'L' + (50 + c * r1).toFixed(2) + ' ' + (50 + s * r1).toFixed(2);
      }
      extra = '<circle class="at-pie__curb" cx="50" cy="50" r="66"/><path class="at-pie__ticks" d="' + d + '"/>';
    }
    return '<svg class="at-pie' + (o.cls ? ' ' + o.cls : '') + '" viewBox="' + (o.ticks ? '-18 -18 136 136' : '0 0 100 100') + '" data-on="' + (p > 0 ? 1 : 0) + '" role="img" aria-label="' + esc(o.label || pctText(share, 1) + ' understood') + '">'
      + extra
      + '<circle class="at-pie__bg" cx="50" cy="50" r="46"/>'
      + '<circle class="at-pie__fill" cx="50" cy="50" r="23" pathLength="100" transform="rotate(-90 50 50)" style="stroke-dasharray:' + p.toFixed(3) + ' 100"/>'
      + '<line class="at-pie__hand" x1="50" y1="50" x2="50" y2="4"/>'
      + '<line class="at-pie__hand at-pie__hand--end" x1="50" y1="50" x2="50" y2="4" style="transform:rotate(' + (p * 3.6).toFixed(2) + 'deg)"/>'
      + '<circle class="at-pie__ring" cx="50" cy="50" r="46"/>'
      + (o.ticks ? '<circle class="at-pie__hub" cx="50" cy="50" r="2.4"/>' : '')
      + '</svg>';
  }
  function setPie(svg, share, label) {
    if (!svg) return;
    var p = clamp(share || 0, 0, 1) * 100, f = svg.querySelector('.at-pie__fill'), h = svg.querySelector('.at-pie__hand--end');
    svg.setAttribute('data-on', p > 0 ? '1' : '0');
    if (label) svg.setAttribute('aria-label', label);
    if (f) f.style.strokeDasharray = p.toFixed(3) + ' 100';
    if (h) h.style.transform = 'rotate(' + (p * 3.6).toFixed(2) + 'deg)';
  }
  function rough(what) {
    return '<span class="at-rough" title="' + esc(what || 'No pay data for this position yet. A typical range for its level is used.') + '">rough</span>';
  }
  /* a dataset may mark one seat as the player's own: ORGSIM_DATA[orgId].you = { role, note } */
  function seat(orgId) {
    var org = data()[orgId], y = org ? org.you : null;
    if (!isObj(y) || y.role == null) return null;
    return { roleId: String(y.role), note: String(y.note || 'Your future seat'), e: P().get(orgId, String(y.role)) };
  }
  function seatOf(e) { var st = seat(e.orgId); return st && st.roleId === e.roleId ? st : null; }
  function seatTag(note, cls) { return '<span class="at-seat' + (cls ? ' ' + cls : '') + '">' + OS.ui.icon('flag', 11) + '<span>' + esc(note) + '</span></span>'; }
  function checkMark(size) { return '<span class="at-check" title="Understood">' + OS.ui.icon('check', size || 12) + '</span>'; }

  /* ---------- drawing: one top-down pictogram per industry, 120 x 90, hairlines ----------
     at-m building mass, at-w paper, at-k solid ink, at-s shade, at-l light line, at-h hatch, at-x bold */
  var PICTO = {
    /* an office slab with a parasol over the entrance: the umbrella seen from above */
    insurance: '<rect class="at-m" x="18" y="10" width="84" height="38"/><rect class="at-l" x="22" y="14" width="76" height="30"/>'
      + '<path class="at-h" d="M30 20h12v9H30zM48 20h12v9H48zM68 19h24v12H68zM76 19v12M84 19v12"/>'
      + '<path class="at-w" d="M80.300 66.400Q71 69 68.400 78.300Q60 73.500 51.600 78.300Q49 69 39.700 66.400Q44.500 58 39.700 49.600Q49 47 51.600 37.700Q60 42.500 68.400 37.700Q71 47 80.300 49.600Q75.500 58 80.300 66.400z"/>'
      + '<path class="at-l" d="M60 58L80.300 66.400M60 58L68.400 78.300M60 58L51.600 78.300M60 58L39.700 66.400M60 58L39.700 49.600M60 58L51.600 37.700M60 58L68.400 37.700M60 58L80.300 49.600"/>'
      + '<circle class="at-k" cx="60" cy="58" r="2"/><path class="at-l" d="M56.500 80v8M63.500 80v8"/>'
      + '<circle class="at-l" cx="22" cy="64" r="5"/><circle class="at-l" cx="31" cy="77" r="4"/><circle class="at-l" cx="98" cy="64" r="5"/><circle class="at-l" cx="89" cy="77" r="4"/>',
    /* a banking hall behind a row of columns, with the vault inside */
    bank: '<path class="at-l" d="M34 85h52M37 81h46M40 77h40"/><rect class="at-l" x="40" y="62" width="40" height="12"/>'
      + '<rect class="at-m" x="28" y="12" width="64" height="50"/><rect class="at-l" x="32" y="16" width="56" height="42"/>'
      + '<rect class="at-w" x="48" y="21" width="24" height="22"/><rect class="at-l" x="51" y="24" width="18" height="16"/>'
      + '<circle class="at-w" cx="60" cy="32" r="5.500"/><path d="M60 26.500v11M54.500 32h11"/><circle class="at-k" cx="60" cy="32" r="1.500"/>'
      + '<path class="at-l" d="M36 51h48M44 49v4M52 49v4M60 49v4M68 49v4M76 49v4"/>'
      + '<g class="at-k"><circle cx="44" cy="68" r="2.200"/><circle cx="50.400" cy="68" r="2.200"/><circle cx="56.800" cy="68" r="2.200"/><circle cx="63.200" cy="68" r="2.200"/><circle cx="69.600" cy="68" r="2.200"/><circle cx="76" cy="68" r="2.200"/></g>',
    /* a cross-shaped plan with bed bays, a helipad and the ambulance drive */
    hospital: '<path class="at-m" d="M46 8h28v23h32v28H74v23H46V59H14V31h32z"/><path class="at-l" d="M50 12h20v23h32v20H70v23H50V55H18V35h32z"/>'
      + '<path class="at-h" d="M22 38h6v4h-6zM32 38h6v4h-6zM22 48h6v4h-6zM32 48h6v4h-6zM82 38h6v4h-6zM92 38h6v4h-6zM82 48h6v4h-6zM92 48h6v4h-6z"/>'
      + '<path class="at-x" d="M60 39v12M54 45h12"/>'
      + '<circle class="at-l" cx="98" cy="17" r="10"/><path d="M94.500 13v8M101.500 13v8M94.500 17h7"/>'
      + '<path class="at-l" d="M10 78q20 0 28 9"/><rect class="at-w" x="17" y="66" width="13" height="6" rx="1.500"/>',
    /* a campus of three pavilions joined by bridges around a pond, desks in the open plan */
    software: '<rect class="at-m" x="10" y="12" width="46" height="26" rx="6"/><rect class="at-m" x="64" y="20" width="46" height="24" rx="6"/><rect class="at-m" x="28" y="54" width="60" height="26" rx="6"/>'
      + '<path class="at-l" d="M56 26h8M56 31h8M40 38v16M45 38v16M80 44v10M85 44v10"/>'
      + '<path d="M25 20l-5 5 5 5M35 19l-4 12M41 20l5 5-5 5"/>'
      + '<path class="at-h" d="M71 27h20M71 32h20M71 37h20"/><circle class="at-l" cx="100" cy="32" r="4.500"/>'
      + '<path class="at-h" d="M36 60h8v5h-8zM48 60h8v5h-8zM60 60h8v5h-8zM72 60h8v5h-8zM36 69h8v5h-8zM48 69h8v5h-8zM60 69h8v5h-8zM72 69h8v5h-8z"/>'
      + '<ellipse class="at-l" cx="62" cy="47" rx="7" ry="3.500"/>'
      + '<circle class="at-l" cx="17" cy="50" r="4.500"/><circle class="at-l" cx="14" cy="68" r="5"/><circle class="at-l" cx="100" cy="58" r="4.500"/><circle class="at-l" cx="104" cy="72" r="5"/>',
    /* a courthouse: two wings, a dome over the middle and a round flight of steps */
    lawfirm: '<path class="at-l" d="M36 74a24 13 0 0 0 48 0M41 74a19 9.500 0 0 0 38 0M46 74a14 6 0 0 0 28 0"/><rect class="at-l" x="40" y="62" width="40" height="12"/>'
      + '<rect class="at-m" x="10" y="28" width="28" height="26"/><rect class="at-m" x="82" y="28" width="28" height="26"/>'
      + '<path class="at-l" d="M15 41h23M10 28l5 13-5 13M82 41h23M110 28l-5 13 5 13"/>'
      + '<rect class="at-m" x="38" y="16" width="44" height="46"/>'
      + '<circle class="at-w" cx="60" cy="38" r="14"/><circle class="at-l" cx="60" cy="38" r="9.500"/>'
      + '<path class="at-h" d="M60 24v28M46 38h28M50.100 28.100l19.800 19.800M69.900 28.100L50.100 47.900"/><circle class="at-k" cx="60" cy="38" r="2.200"/>'
      + '<g class="at-k"><rect x="43.500" y="66" width="3.600" height="3.600"/><rect x="53" y="66" width="3.600" height="3.600"/><rect x="63.400" y="66" width="3.600" height="3.600"/><rect x="72.900" y="66" width="3.600" height="3.600"/></g>',
    /* an office tower: stepped roof, lift core and the long shadow that says it is tall */
    consulting: '<path class="at-h" d="M74 19l30 30M74 24l30 30M74 29l30 30M74 34l30 30M74 39l30 30M74 44l30 30M74 49l30 30M74 54l30 30M69 54l30 30M64 54l30 30M59 54l30 30M54 54l30 30M49 54l30 30M44 54l30 30M39 54l30 30"/>'
      + '<path class="at-l" d="M74 14l30 30v40H64L34 54"/>'
      + '<rect class="at-m" x="34" y="14" width="40" height="40"/><rect class="at-l" x="39" y="19" width="30" height="30"/><rect class="at-l" x="45" y="25" width="18" height="18"/>'
      + '<path class="at-l" d="M34 14l5 5M74 14l-5 5M74 54l-5-5M34 54l5-5"/>'
      + '<rect class="at-w" x="50" y="30" width="8" height="8"/><path d="M50 30l8 8M58 30l-8 8"/>'
      + '<circle class="at-l" cx="17" cy="24" r="5"/><circle class="at-l" cx="15" cy="40" r="4.500"/><circle class="at-l" cx="19" cy="72" r="5"/>',
    /* a factory hall with a sawtooth roof line, the line inside, tanks and a stack */
    manufacturer: '<path class="at-m" d="M12 76V26l15.200-10v10l15.200-10v10l15.200-10v10l15.200-10v10L88 16v60z"/>'
      + '<path class="at-l" d="M27.200 26v50M42.400 26v50M57.600 26v50M72.800 26v50"/>'
      + '<rect class="at-w" x="18" y="44" width="64" height="7"/>'
      + '<g class="at-k"><rect x="23" y="45.500" width="4" height="4"/><rect x="35" y="45.500" width="4" height="4"/><rect x="47" y="45.500" width="4" height="4"/><rect x="59" y="45.500" width="4" height="4"/><rect x="71" y="45.500" width="4" height="4"/></g>'
      + '<path class="at-h" d="M16.500 60h7v9h-7zM31.500 60h7v9h-7zM46.500 60h7v9h-7zM61.500 60h7v9h-7zM76.500 60h7v9h-7z"/>'
      + '<circle class="at-w" cx="101" cy="24" r="7"/><circle cx="101" cy="24" r="3.200"/>'
      + '<circle class="at-l" cx="101" cy="45" r="7"/><circle class="at-l" cx="101" cy="64" r="7"/><path class="at-l" d="M94 45h14M94 64h14"/>'
      + '<path class="at-l" stroke-dasharray="5 4" d="M6 84h108"/>',
    /* a shop: aisles and checkouts under the roof, a striped awning over the front */
    retailer: '<rect class="at-m" x="16" y="10" width="88" height="50"/>'
      + '<path class="at-h" d="M25 17h6v24h-6zM39 17h6v24h-6zM53 17h6v24h-6zM67 17h6v24h-6zM81 17h6v24h-6z"/>'
      + '<path class="at-l" d="M28 48h9v5h-9zM42 48h9v5h-9zM69 48h9v5h-9zM83 48h9v5h-9z"/>'
      + '<path class="at-w" d="M12 60h96v8q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0z"/>'
      + '<path class="at-s" d="M20 60h8v8q-4 5-8 0zM36 60h8v8q-4 5-8 0zM52 60h8v8q-4 5-8 0zM68 60h8v8q-4 5-8 0zM84 60h8v8q-4 5-8 0zM100 60h8v8q-4 5-8 0z"/>'
      + '<path class="at-l" d="M20 80h4v4h-4zM24 80h4v4h-4zM28 80h4v4h-4zM32 80h4v4h-4zM36 80h4v4h-4z"/>'
      + '<circle class="at-l" cx="96" cy="81" r="4.500"/><circle class="at-l" cx="84" cy="82" r="3.500"/>',
    /* a warehouse: racking under the roof, dock doors along one side and trucks backed up to them */
    logistics: '<rect class="at-m" x="10" y="8" width="100" height="38"/>'
      + '<path class="at-h" d="M16 14h88v3H16zM16 21h88v3H16zM16 30h88v3H16zM16 37h88v3H16z"/>'
      + '<g class="at-k"><rect x="17" y="44" width="10" height="3"/><rect x="33" y="44" width="10" height="3"/><rect x="49" y="44" width="10" height="3"/><rect x="65" y="44" width="10" height="3"/><rect x="81" y="44" width="10" height="3"/><rect x="97" y="44" width="10" height="3"/></g>'
      + '<g class="at-w"><rect x="18" y="49" width="8" height="19"/><rect x="50" y="49" width="8" height="19"/><rect x="66" y="49" width="8" height="19"/></g>'
      + '<g class="at-s"><rect x="18" y="69.500" width="8" height="5" rx="1.500"/><rect x="50" y="69.500" width="8" height="5" rx="1.500"/><rect x="66" y="69.500" width="8" height="5" rx="1.500"/></g>'
      + '<path class="at-l" d="M82 52h18v6H82zM82 60h18v6H82zM91 52v6M91 60v6"/>'
      + '<path class="at-l" stroke-dasharray="5 4" d="M6 81h72"/>'
      + '<rect class="at-w" x="84" y="77.500" width="19" height="7"/><rect class="at-s" x="104" y="78" width="5.500" height="6" rx="1.500"/>',
    /* a rental lot: two rows of bays with cars in them, a key hut and the barrier at the way out */
    carrental: '<rect class="at-l" x="8" y="8" width="104" height="74" rx="3"/>'
      + '<path class="at-l" d="M16 14h72M16 14v19M25 14v19M34 14v19M43 14v19M52 14v19M61 14v19M70 14v19M79 14v19M88 14v19M16 76h72M16 57v19M25 57v19M34 57v19M43 57v19M52 57v19M61 57v19M70 57v19M79 57v19M88 57v19"/>'
      + '<g class="at-m"><rect x="17.500" y="17" width="6" height="13" rx="2"/><rect x="26.500" y="17" width="6" height="13" rx="2"/><rect x="44.500" y="17" width="6" height="13" rx="2"/><rect x="53.500" y="17" width="6" height="13" rx="2"/><rect x="71.500" y="17" width="6" height="13" rx="2"/>'
      + '<rect x="17.500" y="60" width="6" height="13" rx="2"/><rect x="35.500" y="60" width="6" height="13" rx="2"/><rect x="53.500" y="60" width="6" height="13" rx="2"/><rect x="62.500" y="60" width="6" height="13" rx="2"/><rect x="80.500" y="60" width="6" height="13" rx="2"/>'
      + '<rect x="54" y="42" width="13" height="6" rx="2"/></g>'
      + '<path class="at-h" d="M18.500 21h4M27.500 21h4M45.500 21h4M54.500 21h4M72.500 21h4M18.500 69h4M36.500 69h4M54.500 69h4M63.500 69h4M81.500 69h4M63 43v4"/>'
      + '<path class="at-l" stroke-dasharray="5 4" d="M14 45h34M73 45h17"/>'
      + '<rect class="at-m" x="94" y="14" width="13" height="19"/><circle cx="100.500" cy="20" r="2.600"/><path d="M100.500 22.600v6.400M100.500 26.500h2.200M100.500 29h2.200"/>'
      + '<circle class="at-k" cx="95" cy="70" r="1.600"/><path d="M95 70h13"/>',
    /* anything else: a plain office block */
    other: '<rect class="at-m" x="24" y="14" width="72" height="56"/><rect class="at-l" x="29" y="19" width="62" height="46"/>'
      + '<path class="at-h" d="M36 26h10v8H36zM55 26h10v8H55zM74 26h10v8H74zM36 46h10v8H36zM55 46h10v8H55zM74 46h10v8H74z"/><path class="at-l" d="M52 70v12M68 70v12"/>'
  };
  function picto(id) {
    return '<svg class="at-pg" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + (PICTO[id] || PICTO.other) + '</svg>';
  }
  /* street names of the district: the things work gets stuck on */
  var AVENUES = ['Handoff Avenue', 'Approval Avenue', 'Backlog Avenue', 'Intake Avenue', 'Escalation Avenue', 'Follow-up Avenue'];
  var STREETS = ['Ledger St', 'Queue St', 'Ticket St', 'Invoice St', 'Sign-off St', 'Inbox St', 'Memo St', 'Audit St', 'Stamp St', 'Form St', 'Copy St', 'Recheck St'];

  /* ---------- the industry map ---------- */
  var M = { open: false, start: false, sel: null, root: null, el: {}, size: '', ids: '', geo: null, prev: null, ro: null, w: 0, h: 0, hashUsed: false, queued: false };
  /* motion runs only once the player has touched the page, so a page that has just loaded (or a screenshot) is in its end state */
  var live = false;
  if (D && root.addEventListener) ['pointerdown', 'keydown', 'touchstart'].forEach(function (n) {
    root.addEventListener(n, function () { live = true; if (M.root) M.root.classList.add('at-live'); }, { capture: true, passive: true, once: true });
  });

  A.isMapOpen = function () { return M.open; };
  A.openMap = function (opts) {
    if (!D || !OS.ui) return;
    opts = opts || {};
    refresh();
    var wasOpen = M.open, wasStart = M.start;
    if (!M.open) {
      M.prev = D.activeElement;
      M.sel = null; M.size = ''; M.ids = ''; M.geo = null; M.w = M.h = 0;
      buildMap();
      M.open = true;
      D.body.classList.add('is-atlas');
    }
    if (opts.start === true) M.start = true;                /* the start screen stays the start screen until the player goes in */
    var want = opts.orgId != null ? opts.orgId : (!wasOpen && !M.hashUsed ? HASH.atlasorg : null);
    M.hashUsed = true;
    if (want != null) M.sel = data()[want] && orgIds().indexOf(want) >= 0 ? want : null;
    M.root.setAttribute('data-start', M.start ? '1' : '0');
    renderMap();
    if (M.sel) placeSheet(true);
    if (!wasOpen) {
      var first = (M.sel && M.root.querySelector('.at-plot[aria-pressed="true"]')) || M.root;   /* arrows then start at the first plot */
      try { first.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    if (M.start && !(wasOpen && wasStart)) emit('start:shown', {});
  };
  A.closeMap = function () {
    if (!M.open) return;
    var wasStart = M.start, prev = M.prev;
    M.open = false; M.start = false; M.sel = null; M.prev = null;
    root.removeEventListener('keydown', onMapKey, true);
    root.removeEventListener('resize', onMapResize);
    if (M.ro) { try { M.ro.disconnect(); } catch (e) { /* ignore */ } M.ro = null; }
    if (M.root && M.root.parentNode) M.root.parentNode.removeChild(M.root);
    M.root = null; M.el = {};
    D.body.classList.remove('is-atlas');
    if (prev && prev.focus && D.contains(prev)) try { prev.focus({ preventScroll: true }); } catch (e) { /* gone */ }
    if (wasStart) emit('start:hidden', {});
  };

  function buildMap() {
    var r = OS.ui.el('div', { class: 'at-map' + (live ? ' at-live at-in' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Industry map', tabindex: '-1', 'data-size': 'wide', 'data-sel': '0', 'data-start': '0' });
    r.innerHTML = '<header class="at-head" data-el="head"></header>'
      + '<div class="at-stage scroll" data-el="stage"><div class="at-stage__in" data-el="stageIn">'
      +   '<div class="at-district" data-el="district"></div><div class="at-notes" data-el="notes"></div><div class="at-under" data-el="under"></div>'
      + '</div></div>'
      + '<aside class="at-side" data-el="side" aria-label="Industry details">'
      +   '<div class="at-side__over scroll" data-el="overHost"></div><div class="at-detail" data-el="detail" hidden></div>'
      + '</aside>';
    D.body.appendChild(r);
    M.root = r; M.el = {};
    Array.prototype.forEach.call(r.querySelectorAll('[data-el]'), function (n) { M.el[n.getAttribute('data-el')] = n; });
    M.el.over = OS.ui.el('div', { class: 'at-over' });
    M.el.overHost.appendChild(M.el.over);
    r.addEventListener('click', onMapClick);
    r.addEventListener('focusin', function (e) {
      var p = e.target.closest ? e.target.closest('.at-plot') : null;
      if (p) Array.prototype.forEach.call(M.el.district.querySelectorAll('.at-plot'), function (b) { b.tabIndex = b === p ? 0 : -1; });
    });
    root.addEventListener('keydown', onMapKey, true);
    if (root.ResizeObserver) { M.ro = new root.ResizeObserver(onMapResize); M.ro.observe(r); }
    else root.addEventListener('resize', onMapResize);
    root.setTimeout(function () { if (M.root === r) r.classList.remove('at-in'); }, 1200);
    if (D.fonts && D.fonts.ready && D.fonts.ready.then) D.fonts.ready.then(function () { if (M.root === r) { M.w = 0; layoutMap(); } }, function () { /* keep the fallback fonts */ });
  }
  function onMapResize() {
    if (!M.open) return;
    if (M.root.clientWidth === M.w && M.root.clientHeight === M.h) return;
    M.root.classList.remove('at-in');
    layoutMap();
  }
  function renderMap() {
    if (!M.open) return;
    renderHead();
    renderOver();
    renderDetail();
    layoutMap();
  }

  function logo() {
    return '<h1 class="at-logo" aria-label="Cutaway"><span class="at-logo__top" aria-hidden="true">Cutaway</span><span class="at-logo__low" aria-hidden="true">Cutaway</span>'
      + '<i class="at-logo__cut" aria-hidden="true"></i><span class="at-logo__mark" aria-hidden="true">' + mark(22) + '</span></h1>';
  }
  function renderHead() {
    var n = orgIds().length;
    var h = '<div class="at-head__bar">'
      + '<span class="at-brand">' + mark(18) + '<b>Cutaway</b></span><span class="kicker at-head__kick">' + (M.start ? mark(14) : '') + '<span>' + (M.start ? 'Organization simulator' : 'Industry map') + '</span></span>'
      + '<span class="at-head__sp"></span>'
      + (OS.MapCo && OS.MapCo.entry ? OS.MapCo.entry('map') : '')
      + '<button type="button" class="btn at-head__rank" data-at="rank" title="Every position of every industry, ranked by AI potential">' + ico('rank') + '<span>Ranking</span></button>' + (OS.Ask && OS.Ask.button ? OS.Ask.button('btn at-head__rank ask-map') : '')
      + (M.start ? '' : '<button type="button" class="btn btn--ghost at-head__close" data-at="close" title="Back to the building (Esc)" aria-label="Close the map and go back to the building">' + ico('close', 18) + '</button>')
      + '</div>';
    if (M.start) {
      h += '<div class="at-intro">' + logo()
        + '<p class="at-intro__lead">Walk inside ' + (n === 10 ? 'ten' : n) + ' kinds of companies, shadow the people who work there and see how much of each job AI could take over.</p>'
        + '<p class="at-intro__how">Pick an industry on the map, then a company size, and you are inside. Tick each position once you understand it and the map fills.</p>' + (OS.Ask && OS.Ask.button ? OS.Ask.button('btn btn--primary ask-intro') : '') + '</div>';
    } else {
      h += '<p class="at-head__sub">The district outside the building. Pick an industry to go in, or open the ranking to find the biggest bottleneck.</p>';
    }
    M.el.head.innerHTML = h;
  }

  function topButton(kind, e) {
    if (!e) return '';
    return '<button type="button" class="at-top" data-at="role" data-org="' + esc(e.orgId) + '" data-role="' + esc(e.roleId) + '" title="Shadow this position">'
      + '<span class="kicker">' + (kind === 'rel' ? 'Highest relative potential' : 'Highest absolute potential') + '</span>'
      + '<span class="at-top__title"><i class="lvdot lv-' + esc(e.level) + '"></i><span>' + esc(e.title) + '</span></span>'
      + '<span class="at-top__where">' + esc(e.orgLabel) + ' · ' + esc(e.deptName) + '</span>'
      + '<span class="at-top__num num">' + (kind === 'rel' ? Math.round(e.pct * 100) + '%<small> of the week</small>' : esc(euro(e.value)) + '<small> a year</small>') + '</span>'
      + '<span class="at-top__go">Shadow it' + ico('arrowRight', 14) + '</span></button>';
  }
  function assumptions() {
    var p = P(), load = p.EMPLOYER_LOAD ? Math.round((p.EMPLOYER_LOAD - 1) * 10000) / 100 : 23.75, weeks = p.WEEKS || 46;
    return 'the hours a week AI could take over, times ' + weeks + ' working weeks, times the cost of an hour (salary midpoint plus ' + load + ' percent employer social security), times the people in the position at the large company';
  }
  function roughCount() { var n = 0; P().all().forEach(function (e) { if (e.estimated) n++; }); return n; }
  function renderOver() {
    var all = P().all(), est = roughCount();
    var h = '<section class="at-box"><div class="kicker">How the map fills</div><ul class="at-legend">'
      + '<li>' + ico('pie', 18) + '<span>Shadow a position, then tick it as understood. Its industry pie fills, and so does the pie of the whole district.</span></li>'
      + '<li>' + ico('coin', 18) + '<span>A position counts by its value, not by head count: the euros a year AI could take over in that job across the company.</span></li>'
      + '<li>' + ico('area', 18) + '<span data-el="scale">A bigger plot holds more potential.</span></li></ul></section>';
    if (all.length) {
      h += '<section class="at-box"><div class="kicker">Biggest bottlenecks</div><div class="at-tops">' + topButton('abs', P().rank('abs')[0]) + topButton('rel', P().rank('rel')[0]) + '</div>'
        + '<button type="button" class="btn at-over__rank" data-at="rank">' + ico('rank') + '<span>Open the full ranking</span>' + ico('arrowRight', 14) + '</button></section>';
    }
    h += '<p class="at-fine">All figures are estimates. The value of a position is ' + esc(assumptions()) + '.'
      + (est ? ' ' + est + ' of ' + all.length + ' positions have no pay data yet and use a typical range for their level.' : '') + '</p>';
    M.el.over.innerHTML = h;
  }

  function plazaHtml() {
    var sh = A.share(), c = A.count(), tot = P().total(), n = orgIds().length;
    return '<div class="at-plaza__pie">' + pieSvg(sh, { ticks: true, label: pctText(sh, 1) + ' of all potential understood' }) + '</div>'
      + '<div class="at-plaza__txt"><div class="kicker">All ' + (n === 10 ? 'ten' : n) + ' industries</div>'
      + '<div class="at-plaza__big num">' + pctHtml(sh, 1) + '</div>'
      + '<div class="at-plaza__lab">of all AI potential understood</div>'
      + '<div class="at-plaza__facts"><span><b class="num">' + c.done + '</b> of <b class="num">' + c.total + '</b> positions</span><span><b class="num">' + esc(euro(A.valueDone())) + '</b> of <b class="num">' + esc(euro(tot)) + '</b> a year</span></div>'
      + '<p class="at-plaza__how">Every position you tick fills this pie by its value: its euros a year as a share of the ' + esc(euro(tot)) + ' total. It is full only when every position in every industry is ticked.</p></div>';
  }
  function plotHtml(id, i) {
    var org = data()[id], sh = A.share(id), c = A.count(id), tot = P().total(id);
    var here = !M.start && OS.state && OS.state.orgId === id;
    var est = P().org(id).some(function (e) { return e.estimated; }), st = seat(id);
    var tags = (c.total && c.done === c.total ? '<span class="at-plot__tag at-plot__tag--full">Understood</span>' : here ? '<span class="at-plot__tag">You are here</span>' : '')
      + (st ? seatTag(st.note) : '');
    return '<span class="at-plot__head"><span class="at-plot__n num">' + two(i + 1) + '</span><span class="at-plot__name">' + esc(org.label) + '</span>'
      + '<span class="at-plot__co">' + esc(org.company) + '</span>'
      + (tags ? '<span class="at-plot__tags">' + tags + '</span>' : '') + '</span>'
      + '<span class="at-plot__art">' + picto(id) + '</span>'
      + '<span class="at-plot__foot"><span class="at-plot__pie">' + pieSvg(sh) + '</span><span class="at-plot__pct num">' + pctHtml(sh, 0) + '</span>'
      + '<span class="at-plot__facts"><span><b class="num">' + c.done + '</b><i class="at-plot__of"> of </i><b class="num">' + c.total + '</b><span class="at-plot__w"> positions</span></span><span><b class="num">' + esc(euro(tot)) + '</b><span class="at-plot__yr"> a year</span>' + (est ? '<i class="at-plot__est" title="Some positions here have no pay data yet">*</i>' : '') + '</span></span></span>';
  }
  function plotLabel(id, i, n) {
    var org = data()[id], c = A.count(id), st = seat(id);
    return org.label + ', ' + org.company + '. ' + pctText(A.share(id), 0) + ' understood, ' + c.done + ' of ' + c.total + ' positions, ' + euro(P().total(id)) + ' a year of potential.'
      + (st ? ' ' + st.note + (st.e ? ': ' + st.e.title : '') + '.' : '') + ' Plot ' + (i + 1) + ' of ' + n + '.';
  }

  /* rows of plots like city blocks. The width of a plot follows its potential inside the row and the height of
     a row follows the row's sum, so plot area is the industry's share of all potential (k square pixels a euro). */
  function seq(a, b) { var o = []; for (var i = a; i < b; i++) o.push(i); return o; }
  function splitRows(n, per) {
    var k = Math.max(1, Math.round(n / per)), base = Math.floor(n / k), extra = n - base * k, order = seq(0, k), size = [], rows = [], at = 0, i;
    order.sort(function (a, b) { return Math.abs(a - (k - 1) / 2) - Math.abs(b - (k - 1) / 2); });
    for (i = 0; i < k; i++) size.push(base);
    for (i = 0; i < extra; i++) size[order[i]]++;
    for (i = 0; i < k; i++) { rows.push(seq(at, at + size[i])); at += size[i]; }
    return rows;
  }
  /* every way to write n as k parts between lo and hi */
  function compositions(n, k, lo, hi) {
    var out = [];
    (function rec(left, parts) {
      if (parts.length === k) { if (left === 0) out.push(parts.slice()); return; }
      for (var p = lo; p <= hi && p <= left; p++) { parts.push(p); rec(left - p, parts); parts.pop(); }
    })(n, []);
    return out;
  }
  /* the shares of a row by value, with none below minShare: a plot has to stay wide enough to read */
  function rowShares(vs, minShare) {
    var n = vs.length, out = [], fixed = [], exact = true, again = true, i, free, fsum;
    minShare = Math.min(minShare, 1 / n);
    for (i = 0; i < n; i++) { out.push(1 / n); fixed.push(false); }
    while (again) {
      again = false; free = 1; fsum = 0;
      for (i = 0; i < n; i++) { if (fixed[i]) free -= minShare; else fsum += vs[i]; }
      for (i = 0; i < n; i++) if (!fixed[i]) out[i] = fsum > 0 ? free * vs[i] / fsum : free / n;
      for (i = 0; i < n; i++) if (!fixed[i] && out[i] < minShare - 1e-9) { fixed[i] = true; out[i] = minShare; again = true; exact = false; }
    }
    return { shares: out, exact: exact };
  }
  function plan(cls, W, Hfit, ids, plazaH) {
    var n = ids.length, g = cls === 'a' ? 20 : cls === 'b' ? 14 : 10, m = g, inW = W - 2 * m;
    var vals = ids.map(function (id) { return P().total(id); }), mean = 0, exact = true;
    vals.forEach(function (v) { mean += v / (n || 1); });
    vals = vals.map(function (v) { if (!(mean > 0)) return 1; if (v < mean * 0.4) { exact = false; return mean * 0.4; } return v; });
    var rows, mixed = cls === 'a' && n >= 6;
    if (mixed) { var top = Math.ceil((n - 2) / 2); rows = [seq(0, top), [top, 'P', top + 1], seq(top + 2, n)]; }
    else if (cls === 'c' || n < 5) rows = [['P']].concat(splitRows(n, 2));
    else {
      /* rows of three or four: take the split whose narrowest plot is widest */
      var k = Math.max(1, Math.round(n / 3.4)), best = null, bestW = -1;
      compositions(n, k, Math.floor(n / k), Math.ceil(n / k)).forEach(function (sizes) {
        var at = 0, narrow = Infinity, cand = [];
        sizes.forEach(function (sz) {
          var row = seq(at, at + sz), sum = 0; at += sz;
          row.forEach(function (i) { sum += vals[i]; });
          row.forEach(function (i) { narrow = Math.min(narrow, (inW - g * (sz - 1)) * vals[i] / sum); });
          cand.push(row);
        });
        if (narrow > bestW + 0.5) { bestW = narrow; best = cand; }
      });
      rows = [['P']].concat(best || splitRows(n, 3.4));
    }
    var minH = cls === 'b' ? 140 : 150, maxH = cls === 'a' ? 430 : cls === 'b' ? 330 : 240, minMixed = 206;
    var minW = cls === 'a' ? 150 : cls === 'b' ? 146 : 0;
    var plazaW = mixed ? clamp(Math.round(inW * 0.4), 340, 500) : inW;
    function solve() {
      var info = rows.map(function (row) {
        var plots = row.filter(function (c) { return c !== 'P'; }), hasP = plots.length !== row.length, s = 0;
        plots.forEach(function (i) { s += vals[i]; });
        return { row: row, plots: plots, hasP: hasP, sum: s, avail: inW - g * (row.length - 1) - (hasP && plots.length ? plazaW : 0) };
      });
      var fixed = 2 * m + g * (rows.length - 1), den = 0, kMin = 0, kMax = Infinity;
      info.forEach(function (r) {
        if (!r.plots.length) { fixed += plazaH; return; }
        var q = r.sum / r.avail, lo = r.hasP ? minMixed : minH;
        den += q; kMin = Math.max(kMin, lo / q); kMax = Math.min(kMax, maxH / q);
      });
      var k = den > 0 ? (Hfit - fixed) / den : 0;
      k = Math.max(kMin, Math.min(k, Math.max(kMax, kMin)));
      return { info: info, k: k, fit: den > 0 ? (Hfit - fixed) / den : 0, kMin: kMin };
    }
    var s = solve();
    if (mixed && s.fit < s.kMin) {
      /* a short window: widen the plaza until the middle row is tall enough for it, so the other rows can be lower */
      var mid = s.info[1], rest = 0;
      s.info.forEach(function (r) { if (r !== mid) rest += r.sum / r.avail; });
      var hRows = Hfit - 2 * m - g * (rows.length - 1), kk = rest > 0 ? (hRows - minMixed) / rest : 0;
      var avail2 = kk > 0 ? kk * mid.sum / minMixed : 0;
      var wide = inW - 2 * g - avail2, cap = inW - 2 * g - 2 * 190;
      if (avail2 > 0 && wide > plazaW) { plazaW = Math.round(Math.min(wide, cap)); s = solve(); }
    }
    var cells = [], rowsOut = [], y = m;
    s.info.forEach(function (r, ri) {
      var h = r.plots.length ? Math.round(s.k * r.sum / r.avail) : plazaH, x = m, list = [], pi = 0;
      var sh = r.plots.length ? rowShares(r.plots.map(function (i) { return vals[i]; }), (cls === 'c' ? 0.42 * r.avail : r.hasP ? 190 : minW) / r.avail) : null;
      if (sh && !sh.exact) exact = false;
      r.row.forEach(function (c, ci) {
        var w = c === 'P' ? (r.plots.length ? plazaW : inW) : r.avail * sh.shares[pi++];
        var x0 = Math.round(x), x1 = ci === r.row.length - 1 ? W - m : Math.round(x + w);
        var cell = { id: c === 'P' ? null : ids[c], index: c === 'P' ? -1 : c, plaza: c === 'P', x: x0, y: y, w: x1 - x0, h: h, row: ri };
        cells.push(cell); list.push(cell);
        x += w + g;
      });
      rowsOut.push({ y: y, h: h, cells: list });
      y += h + g;
    });
    return { cls: cls, W: W, H: y - g + m, g: g, m: m, k: s.k, exact: exact, cells: cells, rows: rowsOut };
  }
  function ground(geo) {
    var W = geo.W, H = geo.H, g = geo.g, hw = geo.m / 2, s = '', names = '', av = 0, st = 0, last = geo.rows.length - 1;
    function px(v) { return Math.round(v) + 0.5; }
    s += '<rect class="at-st" x="' + px(hw) + '" y="' + px(hw) + '" width="' + Math.round(W - geo.m) + '" height="' + Math.round(H - geo.m) + '" rx="' + Math.min(9, hw) + '"/>';
    geo.rows.forEach(function (r, ri) {
      if (ri < last) {
        var y = px(r.y + r.h + g / 2);
        s += '<path class="at-st" d="M' + px(hw) + ' ' + y + 'H' + px(W - hw) + '"/>';
        if (geo.cls !== 'c') names += '<text class="at-st__name" x="' + Math.round(geo.m + 14) + '" y="' + (y + 3) + '">' + esc(AVENUES[av++ % AVENUES.length]) + '</text>';
      }
      r.cells.forEach(function (c, ci) {
        if (ci === r.cells.length - 1) return;
        var x = px(c.x + c.w + g / 2), y0 = ri === 0 ? hw : r.y - g / 2, y1 = ri === last ? H - hw : r.y + r.h + g / 2;
        s += '<path class="at-st" d="M' + x + ' ' + px(y0) + 'V' + px(y1) + '"/>';
        if (g >= 14) {
          s += '<path class="at-st__walk" d="M' + (x - 6) + ' ' + px(r.y + 5) + 'v6M' + (x - 2) + ' ' + px(r.y + 5) + 'v6M' + (x + 2) + ' ' + px(r.y + 5) + 'v6M' + (x + 6) + ' ' + px(r.y + 5) + 'v6"/>';
          if (r.h >= 150 && !c.plaza && !r.cells[ci + 1].plaza) names += '<text class="at-st__name" text-anchor="middle" transform="translate(' + (x + 3) + ' ' + Math.round(r.y + r.h * 0.62) + ') rotate(-90)">' + esc(STREETS[st++ % STREETS.length]) + '</text>';
        }
      });
    });
    return '<svg class="at-ground__svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + s + names + '</svg>';
  }
  function notesHtml(geo) {
    var side = 0, label = '';
    if (geo && geo.exact && geo.k > 0) {
      [1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000].forEach(function (v) {
        var sd = Math.sqrt(v * geo.k);
        if (!side || Math.abs(sd - 17) < Math.abs(side - 17)) { side = sd; label = euro(v); }
      });
    }
    return '<span class="at-notes__item">' + (side ? '<i class="at-notes__sq" style="width:' + side.toFixed(1) + 'px;height:' + side.toFixed(1) + 'px"></i><span>= ' + esc(label) + ' a year. Plot area is drawn to scale</span>' : '<span>Plot area follows potential</span>') + '</span>'
      + '<span class="at-notes__item at-notes__item--mid">Estimates for ' + esc(largeWords()) + '</span>'
      + '<span class="at-notes__item at-notes__n"><svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><path class="at-notes__arrow" d="M7 1l5 15-5-3.500L2 16z"/></svg><span>N</span></span>';
  }
  var PAD = { wide: 20, mid: 10, narrow: 10 };
  function layoutMap() {
    if (!M.open) return;
    var r = M.root, rw = r.clientWidth, rh = r.clientHeight;
    if (!rw || !rh) return;
    M.w = rw; M.h = rh;
    var size = rw >= 1080 ? 'wide' : rw >= 600 ? 'mid' : 'narrow';
    if (size !== M.size) {
      M.size = size; r.setAttribute('data-size', size);
      (size === 'wide' ? M.el.overHost : M.el.under).appendChild(M.el.over);
    }
    drawDistrict();
    var sc = M.el.over.querySelector('[data-el="scale"]');
    if (sc) sc.textContent = 'A bigger plot holds more potential.' + (M.geo && M.geo.exact ? ' Plot area is drawn to scale.' : '');
    placeSheet(false);
  }
  function drawDistrict() {
    var el = M.el, dist = el.district, ids = orgIds(), pad = PAD[M.size] || 12;
    el.stageIn.style.padding = pad + 'px';
    if (!ids.length) { dist.innerHTML = '<p class="at-empty">No organization data was loaded.</p>'; dist.style.cssText = ''; el.notes.innerHTML = ''; M.geo = null; M.ids = ''; return; }
    var key = ids.join(',');
    if (M.ids !== key) {
      dist.innerHTML = '<div class="at-ground" aria-hidden="true"></div><div class="at-plaza"></div>'
        + ids.map(function (id, i) { return '<button type="button" class="at-plot" data-at="plot" data-org="' + esc(id) + '" tabindex="' + (i ? -1 : 0) + '"></button>'; }).join('');
      M.ids = key;
    }
    var groundEl = dist.querySelector('.at-ground'), plaza = dist.querySelector('.at-plaza');
    if (!el.notes.firstChild) el.notes.innerHTML = notesHtml(null);
    var W = Math.floor(el.stage.clientWidth - 2 * pad), Hfit = Math.floor(el.stage.clientHeight - 2 * pad - el.notes.offsetHeight - 8);
    if (W < 200) return;
    var cls = W >= 860 ? 'a' : W >= 620 ? 'b' : 'c', plazaH = 0, g0 = cls === 'a' ? 20 : cls === 'b' ? 14 : 10;
    dist.setAttribute('data-lay', cls);
    dist.style.width = W + 'px';
    plaza.innerHTML = plazaHtml();
    plaza.removeAttribute('data-tight');
    plaza.style.cssText = 'left:' + g0 + 'px;top:' + g0 + 'px;width:' + (W - 2 * g0) + 'px;height:auto';
    plaza.style.setProperty('--at-pie', (cls === 'b' ? 110 : 104) + 'px');
    if (cls !== 'a' || ids.length < 6) plazaH = plaza.offsetHeight;
    var geo = plan(cls, W, Hfit, ids, plazaH);
    M.geo = geo;
    dist.style.height = geo.H + 'px';
    groundEl.innerHTML = ground(geo);
    geo.cells.forEach(function (c) {
      if (c.plaza) {
        plaza.style.cssText = 'left:' + c.x + 'px;top:' + c.y + 'px;width:' + c.w + 'px;height:' + c.h + 'px';
        var d = cls === 'a' ? Math.round(Math.min(c.h - 10, c.w * 0.42, 220)) : cls === 'b' ? 110 : 104;
        plaza.style.setProperty('--at-pie', d + 'px');
        if (cls === 'a' && c.h < 236) plaza.setAttribute('data-tight', '1');
        return;
      }
      var b = dist.querySelector('.at-plot[data-org="' + c.id + '"]');
      if (!b) return;
      var small = c.w < 200 || c.h < 190, rowish = c.h < 176 && c.w >= 260;
      b.style.cssText = 'left:' + c.x + 'px;top:' + c.y + 'px;width:' + c.w + 'px;height:' + c.h + 'px';
      b.setAttribute('data-fit', small ? 's' : 'l');
      b.setAttribute('data-tiny', c.w < 176 ? '1' : '0');
      b.setAttribute('data-roomy', c.w >= 250 && !small ? '1' : '0');
      b.setAttribute('data-shape', rowish ? 'row' : 'col');
      b.setAttribute('data-art', !rowish && c.h < 136 ? '0' : '1');
      b.setAttribute('aria-pressed', M.sel === c.id ? 'true' : 'false');
      b.setAttribute('aria-label', plotLabel(c.id, c.index, ids.length));
      b.innerHTML = plotHtml(c.id, c.index);
    });
    el.notes.innerHTML = notesHtml(geo);
  }

  function chainHtml(org) {
    var list = org.valueChain || [];
    if (!list.length) return '';
    return '<div class="kicker at-detail__k">How the work flows, start to finish</div><ol class="at-chain">'
      + list.map(function (s, i) { return '<li><b class="num">' + (i + 1) + '</b><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>';
  }
  /* one position as a row that shadows it on a click. flag: the note of the marked seat, for the highlighted row */
  function posRow(e, i, flag) {
    var done = A.isDone(e.orgId, e.roleId), st = flag ? null : seatOf(e);
    return '<button type="button" class="at-pos' + (flag ? ' at-pos--seat' : '') + (done ? ' is-done' : '') + '" data-at="role" data-org="' + esc(e.orgId) + '" data-role="' + esc(e.roleId) + '" title="Shadow this position">'
      + '<span class="at-pos__rank num">' + (flag ? OS.ui.icon('flag', 15) : i + 1) + '</span>'
      + '<span class="at-pos__main">' + (flag ? '<span class="at-pos__note">' + esc(flag) + '</span>' : '')
      + '<span class="at-pos__title"><i class="lvdot lv-' + esc(e.level) + '"></i><span>' + esc(e.title) + '</span>' + (st ? seatTag(st.note) : '') + '</span>'
      + '<span class="at-pos__meta">' + esc(e.deptName) + ' · <span class="at-pos__nb"><span class="num">' + esc(pay(e.salary)) + '</span>' + (e.estimated ? ' ' + rough() : '') + '</span> · <span class="at-pos__nb"><span class="num">' + esc(num(e.hours)) + ' h</span> a week</span></span></span>'
      + '<span class="at-pos__val"><b class="num">' + esc(euro(e.value)) + '</b>' + (done ? '<span class="at-pos__done">' + checkMark(11) + 'Understood</span>' : '<span>a year</span>') + '</span>'
      + '</button>';
  }
  function posHtml(e, i) { return '<li>' + posRow(e, i, null) + '</li>'; }
  /* every position is valued at the headcount of the Large company, whatever size the player is in (js/core/extra.js) */
  function largeWords() { var s = (OS.SIZES || [])[2]; return 'the large company' + (s && s.people ? ', ' + s.people : ''); }
  function sizeButtons(id) {
    var cur = OS.state && typeof OS.state.sizeIdx === 'number' ? OS.state.sizeIdx : 1, here = !M.start && OS.state && OS.state.orgId === id;
    return (OS.SIZES || []).map(function (s, i) {
      var bars = '', k;
      for (k = 0; k < [1, 3, 5, 7][i]; k++) bars += '<i></i>';
      return '<button type="button" class="at-size' + (i === cur ? ' is-main' : '') + '" data-at="size" data-v="' + i + '" title="Enter ' + esc(data()[id].company) + ' as a ' + esc(s.name.toLowerCase()) + ' company">'
        + '<span class="at-size__bars" aria-hidden="true">' + bars + '</span><b>' + esc(s.name) + '</b><span>' + esc(s.people) + '</span>'
        + (here && i === cur ? '<em>You are here</em>' : '') + '</button>';
    }).join('');
  }
  function renderDetail() {
    var id = M.sel, box = M.el.detail, org = id ? data()[id] : null;
    M.root.setAttribute('data-sel', org ? '1' : '0');
    M.el.overHost.hidden = !!org;
    if (!org) { box.hidden = true; box.innerHTML = ''; return; }
    var i = orgIds().indexOf(id), sh = A.share(id), c = A.count(id), tot = P().total(id), top = P().rank('abs', id).slice(0, 5);
    var est = P().org(id).some(function (e) { return e.estimated; }), st = seat(id);
    var keep = box.querySelector('.at-detail__body'), scroll = keep && box.getAttribute('data-org') === id ? keep.scrollTop : 0;
    box.setAttribute('data-org', id);
    box.innerHTML = '<div class="at-detail__head"><span class="at-detail__n num">' + two(i + 1) + '</span>'
      + '<div class="at-detail__ttl"><h2 class="at-detail__name">' + esc(org.label) + '</h2><div class="at-detail__co">' + esc(org.company) + (org.sector ? ' · ' + esc(org.sector) : '') + '</div></div>'
      + '<button type="button" class="btn btn--ghost btn--icon at-detail__x" data-at="desel" title="Close the details (Esc)" aria-label="Close the details">' + ico('close', 18) + '</button></div>'
      + '<div class="at-detail__body scroll"><div class="at-detail__main">'
      +   '<div class="at-stats"><span class="at-stats__pie">' + pieSvg(sh) + '</span>'
      +     '<span class="at-stat"><b class="num">' + pctHtml(sh, 0) + '</b><span>understood</span></span>'
      +     '<span class="at-stat"><b class="num">' + c.done + '<small> of ' + c.total + '</small></b><span>positions</span></span>'
      +     '<span class="at-stat"><b class="num">' + esc(euro(tot)) + '</b><span>a year' + (est ? ' ' + rough('Some positions here have no pay data yet. A typical range for their level is used.') : '') + '</span></span></div>'
      +   (org.summary ? '<p class="at-detail__sum">' + esc(org.summary) + '</p>' : '')
      +   chainHtml(org)
      + '</div><div class="at-detail__top">'
      +   (st && st.e ? '<div class="at-detail__seat">' + posRow(st.e, 0, st.note) + '</div>' : '')
      +   '<div class="at-detail__kick"><span class="kicker">Top five positions by absolute potential</span><span class="at-detail__hint">Click to shadow</span></div>'
      +   (top.length ? '<ol class="at-five">' + top.map(posHtml).join('') + '</ol>' : '<p class="at-fine">No positions are loaded for this industry yet.</p>')
      + '</div></div>'
      + '<div class="at-detail__foot"><div class="at-detail__enter"><div class="kicker">Go inside. Choose a company size</div><div class="at-sizes" role="group" aria-label="Company size">' + sizeButtons(id) + '</div></div>'
      + (OS.Buddy && OS.Buddy.available && OS.Buddy.available() ? '<button type="button" class="btn at-detail__buddy" data-buddy="' + esc(id) + '" title="Go inside with Buddy the robot: it walks you through the company, floor by floor">' + OS.Buddy.icon(20) + '<span>Tutorial: Buddy shows you round</span></button>' : '')
      + '<button type="button" class="btn at-detail__rank" data-at="rank-org">' + ico('rank') + '<span>See this industry\'s ranking</span>' + ico('arrowRight', 14) + '</button></div>';
    box.hidden = false;
    if (scroll) box.querySelector('.at-detail__body').scrollTop = scroll;
  }
  /* on a phone or in a pane the details are a bottom sheet: make room under the map and keep the chosen plot in sight */
  function placeSheet(reveal) {
    if (!M.open) return;
    var el = M.el, pad = PAD[M.size] || 12, sheet = M.sel && M.size !== 'wide' ? el.side.offsetHeight : 0;
    el.stageIn.style.paddingBottom = (pad + sheet) + 'px';
    if (!reveal || !M.sel) return;
    var b = el.district.querySelector('.at-plot[aria-pressed="true"]');
    if (!b) return;
    var st = el.stage, sr = st.getBoundingClientRect(), br = b.getBoundingClientRect(), bottom = sr.bottom - sheet - 8, top = sr.top + 8;
    if (br.bottom > bottom) st.scrollTop += Math.min(br.bottom - bottom, br.top - top);
    else if (br.top < top) st.scrollTop -= top - br.top;
  }
  function select(id) {
    if (!M.open) return;
    M.sel = id && data()[id] ? id : null;
    Array.prototype.forEach.call(M.el.district.querySelectorAll('.at-plot'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-org') === M.sel ? 'true' : 'false'); });
    renderDetail();
    placeSheet(true);
  }
  function focusPlot(id) {
    var b = id ? M.el.district.querySelector('.at-plot[data-org="' + id + '"]') : null;
    if (b) try { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ }
  }

  /* going in: the engine builds the organization first, then the map closes (start:hidden when it was the start screen) */
  function goEnter(orgId, sizeIdx) {
    if (!orgId) return;
    try {
      if (fn('enterOrg')) OS.enterOrg(orgId, sizeIdx);
      else { if (fn('setOrg')) OS.setOrg(orgId); if (fn('setSize')) OS.setSize(sizeIdx); }
    } catch (e) { warn(e); }
    A.closeMap();
  }
  function goShadow(orgId, roleId) {
    if (!orgId || !roleId) return;
    try {
      if (fn('shadowRole')) OS.shadowRole(orgId, roleId);
      else if (fn('enterOrg')) OS.enterOrg(orgId);
    } catch (e) { warn(e); }
    A.closeRanking();
    A.closeMap();
  }

  function onMapClick(e) {
    var t = e.target.closest ? e.target.closest('[data-at]') : null;
    if (!t || !M.root.contains(t)) {
      if (M.sel && M.el.stage.contains(e.target)) select(null);     /* a click on the streets lets go of the plot */
      return;
    }
    var act = t.getAttribute('data-at'), org = t.getAttribute('data-org'), was = M.sel;
    if (act === 'plot') select(org);
    else if (act === 'close') { if (!M.start) A.closeMap(); }
    else if (act === 'desel') { select(null); focusPlot(was); }
    else if (act === 'rank') A.openRanking({ orgId: '' });
    else if (act === 'rank-org') A.openRanking({ orgId: M.sel || '' });
    else if (act === 'size') goEnter(M.sel, +t.getAttribute('data-v'));
    else if (act === 'role') goShadow(org, t.getAttribute('data-role'));
  }
  function movePlot(key, from) {
    var geo = M.geo; if (!geo) return;
    var plots = geo.cells.filter(function (c) { return !c.plaza; }), cur = null, i, next = null;
    for (i = 0; i < plots.length; i++) if (plots[i].id === from) cur = plots[i];
    if (!cur) { focusPlot((M.sel && data()[M.sel] ? M.sel : plots[0] && plots[0].id)); return; }
    if (key === 'Home') next = plots[0];
    else if (key === 'End') next = plots[plots.length - 1];
    else if (key === 'ArrowLeft' || key === 'ArrowRight') next = plots[plots.indexOf(cur) + (key === 'ArrowRight' ? 1 : -1)];
    else {
      var dir = key === 'ArrowDown' ? 1 : -1, row = cur.row + dir, cx = cur.x + cur.w / 2, best = Infinity;
      for (; row >= 0 && row < geo.rows.length && !next; row += dir) {
        plots.forEach(function (c) { if (c.row !== row) return; var d = Math.abs(c.x + c.w / 2 - cx); if (d < best) { best = d; next = c; } });
      }
    }
    if (next) focusPlot(next.id);
  }
  function focusables() {
    return Array.prototype.filter.call(M.root.querySelectorAll('button, select, input, a[href], [tabindex]'), function (n) { return !n.disabled && n.tabIndex >= 0 && n.offsetParent !== null; });
  }
  /* the map is a full-screen view: keys go to it and to nothing underneath */
  function onMapKey(e) {
    if (!M.open || e.defaultPrevented) return;
    if (OS.ui.overlayOpen && OS.ui.overlayOpen()) return;                 /* the ranking is on top and has the keys */
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key, t = e.target, inMap = !!(t && t.nodeType === 1 && M.root.contains(t));
    if (k === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      if (M.sel) { var was = M.sel; select(null); focusPlot(was); }
      else if (!M.start) A.closeMap();
      return;
    }
    if (k === 'Tab') {
      var f = focusables(), a = D.activeElement;
      if (f.length) {
        if (!M.root.contains(a)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
        else if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
      e.stopPropagation();
      return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown' || k === 'Home' || k === 'End') {
      var plot = inMap && t.closest ? t.closest('.at-plot') : null;
      if (plot || !inMap || !(M.el.side.contains(t) || M.el.head.contains(t))) {
        e.preventDefault();
        movePlot(k, plot ? plot.getAttribute('data-org') : null);
      }
    }
    e.stopPropagation();
  }

  /* ---------- the ranking ---------- */
  var R = { ov: null, el: {}, orgId: '', metric: 'abs', q: '', shown: PAGE, view: [], io: null, timer: 0, hashUsed: false };
  var prefs = { metric: 'abs' };

  A.closeRanking = function () { if (R.ov) R.ov.close(); };
  A.openRanking = function (opts) {
    if (!D || !OS.ui || !OS.ui.overlay) return null;
    opts = opts || {};
    refresh();
    var first = !R.hashUsed; R.hashUsed = true;
    var org = opts.orgId != null ? opts.orgId : first ? HASH.atlasorg : '';
    var metric = opts.metric || (first && HASH.atlasmetric) || prefs.metric;
    R.orgId = org && data()[org] && orgIds().indexOf(org) >= 0 ? org : '';
    R.metric = metric === 'rel' ? 'rel' : 'abs';
    R.q = String(opts.q != null ? opts.q : first && HASH.atlasq ? HASH.atlasq : '');
    R.shown = PAGE;
    var body = OS.ui.el('div', { class: 'at-rk', 'data-metric': R.metric });
    body.innerHTML = rankSkeleton();
    var api = OS.ui.overlay({ id: 'atlas-ranking', title: 'Bottleneck ranking', sub: '', body: body, wide: true, onClose: function () {
      if (R.ov !== api) return;
      R.ov = null; R.el = {};
      root.clearTimeout(R.timer);
      if (R.io) { try { R.io.disconnect(); } catch (e) { /* ignore */ } R.io = null; }
    } });
    R.ov = api; R.el = { root: body };
    if (!live) api.el.classList.add('at-still');
    Array.prototype.forEach.call(body.querySelectorAll('[data-el]'), function (n) { R.el[n.getAttribute('data-el')] = n; });
    R.el.q.value = R.q;
    body.addEventListener('click', onRankClick);
    body.addEventListener('keydown', onRankKey);
    R.el.scope.addEventListener('change', function () { R.orgId = R.el.scope.value; renderRanking(true); });
    R.el.q.addEventListener('input', function () { root.clearTimeout(R.timer); R.timer = root.setTimeout(applySearch, 90); });
    R.el.q.addEventListener('change', applySearch);
    if (root.IntersectionObserver) {
      R.io = new root.IntersectionObserver(function (list) { if (list.some(function (x) { return x.isIntersecting; })) showMore(); }, { root: api.body, rootMargin: '0px 0px 500px 0px' });
      R.io.observe(R.el.more);
    }
    renderRanking(true);
    return api;
  };
  function applySearch() {
    root.clearTimeout(R.timer);
    if (!R.ov || R.el.q.value === R.q) return;
    R.q = R.el.q.value; renderRanking(true);
  }
  function rankSkeleton() {
    var p = P(), load = p.EMPLOYER_LOAD ? Math.round((p.EMPLOYER_LOAD - 1) * 10000) / 100 : 23.75, weeks = p.WEEKS || 46, week = p.WEEK_HOURS || 40;
    return '<div class="at-rk__intro"><dl class="at-rk__defs">'
      + '<div><dt>Absolute</dt><dd>The euros a year a whole company could free up if AI took over those hours for everyone in the position.</dd></div>'
      + '<div><dt>Relative</dt><dd>The share of one person\'s ' + week + '-hour week that AI could take over.</dd></div>'
      + '<div><dt>What it rests on</dt><dd>Estimates: ' + weeks + ' working weeks a year, an hourly cost of the salary midpoint plus ' + load + ' percent employer social security, and the headcount of ' + esc(largeWords()) + '.<span data-el="est"></span></dd></div>'
      + '</dl></div>'
      + '<div class="at-rk__sum" data-el="sum"></div>'
      + '<div class="at-rk__bar"><div class="at-rk__ctl">'
      +   '<div class="seg at-rk__seg" role="group" aria-label="Rank by"><button type="button" data-at="metric" data-v="abs" title="Sort by euros a year across the company">Absolute</button><button type="button" data-at="metric" data-v="rel" title="Sort by share of the working week">Relative</button></div>'
      +   '<label class="at-rk__scope"><span class="sr-only">Industry</span><select class="field" data-el="scope"></select></label>'
      +   '<label class="at-rk__search"><span class="sr-only">Search positions</span>' + OS.ui.icon('search', 15) + '<input type="search" class="field" data-el="q" placeholder="Search a position, department or industry" autocomplete="off" spellcheck="false"' + (OS.isTouch && OS.isTouch() ? '' : ' autofocus') + '></label>'
      +   '<span class="at-rk__count num" data-el="count" aria-live="polite"></span>'
      + '</div><div class="at-rk__cols" aria-hidden="true">'
      +   '<span class="at-rk__c-rank">#</span><span>Position</span><span>Pay in Portugal</span>'
      +   '<span class="at-rk__c-ai">AI share of week<i>' + OS.ui.icon('arrowDown', 11) + '</i></span><span class="at-rk__c-val">Value a year<i>' + OS.ui.icon('arrowDown', 11) + '</i></span>'
      +   '<span>Automated first</span><span></span>'
      + '</div></div>'
      + '<ol class="at-rk__list" data-el="list"></ol>'
      + '<div class="at-rk__more" data-el="more"></div>';
  }
  function tile(kind, e, main) {
    if (!e) return '<div class="at-tile"></div>';
    return '<div class="at-tile at-tile--pos"><div class="kicker">' + (kind === 'rel' ? 'Highest relative' : 'Highest absolute') + '</div>'
      + '<div class="at-tile__pos"><span class="at-tile__title"><i class="lvdot lv-' + esc(e.level) + '"></i><span>' + esc(e.title) + '</span>' + (A.isDone(e.orgId, e.roleId) ? checkMark(11) : '') + '</span>'
      + '<span class="at-tile__where">' + esc(e.orgLabel) + ' · ' + esc(e.deptName) + '</span></div>'
      + '<div class="at-tile__row"><span class="at-tile__num num">' + (kind === 'rel' ? Math.round(e.pct * 100) + '%<small> of the week</small>' : esc(euro(e.value)) + '<small> a year</small>') + '</span>'
      + '<button type="button" class="btn btn--sm' + (main ? ' btn--primary' : '') + '" data-at="row" data-org="' + esc(e.orgId) + '" data-role="' + esc(e.roleId) + '">Shadow it' + ico('arrowRight', 13) + '</button></div></div>';
  }
  function sumHtml() {
    var scope = R.orgId || undefined, tot = P().total(scope), c = A.count(scope), sh = A.share(scope), n = scope ? 1 : orgIds().length;
    return '<div class="at-tile"><div class="kicker">Total potential</div><div class="at-tile__big num">' + esc(euro(tot)) + '<small> a year</small></div>'
      + '<div class="at-tile__note">' + c.total + ' positions, ' + (scope ? esc(data()[scope].company) : n + ' industries') + '</div></div>'
      + '<div class="at-tile at-tile--done"><div class="kicker">Understood so far</div><div class="at-tile__done"><span class="at-tile__pie">' + pieSvg(sh) + '</span>'
      + '<div><div class="at-tile__big num">' + pctHtml(sh, scope ? 0 : 1) + '</div><div class="at-tile__note"><span class="num">' + esc(euro(A.valueDone(scope))) + '</span> of <span class="num">' + esc(euro(tot)) + '</span>, ' + c.done + ' of ' + c.total + ' positions</div></div></div></div>'
      + tile('abs', P().rank('abs', scope)[0], R.metric === 'abs') + tile('rel', P().rank('rel', scope)[0], R.metric === 'rel');
  }
  function rowHtml(it) {
    var e = it.e, done = A.isDone(e.orgId, e.roleId), pct = Math.round(e.pct * 100);
    var where = (R.orgId ? '' : esc(e.orgLabel) + ' · ') + esc(e.deptName), st = seatOf(e);
    var label = 'Rank ' + it.rank + '. ' + e.title + ', ' + e.orgLabel + ', ' + e.deptName + '. ' + euro(e.value) + ' a year, ' + num(e.hours) + ' hours a week, ' + pct + ' percent of the week.' + (st ? ' ' + st.note + '.' : '') + (done ? ' Understood.' : '') + ' Shadow this position.';
    return '<li class="at-rk__item"><button type="button" class="at-row' + (it.rank <= 3 ? ' is-top' : '') + (done ? ' is-done' : '') + '" data-at="row" data-org="' + esc(e.orgId) + '" data-role="' + esc(e.roleId) + '" title="Shadow this position" aria-label="' + esc(label) + '">'
      + '<span class="at-row__rank num">' + it.rank + '</span>'
      + '<span class="at-row__pos"><span class="at-row__title"><i class="lvdot lv-' + esc(e.level) + '"></i><b>' + esc(e.title) + '</b></span><span class="at-row__where">' + where + '</span>' + (st ? '<span class="at-row__seat">' + seatTag(st.note) + '</span>' : '') + '</span>'
      + '<span class="at-row__pay"><span class="at-row__lab">Pay in Portugal</span><span class="num">' + esc(pay(e.salary)) + '</span>' + (e.estimated ? rough() : '') + '</span>'
      + '<span class="at-row__ai"><span class="at-row__lab">Share of week</span><span class="at-row__aitop"><b class="at-row__pct num">' + pct + '%</b><span class="at-meter"><i style="width:' + clamp(e.pct * 100, 0, 100).toFixed(1) + '%"></i></span></span>'
      +   '<span class="at-row__sub"><span class="num">' + esc(num(e.hours)) + ' h</span> a week</span></span>'
      + '<span class="at-row__val"><span class="at-row__lab">Value a year</span><b class="at-row__eur num">' + esc(euro(e.value)) + '</b>'
      +   '<span class="at-row__sub"><span class="num">' + e.headcount + '</span> ' + people(e.headcount) + (e.headcount > 1 ? ' × <span class="num">' + esc(euro(e.valuePerPerson)) + '</span>' : '') + '</span></span>'
      + '<span class="at-row__first"><span class="at-row__lab">Automated first</span>' + (e.first ? '<span>' + esc(e.first) + '</span>' : '<span class="at-row__none">Not assessed yet</span>') + '</span>'
      + '<span class="at-row__check">' + (done ? checkMark(13) : '') + '</span>'
      + '</button></li>';
  }
  function renderRanking(resetList) {
    if (!R.ov) return;
    var el = R.el, scope = R.orgId || undefined, list = P().rank(R.metric, scope), ids = orgIds();
    var words = R.q.toLowerCase().split(/\s+/).filter(Boolean), view = [], i, e, hay;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (words.length) {
        hay = (e.title + ' ' + e.deptName + ' ' + e.orgLabel + ' ' + e.company + ' ' + (e.first || '') + ' ' + (OS.level ? OS.level(e.level).name : '') + (seatOf(e) ? ' ' + seatOf(e).note : '')).toLowerCase();
        if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) continue;
      }
      view.push({ e: e, rank: i + 1 });
    }
    R.view = view;
    if (resetList) R.shown = PAGE;
    R.shown = Math.max(PAGE, Math.min(R.shown, Math.ceil(view.length / PAGE) * PAGE || PAGE));
    var act = D.activeElement, key = act && el.list.contains(act) ? [act.getAttribute('data-org'), act.getAttribute('data-role')] : null;
    el.root.setAttribute('data-metric', R.metric);
    el.root.setAttribute('data-scope', scope ? 'one' : 'all');
    Array.prototype.forEach.call(el.root.querySelectorAll('[data-at="metric"]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === R.metric ? 'true' : 'false'); });
    el.scope.innerHTML = '<option value="">All industries</option>' + ids.map(function (id) { return '<option value="' + esc(id) + '"' + (id === R.orgId ? ' selected' : '') + '>' + esc(data()[id].label) + '</option>'; }).join('');
    el.sum.innerHTML = sumHtml();
    var est = 0; list.forEach(function (x) { if (x.estimated) est++; });
    el.est.textContent = est ? ' ' + est + ' of ' + list.length + ' positions here have no pay data yet and use a typical range for their level: they are marked rough.' : '';
    el.list.innerHTML = view.length ? view.slice(0, R.shown).map(rowHtml).join('')
      : '<li class="at-rk__none"><p>No position matches "' + esc(R.q) + '".</p><button type="button" class="btn" data-at="clear">Clear the search</button></li>';
    el.count.textContent = words.length ? view.length + ' of ' + list.length + ' positions' : list.length + ' positions';
    R.ov.setSub((scope ? data()[scope].label + ', ' + data()[scope].company : 'Every position of ' + ids.length + ' industries by AI potential') + '. Click one to shadow it.');
    renderMore();
    if (resetList) {
      var sc = R.ov.body, bar = el.root.querySelector('.at-rk__bar'), topOfList = bar ? bar.offsetTop : 0;
      if (sc.scrollTop > topOfList) sc.scrollTop = topOfList;
    }
    if (key) { var again = el.list.querySelector('.at-row[data-org="' + key[0] + '"][data-role="' + key[1] + '"]'); if (again) try { again.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
  }
  function renderMore() {
    var left = R.view.length - Math.min(R.shown, R.view.length), n = Math.min(PAGE, left);
    R.el.more.innerHTML = left > 0 ? '<button type="button" class="btn" data-at="more">Show ' + n + ' more</button><span class="at-rk__left num">' + Math.min(R.shown, R.view.length) + ' of ' + R.view.length + ' shown</span>' : '';
    R.el.more.hidden = left <= 0;
  }
  function showMore() {
    if (!R.ov || R.shown >= R.view.length) return;
    var from = R.shown;
    R.shown = Math.min(R.view.length, R.shown + PAGE);
    R.el.list.insertAdjacentHTML('beforeend', R.view.slice(from, R.shown).map(rowHtml).join(''));
    renderMore();
  }
  function onRankClick(e) {
    var t = e.target.closest ? e.target.closest('[data-at]') : null;
    if (!t) return;
    var act = t.getAttribute('data-at');
    if (act === 'metric') {
      R.metric = t.getAttribute('data-v') === 'rel' ? 'rel' : 'abs';
      prefs.metric = R.metric; try { OS.store.set(UI_KEY, prefs); } catch (err) { /* optional */ }
      renderRanking(true);
    }
    else if (act === 'more') { var n = R.shown; showMore(); var next = R.el.list.children[n]; if (next && next.firstChild) try { next.firstChild.focus({ preventScroll: true }); } catch (err2) { /* ignore */ } }
    else if (act === 'clear') { R.q = ''; R.el.q.value = ''; renderRanking(true); try { R.el.q.focus(); } catch (err3) { /* ignore */ } }
    else if (act === 'row') goShadow(t.getAttribute('data-org'), t.getAttribute('data-role'));
  }
  function onRankKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var t = e.target, rows = R.el.list.querySelectorAll('.at-row'), i;
    if (t === R.el.q) { if (e.key === 'ArrowDown' && rows[0]) { e.preventDefault(); rows[0].focus(); } return; }
    if (!t.classList || !t.classList.contains('at-row')) return;
    i = Array.prototype.indexOf.call(rows, t) + (e.key === 'ArrowDown' ? 1 : -1);
    e.preventDefault();
    if (i < 0) R.el.q.focus();
    else if (rows[i]) rows[i].focus();
    else if (R.shown < R.view.length) { showMore(); rows = R.el.list.querySelectorAll('.at-row'); if (rows[i]) rows[i].focus(); }
  }

  /* ---------- the top-bar control ---------- */
  var mounts = [];
  function paintMount(m) {
    var sh = A.share(), c = A.count(), txt = pctText(sh, 1), btn = m.el.querySelector('.at-bar__map');
    setPie(m.el.querySelector('.at-pie'), sh, txt + ' of all potential understood');
    m.el.querySelector('.at-bar__pct').textContent = txt;
    btn.title = 'Industry map: ' + txt + ' of all AI potential understood, ' + c.done + ' of ' + c.total + ' positions';
    btn.setAttribute('aria-label', 'Open the industry map. ' + txt + ' of all AI potential understood, ' + c.done + ' of ' + c.total + ' positions');
    if (m.last != null && sh > m.last) { m.el.classList.remove('is-bump'); void m.el.offsetWidth; m.el.classList.add('is-bump'); }
    m.last = sh;
  }
  A.mount = function (container) {
    if (!D || !container || !OS.ui) return null;
    var el = OS.ui.el('span', { class: 'at-bar' });
    el.innerHTML = '<button type="button" class="btn btn--ghost at-bar__btn at-bar__map" data-at="map"><span class="at-bar__pie">' + pieSvg(0) + '</span><span class="at-bar__pct num"></span></button>'
      + '<button type="button" class="btn btn--ghost at-bar__btn at-bar__rank" data-at="rank" title="Bottleneck ranking: every position by AI potential">' + ico('rank') + '<span class="at-bar__label">Ranking</span></button>';
    el.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-at]') : null;
      if (!t) return;
      if (t.getAttribute('data-at') === 'map') A.openMap({}); else A.openRanking({});
    });
    container.appendChild(el);
    var m = { el: el, last: null };
    mounts.push(m);
    paintMount(m);
    return { el: el, update: function () { paintMount(m); }, destroy: function () { var i = mounts.indexOf(m); if (i >= 0) mounts.splice(i, 1); if (el.parentNode) el.parentNode.removeChild(el); } };
  };

  /* ---------- wiring ---------- */
  function repaint() {
    M.queued = false;
    mounts.forEach(function (m) { try { paintMount(m); } catch (e) { warn(e); } });
    if (M.open) { try { M.root.classList.remove('at-in'); renderMap(); } catch (e) { warn(e); } }
    if (R.ov) { try { renderRanking(false); } catch (e) { warn(e); } }
  }
  /* several events in one turn (a new world, then the map closing) repaint once, after the turn */
  function repaintSoon() {
    if (!D || M.queued) return;
    M.queued = true;
    if (root.Promise) root.Promise.resolve().then(repaint); else root.setTimeout(repaint, 0);
  }
  load();
  if (HASH.atlasdone != null) { try { state = fromSpec(HASH.atlasdone); volatile = true; } catch (e) { warn(e); } }
  try { var saved = OS.store.get(UI_KEY, null); if (isObj(saved) && saved.metric === 'rel') prefs.metric = 'rel'; } catch (e) { /* optional */ }
  if (OS.bus) {
    OS.bus.on('shadow:understood', function (p) { if (p) A.setDone(p.orgId, p.roleId, !!p.value); });
    OS.bus.on('atlas:changed', repaintSoon);
    OS.bus.on('world:built', function () { refresh(); repaintSoon(); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
