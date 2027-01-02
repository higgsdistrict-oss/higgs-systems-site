/* ==========================================================================
   Higgs Systems — Fluid Unpinned Scroll & Interactive UI Controller (v2)
   Whole screen keeps scrolling as the chaos-to-calm wipe sweeps across.
   ========================================================================== */
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Floating header scroll state

  // One shared scroll loop. Geometry is cached outside scrolling.
  const scrollBus = (() => {
    const subscribers = [];
    let raf = 0;
    let dirty = true;
    let last = -1;
    function frame(now) {
      raf = 0;
      if (dirty) {
        subscribers.forEach(s => { if (s.measure) s.measure(); });
        dirty = false;
      }
      const y = window.scrollY;
      const changed = y !== last;
      last = y;
      let active = false;
      for (const s of subscribers) {
        try { if (s.update(y, now, changed)) active = true; }
        catch (e) { console.error(e); }
      }
      if (active) wake();
    }
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }
    function invalidate() { dirty = true; wake(); forceAll(); }
    function forceAll() { last = -1; }
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("load", invalidate, { once: true });
    if ("ResizeObserver" in window) {
      let first = true;
      new ResizeObserver(() => { if (first) { first = false; return; } invalidate(); }).observe(document.body);
    }
    return {
      add(s) { subscribers.push(s); invalidate(); },
      wake,
      invalidate
    };
  })();
  window.__hsScroll = scrollBus;
  const documentTop = el => {
    let top = 0;
    for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
    return top;
  };
  scrollBus.top = documentTop;

  const nav = document.querySelector(".site-nav");
  let navScrolled = null;
  scrollBus.add({ update(y) {
    const next = y > 24;
    if (nav && next !== navScrolled) {
      nav.classList.toggle("is-scrolled", next);
      navScrolled = next;
    }
    return false;
  }});

  // 2. Left-handed mobile drawer
  const menuBtn = document.getElementById("menuBtn");
  const closeBtn = document.getElementById("drawerClose");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");

  const setDrawer = (open) => {
    if (!drawer || !backdrop || !menuBtn) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) closeBtn?.focus();
    else menuBtn.focus();
  };

  menuBtn?.addEventListener("click", () => setDrawer(true));
  closeBtn?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));
  drawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer?.classList.contains("is-open")) setDrawer(false);
  });

  // 3. Hero Wipe Helper (fluid scroll + manual Before/Calm buttons)
  const calmLayer = document.getElementById("heroCalmLayer");
  const seam = document.getElementById("heroSeam");
  const sweepFrame = document.getElementById("sweepFrame");
  let currentWipe = 0;
  const cueFill = document.getElementById("scrollCueFill");
  const btnChaos = document.getElementById("btnChaos");
  const btnCalm = document.getElementById("btnCalm");
  const heroEl = document.getElementById("hero");
  const sweepTitle = document.getElementById("transformationTitle");
  let sweepWidth = 0;
  let lastAppliedWipe = -1;
  let wipeDirty = true;

  const applyWipe = (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    currentWipe = clamped;
    if (!wipeDirty && Math.abs(clamped - lastAppliedWipe) < 0.00001) return;
    wipeDirty = false;
    lastAppliedWipe = clamped;
    if (!sweepWidth && sweepFrame) sweepWidth = sweepFrame.clientWidth;
    const rightInset = ((1 - clamped) * 100).toFixed(2);
    if (calmLayer) calmLayer.style.clipPath = "inset(0 " + rightInset + "% 0 0)";
    if (seam) {
      seam.style.transform = "translateX(" + (clamped * sweepWidth).toFixed(2) + "px)";
      const seamOpacity = clamped > 0.01 && clamped < 0.99 ? Math.sin(clamped * Math.PI) : 0;
      seam.style.opacity = seamOpacity.toFixed(3);
    }
    if (cueFill) cueFill.style.transform = "scaleX(" + clamped.toFixed(3) + ")";
    const title = sweepTitle;
    if (title) {
      if (prefersReduced) {
        title.style.setProperty("--sweep-start", "0");
        title.style.setProperty("--sweep-end", "1");
        title.classList.add("is-final");
      } else {
        const t = Math.max(0, Math.min(1, (clamped - 0.05) / 0.30));
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        title.style.setProperty("--sweep-start", (1 - eased).toFixed(3));
        title.style.setProperty("--sweep-end", eased.toFixed(3));
        title.classList.toggle("is-final", eased > 0.98);
      }
    }
    if (btnChaos && btnCalm) {
      const isCalm = String(clamped >= 0.5);
      if (btnChaos.getAttribute("aria-pressed") !== isCalm) {
        btnChaos.setAttribute("aria-pressed", String(clamped < 0.5));
        btnCalm.setAttribute("aria-pressed", isCalm);
      }
    }
  };

  let manualOverride = false;
  let manualTween = null;
  const tweenWipeTo = (target) => {
    manualOverride = true;
    if (prefersReduced || typeof window.gsap === "undefined") {
      applyWipe(target);
      return;
    }
    if (manualTween) manualTween.kill();
    const state = { p: currentWipe };
    manualTween = window.gsap.to(state, {
      p: target,
      duration: 0.65,
      ease: "power3.out",
      onUpdate: () => applyWipe(state.p),
    });
  };
  btnChaos?.addEventListener("click", () => tweenWipeTo(0));
  btnCalm?.addEventListener("click", () => tweenWipeTo(1));

  // Gentle unpinned sweep, driven by the shared scroll loop.
  const sweepSection = document.getElementById("transformation");
  let lastY = window.scrollY;
  let wipeTarget = 0;
  let wipeShown = 0;
  let sweepTop = 0, sweepHeight = 0, sweepVH = window.innerHeight;
  let wipeTime = 0, wipeJump = 0;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const syncHeroWipe = () => scrollBus.wake();
  scrollBus.add({
    measure() {
      if (sweepSection) {
        sweepTop = documentTop(sweepSection);
        sweepHeight = sweepSection.offsetHeight;
      }
      sweepVH = window.innerHeight;
      sweepWidth = sweepFrame ? sweepFrame.clientWidth : 0;
    },
    update(y, now, changed) {
      if (!heroEl || !sweepSection) return false;
      if (Math.abs(y - lastY) > 2) {
        if (manualTween) { manualTween.kill(); manualTween = null; }
        manualOverride = false;
        lastY = y;
      }
      if (manualOverride) return false;
      const start = sweepVH * 0.92;
      const end = -Math.max(sweepHeight * 0.72, sweepVH * 0.85);
      const raw = (start - (sweepTop - y)) / Math.max(1, start - end);
      wipeTarget = easeInOut(Math.max(0, Math.min(1, raw)));
      if (prefersReduced) {
        wipeShown = wipeTarget;
        applyWipe(wipeShown);
        return false;
      }
      const d = wipeTarget - wipeShown;
      if (Math.abs(d) < 0.0015) {
        if (wipeShown !== wipeTarget || lastAppliedWipe < 0) {
          wipeShown = wipeTarget;
          applyWipe(wipeShown);
        }
        wipeTime = 0;
        wipeJump = 0;
        return false;
      }
      const dt = wipeTime ? Math.max(1, Math.min(50, now - wipeTime)) : 16.67;
      wipeTime = now;
      if (!wipeJump && Math.abs(d) > 0.12) wipeJump = now;
      let k;
      if (wipeJump) {
        const elapsed = now - wipeJump;
        const remaining = Math.max(0, 220 - elapsed);
        if (remaining <= 1) {
          wipeShown = wipeTarget;
          applyWipe(wipeShown);
          wipeJump = 0;
          return false;
        }
        k = Math.min(1, dt / remaining);
      } else {
        k = 1 - Math.pow(1 - 0.12, dt / 16.67);
      }
      wipeShown += d * k;
      applyWipe(wipeShown);
      return true;
    }
  });

  // Keep both layers aligned and the entire laptop inside the frame at every size.
  const fitSweep = () => {
    if (!sweepFrame) return;
    const w = sweepFrame.clientWidth, ht = sweepFrame.clientHeight;
    sweepWidth = w;
    wipeDirty = true;
    const ratio = 1600 / 900;
    let iw = w, ih = ht;
    if (w / ht < ratio) iw = ht * ratio;
    else ih = w / ratio;
    const clamp = v => Math.max(0, Math.min(100, v));
    const px = iw > w + 1 ? clamp((w / 2 - 0.445 * iw) / (w - iw) * 100) : 50;
    const py = ih > ht + 1 ? clamp((ht / 2 - 0.485 * ih) / (ht - ih) * 100) : 50;
    sweepFrame.querySelectorAll("img").forEach(img => { img.style.objectPosition = px.toFixed(2) + "% " + py.toFixed(2) + "%"; });
    applyWipe(currentWipe);
  };
  fitSweep();
  window.addEventListener("resize", () => { fitSweep(); syncHeroWipe(); });

  // Industry carousel: native touch scrolling with snap, plus mouse dragging and buttons.
  const carousel = document.getElementById("industryCarousel");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll(".industry-card"));
    const prev = document.getElementById("carouselPrev");
    const next = document.getElementById("carouselNext");
    const progress = document.getElementById("carouselProgress");
    const count = document.getElementById("carouselCount");
    const positions = () => {
      const first = slides[0].offsetLeft;
      const max = Math.max(0, carousel.scrollWidth - carousel.clientWidth);
      return slides.map(el => Math.min(max, el.offsetLeft - first));
    };
    const current = () => {
      const pos = positions();
      let best = 0;
      pos.forEach((v, i) => { if (Math.abs(v - carousel.scrollLeft) < Math.abs(pos[best] - carousel.scrollLeft)) best = i; });
      return best;
    };
    const go = index => {
      const i = Math.max(0, Math.min(slides.length - 1, index));
      carousel.scrollTo({ left: positions()[i], behavior: prefersReduced ? "auto" : "smooth" });
    };
    const updateCarousel = () => {
      const max = Math.max(0, carousel.scrollWidth - carousel.clientWidth);
      const atEnd = carousel.scrollLeft >= max - 3;
      const i = current();
      prev.disabled = carousel.scrollLeft <= 3;
      next.disabled = atEnd;
      const fraction = Math.min(1, carousel.clientWidth / Math.max(1, carousel.scrollWidth));
      const width = Math.max(.2, fraction);
      progress.style.width = (width * 100).toFixed(1) + "%";
      progress.style.left = ((max ? carousel.scrollLeft / max : 0) * (1 - width) * 100).toFixed(1) + "%";
      const label = (i + 1) + " / " + slides.length;
      if (count.textContent !== label) count.textContent = label;
    };
    prev.addEventListener("click", () => go(current() - 1));
    next.addEventListener("click", () => go(current() + 1));
    carousel.addEventListener("scroll", updateCarousel, { passive: true });
    carousel.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(current() + (e.key === "ArrowRight" ? 1 : -1));
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        go(e.key === "Home" ? 0 : slides.length - 1);
      }
    });
    let mouse = null, suppress = false;
    carousel.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      mouse = { id: e.pointerId, x: e.clientX, left: carousel.scrollLeft, start: current(), moved: false };
    });
    window.addEventListener("pointermove", e => {
      if (!mouse || e.pointerId !== mouse.id) return;
      const dx = e.clientX - mouse.x;
      if (!mouse.moved && Math.abs(dx) < 6) return;
      mouse.moved = true;
      carousel.classList.add("is-dragging");
      carousel.scrollLeft = mouse.left - dx;
      e.preventDefault();
    });
    const endMouse = e => {
      if (!mouse || e.pointerId !== mouse.id) return;
      const m = mouse; mouse = null;
      if (!m.moved) return;
      suppress = true;
      setTimeout(() => { suppress = false; }, 300);
      const dx = e.clientX - m.x;
      let target = current();
      if (target === m.start && Math.abs(dx) > 45) target += dx < 0 ? 1 : -1;
      carousel.classList.remove("is-dragging");
      go(target);
    };
    window.addEventListener("pointerup", endMouse);
    window.addEventListener("pointercancel", endMouse);
    carousel.addEventListener("click", e => {
      if (suppress) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    updateCarousel();
    window.addEventListener("resize", updateCarousel);
  }

  const industrySheet = document.getElementById("sheet");
  const openIndustries = document.getElementById("openIndustries");
  if (industrySheet && openIndustries) {
    const total = industrySheet.querySelectorAll("#industrySheetList > li").length;
    document.getElementById("industryCount").textContent = String(total);
    openIndustries.addEventListener("click", () => industrySheet.classList.add("open"));
    document.getElementById("sheetClose").addEventListener("click", () => industrySheet.classList.remove("open"));
    new MutationObserver(() => {
      openIndustries.setAttribute("aria-expanded", String(industrySheet.classList.contains("open")));
    }).observe(industrySheet, { attributes: true, attributeFilter: ["class"] });
  }

  // 4. GSAP + ScrollTrigger + Fluid Lenis (NO dead pin on hero!)
  if (!prefersReduced && typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    if (typeof window.Lenis !== "undefined") {
      const lenis = new window.Lenis({
        lerp: 0.11,
        smoothWheel: true,
        syncTouch: true,
        touchMultiplier: 1.15,
        virtualScroll: (data) => {
          const e = data.event;
          const inCarousel = e && e.target instanceof Element && e.target.closest(".industry-strip");
          if (inCarousel && e.type === "wheel" && (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey)) return false;
          return true;
        },
      });
      window.__hsLenis = lenis;
      lenis.on("scroll", () => {
        ScrollTrigger.update();
        scrollBus.wake();
      });
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    mm.add(
      { isDesktop: "(min-width: 960px)", isMobile: "(max-width: 959px)" },
      (ctx) => {
        const { isDesktop } = ctx.conditions;

        // Scene 2: Macro screen push & staggered punch lines
        const macroImg = document.getElementById("macro") && document.getElementById("macro").classList.contains("has-cinema") ? null : document.getElementById("macroImg");
        if (macroImg) {
          gsap.fromTo(
            macroImg,
            { scale: 1.0 },
            {
              scale: isDesktop ? 1.11 : 1.05,
              ease: "none",
              scrollTrigger: { trigger: "#macro", start: "top bottom", end: "bottom top", scrub: 0.5 },
            }
          );
        }

        // Keep section content visible immediately; avoid overlapping reveal animations.

      }
    );

    window.addEventListener("load", () => ScrollTrigger.refresh());
  } else {
    applyWipe(1);
  }

  // 5. Interactive "Book a free demo" panel
  let selectedType = "Café / food";
  let selectedSites = "1 site";

  const bindPillGroup = (containerId, onSelect) => {
    const group = document.getElementById(containerId);
    if (!group) return;
    const buttons = Array.from(group.querySelectorAll(".pill-btn"));
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        onSelect(btn.dataset.value || btn.textContent.trim());
      });
    });
  };

  bindPillGroup("bizTypePills", (val) => { selectedType = val; });
  bindPillGroup("siteCountPills", (val) => { selectedSites = val; });

  const demoForm = document.getElementById("demoForm");
  const demoSuccess = document.getElementById("demoSuccess");
  const demoError = document.getElementById("demoError");
  const successHeading = document.getElementById("successHeading");
  const successSummary = document.getElementById("successSummary");
  const resetDemoBtn = document.getElementById("resetDemoBtn");
  const demoRef = document.getElementById("demoRef");
  if (demoRef) {
    demoRef.defaultValue = (new URLSearchParams(location.search).get("ref") || "").trim().slice(0, 80);
    demoRef.value = demoRef.defaultValue;
    if (demoRef.value && location.hash === "#demo-split") {
      window.addEventListener("load", function () {
        const target = document.getElementById("demo-split");
        if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
      }, { once: true });
    }
  }

  demoForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("demoName");
    const emailInput = document.getElementById("demoEmail");
    const noteInput = document.getElementById("demoNote");
    const submit = demoForm.querySelector('button[type="submit"]');
    if (submit?.disabled) return;

    const rawName = (nameInput?.value || "").trim();
    const rawEmail = (emailInput?.value || "").trim();
    const noteText = (noteInput?.value || "").trim();
    if (!rawName || !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(rawEmail)) {
      if (demoError) demoError.textContent = "Add your name and a valid work email so we can send your working demo.";
      return;
    }
    if (demoError) demoError.textContent = "";
    if (submit) submit.disabled = true;

    const industries = {
      "Café / food": ["hospitality", "Cafés, restaurants & takeaways"],
      "Trades": ["trades", "Trades"],
      "Salon / clinic": ["salons", "Salons, barbers & beauty / clinics"],
      "Pub / venue": ["events", "Pub / venue"],
      "Shop / other": ["other", "Shop / other"],
    };
    const industry = industries[selectedType] || ["other", selectedType];
    const ref = (demoRef?.value || "").trim().slice(0, 80);
    const other = "Number of sites: " + selectedSites + (noteText ? ". " + noteText : "");
    const contact = { name: rawName, email: rawEmail, business: "" };
    const rec = {
      industry: industry[0],
      lang: "en",
      business: "",
      contact,
      answers: { fix: [], other },
      brief: [
        "DEMO REQUEST (website)",
        "Business: -",
        "Contact: " + rawName + " <" + rawEmail + ">",
        "Industry: " + industry[1] + " [" + industry[0] + "]",
        "Language: en",
        "Wants fixed: -",
        "Also: " + other,
        "Referral: " + (ref || "-"),
      ].join("\n"),
    };
    if (ref) rec.referral = { code: ref, t: new Date().toISOString() };

    let ok = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("https://app.higgssystems.co.uk/api/brief", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rec),
      });
      ok = response.ok;
    } catch (_) {
      ok = false;
    } finally {
      clearTimeout(timer);
      if (submit) submit.disabled = false;
    }
    if (!ok) {
      if (demoError) {
        demoError.textContent = "Couldn't send just now. Please try again, or email ";
        const a = document.createElement("a");
        a.href = "mailto:jake@higgssystems.co.uk";
        a.textContent = "jake@higgssystems.co.uk";
        a.style.color = "var(--mint)";
        a.style.textDecoration = "underline";
        demoError.append(a, ".");
      }
      return;
    }

    const firstName = rawName.split(/\s+/)[0].toUpperCase();
    if (successHeading) successHeading.textContent = "YOU'RE IN, " + firstName + ".";
    if (successSummary) {
      successSummary.replaceChildren();
      const rows = [
        ["Sector: ", selectedType + " · " + selectedSites],
        ["Sending to: ", rawEmail],
      ];
      if (noteText) rows.push(["Focus: ", noteText]);
      for (const [label, value] of rows) {
        const row = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = label;
        row.append(strong, document.createTextNode(value));
        successSummary.append(row);
      }
    }
    demoForm.hidden = true;
    if (demoSuccess) demoSuccess.hidden = false;
  });

  resetDemoBtn?.addEventListener("click", () => {
    if (demoForm) { demoForm.reset(); demoForm.hidden = false; }
    if (demoSuccess) demoSuccess.hidden = true;
  });

  // 6. Dashboard views, filters and sideways swipe
  const views = {
    today: {
      title: "Operations queue",
      sub: "Every site, one quiet view",
      head: ["Business", "Task", "Owner", "Time", "Status"],
      rows: [
        ["Oak & Bean Roasters", "Café · 2 sites", "Opening fridge & probe logs", "Priya Shah", "07:15", "Done", "done", "row-mint"],
        ["Loom Hair Studio", "Salon · 1 site", "Saturday bookings & SMS reminders (18)", "Callum Reid", "09:00", "Confirmed", "done", "row-mint"],
        ["Marrow Plumbing & Heat", "Trades · 4 vans", "3 quotes waiting 48h follow-up", "Owen Brooks", "11:30", "Follow up", "attention", "row-amber"],
        ["The Copper Kettle", "Pub · 3 sites", "Next week's bar & kitchen rota", "Tessa Ward", "14:00", "Published", "done", "row-mint"],
        ["Alder & Pine Goods", "Shop · 1 site", "Low-stock supplier restock order", "Nadia Bell", "16:00", "Draft", "attention", "row-glass"]
      ]
    },
    checks: {
      title: "Checks",
      sub: "Daily checks across every site",
      head: ["Business", "Check", "Owner", "Time", "Status"],
      rows: [
        ["Oak & Bean Roasters", "Café · 2 sites", "Morning temperature log", "Priya Shah", "07:20", "Done", "done", "row-mint"],
        ["Loom Hair Studio", "Salon · 1 site", "Station clean-down", "Callum Reid", "09:10", "Done", "done", "row-mint"],
        ["Marrow Plumbing & Heat", "Trades · 4 vans", "Van safety check", "Owen Brooks", "08:05", "Needs you", "attention", "row-amber"],
        ["The Copper Kettle", "Pub · 3 sites", "Cellar temperature log", "Tessa Ward", "10:40", "Done", "done", "row-mint"],
        ["Alder & Pine Goods", "Shop · 1 site", "Closing alarm check", "Nadia Bell", "17:30", "Needs you", "attention", "row-glass"]
      ]
    },
    rota: {
      title: "Staff rota",
      sub: "Who is on, and what still needs cover",
      head: ["Business", "Shift", "Owner", "Time", "Status"],
      rows: [
        ["Oak & Bean Roasters", "Café · 2 sites", "Saturday early shift", "Priya Shah", "07:00", "Published", "done", "row-mint"],
        ["Loom Hair Studio", "Salon · 1 site", "Two stylists booked", "Callum Reid", "09:00", "Published", "done", "row-mint"],
        ["Marrow Plumbing & Heat", "Trades · 4 vans", "Friday cover for Owen", "Owen Brooks", "08:00", "Needs you", "attention", "row-amber"],
        ["The Copper Kettle", "Pub · 3 sites", "Weekend bar rota", "Tessa Ward", "12:00", "Published", "done", "row-mint"],
        ["Alder & Pine Goods", "Shop · 1 site", "Sunday shop cover", "Nadia Bell", "10:00", "Needs you", "attention", "row-glass"]
      ]
    },
    money: {
      title: "Money",
      sub: "Quotes, invoices and payments",
      head: ["Business", "Item", "Owner", "Due", "Status"],
      rows: [
        ["Oak & Bean Roasters", "Café · 2 sites", "Weekly supplier invoice", "Priya Shah", "Fri", "Paid", "done", "row-mint"],
        ["Loom Hair Studio", "Salon · 1 site", "Card takings reconciled", "Callum Reid", "Today", "Done", "done", "row-mint"],
        ["Marrow Plumbing & Heat", "Trades · 4 vans", "3 quotes waiting 48h follow-up", "Owen Brooks", "Today", "Follow up", "attention", "row-amber"],
        ["The Copper Kettle", "Pub · 3 sites", "Monthly rent reminder", "Tessa Ward", "Mon", "Done", "done", "row-mint"],
        ["Alder & Pine Goods", "Shop · 1 site", "Overdue customer invoice", "Nadia Bell", "Tue", "Needs you", "attention", "row-glass"]
      ]
    }
  };
  const dashBody = document.getElementById("dashBody");
  const dashTitle = document.getElementById("dashTitle");
  const dashSub = document.querySelector(".dash-title-wrap span");
  const dashHead = document.querySelector(".dash-table thead tr");
  const railBtns = Array.from(document.querySelectorAll(".dash-rail .rail-btn"));
  const dashFilterBtns = Array.from(document.querySelectorAll(".dash-filter-btn"));
  let currentView = "today";
  let currentFilter = "all";

  function esc(v) { return String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function renderDash() {
    const view = views[currentView] || views.today;
    if (dashTitle) dashTitle.textContent = view.title;
    if (dashSub) dashSub.textContent = view.sub;
    if (dashHead) dashHead.innerHTML = view.head.map((h) => "<th>" + esc(h) + "</th>").join("");
    if (dashBody) {
      dashBody.innerHTML = view.rows.map((r) => {
        const hidden = currentFilter !== "all" && r[6] !== currentFilter ? " hidden" : "";
        return '<tr class="' + r[7] + '" data-status="' + r[6] + '"' + hidden + '><td><span class="dash-biz">' + esc(r[0]) + '</span><span class="dash-meta">' + esc(r[1]) + '</span></td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + esc(r[4]) + '</td><td>' + esc(r[5]) + '</td></tr>';
      }).join("");
    }
    const done = view.rows.filter((r) => r[6] === "done").length;
    const need = view.rows.filter((r) => r[6] === "attention").length;
    dashFilterBtns.forEach((b) => {
      const f = b.dataset.filter;
      if (f === "all") b.textContent = "All (" + view.rows.length + ")";
      if (f === "done") b.textContent = "Done (" + done + ")";
      if (f === "attention") b.textContent = "Needs you (" + need + ")";
      const on = f === currentFilter;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    updateSwipe();
  }
  function selectTab(list, btn, attr) {
    list.forEach((b) => {
      const on = b === btn;
      b.setAttribute(attr, String(on));
      b.classList.toggle("is-active", on && b.classList.contains("rail-btn"));
      b.tabIndex = on ? 0 : -1;
    });
  }
  railBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentView = btn.dataset.view || "today";
      currentFilter = "all";
      selectTab(railBtns, btn, "aria-selected");
      const panel = document.getElementById("dashPanel");
      if (panel) panel.setAttribute("aria-labelledby", btn.id);
      renderDash();
    });
  });
  dashFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter || "all";
      renderDash();
    });
  });

  const wrap = document.getElementById("dashTableWrap");
  const shell = document.getElementById("dashTableShell");
  function updateSwipe() {
    if (!wrap || !shell) return;
    const can = wrap.scrollWidth - wrap.clientWidth > 4;
    shell.classList.toggle("can-scroll", can);
    shell.classList.toggle("at-end", !can || wrap.scrollLeft + wrap.clientWidth >= wrap.scrollWidth - 4);
    wrap.classList.toggle("is-scrollable", can);
  }
  wrap?.addEventListener("scroll", updateSwipe, { passive: true });
  window.addEventListener("resize", updateSwipe);
  wrap?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { wrap.scrollBy({ left: 120, behavior: "smooth" }); e.preventDefault(); }
    if (e.key === "ArrowLeft") { wrap.scrollBy({ left: -120, behavior: "smooth" }); e.preventDefault(); }
  });
  renderDash();

  document.querySelectorAll(".addon-row").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".addon-row").forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const d = other.parentElement.querySelector(".addon-detail");
        if (d) d.hidden = true;
      });
      if (!open) {
        btn.setAttribute("aria-expanded", "true");
        const d = btn.parentElement.querySelector(".addon-detail");
        if (d) d.hidden = false;
      }
    });
  });
})();
