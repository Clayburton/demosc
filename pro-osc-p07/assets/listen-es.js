(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],audio=$('audio'),tracks=window.ckiTracks,dock=$('.dock'),continuous=$('.sequence'),toggle=$('.toggle'),waves=all('main .bars'),recall=$('.recall'),cue=$('.cue'),compact=matchMedia('(max-width:760px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let index=0,pending=0,tour=false,started=false,shown=3,story=0,rev=0,raf=0,lastTick=-1,updating=false;
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const clips=all(".clip"),buttons=all('[data-take]'),volumes=all('.volume input');
const title=()=>tracks[index].name;
const status=t=>$('.sr').textContent=t;
let engaged=null,bookmark=0;
function cueLabel(){
 const back=(index===0&&!audio.ended?audio.currentTime:bookmark)>=+cue.dataset.time-.25;
 const text=back?'Oír la intro':'Ir a '+clock(+cue.dataset.time);
 if(cue.textContent!==text){cue.textContent=text;$('.song').classList.toggle('intro-cue',back)}
}
const fraction=()=>Math.min(1,audio.currentTime/(audio.duration||tracks[index].duration));
const ink=(el,f)=>{
 const wave=el.querySelector('.bars');
 if(!wave)return;
 const value=f.toFixed(4);
 if(wave.dataset.pos===value)return;
 if(!el.classList.contains('track')){
  wave.style.setProperty('--osc-head',(f*100).toFixed(3)+'%');
  wave.classList.toggle('is-tracking',f>0&&f<1)
 }
 wave.dataset.pos=value;
 for(const stop of wave.querySelectorAll('stop'))stop.setAttribute('offset',value)
};
const seekMain=$('.song .seek input'),seekDock=$('.dock .seek input');
function position(){
 const seconds=audio.currentTime||0,p=fraction(),label=clock(seconds)+' / '+clock(tracks[index].duration);
 const now=index===0;cueLabel();
 if(now){ink($('.song'),p);$('.song .time').textContent=label;seekMain.value=Math.round(1000*p);seekMain.setAttribute('aria-valuetext',label)}
 else{ink(clips[index-1],p);if(bookmark>0){const label=clock(bookmark)+' / '+clock(tracks[0].duration);ink($('.song'),bookmark/tracks[0].duration);seekMain.value=Math.round(1000*bookmark/tracks[0].duration);seekMain.setAttribute('aria-valuetext',label);$('.song .time').textContent=label}}
 ink(dock,p);seekDock.value=Math.round(1000*p);seekDock.setAttribute('aria-valuetext',label);$('.dock .time').textContent=label;
 const a=tracks[index].amp,k=Math.min(a.length-1,Math.floor(seconds*20));
 window.ckiResponse?.(index,a[k]/100,!audio.paused&&!audio.ended);
}
function animate(t){
 if(document.hidden||audio.paused||audio.ended){raf=0;return}
 if(t-lastTick>48){position();lastTick=t}
 raf=requestAnimationFrame(animate)
}
function updateDock(){
 updating=false;if(!started||audio.ended){dock.hidden=true;document.body.classList.remove('docked');return}
 const r=(engaged===recall?recall:index?clips[index-1]:$('.song')).getBoundingClientRect();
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
  if(b.classList.contains('clip')){
    b.removeAttribute('aria-label');
    b.setAttribute('aria-pressed',String(on));
    b.title=(on?'Pausar ':'Reproducir ')+s.name;
  }else b.setAttribute('aria-label',(on?'Pausar ':'Reproducir ')+s.name);
  if(b.classList.contains('art'))b.title=(on?'Pausar ':'Reproducir ')+s.name
 });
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
  const copy=waves[index].cloneNode(true);
  copy.querySelector('linearGradient').id='dock-wave';
  copy.querySelector('path').setAttribute('stroke','url(#dock-wave)');
  $('.dock .seek').prepend(copy);dock.dataset.current=String(index)
 }
 position();later()
}
function resetBars(){
 $('.song .time').textContent='0:00 / '+clock(tracks[0].duration);seekMain.value=0;seekMain.setAttribute('aria-valuetext','0:00');ink($('.song'),0);
 all('.clip').forEach(el=>ink(el,0))
}
function activate(n,resume=false){
 if(index!==n||!audio.getAttribute('src')){
  if(index===0&&n!==0)bookmark=audio.ended?0:audio.currentTime;
  ++seekSerial;++pending;audio.pause();index=n;resetBars();audio.src='assets/'+tracks[n].src;
  if(n===0&&resume&&bookmark>0){
   const ticket=seekSerial,at=bookmark;bookmark=0;
   audio.addEventListener('loadedmetadata',()=>{if(ticket===seekSerial&&index===0){audio.currentTime=at;position()}},{once:true})
  }
 }
}
async function play(n){
 activate(n,true);if(audio.ended)audio.currentTime=0;
 const ticket=++pending;started=true;
 try{await audio.play();if(ticket!==pending)return;status('Suena '+title());draw()}
 catch(e){if(ticket!==pending||e.name==='AbortError')return;started=tour=false;draw();status('Grabación no disponible. Inténtalo de nuevo.');$('.sr').classList.add('problem')}
}
function pause(){++pending;audio.pause();draw()}
function press(n){if(n===index&&!audio.paused)pause();else play(n)}
function clear(){
 ++seekSerial;++pending;engaged=null;bookmark=0;started=tour=false;audio.pause();audio.preload='none';audio.removeAttribute('src');audio.load();resetBars();draw()
}
buttons.forEach(b=>b.addEventListener('click',()=>{
 engaged=b;tour=false;press(+b.dataset.take)
}));
cue.addEventListener('click',()=>{
 const mark=(index===0&&!audio.ended?audio.currentTime:bookmark)>=+cue.dataset.time-.25?0:+cue.dataset.time;
 tour=false;engaged=cue;bookmark=0;activate(0);
 const serial=++seekSerial;
 const jump=()=>{if(serial!==seekSerial||index!==0)return;audio.currentTime=mark;position()};
 if(audio.readyState)jump();else audio.addEventListener('loadedmetadata',jump,{once:true});
 play(0)
});
continuous.addEventListener('click',()=>{engaged=continuous;if(tour)press(index);else{tour=true;play(1);audio.currentTime=0}});
toggle.addEventListener('click',()=>press(index));
$('.stop').addEventListener('click',clear);
volumes.forEach(e=>e.addEventListener('input',()=>{video.volume=audio.volume=e.value/100;volumes.forEach(v=>v.value=e.value)}));
audio.volume=.35;
let seekSerial=0;
for(const bar of [seekMain,seekDock]){
 bar.addEventListener('input',()=>{
   const value=bar.value/1000,was=!audio.paused;if(bar===seekMain){engaged=bar;bookmark=0}
   if(bar===seekMain&&index){tour=false;activate(0);if(was)play(0);else draw()}
   else activate(index);
   const serial=++seekSerial;
   const jump=()=>{if(serial!==seekSerial)return;audio.currentTime=value*(audio.duration||tracks[index].duration);position()};
   if(audio.readyState)jump();else{audio.addEventListener('loadedmetadata',jump,{once:true});if(audio.paused&&audio.preload==='none')audio.preload='metadata'}
 })
}
audio.addEventListener('play',()=>{$('.sr').classList.remove('problem');draw();if(!raf)raf=requestAnimationFrame(animate)});
audio.addEventListener('pause',draw);
audio.addEventListener('timeupdate',position);
audio.addEventListener('ended',()=>{
 if(tour&&index<4)play(index+1);
 else{started=tour=false;draw();if(!index){bookmark=0;resetBars();cueLabel()}else ink(clips[index-1],0);status('Terminó '+title())}
});
addEventListener('pagehide',clear);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!audio.paused&&!raf)raf=requestAnimationFrame(animate)});
const movie=$('.performance'),video=movie.querySelector('video'),playMovie=$('.transport'),movieSeek=$('.track input'),message=$('.caption-line'),cues=all('[data-jump]'),download=$('.broken');
let movieTicket=0,movieFrame=0,movieLabel='';
function showTime(){
 const t=video.currentTime||0,end=video.ended,live=!video.paused&&!end;
 let part=0;
 for(let i=1;i<cues.length;i++){if(t+.001>=Number(cues[i].dataset.jump))part=i;}
 playMovie.classList.toggle('active',live);
 playMovie.setAttribute('aria-label',live?'Pausar el video':end?'Repetir el video':t?'Seguir el video':'Reproducir el video');
 const label=end?"0:24":clock(t);
 if($('.readout').textContent!==label)$('.readout').textContent=label;
 movieSeek.value=Math.round(t*100);
 movieSeek.setAttribute('aria-valuetext',label+' de 0:24. '+cues[part].textContent);
 ink($('.track'),Math.min(1,t/24));
 if(cues[part].getAttribute('aria-current')!=='true')for(const [i,b] of cues.entries())b.setAttribute('aria-current',String(part===i));
 const caption=cues[part].dataset.note;
 if(!download.hidden)return;
 if(movieLabel!==caption){message.textContent=movieLabel=caption}
}
function movieTick(){
 showTime();
 movieFrame=!video.paused&&!video.ended&&movie.open?requestAnimationFrame(movieTick):0;
}
function filmError(){
 download.hidden=false;
 message.textContent="El video no se pudo reproducir aquí.";
}
function startMovie(from){
 const ticket=++movieTicket;
 if(!movie.open){
  tour=started=false;pause();updateDock();
  movie.showModal();
  if(!reduce.matches&&movie.animate)movie.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:195,easing:'ease-out'});
 }
 if(!video.src||video.error){video.src=video.dataset.source; video.load()}
 download.hidden=true;movieLabel='';
 video.volume=audio.volume;
 if(from!==undefined){
   if(video.readyState||from===0)video.currentTime=from;
   else if(from)video.addEventListener('loadedmetadata',()=>{if(ticket===movieTicket&&movie.open)video.currentTime=from},{once:true})
 }
 showTime();
 video.play().catch(error=>{if(ticket!==movieTicket||!movie.open||error.name==='AbortError')return;filmError()});
}
function flipMovie(){
 if(!video.paused&&!video.ended){++movieTicket;video.pause();movie.classList.remove('waiting')}
 else startMovie(video.ended?0:undefined)
}
all('[data-performance]').forEach(b=>b.addEventListener('click',()=>startMovie(0)));
video.addEventListener('play',()=>{
 if(!movie.open){video.pause();return}
 if(!audio.paused)pause();
 if(!movieFrame)movieTick()
});
video.addEventListener('playing',()=>{movie.classList.remove('waiting');if(!movieFrame)movieTick()});
video.addEventListener('waiting',()=>movie.classList.add('waiting'));
video.addEventListener('error',()=>{if(movie.open)filmError()});
for(const e of ['timeupdate','ended','pause','loadedmetadata','seeked'])video.addEventListener(e,showTime);
movie.addEventListener('close',()=>{
 ++movieTicket;video.pause();cancelAnimationFrame(movieFrame);movieFrame=0;
 movie.classList.remove('waiting');if(video.readyState)video.currentTime=0;
});
movie.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!e.target.closest('button,input,a')){e.preventDefault();flipMovie()}
});
movieSeek.addEventListener('input',()=>{if(video.readyState)video.currentTime=+movieSeek.value/100});
playMovie.addEventListener('click',flipMovie);
video.addEventListener('click',flipMovie);
cues.forEach(c=>c.addEventListener('click',()=>startMovie(+c.dataset.jump)));
audio.addEventListener('play',()=>{if(!video.paused)video.pause()});
addEventListener('pagehide',()=>{if(movie.open)movie.close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!video.paused)video.pause()});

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
 const expanded=compact.matches||i!==shown||parts[i].getAttribute('aria-expanded')!=='true';
 parts.forEach((el,k)=>{
   const yes=k===i&&expanded;
   el.setAttribute('aria-expanded',String(yes));el.closest('.part').lastElementChild.hidden=!yes;
 });
 if(expanded){
  shown=i;
  if(photo.getAttribute('src')!=='assets/'+parts[i].dataset.screen){
    photo.removeAttribute('srcset');photo.src=next.src;
  }
  all('[data-view]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
  photo.alt=$('h1 img').alt+', '+parts[i].textContent;
  reveal(parts[i].closest('.part').lastElementChild)
 }
 const r=parts[i].getBoundingClientRect();
 if(!compact.matches&&r.top<0&&target.top>=0)scrollBy(0,r.top-target.top);
}
all('[data-view]').forEach((b,i)=>b.addEventListener('click',()=>{if(i!==shown) change(i)}));
function viewMode(){
  parts.forEach(b=>{b.tabIndex=compact.matches?-1:0;b.disabled=compact.matches});
  if(compact.matches&&parts[shown].getAttribute('aria-expanded')!=='true')change(shown)
 }
 compact.addEventListener('change',viewMode);viewMode();
parts.forEach((b,i)=>b.addEventListener('click',()=>change(i)));
all('[data-area]').forEach((b,i)=>b.addEventListener('click',()=>{if(i!==shown||parts[i].getAttribute('aria-expanded')!=='true')change(i)}));
for(const b of all('.big,.expand'))b.addEventListener('click',()=>{
 pic.src='assets/'+parts[shown].dataset.screen;pic.alt=photo.alt;pic.width=1260;pic.height=shown===3?1040:1042;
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
