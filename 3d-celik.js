// ÇELİK: vagon dış kabuğu. Perçinli plaka dokusu (renk + kabartma) burada çizilir; zırh, kepenk, diken, boru gibi parçalar üstüne eklenir.
import {T,U,V,S,m,mat,box,cyl} from './3d-ortam.js';
const PI=Math.PI,HH=2.55;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const doku=(c,srgb,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
// pas ve kir lekesi: yumuşak kenarlı yığın
const leke=(g,x,y,r,c,a,n=9)=>{g.fillStyle=c;for(let i=0;i<n;i++){g.globalAlpha=a*S(.3,1);const q=S(6.28),d=S(r)*.8;g.beginPath();g.ellipse(x+Math.cos(q)*d,y+Math.sin(q)*d,S(r*.15,r*.6),S(r*.1,r*.45),S(3),0,7);g.fill()}g.globalAlpha=1};
const akinti=(g,x,y,l,w,c,a)=>{const d=g.createLinearGradient(0,y,0,y+l);d.addColorStop(0,c);d.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=d;g.fillRect(x-w/2,y,w,l);g.globalAlpha=1};
const PAS=['#5a2a14','#6e3618','#43200f','#7c4420'];
// tür: taban rengi, şerit, yazı
const TIP={silah:{c:'#76825a',d:'#4c573c',y:'SİLAH  03',s:'#b8b094'},revir:{c:'#cfcab4',d:'#97927e',y:'REVİR  04',s:'#7a1c1c',kus:'#7a1f1e'},yolcu:{c:'#98382e',d:'#64211c',y:'YOLCU  05',s:'#c0a468',kus:'#d8c490'},yuk:{c:'#a8623c',d:'#744026',y:'YÜK  06',s:'#c4b89c',oluk:1},komur:{c:'#5e6268',d:'#40444a',y:'KÖMÜR  02',s:'#a89c80'},loko:{c:'#3f5a54',d:'#2a3d3a',y:'KT-1',s:'#b8923e',kus:'#a03028'}};
const PX=104,MT={};
export const kabuk=(t,len)=>{if(MT[t])return MT[t];const o=TIP[t],W=Math.round(len*PX),H=Math.round(HH*PX),[c,g]=cv(W,H),[cb,b]=cv(W,H),X=x=>x*PX,Y=y=>H-y*PX;g.fillStyle=o.c;g.fillRect(0,0,W,H);b.fillStyle='#808080';b.fillRect(0,0,W,H);
 // plakalar: sütun ve sıra dikişleri
 const xs=[0];while(xs.at(-1)<len-.7)xs.push(Math.min(len,xs.at(-1)+S(.95,1.5)));xs[xs.length-1]=len;const ys=t=='yolcu'||t=='revir'?[0,.98,2.12,HH]:[0,.86,1.74,HH];
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const x0=X(xs[i]),x1=X(xs[i+1]),y0=Y(ys[j+1]),y1=Y(ys[j]),k=S();g.globalAlpha=S(.05,.3);g.fillStyle=k<.45?o.d:k<.75?'#000':'#8a8a80';g.fillRect(x0,y0,x1-x0,y1-y0);g.globalAlpha=1;if(o.kus&&j==1){g.fillStyle=o.kus;g.globalAlpha=t=='revir'?0:.5;g.fillRect(x0,y0,x1-x0,y1-y0);g.globalAlpha=1}
  // ezikler
  for(let q=0;q<3;q++){const x=S(x0,x1),y=S(y0,y1),r=S(10,34),d=b.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,S()<.7?'rgba(60,60,60,.55)':'rgba(190,190,190,.4)');d.addColorStop(1,'rgba(128,128,128,0)');b.fillStyle=d;b.fillRect(x-r,y-r,r*2,r*2)}}
 if(o.oluk)for(let x=0;x<W;x+=13){b.fillStyle='rgba(30,30,30,.55)';b.fillRect(x,0,4,H);b.fillStyle='rgba(230,230,230,.4)';b.fillRect(x+5,0,4,H);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,0,4,H);g.fillStyle='rgba(255,220,190,.05)';g.fillRect(x+6,0,3,H)}
 if(t=='revir'||t=='yolcu'){g.fillStyle=t=='revir'?'#6e1b1a':'#b09a68';g.fillRect(0,Y(1.02),W,t=='revir'?16:5);if(t=='yolcu')g.fillRect(0,Y(2.13),W,5)}
 // boya dökülmesi
 for(let i=0;i<len*5;i++){const x=S(W),y=H*(1-Math.pow(S(),1.6));leke(g,x,y,S(5,20),PAS[S(4)|0],.6,7)}for(let i=0;i<len*55;i++){g.globalAlpha=S(.2,.7);g.fillStyle=S()<.6?PAS[S(4)|0]:'#15120f';g.fillRect(S(W),S(H),S(1,4),S(1,3))}g.globalAlpha=1;
 // yazı, uyarı şeridi
 g.save();g.globalAlpha=1;g.fillStyle=o.s;g.font='bold '+(t=='loko'?34:40)+'px Impact, "Arial Narrow", sans-serif';g.textAlign='center';if(t=='loko')g.fillText(o.y,W*.5,Y(.3));else{g.fillText(o.y,W*.5+(t=='yuk'||t=='silah'?X(2.35):0),Y(t=='yolcu'?.36:.3));g.font='bold 17px Arial, sans-serif';g.fillText('DARA 14 T   YÜK 22 T',W*(t=='yuk'||t=='silah'?.2:.16),Y(.2))}g.restore();
 if(t=='silah'||t=='komur'){g.save();g.beginPath();g.rect(0,Y(.12),W,X(.12));g.clip();for(let x=-20;x<W;x+=36){g.fillStyle=x/36&1?'#15130f':'#a8811f';g.globalAlpha=.6;g.beginPath();g.moveTo(x,H);g.lineTo(x+18,H);g.lineTo(x+32,Y(.12));g.lineTo(x+14,Y(.12));g.fill()}g.restore()}
 // dikiş ve perçin
 const per=(x,y)=>{const d=b.createRadialGradient(x,y,0,x,y,3.4);d.addColorStop(0,'#ffffff');d.addColorStop(.6,'#d8d8d8');d.addColorStop(1,'rgba(128,128,128,0)');b.fillStyle=d;b.fillRect(x-4,y-4,8,8);g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.arc(x+.6,y+1.2,2.9,0,7);g.fill();g.fillStyle='rgba(200,190,170,.34)';g.beginPath();g.arc(x-.4,y-.6,1.7,0,7);g.fill();if(S()<.3)akinti(g,x,y+2,S(12,60),S(2,4),PAS[S(4)|0],.55)};
 for(const y of ys.slice(1,-1)){const q=Y(y);b.fillStyle='#202020';b.fillRect(0,q-1.5,W,3);b.fillStyle='#b8b8b8';b.fillRect(0,q+2,W,8);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,q-1.5,W,3);g.fillStyle='rgba(255,240,220,.1)';g.fillRect(0,q+2,W,2);for(let x=6;x<W;x+=11)per(x,q+7)}
 for(const x of xs){const q=X(x);b.fillStyle='#202020';b.fillRect(q-1.5,0,3,H);b.fillStyle='#b4b4b4';b.fillRect(q+2,0,9,H);g.fillStyle='rgba(0,0,0,.65)';g.fillRect(q-1.5,0,3,H);for(let y=6;y<H;y+=11){per(q+7,y);per(q-7,y)}}
 // yağmur izi, alt çamur, üst gölge, kan
 for(let i=0;i<len*9;i++)akinti(g,S(W),S(H*.7),S(40,190),S(2,8),S()<.6?PAS[S(4)|0]:'#0d0b0a',S(.12,.4));
 let d=g.createLinearGradient(0,H,0,H*.52);d.addColorStop(0,'rgba(34,24,16,.72)');d.addColorStop(.4,'rgba(34,24,16,.26)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(0,0,W,H);d=g.createLinearGradient(0,0,0,H*.24);d.addColorStop(0,'rgba(0,0,0,.5)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(0,0,W,H);
 for(let i=0;i<(t=='loko'?2:4);i++){const x=S(W*.08,W*.92),y=S(H*.45,H*.8);leke(g,x,y,S(12,26),'#3a0708',.7,12);for(let k=0;k<5;k++)akinti(g,x+S(-16,16),y,S(20,70),S(2,4),'#3a0708',.7);if(S()<.7){g.strokeStyle='#3a0708';g.globalAlpha=.6;g.lineWidth=4;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x+k*8,y);g.lineTo(x+k*8+S(26,40),y+S(24,46));g.stroke()}g.globalAlpha=1}}
 return MT[t]=mat({map:doku(c,1),bumpMap:doku(cb),bumpScale:2.6,metalness:.2,roughness:.55})};
// çatı sacı ve kazan sacı: tekrar eden perçinli levha
const sac=(taban,rx,ry,par)=>{const W=512,H=512,[c,g]=cv(W,H),[cb,b]=cv(W,H);g.fillStyle=taban;g.fillRect(0,0,W,H);b.fillStyle='#808080';b.fillRect(0,0,W,H);for(let i=0;i<40;i++)leke(g,S(W),S(H),S(10,46),S()<.5?PAS[S(4)|0]:'#101114',.22,8);for(let i=0;i<900;i++){g.globalAlpha=S(.1,.5);g.fillStyle=S()<.5?'#7a4a2c':S()<.5?'#0c0c0e':'#8a8d94';g.fillRect(S(W),S(H),S(1,3),S(1,3))}g.globalAlpha=1;for(let i=0;i<46;i++)akinti(g,S(W),S(H),S(40,200),S(2,9),S()<.5?PAS[S(4)|0]:'#08080a',S(.12,.36));
 for(let i=0;i<9;i++){const x=S(W),y=S(H),r=S(20,60),d=b.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,'rgba(70,70,70,.5)');d.addColorStop(1,'rgba(128,128,128,0)');b.fillStyle=d;b.fillRect(x-r,y-r,r*2,r*2)}
 const n=4;for(let i=0;i<n;i++){const x=i*W/n;b.fillStyle='#1c1c1c';b.fillRect(x,0,4,H);b.fillStyle='#c0c0c0';b.fillRect(x+4,0,12,H);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x,0,4,H);g.fillStyle='rgba(220,225,235,.12)';g.fillRect(x+4,0,3,H);for(let y=8;y<H;y+=17){b.fillStyle='#fff';b.beginPath();b.arc(x+10,y,3.4,0,7);b.fill();g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(x+10.6,y+1.4,3.6,0,7);g.fill();g.fillStyle='rgba(210,214,222,.3)';g.beginPath();g.arc(x+9.6,y-.6,2,0,7);g.fill()}}
 return mat({map:doku(c,1,rx,ry),bumpMap:doku(cb,0,rx,ry),bumpScale:2.4,...par})};
export const catiM=sac('#6a7079',1,1,{metalness:.5,roughness:.52}),kazanM=sac('#454b54',1,1,{metalness:.55,roughness:.46}),zirhM=sac('#625e55',.9,.9,{metalness:.5,roughness:.55}),kirM=mat({color:'#8a2a1e',metalness:.35,roughness:.55}),telM=mat({color:'#7c7468',metalness:.8,roughness:.4}),ahsM=mat({color:'#6a5038',roughness:.95});
/* ---------- geometri ---------- */
const ag=(g,mt,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
// metre ölçülü doku koordinatlı levha
export const levha=(w,h,d,x,y,z,p,rz=0,mt=zirhM)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,a=S(),b=S();for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*.45+a,u.getY(i)*h*.45+b);const o=ag(g,mt,p,x,y,z);o.rotation.z=rz;return o};
const civata=(x,y,z,p,r=.022)=>cyl(r,.03,m.steel,x,y,z,p,'z',r*.8,6);
export const zirh=(x,y,w,h,z,p,rz=S(-.05,.05))=>{levha(w,h,.035,x,y,z,p,rz);for(const a of[-1,1])for(const b of[-1,1]){const u=a*(w/2-.06),v=b*(h/2-.06);civata(x+u*Math.cos(rz)-v*Math.sin(rz),y+u*Math.sin(rz)+v*Math.cos(rz),z+.025,p)}};
// pencereli çelik duvar
export function celikDuvar(t,z,p,s,len,pen){const mt=kabuk(t,len),W0=1.14,W1=1.96,d=.07,par=(x0,x1,y0,y1)=>{if(x1-x0<.01)return;const g=new T.BoxGeometry(x1-x0,y1-y0,d),q=g.attributes.position,u=g.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,(q.getX(i)+(x0+x1)/2)/len,(q.getY(i)+(y0+y1)/2)/HH);ag(g,mt,p,(x0+x1)/2,(y0+y1)/2,z)};let x=0;for(const[c,g]of pen){const a=c*U-g*U/2,b=c*U+g*U/2;par(x,a,0,HH);par(a,b,0,W0);par(a,b,W1,HH);x=b}par(x,len,0,HH);
 const f=z+s*.06;for(const[c,g]of pen){const a=g*U,X=c*U,Y=(W0+W1)/2;for(const y of[W0,W1])box(a+.16,.09,.13,m.steel,X,y,f,p);for(const k of[-1,1])box(.09,W1-W0,.13,m.steel,X+k*a/2,Y,f,p);for(let i=0;i<4;i++)civata(X+(i&1?1:-1)*(a/2+.01),i>1?W1:W0,f+.08,p,.018)}
 // iskelet: alt ve üst kiriş, köşe ve ara dikmeler
 for(const y of[.03,HH-.03])box(len+.06,.15,.14,m.steel,len/2,y,z+s*.06,p);const n=Math.max(1,Math.round(len/2.5));for(let i=0;i<=n;i++){const q=Math.min(len-.05,Math.max(.05,i*len/n));if(pen.some(([c,g])=>Math.abs(c*U-q)<g*U/2+.09))continue;box(.13,HH,.05,m.steel,q,HH/2,z+s*.055,p);box(.035,HH,.12,m.steel,q,HH/2,z+s*.08,p)}
 for(let x=.18;x<len;x+=.3){civata(x,.03,z+s*.14,p,.02)}}
export const parmak=(x,p,z)=>{for(let i=-2;i<=2;i++)cyl(.013,.84,m.dark,x+i*.13,1.55,z,p,'y',.013,6)};
// pencere üstüne menteşeli zırh kepenk
export const kepenk=(x,w,p,z,a=.95)=>{const g=new T.Group();g.position.set(x,2.02,z+.07);g.rotation.x=-a;levha(w+.14,.8,.03,0,-.4,0,g);for(const k of[-1,1]){box(.05,.76,.03,m.steel,k*w*.38,-.4,.025,g);cyl(.028,.12,m.steel,k*w*.38,0,0,g,'x',.028,8)}box(w*.55,.03,.012,m.dark,0,-.42,.022,g);p.add(g);for(const k of[-1,1]){const o=cyl(.012,.62,m.steel,x+k*w*.5,1.78,z+.34,p,'y',.012,5);o.rotation.x=.95}};
export const diken=(x0,x1,y,z,p,ad=.34,l=.42)=>{for(let x=x0;x<=x1;x+=ad){const o=ag(new T.ConeGeometry(.038,l*S(.8,1.15),6),telM,p,x,y,z);o.rotation.set(1.15+S(-.12,.12),0,S(-.22,.22))}};
export const dikenTel=(x0,x1,y,z,p,r=.16)=>{const P=[],n=Math.round((x1-x0)*20);for(let i=0;i<=n;i++){const a=i/8*2*PI;P.push(V(x0+(x1-x0)*i/n,y+Math.cos(a)*r*S(.85,1.1),z+Math.sin(a)*r))}ag(new T.TubeGeometry(new T.CatmullRomCurve3(P),n*2,.0085,3),telM,p);for(let x=x0;x<=x1+.01;x+=(x1-x0)/4){const o=cyl(.016,.42,m.steel,x,y-.06,z,p,'y',.016,6)}};
export const tutamak=(x,y0,y1,z,p)=>{cyl(.018,y1-y0,m.rail,x,(y0+y1)/2,z+.1,p,'y',.018,8);for(const y of[y0,y1])cyl(.018,.1,m.rail,x,y,z+.05,p,'z',.018,6)};
export const boru=(L_,r,mt,p)=>{ag(new T.TubeGeometry(new T.CatmullRomCurve3(L_.map(a=>V(...a)),false,'catmullrom',.12),L_.length*7,r,8),mt,p)};
// sürgülü yük kapısı
export const surgu=(x,z,p,t)=>{const w=2.15,h=2.2;levha(w,h,.06,x,1.22,z+.1,p,0,kabukKapi(t));for(const y of[.2,1.22,2.24])box(w+.02,.11,.05,m.steel,x,y,z+.15,p);for(const k of[-1,0,1])box(.09,h,.05,m.steel,x+k*(w/2-.05),1.22,z+.15,p);const A=Math.atan2(1,1.02);for(const[k,y]of[[-1,.71],[1,.71],[-1,1.73],[1,1.73]])box(1.38,.06,.035,m.steel,x+k*.53,y,z+.145,p,(k<0?1:-1)*(y<1?1:-1)*A);box(4.1,.07,.09,m.rail,x+.7,HH-.12,z+.13,p);for(const k of[-.8,.8]){cyl(.075,.05,m.dark,x+k,HH-.12,z+.2,p,'z',.075,14);box(.06,.2,.03,m.steel,x+k,HH-.24,z+.19,p)}box(.07,.42,.08,m.brass,x-w/2+.16,1.15,z+.2,p);box(.3,.05,.05,m.steel,x-w/2-.02,1.05,z+.2,p)};
const KK={};const kabukKapi=t=>KK[t]||(KK[t]=sac(t=='silah'?'#7d8960':'#b06a42',.8,.8,{metalness:.3,roughness:.62}));
// kemerli çatı sacı
export const catiSac=(len,x0,p)=>{const R=3.09,A=.535,n=26,P=[],N=[],Q=[],I=[];for(const[r,s]of[[R,1],[R-.07,-1]]){const b=P.length/3;for(let i=0;i<=n;i++){const a=PI/2+A-2*A*i/n,c=Math.cos(a),k=Math.sin(a);for(const x of[x0-.22,x0+len+.22]){P.push(x,HH-2.6+k*r,c*r);N.push(0,k*s,c*s);Q.push(x/4.6,i/n*1.3)}if(i<n){const q=b+i*2;s>0?I.push(q,q+2,q+1,q+1,q+2,q+3):I.push(q,q+1,q+2,q+1,q+3,q+2)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setIndex(I);ag(g,catiM,p)};
export const baca=(x,z,y,p)=>{cyl(.075,.24,m.steel,x,y+.12,z,p,'y',.09,14);cyl(.15,.1,m.steel,x,y+.29,z,p,'y',.15,16);cyl(.02,.08,m.steel,x,y+.37,z,p,'y',.13,16)};
