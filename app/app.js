// Higgs Systems app demo. Everything here is demo data, clearly labelled. Nothing is sent anywhere.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY = 'hubDemoFic1';
let CAT, S = Object.assign({ind:'trades', tab:'today', plan:'team', agents:{}, done:{}, chat:[], conn:{}, trust:{}, declined:{}, offer:null}, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

// Demo businesses (made up, labelled Demo)
const BIZ = {trades:'Bramblewick Heating & Plumbing', salons:'Quillmere Studio', accountants:'Pellworth & Co Accountants', construction:'Thornbeck Build Ltd', cleaning:'Lumenfold Cleaning', transport:'Driftlane Removals', lettings:'Fenlark Lettings', estate:'Mossbarrow Estate Agents', clinics:'Nimbry Physio', gyms:'Cinderloft Fitness', pets:'Puddlewick Kennels', food:'The Lanternwick Café', hotels:'Fernhollow House', pubs:'The Hollin Gate', restaurants:'The Marlpit Kitchen', takeaways:'Copperlane Kitchen', shops:'Spindle & Bracken Makers', law:'Quenby Legal', care:'Alderfen House Care', childrens:'Pebblewick House', nurseries:'Dapplefern Nursery', tutors:'Lantern Mile School', events:'The Glasswick Venue', charities:'Northmere Community Pantry'};

// Hand-written approval cards for the three lead demos. Others are built from the catalog.
const CARDS = {
  trades:[['Job Completion Invoicer','Invoice Mrs Whitaker £340','Boiler repair finished today. Quote £290 plus £50 for the extra valve you noted. Send invoice INV-1043 with your bank details?'],
          ['Quote Chaser','Follow up the bathroom quote','Corin Halden has not replied to the £4,200 bathroom quote sent 3 days ago. Send a friendly follow-up?'],
          ['Annual Service Reminder','6 boiler services due in January','Send each customer a booking link with your free slots in weeks 1 and 2?'],
          ['Callback & Snagging','Kitchen tap leaking again','Mr Vellacott says the tap you fitted on 12 Nov is dripping. Offer Thursday 9am as a no-charge callback?']],
  salons:[['Deposit & No-Show','Elowen R. missed her 2pm colour','Your terms say the £20 deposit is kept for no-shows. Keep it and send a polite rebook message?'],
          ['Waitlist Filler','Saturday 11am is free','Nia B. is top of the waitlist for a Saturday cut. Offer her the slot for 30 minutes before trying the next person?'],
          ['Patch Test Tracker','3 patch tests out of date','Three colour clients next week have a patch test over 12 months old. Book a test for each?'],
          ['Rebooking Nudge','14 clients are due a rebook','They usually visit every 6 weeks. Send the rebook message to the 14 who said yes to texts?']],
  accountants:[['Records Chaser','11 clients still owe bank statements','Self assessment deadline is 31 Jan. Send reminder 2 of 3 with their upload link?'],
          ['CIS Client Returns','CIS300 for Thornbeck Build is ready','4 subcontractors, £1,860 deducted, all verified. Due 19 Dec. Check the figures before you file?'],
          ['AML Review Reminder','5 CDD refreshes due','Five long-standing clients need updated ID. Send the refresh request?'],
          ['Fee Billing','December fee invoices ready','38 monthly clients, £6,410 in total. Send them all on 1 Dec as usual?']],
  hotels:[['Guest Bills & Deposits','Deposit reminder for Guest Seven','Guest Seven has not paid the £70.00 deposit for Room 4 from Tuesday. Send a reminder?'],
          ['Housekeeping Board','Room 3 needs a supervisor check','Room 3 was cleaned at 11:20. Mark it ready once the supervisor has checked it?'],
          ['Room Check Log','Garden Suite check found a fault','The Garden Suite check found a dripping shower. Log a repair and keep the room out of sale until it is fixed?']],
  pubs:[['Order Checker','6 kegs of Example Lager flagged','Example Drinks Co order is 6 kegs, usually 2. Ask the manager for a reason before it is approved?'],
        ['Weekly Pay','Weekly pay ready for approval','Weekly pay for 9 staff is drafted from clocked hours. It needs two approvals before export.'],
        ['Rota & Sick Cover','Cover found for Saturday night','Demo Staff One is off sick on Saturday. Demo Staff Two is free and trained on the bar. Offer the shift?']],
  restaurants:[['Table Bookings & Deposits','Party of 8 on Saturday','A party of 8 asked for Saturday at 19:30. Two tables can be joined. Ask for the £40 deposit?'],
               ['Allergen Matrix','Recipe change needs an allergen check','The soup recipe now uses a different stock. Check the allergen matrix before the menu is printed?'],
               ['Food Safety Log','Fridge temperature out of range','Fridge 2 read 9°C at opening. Record the corrective action before the check is closed?']],
  takeaways:[['Delivery App Menu Sync','Lamb bhuna sold out','Lamb bhuna is sold out tonight. Mark it sold out on the ordering page and delivery apps?'],
             ['Supplier Reorder','Chicken running low','Chicken is below the minimum after tonight\'s orders. Draft the supplier order?'],
             ['Food Safety Log','Closing check not done','Last night\'s closing check was not signed off. Ask the closing manager to complete it?']],
};
const FEED = {
  trades:[['In','Inbox sorted 23 emails: 4 new leads, 2 supplier invoices, 9 spam.'],['£','Money matched 3 payments to invoices. £1,120 came in yesterday.'],['Di','Diary sent tomorrow\'s 4 job reminders with your arrival window.'],['Ad','Admin: your Gas Safe card renews in 41 days. Reminder set.']],
  salons:[['In','Inbox turned 7 messages into bookings.'],['Di','Diary sent 22 appointment reminders. 2 people moved their slot.'],['Re','Reviews asked all 9 clients from yesterday for a Google review. 3 left one.'],['St','Stock: Wella 7/1 is running low. Draft order ready.']],
  accountants:[['In','Inbox filed 41 client emails into the right client folders.'],['Re','Records Chaser logged 6 bank statements that arrived overnight.'],['DD','Deadline Diary: ' + Math.ceil((new Date(new Date().getFullYear() + (new Date().getMonth() > 0 ? 1 : 0), 0, 31) - new Date()) / 864e5) + ' days to 31 Jan. 19 returns not started.'],['£','Money: 3 fee invoices are 14+ days late. Chasers drafted.']],
  hotels:[['Di','Bookings added 3 new stays and warned about 1 clash before it was saved.'],['Hk','Housekeeping turned 6 departures into cleaning jobs. 4 rooms are ready.'],['Ch','Room checks logged every room today. 1 fault went to repairs.'],['£','Bills matched 5 deposits to bookings.']],
  pubs:[['St','Stock take found a 1 keg difference on Example Pale Ale.'],['Or','Order checker flagged 1 unusually large order for a manager.'],['Ro','Rota found cover for Saturday night.'],['Li','Licences: the premises licence summary is due for its annual check.']],
  restaurants:[['Di','Table bookings took 14 bookings and filled 2 from the waiting list.'],['Al','Allergens: 1 recipe change is waiting for your check.'],['Fs','Food safety: opening checks done, 1 fridge out of range.'],['Re','Reviews drafted replies to 3 new reviews for approval.']],
  takeaways:[['Or','Orders took 38 orders tonight across collection and delivery.'],['Pk','Packing checks caught 2 missing items before the bags left.'],['Dr','Drivers finished 4 runs, all bags handed over.'],['St','Stock marked lamb bhuna sold out on the ordering page.']],
};
// What the owner sees when they tap View: the real thing that will be sent.
const PREVIEW = {
  'trades:0':{type:'doc', d:{kind:'Invoice', no:'INV-1043', ref:'Job 2291 · boiler repair', cust:'consumer', place:'home', to:['Mrs Q. Whitaker','9 Example Lane','Exampleton ZZ99 9ZZ'], lines:[['Labour: boiler repair, replace diverter valve',3,60],['Diverter valve (Worcester 87161429830)',1,110],['Pressure relief valve (extra, agreed on site)',1,50]], vat:false, terms:'Payment due within 14 days. Parts carry the maker\'s warranty; our labour is guaranteed for 12 months.'}},
  'trades:1':{type:'msg', ch:'Email', to:'Corin Halden', attach:{kind:'Quote', no:'Q-0312', ref:'Bathroom refit', cust:'consumer', place:'home', to:['Corin Halden','41 Sample Close','Exampleton ZZ99 9ZZ'], lines:[['Strip out existing bathroom and remove waste',1,650],['Supply and fit bath, basin, WC and taps (client-chosen range)',1,2350],['Thermostatic shower and screen',1,780],['Tiling: walls and floor, 18 m²',1,420]], vat:false, back:3, terms:'Quote valid for 30 days. Price includes the labour and materials listed.'}, subject:'Your bathroom quote', body:'Hi Corin,\n\nJust checking you got the quote for your bathroom (£4,200, sent on Friday). Happy to answer any questions or change anything.\n\nWe can start from 13 January if that suits.\n\nThanks,\nIvo\nBramblewick Heating & Plumbing'},
  'trades:2':{type:'list', marketing:true, intro:'These 6 customers get a text with your free slots:', rows:[['Mrs Harrow','Last service 9 Jan 2026'],['K. Fenlow','Last service 12 Jan 2026'],['J. Quill','Last service 15 Jan 2026'],['P. Lumen','Last service 18 Jan 2026'],['R. Dapple','Last service 20 Jan 2026'],['S. Pellworth','Last service 24 Jan 2026']], msg:{ch:'Text', body:'Hi [name], your boiler service is due in January. Pick a slot here: [booking link]. Bramblewick Heating & Plumbing'}},
  'trades:3':{type:'msg', ch:'Text', to:'Mr Vellacott', body:'Hi Mr Vellacott, sorry the tap is dripping. We will fix it free of charge. Can we come Thursday at 9am? Reply YES or suggest another time. Ivo, Bramblewick Heating'},
  'salons:0':{type:'msg', ch:'Text', to:'Elowen R.', body:'Hi Elowen, we missed you at 2pm today. As in our booking terms, the £20 deposit covers the missed slot. We would love to see you again: book here [link]. Quillmere Studio'},
  'salons:1':{type:'msg', ch:'Text', to:'Nia B.', body:'Hi Nia, a Saturday 11am cut has come free. Want it? Reply YES in the next 30 minutes and it is yours. Quillmere Studio'},
  'salons:2':{type:'list', intro:'Last patch test for these clients:', rows:[['Tamsin M.','Last test 2 Oct 2025'],['Isolde T.','Last test 14 Nov 2025'],['Tobin F.','No test on record']], msg:{ch:'Text', body:'Hi [name], before your colour on [date] we need a quick patch test (5 minutes). Pick a time: [link]. Quillmere Studio'}},
  'salons:3':{type:'list', marketing:true, intro:'Clients due a visit:', rows:[['Sable N.','Last visit 6 weeks ago'],['Orla V.','7 weeks ago'],['Perrin U.','6 weeks ago'],['Sienna P.','8 weeks ago'],['Liora N.','6 weeks ago']], more:9, msg:{ch:'Text', body:'Hi [name], it has been 6 weeks since your last visit. Book your next one here: [link]. Quillmere Studio'}},
  'accountants:0':{type:'list', intro:'Still missing bank statements (reminder 2 of 3):', rows:[['B. Harrow','Apr-Jul statements'],['Bracken Florists','Full year'],['L. Marlow','Sep-Mar statements'],['K. Whitaker','Full year'],['T. Selwyn','Jan-Mar statements']], more:6, msg:{ch:'Email', subject:'Bank statements for your tax return', body:'Hi [name],\n\nWe still need [missing items] to finish your tax return before 31 January. Upload them here: [secure link].\n\nThanks,\nPellworth & Co'}},
  'accountants:1':{type:'table', title:'CIS300 · Thornbeck Build Ltd · month to 5 Dec', head:['Subcontractor','Rate','Gross','Materials','Deducted'], rows:[['A. Quenby Plastering','20%','£3,600','£400','£640'],['K. Voss Electrical','20%','£2,900','£500','£480'],['M. Calder Roofing','20%','£2,450','£250','£440'],['J. Pell Groundworks','30%','£1,000','£0','£300']], total:['Total','','£9,950','£1,150','£1,860'], note:'All 4 verified with HMRC. You file the return; the agent then sends each subcontractor their statement.'},
  'accountants:2':{type:'list', intro:'Client due diligence (ID) older than 3 years:', rows:[['Bracken Florists','Last check 2022'],['B. Harrow','Last check 2021'],['Wispwell Lettings','Last check 2022'],['T. Selwyn','Last check 2022'],['R. Vellacott','Last check 2021']], msg:{ch:'Email', subject:'Quick ID update', body:'Hi [name],\n\nThe law asks us to update your ID details from time to time. Please upload photo ID and a recent proof of address here: [secure link]. It takes 2 minutes.\n\nThanks,\nPellworth & Co'}},
  'accountants:3':{type:'list', sample:{kind:'Invoice', no:'CC-2512-014', ref:'Monthly fee · December 2026', cust:'business', to:['Bracken Florists Ltd','12 Demo Street','Exampleton ZZ99 9ZZ'], lines:[['Monthly bookkeeping and VAT returns',1,150]], vat:true, terms:'Collected by Direct Debit on the due date. You do not need to do anything.', dd:true}, intro:'38 fee invoices, £6,410 in total. First 5:', rows:[['Bracken Florists','£180'],['Wispwell Lettings','£240'],['B. Harrow','£95'],['Thornbeck Build','£320'],['L. Marlow','£85']], more:33}
};
// Business details: everything the law needs on an invoice or quote. Filled once at setup.
const BIZDEF = {
  trades:{type:'sole', legal:'Ivo Bramblewick', trading:'Bramblewick Heating & Plumbing', addr:'14 Demo Road, Exampleton ZZ99 9ZZ', phone:'07700 900123', email:'hello@bramblewick.example', vat:false, vatNo:'', companyNo:'', regOffice:'', terms:14, sort:'12-34-56', acct:'12347890'},
  salons:{type:'sole', legal:'Elowen Quill', trading:'Quillmere Studio', addr:'3 Sample Street, Exampleton ZZ99 9ZZ', phone:'07700 900456', email:'hello@quillmere.example', vat:false, vatNo:'', companyNo:'', regOffice:'', terms:7, sort:'12-34-56', acct:'12341234'},
  accountants:{type:'ltd', legal:'Pellworth & Co Accountants Ltd', trading:'Pellworth & Co Accountants', addr:'2 Placeholder Street, Exampleton ZZ99 9ZZ', phone:'01632 960123', email:'office@pellworth.example', vat:true, vatNo:'GB 123 4567 89', companyNo:'12345678', regOffice:'2 Placeholder Street, Exampleton ZZ99 9ZZ', terms:14, sort:'12-34-56', acct:'12345678'}
};
function bizOf(){
  S.bizd = S.bizd || {};
  if (!S.bizd[S.ind]) S.bizd[S.ind] = Object.assign({}, BIZDEF[S.ind] || {type:'sole', legal:'', trading:BIZ[S.ind] || '', addr:'', phone:'', email:'', vat:false, vatNo:'', companyNo:'', regOffice:'', terms:14, sort:'', acct:''});
  return S.bizd[S.ind];
}
function bizProblems(b){
  const p = [];
  if (!b.legal) p.push(b.type === 'ltd' ? 'company name' : 'your full name');
  if (!b.trading) p.push('business name');
  if (!b.addr) p.push('business address');
  if (!/.+@.+\..+/.test(b.email || '')) p.push('email');
  if (b.type === 'ltd' && !/^(\d{8}|[A-Z]{2}\d{6})$/i.test((b.companyNo || '').replace(/\s/g, ''))) p.push('company number (8 characters)');
  if (b.type === 'ltd' && !b.regOffice) p.push('registered office address');
  if (b.vat && !/^GB\s?\d{3}\s?\d{4}\s?\d{2}$/i.test(b.vatNo || '')) p.push('VAT number (GB and 9 digits)');
  if (!/^\d{2}-?\d{2}-?\d{2}$/.test(b.sort || '') || !/^\d{8}$/.test(b.acct || '')) p.push('sort code and 8-digit account number');
  return p;
}
const mark = () => (S.brand||{}).logo ? `<img class="plogo" src="${S.brand.logo}" alt="">` : `<span class="mono">${initials(bizOf().trading || BIZ[S.ind])}</span>`;
// Statutory wording: Consumer Contracts Regulations 2013, Schedule 3 (Part A information, Part B model form), adapted for services.
const CANCEL_INFO = b => `<b>Right to cancel</b><p>You have the right to cancel this contract within 14 days without giving any reason. The cancellation period will expire after 14 days from the day of the conclusion of the contract.</p><p>To exercise the right to cancel, you must inform us (${esc(b.legal)}${b.type === 'ltd' ? '' : ' trading as ' + esc(b.trading)}, ${esc(b.addr)}, ${esc(b.phone)}, ${esc(b.email)}) of your decision to cancel this contract by a clear statement (e.g. a letter sent by post, fax or email). You may use the attached model cancellation form, but it is not obligatory.</p><p>To meet the cancellation deadline, it is sufficient for you to send your communication concerning your exercise of the right to cancel before the cancellation period has expired.</p><b>Effects of cancellation</b><p>If you cancel this contract, we will reimburse to you all payments received from you. We will make the reimbursement without undue delay, and not later than 14 days after the day on which we are informed about your decision to cancel this contract. We will make the reimbursement using the same means of payment as you used for the initial transaction, unless you have expressly agreed otherwise; in any event, you will not incur any fees as a result of the reimbursement.</p><p>If you requested us to begin the performance of services during the cancellation period, you shall pay us an amount which is in proportion to what has been performed until you have communicated us your cancellation from this contract, in comparison with the full coverage of the contract.</p>`;
const CANCEL_FORM = b => `<b>Model cancellation form</b><p>(Complete and return this form only if you wish to cancel the contract)</p><p>To ${esc(b.legal)}${b.type === 'ltd' ? '' : ' trading as ' + esc(b.trading)}, ${esc(b.addr)}, ${esc(b.email)}:</p><p>I/We [*] hereby give notice that I/We [*] cancel my/our [*] contract for the supply of the following service [*],</p><p>Ordered on [*]/received on [*],<br>Name of consumer(s),<br>Address of consumer(s),<br>Signature of consumer(s) (only if this form is notified on paper),<br>Date</p><p>[*] Delete as appropriate.</p>`;
// One template for every invoice, quote and statement: same look, every legal detail.
function docHTML(d){
  const b = bizOf(), m = n => '£' + n.toLocaleString('en-GB',{minimumFractionDigits:2, maximumFractionDigits:2});
  const vatOn = !!b.vat, sub = d.lines.reduce((t,l) => t + l[1]*l[2], 0), vat = vatOn ? Math.round(sub * 20) / 100 : 0;
  const today = new Date(Date.now() - (d.back || 0) * 864e5), fmt = x => x.toLocaleDateString('en-GB',{day:'numeric', month:'short', year:'numeric'});
  const later = n => fmt(new Date(today.getTime() + n*864e5)), terms = +b.terms || 14;
  const quote = d.kind === 'Quote', B = S.brand || {}, own = B.mode === 'theirs' && B[d.kind.toLowerCase()];
  const biz2b = d.cust === 'business', offp = !biz2b && d.place !== 'premises';
  const who = b.type === 'ltd' ? esc(b.legal) : `${esc(b.legal)} trading as ${esc(b.trading)}`;
  const head = vatOn ? '<th>Description</th><th>Qty</th><th>Unit ex VAT</th><th>VAT</th><th>Net</th>' : '<th>Description</th><th>Qty</th><th>Price</th><th>Amount</th>';
  const row = l => `<tr><td data-ed>${esc(l[0])}</td><td>${l[1]}</td><td>${m(l[2])}</td>${vatOn ? '<td>20%</td>' : ''}<td>${m(l[1]*l[2])}</td></tr>`;
  const legal = [who, b.type === 'ltd' ? `Registered in ${esc(b.regCountry || 'England and Wales')}, company no. ${esc(b.companyNo)}. Registered office: ${esc(b.regOffice)}` : '', vatOn ? `VAT reg. no. ${esc(b.vatNo)}` : ''].filter(Boolean).join(' · ');
  const late = biz2b && !quote ? `<p class="pterms">If payment is late, we may claim statutory interest and fixed-sum compensation under the Late Payment of Commercial Debts (Interest) Act 1998.</p>` : '';
  const qterms = quote ? (biz2b ? ' Business customer: no cancellation period applies.' : offp ? ' You have a legal right to cancel within 14 days. The cancellation information and form are attached.' : '') : ` Payment due within ${terms} days.`;
  return `${own ? `<p class="ownline">Your own ${d.kind.toLowerCase()} layout</p>` : ''}<div class="paper" style="--bc:${B.color || '#2b3330'}"><div class="pt"><div class="pfrom">${mark()}<div><b>${esc(b.trading)}</b><small>${esc(b.addr)}<br>${esc(b.phone)}<br>${esc(b.email)}</small></div></div>
    <div class="pkind"><b>${vatOn && !quote ? 'VAT invoice' : d.kind}</b><small>${esc(d.no)}</small></div></div>
    <div class="pmeta"><div><small>${quote ? 'For' : 'Bill to'} (${biz2b ? 'business' : 'consumer'})</small><b>${esc(d.to[0])}</b>${d.to.slice(1).map(l => `<span>${esc(l)}</span>`).join('')}</div>
    <div class="pdates"><span><small>${quote ? 'Quote date' : 'Invoice date'}</small>${fmt(today)}</span>${quote ? '' : `<span><small>Date of supply</small>${fmt(today)}</span>`}<span><small>${quote ? 'Valid until' : 'Due'}</small>${later(quote ? 30 : terms)}</span><span><small>Reference</small>${esc(d.ref)}</span></div></div>
    <table class="pl ${vatOn ? 'v' : ''}"><tr>${head}</tr>${d.lines.map(row).join('')}</table>
    <div class="ptot"><div><span>${vatOn ? 'Total net' : 'Subtotal'}</span><span>${m(sub)}</span></div><div><span>${vatOn ? 'VAT at 20%' : 'VAT'}</span><span>${vatOn ? m(vat) : 'Not VAT registered'}</span></div><div class="grand"><span>${quote ? 'Total' : 'Total due'}${vatOn ? ' inc VAT' : ''}</span><span>${m(sub + vat)}</span></div></div>
    <div class="pfoot">${quote ? `${offp ? `<p class="tick">&#9744; I ask you to start this work within my 14-day cancellation period. I understand I can still cancel. If I cancel after work starts, I must pay a proportionate part of the full price for the work done up to then. If the work is fully done within the 14 days, I lose my right to cancel.</p><small>Leave the box empty and the work starts after the 14 days. We confirm your choice by email.</small>` : ''}<span class="pbtn">Accept this quote</span>` : d.dd ? `<small>Paid by Direct Debit on ${later(terms)}. No action needed.</small>` : `<span class="pbtn">Pay ${m(sub + vat)} now</span><small>Or bank transfer to ${esc(b.legal)}. Sort code ${esc(b.sort)}, account ${esc(b.acct)}. Please use ${esc(d.no)} as the reference.</small>`}</div>
    <p class="pterms">${esc(d.terms)}${qterms}</p>${late}
    <p class="plegal">${legal}</p></div>
    ${quote && offp ? `<details class="att2"><summary>Attached: Cancellation information</summary>${CANCEL_INFO(b)}</details><details class="att2"><summary>Attached: Model cancellation form</summary>${CANCEL_FORM(b)}</details>` : ''}`;
}

// Marketing permission records (PECR reg 22). Service messages (invoices, booking confirmations) need none.
const CONSENT = {
  'Mrs Harrow':['consent','Ticked "yes, send me offers" on the booking form, 3 Mar 2026'],
  'R. Dapple':['optout','Replied STOP to a text, 2 Dec 2026'],
  'S. Pellworth':['service','Booking texts only. Never gave marketing permission'],
  'Sable N.':['consent','Said yes at the desk, recorded by Elowen, 12 Jun 2026'],
  'Sienna P.':['optout','Asked by email to stop, 30 Nov 2026'],
  'Liora N.':['service','Booking texts only. Never gave marketing permission'],
  'K. Fenlow':['soft','Booked a service in Jan 2026. Opt-out offered on the booking form and in every message'],
  'J. Quill':['soft','Booked a service in Jan 2026. Opt-out offered on the booking form and in every message'],
  'P. Lumen':['soft','Booked a service in Jan 2026. Opt-out offered on the booking form and in every message'],
  'Orla V.':['soft','Client since 2024. Opt-out offered at booking and in every message'],
  'Perrin U.':['soft','Client since 2025. Opt-out offered at booking and in every message']
};
const BASIS = {consent:['Yes: gave permission','ok'], soft:['Yes: past customer, opt-out offered','ok'], service:['Left out: no marketing permission','no'], optout:['Left out: asked to stop','no']};
function consentOf(name){
  S.cons = S.cons || {};
  return S.cons[S.ind + ':' + name] || CONSENT[name] || ['service','No marketing permission recorded yet. If you offered an opt-out when you took their details, record it below'];
}
const canMarket = c => c[0] === 'consent' || c[0] === 'soft';
const withStop = (body, ch) => ch === 'Email' ? (/unsubscribe/i.test(body) ? body : body + ' Don’t want these emails? Unsubscribe: [link]') : /reply stop/i.test(body) ? body : body + ' Reply STOP to opt out.';
function consentContacts(){
  const names = new Set();
  Object.entries(PREVIEW).forEach(([k,p]) => { if (k.startsWith(S.ind + ':') && p.marketing) p.rows.forEach(r => names.add(r[0])); });
  return [...names];
}
function openConsent(){
  const list = consentContacts();
  $('#sheetTitle').textContent = 'Customers and marketing permission';
  $('#sheetBody').innerHTML = `<div class="doc"><b>How this works</b><ul class="rules"><li>Invoices, booking confirmations and reminders about a job they booked are service messages. They always go.</li><li>Offers, rebooking nudges, service reminders that sell and review requests are marketing. They only go to customers marked Yes.</li><li>Every marketing message says "Reply STOP". A STOP reply is recorded here at once, and every agent obeys it.</li></ul></div>` +
    (list.length ? list.map(n => { const c = consentOf(n), w = BASIS[c[0]];
      return `<div class="card crow"><div><b>${esc(n)}</b><span class="cb ${w[1]}">${w[0]}</span><small>${esc(c[1])}</small></div>
        ${c[0] === 'optout' ? `<button class="b sec" data-cons="${esc(n)}" data-to="consent">They asked to rejoin</button>` : c[0] === 'service' ? `<button class="b sec" data-cons="${esc(n)}" data-to="soft">I offered an opt-out</button>` : `<button class="b sec" data-cons="${esc(n)}" data-to="optout">Record STOP</button>`}</div>`; }).join('')
    : `<div class="empty"><b>No marketing lists in this example</b>The worked example is in Trades and Salons.</div>`) +
    `<p class="note">Records are kept with the date and how permission was given, so you can prove it if asked (UK GDPR and PECR).</p>`;
  $('#sheet').classList.add('open');
}
// Business details step: what UK law requires on invoices and quotes.
function bizStep(i, done){
  const b = bizOf(), probs = bizProblems(b);
  if (done && !probs.length) return `<div class="card step ok"><div class="sbar"><span class="num">&#10003;</span><b>Business details for invoices</b></div>
    <p>${b.type === 'ltd' ? esc(b.legal) + ', company no. ' + esc(b.companyNo) : esc(b.legal) + ' trading as ' + esc(b.trading)}${b.vat ? ' · VAT ' + esc(b.vatNo) : ' · not VAT registered'} · pay within ${+b.terms || 14} days</p>
    <button class="b sec" data-bchange="1">Change</button></div>`;
  const f = (k, label, ph, type) => `<label class="fld"><span>${label}</span><input data-bf="${k}" value="${esc(b[k] || '')}" placeholder="${ph || ''}" ${type ? `inputmode="${type}"` : ''} autocomplete="off"></label>`;
  return `<div class="card step"><div class="sbar"><span class="num">${i+1}</span><b>Business details for invoices</b></div>
    <p>We filled this in from your email signature${b.type === 'ltd' ? ' and Companies House' : ''}. Check it and tap Save. The law needs these on every invoice.</p>
    <div class="seg">${[['sole','Sole trader'],['partner','Partnership'],['ltd','Limited company']].map(([k,l]) => `<button class="${b.type === k ? 'on' : ''}" data-btype="${k}">${l}</button>`).join('')}</div>
    ${f('legal', b.type === 'ltd' ? 'Company name (as registered)' : b.type === 'partner' ? 'Partners\' full names' : 'Your full name', b.type === 'ltd' ? 'Example Ltd' : 'First and last name')}
    ${f('trading', 'Business name customers see', '')}
    ${f('addr', 'Business address', 'Where you can be contacted')}
    ${f('phone', 'Phone', '', 'tel')}${f('email', 'Email', '', 'email')}
    ${b.type === 'ltd' ? f('companyNo', 'Company number', '8 characters') + f('regOffice', 'Registered office address', '') + `<label class="fld"><span>Registered in</span><select data-bf="regCountry">${['England and Wales','Scotland','Northern Ireland','Wales'].map(c => `<option ${(b.regCountry || 'England and Wales') === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>` : ''}
    <button class="opt ${b.vat ? 'on' : ''}" data-bvat="1"><b>${b.vat ? 'VAT registered' : 'Not VAT registered'}</b><small>Tap to change. VAT invoices then show your VAT number, VAT per line and the VAT total.</small></button>
    ${b.vat ? f('vatNo', 'VAT number', 'GB 123 4567 89') : ''}
    <label class="fld"><span>Customers pay within</span><select data-bf="terms">${[7,14,30].map(n => `<option value="${n}" ${+b.terms === n ? 'selected' : ''}>${n} days</option>`).join('')}</select></label>
    ${f('sort', 'Sort code (for bank transfer)', '12-34-56', 'numeric')}${f('acct', 'Account number', '8 digits', 'numeric')}
    <small>Only you type bank details. Agents can never change them, even if an email asks.</small>
    ${probs.length && done === 0 ? `<p class="miss">Still needed: ${probs.map(esc).join(', ')}</p>` : ''}
    <button class="b pri" style="width:100%;margin-top:10px" data-bsave="1">Save</button></div>`;
}

function previewHTML(x){
  const P = PREVIEW[x.id] || {type:'msg', ch:'Draft', to:'Customer', body:x.body};
  const money = n => '£' + n.toLocaleString('en-GB');
  const msg = (m, to) => `<div class="doc msg"><div class="dh"><span class="ch">${esc(m.ch)}</span>${to?`<span>To: <b>${esc(to)}</b></span>`:''}</div>${m.subject?`<p class="subj">${esc(m.subject)}</p>`:''}<div class="body" data-ed>${esc(m.body)}</div>${m.attach?`<div class="att">Attached: ${m.attach.kind} ${esc(m.attach.no)} (PDF)</div>`:''}</div>${m.attach?docHTML(m.attach):''}`;
  if (P.type === 'doc') return docHTML(P.d);
  if (P.type === 'invoice'){
    const tot = P.lines.reduce((t,l) => t + l[1]*l[2], 0);
    return `<div class="doc inv"><div class="ih"><div><b>${esc(BIZ[S.ind])}</b><small>Demo business</small></div><div class="r"><b>INVOICE</b><small>${esc(P.no)}</small></div></div>
      <div class="ito"><small>Bill to</small><b>${esc(P.to[0])}</b><span>${esc(P.to[1])}</span></div>
      <table><tr><th>Item</th><th>Qty</th><th>Amount</th></tr>${P.lines.map(l => `<tr><td data-ed>${esc(l[0])}</td><td>${l[1]}</td><td>${money(l[1]*l[2])}</td></tr>`).join('')}
      <tr class="tot"><td>Total due</td><td></td><td>${money(tot)}</td></tr></table>
      <p class="inote">${esc(P.note)} Due in 14 days.</p><div class="pay"><span class="pbtn">Pay now by card</span><small>Or bank transfer: your bank details print here (hidden in demo)</small></div></div>`;
  }
  if (P.type === 'msg') return msg(P, P.to);
  if (P.sample && P.type === 'list') return `<p class="lintro">${esc(P.intro)}</p><div class="doc">${P.rows.map(r => `<div class="drow"><b class="nm">${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}<div class="drow more">and ${P.more} more</div></div><p class="lintro">Every invoice uses your template. Here is the first one:</p>` + docHTML(P.sample);
  if (P.type === 'list' && P.marketing){
    const rs = P.rows.map(r => [r, consentOf(r[0])]), yes = rs.filter(x => canMarket(x[1])).length;
    return `<p class="lintro">${esc(P.intro)} This is marketing, so it only goes to customers with permission.</p><div class="doc">${rs.map(([r,c]) => `<div class="drow ${canMarket(c)?'':'out'}"><b class="nm">${esc(r[0])}</b><span>${esc(r[1])}<br><span class="cb ${BASIS[c[0]][1]}">${BASIS[c[0]][0]}</span></span></div>`).join('')}${P.more?`<div class="drow more">and ${P.more} more (checked the same way)</div>`:''}</div>
      <p class="consum"><b>${yes} of ${rs.length}</b> shown get it. ${rs.length - yes} left out by your records. <button class="linkb" data-consentopen="1">See records</button></p><p class="lintro">Each one gets this message:</p>` + msg(Object.assign({}, P.msg, {body: withStop(P.msg.body, P.msg.ch)}));
  }
  if (P.type === 'list') return `<p class="lintro">${esc(P.intro)}</p><div class="doc">${P.rows.map(r => `<div class="drow"><b class="nm">${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}${P.more?`<div class="drow more">and ${P.more} more</div>`:''}</div>${P.msg?`<p class="lintro">Each one gets this message:</p>`+msg(P.msg):''}`;
  if (P.type === 'table') return `<div class="paper tbl" style="--bc:${(S.brand||{}).color || '#2b3330'}"><div class="pt"><div class="pfrom">${mark()}<div><b>${esc(BIZ[S.ind])}</b><small>Prepared for your review</small></div></div><div class="pkind"><b>CIS300</b><small>Monthly return</small></div></div><b class="ttl">${esc(P.title)}</b><div class="tw"><table><tr>${P.head.map(h => `<th>${h}</th>`).join('')}</tr>${P.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}<tr class="tot">${P.total.map(c => `<td>${c}</td>`).join('')}</tr></table></div></div><p class="inote">${esc(P.note)}</p>`;
}
let viewing = null;
function openView(id){
  const x = cards().find(c => c.id === id); if (!x) return; viewing = id; S.viewed = S.viewed || {}; S.viewed[id] = 1; save();
  $('#sheetTitle').textContent = x.title;
  $('#sheetBody').innerHTML = `<div class="who vw"><span class="av">${initials(x.agent)}</span><div><b>${esc(x.agent)}</b><small>Drafted this for you</small></div><span class="risk ${x.risk}">${rw(x.a && x.a.name ? x.a : x)}</span></div>` +
    (x.sample ? `<div class="doc"><p class="lintro" style="margin:0 0 6px">What this agent does</p><b>${esc(x.body)}</b><p class="inote">For this industry the worked example is coming soon. It drafts the real document or message, and you see it here before anything is sent.</p></div><div class="acts sticky"><button class="b sec" style="flex:1" id="setupDone">Close</button></div>` : previewHTML(x) + `<div class="acts sticky"><button class="b pri" data-sact="ok">Approve</button><button class="b sec" data-sact="edit">Edit</button><button class="b ghost" data-sact="skip">Don't send</button></div>`);
  $('#sheet').classList.add('open');
}
function doAct(id, kind){
  const x = cards().find(c => c.id === id); if (!x) return;
  const P = PREVIEW[id] || {};
  if (kind === 'ok' && (P.type === 'doc' || (P.msg || P).attach || P.sample) && (!S.conn.biz || bizProblems(bizOf()).length)){
    $('#sheet').classList.remove('open'); toast('Add your business details first. The law needs them on invoices and quotes.'); openSetup(null, ['biz']); return;
  }
  if (kind === 'skip' && $('#sheet').classList.contains('open') && x.risk !== 'high') S.trust[tKey(x.agent)] = 0;
  const edited = S.edited && S.edited[id], looked = S.viewed && S.viewed[id];
  if (kind === 'ok' && !edited && looked && !noAuto(x.a)){
    const v = trustOf(x.agent, x.risk) + 1; S.trust[tKey(x.agent)] = v;
    const a = agentList().find(y => y.name === x.agent);
    if (a && v >= TRUST[x.risk] && !agentState(a).auto && !S.declined[tKey(x.agent)]) S.offer = {ind:S.ind, name:x.agent};
  }
  $('#sheet').classList.remove('open');
  const card = document.querySelector(`.ap[data-id="${id}"]`); if (card) card.classList.add('out');
  setTimeout(() => { S.done[id] = 1; render(); }, card ? 240 : 0);
  S.doneCount = (S.doneCount || 0) + (kind === 'ok' ? 1 : 0);
  toast(kind === 'ok' ? 'Approved. In the demo nothing is really sent.' : kind === 'skip' && !$('#sheet').classList.contains('open') ? 'Skipped for now' : 'Not sent. The agent learns from this.');
}

const DAY = {
  trades:[['8:00','Boiler service, 14 Example Road'],['10:30','Leak under sink, 3 Sample Street'],['13:00','Quote visit: bathroom, Sample Close'],['15:00','Radiator swap, 22 Demo Lane']],
  salons:[['9:30','Sable N. · cut and blow-dry'],['11:00','Free slot: offered to waitlist'],['13:00','Nadia W. · full colour (patch test in date)'],['16:30','Declan W. · skin fade']],
  accountants:[['9:00','Call: Thornbeck Build, CIS figures'],['11:30','Year-end review: Bracken Florists'],['14:00','New client meeting (AML pack sent)'],['17:00','VAT return due: Wispwell Lettings']],
  _:[['','Your bookings and jobs for today show here, from your calendar.'],['','The worked example is in Trades, Salons and Accountants.']],
  hotels:[['11:00','Check-out: Room 2 and Room 5'],['14:00','Housekeeping: 6 rooms to clean'],['15:00','Arrival: Guest Eleven, Room 2'],['16:00','Arrival: Guest Six, Room 1']],
  pubs:[['10:00','Cellar delivery, Example Drinks Co'],['11:30','Opening checks and allergen check'],['17:00','Staff arrive for the evening shift'],['23:30','Closing checks and takings']],
  restaurants:[['10:00','Prep and deliveries'],['12:00','Lunch service, 9 tables booked'],['15:00','Allergen check on the new soup'],['18:30','Dinner service, party of 8 at 19:30']],
  takeaways:[['16:00','Prep and opening checks'],['17:00','Orders open for collection and delivery'],['19:30','Busiest hour: drivers on 2 runs'],['22:30','Closing checks and end of night']],
};
const ASK = {
  trades:[['Who hasn\'t paid?','3 invoices are overdue: Mrs Harrow £180 (12 days), Wispwell Lettings £960 (20 days), J. Quill £75 (8 days). Want me to chase all three?'],
          ['What\'s on tomorrow?','4 jobs: 8am boiler service (Example Rd), 10:30 leak (Sample St), 1pm quote visit (Sample Close), 3pm radiator swap (Demo Lane).'],
          ['How much did I make this month?','£7,840 invoiced, £6,210 paid so far. Materials on jobs: £1,930.']],
  salons:[['Any gaps this week?','Tuesday 3pm, Wednesday 10am and Thursday 4:30pm are free. 5 people on the waitlist could take them.'],
          ['Who is due a colour?','9 colour clients are over 6 weeks since their last visit. Want me to send the rebook message?'],
          ['How many no-shows this month?','2 no-shows and 3 late cancels. Deposits kept: £40.']],
  accountants:[['Who still owes records?','11 clients for self assessment, 2 for year-end accounts. The Records Chaser sends reminder 2 tomorrow.'],
          ['What\'s due this week?','3 VAT returns (due 7 Jan), 1 CIS300 (due 19 Dec), 2 payroll runs on Friday.'],
          ['Which clients are in MTD?','14 clients are in MTD for Income Tax from April. 4 have not picked software yet.']]
};

const ICONS = {
  today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  approve:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 12l3 3 5-6"/></svg>',
  team:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4 0 4 1.6 4.5 4"/></svg>',
  ask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/></svg>'
};
const TABS = [['today','Today'],['approve','Approve'],['team','Team'],['ask','Ask'],['plan','Plan']];
const PLANS = [
  ['starter','Starter',39,['The 5 core agents: Inbox, Money, Diary, Reviews, Admin','You approve every job','Unlimited staff logins']],
  ['team','Team',89,['Core agents plus every agent for your industry','Trusted simple jobs can send by themselves (10-minute undo)','Unlimited staff logins'],'Best for most'],
  ['office','Whole Office',179,['Everything in Team','A website built for you: bookings, quotes and enquiries go straight to your agents','Agents from any industry','More than one location','Monthly check-in call']]
];

// Setup: 4 connections, each done once and shared by every agent.
const CONN = {
  email:    {name:'Email and calendar', how:'Tap your provider and sign in. Nothing to type.', btn:['Google','Microsoft'], done:'Connected. Found 186 customers and 38 jobs in your email.', why:'Reads and sorts email, books into your calendar.'},
  money:    {name:'Accounts and payments', how:'Pick the software you already use. No software? We set up simple invoicing for you.', btn:['Xero','QuickBooks','FreeAgent','I don\'t use one'], done:'Connected. 214 invoices and your bank feed found.', why:'Sends invoices and sees who has paid.'},
  biz:      {name:'Business details for invoices', custom:true, why:'Name, address, VAT and bank details the law needs on every invoice and quote.'},
  docs:     {name:'Certificates and documents', how:'Take a photo of each one. The agent reads the dates for you.', btn:['Take a photo'], file:true, done:'Read it. Expiry date found: 14 Mar 2027. Reminder set.', why:'Tracks expiry dates and fills in paperwork.'},
  brand:    {name:'Your logo and documents', custom:true, why:'Every invoice, quote and message goes out in your own branding.'},
  customers:{name:'Customers and job history', how:'We find them for you in your email and accounts. You only check the list.', btn:['Find my customers'], done:'Found 186 customers and their last job dates.', why:'Knows who to remind and when.'}
};
const NEEDMAP = [[/email|inbox|gmail|outlook|whatsapp/i,'email'],[/diary|calendar|schedule|timetable|booking/i,'email'],[/xero|quickbooks|bank|payment|invoice|accounts|fee|bookkeeping|sales data|payout/i,'money'],[/document|certificate|photo|scan|form|template|polic|contract|safety data|uploads/i,'docs'],[/customer|client|job history|history|list|records|register|members|attendance|parent|pupil|donor|volunteer|staff|tenan/i,'customers']];
function needsOf(a){
  const s = new Set(); NEEDMAP.forEach(([re,k]) => re.test(a.needs) && s.add(k));
  if (/invoice|quote|statement|bill/i.test(a.does + ' ' + a.name)){ s.add('biz'); s.add('brand'); }
  if (!s.size) s.add('customers');
  return [...s];
}
const missing = a => needsOf(a).filter(k => !S.conn[k]);
const ready = a => !missing(a).length;
const connDone = () => Object.keys(CONN).filter(k => S.conn[k]).length;

// Trust: an agent earns autopilot. Approvals with no edits count up; an edit resets to 0.
const TRUST = {low:10, medium:25};
const tKey = n => S.ind + ':' + n;
const trustOf = (n, risk) => S.trust[tKey(n)] ?? (risk === 'low' ? 9 : 20); // demo starting points
function offerCard(){
  if (!S.offer || S.offer.ind !== S.ind) return '';
  const a = agentList().find(x => x.name === S.offer.name); if (!a) return '';
  return `<div class="card offer"><b>${esc(a.name)} has earned autopilot</b><p>You approved its last ${TRUST[a.risk]} drafts without changing a word. Let it send these by itself? Each message waits 10 minutes before it goes, so you can stop it. You see everything it sent in Today, and you can switch it back any time.</p>
    <div class="acts"><button class="b pri" data-offer="yes">Yes, autopilot</button><button class="b sec" data-offer="no">Not yet</button></div></div>`;
}

const RISKWORD = {high:'Always asks you', medium:'Asks you first', low:'Runs by itself when trusted'};
const rw = a => a.risk !== 'high' && noAuto(a) ? 'Asks you first' : RISKWORD[a.risk];
const SENSITIVE = ['care','childrens','clinics','nurseries'];
// Never autopilot: money/legal (high), health/child data industries, and marketing-type messages.
const noAuto = a => a.risk === 'high' || SENSITIVE.includes(S.ind) || /nudge|win-back|rebook|review|thank|lapsed|offer|follow-up|chaser/i.test(a.name);
const ind = () => CAT.industries.find(i => i.id === S.ind);
const initials = n => n.split(/[\s&]+/).filter(Boolean).slice(0,2).map(w => w[0]).join('').toUpperCase();
function agentList(){
  const core = CAT.core.map(a => ({name:a[0], does:a[1], risk:a[2], needs:a[3], core:true}));
  const own = ind().agents.map(a => ({name:a[0], does:a[1], risk:a[2], needs:a[3]}));
  return core.concat(own);
}
const unlocked = a => a.core || S.plan !== 'starter';
function agentState(a){
  const k = S.ind + ':' + a.name;
  if (!S.agents[k]) S.agents[k] = {on: unlocked(a), auto:false};
  return S.agents[k];
}
function cards(){
  let c = CARDS[S.ind];
  const sample = !c;
  if (!c) c = ind().agents.filter(a => a[2] !== 'low').slice(0,3).map(a => [a[0], 'Example: ' + a[0], a[1]]);
  return c.map((x,i) => { const a = agentList().find(y => y.name === x[0]) || {risk:'medium'};
      return {id:S.ind+':'+i, agent:x[0], title:x[1], body:x[2], risk:a.risk, sample, a}; })
    .filter(x => !S.done[x.id] && (!x.a.name || unlocked(x.a)));
}

function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }

function renderHeader(){
  $('#bizName').textContent = BIZ[S.ind] || 'Demo business';
  $('#bizInd').textContent = ind().name;
}
function renderTabs(){
  const n = cards().length;
  $('#tabs').innerHTML = TABS.map(([k,l]) => `<button class="tab ${S.tab===k?'on':''}" data-tab="${k}" aria-label="${l}">${ICONS[k]}<span>${l}</span>${k==='approve'&&n?`<span class="badge">${n}</span>`:''}</button>`).join('');
}

const V = {
  today(){
    const list = agentList(), on = list.filter(a => agentState(a).on && ready(a) && unlocked(a)).length, n = cards().length;
    const feed = FEED[S.ind] || [['In','Inbox sorted your overnight email and drafted replies.'],['£','Money checked who has paid and drafted reminders.'],['Di','Diary sent tomorrow\'s reminders.']];
    const h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    return `<h1>${hi}</h1><p class="sub">Here is what your team did overnight.</p>
      <div class="stats"><button class="stat go" data-tab="approve"><b>${n}</b><span>need you</span></button>
      <div class="stat"><b>${on}</b><span>agents working</span></div><div class="stat"><b>${S.doneCount || 0}</b><span>approved today</span></div></div>
      ${connDone() < Object.keys(CONN).length ? `<button class="card setupcard" data-setupall="1"><div class="sbar"><b>Finish setting up</b><span>${connDone()} of ${Object.keys(CONN).length} done</span></div><div class="prog"><i style="width:${connDone()/Object.keys(CONN).length*100}%"></i></div><p>${Object.keys(CONN).length - connDone()} step${Object.keys(CONN).length - connDone() > 1 ? 's' : ''} left, about ${Math.max(1, Math.round((Object.keys(CONN).length - connDone()) * 1.5))} minutes. Each one switches on every agent that needs it.</p></button>` : ''}
      <h2>Your day</h2><div class="card day"><p class="dnote">At 7am your phone shows one notification: "Your day is ready". Tap it and you land here. No emails.</p>
        ${(DAY[S.ind] || DAY._).map(d => `<div class="drow"><b>${esc(d[0])}</b><span>${esc(d[1])}</span></div>`).join('')}<small>Demo data</small></div>
      ${offerCard()}
      <h2>Overnight</h2><div class="feed">${feed.map(f => `<div class="card"><span class="av">${esc(f[0])}</span><div><p>${esc(f[1])}</p><small>Demo data</small></div></div>`).join('')}</div>`;
  },
  approve(){
    const c = cards();
    if (!c.length) return `<h1>All clear</h1><div class="empty"><b>Nothing needs you</b>Your team will add new drafts here.<br><br><button class="b sec" id="reset">Reset demo cards</button></div>`;
    return `<h1>Approve</h1><p class="sub">Your agents drafted these. Nothing goes out until you tap Approve.</p>` + offerCard() +
      c.map(x => `<div class="card ap" data-id="${x.id}" data-agent="${esc(x.agent)}" data-risk="${x.risk}"><div class="who"><span class="av">${initials(x.agent)}</span><div><b>${esc(x.agent)}</b><small>Agent</small></div><span class="risk ${x.risk}">${rw(x.a && x.a.name ? x.a : x)}</span></div>
        <div class="trust">${x.sample ? 'Example of what this agent does' : noAuto(x.a) ? (x.risk === 'high' ? 'Money, legal or sensitive: always needs your tap' : 'Marketing or sensitive: always needs your tap') : (n => `Approve ${TRUST[x.risk]} in a row without edits and it can send these by itself: ${Math.min(n,TRUST[x.risk])} so far <i style="width:${Math.min(100,n/TRUST[x.risk]*100)}%"></i>`)(trustOf(x.agent, x.risk))}</div>
        <h3>${esc(x.title)}</h3><p>${esc(x.body)}</p><button class="seeit" data-view="${x.id}">See exactly what will be sent &rsaquo;</button>${x.sample ? `<div class="acts"><button class="b sec" data-view="${x.id}" style="flex:1">See the example</button></div>` : `<div class="acts"><button class="b sec" data-view="${x.id}">View</button><button class="b pri" data-act="ok">Approve</button><button class="b ghost" data-act="skip">Skip</button></div>`}</div>`).join('') + (c[0] && c[0].sample ? `<p class="note">The full worked demo is in Trades, Salons and Accountants. Tap Switch at the top.</p>` : '');
  },
  team(){
    const list = agentList();
    const row = a => { const s = agentState(a), u = unlocked(a);
      return `<div class="card ag ${s.on&&u&&ready(a)?'':'off'}"><span class="av">${initials(a.name)}</span><div class="t"><b>${esc(a.name)}</b><p>${esc(a.does)}</p>
        <div class="meta"><span class="risk ${a.risk}">${rw(a)}</span>${!u ? `<span class="lock">In the Team plan</span>` : !ready(a) ? `<button class="mode need" data-setup="${esc(a.name)}">Set up: ${missing(a).length} step${missing(a).length>1?'s':''}</button>` : !s.on ? `<span class="lock">Off</span>` : noAuto(a) ? `<span class="lock">You approve each one</span>` : `<button class="mode ${s.auto?'auto':''}" data-mode="${esc(a.name)}">${s.auto?'Sends by itself':'You approve'} &rsaquo;</button>`}</div></div>
        <button class="sw ${s.on&&u&&ready(a)?'on':''}" data-sw="${esc(a.name)}" role="switch" aria-checked="${s.on&&u&&ready(a)}" aria-label="${esc(a.name)} on or off"></button></div>`; };
    return `<h1>Your team</h1><p class="sub">${list.length} agents for ${esc(ind().name.split(' (')[0].toLowerCase())}. Switch any on or off.</p>
      <button class="card brandrow" data-setupbrand="1"><span class="blogo sm">${(S.brand||{}).logo?`<img src="${S.brand.logo}" alt="">`:'Logo'}</span><span><b>Your branding</b><small>${!S.conn.brand?'Not set yet: add your logo once':(S.brand||{}).mode==='theirs'?'Your own layouts, used on everything':'Our layout with your logo, used on everything'}</small></span><span class="chev2">Change</span></button>
      <button class="card brandrow" data-consentopen="1"><span class="blogo sm">&#10003;</span><span><b>Customers and marketing permission</b><small>Who can get offers and reminders. STOP replies are recorded here.</small></span><span class="chev2">Open</span></button>
      <h2>Every business</h2>${list.filter(a => a.core).map(row).join('')}
      <h2>Built for your industry</h2>${list.filter(a => !a.core).map(row).join('')}
      <p class="note">High-risk agents (money, legal, health or child data) always wait for your Approve tap. UK rules for this industry: ${esc(ind().rules)}</p>`;
  },
  ask(){
    const qs = (ASK[S.ind] || [['What needs me today?'],['What expires soon?'],['Who hasn\'t paid?']]).map(q => q[0]);
    const chat = S.chat.length ? S.chat : [['bot','Ask me anything about your business. I read your jobs, diary, invoices and email.']];
    return `<h1>Ask the office</h1><p class="sub">Type a question, or tap one below.</p>
      <div class="chat">${chat.map(m => `<div class="msg ${m[0]}">${esc(m[1])}</div>`).join('')}</div>
      <div class="chips">${qs.map(q => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <form class="ask" id="askF"><input id="askI" placeholder="Ask your office…" autocomplete="off" enterkeyhint="send"><button class="b pri" style="flex:none">Ask</button></form>`;
  },
  plan(){
    return `<h1>Plans</h1><p class="sub">Free setup. 14-day free trial. Monthly prices, no VAT charged. Renews monthly until you cancel in the app.</p>` +
      PLANS.map(p => `<div class="card plan ${S.plan===p[0]?'on':''}"><div class="top"><b>${p[1]}</b>${p[4]?`<span class="tag">${p[4]}</span>`:''}<span class="price">£${p[2]}<small>/month</small></span></div>
        <ul>${p[3].map(f => `<li>${f}</li>`).join('')}</ul><button class="b ${S.plan===p[0]?'sec':'pri'}" style="width:100%" data-plan="${p[0]}">${S.plan===p[0]?'Your plan in this demo':'Try this plan in the demo'}</button></div>`).join('') +
      `<div class="card never"><b>What your agents never do</b><ul><li>Send money or make payments</li><li>Send invoices, chasers, legal, marketing or sensitive messages without your tap</li><li>Pretend to be a person</li></ul><p class="note" style="margin:0">Your data stays yours. Export or delete it any time.</p></div><p class="note">Monthly prices, no VAT added. Yearly billing gets 2 months free. The 14-day trial ends with a reminder before any charge. Cancel in the app in two taps.</p>`;
  }
};

function answer(q){
  const l = q.toLowerCase(), set = ASK[S.ind] || [];
  const hit = set.find(x => x[0].toLowerCase() === l) || set.find(x => x[0].toLowerCase().split(/\W+/).filter(w => w.length > 3).filter(w => l.includes(w)).length >= 2);
  if (hit && hit[1]) return hit[1];
  if (/need|today|approve/.test(l)) return `${cards().length} drafts are waiting in Approve.`;
  if (/expir|renew|due/.test(l)) return 'The Admin agent tracks every expiry date. In this demo the next one is in 41 days.';
  if (/(who|what).*(paid|owe)/.test(l)) return 'The Money agent shows 3 overdue invoices in this demo. It can draft a chaser for each.';
  return 'In this demo, try a question from the list above. The real app answers from your own jobs, diary, invoices and email.';
}

function render(){
  renderHeader(); renderTabs();
  $('#view').innerHTML = V[S.tab]();
  save();
}

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.tab){ S.tab = t.dataset.tab; render(); scrollTo(0,0); return; }
  if (t.id === 'bizBtn'){ openSheet(); return; }
  if (t.id === 'sheetClose'){ $('#sheet').classList.remove('open'); return; }
  if (t.dataset.ind){ S.ind = t.dataset.ind; S.chat = []; $('#sheet').classList.remove('open'); render(); toast('Switched to ' + (BIZ[S.ind] || 'demo')); return; }
  if (t.id === 'reset'){ Object.keys(S.done).forEach(k => k.startsWith(S.ind+':') && delete S.done[k]); S.trust = {}; S.declined = {}; S.edited = {}; S.viewed = {}; S.offer = null; render(); return; }
  if (t.dataset.view){ openView(t.dataset.view); return; }
  if (t.dataset.act){ doAct(t.closest('.ap').dataset.id, t.dataset.act); return; }
  if (t.dataset.sact){
    if (t.dataset.sact === 'edit'){
      S.edited = S.edited || {}; S.edited[viewing] = 1;
      const x = cards().find(c => c.id === viewing); if (x && x.risk !== 'high') S.trust[tKey(x.agent)] = 0; save();
      const ed = [...document.querySelectorAll('#sheetBody [data-ed]')]; ed.forEach(e => { e.contentEditable = 'true'; e.classList.add('editing'); });
      if (ed[0]) ed[0].focus(); t.textContent = 'Editing'; t.disabled = true; toast('Change the wording here. To change a price, ask in Ask.'); return;
    }
    doAct(viewing, t.dataset.sact); return;
  }
  if (t.dataset.sw){
    const a = agentList().find(x => x.name === t.dataset.sw);
    if (!unlocked(a)){ toast('This agent is in the Team plan'); return; }
    if (!ready(a)){ openSetup(a); return; }
    const s = agentState(a); s.on = !s.on; render(); toast(a.name + (s.on ? ' is on' : ' is off')); return;
  }
  if (t.dataset.setup){ openSetup(agentList().find(x => x.name === t.dataset.setup)); return; }
  if (t.dataset.brand){ brandAct(t); return; }
  if (t.dataset.consentopen){ openConsent(); return; }
  if (t.dataset.cons){ S.cons = S.cons || {}; S.cons[S.ind + ':' + t.dataset.cons] = t.dataset.to === 'soft' ? ['soft','Opt-out offered when details were taken, confirmed by you, ' + new Date().toLocaleDateString('en-GB')] : t.dataset.to === 'optout' ? ['optout','STOP recorded by you, ' + new Date().toLocaleDateString('en-GB')] : ['consent','Asked to rejoin, recorded by you, ' + new Date().toLocaleDateString('en-GB')]; save(); openConsent(); toast(t.dataset.to === 'optout' ? 'Recorded. No agent will send them marketing.' : 'Recorded. They can get offers again.'); return; }
  if (t.dataset.btype){ bizOf().type = t.dataset.btype; save(); openSetup(setupFor, setupKeys); return; }
  if (t.dataset.bvat){ const b = bizOf(); b.vat = !b.vat; save(); openSetup(setupFor, setupKeys); return; }
  if (t.dataset.bchange){ S.conn.biz = 0; save(); openSetup(setupFor, setupKeys); return; }
  if (t.dataset.bsave){ const pr = bizProblems(bizOf()); if (pr.length){ S.conn.biz = 0; save(); openSetup(setupFor, setupKeys); toast('Still needed: ' + pr[0]); const mEl = document.querySelector('#sheetBody .miss'); if (mEl) mEl.scrollIntoView({block:'center'}); return; } S.conn.biz = 1; agentList().forEach(a => { if (ready(a) && unlocked(a)) agentState(a).on = true; }); render(); openSetup(setupFor, setupKeys); toast('Saved. Every invoice and quote now carries these details.'); return; }
  if (t.dataset.color){ S.brand = S.brand || {}; S.brand.color = t.dataset.color; save(); openSetup(setupFor, setupKeys); return; }
  if (t.dataset.layout){ S.brand = S.brand || {}; S.brand.mode = t.dataset.layout; save(); openSetup(setupFor, setupKeys); return; }
  if (t.dataset.setupbrand){ openSetup(null, ['brand']); return; }
  if (t.dataset.setupall){ openSetup(null); return; }
  if (t.dataset.conn){
    const k = t.dataset.conn;
    if (CONN[k].file){ $('#snap').dataset.k = k; $('#snap').click(); return; }
    connect(k, t); return;
  }
  if (t.dataset.call){ toast('Demo: this books a free 20-minute call. We set everything up while you watch.'); return;
  }
  if (t.dataset.mode){
    const a = agentList().find(x => x.name === t.dataset.mode), s = agentState(a);
    if (noAuto(a)){ toast('Money, legal, marketing and sensitive jobs always wait for your tap'); return; }
    if (S.plan === 'starter'){ toast('Autopilot is in the Team plan'); return; }
    s.auto = !s.auto; render(); toast(a.name + (s.auto ? ': autopilot on' : ': you approve each job')); return;
  }
  if (t.dataset.plan){
    S.plan = t.dataset.plan;
    if (S.plan === 'starter') Object.values(S.agents).forEach(s => s.auto = false);
    render(); toast('Demo now shows the ' + PLANS.find(p => p[0] === S.plan)[1] + ' plan'); return;
  }
  if (t.dataset.offer){
    const a = agentList().find(x => x.name === S.offer.name);
    if (t.dataset.offer === 'yes'){ agentState(a).auto = true; toast(a.name + ' is on autopilot'); }
    else { S.trust[tKey(a.name)] = 0; toast('No problem. We will ask again after another ' + TRUST[a.risk] + '.'); }
    S.offer = null; render(); return;
  }
  if (t.dataset.q){ ask(t.dataset.q); return; }
});
document.addEventListener('submit', e => { e.preventDefault(); const v = $('#askI').value.trim(); if (v) ask(v); });
function ask(q){ S.chat = (S.chat.length ? S.chat : []).concat([['me', q], ['bot', answer(q)]]).slice(-12); render(); const i = $('#askI'); if (i) i.scrollIntoView({block:'end'}); }

// Setup sheet: for one agent (only its missing steps) or for everything (a = null).
let setupFor = null;
let setupKeys = null;
function openSetup(a, only){
  setupFor = a; setupKeys = only || null;
  const keys = only || (a ? needsOf(a) : Object.keys(CONN));
  const left = keys.filter(k => !S.conn[k]).length;
  $('#sheetTitle').textContent = only ? CONN[only[0]].name : a ? 'Set up ' + a.name : 'Finish setting up';
  $('#sheetBody').innerHTML = `<p class="sub">${left ? `${left} step${left>1?'s':''} left, about ${Math.max(1, Math.round(left*1.5))} minute${Math.round(left*1.5)>1?'s':''}. You only do each step once: every agent shares it.` : 'All done. This agent is ready.'}</p>` +
    keys.map((k,i) => { const c = CONN[k], d = S.conn[k];
      if (k === 'biz') return bizStep(i, d);
      if (c.custom) return brandStep(i, d);
      return `<div class="card step ${d?'ok':''}"><div class="sbar"><span class="num">${d?'&#10003;':i+1}</span><b>${c.name}</b></div>
        <p>${d ? esc(c.done) : esc(c.how)}</p>${d ? '' : `<div class="btns">${c.btn.map(b => `<button class="b ${b.startsWith('I don')?'sec':'pri'}" data-conn="${k}">${esc(b)}</button>`).join('')}</div>`}
        <small>${esc(c.why)}</small></div>`; }).join('') +
    (left ? `<button class="b sec" style="width:100%;margin-top:6px" data-call="1">Rather not? We'll do it for you on a free 20-minute call</button>` :
            `<button class="b pri" style="width:100%;margin-top:6px" id="setupDone">Done</button>`) +
    `<p class="note">You can change or remove any connection at any time. We only ask for the access each agent needs.</p>`;
  $('#sheet').classList.add('open');
}
function connect(k, btn){
  btn.textContent = 'Connecting…'; btn.disabled = true;
  setTimeout(() => {
    S.conn[k] = 1;
    if (k === 'email' || k === 'money') S.conn.customers = 1; // customers are found automatically
    agentList().forEach(a => { if (ready(a) && unlocked(a)) agentState(a).on = true; });
    toast(CONN[k].name + ': done (demo)');
    render(); openSetup(setupFor, setupKeys);
  }, 900);
}
document.addEventListener('click', e => { if (e.target.id === 'setupDone') $('#sheet').classList.remove('open'); });

const SWATCH = ['#1f2a28','#1d4ed8','#b4413a','#7c3aed','#0f766e','#c2410c'];
function brandStep(i, done){
  const B = S.brand || {}, logo = B.logo ? `<img src="${B.logo}" alt="Your logo">` : `<span>No logo yet</span>`;
  if (done) return `<div class="card step ok"><div class="sbar"><span class="num">&#10003;</span><b>Your logo and documents</b></div>
    <div class="bsum"><span class="blogo">${logo}</span><span><b>${B.mode==='theirs'?'Your own invoice and quote layouts':'Our professional layout, in your branding'}</b><small>${B.mode==='theirs'?esc([B.invoice,B.quote].filter(Boolean).join(' · ')||'Files uploaded'):'Your logo and colour on every document'}</small></span></div>
    <button class="b sec" data-brand="change">Change</button></div>`;
  return `<div class="card step"><div class="sbar"><span class="num">${i+1}</span><b>Your logo and documents</b></div>
    <p>Choose once. Every invoice, quote and message uses it from then on. Change it any time in Team, Your branding.</p>
    <div class="bl"><span class="blogo">${logo}</span><button class="b pri" data-brand="logo">${B.logo?'Change logo':'Upload your logo'}</button></div>
    <p class="lab">Your colour${B.auto?' (taken from your logo)':''}</p>
    <div class="sws">${(B.auto && !SWATCH.includes(B.auto) ? [B.auto] : []).concat(SWATCH).map(c => `<button class="swc ${ (B.color||SWATCH[0])===c?'on':''}" style="background:${c}" data-color="${c}" aria-label="Colour ${c}"></button>`).join('')}</div>
    <p class="lab">Invoices and quotes</p>
    <button class="opt ${B.mode!=='theirs'?'on':''}" data-layout="ours"><b>Use our professional layout</b><small>With your logo and colour. Ready now.</small></button>
    <button class="opt ${B.mode==='theirs'?'on':''}" data-layout="theirs"><b>Use my own invoices and quotes</b><small>Upload a blank copy of each (PDF, Word or a photo). We fill it in every time.</small></button>
    ${B.mode==='theirs' ? `<div class="btns"><button class="b sec" data-brand="invoice">${B.invoice?'&#10003; '+esc(B.invoice):'Upload blank invoice'}</button><button class="b sec" data-brand="quote">${B.quote?'&#10003; '+esc(B.quote):'Upload blank quote'}</button></div>` : ''}
    <button class="b pri" style="width:100%;margin-top:8px" data-brand="save">Save</button>
    <small>${esc(CONN.brand.why)}</small></div>`;
}
function logoColour(img){
  const c = document.createElement('canvas'), w = c.width = 60, h = c.height = Math.max(1, Math.round(60 * img.height / img.width));
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let r=0,g=0,b=0,n=0;
  for (let i = 0; i < d.length; i += 4){ const [R,G,B,A] = [d[i],d[i+1],d[i+2],d[i+3]]; if (A < 128 || (R > 225 && G > 225 && B > 225) || (Math.max(R,G,B) - Math.min(R,G,B) < 18 && R > 60)) continue; r+=R; g+=G; b+=B; n++; }
  if (!n) return null;
  let [R,G,B] = [r/n, g/n, b/n]; const L = .299*R + .587*G + .114*B; if (L > 150){ const f = 150/L; R*=f; G*=f; B*=f; }
  return '#' + [R,G,B].map(v => Math.round(v).toString(16).padStart(2,'0')).join('');
}
let fileFor = null;
function brandAct(t){
  S.brand = S.brand || {}; const B = S.brand, k = t.dataset.brand;
  if (k === 'logo'){ $('#logoIn').click(); return; }
  if (k === 'invoice' || k === 'quote'){ fileFor = k; $('#tplIn').click(); return; }
  if (k === 'change'){ S.conn.brand = 0; }
  if (k === 'save'){
    if (B.mode === 'theirs' && !B.invoice && !B.quote){ toast('Upload a blank invoice or quote first'); return; }
    S.conn.brand = 1; toast('Saved. Every document now uses your branding.');
  }
  render(); openSetup(setupFor, setupKeys);
}
$('#logoIn').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => {
    const c = document.createElement('canvas'), sc = Math.min(1, 320 / Math.max(img.width, img.height));
    c.width = img.width * sc; c.height = img.height * sc; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    S.brand = S.brand || {}; S.brand.logo = c.toDataURL('image/png'); const col = logoColour(img); if (col){ S.brand.auto = col; S.brand.color = col; }
    save(); openSetup(setupFor, setupKeys); toast('Logo added' + (col ? '. Colour taken from it.' : ''));
  }; img.src = r.result; }; r.readAsDataURL(f); e.target.value = '';
});
$('#tplIn').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f || !fileFor) return; S.brand = S.brand || {}; S.brand[fileFor] = f.name;
  save(); openSetup(setupFor, setupKeys); toast('Blank ' + fileFor + ' uploaded. We fill it in from now on.'); e.target.value = '';
});

const APP_GROUPS = {
 hospitality:{name:'Hospitality',ids:['pubs','restaurants','takeaways','hotels','food','events']},
 trades:{name:'Trades',ids:['trades','construction','cleaning','transport']},
 beauty:{name:'Beauty & health',ids:['salons','clinics','gyms']},
 care:{name:'Care',ids:['care','childrens','nurseries']},
 other:{name:'Other businesses',ids:[]}
};
function appGroupOf(id){for(const [g,v] of Object.entries(APP_GROUPS)){if(v.ids.includes(id))return g;}return 'other';}
function renderGroupSwitch(g){
 const v=APP_GROUPS[g];
 const main=Object.values(APP_GROUPS).flatMap(x=>x.ids);
 const ids=g==='other'?CAT.industries.filter(i=>!main.includes(i.id)).map(i=>i.id):v.ids;
 const tabs=Object.entries(APP_GROUPS).map(([k,x])=>'<button type="button" class="app-group" data-app-group="'+k+'" aria-pressed="'+(k===g)+'">'+esc(x.name)+'</button>').join('');
 const rows=ids.map(id=>CAT.industries.find(i=>i.id===id)).filter(Boolean).map(i=>'<button type="button" class="ind app-ind '+(i.id===S.ind?'on':'')+'" data-ind="'+i.id+'"'+(i.id===S.ind?' aria-current="true"':'')+'>'+esc(i.name)+'<small>'+esc(BIZ[i.id]||'')+'</small></button>').join('');
 $('#sheetBody').innerHTML='<p class="app-group-intro">One system. Set up for your kind of business.</p><div class="app-groups" role="group" aria-label="Industry groups">'+tabs+'</div><div class="app-group-list">'+rows+'</div>';
 $('#sheetBody').querySelectorAll('[data-app-group]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();renderGroupSwitch(b.dataset.appGroup);}));
}
function openSheet(){
  $('#sheetTitle').textContent = 'Pick an industry';
  renderGroupSwitch(appGroupOf(S.ind));
  $('#sheet').classList.add('open');
}
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') e.currentTarget.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#sheet').classList.remove('open'); });

$('#snap').addEventListener('change', e => { if (e.target.files.length){ const b = document.querySelector('[data-conn="docs"]'); if (b) connect('docs', b); e.target.value = ''; } });
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.bf; if (k){ bizOf()[k] = e.target.value.trim(); save(); } });
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.bf; if (k){ bizOf()[k] = e.target.value; save(); } });
fetch('agent_catalog.json').then(r => r.json()).then(d => { CAT = d; if (!ind()) S.ind = 'trades'; render(); })
  .catch(() => { $('#view').innerHTML = '<div class="empty"><b>Could not load the agent list</b>Refresh the page to try again.</div>'; });
