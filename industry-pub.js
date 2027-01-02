/* Pubs demo: The Hollin Gate (made-up village pub). */
(function () {
  var H = window.HSIndustry, row = H.row, list = H.list, head = H.head, note = H.note, btn = H.btn, seg = H.seg, gbp = H.gbp, esc = H.esc;
  var DAYS = H.DAYS;
  function seed() {
    return { v: 1, stockTab: 'cellar',
      stock: [
        { id: 1, area: 'cellar', item: 'Example Lager kegs', unit: 'kegs', counted: 2, expected: 3, par: 4 },
        { id: 2, area: 'cellar', item: 'Example Pale Ale kegs', unit: 'kegs', counted: 3, expected: 3, par: 3 },
        { id: 3, area: 'cellar', item: 'Example Cider kegs', unit: 'kegs', counted: 1, expected: 1, par: 2 },
        { id: 4, area: 'bar', item: 'Example Gin 70cl', unit: 'bottles', counted: 4, expected: 4, par: 3 },
        { id: 5, area: 'bar', item: 'Example Tonic cases', unit: 'cases', counted: 2, expected: 4, par: 4 },
        { id: 6, area: 'bar', item: 'Example bottled ale', unit: 'bottles', counted: 22, expected: 22, par: 24 },
        { id: 7, area: 'kitchen', item: 'Beef mince', unit: 'kg', counted: 6, expected: 6, par: 5 },
        { id: 8, area: 'kitchen', item: 'Chips', unit: 'bags', counted: 3, expected: 5, par: 6 }
      ],
      orders: [
        { id: 1, supplier: 'Example Drinks Co', what: '6 kegs of Example Lager', usual: '2 kegs', reason: '', state: 'Flagged' },
        { id: 2, supplier: 'Example Food Supplies', what: 'Weekly kitchen order', usual: 'usual size', reason: '', state: 'Approved' }
      ],
      licences: [
        { what: 'Premises licence', who: 'The Hollin Gate', due: 'Annual fee due in 34 days', state: 'Due soon' },
        { what: 'Personal licence', who: 'Demo Manager One', due: 'No renewal needed', state: 'Current' },
        { what: 'Gas safety certificate', who: 'Kitchen and cellar', due: 'Renewal due in 21 days', state: 'Due soon' },
        { what: 'Electrical inspection (EICR)', who: 'Whole building', due: 'Due in 14 months', state: 'Current' },
        { what: 'Fire risk assessment review', who: 'Whole building', due: 'Due in 3 months', state: 'Current' },
        { what: 'Temporary event notice', who: 'Live music night, Sat 27 Feb', due: 'Send at least 10 working days before', state: 'To send' }
      ],
      week: 18420, pct: 12, adj: [['Cellar gas', -38.5], ['Card fees share', -22]], approved: [], exported: false,
      rota: {
        Mon: [['Demo Staff Three', 'Bar', '17:00–23:00']],
        Tue: [['Demo Staff Three', 'Bar', '17:00–23:00'], ['Demo Cook One', 'Kitchen', '16:00–21:30']],
        Wed: [['Demo Staff One', 'Bar', '17:00–23:00'], ['Demo Cook One', 'Kitchen', '16:00–21:30']],
        Thu: [['Demo Staff One', 'Bar', '12:00–16:00'], ['Demo Staff Two', 'Bar', '17:00–23:30'], ['Demo Cook One', 'Kitchen', '11:00–15:00']],
        Fri: [['Demo Staff One', 'Bar', '18:00–23:30'], ['Demo Staff Two', 'Bar', '18:00–00:30'], ['Demo Cook One', 'Kitchen', '16:00–22:00']],
        Sat: [['Demo Staff Two', 'Bar', '12:00–18:00'], ['Demo Staff Three', 'Bar', '18:00–00:30'], ['Demo Cook Two', 'Kitchen', '11:00–15:00'], ['Demo Cook One', 'Kitchen', '17:00–22:00']],
        Sun: [['Demo Staff One', 'Bar', '12:00–18:00'], ['Demo Cook Two', 'Kitchen', '11:00–16:00']]
      },
      sick: { day: 'Fri', who: 'Demo Staff One', cover: null, offered: false },
      holiday: [{ who: 'Demo Staff Two', when: 'Sat 16 Jan', state: 'Requested' }],
      checks: [
        { what: 'Opening check', detail: 'Doors, exits, toilets, fire exits clear', when: 'Today 10:30', by: 'Demo Staff Three', state: 'Done' },
        { what: 'Cellar temperature', detail: '11°C, within 11–13°C', when: 'Today 10:40', by: 'Demo Staff Three', state: 'Done' },
        { what: 'Kitchen fridge', detail: '4°C', when: 'Today 10:45', by: 'Demo Cook One', state: 'Done' },
        { what: 'Beer line clean', detail: 'Every 7 days', when: 'Last done 6 days ago', by: 'Demo Manager One', state: 'Due tomorrow' },
        { what: 'Closing check', detail: 'Cash up, alarms, lock-up', when: 'Tonight', by: '', state: 'To do' }
      ],
      allergens: [['Fish and chips', 'Fish, gluten'], ['Steak and ale pie', 'Gluten, milk, celery'], ['Nut roast', 'Nuts, gluten, milk'], ['Halloumi fries', 'Milk']],
      repairs: [
        { id: 1, what: 'Cellar cooler running warm', by: 'Demo Staff Two', state: 'Engineer booked Thursday', photo: true },
        { id: 2, what: 'Ladies\' toilet tap dripping', by: 'Demo Staff Three', state: 'Reported', photo: true },
        { id: 3, what: 'Garden bench loose', by: 'Demo Manager One', state: 'Fixed', photo: false }
      ],
      events: [
        { name: 'Friday quiz', when: 'Fri 20:00', guests: 40, deposit: 0, checklist: [['Quiz host booked', true], ['Extra bar staff', true], ['Prize vouchers', false]] },
        { name: 'Demo Customer One 40th birthday', when: 'Sat 19:00', guests: 35, deposit: 100, checklist: [['Function room set up', false], ['Buffet menu agreed', true], ['Deposit received', true]] },
        { name: 'Live music night', when: 'Sat 27 Feb', guests: 80, deposit: 0, checklist: [['Temporary event notice', false], ['Band confirmed', true], ['Door staff', false]] }
      ],
      incidents: [
        { when: 'Sat 22:40', what: 'Alcohol sale refused: no ID', who: 'Demo Staff Two', detail: 'Customer could not show ID. Refused politely, left.' },
        { when: 'Fri 21:15', what: 'ID checked and accepted', who: 'Demo Staff One', detail: 'Challenge 25 check, passport shown.' }
      ],
      takings: { cash: 612.4, card: 1843.2, hire: 100, petty: 46.8, counted: null },
      visits: [
        { when: 'Tue 14:00', by: 'Demo Area Manager', score: [['Cellar', 'Good'], ['Bar', 'Good'], ['Kitchen records', 'Line clean due'], ['Repairs', '1 open']] }
      ],
      log: [{ t: '10:30', who: 'Demo Staff Three', txt: 'Opening check signed' }]
    };
  }
  var views = {};
  views.stock = function (ui) {
    var S = ui.S, a = S.stockTab;
    var rows = S.stock.filter(function (s) { return s.area === a; });
    var diffs = S.stock.filter(function (s) { return s.counted !== s.expected; }).length;
    return H.stats([[diffs, 'stock differences'], [S.stock.filter(function (s) { return s.counted < s.par; }).length, 'below reorder level'], [S.orders.filter(function (o) { return o.state === 'Flagged'; }).length, 'orders flagged']]) +
      head('Stock take', 'Count vs sales and waste') + note('Count kegs, bottles, spirits and food. The count is compared with sales and waste, and any difference shows as a tinted row.') +
      seg('stocktab', [['cellar', 'Cellar'], ['bar', 'Bar'], ['kitchen', 'Kitchen']], a) +
      list(rows.map(function (s) {
        var d = s.counted - s.expected;
        return row({ act: 'stock', data: { id: s.id }, lead: String(s.counted), title: s.item, sub: 'Expected ' + s.expected + ' ' + s.unit + ' · reorder below ' + s.par, state: d === 0 ? (s.counted < s.par ? 'Reorder' : 'Matches') : (d > 0 ? '+' : '') + d + ' difference', tone: d !== 0 ? 'crit' : s.counted < s.par ? 't1' : '' });
      })) +
      head('Orders', 'Unusually large orders are flagged') + list(S.orders.map(function (o) {
        return row({ act: 'order', data: { id: o.id }, lead: o.state === 'Flagged' ? 'Flag' : 'OK', title: o.what, sub: o.supplier + ' · usual order ' + o.usual + (o.reason ? ' · reason: ' + o.reason : ''), state: o.state, tone: o.state === 'Flagged' ? 'crit' : 't2' });
      }));
  };
  views.licences = function (ui) {
    var S = ui.S;
    return head('Licences and safety dates', 'Warnings before anything is due') + note('Premises licence, personal licences and fire, gas and electrical dates in one place, with a warning before each is due.') +
      list(S.licences.map(function (l, i) { return row({ act: 'licence', data: { i: i }, lead: l.state === 'Current' ? 'OK' : l.state === 'Done' ? 'Done' : 'Due', title: l.what, sub: l.who + ' · ' + l.due, state: l.state, tone: l.state === 'Due soon' || l.state === 'To send' ? 't1' : l.state === 'Done' ? 't2' : '' }); }));
  };
  function payCalc(S) { var base = Math.round(S.week * S.pct) / 100; var adj = S.adj.reduce(function (a, x) { return a + x[1]; }, 0); return { base: base, adj: adj, total: Math.round((base + adj) * 100) / 100 }; }
  views.pay = function (ui) {
    var S = ui.S, p = payCalc(S);
    return H.stats([[gbp(S.week), 'turnover this week'], [S.pct + '%', 'operator share'], [gbp(p.total), 'operator pay']]) +
      head('Weekly operator pay', 'Two approvals needed') + note('Operator pay is worked out as a percentage of turnover, with adjustments and deductions shown. It can only be exported after two people approve it.') +
      list([row({ lead: 'Sales', title: 'Turnover for the week', state: gbp(S.week) }), row({ lead: S.pct + '%', title: 'Operator share of turnover', state: gbp(p.base) })]
        .concat(S.adj.map(function (x) { return row({ lead: 'Less', title: x[0], state: gbp(x[1]) }); }))
        .concat([row({ lead: 'Pay', title: 'Operator pay this week', state: gbp(p.total), tone: 't2' })])) +
      head('Approvals', S.approved.length + ' of 2') + list(['Demo Owner', 'Demo Bookkeeper'].map(function (n) { var ok = S.approved.indexOf(n) >= 0; return row({ act: ok ? '' : 'approve', data: { n: n }, lead: ok ? 'Yes' : 'Tap', title: n, sub: ok ? 'Approved' : 'Tap to approve as ' + n, state: ok ? 'Approved' : 'Waiting', tone: ok ? 't2' : 't1' }); })) +
      '<div class="idm-actions">' + btn(S.exported ? 'Exported' : 'Export pay', 'exportpay', {}, S.approved.length === 2 && !S.exported) + '</div>';
  };
  views.rota = function (ui) {
    var S = ui.S, sk = S.sick;
    return head('This week\'s rota', 'Split shifts') + note('Plan split shifts around busy nights and events, and handle shift swaps and holiday requests.') +
      (sk.cover ? '' : '<div class="idm-actions">' + btn(sk.day + ': ' + sk.who + ' called in sick. Find cover', 'sick', {}, true) + '</div>') +
      DAYS.map(function (d) {
        return head(d, S.rota[d].length + ' shifts') + list(S.rota[d].map(function (s, i) {
          var sick = sk.day === d && s[0] === sk.who && !sk.cover;
          var who = sk.day === d && s[0] === sk.who && sk.cover ? sk.cover : s[0];
          return row({ act: 'shift', data: { d: d, i: i }, lead: s[2].split('–')[0], title: who + ' · ' + s[1], sub: s[2] + (sick ? ' · off sick, needs cover' : (sk.cover && sk.day === d && s[0] === sk.who ? ' · covering for ' + sk.who : '')), state: sick ? 'Uncovered' : '', tone: sick ? 'crit' : '' });
        }));
      }).join('') +
      head('Holiday requests') + list(S.holiday.map(function (h, i) { return row({ act: 'holiday', data: { i: i }, lead: h.when.split(' ')[0], title: h.who, sub: h.when, state: h.state, tone: h.state === 'Requested' ? 't1' : 't2' }); }));
  };
  views.checks = function (ui) {
    var S = ui.S;
    return head('Opening and closing checks', 'Signed on a phone') + note('Opening and closing checks, cellar and kitchen temperatures and allergen information, signed by the person doing them.') +
      list(S.checks.map(function (c, i) { return row({ act: 'check', data: { i: i }, lead: c.state === 'Done' ? 'Done' : 'Due', title: c.what, sub: c.detail + ' · ' + c.when + (c.by ? ' · signed by ' + c.by : ''), state: c.state, tone: c.state === 'Done' ? 't2' : 't1' }); })) +
      head('Allergen information', '14 allergens') + list(S.allergens.map(function (a) { return row({ lead: 'Dish', title: a[0], sub: 'Contains: ' + a[1] }); }));
  };
  views.repairs = function (ui) {
    var S = ui.S;
    return head('Maintenance helpdesk', S.repairs.filter(function (r) { return r.state !== 'Fixed'; }).length + ' open') + note('Staff report a broken cellar cooler, leaking roof or till problem with a photo, and the manager tracks it until it is fixed.') +
      list(S.repairs.map(function (r) { return row({ act: 'repair', data: { id: r.id }, lead: '#' + r.id, title: r.what, sub: 'Reported by ' + r.by + (r.photo ? ' · photo attached' : ''), state: r.state, tone: r.state === 'Fixed' ? 't2' : 't1' }); })) +
      '<div class="idm-actions">' + btn('Report a problem', 'newrepair', {}, true) + '</div>';
  };
  views.events = function (ui) {
    var S = ui.S;
    return head('Events and function room', S.events.length + ' booked') + note('Bookings and deposits for parties, quizzes and live music, with a checklist for staff, catering and any temporary event notice.') +
      list(S.events.map(function (e, i) { var left = e.checklist.filter(function (c) { return !c[1]; }).length; return row({ act: 'event', data: { i: i }, lead: e.when.split(' ')[0], title: e.name, sub: e.when + ' · ' + e.guests + ' guests' + (e.deposit ? ' · deposit ' + gbp(e.deposit) : ''), state: left ? left + ' to do' : 'Ready', tone: left ? 't1' : 't2' }); })) +
      head('Refusals and incidents', 'For licensing visits') + list(S.incidents.map(function (x) { return row({ lead: x.when.split(' ')[0], title: x.what, sub: x.when + ' · ' + x.who + ' · ' + x.detail }); })) +
      '<div class="idm-actions">' + btn('Log a refusal or incident', 'newincident') + '</div>';
  };
  views.takings = function (ui) {
    var S = ui.S, t = S.takings, total = t.cash + t.card + t.hire;
    var diff = t.counted == null ? null : Math.round((t.counted - t.cash) * 100) / 100;
    return H.stats([[gbp(total), 'taken today'], [gbp(t.cash), 'cash expected'], [diff == null ? '—' : gbp(diff), 'cash difference']]) +
      head('Daily takings') + note('Cash, card and room-hire income, petty cash and any difference at the end of the day.') +
      list([row({ lead: 'Cash', title: 'Cash takings', state: gbp(t.cash) }), row({ lead: 'Card', title: 'Card takings', state: gbp(t.card) }), row({ lead: 'Hire', title: 'Function room hire', state: gbp(t.hire) }), row({ lead: 'Petty', title: 'Petty cash spent', state: gbp(t.petty) }),
        row({ act: 'countcash', lead: 'Count', title: 'Cash counted in the till', sub: t.counted == null ? 'Tap to enter tonight\'s count' : 'Counted ' + gbp(t.counted), state: diff == null ? 'Not counted' : diff === 0 ? 'Balances' : gbp(diff), tone: diff == null ? '' : diff === 0 ? 't2' : 'crit' })]) +
      head('Area manager visits') + list(S.visits.map(function (v, i) { return row({ act: 'visit', data: { i: i }, lead: v.when.split(' ')[0], title: 'Visit by ' + v.by, sub: v.when, state: 'Checklist done' }); })) +
      head('Weekly summary', 'For the owner') + list([
        row({ lead: 'Pay', title: 'Operator pay', state: gbp(payCalc(S).total) }),
        row({ lead: 'Stock', title: 'Stock differences', state: String(S.stock.filter(function (s) { return s.counted !== s.expected; }).length) }),
        row({ lead: 'Dates', title: 'Licences and certificates due soon', state: String(S.licences.filter(function (l) { return l.state === 'Due soon'; }).length) }),
        row({ lead: 'Fixes', title: 'Open repairs', state: String(S.repairs.filter(function (r) { return r.state !== 'Fixed'; }).length) })]) +
      H.logView(ui);
  };

  var actions = {
    stocktab: function (ui, d) { ui.S.stockTab = d.v; ui.render(); },
    stock: function (ui, d) { var s = ui.S.stock.filter(function (x) { return x.id === Number(d.id); })[0]; ui.sheet(s.item, '<p>Counted ' + s.counted + ' ' + esc(s.unit) + '. Expected ' + s.expected + ' from deliveries, sales and recorded waste.</p><div class="idm-actions">' + btn('Count one fewer', 'adj', { id: s.id, n: -1 }) + btn('Count one more', 'adj', { id: s.id, n: 1 }) + btn('Close', 'close') + '</div>'); },
    adj: function (ui, d) { var s = ui.S.stock.filter(function (x) { return x.id === Number(d.id); })[0]; s.counted = Math.max(0, s.counted + Number(d.n)); ui.render(); actions.stock(ui, d); },
    order: function (ui, d) { var o = ui.S.orders.filter(function (x) { return x.id === Number(d.id); })[0]; ui.sheet(o.what, '<p>' + esc(o.supplier) + '. Usual order: ' + esc(o.usual) + '.</p>' + (o.state === 'Flagged' ? H.field('Reason for the larger order', 'odReason', o.reason || '') + '<div class="idm-warn" id="odWarn" hidden></div><div class="idm-actions">' + btn('Approve with reason', 'approveorder', { id: o.id }, true) + btn('Close', 'close') + '</div>' : '<p>Approved' + (o.reason ? ': ' + esc(o.reason) : '') + '</p><div class="idm-actions">' + btn('Close', 'close') + '</div>')); },
    approveorder: function (ui, d) { var o = ui.S.orders.filter(function (x) { return x.id === Number(d.id); })[0]; var r = H.val('odReason'); if (!r) { var w = document.getElementById('odWarn'); w.hidden = false; w.textContent = 'Add a reason before approving a flagged order.'; return; } o.reason = r; o.state = 'Approved'; ui.log('Demo Manager One', 'Flagged order approved: ' + r); ui.render(); H.closeSheet(); ui.toast('Order approved'); },
    licence: function (ui, d) { var l = ui.S.licences[Number(d.i)]; ui.sheet(l.what, '<p>' + esc(l.who) + ' · ' + esc(l.due) + '</p><div class="idm-actions">' + (l.state !== 'Current' && l.state !== 'Done' ? btn('Mark renewed or sent', 'donelicence', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    donelicence: function (ui, d) { var l = ui.S.licences[Number(d.i)]; l.state = 'Done'; l.due = 'Updated today'; ui.log('Demo Manager One', l.what + ' updated'); ui.render(); H.closeSheet(); },
    approve: function (ui, d) { if (ui.S.approved.indexOf(d.n) < 0) ui.S.approved.push(d.n); ui.log(d.n, 'Approved weekly operator pay'); ui.render(); },
    exportpay: function (ui) { if (ui.S.approved.length < 2) { ui.toast('Two approvals are needed before export'); return; } ui.S.exported = true; ui.log('System', 'Weekly operator pay exported'); ui.render(); ui.toast('Exported in the demo'); },
    sick: function (ui) { var sk = ui.S.sick; ui.sheet('Find cover for ' + sk.day, note(sk.who + ' is off the Friday bar shift, 18:00–23:30.') + list([row({ act: 'offer', data: { n: 'Demo Staff Two' }, lead: 'Free', title: 'Demo Staff Two', sub: 'Not working Friday · 22 hours this week', state: sk.offered ? 'Asked' : 'Ask', tone: sk.offered ? 't1' : '' }), row({ lead: 'Busy', title: 'Demo Staff Three', sub: 'Already on Saturday until 00:30 · rest break needed', state: 'Not suggested' })]) + (sk.offered ? '<div class="idm-actions">' + btn('Demo Staff Two accepts', 'acceptcover', {}, true) + '</div>' : '')); },
    offer: function (ui) { ui.S.sick.offered = true; ui.render(); actions.sick(ui); },
    acceptcover: function (ui) { var sk = ui.S.sick; sk.cover = 'Demo Staff Two'; ui.log('Demo Staff Two', 'Covering Friday bar shift for ' + sk.who); ui.render(); H.closeSheet(); ui.toast('Friday shift covered'); },
    shift: function (ui, d) { var s = ui.S.rota[d.d][Number(d.i)]; ui.sheet(s[0], '<p>' + esc(d.d) + ' · ' + esc(s[1]) + ' · ' + esc(s[2]) + '</p><div class="idm-actions">' + btn('Close', 'close') + '</div>'); },
    holiday: function (ui, d) { var h = ui.S.holiday[Number(d.i)]; ui.sheet('Holiday request', '<p>' + esc(h.who) + ' · ' + esc(h.when) + '</p><div class="idm-actions">' + (h.state === 'Requested' ? btn('Approve', 'holidayok', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    holidayok: function (ui, d) { ui.S.holiday[Number(d.i)].state = 'Approved'; ui.render(); H.closeSheet(); },
    check: function (ui, d) { var c = ui.S.checks[Number(d.i)]; ui.sheet(c.what, '<p>' + esc(c.detail) + ' · ' + esc(c.when) + '</p>' + (c.what === 'Cellar temperature' || c.what === 'Kitchen fridge' ? H.field('Reading °C', 'ckTemp', '', 'number') : '') + '<div class="idm-actions">' + (c.state !== 'Done' ? btn('Sign off as done', 'donecheck', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    donecheck: function (ui, d) { var c = ui.S.checks[Number(d.i)]; var t = H.val('ckTemp'); if (t) { c.detail = t + '°C recorded'; } c.state = 'Done'; c.when = 'Today ' + H.nowHM(); c.by = 'Demo Staff Three'; ui.log('Demo Staff Three', c.what + ' signed off'); ui.render(); H.closeSheet(); },
    repair: function (ui, d) { var r = ui.S.repairs.filter(function (x) { return x.id === Number(d.id); })[0]; ui.sheet(r.what, '<p>Reported by ' + esc(r.by) + ' · ' + esc(r.state) + '</p><div class="idm-actions">' + (r.state === 'Reported' ? btn('Book engineer', 'repstate', { id: r.id, s: 'Engineer booked' }, true) : '') + (r.state !== 'Fixed' ? btn('Mark fixed', 'repstate', { id: r.id, s: 'Fixed' }, r.state !== 'Reported') : '') + btn('Close', 'close') + '</div>'); },
    repstate: function (ui, d) { var r = ui.S.repairs.filter(function (x) { return x.id === Number(d.id); })[0]; r.state = d.s; ui.log('Demo Manager One', r.what + ': ' + d.s.toLowerCase()); ui.render(); H.closeSheet(); },
    newrepair: function (ui) { ui.sheet('Report a problem', H.field('What is wrong', 'rpWhat', 'Till drawer sticking') + '<div class="idm-actions">' + btn('Send with photo', 'saverepair', {}, true) + btn('Cancel', 'close') + '</div>'); },
    saverepair: function (ui) { var S = ui.S, id = Math.max.apply(null, S.repairs.map(function (r) { return r.id; })) + 1; S.repairs.unshift({ id: id, what: H.val('rpWhat') || 'Problem', by: 'Demo Staff One', state: 'Reported', photo: true }); ui.render(); H.closeSheet(); ui.toast('Reported to the manager'); },
    event: function (ui, d) { var e = ui.S.events[Number(d.i)]; ui.sheet(e.name, '<p>' + esc(e.when) + ' · ' + e.guests + ' guests' + (e.deposit ? ' · deposit ' + gbp(e.deposit) : '') + '</p>' + e.checklist.map(function (c, j) { return '<button type="button" class="idm-check" data-act="evtick" data-i="' + d.i + '" data-j="' + j + '" aria-pressed="' + (c[1] ? 'true' : 'false') + '"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>' + esc(c[0]) + '</button>'; }).join('') + '<div class="idm-actions" style="margin-top:14px">' + btn('Close', 'close') + '</div>'); },
    evtick: function (ui, d) { var c = ui.S.events[Number(d.i)].checklist[Number(d.j)]; c[1] = !c[1]; ui.render(); actions.event(ui, d); },
    newincident: function (ui) { ui.sheet('Log a refusal or incident', H.select('Type', 'inType', [['Alcohol sale refused: no ID', 'Alcohol sale refused: no ID'], ['ID checked and accepted', 'ID checked and accepted'], ['Incident: customer asked to leave', 'Incident: customer asked to leave']], 'Alcohol sale refused: no ID') + H.field('What happened', 'inWhat', 'Customer could not show ID.') + '<div class="idm-actions">' + btn('Save to the log', 'saveincident', {}, true) + btn('Cancel', 'close') + '</div>'); },
    saveincident: function (ui) { ui.S.incidents.unshift({ when: 'Today ' + H.nowHM(), what: H.val('inType'), who: 'Demo Staff One', detail: H.val('inWhat') }); ui.render(); H.closeSheet(); },
    countcash: function (ui) { ui.sheet('Count the cash', H.field('Cash counted (£)', 'tkCount', ui.S.takings.counted == null ? '' : ui.S.takings.counted, 'number') + '<div class="idm-actions">' + btn('Save count', 'savecount', {}, true) + btn('Cancel', 'close') + '</div>'); },
    savecount: function (ui) { var v = parseFloat(H.val('tkCount')); if (isNaN(v)) { ui.toast('Enter the amount counted'); return; } ui.S.takings.counted = Math.round(v * 100) / 100; ui.log('Demo Manager One', 'Cash counted: ' + gbp(v)); ui.render(); H.closeSheet(); },
    visit: function (ui, d) { var v = ui.S.visits[Number(d.i)]; ui.sheet('Visit checklist', '<p>' + esc(v.by) + ' · ' + esc(v.when) + '</p>' + list(v.score.map(function (s) { return row({ lead: s[1] === 'Good' ? 'OK' : 'Note', title: s[0], state: s[1], tone: s[1] === 'Good' ? '' : 't1' }); })) + '<div class="idm-actions">' + btn('Close', 'close') + '</div>'); }
  };
  H.defs.pub = { biz: 'The Hollin Gate · Village pub', tabs: [['stock', 'Stock takes'], ['licences', 'Licences & safety'], ['pay', 'Weekly pay'], ['rota', 'Rota'], ['checks', 'Checks & allergens'], ['repairs', 'Maintenance'], ['events', 'Events & incidents'], ['takings', 'Takings & visits']], views: views, actions: actions, seed: seed };
})();
