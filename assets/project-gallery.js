(()=>{'use strict';const dialog=document.querySelector('.global-lightbox');if(!dialog)return;const galleries=[...document.querySelectorAll('.project-gallery[data-gallery]')];let active=[],index=0;const photo=dialog.querySelector('img'),caption=dialog.querySelector('figcaption');function show(i){if(!active.length)return;index=(i+active.length)%active.length;const item=active[index];photo.src=item.img.currentSrc||item.img.src;photo.alt=item.img.alt;caption.textContent=(index+1)+' / '+active.length+' · '+item.caption}function close(){dialog.close()}const archive=document.querySelector('[data-archive-manifest]');if(archive){fetch(archive.dataset.archiveManifest).then(r=>{if(!r.ok)throw Error('Archive unavailable');return r.json()}).then(items=>{items.forEach(item=>{const figure=document.createElement('figure');const img=document.createElement('img');img.src=item.src;img.alt=item.caption;img.loading='lazy';img.addEventListener('error',()=>{img.hidden=true;figure.classList.add('archive-image-pending')});const label=document.createElement('figcaption');label.textContent=item.caption;const credit=document.createElement('small');credit.textContent=item.credit;label.append(document.createElement('br'),credit);figure.append(img,label);archive.append(figure);figure.addEventListener('click',()=>{if(!img.complete||!img.naturalWidth)return;active=[...archive.querySelectorAll('figure img')].filter(x=>x.complete&&x.naturalWidth).map(x=>({img:x,caption:x.closest('figure').querySelector('figcaption').textContent}));index=active.findIndex(x=>x.img===img);if(index<0)return;show(index);dialog.showModal()});figure.tabIndex=0;figure.setAttribute('role','button');figure.setAttribute('aria-label','View archival image: '+item.caption);figure.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();figure.click()}})})}).catch(()=>{archive.textContent='Historical photo index temporarily unavailable.'})}galleries.forEach(gallery=>{gallery.querySelectorAll('.gallery-item').forEach(figure=>{const img=figure.querySelector('img');if(!img)return;const button=document.createElement('button');button.type='button';button.className='gallery-open';button.setAttribute('aria-label','Enlarge '+(figure.querySelector('figcaption')?.textContent||'preview'));figure.append(button);button.addEventListener('click',()=>{active=[...gallery.querySelectorAll('.gallery-item:not([hidden])')].map(node=>({img:node.querySelector('img'),caption:node.querySelector('figcaption')?.textContent||'Project preview'})).filter(x=>x.img&&x.img.complete&&x.img.naturalWidth);index=active.findIndex(x=>x.img===img);if(index<0)return;show(index);dialog.showModal()})})});dialog.querySelector('.global-lightbox-prev').addEventListener('click',()=>show(index-1));dialog.querySelector('.global-lightbox-next').addEventListener('click',()=>show(index+1));dialog.querySelector('.global-lightbox-close').addEventListener('click',close);dialog.addEventListener('click',event=>{if(event.target===dialog)close()});dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();show(index-1)}if(event.key==='ArrowRight'){event.preventDefault();show(index+1)}});dialog.addEventListener('close',()=>{photo.removeAttribute('src');active=[]})})();
/* Hash-based archival lightboxes: close without scrolling or leaving :target visible. */
(()=>{'use strict';
const boxes=[...document.querySelectorAll('.global-archive-lightbox')];
if(!boxes.length)return;
let returnY=null;
const isArchiveHash=hash=>/^#global-archive-\d+$/.test(hash);
function closeArchive(){
 const y=returnY??window.scrollY;
 // replaceState alone does not reliably recalculate the CSS :target selector.
 boxes.forEach(box=>{box.style.display='none';box.setAttribute('aria-hidden','true')});
 history.replaceState(null,'',location.pathname+location.search);
 window.scrollTo({top:y,behavior:'instant'});
 returnY=null;
}
function showArchive(hash){
 boxes.forEach(box=>{box.style.removeProperty('display');box.removeAttribute('aria-hidden')});
}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href]');
 if(!link)return;
 const href=link.getAttribute('href');
 if(link.matches('.global-archive-lightbox .close')){
  event.preventDefault();closeArchive();return;
 }
 if(isArchiveHash(href)){
  if(!isArchiveHash(location.hash))returnY=window.scrollY;
  showArchive(href);
 }
});
window.addEventListener('hashchange',()=>{if(isArchiveHash(location.hash))showArchive(location.hash)});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape'||!isArchiveHash(location.hash))return;
 event.preventDefault();closeArchive();
});
})();
