(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],versions=$('.versions'),zoom=$('.zoom'),dock=$('.dock');
const ua=navigator.userAgent||'',platform=navigator.userAgentData?.platform||navigator.platform||'';
const phone=/iPhone|iPad|Android|Mobile/i.test(ua)||(/Mac/i.test(platform)&&navigator.maxTouchPoints>0)||(!/^win/i.test(platform)&&matchMedia('(pointer:coarse)').matches);
const guess=phone?'':/^win/i.test(platform)||/Windows NT/.test(ua)?'win':/Mac/i.test(platform+' '+ua)?'mac':'';
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const store=(k,val)=>{try{localStorage.setItem(k,val)}catch{}};
const products={
 mac:{id:6322,label:'Obtén DEM-Osc para Mac',short:'Obtener para Mac',summary:'Después del pedido gratis, te enviaremos por correo el enlace de descarga del plugin para Mac.'},
 kontakt:{id:2042,label:'Obtén DEM-Osc para Kontakt',short:'Obtener para Kontakt',summary:'Te enviaremos por correo un número de serie para agregar en Native Access. Puedes tocar DEM-Osc en el Kontakt Player gratuito.'}
};
let os='',edition='',focused,raf=0;
function url(id){return 'https://clayandkelsy.com/checkout/?add-to-cart='+id+'&quantity=1'}
function choose(next,save=false,pick=''){
 os=next==='mac'||next==='win'?next:'';
 edition=os==='win'||pick==='kontakt'?'kontakt':os;
 if(save){store('demosc-os',os);store('demosc-format',edition)}
 const item=products[edition];
 document.body.dataset.platform=os||'choose';
 document.body.dataset.edition=edition||'choose';
 all('[data-os]').forEach(b=>b.setAttribute('aria-pressed',String(os===b.dataset.os)));
 all('[data-help]').forEach(el=>el.hidden=el.dataset.help!==(edition||'choose'));
 all('[data-get]').forEach(b=>{
  const copy=b.closest('.dock')?(item?.short||'Obtener gratis'):(item?.label||'Obtén DEM-Osc gratis');
  b.querySelector('b').textContent=copy;
  b.setAttribute('aria-label',item?copy+', gratis':copy+', elige una versión');
  b.href=item?url(item.id):'#versions';
  if(item)b.removeAttribute('aria-haspopup');else b.setAttribute('aria-haspopup','dialog');
 });
 $('.change').textContent=os==='mac'?(edition==='mac'?'Mac · VST3 y AU':'Mac · Kontakt'):os==='win'?'Windows':edition?'Kontakt':'Mac o Windows';
 $('.change').setAttribute('aria-label','Cambiar de versión, '+$('.change').textContent);
 $('[data-summary]').textContent=item?.summary||'Te enviaremos un correo después del pedido gratis.';
 $('.mail').hidden=!edition;
 $('.mail').textContent=edition==='kontakt'?'Te enviaremos el número de serie por correo después del pedido gratis.':'Te enviaremos el enlace por correo después del pedido gratis.';
 $('[data-route="mac"]').hidden=os==='win';
 $('[data-route="kontakt"] strong').textContent=os==='win'?'Windows':'Mac y Windows';
 $('.versions h2').textContent=os==='win'?'Úsalo en Windows':'Dos formas de tocarlo';
 $('.versions .serif').textContent=os==='win'?'En Windows, usa el Kontakt Player gratuito.':'Las dos son gratis. Elige la de tu computadora.';
 $('.download [data-versions]').textContent=os==='win'?'Cambiar de versión':'Compara las dos versiones';
 $('[data-help=kontakt] .plain').textContent=os==='mac'?'Cambiar a VST3 y AU':'Kontakt Player gratuito';
 $('[data-help=kontakt] .text').textContent=os==='mac'?'Kontakt Player':'Funciona con el';
 schedule()
}
function load(){
 const o=read('demosc-os'),format=read('demosc-format');
 choose(o==='mac'||o==='win'?o:o===''&&format==='kontakt'?'':guess,false,format)
}
all('[data-os]').forEach(b=>b.onclick=()=>choose(b.dataset.os,true));
window.addEventListener('storage',e=>{if(e.key==='demosc-os'||e.key==='demosc-format')load()});
window.addEventListener('pageshow',e=>{if(e.persisted)load()});
function show(el){
 window.DEMPlayer.stop();const old=$('dialog[open]');
 if(!old)focused=document.activeElement;
 else old.close();
 el.showModal();el.scrollTop=0;
}
function checkout(e){
 const link=e.currentTarget;
 if(!edition||!products[edition]||(os==='win'&&edition!=='kontakt')||link.href!==url(products[edition].id)){
  e.preventDefault();show(versions);return
 }
 window.DEMPlayer.stop();
 if(window.parent!==window)window.parent.postMessage({hook:'event',name:'free_synth_click'},'https://clayandkelsy.com')
}
all('[data-get]').forEach(b=>b.onclick=checkout);
all('[data-versions]').forEach(b=>b.onclick=()=>show(versions));
$('[data-kontakt]').onclick=e=>{
 choose('mac',true,'kontakt');
 if(!e.detail)$('[data-format]').focus({preventScroll:true})
};
$('[data-format]').onclick=e=>{
 if(os!=='mac'){show(versions);return}
 choose('mac',true);
 if(!e.detail)$('[data-kontakt]').focus({preventScroll:true})
};
all('[data-route]').forEach(b=>b.onclick=e=>{
 if(os==='win'&&b.dataset.route==='mac'){e.preventDefault();return}
 if(b.dataset.route==='mac')choose('mac',true);else choose(os,true,'kontakt');
 checkout(e)
});
all('dialog').forEach(d=>{
 d.querySelector('[data-dismiss]').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(d!==e.target)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 d.addEventListener('close',()=>{if(!$('dialog[open]'))focused?.focus({preventScroll:true})})
});
function size(enlarge){zoom.classList.toggle('actual',enlarge);$('.scale').textContent=enlarge?'Ajustar a la pantalla':'Ver tamaño real'}
$('.screen').onclick=()=>{size(false);$('.zoom img').src=$('.screen img').src;show(zoom)};
$('.scale').onclick=()=>size(!zoom.classList.contains('actual'));
const lessons=all('.lesson'),areas=all('[data-view]'),tools=all('[data-tab]'),photo=$('.screen img'),images=new Map();
let current=lessons[0],revision=0;
function prepare(lesson){
 const name=lesson.dataset.panel;
 if(!images.has(name)){
  const image=new Image();
  image.src='assets/panel-'+name+'.webp';
  images.set(name,image)
 }
 return images.get(name)
}
function reveal(lesson){
 if(!lesson)return;
 for(const item of lessons)if(item!==lesson&&item.open)item.open=false;
 lesson.open=true;
 if(current===lesson)return;
 current=lesson;
 const epoch=++revision;
 const button=areas.find(b=>b.dataset.view===lesson.dataset.mode);
 for(const b of areas)b.setAttribute('aria-pressed',b===button?'true':'false');
 for(const b of tools)b.setAttribute('aria-pressed',String(b.dataset.tab===lesson.dataset.mode));
 const image=prepare(lesson);
 const apply=()=>{
  if(epoch!==revision)return;
  photo.src=image.src;photo.alt='DEM-Osc para Mac, pestaña '+button.getAttribute('aria-label');
  if(zoom.open)$('.zoom img').src=image.src
 };
 if(image.complete&&image.naturalWidth)apply();
 else image.decode().then(apply).catch(()=>{
  if(epoch!==revision)return;
  images.delete(lesson.dataset.panel);
  const actual=lessons.find(l=>photo.src.endsWith('panel-'+l.dataset.panel+'.webp'));
  if(actual&&actual!==lesson)reveal(actual)
 })
}
const compactTour=matchMedia('(max-width:760px)');
function labelTour(){
 for(const lesson of lessons){
  const heading=lesson.querySelector('summary');
  if(compactTour.matches){
   heading.setAttribute('aria-disabled','true');heading.tabIndex=-1
  }else{
   heading.removeAttribute('aria-disabled');heading.removeAttribute('tabindex')
  }
 }
}
labelTour();compactTour.addEventListener('change',labelTour);
for(const lesson of lessons){
 lesson.addEventListener('toggle',()=>{if(lesson.open)reveal(lesson)});
 lesson.querySelector('summary').addEventListener('click',e=>{e.preventDefault();reveal(lesson)});
 lesson.addEventListener('pointerenter',()=>prepare(lesson))
}
areas.forEach((a,i)=>{
 a.onclick=()=>reveal(lessons[i]);
 a.onpointerenter=()=>prepare(lessons[i]);
 a.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();
  const n=e.key==='Home'?0:e.key==='End'?areas.length-1:(i+(e.key==='ArrowRight'?1:-1)+areas.length)%areas.length;
  areas[n].focus();reveal(lessons[n])
 }
});
tools.forEach((el,i)=>{
 el.onclick=()=>reveal(lessons[i]);
 el.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const n=e.key==='Home'?0:e.key==='End'?tools.length-1:(i+(e.key==='ArrowRight'?1:-1)+tools.length)%tools.length;
  tools[n].focus();reveal(lessons[n])
 }
});
function update(){
 raf=0;
 const visible=$('.cover').getBoundingClientRect().bottom<=0;
 dock.classList.toggle('up',visible);
 dock.inert=!visible;
}
const showArt=()=>all('[data-art]').forEach(el=>{el.src=el.dataset.art;el.removeAttribute('data-art')});
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){showArt();observer.disconnect()}
 },{rootMargin:'320px'});
 observer.observe($('.family'))
}else showArt();
function schedule(){if(!raf)raf=requestAnimationFrame(update)}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);load();
})();
