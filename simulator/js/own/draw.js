/* Cutaway, map your own company (beta): the section drawing that grows while somebody answers.
   M.draw(company, opts) returns SVG as text: the building cut open, floors as entered, every person a small figure in the
   colour of their level. Solid = has described the job, outline = has a name, dashed = a seat nobody has named yet.
   opts: { me, lines: 'mine' | 'all' | '', sheet: 'Sheet 3 of 8', known: {key: 1} (figures drawn before; others appear) } */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {}), M = (OS.MapCo = OS.MapCo || {});
  var W = 560, LEFT = 56, RIGHT = 14, IN = W - LEFT - RIGHT;

  function esc(s) { return OS.esc(String(s == null ? '' : s)); }
  function cut(s, w, size) { s = String(s || ''); var n = Math.max(2, Math.floor(w / size)); return s.length > n ? s.slice(0, Math.max(1, n - 1)).replace(/\s+$/, '') + '\u2026' : s; }
  function r1(v) { return Math.round(v * 10) / 10; }

  M.draw = function (c, o) {
    o = o || {};
    var floors = [], n = Math.max(1, c.floors || 1), i, at = {}, out = [];
    for (i = 0; i < n; i++) floors.push({ i: i, teams: [], n: 0 });
    M.seating(c).forEach(function (t) { var x = { t: t, people: t.people, open: t.open, n: t.people.length + t.open }; if (t.made && !x.n && n < 2) return; floors[t.floor].teams.push(x); floors[t.floor].n += x.n; });

    /* figures get smaller in a full house. A floor is as high as its rows need */
    var most = floors.reduce(function (a, f) { return Math.max(a, f.n); }, 0), tall = n < 3 ? 116 : n < 4 ? 104 : n < 6 ? 82 : n < 8 ? 62 : n < 15 ? 40 : 30, sc = Math.min((tall - 24) / 24, most > 120 ? 0.5 : most > 60 ? 0.62 : most > 28 ? 0.85 : most > 14 ? 1.25 : 2), step = 15 * sc, y = 96;
    for (i = n - 1; i >= 0; i--) {
      var f = floors[i], sum = 0; f.teams.forEach(function (x) { x.w = Math.max(2, Math.sqrt(x.n + 1)); sum += x.w; });
      var x0 = LEFT, rows = 1; f.teams.forEach(function (x) { x.x = x0; x.w = IN * x.w / sum; x0 += x.w; x.cols = Math.max(1, Math.floor((x.w - 14) / step)); x.rows = Math.max(1, Math.ceil(x.n / x.cols)); x.step = x.rows > 1 ? step : Math.min(step * 2.1, (x.w - 14) / Math.max(1, x.n)); rows = Math.max(rows, x.rows); });
      f.h = Math.max(tall, 26 + rows * 25 * sc + 8); f.y = y; y += f.h;
    }
    var base = y, H = base + 62;

    function person(p, x, yy, cls) {
      var fresh = p && o.known && !o.known[p.key], done = p && p.status === 'done' || p && !M.isOpen(c, p), me = p && p.key === o.me;
      if (p) at[p.key] = { x: x, y: yy - 9 * sc };
      var t = p ? (p.name || 'No name yet') + (p.title ? ', ' + p.title : '') + (done ? '' : ' (not described yet)') : 'A seat nobody has a name for yet';
      return '<g class="mcd-p ' + cls + (done ? ' is-done' : '') + (me ? ' is-me' : '') + (fresh ? ' is-new' : '') + '"' + (p ? ' data-mc="person" data-k="' + esc(p.key) + '"' : '') + ' transform="translate(' + r1(x) + ' ' + r1(yy) + ') scale(' + sc + ')"><title>' + esc(t) + '</title>'
        + (me ? '<path class="mcd-me" d="M0 -26l-4 -6h8z"/>' : '') + '<circle cx="0" cy="-17.500" r="3.900"/><path d="M-5 0v-7.500a5 4.500 0 0 1 10 0V0z"/></g>';
    }
    // ground, building, sign
    out.push('<path class="mcd-ground" d="M0 ' + base + 'H' + W + '"/>');
    for (i = 6; i < W; i += 14) out.push('<path class="mcd-hatch" d="M' + i + ' ' + (base + 9) + 'l9 -9"/>');
    var name = c.name || 'Your company', fs = Math.min(30, Math.max(15, 640 / Math.max(12, name.length)));
    out.push('<path class="mcd-post" d="M' + (LEFT + 26) + ' 96v-16M' + (W - RIGHT - 26) + ' 96v-16"/><rect class="mcd-sign" x="' + (LEFT + 10) + '" y="36" width="' + (IN - 20) + '" height="44"/>'
      + '<text class="mcd-name' + (c.name ? '' : ' is-open') + '" x="' + (LEFT + IN / 2) + '" y="' + r1(58 + fs * 0.36) + '" font-size="' + r1(fs) + '" text-anchor="middle">' + esc(cut(name, IN - 30, fs * 0.47)) + '</text>');
    out.push('<path class="mcd-roof" d="M' + (LEFT - 6) + ' 96h' + (IN + 12) + '"/>');
    floors.forEach(function (f) {
      out.push('<rect class="mcd-floor' + (f.n ? '' : ' is-empty') + '" x="' + LEFT + '" y="' + r1(f.y) + '" width="' + IN + '" height="' + r1(f.h) + '"/><text class="mcd-no" x="' + (LEFT - 14) + '" y="' + r1(f.y + f.h - 8) + '" text-anchor="end">' + (f.i ? f.i : 'G') + '</text>');
      f.teams.forEach(function (x, k) {
        if (k) out.push('<path class="mcd-wall" d="M' + r1(x.x) + ' ' + r1(f.y) + 'V' + r1(f.y + f.h) + '"/>');
        var num = x.n ? String(x.n) : '';
        out.push('<g' + (x.t.made ? '' : ' data-mc="team" data-k="' + esc(x.t.key) + '"') + '><text class="mcd-team" x="' + r1(x.x + 8) + '" y="' + r1(f.y + 15) + '">' + esc(cut(x.t.name, x.w - 24 - num.length * 7, 6.1)) + '</text>' + (num ? '<text class="mcd-num" x="' + r1(x.x + x.w - 7) + '" y="' + r1(f.y + 15) + '" text-anchor="end">' + num + '</text>' : '') + '</g>');
        for (var q = 0; q < x.n; q++) {
          var p = x.people[q], row = Math.floor(q / x.cols), col = q % x.cols;
          out.push(person(p, x.x + 7 + x.step * (col + 0.5) + (row % 2 ? step * 0.25 : 0), f.y + f.h - 3 - (x.rows - 1 - row) * 25 * sc, p ? 'lv-' + p.level : 'is-seat'));
        }
      });
    });
    // hand-offs, as redlines between the figures
    if (o.lines) M.handoffs(c).forEach(function (d) {
      var a = at[d.from], b = at[d.to], mine = d.from === o.me || d.to === o.me;
      if (!a || !b || d.from === d.to || (o.lines === 'mine' && !mine)) return;
      var mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 18 - Math.min(60, Math.abs(a.x - b.x) * 0.16);
      out.push('<path class="mcd-line' + (d.state === 'both' ? '' : ' is-one') + '" d="M' + r1(a.x) + ' ' + r1(a.y) + 'Q' + r1(mx) + ' ' + r1(my) + ' ' + r1(b.x) + ' ' + r1(b.y) + '"><title>' + esc((d.doc || 'Something') + ': ' + M.nameOf(c, d.from) + ' to ' + M.nameOf(c, d.to)) + '</title></path>');
    });
    // title block
    var tot = M.count(c), date = new Date(c.at || M.now()), mon = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[date.getMonth()], cells = [[tot.total ? OS.plural(tot.total, 'person', 'people') : 'No people yet', 0, 100], [OS.plural(n, 'floor'), 100, 76], [OS.plural(Object.keys(c.flows).length, 'workflow'), 176, 108], [date.getDate() + ' ' + mon + ' ' + date.getFullYear(), 284, 100], [o.sheet || 'Section', 384, 106]];
    out.push('<rect class="mcd-block" x="' + LEFT + '" y="' + (base + 24) + '" width="' + IN + '" height="26"/>');
    cells.forEach(function (x, k) { if (k) out.push('<path class="mcd-wall" d="M' + (LEFT + x[1]) + ' ' + (base + 24) + 'v26"/>'); out.push('<text class="mcd-cell" x="' + (LEFT + x[1] + 9) + '" y="' + (base + 41) + '">' + esc(x[0]) + '</text>'); });
    return '<svg class="mcd" viewBox="0 0 ' + W + ' ' + Math.ceil(H) + '" role="img" aria-label="' + esc('Section of ' + name + ': ' + cells[0][0] + ' on ' + cells[1][0]) + '">' + out.join('') + '</svg>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
