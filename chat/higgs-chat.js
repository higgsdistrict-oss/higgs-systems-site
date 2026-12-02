/*! Higgs Chat v1.0 · website FAQ + enquiry assistant · (c) 2026 Higgs Systems
 * No server, no paid API, no cookies. Answers come only from the business's own FAQ data.
 *
 * Install (one line, before </body>):
 *   <script src="https://higgsdistrict-oss.github.io/higgs-systems-site/chat/higgs-chat.js"
 *           data-faq="https://example.co.uk/faq.json" defer></script>
 * or set window.HIGGS_CHAT = {...data} before the script loads.
 * Options (data-*): data-open="1" opens on load, data-position="left" puts the button bottom-left.
 */
(function () {
  'use strict';
  if (window.__higgsChat) return; window.__higgsChat = 1;
  var script = document.currentScript || (function () { var s = document.getElementsByTagName('script'); return s[s.length - 1]; })();
  var opt = (script && script.dataset) || {};

  /* ---------- text helpers ---------- */
  var STOP = ('a an and are as at be been but by can could do does did for from get got have has had how i if in into is it its ' +
    'me my of on or our please should shall anything something offer offers provide provides supply so than that the their them then there these they this to too us was we were what when where which ' +
    'who why will with would you your yours im ive hi hello hey any some just about tell know need want like there whats much many').split(' ');
  var STOPSET = {}; STOP.forEach(function (w) { STOPSET[w] = 1; });
  // Words that mean the same thing to a customer. First word is the canonical form.
  var SYN = [
    ['price', 'cost', 'costs', 'rate', 'rates', 'expensive', 'cheap', 'tariff', 'quote', 'pricing', 'prices'],  // not fee/charge: corkage fee, EV charging
    ['open', 'opening', 'hours', 'close', 'closing', 'closed', 'times', 'time', 'today', 'tomorrow', 'weekend'],
    ['book', 'booking', 'bookings', 'reserve', 'reservation', 'appointment', 'appointments', 'availability', 'available', 'slot', 'slots', 'date', 'dates'],
    ['cancel', 'cancellation', 'cancellations', 'refund', 'refunds', 'reschedule', 'change', 'amend', 'postpone'],
    ['park', 'parking', 'carpark'],
    ['where', 'location', 'located', 'address', 'directions', 'find', 'postcode', 'map'],
    ['contact', 'phone', 'call', 'email', 'telephone', 'number', 'ring', 'speak', 'talk', 'human', 'person', 'someone', 'staff'],
    ['allowed', 'allow', 'welcome', 'permitted'],
    ['dog', 'dogs', 'pet', 'pets', 'puppy', 'puppies', 'animal', 'animals'],
    ['cat', 'cats', 'kitten', 'kittens'],
    ['child', 'children', 'kid', 'kids', 'family', 'families', 'baby', 'babies', 'toddler', 'toddlers', 'age', 'ages', 'old'],
    ['disabled', 'disability', 'accessible', 'accessibility', 'wheelchair', 'mobility', 'step', 'steps'],
    ['deposit', 'deposits', 'upfront', 'advance'],
    ['food', 'eat', 'eating', 'catering', 'caterer', 'caterers', 'menu', 'cafe', 'restaurant', 'meal', 'meals', 'buffet'],
    ['drink', 'drinks', 'bar', 'alcohol', 'wine', 'corkage'],
    ['wifi', 'internet', 'wi-fi'],
    ['insurance', 'insured', 'cover', 'covered'],
    ['vaccination', 'vaccinations', 'vaccine', 'vaccines', 'jabs', 'kennel cough'],
    ['size', 'sizes', 'big', 'small', 'large', 'dimensions', 'space', 'sq', 'ft'],
    ['wedding', 'weddings', 'ceremony', 'reception', 'marry', 'married'],
    ['guest', 'guests', 'capacity', 'people', 'numbers', 'group', 'groups', 'player', 'players', 'team', 'hold', 'fit', 'accommodate', 'seat', 'seats', 'max', 'maximum'],
    ['party', 'parties', 'birthday', 'birthdays', 'celebration'],
    ['stay', 'overnight'],
    ['arrive', 'arrival', 'arriving'],
    ['lesson', 'lessons', 'driving', 'instructor', 'test', 'tests', 'learner', 'learners'],
    ['voucher', 'vouchers', 'gift', 'gifts'],
    ['payment', 'payments', 'pay', 'paying', 'card', 'cash', 'invoice', 'paypal', 'finance', 'instalments'],
    ['bring', 'wear', 'clothing', 'clothes', 'shoes', 'kit', 'need'],
    ['long', 'duration', 'last', 'lasts', 'minutes', 'hour'],
    ['move', 'moving', 'removal', 'removals', 'van'],
    ['packing', 'pack', 'boxes', 'box', 'wrapping', 'unpacking'],
    ['storage', 'store', 'unit', 'units', 'container', 'containers', 'locker'],
    ['physio', 'physiotherapy', 'physiotherapist', 'treatment', 'treatments', 'session', 'sessions', 'massage', 'injury', 'pain']  // not session: play sessions
  ];
  var GENERIC = { bring: 1, sell: 1, buy: 1, offer: 1, hire: 1, provide: 1, available: 1, book: 1, get: 1, have: 1, do: 1 };
  var CANON = {};
  SYN.forEach(function (g) { g.forEach(function (w) { if (!CANON[w]) CANON[w] = g[0]; }); });

  function stem(w) {
    if (CANON[w]) return CANON[w];
    var s = w;
    if (s.length > 5 && /ies$/.test(s)) s = s.slice(0, -3) + 'y';
    else if (s.length > 5 && /ing$/.test(s)) s = s.slice(0, -3);
    else if (s.length > 4 && /ed$/.test(s)) s = s.slice(0, -2);
    else if (s.length > 3 && /s$/.test(s) && !/ss$/.test(s)) s = s.slice(0, -1);
    return CANON[s] || s;
  }
  // Everyday phrasings that are made only of stop words, rewritten to the word they mean.
  var PHRASES = [[/\bi['’]d\b/g, ' '], [/\b(what )?times?\b(?=[^?]*\bcheck[ -]?(in|out)\b)/g, ' '], [/\bcheck[ -]?in\b( times?)?/g, ' checkin '], [/\bcheck[ -]?out\b( times?)?/g, ' checkout '], [/\bcar ?parks?\b|\bpark (my|the|a) car\b/g, ' parking '], [/\bhow much\b/g, ' price '], [/\bwhat time\b(?![^?]*\b(check|arriv|leav|depart|collect|drop))/g, ' open '], [/\bwhen (are|do) you\b/g, ' open '], [/\bhow long\b/g, ' long '],
    [/\bhow (do|can) i (get|find)\b/g, ' where '], [/\bget in touch\b/g, ' contact '], [/\b\d+ ?(years?|yrs?) ?olds?\b/g, ' child '], [/\bno ?shows?\b/g, ' cancel ']];
  function tokens(t) {
    t = ' ' + String(t || '').toLowerCase() + ' ';
    PHRASES.forEach(function (p) { t = t.replace(p[0], p[1]); });
    return t.replace(/[’']/g, '').replace(/[^a-z0-9£ ]+/g, ' ').split(/\s+/)
      .filter(function (w) { return w && !STOPSET[w]; }).map(stem);
  }
  function norm(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function linkify(s) {
    return esc(s)
      .replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:)]/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') + '</a>'; })
      .replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, function (e) { return '<a href="mailto:' + e + '">' + e + '</a>'; })
      .replace(/(?:\+44\s?|\b0)(?:\d[\s-]?){9,10}\b/g, function (p) { return '<a href="tel:' + p.replace(/[^\d+]/g, '') + '">' + p + '</a>'; });
  }

  /* ---------- search index ---------- */
  function Index(faqs) {
    var df = {}, docs = faqs.map(function (f) {
      var tq = tokens(f.q), tk = tokens((f.k || []).join(' ')), ta = tokens(f.a), w = {};
      ta.forEach(function (t) { w[t] = Math.max(w[t] || 0, 0.35); });
      tk.forEach(function (t) { w[t] = Math.max(w[t] || 0, 1); });
      tq.forEach(function (t) { w[t] = Math.max(w[t] || 0, 1.25); });
      Object.keys(w).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
      var qs = {}; tq.forEach(function (t) { qs[t] = 1; });
      return { f: f, w: w, qs: qs, qn: Object.keys(qs).length || 1 };
    });
    var N = docs.length || 1;
    var exact = {}; faqs.forEach(function (f) { exact[norm(f.q)] = f; });
    this.search = function (text) {
      if (exact[norm(text)]) return [{ f: exact[norm(text)], s: 1 }];   // a tapped suggestion or a word-for-word question
      var q = tokens(text); if (!q.length) return [];
      var seen = {}; q = q.filter(function (t) { return seen[t] ? 0 : (seen[t] = 1); });
      // Words the business never uses count only a little, so "how many guests can you HOLD" still finds the capacity answer.
      var qmax = 0; q.forEach(function (t) { qmax += df[t] ? Math.log(1 + N / df[t]) : 1.4; });
      return docs.map(function (d) {
        var s = 0, hit = 0;
        q.forEach(function (t) { if (d.w[t]) { s += Math.min(d.w[t], 1) * Math.log(1 + N / df[t]); hit++; } });
        var known = q.filter(function (t) { return df[t]; }).length || 1, cover = hit / known;
        var qhit = 0; q.forEach(function (t) { if (d.qs[t]) qhit++; });
        var prec = qhit / d.qn;   // how much of the stored question the customer's words cover
        var sc = qmax ? (s / qmax) * (0.55 + 0.45 * cover) * (0.6 + 0.4 * prec) : 0;
        // One common word matched on a question that's really about something else: suggest it, don't answer it.
        if (known === 1 && prec < 0.99 && q.some(function (t) { return df[t] >= 3; })) sc = Math.min(sc, 0.45);
        // One word asked ("how much is it" -> price) but the stored question is mostly about something else (VAT, bar tab).
        if (q.length === 1 && q[0] === 'price' && prec < 0.5) sc = Math.min(sc, 0.45);
        // "Do you sell cars?": only a generic verb matched and the thing asked about is unknown. Don't answer about boxes.
        if (q.length > known && q.every(function (t) { return !df[t] || GENERIC[t]; })) sc = Math.min(sc, 0.3);
        return { f: d.f, s: sc };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    };
  }

  /* ---------- opening hours (Europe/London) ---------- */
  var DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], DAYNAME = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
  function londonNow() {
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { day: o.weekday.slice(0, 3).toLowerCase(), mins: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var d = new Date(); return { day: DAYS[d.getDay()], mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  function ranges(v) {
    var out = []; String(v || '').replace(/(\d{1,2})[:.]?(\d{2})?\s*[-–to]+\s*(\d{1,2})[:.]?(\d{2})?/g, function (_, a, b, c, d) {
      out.push([(+a) * 60 + (+(b || 0)), (+c) * 60 + (+(d || 0))]);
    }); return out;
  }
  function hoursAnswer(h) {
    var now = londonNow(), today = h[now.day], open = ranges(today).some(function (r) { return now.mins >= r[0] && now.mins < r[1]; });
    var lines = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].filter(function (d) { return h[d]; })
      .map(function (d) { return DAYNAME[d] + ': ' + h[d]; }).join('\n');
    var head = ranges(today).length ? (open ? 'We\'re open right now.' : 'We\'re closed at the moment.') : '';
    return (head ? head + '\n\n' : '') + 'Our opening hours:\n' + lines;
  }

  /* ---------- colours ---------- */
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 0;
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  /* ---------- styles ---------- */
  var CSS = function (c, fg, side, ac) {
    return '' +
    ':host{all:initial}' +
    '*{box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.launch{position:fixed;' + side + ':20px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;height:56px;padding:0 20px 0 16px;border-radius:999px;border:0;background:' + c + ';color:' + fg + ';font-size:15.5px;font-weight:650;cursor:pointer;box-shadow:0 10px 30px -8px rgba(10,20,40,.45),0 2px 6px rgba(10,20,40,.18);transition:transform .2s cubic-bezier(.2,.8,.2,1),opacity .2s}' +
    '.launch:hover{transform:translateY(-2px)}.launch:active{transform:scale(.96)}.launch svg{width:24px;height:24px;flex:none}' +
    '.launch.hide{opacity:0;pointer-events:none;transform:scale(.8)}' +
    '.panel{position:fixed;' + side + ':20px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147483001;width:380px;height:min(620px,calc(100vh - 40px));display:flex;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 24px 70px -12px rgba(10,20,40,.45),0 4px 14px rgba(10,20,40,.12);transform-origin:bottom ' + side + ';transition:transform .28s cubic-bezier(.2,.8,.2,1),opacity .2s;color:#14202f}' +
    '.panel.closed{opacity:0;transform:scale(.6) translateY(30px);pointer-events:none}' +
    '.hd{background:' + c + ';color:' + fg + ';padding:14px 16px 14px 12px;display:flex;align-items:center;gap:10px;flex:none}' +
    '.x{width:40px;height:40px;border-radius:12px;border:0;background:rgba(255,255,255,.16);color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}' +
    '.x:hover{background:rgba(255,255,255,.26)}.x svg{width:18px;height:18px}' +
    '.av{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;font-weight:800;font-size:16px;flex:none}' +
    '.tt{min-width:0;flex:1}.tt b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tt small{display:flex;align-items:center;gap:6px;opacity:.85;font-size:12.5px}' +
    '.dot{width:8px;height:8px;border-radius:50%;background:#3ddc97;box-shadow:0 0 0 2px rgba(255,255,255,.35)}' +
    '.demo{background:#fff4d6;color:#6b4a00;font-size:12px;line-height:1.35;padding:7px 14px;border-bottom:1px solid #f0dfae;flex:none}' +
    '.log{flex:1;overflow-y:auto;padding:16px 14px 8px;background:#f5f6f8;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;overscroll-behavior:contain}' +
    '.m{max-width:86%;padding:10px 13px;border-radius:18px;font-size:15px;line-height:1.45;white-space:pre-line;word-wrap:break-word;animation:in .28s cubic-bezier(.2,.8,.2,1)}' +
    '.m a{color:inherit;font-weight:600}' +
    '.bot{background:#fff;align-self:flex-start;border-bottom-left-radius:6px;box-shadow:0 1px 2px rgba(10,20,40,.06)}' +
    '.me{background:' + c + ';color:' + fg + ';align-self:flex-end;border-bottom-right-radius:6px}' +
    '.src{display:block;margin-top:6px;font-size:12px;opacity:.6}' +
    '.typing{display:flex;gap:4px;padding:14px 14px}.typing i{width:7px;height:7px;border-radius:50%;background:#9aa4b2;animation:b 1s infinite}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}' +
    '@keyframes b{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}' +
    '@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '.chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;max-width:100%;animation:in .3s}' +
    '.chip{border:1.5px solid ' + c + ';color:#14202f;background:#fff;border-radius:999px;padding:7px 12px;font-size:13.5px;font-weight:600;cursor:pointer;line-height:1.2;text-align:left;min-height:36px}' +
    '.chip:hover{background:' + c + ';color:' + fg + '}' +
    '.form .act{justify-content:center}.chip{min-height:44px!important}.act{min-height:44px!important}.x{width:44px!important;height:44px!important}' +
    '.acts{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start}' +
    '.act{display:inline-flex;align-items:center;gap:6px;background:' + c + ';color:' + fg + ';border-radius:12px;padding:9px 13px;font-size:14px;font-weight:650;text-decoration:none;border:0;cursor:pointer;min-height:40px}' +
    '.act.alt{background:#fff;color:#14202f;border:1.5px solid #d9dee5}' +
    '.form{background:#fff;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:9px;align-self:stretch;box-shadow:0 1px 2px rgba(10,20,40,.06);animation:in .3s}' +
    '.form b{font-size:14.5px}.form input,.form textarea{min-height:44px;width:100%;border:1.5px solid #d9dee5;border-radius:10px;padding:10px 11px;font-size:16px;color:#14202f;background:#fbfcfd;resize:none}' +
    '.form input:focus,.form textarea:focus{outline:2px solid ' + c + ';outline-offset:2px;border-color:' + c + '}.form .note{font-size:13px;color:#4a5463}' +
    '.ft{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #e8ebef;background:#fff;flex:none}' +
    '.ft input{flex:1;min-width:0;border:1.5px solid #d9dee5;border-radius:999px;padding:0 16px;height:46px;font-size:16px;color:#14202f;background:#fbfcfd}' +
    '.ft input:focus{outline:2px solid ' + c + ';outline-offset:2px;border-color:' + c + '}' +
    '.send{width:46px;height:46px;border-radius:50%;border:0;background:' + c + ';color:' + fg + ';display:grid;place-items:center;cursor:pointer;flex:none}.send svg{width:20px;height:20px}' +
    '.pw{text-align:center;font-size:11px;color:#8a94a3;padding:0;background:#fff;flex:none}.pw a{color:inherit;text-decoration:none;font-weight:600;display:inline-block;padding:15px 6px}' +
    '.pw i{display:inline-grid;place-items:center;width:14px;height:14px;border-radius:4px;background:#0e1a2b;color:#e8a33d;font:800 9px/1 ui-sans-serif,system-ui,sans-serif;font-style:normal;vertical-align:-2px;margin:0 3px 0 2px}' +
    (ac ? '.av{background:' + ac + '!important;color:#0e1a2b;border-radius:11px}' : '') +
    '@media (max-width:520px){.panel{left:0;right:0;bottom:0;top:0;width:auto;height:auto;border-radius:0;padding-top:env(safe-area-inset-top)}.hd{padding-top:12px}}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';
  };
  var ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- the widget ---------- */
  function start(D) {
    D.faqs = D.faqs || [];
    var idx = new Index(D.faqs);
    // Suggestion buttons must always lead to a real answer: swap each for the stored question it best matches.
    D.suggestions = (D.suggestions || []).map(function (q) { var r = idx.search(q)[0]; return r && r.s >= 0.5 ? q : r && r.s >= 0.2 ? r.f.q : null; })
      .filter(function (q, i, a) { return q && a.indexOf(q) === i; });
    var color = /^#[0-9a-f]{6}$/i.test(D.brand_color || '') ? D.brand_color : '#0e1a2b';
    if (lum(color) > 0.6) color = '#0e1a2b';                // too pale for white text panels: fall back to ink
    var fg = lum(color) > 0.42 ? '#0e1a2b' : '#ffffff';
    var side = (opt.position === 'left' || D.position === 'left') ? 'left' : 'right';
    var name = D.business || 'us';

    var host = document.createElement('div'); host.id = 'higgs-chat';
    document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var accent = /^#[0-9a-f]{6}$/i.test(D.accent || '') ? D.accent : '';
    root.innerHTML = '<style>' + CSS(color, fg, side, accent) + '</style>' +
      '<button class="launch" part="launcher" aria-label="Open chat">' + ICON_CHAT + '<span>' + esc(D.launcher || 'Questions? Ask us') + '</span></button>' +
      '<section class="panel closed" role="dialog" aria-label="Chat with ' + esc(name) + '" aria-hidden="true">' +
      '<div class="hd"><button class="x" aria-label="Close chat">' + ICON_X + '</button>' +
      '<div class="av" aria-hidden="true">' + esc((name.match(/[A-Za-z0-9]/) || ['?'])[0].toUpperCase()) + '</div>' +
      '<div class="tt"><b>' + esc(name) + '</b><small><span class="dot"></span>Instant answers, any time</small></div></div>' +
      (D.demo ? '<div class="demo"><b>Demo, not official.</b> ' + esc(D.demo_note || 'A preview built from public information on this business\'s website. Answers may be out of date.') + '</div>' : '') +
      '<div class="log" aria-live="polite"></div>' +
      '<form class="ft" autocomplete="off"><input type="text" placeholder="Type your question…" aria-label="Your question" maxlength="300"><button class="send" aria-label="Send">' + ICON_SEND + '</button></form>' +
      '<div class="pw">Powered by <a href="https://higgsdistrict-oss.github.io/higgs-systems-site/chat/" target="_blank" rel="noopener"><i>H</i>Higgs Chat</a></div>' +
      '</section>';
    var $ = function (s) { return root.querySelector(s); };
    var launch = $('.launch'), panel = $('.panel'), log = $('.log'), form = $('.ft'), input = $('.ft input');
    var started = false, busy = false;

    function scroll() { log.scrollTop = log.scrollHeight; }
    function add(html, who) { var d = document.createElement('div'); d.className = 'm ' + who; d.innerHTML = html; log.appendChild(d); scroll(); return d; }
    function chips(list) {
      if (!list || !list.length) return;
      var w = document.createElement('div'); w.className = 'chips';
      list.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = q; b.onclick = function () { w.remove(); ask(q); }; w.appendChild(b); });
      log.appendChild(w); scroll();
    }
    function actions(list) {
      var w = document.createElement('div'); w.className = 'acts';
      list.forEach(function (a) {
        var el = document.createElement(a.href ? 'a' : 'button'); el.className = 'act' + (a.alt ? ' alt' : '');
        el.textContent = a.label; if (a.href) { el.href = a.href; if (/^https?:/.test(a.href)) { el.target = '_blank'; el.rel = 'noopener'; } } else { el.type = 'button'; el.onclick = a.fn; }
        w.appendChild(el);
      }); log.appendChild(w); scroll();
    }
    function reply(fn) {
      busy = true; var t = add('<span class="typing"><i></i><i></i><i></i></span>', 'bot'); t.style.padding = '0';
      setTimeout(function () { t.remove(); busy = false; fn(); }, 450 + Math.random() * 350);
    }
    function wazeHref() { return 'https://waze.com/ul?q=' + encodeURIComponent(D.address || name) + '&navigate=yes'; }
    function contactActs() {
      var a = [];
      if (D.booking_url) a.push({ label: 'Book / enquire online', href: D.booking_url });
      if (D.phone) a.push({ label: 'Call ' + D.phone, href: 'tel:' + D.phone.replace(/[^\d+]/g, ''), alt: !!D.booking_url });
      a.push({ label: 'Leave a message', fn: enquiry, alt: true });
      return a;
    }
    function enquiry() {
      if (root.querySelector('.log .form')) { root.querySelector('.log .form input').focus(); return; }
      var f = document.createElement('form'); f.className = 'form';
      f.innerHTML = '<b>Leave a message for ' + esc(name) + '</b>' +
        '<input name="n" placeholder="Your name" required maxlength="80" autocomplete="name">' +
        '<input name="c" placeholder="Email or phone number" required maxlength="120" autocomplete="email">' +
        '<textarea name="m" rows="3" placeholder="How can we help?" required maxlength="1000"></textarea>' +
        '<button class="act" type="submit">Send message</button>' +
        '<span class="note">' + (D.demo ? 'Demo: nothing is sent. In the live version your message goes straight to the team\'s inbox.' : D.form_endpoint ? 'Your message goes straight to the team by email.' : 'Opens your email app with your message ready to send.') + '</span>';
      f.onsubmit = function (e) {
        e.preventDefault(); var v = { n: f.n.value.trim(), c: f.c.value.trim(), m: f.m.value.trim() };
        if (!v.n || !v.c || !v.m) return;
        f.querySelectorAll('input,textarea,button').forEach(function (x) { x.disabled = true; });
        if (!D.demo && D.form_endpoint) {
          fetch(D.form_endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name: v.n, contact: v.c, message: v.m, _subject: 'Website chat enquiry from ' + v.n, page: location.href }) })
            .then(function (r) { if (!r.ok) throw 0; reply(function () { add('Thanks ' + esc(v.n.split(' ')[0]) + ', your message has been sent. The team will get back to you soon.', 'bot'); }); })
            .catch(function () { reply(function () { add('Sorry, that didn\'t send. Please ' + (D.phone ? 'call ' + linkify(D.phone) : 'email ' + linkify(D.email || '')) + '.', 'bot'); }); });
        } else if (D.demo || !D.email) {
          reply(function () { add(D.demo ? 'Thanks ' + esc(v.n.split(' ')[0]) + '. This is a demo, so nothing was sent. On the live version the team would get your message by email straight away.' : 'Thanks. Please call us to pass this on.', 'bot'); });
        } else {
          var body = v.m + '\n\nName: ' + v.n + '\nContact: ' + v.c + '\n\n(Sent from the chat on ' + location.hostname + ')';
          location.href = 'mailto:' + D.email + '?subject=' + encodeURIComponent('Website enquiry from ' + v.n) + '&body=' + encodeURIComponent(body);
          reply(function () { add('Your email app should now be open with your message ready. Just press send and the team will get back to you.', 'bot'); });
        }
      };
      log.appendChild(f); scroll(); setTimeout(function () { f.n.focus(); }, 50);
    }

    function answer(text) {
      var low = text.toLowerCase().trim();
      if (/^(hi|hello|hey|hiya|good (morning|afternoon|evening))\b[!. ]*$/.test(low)) return reply(function () { add('Hello! What would you like to know?', 'bot'); chips(D.suggestions); });
      if (/^(thanks|thank you|cheers|ta|great|perfect|brilliant|ok|okay)\b/.test(low) && low.length < 30) return reply(function () { add('You\'re welcome. Anything else I can help with?', 'bot'); });
      var res = idx.search(text), top = res[0];
      var wantsHuman = /\b(human|real person|speak to|talk to|someone|call me|ring me|contact)\b/.test(low);
      var wantsHours = /\b(open|opening|hours|close|closing)\b/.test(low) && D.hours;
      var wantsDirections = /\b(where|address|directions|find you|located|location|postcode)\b/.test(low) && D.address;
      if (top && top.s >= 0.5 && !wantsHuman) {
        return reply(function () {
          add(linkify(top.f.a), 'bot');
          if (wantsDirections) actions([{ label: 'Directions in Waze', href: wazeHref() }]);
          if (/\b(book|booking|reserve|availability|appointment)\b/.test(low) && D.booking_url) actions([{ label: 'Book / enquire online', href: D.booking_url }]);
          var rel = res.slice(1, 4).filter(function (r) { return r.s >= 0.3 && r.s >= top.s * 0.6; }).map(function (r) { return r.f.q; });
          if (rel.length) chips(rel.slice(0, 2));
        });
      }
      if (wantsHours) return reply(function () { add(esc(hoursAnswer(D.hours)), 'bot'); });
      if (wantsDirections) return reply(function () { add('You\'ll find us at:\n' + esc(D.address), 'bot'); actions([{ label: 'Directions in Waze', href: wazeHref() }]); });
      if (wantsHuman) return reply(function () { add('Of course. Here\'s how to reach the team:', 'bot'); actions(contactActs()); });
      return reply(function () {
        add('I\'m not sure about that one, sorry. The team can answer it for you' + (D.phone ? ', or you can call them on ' + linkify(D.phone) : '') + '.', 'bot');
        actions(contactActs());
        if (top && top.s >= 0.2) { add('Or did you mean one of these?', 'bot'); chips(res.slice(0, 3).map(function (r) { return r.f.q; })); }
      });
    }
    function ask(q) { q = String(q || '').trim(); if (!q || busy) return; add(esc(q), 'me'); answer(q); }

    function open() {
      panel.classList.remove('closed'); panel.setAttribute('aria-hidden', 'false'); launch.classList.add('hide');
      if (!started) { started = true; add(linkify(D.greeting || ('Hi! I can answer common questions about ' + name + '. What would you like to know?')), 'bot'); chips(D.suggestions); }
      if (window.matchMedia('(min-width:521px)').matches) setTimeout(function () { input.focus(); }, 280);
    }
    function close() { panel.classList.add('closed'); panel.setAttribute('aria-hidden', 'true'); launch.classList.remove('hide'); launch.focus(); }
    launch.onclick = open; $('.x').onclick = close;
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    form.onsubmit = function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); };
    window.HiggsChat = { debug: function (q) { return idx.search(q).slice(0, 3).map(function (r) { return [Math.round(r.s * 100) / 100, r.f.q]; }); }, open: open, close: close, ask: function (q) { open(); ask(q); }, data: D };
    if ((opt.open === '1' || D.open) && !window.matchMedia('(max-width:520px)').matches) open();  // never cover a phone screen uninvited
  }

  function boot() {
    if (window.HIGGS_CHAT) return start(window.HIGGS_CHAT);
    if (opt.faq) fetch(opt.faq).then(function (r) { return r.json(); }).then(start).catch(function () { /* no data, no widget */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
