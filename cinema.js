/* Cinematic scroll-scrubbed scenes (HS-28).
   Three homepage sections play a filmed camera move as the page scrolls:
   industries = push-in through a trades van to the system screen,
   system     = slow orbit around a cafe counter tablet as its morning brief lights up,
   dashboard  = pull-back from one shop window over a town at dusk.
   Frames are WebP stills drawn to a canvas, lazy-loaded, decoded in a small window.
   Reduced motion shows one still. Nothing pins the page. */
(function () {
  var SCENES = [
    { id: "macro", name: "push" },
    { id: "system", name: "orbit" },
    { id: "dashboard", name: "pull" }
  ];
  var COUNT = 72;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var base = "./assets/cinema/";
  var saveData = navigator.connection && navigator.connection.saveData;

  function pad(i) { return (i < 10 ? "0" : "") + i; }

  SCENES.forEach(function (sc) {
    var sec = document.getElementById(sc.id);
    if (!sec) return;
    var layer = sec.querySelector(":scope > .bleed-scene");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "bleed-scene";
      layer.setAttribute("aria-hidden", "true");
      sec.insertBefore(layer, sec.firstChild);
      sec.classList.add("has-bleed");
    }
    sec.classList.add("has-cinema");
    sec.setAttribute("data-cinema", sc.name);
    var old = layer.querySelector("img");
    var poster = document.createElement("img");
    poster.className = "cinema-still";
    poster.alt = "";
    poster.decoding = "async";
    poster.loading = "lazy";
    poster.src = base + sc.name + "-still.webp";
    if (old) {
      // Keep the existing element so other scripts that track it stay valid.
      old.classList.add("cinema-still");
      old.removeAttribute("srcset");
      old.src = poster.src;
      old.style.transform = "none";
    } else layer.appendChild(poster);
    if (reduce || saveData) return;

    var canvas = document.createElement("canvas");
    canvas.className = "cinema-canvas";
    canvas.setAttribute("aria-hidden", "true");
    layer.appendChild(canvas);
    var ctx = canvas.getContext("2d", { alpha: false });

    var blobs = new Array(COUNT);
    var bitmaps = new Array(COUNT);
    var started = false;
    var current = -1;
    var shown = -1;
    var shownSmooth = -1;
    var shownPlace = "";
    var decoding = {};

    function sizeCanvas() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(r.width * dpr));
      var h = Math.max(1, Math.round(r.height * dpr));
      var maxW = 900;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        shown = -1;
      }
    }

    // Focal point of the filmed subject, as a fraction of the source frame height.
    // Keeps the subject in the upper-middle of the screen, clear of the section's lower edge.
    var FOCAL = { push: [0.5, 0.66], orbit: [0.56, 0.64], pull: [0.5, 0.62] }[sc.name] || [0.5, 0.5];
    var TARGET = { push: 0.46, orbit: 0.40, pull: 0.30 }[sc.name] || 0.45;
    function draw(bmp) {
      var cw = canvas.width, ch = canvas.height;
      var t = smooth;
      var zoom = 1.22;
      var s = Math.max(cw / bmp.width, ch / bmp.height) * zoom;
      var dw = bmp.width * s, dh = bmp.height * s;
      var focal = FOCAL[0] + (FOCAL[1] - FOCAL[0]) * t;
      // Aim the subject inside the part of the section that is on screen,
      // so the opening of each camera move is not clipped away as the section enters.
      var rr = sec.getBoundingClientRect();
      var vh2 = window.innerHeight || 1;
      var scale = ch / vh2;
      var visTop = Math.max(0, rr.top);
      var visBot = Math.min(vh2, rr.bottom);
      var visH = Math.max(1, visBot - visTop);
      var y = (visTop + TARGET * visH) * scale - focal * dh;
      y = Math.min(0, Math.max(ch - dh, y));
      ctx.drawImage(bmp, (cw - dw) / 2, y, dw, dh);
    }

    function nearest(i) {
      if (bitmaps[i]) return i;
      for (var d = 1; d < COUNT; d++) {
        if (i - d >= 0 && bitmaps[i - d]) return i - d;
        if (i + d < COUNT && bitmaps[i + d]) return i + d;
      }
      return -1;
    }

    function decode(i) {
      if (i < 0 || i >= COUNT || bitmaps[i] || decoding[i] || !blobs[i]) return;
      decoding[i] = true;
      createImageBitmap(blobs[i]).then(function (bmp) {
        bitmaps[i] = bmp;
        decoding[i] = false;
        if (current >= 0 && Math.abs(i - current) <= 1) paint();
        trim();
      }).catch(function () { decoding[i] = false; });
    }

    function trim() {
      if (current < 0) return;
      for (var i = 0; i < COUNT; i++) {
        if (bitmaps[i] && Math.abs(i - current) > 10) { bitmaps[i].close && bitmaps[i].close(); bitmaps[i] = null; }
      }
    }

    // Keep the filmed frame filling the screen while the section passes,
    // clipped to the section, so the camera move stays in view.
    function place() {
      var r = sec.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      if (r.bottom <= 0 || r.top >= vh) return;
      var lr = layer.getBoundingClientRect();
      canvas.style.position = "fixed";
      canvas.style.top = "0px";
      canvas.style.left = "0px";
      canvas.style.width = "100vw";
      canvas.style.height = vh + "px";
      var top = Math.max(0, r.top);
      var bottom = Math.max(0, vh - r.bottom);
      canvas.style.clipPath = "inset(" + top.toFixed(1) + "px 0px " + bottom.toFixed(1) + "px 0px)";
    }

    function paint() {
      if (current < 0) return;
      place();
      sizeCanvas();
      var j = nearest(current);
      var rr2 = sec.getBoundingClientRect();
      var placeKey = Math.round(rr2.top) + ":" + Math.round(rr2.bottom);
      if (j < 0 || (j === shown && shownSmooth === smooth && shownPlace === placeKey)) return;
      shownPlace = placeKey;
      draw(bitmaps[j]);
      shown = j;
      shownSmooth = smooth;
      if (!canvas.classList.contains("is-ready")) canvas.classList.add("is-ready");
    }

    function progress() {
      var r = sec.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      // 0 when the section starts to enter from the bottom, 1 when it has fully left at the top.
      // 0 as the section rises into view, 1 once its lower part reaches the lower screen.
      var p = (vh * 0.92 - r.top) / (vh * 0.92 + Math.min(r.height, vh) * 0.55);
      p = (p - 0.05) / 0.95;
      p = Math.max(0, Math.min(1, p));
      p = p * p * (3 - 2 * p);
      return p;
    }

    var target = 0, smooth = 0, raf = 0;
    function tick() {
      raf = 0;
      target = progress();
      smooth += (target - smooth) * 0.18;
      if (Math.abs(target - smooth) < 0.0015) smooth = target;
      var idx = Math.round(smooth * (COUNT - 1));
      if (idx !== current) {
        current = idx;
        for (var d = -2; d <= 6; d++) decode(current + d);
      }
      paint();
      if (smooth !== target) raf = requestAnimationFrame(tick);
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(tick); }

    function load() {
      if (started) return;
      started = true;
      var order = [];
      for (var k = 0; k < COUNT; k += 6) order.push(k);
      for (var m = 0; m < COUNT; m++) if (m % 6) order.push(m);
      var next = 0, active = 0;
      function pump() {
        while (active < 4 && next < order.length) {
          (function (i) {
            active++;
            fetch(base + sc.name + "-" + pad(i) + ".webp").then(function (r) { return r.blob(); }).then(function (b) {
              blobs[i] = b;
              active--;
              if (current < 0) { current = Math.round(progress() * (COUNT - 1)); smooth = target = progress(); }
              if (Math.abs(i - current) <= 6 || i % 6 === 0) decode(i);
              if (Math.abs(i - current) <= 1) paint();
              pump();
            }).catch(function () { active--; pump(); });
          })(order[next++]);
        }
      }
      pump();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", function () { shown = -1; onScroll(); });
      onScroll();
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { load(); io.disconnect(); } });
      }, { rootMargin: "60% 0px 60% 0px" });
      io.observe(sec);
    } else {
      load();
    }
    // Never compete with the hero: frames wait until the page has loaded and gone idle.
    var loadNow = load;
    load = function () {
      var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(loadNow, { timeout: 2500 }); };
      if (document.readyState === "complete") go();
      else window.addEventListener("load", go, { once: true });
    };
  });
})();
