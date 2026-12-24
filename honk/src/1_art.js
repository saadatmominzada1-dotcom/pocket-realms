/* ===== 1. ART: every fighter in two styles, drawn by code ===== */
const INK='#1c1433',S=(c,d,fill,w=7)=>{const p=new Path2D(d);c.lineWidth=w;c.strokeStyle=INK;c.lineJoin=c.lineCap='round';if(fill){c.fillStyle=fill;c.fill(p)}if(w)c.stroke(p);return p};
const shade=(c,d,clip,col)=>{c.save();c.clip(new Path2D(clip));c.fillStyle=col;c.fill(new Path2D(d));c.restore()};
const at=(c,x,y,r,f,sx=1,sy=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);f(c);c.restore()};
const eye=(c,x,y,r,lx,ly)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(x+lx,y+ly,r*.42,0,7);c.fillStyle=INK;c.fill()};
/* every character is a paper puppet: a few parts, each moved by the walk (w) and the attack (a, 0 to 1) */
const CAST={
 Napoleon(c,w,a){const s=Math.sin(w),b=Math.abs(Math.cos(w))*6;
  for(const k of[-1,1])at(c,k*17,-34,s*k*.5,()=>{S(c,'M-10 -6 L10 -6 L11 18 L-11 18Z','#f4efe2');S(c,'M-13 14 L12 14 L20 34 L-13 34Z','#2a2333')});
  c.translate(0,-b);const coat='M-38 -96 Q0 -112 38 -96 L46 -34 Q0 -20 -46 -34Z';
  S(c,coat,'#2f55c4');shade(c,'M10 -120 H60 V0 H22Z',coat,'#2444a0');S(c,'M-14 -100 L14 -100 L10 -32 L-10 -32Z','#f4efe2',4);S(c,'M-34 -92 L30 -36','',13);c.lineWidth=7;c.strokeStyle='#e23b45';c.stroke(new Path2D('M-34 -92 L30 -36'));
  S(c,'M-52 -96 Q-38 -112 -24 -96 L-28 -86 L-50 -84Z','#ffcf3f',5);S(c,'M52 -96 Q38 -112 24 -96 L28 -86 L50 -84Z','#ffcf3f',5);
  at(c,-34,-82,.15,()=>{S(c,'M-9 -4 Q-20 26 4 40 L24 30 L10 18 L10 -4Z','#2f55c4');S(c,'M14 24 Q30 20 28 34 Q20 42 10 38Z','#ffcfa3',5)});
  at(c,38,-84,-.3-s*.15-a*1.7,()=>{at(c,8,40,.95+a*1.5,()=>{S(c,'M-4 0 L-5 -74 L2 -86 L7 -74 L6 0Z','#dfe8f5',5);S(c,'M-14 -2 H16 V6 H-14Z','#ffcf3f',5)});S(c,'M-10 -4 L-2 38 L16 36 L12 -4Z','#2f55c4');S(c,'M-6 34 Q6 26 20 34 Q22 50 6 52 Q-8 50 -6 34Z','#ffcfa3',5)});
  at(c,0,-104,s*.05-a*.08,()=>{const f='M-50 -46 Q-54 6 0 8 Q54 6 50 -46 Q46 -84 0 -84 Q-46 -84 -50 -46Z';S(c,f,'#ffcfa3');shade(c,'M20 -90 Q44 -40 8 14 H70 V-90Z',f,'#f2b487');S(c,'M-50 -52 Q-58 -26 -44 -18 L-42 -52Z','#4a2f24',5);S(c,'M50 -52 Q58 -26 44 -18 L42 -52Z','#4a2f24',5);
   eye(c,-18,-34,13,4,2);eye(c,22,-34,13,4,2);S(c,'M-38 -58 L-6 -46','',10);S(c,'M42 -58 L10 -46','',10);S(c,'M2 -28 Q14 -20 4 -16','',5);
   a>.2?S(c,'M-16 -10 Q4 -20 24 -10 Q22 6 4 5 Q-14 6 -16 -10Z','#7c1f35',5):S(c,'M-12 -5 Q4 -13 20 -5','',6);
   const h='M-92 -58 Q-60 -78 -44 -110 Q0 -146 44 -110 Q60 -78 92 -58 Q46 -74 0 -72 Q-46 -74 -92 -58Z';S(c,h,'#2a2333');shade(c,'M-92 -58 Q-46 -76 0 -76 Q46 -76 92 -58 L92 -72 Q40 -88 0 -88 Q-40 -88 -92 -72Z',h,'#ffcf3f');S(c,h,'');c.beginPath();c.arc(0,-104,13,0,7);c.fillStyle='#e23b45';c.fill();c.lineWidth=5;c.stroke();c.beginPath();c.arc(0,-104,5,0,7);c.fillStyle='#fff';c.fill()})},
 'Gym Bro'(c,w,a){const s=Math.sin(w),b=Math.abs(Math.cos(w))*4;
  for(const k of[-1,1])at(c,k*18,-36,s*k*.45,()=>{S(c,'M-9 -6 L9 -6 L8 24 L-8 24Z','#e8a06c');S(c,'M-13 -12 L13 -12 L12 6 L-12 6Z','#28a06a');S(c,'M-12 20 L10 20 L20 36 L-12 36Z','#fff')});
  c.translate(0,-b);const fx=a;
  const arm=k=>at(c,k*66,-136,k*(s*.1),()=>{c.scale(k,1);const u=1+fx*.18;at(c,0,0,(.25-fx*.55),()=>{S(c,`M-22 -20 Q34 ${-34*u} 44 6 Q46 34 26 44 L4 40 Q-20 24 -22 -20Z`,'#e8a06c');at(c,22,34,-.2-fx*2.35,()=>{S(c,'M-16 -6 Q-22 34 -4 52 L16 52 Q28 28 16 -6Z','#e8a06c');S(c,'M-10 48 Q4 38 20 48 Q26 70 6 72 Q-14 70 -10 48Z','#e8a06c',6)});S(c,'M2 -10 Q22 -16 30 2','',4)})});
  arm(-1);arm(1);const t='M-78 -150 Q0 -176 78 -150 Q84 -104 36 -44 Q0 -34 -36 -44 Q-84 -104 -78 -150Z';S(c,t,'#e8a06c');const v='M-46 -160 Q-32 -134 0 -132 Q32 -134 46 -160 L58 -156 Q60 -100 36 -44 Q0 -34 -36 -44 Q-60 -100 -58 -156Z';S(c,v,'#ff4f7b');shade(c,'M20 -170 H90 V-30 H10 Q40 -90 20 -170Z',v,'#d93763');
  c.fillStyle='#fff';c.font='900 25px system-ui,sans-serif';c.textAlign='center';c.fillText('BRO',0,-86);S(c,'M-26 -112 Q-12 -104 0 -112 Q12 -104 26 -112','',4);
  at(c,0,-160,s*.06,()=>{const f='M-27 -26 Q-30 6 0 10 Q30 6 27 -26 Q24 -52 0 -52 Q-24 -52 -27 -26Z';S(c,f,'#e8a06c');eye(c,-10,-20,8,2,-1);eye(c,12,-20,8,2,-1);S(c,'M-20 -31 L-4 -29','',6);S(c,'M22 -31 L6 -29','',6);fx>.2?S(c,'M-12 -5 H14 Q12 6 1 6 Q-10 6 -12 -5Z','#fff',4):S(c,'M-9 -3 Q4 4 13 -5','',5);S(c,'M-28 -36 Q0 -46 28 -36 L27 -46 Q0 -56 -27 -46Z','#3fc1ff',5);S(c,'M-24 -50 Q-20 -72 0 -70 Q22 -72 24 -50 Q0 -60 -24 -50Z','#ffcf3f',5)})},
 Goose(c,w,a){c.translate(-14,0);c.scale(.92,.92);const s=Math.sin(w),b=Math.abs(Math.cos(w))*5;
  for(const k of[-1,1])at(c,k*14-6,-30,s*k*.55,()=>{S(c,'M0 -8 L0 24','',9);S(c,'M-8 30 L4 20 L26 30Z','#3a3346',5)});
  c.translate(0,-b);const B='M-74 -86 Q-96 -112 -104 -104 Q-92 -30 -20 -28 Q52 -26 54 -76 Q50 -112 0 -108 Q-40 -108 -74 -86Z';S(c,B,'#a98863');shade(c,'M-110 -52 Q-20 -30 60 -70 V0 H-110Z',B,'#f3ead9');S(c,B,'');
  at(c,-6,-86,-s*.06-a*.9,()=>{S(c,'M20 -10 Q-30 -22 -70 4 L-50 8 L-64 20 L-40 20 L-48 32 Q0 38 24 12Z','#7d6145')});
  at(c,40,-86,.1+s*.05+a*.5,()=>{S(c,'M-16 8 Q-22 -50 -4 -92 L28 -92 Q18 -44 20 6Z','#2a2333');at(c,12,-98,-a*.35,()=>{const o=a*.55+.05;at(c,20,2,o,()=>S(c,'M-4 -2 L44 4 Q44 14 30 15 L-4 12Z','#3a3346',5));if(a>.2)S(c,'M18 4 L44 12 L40 18 L18 12Z','#ff6d8a',4);at(c,20,-4,-o*.6,()=>S(c,'M-4 -14 Q34 -14 50 2 L-4 8Z','#4d455c',5));const h='M-26 6 Q-32 -32 2 -34 Q32 -32 28 0 Q22 20 0 20 Q-20 20 -26 6Z';S(c,h,'#2a2333');shade(c,'M-22 -2 Q-6 -10 6 4 Q6 18 -8 24 L-30 20Z',h,'#fff');eye(c,12,-13,10,4,0);S(c,'M0 -31 L26 -20','#2a2333',8)})});}};

const C=(c,x,y,r,f,w=5)=>{c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=INK;c.stroke()}};
const FACE='M-46 -44 Q-50 6 0 8 Q50 6 46 -44 Q42 -82 0 -82 Q-42 -82 -46 -44Z',BODY='M-36 -96 Q0 -110 36 -96 L42 -34 Q0 -22 -42 -34Z',ROBE='M-32 -98 Q0 -110 32 -98 L50 -4 Q0 8 -50 -4Z';
/* one shared body; each character supplies clothes, face, hat, and what is in its hands */
function man(c,w,a,o){const s=Math.sin(w),b=Math.abs(Math.cos(w))*6,k2=o.kick?a:0;
  for(const k of[-1,1])at(c,k*(o.robe?16:15),o.robe?-14:-34,s*k*(o.robe?.3:.5)-k*k2*.7,()=>{if(!o.robe)S(c,'M-9 -6 L9 -6 L9 18 L-9 18Z',o.legs||o.skin);const y=o.robe?-12:0;S(c,`M-12 ${14+y} L11 ${14+y} L20 ${34+y} L-12 ${34+y}Z`,o.shoe||'#2a2333',6)});
  c.translate(0,-b-k2*8);if(o.back)o.back(c,s,a);const B=o.robe?ROBE:BODY;S(c,B,o.body);shade(c,'M8 -120 H70 V10 H24Z',B,o.body2);if(o.chest)o.chest(c,s,a);S(c,B,'');
  const arm=(k,r,it)=>at(c,k*36,-84,r,()=>{if(it)at(c,k*5,42,-r,()=>it(c,a,s));S(c,k<0?'M12 -4 L4 38 L-14 36 L-12 -4Z':'M-12 -4 L-4 38 L14 36 L12 -4Z',o.sleeve||o.body,6);C(c,k*5,42,11,o.skin,5)});
  arm(-1,.2+s*.15+(o.la||0)*a,o.left);
  const head=()=>at(c,0,-104,s*.05+(o.nod||0)*a,()=>{if(o.hairBack)o.hairBack(c,s,a);S(c,FACE,o.skin);shade(c,'M22 -90 Q42 -40 8 14 H70 V-90Z',FACE,o.skin2);if(o.under)o.under(c,s,a);
    if(!o.noEyes){const r=o.eye||12;eye(c,-16,-34,r,4,o.look||1);eye(c,20,-34,r,4,o.look||1)}
    const br=o.brow===undefined?8:o.brow;if(br!==null){c.lineWidth=o.browW||8;c.strokeStyle=o.browC||INK;c.stroke(new Path2D(`M-34 ${-54-br/2} L-6 ${-54+br/2}`));c.stroke(new Path2D(`M38 ${-54-br/2} L10 ${-54+br/2}`))}
    if(o.nose!==0)S(c,`M2 -28 Q${14+(o.nose||0)} -20 4 -16`,o.nose?o.skin2:'',5);
    if(a>.2)S(c,'M-14 -10 Q4 -18 22 -10 Q20 6 4 5 Q-12 6 -14 -10Z',o.mouth||'#7c1f35',5);else S(c,o.smile?'M-10 -9 Q4 2 18 -9':'M-10 -6 Q4 -12 18 -6','',5);if(o.over)o.over(c,s,a);if(o.hat)o.hat(c,s,a)});
  if(o.armOver){head();arm(1,-.25-s*.15-(o.ra===undefined?1.6:o.ra)*a,o.right)}else{arm(1,-.25-s*.15-(o.ra===undefined?1.6:o.ra)*a,o.right);head()}}
Object.assign(CAST,{
 Rasputin:(c,w,a)=>{c.rotate(Math.sin(a*6)*.12);man(c,w,a,{robe:1,kick:1,body:'#3b3552',body2:'#2c2740',skin:'#f3d3b8',skin2:'#d9ac8b',eye:15,look:0,brow:-4,browW:9,browC:'#3a251c',ra:2.3,la:2.3,shoe:'#6b4527',
   chest:c=>{S(c,'M-40 -52 Q0 -42 40 -52 L42 -42 Q0 -32 -42 -42Z','#c9a45a',5);S(c,'M10 -44 L16 -20 M20 -44 L30 -24','',5)},hairBack:c=>S(c,'M-50 -62 Q-70 -10 -54 26 L-34 20 L-30 -40 L34 -40 L38 20 L58 26 Q72 -10 50 -62 Q0 -110 -50 -62Z','#4a3024'),
   under:(c,s,a)=>{S(c,'M-46 -26 Q-36 -14 -14 -16 Q4 -24 22 -16 Q40 -14 46 -26 Q50 14 28 38 Q16 66 4 76 Q-10 66 -20 38 Q-50 14 -46 -26Z','#4a3024');c.lineWidth=4;c.strokeStyle='#6b4a38';for(const p of['M-18 14 Q-12 36 -4 54','M4 16 L4 58','M26 14 Q20 36 12 52'])c.stroke(new Path2D(p))},
   over:(c,s,a)=>{if(a>.1){c.lineWidth=4;c.strokeStyle='#b06bff';for(const X of[-16,20])C2(c,X,-34,16+a*3)}},hat:c=>S(c,'M-50 -44 Q-46 -90 0 -92 Q46 -90 50 -44 Q34 -72 0 -82 Q-34 -72 -50 -44Z','#4a3024')})},
 'Julius Caesar':(c,w,a)=>man(c,w,a,{body:'#fbf6ea',body2:'#ddd3bd',skin:'#efbd92',skin2:'#d2966a',shoe:'#8a5a34',nose:10,browC:'#5a4130',legs:'#efbd92',armOver:1,sleeve:'#efbd92',
   back:c=>{S(c,'M-44 -98 L-22 -106 L-30 -20 L-60 -18Z','#c42f3b');at(c,-46,-66,-1.15,()=>{S(c,'M-4 0 L-4 -20 L5 -20 L5 0Z','#dfe8f5',4);S(c,'M-12 -26 H13 V-19 H-12Z','#ffcf3f',4);S(c,'M-5 -48 H6 V-26 H-5Z','#7a4a2a',4)})},
   chest:c=>{S(c,'M-36 -100 L-14 -106 Q22 -70 42 -36 L18 -28 Q-14 -60 -38 -76Z','#e0424e',5);C(c,-24,-92,8,'#ffcf3f',5)},right:c=>at(c,0,0,.9,()=>{S(c,'M-6 0 L-7 -56 L1 -70 L9 -56 L8 0Z','#dfe8f5',5);S(c,'M-15 -3 H17 V6 H-15Z','#ffcf3f',5)}),
   hat:c=>{S(c,'M-47 -44 Q-50 -90 0 -90 Q50 -90 47 -44 Q40 -62 24 -64 Q10 -58 -4 -66 Q-20 -58 -32 -64 Q-42 -56 -47 -44Z','#5a4130');for(let i=0;i<5;i++)for(const k of[-1,1])at(c,k*(48-i*8),-58-i*7,k*(.5-i*.22),()=>S(c,'M0 6 Q-10 -6 0 -18 Q10 -6 0 6Z','#ffcf3f',4))}}),
 'Isaac Newton':(c,w,a)=>{man(c,w,a,{body:'#8a4a32',body2:'#6d3524',skin:'#fbd8bd',skin2:'#e2af8d',legs:'#e9e0cf',brow:-6,browC:'#b9a78f',ra:2,
   chest:c=>{S(c,'M-12 -100 L12 -100 L10 -32 L-10 -32Z','#d8b04a',4);S(c,'M-16 -104 L16 -104 L12 -84 L18 -66 L0 -72 L-18 -66 L-12 -84Z','#fff',5)},
   hairBack:c=>{S(c,'M-46 -70 Q-78 -40 -62 -14 Q-76 8 -56 30 Q-38 38 -30 16 L32 16 Q40 38 58 30 Q78 8 64 -14 Q80 -40 48 -70Z','#e6dccb')},hat:c=>{S(c,'M-50 -30 Q-66 -64 -44 -78 Q-34 -102 0 -92 Q34 -102 46 -78 Q68 -64 52 -30 Q44 -56 22 -66 Q2 -58 2 -76 Q0 -58 -20 -66 Q-42 -56 -50 -30Z','#f3ecdf');c.lineWidth=4;c.strokeStyle='#bfb29c';for(const p of['M-46 -52 Q-38 -66 -30 -70','M48 -52 Q40 -66 32 -70'])c.stroke(new Path2D(p))},
   right:(c,a)=>{if(a<.25)apple(c,2,-18,1)}});if(a>=.25){const t=Math.min(1,(a-.25)/.75);apple(c,74,-210+t*150,1.5);c.lineWidth=5;c.strokeStyle='#ffffffaa';c.stroke(new Path2D(`M60 ${-250+t*150} v-24 M74 ${-256+t*150} v-30 M88 ${-250+t*150} v-24`))}},
 Cleopatra:(c,w,a)=>{man(c,w,a,{robe:1,body:'#fdf8ec',body2:'#e2d7bf',skin:'#e0a873',skin2:'#c2864f',sleeve:'#e0a873',shoe:'#ffcf3f',brow:-3,browW:5,smile:1,mouth:'#c4304f',ra:1.3,
   chest:c=>{S(c,'M-8 -58 L8 -58 L12 2 L-12 2Z','#2fb5c9',4);S(c,'M-37 -62 Q0 -52 37 -62 L39 -52 Q0 -42 -39 -52Z','#ffcf3f',5);S(c,'M-34 -98 Q0 -108 34 -98 Q30 -70 0 -68 Q-30 -70 -34 -98Z','#ffcf3f',5);c.lineWidth=5;c.strokeStyle='#2fb5c9';c.stroke(new Path2D('M-27 -90 Q-20 -76 0 -76 Q20 -76 27 -90'))},
   hairBack:c=>S(c,'M-52 -60 L-60 14 L-28 16 L-28 -30 L30 -30 L30 16 L62 14 L54 -60 Q0 -110 -52 -60Z','#241c38'),over:c=>{for(const k of[-1,1])S(c,k<0?'M-28 -34 L-42 -28 L-44 -36':'M32 -34 L45 -28 L47 -36','',6);c.strokeStyle='#2fb5c9';c.lineWidth=5;c.stroke(new Path2D('M-28 -47 Q-16 -53 -5 -46 M9 -46 Q20 -53 32 -47'))},
   hat:c=>{S(c,'M-52 -26 Q-60 -92 0 -94 Q60 -92 54 -26 L38 -28 L38 -54 L-36 -54 L-36 -28Z','#241c38');for(const k of[-1,1])for(const y of[-44,-32])S(c,`M${k*46-9} ${y} h17 v7 h-17Z`,'#ffcf3f',3);S(c,'M-50 -72 Q0 -60 52 -72 L53 -61 Q0 -49 -51 -61Z','#ffcf3f',5);S(c,'M-5 -64 Q-14 -86 2 -92 Q18 -86 9 -64Z','#2fb5c9',5);C(c,2,-82,3,INK,0)},
   right:(c,a)=>{S(c,'M-4 34 L-4 -66 L5 -66 L5 34Z','#ffcf3f',5);S(c,'M0 -66 Q-24 -74 -14 -92 Q2 -104 14 -92 L26 -86 L14 -80 Q2 -86 0 -80 Q6 -74 8 -66Z','#3fae6a',5);C(c,8,-90,3,INK,0)}});if(a>.05)for(let i=0;i<3;i++)heart(c,66+i*20,-150-a*46-i*22,.7+i*.22)},
 Archimedes:(c,w,a)=>{man(c,w,a,{body:'#f0b98e',body2:'#d8966a',skin:'#f0b98e',skin2:'#d8966a',shoe:'#e9b98f',brow:-8,browW:10,browC:'#fff',ra:2.4,la:2.4,eye:13,
   chest:c=>{S(c,'M-41 -58 Q0 -48 41 -58 L48 -28 Q0 -14 -48 -28Z','#fff',6);c.lineWidth=5;c.strokeStyle='#7fc8f0';c.stroke(new Path2D('M-43 -40 Q0 -28 44 -40'));S(c,'M-22 -76 Q-14 -70 -6 -76 M8 -76 Q16 -70 24 -76','',4)},
   under:c=>S(c,'M-46 -28 Q-34 -12 -14 -16 Q4 -24 22 -16 Q38 -12 46 -28 Q54 10 26 24 Q14 38 4 26 Q-8 38 -20 24 Q-52 10 -46 -28Z','#fff'),hat:c=>{for(const[x,y,r]of[[-26,-78,15],[26,-80,14],[0,-88,20],[-44,-50,10],[46,-50,10]])C(c,x,y,r,'#e8f7ff',5);for(const[x,y]of[[-5,-94],[-30,-82],[22,-85]])C(c,x,y,4,'#fff',0)},
   left:c=>duck(c,-4,-4)});if(a>.05)for(const[x,y,r]of[[-84,-150,9],[-66,-196,6],[78,-170,10],[62,-214,7],[96,-120,6]])C(c,x*(.7+a*.3),y-a*14,r,'#e8f7ffcc',4)},
 'Reply Guy':(c,w,a)=>man(c,w,a,{body:'#7d8796',body2:'#646d7b',skin:'#f6cfae',skin2:'#dba582',legs:'#3d5a8a',shoe:'#e9e9ef',brow:-5,browC:'#6b4a32',smile:1,ra:2.35,look:0,eye:10,armOver:1,
   chest:c=>{S(c,'M-26 -100 Q0 -78 26 -100 Q20 -72 0 -72 Q-20 -72 -26 -100Z','#5b6371',5);S(c,'M-8 -78 L-9 -60 M8 -78 L9 -60','',4);c.strokeStyle='#fff';c.lineWidth=3;c.stroke(new Path2D('M-8 -78 L-9 -62 M8 -78 L9 -62'))},
   under:c=>{c.fillStyle='#8a5e3e66';c.fill(new Path2D('M-34 -8 Q0 14 38 -8 Q30 8 0 8 Q-28 8 -34 -8Z'))},over:c=>{for(const X of[-16,20])S(c,`M${X-19} -48 H${X+19} V-22 Q${X} -14 ${X-19} -22Z`,'#bfe6ff55',6);S(c,'M3 -38 H1','',6)},
   hat:c=>S(c,'M-48 -40 Q-58 -88 -10 -92 Q4 -104 14 -92 Q58 -88 48 -42 Q42 -60 30 -62 L20 -70 L8 -60 L-6 -70 L-18 -60 L-30 -68 Q-42 -58 -48 -40Z','#6b4a32'),left:c=>{S(c,'M-15 -30 H9 V12 H-15Z','#2a2333',5);c.fillStyle='#8fe3ff';c.fillRect(-10,-24,14,30)},right:(c,a)=>{if(a>.2)S(c,'M-5 -30 Q0 -36 6 -30 L7 0 L-6 0Z','#f6cfae',5)}}),
 'Crypto Prophet':(c,w,a)=>{man(c,w,a,{robe:1,body:'#7a3ff0',body2:'#5c2bc0',skin:'#c98f63',skin2:'#a87048',smile:1,browC:'#2a2333',ra:.9,
   chest:c=>{C(c,0,-58,19,'#ffcf3f',5);c.fillStyle=INK;c.font='900 26px system-ui,sans-serif';c.textAlign='center';c.fillText('$',0,-49);S(c,'M-26 -100 Q-14 -78 0 -78 Q14 -78 26 -100','',4)},hairBack:c=>S(c,'M-60 -10 Q-74 -110 0 -114 Q74 -110 60 -10 Q40 18 0 18 Q-40 18 -60 -10Z','#7a3ff0'),
   under:c=>S(c,'M-20 -2 Q4 -10 26 -2 Q22 26 4 34 Q-14 26 -20 -2Z','#2a2333',5),hat:c=>{S(c,'M-60 -10 Q-74 -110 0 -114 Q74 -110 60 -10 L45 -20 Q54 -80 0 -82 Q-54 -80 -45 -20Z','#7a3ff0');shade(c,'M20 -120 H80 V20 H46 Q60 -70 20 -90Z','M-60 -10 Q-74 -110 0 -114 Q74 -110 60 -10 L45 -20 Q54 -80 0 -82 Q-54 -80 -45 -20Z','#5c2bc0')},
   right:c=>{S(c,'M-4 34 L-4 -70 L5 -70 L5 34Z','#a9743f',5);S(c,'M-24 -62 L-14 -82 L-2 -74 L8 -96 L20 -108 L8 -108 M20 -108 L20 -96','',12);c.lineWidth=6;c.strokeStyle='#4be08a';c.stroke(new Path2D('M-24 -62 L-14 -82 L-2 -74 L8 -96 L20 -108 L8 -108 M20 -108 L20 -96'))}});
   if(a>.1){for(const[X,Y]of[[-12,-138],[24,-138]]){c.lineCap='round';for(const[k,col]of[[16,'#ff2f4f88'],[9,'#ff5468'],[4,'#fff']]){c.lineWidth=k*a;c.strokeStyle=col;c.beginPath();c.moveTo(X,Y);c.lineTo(136,Y+26);c.stroke()}C(c,X,Y,9,'#fff',0)}}},
 'HOA Karen':(c,w,a)=>man(c,w,a,{body:'#ff8fb3',body2:'#e56f98',skin:'#ffd9bf',skin2:'#eab292',legs:'#f4efe2',shoe:'#b13a5f',brow:11,browC:'#a9743f',browW:6,mouth:'#a3213f',ra:1.45,nod:-.08,armOver:1,
   chest:c=>{S(c,'M-20 -104 L0 -78 L20 -104','#fff',5);for(let i=-2;i<3;i++)C(c,i*9,-82+Math.abs(i)*-4,5,'#fff',3)},hairBack:c=>S(c,'M-52 -58 Q-66 -26 -52 -2 L-30 -6 L-30 -40 L34 -40 L38 22 L62 16 Q68 -30 52 -62 Q0 -108 -52 -58Z','#f5c94b'),
   hat:c=>{S(c,'M-50 -24 Q-62 -70 -34 -86 Q-10 -110 24 -98 Q62 -86 58 -20 L46 -24 Q50 -54 30 -68 Q-6 -46 -40 -52 Q-46 -40 -50 -24Z','#f5c94b');c.lineWidth=4;c.strokeStyle='#c9962a';for(const p of['M-34 -62 Q-10 -62 14 -80','M36 -84 Q50 -68 51 -44'])c.stroke(new Path2D(p));for(const X of[-20,16])S(c,`M${X-15} -98 H${X+15} Q${X+14} -78 ${X} -78 Q${X-14} -78 ${X-15} -98Z`,'#3a3346',5);S(c,'M-6 -94 H2','',5)},
   right:c=>at(c,8,-6,.12,()=>{S(c,'M-22 -40 H26 V24 H-22Z','#a9743f',5);S(c,'M-16 -30 H20 V18 H-16Z','#fff',3);S(c,'M-8 -46 H12 V-36 H-8Z','#dfe8f5',4);c.strokeStyle='#e23b45';c.lineWidth=5;c.stroke(new Path2D('M-9 -20 H13 M-9 -8 H13 M-9 4 L-2 11 L13 -2'))})}),
 'Three Raccoons':(c,w,a)=>{const s=Math.sin(w),b=Math.abs(Math.cos(w))*5;at(c,-34,-20,.3+s*.2,()=>{const t='M0 0 Q-40 4 -52 -26 Q-54 -46 -38 -46 Q-28 -18 6 -18Z';S(c,t,'#8c8a99');shade(c,'M-30 -20 L-16 -30 L-12 10 L-26 10Z M-56 -30 L-40 -30 L-34 -50 L-60 -50Z',t,'#3a3346');S(c,t,'')});
  for(const k of[-1,1])at(c,k*18,-12,s*k*.35,()=>S(c,'M-12 -4 H12 L18 12 H-14Z','#3a3346',6));c.translate(0,-b);const o=a*20,coat='M-40 -128 Q0 -142 40 -128 L56 -8 Q0 4 -56 -8Z';S(c,coat,'#5a4327');
  rac(c,2,-26,.52,0,a);rac(c,-2,-76,.6,a,a);
  S(c,`M-40 -128 Q-20 -138 ${-3-o*.7} -134 L${-6-o*1.7} -4 Q-34 2 -56 -8Z`,'#d9b27a');S(c,`M40 -128 Q20 -138 ${3+o*.7} -134 L${6+o*1.7} -4 Q34 2 56 -8Z`,'#c39a60');if(a<.2){S(c,'M-15 -92 Q0 -104 15 -92 Q18 -74 0 -72 Q-18 -74 -15 -92Z','#3a3346',5);eye(c,-7,-86,6,1,0);eye(c,8,-86,6,1,0)}for(const y of[-54,-30])C(c,16+o,y,5,'#6b4527',4);
  S(c,`M-40 -128 L${-10-o*.5} -134 L${-22-o*.6} -100Z`,'#e8c894',5);S(c,`M40 -128 L${10+o*.5} -134 L${22+o*.6} -100Z`,'#d9b27a',5);
  for(const k of[-1,1])at(c,k*44,-116,k*(-.2-a*1.9)+s*.1*k,()=>{S(c,'M-12 -4 L-13 40 L13 40 L12 -4Z',k<0?'#d9b27a':'#c39a60');S(c,'M-9 40 Q0 34 9 40 L8 52 L0 56 L-8 52Z','#3a3346',5)});
  at(c,0,-140,s*.06,()=>{rac(c,0,-26,.98,a,a);S(c,'M-62 -58 Q0 -40 62 -58 Q54 -72 36 -72 L30 -104 Q14 -96 0 -104 Q-14 -96 -30 -104 L-36 -72 Q-54 -72 -62 -58Z','#7a5a3a');S(c,'M-36 -74 Q0 -62 36 -74 L34 -84 Q0 -72 -34 -84Z','#2a2333',4)})}});
const C2=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.stroke()};
const apple=(c,x,y,k)=>at(c,x,y,0,()=>{S(c,'M0 -10 Q-18 -18 -18 2 Q-16 20 0 16 Q16 20 18 2 Q18 -18 0 -10Z','#e23b45',5);S(c,'M0 -10 Q0 -20 6 -22','',5);S(c,'M4 -16 Q14 -26 20 -16 Q12 -10 4 -16Z','#4fbf5f',3)},k,k);
const heart=(c,x,y,k)=>at(c,x,y,.15,()=>S(c,'M0 14 Q-24 -4 -14 -16 Q-4 -22 0 -10 Q4 -22 14 -16 Q24 -4 0 14Z','#ff4f7b',4),k,k);
const duck=(c,x,y)=>at(c,x,y,0,()=>{S(c,'M-24 -4 Q-24 14 0 14 Q22 14 20 -4 Q8 -8 2 -4 Q-12 -4 -24 -14Z','#ffd84a',5);C(c,8,-14,11,'#ffd84a',5);S(c,'M17 -16 L28 -12 L17 -8Z','#ff8a2a',4);C(c,10,-17,2.5,INK,0)});
const rac=(c,x,y,k,m,a)=>at(c,x,y,0,()=>{for(const q of[-1,1]){S(c,`M${q*20} -30 L${q*44} -52 L${q*48} -18Z`,'#8c8a99',6);c.fillStyle='#ffb0c0';c.fill(new Path2D(`M${q*28} -32 L${q*40} -44 L${q*42} -26Z`))}const f='M-50 -4 Q-48 -44 0 -44 Q48 -44 50 -4 Q40 28 0 34 Q-40 28 -50 -4Z';S(c,f,'#8c8a99');shade(c,'M-54 -14 Q-20 -32 0 -12 Q20 -32 54 -14 L50 12 Q22 18 0 4 Q-22 18 -50 12Z',f,'#3a3346');shade(c,'M-26 40 Q-26 6 0 2 Q26 6 26 40Z',f,'#f3efe6');S(c,f,'');eye(c,-19,-6,10,2,0);eye(c,19,-6,10,2,0);S(c,'M-7 8 Q0 4 7 8 Q4 16 0 16 Q-4 16 -7 8Z',INK,3);if(m>.2)S(c,'M-13 20 H13 Q10 32 0 32 Q-10 32 -13 20Z','#7c1f35',4);else S(c,'M-10 23 Q0 28 10 23','',4)},k,k);
/* PIXEL ART: placed pixel by pixel, outlined automatically */
const SK='#ffcfa3',SK2='#eaa877',TN='#e8a06c',TN2='#c97f4e',DK='#2a2333',W_='#ffffff';
const PIX={
 Napoleon(R,E,L,w,a){const k=[0,2,0,-2][w];
  R(17+k,38,4,5,'#f4efe2');R(24-k,38,4,5,'#d9d0bd');R(16+k,42,6,4,DK);R(24-k,42,6,4,DK);
  if(a){L(38,25,45,11,'#dfe8f5',2);R(36,24,5,2,'#ffcf3f')}else{L(35,37,42,28,'#dfe8f5',2);R(33,36,4,2,'#ffcf3f')}
  R(14,28,17,11,'#2f55c4');R(27,28,4,11,'#2444a0');R(20,28,5,11,'#f4efe2');L(15,29,28,38,'#e23b45',2);R(12,27,5,3,'#ffcf3f');R(28,27,5,3,'#ffcf3f');
  R(11,30,4,6,'#2f55c4');R(13,35,4,3,'#2444a0');R(17,35,3,3,SK);
  if(a){R(31,27,5,4,'#2f55c4');R(35,25,4,4,SK)}else{R(31,30,4,6,'#2f55c4');R(32,35,4,3,SK)}
  const y=a?-1:w%2;R(14,13+y,17,14,SK);R(13,15+y,19,10,SK);R(28,14+y,4,11,SK2);R(26,25+y,4,2,SK2);R(12,14+y,2,8,'#5a3a2b');R(31,14+y,2,8,'#5a3a2b');
  R(16,17+y,5,5,W_);R(24,17+y,5,5,W_);R(19,19+y,2,3,INK);R(27,19+y,2,3,INK);L(15,15+y,20,17+y,INK,2);L(29,15+y,24,17+y,INK,2);R(22,21+y,2,2,SK2);
  if(a){R(18,24+y,9,3,'#7c1f35');R(20,24+y,5,1,W_)}else{R(19,24+y,7,1,INK);R(18,25+y,1,1,INK);R(26,25+y,1,1,INK)}
  [[18,26],[15,29],[13,31],[12,32],[11,33],[9,35],[7,37],[5,39]].forEach(([p,q],i)=>R(p,4+y+i,q-p+1,1,i<2?'#40364f':DK));R(8,11+y,29,1,'#ffcf3f');R(4,12+y,37,1,'#ffcf3f');R(3,13+y,8,1,DK);R(34,13+y,8,1,DK);E(22,7+y,2.6,2.6,'#e23b45');R(21,6+y,2,2,W_)},
 'Gym Bro'(R,E,L,w,a){const k=[0,2,0,-2][w];
  R(18+k,37,5,6,TN);R(25-k,37,5,6,TN2);R(17+k,36,6,3,'#28a06a');R(25-k,36,6,3,'#1f7f54');R(16+k,42,7,4,W_);R(25-k,42,7,4,'#d8dbe8');
  const y=a?0:w%2;
  for(const d of[0,1]){const m=(x,n)=>d?47-x-n+1:x,c=d?TN2:TN;if(a){R(m(4,9),19,9,6,c);R(m(2,6),9,6,13,c);E(d?43:5,7,3.4,3.4,c);R(m(8,3),17,3,2,c);R(m(3,2),12,2,5,d?'#a9683d':'#f7bd8d')}else{E(d?39:9,21+y,5,5.5,c);R(m(5,6),24+y,6,10,c);E(d?40:8,35+y,3.2,3.2,c);R(m(6,2),20+y,2,4,d?'#a9683d':'#f7bd8d')}}
  for(let i=0;i<20;i++){const h=Math.round(13-Math.max(0,i-3)*.42);R(24-h,16+y+i,h*2,1,TN)}
  for(let i=0;i<20;i++){const v=Math.round(11.5-Math.max(0,i-1)*.4);R(24-v,18+y+i,v*2,1,'#ff4f7b');R(24+v-5,18+y+i,5,1,'#d93763')}
  for(const d of[0,1])R(d?33:12,18+y,3,4,d?TN2:TN);R(18,16+y,12,4,TN);R(21,19+y,6,1,TN);const F={B:'110101110101110',R:'110101110101101',O:'010101101101010'};[...'BRO'].forEach((c,j)=>[...F[c]].forEach((b,i)=>+b&&R(18+j*4+i%3,24+y+(i/3|0),1,1,W_)));
  R(19,6+y,10,11,TN);R(27,7+y,2,9,TN2);R(18,4+y,12,3,'#3fc1ff');R(19,1+y,10,3,'#ffcf3f');R(21,0+y,6,1,'#ffe48a');R(20,9+y,3,3,W_);R(25,9+y,3,3,W_);R(22,10+y,1,2,INK);R(27,10+y,1,2,INK);R(19,8+y,4,1,INK);R(25,8+y,4,1,INK);if(a)R(21,13+y,6,2,W_);else R(21,14+y,5,1,INK)},
 Goose(R,E,L,w,a){const k=[0,3,0,-3][w];
  L(17,38,17+k,43,DK,2);L(23,38,23-k,43,DK,2);R(16+k,43,6,2,DK);R(22-k,43,6,2,DK);const y=a?0:w%2;
  if(a){L(29,29+y,37,15,DK,6)}else{R(27,12+y,6,18,DK);R(28,12+y,1,17,'#40364f')}
  E(18,31+y,13.5,7.5,'#a98863');for(let i=0;i<7;i++)R(1+i,20+y+i,3+i,2,'#a98863');for(let i=0;i<4;i++)R(8+i*2,35+y+i,22-i*4,1,'#f3ead9');E(16,30+y,8,4.5,'#7d6145');L(8,31+y,18,34+y,'#5c4631',1);L(10,28+y,20,31+y,'#5c4631',1);if(a){for(let i=0;i<9;i++)R(8+i,18+i,7-(i>>2),2,'#7d6145')}
  const x=a?7:0,z=a?2:y;E(31+x*.9,10+z,5.2,5,DK);R(27+x,10+z,4,4,W_);R(32+x,7+z,3,3,W_);R(34+x,8+z,1,2,INK);R(31+x,5+z,4,1,INK);
  if(a){R(36+x-1,8+z,6,2,'#5b5269');R(35+x,14+z,5,2,'#5b5269');R(35+x,11+z,4,2,'#ff6d8a')}else{R(36,9+z,8,2,'#5b5269');R(36,11+z,6,1,'#3a3346')}}};

/* shared pixel body, with hooks for clothes, hair, hats and props */
function pman(R,E,L,w,a,o){const k=[0,2,0,-2][w],y=a?-1:w%2,sl=o.sleeve||o.body,sl2=o.sleeve2||sl;
  if(o.robe){R(16+k,43,6,3,o.shoe||DK);R(23-k,43,6,3,o.shoe||DK)}else{R(17+k,38,4,5,o.legs||o.skin);R(24-k,38,4,5,o.legs2||o.legs||o.skin2);R(16+k,42,6,4,o.shoe||DK);R(24-k,42,6,4,o.shoe||DK)}
  if(o.back)o.back(y);
  if(o.robe)for(let i=0;i<16;i++){const h=8+Math.floor(i/4);R(22-h,28+i,h*2+1,1,o.body);R(22+h-4,28+i,5,1,o.body2)}else{R(14,28,17,11,o.body);R(27,28,4,11,o.body2)}
  if(o.chest)o.chest(y);
  const up=a&&o.la;if(up){R(9,20,4,10,sl);R(8,16,4,4,o.skin);if(o.left)o.left(9,16)}else{R(11,29,4,7,sl);R(10,35,4,3,o.skin);if(o.left)o.left(10,35)}
  const u=a?o.ra||'out':'down',P={down:[31,35],out:[36,26],up:[33,16]}[u];if(o.right)o.right(P[0]+1,P[1]+1);
  if(u==='down')R(31,29,4,7,sl2);else if(u==='out')R(31,27,5,4,sl2);else R(32,20,4,10,sl2);R(P[0],P[1],4,4,o.skin);if(o.front)o.front(P[0],P[1]);
  if(o.hairBack)o.hairBack(y);R(14,13+y,17,14,o.skin);R(13,15+y,19,10,o.skin);R(28,14+y,4,11,o.skin2);if(o.under)o.under(y);
  if(!o.noEyes){R(16,17+y,5,5,W_);R(24,17+y,5,5,W_);const e=o.look||0;R(19-e,19+y,2,3,INK);R(27-e,19+y,2,3,INK)}
  const bc=o.browC||INK;if(o.brow==='mad'){L(15,15+y,20,17+y,bc,2);L(29,15+y,24,17+y,bc,2)}else if(o.brow==='up'){R(15,14+y,6,1,bc);R(24,14+y,6,1,bc)}else{R(15,15+y,6,2,bc);R(24,15+y,6,2,bc)}
  if(o.nose)R(22,20+y,4,3,o.skin2);else R(22,21+y,2,2,o.skin2);
  if(a){R(18,24+y,9,3,o.mouth||'#7c1f35');R(20,24+y,5,1,W_)}else if(o.smile){R(19,25+y,7,1,INK);R(18,24+y,1,1,INK);R(26,24+y,1,1,INK)}else{R(19,24+y,7,1,INK);R(18,25+y,1,1,INK);R(26,25+y,1,1,INK)}
  if(o.over)o.over(y);if(o.hat)o.hat(y)}
const heartP=(R,x,y,c='#ff4f7b')=>{R(x,y,2,1,c);R(x+3,y,2,1,c);R(x,y+1,5,2,c);R(x+1,y+3,3,1,c);R(x+2,y+4,1,1,c)};
const appleP=(R,x,y,b)=>{const n=b?9:5;R(x+1,y,n-2,n,'#e23b45');R(x,y+1,n,n-2,'#e23b45');R(x+1,y+1,2,2,'#ff8f94');R(x+(n>>1),y-2,1,2,INK);R(x+(n>>1)+1,y-2,3,1,'#4fbf5f')};
const racP=(R,E,x,y,m,big)=>{if(big){for(const q of[0,1]){R(q?x+14:x-1,y-3,5,6,'#8c8a99');R(q?x+15:x+1,y-1,2,3,'#ffb0c0')}R(x,y,18,13,'#8c8a99');R(x-1,y+3,20,8,'#8c8a99');R(x,y+4,8,5,DK);R(x+10,y+4,8,5,DK);R(x+4,y+8,10,6,'#f3efe6');R(x+2,y+4,4,4,W_);R(x+12,y+4,4,4,W_);R(x+4,y+5,2,2,INK);R(x+14,y+5,2,2,INK);R(x+7,y+8,4,2,INK);if(m)R(x+6,y+11,6,2,'#7c1f35');else R(x+7,y+12,4,1,INK)}
  else{R(x,y-1,2,2,'#8c8a99');R(x+7,y-1,2,2,'#8c8a99');R(x,y+1,9,6,'#8c8a99');R(x,y+2,9,2,DK);R(x+1,y+2,2,2,W_);R(x+6,y+2,2,2,W_);R(x+2,y+3,1,1,INK);R(x+7,y+3,1,1,INK);R(x+3,y+4,3,3,'#f3efe6');R(x+4,y+4,1,1,INK);if(m)R(x+3,y+6,3,1,'#c4304f')}};
Object.assign(PIX,{
 Rasputin:(R,E,L,w,a)=>pman(R,E,L,w,a,{robe:1,body:'#3b3552',body2:'#2c2740',skin:'#f3d3b8',skin2:'#d9ac8b',shoe:'#6b4527',brow:'up',browC:'#3a251c',la:1,ra:'up',look:1,
   chest:()=>{R(13,36,19,2,'#c9a45a');R(24,38,2,5,'#c9a45a')},hairBack:y=>{R(10,13+y,25,19,'#4a3024');R(9,18+y,27,12,'#4a3024')},
   under:y=>{R(13,22+y,19,5,'#4a3024');for(let i=0;i<12;i++){const h=9-Math.floor(i*.65);R(22-h,27+y+i,h*2+1,1,'#4a3024')}for(const x of[18,22,26])R(x,27+y,1,x===22?9:5,'#6b4a38')},
   over:y=>{if(a){for(const x of[14,23]){R(x+1,15+y,6,1,'#b06bff');R(x+1,22+y,6,1,'#b06bff');R(x,16+y,1,6,'#b06bff');R(x+7,16+y,1,6,'#b06bff')}}},hat:y=>{R(13,8+y,19,4,'#4a3024');R(12,10+y,21,3,'#4a3024');R(12,12+y,4,6,'#4a3024');R(29,12+y,4,6,'#4a3024');R(22,8+y,1,5,'#6b4a38')}}),
 'Julius Caesar':(R,E,L,w,a)=>pman(R,E,L,w,a,{body:'#fbf6ea',body2:'#ddd3bd',skin:'#efbd92',skin2:'#d2966a',shoe:'#8a5a34',brow:'mad',browC:'#5a4130',nose:1,sleeve:'#efbd92',sleeve2:'#d2966a',
   back:()=>{R(8,28,7,13,'#c42f3b');R(8,31,6,2,'#dfe8f5');R(7,29,1,6,'#ffcf3f');R(2,31,5,2,'#7a4a2a')},chest:()=>{L(14,28,28,37,'#e0424e',4);R(15,28,3,3,'#ffcf3f')},
   right:(x,y)=>{L(x+2,y-1,x+9,y-(a?12:8),'#dfe8f5',2);R(x,y-1,5,2,'#ffcf3f')},hat:y=>{R(14,9+y,17,5,'#5a4130');R(13,11+y,19,4,'#5a4130');R(16,14+y,3,1,'#5a4130');R(22,14+y,4,1,'#5a4130');for(let i=0;i<5;i++){R(11+i*2,13+y-i*2,3,2,'#ffcf3f');R(31-i*2,13+y-i*2,3,2,'#ffcf3f');R(10+i*2,11+y-i*2,1,2,'#ffe48a');R(34-i*2,11+y-i*2,1,2,'#ffe48a')}}}),
 'Isaac Newton':(R,E,L,w,a)=>{pman(R,E,L,w,a,{body:'#8a4a32',body2:'#6d3524',skin:'#fbd8bd',skin2:'#e2af8d',legs:'#e9e0cf',legs2:'#cfc4ad',browC:'#b9a78f',ra:'up',
   chest:()=>{R(20,28,5,11,'#d8b04a');R(18,28,9,2,W_);R(20,30,5,4,W_)},hairBack:y=>{R(9,12+y,27,20,'#e6dccb');R(7,16+y,31,5,'#e6dccb');R(7,24+y,31,5,'#e6dccb');for(const x of[9,33])for(const q of[17,21,25,29])R(x,q+y,3,1,'#bfb29c')},
   hat:y=>{R(14,7+y,7,3,'#f3ecdf');R(24,7+y,7,3,'#f3ecdf');R(11,9+y,23,4,'#f3ecdf');R(10,12+y,6,7,'#f3ecdf');R(29,12+y,6,7,'#f3ecdf');R(22,8+y,1,5,'#bfb29c');R(12,13+y,1,4,'#bfb29c');R(32,13+y,1,4,'#bfb29c')},
   right:(x,y)=>{if(!a)appleP(R,x+1,y-2)}});if(a){appleP(R,40,24,1);for(const x of[41,44,47])R(x,x===44?11:14,1,6,W_)}},
 Cleopatra:(R,E,L,w,a)=>{pman(R,E,L,w,a,{robe:1,body:'#fdf8ec',body2:'#e2d7bf',skin:'#e0a873',skin2:'#c2864f',sleeve:'#e0a873',sleeve2:'#c2864f',shoe:'#ffcf3f',brow:'up',smile:1,mouth:'#c4304f',ra:'out',
   chest:()=>{R(20,35,5,9,'#2fb5c9');R(13,33,19,2,'#ffcf3f');R(14,28,17,3,'#ffcf3f');R(16,28,13,1,'#2fb5c9');R(17,31,11,1,'#ffcf3f')},hairBack:y=>R(10,11+y,25,20,'#241c38'),
   right:(x,y)=>{R(x+1,y-16,2,24,'#ffcf3f');R(x-1,y-20,6,4,'#3fae6a');R(x+4,y-19,4,2,'#3fae6a');R(x+2,y-19,1,1,W_);R(x+1,y-22,3,2,'#3fae6a')},
   over:y=>{R(12,20+y,4,1,INK);R(29,20+y,4,1,INK);R(16,16+y,5,1,'#2fb5c9');R(24,16+y,5,1,'#2fb5c9')},hat:y=>{R(12,6+y,21,7,'#241c38');R(14,5+y,17,1,'#241c38');R(10,10+y,4,18,'#241c38');R(31,10+y,4,18,'#241c38');R(14,13+y,17,1,'#241c38');R(11,9+y,23,2,'#ffcf3f');R(21,4+y,4,6,'#2fb5c9');R(22,3+y,2,1,'#2fb5c9');R(22,6+y,1,1,INK);for(const q of[17,22]){R(10,q+y,4,1,'#ffcf3f');R(31,q+y,4,1,'#ffcf3f')}}});if(a){heartP(R,43,13);heartP(R,47,5);heartP(R,41,-2)}},
 Archimedes:(R,E,L,w,a)=>{pman(R,E,L,w,a,{body:'#f0b98e',body2:'#d8966a',skin:'#f0b98e',skin2:'#d8966a',shoe:'#e9a878',browC:W_,la:1,ra:'up',
   chest:()=>{R(13,33,19,7,W_);R(28,33,4,7,'#d8dbe8');R(13,37,19,1,'#7fc8f0');R(17,30,4,1,'#d8966a');R(24,30,4,1,'#d8966a')},left:(x,y)=>{R(x-5,y-2,8,4,'#ffd84a');R(x-7,y-3,2,3,'#ffd84a');R(x-1,y-6,4,4,'#ffd84a');R(x+1,y-5,1,1,INK);R(x-3,y-5,2,1,'#ff8a2a')},
   under:y=>{R(12,22+y,21,7,W_);R(13,29+y,19,3,W_);R(16,32+y,5,2,W_);R(24,32+y,5,2,W_);for(const x of[16,21,26])R(x,27+y,1,4,'#d8dbe8')},
   hat:y=>{for(const[x,q,r]of[[15,10,4],[29,10,4],[22,7,5.5],[12,16,2.8],[32,16,2.8]]){E(x,q+y,r,r,'#cfeeff');R(x-r*.5,q+y-r*.5,2,2,W_)}}});if(a)for(const[x,y,r]of[[2,8,2],[6,0,1.6],[42,6,2.4],[39,-2,1.5],[46,14,1.6]])E(x,y,r,r,'#cfeeff')},
 'Reply Guy':(R,E,L,w,a)=>pman(R,E,L,w,a,{body:'#7d8796',body2:'#646d7b',skin:'#f6cfae',skin2:'#dba582',legs:'#3d5a8a',legs2:'#2f486f',shoe:'#e9e9ef',brow:'up',browC:'#6b4a32',smile:1,ra:'up',look:1,
   chest:()=>{R(16,28,13,3,'#5b6371');R(18,31,9,1,'#5b6371');R(20,31,1,5,W_);R(24,31,1,5,W_)},left:(x,y)=>{R(x-3,y-6,6,10,DK);R(x-2,y-5,4,8,'#8fe3ff')},right:(x,y)=>{if(a)R(x+0,y-6,2,6,'#f6cfae')},
   under:y=>{R(14,25+y,17,2,'#d9ab86');R(17,27+y,11,1,'#c4936c')},over:y=>{for(const x of[14,23]){R(x,16+y,8,1,INK);R(x,22+y,8,1,INK);R(x,16+y,1,7,INK);R(x+7,16+y,1,7,INK)}R(21,18+y,3,1,INK);R(16,17+y,1,2,'#bfe6ff');R(25,17+y,1,2,'#bfe6ff')},
   hat:y=>{R(14,7+y,17,5,'#6b4a32');R(12,9+y,21,4,'#6b4a32');R(19,6+y,5,1,'#6b4a32');for(const x of[13,18,24,29])R(x,13+y,3,2,'#6b4a32');R(12,13+y,2,5,'#6b4a32');R(31,13+y,2,5,'#6b4a32');R(17,8+y,5,1,'#8a6245')}}),
 'Crypto Prophet':(R,E,L,w,a)=>{pman(R,E,L,w,a,{robe:1,body:'#7a3ff0',body2:'#5c2bc0',skin:'#c98f63',skin2:'#a87048',brow:'mad',smile:1,ra:'out',
   chest:()=>{E(22.5,37,4.5,4.5,'#ffcf3f');R(21,34,4,1,INK);R(20,35,2,1,INK);R(21,36,3,1,INK);R(24,37,1,1,INK);R(20,38,4,1,INK);R(22,33,1,7,INK)},hairBack:y=>{R(9,9+y,27,20,'#7a3ff0')},
   right:(x,y)=>{R(x+1,y-14,2,24,'#a9743f');L(x-3,y-14,x,y-18,'#4be08a',2);L(x,y-17,x+3,y-15,'#4be08a',2);L(x+3,y-16,x+8,y-22,'#4be08a',2);R(x+5,y-23,5,2,'#4be08a');R(x+8,y-23,2,5,'#4be08a')},
   under:y=>{R(17,23+y,11,5,DK);R(19,28+y,7,3,DK);R(21,31+y,3,1,DK)},hat:y=>{R(13,4+y,19,4,'#7a3ff0');R(10,7+y,25,6,'#7a3ff0');R(9,11+y,5,18,'#7a3ff0');R(31,11+y,5,18,'#5c2bc0');R(26,5+y,6,8,'#5c2bc0');R(14,12+y,17,1,'#4a1fa0')}});
   if(a){for(const x of[16,24])R(x,16,5,5,'#ff5468');R(18,16,37,4,'#ff2f4f');R(18,17,37,2,'#ffd0d6')}},
 'HOA Karen':(R,E,L,w,a)=>pman(R,E,L,w,a,{body:'#ff8fb3',body2:'#e56f98',skin:'#ffd9bf',skin2:'#eab292',legs:'#f4efe2',legs2:'#d9d0bd',shoe:'#b13a5f',brow:'mad',browC:'#a9743f',mouth:'#a3213f',ra:'out',
   chest:()=>{for(let i=0;i<5;i++)R(17+i*2.6,29+(i===2?2:i%2?1:0),2,2,W_)},hairBack:y=>{R(10,10+y,26,14,'#f5c94b');R(10,22+y,5,3,'#f5c94b');R(30,22+y,6,8,'#f5c94b')},
   front:(x,y)=>{const X=a?x+2:x+1,Y=y-7;R(X,Y,10,14,'#a9743f');R(X+1,Y+2,8,11,W_);R(X+3,Y-1,4,2,'#dfe8f5');for(const q of[4,7])R(X+2,Y+q,6,1,'#e23b45');L(X+2,Y+10,X+3,Y+11,'#e23b45');L(X+4,Y+11,X+7,Y+9,'#e23b45');R(X-2,y+1,3,3,'#ffd9bf')},
   hat:y=>{R(13,6+y,19,6,'#f5c94b');R(11,8+y,24,5,'#f5c94b');for(let i=0;i<8;i++)R(12,13+y+i*.5,Math.max(3,14-i*2),1,'#f5c94b');R(30,12+y,5,12,'#f5c94b');R(10,12+y,3,10,'#f5c94b');R(17,7+y,1,4,'#ffe48a');L(20,12+y,26,8+y,'#c9962a');R(14,5+y,7,4,DK);R(23,5+y,7,4,DK);R(21,6+y,2,1,DK);R(15,6+y,2,1,'#8f86a8');R(24,6+y,2,1,'#8f86a8')}}),
 'Three Raccoons':(R,E,L,w,a)=>{const k=[0,2,0,-2][w],y=a?-1:w%2;for(let i=0;i<5;i++)R(2+i*2,30+i*2,5,3,i%2?DK:'#8c8a99');R(1,26,5,5,DK);R(16+k,43,6,3,DK);R(23-k,43,6,3,DK);
   for(let i=0;i<20;i++){const h=8+Math.floor(i/5);R(22-h,24+i,h*2+1,1,'#d9b27a');R(22,24+i,h+1,1,'#c39a60')}
   if(a){R(16,25,13,19,'#5a4327');racP(R,E,18,27,1);racP(R,E,18,36,1);R(29,30,1,2,'#6b4527');R(29,37,1,2,'#6b4527')}else{R(22,27,1,17,'#5a4327');R(19,31,7,4,DK);R(20,32,2,2,W_);R(24,32,2,2,W_);R(21,33,1,1,INK);R(25,33,1,1,INK);R(26,37,2,2,'#6b4527');R(26,41,2,2,'#6b4527')}
   L(14,24,18,29,'#e8c894',3);L(29,24,25,29,'#e8c894',3);if(a){R(5,18,5,4,'#d9b27a');R(8,21,6,5,'#d9b27a');R(35,18,5,4,'#c39a60');R(31,21,6,5,'#c39a60');R(4,14,5,4,DK);R(36,14,5,4,DK)}else{R(10,25,4,9,'#d9b27a');R(31,25,4,9,'#c39a60');R(10,34,4,3,DK);R(31,34,4,3,DK)}
   racP(R,E,13,10+y,a,1);R(16,2+y,13,6,'#7a5a3a');R(15,3+y,3,4,'#7a5a3a');R(27,3+y,3,4,'#7a5a3a');R(16,6+y,13,2,DK);R(8,8+y,29,3,'#7a5a3a');R(8,8+y,29,1,'#9a7650')}});
const PC={};function pix(n,w,a){const key=n+w+a;if(PC[key])return PC[key];const PW=64,PH=58,v=document.createElement('canvas');v.width=PW;v.height=PH;const c=v.getContext('2d',{willReadFrequently:true}),R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x)+9,Math.round(y)+8,w,h)},E=(X,Y,rx,ry,f)=>{for(let y=Math.floor(Y-ry);y<=Y+ry;y++)for(let x=Math.floor(X-rx);x<=X+rx;x++)if(((x+.5-X)/rx)**2+((y+.5-Y)/ry)**2<=1)R(x,y,1,1,f)},L=(x0,y0,x1,y1,f,t=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)R(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t,t,f)};PIX[n](R,E,L,w,a);
 const d=c.getImageData(0,0,PW,PH),T=PW*PH,o=new Uint8Array(T);for(let i=0;i<T;i++)o[i]=d.data[i*4+3]>0;c.fillStyle=INK;for(let i=0;i<T;i++)if(!o[i]){const x=i%PW,y=i/PW|0;if(x&&o[i-1]||x<PW-1&&o[i+1]||y&&o[i-PW]||y<PH-1&&o[i+PW])c.fillRect(x,y,1,1)}return PC[key]=v}
const milkP=(R,x,y)=>{R(x,y,4,2,'#ffd9a0');R(x-1,y+2,6,2,'#ff8fb3');R(x-1,y+4,6,8,W_);R(x+3,y+4,2,8,'#dfe6f5')};
Object.assign(PIX,{
 'The Bald Guy':(R,E,L,w,a)=>{pman(R,E,L,w,a,{body:'#1fb5a8',body2:'#168c84',skin:'#8a5a3c',skin2:'#6d432b',legs:'#d9c08a',legs2:'#bfa56f',shoe:'#7a4a2a',noEyes:1,brow:'up',browC:'#3a2418',smile:1,ra:'out',nose:1,
   chest:()=>{R(19,28,7,2,'#8a5a3c');R(21,30,3,1,'#8a5a3c');for(const[x,y]of[[16,31],[26,31],[20,35],[28,36],[15,36]]){R(x,y-1,1,3,'#ff7a59');R(x-1,y,3,1,'#ff7a59');R(x,y,1,1,'#ffe48a')}},
   right:(x,y)=>{if(!a){R(x-1,y+2,5,5,W_);R(x+2,y+3,2,5,'#d8dbe8')}},left:(x,y)=>{},
   over:y=>{R(13,17+y,8,5,INK);R(23,17+y,8,5,INK);R(20,18+y,4,1,INK);R(12,18+y,2,1,INK);R(30,18+y,2,1,INK);R(14,18+y,2,1,'#8f86a8');R(24,18+y,2,1,'#8f86a8')},
   hat:y=>{R(14,10+y,17,4,'#8a5a3c');R(16,8+y,13,2,'#8a5a3c');R(18,7+y,9,1,'#8a5a3c');R(28,10+y,3,4,'#6d432b');R(18,9+y,5,2,'#d9a780');R(17,11+y,2,1,'#d9a780');R(19,9+y,2,1,W_)}});
   if(a){for(let i=0;i<30;i++){const h=1+Math.floor(i/4);R(25+i,6-h+Math.floor(i/5),1,h*2,i%3?'#ffe96b':'#fff6c0')}R(20,0,3,14,W_);R(14,6,15,3,W_);R(18,4,7,7,'#fff6c0');for(const[x,y]of[[13,0],[28,-3],[11,10]])R(x,y,2,2,'#ffe96b')}},
 Supermom:(R,E,L,w,a)=>{pman(R,E,L,w,a,{robe:1,body:'#8a5be0',body2:'#6b41bd',skin:'#f6cfae',skin2:'#dba582',shoe:'#ff8fb3',brow:'mad',browC:'#8a3f22',smile:1,ra:'out',la:1,mouth:'#c4304f',
   back:()=>{},hairBack:y=>{R(10,11+y,25,12,'#c25a2e');R(5,8+y,7,6,'#c25a2e');R(3,11+y,6,11,'#c25a2e');R(4,21+y,4,4,'#a34622');R(10,9+y,2,5,'#ffcf3f')},
   chest:()=>{E(25,36,8,6.5,'#a57bf0');R(27,31,3,1,'#c9adff');R(25,30,3,1,'#c9adff');heartP(R,23,35);R(17,28,11,2,'#f6cfae');R(26,42,6,1,'#6b41bd')},
   right:(x,y)=>{if(a){R(x,y-2,8,6,W_);R(x+8,y-2,2,6,'#ff8fb3');R(x+10,y-1,3,4,'#ffd9a0')}else milkP(R,x,y-9)},left:(x,y)=>{milkP(R,x,y-10)},
   hat:y=>{R(13,7+y,19,5,'#c25a2e');R(11,9+y,23,4,'#c25a2e');for(let i=0;i<6;i++)R(12,13+y+i*.6,13-i*2,1,'#c25a2e');R(29,12+y,5,7,'#c25a2e');R(11,12+y,3,8,'#c25a2e');R(16,8+y,6,1,'#e58350')}});
   if(a){R(5,20,4,7,'#8a5be0');milkP(R,4,4);R(4,16,5,4,'#f6cfae');for(const[x,y,q]of[[50,25,3],[45,22,2],[53,30,2]])R(x,y,q,q,W_);for(const[x,y,q]of[[9,-1,2],[4,-4,3],[12,-5,2],[0,-1,2]])R(x,y,q,q,W_)}}});
Object.assign(CAST,{
 'The Bald Guy':(c,w,a)=>{man(c,w,a,{body:'#1fb5a8',body2:'#168c84',skin:'#8a5a3c',skin2:'#6d432b',legs:'#d9c08a',shoe:'#7a4a2a',noEyes:1,brow:-6,browC:'#3a2418',browW:6,smile:1,ra:1.3,nod:.16,
   chest:c=>{S(c,'M-18 -102 L0 -76 L18 -102','#8a5a3c',5);for(const[x,y]of[[-24,-74],[24,-70],[-12,-48],[18,-46],[-30,-44]]){for(let i=0;i<5;i++)C(c,x+Math.cos(i*1.257)*6,y+Math.sin(i*1.257)*6,4.5,'#ff7a59',0);C(c,x,y,3.5,'#ffe48a',0)}},
   hairBack:c=>{for(const k of[-1,1])C(c,k*47,-30,10,'#8a5a3c',5)},over:c=>{for(const X of[-19,21])S(c,`M${X-19} -48 H${X+18} Q${X+20} -20 ${X} -20 Q${X-20} -20 ${X-19} -48Z`,'#17131f',5);S(c,'M-2 -42 H4','',7);c.strokeStyle='#ffffffaa';c.lineWidth=4;c.stroke(new Path2D('M-30 -42 L-24 -32 M10 -42 L16 -32'))},
   hat:c=>{c.strokeStyle='#e0b08a';c.lineWidth=9;c.lineCap='round';c.stroke(new Path2D('M-28 -62 Q-20 -74 -4 -75'));c.strokeStyle='#fff';c.lineWidth=5;c.stroke(new Path2D('M-20 -69 L-14 -72'))},right:(c,a)=>{if(a<.2)S(c,'M-10 -6 Q8 -14 18 -2 L22 24 L8 20 L-2 28 L-12 16Z','#fff',5)}});
   if(a>.08){const X=8,Y=-190;c.save();c.globalAlpha=Math.min(1,a*1.2);const g=c.createLinearGradient(X,Y,165,Y+40);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffe96b55');c.fillStyle=g;c.fill(new Path2D(`M${X} ${Y-6} L170 ${Y-14} L170 ${Y+96} L${X} ${Y+8}Z`));c.restore();at(c,X,Y,a*.8,()=>{let d='';for(let i=0;i<16;i++){const q=i*Math.PI/8,z=i%2?11:i%4?26:44;d+=(i?'L':'M')+Math.cos(q)*z+' '+Math.sin(q)*z}S(c,d+'Z','#fff6a8',4)},a,a)}},
 Supermom:(c,w,a)=>{const bottle=c=>at(c,0,0,0,()=>{S(c,'M-6 -46 Q0 -56 6 -46 L8 -38 H-8Z','#ffd9a0',4);S(c,'M-13 -38 H13 V-28 H-13Z','#ff8fb3',4);S(c,'M-12 -28 H12 V8 Q0 13 -12 8Z','#fff',5);c.strokeStyle='#9fb4dd';c.lineWidth=3;c.stroke(new Path2D('M4 -18 H11 M4 -10 H11 M4 -2 H11'))});
   man(c,w,a,{robe:1,body:'#8a5be0',body2:'#6b41bd',skin:'#f6cfae',skin2:'#dba582',shoe:'#ff8fb3',brow:9,browC:'#8a3f22',browW:6,smile:1,mouth:'#c4304f',ra:1.25,la:1.9,armOver:1,
   back:c=>{},chest:c=>{S(c,'M-22 -101 Q0 -78 22 -101','#f6cfae',5);const g='M-12 -70 Q40 -84 52 -44 Q56 -8 14 -8 Q-22 -10 -22 -40 Q-22 -62 -12 -70Z';S(c,g,'#a57bf0');shade(c,'M34 -90 H70 V0 H0 Q46 -20 34 -90Z',g,'#8a5be0');S(c,g,'');heart(c,16,-38,.75)},
   hairBack:(c,s)=>{at(c,-44,-62,s*.15,()=>S(c,'M8 -10 Q-34 -22 -36 20 Q-34 52 -18 58 Q-20 26 10 12Z','#c25a2e'));C(c,-44,-62,8,'#ffcf3f',5);S(c,'M-50 -56 Q-56 -20 -44 -8 L46 -8 Q58 -20 50 -56Z','#c25a2e')},
   hat:c=>S(c,'M-50 -20 Q-58 -90 0 -92 Q58 -90 50 -20 Q48 -52 22 -66 Q-10 -48 -40 -52 Q-46 -40 -50 -20Z','#c25a2e'),
   right:(c,a)=>at(c,0,0,a>.15?1.5:.15,()=>bottle(c)),left:(c,a)=>at(c,0,0,-.15,()=>bottle(c))});
   if(a>.15){c.lineCap='round';for(const[k,col]of[[17,INK],[9,'#fff']]){c.lineWidth=k;c.strokeStyle=col;c.stroke(new Path2D(`M118 -112 Q${118+a*20} -116 ${118+a*36} -98`));c.stroke(new Path2D(`M-64 -188 Q-72 ${-188-a*22} -94 ${-188-a*14}`))}for(const[x,y,q]of[[150,-70,7],[-112,-176,7],[-100,-214,5]])C(c,x,y,q,'#fff',4)}}});

/* the little ones that climb out of the coat */
CAST.Raccoon=(c,w,a)=>{const s=Math.sin(w),b=Math.abs(Math.cos(w))*8;at(c,-30,-26,s*.3,()=>{const t='M0 6 Q-44 8 -50 -30 Q-50 -48 -36 -44 Q-28 -18 6 -14Z';S(c,t,'#8c8a99');shade(c,'M-30 -20 L-16 -30 L-12 10 L-26 10Z M-56 -30 L-40 -30 L-34 -50 L-60 -50Z',t,'#3a3346');S(c,t,'')});for(const k of[-1,1])at(c,k*16,-14,s*k*.7,()=>S(c,'M-9 -8 H9 L14 12 H-10Z','#3a3346',6));c.translate(0,-b);S(c,'M-30 -62 Q0 -76 30 -62 L36 -16 Q0 -2 -36 -16Z','#8c8a99');for(const k of[-1,1])at(c,k*30,-54,k*(-.5-a*1.6),()=>S(c,'M-8 -4 L-8 26 Q0 34 8 26 L8 -4Z','#3a3346',5));rac(c,0,-86,1,a,a)};
PIX.Raccoon=(R,E,L,w,a)=>{const k=[0,2,0,-2][w],y=a?-1:w%2;for(let i=0;i<5;i++)R(4+i*2,31+i*2,5,3,i%2?DK:'#8c8a99');R(3,27,5,5,DK);R(17+k,42,5,4,DK);R(24-k,42,5,4,DK);R(15,31,16,12,'#8c8a99');R(19,33,8,9,'#b8b6c4');if(a){R(8,24,4,8,DK);R(34,24,4,8,DK);R(11,30,4,3,DK);R(31,30,4,3,DK)}else{R(12,32,3,7,DK);R(31,32,3,7,DK)}racP(R,E,14,18+y,a,1)};
