/* Starts the industry demo named in data-industry on #industryDemo. */
(function () {
  var H = window.HSIndustry;
  var root = document.getElementById('industryDemo');
  if (!root || !H) return;
  var def = H.defs[root.dataset.industry];
  if (!def) return;
  var ui = new H.UI(root, 'hsIndustryDemo_' + root.dataset.industry + '_v1', def.seed);
  ui.mount(def);
  window.__idmUI = ui;
})();

/* Industry pages: feature rows open an example, gentle scroll drift on full-bleed photos. */
(function () {
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.ip-row'); if (!b) return;
    var ex = document.getElementById(b.getAttribute('aria-controls')); if (!ex) return;
    var open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', open ? 'false' : 'true');
    ex.hidden = open;
  });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.ip-scene > .ip-bg img'));
  if (reduce || !imgs.length) return;
  var tick = false;
  function update() {
    tick = false;
    var vh = window.innerHeight || 1;
    imgs.forEach(function (img) {
      var host = img.parentElement.parentElement;
      var r = host.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 across the scroll
      img.style.setProperty('--ip-shift', (Math.max(-1.2, Math.min(1.2, p)) * -28).toFixed(1) + 'px');
    });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
