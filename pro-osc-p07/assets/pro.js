(()=>{
const root=document.querySelector('.opening'),art=root.querySelector('.art'),paths=[...root.querySelectorAll('.ribbons path')],reduce=matchMedia('(prefers-reduced-motion:reduce)');
let x=0,y=0,u=0,v=0,energy=0,frame=0,amp=0,playing=false,view=true,age=performance.now(),stamp=0,active=0;
const cut=root.querySelector('#sky-cut'),sky=art.querySelector('img'),ribbons=root.querySelector('.ribbons');
let projection,ax,ay,side;
let m=.7,cy=210,mo=false,box;
const fix=n=>n.toFixed(2);
function lay(){
 const r=ribbons.getBoundingClientRect();box=art.getBoundingClientRect();
 if(!r.width||!r.height)return;
 // The square is centered on the button, with its own translateY(-56%).
 side=parseFloat(getComputedStyle(sky).width);
 ax=box.left+box.width/2-r.left;
 ay=box.top+box.height/2-r.top-.06*side;
 projection='scale('+1440/r.width+' '+570/r.height+') ';
 m=(box.left+box.width*.5-r.left)/r.width;
 cy=(box.top+box.height*.51-r.top)/r.height*570;
 mo=r.width<=760;paint()
}
function paint(){
 const cx=m*1440+x*8, rise=cy+y*8,beat=energy;
 if(!projection)return;
 const tx=+fix(x*9),ty=+fix(y*8-4*beat),turn=+fix(x*1.32-beat*.62),zoom=+fix(1+beat*.023);
 art.style.setProperty('--tx',tx+'px');art.style.setProperty('--ty',ty+'px');
 art.style.setProperty('--tw',turn+'deg');art.style.setProperty('--s',zoom);
 // Cut through the curves only. Use the very same pose as the artwork.
 cut.setAttribute('transform',projection+'translate('+(ax+tx)+' '+(ay+ty)+') rotate('+turn+') scale('+side*zoom/1000+') translate(-500 -500)');
 art.style.setProperty('--power',fix(.25+beat*.73));
 paths.forEach((p,i)=>{
  const j=i-2,dy=j*(mo?5:9),lambda=(active+1)*.37,pl=beat*(14+1.7*j)*Math.sin(lambda+j*.65);
  const z=rise+dy*.8+pl;
  let d=mo?
  'M-30 '+fix(rise+36+dy*2)+' C160 '+fix(rise-36+dy+pl)+' 430 '+fix(z+55)+' '+cx+' '+fix(z)+' S1180 '+fix(rise+dy*2-30)+' 1480 '+fix(rise+24+dy*2+pl)
  :'M565 630 C675 '+fix(595+dy*3)+' 648 '+fix(rise+dy*3-48)+' '+fix(cx-240)+' '+fix(z+42)+' S'+fix(cx+47)+' '+fix(z+56-3*dy)+' '+fix(cx+195)+' '+fix(z-6)+' S1370 '+fix(z+dy*2-164)+' 1480 '+fix(z-104+dy*2);
  p.setAttribute('d',d)
 })
}
function update(t){
 frame=0;if(!view||document.hidden||reduce.matches)return;
 if(t-stamp<30){frame=requestAnimationFrame(update);return}
 stamp=t;
 const q=Math.min(1,(t-age)/2000),intro=1-Math.pow(1-q,3),lift=-Math.sin(intro*Math.PI)*1.3;
 x+=.165*(u-x);y+=.165*(v+lift-y);
 energy+=(amp-energy)*(amp>energy?.37:.2);
 paint();
 if(playing||q<1||Math.hypot(x-u,y-v)>.004||Math.abs(amp-energy)>.001)frame=requestAnimationFrame(update)
}
function start(){if(view&&!document.hidden&&!reduce.matches&&!frame)frame=requestAnimationFrame(update)}
root.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches)return;
 let r=art.getBoundingClientRect();u=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));v=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1));start()
},{passive:true});
root.addEventListener('pointerleave',()=>{u=v=0;start()});
const layout=new ResizeObserver(lay);
[root,art,sky].forEach(el=>layout.observe(el));
document.fonts.ready.then(lay);
lay();
new IntersectionObserver(([e])=>{view=e.isIntersecting;if(view)start()}).observe(root);
reduce.addEventListener('change',()=>{x=y=u=v=amp=energy=0;paint();start()});
window.ckiResponse=(note,loud,on)=>{active=note;amp=on?loud:0;playing=on;start()};
start()
})();
