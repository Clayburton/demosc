(()=>{
const $=s=>document.querySelector(s),bank=$('.bank'),field=bank.querySelector('input'),directory=$('.directory'),out=bank.querySelector('output');
const request=[...bank.querySelectorAll('.audition')],players=document.querySelectorAll('.listen-clip'),mode=[...bank.querySelectorAll('[data-filter]')];
const groups=[...bank.querySelectorAll('.bank-group')].map(e=>({e,label:e.querySelector('h3').firstChild.textContent+' '+e.dataset.en,items:[...e.querySelectorAll('li')]}));
const normalize=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function show(){
 const query=normalize(field.value),sound=mode[1].getAttribute('aria-pressed')==='true';
 directory.classList.toggle('listening',sound);
 let count=0;
 for(const {e,label,items} of groups){
   const before=count;
   for(const li of items){
    li.hidden=!!(sound&&!li.querySelector('button')||!normalize(label+' '+li.textContent).includes(query));
    if(!li.hidden)count++
   }
   e.hidden=before===count;e.querySelector('small').textContent=count-before;
 }
 directory.querySelector('p').hidden=count!==0;out.textContent=count+' de 81';directory.scrollTop=0;
 const active=bank.querySelector('.audition.active');
 if(active&&active.closest('li').hidden)$('audio').pause()
}
function sync(){
 for(const b of request){
  const button=players[Number(b.dataset.sample)-1];
  const playing=button.getAttribute('aria-pressed')==='true';
  b.classList.toggle('active',playing);b.setAttribute('aria-pressed',String(playing));
  b.setAttribute('aria-label',(playing?'Pausar ':'Reproducir ')+b.textContent);
  if(!playing)b.style.setProperty('--elapsed','0%')
 }
}
const observer=new MutationObserver(sync);
function follow(){
 const a=$('audio'),b=bank.querySelector('.audition.active');
 if(!bank.open||a.paused||!b)return;
 if(a.duration>0)b.style.setProperty('--elapsed',Math.max(0,Math.min(100,100*a.currentTime/a.duration))+'%');
 animation=requestAnimationFrame(follow)
}
let animation;
$('audio').addEventListener('playing',()=>{cancelAnimationFrame(animation);if(bank.open)animation=requestAnimationFrame(follow)});
for(const e of players)observer.observe(e,{attributes:true,attributeFilter:['aria-pressed']});
for(const b of request)b.onclick=()=>{players[Number(b.dataset.sample)-1].click();sync()};
for(const b of mode)b.onclick=()=>{for(const el of mode)el.setAttribute('aria-pressed',String(b===el));show()};
field.addEventListener('input',show);
field.addEventListener('keydown',e=>{if(e.key==='Escape'&&field.value){e.preventDefault();field.value='';show()}});
for(const b of document.querySelectorAll('.show-bank'))b.onclick=()=>{
 $('audio').pause();field.value='';mode[0].click();sync();bank.showModal();directory.scrollTop=0;
 if(matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true})
};
bank.addEventListener('close',()=>{cancelAnimationFrame(animation);if(request.some(b=>b.classList.contains('active')))$('audio').pause()});
bank.querySelector('.leave').onclick=()=>bank.close();
})();
