/* Hotels & B&Bs demo: Fernhollow House (made-up hotel). */
(function () {
  var H = window.HSIndustry, row = H.row, list = H.list, head = H.head, note = H.note, btn = H.btn, seg = H.seg, gbp = H.gbp, esc = H.esc;
  var ROOMS = [
    { id: '1', name: 'Room 1', type: 'Double' }, { id: '2', name: 'Room 2', type: 'Twin' }, { id: '3', name: 'Room 3', type: 'Double' },
    { id: '4', name: 'Room 4', type: 'Family' }, { id: '5', name: 'Room 5', type: 'Double, accessible' }, { id: '6', name: 'Room 6', type: 'Single' },
    { id: '7', name: 'Garden Suite', type: 'Suite' }, { id: '8', name: 'Room 8', type: 'Twin' }
  ];
  var DAYS = H.DAYS;
  function seed() {
    return { v: 1, day: 0, filter: 'all', hkFilter: 'all',
      bookings: [
        { id: 1, room: '1', guest: 'Demo Guest One', from: 0, to: 1, rate: 110, deposit: 110, source: 'Direct', out: '11:00', checkedOut: false, arrived: true },
        { id: 2, room: '2', guest: 'Demo Guest Two', from: 0, to: 2, rate: 95, deposit: 30, source: 'Phone', out: '11:00', checkedOut: false, arrived: true },
        { id: 3, room: '3', guest: 'Demo Guest Three', from: 0, to: 3, rate: 120, deposit: 120, source: 'Booking site', out: '12:00', late: true, checkedOut: false, arrived: true },
        { id: 4, room: '5', guest: 'Demo Guest Four', from: 0, to: 1, rate: 105, deposit: 0, source: 'Direct', out: '10:00', checkedOut: true, arrived: true },
        { id: 5, room: '7', guest: 'Demo Guest Five', from: 0, to: 2, rate: 180, deposit: 90, source: 'Direct', out: '11:00', checkedOut: false, arrived: true },
        { id: 6, room: '1', guest: 'Demo Guest Six', from: 1, to: 3, rate: 110, deposit: 50, source: 'Direct', arrive: '15:00' },
        { id: 7, room: '4', guest: 'Demo Guest Seven', from: 1, to: 4, rate: 140, deposit: 70, source: 'Phone', arrive: '16:30', request: 'Cot needed' },
        { id: 8, room: '5', guest: 'Demo Guest Eight', from: 1, to: 2, rate: 105, deposit: 105, source: 'Booking site', arrive: '14:00', request: 'Step-free access' },
        { id: 9, room: '6', guest: 'Demo Guest Nine', from: 2, to: 5, rate: 80, deposit: 0, source: 'Direct', arrive: '18:00' },
        { id: 10, room: '8', guest: 'Demo Guest Ten', from: 3, to: 6, rate: 95, deposit: 40, source: 'Booking site', arrive: '15:00' },
        { id: 11, room: '2', guest: 'Demo Guest Eleven', from: 4, to: 6, rate: 95, deposit: 0, source: 'Phone', arrive: '17:00' }
      ],
      rooms: {
        '1': { status: 'due out' }, '2': { status: 'due out' }, '3': { status: 'occupied' }, '4': { status: 'ready' },
        '5': { status: 'needs cleaning' }, '6': { status: 'ready' }, '7': { status: 'occupied' }, '8': { status: 'out of order', why: 'Radiator valve being replaced' }
      },
      jobs: [
        { id: 1, room: '5', type: 'Departure clean', cleaner: 'Demo Cleaner One', due: '11:15', next: '14:00 tomorrow', state: 'cleaned', linen: true },
        { id: 2, room: '1', type: 'Departure clean', cleaner: 'Demo Cleaner One', due: '11:15', next: '15:00 tomorrow', state: 'waiting', linen: true },
        { id: 3, room: '2', type: 'Stayover clean', cleaner: 'Demo Cleaner Two', due: '13:00', next: 'Guest staying', state: 'waiting', linen: false },
        { id: 4, room: '7', type: 'Stayover clean', cleaner: 'Demo Cleaner Two', due: '12:30', next: 'Guest staying', state: 'in progress', linen: false }
      ],
      checks: [
        { room: '2', when: 'Yesterday 16:10', by: 'Demo Supervisor One', items: 'Fire door, bathroom, linen', found: 'All good' },
        { room: '5', when: 'Today 10:05', by: 'Demo Supervisor One', items: 'Fire door, bathroom, linen', found: 'All good' },
        { room: '3', when: 'Today 10:40', by: 'Demo Supervisor One', items: 'Fire door, bathroom, linen, minibar', found: 'Bathroom tap dripping' },
        { room: '7', when: 'Yesterday 15:20', by: 'Demo Cleaner Two', items: 'Fire door, bathroom, linen', found: 'All good' },
        { room: '4', when: 'Today 09:30', by: 'Demo Supervisor One', items: 'Fire door, bathroom, linen', found: 'All good' },
        { room: '6', when: 'Today 09:50', by: 'Demo Supervisor One', items: 'Fire door, bathroom, linen', found: 'All good' }
      ],
      repairs: [
        { id: 1, room: '3', what: 'Bathroom tap dripping', state: 'Booked for this afternoon', photo: true },
        { id: 2, room: '8', what: 'Radiator valve leaking', state: 'Room out of order until fixed', photo: true }
      ],
      lost: [{ room: '6', what: 'Phone charger', guest: 'Demo Guest Twelve', state: 'Guest emailed' }],
      requests: [
        { guest: 'Demo Guest Three', room: '3', what: 'Late check-out at 12:00', state: 'Agreed' },
        { guest: 'Demo Guest Seven', room: '4', what: 'Cot for a toddler, arriving tomorrow', state: 'To do' },
        { guest: 'Demo Guest Eight', room: '5', what: 'Step-free room and parking space', state: 'To do' },
        { guest: 'Demo Guest Five', room: '7', what: 'Breakfast: one gluten-free', state: 'Sent to kitchen', allergy: true }
      ],
      bills: [
        { guest: 'Demo Guest One', room: '1', total: 110, paid: 110, extras: [] },
        { guest: 'Demo Guest Two', room: '2', total: 190, paid: 30, extras: [] },
        { guest: 'Demo Guest Three', room: '3', total: 360, paid: 360, extras: [] },
        { guest: 'Demo Guest Five', room: '7', total: 360, paid: 90, extras: [] }
      ],
      stock: [
        { item: 'Bath towels', have: 38, min: 40, unit: '' }, { item: 'Double sheets', have: 26, min: 20, unit: '' },
        { item: 'Toiletry sets', have: 14, min: 24, unit: '' }, { item: 'Tea and coffee trays', have: 31, min: 20, unit: '' }
      ],
      order: null,
      events: [
        { name: 'Hartwell family wedding', when: 'Sat 14:00', room: 'Garden Room', guests: 60, deposit: 500, rooms: 6, setup: ['Round tables for 60', 'Top table flowers', 'Evening buffet from 19:30'] },
        { name: 'Example Training Ltd meeting', when: 'Thu 09:00', room: 'Library', guests: 14, deposit: 150, rooms: 3, setup: ['Boardroom layout', 'Projector and flipchart', 'Lunch at 12:30'] }
      ],
      safety: [
        { what: 'Fire alarm test', where: 'Call point, zone 2', due: 'Due Monday', state: 'Scheduled', by: '' },
        { what: 'Emergency lighting check', where: 'All floors', due: 'Due in 12 days', state: 'Scheduled', by: '' },
        { what: 'Water temperature check', where: 'Room 5 outlet', due: 'Done today 08:10', state: 'Done', by: 'Demo Supervisor One' },
        { what: 'Gas safety certificate', where: 'Boiler room', due: 'Renewal due in 48 days', state: 'Scheduled', by: '' },
        { what: 'Fire door check', where: 'Guest rooms and stairs', due: 'Done yesterday', state: 'Done', by: 'Demo Supervisor One' }
      ],
      log: [{ t: '08:00', who: 'System', txt: 'Housekeeping list built from today\'s departures' }]
    };
  }
  var roomName = function (id) { var r = ROOMS.filter(function (x) { return x.id === id; })[0]; return r ? r.name : id; };
  var STATUS = { 'occupied': 'Occupied', 'due out': 'Due out', 'needs cleaning': 'Needs cleaning', 'cleaned': 'Cleaned, needs check', 'ready': 'Ready', 'out of order': 'Out of order' };
  var toneFor = function (s) { return s === 'ready' ? 't2' : s === 'needs cleaning' || s === 'cleaned' ? 't1' : s === 'out of order' ? 't3' : ''; };
  function occupant(S, room, day) { return S.bookings.filter(function (b) { return b.room === room && b.from <= day && day < b.to; })[0]; }
  function nextArrival(S, room, day) { var n = S.bookings.filter(function (b) { return b.room === room && b.from > day; }).sort(function (a, b) { return a.from - b.from; })[0]; return n ? DAYS[n.from] + ' ' + (n.arrive || '15:00') : 'No arrival booked'; }

  var views = {};
  views.bookings = function (ui) {
    var S = ui.S;
    var cal = '<div class="idm-cal" role="region" aria-label="Room booking calendar, swipe sideways for more days" tabindex="0"><table><thead><tr><th scope="col">Room</th>' + DAYS.map(function (d, i) { return '<th scope="col">' + d + (i === 0 ? ' (today)' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ROOMS.map(function (r) {
        return '<tr><th scope="row">' + esc(r.name) + '</th>' + DAYS.map(function (d, i) {
          var b = occupant(S, r.id, i);
          if (b) return '<td class="booked' + (b.from === i ? ' start' : '') + '"><button type="button" data-act="booking" data-id="' + b.id + '" aria-label="' + esc(r.name + ' ' + d + ', ' + b.guest) + '">' + (b.from === i || i === 0 ? esc(b.guest.replace('Demo ', '')) : '·') + '</button></td>';
          return '<td class="free"><button type="button" data-act="newbooking" data-room="' + r.id + '" data-day="' + i + '" aria-label="' + esc('Book ' + r.name + ' on ' + d) + '">Free</button></td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    var arriving = S.bookings.filter(function (b) { return b.from > 0; }).length;
    return H.stats([[S.bookings.length, 'bookings this week'], [arriving, 'arrivals still to come'], [ROOMS.filter(function (r) { return S.rooms[r.id].status === 'ready'; }).length, 'rooms ready now']]) +
      head('Room booking calendar', 'Swipe sideways') + note('Every room, night, rate and deposit in one place. Tap a booking to open it, or tap Free to add one. The system warns you before two guests get the same room.') + cal +
      '<div class="idm-actions">' + btn('Add a booking', 'newbooking', {}, true) + '</div>' +
      head('Bookings', S.bookings.length + ' this week') + list(S.bookings.slice().sort(function (a, b) { return a.from - b.from; }).map(function (b) {
        return row({ act: 'booking', data: { id: b.id }, lead: DAYS[b.from], title: b.guest + ' · ' + roomName(b.room), sub: (b.to - b.from) + ' night' + (b.to - b.from > 1 ? 's' : '') + ' · ' + b.source + ' · ' + gbp(b.rate) + ' a night', state: b.deposit >= b.rate * (b.to - b.from) ? 'Paid' : b.deposit ? 'Deposit ' + gbp(b.deposit) : 'No deposit', tone: b.deposit ? '' : 't1' });
      }));
  };
  function bookingSheet(ui, b) {
    var nights = b.to - b.from, total = nights * b.rate;
    return '<p><b>' + esc(roomName(b.room)) + '</b> · ' + DAYS[b.from] + ' to ' + DAYS[b.to] + ' · ' + nights + ' night' + (nights > 1 ? 's' : '') + '</p>' +
      list([
        row({ lead: 'Rate', title: gbp(b.rate) + ' a night', sub: 'Total ' + gbp(total) }),
        row({ lead: 'Paid', title: gbp(b.deposit) + ' received', sub: total - b.deposit > 0 ? gbp(total - b.deposit) + ' balance due' : 'Paid in full', tone: total - b.deposit > 0 ? 't1' : 't2' }),
        row({ lead: 'Via', title: b.source }),
        b.request ? row({ lead: 'Note', title: b.request }) : ''
      ].filter(Boolean)) +
      '<div class="idm-actions">' + (total - b.deposit > 0 ? btn('Record balance paid', 'paybalance', { id: b.id }, true) : '') + btn('Move to another room', 'moveroom', { id: b.id }) + btn('Close', 'close') + '</div>';
  }
  views.today = function (ui) {
    var S = ui.S;
    var dep = S.bookings.filter(function (b) { return b.from === 0 && b.to >= 1 && b.arrived; });
    var arr = S.bookings.filter(function (b) { return b.from === 1; });
    var over = dep.filter(function (b) { return !b.checkedOut && b.over; }).length;
    return H.stats([[dep.filter(function (b) { return b.to === 1; }).length, 'departures today'], [arr.length, 'arrivals tomorrow'], [over, 'past check-out time']]) +
      head('In-house guests and departures', 'Check-out 11:00') + note('Agreed late check-outs are recorded here. A guest still in the room after their check-out time shows as a tinted row, so housekeeping knows to wait.') +
      list(dep.map(function (b) {
        var state = b.checkedOut ? 'Checked out' : b.over ? 'Past ' + b.out : b.late ? 'Late check-out ' + b.out : 'Check-out ' + b.out;
        return row({ act: 'departure', data: { id: b.id }, lead: b.out, title: b.guest + ' · ' + roomName(b.room), sub: b.checkedOut ? 'Housekeeping job created' : 'Tap to check out or agree a later time', state: state, tone: b.to > 1 ? '' : b.checkedOut ? 't2' : b.over ? 'crit' : b.late ? 't1' : '' });
      })) +
      head('Arrivals tomorrow', arr.length + ' guests') + list(arr.map(function (b) {
        return row({ act: 'booking', data: { id: b.id }, lead: b.arrive || '15:00', title: b.guest + ' · ' + roomName(b.room), sub: (b.request ? b.request + ' · ' : '') + (b.to - b.from) + ' nights', state: S.rooms[b.room].status === 'ready' ? 'Room ready' : STATUS[S.rooms[b.room].status], tone: S.rooms[b.room].status === 'ready' ? 't2' : 't1' });
      }));
  };
  views.housekeeping = function (ui) {
    var S = ui.S;
    var jobs = S.jobs.slice().sort(function (a, b) { return (a.next > b.next ? 1 : -1); });
    var f = S.hkFilter;
    var shown = jobs.filter(function (j) { return f === 'all' || j.cleaner === f; });
    var cleaners = []; S.jobs.forEach(function (j) { if (cleaners.indexOf(j.cleaner) < 0) cleaners.push(j.cleaner); });
    return H.stats([[S.jobs.filter(function (j) { return j.state !== 'checked'; }).length, 'jobs still open'], [S.jobs.filter(function (j) { return j.type === 'Departure clean'; }).length, 'departure cleans'], [S.jobs.filter(function (j) { return j.state === 'checked'; }).length, 'checked and ready']]) +
      head('Housekeeping board', 'By next arrival') + note('A departure clean is created when a guest checks out. Each cleaner gets a list ordered by who arrives next. A room only becomes Ready after a supervisor checks it.') +
      seg('hkfilter', [['all', 'All cleaners']].concat(cleaners.map(function (c) { return [c, c.replace('Demo ', '')]; })), f) +
      list(shown.map(function (j) {
        return row({ act: 'job', data: { id: j.id }, lead: j.due, title: roomName(j.room) + ' · ' + j.type, sub: j.cleaner + (j.linen ? ' · fresh linen' : '') + ' · next arrival ' + j.next, state: j.state === 'checked' ? 'Ready' : j.state.charAt(0).toUpperCase() + j.state.slice(1), tone: j.state === 'checked' ? 't2' : j.state === 'cleaned' ? 't1' : '' });
      })) +
      head('Room status board') + list(ROOMS.map(function (r) {
        var st = S.rooms[r.id];
        return row({ act: 'room', data: { id: r.id }, lead: r.name.replace('Room ', ''), title: r.name + ' · ' + r.type, sub: st.why || (occupant(S, r.id, 0) ? occupant(S, r.id, 0).guest + ' staying' : 'No guest tonight'), state: STATUS[st.status], tone: toneFor(st.status) });
      }));
  };
  views.checks = function (ui) {
    var S = ui.S;
    var last = function (id) { return S.checks.filter(function (c) { return c.room === id; })[0]; };
    return head('Room inspection log', 'Last checked') + note('When each room was last cleaned and checked, who checked it and what they found, including fire-door, bathroom, linen and minibar checks.') +
      list(ROOMS.map(function (r) {
        var c = last(r.id);
        return row({ act: 'check', data: { id: r.id }, lead: c ? c.when.replace(/^(Today|Yesterday) /, '') : '—', title: r.name, sub: c ? c.when.split(' ')[0] + ' by ' + c.by + ' · ' + c.found : 'No check recorded', state: c ? (c.found === 'All good' ? 'All good' : 'Fault found') : 'Not checked', tone: !c ? 't1' : c.found === 'All good' ? '' : 'crit' });
      })) +
      head('Full check history', S.checks.length + ' checks') + list(S.checks.map(function (c) { return row({ lead: c.when.split(' ')[1] || '', title: roomName(c.room) + ' · ' + c.found, sub: c.when.split(' ')[0] + ' · ' + c.by + ' · ' + c.items, tone: c.found === 'All good' ? '' : 't1' }); }));
  };
  views.repairs = function (ui) {
    var S = ui.S;
    return head('Maintenance', S.repairs.filter(function (r) { return r.state !== 'Fixed'; }).length + ' open') + note('A fault found on a room check, or reported with a photo, becomes a repair job that stays open until it is fixed.') +
      list(S.repairs.map(function (r) { return row({ act: 'repair', data: { id: r.id }, lead: roomName(r.room).replace('Room ', ''), title: r.what, sub: roomName(r.room) + (r.photo ? ' · photo attached' : ''), state: r.state, tone: r.state === 'Fixed' ? 't2' : 't1' }); })) +
      '<div class="idm-actions">' + btn('Report a fault', 'newrepair', {}, true) + '</div>' +
      head('Lost property') + list(S.lost.map(function (l) { return row({ lead: roomName(l.room).replace('Room ', ''), title: l.what, sub: roomName(l.room) + ' · ' + l.guest, state: l.state }); })) +
      '<div class="idm-actions">' + btn('Log lost property', 'newlost') + '</div>';
  };
  views.guests = function (ui) {
    var S = ui.S;
    var bf = S.requests.filter(function (r) { return /breakfast/i.test(r.what); }).length;
    return H.stats([[S.requests.filter(function (r) { return r.state === 'To do'; }).length, 'requests to do'], [5 + bf, 'breakfasts tomorrow'], [bf, 'allergy notes']]) +
      head('Guest requests') + note('Access needs, parking, arrival times and breakfast requirements stay with the booking. Allergy notes are marked for the kitchen.') +
      list(S.requests.map(function (r, i) { return row({ act: 'request', data: { i: i }, lead: roomName(r.room).replace('Room ', ''), title: r.what, sub: r.guest + ' · ' + roomName(r.room) + (r.allergy ? ' · allergy note for kitchen' : ''), state: r.state, tone: r.state === 'To do' ? 't1' : 't2' }); })) +
      head('Bills and deposits') + list(S.bills.map(function (b, i) {
        var bal = b.total + b.extras.reduce(function (a, e) { return a + e[1]; }, 0) - b.paid;
        return row({ act: 'bill', data: { i: i }, lead: roomName(b.room).replace('Room ', ''), title: b.guest, sub: 'Total ' + gbp(b.total + b.extras.reduce(function (a, e) { return a + e[1]; }, 0)) + ' · paid ' + gbp(b.paid) + (b.extras.length ? ' · ' + b.extras.length + ' extras' : ''), state: bal > 0 ? gbp(bal) + ' due' : 'Settled', tone: bal > 0 ? 't1' : 't2' });
      }));
  };
  views.stock = function (ui) {
    var S = ui.S;
    var low = S.stock.filter(function (s) { return s.have < s.min; });
    return head('Linen and supplies', low.length + ' below minimum') + note('Count towels, bedding and toiletries. When stock runs low, a supplier order is drafted for you to approve.') +
      list(S.stock.map(function (s, i) { return row({ act: 'count', data: { i: i }, lead: String(s.have), title: s.item, sub: 'Minimum ' + s.min + ' · tap to update the count', state: s.have < s.min ? 'Low' : 'OK', tone: s.have < s.min ? 't1' : '' }); })) +
      (S.order ? head('Draft supplier order', 'Waiting for approval') + list(S.order.map(function (o) { return row({ lead: '+' + o.qty, title: o.item, sub: 'To bring stock back above the minimum' }); })) + '<div class="idm-actions">' + btn('Approve draft order', 'approveorder', {}, true) + '</div>'
        : '<div class="idm-actions">' + btn('Draft supplier order', 'draftorder', {}, low.length > 0) + '</div>') +
      head('Events and meeting rooms') + list(S.events.map(function (e, i) { return row({ act: 'event', data: { i: i }, lead: e.when.split(' ')[0], title: e.name, sub: e.room + ' · ' + e.guests + ' guests · ' + e.rooms + ' overnight rooms', state: 'Deposit ' + gbp(e.deposit) }); }));
  };
  views.safety = function (ui) {
    var S = ui.S;
    return head('Safety checks', 'Signed log') + note('Fire alarm tests, emergency lighting, water temperatures and certificate renewals, each with a signed record.') +
      list(S.safety.map(function (s, i) { return row({ act: 'safety', data: { i: i }, lead: s.state === 'Done' ? 'Done' : 'Due', title: s.what, sub: s.where + ' · ' + s.due + (s.by ? ' · signed by ' + s.by : ''), state: s.state, tone: s.state === 'Done' ? 't2' : /Due (Monday|in \d+ days)/.test(s.due) && /Monday|in 12/.test(s.due) ? 't1' : '' }); })) +
      H.logView(ui, 'Activity log');
  };

  function find(S, id) { return S.bookings.filter(function (b) { return b.id === Number(id); })[0]; }
  var actions = {
    booking: function (ui, d) { var b = find(ui.S, d.id); if (b) ui.sheet(b.guest, bookingSheet(ui, b)); },
    paybalance: function (ui, d) { var b = find(ui.S, d.id); b.deposit = b.rate * (b.to - b.from); var bill = ui.S.bills.filter(function (x) { return x.guest === b.guest; })[0]; if (bill) bill.paid = bill.total; ui.log('Reception', 'Balance recorded as paid for ' + b.guest); ui.render(); ui.reshow(b.guest, bookingSheet(ui, b)); ui.toast('Balance recorded'); },
    moveroom: function (ui, d) {
      var b = find(ui.S, d.id);
      var opts = ROOMS.filter(function (r) { return r.id !== b.room; });
      ui.reshow('Move ' + b.guest, H.select('New room', 'mvRoom', opts.map(function (r) { return [r.id, r.name + ' · ' + r.type]; }), opts[0].id) + '<div class="idm-warn" id="mvWarn" hidden></div><div class="idm-actions">' + btn('Move booking', 'domove', { id: b.id }, true) + btn('Cancel', 'close') + '</div>');
    },
    domove: function (ui, d) {
      var b = find(ui.S, d.id), to = H.val('mvRoom');
      var clash = ui.S.bookings.filter(function (o) { return o.id !== b.id && o.room === to && o.from < b.to && b.from < o.to; })[0];
      if (clash) { var w = document.getElementById('mvWarn'); w.hidden = false; w.textContent = roomName(to) + ' is already booked by ' + clash.guest + ' on ' + DAYS[Math.max(clash.from, b.from)] + '. Choose another room.'; return; }
      ui.log('Reception', b.guest + ' moved from ' + roomName(b.room) + ' to ' + roomName(to)); b.room = to; ui.render(); H.closeSheet(); ui.toast('Booking moved to ' + roomName(to));
    },
    newbooking: function (ui, d) {
      var room = d.room || '4', day = d.day != null ? Number(d.day) : 1;
      ui.sheet('Add a booking', H.field('Guest name', 'nbGuest', 'Demo Guest Thirteen') + H.select('Room', 'nbRoom', ROOMS.map(function (r) { return [r.id, r.name + ' · ' + r.type]; }), room) +
        H.select('Arrives', 'nbFrom', DAYS.map(function (x, i) { return [i, x]; }).filter(function (x) { return x[0] < 6; }), day) + H.select('Nights', 'nbNights', [[1, '1 night'], [2, '2 nights'], [3, '3 nights']], 2) +
        H.select('Booked by', 'nbSource', [['Direct', 'Direct online'], ['Phone', 'Phone'], ['Booking site', 'Booking site']], 'Direct') +
        '<div class="idm-warn" id="nbWarn" hidden></div><div class="idm-actions">' + btn('Save booking', 'savebooking', {}, true) + btn('Cancel', 'close') + '</div>');
    },
    savebooking: function (ui) {
      var S = ui.S, room = H.val('nbRoom'), from = Number(H.val('nbFrom')), nights = Number(H.val('nbNights')), to = Math.min(7, from + nights), guest = H.val('nbGuest') || 'Demo Guest';
      var w = document.getElementById('nbWarn');
      if (S.rooms[room].status === 'out of order' && from === 0) { w.hidden = false; w.textContent = roomName(room) + ' is out of order: ' + S.rooms[room].why + '.'; return; }
      var clash = S.bookings.filter(function (o) { return o.room === room && o.from < to && from < o.to; })[0];
      if (clash) { w.hidden = false; w.textContent = 'Double booking stopped: ' + roomName(room) + ' is already booked by ' + clash.guest + ' from ' + DAYS[clash.from] + ' to ' + DAYS[clash.to] + '. Choose another room or dates.'; return; }
      var id = Math.max.apply(null, S.bookings.map(function (b) { return b.id; })) + 1;
      S.bookings.push({ id: id, room: room, guest: guest, from: from, to: to, rate: 100, deposit: 0, source: H.val('nbSource'), arrive: '15:00' });
      ui.log('Reception', 'Booking added: ' + guest + ', ' + roomName(room) + ', ' + DAYS[from]);
      ui.render(); H.closeSheet(); ui.toast('Booking saved for ' + roomName(room));
    },
    departure: function (ui, d) {
      var b = find(ui.S, d.id);
      if (b.to > 1) { ui.sheet(b.guest, '<p>' + esc(roomName(b.room)) + ' · staying until ' + DAYS[b.to] + '. A stayover clean can be planned from the Housekeeping tab.</p><div class="idm-actions">' + btn('Open booking', 'booking', { id: b.id }, true) + btn('Close', 'close') + '</div>'); return; }
      ui.sheet(b.guest, '<p>' + esc(roomName(b.room)) + ' · check-out ' + esc(b.out) + (b.late ? ' (late check-out agreed)' : '') + '</p><div class="idm-actions">' +
        (b.checkedOut ? '' : btn('Mark checked out', 'checkout', { id: b.id }, true) + btn('Agree late check-out 12:00', 'lateout', { id: b.id, t: '12:00' }) + btn('Agree late check-out 13:00', 'lateout', { id: b.id, t: '13:00' }) + (b.over ? '' : btn('Flag as past check-out time', 'overstay', { id: b.id }))) + btn('Close', 'close') + '</div>');
    },
    lateout: function (ui, d) { var b = find(ui.S, d.id); b.out = d.t; b.late = true; b.over = false; ui.log('Reception', 'Late check-out at ' + d.t + ' agreed for ' + b.guest); ui.render(); H.closeSheet(); ui.toast('Late check-out recorded'); },
    overstay: function (ui, d) { var b = find(ui.S, d.id); b.over = true; ui.log('Reception', b.guest + ' still in ' + roomName(b.room) + ' after ' + b.out); ui.render(); H.closeSheet(); },
    checkout: function (ui, d) {
      var S = ui.S, b = find(ui.S, d.id); b.checkedOut = true; b.over = false;
      S.rooms[b.room].status = 'needs cleaning';
      var id = Math.max.apply(null, S.jobs.map(function (j) { return j.id; }).concat([0])) + 1;
      var nx = S.bookings.filter(function (o) { return o.room === b.room && o.from >= 1; }).sort(function (a, c) { return a.from - c.from; })[0];
      S.jobs.push({ id: id, room: b.room, type: 'Departure clean', cleaner: S.jobs.length % 2 ? 'Demo Cleaner Two' : 'Demo Cleaner One', due: H.nowHM(), next: nx ? DAYS[nx.from] + ' ' + (nx.arrive || '15:00') : 'No arrival booked', state: 'waiting', linen: true });
      ui.log('Reception', b.guest + ' checked out of ' + roomName(b.room) + '; departure clean created');
      ui.render(); H.closeSheet(); ui.toast('Checked out. Cleaning job added for ' + roomName(b.room));
    },
    hkfilter: function (ui, d) { ui.S.hkFilter = d.v; ui.render(); },
    job: function (ui, d) {
      var j = ui.S.jobs.filter(function (x) { return x.id === Number(d.id); })[0];
      ui.sheet(roomName(j.room) + ' · ' + j.type, '<p>' + esc(j.cleaner) + ' · start ' + esc(j.due) + ' · next arrival ' + esc(j.next) + '</p><div class="idm-actions">' +
        (j.state === 'waiting' ? btn('Start clean', 'jobstate', { id: j.id, s: 'in progress' }, true) : '') +
        (j.state === 'in progress' ? btn('Mark cleaned', 'jobstate', { id: j.id, s: 'cleaned' }, true) : '') +
        (j.state === 'cleaned' ? btn('Supervisor check passed', 'jobstate', { id: j.id, s: 'checked' }, true) + btn('Check failed: clean again', 'jobstate', { id: j.id, s: 'waiting' }) : '') +
        btn('Give to ' + (j.cleaner === 'Demo Cleaner One' ? 'Demo Cleaner Two' : 'Demo Cleaner One'), 'swapcleaner', { id: j.id }) + btn('Close', 'close') + '</div>' +
        (j.state === 'cleaned' ? note('The room stays "Cleaned, needs check" until a supervisor passes it.') : ''));
    },
    jobstate: function (ui, d) {
      var S = ui.S, j = S.jobs.filter(function (x) { return x.id === Number(d.id); })[0]; j.state = d.s;
      if (d.s === 'cleaned') S.rooms[j.room].status = 'cleaned';
      if (d.s === 'waiting') S.rooms[j.room].status = 'needs cleaning';
      if (d.s === 'checked') { S.rooms[j.room].status = 'ready'; S.checks.unshift({ room: j.room, when: 'Today ' + H.nowHM(), by: 'Demo Supervisor One', items: 'Fire door, bathroom, linen', found: 'All good' }); }
      ui.log(d.s === 'checked' ? 'Demo Supervisor One' : j.cleaner, roomName(j.room) + ': ' + (d.s === 'checked' ? 'checked and marked ready' : d.s));
      ui.render(); H.closeSheet(); ui.toast(d.s === 'checked' ? roomName(j.room) + ' is ready' : 'Saved');
    },
    swapcleaner: function (ui, d) { var j = ui.S.jobs.filter(function (x) { return x.id === Number(d.id); })[0]; j.cleaner = j.cleaner === 'Demo Cleaner One' ? 'Demo Cleaner Two' : 'Demo Cleaner One'; ui.render(); H.closeSheet(); ui.toast('Given to ' + j.cleaner); },
    room: function (ui, d) {
      var S = ui.S, r = S.rooms[d.id];
      var last = S.checks.filter(function (c) { return c.room === d.id; })[0];
      ui.sheet(roomName(d.id), '<p>' + esc(STATUS[r.status]) + (last ? ' · last checked ' + esc(last.when) + ' by ' + esc(last.by) : ' · no check recorded') + '</p><div class="idm-actions">' +
        (r.status !== 'ready' ? btn('Mark ready', 'roomready', { id: d.id }, r.status === 'cleaned') : '') +
        (r.status !== 'out of order' ? btn('Take out of order', 'roomooo', { id: d.id }) : btn('Return to service', 'roomback', { id: d.id }, true)) +
        btn('Record a room check', 'check', { id: d.id }) + btn('Close', 'close') + '</div>');
    },
    roomready: function (ui, d) {
      var r = ui.S.rooms[d.id];
      if (r.status !== 'cleaned') { ui.toast('Only after cleaning and a supervisor check'); ui.reshow(roomName(d.id), '<p>A room is only marked Ready after it has been cleaned and a supervisor has checked it. Record a room check to pass it.</p><div class="idm-actions">' + btn('Record a room check', 'check', { id: d.id }, true) + btn('Close', 'close') + '</div>'); return; }
      r.status = 'ready'; ui.render(); H.closeSheet();
    },
    roomooo: function (ui, d) { var r = ui.S.rooms[d.id]; r.status = 'out of order'; r.why = 'Taken out of order by reception'; ui.log('Reception', roomName(d.id) + ' taken out of order'); ui.render(); H.closeSheet(); },
    roomback: function (ui, d) { var r = ui.S.rooms[d.id]; r.status = 'needs cleaning'; delete r.why; ui.render(); H.closeSheet(); },
    check: function (ui, d) {
      ui.sheet('Room check · ' + roomName(d.id), note('Tick each item you have checked, then record anything you found.') +
        ['Fire door closes fully', 'Bathroom clean, taps working', 'Fresh linen and towels', 'Minibar and tea tray stocked'].map(function (t, i) { return '<button type="button" class="idm-check" data-act="tick" aria-pressed="false"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>' + esc(t) + '</button>'; }).join('') +
        '<div style="height:12px"></div>' + H.field('Anything found', 'ckFound', '') + H.select('Checked by', 'ckBy', [['Demo Supervisor One', 'Demo Supervisor One'], ['Demo Cleaner One', 'Demo Cleaner One'], ['Demo Cleaner Two', 'Demo Cleaner Two']], 'Demo Supervisor One') +
        '<div class="idm-actions">' + btn('Save room check', 'savecheck', { id: d.id }, true) + btn('Cancel', 'close') + '</div>');
    },
    tick: function (ui, d, b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); },
    savecheck: function (ui, d) {
      var S = ui.S, found = H.val('ckFound') || 'All good', by = H.val('ckBy');
      var ticks = Array.prototype.slice.call(document.querySelectorAll('#idmSheetBody .idm-check[aria-pressed="true"]')).length;
      S.checks.unshift({ room: d.id, when: 'Today ' + H.nowHM(), by: by, items: ticks + ' of 4 items checked', found: found });
      if (found !== 'All good') { var id = Math.max.apply(null, S.repairs.map(function (r) { return r.id; }).concat([0])) + 1; S.repairs.push({ id: id, room: d.id, what: found, state: 'Reported', photo: false }); }
      else if (S.rooms[d.id].status === 'cleaned' || S.rooms[d.id].status === 'needs cleaning') { S.rooms[d.id].status = 'ready'; S.jobs.forEach(function (j) { if (j.room === d.id) j.state = 'checked'; }); }
      ui.log(by, roomName(d.id) + ' checked: ' + found);
      ui.render(); H.closeSheet(); ui.toast('Room check saved');
    },
    repair: function (ui, d) {
      var r = ui.S.repairs.filter(function (x) { return x.id === Number(d.id); })[0];
      ui.sheet(r.what, '<p>' + esc(roomName(r.room)) + ' · ' + esc(r.state) + '</p><div class="idm-actions">' + (r.state !== 'Fixed' ? btn('Mark fixed', 'fixrepair', { id: r.id }, true) : '') + btn('Close', 'close') + '</div>');
    },
    fixrepair: function (ui, d) { var S = ui.S, r = S.repairs.filter(function (x) { return x.id === Number(d.id); })[0]; r.state = 'Fixed'; if (S.rooms[r.room].status === 'out of order') { S.rooms[r.room].status = 'needs cleaning'; delete S.rooms[r.room].why; } ui.log('Maintenance', r.what + ' fixed in ' + roomName(r.room)); ui.render(); H.closeSheet(); },
    newrepair: function (ui) { ui.sheet('Report a fault', H.select('Room', 'rpRoom', ROOMS.map(function (r) { return [r.id, r.name]; }), '1') + H.field('What is wrong', 'rpWhat', 'Shower running slowly') + '<div class="idm-actions">' + btn('Add repair job', 'saverepar', {}, true) + btn('Cancel', 'close') + '</div>'); },
    saverepar: function (ui) { var S = ui.S, id = Math.max.apply(null, S.repairs.map(function (r) { return r.id; }).concat([0])) + 1; S.repairs.push({ id: id, room: H.val('rpRoom'), what: H.val('rpWhat') || 'Fault', state: 'Reported', photo: true }); ui.log('Housekeeping', 'Fault reported in ' + roomName(H.val('rpRoom'))); ui.render(); H.closeSheet(); ui.toast('Repair job added'); },
    newlost: function (ui) { ui.sheet('Log lost property', H.select('Room', 'lpRoom', ROOMS.map(function (r) { return [r.id, r.name]; }), '2') + H.field('Item', 'lpWhat', 'Umbrella') + '<div class="idm-actions">' + btn('Save', 'savelost', {}, true) + btn('Cancel', 'close') + '</div>'); },
    savelost: function (ui) { ui.S.lost.push({ room: H.val('lpRoom'), what: H.val('lpWhat') || 'Item', guest: 'Last guest in room', state: 'Held at reception' }); ui.render(); H.closeSheet(); },
    request: function (ui, d) { var r = ui.S.requests[Number(d.i)]; ui.sheet(r.what, '<p>' + esc(r.guest) + ' · ' + esc(roomName(r.room)) + '</p><div class="idm-actions">' + (r.state === 'To do' ? btn('Mark done', 'donereq', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    donereq: function (ui, d) { ui.S.requests[Number(d.i)].state = 'Done'; ui.render(); H.closeSheet(); },
    bill: function (ui, d) {
      var b = ui.S.bills[Number(d.i)];
      var extras = b.extras.reduce(function (a, e) { return a + e[1]; }, 0), bal = b.total + extras - b.paid;
      ui.sheet(b.guest, list([row({ lead: 'Room', title: gbp(b.total), sub: roomName(b.room) })].concat(b.extras.map(function (e) { return row({ lead: 'Extra', title: e[0], state: gbp(e[1]) }); })).concat([row({ lead: 'Paid', title: gbp(b.paid), state: bal > 0 ? gbp(bal) + ' due' : 'Settled', tone: bal > 0 ? 't1' : 't2' })])) +
        '<div class="idm-actions">' + btn('Add breakfast £12.50', 'addextra', { i: d.i, n: 'Breakfast', p: '12.5' }) + btn('Add dog stay £15', 'addextra', { i: d.i, n: 'Dog stay', p: '15' }) + (bal > 0 ? btn('Draft invoice reminder', 'remind', { i: d.i }, true) : '') + btn('Close', 'close') + '</div><div id="billDraft"></div>');
    },
    addextra: function (ui, d) { var b = ui.S.bills[Number(d.i)]; b.extras.push([d.n, Number(d.p)]); ui.log('Reception', d.n + ' added to ' + b.guest + '\'s bill'); ui.render(); actions.bill(ui, d); },
    remind: function (ui, d) { var b = ui.S.bills[Number(d.i)]; document.getElementById('billDraft').innerHTML = '<div class="idm-warn" style="background:rgba(95,211,168,.12);color:#EAF2EE"><b>Draft for the owner to approve</b><br>Hello ' + esc(b.guest) + ', a balance is still due on your stay at Fernhollow House. You can pay by the link below. Thank you.</div><div class="idm-actions">' + btn('Approve and send', 'approve', {}, true) + '</div>'; },
    approve: function (ui) { ui.toast('Approved in the demo. Nothing is sent.'); H.closeSheet(); },
    count: function (ui, d) { var s = ui.S.stock[Number(d.i)]; ui.sheet(s.item, '<p>Counted ' + s.have + '. Minimum ' + s.min + '.</p><div class="idm-actions">' + btn('Count one fewer', 'adj', { i: d.i, n: '-1' }) + btn('Add 12 delivered', 'adj', { i: d.i, n: '12' }, true) + btn('Close', 'close') + '</div>'); },
    adj: function (ui, d) { var s = ui.S.stock[Number(d.i)]; s.have = Math.max(0, s.have + Number(d.n)); ui.S.order = null; ui.render(); actions.count(ui, d); },
    draftorder: function (ui) { var low = ui.S.stock.filter(function (s) { return s.have < s.min; }); if (!low.length) { ui.toast('Nothing is below its minimum'); return; } ui.S.order = low.map(function (s) { return { item: s.item, qty: s.min + 12 - s.have }; }); ui.log('Housekeeping', 'Supplier order drafted for ' + low.length + ' items'); ui.render(); },
    approveorder: function (ui) { ui.S.order = null; ui.toast('Order approved in the demo. Nothing is sent.'); ui.render(); },
    event: function (ui, d) { var e = ui.S.events[Number(d.i)]; ui.sheet(e.name, '<p>' + esc(e.when) + ' · ' + esc(e.room) + ' · ' + e.guests + ' guests · deposit ' + gbp(e.deposit) + ' paid · ' + e.rooms + ' overnight rooms linked</p>' + list(e.setup.map(function (s) { return row({ lead: 'Set-up', title: s }); })) + '<div class="idm-actions">' + btn('Close', 'close') + '</div>'); },
    safety: function (ui, d) { var s = ui.S.safety[Number(d.i)]; ui.sheet(s.what, '<p>' + esc(s.where) + ' · ' + esc(s.due) + '</p><div class="idm-actions">' + (s.state !== 'Done' ? btn('Sign off as done', 'donesafety', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); },
    donesafety: function (ui, d) { var s = ui.S.safety[Number(d.i)]; s.state = 'Done'; s.due = 'Done today ' + H.nowHM(); s.by = 'Demo Supervisor One'; ui.log('Demo Supervisor One', s.what + ' signed off'); ui.render(); H.closeSheet(); }
  };

  H.defs.hotel = {
    biz: 'Fernhollow House · Hotel & B&B',
    tabs: [['bookings', 'Bookings'], ['today', 'Arrivals & departures'], ['housekeeping', 'Housekeeping'], ['checks', 'Room checks'], ['repairs', 'Repairs & lost property'], ['guests', 'Guests & bills'], ['stock', 'Supplies & events'], ['safety', 'Safety checks']],
    views: views, actions: actions, seed: seed
  };
})();
