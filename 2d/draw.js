// DRAW: sahne, ışık, arayüz. Ölçü 426x240 birim, ekran çözünürlüğünde pürüzsüz çizilir.
const LM=mk(W,H),lg=LM.getContext('2d'),g=cv.getContext('2d');
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,Math.max(0,w),h,r);g.fill()};
const line=(P,w,c,a)=>{if(a!==undefined)g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.globalAlpha=1};
const vgr=(y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
let cx=0,cy=0;
const GL={};// önbellekli yumuşak ışık ve duman
const glow=c=>GL[c]||(GL[c]=mk(96,96,q=>{const k=q.createRadialGradient(48,48,0,48,48,48);k.addColorStop(0,c);k.addColorStop(.35,c+'b0');k.addColorStop(.7,c+'3c');k.addColorStop(1,c+'00');q.fillStyle=k;q.fillRect(0,0,96,96)}));
function light(x,y,r,c,a=1){x-=cx;y-=cy;if(x<-r||y<-r||x>W+r||y>H+r)return;r*=1.12;lg.globalAlpha=Math.min(1,a);lg.drawImage(glow(c),x-r,y-r,r*2,r*2);lg.globalAlpha=1}
const puff=(x,y,r,c,a)=>{g.globalAlpha=a;g.drawImage(glow(c),x-r,y-r,r*2,r*2);g.globalAlpha=1};
function shear(w,im,ox,oy,al=1){if(al<=.01)return;g.save();g.globalAlpha=al;const j=w.shk>0?R(-1,1):0;g.setTransform(SS,SS*w.s,0,SS,SS*(w.x-cx+j),SS*(wy(w,w.x)-cy));img(g,im,ox,oy);g.restore()}
function layer(im,p,y){const o=((G.dist+cx)*p%BGW+BGW)%BGW;img(g,im,-o,y);if(o>BGW-W)img(g,im,BGW-o-.3,y)}
function sky(S){img(g,BG.sky,0,0);const q=-cy*.12;
  for(let i=0;i<4;i++){const w=260,x=((i*173-G.t*(3+i)-(G.dist+cx)*.012)%(W+w)+W+w)%(W+w)-w/2;g.globalAlpha=.16;g.drawImage(glow(i%2?S.sky[2]:S.sky[1]),x-w/2,30+i*17,w,34);g.globalAlpha=1}
  layer(BG.far,.04,12+q*.6);rect(0,180+q*.6,W,100,mix(S.far,S.sky[3],.5));layer(BG.mid,.14,16+q);rect(0,185+q,W,90,mix(S.mid,S.sky[3],S.k=='orman'||S.k=='dag'?.1:.3));
  for(let i=0;i<3;i++){const x=((i*211-G.t*7-(G.dist+cx)*.2)%(W+400)+W+400)%(W+400)-200;g.globalAlpha=S.fog||S.k=='orman'?.34:.15;g.drawImage(glow(S.sky[3]),x-200,118+q+i*8,400,62);g.globalAlpha=1}
  for(let i=0;i<3;i++){g.globalAlpha=.28;g.drawImage(glow(S.sky[3]),-120+i*170,96+q,330,120);g.globalAlpha=1}
  layer(BG.near,.36,26-cy*.35);rect(0,195-cy*.35,W,90,S.near)}
/* ---------- arazi: yumuşak tepeler, çakıl, ot, ahşap köprü ---------- */
// yol kenarı: bölüme göre siluet nesneler (bir kez çizilir)
const FGC={};
function fgIm(k,v){const id=k+v;if(FGC[id])return FGC[id];return FGC[id]=sil(mk2(76,52,q=>{q.translate(38,50);const r=new Ras(0,0,q),C='#2a2630',h=n=>hash(v*7.3+n),L=(a,b,c,d,w)=>r.line(a,b,c,d,w,C),P=(p,o)=>r.poly(p,C,{sharp:1,ns:1,...o});
  if(k=='sehir'){if(v==0){P([[-30,2],[-29,-7],[-22,-9],[-14,-17],[4,-18],[13,-9],[27,-7],[29,2]]);q.globalCompositeOperation='destination-out';for(const p of[[[-17,-10],[-12,-15.4],[-5,-15.8],[-5,-9.6]],[[-2.6,-9.6],[-2.6,-15.9],[3,-15.8],[8.6,-9.4]]]){q.beginPath();p.forEach((e,i)=>i?q.lineTo(...e):q.moveTo(...e));q.fill()}q.globalCompositeOperation='source-over';r.dot(-18,1,5,C);r.dot(17,2,5,C)}
    else if(v==1){L(0,2,1,-40,1.8);q.strokeStyle=C;q.lineWidth=1.4;q.beginPath();q.moveTo(1,-40);q.quadraticCurveTo(2,-47,12,-45);q.stroke();P([[9,-46],[17,-44],[16,-41.6],[9,-43]]);P([[-5,2],[-3,-3],[4,-3],[6,2]])}
    else if(v==2){for(let i=0;i<7;i++){const x=-32+i*10,t=h(i)*3-1.5;L(x,2,x+t,-12-h(i+3)*4,1.7)}L(-34,-9,30,-7,.8);L(-34,-4,10,-4,.8);L(12,-5,28,1,.8)}
    else{for(const[x,y]of[[-9,-3],[2,-3],[12,-3],[-3,-10],[8,-10],[3,-17]]){r.ell(x,y,6.4,4,C,{ns:1})}}}
  if(k=='orman'){if(v==0){P([[-9,2],[-6,-6],[-7,-15],[-3,-12],[0,-18],[2,-12],[6,-16],[6,-6],[10,2]])}else if(v==1){r.cap(-28,-3,5,22,-5,4,C,{ns:1,st:1});L(6,-7,12,-16,2);L(-12,-6,-17,-13,1.6);r.ell(23,-5,2.6,4.4,C,{ns:1})}
    else for(let i=0;i<13;i++){const x=-24+i*4,a=(i-6)*.17+h(i)*.2,l=12+h(i+2)*13;q.fillStyle=C;q.beginPath();q.moveTo(x-1.4,2);q.quadraticCurveTo(x+a*4,-l*.7,x+a*l*1.3,-l*.72);q.quadraticCurveTo(x+a*5+2,-l*.5,x+1.8,2);q.fill()}}
  if(k=='dag'){if(v<2)P(v?[[-26,2],[-22,-9],[-12,-20],[-4,-18],[2,-26],[11,-15],[18,-13],[27,2]]:[[-20,2],[-16,-8],[-5,-12],[3,-9],[12,-13],[21,2]]);else for(let i=0;i<8;i++){const x=-32+i*9;L(x,2,x+h(i)*3,-17,2);if(i<7)for(const y of[-5,-12])L(x,y,x+9,y+h(i+y)*2-1,1.4)}}
  if(k=='batak'){if(v==0){for(let i=0;i<18;i++){const x=-28+i*3.3,l=12+h(i)*22,t=(h(i+4)-.4)*8;q.strokeStyle=C;q.lineWidth=.8;q.beginPath();q.moveTo(x,2);q.quadraticCurveTo(x,-l*.6,x+t,-l);q.stroke();if(h(i+9)>.45)r.cap(x+t*.86,-l*.86,1.1,x+t,-l-1,1.1,C,{ns:1})}}
    else if(v==1)for(const[x,t,s]of[[-20,-.14,1],[1,.1,1.25],[21,.28,.85]]){q.save();q.translate(x,2);q.rotate(t);q.scale(s,s);r.box(-1.3,-19,2.6,20,C,.3);r.box(-6,-15,12,2.6,C,.3);q.restore()}
    else{q.strokeStyle=C;q.lineCap='round';const B=(x,y,a,l,w,n)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke();if(n)for(const e of[-.6,.45])B(X,Y,a+e+h(n+l)*.4-.2,l*.68,w*.6,n-1)};B(0,2,-1.75,15,3.6,4)}}
  if(k=='liman'){if(v==0){for(const x of[-17,-5,7]){r.box(x,-14,11,16,C,1.4);L(x-.4,-9,x+11.4,-9,1);L(x-.4,-4,x+11.4,-4,1)}r.cap(-9,-18,5,3,-18,5,C,{ns:1,st:1})}else if(v==1){r.box(-31,-19,62,21,C,.8);for(let i=0;i<14;i++)r.line(-28+i*4.4,-17,-28+i*4.4,0,.9,'#0a080c')}
    else{for(const x of[-22,16]){P([[x-4,2],[x-3,-10],[x-5,-13],[x+5,-13],[x+3,-10],[x+4,2]])}q.strokeStyle=C;q.lineWidth=1.6;q.beginPath();q.moveTo(-20,-9);q.quadraticCurveTo(-3,3,15,-9);q.stroke()}}
  }),.72,.5,'#ffd9a2',.8)}
function ground(S){const off=G.dist+cx,ST_=6,x0=Math.floor(off/ST_)*ST_-off-ST_,P1=[],P2=[];for(let x=x0;x<W+ST_*2;x+=ST_){const y=railAt(x+cx)-cy,d=depX(x+cx),q=(x+off)/14;P1.push([x,y+8.4+vno(q,1)*4+d,y,d]);P2.push([x,y+30+vno(q*.6,9)*11+d*.9])}
  const fillP=(P,c)=>{g.fillStyle=c;g.beginPath();sm(g,P);g.lineTo(W+12,H+40);g.lineTo(-12,H+40);g.closePath();g.fill()},mY=P1[P1.length>>1][1];
  fillP(P1,vgr(mY-6,mY+46,mix(S.gr[0],S.sky[2],.3),mix(S.gr[0],S.sky[2],.12),S.gr[1]));
  // toprak lekeleri ve taşlar
  for(let q=Math.floor(off/9)*9;q<off+W+9;q+=9){const n=hash(q),x=q-off+n*8,y=railAt(x+cx)-cy+15+hash(q+2)*18+depX(x+cx);if(n<.55){g.fillStyle=n<.3?mix(S.gr[1],S.gr[2],.7):mix(S.gr[1],S.gr[0],.45);g.beginPath();g.ellipse(x,y,2+n*9,1+n*1.6,0,0,TAU);g.fill()}}
  // çakıl yatağı ve köprü
  let run=[];const flush=()=>{if(run.length>1){g.fillStyle=vgr(run[0][2],run[0][2]+12,'#2c2730','#141117');g.beginPath();run.forEach((p,i)=>i?g.lineTo(p[0],p[2]+.8):g.moveTo(p[0],p[2]+.8));for(let i=run.length-1;i>=0;i--)g.lineTo(run[i][0]+(i==0?-5:i==run.length-1?5:0),run[i][2]+10.6);g.fill()}run=[]};for(const p of P1){if(p[3]<4)run.push(p);else flush()}flush();
  for(const[k,c]of[[0,'#3c3640'],[1,'#1c1920'],[2,'#5c5158']]){g.fillStyle=c;g.beginPath();for(let q=Math.floor(off/3)*3;q<off+W+3;q+=3){const n=hash(q*1.3);if((n*37|0)%3!=k)continue;const x=q-off+n*3;if(depX(x+cx)>=4)continue;const y=railAt(x+cx)-cy+2.6+hash(q+5)*7.4,r=.5+hash(q+9)*.75;g.moveTo(x+r,y);g.ellipse(x,y,r,r*.7,0,0,TAU)}g.fill()}
  {const W1='#231b1c',W2='#100c0f';for(let q=Math.floor(off/26)*26-26;q<off+W+26;q+=26){const x=q-off,x2=x+26,d=depX(x+cx),d2=depX(x2+cx);if(d<4&&d2<4)continue;const y=railAt(x+cx)-cy,y2=railAt(x2+cx)-cy,D0=Math.max(d,2)+11,D1=Math.max(d2,2)+11;
      for(let k=0;k*30<Math.max(d,d2);k++){const a=Math.min(D0,8+k*30),b=Math.min(D1,8+k*30+30),e=Math.min(D0,8+k*30+30),f=Math.min(D1,8+k*30);line([[x,y+a],[x2,y2+b]],1.5,'#1a1417');line([[x,y+e],[x2,y2+f]],1.5,'#1a1417');line([[x,y+a],[x2,y2+f]],1.8,'#211a1c')}
      line([[x,y+6],[x,y+D0]],3.8,W2);line([[x-.3,y+6],[x-.3,y+D0]],2.6,W1);line([[x-1,y+7],[x-1,y+D0-1]],.5,'#a8794e',.7);line([[x,y+4.8],[x2,y2+4.8]],4.4,W2);line([[x,y+4.4],[x2,y2+4.4]],3.2,W1);line([[x,y+3.2],[x2,y2+3.2]],.6,'#a8794e',.7)}}
  // üst kenar ve ot
  g.strokeStyle=S.k=='dag'?'#dfe8f6':mix(S.gr[0],'#fff0c8',.14);g.lineWidth=S.k=='dag'?2.6:1.1;g.lineCap='round';g.beginPath();let on=0;for(const p of P1){if(p[3]<4&&S.k!='dag'){on=0;continue}on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}g.stroke();
  if(S.k!='dag')for(const k of[0,1]){g.strokeStyle=k?S.gr[0]:mix(S.gr[0],S.gr[2],.55);g.lineWidth=.9;g.beginPath();for(let q=Math.floor(off/2.4)*2.4;q<off+W+4;q+=2.4){const i=Math.round(q/2.4),n=hash(i*1.1);if((i&1)!=k||vno(q/26,3)<.42&&n<.86)continue;const x=q-off,d=depX(x+cx),y=railAt(x+cx)-cy+10.6+d+hash(i+4)*3,h=(2+n*6)*(.5+vno(q/26,3)),l=(hash(i+7)-.6)*h*.7+Math.sin(G.t*4+q*.05)*.7;g.moveTo(x,y);g.quadraticCurveTo(x+l*.2,y-h*.6,x+l,y-h)}g.stroke()}
  for(let i=0;i<3;i++){const x=((i*230-off*.9)%690+690)%690-230;g.globalAlpha=.3;g.drawImage(glow(S.sky[2]),x,mY+4,320,44);g.globalAlpha=1}
  {const p=92,s=Math.floor(off/p);for(let i=s-1;i<=s+Math.ceil(W/p)+1;i++){const n=hash(i*3.71);if(n<.3)continue;const wx=i*p+hash(i*1.9)*40,x=wx-off,nv=S.k=='sehir'?4:3,im=fgIm(S.k,Math.floor(hash(i*5.3)*nv)%nv),q=(x+off)/14,y=railAt(x+cx)-cy+34+vno(q*.6,9)*11+depX(x+cx)*.9,f=hash(i*8.1)>.5?1:-1,z=.85+n*.35;if(x<-60||x>W+60)continue;g.save();g.translate(x,y);g.scale(f*z,z);img(g,im,-38,-50);g.restore()}}
  fillP(P2,vgr(mY+22,mY+60,S.gr[1],S.gr[2]));g.save();g.translate(0,.2);g.strokeStyle='#ffd9a2';g.globalAlpha=.32;g.lineWidth=.55;g.beginPath();sm(g,P2);g.stroke();g.restore();
  g.strokeStyle=S.gr[1];g.lineWidth=.9;g.lineCap='round';g.beginPath();for(let q=Math.floor(off/3)*3;q<off+W+4;q+=3){const i=Math.round(q/3),u=vno(q/34,21);if(u<.4)continue;const x=q-off,y=railAt(x+cx)-cy+31+vno(q/14*.6,9)*11+depX(x+cx)*.9,h=(3+hash(i)*8)*u,l=(hash(i+3)-.5)*h*.8+Math.sin(G.t*3+q*.04);g.moveTo(x,y);g.quadraticCurveTo(x+l*.2,y-h*.6,x+l,y-h)}g.stroke();
  // traversler ve ray
  g.fillStyle='#1d1410';g.beginPath();const T=[];for(let q=Math.floor(off/11)*11;q<off+W+11;q+=11){const x=q-off,y=railAt(x+cx)-cy;T.push([x,y]);g.roundRect(x-.4,y-.2,7,3.8,.8)}g.fill();g.fillStyle='#352a26';g.beginPath();for(const[x,y]of T)g.roundRect(x,y+.1,6.2,2.7,.6);g.fill();g.fillStyle='rgba(255,214,160,.32)';g.beginPath();for(const[x,y]of T)g.rect(x+.5,y+.3,5.2,.5);g.fill();
  const rl=o=>P1.map(p=>[p[0],p[2]+o]);line(rl(-.2),2.4,'#17151b');line(rl(-.3),1.6,'#2c2a33');line(rl(-.9),.55,'#ffe6be');
  for(const b of G.bumps){const x=b.w-G.dist-cx,y=railAt(x+cx)-cy;puff(x,y-4,13,'#ff5a1e',.8);line([[x-5,y-1],[x-1,y-4.4],[x+2,y-2],[x+5,y-3.6]],2.2,'#ff8a3a');line([[x-4,y-1.4],[x-1,y-4],[x+2,y-2.2]],.8,'#fff0b0')}}
function poles(){const p=230,off=G.dist+cx,s=Math.floor(off/p)*p;for(let q=s-p;q<off+W+p;q+=p){const x=q-G.dist;if(inTun(x))continue;const X=x-cx,y=railAt(x)-cy-8,C='#15121a',y2=railAt(x+p)-cy-8;line([[X+1.5,y+4],[X+1.2,y-92]],2.8,C);line([[X-9,y-87],[X+12,y-87]],1.8,C);line([[X-6,y-86],[X+1,y-78],[X+9,y-86]],.9,C);for(const e of[-8,10])line([[X+e,y-88],[X+e,y-91]],1.6,'#5a5566');
    g.strokeStyle='#0f0d13';g.lineWidth=.6;for(const e of[-8,10]){g.beginPath();g.moveTo(X+e,y-91);g.quadraticCurveTo(X+p/2+e,(y+y2)/2-69,X+p+e,y2-91);g.stroke()}
    if(hash(q/p)>.72){rr(X+3,y-60,8,10,1.5,'#23202a');puff(X+7,y-56,12,'#ff3a1e',.6);g.fillStyle='#ff7a5a';g.beginPath();g.arc(X+7,y-56,2,0,TAU);g.fill()}}}
function oppTrain(){const o=G.opp;if(!o)return;for(let i=0;i<o.n;i++){const x=o.x+i*168,y=railAt(x+70)-34-cy,X=x-cx;if(X>W||X<-170)continue;rr(X,y-40,156,47,3,vgr(y-40,y+7,i?'#3a2c3c':'#2c2a34','#17131b'));rr(X-2,y-43,160,4,2,'#403646');rr(X,y+6,156,5,1,'#0f0d13');
    if(i)for(let k=0;k<6;k++){const l=hash(k+i)>.4;rr(X+9+k*24,y-32,16,14,2,l?'#b03a22':'#2a1418');if(l){puff(X+17+k*24,y-25,14,'#e05a2a',.35);g.fillStyle='#160a10';g.beginPath();g.ellipse(X+17+k*24,y-23,2.4,3,0,0,TAU);g.ellipse(X+17+k*24,y-17,4,4,0,Math.PI,0);g.fill()}}else{puff(X,y-18,16,'#ffe7a0',.8);rr(X-3,y-22,5,8,2,'#fff2c8');rr(X+20,y-54,10,14,2,'#1c1a22')}
    for(let k=0;k<5;k++){g.fillStyle='#0f0d13';g.beginPath();g.arc(X+20+k*28,y+13,6,0,TAU);g.fill()}}}
function wheels(w){const xs=w.t=='loko'?[8,24,76,94,112,130]:[14,30,WL-45,WL-29],A=(G.dist+w.x)/7.4;for(const q of xs){const X=w.x+q+7.3;g.save();g.translate(X-cx,railAt(X)-7.9-cy);g.rotate(A);img(g,WHEEL,-8.5,-8.5);g.restore()}
  if(w.t=='loko'){const a=A,x=w.x+83-cx,y=railAt(w.x+83)-8-cy,X=x+Math.cos(a)*4,Y=y+Math.sin(a)*4;for(const[c,z]of[['#0c0a10',3],['#8d92a2',2],['#e0e4ee',.5]])line([[X,Y-(z<1?.5:0)],[X+54,Y-(z<1?.5:0)]],z,c);for(const e of[0,18,36,54]){g.fillStyle='#0c0a10';g.beginPath();g.arc(X+e,Y,2.2,0,TAU);g.fill();g.fillStyle='#d0a24c';g.beginPath();g.arc(X+e,Y,1.5,0,TAU);g.fill()}}}
function inside(w){shear(w,INT[w.t],0,-46);if(w.t=='yolcu')for(let i=0;i<w.n;i++){const x=w.x+13+(i%6)*23+(i>5?9:0);img(g,SPR.npc[(w.npc[i%6]+i)%5][0],x-20-cx,wy(w,x)-36-(i>5?0:3)-cy+Math.sin(G.t*2+i*1.7)*.35)}
  if(w.t=='loko')puff(w.x+56.5-cx,wy(w,w.x+56)-16-cy,13+Math.sin(G.t*23)*1.5,'#ffb03c',.7)}
let BRK=null;const brick=()=>BRK||(BRK=mk2(160,72,q=>{q.fillStyle='#121017';q.fillRect(0,0,160,72);for(let y=0;y<8;y++)for(let x=-1;x<8;x++){const n=hash(x+(x==-1?8:0)+y*9.1),X=x*20+(y&1)*10;q.fillStyle=mix('#25222d','#3a3340',n);q.beginPath();q.roundRect(X+.5,y*9+.5,19,8,1.4);q.fill();q.fillStyle='rgba(255,240,220,.05)';q.fillRect(X+1.5,y*9+1,17,1)}},3));
function tunBack(){const T=G.tun;if(!T)return;const a=Math.max(0,T.x-cx),b=Math.min(W,T.x+T.len-cx);if(b<=a)return;g.save();g.beginPath();g.rect(a,0,b-a,H);g.clip();const o=G.dist+cx,ox=((o%160)+160)%160,oy=((cy%72)+72)%72;for(let y=-oy;y<H;y+=72)for(let x=-ox;x<W;x+=160)img(g,brick(),x,y);rect(a,0,b-a,H,vgr(0,H,'rgba(6,4,10,.6)','rgba(6,4,10,.05)','rgba(6,4,10,.5)'));g.restore();
  const s=Math.floor(o/170)*170;for(let q=s;q<o+W+20;q+=170){const x=q-G.dist;if(inTun(x)&&x-cx<b-6){puff(x+3-cx,railAt(x)-84-cy,16,'#ffb45a',.7);rr(x-cx,railAt(x)-86-cy,6,4,1.6,'#ffe2b0')}}}
function tunFront(){const T=G.tun;if(!T)return;const a=Math.max(-30,T.x-cx),b=Math.min(W+30,T.x+T.len-cx);if(b<=a)return;const o=G.dist+cx,P_=[];for(let q=Math.floor((a+o)/7)*7;q<=b+o+7;q+=7){const x=clamp(q-o,a,b);P_.push([x,railAt(x+cx)-cy-78-hash(q)*7])}g.fillStyle='#0c0a10';g.beginPath();sm(g,P_);g.lineTo(b,-20);g.lineTo(a,-20);g.fill();g.strokeStyle='#3c3547';g.lineWidth=1.4;g.beginPath();sm(g,P_);g.stroke();
  for(const e of[T.x,T.x+T.len]){const x=e-cx;if(x>-40&&x<W+40){const y=railAt(e)-cy;rr(x-9,-20,18,Math.max(0,y-60),2,'#3a3543');for(let k=0;k<3;k++)rr(x-11,y-102+k*8,22,7.4,1.6,vgr(y-102+k*8,y-94+k*8,'#77708a','#3d3748'))}}}
function weather(S){if(S.rain){g.strokeStyle='#b4cbe2';g.lineCap='round';for(const k of[0,1]){g.globalAlpha=k?.34:.2;g.lineWidth=k?.7:.45;g.beginPath();for(let i=k;i<110;i+=2){const t=G.t*(320+i%5*40)+i*77,x=((i*53-t*.75-G.cam.x*.5)%W+W)%W,y=t%(H+20)-10;if(inTun(x+cx))continue;g.moveTo(x,y);g.lineTo(x-(k?5:3),y+(k?9:6))}g.stroke()}g.globalAlpha=1}
  if(S.snow){g.fillStyle='#f2f6ff';for(const k of[0,1,2]){g.globalAlpha=.4+k*.2;g.beginPath();for(let i=k;i<120;i+=3){const t=G.t*(50+i%7*14)+i*77,x=((i*53-G.t*(130+i%5*30)-G.cam.x*.7)%W+W)%W,y=(t+Math.sin(G.t*2+i)*4)%H,r=.4+k*.4;if(inTun(x+cx))continue;g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}g.fill()}g.globalAlpha=1}
  if(!S.rain&&!S.snow)for(let i=0;i<24;i++){const x=((i*53-G.t*(90+i*3)-G.cam.x*.8)%W+W)%W,y=(i*37+Math.sin(G.t+i)*14+H)%H;puff(x,y,2+i%3,S.k=='sehir'?'#ff9a4a':'#c8d07a',.5)}}
let VIG=null,GRN=null;
function finish(){return;if(!VIG){VIG=mk(W,H,q=>{const k=q.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,W*.62);k.addColorStop(0,'rgba(6,3,10,0)');k.addColorStop(1,'rgba(6,3,10,.5)');q.fillStyle=k;q.fillRect(0,0,W,H)});
    GRN=mk(256,256,q=>{const d=q.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random();d.data[i]=d.data[i+1]=d.data[i+2]=v>.5?255:0;d.data[i+3]=Math.abs(v-.5)*34}q.putImageData(d,0,0)})}
  img(g,VIG,0,0);const n=Math.floor(G.t*12),s=128,ox=hash(n)*s,oy=hash(n+.5)*s;for(let y=-oy;y<H;y+=s)for(let x=-ox;x<W;x+=s)g.drawImage(GRN,x,y,s,s)}
// parçacık: duman yumuşak bulut, kan ve kıvılcım hızla uzayan damla
function parts(em){for(const p of G.par){if(!!p.e!=em)continue;const x=p.x-cx,y=p.y-cy;if(x<-30||x>W+30||y<-30||y>H+30)continue;
    if(p.halo){g.strokeStyle=p.c;g.lineWidth=1.6;g.globalAlpha=clamp(p.t*3,0,1);g.beginPath();g.arc(x,y,p.z,0,TAU);g.stroke();g.globalAlpha=1}
    else if(p.ring){puff(x,y,p.z*1.15,'#ff9a3a',.7);puff(x,y,p.z*.6,'#ffe9b0',.8)}
    else if(p.gr&&!em)puff(x,y,p.z*1.5+1,p.c,clamp(p.t*.55,0,.75));
    else if(em){const k=Math.hypot(p.vx,p.vy);if(p.z>2.4||p.gr){puff(x,y,p.z*1.5,p.c,clamp(p.t*3,0,.9))}else line([[x,y],[x-p.vx*.022,y-p.vy*.022]],Math.max(.7,p.z*.7),p.c,clamp(p.t*4,0,1))}
    else{if(p.q===undefined){p.q=Math.random();p.k=mix(p.c,'#1a0508',.18+p.q*.4)}const u=p.q*p.q*p.q,k=.012+.03*(1-u);line([[x,y],[x-p.vx*k,y-p.vy*k]],p.z*(.28+u*.75),p.k,clamp(p.t*5,0,1))}}g.globalAlpha=1}
const EYE={tukuren:'#c8ff5a',ciglikci:'#ff2a4a',kosucu:'#ffd23c',sisko:'#d6ff4a',ziplayan:'#6af0ff',surungen:'#ffa04a'};
function scene(){const S=ST[G.stage];const sh=G.shake;cx=G.cam.x+(vno(G.t*22,1)-.5)*sh*1.4;cy=G.cam.y+(vno(G.t*22,7)-.5)*sh*1.4;
  sky(S);poles();oppTrain();ground(S);tunBack();
  if(G.tun){const a=Math.max(0,G.tun.x-cx),b=Math.min(W,G.tun.x+G.tun.len-cx);if(b>a){const P_=[];for(let x=a;x<b+8;x+=8)P_.push([Math.min(x,b),railAt(Math.min(x,b)+cx)-cy]);g.fillStyle='#17141c';g.beginPath();P_.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.lineTo(b,H+5);g.lineTo(a,H+5);g.fill();line(P_.map(p=>[p[0],p[1]-.3]),1.8,'#5b5d6b');line(P_.map(p=>[p[0],p[1]-.9]),.6,'#dfe6f2')}}
  const all=[...G.wagons,...G.loose.flatMap(q=>q.ws),...(G.stray?[G.stray]:[])].filter(w=>w.x-cx<W+10&&w.x+w.len-cx>-10);
  const chain=(a,b)=>{const X0=b.x+b.len-cx,y0=wy(b,b.x+b.len)-cy,y1=wy(a,a.x)-cy,r=new Ras(0,0,g),X1=X0+GAP,m=(y0+y1)/2;r.cap(X0-2,y0+6.4,1.4,X1+2,y1+6.4,1.4,'#33303a',{w:1,st:1});r.poly([[X0+8,m+3.4],[X0+16,m+3.4],[X0+17,m+9],[X0+7,m+9]],'#4a3c28',{sharp:1,w:1});r.poly([[X0-2,y0],[X1+2,y1],[X1+2,y1+2.8],[X0-2,y0+2.8]],'#34313c',{sharp:1,w:1});for(let i=1;i<6;i++)r.line(X0+i*4,lerp(y0,y1,i/6)+.5,X0+i*4,lerp(y0,y1,i/6)+2.4,.5,'#17151b',.7)};
  for(let i=0;i<G.wagons.length-1;i++)chain(G.wagons[i],G.wagons[i+1]);
  station();drawLow();
  for(const w of all)wheels(w);
  if(P.st=='under'&&G.state=='play')drawP();
  for(const w of all)inside(w);
  const isIn=z=>z.h<28&&(z.lw||wagAt(z.x))&&z.st!='side'&&z.st!='chase'&&z.st!='front';
  drawGore(1);for(const z of G.zs)if(isIn(z))drawZ(z);
  const pin=P.h<28&&P.st!='under'&&G.state!='menu';if(pin&&P.st!='climb')drawP();
  for(const w of all){const op=G.wagons.includes(w)?w.open:0;shear(w,EXT[w.t],-4,-54,1-op*.94);if(op>.05){g.save();g.beginPath();g.setTransform(SS,SS*w.s,0,SS,SS*(w.x-cx),SS*(wy(w,w.x)-cy));g.rect(-4,-54,w.len+8,11);g.rect(-4,-1,w.len+8,30);if(w.t=='loko')g.rect(CAB,-54,100,90);g.clip();img(g,EXT[w.t],-4,-54);g.restore()}if(w.t=='silah')turret(w)}
  drawProps();drawGore(0);for(const z of G.zs)if(!isIn(z))drawZ(z);
  if(G.boss){const b=G.boss,y=railAt(b.x),im=(b.fl>0?BOSSW:BOSS)[Math.floor(b.an*(b.st=='smash'?15:27))%BOSS.length];g.save();if(b.st=='die'){g.translate(hf(b.x-cx),hf(y-cy-10));g.rotate(-Math.min(1.5,(2.4-b.t)*2));img(g,im,-38,-70)}else img(g,im,hf(b.x-38-cx+(b.st=='smash'&&b.t<.2?9:0)),hf(y-80-cy));g.restore()}
  if((!pin||P.st=='climb')&&P.st!='under'&&G.state!='menu')drawP();
  for(const c of G.corp){if(c.door){g.save();g.translate(hf(c.x-cx),hf(c.y-cy));g.rotate(c.r);img(g,DOOR,-7,-14);g.restore();continue}const s=zspr(c.z).walk.r;g.save();g.translate(hf(c.x-cx),hf(c.y-cy));g.rotate(c.r);g.scale(c.f>0?1:-1,1);img(g,s[2],-20,-23);g.restore()}
  for(const t of G.tnt){g.save();g.translate(t.x-cx,t.y-cy);g.rotate(t.r);const r=new Ras(0,0,g);for(const e of[-1.7,0,1.7])r.cap(e,-2.6,1.1,e,3.4,1.1,'#d0323a',{w:.8});r.line(-2.8,.4,2.8,.4,1,'#2a1a12');r.line(0,-3.6,1.4,-6,.5,'#e8dcc0');puff(1.4,-6,4,'#ffb43c',.9);g.restore()}
  for(const p of G.pud){const y=baseY(p.x)-p.h-cy,q=Math.min(1,p.t),x=p.x-cx;for(const[c,w,h,o]of[['#33500f',9.6,2.2,0],['#7aac2e',8.8,1.7,-.2],['#d4ff6a',5,.6,-.8]]){g.fillStyle=c;g.beginPath();g.ellipse(x,y-.6+o,w*q,h,0,0,TAU);g.fill()}for(let i=0;i<3;i++){const u=(G.t*1.3+i*.37)%1;g.globalAlpha=1-u;g.fillStyle='#d4ff6a';g.beginPath();g.arc(x+(hash(i+p.x)-.5)*12*q,y-1.5-u*5,.4+u*.7,0,TAU);g.fill()}g.globalAlpha=1}
  parts(false);
  tunFront();weather(S);
  // yakın plan otları: araziyle birlikte iner çıkar
  {const p=300,o=(G.dist+cx)*1.45,q0=Math.floor(o/p)*p;g.fillStyle='#09070c';for(let q=q0-p;q<o+W+p;q+=p){const n=hash(q/p+5);if(n<.4)continue;const x=q-o+n*150,y=H+6-clamp(cy+60,-30,30)*.3;g.beginPath();for(let k=0;k<26;k++){const e=1-Math.abs(k-13)/13,h=(5+hash(k*3.7+q)*17)*e+2,l=(hash(k+q*.3)-.5)*h*.7+Math.sin(G.t*3+k)*1.2,X=x+k*2.2;g.moveTo(X-1,y);g.quadraticCurveTo(X-.6+l*.2,y-h*.6,X+l,y-h);g.quadraticCurveTo(X+1+l*.3,y-h*.5,X+1.2,y)}g.fill()}}
  // ışık haritası
  lg.globalCompositeOperation='source-over';lg.globalAlpha=1;lg.fillStyle='#ffffff';lg.fillRect(0,0,W,H);
  if(S.rain&&hash(Math.floor(G.t*9))>.985){lg.fillStyle='#d8e4ff';lg.fillRect(0,0,W,H)}
  if(G.tun){const a=Math.max(0,G.tun.x-cx),b=Math.min(W,G.tun.x+G.tun.len-cx);if(b>a){lg.fillStyle='#3a3548';lg.fillRect(a,0,b-a,H)}}
  lg.globalCompositeOperation='lighter';if(G.stn)for(let i=0;i<5;i++){const x=G.stn-G.dist-520+i*130;light(x,railAt(x)-76,54,'#b07a38')}
  for(const w of all){const y=q=>wy(w,w.x+q);if(w.t=='loko'){light(w.x+30,y(30)-24,52,'#8a5a2c',.9);light(w.x+54,y(54)-16,34+Math.sin(G.t*19)*2,'#c4581c',.9);
      const hx0=w.x+LL,hy=y(LL)-21;lg.fillStyle='#a08a54';for(let i=0;i<4;i++){lg.globalAlpha=.24;lg.beginPath();lg.moveTo(hx0-cx,hy-cy-3);lg.lineTo(hx0+260-i*20-cx,hy-cy-50+i*11);lg.lineTo(hx0+260-i*20-cx,hy-cy+64-i*11);lg.lineTo(hx0-cx,hy-cy+4);lg.fill()}lg.globalAlpha=1;light(hx0,hy,26,'#c0a870');light(w.x+124,y(124)-50,26,'#7a3a18',.5+G.press*.5)}
    else for(const q of w.t=='silah'?[36,90]:w.t=='revir'?[48,86]:w.t=='yolcu'?[41,109]:[75]){const fl=hash(Math.floor(G.t*12)+w.len+q)>.96?.4:1;light(w.x+q,y(q)-28,58,w.t=='revir'?'#86a090':'#94683a',.95*fl)}}
  if(G.tun){const s=Math.floor((G.dist+cx)/170)*170;for(let q=s;q<G.dist+cx+W+90;q+=170){const x=q-G.dist;if(inTun(x))light(x+3,railAt(x)-80,44,'#a0622c')}}
  if(G.opp)for(let i=0;i<3;i++)light(G.opp.x-10-i*24,railAt(G.opp.x)-46,46,'#c0a870',.5);
  if(G.state!='menu'){light(P.x,baseY(P.x)-P.h-14,46,'#5a5244',1);for(const z of G.zs)light(z.x,zy(z)-z.h-14,26,'#3a3a44',.8)};
  if(P.mz>0)light(P.x+Math.cos(P.aim)*20,baseY(P.x)-P.h-19+Math.sin(P.aim)*20,60,'#d8a050');
  for(const w of G.wagons)if(w.mz>0)light(w.x+112,wy(w,w.x)-60,74,'#d8a050');
  for(const b of G.bul)if(b.fl&&b.t<.3)light(b.x,b.y,20,'#a0521c',.5);for(const a of G.arc)light(a.b[0],a.b[1],38,'#3a8ab0',.9);for(const a of G.acid)light(a.x,a.y,16,'#5a8a2a',.8);for(const p of G.pud)light(p.x,baseY(p.x)-p.h,16,'#4a7a22',.7);
  for(const p of G.par)if(p.e&&!p.halo)light(p.x,p.y,p.ring?p.z*2.2:p.z>2?20:10,p.ring?'#ffd890':'#a0521c',.8);
  if(G.boss)light(G.boss.x+8,railAt(G.boss.x)-50,50,'#7a2a1c');
  g.globalCompositeOperation='multiply';img(g,LM,0,0);g.globalCompositeOperation='source-over';
  // sıcak cam ışığı ve far
  g.globalCompositeOperation='lighter';for(const w of all){const o=1-w.open,y=q=>wy(w,w.x+q)-cy,X=w.x-cx;if(o>.05){const L_=w.t=='yolcu'?[18,41,64,87,110,133]:w.t=='revir'?[19,43,106,130]:w.t=='silah'?[16,74,132]:w.t=='komur'?[43,107]:w.t=='yuk'?[22,128]:[18,44];for(const q of L_)puff(X+q,y(q)-30,w.t=='yolcu'||w.t=='revir'?17:14,'#d8762c',.3*o)}
    if(w.t=='loko'){const x=X+LL,Y=y(LL)-21;const q=g.createLinearGradient(x,0,x+230,0);q.addColorStop(0,'rgba(255,220,150,.15)');q.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=q;for(const k of[.45,.7,.9,1]){g.beginPath();g.moveTo(x,Y-3);g.lineTo(x+230,Y+11-41*k);g.lineTo(x+230,Y+11+41*k);g.lineTo(x,Y+4);g.fill()};puff(x,Y,20,'#ffe2a8',.8)}}
  if(P.mz>0&&G.state=='play')puff(P.x+Math.cos(P.aim)*22-cx,baseY(P.x)-P.h-20+Math.sin(P.aim)*20-cy,44,'#ff9a3a',.35);g.globalCompositeOperation='source-over';
  // ışıyanlar
  g.globalCompositeOperation='lighter';parts(true);
  for(const b of G.bul)if(b.fl){const k=1-b.t/.42;if(Math.hypot(b.x-b.ox,b.y-b.oy)<b.skip)continue;const x=b.x-cx,y=b.y-cy-k*3,s=3+k*9,bl=glv('alev')>5;puff(x,y,s*1.3,bl?(k<.5?'#4aa8ff':'#2a3a9a'):k<.35?'#ffb43c':k<.7?'#ff6a1e':'#8a2a1c',.75*(1-k*.6));if(k<.55)puff(x,y,s*.6,bl?'#e0ffff':'#fff0b0',.9*(1-k))}
  g.globalCompositeOperation='source-over';
  for(const a of G.acid){const x=a.x-cx,y=a.y-cy;puff(x,y,9,'#9ad83a',.6);g.fillStyle='#8ab83a';g.beginPath();g.arc(x,y,2.6,0,TAU);g.fill();g.fillStyle='#eaffa0';g.beginPath();g.arc(x+.6,y-.8,1,0,TAU);g.fill()}
  for(const a of G.arc){const[x0,y0]=a.a,[x1,y1]=a.b,n=Math.max(3,Math.hypot(x1-x0,y1-y0)/9|0),Q=[[x0-cx,y0-cy]];for(let i=1;i<=n;i++){const e=i<n?6:0;Q.push([lerp(x0,x1,i/n)+R(-e,e)-cx,lerp(y0,y1,i/n)+R(-e,e)-cy])}const c=glv('tesla')>5?'#a04ae8':'#4ab8e8';line(Q,4.5,c,.3);line(Q,1.9,c);line(Q,.8,'#f2ffff');puff(x1-cx,y1-cy,13,c,.7)}
  for(const b of G.bul)if(!b.fl){const n=b.hs?22:8,v=.0032,sx=b.x-b.ox,sy=b.y-b.oy,s=Math.hypot(sx,sy),V=Math.hypot(b.vx,b.vy)*v*n,l=Math.min(V,s-b.skip);if(l<=0)continue;const ux=b.vx/(V/(v*n)),uy=b.vy/(V/(v*n)),x=b.x-cx,y=b.y-cy,c=glv(P.gun)>5&&P.st!='turret'?'#ff5a3a':'#ffb43c';line([[x,y],[x-ux*l,y-uy*l]],2.4,c,.28);line([[x,y],[x-ux*l*.7,y-uy*l*.7]],1.1,c,.9);line([[x,y],[x-ux*l*.35,y-uy*l*.35]],1.1,'#fff6d8')}
  g.globalCompositeOperation='lighter';for(const z of G.zs)if(z.ex!=null&&!z.dead&&!z.rag&&(!isIn(z)||P.h<28||z.lw)){const c=EYE[z.k]||'#ff5a2a';puff(z.ex,z.ey,4,c,.9);puff(z.ex,z.ey,1.2,'#ffffff',.8)}g.globalCompositeOperation='source-over';
  if(G.state!='menu')finish();
  for(const f of G.flt)txt(g,f.s,f.x-cx,f.y-cy,f.c,1,.5)}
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
  else{drawGun(g,8,H-37,P.gun,undefined,2);txt(g,d.n,Math.max(44,gunIm(P.gun).tip+14),H-34,'#e8dcc0');GK.forEach((k,i)=>{if(P.g[k])txt(g,i+1,10+i*8,H-47,k==P.gun?'#ffd25a':P.g[k].m+P.g[k].r>0?'#8a8296':'#7a2a22')});txt(g,P.rl>0?'DOLDURULUYOR':m.m+(m.r===Infinity?'':' / '+m.r),10,H-22,m.m?'#e8dcc0':'#ff6a4a',P.rl>0?1:2);if(P.rl>0)bar(10,H-10,70,3,1-P.rl/P.rlm,'#e8dcc0')}
  txt(g,'TNT '+P.tnt,W-8,H-16,P.tnt?'#ff8a5a':'#6c6678',1,1);
  if(P.st=='under'){const x=P.x-cx,y=baseY(P.x)-cy+27;bar(x-20,y,40,3,P.grip,P.grip<.35?'#ff3a1e':'#9ad0c0');txt(g,gapAt(P.x)>=0?'W: ÇIK':'ELLERİN',x,y+5,'#e8dcc0',1,.5)}
  // etkileşim
  if(P.st=='free'&&P.gr||P.st=='turret'){const it=G.it,x=clamp(P.x-cx,70,W-70);let y=baseY(P.x)-cy-(plvl()==1?P.h+50:ROOF+20);const l=plvl(),w=wagAt(P.x);if(it){txt(g,(it.h>5?'':'[E] ')+it.l,x,y,it.red?'#ff7a5a':'#ffd25a',1,.5);if(P.hold>0&&it.h<5)bar(x-20,y+10,40,3,P.hold/it.h,'#ffd25a');y-=10}
    if(P.st=='free'){if(!w&&l==0)txt(g,'[W] ÇATI  [S] ALT',x,y,'#ffe9c8',1,.5);else if(w&&Math.abs(P.x-hatch(w))<11)txt(g,l?'[S] İÇERİ':'[W] ÇATI',x,y,'#ffe9c8',1,.5)}}
  // yönler
  let a=0,b=0;for(const z of G.zs)if(!z.lw){if(z.x<cx)a++;else if(z.x>cx+W)b++}if(a){txt(g,'< '+a,8,H/2,'#ff6a4a')}if(b){txt(g,b+' >',W-8,H/2,'#ff6a4a',1,1)}
  if(G.boss&&G.boss.x<cx-20&&G.t%.5<.3)txt(g,'< KASAP',8,H/2-12,'#ff3a1e');
  if(G.tun&&G.tun.x>LL){const n=(G.tun.x-P.x)/G.v;if(P.h>28)txt(g,'TÜNEL '+n.toFixed(1),W/2,74,G.t%.3<.15?'#ff3a1e':'#ffd25a',2,.5)}
  if(G.ban){const t=G.ban,o=t.d-t.t,k=Math.min(1,o*6,t.t*4);if(k>.3){const w=Math.max(txtW(t.a,2),txtW(t.b))+24;g.globalAlpha=.72;{const q=g.createLinearGradient(W/2-w*.9*k,0,W/2+w*.9*k,0);q.addColorStop(0,'rgba(10,7,14,0)');q.addColorStop(.3,'rgba(10,7,14,1)');q.addColorStop(.7,'rgba(10,7,14,1)');q.addColorStop(1,'rgba(10,7,14,0)');rect(W/2-w*.9*k,42,w*1.8*k,t.b?34:22,q)};g.globalAlpha=1;if(k>.9){txt(g,t.a,W/2,45,t.c,2,.5);if(t.b)txt(g,t.b,W/2,64,'#cfc4ac',1,.5)}}}
  if(G.hintT>0&&!(P.st=='turret'))txt(g,G.hint,W/2,H-16,'#e8dcc0',1,.5);
  if(G.flash>0){const q=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.58);q.addColorStop(0,'rgba(196,30,24,0)');q.addColorStop(1,'rgba(196,30,24,.8)');g.globalAlpha=clamp(G.flash*1.8,0,1);g.fillStyle=q;g.fillRect(0,0,W,H);g.globalAlpha=1}}
function station(){if(!G.stn)return;const b=G.stn-G.dist;if(b-cx<-80||b-700-cx>W)return;
  const x0=b-650,x1=b+130,Y=x=>railAt(x)-cy,strip=(a,c,col,A=x0,B=x1)=>{const t=[],u=[];for(let x=A;x<=B+.1;x+=(B-A)/Math.max(1,Math.round((B-A)/26))){t.push([x-cx,Y(x)-a]);u.push([x-cx,Y(x)-c])}g.fillStyle=col;g.beginPath();[...t,...u.reverse()].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()};
  // bina: sıcak pencereli koyu gövde
  strip(70,8,'#17121a',x0+20,x1-20);
  for(let i=0;i<6;i++){const q=x0+30+i*130;for(let k=0;k<4;k++){const x=q+k*24,X=x-cx,y=Y(x+7);if(X>W+20||X<-40)continue;const on=hash(i*4+k)>.3;rect(X,y-56,14,k==3?46:26,on?vgr(y-56,y-20,'#ffc878','#c8682c'):'#241b26');rect(X+6.6,y-56,.8,k==3?46:26,'#17121a');rect(X,y-47,14,.8,'#17121a');if(on)puff(X+7,y-42,24,'#d8762c',.3);if(hash(i*7+k)>.62&&on){g.fillStyle='#17121a';g.beginPath();g.arc(X+5,y-41,2.6,0,TAU);g.fill();g.fillRect(X+1.6,y-39,6.8,9)}}}
  // sundurma, direkler, lambalar
  strip(92,84,'#0f0b12');strip(92.6,91.9,'#ffd9a2');strip(84,82.6,'#2a1c20');
  for(let i=0;i<=6;i++){const x=x0+8+i*127,X=x-cx,y=Y(x);if(X>W+30||X<-30)continue;rect(X,y-86,3,80,'#0f0b12');rect(X,y-84,.5,76,'#ffd9a280');g.strokeStyle='#0f0b12';g.lineWidth=1.6;g.beginPath();g.moveTo(X+1.5,y-68);g.quadraticCurveTo(X+3,y-83,X+18,y-84);g.moveTo(X+1.5,y-68);g.quadraticCurveTo(X,y-83,X-15,y-84);g.stroke();const L_=X+62;rect(L_,y-84,.6,6,'#0f0b12');rect(L_-3.4,y-78.4,7.4,1.8,'#ffe9b8');puff(L_,y-76,26,'#ffb45e',.45)}
  // peron
  strip(10,-6,'#141018');strip(10.3,9.5,'#ffd9a2');strip(7.4,6.8,'#8a6a34');
  const X=b-390-cx,y=Y(b-345);rect(X,y-82,90,14,'#0f0b12');rect(X,y-82,90,.6,'#ffd9a2');txt(g,G.stage==4?'LİMAN':'İSTASYON '+(G.stage+1),X+45,y-79.5,'#ffe9c8',1,.5)}
