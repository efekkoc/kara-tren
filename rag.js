// RAG: bez bebek zombiler, devrilen sandık ve variller (Verlet). Konumlar x (trene göre) ve h (vagon tabanından yükseklik).
/* ---------- arazi: ray hep düzgün akar, zemin yer yer çöker; orada köprü olur ---------- */
function depAt(wx){if(wx<900)return 0;let d=clamp((Math.sin(wx/610+2.2)+.45*Math.sin(wx/233)-.72)*150,0,74);if(G.stn)d*=clamp((G.stn-760-wx)/260,0,1);return d}
const depX=x=>inTun(x)?0:depAt(G.dist+x);
/* ---------- süspansiyon: tekerlek rayda kalır, gövde yayların üstünde sallanır ---------- */
function susp(w,dt){if(w.hv){w.va=(w.va||0)+w.hv*.42;w.vb=(w.vb||0)+w.hv*.12;w.hv=0}w.hop=0;const n=2;
 // ray eki önce ön, sonra arka tekerleğe çarpar; gövde yana da yatar
 for(const[o,v]of[[24,'va'],[w.len-24,'vb']]){const j=Math.floor((G.dist+w.x+o)/172),k='j'+v;if(w[k]!==undefined&&w[k]!=j){w[v]=(w[v]||0)+Math.random()*4.5+1;w.rv=(w.rv||0)+(Math.random()-.5)*.05}w[k]=j}
 const hz=(G.v||0)/200,e=G.t+w.x*.004;w.rv=(w.rv||0)+(-30*((w.rl||0)-.009*hz*(Math.sin(e*1.9)+.6*Math.sin(e*3.1+1)))-2.6*w.rv)*dt;w.rl=clamp((w.rl||0)+w.rv*dt,-.035,.035);w.lx=.022*hz*Math.sin(e*1.3)+(w.t=='loko'?.009*Math.sin(G.dist*.2):0);
 for(let i=0;i<n;i++)for(const[a,v]of[['ha','va'],['hb','vb']]){w[v]=(w[v]||0)+(-74*(w[a]||0)-5*(w[v]||0))*dt/n;w[a]=(w[a]||0)+w[v]*dt/n;if(w[a]<-3){w[a]=-3;w[v]*=-.3}if(w[a]>9){w[a]=9;w[v]*=.3}}}
/* ---------- ortak zemin ---------- */
// inn: vagonun içindeki cisim; th: vagon arasından raya düşer
function floorAt(x,h,o){const w=wagAt(x);if(w){const r=roofH(w,x);return o.inn&&r==ROOF?0:r}return!o.th&&h>-5&&gapAt(x)>=0?0:-18-depX(x)}
function grind(q,o,mu,b){ // q: nokta; zemine ve vagon duvarına değme. Döner: yerde mi
  // raya düşen artık yalnız rayı görür; vagonun altından geçip gider
  if(o.gnd||o.thru){const f=-18-depX(q.x)+(q.r||0);if(q.h>=f)return 0;q.gnd=1;const v=q.h-q.ph;q.h=f;q.ph=f+Math.min(0,v)*b;q.px+=(q.x-q.px)*mu;return 1}
  const w=wagAt(q.x),r=q.r||0;if(w){const R0=roofH(w,q.x);if(!o.inn&&q.h<R0-7&&q.h>-16){const l=q.x-w.x,e=w.x+w.len-q.x;q.x=l<e?w.x-.1:w.x+w.len+.1;q.px=lerp(q.px,q.x,.6);return 0}if(o.inn&&q.h>R0-3-r){q.h=R0-3-r;q.ph=q.h}}
  const f=floorAt(q.x,q.h,o)+r;if(q.h<f){const v=q.h-q.ph;q.h=f;q.ph=f+Math.min(0,v)*b;q.px+=(q.x-q.px)*mu;if(f<-12){q.gnd=1}return 1}return 0}
/* ---------- bez bebek ---------- */
// 0 kafa 1 göğüs 2 kalça 3-4 yakın kol 5-6 uzak kol 7-8 yakın bacak 9-10 uzak bacak
const RB=[[0,1,4.2],[1,2,7.8],[1,3,4.8],[3,4,4.8],[1,5,4.8],[5,6,4.8],[2,7,6.6],[7,8,6.6],[2,9,6.6],[9,10,6.6]],
 RL=[[0,2,10.2,99],[1,7,7,99],[1,9,7,99],[2,8,5,99],[2,10,5,99],[1,4,3.6,99],[1,6,3.6,99],[7,9,0,9.5]],RR=[2.3,2.4,2.3,1.1,1,1.1,1,1.3,1.4,1.3,1.4],
 // diz öne, dirsek arkaya kırılır: [üst, orta, uç, yön]
 RKIR=[[2,7,8,1],[2,9,10,1],[1,3,4,-1],[1,5,6,-1]];
function mkRag(z,dir,pow,hy){const f=z.f,cr=isCr(z),t=z.tl||0,s=Math.sin(t),c=Math.cos(t),ph=(z.gp||0)*TAU,q=Math.sin(ph)*4,B=cr?[[9,7],[4,5],[-5,3],[8,3],[13,2],[7,2],[12,1],[-10,2],[-15,1.5],[-10,2],[-15,1.5]]:[[1.5,27],[.8,21],[0,12],[4,17],[9,18],[3,17],[8,16],[1.5+q*.5,6.5],[q,1.5],[1.5-q*.5,6.5],[-q,1.5]];
  const N3=z.q3&&z.q3.zi==z&&z.q3.kok.visible&&z.q3.nokta(z);
  const o={z,f,ks:cr?0:.42,k0:.42,p:[],off:{},t:0,inn:z.st=='on'&&z.h<28&&!!wagAt(z.x),th:R()<.55,sl:0,q:0,fat:z.k=='sisko'};if(z.noh)o.off[0]=1;if(z.noa){o.off[3]=o.off[4]=1}if(z.crl){o.off[7]=o.off[8]=1}if(z.k=='surungen'){for(let i=7;i<11;i++)o.off[i]=1}
  const bvx=clamp((z.mv||0)*.8+(z.kb||0)*.45,-150,150),bvh=z.gr?0:clamp(z.vy||0,-200,200);
  B.forEach(([a,b],i)=>{a*=f;let x=z.x+a*c+b*s,h=z.h+b*c-a*s;if(N3){x=z.x+N3[i][0];h=z.h+N3[i][1];b=N3[i][1]}const w=Math.exp(-(((b-hy)/9)**2)),vx=bvx+dir*pow*(.25+w)+R(-9,9),vh=bvh+pow*.22*w+R(0,14);o.p.push({x,h,px:x-vx/60,ph:h-vh/60,r:RR[i]})});if(o.ks){o.b0=KS_.map(([a,b])=>Math.hypot(o.p[a].x-o.p[b].x,o.p[a].h-o.p[b].h))}return o}
// ters kütle: gövde ağır, kollar hafif; el ve dirsek gövdeyi ayakta tutamaz
const RM=[.8,.4,.4,1.1,1.6,1.1,1.6,.9,1.3,.9,1.3];
const KS_=[[0,2],[1,7],[1,9],[2,8],[2,10],[1,4],[1,6]];// ilk anda kaslar duruşu tutar, sonra gevşer
function pokeRag(o,x,h,vx,vh,r){let k=0;for(const q of o.p){const d=Math.hypot(q.x-x,q.h-h);if(d<r){const w=1-d/r*.6;q.px-=vx*w/60;q.ph-=vh*w/60;k=1}}if(k){o.sl=0;o.q=0}return k}
function stepRag(o,dt){const P_=o.p,off=o.off;if(!o.gnd&&!o.inn&&!wagAt(P_[2].x)&&P_[2].h<ROOF-6){o.th=1;o.gt=(o.gt||0)+dt;if(o.gt>.6){o.thru=1;o.sl=0}}if(o.sl){if(o.gnd){for(const q of P_){q.x-=G.v*dt;q.px=q.x}return}if(wagAt(P_[2].x)||(!o.th&&gapAt(P_[2].x)>=0))return;o.sl=0}
  const g=330*dt*dt,kp=o.dead?6.5:9.5,ac=Math.min(1,(o.uz||0)*2);if(o.ks>0)o.ks-=dt;for(const q of P_){const vx=clamp(q.x-q.px,-7,7)*.996,vh=clamp(q.h-q.ph,-7,7)*.996;q.px=q.x;q.ph=q.h;q.x+=vx;q.h+=vh-g}
  for(let it=0;it<7;it++){for(let i=0;i<RB.length;i++){const[a,b,L]=RB[i],A=P_[a],B=P_[b],dx=B.x-A.x,dh=B.h-A.h,d=Math.hypot(dx,dh)||.01,k=(d-L)/d/(RM[a]+RM[b]),p=k*RM[a],q=k*RM[b];A.x+=dx*p;A.h+=dh*p;B.x-=dx*q;B.h-=dh*q}
    for(let[a,b,m,M]of RL){if(a==7)M=kp;else if(b>6)m+=(a==1?5.5:6)*ac;const A=P_[a],B=P_[b],dx=B.x-A.x,dh=B.h-A.h,d=Math.hypot(dx,dh)||.01;if(d>=m&&d<=M)continue;const k=(d-(d<m?m:M))/d*.8/(RM[a]+RM[b]),p=k*RM[a],q=k*RM[b];A.x+=dx*p;A.h+=dh*p;B.x-=dx*q;B.h-=dh*q}
    if(o.ks>0){const w=.24*Math.min(1,o.ks/o.k0*1.4);KS_.forEach(([a,b],i)=>{const A=P_[a],B=P_[b],dx=B.x-A.x,dh=B.h-A.h,d=Math.hypot(dx,dh)||.01;if(d<o.b0[i])o.b0[i]+=(d-o.b0[i])*.12;const k=(d-o.b0[i])/d*.5*w;A.x+=dx*k;A.h+=dh*k;B.x-=dx*k;B.h-=dh*k})}
    for(const[a,b,c,y]of RKIR){if(off[b])continue;const A=P_[a],B=P_[b],C=P_[c],ux=C.x-A.x,uh=C.h-A.h,l=Math.hypot(ux,uh)||.01,k=(ux*(B.h-A.h)-uh*(B.x-A.x))/l*y*o.f;if(k<0){const nx=-uh/l*y*o.f,nh=ux/l*y*o.f,e=-k*.5;B.x+=nx*e;B.h+=nh*e;A.x-=nx*e*.5;A.h-=nh*e*.5;C.x-=nx*e*.5;C.h-=nh*e*.5}}
    let n=0;for(let i=0;i<11;i++){if(off[i]&&i)continue;const q=P_[i],v=q.h-q.ph;if(grind(q,o,.3,.12)){n++;if(!it&&v<-2.2&&(i<3)&&!o.hit){o.hit=1;SND.play('hit');if(wagAt(q.x)){dust(q.x,q.h,5);if(o.dead)stain(q.x,q.h-q.r,R(6,12))}}}if(!o.inn)for(const b of G.prop||[])if(!b.dead&&!b.fall&&!b.gnd)pushOut(q,b)}o.gr=n}
  // kas boşalınca gövde oturur kalmaz, ağırlığıyla uzanır
  if(o.ks<=0&&o.gr&&(o.uz=(o.uz||0)+dt)<3.5){const C=P_[1],H_=P_[2],fx=(P_[8].x+P_[10].x)/2,al=Math.min(P_[8].h,P_[10].h,P_[0].h,H_.h);if(Math.max(C.h,H_.h)-al>4){const s=Math.sign(C.x-fx+(o.dir||o.f)*1.5)||1,a=650*dt*dt;C.x+=s*a;P_[0].x+=s*a;if(!off[7])for(const i of[7,8,9,10])P_[i].x-=s*a*(i&1?.5:1)}}
  if(!o.gnd&&P_[2].h<-6-depX(P_[2].x)&&P_.some(q=>q.gnd))o.gnd=1;if(o.gnd)for(const q of P_){q.x-=G.v*dt*.9;q.px-=G.v*dt*.9}
  if(!o.inn&&P_[1].h>28&&inTun(P_[1].x)&&o.dead){o.t=99;chunks(P_[1].x,P_[1].h,4,-1)}
  let m=0;for(const q of P_)m=Math.max(m,Math.abs(q.x-q.px)+Math.abs(q.h-q.ph));o.q=m<.27?o.q+dt:0;if(o.q>.45){o.sl=1;for(const q of P_){q.px=q.x;q.ph=q.h}}}
const dust=(x,h,n)=>part(x,baseY(x)-h-1,n,{c:['#6a6470','#4a4652'],s:40,z:2,g:-10,l:.4,gr:5});
/* ---------- ceset ve yere serilen canlı ---------- */
function dropBody(z,dir){if(z.lw)return false;const o=z.rag||mkRag(z,dir||-z.f,z.noh?14:clamp(z.pw||55,30,190)*.8/Math.sqrt(massZ(z))*((z.hy||17)<9?.45:1),z.hy||17);z.rag=null;if(o.b0&&o.t==0&&o.ks>.4){const h=z.hy||17;o.ks=o.k0=z.noh?.05:h>19?.1:h<9?.28:R(.45,.8)}if(z.noh)o.off[0]=1;if(z.noa)o.off[3]=o.off[4]=1;if(z.crl)o.off[7]=o.off[8]=1;Object.assign(o,{dead:1,t:0,bl:z.noh?.8:0,th:R()<.6,hold:z.noh&&z.gr&&z.st=='on'&&!isCr(z)?.32:0,dir:dir||-z.f});(G.body||(G.body=[])).push(o);if(G.body.length>16)G.body.shift();return true}
function updBody(dt){for(const o of G.body||[]){o.t+=dt;if(o.hold>0){o.hold-=dt;if(o.hold<=0)for(const q of o.p){q.px=q.x-o.dir*(q.h-o.p[8].h)*.028;q.ph=q.h}}else stepRag(o,dt);
    if(o.bl>0){o.bl-=dt;const a=o.p[1],b=o.p[2],L=Math.hypot(a.x-b.x,a.h-b.h)||1;if(R()<dt*60)part(a.x,baseY(a.x)-a.h-2,1,{c:['#b02022','#d03030','#7a1418'],s:22,vx:(a.x-b.x)/L*95*(o.bl+.2),vy:-(a.h-b.h)/L*105*(o.bl+.2),z:2,l:.8})}}
  if(G.body)G.body=G.body.filter(o=>o.t<11&&o.p[2].x>cx-160&&!(G.loose.some(l=>l.ws.some(w=>o.p[2].x>w.x&&o.p[2].x<w.x+w.len))))}
const lowB=o=>o.gnd||o.thru;
const bodyIn=o=>o.inn&&o.p[2].h<34&&(!!wagAt(o.p[2].x));
function knock(z,dir,t){if(isCr(z)||z.k=='sisko'||z.shield>0||z.dn>0||z.st!='on')return;z.dn=t;z.dd=dir||1;z.atk=z.hitd=0;z.scr=z.spw=0;z.rag=mkRag(z,dir||1,95/massZ(z),z.hy||17);z.rag.hold=0;z.kb*=.3;z.mv=0}
// yerdeki canlı: bedeni bez bebek taşır; süresi dolunca kalkar. Döner: güncelleme bitti mi
function updRag(z,dt){const o=z.rag;stepRag(o,dt);const h=o.p[2];z.x=h.x;const f=floorAt(z.x,h.h,o);z.h=clamp(h.h-3,f,f+60);z.kb=0;z.vy=0;
  if(o.gnd||h.h<-13){z.gr=false;killZ(z,-1,2);float(z.x,railAt(z.x)-30,'RAYA!','#d8a63c');return}
  if(z.dn<=.75){o.ct=(o.ct||0)+dt;if(h.h>f+9&&o.ct<1.6){z.dn=.8;return}const hv=h.h>f+9;const s=Math.sign(o.p[1].x-h.x)||1;z.tl=0;z.tv=0;z.dd=s;z.h=hv?h.h-3:f;z.gr=!hv;z.rag=null;z.th=1;z.dn=.75}}
/* ---------- sandık ve varil ---------- */
const PT={sandik:{w:13,h:12,hp:42,m:1},varil:{w:10,h:14,hp:22,m:.9},kutu:{w:9,h:8,hp:20,m:.6}};
const PLANK=['tahta','tahta'];
function addProp(k,x,h){const t=PT[k],a=t.w/2,p=[[-a,0],[a,0],[a,t.h],[-a,t.h]].map(([u,v])=>({x:x+u,h:h+v,px:x+u,ph:h+v,r:0}));const b={k,p,hp:t.hp,th:R()<.7,q:0,sl:0,t:0};(G.prop||(G.prop=[])).push(b);ctr(b);return b}
const ctr=b=>{const p=b.p;b.x=(p[0].x+p[2].x+p[1].x+p[3].x)/4;b.h=(p[0].h+p[1].h+p[2].h+p[3].h)/4;b.x0=Math.min(...p.map(q=>q.x));b.x1=Math.max(...p.map(q=>q.x));b.h0=Math.min(...p.map(q=>q.h));b.h1=Math.max(...p.map(q=>q.h))};
function seedProps(){G.prop=[];G.wagons.forEach((w,i)=>{if(w.t=='loko')return;const put=(k,q,h=0)=>addProp(k,w.x+q,ROOF+h);
  if(w.t=='yuk'){put('sandik',20);put('sandik',34);put('kutu',27,12);put('varil',128)}else if(w.t=='silah'){put('kutu',20);put('varil',34)}else if(w.t=='yolcu'){put('sandik',R(24,40));if(R()<.7)put('varil',R(108,128))}else if(w.t=='komur'){put('varil',24);put('varil',36);put('sandik',124)}else{put('sandik',R(108,124));if(R()<.6)put('kutu',R(24,40))}});
  }
const wake=b=>{b.sl=0;b.q=0};
function pokeProp(b,x,h,vx,vh){const m=PT[b.k].m;for(const q of b.p){const d=Math.hypot(q.x-x,q.h-h),w=clamp(1.25-d/18,.35,1.2)/m;q.px-=vx*w/60;q.ph-=vh*w/60}wake(b)}
// nokta kutunun içindeyse en yakın kenardan dışarı
function inBox(b,x,h){let m=1e9,n=null;const p=b.p;for(let i=0;i<4;i++){const A=p[i],B=p[(i+1)%4],ex=B.x-A.x,eh=B.h-A.h,L=Math.hypot(ex,eh)||1,d=((h-A.h)*ex-(x-A.x)*eh)/L;if(d<0)return null;if(d<m){m=d;n=[eh/L,-ex/L]}}return{d:m,n}}
function pushOut(q,b){if(q.x<b.x0||q.x>b.x1||q.h<b.h0||q.h>b.h1)return;const c=inBox(b,q.x,q.h);if(!c)return;q.x+=c.n[0]*c.d*.8;q.h+=c.n[1]*c.d*.8;q.px+=(q.x-q.px)*.25;if(b.sl&&Math.abs(q.x-q.px)>1.2){wake(b);for(const e of b.p)e.px-=(q.x-q.px)*-.05}}
function pair(a,b){if(a.x1<b.x0||b.x1<a.x0||a.h1<b.h0||b.h1<a.h0)return;let m=1e9,N=null,ow=null;for(const[A,B]of[[a,b],[b,a]])for(let i=0;i<4;i++){const p=A.p[i],q=A.p[(i+1)%4],ex=q.x-p.x,eh=q.h-p.h,L=Math.hypot(ex,eh)||1,nx=eh/L,nh=-ex/L;let mn=1e9;for(const v of B.p)mn=Math.min(mn,(v.x-p.x)*nx+(v.h-p.h)*nh);if(mn>=0)return;if(-mn<m){m=-mn;N=[nx,nh];ow=[A,B,i]}}
  const[A,B,i]=ow,[nx,nh]=N;let v=null,mn=1e9;for(const q of B.p){const d=q.x*nx+q.h*nh;if(d<mn){mn=d;v=q}}const e0=A.p[i],e1=A.p[(i+1)%4],ex=e1.x-e0.x,eh=e1.h-e0.h,t=clamp(((v.x-e0.x)*ex+(v.h-e0.h)*eh)/(ex*ex+eh*eh||1),0,1),k=m*.5,lam=1/(t*t+(1-t)*(1-t));
  // aynı yükseklikte iki köşe birden değiyorsa ikisini de taşı (üst üste düzgün dursun)
  for(const q of B.p){const d=q.x*nx+q.h*nh-mn;if(d<.6){q.x+=nx*k;q.h+=nh*k;q.px+=(q.x-q.px)*.18}}
  e0.x-=nx*k*(1-t)*lam;e0.h-=nh*k*(1-t)*lam;e1.x-=nx*k*t*lam;e1.h-=nh*k*t*lam;
  if(a.sl!=b.sl){const s=a.sl?b:a,o=a.sl?a:b;let mv=0;for(const q of s.p)mv=Math.max(mv,Math.abs(q.x-q.px)+Math.abs(q.h-q.ph));if(mv>.5)wake(o)}}
// vagon arasına düşen kutu bütün hâlinde kayar: köşeleri ayrı ayrı itilmez, sıkışamaz
function fitGap(b){const i=gapAt(b.x),W_=G.wagons,l=i>=0?W_[i+1].x+W_[i+1].len:b.x>0?W_[0].x+W_[0].len:-1e9,r=i>=0?W_[i].x:b.x>0?1e9:tail().x,d=b.x0<l?l-b.x0:b.x1>r?r-b.x1:0;if(d){const m=clamp(d,-2.5,2.5);for(const q of b.p){const v=q.x-q.px;q.x+=m;q.px=q.x-v*.6}ctr(b)}}
const railHit=b=>{b.gnd=1;dust(b.x,b.h0,6);SND.play(b.k=='varil'?'metal':'hit');if(b.k!='varil'&&G.v>90){breakProp(b);return}for(const q of b.p){q.ph=q.h-R(.6,1.6);q.px=q.x+R(-.6,.6)}};
function updProps(dt){const L=G.prop;if(!L||!L.length)return;const g=640*dt*dt;
  for(const b of L){if(b.fz>0&&(b.fz-=dt)<=0){breakProp(b);continue}b.t+=dt;if(b.sl){if(b.gnd){for(const q of b.p){q.x-=G.v*dt;q.px=q.x}ctr(b);continue}if(!wagAt(b.x))wake(b);else continue}
    if(!b.gnd&&!wagAt(b.x)&&b.h<ROOF+3){b.fall=(b.fall||0)+dt;if(b.fall>2.5){b.dead=1;continue}fitGap(b)}else if(!b.gnd&&!b.fall&&wagAt(b.x)&&b.h<roofH(wagAt(b.x),b.x)-3)b.fall=dt;
    for(const q of b.p){const vx=clamp(q.x-q.px,-7,7)*.997,vh=clamp(q.h-q.ph,-7,7)*.997;q.px=q.x;q.ph=q.h;q.x+=vx;q.h+=vh-g}}
  for(let it=0;it<6;it++){for(const b of L){if(b.sl||b.dead)continue;const p=b.p,t=PT[b.k],D=Math.hypot(t.w,t.h);for(const[i,j,l]of[[0,1,t.w],[1,2,t.h],[2,3,t.w],[3,0,t.h],[0,2,D],[1,3,D]]){const A=p[i],B=p[j],dx=B.x-A.x,dh=B.h-A.h,d=Math.hypot(dx,dh)||.01,k=(d-l)/d*.5;A.x+=dx*k;A.h+=dh*k;B.x-=dx*k;B.h-=dh*k}
      if(b.fall&&!b.gnd){let hit=0;for(const q of p)if(q.h<-18-depX(q.x))hit=1;if(hit)railHit(b);ctr(b);continue}
      for(const q of p){const v=q.h-q.ph;if(grind(q,b,it?.05:.16,.18)&&!it&&v<-2.4&&!(b.sn>G.t)){b.sn=G.t+.25;SND.play(b.k=='varil'?'metal':'hit');dust(q.x,q.h,3)}if(q.gnd)b.gnd=1}ctr(b)}
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(!(L[i].sl&&L[j].sl)&&!L[i].fall&&!L[j].fall&&!L[i].gnd&&!L[j].gnd)pair(L[i],L[j])}
  for(const b of L){if(b.dead||b.sl)continue;ctr(b);if(b.gnd)for(const q of b.p){q.x-=G.v*dt*.9;q.px-=G.v*dt*.9}if(b.h>28&&inTun(b.x)&&!b.gnd)hitProp(b,99);let m=0;for(const q of b.p)m=Math.max(m,Math.abs(q.x-q.px)+Math.abs(q.h-q.ph));b.q=m<.24?b.q+dt:0;if(b.q>.4){b.sl=1;for(const q of b.p){q.px=q.x;q.ph=q.h}}
    // hızlı uçan sandık zombiyi devirir
    const v=(b.p[0].x-b.p[0].px+b.p[2].x-b.p[2].px)*30;if(Math.abs(v)>85)for(const z of G.zs)if(!z.dead&&!z.lw&&z.st=='on'&&!(z.dn>0)&&z.x>b.x0-5&&z.x<b.x1+5&&b.h1>z.h&&b.h0<z.h+24){const s=Math.sign(v);z.pw=90;hurtZ(z,Math.min(45,Math.abs(v)*.2),s);if(!z.dead){z.kb+=s*90/massZ(z);knock(z,s,R(.9,1.3))}pokeProp(b,b.x,b.h,-v*.35,20)}}
  G.prop=L.filter(b=>!b.dead&&b.x>cx-260&&!G.loose.some(l=>l.ws.some(w=>b.x>w.x&&b.x<w.x+w.len)))}
function hitProp(b,d){b.hp-=d;if(b.hp<=0&&!b.fz){if(b.k=='varil')b.fz=R(.04,.14);else breakProp(b)}else if(b.k=='varil'&&b.hp<16)b.leak=1}
function breakProp(b){if(b.dead)return;b.dead=1;const y=baseY(b.x)-b.h;if(b.k=='varil'){boom(b.x,y,46,95);return}
  SND.play('hit');for(let i=0;i<6;i++)gib(PLANK[i&1],b.x+R(-5,5),b.h+R(-4,4),{vx:R(-40,40)});part(b.x,y,8,{c:['#9a6c3e','#c0905c'],s:80,z:1.5});
  if(b.gnd)return;if(b.k=='kutu'){const k=Object.keys(P.g).filter(k=>k!='tabanca'&&P.g[k].r<capOf(k));if(k.length){const w=k.includes(P.gun)?P.gun:pick(k);P.g[w].r=Math.min(capOf(w),P.g[w].r+Math.ceil(GUNS[w].rf*.3));float(b.x,y-14,'+MERMİ','#d8a63c');return}}const s=RI(2,3);G.scrap+=s;float(b.x,y-14,'+'+s+' HURDA','#d8a63c')}
const lowP=b=>b.fall||b.gnd;
/* ---------- oyuncu, zombi ve mermiyle temas ---------- */
const nudge=(b,d,k)=>{for(const q of b.p){q.x+=d;q.px+=d*k}wake(b)};
function contact(e,w,hgt,str){for(const b of G.prop||[]){if(b.dead||b.gnd||b.fall||b.x1<e.x-w||b.x0>e.x+w||b.h1<e.h+2.5||b.h0>e.h+hgt)continue;const s=b.x>e.x?1:-1,o=s>0?e.x+w-b.x0:b.x1-(e.x-w);if(o<=0)continue;nudge(b,s*o*str,.55);e.x-=s*o*(1-str)*.9;if(e===P&&P.vx*s>0)P.vx*=.9}}
function propTop(x,ph,w){let t=-99;for(const b of G.prop||[])if(!b.dead&&!b.gnd&&!b.fall&&x>b.x0-w&&x<b.x1+w&&b.h1<=ph+1.2&&b.h1>t){const e=Math.max(...[0,1,2,3].map(i=>{const A=b.p[i],B=b.p[(i+1)%4];return Math.min(A.h,B.h)}));if(b.h1-e<3)t=b.h1}return t}
function updTouch(dt){if((P.st=='free')&&P.h>28)contact(P,5,24,.55);for(const z of G.zs)if(!z.dead&&!z.lw&&z.st=='on'&&!z.rag&&!z.pu&&z.h>28)contact(z,z.k=='sisko'?8:5,isCr(z)?8:24,z.k=='sisko'?.8:isCr(z)?.35:.55)}
function bulProp(b){const h=baseY(b.x)-b.y;for(const q of G.prop||[])if(!q.dead&&!q.fz&&b.x>q.x0&&b.x<q.x1&&h>q.h0&&h<q.h1&&inBox(q,b.x,h)){if(b.hs){if(b.hs.includes(q))continue;b.hs.push(q)}hitProp(q,b.d);const s=Math.hypot(b.vx,b.vy)||1,k=b.fl?0:clamp(18+b.kb*.35,15,60);pokeProp(q,b.x,h,b.vx/s*k,-b.vy/s*k*.6+(b.fl?0:6));if(b.fl)continue;part(b.x,b.y,3,{c:q.k=='varil'?['#ffd25a','#fff3c8']:['#9a6c3e','#c0905c'],s:60,l:.3,e:q.k=='varil'?1:0});if(!b.prc)return 1}
  if(!b.fl)for(const o of G.body||[])if(!o.sh||o.sh!=b){const c=o.p[1];if(Math.abs(c.x-b.x)<14&&Math.abs(c.h-h)<9){o.sh=b;const s=Math.sign(b.vx);if(pokeRag(o,b.x,h,s*clamp(b.kb*.5+14,16,80),18,12)){spray(b.x,h,2,s);if(o.dead)o.t=Math.min(o.t,7)}}}return 0}
function blast(x,h,r,pw){for(const o of[...(G.body||[]),...G.zs.map(z=>z.rag).filter(Boolean)]){const c=o.p[2],d=Math.hypot(c.x-x,c.h-h);if(d<r*1.5){const k=(1-d/(r*1.5))*pw,s=(c.x-x)/(d||1);o.hold=0;pokeRag(o,x,h-6,s*k*1.1,k*.85,r*1.8)}}
  for(const b of G.prop||[]){if(b.dead)continue;const d=Math.hypot(b.x-x,b.h-h);if(d<r*1.4){const k=(1-d/(r*1.4))*pw,s=(b.x-x)/(d||1);pokeProp(b,b.x-s*5,b.h-5,s*k,k*.8);if(d<r)hitProp(b,75*(1-d/r))}}}
function kickProps(d){let n=0;for(const b of G.prop||[])if(!b.dead&&(b.x-P.x)*d>-4&&Math.abs(b.x-P.x)<24&&b.h1>P.h&&b.h0<P.h+20){pokeProp(b,b.x-d*5,b.h+1,d*(190+18*SAVE.ck.tekme),62);n=1}
  for(const o of G.body||[]){const c=o.p[2];if((c.x-P.x)*d>-8&&Math.abs(c.x-P.x)<24&&Math.abs(c.h-P.h)<14){pokeRag(o,c.x,c.h,d*150,90,16);n=1}}return n}
