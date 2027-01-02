/* ==========================================================================
   Higgs Systems — Fluid Unpinned Scroll & Interactive UI Controller (v2)
   Whole screen keeps scrolling as the chaos-to-calm wipe sweeps across.
   ========================================================================== */
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Floating header scroll state
  const nav = document.querySelector(".site-nav");
  const onScrollNav = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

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
  const titleBefore = document.getElementById("titleBefore");
  const titleAfter = document.getElementById("titleAfter");
  const cueFill = document.getElementById("scrollCueFill");
  const btnChaos = document.getElementById("btnChaos");
  const btnCalm = document.getElementById("btnCalm");
  const heroEl = document.getElementById("hero");

  const applyWipe = (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    const rightInset = ((1 - clamped) * 100).toFixed(2);
    if (calmLayer) calmLayer.style.clipPath = "inset(0 " + rightInset + "% 0 0)";
    if (seam) {
      seam.style.transform = "translateX(" + (clamped * 100).toFixed(2) + "vw)";
      const seamOpacity = clamped > 0.01 && clamped < 0.99 ? Math.sin(clamped * Math.PI) : 0;
      seam.style.opacity = seamOpacity.toFixed(3);
    }
    if (titleBefore) {
      const bOp = Math.max(0, Math.min(1, 1 - (clamped - 0.14) * 3.5));
      titleBefore.style.opacity = bOp.toFixed(3);
      titleBefore.style.transform = "translateY(" + (-clamped * 14).toFixed(1) + "px)";
    }
    if (titleAfter) {
      const aOp = Math.max(0, Math.min(1, (clamped - 0.40) * 4.5));
      titleAfter.style.opacity = aOp.toFixed(3);
      titleAfter.style.transform = "translateY(" + ((1 - aOp) * 14).toFixed(1) + "px)";
    }
    if (cueFill) cueFill.style.transform = "scaleX(" + clamped.toFixed(3) + ")";
    if (btnChaos && btnCalm) {
      const isCalm = clamped >= 0.5;
      btnChaos.setAttribute("aria-pressed", String(!isCalm));
      btnCalm.setAttribute("aria-pressed", String(isCalm));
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
    const state = { p: target === 1 ? 0 : 1 };
    manualTween = window.gsap.to(state, {
      p: target,
      duration: 0.65,
      ease: "power3.out",
      onUpdate: () => applyWipe(state.p),
    });
  };
  btnChaos?.addEventListener("click", () => tweenWipeTo(0));
  btnCalm?.addEventListener("click", () => tweenWipeTo(1));

  // Direct fluid unpinned scroll sync (whole screen scrolls while wipe sweeps across!)
  let lastY = window.scrollY;
  const syncHeroWipe = () => {
    if (prefersReduced || !heroEl) return;
    if (Math.abs(window.scrollY - lastY) > 2) {
      manualOverride = false;
      lastY = window.scrollY;
    }
    if (manualOverride) return;
    const scrolled = Math.max(0, -heroEl.getBoundingClientRect().top);
    const travel = Math.max(240, heroEl.offsetHeight * 0.46);
    const p = Math.max(0, Math.min(1, scrolled / travel));
    applyWipe(p);
  };
  window.addEventListener("scroll", syncHeroWipe, { passive: true });
  syncHeroWipe();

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
      });
      lenis.on("scroll", () => {
        ScrollTrigger.update();
        syncHeroWipe();
      });
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
        syncHeroWipe();
      });
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    mm.add(
      { isDesktop: "(min-width: 960px)", isMobile: "(max-width: 959px)" },
      (ctx) => {
        const { isDesktop } = ctx.conditions;

        // Subtle vertical parallax on hero media
        const heroMedia = document.querySelector(".hero-media");
        if (heroMedia) {
          gsap.fromTo(
            heroMedia,
            { yPercent: 0 },
            {
              yPercent: isDesktop ? 8 : 5,
              ease: "none",
              scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 0.4 },
            }
          );
        }

        // Scene 2: Macro screen push & staggered punch lines
        const macroImg = document.getElementById("macroImg");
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

        gsap.from(".macro-line", {
          y: 24, opacity: 0, duration: 0.65, stagger: 0.08, ease: "power3.out",
          scrollTrigger: { trigger: ".macro-lines", start: "top 82%", once: true },
        });

        // Scene 3: Industry cards entrance
        gsap.from(".industry-card", {
          y: 20, opacity: 0, scale: 0.97, duration: 0.55, stagger: 0.05, ease: "power3.out",
          scrollTrigger: { trigger: ".industry-strip", start: "top 85%", once: true },
        });

        // Scene 4: Glass booking panel entrance
        gsap.from(".demo-panel", {
          x: isDesktop ? 28 : 0, y: isDesktop ? 0 : 18, opacity: 0,
          duration: 0.55, ease: "power3.out",
          scrollTrigger: { trigger: "#demo-split", start: "top 80%", once: true },
        });

        // Scene 5: Dashboard reveal
        gsap.from(".dash-frame", {
          y: 20, scale: 0.98, opacity: 0, duration: 0.55, ease: "power3.out",
          scrollTrigger: { trigger: ".dash-frame", start: "top 84%", once: true },
        });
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
    const qs = new URLSearchParams(location.search);
    const ref = (qs.get("ref") || "").trim().slice(0, 80);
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
      const response = await fetch("https://higgs-hq.higgs-district.workers.dev/api/brief", {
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
        a.href = "mailto:higgsdistrict@gmail.com";
        a.textContent = "higgsdistrict@gmail.com";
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

  // 6. Interactive Dashboard Filter Tabs
  const dashFilterBtns = Array.from(document.querySelectorAll(".dash-filter-btn"));
  const dashRows = Array.from(document.querySelectorAll("#dashBody tr"));
  dashFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      dashFilterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      dashRows.forEach((row) => {
        const status = row.dataset.status || "";
        row.hidden = filter !== "all" && status !== filter;
      });
    });
  });
})();
