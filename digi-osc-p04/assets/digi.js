/* Digi-Osc. Each tile comes from the same sheet as the chest.
   Working coordinates refer to the 1050 unit square of the source scan. */
(()=>{
'use strict';
const art=document.querySelector('.art'),scan=art.querySelector('.scan'),canvas=art.querySelector('.treasure');
const audio=document.querySelector('audio'),ctx=canvas.getContext('2d');
if(!ctx)return;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=x=>Math.min(1,Math.max(0,x));
const blocks=[
 // source x y w h, resting centre x y, frequency band
 [189,79,68,48,160,142,3],[64,203,37,62,-14,328,1],
 [180,172,46,46,69,209,2],[149,251,69,53,277,298,3],
 [255,182,76,75,324,139,0],[373,182,68,88,437,215,1],
 [475,174,63,79,565,114,0],[583,197,68,50,679,218,2],
 [778,112,103,96,814,127,0],[692,212,90,87,795,320,1],
 [785,273,69,82,967,277,0],[877,344,53,55,1054,394,2],
 [788,377,49,44,911,404,3],[839,451,70,48,999,520,1],
 [737,531,70,75,802,536,2],[855,531,44,72,939,616,3],
 [228,318,81,76,134,329,1],[374,304,45,46,361,330,3],
 [122,377,52,49,211,222,2]
].map(([x,y,w,h,X,Y,band],n)=>({x,y,w,h,X,Y,band,n,dx:0,dy:0,r:0}));
const placed=[[83,148],[-71,390],[4,281],[245,269],[310,119],[430,196],[598,115],[741,211],[892,112],[872,354],[1062,239],[1047,422],[950,517],[1077,648],[801,481],[994,826],[-32,720],[331,354],[169,215]];
blocks.forEach((v,i)=>{[v.X,v.Y]=placed[i]});
// A single continuous underpaint carries the pencil seams between the six facets.
const edge=new Path2D('M433 424 L562 299 Q571 289 578 296 L713 435 L585 732 L550 728 L499 622 Z');
const facets=[
 ['M440 421 L562 304 L533 448 Z','#8ed3ad',.36],
 ['M540 450 L572 303 L618 451 Z','#8bcfcb',.24],
 ['M625 451 L580 302 L707 432 Z','#aea1d9',.40],
 ['M436 429 L533 459 L546 711 Z','#6dbea1',.51],
 ['M540 462 L624 461 L577 728 L555 726 Z','#9dbfda',.47],
 ['M631 460 L709 440 L587 724 Z','#9474c8',.54]
].map(([d,c,a])=>[new Path2D(d),c,a]);
// Back the original transparent pencil strokes with warm stock.
// All edges follow the silhouette, including the curled hinge on the left.
const stock=new Path2D('M87 509 Q97 486 126 464 Q128 429 156 444 L166 445 Q270 433 454 398 L558 299 Q570 283 583 299 L715 436 L642 624 Q751 634 876 646 L881 853 Q762 928 575 1041 L338 961 L302 954 L295 907 Q281 900 293 889 L289 837 Q276 834 287 820 L283 771 Q262 762 282 744 L283 713 L246 704 L177 695 Q163 711 151 689 Q109 671 91 622 Q78 615 90 602 L89 531 Q79 521 87 509 Z');
const prism=document.querySelector(".prism"),rays=prism.getContext("2d");
const base=document.createElement('canvas'),paper=base.getContext('2d');
const stamp=document.createElement('canvas');
let source=null,scale=1,ox=0,oy=0,ratio=1,ready=false,visible=true;
// iPhone Safari can paint a picture as blank right after decoding it, and the two sheets above are painted only once.
// So each one is checked for pencil and painted again until it has some. Until then the plain drawing stays on show.
let drawn=false,again=0,tries=0;
const inked=(g,x,y,s)=>{
 const d=g.getImageData(Math.round(x),Math.round(y),Math.max(8,Math.round(s)),Math.max(8,Math.round(s))).data;let n=0;
 for(let i=0;i<d.length;i+=4)if(d[i+3]>60&&d[i]+d[i+1]+d[i+2]<420)n++;
 return n>d.length/400
};
let releaseAt=0;
let cut=0,frame=0,previous=0,playing=false,track=0,volume=0,point=null,intro=0,bloom=.69;
function size(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 ratio=Math.min(3,window.devicePixelRatio||1);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 scale=Math.min(w/1330,h/1125);
 ox=w/2-scale*497;oy=h/2-scale*543;
 ctx.setTransform(scale*ratio,0,0,scale*ratio,ox*ratio,oy*ratio);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
 if(ready){
  refract(w,h);
  // Only resample the full graphite drawing on resize or when the source changes.
  stamp.width=canvas.width;stamp.height=canvas.height;
  const ink=stamp.getContext('2d');
  ink.imageSmoothingQuality='high';ink.setTransform(ctx.getTransform());
  const u=ratio*scale;
  ink.save();
  ink.fillStyle=ink.strokeStyle='#f8ebd6';
  ink.lineWidth=4;ink.lineJoin='round';
  ink.shadowColor='rgba(76,48,72,.19)';ink.shadowBlur=38*u;ink.shadowOffsetY=19*u;
  ink.fill(stock);ink.shadowBlur=0;ink.shadowOffsetY=0;ink.shadowColor='transparent';
  ink.stroke(stock);ink.fill(stock);
  ink.restore();
  ink.drawImage(base,0,0,1050,1050);
  ink.save();ink.globalCompositeOperation='multiply';
  const bed=ink.createLinearGradient(453,480,688,480);
  bed.addColorStop(0,'#93c5a4');bed.addColorStop(.44,'#94ccbd');bed.addColorStop(.63,'#a3b9d5');bed.addColorStop(1,'#ac88cf');
  ink.globalAlpha=.29;ink.fillStyle=bed;ink.fill(edge);
  for(const [shape,pigment,strength] of facets){
   ink.fillStyle=pigment;ink.globalAlpha=strength*.54;ink.fill(shape);
  }
  ink.restore();
  clearTimeout(again);
  drawn=inked(ink,(ox+430*scale)*ratio,(oy+780*scale)*ratio,130*u);
  if(!drawn&&tries++<60){again=setTimeout(size,50);return}
  wake();
 }
}
// The rays are drawn on the sheet underneath the original cutout.
function refract(w,h){
 const x=prism.clientWidth,y=prism.clientHeight;
 if(!x||!y||!rays)return;
 // A separate, feathered wash entirely behind the paper and its moving pieces.
 const p=prism.getBoundingClientRect(),a=canvas.getBoundingClientRect();
 const cx=a.left-p.left+ox+572*scale,cy=a.top-p.top+oy+448*scale;
 const res=Math.min(.85,420/x);
 prism.width=Math.round(x*res);prism.height=Math.round(y*res);
 const img=rays.createImageData(prism.width,prism.height);
 const bands=[
  [-2.99,-2.45,619,231,160,56,.19],[-2.49,-2.08,645,217,180,56,.24],
  [-2.11,-1.65,650,113,194,145,.34],[-1.69,-1.22,709,115,177,201,.26],
  [-1.26,-.94,698,147,150,206,.34],[-.98,-.58,850,163,128,204,.30],
  [-.62,-.32,811,214,125,168,.26],[-.36,.04,684,241,152,127,.22]
 ];
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
 for(let j=0,k=0;j<img.height;j++)for(let i=0;i<img.width;i++,k+=4){
  const dx=((i+.5)*x/img.width-cx)/scale,dy=((j+.5)*y/img.height-cy)/scale;
  const r=Math.hypot(dx,dy),theta=Math.atan2(dy,dx);
  if(r>865||r<70||theta>.08||theta< -3.03)continue;
  let opacity=0,R=0,G=0,B=0;
  for(const [low,high,dist,red,green,blue,amp] of bands){
   if(theta<=low-.038||theta>=high+.038)continue;
   const angle=ease((theta-low+.038)/.134)*ease((high-theta+.038)/.134);
   const fade=1-ease((r-154)/(dist-154));
   const alpha=amp*angle*fade;
   opacity+=alpha;R+=alpha*red;G+=alpha*green;B+=alpha*blue;
  }
  if(!opacity)continue;img.data[k]=R/opacity;img.data[k+1]=G/opacity;img.data[k+2]=B/opacity;
  img.data[k+3]=Math.round(opacity*240*ease((r-70)/90)*ease((r-64)/185));
 }
 rays.putImageData(img,0,0)
}
async function init(){
 if(!scan.naturalWidth)return;
 const next=new Image();next.src=scan.currentSrc||scan.src;
 try{await next.decode()}catch{return}
 if(next.src!==(scan.currentSrc||scan.src))return;
 source=next;
 const first=!ready;
 cut=source.naturalWidth/1050;
 for(let go=0;;go++){
  base.width=base.height=source.naturalWidth;
  paper.drawImage(source,0,0);
  if(inked(paper,430*cut,780*cut,130*cut))break;
  if(go>60)return;
  await new Promise(r=>setTimeout(r,50));
  if(source!==next)return
 }
 paper.setTransform(cut,0,0,cut,0,0);
 paper.clearRect(255,29,525,136);
 for(const t of blocks)paper.clearRect(t.x,t.y,t.w,t.h);
 ready=true;tries=0;size();
 if(first&&!still.matches)intro=performance.now();
 wake();
}
scan.addEventListener('load',init);
if(scan.complete)init();
new ResizeObserver(size).observe(art);
new IntersectionObserver(entries=>{
 visible=entries[0].isIntersecting;
 if(visible)wake();
}).observe(art);
function wake(){
 if(!frame&&ready&&drawn&&visible&&!art.hidden&&!document.hidden)frame=requestAnimationFrame(render);
}
function enter(x,y){
 if(still.matches)return;

 point={x,y};wake();
}
art.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 const rect=canvas.getBoundingClientRect();
 enter((e.clientX-rect.left-ox)/scale,(e.clientY-rect.top-oy)/scale);
});
function leave(){point=null;wake()}
art.addEventListener('pointerleave',leave);
art.addEventListener('focus',()=>{if(art.matches(':focus-visible'))enter(570,450)});
art.addEventListener('blur',leave);
document.addEventListener('visibilitychange',wake);
still.addEventListener('change',()=>{point=null;intro=releaseAt=0;wake()});
window.ckiResponse=(i,amp,on)=>{
 const changed=playing!==on||track!==i;
 track=i;volume=amp;playing=on;
 if(changed){
  if(on&&!still.matches&&i>=5)releaseAt=performance.now();
  wake()
 }
};
function render(now){
 frame=0;if(document.hidden||!visible||!ready)return;
 const reduced=still.matches,live=playing&&!reduced;
 if(live&&now-previous<15){wake();return}
 const dt=Math.min(65,now-previous||16);
 previous=now;
 const at=audio.currentTime,env=window.ckiTracks[track]?.bands;
 const time=at*20,k=Math.floor(time),frac=time-k;
 const levels=env?env.map(row=>live?((row[k]||0)*(1-frac)+(row[k+1]||0)*frac)*.01:0):[1,.83,.9,.76].map(a=>live?a*volume:0);
 const age=intro?now-intro:2000;
 const open=releaseAt?(now-releaseAt):2000;
 let moving=live||(!reduced&&(age<1250||open<1250));
 // Only the light behind the illustration breathes. The scan stays unchanged.
 const goal=reduced ? .69 : live ? .68+volume*.19+levels[0]*.10:point ? .8 : .69;
 bloom=reduced?goal:bloom+(goal-bloom)*(1-Math.exp(-dt/175));
 if(Math.abs(bloom-goal)>.003)moving=true;
 prism.style.opacity=bloom.toFixed(3);
 ctx.save();ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();
 for(const t of blocks){
  const {x,y,w,h,X,Y,band,n}=t;
  const pop=reduced?1:clamp((age-(n*137%190))/740);
  const fall=(1-pop)**3*Math.cos(pop*6);
  let dx=0,dy=0,r=0;
  if(point&&!reduced){
   const vx=X-point.x,vy=Y-point.y,dist=Math.hypot(vx,vy);
   const repel=clamp(1-dist/340)**2*57/(dist+17);
   dx=vx*repel;dy=vy*repel;r=dx*.006;
  }
  if(live){
   const force=levels[band]**1.55*(band<2?63:42);
   dx+=Math.sin(at*2.6+n)*9+force*(X-514)*.0012;
   dy-=force*(.82+.14*Math.cos(n))+Math.sin(at*3+n)*9;
   r+=Math.sin(n*19+at*2.3)*.06+force*(n%2?1:-1)*.003;
  }
  if(open<1180&&!reduced){
   const travel=clamp((open-(n*43%137))/1035);
   const kick=Math.sin(travel*Math.PI)*Math.exp(-travel*2.6);
   dx+=(X-537)*.32*kick;
   dy+=(Y-679)*.33*kick;
   r+=kick*(n%2?1:-1)*.59;
  }
  // Reserve room for the outer corners of a tilted tile, even on a strong beat.
  const pad=.67*Math.hypot(w,h);
  dx=Math.min(1154-X-pad,Math.max(-154-X+pad,dx));
  dy=Math.max(4-Y+pad,dy);
  const mix=reduced?1:1-Math.exp(-dt/(live&&dy<t.dy?40:110));
  t.dx+=(dx-t.dx)*mix;t.dy+=(dy-t.dy)*mix;t.r+=(r-t.r)*mix;
  if(Math.abs(t.dx-dx)+Math.abs(t.dy-dy)+Math.abs(t.r-r)*85>.05)moving=true;
  ctx.save();
  ctx.translate(X+t.dx-fall*(X-556)*.38,Y+t.dy+fall*(633-Y)*.48);
  ctx.rotate(t.r+fall*(n%2?.29:-.35));
  ctx.scale(1.28,1.28);
  if(pop<1)ctx.globalAlpha=clamp(pop*3);
  ctx.drawImage(source,x*cut,y*cut,w*cut,h*cut,-w/2,-h/2,w,h);
  ctx.restore();
 }
 ctx.save();ctx.resetTransform();ctx.drawImage(stamp,0,0);ctx.restore();

 art.classList.add('ready');
 const state=reduced?'still':live?'playing':moving?'moving':'rest';
 if(art.dataset.state!==state)art.dataset.state=state;
 if(moving)wake();
}
})();
