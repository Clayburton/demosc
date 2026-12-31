(()=>{
'use strict'
const root=document.getElementById('ck-install')
if(!root||root.classList.contains('enhanced'))return
// Both guide and terms share the same WordPress block. Preserve their wrappers.
const cleanGuide=()=>{
 const entry=root.closest('.entry-content'),terms=document.getElementById('ck-terms')
 if(!entry||!terms||!entry.contains(terms))return
 for(const el of entry.children){
  if(el.contains(root)||el.contains(terms)||el.matches('style,script,link'))continue
  if(el.matches('p,br,.wp-block-paragraph'))el.style.display='none'
 }
}
cleanGuide()
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cleanGuide,{once:true})
const tutorial=root.querySelector('#using a[href*="inPEXDp2xmg"]')
if(tutorial) {
 const details=tutorial.closest('details')
 tutorial.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0||details.querySelector('iframe'))return
  event.preventDefault()
  const frame=document.createElement('iframe')
  frame.id='ckVid'
  frame.title=tutorial.textContent
  frame.src='https://www.youtube-nocookie.com/embed/inPEXDp2xmg?autoplay=1&rel=0'
  frame.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture'
  frame.allowFullscreen=true
  details.append(frame)
 })
 details.addEventListener('toggle',()=>{if(!details.open)details.querySelector('iframe')?.remove()})
}
const all=s=>[...root.querySelectorAll(s)]
const pages=all('[data-page]'),rows=all('.route')
const byId=id=>document.getElementById(id)
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const inset=()=>Math.max(0,byId('masthead')?.getBoundingClientRect().bottom||0)+15
const topics=new Set(['licence','help','refunds','eu','ck-terms'])
const terms=byId('ck-terms')
const fine=document.createElement('details')
fine.className='guide-terms'
const summary=document.createElement('summary')
summary.textContent='The fine print.'
if(terms){fine.append(summary);terms.before(fine);fine.append(terms)}

const onPC=/^Win/i.test(navigator.userAgentData?.platform||navigator.platform||'')||/Windows NT/.test(navigator.userAgent)
const first=onPC?'dem-kontakt':'dem'
const chosen={dem:first,'hot-mess':onPC?'hot-mess-windows':'hot-mess'}
const products=all('[data-tab]')
const routes=new Set([...pages.map(p=>p.dataset.page),...rows.map(r=>r.id)])
const hash=()=>location.hash.slice(1)
let active,frame
const book=root.querySelector('.book')
function reveal(id,mode){
 const legal=topics.has(id),info=id==='why'||id==='using'
 if(legal)fine.open=true
 if(info)byId(id).open=true
 if(!active||routes.has(id)||!id||info){
  const key=info?'kontakt':routes.has(id)?id:first
  const row=byId(key).closest('.route')
  if(chosen[row.id])chosen[row.id]=key
  for(const item of products){
   const name=item.dataset.tab
   item.href='#'+(chosen[name]||name)
   if(name===row.id)item.setAttribute('aria-current','page')
   else item.removeAttribute('aria-current')
  }
  for(const link of all('[data-target]')){
   if(link.dataset.target===key)link.setAttribute('aria-current','true')
   else link.removeAttribute('aria-current')
  }
  rows.forEach(el=>el.hidden=el!==row)
  pages.forEach(el=>el.hidden=el.dataset.page!==key)
  if(mode==='click'&&active!==key&&!reduce.matches&&row.animate){
   row.getAnimations().forEach(a=>a.cancel())
   row.animate([{opacity:.65,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:185,easing:'ease-out'})
  }
  if(row.id!=='kontakt')byId('using')?.querySelector('iframe')?.remove()
  active=key
 }
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  const dest=legal||info?byId(id):book
  if(!dest||(!id&&mode==='open')||id&&!(routes.has(id)||legal||info))return
  const delta=dest.getBoundingClientRect().top-inset()
  if(legal||info||delta < -2||(mode==='open'&&id&&matchMedia('(max-width:760px)').matches)){
   window.scrollBy({top:delta,behavior:'instant'})
  }
 })
}
root.addEventListener('click',ev=>{
 const link=ev.target.closest('a[href^="#"]')
 if(!link||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return
 const id=link.hash.slice(1)
 if(!byId(id)||!(routes.has(id)||topics.has(id)||id==='why'||id==='using'))return
 ev.preventDefault()
 if(link.hash!==location.hash)history.pushState(null,'',link.hash)
 reveal(id,'click')
 if((ev.detail===0&&!link.dataset.target)||topics.has(id)){
  const node=topics.has(id)?byId(id):root.querySelector('.route:not([hidden]) h2')
  node.tabIndex=-1;node.focus({preventScroll:true})
 }
})
addEventListener('hashchange',()=>reveal(hash(),'back'))
root.classList.add('enhanced')
reveal(hash(),'open')
if(hash())addEventListener('load',()=>reveal(hash(),'open'),{once:true})

// Only the local tab remembers the music app. The product link still controls the edition.
const hosts={
 live:{
  instrument:'In <strong>Plug-Ins</strong>, drag @ onto an empty MIDI track.',
  note:'Arm the track and play a note. Press <strong>M</strong> to use your computer keyboard.',
  effect:'Drag @ from <strong>Plug-Ins</strong> onto an audio track with a clip. Play the clip and watch the display move.',
  fix:'In Live’s <strong>Settings</strong>, open <strong>Plug-Ins</strong>. Turn on <strong>Use VST3 Plug-In System Folders</strong> and click <strong>Rescan</strong>. Look for @ in the browser.'
 },
 logic:{
  instrument:'On a software instrument track, click the <strong>Instrument</strong> slot. Choose @ under <strong>AU Instruments</strong>.',
  note:'Press <strong>Command + K</strong> to play a note with Musical Typing.',
  effect:'On a track with audio, click an empty <strong>Audio FX</strong> slot. Choose @ under <strong>Audio Units</strong> and press play.',
  fix:'Restart your Mac. In Logic Pro’s <strong>Settings</strong>, open <strong>Plug-In Manager</strong>. If @ failed validation, select it and choose <strong>Reset &amp; Rescan Selection</strong>.'
 },
 garage:{
  instrument:'On a software instrument track, open <strong>Smart Controls</strong> and expand <strong>Plug-ins</strong>. Click the right side of the Instrument slot and choose @ under <strong>AU Instruments</strong>.',
  note:'Play a note on the track.',
  effect:'On a track with audio, open <strong>Smart Controls</strong> and expand <strong>Plug-ins</strong>. Click an empty slot and choose @ under <strong>Audio Units</strong>. Press play.',
  fix:'Open GarageBand’s <strong>Settings</strong>. Under <strong>Audio/MIDI</strong>, select <strong>Enable Audio Units</strong>. Reopen GarageBand and look for @.'
 },
 fl:{
  instrument:'Open the <strong>Add</strong> menu and choose @ in <strong>More plugins</strong> to load it into the Channel Rack.',
  note:'Play a note in the Piano roll.',
  effect:'In the <strong>Mixer</strong>, select a track with audio. Click an empty effect slot, choose @ and press play.',
  fix:'Under <strong>Options</strong>, open <strong>Manage plugins</strong>. Click <strong>Find installed plugins</strong>, then look for @.'
 },
 reaper:{
  instrument:'In the <strong>Insert</strong> menu, choose <strong>Virtual instrument on new track</strong>. Search for @ and double-click it.',
  note:'Play a note on the new track.',
  effect:'Click <strong>FX</strong> on a track with audio. In the Add FX window, search for @ and double-click it. Press play.',
  fix:'Open <strong>Preferences</strong>, then <strong>Plug-ins</strong> and <strong>VST</strong>. Use <strong>Re-scan</strong> and search the FX browser for @.'
 }
}
const inside={
 serial:'In Kontakt’s Library, select <strong>DEM-Osc</strong> and double-click <strong>90s Piano</strong>.',
 osc:'In Kontakt’s Library, open your synth and double-click a preset.',
 free:'In Kontakt’s Files browser, double-click the <strong>.nki</strong> file in the unzipped folder.'
}
const controls=all('[data-setup]').map(step=>{
 const kind=step.dataset.setup
 const how=step.querySelector('.how'),fix=root.querySelector('[data-help="'+kind+'"] .fix')
 const pick=step.querySelector('select')
 const initial=[how.innerHTML,fix.innerHTML]
 const effect=kind==='hot'||kind==='win'
 const product=effect?'Hot Mess':kind==='dem'?'DEM-Osc':'Kontakt'
 const render=value=>{
  pick.value=[...pick.options].some(o=>o.value===value)?value:'generic'
  const app=hosts[pick.value]
  const html=s=>s.replaceAll('@','<strong>'+product+'</strong>')
  how.innerHTML=app?html(effect?app.effect:app.instrument+' '+(inside[kind]?inside[kind]+' ':'')+app.note):initial[0]
  fix.innerHTML=app?html(app.fix):initial[1]
 }
 pick.addEventListener('change',()=>{
  const value=pick.value
  controls.forEach(apply=>apply(value))
 })
 pick.parentElement.hidden=false
 return render
})
controls.forEach(apply=>apply('generic'))
const dialog=root.querySelector('.view')
if(typeof dialog.showModal==='function'){
 const proof=dialog.querySelector('.proof'),zoom=proof.querySelector('.zoom')
 const next=dialog.querySelector('.next'),previous=dialog.querySelector('.previous')
 const title=byId('view-title'),caption=byId('view-tip')
 const pageNo=dialog.querySelector('.position'),switcher=dialog.querySelector('.switcher')
 const exit=dialog.querySelector('.exit'),magnify=dialog.querySelector('.magnify')
 let sequence=[],current=0,trigger
 function setZoom(on){
  proof.classList.toggle('expanded',on)
  zoom.setAttribute('aria-pressed',String(on))
  zoom.setAttribute('aria-label',on?'Zoom out of picture':'Zoom into picture')
  magnify.setAttribute('aria-pressed',String(on))
  magnify.setAttribute('aria-label',on?'Zoom out':'Zoom in')
  proof.scrollTo(0,0)
 }
 function render(n){
  if(n<0||n>=sequence.length)return
  current=n
  const item=sequence[n].dataset
  setZoom(false)
  title.textContent=item.heading
  caption.textContent=item.tip
  const img=new Image()
  img.alt=item.heading
  img.width=Number(item.width)
  img.height=Number(item.height)
  img.src=item.image
  img.draggable=false
  img.onerror=()=>{
   if(!zoom.contains(img))return
   zoom.hidden=true
   magnify.disabled=true
   caption.textContent='This picture couldn’t load. '+item.tip
  }
  zoom.hidden=false
  magnify.disabled=false
  zoom.replaceChildren(img)
  switcher.hidden=sequence.length<2
  previous.disabled=n===0
  next.disabled=n===sequence.length-1
  pageNo.textContent=(n+1)+' of '+sequence.length
  if(document.activeElement===next&&next.disabled)previous.focus({preventScroll:true})
  else if(document.activeElement===previous&&previous.disabled)next.focus({preventScroll:true})
  dialog.scrollTop=0
 }
 for(const button of all('.shot')){
  const thumbnail=button.querySelector('img')
  const hide=()=>button.hidden=true
  thumbnail.addEventListener('error',hide)
  if(thumbnail.complete&&!thumbnail.naturalWidth)continue
  button.hidden=false
  button.addEventListener('click',()=>{
   const group=button.closest('[data-page],.route')
   sequence=[...group.querySelectorAll('[data-part]')]
   trigger=button
   render(sequence.findIndex(p=>p.dataset.part===button.dataset.photo))
   dialog.showModal()
  })
 }
 function move(dir){render(current+dir)}
 previous.addEventListener('click',()=>move(-1))
 next.addEventListener('click',()=>move(1))
 magnify.addEventListener('click',()=>zoom.click())
 zoom.addEventListener('click',e=>{
  const rect=zoom.getBoundingClientRect()
  const x=e.detail?(e.clientX-rect.left)/rect.width:.5
  const y=e.detail?(e.clientY-rect.top)/rect.height:.5
  setZoom(!proof.classList.contains('expanded'))
  if(proof.classList.contains('expanded')){
   proof.scrollLeft=zoom.offsetWidth*x-proof.clientWidth/2
   proof.scrollTop=zoom.offsetHeight*y-proof.clientHeight/2
  }
 })
 dialog.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return
  const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
  if(proof.classList.contains('expanded')&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
   e.preventDefault();proof.scrollTop+=e.key==='ArrowUp'?-90:90;return
  }
  if(!dir)return
  e.preventDefault()
  if(proof.classList.contains('expanded'))proof.scrollLeft+=dir*90
  else move(dir)
 })
 dialog.addEventListener('close',()=>{
  zoom.replaceChildren()
  if(trigger?.offsetWidth)trigger.focus({preventScroll:true})
 })
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
 exit.addEventListener('click',()=>dialog.close())
 addEventListener('hashchange',()=>{if(dialog.open)dialog.close()})
}
const copy=root.querySelector('#copy-path')
let timer
copy.addEventListener('click',async()=>{
 const code=copy.previousElementSibling
 try{await navigator.clipboard.writeText(code.textContent);copy.textContent='Copied'}
 catch{const range=document.createRange();range.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='Selected'}
 clearTimeout(timer);timer=setTimeout(()=>copy.textContent='Copy path',2200)
})
})()
