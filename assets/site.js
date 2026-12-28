/* Shared header/footer includes for GitHub Pages (static hosting). */
(async()=>{
 const slots=[['header[data-site-include="header"]','/assets/includes/header.html'],['footer[data-site-include="footer"]','/assets/includes/footer.html']];
 await Promise.all(slots.map(async ([selector,url])=>{
  const slot=document.querySelector(selector);if(!slot)return;
  try{const response=await fetch(url);if(!response.ok)throw Error('HTTP '+response.status);slot.outerHTML=await response.text()}
  catch(error){console.error('Unable to load site include',url,error);slot.textContent='Site navigation temporarily unavailable.'}
 }));
 const path=location.pathname.replace(/\\/g,'/');
 const group=path==='/'||path==='/index.html'?'/':('/'+path.split('/').filter(Boolean)[0]+'/');
 document.querySelectorAll('#navigation a').forEach(a=>{const active=a.getAttribute('href')===group;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
 if(toggle&&nav)toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});
})();

/* Shared back-to-top control on every page using site.js. */
(()=>{
 const style=document.createElement('style');
 style.textContent=`
 .mcc-back-to-top{position:fixed;right:22px;bottom:22px;z-index:9000;width:46px;height:46px;display:grid;place-items:center;border:1px solid rgba(101,216,76,.55);border-radius:12px;background:rgba(6,40,43,.36);color:#65d84c;cursor:pointer;opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .2s,transform .2s,visibility .2s;backdrop-filter:blur(4px)}
 .mcc-back-to-top.is-visible{opacity:1;visibility:visible;transform:translateY(0)}
 .mcc-back-to-top:hover,.mcc-back-to-top:focus-visible{background:rgba(6,40,43,.75);color:#a6ff8e;outline:2px solid #65d84c;outline-offset:2px}
 .mcc-back-to-top svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
 @media(max-width:600px){.mcc-back-to-top{right:14px;bottom:14px;width:42px;height:42px}}
 @media(prefers-reduced-motion:reduce){.mcc-back-to-top{transition:none}}
 `;
 document.head.appendChild(style);
 const button=document.createElement('button');
 button.type='button';button.className='mcc-back-to-top';button.setAttribute('aria-label','Back to top');button.title='Back to top';
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>';
 document.body.appendChild(button);
 const update=()=>button.classList.toggle('is-visible',window.scrollY>250);
 window.addEventListener('scroll',update,{passive:true});update();
 button.addEventListener('click',()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
})();
