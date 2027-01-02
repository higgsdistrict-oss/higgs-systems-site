/* Higgs Systems v2 — Navigation, Interactive Hero, Accessible Tabs, Lazy Video & Reveals */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) document.documentElement.classList.add('js-ready');

  /* 1. Left-handed mobile drawer */
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('mobileDrawer');
  var backdrop = document.getElementById('drawerBackdrop');
  var closeBtn = document.getElementById('drawerClose');

  function setDrawer(open) {
    if (!drawer || !backdrop || !menuBtn) return;
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && closeBtn) closeBtn.focus();
    if (!open) menuBtn.focus();
  }

  if (menuBtn) menuBtn.addEventListener('click', function () { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) setDrawer(false);
  });

  /* 2. Language switcher (wire into existing i18n.js if loaded) */
  if (typeof window.applyI18n === 'function') window.applyI18n();
  document.querySelectorAll('[data-lang-slot]').forEach(function (slot) {
    if (!window.LANGS) return;
    var sel = document.createElement('select');
    sel.className = 'lang-select';
    sel.setAttribute('aria-label', 'Language');
    window.LANGS.forEach(function (pair) {
      var opt = document.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1];
      if (pair[0] === window.LANG) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function (e) {
      try { localStorage.setItem('hs-lang', e.target.value); } catch (_) {}
      var u = new URL(location.href);
      u.searchParams.set('lang', e.target.value);
      location.href = u.toString();
    });
    slot.appendChild(sel);
  });

  /* 3. Interactive Hero Phone Switcher */
  var heroData = {
    trades: {
      title: 'Bramblewick Heating',
      sub: 'Quote to Paid · demo',
      kpis: [['12', 'Done'], ['2', 'Due'], ['0', 'Late']],
      rows: [
        ['Boiler service + valve', '£185', 'pill-warn'],
        ['M. Whitaker accepted', 'Booked Tue', 'pill-ok'],
        ['Job #214 · 3 photos', 'Complete', 'pill-ok'],
        ['Invoice #214 · £185', 'Paid', 'pill-pine']
      ],
      toast: 'Auto-reminder paid · £185 received'
    },
    salons: {
      title: 'Quillmere Studio',
      sub: 'Book & Remind · demo',
      kpis: [['18', 'Booked'], ['1', 'Waitlist'], ['0', 'No-shows']],
      rows: [
        ['Cut & finish · 10:30', 'Confirmed', 'pill-ok'],
        ['Colour refresh · £85', 'Deposit paid', 'pill-pine'],
        ['24h SMS reminder', 'Sent', 'pill-ok'],
        ['Fri 14:00 slot refilled', 'Waitlist', 'pill-warn']
      ],
      toast: 'Cancelled slot filled from waitlist in 4 min'
    },
    care: {
      title: 'Alderfen House',
      sub: 'Shift & Notes · demo',
      kpis: [['21', 'Shifts'], ['100%', 'Covered'], ['14', 'Notes']],
      rows: [
        ['Mon Early · 07:00–15:00', 'Covered', 'pill-ok'],
        ['Fri Late · sick cover', 'Tamsin H.', 'pill-pine'],
        ['Medication log · Suite 4', 'Signed', 'pill-ok'],
        ['Training matrix check', 'All valid', 'pill-ok']
      ],
      toast: 'Cover found: trained, under hours, accepted'
    }
  };

  var heroPills = document.querySelectorAll('[data-hero-mode]');
  function renderHeroMode(key) {
    var d = heroData[key];
    if (!d) return;
    var titleEl = document.getElementById('heroAppTitle');
    var subEl = document.getElementById('heroAppSub');
    var kpiEl = document.getElementById('heroKpis');
    var rowsEl = document.getElementById('heroRows');
    var toastEl = document.getElementById('heroToast');
    if (titleEl) titleEl.textContent = d.title;
    if (subEl) subEl.textContent = d.sub;
    if (kpiEl) {
      kpiEl.innerHTML = d.kpis.map(function (k) {
        return '<div class="phone-kpi"><b class="num">' + k[0] + '</b><span>' + k[1] + '</span></div>';
      }).join('');
    }
    if (rowsEl) {
      rowsEl.innerHTML = d.rows.map(function (r) {
        return '<div class="sim-row"><span>' + r[0] + '</span><span class="pill-tag ' + r[2] + '">' + r[1] + '</span></div>';
      }).join('');
    }
    if (toastEl) toastEl.textContent = d.toast;
    heroPills.forEach(function (btn) {
      btn.setAttribute('aria-selected', btn.getAttribute('data-hero-mode') === key ? 'true' : 'false');
    });
  }
  heroPills.forEach(function (btn) {
    btn.addEventListener('click', function () {
      renderHeroMode(btn.getAttribute('data-hero-mode'));
    });
  });

  /* 4. Accessible ARIA Tabs (click + Left/Right/Home/End keys) */
  document.querySelectorAll('[data-tabs]').forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(group.querySelectorAll('[role="tabpanel"]'));

    function activate(tab, moveFocus) {
      var target = tab.getAttribute('aria-controls');
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute('aria-selected', sel ? 'true' : 'false');
        t.tabIndex = sel ? 0 : -1;
      });
      panels.forEach(function (p) {
        var show = p.id === target;
        p.hidden = !show;
        var vid = p.querySelector('video');
        if (vid) {
          if (show && !reduce) {
            hydrateVideo(vid);
            vid.play().catch(function () {});
          } else {
            vid.pause();
          }
        }
      });
      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activate(next, true); }
      });
    });
  });

  /* 5. Lazy-load muted looping demo videos */
  function hydrateVideo(vid) {
    if (vid.dataset.loaded) return;
    vid.dataset.loaded = '1';
    vid.querySelectorAll('source[data-src]').forEach(function (s) {
      s.src = s.getAttribute('data-src');
    });
    vid.load();
  }

  var lazyVideos = document.querySelectorAll('video[data-lazy-video]');
  if (lazyVideos.length && !reduce && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          hydrateVideo(v);
          v.play().catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { rootMargin: '140px' });
    lazyVideos.forEach(function (v) { vio.observe(v); });
  }

  /* 6. Scroll Reveal Observer */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && !reduce && 'IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          rio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();

/* === HIGGS SYSTEMS FLUID SCROLL & VARIED PAGE MOTION (v2) === */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Whole-row tinting for any sim-row/prow containing ok/warn status text (no right-side pill boxes)
  document.querySelectorAll('.sim-row, .prow').forEach(function (row) {
    if (row.querySelector('.pill-ok, .badge-mint')) row.classList.add('row-mint');
    else if (row.querySelector('.pill-warn, .badge-warn')) row.classList.add('row-amber');
  });

  if (reduce) return;

  // Determine relative path to assets/vendor/
  var scriptEl = document.querySelector('script[src*="site.js"]');
  var prefix = scriptEl ? '../'.repeat(scriptEl.getAttribute('src').split('../').length - 1) || './' : './';

  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = cb;
    document.head.appendChild(s);
  }

  function initFluidMotion() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Fluid Lenis across every subpage
    if (typeof window.Lenis !== 'undefined') {
      var lenis = new window.Lenis({
        lerp: 0.11,
        smoothWheel: true,
        syncTouch: true,
        touchMultiplier: 1.15
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    // Motion 1: Gentle parallax drift on cinematic subpage hero backdrops (varied from homepage wipe!)
    var cinemaBg = document.querySelector('.page-cinema-bg');
    if (cinemaBg) {
      gsap.fromTo(cinemaBg, { yPercent: -3, scale: 1.04 }, {
        yPercent: 9, scale: 1.0, ease: 'none',
        scrollTrigger: { trigger: cinemaBg.parentElement, start: 'top top', end: 'bottom top', scrub: 0.45 }
      });
    }

    // Motion 2: Subtle top scroll-progress rail on reading/process pages
    var bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    gsap.to(bar, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.25 }
    });

    // Motion 3: Tasteful glass-card rises per section (staggered cleanly, never hiding above-fold)
    var cards = gsap.utils.toArray('.card, .plan-standard, .plan-bespoke, .faq, .iv-card');
    cards.forEach(function (el, idx) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) return;
      gsap.from(el, {
        y: 22, opacity: 0, scale: 0.98, duration: 0.55,
        delay: (idx % 3) * 0.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  loadScript(prefix + 'assets/vendor/gsap.min.js', function () {
    loadScript(prefix + 'assets/vendor/ScrollTrigger.min.js', function () {
      loadScript(prefix + 'assets/vendor/lenis.min.js', initFluidMotion);
    });
  });
})();
