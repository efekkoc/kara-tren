// HERO: oyuncu. Hazır kare yok; iskelet her karede hesaplanıp doğrudan ekrana çizilir. Ölçü 96x96 nokta, ayak tabanı y=84, merkez x=48, sağa bakar.
let HC={};
function buildPlayer(z=0,ck={}){const{can=0,hiz=0,tekme=0,kol=0,cep=0}=ck,P=HC={z,can,hiz,tekme,kol,tnt:cep,skin:'#d9a47c',hair:'#3a261c',coat:'#80583a',shirt:'#3c4452',pants:'#46526a',shoe:'#3a2c24',belt:'#2c2018',scarf:'#d02a36'};
  if(z>=5)P.coat='#4a4f5e';if(hiz>=3)P.pants='#343a4c';P.wrap=hiz&&['#c8b890','#c8b890','#e08a3a','#e08a3a','#ffb43c'][hiz-1];P.knee=hiz>=2?'#c8702c':z>=3?'#8c98a6':0;
  P.boot=tekme&&['#8a7a64','#8d95a2','#a4aeba','#a4aeba','#ffb43c'][tekme-1];P.glove=kol?['#6b4326','#4a3226','#5a606c','#76808c','#c69a45'][kol-1]:'#4a382c';P.brace=kol>=2&&['#6b4326','#76808c','#8d95a2','#c69a45'][kol-2]}
buildPlayer();
// iki kemikli eklem: a'dan hedefe; dönen [dirsek/diz, uç]
function ik(ax,ay,tx,ty,l1,l2,s){let dx=tx-ax,dy=ty-ay,D=Math.hypot(dx,dy)||.01;const m=l1+l2-.3;if(D>m){dx*=m/D;dy*=m/D;D=m}D=Math.max(D,Math.abs(l1-l2)+.5);const b=Math.atan2(dy,dx),k=Math.acos(clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1))*s;return[ax+Math.cos(b+k)*l1,ay+Math.sin(b+k)*l1,ax+dx,ay+dy]}
/* a: hy kalça çöküşü, ln eğilme, f1/f2 ayak [x,y,açı] (nokta, yere göre), h1/h2 el hedefi, hd kafa eğimi, ct palto savrulması. top=1: yalnız ön kol */
function heroLayers(A,a,top){const P=HC,hx=47+(a.hx||0),hy=53+(a.hy||0),ln=a.ln||0,sx=48+(a.hx||0)+ln,sy=35+(a.hy||0)*.92+Math.abs(ln)*.12,bw=P.can*.22,g=A.g;
  const leg=(F,near)=>{const o={l:near?0:-.26},X=48+F[0],Y=80+F[1],hX=hx+(near?1.2:-1.2),[kx,ky,ex,ey]=ik(hX,hy,X,Y,14.6,14.4,-1),t=F[2]||0,C=Math.cos(t),S=Math.sin(t),T=(x,y)=>[ex+x*C-y*S,ey+x*S+y*C],L=(u,d=0)=>[lerp(kx,ex,u)+d,lerp(ky,ey,u)];
    A.cap(hX,hy,4.8,kx,ky,3.7,P.pants,o);A.cap(kx,ky,3.6,ex,ey-1,2.7,P.pants,o);A.cap(kx,ky,2.9,kx,ky,2.9,P.pants,{...o,ns:1});
    if(P.wrap)A.cap(...L(.26),3.7,...L(.42),3.5,P.wrap,{...o,w:1});
    const bt=P.tekme>=3?P.boot:P.shoe;A.cap(...L(.52),3.5,ex,ey,3.2,bt,o);A.poly([T(-3.8,-1.4),T(0,-2.6),T(3.4,-.8),T(8,.8),T(8.4,3.9),T(-4,3.9)],P.shoe,o);A.line(...T(-3.4,3.5),...T(7.8,3.5),1.1,'#120d10');
    if(P.boot){A.poly([T(3.4,-.6),T(8,.8),T(8.4,3.2),T(3.6,3.2)],P.boot,{...o,w:1});if(P.tekme>=4)A.poly([T(8,.8),T(11.4,2.2),T(8.2,3.4)],'#e8eef4',{sharp:1,w:.8})}
    if(near)for(let i=0;i<3;i++)A.line(...L(.6+i*.14,-2),...L(.62+i*.14,2.2),.7,'#b09a78',.7);if(P.knee&&near)A.ell(kx+1,ky,3.5,3.9,P.knee)};
  const arm=(x,y,T,near)=>{const o={l:near?.04:-.26},[ex,ey,qx,qy]=ik(x,y,T[0],T[1],12+(a.al||0),12.5+(a.al||0),1),w=bw*.7;A.cap(x,y,3.9+w,ex,ey,3.2+w,P.coat,o);A.cap(ex,ey,3.2+w,lerp(ex,qx,.82),lerp(ey,qy,.82),2.7+w*.6,P.coat,o);A.cap(ex,ey,2.5+w,ex,ey,2.5+w,P.coat,{...o,ns:1});
    if(P.brace){A.cap(lerp(ex,qx,.3),lerp(ey,qy,.3),3.3+w,lerp(ex,qx,.76),lerp(ey,qy,.76),3+w*.6,P.brace,{...o,w:1.1});if(P.kol>=5){g_glow(g,lerp(ex,qx,.5),lerp(ey,qy,.5),4,'#7af4ff');A.dot(lerp(ex,qx,.5),lerp(ey,qy,.5),1.1,'#d8ffff')}}
    A.ell(qx,qy,2.9,2.7,P.glove,o);A.line(qx+1,qy-1.4,qx+2.6,qy-.2,1.1,P.skin);
    if(near){if(P.can){const u=lerp(x,ex,.5),v=lerp(y,ey,.5),t=Math.atan2(ey-y,ex-x);g.save();g.translate(u,v);g.rotate(t);A.box(-1.6,-3.8-w,3.2,7.6+w*2,'#ece6d6',.6);A.box(-1.3,-.6,2.6,1.2,'#c42a34',.1);A.box(-.6,-1.6,1.2,3.2,'#c42a34',.1);g.restore()}if(P.z>=2){A.ell(x-.5,y-1,5,4.3,'#8994a2');A.line(x-3,y-3,x+1.6,y-3.4,1,'#dfe8f0',.8)}}};
  if(top){if(a.h1)arm(sx-1.6,sy+3,a.h1,1);return}
  // sırt çantası
  A.poly([[sx-3,sy],[sx-9.6,sy+1],[sx-11.4,sy+8],[sx-10.6,sy+15.6],[sx-4,sy+16]],P.can>=5?'#8a2430':'#6b5238');A.line(sx-10.4,sy+8,sx-5,sy+7.6,1.2,'#33241a');if(P.can>=4)A.cap(sx-10,sy-1,2.7,sx-6,sy-1.4,2.7,'#b89a62');
  for(let i=0;i<P.tnt;i++){const x=sx-12+(i%3)*2.6,y=sy+(i>2?6:-2)+(i&1);A.cap(x+1,y,1.1,x+1,y+5.4,1.1,'#d0323a',{w:.9});A.line(x+1,y-1,x+2,y-2.6,.6,'#ffd890')}
  if(a.h2)arm(sx+2.5,sy+2.5,a.h2,0);
  // palto arka eteği: savrulan tek parça
  const ct=a.ct||0,fl=a.fl||0,q=Math.abs(ct),tx=hx-6-ct*11+fl,ty=hy+20-q*6;A.poly([[hx+3,hy-5],[hx-6,hy-5],[hx-8-ct*4,hy+7-q],[tx-4,ty-1],[tx-1.6,ty+2.4],[tx+1.4,ty-.6],[tx+4,ty+2],[tx+6.4,ty-1.6],[hx+1.6-ct*2,hy+9]],P.coat,{l:-.2});
  leg(a.f2,0);leg(a.f1,1);
  // gövde: gömlek, zırh, açık palto
  A.poly([[sx-3,sy-1],[sx-5-bw,sy+5],[hx-4.6,hy-1],[hx+5.4+bw*.4,hy-1],[sx+7.4+bw,sy+6],[sx+5.4,sy-1]],P.shirt);
  if(P.z>=1){A.poly([[sx-2,sy+.6],[sx-3,sy+7],[hx-3,hy-5],[hx+6+bw*.4,hy-5],[sx+7.8+bw,sy+6],[sx+5.6,sy+.4]],'#73543a',{w:1.2});A.box(hx+1,hy-9.4,4,4,'#52402a',.6);A.line(hx+1.2,hy-9,hx+4.8,hy-9,.7,'#b08a58')}
  if(P.z>=3){const M=P.z>=5?'#a8b4c0':'#8390a0';A.poly([[sx-1,sy],[sx-2,sy+7],[sx+1,sy+13],[sx+6.6,sy+12],[sx+8.6+bw,sy+6],[sx+6,sy]],M,{w:1.2,l:.06});A.line(sx+3.4,sy+1.4,sx+3.2,sy+11.6,.8,'#3a424e',.8);A.dot(sx+6,sy+2.4,.7,'#f4f8fc');A.dot(sx+5.6,sy+10.6,.7,'#f4f8fc')}
  A.line(hx-5,hy-1.6,hx+5.4,hy-1.8,2.4,P.belt);A.box(hx+2.6,hy-3.4,3.2,3.2,'#e0b850',.6);
  A.poly([[sx-4,sy-1.6],[sx-8.4-bw,sy+4],[lerp(sx,hx,.6)-7.4-bw*.6,sy+11],[hx-7.4,hy],[hx-8-ct*2,hy+6],[hx-1-ct*2,hy+8.6],[hx+1.6-ct*1.4,hy+6],[hx+.8,hy-3],[sx+1,sy+9],[sx+2.6,sy+2],[sx+1,sy-1.6]],P.coat);A.inn(()=>{A.line(sx+1.6,sy+1,hx+.2,hy+5,1.5,ramp(P.coat)[4],.55);A.line(sx-5,sy+9,sx-2,sy+13,.8,'#1a0f16',.35);A.line(hx-6,hy-3.4,hx-1,hy-2.8,.8,'#1a0f16',.4)});
  A.box(hx-6.4,hy-1,3.4,6,'#54382a',.8);A.line(hx-6,hy+.4,hx-3.4,hy+.4,.9,'#9a7450');if(P.can==2)A.ell(hx-5,hy+5,3,3.4,'#6a8a4c',{w:1.1});if(P.can>=3){A.poly([[hx-10,hy-1],[hx-3,hy-1],[hx-3,hy+6],[hx-10,hy+6]],'#e4e0d0',{sharp:1,w:1.1});A.box(hx-7.3,hy+.2,1.8,4.8,'#c42a34',.2);A.box(hx-8.8,hy+1.7,4.8,1.8,'#c42a34',.2)}
  // kafa: baktığı yere döner
  const S=P.skin,H=P.hair;g.save();g.translate(sx+1.2,sy-3);g.rotate(clamp((a.hd||0)*.42,-.45,.4));const kx=.8,ky=-7.2;
  A.cap(-.6,4,3,.2,-1,2.7,S,{l:-.24});if(P.z<4)A.poly([[kx-1,ky-7],[kx-7,ky-5],[kx-8.6-ct,ky+1],[kx-7,ky+5.4],[kx-3,ky+4],[kx,ky-2]],H,{l:-.12});
  A.poly([[kx-1,ky-6.6],[kx-5.6,ky-4],[kx-5.8,ky+1],[kx-3.6,ky+4.6],[kx,ky+6.6],[kx+4,ky+7],[kx+6,ky+4.6],[kx+6.2,ky],[kx+5.6,ky-4.4],[kx+2,ky-6.8]],S);A.inn(g=>{g.fillStyle='rgba(74,50,44,.34)';g.beginPath();g.moveTo(kx-4,ky+1);g.quadraticCurveTo(kx,ky+4.4,kx+3,ky+2.6);g.lineTo(kx+8,ky+3);g.lineTo(kx+8,ky+9);g.lineTo(kx-5,ky+9);g.fill()});
  A.poly([[kx+5,ky-1.2],[kx+7.7,ky+1.6],[kx+5.4,ky+2.6]],S,{ns:1});A.ell(kx-2.2,ky+.6,1.3,1.9,S,{w:.9,l:-.04});A.ell(kx+3.5,ky-.8,1.9,1.2,'#f4ecda',{ns:1});A.dot(kx+4.3,ky-.7,1,'#2c4a60');A.dot(kx+4.5,ky-.9,.4,'#0c1016');A.line(kx+1.4,ky-3,kx+5.6,ky-2.4,1.2,ramp(H)[1]);A.line(kx+3,ky+4,kx+5.6,ky+3.8,.8,'#6a3a30');
  if(P.z<4){const u=ct*1.2;A.poly([[kx+5.6,ky-3.4],[kx+8,ky-7],[kx+4.6,ky-7.2],[kx+4.4-u,ky-11.4],[kx+.6,ky-8.6],[kx-2.6-u,ky-12],[kx-3.8,ky-8],[kx-8-u,ky-9],[kx-6.8,ky-4.8],[kx-10-u,ky-3],[kx-6.4,ky-.6],[kx-3.8,ky-2.4],[kx-2.4,ky-4.6],[kx+1.6,ky-4]],H,{sharp:1});A.inn(()=>{for(let i=0;i<4;i++)A.line(kx+3-i*2.6,ky-9,kx+1-i*2.6,ky-5,.7,ramp(H)[4],.45)});
    if(P.z>=1){A.line(kx-6,ky-3.6,kx+6,ky-4,1.5,'#2c2018');A.ell(kx+3,ky-4.2,2.8,2.4,'#b08a48',{w:1});A.ell(kx+3.2,ky-4.2,1.7,1.4,'#6ac4d0',{ns:1});A.dot(kx+3.8,ky-4.8,.5,'#eaffff')}}
  else{const M='#76828f';A.poly([[kx+7.4,ky-1.6],[kx+6.6,ky-6.6],[kx+1,ky-9.4],[kx-5.6,ky-7.8],[kx-8.4,ky-2],[kx-7.6,ky+1.4],[kx-3,ky-.4]],M);A.inn(g=>{g.fillStyle='rgba(235,245,255,.45)';g.beginPath();g.ellipse(kx,ky-6.6,4,1.2,-.2,0,TAU);g.fill()});A.line(kx-7.6,ky-.4,kx+7.6,ky-1.8,1.5,ramp(M)[1]);A.line(kx-3,ky,kx-1,ky+6,1,'#2c2018');if(P.z>=5){A.poly([[kx+1,ky+2],[kx+7,ky+1.4],[kx+8,ky+5],[kx+4.6,ky+8],[kx,ky+6.6]],'#4a505c',{w:1.2});A.ell(kx+7,ky+5,2.2,2.2,'#a4b0bc',{w:1});A.dot(kx+7.2,ky+5,1,'#1c1f26')}}g.restore();
  // atkı ve yaka
  A.poly([[sx-5,sy-3],[sx+.6,sy-2.4],[sx+5.6,sy-2.6],[sx+6.4,sy+.6],[sx+3,sy+3.4],[sx-3,sy+3],[sx-6.4,sy]],P.scarf);A.inn(()=>{A.line(sx-5,sy-.4,sx+5.4,sy+.4,.8,'#6a0f1c',.6);A.line(sx-3,sy+1.8,sx+4,sy+2,.7,'#6a0f1c',.5)});A.poly([[sx-7,sy-3.4],[sx-4.4,sy-2],[sx-2.6,sy+4],[sx-6.4,sy+3.6]],P.coat,{l:.1,w:1.2})}
// namlu alevi
function muzzle(q,x,y,s,c){q.save();q.translate(x,y);q.scale(s,s);g_glow(q,3,0,13,c,.6);const R0=hash(G.t*61)*2;for(const[k,z]of[[c,1],['#fff6d8',.58]]){q.fillStyle=k;q.beginPath();q.moveTo(-1,-1.4*z);q.quadraticCurveTo(4*z,-3.4*z,5.4*z,-5*z);q.quadraticCurveTo(5*z,-2*z,7*z,-1.4*z);q.lineTo((12+R0)*z,0);q.lineTo(7*z,1.4*z);q.quadraticCurveTo(5*z,2*z,5.4*z,5*z);q.quadraticCurveTo(4*z,3.4*z,-1,1.4*z);q.fill()}q.restore()}
const FORE={tabanca:0,pompali:13,tufek:14,keskin:13,alev:14,bomba:15,tesla:13};
// q: birim koordinatlı bağlam. gn: {k,l,a(-90..90 derece),rec,rl(0..1),mz}
let HO=null,HM=null;function heroDraw(Q,X,Y,f,a,gn){const S=6;if(!HO){HO=mk(100*S,80*S);HO.D=S}const o=HO.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,HO.width,HO.height);o.setTransform(S,0,0,S,0,0);heroRaw(o,50,56,f,a,gn);sil(HO,Q.HK||(G.state=='garage'?.3:.55),.5);Q.drawImage(HO,X-50,Y-56,100,80);if(HM){const m=HM;HM=null;Q.save();Q.translate(X,Y);Q.scale(f,1);Q.translate(m[0],m[1]);Q.rotate(m[2]);muzzle(Q,m[3],m[4],m[5],m[6]);Q.restore()}}
function heroRaw(q,X,Y,f,a,gn){let O,off;if(gn){const k=gn.k,two=FORE[k];off=two?-2:4;let A=gn.a,rl=gn.rl||0;if(rl)A-=Math.sin(rl*Math.PI)*.55;gn.A=A;O=[(a.ln||0)/2,-22+(a.hy||0)*.45];const pt=(x,y)=>[48+(O[0]+Math.cos(A)*x-Math.sin(A)*y)*2,84+(O[1]+Math.sin(A)*x+Math.cos(A)*y)*2],rx=off-gn.rec*2.5;
    a.h1=pt(rx+4,1);a.h2=two?pt(rx+two,1.6):pt(rx+4.5,2.4);a.hd=A*.8;if(rl){const u=Math.sin(rl*Math.PI*2)**2,h=[45+(a.ln||0),54+(a.hy||0)];a.h2=[lerp(a.h2[0],h[0],u),lerp(a.h2[1],h[1],u)]}}
  const r=new Ras(0,0,q),lay=top=>{q.save();q.scale(.5,.5);q.translate(-48,-84);heroLayers(r,a,top);q.restore()};q.save();q.translate(X,Y);q.scale(f,1);if(a.rot){q.rotate(a.rot);q.translate(0,a.piv||0)}lay(0);
  if(gn){q.save();q.translate(O[0],O[1]);q.rotate(gn.A);drawGun(q,off-gn.rec*2.5,-5,gn.k,gn.l,1);
    if(gn.mz)HM=[O[0],O[1],gn.A,gunIm(gn.k,gn.l,1).tip+off-1,-1.6,.8+gn.l*.09+(gn.k=='pompali'?.5:0),gn.l>5?'#ff7a3a':'#ffc04a'];q.restore()}
  lay(1);q.restore()}
/* ---------- duruş: hız, zemin, durum -> eklem hedefleri ---------- */
const STR=v=>lerp(17,37,clamp(Math.abs(v)/100,0,1)); // bir tam adım döngüsünde alınan yol
function gaitFoot(p,v){const s=clamp(Math.abs(v)/100,0,1),d=lerp(.62,.44,s),A=d*STR(v);p=((p%1)+1)%1;if(p<d){const k=p/d;return[A*(1-2*k),k>.75?-(k-.75)*4*lerp(1,4,s):0,k>.75?(k-.75)*2.2*s:k<.12?-.25*s:0]}const k=(p-d)/(1-d),e=k*k*(3-2*k);return[A*(2*e-1),-Math.sin(k*Math.PI)*lerp(4,10,s)-(1-k)*3*s,lerp(.9,-.3,k)*s]}
function heroPose(){const v=P.vx*P.face,b=P.mb,t=G.t,s=clamp(Math.abs(v)/100,0,1),w=wagAt(P.x),gi=w?-1:gapAt(P.x),sl=P.gr?(w?w.s:gi>=0?(wy(G.wagons[gi],G.wagons[gi].x)-wy(G.wagons[gi+1],G.wagons[gi+1].x+G.wagons[gi+1].len))/GAP:0)*P.face:0,F=[0,.5].map((o,i)=>{const g=gaitFoot(P.gp+o,v),id=i?[-6,0,0]:[5,0,0];let f=[lerp(id[0],g[0],b),lerp(id[1],g[1],b),lerp(0,g[2],b)];
    const up=clamp(P.vy/160,-1,1),air=i?[-9-up*3,-4-Math.max(0,up)*5,.7]:[7+up*3,-7-Math.max(0,up)*8,.1];f=f.map((q,j)=>lerp(q,air[j],P.ab));f[1]+=f[0]*sl;return f});
  const bob=b*(1-P.ab)*(1.2+s*1.6)*Math.cos(P.gp*TAU*2),a={f1:F[0],f2:F[1],hy:P.sq*9+bob+b*s*1.4+(1-b)*Math.sin(t*2.2)*.4+(P.ab>.5?-1:0),ln:P.ln,ct:P.ct2,fl:Math.sin(t*13)*(P.h>28?1.5:.3)};
  if(P.kick>0){const k=1-P.kick/.42,e=k<.25?k/.25:k<.55?1:1-(k-.55)/.45;a.f1=[lerp(a.f1[0],k<.25?6:27,e),lerp(a.f1[1],k<.18?-20:-24,e),-1.1*e];a.ln=lerp(a.ln,-5,e);a.hy+=e*1.5}return a}
function drawP(){const X=P.x-cx,y0=baseY(P.x)-P.h,Y=hf(y0-cy);if(P.inv>0&&P.inv<.5&&Math.floor(P.inv*20)%2)return;
  if(P.st=='under'){const q=P.x*.09,u=Math.sin(q*TAU)*5,m=Math.abs(P.vx)>2?1:0;heroDraw(g,X,hf(baseY(P.x)-cy+16),-P.face,{f1:[15,-9+u*m,-1.3],f2:[14,-3-u*m,-1.3],h1:[68,38+u*m],h2:[69,32-u*m],hy:2,ct:-.9,fl:Math.sin(G.t*15)*2,rot:-Math.PI/2,piv:15});return}
  if(P.st=='climb'||P.st=='vault'){const q=P.h*.055,u=Math.sin(q*TAU),e=P.st=='vault'?P.vk:0;heroDraw(g,X,Y,P.face,{f1:[lerp(10,4,e),lerp(-11+u*7,0,e),-.2],f2:[lerp(9,-7,e),lerp(-11-u*7,-14,e),.4],h1:[lerp(61,64,e),lerp(20+u*9,60,e)],h2:[lerp(62,66,e),lerp(20-u*9,56,e)],hy:e*(1-e)*22,ln:lerp(2,8*(1-e),e),hd:-.5*(1-e),ct:.1});return}
  if(P.st=='turret'){const w=P.tw,px=w.x+112,dir=w.ta,k=P.mt,ex=wy(w,px)-ROOF-14,hp=o=>{const wx=px-Math.cos(dir)*(11+w.rk)+Math.sin(dir)*o,wY=ex-Math.sin(dir)*(11+w.rk)-Math.cos(dir)*o;return[48+(wx-P.x)*P.face*2,84+(wY-y0)*2]},a=heroPose(),A=hp(-1),B=hp(2);a.h1=[lerp(52,A[0],k),lerp(56,A[1],k)];a.h2=[lerp(56,B[0],k),lerp(56,B[1],k)];a.ln+=4*k;a.hy+=k*(3+Math.max(0,-Math.sin(dir))*5);a.hd=clamp(Math.atan2(Math.sin(dir),Math.abs(Math.cos(dir))),-.8,.6);heroDraw(g,X,Y,P.face,a);scarf(X,Y,a);return}
  const a=heroPose(),k=P.gun,A=P.face>0?P.aim:Math.PI-P.aim;scarf(X,Y,a);
  heroDraw(g,X,Y,P.face,a,{k,l:glv(k),a:Math.atan2(Math.sin(A),Math.cos(A)),rec:P.rec,rl:P.rl>0?1-P.rl/P.rlm:0,mz:P.mz>0&&k!='tesla'&&k!='alev'&&k!='bomba'})}
function scarf(X,Y,a){const n=8,L=(13+SAVE.ck.hiz*3)/n,wd=P.h>28?1:.3,k=clamp(wd+Math.abs(P.vx)/160,0,1),p=[];for(let i=0;i<=n;i++){const u=i/n;p.push([X-P.face*(2+i*L*lerp(.5,1.1,k))+(a.ln||0)/2*P.face,Y-24.4+(a.hy||0)/2+Math.sin(G.t*13-i*.9)*u*2.8*wd+u*u*lerp(11,2,k)-P.vy*.012*u])}
  for(const[o,c]of[[1.1,'#8a1626'],[0,'#d8323e']]){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y+o-1.5+i*.05):g.moveTo(x,y+o-1.4));for(let i=n;i>=0;i--)g.lineTo(p[i][0]+(i==n?P.face*1.6*(i&1?1:-1):0),p[i][1]+1.5-i*.06+o*.4);g.closePath();if(o){g.strokeStyle='#1a060c';g.lineWidth=.9;g.lineJoin='round';g.stroke()}g.fillStyle=c;g.fill()}}
