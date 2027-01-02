/* Smooth van push-in. Native page scrolling is never intercepted.
   Geometry is cached on load and resize; each shared animation frame only uses scrollY. */
(function () {
  var bus = window.__hsScroll;
  var sec = document.getElementById("macro");
  if (!sec || !bus) return;
  var name = "push", COUNT = 144, base = "./assets/cinema/";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var phone = window.innerWidth < 1024;
  var layer = sec.querySelector(":scope > .bleed-scene");
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "bleed-scene";
    layer.setAttribute("aria-hidden", "true");
    sec.insertBefore(layer, sec.firstChild);
    sec.classList.add("has-bleed");
  }
  sec.classList.add("has-cinema");
  sec.setAttribute("data-cinema", name);
  var old = layer.querySelector("img");
  var still = old || document.createElement("img");
  still.classList.add("cinema-still");
  still.removeAttribute("srcset");
  still.decoding = "async";
  still.alt = "";
  still.width = 720;
  still.height = 1280;
  still.src = base + name + "-still.webp";
  still.style.transform = "none";
  if (!old) layer.appendChild(still);
  if (reduce || saveData || !window.createImageBitmap) return;

  var canvas = document.createElement("canvas");
  canvas.className = "cinema-canvas";
  canvas.setAttribute("aria-hidden", "true");
  layer.appendChild(canvas);
  var ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
  var bitmaps = new Array(COUNT), blobs = new Array(COUNT);
  var secTop = 0, secH = 1, vh = window.innerHeight, canvasH = vh;
  var target = 0, smooth = 0, lastT = 0, jumpStart = 0;
  var lastKey = "", lastOffset = -1, wasVisible = false, started = false, ready = false;

  function pad(i) { return (i < 10 ? "00" : i < 100 ? "0" : "") + i; }

  function measure() {
    secTop = bus.top(sec);
    secH = sec.offsetHeight || 1;
    vh = window.innerHeight || 1;
    var cw = canvas.clientWidth || document.documentElement.clientWidth;
    canvasH = canvas.clientHeight || vh;
    var dpr = phone ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(cw * dpr));
    var h = Math.max(1, Math.round(canvasH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    lastKey = "";
  }

  function drawOne(bmp, alpha) {
    var cw = canvas.width, ch = canvas.height;
    var s = Math.max(cw / bmp.width, ch / bmp.height);
    var dw = bmp.width * s, dh = bmp.height * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(bmp, (cw - dw) / 2, (ch - dh) * 0.62, dw, dh);
    ctx.globalAlpha = 1;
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
    var i0 = Math.floor(f), frac = f - i0;
    var i1 = Math.min(COUNT - 1, i0 + 1);
    var a = bitmaps[i0] ? i0 : nearestReady(i0);
    if (a < 0) return;
    var b = frac > 0.01 && i1 !== i0 && bitmaps[i1] && a === i0 ? i1 : -1;
    var key = a + "/" + b + "/" + (b >= 0 ? frac.toFixed(3) : "0");
    if (key === lastKey) return;
    lastKey = key;
    drawOne(bitmaps[a], 1);
    if (b >= 0) drawOne(bitmaps[b], frac);
    if (!ready) {
      ready = true;
      canvas.classList.add("is-ready");
    }
  }

  function progress(y) {
    return Math.max(0, Math.min(1, (y + vh - secTop) / (vh + secH)));
  }

  function load() {
    if (started) return;
    started = true;
    // Coarse frames first, so even an early jump has a nearby decoded frame.
    var order = [], seen = {};
    [16, 8, 4, 2, 1].forEach(function (step) {
      for (var i = 0; i < COUNT; i += step) {
        if (!seen[i]) { seen[i] = true; order.push(i); }
      }
    });
    if (!seen[COUNT - 1]) order.push(COUNT - 1);
    var next = 0, active = 0;
    function pump() {
      while (active < 4 && next < order.length) {
        (function (i) {
          active++;
          fetch(base + name + "-" + pad(i) + ".webp")
            .then(function (r) {
              if (!r.ok) throw new Error("frame unavailable");
              return r.blob();
            })
            .then(function (blob) {
              blobs[i] = blob;
              return createImageBitmap(blob, { resizeWidth: phone ? 540 : 720, resizeQuality: "medium" });
            })
            .then(function (bmp) {
              bitmaps[i] = bmp;
              blobs[i] = null;
              if (wasVisible) { lastKey = ""; bus.wake(); }
            })
            .catch(function () {})
            .then(function () { active--; pump(); });
        })(order[next++]);
      }
    }
    pump();
  }

  bus.add({
    measure: measure,
    update: function (y, now) {
      var top = secTop - y;
      var visible = top < vh && top + secH > 0;
      if (!started && top < vh * 3) load();
      target = progress(y);
      if (!visible) {
        if (wasVisible) {
          // Keep the edge frame ready for the next entry.
          smooth = target;
        }
        wasVisible = false;
        lastT = 0;
        jumpStart = 0;
        return false;
      }
      if (!wasVisible) {
        wasVisible = true;
        lastT = 0;
      }
      var offset = Math.round(Math.max(0, Math.min(Math.max(0, secH - canvasH), -top)) * 10) / 10;
      if (offset !== lastOffset) {
        canvas.style.transform = "translate3d(0," + offset + "px,0)";
        lastOffset = offset;
      }
      var dt = lastT ? Math.max(1, Math.min(50, now - lastT)) : 16.67;
      lastT = now;
      var d = target - smooth;
      if (!jumpStart && Math.abs(d) > 0.12) jumpStart = now - dt;
      if (jumpStart) {
        var remaining = 220 - (now - jumpStart);
        if (remaining <= 1) {
          smooth = target;
          jumpStart = 0;
        } else {
          // Capped ease: each step shortens as the target approaches.
          var t = 1 - remaining / 220;
          var k = Math.min(0.35, Math.max(dt / remaining, 0.18 + t * 0.12));
          smooth += d * k;
          if (Math.abs(target - smooth) < 0.012) {
            smooth = target;
            jumpStart = 0;
          }
        }
      } else {
        smooth += d * (1 - Math.pow(1 - 0.12, dt / 16.67));
      }
      if (Math.abs(target - smooth) < 0.0006) smooth = target;
      paint();
      if (smooth !== target) return true;
      lastT = 0;
      return false;
    }
  });

  // Start after the initial page load, before the visitor can jump down.
  function prepare() {
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 300); };
    idle(load, { timeout: 1500 });
  }
  if (document.readyState === "complete") prepare();
  else window.addEventListener("load", prepare, { once: true });
})();
