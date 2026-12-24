/* ===== 4. SOUND: everything is made here from scratch, no recordings ===== */
const AU={ctx:null,mus:true,voice:true,step:0,next:0,mode:'menu',mute:0};
/* Phones put a page's sound to sleep when you switch apps, and sometimes never wake it, or claim it runs while nothing plays.
   So after a break, or if the sound clock stands still, the next tap throws the old session away and starts a new one. */
function audioInit(tap){if(AU.ctx&&AU.stale&&tap){const old=AU.ctx;AU.ctx=null;AU.stale=false;try{const p=old.close();if(p&&p.catch)p.catch(()=>{})}catch(e){}for(const o of[lastS,clipAt,CB2,OWN])for(const k in o)delete o[k];voiceTill=0;AU.mute=0}
  if(AU.ctx){if(AU.ctx.state!=='running'){const p=AU.ctx.resume();if(p&&p.catch)p.catch(()=>{})}return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.ctx=new C();AU.m=c.createGain();AU.m.gain.value=AU.mus?.42:0;AU.m.connect(c.destination);AU.s=c.createGain();AU.s.gain.value=.55;AU.s.connect(c.destination);const b=AU.noise=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.next=c.currentTime+.1;c.onstatechange=()=>{if(c===AU.ctx&&c.state==='interrupted')AU.stale=true};if(!AU.beat)AU.beat=setInterval(()=>{if(AU.ctx)band()},60);loadClips();loadOwn()}
const TAPS=['pointerup','touchend','click','keydown'];
const wake=e=>{if(!document.hidden&&(!AU.ctx||AU.stale||AU.ctx.state!=='running'))try{audioInit(e&&TAPS.includes(e.type))}catch(x){}};
/* is anything really coming out? */
let seenT=-1,still=0;const heard=()=>!!AU.ctx&&AU.ctx.state==='running'&&still<3;
setInterval(()=>{const c=AU.ctx;if(!c||document.hidden)return;if(c.state==='running'&&c.currentTime===seenT){if(++still>=3)AU.stale=true}else still=0;seenT=c.currentTime},400);
function tone(f,t,d,v,type='square',out=AU.s,f2,vib){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);if(vib){const l=c.createOscillator(),q=c.createGain();l.frequency.value=vib[0];q.gain.value=vib[1];l.connect(q).connect(o.frequency);l.start(t);l.stop(t+d)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setValueAtTime(v,t+d*.5);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function hiss(t,d,v,f,type='bandpass',out=AU.s,f2){const c=AU.ctx,s=c.createBufferSource(),g=c.createGain(),q=c.createBiquadFilter();s.buffer=AU.noise;s.loop=true;q.type=type;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q).connect(g).connect(out);s.start(t,Math.random()*.4,d+.02)}
/* a kazoo is a buzzy saw wave through a nose-shaped filter */
function kazoo(f,t,d,v,out=AU.s,f2){const c=AU.ctx,q=c.createBiquadFilter();q.type='peaking';q.frequency.value=1100;q.gain.value=12;q.Q.value=1.4;q.connect(out);tone(f,t,d,v,'sawtooth',q,f2,[6,f*.02])}
const N2={C:0,D:2,E:4,F:5,G:7,A:9,B:11},freq=n=>440*2**((N2[n[0]]+(+n[1]+1)*12-69)/12);
const TUNE={m:['C5 - E5 G5 - E5 A5 G5','E5 - C5 E5 - D5 - -','F5 - A5 C6 - A5 G5 F5','E5 F5 G5 - G5 - - -','A5 - G5 F5 - A5 G5 -','E5 - G5 C5 - E5 D5 -','F5 E5 D5 F5 E5 D5 B4 D5','C5 - C5 C5 C5 - - -','E5 E5 - E5 - C5 E5 -','G5 - - - G4 - - -','A4 C5 A4 C5 F5 - E5 D5','C5 - B4 - D5 - - -','E5 E5 - E5 - G5 E5 -','A5 - - G5 F5 - E5 -','D5 E5 F5 D5 G5 - B4 -','C5 - G5 - C5 - - -'],b:'C C F C F C G C C E F G C A G C'.split(' ')};
function band(){const c=AU.ctx;if(c.state!=='running')return;if(AU.next<c.currentTime-.3)AU.next=c.currentTime+.05;const E=AU.mode==='panic'?.1:AU.mode==='fast'?.128:AU.mode==='match'?.158:.175;while(AU.next<c.currentTime+.22){const t=AU.next,s=AU.step,bar=(s>>3)%16,k=s%8,n=TUNE.m[bar].split(' ')[k],r=freq(TUNE.b[bar]+'2'),up=AU.mode==='panic'?1.122:1;if(t>AU.mute){if(n!=='-'){let l=1;const row=TUNE.m[bar].split(' ');while(k+l<8&&row[k+l]==='-')l++;kazoo(freq(n)*up,t,E*Math.min(l,3)*.92,.05,AU.m)}
    if(!(k%4))tone(r*up,t,E*1.6,.3,'triangle',AU.m);if(k%4===2)for(const m of[4,5.04,5.99])tone(r*m*up/2,t,E*.7,.05,'square',AU.m);if(!(k%4))tone(130,t,.12,.35,'sine',AU.m,45);if(k%4===2)hiss(t,.08,.16,1900,'bandpass',AU.m);if(AU.mode!=='menu')hiss(t,.03,.05,8000,'highpass',AU.m);if(AU.mode==='panic'&&k%2)tone(1400,t,.05,.05,'square',AU.m)}AU.next+=E;AU.step++}}
const lastS={};
const SFX={
  honk:t=>{for(const d of[0,.2]){tone(360,t+d,.16,.2,'sawtooth',AU.s,300,[34,40]);tone(545,t+d,.16,.12,'square',AU.s,450,[34,50])}},
  slap:t=>{hiss(t,.05,.6,2600);hiss(t+.012,.1,.3,900);tone(210,t,.07,.2,'sine',AU.s,90)},
  bonk:t=>{tone(620,t,.12,.3,'sine',AU.s,240);tone(1240,t,.05,.1,'triangle',AU.s,700)},
  squirt:t=>{hiss(t,.16,.2,3200,'bandpass',AU.s,900);tone(900,t,.1,.06,'sine',AU.s,300)},
  splat:t=>{hiss(t,.12,.25,700,'lowpass',AU.s,200);tone(260,t,.09,.15,'sine',AU.s,90)},
  kiss:t=>{tone(700,t,.05,.1,'sine',AU.s,1700);hiss(t+.05,.03,.2,4500)},
  charm:t=>[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.07,.25,.1,'triangle')),
  shine:t=>{[1568,2093,2637,3136].forEach((f,i)=>tone(f,t+i*.035,.35,.06,'triangle'));hiss(t,.3,.06,7000,'highpass')},
  flex:t=>{tone(82,t,.5,.35,'sawtooth',AU.s,123);tone(110,t+.1,.4,.2,'square',AU.s,165);hiss(t+.4,.12,.4,300,'lowpass')},
  plop:t=>{tone(190,t,.13,.3,'sine',AU.s,520);hiss(t+.1,.05,.12,1200)},
  revive:t=>{[196,247,294,392].forEach((f,i)=>tone(f,t+i*.08,.2,.13,'square'));tone(98,t,.5,.2,'sawtooth',AU.s,196)},
  die:t=>{tone(520,t,.24,.14,'square',AU.s,120)},
  rock:t=>{hiss(t,.06,.12,1500);tone(240,t,.05,.08,'square',AU.s,110)},
  heal:t=>{tone(880,t,.09,.06,'triangle');tone(1320,t+.07,.12,.06,'triangle')},
  leak:t=>{for(let i=0;i<7;i++){tone(1319,t+i*.075,.05,.1,'sine');tone(1760,t+i*.075+.03,.05,.09,'sine')}hiss(t+.5,.3,.3,500,'lowpass')},
  buzz:t=>{for(const d of[0,.22])tone(140,t+d,.16,.16,'square',AU.s,138,[28,30])},
  wifi:t=>{[1200,2200,1200,2100,980,1650].forEach((f,i)=>tone(f,t+i*.09,.09,.08,'sine'));hiss(t+.5,.7,.16,1800,'bandpass',AU.s,3000);tone(1800,t+.6,.5,.05,'square',AU.s,900,[60,500])},
  online:t=>{tone(523,t,.12,.12,'triangle');tone(784,t+.1,.12,.12,'triangle');tone(1047,t+.2,.2,.12,'triangle')},
  airhorn:t=>{for(const[d,l]of[[0,.12],[.16,.12],[.32,.12],[.48,.6]])for(const f of[466,587,622])tone(f,t+d,l,.09,'sawtooth',AU.s,f*.985)},
  cheer:t=>{hiss(t,1.3,.22,1300);hiss(t+.1,1.1,.14,2600);for(let i=0;i<5;i++)tone(1500+Math.random()*700,t+.1+Math.random()*.7,.18,.025,'sine',AU.s,2600)},
  boo:t=>{for(let i=0;i<5;i++)tone(150+i*17,t+i*.03,1.1,.05,'sawtooth',AU.s,105+i*11,[5,4])},
  err:t=>tone(150,t,.16,.16,'square'),tick:t=>tone(1000,t,.05,.1,'square'),tap:t=>tone(700,t,.05,.08,'square',AU.s,900),
  trombone:t=>[[311,0,.28],[294,.3,.28],[277,.6,.28],[262,.9,1]].forEach(([f,d,l],i)=>kazoo(f*.75,t+d,l,.17,AU.s,i===3?f*.6:0)),
  boom:t=>{tone(95,t,1.7,.75,'sine',AU.s,26);tone(140,t,.25,.5,'triangle',AU.s,40);hiss(t,.7,.6,260,'lowpass')},
  /* an original squat-dance riff: stamping bass, kazoo on top, and everybody shouts hey */
  hey:t=>{for(const f of[196,247,294,370])tone(f*1.15,t,.2,.15,'sawtooth',AU.s,f*.9);hiss(t,.16,.5,1700);hiss(t,.05,.5,3200)},
  squat:t=>{const E=.125,m='D5 A4 D5 E5 F5 E5 D5 - G5 F5 E5 F5 A5 - D5 -'.split(' '),b='D3 A3 D3 A3 G3 D4 A3 A2'.split(' ');m.forEach((n,i)=>{if(n!=='-')kazoo(freq(n),t+i*E,E*(m[i+1]==='-'?1.7:.9),.27)});b.forEach((n,i)=>{tone(freq(n),t+i*E*2,E*1.1,.5,'triangle');hiss(t+i*E*2+E,.05,.35,2300)});SFX.hey(t+E*15)},
  squatS:t=>{const E=.11;['A4','D5','F5','A5'].forEach((n,i)=>{kazoo(freq(n),t+i*E,E*.9,.27);if(!(i%2))tone(freq('D3'),t+i*E,E,.5,'triangle')});SFX.hey(t+E*4)},
  win:t=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>kazoo(f,t+i*.13,i===6?.7:.13,.13));SFX.cheer(t+.3)},
  lose:t=>{SFX.trombone(t);SFX.boo(t+.5)}};
function sfx(k,delay=0){if(!AU.ctx||AU.ctx.state!=='running'||!SFX[k])return;const t=AU.ctx.currentTime;if(t-(lastS[k]||-1)<.08)return;lastS[k]=t;SFX[k](t+delay)}
