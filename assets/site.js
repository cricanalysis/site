
(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.worm').forEach(w=>{
  const pts=JSON.parse(w.querySelector('.worm-data').textContent),line=w.querySelector('.line'),ball=w.querySelector('.ball'),
    who=w.querySelector('.who'),num=w.querySelector('.num'),over=w.querySelector('.over'),wk=[...w.querySelectorAll('.wk')],A=w.dataset.a,B=w.dataset.b,
    bat={1:w.dataset.bat1,2:w.dataset.bat2},tip=w.querySelector('.tip'),plot=w.querySelector('.plot');
  // show(i): the chart as it stood at ball i. scrub=true (the reader is pointing at it) keeps the whole line and adds the tooltip.
  const show=(i,scrub)=>{const [x,y,p,inn,b,r,k,fin]=pts[i],lead=(p>=50?A:B),pc=Math.max(p,100-p)+'%',sc=bat[inn]+' '+(k==10?r+' all out':r+'/'+k),
      ov=fin?'final result':(inn==1?'1st':'2nd')+' innings, over '+Math.floor(b/6)+'.'+(b%6);
    line.style.clipPath=scrub?'none':'inset(0 '+(100-x)+'% 0 0)';ball.style.left=x+'%';ball.style.top=y+'%';
    who.textContent=lead;num.textContent=pc;over.textContent=sc+', '+ov;
    wk.forEach(e=>e.classList.toggle('on',scrub||+e.dataset.x<=x));
    tip.hidden=!scrub;
    if(scrub){tip.textContent='';[[lead+' '+pc,'b'],[sc,'span'],[fin?'Final result':ov+' (ball '+b+')','span']].forEach(([t,tag])=>{const d=document.createElement(tag);d.textContent=t;tip.appendChild(d);});
      tip.style.left=x+'%';tip.style.top=y+'%';tip.dataset.side=x<24?'l':x>76?'r':'c';tip.dataset.v=y<42?'below':'above';}};
  let raf;
  const play=()=>{cancelAnimationFrame(raf);w.classList.add('js');const t0=performance.now(),D=8000;
    const step=t=>{const k=Math.min(1,(t-t0)/D);show(Math.round(k*(pts.length-1)));if(k<1)raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);};
  const point=e=>{cancelAnimationFrame(raf);w.classList.add('js');const r=plot.getBoundingClientRect(),x=100*(e.clientX-r.left)/r.width;
    let best=0;pts.forEach((p,i)=>{if(Math.abs(p[0]-x)<Math.abs(pts[best][0]-x))best=i;});show(best,true);};
  plot.addEventListener('pointermove',point);plot.addEventListener('pointerdown',point);
  plot.addEventListener('pointerleave',()=>{show(pts.length-1,true);tip.hidden=true;});
  w.querySelector('.replay').addEventListener('click',play);
  // each chart plays once, when it first scrolls into view
  if(!still){if('IntersectionObserver' in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();play();}},{threshold:.35});o.observe(w);}else play();}
});
if(!still&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('go');
    e.target.querySelectorAll('[data-n]').forEach(n=>{const end=+n.dataset.n,from=+(n.dataset.from||0),suf=n.dataset.suf||'',t0=performance.now();
      const s=t=>{const k=Math.min(1,(t-t0)/1000);n.textContent=Math.round(from+(end-from)*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(s);};requestAnimationFrame(s);});
  }),{threshold:.08});
  document.querySelectorAll('.anim').forEach(e=>{e.classList.add('pre');io.observe(e);});
}
const times=document.querySelectorAll('time[data-ts]');
document.querySelectorAll('[data-day]').forEach(e=>{const d=new Date(+e.dataset.day*1000);if(!isNaN(d))e.textContent=d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}).replace(',','');});
times.forEach(t=>{const d=new Date(+t.dataset.ts*1000);if(!isNaN(d))t.textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});});
if(times.length&&document.getElementById('tz'))document.getElementById('tz').textContent='Start times are shown in your local time.';
if(times.length)document.querySelectorAll('.tzs').forEach(e=>e.textContent='(your local time)');
document.querySelectorAll('.share .copy').forEach(b=>b.addEventListener('click',()=>{const u=b.dataset.url,
  done=()=>{b.textContent='Link copied';setTimeout(()=>b.textContent='Copy link',2000);},ask=()=>prompt('Copy this link',u);
  navigator.clipboard?navigator.clipboard.writeText(u).then(done,ask):ask();}));
const openTarget=()=>{const t=location.hash&&document.getElementById(location.hash.slice(1));if(t&&t.tagName==='DETAILS'){t.open=true;t.scrollIntoView();}};
addEventListener('hashchange',openTarget);openTarget();
// The email lock (owner, 2026-12-03). A number for a match not yet decided (.lk) stays blurred until this device is open,
// which happens only once the address is confirmed (ca_ok: Kit's confirm link lands on /confirmed/, and every link in the
// 5 PM email carries utm_source=email). No free day since 2026-12-06 (owner: "They should confirm and then see the numbers"):
// re-entering an address, confirmed or not, no longer opens anything. That one note is all that is kept, on this device only,
// with no address. A browser that keeps nothing stays locked, except on the page an email link opened (owner, 2026-12-12).
// The head script sets html.open before the first paint;
// this part draws the box and redraws after Back.
const store=(()=>{try{localStorage.setItem('ca_t','1');localStorage.removeItem('ca_t');return localStorage}catch(e){return null}})(),
  root=document.documentElement;
const viaEmail=location.pathname.indexOf('/confirmed')===0||new URLSearchParams(location.search).get('utm_source')==='email';
if(store&&viaEmail)store.setItem('ca_ok','1');
if(store)store.removeItem('ca_day');
const form=b=>`<form method="post" action="https://app.kit.com/forms/10250070/subscriptions"><label class="sr" for="gate-email">Email address</label><input id="gate-email" name="email_address" type="email" required autocomplete="email" placeholder="you@example.com"><button type="submit">${b}</button></form>`,
  small=`<p class="note">For readers aged 18 or over. Your address is used only for our emails. See the <a href="https://cricanalysis.co.in/#privacy">privacy policy</a>.</p>`;
const box={fresh:`<h3>Subscribe free to see the numbers</h3><p>Enter your email, then tap the link we send you. Each team's chance of winning opens as soon as you confirm. You also get our free email at about 5 PM Indian time with tomorrow's early calls.</p>`
    +form('Subscribe')+`<p class="note">Already subscribed? Tap the link in our confirmation email, or any link in our 5 PM email, on this device. Not there? Look in Spam or Promotions.</p>`+small};
const state=()=>(store?store.getItem('ca_ok'):viaEmail)?'open':'fresh';
const apply=()=>{const st=state(),g=document.querySelector('.gate'),shut=st!=='open'&&!!g&&!!document.querySelector('.lk');
  root.classList.toggle('open',st==='open');
  if(g){g.hidden=!shut;if(shut&&g.dataset.st!==st){g.innerHTML=box[st];g.dataset.st=st;}}
  document.querySelectorAll('.signup').forEach(e=>e.hidden=shut);};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.lk,a[href$="#emails"],a.back'),g=document.querySelector('.gate');
  if(!t)return;
  if(t.classList.contains('back')){if(history.length>1){e.preventDefault();history.back();}return;}
  if(g&&!g.hidden){e.preventDefault();g.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});const i=g.querySelector('input');if(i)i.focus({preventScroll:true});}});
addEventListener('pageshow',e=>{if(e.persisted)apply();});
apply();
// New or returning (owner, 2026-12-07: "add the exact count for returning visitors"). One more note on this device, ca_n =
// "visits,hour of the last page". A page opened 8 hours or more after the last one is a new visit. GoatCounter is told only
// visitor-new or visitor-returning-N, once a visit; a confirmed reader with no note yet has been here before. The ad tag (q) is
// left off, or every ad click would be counted twice. Nothing is kept or sent where GoatCounter itself would not count.
const visit=()=>{const g=window.goatcounter;if(!store||!g||!g.url||g.filter())return;
  const hour=Math.floor(Date.now()/36e5),old=(store.getItem('ca_n')||'').split(','),n=+old[0]||(store.getItem('ca_ok')?1:0),
    again=!old[1]||hour-old[1]>=8;
  store.setItem('ca_n',(again?n+1:n)+','+hour);
  if(!again)return;
  const u=new URL(g.url({path:n?'visitor-returning-'+Math.min(n+1,10):'visitor-new',title:n?'Returning visitor':'New visitor',referrer:'',event:true}));
  u.searchParams.delete('q');navigator.sendBeacon(u);},
  gc=document.querySelector('script[data-goatcounter]'),
  whenSeen=()=>document.visibilityState==='hidden'?document.addEventListener('visibilitychange',whenSeen,{once:true}):visit();
if(gc)window.goatcounter&&window.goatcounter.count?whenSeen():gc.addEventListener('load',whenSeen);
})();
