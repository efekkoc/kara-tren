// BEDEN: araclar/insan.mjs ile hazırlanan gerçekçi insan modellerinin ağı, kaplaması ve iskeleti. Modeller: Microsoft Rocketbox (MIT).
import * as T from 'three';
export const KM=['kalca','bel','gogus','kafa','ustL','onL','elL','ustR','onR','elR','uylL','balL','ayL','uylR','balR','ayR'];
export const R0={kalca:[0,.93,0],bel:[0,1.06,0],gogus:[0,1.24,-.01],kafa:[0,1.575,-.005],ustL:[.2,1.45,-.02],onL:[.288,1.169,-.036],elL:[.338,.898,.014],uylL:[.095,.91,0],balL:[.105,.5,.012],ayL:[.108,.09,-.02]};
for(const k of['ust','on','el','uyl','bal','ay']){const p=R0[k+'L'];R0[k+'R']=[-p[0],p[1],p[2]]}
export const ANNE={bel:'kalca',gogus:'bel',kafa:'gogus',ustL:'gogus',onL:'ustL',elL:'onL',ustR:'gogus',onR:'ustR',elR:'onR',uylL:'kalca',balL:'uylL',ayL:'balL',uylR:'kalca',balR:'uylR',ayR:'balR'};
const GE={},ML={};
const doku=async(b,srgb)=>{const i=await createImageBitmap(new Blob([b],{type:'image/jpeg'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(i);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
export async function bedenYukle(ad,url){if(GE[ad])return GE[ad];const b=(await import(url||'./model/'+ad+'.js')).default,h=atob(b),u=new Uint8Array(h.length);for(let i=0;i<h.length;i++)u[i]=h.charCodeAt(i);
  const D=new DataView(u.buffer),a=D.getUint32(0,true),c=D.getUint32(4,true),e=D.getUint32(8,true),[B,rk,nr]=await Promise.all([new Response(new Blob([u.subarray(12,12+a)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(),doku(u.subarray(12+a,12+a+c),1),doku(u.subarray(12+a+c,12+a+c+e))]);
  const d=new DataView(B),n=d.getUint32(0,true),m=d.getUint32(4,true),g=new T.BufferGeometry(),p=new Float32Array(n*3),nn=new Int8Array(n*3),uv=new Uint16Array(n*2),md=new Float32Array(n),J=new Uint8Array(n*4),W=new Uint8Array(n*4);
  for(let i=0,o=8;i<n;i++,o+=24){for(let k=0;k<3;k++){p[i*3+k]=d.getInt16(o+k*2,true)/15000;nn[i*3+k]=d.getInt8(o+8+k)}md[i]=d.getUint8(o+6);uv[i*2]=d.getUint16(o+12,true);uv[i*2+1]=d.getUint16(o+14,true);for(let k=0;k<4;k++){J[i*4+k]=d.getUint8(o+16+k);W[i*4+k]=d.getUint8(o+20+k)}}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('madde',new T.BufferAttribute(md,1));g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(B,8+n*24,m),1));g.computeBoundingSphere();ML[ad]=malz(rk,nr);return GE[ad]=g}
// ortak program. madde: 0 yüz 1 gövde 3 saç teli (saydam) 5 eşya 6 göz. Normal kaplamasının mavisi: parlaklık; saçta saydamlık
function malz(rk,nr){const M=new T.MeshStandardMaterial({map:rk,roughness:.8,metalness:0,side:T.DoubleSide,shadowSide:T.DoubleSide});M.onBeforeCompile=h=>{h.uniforms.nrT={value:nr};h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nattribute float madde;varying float vMd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMd=madde;');
 h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMd;uniform sampler2D nrT;')
 .replace('#include <map_fragment>',`vec4 nrX=texture2D(nrT,vMapUv);float sacl=1.-step(.5,abs(vMd-3.)),gozl=1.-step(.5,abs(vMd-6.));if(sacl>.5&&nrX.b<.3)discard;
#include <map_fragment>
float ic=gl_FrontFacing||sacl>.5?0.:1.;float isl=clamp((diffuseColor.r-diffuseColor.g*2.6)*7.,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.008,.008),ic);`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(nrX.b,.55,sacl),.3,ic);')
 .replace('#include <normal_fragment_maps>',`if(sacl<.5&&ic<.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0),tT=q1p*s0.x+q0p*s1.x,bT=q1p*s0.y+q0p*s1.y;float dt_=max(dot(tT,tT),dot(bT,bT)),kk=dt_==0.?0.:inversesqrt(dt_);vec2 nx=(nrX.rg*2.-1.)*vec2(1.,-1.)*1.15*(1.-gozl);normal=normalize(tT*kk*nx.x+bT*kk*nx.y+normal*sqrt(max(.05,1.-dot(nx,nx))));}`)
 .replace('#include <emissivemap_fragment>','{float kn=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);totalEmissiveRadiance+=vec3(.05,.08,.14)*kn*(.35+.65*clamp(normal.y+.4,0.,1.))*(1.-ic);}')};M.customProgramCacheKey=()=>'insan';return M}
export const bedenG=ad=>GE[ad],bedenM=ad=>ML[ad];
export const OM={sisko:.045,kasap:.06};// geniş gövdede omuz payı (araclar/insan.mjs ile aynı)
export function beden(ad){const g=GE[ad],om=OM[ad]||0,b={},L=KM.map(n=>{const o=b[n]=new T.Bone();o.name=n;return o});for(const n of KM){const p=R0[n],a=ANNE[n];if(a){const q=R0[a];b[a].add(b[n]);b[n].position.set(p[0]-q[0]+(n=='ustL'?om:n=='ustR'?-om:0),p[1]-q[1],p[2]-q[2])}else b[n].position.set(...p)}
  const o=new T.SkinnedMesh(g,ML[ad]);o.add(b.kalca);o.updateMatrixWorld(true);o.bind(new T.Skeleton(L));o.frustumCulled=false;o.castShadow=o.receiveShadow=true;return{o,b}}
