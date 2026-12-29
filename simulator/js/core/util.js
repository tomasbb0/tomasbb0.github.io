/* Cutaway: shared constants, helpers and the event bus. Loaded first. Works in a browser and in node. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  /* Hierarchy levels, top first. The same six colors are used on clothes, the legend,
     the org chart and the player's rank. css/base.css mirrors them as --lv-<id>. */
  OS.LEVELS = [
    { id: 'exec', name: 'C-suite', color: '#6E56CF' },
    { id: 'director', name: 'Director', color: '#E2622B' },
    { id: 'manager', name: 'Manager', color: '#EDA20C' },
    { id: 'senior', name: 'Senior', color: '#0E9E77' },
    { id: 'staff', name: 'Staff', color: '#4FA8E0' },
    { id: 'intern', name: 'Intern', color: '#A3AEB9' }
  ];
  /* People who are not employees (customers, drivers, patients, suppliers) wear this. */
  OS.OUTSIDE = { id: 'outside', name: 'Outside party', color: '#F6F1E7' };
  OS.levelIndex = function (id) { for (var i = 0; i < OS.LEVELS.length; i++) if (OS.LEVELS[i].id === id) return i; return id === 'outside' ? 6 : -1; };
  OS.level = function (id) { return id === 'outside' ? OS.OUTSIDE : OS.LEVELS[OS.levelIndex(id)] || OS.LEVELS[4]; };

  /* Four company sizes. `n` is the exact number of employees (outside parties and visitors come on top);
     OS.headcount in js/core/expand.js turns the three numbers of a dataset into exactly that many people per role. */
  OS.SIZES = [
    { id: 'startup', name: 'Startup', people: '16 people', n: 16 },
    { id: 'mid', name: 'Mid-size', people: '64 people', n: 64 },
    { id: 'large', name: 'Large', people: '256 people', n: 256 },
    { id: 'corp', name: 'Corporation', people: '1,024 people', n: 1024 }
  ];
  OS.ORG_ORDER = ['insurance', 'bank', 'hospital', 'software', 'lawfirm', 'consulting', 'manufacturer', 'retailer', 'logistics', 'carrental'];
  OS.SH_KINDS = { customer: 'Customer', supplier: 'Supplier', partner: 'Partner', authority: 'Authority', payer: 'Payer' };

  /* ---------- math ---------- */
  OS.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  OS.lerp = function (a, b, t) { return a + (b - a) * t; };
  OS.smooth = function (t) { t = OS.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  OS.easeOut = function (t) { t = OS.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  OS.easeInOut = function (t) { t = OS.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  /* frame-rate independent approach: OS.damp(current, target, lambda, dt) */
  OS.damp = function (a, b, lambda, dt) { return OS.lerp(a, b, 1 - Math.exp(-lambda * dt)); };
  OS.angleDelta = function (a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  OS.dampAngle = function (a, b, lambda, dt) { return a + OS.angleDelta(a, b) * (1 - Math.exp(-lambda * dt)); };

  /* The voice a person speaks with, 'f' or 'm', from the first name: used for the pitch of mumbling and the spoken voice. */
  var VOICE_F = ' Ana Carla Elena Grace Inês Kira Marta Olivia Rita Sofia Uma Wendy Yara Zoe Beatriz Daniela Fatima Hannah Julia Laura Nadia Paula Sara Ursula Ximena Amara Camila Esther Gloria Isabel Katya Maya Oksana Priya Selma Valentina Aisha Clara Eva Helena Joana Lena Nina Petra Simone Vera Zara Bianca Dalia Freya Ingrid Quinn ';
  OS.voiceOf = function (first) { return VOICE_F.indexOf(' ' + String(first || '').trim() + ' ') >= 0 ? 'f' : 'm'; };

  /* ---------- seeded random ---------- */
  OS.hash = function (str) { var h = 2166136261 >>> 0; str = String(str); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  OS.rng = function (seed) {
    var a = (typeof seed === 'string' ? OS.hash(seed) : seed >>> 0) || 1;
    function r() { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    r.range = function (lo, hi) { return lo + r() * (hi - lo); };
    r.int = function (lo, hi) { return Math.floor(lo + r() * (hi - lo + 1)); };
    r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
    r.chance = function (p) { return r() < p; };
    r.shuffle = function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; };
    return r;
  };

  /* ---------- event bus ---------- */
  var handlers = {};
  OS.bus = {
    on: function (evt, fn) { (handlers[evt] = handlers[evt] || []).push(fn); return function () { OS.bus.off(evt, fn); }; },
    off: function (evt, fn) { var l = handlers[evt]; if (!l) return; var i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); },
    emit: function (evt, payload) {
      var l = (handlers[evt] || []).slice();
      for (var i = 0; i < l.length; i++) { try { l[i](payload); } catch (e) { if (root.console) console.error('[bus ' + evt + ']', e); } }
    }
  };

  /* ---------- storage: one viewer's browser, may be missing ---------- */
  var mem = {};
  OS.store = {
    get: function (key, fallback) {
      try { var v = root.localStorage.getItem('cutaway:' + key); if (v != null) return JSON.parse(v); } catch (e) { /* fall through */ }
      return key in mem ? mem[key] : fallback;
    },
    set: function (key, val) {
      mem[key] = val;
      try { root.localStorage.setItem('cutaway:' + key, JSON.stringify(val)); return true; } catch (e) { return false; }
    }
  };

  /* ---------- text ---------- */
  OS.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  OS.fmtNum = function (v) { return (Math.round(v * 10) / 10).toLocaleString('en-US'); };
  /* {value: 25, unit: 'min'} -> "25 min"; {value: 3.5, unit: 'h'} -> "3.5 h"; days -> "2 days" */
  OS.fmtTime = function (t) { if (!t) return ''; var u = t.unit === 'days' ? (t.value === 1 ? ' day' : ' days') : ' ' + t.unit; return OS.fmtNum(t.value) + u; };
  OS.plural = function (n, one, many) { return (typeof n === 'number' && n >= 1000 ? n.toLocaleString('en-US') : n) + ' ' + (n === 1 ? one : many || one + 's'); };
  OS.initials = function (name) { var p = String(name).split(/\s+/); return ((p[0] || '')[0] || '') + ((p[p.length - 1] || '')[0] || ''); };

  OS.reducedMotion = function () { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  OS.isTouch = function () { try { return root.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
  OS.theme = function () {
    try {
      var t = root.document.documentElement.getAttribute('data-theme');
      if (t === 'dark' || t === 'light') return t;
      return root.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
