/* Full-bleed section scenes with gentle scroll-linked parallax. */
(function () {
  var photos = [
    "hero-calm.webp",
    "ind-cafe.webp",
    "macro-screen.webp",
    "ind-trades.webp",
    "ind-salon.webp",
    "hero-chaos.webp",
    "ind-shop.webp",
    "ind-clinic.webp",
    "ind-care.webp",
    "ind-pub.webp"
  ];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function prefix() {
    var path = location.pathname;
    if (/\/(pricing|industries|trades|salons|clinics|care|demos|how-it-works|about|referrals)\/?/.test(path) && !/\/demos\/(book|quote|care)/.test(path)) return "../";
    if (/\/demos\/(book|quote|care)/.test(path)) return "../../";
    return "./";
  }
  var root = prefix();
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section, body > section, section"));
  var seen = [];
  sections.forEach(function (sec) {
    if (seen.indexOf(sec) !== -1) return;
    seen.push(sec);
    if (sec.id === "hero" || sec.id === "transformation") return;
    if (sec.querySelector(":scope > .bleed-scene")) return;
    if (sec.classList.contains("page-cinema-hero")) return;
    var layer = document.createElement("div");
    layer.className = "bleed-scene";
    layer.setAttribute("aria-hidden", "true");
    var img = document.createElement("img");
    var pick = photos[seen.length % photos.length];
    if (sec.id === "macro") pick = "ind-pub.webp";
    if (sec.id === "industries") pick = "ind-cafe.webp";
    if (sec.id === "system") pick = "ind-cafe.webp";
    if (sec.id === "addons") pick = "ind-shop.webp";
    if (sec.id === "guardians") pick = "hero-calm.webp";
    if (sec.id === "dashboard") pick = "ind-trades.webp";
    if (sec.id === "pricing") pick = "hero-calm.webp";
    if (sec.id === "how") pick = "ind-salon.webp";
    if (sec.id === "demo-split") pick = "hero-calm.webp";
    if (/pricing/.test(location.pathname)) {
      var pricingPhotos = ["ind-pub.webp", "ind-salon.webp", "hero-calm.webp", "ind-cafe.webp"];
      pick = pricingPhotos[seen.indexOf(sec) % pricingPhotos.length];
    }
    img.src = root + "assets/studio/" + pick;
    img.alt = "";
    img.decoding = "async";
    img.loading = "lazy";
    layer.appendChild(img);
    sec.insertBefore(layer, sec.firstChild);
    sec.classList.add("has-bleed");
  });

  var scenes = Array.prototype.slice.call(document.querySelectorAll(".bleed-scene img, .page-cinema-bg img"));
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
      img.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0) scale(1.08)";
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
})();
