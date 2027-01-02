/* Full-bleed section scenes with gentle scroll-linked parallax. Each section has its own photograph. */
(function () {
  var photos = {      "": {          "2": "ind-pub.webp",          "5": "ind-shop.webp",          "3": "scene-home-industries.webp",          "4": "scene-home-system.webp",          "6": "scene-home-guardians.webp",          "7": "scene-home-demo.webp",          "8": "scene-home-dashboard.webp",          "9": "scene-home-pricing.webp",          "10": "scene-home-contact.webp"      },      "pricing/": {          "1": "scene-pricing-plans.webp",          "2": "scene-pricing-compare.webp",          "3": "scene-pricing-faq.webp"      },      "industries/": {          "1": "scene-industries-list.webp"      },      "trades/": {          "1": "scene-trades-work.webp"      },      "salons/": {          "1": "scene-salons-work.webp"      },      "clinics/": {          "1": "scene-clinics-work.webp"      },      "care/": {          "1": "scene-care-work.webp"      },      "how-it-works/": {          "1": "scene-how-process.webp",          "2": "scene-how-security.webp",          "3": "scene-how-faq.webp"      },      "about/": {          "1": "scene-about-work.webp"      },      "referrals/": {},      "demos/": {          "1": "scene-demos-list.webp",          "2": "scene-demos-pricing.webp"      },      "terms.html": {          "0": "scene-terms.webp"      },      "interview.html": {          "0": "scene-interview.webp"      },      "privacy.html": {          "0": "scene-privacy.webp"      }  };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function prefix() {
    var path = location.pathname;
    if (/\/(pricing|industries|trades|salons|clinics|care|demos|how-it-works|about|referrals|hotels|pubs|restaurants|takeaways)\/?/.test(path) && !/\/demos\/(book|quote|care|hotels|pubs|restaurants|takeaways)/.test(path)) return "../";
    if (/\/demos\/(book|quote|care|hotels|pubs|restaurants|takeaways)/.test(path)) return "../../";
    return "./";
  }
  var root = prefix();
  var path = location.pathname.replace(/\/index\.html$/, "/");
  var page = "";
  var legal = path.match(/(?:^|\/)((?:terms|privacy|interview)\.html)$/);
  var match = path.match(/(?:^|\/)(pricing|industries|trades|salons|clinics|care|demos|how-it-works|about|referrals)\/?$/);
  if (legal) page = legal[1];
  else if (match) page = match[1] + "/";
  else if (!legal && !/^\/(index\.html)?$/.test(path)) page = "none/";
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section, body > section, section"));
  var seen = [];
  sections.forEach(function (sec) {
    if (seen.indexOf(sec) !== -1) return;
    seen.push(sec);
    if (sec.id === "hero" || sec.id === "transformation") return;
    if (sec.querySelector(":scope > .bleed-scene")) return;
    if (sec.classList.contains("page-cinema-hero")) return;
    var pick = (photos[page] || {})[String(seen.length - 1)];
    if (!pick) return;
    var layer = document.createElement("div");
    layer.className = "bleed-scene";
    layer.setAttribute("aria-hidden", "true");
    var img = document.createElement("img");
    img.src = root + "assets/studio/" + pick;
    img.alt = "";
    img.width = 1600;
    img.height = 900;
    img.decoding = "async";
    img.loading = "lazy";
    img.dataset.scene = pick.replace(".webp", "");
    layer.appendChild(img);
    sec.setAttribute("data-scene", img.dataset.scene);
    sec.insertBefore(layer, sec.firstChild);
    sec.classList.add("has-bleed");
    if (legal) document.body.style.setProperty("--page-scene", 'url("' + new URL(img.src, location.href).href + '")');
  });

  var lightText = {
    "rgb(182, 200, 192)": "#F3F7F5",
    "rgb(199, 214, 208)": "#F3F7F5",
    "rgb(147, 171, 161)": "#E8EFEC",
    "rgb(143, 168, 158)": "#E8EFEC",
    "rgb(95, 211, 168)": "#A6F0D2"
  };
  sections.forEach(function (sec) {
    if (!(sec.getAttribute("data-scene") || "").startsWith("scene-")) return;
    var elements = sec.querySelectorAll("p, li, span, label, strong, a, button, h2, h3, td, th, summary, figcaption");
    var changes = [];
    Array.prototype.forEach.call(elements, function (el) {
      var replacement = lightText[getComputedStyle(el).color];
      if (replacement) changes.push([el, replacement]);
    });
    changes.forEach(function (change) { change[0].style.setProperty("color", change[1], "important"); });
  });

  var bus = window.__hsScroll;
  if (bus) {
    // Decode homepage photographs ahead of a fast scrollbar jump.
    var warm = function () {
      var imgs = Array.prototype.slice.call(document.images);
      var n = 0;
      var next = function () {
        if (n >= imgs.length) return;
        var img = imgs[n++];
        if (img.closest && img.closest("#macro.has-cinema > .macro-bg")) { next(); return; }
        img.decoding = "async";
        if (img.loading === "lazy") img.loading = "eager";
        var done = function () { setTimeout(next, 60); };
        if (img.decode) img.decode().then(done, done);
        else done();
      };
      next();
    };
    if (document.readyState === "complete") setTimeout(warm, 500);
    else window.addEventListener("load", function () { setTimeout(warm, 500); }, { once: true });
  }

  if (bus && !reduce) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".bleed-scene img")).filter(function (img) {
      var host = img.closest("section");
      if (!host || host.id === "macro") return false;
      var prev = host.previousElementSibling, next = host.nextElementSibling;
      return !((prev && prev.id === "macro") || (next && next.id === "macro"));
    }).map(function (img) { return { img: img, host: img.parentElement, top: 0, h: 0, current: 0, written: null, jump: 0 }; });
    var cinemaSec = document.getElementById("macro");
    var sweepSec = document.getElementById("transformation");
    var blocked = [];
    var vHeight = window.innerHeight, prevT = 0;

    bus.add({
      measure: function () {
        vHeight = window.innerHeight || 1;
        items.forEach(function (it) { it.top = bus.top(it.host); it.h = it.host.offsetHeight; });
        blocked = [cinemaSec, sweepSec].filter(Boolean).map(function (el) {
          return { top: bus.top(el), h: el.offsetHeight };
        });
      },
      update: function (y, now) {
        var best = null, bestVisible = 0;
        items.forEach(function (it) {
          var visible = Math.min(vHeight, it.top + it.h - y) - Math.max(0, it.top - y);
          if (visible > bestVisible) { bestVisible = visible; best = it; }
        });
        blocked.forEach(function (b) {
          var visible = Math.min(vHeight, b.top + b.h - y) - Math.max(0, b.top - y);
          if (visible > bestVisible) best = null, bestVisible = visible;
        });
        // Prefer the primary filmed and sweep scenes whenever they occupy a substantial part of the view.
        blocked.forEach(function (b) {
          var visible = Math.min(vHeight, b.top + b.h - y) - Math.max(0, b.top - y);
          if (visible > vHeight * 0.2) best = null;
        });
        if (!best) {
          items.forEach(function (it) { it.jump = 0; });
          prevT = 0;
          return false;
        }
        var dt = prevT ? Math.max(1, Math.min(50, now - prevT)) : 16.67;
        prevT = now;
        var t = ((best.top - y + best.h / 2) - vHeight / 2) / vHeight;
        var goal = Math.max(-1, Math.min(1, t)) * 28;
        var diff = goal - best.current;
        if (Math.abs(diff) < 0.15) {
          best.current = goal;
          best.jump = 0;
        } else {
          if (!best.jump && Math.abs(diff) > 12) best.jump = now;
          var k = 1 - Math.pow(1 - 0.12, dt / 16.67);
          if (best.jump) {
            var rem = Math.max(1, 220 - (now - best.jump));
            k = Math.min(1, dt / rem);
            if (rem <= dt) { k = 1; best.jump = 0; }
          }
          best.current += diff * k;
        }
        var value = best.current.toFixed(2);
        if (value !== best.written) {
          best.img.style.transform = "translate3d(0," + value + "px,0)";
          best.written = value;
        }
        items.forEach(function (it) { if (it !== best) it.jump = 0; });
        if (best.current !== goal) return true;
        prevT = 0;
        return false;
      }
    });
  } else if (!bus) {
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".bleed-scene img, .page-cinema-bg img")).filter(function (img) { var host = img.closest && img.closest("section"); if (!host) return true; if (host.classList.contains("has-cinema")) return false; var prev = host.previousElementSibling, next = host.nextElementSibling; if ((prev && prev.classList.contains("has-cinema")) || (next && next.classList.contains("has-cinema"))) return false; return true; });
  if (reduce || !scenes.length) return;
  var ticking = false;
  function paint() {
    ticking = false;
    var vh = window.innerHeight || 1;
    scenes.forEach(function (img) {
      var host = img.parentElement;
      var r = host.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      var mid = r.top + r.height / 2;
      var t = (mid - vh / 2) / vh;
      var shift = Math.max(-1, Math.min(1, t)) * 28;
      img.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    });
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(paint);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  paint();

  }
})();
