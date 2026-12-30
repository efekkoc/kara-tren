// GORE: kopan uzuvlar, patlayan kafalar, dağılan gövdeler. Çizim + fizik + kurallar.
const SURP={skin:'#a89c90',coat:'#54685a',pants:'#4e6254',hair:'#2a2224',shoe:'#2a2320',eye:'#ff9a3a'};
const palOf=(k,v)=>k=='surungen'?SURP:ZP[k][v],isCr=z=>z.k=='surungen'||z.crl,MEAT='#8a1a1e',BONE='#e0d6ba';
/* ---------- yaralı hâller: gerektiğinde çizilir, sonra saklanır ---------- */
const HURTS={};
function hurtSpr(k,v,m,part){const id=k+v+m+part;if(HURTS[id])return HURTS[id];const P=palOf(k,v),fast=k=='kosucu'||k=='ziplayan',X={noa:m=='a'||m=='ah'};let s;
  if(m=='c')s=part=='hit'?pack([CRAWL(P,0,1,1),CRAWL(P,3,1,1)]):pack([...Array(14)].map((_,i)=>CRAWL(P,i/14*TAU,0,1)));
  else if(m=='h')s=sheet(P,(t,i)=>({noh:1,nd:1,lean:[-1,1,2,0][i],l1:[.25,.12],l2:[-.28,.1],a1:[.5+i*.22,.3],a2:[.2+i*.2,.4],dy:[0,.4,.8,.4][i]}),4);
  else if(part=='hit')s=sheet(P,(t,i)=>({...X,scr:1,lean:i?5:-1,l1:[.4,.1],l2:[-.4,.2],hx:i?2:0,a2:[i?1.3:2.3,.1]}),2);
  else if(part=='climb')s=sheet(P,t=>({...X,l1:[.5+Math.sin(t)*.5,.9],l2:[.5-Math.sin(t)*.5,.9],a2:[2.7-Math.sin(t)*.4,.1]}),12);
  else s=sheet(P,t=>({...walkPose(k)(t),...X}),24);
  return HURTS[id]=s}
function zspr(z){if(z.k=='surungen'||!(z.crl||z.noa||z.noh))return SPR[z.k][z.v];const m=z.noh?'h':z.crl?'c':'a',f=p=>hurtSpr(z.k,z.v,m,p);return{get walk(){return f('walk')},get hit(){return m=='h'?f('walk'):f('hit')},get climb(){return m=='a'?f('climb'):f('walk')}}}
// oyun sırasında takılma olmasın: her karede bir tane önceden çizilir
const WARM=[];for(const k in ZP)ZP[k].forEach((_,v)=>{if(k=='kalkanli'&&!v)return;WARM.push(()=>gibs(k,v));for(const[m,p]of k=='sisko'?[['a','walk'],['a','hit']]:[['c','walk'],['c','hit'],['h','walk'],['a','walk'],['a','hit'],['a','climb']])WARM.push(()=>hurtSpr(k,v,m,p))});
/* ---------- kopan parçalar ---------- */
const GIBS={};
function gibs(k,v){const id=k+v;if(GIBS[id])return GIBS[id];const P=palOf(k,v),mkr=(w,h,f)=>{const r=new Ras(w,h);f(r);return r.canvas()},stump=(r,x,y,s=2.6)=>{r.ell(x,y,s,s,MEAT);r.box(x-1,y-1,2,2,BONE);r.put(x-s,y+1,'#5a0c10')};
  const f=(P.fat?1.3:0)-(P.thin?.5:0);
  return GIBS[id]={
    head:mkr(34,38,r=>{const g=r.g;r.cap(16,24,2.9,15,29,2.4,P.skin,{l:-.15});r.ell(14.8,30,2.8,2,MEAT,{w:1.1});r.dot(14.8,30,1,BONE);g.save();g.translate(16,17);g.scale(.86,.86);headArt(r,{...P,z:1,seed:v+2},0,0,{scr:1});g.restore()}),
    arm:mkr(30,14,r=>{r.cap(13,7,2.6+f*.4,20,6,2,P.skin);r.cap(6,7,3.3+f*.5,13,7,2.8+f*.4,P.coat);for(const s of[-.6,0,.6]){r.cap(21,6,1.1,24.4,6+s*5,.9,P.skin,{w:1});r.line(24.2,6+s*5,26.4,6.6+s*7,.8,'#2e1e1c')}r.ell(21.4,6,2.5,2.4,P.skin,{w:1});stump(r,4,7)}),
    leg:mkr(34,18,r=>{r.cap(15,7,3.3+f*.4,23,8,2.8,P.pants);r.cap(7,7,4+f*.6,15,7,3.4+f*.5,P.pants);r.cap(21.4,8,3,24,8,3,P.shoe);r.poly([[22,5],[27,4.6],[28,8],[27.6,13],[25,15.4],[22.4,14],[23,10]],P.shoe);stump(r,4.5,7,3.2)}),
    torso:mkr(34,26,r=>{r.ell(28,12.6,3.4,4.6,MEAT);r.ell(5,12.6,3.2,5,MEAT);r.poly([[4,7-f],[12,5-f],[22,6-f*1.4],[29,8],[27,12],[29.6,16],[22,19.4+f*2],[12,20.4+f*1.6],[4,19],[7,13]],P.coat);r.cap(27,12.6,1,31,12,1.1,BONE,{w:.8});r.tear(11,8,11,9,'#5a1a20',v+3);for(let i=0;i<4;i++)r.line(13+i*2.2,9.6,13.4+i*2.2,15.4,1.1,'#ddd0ae');r.splat(15,14,5,'#7a1216',v+4,.6)}),
    helm:P.helmet&&mkr(26,20,r=>{r.poly([[24,13],[23,7],[16,2.6],[8,4],[2.6,10],[3,17],[9,17],[10,13.6]],'#566270');r.inn(g=>{g.fillStyle='rgba(235,245,255,.4)';g.beginPath();g.ellipse(14,6,5,1.5,-.2,0,TAU);g.fill()});r.line(4,14,22,12.6,1.5,'#262a32')})}}
const CHUNK=[0,1,2,3].map(i=>{const r=new Ras(12,12),k=2.4+hash(i)*1.4;r.poly([[6-k,6],[5,6-k],[7+k*.6,5.4-k*.5],[6+k,7],[6.4,6+k*.9],[5-k*.6,7.6]],i==3?'#b05a5a':MEAT,{w:1.1});r.dot(6.6,5,.8,'#e05a52');if(i==1)r.cap(3,6.6,.9,9,6,.8,BONE,{w:.9});if(i==2)r.cap(5.6,3,.8,6,8,.7,BONE,{w:.9});return r.canvas()});
function gib(im,x,h,o={}){(G.gib||(G.gib=[])).push({im,x,h,vx:R(-60,60)+(o.vx||0),vh:R(70,170)+(o.vh||0),r:R(TAU),vr:R(-11,11),t:R(4,7),dr:o.dr||0,rest:0});if(G.gib.length>90)G.gib.splice(0,G.gib.length-90)}
function stain(x,h,w){const W_=wagAt(x);if(!W_)return;h=h>28?roofH(W_,x):0;(G.dec||(G.dec=[])).push({x,h,w,t:R(9,14),s:R(9)});if(G.dec.length>70)G.dec.shift()}
const chunks=(x,h,n,dir,p=1)=>{for(let i=0;i<n;i++)gib(pick(CHUNK),x+R(-4,4),h+R(-4,4),{vx:dir*R(20,110)*p,vh:R(0,60)*p})};
const spray=(x,h,n,dir)=>part(x,baseY(x)-h,n,{c:['#7a1418','#b02022','#d03030','#4e0c12'],s:95,vx:dir*70,vy:-30,z:2,l:.9});
/* ---------- kurallar ---------- */
function cutLeg(z,dir){if(z.crl||z.k=='sisko'||z.k=='surungen'||z.shield>0)return;z.crl=1;gib(gibs(z.k,z.v).leg,z.x,z.h+7,{vx:dir*70,dr:1});chunks(z.x,z.h+6,2,dir,.7);spray(z.x,z.h+7,12,dir);z.s=Math.min(22,z.s*.45);z.stun=Math.max(z.stun||0,.5);z.atk=0;z.spw=z.scr=0;z.lp=0;SND.play('hit');if(z.gr)stain(z.x,z.h,R(5,9))}
function cutArm(z,dir){if(z.noa||z.crl||z.k=='surungen'||z.shield>0)return;z.noa=1;gib(gibs(z.k,z.v).arm,z.x,z.h+17,{vx:dir*80,dr:1});chunks(z.x,z.h+17,1,dir,.7);spray(z.x,z.h+17,9,dir);SND.play('hit')}
// mermi nereye geldi? zh: zombi ayağından yükseklik
function hitZone(z,b,zh,hd,dir){const close=b.g=='pompali'&&Math.abs(b.ox-z.x)<56,big=b.g=='keskin'||b.g=='taret',tough=z.k=='zirhli'?1.7:1,hp0=z.hp0||z.hp;z.die=null;
  if(hd){z.die=close||big?'pop':R()<.5?'pop':R()<.6?'cut':null;if(close)z.hh=1;return close?2.1:1}
  if(isCr(z)){if(close)z.die='burst';return 1}
  if(zh<10.5){z.lg=(z.lg||0)+b.d*(big?1.5:1);if(z.lg>hp0*.34*tough)cutLeg(z,dir)}
  else if(R()<.55){z.ar=(z.ar||0)+b.d;if(z.ar>hp0*.3*tough)cutArm(z,dir)}
  if(close)z.die=z.hh?'pop':'burst';return 1}
// ölüm biçimi; true dönerse eski uçan ceset çizilmez
function goreDeath(z,dir,ex){if(Math.abs(z.x-P.x)>300)return false;const m=ex==1||z.k=='sisko'&&z.st=='on'?'burst':z.die,S=gibs(z.k,z.v||0),cr=isCr(z);
  if(m=='burst'){const p=ex==1?1.5:1,h=z.h+(cr?5:13);spray(z.x,h,ex==1?34:26,dir);if(!z.noh)gib(S.head,z.x,z.h+(cr?8:25),{vx:dir*50*p,vh:70*p,dr:1});if(!z.noa)gib(S.arm,z.x-4,h+4,{vx:dir*60*p-30,vh:40*p,dr:1});gib(S.arm,z.x+4,h+4,{vx:dir*60*p+30,vh:40*p,dr:1});
    if(z.k!='surungen'){if(!z.crl)gib(S.leg,z.x-3,h-7,{vx:dir*50*p-25,vh:10,dr:1});gib(S.leg,z.x+3,h-7,{vx:dir*50*p+25,vh:10,dr:1})}gib(S.torso,z.x,h,{vx:dir*70*p,vh:20*p,dr:1});if(S.helm)gib(S.helm,z.x,z.h+28,{vh:120});chunks(z.x,h,6,dir,p);if(z.gr||z.st=='on')stain(z.x,z.h,R(12,20));return true}
  if((m=='pop'||m=='cut')&&!cr){const h=z.h+25;z.noh=1;if(m=='pop'){spray(z.x,h,30,dir);chunks(z.x,h,6,dir);if(S.helm)gib(S.helm,z.x,h+3,{vx:dir*60,vh:110});part(z.x,baseY(z.x)-h,7,{c:['#c87a80','#a84a50'],s:120,vx:dir*60,z:2,l:.8})}else{spray(z.x,h,14,dir);gib(S.head,z.x,h,{vx:dir*60,vh:80,dr:1})}
  }
  if(!z.lw&&!(z.k=='sisko'&&z.st!='on')){if(wagAt(z.x)||z.gr)spray(z.x,z.h+(cr?4:14),6,dir);return dropBody(z,dir)}
  return false}
function updGore(dt){const surf=(x,h)=>{const w=wagAt(x);if(w&&h>-6){const r=roofH(w,x);return h>r-4?r:0}return gapAt(x)>=0&&h>-3&&hash(Math.floor(x))>.6?0:-18-depX(x)};
  for(const q of G.gib||[]){q.t-=dt;if(q.rest){if(q.fl>-18&&!wagAt(q.x)&&gapAt(q.x)<0){q.rest=0;q.vh=0}else{if(q.fl<=-18)q.x-=G.v*dt;continue}}
    const f0=surf(q.x,q.h);q.x+=q.vx*dt;q.vh-=430*dt;q.h+=q.vh*dt;q.r+=q.vr*dt;if(q.dr&&R()<dt*26)part(q.x,baseY(q.x)-q.h,1,{c:['#7a1418','#a01e20'],s:14,z:1.5,l:.5});
    const w=q.h>-6&&wagAt(q.x);if(w&&f0===0&&q.vh>0&&q.h>roofH(w,q.x)-4)q.vh=-20;const f=w?(f0>0?roofH(w,q.x):0):surf(q.x,q.h);
    if(q.h<=f+1.5&&q.vh<0){q.h=f+1.5;q.vx*=.55;q.vr*=.5;if(q.vh<-90){q.vh*=-.32;if(q.dr&&f>-18)stain(q.x,f,R(3,6))}else{q.rest=1;q.fl=f;q.r=Math.round(q.r/Math.PI)*Math.PI+R(-.2,.2)}}}
  if(G.gib)G.gib=G.gib.filter(q=>q.t>0&&q.x>P.x-520);
  for(const d of G.dec||[]){d.t-=dt;if(!wagAt(d.x)&&gapAt(d.x)<0)d.t=0}if(G.dec)G.dec=G.dec.filter(d=>d.t>0);
  updBody(dt);
  if(WARM.length&&G.state!='arrive')WARM.shift()()}
// yaralı zombi kanar; tek bacakla uzun yaşamaz
function bleed(z,dt){if(z.crl||z.noa){if(R()<dt*(z.crl?9:5))part(z.x-z.f*(z.crl?12:0),zy(z)-z.h-(z.crl?3:17),1,{c:['#7a1418','#a01e20'],s:16,z:1.5,l:.5});if(z.crl){z.hp-=(z.hp0||40)*.045*dt;if(z.gr&&R()<dt*1.6)stain(z.x-z.f*10,z.h,R(3,5));if(z.hp<=0){z.die=null;killZ(z);return true}}}return false}
/* ---------- çizim ---------- */
function drawGore(inn){const vis=h=>inn?h<28&&h>-10:h>=28||h<=-10;
  for(const d of G.dec||[])if(vis(d.h)&&wagAt(d.x)){const w=wagAt(d.x),a=Math.max(w.x-2,d.x-d.w/2),b=Math.min(w.x+w.len+2,d.x+d.w/2),y=x=>baseY(x)-d.h-cy-.3;if(b-a<1)continue;g.globalAlpha=clamp(d.t*.5,0,.85);g.fillStyle='#7a1217';g.beginPath();g.moveTo(a-cx,y(a));g.quadraticCurveTo(d.x-cx,y(d.x)-1.2,b-cx,y(b));const n=Math.max(2,d.w/2.4|0),D_=d.h>28?3.4:1.4;for(let i=0;i<n;i++){const x0=lerp(b,a,i/n),x1=lerp(b,a,(i+1)/n),e=1-Math.abs((x0+x1)/2-d.x)/d.w*1.7,q=.6+hash(d.s+i)*e*D_;g.bezierCurveTo(x0-cx-.4,y(x0)+q*1.6,x1-cx+.4,y(x1)+q*1.6,x1-cx,y(x1)+.4)}g.fill();g.globalAlpha=1}
  for(const c of G.body||[])if(bodyIn(c)==!!inn&&!lowB(c))drawBody(c);
  for(const q of G.gib||[])if(vis(q.h)&&!(q.h<-8)){g.save();g.globalAlpha=clamp(q.t*2,0,1);g.translate(hf(q.x-cx),hf(baseY(q.x)-q.h-cy));g.rotate(q.r);img(g,q.im,-q.im.width/q.im.D/2,-q.im.height/q.im.D/2);g.restore()}}
// raya düşenler: vagonların arkasında
function drawLow(){drawProps(1);for(const c of G.body||[])if(lowB(c))drawBody(c);for(const q of G.gib||[])if(q.h<-8){g.save();g.globalAlpha=clamp(q.t*2,0,1);g.translate(q.x-cx,baseY(q.x)-q.h-cy);g.rotate(q.r);img(g,q.im,-q.im.width/q.im.D/2,-q.im.height/q.im.D/2);g.restore()}}
