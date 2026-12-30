// SAVE: kalıcı ilerleme ve yükseltme tabloları (denge ayarları burada).
const MAXL=5;
const fresh0=()=>({v:1,ch:0,sel:0,scrap:0,kills:0,runs:0,done:0,ck:{can:0,zirh:0,hiz:0,tekme:0,kol:0,cep:0},guns:{tabanca:1,pompali:1},gun:'tabanca',tr:{kazan:0,komur:0,taret:0},
  wagons:[['loko',0],['komur',0],['silah',0],['revir',0],['yolcu',8],['yuk',0]],best:[0,0,0,0,0],seen:{},used:{}});
let SAVE=fresh0(),HAS=false;
try{const s=JSON.parse(localStorage.getItem('karatren2'));if(s&&s.v==1){const f=fresh0();SAVE={...f,...s,ck:{...f.ck,...s.ck},tr:{...f.tr,...s.tr}};HAS=true}}catch(e){}
const store=()=>{HAS=true;try{localStorage.setItem('karatren2',JSON.stringify(SAVE))}catch(e){}};
const price=(b,l)=>Math.round(b*Math.pow(1.5,l)/5)*5;
const CK=[ // karakter
 {k:'can',n:'DAYANIKLILIK',b:35,d:l=>100+l*20+' CAN'},
 {k:'zirh',n:'ZIRH',b:45,d:l=>'%'+l*8+' AZ HASAR'},
 {k:'hiz',n:'ÇEVİKLİK',b:30,d:l=>'%'+(100+l*6)+' HIZ'},
 {k:'tekme',n:'DEMİR ÇİZME',b:30,d:l=>12+l*14+' TEKME'},
 {k:'kol',n:'KOL GÜCÜ',b:25,d:l=>(9+l*2.5).toFixed(1).replace('.',',')+' SN ALTTA'},
 {k:'cep',n:'TNT CEBİ',b:35,d:l=>2+l+' TNT'}];
const GB={tabanca:{b:25},pompali:{b:40},tufek:{b:45,buy:120,ch:0},keskin:{b:50,buy:160,ch:0},alev:{b:50,buy:190,ch:1},bomba:{b:60,buy:240,ch:2},tesla:{b:65,buy:300,ch:3}};
const TR=[ // tren
 {k:'kazan',n:'KAZAN',b:40,d:l=>'BASINÇ %'+(100+l*18)+' DAYANIR'},
 {k:'komur',n:'KÖMÜR DEPOSU',b:30,d:l=>12+l*4+' KÖMÜR'},
 {k:'taret',n:'TARET',b:45,d:l=>19+l*5+' HASAR'}];
const glv=k=>SAVE.guns[k]||1,gd=k=>1+.26*(glv(k)-1),magOf=k=>Math.round(GUNS[k].mag*(1+.14*(glv(k)-1))),capOf=k=>Math.round((GUNS[k].cap||0)*(1+.15*(glv(k)-1))),rlOf=k=>GUNS[k].rl/(1+.09*(glv(k)-1));
// zorluk, bölüm 1..5: zombi canı, doğma aralığı çarpanı (küçük = kalabalık), alınan hasar; hurda ve kasabın canı
const DIF={hp:[1.8,2.3,2.55,2.25,2.25],sp:[.32,.34,.42,.84,1.1],dm:[1.7,1.8,1.7,1.3,1.15],sc:.5,boss:2500};
