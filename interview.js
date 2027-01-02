/* Three quick steps: what business, what to fix, where to send the demo. Under a minute. */
(function () {
  const S = window.SYS;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EMAIL = 'jake@higgssystems.co.uk';
  const A = JSON.parse(localStorage.getItem('hs-iv2') || '{}');
  const qs = new URLSearchParams(location.search);
  const pre = qs.get('industry');
  if (pre && !A.industry) A.industry = pre;
  const refParam = qs.get('ref');
  if (refParam) A.ref = refParam.trim().slice(0, 80);
  const ind = () => S.industries.find((x) => x.id === A.industry) || S.industries.at(-1);
  const t = (k, e) => (window.T ? window.T(k, e) : e);
  const IN = t('ind') || {};
  const MO = t('mod') || {};
  const save = () => localStorage.setItem('hs-iv2', JSON.stringify(A));
  const ICON_CHECK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';
  const ICON_BACK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>';
  const ICON_ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  let i = A.industry ? 1 : 0;

  const IVG = {
    hospitality:['Hospitality',['pubs','restaurants','takeaways','hotels','hospitality']],
    trades:['Trades',['trades','construction','cleaning','logistics']],
    beauty:['Beauty & health',['salons','clinics','fitness']],
    care:['Care',['adult-care','childrens-homes','nurseries']]
  };
  // Specific hospitality businesses use the existing hospitality setup, while keeping their own name.
  const hosp=S.industries.find(x=>x.id==='hospitality');
  if(hosp){
    [['pubs','Pubs & inns'],['restaurants','Restaurants & cafés'],['takeaways','Takeaways'],['hotels','Hotels & B&Bs']].forEach(([id,name])=>{
      if(!S.industries.some(x=>x.id===id)) S.industries.push(Object.assign({},hosp,{id:id,name:name}));
    });
  }
  if(A.industry==='care' && !S.industries.some(x=>x.id==='care')) A.industry='adult-care';
  const ivGroup=id=>{for(const [g,v] of Object.entries(IVG)){if(v[1].includes(id))return g;}return 'other';};
  let ivg=A.industry?ivGroup(A.industry):'hospitality';
  IVG.other=['Other businesses',null];
  function ivList(g){
    if(g==='other')return S.industries.filter(x=>ivGroup(x.id)==='other');
    return IVG[g][1].filter(id=>id!=='hospitality'||!hosp).map(id=>S.industries.find(x=>x.id===id)).filter(Boolean);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest && e.target.closest('[data-ivg]');
    if(b){ivg=b.dataset.ivg;render();}
  });

  function render() {
    $('#bar').style.width = Math.min(100, ((i + 1) / 3) * 100) + '%';
    $('#stepNo').textContent = i < 3 ? i + 1 + ' / 3' : 'Done';
    $('#err').textContent = '';
    let h = '';
    if (i === 0) {
      h =
        '<h1>' + t('iv.q1', 'What kind of business are you?') + '</h1>' +
        '<p class="lead" style="margin-top:8px">' + t('iv.tap', 'Tap one.') + '</p>' +
        '<div class="hg"><div class="hg-groups hg-iv-groups" role="group" aria-label="Industry groups">' +
        Object.keys(IVG).map((g) => '<button type="button" class="hg-group" data-ivg="' + g + '" aria-selected="' + (g === ivg) + '"><b>' + esc(IVG[g][0]) + '</b></button>').join('') +
        '</div><div class="hg-iv">' +
        ivList(ivg).map((x) => '<label><input type="radio" name="v" value="' + x.id + '" ' + (A.industry === x.id ? 'checked' : '') + '>' + esc(x.label || IN[x.id] || x.name) + '</label>').join('') +
        '</div></div>';
    }
    if (i === 1) {
      const I = ind();
      const opts = [
        ...(window.LANG === 'en' ? I.pains || [] : []),
        ...(I.modules || []).map((m) => MO[m] || S.modules.find((x) => x.id === m)?.name).filter(Boolean),
      ];
      const uniq = [...new Set(opts)].slice(0, 12);
      h =
        '<h1>' + t('iv.q2', 'What should it sort out for you?') + '</h1>' +
        '<p class="lead" style="margin-top:8px">' + t('iv.tapany', 'Tap any that apply.') + '</p>' +
        '<div class="chips">' +
        uniq.map((o) => '<label><input type="checkbox" value="' + esc(o) + '" ' + ((A.fix || []).includes(o) ? 'checked' : '') + '>' + esc(o[0].toUpperCase() + o.slice(1)) + '</label>').join('') +
        '</div>' +
        '<label class="field-label" for="x">' + t('iv.else', 'Anything else?') + ' <span style="font-weight:400;color:var(--subtle)">' + t('iv.opt', '(optional)') + '</span></label>' +
        '<input class="field-input" id="x" value="' + esc(A.other) + '" placeholder="' + esc(t('iv.ph', 'e.g. we still do the rota on paper')) + '">';
    }
    if (i === 2) {
      const c = A.contact || {};
      h =
        '<h1>' + t('iv.q3', 'Where shall we send your demo?') + '</h1>' +
        '<p class="lead" style="margin-top:8px">' + t('iv.q3sub', 'Free, no obligation.') + '</p>' +
        '<label class="field-label" for="c_name">' + t('iv.name', 'Your name') + '</label>' +
        '<input class="field-input" id="c_name" autocomplete="name" value="' + esc(c.name) + '">' +
        '<label class="field-label" for="c_business">' + t('iv.business', 'Business name') + '</label>' +
        '<input class="field-input" id="c_business" autocomplete="organization" value="' + esc(c.business) + '">' +
        '<label class="field-label" for="c_email">' + t('iv.email', 'Email') + '</label>' +
        '<input class="field-input" id="c_email" type="email" autocomplete="email" inputmode="email" value="' + esc(c.email) + '">' +
        '<label class="field-label" for="c_ref">Referral code (optional)</label>' +
        '<input class="field-input" id="c_ref" autocomplete="off" maxlength="80" value="' + esc(A.ref || '') + '">' +
        '<input class="hp" id="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p style="font-size:.86rem;margin-top:14px">' + t('iv.consent', "We'll use these details to contact you about your demo.") + ' <a href="./privacy.html">' + t('footer.privacy', 'Privacy') + '</a></p>' +
        '<p style="font-size:.86rem;margin-top:6px">' + t('iv.nocard', 'No card needed. Your demo comes by email within 72 hours (weekends not counted).') + '</p>';
    }
    if (i === 3) {
      $('#q').innerHTML =
        '<div style="text-align:center;padding:18px 0">' +
        '<div class="icon-box" style="margin:0 auto 14px;width:56px;height:56px;border-radius:50%">' + ICON_CHECK + '</div>' +
        '<h1>' + t('iv.thanks', "Thanks{name}! We're on it.").replace('{name}', A.contact?.name ? ', ' + esc(A.contact.name) : '') + '</h1>' +
        '<p class="lead" style="margin:12px auto 22px">Your working demo will arrive by email within 72 hours (weekends not counted).</p>' +
        '<a class="btn btn-primary" href="./demos/">Try our live demos while you wait</a>' +
        '</div>';
      return;
    }
    const backBtn = i > 0 ? '<button type="button" class="btn btn-secondary" id="back">' + ICON_BACK + ' ' + t('iv.back', 'Back') + '</button>' : '<span></span>';
    const nextLabel = i === 2 ? t('iv.send', 'Send me my demo') : t('iv.next', 'Next');
    h += '<div class="iv-actions">' + backBtn + '<button type="submit" class="btn btn-primary" id="next">' + nextLabel + ' ' + ICON_ARROW + '</button></div>';
    $('#q').innerHTML = h;
    if ($('#back')) {
      $('#back').onclick = () => {
        collect();
        i--;
        render();
      };
    }
  }

  $('#q').addEventListener('change', (e) => {
    if (i === 0 && e.target.matches('input[name="v"]')) {
      collect();
      i = 1;
      render();
      const heading = $('#q h1');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
    }
  });

  function collect() {
    if (i === 0) {
      const r = document.querySelector('input[name="v"]:checked');
      if (r) A.industry = r.value;
    }
    if (i === 1) {
      A.fix = [...document.querySelectorAll('#q input[type="checkbox"]:checked')].map((x) => x.value);
      A.other = $('#x').value.trim();
    }
    if (i === 2) {
      A.contact = {
        name: $('#c_name').value.trim(),
        business: $('#c_business').value.trim(),
        email: $('#c_email').value.trim(),
      };
      if ($('#c_ref')) A.ref = $('#c_ref').value.trim();
    }
    save();
  }

  $('#q').onsubmit = async (e) => {
    e.preventDefault();
    collect();
    if (i === 0 && !A.industry) return ($('#err').textContent = t('iv.err1', 'Tap one to carry on.'));
    if (i === 2) {
      if (!A.contact.name || !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(A.contact.email)) {
        return ($('#err').textContent = t('iv.err2', 'Just your name and email, so we can send it.'));
      }
      if ($('#hp').value) return;
      const b = $('#next');
      b.disabled = true;
      b.textContent = t('iv.sending', 'Sending…');
      if (!(await send())) {
        b.disabled = false;
        b.textContent = t('iv.send', 'Send me my demo');
        $('#err').innerHTML = t('iv.errSend', "Couldn't send just now. Please try again, or email") + ' <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.';
        return;
      }
    }
    i++;
    render();
    scrollTo(0, 0);
  };

  function brief() {
    const I = ind();
    const c = A.contact;
    return [
      'DEMO REQUEST (website)',
      'Business: ' + (c.business || '-'),
      'Contact: ' + c.name + ' <' + c.email + '>',
      'Industry: ' + I.name + ' [' + I.id + ']',
      'Language: ' + (window.LANG || 'en'),
      'Wants fixed: ' + ((A.fix || []).join('; ') || '-'),
      'Also: ' + (A.other || '-'),
      'Referral: ' + (A.ref || '-'),
    ].join('\n');
  }

  async function send() {
    const text = brief();
    let ok = false;
    const rec = {
      industry: A.industry,
      lang: window.LANG || 'en',
      business: A.contact.business,
      contact: A.contact,
      answers: { fix: A.fix, other: A.other },
      brief: text,
    };
    if (A.ref) rec.referral = { code: A.ref, t: new Date().toISOString() };
    const post = (u, d, ms, h) => {
      const c = new AbortController();
      const k = setTimeout(() => c.abort(), ms);
      return fetch(u, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(d) }).finally(() => clearTimeout(k));
    };
    if (window.HQ_URL) {
      for (let n = 0; n < 3 && !ok; n++) {
        try {
          ok = (await post((window.HQ_URL.replace(/\/$/, '') === 'https://higgs-hq.higgs-district.workers.dev' ? 'https://app.higgssystems.co.uk' : window.HQ_URL.replace(/\/$/, '')) + '/api/brief', rec, 8000)).ok;
        } catch (_) {}
      }
    } else {
      try {
        const r = await fetch('/api/store?k=sys', { cache: 'no-store' });
        if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
          const d = (await r.json()).value || {};
          (d.briefs = d.briefs || []).push({ id: 'b' + Date.now(), t: new Date().toISOString(), stage: 'interviewed', ...rec });
          (d.activity = d.activity || []).push({ t: new Date().toISOString(), who: 'website', text: 'New demo request: ' + (A.contact.business || A.contact.name) });
          ok = (await fetch('/api/store?k=sys', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: d }) })).ok;
        }
      } catch (_) {}
    }
    if (ok) localStorage.removeItem('hs-iv2');
    return ok;
  }

  render();
})();
