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
const canvas=$('#dna');if(canvas){
const ctx=canvas.getContext('2d',{alpha:false});
if(ctx){let active=true,raf=0,previous=0,dpr=1,w=0,h=0;
function size(){const b=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,1.5);const width=Math.max(1,Math.round(b.width*dpr)),height=Math.max(1,Math.round(b.height*dpr));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}w=width;h=height}
function draw(ms){size();const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#F5F0FA');g.addColorStop(.46,'#EDE7F7');g.addColorStop(1,'#D8CBEE');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
const glow=ctx.createRadialGradient(w*.55,h*.49,0,w*.55,h*.49,w*.62);glow.addColorStop(0,'rgba(255,255,255,.85)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
const t=reduced.matches?0:ms*.00044,mid=w*.52,amplitude=Math.min(w*.23,125*dpr),pts=[];
for(let i=0;i<=90;i++){const y=h*(i/90*1.12-.06),a=i*.176+t,z=Math.cos(a),x=mid+Math.sin(a)*amplitude,xx=mid-Math.sin(a)*amplitude;pts.push({x,xx,y,z})}
ctx.lineCap='round';
for(const p of pts){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.xx,p.y);ctx.lineWidth=(1.2+.55*(1+p.z))*dpr;ctx.strokeStyle='rgba(115,91,180,'+(.16+.18*(1+p.z)/2)+')';ctx.stroke()}
for(let strand=0;strand<2;strand++){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],z=strand?-b.z:b.z;ctx.beginPath();ctx.moveTo(strand?a.xx:a.x,a.y);ctx.lineTo(strand?b.xx:b.x,b.y);ctx.lineWidth=(2.5+(z+1)*1.4)*dpr;ctx.strokeStyle=z>0?'rgba(255,255,255,.96)':'rgba(113,88,176,.83)';ctx.stroke()}}
for(let i=0;i<pts.length;i+=2){const p=pts[i];for(let strand=0;strand<2;strand++){const z=strand?-p.z:p.z;ctx.beginPath();ctx.arc(strand?p.xx:p.x,p.y,(2.3+(1+z)*.8)*dpr,0,Math.PI*2);ctx.fillStyle=z>0?'#FFFFFF':'#9884D0';ctx.fill()}}}
function frame(t){if(!active||document.hidden)return;if(t-previous>=32||!previous){previous=t;draw(t)}raf=requestAnimationFrame(frame)}
function start(){cancelAnimationFrame(raf);if(active&&!document.hidden){if(reduced.matches)draw(0);else raf=requestAnimationFrame(frame)}}
document.addEventListener('visibilitychange',start);if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{active=e.isIntersecting;start()},{threshold:0}).observe(canvas);addEventListener('resize',start);reduced.addEventListener?.('change',start);start()}}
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
