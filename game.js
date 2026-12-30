// GAME: girdi, bölüm akışı, istasyon, kayıt.
const cv=document.getElementById('c');
const IN={k:{},hit:{},mx:W/2,my:H/2,wx:0,wy:0,fire:false,click:false};
cv.width=W*SS;cv.height=H*SS;
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);for(const c of[cv,document.getElementById('c3')]){c.style.width=W*s+'px';c.style.height=H*s+'px'}}
addEventListener('resize',fit);fit();
const KEY={KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',KeyW:'w',ArrowUp:'w',KeyS:'s',ArrowDown:'s',Space:'sp',KeyE:'e',KeyR:'r',KeyG:'g',KeyF:'kick',Digit1:'1',Digit2:'2',Digit3:'3',Digit4:'4',Digit5:'5',Digit6:'6',Digit7:'7',KeyQ:'q',KeyP:'p',Escape:'p',KeyM:'m',Enter:'enter'};
addEventListener('keydown',e=>{const k=KEY[e.code];if(!k)return;e.preventDefault();SND.init();if(!e.repeat)IN.hit[k]=1;IN.k[k]=1});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)IN.k[k]=0});
addEventListener('blur',()=>{IN.k={};IN.fire=false;if(G.state=='play')G.paused=true});
const mpos=e=>{const r=cv.getBoundingClientRect();IN.mx=clamp((e.clientX-r.left)/r.width*W,0,W);IN.my=clamp((e.clientY-r.top)/r.height*H,0,H)};
addEventListener('pointermove',mpos);
addEventListener('pointerdown',e=>{mpos(e);SND.init();if(e.button==2)IN.hit.kick=1;else{IN.fire=true;IN.hit.fire=1;IN.click=true}});
addEventListener('pointerup',e=>{if(e.button!=2)IN.fire=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(G.state=='play')cycle(e.deltaY>0?1:-1)},{passive:true});
function setGun(k){if(P.g[k]&&P.gun!=k){P.gun=k;P.rl=0;P.cd=.15;SND.play('ui')}}
function cycle(d){const a=GK.filter(k=>P.g[k]);setGun(a[(a.indexOf(P.gun)+d+a.length)%a.length])}

const getBG=i=>{window.D3&&D3.bolum(i)};
const riders=()=>G.wagons.reduce((a,w)=>a+w.n,0);
// sefer: SAVE'den kurulur; bitince rapor -> atölye -> tekrar
function startRun(i){Object.assign(G,{stage:i,dist:0,gib:[],dec:[],body:[],prop:[],zs:[],bul:[],par:[],corp:[],tnt:[],flt:[],acid:[],pud:[],arc:[],loose:[],bumps:[],rage:0,stray:null,opp:null,tun:null,boss:null,ban:null,q:null,round:0,it:null,scrap:0,kills:0,
    tz:3,tf:7,te:i?7:12,amp:ST[i].amp,press:.85,v:210,hintT:0,shake:0,flash:0,seen:SAVE.seen,used:SAVE.used,coal:12+4*SAVE.tr.komur,paused:false,state:'play',fade:1});
  G.max=G.hp=100+20*SAVE.ck.can;G.wagons=SAVE.wagons.map(([t,n])=>mkW(t,{n}));applyLook();newPlayer();layout();G.wagons.forEach(poseW);seedProps();
  P.x=G.wagons.length>2?hatch(G.wagons[2]):30;P.h=ROOF;P.inv=1;SAVE.sel=i;IN.fire=false;IN.k={};getBG(i);camSnap();banner('BÖLÜM '+(i+1)+': '+ST[i].n,ST[i].s,'#e8dcc0',3.5);SND.play('whistle')}
function newGame(){SAVE=fresh0();store();startRun(0)}
function arrive(){if(G.state!='play')return;G.state='arrive';G.st=0;G.boss=null;G.paused=false;for(const z of G.zs.slice())if(!z.lw)killZ(z,-1,0);G.zs=[];G.acid=[];G.bul=[];P.st=='turret'&&(P.st='free');if(P.st!='free'){P.st='free';P.h=0}G.stn=G.dist+LL+330;banner(G.stage==4?'LİMAN GÖRÜNDÜ':'İSTASYON',ST[G.stage].n+' GERİDE KALDI','#ffd25a',3.4);SND.play('whistle')}
function finishRun(win,why){const i=G.stage,first=win&&i>=SAVE.ch&&!SAVE.done,p=win?1:clamp(G.dist/ST[i].len,0,.99),old=SAVE.best[i];
  const L=[['MESAFE %'+Math.floor(p*100),Math.round(p*(45+i*15))],['TOPLANAN HURDA ('+G.kills+' LEŞ)',Math.round(G.scrap)]];
  if(win){L.push(['YOLCULAR ('+riders()+')',riders()*3]);if(first)L.push(['BÖLÜM ÖDÜLÜ',80+i*40])}else if(p>old+.02&&old>0)L.push(['YENİ REKOR',15+i*5]);
  G.rep={win,why,i,p,old,L,sum:L.reduce((a,q)=>a+q[1],0),first,add:0};SAVE.best[i]=Math.max(old,p);SAVE.kills+=G.kills;SAVE.runs++;SAVE.scrap+=G.rep.sum;SAVE.gun=P.gun;
  if(win&&i==SAVE.ch){let add=0;SAVE.wagons=G.wagons.map(w=>{if(w.t=='yolcu'){const n=Math.min(12-w.n,RI(2,4));w.n+=n;add+=n}return[w.t,w.n]});G.rep.add=add;if(i<4){SAVE.ch=i+1;SAVE.sel=i+1}else{SAVE.done=1;G.rep.r=riders()}}
  store();G.st=0;G.paused=false;G.state=win&&i==4?'win':'report';if(G.state=='win')SND.play('whistle')}
function gameOver(s){if(G.state=='play')finishRun(false,s)}
function goGarage(){G.state='garage';Object.assign(G,{par:[],flt:[],arc:[],pud:[],dec:[],zs:[],body:[],gib:[],prop:[],loose:[],acid:[],tnt:[],bul:[],boss:null,tun:null,opp:null});G.st=0;G.tab=G.tab||'kar';getBG(SAVE.sel);G.fade=.6}
function camSnap(){G.cam.x=P.x-W/2;G.cam.y=baseY(P.x)-P.h*.55-150}
function cam(dt){const lx=(IN.mx-W/2)*.42,ly=(IN.my-H/2)*.2;const tx=P.x-W/2+lx,ty=clamp(baseY(P.x)-Math.max(P.h,0)*.55-150+ly,-160,90);const k=1-Math.pow(.004,dt);G.cam.x+=(tx-G.cam.x)*k;G.cam.y+=(ty-G.cam.y)*k;IN.wx=G.cam.x+W/2+(IN.mx-W/2)/VZ;IN.wy=G.cam.y+H/2+(IN.my-H/2)/VZ}
function hints(){if(G.hintT>0)return;const u=G.used,d=G.dist;
  if(G.press<.3)say('BASINÇ DÜŞÜYOR! LOKOMOTİFE GİT, KAZANA KÖMÜR AT',1.5);
  else if(G.stage==0){if(d<900)say('A/D YÜRÜ  FARE NİŞAN  SOL TIK ATEŞ',1);else if(d<2100)say('KAPAKTA S: VAGONA GİR  W: ÇATIYA ÇIK',1);else if(d<3300&&!u.under)say('VAGON ARASINDA S: TRENİN ALTINA GİR',1);else if(d<4400)say('SAĞ TIK / F: TEKMEYLE RAYA AT  G: TNT',1);else if(d<6000&&!u.cut)say('VAGON ARASINDA E BASILI TUT: ARKAYI SÖK',1)}}
function step(dt){
  if(IN.hit.m){SND.on=!SND.on;if(SND.m)SND.m.gain.value=SND.on?.5:0}
  if(G.state=='play'){if(IN.hit.p)G.paused=!G.paused;
    if(!G.paused){for(let k=1;k<8;k++)if(IN.hit[k])setGun(GK[k-1]);if(IN.hit.q)cycle(1);cam(dt);updWorld(dt);updFx(dt);hints();for(const w of G.wagons)w.open=lerp(w.open,plvl()<=0?1:0,1-Math.pow(.002,dt))}}
  else{G.st=(G.st||0)+dt;G.t+=dt;
    if(G.state=='menu'){G.dist+=G.v*dt;layout();G.wagons.forEach(poseW);updFx(dt);G.cam.x=-215+Math.sin(G.t*.12)*-150;G.cam.y=railAt(G.cam.x+W/2)-160;if(R()<dt*26)G.par.push({x:124,y:wy(G.wagons[0],124)-ROOF-6,vx:-95,vy:R(-46,-26),t:R(1.1,2.2),c:pick(['#4b4655','#3a3642']),z:3,g:-6,gr:5})}
    else if(G.state=='arrive'){const left=G.stn-G.dist-150;G.v=clamp(left*1.1,0,G.v);G.dist+=G.v*dt;layout();G.wagons.forEach(poseW);P.vx=0;if(P.h<ROOF&&!wagAt(P.x)&&gapAt(P.x)<0)P.x=tail().x+20;P.vy=0;cam(dt);updFx(dt);if(G.st>4.2)finishRun(true)}}
  G.fade=Math.max(0,G.fade-dt*1.4)}
function menu(){Object.assign(G,{state:'menu',gib:[],dec:[],body:[],prop:[],stage:Math.min(SAVE.ch,4),amp:.6,v:200,zs:[],acid:[],pud:[],arc:[],bul:[],tnt:[],corp:[],loose:[],bumps:[],flt:[],tun:null,opp:null,boss:null,stray:null,ban:null,paused:false,stn:0});applyLook();newPlayer();G.wagons=fresh0().wagons.map(([t,n])=>mkW(t,{n}));layout();G.wagons.forEach(poseW);getBG(G.stage)}
let last=0,acc=0;
// kare hızı uzun süre düşük kalırsa çözünürlük bir kademe iner
let slow=0,seen=0;function pace(d){if(d>.09||d<=0||document.hidden)return;seen++;if(d>.0205)slow++;if(seen<120)return;if(slow>66)D3.yavas();seen=slow=0}
function endInput(){IN.hit={};IN.click=false}
function frame(t){requestAnimationFrame(frame);const d=Math.min(.1,(t-last)/1000||0);last=t;if(!window.D3||D3.oran<1){acc=0;IN.hit={};IN.click=false;bekle();return}acc+=d;pace(d);let n=0;while(acc>=1/60&&n<6){step(1/60);IN.hit={};acc-=1/60;n++}if(n){draw();IN.click=false}}
