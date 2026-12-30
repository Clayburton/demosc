(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const audio=$('audio'),list=window.DEM,cuts=all('[data-take]').sort((a,b)=>a.dataset.take-b.dataset.take);
const main=all('.cassette,.note,.miniplay'),sequence=$('.continuous'),volume=$('.volume input'),mute=$('.volume button'),state=$('#status');
const signals=cuts.map(c=>c.querySelector('.signal')),sliders=signals.map(s=>s.querySelector('input'));
const buttons=cuts.map(c=>c.querySelector('.listen')),presetCount=all('.cut').length;
let selected=-1,mode='single',pending=false,op=0,frame=0,last=0,wait=0,offset=null,finished=false,dragging=-1;
const live=()=>!audio.paused&&!audio.ended;
const length=()=>audio.readyState&&Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:list[selected]?.duration||1;
const percentage=()=>selected<0?0:Math.min(1,(offset??audio.currentTime)/length());
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const songTime=$('.runtime'),songLength=clock(Math.round(list[presetCount].duration));
// Use every recording once. Traversing history never consumes another draw.
let bag=[],history=[],cursor=-1;
function fill(){
 bag=list.map((_,i)=>i);
 for(let i=bag.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [bag[i],bag[j]]=[bag[j],bag[i]]
 }
 if(bag.at(-1)===selected)bag.unshift(bag.pop());
}
function remember(i){
 if(!bag.length)fill();
 bag=bag.filter(n=>n!==i);
 history.splice(cursor+1);
 if(history[cursor]!==i)history.push(i);
 if(history.length>100)history.shift();
 cursor=history.length-1
}
function skip(direction){
 if(direction<0&&cursor>0){start(history[--cursor],'shuffle',0,true);return}
 if(direction>0&&cursor+1<history.length){start(history[++cursor],'shuffle',0,true);return}
 if(!bag.length)fill();
 start(bag.at(-1),'shuffle',0)
}
function clearSignal(i){
 if(i<0)return;
 signals[i].style.setProperty('--seek','0%');cuts[i].classList.remove('selected');
 sliders[i].value=0;sliders[i].removeAttribute('aria-valuetext');
 if(i===presetCount)songTime.textContent=songLength
}
function signal(){
 if(selected<0)return;
 const i=selected,input=sliders[i],t=offset??audio.currentTime,total=length();
 const p=percentage();
 signals[i].style.setProperty('--seek',(p*100).toFixed(3)+'%');
 if(dragging!==i)input.value=t;
 cuts[i].classList.toggle('selected',p>0&&p<1&&!audio.ended);
 const text=t.toFixed(1)+' de '+total.toFixed(1)+' segundos';
 if(input.getAttribute('aria-valuetext')!==text)input.setAttribute('aria-valuetext',text);
 if(i===presetCount){
  const time=clock(Math.ceil(Math.max(0,total-t)));
  if(songTime.textContent!==time)songTime.textContent=time
 }
}
function tick(now){
 frame=0;
 if(now-last>25){signal();last=now}
 if(live()&&!document.hidden)frame=requestAnimationFrame(tick)
}
function update(){
 const on=live(),take=list[selected],active=on||pending;
 buttons.forEach((a,i)=>{
  a.classList.toggle('on',i===selected&&active);
  a.querySelector('.verb').textContent=i===selected&&active?'Pausar ':'Reproducir '
 });
 const label=active?'Pausar '+take.name:(!take||finished?'Reproducir la cinta':'Reproducir '+take.name);
 main.forEach(a=>{a.classList.toggle('on',active);a.setAttribute('aria-label',label)});
 $('.cassette').title=active?'Arrastra para rebobinar o avanzar':label;
 const note=active?(take.kind==='Song'?'Canción entera':take.name):'Toca la cinta';
 $('.note span').textContent=note;
 $('.note').setAttribute('aria-label',note+', '+label);
 $('.now').textContent=take?take.name:'DEM-Osc';
 $('.miniplay').setAttribute('aria-label',$('.now').textContent+', '+label);
 const ordered=active&&mode==='ordered';
 sequence.classList.toggle('sequencing',ordered);
 sequence.querySelector('span').textContent=ordered?'Parar la cinta':'Oír los seis';
 [...main,...buttons].forEach(el=>el.classList.remove('busy'));
 clearTimeout(wait);
 if(pending)wait=setTimeout(()=>{if(pending)[...main,buttons[selected]].forEach(a=>a.classList.add('busy'))},220);
 if(on&&!frame)frame=requestAnimationFrame(tick);
 signal();window.deckMotion?.wake()
}
function stop(reset=false){
 op++;pending=false;offset=null;audio.pause();
 if(reset){finished=true;mode='single';if(audio.readyState)audio.currentTime=0}
 update()
}
function trouble(){
 if(!pending&&!live()&&!audio.error)return;
 stop();$('#failed').hidden=false;state.textContent='Ese sonido no se cargó. Inténtalo de nuevo.'
}
function start(i,how,at,fromHistory=false){
 const serial=++op;
 mode=how;finished=false;pending=true;$('#failed').hidden=true;
 const change=selected!==i||!!audio.error;
 if(!fromHistory&&(change||at===0||audio.ended))remember(i);
 if(change){
  clearSignal(selected);
  selected=i;audio.src='assets/'+list[i].id+'.mp3'
 }
 offset=at??(change||audio.ended?0:null);
 if(offset!==null&&audio.readyState){audio.currentTime=offset;offset=null}
 const promise=audio.play();update();
 promise?.catch(e=>{if(serial===op&&e.name!=='AbortError')trouble()})
}
function tap(){
 if(live()||pending){stop();return}
 if(selected<0||finished||audio.ended){skip(1);return}
 start(selected,mode==='ordered'?'ordered':'shuffle')
}
audio.volume=.35;
audio.addEventListener('loadedmetadata',()=>{
 if(selected<0)return;
 sliders[selected].max=length();
 if(offset!==null){if(offset>0)audio.currentTime=offset;offset=null}
 signal()
});
for(const event of ['seeked','timeupdate','durationchange'])audio.addEventListener(event,signal);
audio.addEventListener('playing',()=>{if(!live())return;pending=false;state.textContent='Suena '+list[selected].name;update()});
audio.addEventListener('waiting',()=>{if(!audio.paused){pending=true;update()}});
audio.addEventListener('pause',()=>{if(!audio.ended&&!pending){state.textContent='En pausa';update()}});
audio.addEventListener('error',trouble);
audio.addEventListener('ended',()=>{
 if(!audio.ended)return;
 if(mode==='ordered'&&selected+1<presetCount){start(selected+1,'ordered',0);return}
 if(mode==='shuffle'&&(cursor+1<history.length||bag.length)){skip(1);return}
 finished=true;pending=false;state.textContent='Terminó '+list[selected].name;update()
});
sliders.forEach((seek,i)=>{
 buttons[i].onclick=()=>{
  if(i===selected&&(pending||live()))stop();
  else start(i,'single')
 };
 function go(){
  const t=Math.min(+seek.value,+seek.max-.025);
  if(selected!==i||audio.error||audio.paused)start(i,'single',t);
  else{if(audio.readyState)audio.currentTime=t;else offset=t;signal()}
 }
 seek.addEventListener('pointerdown',()=>{dragging=i});
 seek.addEventListener('input',go);
 seek.addEventListener('change',()=>{dragging=-1;signal()});
 seek.addEventListener('pointercancel',()=>{dragging=-1});
 seek.addEventListener('click',()=>{dragging=-1;if(i!==selected||audio.paused)go()})
});
window.addEventListener('pointerup',()=>{dragging=-1});
main.forEach(a=>a.addEventListener('click',tap));
sequence.onclick=()=>{if(mode==='ordered'&&(live()||pending))stop(true);else start(0,'ordered',0)};
all('[data-next]').forEach(b=>b.onclick=()=>skip(1));
$('[data-prev]').onclick=()=>skip(-1);
$('[data-retry]').onclick=()=>start(Math.max(0,selected),mode,0,true);
function levels(){
 const muted=audio.muted||+volume.value===0;
 mute.classList.toggle('silent',muted);mute.setAttribute('aria-label',muted?'Activar el sonido':'Silenciar');
 $('.volume').style.setProperty('--level',volume.value+'%');
}
volume.oninput=()=>{audio.volume=volume.value/100;audio.muted=false;levels()};
mute.onclick=()=>{if(+volume.value===0){volume.value=35;volume.oninput()}else{audio.muted=!audio.muted;levels()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',()=>stop());
window.DEMPlayer={stop,position:percentage,wind(amount){
  if(selected<0||!audio.readyState||audio.error)return;
  finished=false;audio.currentTime=Math.max(0,Math.min(list[selected].duration-.04,amount*list[selected].duration));
  signal();update()
 },read(){
 const take=list[selected],t=audio.currentTime||0;
 return {live:live(),time:t,level:live()&&take?(take.energy[Math.min(take.energy.length-1,Math.floor(t*30))]||0)*.01:0};
}};
update()
})();
