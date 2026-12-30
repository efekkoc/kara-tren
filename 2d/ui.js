// UI: menü, bölüm haritası, atölye, sefer raporu. Hepsi fareyle.
const over=(x,y,w,h)=>IN.mx>=x&&IN.mx<x+w&&IN.my>=y&&IN.my<y+h;
function btn(x,y,w,h,s,o={}){const on=!o.off&&over(x,y,w,h);rect(x,y,w,h,o.fill&&!o.off?(on?'#ffb45e':'#d8743a'):on?'rgba(255,180,94,.24)':'rgba(10,7,14,.62)');if(!(o.fill&&!o.off))rect(x,y,1.4,h,o.off?'#4a4450':on||o.t?'#ffb45e':'#8a7a78');
  if(s)txt(g,s,x+w/2,y+h/2-4.6*(o.sc||1),o.off?'#77707e':o.fill?'#180d12':o.t||'#f4e6d0',o.sc||1,.5,o.fill&&!o.off);if(on&&IN.click){IN.click=false;SND.play('ui');return true}return false}
const pips=(x,y,l,n=MAXL,c='#ffb45e')=>{for(let i=0;i<n;i++)rect(x+i*8,y+.6,6.4,1.8,i<l?c:'rgba(255,235,210,.16)')};
const dim=a=>{g.globalAlpha=a;rect(0,0,W,H,'#07070b');g.globalAlpha=1};
function backdrop(a=.5){img(g,BG.sky,0,0);img(g,BG.far,-40-G.t*2%60,30);img(g,BG.mid,-90,40);img(g,BG.near,-150,66);rect(0,235,W,10,'#0a080c');rect(0,0,W,H,vgr(0,H,'rgba(12,8,16,'+(a+.12)+')','rgba(12,8,16,'+a*.62+')','rgba(12,8,16,'+(a+.3)+')'))}
function title(){const y=G.t;rect(0,0,W,110,vgr(0,110,'rgba(12,8,16,.8)','rgba(12,8,16,0)'));txt(g,'KARA TREN',20,14,'#ffe9c8',7);txt(g,'SON TREN. SON YOLCULAR. LİMANA KADAR DURMAK YOK.',22,66,'#e8b98a');
  rect(0,H-100,W,100,vgr(H-100,H,'rgba(10,7,14,0)','rgba(10,7,14,.88)','rgba(10,7,14,.96)'));
  if(HAS){if(btn(W/2-134,H-64,130,20,'DEVAM ET: BÖLÜM '+(Math.min(SAVE.ch,4)+1),{fill:1})){G.state='map';G.st=0;return}
    if(btn(W/2+4,H-64,130,20,G.sure?'EMİN MİSİN? SİLİNİR':'YENİ OYUN',G.sure?{c:'#ff7a5a',t:'#ff9a7a'}:{})){if(G.sure){G.sure=0;newGame();return}G.sure=1}}
  else if(btn(W/2-70,H-64,140,20,'YOLA ÇIK',{fill:1})){newGame();return}
  const c=[['A D','YÜRÜ'],['BOŞLUK','ZIPLA'],['W S','ÇATI / İÇERİ / ALT'],['SOL TIK','ATEŞ'],['SAĞ TIK, F','TEKME'],['E','KULLAN, VAGON SÖK'],['1 - 7, Q','SİLAH'],['R','DOLDUR'],['G','TNT AT']];
  c.forEach(([k,d],i)=>{const x=22+(i%3)*134,y=H-39+(i/3|0)*11;txt(g,k,x,y,'#ffd25a');txt(g,d,x+txtW(k)+6,y,'#b0a48c')})}
function mapS(){backdrop(.62);txt(g,'BÖLÜMLER',14,10,'#e8dcc0',3);txt(g,'HURDA '+SAVE.scrap,W-14,14,'#d8a63c',2,1);
  const w=74,h=122,y=50;rect(20,y+h+15,W-40,.8,'#6c5a5c');
  for(let i=0;i<5;i++){const x=14+i*81,lock=i>SAVE.ch,done=i<SAVE.ch||SAVE.done,cur=i==SAVE.ch&&!SAVE.done,on=!lock&&over(x,y,w,h),B=BGC[i];
    if(on||cur)rect(x,y+h+2,w,1.6,on?'#ffb45e':'#d8743a');
    g.save();g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();if(B&&!lock){img(g,B.sky,x-270,y-26);img(g,B.far,x-60,y-34);img(g,B.mid,x-120,y-24);img(g,B.near,x-200,y-8);if(!on)rect(x,y,w,h,'rgba(12,8,16,.22)')}else rect(x,y,w,h,'rgba(12,8,16,.7)');
    if(lock){rect(x+w/2-6,y+44,12,10,'#4b4655');rect(x+w/2-4,y+38,8,1.5,'#4b4655');rect(x+w/2-4,y+38,1.5,7,'#4b4655');rect(x+w/2+2.5,y+38,1.5,7,'#4b4655');rect(x+w/2-1,y+47,2,4,'#121018')}
    rect(x,y+h-60,w,60,vgr(y+h-60,y+h,'rgba(10,7,14,0)','rgba(10,7,14,.9)'));g.restore();
    txt(g,i+1,x+6,y+5,lock?'#4b4655':'#f0e6d0',3);txt(g,ST[i].n,x+w/2,y+h-33,lock?'#6c6678':'#f0e6d0',1,.5);
    txt(g,lock?'KİLİTLİ':done?'TAMAMLANDI':SAVE.best[i]?'EN İYİ %'+Math.floor(SAVE.best[i]*100):'YENİ',x+w/2,y+h-21,lock?'#4b4655':done?'#7ad08a':'#ffd25a',1,.5);if(!lock)bar(x+8,y+h-9,w-16,2,done?1:SAVE.best[i],done?'#7ad08a':'#ffb43c');
    g.fillStyle=done?'#ffd9a2':cur?'#ff7a3a':'#5a5260';g.beginPath();g.arc(x+w/2,y+h+15.5,2.6,0,TAU);g.fill();
    if(on&&IN.click){IN.click=false;SND.play('ui');SAVE.sel=i;goGarage()}}
  if(!BGC[4]&&G.st>.05){const i=[0,1,2,3,4].find(i=>!BGC[i]&&i<=SAVE.ch);if(i!==undefined)getBG(i)}
  if(btn(14,H-30,90,19,'ANA MENÜ'))menu();if(btn(W-164,H-30,150,19,'ATÖLYE',{fill:1}))goGarage();txt(g,'BİR BÖLÜM SEÇ',W/2-22,H-25,'#b0a48c',1,.5)}
function buy(c,f){if(SAVE.scrap<c)return;SAVE.scrap-=c;f();store();SND.play('buy');G.pop=.5}
function row(x,y,w,h,o){const max=o.l>=o.m,ok=!o.lock&&!max&&SAVE.scrap>=o.c;rect(x,y+.5,w,h-1,o.sel?'rgba(216,116,58,.3)':'rgba(10,7,14,.62)');if(o.sel)rect(x,y+.5,1.4,h-1,'#ffb45e');if(o.im)rect(x+1.6,y+.5,38,h-1,o.lock||!o.own?'rgba(255,217,162,.1)':'rgba(255,190,120,.34)');
  let tx=x+7;if(o.im){g.globalAlpha=o.lock||!o.own?.45:1;{const q=Math.min(1,35/(gunIm(o.gk,o.gl,2).tip+1));g.save();g.translate(x+5,y+h/2-5*q-1);g.scale(q,q);drawGun(g,0,0,o.gk,o.gl,2);g.restore()}g.globalAlpha=1;tx=x+44}
  txt(g,o.n,tx,y+2.5,o.lock?'#6c6678':'#f0e6d0');txt(g,o.d,tx,y+h-10.5,o.lock?'#544e5e':'#b0a48c');if(o.nx&&!max&&!o.lock)txt(g,'> '+o.nx,tx+txtW(o.d)+5,y+h-10.5,'#7ad08a');
  if(o.m>1&&!o.lock&&o.own)pips(x+w-104,y+4,o.l,o.m);
  if(btn(x+w-55,y+2,52,h-4,max?'TAM':o.lock||(o.own?o.c+' H':'AL '+o.c),{off:!ok,c:'#a87c34',t:'#ffd25a'}))buy(o.c,o.f)}
function garage(){G.pop=Math.max(0,(G.pop||0)-1/60);backdrop(.6);const T=G.tab;
  txt(g,'ATÖLYE',14,8,'#e8dcc0',3);txt(g,'HURDA '+SAVE.scrap,W-14,12,G.pop>0?'#fff3c8':'#d8a63c',2,1);
  [['kar','KARAKTER'],['sil','SİLAHLAR'],['tren','TREN']].forEach(([k,n],i)=>{if(btn(132+i*66,36,64,15,n,{c:T==k?'#ffd25a':'#4b4252',t:T==k?'#ffd25a':'#b0a48c'}))G.tab=k});
  // fare fiyat düğmesindeyse bir sonraki seviyenin görünüşünü göster
  const hov=(n,h,q)=>{for(let i=0;i<n;i++)if(over(357,55+i*h+2,52,q))return i;return-1},ck={...SAVE.ck},tr={...SAVE.tr};let gk=P.gun in SAVE.guns?P.gun:'tabanca',gl=glv(gk),pv=0;
  if(T=='kar'){const i=hov(6,24.5,19);if(i>=0&&ck[CK[i].k]<MAXL){ck[CK[i].k]++;pv=1}}
  if(T=='sil'){const i=hov(7,21,16);if(i>=0){const k=GK[i],l=SAVE.guns[k]||0;if(l<=MAXL){gk=k;gl=l+1;pv=1}}}
  if(T=='tren'){const i=hov(3,24.5,19);if(i>=0&&tr[TR[i].k]<MAXL){tr[TR[i].k]++;pv=1}}
  look(ck);trainLook(tr);
  // sol: karakter sahnesi
  g.save();g.beginPath();g.rect(14,36,108,166);g.clip();img(g,BG.sky,-238,20);{const q=g.createRadialGradient(68,112,10,68,112,52);q.addColorStop(0,'#fff0cc');q.addColorStop(1,'#ffd092');puff(68,112,92,ST[SAVE.sel].sky[3],.7);g.fillStyle=q;g.beginPath();g.arc(68,112,43,0,TAU);g.fill()}img(g,BG.mid,-200,44);
  rect(14,166,108,40,'#0d0a10');rect(14,165.7,108,.6,'#ffd9a2');
  if(T=='tren'){const w=EXT.loko;g.drawImage(w,16,115,103,52);
    g.save();g.translate(24,58);g.scale(1.9,1.9);drawTur(g,2,2,tr.taret);g.restore();const n=16+tr.komur*14;for(let i=0;i<n;i++){const x=hash(i)*2-1,m=(7+tr.komur*2.2)*(1-x*x);rect(38+x*(13+tr.komur*2.6),183-hash(i+.3)*m,3,2.5,['#121016','#1d1922','#3a2c2c'][i%3])}}
  else{const s=T=='sil'?2:2.75,k=gk;if(T=='sil'){const G_=gunIm(k,gl,2),q=Math.min(2.4,94/(G_.tip+2));g.save();g.translate(68-G_.tip*q/2,66-3*q);g.scale(q,q);drawGun(g,0,0,k,gl,2);g.restore()}g.save();g.translate(50,168);g.scale(s,s);heroDraw(g,0,0,1,{f1:[5,0,0],f2:[-6,0,0],hy:Math.sin(G.t*2.2)*.5,ln:0,ct:.12,fl:Math.sin(G.t*3)*.6},{k,l:gl,a:.18+Math.sin(G.t*1.5)*.03,rec:0});g.restore()}
  g.restore();const lv=Object.values(SAVE.ck).reduce((a,b)=>a+b,0);txt(g,pv?'SONRAKİ GÖRÜNÜM':T=='tren'?'KT-13':T=='sil'?GUNS[gk].n+' SV '+gl:'MAKİNİST SEVİYE '+(1+lv),68,190,pv?'#7ad08a':'#f0e6d0',1,.5);if(G.pop>0){g.globalAlpha=G.pop;rect(14,36,108,166,'#ffd9a2');g.globalAlpha=1}
  const x=132,w=280,y0=55;
  if(T=='kar')CK.forEach((u,i)=>{const l=SAVE.ck[u.k];row(x,y0+i*24.5,w,23,{n:u.n,d:u.d(l),nx:u.d(l+1),l,m:MAXL,own:1,c:price(u.b,l),f:()=>{SAVE.ck[u.k]++}})});
  if(T=='sil')GK.forEach((k,i)=>{const b=GB[k],own=k in SAVE.guns,l=SAVE.guns[k]||0,D=q=>Math.round(GUNS[k].dmg*GUNS[k].n1*(1+.26*(q-1))),y=y0+i*21,lock=!own&&SAVE.ch<b.ch;
    if(own&&over(x,y,w-58,20)&&IN.click){IN.click=false;P.gun=SAVE.gun=k;SND.play('ui');store()}
    row(x,y,w,20,{gk:k,gl:l||1,im:1,n:GUNS[k].n,d:lock?'BÖLÜM '+(b.ch+1)+' İLE AÇILIR':(k=='alev'?'YAKAR, ':'')+D(l||1)+' HASAR, '+Math.round(GUNS[k].mag*(1+.14*((l||1)-1)))+' MERMİ',nx:own?D(l+1)+'':'',l,m:MAXL+1,own,lock:lock?'KİLİT':0,sel:own&&P.gun==k,c:own?price(b.b,l-1):b.buy,f:()=>{SAVE.guns[k]=l+1;if(!own)P.gun=SAVE.gun=k}})});
  if(T=='tren'){TR.forEach((u,i)=>{const l=SAVE.tr[u.k];row(x,y0+i*24.5,w,23,{n:u.n,d:u.d(l),nx:u.d(l+1).replace('BASINÇ ',''),l,m:MAXL,own:1,c:price(u.b,l),f:()=>SAVE.tr[u.k]++})});
    const have=SAVE.wagons.map(q=>q[0]),miss=['silah','yolcu','revir','yuk','komur'].filter(t=>!have.includes(t)),t=miss[0]||'yolcu',full=SAVE.wagons.length>=8;row(x,y0+73.5,w,23,{n:'+ '+WT[t].n,d:full?'TREN DOLU':miss.length?'KAYBETTİĞİN VAGON':'İKİNCİ VAGON',l:full?1:0,m:1,own:1,c:90,f:()=>SAVE.wagons.push([t,t=='yolcu'?4:0])});
    let X=x+w-4;txt(g,SAVE.wagons.length+' VAGON, '+SAVE.wagons.reduce((a,q)=>a+q[1],0)+' YOLCU',x+2,y0+104,'#9ad0c0');for(const[t]of SAVE.wagons){const l=t=='loko'?40:33;X-=l;const m=EXT[t];g.drawImage(m,0,0,m.width,m.height,X,y0+116,l,20);X-=1}}
  const s=SAVE.sel;if(btn(14,H-30,100,19,'HARİTA')){G.state='map';G.st=0}
  if(btn(W-176,H-32,162,22,SAVE.best[s]>0&&s==SAVE.ch?'TEKRAR YOLA ÇIK':'YOLA ÇIK',{fill:1})){startRun(s);return}
  txt(g,'BÖLÜM '+(s+1)+': '+ST[s].n,122,H-31,'#f0e6d0');txt(g,s<SAVE.ch||SAVE.done?'TAMAMLANDI':'EN İYİ %'+Math.floor(SAVE.best[s]*100),122,H-19,'#b0a48c')}
function report(){const r=G.rep,t=G.st;scene();dim(Math.min(.8,t*1.6));if(t<.4)return;
  txt(g,r.win?'BÖLÜM TAMAM':'TREN DURDU',W/2,16,r.win?'#ffd25a':'#ff6a3a',4,.5);txt(g,r.win?ST[r.i].n+' GERİDE KALDI'+(r.add?', '+r.add+' KİŞİ TRENE BİNDİ':''):r.why,W/2,48,'#cfc4ac',1,.5);
  const x=93,w=240,p=Math.min(r.p,(t-.4)*1.1);rect(x,69,w,2.4,'rgba(255,235,210,.18)');rect(x,69,w*p,2.4,r.win?'#ffd9a2':'#ff8a3a');if(r.old>0&&r.old<1){rect(x+w*r.old,64,1,12,'#9ad0c0');txt(g,'REKOR',x+w*r.old,76,'#9ad0c0',1,.5)}rect(x+w*p-6,60,11,5,'#c42a34');rect(x+w*p+2,58,2,2,'#c42a34');rect(x+w-1,60,3,14,'#d8a63c');
  let sum=0;r.L.forEach(([n,v],i)=>{const k=clamp((t-.9-i*.35)*3,0,1);if(k<=0)return;const q=Math.round(v*k);sum+=q;txt(g,n,x,90+i*14,'#e8dcc0');txt(g,'+'+q,x+w,90+i*14,'#d8a63c',1,1)});
  rect(x,150,w,1,'#6c6678');txt(g,'HURDA',x,157,'#e8dcc0',2);txt(g,'+'+sum,x+w,157,'#ffd25a',2,1);if(r.first&&r.i<4)txt(g,'YENİ BÖLÜM AÇILDI: '+ST[r.i+1].n,W/2,180,'#7ad08a',1,.5);
  if(btn(W/2-134,H-36,130,21,'ATÖLYE',{fill:1})||IN.hit.enter)goGarage();if(btn(W/2+4,H-36,130,21,r.win&&r.i<4?'SONRAKİ BÖLÜM':'HEMEN TEKRAR'))startRun(SAVE.sel)}
function winS(){const S=ST[4];img(g,BG.sky,0,0);img(g,BG.far,-60,0);img(g,BG.mid,-120,6);rect(0,170,W,70,'#1c1220');for(let i=0;i<90;i++)rect((hash(i)*W+G.t*6*(i%3))%W,172+hash(i+.4)*64,5+i%9,.5,i%4?'#34406a':'#c8643a');dim(.35);const r=riders();
  txt(g,'LİMAN',W/2,30,'#e8dcc0',6,.5);txt(g,r?r+' YOLCU GEMİYE BİNDİ':'GEMİYE TEK BAŞINA BİNDİN',W/2,88,r?'#9ad0c0':'#ff7a5a',2,.5);txt(g,r>14?'HİÇ KİMSEYİ BIRAKMADIN SAYILIR.':r?'GERİDE KALANLARIN ADINI BİLMİYORSUN.':'TREN SENİ KURTARDI. SEN KİMSEYİ KURTARAMADIN.',W/2,112,'#cfc4ac',1,.5);txt(g,SAVE.kills+' LEŞ  '+SAVE.runs+' SEFER  '+G.wagons.length+' VAGON',W/2,132,'#d8a63c',1,.5);if(G.st>1.5&&btn(W/2-70,H-42,140,21,'BÖLÜMLER',{fill:1})){G.state='map';G.st=0}}
function cursor(){const x=IN.mx,y=IN.my;if(G.state=='play'&&!G.paused){const s=3+P.rec*3;for(const[w,c]of[[2,'#07070b'],[.9,'#ffe7c0']])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])line([[x+a*s,y+b*s],[x+a*(s+3),y+b*(s+3)]],w,c);g.fillStyle='#ff4a2a';g.beginPath();g.arc(x,y,.7,0,TAU);g.fill()}
  else{g.beginPath();g.moveTo(x,y);g.lineTo(x,y+10);g.lineTo(x+2.6,y+7.6);g.lineTo(x+7,y+7.4);g.closePath();g.lineJoin='round';g.strokeStyle='#07070b';g.lineWidth=1.6;g.stroke();g.fillStyle='#ffe7c0';g.fill()}}

function draw(){g.setTransform(SS,0,0,SS,0,0);g.imageSmoothingEnabled=true;g.globalAlpha=1;const s=G.state;
  if(s=='menu'){scene();title()}else if(s=='map')mapS();else if(s=='garage')garage();else if(s=='report')report();else if(s=='win')winS();
  else{scene();if(s=='play')hud();else if(G.ban)txt(g,G.ban.a,W/2,45,G.ban.c,3,.5);if(s=='arrive'&&G.st>3.4)dim((G.st-3.4)/.8);
    if(G.paused){dim(.66);txt(g,'DURAKLADI',W/2,58,'#e8dcc0',4,.5);if(btn(W/2-70,104,140,20,'DEVAM',{fill:1})){G.paused=false;IN.fire=false}else if(btn(W/2-70,128,140,20,'SES: '+(SND.on?'AÇIK':'KAPALI'))){SND.on=!SND.on;if(SND.m)SND.m.gain.value=SND.on?.5:0}else if(btn(W/2-70,152,140,20,'SEFERİ BIRAK'))gameOver('SEFERİ YARIDA BIRAKTIN')}}
  if(G.fade>0)dim(Math.min(1,G.fade));cursor()}
menu();requestAnimationFrame(frame);
