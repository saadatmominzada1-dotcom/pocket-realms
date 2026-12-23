/* ===== 3. WORLD STATE ===== */
let G=null, seed=1;
/* online match state; role is null, 'host' or 'guest' */
const NET={role:null,live:false,ev:[],dead:new Set(),sn:{},link:null,sig:null,gap:100,at:0,n:0,al:()=>Math.min(1,(performance.now()-NET.at)/NET.gap)};
/* say something to one player: on this screen, or across the link */
function tell(v,text,snd,at){if(v===0){if(at)G.ping={x:at.x,y:at.y,t:4};if(text)say(text);if(snd)sfx(snd)}else if(v===1&&NET.role==='host')NET.ev.push(['m',text||'',snd||'',at?[at.x|0,at.y|0]:0])}
const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ent=id=>G.ents.get(id), idx=(x,y)=>x+y*G.n, inb=(x,y)=>x>=0&&y>=0&&x<G.n&&y<G.h, tOf=v=>Math.floor(v/TILE);
const isStatic=e=>e.kind!=='unit', hasTag=(e,t)=>!!(DEFS[e.type].tags&&DEFS[e.type].tags.includes(t)), isMil=e=>e.kind==='unit'&&hasTag(e,'military');
/* G.block: 0 open, 1 solid, 2/3 gate belonging to player 0/1 */
const pass=(o,i)=>G.block[i]===0||G.block[i]===2+o;
/* single gateway for numbers: base data + every modifier the player owns */
function stat(owner,type,key,sub){const d=DEFS[type];let v=d[key];if(sub!==undefined)v=v?v[sub]:0;v=v||0;
  const p=G.players[owner];if(p){for(const m of p.mods)if(m.stat===key&&d.tags&&m.tags.some(t=>d.tags.includes(t)))v=v*(m.mul||1)+(m.add||0);
    if(key==='range'&&type==='missile')v+=p.fx.missile||0;if(key==='atk'&&type==='towncenter'&&p.fx.tcWeak)v*=.5}return v}
const unlocked=(p,d)=>(d.age||0)<=p.age&&(d.requires||[]).every(t=>p.techs.has(t));
const canPay=(p,cost)=>Object.keys(cost).every(r=>p.res[r]>=cost[r]);
const pay=(p,cost,s=1)=>{for(const r in cost)p.res[r]-=cost[r]*s};
const short=(p,cost)=>'Not enough '+Object.keys(cost).filter(r=>p.res[r]<cost[r]).map(r=>RESOURCES[r].name.toLowerCase()).join(' and ');
/* ---- fog of war: vis[player][tile] is 0 unexplored, 1 explored, 2 in sight right now ---- */
const seesTile=(o,x,y)=>!UI.fog||!G.vis[o]||(inb(x,y)&&G.vis[o][idx(x,y)]===2);
/* can player o see this entity right now? Covers both fog and hidden agents. */
function canSee(o,e){if(e.owner===o)return true;if(e.hid)return false;if(!UI.fog||!G.vis[o])return true;if(!isStatic(e))return seesTile(o,tOf(e.x),tOf(e.y));for(let j=0;j<e.h;j++)for(let i=0;i<e.w;i++)if(G.vis[o][idx(e.tx+i,e.ty+j)]===2)return true;return false}
/* should the human's screen show it? Buildings stay visible once discovered. */
const shown=e=>e.owner===0||(e.kind==='building'&&e.owner===1?!UI.fog||!!e.seen:e.kind==='unit'?canSee(0,e):true);
const discs={};function disc(r){if(discs[r])return discs[r];const a=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.6)a.push([i,j]);return discs[r]=a}
function updateVision(){const units=[],bl=[];for(const e of G.ents.values())if(e.kind==='unit')units.push(e);else if(e.kind==='building')bl.push(e);
  /* an agent is exposed only by its own attack, never by being near something */
  for(const a of units)if(DEFS[a.type].covert)a.hid=!(a.reveal>0);
  if(!UI.fog)return;
  for(const o of[0,1]){const v=G.vis[o];for(let i=0;i<v.length;i++)if(v[i]===2)v[i]=1;const eye=(x,y,r)=>{for(const[i,j]of disc(Math.round(r)))if(inb(x+i,y+j))v[idx(x+i,y+j)]=2};
    for(const u of units)if(u.owner===o)eye(tOf(u.x),tOf(u.y),stat(o,u.type,'sight'));
    for(const b of bl)if(b.owner===o)eye(tOf(b.x),tOf(b.y),b.done?(DEFS[b.type].sight||(b.w<2?3:5+b.w/2)):3);
    if(G.time>RULES.monumentAt-60)eye(tOf(G.mon.x),tOf(G.mon.y),11)}
  for(const b of bl)if(b.owner===1&&!b.seen&&canSee(0,b))b.seen=true;
  G.ghosts=G.ghosts.filter(g=>!canSee(0,g))}
function own(o,f){const a=[];for(const e of G.ents.values())if(e.owner===o&&f(e))a.push(e);return a}
const count=(o,t)=>own(o,e=>e.type===t).length;
function popOf(o){let n=0,cap=0;for(const e of G.ents.values())if(e.owner===o){if(e.kind==='unit')n+=DEFS[e.type].pop;else if(e.kind==='building'){for(const q of e.queue)n+=DEFS[q.type].pop||0;if(e.done)cap+=stat(o,e.type,'popCap')}}return{n,cap:Math.min(cap,RULES.popMax)}}
function add(e){e.id=G.next++;G.ents.set(e.id,e);return e}
function addUnit(type,owner,x,y){const hp=stat(owner,type,'hp');return add({kind:'unit',type,owner,x,y,px:x,py:y,hp,max:hp,order:null,path:null,cool:0,carry:0,carryRes:null,lastRes:null,face:owner?1:0,anim:0,phase:rnd()*9,think:rnd()*.5,flash:0,swing:0,rad:DEFS[type].rad,reveal:0,hid:!!DEFS[type].covert})}
function setBlock(e,v){G.ver++;for(let j=0;j<e.h;j++)for(let i=0;i<e.w;i++){const k=idx(e.tx+i,e.ty+j),wet=G.terrain[k]===1;G.occ[k]=v?e.id:0;
  if(e.type==='bridge')G.block[k]=v?(e.done?0:1):(wet?1:0);else G.block[k]=v?(e.type==='gate'&&e.done?2+e.owner:1):(wet?1:0)}}
function addStatic(kind,type,owner,tx,ty,done=true,size){const d=DEFS[type],w=size?size.w:d.w||1,h=size?size.h:d.h||1,max=kind==='node'?d.amount:kind==='landmark'?1:stat(owner,type,'hp');
  const e=add({kind,type,owner,tx,ty,w,h,x:(tx+w/2)*TILE,y:(ty+h/2)*TILE,max,hp:kind==='node'||kind==='landmark'?1:done?max:max*.05,amount:d.amount,done,prog:done?1:0,queue:[],rally:null,cool:0,think:rnd(),flash:0,v:Math.floor(rnd()*3)});setBlock(e,true);if(G.ground)pad(e);return e}
function remove(e){if(e.kind==='building'&&e.owner===1&&UI.fog&&e.seen&&!canSee(0,e))G.ghosts.push({kind:'ghost',type:e.type,owner:1,v:e.v,tx:e.tx,ty:e.ty,w:e.w,h:e.h,x:e.x,y:e.y,art:e.art});G.ents.delete(e.id);if(isStatic(e))setBlock(e,false);if(UI.sel.delete(e.id))UI.sig=''}

/* Bridges: find the shortest straight 3-wide crossing through a water tile */
function bridgeAt(tx,ty){if(!inb(tx,ty)||G.terrain[idx(tx,ty)]!==1)return null;const wet=(x,y)=>inb(x,y)&&G.terrain[idx(x,y)]===1,out=[];
  for(const hz of[true,false]){let lo=99999,hi=-1,ok=true;for(let r=-1;r<2;r++){const f=(k)=>hz?wet(k,ty+r):wet(tx+r,k),s=hz?tx:ty;if(!f(s)){continue}let a=s,b=s;while(f(a-1))a--;while(f(b+1))b++;lo=Math.min(lo,a);hi=Math.max(hi,b)}
    const L=hi-lo+1;if(L>15||lo<2||hi>(hz?G.n:G.h)-3)continue;const R=hz?{x:lo,y:ty-1,w:L,h:3}:{x:tx-1,y:lo,w:3,h:L};
    for(let j=0;j<R.h&&ok;j++)for(let i=0;i<R.w;i++){const x=R.x+i,y=R.y+j;if(!inb(x,y)||G.occ[idx(x,y)]||(!wet(x,y)&&G.block[idx(x,y)])){ok=false;break}}
    const a=hz?[lo-1,ty]:[tx,lo-1],b=hz?[hi+1,ty]:[tx,hi+1];if(!ok||G.block[idx(...a)]||G.block[idx(...b)])continue;out.push({...R,a,b,len:L})}
  return out.sort((p,q)=>p.len-q.len)[0]||null}

/* ===== 4. MAP GENERATION - everything is placed twice, mirrored through the center ===== */
function genMap(m){const[W,V]=m.size,CX=(W-1)/2,CY=(V-1)/2;
  for(let tries=0;tries<40;tries++){G.ents.clear();G.block.fill(0);G.occ.fill(0);G.terrain.fill(0);G.ground=null;G.ver++;
    const[sx,sy]=m.start,ex=W-5-sx,ey=V-5-sy;
    for(let y=0;y<V;y++)for(let x=0;x<W;x++){const t=m.ground(x-CX,y-CY);G.terrain[idx(x,y)]=t;if(t===4)G.pave=true;if(t===1)G.block[idx(x,y)]=1}
    const nearTC=(x,y,r)=>[[sx,sy],[ex,ey]].some(([a,b])=>x>a-r-1&&x<a+5+r&&y>b-r-1&&y<b+5+r);
    const M=LANDMARKS[m.monument],mon=addStatic('landmark',m.monument,-1,W/2-M.w/2,V/2-M.h/2);G.mon={id:mon.id,x:mon.x,y:mon.y,owner:-1,held:[0,0],on:false};
    const clear=(x,y,w,h,g=0)=>{for(let j=-g;j<h+g;j++)for(let i=-g;i<w+g;i++)if(!inb(x+i,y+j)||G.block[idx(x+i,y+j)])return false;return true};
    const twin=(kind,t,o,x,y,w,h)=>{if(!clear(x,y,w,h))return false;const X=W-w-x,Y=V-h-y;const a=addStatic(kind,t,o,x,y);if(clear(X,Y,w,h)){const b=addStatic(kind,t,o,X,Y);b.v=a.v;return[a,b]}return[a]};
    if(m.greatwall)for(let k=0;k<W/6;k++){const x=W/2-11-k*3,y=V/2-1+Math.round(4*Math.sin((x+1-CX)*.1));if(k===9||k===10||k===19||x<0)continue;const q=twin('building','greatwall',NEUTRAL,x,y,3,2);if(q)q.forEach(e=>e.v=k%3===0?1:0)}
    for(const[t,x,y]of m.walls||[]){const d=BUILDINGS[t],q=twin('building',t,NEUTRAL,Math.round(CX+x),Math.round(CY+y),d.w,d.h);if(q)q.forEach(e=>e.v=(x*2+y*2|0)%3===0?2:0)}
    for(const[t,x,y]of m.marks||[])twin('landmark',t,-1,Math.round(CX+x),Math.round(CY+y),LANDMARKS[t].w,LANDMARKS[t].h);
    if(m.bridges)for(const dy of m.bridges)for(let x=0;x<W;x++){const y=Math.floor(CY)+dy+(x>CX?1:0),b=G.terrain[idx(x,y)]===1&&bridgeAt(x,y);if(b&&b.w>=b.h)addStatic('building','bridge',NEUTRAL,b.x,b.y,true,b)}
    const free=(x,y)=>x>0&&y>0&&x<W-1&&y<V-1&&!G.block[idx(x,y)]&&!G.occ[idx(x,y)]&&G.terrain[idx(x,y)]===0;
    const nearBridge=(x,y)=>{for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)if(inb(x+i,y+j)&&G.occ[idx(x+i,y+j)]&&ent(G.occ[idx(x+i,y+j)]).type==='bridge')return true;return false};
    const put=(t,x,y)=>{const X=W-1-x,Y=V-1-y;if(free(x,y)&&free(X,Y)&&!nearTC(x,y,3)&&!nearBridge(x,y)&&(x!==X||y!==Y)&&Math.max(Math.abs(x-CX)-M.w/2,Math.abs(y-CY)-M.h/2)>2){const a=addStatic('node',t,-1,x,y);addStatic('node',t,-1,X,Y).v=a.v;return 1}return 0};
    const clump=(t,x,y,n,r)=>{for(let k=0;n>0&&k<n*30;k++){const a=rnd()*6.28,q=Math.sqrt(rnd())*r;n-=put(t,Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q))}};
    const cx=sx+2,cy=sy+2;for(const[t,x,y,n,r]of m.home)clump(t,cx+x,cy+y,n,r);for(const[t,x,y,n,r]of m.mid)clump(t,CX+x,CY+y,n,r);
    for(let i=0;i<(m.crags||0);i++){const x=rnd()*(W-3)|0,y=rnd()*(V-2)|0;if(!nearTC(x,y,10)&&clear(x,y,3,2,1)&&Math.abs(x-CX)>9)twin('landmark','crag',-1,x,y,3,2)}
    for(let i=0;i<m.forests;i++){const x=3+rnd()*(W-6),y=3+rnd()*(V-6);if(!nearTC(Math.round(x),Math.round(y),11)&&Math.hypot(x-CX,y-CY)>13)clump('tree',x,y,12+rnd()*18|0,2+rnd()*2.6)}
    [[sx,sy],[ex,ey]].forEach(([x,y],o)=>{addStatic('building','towncenter',o,x,y);for(let i=0;i<5;i++)addUnit('villager',o,(x+.5+i)*TILE,(y+5.7)*TILE)});
    /* make sure both home areas are open and have the basics in reach */
    const r=regions(0),me=r[idx(sx+2,sy+5)];let area=0;for(const v of r)if(v===me)area++;const has=t=>[...G.ents.values()].filter(e=>e.type===t&&touches(r,me,e)).length;
    if(me&&area>900&&has('berry')>=5&&has('gold')>=4&&has('iron')>=3&&has('tree')>25&&has('oil')&&has('uranium'))return}}

/* ===== 5. PATHFINDING (A*, 8-way) and connected regions ===== */
let gS,from,seen,stamp=0;
function rectD(x,y,r){return Math.max(r.x-x,x-(r.x+r.w-1),r.y-y,y-(r.y+r.h-1),0)}
function regions(o){const c=G.reg[o];if(c&&c.ver===G.ver)return c.l;const N=G.n,Z=N*G.h,l=new Int16Array(Z),st=[];let id=0;for(let i=0;i<Z;i++){if(l[i]||!pass(o,i))continue;id++;l[i]=id;st.push(i);while(st.length){const k=st.pop(),x=k%N;if(x&&!l[k-1]&&pass(o,k-1)){l[k-1]=id;st.push(k-1)}if(x<N-1&&!l[k+1]&&pass(o,k+1)){l[k+1]=id;st.push(k+1)}if(k>=N&&!l[k-N]&&pass(o,k-N)){l[k-N]=id;st.push(k-N)}if(k<Z-N&&!l[k+N]&&pass(o,k+N)){l[k+N]=id;st.push(k+N)}}}
  G.reg[o]={ver:G.ver,l};return l}
function touches(l,id,e){for(let j=-1;j<=e.h;j++)for(let i=-1;i<=e.w;i++)if(inb(e.tx+i,e.ty+j)&&l[idx(e.tx+i,e.ty+j)]===id)return true;return false}
const regAt=(o,x,y)=>inb(tOf(x),tOf(y))?regions(o)[idx(tOf(x),tOf(y))]:0;
function findPath(o,px,py,rect,reach){const N=G.n,Z=N*G.h;if(!gS||gS.length!==Z){gS=new Float32Array(Z);from=new Int32Array(Z);seen=new Int32Array(Z);stamp=0}
  stamp++;const s=idx(Math.min(N-1,Math.max(0,tOf(px))),Math.min(G.h-1,Math.max(0,tOf(py)))),heap=[],l=regions(o),me=l[s];
  let can=!me;if(me)for(let j=-reach;j<rect.h+reach&&!can;j++)for(let i=-reach;i<rect.w+reach;i++){const x=rect.x+i,y=rect.y+j;if(inb(x,y)&&l[idx(x,y)]===me){can=true;break}}
  let left=can?Z:1400;
  const push=(f,n)=>{let i=heap.length;heap.push([f,n]);while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const t=heap[0],e=heap.pop();if(heap.length){heap[0]=e;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return t};
  const H=n=>{const x=n%N,y=n/N|0,dx=Math.max(rect.x-x,x-(rect.x+rect.w-1),0),dy=Math.max(rect.y-y,y-(rect.y+rect.h-1),0);return(Math.max(dx,dy)+.414*Math.min(dx,dy))*1.02};
  gS[s]=0;from[s]=-1;seen[s]=stamp;push(H(s),s);let best=s,bh=H(s),goal=-1;
  while(heap.length&&left-->0){const[f,c]=pop(),x=c%N,y=c/N|0,h=H(c),pc=pass(o,c);if(f>gS[c]+h+.001)continue;if(pc&&rectD(x,y,rect)<=reach){goal=c;break}if(h<bh&&pc){bh=h;best=c}
    for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy;if(!inb(a,b))continue;const n=a+b*N;
      if(pc&&(!pass(o,n)||dx&&dy&&(!pass(o,x+dx+y*N)||!pass(o,x+(y+dy)*N))))continue;
      const g=gS[c]+(dx&&dy?1.414:1);if(seen[n]!==stamp||g<gS[n]-.001){seen[n]=stamp;gS[n]=g;from[n]=c;push(g+H(n),n)}}}
  const pts=[];for(let n=goal<0?best:goal;n!==-1&&n!==s;n=from[n])pts.push([(n%N+.5)*TILE,((n/N|0)+.5)*TILE]);pts.reverse();return{pts,ok:goal>=0}}

/* ===== 6. COMMANDS - the only way players and AI change the world ===== */
function setOrder(u,o){u.order=o;u.path=null;u.repath=0;u.tries=0}
function gatherOrder(u,n){const r=DEFS[n.type].res;if(u.carryRes!==r){u.carry=0;u.carryRes=r}u.lastRes=r;setOrder(u,{t:'gather',id:n.id})}
function canPlace(type,tx,ty,o=0){const d=BUILDINGS[type];if(type==='gate'){const e=inb(tx,ty)&&ent(G.occ[idx(tx,ty)]);if(e&&e.type==='wall'&&e.owner===o)return true}
  for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(!inb(tx+i,ty+j)||G.block[idx(tx+i,ty+j)]||G.occ[idx(tx+i,ty+j)])return false;
  if(d.nearWater){let w=0;for(let j=-1;j<=d.h;j++)for(let i=-1;i<=d.w;i++)if(inb(tx+i,ty+j)&&G.terrain[idx(tx+i,ty+j)]===1)w++;if(w<2)return false}return true}
const price=(r,buy)=>Math.round(PRICES[r]*G.market[r]*TRADE.lot*(buy?TRADE.buy:TRADE.sell));
function techState(p,k){const t=TECHS[k];if(p.techs.has(k))return'done';if(p.research&&p.research.id===k)return'busy';if(Object.keys(TECHS).some(j=>TECHS[j].group===t.group&&p.techs.has(j)))return'locked';if((t.advance?t.advance-1:t.age||0)>p.age)return'later';return'open'}
function gain(p,k){const t=TECHS[k];p.techs.add(k);const hp=t.mods.some(m=>m.stat==='hp');p.mods.push(...t.mods);Object.assign(p.fx,t.fx||{});if(t.advance)p.age=t.advance;
  if(hp)for(const e of G.ents.values())if(e.owner===p.id&&(e.kind==='unit'||e.kind==='building')){const m=stat(p.id,e.type,'hp')*(e.vet||1);if(m!==e.max){e.hp*=m/e.max;e.max=m}}
  UI.sig='';if(t.time)tell(p.id,t.advance?`Welcome to the ${AGES[p.age].name}: ${t.name}`:t.name+' researched',t.advance?'age':'done');if(t.advance)tell(1-p.id,`Red reached the ${AGES[p.age].name}${UI.fog?'':' and chose '+t.name}`,'horn')}
function command(o,c){if(NET.role==='guest'){if(NET.link)NET.link.send({k:'c',c});return null}const p=G.players[o],us=(c.ids||[]).map(ent).filter(e=>e&&e.owner===o&&e.kind==='unit'),t=c.target&&ent(c.target),b=c.id&&ent(c.id),mine=b&&b.owner===o&&b.done;
  switch(c.t){
    case'move':case'amove':{const col=Math.ceil(Math.sqrt(us.length)),sp=us.some(u=>u.rad>8)?22:14;[...us].sort((a,b)=>a.rad-b.rad).forEach((u,i)=>{let x=c.x+(i%col-(col-1)/2)*sp,y=c.y+((i/col|0)-(Math.ceil(us.length/col)-1)/2)*sp;if(!inb(tOf(x),tOf(y))||!pass(o,idx(tOf(x),tOf(y)))){x=c.x;y=c.y}setOrder(u,{t:c.t,x,y})});break}
    case'attack':if(t)us.forEach(u=>setOrder(u,{t:'attack',id:t.id}));break;
    case'gather':if(t)us.forEach(u=>{if(DEFS[u.type].gather)gatherOrder(u,t);else setOrder(u,{t:'move',x:t.x,y:t.y})});break;
    case'build':if(t)us.forEach(u=>{if(DEFS[u.type].builds)setOrder(u,{t:'build',id:t.id})});break;
    case'stop':us.forEach(u=>setOrder(u,null));break;
    case'place':{const d=BUILDINGS[c.type];if(!unlocked(p,d)||!us.some(u=>DEFS[u.type].builds))return'Not available';if(!canPay(p,d.cost))return short(p,d.cost);let size=null,x=c.x,y=c.y;if((o===0||NET.role==='host')&&UI.fog&&inb(x,y)&&!G.vis[o][idx(x,y)])return'Explore this area first';
      if(c.type==='bridge'){size=bridgeAt(x,y);if(!size)return'No crossing here. Point at a narrow stretch of river';x=size.x;y=size.y}
      else if(!canPlace(c.type,x,y,o))return d.nearWater?'A dam must touch the river':'Cannot build there';
      if(c.type==='gate'){const w=ent(G.occ[idx(x,y)]);if(w)remove(w)}
      pay(p,d.cost);const e=addStatic('building',c.type,o,x,y,false,size);us.forEach(u=>{if(DEFS[u.type].builds&&(!c.more||!u.order||u.order.t!=='build'))setOrder(u,{t:'build',id:e.id})});break}
    case'train':{const d=UNITS[c.type];if(!mine||!(DEFS[b.type].trains||[]).includes(c.type)||!unlocked(p,d))return'Not available';if(d.power&&!p.power)return'Needs a running power plant';if(b.queue.length>=6)return'Queue is full';if(!canPay(p,d.cost))return short(p,d.cost);const q=popOf(o);if(q.n+d.pop>q.cap)return q.cap>=RULES.popMax?'Population limit reached':'Build more houses';
      pay(p,d.cost);b.queue.push({type:c.type,t:0});break}
    case'cancel':if(b&&b.owner===o&&b.queue[c.i]){pay(p,DEFS[b.queue[c.i].type].cost,-1);b.queue.splice(c.i,1)}break;
    case'rally':if(b&&b.owner===o)b.rally={x:c.x,y:c.y,target:c.target,res:t&&DEFS[t.type].res};break;
    case'research':{const k=TECHS[c.id];if(p.research)return'Already researching';if(techState(p,c.id)!=='open')return'Not available';if(!canPay(p,k.cost))return short(p,k.cost);pay(p,k.cost);if(!k.time)gain(p,c.id);else p.research={id:c.id,t:0};break}
    case'cancelResearch':if(p.research){pay(p,TECHS[p.research.id].cost,-1);p.research=null}break;
    case'trade':{if(!own(o,e=>e.type==='market'&&e.done).length)return'Build a Market first';const g=price(c.res,c.buy);if(c.buy){if(p.res.gold<g)return'Not enough gold';p.res.gold-=g;p.res[c.res]+=TRADE.lot;G.market[c.res]*=TRADE.up}else{if(p.res[c.res]<TRADE.lot)return'Need 50 '+RESOURCES[c.res].name.toLowerCase()+' to sell';p.res[c.res]-=TRADE.lot;p.res.gold+=g;G.market[c.res]*=TRADE.down}break}
    case'contain':if(!mine||!b.leaking)return'Not leaking';if(!canPay(p,LEAK.contain))return short(p,LEAK.contain);pay(p,LEAK.contain);b.leaking=false;b.safe=true;{const z=G.zones.find(z=>z.src===b.id);if(z)z.fade=.35}break;
    case'shutdown':if(!mine||b.off)return'Not available';b.off=true;b.leaking=false;{const z=G.zones.find(z=>z.src===b.id);if(z)z.fade=.12}break;
    case'militia':{if(p.militia)return'You already called the militia this match';if(!mine||!DEFS[b.type].vital)return'Not available';if(!canPay(p,MILITIA.cost))return short(p,MILITIA.cost);pay(p,MILITIA.cost);p.militia=true;
      /* they appear in the ring around the Town Center and charge the nearest enemy in sight */
      const at=[];for(let r=1;r<4;r++)for(let j=-r;j<b.h+r;j++)for(let i=-r;i<b.w+r;i++){const X=b.tx+i,Y=b.ty+j;if((i===-r||j===-r||i===b.w+r-1||j===b.h+r-1)&&inb(X,Y)&&pass(o,idx(X,Y)))at.push([(X+.5)*TILE,(Y+.5)*TILE,r])}
      const foe=nearest(b,G.U,u=>u.owner===1-o&&isMil(u)&&ent(u.id)&&canSee(o,u),30*TILE);if(foe)at.sort((p,q)=>Math.hypot(p[0]-foe.x,p[1]-foe.y)-Math.hypot(q[0]-foe.x,q[1]-foe.y));else at.sort((p,q)=>p[2]-q[2]||q[1]-p[1]);const ids=[];
      for(let k=0;k<MILITIA.count;k++){const s=at[k%Math.max(1,at.length)]||[b.x,b.y+60],u=addUnit('militiaman',o,s[0],s[1]);u.vet=1+MILITIA.perAge*p.age;u.hp=u.max=u.max*u.vet;ids.push(u.id);G.fx.push({k:'puff',x:u.x,y:u.y,vx:0,vy:-8,g:1,t:.8,T:.8,c:'#f6e9c8'})}
      p.made+=MILITIA.count;if(foe)command(o,{t:'amove',ids,x:foe.x,y:foe.y});tell(o,'The militia has answered your call!','horn');if(canSee(1-o,b))tell(1-o,'Red called its militia!','horn');break}
    case'demolish':if(b&&b.owner===o&&(b.kind==='unit'||b.kind==='building')&&!DEFS[b.type].vital)destroy(b,null);break}
  UI.sig='';return null}
