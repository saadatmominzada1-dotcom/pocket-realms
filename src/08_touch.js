/* ===== 13. TOUCH - a second set of controls for phones and tablets, same game underneath =====
   tap = select, or order whatever is selected. One finger drag = move the map. Two fingers = zoom.
   Loaded last; the mouse handlers hand every touch pointer over to these functions. */
const TP=new Map();let TG=null;
const wAt=(x,y)=>({x:cam.x+x/cam.zoom,y:cam.y+y/cam.zoom});
function setTouch(on){UI.touch=on;document.body.classList.toggle('touch',on);UI.sig='';UI.m.in=false;if(!on){UI.area=false;UI.rallyArm=false}fitScreen()}
function zoomTo(z,sx,sy){z=Math.max(1,Math.min(5,z));const w=wAt(sx,sy);cam.zoom=z;cam.x=w.x-sx/z;cam.y=w.y-sy/z;resize()}
function tDown(ev){if(!UI.touch)setTouch(true);if(!G||UI.paused||G.over)return;ev.preventDefault();if(ev.isPrimary)TP.clear();try{view.setPointerCapture(ev.pointerId)}catch(e){}TP.set(ev.pointerId,{x:pX(ev),y:pY(ev)});
  if(TP.size===1){const w=wAt(pX(ev),pY(ev));TG={x:pX(ev),y:pY(ev),cx:cam.x,cy:cam.y,w,moved:false};if(UI.place==='wall'){UI.wall=[tOf(w.x),tOf(w.y)];UI.w=w}}
  else if(TP.size===2){const[a,b]=[...TP.values()];TG={pinch:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),z:cam.zoom,w:wAt((a.x+b.x)/2,(a.y+b.y)/2),moved:true};UI.drag=null;if(UI.place!=='wall')UI.wall=null}}
function tMove(ev){const p=TP.get(ev.pointerId);if(!p||!TG)return;p.x=pX(ev);p.y=pY(ev);
  if(TG.pinch){if(TP.size<2)return;const[a,b]=[...TP.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,z=Math.max(1,Math.min(5,Math.round(TG.z*Math.hypot(a.x-b.x,a.y-b.y)/TG.pinch*4)/4));if(z!==cam.zoom){cam.zoom=z;resize()}cam.x=TG.w.x-mx/cam.zoom;cam.y=TG.w.y-my/cam.zoom;clampCam();return}
  if(!TG.moved&&Math.hypot(p.x-TG.x,p.y-TG.y)<11)return;TG.moved=true;
  if(UI.place==='wall'){UI.w=wAt(p.x,p.y);return}
  if(UI.area){UI.drag={x:TG.w.x,y:TG.w.y,on:true};UI.w=wAt(p.x,p.y);return}
  cam.x=TG.cx-(p.x-TG.x)/cam.zoom;cam.y=TG.cy-(p.y-TG.y)/cam.zoom;clampCam()}
function tUp(ev,cancel){if(!TP.delete(ev.pointerId))return;const g=TG;if(TP.size){if(g&&g.pinch){const p=[...TP.values()][0];TG={x:p.x,y:p.y,cx:cam.x,cy:cam.y,w:wAt(p.x,p.y),moved:true,after:true}}return}TG=null;if(!g||cancel||g.pinch){UI.drag=null;return}
  if(UI.drag&&UI.area){const d=UI.drag,m=UI.w;UI.drag=null;UI.area=false;boxSelect(d.x,d.y,m.x,m.y);return}UI.drag=null;if(!g.moved)tap(g.w.x,g.w.y)}
function boxSelect(x0,y0,x1,y1){const l=Math.min(x0,x1),r=Math.max(x0,x1),t=Math.min(y0,y1),b=Math.max(y0,y1);let a=own(0,e=>e.kind==='unit'&&e.x>l-4&&e.x<r+4&&e.y>t-4&&e.y<b+8);if(a.some(isMil))a=a.filter(isMil);UI.sel=new Set(a.map(e=>e.id));UI.sig='';if(a.length)sfx('select')}
function choose(a){UI.sel=new Set(a.map(e=>e.id));UI.sig='';sfx('select')}
function tap(x,y){if(UI.place){UI.w={x,y};return}
  const t=hit(x,y),us=myU();
  if(UI.amove){UI.amove=false;const ids=us.map(u=>u.id);if(t&&t.kind==='building'&&t.owner!==0)command(0,{t:'attack',ids,target:t.id});else command(0,{t:'amove',ids,x,y});mark(x,y,'#ff5e4d');sfx('order');return}
  if(UI.rallyArm){UI.rallyArm=false;smartOrder(x,y,t);return}
  if(t&&t.owner===0&&t.kind==='unit'){const now=performance.now(),twice=UI.last===t.type&&now-UI.lastT<380;UI.last=t.type;UI.lastT=now;choose(twice?own(0,u=>u.type===t.type&&u.x>cam.x&&u.x<cam.x+vw()&&u.y>cam.y&&u.y<cam.y+vh()):[t]);return}
  if(us.length){const mineB=t&&t.owner===0&&t.kind==='building'&&t.type!=='bridge',work=mineB&&us.some(u=>DEFS[u.type].builds)&&(!t.done||t.hp<t.max-1||t.type==='farm');if(mineB&&!work){choose([t]);return}smartOrder(x,y,t);return}
  if(t)choose([t]);else{UI.sel.clear();UI.sig=''}}
function commitTouch(){if(UI.place==='wall'){if(UI.wall)commitWall(false);else UI.place=null}else if(UI.place)commitPlace(false)}
function touchHud(){const c=$('conf'),on=UI.touch&&!!UI.place;c.hidden=!on;if(on)$('confT').textContent=UI.place==='wall'?'Drag to draw the wall':UI.place==='bridge'?'Tap a narrow stretch of river':'Tap where it should go';$('quick').hidden=!UI.touch||on;$('qArea').className=UI.area?'on':'';$('qX').hidden=!UI.sel.size}
/* respond when the finger lifts: browsers can swallow the click that follows a fast swipe */
function press(id,fn){const el=$(id);el.addEventListener('pointerup',e=>{const r=el.getBoundingClientRect();if(e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8)fn()});el.addEventListener('keydown',e=>{if(e.key==='Enter')fn()})}
press('qArmy',()=>{const a=own(0,e=>isMil(e)&&!DEFS[e.type].covert);if(a.length)choose(a);else say('No soldiers yet')});
press('qIdle',nextIdle);press('qArea',()=>{UI.area=!UI.area;if(UI.area)say('Drag a box around your units')});press('qX',()=>{UI.sel.clear();UI.sig='';UI.amove=UI.rallyArm=UI.area=false});
press('confY',commitTouch);press('confN',()=>{UI.place=null;UI.wall=null});
/* Android can go full screen and hold the phone in landscape, but only right after a tap, so do it as a match starts. iPhones have no such call and rely on fitScreen. */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#play,#netGo,#netJ,#again,#techGo'),o=screen.orientation;if(!t||t.id==='techGo'&&G&&G.time>1||!isPhone()||!UI.side||!o||!o.lock||document.fullscreenElement||!document.documentElement.requestFullscreen)return;
  document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>o.lock('landscape')).catch(()=>{})},true);
/* browsers do not pass a sideways swipe to the action bar on a turned page, so scroll it here. A swipe also cancels the button under the finger. */
let SW=null;$('acts').addEventListener('pointerdown',e=>{SW=SC.rot?{x:pX(e),s:$('acts').scrollLeft,id:e.pointerId,b:e.target.closest('.act'),on:false}:null});
addEventListener('pointermove',e=>{if(!SW||e.pointerId!==SW.id)return;const d=pX(e)-SW.x;if(!SW.on&&Math.abs(d)>9){SW.on=true;if(SW.b&&SW.b.onpointercancel)SW.b.onpointercancel()}if(SW.on)$('acts').scrollLeft=SW.s-d});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{SW=null});
/* the keyboard can leave the page scrolled */
document.addEventListener('focusout',()=>setTimeout(()=>{if(SC.rot)scrollTo(0,0)},50));
document.addEventListener('gesturestart',e=>e.preventDefault());
/* stop music and time when the phone is locked or the tab is hidden */
document.addEventListener('visibilitychange',()=>{TP.clear();TG=null;if(document.hidden){if(AU.ctx)AU.ctx.suspend();if(G&&!NET.role&&$('menu').hidden&&!UI.paused&&!G.over)pause()}else if(AU.ctx)AU.ctx.resume()});
/* automatic choice: phones and tablets get touch controls, computers get mouse controls */
const autoTouch=()=>matchMedia('(pointer: coarse)').matches&&!matchMedia('(any-pointer: fine)').matches;
setTouch(UI.ctl==='touch'||UI.ctl!=='mouse'&&autoTouch());menu();
requestAnimationFrame(frame);
