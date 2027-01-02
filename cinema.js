/* Smooth filmed scenes.
   Two homepage sections play a filmed camera move as the page scrolls:
   macro     = push-in through a trades van,
   dashboard = pull-back from one shop window over a town at dusk.
   One requestAnimationFrame loop eases toward the scroll position (lerp 0.12)
   and crossfades adjacent pre-decoded frames. The loop stops while the scene is off screen.
   Reduced motion or data saver shows one still. Nothing pins the page. */
(function () {
  var SCENES = [
    { id: "macro", name: "push", focal: [0.5, 0.62] },
    
  ];
  var COUNT = 144;
  var LERP = 0.12;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var base = "./assets/cinema/";
  var phone = Math.min(window.innerWidth, window.innerHeight) < 1024 && window.innerWidth < 1024;

  function pad(i) { return (i < 10 ? "00" : i < 100 ? "0" : "") + i; }
  function frameSrc(name, i) { return base + name + "-" + pad(i) + ".webp"; }

  function layerFor(sec) {
    var layer = sec.querySelector(":scope > .bleed-scene");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "bleed-scene";
      layer.setAttribute("aria-hidden", "true");
      sec.insertBefore(layer, sec.firstChild);
      sec.classList.add("has-bleed");
    }
    return layer;
  }

  function setStill(layer, name) {
    var src = base + name + "-still.webp";
    var old = layer.querySelector("img");
    if (old) {
      old.classList.add("cinema-still");
      old.removeAttribute("srcset");
      old.src = src;
      old.style.transform = "none";
    } else {
      var img = document.createElement("img");
      img.className = "cinema-still";
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      img.src = src;
      layer.appendChild(img);
    }
  }

  SCENES.forEach(function (sc) {
    var sec = document.getElementById(sc.id);
    if (!sec) return;
    var layer = layerFor(sec);
    sec.classList.add("has-cinema");
    sec.setAttribute("data-cinema", sc.name);
    setStill(layer, sc.name);
    if (reduce || saveData || !window.createImageBitmap) return;

    var canvas = document.createElement("canvas");
    canvas.className = "cinema-canvas";
    canvas.style.position = "absolute";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100svh";
    canvas.setAttribute("aria-hidden", "true");
    layer.appendChild(canvas);
    var ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });

    var blobs = new Array(COUNT);
    var bitmaps = new Array(COUNT);
    var pending = new Array(COUNT);
    var started = false;
    var raf = 0;
    var onScreen = false;
    var target = 0, smooth = 0, lastT = 0;
    var lastKey = "";
    var decodeW = phone ? 540 : 720;

    function sizeCanvas() {
      var dpr = phone ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastKey = "";
      }
    }

    function drawOne(bmp, alpha) {
      var cw = canvas.width, ch = canvas.height;
      var s = Math.max(cw / bmp.width, ch / bmp.height);
      var dw = bmp.width * s, dh = bmp.height * s;
      var x = (cw - dw) / 2;
      var y = (ch - dh) * sc.focal[1];
      if (alpha < 1) ctx.globalAlpha = alpha;
      ctx.drawImage(bmp, x, y, dw, dh);
      ctx.globalAlpha = 1;
    }

    function decode(i) {
      if (i < 0 || i >= COUNT || bitmaps[i] || pending[i] || !blobs[i]) return;
      pending[i] = true;
      createImageBitmap(blobs[i], { resizeWidth: decodeW, resizeQuality: "medium" }).then(function (bmp) {
        bitmaps[i] = bmp;
        pending[i] = false;
        lastKey = "";
        if (onScreen) kick();
      }).catch(function () { pending[i] = false; });
    }

    function nearestReady(i) {
      if (bitmaps[i]) return i;
      for (var d = 1; d < COUNT; d++) {
        if (bitmaps[i - d]) return i - d;
        if (bitmaps[i + d]) return i + d;
      }
      return -1;
    }

    function paint() {
      var f = smooth * (COUNT - 1);
      var i0 = Math.floor(f);
      var frac = f - i0;
      var i1 = Math.min(COUNT - 1, i0 + 1);
      var a = bitmaps[i0] ? i0 : nearestReady(i0);
      if (a < 0) return;
      var b = frac > 0.01 && i1 !== i0 && bitmaps[i1] && a === i0 ? i1 : -1;
      var key = a + "/" + b + "/" + frac.toFixed(3) + "/" + canvas.width + "x" + canvas.height;
      if (key === lastKey) return;
      lastKey = key;
      drawOne(bitmaps[a], 1);
      if (b >= 0) drawOne(bitmaps[b], frac);
      if (!canvas.classList.contains("is-ready")) canvas.classList.add("is-ready");
    }

    function progress() {
      var r = sec.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      var p = (vh - r.top) / (vh + r.height);
      return Math.max(0, Math.min(1, p));
    }

    function follow() {
      var top = -sec.getBoundingClientRect().top;
      var max = Math.max(0, sec.offsetHeight - canvas.offsetHeight);
      canvas.style.top = Math.max(0, Math.min(max, top)).toFixed(1) + "px";
    }

    function tick(now) {
      raf = 0;
      if (!onScreen) return;
      follow();
      var dt = lastT ? Math.min(64, now - lastT) : 16.67;
      lastT = now;
      target = progress();
      var k = 1 - Math.pow(1 - LERP, dt / 16.67);
      smooth += (target - smooth) * k;
      if (Math.abs(target - smooth) < 0.0006) smooth = target;
      var c = Math.round(smooth * (COUNT - 1));
      for (var d = -3; d <= 5; d++) if (!bitmaps[c + d]) decode(c + d);
      sizeCanvas();
      paint();
      raf = requestAnimationFrame(tick);
    }
    function kick() {
      if (!raf && onScreen) { lastT = 0; raf = requestAnimationFrame(tick); }
    }

    function load() {
      if (started) return;
      started = true;
      var next = 0, active = 0;
      function pump() {
        while (active < 6 && next < COUNT) {
          (function (i) {
            active++;
            fetch(frameSrc(sc.name, i)).then(function (r) { return r.blob(); }).then(function (b) {
              blobs[i] = b;
              active--;
              decode(i);
              pump();
            }).catch(function () { active--; pump(); });
          })(next++);
        }
      }
      pump();
    }

    if ("IntersectionObserver" in window) {
      // Preload and pre-decode well before the scene enters the viewport.
      var pre = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { load(); pre.disconnect(); }
        });
      }, { rootMargin: "220% 0px 220% 0px" });
      pre.observe(sec);
      var vis = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          onScreen = e.isIntersecting;
          if (onScreen) {
            load();
            target = smooth = progress();
            kick();
          } else if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        });
      }, { rootMargin: "0px" });
      vis.observe(sec);
    } else {
      load();
      onScreen = true;
      kick();
    }
    window.addEventListener("resize", function () { lastKey = ""; sizeCanvas(); if (onScreen) { paint(); } }, { passive: true });
  });
})();
