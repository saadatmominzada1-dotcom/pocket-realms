/* ===== 7. FRIEND MATCHES =====
   The player who sends the invite runs the match. The friend's device sends card plays and gets the
   whole arena back ten times a second, turned around so each player sees themself at the bottom in blue.
   Devices link directly (WebRTC). A free public PeerJS server only introduces them to each other. */
const SIGNAL=window.POCKET_SIGNAL||'wss://0.peerjs.com/peerjs',ICE=window.POCKET_ICE||[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
const code5=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b%31]).join(''),hostId=c=>'honkgame-'+c,VER='1.'+JSON.stringify([RULES,UNITS,TOWERS,CARDS]).length;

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

/* ---- the arena in a small message, seen from the other side ---- */
const r2=v=>Math.round(v*100)/100,TK=['guard','boss'];
function pack(){const g=G,p=g.p[1];return{k:'s',t:r2(g.t),f:r2(Math.max(0,g.freeze)),e:g.extra?1:0,o:g.over?[g.over.win<0?-1:1-g.over.win]:0,
  p:[[r2(p.clout),r2(p.hype),r2(Math.max(0,p.wild)),p.crowns,p.hand,p.queue[0]],[0,0,r2(Math.max(0,g.p[0].wild)),g.p[0].crowns]],
  u:g.units.map(u=>[u.id,u.tower?-1-TK.indexOf(u.tower):UK.indexOf(u.k),1-u.s,r2(AW-u.x),r2(AH-u.y),Math.ceil(u.hp),u.max,(u.moving?1:0)|(u.awake?2:0)|(u.hit>0?4:0)|(u.stun>0?8:0)|(u.slow>0?16:0)|(u.buff>1?32:0)|(u.taken>0?64:0)|(u.face<0?128:0),r2(Math.max(0,u.atk||0)),r2(Math.max(0,u.dep||0)),u.rage||0,u.lives||0]),
  q:g.shots.map(q=>[q.k,1-q.s,r2(AW-q.x),r2(AH-(q.k==='leak'?0:1.2)-q.y),q.wait||0]),v:NET.ev.splice(0).map(([k,X,Y,s,d])=>[k,AW-X,AH-Y,1-s,k==='beam'?[d[0]+Math.PI,d[1]]:d])}}
function unpack(m,now){const al=NET.al(now),old=new Map(G?G.units.map(u=>[u.id,u]):[]);NET.snap=now;const P=m.p[0];
  G={t:m.t,freeze:m.f,extra:!!m.e,over:m.o?{win:m.o[0]}:null,ev:[],p:[{clout:P[0],hype:P[1],wild:P[2],crowns:P[3],hand:P[4],queue:[],next:P[5]},{wild:m.p[1][2],crowns:m.p[1][3]}],
   units:m.u.map(a=>{const o=old.get(a[0]),T=a[1]<0?TK[-1-a[1]]:0,u={id:a[0],tower:T||undefined,k:T||UK[a[1]],s:a[2],x:a[3],y:a[4],hp:a[5],max:a[6],moving:a[7]&1,awake:!!(a[7]&2),hit:a[7]&4?.1:0,stun:a[7]&8?1:0,slow:a[7]&16?1:0,buff:a[7]&32?1.3:1,taken:a[7]&64?1:0,face:a[7]&128?1:-1,atk:a[8],dep:a[9],rage:a[10],lives:a[11]};if(o){u.px=o.px===undefined?o.x:o.px+(o.x-o.px)*al;u.py=o.py===undefined?o.y:o.py+(o.y-o.py)*al}return u}),
   shots:m.q.map(a=>({k:a[0],s:a[1],x:a[2],y:a[3],wait:a[4]}))};if(m.v.length)show(m.v)}
/* ---- match flow ---- */
const NET={link:null,sig:null,ev:[],code:'',snap:0,role:null,al:n=>clamp((n-NET.snap)/110,0,1),ok:()=>!!(NET.link&&NET.link.open&&performance.now()-NET.link.last<4000)};
function netStop(){if(NET.link){NET.link.send({k:'bye'});const L=NET.link;setTimeout(()=>L.close(),300)}if(NET.sig)NET.sig.close();clearInterval(NET.iv);clearTimeout(NET.to);Object.assign(NET,{link:null,sig:null,role:null,ev:[],spare:null});$('wait').hidden=true;if(location.hash.startsWith('#join-'))history.replaceState(null,'',location.pathname+location.search)}
function lobby(st,t){screen('net');$('nT').textContent=st==='join'?'You have been challenged!':'Play a friend';$('nP').textContent=t;$('nLink').hidden=st!=='wait';$('nGo').hidden=st!=='join';$('nCode').hidden=st!=='wait'&&st!=='fail'}
function gone(why){if(UI.on&&G&&!UI.over){G.over={win:0,gone:1,why}}else if(UI.on&&UI.over){$('again').hidden=true;$('eW').hidden=false;$('eW').textContent='Your friend has left.'}$('wait').hidden=true}
/* host */
function hostOpen(){audioInit();netStop();NET.code=code5();lobby('busy','Creating your invite link...');NET.sig=signal(hostId(NET.code),m=>{const from=m.src;if(!from||!m.payload)return;if(m.type==='OFFER'){const L=NET.link;if(L&&L.open&&L.other!==from&&performance.now()-L.last<5000){const X=NET.spare=link(NET.sig,from,false,q=>{q.send({k:'full'});setTimeout(()=>q.close(),1500)},()=>{},m.payload.connectionId);X.signal(m);return}if(L)L.close();NET.link=link(NET.sig,from,false,()=>{},hostData,m.payload.connectionId);NET.link.signal(m)}else for(const L of[NET.link,NET.spare])if(L&&L.other===from&&L.cid===m.payload.connectionId)L.signal(m)},
  st=>{if(NET.role)return;if(st==='open'){const web=/^https?:/.test(location.protocol);$('nU').value=web?location.origin+location.pathname+'#join-'+NET.code:NET.code;$('nShare').hidden=!web||!navigator.share;lobby('wait',web?'Send this link to a friend. The match starts as soon as they join, so keep this page open.':'Your friend can open the game and type this code. Keep this page open.')}else if(st==='taken')hostOpen();else lobby('fail','Could not reach the matchmaking server. Check your connection and try again.')})}
function hostGo(){newMatch();NET.ev=[];NET.role='host';NET.link.send({k:'go'});begin('host')}
function hostData(m,L){if(L!==NET.link||!m)return;if(m.k==='hi'){if(m.ver!==VER){L.send({k:'old'});lobby('fail','Your versions of the game do not match. Both of you should reload the page.');return}if(NET.role&&UI.on)L.send({k:'go',back:1});else hostGo();clearInterval(NET.iv);let gap=0;NET.iv=setInterval(()=>{const ok=NET.ok();if(UI.on&&!UI.over)$('wait').hidden=ok;if(ok){gap=0;if(G&&!NET.link.busy())NET.link.send(pack())}else if((gap+=.1)>25){clearInterval(NET.iv);gone('Your friend lost their connection.')}},100)}
  else if(m.k==='play'){const h=G&&G.p[1].hand;if(h&&Number.isInteger(m.i)&&h[m.i]===m.c)play(1,m.i,+m.x,+m.y)}else if(m.k==='emo')emote(1,m.i|0);else if(m.k==='bye'){clearInterval(NET.iv);gone('Your friend left. That counts as a win.')}}
/* guest */
function joinAsk(c){NET.code=c.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);lobby('join','A friend wants to fight you. Join when you are ready.')}
function joinGo(){audioInit();const c=NET.code;if(NET.link)NET.link.close();if(NET.sig)NET.sig.close();NET.link=NET.sig=null;NET.code=c;lobby('busy','Connecting to your friend...');
  NET.sig=signal('honkgame-g-'+code5()+code5(),m=>{if(m.type==='EXPIRE'){if(!NET.role)lobby('fail','Your friend is not waiting any more. Ask them for a new link.');return}if(NET.link&&m.src===NET.link.other&&m.payload&&m.payload.connectionId===NET.link.cid)NET.link.signal(m)},st=>{if(st==='open'){if(!NET.role)dial()}else if(!NET.role)lobby('fail','Could not reach the matchmaking server. Check your connection and try again.')});
  clearTimeout(NET.to);NET.to=setTimeout(()=>{if(!NET.role&&!$('net').hidden)lobby('fail','Could not connect to your friend. Ask them to keep their page open. Some work and school networks block this, so mobile data may help.')},20000)}
function dial(){if(NET.link)NET.link.close();if(!NET.sig||NET.sig.dead)return;NET.link=link(NET.sig,hostId(NET.code),true,L=>L.send({k:'hi',ver:VER}),guestData)}
function guestData(m,L){if(L!==NET.link||!m)return;if(m.k==='full'){NET.sig.close();lobby('fail','That match already has two players.')}else if(m.k==='old')lobby('fail','Your versions of the game do not match. Both of you should reload the page.');
  else if(m.k==='go'){const first=!NET.role;NET.role='guest';if(!m.back||first){G=null;NET.wantGo=1}if(first){clearInterval(NET.iv);let gap=0,re=0;NET.iv=setInterval(()=>{const ok=NET.ok();if(UI.on&&!UI.over)$('wait').hidden=ok;if(ok){gap=re=0;if(G&&!G.over)G.t+=.25;NET.link.send({k:'hb'})}else{gap+=.25;if((re+=.25)>3.5){re=0;dial()}if(gap>25){clearInterval(NET.iv);gone('The connection was lost.')}}},250)}}
  else if(m.k==='s'){unpack(m,performance.now());if(NET.wantGo){NET.wantGo=0;begin('guest')}}else if(m.k==='emo')emote(1,m.i|0);else if(m.k==='bye'){clearInterval(NET.iv);gone('Your friend left. That counts as a win.')}}
$('friend').onclick=hostOpen;$('nGo').onclick=joinGo;$('nX').onclick=toMenu;$('nCopy').onclick=async()=>{const i=$('nU');let ok=false;try{await navigator.clipboard.writeText(i.value);ok=true}catch(e){i.focus();i.select();try{ok=document.execCommand('copy')}catch(x){}}if(ok)$('nCopy').textContent='Copied';setTimeout(()=>$('nCopy').textContent='Copy',1800)};
$('nShare').onclick=()=>navigator.share({title:'Honk If You Lose',text:'I challenge you to a very serious battle.',url:$('nU').value}).catch(()=>{});$('nJ').onclick=()=>{const c=$('nC').value.trim().split('#join-').pop();if(c.length<4)return;NET.code=c.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);joinGo()};
$('friend').hidden=!window.RTCPeerConnection;addEventListener('pagehide',()=>{if(NET.role==='host'&&NET.link)NET.link.send({k:'bye'})});
rehearse();layout();options();screen('menu');wake();const hj=()=>{const m=/^#join-([A-Za-z0-9]{4,8})$/.exec(location.hash);if(m&&!NET.role&&m[1].toUpperCase()!==NET.code)joinAsk(m[1])};addEventListener('hashchange',hj);hj();requestAnimationFrame(frame);
