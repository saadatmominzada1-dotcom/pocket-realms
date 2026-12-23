/* ===== 14. ONLINE MATCHES =====
   The player who sends the invite is the host: only their device runs the simulation. The guest's
   device sends orders, and gets a stream of changes back, about ten times a second. The host sends
   everything with the sides swapped, so each player sees themself as blue and plays as player 0.
   Devices link directly (WebRTC). A free public PeerJS server only introduces them to each other. */
const SIGNAL=window.POCKET_SIGNAL||'wss://0.peerjs.com/peerjs',ICE=window.POCKET_ICE||[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
const TI=Object.keys(DEFS),TX=Object.fromEntries(TI.map((k,i)=>[k,i])),RI=Object.keys(RESOURCES),OI=['','move','amove','attack','gather','build'],VER=String(JSON.stringify([DEFS,TECHS,MAPS]).length);
const code5=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b%31]).join('');
const hostId=c=>'pocketrealms-'+c;

/* ---- introductions ---- */
function signal(id,onMsg,onState){const S={open:false,dead:false},token=code5()+code5();let ws,hb,tries=0;
  const go=()=>{if(S.dead)return;try{ws=new WebSocket(`${SIGNAL}?key=peerjs&id=${encodeURIComponent(id)}&token=${token}&version=1.5.4`)}catch(e){onState('fail');return}
    ws.onopen=()=>{clearInterval(hb);hb=setInterval(()=>{if(ws.readyState===1)ws.send('{"type":"HEARTBEAT"}')},5000);if(tries)S.up()};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.type==='OPEN')S.up();else if(m.type==='ID-TAKEN'){S.dead=true;onState('taken')}else if(m.type==='ERROR')onState('fail');else onMsg(m)};
    ws.onclose=()=>{clearInterval(hb);S.open=false;if(S.dead)return;if(++tries>8)onState('fail');else setTimeout(go,Math.min(8000,700*tries))}};
  S.up=()=>{if(!S.open){S.open=true;tries=0;onState('open')}};S.send=(type,dst,payload)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({type,dst,payload}))};S.close=()=>{S.dead=true;clearInterval(hb);try{ws.close()}catch(e){}};go();return S}

/* ---- one direct link to the other device ---- */
/* the matchmaking server only relays messages that carry the same fields the PeerJS library sends */
function link(sig,other,initiator,onOpen,onData,cid){cid=cid||'dc_'+code5().toLowerCase()+code5().toLowerCase();const L={other,cid,open:false,last:performance.now(),closed:false},pc=new RTCPeerConnection({iceServers:ICE}),wait=[];let ready=false,buf='';L.pc=pc;
  const chan=c=>{L.ch=c;c.onopen=()=>{L.open=true;L.last=performance.now();onOpen(L)};c.onclose=()=>{L.open=false};c.onmessage=e=>{L.last=performance.now();const s=String(e.data);buf+=s.slice(1);if(buf.length>4e6)buf='';if(s[0]==='1'){let m=null;try{m=JSON.parse(buf)}catch(x){}buf='';if(m&&!L.closed)onData(m,L)}}};
  pc.onicecandidate=e=>{if(e.candidate)sig.send('CANDIDATE',other,{candidate:e.candidate,type:'data',connectionId:cid})};pc.ondatachannel=e=>chan(e.channel);
  const drain=async()=>{ready=true;for(const c of wait.splice(0))try{await pc.addIceCandidate(c)}catch(e){}};
  L.signal=async m=>{try{if(m.type==='OFFER'){await pc.setRemoteDescription(m.payload.sdp);await drain();await pc.setLocalDescription(await pc.createAnswer());sig.send('ANSWER',other,{sdp:pc.localDescription,type:'data',connectionId:cid})}else if(m.type==='ANSWER'){await pc.setRemoteDescription(m.payload.sdp);await drain()}else if(m.type==='CANDIDATE'&&m.payload.candidate){if(ready)await pc.addIceCandidate(m.payload.candidate);else wait.push(m.payload.candidate)}}catch(e){}};
  L.send=o=>{if(!L.open||L.ch.readyState!=='open')return false;const s=JSON.stringify(o);for(let i=0;i<s.length||!i;i+=15000)L.ch.send((i+15000>=s.length?'1':'0')+s.slice(i,i+15000));return true};
  L.busy=()=>L.ch&&L.ch.bufferedAmount>4e5;L.close=()=>{L.closed=true;L.open=false;try{pc.close()}catch(e){}};
  if(initiator){chan(pc.createDataChannel('game',{ordered:true}));(async()=>{await pc.setLocalDescription(await pc.createOffer());sig.send('OFFER',other,{sdp:pc.localDescription,type:'data',connectionId:cid,label:cid,reliable:true,serialization:'binary'})})()}return L}

/* ---- packing the world ---- */
const swp=o=>o===0?1:o===1?0:o;
function pack(e){if(e.kind==='unit'){const D=DEFS[e.type],o=e.order;return[0,e.id,TX[e.type],swp(e.owner),Math.round(e.x*2)/2,Math.round(e.y*2)/2,Math.ceil(e.hp),Math.round(e.max),e.anim|(e.face<<2)|(e.swing>0?8:0),e.carry|0,RI.indexOf(e.carryRes),RI.indexOf(e.lastRes),o?Math.max(0,OI.indexOf(o.t)):0,o&&o.id||0,D.covert?Math.ceil(Math.max(0,e.cool)):0,D.covert?Math.ceil(Math.max(0,e.reveal)):0]}
  if(e.kind==='building')return[1,e.id,TX[e.type],swp(e.owner),e.tx,e.ty,e.w,e.h,e.v,Math.ceil(e.hp),Math.round(e.max),Math.round(e.prog*50)/50,e.done?1:0,(e.off?1:0)|(e.leaking?2:0)|(e.safe?4:0)|(e.run?8:0)|(e.off_?16:0),DEFS[e.type].nuclear?(e.age||0)|0:0,e.queue.map(q=>TX[q.type]),e.queue[0]?Math.round(e.queue[0].t*50)/50:0,e.rally?[e.rally.x|0,e.rally.y|0]:0,Math.round((e.cap||0)*2)/2];
  if(e.kind==='node')return[2,e.id,TX[e.type],e.tx,e.ty,e.v,Math.ceil(e.amount/10)*10];return[3,e.id,TX[e.type],e.tx,e.ty,e.v]}
function unpack(a){const type=TI[a[2]],D=DEFS[type];if(!D)return;let e=ent(a[1]);
  if(a[0]===0){const[, id,,o,x,y,hp,max,f,carry,cr,lr,ot,oid,cool,rev]=a;if(!e){e={id,kind:'unit',type,owner:o,x,y,px:x,py:y,phase:rnd()*9,flash:0,swing:0,rad:D.rad,hid:!!D.covert};G.ents.set(id,e)}if(hp<e.hp)e.flash=.12;const sw=!!(f&8);
      if(sw&&!e.sw&&o===0&&(ot===4||ot===5)){const r=RI[lr];chip(e,ot===5?'#e6c48a':RC[r]);sfx(ot===5?'build':{food:'pick',wood:'chop',oil:'pick'}[r]||'mine',e)}
      Object.assign(e,{owner:o,x,y,hp,max,anim:f&3,face:f>>2&1,sw,swing:sw?.14:0,carry,carryRes:RI[cr]||null,lastRes:RI[lr]||null,order:ot?{t:OI[ot],id:oid}:null,cool,reveal:rev});return}
  if(a[0]===1){const[, id,,o,tx,ty,w,h,v,hp,max,prog,done,fl,age,q,qt,rally,cap]=a;const fresh=!e;if(fresh){e={id,kind:'building',type,tx,ty,w,h,x:(tx+w/2)*TILE,y:(ty+h/2)*TILE,flash:0};G.ents.set(id,e)}const flip=!fresh&&(e.owner!==o||e.done!==!!done);if(hp<e.hp)e.flash=.12;if(e.owner!==o)e.art=null;
    Object.assign(e,{owner:o,v,hp,max,prog,done:!!done,off:!!(fl&1),leaking:!!(fl&2),safe:!!(fl&4),run:!!(fl&8),off_:!!(fl&16),age,queue:q.map((k,i)=>({type:TI[k],t:i?0:qt})),rally:rally?{x:rally[0],y:rally[1]}:null,cap});if(fresh||flip){setBlock(e,true);UI.sig=''}if(fresh&&G.ground)pad(e);return}
  const[k,id,,tx,ty,v,am]=a;if(e){e.amount=am;return}e={id,kind:k===2?'node':'landmark',type,owner:-1,tx,ty,w:D.w||1,h:D.h||1,v,amount:am,max:D.amount||1,hp:1,done:true,flash:0,queue:[]};e.x=(tx+e.w/2)*TILE;e.y=(ty+e.h/2)*TILE;G.ents.set(id,e);setBlock(e,true)}
const packMe=p=>({a:p.age,T:[...p.techs],r:RI.map(r=>Math.floor(p.res[r])),R:p.research?[p.research.id,Math.round(p.research.t*100)/100]:0,w:p.power,M:p.militia?1:0,k:p.kills,u:p.made,g:Math.round(p.got)});
function unpackMe(d){const p=G.players[0],n=d.T.filter(k=>TECHS[k]);p.age=d.a;RI.forEach((r,i)=>p.res[r]=d.r[i]);if(n.length!==p.techs.size||n.some(k=>!p.techs.has(k))){p.techs=new Set(n);p.mods=n.flatMap(k=>TECHS[k].mods);p.fx=Object.assign({},...n.map(k=>TECHS[k].fx||{}));UI.sig=''}p.research=d.R&&TECHS[d.R[0]]?{id:d.R[0],t:d.R[1]}:null;p.power=d.w;p.militia=!!d.M;p.kills=d.k;p.made=d.u;p.got=d.g;if(!$('tech').hidden)techDraw()}
const packMon=()=>{const m=G.mon;return[m.on?1:0,swp(m.owner),m.contested?1:0,Math.round(m.held[1]*2)/2,Math.round(m.held[0]*2)/2]};
function unpackMon(a){const m=G.mon;m.on=!!a[0];m.owner=a[1];m.contested=!!a[2];m.held=[a[3],a[4]]}
function fullState(){let t='',c=1;for(let i=1;i<=G.terrain.length;i++)if(G.terrain[i]===G.terrain[i-1])c++;else{t+=G.terrain[i-1]+'x'+c+',';c=1}NET.was=new Map();const e=[...G.ents.values()].map(x=>{const a=pack(x);NET.was.set(x.id,JSON.stringify(a));return a});NET.pWas='';NET.gone=[];return{k:'init',map:Object.keys(MAPS).find(k=>MAPS[k]===G.map),fog:UI.fog,t:G.time,terrain:t,e,mon:G.mon.id,o:packMon(),live:NET.live,p:packMe(G.players[1])}}
function loadFull(d){let i=0;for(const s of d.terrain.split(',')){const[v,c]=s.split('x').map(Number);for(let k=0;k<c&&i<G.terrain.length;k++,i++){G.terrain[i]=v;if(v===1)G.block[i]=1;if(v===4)G.pave=true}}d.e.forEach(unpack);const m=ent(d.mon);G.mon={id:d.mon,x:m.x,y:m.y,owner:-1,held:[0,0],on:false};unpackMon(d.o);G.time=d.t;lists()}
function lists(){G.U=[];G.B=[];G.S=[];for(const e of G.ents.values()){if(e.kind==='unit')G.U.push(e);else{if(e.kind==='building')G.B.push(e);if(e.kind==='node'||e.type==='farm')G.S.push(e)}}}

/* ---- host ---- */
const cmdKinds=new Set(['move','amove','attack','gather','build','stop','place','train','cancel','rally','research','cancelResearch','trade','contain','shutdown','militia','demolish']);
function cleanCmd(c){if(!c||!cmdKinds.has(c.t))return null;const n=(v,hi)=>Number.isFinite(v)?Math.max(0,Math.min(hi,v)):0,o={t:c.t},W=Math.max(G.n,G.h)*TILE;if(Array.isArray(c.ids))o.ids=c.ids.slice(0,150).filter(Number.isInteger);if(Number.isInteger(c.target))o.target=c.target;o.x=n(c.x,W);o.y=n(c.y,W);if(c.t==='place'){o.x=Math.round(o.x);o.y=Math.round(o.y)}
  if(c.t==='research'){if(!Object.hasOwn(TECHS,c.id))return null;o.id=c.id}else if(Number.isInteger(c.id))o.id=c.id;if(c.t==='place'){if(!UNITS.villager.builds.includes(c.type))return null;o.type=c.type}if(c.t==='train'){if(!Object.hasOwn(UNITS,c.type))return null;o.type=c.type}if(c.t==='trade'){if(!Object.hasOwn(PRICES,c.res))return null;o.res=c.res;o.buy=!!c.buy}if(Number.isInteger(c.i))o.i=c.i;o.more=!!c.more;return o}
function hostData(m,L){if(NET.link!==L)return;
  if(m.k==='hi'){if(m.ver!==VER){L.send({k:'old'});return}if(!NET.role)hostStart();else L.send(fullState())}
  else if(m.k==='c'&&G&&!G.over){const c=cleanCmd(m.c);if(c&&(NET.live||c.t==='research')){const e=command(1,c);if(e)NET.ev.push(['m',e,'err',0])}}
  else if(m.k==='bye'&&NET.role)friendLeft()}
function hostStart(){NET.role='host';NET.live=false;NET.ev=[];NET.was=new Map();NET.gone=[];newGame({map:UI.map,pvp:true});openMatch();NET.link.send(fullState());NET.clock=performance.now();NET.snap=0;clearInterval(NET.iv);NET.iv=setInterval(hostStep,33)}
function hostStep(){if(NET.role!=='host'||!G)return;const now=performance.now(),dt=Math.min(1.5,(now-NET.clock)/1000);NET.clock=now;const L=NET.link,quiet=!L||!L.open||now-L.last>4500;
  if(!NET.live&&G.players.slice(0,2).every(p=>p.techs.has('growth')||p.techs.has('militia'))){NET.live=true;for(const v of[0,1])tell(v,'Both ready. Go!','age')}
  banner(quiet&&!G.over?'Waiting for your friend to reconnect...':NET.live||!$('tech').hidden?'':'Waiting for your friend to choose a focus...');
  if(NET.live&&!quiet&&!G.over){acc+=dt;while(acc>=1/TPS){tick();acc-=1/TPS}}
  if(now-NET.snap>95&&L&&L.open&&!L.busy()){NET.snap=now;const e=[],p=JSON.stringify(packMe(G.players[1])),s={k:'s',t:Math.round(G.time*100)/100,l:NET.live?1:0};for(const x of G.ents.values()){const a=pack(x),j=JSON.stringify(a);if(NET.was.get(x.id)!==j){NET.was.set(x.id,j);e.push(a)}}if(e.length)s.e=e;
    const r=[];for(const id of NET.was.keys())if(!G.ents.has(id)){NET.was.delete(id);r.push([id,NET.dead.has(id)?1:0])}NET.dead.clear();if(r.length)s.r=r;if(NET.ev.length)s.v=NET.ev.splice(0);if(p!==NET.pWas){NET.pWas=p;s.p=JSON.parse(p)}s.o=packMon();if(G.zones.length||NET.hadZ)s.z=G.zones.map(z=>[z.x|0,z.y|0,Math.round(z.r*20)/20,z.src]);NET.hadZ=G.zones.length;s.m=Object.values(G.market).map(v=>Math.round(v*500)/500);NET.sn={};L.send(s)}}

/* ---- guest ---- */
function guestData(m,L){if(NET.link!==L)return;
  if(m.k==='full'){if(NET.sig)NET.sig.close();lobby('fail','That match already has two players.');return}
  if(m.k==='old'){lobby('fail','Your versions of the game do not match. Both of you should reload the page.');return}
  if(m.k==='init'){if(!Object.hasOwn(MAPS,m.map))return;const again=NET.role==='guest'&&G&&!G.over&&G.time>0;if(!NET.role){NET.fogWas=UI.fog}NET.role='guest';UI.fog=!!m.fog;const view=again?[cam.x,cam.y,cam.zoom]:null;newGame({map:m.map,net:m});unpackMe(m.p);NET.live=m.live;NET.at=performance.now();if(view){[cam.x,cam.y,cam.zoom]=view;resize()}openMatch(again);return}
  if(m.k==='bye'){friendLeft();return}
  if(m.k!=='s'||NET.role!=='guest'||!G)return;const now=performance.now(),al=NET.al();NET.gap=Math.max(60,Math.min(300,NET.gap*.8+(now-NET.at)*.2));NET.at=now;G.time=m.t;if(m.l&&!NET.live)UI.sig='';NET.live=!!m.l;
  for(const u of G.U){u.px+=(u.x-u.px)*al;u.py+=(u.y-u.py)*al}for(const u of G.U)u.settle=1;const at=new Map();for(const u of G.U)at.set(u.id,[u.px,u.py]);
  if(m.e)for(const a of m.e)unpack(a);for(const u of G.U){const p=at.get(u.id);if(Math.hypot(u.x-p[0],u.y-p[1])>90){u.px=u.x;u.py=u.y}}
  if(m.r)for(const[id,d]of m.r){const e=ent(id);if(e){if(d)burst(e);remove(e)}}
  if(m.p)unpackMe(m.p);if(m.o)unpackMon(m.o);if(m.z)G.zones=m.z.map(z=>({x:z[0],y:z[1],r:z[2],src:z[3],fade:0}));if(m.m)Object.keys(G.market).forEach((k,i)=>G.market[k]=m.m[i]);lists();if((NET.n=(NET.n+1)%2)===0)updateVision();if(m.v)m.v.forEach(happen)}
/* moments the host reports: messages, sounds, shots, explosions, the end */
function happen(v){switch(v[0]){case'm':if(v[1])say(String(v[1]));if(v[2])sfx(String(v[2]));if(v[3])G.ping={x:v[3][0],y:v[3][1],t:4};break;case's':sfx(String(v[1]),{x:v[2],y:v[3]});break;case'b':boom(v[1],v[2],Math.min(80,v[3]));break;
  case'j':{const[, k,x,y,tx,ty,T,arc,id,sm]=v;G.proj.push({k:['arrow','bullet','shell','missile'][k],x,y,sx:x,sy:y,tx,ty,t:0,T:Math.max(.05,T),arc,id,smart:sm});break}
  case'end':if(!G.over){G.over=true;Object.assign(G.players[0],{got:v[3],made:v[4],kills:v[5]});showEnd(!!v[1],String(v[2]))}break}}
function guestFrame(dt){if(NET.live)G.time+=dt;for(const u of G.U){u.phase+=dt;if(u.flash>0)u.flash-=dt;if(u.swing>0)u.swing-=dt}for(const b of G.B)if(b.flash>0)b.flash-=dt;NET.vt=(NET.vt||0)+dt;while(NET.vt>1/TPS){NET.vt-=1/TPS;visualTick(1/TPS)}
  const now=performance.now(),q=now-(NET.link?NET.link.last:0);banner(G.over?'':q>4500?'Connection lost. Reconnecting...':NET.live||!$('tech').hidden?'':'Waiting for your friend to choose a focus...');if(q>6500&&!G.over&&now-(NET.retry||0)>7000){NET.retry=now;guestDial()}
  if(now-(NET.beat||0)>1000&&NET.link){NET.beat=now;NET.link.send({k:'h'})}}
function guestDial(){if(NET.link)NET.link.close();if(!NET.sig||NET.sig.dead)return;NET.link=link(NET.sig,hostId(NET.code),true,L=>L.send({k:'hi',ver:VER}),guestData)}

/* ---- match flow and lobby ---- */
const banner=t=>{if(NET.ban!==t){NET.ban=t;$('big').textContent=t;$('big').classList.toggle('small',!!t)}};
function openMatch(again){for(const k of['menu','net','end','set'])$(k).hidden=true;document.body.classList.add('pvp');UI.paused=false;lastT=performance.now();acc=0;$('tech').hidden=true;UI.first=false;if(!G.players[0].techs.size){$('tech').hidden=true;tech(true,true)}}
function friendLeft(){if(!G||G.over)return;G.over=true;showEnd(true,'Your friend left the match.')}
function netStop(){if(NET.link){NET.link.send({k:'bye'});const L=NET.link;setTimeout(()=>L.close(),300)}if(NET.sig)NET.sig.close();clearInterval(NET.iv);clearTimeout(NET.to);if(NET.role==='guest'&&NET.fogWas!==undefined)UI.fog=NET.fogWas;Object.assign(NET,{role:null,link:null,sig:null,live:false,ev:[],fogWas:undefined});banner('');document.body.classList.remove('pvp');if(location.hash.startsWith('#join-'))history.replaceState(null,'',location.pathname+location.search)}
function toMenu(){netStop();if(G)G.over=true;for(const k of['tech','end','set','net'])$(k).hidden=true;UI.paused=true;$('menu').hidden=false;menu()}
function lobby(state,text){$('net').hidden=false;$('netT').textContent=state==='join'?'You have been challenged!':'Challenge a friend';$('netP').textContent=text;$('netLink').hidden=state!=='wait';$('netGo').hidden=state!=='join';$('netCode').hidden=state!=='wait'&&state!=='fail'}
function hostOpen(){audioInit();netStop();NET.code=code5();lobby('busy','Creating your invite link...');NET.sig=signal(hostId(NET.code),m=>{const from=m.src;if(!from||!m.payload)return;if(m.type==='OFFER'){const L=NET.link;if(L&&L.open&&L.other!==from&&performance.now()-L.last<6000){/* a third person: connect just long enough to say the match is full */const X=NET.spare=link(NET.sig,from,false,x=>{x.send({k:'full'});setTimeout(()=>x.close(),1500)},()=>{},m.payload.connectionId);X.signal(m);return}if(L)L.close();NET.link=link(NET.sig,from,false,()=>{},hostData,m.payload.connectionId);NET.link.signal(m)}else for(const L of[NET.link,NET.spare])if(L&&L.other===from&&L.cid===m.payload.connectionId)L.signal(m)},
  st=>{if(NET.role)return;if(st==='open'){const web=/^https?:/.test(location.protocol),u=location.origin+location.pathname+'#join-'+NET.code;$('netU').value=web?u:NET.code;$('netShare').hidden=!web||!navigator.share;lobby('wait',web?`Send this link to your friend. The match on ${MAPS[UI.map].name} starts as soon as they join. Keep this page open.`:'Your friend can join by opening the game and typing this code. Keep this page open.')}else if(st==='taken')hostOpen();else lobby('fail','Could not reach the matchmaking server. Check your internet connection and try again.')})}
function joinAsk(c){NET.code=c.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);lobby('join','A friend wants to play you in Pocket Realms. Join when you are ready.')}
function joinGo(){audioInit();const c=NET.code;netStopKeep();NET.code=c;lobby('busy','Connecting to your friend...');const me='pocketrealms-g-'+code5()+code5();
  NET.sig=signal(me,m=>{if(m.type==='EXPIRE'){if(!NET.role)lobby('fail','Your friend is not waiting any more. Ask them for a new link.');return}if(NET.link&&m.src===NET.link.other&&m.payload&&m.payload.connectionId===NET.link.cid)NET.link.signal(m)},st=>{if(st==='open'){if(!NET.role)guestDial()}else if(!NET.role)lobby('fail','Could not reach the matchmaking server. Check your internet connection and try again.')});
  clearTimeout(NET.to);NET.to=setTimeout(()=>{if(!NET.role&&!$('net').hidden)lobby('fail','Could not connect to your friend. Ask them to keep their page open. Some work and school networks block direct connections, so mobile data may help.')},20000)}
function netStopKeep(){if(NET.link)NET.link.close();if(NET.sig)NET.sig.close();NET.link=NET.sig=null}
$('challenge').onclick=hostOpen;$('netGo').onclick=joinGo;$('netX').onclick=toMenu;$('quit').onclick=toMenu;$('endLeave').onclick=toMenu;
$('netCopy').onclick=async()=>{const i=$('netU');try{await navigator.clipboard.writeText(i.value);$('netCopy').textContent='Copied'}catch(e){i.focus();i.select()}setTimeout(()=>$('netCopy').textContent='Copy',1800)};
$('netShare').onclick=()=>navigator.share({title:'Pocket Realms',text:'I challenge you to a match of Pocket Realms!',url:$('netU').value}).catch(()=>{});
$('netJ').onclick=()=>{const c=$('netC').value.trim().split('#join-').pop();if(c.length<4)return;NET.code=c.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);joinGo()};
/* Claude's own pages do not allow direct links between devices, so the button is only offered elsewhere */
$('challenge').hidden=!!window.claude||/claude/.test(location.hostname)||!window.RTCPeerConnection;
const hashJoin=()=>{const m=/^#join-([A-Za-z0-9]{4,8})$/.exec(location.hash);if(m&&!NET.role&&m[1].toUpperCase()!==NET.code)joinAsk(m[1])};addEventListener('hashchange',hashJoin);hashJoin();
addEventListener('pagehide',()=>{if(NET.role==='host'&&NET.link)NET.link.send({k:'bye'})});
