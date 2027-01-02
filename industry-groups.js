/* Grouped industry picker and navigation for Higgs Systems. */
(function(){
 'use strict';
 if(window.self!==window.top){
  try{
   if(window.frameElement && window.frameElement.classList.contains('hg-frame')){
    document.documentElement.classList.add('hg-embedded');
    document.addEventListener('click',function(e){
     var a=e.target.closest && e.target.closest('a[href]');
     if(!a||e.defaultPrevented||a.target)return;
     var u=new URL(a.href,location.href);
     if((u.protocol==='http:'||u.protocol==='https:') && !(u.pathname===location.pathname&&u.search===location.search&&u.hash)){
       e.preventDefault();window.top.location.href=u.href;
     }
    });
   }
  }catch(err){}
 }

 var all=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 all('[data-hg-picker]').forEach(function(p){
  var tabs=all('[data-hg-tab]',p),panels=all('[data-hg-panel]',p),view=p.querySelector('[data-hg-view]');
  function select(id,focus){
   if(!tabs.some(function(t){return t.dataset.hgTab===id;}))return false;
   tabs.forEach(function(t){var on=t.dataset.hgTab===id;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;if(on&&focus)t.focus({preventScroll:true});});
   panels.forEach(function(x){x.hidden=x.dataset.hgPanel!==id;});
   if(view){view.hidden=true;view.querySelector('[data-hg-frame]').innerHTML='';all('[data-hg-biz]',p).forEach(function(b){b.removeAttribute('aria-pressed');});}
   return true;
  }
  tabs.forEach(function(t,i){
   t.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();select(t.dataset.hgTab);
    if(p.hasAttribute('data-hg-hash')&&history.replaceState)history.replaceState(history.state,'','#'+t.dataset.hgTab);
   });
   t.addEventListener('keydown',function(e){
    var j=-1,k=e.key;
    if(k==='ArrowRight'||k==='ArrowDown')j=(i+1)%tabs.length;
    if(k==='ArrowLeft'||k==='ArrowUp')j=(i-1+tabs.length)%tabs.length;
    if(k==='Home')j=0;if(k==='End')j=tabs.length-1;
    if(k===' '){e.preventDefault();select(t.dataset.hgTab);return;}
    if(j>=0){e.preventDefault();select(tabs[j].dataset.hgTab,true);}
   });
  });
  if(view)all('[data-hg-biz]',p).forEach(function(b){
   b.setAttribute('role','button');
   b.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();b.click();}});
   b.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
    e.preventDefault();
    all('[data-hg-biz]',p).forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
    view.querySelector('[data-hg-title]').textContent=b.dataset.name;
    view.querySelector('[data-hg-desc]').textContent=b.dataset.desc;
    view.querySelector('[data-hg-open]').href=b.getAttribute('href');
    view.querySelector('[data-hg-info]').href=b.dataset.info;
    var slot=view.querySelector('[data-hg-frame]');slot.innerHTML='';
    var f=document.createElement('iframe');f.className='hg-frame';f.title=b.dataset.name+' · Higgs Systems working demo';f.src=b.getAttribute('href');slot.appendChild(f);
    b.closest('[data-hg-panel]').appendChild(view);view.hidden=false;
    view.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
   });
  });
  select(p.getAttribute('data-hg-initial')||tabs[0].dataset.hgTab);
  if(p.hasAttribute('data-hg-hash')){
   var hash=function(){
    var h='';try{h=decodeURIComponent(location.hash.slice(1));}catch(e){return;}
    if(select(h)){p.scrollIntoView({block:'start'});return;}
    var target=h&&document.getElementById(h);
    if(target){var panel=target.closest('[data-hg-panel]');if(panel)select(panel.dataset.hgPanel);else if(h==='industry-hospitality')select('hospitality');}
   };
   hash();window.addEventListener('hashchange',hash);
  }
 });
 all('[data-hg-menu]').forEach(function(m){
  var tabs=all('[data-hg-menu-tab]',m);
  function pick(id){
   tabs.forEach(function(t){t.setAttribute('aria-pressed',String(t.dataset.hgMenuTab===id));});
   all('[data-hg-menu-panel]',m).forEach(function(x){x.hidden=x.dataset.hgMenuPanel!==id;});
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){pick(t.dataset.hgMenuTab);});});
  pick(m.getAttribute('data-hg-menu'));
 });
 all('.hg-desk').forEach(function(d){
  var timer;
  d.addEventListener('mouseenter',function(){clearTimeout(timer);d.classList.add('hg-open');});
  d.addEventListener('mouseleave',function(){clearTimeout(timer);timer=setTimeout(function(){d.classList.remove('hg-open');},160);});
  d.addEventListener('focusin',function(){clearTimeout(timer);d.classList.add('hg-open');});
  d.addEventListener('focusout',function(e){if(!d.contains(e.relatedTarget))d.classList.remove('hg-open');});
  d.addEventListener('keydown',function(e){
   if(e.key==='Escape'){d.classList.remove('hg-open');}
   if(e.key==='ArrowDown'&&e.target===d.querySelector('a')){var first=d.querySelector('.hg-drop button');if(first){e.preventDefault();d.classList.add('hg-open');first.focus();}}
  });
 });
 document.addEventListener('click',function(e){all('.hg-desk.hg-open').forEach(function(d){if(!d.contains(e.target))d.classList.remove('hg-open');});});
 all('.hg-sib').forEach(function(s){
  var cur=s.querySelector('[aria-current="page"]');
  if(cur){var r=cur.getBoundingClientRect(),sr=s.getBoundingClientRect();if(r.right>sr.right-22||r.left<sr.left)s.scrollLeft+=r.left-sr.left-14;}
 });
})();
