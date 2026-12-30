let cx=0,cy=0; // görünen alanın sol üst köşesi (oyun birimi)
// BASE: ortak araçlar, yazı, tür ve bölüm tabloları, ses. Çizim 3D modüllerde (3d-*.js).
const W=426,H=240,TAU=Math.PI*2,VZ=1.6; // VZ: 3D görüntünün yakınlığı
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let SS=clamp(Math.ceil(Math.min((innerWidth||1280)/W,(innerHeight||720)/H)*(devicePixelRatio||1)-.2),3,4);
function mk(w,h,f){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);const g=c.getContext('2d');g.imageSmoothingEnabled=true;if(f)f(g,w,h);return c}
const hx=c=>c.length==4?[1,2,3].map(i=>parseInt(c[i]+c[i],16)):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const MX={};
const mix=(a,b,t)=>{const k=a+b+t.toFixed(2);if(MX[k])return MX[k];const p=hx(a),q=hx(b);return MX[k]='#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
function mk2(w,h,f,D=4){const c=mk(w*D,h*D);c.D=D;const g=c.getContext('2d');g.scale(D,D);if(f)f(g,w,h);return c}
const img=(g,im,x,y)=>g.drawImage(im,x,y,im.width/(im.D||1),im.height/(im.D||1));
const FA='"Avenir Next Condensed","DIN Condensed","Roboto Condensed","Arial Narrow",sans-serif',FB='"DIN Condensed","Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';
const TWC=new Map(),TG=mk(4,4).getContext('2d'),fnt=sc=>sc>=2?(7.1*sc)+'px '+FB:'bold '+(7*sc)+'px '+FA;
function txtW(s,sc=1){s=String(s).toLocaleUpperCase('tr');const k=sc+s;let w=TWC.get(k);if(w===undefined){TG.font=fnt(sc);w=TG.measureText(s).width;if(TWC.size>900)TWC.clear();TWC.set(k,w)}return w}
function txt(g,s,x,y,col='#e8dcc0',sc=1,al=0,ns){s=String(s).toLocaleUpperCase('tr');g.font=fnt(sc);g.textAlign=al==.5?'center':al==1?'right':'left';g.textBaseline='alphabetic';const by=y+7.2*sc;
  if(!ns)g.fillStyle='rgba(10,6,14,.6)',g.fillText(s,x+.35,by+.5);g.fillStyle=col;g.fillText(s,x,by)}
const vno=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(a,b)=>hash(a*1.37+b*57.31);return lerp(lerp(h(i,j),h(i+1,j),s),lerp(h(i,j+1),h(i+1,j+1),s),t)};
const ZG={yuruyen:{L:26,d:[.7,.5],up:[5,1.2],ln:1.5,h:1},kosucu:{L:41,d:[.44,.44],up:[9,9],ln:4.2,h:1.5},sisko:{L:21,d:[.68,.68],up:[3,3],ln:.6,h:.6},ziplayan:{L:37,d:[.48,.48],up:[7,7],ln:5,h:4},zirhli:{L:25,d:[.66,.62],up:[4,3],ln:1.8,h:1},kalkanli:{L:24,d:[.68,.66],up:[3,3],ln:1.5,h:1.4},tukuren:{L:25,d:[.52,.7],up:[1.5,5],ln:2.2,h:1.6},ciglikci:{L:27,d:[.6,.6],up:[3,3],ln:1,h:.5},surungen:{L:20}};
// tür -> çeşit sayısı (3D görünüşler 3d-kisi.js'de)
const SPR={yuruyen:[0,1,2,3],kosucu:[0,1],sisko:[0],ziplayan:[0],zirhli:[0],kalkanli:[0,1],tukuren:[0],ciglikci:[0],surungen:[0]};
const SK='#dba27a',ST_='#3c404a',SL='#8d95a2';
const gun=(w,h,a)=>({a,W:w,H:h});
const GUN={
 tabanca:gun(18,10,[[4.5,2,9.5,2.5,ST_],[4.5,2,9.5,.5,SL],[5,4.5,3,3.5,'#2a2420'],[8,4.5,2.5,.5,ST_],[10,4.5,.5,1.5,ST_],[8,5.5,2,.5,ST_],[6,2.5,2,1,'#5a606c'],[13,1.5,.5,.5,SL],[2,3.5,3.5,3.5,SK],[4.5,5,2,1,SK],[4.5,6.5,2,.5,SK]]),
 pompali:gun(28,10,[[0,4.5,6,2.5,'#7a4c2a'],[0,4.5,.5,3,'#2a2420'],[5,3.5,6,2.5,ST_],[6,2.5,18.5,1.5,ST_],[8,2.5,16.5,.5,SL],[10,4,13,1,'#2c2f37'],[12,4.5,7,2,'#94602f'],[13,4.5,.5,2,'#5a3a1c'],[14.5,4.5,.5,2,'#5a3a1c'],[16,4.5,.5,2,'#5a3a1c'],[24,2,.5,.5,'#e0b850'],[7,3.5,2,1,'#e0b850'],[4,4,3,3,SK],[14,5.5,4,2,SK]]),
 tufek:gun(28,12,[[0,3,6,3.5,'#465238'],[0,3,.5,4,'#23291c'],[6,2,12,4,ST_],[6,2,12,.5,SL],[17,3,7,1,'#2c2f37'],[17,2.5,5,2.5,'#465238'],[18,3.5,.5,.5,'#1c2016'],[19.5,3.5,.5,.5,'#1c2016'],[21,3.5,.5,.5,'#1c2016'],[24,2.5,2.5,1.5,'#23252c'],[9,.5,5,1.5,'#2c2f37'],[13.5,.5,.5,1,'#ff5a3a'],[11,6,2.5,2.5,'#23252c'],[11.5,8,2.5,2.5,'#23252c'],[6,5.5,2.5,3,SK],[16.5,4.5,3.5,2.5,SK]]),
 keskin:gun(34,12,[[0,5,7,3.5,'#7a4c2a'],[0,5,.5,4,'#2a2420'],[1.5,4,4,1,'#94602f'],[6,4.5,12,2.5,'#94602f'],[8,4,24,1,ST_],[8,4,24,.5,SL],[30,3.5,2.5,2,'#23252c'],[8.5,.5,10,2,'#23252c'],[8.5,.5,10,.5,SL],[18,0,1.5,3,'#23252c'],[19,.5,.5,2,'#7af4ff'],[11,2.5,1,1.5,ST_],[16,2.5,1,1.5,ST_],[12,7,2.5,1.5,'#23252c'],[25,5.5,.5,3,ST_],[26.5,5.5,.5,3,ST_],[6.5,6,3,3,SK],[15.5,6,3.5,2.5,SK]]),
 alev:gun(32,14,[[3,7.5,9,4.5,'#b8482f'],[3,7.5,9,1,'#e07a4c'],[3,9.5,9,.5,'#e8c060'],[2.5,8.5,.5,2.5,ST_],[12,8.5,.5,2.5,ST_],[4,3,14,4,'#565e6a'],[4,3,14,.5,'#9aa2ae'],[6,4.5,3,1.5,'#2c2f37'],[7,4.5,.5,1,'#ff5a3a'],[17,3.5,9,1,'#c69a45'],[17,5,9,1,'#94702c'],[19,3,.5,3.5,'#5a4018'],[22,3,.5,3.5,'#5a4018'],[25.5,2,3.5,5.5,ST_],[26,3,.5,3.5,'#15161b'],[27.5,3,.5,3.5,'#15161b'],[29,4,1.5,1.5,'#ffb43c'],[5,6,3,3,SK],[17,5.5,3.5,2.5,SK]]),
 bomba:gun(30,14,[[0,4,6,4,'#7a4c2a'],[0,4,.5,4.5,'#2a2420'],[6,2,20,4.5,'#56633e'],[6,2,20,.5,'#94a46a'],[7,3.5,17,.5,'#3e492c'],[24,1,3,6.5,'#2c331f'],[26.5,2,.5,4.5,'#12150c'],[10,5.5,8.5,6,ST_],[10,5.5,8.5,.5,SL],[11,7,2,3.5,'#e0b850'],[14,7,2,3.5,'#e0b850'],[16.8,7,1.2,3.5,'#94702c'],[9,.5,1,1.5,ST_],[6,6,3,3,SK],[19.5,5.5,3.5,2.5,SK]]),
 tesla:gun(30,13,[[2,3,13,6,ST_],[2,3,13,.5,SL],[4,4.5,5.5,2.5,'#1c2a34'],[4.5,5,4.5,.5,'#7af4ff'],[4.5,6,3,.5,'#4ab8e8'],[10.5,4.5,1,1,'#ff5a3a'],[10.5,6.5,1,1,'#7ad08a'],[12,5,15,2,'#8a919c'],[14,1.5,1.5,9,'#d8a63c'],[17,2,1.5,8,'#d8a63c'],[20,2.5,1.5,7,'#d8a63c'],[23,3,1.5,6,'#d8a63c'],[26,3.5,3,5,'#7af4ff'],[27,4.5,1,3,'#fff'],[4,8,3,3,SK],[15.5,8.5,3.5,2.5,SK]])};
const TURP=[];{const B=(...a)=>TURP.push(a);B(2,3,14,8,'#2c2f37');B(3,1.5,11,6,'#586542');B(3,1.5,11,.5,'#94a46a');B(4.5,3,3,3,'#3e492c');B(9,3,4,.5,'#3e492c');B(9,4.5,4,.5,'#3e492c');B(5,8.5,8,2,'#d8a63c');for(let i=0;i<4;i++)B(6+i*2,8.5,.5,2,'#6a4c1c');
  for(const y of[4,8]){B(15,y,20,2,'#3c404a');B(15,y,20,.5,'#9aa2ae');for(let i=0;i<5;i++)B(19+i*2.5,y+.5,1,1,'#15161b')}B(17,6,4,2,'#23252c');B(33,3,2,8,'#1b1d22');B(33,3,2,.5,'#8d95a2')}
const WL=150,LL=156,CAB=64,GAP=24,ROOF=46;
const WT={
 loko:{n:'LOKOMOTİF',c:'#33363f',d:'#23252d',l:'#4d525e'},
 komur:{n:'KÖMÜRLÜK',c:'#54433c',d:'#3a2e2b',l:'#6e5a4e'},
 silah:{n:'SİLAH VAGONU',c:'#4c5638',d:'#353d29',l:'#687450'},
 revir:{n:'REVİR',c:'#a9a595',d:'#7b786d',l:'#c6c2b0'},
 yolcu:{n:'YOLCU VAGONU',c:'#6b2b34',d:'#481d26',l:'#8c3c44'},
 yuk:{n:'YÜK VAGONU',c:'#74512f',d:'#513720',l:'#94693f'}};
const ST=[
 {n:'ÖLÜ ŞEHİR',s:'BAŞLANGIÇ GARI - BANLİYÖ',sky:["#1b1c2e", "#4c3548", "#b4553c", "#f4ae62"],far:'#b8684a',mid:'#6a3a40',near:'#271a28',gr:["#2c2228", "#17131a", "#0a080c"],amb:'#a99cc0',k:'sehir',len:17000,moon:'#ffe2b0',amp:.55},
 {n:'KARA ORMAN',s:'YAĞMUR VE ÇAM KOKUSU',sky:["#0f2028", "#28525a", "#6fa09a", "#d4e4c8"],far:'#7fa8a0',mid:'#38636a',near:'#10262c',gr:["#1c2c28", "#101a1a", "#070b0c"],amb:'#8fabb8',k:'orman',len:20000,moon:'#f4fbe4',rain:1,amp:1},
 {n:'DEMİR GEÇİT',s:'TÜNELLERE DİKKAT',sky:["#121a34", "#34507e", "#8aaad0", "#eef2f4"],far:'#92aed0',mid:'#4a658f',near:'#17223e',gr:["#5a6c92", "#222c48", "#0b0f1c"],amb:'#a0acd0',k:'dag',len:22000,moon:'#ffffff',snow:1,amp:1.35},
 {n:'BATAKLIK',s:'ÖNDEN GELİYORLAR',sky:["#161a14", "#3f4a2c", "#8f9150", "#e2d48e"],far:'#939458',mid:'#545c34',near:'#1b2210',gr:["#262c14", "#14180c", "#080a05"],amb:'#a9ad8c',k:'batak',len:23000,moon:'#fff4b4',fog:1,amp:.6},
 {n:'LİMAN YOLU',s:'RAY KASABI PEŞİNDE',sky:["#180a1e", "#5a1b3e", "#c83e3c", "#ffa860"],far:'#c2503e',mid:'#6e2440',near:'#240e20',gr:["#281824", "#160e16", "#09060a"],amb:'#ab94c0',k:'liman',len:22000,moon:'#ffd09a',rain:1,amp:.8}];
const SND={on:true,ac:null,init(){if(this.ac){if(this.ac.state=='suspended')this.ac.resume();return}try{
  const a=this.ac=new(window.AudioContext||window.webkitAudioContext)();this.m=a.createGain();this.m.gain.value=.5;this.m.connect(a.destination);
  const n=this.nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=n;s.loop=true;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=170;const g=this.rum=a.createGain();g.gain.value=.22;s.connect(f).connect(g).connect(this.m);s.start();
  for(const q of[55,55.4,82.3]){const o=a.createOscillator(),l=a.createBiquadFilter(),v=a.createGain();o.type='sawtooth';o.frequency.value=q;l.type='lowpass';l.frequency.value=210;v.gain.value=.045;o.connect(l).connect(v).connect(this.m);o.start()}
  this.mi=0;setInterval(()=>this.music(),1700)}catch(e){this.ac=null}},
 music(){if(!this.on||document.hidden||typeof G=='undefined'||G.paused)return;const s=[220,261.6,329.6,246.9,220,196,174.6,164.8];const i=this.mi++;if(i%8<6)this.tone(s[i%8]*(i%16>7?.5:1),1.6,'triangle',.05,s[i%8]*(i%16>7?.5:1))},
 noise(d,f,g,type='lowpass',f2){if(!this.ac||!this.on)return;const a=this.ac,t=a.currentTime,s=a.createBufferSource(),b=a.createBiquadFilter(),v=a.createGain();s.buffer=this.nb;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(v).connect(this.m);s.start(t,Math.random());s.stop(t+d)},
 tone(f,d,type,g,f2){if(!this.ac||!this.on)return;const a=this.ac,t=a.currentTime,o=a.createOscillator(),v=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(this.m);o.start(t);o.stop(t+d)},
 play(k){switch(k){
  case'tabanca':this.noise(.13,2600,.5,'lowpass',300);this.tone(190,.09,'square',.12,60);break;
  case'pompali':this.noise(.34,1900,.9,'lowpass',120);this.tone(110,.2,'square',.2,35);break;
  case'tufek':this.noise(.09,3200,.4,'lowpass',500);this.tone(150,.06,'square',.1,70);break;
  case'taret':this.noise(.1,1500,.55,'lowpass',200);this.tone(95,.09,'sawtooth',.2,45);break;
  case'keskin':this.noise(.5,3400,1,'lowpass',140);this.tone(240,.3,'square',.2,40);break;
  case'alev':this.noise(.16,700,.3,'lowpass',1500);break;
  case'bomba':this.tone(150,.16,'sine',.5,60);this.noise(.14,700,.5);break;
  case'tesla':this.tone(R(900,1500),.12,'sawtooth',.09,180);this.noise(.16,4200,.4,'highpass');break;
  case'scream':this.tone(780,.9,'sawtooth',.1,1350);this.tone(1130,.8,'square',.05,700);this.noise(.8,2600,.2,'bandpass');break;
  case'spit':this.tone(330,.16,'sine',.2,120);this.noise(.14,1200,.3,'bandpass');break;
  case'clang':this.tone(R(620,760),.07,'square',.07,400);this.noise(.05,3200,.25,'bandpass');break;
  case'reload':this.tone(900,.03,'square',.06);setTimeout(()=>this.tone(600,.04,'square',.07),130);break;
  case'empty':this.tone(1200,.03,'square',.05);break;
  case'hit':this.noise(.07,900,.3,'bandpass');break;
  case'kill':this.noise(.2,600,.5,'lowpass',100);this.tone(130,.25,'sawtooth',.07,45);break;
  case'growl':this.tone(R(70,110),.5,'sawtooth',.06,R(45,60));break;
  case'hurt':this.tone(260,.2,'sawtooth',.16,90);this.noise(.12,700,.4);break;
  case'kick':this.noise(.12,500,.5,'lowpass',150);break;
  case'boom':this.noise(.8,900,1.2,'lowpass',50);this.tone(80,.6,'sine',.6,25);break;
  case'clack':this.noise(.05,420,.16,'bandpass');break;
  case'bump':this.noise(.3,380,.9,'lowpass',80);this.tone(70,.2,'square',.16,38);break;
  case'whistle':for(const f of[440,554,659])this.tone(f,1.3,'triangle',.09,f*.97);this.noise(1.2,2400,.07,'bandpass');break;
  case'metal':this.tone(310,.4,'square',.09,190);this.noise(.3,2600,.3,'bandpass');break;
  case'coal':this.noise(.25,800,.4,'bandpass',300);break;
  case'fire':this.noise(.7,500,.5,'lowpass',1300);break;
  case'heal':this.tone(520,.14,'triangle',.12,700);setTimeout(()=>this.tone(780,.2,'triangle',.12),110);break;
  case'ui':this.tone(480,.05,'square',.06);break;
  case'buy':this.tone(620,.06,'square',.07);setTimeout(()=>this.tone(930,.1,'square',.07),70);break;
 }}};
