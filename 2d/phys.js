// PHYS: ağırlık, ivme ve denge. Oyuncu animasyon durumu, taret, zombi devrilmesi, düşen cesetler.
const appr=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d),ease=k=>k*k*(3-2*k);
const MASS={sisko:3,zirhli:1.9,kalkanli:1.4,kosucu:.85,ziplayan:.8,surungen:.7},massZ=z=>MASS[z.k]||1;
const ACC={sisko:45,zirhli:80,kalkanli:80,kosucu:230,ziplayan:240,surungen:200,ciglikci:130}; // birim/sn²
const lowZ=z=>isCr(z)||z.dn>.3;
/* ---------- oyuncu ---------- */
// tırmanış sonu: kenara tutunup kendini çeker. cx: çıktığı yer, vx1: ayağını basacağı yer
function vault(x1,then){P.st='vault';P.vk=0;P.v0=P.x;P.v1=x1;P.cn=then;P.vh0=P.h}
function updVault(dt){P.vk=Math.min(1,P.vk+dt/.27);const k=P.vk;P.h=lerp(P.vh0,P.ct,ease(Math.min(1,k*1.35)));P.x=lerp(P.v0,P.v1,ease(clamp((k-.3)/.7,0,1)));if(k>=1){P.x=P.v1;P.h=P.ct;P.st='free';P.vy=0;P.gr=true;P.sq=.35;P.cn&&P.cn()}}
function animP(dt){const vx=P.vx,ax=(vx-(P.ov||0))/Math.max(dt,.001),air=!P.gr&&P.st=='free',v=Math.abs(vx);
  if(air)P.fv=Math.min(P.fv||0,P.vy);else if(P.fv<-60){const k=clamp(-P.fv/280,0,1);P.sv=k*9;if(k>.4){part(P.x,baseY(P.x)-P.h-1,Math.round(k*7),{c:['#6a6470','#4a4652'],s:38,z:2,g:-10,l:.45,gr:5});SND.play('hit')}P.fv=0}else P.fv=0;
  P.sv=(P.sv||0)+(-190*(P.sq||0)-19*(P.sv||0))*dt;P.sq=clamp((P.sq||0)+P.sv*dt,-.2,1);
  P.ab=lerp(P.ab||0,air?1:0,1-Math.exp(-dt*(air?13:24)));P.mb=lerp(P.mb||0,v>7?1:0,1-Math.exp(-dt*14));
  if(!air&&v>2)P.gp=(P.gp||0)+vx*P.face*dt/STR(vx);
  const st=Math.floor((P.gp||0)*2);if(st!=P.stp&&v>70&&!air){part(P.x-Math.sign(vx)*4,baseY(P.x)-P.h-1,1,{c:'#5a5460',s:14,z:1.5,g:-8,l:.3})}P.stp=st;
  P.ln=lerp(P.ln||0,clamp(vx*P.face*.028+clamp(ax,-900,900)*P.face*.0028,-4,5),1-Math.exp(-dt*11));
  const want=clamp(vx*P.face/115+(air?P.vy*-.002:0)+(P.h>28?.22:0),-.55,1.15);P.cv=(P.cv||0)+((want-(P.ct2||0))*120-13*(P.cv||0))*dt;P.ct2=(P.ct2||0)+P.cv*dt;P.ov=vx}
/* ---------- taret: ağır namlu, yanına yürüyüp iki elle tutulur ---------- */
const TH=14,TB=14; // eksen yüksekliği, oyuncunun eksene uzaklığı
function mountT(w){P.st='turret';P.tw=w;P.mt=0;P.sd=P.x<w.x+112?1:-1;P.sx=P.sd;w.av=0;P.rl=0}
function leaveT(){P.st='free';P.gr=false;P.vy=95;P.vx=-(P.sd||1)*45;P.cd=.15;P.face=Math.cos(P.aim)>0?1:-1}
function updTurret(dt){const w=P.tw;if(!G.wagons.includes(w)){P.st='free';return}
  const px=w.x+112,py=wy(w,px)-ROOF-TH,c=IN.wx-px;if(Math.abs(c)>10)P.sd=c>0?1:-1;P.sx=appr(P.sx,P.sd,dt*5.5);
  const tx=px-P.sx*TB,ox=P.x;P.x=appr(P.x,tx,dt*110);P.h=ROOF;P.gr=true;P.vy=0;P.vx=(P.x-ox)/Math.max(dt,.001);P.face=P.sx>0?1:-1;
  P.mt=appr(P.mt,Math.abs(P.x-tx)<3?1:.25,dt*4.5);
  // açı "yukarı"dan ölçülür: namlu çatının içinden değil üstünden döner
  const wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),u=wr(w.ta+Math.PI/2),t=clamp(wr(Math.atan2(IN.wy-py,c)+Math.PI/2),-2.08,2.08);
  w.av=clamp((w.av||0)+((t-u)*230-24*(w.av||0))*P.mt*dt,-9,9)*(P.mt<.5?.8:1);w.ta=clamp(u+w.av*dt,-2.1,2.1)-Math.PI/2;
  const on=IN.fire&&!w.lock&&P.mt>=1;w.sp=appr(w.sp||0,on?1:0,dt*(on?7:3));w.brl=(w.brl||0)+w.sp*dt*30;
  if(on&&w.sp>.85&&P.cd<=0){P.cd=.065;w.heat+=.019/(1+.12*SAVE.tr.taret);if(w.heat>=1){w.lock=1;say('TARET AŞIRI ISINDI!')}w.mz=.04;w.rk=Math.min(3.2,(w.rk||0)+1.7);w.av+=R(-.5,.5);
    shot(px,py,w.ta+R(-.03,.03),19+5*SAVE.tr.taret,70,24);G.bul[G.bul.length-1].g='taret';G.par.push({x:px,y:py+1,vx:-Math.cos(w.ta)*30+R(-20,20),vy:R(-90,-50),t:.7,c:'#d8a63c',z:1.5,g:420,e:0,w:.15,gr:0});SND.play('taret');G.shake=Math.max(G.shake,1.6)}
  if(P.mt>.5&&(IN.hit.w||IN.hit.s||IN.hit.sp)){leaveT();return}doE(dt)}
function turret(w){const x=w.x+112,y=wy(w,x)-ROOF,X=x-cx,Y=y-cy;g.save();g.transform(1,w.s,0,1,0,-X*w.s);const r0=new Ras(0,0,g);for(const s of[-1,1])r0.poly([[X+s*9,Y-.6],[X+s*1,Y-11],[X+s*3.4,Y-11.6],[X+s*11,Y-.6]],'#4a4e5a',{sharp:1,w:1});r0.poly([[X-10,Y],[X-9,Y-2.4],[X+9,Y-2.4],[X+10,Y]],'#4a4e5a',{sharp:1,w:1});r0.cap(X,Y-3,2,X,Y-TH,1.7,'#6c7280',{w:1,st:1});g.restore();
  g.save();g.translate(X,Y-TH);g.rotate(w.ta);if(Math.cos(w.ta)<0)g.scale(1,-1);const r=-(w.rk||0),q=new Ras(0,0,g);q.cap(-13+r,-2,.9,-6+r,-2,.9,'#3c404a',{w:.8,st:1});q.cap(-13+r,2,.9,-6+r,2,.9,'#3c404a',{w:.8,st:1});q.cap(-12.5+r,-3,1.2,-12.5+r,3,1.2,'#7a5434',{w:.8,st:1});
  drawTur(g,-9+r,-7);if(w.heat>.5){g.globalAlpha=clamp(w.heat-.3,0,1);g.fillStyle='#ff5a1e';g.fillRect(12+r,-3,14,2);g.fillRect(12+r,1,14,2);g.globalAlpha=1}
  if(w.mz>0)muzzle(g,27,0,1.5+hash(w.brl*7|0)*.5,'#ffc04a');g.restore()}
/* ---------- zombi ---------- */
// darbe: gövde savrulur, hız kesilir; yeterince sertse yere serilir
function jolt(z,dir,p){const m=massZ(z);z.tv=clamp((z.tv||0)+dir*p/m,-13,13);z.mv=(z.mv||0)*clamp(1-p*.045/m,.55,1)}
function animZ(z,dt){if(z.dead)return;const L=(ZG[z.k]||ZG.yuruyen).L*(z.crl?.8:1);z.tl=z.tl||0;z.tv=z.tv||0;
  let v=z.st=='on'?z.mv||0:z.st=='chase'?(G.v*.35+70)*z.f:z.st=='under'?46*z.f:0;const rate=clamp(v*z.f/L,-5,5);if(z.st!='on'||z.gr)z.gp=(z.gp===undefined?R():z.gp)+rate*dt;
  if(z.rag){z.dn-=dt;return}
  if(z.dn>0){z.dn-=dt;const up=z.dn<.4;z.tv+=((up?0:z.dd*1.5)-z.tl)*(up?70:58)*dt-z.tv*(up?11:6)*dt;if(z.tl*z.dd>1.52&&z.tv*z.dd>0){if(Math.abs(z.tv)>2.5&&!z.th){z.th=1;SND.play('hit');part(z.x,zy(z)-z.h-1,5,{c:['#6a6470','#4a4652'],s:40,z:2,g:-10,l:.4,gr:5})}z.tv*=-.25;z.tl=1.52*z.dd}}
  else{z.th=0;const w=wagAt(z.x),ac=clamp(((z.mv||0)-(z.om||0))/Math.max(dt,.001),-260,260);let t=ac*.0009+(z.gr&&w?w.s*.5:0)+clamp(z.kb,-160,160)*.0016;if(!z.gr&&z.st=='on')t+=clamp(z.vx,-90,90)*.0022;if(z.atk>0&&!isCr(z))t+=z.f*(z.atk>.2?-.16:.2);if(isCr(z))t*=.2;z.tv+=(t-z.tl)*120*dt-z.tv*11*dt}
  z.tl+=z.tv*dt;z.om=z.mv||0}
// kenardan çatıya/içeri çıkış: ışınlanma yok
// iç içe geçme yok: oyuncu ile zombi birbirini iter, şişko oyuncuyu da kaydırır
function bodies(dt){if(P.st!='free'&&P.st!='turret')return;for(const z of G.zs){if(z.dead||z.lw||z.st!='on'||!z.gr||z.pu||z.rag||z.dn>.3||Math.abs(z.h-P.h)>14)continue;const d=z.x-P.x,r=z.k=='sisko'?16:isCr(z)?10:12;if(Math.abs(d)>=r)continue;const s=d>=0?1:-1,o=(r-Math.abs(d))*Math.min(1,dt*14);z.x+=s*o;if(z.mv*s<0)z.mv*=.7;if(z.k=='sisko'&&P.st=='free'&&P.gr){const x=P.x-s*o*.5;if(wagAt(x)||!wagAt(P.x))P.x=x}}}
function pullUp(z,x1){z.pu={a:z.x,b:x1,h:z.h,t:0}}
function drawZ(z){if(z.rag){z.ex=null;drawRag(z.rag);return}const y=zy(z)-z.h,S=zspr(z),F=z.f>0?1:-1;let s,i;const cyc=o=>{const a=o.r,n=a.length;return Math.floor((((z.gp||0)%1)+1)%1*n)%n};
  if(z.pu){s=S.climb;i=1}else if(z.st=='side'||z.st=='climb'||z.air){s=S.climb;i=Math.floor(z.air?1:z.an*11)}else if(z.dn>.4){s=S.walk;i=Math.floor(z.an*3)%2}else if(z.scr>0||z.spw>0){s=S.hit;i=z.scr>0?Math.floor(z.an*14)%2:z.spw<.2?1:0}else if(z.atk>0){s=S.hit;i=z.atk<.24?1:0}else if(z.st=='front'){s=S.hit;i=0}else{s=S.walk;i=cyc(s)}
  const a=s.r;let im=a[i%a.length];const e=im.eye,t=z.tl||0,X=z.x-cx,Y=y-cy-Math.abs(Math.sin(t))*3.5,c=Math.cos(t),n=Math.sin(t);if(e){const ex=e[0]*F;z.ex=X+ex*c-e[1]*n;z.ey=Y+ex*n+e[1]*c}else z.ex=null;if(z.fl>0)im=white(im);
  g.save();g.translate(X,Y);g.rotate(t);g.scale(F,1);img(g,im,-20,-36);g.restore()}
