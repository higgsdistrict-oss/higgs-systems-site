/* Native-style menus and bottom sheets for Higgs Systems. */
(function () {
  'use strict';
  if (window.__hsNativePanels) return;
  window.__hsNativePanels = true;

  var root = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SPRING = 'cubic-bezier(.22,1.18,.36,1)';
  var panels = [];

  var css = document.createElement('style');
  css.textContent =
    '.mobile-drawer.hs-panel{top:auto!important;bottom:0!important;left:50%!important;right:auto!important;width:100%!important;max-width:560px!important;max-height:min(86dvh,760px);overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain!important;border:1px solid rgba(244,247,245,.14)!important;border-bottom:0!important;border-radius:26px 26px 0 0!important;padding:0 18px calc(20px + env(safe-area-inset-bottom))!important;box-sizing:border-box;transform:translate3d(-50%,105%,0)!important;visibility:hidden;transition:transform .42s cubic-bezier(.22,1,.36,1),visibility 0s linear .42s!important;background:rgba(12,31,26,.95)!important;box-shadow:0 -18px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1)!important}' +
    '.mobile-drawer.hs-panel.open,.mobile-drawer.hs-panel.is-open{transform:translate3d(-50%,0,0)!important;visibility:visible!important;transition:transform .42s cubic-bezier(.22,1.06,.36,1),visibility 0s!important}' +
    '.mobile-drawer.hs-panel .drawer-head{padding-left:0!important;padding-right:0!important;padding-bottom:12px!important;margin-bottom:4px}' +
    '.mobile-drawer.hs-panel .drawer-links{overflow:visible;padding:12px 0!important}' +
    '.mobile-drawer.hs-panel .drawer-foot,.mobile-drawer.hs-panel>a.btn-primary{margin-top:14px}' +
    '.mobile-drawer.hs-panel .drawer-foot{padding-left:0!important;padding-right:0!important}' +
    '.sheet.hs-sheet{align-items:flex-end!important;overscroll-behavior:contain!important;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}' +
    '.sheet.hs-sheet>.hs-panel{max-height:88dvh;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain!important;border-radius:26px 26px 0 0!important;padding-top:0!important;box-sizing:border-box;animation:none!important}' +
    '.hs-panel{touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain!important}' +
    '.hs-panel *,.hs-panel{overscroll-behavior-y:contain}' +
    '.hs-grab{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:center;height:26px;margin:0;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;flex:0 0 26px}' +
    '.hs-grab::before{content:"";display:block;width:42px;height:5px;border-radius:99px;background:rgba(130,145,139,.65)}' +
    '.mobile-drawer .hs-grab::before{background:rgba(244,247,245,.48)}' +
    '.mobile-drawer.hs-panel .hs-grab{background:rgba(12,31,26,.98)}' +
    '.sheet.hs-sheet .hs-grab{background:inherit}' +
    '.hs-panel.hs-dragging{transition:none!important;user-select:none;-webkit-user-select:none;will-change:transform}' +
    '.drawer-backdrop{overscroll-behavior:contain}' +
    '@media(prefers-reduced-motion:reduce){.mobile-drawer.hs-panel,.mobile-drawer.hs-panel.open,.mobile-drawer.hs-panel.is-open,.drawer-backdrop,.sheet .hs-panel{transition:none!important;animation:none!important}}';
css.textContent +=
 '.sheet.hs-sheet>#sheetBody{background:#0e211b!important;color:#f4f7f5!important;border:1px solid rgba(244,247,245,.13);border-bottom:0;box-shadow:0 -18px 60px rgba(0,0,0,.5)!important}' +
 '.sheet.hs-sheet>#sheetBody .x{top:30px!important;left:18px!important;z-index:6;background:transparent!important;color:#C7D6D0!important;border:0!important;border-radius:50%!important}' +
 '.sheet.hs-sheet>#sheetBody>h2:first-of-type{margin-top:14px!important;margin-left:58px!important;padding-left:4px;min-height:32px}' +
 '.sheet.hs-sheet>#sheetBody h2,.sheet.hs-sheet>#sheetBody h3,.sheet.hs-sheet>#sheetBody h4,.sheet.hs-sheet>#sheetBody p,.sheet.hs-sheet>#sheetBody label,.sheet.hs-sheet>#sheetBody li,.sheet.hs-sheet>#sheetBody b,.sheet.hs-sheet>#sheetBody td,.sheet.hs-sheet>#sheetBody th{color:#f4f7f5}' +
 '.sheet.hs-sheet>#sheetBody .muted{color:#b7c6bf!important}' +
 '.sheet.hs-sheet>#sheetBody .card,.sheet.hs-sheet>#sheetBody .row,.sheet.hs-sheet>#sheetBody .phone,.sheet.hs-sheet>#sheetBody .bubble{background:#173329!important;color:#f4f7f5!important;border-color:rgba(244,247,245,.13)!important}' +
 '.sheet.hs-sheet>#sheetBody input,.sheet.hs-sheet>#sheetBody textarea,.sheet.hs-sheet>#sheetBody select{background:#0a1a16!important;color:#f4f7f5!important;border-color:rgba(244,247,245,.25)!important}' +
 '.mobile-drawer.hs-panel>*{flex-shrink:0}';
  css.textContent += "\n/* Integrated surfaces: same tone and material as the page. */\nhtml body .mobile-drawer.hs-panel,\nhtml body .sheet.hs-sheet > .hs-panel {\n background:#0A1A16 !important; color:#F4F7F5 !important;\n border:0 !important;\n box-shadow:0 -12px 40px rgba(0,0,0,.28) !important;\n backdrop-filter:none !important; -webkit-backdrop-filter:none !important;\n}\nhtml body .hs-panel .hs-grab {\n background:#0A1A16 !important; border:0 !important; box-shadow:none !important;\n margin-left:-18px; margin-right:-18px;\n}\nhtml body .hs-panel .hs-grab::before { background:rgba(244,247,245,.30) !important; }\nhtml body .hs-panel .drawer-head,\nhtml body .hs-panel .drawer-foot,\nhtml body .hs-panel .bar,\nhtml body .hs-panel .industry-sheet-head {\n background:transparent !important; border:0 !important; box-shadow:none !important;\n}\nhtml body .hs-panel .drawer-head { padding-top:0 !important; padding-bottom:4px !important; gap:8px !important; }\nhtml body .hs-panel .drawer-foot { padding-top:0 !important; }\nhtml body .drawer-backdrop { background:rgba(10,26,22,.52) !important; backdrop-filter:blur(6px) !important; -webkit-backdrop-filter:blur(6px) !important; }\nhtml body .sheet.hs-sheet { background:rgba(10,26,22,.52) !important; }\nhtml body .hs-panel :is(#drawerClose,.x,#sheetClose) {\n width:44px !important; height:44px !important; min-width:44px !important; min-height:44px !important;\n flex:0 0 44px; padding:0 !important; border:0 !important; border-radius:50% !important;\n background:transparent !important; box-shadow:none !important; color:#C7D6D0 !important;\n display:inline-flex !important; align-items:center !important; justify-content:center !important;\n isolation:isolate;\n}\nhtml body .hs-panel :is(#drawerClose,.x,#sheetClose)::before {\n content:\"\"; position:absolute; width:30px; height:30px; left:50%; top:50%;\n transform:translate(-50%,-50%); border-radius:50%;\n background:rgba(244,247,245,.055); border:1px solid rgba(244,247,245,.09);\n box-shadow:0 2px 6px rgba(0,0,0,.10);\n backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);\n pointer-events:none; z-index:-1;\n}\nhtml body .hs-panel #drawerClose { position:relative !important; }\nhtml body .hs-panel :is(#drawerClose,.x,#sheetClose) svg { position:relative; width:14px !important; height:14px !important; stroke-width:1.8; }\nhtml body .hs-panel :is(#drawerClose,.x,#sheetClose):hover::before { background:rgba(244,247,245,.10); }\nhtml body .hs-panel :is(#drawerClose,.x,#sheetClose):focus { outline:none; }\nhtml body .hs-panel :is(#drawerClose,.x,#sheetClose):focus-visible { outline:2px solid #5FD3A8; outline-offset:-4px; }\nhtml body .sheet.hs-sheet>#sheetBody h2 { }\nhtml body .mobile-drawer.hs-panel .drawer-list { margin-top:12px; }\nhtml body .mobile-drawer.hs-panel :is(.drawer-list a,.drawer-links a) { border-color:transparent !important; box-shadow:none !important; }\nhtml body .mobile-drawer.hs-panel :is(.drawer-list a.active,.drawer-list a.is-active,.drawer-links a.active,.drawer-links a[aria-current=\"page\"]) {\n background:rgba(95,211,168,.10) !important; border-color:transparent !important; color:#F4F7F5 !important;\n}\nhtml body .hs-panel .lang-select {\n background-color:rgba(244,247,245,.045) !important; border:0 !important; border-radius:12px !important; box-shadow:none !important; color:#C7D6D0 !important;\n}\nhtml body .header-lang-desk .lang-select { background-color:transparent !important; border:0 !important; box-shadow:none !important; color:#C7D6D0 !important; }\n\nhtml body :is(.site-nav,.site-header) {\n border:0 !important; box-shadow:none !important;\n}\nhtml body .site-nav.is-scrolled,\nhtml body .site-header {\n background:rgba(10,26,22,.92) !important;\n backdrop-filter:blur(20px) !important; -webkit-backdrop-filter:blur(20px) !important;\n}\nhtml body :is(.nav-menu-btn,.menu-btn) {\n border:0 !important; background:transparent !important; box-shadow:none !important; border-radius:50% !important;\n}\nhtml body :is(.nav-links,.desk-nav) {\n background:transparent !important; border:0 !important; box-shadow:none !important;\n backdrop-filter:none !important; -webkit-backdrop-filter:none !important;\n}\nhtml body :is(.nav-links,.desk-nav) a { border-color:transparent !important; box-shadow:none !important; border-radius:10px !important; }\nhtml body :is(.nav-links,.desk-nav) a:is(.active,.is-active,[aria-current=\"page\"]) { background:rgba(95,211,168,.10) !important; }\nhtml body :is(.tabs-bar,.mode-pills,.dash-filters,.wipe-toggle) {\n background:transparent !important; border:0 !important; box-shadow:none !important; padding-inline:0 !important;\n}\nhtml body :is(.dash-filter-btn,.wipe-toggle button) { border-color:transparent !important; box-shadow:none !important; border-radius:10px !important; min-height:44px; }\nhtml body :is(.dash-filter-btn,.wipe-toggle button)[aria-pressed=\"true\"] { background:rgba(95,211,168,.12) !important; }\nhtml body .dash-topbar { border:0 !important; }\nhtml body :is(.industries-section,.macro-section,.split-section,.dash-section,.pricing-section) { border-top:0 !important; }\nhtml body .toast {\n background:#10241E !important; color:#F4F7F5 !important; border:0 !important; border-radius:14px !important;\n box-shadow:0 8px 28px rgba(0,0,0,.25) !important;\n}\n\nhtml body .sheet.hs-sheet > .in.hs-panel:not(.hs-dark) { background:#F7F5F0 !important;color:#0B2A24 !important; }\nhtml body .sheet.hs-sheet > .in.hs-panel:not(.hs-dark) .hs-grab { background:#F7F5F0 !important;margin-left:-16px;margin-right:-16px; }\nhtml body .sheet.hs-sheet > .in.hs-panel:not(.hs-dark) .hs-grab::before { background:rgba(11,42,36,.25) !important; }\nhtml body .sheet.hs-sheet > .in.hs-panel:not(.hs-dark) #sheetClose { color:#14443A !important;position:relative !important; }\nhtml body .sheet.hs-sheet > .in.hs-panel:not(.hs-dark) #sheetClose::before { background:rgba(11,42,36,.045);border-color:rgba(11,42,36,.08);box-shadow:none; }\nhtml body .sheet.hs-sheet:has(> .in.hs-panel:not(.hs-dark)) { background:rgba(11,42,36,.30) !important; }\n";
  css.textContent += "\nhtml body .industries-sheet .hs-panel #sheetClose { position:relative !important; inset:auto !important; }\nhtml body body .sheet.hs-sheet > .hs-panel .x,\nhtml body body .hs-panel #drawerClose,\nhtml body body .hs-panel #sheetClose {\n background:transparent !important; border:0 !important; border-radius:50% !important; box-shadow:none !important;\n}\nhtml body body .hs-panel :is(#drawerClose,.x,#sheetClose)::before {\n z-index:0;\n background:rgba(244,247,245,.065);\n}\nhtml body body .sheet.hs-sheet > .in.hs-panel:not(.hs-dark) #sheetClose::before { background:rgba(11,42,36,.045); }\n";
  css.textContent += ".hs-panel:focus{outline:none!important}";
  document.head.appendChild(css);

  var historyOwner = null;
  var waitingBack = false;
  var queuedHistory = null;
  var leaving = false;

  function topPanel() {
    for (var i = panels.length - 1; i >= 0; i--) if (panels[i].open) return panels[i];
    return null;
  }

  function pushHistory(p) {
    if (historyOwner === p) return;
    if (waitingBack) { queuedHistory = p; return; }
    if (historyOwner && !historyOwner.open) historyOwner = null;
    if (historyOwner) return;
    try {
      var state = {};
      if (history.state && typeof history.state === 'object') {
        for (var k in history.state) if (Object.prototype.hasOwnProperty.call(history.state, k)) state[k] = history.state[k];
      }
      state.hsPanel = p.id;
      history.pushState(state, '', location.href);
      historyOwner = p;
    } catch (_) {}
  }

  function releaseHistory(p) {
    if (queuedHistory === p) { queuedHistory = null; return; }
    if (historyOwner !== p) return;
    historyOwner = null;
    if (leaving) { leaving = false; return; }
    try {
      if (history.state && history.state.hsPanel === p.id) {
        waitingBack = true;
        history.back();
        setTimeout(function () {
          if (waitingBack) {
            waitingBack = false;
            var q = queuedHistory; queuedHistory = null;
            if (q && q.open) pushHistory(q);
          }
        }, 800);
      }
    } catch (_) { waitingBack = false; }
  }

  window.addEventListener('popstate', function () {
    if (waitingBack) {
      waitingBack = false;
      var q = queuedHistory; queuedHistory = null;
      if (q && q.open) pushHistory(q);
      return;
    }
    if (historyOwner) {
      var p = historyOwner;
      historyOwner = null;
      stop(p);
      closeNow(p);
    } else {
      var t = topPanel();
      if (t) closeNow(t);
    }
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var p = null;
    panels.forEach(function (x) { if (x.open && x.panel.contains(a)) p = x; });
    if (!p) return;
    leaving = true;
    var href = a.getAttribute('href') || '';
    try {
      var target = new URL(href, location.href);
      if (href.charAt(0) === '#' && historyOwner === p && history.state && history.state.hsPanel === p.id) {
        // Reuse the panel's history entry for a same-page anchor.
        e.preventDefault();
        history.replaceState(null, '', target.href);
        historyOwner = null;
        var dest = document.getElementById(decodeURIComponent(target.hash.slice(1)));
        if (dest) dest.scrollIntoView({ behavior: reduceQuery.matches ? 'auto' : 'smooth' });
      }
    } catch (_) {}
    setTimeout(function () {
      if (historyOwner === p && !p.open) {
        historyOwner = null;
      }
      leaving = false;
    }, 300);
  }, true);

  function base(p) { return p.kind === 'drawer' ? 'translate3d(calc(-50% + ' : ''; }
  function setPos(p, x, y) {
    var value = p.kind === 'drawer'
      ? 'translate3d(calc(-50% + ' + x.toFixed(2) + 'px),' + y.toFixed(2) + 'px,0)'
      : 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    p.panel.classList.add('hs-dragging');
    p.panel.style.setProperty('transform', value, 'important');
  }
  function clear(p) {
    stop(p);
    p.panel.classList.remove('hs-dragging');
    p.panel.style.removeProperty('transform');
  }
  function stop(p) {
    if (p.frame) cancelAnimationFrame(p.frame);
    p.frame = 0;
    if (p.timer) clearTimeout(p.timer);
    p.timer = 0;
  }

  function springTo(p, axis, from, to, velocity, done) {
    stop(p);
    function render(v) {
      if (axis === 'x') setPos(p, v, 0);
      else setPos(p, 0, v);
    }
    if (reduceQuery.matches) { render(to); if (done) done(); return; }
    var v = from, vel = velocity || 0, last = performance.now(), start = last;
    function tick(now) {
      var dt = Math.min(32, Math.max(0, now - last)) / 1000;
      last = now;
      var steps = 4, h = dt / steps;
      for (var i = 0; i < steps; i++) {
        var force = -380 * (v - to) - 36 * vel;
        vel += force * h;
        v += vel * h;
      }
      var reachedExit = to !== 0 && ((to > 0 && v >= to - 4) || (to < 0 && v <= to + 4));
      if (reachedExit || (Math.abs(v - to) < .5 && Math.abs(vel) < 12) || now - start > 900) {
        p.frame = 0;
        render(to);
        if (done) done();
        return;
      }
      render(v);
      p.frame = requestAnimationFrame(tick);
    }
    var finished = false;
    function wrapped(now) {
      if (finished) return;
      var before = p.frame;
      tick(now);
    }
    // A timer completes the action if the browser suspends animation frames.
    p.timer = setTimeout(function () {
      p.timer = 0;
      stop(p);
      render(to);
      if (done) done();
    }, 1100);
    var originalDone = done;
    done = function () { if (p.timer) clearTimeout(p.timer); p.timer = 0; if (originalDone) originalDone(); };
    p.frame = requestAnimationFrame(tick);
  }

  function closeNow(p) {
    if (!p.isOpen()) return;
    if (p.kind === 'drawer') {
      var close = document.getElementById('drawerClose');
      if (close) close.click();
      else {
        p.shell.classList.remove('open', 'is-open');
        var bd = document.getElementById('drawerBackdrop');
        if (bd) bd.classList.remove('open', 'is-open');
      }
    } else if (typeof window.closeSheet === 'function' && p.kind === 'demo') {
      window.closeSheet();
    } else {
      p.shell.classList.remove('open', 'show');
    }
    sync(p);
  }

  function dismiss(p, axis, from, velocity) {
    axis = axis || 'y';
    from = from || 0;
    if (p.closing) return;
    p.closing = true;
    var rect = p.panel.getBoundingClientRect();
    var to = axis === 'x'
      ? (from < 0 ? -rect.width - 24 : rect.width + 24)
      : Math.max(rect.height, 200) + 24;
    // Avoid jumping back to the original drawer position at the end of the animation.
    springTo(p, axis, from, to, velocity || 0, function () {
      closeNow(p);
      p.closing = false;
      if (p.kind === 'drawer') {
        p.panel.classList.add('hs-dragging');
        p.panel.style.removeProperty('transform');
        void p.panel.offsetWidth;
        requestAnimationFrame(function () { if (!p.isOpen()) p.panel.classList.remove('hs-dragging'); });
      } else clear(p);
    });
  }

  function ensureHandle(p) {
    var h = p.panel.querySelector(':scope > .hs-grab');
    if (!h) {
      h = document.createElement('div');
      h.className = 'hs-grab';
      h.setAttribute('aria-hidden', 'true');
      p.panel.insertBefore(h, p.panel.firstChild);
    }
    h.style.removeProperty('background-color');
    return h;
  }

  var previousOverflow = null;
  var lockCount = 0;
  function updateLock() {
    var open = panels.some(function (p) { return p.open; });
    root.classList.toggle('hs-panel-open', open);
    if (window.__hsLenis) {
      if (open) window.__hsLenis.stop();
      else window.__hsLenis.start();
    }
  }

  function sync(p) {
    var open = p.isOpen();
    ensureHandle(p);
    if (p.kind === 'drawer') {
      p.panel.inert = !open;
    }
    if (open === p.open) return;
    p.open = open;
    if (open) {
      p.returnFocus = document.activeElement;
      p.closing = false;
      clear(p);
      p.panel.scrollTop = 0;
      pushHistory(p);
      if (p.kind !== 'drawer' && !reduceQuery.matches) {
        var h = p.panel.getBoundingClientRect().height || 300;
        springTo(p, 'y', h, 0, 0, function () { clear(p); });
      }
      if (p.kind !== 'drawer') {
        var c = p.panel.querySelector('.x,#sheetClose,button');
        try { p.panel.setAttribute("tabindex","-1"); p.panel.focus({ preventScroll: true }); } catch (_) {}
      }
    } else {
      p.closing = false;
      if (p.kind !== 'drawer') clear(p);
      releaseHistory(p);
      if (p.kind !== 'drawer' && p.returnFocus && document.contains(p.returnFocus)) {
        try { p.returnFocus.focus({ preventScroll: true }); } catch (_) {}
      }
    }
    updateLock();
  }

  function setup(p) {
    panels.push(p);
    p.panel.classList.add('hs-panel');
    p.panel.setAttribute('data-lenis-prevent', '');
    if (p.kind !== 'drawer') {
      p.shell.classList.add('hs-sheet');
      p.shell.setAttribute('data-lenis-prevent', '');
    }
    p.shell.setAttribute('role', 'dialog');
    p.shell.setAttribute('aria-modal', 'true');
    ensureHandle(p);

    var g = null, suppressClick = false;

    p.panel.addEventListener('pointerdown', function (e) {
      if (!p.open || p.closing) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('input,textarea,select,[contenteditable="true"],.editing')) return;
      g = {
        id: e.pointerId, sx: e.clientX, sy: e.clientY,
        x: e.clientX, y: e.clientY, t: performance.now(),
        axis: null, dx: 0, dy: 0, vx: 0, vy: 0,
        handle: !!e.target.closest('.hs-grab'),
        atTop: p.panel.scrollTop <= 0
      };
    });

    p.panel.addEventListener('touchmove', function (e) {
      if (!g || !e.touches.length) return;
      var dx = e.touches[0].clientX - g.sx;
      var dy = e.touches[0].clientY - g.sy;
      if (g.axis || g.handle || Math.abs(dx) > Math.abs(dy) || (dy > 0 && p.panel.scrollTop <= 0)) {
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });

    p.panel.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      var dx = e.clientX - g.sx, dy = e.clientY - g.sy;
      if (!g.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) g.axis = 'x';
        else if (g.handle || (dy > 0 && p.panel.scrollTop <= 0)) g.axis = 'y';
        else { g = null; return; }
        stop(p);
        try { p.panel.setPointerCapture(e.pointerId); } catch (_) {}
      }
      var now = performance.now(), dt = Math.max(1, now - g.t);
      g.vx = (e.clientX - g.x) / dt * 1000;
      g.vy = (e.clientY - g.y) / dt * 1000;
      g.x = e.clientX; g.y = e.clientY; g.t = now;
      g.dx = dx; g.dy = dy;
      if (g.axis === 'x') setPos(p, dx, 0);
      else setPos(p, 0, dy < 0 ? dy * .18 : dy);
      if (e.cancelable) e.preventDefault();
    });

    function end(e) {
      if (!g || e.pointerId !== g.id) return;
      var d = g; g = null;
      if (!d.axis) return;
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 350);
      var horizontal = d.axis === 'x';
      var value = horizontal ? d.dx : Math.max(0, d.dy);
      var velocity = horizontal ? d.vx : d.vy;
      if (performance.now() - d.t > 100) velocity = 0;
      var size = horizontal ? p.panel.getBoundingClientRect().width : p.panel.getBoundingClientRect().height;
      var distance = Math.abs(value);
      var threshold = horizontal ? Math.min(120, Math.max(80,size * .28)) : Math.min(140, Math.max(90,size * .28));
      var flick = distance > 50 && Math.abs(velocity) > 800 && Math.sign(velocity) === Math.sign(value);
      if (e.type !== 'pointercancel' && (distance > threshold || flick)) {
        dismiss(p, d.axis, value, velocity);
      } else {
        springTo(p, d.axis, horizontal ? d.dx : (d.dy < 0 ? d.dy * .18 : d.dy), 0, velocity, function () { clear(p); });
      }
    }
    p.panel.addEventListener('pointerup', end);
    p.panel.addEventListener('pointercancel', end);
    p.panel.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); suppressClick = false; }
    }, true);

    var backdrop = p.kind === 'drawer' ? document.getElementById('drawerBackdrop') : p.shell;
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target !== backdrop || !p.isOpen()) return;
        // Let no underlying close skip the spring animation.
        e.preventDefault();
        e.stopImmediatePropagation();
        dismiss(p, 'y', 0, 500);
      }, true);
      backdrop.addEventListener('touchmove', function (e) {
        if (e.target === backdrop && e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    var close = p.kind === 'drawer' ? document.getElementById('drawerClose') : null;
    var shellToWatch = p.kind === 'drawer' ? p.panel : p.shell;
    new MutationObserver(function () { sync(p); }).observe(shellToWatch, { attributes: true, attributeFilter: ['class'] });
    if (p.kind === 'demo') {
      new MutationObserver(function () { ensureHandle(p); }).observe(p.panel, { childList: true });
    }
    p.open = false;
    p.panel.inert = false;
    if (p.kind === 'drawer') p.panel.inert = !p.isOpen();
    sync(p);
  }

  document.addEventListener('keydown', function (e) {
    var p = topPanel();
    if (!p) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      dismiss(p, 'y', 0, 500);
      return;
    }
    if (e.key === 'Tab') {
      var els = Array.prototype.filter.call(p.panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'), function (el) {
        return el.getClientRects().length > 0;
      });
      if (!els.length) return;
      var first = els[0], last = els[els.length - 1];
      if (e.shiftKey && (document.activeElement === first || !p.panel.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !p.panel.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  }, true);

  function contain(e) {
    var p = topPanel();
    if (!p) return;
    if (!p.panel.contains(e.target)) {
      if (e.cancelable) e.preventDefault();
    }
  }
  document.addEventListener('touchmove', contain, { passive: false });
  document.addEventListener('wheel', function (e) {
    var p = topPanel();
    if (!p) return;
    if (!p.panel.contains(e.target)) { e.preventDefault(); return; }
    var el = p.panel;
    var atTop = el.scrollTop <= 0 && e.deltaY < 0;
    var atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && e.deltaY > 0;
    if (atTop || atBottom) e.preventDefault();
  }, { passive: false });

  function init() {
    var drawer = document.getElementById('mobileDrawer');
    if (drawer) setup({
      id: 'menu', kind: 'drawer', shell: drawer, panel: drawer,
      isOpen: function () { return drawer.classList.contains('open') || drawer.classList.contains('is-open'); }
    });
    var sheet = document.getElementById('sheet');
    if (sheet) {
      var inner = sheet.querySelector('.in') || document.getElementById('sheetBody');
      if (inner) {
        var isApp = !!sheet.querySelector('.in');
        setup({
          id: 'sheet', kind: isApp ? 'app' : 'demo', shell: sheet, panel: inner,
          isOpen: function () { return sheet.classList.contains('open') || sheet.classList.contains('show'); }
        });
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
