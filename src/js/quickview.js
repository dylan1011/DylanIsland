/*
 * Dylan's Island · quick view (the portfolio home page).
 *
 * The whole page renders inside a shadow root on #site, so its styles and ids
 * never clash with the 3D island. All text comes from content.js.
 * This file loads before three.js and the island engine, so the home page
 * shows up without waiting for the 3D code.
 *
 * Public API (used by app.js):
 *   DI.quickview.show()   DI.quickview.hide()   DI.quickview.isOpen()
 *
 * Routes: the home page is "/", the island is "#island". The "Visit my island"
 * link only changes the hash; the island engine listens for it.
 */
(function (g) {
  'use strict';

  var doc = g.document;
  var host = doc.getElementById('site');
  var C = g.CONTENT;
  if (!host || !C || !host.attachShadow) return;

  var CSS = '/*__QV_CSS__*/';

  var schema = g.DI && g.DI.schema;
  var motionQ = g.matchMedia('(prefers-reduced-motion: reduce)');
  var darkQ = g.matchMedia('(prefers-color-scheme: dark)');
  var root = host.attachShadow({ mode: 'open' });
  var STORE = 'dylan-qv-v1';
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || root).querySelectorAll(s)); };
  var byId = function (id) { return root.getElementById(id); };
  var later = function (fn, ms) { return setTimeout(fn, ms); };
  var track = function (name, data) { try { if (g.IslandMonitor) g.IslandMonitor.event(name, data); } catch (e) { /* ignore */ } };

  // Saved settings for the quick view only, checked before use.
  var saved = schema
    ? schema.readStore(STORE, { theme: schema.oneOf(['light', 'dark', '']), seen: schema.map(/^[0-4]$/, schema.bool(), { max: 5 }) }, { theme: '', seen: {} })
    : { theme: '', seen: {} };
  var persist = function () {
    var v = { theme: saved.theme, seen: S.seen };
    if (schema) schema.writeStore(STORE, v); else { try { g.localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  // Shadow DOM styles
  (function () {
    try {
      if (g.CSSStyleSheet && 'adoptedStyleSheets' in doc) { var sh = new g.CSSStyleSheet(); sh.replaceSync(CSS); root.adoptedStyleSheets = [sh]; return; }
    } catch (e) { /* fall back below */ }
    var st = doc.createElement('style'); st.textContent = CSS; root.appendChild(st);
  })();

  // Error boundary: one broken section shows a note, the rest keeps working.
  var safe = function (name, fn, box) {
    try { return fn(); } catch (err) {
      if (g.console) g.console.error('[quick view] ' + name + ' failed', err);
      try { if (g.IslandMonitor) g.IslandMonitor.error(err, 'quickview:' + name); } catch (e) { /* ignore */ }
      if (box) box.innerHTML = '<div class="oops">This part could not load. Please refresh the page.</div>';
      return null;
    }
  };

  var IC = {
    search: 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM21 21l-4.3-4.3',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
    moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
    ext: 'M7 7h10v10M7 17 17 7',
    copy: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2',
    check: 'M20 6 9 17l-5-5',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M16 13H8M16 17H8',
    code: 'm16 18 6-6-6-6M8 6l-6 6 6 6',
    x: 'M18 6 6 18M6 6l12 12',
    up: 'm5 12 7-7 7 7M12 19V5',
    grid: 'M4 3h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 13h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1ZM4 13h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z',
    how: 'M5 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM15 13h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2ZM7 11v4a2 2 0 0 0 2 2h4',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 7l-10 6L2 7',
    compass: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36Z',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    left: 'M15 18l-6-6 6-6',
    filter: 'M22 3H2l8 9.46V19l4 2v-8.54Z',
    info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 16v-4M12 8h.01',
    play: 'M7 4v16l13-8Z',
    globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
    medal: 'M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.2 12.9 7 22l5-3 5 3-1.2-9.1',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14'
  };
  var svg = function (n, st) { return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"' + (st ? ' style="' + st + '"' : '') + '><path d="' + IC[n] + '"/></svg>'; };

  // ---------- data from content.js ----------
  var person = C.person || {};
  var EMAIL = person.email || '';
  var P = (C.projects || []).map(function (p) {
    var words = String(p.t).split(/\s+/);
    return Object.assign({}, p, { a: { sys: 'Systems', ai: 'AI', data: 'Data' }[p.cat] || 'Systems', mono: (words.length > 1 ? words[0][0] + words[1][0] : p.t.slice(0, 2)).toUpperCase() });
  });
  var JOBS = C.jobs || [];
  var EDU = C.education || [];
  var DEG = EDU.filter(function (e) { return e.k === 'Degree'; });
  var CERTS = EDU.filter(function (e) { return e.k !== 'Degree'; }).sort(function (a, b) { return (a.st === 'prog') - (b.st === 'prog'); });
  var SKILLS = C.skills || [];
  var WFD = C.workflow || [];
  var IMPACT = C.impact || [];
  var RESUME = (C.resume && C.resume.pdf) || '/?static=1';
  var STP = {
    ship: { l: 'Shipped', bg: 'var(--ok-t)', fg: 'var(--ok-i)', dot: 'var(--ok)', cls: 'dot' },
    prog: { l: 'In progress', bg: 'var(--warn-t)', fg: 'var(--warn-i)', dot: 'var(--warn)', cls: 'dot pulse' },
    arch: { l: 'Archived', bg: 'var(--chip)', fg: 'var(--mute)', dot: 'var(--mute)', cls: 'dot' }
  };
  var CAT = {
    sys: { tint: 'var(--cob-t)', a: 'var(--cob)', b: 'var(--mari)', c: 'var(--coral)' },
    ai: { tint: 'var(--coral-t)', a: 'var(--coral)', b: 'var(--cob)', c: 'var(--mari)' },
    data: { tint: 'var(--mari-t)', a: 'var(--mari)', b: 'var(--mint)', c: 'var(--cob)' }
  };
  var AREA = { Systems: 'var(--cob)', AI: 'var(--coral)', Data: 'var(--mari-d)' };
  var STEPC = [['var(--coral-t)', 'var(--coral-i)'], ['var(--mari-t)', 'var(--mari-i)'], ['var(--mint-t)', 'var(--mint-i)'], ['var(--cob-t)', 'var(--cob-i)'], ['var(--coral-t)', 'var(--coral-i)']];
  var TINTS = [['var(--coral-t)', 'var(--coral-i)'], ['var(--mari-t)', 'var(--mari-i)'], ['var(--mint-t)', 'var(--mint-i)'], ['var(--cob-t)', 'var(--cob-i)']];
  var SKAB = { 'Languages': '</>', 'Backend & APIs': 'API', 'Frontend': 'UI', 'AI Agents & LLMs': 'AI', 'Machine Learning': 'ML', 'Data & Databases': 'DB', 'Cloud & DevOps': 'OPS', 'Testing & Security': 'QA', 'Systems & IoT': 'IOT' };
  var skAb = function (g2) { return SKAB[g2] || g2.split(/[\s&]+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 3).toUpperCase(); };
  var TOK = ['{ }', '</>', '=>', '( )', '[ ]', '//', '&&', '!==', '::', '->', '<T>', '#include', 'def', 'fn()', '{...}', '?.', 'async', 'await', 'return', '$ git push', 'SELECT *', 'docker run', 'npm run build', '@Override', 'import', 'const', '#!', 'x => x * 2', 'O(log n)', '200 OK'];
  var cnt = function (k, v) { return P.filter(function (p) { return p[k] === v; }).length; };
  var year = function (t) {
    var M = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    var m = String(t || '').toLowerCase().match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);
    return m ? +m[2] + Math.max(0, M.indexOf(m[1])) / 12 : null;
  };
  var coverArt = function (cat) {
    var k = CAT[cat] || CAT.sys;
    if (cat === 'ai') return '<svg class="art" viewBox="0 0 170 150" aria-hidden="true"><circle cx="112" cy="62" r="44" fill="' + k.a + '"/><circle cx="52" cy="104" r="26" fill="' + k.b + '"/><path d="M128 150a40 40 0 0 1 40-40v40Z" fill="' + k.c + '"/></svg>';
    if (cat === 'data') return '<svg class="art" viewBox="0 0 170 150" aria-hidden="true"><path d="M60 140 110 30l50 110Z" fill="' + k.a + '"/><rect x="26" y="84" width="54" height="54" rx="27" fill="' + k.b + '"/><rect x="128" y="18" width="30" height="30" rx="8" fill="' + k.c + '" transform="rotate(14 143 33)"/></svg>';
    return '<svg class="art" viewBox="0 0 170 150" aria-hidden="true"><rect x="70" y="20" width="84" height="84" rx="22" fill="' + k.a + '"/><rect x="30" y="70" width="60" height="60" rx="16" fill="' + k.b + '"/><circle cx="142" cy="120" r="16" fill="' + k.c + '"/></svg>';
  };

  // ---------- page markup ----------
  function page() {
    var deg = DEG[0] || { t: '', org: '', when: '' };
    var degEnd = String(deg.when || '').split(/[–-]/).pop().trim();
    var j0 = JOBS[0] || {}, j1 = JOBS[1];
    var earned = CERTS.filter(function (c) { return c.st !== 'prog'; }).length;
    var C42 = 263.89;
    var certDash = (CERTS.length ? (earned / CERTS.length) * C42 - 4 : 0).toFixed(2);
    var jobTile = function (label, j, tint) {
      return '<div class="role"><p class="lab">' + label + '</p><span class="pill num mono" style="background:var(' + tint + '-t);color:var(' + tint + '-i)">' + esc(j.from) + ' – ' + esc(j.to) + '</span></div><p>' + esc(j.role) + '</p><p>' + esc(j.org) + ' · ' + esc(j.where) + '</p>';
    };
    var impact = IMPACT.map(function (m, i) {
      var viz = m.kind === 'ring'
        ? '<svg width="58" height="58" viewBox="0 0 72 72" role="img" aria-label="' + esc(m.v) + '"><circle cx="36" cy="36" r="30" fill="none" stroke="var(--track)" stroke-width="9"/><circle class="ringin" cx="36" cy="36" r="30" fill="none" stroke="var(--mint-d)" stroke-width="9" stroke-linecap="round" transform="rotate(-90 36 36)" style="stroke-dasharray:' + (1.885 * m.p).toFixed(2) + ' 188.5"/></svg>'
        : '<div class="bar12" role="img" aria-label="' + esc(m.v) + '"><div><i class="grow" style="width:' + m.p + '%;background:var(' + (i % 2 ? '--coral' : '--cob') + ');animation-delay:' + (i * 0.15) + 's"></i></div></div>';
      return '<div>' + viz + '<p class="big num">' + esc(m.v) + '</p><p class="what">' + esc(m.t) + '</p><p class="who">' + esc(m.org) + '</p></div>';
    }).join('');
    var tlRows = DEG.map(function (e) { var p = String(e.when).split(/[–-]/); return { t: e.t, d: e.when, a: year(p[0]), b: year(p[1]) }; })
      .concat(JOBS.map(function (j) { return { t: j.org, d: j.from + ' – ' + j.to, a: year(j.from), b: year(j.to) + 1 / 12 }; }))
      .filter(function (r) { return r.a != null && r.b != null; }).sort(function (x, y) { return x.a - y.a; });
    var y0 = tlRows.length ? Math.floor(Math.min.apply(null, tlRows.map(function (r) { return r.a; }))) : 2019;
    var y1 = tlRows.length ? Math.ceil(Math.max.apply(null, tlRows.map(function (r) { return r.b; }))) + 1 : 2027;
    var span = Math.max(1, y1 - y0);
    var TLC = ['var(--mari-d)', 'var(--coral)', 'var(--cob)', 'var(--mint-d)'];
    var ticks = [];
    for (var y = y0; y <= y1; y += 2) ticks.push('<span>' + y + '</span>');
    var timeline = tlRows.map(function (r, i) {
      return '<div><p>' + esc(r.t) + '</p><small class="num">' + esc(r.d) + '</small><div class="tr"><i class="grow" style="left:' + ((r.a - y0) / span * 100).toFixed(2) + '%;width:' + Math.max(3, (r.b - r.a) / span * 100).toFixed(2) + '%;background:' + TLC[i % 4] + '"></i></div></div>';
    }).join('');
    var certItems = CERTS.map(function (c) {
      return c.st === 'prog' ? '<li class="ip"><span class="dot ring"></span>' + esc(c.t) + ' (In Progress)</li>' : '<li><span class="dot"></span>' + esc(c.t) + '</li>';
    }).join('');
    var jobs = JOBS.map(function (j, i) {
      var w = String(j.org).split(/\s+/), mono = (w[0] ? w[0][0] : '') + (w[1] ? w[1][0] : (w[0] || '').slice(1, 2));
      var t = i % 2 ? ['var(--coral-t)', 'var(--coral-i)'] : ['var(--mint-t)', 'var(--mint-i)'];
      return '<article class="card lift badge"><div class="side" style="background:' + t[0] + ';color:' + t[1] + '" aria-hidden="true"><b>' + esc(mono) + '</b></div><div class="main"><h3>' + esc(j.org) + '</h3><p>' + esc(j.role) + '</p></div></article>';
    }).join('');
    var degs = DEG.map(function (e, i) {
      var t = i % 2 ? ['var(--warn-t)', 'var(--warn-i)'] : ['var(--info-t)', 'var(--info-i)'];
      var seal = String(e.t).split(' ')[0];
      return '<article class="card lift dip"><span class="seal" aria-hidden="true" style="background:' + t[0] + ';color:' + t[1] + '">' + esc(seal) + '</span><span class="pill num mono" style="background:' + t[0] + ';color:' + t[1] + '">' + esc(e.when) + '</span><h3>' + esc(e.t) + '</h3><p>' + esc(e.org) + '</p></article>';
    }).join('');
    var certRows = CERTS.map(function (c) {
      if (c.st === 'prog') return '<li><span class="medal" aria-hidden="true" style="background:var(--chip);color:var(--mute)">' + svg('medal') + '</span><span>' + esc(c.t) + ' · ' + esc(c.org) + '</span><span class="mono" style="font-size:13px">(In Progress)</span></li>';
      return '<li><span class="medal" aria-hidden="true">' + svg('medal') + '</span><span>' + esc(c.t) + ' <span>· ' + esc(c.org) + '</span></span><span class="pill">' + svg('check') + 'Earned</span></li>';
    }).join('');
    var openTo = String(person.openTo || '');
    var contactLine = openTo ? 'Open to ' + openTo.charAt(0).toLowerCase() + openTo.slice(1) + '.' : 'Open to work.';

    return '' +
'<div class="qv">' +
'<header class="top"><div class="wrap bar">' +
'<a class="brand" href="#top" data-go="top" aria-label="' + esc(person.shortName) + ', back to top"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>' + esc(person.shortName) + '</b></a>' +
'<nav class="nav" aria-label="Sections"><a href="#work" data-go="work">Work</a><a href="#projects" data-go="projects">Projects</a><a href="#how" data-go="how">How I work</a><a href="#skills" data-go="skills">Skills</a><a href="#edu" data-go="edu">Education</a><a href="#contact" data-go="contact">Contact</a></nav>' +
'<button class="btn search" id="openPal" type="button" aria-label="Search or jump to a section, project or action">' + svg('search') + '<span>Search or jump to</span><kbd aria-hidden="true">⌘</kbd><kbd aria-hidden="true">K</kbd></button>' +
'<button class="btn icon tip tip-b" id="themeBtn" type="button" data-theme-btn data-tip="Switch theme" aria-label="Switch theme">' + svg('moon') + '</button>' +
'<a class="btn hide-sm" href="' + esc(RESUME) + '" target="_blank" rel="noopener">Resume</a>' +
'<a class="btn primary" href="#island" id="toIsland">Visit my island' + svg('ext', 'width:15px;height:15px') + '</a>' +
'</div></header>' +
'<div id="toasts" class="toasts" aria-live="polite"></div>' +
'<main id="top" class="wrap" style="padding-top:28px">' +
'<section id="impact" class="bento" aria-label="Overview">' +
'<article class="card lift rise s7 hero" id="hero"><canvas id="fx" aria-hidden="true"></canvas>' +
'<div class="chips"><span class="chip ok"><span class="dot pulse" style="color:var(--ok)"></span>Open to full-time roles</span><span class="chip">' + esc(person.title) + '</span><span class="chip">' + esc(deg.t) + ' · ' + esc(deg.org) + ' · ' + esc(degEnd) + '</span></div>' +
'<h1>' + esc(person.shortName || person.name).replace(/\s(\S+)$/, ' <br><span>$1</span>') + '</h1>' +
'<p class="lede">' + esc(person.lede || C.summary || '') + '</p>' +
'<div class="isl-go"><a class="btn primary" href="#island" id="heroIsland">Visit my island' + svg('ext', 'width:15px;height:15px') + '</a>' +
'<svg class="isl-arrow" viewBox="0 0 140 60" aria-hidden="true" focusable="false"><path class="isl-line" d="M132 8C96 0 48 10 18 40"/><path class="isl-head" d="M21 22L18 40L36 37"/></svg></div>' +
'<div class="cta"><button class="btn" type="button" data-copy aria-label="Copy email address ' + esc(EMAIL) + '"><b>' + svg('copy', 'width:16px;height:16px') + '</b><span>' + esc(EMAIL) + '</span></button>' +
'<a class="btn" href="' + esc(person.github) + '" target="_blank" rel="noopener">GitHub' + svg('ext', 'width:14px;height:14px') + '</a>' +
(person.linkedin ? '<a class="btn" href="' + esc(person.linkedin) + '" target="_blank" rel="noopener">LinkedIn' + svg('ext', 'width:14px;height:14px') + '</a>' : '') + '</div>' +
'<svg class="deco" viewBox="0 0 132 132" aria-hidden="true"><circle cx="38" cy="38" r="28" fill="var(--coral)"/><path d="M74 10h30a18 18 0 0 1 18 18v30H92a18 18 0 0 1-18-18Z" fill="var(--mari)"/><rect x="14" y="76" width="44" height="44" rx="12" fill="var(--mint)" transform="rotate(-10 36 98)"/><path d="M76 122a46 46 0 0 1 46-46v46Z" fill="var(--mark)"/></svg></article>' +
'<article class="card lift rise s5 tile" style="animation-delay:70ms">' + jobTile('Latest role', j0, '--ok') + (j1 ? '<div class="hr"></div>' + jobTile('Before', j1, '--bad') : '') + '</article>' +
'<article class="card lift rise s5 tile" style="animation-delay:120ms"><div class="role" style="align-items:baseline;flex-wrap:wrap"><h2>Impact at work</h2><p class="mono" style="font-size:12px;color:var(--mute)">Measured on client products</p></div><div class="imp">' + impact + '</div></article>' +
'<article class="card lift rise s3 tile" style="animation-delay:160ms;display:flex;flex-direction:column"><h2>Projects</h2><div style="margin-top:14px;display:flex;align-items:center;gap:16px"><svg width="104" height="104" viewBox="0 0 100 100" role="img" id="donut" style="flex:none"></svg><div class="leg" id="legend"></div></div><p class="mono" style="margin-top:auto;padding-top:14px;font-size:12px;color:var(--mute)">Pick a status to filter the projects below.</p></article>' +
'<article class="card lift rise s3 tile" style="animation-delay:200ms"><h2>Certifications</h2><div style="margin-top:14px;display:flex;align-items:center;gap:16px"><svg width="84" height="84" viewBox="0 0 100 100" role="img" aria-label="' + earned + ' of ' + CERTS.length + ' certifications earned" style="flex:none"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--track)" stroke-width="12"/><circle class="ringin" cx="50" cy="50" r="42" fill="none" stroke="var(--cob)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 50 50)" style="stroke-dasharray:' + certDash + ' ' + C42 + '"/><text x="50" y="58" text-anchor="middle" style="font:800 24px var(--fd);fill:var(--ink)">' + earned + '/' + CERTS.length + '</text></svg><p style="font-size:14px;line-height:1.4;color:var(--sub)"><b class="num" style="color:var(--ink)">' + earned + ' earned</b><br>' + (CERTS.length - earned) + ' in progress</p></div><ul class="clist">' + certItems + '</ul></article>' +
'<article class="card lift rise s3 tile" style="animation-delay:240ms"><h2>Most used in my projects</h2><p class="mono" style="margin-top:4px;font-size:12px;color:var(--mute)">Count across ' + P.length + ' projects</p><div class="use" id="usage"></div></article>' +
'<article class="card lift rise s3 tile" style="animation-delay:280ms"><h2>Timeline</h2><div class="tl">' + timeline + '</div><div class="axis num">' + ticks.join('') + '</div></article>' +
'<div class="card rise s12 ribbon" aria-hidden="true" style="animation-delay:320ms"><div class="r1" id="r1"></div><div class="r2" id="r2"></div></div>' +
'</section>' +
'<section id="work" class="sec"><div class="sh"><h2><b class="num" aria-hidden="true" style="background:var(--bad-t);color:var(--bad-i)">02</b>Work</h2><p>' + esc(JOBS.map(function (j) { return j.role; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' and ')) + ' at ' + esc(JOBS.map(function (j) { return j.org; }).join(' and ')) + ', on client products.</p></div><div class="jobs" id="jobGrid">' + jobs + '</div></section>' +
'<section id="projects" class="sec"><div class="sh"><h2><b class="num" aria-hidden="true" style="background:var(--warn-t);color:var(--warn-i)">03</b>Projects</h2><p>Each card opens the full story, what I built, the stack and a small demo you can try.</p></div>' +
'<div class="tools"><label for="q" class="sr">Search projects by name or tech</label><div class="sbox">' + svg('search') + '<input id="q" type="search" placeholder="Search by name or tech" autocomplete="off" maxlength="60"></div><div class="seg" id="seg" role="group" aria-label="Filter by status"></div><div class="areas" id="areas" role="group" aria-label="Filter by area"></div><p class="count num" id="count" aria-live="polite"></p></div>' +
'<div class="pgrid" id="pgrid"></div>' +
'<div class="card empty" id="pempty" hidden><span class="pop" style="width:56px;height:56px;border-radius:18px;display:grid;place-items:center;background:var(--warn-t);color:var(--warn-i)">' + svg('search', 'width:24px;height:24px') + '</span><h3>No projects match these filters</h3><p>Try another word, or clear the filters.</p><button class="btn primary" type="button" id="clear">Clear filters</button></div></section>' +
'<section id="how" class="sec"><div class="sh"><h2><b class="num" aria-hidden="true" style="background:var(--ok-t);color:var(--ok-i)">04</b>How I work</h2><div class="prog"><div><p class="num" id="seenTxt"></p><div class="tr" role="img" id="seenBar"><i></i></div></div><button class="btn primary" type="button" id="walk">Walk through all ' + WFD.length + svg('arrow', 'width:15px;height:15px') + '</button></div></div><div class="hows" id="hows"></div></section>' +
'<section id="skills" class="sec"><div class="sh"><h2><b class="num" aria-hidden="true" style="background:var(--info-t);color:var(--info-i)">05</b>Skills</h2><p>Grouped by area.</p></div><div class="skills" id="skillGrid"></div></section>' +
'<section id="edu" class="sec"><div class="sh"><h2><b class="num" aria-hidden="true" style="background:var(--bad-t);color:var(--bad-i)">06</b>Education</h2><p>Degrees and certifications.</p></div><div class="edu" id="eduGrid"><div>' + degs + '</div><article class="card certs"><ul>' + certRows + '</ul></article></div></section>' +
'<section id="contact" class="sec"><div class="card contact"><svg class="cdeco" viewBox="0 0 300 240" aria-hidden="true"><circle cx="84" cy="84" r="60" fill="var(--coral)"/><rect x="160" y="30" width="110" height="110" rx="30" fill="var(--mari)" transform="rotate(12 215 85)"/><path d="M120 230a80 80 0 0 1 160 0Z" fill="var(--mint)"/><circle cx="40" cy="196" r="18" fill="var(--mari)"/></svg><div>' +
'<p class="eb" style="margin:0;font-size:12px"><b class="num">07</b>Contact</p><h2>' + esc(contactLine) + '</h2><p>' + esc(person.location || '') + '</p><div class="row">' +
'<button class="btn w" type="button" data-copy aria-label="Copy email address ' + esc(EMAIL) + '">' + svg('copy', 'width:17px;height:17px') + '<span>' + esc(EMAIL) + '</span></button>' +
(person.linkedin ? '<a class="btn" href="' + esc(person.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' : '') +
'<a class="btn" href="' + esc(person.github) + '" target="_blank" rel="noopener">GitHub</a><a class="btn" href="' + esc(RESUME) + '" target="_blank" rel="noopener">Resume</a><a class="btn" href="#island">Visit my island</a></div></div></div></section>' +
'<div style="height:120px"></div></main>' +
'<nav class="card dock" aria-label="Quick actions">' +
'<a href="#top" data-go="top" class="tip" data-tip="Back to top" aria-label="Back to top">' + svg('up') + '</a>' +
'<a href="#projects" data-go="projects" class="tip" data-tip="Projects" aria-label="Go to projects">' + svg('grid') + '</a>' +
'<a href="#how" data-go="how" class="tip" data-tip="How I work" aria-label="Go to how I work">' + svg('how') + '</a><i aria-hidden="true"></i>' +
'<button type="button" class="tip" data-tip="Copy email" data-copy data-dock aria-label="Copy email address" style="background:var(--ok-t);color:var(--ok-i)">' + svg('mail') + '</button>' +
'<button type="button" class="tip" data-tip="Search (Cmd K)" data-pal aria-label="Open the command palette" style="background:var(--info-t);color:var(--info-i)">' + svg('search') + '</button>' +
'<button type="button" class="tip" data-tip="Switch theme" data-theme-btn aria-label="Switch theme" style="background:var(--warn-t);color:var(--warn-i)">' + svg('moon') + '</button>' +
'<a href="' + esc(RESUME) + '" target="_blank" rel="noopener" class="tip" data-tip="Resume" aria-label="Open resume" style="background:var(--bad-t);color:var(--bad-i)">' + svg('file') + '</a></nav>' +
'<div class="ov" id="pal" hidden><div class="scrim" data-close></div><div class="card panel" role="dialog" aria-modal="true" aria-label="Search or jump to"><div class="palin">' + svg('search', 'color:var(--mute)') + '<label class="sr" for="pq">Search sections, projects and actions</label><input id="pq" type="text" role="combobox" aria-expanded="true" aria-controls="plist" autocomplete="off" maxlength="60" placeholder="Search sections, projects and actions"><button type="button" data-close>Esc</button></div><div id="plist" role="listbox" aria-label="Results"></div><div class="pfoot"><span><kbd>↑</kbd><kbd>↓</kbd>to move</span><span><kbd>Enter</kbd>to open</span><span><kbd>Esc</kbd>to close</span></div></div></div>' +
'<div class="scrim" id="dScrim" hidden></div>' +
'<aside class="card drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle" hidden><div class="dcov" id="dCov"><div class="dtop"><span class="pill" id="dSt"></span><span class="pill mono" id="dArea" style="background:var(--card);color:var(--ink)"></span><span class="pos num" id="dPos"></span><button class="btn icon" type="button" id="dClose" aria-label="Close details">' + svg('x') + '</button></div><h3 id="dTitle"></h3></div><div class="dbody" id="dBody"></div><div class="dnav" id="dNav"><button type="button" id="dPrev"><small>Previous</small><span id="dPrevN"></span></button><button type="button" id="dNext"><small>Next</small><span id="dNextN"></span></button></div></aside>' +
'<div class="ov mid" id="wf" hidden><div class="scrim" data-close></div><div class="card panel wfp" role="dialog" aria-modal="true" aria-labelledby="wfTitle" id="wfPanel"><div id="cf" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"></div><div class="wfc"><span id="wfChips" style="display:contents"></span><button class="btn icon" type="button" data-close aria-label="Close" id="wfClose">' + svg('x') + '</button></div>' +
'<div id="wfBody"><p id="wfPos" class="num"></p><h3 id="wfTitle"></h3><ol id="wfHow"></ol><p class="lab" style="margin:22px 0 8px">Tools</p><div class="tags" id="wfTools"></div><div class="wfnav"><button class="btn" type="button" id="wfPrev">' + svg('left', 'width:15px;height:15px') + 'Previous</button><button class="btn primary" type="button" id="wfNext"></button></div></div>' +
'<div class="done" id="wfDone" hidden><span class="pop">' + svg('check') + '</span><h3 id="wfDoneTitle">All ' + WFD.length + ' steps seen</h3><p>' + esc(WFD.map(function (w) { return w.k.toLowerCase(); }).join(', ').replace(/, ([^,]*)$/, ' and $1').replace(/^./, function (c) { return c.toUpperCase(); })) + '. Thanks for walking through it.</p><div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn" type="button" id="wfAgain">Start over</button><button class="btn primary" type="button" data-close>Close</button></div></div></div></div>' +
'</div>';
  }

  (function () { var tpl = doc.createElement('template'); tpl.innerHTML = page(); root.appendChild(tpl.content); })();

  var S = { q: '', st: 'all', area: 'all', sel: null, seen: saved.seen || {}, wf: -1, done: false, pa: 0, allPts: false };
  var opener = null;
  var active = function () { return root.activeElement; };

  // ---------- theme ----------
  var isDark = function () { return host.getAttribute('data-mode') === 'dark'; };
  function applyMode() {
    var dark = saved.theme ? saved.theme === 'dark' : darkQ.matches;
    host.setAttribute('data-mode', dark ? 'dark' : 'light');
    $$('[data-theme-btn]').forEach(function (b) {
      var tip = dark ? 'Switch to light mode' : 'Switch to dark mode';
      b.setAttribute('data-tip', tip); b.setAttribute('aria-label', tip); b.setAttribute('aria-pressed', String(dark));
      var s = b.querySelector('svg path'); if (s) s.setAttribute('d', IC[dark ? 'sun' : 'moon']);
    });
    var demo = byId('dDemo'); if (demo) { if (dark) demo.setAttribute('data-mode', 'dark'); else demo.removeAttribute('data-mode'); }
    if (fx) fx.draw();
  }
  function toggleTheme() {
    saved.theme = isDark() ? 'light' : 'dark';
    persist();
    applyMode();
    toast(saved.theme === 'dark' ? 'Dark mode on' : 'Light mode on');
    track('qv_theme', { theme: saved.theme });
  }

  // ---------- toasts ----------
  function toast(text, ok) {
    var el = doc.createElement('div');
    el.className = 'card toast';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="tic pop" style="background:' + (ok ? 'var(--ok-t)' : 'var(--info-t)') + ';color:' + (ok ? 'var(--ok-i)' : 'var(--info-i)') + '">' + svg(ok ? 'check' : 'info') + '</span><span>' + esc(text) + '</span><button type="button" aria-label="Dismiss message">' + svg('x', 'width:15px;height:15px') + '</button>';
    var box = byId('toasts');
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstElementChild);
    var kill = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    el.querySelector('button').addEventListener('click', kill);
    later(kill, 3600);
  }

  // ---------- copy email ----------
  var copyTimer = 0;
  function copyEmail() {
    var done = function (ok) {
      $$('[data-copy]').forEach(function (b) {
        var p = b.querySelector('svg path'); if (p) p.setAttribute('d', IC.check);
        var s = b.querySelector('svg'); if (s) { s.classList.remove('pop'); void s.getBoundingClientRect(); s.classList.add('pop'); }
        var t = b.querySelector('span:last-child'); if (t && t.textContent.indexOf('@') >= 0) t.textContent = 'Copied';
      });
      clearTimeout(copyTimer);
      copyTimer = later(function () {
        $$('[data-copy]').forEach(function (b) {
          var p = b.querySelector('svg path'); if (p) p.setAttribute('d', b.hasAttribute('data-dock') ? IC.mail : IC.copy);
          var t = b.querySelector('span:last-child'); if (t && t.textContent === 'Copied') t.textContent = EMAIL;
        });
      }, 1800);
      toast(ok ? 'Email copied: ' + EMAIL : 'Copy is blocked here. Email: ' + EMAIL, ok);
      track('qv_copy_email', { ok: ok });
    };
    try { g.navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  }
  function go(id) { var el = byId(id); if (el) el.scrollIntoView({ behavior: motionQ.matches ? 'auto' : 'smooth', block: 'start' }); }

  // ---------- overview tiles that read the project data ----------
  safe('overview', function () {
    var RC = ['#FF6B57', '#FFC233', '#3DD6A3', '#8FA6FF', '#BCC2CC'];
    var r2 = TOK.slice(9).concat(TOK.slice(0, 9));
    byId('r1').innerHTML = TOK.concat(TOK).map(function (x, i) { return '<span style="color:' + RC[i % 5] + '">' + esc(x) + '</span>'; }).join('');
    byId('r2').innerHTML = r2.concat(r2).map(function (x, i) { return '<span style="color:' + RC[(i + 2) % 5] + '">' + esc(x) + '</span>'; }).join('');
    var norm = function (x) { return x.replace(/ \d+$/, '').replace(/^C\+\+\d+$/, 'C++').replace(/^Java \d+$/, 'Java'); };
    var tally = {};
    P.forEach(function (p) { var seen = {}; p.tags.forEach(function (t) { var k = norm(t); if (!seen[k]) { seen[k] = 1; tally[k] = (tally[k] || 0) + 1; } }); });
    var top = Object.keys(tally).map(function (k) { return [k, tally[k]]; }).sort(function (a, b) { return (b[1] - a[1]) || a[0].localeCompare(b[0]); }).slice(0, 6);
    var UC = ['var(--cob)', 'var(--coral)', 'var(--mint-d)', 'var(--mari-d)', 'var(--cob)', 'var(--coral)'];
    byId('usage').innerHTML = top.map(function (x, i) { return '<div><span>' + esc(x[0]) + '</span><span class="tr"><i class="grow" style="width:' + Math.round((x[1] / top[0][1]) * 100) + '%;background:' + UC[i] + '"></i></span><b class="num">' + x[1] + '</b></div>'; }).join('');
    var C42 = 263.89, nS = cnt('st', 'ship'), nP = cnt('st', 'prog'), nA = cnt('st', 'arch'), len = function (n) { return (n / P.length) * C42; };
    var d = byId('donut');
    d.setAttribute('aria-label', nS + ' of ' + P.length + ' projects shipped, ' + nP + ' in progress, ' + nA + ' archived');
    d.innerHTML = '<circle cx="50" cy="50" r="42" fill="none" stroke="var(--track)" stroke-width="12"/><circle class="ringin" cx="50" cy="50" r="42" fill="none" stroke="var(--ok)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 50 50)" style="stroke-dasharray:' + (len(nS) - 4).toFixed(2) + ' ' + C42 + '"/><circle class="ringin" cx="50" cy="50" r="42" fill="none" stroke="var(--warn)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 50 50)" style="stroke-dasharray:' + Math.max(len(nP) - 4, 1).toFixed(2) + ' ' + C42 + ';stroke-dashoffset:' + (-len(nS)).toFixed(2) + ';animation-delay:.5s"/><text x="50" y="49" text-anchor="middle" style="font:800 22px var(--fd);fill:var(--ink)">' + nS + '/' + P.length + '</text><text x="50" y="65" text-anchor="middle" style="font:500 9px var(--fm);fill:var(--mute)">SHIPPED</text>';
    byId('legend').innerHTML = [['ship', 'Shipped', nS, 'dot', 'var(--ok)'], ['prog', 'In progress', nP, 'dot', 'var(--warn)'], ['arch', 'Archived', nA, 'dot ring', 'var(--mute)']].map(function (x) { return '<button type="button" data-status="' + x[0] + '"><span class="' + x[3] + '" style="color:' + x[4] + '"></span><span>' + x[1] + '</span><b class="num mono" style="font-size:13px">' + x[2] + '</b></button>'; }).join('');
  }, byId('impact'));

  // ---------- first row only, with View more / View less ----------
  // Each card section shows the cards that fit on its first row at the current width.
  function rowClamp(grid, what) {
    var wrap = doc.createElement('div');
    wrap.className = 'more';
    var btn = doc.createElement('button');
    btn.type = 'button'; btn.className = 'btn'; btn.setAttribute('aria-controls', grid.id);
    wrap.appendChild(btn);
    grid.parentNode.insertBefore(wrap, grid.nextSibling);
    var open = false, lastW = 0;
    var kids = function () { return [].slice.call(grid.children).filter(function (c) { return !c.classList.contains('skc'); }); };
    var apply = function () {
      var list = kids();
      list.forEach(function (k) { k.classList.remove('row-hide'); });
      if (grid.hidden || !list.length || !grid.clientWidth) { wrap.hidden = true; return; }
      var topY = list[0].offsetTop;
      var extra = list.filter(function (k) { return k.offsetTop > topY + 2; });
      wrap.hidden = extra.length === 0;
      if (!open) extra.forEach(function (k) { k.classList.add('row-hide'); });
      btn.innerHTML = open ? svg('minus', 'width:15px;height:15px') + 'View less' : svg('plus', 'width:15px;height:15px') + 'View more <span>(' + extra.length + ' more)</span>';
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Show fewer ' + what : 'View ' + extra.length + ' more ' + what);
    };
    btn.addEventListener('click', function () {
      open = !open; apply();
      if (!open) { var sec = grid.closest('section'); if (sec) sec.scrollIntoView({ behavior: motionQ.matches ? 'auto' : 'smooth', block: 'start' }); }
    });
    if (g.ResizeObserver) { var sizeWatch = new g.ResizeObserver(function () { var w = grid.clientWidth; if (w !== lastW) { lastW = w; apply(); } }); sizeWatch.observe(grid); }
    return { apply: apply, hide: function () { wrap.hidden = true; } };
  }
  var clampProj = null, clampHow = null;

  // ---------- projects ----------
  var skelTimer = 0;
  function listNow() {
    var q = S.q.trim().toLowerCase();
    return P.filter(function (p) { return (S.st === 'all' || p.st === S.st) && (S.area === 'all' || p.a === S.area) && (!q || (p.t + ' ' + p.line + ' ' + p.a + ' ' + p.tags.join(' ')).toLowerCase().indexOf(q) >= 0); });
  }
  var filtersOn = function () { return !!S.q || S.st !== 'all' || S.area !== 'all'; };
  function renderFilters() {
    byId('seg').innerHTML = [['all', 'All', P.length], ['ship', 'Shipped', cnt('st', 'ship')], ['prog', 'In progress', cnt('st', 'prog')], ['arch', 'Archived', cnt('st', 'arch')]].filter(function (x) { return x[2] > 0; }).map(function (x) { return '<button type="button" data-st="' + x[0] + '" aria-pressed="' + (S.st === x[0]) + '"><span>' + x[1] + '</span><b class="num">' + x[2] + '</b></button>'; }).join('');
    byId('areas').innerHTML = [['all', 'All areas', P.length, 'var(--mute)'], ['Systems', 'Systems', cnt('a', 'Systems'), AREA.Systems], ['AI', 'AI', cnt('a', 'AI'), AREA.AI], ['Data', 'Data', cnt('a', 'Data'), AREA.Data]].filter(function (x) { return x[2] > 0; }).map(function (x) { return '<button type="button" data-area="' + x[0] + '" aria-pressed="' + (S.area === x[0]) + '"><span class="dot" style="color:' + x[3] + '"></span>' + x[1] + '<b class="num">' + x[2] + '</b></button>'; }).join('');
    if (byId('q').value !== S.q) byId('q').value = S.q;
  }
  var stPill = function (p) { var s = STP[p.st]; return '<span class="pill" style="background:' + s.bg + ';color:' + s.fg + '"><span class="' + s.cls + '" style="color:' + s.dot + '"></span>' + s.l + '</span>'; };
  function card(p, i) {
    var rest = p.tags.length - 3;
    var links = (p.live ? '<a class="btn icon tip tip-b" data-tip="Live site" href="' + esc(p.live) + '" target="_blank" rel="noopener" aria-label="Open the ' + esc(p.t) + ' live site">' + svg('globe', 'width:16px;height:16px') + '</a>' : '') +
      (p.link ? '<a class="btn icon tip tip-b" data-tip="GitHub" href="' + esc(p.link) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(p.t) + ' on GitHub">' + svg('code', 'width:16px;height:16px') + '</a>' : '');
    return '<article class="card lift pc" style="animation-delay:' + i * 40 + 'ms"><div class="cov" style="background:' + (CAT[p.cat] || CAT.sys).tint + '">' + coverArt(p.cat) + '<div class="top2">' + stPill(p) + (p.live ? '<span class="pill" style="background:var(--card);color:var(--ok-i)"><span class="dot pulse" style="color:var(--ok)"></span>Live</span>' : '') + '<span class="lk">' + links + '</span></div><span class="mono2" aria-hidden="true">' + esc(p.mono) + '</span></div>' +
      '<div class="bd"><h3>' + esc(p.t) + '</h3><p class="ln">' + esc(p.line) + '</p>' + (p.metric ? '<p class="mt">' + svg('check') + '<span>' + esc(p.metric) + '</span></p>' : '') + '<div class="tags">' + p.tags.slice(0, 3).map(function (t) { return '<span class="tg">' + esc(t) + '</span>'; }).join('') + (rest > 0 ? '<span class="tg" style="background:none;border:1px dashed var(--line2)">+' + rest + '</span>' : '') + '</div>' +
      '<div class="ft"><button class="btn primary" type="button" data-open="' + p.id + '" aria-label="View more about ' + esc(p.t) + '">View more</button>' + (p.demo ? '<button class="btn" type="button" data-demo="' + p.id + '" aria-label="Try the ' + esc(p.t) + ' demo">' + svg('play', 'width:14px;height:14px') + 'Try the demo</button>' : '') + '</div></div></article>';
  }
  function renderProjects() {
    safe('projects', function () {
      var l = listNow();
      byId('count').textContent = filtersOn() ? 'Showing ' + l.length + ' of ' + P.length : 'All ' + P.length + ' projects';
      byId('pgrid').innerHTML = l.map(card).join('');
      byId('pempty').hidden = l.length > 0;
      byId('pgrid').hidden = l.length === 0;
      if (clampProj) clampProj.apply();
    }, byId('pgrid'));
  }
  function setFilter(patch) {
    Object.keys(patch).forEach(function (k) { S[k] = patch[k]; });
    closeDrawer(true);
    renderFilters();
    var grid = byId('pgrid');
    grid.hidden = false; byId('pempty').hidden = true;
    if (clampProj) clampProj.hide();
    var sk = '<div class="card skc" aria-hidden="true"><span class="sk" style="height:132px"></span><div class="b2"><span class="sk" style="height:20px;width:60%"></span><span class="sk" style="height:12px;width:90%"></span><span class="sk" style="height:12px;width:70%"></span><span style="display:flex;gap:6px"><span class="sk" style="height:24px;width:64px;border-radius:999px"></span><span class="sk" style="height:24px;width:52px;border-radius:999px"></span></span></div></div>';
    grid.innerHTML = sk + sk + sk + sk;
    clearTimeout(skelTimer);
    skelTimer = later(renderProjects, 280);
  }

  // ---------- project drawer ----------
  var demoStop = null;
  function stopDemo() { if (typeof demoStop === 'function') { try { demoStop(); } catch (e) { /* ignore */ } } demoStop = null; }
  function openDrawer(id, toDemo) {
    var p = P.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    if (byId('drawer').hidden) opener = active();
    S.sel = id; S.allPts = false;
    stopDemo();
    var l = listNow().length ? listNow() : P;
    var i = l.map(function (x) { return x.id; }).indexOf(id);
    var s = STP[p.st];
    var cov = byId('dCov');
    cov.style.background = (CAT[p.cat] || CAT.sys).tint;
    $$('.art', cov).forEach(function (x) { x.parentNode.removeChild(x); });
    cov.insertAdjacentHTML('afterbegin', coverArt(p.cat));
    var ds = byId('dSt'); ds.style.background = 'var(--card)'; ds.style.color = s.fg; ds.innerHTML = '<span class="' + s.cls + '" style="color:' + s.dot + '"></span>' + s.l;
    byId('dArea').innerHTML = '<span class="dot" style="color:' + AREA[p.a] + '"></span>' + esc(p.a);
    byId('dPos').textContent = i >= 0 ? (i + 1) + ' of ' + l.length : '';
    byId('dTitle').textContent = p.t;
    var pts = p.pts || [];
    byId('dBody').innerHTML = '<p class="dl">' + esc(p.sub || p.line) + '</p>' +
      (p.live || p.link ? '<div class="dlinks">' + (p.live ? '<a class="btn primary" href="' + esc(p.live) + '" target="_blank" rel="noopener">' + svg('globe', 'width:16px;height:16px') + 'Open the live site</a>' : '') + (p.link ? '<a class="btn" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + svg('code', 'width:16px;height:16px') + 'View code on GitHub</a>' : '') + '</div>' : '') +
      (p.note ? '<p class="note">' + esc(p.note) + '</p>' : '') +
      (p.metric ? '<p class="metric num pop">' + svg('check', 'width:16px;height:16px;margin-top:1px') + '<span>' + esc(p.metric) + '</span></p>' : '') +
      '<div class="dsec"><h4>About</h4><p style="color:var(--sub)">' + esc(p.ctx || p.text) + '</p></div>' +
      (p.demo ? '<div class="dsec" id="dDemoSec"><h4>Demo</h4><div id="dDemo"></div></div>' : '') +
      (pts.length ? '<div class="dsec"><h4>What I built</h4><ul class="pts" id="dPts"></ul>' + (pts.length > 4 ? '<button class="btn" type="button" id="dMore" style="margin-top:12px" aria-expanded="false">Show all ' + pts.length + ' points</button>' : '') + '</div>' : '') +
      '<div class="dsec"><h4>Stack</h4><div class="tags">' + p.tags.map(function (t) { return '<span class="tg" style="background:none;border:1px solid var(--line2);color:var(--ink);font-size:13px;padding:6px 10px">' + esc(t) + '</span>'; }).join('') + '</div></div>';
    var drawPts = function () {
      var ul = byId('dPts'); if (!ul) return;
      ul.innerHTML = (S.allPts ? pts : pts.slice(0, 4)).map(function (x) { return '<li><b>' + svg('check') + '</b><span>' + esc(x) + '</span></li>'; }).join('');
      var m = byId('dMore'); if (m) { m.textContent = S.allPts ? 'Show fewer points' : 'Show all ' + pts.length + ' points'; m.setAttribute('aria-expanded', String(S.allPts)); }
    };
    drawPts();
    var more = byId('dMore'); if (more) more.addEventListener('click', function () { S.allPts = !S.allPts; drawPts(); });
    var dEl = byId('dDemo');
    if (dEl && g.DI && g.DI.demos) demoStop = g.DI.demos.mount(dEl, p.demo, { dark: isDark() });
    var many = l.length > 1 && i >= 0;
    byId('dNav').hidden = !many;
    if (many) { byId('dPrevN').textContent = l[(i - 1 + l.length) % l.length].t; byId('dNextN').textContent = l[(i + 1) % l.length].t; }
    byId('dScrim').hidden = false;
    var dr = byId('drawer');
    dr.hidden = false;
    if (toDemo && byId('dDemoSec')) later(function () { byId('dDemoSec').scrollIntoView({ behavior: motionQ.matches ? 'auto' : 'smooth', block: 'start' }); }, 60);
    else dr.scrollTop = 0;
    byId('dClose').focus({ preventScroll: true });
    track(toDemo ? 'qv_demo' : 'qv_project', { project: p.id });
  }
  function stepDrawer(dir) { var l = listNow().length ? listNow() : P; var i = l.map(function (x) { return x.id; }).indexOf(S.sel); if (l.length) openDrawer(l[(i + dir + l.length) % l.length].id); }
  function closeDrawer(quiet) {
    if (byId('drawer').hidden) return;
    stopDemo();
    byId('drawer').hidden = true; byId('dScrim').hidden = true;
    if (!quiet && opener && opener.focus) opener.focus({ preventScroll: true });
  }

  // ---------- how I work ----------
  function renderHow() {
    safe('how', function () {
      var n = Object.keys(S.seen).length;
      byId('hows').innerHTML = WFD.map(function (w, i) {
        var c = STEPC[i % STEPC.length];
        return '<button type="button" class="card lift how" data-step="' + i + '" aria-label="' + esc(w.k) + ': ' + esc(w.h) + (S.seen[i] ? ', seen' : '') + '"><span class="wm num" aria-hidden="true" style="color:' + c[0] + '">0' + (i + 1) + '</span><span class="tab num" style="position:relative;background:' + c[0] + ';color:' + c[1] + '">Step 0' + (i + 1) + '</span>' + (S.seen[i] ? '<span class="seen pop" aria-hidden="true">' + svg('check') + '</span>' : '') + '<span class="k">' + esc(w.k) + '</span><span class="f">' + esc(w.how[0]) + '</span><span class="s" style="color:' + c[1] + '">See how' + svg('arrow', 'width:14px;height:14px') + '<small class="num">' + w.tools.length + ' tools</small></span></button>';
      }).join('');
      var txt = n + ' of ' + WFD.length + ' steps seen';
      byId('seenTxt').textContent = txt;
      byId('seenBar').setAttribute('aria-label', txt);
      byId('seenBar').querySelector('i').style.width = (n / Math.max(1, WFD.length)) * 100 + '%';
      if (clampHow) clampHow.apply();
    }, byId('hows'));
  }
  function openStep(i) {
    if (byId('wf').hidden) opener = active();
    S.wf = i; S.done = false; S.seen[i] = true; persist();
    var w = WFD[i], last = WFD.length - 1, c = STEPC[i % STEPC.length];
    byId('wfChips').innerHTML = WFD.map(function (x, j) { return '<button type="button" class="st' + (S.seen[j] ? ' seen' : '') + '" data-wf="' + j + '" aria-current="' + (j === i ? 'step' : 'false') + '" aria-label="Step ' + (j + 1) + ', ' + esc(x.k) + (S.seen[j] ? ', seen' : '') + '"><b class="num">0' + (j + 1) + '</b>' + esc(x.k) + '</button>'; }).join('');
    byId('wfPos').textContent = 'Step ' + (i + 1) + ' of ' + WFD.length;
    byId('wfTitle').textContent = w.h;
    byId('wfHow').innerHTML = w.how.map(function (h, j) { return '<li style="animation-delay:' + j * 50 + 'ms"><b style="background:' + c[0] + ';color:' + c[1] + '">' + svg('check') + '</b><span>' + esc(h) + '</span></li>'; }).join('');
    byId('wfTools').innerHTML = w.tools.map(function (t) { return '<span class="tg" style="font-size:13px;padding:6px 10px;color:var(--ink)">' + esc(t) + '</span>'; }).join('');
    var nx = byId('wfNext');
    nx.innerHTML = i === last ? 'Finish' + svg('check', 'width:15px;height:15px') : 'Next step' + svg('arrow', 'width:15px;height:15px');
    nx.style.background = i === last ? 'var(--ok)' : '';
    byId('wfBody').hidden = false; byId('wfDone').hidden = true;
    byId('wfPanel').setAttribute('aria-labelledby', 'wfTitle');
    byId('wf').hidden = false;
    renderHow();
    if (!byId('wf').contains(active())) byId('wfClose').focus({ preventScroll: true });
  }
  function finish() {
    S.done = true;
    byId('wfChips').innerHTML = WFD.map(function (x, j) { return '<button type="button" class="st seen" data-wf="' + j + '" aria-label="Step ' + (j + 1) + ', ' + esc(x.k) + ', seen"><b class="num">0' + (j + 1) + '</b>' + esc(x.k) + '</button>'; }).join('');
    byId('wfBody').hidden = true; byId('wfDone').hidden = false;
    byId('wfPanel').setAttribute('aria-labelledby', 'wfDoneTitle');
    if (!motionQ.matches) {
      var CL = ['#FF6B57', '#FFC233', '#3DD6A3', '#2F5BFF'], bits = [];
      for (var i = 0; i < 32; i++) {
        var a = (i / 32) * Math.PI * 2 + (i % 3) * 0.3, d = 150 + ((i * 37) % 110);
        var dx = Math.round(Math.cos(a) * d), dy = Math.round(Math.sin(a) * d * 0.75 - 70);
        bits.push('<span class="cf" style="width:' + (i % 2 ? 8 : 6) + 'px;height:' + (i % 3 ? 13 : 7) + 'px;background:' + CL[i % 4] + ';border-radius:' + (i % 4 === 0 ? '50%' : '2px') + ';transform:translate(' + dx + 'px,' + dy + 'px) rotate(' + ((i * 53) % 360) + 'deg);animation-delay:' + (i % 6) * 16 + 'ms"></span>');
      }
      byId('cf').innerHTML = bits.join('');
      later(function () { byId('cf').innerHTML = ''; }, 1800);
    }
    toast('You saw all ' + WFD.length + ' steps of how I work', true);
    track('qv_how_done');
    byId('wfAgain').focus({ preventScroll: true });
  }
  function closeWf() { if (byId('wf').hidden) return; byId('wf').hidden = true; byId('cf').innerHTML = ''; S.wf = -1; if (opener && opener.focus) opener.focus({ preventScroll: true }); }

  // ---------- skills ----------
  safe('skills', function () {
    byId('skillGrid').innerHTML = SKILLS.map(function (gr, i) {
      var c = TINTS[i % 4];
      return '<article class="card lift key"><header style="background:' + c[0] + '"><h3><i aria-hidden="true" style="background:var(--card);color:' + c[1] + '">' + esc(skAb(gr.g)) + '</i>' + esc(gr.g) + '</h3><b class="num">' + gr.s.length + ' skills</b></header><div class="keys">' + gr.s.map(function (x) { return '<span class="kc">' + esc(x) + '</span>'; }).join('') + '</div></article>';
    }).join('');
  }, byId('skillGrid'));

  // ---------- command palette ----------
  var SECT = [['impact', 'Impact at work'], ['work', 'Work'], ['projects', 'Projects'], ['how', 'How I work'], ['skills', 'Skills'], ['edu', 'Education'], ['contact', 'Contact']];
  function showProject(id, toDemo) { S.q = ''; S.st = 'all'; S.area = 'all'; renderFilters(); renderProjects(); openDrawer(id, toDemo); }
  function actions() {
    var list = SECT.map(function (x) { return { g: 'Jump to', l: x[1], hint: 'Section', ic: 'arrow', kw: x[1], run: function () { go(x[0]); } }; });
    P.forEach(function (p) { list.push({ g: 'Projects', l: p.t, hint: STP[p.st].l, ic: 'code', kw: p.line + ' ' + p.tags.join(' ') + ' ' + p.a + ' demo', run: function () { showProject(p.id); } }); });
    var live = P.filter(function (p) { return p.live; });
    live.forEach(function (p) { list.push({ g: 'Actions', l: 'Open the ' + p.t + ' live site', hint: 'Live', ic: 'globe', kw: p.t + ' live site deployed', run: function () { g.open(p.live, '_blank', 'noopener'); } }); });
    var firstDemo = P.filter(function (p) { return p.demo; })[0];
    if (firstDemo) list.push({ g: 'Actions', l: 'Try the ' + firstDemo.t + ' demo', hint: 'Demo', ic: 'play', kw: 'demo try', run: function () { showProject(firstDemo.id, true); } });
    list.push(
      { g: 'Actions', l: 'Copy email address', hint: 'Email', ic: 'copy', kw: 'email contact mail ' + EMAIL, run: copyEmail },
      { g: 'Actions', l: isDark() ? 'Switch to light mode' : 'Switch to dark mode', hint: 'Theme', ic: isDark() ? 'sun' : 'moon', kw: 'theme dark light mode', run: toggleTheme },
      { g: 'Actions', l: 'Show shipped projects', hint: 'Filter', ic: 'filter', kw: 'shipped filter done status', run: function () { setFilter({ st: 'ship', area: 'all', q: '' }); go('projects'); } },
      { g: 'Actions', l: 'Walk through how I work', hint: WFD.length + ' steps', ic: 'how', kw: 'process plan build test ship monitor steps', run: function () { openStep(0); } },
      { g: 'Actions', l: 'Open resume', hint: 'PDF', ic: 'file', kw: 'resume cv pdf', run: function () { g.open(RESUME, '_blank', 'noopener'); } },
      { g: 'Actions', l: 'Visit my island', hint: '3D', ic: 'compass', kw: 'island game 3d play', run: function () { g.location.hash = '#island'; } }
    );
    return list;
  }
  var hits = [];
  function renderPal() {
    var words = byId('pq').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    hits = actions().filter(function (a) { var h = (a.l + ' ' + a.kw + ' ' + a.hint + ' ' + a.g).toLowerCase(); return words.every(function (w) { return h.indexOf(w) >= 0; }); });
    S.pa = hits.length ? Math.min(S.pa, hits.length - 1) : 0;
    var box = byId('plist');
    if (!hits.length) { box.innerHTML = '<div style="padding:28px 12px;text-align:center;color:var(--sub)">No matches. Try a project name, a section or "email".</div>'; byId('pq').removeAttribute('aria-activedescendant'); return; }
    box.innerHTML = ['Jump to', 'Projects', 'Actions'].map(function (gname) {
      var items = hits.map(function (a, i) { return [a, i]; }).filter(function (x) { return x[0].g === gname; });
      if (!items.length) return '';
      return '<div role="presentation"><p>' + gname + '</p>' + items.map(function (x) { return '<button type="button" class="opt" role="option" id="o' + x[1] + '" data-i="' + x[1] + '" aria-selected="' + (x[1] === S.pa) + '"><span>' + svg(x[0].ic) + '</span><span>' + esc(x[0].l) + '</span><small>' + esc(x[0].hint) + '</small></button>'; }).join('') + '</div>';
    }).join('');
    byId('pq').setAttribute('aria-activedescendant', 'o' + S.pa);
    var cur = byId('o' + S.pa); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function openPal() { if (!byId('pal').hidden) return; opener = active(); byId('pq').value = ''; S.pa = 0; byId('pal').hidden = false; renderPal(); byId('pq').focus(); track('qv_palette'); }
  function closePal(back) { if (byId('pal').hidden) return; byId('pal').hidden = true; if (back !== false && opener && opener.focus) opener.focus({ preventScroll: true }); }
  function runHit(i) { var a = hits[i]; if (!a) return; closePal(false); a.run(); }

  // Keep Tab inside whichever dialog is open.
  var openBox = function () { return !byId('pal').hidden ? $('#pal .panel') : !byId('wf').hidden ? byId('wfPanel') : !byId('drawer').hidden ? byId('drawer') : null; };
  // While a dialog is open, the page behind it does not scroll, so a swipe moves the dialog.
  var syncLock = function () { host.style.overflow = openBox() ? 'hidden' : ''; };
  if (g.MutationObserver) new g.MutationObserver(syncLock).observe(root, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  function trapTab(e) {
    var box = openBox();
    if (!box || e.key !== 'Tab') return;
    var f = $$('a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])', box).filter(function (x) { return x.offsetParent !== null || x === active(); });
    if (!f.length) return;
    var first = f[0], lastEl = f[f.length - 1], a = active();
    if (!box.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
  }

  // ---------- particles in the hero card ----------
  var fx = safe('particles', function () {
    var cv = byId('fx'), box = byId('hero'), ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return null;
    var parts = [], W = 0, H = 0, raf = 0, last = 0, vis = false;
    var m = { x: -9999, y: -9999, on: false };
    var pal = function () { return isDark() ? ['#FF7A66', '#FFC94D', '#4BE0AE', '#8FA6FF'] : ['#FF6B57', '#FFC233', '#3DD6A3', '#2F5BFF']; };
    var seed = function () {
      var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(11);
      var n = Math.max(40, Math.min(150, Math.round((W * H) / 3400))), guard = 0;
      parts = [];
      while (parts.length < n && guard++ < 5000) {
        var x = rnd() * W, y = rnd() * H;
        if (rnd() > 0.22 + 0.78 * (x / W)) continue;
        if (x < W * 0.66 && y > H * 0.12 && y < H * 0.8 && rnd() > 0.12) continue;
        parts.push({ hx: x, hy: y, x: x, y: y, vx: 0, vy: 0, r: 1.6 + rnd() * 2.6, c: parts.length % 4, s: Math.floor(rnd() * 3), rot: rnd() * 6.28, vr: (rnd() - 0.5) * 0.02, ph: rnd() * 6.28, a: 0.35 + rnd() * 0.45 });
      }
    };
    var draw = function () {
      if (!W) return;
      var CL = pal();
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        ctx.globalAlpha = p.a; ctx.fillStyle = CL[p.c];
        if (p.s === 0) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
        else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); if (p.s === 1) ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); else ctx.fillRect(-p.r * 1.8, -p.r * 0.6, p.r * 3.6, p.r * 1.2); ctx.restore(); }
      });
      ctx.globalAlpha = 1;
    };
    var running = function () { return vis && !host.hidden && !motionQ.matches && !doc.hidden; };
    var tick = function (t) {
      raf = 0;
      var dt = Math.min(2.5, Math.max(0.2, (t - last) / 16.67)); last = t;
      var R = 130, R2 = R * R, damp = Math.pow(0.88, dt);
      parts.forEach(function (p) {
        var tx = p.hx + Math.sin(t * 0.0007 + p.ph) * 4, ty = p.hy + Math.cos(t * 0.0006 + p.ph * 1.3) * 4;
        var ax = (tx - p.x) * 0.018, ay = (ty - p.y) * 0.018;
        if (m.on) { var dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy; if (d2 < R2) { var d = Math.sqrt(d2) || 1, f = (1 - d / R) * 2.6; ax += (dx / d) * f; ay += (dy / d) * f; } }
        p.vx = (p.vx + ax * dt) * damp; p.vy = (p.vy + ay * dt) * damp;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.vr + p.vx * 0.01) * dt;
      });
      draw();
      if (running()) raf = g.requestAnimationFrame(tick);
    };
    var kick = function () {
      if (running() && !raf) { last = g.performance.now(); raf = g.requestAnimationFrame(tick); }
      if (!running() && raf) { g.cancelAnimationFrame(raf); raf = 0; }
      if (!running()) draw();
    };
    var size = function () {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(2, g.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (W && parts.length) { var sx = w / W, sy = h / H; parts.forEach(function (p) { p.hx *= sx; p.hy *= sy; p.x *= sx; p.y *= sy; }); W = w; H = h; } else { W = w; H = h; seed(); }
      draw(); kick();
    };
    var at = function (e) { var b = cv.getBoundingClientRect(); m.x = e.clientX - b.left; m.y = e.clientY - b.top; m.on = true; };
    box.addEventListener('pointermove', at);
    box.addEventListener('pointerleave', function () { m.on = false; });
    box.addEventListener('pointerdown', function (e) {
      at(e);
      if (motionQ.matches) return;
      parts.forEach(function (p) { var dx = p.x - m.x, dy = p.y - m.y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < 240) { var f = (1 - d / 240) * 16; p.vx += (dx / d) * f; p.vy += (dy / d) * f; } });
      kick();
    });
    if (g.ResizeObserver) { var sizeObs = new g.ResizeObserver(size); sizeObs.observe(box); }
    if (g.IntersectionObserver) { var seeObs = new g.IntersectionObserver(function (es) { vis = es.some(function (x) { return x.isIntersecting; }); kick(); }); seeObs.observe(box); } else vis = true;
    if (motionQ.addEventListener) motionQ.addEventListener('change', kick);
    doc.addEventListener('visibilitychange', kick);
    return { draw: draw, kick: kick };
  });

  // ---------- events ----------
  root.addEventListener('click', function (e) {
    var t = e.target;
    var goEl = t.closest('[data-go]'); if (goEl) { e.preventDefault(); go(goEl.getAttribute('data-go')); return; }
    if (t.closest('#openPal') || t.closest('[data-pal]')) { openPal(); return; }
    if (t.closest('[data-theme-btn]')) { toggleTheme(); return; }
    if (t.closest('[data-copy]')) { copyEmail(); return; }
    var stb = t.closest('[data-status]'); if (stb) { setFilter({ st: stb.getAttribute('data-status'), area: 'all', q: '' }); go('projects'); return; }
    var sg = t.closest('[data-st]'); if (sg) { setFilter({ st: sg.getAttribute('data-st') }); return; }
    var ar = t.closest('[data-area]'); if (ar) { setFilter({ area: ar.getAttribute('data-area') }); return; }
    var op = t.closest('[data-open]'); if (op) { openDrawer(op.getAttribute('data-open')); return; }
    var dm = t.closest('[data-demo]'); if (dm) { openDrawer(dm.getAttribute('data-demo'), true); return; }
    var stp = t.closest('[data-step]'); if (stp) { openStep(+stp.getAttribute('data-step')); return; }
    var wfb = t.closest('[data-wf]'); if (wfb) { openStep(+wfb.getAttribute('data-wf')); return; }
    var opt = t.closest('#plist [data-i]'); if (opt) { runHit(+opt.getAttribute('data-i')); return; }
    if (t.closest('#wf [data-close]')) { closeWf(); return; }
    if (t.closest('#pal [data-close]')) { closePal(); return; }
  });
  byId('q').addEventListener('input', function (e) { setFilter({ q: String(e.target.value).slice(0, 60) }); });
  byId('clear').addEventListener('click', function () { setFilter({ q: '', st: 'all', area: 'all' }); });
  byId('dClose').addEventListener('click', function () { closeDrawer(); });
  byId('dScrim').addEventListener('click', function () { closeDrawer(); });
  byId('dPrev').addEventListener('click', function () { stepDrawer(-1); });
  byId('dNext').addEventListener('click', function () { stepDrawer(1); });
  byId('walk').addEventListener('click', function () { openStep(0); });
  byId('wfPrev').addEventListener('click', function () { openStep((S.wf + WFD.length - 1) % WFD.length); });
  byId('wfNext').addEventListener('click', function () { if (S.wf === WFD.length - 1) finish(); else openStep(S.wf + 1); });
  byId('wfAgain').addEventListener('click', function () { S.seen = {}; openStep(0); });
  byId('pq').addEventListener('input', function () { S.pa = 0; renderPal(); });
  byId('plist').addEventListener('mousemove', function (e) {
    var b = e.target.closest('[data-i]');
    if (b && +b.getAttribute('data-i') !== S.pa) { S.pa = +b.getAttribute('data-i'); $$('#plist .opt').forEach(function (o) { o.setAttribute('aria-selected', String(+o.getAttribute('data-i') === S.pa)); }); byId('pq').setAttribute('aria-activedescendant', 'o' + S.pa); }
  });
  byId('pq').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (hits.length) { S.pa = (S.pa + 1) % hits.length; renderPal(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { S.pa = (S.pa - 1 + hits.length) % hits.length; renderPal(); } }
    else if (e.key === 'Enter') { e.preventDefault(); runHit(S.pa); }
  });
  byId('drawer').addEventListener('keydown', function (e) {
    if (active() && /INPUT/.test(active().tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepDrawer(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepDrawer(-1); }
  });
  doc.addEventListener('keydown', function (e) {
    if (host.hidden) return;
    trapTab(e);
    var a = active();
    var typing = a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') { e.preventDefault(); if (byId('pal').hidden) openPal(); else closePal(); return; }
    if (e.key === '/' && !typing && !openBox()) { e.preventDefault(); openPal(); return; }
    if (e.key === 'Escape') {
      if (!byId('pal').hidden) { e.preventDefault(); closePal(); }
      else if (!byId('wf').hidden) { e.preventDefault(); closeWf(); }
      else if (!byId('drawer').hidden) { e.preventDefault(); closeDrawer(); }
      return;
    }
    if (!byId('wf').hidden && !S.done && !typing) {
      if (e.key === 'ArrowRight' && S.wf < WFD.length - 1) openStep(S.wf + 1);
      if (e.key === 'ArrowLeft' && S.wf > 0) openStep(S.wf - 1);
    }
  });
  if (darkQ.addEventListener) darkQ.addEventListener('change', applyMode);

  // ---------- show / hide (the island engine calls these too) ----------
  var api = {
    isOpen: function () { return !host.hidden; },
    show: function (opts) {
      if (!host.hidden) return;
      host.hidden = false;
      host.scrollTop = 0;
      if (fx) fx.kick();
      if (opts && opts.focus) { try { host.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    },
    hide: function () {
      if (host.hidden) return;
      closePal(false); closeWf(); closeDrawer(true);
      host.hidden = true;
      if (fx) fx.kick();
    }
  };
  // ?static=1 asks for the plain text resume, so the portfolio page stays hidden.
  var wantsStatic = /[?&]static=1(&|$)/.test(g.location.search);
  var onRoute = function () {
    if (wantsStatic) { api.hide(); return; }
    var r = schema ? schema.route(g.location.hash) : (/^#island/i.test(g.location.hash) ? '#island' : '');
    if (r === '#island') api.hide(); else api.show();
  };
  g.addEventListener('hashchange', onRoute);

  // ---------- boot ----------
  host.setAttribute('tabindex', '-1');
  applyMode();
  renderFilters();
  renderHow();
  safe('view more', function () {
    clampProj = rowClamp(byId('pgrid'), 'projects');
    clampHow = rowClamp(byId('hows'), 'steps');
    [['jobGrid', 'roles'], ['skillGrid', 'skill groups'], ['eduGrid', 'education cards']].forEach(function (x) { rowClamp(byId(x[0]), x[1]).apply(); });
    clampHow.apply();
  });
  renderProjects();
  onRoute();

  g.DI = g.DI || {};
  g.DI.quickview = api;
  if (g.IslandMonitor) g.IslandMonitor.mark('quickview_ready');
})(window);
