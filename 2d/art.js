// ART: pürüzsüz çizim motoru, karakterler, vagonlar, arka planlar, ses. Hepsi kodla çizilir.
const W=426,H=240,TAU=Math.PI*2;
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
// ekran çözünürlüğü: birim başına piksel
let SS=clamp(Math.ceil(Math.min((innerWidth||1280)/W,(innerHeight||720)/H)*(devicePixelRatio||1)-.2),3,4);
function mk(w,h,f){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);const g=c.getContext('2d');g.imageSmoothingEnabled=true;if(f)f(g,w,h);return c}
const hx=c=>c.length==4?[1,2,3].map(i=>parseInt(c[i]+c[i],16)):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const MX={};
const mix=(a,b,t)=>{const k=a+b+t.toFixed(2);if(MX[k])return MX[k];const p=hx(a),q=hx(b);return MX[k]='#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
const hf=v=>v;
function mk2(w,h,f,D=4){const c=mk(w*D,h*D);c.D=D;const g=c.getContext('2d');g.scale(D,D);if(f)f(g,w,h);return c}
const img=(g,im,x,y)=>g.drawImage(im,x,y,im.width/(im.D||1),im.height/(im.D||1));
function limb(g,x0,y0,x1,y1,t,col){g.strokeStyle=col;g.lineWidth=t;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
const RC={};
const ramp=c=>RC[c]||(RC[c]=[mix(c,'#120a20',.66),mix(c,'#1c1230',.34),mix(c,'#ffdca8',.04),mix(c,'#ffdca8',.22),mix(c,'#fff0d2',.46)]);
/* ---------- yazı ---------- */
const FA='"Avenir Next Condensed","DIN Condensed","Roboto Condensed","Arial Narrow",sans-serif',FB='"DIN Condensed","Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';
const TWC=new Map(),TG=mk(4,4).getContext('2d'),fnt=sc=>sc>=2?(7.1*sc)+'px '+FB:'bold '+(7*sc)+'px '+FA;
function txtW(s,sc=1){s=String(s).toLocaleUpperCase('tr');const k=sc+s;let w=TWC.get(k);if(w===undefined){TG.font=fnt(sc);w=TG.measureText(s).width;if(TWC.size>900)TWC.clear();TWC.set(k,w)}return w}
function txt(g,s,x,y,col='#e8dcc0',sc=1,al=0,ns){s=String(s).toLocaleUpperCase('tr');g.font=fnt(sc);g.textAlign=al==.5?'center':al==1?'right':'left';g.textBaseline='alphabetic';const by=y+7.2*sc;
  if(!ns)g.fillStyle='rgba(10,6,14,.6)',g.fillText(s,x+.35,by+.5);g.fillStyle=col;g.fillText(s,x,by)}
/* ---------- yuvarlak hatlı gövde parçaları. Eski ölçü: 1 birim = 2 nokta ---------- */
const TN={};
function tone(col,l){const k=col+(l||0).toFixed(2);if(TN[k])return TN[k];const c=l<0?mix(col,'#140c22',Math.min(.8,-l*1.35)):l>0?mix(col,'#fff0d2',Math.min(.6,l*.7)):col;return TN[k]={hi:mix(c,'#ffeccc',.36),md:mix(c,'#ffdca8',.06),lo:mix(c,'#150c26',.5),ln:mix(c,'#08050e',.8)}}
const RQ=2;
class Ras{
  constructor(w,h,g){this.w=w;this.h=h;if(g)this.g=g;else{this.c=mk(w*RQ,h*RQ);this.c.D=2*RQ;this.g=this.c.getContext('2d');this.g.scale(RQ,RQ)}this.last=null}
  // yol doldur: dış çizgi + ışıktan gölgeye geçiş
  fill(p,col,x,y,nx,ny,r,o={}){const g=this.g,t=tone(col,o.l);this.last=p;if(!o.ns){g.strokeStyle=t.ln;g.lineWidth=(o.w||1.7)*.62;g.lineJoin='round';g.stroke(p)}
    const q=g.createLinearGradient(x+nx*r,y+ny*r,x-nx*r,y-ny*r);q.addColorStop(0,t.hi);q.addColorStop(.36,t.md);q.addColorStop(1,t.lo);g.fillStyle=q;if(o.a)g.globalAlpha=o.a;g.fill(p);g.globalAlpha=1}
  cap(x0,y0,r0,x1,y1,r1,col,o={}){const p=new Path2D(),dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(L<=Math.abs(r0-r1)+.01){const b=r0>r1;p.arc(b?x0:x1,b?y0:y1,Math.max(r0,r1),0,TAU)}
    else if(L>r0*1.7&&r0>=2.2&&!o.st){const ux=dx/L,uy=dy/L,P=(t,d)=>[x0+dx*t-uy*d,y0+dy*t+ux*d],m=r0*1.13,n=r1*.8;p.moveTo(...P(0,r0*.9));p.bezierCurveTo(...P(.22,m*1.06),...P(.5,m*.94),...P(.8,n));p.quadraticCurveTo(...P(.93,n*.98),...P(1,r1));p.arc(x1,y1,r1,Math.atan2(ux,-uy),Math.atan2(-ux,uy),true);p.quadraticCurveTo(...P(.9,-r1*.9),...P(.72,-r1*.98));p.bezierCurveTo(...P(.5,-lerp(r0,r1,.5)*.98),...P(.2,-r0*.98),...P(0,-r0*.9));p.arc(x0,y0,r0*.95,Math.atan2(-ux,uy),Math.atan2(ux,-uy),true);p.closePath()}
    else{const a=Math.atan2(dy,dx),k=Math.acos((r0-r1)/L);p.arc(x0,y0,r0,a+k,a-k+TAU);p.arc(x1,y1,r1,a-k,a+k);p.closePath()}
    let nx=-dy/(L||1),ny=dx/(L||1);if(nx*.42-ny*.9<0){nx=-nx;ny=-ny}if(L<r0*1.2){nx=.42;ny=-.9}this.fill(p,col,(x0+x1)/2,(y0+y1)/2,nx,ny,Math.max(r0,r1),o)}
  ell(x,y,rx,ry,col,o={}){const p=new Path2D();p.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),o.rot||0,0,TAU);this.fill(p,col,x,y,.38,-.86,Math.max(rx,ry),o)}
  // yumuşak kapalı eğri; sharp ise köşeli
  poly(pts,col,o={}){const p=new Path2D(),n=pts.length;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    if(o.sharp){pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y))}else{const m=i=>[(pts[i%n][0]+pts[(i+1)%n][0])/2,(pts[i%n][1]+pts[(i+1)%n][1])/2];p.moveTo(...m(0));for(let i=1;i<=n;i++)p.quadraticCurveTo(pts[i%n][0],pts[i%n][1],...m(i))}p.closePath();
    this.fill(p,col,(x0+x1)/2,(y0+y1)/2,.35,-.9,Math.max(x1-x0,y1-y0)*.55,o)}
  line(x0,y0,x1,y1,w,col,a){const g=this.g;if(a)g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.globalAlpha=1}
  put(x,y,c){this.dot(x+.4,y+.4,.75,c)}
  dot(x,y,r,c){const g=this.g;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  box(x,y,w,h,c,rr){const g=this.g;g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,rr===undefined?Math.min(w,h)*.22:rr);g.fill()}
  // son çizilen parçanın içine çiz
  inn(f){const g=this.g,p=this.last;g.save();g.clip(p);f(g);g.restore();this.last=p}
  atop(f){const g=this.g;g.save();g.globalCompositeOperation='source-atop';f(g);g.restore()}
  splat(x,y,r,col,s=1,a=.8){this.atop(g=>{g.fillStyle=col;g.globalAlpha=a;g.beginPath();for(let i=0;i<9;i++){const q=hash(s+i)*TAU,d=hash(s+i*3.3)*r*.75,z=r*(.2+hash(s+i*1.7)*.42);g.moveTo(x+Math.cos(q)*d+z,y+Math.sin(q)*d);g.arc(x+Math.cos(q)*d,y+Math.sin(q)*d,z,0,TAU)}g.fill()})}
  tear(x,y,w,h,col,s=1){this.atop(g=>{const P=[],n=9;for(let i=0;i<n;i++){const a=i/n*TAU,k=.72+hash(s+i*2.1)*.4;P.push([x+w/2+Math.cos(a)*w/2*k,y+h/2+Math.sin(a)*h/2*k])}g.beginPath();P.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.strokeStyle='rgba(20,8,16,.75)';g.lineWidth=1.3;g.stroke();const q=g.createLinearGradient(x,y,x+w*.3,y+h);q.addColorStop(0,ramp(col)[1]);q.addColorStop(.5,ramp(col)[2]);q.addColorStop(1,ramp(col)[1]);g.fillStyle=q;g.fill()})}
  canvas(){return sil(this.c)}}
// ters ışık: gövde koyulaşır, yalnız aya bakan dış kenar parlar
const RIM=mk(8,8);
function sil(c,k=.7,w=.5,rim='#ffd9a2',al){const D=c.D||4,W_=c.width,H_=c.height;if(al===undefined)al=Math.min(W_,H_)<84?.5:.95;if(RIM.width<W_||RIM.height<H_){RIM.width=Math.max(RIM.width,W_);RIM.height=Math.max(RIM.height,H_)}const r=RIM.getContext('2d'),g=c.getContext('2d');r.globalCompositeOperation='source-over';r.clearRect(0,0,RIM.width,RIM.height);r.drawImage(c,0,0);r.globalCompositeOperation='destination-out';r.drawImage(c,-w*D*.3,w*D);r.globalCompositeOperation='source-in';r.fillStyle=rim;r.fillRect(0,0,W_,H_);
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=k;g.fillStyle='#0c0a12';g.fillRect(0,0,W_,H_);g.globalAlpha=al;g.drawImage(RIM,0,0,W_,H_,0,0,W_,H_);g.restore();return c}
// yağlı boya dokusu: kenar ışığı, yumuşak leke, alta doğru koyulaşma
const vno=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(a,b)=>hash(a*1.37+b*57.31);return lerp(lerp(h(i,j),h(i+1,j),s),lerp(h(i,j+1),h(i+1,j+1),s),t)};
function refine(c,o={}){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),a=d.data,s=new Uint8ClampedArray(a),B=o.b===undefined?26:o.b,N=(o.n===undefined?9:o.n)*2.6,G_=o.g||0,E=2;
  const lum=i=>s[i]*.3+s[i+1]*.55+s[i+2]*.15,NW=Math.ceil(w/6)+2,NH=Math.ceil(h/6)+2,nz=new Float32Array(NW*NH);for(let y=0;y<NH;y++)for(let x=0;x<NW;x++)nz[y*NW+x]=vno(x*.34,y*.5)*.62+vno(x*.9+40,y*.22)*.38-.5;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(s[i+3]<120)continue;let k=0;const L=lum(i),u=y>=E?i-w*4*E:-1,v=y<h-E?i+w*4*E:-1;
    if(u<0||s[u+3]<120)k+=B;else{const e=L-lum(u);if(e>4||e<-4)k+=B*.8*(L>14?1:.3)}if(v<0||s[v+3]<120)k-=B*1.1;else{const e=L-lum(v);if(e>4||e<-4)k-=B*.75}
    const fx=x/6,fy=y/6,ix=fx|0,iy=fy|0,p=fx-ix,q=fy-iy,n0=nz[iy*NW+ix],n1=nz[iy*NW+ix+1],n2=nz[(iy+1)*NW+ix],n3=nz[(iy+1)*NW+ix+1];
    k+=(lerp(lerp(n0,n1,p),lerp(n2,n3,p),q)*N+((x*7+y*13)%5-2)*.5)*Math.min(1,L/60+.3);if(G_)k-=G_*1.5*(y/h-.3);
    a[i]=s[i]+k*1.06;a[i+1]=s[i+1]+k;a[i+2]=s[i+2]+k*.9}
  g.putImageData(d,0,0);return c}
// levhalardan kurulu metal parça (silah, taret)
function plates(w,h,A,ox=0,oy=0,T={},D=7){return mk2(w,h,g=>{g.translate(ox,oy);g.lineJoin='round';const P=A.map(([x,y,W_,H_])=>{const p=new Path2D();p.roundRect(x,y,W_,H_,Math.min(W_,H_)*(Math.min(W_,H_)>1.6?.24:.4));return p});
  g.strokeStyle='#07060b';g.lineWidth=1.15;for(const p of P)g.stroke(p);
  A.forEach(([x,y,W_,H_,c],i)=>{c=T[c]||c;if(Math.min(W_,H_)<=.6){g.fillStyle=c;g.fill(P[i]);return}const t=tone(c,0),q=g.createLinearGradient(0,y,0,y+H_);q.addColorStop(0,t.hi);q.addColorStop(.3,t.md);q.addColorStop(.62,mix(c,'#150c26',.16));q.addColorStop(1,t.lo);g.fillStyle=q;g.fill(P[i]);})},D)}
/* ---------- karakterler: 80x80 nokta, ayaklar y=72, merkez x=40, sağa bakar ---------- */
// ortak kafa: kx,ky kafa merkezi
function headArt(r,P,kx,ky,o={}){const Z=P.z,sd=P.seed||1,sk=P.skin,g=r.g,S=ramp(sk);
  if(P.lhair)r.poly([[kx-3,ky-8],[kx-9,ky-3],[kx-10-(o.ln||0),ky+10],[kx-13-(o.ln||0),ky+25],[kx-7-(o.ln||0),ky+22],[kx-4-(o.ln||0),ky+26],[kx-1,ky+12],[kx+2,ky-2]],P.hair);
  if(P.hood)r.poly([[kx-1,ky-12],[kx-10,ky-7],[kx-12,ky+3],[kx-9,ky+11],[kx+1,ky+11],[kx+4,ky+2],[kx+6,ky-8]],P.coat);
  r.poly([[kx-1,ky-9.4],[kx-7.4,ky-6.5],[kx-8.4,ky],[kx-6.4,ky+5],[kx-2,ky+7.6],[kx+2,ky+9.6],[kx+6,ky+8.8],[kx+7.6,ky+4.4],[kx+7.8,ky-1],[kx+7,ky-6],[kx+3,ky-9]],sk);
  r.inn(g=>{const q=g.createRadialGradient(kx+3,ky-4,1,kx,ky,12);q.addColorStop(0,'rgba(255,240,210,.18)');q.addColorStop(1,'rgba(20,8,30,.3)');g.fillStyle=q;g.fillRect(kx-14,ky-14,28,28)});
  r.ell(kx-2.4,ky+1.2,1.7,2.4,sk,{w:1,l:-.06});r.poly([[kx+6.6,ky-1],[kx+9.4,ky+2.4],[kx+7,ky+3.6]],sk,{ns:1,l:-.05});
  if(Z){const op=o.scr?4.6:2.6+(sd%2)*.7;
    // göz çukuru ve parlayan göz
    r.ell(kx+4.3,ky-1.2,3.1,2.7,'#22121c',{ns:1,l:-.4});const q=g.createRadialGradient(kx+4.8,ky-1,0,kx+4.8,ky-1,3.4);q.addColorStop(0,'#fffbe4');q.addColorStop(.28,P.eye);q.addColorStop(1,P.eye+'00');g.fillStyle=q;g.beginPath();g.arc(kx+4.8,ky-1,3.4,0,TAU);g.fill();
    r.line(kx+1.2,ky-4.6,kx+7,ky-3.2,1.5,S[0]);
    r.poly([[kx+1,ky+3.4],[kx+7.8,ky+3.2],[kx+7.4,ky+4+op],[kx+3.4,ky+5+op]],'#3a0a10',{w:1,l:-.3});for(let i=0;i<4;i++){r.poly([[kx+2+i*1.5,ky+3.3],[kx+3.2+i*1.5,ky+3.3],[kx+2.6+i*1.5,ky+5.2]],'#e8deb8',{ns:1,sharp:1});if(i<3)r.poly([[kx+3+i*1.4,ky+4.7+op],[kx+4+i*1.4,ky+4.6+op],[kx+3.5+i*1.4,ky+3+op]],'#cfc49a',{ns:1,sharp:1})}
    for(let i=0;i<3;i++)r.line(kx+4+i*1.3,ky+4.6+op,kx+4+i*1.3,ky+6.5+op+hash(sd+i)*4,.9,'#8a1218');
    r.splat(kx+4.5,ky+6+op,2.6,'#7a1216',sd+2,.75);r.splat(kx-2,ky-4.5,2.8,'#701018',sd,.7);r.line(kx-3.4,ky-5,kx-.6,ky-4,1,'#d8c8a4');for(let i=0;i<3;i++)r.line(kx+i*1.5-1,ky+1.5+i*.5,kx+i*1.6-.4,ky+3+i*.5,.6,S[1])}
  else{r.ell(kx+4.6,ky-.6,2.3,1.5,'#f2ead8',{ns:1});r.dot(kx+5.5,ky-.5,1.15,'#26323e');r.line(kx+2.4,ky-3.4,kx+7,ky-3,1.3,ramp(P.hair||'#3a2a20')[1]);r.line(kx+4,ky+5.4,kx+7,ky+5.2,.9,'#7a4034')}
  const spk=Z&&!P.fem&&!P.lhair;
  if(P.hair&&!P.helmet&&!P.bald){r.poly(spk?[[kx+6,ky-5],[kx+7,ky-10],[kx+2.6,ky-9.4],[kx+1,ky-12.6],[kx-2.6,ky-10.4],[kx-7,ky-11.4],[kx-7.6,ky-7],[kx-11,ky-4],[kx-8.6,ky],[kx-9.4,ky+4.6],[kx-5.6,ky+2.6],[kx-4.6,ky-2.6],[kx,ky-5]]:
      [[kx+6.4,ky-4.6],[kx+5.6,ky-9.4],[kx,ky-11.6],[kx-7,ky-9.4],[kx-10,ky-3],[kx-9.4,ky+(P.fem?12:4)],[kx-6,ky+(P.fem?13:4.6)],[kx-4,ky-1.6],[kx+1,ky-5]],P.hair);r.inn(g=>{g.strokeStyle=ramp(P.hair)[4];g.globalAlpha=.4;g.lineWidth=.8;for(let i=0;i<4;i++){g.beginPath();g.moveTo(kx+3-i*3,ky-10.5+i);g.quadraticCurveTo(kx-1-i*3,ky-8+i,kx-3-i*2.4,ky-3+i*1.4);g.stroke()}})}
  if(P.beard)r.poly([[kx-3,ky+3],[kx+2,ky+5],[kx+7.6,ky+3.6],[kx+7,ky+10],[kx+2,ky+12.4],[kx-3,ky+8]],P.hair);
  if(P.hood)r.poly([[kx+3.6,ky-9.6],[kx-1,ky-12],[kx-8,ky-9],[kx-11,ky],[kx-8,ky+9],[kx-3,ky+8],[kx-4.4,ky],[kx-1.6,ky-6],[kx+4,ky-7]],P.coat,{l:.04});
  if(P.helmet){r.poly([[kx+9,ky-2.4],[kx+8,ky-9],[kx+1,ky-13],[kx-7,ky-11],[kx-11.4,ky-4],[kx-10.6,ky+4],[kx-5,ky+4],[kx-4,ky-.4]],'#566270');r.inn(g=>{g.fillStyle='rgba(235,245,255,.4)';g.beginPath();g.ellipse(kx,ky-9,5,1.6,-.25,0,TAU);g.fill()});r.line(kx-10,ky-1,kx+8.6,ky-2,1.6,'#262a32');
    const p=new Path2D();p.moveTo(kx+1,ky-1.6);p.lineTo(kx+9.2,ky-2.2);p.quadraticCurveTo(kx+11.4,ky+4,kx+7.4,ky+8.6);p.lineTo(kx+2,ky+7);p.closePath();g.fillStyle='rgba(150,190,215,.3)';g.fill(p);g.strokeStyle='rgba(225,240,250,.5)';g.lineWidth=.8;g.stroke(p);r.line(kx+4,ky+5,kx+8,ky,1,'#ffffff',.35)}}
function human(P,a){const r=new Ras(80,80),dy=(a.dy||0)*2,hX=40,hY=48+dy,ln=(a.lean||0)*2,sX=40+ln,sY=30.5+dy,f=P.fat||0,th=P.thin||0,Z=P.z,sd=P.seed||1,w=P.legw||0;
  const leg=(an,b,c,near)=>{const hx_=hX+(near?1:-1),k=[hx_+11.4*Math.sin(an),hY+11.4*Math.cos(an)],q=[k[0]+11.4*Math.sin(an-b),Math.min(68.5,k[1]+11.4*Math.cos(an-b))],p=-(an-b)*.7,o={l:near?0:-.24};
    if(P.bareleg)r.cap(lerp(k[0],q[0],.2),lerp(k[1],q[1],.2),2.6,q[0],q[1],2.2,P.skin,o);
    r.cap(hx_,hY,4.8+w-th*.5,k[0],k[1],3.7+w-th*.4,c,o);r.cap(k[0],k[1],3.7+w-th*.4,P.bareleg?lerp(k[0],q[0],.4):q[0],P.bareleg?lerp(k[1],q[1],.4):q[1],2.9+w*.6,c,o);r.cap(k[0],k[1],3+w-th*.4,k[0],k[1],3+w-th*.4,c,{...o,ns:1});
    const C=Math.cos(p),S=Math.sin(p),T=(x,y)=>[q[0]+x*C-y*S,Math.min(71.6,q[1]+x*S+y*C)];if(!P.bareleg)r.cap(lerp(k[0],q[0],.72),lerp(k[1],q[1],.72),3.3,q[0],q[1],3,P.shoe,o);
    r.poly([T(-3.6,-1.6),T(0,-2.4),T(3,-.8),T(7.6,.6),T(8,3.4),T(-4,3.4)],P.shoe,o);
    if(near&&P.knee)r.ell(k[0]+.8,k[1],3.8,4.2,P.knee);if(near&&Z&&P.kneetear){r.tear(k[0]-2.4,k[1]-2.4,5.4,4.6,P.skin,sd);r.splat(k[0],k[1]+1.6,2,'#7a1216',sd)}};
  const arm=(an,b,c,near)=>{const S=[sX+(near?-1:1),sY+2],AL=Z?1.13:1,e=[S[0]+8.6*AL*Math.sin(an),S[1]+8.6*AL*Math.cos(an)],q=[e[0]+8.8*AL*Math.sin(an+b),e[1]+8.8*AL*Math.cos(an+b)],o={l:near?.03:-.24},m=P.armw||0;
    if(P.bare)r.cap(e[0],e[1],2.8-th*.3+m,q[0],q[1],2.1+m*.6,P.skin,o);else r.cap(e[0],e[1],3-th*.3,q[0],q[1],2.5,c,o);
    r.cap(S[0],S[1],4-th*.5+m,e[0],e[1],3.2-th*.4+m,c,o);if(P.bare){const n=[Math.cos(an+b),-Math.sin(an+b)],u=[Math.sin(an+b),Math.cos(an+b)];r.poly([[e[0]-n[0]*3,e[1]-n[1]*3],[e[0]+n[0]*3,e[1]+n[1]*3],[e[0]+u[0]*3.6+n[0]*2.4,e[1]+u[1]*3.6+n[1]*2.4],[e[0]+u[0]*2,e[1]+u[1]*2],[e[0]+u[0]*4-n[0]*2.4,e[1]+u[1]*4-n[1]*2.4]],c,{...o,w:1.1})}
    if(Z){const L=(P.claw||3)+1.6;for(const s of[-.55,-.05,.45]){const A=an+b+s,x=q[0]+Math.sin(A)*L*.72,y=q[1]+Math.cos(A)*L*.72;r.cap(q[0],q[1],1.2,x,y,.95,P.skin,{...o,w:1});r.line(x,y,x+Math.sin(A+.3)*L*.42,y+Math.cos(A+.3)*L*.42,.8,'#2e1e1c')}}
    r.ell(q[0]+Math.sin(an+b)*.6,q[1]+Math.cos(an+b)*.6,2.6,2.6,P.skin,{...o,w:1});if(Z&&near)r.splat(q[0],q[1],2.6,'#6d0f14',sd+3,.6);
    if(near&&P.pad)r.ell(S[0],S[1]-1,5.2,4.6,P.pad)};
  if(a.a2)arm(a.a2[0],a.a2[1],P.coat,0);
  leg(a.l2[0],a.l2[1],P.pants,0);leg(a.l1[0],a.l1[1],P.pants,1);
  // gövde
  const hem=(y,n,wd)=>{const o=[[hX-wd,hY-4]];for(let i=0;i<=n;i++)o.push([hX-wd-1+i*(2*wd+1.4)/n-ln*.35,y-(i&1?2.6:0)-hash(sd+i)*2]);o.push([hX+wd,hY-4]);return o};
  if(P.gown)r.poly([[hX-6,hY-6],[hX-9-ln*.3,hY+12],[hX-10-ln*.4,hY+19],[hX-4,hY+16],[hX,hY+19.5],[hX+5,hY+16],[hX+8,hY+18],[hX+6.4,hY-6]],P.coat);else if(P.skirt||Z&&!f)r.poly(hem(hY+(P.skirt?10:6),P.skirt?6:5,P.skirt?7:6.4),P.coat);
  r.poly([[sX-5.6+th*.5,sY-2],[sX-8.2+th-(P.chest||0),sY+4],[lerp(sX,hX,.6)-7.2+th,sY+11],[hX-6.6+th*.8,hY+1],[hX,hY+2.4],[hX+6.4-th*.8,hY+1],[lerp(sX,hX,.6)+6.8-th,sY+11],[sX+8.2-th+(P.chest||0),sY+4],[sX+5,sY-2],[sX,sY-3.4]],P.coat);const body=r.last,bx=lerp(sX,hX,.55);
  r.inn(g=>{const LN=(x0,y0,x1,y1,w,c,a=1)=>r.line(x0,y0,x1,y1,w,c,a);
    if(P.shirt)r.poly([[sX+1,sY-3],[sX+6,sY-3],[bx+4,sY+9],[bx+2.6,sY+12],[bx+1,sY+8]],P.shirt,{sharp:1,w:1});
    if(P.stripe){LN(sX-2,sY-3,hX-1,hY+2,2,P.stripe,.85);LN(sX+3,sY-3,hX+3.4,hY+2,.8,P.stripe,.6)}
    if(P.plaid){g.strokeStyle='rgba(20,8,20,.32)';g.lineWidth=1.1;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(sX+i*4,sY-4);g.lineTo(hX+i*3.6,hY+3);g.stroke()}for(let i=0;i<5;i++){g.beginPath();g.moveTo(20,sY+i*4.4);g.lineTo(60,sY+i*4.4+1);g.stroke()}}
    if(P.tie)r.poly([[sX+3.6,sY-2],[sX+6,sY-2],[bx+6,sY+9],[bx+4.4,sY+12],[bx+3,sY+9]],'#8e1f2c',{sharp:1,w:.9});
    g.fillStyle='rgba(12,6,20,.28)';g.beginPath();g.ellipse(hX-3,hY+1,12,4,0,0,TAU);g.fill()});r.last=body;
  if(f){const X=lerp(sX,hX,.6)+f*.42,Y=lerp(sY,hY,.68);r.ell(X,Y,7.2+f*.6,8.4+f*.42,P.coat);r.poly([[X-1,Y-9],[X+8,Y-8],[X+13,Y],[X+9,Y+9],[X,Y+10],[X-4,Y+2]],P.skin,{w:1.2});r.inn(g=>{g.strokeStyle='rgba(80,40,60,.4)';g.lineWidth=.7;for(let i=0;i<4;i++){g.beginPath();g.moveTo(X+i*3,Y-8);g.quadraticCurveTo(X+6+i,Y,X+i*2.4,Y+9);g.stroke()}});for(let i=0;i<6;i++){const x=X+hash(i+sd)*12-2,y=Y-6+hash(i*3+sd)*13,z=1.3+hash(i*7)*1.2;const q=g_glow(r.g,x,y,z*2.4,'#d6ee5a');r.ell(x,y,z,z,'#c4d84c',{ns:1});r.dot(x+.4,y-.5,z*.35,'#fbffd8')}}
  if(P.vest){r.poly([[sX-5,sY-1],[sX-7.6,sY+5],[bx-6.8,hY-6],[bx+7,hY-6],[sX+8,sY+5],[sX+5.4,sY-1]],P.vest,{l:.05});for(let k=0;k<2;k++)r.poly([[bx-4.6+k*5.6,hY-11.4],[bx+k*5.6,hY-11.4],[bx+k*5.6,hY-6],[bx-4.6+k*5.6,hY-6]],P.vest,{sharp:1,w:1,l:-.08})}
  if(!P.gown){r.line(hX-6+th,hY-.6,hX+6-th,hY-.6,2.2,'#2c2018');if(!Z)r.box(hX+2,hY-2,3,3,'#e0b850')}
  if(Z){r.tear(bx-2,sY+5.4,8.6,6.4,P.ribs?'#5a1a20':P.skin,sd);if(P.ribs)for(let i=0;i<3;i++)r.line(bx-.8,sY+7+i*1.8,bx+5.4,sY+6.6+i*1.8,.95,'#ddd0ae');r.splat(bx+2,sY+10,4,'#7a1216',sd,.75);r.splat(sX+4,sY,3,'#5e0e13',sd+5,.7);r.tear(hX-6,hY-5,4,3,P.skin,sd+4);for(let i=0;i<4;i++)r.atop(()=>r.line(bx+hash(sd+i)*7-2,sY+12,bx+hash(sd+i)*7-2,sY+14+hash(i+sd*2)*6,.8,'#6d1015',.8))}
  // yırtık kumaş: sırttan ve belden sarkan şeritler
  if(Z&&!P.vest)for(let i=0;i<4;i++){const x=i<2?sX-7+i*1.5:hX-6+i*2.6,y=i<2?sY+5+i*5:hY+1,l=5+hash(sd*3+i)*6,w_=(hash(sd+i*2)-.7)*5-ln*.4;r.poly([[x-1.5,y],[x+2,y],[x+w_+.4,y+l*.7],[x+w_-1,y+l]],P.coat,{sharp:1,w:1,l:-.1})}
  if(Z&&!f)r.poly([[sX-3,sY-3],[sX-8.4,sY],[sX-9.6,sY+5],[sX-7,sY+9],[sX-3,sY+5]],P.coat,{w:1});
  // boyun + kafa
  if(a.noh){r.cap(sX+.5,sY-1,3.3,sX+1,sY-3.6,2.9,P.skin,{l:-.15});r.ell(sX+1,sY-4.6,3.3,2,'#8e1c22',{w:1});r.cap(sX+.8,sY-4,.9,sX+1,sY-6.6,1,'#e6dcbe',{w:.8});for(let i=0;i<4;i++)r.line(sX-1.6+i*1.7,sY-4,sX-2+i*1.9,sY-1+hash(i+sd)*5,1,'#8a141a');r.splat(sX+2,sY+3,6,'#7a1216',sd+6,.85)}
  else{const g=r.g,K=.86,ax=sX+.5,ay=sY-1;g.save();g.translate(ax,ay);g.scale(K,K);g.translate(-ax,-ay);const kx=sX+1+(a.hx||0)*2,ky=sY-11.4+(a.hy||0)*2;r.cap(sX,sY+1,3.6,kx-.8,ky+5,3.2,P.skin,{l:-.18});
    if(P.goit){g_glow(g,kx+3,ky+11,11,'#b8e04c');r.ell(kx+3,ky+11,6.4,5.8,'#a8cc48');r.ell(kx+4.4,ky+9,2.4,1.7,'#e8ff98',{ns:1})}
    headArt(r,P,kx,ky,{scr:a.scr,ln:ln*.5});g.restore();if(Z)r.c.eye=[(ax+(kx+4.8-ax)*K-40)/2,(ay+(ky-1-ay)*K-72)/2]}
  if(P.scarf){r.cap(sX-5,sY-1,3,sX+5,sY,3,P.scarf);r.cap(sX-6,sY+1,2.2,sX-7,sY+6,1.7,P.scarf)}
  if(a.noa){r.ell(sX-1,sY+2,3.8,3.8,P.coat);r.ell(sX,sY+4,2.8,2.6,'#8e1c22',{w:1});r.dot(sX+.6,sY+4.4,1.1,'#e6dcbe');r.splat(sX,sY+9,4,'#7a1216',sd+8,.85)}else if(a.a1)arm(a.a1[0],a.a1[1],P.coat,1);
  if(P.door&&!a.nd){const X=56+(a.lean||0),Y=17+dy;r.poly([[X+1,Y+2],[X+7,Y],[X+12,Y+4],[X+12,Y+49],[X,Y+50],[X,Y+12]],'#93302f',{sharp:1});r.inn(g=>{g.fillStyle='rgba(20,4,10,.35)';g.fillRect(X+9,Y,4,50)});r.poly([[X+2.4,Y+4],[X+6.6,Y+2.6],[X+9.6,Y+6],[X+9.6,Y+15],[X+2,Y+16]],'#86a9b4',{sharp:1,w:1});r.line(X+3.4,Y+13,X+7.6,Y+5,1.2,'#e6f4f8',.6);r.line(X+1,Y+19,X+11,Y+19,.9,'#4a1518');r.line(X+1,Y+34,X+11,Y+34,.9,'#4a1518');r.cap(X+3,Y+25,.8,X+6.6,Y+25,.8,'#d8d8d8',{w:.8});r.splat(X+5,Y+41,4,'#5a3422',4,.7);for(const[x,y]of[[4,30],[8,38],[6,22]])r.dot(X+x,Y+y,.9,'#160c10')}
  return r.canvas()}
// yumuşak ışıma
function g_glow(g,x,y,r,c,a=.55){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.save();g.globalAlpha*=a;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()}
const WHC=new WeakMap(),white=(c,A=.66)=>{let o=WHC.get(c);if(!o){o=mk(c.width,c.height,g=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=A;g.fillStyle='#ffe9d0';g.fillRect(0,0,9999,9999)});o.D=c.D;WHC.set(c,o)}return o};
const pack=r=>({r});
const sheet=(P,f,n)=>{const r=[];for(let i=0;i<n;i++)r.push(human(P,f(i/n*TAU,i)));return pack(r)};
const runPose=(amp,x)=>t=>({l1:[Math.sin(t)*amp+.05,Math.max(0,Math.cos(t+.3))*amp*1.45+.08],l2:[-Math.sin(t)*amp+.05,Math.max(0,-Math.cos(t+.3))*amp*1.45+.08],dy:-Math.abs(Math.cos(t))*1.1*amp,...x(t)});
const SPR={};
// tür -> L: bir döngüde alınan yol (birim), d: ayağın yerde kalma payı, up: kaldırma (px). Kısa d + az up = sürünen bacak
const ZG={yuruyen:{L:19,d:[.7,.5],up:[5,1.2],ln:1.5,h:1},kosucu:{L:32,d:[.44,.44],up:[9,9],ln:4.2,h:1.5},sisko:{L:14,d:[.68,.68],up:[3,3],ln:.6,h:.6},ziplayan:{L:27,d:[.48,.48],up:[7,7],ln:5,h:4},zirhli:{L:17,d:[.66,.62],up:[4,3],ln:1.8,h:1},kalkanli:{L:16,d:[.68,.66],up:[3,3],ln:1.5,h:1.4},tukuren:{L:17,d:[.52,.7],up:[1.5,5],ln:2.2,h:1.6},ciglikci:{L:18,d:[.6,.6],up:[3,3],ln:1,h:.5},surungen:{L:15}};
function legTo(dx,dy){const L=11.4,D=clamp(Math.hypot(dx,dy),3,2*L-.2),b=Math.atan2(dx,dy),k=Math.acos(D/(2*L));return[b+k,2*k]}
function walkPose(k){const Z=ZG[k],run=k=='kosucu'||k=='ziplayan';return t=>{const p=t/TAU,leg=i=>{const q=(p+i*.5)%1,d=Z.d[i],A=d*Z.L;if(q<d){const u=q/d;return[A*(1-2*u),u>.8?(u-.8)*(run?16:8):0]}const u=(q-d)/(1-d),e=u*u*(3-2*u);return[A*(2*e-1),Math.sin(u*Math.PI)*Z.up[i]+(run?(1-u)*3:0)]},s=Math.sin(t),c=Math.cos(t*2),dy=(Z.h+.35+c*.35)*(run?1:.8),H=20.5-dy*2,a=leg(0),b=leg(1);
  return{dy:dy+.2,l1:legTo(a[0],H-a[1]),l2:legTo(b[0],H-b[1]),lean:Z.ln+1.1+s*(run?.5:.7),hx:1.5+Math.sin(t+.8)*.8,hy:Math.sin(t*2+1)*.5,a1:run?[.9+s*.75,.9]:[1.25+s*.3+Math.sin(t*2)*.08,.25],a2:run?[.9-s*.75,.9]:[.85-s*.35,.45]}}}
const zp=o=>({z:1,bare:1,eye:'#ff5a2a',hair:'#241d1e',shoe:'#2a2320',...o});
const ZP={
  yuruyen:[zp({seed:1,skin:'#8a9c6c',coat:'#6a5260',pants:'#46506a',kneetear:1,plaid:1}),zp({seed:4,skin:'#9aa880',coat:'#8a6844',pants:'#4a443a',hair:'#5a3f28',ribs:1,skirt:1}),zp({seed:7,skin:'#7f9484',coat:'#a8a290',pants:'#3a3844',tie:1,kneetear:1}),zp({seed:10,skin:'#94a27c',coat:'#5a7a7c',pants:'#584658',hair:'#6a3322',fem:1,ribs:1})],
  kosucu:[zp({seed:2,thin:1,skin:'#b09a80',coat:'#a83238',pants:'#343a4c',eye:'#ffd84a',stripe:'#e8dcc8',claw:4,kneetear:1}),zp({seed:6,thin:1,skin:'#a89078',coat:'#c87a2c',pants:'#2c3040',eye:'#ffd84a',stripe:'#2a2430',claw:4,bald:1})],
  sisko:[zp({seed:3,skin:'#a0ac5c',coat:'#7c8452',pants:'#544a3a',fat:13,legw:1.6,armw:1,eye:'#e0ff5a',bald:1})],
  ziplayan:[zp({seed:5,thin:1.2,skin:'#9488ac',coat:'#443c5a',pants:'#322c42',eye:'#7af4ff',claw:7,hood:1,bald:1,bareleg:1,ribs:1})],
  zirhli:[zp({seed:8,skin:'#8a9c6c',coat:'#4c5640',pants:'#3e4634',helmet:1,vest:'#3c4636',pad:'#4e5a4a',knee:'#4e5a4a',chest:.8})],
  kalkanli:[zp({seed:9,skin:'#98a67e',coat:'#40567a',pants:'#3a3e4a',door:1,pad:'#5a4634'}),zp({seed:9,skin:'#98a67e',coat:'#40567a',pants:'#3a3e4a',pad:'#5a4634'})],
  tukuren:[zp({seed:11,skin:'#94b450',coat:'#5a4c38',pants:'#46463a',eye:'#d0ff60',goit:1,bald:1,ribs:1})],
  ciglikci:[zp({seed:12,thin:1,skin:'#d8d0c8',coat:'#c4bac0',pants:'#c4bac0',shoe:'#a89c9c',eye:'#ff2a4a',hair:'#1c1622',lhair:1,gown:1,bareleg:1,claw:5})]};
for(const k in ZP)SPR[k]=ZP[k].map(P=>{const fast=k=='kosucu'||k=='ziplayan';return{walk:sheet(P,walkPose(k),24),
  climb:sheet(P,t=>({l1:[.5+Math.sin(t)*.5,.9],l2:[.5-Math.sin(t)*.5,.9],a1:[2.7+Math.sin(t)*.4,.1],a2:[2.7-Math.sin(t)*.4,.1]}),12),
  hit:sheet(P,(t,i)=>({scr:1,lean:i?5:-1,l1:[.4,.1],l2:[-.4,.2],hx:i?2:0,a1:[i?1.5:2.6,.1],a2:[i?1.3:2.3,.1]}),2)}});
// sürünen gövde: leg=1 ise tek bacağı duruyor
const CRAWL=(C,t,hit,leg)=>{const r=new Ras(80,80),s=Math.sin(t),sk=C.skin,ct=C.coat;
  if(leg){r.cap(22,66,4,12,66+s*.5,3.3,C.pants,{l:-.1});r.cap(12,66+s*.5,3.2,4,69,2.6,C.pants,{l:-.1});r.poly([[6,66],[1,63.6],[-.4,66],[1,71],[6,71]],C.shoe)}
  r.cap(20,67,3,11,69,1.8,'#8e1c22');r.cap(18,68,1.2,8,70+s*.6,.8,'#e6dcbe',{w:.9});r.splat(16,68,4,'#6d0f14',3);
  r.cap(54+s*8,64,2.3,60+s*8,69,1.9,sk,{l:-.26});r.cap(42,60,3,54+s*8,64,2.4,ct,{l:-.3});
  r.poly([[17,63],[22,59],[34,56.6],[44,53.6],[50,57],[49,64],[40,67.4],[27,70],[17,70]],ct);r.tear(27,58,10,7,'#5a1a20',2);for(let i=0;i<4;i++)r.line(29+i*2,59.4,28.4+i*2,63.4,1,'#ddd0ae');r.splat(24,64,4,'#7a1216',5);
  const kx=52,ky=hit?49:54,g=r.g;r.cap(44,58,3.2,kx-2,ky+3,3,sk,{l:-.18});g.save();g.translate(kx,ky);g.scale(.92,.92);g.translate(-kx,-ky);headArt(r,{...C,z:1,lhair:0,seed:2},kx,ky,{scr:hit});g.restore();r.c.eye=[(kx+4.4-40)/2,(ky-1-72)/2];
  r.cap(55-s*8,64,2.5,62-s*8,69,2,sk);r.cap(42,61,3.2,55-s*8,64,2.6,ct);for(let i=0;i<3;i++)r.line(63-s*8,69,66-s*8+i*.4,67.6+i*1.5,1.1,ramp(sk)[2]);return r.canvas()};
{const SK0={skin:'#a89c90',coat:'#54685a',pants:'#4e6254',hair:'#2a2224',eye:'#ff9a3a',shoe:'#2a2320'},w=pack([...Array(18)].map((_,i)=>CRAWL(SK0,i/18*TAU)));SPR.surungen=[{walk:w,climb:w,hit:pack([CRAWL(SK0,0,1),CRAWL(SK0,3,1)])}]}
const NP=[{skin:'#dba27a',hair:'#9a7850',coat:'#8a6240'},{skin:'#c98f6a',hair:'#2a2226',coat:'#4a7a78',beard:1},{skin:'#e4b894',hair:'#c4beb4',coat:'#7c5070',fem:1,scarf:'#c8a050'},{skin:'#dba27a',hair:'#6a3322',coat:'#b88c40',fem:1},{skin:'#a8704e',hair:'#1c181c',coat:'#5a6a48'}];
SPR.npc=NP.map(P=>[3,3.4].map(d=>{const c=human({pants:'#444456',shoe:'#2a2320',shirt:'#b8b0a0',...P},{l1:[1.4,1.4],l2:[1.2,1.2],dy:d,a1:[.6,.8]}),g=c.getContext('2d');g.globalCompositeOperation='source-atop';g.fillStyle='#1a1018';g.globalAlpha=.36;g.fillRect(0,0,80,80);return c}));
const DOOR=refine(mk2(14,28,g=>{const B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};B(1,1,12,26,'#240c10');B(1.5,1.5,11,25,'#8a2c2e');B(2.5,2.5,8,7,'#6f98a4');B(4,3,1.5,5,'#cfe6ea');B(1.5,10.5,11,.5,'#4a1518');B(4,14,3,1,'#d8d8d8');B(2,20,3,3,'#6a3a24')}));

/* silahlar: kabza (4,4), yarım birim ayrıntı */
const gun=(w,h,a)=>({a,W:w,H:h});
const SK='#dba27a',ST_='#3c404a',SL='#8d95a2';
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
const BOSS=[...Array(12)].map((_,i)=>{const r=new Ras(152,168),t=i/12*TAU,s=Math.sin(t),c=Math.cos(t),sk='#7e8c70',X=74,b=Math.abs(c)*-2,g=r.g;
  const leg=(q,n)=>{const kx=X-2+(n?4:-4)+q*20,ky=132,ax=X-4+q*30,ay=Math.min(156,156-Math.max(0,n?-c:c)*12),o={l:n?0:-.24};r.cap(X-2+(n?4:-4),108+b,13,kx,ky,11,'#3f3d50',o);r.cap(kx,ky,10.5,ax,ay-4,8.5,'#3f3d50',o);r.poly([[ax-9,ay-7],[ax+3,ay-8],[ax+9,ay-3],[ax+18,ay],[ax+18,ay+7],[ax-9,ay+7]],'#33291f',o);r.line(ax-7,ay-5,ax+7,ay-5,2,'#6b4a2c')};
  r.cap(X+14,56+b,10,X+38,68+s*8+b,8.5,sk,{l:-.24});r.cap(X+38,68+s*8+b,8,X+56,50+s*10+b,7,sk,{l:-.24});r.cap(X+58,78+s*10,3.2,X+62,14+s*10,3.2,'#7a5a4a');r.line(X+60.6,76+s*10,X+64.4,14+s*10,1.4,'#d0b8a4');r.ell(X+58,48+s*10+b,6.5,6,sk,{l:-.16});
  leg(-s,0);leg(s,1);
  r.poly([[X-10,34+b],[X-22,54+b],[X-26,80+b],[X-20,108+b],[X+4,122+b],[X+28,114+b],[X+38,90+b],[X+32,58+b],[X+18,36+b]],sk);
  r.poly([[X+4,60+b],[X+24,60+b],[X+27,76+b],[X+33,84+b],[X+32,110+b],[X+27,121+b],[X+20,117+b],[X+12,123+b],[X+3,117+b],[X-3,120+b],[X-4,86+b],[X+3,76+b]],'#a8946c');
  r.inn(()=>{r.splat(X+16,76+b,10,'#8a1216',4,.85);r.splat(X+8,102+b,13,'#7a1014',9,.85);r.splat(X+25,97+b,8,'#9a181c',2,.8);for(let i=0;i<7;i++)r.line(X+2+i*4,100+b,X+2+i*4,108+b+hash(i)*14,1.8,'#7a1014')});r.line(X-3,87+b,X+32,85+b,2.4,'#5a4430');
  for(let i=0;i<7;i++)r.ell(X-14+i*3.2,66+i*3.4+b,1.7,2.8,'#4a3a2c',{w:1.2});for(const[x,y]of[[-14,72],[-18,86],[-12,98]]){r.line(X+x,y+b,X+x+9,y+b,1.4,'#5a1a1c');for(let k=0;k<4;k++)r.line(X+x+1+k*2.3,y-1.6+b,X+x+1+k*2.3,y+1.8+b,.8,'#1c1016')}
  r.cap(X+12,46+b,11,X+18,34+b,11,sk);r.ell(X+20,26+b,16,17,sk);r.poly([[X+2,30+b],[X+3,14+b],[X+18,5+b],[X+34,10+b],[X+40,24+b],[X+38,40+b],[X+24,44+b],[X+14,38+b],[X+10,31+b]],'#66727e');r.inn(g=>{g.fillStyle='rgba(240,248,255,.35)';g.beginPath();g.ellipse(X+18,12+b,10,2.6,-.2,0,TAU);g.fill()});
  r.box(X+22,17+b,17,7,'#14080a',2);for(const e of[27,35]){g_glow(g,X+e,20.5+b,7,'#ff4a22',.9);r.dot(X+e,20.5+b,1.9,'#ffd890')}for(let i=0;i<5;i++)r.line(X+20+i*3.6,30+b,X+20+i*3.6,37+b,1.2,'#22262c');for(const[x,y]of[[8,14],[14,9],[26,8],[8,26]])r.dot(X+x,y+b,1.3,'#c0cad4');r.splat(X+30,36+b,6,'#8a1216',3);
  r.poly([[X+19,41+b],[X+35,40+b],[X+33,47+b],[X+22,47+b]],'#3a0a10',{w:1.2});for(let k=0;k<6;k++)r.poly([[X+20+k*2.4,41+b],[X+22+k*2.4,41+b],[X+21+k*2.4,44.4+b]],'#e6dcb4',{ns:1,sharp:1});
  const hx_=X+44,hy=76+c*13+b;r.cap(X+10,90+c*8+b,10,X+40,78+c*13+b,8.5,sk);r.cap(X-10,58+b,13,X+10,90+c*8+b,10.5,sk);r.cap(X-12,54+b,12,X-6,64+b,11,'#4a3a30');for(let k=0;k<4;k++)r.poly([[X-21+k*6,49+b+(k%2)*3],[X-18+k*6,42+b+(k%2)*3],[X-16+k*6,49+b+(k%2)*3]],'#c8ccd4',{w:1,sharp:1});
  r.cap(hx_,hy-10,2.4,hx_,hy+9,2.6,'#6b4326');r.poly([[hx_-3,hy-6],[hx_-6,hy-36],[hx_+12,hy-38],[hx_+17,hy-30],[hx_+16,hy-6]],'#97a2ae',{sharp:1});r.inn(g=>{const q=g.createLinearGradient(hx_-4,0,hx_+17,0);q.addColorStop(0,'rgba(30,36,46,.55)');q.addColorStop(.6,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(255,255,255,.75)');g.fillStyle=q;g.fillRect(hx_-8,hy-40,30,40)});r.splat(hx_+10,hy-18,8,'#8a1216',6,.8);r.dot(hx_+3,hy-30,2,'#14101a');r.ell(hx_,hy,7,6.6,sk);
  return r.canvas()});
const BOSSW=BOSS.map(c=>white(c,.3));

/* ---------- vagonlar ---------- */
const WL=150,LL=156,CAB=64,GAP=24,ROOF=46;
const WT={
 loko:{n:'LOKOMOTİF',c:'#33363f',d:'#23252d',l:'#4d525e'},
 komur:{n:'KÖMÜRLÜK',c:'#54433c',d:'#3a2e2b',l:'#6e5a4e'},
 silah:{n:'SİLAH VAGONU',c:'#4c5638',d:'#353d29',l:'#687450'},
 revir:{n:'REVİR',c:'#a9a595',d:'#7b786d',l:'#c6c2b0'},
 yolcu:{n:'YOLCU VAGONU',c:'#6b2b34',d:'#481d26',l:'#8c3c44'},
 yuk:{n:'YÜK VAGONU',c:'#74512f',d:'#513720',l:'#94693f'}};
function grime(g,x,y,w,h,s,n){return;for(let i=0;i<n;i++){const a=x+Math.floor(hash(s+i)*w),b=y+Math.floor(hash(s+i+.5)*h*.6),l=2+Math.floor(hash(s+i+.2)*12);g.fillStyle=hash(s+i*3)<.5?'#0000002e':'#7a38183a';g.fillRect(a,b,1+Math.floor(hash(i+s*2)*2),Math.min(l,y+h-b))}}
const EXT={},INT={},WHITE_LIT={};
// tuval: x+4 kaydırmalı, y: çatı üstü=8, zemin=54, alt=74
function wagonExt(t,l=0){const T=WT[t],L=t=='loko'?LL:WL;return mk2(L+14,80,g=>{g.translate(4,8);const V=new Ras(0,0,g);
  const B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  // şasi
  B(0,46,L,5,'#1b1a20');V.poly([[38,50],[L-38,50],[L-48,57],[48,57]],'#1b1a20',{sharp:1,ns:1});g.globalCompositeOperation='destination-out';for(let i=0;i<Math.floor((L-98)/14);i++){const x=50+i*14;g.beginPath();g.moveTo(x,52);g.lineTo(x+11,52);g.lineTo(i&1?x:x+11,55.6);g.fill()}g.globalCompositeOperation='source-over';V.box(L/2-15,51,14,9,'#24222b',1.6);V.box(L/2+3,51,9,7,'#24222b',3.4);if(t!='loko')for(const x of[29.3,L-29.7]){V.poly([[x-12,50],[x+12,50],[x+8,53.6],[x+4,54.4],[x+3.4,59],[x-3.4,59],[x-4,54.4],[x-8,53.6]],'#201e27',{sharp:1,ns:1});for(const q of[-1.8,0,1.8])V.line(x+q,54,x+q,58,.9,'#4a4656')}
  if(t=='loko'){
    // kazan
    {const k=mix('#5a6272','#a8323a',l*.15),q=g.createLinearGradient(0,14,0,46);[[0,mix(k,'#05040a',.3)],[.12,mix(k,'#fff0d8',.12)],[.24,mix(k,'#fff0d8',.6)],[.36,mix(k,'#fff0d8',.1)],[.66,mix(k,'#0a0614',.4)],[1,mix(k,'#0a0614',.78)]].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(CAB,14,84,32)}for(let i=0;i<5;i++){B(CAB+6+i*17,14,2,32,'#1f2128');B(CAB+8+i*17,14,1,32,'#565c69')}
    B(L-10,11,8,36,'#23252d');B(L-9,11,2,36,'#6a3a2a');B(L-4,20,6,10,'#15161b');B(L-2,21,4,8,'#ffe7a0');
    V.poly([[119,14.6],[120,3],[117,-3],[131,-3],[128,3],[129,14.6]],'#3a3d49',{sharp:1,w:.8});V.poly([[115.6,-6],[132.4,-6],[131.4,-2.6],[116.6,-2.6]],'#8a4a34',{sharp:1,w:.8});V.poly([[82,14.6],[82.4,8],[86,4.4],[92,4.4],[95.6,8],[96,14.6]],'#b58a3e',{w:.8});V.poly([[100,14.6],[100,10],[102.5,8],[105,10],[105,14.6]],'#b58a3e',{w:.8});
    V.poly([[L-9,46],[L+2,46],[L+9,59],[L-7,60]],'#8a3028',{sharp:1,w:.8});for(let i=0;i<5;i++)V.line(L-6+i*2,47,L-5+i*3,59,.7,'#2a0c0c',.75);
    B(CAB,42,86,1,'#c69a45');
    if(l>=1)for(let i=0;i<5;i++){B(CAB+6+i*17,14,3,32,'#a87c34');B(CAB+6+i*17,14,1,32,'#e0b850')}
    if(l>=2){B(CAB+2,19,72,4,'#8a4a2a');B(CAB+2,19,72,1,'#d88a54');for(let i=0;i<4;i++)B(CAB+12+i*17,18,3,6,'#5a2c1a');B(CAB+70,12,4,10,'#8a4a2a');B(CAB+70,12,1,10,'#d88a54')}
    if(l>=3){B(106,0,9,14,'#1c1d23');B(104.5,-3,12,3.5,'#2c2e37');B(104.5,-3,12,1,'#e0b850');B(106,6,9,1,'#c69a45');B(118,5,12,1,'#c69a45');B(116,-5,16,1,'#e0b850')}
    if(l>=4){for(let i=0;i<4;i++){B(CAB+3+i*20,30,18,11,'#59616e');B(CAB+3+i*20,30,18,1,'#98a4b0');for(const q of[1,16])B(CAB+3+i*20+q,32,1,1,'#d8dfe6'),B(CAB+3+i*20+q,38,1,1,'#d8dfe6')}for(let i=0;i<4;i++)B(L-5+i*2,45+i*3,5,1.5,'#c8d0d8')}
    if(l>=5){for(let i=0;i<4;i++)for(let k=0;k<3;k++){B(CAB+7+i*20,33+k*2.5,10,1.5,'#2a0c08');B(CAB+7.5+i*20,33.5+k*2.5,9,.5,k==1?'#ffd25a':'#ff7a2a')}B(L-4,14,5,4,'#15161b');B(L-2,15,3,2,'#ff5a3a');B(74,9,8,5,'#c69a45');B(74,9,8,1,'#ffe08a')}
    B(0,0,CAB,46,T.c);B(0,0,CAB,2,T.l);B(0,30,CAB,1,'#a8402c');B(0,33,CAB,1,'#a8402c');g.clearRect(10,9,17,14);g.clearRect(36,9,17,14);
    for(const x of[10,36]){B(x-1,8,19,1,'#17181d');B(x-1,23,19,1,'#565c69')}
    B(-3,-3,CAB+6,4,'#1d1e25');B(-3,-3,CAB+6,1,'#4d525e');
    g.fillStyle='#c69a45';txt(g,'KT-13',22,35,'#c69a45');
  }else{
    B(0,0,L,46,T.c);B(0,0,L,2,T.l);B(0,40,L,6,T.d);
    if(t=='yolcu'){B(0,28,L,2,'#c69a45');B(0,5,L,1,'#c69a45');for(let i=0;i<6;i++){const x=10+i*23;B(x-1,8,17,16,'#2b1217');g.clearRect(x,9,15,14);B(x+7,9,1,14,'#2b1217')}txt(g,'SON SEFER',75,31,'#c69a45',1,.5)}
    if(t=='revir'){for(let i=0;i<4;i++){const x=[12,36,99,123][i];B(x-1,9,17,13,'#5c5a52');g.clearRect(x,10,15,11)}B(66,8,18,18,'#d8d4c4');B(72,10,6,14,'#a82028');B(68,14,14,6,'#a82028');B(0,33,L,3,'#a82028')}
    if(t=='silah'){for(let i=0;i<5;i++){const x=4+i*29;B(x,6,26,30,T.l);B(x+1,7,25,29,T.c);for(const[a,b]of[[2,8],[23,8],[2,33],[23,33]])B(x+a,b,1,1,'#9aa67a');if(i%2==0){B(x+4,14,19,6,'#1f2418');g.clearRect(x+5,15,17,4)}}txt(g,'13',47,18,'#c9c49a',2,.5)}
    if(t=='komur'){for(let i=0;i<10;i++)B(i*15+2,2,2,38,i%2?T.d:T.l);B(20,10,46,8,'#17131a');g.clearRect(21,11,44,6);B(84,10,46,8,'#17131a');g.clearRect(85,11,44,6);B(0,22,L,2,T.d);
      for(let i=0;i<l;i++){const x=6+i*28.5;for(let q=0;q<16;q++)B(x+1+hash(q+i*9)*20,23.5+hash(q*3+i)*3.5-(q>9?1.5:0),3,2.5,['#121016','#2b2733','#3d3848'][q%3]);B(x,27,24,11,'#4a3828');B(x,27,24,1,'#94754c');B(x,32,24,.5,'#2a1e14');for(const q of[2,20])B(x+q,26,2,13,'#59616e'),B(x+q,26,.5,13,'#98a4b0')}}
    if(t=='yuk'){for(let i=0;i<19;i++)B(i*8,2,1,38,T.d);B(48,3,54,38,T.l);for(let i=0;i<7;i++)B(48+i*8,3,1,38,T.d);B(48,3,54,2,'#2b2119');B(48,20,54,2,'#3b2c20');for(const x of[12,118]){B(x-1,9,22,9,'#2b2119');g.clearRect(x,10,20,7)}}
    grime(g,0,2,L,42,t.length*31+t.charCodeAt(0),46);
    if(t=='yolcu'||t=='revir'){V.poly([[-4.6,3.4],[-4.4,.6],[-1,-2.6],[4,-3.2],[L-4,-3.2],[L+1,-2.6],[L+4.4,.6],[L+4.6,3.4]],'#2c2a34',{sharp:1,ns:1});for(let i=0;i<(t=='yolcu'?6:3);i++){const x=(i+.5)*L/(t=='yolcu'?6:3)+(t=='yolcu'?0:12);V.box(x-4,-5.6,8,3,'#2c2a34',1)}}
    else if(t=='silah'){V.poly([[-4,3],[-4,-3],[L+4,-3],[L+4,3]],'#2c2f28',{sharp:1,ns:1});for(let i=0;i<13;i++)V.box(3+i*11.6,-.4,7,3.6,'#3a3e34',.6);for(const x of[-3.5,L-3.5])V.poly([[x,3],[x+7,3],[x+5,14],[x+2,14]],'#3a3e34',{sharp:1,ns:1})}
    else{B(-4,-3,L+8,4,'#26252d');for(let i=0;i<8;i++)V.poly([[4+i*20,1],[7+i*20,1],[7+i*20,44],[4+i*20,44]],T.d,{sharp:1,ns:1})}
    if(t=='yolcu'){g.strokeStyle='#26232c';g.lineWidth=.9;for(let i=0;i<6;i++){const x=9.5+i*23;g.beginPath();g.moveTo(x,24);g.lineTo(x,13);g.quadraticCurveTo(x+8,4,x+16,13);g.lineTo(x+16,24);g.stroke()}}
    if(t=='yuk'){g.globalCompositeOperation='destination-out';for(let i=0;i<9;i++)for(const y of[26,33])if(hash(i*3+y)>.35)g.fillRect(104+(i%5)*8+hash(i)*2,y+hash(i+y)*2,5,.7),g.fillRect(3+(i%5)*8,y-3+hash(i)*3,5,.7);g.fillRect(74.6,6,.8,33);g.globalCompositeOperation='source-over'}
    if(t=='komur'){g.globalCompositeOperation='destination-out';for(let i=0;i<8;i++)g.fillRect(12+i*17,30,4,.8),g.fillRect(12+i*17,33,4,.8);g.globalCompositeOperation='source-over'}
    B(L/2-9,-4,18,2,'#6d5a34');B(L/2-9,-4,18,1,'#a88a4c');
  }
  if(t=='loko'){B(CAB/2-9,-4,18,2,'#6d5a34');B(CAB/2-9,-4,18,1,'#a88a4c')}
  // ince ayrıntılar (yarım piksel)
  if(t!='loko'){for(let i=0;i<L/6;i++)B(3+i*6,2.5,.5,.5,'#ffffff38'),B(3+i*6,38.5,.5,.5,'#ffffff2c');B(0,45,L,.5,'#00000070');
    for(let i=0;i<9;i++){const x=6+hash(i+L+t.length)*(L-14),y=24+hash(i*2+t.length)*13;B(x,y,2+hash(i)*4,.5,'#00000048');B(x+1,y+.5,1.5,.5,'#ffffff1c')}
    for(const x of[4,L-8])B(x,41,4,2.5,'#141318'),B(x+.5,41.5,3,1.5,x<9?'#d84a2c':'#e0b850');
    if(t=='yolcu')for(let i=0;i<6;i++){const x=10+i*23;B(x,7.5,15,.5,'#e0b85080');B(x-1.5,24,18,1,'#3a1820');B(x-1.5,24,18,.5,'#a8545c');B(x+1,10,1,9,'#ffffff24');B(x+3,10,.5,7,'#ffffff1c')}
    if(t=='yuk'){B(98,22,2.5,6,'#2b2119');B(98.5,23,1,3.5,'#c0c4cc');for(let i=0;i<4;i++)B(50+i*13,5,1,1,'#c0c4cc'),B(50+i*13,38,1,1,'#c0c4cc')}
    if(t=='silah')for(let i=0;i<18;i++)B(52+i*2,36.5,1,1.5,i%2?'#e0b850':'#1c1a18');
    if(t=='revir'){B(20,26,30,.5,'#7b786d');B(100,26,30,.5,'#7b786d');B(66,26,18,.5,'#7b786d')}
    if(t=='komur')for(let i=0;i<24;i++)B(4+i*6,42+hash(i)*2,1+hash(i+3)*2,1,'#17131a')
  }else{for(let i=0;i<13;i++)B(CAB+3+i*6.3,18.5,.5,.5,'#c8ccd4'),B(CAB+3+i*6.3,37,.5,.5,'#9aa2ae');B(CAB+4,26,72,1,'#8a6a2c');B(CAB+4,26,72,.5,'#e0b850');for(let i=0;i<5;i++)B(CAB+10+i*15,25.5,1,2,'#5a4018');B(6,26,14,2.5,'#23252d');B(6.5,26.5,13,.5,'#8d95a2');B(28,11,.5,9,'#ffffff28');B(12,10,1,9,'#ffffff20');B(38,10,1,9,'#ffffff20')}
  // merdivenler
  for(const x of t=='loko'?[-3]:[-3,L]){B(x,2,1,44,'#5a5866');B(x+2,2,1,44,'#5a5866');for(let y=4;y<46;y+=5)B(x,y,3,1,'#7b7988')}
})}
function finInt(c,t){const g=c.getContext('2d'),L=c.width/c.D,B=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)};refine(c,{b:20,n:8});
  for(let i=0;i<L/5;i++)B(i*5,45,.5,3,'#00000055');B(0,3,L,1,'#00000050');B(0,4,L,2,'#00000028');B(0,41,L,3,'#00000030');
  if(t=='yolcu')for(let i=0;i<6;i++){const x=10+i*23;B(x,9,3,14,'#7a2a30b0');B(x+12,9,3,14,'#7a2a30b0');B(x+1,9,.5,14,'#c86a60a0');B(x+13,9,.5,14,'#c86a60a0')}
  if(t=='revir'){B(103,20,4,.5,'#7b786d');B(100,35,9,.5,'#d8dcd8');B(112,35,9,.5,'#d8dcd8');B(104,39,1,1,'#e0e4e0')}
  if(t=='silah'){for(let i=0;i<3;i++)B(120+i*7,37,5,.5,'#c86050');B(41,36,22,.5,'#b0be80')}
  if(t=='yuk'){B(20,20,8,24,'#00000030');B(6,24,10,20,'#6d5a3a');B(6,24,10,1,'#94805a');B(6,30,10,.5,'#4a3c26');B(6,36,10,.5,'#4a3c26')}return c}
function wagonInt(t,l=0){const T=WT[t],L=t=='loko'?CAB:WL;return mk2(L,48,g=>{const B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const bg={loko:'#2a2023',komur:'#2a2422',silah:'#2c3226',revir:'#6d7470',yolcu:'#4a2e2c',yuk:'#3f2d1f'}[t],b2={loko:'#1e171a',komur:'#1f1a19',silah:'#21261d',revir:'#565d5a',yolcu:'#372122',yuk:'#2f2117'}[t];
  B(0,0,L,48,bg);for(let i=0;i<L/10;i++)B(i*10,2,1,42,b2);B(0,0,L,3,'#15131a');B(0,30,L,1,b2);B(0,44,L,4,'#241d1c');B(0,44,L,1,'#5b4a3e');
  const win=(x,y,w,h)=>{B(x-1,y-1,w+2,h+2,b2);B(x,y,w,h,'#1c2438');B(x,y,w,1,'#34405c')};
  const lamp=x=>{B(x,3,1,4,'#15131a');B(x-2,7,5,2,'#6d5a34');B(x-1,9,3,2,'#ffe7a0')};
  if(t=='loko'){B(46,6,18,38,'#3a3d47');B(46,6,2,38,'#565c69');B(49,24,13,14,'#17181d');B(51,26,9,10,'#ff8a2a');B(52,30,7,6,'#ffd25a');for(const[x,y]of[[51,10],[57,10],[54,17]]){B(x,y,5,5,'#c69a45');B(x+1,y+1,3,3,'#e8dcc0');B(x+2,y+1,1,2,'#a82028')}win(10,10,17,13);B(6,36,10,8,'#17131a');B(8,34,6,2,'#2a2530');lamp(34)}
  if(t=='komur'){for(let i=0;i<130+l*30;i++){const x=16+hash(i)*112,m=(22+l*2.6)*Math.sin((x-10)/128*Math.PI),y=44-hash(i+.3)*m;B(x|0,y|0,4,3,['#121016','#1d1a22','#2b2733'][i%3])}for(let i=0;i<20;i++)B(20+hash(i+9)*105|0,40-hash(i)*16|0,1,1,'#5b5668');B(8,22,2,22,'#8a5a34');B(6,38,6,6,'#7b7988');lamp(75)}
  if(t=='silah'){for(let i=0;i<5;i++){B(8+i*5,12,2,20,'#17191a');B(8+i*5,24,2,8,'#6b4326')}B(5,17,28,2,'#5a4a30');B(5,28,28,2,'#5a4a30');
    B(40,32,24,12,'#5d6a3e');B(40,32,24,2,'#7f8d58');B(40,38,24,1,'#3f4a2a');B(49,34,6,3,'#d8a63c');B(44,24,16,8,'#6d5a34');B(44,24,16,1,'#94793f');B(98,3,14,41,'#1d211a');B(100,3,2,41,'#565c69');B(108,3,2,41,'#565c69');for(let y=6;y<44;y+=5)B(100,y,10,1,'#7b7988');B(122,34,20,10,'#7a2a22');B(122,34,20,1,'#a8402c');txt(g,'TNT',132,35,'#e8dcc0',1,.5);lamp(36);lamp(90)}
  if(t=='revir'){B(34,34,28,3,'#dcd8c8');B(34,37,28,2,'#8a1f26');B(35,39,2,5,'#3b4149');B(59,39,2,5,'#3b4149');B(35,31,8,3,'#f0ecdc');B(66,14,1,30,'#9aa0a0');B(64,14,6,8,'#a82028');B(98,10,22,18,'#dcd8c8');B(98,10,22,1,'#fff');B(107,13,4,12,'#a82028');B(103,17,12,4,'#a82028');B(98,34,26,10,'#8a908c');B(100,30,3,4,'#6ab0a0');B(106,29,3,5,'#c69a45');B(112,31,4,3,'#a82028');win(10,10,15,11);win(126,10,15,11);lamp(48);lamp(86)}
  if(t=='yolcu'){for(let i=0;i<6;i++)win(10+i*23,9,15,14);for(let i=0;i<6;i++){const x=7+i*23;B(x,28,3,16,'#7a2a30');B(x,36,15,3,'#93363c');B(x+1,39,2,5,'#241418');B(x+12,39,2,5,'#241418')}B(0,6,150,1,'#6d5a34');for(let i=0;i<5;i++)B(16+i*27,3,9,3,['#6b4326','#3f6a6a','#8a6a4a'][i%3]);lamp(41);lamp(109)}
  if(t=='yuk'){const cr=(x,y,w,h,c,d)=>{B(x,y,w,h,c);B(x,y,w,1,'#b08a55');B(x,y,1,h,d);B(x+w-1,y,1,h,d);B(x,y+h-1,w,1,d);limb(g,x+2,y+2,x+w-3,y+h-3,1,d)};cr(34,28,18,16,'#86633a','#523a22');cr(52,32,14,12,'#7a5834','#4a3420');cr(38,14,15,14,'#907048','#5a4228');cr(96,26,20,18,'#86633a','#523a22');cr(100,12,14,14,'#7a5834','#4a3420');B(122,30,10,14,'#4c5638');B(122,34,10,1,'#23291a');B(133,30,10,14,'#7a2a22');B(133,34,10,1,'#3f1512');lamp(76)}
})}
// eskitme: pas akıntısı, leke, çizik, köşe gölgesi. ink: kenara koyu çizgi
function aged(c,sd,k=1){const g=c.getContext('2d'),w=c.width/c.D,h=c.height/c.D;g.save();g.globalCompositeOperation='source-atop';
  for(let i=0;i<26*k;i++){const x=hash(sd+i)*w,y=6+hash(sd+i*2.3)*h*.45,l=8+hash(sd+i*1.9)*28,z=.4+hash(sd+i*4.1)*1.3,q=g.createLinearGradient(0,y,0,y+l),r=hash(sd+i*5)<.55?'122,58,26':'14,8,16';q.addColorStop(0,'rgba('+r+',0)');q.addColorStop(.18,'rgba('+r+',.42)');q.addColorStop(1,'rgba('+r+',0)');g.fillStyle=q;g.beginPath();g.moveTo(x-z,y);g.quadraticCurveTo(x-z*.6,y+l*.6,x,y+l);g.quadraticCurveTo(x+z*.6,y+l*.6,x+z,y);g.fill()}
  for(let i=0;i<12*k;i++)g_glow(g,hash(sd+i*7)*w,h*.2+hash(sd+i*3.7)*h*.7,6+hash(sd+i)*14,i%3?'#0c0612':'#8a4a22',i%3?.2:.16);
  g.lineCap='round';for(let i=0;i<16*k;i++){const x=hash(sd+i*9)*w,y=10+hash(sd+i*6.1)*h*.6;g.strokeStyle=i%2?'rgba(255,240,215,.16)':'rgba(8,4,12,.3)';g.lineWidth=.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+2+hash(i)*7,y+hash(i+sd)*2-1);g.stroke()}
  g.restore();return c}
function ink(c,w=.5,col='#08060c'){const D=c.D,t=mk(c.width,c.height,g=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height)}),g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';for(let i=0;i<8;i++)g.drawImage(t,Math.cos(i/8*TAU)*w*D,Math.sin(i/8*TAU)*w*D);g.restore();return c}
const finExt=(c,t)=>sil(refine(c,{b:14,n:4,g:16}),.74,.6);
const warm=c=>{const g=c.getContext('2d'),w=c.width/c.D,h=48;g.save();g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,190,96,.86)');q.addColorStop(.6,'rgba(214,112,48,.7)');q.addColorStop(1,'rgba(70,26,24,.72)');g.fillStyle=q;g.fillRect(0,0,w,h);g.restore();return c};
for(const t in WT){EXT[t]=finExt(wagonExt(t),t);INT[t]=warm(finInt(wagonInt(t),t))}
const WHEEL=mk2(17,17,g=>{g.translate(8.5,8.5);const r=new Ras(0,0,g),ring=(R0,R1,c,w)=>{const p=new Path2D();p.arc(0,0,R0,0,TAU);p.arc(0,0,R1,0,TAU,true);r.last=p;const q=g.createLinearGradient(-4,-8,4,8),t=tone(c);q.addColorStop(0,t.hi);q.addColorStop(.5,t.md);q.addColorStop(1,t.lo);g.fillStyle=q;g.fill(p,'evenodd');g.strokeStyle='#08060c';g.lineWidth=w;g.beginPath();g.arc(0,0,R0,0,TAU);g.stroke();g.beginPath();g.arc(0,0,R1,0,TAU);g.stroke()};
  r.dot(0,0,7.2,'#1a1820');for(let k=0;k<6;k++){const a=k*Math.PI/3;r.cap(0,0,1,5.6*Math.cos(a),5.6*Math.sin(a),.75,'#7c788c',{w:.7})}ring(7.4,5.1,'#77758a',.6);r.ell(0,0,2,2,'#b58c4a',{w:.7});r.dot(0,0,.6,'#33240f')},8);sil(WHEEL,.62,.4);

/* ---------- bölümler ve arka planlar ---------- */
const ST=[
 {n:'ÖLÜ ŞEHİR',s:'BAŞLANGIÇ GARI - BANLİYÖ',sky:["#1b1c2e", "#4c3548", "#b4553c", "#f4ae62"],far:'#b8684a',mid:'#6a3a40',near:'#271a28',gr:["#2c2228", "#17131a", "#0a080c"],amb:'#a99cc0',k:'sehir',len:17000,moon:'#ffe2b0',amp:.55},
 {n:'KARA ORMAN',s:'YAĞMUR VE ÇAM KOKUSU',sky:["#0f2028", "#28525a", "#6fa09a", "#d4e4c8"],far:'#7fa8a0',mid:'#38636a',near:'#10262c',gr:["#1c2c28", "#101a1a", "#070b0c"],amb:'#8fabb8',k:'orman',len:20000,moon:'#f4fbe4',rain:1,amp:1},
 {n:'DEMİR GEÇİT',s:'TÜNELLERE DİKKAT',sky:["#121a34", "#34507e", "#8aaad0", "#eef2f4"],far:'#92aed0',mid:'#4a658f',near:'#17223e',gr:["#5a6c92", "#222c48", "#0b0f1c"],amb:'#a0acd0',k:'dag',len:22000,moon:'#ffffff',snow:1,amp:1.35},
 {n:'BATAKLIK',s:'ÖNDEN GELİYORLAR',sky:["#161a14", "#3f4a2c", "#8f9150", "#e2d48e"],far:'#939458',mid:'#545c34',near:'#1b2210',gr:["#262c14", "#14180c", "#080a05"],amb:'#a9ad8c',k:'batak',len:23000,moon:'#fff4b4',fog:1,amp:.6},
 {n:'LİMAN YOLU',s:'RAY KASABI PEŞİNDE',sky:["#180a1e", "#5a1b3e", "#c83e3c", "#ffa860"],far:'#c2503e',mid:'#6e2440',near:'#240e20',gr:["#281824", "#160e16", "#09060a"],amb:'#ab94c0',k:'liman',len:22000,moon:'#ffd09a',rain:1,amp:.8}];
const BGW=640;
const sm=(g,P)=>{g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length-1;i++)g.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);g.lineTo(P[P.length-1][0],P[P.length-1][1])};
function cloud(g,x,y,w,h,c,sd,a){for(let i=0;i<14;i++){const u=hash(sd+i)*2-1,r=h*(.5+hash(sd+i*2)*.8)*(1-Math.abs(u)*.5);g.save();g.translate(x+u*w/2,y+(hash(sd+i*3)-.5)*h*.5);g.scale(2.6,1);g_glow(g,0,0,r,c,a);g.restore()}}
function bgLayers(S){const K=S.k,haze=S.sky[3];
  const lay=(D,f)=>mk2(BGW,170,g=>{for(const o of[-BGW,0,BGW]){g.save();g.translate(o,0);f(g);g.restore()}},D);
  const vg=(g,y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const L=(g,c,sd,kind,big)=>{const rim=mix(c,haze,.4),dk=mix(c,'#05040a',.35),up=mix(c,haze,.12),lo=mix(c,haze,big?.05:.3);
    const ridge=(base,a,f,col=c)=>{g.fillStyle=vg(g,base-a,170,mix(col,haze,.1),lo);g.beginPath();g.moveTo(0,171);for(let x=0;x<=BGW;x+=5){const u=x/BGW*TAU;g.lineTo(x,base-a*(Math.sin(u*f+sd)*.5+Math.sin(u*(f*2+1)+sd*2)*.3+Math.sin(u*(f*5+2)+sd)*.13+Math.sin(u*(f*9+4))*.06))}g.lineTo(BGW,171);g.fill()};
    if(kind=='sehir'||kind=='uzaksehir'){const near=kind=='sehir',n=near?17:26;for(let i=0;i<n;i++){const w=20+hash(sd+i)*26,h=30+hash(sd+i*2)*(near?85:75),x=i*BGW/n,y=170-h-(near?16:36);g.fillStyle=vg(g,y,170,up,lo);g.beginPath();g.moveTo(x,171);g.lineTo(x,y);const m=5,br=hash(sd+i*5);for(let k=1;k<=m;k++)g.lineTo(x+k*w/m-(k<m?hash(k+i)*3:0),y-hash(sd+i*7+k)*(br>.5?13:3));g.lineTo(x+w,171);g.fill();
        g.fillStyle=dk;g.globalAlpha=.55;g.beginPath();g.moveTo(x,171);g.lineTo(x,y);g.lineTo(x+w*.2,y-1);g.lineTo(x+w*.2,171);g.fill();g.globalAlpha=1;g.strokeStyle=rim;g.lineWidth=.6;g.beginPath();g.moveTo(x+w,y+2);g.lineTo(x+w,171);g.stroke();
        g.strokeStyle=c;g.lineWidth=.6;if(br>.4){g.beginPath();g.moveTo(x+w*.6,y);g.lineTo(x+w*.6,y-19);g.moveTo(x+w*.6-3,y-14);g.lineTo(x+w*.6+3,y-14);g.stroke()}else if(near){g.fillStyle=c;g.beginPath();g.roundRect(x+w*.3,y-12,9,8,1.5);g.fill();for(const q of[1,7])g.fillRect(x+w*.3+q,y-5,1,6)}
        for(let a=4;a<w-4;a+=6)for(let d=8;d<h-10;d+=8){const q=hash(sd+i*31+a*3+d);if(q>.962){g_glow(g,x+a+1.2,y+d+1.6,7,'#e08a3c',.4);g.fillStyle='#ffc27a';g.fillRect(x+a,y+d,2.4,3.4)}else if(q>.3){g.fillStyle=dk;g.globalAlpha=.6;g.fillRect(x+a,y+d,2.4,3.8);g.globalAlpha=1}}}}
    if(kind=='orman'){for(let i=0;i<48;i++){const x=i*BGW/48+hash(i+sd)*8,h=40+hash(sd+i*3)*62,y=166-h,n=Math.round(h/9);g.fillStyle=vg(g,y,168,mix(c,haze,.16),mix(c,'#05040a',.12));g.beginPath();g.moveTo(x,y);const R_=[];for(let k=1;k<=n;k++){const w=2+k*h*.2/n+hash(k*1.7+i)*2,Y=y+k*(h-8)/n;g.quadraticCurveTo(x+w*.35,Y-3,x+w,Y+1.4);g.quadraticCurveTo(x+w*.5,Y,x+w*.32,Y-1);R_.push([w,Y])}g.lineTo(x+1.2,Y0(y,h));g.lineTo(x+1.2,172);g.lineTo(x-1.2,172);g.lineTo(x-1.2,Y0(y,h));for(const[w,Y]of R_.reverse()){g.quadraticCurveTo(x-w*.5,Y,x-w,Y+1.4);g.quadraticCurveTo(x-w*.35,Y-3,x-w*.28,Y-(h-8)/n)}g.lineTo(x,y);g.fill();g.strokeStyle=rim;g.globalAlpha=.35;g.lineWidth=.6;g.beginPath();for(const[w,Y]of R_){g.moveTo(x+w*.4,Y-2);g.lineTo(x+w*.94,Y+1)}g.stroke();g.globalAlpha=1}ridge(152,7,3)}
    if(kind=='dag'){for(let i=0;i<9;i++){const x=i*BGW/9+hash(i+sd)*30,h=60+hash(i*3+sd)*62,y=156-h,w=h*1.2,L_=[],R_=[],M=[];for(let k=0;k<=8;k++){const t=k/8;L_.push([x-w*t*.52-hash(k+i)*6*(k%8?1:0),y+h*t*1.15]);R_.push([x+w*t*.52+hash(k*2+i)*6*(k%8?1:0),y+h*t*1.15]);M.push([x+(hash(k*3+i+sd)-.5)*w*.26*t,y+h*t*1.15])}
        const poly=(A,B,f)=>{g.fillStyle=f;g.beginPath();A.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));B.slice().reverse().forEach(p=>g.lineTo(...p));g.fill()};poly(L_,M,vg(g,y,168,dk,lo));poly(M,R_,vg(g,y,168,mix(c,haze,.26),lo));
        const sn=K=='dag'?(big?'#8b98c0':'#c3cde8'):mix(c,'#9fb4c4',.25),cap=A=>A.slice(0,4).map(([a,b],j)=>[a,b+(j==3?(hash(i+a)*9-2):0)]);g.globalAlpha=.9;poly(cap(M),cap(R_),sn);g.globalAlpha=.5;poly(cap(L_),cap(M),sn);g.globalAlpha=1}ridge(152,8,4)}
    if(kind=='olu'){g.lineCap='round';const br=(x,y,a,l,w,d,s)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a-.25)*l*.5,y+Math.sin(a-.25)*l*.5,x1,y1);g.stroke();if(d>0)for(let k=0;k<(d>2?3:2);k++)br(x1,y1,a+(hash(s+k*3.1)-.5)*1.7,l*(.55+hash(s+k)*.25),w*.6,d-1,s*1.7+k);else if(hash(s)>.4){g.lineWidth=.4;g.beginPath();g.moveTo(x1,y1);g.lineTo(x1+.4,y1+4+hash(s*2)*8);g.stroke()}};
      for(let i=0;i<18;i++){const x=i*BGW/18+hash(i+sd)*16,h=20+hash(i*3+sd)*26;g.strokeStyle=mix(c,haze,hash(i)*.16);br(x,166,-Math.PI/2+(hash(i+sd)-.5)*.3,h,3.6,big?4:3,i+sd)}ridge(153,7,3)}
    if(kind=='liman'){for(let i=0;i<6;i++){const x=i*BGW/6+10,h=80+hash(i+sd)*38,y=165-h;g.strokeStyle=mix(c,haze,.1);g.lineCap='butt';const ln=(a,w)=>{g.lineWidth=w;g.beginPath();a.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()};ln([[x+2,170],[x+2,y]],3.4);ln([[x+24,170],[x+24,y]],3.4);ln([[x-36,y+2],[x+54,y+2]],3.4);ln([[x-34,y+7],[x+50,y+7]],1);for(let q=-34;q<50;q+=6)ln([[x+q,y+7],[x+q+3,y+2],[x+q+6,y+7]],.6);for(let q=8;q<h;q+=16)ln([[x+2,y+q],[x+24,y+q+14]],1),ln([[x+24,y+q],[x+2,y+q+14]],.7);ln([[x-34,y+2],[x+12,y-17],[x+52,y+2]],.8);ln([[x+12,y],[x+12,y-17]],2.4);ln([[x-24,y+6],[x-24,y+32]],.7);g.fillStyle=c;g.fillRect(x-30,y+32,12,7);g.fillRect(x+4,y+4,12,9);g_glow(g,x+12,y-18,7,'#ff5236',.8);g.fillStyle='#ffb09a';g.fillRect(x+11.2,y-18.8,1.6,1.6);g.strokeStyle=rim;g.globalAlpha=.6;ln([[x-36,y+.4],[x+54,y+.4]],.5);g.globalAlpha=1}
      for(let i=0;i<26;i++){const X=i*BGW/26,n=1+Math.floor(hash(i+sd)*3);for(let k=0;k<n;k++){const Y=160-k*9.4,q=mix(c,['#a8403a','#3a6a80','#a87838','#4a7050'][Math.floor(hash(i*3+k+sd)*4)],big?.12:.24);g.fillStyle=vg(g,Y,Y+9,mix(q,haze,.14),mix(q,'#05040a',.3));g.beginPath();g.roundRect(X,Y,24,9,.5);g.fill();g.strokeStyle=dk;g.lineWidth=.35;g.beginPath();for(let e=2;e<23;e+=2){g.moveTo(X+e,Y+1);g.lineTo(X+e,Y+8)}g.stroke()}}}
  };const Y0=(y,h)=>y+h-8;
  const fk={sehir:'uzaksehir',orman:'dag',dag:'dag',batak:'orman',liman:'uzaksehir'}[K],mk_={sehir:'sehir',orman:'orman',dag:'dag',batak:'olu',liman:'liman'}[K],nk={sehir:'sehir',orman:'orman',dag:'orman',batak:'olu',liman:'liman'}[K];
  const sky=mk2(W,H,g=>{const q=g.createLinearGradient(0,0,0,178);S.sky.forEach((c,i)=>q.addColorStop(i/3,c));g.fillStyle=q;g.fillRect(0,0,W,H);
    for(let i=0;i<0;i++){const a=0;g.globalAlpha=.15+a*.6;g.fillStyle='#fff';g.beginPath();g.arc(hash(i)*W,hash(i+.7)*92,.2+a*.4,0,TAU);g.fill()}g.globalAlpha=1;
    const mx=306,my=84,r=40;g_glow(g,mx,my,120,S.moon,.2);g_glow(g,mx,my,46,S.moon,.35);const m=g.createRadialGradient(mx+6,my-6,2,mx,my,r);m.addColorStop(0,mix(S.moon,'#ffffff',.35));m.addColorStop(.7,S.moon);m.addColorStop(1,mix(S.moon,S.sky[2],.4));g.fillStyle=m;g.beginPath();g.arc(mx,my,r,0,TAU);g.fill();g.save();g.clip();for(const[a,b,c]of[[-14,-12,17],[10,-18,12],[4,6,20],[-20,10,12],[20,12,13]])g_glow(g,mx+a,my+b,c,mix(S.moon,S.sky[2],.6),.3);g_glow(g,mx-16,my+12,24,S.sky[1],.6);g.restore();
    for(let i=0;i<7;i++)cloud(g,30+i*66,26+hash(i+2)*74,90+hash(i)*60,7+hash(i*2)*8,i%2?S.sky[1]:mix(S.sky[2],S.sky[3],.4),i*9+3,.2)},3);
  const fog=(c,a)=>{const g=c.getContext('2d'),z=hx(haze).join();g.save();g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,60,0,170);for(let i=0;i<=6;i++)q.addColorStop(i/6,'rgba('+z+','+(a*(i/6)**1.6).toFixed(3)+')');g.fillStyle=q;g.fillRect(0,60,BGW,110);g.restore();return c};
  return{sky,far:fog(lay(2,g=>L(g,mix(S.far,S.sky[2],.45),1.3,fk,0)),K=='batak'?.25:.85),mid:fog(lay(3,g=>L(g,S.mid,5.1,mk_,0)),K=='orman'?.12:.5),near:fog(lay(3,g=>L(g,S.near,9.7,nk,1)),nk=='orman'?0:.1)}}
const BGC=[],getBG=i=>BGC[i]||(BGC[i]=bgLayers(ST[i]));

/* ---------- ses ---------- */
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
