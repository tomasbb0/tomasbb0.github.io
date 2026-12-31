/* Cutaway: UI shell shared by every panel: icons, element helper, overlay, toasts, links to people.
   Also defines the action stubs that js/main.js replaces at runtime, so modules can be developed alone. */
(function () {
  'use strict';
  var OS = (window.OS = window.OS || {});
  var ui = (OS.ui = OS.ui || {});

  /* ---------- icons: 24 x 24 stroke icons, drawn at any size ---------- */
  var ICONS = {
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    chart: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    stack: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5l9 5 9-5" opacity=".55"/>',
    plan: '<rect x="3.5" y="4.5" width="17" height="15" rx="1"/><path d="M3.5 11h7v8.5M14 4.5v6h6.5M14 14v5.5"/>',
    walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6.5L9.5 11l1.5-4 3.5 2 1.5 3.5 3 1M11 7L7.5 9v3.5M13.5 13l2 3.5L17 21"/>',
    satellite: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5c-.8 0-1.5.7-1.5 1.5v-15zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5v-15z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>',
    pin: '<path d="M9 4h6l-.8 5.2 3.3 3.3V14h-11v-1.500l3.300-3.300L9 4z"/><path d="M12 14v6"/>',
    arrowRight: '<path d="M4 12h15M13.5 6.5L19 12l-5.5 5.5"/>',
    arrowUp: '<path d="M12 20V5M6.5 10.5L12 5l5.5 5.5"/>',
    arrowDown: '<path d="M12 4v15M6.5 13.5L12 19l5.5-5.5"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z"/>',
    hand: '<path d="M8 12V5.5a1.5 1.5 0 013 0V11M11 10.5V4.5a1.5 1.5 0 013 0v6M14 11V6a1.5 1.5 0 013 0v8.5c0 3.6-2.4 6.5-6 6.5-2.6 0-4-1-5.5-3.5L3.5 14a1.5 1.5 0 012.6-1.5L8 15"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 01-.5.5h-10A.5.5 0 017 20V3.5z"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-4 3.3-6 7-6s6.500 2 7 6"/>',
    users: '<circle cx="9" cy="8.5" r="3"/><path d="M3 19.500c.4-3.300 2.800-5 6-5s5.600 1.700 6 5"/><circle cx="17" cy="9.500" r="2.300"/><path d="M17.500 14.600c2 .3 3.300 1.700 3.500 4.400"/>',
    locate: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500"/><path d="M12 2.500V6M12 18v3.500M2.500 12H6M18 12h3.500"/>',
    play: '<path d="M7 4.500v15l12-7.500-12-7.500z"/>',
    star: '<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800L12 3.500z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4.500c0 3 1.500 4.500 3.800 4.500M16 6h3.500c0 3-1.500 4.500-3.800 4.500M12 13v4M8.500 20.500h7M10 17h4v3.500h-4z"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.600v.300"/>',
    chevDown: '<path d="M6 9l6 6 6-6"/>',
    chevRight: '<path d="M9 6l6 6-6 6"/>',
    chevUp: '<path d="M6 15l6-6 6 6"/>',
    chevLeft: '<path d="M15 6l-6 6 6 6"/>',
    route: '<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H15a3 3 0 000-6H9a3 3 0 010-6h6.500"/>',
    building: '<path d="M5 20.500V4.500h9v16M14 9h5v11.500M3 20.500h18M8 8h3M8 11.500h3M8 15h3"/>',
    question: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.500 2.500 0 113.800 2.100c-.800.500-1.300 1-1.300 2M12 16.600v.300"/>',
    refresh: '<path d="M19.500 12a7.500 7.500 0 11-2.200-5.300M19.500 4v4h-4"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    outside: '<path d="M4 20V9l8-5 8 5v11M9.500 20v-6h5v6"/>',
    send: '<path d="M20.500 3.500L3.500 10.500l6.500 2.500 2.500 6.500 8-16zM10 13l4-4"/>',
    gauge: '<path d="M4.500 17a8.500 8.500 0 1115 0"/><path d="M12 13l4-5"/><circle cx="12" cy="13" r="1.300"/>',
    sparkle: '<path d="M12 3.500l1.800 5 5 1.800-5 1.800-1.800 5-1.800-5-5-1.800 5-1.800 1.800-5zM18.500 15.500l.800 2.200 2.200.800-2.200.800-.800 2.200-.800-2.200-2.200-.800 2.200-.800.800-2.200z"/>',
    grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    expand: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/>'
  };
  ui.icon = function (name, size) {
    var s = size || 16;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.info) + '</svg>';
  };
  ui.icons = Object.keys(ICONS);

  /* ---------- element helper: ui.el('div', {class: 'x', onclick: fn, html: '...'}, [children]) ---------- */
  ui.el = function (tag, props, kids) {
    var e = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { e.style.setProperty(s, v[s]); });
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    (Array.isArray(kids) ? kids : kids == null ? [] : [kids]).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };

  /* ---------- small html builders (they return strings; all text is escaped) ---------- */
  ui.levelChip = function (levelId) {
    var l = OS.level(levelId);
    return '<span class="chip"><i class="lvdot lv-' + l.id + '"></i>' + OS.esc(l.name) + '</span>';
  };
  /* a button that selects and locates one person (staff or outside party) */
  ui.personLink = function (p, opts) {
    if (!p) return '';
    var label = opts && opts.nameOnly ? OS.esc(p.name) : OS.esc(p.name) + ' <span class="muted">' + OS.esc(p.title) + '</span>';
    return '<button type="button" class="plink" data-person="' + p.id + '" title="Show ' + OS.esc(p.name) + ' in the building"><i class="lvdot lv-' + p.level + '"></i><span>' + label + '</span></button>';
  };
  /* a button for a role, exec or stakeholder id as used in flows: finds the nearest person holding it */
  ui.refLink = function (refId) {
    var w = OS.world; if (!w) return OS.esc(refId);
    var e = w.entity(refId);
    return '<button type="button" class="plink" data-ref="' + OS.esc(refId) + '" title="Find ' + OS.esc(e.title) + '"><i class="lvdot lv-' + e.level + '"></i><span>' + OS.esc(e.title) + '</span></button>';
  };

  /* ---------- overlay ---------- */
  var open = [];
  ui.overlay = function (o) {
    ui.closeOverlay(o.id);
    var body = ui.el('div', { class: 'overlay__body scroll' });
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    var tools = ui.el('div', { class: 'overlay__tools' });
    if (o.tools) tools.appendChild(o.tools);
    var sub = ui.el('div', { class: 'overlay__sub', text: o.sub || '' });
    var closeBtn = ui.el('button', { type: 'button', class: 'btn btn--ghost btn--icon', 'aria-label': 'Close', html: ui.icon('close', 18), onclick: function () { api.close(); } });
    tools.appendChild(closeBtn);
    var panel = ui.el('div', { class: 'overlay__panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title || '' }, [
      ui.el('div', { class: 'overlay__head' }, [ui.el('div', { class: 'overlay__title', text: o.title || '' }), sub, tools]),
      body
    ]);
    var root = ui.el('div', { class: 'overlay' + (o.wide ? ' overlay--wide' : ''), 'data-overlay': o.id || '' }, [panel]);
    root.addEventListener('pointerdown', function (e) { if (e.target === root) api.close(); });
    var prevFocus = document.activeElement;
    var api = {
      id: o.id, el: root, panel: panel, body: body, tools: tools,
      setSub: function (t) { sub.textContent = t; },
      close: function () {
        var i = open.indexOf(api); if (i < 0) return;
        open.splice(i, 1); if (OS.Glide) OS.Glide.shut(root, { fade: true, done: function () { root.remove(); } }); else root.remove();
        if (o.onClose) o.onClose();
        if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* gone */ }
        OS.bus.emit('overlay:closed', { id: o.id });
      }
    };
    document.body.appendChild(root);
    open.push(api);
    setTimeout(function () { var f = panel.querySelector('[autofocus]') || closeBtn; try { f.focus(); } catch (e) { /* ignore */ } }, 30);
    OS.bus.emit('overlay:opened', { id: o.id });
    return api;
  };
  ui.closeOverlay = function (id) { open.slice().forEach(function (a) { if (id == null || a.id === id) a.close(); }); };
  ui.overlayOpen = function () { return open.length > 0; };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open.length) { e.stopPropagation(); open[open.length - 1].close(); } }, true);

  /* ---------- toasts: ui.toast({ xp: 10, kicker: 'New role', title: 'Claims Adjuster' }) ---------- */
  var stack;
  ui.toast = function (t) {
    if (!stack) { stack = ui.el('div', { class: 'toast-stack', 'aria-live': 'polite' }); document.body.appendChild(stack); }
    var node = ui.el('div', { class: 'toast' + (t.tone ? ' toast--' + t.tone : '') }, [
      t.xp ? ui.el('span', { class: 'toast__xp num', text: '+' + t.xp + ' XP' }) : null,
      ui.el('span', { class: 'toast__text', html: (t.kicker ? '<span class="toast__kicker">' + OS.esc(t.kicker) + '</span>' : '') + '<b>' + OS.esc(t.title || '') + '</b>' })
    ]);
    [].forEach.call(stack.children, function (x) { if (x.textContent === node.textContent) x.remove(); });      // said again: once on the screen, not twice
    stack.appendChild(node);
    while (stack.children.length > 3) stack.firstChild.remove();
    setTimeout(function () { node.classList.add('is-out'); setTimeout(function () { node.remove(); }, 260); }, t.ms || 2600);
  };

  /* ---------- actions: js/main.js replaces these. In a harness they only log. ---------- */
  function stub(name) { return function () { if (window.console) console.log('[stub] OS.' + name, Array.prototype.slice.call(arguments)); }; }
  ['selectPerson', 'locateRef', 'openWorkflow', 'showWorkflowOnMap', 'gotoDept', 'hintStep', 'setMode', 'setFloor'].forEach(function (n) { if (!OS[n]) OS[n] = stub(n); });
  OS.state = OS.state || { orgId: null, sizeIdx: 1, mode: 'stack', floor: 0, selectedId: null, wfFilter: null };

  /* any element with one of these attributes works as a link, wherever it is rendered */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-person],[data-ref],[data-workflow],[data-dept]');
    if (!t) return;
    if (t.hasAttribute('data-person')) OS.selectPerson(+t.getAttribute('data-person'), { locate: true });
    else if (t.hasAttribute('data-ref')) OS.locateRef(t.getAttribute('data-ref'));
    else if (t.hasAttribute('data-workflow')) OS.openWorkflow(t.getAttribute('data-workflow'));
    else if (t.hasAttribute('data-dept')) OS.gotoDept(t.getAttribute('data-dept'));
  });
})();
