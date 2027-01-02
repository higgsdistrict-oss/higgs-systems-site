/* Extra industry tabs for the existing trades, salon/clinic and care demos. Example data only. */
(function () {
  var H = window.HSIndustry; if (!H) return;
  var row = H.row, list = H.list, head = H.head, note = H.note, btn = H.btn, gbp = H.gbp, esc = H.esc;
  var path = location.pathname;
  var kind = /\/demos\/quote\/?/.test(path) ? 'trades' : /\/demos\/book\/?/.test(path) ? 'book' : /\/demos\/care\/?/.test(path) ? 'care' : '';
  if (!kind) return;
  var tabsEl = document.getElementById('tabs'), app = document.getElementById('app');
  if (!tabsEl || !app) return;
  var tick = '<i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>';
  function check(label, act, data, on) { return '<button type="button" class="idm-check" data-act="' + act + '"' + Object.keys(data || {}).map(function (k) { return ' data-' + k + '="' + esc(data[k]) + '"'; }).join('') + ' aria-pressed="' + (on ? 'true' : 'false') + '">' + tick + esc(label) + '</button>'; }

  var seeds = {
    trades: function () { return { v: 1,
      diary: [
        { day: 'Mon', time: '08:30', job: 'Boiler service', where: 'Example Road', eng: 'Demo Engineer One', win: '08:30–10:30', state: 'Booked' },
        { day: 'Mon', time: '11:00', job: 'Consumer unit replacement', where: 'Sample Street', eng: 'Demo Engineer Two', win: '11:00–14:00', state: 'Booked' },
        { day: 'Tue', time: '09:00', job: 'Bathroom leak', where: 'Sample Close', eng: 'Demo Engineer One', win: '09:00–11:00', state: 'Booked' },
        { day: 'Tue', time: '13:00', job: 'Flat roof repair, stage 2', where: 'Demo Lane', eng: 'Demo Roofer One', win: '13:00–17:00', state: 'Moved from Thursday: wet weather' }
      ],
      emergency: null,
      certs: [
        { prop: 'Example Landlord · 4 Sample Street', type: 'Landlord gas safety record', due: 'Due in 14 days', eng: 'Demo Engineer One', state: 'Due soon' },
        { prop: 'Demo Customer One · 9 Example Lane', type: 'EICR', due: 'Due in 3 years', eng: 'Demo Engineer Two', state: 'Current' },
        { prop: 'Demo Customer Two · 2 Demo Lane', type: 'Boiler service', due: 'Due in 6 weeks', eng: 'Demo Engineer One', state: 'Current' }
      ],
      extras: [{ job: 'Bathroom refit', what: 'Hidden leak found under the bath', price: 180, state: 'Waiting for customer' }],
      van: [{ item: 'Thermostatic radiator valves', have: 2, min: 4 }, { item: '15mm copper elbows', have: 18, min: 10 }, { item: 'Boiler service kits', have: 1, min: 2 }],
      receipts: [{ what: 'Example Plumbing Merchant', amount: 86.4, job: 'Bathroom refit' }],
      vanOrder: null,
      safety: [{ what: 'Risk assessment: loft work', state: 'Signed by 3 staff' }, { what: 'Scaffold check', state: 'Due today' }, { what: 'Working at height check', state: 'Signed by 2 staff' }],
      quals: [{ who: 'Demo Engineer One', card: 'Gas Safe ID card', due: 'Expires in 41 days', state: 'Current' }, { who: 'Demo Engineer Two', card: 'Electrical qualification', due: 'Current', state: 'Current' }, { who: 'Demo Roofer One', card: 'CSCS card', due: 'Expired 3 days ago', state: 'Expired' }],
      waste: [{ what: 'Waste transfer note: bathroom strip-out', state: 'Filed' }, { what: 'Carrier licence copy: Example Skips Ltd', state: 'Filed' }],
      snags: [{ job: 'Kitchen tap replacement', what: 'Tap dripping again', state: 'Callback booked Thursday 09:00' }],
      log: [] }; },
    book: function () { return { v: 1,
      cards: [
        { client: 'Demo Client One', service: 'Full highlights', formula: 'Example Ash Brown 6 + 20 vol, 35 min', prefs: 'Prefers cooler tones', patch: 'Patch test 4 months ago', state: 'Up to date' },
        { client: 'Demo Client Two', service: 'Root colour', formula: 'Example Dark Blonde 7, 30 min', prefs: 'Sensitive scalp', patch: 'Patch test 13 months ago', state: 'Patch test due' },
        { client: 'Demo Client Three', service: 'Balayage', formula: 'Lightener + toner 9.1, 45 min', prefs: 'No fragrance products', patch: 'No patch test recorded', state: 'Patch test due' }
      ],
      forms: [{ client: 'Demo Client Four', form: 'Colour consultation', state: 'Sent, not returned' }, { client: 'Demo Client One', form: 'Colour consultation', state: 'Returned' }],
      processing: [{ time: '10:00', what: 'Demo Stylist One · colour applied', free: '10:15–10:45 processing: free for a cut' }, { time: '10:45', what: 'Demo Stylist One · rinse and finish', free: '' }],
      rooms: [{ room: 'Treatment room 1', time: 'Sat 11:00', who: 'Demo Therapist One · facial', state: 'Booked' }, { room: 'Treatment room 1', time: 'Sat 12:30', who: 'Free', state: 'Free' }, { room: 'Basin 2', time: 'Sat 11:00', who: 'Demo Stylist Two · wash', state: 'Booked' }],
      rebook: [{ client: 'Demo Client Five', due: 'Due a visit this week', consent: 'Agreed to texts', state: 'Invite ready' }, { client: 'Demo Client Six', due: 'Due a visit this week', consent: 'No marketing permission', state: 'Left out' }],
      stock: [{ item: 'Example Ash Brown 6', have: 2, min: 4 }, { item: 'Developer 20 vol', have: 5, min: 3 }, { item: 'Retail shampoo', have: 3, min: 6 }],
      stockOrder: null,
      pay: [{ who: 'Demo Stylist One', taken: 620, commission: 0.4, rent: 0 }, { who: 'Demo Stylist Two', taken: 480, commission: 0, rent: 150 }, { who: 'Demo Therapist One', taken: 350, commission: 0.35, rent: 0 }],
      vouchers: [{ code: 'Gift voucher · Demo Client Seven', left: '£35 left of £50' }, { code: 'Course · Demo Client Eight', left: '3 of 6 laser sessions left' }],
      hygiene: [{ what: 'Tool sterilisation log', state: 'Done today 09:00' }, { what: 'Council registration: ear piercing', state: 'Renewal due in 2 months' }],
      replies: [{ from: 'Demo Client Nine', msg: 'Can I move my Saturday colour to next week?', draft: 'Hello, yes. We have Tuesday at 14:00 or Thursday at 10:00 next week. Which suits you?', state: 'Draft' }],
      patients: [
        { name: 'Demo Patient A', appt: 'Initial physiotherapy assessment · Mon 09:00', prac: 'Demo Physio One', intake: 'Complete', state: 'Ready' },
        { name: 'Demo Patient B', appt: 'Dental hygiene visit · Mon 10:00', prac: 'Demo Hygienist One', intake: 'Medical history not returned', state: 'Chase form' },
        { name: 'Demo Patient C', appt: 'Aesthetics consultation · Tue 14:00', prac: 'Demo Practitioner One', intake: 'Complete', state: 'Ready' }
      ],
      notes: [{ patient: 'Demo Patient A', when: 'Last Monday', text: 'Assessment: lower back pain for 3 weeks. Plan: 6 sessions.', role: 'Practitioner only' }],
      recalls: [{ patient: 'Demo Patient B', what: 'Dental hygiene recall', due: 'Due next week', state: 'Reminder ready' }, { patient: 'Demo Patient A', what: 'Physio review', due: 'Due in 3 weeks', state: 'Scheduled' }, { patient: 'Demo Patient C', what: 'Aesthetics review', due: 'Due in 2 weeks', state: 'Scheduled' }],
      courses: [{ patient: 'Demo Patient A', plan: 'Physio course', left: '4 of 6 sessions left' }],
      aesth: [{ what: 'Age check', state: 'Done' }, { what: 'Consultation and cooling-off', state: 'Done' }, { what: 'Product batch and expiry', state: 'Batch EX-2041, expires Aug 2027' }, { what: 'Before and after photo consent', state: 'Signed' }],
      equip: [{ what: 'Autoclave daily test', state: 'Passed today 08:30' }, { what: 'Dental equipment service', state: 'Due in 5 weeks' }, { what: 'Emergency medicines check', state: 'Done this month' }],
      regs: [{ who: 'Demo Physio One', what: 'HCPC registration', due: 'Renewal due in 6 weeks' }, { who: 'Demo Hygienist One', what: 'GDC registration', due: 'Renewal due in 4 months' }, { who: 'Demo Practitioner One', what: 'Indemnity insurance', due: 'Renewal due in 3 weeks' }],
      invoices: [{ who: 'Demo Patient A', what: 'Course of 6 sessions', amount: 270, state: 'Paid' }, { who: 'Demo Patient C', what: 'Consultation', amount: 50, state: 'Due' }],
      incidents: [{ what: 'Complaint: appointment ran late', state: 'Manager reviewing' }],
      log: [] }; },
    care: function () { return { v: 1,
      visits: [
        { time: '08:30', client: 'Demo Client Two', carer: 'Demo Carer Two', len: '45 min', state: 'Checked in 08:28' },
        { time: '09:30', client: 'Demo Client Four', carer: 'Demo Carer One', len: '30 min', state: 'Due' },
        { time: '10:15', client: 'Demo Client Five', carer: 'Demo Carer Three', len: '60 min · double-up', state: 'Due' }
      ],
      plans: [{ person: 'Demo Resident One', plan: 'Repositioning every 2 hours, soft diet', review: 'Review due in 3 weeks' }, { person: 'Demo Client Two', plan: 'Morning visit: wash, dressing, breakfast', review: 'Review due in 2 months' }],
      meds: [
        { time: '08:00', person: 'Demo Resident One', med: 'Example tablet A', state: 'Given', by: 'Demo Carer One' },
        { time: '08:00', person: 'Demo Resident Two', med: 'Example tablet B', state: 'Refused', by: 'Demo Carer One' },
        { time: '12:00', person: 'Demo Resident One', med: 'Example tablet C', state: 'Due', by: '' }
      ],
      monitor: [{ person: 'Demo Resident One', what: 'Repositioning', due: 'Due 10:00', last: 'Last done 08:00 by Demo Carer One', state: 'Due' }, { person: 'Demo Resident Two', what: 'Fluid chart', due: '600ml so far today', last: 'Target 1,500ml', state: 'On track' }, { person: 'Demo Resident Three', what: 'Night check', due: 'Last check 05:30', last: 'Settled', state: 'Done' }],
      incidents: [{ what: 'Fall: Demo Resident Three', when: 'Yesterday 21:10', state: 'Manager review due' }],
      staff: [{ who: 'Demo Carer One', what: 'DBS check', due: 'Current' }, { who: 'Demo Carer Two', what: 'Medication training', due: 'Refresh due in 3 weeks' }, { who: 'Demo Carer Three', what: 'Supervision', due: 'Due next month' }],
      family: [{ person: 'Demo Resident One', to: 'Agreed family contact', text: 'Settled week, eating well.', state: 'Waiting for manager approval' }],
      billing: [{ who: 'Example Council', what: '42 home visit hours', amount: 924, state: 'Draft' }, { who: 'Demo Resident Two family', what: 'Care home fees, January', amount: 1150, state: 'Sent' }],
      premises: [{ what: 'Fire drill', state: 'Done last month' }, { what: 'Water temperature checks', state: 'Done this week' }],
      log: [] }; }
  };

  var V = {}, A = {};
  /* ---------- trades ---------- */
  V.diary = function (ui) { var S = ui.S; return head('Engineer and van diary', 'Arrival windows') + note('Jobs are assigned by location, skills and urgency. Emergency call-outs fit around planned work, and customers get an arrival window.') +
    (S.emergency ? '' : '<div class="idm-actions">' + btn('Emergency call-out: burst pipe', 'emergency', {}, true) + '</div>') +
    ['Mon', 'Tue'].map(function (d) { return head(d) + list(S.diary.filter(function (j) { return j.day === d; }).map(function (j) { return row({ act: 'job', data: { i: S.diary.indexOf(j) }, lead: j.time, title: j.job + (j.emergency ? ' · emergency' : ''), sub: j.where + ' · ' + j.eng + ' · arrival window ' + j.win, state: j.state, tone: j.emergency ? 'crit' : /Moved/.test(j.state) ? 't1' : '' }); })); }).join(''); };
  A.emergency = function (ui) { var S = ui.S; S.diary.push({ day: 'Mon', time: '10:15', job: 'Burst pipe', where: 'Example Close', eng: 'Demo Engineer One', win: '10:15–11:00', state: 'Fitted before the 11:00 job', emergency: true }); S.diary.sort(function (a, b) { return (a.day + a.time) > (b.day + b.time) ? 1 : -1; }); S.emergency = true; ui.render(); ui.toast('Emergency fitted in at 10:15'); };
  A.job = function (ui, d) { var j = ui.S.diary[Number(d.i)]; ui.sheet(j.job, '<p>' + esc(j.day) + ' ' + esc(j.time) + ' · ' + esc(j.where) + ' · ' + esc(j.eng) + '</p><div class="idm-actions">' + btn('Send arrival window to customer', 'sentwin', {}, true) + btn('Close', 'close') + '</div>'); };
  A.sentwin = function (ui) { ui.toast('Arrival window drafted in the demo. Nothing is sent.'); H.closeSheet(); };
  V.certs = function (ui) { var S = ui.S; return head('Certificates and renewals') + note('Certificates are stored against each property, copied to the customer, and landlords are reminded when the next gas safety check, EICR or boiler service is due.') +
    list(S.certs.map(function (c, i) { return row({ act: 'cert', data: { i: i }, lead: c.state === 'Due soon' ? 'Due' : 'OK', title: c.type, sub: c.prop + ' · ' + c.due + ' · ' + c.eng, state: c.state, tone: c.state === 'Due soon' ? 't1' : c.state === 'Renewed' ? 't2' : '' }); })) +
    head('Extra work approvals') + list(S.extras.map(function (x, i) { return row({ act: 'extra', data: { i: i }, lead: gbp(x.price), title: x.what, sub: x.job, state: x.state, tone: x.state === 'Approved' ? 't2' : 't1' }); })) +
    head('Snagging and callbacks') + list(S.snags.map(function (s) { return row({ lead: 'Snag', title: s.what, sub: s.job, state: s.state, tone: 't1' }); })); };
  A.cert = function (ui, d) { var c = ui.S.certs[Number(d.i)]; ui.sheet(c.type, '<p>' + esc(c.prop) + ' · ' + esc(c.due) + '</p><div class="idm-actions">' + (c.state !== 'Renewed' ? btn('Mark renewed and send copy', 'renewcert', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); };
  A.renewcert = function (ui, d) { var c = ui.S.certs[Number(d.i)]; c.state = 'Renewed'; c.due = 'Renewed today'; ui.render(); H.closeSheet(); };
  A.extra = function (ui, d) { var x = ui.S.extras[Number(d.i)]; ui.sheet('Extra work', '<p>' + esc(x.what) + ' · ' + gbp(x.price) + '</p><div class="idm-actions">' + (x.state !== 'Approved' ? btn('Customer approves', 'extraok', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); };
  A.extraok = function (ui, d) { ui.S.extras[Number(d.i)].state = 'Approved'; ui.render(); H.closeSheet(); };
  V.van = function (ui) { var S = ui.S, low = S.van.filter(function (v) { return v.have < v.min; }); return head('Van stock and materials', low.length + ' low') + note('Parts used on each job and merchant receipts are recorded, and a replenishment order is drafted when van stock is low.') +
    list(S.van.map(function (v, i) { return row({ act: 'vanitem', data: { i: i }, lead: String(v.have), title: v.item, sub: 'Minimum ' + v.min, state: v.have < v.min ? 'Low' : 'OK', tone: v.have < v.min ? 't1' : '' }); })) +
    (S.vanOrder ? '<div class="idm-actions">' + btn('Approve draft order', 'vanapprove', {}, true) + '</div>' : '<div class="idm-actions">' + btn('Draft replenishment order', 'vanorder', {}, low.length > 0) + '</div>') +
    head('Merchant receipts') + list(S.receipts.map(function (r) { return row({ lead: gbp(r.amount), title: r.what, sub: r.job }); })) + '<div class="idm-actions">' + btn('Add receipt photo', 'receipt') + '</div>'; };
  A.vanitem = function (ui, d) { var v = ui.S.van[Number(d.i)]; v.have = Math.max(0, v.have - 1); ui.S.vanOrder = null; ui.render(); };
  A.vanorder = function (ui) { ui.S.vanOrder = true; ui.toast('Replenishment order drafted'); ui.render(); };
  A.vanapprove = function (ui) { ui.S.vanOrder = null; ui.toast('Approved in the demo. Nothing is ordered.'); ui.render(); };
  A.receipt = function (ui) { ui.S.receipts.push({ what: 'Example Electrical Wholesale', amount: 42.1, job: 'Consumer unit replacement' }); ui.render(); };
  V.safety = function (ui) { var S = ui.S; return head('Site safety records') + note('Risk assessments, method statements, scaffold checks and working-at-height checks, with staff sign-offs.') +
    list(S.safety.map(function (s, i) { return row({ act: 'saf', data: { i: i }, lead: s.state === 'Due today' ? 'Due' : 'OK', title: s.what, state: s.state, tone: s.state === 'Due today' ? 't1' : '' }); })) +
    head('Staff qualifications') + list(S.quals.map(function (q) { return row({ lead: q.state === 'Expired' ? 'Stop' : 'OK', title: q.who, sub: q.card + ' · ' + q.due, state: q.state, tone: q.state === 'Expired' ? 'crit' : '' }); })) +
    head('Waste and subcontractors') + list(S.waste.map(function (w) { return row({ lead: 'Filed', title: w.what, state: w.state }); })); };
  A.saf = function (ui, d) { var s = ui.S.safety[Number(d.i)]; if (s.state === 'Due today') { s.state = 'Signed by Demo Roofer One'; ui.render(); } };

  /* ---------- salons ---------- */
  V.cards = function (ui) { var S = ui.S; return head('Colour and treatment cards') + note('Colour formulas, timings, preferences, sensitivities and patch tests are saved against each client so any stylist can repeat the work.') +
    list(S.cards.map(function (c, i) { return row({ act: 'card', data: { i: i }, lead: c.state === 'Patch test due' ? 'Test' : 'OK', title: c.client + ' · ' + c.service, sub: c.formula + ' · ' + c.prefs, state: c.state, tone: c.state === 'Patch test due' ? 't1' : '' }); })) +
    head('Consultation forms') + list(S.forms.map(function (f) { return row({ lead: 'Form', title: f.form, sub: f.client, state: f.state, tone: /not/.test(f.state) ? 't1' : 't2' }); })); };
  A.card = function (ui, d) { var c = ui.S.cards[Number(d.i)]; ui.sheet(c.client, '<p>' + esc(c.formula) + '</p><p>' + esc(c.patch) + '</p><div class="idm-actions">' + (c.state === 'Patch test due' ? btn('Record patch test today', 'patch', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); };
  A.patch = function (ui, d) { var c = ui.S.cards[Number(d.i)]; c.state = 'Up to date'; c.patch = 'Patch test today'; ui.render(); H.closeSheet(); };
  V.diaryplus = function (ui) { var S = ui.S; return head('Processing-time diary') + note('The stylist is only reserved for the active parts of a colour appointment, so processing time can be used for another client.') +
    list(S.processing.map(function (p) { return row({ lead: p.time, title: p.what, sub: p.free, tone: p.free ? 't1' : '' }); })) +
    head('Rooms and equipment') + note('Two therapists cannot be booked into the same treatment room, basin or piece of equipment.') +
    list(S.rooms.map(function (r) { return row({ lead: r.time.split(' ')[1], title: r.room, sub: r.who, state: r.state, tone: r.state === 'Free' ? 't1' : '' }); })) +
    head('Rebooking invites') + list(S.rebook.map(function (r, i) { return row({ act: 'rebook', data: { i: i }, lead: 'Due', title: r.client, sub: r.due + ' · ' + r.consent, state: r.state, tone: r.state === 'Left out' ? '' : r.state === 'Invite ready' ? 't1' : 't2' }); })); };
  A.rebook = function (ui, d) { var r = ui.S.rebook[Number(d.i)]; if (r.state === 'Invite ready') { r.state = 'Invite approved'; ui.render(); } else if (r.state === 'Left out') ui.toast('No marketing permission, so no invite is sent'); };
  V.salonstock = function (ui) { var S = ui.S, low = S.stock.filter(function (s) { return s.have < s.min; }); return head('Stock and retail', low.length + ' low') + note('Back-bar colour and retail products are tracked, sales are recorded at checkout, and supplier orders are drafted.') +
    list(S.stock.map(function (s, i) { return row({ act: 'sstock', data: { i: i }, lead: String(s.have), title: s.item, sub: 'Minimum ' + s.min + ' · tap to sell one', state: s.have < s.min ? 'Low' : 'OK', tone: s.have < s.min ? 't1' : '' }); })) +
    '<div class="idm-actions">' + btn(S.stockOrder ? 'Approve draft order' : 'Draft supplier order', S.stockOrder ? 'sapprove' : 'sorder', {}, low.length > 0) + '</div>' +
    head('Commission, chair rent and tips') + list(S.pay.map(function (p) { return row({ lead: gbp(p.taken), title: p.who, sub: p.rent ? 'Chair rent ' + gbp(p.rent) : Math.round(p.commission * 100) + '% commission', state: p.rent ? gbp(p.rent) + ' rent' : gbp(p.taken * p.commission) }); })) +
    head('Gift vouchers and courses') + list(S.vouchers.map(function (v) { return row({ lead: 'Left', title: v.code, state: v.left }); })) +
    head('Hygiene and council registration') + list(S.hygiene.map(function (h) { return row({ lead: 'Log', title: h.what, state: h.state }); })) +
    head('Reply drafts', 'AI drafts, staff approve') + list(S.replies.map(function (r, i) { return row({ act: 'reply', data: { i: i }, lead: 'Msg', title: r.from, sub: r.msg, state: r.state === 'Draft' ? 'Draft ready' : 'Approved', tone: r.state === 'Draft' ? 't1' : 't2' }); })); };
  A.sstock = function (ui, d) { var s = ui.S.stock[Number(d.i)]; s.have = Math.max(0, s.have - 1); ui.S.stockOrder = null; ui.render(); };
  A.sorder = function (ui) { ui.S.stockOrder = true; ui.render(); ui.toast('Supplier order drafted'); };
  A.sapprove = function (ui) { ui.S.stockOrder = null; ui.render(); ui.toast('Approved in the demo. Nothing is ordered.'); };
  A.reply = function (ui, d) { var r = ui.S.replies[Number(d.i)]; ui.sheet('Reply draft', '<p>' + esc(r.msg) + '</p><div class="idm-warn" style="background:rgba(95,211,168,.12);color:#EAF2EE"><b>AI draft for staff to approve</b><br>' + esc(r.draft) + '</div><div class="idm-actions">' + (r.state === 'Draft' ? btn('Approve reply', 'replyok', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); };
  A.replyok = function (ui, d) { ui.S.replies[Number(d.i)].state = 'Approved'; ui.render(); H.closeSheet(); ui.toast('Approved in the demo. Nothing is sent.'); };

  /* ---------- clinics ---------- */
  V.patients = function (ui) { var S = ui.S; return head('Practitioner diary and intake') + note('Initial assessments, follow-ups, dental check-ups and consultations are booked with the right practitioner, room and length. Medical history and consent forms go out before the appointment.') +
    list(S.patients.map(function (p, i) { return row({ act: 'patient', data: { i: i }, lead: p.appt.split(' · ')[1] || '', title: p.name, sub: p.appt.split(' · ')[0] + ' · ' + p.prac + ' · ' + p.intake, state: p.state, tone: p.state === 'Chase form' ? 't1' : 't2' }); })) +
    head('Courses') + list(S.courses.map(function (c) { return row({ lead: 'Plan', title: c.plan, sub: c.patient, state: c.left }); })); };
  A.patient = function (ui, d) { var p = ui.S.patients[Number(d.i)]; ui.sheet(p.name, '<p>' + esc(p.appt) + ' · ' + esc(p.prac) + '</p><p>' + esc(p.intake) + '</p><div class="idm-actions">' + (p.state === 'Chase form' ? btn('Send form reminder', 'chase', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); };
  A.chase = function (ui, d) { var p = ui.S.patients[Number(d.i)]; p.intake = 'Reminder drafted for approval'; ui.render(); H.closeSheet(); };
  V.notes = function (ui) { var S = ui.S; return head('Restricted treatment notes') + note('Practitioners write dated treatment notes and attach photos. Access is limited by role and every change is recorded.') +
    list(S.notes.map(function (n) { return row({ lead: 'Note', title: n.patient, sub: n.when + ' · ' + n.text, state: n.role }); })) +
    '<div class="idm-actions">' + btn('Add a treatment note', 'addnote', {}, true) + '</div>' +
    head('Recalls and follow-ups') + list(S.recalls.map(function (r, i) { return row({ act: 'recall', data: { i: i }, lead: 'Due', title: r.what, sub: r.patient + ' · ' + r.due, state: r.state, tone: r.state === 'Reminder ready' ? 't1' : '' }); })); };
  A.addnote = function (ui) { ui.sheet('Add a treatment note', H.field('Note', 'ntText', 'Session 2: pain reduced, home exercises reviewed.') + '<div class="idm-actions">' + btn('Save note', 'savenote', {}, true) + btn('Cancel', 'close') + '</div>'); };
  A.savenote = function (ui) { ui.S.notes.unshift({ patient: 'Demo Patient A', when: 'Today', text: H.val('ntText'), role: 'Practitioner only' }); ui.render(); H.closeSheet(); };
  A.recall = function (ui, d) { var r = ui.S.recalls[Number(d.i)]; if (r.state === 'Reminder ready') { r.state = 'Reminder approved'; ui.render(); } };
  V.clinic = function (ui) { var S = ui.S; return head('Aesthetics safety checks') + list(S.aesth.map(function (a) { return row({ lead: 'OK', title: a.what, state: a.state }); })) +
    head('Equipment and sterilisation') + list(S.equip.map(function (e) { return row({ lead: 'Log', title: e.what, state: e.state }); })) +
    head('Practitioner registrations') + list(S.regs.map(function (r) { return row({ lead: 'Due', title: r.what, sub: r.who, state: r.due, tone: /3 weeks|6 weeks/.test(r.due) ? 't1' : '' }); })) +
    head('Private invoices') + list(S.invoices.map(function (v) { return row({ lead: gbp(v.amount), title: v.who, sub: v.what, state: v.state, tone: v.state === 'Due' ? 't1' : 't2' }); })) +
    head('Incidents and complaints') + list(S.incidents.map(function (x, i) { return row({ act: 'incident', data: { i: i }, lead: 'Open', title: x.what, state: x.state, tone: x.state === 'Closed' ? 't2' : 't1' }); })) +
    note('This supports administration and records. It does not replace a dental or clinical system unless the clinic has checked it meets all of that system’s requirements.'); };
  A.incident = function (ui, d) { var x = ui.S.incidents[Number(d.i)]; if (x.state !== 'Closed') { x.state = 'Closed'; ui.render(); } };

  /* ---------- care ---------- */
  V.visits = function (ui) { var S = ui.S; return head('Home visits', 'Today') + note('Each carer’s round is planned with travel time. Carers check in and out on the phone, and the office is alerted when a visit is late or missed.') +
    list(S.visits.map(function (v, i) { return row({ act: 'visit', data: { i: i }, lead: v.time, title: v.client, sub: v.carer + ' · ' + v.len, state: v.state, tone: v.state === 'Missed' ? 'crit' : /Checked in/.test(v.state) ? 't2' : '' }); })) +
    head('Care plans') + list(S.plans.map(function (p) { return row({ lead: 'Plan', title: p.person, sub: p.plan, state: p.review }); })); };
  A.visit = function (ui, d) { var v = ui.S.visits[Number(d.i)]; ui.sheet(v.client, '<p>' + esc(v.time) + ' · ' + esc(v.carer) + ' · ' + esc(v.state) + '</p><div class="idm-actions">' + (!/Checked in|Checked out/.test(v.state) ? btn('Carer checks in', 'checkin', { i: d.i }, true) + btn('Flag as missed', 'missed', { i: d.i }) : /Checked in/.test(v.state) ? btn('Carer checks out', 'checkout', { i: d.i }, true) : '') + btn('Close', 'close') + '</div>'); };
  A.checkin = function (ui, d) { ui.S.visits[Number(d.i)].state = 'Checked in ' + H.nowHM(); ui.render(); H.closeSheet(); };
  A.checkout = function (ui, d) { ui.S.visits[Number(d.i)].state = 'Checked out ' + H.nowHM(); ui.render(); H.closeSheet(); };
  A.missed = function (ui, d) { ui.S.visits[Number(d.i)].state = 'Missed'; ui.render(); H.closeSheet(); ui.toast('Office alerted in the demo'); };
  V.meds = function (ui) { var S = ui.S; return head('Medication records') + note('Medicines due are shown, and given, refused or missed is recorded with the time and carer. Missed doses alert a manager.') +
    list(S.meds.map(function (m, i) { return row({ act: 'med', data: { i: i }, lead: m.time, title: m.person + ' · ' + m.med, sub: m.by ? 'Recorded by ' + m.by : 'Not yet recorded', state: m.state, tone: m.state === 'Missed' ? 'crit' : m.state === 'Given' ? 't2' : m.state === 'Refused' ? 't1' : '' }); })) +
    head('Care home monitoring') + list(S.monitor.map(function (m, i) { return row({ act: 'mon', data: { i: i }, lead: m.state, title: m.person + ' · ' + m.what, sub: m.due + ' · ' + m.last, state: m.state, tone: m.state === 'Due' ? 't1' : '' }); })); };
  A.med = function (ui, d) { var m = ui.S.meds[Number(d.i)]; ui.sheet(m.person, '<p>' + esc(m.med) + ' · ' + esc(m.time) + '</p><div class="idm-actions">' + btn('Given', 'medset', { i: d.i, s: 'Given' }, true) + btn('Refused', 'medset', { i: d.i, s: 'Refused' }) + btn('Missed', 'medset', { i: d.i, s: 'Missed' }) + btn('Close', 'close') + '</div>'); };
  A.medset = function (ui, d) { var m = ui.S.meds[Number(d.i)]; m.state = d.s; m.by = 'Demo Carer Two'; ui.render(); H.closeSheet(); if (d.s === 'Missed') ui.toast('Manager alerted to a missed dose'); };
  A.mon = function (ui, d) { var m = ui.S.monitor[Number(d.i)]; if (m.state === 'Due') { m.state = 'Done'; m.last = 'Done ' + H.nowHM() + ' by Demo Carer One'; ui.render(); } };
  V.caremore = function (ui) { var S = ui.S; return head('Incidents and safeguarding') + list(S.incidents.map(function (x, i) { return row({ act: 'cinc', data: { i: i }, lead: 'Fall', title: x.what, sub: x.when, state: x.state, tone: x.state === 'Closed' ? 't2' : 't1' }); })) +
    head('Training and staff files') + list(S.staff.map(function (s) { return row({ lead: 'File', title: s.who, sub: s.what, state: s.due, tone: /3 weeks/.test(s.due) ? 't1' : '' }); })) +
    head('Family updates') + list(S.family.map(function (f, i) { return row({ act: 'family', data: { i: i }, lead: 'Family', title: f.person, sub: 'To ' + f.to.toLowerCase() + ' · ' + f.text, state: f.state, tone: f.state === 'Shared' ? 't2' : 't1' }); })) +
    head('Council and private billing') + list(S.billing.map(function (b) { return row({ lead: gbp(b.amount), title: b.who, sub: b.what, state: b.state }); })) +
    head('Premises checks') + list(S.premises.map(function (p) { return row({ lead: 'Done', title: p.what, state: p.state }); })) +
    '<div class="idm-actions">' + btn('Inspection pack', 'pack', {}, true) + '</div>' + note('Records help staff and managers do their jobs. Clinical and safeguarding decisions stay with people.'); };
  A.cinc = function (ui, d) { var x = ui.S.incidents[Number(d.i)]; if (x.state !== 'Closed') { x.state = 'Closed'; ui.render(); } };
  A.family = function (ui, d) { var f = ui.S.family[Number(d.i)]; if (f.state !== 'Shared') { f.state = 'Shared'; ui.render(); } };
  A.pack = function (ui) { var S = ui.S; ui.sheet('Inspection pack', note('An audit-trailed set of records for a chosen person, ready for an inspector.') + list([row({ lead: 'Plan', title: 'Care plan', sub: S.plans[0].person }), row({ lead: 'Meds', title: 'Medication records', sub: S.meds.length + ' entries' }), row({ lead: 'Notes', title: 'Daily notes and monitoring' }), row({ lead: 'Incidents', title: 'Incident log', sub: S.incidents.length + ' entry' })]) + '<div class="idm-actions">' + btn('Close', 'close') + '</div>'); };

  var sets = {
    trades: [['diary', 'Engineer diary'], ['certs', 'Certificates'], ['van', 'Van stock'], ['safety', 'Site safety']],
    salons: [['cards', 'Client cards'], ['diaryplus', 'Diary & rooms'], ['salonstock', 'Stock & pay']],
    clinics: [['patients', 'Patients & forms'], ['notes', 'Notes & recalls'], ['clinic', 'Clinic checks']],
    care: [['visits', 'Home visits'], ['meds', 'Medication'], ['caremore', 'Care records']]
  };
  var which = kind === 'book' ? (/[?&]industry=clinics/.test(location.search) || /clinics/.test(document.referrer) ? 'clinics' : 'salons') : kind;
  var tabs = sets[which];
  var priceBtn = tabsEl.querySelector('[data-t="price"]');
  tabs.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.dataset.t = 'x-' + t[0]; b.textContent = t[1]; b.className = 'hs-extra-tab'; if (priceBtn) tabsEl.insertBefore(b, priceBtn); else tabsEl.appendChild(b); });
  var ui = new H.UI(document.createElement('div'), 'hsExtra_' + which + '_v1', seeds[kind]);
  ui.def = { views: V, actions: A };
  ui.render = function () { if (active) { app.innerHTML = V[active](ui); ui.save(); } };
  var active = null;
  function show(id) {
    active = id;
    Array.prototype.forEach.call(tabsEl.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.dataset.t === 'x-' + id); });
    app.classList.add('ip-demo', 'hs-extra');
    app.innerHTML = V[id](ui);
    ui.save();
  }
  function hide() { if (active) { active = null; app.classList.remove('ip-demo', 'hs-extra'); } }
  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('hs-extra-tab')) { show(b.dataset.t.slice(2)); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }
    else hide();
  });
  app.addEventListener('click', function (e) { if (!active) return; var b = e.target.closest('[data-act]'); if (!b) return; var fn = A[b.dataset.act]; if (fn) { fn(ui, b.dataset, b); if (active && !document.getElementById('idmSheet').classList.contains('show')) show(active); else if (active) { app.innerHTML = V[active](ui); } } });
  var reset = document.getElementById('reset');
  if (reset) reset.addEventListener('click', function () { try { localStorage.removeItem('hsExtra_' + which + '_v1'); } catch (e) {} ui.S = seeds[kind](); hide(); });
  document.addEventListener('click', function (e) {
    // sheet actions re-render the extra tab
    var b = e.target.closest('#idmSheet [data-act]'); if (!b || !active) return;
    setTimeout(function () { if (active) app.innerHTML = V[active](ui); }, 0);
  });
  window.__hsExtra = { show: show, ui: ui, which: which };
})();
