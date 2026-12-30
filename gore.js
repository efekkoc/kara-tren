// GORE: kopan uzuvlar, patlayan kafalar, dağılan gövdeler. Çizim + fizik + kurallar.
const isCr=z=>z.k=='surungen'||z.crl;
/* ---------- kopan parçalar ---------- */
// parça adları: 3D ağlar modelden kesilir (3d-kisi.js)
const gibs=(k,v)=>({head:{p:'head',k,v},arm:{p:'arm',k,v},leg:{p:'leg',k,v},torso:{p:'torso',k,v},helm:k=='zirhli'?{p:'helm',k,v}:null}),CHUNK=['et','et','et','kemik'];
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
}
// yaralı zombi kanar; tek bacakla uzun yaşamaz
function bleed(z,dt){if(z.crl||z.noa){if(R()<dt*(z.crl?9:5))part(z.x-z.f*(z.crl?12:0),zy(z)-z.h-(z.crl?3:17),1,{c:['#7a1418','#a01e20'],s:16,z:1.5,l:.5});if(z.crl){z.hp-=(z.hp0||40)*.045*dt;if(z.gr&&R()<dt*1.6)stain(z.x-z.f*10,z.h,R(3,5));if(z.hp<=0){z.die=null;killZ(z);return true}}}return false}
