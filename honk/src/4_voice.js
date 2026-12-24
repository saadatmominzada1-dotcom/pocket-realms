/* ===== 4b. VOICES: a tiny throat, not a text reader =====
   Each line is a list of mouth shapes with timing and pitch, so characters can yell, slide, growl and wobble.
   Format: SOUND:milliseconds/pitch  (pitch in semitones above that character's normal voice) */
const VOW={AA:[730,1090,2440],AE:[680,1720,2410],AH:[620,1190,2390],AO:[570,840,2410],EH:[530,1840,2480],ER:[480,1300,1650],IH:[400,1950,2550],IY:[280,2280,3000],UH:[440,1020,2240],UW:[310,870,2240]},
 DIP={OW:['AO','UW'],EY:['EH','IY'],AY:['AA','IY'],AW:['AA','UW'],OY:['AO','IY']},
 SON={M:[260,1000,2200,.45],N:[260,1500,2500,.45],NG:[280,1950,2600,.45],L:[360,1050,2700,.6],R:[340,1120,1500,.7],W:[310,650,2200,.6],Y:[280,2200,3000,.6]},
 FRI={S:[6200,1800,.5,0],Z:[6000,1800,.3,.5],SH:[2900,1100,.6,0],F:[5200,4000,.22,0],TH:[5600,4000,.2,0],DH:[5000,4000,.1,.5],V:[4600,4000,.12,.55]},
 STO={P:[900,900,.7,0],T:[4300,1600,.8,0],K:[2000,700,.8,0],B:[700,900,.35,1],D:[3800,1600,.35,1],G:[1900,700,.35,1],CH:[3000,1100,.9,0,95],JH:[2700,1100,.55,1,70]};
const NOISE=.2;
function mouth(line,V,sr){const seg=[],R=V.rate||1;let last=VOW.AH,pit=V.start||0;
  for(const tok of line.trim().split(/\s+/)){const m=/^([A-Z_]+)(?::(\d+))?(?:\/(-?[\d.]+))?$/.exec(tok);if(!m)continue;const k=m[1],d=q=>(m[2]?+m[2]:q)/1000/R,p=m[3]===undefined?null:m[3]*.62,add=o=>seg.push({f:last,g:0,h:0,n:0,nf:3000,nb:1500,p:null,...o});
    if(k==='_')add({d:d(90)});else if(VOW[k]){last=VOW[k];add({d:d(125),f:last,g:1,h:.1,p})}else if(DIP[k]){const[a,b]=DIP[k],D=d(190);add({d:D*.55,f:VOW[a],g:1,h:.1});last=VOW[b];add({d:D*.45,f:last,g:.9,h:.1,p})}
    else if(SON[k]){const s=SON[k];last=s;add({d:d(75),f:s,g:s[3],p})}else if(k==='H')add({d:d(80),h:1,p});else if(FRI[k]){const s=FRI[k];add({d:d(95),n:s[2],nf:s[0],nb:s[1],g:s[3],p})}
    else if(STO[k]){const s=STO[k];add({d:.05/R,g:s[3]*.18});add({d:d(s[4]||22),n:s[2],nf:s[0],nb:s[1],g:s[3]*.5,h:s[3]?0:.5,p})}}
  let T=0;const pts=[[0,pit]];for(const s of seg){s.t=T;T+=s.d;if(s.p!==null)pts.push([T,s.p])}
  const N=Math.ceil((T+.06)*sr),out=new Float32Array(N),tr=V.tract||1,st=Array.from({length:5},()=>[0,0,0,0,0]),cof=(r,f,b)=>{f=Math.min(f,sr*.46);const e=Math.exp(-Math.PI*b/sr);r[2]=2*e*Math.cos(2*Math.PI*f/sr);r[3]=-e*e;r[4]=1-r[2]-r[3]},res=(r,x)=>{const y=r[4]*x+r[2]*r[0]+r[3]*r[1];r[1]=r[0];r[0]=y;return y};
  let i=0,pi=0,ph=0,g=0,h=0,n=0,F=[...seg[0].f].slice(0,3),nf=3000,nb=1500,jit=0,flip=1,px=0,py=0,prev=0;const kf=1-Math.exp(-1/(sr*.02)),ka=1-Math.exp(-1/(sr*.006));
  for(let j=0;j<N;j++){const t=j/sr;while(i<seg.length-1&&t>=seg[i+1].t)i++;const s=seg[i],end=t>T;g+=((end?0:s.g)-g)*ka;h+=((end?0:s.h)-h)*ka;n+=((end?0:s.n)-n)*ka;for(let q=0;q<3;q++)F[q]+=(s.f[q]-F[q])*kf;if(s.n){nf=s.nf;nb=s.nb}
    if(!(j%24)){while(pi<pts.length-2&&t>pts[pi+1][0])pi++;for(let q=0;q<3;q++)cof(st[q],F[q]*tr,[75,95,140][q]*(V.loose||1)*(1+g*.1));cof(st[3],3500*tr,260);cof(st[4],nf,nb)}
    const a=pts[pi],b=pts[Math.min(pts.length-1,pi+1)],u=b[0]>a[0]?clamp((t-a[0])/(b[0]-a[0]),0,1):1,semi=a[1]+(b[1]-a[1])*u*u*(3-2*u),vib=Math.sin(t*2*Math.PI*(V.vibr||5.6))*(V.vib||.25)*Math.min(1,Math.max(0,t-s.t-.08)*6),f0=V.hz*2**((semi+vib+jit)/12);
    ph+=f0/sr;if(ph>=1){ph-=1;flip=-flip;jit=(Math.random()-.5)*(V.rasp||0)*1.6}
    /* the vocal cords: open, snap shut, sometimes every other beat is weak, which makes a growl */
    const o=.62,w=ph<o?(ph<o*.68?.5-.5*Math.cos(Math.PI*ph/(o*.68)):Math.cos(Math.PI/2*(ph-o*.68)/(o*.32))):0,dw=(w-prev)*sr/f0*.12;prev=w;const no=Math.random()*2-1,grow=1-(V.rasp||0)*(flip>0?0:.62);
    let x=dw*grow*g+no*((V.breath||.05)*g*(.4+w)+h*.35);for(let q=0;q<4;q++)x=res(st[q],x);/* a yell is bright: tilt the balance from chest to face */const e1=x-.96*px;px=x;const e2=e1-.9*py;py=e1;const A=V.air===undefined?.6:V.air,br=e1*(1-A)*5+e2*A*9;const nz=res(st[4],no)*n*NOISE*(A/.75)**2.2*(V.hush||1);out[j]=br+nz}
  let pk=0;for(const v of out)pk=Math.max(pk,Math.abs(v));const dr=V.drive||1.6;for(let j=0;j<N;j++)out[j]=Math.tanh(out[j]/pk*dr)/Math.tanh(dr)*Math.min(1,(N-j)/(sr*.03));return out}
/* add a second or third voice on top, and an arena echo for the announcer */
function perform(line,V,sr){const L=(V.choir||[[1,1,0]]).map(([p,t,d])=>[mouth(line,{...V,hz:V.hz*p,tract:(V.tract||1)*t},sr),Math.round(d*sr)]),tail=V.echo?Math.round(.55*sr):0,N=Math.max(...L.map(([a,d])=>a.length+d))+tail,o=new Float32Array(N);for(const[a,d]of L)for(let i=0;i<a.length;i++)o[i+d]+=a[i]/L.length**.6;if(V.echo){const D=Math.round(.15*sr);for(let i=D;i<N;i++)o[i]+=o[i-D]*V.echo}let pk=0;for(const v of o)pk=Math.max(pk,Math.abs(v));for(let i=0;i<N;i++)o[i]*=.92/pk;return o}
const CASTV={
  /* tiny, furious, permanently on tiptoe */
  napoleon:{hz:225,tract:1.2,air:.75,rate:1.15,rasp:.12,vib:.5,drive:2.6,
    in:["CHAAARGE!|CH:110 AA:480/11 R:90 JH/14","I AM NOT SHORT!|AY:170/2 AE M N AA:210/9 T _:60 SH:120 AO:230/13 R T/6","MON HAT!|M OW:150/3 N _:40 H:90 AE:340/12 T/8"],hit:["HA!|H:70 AA:230/10","TAKE THAT!|T EY:180/9 K DH AE:150/12 T/6","BIGGER!|B IH G ER:260/13"]},
  /* a cellar door that learned to laugh */
  rasputin:{hz:92,tract:.96,air:.5,rate:.9,rasp:.4,vib:.9,vibr:4.5,drive:1.9,
    in:["Good eeevning|G UH D _:60 IY:180/4 V N IH NG:220/-3","MWAHAHAHA|M W AA:190/2 H AA:170/5 H AA:170/3 H AA:360/-4"],hit:["Ha ha|H AA:200/3 H AA:240/-2","So weak|S OW:200/2 _:40 W IY:210/6 K/0"],back:["STILL ALIIIVE!|S T IH:120/2 L _:50 AH L AY:520/9 V/-2","Nope.|N OW:480/7 P/-3","Doctors hate me|D AO:180/3 K T ER _:50 H EY:170/6 T S M IY:260/0"]},
  /* every vowel is a red carpet */
  cleopatra:{hz:200,tract:1.12,air:.72,rate:.9,rasp:0,breath:.12,vib:.5,drive:1.3,
    in:["Hellooo|H EH L OW:560/-5","All mine|AO:220/7 L _:30 M AY:230/3 N:150/-3","Oooh, presents|UW:380/8 _:60 P R EH:160/3 Z AH N T S/-2"],hit:["Mwah!|M W AA:260/7","Ooh!|UW:260/6"],charm:["MINE NOW|M AY:420/8 N _:40 N AW:380/-4","Cute. Mine.|K Y UW:300/9 T _:60 M AY:240/4 N/-3"]},
  /* 90 percent neck */
  gymbro:{clip:{in:['yeah','YEAH BUDDYYY!'],flex:['light','LIGHT WEIGHT!'],hit:['yeah','YEAH BUDDYYY!']},hz:160,tract:1,air:.75,rate:1.02,rasp:.5,vib:.2,drive:3.4,
    in:["BROOO!|B R OW:620/7","LET'S GOOO!|L EH T S _:40 G OW:480/8","LEG DAY!|L EH G _:40 D EY:460/6"],hit:["HUH!|H AH:240/5","One more!|W AH:140/3 N _:30 M AO:260/7 R/2"],flex:["LIGHT WEIIIGHT!|L AY:160/3 T _:20 W EY:520/10 T/2","YEAH BUDDYYY!|Y EH:300/4 AH:180/9 B AH:180/4 D IY:380/11"]},
  goose:{hz:290,tract:1.15,air:.82,rate:1.05,rasp:.45,vib:.1,drive:3.6,loose:.7,in:["HONK!|H AA:210/4 NG:90/0 K","HONK HONK!|H AA:130/5 NG:60 K _:40 H AA:260/7 NG:90/1 K"],hit:["HONK!|H AA:130/5 NG:60/1 K"]},
  /* three small voices, one lie */
  raccoons:{hz:285,tract:1.3,air:.7,rate:1.25,rasp:.05,vib:.3,drive:2,choir:[[1,1,0],[1.33,1.08,.045],[.8,.92,.085]],
    in:["We are one guy|W IY AA:110/4 R _:20 W AH:130/7 N _:20 G AY:380/-2","Hello fellow humans|H EH L OW:200/7 _:50 F EH L OW:180/3 _:20 H Y UW:140/6 M AH N Z/0"],hit:["Hiya!|H IY:110/6 Y AA:180/2"],die:["SCATTER!|S K AE:180/9 T ER:380/14","RUUUN!|R AH:420/13 N/8","CHEESE IT!|CH IY:160/8 Z _:30 IH T/12"]},
  raccoon:{hz:340,tract:1.36,air:.7,rate:1.3,rasp:.05,vib:.4,drive:2,in:["Yeee!|Y IY:200/9"],hit:["Yah!|Y AE:110/8"]},
  /* late night radio, very pleased with himself */
  baldguy:{clip:{in:['tell','Let me tell you something']},hz:112,tract:1,air:.55,rate:.85,rasp:.05,breath:.1,vib:.3,drive:1.3,
    in:["Ohhh yeah|OW:360/5 _:50 Y EH:420/-4 AH:150/-6","Hello, sunshine|H EH L OW:260/4 _:60 S AH N SH AY:360/-3 N/-6"],hit:["Too bright?|T UW:190/3 _:30 B R AY:480/8 T/-2","Shiiine|SH AY:620/7 N:160/-4","You're welcome|Y UH R _:20 W EH:140/2 L K AH M/-4"]},
  /* can be heard three streets away */
  supermom:{hz:205,tract:1.12,air:.7,rate:1.08,rasp:.12,vib:.6,drive:2.6,
    in:["FEEDING TIIIME!|F IY:170/4 D IH NG _:20 T AY:480/11 M/3","DINNERRR!|D IH:200/5 N ER:620/12","OPEN WIDE!|OW:200/3 P EH:120/6 N _:20 W AY:440/12 D/4"],hit:["Drink it!|D R IH:160/6 NG K _:20 IH T/11","Any more?|EH:130/3 N IY _:20 M AO:300/10 R/4"]},
  /* wrestling announcer with no indoor voice */
  announcer:{hz:132,tract:1,air:.75,rate:.95,rasp:.3,vib:.5,drive:3,echo:.34,
    fight:['F AY:680/7 T/-3'],wild:['DH AH K R AW:200/3 D _:30 G OW:180/5 Z _:30 W AY:720/11 L D/0'],fall:['T AW:260/4 ER _:30 D AW:640/8 N/-4'],mine:['OW:240/5 _:60 N OW:620/9','DH AE T _:20 W AH Z _:30 Y AO:340/6 R Z/-4'],extra:['EH:150/3 K S T R AH _:30 T AY:620/9 M/0'],offline:['N OW:280/4 _:30 W AY:260/7 _:20 F AY:560/-4'],leak:['H UW:240/4 _:30 S EH:170/6 N T _:20 DH AE:340/10 T/2'],
    win:['Y UW:260/4 _:40 W IH:700/11 N/2'],lose:['Y UW:240/2 _:30 L UW:460/5 Z _:150 H AA:300/-2 NG:160/-6 K'],tie:['N OW:260/4 B AA D IY _:40 W IH:420/7 N Z/-5']}};
/* everybody gets their own "aaugh" */
const OUCH=['AA:140/9 AW:360/-9','OW:120/7 _:40 M AY _:20 B AE:240/10 K/-2','W AA:460/12 AA:200/-10','UH:90/3 F/-2'];
const SAID={},RAW={};
/* every line is made once, in the background, while the menu is on screen */
let maker=null;function rehearse(){const jobs=[];for(const who in CASTV)for(const k in CASTV[who]){const L=CASTV[who][k];if(Array.isArray(L)&&typeof L[0]==='string')L.forEach((l,i)=>jobs.push([k==='fight'?0:k==='in'?1:k==='hit'?2:3,who+k+i,l.split('|').pop(),who]))}for(const who in CASTV)if(!CASTV[who].die&&who!=='announcer')OUCH.forEach((l,i)=>jobs.push([4,who+'die'+i,l,who]));jobs.sort((a,b)=>a[0]-b[0]);
  try{const src=`const clamp=${clamp};const VOW=${JSON.stringify(VOW)},DIP=${JSON.stringify(DIP)},SON=${JSON.stringify(SON)},FRI=${JSON.stringify(FRI)},STO=${JSON.stringify(STO)},NOISE=${NOISE};${mouth};${perform};onmessage=e=>{for(const[id,l,V]of e.data){const a=perform(l,V,22050);postMessage([id,a],[a.buffer])}close()}`;maker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));maker.onmessage=e=>{RAW[e.data[0]]=e.data[1]};maker.onerror=()=>{maker=null};maker.postMessage(jobs.map(([,id,l,w])=>[id,l,CASTV[w]]))}catch(e){maker=null}}
let voiceTill=0,lastWho='';
function speak(who,kind,force){const V=CASTV[who],c=AU.ctx;if(!V)return;const all=V[kind]||(kind==='die'?OUCH:V.hit||V.in);if(!all)return;const i=Math.random()*all.length|0,[cap,say]=all[i].includes('|')?all[i].split('|'):['',all[i]];if(!AU.voice||!c||c.state!=='running')return V.clip&&V.clip[kind]?V.clip[kind][1]:cap;const rec=V.clip&&V.clip[kind];if(rec){const n0=c.currentTime;if(!force&&n0<voiceTill+.12)return;const d=clip(rec[0],.75,force?0:4,.02);if(!d)return rec[1];voiceTill=n0+d;lastWho=who;hushBand(n0);return rec[1]}
  const now=c.currentTime;if(!force&&now<voiceTill+.12)return;if(!force&&who===lastWho&&now<voiceTill+1.2)return;
  const id=who+kind+i,sr=22050;let b=SAID[id];if(!b){if(!RAW[id]&&!force&&maker)return cap;const a=RAW[id]||perform(say,V,sr);delete RAW[id];b=SAID[id]=c.createBuffer(1,a.length,sr);b.getChannelData(0).set(a)}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=(AU.pitch||1)*(1+(Math.random()-.5)*.05);g.gain.value=who==='announcer'?.62:kind==='die'?.4:.55;s.connect(g).connect(c.destination);s.start();voiceTill=now+b.duration;lastWho=who;hushBand(now);return cap}

/* the band steps back while someone talks */
function hushBand(now){if(!AU.mus)return;AU.m.gain.cancelScheduledValues(now);AU.m.gain.setTargetAtTime(.2,now,.04);AU.m.gain.setTargetAtTime(.42,voiceTill,.15)}
