/* Home page: hero feed, "See it work" demos, industries and pricing. Data from data.js (window.SYS). */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const row=(t,tag,cls)=>`<div class="row new"><span>${esc(t)}</span><span class="tag ${cls||''}">${esc(tag)}</span></div>`;

// Each demo: steps shown on the left, and per step the rows that appear/change on the phone.
const DEMOS=[
 {id:'care',tab:'Care home',bar:['Rota','Alderfen House · demo'],title:'A sick call at 6am, covered before breakfast',
  sub:'A support worker calls in sick. The system finds who can cover without breaking hours or training rules.',
  steps:[
   ['Callum reports sick for the 8am shift',[['Sat 8am · Callum D.','Sick','bad'],['Sat 8am · 2:1 cover','1 short','warn']]],
   ['System checks who is free, trained and under their hours',[['Tamsin H. · trained, 32h','Free','ok'],['Declan V. · first aid expired','Blocked','bad']]],
   ['Tamsin accepts on her phone',[['Tamsin H. accepted','Covered','ok']]],
   ['Manager sees it logged, with the audit trail',[['Rota updated · 06:14','Saved','ok']]]]},
 {id:'trades',tab:'Trades',bar:['Jobs','Bramblewick Heating · demo'],title:'Quote on site, paid by Friday',
  sub:'From the customer\'s kitchen to money in the bank, without paperwork at night.',
  steps:[
   ['Quote built on site from your price list',[['Boiler service + valve','£185','warn']]],
   ['Customer accepts by text link',[['M. Whitaker accepted','Booked Tue','ok']]],
   ['Job done: photos and gas cert attached',[['Job #214 complete','3 photos','ok']]],
   ['Invoice sent, reminder goes out by itself',[['Invoice #214 · £185','Sent','warn'],['Reminder day 3','Paid','ok']]]]},
 {id:'salon',tab:'Salon',bar:['Bookings','Quillmere Studio · demo'],title:'No-shows down, diary full',
  sub:'Clients book themselves, pay a deposit and get reminders. Gaps get filled from your waiting list.',
  steps:[
   ['Client books online at 11pm',[['Fri 2pm · Cut & colour','Booked','ok']]],
   ['Deposit taken, reminder sent the day before',[['Deposit £15','Paid','ok'],['Reminder · Thu 2pm','Sent','ok']]],
   ['A 4pm client cancels',[['Fri 4pm · Restyle','Cancelled','bad']]],
   ['Waiting list offered the slot; filled in minutes',[['Fri 4pm · Keira W.','Filled','ok']]]]}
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
const IN=window.T('ind')||{};const PAGE={trades:'/trades/',salons:'/salons/',clinics:'/clinics/','adult-care':'/care/','childrens-homes':'/care/'};
$('#indGrid').innerHTML=S.industries.map(i=>{const href=(LANG==='en'&&PAGE[i.id])?PAGE[i.id]:'interview.html?industry='+i.id;return `<a class="ind" href="${href}"><h3>${esc(IN[i.id]||i.name)}</h3>${LANG==='en'?`<span>${esc((i.hook||'').split('.')[0])}</span>`:''}</a>`}).join('');
// Pricing, FINAL, approved by Jake 31 Dec 2026 22:22. Three plans: Standard Lite, Standard (recommended), Bespoke.
const tr=(k,e)=>window.T(k,e);
const incl=(x)=>{const t=window.T('incl')||['Unlimited users, hosting and support','Phone and desktop'];const a=t.slice();if(x==='demo')a.push((window.T('inclDemo'))||'Free working demo first');return a.map(v=>`<li>${esc(v)}</li>`).join('')};
$('#priceGrid').classList.remove('grid3');$('#priceGrid').classList.add('plans');
$('#priceGrid').innerHTML=`<div class="card price plan-lite"><p class="plan-kicker">${esc(tr('price.readyK','Ready-made'))}</p><h3>Higgs Systems Standard Lite</h3><p class="pdesc">${esc(tr('price.liteP','No setup fee.'))}</p><div class="amt">£29<small>${esc(tr('price.perSite',' per site a month'))}</small></div><ul>${incl('')}</ul><a class="btn ghost" href="interview.html">${esc(tr('price.get','Get my free demo'))}</a></div>` + `<div class="card price plan-standard best" data-badge="${esc(tr('price.popular','Recommended'))}"><p class="plan-kicker">${esc(tr('price.readyK','Ready-made'))}</p><h3>Higgs Systems Standard</h3><p class="pdesc">${esc(tr('price.stdP2','£495 setup for 1–9 sites. Free working demo.'))}</p><div class="prow"><b>${esc(tr('price.t1','1 site'))}</b><span>${esc(tr('price.s1','£59 a month'))}</span></div><div class="prow"><b>${esc(tr('price.t2','2–9 sites'))}</b><span>${esc(tr('price.s2','£49 per site a month'))}</span></div><div class="prow"><b>${esc(tr('price.t3','10+ sites'))}</b><span>${esc(tr('price.s3','£39 per site a month · £995 setup'))}</span></div><ul>${incl('demo')}</ul><a class="btn amber" href="interview.html">${esc(tr('price.get','Get my free demo'))}</a></div>` + `<div class="card price plan-bespoke"><p class="plan-kicker">${esc(tr('price.bspK','Built for you'))}</p><h3>Higgs Systems Bespoke</h3><p class="pdesc">${esc(tr('price.bspP','Built around your business.'))}</p><div class="prow"><b>${esc(tr('price.bSmall','Small custom build'))}</b><span>${esc(tr('price.bSmallP','From £7,500'))}</span></div><div class="prow"><b>${esc(tr('price.bLarge','Large multi-site system'))}</b><span>${esc(tr('price.bLargeP','From £37,500'))}</span></div><div class="prow"><b>${esc(tr('price.bMonth','Monthly'))}</b><span>${esc(tr('price.bMonthP','£60 per site a month (min £250)'))}</span></div><p class="pilot">${esc(tr('price.pilot','Paid pilot from £3,000, taken off the setup fee if you go ahead.'))}</p><ul>${incl('')}</ul><a class="btn ghost" href="interview.html">${esc(tr('price.pilotCta','Start a bespoke pilot'))}</a></div>`
 +`<div class="card" style="grid-column:1/-1"><h3>${tr('price.receptH','Coming soon: Receptionist add-on, £49/month')}</h3><p>${tr('price.receptP','One flat price on any package. It answers your website chat and WhatsApp out of hours and puts each enquiry straight into your Customer Book.')}</p></div>`;
// On phones, keep the main button in reach whenever no other one is on screen.
const seen=new Set(),dock=$('#dock');
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));dock.classList.toggle('on',!seen.size)});
['.hero .cta','#see .cta','#industries','#pricing','.final','footer'].forEach(q=>{const el=$(q);if(el)io.observe(el)});
$('#indAll').onclick=e=>{$('#indGrid').classList.add('all');e.target.remove()};
})();
