// İNSAN: Rocketbox (MIT) modellerini oyunun 16 kemikli iskeletine oturtur, zombileştirir, kaplamayı tek atlasta toplar.
// kullanım: node insan.mjs <rbx klasörü> <çıkış klasörü> [ad ...]
import fs from 'fs';import path from 'path';import zlib from 'zlib';import{execFileSync}from'child_process';import os from 'os';
globalThis.document={createElementNS:()=>({style:{},addEventListener(){},removeEventListener(){},set src(v){}})};globalThis.window=globalThis;globalThis.self=globalThis;console.warn=()=>{};
const T=await import('three');const{FBXLoader}=await import('three/addons/loaders/FBXLoader.js');const V=(x,y,z)=>new T.Vector3(x,y,z);
const[,,RB,CK,...SEC]=process.argv;
export const KM=['kalca','bel','gogus','kafa','ustL','onL','elL','ustR','onR','elR','uylL','balL','ayL','uylR','balR','ayR'];const kn=n=>KM.indexOf(n);
/* ---------- gürültü ---------- */
const hs=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const gn=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const l=(p,q,t)=>p+(q-p)*t;return l(l(l(hs(i,j,k),hs(i+1,j,k),a),l(hs(i,j+1,k),hs(i+1,j+1,k),a),b),l(l(hs(i,j,k+1),hs(i+1,j,k+1),a),l(hs(i,j+1,k+1),hs(i+1,j+1,k+1),a),b),c)};
const fb=(x,y,z)=>gn(x,y,z)*.53+gn(x*2.1+7,y*2.1,z*2.1)*.27+gn(x*4.3,y*4.3+3,z*4.3)*.14+gn(x*8.7,y*8.7,z*8.7+5)*.06;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},lp=(a,b,t)=>a+(b-a)*t;
/* ---------- tga ---------- */
function tga(f){const b=fs.readFileSync(f),w=b.readUInt16LE(12),h=b.readUInt16LE(14),bp=b[16]>>3,o=18+b[0],ust=b[17]&32;if(b[2]!=2&&b[2]!=3)throw Error(f+' tga türü '+b[2]);return{w,h,al:bp==4,at(x,y,k){const Y=ust?y:h-1-y;const q=o+(Y*w+x)*bp;return bp==1?b[q]:k==3?(bp==4?b[q+3]:255):b[q+2-k]}}}
// kutu süzgeciyle küçült -> Float32 rgba
function kucult(t,W,H){const o=new Float32Array(W*H*4),fx=t.w/W,fy=t.h/H;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const x0=Math.floor(x*fx),x1=Math.max(x0+1,Math.floor((x+1)*fx)),y0=Math.floor(y*fy),y1=Math.max(y0+1,Math.floor((y+1)*fy)),q=(y*W+x)*4;let n=0;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){for(let k=0;k<4;k++)o[q+k]+=t.at(i,j,k);n++}for(let k=0;k<4;k++)o[q+k]/=n*255}return o}
/* ---------- karakterler ---------- */
// ten: hedef renk, tk: karışım, sol: soldurma, kum: kumaş çarpanı, kir, kan, yirt, cene: ağız açıklığı, par: parmak kıvrımı, sis(pos): biçim
const Z={ten:[.45,.47,.39],tk:.68,kum:[.72,.72,.72],doy:.72,kir:.55,kan:.5,yirt:.4,cene:.3,par:.45,goz:[.78,.76,.62],H:768,z:1};
const I0={ten:null,tk:0,kum:[.62,.62,.62],doy:.95,kir:.18,kan:0,yirt:0,cene:0,par:.35,H:640,z:0};
const sis=(kar,gen=1)=>p=>{const g=(m,s,v)=>Math.exp(-(((v-m)/s)**2)),kl=cl((.27-Math.abs(p.x))/.08),b=g(1.08,.2,p.y)*kar*kl,o=g(1.3,.2,p.y)*kar*.45*kl;const r=1+b*1.0+o;p.x*=lp(1,r*gen,kl);p.z=p.z*(1+b*(p.z>0?1.75:.7)+o*.6)+b*.012;if(p.y<.95&&Math.abs(p.x)<.3){const u=sm(.45,.9,p.y)*kar*.3,s=Math.sign(p.x),m=.1*s;p.x=m+(p.x-m)*(1+u)+u*.03*s;p.z*=1+u}};
const kol=k=>(p,b)=>{};
export const KR={
 kahraman:{f:'Delivery_Male_01',...I0,H:1024,kir:.3,doy:.8,kum:[.66,.6,.6],par:.95},
 y0:{f:'Male_Adult_08',...Z,t:1,at:['opacity']},y1:{f:'Business_Male_01',...Z,t:2,ten:[.46,.47,.43],kum:[1.5,1.45,1.4],kir:.7},y2:{f:'Female_Adult_05',...Z,t:3,ten:[.52,.49,.42],kan:.55},y3:{f:'Medical_Male_01',...Z,t:4,kum:[.62,.61,.56],kan:.75,kir:.7},
 k0:{f:'Male_Adult_10',...Z,t:5,cene:.42,kum:[.7,.6,.6]},k1:{f:'Construction_Male_01',...Z,t:6,cene:.4,at:['helmet','tools','opacity']},
 sisko:{f:'Male_Adult_08',...Z,t:7,at:['opacity'],ten:[.50,.53,.37],sis:sis(.62),kum:[.6,.62,.5],yirt:.75,om:.045,kan:.4},
 ziplayan:{f:'Sports_Male_01',...Z,t:8,ten:[.47,.44,.42],tk:.62,kan:.65,cene:.5,par:.6,etli:1},
 zirhli:{f:'Fire_Male_01',...Z,t:9,kan:.4,yirt:.2,kum:[.85,.8,.75]},kalkanli:{f:'Police_Male_04',...Z,t:10,kan:.45,yirt:.25,kum:[1.25,1.25,1.25]},
 tukuren:{f:'Construction_Male_01',...Z,t:11,ten:[.45,.52,.33],tk:.62,at:['helmet','tools','opacity'],kum:[.5,.52,.42],sis:sis(.2),kus:1,cene:.6,kan:.25},
 ciglikci:{f:'Female_Adult_05',...Z,t:12,ten:[.63,.61,.58],tk:.72,cene:.85,kum:[.5,.42,.44],doy:.35,kan:.65},
 surungen:{f:'Male_Adult_10',...Z,t:13,bacak:0,kum:[.42,.45,.5],doy:.25,yirt:.7,kan:.8,par:.55},
 kasap:{f:'Sports_Male_01',...Z,t:14,H:1024,ten:[.50,.43,.38],tk:.5,sis:sis(.42,1.06),om:.06,onluk:1,kan:.8,cene:.2,par:.95,etli:.5},
 yo0:{f:'Male_Adult_08',...I0,t:15,at:['opacity']},yo1:{f:'Female_Adult_05',...I0,t:16},yo2:{f:'Business_Male_01',...I0,t:17}};
const S=1.03,DY=-.012;
const EL={ustL:V(.2,1.45,-.02),onL:V(.288,1.169,-.036),elL:V(.338,.898,.014),uylL:V(.095,.91,0),balL:V(.105,.5,.012),ayL:V(.108,.105,-.02)};
function pozla(B,o){// kemik -> {R, eski, yeni}
 const M={},eski={},ad=n=>n.replace('Bip01_','');for(const b of B)eski[ad(b.name)]=V().setFromMatrixPosition(b.matrixWorld).multiplyScalar(.01);
 const an={};for(const b of B)an[ad(b.name)]=b.parent&&b.parent.isBone?ad(b.parent.name):null;const D=(a,b)=>eski[b].clone().sub(eski[a]).normalize(),K=(R,e,y)=>({R,e,y});
 const uyg=(m,v)=>v.clone().sub(m.e).multiplyScalar(S).applyQuaternion(m.R).add(m.y);const bir=new T.Quaternion();
 for(const b of B){const n=ad(b.name),e=eski[n],s=n[0]=='L'&&n[1]=='_'?1:n[0]=='R'&&n[1]=='_'?-1:0,kk=n.slice(2),ay=v=>V(v.x*s,v.y,v.z);let R=bir,y=null;const hd=(a,c)=>new T.Quaternion().setFromUnitVectors(D(s>0?'L_'+a:'R_'+a,s>0?'L_'+c:'R_'+c),0||V());
  if(s&&kk=='UpperArm'){y=ay(EL.ustL);if(o.om)y.x+=s*o.om;R=new T.Quaternion().setFromUnitVectors(D(n,n[0]+'_Forearm'),ay(EL.onL).sub(ay(EL.ustL)).normalize())}
  else if(s&&kk=='Forearm'){y=ay(EL.onL);if(o.om)y.x+=s*o.om;R=new T.Quaternion().setFromUnitVectors(D(n,n[0]+'_Hand'),ay(EL.elL).sub(ay(EL.onL)).normalize());const u=M[n[0]+'_UpperArm'].R,d0=D(n,n[0]+'_Hand').applyQuaternion(u);R=new T.Quaternion().setFromUnitVectors(d0,ay(EL.elL).sub(ay(EL.onL)).normalize()).multiply(u)}
  else if(s&&kk=='Hand'){y=ay(EL.elL);if(o.om)y.x+=s*o.om;R=M[n[0]+'_Forearm'].R}
  else if(s&&kk.startsWith('Finger')){const p=M[an[n]];y=uyg(p,e);const f=kk[6],j=kk.length>7?+kk[7]:0,F=n[0]+'_Finger'+f,ax=D(F,F+'1').cross(D(F+'1',F+'2')).normalize(),a=(f=='0'?.35:1)*o.par*[1,1.25,.8][j];R=p.R.clone().multiply(new T.Quaternion().setFromAxisAngle(ax,a))}
  else if(s&&kk=='Thigh'){y=ay(EL.uylL);R=new T.Quaternion().setFromUnitVectors(D(n,n[0]+'_Calf'),ay(EL.balL).sub(ay(EL.uylL)).normalize())}
  else if(s&&kk=='Calf'){y=ay(EL.balL);R=new T.Quaternion().setFromUnitVectors(D(n,n[0]+'_Foot'),ay(EL.ayL).sub(ay(EL.balL)).normalize())}
  else if(s&&kk=='Foot')y=ay(EL.ayL);else if(s&&kk=='Toe0')y=uyg(M[n[0]+'_Foot'],e);
  else if(s&&kk=='Clavicle'){y=e.clone().multiplyScalar(S);y.y+=DY;if(o.om)y.x+=s*o.om*.5}
  else if(n=='MJaw'){y=e.clone().multiplyScalar(S);y.y+=DY;R=new T.Quaternion().setFromAxisAngle(V(1,0,0),o.cene*.42)}
  else if(an[n]=='MJaw'){y=uyg(M.MJaw,e);R=M.MJaw.R}
  else{y=e.clone().multiplyScalar(S);y.y+=DY;if(!o.z&&/EyeBlinkTop/.test(n))y.y-=.0058;if(!o.z&&/EyeBlinkBottom/.test(n))y.y+=.0015;if(!o.z&&/InnerEyebrow|MiddleEyebrow/.test(n))y.y-=.003;if(o.z){if(/EyeBlinkTop/.test(n))y.y-=.0016;if(/InnerEyebrow|MiddleEyebrow/.test(n))y.y-=.0035;if(/OuterEyebrow/.test(n))y.y+=.001;if(/MouthCorner/.test(n)&&o.cene)y.y-=.004*o.cene;if(/Cheek/.test(n)){y.z-=.005;y.x*=.95}if(/pperlip|MUpperLip/i.test(n))y.y+=.003*Math.min(1,o.cene*2)}}
  M[n]=K(R,e,y)}
 return{M,uyg}}
// 81 -> 16 kemik
const ES=n=>{if(/^(Bip01|Pelvis)$/.test(n))return[['kalca',1]];if(n=='Spine')return[['bel',.75],['kalca',.25]];if(n=='Spine1')return[['gogus',.8],['bel',.2]];if(n=='Spine2'||/Clavicle/.test(n))return[['gogus',1]];if(n=='Neck')return[['gogus',.5],['kafa',.5]];const s=n[0],k=n.slice(2);if(n[1]=='_'){if(k=='UpperArm')return[['ust'+s,1]];if(k=='Forearm')return[['on'+s,1]];if(k=='Hand'||/Finger/.test(k))return[['el'+s,1]];if(k=='Thigh')return[['uyl'+s,1]];if(k=='Calf')return[['bal'+s,1]];return[['ay'+s,1]]}return[['kafa',1]]};
const YV={body:[0,0,1,1],head:[1,0,.75,.75],opacity:[1.75,0,.25,.5],B:[1.75,.5,.25,.5],C:[1,.75,.75,.25]};
function yap(ad){const o=KR[ad],d=path.join(RB,o.f),b=fs.readFileSync(path.join(d,o.f+'.fbx')),R=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');R.updateMatrixWorld(true);let me;R.traverse(q=>{if(q.isSkinnedMesh)me=q});
 const g=me.geometry,mt=[].concat(me.material).map(m=>m.name.split('_').pop()),SB=me.skeleton.bones,BL=[],{M,uyg}=(R.traverse(q=>{if(q.isBone)BL.push(q)}),pozla(BL,o)),bn=SB.map(q=>q.name.replace('Bip01_','')),H=o.H,W=H*2,A=g.attributes,n=A.position.count,mw=me.matrixWorld,nm=new T.Matrix3().getNormalMatrix(mw);
 let yer={},bos=['B','C'];for(const m of mt)yer[m]=YV[m]||YV[bos.shift()];
 const P=new Float32Array(n*3),N=new Float32Array(n*3),UV=new Float32Array(n*2),J=new Uint8Array(n*4),Wg=new Uint8Array(n*4),MD=new Uint8Array(n),TR=[];const v=V(),q=V(),t=V(),nn=V(),gz=new Uint8Array(n);
 for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(mw).multiplyScalar(.01);nn.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();const a=V(0,0,0),c=V(0,0,0),k=new Float32Array(16);let tw=0;for(let j=0;j<4;j++){const w=A.skinWeight.getComponent(i,j);if(!w)continue;const x=A.skinIndex.getComponent(i,j),m=M[bn[x]];tw+=w;a.addScaledVector(uyg(m,v),w);c.addScaledVector(q.copy(nn).applyQuaternion(m.R),w);for(const[e,u]of ES(bn[x]))k[kn(e)]+=w*u;if(/^[LR]Eye$/.test(bn[x])&&w>.5)gz[i]=1}a.multiplyScalar(1/tw);if(o.sis)o.sis(a);P.set([a.x,a.y,a.z],i*3);c.normalize();N.set([c.x,c.y,c.z],i*3);const L=[...k].map((w,z)=>[w,z]).sort((x,y)=>y[0]-x[0]).slice(0,4),s=L.reduce((x,y)=>x+y[0],0);let al=255;for(let j=3;j>=0;j--){const w=j?Math.round(L[j][0]/s*255):al;J[i*4+j]=L[j][1];Wg[i*4+j]=w;al-=j?w:0}}
 if(o.sis){const mp=new Map(),ky=i=>[0,1,2].map(k=>Math.round(P[i*3+k]*4000)).join();const e1=V(),e2=V(),p=i=>V(P[i*3],P[i*3+1],P[i*3+2]);for(let i=0;i<n;i+=3){const a=p(i);e1.copy(p(i+1)).sub(a);e2.copy(p(i+2)).sub(a);e1.cross(e2);for(let k=0;k<3;k++){const K=ky(i+k);(mp.get(K)||mp.set(K,V(0,0,0)).get(K)).add(e1)}}for(let i=0;i<n;i++){const y=P[i*3+1];if(y>1.48)continue;const c=mp.get(ky(i)).clone().normalize();if(c.x*N[i*3]+c.y*N[i*3+1]+c.z*N[i*3+2]>0)N.set([c.x,c.y,c.z],i*3)}}
 // üçgenler ve atlas
 const HR=new Float32Array(W*H*4),NR=new Float32Array(W*H*4),kul=new Set();
 for(const gr of g.groups){const m=mt[gr.materialIndex],Y=yer[m];if(o.at&&o.at.includes(m))continue;kul.add(m);for(let i=gr.start;i<gr.start+gr.count;i+=3){if(o.bacak===0){const y=(P[i*3+1]+P[i*3+4]+P[i*3+7])/3;if(y<.86+.05*gn(P[i*3]*40,1,P[i*3+2]*40)&&Math.abs(P[i*3])<.25&&J[i*4]!=kn('elL')&&J[i*4]!=kn('elR')&&J[i*4]!=kn('onL')&&J[i*4]!=kn('onR'))continue}
   let u0=9,v0=9;for(let k=0;k<3;k++){u0=Math.min(u0,A.uv.getX(i+k));v0=Math.min(v0,A.uv.getY(i+k))}const fu=Math.floor(u0+1e-4),fv=Math.floor(v0+1e-4);for(let k=0;k<3;k++){const u=cl(A.uv.getX(i+k)-fu),w=cl(1-(A.uv.getY(i+k)-fv)),e=1.5/H;UV[(i+k)*2]=(Y[0]+cl(u*Y[2],e,Y[2]-e))/2;UV[(i+k)*2+1]=Y[1]+cl(w*Y[3],e,Y[3]-e);MD[i+k]=m=='opacity'?3:gz[i+k]?6:m=='head'?0:m=='body'?1:5}TR.push([i,m])}}
 for(const m of kul){const Y=yer[m],w=Math.round(Y[2]*H),h=Math.round(Y[3]*H),x0=Math.round(Y[0]*H),y0=Math.round(Y[1]*H),F=fs.readdirSync(d),c=kucult(tga(path.join(d,F.find(f=>f.endsWith(m+'_color.tga')))),w,h),nf=F.find(f=>f.endsWith(m+'_normal.tga')),z=nf&&m!='opacity'?kucult(tga(path.join(d,nf)),w,h):null;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(y*w+x)*4,q=((y+y0)*W+x+x0)*4;for(let k=0;k<4;k++){HR[q+k]=c[a+k];NR[q+k]=z?z[a+k]:k<2?.5:1}}}
 /* boya: her texel gövdedeki yerini bilir */
 const mrk=n=>{const e=M[n].y;return e.clone()},gL=mrk('LEye'),gR=mrk('REye'),ag=mrk('MBottomLip').lerp(mrk('MUpperLip'),.5),sd=(o.t||0)*13.7,dol=new Uint8Array(W*H),RG=new Float32Array(W*H).fill(.82);
 const tenmi=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b);return sm(.02,.1,r-b)*sm(-.02,.03,r-g)*sm(-.03,.02,g-b)*sm(.12,.25,mx)*(1-sm(.62,.8,(mx-mn)/(mx+.01)))};
 function boya(q,x,y,z,m,by,gk,kf){let r=HR[q*4],g=HR[q*4+1],bb=HR[q*4+2];const p0=.299*r+.587*g+.114*bb;let rg=.86;const el=by==kn('elL')||by==kn('elR'),yz=m=='head'&&y>1.52;let tn=m=='head'?1:m=='body'?(el||o.etli||o.f=='Sports_Male_01'?1:tenmi(r,g,bb)*(by==kn('onL')||by==kn('onR')||by==kn('ustL')||by==kn('ustR')||y>1.4?1:0)):0;if(o.f=='Sports_Male_01'&&m=='body')tn=y>.7&&y<1.03&&Math.abs(x)<.24&&!el&&!(by>=4&&by<=9)&&(p0<.3||bb>r)?0:1;if((el&&o.f=='Fire_Male_01'))tn=0;
  const n1=fb(x*9+sd,y*9,z*9),n2=fb(x*31+sd,y*31,z*31),n3=gn(x*120,y*120,z*120+sd),ey=gL.y,sac=m=='opacity'||m=='head'&&!(o.f=='Construction_Male_01'&&0)&&(y>ey+.068+.012*n2||p0<.2&&y>ey-.1||p0<.4&&y>ey-.05&&z<gL.z-.045&&r-bb<.24);
  if(gk){if(o.z){const e=[gL,gR].map(e=>Math.hypot(x-e.x,y-e.y)).reduce((a,b)=>Math.min(a,b)),i=sm(.0068,.0045,e),pb=sm(.0026,.0017,e);const c=o.goz;r=lp(c[0],c[0]*.72,i);g=lp(c[1],c[1]*.76,i);bb=lp(c[2],c[2]*.8,i);const dm=sm(.55,.75,n2)*(1-i);g=lp(g,g*.5,dm);bb=lp(bb,bb*.45,dm);r=lp(r,.05,pb);g=lp(g,.04,pb);bb=lp(bb,.04,pb)}return[r,g,bb,.16]}
  // kumaş / ten temel
  if(tn>0&&o.z){if(sac){r*=.5;g*=.48;bb*=.48}const l=Math.pow(p0,.9)/.56,t=o.ten,k=o.tk*tn*(sac?.15:1);let R_=lp(r,p0,.45*tn),G_=lp(g,p0,.45*tn),B_=lp(bb,p0,.45*tn);r=lp(R_,t[0]*l,k);g=lp(G_,t[1]*l,k);bb=lp(B_,t[2]*l,k);const lk=sm(.5,.72,n1)*tn;r*=1-.22*lk;g*=1-.36*lk;bb*=1-.24*lk;const dv=1-sm(0,.028,Math.abs(gn(x*42+sd,y*30,z*42)-.5)),dm=dv*tn*sm(.45,.6,n1+.05)*.4;r*=1-dm*.6;g*=1-dm*.55;bb*=1-dm*.25;const cz=sm(.42,.3,n2)*tn*.35;r*=1-cz*.3;g*=1-cz;bb*=1-cz;rg=lp(rg,.56,tn);
   if(m=='head'){const e=Math.min(Math.hypot((x-gL.x)*.8,y-gL.y+.004,(z-gL.z-.01)*.4),Math.hypot((x-gR.x)*.8,y-gR.y+.004,(z-gR.z-.01)*.4)),k=sm(.034,.012,e);r*=1-.58*k;g*=1-.72*k;bb*=1-.62*k;const yk=sm(.055,.03,Math.abs(y-1.655))*sm(.03,.055,Math.abs(x))*sm(.075,.05,Math.abs(x));r*=1-.25*yk;g*=1-.28*yk;bb*=1-.24*yk}}
  else if(tn>0)rg=lp(rg,.6,tn);
  if(tn<1){const k=1-tn,u=o.kum;let L=.299*r+.587*g+.114*bb,a=lp(L,r,o.doy)*u[0],b=lp(L,g,o.doy)*u[1],c=lp(L,bb,o.doy)*u[2];r=lp(r,a,k);g=lp(g,b,k);bb=lp(bb,c,k)}
  if(o.onluk&&m=='body'&&!(by>=4&&by<=9)){const u=z>-.02&&y<1.38&&y>.52&&Math.abs(x)<lp(.13,.3,sm(1.38,1.1,y)),k=u?1:0;if(k){const c=.15+.11*n1+.04*n3;r=c*1.0;g=c*.74;bb=c*.54;rg=.5;tn=0}}
  // kir: paçada, kolda, yakada
  {const k=cl(o.kir*(sm(.4,.75,n1)*.75+sm(.55,.0,y)*.6+sm(.5,.8,n2)*.35));r=lp(r,r*.42+.035,k);g=lp(g,g*.39+.028,k);bb=lp(bb,bb*.34+.018,k)}
  if(o.z){// yırtık: altından et görünür
   if(tn<.5&&m=='body'){const f=gn(x*7+sd*2,y*4.2,z*7)*.62+gn(x*22,y*13+sd,z*22)*.28+n3*.1,e=.80-o.yirt*.17,k=sm(e,e+.012,f),kn_=sm(e-.05,e,f)*(1-k);r=lp(r,(.2+.16*n2)*1.0,k);g=lp(g,(.2+.16*n2)*.42,k);bb=lp(bb,(.2+.16*n2)*.36,k);r*=1-.55*kn_;g*=1-.6*kn_;bb*=1-.6*kn_;rg=lp(rg,.45,k)}
   // yara: derin et
   if(tn>.5&&m!='opacity'){const f=gn(x*11+sd*3,y*9,z*11+sd)*.6+gn(x*37,y*31,z*37+sd)*.3+n3*.1,e=.775-.1*(o.etli||0)-(yz?.0:.02),k=sm(e,e+.02,f),c=sm(e-.055,e,f)*(1-k);r=lp(r,.19+.14*n3,k);g=lp(g,.045+.05*n3,k);bb=lp(bb,.04+.04*n3,k);r=lp(r,r*.55,c);g=lp(g,g*.3,c);bb=lp(bb,bb*.32,c);rg=lp(rg,.24,Math.max(k,c*.5))}
   if(o.bacak===0){const k=sm(1.02,.9,y+.06*n1)*(by<3||by>9?1:0);r=lp(r,.2+.13*n3,k);g=lp(g,.02+.02*n3,k);bb=lp(bb,.02,k);rg=lp(rg,.25,k)}
   // kan: ağızdan göğse akar, sıçrar
   const kk=(r1,g1,b1,k,q)=>{r=lp(r,r1,k);g=lp(g,g1,k);bb=lp(bb,b1,k);rg=lp(rg,q,k)};
   if(kf||y>1.0){const dx=Math.hypot(x-ag.x+.006*(n2-.5)),ak=gn(x*90+sd,y*6,z*20);const c=m=='head'?sm(.036,.012,Math.hypot(dx,(y-ag.y)*.9,(z-ag.z)*.5)-.012*n2):0,al=y<ag.y&&z>-.03?sm(.045+.07*(ag.y-y),.0,dx)*sm(.62,.0,ag.y-y)*sm(.42,.62,ak*.6+n1*.5):0,k=cl(Math.max(c,al*1.15)*(o.kan*1.5));if(o.kus)kk(.32+.1*n3,.40+.08*n3,.07,k*.9,.2);else kk(.125+.06*n3,.013,.012,k*.92,.3)}
   {const f=gn(x*5+sd*5,y*5,z*5)*.55+gn(x*17+sd,y*15,z*17)*.3+n3*.15,e=.76-o.kan*.17,k=sm(e,e+.05,f),i=gn(x*150+sd,y*150,z*150)>.86-.05*o.kan&&f>e-.13?1:0;kk(.085+.045*n3,.014,.012,Math.max(k*.86,i*.8),.42)}
   if(el){const k=o.kan*sm(.25,.6,n1+.1)*.85;kk(.095+.05*n3,.016,.014,k,.4)}}
  return[r,g,bb,rg]}
 const pv=i=>[UV[i*2]*W-.5,UV[i*2+1]*H-.5];const yaz=new Float32Array(W*H*4);
 for(const[i,m]of TR){const a=pv(i),b=pv(i+1),c=pv(i+2),D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-6)continue;const Y=yer[m],X0=Math.round(Y[0]*H),X1=X0+Math.round(Y[2]*H)-1,Y0=Math.round(Y[1]*H),Y1=Y0+Math.round(Y[3]*H)-1,x0=Math.max(X0,Math.floor(Math.min(a[0],b[0],c[0])-1)),x1=Math.min(X1,Math.ceil(Math.max(a[0],b[0],c[0])+1)),y0=Math.max(Y0,Math.floor(Math.min(a[1],b[1],c[1])-1)),y1=Math.min(Y1,Math.ceil(Math.max(a[1],b[1],c[1])+1)),px=1.2*Math.max(Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(c[0]-a[0],c[1]-a[1]),Math.hypot(c[0]-b[0],c[1]-b[1]))/Math.abs(D);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D,w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D,s=1-u-w;const ic=u>=-1e-4&&w>=-1e-4&&s>=-1e-4,q_=y*W+x;if(!ic&&(dol[q_]||u<-px||w<-px||s<-px))continue;if(ic&&dol[q_]==2)continue;dol[q_]=ic?2:1;const f=k=>P[i*3+k]*s+P[i*3+3+k]*u+P[i*3+6+k]*w;const X=[f(0),f(1),f(2)],R_=boya(q_,X[0],X[1],X[2],m,J[(u>s&&u>w?i+1:w>s?i+2:i)*4],gz[i]&&gz[i+1]&&gz[i+2],1);yaz.set(R_,q_*4)}}
 const C=Buffer.alloc(W*H*3),NB=Buffer.alloc(W*H*3),Yo=yer.opacity;for(let i=0;i<W*H;i++){const x=i%W,y=i/W|0,op=kul.has('opacity')&&x>=Yo[0]*H&&y<Yo[3]*H;for(let k=0;k<3;k++)C[i*3+k]=Math.round(cl(dol[i]?yaz[i*4+k]:HR[i*4+k]*.5)*255);NB[i*3]=Math.round(cl(NR[i*4])*255);NB[i*3+1]=Math.round(cl(NR[i*4+1])*255);NB[i*3+2]=Math.round(cl(op?HR[i*4+3]:dol[i]?yaz[i*4+3]:.8)*255)}
 const jpg=(b,q,w,h)=>{const f=path.join(os.tmpdir(),'ins'+process.pid),r=f+'.rgb',j=f+'.jpg';fs.writeFileSync(r,b);execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-i',r,'-vf',`scale=${w}:${h}:flags=area,format=yuvj444p`,'-q:v',''+q,j]);const o=fs.readFileSync(j);fs.unlinkSync(r);fs.unlinkSync(j);return o};
 const cj=jpg(C,3,W,H),nj=jpg(NB,4,W/(o.H>800?1:1.5)|0,H/(o.H>800?1:1.5)|0);
 // köşe birleştir
 const mp=new Map(),ix=[],ls=[];for(const[i]of TR)for(let k=0;k<3;k++){const j=i+k,K=[Math.round(P[j*3]*1e4),Math.round(P[j*3+1]*1e4),Math.round(P[j*3+2]*1e4),Math.round(N[j*3]*20),Math.round(N[j*3+1]*20),Math.round(N[j*3+2]*20),Math.round(UV[j*2]*8192),Math.round(UV[j*2+1]*8192)].join();let a=mp.get(K);if(a===undefined){a=ls.length;mp.set(K,a);ls.push(j)}ix.push(a)}
 const nv=ls.length,G=Buffer.alloc(8+nv*24+ix.length*2);G.writeUInt32LE(nv,0);G.writeUInt32LE(ix.length,4);let of=8;for(const j of ls){for(let k=0;k<3;k++)G.writeInt16LE(Math.round(P[j*3+k]*15000),of+k*2);G[of+6]=MD[j];for(let k=0;k<3;k++)G.writeInt8(Math.round(cl(N[j*3+k],-1,1)*127),of+8+k);G.writeUInt16LE(Math.round(cl(UV[j*2])*65535),of+12);G.writeUInt16LE(Math.round(cl(UV[j*2+1])*65535),of+14);for(let k=0;k<4;k++){G[of+16+k]=J[j*4+k];G[of+20+k]=Wg[j*4+k]}of+=24}ix.forEach((a,i)=>G.writeUInt16LE(a,of+i*2));
 const gd=zlib.deflateRawSync(G,{level:9}),B=Buffer.alloc(12+gd.length+cj.length+nj.length);B.writeUInt32LE(gd.length,0);B.writeUInt32LE(cj.length,4);B.writeUInt32LE(nj.length,8);gd.copy(B,12);cj.copy(B,12+gd.length);nj.copy(B,12+gd.length+cj.length);fs.writeFileSync(path.join(CK,ad+'.js'),'export default"'+B.toString('base64')+'"\n');
 if(process.env.BAK)fs.writeFileSync(path.join(process.env.BAK,ad+'.jpg'),cj);
 console.log(ad,'köşe',nv,'üçgen',ix.length/3,'KB',B.length>>10,'(renk',cj.length>>10,'normal',nj.length>>10,') gözL',gL.toArray().map(v=>v.toFixed(3)).join(),'ağız',ag.toArray().map(v=>v.toFixed(3)).join())}
for(const a of SEC.length?SEC:Object.keys(KR))yap(a);
