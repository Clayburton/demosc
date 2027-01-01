(()=>{
'use strict'
const $=(s,ctx=document)=>ctx.querySelector(s)
const table=$('#table'),bar=$('#filters'),listen=$('#listen'),skip=$('#skip')
const fine=matchMedia('(hover:hover) and (pointer:fine)'),narrow=matchMedia('(max-width:599px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const guide='https://clayandkelsy.com/es/install-guide-faq/'
const status=t=>{$('#announce').textContent=t}
const catalog=window.ITEMS.filter(i=>i.id&&i.take)
const cards=[],audio=new Audio()
audio.preload='none'
// Attenuation for the six original masters at a common -20.3 LUFS.
// Keep the visible volume control independent from the recording level.
let level=Number($('#volume').value)/100
function applyLevel(item){
 audio.volume=level*Math.pow(10,Math.min(0,item?.trimDb??0)/20)
}
applyLevel()
let active=null,mode='idle',tour=false,frame=0,token=0,queued=null
const playlist=()=>cards.filter(c=>!c.el.hidden&&c.item.song)
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const art=(it)=>{
 if(it.id==='dem-osc')return '<img alt="" src="assets/ck-tape-body.webp"><img alt="" class="hub left" src="assets/ck-tape-hubleft.webp"><img alt="" class="hub right" src="assets/ck-tape-hubright.webp">'
 return '<img alt="" src="'+esc(it.art.replace(/\.jpg$/,'.webp'))+'" data-fallback="'+esc(it.art)+'">'
}
function envelope(it){
 if(it.wave)return it.wave.map(x=>x/100)
 const encoded=window.WAVES?.[it.id]
 return encoded?[...atob(encoded)].map(c=>c.charCodeAt(0)/255):[]
}
function wavePath(data){
 if(!data.length)return ''
 let path=''
 const count=Math.min(96,data.length)
 for(let i=0;i<count;i++){
  const chunk=data.slice(Math.floor(i*data.length/count),Math.floor((i+1)*data.length/count))
  const h=Math.max(.7,Math.max(...chunk)*16)
  path+='M'+(i*3+1.5)+' '+(22-h).toFixed(1)+'v'+(2*h).toFixed(1)
 }
 const wave='<svg viewBox="0 0 '+count*3+' 44" aria-hidden="true" preserveAspectRatio="none"><path stroke="currentColor" stroke-width="1.85" d="'+path+'"/></svg>'
 return wave+wave
}
function format(it){
 if(it.requires==='player')return 'AU / VST3 en Mac, o Kontakt\u00a0Player\u00a07.1.5 o posterior, gratis, en Mac y Windows'
 if(it.requires==='k6')return 'Kontakt completo, 6 o posterior'
 if(it.requires==='k7')return 'Kontakt completo, 7 o posterior'
 return it.specs?.[0]||it.kind||''
}
function installation(it){
 const links=it.links?.slice()||[]
 if(it.requires==='player')links.push({href:guide+'#dem',label:'Instalar en Mac'},{href:guide+'#dem-kontakt',label:'Instalar en Kontakt'})
 else if(/^k[67]$/.test(it.requires))links.push({href:guide+'#free-things',label:'Instalar en Kontakt'})
 return links.map(a=>'<a target="_top" href="'+esc(a.href)+'">'+esc(a.label)+'</a>').join('')
}
const zoom='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.9"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>'
function create(it,index){
 const el=document.createElement('article'),t=esc(it.title),dl=it.take.kind==='download',data=envelope(it)
 const tape=it.id==='dem-osc',name=t+(it.preset?' ('+esc(it.preset)+')':'')
 el.id=it.id
 el.setAttribute('aria-labelledby','name-'+it.id)
 el.className=tape?'tape':/agong|wrenches/.test(it.id)?'swing':''
 el.style.setProperty('--wash',tape?'#f9e3eb':it.tint||'#fff')
 el.style.setProperty('--tilt',[-1.2,.8,-.65,1,-.9,.6][index%6]+'deg')
 el.style.setProperty('--lean',[-2,1.2,4.3,-2.6,3,3.8][index%6]+'deg')
 const label=esc(it.take.label||(dl?'Descargar ZIP':'Obtén '+it.title))
 const object='<span class="drawing">'+art(it)+'</span>'
 const pic=it.song?'<button class="print" type="button" aria-label="Reproducir '+t+'">'+object+'</button>':it.page?'<a class="print" href="'+esc(it.page)+'" target="_top" aria-label="Ir a '+t+'">'+object+'</a>':'<span class="print">'+object+'</span>'
 const detail=[it.story&&it.story!==it.caption?'<p>'+esc(it.story)+'</p>':'',it.specs?.[1]&&dl?'<p>'+esc(it.specs[1])+'</p>':'',it.features?.length?'<ul>'+it.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>':'',installation(it)].join('')
 el.innerHTML='<div class="sleeve">'+pic+(it.gui?'<button type="button" class="view" aria-label="Ver la interfaz de '+t+'" aria-expanded="false" aria-controls="face-'+it.id+'">'+zoom+'</button><div id="face-'+it.id+'" class="gui" aria-hidden="true"><img alt="Controles de '+t+'"><button type="button" aria-label="Cerrar la interfaz de '+t+'">×</button></div>':'')+'</div>'+
 '<div class="title"><h2 id="name-'+it.id+'">'+t+'</h2><span class="time" aria-hidden="true"></span></div>'+
 (it.song?'<div class="track"><button type="button" class="hear" aria-label="Reproducir '+name+'"></button><label class="wave'+(data.length?'':' blank')+'">'+wavePath(data)+'<input aria-label="Posición en '+name+'" type="range" min="0" max="1000" value="0" aria-valuetext="Inicio"></label></div>':'')+
 '<p class="story">'+esc(it.caption||it.story)+'</p><div class="meta"><div class="spec">'+esc(format(it))+'</div>'+
 '<div class="orders"><a class="take" href="'+esc(it.take.href)+'" target="_top" '+(dl?'download ':'')+'aria-label="'+label+(dl?' de '+t:'')+'">'+label+'</a><span class="size">'+esc(dl?it.take.size:it.requires==='player'?'Por correo':'')+'</span></div></div>'+
 (detail?'<details><summary>Detalles e instalación</summary><div class="more">'+detail+'</div></details>':'')+'<p class="issue" role="alert" hidden></p>'
 const card={el,item:it,data,hear:$('.hear',el),picture:$('button.print',el),wave:$('.wave',el),input:$('.wave input',el),time:$('.time',el),issue:$('.issue',el),sleeve:$('.sleeve',el),view:$('.view',el)}
 cards.push(card)
 if(it.song){
  for(const b of [card.hear,card.picture])b?.addEventListener('click',()=>toggle(card))
  card.input.addEventListener('input',()=>{
   const pos=Number(card.input.value)/1000
   if(active!==card||mode==='error'||mode==='done')start(card,false,pos)
   else{queued=pos;seek();paint()}
  })
 }
 if(it.gui)preview(card)
 table.append(el)
}
let pinned,hover
function place(c){
 const s=c.sleeve
 if(!c.view)return
 const b=s.getBoundingClientRect(),w=document.documentElement.clientWidth,space=Math.min(580,b.width*(w<950?1.02:1.65))+22
 const left=b.left,right=w-b.right
 s.classList.toggle('flip',left>=space||left>right+1)
 const mid=left<space&&right<space&&!narrow.matches
 s.classList.toggle('middle',mid)
 s.style.setProperty('--adjacent',Math.floor(Math.max(left,right)-36)+'px')
}
function close(c,focus=false){
 if(!c)return
 clearTimeout(c.timer)
 c.sleeve.classList.remove('show','peeking')
 c.view.setAttribute('aria-expanded','false')
 $('.gui',c.el).setAttribute('aria-hidden','true')
 if(c===pinned)pinned=null
 if(c===hover)hover=null
 if(focus)c.view.focus({preventScroll:true})
}
function preview(c){
 const {view,sleeve:s,item}=c,gui=$('.gui',s),img=$('.gui img',s)
 function load(){
  if(img.hasAttribute('src'))return
  img.onload=async()=>{try{await img.decode()}catch{}gui.classList.add('ready')}
  img.onerror=()=>{if(img.getAttribute('src')!==item.gui)img.src=item.gui
    else{close(c);c.issue.textContent='No se pudo cargar la imagen. Aún puedes escuchar la demo.';c.issue.hidden=false}}
  img.src=item.gui.replace(/\.jpg$/,'.webp')
 }
 function open(pin){
  clearTimeout(c.timer)
  if(hover)close(hover)
  if(pinned)close(pinned)
  load();place(c)
  s.classList.add(pin?'show':'peeking')
  if(pin){pinned=c;view.setAttribute('aria-expanded','true');gui.setAttribute('aria-hidden','false')
   if(narrow.matches)requestAnimationFrame(()=>{if(pinned===c)$('.gui button',s).focus({preventScroll:true})})
  }else hover=c
 }
 view.onclick=()=>pinned===c?close(c):open(true)
 $('.gui button',s).onclick=()=>close(c,true)
 s.addEventListener('pointerenter',e=>{
  if(!fine.matches||narrow.matches||e.pointerType==='touch'||pinned)return
  load()
  c.timer=setTimeout(()=>{if(!pinned&&s.matches(':hover'))open(false)},320)
 })
 s.addEventListener('pointerleave',()=>{clearTimeout(c.timer);if(hover===c)close(c)})
 let xy
 s.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&narrow.matches)xy=[e.clientX,e.clientY]})
 s.addEventListener('pointercancel',()=>xy=null)
 s.addEventListener('pointerup',e=>{
  if(!xy)return
  const x=e.clientX-xy[0],y=e.clientY-xy[1];xy=null
  if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.45){
   c.suppress=performance.now()+350
   pinned===c?close(c):open(true)
  }
 })
 s.addEventListener('click',e=>{if(performance.now()<c.suppress){e.preventDefault();e.stopPropagation()}},true)
}
document.addEventListener('click',e=>{if(pinned&&!pinned.sleeve.contains(e.target))close(pinned)},true)
document.addEventListener('focusin',e=>{if(pinned&&!pinned.sleeve.contains(e.target))close(pinned)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(pinned)close(pinned,true);else if(hover)close(hover)}})
let prevW=innerWidth
window.addEventListener('resize',()=>{if(innerWidth===prevW)return;prevW=innerWidth;if(pinned)place(pinned);if(hover)close(hover)})
function paint(){
 const c=active
 if(!c)return
 const len=Number.isFinite(audio.duration)?audio.duration:0
 const f=queued??(len?Math.min(1,audio.currentTime/len):0)
 c.wave.style.setProperty('--played',(f*100).toFixed(2)+'%')
 c.input.value=Math.round(f*1000)
 if(len){
  const elapsed=time(f*len),total=time(len),stamp=elapsed+' / '+total
  if(c.time.textContent!==stamp){
   const duration=document.createElement('span')
   duration.className='duration'
   duration.textContent=' / '+total
   c.time.replaceChildren(elapsed,duration)
   c.input.setAttribute('aria-valuetext',elapsed+' de '+total)
  }
 }
 if(!reduced.matches&&c.data.length){
  const i=Math.min(c.data.length-1,Math.floor(c.data.length*f))
  if(c.bin!==i){c.bin=i;c.el.style.setProperty('--pulse',String(c.data[i]*Math.sin(audio.currentTime*5.2)))}
 }
}
function tick(){
 paint()
 if(mode==='playing'&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(tick)
}
function refresh(){
 cancelAnimationFrame(frame)
 const cue=$('#cue')
 cue.hidden=!tour||!active
 cue.textContent=cue.hidden?'':[active.item.title,active.item.preset].filter(Boolean).join(' / ')
 for(const c of cards){
  const playing=c===active&&mode==='playing',busy=c===active&&mode==='loading'
  c.el.classList.toggle('active',c===active)
  c.el.classList.toggle('playing',playing)
  c.el.classList.toggle('loading',busy)
  for(const b of [c.hear,c.picture])b?.setAttribute('aria-label',(playing?'Pausar ':busy?'Cancelar ':'Reproducir ')+c.item.title+(c.item.preset?' ('+c.item.preset+')':''))
 }
 const inTour=tour&&['loading','playing'].includes(mode)
 const alone=playlist().length===1&&!!active
 listen.classList.toggle('playing',inTour||(alone&&['loading','playing'].includes(mode)))
 $('.action',listen).textContent=inTour||(alone&&['loading','playing'].includes(mode))?'Pausar':tour&&mode==='paused'?'Seguir':playlist().length>1?'Oír todos':'Oír la demo'
 skip.hidden=!tour||playlist().length<2
 listen.hidden=!playlist().length
 listen.title=tour&&active?active.item.title:''
 listen.setAttribute('aria-label',$('.action',listen).textContent+(tour&&active?' ('+active.item.title+')':''))
 if(mode==='playing')tick()
}
function reset(c){
 if(!c)return
 c.time.textContent='';c.input.value=0;c.wave.style.setProperty('--played','0%');c.input.setAttribute('aria-valuetext','Inicio')
 c.el.style.removeProperty('--pulse');c.bin=null
}
function stop(){
 token++;audio.pause();audio.removeAttribute('src');audio.load()
 reset(active);active=null;mode='idle';tour=false;queued=null;refresh()
}
function fail(id){
 if(id!==token||!active)return
 mode='error';tour=false
 active.issue.textContent='No se pudo cargar esta demo. Vuelve a darle a reproducir.'
 active.issue.hidden=false
 reset(active);refresh()
}
function seek(){
 if(queued===null||!Number.isFinite(audio.duration)||audio.duration<=0)return
 audio.currentTime=Math.min(queued*audio.duration,Math.max(0,audio.duration-.01))
 queued=null
}
function begin(){
 const id=++token
 mode='loading';refresh()
 audio.play().catch(()=>fail(id))
}
function start(c,all=false,pos=null){
 if(!c)return
 clearTimeout(c.timer)
 close(hover)
 token++;audio.pause();reset(active);active=c;tour=all;mode='loading';queued=pos
 c.issue.hidden=true
 applyLevel(c.item)
 audio.src=c.item.song
 begin()
}
function toggle(c){
 if(c!==active||['error','done'].includes(mode))return start(c)
 clearTimeout(c.timer)
 close(hover)
 if(mode==='paused')begin()
 else{token++;audio.pause();mode='paused';paint();refresh();status('En pausa: '+c.item.title)}
}
function next(){
 if(!tour||!active)return
 const list=playlist(),i=list.indexOf(active)
 start(list[(i+1)%list.length],true)
}
listen.onclick=()=>{if(tour&&active)toggle(active);else if(active&&playlist().length===1)toggle(active);else start(playlist()[0],playlist().length>1)}
skip.onclick=next
$('#volume').oninput=e=>{level=Number(e.target.value)/100;applyLevel(active?.item);e.target.style.setProperty('--pos',e.target.value+'%')}
audio.addEventListener('loadedmetadata',()=>{seek();paint()})
audio.addEventListener('playing',()=>{
 if(!active||audio.paused)return
 mode='playing';status('Reproduciendo '+active.item.title+(active.item.preset?', '+active.item.preset:''));refresh()
})
audio.addEventListener('timeupdate',()=>{if(active&&mode!=='error')paint()})
audio.addEventListener('waiting',()=>{if(active&&!audio.paused){mode='loading';refresh()}})
audio.addEventListener('pause',()=>{if(active&&audio.paused&&!audio.ended&&mode==='playing'){mode='paused';paint();refresh()}})
audio.addEventListener('ended',()=>{
 if(!active||!audio.ended)return
 const list=playlist(),i=list.indexOf(active)
 if(tour&&i+1<list.length)return start(list[i+1],true)
 paint();mode='done';tour=false;refresh();status('Terminó '+active.item.title)
})
audio.addEventListener('error',()=>{if(audio.error&&audio.hasAttribute('src'))fail(token)})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
window.addEventListener('pagehide',()=>{if(active)stop()})
reduced.addEventListener('change',refresh)
document.addEventListener('error',e=>{const img=e.target
 if(img.tagName==='IMG'&&img.dataset.fallback){const src=img.dataset.fallback;delete img.dataset.fallback;img.src=src}},true)
catalog.forEach(create)
const signup=window.ITEMS.find(i=>i.end)
if(signup?.href)$('#signup').href=signup.href
const group=it=>it.requires==='player'?'Kontakt Player':it.requires?.startsWith('k')?'Kontakt completo':it.cat||'Plugins'
const choose=$('#choose')
choose.onchange=()=>bar.children[choose.selectedIndex].click()
const groups=['Todo',...new Set(catalog.map(group))]
for(const g of groups){
 const show=c=>g==='Todo'||group(c.item)===g
 const f=document.createElement('button')
 choose.add(new Option((g==='Todo'?'Todos':g)+' ('+cards.filter(show).length+')',g))
 f.type='button';f.setAttribute('aria-pressed',g==='Todo')
 f.innerHTML=esc(g)+'<sup>'+cards.filter(show).length+'</sup>'
 f.onclick=()=>{
  choose.value=g
  if(f.getAttribute('aria-pressed')==='true')return
  close(hover);close(pinned)
  if(active)stop()
  for(const btn of bar.children)btn.setAttribute('aria-pressed',btn===f)
  for(const c of cards)c.el.hidden=!show(c)
  table.classList.toggle('solo',cards.filter(show).length===1)
  refresh();status(g+', '+cards.filter(show).length+' en la lista')
 }
 bar.append(f)
}
refresh()
let prev=0
function resize(){
 const h=Math.ceil($('#page').getBoundingClientRect().height)
 if(h!==prev&&parent!==window){
  prev=h
  const dest=location.hostname==='127.0.0.1'||location.hostname==='localhost'?location.origin:'https://clayandkelsy.com'
  parent.postMessage({ckFree:'height',h},dest)
 }
}
new ResizeObserver(resize).observe($('#page'))
document.fonts.ready.then(resize)
window.addEventListener('load',resize)
resize()
})()
