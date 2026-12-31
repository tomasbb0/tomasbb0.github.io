/* Cutaway: gliding. Whatever opens, folds up or changes its height does it the same way: the height runs from what it is
   now to what it will be, in about a fifth of a second, as the quest box does it (renderTracker in js/ui/game.js). What
   closes is played first and hidden afterwards. A click in the middle turns it round from the height it has at that
   moment. With "reduce motion" switched on, and on a page nobody has touched yet, nothing glides: the end is there at once.

   OS.Glide.open(el, o)        shows el (takes its hidden attribute away) and unrolls it
   OS.Glide.shut(el, o)        rolls it up, then sets hidden
   OS.Glide.change(el, fn, o)  fn changes what is inside; the height glides from the old one to the new one
   OS.Glide.show(el, on, o)    the three above for a piece that is wanted or not: opens, shuts, or changes what is inside
   OS.Glide.leave(el, o)       a lifeless copy rolls up in the place of el; el itself is hidden and free at once
   OS.Glide.move(el, fn, o)    fn puts el somewhere else; it slides there from where it was
   OS.Glide.now(fn)            whatever fn opens, shuts or changes is there at once (another window size, for example)
   OS.Glide.state(el)          'open', 'shut', 'change', or '' while nothing moves
     o.fill   puts the contents in and places the piece: called when it is shown at its full height, before anything moves
     o.done   called at the end (not when it was turned round before)
     o.wide   true: the width glides instead of the height; 'both': the width and the height
     o.fade   true: only the opacity
     o.undo   change: fn is only tried out, undo takes it back at once and fn comes at the end: what goes stays in sight, cut off, on the way
     o.ghost  change: what was inside fades away as a copy that keeps its place on the screen, while the frame closes over it
     o.also   more styles that glide along, such as ['left', 'bottom']
     o.fixed  leave: the copy keeps its place on the screen whatever happens to the things around it
     o.ms     how long: 200 for opening and changing, 170 for shutting
   Styles: .is-gliding and .is-still in css/base.css. */
(function () {
  'use strict';
  var OS = (window.OS = window.OS || {}), Glide = (OS.Glide = {}), doc = document;
  var OPEN = 200, SHUT = 170, EASE = 'cubic-bezier(0.3, 0.6, 0.3, 1)';
  var UP = ['height', 'paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'];
  var ACROSS = ['width', 'paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'];
  var touched = false, quick = false;

  function touch() { touched = true; EVS.forEach(function (n) { window.removeEventListener(n, touch, true); }); }
  var EVS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  EVS.forEach(function (n) { window.addEventListener(n, touch, { capture: true, passive: true }); });

  function still(el) { return !touched || quick || !el.animate || doc.hidden || !!(OS.reducedMotion && OS.reducedMotion()); }
  function shown(el) { return !el.hidden && el.getClientRects().length > 0; }
  function sides(o) { return o.fade ? [] : o.wide === 'both' ? UP.concat(ACROSS) : o.wide ? ACROSS : UP; }
  /* what is laid out inside, looking through wrappers without a box of their own */
  function kids(el) { return Array.prototype.reduce.call(el.children, function (a, n) { return a.concat(getComputedStyle(n).display === 'contents' ? kids(n) : [n]); }, []); }

  /* what the piece looks like right now, in the middle of a glide too */
  function look(el, o) {
    var c = getComputedStyle(el), s = { opacity: c.opacity, marginTop: c.marginTop, marginBottom: c.marginBottom };
    sides(o).concat(o.also || []).forEach(function (p) { s[p] = c[p]; });
    return s;
  }
  /* rolled up: nothing left of it, and the gap to its neighbours in a column is closed as well, so that they do not jump at the end */
  function rolled(el, full, o) {
    var s = { opacity: '0', marginTop: full.marginTop, marginBottom: full.marginBottom }, p = el.parentElement, c = p && getComputedStyle(p), g, k, i, past = false, before = false, after = false;
    sides(o).forEach(function (n) { s[n] = '0px'; });
    (o.also || []).forEach(function (n) { s[n] = full[n]; });
    g = c && c.display === 'flex' && c.flexDirection === 'column' && o.wide !== true && !o.fade ? parseFloat(c.rowGap) || 0 : 0;
    if (g) {
      for (k = p.children, i = 0; i < k.length; i++) {
        if (k[i] === el) past = true;
        else if (shown(k[i]) && getComputedStyle(k[i]).position !== 'absolute') { if (past) after = true; else before = true; }
      }
      if (after) s.marginBottom = parseFloat(full.marginBottom || 0) - g + 'px';
      else if (before) s.marginTop = parseFloat(full.marginTop || 0) - g + 'px';
    }
    return s;
  }
  /* full height, as it will stand: with the transitions of its parts switched off for the measurement */
  function full(el, o) {
    var s; el.classList.add('is-still'); s = look(el, o); el.classList.remove('is-still');
    return s;
  }

  function release(el, st) {
    clearTimeout(st.timer); st.anim.onfinish = null; el._glide = null; el.classList.remove('is-gliding'); if (st.ghost) st.ghost.remove();
    st.kept.forEach(function (k) { k[0].style[k[1]] = k[2]; });
  }
  /* stop where it is: the look of this moment, and the piece back at its full height */
  function stop(el, o) {
    var st = el._glide, now = look(el, o);
    if (st) { release(el, st); st.anim.cancel(); }
    return now;
  }
  function play(el, from, to, kind, o) {
    var ms = o.ms || (kind === 'shut' ? SHUT : OPEN), st = { kind: kind, done: o.done, kept: [], left: 60 };
    function keep(n, prop, value) { st.kept.push([n, prop, n.style[prop]]); n.style[prop] = value; }
    // a list that needs no scroll bar at its full height shows none on the way, and what is inside keeps the width it ends with
    var c = getComputedStyle(el), row = c.display.indexOf('flex') >= 0 && c.flexDirection.indexOf('row') === 0;
    if (c.position === 'static' && !o.fade) { keep(el, 'position', 'relative'); keep(el, 'inset', 'auto'); }      // otherwise what is placed freely inside (texts for a screen reader) is not cut off with it, and keeps the list around it long until the end
    if (!o.fade) Array.prototype.forEach.call(el.querySelectorAll('.scroll'), function (l) { if (l.scrollHeight <= l.clientHeight + 1) keep(l, 'overflow', 'hidden'); });
    if (o.wide) kids(el).map(function (n) { return [n, n.getBoundingClientRect().width, getComputedStyle(n).position]; }).forEach(function (n) {
      if (n[1] && n[2] !== 'absolute') { if (row) keep(n[0], 'flex', '0 0 ' + n[1] + 'px'); else keep(n[0], 'width', n[1] + 'px'); }
    });
    if (!o.fade) from.minHeight = to.minHeight = '0px'; if (o.wide) { from.minWidth = to.minWidth = '0px'; from.maxWidth = to.maxWidth = 'none'; }
    el._glide = st; el.classList.add('is-gliding');
    st.anim = el.animate([from, to], { duration: ms, easing: EASE, fill: 'both' });
    function end() {
      if (el._glide !== st) return;                                    // turned round in the meantime
      release(el, st);
      if (kind === 'shut') { el.hidden = true; el.removeAttribute('inert'); }
      st.anim.cancel();
      // something around it moved on the way (a neighbour that made room), so it is not what was measured: the rest glides too
      if (kind !== 'shut' && !o.last && !o.undo && shown(el) && !near(to, look(el, o), o)) {
        var is = full(el, o); if (!near(to, is, o)) { play(el, to, is, kind, { wide: o.wide, also: o.also, ms: o.ms, done: st.done, last: true }); return; }
      }
      if (st.done) st.done();
    }
    st.anim.onfinish = end;
    (function watch() {                                                // in case the browser never says so (a page in the background)
      st.timer = setTimeout(function () { if (el._glide !== st) return; if (st.anim.playState === 'running' && !doc.hidden && el.isConnected && st.left-- > 0) watch(); else end(); }, ms + 90);
    })();
  }
  function same(a, b, o) { return sides(o).concat(o.also || [], ['opacity']).every(function (p) { return Math.abs(parseFloat(a[p]) - parseFloat(b[p])) < 0.5; }); }

  function near(a, b, o) { return sides(o).concat(o.also || []).every(function (p) { return Math.abs(parseFloat(a[p]) - parseFloat(b[p])) < 3; }); }

  /* a copy to look at only: no ids, no focus, scrolled as the piece itself is */
  function lifeless(el) {
    var copy = el.cloneNode(true), a = el.querySelectorAll('.scroll, input');
    copy.removeAttribute('id'); Array.prototype.forEach.call(copy.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    copy.setAttribute('inert', ''); copy.setAttribute('aria-hidden', 'true'); copy.classList.remove('is-gliding'); copy.classList.remove('is-still');
    copy.scrolled = function () { var b = copy.querySelectorAll('.scroll, input'); Array.prototype.forEach.call(a, function (n, i) { if (b[i]) { b[i].scrollTop = n.scrollTop; if (n.value != null) b[i].value = n.value; } }); };
    return copy;
  }
  /* the copy lies on top, tied to the edge that stays where it is. a, b: the piece before and after */
  function haunt(el, copy, a, b) {
    var st = el._glide, s = copy.style; if (!st) return;
    s.width = a.width + 'px'; s.height = a.height + 'px'; s.left = s.right = s.top = s.bottom = 'auto';
    s[Math.abs(a.left - b.left) <= Math.abs(a.right - b.right) ? 'left' : 'right'] = '0'; s[Math.abs(a.top - b.top) <= Math.abs(a.bottom - b.bottom) ? 'top' : 'bottom'] = '0';
    copy.classList.add('is-ghost'); el.appendChild(copy); copy.scrolled(); st.ghost = copy;
    copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 0.8 * OPEN, easing: 'ease-out', fill: 'forwards' });
  }

  Glide.now = function (fn) { var was = quick; quick = true; try { fn(); } finally { quick = was; } };
  Glide.state = function (el) { return el && el._glide ? el._glide.kind : ''; };
  Glide.open = function (el, o) {
    o = o || {}; if (!el) return;
    if (!el.hidden && Glide.state(el) !== 'shut') { if (o.fill) Glide.change(el, o.fill, o); return; }
    var was = el.hidden ? null : stop(el, o);                          // on its way out: it turns round here
    el.hidden = false; el.removeAttribute('inert');
    if (o.fill) o.fill();
    if (still(el) || !shown(el)) { if (o.done) o.done(); return; }
    var to = full(el, o);
    play(el, was || rolled(el, to, o), to, 'open', o);
  };
  Glide.shut = function (el, o) {
    o = o || {}; if (!el) return;
    var st = el._glide;
    if (st && st.kind === 'shut') { if (o.done) st.done = o.done; return; }
    if (el.hidden || still(el) || !shown(el)) { if (st) stop(el, o); el.hidden = true; if (o.done) o.done(); return; }
    var was = stop(el, o), to = rolled(el, look(el, o), o);
    el.setAttribute('inert', '');
    play(el, was, to, 'shut', o);
  };
  Glide.change = function (el, fn, o) {
    o = o || {};
    var st = el && el._glide, was, to;
    if (!el || (st && st.kind === 'shut') || still(el) || !shown(el)) { fn(); return; }
    was = stop(el, o);
    var copy = o.ghost ? lifeless(el) : null, a = copy && el.getBoundingClientRect(), b, held = [], p;
    for (p = el.parentElement; p; p = p.parentElement) if (p.scrollTop) held.push([p, p.scrollTop]);       // measured short, a list around it cannot be scrolled as far as it is: it is put back
    el.classList.add('is-still'); fn(); to = look(el, o); b = copy && el.getBoundingClientRect(); if (o.undo) o.undo(); el.classList.remove('is-still');
    if (o.undo) { var end = o.done; o = { wide: o.wide, also: o.also, ms: o.ms, undo: o.undo, done: function () { fn(); if (end) end(); } }; }
    if (st && st.done && !o.done) o = { wide: o.wide, also: o.also, ms: o.ms, done: st.done };
    if (!shown(el) || same(was, to, o)) { if (o.done) o.done(); return; }
    play(el, was, to, st && st.kind === 'open' ? 'open' : 'change', o); if (copy) haunt(el, copy, a, b);
    held.forEach(function (h) { if (h[0].scrollTop !== h[1]) h[0].scrollTop = h[1]; });
  };
  Glide.show = function (el, on, o) { if (on) Glide.open(el, o); else Glide.shut(el, o); };
  Glide.leave = function (el, o) {
    o = o || {}; if (!el) return;
    if (el.hidden || still(el) || !shown(el)) { if (el._glide) stop(el, o); el.hidden = true; return; }
    var was = stop(el, o), copy = lifeless(el), r = el.getBoundingClientRect(), s = copy.style; copy.classList.add('is-leaving');
    if (o.fixed) { s.position = 'fixed'; s.margin = '0'; s.transform = 'none'; s.left = r.left + 'px'; s.top = r.top + 'px'; s.width = r.width + 'px'; s.maxWidth = 'none'; s.zIndex = '1'; }
    el.parentNode.insertBefore(copy, el.nextSibling); copy.scrolled(); el.hidden = true;
    play(copy, was, rolled(copy, look(copy, o), o), 'shut', { wide: o.wide, ms: o.ms, done: function () { copy.remove(); if (o.done) o.done(); } });
  };
  Glide.move = function (el, fn, o) {
    if (!el || still(el) || !shown(el)) { fn(); return; }
    var a = el.getBoundingClientRect(), b, x, y; fn(); if (!shown(el)) return;
    b = el.getBoundingClientRect(); x = a.left - b.left; y = a.top - b.top;
    if (Math.abs(x) + Math.abs(y) >= 1) el.animate([{ translate: x + 'px ' + y + 'px' }, { translate: '0px 0px' }], { duration: (o && o.ms) || OPEN, easing: EASE });
  };
})();
