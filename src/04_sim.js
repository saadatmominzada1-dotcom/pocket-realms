/* ===== 7. SIMULATION SYSTEMS ===== */
function edgeDist(u,t){if(!isStatic(t))return Math.hypot(u.x-t.x,u.y-t.y);const l=t.tx*TILE,q=t.ty*TILE;return Math.hypot(Math.max(l-u.x,u.x-l-t.w*TILE,0),Math.max(q-u.y,u.y-q-t.h*TILE,0))}
const reachOf=(e,t)=>stat(e.owner,e.type,'range')*TILE+14+(t&&!isStatic(t)&&!isStatic(e)?Math.max(0,e.rad+t.rad-12):0);
function approach(u,t,dt){u.repath-=dt;if(!u.path||(!isStatic(t)&&u.repath<=0)){if(G.budget--<=0)return true;const r=isStatic(t)?{x:t.tx,y:t.ty,w:t.w,h:t.h}:{x:tOf(t.x),y:tOf(t.y),w:1,h:1};const p=findPath(u.owner,u.x,u.y,r,isStatic(t)?1:0);u.path=p.pts;u.repath=.6+rnd()*.4;if(!p.ok){u.tries++;if(!isStatic(t)&&u.tries>5)return false}else if(!isStatic(t))u.tries=0}
  if(walk(u,dt)){u.path=null;u.tries++;return u.tries<4}return true}
function walk(u,dt){if(!u.path||!u.path.length)return true;let s=stat(u.owner,u.type,'speed')*dt;u.anim=1;
  while(s>0&&u.path.length){const[x,y]=u.path[0];if(!pass(u.owner,idx(tOf(x),tOf(y)))&&pass(u.owner,idx(tOf(u.x),tOf(u.y)))){u.path=null;return false}
    const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>1)u.face=dx<0?1:0;if(d<=s){u.x=x;u.y=y;s-=d;u.path.shift()}else{u.x+=dx/d*s;u.y+=dy/d*s;s=0}}
  return!u.path.length}
function nearest(e,list,f,max=1e9){let b=null,bd=max;for(const t of list){if(!f(t))continue;const d=edgeDist(e,t);if(d<bd){bd=d;b=t}}return b}
const inZone=(x,y)=>G.zones.some(z=>Math.hypot(z.x-x,z.y-y)<z.r*TILE);
const farmers=(f,me)=>G.U.reduce((n,u)=>n+(u!==me&&u.order&&u.order.t==='gather'&&u.order.id===f.id?1:0),0);
/* closest thing a villager could gather a resource from: map deposits, or its own farms */
function nearNode(e,res,max,not){const l=regions(e.owner),id=isStatic(e)?l[idx(Math.min(G.n-1,e.tx+(e.w>>1)),Math.min(G.h-1,e.ty+e.h))]:l[idx(tOf(e.x),tOf(e.y))];
  return nearest(e,G.S,t=>t.id!==not&&(t.kind==='node'?DEFS[t.type].res===res:t.type==='farm'&&res==='food'&&t.owner===e.owner&&t.done&&farmers(t,e)<BUILDINGS.farm.workers)&&(!id||touches(l,id,t))&&!inZone(t.x,t.y),max)}
function acquire(e){const s=Math.max(stat(e.owner,e.type,'sight'),stat(e.owner,e.type,'range'))*TILE,mn=(DEFS[e.type].min||0)*TILE,foe=t=>t.owner!==e.owner&&t.owner>=0&&t.owner<2&&edgeDist(e,t)>=mn&&canSee(e.owner,t);
  return nearest(e,G.U,foe,s)||(e.kind==='unit'?nearest(e,G.B,t=>foe(t)&&t.type!=='bridge'&&!hasTag(t,'wall'),s)||(e.order&&e.order.stuck?nearest(e,G.B,t=>t.owner!==e.owner&&hasTag(t,'wall'),s*1.4):null):null)}
function dmgOf(e,t){let d=stat(e.owner,e.type,'atk')*(e.vet||1);const b=DEFS[e.type].bonus;if(b)for(const k in b)if(hasTag(t,k))d+=b[k];return Math.max(1,d-stat(t.owner,t.type,'armor'))}
function strike(e,t){const D=DEFS[e.type];if(D.shot){if(D.muzzle){e.v=t.x<e.x?1:0;G.fx.push({x:e.x+(e.v?-17:15),y:e.y-D.muzzle+3,vx:0,vy:0,g:1,t:.07,c:'#ffd75e'})}const y=e.y-(isStatic(e)?D.muzzle||44:D.shot==='bullet'?7:9),d=Math.hypot(t.x-e.x,t.y-y),sp={arrow:200,bullet:420,shell:170,missile:125}[D.shot];const pr={smart:D.smart,k:D.shot,x:e.x,y,sx:e.x,sy:y,tx:t.x,ty:t.y-3,t:0,T:Math.max(.08,d/sp),id:t.id,src:e.id,type:e.type,owner:e.owner,arc:D.shot==='shell'?d*.16:D.shot==='missile'?d*.4+20:D.shot==='arrow'?d*.08:0};G.proj.push(pr);if(NET.role==='host')NET.ev.push(['j',['arrow','bullet','shell','missile'].indexOf(pr.k),pr.sx|0,pr.sy|0,pr.tx|0,pr.ty|0,Math.round(pr.T*100)/100,pr.arc|0,pr.id,D.smart?1:0]);sfx({arrow:'arrow',bullet:'gun',shell:'cannon',missile:'launch'}[D.shot],e)}
  else if(D.covert){if(isStatic(t))return sabotage(e,t);const k=e.reveal>0?1:3;e.hid=false;e.reveal=D.covert.reveal;hurt(t,dmgOf(e,t)*k,e);sfx('sword',e)}
  else{hurt(t,dmgOf(e,t),e);sfx('sword',e)}}
/* an agent's charge: heavy damage, and any working reactor starts to leak */
function sabotage(e,t){const C=DEFS[e.type].covert;e.reveal=C.reveal;e.hid=false;e.cool=C.rest;setOrder(e,null);boom(t.x,t.y,16);const p=G.players[t.owner];p.sabotaged=(p.sabotaged||0)+1;
  if(DEFS[t.type].nuclear&&t.done&&!t.off&&!t.leaking){t.safe=false;t.leaking=true;const z=G.zones.find(z=>z.src===t.id);if(z)z.fade=0;else G.zones.push({x:t.x,y:t.y,r:3.4,src:t.id,fade:0});tell(t.owner,'Your reactor was sabotaged. It is leaking!','alarm');if(canSee(1-t.owner,t))tell(1-t.owner,'Red’s reactor was sabotaged. It is leaking!','alarm')}
  else tell(t.owner,'Enemy agents sabotaged your '+DEFS[t.type].name+'!');hurt(t,C.charge,e)}
function land(p){const t=ent(p.id),e=ent(p.src)||{owner:p.owner,type:p.type,id:0,kind:'unit',x:p.sx,y:p.sy},s=DEFS[p.type].splash;
  if(s){boom(p.tx,p.ty,s*13);for(const v of[...G.U,...G.B]){if(v.owner===p.owner||!ent(v.id)||v.hid)continue;const at={x:p.tx,y:p.ty},d=edgeDist(at,v);if(d<=s*TILE&&(v.owner<2||t===v))hurt(v,dmgOf(e,v)*(t===v?1:1-.5*d/(s*TILE)),e)}}
  else if(t)hurt(t,dmgOf(e,t),e)}
function boom(x,y,r){if(NET.role==='host')NET.ev.push(['b',x|0,y|0,Math.round(r)]);G.fx.push({k:'boom',x,y,r,vx:0,vy:0,g:1,t:.45,T:.45});for(let i=0;i<r*.8;i++){const a=rnd()*6.3,v=20+rnd()*r*2.5;G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,t:.3+rnd()*.5,c:['#ffd75e','#ff8f3f','#6d6679','#4a4454'][i&3]})}G.shake=Math.max(G.shake,r>20?.3:.1);G.shakeAt=[x,y];sfx('boom',{x,y})}
function fight(u,t,dt){const d=edgeDist(u,t),mn=(DEFS[u.type].min||0)*TILE;if(d<=reachOf(u,t)){u.path=null;u.tries=0;u.face=t.x<u.x?1:0;if(d<mn)return true;u.anim=2;if(u.cool<=0){u.cool=stat(u.owner,u.type,'cd');u.swing=.28;strike(u,t)}return true}return approach(u,t,dt)}
function hurt(t,d,src){if(!ent(t.id))return;if(t.kind==='unit'&&t.type!=='guardian'&&G.U.some(g=>g.type==='guardian'&&g.owner===t.owner&&Math.abs(g.x-t.x)<48&&Math.abs(g.y-t.y)<48))d*=.9;
  t.hp-=d;t.flash=.12;const p=G.players[t.owner];
  if(src&&src.owner!==t.owner&&t.owner<2){p.alert={t:G.time,id:src.id,x:t.x,y:t.y};if(G.time-(p.warned||-99)>18){p.warned=G.time;if(t.owner===0)G.lastWarn=G.time;tell(t.owner,'You are under attack!','horn',t)}
    if(t.kind==='unit'&&!t.order&&!DEFS[t.type].covert&&ent(src.id)&&canSee(t.owner,src)&&(isMil(t)||p.techs.has('militia')))setOrder(t,{t:'attack',id:src.id})}
  if(t.hp<=0)destroy(t,src)}
function burst(t){const n=isStatic(t)?Math.min(60,t.w*t.h*4):8;for(let i=0;i<n;i++)G.fx.push({x:t.x+(rnd()-.5)*(t.w||.6)*TILE,y:t.y+(rnd()-.5)*(t.h||.6)*TILE,vx:(rnd()-.5)*40,vy:-rnd()*45,t:.5+rnd()*.6,c:isStatic(t)||hasTag(t,'vehicle')?['#8b93a5','#70452a','#ffb347','#4a4454'][i&3]:['#fff','#d9d9d9','#b8303a'][i%3]});}
function destroy(t,src){if(!ent(t.id))return;const D=DEFS[t.type];if(t.type==='bridge')for(const u of G.U)if(u.x>t.tx*TILE&&u.x<(t.tx+t.w)*TILE&&u.y>t.ty*TILE&&u.y<(t.ty+t.h)*TILE&&G.terrain[idx(tOf(u.x),tOf(u.y))]===1&&ent(u.id)){remove(u);for(let i=0;i<8;i++)G.fx.push({x:u.x,y:u.y,vx:(rnd()-.5)*50,vy:-rnd()*50,t:.6,c:'#d6f0f8'})}
  remove(t);if(src&&G.players[src.owner]&&src.owner!==t.owner)G.players[src.owner].kills++;
  if(NET.role==='host')NET.dead.add(t.id);burst(t);
  if(isStatic(t)){sfx('crash',t);if(t.w>1)boom(t.x,t.y,t.w*7)}else if(hasTag(t,'vehicle'))boom(t.x,t.y,12);
  if(D.nuclear&&t.done&&!t.off){const z=G.zones.find(z=>z.src===t.id);if(z){z.r=Math.max(z.r,6);z.fade=.05}else G.zones.push({x:t.x,y:t.y,r:D.leakAfter&&!t.safe?8:6,src:t.id,fade:.05});tell(t.owner,'Your reactor was destroyed. Radiation is spreading!','alarm');if(canSee(1-t.owner,t))tell(1-t.owner,'Red’s reactor was destroyed. Radiation is spreading!','alarm')}
  if(D.vital&&!own(t.owner,e=>DEFS[e.type].vital).length)finish(1-t.owner,v=>v===t.owner?'Your Town Center has fallen.':'The Red Town Center has fallen.')}
function chip(u,c){if(rnd()<.6)G.fx.push({x:u.x+(u.face?-10:10),y:u.y-4,vx:(rnd()-.5)*30,vy:-20-rnd()*15,t:.35,c})}
const RC={food:'#e0496b',wood:'#c98f3c',gold:'#ffd75e',iron:'#d98a52',oil:'#3b3448',uranium:'#7dff5a'};
const slowed=u=>G.smog.some(s=>Math.hypot(s.x-u.x,s.y-u.y)<s.r)?.75:1;
function unitTick(u,dt){u.anim=0;u.cool-=dt;u.phase+=dt;u.think-=dt;if(u.swing>0)u.swing-=dt;if(u.reveal>0)u.reveal-=dt;const o=u.order,mil=isMil(u);
  if(!o){if(mil&&u.think<=0&&!DEFS[u.type].covert){u.think=.4;const t=acquire(u);if(t)setOrder(u,{t:'attack',id:t.id,auto:1})}return}
  if(o.t==='move'||o.t==='amove'){
    if(o.t==='amove'&&mil){let t=o.foe&&ent(o.foe);if(t&&!isStatic(t)&&!canSee(u.owner,t))t=null;if(u.think<=0){u.think=.5;const n=acquire(u);if(n&&(!t||t.kind==='building')){if(o.foe!==n.id){o.foe=n.id;u.path=null;u.tries=0}t=n}}
      if(t){if(!fight(u,t,dt)){o.foe=0;u.path=null}return}if(o.foe){o.foe=0;u.path=null}}
    if(!u.path){if(G.budget--<=0)return;const p=findPath(u.owner,u.x,u.y,{x:tOf(o.x),y:tOf(o.y),w:1,h:1},0);{const e=p.pts[p.pts.length-1]||[u.x,u.y];o.stuck=!p.ok&&Math.hypot(e[0]-o.x,e[1]-o.y)>7*TILE}u.path=p.pts;if(p.ok){if(u.path.length)u.path.pop();u.path.push([o.x,o.y])}}
    if(walk(u,dt)){if(o.stuck&&o.t==='amove'&&(o.wait=(o.wait||0)+1)<60)return;setOrder(u,null)}}
  else if(o.t==='attack'){const t=ent(o.id);if(!t||t.owner===u.owner||!isStatic(t)&&!canSee(u.owner,t)||!fight(u,t,dt)){if(u.order===o)setOrder(u,null)}}
  else if(o.t==='gather'){let n=ent(o.id);const cap=stat(u.owner,u.type,'carry');if(n&&n.kind==='building'&&(n.owner!==u.owner||n.type==='farm'&&edgeDist(u,n)<40&&u.anim!==2&&farmers(n,u)>=BUILDINGS.farm.workers&&u.carry<.1))n=null;
    if(u.carry>=cap||(!n&&u.carry>0&&o.done)){let d=o.leg&&ent(o.leg);if(!d){const l=regions(u.owner),me=l[idx(tOf(u.x),tOf(u.y))];d=nearest(u,G.B,t=>t.owner===u.owner&&t.done&&(DEFS[t.type].dropoff||[]).includes(u.carryRes)&&(!me||touches(l,me,t)));if(!d)return setOrder(u,null);o.leg=d.id;u.path=null;u.tries=0}
      if(edgeDist(u,d)<=14){const p=G.players[u.owner];p.res[u.carryRes]+=u.carry;p.got+=u.carry;if(u.owner===0)G.fx.push({x:u.x,y:u.y-18,vx:0,vy:-12,g:1,t:.8,txt:'+'+Math.round(u.carry),c:'#fff'});u.carry=0;u.path=null;u.tries=0;o.leg=0;if(o.done)setOrder(u,null)}else if(!approach(u,d,dt))setOrder(u,null);return}
    if(!n){const m=nearNode(u,u.lastRes,22*TILE);if(m)gatherOrder(u,m);else if(u.carry>0)o.done=1;else setOrder(u,null);return}
    if(edgeDist(u,n)<=14){u.path=null;u.tries=0;u.work=1;u.anim=2;u.face=n.x<u.x?1:0;const q=Math.min(stat(u.owner,u.type,'gather',u.carryRes)*slowed(u)*dt,n.amount,cap-u.carry);u.carry+=q;n.amount-=q;if(u.cool<=0){u.cool=.65;u.swing=.28;chip(u,RC[u.carryRes]);if(u.owner===0)sfx({food:'pick',wood:'chop',oil:'pick'}[u.carryRes]||'mine',u)}
      if(cap-u.carry<.001)u.carry=cap;if(n.amount<=.001)remove(n)}
    else if(!approach(u,n,dt)){const m=nearNode(u,u.lastRes,22*TILE,n.id);m?gatherOrder(u,m):setOrder(u,null)}}
  else if(o.t==='build'){const b=ent(o.id);
    if(!b||b.owner!==u.owner||b.done&&b.hp>=b.max){if(b&&b.type==='farm'&&farmers(b,u)<BUILDINGS.farm.workers)return gatherOrder(u,b);const nx=nearest(u,G.B,t=>t.owner===u.owner&&!t.done,14*TILE);if(nx)return setOrder(u,{t:'build',id:nx.id});const n=u.lastRes&&nearNode(u,u.lastRes,22*TILE);n?gatherOrder(u,n):setOrder(u,null);return}
    if(edgeDist(u,b)<=14){u.path=null;u.tries=0;u.work=1;u.anim=2;u.face=b.x<u.x?1:0;const q=stat(u.owner,u.type,'buildRate')*dt/DEFS[b.type].time;
      if(u.cool<=0){u.cool=.5;u.swing=.24;chip(u,'#e6c48a');if(u.owner===0)sfx('build',u)}
      b.hp=Math.min(b.max,b.hp+q*b.max*(b.done?.5:1));if(!b.done){b.prog+=q;if(b.prog>=1){b.done=true;b.prog=1;b.age=0;UI.sig='';if(b.type==='bridge'||b.type==='gate')setBlock(b,true);if(b.type!=='wall')tell(b.owner,DEFS[b.type].name+' complete','done')}}}
    else if(!approach(u,b,dt))setOrder(u,null)}}
function buildingTick(b,dt){if(!b.done)return;b.cool-=dt;b.think-=dt;const D=DEFS[b.type];
  if(D.needsPower)b.off_=!G.players[b.owner].power;
  if(D.atk&&b.cool<=0&&b.think<=0&&!(D.needsPower&&b.off_)){let t=b.aim&&ent(b.aim);const R=stat(b.owner,b.type,'range')*TILE;if(!t||edgeDist(t,b)>R||edgeDist(t,b)<(D.min||0)*TILE||!canSee(b.owner,t)){b.think=.3;t=acquire(b);b.aim=t?t.id:0}if(t&&edgeDist(t,b)<=R){b.cool=stat(b.owner,b.type,'cd');strike(b,t)}}
  const q=b.queue[0];if(q){q.t+=dt*(G.players[b.owner].power||1)/Math.max(1,stat(b.owner,q.type,'time'));if(q.t>=1){b.queue.shift();const r=b.rally,rx=r?r.x:b.x,ry=r?r.y:b.y+99;
    let s=null,sd=1e9;for(let j=-1;j<=b.h;j++)for(let i=-1;i<=b.w;i++){const X=b.tx+i,Y=b.ty+j;if(!inb(X,Y)||!pass(b.owner,idx(X,Y)))continue;const d=Math.hypot((X+.5)*TILE-rx,(Y+.5)*TILE-ry);if(d<sd){sd=d;s=[X,Y]}}
    s=s||[b.tx,b.ty];const u=addUnit(q.type,b.owner,(s[0]+.5)*TILE,(s[1]+.5)*TILE);G.players[b.owner].made++;tell(b.owner,null,'ready');
    if(r){const t=r.target&&ent(r.target);if(t&&DEFS[t.type].res&&DEFS[u.type].gather)gatherOrder(u,t);else if(r.res&&DEFS[u.type].gather){const n=nearNode(u,r.res);if(n)gatherOrder(u,n)}else setOrder(u,{t:'move',x:r.x,y:r.y})}}}
  if(D.nuclear&&!b.off){b.age+=dt;if(D.leakAfter&&!b.safe){if(b.age>D.leakAfter-30&&!b.warned){b.warned=1;tell(b.owner,'Your rushed reactor is cracking. It will leak in 30 seconds','alarm')}
    if(b.age>D.leakAfter&&!b.leaking&&!G.zones.some(z=>z.src===b.id)){b.leaking=true;UI.sig='';G.zones.push({x:b.x,y:b.y,r:3.4,src:b.id,fade:0});tell(b.owner,'Your reactor is leaking!','alarm',b);if(canSee(1-b.owner,b))tell(1-b.owner,'Red’s reactor is leaking!','alarm',b)}}}}
function separate(){const us=G.U.filter(u=>ent(u.id)&&!u.work);for(const u of G.U)u.work=0;
  const cells=new Map();for(const u of us){const k=idx(tOf(u.x),tOf(u.y));(cells.get(k)||cells.set(k,[]).get(k)).push(u)}
  for(const u of us){const X=tOf(u.x),Y=tOf(u.y);let ax=0,ay=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=cells.get(idx(X+i,Y+j));if(c)for(const v of c){if(v===u)continue;const R=u.rad+v.rad;let dx=u.x-v.x,dy=u.y-v.y,d=Math.hypot(dx,dy);if(d<R){if(d<.1){dx=u.id<v.id?1:-1;dy=u.id%3-1;d=1}const w=v.rad/u.rad;ax+=dx/d*(R-d)*w;ay+=dy/d*(R-d)*w}}}
    const k=u.anim===1?.07:.22,nx=u.x+Math.max(-2,Math.min(2,ax*k)),ny=u.y+Math.max(-2,Math.min(2,ay*k));if(inb(tOf(nx),tOf(ny))&&pass(u.owner,idx(tOf(nx),tOf(ny)))){u.x=nx;u.y=ny}}}
/* once per half second: power, smoke, radiation, bridges changing hands, the monument */
function slowTick(dt){G.smog=[];for(const p of G.players){if(p.id>1)continue;p.power=0;for(const b of G.B){if(b.owner!==p.id||!b.done||b.off||!DEFS[b.type].plant)continue;const D=DEFS[b.type];let on=true;if(D.burns){const need=D.burns.oil*dt;on=p.res.oil>=need;if(on)p.res.oil-=need;else if(b.run!==false)tell(p.id,'Your power plant is out of oil')}b.run=on;if(on){p.power=Math.max(p.power,D.plant);if(D.smog)G.smog.push({x:b.x,y:b.y,r:D.smog*TILE})}}
    if(p.research){const t=TECHS[p.research.id];p.research.t+=dt*(p.power||1)/t.time;if(p.research.t>=1){const id=p.research.id;p.research=null;gain(p,id)}}}
  /* nobody gets permanently stuck: with no villagers left, the Town Center scrapes together food for one */
  for(const p of G.players)if(p.id<2&&p.res.food<50&&!G.U.some(u=>u.owner===p.id&&u.type==='villager'&&ent(u.id))&&!G.B.some(b=>b.owner===p.id&&b.queue.some(q=>q.type==='villager')))p.res.food=Math.min(50,p.res.food+2*dt);
  for(const r in G.market)G.market[r]+=(1-G.market[r])*TRADE.drift*dt;
  for(const z of G.zones){if(z.fade)z.r-=z.fade*dt;else z.r=Math.min(LEAK.max,z.r+LEAK.grow*dt);const R=z.r*TILE;for(const u of G.U)if(ent(u.id)&&Math.hypot(u.x-z.x,u.y-z.y)<R){u.hp-=LEAK.unit*dt;if(rnd()<.3)G.fx.push({x:u.x,y:u.y-10,vx:0,vy:-14,g:1,t:.5,c:'#8dff4a'});if(u.hp<=0)destroy(u,null)}
    for(const b of G.B)if(ent(b.id)&&!DEFS[b.type].nuclear&&edgeDist(z,b)<R){b.hp-=LEAK.building*dt;if(b.hp<=0)destroy(b,null)}
    for(const n of G.S)if(n.kind==='node'&&(n.type==='tree'||n.type==='berry')&&Math.hypot(n.x-z.x,n.y-z.y)<R&&ent(n.id)){n.amount-=LEAK.node*dt;if(n.amount<=0)remove(n)}}
  G.zones=G.zones.filter(z=>z.r>1);
  const side=(e,r)=>{const n=[0,0];for(const u of G.U)if(isMil(u)&&!u.hid&&ent(u.id)&&edgeDist(u,e)<r)n[u.owner]++;return n[0]&&!n[1]?0:n[1]&&!n[0]?1:n[0]?2:-1};
  for(const b of G.B)if(b.type==='bridge'&&b.done&&ent(b.id)){const s=side(b,30);if((s===0||s===1)&&s!==b.owner){b.cap=(b.cap||0)+dt;if(b.cap>=4){b.cap=0;b.owner=s;b.art=null;UI.sig='';tell(s,'Bridge captured','done');if(canSee(1-s,b))tell(1-s,'Red captured a bridge')}}else b.cap=0}
  const m=G.mon;if(!m.on&&G.time>=RULES.monumentAt){m.on=true;for(const v of[0,1])tell(v,DEFS[G.map.monument].name+' is active! Hold it for 2 minutes to win','horn',m)}
  if(m.on){const s=side(ent(m.id),RULES.monumentReach);m.contested=s===2;if((s===0||s===1)&&s!==m.owner){m.owner=s;tell(s,'You hold the monument!','done');tell(1-s,'Red took the monument!','horn')}
    if(m.owner>=0&&s!==2){m.held[m.owner]+=dt;if(m.held[m.owner]>=RULES.hold)finish(m.owner,v=>(v===m.owner?'You':'Red')+' held '+DEFS[G.map.monument].name+' for 2 minutes.')}
    if(G.time>=RULES.end){const a=m.held[0]-m.held[1],b=score(0)-score(1);const long=Math.abs(a)>1,w=(long?a>0:b>=0)?0:1;finish(w,v=>`Time ran out. ${v===w?'You':'Red'} ${long?'held the monument longer':'had the higher score'}.`)}}}
const score=o=>Math.round(G.players[o].got*.1+G.players[o].kills*15);
/* flying shots, particles and pings: runs on both devices in an online match */
function visualTick(dt){if(NET.role==='guest'&&G.shake>0)G.shake-=dt;
  G.proj=G.proj.filter(p=>{p.t+=dt/p.T;const t=ent(p.id);if(t&&(p.smart||p.k!=='missile'&&p.k!=='shell')){p.tx=t.x;p.ty=t.y-3}const ox=p.x,oy=p.y,k=Math.min(1,p.t);p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k-Math.sin(k*Math.PI)*p.arc;p.a=Math.atan2(p.y-oy,p.x-ox);if(p.k==='missile')G.fx.push({x:ox+(rnd()-.5)*3,y:oy+(rnd()-.5)*3,vx:0,vy:-4,g:1,t:.6,c:rnd()<.3?'#ffb347':'#d6d3dd'});if(p.t>=1){if(NET.role!=='guest')land(p);return false}return true});
  G.fx=G.fx.filter(f=>{f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.g)f.vy+=90*dt;return f.t>0});
  if(G.ping&&(G.ping.t-=dt)<=0)G.ping=null;}
function tick(){const dt=1/TPS;G.time+=dt;G.tickN++;G.budget=14;if(G.shake>0)G.shake-=dt;
  G.U=[];G.B=[];G.S=[];const all=[...G.ents.values()];for(const e of all){if(e.kind==='unit')G.U.push(e);else{if(e.kind==='building')G.B.push(e);if(e.kind==='node'||e.type==='farm')G.S.push(e)}}
  for(const e of all){if(e.kind==='node'||e.kind==='landmark'||!G.ents.has(e.id))continue;if(e.flash>0)e.flash-=dt;if(e.kind==='unit'){e.px=e.x;e.py=e.y;unitTick(e,dt)}else buildingTick(e,dt)}
  separate();
  visualTick(dt);if(G.tickN%5===0)updateVision();if(G.tickN%15===0&&!G.over)slowTick(.5);
  for(const p of G.players)if(p.ai&&G.time>=p.ai.next&&!G.over){p.ai.next=G.time+1;aiThink(p)}}

/* ===== 8. COMPUTER OPPONENT - plays by the same rules, only through command() ===== */
/* the connected area a building stands in: the commonest region around its edge */
function regOf(l,e){const n={};let b=0;for(let j=-1;j<=e.h;j++)for(let i=-1;i<=e.w;i++){if(!inb(e.tx+i,e.ty+j))continue;const v=l[idx(e.tx+i,e.ty+j)];if(v&&(n[v]=(n[v]||0)+1)>(n[b]||0))b=v}return b}
function aiSpot(tc,type,near){const d=BUILDINGS[type],l=regions(tc.owner),me=regOf(l,tc),bx=near?near.tx:tc.tx+2,by=near?near.ty:tc.ty+2;
  for(let r=near?1:5;r<(d.nearWater?50:near?7:22);r++){const c=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r)c.push([bx+i-(d.w>>1),by+j-(d.h>>1)]);
    c.sort((a,b)=>hash(a[0],a[1])-hash(b[0],b[1]));for(const[x,y]of c){if(!inb(x,y)||!canPlace(type,x,y,tc.owner)||!touches(l,me,{tx:x,ty:y,w:d.w,h:d.h})||inZone(x*TILE,y*TILE))continue;let ok=true;const g=near?0:1;if(!d.nearWater)for(let j=-g;j<d.h+g&&ok;j++)for(let i=-g;i<d.w+g;i++)if(!inb(x+i,y+j)||G.block[idx(x+i,y+j)]){ok=false;break}if(ok)return[x,y]}}return null}
/* pick the river crossing that best links my land toward the target */
function aiCrossing(o,tc,tx,ty,aim){const l=regions(o),me=regOf(l,tc),goal=aim?regOf(l,aim):l[idx(tOf(tx),tOf(ty))];let best=null,bs=1e9;for(let y=2;y<G.h-2;y+=2)for(let x=2;x<G.n-2;x+=2){if(G.terrain[idx(x,y)]!==1)continue;const b=bridgeAt(x,y);if(!b)continue;const A=l[idx(...b.a)],B=l[idx(...b.b)];if(A===B||(A!==me&&B!==me))continue;const far=A===me?B:A;const s=b.len*1.5+Math.hypot(x*TILE-tc.x,y*TILE-tc.y)/TILE+Math.hypot(x*TILE-tx,y*TILE-ty)/TILE+(far===goal?0:15);if(s<bs){bs=s;best=[x,y]}}return best}
function aiThink(p){const A=p.ai,c=A.cfg,o=p.id,vil=G.U.filter(e=>e.owner===o&&e.type==='villager'&&ent(e.id)),agents=G.U.filter(e=>e.owner===o&&DEFS[e.type].covert&&ent(e.id)),army=G.U.filter(e=>e.owner===o&&isMil(e)&&!DEFS[e.type].covert&&ent(e.id)),blds=G.B.filter(e=>e.owner===o&&ent(e.id)),tc=blds.find(b=>b.type==='towncenter');if(!tc)return;
  const T=G.time,B=t=>blds.filter(b=>b.type===t),done=t=>B(t).filter(b=>b.done),sites=blds.filter(b=>!b.done),pop=popOf(o),l=regions(o),home=regOf(l,tc);
  if(!A.plan){const pick=a=>a[rnd()*a.length|0];A.plan={econ:rnd()<.7?'growth':'militia',army:pick(['guardians','raiders','longrange','covert']),power:pick(['hydro','gasoline','nuclear','nuclear']),up0:rnd()<.8?'tools':'masonry',up1:pick(['steelarms','steelplate']),up2:pick(['automation','guidance']),def:pick(['aigun','aicannon'])};command(o,{t:'research',id:A.plan.econ})}
  const P=A.plan;
  /* saving up for the next age comes before everything except villagers and houses */
  const next=p.age===0?P.army:p.age===1?P.power:null,due=next&&!p.research&&vil.length>=9&&(p.age||B('barracks').length)&&T>(p.age===0?c.age1:c.age2);
  if(due&&canPay(p,TECHS[next].cost))command(o,{t:'research',id:next});
  const noPlant=p.age>=2&&!blds.some(b=>DEFS[b.type].plant&&!b.off);if(noPlant&&!A.plant)A.plant=P.power==='hydro'?'hydro':P.power==='gasoline'?'oilplant':T>560||rnd()<.45?'reactorfast':'reactor';
  const save=due&&!p.research?TECHS[next].cost:noPlant&&(army.length>=7||T%60<30)?BUILDINGS[A.plant].cost:null,foeTC=own(1-o,e=>DEFS[e.type].vital)[0],
    /* cut off by a river as attack time nears: put bridge wood aside before spending on anything else */
    needBridge=foeTC&&!A.cut&&T>c.firstAttack-130&&!B('bridge').some(b=>!b.done)&&!touches(l,home,foeTC),keep=r=>r==='wood'&&needBridge?BUILDINGS.bridge.cost.wood:0,
    rich=(cost,k=1)=>Object.keys(cost).every(r=>p.res[r]-Math.max(keep(r),save&&save[r]||0)>=cost[r]*k),spare=cost=>canPay(p,cost)&&(!cost.wood||p.res.wood-keep('wood')>=cost.wood);
  for(const k of[P.up0,P.up1,P.up2,P.def])if(!p.research&&techState(p,k)==='open'&&vil.length>=9&&rich(TECHS[k].cost,1.2))command(o,{t:'research',id:k});
  /* villagers: keep each resource staffed in proportion */
  const nuke=p.techs.has('nuclear')&&!blds.some(b=>DEFS[b.type].nuclear),want=p.age===0?{food:5,wood:4,gold:2}:p.age===1?{food:6,wood:2,gold:3,iron:4,oil:1}:{food:4.5,wood:1.5,gold:3,iron:4,oil:2.4,uranium:nuke?1.5:0};if(p.age===0&&T>c.age1-60)want.iron=1;
  const cnt={food:0,wood:0,gold:0,iron:0,oil:0,uranium:0};for(const v of vil)if(v.order&&v.order.t==='gather')cnt[v.lastRes]++;
  const keys=Object.keys(want).filter(k=>want[k]>0),less=()=>[...keys].sort((a,b)=>cnt[a]/want[a]-cnt[b]/want[b]);
  const assign=v=>{for(const k of less()){const n=nearNode(tc,k,48*TILE);if(n){command(o,{t:'gather',ids:[v.id],target:n.id});cnt[k]++;return true}}return false};
  for(const v of vil){if(!v.order)assign(v);else if(v.order.t==='gather'&&inZone(v.x,v.y))assign(v)}
  const L=less(),lo=L.find(k=>A.no[k]===undefined||T-A.no[k]>30),hi=L[L.length-1];if(lo&&lo!==hi&&cnt[hi]/want[hi]-cnt[lo]/want[lo]>.45){const v=vil.find(v=>v.order&&v.order.t==='gather'&&v.lastRes===hi&&v.carry<3),n=v&&nearNode(tc,lo,48*TILE);if(n)command(o,{t:'gather',ids:[v.id],target:n.id});else if(v)A.no[lo]=T}
  /* construction */
  const builders=(n=2)=>vil.filter(v=>!v.order||v.order.t==='gather').sort((a,b)=>(a.carry||0)-(b.carry||0)).slice(0,n).map(v=>v.id);
  const put=(t,near,n)=>{if(!rich(BUILDINGS[t].cost))return false;const s=aiSpot(tc,t,near);if(!s)return false;return!command(o,{t:'place',type:t,ids:builders(n),x:s[0],y:s[1]})};
  const berries=nearNode(tc,'food',17*TILE),wild=berries&&berries.kind==='node';
  if(sites.length){for(const s of sites)if(!vil.some(v=>v.order&&v.order.t==='build'&&v.order.id===s.id)){command(o,{t:'build',ids:builders(2),target:s.id});break}}
  if(sites.length<2&&vil.length>4){
    if(noPlant&&canPay(p,BUILDINGS[A.plant].cost)){const s=aiSpot(tc,A.plant);if(s)command(o,{t:'place',type:A.plant,ids:builders(5),x:s[0],y:s[1]});else{A.plant='reactorfast';if(!p.techs.has('nuclear'))A.plant=P.power==='hydro'?'hydro':'oilplant'}}
    else if(pop.cap-pop.n<=4+p.age*3&&pop.cap<RULES.popMax&&!B('house').some(b=>!b.done)&&spare(BUILDINGS.house.cost))put('house');
    else if(vil.length>=8&&!B('barracks').length)put('barracks');
    else if((!wild||T>170&&vil.length>=13)&&B('farm').length<(wild?2:Math.ceil(vil.length*.4/3+.5))&&(save?spare(BUILDINGS.farm.cost)&&(()=>{const s=aiSpot(tc,'farm');return s&&!command(o,{t:'place',type:'farm',ids:builders(2),x:s[0],y:s[1]})})():put('farm')));
    else{let ok=false;if(B('depot').length<5&&T-A.depot>40)for(const k of keys){const n=nearNode(tc,k,40*TILE);if(k!=='food'&&n&&cnt[k]>1&&!blds.some(b=>DEFS[b.type].dropoff&&edgeDist(n,b)<8*TILE)){if(put('depot',n)){ok=true;A.depot=T}break}}
      if(!ok&&vil.length>=12){if(p.age>=1&&!B('factory').length)put('factory',null,3);else if(!B('market').length&&T>c.age1)put('market');
        else if(B('barracks').length<(p.age?c.barracks:1))put('barracks');else if(p.power&&p.techs.has(P.def)&&B('sentrygun').length+B('aicannon').length<c.barracks+1)put(P.def==='aigun'?'sentrygun':'aicannon');else if(p.age&&B('tower').length<Math.min(5,2+(p.sabotaged||0)))put('tower')}}}
  if(vil.length+tc.queue.length<c.maxVil&&tc.queue.length<2&&(p.age>0||!save||vil.length<12))command(o,{t:'train',id:tc.id,type:'villager'});
  /* market: fill gaps with gold, dump surpluses */
  const broke=vil.length<8;if(broke){want.food=9;if(done('market').length&&p.res.food<55&&T-A.trade>1){A.trade=T;if(p.res.gold>=price('food',true))command(o,{t:'trade',res:'food',buy:true});else for(const r of['wood','iron','oil','uranium'])if(p.res[r]>=TRADE.lot+(r==='wood'?60:0)){command(o,{t:'trade',res:r,buy:false});break}}}
  else if(done('market').length&&T-A.trade>4){A.trade=T;const need=save||(A.plant&&!blds.some(b=>DEFS[b.type].plant)?BUILDINGS[A.plant].cost:{iron:120,food:80});const s=Object.keys(need).find(r=>r!=='gold'&&p.res[r]<need[r]);if(s&&p.res.gold>price(s,true)+(need.gold||0)*.6)command(o,{t:'trade',res:s,buy:true});else for(const r of['wood','food','iron','oil'])if(p.res[r]>550)command(o,{t:'trade',res:r,buy:false})}
  /* reactors: pay to contain a leak, or shut down once it threatens home */
  for(const b of blds)if(b.leaking){if(canPay(p,LEAK.contain))command(o,{t:'contain',id:b.id});else{const z=G.zones.find(z=>z.src===b.id);if(z&&z.r>9)command(o,{t:'shutdown',id:b.id})}}
  /* army */
  const uniq={guardians:'guardian',raiders:'raider',longrange:'cannon',covert:'agent'}[P.army],n=t=>army.filter(a=>a.type===t).length;
  if(!broke||p.res.food>=100)for(const b of done('barracks'))if(b.queue.length<2){const mix=p.age===0?(n('swordsman')<=n('archer')*1.5?['swordsman','archer']:['archer','swordsman']):uniq==='agent'?(agents.length+b.queue.filter(q=>q.type==='agent').length<3?['agent','rifleman']:['rifleman']):n(uniq)<=n('rifleman')*.7?[uniq,'rifleman']:['rifleman',uniq];if(p.age&&army.length<6)mix.push('swordsman');if(p.age&&uniq!=='agent'&&mix[0]===uniq&&army.length>=6&&!rich(UNITS[uniq].cost)&&rnd()<.75)continue;if(p.age&&army.length>=6&&done('factory').length&&p.res.iron<(p.power?170:110)&&mix[0]!=='raider'&&mix[0]!=='agent')continue;for(const t of mix)if(rich(UNITS[t].cost)&&!command(o,{t:'train',id:b.id,type:t}))break}
  for(const b of done('factory'))if(b.queue.length<2)for(const t of p.power?(n('tank')<=n('missile')*2.5?['tank','missile','armoredcar']:['missile','tank']):['armoredcar'])if(rich(UNITS[t].cost)&&!command(o,{t:'train',id:b.id,type:t}))break;
  /* last resort: hire the militia when the base is overrun and the army is not there to stop it */
  if(!p.militia&&canPay(p,MILITIA.cost)){const near=(k)=>G.U.filter(u=>u.owner===k&&isMil(u)&&ent(u.id)&&(k===o||canSee(o,u))&&edgeDist(u,tc)<13*TILE).length,bad=near(1-o);if(bad>=4&&bad>near(o)*1.3)command(o,{t:'militia',id:tc.id})}
  const foe=p.alert&&T-p.alert.t<4&&ent(p.alert.id);if(foe&&Math.hypot(foe.x-tc.x,foe.y-tc.y)<24*TILE)command(o,{t:'amove',ids:army.filter(u=>!u.order||u.order.t==='move').map(u=>u.id),x:foe.x,y:foe.y});
  /* agents slip in one at a time, hit the most valuable thing they can reach, then come home */
  for(const a of agents)if(!a.order){const far=Math.hypot(a.x-tc.x,a.y-tc.y)>16*TILE;if(a.cool>0){if(far)command(o,{t:'move',ids:[a.id],x:tc.x,y:tc.y+(tc.h/2+2)*TILE})}
    else if(T>c.firstAttack&&T-(A.spy||0)>25){const v=b=>DEFS[b.type].plant?(b.leaking?1:9):{factory:7,barracks:5,market:4,depot:3,house:3,farm:2}[b.type]||0,la=regions(o),me=la[idx(tOf(a.x),tOf(a.y))],ts=G.B.filter(b=>b.owner===1-o&&b.done&&ent(b.id)&&v(b)&&touches(la,me,b)).sort((x,y)=>v(y)-v(x));if(ts.length){A.spy=T;command(o,{t:'attack',ids:[a.id],target:ts[0].id})}}}
  const m=G.mon,late=T>RULES.monumentAt-55,enemy=own(1-o,e=>DEFS[e.type].vital)[0];if(!enemy)return;const M=ent(m.id),sd=Math.sign(tc.x-m.x)||1,vert=Math.abs(tc.y-m.y)>Math.abs(tc.x-m.x);
  const goal=late?{x:vert?m.x:m.x+sd*(M.w/2+1.5)*TILE,y:vert?m.y+Math.sign(tc.y-m.y)*(M.h/2+1.5)*TILE:m.y}:{x:enemy.x,y:enemy.y+(enemy.h/2+1)*TILE};
  if(T>c.firstAttack-130&&T-A.bridge>4&&!B('bridge').some(b=>!b.done)&&!touches(l,home,late?M:enemy)&&vil.length>5){A.bridge=T;if(canPay(p,BUILDINGS.bridge.cost)){const x=aiCrossing(o,tc,goal.x,goal.y,late?M:enemy);A.cut=!x;if(x)command(o,{t:'place',type:'bridge',ids:builders(3),x:x[0],y:x[1]})}}
  const reach=touches(l,home,late?M:enemy)||A.cut,idle=army.filter(u=>!u.order);if(!reach)return;
  if(late&&m.contested){const e=nearest(M,G.U,u=>u.owner===1-o&&isMil(u)&&ent(u.id)&&canSee(o,u),RULES.monumentReach+10),near=idle.filter(u=>edgeDist(u,M)<=RULES.monumentReach+10);if(e&&near.length)command(o,{t:'amove',ids:near.map(u=>u.id),x:e.x,y:e.y})}
  if(late){const go=idle.filter(u=>edgeDist(u,M)>RULES.monumentReach-20);if(go.length)command(o,{t:'amove',ids:go.map(u=>u.id),x:goal.x,y:goal.y})}
  else if(T>c.firstAttack&&T-A.last>50&&idle.length>=A.wave){command(o,{t:'amove',ids:idle.slice(0,Math.max(A.wave,Math.floor(idle.length*.75))).map(u=>u.id),x:goal.x,y:goal.y});A.last=T;A.wave=Math.min(22,A.wave+c.grow)}}
