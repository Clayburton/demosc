(()=>{
'use strict';
const $=s=>document.querySelector(s),pose=$('.pose'),img=$('.pose img'),art=$('.art');
const cloth=$('.flight'),ctx=cloth.getContext('2d'),audio=$('audio');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!ctx)return;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const buffer=()=>document.createElement('canvas');
const figure=buffer(),star=buffer();
const fire=star.getContext('2d'),body=figure.getContext('2d');
let w=0,h=0,ready=false,seen=true,live=false,slot=0,id=0,last=0;
let start=-1e4,startKind='entry',power=0,wind=0,bodyLift=0,flash=0,phaseClock=0;
const palette=window.jxColors;
const pin=[[610,495],[668,347],[1201,347],[1201,680],[674,680],[674,587],[651,539]];
// Both layers come from the very same scan. The mask passes only through empty space.
const cut=new Path2D();
pin.forEach(([x,y],i)=>i?cut.lineTo(x,y):cut.moveTo(x,y));cut.closePath();
function prepare(){
 if(!img.complete||!img.naturalWidth||!pose.offsetWidth)return;
 const size={width:pose.offsetWidth,height:pose.offsetHeight};
 const dpr=Math.min(3,devicePixelRatio||1);
 w=Math.round(size.width*dpr);h=Math.round(size.height*dpr);
 if(!w||!h)return;
 for(const x of [figure,star]){x.width=w;x.height=h}
 // Give the trailing tip space to lift without flattening the illustration.
 cloth.width=w;cloth.height=h+2*Math.ceil(.095*h);
 cloth.style.height=(100*cloth.height/h)+'%';cloth.style.top=(-(cloth.height-h)*50/h)+'%';
 body.imageSmoothingQuality="high";body.drawImage(img,0,0,w,h);
 body.save();body.scale(w/1200,h/792);body.globalCompositeOperation='destination-out';body.fill(cut);body.restore();
 fire.save();fire.scale(w/1200,h/792);fire.clip(cut);fire.drawImage(img,0,0,1200,792);fire.restore();
 ready=true;paint(performance.now(),true);pose.classList.add('ready')
}

const key=$('.key-cel'),cel=$('.color-cel'),fist=$('.fist'),pencil=$('.fist img');
let pointerX=0,pointerY=0,tiltX=0,tiltY=0,hover=false;
const gloss=$('.sheen'),tiltBox=$('.sheet');
function approach(e){
 if(reduced.matches||e.pointerType!=='mouse')return;
 const r=art.getBoundingClientRect();
 pointerX=clamp((e.clientX-r.x)/r.width)*2-1;pointerY=clamp((e.clientY-r.y)/r.height)*2-1;
 hover=true;wake()
}
function release(){pointerX=pointerY=0;hover=false;wake()}
art.addEventListener('pointermove',approach,{passive:true});
art.addEventListener('pointerleave',release);
art.addEventListener('pointercancel',release);
addEventListener('blur',release);

const die=$('.outline'),paper=die.getAttribute('d');
// The cut follows the same curve as the free edge of the blue pencil drawing.
const pieces=paper.split(/(\d+ \d+)/g).map((p,i)=>i%2?p.split(' ').map(Number):p);
function cape(t,l,k,u){
 return (Math.sin(5.45*t-6.3*u)*(.021+.014*l)+.01*Math.cos(8.03*t-7*u)-.014*k)*ease(u)
}
function trim(t,a,l,k){
 const path=pieces.map(p=>{
   if(typeof p==='string')return p;
   const [x,y]=p;
   if(x<684||y>=330)return x+' '+y;
   const shift=cape(t,l,k,(x-684)/516)*a*792*ease((330-y)/77);
   return x+' '+(y+shift).toFixed(1)
 }).join('');
 die.setAttribute('d',path)
}
function drawCel(sec,on,still,level){
 // Use the recording clock, including when jumping to the first bass note.
 const at=on&&slot===0?sec-13.045:-1;
 const playing=at>=0&&at<1.78&&!still&&!reduced.matches&&pencil.complete&&pencil.naturalWidth;
 if(!playing){
  if(cel.style.visibility){
   key.style.visibility='hidden';cel.style.visibility='';cel.style.transform='';key.style.transform='';fist.style.transform='';
  }
  return
 }
 // Turn the paper edge-on before showing the second original drawing.
 const flip=ease(at/.36)*(1-ease((at-1.36)/.42));
 const reverse=flip>.5;
 cel.style.visibility=reverse?'hidden':'visible';
 key.style.visibility=reverse?'visible':'hidden';
 const ry=(reverse?flip-1:flip)*-180;
 const turn='perspective(1750px) scale('+(1-.135*Math.sin(flip*Math.PI)).toFixed(3)+') rotateY('+ry.toFixed(2)+'deg)';
 cel.style.transform=reverse?'':turn;key.style.transform=reverse?turn:'';
 const drift=2.75-5.5*at/1.78;
 fist.style.transform='translate3d('+drift.toFixed(2)+'%,'+(-2.5*level+1.9*Math.cos(4.3*at)).toFixed(2)+'%,0) rotate('+(-3-level*1.3).toFixed(2)+'deg)';

}
function figureAt(t,a,l,k,z,still){
 ctx.clearRect(0,0,cloth.width,cloth.height);
 const mid=(cloth.height-h)/2;
 if(still){die.setAttribute('d',paper);return}
 trim(t,a,l,k);
 // Keep all lettering rigid. Only the free end of the cape catches a traveling wave.
 const split=Math.floor(.57*w);
 ctx.drawImage(figure,0,0,split,h,0,mid,split,h);
 const end=Math.min(h,Math.round(.417*h)),stride=Math.max(1,Math.ceil(w/625));
 ctx.drawImage(figure,split,end,w-split,h-end,split,mid+end,w-split,h-end);
 for(let x=split;x<w;x+=stride){
   const u=(x-split)/(w-split),width=Math.min(stride,w-x);
   const shift=cape(t,l,k,u)*a*h;
   ctx.drawImage(figure,x,0,width,end,x,mid+shift,width,end);
 }
 {
  const n=palette.length,phase=((t*.165+k*.06)%1+1)%1*n,i=Math.floor(phase);
  const rgb=palette[i].map((v,j)=>Math.round(v+(palette[(i+1)%n][j]-v)*(phase-i)));
  // Follow the actual JX star pigments, leaving the lettering and cape alone.
  const mix=clamp(a*.97);
  fire.globalCompositeOperation='source-in';
  const color=[214,107,132].map((v,j)=>Math.round(v+(rgb[j]-v)*mix));
  fire.fillStyle='rgb('+color.join(',')+')';fire.fillRect(0,0,w,h);fire.globalCompositeOperation='source-over';
 }
 ctx.save();

 ctx.translate(w*.62,mid+h*.627);ctx.scale(z,z);
 ctx.drawImage(star,-w*.62,-h*.627);ctx.restore()
}
function cue(kind){
 if(!reduced.matches){startKind=kind;start=performance.now();wake()}
}
function paint(ms,forced=false){
 if(!forced)id=0;
 if(!ready||(!forced&&(!seen||document.hidden)))return;
 if(!forced&&!reduced.matches&&ms-last<1000/42){wake();return}
 const dt=Math.max(1,Math.min(64,ms-last));last=ms;
 const elapsed=(ms-start)/1000;
 const on=live&&!audio.paused&&!audio.ended&&!reduced.matches;
 const data=window.ckiTracks[slot],sec=audio.currentTime||0;
 const sample=Math.min(data.amp.length-1,Math.floor(sec*20));
 const band=n=>(data.bands[n][sample]||0)/100;
 const smooth=(p,q,d)=>p+(q-p)*(1-Math.exp(-dt/d));
 const pass=on||reduced.matches?0:Math.sin(Math.PI*clamp(elapsed/1.42))**2;
 const note=on?band(0):pass*.43;
 power=smooth(power,on?1:pass,75);
 wind=smooth(wind,on?(band(1)+band(2))*.5:pass*.62,110);
 bodyLift=smooth(bodyLift,note,note>bodyLift?65:185);
 flash=smooth(flash,on?band(3):pass*.52,68);
 tiltX=smooth(tiltX,pointerX,98);tiltY=smooth(tiltY,pointerY,98);
 const tiltMoving=Math.abs(tiltX-pointerX)+Math.abs(tiltY-pointerY)>.003;
 const still=reduced.matches||(!on&&elapsed>1.42&&power<.004);
 if(reduced.matches){tiltX=tiltY=pointerX=pointerY=0;hover=false}
 if(still){power=wind=bodyLift=flash=0}
 phaseClock=on?sec:phaseClock+dt/1000;
 const t=phaseClock;
 const a=power;
 const bump=on?0:startKind==='entry'?Math.pow(1-clamp(elapsed/.79),3)*34:0;
 const offset=(bump-a*(1+bodyLift*8+Math.sin(t*3)*2.7))*w/(500*Math.min(3,devicePixelRatio||1));
 const lift=-a*(1+Math.sin(t*2.8)*1.7+wind*3);
 const angle=(-a*(.35+bodyLift*1.21)).toFixed(3),z=1+a*(.003+.006*wind+.003*flash);
 const tilt=(hover||tiltMoving)&&!reduced.matches;
 tiltBox.style.transform=tilt?'perspective(1100px) translateY('+(hover?-3:0)+'px) rotateY('+(tiltX*8).toFixed(2)+'deg) rotateX('+(-tiltY*7).toFixed(2)+'deg)':'none';
 gloss.style.opacity=String(hover ? .4 : 0);
 gloss.style.transform='translateX('+(28*tiltX+9*tiltY).toFixed(2)+'%)';
 pose.style.transform=still?'none':'translate3d('+offset.toFixed(2)+'px,'+lift.toFixed(2)+'px,0) rotate('+angle+'deg)';
 pose.classList.toggle('moving',!still);
 drawCel(sec,on,still,bodyLift);
 figureAt(t,a,wind,bodyLift,z,still);
 if(!still||tiltMoving)wake()
}
function wake(){if(!id&&ready&&seen&&!document.hidden)id=requestAnimationFrame(paint)}
window.ckiResponse=(i,amp,on)=>{
 if(on!==live||i!==slot){
  live=on;slot=i;start=-1e4;
  wake()
 }
};
const observer=new ResizeObserver(prepare);observer.observe(art);observer.observe(pose);
img.addEventListener('load',prepare);
art.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!live)cue('hover')});
art.addEventListener('focus',()=>{if(art.matches(':focus-visible')&&!live)cue('hover')});
document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()}).observe(art);
if(!reduced.matches)start=performance.now();prepare()
})();
