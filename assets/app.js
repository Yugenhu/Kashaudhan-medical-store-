'use strict';
const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('#menu'),nav=$('#nav');
function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false')}
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){closeMenu();menu.focus()}});
matchMedia('(min-width:1051px)').addEventListener('change',e=>{if(e.matches)closeMenu()});
function pref(){try{return localStorage.getItem('kasodhan-consent')}catch{return null}}
function consent(v){try{localStorage.setItem('kasodhan-consent',v)}catch{}if($('#consent'))$('#consent').hidden=true}
if($('#consent')&&!pref())$('#consent').hidden=false;
$('#accept')?.addEventListener('click',()=>consent('all'));
$('#essential')?.addEventListener('click',()=>consent('essential'));
$('#reset-consent')?.addEventListener('click',()=>{try{localStorage.removeItem('kasodhan-consent')}catch{}if($('#consent'))$('#consent').hidden=false});
if(!reduced.matches){document.querySelectorAll('[data-words]').forEach(el=>el.classList.add('heading-enter'));if('IntersectionObserver'in window){document.body.classList.add('enhanced');const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');obs.unobserve(e.target)}}),{threshold:.03});document.querySelectorAll('.reveal').forEach(e=>obs.observe(e))}}
const clock=$('[data-live-clock]');if(clock){
const fmt=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});
const tick=()=>{clock.textContent=fmt.format(new Date())};
tick();setInterval(tick,1000)}
// The local still is visible immediately, including when motion is disabled.
const orbit = $('.human-visual');
if (orbit) {
  const video = orbit.querySelector('video');
  const toggle = orbit.querySelector('button');
  let inView = !('IntersectionObserver' in window);
  let pausedByUser = false;
  let failed = false;

  function showControl(playing) {
    toggle.hidden = reduced.matches || failed;
    toggle.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
  }

  function syncMotion() {
    if (failed || reduced.matches || pausedByUser || !inView || document.hidden) {
      video.pause();
      if (reduced.matches || failed) video.classList.remove('has-frame');
      if (reduced.matches || failed) toggle.hidden = true;
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(error => {
      if (error.name === 'AbortError' || failed) return;
      showControl(false);
    });
  }

  video.addEventListener('playing', () => {
    video.classList.add('has-frame');
    showControl(true);
  });
  video.addEventListener('pause', () => showControl(false));
  video.addEventListener('error', () => { failed = true; syncMotion(); });
  toggle.addEventListener('click', () => {
    pausedByUser = !video.paused;
    syncMotion();
  });
  reduced.addEventListener('change', () => { pausedByUser = false; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    }).observe(orbit);
  } else {
    syncMotion();
  }
}

const formatDate=s=>{const d=new Date(s);return Number.isNaN(d.getTime())?null:new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).format(d)+' IST'};
async function loadStock(){const grid=$('#stock-grid'),status=$('#stock-status'),updated=$('#stock-updated');let rows=[];
try{const res=await fetch(window.KASODHAN_CONFIG?.stockEndpoint||'stock.json',{cache:'no-store'});if(!res.ok)throw Error('Inventory fetch failed');const data=await res.json();if(!Array.isArray(data))throw Error('Invalid inventory');
rows=data.filter(r=>r&&typeof r.name==='string');const latest=rows.filter(r=>r.status!=='To verify'&&r.updated).map(r=>new Date(r.updated)).filter(d=>!Number.isNaN(d.getTime())).sort((a,b)=>b-a)[0];if(updated)updated.textContent=latest?'Last verified stock update: '+formatDate(latest.toISOString()):'Last verified stock update: Awaiting store verification';
const cat=$('#category');[...new Set(rows.map(r=>r.category).filter(Boolean))].forEach(c=>cat.add(new Option(c,c)));
function render(){const q=$('#search').value.trim().toLowerCase(),c=cat.value,a=$('#availability').value;const matches=rows.filter(r=>(r.name+' '+(r.brand||'')).toLowerCase().includes(q)&&(!c||r.category===c)&&(!a||r.status===a));
grid.replaceChildren();status.textContent=rows.length?(matches.length+' catalogue item'+(matches.length===1?'':'s')+' shown'):'No inventory has been published yet. Please contact the store.';
for(const r of matches){const card=document.createElement('article');card.className='card';const h=document.createElement('h2');h.textContent=r.name;
const meta=document.createElement('p');const verified=r.status==='In stock'||r.status==='Out of stock';meta.textContent=[r.brand,r.category,verified&&r.mrp!=null?'MRP ₹'+r.mrp:null,verified&&r.updated?'Updated: '+(formatDate(r.updated)||'Awaiting update'):null].filter(Boolean).join(' · ');
const badge=document.createElement('p');badge.textContent=verified?r.status:'Sample · unverified';badge.className='stock-badge';
const a=document.createElement('a');a.textContent='Ask the store →';a.href='https://wa.me/919956558028?text='+encodeURIComponent('Please confirm '+r.name+' availability and price.');
card.append(h,meta,badge,a);grid.append(card)}}
['search','category','availability'].forEach(id=>$('#'+id)?.addEventListener(id==='search'?'input':'change',render));render()
}catch{status.textContent='Inventory unavailable. Contact the store to confirm medicine availability.';if(updated)updated.textContent='Last stock update: Unavailable'}}
if($('#stock-grid')){const cfg=document.createElement('script');cfg.src='assets/config.js';cfg.onload=loadStock;cfg.onerror=loadStock;document.head.append(cfg)}

const detailFooter=document.querySelector('.footer-end');
if(detailFooter){
fetch('/api/pharmacist',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
const date=data?.profile?.updated;if(!date)return;
const d=new Date(date);if(Number.isNaN(d.getTime()))return;
const stamp=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).format(d);
const el=document.createElement('span');el.className='details-updated';el.textContent='Pharmacist details last updated · '+stamp+' IST';
detailFooter.prepend(el);
}).catch(()=>{/* No verified update timestamp: keep footer clean. */});
}
