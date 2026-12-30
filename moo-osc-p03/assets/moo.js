/* Original transparent CKI cow, with the drawing's own loose lead pivoted at its bend.
   Coordinates are on the artist's square. All lights sit beneath the original ink. */
(()=>{
'use strict';
const button=document.querySelector('.art'), pic=button.querySelector('img'), canvas=button.querySelector('canvas');
const ctx=canvas.getContext('2d'), audio=document.querySelector('audio');
if(!ctx||!window.Path2D||!window.ResizeObserver)return;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const mask=s=>new Path2D(s);
const paper=mask('M240 309L239 252 Q254 180 282 222L336 301 379 312 493 304 625 312 676 282 698 203 752 244 784 326 739 413 791 403 870 452 878 472 Q871 489 790 542L720 536 685 524 639 648 680 748 586 848 461 838 360 754 384 646 308 546 211 567 127 504 178 440 261 431 328 447 238 374Z');
const eyes=mask('M358 552Q386 540 402 535L455 559Q430 588 402 587Q380 585 358 552ZM568 554L619 528L654 550Q634 578 608 577Q587 577 568 554Z');
const wires=[
 ['#fe596e','M207 260 C176 259 163 247 128 250 C99 251 75 295 89 326 C100 349 136 342 168 356 Q207 369 214 402',0],
 ['#ad67df','M391 304 C366 246 370 179 444 163 C498 152 569 175 563 244 C562 267 551 273 558 296',1],
 ['#f86097','M763 196 C774 170 793 161 821 169 C868 175 889 214 883 254 Q880 291 847 306 C805 324 818 356 798 398',2],
 ['#5398ef','M598 430 C599 353 652 325 681 360 C703 378 715 414 717 458 C720 508 716 528 702 558',3],
 ['#9953c2','M337 617 C302 637 241 599 223 651 C196 741 255 737 304 700 Q368 664 396 680',0]
].map(([ink,path,b])=>({ink,path:mask(path),b}));
const lamps=[
 ['#fb484e',2,[[288,350],[331,361],[320,395],[474,374],[591,366],[714,327]]],
 ['#ffca15',3,[[413,429],[472,430],[555,423]]],
 ['#2dde8d',1,[[191,500],[235,514],[286,488],[478,509],[550,510],[749,497],[807,467]]],
 ['#8263ff',2,[[483,596],[555,603]]],
 ['#ff62d2',1,[[477,656],[554,655]]],
 ['#fa5246',0,[[483,746],[554,709],[548,750]]]
];
const tail=mask('M679 560H816V806H714L698 705L667 648Z');
const rest=mask('M-400 -150H1400V1150H-400Z');rest.addPath(tail);
let unit,left,top,requested=0,tick=0,born=0,shown=true,hot=false,roll=0,sway=0,velocity=0,playing=false;
let lastBreath=0,peel=0,lean=0,reach=0,flight=0,bb=[0,0,0,0],target=bb.slice();
const queue=()=>{if(!requested&&shown&&unit&&!document.hidden)requested=requestAnimationFrame(frame)};
function fit(){
 if(!pic.naturalWidth||button.hidden)return;
 const w=button.clientWidth,h=button.clientHeight;
 if(!w||!h)return;
 const d=Math.min(3,devicePixelRatio||1,1820/Math.max(w,h));
 const width=Math.round(d*w),height=Math.round(d*h);
 if(unit&&canvas.width===width&&canvas.height===height)return;
 if(canvas.width!==width)canvas.width=width;
 if(canvas.height!==height)canvas.height=height;
 unit=Math.min(canvas.width/906,canvas.height/786);
 left=canvas.width/2-unit*485;top=canvas.height/2-unit*499;
 // Resizing clears the bitmap. Restore it before the browser paints this frame.
 if(!born)born=performance.now();
 if(button.classList.contains('ready'))paint(born,lastBreath);
 queue()
}
function glow(x,y,r,color,strength){
 if(strength<.01)return;
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.34,color+'8a');g.addColorStop(1,color+'00');
 ctx.fillStyle=g;ctx.globalAlpha=Math.min(1,strength);
 ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1
}
function paint(n,breath){
 lastBreath=breath;
 const [bass,body,key,air]=bb;
 const side=button.dataset.family==='Bass'?-1:button.dataset.family==='Leads'?1:0;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(unit,0,0,unit,left,top);
 ctx.translate(501,502-5*breath-5*bass);ctx.rotate(.015*lean+.0043*body);ctx.translate(-501,-502);
 ctx.save();
 const stock=ctx.createLinearGradient(400,210,611,826);
 stock.addColorStop(0,'#f9f5f6');stock.addColorStop(.64,'#eae1f8');stock.addColorStop(1,'#d9d1f3');
 ctx.fillStyle=stock;ctx.shadowColor='#4535672b';ctx.shadowOffsetY=14*unit;ctx.shadowBlur=18*unit;ctx.fill(paper);
 ctx.restore();
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const {ink,path,b} of wires){
  const response=bb[b],awake=Math.min(1,.65*breath+response);
  ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.globalAlpha=.23+.42*awake;ctx.stroke(path);
  if(awake>.025){
   ctx.lineWidth=5;ctx.setLineDash([48,520]);ctx.lineDashOffset=55-(flight+b*89)%568;
   ctx.globalAlpha=awake*.92;ctx.stroke(path);ctx.setLineDash([])
  }
 }
 ctx.globalAlpha=1;
 for(const [ink,b,points] of lamps)for(let j=0;j<points.length;j++){
  const [x,y]=points[j];
  const wave=(.5+.5*Math.sin(j*2+flight*.024+b))*breath;
  const emphasis=(side&&Math.sign(x-500)===side&&b===1)?bass*.55+key*.37:0;
  const e=Math.min(.9,wave*.68+Math.max(0,bb[b]*1.42-.55*j/points.length)+emphasis);
  glow(x,y,23+e*9,ink,.25+e*.60);
 }
 ctx.fillStyle='#5de1bb';ctx.fill(eyes);
 const level=Math.min(1,.52*breath+.9*bass+.31*body+.42*key);
 const lead=side===1;
 for(const x of [406,610])glow(x,557,74,lead?'#ff68c8':'#22ecbc',level*.54);
 ctx.save();ctx.clip(eyes);ctx.fillStyle=lead?'#ffccd8':'#c9ff96';ctx.globalAlpha=lead ? .34+.65*level : .84*level;ctx.fill(eyes);ctx.restore();
 // Cut the plug from the same scan. The clip begins at a blank stretch between the ear and jack.
 ctx.save();ctx.clip(rest,'evenodd');ctx.drawImage(pic,0,0,1000,1000);ctx.restore();
 ctx.save();ctx.translate(702,560);ctx.rotate(sway);ctx.translate(-702,-560);
 ctx.clip(tail);ctx.drawImage(pic,0,-2,1000,1000);ctx.restore();
}
function frame(n){
 requested=0;
 if(!still.matches&&n>tick&&n-tick<24&&button.classList.contains("ready")){queue();return}
 const delta=Math.min(2,Math.max(.25,(n-tick)/16.67));tick=n;
 if(still.matches){
  lean=roll=sway=peel=velocity=flight=0;bb.fill(0);
  paint(0,0);button.dataset.state='still';button.classList.add('ready');return
 }
 const step=(v,t,s)=>v+(t-v)*(1-Math.pow(1-s,delta));
 const opening=Math.max(0,1-(n-born)/1190);
 const intro=Math.sin(Math.PI*opening)*opening;
 roll=step(roll,hot?1:0,.12);
 lean=step(lean,hot?reach:0,.105);
 for(let k=0;k<4;k++)bb[k]=step(bb[k],playing?target[k]:0,bb[k]<target[k]&&playing?.44:.13);
 const low=bb[0],hit=Math.max(0,low-peel);peel=step(peel,low,.14);
 const angle=-.125*lean+.033*roll+.13*intro+.107*low+.17*hit-.075*bb[2];
 velocity=(velocity+(angle-sway)*.046*delta)*Math.pow(.846,delta);
 sway=Math.max(-.167,Math.min(.19,sway+velocity*delta));
 flight+=delta*(2.1+2.9*low+1.2*bb[1]);
 const run=hot||opening>0||Math.abs(sway)>.001||Math.abs(velocity)>.0003||roll>.003||bb.some(x=>x>.004);
 if(!playing&&!run){lean=roll=velocity=sway=peel=flight=0;bb.fill(0)}
 paint(n,Math.min(1,intro+roll));
 button.classList.add('ready');
 button.dataset.state=playing?'playing':run?'moving':'rest';
 if((playing||run)&&shown)queue()
}
let dataFor='',samples='';
window.ckiResponse=(i,v,on,src)=>{
 if(i>=5&&src!==dataFor){
  dataFor=src;samples=atob(window.ckiBands[src]||'')
 }
 playing=!!on;
 const bands=window.ckiTracks[i]?.bands;
 const pos=Math.floor((audio.currentTime||0)*20);
 const offset=Math.min(4*pos,samples.length-4);
 if(!on)target=[0,0,0,0];
 else if(bands)target=bands.map(a=>(a[Math.min(a.length-1,pos)]||0)/100);
 else if(offset>=0)target=[0,1,2,3].map(j=>samples.charCodeAt(offset+j)/100);
 else target=[v,v,v,v];
 if(!still.matches)queue()
};
function point(e){
 if(e.pointerType==='touch'||still.matches)return;
 const r=button.getBoundingClientRect();
 hot=true;reach=Math.max(-1,Math.min(1,2.6*((e.clientX-r.left)/r.width-.5)));queue()
}
button.addEventListener('pointerenter',point);button.addEventListener('pointermove',point,{passive:true});
for(const kind of ['pointerleave','pointercancel','blur'])button.addEventListener(kind,()=>{hot=false;queue()});
document.addEventListener('visibilitychange',()=>{hot=false;queue()});
still.addEventListener('change',()=>{hot=false;queue()});
if(window.IntersectionObserver)new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(!shown)hot=false;else queue()}).observe(button);
new ResizeObserver(fit).observe(button);pic.addEventListener('load',fit);fit()
})();

