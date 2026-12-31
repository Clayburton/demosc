(()=>{
'use strict';
const bank=document.querySelector('.bank'),q=s=>bank.querySelector(s),all=s=>Array.from(bank.querySelectorAll(s));
const song=document.querySelector('audio'),player=q('.bank-audio'),field=q('input[type=search]'),select=q('select'),directory=q('.directory');
const groups=all('.bank-group').map(g=>({g,category:g.dataset.group,rows:Array.from(g.querySelectorAll('.audition'))}));
const list=all('.audition'),main=q('.library-play'),seek=q('.rail input'),label=q('.strip strong'),playhead=q('.rail .bars'),mix=q('.mix');
let current=null,filtered=list,cycle=[],request=0,tick=0,entry;
const text=b=>b.querySelector('.patch').textContent;
const simple=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function mark(b,on){
 if(!b)return;
 b.classList.toggle('active',on);
 b.setAttribute('aria-pressed',String(on));
 b.setAttribute('aria-label',(on?'Pausar ':'Reproducir ')+text(b))
}
function button(){
 const live=!player.paused&&!player.ended;
 mark(current,live);main.classList.toggle('active',live);
 main.setAttribute('aria-label',(live?'Pausar ':'Reproducir ')+(current?text(current):'preset'));
}
function progress(){
 const ratio=player.duration>0&&!player.ended?player.currentTime/player.duration:0;
 seek.value=Math.round(ratio*1000);
 seek.setAttribute('aria-valuetext',(ratio*(Number(current?.dataset.time)||0)).toFixed(1)+' segundos');
 playhead.classList.toggle('is-tracking',ratio>0&&ratio<1);
 playhead.style.setProperty('--osc-head',(100*ratio)+'%');
 playhead.querySelectorAll('stop').forEach(stop=>stop.setAttribute('offset',ratio));
}
function follow(){
 tick=0;progress();
 if(bank.open&&!player.paused&&!player.ended)tick=requestAnimationFrame(follow)
}
function release(){
 ++request;cancelAnimationFrame(tick);tick=0;
 player.pause();player.removeAttribute('src');player.load();
 if(current){current.removeAttribute('aria-current');mark(current,false)}
 current=null;progress();button()
}
function choose(b){
 if(b===current)return;
 release();
 current=b;
 if(!b)return;
 b.setAttribute('aria-current','true');
 label.textContent=text(b);seek.setAttribute('aria-label','Buscar en '+text(b));
 const a=b.dataset.wave.split(',').map(Number);
 playhead.querySelector('path').setAttribute('d',a.map((v,k)=>{const h=1+v*.16;return 'M'+(2+4*k)+' '+(18-h).toFixed(2)+'v'+(h*2).toFixed(2)}).join(''));
 button()
}
async function play(b,restart=false,scroll=false){
 if(!b||!bank.open)return;
 if(b===current&&!player.paused&&!restart){player.pause();return}
 choose(b);
 cycle=cycle.filter(t=>t!==b);
 if(scroll)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 song.pause();try{player.volume=song.volume}catch{}
 if(!player.getAttribute('src'))player.src=b.dataset.file;
 if(player.ended||restart)player.currentTime=0;
 const id=++request;
 label.textContent=text(b);
 try{await player.play()}catch(e){
  if(id===request&&e.name!=='AbortError'){label.textContent='No se pudo reproducir. Inténtalo de nuevo.';button()}
 }
}
function filter(){
 const key=simple(field.value),folder=select.value;
 filtered=[];
 for(const {g,category,rows} of groups){
   let count=0;
   for(const b of rows){
    const visible=(!folder||folder===category)&&simple(category+' '+g.querySelector('h3').firstChild.textContent+' '+text(b)).includes(key);
    b.closest('li').hidden=!visible;if(visible){++count;filtered.push(b)}
   }
   g.hidden=count===0;g.querySelector('small').textContent=count
 }
 const n=filtered.length;
 q('output').textContent=n+' de '+list.length;
 q('.directory p').hidden=n>0;
 q('.deck').hidden=!n;mix.disabled=n<2;all('[data-step]').forEach(b=>b.disabled=n<2);
 if(!filtered.includes(current))choose(filtered[0]||null);
 cycle=filtered.slice();directory.scrollTop=0
}
function step(by){
 const n=filtered.length;
 if(n)play(filtered[(filtered.indexOf(current)+by+n)%n],true,true)
}
mix.onclick=()=>{
 if(!cycle.length)cycle=filtered.slice();
 const eligible=cycle.length===1?cycle:cycle.filter(b=>b!==current);
 play(eligible[Math.floor(Math.random()*eligible.length)],true,true)
};
for(const b of list)b.onclick=()=>play(b);
main.onclick=()=>play(current);
for(const b of all('[data-step]'))b.onclick=()=>step(+b.dataset.step);
seek.addEventListener('input',()=>{
 if(!current)return;
 const t=Number(seek.value)/1000;
 if(!player.getAttribute('src'))play(current);
 const id=request;
 function jump(){if(id===request&&Number.isFinite(player.duration)){player.currentTime=t*player.duration;progress()}}
 if(player.readyState)jump();else player.addEventListener('loadedmetadata',jump,{once:true})
});
player.addEventListener('play',()=>{button();if(!tick)tick=requestAnimationFrame(follow)});
for(const e of ['pause','ended','seeked'])player.addEventListener(e,()=>{button();progress()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause()});
addEventListener('pagehide',release);
field.oninput=select.onchange=filter;
field.addEventListener('keydown',e=>{if(e.key==='Escape'&&field.value){e.preventDefault();field.value='';filter()}});
q('.reset-bank').onclick=()=>{select.value=field.value='';filter();field.focus()};
for(const b of document.querySelectorAll('.show-bank'))b.onclick=()=>{
 entry=b;song.pause();select.value=field.value='';bank.showModal();filter();
 const hit=list.find(b=>b.dataset.file===document.querySelector('.song').dataset.file);
 if(hit){choose(hit);hit.scrollIntoView({block:'center',behavior:'instant'})}
 if(matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true});else q('.leave').focus({preventScroll:true})
};
q('.leave').onclick=()=>bank.close();
bank.addEventListener('close',()=>{release();if(!document.querySelector('dialog[open]'))entry?.focus({preventScroll:true})});
q('.buy').addEventListener('click',()=>{player.pause();bank.close()},true);
})();
