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
const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});
if(ctx){
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const stars=Array.from({length:38},(_,i)=>({x:((i*67.31)%97)/97,y:((i*41.17+19)%101)/101,size:.5+(i%4)*.31,phase:i*1.71}));
let w=0,h=0,ratio=1,visible=true,raf=0,previous=0;
function size(){
const b=canvas.getBoundingClientRect();if(b.width<2||b.height<2)return false;
const d=Math.min(window.devicePixelRatio||1,1.5),cw=Math.round(b.width*d),ch=Math.round(b.height*d);
if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
ratio=d;w=b.width;h=b.height;ctx.setTransform(d,0,0,d,0,0);return true;
}
function paint(seconds){
if(!size())return;
const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#081e30');bg.addColorStop(.52,'#173553');bg.addColorStop(1,'#292d58');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
const halo=ctx.createRadialGradient(w*.53,h*.47,8,w*.53,h*.47,Math.max(w,h)*.66);
halo.addColorStop(0,'rgba(139,200,231,.27)');halo.addColorStop(.46,'rgba(82,122,191,.12)');halo.addColorStop(1,'rgba(29,42,79,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
for(const star of stars){
const twinkle=.34+.24*Math.sin(seconds*.36+star.phase);ctx.beginPath();
ctx.arc(star.x*w,star.y*h,star.size,0,Math.PI*2);
ctx.fillStyle='rgba(220,241,255,'+twinkle.toFixed(3)+')';ctx.fill();
}
const centerX=w*.52,centerY=h*.50;
const height=Math.min(h*.88,530),radius=Math.min(w*.21,96),rotation=seconds*.255+.55;
const count=84,rungCount=22,items=[];
function point(p,strand){
const a=p*Math.PI*4.65+rotation+(strand?Math.PI:0);
const z=Math.sin(a),perspective=1+z*.15;
return {x:centerX+Math.cos(a)*radius*perspective,y:centerY+(p-.5)*height*(1+z*.035),z};
}
for(let i=0;i<count;i++){
const p=i/count,q=(i+1)/count;
for(let strand=0;strand<2;strand++){
const a=point(p,strand),b=point(q,strand);
items.push({type:'strand',a,b,strand,z:(a.z+b.z)/2});
}}
for(let i=1;i<rungCount;i++){
const p=i/rungCount,a=point(p,0),b=point(p,1);
items.push({type:'rung',a,b,z:0,index:i});
}
items.sort((a,b)=>a.z-b.z);
ctx.lineCap='round';ctx.lineJoin='round';
function segment(a,b){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
for(const item of items){
const a=item.a,b=item.b;
if(item.type==='rung'){
const grd=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
const amber=item.index%3===0;
grd.addColorStop(0,amber?'rgba(255,195,159,.80)':'rgba(178,227,226,.79)');
grd.addColorStop(.50,'rgba(226,236,247,.64)');
grd.addColorStop(1,amber?'rgba(184,198,244,.78)':'rgba(237,186,223,.72)');
ctx.shadowBlur=5;ctx.shadowColor='rgba(179,223,254,.22)';ctx.strokeStyle=grd;ctx.lineWidth=2.1;segment(a,b);
ctx.shadowBlur=0;
}else{
const near=Math.max(0,Math.min(1,(item.z+1)/2));
const c=item.strand?[Math.round(86+147*near),Math.round(81+104*near),Math.round(150+80*near)]:[Math.round(31+64*near),Math.round(101+126*near),Math.round(135+103*near)];
ctx.shadowColor=item.strand?'rgba(225,144,225,.47)':'rgba(103,213,242,.43)';
ctx.shadowBlur=near*13;ctx.strokeStyle='rgba(9,23,51,.46)';ctx.lineWidth=10+near*2.4;segment(a,b);
ctx.strokeStyle='rgb('+c.join(',')+')';ctx.lineWidth=6.4+near*2.2;segment(a,b);
ctx.shadowBlur=0;ctx.strokeStyle='rgba(246,252,255,'+(.13+near*.40).toFixed(3)+')';
ctx.lineWidth=1.1+near*.55;segment({x:a.x-1.5,y:a.y-1},{x:b.x-1.5,y:b.y-1});
}}
for(let i=1;i<rungCount;i++){
const p=i/rungCount;
for(let strand=0;strand<2;strand++){
const node=point(p,strand);if(node.z<-.35)continue;
const rad=2.5+Math.max(0,node.z)*1.4;
const g=ctx.createRadialGradient(node.x-rad*.32,node.y-rad*.32,.2,node.x,node.y,rad*1.7);
g.addColorStop(0,'#FFFFFF');g.addColorStop(.34,strand?'#E8CAE9':'#ABE9EE');
g.addColorStop(1,strand?'rgba(171,108,189,0)':'rgba(85,175,206,0)');
ctx.fillStyle=g;ctx.beginPath();ctx.arc(node.x,node.y,rad*1.7,0,Math.PI*2);ctx.fill();
}}
const vignette=ctx.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.23,w*.5,h*.5,Math.max(w,h)*.8);
vignette.addColorStop(0,'rgba(6,16,29,0)');vignette.addColorStop(1,'rgba(4,13,29,.40)');
ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}
function frame(ms){
if(document.hidden||!visible||motion.matches){raf=0;return}
if(!previous||ms-previous>39){previous=ms;paint(ms/1000)}
raf=requestAnimationFrame(frame);
}
function restart(){
cancelAnimationFrame(raf);raf=0;previous=0;
if(document.hidden||!visible)return;
if(motion.matches)paint(0);else raf=requestAnimationFrame(frame);
}
if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()},{threshold:0}).observe(canvas);
document.addEventListener('visibilitychange',restart);
motion.addEventListener?.('change',restart);
if('ResizeObserver'in window)new ResizeObserver(()=>{if(motion.matches)paint(0)}).observe(canvas);
else window.addEventListener('resize',restart);
restart();
}}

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
