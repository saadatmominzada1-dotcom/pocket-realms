/* ===== 3. THE MATCH: pure rules. It never draws or plays a sound, it only leaves notes in G.ev =====
   side 0 is at the bottom, side 1 at the top */
let G=null;const DT=.05,rnd=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const note=(k,x,y,s,d)=>G.ev.push([k,Math.round(x*20)/20,Math.round(y*20)/20,s,d]);
function newMatch(level){const deal=()=>{const d=DECK.slice();for(let i=d.length;i--;){const j=rnd()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}while(CARDS[d[0]].cost+CARDS[d[1]].cost>9||d.slice(0,4).every(k=>CARDS[k].spell||CARDS[k].cost>4))d.push(d.shift());return{clout:RULES.start,hand:d.slice(0,4),queue:d.slice(4),hype:0,wild:0,crowns:0}};
  G={t:0,id:1,units:[],shots:[],ev:[],freeze:0,p:[deal(),deal()],over:null,extra:false,ai:level?{lv:LEVELS[level],wait:2.5}:null};
  for(const s of[0,1]){for(const x of BRIDGES)tower('guard',s,x,s?5.4:22.6);tower('boss',s,9,s?2.2:25.8)}}
function tower(k,s,x,y){const D=TOWERS[k];G.units.push({id:G.id++,tower:k,k,s,x,y,hp:D.hp,max:D.hp,cool:0,awake:k==='guard'})}
const isBoss=u=>u.tower==='boss',foe=(a,b)=>a.s!==b.s&&!b.dead,mine=(s,t)=>G.units.filter(u=>u.s===s&&!u.dead&&(t===undefined||!!u.tower===t));
const cloutRate=()=>G.t>=RULES.end?3:G.t>=RULES.double?2:1;
/* where may side s put a fighter? own half, plus the lane of a fallen enemy tower */
function canDrop(s,k,x,y){if(CARDS[k].spell)return x>=0&&x<=AW&&y>=0&&y<=AH;if(s){x=AW-x;y=AH-y}if(x<.4||x>AW-.4||y>AH-.6)return false;if(y>=RIVER[1]+.4)return true;const left=x<AW/2,open=!G.units.some(u=>u.s!==s&&u.k==='guard'&&!u.dead&&((s?AW-u.x:u.x)<AW/2)===left);return open&&y>8.6&&(y<RIVER[0]-.3)}
function play(s,i,x,y){const p=G.p[s],k=p.hand[i],c=CARDS[k];if(G.over||!c||p.clout<c.cost||!isFinite(x)||!isFinite(y)||!canDrop(s,k,x,y))return false;
  p.clout-=c.cost;p.hand[i]=p.queue.shift();p.queue.push(k);hype(s,RULES.hypeCard);note('card',x,y,s,k);
  if(c.unit){for(const t of G.units)if(t.tower&&!t.dead){const r=TOWERS[t.k].size+.5,d=Math.hypot(x-t.x,y-t.y);if(d<r){x=t.x+((x-t.x)/(d||1)||1)*r;y=t.y+((y-t.y)/(d||1))*r}}spawn(c.unit,s,x,y,.8)}
  else if(c.spell==='wifi'){G.freeze=c.time;note('wifi',9,14,s)}
  else G.shots.push({k:'leak',s,x,y,sx:x,sy:y,wait:.7,life:.7});return true}
function spawn(k,s,x,y,dep){const D=UNITS[k],p=G.p[s],u={id:G.id++,k,s,x:clamp(x,.5,AW-.5),y:clamp(y,.5,AH-.5),hp:D.hp,max:D.hp,cool:.35,dep,stun:0,slow:0,atk:0,rage:0,lives:D.lives||0,charm:D.charm?2:0,flex:D.flex||0,buff:p.wild>0?1.3:1,home:s,taken:0,face:s?-1:1,said:G.t-3.4};G.units.push(u);return u}
function hype(s,n){const p=G.p[s];if(p.wild>0)return;p.hype=Math.min(100,p.hype+n);if(p.hype>=100){p.hype=0;p.wild=RULES.wild;for(const u of mine(s,false))u.buff=1.3;note('wild',9,s?6:22,s)}}
function hurt(t,d,s){if(t.dead||G.over)return;t.hp-=d;t.hit=.12;if(t.tower)t.awake=true;if(t.hp>0)return;
  if(t.lives>0){t.lives--;t.hp=t.max=Math.round(UNITS[t.k].hp*(t.lives?.8:.6));t.dep=1;t.stun=0;note('revive',t.x,t.y,t.s);return}
  t.dead=true;hype(s,t.tower?RULES.hypeTower:RULES.hypeKill);if(!t.tower){note('die',t.x,t.y,t.s,t.k);const n=UNITS[t.k].split;if(n)for(let i=0;i<n;i++)spawn('raccoon',t.s,t.x+(i-1)*.7,t.y+(i%2?.4:-.2),.25);return}
  const p=G.p[1-t.s];note('fall',t.x,t.y,t.s,t.k);for(const b of G.units)if(isBoss(b)&&b.s===t.s)b.awake=true;if(isBoss(t)){p.crowns=3;end(1-t.s)}else{p.crowns++;if(G.extra)end(1-t.s)}}
function end(s){if(!G.over){G.over={win:s};note('end',9,14,s)}}
function push(u,x,y,f){if(u.tower||u.dead)return;f/=UNITS[u.k].size*1.8;const d=Math.hypot(u.x-x,u.y-y)||1;u.kx=(u.kx||0)+(u.x-x)/d*f;u.ky=(u.ky||0)+(u.y-y)/d*f}
function pick(u,D){let best=null,bd=1e9;if(D.sight)for(const e of G.units)if(!e.tower&&foe(u,e)&&!(e.dep>0)){const d=dist(u,e);if(d<D.sight&&d<bd){bd=d;best=e}}if(best)return best;
  for(const e of G.units)if(e.tower&&foe(u,e)){const d=dist(u,e)+(isBoss(e)?1.5:0);if(d<bd){bd=d;best=e}}return best}
/* walk toward a point, crossing the river only on a bridge */
function walk(u,x,y,v){const up=u.y>=RIVER[1]-.05,down=u.y<=RIVER[0]+.05,cross=(u.y>14)!==(y>14)||!up&&!down;if(cross){const b=BRIDGES.reduce((a,c)=>Math.abs(c-u.x)+Math.abs(c-x)*.35<Math.abs(a-u.x)+Math.abs(a-x)*.35?c:a),on=Math.abs(u.x-b)<BW2*.7;if((up||down)&&!on){x=b;y=up?RIVER[1]+.15:RIVER[0]-.15;if(Math.abs(u.y-y)<.3)y=u.y}else{const goUp=y<14;x=clamp(u.x,b-BW2*.7,b+BW2*.7);y=goUp?RIVER[0]-.6:RIVER[1]+.6}}
  const d=Math.hypot(x-u.x,y-u.y);if(d<.01)return;const m=Math.min(d,v);u.x+=(x-u.x)/d*m;u.y+=(y-u.y)/d*m;if(Math.abs(x-u.x)>.3)u.face=x>u.x?1:-1;u.moving=true}
function strike(u,t,D){const p=u.buff*(1+u.rage*.09),d=D.dmg*p;u.atk=.45;if(Math.abs(t.x-u.x)>.3)u.face=t.x>u.x?1:-1;
  if(D.beam){const a=Math.atan2(t.y-u.y,t.x-u.x);note('beam',u.x,u.y,u.s,[Math.round(a*100)/100,u.id]);for(const e of G.units)if(foe(u,e)&&!(e.dep>0)){const q=Math.atan2(e.y-u.y,e.x-u.x);let g=Math.abs(q-a);if(g>Math.PI)g=2*Math.PI-g;if(dist(u,e)<D.range+1&&g<.42){hurt(e,d,u.s);if(!e.tower)e.stun=Math.max(e.stun,D.beam)}}}
  else if(D.charm&&u.charm<=0&&!t.tower&&!t.taken){u.charm=D.charm;t.home=t.s;t.s=u.s;t.taken=D.charmFor;t.stun=.4;note('charm',t.x,t.y,u.s,t.id)}
  else if(D.shot){G.shots.push({k:D.shot,s:u.s,x:u.x,y:u.y-.6,to:t.id,d,splash:D.splash,slow:D.slow});note('shoot',u.x,u.y,u.s,D.shot);if(D.heal){const h=mine(u.s,false).filter(e=>e!==u&&e.hp<e.max&&dist(e,u)<5.5).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||(u.hp<u.max?u:null);if(h){h.hp=Math.min(h.max,h.hp+D.heal*u.buff);note('heal',h.x,h.y,u.s)}}}
  else{hurt(t,d,u.s);note('hit',t.x,t.y,u.s,u.k);if(D.rage&&u.rage<10&&++u.rage===5){u.said=G.t+6;note('rage',u.x,u.y,u.s,u.id)}}
  if(G.t-u.said>6){u.said=G.t+rnd()*3;note('shout',u.x,u.y,u.s,[u.k,u.id])}}
function step(){if(!G||G.over)return;G.t+=DT;const g=G;
  for(let s=0;s<2;s++){const p=g.p[s];p.clout=Math.min(RULES.max,p.clout+DT/RULES.regen*cloutRate()*(s&&g.ai?g.ai.lv.regen:1));if(p.wild>0){p.wild-=DT;if(p.wild<=0)for(const u of mine(s,false))u.buff=1}else p.hype=Math.max(0,p.hype-RULES.hypeFade*DT)}
  if(g.ai)think();
  if(g.freeze>0){g.freeze-=DT;if(g.freeze<=0)note('online',9,14,0)}
  else{
  for(const u of g.units){if(u.dead)continue;if(u.hit>0)u.hit-=DT;if(u.tower){const T=TOWERS[u.k];u.cool-=DT;if(u.awake&&u.cool<=0){let b=null,bd=T.range+.4;for(const e of g.units)if(!e.tower&&foe(u,e)&&!(e.dep>0)){const d=dist(u,e);if(d<bd){bd=d;b=e}}if(b){u.cool=T.every;u.atk=.25;g.shots.push({k:'rock',s:u.s,x:u.x,y:u.y-1.6,to:b.id,d:T.dmg});note('shoot',u.x,u.y,u.s,'rock')}}if(u.atk>0)u.atk-=DT;continue}
    const D=UNITS[u.k];u.moving=false;if(u.kx||u.ky){u.x+=u.kx*DT*6;u.y+=u.ky*DT*6;u.kx*=.72;u.ky*=.72;if(Math.abs(u.kx)+Math.abs(u.ky)<.02)u.kx=u.ky=0}
    if(u.taken>0&&(u.taken-=DT)<=0){u.taken=0;u.s=u.home;note('back',u.x,u.y,u.s)}
    if(u.dep>0){u.dep-=DT;if(u.dep<=0&&D.honk&&!u.honked){u.honked=1;note('honk',u.x,u.y,u.s);for(const e of g.units)if(foe(u,e)&&!e.tower&&dist(u,e)<D.honk){push(e,u.x,u.y,1.3);e.stun=Math.max(e.stun,.35)}}continue}
    if(u.atk>0)u.atk-=DT;if(u.slow>0)u.slow-=DT;if(u.charm>0)u.charm-=DT;if(u.stun>0){u.stun-=DT;continue}const sl=u.slow>0?.6:1;u.cool-=DT*sl;
    if(D.flex&&(u.flex-=DT)<=0){u.flex=D.flex;u.stun=.8;u.atk=.8;u.hp=Math.min(u.max,u.hp+70);note('flex',u.x,u.y,u.s,[u.k,u.id]);for(const e of g.units)if(foe(u,e)&&!e.tower&&dist(u,e)<2.6){push(e,u.x,u.y,1.6);hurt(e,30,u.s)}continue}
    const t=pick(u,D);if(!t)continue;const reach=D.range+(t.tower?TOWERS[t.k].size:UNITS[t.k].size)*.8;if(dist(u,t)<=reach){if(u.cool<=0){u.cool=D.every;strike(u,t,D)}}else if(u.atk<=.1)walk(u,t.x,t.y,D.speed*sl*(u.buff>1?1.15:1)*DT)}
  /* nobody stands inside anybody, or in the river */
  const A=g.units.filter(u=>!u.dead&&!u.tower);for(let i=0;i<A.length;i++){const a=A[i],ra=UNITS[a.k].size;for(let j=i+1;j<A.length;j++){const b=A[j],r=(ra+UNITS[b.k].size)*.8,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<r){const f=(r-d)*.25,nx=d?dx/d:rnd()-.5,ny=d?dy/d:rnd()-.5;a.x-=nx*f;a.y-=ny*f;b.x+=nx*f;b.y+=ny*f}}
    for(const t of g.units)if(t.tower&&!t.dead){const r=TOWERS[t.k].size*.72+ra*.5,dx=a.x-t.x,dy=a.y-t.y,d=Math.hypot(dx,dy)||.01;if(d<r){a.x=t.x+dx/d*r+(Math.abs(dx)<.1?.03:0);a.y=t.y+dy/d*r}}
    a.x=clamp(a.x,.5,AW-.5);a.y=clamp(a.y,.6,AH-.4);if(a.y>RIVER[0]&&a.y<RIVER[1]){const b=Math.abs(a.x-BRIDGES[0])<Math.abs(a.x-BRIDGES[1])?BRIDGES[0]:BRIDGES[1];if(Math.abs(a.x-b)>BW2){if(Math.abs(a.x-b)<BW2+.8)a.x=b+Math.sign(a.x-b)*BW2;else a.y=a.y<14?RIVER[0]:RIVER[1]}}}
  for(const q of g.shots){if(q.k==='leak'){if((q.wait-=DT)<=0){q.done=1;note('leak',q.x,q.y,q.s);const c=CARDS.leak;for(const e of g.units)if(e.s!==q.s&&!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<c.radius+(e.tower?1:0)){hurt(e,e.tower?c.dmg*.35:c.dmg,q.s);if(!e.tower&&!e.dead)e.stun=Math.max(e.stun,.4)}}continue}
    const t=g.units.find(u=>u.id===q.to);if(!t||t.dead){q.done=1;continue}const y=t.y-(t.tower?1:.6),d=Math.hypot(t.x-q.x,y-q.y),v=11*DT;if(d<=v){q.done=1;if(q.splash){for(const e of g.units)if(e.s!==q.s&&!e.dead&&dist(e,t)<q.splash+(e.tower?.8:0)){hurt(e,q.d,q.s);if(!e.tower)e.slow=q.slow}note('splat',t.x,t.y,q.s)}else if(t.s!==q.s){hurt(t,q.d,q.s);note('pop',t.x,y,q.s,q.k)}}else{q.x+=(t.x-q.x)/d*v;q.y+=(y-q.y)/d*v}}
  g.shots=g.shots.filter(q=>!q.done);g.units=g.units.filter(u=>!u.dead)}
  if(g.t>=RULES.end&&!g.extra&&!g.over){if(g.p[0].crowns!==g.p[1].crowns)end(g.p[0].crowns>g.p[1].crowns?0:1);else{g.extra=true;note('extra',9,14,0)}}
  if(g.t>=RULES.over&&!g.over){const low=s=>Math.min(...mine(s,true).map(u=>u.hp/u.max)),a=low(0),b=low(1);end(Math.abs(a-b)<.001?-1:a>b?0:1)}}
/* ---- the computer opponent plays side s by the same rules: it only sees the arena and its own hand ---- */
function think(s=1,A=G.ai){if((A.wait-=DT)>0||G.freeze>0)return;A.wait=A.lv.think*(.7+rnd()*.7);const p=G.p[s],Y=y=>s?y:AH-y,wit=rnd()<A.lv.wit,them=mine(1-s,false).filter(u=>!(u.taken>0)),ours=mine(s,false),can=k=>{const i=p.hand.indexOf(k);return i>=0&&p.clout>=CARDS[k].cost?i:-1},go=(k,x,y)=>{const i=can(k);return i>=0&&play(s,i,clamp(x,.8,AW-.8),clamp(y,.8,AH-.8))};
  const threat=them.filter(u=>s?u.y<13.5:u.y>14.5).sort((a,b)=>s?a.y-b.y:b.y-a.y),clump=(r,list)=>{let best=null,n=0;for(const a of list){const l=list.filter(b=>dist(a,b)<r),v=l.reduce((q,u)=>q+Math.min(u.hp,215),0);if(v>n){n=v;best=[a.x,a.y,l.length]}}return best&&[...best,n]};
  if(wit){const c=clump(2.3,them);if(c&&(c[2]>=3||c[3]>420)&&go('leak',c[0],c[1]+(s?.6:-.6)))return}
  if(threat.length){const t=threat[0],near=ours.filter(u=>dist(u,t)<4).length;if(wit&&threat.length>2&&near===0&&p.clout<4&&go('wifi',9,14))return;if(near<threat.length+(t.k==='gymbro'?1:0)){const big=UNITS[t.k].hp>1200,order=wit?(big?['rasputin','napoleon','raccoons','cleopatra','supermom','goose','baldguy']:threat.length>2?['baldguy','supermom','raccoons','napoleon','rasputin','cleopatra','goose']:t.k==='goose'||t.k==='raccoon'?['raccoons','goose','supermom','napoleon','baldguy','rasputin','cleopatra']:['cleopatra','raccoons','napoleon','baldguy','supermom','rasputin','goose','gymbro']):p.hand.slice().sort(()=>rnd()-.5);
      for(const k of order){if(!CARDS[k]||CARDS[k].spell||can(k)<0)continue;const far=UNITS[k].range>3,y=clamp(Y(s?t.y:AH-t.y),0,28);const py=s?Math.min(12.4,Math.max(1.5,t.y-(far?3.5:.8))):Math.max(15.6,Math.min(26.5,t.y+(far?3.5:.8)));if(go(k,t.x+(rnd()-.5),py))return}}}
  const bank=G.t>RULES.double?6.5:8.2,push=ours.filter(u=>s?u.y>8:u.y<20);if(p.clout<(push.length&&wit?5:bank)&&!(p.clout>=9.5))return;
  let lane=BRIDGES[rnd()*2|0];const weak=mine(1-s,true).filter(u=>u.k==='guard').sort((a,b)=>a.hp-b.hp)[0];if(wit&&weak&&weak.hp<TOWERS.guard.hp*.85)lane=weak.x;if(push.length&&wit)lane=Math.abs(push[0].x-BRIDGES[0])<Math.abs(push[0].x-BRIDGES[1])?BRIDGES[0]:BRIDGES[1];
  const list=(push.length?['supermom','baldguy','cleopatra','napoleon','raccoons','goose','rasputin','gymbro']:['gymbro','rasputin','napoleon','raccoons','cleopatra','supermom','baldguy','goose']);if(!wit)list.sort(()=>rnd()-.5);
  for(const k of list)if(can(k)>=0){const back=!push.length&&(k==='gymbro'||k==='rasputin')&&G.t<RULES.double;if(go(k,lane+(rnd()-.5)*1.2,Y(back?3.4+rnd()*2:UNITS[k].range>3?10:11.8)))return}
  if(p.clout>=9.5){const w=mine(1-s,true)[0];if(w)go('leak',w.x,w.y)}}
