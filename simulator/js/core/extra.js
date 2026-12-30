/* Cutaway: per-role extras and automation potential.
   js/data/extra/<org>.js registers ORGSIM_EXTRA[orgId].roles[roleId] = { salary, about, day, pain, tools, ai }.
   applyExtras() copies those fields onto the role objects of the dataset. OS.Potential turns them into
   the numbers behind the rankings and the industry map. Works in node. See docs/DATA_EXTRA.md. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var FIELDS = ['salary', 'about', 'day', 'pain', 'tools', 'ai'];
  /* used only when a role has no extras yet, so the app always has something to show */
  var FALLBACK = {
    exec: { salary: [110000, 190000], hours: 5 }, director: { salary: [70000, 105000], hours: 6 }, manager: { salary: [42000, 62000], hours: 7 },
    senior: { salary: [32000, 46000], hours: 10 }, staff: { salary: [19000, 28000], hours: 12 }, intern: { salary: [13200, 16000], hours: 12 }
  };
  var WEEKS = 46, WEEK_HOURS = 40, EMPLOYER_LOAD = 1.2375;   // working weeks a year, hours a week, employer social security in Portugal

  /* Blue or white collar. Blue: work done mainly with the hands or with equipment, on the floor, at a machine, in a vehicle.
     White: office, professional and clinical work, and whoever plans or leads. null for private people from outside
     (a patient, a shopper), who are not here for a job. By job title, because the departments mix both. */
  var BLUE = new RegExp('\\b(driver|forklift|picker|packer|crater|dock worker|sorter|yard marshal|machinist|assembler|assembly team lead|electrician|mechanic|'
    + 'automotive technician|maintenance technician|field service technician|quality inspection technician|metrology technician|quality trainee|apprentice|'
    + 'patient transporter|nursing assistant|check-in agent|fleet service agent|vehicle preparation agent|exit gate agent|sales associate|cashier|stockroom|'
    + 'department supervisor|loss prevention|returns processor|receiving clerk|cleaner|porter|courier|welder|washer|repair shop|body shop|ambulance crew)\\b', 'i');
  var NOT_BLUE = /\b(shipping and receiving clerk|freight forwarding apprentice)\b/i;                 // office work in spite of the word
  var PRIVATE = /^(policyholder|personal customer|patient|inpatient|family member|shopper|online customer|renter|returning renter|candidate)$/i;
  OS.collarOf = function (p) {
    if (!p) return null;
    var t = String(p.title || '').trim();
    if (p.outside && PRIVATE.test(t)) return null;
    if (!p.outside && p.levelIdx <= 2 && !/team lead/i.test(t)) return 'white';      // executives, directors and managers
    return BLUE.test(t) && !NOT_BLUE.test(t) ? 'blue' : 'white';
  };

  OS.applyExtras = function () {
    var D = root.ORGSIM_DATA || {}, X = root.ORGSIM_EXTRA || {};
    Object.keys(D).forEach(function (id) {
      var org = D[id], x = X[id];
      if (!x || org._extras === x) return;
      var roles = x.roles || {};
      function put(r) { var e = roles[r.id]; if (!e) return; FIELDS.forEach(function (k) { if (e[k] != null) r[k] = e[k]; }); }
      (org.execs || []).forEach(put);
      (org.departments || []).forEach(function (d) { d.roles.forEach(put); });
      org._extras = x;
    });
    cache = null;
  };

  function roleList(org) {
    var out = [];
    var execDept = org.departments.filter(function (d) { return d.kind === 'exec'; })[0] || org.departments[org.departments.length - 1];
    (org.execs || []).forEach(function (e) { out.push({ raw: e, level: 'exec', dept: execDept }); });
    org.departments.forEach(function (d) { d.roles.forEach(function (r) { out.push({ raw: r, level: r.level, dept: d }); }); });
    return out;
  }
  function entry(org, it) {
    var r = it.raw, fb = FALLBACK[it.level] || FALLBACK.staff;
    var sal = r.salary || fb.salary, est = !r.salary;
    var hours = OS.clamp(r.ai && typeof r.ai.hours === 'number' ? r.ai.hours : fb.hours, 0, 32);
    var mid = (sal[0] + sal[1]) / 2, hourly = mid * EMPLOYER_LOAD / (WEEKS * WEEK_HOURS);
    // every position is valued at the headcount of the Large company (256 people), whatever size is on screen
    var perPerson = hours * WEEKS * hourly, head = OS.headcount ? OS.headcount(org, 2)[r.id] || 0 : r.sizes ? r.sizes[2] : 1;
    return { key: org.id + ':' + r.id, orgId: org.id, orgLabel: org.label, company: org.company, roleId: r.id, title: r.title, level: it.level, levelIdx: OS.levelIndex(it.level),
      deptId: it.dept.id, deptName: it.dept.name, sizes: OS.headcounts ? OS.headcounts(org).map(function (h) { return h[r.id] || 0; }) : r.sizes || [1, 1, 1], headcount: head,
      salary: sal, salaryMid: mid, estimated: est, hours: hours, pct: hours / WEEK_HOURS, hourly: hourly,
      valuePerPerson: perPerson, value: perPerson * Math.max(1, head), first: r.ai && r.ai.first ? r.ai.first : '', pain: r.pain || '' };
  }
  var cache = null;
  function build() {
    var D = root.ORGSIM_DATA || {}, all = [], byOrg = {}, byKey = {}, total = 0, orgTotals = {};
    (OS.ORG_ORDER || Object.keys(D)).forEach(function (id) {
      var org = D[id]; if (!org) return;
      var list = roleList(org).map(function (it) { return entry(org, it); });
      byOrg[id] = list; orgTotals[id] = 0;
      list.forEach(function (e) { all.push(e); byKey[e.key] = e; total += e.value; orgTotals[id] += e.value; });
    });
    return { all: all, byOrg: byOrg, byKey: byKey, total: total, orgTotals: orgTotals };
  }
  function get() { return cache || (cache = build()); }

  OS.Potential = {
    WEEKS: WEEKS, WEEK_HOURS: WEEK_HOURS, EMPLOYER_LOAD: EMPLOYER_LOAD,
    /* every position of every loaded organization: [{ key, orgId, roleId, title, level, deptName, headcount, salary, hours, pct, valuePerPerson, value, first }] */
    all: function () { return get().all; },
    org: function (orgId) { return get().byOrg[orgId] || []; },
    get: function (orgId, roleId) { return get().byKey[orgId + ':' + roleId] || null; },
    /* total euro value of the hours AI could take back in a year: all organizations, or one */
    total: function (orgId) { var g = get(); return orgId ? g.orgTotals[orgId] || 0 : g.total; },
    /* ranked list. metric: 'abs' (value across the large company) or 'rel' (share of the working week). orgId optional. */
    rank: function (metric, orgId) {
      var list = (orgId ? OS.Potential.org(orgId) : OS.Potential.all()).slice();
      list.sort(metric === 'rel' ? function (a, b) { return b.pct - a.pct || b.value - a.value; } : function (a, b) { return b.value - a.value || b.pct - a.pct; });
      return list;
    },
    /* the workflows a role takes part in, worst bottleneck first: [{ wf, deptId, hours, pct, role: 'does' | 'touches' }] */
    workflowsOf: function (org, roleId) {
      var out = [];
      org.departments.forEach(function (d) {
        (d.workflows || []).forEach(function (wf) {
          var touches = (wf.flows || []).some(function (f) { return f.from === roleId || f.to === roleId; });
          var own = d.roles.some(function (r) { return r.id === roleId; });
          if (!touches && !own) return;
          var m = /about ([\d.]+)/.exec((wf.saving && wf.saving.perWeek) || ''), hrs = m ? parseFloat(m[1]) : 0;
          if (/minute/.test((wf.saving && wf.saving.perWeek) || '')) hrs = hrs / 60;
          out.push({ wf: wf, deptId: d.id, hours: hrs, pct: wf.saving ? wf.saving.pct : 0, role: touches ? 'does' : 'near' });
        });
      });
      out.sort(function (a, b) { return (a.role === b.role ? 0 : a.role === 'does' ? -1 : 1) || b.hours - a.hours || b.pct - a.pct; });
      return out;
    },
    refresh: function () { cache = null; }
  };

  OS.fmtEuro = function (v) {
    if (v >= 1e6) return '€' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M';
    if (v >= 1000) return '€' + Math.round(v / 1000) + 'k';
    return '€' + Math.round(v);
  };
  OS.fmtSalary = function (s) { return s ? OS.fmtEuro(s[0]) + ' to ' + OS.fmtEuro(s[1]) : ''; };

  OS.applyExtras();
})(typeof window !== 'undefined' ? window : globalThis);
