// WORLD: tren fiziği, oyuncu, zombiler, olaylar. x = trene göre konum, h = vagon zemininden yükseklik.
const G={state:'menu',t:0,paused:false,stage:0,dist:0,v:200,press:.8,coal:14,scrap:0,kills:0,hp:100,max:100,
 wagons:[],loose:[],zs:[],bul:[],par:[],corp:[],tnt:[],flt:[],acid:[],pud:[],arc:[],rage:0,seen:{},stray:null,opp:null,tun:null,bumps:[],boss:null,shake:0,flash:0,ban:null,cam:{x:0,y:0},amp:.6,hint:'',hintT:0,fade:0,used:{}};
let P={};
const mkW=(t,o={})=>({t,len:t=='loko'?LL:WL,x:0,hop:0,hv:0,y0:0,s:0,hp:100,cd:0,n:t=='yolcu'?8:0,kits:3,loot:1,heat:0,lock:0,ta:Math.PI,open:0,shk:0,npc:[0,1,2,3,4,5].map(()=>RI(0,3)),...o});
function layout(){let r=G.wagons[0];r.x=0;for(let i=1;i<G.wagons.length;i++){const w=G.wagons[i];w.x=r.x-GAP-w.len;r=w}}
const tail=()=>G.wagons[G.wagons.length-1];
const wagAt=x=>{for(const w of G.wagons)if(x>=w.x&&x<=w.x+w.len)return w;return null};
const gapAt=x=>{for(let i=0;i<G.wagons.length-1;i++)if(x<G.wagons[i].x&&x>G.wagons[i+1].x+G.wagons[i+1].len)return i;return -1};
const roofH=(w,x)=>w.t=='loko'&&x>w.x+CAB?32:ROOF;
const hills=wx=>(44*Math.sin(wx/560)+15*Math.sin(wx/215+1))*G.amp;
const railAt=x=>172-hills(G.dist+x);
const wy=(w,x)=>w.y0+w.s*(x-w.x)-w.hop;
function poseW(w){const a=railAt(w.x+24)-(w.ha||0),b=railAt(w.x+w.len-24)-(w.hb||0);w.s=(b-a)/(w.len-48);w.y0=a-w.s*24-18}
function baseY(x){const w=wagAt(x);if(w)return wy(w,x);const i=gapAt(x);
  if(i>=0){const a=G.wagons[i],b=G.wagons[i+1],l=b.x+b.len;return lerp(wy(b,l),wy(a,a.x),(x-l)/(a.x-l))}return railAt(x)-18}
const zy=z=>z.lw?wy(z.lw,z.x):baseY(z.x);
const gaps=()=>{const r=[];for(let i=0;i<G.wagons.length-1;i++)r.push(G.wagons[i].x-GAP/2);return r};
const hatch=w=>w.x+(w.t=='loko'?CAB/2:WL/2);
const wayp=()=>[...gaps(),...G.wagons.map(hatch)];
const inTun=x=>G.tun&&x>G.tun.x&&x<G.tun.x+G.tun.len;

function banner(a,b='',c='#e8dcc0',d=3){G.ban={a,b,c,t:d,d}}
function float(x,y,s,c='#e8dcc0'){for(let i=0;i<6&&G.flt.some(f=>Math.abs(f.y-y)<9&&Math.abs(f.x-x)<48);i++)y-=9;G.flt.push({x,y,s,c,t:1})}
function part(x,y,n,o){for(let i=0;i<n;i++)G.par.push({x,y,vx:R(-(o.s||60),o.s||60)+(o.vx||0),vy:R(-(o.s||60),(o.s||60)*.3)+(o.vy||0),t:R(.3,o.l||.8),c:Array.isArray(o.c)?pick(o.c):o.c,z:o.z||1,g:o.g===undefined?260:o.g,e:o.e||0,w:o.w||0,gr:o.gr||0})}
const blood=(x,y,n,d=0)=>part(x,y,n,{c:['#7a1418','#8a181a','#4e0c12'],s:62,vx:d*62,z:1.3,l:.7});

function move(e,dt,tall){ // döner: engellendi mi
  const px=e.x,ph=e.h;let bl=false;e.x+=e.vx*dt;const L=G.wagons[0],cx=L.x+CAB;
  if(px>cx&&e.x<=cx&&e.h<ROOF-1&&e.h>=20){e.x=cx+.1;bl=true}
  if(px<=cx&&e.x>cx&&e.h<32){e.x=cx;bl=true}
  if(e.x>L.x+L.len-6){e.x=L.x+L.len-6;bl=true}
  let w=wagAt(e.x);const pw=wagAt(px);
  if(w&&!pw&&e.h<roofH(w,e.x)-.5&&e.h+tall>ROOF-2){e.x=px;w=null;bl=true}
  e.vy-=(e.vy<0?830:640)*dt;e.h+=e.vy*dt;e.gr=false;
  if(w){const r=roofH(w,e.x);
    if(ph>=r-.6&&e.h<=r&&e.vy<=0){e.h=r;e.vy=0;e.gr=true}
    else if(ph<r-.6&&e.vy>0&&e.h+tall>r-3){e.h=Math.max(0,r-3-tall);e.vy=0}
    if(e.h<=0){e.h=0;e.vy=0;e.gr=true}
    if(e.vy<=0&&e.h>28&&!e.gr&&(e===P||e.k)){const t=propTop(e.x,ph,2);if(t>28&&e.h<=t){e.h=t;e.vy=0;e.gr=true}}}
  else if(gapAt(e.x)>=0&&e.h<=0&&ph>-4){e.h=0;e.vy=0;e.gr=true}
  return bl}

/* ---------- oyuncu ---------- */
const GUNS={tabanca:{n:'TABANCA',mag:12,cd:.2,rl:.85,dmg:20,n1:1,sp:.02,kb:60},pompali:{n:'POMPALI',mag:6,cd:.68,rl:1.3,dmg:15,n1:7,sp:.13,kb:170,cap:36,rf:18},tufek:{n:'TÜFEK',mag:32,cd:.085,rl:1.35,dmg:15,n1:1,sp:.045,kb:45,cap:192,rf:96},
 keskin:{n:'KESKİN NİŞANCI',mag:5,cd:.95,rl:1.7,dmg:85,n1:1,sp:.003,kb:150,cap:30,rf:10,prc:5},
 alev:{n:'ALEV MAKİNESİ',mag:60,cd:.045,rl:1.8,dmg:3.5,n1:1,sp:.13,kb:6,cap:240,rf:120},
 bomba:{n:'BOMBAATAR',mag:4,cd:.8,rl:1.9,dmg:95,n1:1,sp:.02,kb:0,cap:16,rf:6},
 tesla:{n:'ŞİMŞEK TÜFEĞİ',mag:16,cd:.3,rl:1.6,dmg:24,n1:1,sp:0,kb:20,cap:80,rf:32}};
const GK=['tabanca','pompali','tufek','keskin','alev','bomba','tesla'];
const refill=()=>{for(const k in P.g)if(k!='tabanca')P.g[k].r=Math.min(capOf(k),P.g[k].r+GUNS[k].rf)};
function newPlayer(){const gs={};for(const k in SAVE.guns)gs[k]={m:magOf(k),r:k=='tabanca'?1/0:GUNS[k].rf};
  P={x:-60,h:0,vx:0,vy:0,face:-1,aim:Math.PI,st:'free',grip:1,gun:SAVE.guns[SAVE.gun]?SAVE.gun:'tabanca',g:gs,cd:0,rl:0,inv:0,kick:0,an:0,tnt:2+SAVE.ck.cep,hold:0,rec:0,mz:0,gr:true,gp:.2,mb:0,ab:0,sq:0,sv:0,ln:0,ct2:.1,cv:0,fv:0,coy:0,jb:0}}
const plvl=()=>P.st=='under'?-1:P.h>28?1:0;
function hurt(d,dir=0){if(P.inv>0||G.state!='play')return;d*=(1-.08*SAVE.ck.zirh)*DIF.dm[G.stage];G.hp-=d;P.inv=.55;G.shake=Math.max(G.shake,5);G.flash=.25;P.vx+=dir*90;blood(P.x,baseY(P.x)-P.h-16,8,dir);SND.play('hurt');
  if(G.hp<=0){G.hp=0;gameOver('ZOMBİLER SENİ PARÇALADI')}}
function shoulder(){return[P.x,baseY(P.x)-P.h-22]}
function fire(){const k=P.gun,d=GUNS[k],g=P.g[k];if(P.cd>0||P.rl>0)return;if(g.m<=0){reload();return}
  g.m--;P.cd=d.cd;P.rec=1;P.mz=.05;const[x,y]=shoulder(),a=P.aim,len=k=='tabanca'?13:22,M=[x+Math.cos(a)*24,y+Math.sin(a)*24];
  if(k=='bomba')G.tnt.push({x,y,vx:Math.cos(a)*330,vy:Math.sin(a)*330-40,t:2,r:0,imp:1,d:d.dmg*gd(k)});
  else if(k=='tesla')zap(M[0],M[1],a,d.dmg*gd(k));
  else if(k=='alev')for(let i=0;i<2;i++){const q=a+R(-d.sp,d.sp),s=R(230,300);G.bul.push({x,y,vx:Math.cos(q)*s,vy:Math.sin(q)*s,d:d.dmg*gd(k)*.6,kb:d.kb*.6,t:R(.36,.42),ox:x,oy:y,skip:24,fl:1,hs:[]})}
  else for(let i=0;i<d.n1;i++){shot(x,y,a+R(-d.sp,d.sp),d.dmg*gd(k),d.kb,len);G.bul[G.bul.length-1].g=k;if(d.prc)Object.assign(G.bul[G.bul.length-1],{prc:d.prc,hs:[]})}
  if(k!='alev'&&k!='tesla')part(x+Math.cos(a)*6,y+Math.sin(a)*6,1,{c:'#d8a63c',vx:-Math.cos(a)*40,vy:-60,s:20});{const q={pompali:46,keskin:60,bomba:42}[k]||0;P.vx-=Math.cos(a)*q}G.shake=Math.max(G.shake,k=='pompali'?3.5:k=='keskin'?5:k=='alev'?.6:1.2);SND.play(k);if(g.m<=0)reload()}
function shot(x,y,a,d,kb,off){// namlu duvarın öbür yanına geçmesin
  G.bul.push({x,y,vx:Math.cos(a)*720,vy:Math.sin(a)*720,d,kb,t:.7,ox:x,oy:y,skip:off})}
// şimşek: nişana en yakın zombiden başlar, yakındakilere sıçrar
function zap(mx,my,a,d){const l=plvl(),pos=z=>[z.x,zy(z)-z.h-(isCr(z)?6:15)],hit=[];let x=mx,y=my;
  const ok=z=>!z.dead&&!hit.includes(z)&&(z.st=='chase'||z.st=='front'||z.st=='side'?l==1:(z.h>24)==(l==1)||!wagAt(z.x));
  let best=null,bs=1e9;for(const z of G.zs)if(ok(z)){const[u,v]=pos(z),D=Math.hypot(u-P.x,v-my),da=Math.abs(Math.atan2(Math.sin(Math.atan2(v-my,u-P.x)-a),Math.cos(Math.atan2(v-my,u-P.x)-a)));if(D<165&&(da<.38||D<26&&Math.cos(a)*(u-P.x)>0)){const s=D+da*160;if(s<bs){bs=s;best=z}}}
  const b=G.boss;if(!best&&b&&b.st!='die'&&Math.hypot(b.x-P.x,railAt(b.x)-40-my)<175&&Math.cos(a)*(b.x-P.x)>0){G.arc.push({a:[x,y],b:[b.x,railAt(b.x)-44],t:.12});hurtBoss(d*1.8);return}
  if(!best){G.arc.push({a:[x,y],b:[x+Math.cos(a)*70,y+Math.sin(a)*70],t:.08});return}
  for(let n=0;n<5&&best;n++){const[u,v]=pos(best);G.arc.push({a:[x,y],b:[u,v],t:.14});hit.push(best);best.stun=.55;hurtZ(best,d*Math.pow(.88,n));part(u,v,3,{c:['#9af4ff','#fff'],s:70,e:1,l:.2});x=u;y=v;best=null;bs=72;for(const z of G.zs)if(ok(z)){const[p,q]=pos(z),D=Math.hypot(p-x,q-y);if(D<bs){bs=D;best=z}}}}
function dropShield(z,d){if(!(z.shield>0)&&z.v==1)return;z.shield=0;z.v=1;z.stun=.5;SND.play('metal');G.corp.push({door:1,x:z.x,y:zy(z)-z.h-14,vx:d*110,vy:-130,r:0,vr:d*8,t:2.5,f:1});float(z.x,zy(z)-z.h-34,'KALKAN DÜŞTÜ','#d8a63c')}
function reload(){const d=GUNS[P.gun],g=P.g[P.gun];if(P.rl>0||g.m>=magOf(P.gun))return;if(g.r<=0){if(P.cd<=0){SND.play('empty');P.cd=.35;say('MERMİ BİTTİ! SİLAH VAGONUNDAN AL (1: TABANCA)')}return}P.rl=P.rlm=rlOf(P.gun);SND.play('reload')}
function kick(){if(P.kick>0||P.st!='free')return;P.kick=.42;SND.play('kick');const d=P.face;let hit=0;
  for(const z of G.zs)if(!z.lw&&(z.st=='on'||z.st=='climb'||z.st=='side')&&Math.abs(z.h-P.h)<26&&(z.x-P.x)*d>-6&&Math.abs(z.x-P.x)<30){z.kb=d*(z.k=='sisko'?120:260)*(1+.12*SAVE.ck.tekme);z.scr=z.spw=0;if(z.shield>0){dropShield(z,d);z.kb=d*150}z.vy=z.st=='on'?80:0;z.atk=0;z.pw=120;z.hy=16;if(z.st!='on')killZ(z,d,2);else{hurtZ(z,12+14*SAVE.ck.tekme,d);if(!z.dead){jolt(z,d,8);knock(z,d,R(.95,1.25))}}hit=1}
  if(kickProps(d)){hit=1;SND.play('hit')}if(P.gr)P.vx+=d*(hit?15:55);if(hit)G.shake=3}
function throwTnt(){if(P.tnt<=0){say('TNT YOK');return}P.tnt--;const[x,y]=shoulder(),dx=IN.wx-x,dy=IN.wy-y,p=clamp(Math.hypot(dx,dy)*2.1,90,330);G.tnt.push({x,y,vx:Math.cos(P.aim)*p,vy:Math.sin(P.aim)*p-70,t:1.5,r:0})}
function boom(x,y,r,d,self=1){SND.play('boom');G.shake=Math.max(G.shake,9);G.par.push({x,y,vx:0,vy:0,t:.12,c:'#fff3c8',z:r*1.1,g:0,e:1,ring:1});
  part(x,y,26,{c:['#ffd25a','#ff8a2a','#c43a1c'],s:150,z:3,e:1,l:.6,g:60});part(x,y,14,{c:['#2a2530','#3a3540'],s:60,z:4,g:-40,l:1.4,w:.4});
  for(const z of G.zs.slice())if(Math.hypot(z.x-x,zy(z)-z.h-13-y)<r+8){const s=Math.sign(z.x-x)||1;z.pw=150;z.hy=10;hurtZ(z,d,s,1);if(!z.dead){z.kb+=s*150/massZ(z);jolt(z,s,9);if(z.st=='on'&&z.gr){z.vy=90/massZ(z);z.gr=false}knock(z,s,R(1,1.5))}}
  if(G.boss&&Math.hypot(G.boss.x-x,railAt(G.boss.x)-35-y)<r+26)hurtBoss(d*1.2);
  blast(x,baseY(x)-y,r,Math.min(260,150+d*.6));
  if(self&&Math.hypot(P.x-x,baseY(P.x)-P.h-13-y)<r*.75)hurt(22,Math.sign(P.x-x))}
function climb(to,x,then,x1){P.c1=x1;P.cs=0;P.st='climb';P.ct=to;P.cx=x;P.cn=then;P.vx=P.vy=0;P.hold=0}
function say(s,t=2.6){G.hint=s;G.hintT=t}

function interact(){ // {l:etiket,h:basılı tutma süresi,f}
  if(P.st=='turret')return{l:'TARETTEN İN',h:0,f:leaveT};
  if(P.st!='free'||!P.gr)return null;const w=wagAt(P.x),l=plvl();
  if(!w){const i=gapAt(P.x);return i>=0&&l==0?{l:'ARKAYI SÖK: '+G.wagons.slice(i+1).map(q=>WT[q.t].n.split(' ')[0]).join('+'),h:1.1,red:1,f:()=>uncouple(i)}:null}
  const q=P.x-w.x;
  if(l==1)return w.t=='silah'&&Math.abs(q-112)<14?{l:'TARETE GEÇ',h:0,f:()=>mountT(w)}:null;
  if(w.t=='loko'&&q>34)return{l:G.coal>0?'KÖMÜR AT ('+G.coal+')':'KÖMÜR BİTTİ',h:.55,f:()=>{if(G.coal<=0)return;G.coal--;G.press=Math.min(1,G.press+.17);SND.play('coal');SND.play('fire');part(w.x+54,wy(w,w.x+54)-18,12,{c:['#ff8a2a','#ffd25a'],s:50,e:1,g:-60});G.used.coal=1}};
  if(w.t=='silah'&&q>34&&q<72)return w.cd>0?{l:'SANDIK BOŞ '+Math.ceil(w.cd)+'S',h:9e9,f(){}}:{l:'MERMİ AL',h:.6,f:()=>{w.cd=26;refill();SND.play('reload');float(P.x,baseY(P.x)-34,'+MERMİ','#d8a63c')}};
  if(w.t=='silah'&&q>=116&&q<146)return w.tcd>0?{l:'TNT YOK '+Math.ceil(w.tcd)+'S',h:9e9,f(){}}:{l:'TNT AL',h:.6,f:()=>{w.tcd=30;P.tnt=Math.min(5+SAVE.ck.cep,P.tnt+2);SND.play('reload');float(P.x,baseY(P.x)-34,'+2 TNT','#ff8a5a')}};
  if(w.t=='revir'&&q>26&&q<72)return{l:w.kits>0?'YARANI SAR ('+w.kits+')':'SARGI BİTTİ',h:1,f:()=>{if(w.kits<=0||G.hp>=G.max)return;w.kits--;G.hp=Math.min(G.max,G.hp+45);SND.play('heal');float(P.x,baseY(P.x)-34,'+45 CAN','#7ad08a')}};
  if(w.t=='yuk'&&q>28&&q<120)return w.loot>0?{l:'SANDIKLARI KARIŞTIR',h:1.2,f:()=>{w.loot--;const s=RI(14,24);G.scrap+=s;P.tnt=Math.min(5+SAVE.ck.cep,P.tnt+1);G.coal+=2;SND.play('buy');float(P.x,baseY(P.x)-34,'+'+s+' HURDA +TNT +2 KÖMÜR','#d8a63c')}}:null;
  return null}
function uncouple(i){const ws=G.wagons.splice(i+1);if(!ws.length)return;const cut=G.wagons[i].x-GAP+3;let lost=0;ws.forEach(w=>lost+=w.n);
  G.loose.push({ws,v:12});let k=0;for(const z of G.zs)if(z.x<cut&&(z.st=='on'||z.st=='climb'||z.st=='side'||z.st=='under')){z.lw=ws.reduce((a,b)=>Math.abs(a.x+75-z.x)<Math.abs(b.x+75-z.x)?a:b);k++}
  P.x=Math.max(P.x,G.wagons[i].x+7);SND.play('metal');SND.play('boom');G.shake=6;part(cut+6,baseY(cut)+4,20,{c:['#ffd25a','#fff3c8'],s:120,e:1});
  if(G.stray){G.stray=null}
  banner(ws.length>1?ws.length+' VAGON GERİDE KALDI':WT[ws[0].t].n+' GERİDE KALDI',lost?lost+' YOLCUYU KAYBETTİN':k?k+' ZOMBİ ONUNLA GİTTİ':'','#ff7a5a',2.6);G.used.cut=1}

function updPlayer(dt){updPl(dt);animP(dt)}
function updPl(dt){
  P.cd-=dt;P.inv-=dt;P.kick-=dt;P.mz-=dt;P.rec*=Math.pow(.000002,dt);P.an+=dt;
  if(P.rl>0){P.rl-=dt;if(P.rl<=0){const d=GUNS[P.gun],g=P.g[P.gun],n=Math.min(magOf(P.gun)-g.m,g.r);g.m+=n;g.r-=n}}
  const[sx,sy]=shoulder();P.aim=Math.atan2(IN.wy-sy,IN.wx-sx);
  const ax=(IN.k.d?1:0)-(IN.k.a?1:0);
  if(P.st=='vault'){updVault(dt);return}
  if(P.st=='climb'){P.x+=clamp(P.cx-P.x,-90*dt,90*dt);const d=P.ct-P.h,up=d>0;P.cs=appr(P.cs||0,up?104*(.72+.4*Math.abs(Math.sin(P.h*.17))):150,dt*700);const s=P.cs*dt;P.h+=clamp(d,-s,s);if(P.ct==ROOF&&P.h>=ROOF-15&&up){P.x=P.cx;vault(P.c1===undefined?P.cx:P.c1,P.cn);return}if(Math.abs(d)<=s){if(!up)P.sv=4;P.h=P.ct;P.st='free';P.vy=0;P.cn&&P.cn()}return}
  if(P.st=='turret'){updTurret(dt);return}
  if(P.st=='under'){P.grip-=dt/(9+2.5*SAVE.ck.kol);P.x=clamp(P.x+ax*62*dt,tail().x+8,G.wagons[0].x+CAB);P.vx=ax*62;P.h=-15;if(ax)P.face=ax;
    if(R()<dt*7)part(P.x+R(-8,8),baseY(P.x)+17,2,{c:['#ffd25a','#ff8a2a'],vx:-90,s:30,e:1,l:.3});
    const i=gapAt(P.x);if((IN.k.w||IN.hit.w||IN.hit.sp)&&i>=0){climb(0,G.wagons[i].x-GAP/2);return}
    if(P.grip<=0){const g=gaps().sort((a,b)=>Math.abs(a-P.x)-Math.abs(b-P.x))[0];P.inv=0;hurt(28);say('KOLLARIN DAYANMADI!');P.grip=.3;if(g!==undefined)P.x=g;P.h=0;P.st='free'}return}
  P.grip=Math.min(1,P.grip+dt/7);
  {const top=ax*106*(1+.06*SAVE.ck.hiz)*(ax*P.face<0?.86:1);P.vx=appr(P.vx,top,dt*(P.gr?(ax&&ax*P.vx>=0?820:1050):ax?430:120))}{const c=Math.cos(P.aim);if(Math.abs(c)>.07)P.face=c>0?1:-1}
  const l=plvl(),w=wagAt(P.x),gi=gapAt(P.x),onH=w&&Math.abs(P.x-hatch(w))<11;
  P.coy=P.gr?.09:P.coy-dt;P.jb=IN.hit.sp?.12:P.jb-dt;
  if(P.jh&&P.vy>70&&!IN.k.sp&&!IN.k.w){P.vy*=.55;P.jh=0}if(P.vy<=0)P.jh=0;
  if(P.jb>0&&P.coy>0&&!P.gr){P.vy=215;P.coy=P.jb=0;P.jh=IN.k.sp}
  if(P.gr){
    if((IN.k.w||IN.hit.w)&&gi>=0&&l==0&&!inTun(P.x)){const f=IN.k.a?-1:IN.k.d?1:P.face,a=G.wagons[gi],b=G.wagons[gi+1];climb(ROOF,P.x,null,f>0?a.x+5:b.x+b.len-5);return}
    if(IN.hit.w&&l==0&&onH&&!inTun(P.x)){climb(ROOF,hatch(w));return}
    if((IN.k.w||IN.k.s)&&l==0&&inTun(P.x)&&IN.hit.w)say('TÜNELDE ÇATIYA ÇIKILMAZ!');
    if(IN.hit.s&&l==1&&onH){climb(0,hatch(w));return}
    if(IN.hit.s&&l==0&&gi>=0){climb(-15,G.wagons[gi].x-GAP/2,()=>P.st='under');G.used.under=1;return}
    if(P.jb>0||(IN.hit.w&&!onH&&gi<0)){P.vy=215;P.gr=false;P.coy=P.jb=0;P.jh=IN.k.sp||IN.k.w;P.sv=-5}}
  move(P,dt,26);
  if(P.h<-12&&!P.gr&&P.x<tail().x){P.inv=0;P.x=tail().x+10;P.h=0;P.vy=0;P.vx=0;hurt(24);say('RAYA DÜŞTÜN! SON ANDA TUTUNDUN')}
  if(IN.fire||IN.hit.fire)fire();
  if(IN.hit.kick)kick();if(IN.hit.r)reload();if(IN.hit.g)throwTnt();doE(dt)}
function doE(dt){const it=G.it=interact();if(!it||!IN.k.e){P.hold=0;if(!IN.k.e)P.eu=0;return}if(P.eu)return;P.hold+=dt;if(P.hold>=it.h){P.hold=0;P.eu=it.h?0:1;it.f()}}

/* ---------- zombiler ---------- */
const ZT={yuruyen:{hp:42,s:36,d:10,sc:1},kosucu:{hp:28,s:80,d:8,sc:1},sisko:{hp:130,s:25,d:18,sc:3},ziplayan:{hp:38,s:58,d:11,sc:2},zirhli:{hp:125,s:32,d:14,sc:3},
 kalkanli:{hp:60,s:34,d:12,sc:3},tukuren:{hp:44,s:40,d:7,sc:3},ciglikci:{hp:46,s:44,d:6,sc:4},surungen:{hp:26,s:52,d:7,sc:2}};
const NEWZ={kalkanli:['KALKANLI','ÖNDEN KURŞUN İŞLEMEZ: TEKMEYLE KALKANI DÜŞÜR'],tukuren:['TÜKÜREN','UZAKTAN ASİT ATAR: BİRİKİNTİYE BASMA'],ciglikci:['ÇIĞLIKÇI','BAĞIRMADAN VUR, YOKSA SÜRÜYÜ ÇAĞIRIR'],surungen:['SÜRÜNGEN','TRENİN ALTINA DA GİRER: AŞAĞI NİŞAN AL'],sisko:['ŞİŞKO','ÖLÜNCE PATLAR: YAKLAŞTIRMA'],ziplayan:['ZIPLAYAN','ÜSTÜNE ATLAR: HAVADAYKEN VUR'],zirhli:['ZIRHLI','GÖVDESİ SAĞLAM: KAFAYA NİŞAN AL']};
// tür: bölüme göre ağırlık (1..5. bölüm)
const MIXZ={yuruyen:[52,34,26,22,18],kosucu:[34,24,18,18,18],sisko:[5,7,7,7,8],surungen:[9,11,10,13,11],ziplayan:[0,10,9,9,10],kalkanli:[0,8,10,10,11],tukuren:[0,6,8,10,6],zirhli:[0,0,8,6,9],ciglikci:[0,0,3,4,3]};
function kind(){const s=G.stage;let t=0,q;for(const k in MIXZ)t+=MIXZ[k][s];q=R(t);for(const k in MIXZ)if((q-=MIXZ[k][s])<0)return k=='surungen'&&s==0&&G.dist<4500||k=='ciglikci'&&G.zs.some(z=>z.k==k)?'yuruyen':k;return'yuruyen'}
const prog=()=>clamp(G.dist/ST[G.stage].len,0,1);
function spawn(k,st,x,h,o={}){const t=ZT[k];const z={k,v:RI(0,SPR[k].length-1),st,x,h,vx:0,vy:0,hp:t.hp*(DIF.hp[G.stage]*(1+.25*prog())),s:t.s*R(.85,1.2),kb:0,atk:0,an:R(9),f:1,fl:0,cd:R(1,3),gj:0,eat:0,...o};z.hp0=z.hp;if(k=='kalkanli'){z.v=0;z.shield=150}G.zs.push(z);return z}
function hurtZ(z,d,dir=0,ex=0){if(z.dead)return;if(ex&&z.shield>0)dropShield(z,dir||1);z.hp-=d;z.fl=.09;z.hn=(z.hn||0)+1;z.hr=dir;z.hh=z.hy||15;z.hg=clamp(d/15,.45,1.9)/Math.sqrt(massZ(z));jolt(z,dir,clamp(d*.13,.6,6));part(z.x+dir*3,zy(z)-z.h-(z.hy||15),2,{c:'#4a0d10',s:16,vx:dir*46,z:.6,g:30,l:.38,gr:4});blood(z.x,zy(z)-z.h-15,4,dir);if(z.hp<=0)killZ(z,dir,ex);else if(ex==1&&R()<.6)R()<.6?cutLeg(z,dir||1):cutArm(z,dir||1)}
function killZ(z,dir=0,ex=0){if(z.dead)return;z.dead=1;G.kills++;const sc=ZT[z.k].sc;G.scrap+=DIF.sc*sc*(G.wagons.some(w=>w.t=='yuk')?1.5:1);const y=zy(z)-z.h;
  blood(z.x,y-14,ex?22:12,dir);SND.play('kill');if(!goreDeath(z,dir,ex)&&(ex!=1||R()<.4))G.corp.push({z,x:z.x,y:y-13,vx:dir*70+R(-20,20),vy:R(-150,-80),r:0,vr:R(-7,7),t:2.5,f:z.f});
  if(z.k=='sisko'){part(z.x,y-14,20,{c:['#9ab83a','#6a8a2a'],s:110,z:2});setTimeout(()=>boom(z.x,y-12,34,55),0)}}
function updZ(z,dt){if(z.dead)return;const T=ZT[z.k];z.an+=dt;z.fl-=dt;z.cd-=dt;
  if(z.burn>0){z.burn-=dt;z.hp-=15*gd('alev')*dt;if(R()<dt*22)part(z.x+R(-5,5),zy(z)-z.h-R(2,isCr(z)?10:24),1,{c:['#ffd25a','#ff8a2a','#c43a1c'],s:14,vy:-40,z:2,e:1,g:-60,l:.45});if(z.hp<=0){killZ(z);return}}
  if(!G.seen[z.k]&&NEWZ[z.k]&&!z.lw&&!G.ban&&!G.tun&&!G.boss&&Math.abs(z.x-P.x)<170){G.seen[z.k]=1;banner('YENİ: '+NEWZ[z.k][0],NEWZ[z.k][1],'#c8ff5a',3.4)}
  if(R()<dt*.05&&Math.abs(z.x-P.x)<200)SND.play('growl');
  if(z.lw)return;if((z.crl||z.noa)&&bleed(z,dt))return;
  if(z.st=='chase'){const t=tail(),tx=t.x-8;z.f=1;z.x+=(z.k=='kosucu'?88:62)*(1.25-.5*G.press)*dt;z.h=-18;
    if(z.air){z.h=z.ah+=z.avh*dt;z.avh-=640*dt;z.x=Math.min(tx,z.x+45*dt);if(z.avh<25){z.air=0;z.x=tx;z.st='climb';z.tv=5;z.to=plvl()==1||R()<.35?ROOF:0;z.edge=1}}else if(z.x>=tx-13){z.air=1;z.ah=-18;z.avh=170}return}
  if(z.st=='front'){z.f=1;z.x-=G.v*dt;z.h=-18;if(z.x<z.tx){if(R()<.8){z.st='side';z.x=z.tx;z.h=-6;z.f=pick([1,-1])}else{killZ(z,-1,1)}}else if(z.tx<0&&z.x<LL&&z.x>LL-20&&R()<.02)killZ(z,-1,1);return}
  if(z.st=='side'){z.h+=(24+G.stage*3)*dt;if(inTun(z.x)){killZ(z,-1,1);return}if(z.h>=roofH(wagAt(z.x)||tail(),z.x)){z.h=roofH(wagAt(z.x)||tail(),z.x);z.st='on';z.vy=0}return}
  if(z.st=='climb'){const d=z.to-z.h,s=(z.to<z.h?130:50*(.35+1.05*Math.abs(Math.sin(z.an*5.5))))*dt;z.h+=clamp(d,-s,s);if(z.to==ROOF&&z.h>25&&inTun(z.x)){killZ(z,-1,1);return}
    if(Math.abs(d)<=s){z.h=z.to;z.st=z.to<0?'under':'on';z.vy=0;if(z.edge){pullUp(z,tail().x+5);z.edge=0}else if(z.to==ROOF&&!wagAt(z.x))pullUp(z,z.x+(P.x>z.x?1:-1)*(GAP/2+4))}return}
  if(z.st=='under'){z.h=-15;z.x=Math.max(z.x,tail().x+6);const on=P.st=='under';let tx=P.x;if(!on){const g=gaps().sort((a,b)=>Math.abs(a-z.x)-Math.abs(b-z.x))[0];if(g===undefined)return;tx=g;if(Math.abs(g-z.x)<3){z.st='climb';z.to=0;return}}
    const dx=tx-z.x;z.f=Math.sign(dx)||1;if(on&&Math.abs(dx)<15){if(z.cd<0){z.cd=1;z.atk=.2;hurt(T.d,z.f)}}else z.x+=z.f*46*dt;z.atk-=dt;return}
  if(z.rag){updRag(z,dt);return}
  if(z.pu){const u=z.pu;u.t+=dt/.34;z.h=u.h;z.f=Math.sign(u.b-u.a)||1;z.x=lerp(u.a,u.b,ease(Math.min(1,u.t)));z.mv=0;if(u.t>=1){z.pu=null;z.gr=true}return}
  // trenin üstünde / içinde
  const L=z.h>28?1:0,pl=plvl(),w=wagAt(z.x);let tx=P.x,tl=pl,go=0;
  if(pl==-1&&z.k=='surungen'){if(z.gr&&L==0){const i=gapAt(z.x);if(i>=0){z.st='climb';z.to=-15;z.x=G.wagons[i].x-GAP/2;return}}tl=0;tx=gaps().sort((a,b)=>Math.abs(a-P.x)-Math.abs(b-P.x))[0]??P.x}
  else if(pl==-1){tl=L;const y=G.wagons.find(q=>q.t=='yolcu'&&q.n>0);if(y){tx=y.x+75;tl=0}else tx=z.x+Math.sin(z.an*.5+z.v)*30}
  if(L==0&&w&&w.t=='yolcu'&&w.n>0&&(pl!=0||Math.abs(P.x-z.x)>45)){z.eat+=dt;if(z.eat>1&&Math.abs(z.x-w.x-75)>40)go=Math.sign(w.x+75-z.x);if(z.eat>6){z.eat=0;w.n--;SND.play('hurt');blood(z.x+8,wy(w,z.x)-10,14);float(z.x,wy(w,z.x)-32,'-1 YOLCU','#ff6a4a');say('YOLCULARI YİYORLAR!')}}
  else if(L==0&&w&&w.t=='loko'&&pl!=0&&pl!=-1){G.press=Math.max(0,G.press-dt*.03);if(R()<dt)say('ZOMBİ KAZANI BOZUYOR!')}
  else if(z.gr){const dx=tx-z.x;
    if(tl==L){if(pl==L&&Math.abs(dx)<(z.k=='sisko'?17:13)&&Math.abs(z.h-P.h)<22){z.f=Math.sign(dx)||1;if(z.atk<=0&&z.cd<0)z.atk=.5}
      else if(Math.abs(dx)>4)go=Math.sign(dx);
      if(z.k=='ziplayan'&&!z.crl&&pl==L&&Math.abs(dx)>42&&Math.abs(dx)<120&&z.cd<0){z.cd=2.4;z.vy=L?185:110;z.lp=Math.sign(dx)*165;z.gr=false;SND.play('growl')}}
    else{let b=null,bd=1e9;for(const q of wayp()){const d=Math.abs(q-z.x)+Math.abs(q-tx);if(d<bd){bd=d;b=q}}
      if(b!==null){if(Math.abs(b-z.x)<4){z.x=b;z.st='climb';z.to=tl?ROOF:0;if(tl&&inTun(z.x)){z.st='on'}else return}go=Math.sign(b-z.x)}}}
  // özel saldırılar
  const D=Math.abs(P.x-z.x);
  if(z.k=='tukuren'&&!z.crl&&pl==L&&pl>=0){if(z.spw>0){go=0;z.f=Math.sign(P.x-z.x)||1;z.spw-=dt;if(z.spw<=0){z.cd=R(2,2.8);const x=z.x+z.f*8,y=zy(z)-z.h-20,t=clamp(D/170,.3,.9);G.acid.push({x,y,vx:(P.x-x)/t,vy:(baseY(P.x)-P.h-12-y)/t-130*t,t:2});SND.play('spit')}}
    else if(D>34&&D<150&&z.gr){if(z.cd<0)z.spw=.55;if(D<115)go=0}}
  if(z.k=='ciglikci'&&!z.lw&&!z.crl){if(z.scr>0){go=0;z.scr-=dt;if(R()<dt*9)G.par.push({x:z.x+z.f*6,y:zy(z)-z.h-20,vx:0,vy:0,t:.3,c:'#ff5a7a',z:2,g:0,e:1,gr:70,halo:1});if(z.scr<=0){z.cd=9;G.rage=5;G.shake=5;const n=Math.min(3+(G.stage>3?1:0),34-G.zs.length);for(let i=0;i<n;i++)spawn('kosucu','chase',tail().x-150-i*20,-18);say('ÇIĞLIK SÜRÜYÜ KUDURTTU!')}}
    else if(D<165&&z.gr&&z.cd<0){z.scr=1.15;z.f=Math.sign(P.x-z.x)||1;SND.play('scream')}else if(D<70&&D>20&&pl==L)go=-Math.sign(P.x-z.x)*(wagAt(z.x-Math.sign(P.x-z.x)*14)?1:0)}
  if(z.dn>0)z.stun=Math.max(z.stun||0,.05);
  if(z.stun>0){z.stun-=dt;go=0;z.atk=0;z.hitd=0;z.scr=z.spw=0}
  if(z.atk>0){z.atk-=dt;go=0;if(z.atk<.2&&!z.hitd){z.hitd=1;if(z.gr)z.kb+=z.f*42;if(plvl()==L&&Math.abs(P.x-z.x)<19&&Math.abs(z.h-P.h)<24)hurt(T.d*(z.crl?.7:z.noa?.65:1),z.f)}if(z.atk<=0){z.hitd=0;z.cd=.5}}
  z.mv=z.mv||0;if(go&&go*z.mv>=-6)z.f=go;
  if(z.gr){z.lp=0;const pace=z.k=='kosucu'||z.k=='ziplayan'||isCr(z)?1:.62+.6*Math.abs(Math.sin((z.gp||0)*TAU));z.mv=appr(z.mv,go*z.s*pace*(G.rage>0?1.3:1),dt*(ACC[z.k]||100)*(go?1:1.8));z.vx=z.mv+(wagAt(z.x)?.s||0)*110;if(L==1&&tl==1&&go){const nx=z.x+go*5;if(!wagAt(nx)&&gapAt(nx)>=0){if(z.gj!=Math.round(gapAt(nx))+1){z.gj=gapAt(nx)+1;z.trip=z.crl||R()<.18}if(!z.trip){z.vy=128;z.vx=go*104;z.mv=z.lp=go*104}}else if(wagAt(nx))z.gj=0}}
  else z.vx=z.lp||z.mv;
  z.vx+=z.kb;z.kb*=Math.pow(z.gr?.02:.2,dt);if(z.gr&&L==1&&!go&&!z.kb&&!wagAt(z.x+z.vx*dt))z.vx=0;
  if(z.gr&&L==1&&z.kb&&Math.abs(z.kb)<115&&z.vx*z.kb>0&&!wagAt(z.x+Math.sign(z.kb)*3)){z.kb=z.vx=0;z.tv+=Math.sign(z.x-P.x)*2.5}if(Math.abs(z.kb)<5)z.kb=0;
  const b=move(z,dt,isCr(z)?12:24);if(b&&z.gr&&z.h>20)z.vy=210;if(b)z.lp=0;
  if(z.dead)return;if(!z.gr&&z.lp&&z.k=='ziplayan'&&Math.abs(P.x-z.x)<12&&Math.abs(P.h-z.h)<20&&plvl()>=0)hurt(9,Math.sign(z.lp));
  if(z.h<-14&&!wagAt(z.x)){killZ(z,-1,0);float(z.x,railAt(z.x)-30,'RAYA!','#d8a63c')}
  if(L==1&&inTun(z.x)&&z.h>28)killZ(z,-1,1)}

/* ---------- kasap ---------- */
function spawnBoss(){G.boss={x:tail().x-330,hp:DIF.boss,max:DIF.boss,st:'run',t:4,an:0,fl:0};banner('RAY KASABI','ONU VURMAK YETMEZSE ÜSTÜNE VAGON BIRAK','#ff4a2a',4.5);SND.play('boom');SND.play('whistle')}
function hurtBoss(d){const b=G.boss;if(!b||b.st=='die')return;b.hp-=d;b.fl=.07;blood(b.x+R(-10,14),railAt(b.x)-R(20,60),3);if(b.hp<=0){b.st='die';b.t=2.4;SND.play('boom');banner('KASAP DÜŞTÜ','LİMANIN IŞIKLARI GÖRÜNÜYOR','#ffd25a',4)}}
function updBoss(dt){const b=G.boss,t=tail();b.an+=dt;b.fl-=dt;b.t-=dt;
  if(b.st=='die'){b.x-=G.v*.7*dt;if(R()<dt*7)boom(b.x+R(-20,20),railAt(b.x)-R(10,60),20,10,0);if(b.t<=0)arrive();return}
  const far=t.x-120,near=t.x-26;
  if(b.st=='run'){b.x+=clamp(far+Math.sin(b.an*1.3)*22-b.x,-90*dt,90*dt);if(b.t<=0){if(R()<.35&&b.x>far-60){b.st='throw';b.t=.9}else{b.st='lunge';b.t=6}}}
  if(b.st=='throw'){if(b.t<=.4&&!b.th){b.th=1;for(let i=0;i<2;i++){const z=spawn(kind(),'on',t.x+20+i*22,ROOF+20,{vy:170,lp:40});z.gr=false}SND.play('growl')}if(b.t<=0){b.th=0;b.st='run';b.t=R(2.5,4)}}
  if(b.st=='lunge'){b.x+=120*dt;if(b.x>=near){b.x=near;b.st='smash';b.t=.8;b.n=0}else if(b.t<=0){b.st='run';b.t=2}}
  if(b.st=='smash'){b.x=near;if(b.t<=0){b.t=.8;b.n++;t.hp-=17;t.shk=.4;t.hv=70;SND.play('metal');G.shake=7;part(t.x,wy(t,t.x)-20,14,{c:['#ffd25a','#8a8f9a'],s:110});if(P.x<t.x+34&&P.st!='under')hurt(18,1);
      if(t.hp<=0){if(G.wagons.length>1){const n=t.n;if(P.x<t.x+t.len+3){P.x=G.wagons[G.wagons.length-2].x+8;P.h=Math.max(0,P.h);P.st='free';P.inv=0;hurt(15)}uncouple(G.wagons.length-2);G.loose[G.loose.length-1].v=70;G.loose[G.loose.length-1].no=1}else{G.hp=0;gameOver('KASAP LOKOMOTİFİ PARÇALADI')}b.n=9}
      if(b.n>=3){b.st='run';b.t=R(4,6);b.x-=20}}}}

/* ---------- olaylar ---------- */
function evBump(n=1){for(let i=0;i<n;i++)G.bumps.push({w:G.dist+LL+G.v*2.6+i*230,big:R(105,150)});say('BOZUK RAY! ÇATIDAYSAN SIÇRA',2.4)}
function evTunnel(){G.tun={w:G.dist+LL+G.v*4.6,len:RI(1500,2100),x:9e9};banner('TÜNEL!','ÇATIDAN İN: VAGONA GİR YA DA ALTINA SAKLAN','#ffd25a',4.2);SND.play('whistle')}
function evOpp(){G.opp={x:700,n:6,t:0,left:4+G.stage};banner('KARŞIDAN TREN!','İÇİ ZOMBİ DOLU, ÇATIYA ATLAYACAKLAR','#ff9a5a',3);SND.play('whistle')}
function evStray(){if(G.wagons.length>=8)return evHorde();const have=G.wagons.map(w=>w.t),t=pick(['yolcu','silah','revir','yuk','komur'].filter(k=>!have.includes(k)))||pick(['yolcu','yuk','silah']);const w=mkW(t,{n:t=='yolcu'?RI(3,6):0});w.x=tail().x-560;G.stray=w;poseW(w);banner('BAŞIBOŞ VAGON','ARKADAN GELİYOR, TRENE BAĞLANACAK','#9ad0c0',3)}
function evHorde(){const n=8+G.stage*2;for(let i=0;i<n;i++)spawn(R()<.75?'kosucu':'yuruyen','chase',tail().x-230-i*17-R(12),-18);banner('SÜRÜ GELİYOR','ARKADAN! TUTAMAZSAN VAGONU SÖK','#ff5a3a',3.4);SND.play('growl')}
function evFront(){const n=5+G.stage*2;for(let i=0;i<n;i++)frontZ(520+i*34);banner('ÖNDEN GELİYORLAR','ÇATIDA KALMA, SIKIŞIRSAN ALTA GİR','#ff9a5a',3)}
function frontZ(x){const w=pick(G.wagons.slice(0,Math.min(4,G.wagons.length)));spawn(kind()=='sisko'?'yuruyen':kind(),'front',x,-18,{tx:w.x+R(16,w.len-16)})}
function events(dt){const s=G.stage,left=ST[s].len-G.dist;
  G.tz-=dt*(1.5-.7*G.press);G.tf-=dt;const cap=20+s*4;
  if(G.tz<0){G.tz=(R(1.9,3.6)-s*.25)*DIF.sp[s]*(G.boss?1.7:1.25-.7*prog());if(G.zs.length<cap)spawn(kind(),'chase',tail().x-R(230,280),-18)}
  if(G.tf<0){G.tf=(R(4.5,8)-s*.8)*DIF.sp[s]*(G.boss?1.7:1.25-.7*prog());if(G.zs.length<cap&&!G.tun)frontZ(R(480,560))}
  G.te-=dt;if(G.te<0&&!G.tun&&!G.opp&&!G.stray&&left>1500&&!G.boss){G.te=R(9,14)-s*.7;
    if(!G.q||!G.q.length){G.q=[[0,1,3,4,0],[1,2,3,4,5,0],[1,0,1,2,4,3,5],[5,2,3,5,4,0],[4,2,1,5,3]][s].slice();if(G.round)G.q.sort(()=>R()-.5);G.round=1}
    [evBump,evTunnel,evOpp,evHorde,evStray,evFront][G.q.shift()](s>1?3:2)}
  if(s==4&&!G.boss&&G.dist>ST[4].len*.5&&!G.tun&&!G.opp&&!G.stray)spawnBoss();
  if(!G.boss&&s<4&&left<=0)arrive()}

function updWorld(dt){
  G.t+=dt;const S=ST[G.stage];
  G.press=Math.max(0,G.press-dt/(78*(1+.18*SAVE.tr.kazan)));G.v+=(lerp(105,250,Math.sqrt(G.press))-G.v)*dt*.6;const od=G.dist;G.dist+=G.v*dt;G.amp+=(S.amp-G.amp)*dt*.3;
  if(Math.floor(G.dist/86)!=Math.floor(od/86)){SND.play('clack')}
  layout();
  for(const w of G.wagons){w.cd-=dt;w.tcd=(w.tcd||0)-dt;w.shk-=dt;w.mz=(w.mz||0)-dt;w.heat=Math.max(0,w.heat-dt*(w.lock?.3:.16));if(w.heat<=.25)w.lock=0;
    susp(w,dt);
    for(const b of G.bumps){const x=b.w-G.dist;for(const q of[w.x+w.len-24,w.x+24])if(x<=q&&x+G.v*dt>q){const k=q>w.x+75?1:.75;w[q>w.x+75?'vb':'va']=b.big*.72;SND.play('bump');G.shake=Math.max(G.shake,3.5);part(q,railAt(q)-3,9,{c:['#ffd25a','#fff3c8'],s:90,vx:-70,e:1});
      if(k==1){const l=w.x,r=w.x+w.len;for(const o of G.body||[])if(!o.gnd&&o.p[2].x>l&&o.p[2].x<r)pokeRag(o,o.p[2].x,o.p[2].h,R(-20,20),R(70,120),60);for(const o of G.prop||[])if(!o.gnd&&o.x>l&&o.x<r)pokeProp(o,o.x+R(-6,6),o.h,R(-15,15),R(60,105));if(P.gr&&P.x>=l&&P.x<=r&&P.st=='free'){P.vy=plvl()?150:95;P.gr=false}
        for(const z of G.zs)if(!z.lw&&z.st=='on'&&z.gr&&z.x>=l&&z.x<=r){z.vy=R(120,190);z.gr=false;if(z.h>28&&R()<.3){z.lp=0;z.toss=1}}
        for(const z of G.zs)if(z.toss||(!z.lw&&z.st=='side'&&z.x>=l&&z.x<=r)){killZ(z,-1,0);z.toss=0}}}}
    poseW(w)}
  G.bumps=G.bumps.filter(b=>b.w-G.dist>tail().x-50);
  for(const g of G.loose){g.v=Math.min(G.v,g.v+(g.no?120:75)*dt);const dx=-g.v*dt;for(const w of g.ws){w.x+=dx;poseW(w)}for(const z of G.zs)if(z.lw&&g.ws.includes(z.lw))z.x+=dx;
    const f=g.ws[0];for(const z of G.zs)if(z.st=='chase'&&!z.lw&&z.x>f.x&&z.x<f.x+f.len)killZ(z,-1,1);
    if(G.boss&&!g.no&&!g.hit&&g.ws[g.ws.length-1].x<G.boss.x+14&&G.boss.st!='die'){g.hit=1;const n=g.ws.length;boom(G.boss.x+20,railAt(G.boss.x)-30,50,10,0);hurtBoss(900*n);G.shake=14;float(G.boss.x,railAt(G.boss.x)-80,'VAGON ÇARPTI!','#ffd25a');G.boss.st=G.boss.hp>0?'run':'die';if(G.boss.hp>0){G.boss.t=5;G.boss.x-=50}g.dead=1;g.ws.forEach(w=>{for(let i=0;i<4;i++)part(w.x+i*40,w.y0-20,10,{c:[WT[w.t].c,WT[w.t].l,'#ff8a2a'],s:150,z:4,l:1.2,vx:-80})})}
    if(g.ws[0].x<tail().x-900)g.dead=1}
  for(const g of G.loose)if(g.dead)G.zs=G.zs.filter(z=>!g.ws.includes(z.lw));G.loose=G.loose.filter(g=>!g.dead);
  if(G.stray){const w=G.stray,t=tail(),gx=t.x-GAP-w.len;w.x+=Math.max(26,(gx-w.x)*.55)*dt;poseW(w);for(const z of G.zs)if(z.st=='chase'&&z.x<w.x+w.len+6&&z.x>w.x)killZ(z,1,1);
    if(w.x>=gx-1){G.wagons.push(w);G.stray=null;layout();t.hv=55;w.hv=80;addProp('sandik',w.x+30,ROOF);addProp('varil',w.x+120,ROOF);G.shake=6;SND.play('metal');for(let i=0;i<2+G.stage;i++){const z=spawn(kind(),'on',w.x+R(12,138),0);z.gr=true}
      if(w.t=='komur')G.coal+=8;banner(WT[w.t].n+' BAĞLANDI',w.t=='yolcu'?w.n+' KİŞİ HÂLÂ HAYATTA, İÇERİYİ TEMİZLE':w.t=='komur'?'+8 KÖMÜR, AMA İÇİ BOŞ DEĞİL':'AMA İÇİ BOŞ DEĞİL','#9ad0c0',3)}}
  if(G.opp){const o=G.opp;o.x-=(G.v+130)*dt;o.t+=dt;const t=tail().x;if(o.left>0&&o.x<60&&o.t>.18){o.t=0;o.left--;const x=clamp(P.x+R(-130,130),t+15,LL-20);const z=spawn(pick(['yuruyen','kosucu',G.stage?'ziplayan':'yuruyen']),'on',x,ROOF+14,{vy:190,lp:-50});z.gr=false}if(o.x<t-1300)G.opp=null}
  if(G.tun){const T=G.tun;T.x=T.w-G.dist;if(P.h>28&&P.st!='under'&&inTun(P.x)){P.inv=0;hurt(38,-1);P.h=0;P.st='free';P.vy=0;say('TÜNEL SENİ ÇATIDAN SÜPÜRDÜ!')}if(T.x+T.len<tail().x-420)G.tun=null}
  updPlayer(dt);if(G.state!='play')return;
  for(const z of G.zs){updZ(z,dt);animZ(z,dt)}bodies(dt);updProps(dt);updTouch(dt);for(const w of G.wagons){w.rk=(w.rk||0)*Math.pow(.00001,dt);if(P.st!='turret'||P.tw!=w){w.sp=0;w.ta+=(w.av||0)*dt;w.av=(w.av||0)*Math.pow(.01,dt)}}
  for(let i=0;i<G.zs.length;i++){const a=G.zs[i];if(a.st!='on'||!a.gr||a.lw)continue;for(let j=i+1;j<G.zs.length;j++){const b=G.zs[j];if(b.st=='on'&&!b.lw&&Math.abs(a.h-b.h)<8){const d=b.x-a.x;const rr=(a.k=='sisko'?7:4.5)+(b.k=='sisko'?7:4.5);if(Math.abs(d)<rr&&!(a.dn>0)&&!(b.dn>0)){const s=d>=0?1:-1,p=s*(rr-Math.abs(d))*5*dt,m=massZ(a),n=massZ(b);a.x-=p*n/(m+n)*2;b.x+=p*m/(m+n)*2;for(const[u,v,e]of[[a,b,s],[b,a,-s]])if(u.kb*e>75&&v.kb*e<40){const q=u.kb*.5*Math.min(1.2,massZ(u)/massZ(v));v.kb+=q;u.kb*=.45;jolt(v,e,5);if(Math.abs(q)>75&&R()<.5)knock(v,e,R(.8,1.1))}}}}}
  G.zs=G.zs.filter(z=>!z.dead);
  if(G.boss)updBoss(dt);if(G.state!='play')return;
  // mermiler
  for(const b of G.bul){b.t-=dt;for(let s=0;s<5&&b.t>0;s++){const px=b.x,ph=baseY(b.x)-b.y;b.x+=b.vx*dt/5;b.y+=b.vy*dt/5;const h=baseY(b.x)-b.y,w=wagAt(b.x);
      for(const z of G.zs){if(z.dead)continue;if(b.hs&&b.hs.includes(z))continue;const zh=zy(z)-b.y,cr=lowZ(z),r=z.k=='sisko'?10:cr?11:b.fl?9:7;if(Math.abs(z.x-b.x)<r&&zh>z.h-(b.fl?4:0)&&zh<z.h+(cr?14:27)){
        if(b.fl){b.hs.push(z);z.burn=2.8;z.hp-=b.d;z.kb+=Math.sign(b.vx)*b.kb;if(z.hp<=0)killZ(z,Math.sign(b.vx));continue}
        if(z.shield>0&&!b.prc&&Math.sign(b.vx)==-z.f){z.shield-=b.d;z.kb+=Math.sign(b.vx)*b.kb*.07;part(b.x,b.y,4,{c:['#ffd25a','#fff3c8'],s:80,e:1,l:.25});SND.play('clang');if(z.shield<=0)dropShield(z,Math.sign(b.vx));b.t=0;break}
        if(b.prc&&z.shield>0)dropShield(z,Math.sign(b.vx));const hd=!cr&&zh>z.h+18,hz=(z.hy=zh-z.h,z.pw=(b.g=='pompali'?Math.min(170,(z.pw>60&&z.ps==G.t?z.pw:55)+22):40+b.kb*.6),z.ps=G.t,hitZone(z,b,zh-z.h,hd,Math.sign(b.vx)));if(z.rag)pokeRag(z.rag,b.x,zh,Math.sign(b.vx)*40,15,10);hurtZ(z,b.d*(hd?1.9:1)*hz*(z.k=='zirhli'&&!hd?.65:1),Math.sign(b.vx));{const hv=z.k=='sisko'||z.k=='zirhli',m=hv?70:170,k=z.kb+Math.sign(b.vx)*b.kb*(hv?.25:.5);z.kb=Math.abs(k)>m&&Math.abs(k)>Math.abs(z.kb)?Math.sign(k)*Math.max(m,Math.abs(z.kb)):k;if(!hv&&!z.dead&&b.g=='pompali'&&Math.abs(z.kb)>=160&&R()<.16)knock(z,Math.sign(b.vx),R(.9,1.2))}if(hd&&z.dead)float(z.x,b.y-10,'KAFA!','#ffd25a');SND.play('hit');if(b.prc&&--b.prc>0){b.hs.push(z);b.d*=.85;continue}b.t=0;break}}
      if(b.t<=0)break;if(bulProp(b)){b.t=0;break}
      if(G.boss&&Math.abs(G.boss.x-b.x)<18&&railAt(b.x)-b.y>4&&railAt(b.x)-b.y<76){hurtBoss(b.d*(railAt(b.x)-b.y>52?1.5:1));b.t=0;break}
      let stop=h<-18;if(w){const r=roofH(w,b.x),in0=ph<r,in1=h<r;if(wagAt(px)==w&&in0!=in1||h<=0&&ph>0)stop=true;if(w.t=='loko'&&b.x>w.x+CAB&&h<32)stop=true}
      if(inTun(b.x)&&h>62)stop=true;
      if(stop){if(b.fl)part(b.x,b.y,1,{c:'#ff8a2a',s:30,e:1,l:.3,g:-40});else part(b.x,b.y,3,{c:['#ffd25a','#fff3c8'],s:50,e:1,l:.25});b.t=0}}}
  G.bul=G.bul.filter(b=>b.t>0);
  for(const t of G.tnt){t.t-=dt;t.r+=dt*9;const ph=baseY(t.x)-t.y;t.vy+=430*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;const h=baseY(t.x)-t.y,w=wagAt(t.x);
    const fl=w?(ph>=roofH(w,t.x)-3?roofH(w,t.x):0):gapAt(t.x)>=0?0:-18;if(t.imp&&(h<fl+2||w&&ph<roofH(w,t.x)-3&&h>roofH(w,t.x)-5&&t.vy<0))t.t=0;else if(h<fl+2){t.y=baseY(t.x)-fl-2;t.vy=-t.vy*.3;t.vx*=.6}else if(w&&ph<roofH(w,t.x)-3&&h>roofH(w,t.x)-5&&t.vy<0)t.vy=20;
    if(R()<.5)part(t.x,t.y-3,1,{c:'#ffd25a',s:20,e:1,l:.2,g:0});
    if(t.t<=0||G.zs.some(z=>!z.dead&&Math.abs(z.x-t.x)<8&&Math.abs(zy(z)-z.h-13-t.y)<14)||G.boss&&Math.abs(G.boss.x-t.x)<16&&t.t<1.4&&railAt(t.x)-t.y<76){t.t=0;boom(t.x,t.y,t.imp?38:46,t.d||120)}}
  G.tnt=G.tnt.filter(t=>t.t>0);
  // asit
  G.rage-=dt;for(const a of G.arc)a.t-=dt;G.arc=G.arc.filter(a=>a.t>0);
  for(const a of G.acid){a.t-=dt;const ph=baseY(a.x)-a.y;a.vy+=260*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;const w=wagAt(a.x),h=baseY(a.x)-a.y;if(R()<.4)part(a.x,a.y,1,{c:'#9ad83a',s:12,l:.3,e:1});
    if(P.st!='under'&&Math.abs(a.x-P.x)<8&&h>P.h&&h<P.h+26){a.t=0;hurt(7,Math.sign(a.vx));part(a.x,a.y,8,{c:['#b8e05a','#7ea832'],s:70,z:2})}
    else{const rf=w?roofH(w,a.x):0,fl=w&&ph>=rf-1?rf:0;if((w||gapAt(a.x)>=0)&&h<=fl){a.t=0;G.pud.push({x:a.x,h:fl,t:3});part(a.x,a.y,7,{c:['#b8e05a','#7ea832'],s:60,z:2})}else if(w&&ph<rf-1&&h>rf-4)a.vy=Math.abs(a.vy)*.3}}
  G.acid=G.acid.filter(a=>a.t>0);
  for(const p of G.pud){p.t-=dt;if(!wagAt(p.x)&&gapAt(p.x)<0)p.t=0;if(P.gr&&P.st=='free'&&Math.abs(P.x-p.x)<9&&Math.abs(P.h-p.h)<3)hurt(3)}G.pud=G.pud.filter(p=>p.t>0);
  // baca dumanı
  if(R()<dt*(22+G.press*26)&&!inTun(124))G.par.push({x:124,y:wy(G.wagons[0],124)-ROOF-6,vx:-G.v*.45,vy:R(-46,-26),t:R(1.1,2.2),c:pick(['#43413f','#54514d','#353331']),z:4,g:-6,e:0,w:0,gr:5});
  if(G.press>.6&&R()<dt*7)part(124,wy(G.wagons[0],124)-ROOF-6,1,{c:'#ff8a2a',vx:-120,vy:-40,s:20,e:1,g:-10,l:1});
  events(dt)}
function updFx(dt){updGore(dt);for(const p of G.par){p.t-=dt;p.x+=(p.vx-(p.w||0)*G.v)*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.gr)p.z+=p.gr*dt}G.par=G.par.filter(p=>p.t>0);if(G.par.length>420)G.par.splice(0,G.par.length-420);
  for(const c of G.corp){c.t-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=430*dt;c.r+=c.vr*dt;const g=railAt(c.x)-4+depX(c.x);if(c.y>g){c.y=g;c.vy=0;c.vx=-G.v;c.vr=0}}G.corp=G.corp.filter(c=>c.t>0);
  for(const f of G.flt){f.t-=dt*.8;f.y-=16*dt}G.flt=G.flt.filter(f=>f.t>0);
  G.shake*=Math.pow(.004,dt);G.flash-=dt;G.hintT-=dt;if(G.ban&&(G.ban.t-=dt)<=0)G.ban=null}
