(()=>{
'use strict';
const art=document.querySelector('.art'),pic=art.querySelector('img'),canvas=document.querySelector('.circuit');
const ctx=canvas.getContext('2d'),audio=document.querySelector('audio'),motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!ctx)return;
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b));
const ink=['#337963','#ac702a','#30768a','#ac4566'],light=['#158754','#ea9b1c','#178da2','#e84f76'];
// Sockets are inside the outer ink, measured on the 960 x 918 original.
// Each run starts radially, then uses the space actually available outside the sketch.
// [x, y, band, side, reach, lead-in, change in y, last change in y]
const pins=[
 [303,54,3,-1,.52,.32,36,0],
 [199,263,1,-1,.98,.23,-77,-30],
 [15,334,0,-1,.83,.32,-46,0],
 [50,418,2,-1,1,.23,95,34],
 [65,728,1,-1,.70,.35,-95,0],
 [191,886,0,-1,.95,.26,-61,0],
 [601,62,3,1,.77,.26,90,0],
 [875,419,2,1,1,.22,-83,-64],
 [843,555,0,1,.88,.29,102,-48],
 [646,766,1,1,.66,.39,55,0]
];
let w=0,h=0,frame=0,last=0,visible=true,playing=false,index=0,geometry,paths=[];
let hoverAt=performance.now(),hover=true;
const levels=[0,0,0,0];
function route(coords,r){
 const path=new Path2D();
 path.moveTo(...coords[0]);
 for(let i=1;i<coords.length;i++){
  const [x,y]=coords[i],[x0,y0]=coords[i-1],d=Math.hypot(x-x0,y-y0);
  if(i===coords.length-1)path.lineTo(x,y);
  else{
   const [nx,ny]=coords[i+1];
   path.arcTo(x,y,nx,ny,Math.min(r,d*.6,Math.hypot(x-nx,y-ny)*.6));
  }
 }
 return path
}
function trace(pin,g){
 const [px,py,band,side,reach,start,shift,end]=pin,{sx,sy,left,top,spaceL,spaceR}=g;
 const x=left+px*sx,y=top+py*sy;
 const edge=side===1?left+960*sx+reach*spaceR:left-reach*spaceL;
 const coords=[[x,y]];
 let a=x,b=y;
 if(px===601){
  // Go above the longest ray of the pink lamp. No endpoint floating in space.
  b=top-10*sy;
  coords.push([632*sx+left,y],[704*sx+left,b]);
  a=left+948*sx;
  coords.push([a,b])
 }
 const room=Math.abs(edge-a);
 const d1=Math.sign(shift)*Math.min(Math.abs(shift*sy),room*(end ? .23 : .32));
 const d2=Math.sign(end)*Math.min(Math.abs(end*sy),room*.16);
 const k=a+side*room*start;
 coords.push([k,b],[k+side*Math.abs(d1),b+d1]);
 if(d2){
  const m=a+side*room*.67;
  coords.push([m,b+d1],[m+side*Math.abs(d2),b+d1+d2])
 }
 const by=b+d1+d2;
 coords.push([edge,by]);
 const stroke=clamp(.94,3.32*sx,1.25),radius=clamp(2.65,10*sx,3.8);
 const fading=ctx.createLinearGradient(x,y,edge,y);
 fading.addColorStop(0,'#403943');fading.addColorStop(.24,ink[band]);fading.addColorStop(1,ink[band]);
 // A short shoulder leaves the drawn outline, then narrows to the hairline.
 const taper=new Path2D();
 const r=stroke*.46,heel=clamp(1.45,sx*6.3,2.5);
 const dx=side*Math.min(Math.abs(coords[1][0]-x)*.89,34*sx);
 taper.moveTo(x,y-heel);
 taper.bezierCurveTo(x+dx*.36,y-heel,x+dx*.35,y-r,x+dx,y-r);
 taper.lineTo(x+dx,y+r);
 taper.bezierCurveTo(x+dx*.35,y+r,x+dx*.36,y+heel,x,y+heel);taper.closePath();
 const terminal=new Path2D();terminal.arc(edge,by,radius,0,Math.PI*2);
 return {path:route(coords,clamp(2,sx*12,4.4)),x,taper,terminal,fading,edge,by,stroke,radius,band};
}
function paint(ms){
 frame=0;
 if(!visible||document.hidden||!geometry||!w)return;
 const dt=clamp(1,ms-last,72);last=ms;
 const still=motion.matches,elapsed=ms-hoverAt;
 const audition=!still&&!playing&&hover&&elapsed>=0&&elapsed<1040;
 const live=!still&&playing&&!audio.paused&&!audio.ended;
 const t=audio.currentTime||0;
 const data=window.ckiTracks[index].bands;
 for(let j=0;j<4;j++){
  const v=live?data[j][Math.min(data[j].length-1,Math.floor(t*20))]/100:audition ? .43*Math.sin(Math.PI*elapsed/1040):0;
  levels[j]=still?0:levels[j]+(v-levels[j])*(1-Math.exp(-dt/(v>levels[j]?53:137)));
  if(!v&&levels[j]<.005)levels[j]=0
 }
 ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';
 const {lamp,lightX,lightY,glowSize}=geometry;
 ctx.globalAlpha=.14+levels[2]*.26+levels[3]*.46;
 ctx.fillStyle=lamp;ctx.fillRect(lightX-glowSize,lightY-glowSize,2*glowSize,2*glowSize);
 paths.forEach(({path,x,taper,fading,terminal,edge,by,stroke,radius,band},i)=>{
  const power=levels[band];
  const phase=live?((t*(.41+.045*band)+i*.263)%1):clamp(0,(elapsed-(i%4)*54)/835,1);
  const pulse=(live||audition)&&power>.018;
  const lit=pulse?Math.max(0,1-Math.abs(phase-.835)*8)*power:0;
  ctx.strokeStyle=fading;ctx.fillStyle=fading;
  ctx.lineWidth=stroke;ctx.globalAlpha=.41+power*.22;
  ctx.stroke(path);ctx.fill(taper);
  ctx.globalAlpha=.55+power*.3;
  ctx.strokeStyle=ink[band];ctx.lineWidth=stroke*1.12;ctx.stroke(terminal);
  ctx.fillStyle='#f9fff0';ctx.globalAlpha=.91;ctx.fill(terminal);
  ctx.globalAlpha=Math.min(1,.48+power*.33+lit*.65);ctx.fillStyle=lit>.25?light[band]:ink[band];ctx.beginPath();
  ctx.arc(edge,by,radius*(.38+.26*lit),0,Math.PI*2);ctx.fill();
  if(pulse){
   // Keep both the bright front and the fading tail on the same copper path.
   const front=phase*1.44-.19,tail=(edge-x)*.285,tip=x+(edge-x)*front;
   const sweep=ctx.createLinearGradient(tip-tail,0,tip+tail*.19,0);
   const hue=light[band];
   sweep.addColorStop(0,hue+'00');sweep.addColorStop(.47,hue+'77');
   sweep.addColorStop(.76,hue);sweep.addColorStop(.84,hue);
   sweep.addColorStop(1,hue+'00');
   ctx.strokeStyle=sweep;ctx.lineWidth=stroke*(1.22+power*.77);
   ctx.globalAlpha=Math.min(.95,.21+power*.84);ctx.stroke(path)
  }
 });
 ctx.globalAlpha=1;
 if(live||audition||levels.some(v=>v>0))wake()
}
function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint)}
function measure(){
 const p=pic.getBoundingClientRect(),c=canvas.getBoundingClientRect(),s=art.getBoundingClientRect();
 if(!p.width||!c.width||!p.height)return;
 w=c.width;h=c.height;
 const dpr=Math.min(3,devicePixelRatio||1);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
 const sx=p.width/960,sy=p.height/918,left=p.left-c.left,top=p.top-c.top;
 const mobile=matchMedia('(max-width:760px)').matches;
 const bleed=mobile?0:Math.min(38,s.width*.065);
 const start=Math.max(9+c.left,s.left-bleed,16);
 const end=Math.min(c.right-9,s.right+bleed,document.documentElement.clientWidth-16);
 const spaceL=p.left-start,spaceR=end-p.right;
 const lightX=left+758*sx,lightY=top+193*sy,glowSize=195*sx;
 const lamp=ctx.createRadialGradient(lightX,lightY,60*sx,lightX,lightY,glowSize);
 lamp.addColorStop(0,'#ff6d9b');lamp.addColorStop(.52,'#ff91a570');lamp.addColorStop(1,'#ff8a9a00');
 geometry={sx,sy,left,top,spaceL,spaceR,lamp,lightX,lightY,glowSize};
 paths=pins.map(pin=>trace(pin,geometry));wake()
}
const resizer=new ResizeObserver(measure);
for(const item of [art,pic,canvas])resizer.observe(item);
pic.addEventListener('load',measure);
window.addEventListener('resize',measure,{passive:true});
art.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!playing){hover=true;hoverAt=performance.now();wake()}});
art.addEventListener('pointerleave',()=>{hover=false;wake()});
motion.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(art);
window.ckiResponse=(n,amp,on)=>{
 index=n;
 if(on!==playing){playing=on;hover=false;wake()}
};
measure()
})();
