(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const timbres=all('.voice').map(el=>el.textContent),pics=all('.portrait'),body=document.body;
const db=window.OSCS, audio=$('audio'), scene=$('.scene'), dock=$('.dock'), fan=$('.fan'), mainPlayer=$('.stage .player'), quiet=matchMedia('(prefers-reduced-motion:reduce)');
const matrix=[[0,0,0,0,0],[1,2,4,1,4],[4,4,3,2,3],[3,1,2,3,2]];
const inputs=all('[data-select]'), decks=all('.player'), faces=all('[data-face]'), features=all('[data-feature]'), shots=all('[data-view]');
let tour=false;
let active=0,record=0,shown=0,view=0,tab=0,review=0,run=0,currentMotion=0,requested=false,visible=true,requestNo=0,drag=null,block=false,queuedTime=0;
audio.volume=.35;
const selected=()=>db[active].demos[record], message=s=>$('#status').textContent=s;
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const mod=(x,m=5)=>(x+m)%m;
function paintFan(i){
 shown=i;
 const position=faces.map(el=>+el.dataset.pos);
 if(position[i]===0)return;
 const swap=position.indexOf(0);
 const from=position[i];
 faces[swap].dataset.pos=from;
 faces[i].dataset.pos=0;
 if(!quiet.matches && visible) {
  // Let the new front sheet lift free of the stack before it settles.
  faces[i].animate([{translate:'0 0',scale:'1'},{translate:'0 -4%',scale:'1.035',offset:.43},{translate:'0 0',scale:'1'}],{duration:490,easing:'ease-in-out'});
 }
}
function clearDock(el){
 requestAnimationFrame(()=>{
  if(!el || dock.hidden || !el.closest('main'))return;
  const b=el.getBoundingClientRect(),top=dock.getBoundingClientRect().top;
  if(b.top<innerHeight && b.bottom>top-18)scrollBy({top:b.bottom-top+26,behavior:quiet.matches?'instant':'smooth'});
 })
}
function dockState(){
 dock.hidden=visible||!requested||audio.ended;
 document.body.classList.toggle('has-dock',!dock.hidden);
}
const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.4;dockState()},{threshold:[0,.4]});
observer.observe(mainPlayer);
function paint(){
 const synth=db[active],d=selected(),base=synth.name+', '+d.title;
 all('.artist').forEach(a=>{a.textContent=synth.name;a.href=synth.url;a.setAttribute('aria-label','Ver '+synth.name)});
 all('.song').forEach(x=>{x.textContent=d.title.split(' · ')[0];x.title=d.title});
 all('.wave svg').forEach((el,j)=>{
   const id='bars'+j;
   const bars=d.wave.map((v,n)=>{
    const size=1.1+12.7*Math.pow(v,2.25);
    return 'M'+(1.65+n*320/d.wave.length).toFixed(1)+' '+(15-size).toFixed(1)+'v'+(size*2).toFixed(1);
   }).join('');
   el.innerHTML='<defs><linearGradient id="'+id+'"><stop offset="0" stop-color="'+synth.colors[1]+'"/><stop offset="0" stop-color="#957b8b"/></linearGradient></defs><path d="'+bars+'" fill="none" stroke-width="2.08" stroke-linecap="round" stroke="url(#'+id+')"/>';
 });
 scene.style.setProperty('--tint',synth.colors[0]);
 decks.forEach(el=>{el.style.setProperty('--shade',synth.colors[1]);el.style.setProperty('--tint',synth.colors[0])});
 const mark=$('.now-art');
 const src=active===5?'assets/tape.webp':'assets/drawing-'+synth.id+'.webp';
 if(mark.getAttribute('src')!==src)mark.src=src;
 if(active<5) paintFan(active);
 if(active===5&&!$('.show-dem img').src)$('.show-dem img').src=$('.show-dem img').dataset.src;
 $('.show-dem').hidden=active!==5;
 faces.forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===shown));el.setAttribute('aria-label',(i===shown?'Ampliar ':'Mostrar ')+db[i].name)});
 for(const el of all('[data-do=back],[data-do=forward]')){
  let k=el.dataset.do==='forward'?1:-1;
  let item=active===5?db[5].demos[mod(record+k)].title:db[mod(active+k)].name;
  el.setAttribute('aria-label',(k===1?'Siguiente: ':'Anterior: ')+item);el.title=item;
 }
 updateControls();time();
}
function previewButton(){
 const btn=$('.preview-note'), s=db[view], pick=s.demos[+inputs[view].value], on=view===active&&!audio.paused&&!audio.ended;
 btn.classList.toggle('active',on);
 btn.setAttribute('aria-label',(on?'Pausar ':'Escuchar ')+pick.title.split(' · ')[0]+', '+s.name);
 $('.listen-title').textContent=(on?'Pausar ':'Escuchar ')+pick.title.split(' · ')[0];
 $('.solo').href=s.url;$('.solo').textContent='Ver '+s.name;
}
// Use the same real recording peaks as the player. No extra audio is loaded.
const levels=$('.levels');
// The still is already the correct ink until the reel crops are ready.
const cassette=$('.tape button'), sheet=cassette.querySelector('img');
function readyInk(){
 if(!sheet.naturalWidth)return;
 cassette.style.setProperty('--hub-image','url("'+(sheet.currentSrc||sheet.src)+'")');
 cassette.classList.add('ink-ready');
}
sheet.addEventListener('load',readyInk,{once:true});
function showInk(){sheet.src=sheet.dataset.ink}
if('IntersectionObserver' in window){
 const nearby=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){nearby.disconnect();showInk()}
 },{rootMargin:'800px 0px'});
 nearby.observe(cassette);
}else showInk();
let lastTake=-1;
function levelProgress(portion){
 for(const stop of levels.getElementsByTagName('stop'))stop.setAttribute('offset',portion);
}
function syncTake(){
 const n=+inputs[5].value;
 if(n!==lastTake){
  const peaks=db[5].demos[n].wave;
  const d=peaks.map((v,i)=>{
    const h=(.75+9*Math.pow(v,2.15));
    return 'M'+(1.55+i*300/peaks.length).toFixed(2)+' '+(11-h).toFixed(2)+'v'+(h*2).toFixed(2);
  }).join('');
  levels.innerHTML='<defs><linearGradient id="demoInk"><stop stop-color="#932052"/><stop stop-color="#857480"/></linearGradient></defs><path fill="none" stroke="url(#demoInk)" stroke-width="1.72" stroke-linecap="round" d="'+d+'"/>';
  lastTake=n;
 }
 if(active!==5)levelProgress(0);
}

function updateControls(){
 syncTake();
 const on=!audio.paused&&!audio.ended;
 const category=+($('.choices button[aria-pressed=true]')?.dataset.mode??-1);
 $('.liner').textContent=['En cada canción, un solo sintetizador toca todo menos la batería.','Un lead de cada sintetizador.','Un pad de cada sintetizador.','Un pluck de cada sintetizador.'][category]||'Suenan las opciones elegidas en la tabla de abajo.';
 all('.voice').forEach((el,i)=>el.textContent=category===0?timbres[i]:db[i].demos[+inputs[i].value].title.split(' · ')[0]);
 all('tbody tr').forEach((row,i)=>row.classList.toggle('playing',i===active&&on));
 pics.forEach((pic,i)=>pic.classList.toggle('current',i===active));
 previewButton();
 all('.tour').forEach(el=>{
  el.classList.toggle('active',tour&&on); el.setAttribute('aria-pressed',String(tour));
  el.querySelector('.tour-label').textContent=tour?(on?'Pausar '+(active+1)+' de 5':'Seguir '+(active+1)+' de 5'):'Oír los cinco'
 });
 all('[data-sound],.transport').forEach(b=>{
  const n=b.hasAttribute('data-sound')?+b.dataset.sound:active;
  const hit=n===active&&on;
  b.classList.toggle('active',hit);
  const action=hit?'Pausar ':'Reproducir ', take=db[n].demos[+inputs[n].value].title;
  if(b.matches('.portrait')){
   b.querySelector('.action').textContent=action;
   b.querySelector('.selection').textContent=(take===b.querySelector('.voice').textContent&&category!==0?'':', '+take);
  }else b.setAttribute('aria-label',action+db[n].name+', '+take);
 });
 dockState();
}
const progress=decks.map(el=>({time:el.querySelector('.time'),slider:el.querySelector('.wave input'),steps:el.getElementsByTagName('stop')}));
let timestamp=-1;
const seekBars=decks.map(d=>d.querySelector('.wave'));
function time(){
 const t=audio.currentTime||queuedTime||0, duration=audio.duration||selected().duration;
 const percent=Math.min(1,Math.max(0,t/duration));
 if(active===5)levelProgress(percent);
 progress.forEach(({time,slider,steps},i)=>{
  seekBars[i].style.setProperty('--progress', (percent*100).toFixed(3)+'%');
  seekBars[i].classList.toggle('started',percent>0&&percent<1);
  const stamp=clock(t)+' / '+clock(Math.ceil(duration));
  if(time.textContent!==stamp)time.textContent=stamp;
  slider.value=Math.round(percent*1000);
  const label=clock(t)+' de '+clock(Math.ceil(duration));
  if(slider.getAttribute('aria-valuetext')!==label)slider.setAttribute('aria-valuetext',label);
  for(let k=0;k<steps.length;k++)steps[k].setAttribute('offset',percent);
 });
}
const strings=all('.threads path');
function animate(){
 cancelAnimationFrame(currentMotion);
 if(audio.paused||audio.ended||quiet.matches||document.hidden)return;
 if(Math.abs(audio.currentTime-timestamp)<.032){currentMotion=requestAnimationFrame(animate);return}
 timestamp=audio.currentTime;time();
 const clip=selected(),phase=audio.currentTime/clip.duration;
 let env=clip.envelope[Math.floor(phase*clip.envelope.length)]||0;
 if(pics[active])pics[active].style.setProperty('--env',env);
 if(visible)strings.forEach((p,i)=>{
  const delta=env*(i===active?10:4);
  p.style.transform='translateY('+(Math.sin(i+audio.currentTime*3)*delta).toFixed(2)+'px)';
 });
 currentMotion=requestAnimationFrame(animate);
}
function rest(){
 cancelAnimationFrame(currentMotion);all('.threads path').forEach(p=>p.style.transform='');pics.forEach(p=>p.style.removeProperty('--env'));updateControls()
}
function play(){
 const ticket=++run;
 if(!audio.getAttribute('src'))audio.src='assets/'+selected().src;
 requested=true;
 if(audio.ended)audio.currentTime=0;
 audio.play().then(()=>{if(ticket===run) message('Suena '+db[active].name+', '+selected().title)}).catch(e=>{
  if(e.name==='AbortError'||ticket!==run)return; tour=false;
  requested=false;updateControls();notice('Grabación no disponible','Inténtalo de nuevo.');
 });
}
function stop(){
 ++run;requested=false;queuedTime=0;
 audio.pause();audio.removeAttribute('src');audio.load();rest();time();
}
function select(i,j,action='keep'){
 const resume=!audio.paused&&!audio.ended;
 const same=i===active&&record===j;
 if(!same){
  stop();active=i;record=j;inputs[i].value=String(j);paint();
  if(i<5) changeView(i,tab);
 }
 if(action==='start'||(action==='keep'&&resume))play();
 if(action==='toggle'){
  if(same&&resume)audio.pause();else play();
 }
}
function skip(k){
 tour=false;
 if(active===5)select(5,mod(record+k),'keep');
 else {const n=mod(active+k);select(n,+inputs[n].value,'keep')}
}
function changeView(i,t){
 view=i;tab=t;let a=db[i];previewButton();
 const film=$('.watch');
 film.href=shots[i].dataset.film;
 film.querySelector('span').textContent='Mira '+a.name+' en YouTube';
 $('.desk').style.setProperty('--desk',a.colors[0]);
 shots.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===view)));
 features.forEach((b,k)=>{
  b.setAttribute('aria-expanded',String(k===tab));
  b.nextElementSibling.hidden=k!==tab;
 });
 const img=$('#screen'),src='assets/'+a.id+'-'+tab+'.webp',key=++requestNo;
 const next=new Image();next.onload=()=>{
  if(key!==requestNo)return;
  img.src=src;img.alt=a.name+', '+features[t].textContent;
  $('.inspect').setAttribute('aria-label','Ampliar: '+img.alt);
  if(!quiet.matches)img.animate([{opacity:.78},{opacity:1}],{duration:220,easing:'ease-out'});
 };next.src=src;
}
function zoom(which){
 const modal=$('dialog'),pic=modal.querySelector('img');
 pic.src=which.src;pic.alt=which.alt||'Interfaz de '+db[shown].name;modal.setAttribute('aria-label',pic.alt);modal.showModal();let sc=modal.querySelector('.zoom-scroll');sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2;sc.scrollTop=0;
}
function notice(heading,text){
 const modal=$('.notice');$('#osc-error').textContent=heading;modal.querySelector('p').textContent=text;modal.showModal();
}
function moveReview(delta){
 const quotes=all('figure');review=mod(review+delta,quotes.length);
 quotes.forEach((f,k)=>f.hidden=k!==review);markReview()
}
function markReview(){
 const panel=$('.index-dots'),n=all('.quotes figure').length;
 if(!panel.childElementCount)for(let i=0;i<n;i++)panel.appendChild(document.createElement('i'));
 Array.from(panel.children).forEach((el,i)=>el.classList.toggle('here',i===review))
}
markReview();
function showMode(n){
 tour=false;updateControls();
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.mode===n)));updateControls();
}
function toggleTour(){
 if(tour){if(audio.paused)play();else audio.pause();return}
 tour=true;select(0,+inputs[0].value,'start');
 if(audio.readyState&&audio.currentTime)audio.currentTime=0;
}
const commands={
 tour:toggleTour,
 audition:()=>{tour=false;select(view,+inputs[view].value,'toggle');updateControls();clearDock($('.audition'))},
 play:()=>select(active,record,'toggle'),back:()=>skip(-1),forward:()=>skip(1),stop:()=>{tour=false;stop()},
 demzoom:()=>zoom($('.show-dem img')),earlier:()=>moveReview(-1),later:()=>moveReview(1),zoom:()=>zoom($('#screen')),dismiss:()=>$('dialog[open]').close()
};
$('.watch').addEventListener('click',()=>{if(!audio.paused)audio.pause()});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))clearDock(e.target)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const a=b.dataset;
 if(a.do)commands[a.do]();
 else if('mode'in a){
  const key=+a.mode;showMode(key);matrix[key].forEach((v,i)=>inputs[i].value=String(v));
  const n=active===5?shown:active;
  if(n!==active||+inputs[n].value!==record)select(n,+inputs[n].value);updateControls();
 }else if('face'in a){
  if(block){block=false;return}
  const n=+a.face;
  if(n===shown&&active!==5)zoom(b.querySelector('img'));
  else {tour=false;select(n,+inputs[n].value);updateControls()}
 }else if('feature'in a){if(b.getAttribute('aria-expanded')==='true'){b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true}else changeView(view,+a.feature)}
 else if('view'in a)changeView(+a.view,tab);
 else if('sound'in a){tour=false;select(+a.sound,+inputs[+a.sound].value,'toggle');updateControls();clearDock(b.closest('tr')||b)}

});
inputs.forEach((b,i)=>b.addEventListener('change',()=>{
 tour=false;if(i!==5)showMode(matrix.findIndex(row=>row.every((v,j)=>+inputs[j].value===v)));
 select(i,+b.value);updateControls();clearDock(b);
}));
all('.volume input').forEach(el=>el.addEventListener('input',()=>{
 audio.volume=Number(el.value)/100;all('.volume input').forEach(x=>x.value=el.value)
}));
all('.wave input').forEach(el=>el.addEventListener('input',()=>{
 const value=(audio.duration||selected().duration)*Number(el.value)/1000;
 if(audio.readyState>0)audio.currentTime=value;
 else {queuedTime=value;if(!audio.getAttribute('src')){audio.src='assets/'+selected().src;audio.load()}}
 time()
}));
audio.addEventListener('loadedmetadata',()=>{if(queuedTime){audio.currentTime=queuedTime;queuedTime=0}time()});
audio.addEventListener('playing',()=>{updateControls();animate()});
audio.addEventListener('play',updateControls);
audio.addEventListener('timeupdate',time);
audio.addEventListener('pause',rest);
audio.addEventListener('ended',()=>{
 if(tour&&active<4){let n=active+1;select(n,+inputs[n].value,'start');return}
 tour=false;requested=false;rest();time()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)rest();else animate()});
window.addEventListener('pagehide',stop);
quiet.addEventListener('change',()=>quiet.matches?rest():animate());
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
fan.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.face');block=false;
 if(!el||e.button!==0||!e.isPrimary||+el.dataset.pos)return;
 drag={x:e.clientX,id:e.pointerId,el};el.setPointerCapture(e.pointerId);
});
fan.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const x=e.clientX-drag.x;
 if(Math.abs(x)<6&&!block)return;
 block=true;const factor=Math.max(-.48,Math.min(.48,x/fan.clientWidth));
 drag.el.classList.add('drag');
 drag.el.style.setProperty('--dx',factor*85+'%');drag.el.style.setProperty('--r',factor*14+'deg');
});
function drop(e){
 if(!drag||e.pointerId!==drag.id)return;
 const {el,x}=drag;drag=null;
 el.classList.remove('drag');el.style.removeProperty('--dx');el.style.removeProperty('--r');
 const dx=e.clientX-x;
 if(Math.abs(dx)>Math.min(56,fan.clientWidth*.15)&&e.type==='pointerup'){
  tour=false;const n=mod(shown+(dx<0?1:-1));select(n,+inputs[n].value)
 }
 setTimeout(()=>block=false,200)
}
fan.addEventListener('pointercancel',drop);fan.addEventListener('pointerup',drop);
paint();
})();
