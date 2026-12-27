(function(){
'use strict';
const root=document.querySelector('#ck-stage');if(!root||root.dataset.wired)return;
root.dataset.wired='yes';
const one=(s,r=root)=>r.querySelector(s),all=(s,r=root)=>Array.from(r.querySelectorAll(s));
const announce=one('[role=status].sr'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const isWin=/^win/i.test(navigator.userAgentData?.platform||navigator.platform);
const dem=one('[data-dem]');
if(isWin)dem.href='https://clayandkelsy.com/checkout/?add-to-cart=2042&quantity=1';
else if(!/Macintosh/.test(navigator.userAgent)||navigator.maxTouchPoints>1)dem.href='https://clayandkelsy.com/es/dem-osc/';
const film=one('video'),hot=one('.hot');
const base='https://clayburton.github.io/demosc/collection/audio/';
const song='https://clayburton.github.io/strange-demos/song-audio/tinker-warble-';
const sounds={hot:[song+'dry.m4a',song+'mix100.m4a'],dem:[base+'dem-1.mp3',base+'dem-3.mp3']};
const names={hot:['la grabación original','Tinker Warble con Hot Mess'],dem:['Winter Pad en DEM-Osc','Big Stack en DEM-Osc']};
const choice={hot:1,dem:0},pool=new Map(),positions={hot:0,dem:0};
const bank=one('.audition-bank'),note=one('.bank-info span'),detail=one('.bank-info a');
const soundsByVoice={
pro:[[1,'Balto’s Beam'],[4,'Secret Garden'],[3,'Doubble Pluck']],
chip:[[2,'Game Over'],[4,'Photosynthesis'],[1,'Chip-Monk']],
jx:[[4,'Snoty Princess'],[3,'Low String Ensemble'],[2,'JX Pizz']],
digi:[[1,'Brown Octave'],[2,'ChewToy'],[3,'Marimba']],
moo:[[4,'Solo Trumpet'],[3,'Noto Moto'],[2,'Mini EP']]
};
let voice=0,chosen=null,clock=0;
if(matchMedia('(pointer:fine)').matches)note.textContent='Haz clic en un dibujo para escucharlo.';
function titleFor(btn){return btn.querySelector('span').textContent.trim()}
function updateBank(btn){
chosen=btn;
all('.drawings button').forEach(b=>b.classList.toggle('selected',btn===b));
if(!btn)return;
const k=btn.dataset.play;
note.textContent=soundsByVoice[k][voice][1];
detail.textContent=titleFor(btn)+' $29';
detail.href='https://clayandkelsy.com/es/'+k+'-osc/';
detail.hidden=false
}
function switchVoice(i){
voice=i;
all('[data-voice]',bank).forEach((el,n)=>el.setAttribute('aria-pressed',String(n===voice)));
all('.drawings button').forEach(btn=>{
const k=btn.dataset.play;
btn.setAttribute('aria-label','Reproducir '+soundsByVoice[k][voice][1]+' en '+titleFor(btn));
btn.style.setProperty('--heard','0%');
positions[k]=0
});
if(chosen){
updateBank(chosen);
if(active===chosen)start(chosen,0)
}
}
switchVoice(0);
function tick(){
if(!active||audio.paused||document.hidden||reduce.matches)return;
progress();clock=requestAnimationFrame(tick)
}
let raw=false,active=null,audio=null,loading=0,visible=true;
function getSound(src){
if(!pool.has(src)){
const el=new Audio();el.preload='none';el.volume=.32;el.src=src;
el.onended=()=>{if(audio===el)stop()};
el.onerror=()=>{pool.delete(src);if(audio===el&&active)fail()};
el.ontimeupdate=()=>{if(active&&audio===el)progress()};
pool.set(src,el)
}
return pool.get(src)
}
function progress(){
const frac=Math.min(1,audio.currentTime/(audio.duration||1));
if(soundsByVoice[active.dataset.play]){active.style.setProperty("--heard",(100*frac)+"%");return}
const n=Math.ceil(frac*50);if(active.dataset.frame===String(n))return;
active.dataset.frame=n;all('rect',active).forEach((r,i)=>r.classList.toggle('past',i<n))
}
let intro=true;
const art=one('.artwork');
const cuts=[{"id":"pro","name":"Pro-Osc","title":"Terry Town","path":"pro-osc","file":"tape-pro-e25d086295.mp3","amp":[63,91,87,89,71,88,83,84,61,91,83,79,86,100,97,75,97,89,97,74,93,92,74,86,87,87,69,87,87,91,70,86,89,82,91,78,92,75,80,78,86,77,83,79,81,89,72,92,86,91,73,88,85,78,88,88,98,74,92,89,93,75,90,91,77,87,88,92,69,89,88,88,75,88,88,77,86,86,99,74,96,89,86,86,86,94,79,88,77,91,76,86,93,91,95,85,90,90,98,71,93,89,72,82,82,90,68,86,87,91,76,81,99,73,99,90,100,89,87,98,95,86,86,95,80,85,84,90,87,77,100,85,97,81,86,82,79,93,74,90,90,88,85,90,88,77,80,82,97,70,93,88,94,77,87,96,78,89,81,98,78,81,99,87,92,76,93,82,88,82,89,84,66,91,86,94,82,99,89,93,86,81,94,71,89,82,85,81,80,86,88,100,91,100,99,96,83,89,97,76,85,86,94,70,97,96,100,90,84,100,80,84,88,95,74,82,89,92,83,82,100,84,98,87,91,88,83,83,86,88,70,86,77,95,80,96,87,94,89,70,100,88,92,86,98,94,79,95,95,93,75,100,86,100,78,100,92,78,89,91,91,66,99,84,92,88,85,97,82,89,85,89,74,86,73,85,83,84,92,88,90,85,96,91,97,77,100,99,87,97,100,96,83,95,95,95,77,100,91,88,87,97,89,81,93,92,83,68,95,79,82,80,83,81,81,100,90,99,79,96,84,89,85,87,88,78,89,85,91,75,95,84,94,86,84,95,89,92,89,100,72,97,83,88,86,85,93,89,77,83,100,76,88,98,100,66,60,87,77,82,78,91,78,90,85,85,82,73,80,82,73,89,85,87,79,78,83,74,83,86,89,83,71,87,78,85,94,86,84,78,84,75,88,87,85,84,73,84,78,81,90,83,91,81,72,77,66,75,77,73,71,64,73,74,71,78,74,73,69,70,72,62,64,70,65,70,73,76,77,73,80,77,78,84,87,87,76,85,89,76,87,89,85,84,80,87,77,84,85,85,83,78,76,76,66,73,73,74,74,73,76,66,68,79,63,77,81,80,81,79,81,77,82,84,75,80,78,74,80,78,86,79,79,77,79,84,83,88,84,78,78,76,75,76,78,75,81,65,65,71,69,67,77,77,75,73,73,73,77,80,79,82,76,84,79,82,82,86,86,85,76,86,78,84,83,87,87,75,87,78,84,86,81,81,81,81,75,69,73,69,70,74,78,82,83,73,85,71,77,84,81,86,79,81,76,72,89,86,87,91,89,88,73,79,85,81,84,76,82,71,79,81,82,82,73,78,74,76,77,78,74,72,76,80,76,83,80,72,75,75,72,70,65,61,51,56,56,52,50,50,44,45,37,38,32,30,28,24,20,17,15,14,9,8,5,2]},{"id":"chip","name":"Chip-Osc","title":"Chip Girl","path":"chip-osc","file":"tape-chip-1e74597a49.mp3","amp":[28,37,100,100,94,97,100,99,96,100,94,87,93,90,93,92,87,84,91,86,100,86,94,79,88,89,79,84,90,87,94,90,98,87,94,80,77,91,99,99,94,84,66,84,64,72,86,67,76,89,79,82,73,82,76,100,68,100,87,59,80,83,88,95,81,59,73,70,63,76,53,60,100,93,78,69,77,90,64,95,68,76,71,75,82,67,78,61,78,55,81,62,66,66,70,75,60,72,56,74,54,76,56,65,56,64,54,59,64,56,62,53,69,47,62,51,59,41,54,50,50,53,52,51,50,49,51,53,48,51,51,50,50,55,49,50,50,50,53,49,50,49,50,48,54,51,49,49,52,53,51,50,49,49,48,54,50,49,49,51,51,51,48,48,48,48,54,51,50,49,54,51,53,50,47,49,47,53,51,49,48,52,50,51,60,36,35,28,26,64,100,91,79,82,87,84,92,71,76,88,80,76,76,83,83,77,87,97,100,97,100,65,88,78,67,85,84,72,74,85,77,64,62,54,54,92,86,93,69,74,70,71,82,69,68,61,64,68,67,75,59,62,79,100,84,100,74,77,75,68,76,67,61,71,65,71,68,54,53,55,79,91,98,96,75,75,85,78,56,75,79,72,76,91,79,68,71,76,72,75,80,68,69,69,75,75,76,80,67,72,79,67,71,65,70,69,67,73,66,65,63,65,64,58,57,62,59,55,59,55,56,55,58,59,58,53,56,60,59,60,57,61,57,60,58,59,58,52,58,59,58,59,60,53,54,58,58,60,56,57,58,62,60,59,59,56,55,56,59,61,59,56,58,60,58,58,60,55,58,54,58,61,58,57,57,60,56,59,59,57,55,56,60,61,60,56,60,60,60,62,61,56,59,59,62,64,57,58,60,62,60,56,52,51,47,42,35,34,31,31,25,25,26,25,25,25,26,26,24,26,24,25,22,24,25,27,27,29,30,34,34,40,46,55,62,66,68,66,64,60,64,64,67,69,65,66,69,70,66,71,67,65,63,63,69,67,64,63,66,65,64,67,66,60,64,64,68,68,65,65,69,69,69,70,63,68,52,33,30,30,40,80,87,87,81,73,85,64,86,63,66,79,63,77,49,80,48,70,59,86,100,99,84,73,72,85,63,57,53,57,54,38,67,36,40,39,56,65,52,55,36,61,44,50,53,34,30,30,77,100,51,22,53,72,44,70,38,64,46,57,73,55,60,39,25,29,62,53,63,35,58,74,75,79,77,67,41,52,51,31,43,36,34,88,100,100,81,85,83,61,69,63,65,53,63,94,87,87,97,76,74,79,71,63,50,65,74,81,58,82,64,74,71,100,92,83,81,58,78,68,73,35,45,39,83,54,75,72,52,78,48,82,55,60,60,46,50,33,31,29,27,61,90,100,98,95,64,61,53,70,50,66,52,59,50,45,40,33,41,70,57,53,66,46,66,74,87,64,48,50,72,54,46,46,46,50,75,100,100,95,77,74,66,68,50,50,31,24,34,77,98,97,89,83,67,80,83,68,61,68,72,57,70,73,61,55,69,93,100,53,90,66,78,74,71,66,62,62,66,59,67,57,55,52,51,59,53,67,42,40,48,44,42,44,36,34,71,100,75,61,57,46,56,57,46,50,60,44,75,46,49,42,40,45,47,48,38,32,35,58,58,46,46,30,33,25,23,22,17,14,17,38,31,24,14,16,7,7,4,2,0]},{"id":"jx","name":"JX-Osc","title":"Transformation","path":"jx-osc","file":"tape-jx-20d12be2a9.mp3","amp":[2,100,91,82,74,76,86,72,75,78,84,69,79,74,81,71,76,73,80,78,70,83,56,77,65,65,58,49,53,47,58,58,34,43,44,39,44,100,90,85,82,69,97,71,100,67,87,94,86,75,84,58,42,52,44,44,51,40,48,49,39,41,38,40,32,42,47,40,42,46,39,38,51,49,46,36,43,40,39,43,51,44,47,46,47,49,52,97,84,89,85,89,78,68,69,61,54,38,52,47,45,72,56,55,45,47,52,51,42,51,53,48,44,61,45,100,96,88,95,95,96,78,86,84,90,97,77,93,86,88,68,87,92,82,85,86,86,58,74,77,78,68,75,55,57,47,50,49,45,50,74,84,100,96,87,76,74,76,92,59,94,69,100,65,68,57,51,59,46,54,48,35,51,49,40,46,41,42,41,47,51,40,42,36,36,35,47,51,45,42,47,45,41,39,52,45,51,50,54,55,91,93,93,89,96,75,86,77,65,48,51,44,53,53,62,65,54,46,53,47,49,36,46,40,52,43,48,43,60,100,90,91,85,100,81,96,98,85,94,88,81,72,89,86,89,93,87,94,74,86,79,78,52,75,77,67,60,72,61,44,62,33,49,47,99,76,85,80,75,90,65,98,76,92,96,94,69,88,66,64,52,47,51,44,40,49,41,47,45,35,46,41,45,43,47,40,43,38,39,40,59,43,40,38,35,43,34,53,36,42,43,51,48,37,100,80,91,92,84,84,79,51,48,41,36,34,59,48,68,64,47,45,58,46,48,35,62,31,52,54,45,40,100,100,90,91,88,100,84,95,92,93,82,94,93,85,81,91,85,87,95,82,82,74,96,87,74,69,71,66,63,55,45,50,51,51,47,48,100,73,100,83,91,89,89,73,51,48,53,43,53,50,99,91,82,93,82,77,66,66,46,32,30,35,37,30,92,95,95,79,92,96,90,76,57,49,45,50,46,47,46,57,57,56,58,59,51,58,100,84,82,85,98,88,78,59,64,53,56,59,58,46,75,63,52,55,55,57,54,60,54,54,35,34,39,37,98,99,77,92,72,89,73,78,87,73,80,73,80,70,82,94,92,96,76,89,89,92,69,86,81,71,69,71,62,61,46,32,43,46,47,54,100,96,89,90,88,83,80,94,88,74,77,84,84,87,61,46,40,56,44,51,43,40,36,45,33,42,38,32,45,55,40,45,42,43,45,51,41,41,42,39,39,37,45,45,47,42,48,36,55,74,84,95,90,94,85,86,74,54,47,37,39,46,40,59,67,60,40,52,57,53,49,52,44,57,49,45,49,38,100,89,93,84,100,88,86,87,77,97,85,93,86,91,81,84,83,87,93,73,93,79,91,69,80,76,77,63,66,56,45,43,48,49,38,100,77,86,90,79,93,82,83,83,100,91,100,75,85,71,57,70,43,60,47,56,41,39,44,40,44,42,48,41,48,49,38,49,40,44,39,56,54,59,49,50,53,55,52,57,52,58,51,63,59,90,74,73,77,81,65,63,54,35,34,32,25,35,21,32,25,21,12,13,12,11,8,8,6,3,2,0]},{"id":"digi","name":"Digi-Osc","title":"Digital Dreams","path":"digi-osc","file":"tape-digi-16f6def3e8.mp3","amp":[13,29,60,69,87,57,57,49,49,45,49,52,48,48,46,41,48,50,51,50,51,50,43,48,47,52,67,68,64,80,100,99,66,60,56,52,53,59,49,45,49,51,48,48,48,50,52,52,48,41,41,52,51,60,53,44,32,82,82,65,47,59,54,44,40,44,48,48,50,49,42,42,46,49,49,46,43,37,55,37,53,68,58,73,100,100,92,55,67,57,50,42,54,48,45,47,50,48,48,49,53,49,48,51,47,50,52,52,51,52,46,52,92,83,64,61,57,53,38,46,49,48,51,55,46,45,49,50,49,48,50,45,56,46,56,63,77,64,59,100,100,80,63,63,59,45,48,54,49,42,46,44,42,44,49,50,49,43,38,37,58,43,48,57,49,42,92,96,79,49,42,51,46,43,43,47,46,49,52,44,45,46,49,50,50,49,43,68,53,48,52,41,61,100,100,100,59,53,63,67,43,42,48,50,50,52,49,49,50,51,52,53,48,42,52,50,50,48,50,48,47,89,88,75,50,57,51,45,41,44,46,44,45,45,40,43,40,42,38,38,38,53,65,62,51,44,56,74,100,100,76,44,61,77,52,35,30,35,43,48,44,35,39,45,49,48,50,46,39,45,41,63,42,50,45,81,95,86,60,41,50,45,39,41,51,47,48,47,38,45,51,50,45,48,45,33,69,68,65,49,53,72,86,100,100,62,51,71,68,44,42,52,51,45,48,48,49,45,48,48,49,47,42,43,45,47,40,41,37,63,82,96,84,42,52,41,50,39,40,52,42,47,40,39,44,43,48,40,43,44,52,64,60,56,75,52,71,100,100,85,60,54,50,41,58,38,58,40,42,45,42,40,47,44,46,49,37,41,45,38,67,56,46,45,68,84,83,76,36,42,25,37,42,48,42,46,43,45,46,38,48,44,47,51,37,60,51,40,58,45,73,93,100,100,70,77,57,52,28,33,42,50,43,49,41,38,47,42,46,50,44,44,41,46,50,42,50,41,54,88,92,64,62,52,54,34,40,44,36,49,39,49,45,44,47,41,46,47,40,46,58,62,81,53,55,80,100,100,78,58,56,50,67,47,56,39,44,41,39,32,40,37,41,47,37,43,35,48,50,28,39,43,43,59,92,99,46,50,44,44,37,39,39,49,44,44,42,41,46,43,49,53,39,38,67,49,75,48,82,54,91,100,97,82,40,63,36,54,50,46,35,45,38,42,37,37,46,41,41,44,37,37,43,35,44,41,43,44,79,81,69,63,60,50,46,41,44,47,48,49,48,43,45,48,48,47,49,48,47,43,60,68,69,60,65,99,100,84,64,53,51,53,49,57,48,50,52,49,39,44,49,51,49,49,47,43,39,59,48,58,53,49,60,79,80,54,62,48,46,35,40,46,46,44,47,40,45,43,48,44,45,39,38,53,42,51,60,65,61,65,96,80,50,40,43,34,28,29,26,24,20,21,18,15,15,13,12,11,9,7,5,3,2,0]},{"id":"moo","name":"Moo-Osc","title":"Happy Cows","path":"moo-osc","file":"tape-moo-64c50c90aa.mp3","amp":[33,54,74,100,100,95,94,96,75,64,54,49,44,37,54,54,42,42,36,38,32,28,26,26,24,26,80,86,89,89,90,87,77,53,23,20,19,17,32,62,49,43,44,41,35,24,22,16,18,14,64,86,95,89,94,92,81,84,40,43,37,39,37,31,20,25,22,22,21,24,25,23,22,23,49,72,100,89,98,91,95,61,42,21,19,18,17,19,23,21,22,22,18,36,61,53,45,43,39,82,100,100,100,88,83,89,63,47,40,45,37,39,58,51,43,44,42,37,35,33,31,32,32,57,94,94,93,94,96,84,68,41,35,33,25,31,54,64,47,42,51,33,33,29,27,23,23,57,79,94,99,98,95,87,68,63,46,43,50,53,44,40,41,37,40,38,36,39,38,37,36,33,80,96,74,97,100,79,78,61,27,24,24,24,23,25,28,27,26,27,38,52,43,41,41,38,78,100,86,75,87,100,100,40,46,38,34,36,34,43,51,47,43,36,35,33,31,30,26,26,51,85,86,91,94,91,86,69,36,21,20,19,18,51,55,49,44,45,38,31,26,21,20,22,18,84,90,97,94,96,89,73,55,46,39,36,34,42,25,23,23,25,26,26,31,27,26,26,23,60,90,68,96,83,76,85,70,38,29,28,26,27,32,31,33,32,29,30,62,51,50,49,50,67,84,100,95,97,91,86,70,50,40,34,37,36,45,48,44,40,41,38,34,35,31,32,24,26,86,77,91,89,93,87,78,51,31,31,29,29,41,62,51,47,47,44,37,25,27,33,20,22,68,85,96,100,97,97,79,80,57,47,48,52,47,44,40,40,38,43,39,43,36,38,37,36,54,71,84,98,92,92,85,71,41,26,28,27,24,27,30,21,29,22,27,62,69,58,56,48,46,99,89,100,99,100,80,79,67,42,38,36,34,51,49,51,40,42,40,34,35,36,29,31,32,68,88,87,94,94,91,83,56,29,24,25,22,26,60,52,49,48,45,40,37,31,30,32,28,59,85,96,100,95,96,88,77,63,50,41,44,40,39,28,30,31,33,29,30,34,28,32,31,37,79,100,97,90,100,86,77,54,31,32,31,30,25,30,28,27,28,28,41,61,54,50,40,42,86,75,100,95,81,100,81,64,48,38,42,39,38,51,56,43,42,40,34,35,29,28,26,27,52,88,88,90,89,95,85,71,34,23,21,22,22,46,55,54,40,48,35,30,28,22,22,22,28,84,95,93,99,99,89,66,79,43,47,45,43,44,34,28,30,29,27,25,28,26,26,27,26,62,98,78,93,100,83,73,61,33,25,24,23,23,27,28,27,27,27,34,52,38,39,36,35,68,96,100,96,95,100,100,51,47,41,41,38,36,41,53,45,48,37,42,35,36,35,33,33,48,84,88,81,97,93,88,74,48,28,27,25,24,49,66,57,54,51,52,42,31,26,23,19,18,74,90,94,98,95,93,78,58,56,48,43,39,46,35,29,30,33,32,34,37,33,34,29,30,52,90,70,88,83,77,90,81,45,29,22,22,22,30,32,31,32,31,29,54,48,45,38,40,44,91,100,82,99,99,89,82,58,38,39,38,34,36,45,44,41,40,39,34,36,31,32,32,33,78,82,85,90,89,87,79,56,27,25,27,24,30,61,51,49,47,45,38,31,25,21,20,17,18,23,20,22,24,26,30,56,50,43,47,46,44,41,34,34,33,34,32,36,33,28,24,19,18,34,33,29,27,24,20,19,16,13,13,11,9,9,8,6,6,5,3,4,3,2,0]},{"id":"hot","name":"Hot Mess","title":"Hit it Hard","path":"hot-mess","file":"tape-hot-c83b4a2ec3.mp3","amp":[2,8,15,76,78,75,80,85,87,84,83,84,82,81,81,79,81,81,81,80,76,73,64,64,65,67,62,69,74,80,80,81,75,70,72,72,75,73,72,71,73,72,72,71,70,67,68,74,68,68,66,68,67,64,58,52,50,44,39,30,23,16,10,4,2,1,0,0,0,1,1,0,0,0,0,1,3,2,1,1,3,5,16,85,86,88,83,76,62,46,64,47,39,61,74,84,83,80,84,72,35,11,10,10,13,19,40,66,70,59,33,21,13,9,9,8,16,47,100,100,100,100,100,99,100,100,100,87,78,63,56,49,36,52,75,71,61,44,28,23,18,14,9,13,19,17,12,12,4,3,10,18,17,18,16,17,14,14,10,6,4,1,5,8,30,65,62,57,41,26,34,54,46,17,18,42,36,50,55,57,54,51,53,37,19,18,18,16,17,21,27,37,47,53,33,31,21,19,15,17,19,18,15,30,71,87,87,80,76,77,78,77,78,74,70,63,54,53,51,62,70,68,60,50,56,56,54,49,43,35,28,26,22,26,18,16,13,12,13,10,11,10,9,7,7,7,4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,7,12,13,13,12,12,13,20,18,65,78,76,76,79,77,83,87,85,83,82,82,79,79,81,90,94,96,93,88,84,85,85,87,86,81,79,77,77,77,77,75,78,79,79,79,78,90,99,100,100,100,100,100,100,99,99,100,99,99,100,100,100,100,100,100,100,96,84,78,80,87,91,87,71,61,70,73,68,40,18,17,9,1,3,8,11,13,13,12,12,10,7,7,6,5,4,3,3,3,3,3,3,3,3,4,5,4,5,3,2,0,0,0,0,2,5,11,16,32,78,82,65,33,8,1,1,15,13,17,26,43,63,79,82,83,78,77,77,77,75,67,58,81,80,78,80,77,79,77,78,79,79,81,78,78,78,78,82,73,69,61,27,6,17,25,39,38,28,21,31,60,67,70,69,69,75,80,80,82,84,85,92,92,77,80,79,76,73,76,70,65,72,68,61,52,34,21,18,13,13,14,13,12,15,11,12,19,43,61,63,65,66,70,70,76,74,73,67,67,62,67,64,64,64,62,60,59,62,60,60,60,60,53,49,50,54,58,60,58,55,43,40,36,34,33,24,14,9,5,4,3,3,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2,2,3,2,2,1,1,0,1,2,7,12,15,21,72,85,83,84,84,83,86,81,82,87,88,96,96,94,91,93,93,93,93,93,94,96,93,91,92,91,45,13,19,44,50,41,28,52,71,72,79,80,83,86,88,89,90,89,89,91,94,94,93,90,86,81,83,80,79,68,56,38,20,19,18,12,14,17,20,18,26,72,90,90,89,85,85,84,85,80,74,70,72,83,88,81,75,71,69,70,68,66,61,59,55,54,50,48,42,40,38,36,34,30,25,23,20,17,13,10,6,4,2,1,0]}];
const reel=one('.spool'),transport=one('.mixtape'),playTape=one('.t-play'),back=one('.t-prev'),skip=one('.t-next'),nameLink=one('.t-product'),trackText=one('.t-name'),report=one('.t-info'),deckTitle=one('.t-copy');
const folder=new URL('.',document.currentScript.src).href;
const tape=new Audio();tape.preload='none';tape.volume=.32;
let order=[],cursor=-1,current=null,serial=0,tapeOn=false,complete=false;
function shuffle(){
const list=cuts.slice();
for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[j],list[i]]=[list[i],list[j]]}
while(list[0]===current||list[0].id==='hot')list.push(list.shift());
return list
}
function paintTape(on){
tapeOn=on;
for(const b of [reel,playTape]){
const label=complete?'Escuchar otro mixtape':(on?'Pausar ':'Reproducir ')+(current?current.title+' con '+current.name:'el mixtape');
b.setAttribute('aria-label',label);
b.setAttribute('aria-pressed',String(on))
}
transport.classList.toggle('running',on);
transport.classList.remove('buffering');
back.disabled=cursor<1;
}
function pauseTape(){
serial++;tape.pause();paintTape(false)
}
function showTrack(){
current=order[cursor];complete=false;
nameLink.href='https://clayandkelsy.com/es/'+current.path+'/';
nameLink.textContent=current.name;
nameLink.setAttribute('aria-label','Conoce '+current.name);
trackText.textContent=current.title;
deckTitle.hidden=true;report.hidden=false;
transport.style.setProperty('--played','0%');
tape.src=folder+current.file
}
function songError(){
pauseTape();deckTitle.hidden=false;report.hidden=true;
deckTitle.textContent='Prueba otra pista';
}
function startTape(){
intro=false;stop();movie();document.dispatchEvent(new Event('ck:stageplay'));
if(!current||complete){
order=shuffle();cursor=0;showTrack()
}else if(tape.error){showTrack()}
else if(tape.ended)tape.currentTime=0;
report.hidden=false;deckTitle.hidden=true;
const mark=++serial;paintTape(true);
const timer=setTimeout(()=>{if(serial===mark&&tapeOn)transport.classList.add('buffering')},350);
tape.play().then(()=>{clearTimeout(timer);if(mark===serial)transport.classList.remove('buffering')}).catch(()=>{
clearTimeout(timer);if(mark===serial&&tapeOn)songError()
})
}
function step(n){
if(n<0&&cursor<1)return;
pauseTape();
if(cursor+1===order.length&&n>0){order=order.slice(-6);order.push(...shuffle());cursor=order.length-7}
cursor+=n;showTrack();startTape()
}
function toggleTape(){if(tapeOn)pauseTape();else if(current&&!complete&&tape.ended)step(1);else startTape()}
back.onclick=()=>step(-1);skip.onclick=()=>step(1);playTape.onclick=toggleTape;deckTitle.onclick=()=>{playTape.focus({preventScroll:true});if(current&&tape.error)step(1);else toggleTape()};
tape.ontimeupdate=()=>{
if(tape.duration&&current)transport.style.setProperty('--played',(tape.currentTime*100/tape.duration)+'%')
};
tape.onended=()=>{
if(!tapeOn||!tape.ended)return;
const box=art.getBoundingClientRect();
if(cursor+1===order.length){complete=true;pauseTape();return}
if(document.hidden||box.bottom<60||nameLink===document.activeElement||(matchMedia('(hover:hover)').matches&&nameLink.matches(':hover'))){pauseTape();return}
step(1)
};
tape.onerror=()=>{if(tapeOn&&tape.error)songError()};
tape.onpause=()=>{if(tapeOn&&tape.paused&&!tape.ended&&tape.readyState>0)pauseTape()};
document.addEventListener('ck:railplay',pauseTape);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTape()});
addEventListener('pagehide',pauseTape);
document.addEventListener('click',e=>{if(e.target.closest('a[data-try]'))pauseTape()},true);
paintTape(false);
const panel=one('.panel',hot),railArt=document.querySelector('#ck-rail [data-id="hotmess"] .ckr-art');
let inRail=false,railVisible=false,peek=false,peekTimer;
const gentle=()=>reduce.matches||art.classList.contains('still')||navigator.connection?.saveData;
function movie(){
const inUse=inRail?railVisible:visible&&!raw&&(intro||peek||hot.classList.contains('playing'));
const dest=inRail?railArt:panel;
if(!dest)return;
if(film.parentNode!==dest){film.classList.remove('live');dest.appendChild(film)}
if(gentle()||document.hidden||!inUse){
film.pause();
if(gentle()||raw&&!inRail||film.paused&&film.ended)film.classList.remove('live');
return
}
film.muted=true;
film.loop=inRail||hot.classList.contains('playing');
if(!film.src)film.src='https://clayburton.github.io/strange-demos/films/hot-mess-hero-1080.h264.mp4';
if(film.paused)film.play().catch(()=>{if(film.paused)film.classList.remove('live')})
}
film.onplaying=()=>{if(!gentle()&&!film.paused)film.classList.add('live')};
film.ontimeupdate=()=>{if(intro&&film.currentTime>3.65){intro=false;movie()}};
film.onended=()=>{intro=false};
film.onerror=()=>film.classList.remove('live');
function endPeek(){clearTimeout(peekTimer);peek=false;movie()}
panel.addEventListener('pointerenter',e=>{
if(e.pointerType!=='mouse'||inRail||gentle()||raw||active||tapeOn)return;
peek=true;movie();clearTimeout(peekTimer);peekTimer=setTimeout(endPeek,3100)
});
panel.addEventListener('pointerleave',endPeek);
document.addEventListener('ck:railplay',()=>{peek=false;intro=false;movie()});
document.addEventListener('ck:railfilm',e=>{inRail=e.detail;peek=false;intro=false;movie()});
document.addEventListener('visibilitychange',movie);
if(window.IntersectionObserver){
const frames=new IntersectionObserver(items=>{for(const i of items){if(i.target===hot)visible=i.isIntersecting;else railVisible=i.isIntersecting}movie()});
frames.observe(hot);if(railArt)frames.observe(railArt)
}else{railVisible=true;movie()}
reduce.addEventListener?.('change',movie);

function stop(){
loading++;cancelAnimationFrame(clock);
if(!active)return;
audio.pause();positions[active.dataset.play]=audio.ended?0:audio.currentTime;
active.setAttribute('aria-pressed','false');active.setAttribute('aria-label',active.getAttribute('aria-label').replace('Pausar ','Reproducir '));
active.closest('article')?.classList.remove('playing');
active=null;movie()
}
function fail(){stop();announce.classList.remove('sr');announce.textContent='No se pudo cargar esa demo.'}
function start(btn,seek){
pauseTape();
intro=false;stop();movie();announce.classList.add('sr');announce.textContent='';
document.dispatchEvent(new Event('ck:stageplay'));
const k=btn.dataset.play,serial=++loading;
active=btn;
if(soundsByVoice[k])updateBank(btn);
audio=getSound(sounds[k]?.[choice[k]]||base+k+'-'+soundsByVoice[k][voice][0]+'.mp3');
const offset=seek??positions[k]??0;
if(Math.abs(offset-audio.currentTime)>.015)audio.currentTime=offset;
if(audio.ended)audio.currentTime=0;
progress();
btn.setAttribute('aria-pressed','true');
btn.setAttribute('aria-label',btn.getAttribute('aria-label').replace('Reproducir ','Pausar '));
btn.closest('article')?.classList.add('playing');
audio.play().then(()=>{
if(loading!==serial)return;movie();tick();
if(k==='hot'&&!navigator.connection?.saveData){
const other=getSound(sounds.hot[1-choice.hot]);
if(!other.readyState)other.preload='auto'
}
}).catch(()=>{if(serial===loading)fail()})
}
const peaks={"hot":[[41,41,41,41,43,44,44,43,42,44,42,42,42,44,43,43,43,43,43,42,42,42,44,43,42,43,44,43,43,43,43,44,43,42,44,41,39,43,44,44,43,43,43,42,43,41,43,43,43,42],[35,30,44,32,42,28,35,32,42,33,36,33,41,34,23,34,40,36,23,37,37,38,28,38,35,40,30,41,34,34,31,41,33,44,33,36,32,43,32,31,32,43,32,18,32,41,32,41,33,39]],"dem":[[11,18,28,36,36,32,29,27,30,41,42,39,34,25,28,30,34,42,44,39,36,30,29,40,34,38,42,37,34,36,28,25,28,20,24,31,23,26,27,20,16,19,13,9,10,6,5,4,3,3],[36,36,35,33,33,34,34,34,34,34,32,32,33,37,38,42,42,44,41,41,37,35,33,32,22,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3]]};
root.addEventListener('click',e=>{
const voiceBtn=e.target.closest('[data-voice]');
if(voiceBtn){if(+voiceBtn.dataset.voice!==voice)switchVoice(+voiceBtn.dataset.voice);return}
const pick=e.target.closest('[data-pick]');
if(pick){
const group=pick.closest('.audition'),btn=one('[data-play]',group),k=btn.dataset.play;
const i=Number(pick.dataset.pick);
if(choice[k]===i)return;
choice[k]=i;
all('[data-pick]',group).forEach(a=>a.setAttribute('aria-pressed',String(a===pick)));
if(k==='hot'){raw=!i;hot.classList.toggle('hearing-dry',raw);movie()}
btn.setAttribute('aria-label','Reproducir '+names[k][i]);
all('rect',btn).forEach((r,n)=>{const h=peaks[k][i][n];r.setAttribute('height',h);r.setAttribute('y',24-h/2)});
delete btn.dataset.frame;if(k==='dem')positions.dem=0;
if(active===btn)start(btn,k==='hot'?audio.currentTime:0);
else all('rect',btn).forEach((r,n)=>r.classList.toggle('past',k==='hot'&&n<positions.hot/12.91*50));
return
}
const btn=e.target.closest('[data-play]');if(!btn)return;
if(active===btn)stop();else start(btn,soundsByVoice[btn.dataset.play]&&chosen!==btn?0:undefined)
});
document.addEventListener('ck:railplay',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
addEventListener('pagehide',stop);
document.addEventListener('click',e=>{if(e.target.closest('a[data-try]')){stop();document.dispatchEvent(new Event('ck:stageplay'))}},true);
const amplitudes={"tinker-warble-mix100.m4a":[0,0,15,86,82,88,80,98,91,80,93,79,76,72,74,73,67,66,66,69,70,66,37,59,87,89,87,77,99,89,84,92,85,86,73,84,74,63,74,62,65,61,72,72,66,85,80,80,92,86,92,54,92,88,86,84,83,79,76,71,69,67,65,63,69,70,72,68,23,4,1,33,100,91,79,81,85,83,81,79,74,70,68,67,65,67,68,67,70,72,77,80,83,86,87,88,89,89,87,79,86,82,77,73,70,68,66,66,66,67,68,71,77,78,83,89,89,78,19,19,89,91,88,81,78,76,72,69,67,66,66,66,68,70,72,76,79,82,85,88,89,90,90,89,88,85,82,77,59,73,69,68,64,61,70,62,65,78,82,88,80,91,87,74,15,3,1,16,74,82,68,21,72,63,67,53,66,69,71,73,70,85,80,75,92,92,93,80,92,87,69,86,81,76,66,66,67,65,64,65,67,71,77,81,83,86,87,90,90,91,90,58,12,2,1,7,62,69,57,29,63,62,65,69,73,78,82,85,87,88,88,88,89,88,86,84,80,77,73,69,67,65,65,69,47,71,72,75,79,82,86,88,89,89,90,90,88,87,85,77,48,9,2,0,33,74,65,47,69,74,76,79,82,84,86,88,90,90,89,88,85,82,78,73,68,65,62,61,64,66,68,71,74,85,83,90,89,82,96,91,79,95,89,86,86,74,74,67,62,34,6,1,33,76,76,69,72,75,94,89,82,96,90,94,87,78,88,79,67,75,69,69,64,61,71,69,63,66,24,4,13,91,98,92,81,98,88,82,84,80,78,65,76,71,67,65,64,43,10,18,79,83,86,89,81,94,82,98,87,85,83,85,81,67,77,68,61,71,61,67,62,78,78,72,92,84,85,90,90,92,81,98,89,76,87,71,72,64,71,67,67,72,69,71,74,76,58,15,15,84,93,92,84,83,96,83,79,78,74,72,61,73,66,60,73,65,71,68,86,85,78,96,88,84,89,89,90,84,82,77,75,72,67,65,66,65,69,69,72,76,77,83,87,78,25,4,4,66,93,88,75,81,76,73,68,66,65,65,63,65,68,71,72,77,82,84,86,88,88,92,92,88,88,87,80,75,70,67,64,61,61,65,67,69,72,77,81,92,89,73,18,4,1,0,1,33,84,56,17,32,73,67,65,65,66,67,70,74,79,83,87,89,89,90,89,87,85,83,82,80,75,72,69,67,57,61,68,69,73,65,81,78,70,91,91,93,83,90,89,71,89,85,80,72,66,71,61,59,68,68,71,63,79,78,66,90,91,92,85,88,92,72,88,87,82,74,66,71,42],"tinker-warble-dry.m4a":[0,0,70,94,84,93,87,88,93,83,94,86,89,91,87,90,88,90,89,88,90,37,29,90,87,88,91,83,92,87,87,93,83,93,85,89,91,83,93,84,90,89,85,93,83,91,87,86,93,83,82,91,85,88,91,88,85,88,91,87,85,91,95,88,89,91,76,8,7,5,2,83,89,82,42,87,95,93,86,90,96,89,84,91,93,86,84,91,91,85,86,93,91,84,88,94,89,84,81,93,92,91,92,90,89,88,87,86,86,85,82,85,92,94,87,88,69,1,1,74,82,87,93,91,88,86,85,84,83,84,85,87,89,91,93,94,95,94,93,92,89,87,85,84,83,83,82,90,92,86,92,100,93,83,87,89,81,83,96,91,87,89,65,6,6,1,1,61,93,76,8,90,85,79,88,92,86,90,100,96,85,88,92,83,81,92,97,89,90,97,92,80,84,91,86,87,85,85,90,94,93,88,83,83,88,93,94,93,89,90,54,1,1,1,2,43,89,79,5,79,94,92,88,85,87,90,93,91,86,84,85,89,93,92,89,85,86,90,93,92,88,84,67,69,87,85,84,83,83,84,85,87,89,91,92,95,87,91,88,42,1,1,1,10,91,90,58,56,86,88,90,91,92,94,93,94,92,91,89,87,86,84,84,84,84,85,86,88,90,91,92,86,88,86,89,90,93,82,90,93,87,89,86,92,89,88,88,90,29,1,1,1,82,90,89,52,92,84,90,89,93,86,85,97,88,88,89,90,94,83,91,93,89,88,87,96,80,8,5,30,96,92,86,90,78,87,81,84,92,86,98,93,93,87,87,93,55,2,2,67,91,91,82,86,93,97,85,93,84,85,88,81,92,85,94,95,91,100,88,93,87,83,88,77,89,86,88,92,87,97,88,92,94,86,96,86,92,92,88,82,92,94,96,96,92,66,3,4,55,86,85,87,84,79,89,82,84,87,80,89,80,86,85,80,88,79,86,82,81,87,78,87,81,82,86,78,85,92,97,87,84,93,93,84,85,92,91,83,90,89,88,88,79,8,2,3,33,89,89,75,73,88,83,88,92,87,84,92,94,86,87,95,91,84,90,93,87,84,89,91,85,84,91,91,84,83,85,86,88,91,93,93,95,94,93,92,92,89,67,6,6,1,1,1,1,83,60,7,59,85,85,86,87,88,89,91,92,93,93,93,92,91,90,88,86,85,84,83,83,84,85,87,80,95,99,90,86,92,89,78,84,95,93,88,96,96,87,84,93,93,83,87,94,91,82,91,96,91,88,94,93,80,82,91,89,85,94,100,90,84,90,90,80,84,95,94,87,93,66],"dem-1.mp3":[3,19,43,46,30,40,29,36,45,44,50,35,55,63,55,61,62,64,66,65,75,73,75,79,73,70,80,82,77,74,77,79,78,82,71,77,75,71,78,65,69,72,71,63,62,68,67,71,66,70,70,59,69,65,63,61,60,65,68,69,72,76,60,66,67,81,73,83,86,72,89,100,86,81,92,85,68,84,90,74,84,78,79,89,83,79,84,71,74,88,77,66,67,62,60,53,65,60,62,60,64,63,72,61,63,60,65,77,67,69,72,64,71,69,60,77,74,76,70,72,79,75,89,91,68,91,88,73,82,87,81,86,91,90,83,89,88,77,76,77,83,83,77,87,79,85,87,87,70,65,63,67,67,66,76,62,69,68,68,56,73,57,65,66,71,85,75,82,89,84,76,84,69,70,74,70,70,79,85,75,81,80,78,76,82,72,77,86,89,88,83,87,84,74,75,84,72,81,85,79,71,75,74,63,68,72,76,80,81,78,87,63,74,82,65,85,79,72,72,66,59,57,55,48,56,62,58,68,69,57,68,67,54,63,69,63,72,70,65,61,52,46,42,43,45,52,60,58,60,69,59,60,63,66,63,74,71,69,82,63,72,64,47,50,57,45,54,65,58,64,65,50,71,61,48,74,70,56,73,68,56,68,48,50,56,41,52,53,43,43,49,39,41,45,44,51,51,60,56,48,51,45,37,41,37,38,40,38,40,40,33,29,33,25,24,33,30,31,38,29,33,31,22,27,22,19,24,20,20,22,21,16,15,13,15,13,15,14,13,12,12,12,11,11,8,8,9,7,7,6,6,5,4,3,4,3,2,2,1,0],"dem-3.mp3":[19,86,93,76,100,85,94,81,96,89,81,94,84,93,69,98,83,89,77,93,84,77,90,82,92,65,95,82,85,77,87,86,72,90,81,91,67,93,78,87,73,89,82,76,89,82,86,69,93,76,90,71,95,73,85,83,89,79,80,90,84,84,76,96,71,93,80,97,73,90,88,91,81,78,98,74,97,81,98,73,93,84,95,80,80,97,77,93,73,98,74,93,77,95,76,79,87,81,87,66,94,73,88,74,88,75,76,83,52,30,15,8,5,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"pro-1.mp3":[0,0,60,100,93,84,85,79,81,77,77,74,73,71,66,67,66,65,66,61,62,58,59,56,55,86,88,79,76,73,72,97,84,75,72,67,61,45,31,22,17,14,54,50,42,41,39,34,26,20,16,11,7,28,34,32,32,31,32,27,23,19,15,11,8,6,4,3,3,3,3,3,2,2,2,2,2,3,3,2,2,2,1,1,1,1,1,1,1,1,0],"chip-2.mp3":[0,0,57,94,93,80,81,75,77,73,75,73,75,74,74,75,72,74,75,73,76,73,75,73,76,70,71,65,63,61,57,82,95,80,81,76,77,75,54,15,3,2,89,100,82,81,81,61,27,7,5,6,3,77,90,88,76,84,69,26,12,6,7,6,5,4,3,3,3,2,2,4,3,3,2,1,1,2,2,2,1,1,1,1,1,1,1,1,1,0,0],"jx-4.mp3":[0,0,33,65,68,74,83,89,82,68,57,57,60,72,79,87,90,79,66,58,59,69,72,75,72,88,82,84,64,58,61,81,80,86,84,84,67,43,23,15,9,5,63,84,91,100,99,86,59,30,17,10,4,54,78,71,60,55,53,44,27,13,7,5,4,5,7,6,5,6,9,8,5,3,4,4,2,2,2,3,3,2,2,1,1,1,1,1,1,2,1],"digi-1.mp3":[0,0,44,73,70,68,67,67,66,66,67,69,70,72,75,73,70,70,72,72,73,74,74,72,72,100,96,95,93,94,96,63,64,66,68,71,57,17,7,6,6,7,93,85,75,71,65,57,35,20,15,14,14,54,57,55,56,54,54,35,15,8,8,9,8,11,12,13,14,9,9,8,7,7,9,8,8,5,4,3,2,4,4,4,5,5,5,5,5,4,2],"moo-4.mp3":[0,0,18,94,96,92,84,82,84,81,83,80,82,80,79,80,76,74,75,73,76,71,73,71,71,69,90,91,84,82,77,98,97,97,83,85,73,52,35,23,15,13,59,85,99,100,99,93,79,52,31,13,16,56,68,77,82,75,84,75,56,41,24,24,14,14,14,8,10,14,10,13,9,13,11,8,9,6,6,6,5,4,4,4,2,3,2,2,3,3,2]};
(()=>{
'use strict';
const $=s=>root.querySelector(s),toggle=$('.motion5'),canvas=$('.signal'),ctx=canvas.getContext('2d'),spool=$('.spool'),deck=$('.deck'),player={movie,peek:()=>({key:active?.dataset.play,el:audio,playing:!!(active&&audio&&!audio.paused)})};
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(x,min,max)=>Math.max(min,Math.min(max,x)),sin=Math.sin,exp=Math.exp;
let still=reduce.matches,visible=true,begin=performance.now(),prev=0,frame=0,until=0,w,h,x=.5,y=.5,over=false,drag=null,spin=0,roll=0,vel=0,amp=0;
function wake(ms=1150){
until=Math.max(until,performance.now()+ms);
if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)
}
function size(){
w=art.clientWidth;h=art.clientHeight;
if(canvas){const ratio=Math.min(2,devicePixelRatio);canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)}
wake()
}
function setPause(val){
if(val){roll=0;vel=0;over=false;begin=performance.now()-4100}
still=val;art.classList.toggle('still',val);
toggle.setAttribute('aria-label',val?'Reanudar el movimiento':'Pausar el movimiento');
toggle.querySelector('path').setAttribute('d',val?'M7 4L19 12L7 20Z':'M8 5v14M16 5v14');
root.classList.toggle('ck-paused',val);document.getElementById('ck-rail')?.classList.toggle('ck-paused',val);player.movie();wake()
}
toggle.onclick=()=>setPause(!still);
reduce.addEventListener('change',()=>setPause(reduce.matches));
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake()}).observe(art);
new ResizeObserver(size).observe(art);
document.addEventListener('visibilitychange',()=>wake());
document.addEventListener('click',()=>wake(1800));
new MutationObserver(()=>wake()).observe(root,{subtree:true,attributes:true,attributeFilter:['aria-pressed','data-playing']});
art.addEventListener('pointermove',e=>{
const r=art.getBoundingClientRect();x=clamp((e.clientX-r.left)/w,0,1);y=clamp((e.clientY-r.top)/h,0,1);over=true;wake()
});
art.addEventListener('pointerleave',()=>{over=false;wake()});
let cancelled=false;
if(spool){
spool.onclick=e=>{if(!e.detail||!cancelled)toggleTape();cancelled=false};
spool.onpointerdown=e=>{
if(e.button!==0)return;
const a={key:current?'mix':'',el:tape};
drag={x:e.clientX,last:e.clientX,a:a.key==='mix'?a.el:null,t:a.el?.currentTime||0};cancelled=false;
spool.setPointerCapture(e.pointerId);wake()
};
spool.onpointermove=e=>{
if(!drag)return;
const dx=e.clientX-drag.x;if(Math.abs(dx)>5)cancelled=true;
if(!cancelled)return;
vel=clamp((e.clientX-drag.last)*1.65,-25,25);drag.last=e.clientX;
if(drag.a&&drag.a.duration)drag.a.currentTime=clamp(drag.t+dx/spool.clientWidth*drag.a.duration,0,drag.a.duration-.05)
};
spool.onlostpointercapture=()=>{drag=null;wake(1750)}
}
function drawRibbon(t,d,on){
const u=still?0:exp(-2.15*t),hover=over&&!still,dir=hover?(x-.68):0;
vel*=Math.pow(.88,d);
if(!still)spin+=d*(vel+u*16+(on?2+amp*6:hover?1.8:0));
const a=-4+(still||reduce.matches?0:dir*13+12*u*sin(6*t)+amp*3+vel*.18),dy=still||reduce.matches?0:h*(.15*u*Math.cos(t*7)+(hover?(y-.5)*.08:0)-amp*.036);
deck.style.transform='translateY('+dy+'px) rotate('+a+'deg)';
deck.querySelectorAll('.wheel').forEach((el,i)=>el.style.transform='rotate('+spin*(i?1.17:1)+'deg)');
const rect=spool.getBoundingClientRect(),box=canvas.getBoundingClientRect(),side=rect.width,cx=rect.left-box.left+side/2,cy=rect.top-box.top+rect.height/2+dy,angle=a*Math.PI/180;

const shell=new Path2D();
shell.rect(-2,-2,w+4,h+4);
for(const [i,[px,py]] of [[.018,.188],[.042,.132],[.844,.058],[.899,.076],[.938,.114],[.978,.737],[.962,.794],[.916,.838],[.86,.851],[.756,.86],[.70,.865],[.56,.873],[.37,.888],[.29,.89],[.17,.896],[.124,.893],[.059,.839]].entries()){
const pt=point(px-.5,py-.5); if(i)shell.lineTo(...pt);else shell.moveTo(...pt)
}
shell.closePath();ctx.save();ctx.clip(shell,'evenodd');

function point(px,py){return [cx+side*(px*Math.cos(angle)-py*sin(angle)),cy+side*(px*sin(angle)+py*Math.cos(angle))]}
const [l,b]=point(-.21,.372),[r,f]=point(.25,.345),s=side;
const tug=hover?clamp((x-.52)*1.9,-.20,.42):0;
const pulse=still?0:.074*u*sin(t*9)+.085*amp*sin(t*6.4)+(hover?.065*(y-.5):0);
roll+=((tug+pulse)-roll)*Math.min(1,.13*d);
const q=roll*s,loopX=l-s*(w<721?.44:.48)+q*.28,loopY=b-.28*s+q*.32;
ctx.beginPath();ctx.moveTo(l,b);
if(w<=720){ctx.bezierCurveTo(l-.10*s,b+.10*s,l-.5*s,b+.13*s+q*.1,l-.32*s,b+.018*s);ctx.bezierCurveTo(l-.25*s,b-.043*s,l-.14*s,b+.13*s,l+.23*s,b+.08*s);ctx.bezierCurveTo(l+.63*s,b+.01*s,w-.18*s,b+.14*s,w+.04*s,b+.05*s)}else{
ctx.bezierCurveTo(l-.16*s,b+.17*s,loopX-.15*s,loopY+.46*s,loopX-.17*s,loopY+.1*s);
ctx.bezierCurveTo(loopX-.2*s,loopY-.22*s-2*pulse*s,loopX+.24*s,loopY-.1*s,loopX+.08*s,loopY+.15*s);
ctx.bezierCurveTo(loopX-.02*s,loopY+.32*s,loopX-.34*s-q*.3,h-.2*s,loopX-.35*s-q*.3,h+.08*s);
}ctx.moveTo(r,f);
if(w<=720){ctx.bezierCurveTo(r+.09*s,f+.08*s+q*.07,w-.03*s,f+.10*s,w+.02*s,f+.04*s)}else{
ctx.bezierCurveTo(r+.12*s,f+.27*s+q*.25,r+.54*s,f+.13*s,r+.50*s,f-.16*s);
ctx.bezierCurveTo(r+.45*s,f-.48*s-q*.5,r+.16*s,f-.23*s,r+.42*s,f-.075*s);
ctx.bezierCurveTo(r+.78*s,f+.14*s,w-.06*s,h*.15-q,w+.05*s,h*.35);
}ctx.lineWidth=s*.018;ctx.strokeStyle='#3b2231';ctx.stroke();ctx.lineWidth=s*.004;ctx.strokeStyle='#9e605f';ctx.stroke();ctx.restore()
}
function draw(now){
frame=0;if(!visible||document.hidden)return;
const d=clamp((now-prev)/16.67,.16,1.65),t=(now-begin)/1000;prev=now;
const {el,playing}=tapeOn?{el:tape,playing:!tape.paused}:player.peek(),samples=playing&&(tapeOn?current.amp:amplitudes[el.src.split('/').pop()]);
amp+=(((samples&&!still?samples[Math.floor(el.currentTime*45)]:0)||0)*.01-amp)*Math.min(.32*d,1);
if(canvas)ctx.clearRect(0,0,w,h);
if(spool){drawRibbon(t,d,playing)}
if(!still&&(now<until||t<3.4||playing||drag||over&&spool))frame=requestAnimationFrame(draw)
}
size();setPause(still);wake(3400)
})();
})();

;
(function(){
var root=document.getElementById('ck-rail'); if(!root) return;
root.classList.add('js');
var lane=root.querySelector('.ckr-lane');
var cards=[].slice.call(lane.querySelectorAll('.ckr-card'));
var prev=root.querySelector('.ckr-arrow--prev'), next=root.querySelector('.ckr-arrow--next');
var thumb=root.querySelector('.ckr-thumb'), prog=root.querySelector('.ckr-progress'), countEl=root.querySelector('.ckr-count');
var endLink=root.querySelector('.ckr-endlink'), allLink=root.querySelector('.ckr-all');
var SHOP=root.getAttribute('data-shop')||'https://clayandkelsy.com/es/plugins/';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var CATS=[['instruments','Instrumentos'],['effects','Efectos'],['bundles','Paquetes'],['apps','Apps'],['free','Gratis']];
function visible(){ return cards.filter(function(c){ return !c.hidden; }); }
function padL(){ return parseFloat(getComputedStyle(lane).paddingLeft)||0; }
function gapPx(){ return parseFloat(getComputedStyle(lane).columnGap||getComputedStyle(lane).gap)||18; }
function maxScroll(){ return Math.max(0, lane.scrollWidth-lane.clientWidth); }
function starts(){ var g=padL(); return visible().map(function(c){ return c.offsetLeft-g; }); }
function scrollTo(x,smooth){ x=Math.max(0,Math.min(maxScroll(),x)); lane.scrollTo({left:x, behavior:(smooth&&!reduce)?'smooth':'auto'}); }
function go(dir){
var s=starts(); if(!s.length) return;
var v=visible(); var w=v[0].getBoundingClientRect().width, g=gapPx();
var fit=Math.max(1, Math.floor((lane.clientWidth-padL()*2+g)/(w+g)));
var cur=0, best=Infinity; s.forEach(function(x,i){ var d=Math.abs(x-lane.scrollLeft); if(d<best){ best=d; cur=i; } });
var to=Math.max(0, Math.min(s.length-1, cur+dir*fit));
if(dir>0 && s[to]<=lane.scrollLeft+2) to=Math.min(s.length-1,to+1);
scrollTo(s[to], true);
}
prev.addEventListener('click',function(){ go(-1); });
next.addEventListener('click',function(){ go(1); });
lane.addEventListener('keydown',function(e){
if(e.key==='ArrowRight'){ go(1); e.preventDefault(); }
else if(e.key==='ArrowLeft'){ go(-1); e.preventDefault(); }
else if(e.key==='Home'){ scrollTo(0,true); e.preventDefault(); }
else if(e.key==='End'){ scrollTo(maxScroll(),true); e.preventDefault(); }
});
function paint(){
var m=maxScroll(); var f=m?lane.scrollLeft/m:0; var frac=Math.min(1, lane.clientWidth/Math.max(1,lane.scrollWidth));
thumb.style.width=(frac*100)+'%'; thumb.style.left=(f*(1-frac)*100)+'%';
prev.disabled=lane.scrollLeft<=2; next.disabled=lane.scrollLeft>=m-2;
}
lane.addEventListener('scroll',paint,{passive:true});
function scrub(e){ var r=prog.getBoundingClientRect(); var f=(e.clientX-r.left)/Math.max(1,r.width); lane.scrollLeft=Math.max(0,Math.min(1,f))*maxScroll(); }
prog.addEventListener('pointerdown',function(e){ scrub(e); try{ prog.setPointerCapture(e.pointerId); }catch(x){} prog.addEventListener('pointermove',scrub); e.preventDefault(); });
function unscrub(){ prog.removeEventListener('pointermove',scrub); }
prog.addEventListener('pointerup',unscrub); prog.addEventListener('pointercancel',unscrub);
var drag=null, moved=false, vx=0, lastX=0, lastT=0, raf=0, justDragged=false;
lane.addEventListener('pointerdown',function(e){
if(e.pointerType!=='mouse'||e.button!==0) return;
cancelAnimationFrame(raf);
drag={x:e.clientX, sl:lane.scrollLeft, id:e.pointerId}; moved=false; vx=0; lastX=e.clientX; lastT=performance.now();
});
lane.addEventListener('pointermove',function(e){
if(!drag) return;
var dx=e.clientX-drag.x;
if(!moved && Math.abs(dx)>6){ moved=true; lane.classList.add('is-dragging'); try{ lane.setPointerCapture(drag.id); }catch(x){} }
if(!moved) return;
lane.scrollLeft=drag.sl-dx;
var t=performance.now(), dt=t-lastT;
if(dt>0){ vx=0.75*vx+0.25*((e.clientX-lastX)/dt); }   
lastX=e.clientX; lastT=t; e.preventDefault();
});
function snap(){ var s=starts(); if(!s.length) return; var best=null; s.forEach(function(x){ var d=Math.abs(x-lane.scrollLeft); if(best===null||d<best.d) best={x:x,d:d}; }); scrollTo(best.x,true); }
function glide(v){
var last=performance.now();
function tick(){
var now=performance.now(), dt=(now-last)/1000; last=now;
lane.scrollLeft+=v*dt; v*=Math.pow(0.12,dt);      
if(Math.abs(v)<60 || lane.scrollLeft<=0 || lane.scrollLeft>=maxScroll()){ snap(); return; }
raf=requestAnimationFrame(tick);
}
raf=requestAnimationFrame(tick);
}
function endDrag(e){
if(!drag) return; var id=drag.id; drag=null;
if(moved){ try{ lane.releasePointerCapture(id); }catch(x){} }
if(moved){
justDragged=true; setTimeout(function(){ justDragged=false; lane.classList.remove('is-dragging'); },0);
var v=Math.max(-3.2,Math.min(3.2,-vx))*1000;       
if(!reduce && Math.abs(v)>120) glide(v); else snap();
}
}
lane.addEventListener('pointerup',endDrag); lane.addEventListener('pointercancel',endDrag);
lane.addEventListener('click',function(e){ if(justDragged){ e.preventDefault(); e.stopPropagation(); } },true);
lane.addEventListener('dragstart',function(e){ e.preventDefault(); });
var pillsWrap=root.querySelector('.ckr-pills'), pills=[];
function count(cat){ return cards.filter(function(c){ var k=c.getAttribute('data-cat'); return cat==='all'?k!=='gifts':k===cat; }).length; }
function mkPill(cat,label,n){
var b=document.createElement('button'); b.type='button'; b.className='ckr-pill'; b.setAttribute('data-cat',cat); b.setAttribute('aria-pressed','false');
b.appendChild(document.createTextNode(label+' ')); var s=document.createElement('span'); s.className='n'; s.textContent=n; b.appendChild(s);
b.addEventListener('click',function(){ apply(cat); });
pillsWrap.appendChild(b); pills.push(b);
}
mkPill('all','Todo',cards.length);
CATS.forEach(function(c){ var n=count(c[0]); if(n) mkPill(c[0],c[1],n); });
function plugs(){ return [].filter.call(cards,function(c){ var k=c.getAttribute('data-cat'); return k==='effects'||k==='instruments'||c.getAttribute('data-id')==='dem'; }).length; }
function apply(cat){ if(cur) stop(false);
cards.forEach(function(c){ c.hidden = cat!=='all' && c.getAttribute('data-cat')!==cat; });
pills.forEach(function(p){ p.setAttribute('aria-pressed', String(p.getAttribute('data-cat')===cat)); });
var n=count(cat); countEl.textContent = cat==='all' ? (plugs()+' plugins') : (n+' de '+cards.length);
var href=SHOP+(cat==='all'?'':'#'+cat); endLink.href=href; if(allLink) allLink.href=href;
lane.scrollLeft=0; place();
}
function place(){
var v=visible()[0]; if(!v){ paint(); return; }
var art=v.querySelector('.ckr-art');
var y=art.getBoundingClientRect().top - root.getBoundingClientRect().top + art.offsetHeight/2;
root.style.setProperty('--arrow-y', y+'px');
paint();
}
if('ResizeObserver' in window){ new ResizeObserver(function(){ place(); }).observe(root); }
window.addEventListener('resize',place); window.addEventListener('load',place);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(place);
apply('all');
var CDN='https://clayburton.github.io/demosc/collection/audio/';
var NAMES={pro:'Pro-Osc',chip:'Chip-Osc',jx:'JX-Osc',digi:'Digi-Osc',moo:'Moo-Osc',dem:'DEM-Osc'};
var CLIPS={
pro: ['Balto\u2019s Beam \u00b7 Lead','Don\'t Fret · Bajo','Doubble Pluck \u00b7 Pluck','Secret Garden \u00b7 Pad'],
chip:['Chip-Monk \u00b7 Pluck','Game Over \u00b7 Lead','Hot Sub · Bajo','Photosynthesis \u00b7 Pad'],
jx:  ['Fingerbib · Bajo','JX Pizz \u00b7 Pluck','Low String Ensemble \u00b7 Pad','Snoty Princess \u00b7 Lead'],
digi:['Brown Octave \u00b7 Lead','ChewToy \u00b7 Pad','Marimba \u00b7 Pluck','Tech Bass 1 \u00b7 Lead'],
moo: ['Clean Viola Bass · Bajo','Mini EP \u00b7 Pluck','Noto Moto \u00b7 Pad','Solo Trumpet \u00b7 Lead'],
dem: ['Winter Pad \u00b7 Pad','Dem EP · Teclados','Big Stack · Bajo','Tube Army \u00b7 Lead','1984 · Metales']
};
var ALL=['pro','chip','jx','digi','moo'];
var HMC='https://clayburton.github.io/strange-demos/song-audio/';
var HM=[['tinker-warble-mix100','Tinker Warble \u00b7 Tinkerbell'],['at-the-seams-mix073','At the Seams \u00b7 Circle Map'],['old-world-mix045','Old World \u00b7 Ikeda Map'],['aliens-on-the-mix-mix036','Aliens on the Mix \u00b7 Ikeda Map'],['sizzel-kit-mix033','Sizzel Kit \u00b7 Standard Map'],['hit-it-hard-mix016','Hit it Hard \u00b7 Circle Map']];
var audio=null, cur=null, idx={}; var C=125.66;
function ring(card){ return card.querySelector('.prog'); }
function ensure(){
if(audio) return audio;
audio=new Audio();audio.volume=.32; audio.preload='none';
audio.addEventListener('timeupdate',function(){ if(!cur||!audio.duration) return; var r=ring(cur); if(r) r.style.strokeDashoffset=(C*(1-audio.currentTime/audio.duration)).toFixed(2); });
audio.addEventListener('ended',function(){ stop(true); });
audio.addEventListener('error',function(){ if(cur){ var now=cur.querySelector('.ckr-now'); if(now) now.textContent='no se pudo cargar esa demo'; } var broken=cur,track=audio.src;setTimeout(function(){if(cur===broken&&audio.src===track&&audio.error)stop(true)},1400); });
return audio;
}
function stop(advance){
if(!cur) return; var c=cur; cur=null;
if(c.dataset.id==='hotmess')document.dispatchEvent(new CustomEvent('ck:railfilm',{detail:false}));c.classList.remove('is-playing'); var b=c.querySelector('.ckr-play'); if(b) b.setAttribute('aria-pressed','false');
var r=ring(c); if(r) r.style.strokeDashoffset=String(C);
if(advance){ var id=c.getAttribute('data-id'); idx[id]=(idx[id]||0)+1; }
try{ audio.pause(); }catch(e){}
}
function pick(id){
if(id==='all'){ var k=(idx.all||0)%ALL.length, s=ALL[k]; return {src:CDN+s+'-1.mp3', label:NAMES[s]+': '+CLIPS[s][0]}; }
if(id==='hotmess'){ var q=HM[(idx.hotmess||0)%HM.length]; return {src:HMC+q[0]+'.m4a', label:q[1]}; }
var list=CLIPS[id]; if(!list) return null; var j=(idx[id]||0)%list.length;
return {src:CDN+id+'-'+(j+1)+'.mp3', label:list[j]};
}
root.addEventListener('click',function(ev){
var b=ev.target.closest ? ev.target.closest('.ckr-play') : null; if(!b) return;
var card=b.closest('.ckr-card'); var id=card.getAttribute('data-id');
ensure();document.dispatchEvent(new Event('ck:railplay'));
if(cur===card){ stop(true); return; }
stop(false);
var p=pick(id); if(!p) return;
audio.src=p.src; cur=card; card.classList.add('is-playing'); b.setAttribute('aria-pressed','true');
var now=card.querySelector('.ckr-now'); if(now) now.textContent='\u25b6 '+p.label;
var pr=audio.play(); if(pr) pr.then(function(){if(cur===card&&id==='hotmess')document.dispatchEvent(new CustomEvent('ck:railfilm',{detail:true}))}).catch(function(err){if(cur===card&&err.name!=='AbortError')stop(false)});
});
document.addEventListener('visibilitychange',function(){ if(document.hidden&&cur) stop(false); });
(function(){ var pl=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||''; if(!/^win/i.test(pl)) return; var d=root.querySelector('[data-id="dem"]'); if(!d) return; var b=d.querySelector('.ckr-btn'); if(b) b.href='https://clayandkelsy.com/checkout/?add-to-cart=2042&quantity=1'; var k=d.querySelector('.ckr-kind'); if(k) k.textContent='gratis · Kontakt'; })();
var target=root.querySelector('[data-id=dem] .ckr-btn');if(target)target.href=document.querySelector('#ck-stage [data-dem]').href; document.addEventListener('ck:stageplay',function(){stop(false)}); window.__rail={go:go,apply:apply,lane:lane,snap:snap,place:place};
})();
;
(function(){const scope=document.getElementById("ck-trials");const $=(s,r=scope)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
(function () {
var dlg = $('.hmOffer:not(.hmLink)'); if (!dlg || typeof dlg.showModal !== 'function') return;
for(const a of document.querySelectorAll('#ck-stage a[data-try],#ck-rail a[data-try]'))a.href="https://clayandkelsy.com/go/hot-mess-download"+(/Windows NT/.test(navigator.userAgent)?"-windows":"");var lang = (location.pathname.match(/^\/(ja|zh|es)\//) || [])[1];   
function withLang(o) { if (lang) o.lang = lang; return JSON.stringify(o); }
var M = { fail: 'Algo salió mal. Vuelve a intentarlo.', sent: 'Revisa tu correo: ahí tienes el código y cómo ingresarlo.',
already: 'Este correo ya está registrado. Busca nuestro correo con el código y, si no lo ves, revisa la carpeta de spam.' };
var form = dlg.querySelector('.hmOfferForm'), msg = dlg.querySelector('.hmOfferMsg'), key = dlg.querySelector('.hmOfferKey'), opener = null;
var got = function (s, k) { try { return window[s].getItem(k); } catch (e) { return null; } };
var keep = function (s, k) { try { window[s].setItem(k, '1'); } catch (e) {} };
var desk = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
function drawDeJong(c) {
var dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
if (!W || !H) return;
c.width = W; c.height = H; var g = c.getContext('2d'); if (!g) return;
var R = new Float32Array(W * H), G = new Float32Array(W * H), B = new Float32Array(W * H);
var img = g.createImageData(W, H), px = img.data;
var x = 0.1, y = 0.07, s = W / 4.1, cx = W / 2, cy = H / 2 + 4 * dpr, sy = s * 0.58;
var still = document.hidden || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function iterate(k) {
for (var i = 0; k > i; i++) {
var nx = Math.sin(1.4 * y) - Math.cos(-2.3 * x), ny = Math.sin(2.4 * x) - Math.cos(-2.1 * y);
x = nx; y = ny;
var X = (cx + x * s) | 0, Y = (cy + y * sy) | 0;
if (0 > X || 0 > Y || X >= W || Y >= H) continue;
var j = Y * W + X, t = (x + 2) / 4;
R[j] += 1.0 - 0.25 * t; G[j] += 0.28 + 0.38 * t * t; B[j] += 0.62 + 0.38 * (1 - t);
}
}
function paint() {
var peak = 0; for (var i = 0; R.length > i; i += 7) { if (R[i] > peak) peak = R[i]; }
var k = 1 / Math.log(1 + peak * 0.9);
for (var j = 0, q = 0; R.length > j; j++, q += 4) {
var r = Math.log(1 + R[j]) * k, gg = Math.log(1 + G[j]) * k, b = Math.log(1 + B[j]) * k;
px[q] = 22 + 233 * Math.min(1, r); px[q + 1] = 15 + 200 * Math.min(1, gg * 0.92); px[q + 2] = 27 + 228 * Math.min(1, b); px[q + 3] = 255;
}
g.putImageData(img, 0, 0);
}
if (still) { iterate(2600000); paint(); return; }
var t0 = performance.now();
(function tick(t) { iterate(120000); paint(); if (1600 > t - t0) { requestAnimationFrame(tick); } })(t0);
}
var drawn = false;
var ua = navigator.userAgent || '', computer = /Windows NT/.test(ua) || (/Macintosh/.test(ua) && !(navigator.maxTouchPoints > 1));
function drawLorenz(c) {
var dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
if (!W || !H) return;
c.width = W; c.height = H; var g = c.getContext('2d'); if (!g) return;
g.fillStyle = '#1C0E16'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
var x = 0.1, y = 0, z = 20, dt = 0.007, rho = 28, sg = 10, bt = 2.6667;
for (var w = 0; 1500 > w; w++) { var a0 = sg * (y - x), b0 = x * (rho - z) - y, c0 = x * y - bt * z; x += dt * a0; y += dt * b0; z += dt * c0; }
var s = W / 47, sy = H / 44, cx = W / 2, top = H * 0.04;
function X(v) { return cx + v * s; } function Y(v) { return top + (47 - v) * sy; }
var still = document.hidden || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var px = X(x), py = Y(z);
function seg(k) {
g.lineWidth = 0.7 * dpr;
for (var i = 0; k > i; i++) {
var a = sg * (y - x), b = x * (rho - z) - y, cz = x * y - bt * z; x += dt * a; y += dt * b; z += dt * cz;
var nx = X(x), ny = Y(z), t = Math.min(1, Math.max(0, (x + 18) / 36));
g.strokeStyle = 'rgba(' + Math.round(255 - 40 * t) + ',' + Math.round(170 - 70 * t) + ',' + Math.round(140 + 110 * t) + ',0.085)';
g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny;
}
}
if (still) { seg(46000); return; }
var total = 46000, done = 0, t0 = performance.now();
(function tick(t) { var want = Math.min(total, Math.round(total * (t - t0) / 1600)); if (want > done) { seg(want - done); done = want; } if (total > done) requestAnimationFrame(tick); })(t0);
}
function linkWire(box) {
var bForm = box.querySelector('.hmOfferForm'), bMsg = box.querySelector('.hmOfferMsg'), bKey = box.querySelector('.hmOfferKey'), bBy = null, bDrawn = false, bVia = 'tap', goDone = false;
var SENT = 'Enviado. Abre el correo en tu computadora para usar el enlace de descarga.';
function show(a, via) {
bBy = a; bVia = via || 'tap'; goDone = true;
if (bForm.classList.contains('done')) { bForm.classList.remove('done'); bForm.reset(); bMsg.textContent = ''; bKey.disabled = false; }
if (!box.open) box.showModal();
if (!bDrawn) { bDrawn = true; try { drawLorenz(box.querySelector('.hmOfferArt canvas')); } catch (e) {} }
if (!got('sessionStorage', 'hm-dl-shown')) { keep('sessionStorage', 'hm-dl-shown'); if (typeof gtag === 'function') gtag('event', 'demo_link_offer_shown', { placement: bVia === 'go' ? 'go-phone' : 'phone-demo' }); }
}
$$('#ck-stage a[data-demo], #ck-rail a[data-demo]').forEach(function (a) {
a.classList.add('no-prefetch');
a.addEventListener('click', function (e) { e.preventDefault(); show(a); });
});
box.querySelector('.hmOfferClose').addEventListener('click', function () { box.close(); });
box.querySelector('.hmOfferNo').addEventListener('click', function () { box.close(); });
box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
box.addEventListener('close', function () { if (bBy && bBy.focus) bBy.focus({ preventScroll: true }); });
bForm.addEventListener('submit', function (e) {
e.preventDefault();
if (!bForm.email.checkValidity()) { bForm.email.reportValidity(); return; }
bKey.disabled = true; bMsg.textContent = '';
fetch('/wp-json/ck/v1/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
body: withLang({ list: 'hot-mess-free-week', email: bForm.email.value.trim(), website: bForm.website.value, src: bVia === 'go' ? 'go-phone-box' : 'phone-box' }) })
.then(function (r) { return r.json(); })
.then(function (j) {
if (j && j.ok) {
bMsg.textContent = j.already ? M.already : SENT; bForm.classList.add('done'); keep('localStorage', 'hm-fw-done'); box.querySelector('.hmOfferClose').focus();
if (typeof gtag === 'function') { gtag('event', 'demo_link_sent', { already: !!j.already }); if (!j.already) gtag('event', 'sign_up', { method: 'free_week_phone' }); }
if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'free week' });
} else { bMsg.textContent = M.fail; bKey.disabled = false; }
}).catch(function () { bMsg.textContent = M.fail; bKey.disabled = false; });
});
window.__hmLink = function () { return { open: box.open, done: bForm.classList.contains('done'), msg: bMsg.textContent }; };
}
function offer(a) {
if (dlg.open || got('localStorage', 'hm-fw-done') || got('sessionStorage', 'hm-fw-shown')) return;
keep('sessionStorage', 'hm-fw-shown'); opener = a; setMode(false);
dlg.showModal();
if (!drawn) { drawn = true; try { drawDeJong(dlg.querySelector('.hmOfferArt canvas')); } catch (e) {} }
if (desk) form.email.focus();
if (typeof gtag === 'function') gtag('event', 'free_week_offer_shown', { placement: 'download' });
}
var tryMode = false, tryLink = null;
function setMode(t) { tryMode = t; $$('.hmTry', dlg).forEach(function (e) { e.hidden = !t; }); $$('.hmAfter', dlg).forEach(function (e) { e.hidden = t; }); }
function startDownload(a) {
var href = a && a.getAttribute('href'); if (!href) return;
if (typeof fbq === 'function') fbq('trackCustom', 'DemoDownload', { os: /-windows/.test(href) ? 'windows' : 'mac' });
location.href = href;
}
function openTry(a) {
tryLink = a; opener = a; setMode(true); keep('sessionStorage', 'hm-fw-shown');
if (!dlg.open) dlg.showModal();
if (!drawn) { drawn = true; try { drawDeJong(dlg.querySelector('.hmOfferArt canvas')); } catch (e) {} }
if (desk) form.email.focus();
if (typeof gtag === 'function') gtag('event', 'free_week_offer_shown', { placement: 'try' });
}
dlg.querySelector('.hmOfferJust').addEventListener('click', function () { dlg.close(); startDownload(tryLink); });
var box = $('.hmLink');
if (computer || !box) {
$$('#ck-stage a[data-try], #ck-rail a[data-try]').forEach(function (a) {
a.addEventListener('click', function (e) {
if (got('localStorage', 'hm-fw-done')) return;
e.preventDefault(); e.stopImmediatePropagation(); openTry(a);
});
});
$$('#ck-stage a[data-demo], #ck-rail a[data-demo]').forEach(function (a) {
a.addEventListener('click', function () {
if (typeof fbq === 'function') fbq('trackCustom', 'DemoDownload', { os: /-windows/.test(a.getAttribute('href') || '') ? 'windows' : 'mac' });
setTimeout(function () { offer(a); }, 0);
});
});
} else { linkWire(box); }
dlg.querySelector('.hmOfferClose').addEventListener('click', function () { dlg.close(); });
dlg.querySelector('.hmOfferNo').addEventListener('click', function () { dlg.close(); });
dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', function () { if (opener && opener.focus) opener.focus({ preventScroll: true }); });
form.addEventListener('submit', function (e) {
e.preventDefault();
if (!form.email.checkValidity()) { form.email.reportValidity(); return; }
key.disabled = true; msg.textContent = '';
fetch('/wp-json/ck/v1/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
body: withLang({ list: 'hot-mess-free-week', email: form.email.value.trim(), website: form.website.value, src: tryMode ? 'try-panel' : 'download-panel' }) })
.then(function (r) { return r.json(); })
.then(function (j) {
if (j && j.ok) {
msg.textContent = j.already ? M.already : M.sent; form.classList.add('done'); keep('localStorage', 'hm-fw-done'); dlg.querySelector('.hmOfferClose').focus();
if (!j.already && typeof gtag === 'function') gtag('event', 'sign_up', { method: tryMode ? 'free_week_try' : 'free_week_download_panel' });
if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'free week' });
if (tryMode) setTimeout(function () { startDownload(tryLink); }, 400);
} else { msg.textContent = M.fail; key.disabled = false; }
}).catch(function () { msg.textContent = M.fail; key.disabled = false; });
});
window.__hmOffer = function () { return { open: dlg.open, done: form.classList.contains('done'), msg: msg.textContent }; };
})();
})();
;
(function () {
'use strict';
var root = document.getElementById('ck-notes');
if (!root || root.dataset.cknReady) return;
root.dataset.cknReady = 'true';
var row = root.querySelector('.ckn-row');
var nav = root.querySelector('.ckn-nav');
var prev = root.querySelector('.ckn-prev');
var next = root.querySelector('.ckn-next');
var live = /^(www\.)?clayandkelsy\.com$/i.test(location.hostname);
var base = live ? '' : 'https://clayandkelsy.com';
var parser = new DOMParser();
var cacheKey = 'ckn-og-v1';
var cache = {};
var waiting = new WeakMap();
var articleImages = new WeakMap();
var categoryMap = {'726312330':'Mitología','726312331':'Songwriting','726312332':'Sintetizadores por dentro'};
try { cache = JSON.parse(localStorage.getItem(cacheKey) || '{}') || {}; } catch (e) {}
if (typeof cache !== 'object' || Array.isArray(cache)) cache = {};
function text(value) {
return (parser.parseFromString(String(value || '').replace(/\x3c[^>]*>/g, ''), 'text/html').body.textContent || '').trim().replace(/\u2014/g, '. ');
}
function safeImage(value) {
try {
var u = new URL(value, 'https://clayandkelsy.com/');
return value && u.protocol === 'https:' && !u.username && !u.password && !u.port && (u.hostname === 'clayandkelsy.com' || u.hostname === 'i0.wp.com') ? u.href : '';
} catch (e) { return ''; }
}




function sized(value) {
try {
var u = new URL(value);
var path = u.hostname === 'i0.wp.com' ? u.pathname.replace(/^\/clayandkelsy\.com(?=\/)/, '') : (/^(www\.)?clayandkelsy\.com$/i.test(u.hostname) ? u.pathname : '');
if (!/^\/wp-content\/uploads\/.+\.(jpe?g|png|webp|gif)$/i.test(path)) return null;
var at = function (w) { return 'https://i0.wp.com/clayandkelsy.com' + path + '?w=' + w + '&quality=80&ssl=1'; };
return {src:at(750), srcset:[420, 560, 750].map(function (w) { return at(w) + ' ' + w + 'w'; }).join(', ')};
} catch (e) { return null; }
}
function safePost(value) {
try {
var u = new URL(value, 'https://clayandkelsy.com/');
return value && u.protocol === 'https:' && !u.username && !u.password && !u.port && /^(www\.)?clayandkelsy\.com$/i.test(u.hostname) ? u : null;
} catch (e) { return null; }
}
function attribute(tag, name) {
var pattern = new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i');
var match = tag.match(pattern);
var value = match ? (match[1] || match[2] || match[3] || '') : '';
return parser.parseFromString(value.replace(/\x3c/g, '&lt;'), 'text/html').body.textContent || '';
}
function picturesInPost(html) {
var clean = String(html || '').replace(/\x3c(script|style)\b[^>]*>[\s\S]*?\x3c\/\1\s*>/gi, '');
var tags = clean.match(/\x3cimg\b[^>]*>/gi) || [];
var found = [];
tags.some(function (tag) {
var width = parseFloat(attribute(tag, 'width'));
var height = parseFloat(attribute(tag, 'height'));
if ((width && 160 > width) || (height && 100 > height)) return false;
var url = safeImage(attribute(tag, 'data-large-file')) || safeImage(attribute(tag, 'data-orig-file')) || safeImage(attribute(tag, 'data-src')) || safeImage(attribute(tag, 'src'));
if (!url || /logo|avatar|favicon|gravatar|emoji|smilies|spacer|tracking|songwriting-mark|songwriting-icon/i.test(url)) return false;
if (found.indexOf(url) === -1) found.push(url);
return found.length === 4;
});
return found;
}
function get(url, type) {
var controller = new AbortController();
var timer = setTimeout(function () { controller.abort(); }, 8000);
return fetch(url, {signal:controller.signal, credentials:'same-origin'})
.then(function (r) { if (!r.ok) throw new Error('Request failed'); return type === 'json' ? r.json() : r.text(); })
.finally(function () { clearTimeout(timer); });
}
function save(url, image) {
cache[url] = {image:image, until:Date.now() + (image ? 86400000 : 3600000)};
Object.keys(cache).forEach(function (key) { if (!(cache[key] && cache[key].until > Date.now())) delete cache[key]; });
Object.keys(cache).slice(0, Math.max(0, Object.keys(cache).length - 40)).forEach(function (key) { delete cache[key]; });
try { localStorage.setItem(cacheKey, JSON.stringify(cache)); } catch (e) {}
}
function showImage(card, value, retry) {
var box = card.querySelector('.ckn-art');
var url = safeImage(value);
if (!url) { if (retry) retry(); return; }
var im = box.querySelector('img') || document.createElement('img');
im.className = 'ckn-image'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
box.removeAttribute('data-look');
if (/recording-lyrics-light|13-stack-layers/i.test(url)) box.dataset.look = 'screen';
if (/Medusa-Italy\.png/i.test(url)) box.dataset.look = 'medusa';
im.onload = function () { box.setAttribute('data-ready', ''); };
im.onerror = function () {
if(set&&original!==url){set=null;im.removeAttribute('srcset');im.removeAttribute('sizes');im.src=original;return} im.remove(); box.removeAttribute('data-ready'); box.removeAttribute('data-look');
if (retry) retry();
};
if (!im.parentNode) box.appendChild(im);
var original=url,set=sized(url);
if (set) {
var look = box.dataset.look || '';
var sizes = look === 'screen' ? '142px' : look === 'medusa' ? '230px' : '(max-width: 540px) calc(100vw - 70px), (max-width: 900px) 330px, 361px';
if (im.getAttribute('sizes') !== sizes) im.setAttribute('sizes', sizes);
if (im.getAttribute('srcset') !== set.srcset) im.setAttribute('srcset', set.srcset);
url = set.src;
} else {
im.removeAttribute('srcset'); im.removeAttribute('sizes');
}
if (im.src !== url || im.complete && !im.naturalWidth) im.src=url;
if (im.complete && im.naturalWidth) im.onload();

}
function spare(card){
const art=card.querySelector('.ckn-art');
const theme=card.querySelector('.ckn-tag')?.textContent||'';
const src=/songwrit/i.test(theme)?document.querySelector('#ck-rail [data-id="hook"] img'):/synth|producer/i.test(theme)?document.querySelector('#ck-rail [data-id="all"] img'):document.querySelector('#ck-stage .spool .body');
if(!src)return;
const im=new Image(); im.alt='';im.decoding='async';im.className='ckn-image';
im.onload=()=>{art.dataset.look='spare';art.dataset.ready='';art.appendChild(im)};
im.onerror=()=>{im.onerror=null;im.src=document.querySelector('#ck-stage .spool .body').src};
im.src=src.currentSrc||src.src
}
function loadOG(card) {
if (!card.isConnected) return;
var u=safePost(card.href);
if(!u)return spare(card);
const key=u.href,entry=cache[key],last=()=>spare(card);
if(entry&&entry.until>Date.now()){showImage(card,entry.image,last);return}
get(base+u.pathname+u.search,'text').then(html=>{
const metas=html.match(/\x3cmeta\b[^>]*>/gi)||[];
const meta=parser.parseFromString(metas.join(''),'text/html').querySelector('meta[property="og:image"]');
const image=safeImage(meta&&meta.getAttribute('content'));
save(key,image);showImage(card,image,last)
}).catch(()=>{save(key,'');last()})
}

function defer(fn) {
if ('requestIdleCallback' in window) window.requestIdleCallback(fn, {timeout:1200});
else setTimeout(fn, 150);
}
var observer = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
entries.forEach(function (entry) {
if (!entry.isIntersecting) return;
observer.unobserve(entry.target);
var fn = waiting.get(entry.target);
if (fn) { waiting.delete(entry.target); defer(fn); }
});
}, {rootMargin:'160px'}) : null;
function scheduleOG(card) {
if (card.dataset.cknOg) return;
card.dataset.cknOg = 'true';
var fn = function () { loadOG(card); };
if (observer) { waiting.set(card, fn); observer.observe(card); }
else defer(fn);
}
function fallback(card) {
if (card.dataset.cknFallback) return;
card.dataset.cknFallback = 'true';
var candidates = (articleImages.get(card) || []).slice();
function tryNext() {
if (candidates.length) showImage(card, candidates.shift(), tryNext);
else scheduleOG(card);
}
tryNext();
}
function featured(post) {
var m = post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'][0];
var s = m && m.media_details && m.media_details.sizes;
return safeImage(s && s.medium_large && s.medium_large.source_url) || safeImage(s && s.large && s.large.source_url) || safeImage(m && m.source_url);
}
function node(tag, className, value) {
var el = document.createElement(tag); el.className = className;
if (value) el.textContent = value;
return el;
}
function makeCard(post) {
var url = safePost(post.link), title = text(post.title && post.title.rendered);
if (!url || !title) return null;
var card = node('a', 'ckn-card'); card.href = url.href;
var art = node('span', 'ckn-art'); art.setAttribute('aria-hidden', 'true');
art.appendChild(node('span', 'ckn-fallback', 'Notas de campo')); card.appendChild(art);
var body = node('div', 'ckn-body');
var strand = 'Notas de campo';
(post.categories || []).some(function (id) { if (categoryMap[id]) { strand = categoryMap[id]; return true; } return false; });
body.appendChild(node('span', 'ckn-tag', strand));
var heading = node('h3', 'ckn-title', title); heading.id = 'ckn-title-' + post.id;
body.appendChild(heading);
var foot = node('div', 'ckn-foot');
var iso = String(post.date || '').split('T')[0];
var date = new Date(iso + 'T12:00:00');
var time = node('time', 'ckn-date');
if (!isNaN(date.getTime())) { time.dateTime = iso; time.textContent = date.toLocaleDateString('es-MX', {month:'short',day:'numeric',year:'numeric'}); }
foot.appendChild(time);
var read = node('span', 'ckn-read', 'leer'); read.setAttribute('aria-hidden', 'true');
foot.appendChild(read); body.appendChild(foot); card.appendChild(body);
articleImages.set(card, picturesInPost(post.content && post.content.rendered));
var image = featured(post)||safeImage(post.jetpack_featured_media_url);
if (image) showImage(card, image, function () { fallback(card); });
else fallback(card);
return card;
}
function measure() {
var max = row.scrollWidth - row.clientWidth;
nav.hidden = !(max > 3);
prev.disabled = !(row.scrollLeft > 3);
next.disabled = !(max - row.scrollLeft > 3);
}
function move(direction) {
var card = row.querySelector('.ckn-card');
if (!card) return;
var gap = parseFloat(getComputedStyle(row).columnGap) || 18;
row.scrollBy({left:direction * (card.getBoundingClientRect().width + gap), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
prev.addEventListener('click', function () { move(-1); });
next.addEventListener('click', function () { move(1); });
row.addEventListener('scroll', measure, {passive:true});
row.addEventListener('keydown', function (e) {
if (e.target !== row) return;
if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); }
});
window.addEventListener('resize', measure, {passive:true});
if ('ResizeObserver' in window) new ResizeObserver(measure).observe(row);
row.querySelectorAll('.ckn-card').forEach(function (card) {
var im = card.querySelector('img');
if (im) showImage(card, im.src, function () { fallback(card); });
else fallback(card);
});
measure();



var refreshed = false;
function refresh() {
if (refreshed) return;
refreshed = true;
Promise.all([
get(base + '/wp-json/wp/v2/posts?per_page=12&_embed=1', 'json'),
get(base + '/wp-json/wp/v2/categories?per_page=100&_fields=id,name', 'json').catch(function () { return []; }),
get(base + '/wp-json/wp/v2/posts?sticky=true&per_page=12&_embed=1', 'json').catch(function () { return []; }),
get(base + '/wp-json/wp/v2/pages?parent=7523&per_page=100&_fields=slug,title,link', 'json').catch(function () { return []; })
]).then(function (results) {
var posts = results[0], categories = results[1], pinned = results[2], copies = {};
if (!Array.isArray(results[3]) || !results[3].length) return;
results[3].forEach(function (c) { copies[c.slug] = c; });
if (!Array.isArray(posts) || !posts.length) return;



var seen = {};
posts = (Array.isArray(pinned) ? pinned : []).concat(posts).filter(function (post) {
if (!post || seen[post.id]) return false; seen[post.id] = true; return true;
});



if (Array.isArray(categories)) categories.forEach(function (cat) {
var name = text(cat.name).replace(/^FIELD NOTES\s*[-.:\u2010-\u2015]\s*/i, '').trim();
if (!name || /^uncategori[sz]ed$/i.test(name)) return;
if (name === name.toUpperCase()) name = name.toLowerCase().replace(/(^|\s)(\S)/g, function (m, space, first) { return space + first.toUpperCase(); });
if (!categoryMap[cat.id]) categoryMap[cat.id] = name;
});
posts.sort(function (a, b) {
if (!!a.sticky !== !!b.sticky) return a.sticky ? -1 : 1;
return String(b.date || '').localeCompare(String(a.date || ''));
});
var fragment = document.createDocumentFragment();
posts.forEach(function (post) { var c = copies[post.slug]; if (c) { post.title = c.title; post.link = c.link; } var card = makeCard(post); if (card) fragment.appendChild(card); });
if (!fragment.childNodes.length) return;
function commit() { row.replaceChildren(fragment); measure(); }
if (row.contains(document.activeElement)) {
row.addEventListener('focusout', function check() {
setTimeout(function () { if (!row.contains(document.activeElement)) { row.removeEventListener('focusout', check); commit(); } }, 0);
});
} else commit();
}).catch(function () {});
}
if (document.readyState === 'complete') defer(refresh);
else window.addEventListener('load', function () { defer(refresh); }, {once:true});
if ('IntersectionObserver' in window) {
var near = new IntersectionObserver(function (entries) {
if (entries.some(function (e) { return e.isIntersecting; })) { near.disconnect(); refresh(); }
}, {rootMargin:'1200px'});
near.observe(root);
}
})();
;
;;(()=>{
const strip=document.getElementById('ck-worlds'),stage=document.getElementById('ck-stage');
if(!strip)return;
const folder=new URL('.',document.currentScript.src),reduce=matchMedia('(prefers-reduced-motion: reduce)');
for(const link of strip.querySelectorAll('a')){
const scene=link.querySelector('.ck-scene');
let v,over=false,focus=false,playing=false,rewind=0,reenter=false,run=0;
function allowed(){return !document.hidden&&!reduce.matches&&!stage?.classList.contains('ck-paused')}
function stop(){
reenter=false;
if(!playing||!v)return;
playing=false;run++;
const fading=v.classList.contains('live')&&!reduce.matches&&!document.hidden;
v.classList.remove('live');v.pause();
function reset(){
rewind=0;
if(v.readyState>=1&&v.currentTime>0)v.currentTime=0;
if(reenter){reenter=false;start()}
}
if(fading)rewind=setTimeout(reset,350);else reset()
}
function start(){
if(!allowed()||playing||!(over||focus))return;
if(rewind){reenter=true;return}
if(!v){
v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='none';v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');
v.src=new URL(link.classList.contains('ck-bloom')?'ck-album-blossom.mp4':'ck-album-moonrise.mp4',folder).href;
v.addEventListener('playing',()=>{
const id=run;
if(!allowed()||!playing)return stop();
const show=()=>{if(id===run&&playing&&allowed()&&!v.seeking)v.classList.add('live')};
if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(show);else requestAnimationFrame(show)
});
v.addEventListener('ended',stop);v.addEventListener('error',stop);
scene.appendChild(v)
}
playing=true;const id=++run;
if(v.ended||v.currentTime>v.duration-.4)v.currentTime=0;
v.play().catch(err=>{if(id===run&&err.name!=='AbortError')stop()})
}
link.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){over=true;start()}});
link.addEventListener('pointerleave',()=>{over=false;if(!focus)stop()});
link.addEventListener('focus',()=>{focus=link.matches(':focus-visible');if(focus)start()});
link.addEventListener('blur',()=>{focus=false;if(!over)stop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
reduce.addEventListener('change',()=>{if(reduce.matches)stop()});
if(stage)new MutationObserver(()=>{if(!allowed())stop()}).observe(stage,{attributes:true,attributeFilter:['class']});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()}).observe(link)
}
})();
