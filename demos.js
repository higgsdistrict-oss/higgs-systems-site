/* Home page: hero feed, "See it work" demos, industries and pricing. Data from data.js (window.SYS). */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const row=(t,tag,cls)=>`<div class="row new"><span>${esc(t)}</span><span class="tag ${cls||''}">${esc(tag)}</span></div>`;

// Each demo: steps shown on the left, and per step the rows that appear/change on the phone.
const DEMOS=[
 {id:'care',tab:'Care home',bar:['Rota','Oak Lodge · demo'],title:'A sick call at 6am, covered before breakfast',
  sub:'A support worker calls in sick. The system finds who can cover without breaking hours or training rules.',
  steps:[
   ['Sam reports sick for the 8am shift',[['Sat 8am · Sam K.','Sick','bad'],['Sat 8am · 2:1 cover','1 short','warn']]],
   ['System checks who is free, trained and under their hours',[['Priya R. · trained, 32h','Free','ok'],['Dan M. · first aid expired','Blocked','bad']]],
   ['Priya accepts on her phone',[['Priya R. accepted','Covered','ok']]],
   ['Manager sees it logged, with the audit trail',[['Rota updated · 06:14','Saved','ok']]]]},
 {id:'trades',tab:'Trades',bar:['Jobs','Hollis Plumbing · demo'],title:'Quote on site, paid by Friday',
  sub:'From the customer\'s kitchen to money in the bank, without paperwork at night.',
  steps:[
   ['Quote built on site from your price list',[['Boiler service + valve','£185','warn']]],
   ['Customer accepts by text link',[['Mrs Adams accepted','Booked Tue','ok']]],
   ['Job done: photos and gas cert attached',[['Job #214 complete','3 photos','ok']]],
   ['Invoice sent, reminder goes out by itself',[['Invoice #214 · £185','Sent','warn'],['Reminder day 3','Paid','ok']]]]},
 {id:'salon',tab:'Salon',bar:['Bookings','Studio Nine · demo'],title:'No-shows down, diary full',
  sub:'Clients book themselves, pay a deposit and get reminders. Gaps get filled from your waiting list.',
  steps:[
   ['Client books online at 11pm',[['Fri 2pm · Cut & colour','Booked','ok']]],
   ['Deposit taken, reminder sent the day before',[['Deposit £15','Paid','ok'],['Reminder · Thu 2pm','Sent','ok']]],
   ['A 4pm client cancels',[['Fri 4pm · Restyle','Cancelled','bad']]],
   ['Waiting list offered the slot; filled in minutes',[['Fri 4pm · Jess T.','Filled','ok']]]]}
];

applyI18n();langSwitcher($('#lang'));
const TD=window.T('demos');if(TD)TD.forEach((t,k)=>{Object.assign(DEMOS[k],{tab:t[0],bar:[t[1],DEMOS[k].bar[1]],title:t[2],sub:t[3],steps:t[4]})});
const TF=window.T('faq');if(TF)$('#faq').innerHTML=TF.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
// Each example links to the working demo a visitor can use themselves (published at /demos/).
const TRY={care:'care',trades:'quote',salon:'book'};
function show(d){ // everything visible straight away, so the phone is never empty
  $('#dTitle').textContent=d.title;$('#dSub').textContent=d.sub;$('#dTry').href='demos/'+TRY[d.id]+'/';
  $('#dBar').innerHTML=`${esc(d.bar[0])}<small>${esc(d.bar[1])}</small>`;
  $('#dSteps').innerHTML=d.steps.map(x=>`<li>${esc(x[0])}</li>`).join('');
  $('#dFeed').innerHTML=d.steps.map((x,k)=>x[1].map(r=>row(...r).replace('class="row new"',`class="row" data-s="${k}"`)).join('')).join('');
}
function play(d){
  show(d);if(reduce)return;
  const rows=[...$('#dFeed').children];rows.forEach(r=>r.classList.add('wait'));
  clearTimeout(play.t);let i=0;
  const next=()=>{
    if(i>=d.steps.length)return;
    [...$('#dSteps').children].forEach((li,k)=>li.classList.toggle('on',k===i));
    rows.forEach(r=>{if(+r.dataset.s===i)r.classList.remove('wait')});
    i++;play.t=setTimeout(next,1400);
  };next();
}
const tabs=$('#demoTabs');
tabs.innerHTML=DEMOS.map((d,k)=>`<button class="tab" role="tab" aria-selected="${k===0}" data-k="${k}">${esc(d.tab)}</button>`).join('');
let cur=0;
tabs.onclick=e=>{const b=e.target.closest('.tab');if(!b)return;cur=+b.dataset.k;tabs.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t===b));play(DEMOS[cur])};
$('#dReplay').onclick=()=>play(DEMOS[cur]);
// Start the demo when it scrolls into view (and allow ?demo=trades for screenshots/videos)
const want=new URLSearchParams(location.search).get('demo');
if(want){cur=Math.max(0,DEMOS.findIndex(d=>d.id===want));tabs.querySelectorAll('.tab').forEach((t,k)=>t.setAttribute('aria-selected',k===cur))}
show(DEMOS[cur]);
let started=false;new IntersectionObserver(es=>{if(es[0].isIntersecting&&!started){started=true;play(DEMOS[cur])}},{rootMargin:'0px 0px -10% 0px'}).observe($('#dFeed').closest('.phone'));

// Hero phone: the trades example, already filled in (same rows as "See it work", so it is translated too)
const HD=DEMOS.find(d=>d.id==='trades'),HERO=HD.steps.flatMap(x=>x[1]).slice(0,6);
$('#heroBar').textContent=HD.bar[0];$('#heroSub').textContent=HD.bar[1];
const HS=window.T('hero.stats')||['Done','Due','Late'];
$('#heroStats').innerHTML=[['12','ok'],['2','warn'],['0','']].map(([n,c],k)=>`<div class="${c}"><b>${n}</b><span>${esc(HS[k])}</span></div>`).join('');
$('#heroFeed').innerHTML=HERO.map((r,k)=>row(...r).replace('class="row new"',`class="row in" style="--k:${k}"`)).join('');

// Industries + pricing
const S=window.SYS||{industries:[],tiers:{}};
const IN=window.T('ind')||{};$('#indGrid').innerHTML=S.industries.map(i=>`<a class="ind" href="interview.html?industry=${i.id}"><h3>${esc(IN[i.id]||i.name)}</h3>${LANG==='en'?`<span>${esc((i.hook||'').split('.')[0])}</span>`:''}</a>`).join('');
const tr=(k,e)=>window.T(k,e),TT=window.T('tiers')||{};const T=S.tiers,P=[
 ['essentials',['Up to 3 tools (e.g. bookings, reminders, invoices)','One location, unlimited staff','Phone and desktop','Email support','1 change a month included','Reminders sent for you, automatically','Reply within 2 working days']],
 ['professional',['Up to 7 tools, shaped to your workflow','Up to 3 locations','Customer or family portal','Owner dashboard and reports','Records moved over for you','3 changes a month included','Payments chased for you, automatically','Reply within 1 working day'],true],
 ['bespoke',['Any tools you need','Multiple sites and teams','Links to your other software','Compliance packs and audits','Priority support','Up to 10 changes a month','Your own automations, built for you','Reply the same working day']]];
$('#priceGrid').innerHTML=P.map(([k,f,best])=>{const t=T[k]||{};return `<div class="card price ${best?'best':''}" ${best?`data-badge="${esc(tr('price.popular','Recommended'))}"`:''}><h3>${esc(t.name||k)}</h3><div class="amt">£${t.monthly}<small>${tr('price.month','/month')}</small></div><span style="color:var(--muted)">${k==='bespoke'?tr('price.from','from '):''}£${(t.setup||0).toLocaleString('en-GB')} ${tr('price.setup','setup')}</span><ul>${(TT[k]||f).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="btn ${best?'amber':'ghost'}" href="interview.html">${tr('price.get','Get my free demo')}</a></div>`}).join('')
 +(T.outright?`<div class="card" style="grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap"><div><h3>${tr('price.outrightH','Rather own it outright?')}</h3><p>${tr('price.outrightP','One payment from £{from}, optional care plan £{care}/month for hosting, backups and changes.').replace('{from}',T.outright.from.toLocaleString('en-GB')).replace('{care}',T.outright.care_monthly)}</p></div><a class="btn ghost" href="interview.html">${tr('price.ask','Ask about it')}</a></div>`:'');
// Payment links, for clients who have agreed their system in writing (see terms.html). Kept out of the plan cards on purpose.
const payRow=(n,p,a,b)=>p?`<div class="payrow"><b>${esc(n)}</b><span class="paynow"><a href="${p.setup}" target="_blank" rel="noopener">${a}</a><a href="${p.monthly}" target="_blank" rel="noopener">${b}</a></span></div>`:'';
$('#payList').innerHTML=P.map(([k])=>payRow((T[k]||{}).name||k,(T[k]||{}).pay,tr('price.paySetup','Pay setup'),tr('price.payMonth','Pay monthly'))).join('')
 +(T.outright?payRow(T.outright.name,T.outright.pay,tr('price.payOwn','Buy outright'),tr('price.payCare','Care plan')):'');
// On phones, keep the main button in reach whenever no other one is on screen.
const seen=new Set(),dock=$('#dock');
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));dock.classList.toggle('on',!seen.size)});
['.hero .cta','#industries','#pricing','.final','footer'].forEach(q=>io.observe($(q)));
$('#indAll').onclick=e=>{$('#indGrid').classList.add('all');e.target.remove()};
})();
