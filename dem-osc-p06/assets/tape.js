(()=>{
'use strict';
const $=s=>document.querySelector(s),art=$('.cassette'),deck=$('.deck'),wheels=[...deck.querySelectorAll('.hub')],canvas=$('.ribbon'),ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
let w,h,s,cx,cy,frame=0,last=performance.now(),start=last,seen=true,spin=0,energy=0,px=0,py=0,gx=0,gy=0,grab=null,kick=0,wind=0,velocity=0,ignore=false,until=0;
function measure(){
 const rect=art.getBoundingClientRect(),box=canvas.getBoundingClientRect(),ratio=Math.min(2,devicePixelRatio||1);
 w=box.width;h=box.height;s=rect.width;cx=rect.left-box.left+s/2;cy=rect.top-box.top+rect.height/2;
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);wake()
}
function draw(now){
 frame=0;if(!seen||document.hidden||!s)return;
 const dt=clamp((now-last)*.001,.001,.05),still=motion.matches,current=window.DEMPlayer.read(),running=current.live&&!still,
 t=(now-start)*.001,breathe=still||t>1.65?0:Math.exp(-3.35*t)*Math.sin(7.2*t),fade=1-Math.exp(-dt*10);
 last=now;
 px+=fade*(gx-px);py+=fade*(gy-py);
 energy+=fade*((running?current.level:0)-energy);kick*=Math.exp(-dt*5.8);
 const speed=running?85+energy*68:0;
 velocity+=(speed-velocity)*Math.min(1,dt*13);
 if(!still)spin+=dt*(velocity+160*breathe+wind);
 wind*=Math.exp(-dt*6);
 const angle=still?-5:-5+px*3.2+energy*2.2+breathe*8+kick*4,rad=angle*Math.PI/180;
 const lift=still?0:s*(.018*py-.021*energy+.054*breathe-.032*kick),drift=still?0:s*.019*px;
 deck.style.transform='translate('+drift.toFixed(2)+'px,'+lift.toFixed(2)+'px) rotate('+angle.toFixed(3)+'deg)';
 wheels.forEach((el,i)=>el.style.transform='translate(-50%,-50%) rotate('+(spin*(i?1.1:1)).toFixed(2)+'deg)');
 const co=Math.cos(rad),si=Math.sin(rad);
 function p(x,y){return [cx+drift+s*(x*co-y*si),cy+lift+s*(x*si+y*co)]}
 const [x,y]=p(-.206,.359),[r,b]=p(.246,.327);
 const pull=still?0:(.079*energy*Math.sin(6.9*t)+.083*breathe+.055*px-.045*py+.068*kick)*s;
 // The two ends emerge from the underside. Clip out the shell in its current pose.
 ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.rect(-2,-2,w+4,h+4);
 const outline=[[.02,.17],[.818,.1],[.872,.126],[.934,.20],[.962,.75],[.929,.818],[.895,.84],[.705,.859],[.486,.874],[.32,.89],[.153,.897],[.09,.87],[.057,.825]];
 outline.forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](...p(a-.5,b-.5)));
 ctx.closePath();ctx.clip('evenodd');
 const tape=new Path2D();
 tape.moveTo(x,y);
 if(w<=760){
  tape.bezierCurveTo(x-.11*s,y+.164*s,x-.53*s,y+.13*s+pull,x-.56*s,y-.068*s);
  tape.bezierCurveTo(x-.59*s,y-.237*s+pull,x-.32*s,y-.19*s,x-.44*s,y-.065*s);
  tape.bezierCurveTo(x-.59*s,y+.112*s+pull,-.04*w,y-.18*s,-.1*w,y+.04*s);
  tape.moveTo(r,b);
  tape.bezierCurveTo(r+.13*s,b+.16*s,r+.39*s,b+.21*s+pull,r+.47*s,b+.04*s);
  tape.bezierCurveTo(r+.56*s,b-.16*s+pull,r+.28*s,b-.14*s,r+.39*s,b-.03*s);
  tape.bezierCurveTo(r+.55*s,b+.16*s+pull,w+.05*s,b-.3*s,w+.12*s,b-.25*s);
 }else{
  const n=x-(w<960?.435:.49)*s;
  tape.bezierCurveTo(x-.205*s,y+.21*s,n-.19*s,y+.08*s+pull,n-.19*s,y-.15*s);
  tape.bezierCurveTo(n-.185*s,y-.255*s+pull*.36,n+.135*s,y-.306*s-pull*.36,n+.023*s,y-.098*s);
  tape.bezierCurveTo(n-.085*s,y+.04*s+pull,n-.29*s,h-.18*s,n-.34*s+pull,h+.07*s);
  tape.moveTo(r,b);
  tape.bezierCurveTo(r+.108*s,b+.23*s,r+.483*s,b+.06*s+pull,r+.469*s,b-.052*s);
  tape.bezierCurveTo(r+.469*s,b-.239*s-pull*.4,r+.19*s,b-.208*s,r+.328*s,b-.061*s);
  tape.bezierCurveTo(r+.532*s,b+.008*s+pull,w-.067*s,h*.46+pull,w+.09*s,h*.32);
 }
 ctx.lineWidth=clamp(s*.0185,3.3,8);ctx.strokeStyle='#3d2132';ctx.stroke(tape);
 ctx.lineWidth=clamp(s*.0043,.78,1.8);ctx.strokeStyle='#ae686b';ctx.stroke(tape);ctx.restore();
 if(!still&&(now<until||running||t<1.68||grab||Math.abs(velocity)>.15||energy>.001||Math.abs(wind)>.25))frame=requestAnimationFrame(draw)
}
function wake(ms=890){until=performance.now()+ms;if(!frame&&seen&&!document.hidden)frame=requestAnimationFrame(draw)}
art.addEventListener('pointermove',e=>{
 if(motion.matches&&!grab)return;
 if(e.pointerType==='mouse'||grab){
  const rect=art.getBoundingClientRect();gx=clamp(2*(e.clientX-rect.left)/s-1,-1,1);gy=clamp(2*(e.clientY-rect.top)/s-1,-1,1);wake()
 }
 if(!grab||grab.id!==e.pointerId)return;
 if(!ignore&&Math.abs(grab.x-e.clientX)<7)return;
 ignore=true;window.DEMPlayer.wind(grab.offset+(e.clientX-grab.x)/s);if(motion.matches)return;const d=e.clientX-grab.last;grab.last=e.clientX;spin+=d*400/s;wind=clamp(d*50,-550,550);
});
art.addEventListener('pointerdown',e=>{
 ignore=false;if(e.button!==0||!e.isPrimary)return;
 grab={id:e.pointerId,x:e.clientX,last:e.clientX,offset:window.DEMPlayer.position()};art.setPointerCapture(e.pointerId);wake();
});
art.addEventListener('lostpointercapture',()=>{grab=null;gx=gy=0;wake()});
art.addEventListener('pointerleave',()=>{if(!grab){gx=gy=0;wake()}});
art.addEventListener('click',e=>{if(ignore&&e.detail){e.stopImmediatePropagation();ignore=false;return}kick=1;wake()},true);
$('audio').addEventListener('playing',()=>{kick=.72;wake()});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(canvas);
const observer=new ResizeObserver(measure);[canvas,art,$('.hero')].forEach(el=>observer.observe(el));
document.fonts.ready.then(measure);window.addEventListener('resize',measure);
motion.addEventListener('change',()=>{gx=gy=0;wake()});document.addEventListener('visibilitychange',()=>wake());
window.deckMotion={wake};measure()
})();
