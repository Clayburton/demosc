(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],audio=$('audio'),tracks=window.ckiTracks.slice(),dock=$('.dock'),continuous=$('.sequence'),toggle=$('.toggle'),waves=all('main .bars'),recall=$('.recall'),cue=$('.cue'),compact=matchMedia('(max-width:760px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let index=0,pending=0,tour=false,started=false,shown=0,story=0,rev=0,raf=0,lastTick=-1,updating=false;
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const clips=all(".clip"),buttons=all('[data-take]'),volumes=all('.volume input');
const title=()=>tracks[index].name;
const status=t=>$('.sr').textContent=t;
let engaged=null,bookmark=0;
// The cow plays genuine bank previews through the original shared transport.
const cow=$('.art'),drawNext=$('.find'),undo=$('.undo'),hero=$('.song'),link=$('.song-link'),legend=$('.byline p');
const openingCredit=legend.textContent, head=$('.main-play'),seekHero=hero.querySelector('input[type=range]');
const baseline=hero.querySelector('.bars svg').cloneNode(true);
const nextLabel=drawNext.querySelector('span');
nextLabel.dataset.initial=nextLabel.textContent;
const shelf=all('.bank .audition').map(row=>{
 const wave=row.dataset.wave.split(',').map(Number);
 const kind=row.closest('.bank-group').dataset.group;
 const n=tracks.push({name:row.querySelector('.patch').textContent,src:row.dataset.file.slice(7),kind,wave,amp:wave,duration:+row.dataset.time})-1;
 return n
}).filter(n=>tracks[n].kind!=='User');
const families=all('.patch-pair [data-family]'),sets=new Map(),lastInGroup=new Map();
const firstChoice={Bass:'Brain Salad',Leads:'Good Cow'};
let featured=0,pool=[],history=[],cursor=-1;
function nextInFamily(group){
 const family=shelf.filter(i=>tracks[i].kind===group);
 const seen=sets.get(group);
 const choices=seen?.length?seen:family;
 const different=i=>i!==featured&&i!==lastInGroup.get(group);
 const eligible=choices.filter(different);
 const options=eligible.length?eligible:choices.filter(i=>i!==featured);
 if(!options.length)options.push(...family.filter(different));
 return (!seen&&options.find(i=>tracks[i].name===firstChoice[group]))||options[Math.floor(Math.random()*options.length)]
}
function remember(which){
 const group=tracks[which].kind;
 lastInGroup.set(group,which);
 const set=sets.get(group);
 sets.set(group,(set?.length?set:shelf.filter(n=>tracks[n].kind===group)).filter(n=>n!==which));
 if(!pool.length)pool=shelf.slice();
 pool=pool.filter(n=>n!==which);
 history.splice(cursor+1);
 if(history.length>=160){history.shift();cursor--}
 history.push(which);
}
function solo(group){
 const one=nextInFamily(group);
 if(one===undefined)return;
 remember(one);cursor++;
 tour=false;engaged=head;
 play(one)
}
for(const b of families)b.addEventListener('click',()=>{
 if(index>=5&&tracks[index].kind===b.dataset.family&&!audio.ended){
  engaged=head;press(index);return
 }
 solo(b.dataset.family)
});
function setFeature(n){
 if(featured===n)return;
 featured=n;
 const t=tracks[n],svg=baseline.cloneNode(true);
 if(n){
   svg.setAttribute('viewBox','0 0 '+(t.wave.length*4)+' 36');
   svg.querySelector('path').setAttribute('d',t.wave.map((v,i)=>{const h=1+v*.16;return 'M'+(2+4*i)+' '+(18-h).toFixed(2)+'v'+(h*2).toFixed(2)}).join(''))
 }
 hero.querySelector('.bars svg').replaceWith(svg);
 delete hero.querySelector('.bars').dataset.pos;
 hero.classList.toggle('sample',!!n);
 link.textContent=t.name;hero.dataset.file=n?'assets/'+t.src:'';seekHero.setAttribute('aria-label','Buscar en '+t.name);
 legend.textContent=n?'Preset de '+({'Bass':'bajo','Brass':'metales','Hits & FX':'golpes y FX','Keys':'teclado','Leads':'lead','Pads':'pad','Strings':'cuerdas','Winds':'vientos'}[t.kind]||t.kind):openingCredit;
 nextLabel.textContent=n?'Siguiente preset':nextLabel.dataset.initial;
 cow.setAttribute('aria-label',n?'Reproducir el siguiente preset':'Reproducir un preset de Moo-Osc al azar');
 undo.hidden=!n||cursor<1;

}
function pick(by){
 if(by<0&&cursor<1)return;
 if(by>0&&cursor===history.length-1){
  if(!pool.length)pool=shelf.slice();
  let group=tracks[history[cursor]]?.kind;
  let choices=pool.filter(n=>tracks[n].kind!==group);
  if(cursor<0)choices=pool.filter(n=>['Bernie Bass','I Feel Bass','Goom','Good Cow','Bite Me','Pink Machine','Electric Friends','Magic Woman'].includes(tracks[n].name));
  if(!choices.length)choices=pool;
  const unheard=choices.filter(i=>i!==lastInGroup.get(tracks[i].kind));
  if(unheard.length)choices=unheard;
  const chosen=choices[Math.floor(Math.random()*choices.length)];
  remember(chosen)
 }
 cursor+=by;
 lastInGroup.set(tracks[history[cursor]].kind,history[cursor]);
 tour=false;engaged=head;
 play(history[cursor])
}
cow.onclick=drawNext.onclick=()=>pick(1);
undo.onclick=()=>{pick(-1);if(undo.hidden)drawNext.focus({preventScroll:true})};
head.onclick=link.onclick=()=>{tour=false;engaged=head;press(featured)};
function cueLabel(){
 if(featured){const message=bookmark?'Seguir con Happy Cows':'Reproducir Happy Cows';if(cue.textContent!==message)cue.textContent=message;return}
 const back=(index===0&&!audio.ended?elapsed():bookmark)>=+cue.dataset.time-.25;
 const text=back?'Desde el principio':'Saltar la intro';
 if(cue.textContent!==text){cue.textContent=text;$('.song').classList.toggle('intro-cue',back)}
}
// Keep the song position while its metadata loads, even if another tap interrupts it.
const elapsed=()=>!audio.readyState?(index===0?bookmark:0):audio.currentTime||0;
const fraction=()=>Math.min(1,elapsed()/(audio.duration||tracks[index].duration));
const ink=(el,f)=>{
 const wave=el.querySelector('.bars');
 if(!wave)return;
 const value=f.toFixed(4);
 if(el.classList.contains('clip')){
  const bar=el.querySelector('input');
  bar.value=Math.round(1000*f);
  bar.setAttribute('aria-valuetext', (f*tracks[+el.querySelector('[data-take]').dataset.take].duration).toFixed(1)+' segundos')
 }
 if(wave.dataset.pos===value)return;
 wave.dataset.pos=value;
 wave.style.setProperty('--osc-head',(f*100).toFixed(3)+'%');
 wave.classList.toggle('is-tracking',f>0&&f<1);
 for(const stop of wave.querySelectorAll('stop'))stop.setAttribute('offset',value)
};
const seekMain=$('.song .seek input'),seekDock=$('.dock .seek input');
function position(){
 const seconds=audio.ended&&index>=5?0:elapsed(),p=audio.ended&&index>=5?0:fraction(),label=clock(seconds)+' / '+clock(Math.round(tracks[index].duration));
 const now=index===featured;cueLabel();
 if(now){ink($('.song'),p);$('.song .time').textContent=label;seekMain.value=Math.round(1000*p);seekMain.setAttribute('aria-valuetext',label)}
 else{ink(clips[index-1],p);if(bookmark>0){const label=clock(bookmark)+' / '+clock(Math.round(tracks[0].duration));ink($('.song'),bookmark/tracks[0].duration);seekMain.value=Math.round(1000*bookmark/tracks[0].duration);seekMain.setAttribute('aria-valuetext',label);$('.song .time').textContent=label}}
 ink(dock,p);seekDock.value=Math.round(1000*p);seekDock.setAttribute('aria-valuetext',label);$('.dock .time').textContent=label;
 const a=tracks[index].amp,k=Math.min(a.length-1,Math.floor(index>=5?p*a.length:seconds*20));
 if(index>=5&&!reduce.matches){
    for(const b of families)if(tracks[index].kind===b.dataset.family)b.style.setProperty('--played',(100*p).toFixed(2)+'%')
 }
 window.ckiResponse?.(index,a[k]/100,audio.readyState>=2&&!audio.paused&&!audio.ended,tracks[index].src);
}
function animate(t){
 if(document.hidden||audio.paused||audio.ended){raf=0;return}
 if(t-lastTick>25){position();lastTick=t}
 raf=requestAnimationFrame(animate)
}
// Show an exact cue time without interrupting the current recording.
for(const [i,bar] of all('.song .seek,.clip .scrub,.dock .seek').entries()){
 const cursor=document.createElement('span');
 cursor.className='preview-time';cursor.hidden=true;cursor.setAttribute('aria-hidden','true');bar.append(cursor);
 function point(e){
  if(e.pointerType!=='mouse')return;
  const rect=bar.getBoundingClientRect();
  const x=Math.min(rect.width,Math.max(0,e.clientX-rect.x)),track=bar===seekDock.parentElement?index:i===0?featured:i;
  const time=tracks[track].duration*x/rect.width;
  cursor.textContent=track?time.toFixed(1)+'s':clock(time);
  cursor.style.left=x+'px';cursor.hidden=false;
  cursor.style.setProperty('--nudge',Math.min(0,innerWidth-e.clientX-29)+Math.max(0,29-e.clientX)+'px')
 }
 for(const ev of ['pointerenter','pointermove'])bar.addEventListener(ev,point,{passive:true});
 for(const ev of ['pointerleave','pointercancel'])bar.addEventListener(ev,()=>cursor.hidden=true)
}
function updateDock(){
 updating=false;if(!started||audio.ended){dock.hidden=true;document.body.classList.remove('docked');return}
 const r=(engaged===recall?recall:index&&index<5?clips[index-1]:$('.song')).getBoundingClientRect();
 const visible=r.bottom>r.height*.52&&r.top<innerHeight-r.height*.52;
 dock.hidden=!started||visible||audio.ended;
 document.body.classList.toggle('docked',!dock.hidden);
}
function later(){if(!updating){updating=true;requestAnimationFrame(updateDock)}}
addEventListener('scroll',later,{passive:true});addEventListener('resize',later);
function draw(){
 const live=!audio.paused&&!audio.ended;
 buttons.forEach(b=>{
  const n=+b.dataset.take,s=tracks[n],on=live&&index===n;
  b.classList.toggle('active',on);
  if(b===recall)return;
  if(b.classList.contains('listen-clip')){
    b.removeAttribute('aria-label');
    b.setAttribute('aria-pressed',String(on));
    b.title=(on?'Pausar ':'Reproducir ')+s.name;
  }else b.setAttribute('aria-label',(on?'Pausar ':'Reproducir ')+s.name);
 });
 const isOn=live&&index===featured;
 for(const el of [head,link]){
  el.classList.toggle('active',isOn);
  el.setAttribute('aria-label',(isOn?'Pausar ':'Reproducir ')+tracks[featured].name)
 }
 cow.classList.toggle('active',live);
 const family=index>=5?tracks[index].kind:'';
 for(const b of families){
   const name=b.dataset.family==='Bass'?'bajo':'lead';
   const on=live&&b.dataset.family===family;
   const resume=index>=5&&b.dataset.family===family&&!live&&!audio.ended;
   b.setAttribute('aria-label',on?'Pausar '+title():resume?'Seguir '+title():'Reproducir '+(sets.has(b.dataset.family)?'otro ':'un ')+'preset de '+name);
   b.setAttribute('aria-pressed',String(on));
   b.classList.toggle('active',on);
 }
 cow.dataset.family=live?family:'';
 recall.dataset.take=index;
 recall.querySelector('span:last-child').textContent=(live?'Pausar ':started?'Seguir ':'Reproducir ')+title();
 recall.classList.toggle('active',live);
 toggle.classList.toggle('active',live);
 toggle.setAttribute('aria-label',(live?'Pausar ':'Reproducir ')+title());
 continuous.classList.toggle('active',live&&tour);
 continuous.setAttribute('aria-pressed',String(tour));

 continuous.querySelector('b').textContent=tour?(live?'Pausar':'Seguir')+' '+index+'/4':'Oír los cuatro';
 $('.dock strong').textContent=title();
 if(started&&dock.dataset.current!==String(index)){
  $('.dock .bars')?.remove();
  const copy=waves[index>=5?0:index].cloneNode(true);
  copy.querySelector('linearGradient').id='dock-wave';
  copy.querySelector('path').setAttribute('stroke','url(#dock-wave)');
  $('.dock .seek').prepend(copy);dock.dataset.current=String(index)
 }
 position();later()
}
function resetBars(){
 $('.song .time').textContent='0:00 / '+clock(Math.round(tracks[featured].duration));seekMain.value=0;seekMain.setAttribute('aria-valuetext','0:00');ink($('.song'),0);
 all('.clip').forEach(el=>ink(el,0))
}
function activate(n,resume=false){
 if(index!==n||!audio.getAttribute('src')){
  if(index===0&&n!==0)bookmark=audio.ended?0:elapsed();
  ++seekSerial;++pending;audio.pause();index=n;setFeature(n>=5?n:0);resetBars();audio.src='assets/'+tracks[n].src;
  if(n===0&&resume&&bookmark>0){
   const ticket=seekSerial,at=bookmark;
   audio.addEventListener('loadedmetadata',()=>{if(ticket===seekSerial&&index===0){audio.currentTime=at;bookmark=0;position()}},{once:true})
  }
 }
}
async function play(n){
 activate(n,true);if(audio.ended)audio.currentTime=0;
 const ticket=++pending;started=true;
 try{
  // Commit title, timer, play icons and active ring in the same input event.
  const start=audio.play();
  draw();
  await start;
  if(ticket!==pending)return;
  status('Suena '+title())
 }
 catch(e){if(ticket!==pending||e.name==='AbortError')return;started=tour=false;draw();status('Grabación no disponible. Inténtalo de nuevo.');$('.sr').classList.add('problem')}
}
function pause(){++pending;audio.pause();draw()}
function press(n){if(n===index&&!audio.paused)pause();else play(n)}
function clear(){
 ++seekSerial;++pending;engaged=null;bookmark=0;started=tour=false;audio.pause();audio.preload='none';audio.removeAttribute('src');audio.load();index=0;setFeature(0);resetBars();draw()
}
buttons.forEach(b=>b.addEventListener('click',()=>{
 engaged=b;tour=false;press(+b.dataset.take)
}));
cue.addEventListener('click',()=>{
 if(featured){engaged=head;tour=false;play(0);return}
 const mark=(index===0&&!audio.ended?elapsed():bookmark)>=+cue.dataset.time-.25?0:+cue.dataset.time;
 tour=false;engaged=cue;bookmark=0;activate(0);
 const serial=++seekSerial;
 const jump=()=>{if(serial!==seekSerial||index!==0)return;audio.currentTime=mark;position()};
 if(audio.readyState)jump();else audio.addEventListener('loadedmetadata',jump,{once:true});
 play(0)
});
continuous.addEventListener('click',()=>{engaged=continuous;if(tour)press(index);else{tour=true;play(1);audio.currentTime=0}});
toggle.addEventListener('click',()=>press(index));
$('.stop').addEventListener('click',clear);
volumes.forEach(e=>e.addEventListener('input',()=>{audio.volume=e.value/100;volumes.forEach(v=>v.value=e.value)}));
// When the OS owns volume, leave the whole waveform available for seeking.
try { audio.volume=.35 } catch {}
if(Math.abs(audio.volume-.35)>.01 || /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)){
 document.documentElement.classList.add('system-volume');
 for(const el of all('.volume'))el.hidden=true
}
let seekSerial=0;
for(const bar of [seekMain,seekDock]){
 bar.addEventListener('input',()=>{
   const value=bar.value/1000,was=!audio.paused;if(bar===seekMain){engaged=bar;if(!featured)bookmark=0}
   if(bar===seekMain&&index!==featured){tour=false;activate(featured);if(was)play(featured);else draw()}
   else activate(index);
   const serial=++seekSerial;
   const jump=()=>{if(serial!==seekSerial)return;audio.currentTime=value*(audio.duration||tracks[index].duration);position()};
   if(audio.readyState)jump();else{audio.addEventListener('loadedmetadata',jump,{once:true});if(audio.paused&&audio.preload==='none')audio.preload='metadata'}
 })
}
clips.forEach((clip,i)=>{
 const scrub=clip.querySelector('input');
 scrub.addEventListener('input',()=>{
  const frac=Number(scrub.value)/1000;
  tour=false;engaged=clip;
  if(index!==i+1||audio.paused)play(i+1);
  const id=++seekSerial;
  const seek=()=>{
   if(id!==seekSerial||index!==i+1)return;
   audio.currentTime=frac*audio.duration;position()
  };
  if(audio.readyState)seek();else audio.addEventListener('loadedmetadata',seek,{once:true})
 })
});
audio.addEventListener('play',()=>{$('.sr').classList.remove('problem');draw();if(!raf)raf=requestAnimationFrame(animate)});
audio.addEventListener('pause',draw);
audio.addEventListener('timeupdate',position);audio.addEventListener('seeked',position);
audio.addEventListener('ended',()=>{
 if(!audio.ended)return;
 if(tour&&index<4)play(index+1);
 else{started=tour=false;draw();if(!index){bookmark=0;resetBars();cueLabel()}else if(index>=5){ink(hero,0);seekMain.value=0;seekMain.setAttribute("aria-valuetext","0 segundos");$(".song .time").textContent="0:00 / "+clock(Math.round(tracks[index].duration))}else ink(clips[index-1],0);status('Terminó '+title())}
});
addEventListener('pagehide',clear);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(!audio.paused&&!raf)raf=requestAnimationFrame(animate)});
const parts=all('[data-part]'),photo=$('.big img'),zoom=$('.zoom'),pic=$('.zoom img');
function reveal(el){
 if(reduce.matches||!el.animate)return;
 el.animate([{opacity:.68,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'})
}
async function change(i){
 const t=++story,next=new Image();next.src='assets/'+parts[i].dataset.screen;
 try{await next.decode()}catch{if(t===story)status('Imagen no disponible. Inténtalo de nuevo.');return}
 if(t!==story)return;
 const target=parts[i].getBoundingClientRect();

 parts.forEach((el,k)=>{
   const yes=k===i;
   el.setAttribute('aria-expanded',String(yes));el.closest('.part').lastElementChild.hidden=!yes;
 });
 shown=i;
  if(photo.getAttribute('src')!=='assets/'+parts[i].dataset.screen){
    photo.removeAttribute('srcset');photo.src=next.src;
  }
  all('[data-view]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
  photo.alt=$('h1 img').alt+', '+parts[i].textContent;
  if(zoom.open)setZoom(i);
  reveal(parts[i].closest('.part').lastElementChild)
 const r=parts[i].getBoundingClientRect();
 if(!zoom.open&&!compact.matches&&r.top<0&&target.top>=0)scrollBy(0,r.top-target.top);
}
all('[data-view]').forEach((b,i)=>b.addEventListener('click',()=>{change(i)}));
for(const tabs of [parts,all('[data-view]')]){
 tabs.forEach((b,i)=>b.addEventListener('keydown',e=>{
  const to={ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4}[e.key];
  if(to===undefined)return;
  e.preventDefault();tabs[to].focus();change(to)
 }))
}
function viewMode(){
  parts.forEach(b=>{b.tabIndex=compact.matches?-1:0;b.disabled=compact.matches});
  if(compact.matches&&parts[shown].getAttribute('aria-expanded')!=='true')change(shown)
 }
 compact.addEventListener('change',viewMode);viewMode();
parts.forEach((b,i)=>b.addEventListener('click',()=>change(i)));
all('[data-area]').forEach((b,i)=>b.addEventListener('click',()=>{change(i)}));
let focusScreen=shown;
function setZoom(i){
 pic.src='assets/'+parts[i].dataset.screen;pic.alt=photo.alt;pic.width=1266;pic.height=1044;
 $('.zoom-nav span').textContent=parts[i].textContent;
}
function nextScreen(step){
 focusScreen=(focusScreen+step+parts.length)%parts.length;
 change(focusScreen)
}
for(const b of all('[data-slide]'))b.addEventListener('click',()=>nextScreen(Number(b.dataset.slide)));
zoom.addEventListener('keydown',e=>{
 // Leave native scroll keys available in the enlarged image region.
 if(e.target===$('.zoom div')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();nextScreen(e.key==='ArrowLeft'?-1:1)
 }
});
for(const b of all('.big,.expand'))b.addEventListener('click',()=>{
 focusScreen=shown;setZoom(shown);
 pause();zoom.showModal();
 const box=$('.zoom div');box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;box.scrollTop=0
});

all('dialog').forEach(d=>{d.querySelector('button').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()})});
const quotes=all('.say figure');
all('[data-review]').forEach(b=>b.addEventListener('click',()=>{
 rev=(rev+quotes.length+Number(b.dataset.review))%quotes.length;
 quotes.forEach((e,n)=>e.hidden=rev!==n);reveal(quotes[rev])
}));
all('a[target]').forEach(a=>a.addEventListener('click',()=>{if(!audio.paused)pause()}));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dock.hidden&&!$('dialog[open]'))clear();
});
document.addEventListener('focusin',e=>{if(!dock.hidden&&e.target.closest('main')&&e.target.matches(':focus-visible')){
 const rect=e.target.getBoundingClientRect();if(rect.bottom>dock.getBoundingClientRect().top)scrollBy(0,rect.bottom-dock.getBoundingClientRect().top+18)
}});
draw()
})();

/* Quick inspection keeps your place in the song. */
(()=>{
 const $=s=>document.querySelector(s);
 const trigger=$('.peek'),art=$('.art'),face=$('.reveal-face'),instant=matchMedia('(prefers-reduced-motion: reduce)');
 function flip(){
  const show=face.hidden;
  face.hidden=!show;art.hidden=show;
  trigger.classList.toggle('showing',show);
  trigger.querySelector('span').textContent=show?'Volver a la vaca':'Ver el instrumento';
  const to=show?face:art;
  $('.patch-pair').hidden=show;
  if(!instant.matches&&to.animate)to.animate([{opacity:.1,transform:'translateY(4px) scale(.98)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
 }
 trigger.addEventListener('click',flip);
 face.addEventListener('click',()=>$('.expand').click());
 new MutationObserver(()=>{face.querySelector('img').src=$('.big img').src}).observe($('.big img'),{attributes:true,attributeFilter:['src']});
})();
