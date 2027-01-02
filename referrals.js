/* Written referrals, personal share links and referral terms. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ENDPOINT = 'https://app.higgssystems.co.uk/api/brief';
  var KEY = 'hs-referral-link-v1';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var val = function (id) { return ($(id) && $(id).value || '').trim(); };
  var line = function (id) { return val(id).replace(/[\r\n]+/g, ' '); };
  function saved() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; } }
  function save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {} }
  var current = saved();

  var form = $('referralForm');
  var error = $('rfError');
  var sending = false;
  var emailOK = function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@.]+(?:\.[^\s@.]+)*$/.test(s) && /\.[^\s@.]{2,}$/.test(s); };
  var phoneOK = function (s) { return /^[+()\d\s.-]+$/.test(s) && s.replace(/\D/g, '').length >= 7 && s.replace(/\D/g, '').length <= 15; };
  function makeCode(business) {
    var base = business.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
      .replace(/&/g, ' AND ').replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-+$/g, '');
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var bytes = new Uint8Array(5);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    var suffix = Array.prototype.map.call(bytes, function (b) { return alphabet[b % alphabet.length]; }).join('');
    return (base || 'REFER') + '-' + suffix;
  }
  function linkFor(code) { return 'https://higgssystems.co.uk/?ref=' + encodeURIComponent(code) + '#demo-split'; }
  function showLink() {
    if (!current || !current.code) return;
    $('rfCodeBusiness').value = current.business;
    $('rfLink').value = linkFor(current.code);
    $('rfLinkResult').hidden = false;
  }

  if (form) {
    var plan = $('rfPlan');
    plan.addEventListener('change', function () { $('rfSitesField').hidden = !plan.value; });
    form.addEventListener('input', function (e) {
      if (e.target.removeAttribute) e.target.removeAttribute('aria-invalid');
    });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (sending) return;
      error.textContent = '';
      Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (el) { el.removeAttribute('aria-invalid'); });
      function fail(id, message) {
        error.textContent = message;
        var el = $(id);
        el.setAttribute('aria-invalid', 'true');
        el.focus();
      }
      var required = [
        ['rfName', 'Add your name.'],
        ['rfBusiness', 'Add your business name.'],
        ['rfEmail', 'Add your email address.'],
        ['rfTarget', 'Add the name of the business you are referring.'],
        ['rfContactName', 'Add their contact name.'],
        ['rfContact', 'Add their email address or phone number.']
      ];
      for (var i = 0; i < required.length; i++) {
        if (!val(required[i][0])) return fail(required[i][0], required[i][1]);
      }
      if (!emailOK(val('rfEmail'))) return fail('rfEmail', 'Add a valid email address for yourself.');
      var contact = val('rfContact');
      if (!emailOK(contact) && !phoneOK(contact)) return fail('rfContact', 'Add a valid email address or phone number for their contact.');
      var sites = plan.value ? Number(val('rfSites')) : null;
      if (plan.value && (!Number.isInteger(sites) || sites < 1 || sites > 999)) return fail('rfSites', 'Add a whole number of sites between 1 and 999.');
      if (!$('rfConsent').checked) return fail('rfConsent', 'Confirm that this business has agreed to be contacted.');

      var code = current && current.business && current.business.toLowerCase() === val('rfBusiness').toLowerCase() ? current.code : '';
      var referral = {
        type: 'website-referral',
        source: 'website-referral',
        name: line('rfName'), business: line('rfBusiness'), email: line('rfEmail'),
        target: line('rfTarget'), contactName: line('rfContactName'), contact: line('rfContact'),
        note: val('rfNote'), plan: plan.value, sites: sites, code: code, consent: true
      };
      var plans = { lite: 'Standard Lite', standard: 'Standard', bespoke: 'Bespoke' };
      var details = [
        'REFERRAL (website)',
        'Source: website-referral',
        'Referred by: ' + referral.name + ' <' + referral.email + '>',
        'Referring business: ' + referral.business,
        'Business referred: ' + referral.target,
        'Their contact: ' + referral.contactName,
        'Their email or phone: ' + referral.contact,
        'Plan: ' + (plans[referral.plan] || 'Not sure yet'),
        'Number of sites: ' + (sites || '-'),
        'Referral: ' + (code || '-'),
        'Agreed to be contacted: yes'
      ].join('\n');
      var note = referral.note || '-';
      var rec = {
        source: 'website-referral',
        sourceFlag: 'website-referral',
        referralLead: referral,
        industry: 'other', lang: 'en',
        business: referral.business,
        contact: { name: referral.name, email: referral.email, business: referral.business },
        answers: { fix: ['Source: website-referral'], other: (details + '\nNote: ' + note).slice(0, 2000) },
        brief: details + '\nNote: ' + note,
        website: val('rfWebsite')
      };
      if (code) rec.referral = { code: code, t: new Date().toISOString() };
      sending = true;
      var button = $('rfSubmit');
      button.disabled = true; button.textContent = 'Sending…';
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 15000);
      var ok = false;
      try {
        var response = await fetch(ENDPOINT, {
          method: 'POST', signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rec)
        });
        ok = response.ok;
        if (ok) {
          var result = await response.json();
          ok = !!(result && result.ok);
        }
      } catch (_) { ok = false; }
      finally {
        clearTimeout(timer); sending = false;
        button.disabled = false; button.textContent = 'Send referral';
      }
      if (!ok) {
        error.textContent = "Couldn't send just now. Your details are still here. Please try again, or email ";
        var a = document.createElement('a');
        a.href = 'mailto:higgsdistrict@gmail.com'; a.textContent = 'higgsdistrict@gmail.com';
        error.append(a, '.');
        return;
      }
      $('rfSuccessText').textContent = 'Thank you. We have recorded your referral of ' + referral.target + ' for ' + referral.business + '.';
      if (!current) $('rfCodeBusiness').value = referral.business;
      form.hidden = true;
      $('rfSuccess').hidden = false;
      $('rfSuccess').focus();
    });
    $('rfAgain').addEventListener('click', function () {
      var keep = [val('rfName'), val('rfBusiness'), val('rfEmail')];
      form.reset();
      $('rfName').value = keep[0]; $('rfBusiness').value = keep[1]; $('rfEmail').value = keep[2];
      $('rfSitesField').hidden = true;
      form.hidden = false; $('rfSuccess').hidden = true;
      $('rfTarget').focus();
    });
  }

  var codeForm = $('rfCodeForm');
  async function copyLink() {
    var input = $('rfLink');
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(input.value);
      else {
        input.focus(); input.select();
        if (!document.execCommand('copy')) throw new Error('copy');
      }
      $('rfCopyStatus').textContent = 'Link copied.';
    } catch (_) {
      input.focus(); input.select(); input.setSelectionRange(0, input.value.length);
      $('rfCopyStatus').textContent = 'The link is selected. Copy it from the field above.';
    }
  }
  if (codeForm) {
    showLink();
    codeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var business = val('rfCodeBusiness');
      $('rfCodeError').textContent = '';
      if (!business) {
        $('rfCodeError').textContent = 'Add your business name to create your link.';
        $('rfCodeBusiness').focus(); return;
      }
      if (!current || current.business !== business) {
        var code = makeCode(business);
        current = { business: business, code: code };
        save(current);
      }
      showLink();
      $('rfCopyStatus').textContent = '';
    });
    $('rfCopy').addEventListener('click', copyLink);
    if (navigator.share) {
      $('rfNative').hidden = false;
      $('rfNative').addEventListener('click', async function () {
        try {
          await navigator.share({ title: 'Higgs Systems', text: 'Higgs Systems booking, rota and invoicing software. My business gets a referral reward if you sign up.', url: $('rfLink').value });
        } catch (err) {
          if (err && err.name !== 'AbortError') await copyLink();
        }
      });
    }
  }

  var layer = $('rfTermsLayer');
  if (!layer) return;
  var sheet = $('rfTermsSheet'), content = $('rfTermsContent');
  var opener = null, isOpen = false, closing = false, pushed = false, startY = 0, startX = 0, lastY = 0, lastT = 0, velocity = 0, tracking = false, dy = 0;
  var previousOverflow = '', inertEls = [];

  function openSheet(trigger) {
    if (isOpen) return;
    opener = trigger; isOpen = true; closing = false;
    layer.hidden = false;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    inertEls = Array.prototype.slice.call(document.body.children).filter(function (el) { return el !== layer && el.tagName !== 'SCRIPT' && !el.inert; });
    inertEls.forEach(function (el) { el.inert = true; });
    content.scrollTop = 0;
    sheet.style.transform = reduce.matches ? 'translate3d(0,0,0)' : 'translate3d(0,100%,0)';
    void sheet.offsetHeight;
    sheet.style.transform = 'translate3d(0,0,0)';
    $('rfTermsClose').focus({ preventScroll: true });
    try { history.pushState(Object.assign({}, history.state || {}, { rfTerms: true }), '', location.href); pushed = true; } catch (_) { pushed = false; }
  }
  function finish() {
    if (!isOpen) return;
    isOpen = false; closing = false;
    layer.hidden = true; sheet.style.transform = '';
    document.documentElement.style.overflow = previousOverflow;
    inertEls.forEach(function (el) { el.inert = false; }); inertEls = [];
    if (opener) opener.focus({ preventScroll: true });
  }
  function closeSheet(fromHistory) {
    if (!isOpen || closing) return;
    if (!fromHistory && pushed && history.state && history.state.rfTerms) {
      pushed = false; history.back(); return;
    }
    closing = true; pushed = false;
    sheet.style.transform = 'translate3d(0,100%,0)';
    if (reduce.matches) finish(); else setTimeout(finish, 300);
  }
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('a[data-rf-terms], footer a[href$="referral-terms.html"]');
    if (!trigger || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); openSheet(trigger);
  });
  $('rfTermsClose').addEventListener('click', function () { closeSheet(false); });
  $('rfTermsBackdrop').addEventListener('click', function () { closeSheet(false); });
  window.addEventListener('popstate', function () { if (isOpen) { pushed = false; closeSheet(true); } });
  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(false); }
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(sheet.querySelectorAll('button,a[href],input,[tabindex="0"]')).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  function begin(y, x) { tracking = true; startY = lastY = y; startX = x; lastT = performance.now(); velocity = 0; dy = 0; }
  function move(y, t, e) {
    if (!tracking) return;
    var delta = y - startY;
    if (delta <= 0) { dy = 0; sheet.style.transform = 'translate3d(0,0,0)'; return; }
    if (e && e.cancelable) e.preventDefault();
    var now = t || performance.now();
    velocity = (y - lastY) / Math.max(1, now - lastT);
    lastY = y; lastT = now; dy = delta;
    sheet.classList.add('rf-dragging');
    sheet.style.transform = 'translate3d(0,' + dy + 'px,0)';
  }
  function end() {
    if (!tracking) return;
    tracking = false; sheet.classList.remove('rf-dragging');
    if (dy > Math.min(140, sheet.offsetHeight * .25) || (dy > 35 && velocity > .55 && performance.now() - lastT < 120)) closeSheet(false);
    else sheet.style.transform = 'translate3d(0,0,0)';
    dy = 0;
  }
  var top = $('rfSheetTop');
  top.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || e.pointerType === 'touch') return;
    begin(e.clientY, e.clientX); top.setPointerCapture(e.pointerId);
  });
  top.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') move(e.clientY, performance.now(), e); });
  top.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') end(); });
  top.addEventListener('pointercancel', function (e) { if (e.pointerType !== 'touch') end(); });
  var touchStart = null;
  sheet.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    var inTop = !!e.target.closest('#rfSheetTop');
    touchStart = { y: e.touches[0].clientY, x: e.touches[0].clientX, allowed: inTop || content.scrollTop <= 0 };
  }, { passive: true });
  sheet.addEventListener('touchmove', function (e) {
    if (!touchStart || !touchStart.allowed) return;
    var y = e.touches[0].clientY, x = e.touches[0].clientX;
    if (!tracking) {
      var d = y - touchStart.y;
      if (d < 0 || Math.abs(x - touchStart.x) > Math.abs(d)) { touchStart.allowed = false; return; }
      if (!e.target.closest('#rfSheetTop') && content.scrollTop > 0) { touchStart.allowed = false; return; }
      begin(touchStart.y, touchStart.x);
    }
    move(y, performance.now(), e);
  }, { passive: false });
  sheet.addEventListener('touchend', function () { end(); touchStart = null; });
  sheet.addEventListener('touchcancel', function () { end(); touchStart = null; });
})();
