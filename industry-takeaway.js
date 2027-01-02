/* Takeaways demo: Copperlane Kitchen (made-up takeaway). */
(function () {
  var H = window.HSIndustry, row = H.row, list = H.list, head = H.head, note = H.note, btn = H.btn, seg = H.seg, gbp = H.gbp, esc = H.esc;
  var MENU = [
    { id: 1, name: 'Example Chicken Wrap', price: 6.5, has: ['Gluten', 'Milk'], soldOut: false },
    { id: 2, name: 'Example Beef Burger', price: 7.5, has: ['Gluten', 'Sesame', 'Milk'], soldOut: false },
    { id: 3, name: 'Example Fish and Chips', price: 9.0, has: ['Fish', 'Gluten'], soldOut: false },
    { id: 4, name: 'Example Satay Noodles', price: 8.0, has: ['Peanuts', 'Soya', 'Gluten'], soldOut: false },
    { id: 5, name: 'Fries', price: 3.0, has: [], soldOut: false },
    { id: 6, name: 'Example Halloumi Wrap', price: 6.0, has: ['Milk', 'Gluten'], soldOut: true }
  ];
  var FLOW = ['Received', 'Cooking', 'Packed', 'Out for delivery', 'Collected'];
  function seed() {
    return { v: 1, q: 'all', basket: {}, orderType: 'collection', paused: false, extraWait: 0,
      menu: JSON.parse(JSON.stringify(MENU)),
      orders: [
        { id: 101, src: 'Phone', items: '2 × Example Chicken Wrap, fries', type: 'Collection', when: '18:30', allergy: 'Milk', state: 'Received', packed: [], total: 16 },
        { id: 102, src: 'Delivery app', items: 'Example Beef Burger, fries', type: 'Delivery', when: '18:40', allergy: '', state: 'Out for delivery', driver: 'Demo Driver One', cash: 18.5, area: 'North', customer: 'Demo Customer Two', packed: ['all'], total: 18.5 },
        { id: 103, src: 'Online', items: 'Example Fish and Chips', type: 'Delivery', when: '18:45', allergy: 'No onions', state: 'Cooking', area: 'North', customer: 'Demo Customer Three', packed: [], total: 9 },
        { id: 104, src: 'Online', items: 'Example Satay Noodles', type: 'Delivery', when: '18:50', allergy: '', state: 'Packed', area: 'East', customer: 'Demo Customer Four', packed: ['all'], total: 8 },
        { id: 105, src: 'Counter', items: 'Fries, Example Chicken Wrap', type: 'Collection', when: '18:35', allergy: '', state: 'Packed', packed: ['all'], total: 9.5 }
      ],
      runs: [{ id: 1, driver: 'Demo Driver One', orders: [102], left: '18:42', cash: 18.5, returned: false }],
      zones: [{ zone: 'Town centre', min: 10, fee: 1.5 }, { zone: 'North', min: 12, fee: 2.5 }, { zone: 'East', min: 15, fee: 3.5 }],
      stock: [{ item: 'Chicken wraps', have: 18, min: 20 }, { item: 'Burger boxes', have: 60, min: 40 }, { item: 'Paper bags', have: 25, min: 50 }, { item: 'Fries', have: 9, min: 6 }],
      order: null,
      logs: [
        { what: 'Kitchen fridge', detail: '4°C', when: 'Today 16:10', by: 'Demo Cook One', state: 'Done' },
        { what: 'Fryer 1 oil change', detail: 'Oil changed, next change due in three days', when: 'Today 16:00', by: 'Demo Cook One', state: 'Done' },
        { what: 'Hot holding: cooked chicken', detail: '68°C', when: 'Today 17:30', by: 'Demo Cook Two', state: 'Done' },
        { what: 'Closing clean', detail: 'Fryers, surfaces, floors', when: 'Tonight', by: '', state: 'To do' }
      ],
      money: { cash: 212.5, card: 486.0, driverCash: 18.5, appStatement: 164.2, appExpected: 171.4 },
      vehicles: [{ what: 'Demo Driver One scooter', mot: 'MOT due in 26 days', insurance: 'Insurance current' }],
      log: [{ t: '16:00', who: 'Demo Cook One', txt: 'Fryer 1 oil changed' }]
    };
  }
  var views = {};
  views.orders = function (ui) {
    var S = ui.S;
    var os = S.orders.filter(function (o) { return S.q === 'all' || (S.q === 'open' ? ['Received', 'Cooking', 'Packed'].indexOf(o.state) >= 0 : o.type === S.q); });
    return H.stats([[S.orders.filter(function (o) { return ['Received', 'Cooking'].indexOf(o.state) >= 0; }).length, 'being prepared'], [S.orders.filter(function (o) { return o.state === 'Packed'; }).length, 'packed'], [S.orders.filter(function (o) { return o.allergy; }).length, 'with allergy or change notes']]) +
      head('One order screen', 'Phone, online, counter and apps') + note('Direct orders, phone orders typed in by staff and delivery-app orders share one queue: received, cooking, packed, out for delivery or collected.') +
      seg('q', [['all', 'All'], ['open', 'In progress'], ['Delivery', 'Delivery'], ['Collection', 'Collection']], S.q) +
      list(os.map(function (o) { return row({ act: 'order', data: { id: o.id }, lead: '#' + o.id, title: o.items, sub: o.src + ' · ' + o.type + ' · ' + o.when + (o.allergy ? ' · note: ' + o.allergy : '') + (o.driver ? ' · ' + o.driver : ''), state: o.state, tone: o.allergy && ['Received', 'Cooking'].indexOf(o.state) >= 0 ? 'crit' : o.state === 'Packed' ? 't1' : ['Collected'].indexOf(o.state) >= 0 ? 't2' : '' }); })) +
      '<div class="idm-actions">' + btn('Type in a phone order', 'phone', {}, true) + '</div>';
  };
  views.menu = function (ui) {
    var S = ui.S;
    var b = S.basket, items = Object.keys(b).filter(function (k) { return b[k] > 0; });
    var total = items.reduce(function (a, k) { return a + b[k] * S.menu.filter(function (m) { return m.id === Number(k); })[0].price; }, 0);
    return head('Direct ordering page', S.paused ? 'Orders paused' : 'Open for orders') + note('Customers order for collection or delivery from a menu with the takeaway’s own name, add-ons and collection times. Sold-out dishes cannot be ordered.') +
      list(S.menu.map(function (m) { return row({ act: 'menuitem', data: { id: m.id }, lead: gbp(m.price), title: m.name, sub: (m.has.length ? 'Contains: ' + m.has.join(', ') : 'No allergens listed') + (b[m.id] ? ' · ' + b[m.id] + ' in basket' : ''), state: m.soldOut ? 'Sold out' : 'Add', tone: m.soldOut ? 't3' : b[m.id] ? 't1' : '' }); })) +
      '<div class="idm-actions">' + btn(items.length ? 'Basket: ' + gbp(total) + ' · checkout' : 'Basket is empty', 'basket', {}, items.length > 0) + '</div>' +
      head('Busy times and delivery zones') + list(S.zones.map(function (z) { return row({ lead: gbp(z.fee), title: z.zone, sub: 'Minimum order ' + gbp(z.min) + ' · delivery fee ' + gbp(z.fee) }); })) +
      '<div class="idm-actions">' + btn(S.extraWait ? 'Extra 15 minutes added' : 'Add 15 minutes waiting time', 'extrawait') + btn(S.paused ? 'Reopen orders' : 'Pause online orders', 'pause') + '</div>';
  };
  views.packing = function (ui) {
    var S = ui.S;
    var os = S.orders.filter(function (o) { return ['Received', 'Cooking', 'Packed'].indexOf(o.state) >= 0; });
    return head('Allergy and packing checks') + note('Allergies and changes show on the kitchen and packing tickets. Staff tick each item and sauce before sealing the bag.') +
      list(os.map(function (o) { return row({ act: 'pack', data: { id: o.id }, lead: '#' + o.id, title: o.items, sub: (o.allergy ? 'Note: ' + o.allergy + ' · ' : '') + o.type + ' · ' + o.when, state: o.state === 'Packed' ? 'Packed' : 'Check items', tone: o.allergy ? 'crit' : o.state === 'Packed' ? 't1' : '' }); }));
  };
  views.drivers = function (ui) {
    var S = ui.S;
    var ready = S.orders.filter(function (o) { return o.type === 'Delivery' && o.state === 'Packed'; });
    return head('Driver runs', ready.length + ' ready to go') + note('Nearby deliveries are grouped into a run, given to a driver, and the time the food leaves and any cash to hand back are recorded.') +
      list(ready.map(function (o) { return row({ act: 'ready', data: { id: o.id }, lead: '#' + o.id, title: o.items, sub: (o.area || 'Town centre') + ' · ' + (o.customer || 'Demo Customer') + ' · ' + o.when, state: 'Packed' , tone: 't1' }); })) +
      '<div class="idm-actions">' + btn('Start a run for North', 'run', { area: 'North' }, true) + btn('Start a run for East', 'run', { area: 'East' }) + '</div>' +
      head('Runs today') + list(S.runs.map(function (r) { return row({ act: 'rundetail', data: { id: r.id }, lead: r.left, title: r.driver + ' · ' + r.orders.length + ' order' + (r.orders.length > 1 ? 's' : ''), sub: 'Orders ' + r.orders.map(function (x) { return '#' + x; }).join(', ') + ' · left ' + r.left, state: r.cash ? (r.returned ? 'Cash handed in' : gbp(r.cash) + ' cash to return') : 'Paid online', tone: r.cash && !r.returned ? 't1' : 't2' }); })) +
      head('Delivery vehicles') + list(S.vehicles.map(function (v) { return row({ lead: 'MOT', title: v.what, sub: v.mot + ' · ' + v.insurance, state: 'Check dates', tone: 't1' }); }));
  };
  views.stock = function (ui) {
    var S = ui.S, low = S.stock.filter(function (s) { return s.have < s.min; });
    return head('Stock and packaging', low.length + ' below minimum') + note('Count ingredients, drinks, boxes and bags, and draft a supplier order before the weekend.') +
      list(S.stock.map(function (s, i) { return row({ act: 'count', data: { i: i }, lead: String(s.have), title: s.item, sub: 'Minimum ' + s.min + ' · tap to update', state: s.have < s.min ? 'Low' : 'OK', tone: s.have < s.min ? 't1' : '' }); })) +
      (S.order ? head('Draft supplier order', 'Waiting for approval') + list(S.order.map(function (o) { return row({ lead: '+' + o.qty, title: o.item }); })) + '<div class="idm-actions">' + btn('Approve draft order', 'approveorder', {}, true) + '</div>' : '<div class="idm-actions">' + btn('Draft supplier order', 'draftorder', {}, low.length > 0) + '</div>');
  };
  views.safety = function (ui) {
    var S = ui.S;
    return head('Food safety and oil logs') + note('Fridge temperatures, cooking and hot holding, fryer oil changes and cleaning, with staff names and times.') +
      list(S.logs.map(function (l, i) { return row({ act: 'log', data: { i: i }, lead: l.state === 'Done' ? 'Done' : 'Due', title: l.what, sub: l.detail + ' · ' + l.when + (l.by ? ' · ' + l.by : ''), state: l.state, tone: l.state === 'Done' ? 't2' : 't1' }); })) +
      H.logView(ui);
  };
  views.money = function (ui) {
    var S = ui.S, m = S.money;
    var gap = Math.round((m.appExpected - m.appStatement) * 100) / 100;
    return H.stats([[gbp(m.cash + m.card), 'cash and card'], [gbp(m.driverCash), 'driver cash'], [gbp(gap), 'app difference']]) +
      head('End-of-night money') + note('Cash, card, driver cash and each delivery app’s statement are compared, and refunds or missing payments are flagged.') +
      list([row({ lead: 'Cash', title: 'Cash in the till', state: gbp(m.cash) }), row({ lead: 'Card', title: 'Card payments', state: gbp(m.card) }),
        row({ act: 'drivercash', lead: 'Driver', title: 'Driver cash handed back', sub: 'Tap to record cash handed in', state: gbp(m.driverCash) }),
        row({ lead: 'App', title: 'Delivery app statement', sub: 'Expected ' + gbp(m.appExpected) + ' after commission', state: gbp(m.appStatement), tone: gap ? 'crit' : '' }),
        gap ? row({ lead: 'Check', title: 'Difference on the app statement', sub: 'Possible refund or missing payment. Check the app’s order list.', state: gbp(gap), tone: 'crit' }) : '']);
  };
  var find = function (S, id) { return S.orders.filter(function (o) { return o.id === Number(id); })[0]; };
  function nextState(o) { if (o.state === 'Received') return 'Cooking'; if (o.state === 'Cooking') return 'Packed'; if (o.state === 'Packed') return o.type === 'Delivery' ? 'Out for delivery' : 'Collected'; if (o.state === 'Out for delivery') return 'Collected'; return ''; }
  var actions = {
    q: function (ui, d) { ui.S.q = d.v; ui.render(); },
    order: function (ui, d) { var o = find(ui.S, d.id); var n = nextState(o); ui.sheet('Order #' + o.id, '<p>' + esc(o.items) + '</p>' + list([row({ lead: 'From', title: o.src }), row({ lead: 'Type', title: o.type + ' · ' + o.when }), o.allergy ? row({ lead: 'Note', title: o.allergy, tone: 'crit' }) : '', row({ lead: 'Now', title: o.state, tone: 't1' }), row({ lead: 'Total', title: gbp(o.total) })].filter(Boolean)) + '<div class="idm-actions">' + (n ? btn('Move to ' + n.toLowerCase(), 'advance', { id: o.id }, true) : '') + btn('Close', 'close') + '</div>'); },
    advance: function (ui, d) { var o = find(ui.S, d.id); var n = nextState(o); if (n === 'Packed' && o.packed.indexOf('all') < 0) { ui.toast('Tick the packing check first'); ui.go('packing'); H.closeSheet(); return; } if (n === 'Out for delivery' && !o.driver) { ui.toast('Start a driver run from the Drivers tab'); H.closeSheet(); ui.go('drivers'); return; } o.state = n; ui.log('Kitchen', 'Order #' + o.id + ' moved to ' + n.toLowerCase()); ui.render(); H.closeSheet(); },
    phone: function (ui) { ui.sheet('Type in a phone order', H.select('Item', 'poItem', ui.S.menu.filter(function (m) { return !m.soldOut; }).map(function (m) { return [m.id, m.name + ' · ' + gbp(m.price)]; }), 1) + H.select('Type', 'poType', [['Collection', 'Collection'], ['Delivery', 'Delivery']], 'Collection') + H.field('Allergy or change', 'poNote', '') + '<div class="idm-actions">' + btn('Add to the queue', 'savephone', {}, true) + btn('Cancel', 'close') + '</div>'); },
    savephone: function (ui) { var S = ui.S, m = S.menu.filter(function (x) { return x.id === Number(H.val('poItem')); })[0]; var id = Math.max.apply(null, S.orders.map(function (o) { return o.id; })) + 1; S.orders.push({ id: id, src: 'Phone', items: m.name, type: H.val('poType'), when: H.nowHM(), allergy: H.val('poNote'), state: 'Received', packed: [], total: m.price, area: 'Town centre', customer: 'Phone customer' }); S.q = 'all'; ui.log('Counter', 'Phone order #' + id + ' typed in'); ui.render(); H.closeSheet(); ui.toast('Order #' + id + ' added'); },
    menuitem: function (ui, d) { var m = ui.S.menu.filter(function (x) { return x.id === Number(d.id); })[0]; ui.sheet(m.name, '<p>' + gbp(m.price) + (m.has.length ? ' · contains ' + esc(m.has.join(', ').toLowerCase()) : '') + '</p><div class="idm-actions">' + (m.soldOut ? btn('Mark back in stock', 'soldout', { id: m.id }, true) : btn('Add to basket', 'addbasket', { id: m.id }, true) + btn('Mark sold out', 'soldout', { id: m.id })) + btn('Close', 'close') + '</div>'); },
    addbasket: function (ui, d) { var S = ui.S; if (S.paused) { ui.toast('Online orders are paused'); return; } S.basket[d.id] = (S.basket[d.id] || 0) + 1; ui.render(); H.closeSheet(); ui.toast('Added to basket'); },
    soldout: function (ui, d) { var m = ui.S.menu.filter(function (x) { return x.id === Number(d.id); })[0]; m.soldOut = !m.soldOut; if (m.soldOut) delete ui.S.basket[m.id]; ui.render(); H.closeSheet(); },
    basket: function (ui) { var S = ui.S; var items = Object.keys(S.basket).filter(function (k) { return S.basket[k] > 0; }); if (!items.length) { ui.toast('Basket is empty'); return; } var total = items.reduce(function (a, k) { return a + S.basket[k] * S.menu.filter(function (m) { return m.id === Number(k); })[0].price; }, 0); ui.sheet('Checkout', seg('otype', [['collection', 'Collection'], ['delivery', 'Delivery']], S.orderType) .replace(/data-act="otype"/g, 'data-act="otype"') + list(items.map(function (k) { var m = S.menu.filter(function (x) { return x.id === Number(k); })[0]; return row({ lead: S.basket[k] + '×', title: m.name, state: gbp(m.price * S.basket[k]) }); })) + '<p>Total ' + gbp(total) + (S.orderType === 'delivery' ? ' plus delivery fee' : '') + (S.extraWait ? ' · about 15 minutes extra waiting time' : '') + '</p><div class="idm-actions">' + btn('Place order', 'placeorder', {}, true) + btn('Close', 'close') + '</div>'); },
    otype: function (ui, d) { ui.S.orderType = d.v; actions.basket(ui); },
    placeorder: function (ui) { var S = ui.S; var items = Object.keys(S.basket).filter(function (k) { return S.basket[k] > 0; }); var total = items.reduce(function (a, k) { return a + S.basket[k] * S.menu.filter(function (m) { return m.id === Number(k); })[0].price; }, 0); var id = Math.max.apply(null, S.orders.map(function (o) { return o.id; })) + 1; S.orders.push({ id: id, src: 'Online', items: items.map(function (k) { return S.basket[k] + ' × ' + S.menu.filter(function (x) { return x.id === Number(k); })[0].name; }).join(', '), type: S.orderType === 'delivery' ? 'Delivery' : 'Collection', when: H.nowHM(), allergy: '', state: 'Received', packed: [], total: total, area: 'Town centre', customer: 'Online customer' }); S.basket = {}; ui.log('Online', 'Order #' + id + ' placed'); ui.render(); H.closeSheet(); ui.toast('Order #' + id + ' is in the queue'); ui.go('orders'); },
    extrawait: function (ui) { ui.S.extraWait = ui.S.extraWait ? 0 : 15; ui.render(); },
    pause: function (ui) { ui.S.paused = !ui.S.paused; ui.render(); ui.toast(ui.S.paused ? 'Online orders paused' : 'Online orders open'); },
    pack: function (ui, d) { var o = find(ui.S, d.id); var parts = o.items.split(', '); ui.sheet('Packing check · #' + o.id, (o.allergy ? '<div class="idm-warn">Note: ' + esc(o.allergy) + '</div>' : '') + note('Tick each item and sauce before sealing the bag.') + parts.map(function (p, j) { return '<button type="button" class="idm-check" data-act="packtick" data-id="' + o.id + '" data-j="' + j + '" aria-pressed="' + (o.packed.indexOf('all') >= 0 || o.packed.indexOf(j) >= 0 ? 'true' : 'false') + '"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>' + esc(p) + '</button>'; }).join('') + '<button type="button" class="idm-check" data-act="packtick" data-id="' + o.id + '" data-j="sauce" aria-pressed="' + (o.packed.indexOf('all') >= 0 || o.packed.indexOf('sauce') >= 0 ? 'true' : 'false') + '"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>Sauces and cutlery</button><div class="idm-actions" style="margin-top:14px">' + (o.state !== 'Packed' ? btn('Seal bag: mark packed', 'sealed', { id: o.id }, true) : '') + btn('Close', 'close') + '</div>'); },
    packtick: function (ui, d) { var o = find(ui.S, d.id); if (o.packed.indexOf('all') >= 0) return; var j = d.j === 'sauce' ? 'sauce' : Number(d.j); var k = o.packed.indexOf(j); if (k >= 0) o.packed.splice(k, 1); else o.packed.push(j); actions.pack(ui, d); },
    sealed: function (ui, d) { var o = find(ui.S, d.id); var need = o.items.split(', ').length + 1; if (o.packed.length < need) { ui.toast('Tick every item and the sauces first'); return; } o.packed = ['all']; o.state = 'Packed'; ui.log('Packing bench', 'Order #' + o.id + ' checked and packed'); ui.render(); H.closeSheet(); },
    ready: function (ui, d) { actions.order(ui, d); },
    run: function (ui, d) { var S = ui.S; var os = S.orders.filter(function (o) { return o.type === 'Delivery' && o.state === 'Packed' && (o.area || 'Town centre') === d.area; }); if (!os.length) { ui.toast('No packed deliveries for ' + d.area); return; } var id = Math.max.apply(null, S.runs.map(function (r) { return r.id; }).concat([0])) + 1; var driver = id % 2 ? 'Demo Driver Two' : 'Demo Driver One'; os.forEach(function (o) { o.state = 'Out for delivery'; o.driver = driver; }); S.runs.push({ id: id, driver: driver, orders: os.map(function (o) { return o.id; }), left: H.nowHM(), cash: 0, returned: false }); ui.log(driver, 'Left with ' + os.length + ' delivery order(s) for ' + d.area); ui.render(); ui.toast(driver + ' left at ' + H.nowHM()); },
    rundetail: function (ui, d) { var r = ui.S.runs.filter(function (x) { return x.id === Number(d.id); })[0]; ui.sheet(r.driver, '<p>Orders ' + r.orders.map(function (x) { return '#' + x; }).join(', ') + ' · left ' + esc(r.left) + '</p><div class="idm-actions">' + (r.cash && !r.returned ? btn('Cash handed in', 'cashin', { id: r.id }, true) : '') + btn('Mark deliveries done', 'rundone', { id: r.id }) + btn('Close', 'close') + '</div>'); },
    cashin: function (ui, d) { var r = ui.S.runs.filter(function (x) { return x.id === Number(d.id); })[0]; r.returned = true; ui.S.money.driverCash = 0; ui.render(); H.closeSheet(); },
    rundone: function (ui, d) { var S = ui.S, r = S.runs.filter(function (x) { return x.id === Number(d.id); })[0]; r.orders.forEach(function (id) { find(S, id).state = 'Collected'; }); ui.render(); H.closeSheet(); },
    count: function (ui, d) { var s = ui.S.stock[Number(d.i)]; ui.sheet(s.item, '<p>Counted ' + s.have + '. Minimum ' + s.min + '.</p><div class="idm-actions">' + btn('Count 5 fewer', 'adj', { i: d.i, n: -5 }) + btn('Add 24 delivered', 'adj', { i: d.i, n: 24 }, true) + btn('Close', 'close') + '</div>'); },
    adj: function (ui, d) { var s = ui.S.stock[Number(d.i)]; s.have = Math.max(0, s.have + Number(d.n)); ui.S.order = null; ui.render(); actions.count(ui, d); },
    draftorder: function (ui) { var low = ui.S.stock.filter(function (s) { return s.have < s.min; }); if (!low.length) { ui.toast('Nothing is below its minimum'); return; } ui.S.order = low.map(function (s) { return { item: s.item, qty: s.min * 2 - s.have }; }); ui.render(); },
    approveorder: function (ui) { ui.S.order = null; ui.toast('Order approved in the demo. Nothing is sent.'); ui.render(); },
    log: function (ui, d) { var l = ui.S.logs[Number(d.i)]; ui.sheet(l.what, '<p>' + esc(l.detail) + ' · ' + esc(l.when) + '</p><div class="idm-actions">' + (l.state !== 'Done' ? btn('Sign off as done', 'donelog', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    donelog: function (ui, d) { var l = ui.S.logs[Number(d.i)]; l.state = 'Done'; l.when = 'Today ' + H.nowHM(); l.by = 'Demo Cook Two'; ui.render(); H.closeSheet(); },
    drivercash: function (ui) { ui.toast('Driver cash is recorded from the driver run'); ui.go('drivers'); }
  };
  H.defs.takeaway = { biz: 'Copperlane Kitchen · Takeaway', tabs: [['orders', 'Orders'], ['menu', 'Ordering page'], ['packing', 'Packing checks'], ['drivers', 'Drivers'], ['stock', 'Stock'], ['safety', 'Food safety'], ['money', 'End of night']], views: views, actions: actions, seed: seed };
})();
