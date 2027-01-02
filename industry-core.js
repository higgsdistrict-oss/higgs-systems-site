/* Higgs Systems industry demos. All businesses, people and records are made up. Nothing is sent anywhere. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var gbp = function (n) { return '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var nowHM = function () { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- shared UI ---------- */
  function UI(root, key, seedFn) {
    var self = this;
    this.root = root; this.key = key;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { saved = null; }
    this.S = saved && saved.v === 1 ? saved : seedFn();
    this.tab = null;
    root.classList.add('ip-demo');
    root.innerHTML = '<div class="idm-top"><div><h3 class="idm-biz"></h3><p>Working demo · example data only</p></div><button type="button" class="idm-reset">Reset demo</button></div>' +
      '<div class="idm-tabs" role="tablist" aria-label="Demo sections"></div><div class="idm-body" role="tabpanel" tabindex="-1"></div>';
    this.tabsEl = root.querySelector('.idm-tabs');
    this.body = root.querySelector('.idm-body');
    root.querySelector('.idm-reset').addEventListener('click', function () { self.S = seedFn(); self.save(); self.render(); self.toast('Demo reset to the example data'); });
    this.tabsEl.addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (b) self.go(b.dataset.tab); });
    this.tabsEl.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var tabs = Array.prototype.slice.call(self.tabsEl.querySelectorAll('[role=tab]'));
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); self.go(n.dataset.tab);
    });
    this.body.addEventListener('click', function (e) { self.onClick(e); });
    this.ensureLayers();
  }
  UI.prototype.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.S)); } catch (e) {} };
  UI.prototype.log = function (who, txt) { this.S.log = this.S.log || []; this.S.log.unshift({ t: nowHM(), who: who, txt: txt }); };
  UI.prototype.mount = function (def) {
    this.def = def;
    this.root.querySelector('.idm-biz').textContent = def.biz;
    this.tabsEl.innerHTML = def.tabs.map(function (t) { return '<button type="button" role="tab" class="idm-tab" data-tab="' + t[0] + '" aria-selected="false">' + esc(t[1]) + '</button>'; }).join('');
    var want = (location.hash.match(/tab=([a-z]+)/) || [])[1];
    this.go(def.tabs.some(function (t) { return t[0] === want; }) ? want : def.tabs[0][0]);
  };
  UI.prototype.go = function (tab) {
    this.tab = tab;
    var self = this;
    Array.prototype.forEach.call(this.tabsEl.querySelectorAll('[role=tab]'), function (b) { var on = b.dataset.tab === tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on && b.scrollIntoView) { var r = b.getBoundingClientRect(), p = self.tabsEl.getBoundingClientRect(); if (r.left < p.left || r.right > p.right - 30) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } });
    this.render();
  };
  UI.prototype.render = function () { this.body.innerHTML = this.def.views[this.tab](this); this.save(); };
  UI.prototype.onClick = function (e) {
    var b = e.target.closest('[data-act]'); if (!b || !this.body.contains(b)) return;
    var fn = this.def.actions[b.dataset.act]; if (fn) { fn(this, b.dataset, b); }
  };
  UI.prototype.ensureLayers = function () {
    if (document.getElementById('idmSheet')) return;
    var d = document.createElement('div');
    d.innerHTML = '<div class="idm-scrim" id="idmScrim"></div><div class="idm-sheet" id="idmSheet" role="dialog" aria-modal="true" aria-labelledby="idmSheetTitle" aria-hidden="true">' +
      '<div class="idm-grab" id="idmGrab" aria-hidden="true"><i></i></div>' +
      '<div class="idm-shead"><button type="button" class="idm-close" id="idmClose" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3 id="idmSheetTitle"></h3></div>' +
      '<div class="idm-sbody" id="idmSheetBody"></div></div><div class="idm-toast" id="idmToast" role="status" aria-live="polite"></div>';
    while (d.firstChild) document.body.appendChild(d.firstChild);
    var sheet = document.getElementById('idmSheet'), scrim = document.getElementById('idmScrim');
    document.getElementById('idmClose').addEventListener('click', closeSheet);
    scrim.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('show')) closeSheet(); });
    window.addEventListener('popstate', function () { if (sheet.classList.contains('show')) closeSheet(true); });
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var ui = window.__idmActive; if (!ui) return;
      if (b.dataset.act === 'close') { closeSheet(); return; }
      var fn = ui.def.actions[b.dataset.act]; if (fn) fn(ui, b.dataset, b);
    });
    // Drag to dismiss: follows the finger, closes past a third of the height or on a flick.
    var startY = 0, dy = 0, t0 = 0, dragging = false, fromGrab = false;
    var body = document.getElementById('idmSheetBody');
    sheet.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      fromGrab = !!e.target.closest('.idm-grab, .idm-shead');
      if (!fromGrab && body.scrollTop > 0) return;
      startY = e.touches[0].clientY; dy = 0; t0 = Date.now(); dragging = true;
    }, { passive: true });
    sheet.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      dy = e.touches[0].clientY - startY;
      if (dy < 0) dy = 0;
      if (dy > 0) { sheet.classList.add('drag'); sheet.style.transform = 'translate3d(0,' + dy + 'px,0)'; if (e.cancelable) e.preventDefault(); }
    }, { passive: false });
    var end = function () {
      if (!dragging) return; dragging = false;
      sheet.classList.remove('drag'); sheet.style.transform = '';
      var v = dy / Math.max(1, Date.now() - t0);
      if (dy > sheet.offsetHeight / 3 || (dy > 40 && v > 0.5)) closeSheet();
    };
    sheet.addEventListener('touchend', end); sheet.addEventListener('touchcancel', end);
  };
  var pushed = false, lastFocus = null;
  function openSheet(ui, title, html) {
    window.__idmActive = ui;
    var sheet = document.getElementById('idmSheet');
    lastFocus = document.activeElement;
    document.getElementById('idmSheetTitle').textContent = title;
    document.getElementById('idmSheetBody').innerHTML = html;
    document.getElementById('idmSheetBody').scrollTop = 0;
    sheet.classList.add('show'); sheet.setAttribute('aria-hidden', 'false');
    document.getElementById('idmScrim').classList.add('show');
    document.documentElement.style.overflow = 'hidden';
    if (!pushed) { try { history.pushState({ idmSheet: 1 }, ''); pushed = true; } catch (e) {} }
    setTimeout(function () { document.getElementById('idmClose').focus({ preventScroll: true }); }, 60);
  }
  function closeSheet(fromPop) {
    var sheet = document.getElementById('idmSheet'); if (!sheet) return;
    sheet.classList.remove('show'); sheet.setAttribute('aria-hidden', 'true'); sheet.style.transform = '';
    document.getElementById('idmScrim').classList.remove('show');
    document.documentElement.style.overflow = '';
    if (pushed && fromPop !== true) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  function refreshSheet(title, html) { document.getElementById('idmSheetTitle').textContent = title; document.getElementById('idmSheetBody').innerHTML = html; }
  var toastT;
  UI.prototype.toast = function (t) { var e = document.getElementById('idmToast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('show'); }, 2600); };
  UI.prototype.sheet = function (title, html) { openSheet(this, title, html); };
  UI.prototype.reshow = function (title, html) { refreshSheet(title, html); };

  /* ---------- row helpers ---------- */
  function row(o) {
    var tag = o.act ? 'button' : 'div';
    var attrs = o.act ? ' type="button" data-act="' + o.act + '"' + Object.keys(o.data || {}).map(function (k) { return ' data-' + k + '="' + esc(o.data[k]) + '"'; }).join('') : '';
    return '<li class="idm-item ' + (o.tone || '') + '"><' + tag + ' class="idm-rowbtn' + (o.act ? '' : ' static') + '"' + attrs + '>' +
      '<span class="idm-lead">' + esc(o.lead) + '</span><span class="idm-main"><b>' + esc(o.title) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</span>' +
      '<span class="idm-state">' + esc(o.state || '') + '</span></' + tag + '>' + (o.extra || '') + '</li>';
  }
  function list(rows) { return '<ul class="idm-list">' + (rows.length ? rows.join('') : '<li class="idm-empty">Nothing here yet.</li>') + '</ul>'; }
  function head(t, s) { return '<h4 class="idm-h">' + esc(t) + (s ? '<span>' + esc(s) + '</span>' : '') + '</h4>'; }
  function note(t) { return '<p class="idm-note">' + esc(t) + '</p>'; }
  function btn(label, act, data, primary) { return '<button type="button" class="idm-btn' + (primary ? ' primary' : '') + '" data-act="' + act + '"' + Object.keys(data || {}).map(function (k) { return ' data-' + k + '="' + esc(data[k]) + '"'; }).join('') + '>' + esc(label) + '</button>'; }
  function seg(act, options, current, key) {
    return '<div class="idm-seg" role="group">' + options.map(function (o) { return '<button type="button" data-act="' + act + '" data-' + (key || 'v') + '="' + esc(o[0]) + '" aria-pressed="' + (o[0] === current ? 'true' : 'false') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  }
  function stats(items) { return '<div class="idm-stats">' + items.map(function (i) { return '<div class="idm-stat"><b>' + esc(i[0]) + '</b><span>' + esc(i[1]) + '</span></div>'; }).join('') + '</div>'; }
  function field(label, id, value, type) { return '<label class="idm-field"><span>' + esc(label) + '</span><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value || '') + '"></label>'; }
  function select(label, id, options, value) { return '<label class="idm-field"><span>' + esc(label) + '</span><select id="' + id + '">' + options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function logView(ui, title) {
    var L = ui.S.log || [];
    return head(title || 'Activity log', L.length + ' entries') + list(L.map(function (l) { return row({ lead: l.t, title: l.txt, sub: l.who }); }));
  }

  window.HSIndustry = { UI: UI, esc: esc, gbp: gbp, nowHM: nowHM, DAYS: DAYS, row: row, list: list, head: head, note: note, btn: btn, seg: seg, stats: stats, field: field, select: select, val: val, logView: logView, closeSheet: closeSheet, defs: {} };
})();
