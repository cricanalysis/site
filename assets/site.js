
(async()=>{
// Sealed blocks (2026-12-14): with the key the head script kept, open every [data-seal] at once, before anything else runs.
// null = this browser cannot check (no crypto.subtle), false = wrong or old key, which is then forgotten.
const key=window.CA_K||null;
const unseal=async k=>{const els=[...document.querySelectorAll('[data-seal]')];if(!els.length)return true;
  try{const E=s=>new TextEncoder().encode(s),ck=await crypto.subtle.importKey('raw',E(k),{name:'HMAC',hash:'SHA-256'},false,['sign']),
      mac=async(...a)=>{const b=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let o=0;for(const x of a){b.set(x,o);o+=x.length;}return new Uint8Array(await crypto.subtle.sign('HMAC',ck,b));},
      out=[];
    for(const el of els){const r=Uint8Array.from(el.dataset.seal.match(/../g),h=>parseInt(h,16)),n=r.subarray(0,12),c=r.subarray(12,r.length-8),
        t=await mac(E('t'),n,c),p=new Uint8Array(c.length);
      if(t.subarray(0,8).some((v,i)=>v!==r[r.length-8+i]))return false;
      for(let i=0;i<c.length;i+=32){const j=i/32,s=await mac(E('s'),n,new Uint8Array([j>>>24,j>>>16&255,j>>>8&255,j&255]));
        for(let q=0;q<32&&i+q<c.length;q++)p[i+q]=c[i+q]^s[q];}
      out.push(new TextDecoder().decode(p));}
    els.forEach((el,i)=>{el.innerHTML=out[i];el.removeAttribute('data-seal');});return true;}catch(e){return null;}};
const opened=key?await unseal(key):false;
if(opened===false&&key){try{localStorage.removeItem('ca_k')}catch(e){}}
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
// which happens only with the key in the links of our own emails (?k=: every link in the 5 PM email, and Kit's confirm link).
// Until 2026-12-14 any visit to /confirmed/ or with ?utm_source=email opened it, and the numbers sat in the page under the blur. No free day since 2026-12-06 (owner: "They should confirm and then see the numbers"):
// re-entering an address, confirmed or not, no longer opens anything. That one note is all that is kept, on this device only,
// with no address. A browser that keeps nothing stays locked, except on the page an email link opened (owner, 2026-12-12).
// The head script keeps the key; this part opened the sealed blocks (top), and draws the box and redraws after Back.
const store=(()=>{try{localStorage.setItem('ca_t','1');localStorage.removeItem('ca_t');return localStorage}catch(e){return null}})(),
  root=document.documentElement;
if(store)store.removeItem('ca_day');
const form=b=>`<form method="post" action="https://app.kit.com/forms/10250070/subscriptions"><label class="sr" for="gate-email">Email address</label><input id="gate-email" name="email_address" type="email" required autocomplete="email" placeholder="you@example.com"><button type="submit">${b}</button></form>`,
  small=`<p class="note">For readers aged 18 or over. Your address is used only for our emails. See the <a href="https://cricanalysis.co.in/#privacy">privacy policy</a>.</p>`;
const box={fresh:`<h3>Subscribe free to see the numbers</h3><p>Enter your email, then tap the link we send you. Each team's chance of winning opens as soon as you confirm. You also get our free email at about 5 PM Indian time with tomorrow's early calls.</p>`
    +form('Subscribe')+`<p class="note">Already subscribed? Tap the link in our confirmation email, or any link in our 5 PM email, on this device. Not there? Look in Spam or Promotions.</p>`+small};
const state=()=>opened?'open':'fresh';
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
root.classList.remove('key');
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
