// DRAW: oyun içi gösterge. Sahneyi 3d.js çizer; bu saydam tuval onun üstünde durur. Ölçü 426x240 birim.
const g=cv.getContext('2d');
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,Math.max(0,w),h,r);g.fill()};
const line=(P,w,c,a)=>{if(a!==undefined)g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.globalAlpha=1};
const vgr=(y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const GL={};// önbellekli yumuşak ışık ve duman
const glow=c=>GL[c]||(GL[c]=mk(96,96,q=>{const k=q.createRadialGradient(48,48,0,48,48,48);k.addColorStop(0,c);k.addColorStop(.35,c+'b0');k.addColorStop(.7,c+'3c');k.addColorStop(1,c+'00');q.fillStyle=k;q.fillRect(0,0,96,96)}));
const puff=(x,y,r,c,a)=>{g.globalAlpha=a;g.drawImage(glow(c),x-r,y-r,r*2,r*2);g.globalAlpha=1};
const sx=x=>(x-cx)*VZ,sy=y=>(y-cy)*VZ; // oyun -> gösterge
const look=ck=>{LK_.ck=ck},trainLook=tr=>{LK_.tr=tr},LK_={ck:SAVE.ck,tr:SAVE.tr},applyLook=()=>{LK_.ck=SAVE.ck;LK_.tr=SAVE.tr};
function drawGun(g,x,y,k,l,s=1){const c=window.D3&&D3.ikon('silah',k,l||glv(k));if(c)g.drawImage(c,x,y,c.width/c.height*14*s,14*s)}
function scene(){D3.giy(LK_.ck,LK_.tr);D3.sahne();for(const f of G.flt)txt(g,f.s,sx(f.x),sy(f.y),f.c,1,.5)}
const bar=(x,y,w,h,v,c)=>{h=Math.max(1.6,h*.5);rect(x,y,w,h,'rgba(10,6,14,.55)');rect(x,y,w*clamp(v,0,1),h,c)};
function hud(){const S=ST[G.stage];g.globalAlpha=.85;g.drawImage(glow('#0a070e'),-80,H-84,220,150);g.globalAlpha=.5;g.drawImage(glow('#0a070e'),-90,-50,260,130);g.drawImage(glow('#0a070e'),W-150,-50,240,130);g.globalAlpha=1;
  // can + basınç
  bar(8,8,84,6,G.hp/G.max,G.hp<30&&G.t%.4<.2?'#ff8a6a':'#b8282c');txt(g,'CAN '+Math.ceil(G.hp),10,16,'#e8dcc0');
  bar(8,28,84,4,G.press,G.press<.3?(G.t%.4<.2?'#ffd25a':'#c43a1c'):'#d8862c');txt(g,'BASINÇ',10,34,'#b0a48c');txt(g,'KÖMÜR '+G.coal,92,34,G.coal<4?'#ff6a4a':'#b0a48c',1,1);
  // yol
  const pw=150,px=W/2-pw/2;rect(px,12,pw,1,'#6c6678');for(let i=0;i<=4;i++)rect(px+i*pw/4-1,11,2,3,'#6c6678');const q=clamp(G.dist/S.len,0,1);rect(px+pw-3,7,6,8,'#d8a63c');if(SAVE.best[G.stage]>0&&SAVE.best[G.stage]<1)rect(px+SAVE.best[G.stage]*(pw-8),8,1,7,'#9ad0c0');rr(px+q*(pw-8)-5,8.4,10,4.6,1,'#ff7a3a');rect(px+q*(pw-8)+2,6.4,2,2.4,'#ff7a3a');
  txt(g,G.boss?'RAY KASABI':'İSTASYONA '+Math.max(0,(S.len-G.dist)/2000).toFixed(1).replace('.',',')+' KM',W/2,17,'#b0a48c',1,.5);
  if(G.boss)bar(W/2-80,28,160,5,G.boss.hp/G.boss.max,'#c4281c');
  txt(g,'YOLCU '+riders(),W-8,8,'#9ad0c0',1,1);txt(g,'HURDA +'+Math.floor(G.scrap),W-8,18,'#d8a63c',1,1);txt(g,'LEŞ '+G.kills,W-8,28,'#b0a48c',1,1);
  // tren şeması
  {const n=G.wagons.length;for(let i=0;i<n;i++){const w=G.wagons[i],x=W-24-i*17,y=42,cur=wagAt(P.x)==w;rect(x,y,14,3,cur?'#ffe9c4':'rgba(10,6,14,.5)');if(G.boss)rect(x,y+5,14*clamp(w.hp/100,0,1),1,'#c4281c');const c=G.zs.filter(z=>!z.lw&&z.x>w.x-GAP&&z.x<w.x+w.len&&z.st!='chase'&&z.st!='front').length;for(let k=0;k<Math.min(5,c);k++)rr(x+k*3,y+9,2,2,1,'#ff4a2a')}}
  // silah
  const d=GUNS[P.gun],m=P.g[P.gun];if(P.st=='turret'){txt(g,'TARET',10,H-26,'#e8dcc0');bar(10,H-13,70,5,P.tw.heat,P.tw.lock?'#ff3a1e':'#d8862c')}
  else{drawGun(g,7,H-39,P.gun,glv(P.gun),1.05);txt(g,d.n,50,H-34,'#e8dcc0');GK.forEach((k,i)=>{if(P.g[k])txt(g,i+1,10+i*8,H-47,k==P.gun?'#ffd25a':P.g[k].m+P.g[k].r>0?'#8a8296':'#7a2a22')});txt(g,P.rl>0?'DOLDURULUYOR':m.m+(m.r===Infinity?'':' / '+m.r),10,H-22,m.m?'#e8dcc0':'#ff6a4a',P.rl>0?1:2);if(P.rl>0)bar(10,H-10,70,3,1-P.rl/P.rlm,'#e8dcc0')}
  txt(g,'TNT '+P.tnt,W-8,H-16,P.tnt?'#ff8a5a':'#6c6678',1,1);
  if(P.st=='under'){const x=sx(P.x),y=sy(baseY(P.x)+24);bar(x-20,y,40,3,P.grip,P.grip<.35?'#ff3a1e':'#9ad0c0');txt(g,gapAt(P.x)>=0?'W: ÇIK':'ELLERİN',x,y+5,'#e8dcc0',1,.5)}
  // etkileşim
  if(P.st=='free'&&P.gr||P.st=='turret'){const it=G.it,x=clamp(sx(P.x),70,W-70);let y=sy(baseY(P.x)-(plvl()==1?P.h+40:ROOF+14));const l=plvl(),w=wagAt(P.x);if(it){txt(g,(it.h>5?'':'[E] ')+it.l,x,y,it.red?'#ff7a5a':'#ffd25a',1,.5);if(P.hold>0&&it.h<5)bar(x-20,y+10,40,3,P.hold/it.h,'#ffd25a');y-=10}
    if(P.st=='free'){if(!w&&l==0)txt(g,'[W] ÇATI  [S] ALT',x,y,'#ffe9c8',1,.5);else if(w&&Math.abs(P.x-hatch(w))<11)txt(g,l?'[S] İÇERİ':'[W] ÇATI',x,y,'#ffe9c8',1,.5)}}
  // yönler
  let a=0,b=0;for(const z of G.zs)if(!z.lw){if(z.x<cx)a++;else if(z.x>cx+W/VZ)b++}if(a){txt(g,'< '+a,8,H/2,'#ff6a4a')}if(b){txt(g,b+' >',W-8,H/2,'#ff6a4a',1,1)}
  if(G.boss&&G.boss.x<cx-20&&G.t%.5<.3)txt(g,'< KASAP',8,H/2-12,'#ff3a1e');
  if(G.tun&&G.tun.x>LL){const n=(G.tun.x-P.x)/G.v;if(P.h>28)txt(g,'TÜNEL '+n.toFixed(1),W/2,74,G.t%.3<.15?'#ff3a1e':'#ffd25a',2,.5)}
  if(G.ban){const t=G.ban,o=t.d-t.t,k=Math.min(1,o*6,t.t*4);if(k>.3){const w=Math.max(txtW(t.a,2),txtW(t.b))+24;g.globalAlpha=.72;{const h=t.b?34:22;g.save();g.translate(W/2,42+h/2);g.scale(w*1.05*k,h*1.15);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(8,7,12,1)');q.addColorStop(.45,'rgba(8,7,12,.72)');q.addColorStop(1,'rgba(8,7,12,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};g.globalAlpha=1;if(k>.9){txt(g,t.a,W/2,45,t.c,2,.5);if(t.b)txt(g,t.b,W/2,64,'#cfc4ac',1,.5)}}}
  if(G.hintT>0&&!(P.st=='turret'))txt(g,G.hint,W/2,H-16,'#e8dcc0',1,.5);
  if(G.flash>0){const q=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.58);q.addColorStop(0,'rgba(196,30,24,0)');q.addColorStop(1,'rgba(196,30,24,.8)');g.globalAlpha=clamp(G.flash*1.8,0,1);g.fillStyle=q;g.fillRect(0,0,W,H);g.globalAlpha=1}}
function bekle(){g.setTransform(SS,0,0,SS,0,0);g.clearRect(0,0,W,H);rect(0,0,W,H,'#07070b');txt(g,'KARA TREN',W/2,78,'#ffe9c8',6,.5);const D=window.D3;if(D&&D.hata){txt(g,'3D GÖRÜNTÜ AÇILAMADI. TARAYICIDA DONANIM HIZLANDIRMAYI AÇIP SAYFAYI YENİLE.',W/2,136,'#ff9a7a',1,.5);return}rect(W/2-70,138,140,1.6,'rgba(255,235,210,.18)');rect(W/2-70,138,140*(D?D.oran:0),1.6,'#ffb45e');txt(g,'YÜKLENİYOR',W/2,146,'#b0a48c',1,.5)}
