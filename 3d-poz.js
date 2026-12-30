// POZ: iskelet çözücü. Klip yok; duruş oyunun durumundan hesaplanır. Ölçüler model metresi, yüz +z, sol +x.
import {T,U,X,Y,sc} from './3d-ortam.js';
import {beden,KM,R0,ANNE,OM} from './3d-beden.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,lp=(a,b,t)=>a+(b-a)*t,ez=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
export{cl,lp,ez};
const FARK={};for(const k in ANNE)FARK[k]=V(...R0[k]).sub(V(...R0[ANNE[k]]));
const eu=new T.Euler(0,0,0,'YXZ'),m4=new T.Matrix4(),qa=Q(),qb=Q(),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),v7=V(),Xb=V(1,0,0),Zb=V(0,0,1),Yb=V(0,1,0);
const eq=(q,p,y,r)=>q.setFromEuler(eu.set(p,y,r));
const taban=(q,d,h)=>{v7.crossVectors(h,d);return q.setFromRotationMatrix(m4.makeBasis(h,d,v7))};
// uzuv tanımı: üst kemik, alt kemik, uç, boylar, dinlenme tabanlarının tersi
const UZ={};for(const s of'LR')for(const[n,a,b,c,pz]of[['kol'+s,'ust'+s,'on'+s,'el'+s,-1],['bac'+s,'uyl'+s,'bal'+s,'ay'+s,1]]){const d1=FARK[b].clone(),d2=FARK[c].clone(),A=d1.length(),B=d2.length();d1.normalize();d2.normalize();const p=V(0,0,pz),t=(d)=>{const h=V().crossVectors(p,d).normalize();return taban(Q(),d,h).invert()};UZ[n]={a,b,c,A,B,t1:t(d1),t2:t(d2),pz}}
const DUR=()=>({hx:0,hy:.915,hz:0,kp:0,ky:0,kr:0,bp:0,by:0,gp:0,gy:0,gr:0,ap:0,ay:0,ar:0,L:null,R:null,sL:[0,.12,.25,0],sR:[0,.12,.25,0],fL:[.1,.09,.02,0,.12],fR:[-.1,.09,-.02,0,-.12],dL:[.12,0,1],dR:[-.12,0,1],eL:[.3,-.6,-1],eR:[-.3,-.6,-1]});
export class Kisi{constructor(ad,k=1){this.ad=ad;this.om=OM[ad]||0;const q=beden(ad);this.o=q.o;this.b=q.b;this.k=k;this.kok=new T.Group();this.kok.scale.setScalar(k);this.kok.add(this.o);sc.add(this.kok);this.q={};this.p={};this.g={};for(const n of KM){this.q[n]=Q();this.p[n]=V();this.g[n]=Q()}this.gh=V();this.gw=0;this.gt=1;this.yaw=0;this.S=DUR();this.y={};this.kut={}}
 // yaylı ikincil hareket
 yay(n,h,k,c,dt){const s=this.y[n]||(this.y[n]=[h,0]);const a=Math.min(3,Math.ceil(dt/.012));for(let i=0;i<a;i++){s[1]+=((h-s[0])*k-s[1]*c)*dt/a;s[0]+=s[1]*dt/a}return s[0]}
 dur(n,v){const s=this.y[n]||(this.y[n]=[0,0]);s[1]=cl(s[1]+v,-20,20)}
 tak(n,g){const p=R0[n];g.position.set(g.position.x-p[0],g.position.y-p[1],g.position.z-p[2]);this.b[n].add(g);g.traverse(q=>{if(q.isMesh)q.frustumCulled=false});return g}
 // yer: sahne konumu; yaw hedefe yumuşak döner
 yer(x,y,z,yaw,dt=1,hiz=9,egim=0){let d=yaw-this.yaw;d-=Math.round(d/(2*PI))*2*PI;this.yaw+=d*(1-Math.exp(-dt*hiz));this.kok.position.set(x,y,z);this.kok.quaternion.setFromAxisAngle(Zb,egim).multiply(qa.setFromAxisAngle(Yb,this.yaw));this.kok.updateMatrix();this.kok.matrixWorld.copy(this.kok.matrix);this.ters=(this.ters||new T.Matrix4()).copy(this.kok.matrix).invert()}
 ic(v){return v.applyMatrix4(this.ters)}
 // geçiş: o anki duruştan yenisine süzülür
 gec(t){const K=this.b.kalca;this.gh.copy(K.position).applyMatrix4(this.kok.matrixWorld);this.kok.getWorldQuaternion(qa);this.g.kalca.copy(qa).multiply(K.quaternion);for(const n of KM)if(n!='kalca')this.g[n].copy(this.b[n].quaternion);this.gw=1;this.gt=t}
 sifir(){this.S=DUR();return this.S}
 fk(n){const a=ANNE[n];this.p[n].copy(FARK[n]);if(this.om&&(n=='ustL'||n=='ustR'))this.p[n].x+=n=='ustL'?this.om:-this.om;this.p[n].applyQuaternion(this.q[a]).add(this.p[a])}
 govde(){const S=this.S,q=this.q;this.p.kalca.set(S.hx,S.hy,S.hz);eq(q.kalca,S.kp,S.ky,S.kr);q.bel.copy(q.kalca).multiply(eq(qa,S.bp,S.by,0));q.gogus.copy(q.bel).multiply(eq(qa,S.gp,S.gy,S.gr));q.kafa.copy(q.gogus).multiply(eq(qa,S.ap,S.ay,S.ar));for(const n of['bel','gogus','kafa','ustL','ustR','uylL','uylR'])this.fk(n)}
 ik(n,h,pol){const u=UZ[n],A=this.p[u.a];v1.copy(h).sub(A);let d=v1.length();const mx=(u.A+u.B)*.998,mn=Math.abs(u.A-u.B)+.05;v1.multiplyScalar(1/(d||1));d=cl(d,mn,mx);const x=(u.A*u.A-u.B*u.B+d*d)/(2*d),y=Math.sqrt(Math.max(0,u.A*u.A-x*x));v2.copy(pol).addScaledVector(v1,-pol.dot(v1));if(v2.lengthSq()<1e-6)v2.set(0,.1,u.pz).addScaledVector(v1,-u.pz*v1.z);v2.normalize();v3.crossVectors(v2,v1).normalize();v4.copy(v1).multiplyScalar(x).addScaledVector(v2,y);v5.copy(v1).multiplyScalar(d).sub(v4).normalize();v4.normalize();taban(this.q[u.a],v4,v3).multiply(u.t1);taban(this.q[u.b],v5,v3).multiply(u.t2);this.fk(u.b);this.fk(u.c)}
 // kol açıyla: [ileri kaldırma, yana açma, dirsek, bilek]
 kolA(s,a){const y=s=='L'?1:-1,q=this.q;q['ust'+s].copy(q.gogus).multiply(eq(qa,-a[0],0,0)).multiply(eq(qa,0,0,y*a[1]));q['on'+s].copy(q['ust'+s]).multiply(eq(qa,-a[2],0,0));this.fk('on'+s);this.fk('el'+s)}
 uzuv(){const S=this.S;for(const s of'LR'){const f=S['f'+s],n='ay'+s;this.ik('bac'+s,v6.set(f[0],f[1],f[2]),v7.set(...S['d'+s]).clone());eq(this.q[n],f[3],f[4],0);const h=S[s];if(h){this.ik('kol'+s,h,v7.set(...S['e'+s]).clone());this.q['el'+s].copy(this.q['on'+s]).multiply(eq(qa,-(S['b'+s]||0),0,0))}else{this.kolA(s,S['s'+s]);this.q['el'+s].copy(this.q['on'+s]).multiply(eq(qa,-(S['s'+s][3]||0),0,0))}}}
 yaz(dt){const q=this.q,b=this.b;b.kalca.position.copy(this.p.kalca);for(const n of KM){const a=ANNE[n];if(a)b[n].quaternion.copy(qa.copy(q[a]).invert().multiply(q[n]));else b[n].quaternion.copy(q[n])}
  if(this.gw>0){this.gw=Math.max(0,this.gw-dt/this.gt);const w=1-ez(this.gw);v1.copy(this.gh).applyMatrix4(this.ters);b.kalca.position.lerpVectors(v1,b.kalca.position,w);this.kok.getWorldQuaternion(qa);qb.copy(qa).invert().multiply(this.g.kalca);b.kalca.quaternion.copy(qb.slerp(b.kalca.quaternion,w));for(const n of KM)if(n!='kalca')b[n].quaternion.copy(qa.copy(this.g[n]).slerp(b[n].quaternion,w))}
  this.kok.updateMatrixWorld(true)}
 bitir(dt){this.govde();this.uzuv();this.yaz(dt)}
 // bez bebek: 11 nokta sahne konumuna
 bez(o,z,dt){const p=o.p,f=o.f>=0?1:-1,t=this.t||(this.t=[...Array(11)].map(()=>V())),q=this.q;for(let i=0;i<11;i++)t[i].set(X(p[i].x),Y(baseY(p[i].x)-p[i].h),z);this.yaw=f*(PI/2-.22);this.yer(t[2].x,t[2].y,z,this.yaw,1,99);for(let i=0;i<11;i++)this.ic(t[i]);
  this.p.kalca.set(0,0,0);v1.subVectors(t[1],t[2]).normalize();const tb=(qq,u)=>{v2.crossVectors(v3.set(1,0,0),u);v2.normalize();v3.crossVectors(u,v2).normalize();return qq.setFromRotationMatrix(m4.makeBasis(v3,u,v2))};tb(q.kalca,v1);v4.subVectors(t[0],t[1]).normalize();tb(q.kafa,v4);qb.copy(q.kalca);q.bel.copy(q.kalca).slerp(q.kafa,.12);q.gogus.copy(q.kalca).slerp(q.kafa,.24);q.kafa.slerp(q.gogus,.25);for(const n of['bel','gogus','kafa','ustL','ustR','uylL','uylR'])this.fk(n);
  const yt=o.yt=(o.yt||0)+(cl(1.25-Math.abs(p[1].h-p[2].h)/6,0,1)-(o.yt||0))*Math.min(1,dt*5);if(o.sc===undefined)o.sc=[0,1,2,3].map(()=>Math.random());const ya=f>0?'R':'L',uz=f>0?'L':'R';for(const[n,a,b,ac]of[['kol'+ya,3,4,.16+yt*(.05+.3*o.sc[0])],['kol'+uz,5,6,.16+yt*(.05+.3*o.sc[1])],['bac'+ya,7,8,.05+yt*.16*o.sc[2]],['bac'+uz,9,10,.05+yt*.16*o.sc[3]]]){const u=UZ[n],s=n.slice(-1)=='L'?1:-1,A=this.p[u.a],K=t[a],E=t[b];v4.set(K.x+A.x+s*ac,K.y,K.z).sub(A).normalize();v3.set(1,0,0).addScaledVector(v4,-v4.x).normalize();if(u.pz<0)v3.negate();taban(q[u.a],v4,v3).multiply(u.t1);this.fk(u.b);v5.set(E.x+A.x+s*ac*1.6,E.y,E.z).sub(this.p[u.b]).normalize();v3.set(1,0,0).addScaledVector(v5,-v5.x).normalize();if(u.pz<0)v3.negate();taban(q[u.b],v5,v3).multiply(u.t2);this.fk(u.c);if(u.pz<0)q[u.c].copy(q[u.b]);else q[u.c].copy(q[u.b]).multiply(eq(qa,.45+.5*yt,0,s*.5*yt))}
  this.yaz(dt)}
 // o anki duruşun 11 noktası (oyun birimi, zombiye göre)
 nokta(z){const x0=X(z.x),y0=Y(zy(z)-z.h),W=(n,dx=0,dy=0,dz=0)=>{const m=this.b[n].matrixWorld;v1.set(dx,dy,dz).applyMatrix4(m);return[(v1.x-x0)/U,Math.max(1,(v1.y-y0)/U)]},f=z.f>=0,a=f?'R':'L',b=f?'L':'R';return[W('kafa',0,.14,.02),W('gogus',0,.18,0),W('kalca'),W('on'+a),W('el'+a,0,-.05,0),W('on'+b),W('el'+b,0,-.05,0),W('bal'+a),W('ay'+a),W('bal'+b),W('ay'+b)]}
}
/* ---------- adım: evre alınan yoldan gelir, yerdeki ayak kaymaz ---------- */
// o: {ph, D: tam adım boyu, s: yerde kalma payı, kal: ayak kaldırma, ek: gövde ileri ekseni [x,z], mb: hareket payı, kos: koşu payı, tp: topallama, ara: ayak arası, eg: zemin eğimi}
export function adim(S,o){const{ph,D,s,kal,ek,mb,kos=0,tp=0,ara=.095,eg=0}=o,L=s*D*lp(.42,1,mb);let mx=9;for(const y of['L','R']){const k=y=='R'?1:0,p=((ph+(k?.5:0))%1+1)%1,kt=k?tp:0,is=k?-1:1;let a,h=.09,e=0;const s2=s+kt*.1;if(p<s2){const u=p/s2;a=(.5-u)*L;if(u>.62){const w=(u-.62)/.38;e=w*w*lp(.75,.95,kos);h+=Math.sin(e)*.13;a+=(1-Math.cos(e))*.1}else if(u<.14&&!kt)e=-(1-u/.14)*.32*(1-kos)}else{const u=(p-s2)/(1-s2),g=ez(u);a=lp(-.5*L,.5*L,g);h+=lp(.12,0,ez(u*2.2))*(1-kt*.6)+kal*Math.sin(PI*Math.pow(u,lp(.95,.72,kos)))*(1-kt*.8);e=lp(.85,-.3*(1-kos)+.05,ez(u*1.25))*(1-kt)+kt*.5}
  h=.09+(h-.09)*lp(.12,1,mb);e*=mb;const f=S['f'+y];f[0]=is*ara+ek[0]*a;f[1]=h+eg*a;f[2]=ek[1]*a-.015;f[3]=e-eg;f[4]=is*(.13+kt*.55);if(p<s2){const r=.822,q=Math.hypot(a,0);mx=Math.min(mx,h+eg*0+Math.sqrt(Math.max(.05,r*r-q*q))+.018)}}
 const c=Math.cos(4*PI*(ph-s/2)),c1=Math.cos(2*PI*(ph-s/2)),s1=Math.cos(2*PI*ph);S.hy=Math.min(S.hy+lp(.014,-.042,kos)*c*mb-tp*.05*(1-c1)*.5*mb,mx);S.hx+=.03*c1*mb*(1-kos*.6);S.kr+=-.05*c1*mb+tp*.1*(1-c1)*.5*mb;S.ky+=-.16*s1*mb*(1+kos*.5);S.gy+=.24*s1*mb*(1+kos*.6);S.gr+=.05*c1*mb;return{c,c1,s1}}
