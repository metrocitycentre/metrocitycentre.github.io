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
