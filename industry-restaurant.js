/* Restaurants & cafés demo: The Marlpit Kitchen (made-up restaurant). */
(function () {
  var H = window.HSIndustry, row = H.row, list = H.list, head = H.head, note = H.note, btn = H.btn, seg = H.seg, gbp = H.gbp, esc = H.esc;
  var TABLES = [{ id: 'T1', seats: 2 }, { id: 'T2', seats: 2 }, { id: 'T3', seats: 4 }, { id: 'T4', seats: 4 }, { id: 'T5', seats: 4 }, { id: 'T6', seats: 6 }, { id: 'T7', seats: 8 }];
  var ALLERGENS = ['Celery', 'Gluten', 'Crustaceans', 'Eggs', 'Fish', 'Lupin', 'Milk', 'Molluscs', 'Mustard', 'Nuts', 'Peanuts', 'Sesame', 'Soya', 'Sulphites'];
  function seed() {
    return { v: 1, svc: 'dinner',
      bookings: [
        { id: 1, time: '12:30', name: 'Demo Guest One', party: 2, table: 'T1', svc: 'lunch', state: 'Seated', allergy: '' },
        { id: 2, time: '13:00', name: 'Demo Guest Two', party: 4, table: 'T3', svc: 'lunch', state: 'Booked', allergy: '' },
        { id: 3, time: '18:00', name: 'Demo Guest Three', party: 2, table: 'T2', svc: 'dinner', state: 'Booked', allergy: '' },
        { id: 4, time: '19:00', name: 'Demo Guest Four', party: 4, table: 'T4', svc: 'dinner', state: 'Booked', allergy: 'Sesame', signed: false },
        { id: 5, time: '19:30', name: 'Demo Guest Five', party: 6, table: 'T6', svc: 'dinner', state: 'Booked', allergy: '', deposit: 60 },
        { id: 6, time: '20:00', name: 'Demo Guest Six', party: 8, table: 'T7', svc: 'dinner', state: 'Booked', allergy: 'Nuts', signed: false, deposit: 80 },
        { id: 7, time: '20:30', name: 'Demo Guest Seven', party: 2, table: '', svc: 'dinner', state: 'Waiting list', allergy: '' }
      ],
      walkins: 0,
      dishes: [
        { name: 'Sesame chicken salad', has: ['Sesame', 'Soya', 'Gluten'] },
        { name: 'Fish and chips', has: ['Fish', 'Gluten'] },
        { name: 'Mushroom risotto', has: ['Milk', 'Celery', 'Sulphites'] },
        { name: 'Satay skewers', has: ['Peanuts', 'Soya'] },
        { name: 'Sticky toffee pudding', has: ['Gluten', 'Milk', 'Eggs'] },
        { name: 'Garden salad', has: ['Mustard'] }
      ],
      temps: [
        { unit: 'Kitchen fridge 1', kind: 'Fridge', reading: 4, when: 'Today 08:15', by: 'Demo Chef One', state: 'OK' },
        { unit: 'Kitchen fridge 2', kind: 'Fridge', reading: 9, when: 'Today 08:20', by: 'Demo Chef One', state: 'Out of range', action: '' },
        { unit: 'Walk-in freezer', kind: 'Freezer', reading: -19, when: 'Today 08:25', by: 'Demo Chef One', state: 'OK' },
        { unit: 'Chicken cooking check', kind: 'Cooking', reading: 78, when: 'Yesterday 18:40', by: 'Demo Chef Two', state: 'OK' },
        { unit: 'Soup hot holding', kind: 'Hot holding', reading: 66, when: 'Yesterday 12:30', by: 'Demo Chef Two', state: 'OK' }
      ],
      rota: [
        { who: 'Demo Chef One', team: 'Kitchen', shift: 'Lunch', time: '09:00–15:00', day: 'Today' },
        { who: 'Demo Chef Two', team: 'Kitchen', shift: 'Dinner', time: '16:00–23:00', day: 'Today' },
        { who: 'Demo Server One', team: 'Front of house', shift: 'Dinner', time: '17:00–23:00', day: 'Today' },
        { who: 'Demo Server Two', team: 'Front of house', shift: 'Lunch', time: '11:00–15:30', day: 'Today' },
        { who: 'Demo Server Three', team: 'Front of house', shift: 'Dinner', time: '18:00–23:30', day: 'Today', off: true }
      ],
      prep: [
        { section: 'Larder', item: 'Sesame chicken salad', qty: '12 portions', done: false },
        { section: 'Larder', item: 'Garden salad dressing', qty: '2 litres', done: true },
        { section: 'Sauce', item: 'Risotto stock', qty: '8 litres', done: false },
        { section: 'Pastry', item: 'Sticky toffee pudding', qty: '3 trays', done: false },
        { section: 'Grill', item: 'Chicken portions', qty: '20', done: false }
      ],
      deliveries: [
        { supplier: 'Example Greengrocer', what: 'Tomatoes, 2 boxes', temp: 8, state: 'Checked', note: '' },
        { supplier: 'Example Dairy', what: 'Milk and cream', temp: 4, state: 'Due 10:00', note: '' },
        { supplier: 'Example Fish', what: 'Cod fillets', temp: null, state: 'Due 11:00', note: '' }
      ],
      waste: [
        { item: 'Soup', qty: '2 litres', why: 'Left over after lunch', cost: 4.2 },
        { item: 'Bread rolls', qty: '6', why: 'Stale', cost: 1.8 }
      ],
      labels: [
        { item: 'Ham and cheese sandwich', has: ['Gluten', 'Milk'], packed: 'Today 07:30' },
        { item: 'Carrot cake slice', has: ['Gluten', 'Eggs', 'Milk', 'Nuts'], packed: 'Today 07:45' }
      ],
      cleaning: [
        { what: 'Extractor and grease filters', due: 'Due this Sunday', state: 'Scheduled' },
        { what: 'Deep clean: kitchen floors', due: 'Done last Sunday', state: 'Done' },
        { what: 'Dishwasher repair', due: 'Engineer booked Wednesday', state: 'Open' }
      ],
      tips: { total: 186, staff: [['Demo Server One', 6], ['Demo Server Two', 4], ['Demo Chef Two', 5]], approved: false },
      reviews: [{ who: 'Demo Guest Eight', stars: 5, text: 'Lovely meal and friendly staff.', reply: '' }, { who: 'Demo Guest Nine', stars: 3, text: 'Food was good but we waited a while for mains.', reply: '' }],
      log: [{ t: '08:15', who: 'Demo Chef One', txt: 'Kitchen fridge 1 recorded at 4°C' }]
    };
  }
  var views = {};
  function covers(S, svc) { return S.bookings.filter(function (b) { return b.svc === svc && b.table; }).reduce(function (a, b) { return a + b.party; }, 0); }
  views.bookings = function (ui) {
    var S = ui.S, svc = S.svc;
    var bs = S.bookings.filter(function (b) { return b.svc === svc; });
    return H.stats([[covers(S, 'lunch'), 'lunch covers'], [covers(S, 'dinner'), 'dinner covers'], [S.bookings.filter(function (b) { return b.state === 'Waiting list'; }).length, 'on the waiting list']]) +
      head('Table bookings', 'By party size and time') + note('Online bookings by party size and time, tables joined for larger groups, deposits for busy nights, and cancelled tables offered to the waiting list.') +
      seg('svc', [['lunch', 'Lunch'], ['dinner', 'Dinner']], svc) +
      list(bs.map(function (b) {
        return row({ act: 'booking', data: { id: b.id }, lead: b.time, title: b.name + ' · ' + b.party + ' people', sub: (b.table ? 'Table ' + b.table.slice(1) : 'No table yet') + (b.deposit ? ' · deposit ' + gbp(b.deposit) : '') + (b.allergy ? ' · allergy: ' + b.allergy : ''), state: b.state, tone: b.state === 'Waiting list' ? 't1' : b.state === 'Cancelled' ? 't3' : b.state === 'Seated' ? 't2' : '' });
      })) +
      '<div class="idm-actions">' + btn('Add a booking', 'newbooking', {}, true) + btn('Seat a walk-in', 'walkin') + '</div>' +
      head('Tables tonight', 'Dinner') + list(TABLES.map(function (t) {
        var b = S.bookings.filter(function (x) { return x.table === t.id && x.svc === 'dinner' && x.state !== 'Cancelled'; })[0];
        return row({ lead: t.id, title: t.seats + ' seats', sub: b ? b.time + ' · ' + b.name : 'Free all evening', state: b ? 'Booked' : 'Free', tone: b ? '' : 't1' });
      }));
  };
  views.allergens = function (ui) {
    var S = ui.S;
    var alerts = S.bookings.filter(function (b) { return b.allergy && b.state !== 'Cancelled'; });
    return head('Allergy alerts for the kitchen', alerts.filter(function (b) { return !b.signed; }).length + ' to sign off') + note('A guest’s allergy travels from the booking to the kitchen ticket, and a member of staff signs it off once the kitchen knows.') +
      list(alerts.map(function (b) { return row({ act: 'alert', data: { id: b.id }, lead: b.time, title: b.name + ' · ' + b.allergy + ' allergy', sub: (b.table ? 'Table ' + b.table.slice(1) : 'Waiting list') + ' · ' + b.party + ' people', state: b.signed ? 'Signed off' : 'Tell kitchen', tone: b.signed ? 't2' : 'crit' }); })) +
      head('Allergen matrix', '14 allergens') + note('Swipe sideways to see all 14 allergens. Tap a dish to change it.') +
      '<div class="idm-cal" role="region" aria-label="Allergen matrix, swipe sideways" tabindex="0"><table><thead><tr><th scope="col">Dish</th>' + ALLERGENS.map(function (a) { return '<th scope="col">' + a + '</th>'; }).join('') + '</tr></thead><tbody>' +
      S.dishes.map(function (d, i) { return '<tr><th scope="row"><button type="button" data-act="dish" data-i="' + i + '" style="border:0;background:transparent;color:inherit;font:inherit;font-weight:700;padding:0;min-height:44px;cursor:pointer;text-align:left">' + esc(d.name) + '</button></th>' + ALLERGENS.map(function (a) { var on = d.has.indexOf(a) >= 0; return '<td class="' + (on ? 'booked' : 'free') + '"><button type="button" data-act="dish" data-i="' + i + '" aria-label="' + esc(d.name + ': ' + a + (on ? ', contains' : ', not listed')) + '" style="text-align:center">' + (on ? 'Yes' : '·') + '</button></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      head('Packed on site labels', 'Prepacked for direct sale') + list(S.labels.map(function (l) { return row({ act: 'label', data: { i: S.labels.indexOf(l) }, lead: 'Label', title: l.item, sub: 'Contains: ' + l.has.join(', ') + ' · packed ' + l.packed.toLowerCase(), state: 'Label ready' }); }));
  };
  views.safety = function (ui) {
    var S = ui.S;
    var oor = S.temps.filter(function (t) { return t.state === 'Out of range' && !t.action; }).length;
    return H.stats([[S.temps.length, 'readings today and yesterday'], [oor, 'need a corrective action'], [S.temps.filter(function (t) { return t.action; }).length, 'actions recorded']]) +
      head('Food safety diary') + note('Fridge, freezer, cooking and hot-holding temperatures. A reading out of range needs a corrective action before it can be closed.') +
      list(S.temps.map(function (t, i) { return row({ act: 'temp', data: { i: i }, lead: t.reading + '°', title: t.unit, sub: t.when + ' · ' + t.by + (t.action ? ' · action: ' + t.action : ''), state: t.state === 'Out of range' && t.action ? 'Action taken' : t.state, tone: t.state === 'Out of range' ? (t.action ? 't1' : 'crit') : '' }); })) +
      '<div class="idm-actions">' + btn('Record a reading', 'newtemp', {}, true) + btn('Inspection report', 'report') + '</div>' +
      head('Cleaning and equipment') + list(S.cleaning.map(function (c, i) { return row({ act: 'clean', data: { i: i }, lead: c.state === 'Done' ? 'Done' : 'Due', title: c.what, sub: c.due, state: c.state, tone: c.state === 'Done' ? 't2' : 't1' }); }));
  };
  views.rota = function (ui) {
    var S = ui.S;
    return H.stats([[covers(S, 'lunch'), 'lunch covers booked'], [covers(S, 'dinner'), 'dinner covers booked'], [S.rota.filter(function (r) { return r.off; }).length, 'shifts need cover']]) +
      head('Kitchen and front-of-house rota', 'Today') + note('Split shifts planned around lunch and dinner bookings, with cover found for absent staff.') +
      list(S.rota.map(function (r, i) { return row({ act: 'shift', data: { i: i }, lead: r.time.split('–')[0], title: (r.cover || r.who) + ' · ' + r.team, sub: r.shift + ' · ' + r.time + (r.off && !r.cover ? ' · off sick, needs cover' : r.cover ? ' · covering for ' + r.who : ''), state: r.off && !r.cover ? 'Find cover' : '', tone: r.off && !r.cover ? 'crit' : '' }); }));
  };
  views.kitchen = function (ui) {
    var S = ui.S;
    return head('Prep list', 'From bookings and past sales') + note('Upcoming bookings and past sales become a daily prep list for each kitchen section.') +
      list(S.prep.map(function (p, i) { return row({ act: 'prep', data: { i: i }, lead: p.section, title: p.item, sub: p.qty, state: p.done ? 'Done' : 'To prep', tone: p.done ? 't2' : '' }); })) +
      head('Deliveries') + note('Check deliveries for temperature, quantity and use-by dates, and flag rejected items for a supplier credit.') +
      list(S.deliveries.map(function (d, i) { return row({ act: 'delivery', data: { i: i }, lead: d.temp == null ? '—' : d.temp + '°', title: d.supplier, sub: d.what + (d.note ? ' · ' + d.note : ''), state: d.state, tone: d.state === 'Rejected' ? 'crit' : d.state === 'Checked' ? 't2' : 't1' }); })) +
      head('Waste', gbp(S.waste.reduce(function (a, w) { return a + w.cost; }, 0)) + ' today') + list(S.waste.map(function (w) { return row({ lead: gbp(w.cost), title: w.item + ' · ' + w.qty, sub: w.why }); })) +
      '<div class="idm-actions">' + btn('Record waste', 'newwaste') + '</div>';
  };
  views.tips = function (ui) {
    var S = ui.S, hrs = S.tips.staff.reduce(function (a, s) { return a + s[1]; }, 0);
    return head('Tips', gbp(S.tips.total) + ' this week') + note('Tips are shared by hours worked, using the business’s own rules, and a manager approves the split.') +
      list(S.tips.staff.map(function (s) { return row({ lead: s[1] + 'h', title: s[0], state: gbp(Math.round(S.tips.total * s[1] / hrs * 100) / 100) }); })) +
      '<div class="idm-actions">' + btn(S.tips.approved ? 'Split approved' : 'Approve tip split', 'approvetips', {}, !S.tips.approved) + '</div>' +
      head('Reviews', 'Replies drafted for approval') + list(S.reviews.map(function (r, i) { return row({ act: 'review', data: { i: i }, lead: r.stars + '/5', title: r.who, sub: r.text, state: r.reply ? 'Reply approved' : 'Draft ready', tone: r.reply ? 't2' : 't1' }); })) +
      H.logView(ui);
  };
  var find = function (S, id) { return S.bookings.filter(function (b) { return b.id === Number(id); })[0]; };
  var actions = {
    svc: function (ui, d) { ui.S.svc = d.v; ui.render(); },
    booking: function (ui, d) {
      var b = find(ui.S, d.id);
      ui.sheet(b.name, '<p>' + esc(b.time) + ' · ' + b.party + ' people · ' + (b.table ? 'Table ' + b.table.slice(1) : 'no table yet') + ' · ' + esc(b.state) + (b.allergy ? ' · allergy: ' + esc(b.allergy) : '') + '</p><div class="idm-actions">' +
        (b.state === 'Booked' ? btn('Seat guests', 'bstate', { id: b.id, s: 'Seated' }, true) : '') +
        (b.state === 'Waiting list' ? btn('Offer a free table', 'offer', { id: b.id }, true) : '') +
        (b.state !== 'Cancelled' && b.state !== 'Waiting list' ? btn('Cancel booking', 'cancel', { id: b.id }) : '') + btn('Close', 'close') + '</div>');
    },
    bstate: function (ui, d) { var b = find(ui.S, d.id); b.state = d.s; ui.log('Demo Server One', b.name + ' seated'); ui.render(); H.closeSheet(); },
    offer: function (ui, d) {
      var S = ui.S, b = find(ui.S, d.id);
      var free = TABLES.filter(function (t) { return t.seats >= b.party && !S.bookings.some(function (x) { return x.table === t.id && x.svc === b.svc && x.state !== 'Cancelled'; }); })[0];
      if (!free) { ui.toast('No free table big enough yet'); return; }
      b.table = free.id; b.state = 'Booked'; ui.log('System', 'Table ' + free.id.slice(1) + ' offered to ' + b.name + ' from the waiting list'); ui.render(); H.closeSheet(); ui.toast('Table ' + free.id.slice(1) + ' offered to ' + b.name);
    },
    cancel: function (ui, d) {
      var S = ui.S, b = find(ui.S, d.id); b.state = 'Cancelled';
      var w = S.bookings.filter(function (x) { return x.state === 'Waiting list' && x.svc === b.svc && x.party <= (TABLES.filter(function (t) { return t.id === b.table; })[0] || { seats: 0 }).seats; })[0];
      var freed = b.table; b.table = '';
      ui.log('Demo Server One', b.name + ' cancelled');
      if (w) { w.table = freed; w.state = 'Booked'; ui.log('System', 'Freed table offered to ' + w.name + ' on the waiting list'); ui.toast('Cancelled. Table offered to ' + w.name); } else ui.toast('Booking cancelled');
      ui.render(); H.closeSheet();
    },
    newbooking: function (ui) {
      ui.sheet('Add a booking', H.field('Name', 'rbName', 'Demo Guest Ten') + H.select('Time', 'rbTime', [['18:30', '18:30'], ['19:00', '19:00'], ['19:30', '19:30'], ['20:00', '20:00'], ['21:00', '21:00']], '19:00') +
        H.select('Party size', 'rbParty', [2, 3, 4, 5, 6, 7, 8].map(function (n) { return [n, n + ' people']; }), 4) + H.select('Allergy', 'rbAllergy', [['', 'None declared'], ['Sesame', 'Sesame'], ['Nuts', 'Nuts'], ['Milk', 'Milk'], ['Gluten', 'Gluten']], '') +
        '<div class="idm-warn" id="rbWarn" hidden></div><div class="idm-actions">' + btn('Save booking', 'savebooking', {}, true) + btn('Cancel', 'close') + '</div>');
    },
    savebooking: function (ui) {
      var S = ui.S, party = Number(H.val('rbParty')), time = H.val('rbTime');
      var free = TABLES.filter(function (t) { return t.seats >= party && !S.bookings.some(function (x) { return x.table === t.id && x.svc === 'dinner' && x.state !== 'Cancelled'; }); }).sort(function (a, b) { return a.seats - b.seats; })[0];
      var id = Math.max.apply(null, S.bookings.map(function (b) { return b.id; })) + 1;
      var b = { id: id, time: time, name: H.val('rbName') || 'Demo Guest', party: party, table: free ? free.id : '', svc: 'dinner', state: free ? 'Booked' : 'Waiting list', allergy: H.val('rbAllergy'), signed: false };
      S.bookings.push(b); S.svc = 'dinner';
      ui.log('Online booking', b.name + ' booked ' + time + ' for ' + party + (b.allergy ? ', allergy: ' + b.allergy : ''));
      ui.render(); H.closeSheet(); ui.toast(free ? 'Booked on Table ' + free.id.slice(1) : 'Fully booked: added to the waiting list');
    },
    walkin: function (ui) {
      var S = ui.S;
      var free = TABLES.filter(function (t) { return !S.bookings.some(function (x) { return x.table === t.id && x.svc === 'dinner' && x.state !== 'Cancelled'; }); })[0];
      if (!free) { ui.toast('No free table right now'); return; }
      var id = Math.max.apply(null, S.bookings.map(function (b) { return b.id; })) + 1;
      S.bookings.push({ id: id, time: H.nowHM(), name: 'Walk-in', party: 2, table: free.id, svc: 'dinner', state: 'Seated', allergy: '' }); S.svc = 'dinner';
      ui.log('Demo Server One', 'Walk-in seated at Table ' + free.id.slice(1)); ui.render(); ui.toast('Walk-in seated at Table ' + free.id.slice(1));
    },
    alert: function (ui, d) { var b = find(ui.S, d.id); ui.sheet(b.name + ' · ' + b.allergy + ' allergy', '<p>Kitchen ticket for ' + (b.table ? 'Table ' + b.table.slice(1) : 'the waiting list') + ': <b>' + esc(b.allergy.toUpperCase()) + ' ALLERGY</b>. Dishes containing ' + esc(b.allergy.toLowerCase()) + ': ' + esc(ui.S.dishes.filter(function (x) { return x.has.indexOf(b.allergy) >= 0; }).map(function (x) { return x.name; }).join(', ') || 'none') + '.</p><div class="idm-actions">' + (b.signed ? '' : btn('Sign off: kitchen told', 'signalert', { id: b.id }, true)) + btn('Close', 'close') + '</div>'); },
    signalert: function (ui, d) { var b = find(ui.S, d.id); b.signed = true; ui.log('Demo Server One', 'Kitchen told about ' + b.allergy + ' allergy for ' + b.name); ui.render(); H.closeSheet(); },
    dish: function (ui, d) { var x = ui.S.dishes[Number(d.i)]; ui.sheet(x.name, note('Tap an allergen to add or remove it.') + ALLERGENS.map(function (a) { return '<button type="button" class="idm-check" data-act="toggleall" data-i="' + d.i + '" data-a="' + a + '" aria-pressed="' + (x.has.indexOf(a) >= 0 ? 'true' : 'false') + '"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>' + a + '</button>'; }).join('') + '<div class="idm-actions" style="margin-top:14px">' + btn('Done', 'close', {}, true) + '</div>'); },
    toggleall: function (ui, d) { var x = ui.S.dishes[Number(d.i)]; var k = x.has.indexOf(d.a); if (k >= 0) x.has.splice(k, 1); else x.has.push(d.a); ui.render(); actions.dish(ui, d); },
    label: function (ui, d) { var l = ui.S.labels[Number(d.i)]; ui.sheet(l.item, '<p>Label shows the name of the food and its ingredients, with allergens emphasised: <b>' + esc(l.has.join(', ')) + '</b>.</p><div class="idm-actions">' + btn('Close', 'close') + '</div>'); },
    temp: function (ui, d) { var t = ui.S.temps[Number(d.i)]; ui.sheet(t.unit, '<p>' + t.reading + '°C · ' + esc(t.when) + ' · ' + esc(t.by) + '</p>' + (t.state === 'Out of range' && !t.action ? H.select('Corrective action', 'tpAction', [['Moved food to Kitchen fridge 1', 'Moved food to Kitchen fridge 1'], ['Checked fridge and called engineer', 'Checked fridge and called engineer'], ['Disposed of food', 'Disposed of food']], 'Moved food to Kitchen fridge 1') + '<div class="idm-actions">' + btn('Save action', 'saveaction', { i: d.i }, true) + btn('Close', 'close') + '</div>' : '<div class="idm-actions">' + btn('Close', 'close') + '</div>')); },
    saveaction: function (ui, d) { var t = ui.S.temps[Number(d.i)]; t.action = H.val('tpAction'); ui.log('Demo Chef One', t.unit + ': ' + t.action); ui.render(); H.closeSheet(); },
    newtemp: function (ui) { ui.sheet('Record a reading', H.select('Unit', 'ntUnit', [['Kitchen fridge 1', 'Kitchen fridge 1'], ['Kitchen fridge 2', 'Kitchen fridge 2'], ['Walk-in freezer', 'Walk-in freezer'], ['Cooking check', 'Cooking check'], ['Hot holding', 'Hot holding']], 'Kitchen fridge 1') + H.field('Reading °C', 'ntVal', '4', 'number') + '<div class="idm-actions">' + btn('Save reading', 'savetemp', {}, true) + btn('Cancel', 'close') + '</div>'); },
    savetemp: function (ui) {
      var u = H.val('ntUnit'), v = parseFloat(H.val('ntVal')); if (isNaN(v)) { ui.toast('Enter a reading'); return; }
      var bad = /Freezer/.test(u) ? v > -18 : /Cooking/.test(u) ? v < 75 : /Hot/.test(u) ? v < 63 : v > 8;
      ui.S.temps.unshift({ unit: u, kind: '', reading: v, when: 'Today ' + H.nowHM(), by: 'Demo Chef One', state: bad ? 'Out of range' : 'OK', action: '' });
      ui.log('Demo Chef One', u + ' recorded at ' + v + '°C'); ui.render(); H.closeSheet(); ui.toast(bad ? 'Out of range: add a corrective action' : 'Reading saved');
    },
    report: function (ui) { var S = ui.S; ui.sheet('Inspection report', note('A dated report of food safety records for an environmental health officer.') + list(S.temps.map(function (t) { return row({ lead: t.reading + '°', title: t.unit, sub: t.when + ' · ' + t.by + (t.action ? ' · ' + t.action : ''), state: t.state === 'Out of range' && t.action ? 'Action taken' : t.state, tone: t.state === 'Out of range' && !t.action ? 'crit' : '' }); })) + '<div class="idm-actions">' + btn('Close', 'close') + '</div>'); },
    clean: function (ui, d) { var c = ui.S.cleaning[Number(d.i)]; ui.sheet(c.what, '<p>' + esc(c.due) + '</p><div class="idm-actions">' + (c.state !== 'Done' ? btn('Mark done', 'doneclean', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    doneclean: function (ui, d) { var c = ui.S.cleaning[Number(d.i)]; c.state = 'Done'; c.due = 'Done today ' + H.nowHM(); ui.render(); H.closeSheet(); },
    shift: function (ui, d) { var r = ui.S.rota[Number(d.i)]; ui.sheet(r.who, '<p>' + esc(r.team) + ' · ' + esc(r.shift) + ' · ' + esc(r.time) + '</p><div class="idm-actions">' + (r.off && !r.cover ? btn('Give shift to Demo Server Two', 'cover', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    cover: function (ui, d) { var r = ui.S.rota[Number(d.i)]; r.cover = 'Demo Server Two'; ui.log('Demo Server Two', 'Covering dinner shift for ' + r.who); ui.render(); H.closeSheet(); },
    prep: function (ui, d) { var p = ui.S.prep[Number(d.i)]; p.done = !p.done; ui.render(); },
    delivery: function (ui, d) { var x = ui.S.deliveries[Number(d.i)]; ui.sheet(x.supplier, '<p>' + esc(x.what) + ' · ' + esc(x.state) + '</p><div class="idm-actions">' + (x.state !== 'Checked' ? btn('Accept delivery', 'delstate', { i: d.i, s: 'Checked' }, true) : '') + (x.state !== 'Rejected' ? btn('Reject: short or warm', 'delstate', { i: d.i, s: 'Rejected' }) : '') + btn('Close', 'close') + '</div>'); },
    delstate: function (ui, d) { var x = ui.S.deliveries[Number(d.i)]; x.state = d.s; if (x.temp == null) x.temp = d.s === 'Rejected' ? 9 : 3; x.note = d.s === 'Rejected' ? 'Supplier credit requested by Demo Manager One' : 'Checked for temperature, quantity and use-by dates'; ui.log('Demo Manager One', x.supplier + ' delivery ' + d.s.toLowerCase()); ui.render(); H.closeSheet(); },
    newwaste: function (ui) { ui.sheet('Record waste', H.field('Item', 'wItem', 'Risotto') + H.field('Amount', 'wQty', '3 portions') + H.select('Why', 'wWhy', [['Left over after service', 'Left over after service'], ['Dropped', 'Dropped'], ['Past use-by date', 'Past use-by date']], 'Left over after service') + '<div class="idm-actions">' + btn('Save', 'savewaste', {}, true) + btn('Cancel', 'close') + '</div>'); },
    savewaste: function (ui) { ui.S.waste.push({ item: H.val('wItem') || 'Item', qty: H.val('wQty'), why: H.val('wWhy'), cost: 3.5 }); ui.render(); H.closeSheet(); },
    approvetips: function (ui) { ui.S.tips.approved = true; ui.log('Demo Manager One', 'Tip split approved'); ui.render(); },
    review: function (ui, d) { var r = ui.S.reviews[Number(d.i)]; var draft = r.stars >= 4 ? 'Thank you, ' + r.who + '. We are glad you enjoyed your visit and hope to see you again soon.' : 'Thank you for your feedback, ' + r.who + '. We are sorry about the wait for your mains and are reviewing how we pace service on busy nights.'; ui.sheet('Review reply', '<p>' + esc(r.text) + '</p><div class="idm-warn" style="background:rgba(95,211,168,.12);color:#EAF2EE"><b>Draft reply</b><br>' + esc(r.reply || draft) + '</div><div class="idm-actions">' + (r.reply ? '' : btn('Approve reply', 'approvereply', { i: d.i, t: draft }, true)) + btn('Close', 'close') + '</div>'); },
    approvereply: function (ui, d) { ui.S.reviews[Number(d.i)].reply = d.t; ui.render(); H.closeSheet(); ui.toast('Reply approved in the demo. Nothing is posted.'); }
  };
  H.defs.restaurant = { biz: 'The Marlpit Kitchen · Restaurant', tabs: [['bookings', 'Table bookings'], ['allergens', 'Allergens'], ['safety', 'Food safety'], ['rota', 'Rota'], ['kitchen', 'Prep & deliveries'], ['tips', 'Tips & reviews']], views: views, actions: actions, seed: seed };
})();
