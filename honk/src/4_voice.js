/* ===== 4b. VOICES: the browser's own robot reader, plus the recorded clips =====
   Each line is "speech bubble|what the robot reads". pitch and rate are the robot's settings. */
const CASTV={
  napoleon:{clip:{in:['rage0','RAAAAGH!'],hit:['rage1','GRAAAH!'],max:['rage2','I AM NOT SHOOORT!']}},
  rasputin:{tune:{in:['squat','HEY!',2.1],hit:['squatS','HEY!',.7]},clip:{back:['alive',"I'M ALIIIVE!"]}},
  cleopatra:{clip:{in:['spit','Hawk tuah! Spit on that thing'],hit:['hawk','HAWK TUAH!'],charm:['hawk','HAWK TUAH! You are mine now']}},
  gymbro:{clip:{in:['yeah','YEAH BUDDY!'],flex:['light','LIGHT WEIGHT!'],hit:['yeah','YEAH BUDDY!']}},
  goose:{fx:'honk',cap:'HONK!'},
  raccoons:{pitch:1.9,rate:1.35,in:['WE ARE ONE GUY|We are one normal guy.','Hello fellow humans|Hello, fellow humans.'],hit:['WE ARE ONE GUY|We are one normal guy.']},
  baldguy:{pitch:.55,rate:.9,clip:{in:['tell','Let me tell you something']},hit:['TOO BRIGHT?|Too bright for you?']},
  supermom:{pitch:1.3,rate:1.2,in:['FEEDING TIME!|Feeding time!'],hit:['Drink your milk!|Drink your milk!','FEEDING TIME!|Feeding time!']},
  announcer:{pitch:.9,rate:1.05,fight:['|Fight!'],wild:['|The crowd goes wild!'],fall:['|Tower down.'],mine:['|Your tower is down.'],extra:['|Extra time!'],offline:['|You are offline.'],leak:['|Group chat leaked.'],win:['|You win. The crowd is on its feet.'],lose:['|You lost. Honk.'],tie:['|It is a tie. Everyone is embarrassed.']}};
let voiceTill=0,lastV=0;
/* says a line if there is room for it, and returns the text for the speech bubble */
function speak(who,kind,force){const V=CASTV[who],c=AU.ctx;if(!V)return;const own=OWN[who+':'+kind];if(own){const c0=c.currentTime,cp=V.cap||V.tune&&V.tune[kind]&&V.tune[kind][1]||V.clip&&V.clip[kind]&&V.clip[kind][1]||V[kind]&&V[kind][0].split('|')[0]||'';if(force||c0>voiceTill+.12){const d=playOwn(who+':'+kind);if(d){voiceTill=c0+d;hushBand(c0)}}return cp}if(V.fx){sfx(V.fx);return V.cap}
  const tu=V.tune&&V.tune[kind];if(tu){const c0=c&&c.state==='running'?c.currentTime:0;if(c0&&(force||c0>voiceTill+.12)){sfx(tu[0]);voiceTill=c0+tu[2];hushBand(c0)}return tu[1]}
  const rec=V.clip&&V.clip[kind],on=AU.voice&&c&&c.state==='running',t=on?c.currentTime:0;if(rec){if(!on)return rec[1];if(!force&&t<voiceTill+.12)return;const d=clip(rec[0],.75,force?0:4,.02);if(d){voiceTill=t+d;hushBand(t)}return rec[1]}
  const L=V[kind];if(!L)return;const[cap,say]=L[Math.random()*L.length|0].split('|'),S=window.speechSynthesis,n=performance.now();if(!on||!S||document.hidden)return cap;if(S.speaking||t<voiceTill||n-lastV<(force?600:2600))return cap;lastV=n;
  try{const u=new SpeechSynthesisUtterance(say);u.lang='en-US';u.pitch=V.pitch;u.rate=V.rate;u.volume=.85;S.speak(u)}catch(e){}return cap}
/* the band steps back during a clip */
function hushBand(now){if(!AU.mus)return;AU.m.gain.cancelScheduledValues(now);AU.m.gain.setTargetAtTime(.2,now,.04);AU.m.gain.setTargetAtTime(.42,voiceTill,.15)}
