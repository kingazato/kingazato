import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id);
const KEY='kaosMarket_v1';
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.random()*a.length|0];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const yday=()=>{const d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const COIN='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#ffcf2e" stroke="#b9770f" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="none" stroke="#e9a91a" stroke-width="2.5"/><path d="M17 14h6v12h-6z" fill="#e9a91a"/></svg>';
const GEM='<svg viewBox="0 0 40 40"><path d="M10 8h20l7 9-17 18L3 17z" fill="#b46bff" stroke="#6a2ab0" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 8l5 9h10l5-9M3 17h34M15 17l5 18 5-18" stroke="#6a2ab0" stroke-width="1.5" fill="none"/></svg>';
const STAR='<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffcf2e" stroke="#b9770f" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const STAR0='<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#e4d8bb" stroke="#b5a785" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const fmt=n=>Math.floor(n).toLocaleString('tr-TR');

// ---------- data ----------
const DEPTS=[
 {id:'meyve',e:'🍎',p:5,col:'#e94b3c',tr:'Meyve-Sebze',en:'Fruit & Veg'},
 {id:'firin',e:'🍞',p:6,col:'#d9963b',tr:'Fırın',en:'Bakery'},
 {id:'icecek',e:'🥤',p:8,col:'#3aa0e0',tr:'İçecekler',en:'Drinks'},
 {id:'atistir',e:'🍿',p:7,col:'#f2b632',tr:'Atıştırmalık',en:'Snacks'},
 {id:'donuk',e:'🧊',p:12,col:'#7fd3f0',tr:'Dondurulmuş',en:'Frozen'}];
const SIZES=[{W:9,H:7},{W:11,H:8},{W:13,H:9}];
const PRICE=[{m:.8,d:.85,tr:'Ucuz',en:'Cheap'},{m:1,d:1,tr:'Normal',en:'Normal'},{m:1.35,d:1.3,tr:'Pahalı',en:'Pricey'}];
const UPG=[
 {id:'cap',ic:'📦',tr:'Raf Kapasitesi',en:'Shelf Capacity',max:6,base:60,eff:l=>L(`${capOf(l)} ürün/raf`,`${capOf(l)} items/shelf`)},
 {id:'kasa',ic:'🧾',tr:'Kasa Hızı',en:'Checkout Speed',max:6,base:80,eff:l=>L(`${chkOf(l).toFixed(1)} sn/müşteri`,`${chkOf(l).toFixed(1)} s/customer`)},
 {id:'serv',ic:'👟',tr:'Servis Hızı',en:'Service Speed',max:6,base:70,eff:l=>L(`Hız +%${l*12}, koli ${carryOf(l)}`,`Speed +${l*12}%, box ${carryOf(l)}`)},
 {id:'cust',ic:'👥',tr:'Müşteri Kapasitesi',en:'Customer Capacity',max:6,base:90,eff:l=>L(`En fazla ${maxCustOf(l)} müşteri`,`Up to ${maxCustOf(l)} customers`)},
 {id:'variety',ic:'🛍️',tr:'Ürün Çeşidi',en:'Product Variety',max:3,base:150,mult:2.2,req:[3,6,10],eff:l=>L(`${2+l} reyon`,`${2+l} departments`)},
 {id:'size',ic:'🏪',tr:'Market Büyüklüğü',en:'Store Size',max:2,base:500,mult:3,req:[5,12],eff:l=>L(`${SIZES[l].W}×${SIZES[l].H} alan, ${shelfCount(l)} raf`,`${SIZES[l].W}×${SIZES[l].H} floor, ${shelfCount(l)} shelves`)}];
const EMP=[
 {id:'cashier',ic:'🧑‍💼',tr:'Kasiyer',en:'Cashier',hire:120,ap:'#2a6fe0',d:['Kasada müşterilere bakar.','Serves customers at checkout.']},
 {id:'stocker',ic:'📦',tr:'Reyon Görevlisi',en:'Shelf Stocker',hire:150,ap:'#36a62f',d:['Depodan koli alıp rafları doldurur.','Restocks shelves from storage.']},
 {id:'cleaner',ic:'🧹',tr:'Temizlikçi',en:'Cleaner',hire:100,ap:'#f5a623',d:['Yerdeki pislikleri ve arabaları toplar.','Cleans messes and moves carts.']},
 {id:'assistant',ic:'🙋',tr:'Müşteri Asistanı',en:'Assistant',hire:200,ap:'#8a4ae0',d:['Bekleyen müşterileri sakinleştirir, keçi kovalar.','Calms waiting customers, chases goats.']}];
// çalışan kişilikleri
const TRAITS={
 guler:{e:'😊',p:1,v:1,tr:'Güler yüzlü',en:'Cheerful',d:['Müşteriler daha sabırlı bekler','Customers wait more patiently']},
 hizli:{e:'⚡',p:1,v:1,tr:'Hızlı',en:'Fast',d:['%35 daha hızlı çalışır','Works 35% faster']},
 caliskan:{e:'💪',p:1,v:1,tr:'Çalışkan',en:'Hard-working',d:['İşi çabuk bitirir, geç yorulur','Finishes fast, tires slowly']},
 dikkatli:{e:'🎯',p:1,v:.8,tr:'Dikkatli',en:'Careful',d:['Daha çok koli taşır, hata yapmaz','Carries more, no mistakes']},
 sakin:{e:'🧘',p:1,v:.6,tr:'Sakin',en:'Calm',d:['Kaosta bile morali bozulmaz','Mood stays up in chaos']},
 yavas:{e:'🐢',p:0,v:-1,tr:'Yavaş',en:'Slow',d:['%30 daha yavaş','30% slower']},
 sakar:{e:'🙈',p:0,v:-1,tr:'Sakar',en:'Clumsy',d:['Bazen ürün düşürür, hata yapar','Drops things, makes mistakes']},
 tembel:{e:'😴',p:0,v:-1,tr:'Tembel',en:'Lazy',d:['Arada bir oturup kestirir','Takes naps now and then']},
 asik:{e:'😒',p:0,v:-.8,tr:'Asık suratlı',en:'Grumpy',d:['Müşterilerin sabrı çabuk tükenir','Customers get impatient']},
 unutkan:{e:'🤔',p:0,v:-.7,tr:'Unutkan',en:'Forgetful',d:['Bazen işini unutup durur','Sometimes forgets the task']}};
const TPOS=Object.keys(TRAITS).filter(k=>TRAITS[k].p),TNEG=Object.keys(TRAITS).filter(k=>!TRAITS[k].p);
const NAMES={f:['Ayşe','Zeynep','Elif','Selin','Ece','Merve','Seda','Deniz','Buse','Nil','Derya','Gizem'],m:['Mehmet','Can','Burak','Emre','Cem','Kaan','Ozan','Tolga','Mert','Arda','Barış','Onur']};
const pk=a=>a[Math.random()*a.length|0];
function genCand(kind){const g=Math.random()<.5?'f':'m',m=`character-${g==='f'?'female':'male'}-${'abcdef'[Math.random()*6|0]}`;let tr;
 const OPP={hizli:'yavas',caliskan:'tembel',guler:'asik',dikkatli:'sakar'};const p1=pk(TPOS);let n1;do n1=pk(TNEG);while(OPP[p1]===n1);if(kind==='2p'){let p2=pk(TPOS);while(p2===p1)p2=pk(TPOS);tr=[p1,p2]}else if(kind==='1p')tr=[p1];else tr=[p1,n1];
 return{n:pk(NAMES[g]),m,g,tr,mood:85}}
function genCands(){const r=Math.random(),k3=r<.25?'2p':r<.65?'1p':'pn';const a=[];for(const k of['pn','pn',k3]){let c,n=0;do c=genCand(k);while(n++<200&&a.some(o=>o.n===c.n||o.m===c.m||o.tr.some(t=>c.tr.includes(t))));a.push(c)}a.sort(()=>Math.random()-.5);return a}
function candPrice(role,c,rep){const E=EMP.find(e=>e.id===role),v=c.tr.reduce((a,t)=>a+TRAITS[t].v,0),m=Math.max(.7,Math.min(1.9,1+.32*v));return Math.round((rep?E.hire*.5:E.hire)*m*GMUL()/10)*10}
const hasT=(e,t)=>!!(e&&e.tr&&e.tr.includes(t));
const moodE=m=>m>70?'😄':m>45?'🙂':m>22?'😐':'😫';
function tchips(tr,desc){return'<div class="trs">'+tr.map(t=>{const T=TRAITS[t];return`<span class="tchip ${T.p?'p':'n'}">${T.e} ${L(T.tr,T.en)}</span>`+(desc?`<small class="td">${L(...T.d)}</small>`:'')}).join('')+'</div>'}
const capOf=l=>6+3*l,chkOf=l=>2.4*Math.pow(.84,l),carryOf=l=>6+2*l,maxCustOf=l=>3+2*l+2*(S?S.up.size:0);
const shelfCount=s=>{const{W,H}=SIZES[s];let n=0;for(let r=2;r<=H-3;r+=2)n+=Math.max(0,W-6);return n};
const LEVELS=[
 [['serve',3]],[['restock',4]],[['earn',100]],[['serve',10],['sat',60]],[['upgrade',2]],
 [['hire',1]],[['earn',400]],[['clean',5]],[['dept',3]],[['event',3]],
 [['serve',40]],[['hire',2]],[['size',1]],[['earn',1500]],[['dept',4]],
 [['serve',20],['sat',80]],[['hire',4]],[['event',10]],[['dept',5],['earn',3000]],[['size',2],['serve',150]]];
const UNLOCK={8:['Ürün fiyatları açıldı! 🛒','Product prices unlocked! 🛒'],2:['Aceleci müşteriler gelmeye başladı!','Impatient customers arrive!'],3:['Kaos olayları başladı! Çocuklar da geliyor.','Chaos events begin! Kids arrive too.'],4:['Yükseltmeler açıldı! ⬆️ Yaşlı müşteriler de geliyor.','Upgrades unlocked! ⬆️ Elderly customers arrive too.'],5:['Zengin müşteriler bahşiş bırakır!','Rich customers tip big!'],6:['Çalışanlar açıldı! 👥 Huysuz müşteriler de geliyor.','Staff unlocked! 👥 Grumpy customers incoming.'],7:['Şakacı müşteriler geldi!','Funny customers arrive!']};
const SKINS=[{id:'klasik',tr:'Market Önlüğü',en:'Store Apron',g:0,m:'character-employee'},{id:'beyaz',tr:'Beyaz Gömlek',en:'White Shirt',g:10,m:'character-female-e'},{id:'takim',tr:'Takım Elbise',en:'Business Suit',g:15,m:'character-male-d'},{id:'gozluk',tr:'Gözlüklü',en:'Glasses',g:20,m:'character-male-e'},{id:'bekci',tr:'Bekçi',en:'Guard',g:25,m:'character-male-c'},{id:'usta',tr:'Sakallı Usta',en:'Bearded Pro',g:30,m:'character-male-b'}];
const DAILY=[{c:50},{c:80},{g:5},{c:120},{c:150},{g:10},{c:300,g:20}];

// ---------- save ----------
let S;
function fresh(){return{coins:30,gems:0,lvl:1,c:{serve:0,earn:0,restock:0,clean:0,event:0,upgrade:0,goat:0},lb:null,up:{cap:0,kasa:0,serv:0,cust:0,variety:0,size:0},emp:{cashier:0,stocker:0,cleaner:0,assistant:0},staff:{},cand:{},price:{},stock:[],sat:70,tut:0,skin:'klasik',skins:['klasik'],snd:true,mus:true,vib:true,gfx:'auto',seen:{},last:0,lang:'tr',daily:{last:'',streak:0},st:{served:0,earned:0,angry:0,events:0,play:0,best:70,goats:0}}}
const BAK=KEY+'_bak',SAVE_V=46;
function rd(k){try{const o=JSON.parse(localStorage.getItem(k));return o&&typeof o==='object'&&typeof o.lvl==='number'?o:null}catch(e){return null}}
S=rd(KEY);if(!S){const b=rd(BAK);if(b){S=b;setTimeout(()=>{try{toast(L('Kayıt kurtarıldı ✔','Save recovered ✔'))}catch(e){}},1500)}}
{const f=fresh();if(!S||typeof S!=='object')S=f;for(const k in f)if(S[k]===undefined)S[k]=f[k];for(const k of['c','up','emp','st','daily'])S[k]={...f[k],...S[k]};if(!S.lb)S.lb={...S.c};S.seen=S.seen||{};for(const[k,lv]of[['up',4],['staff',6],['prod',8]])if(S.lvl>lv){S.seen[k]=1;S.seen['c_'+k]=1}if(S.st.events>0)S.seen.chaos=1;if(S.tut>=3&&S.st.served>3)S.seen.pat=1;for(const k of['coins','gems','lvl','sat'])if(!Number.isFinite(S[k]))S[k]=f[k];if(S.coins<0)S.coins=0;if(S.gems<0)S.gems=0;S.sv=SAVE_V}
let lastBak=0;
let NOSAVE=0;const save=()=>{if(NOSAVE)return;try{if(!Number.isFinite(S.coins))S.coins=0;const j=JSON.stringify(S),n=Date.now();if(n-lastBak>60000){const o=localStorage.getItem(KEY);if(o)localStorage.setItem(BAK,o);lastBak=n}localStorage.setItem(KEY,j);if(window.KaosCloud&&window.KaosCloud.push)try{window.KaosCloud.push(j)}catch(e){}}catch(e){}};
// saat hilesi koruması: görülen en büyük zaman saklanır; saat geri alınırsa ödüller durur
function nowT(){const n=Date.now();if(!S.maxT||n>S.maxT)S.maxT=n;return n}
function clockBack(){return S.maxT&&Date.now()<S.maxT-600000}
const L=(t,e)=>S.lang==='en'?e:t;
const nm=o=>S.lang==='en'?o.en:o.tr;

// ---------- audio ----------
let AC=null;
let SB=null,MB=null,NB=null;
function ac(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 if(!SB){const cmp=AC.createDynamicsCompressor();cmp.threshold.value=-16;cmp.ratio.value=4;cmp.connect(AC.destination);SB=AC.createGain();SB.connect(cmp);MB=AC.createGain();MB.connect(cmp)}}catch(e){}return AC}
function tone(f,d,type='sine',vol=.12,when=0,slide=0,bus){if(!S.snd)return;const a=ac();if(!a)return;if(!bus)f*=1+(Math.random()-.5)*.06;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(bus||SB);o.start(t);o.stop(t+d+.02)}
function noise(d,vol=.05,freq=2000,when=0,bus,q=1){if(!S.snd)return;const a=ac();if(!a)return;if(!NB){NB=a.createBuffer(1,a.sampleRate*.5|0,a.sampleRate);const ch=NB.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
 const t=a.currentTime+when,src=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();src.buffer=NB;fl.type='bandpass';fl.frequency.value=freq;fl.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);src.connect(fl).connect(g).connect(bus||SB);src.start(t);src.stop(t+d+.02)}
function duck(sec=2){if(!MB||!AC)return;const n=AC.currentTime;MB.gain.cancelScheduledValues(n);MB.gain.setValueAtTime(.35,n);MB.gain.linearRampToValueAtTime(1,n+sec)}
let lastCoinT=0;
const SFX={
 click:()=>tone(660,.06,'triangle',.1),
 coin:()=>{tone(1320,.08,'square',.05);tone(1760,.14,'square',.05,.07)},
 till:()=>{noise(.06,.09,3200,0,null,2);tone(1500,.05,'square',.05);tone(2000,.05,'square',.05,.06);tone(2600,.2,'triangle',.06,.12)},
 box:()=>{tone(160,.12,'triangle',.18,0,.6);noise(.09,.1,280,0,null,.8)},
 tick:()=>{const n=performance.now();if(n-lastCoinT<55)return;lastCoinT=n;tone(1900+Math.random()*500,.05,'triangle',.045)},
 combo:k=>{const b=[523,587,659,784,880,1046][Math.min(5,k-2)];tone(b,.09,'triangle',.09);tone(b*1.25,.09,'triangle',.09,.07);tone(b*1.5,.22,'triangle',.1,.14);noise(.18,.04,6000,.14,null,.6)},
 gold:()=>{[1318,1568,1976,2637].forEach((f,i)=>tone(f,.18,'sine',.06,i*.06));noise(.4,.03,8000,0,null,.5)},
 stock:()=>{tone(520,.06,'triangle',.1);tone(780,.08,'triangle',.1,.05)},
 angry:()=>tone(180,.35,'sawtooth',.06,0,.6),
 happy:()=>{tone(880,.08,'sine',.08);tone(1100,.1,'sine',.08,.07)},
 event:()=>{tone(523,.12,'square',.06);tone(659,.12,'square',.06,.12);tone(784,.25,'square',.06,.24)},
 level:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.2,'triangle',.1,i*.1))},
 step:()=>tone(90,.03,'triangle',.05),
 clean:()=>{noise(.22,.06,4200,0,null,.7);tone(500,.15,'sine',.04,.08,2)},
 goat:()=>{tone(420,.1,'sawtooth',.06,0,1.3);tone(400,.25,'sawtooth',.06,.12,.8)},
 err:()=>tone(150,.15,'square',.06)};
let musT=0,musI=0;
const MEL=[523,0,659,784,659,0,523,587,659,0,587,523,440,0,494,523, 587,0,698,880,698,0,587,659,784,0,698,659,587,0,523,0];
const BAS=[131,131,165,165,147,147,131,131];
let musNext=0;
function musicTick(){if(!S.mus||!S.snd||!running||paused||document.hidden){musNext=0;return}const a=ac();if(!a||a.state!=='running')return;
 const step=G&&G.rushT>0?.15:.19;if(musNext<a.currentTime)musNext=a.currentTime+.05;
 while(musNext<a.currentTime+.3){const w=musNext-a.currentTime,f=MEL[musI%MEL.length];if(f)tone(f,.18,'triangle',.035,w,0,MB);if(musI%4===0)tone(BAS[(musI/4|0)%BAS.length],.4,'sine',.06,w,0,MB);if(musI%2)noise(.03,.012,7000,w,MB,.8);musI++;musNext+=step}}
setInterval(musicTick,60);
// ---------- oyun hissi: sarsıntı + titreşim ----------
let SHK=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function feel(tier){if(tier>=1&&!RM)SHK=Math.max(SHK,tier>=2?.7:.32);if(S.vib!==false&&navigator.vibrate){try{navigator.vibrate(tier>=2?[30,40,60]:tier>=1?22:0)}catch(e){}}}
function shakeStep(dt){if(SHK<=0)return;SHK=Math.max(0,SHK-dt*1.6);const a=SHK*SHK*9,tr=SHK?`translate(${((Math.random()-.5)*a).toFixed(1)}px,${((Math.random()-.5)*a).toFixed(1)}px)`:'';cv.style.transform=ov.style.transform=tr}
function flyCoins(sx,sy,n){const ch=$('cChip');if(!ch)return;const r=ch.getBoundingClientRect(),tx=r.left+18,ty=r.top+r.height/2;n=Math.min(7,n);
 for(let i=0;i<n;i++){const d=document.createElement('i');d.className='fcoin';d.style.left=sx+'px';d.style.top=sy+'px';document.body.appendChild(d);const ox=(Math.random()-.5)*60,oy=-20-Math.random()*40;
  const an=d.animate([{transform:'translate(-50%,-50%) scale(.6)'},{transform:`translate(calc(-50% + ${ox}px),calc(-50% + ${oy}px)) scale(1.1)`,offset:.3},{transform:`translate(calc(-50% + ${tx-sx}px),calc(-50% + ${ty-sy}px)) scale(.7)`}],{duration:620+i*70,easing:'cubic-bezier(.5,0,.6,1)'});
  an.onfinish=()=>{d.remove();SFX.tick();$('coins').textContent=fmt(S.coins);ch.classList.remove('pop');void ch.offsetWidth;ch.classList.add('pop')}}}
function confetti(n=40){const cols=['#ff4e3e','#ffcf2e','#3fbf3a','#3d8bff','#b46bff','#ff8fd0'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cnf';d.style.left=(Math.random()*100)+'vw';d.style.background=cols[i%cols.length];document.body.appendChild(d);
 const dx=(Math.random()-.5)*160,rot=Math.random()*720;d.animate([{transform:'translateY(-20px) rotate(0)'},{transform:`translate(${dx}px,${innerHeight+40}px) rotate(${rot}deg)`}],{duration:1600+Math.random()*1400,easing:'cubic-bezier(.3,.2,.7,1)',delay:Math.random()*250}).onfinish=()=>d.remove()}}
function comboUI(){const el=$('combo');if(!el||!G)return;const k=G.cmb||0;if(k<2||G.cmbT<=0||!running){if(!el.hidden)el.hidden=true;return}if(el.hidden){el.hidden=false;el.firstChild.textContent='🔥 '+L('KOMBO','COMBO')}const b=el.querySelector('b');if(b.textContent!=='x'+k){b.textContent='x'+k;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}el.querySelector('i').style.width=(G.cmbT/CMBT*100).toFixed(1)+'%'}
const CMBT=7;

// ---------- 3D ----------
const cv=$('cv'),ov=$('ov'),ctx=ov.getContext('2d');let CW=0,CH=0,DPR=1,SC=60,TW=80;
const R3=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R3.outputColorSpace=THREE.SRGBColorSpace;R3.shadowMap.enabled=true;R3.shadowMap.autoUpdate=false;R3.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();const cam=new THREE.OrthographicCamera(-1,1,1,-1,1,200);
const CAMDIR=new THREE.Vector3(1,1.1,1).normalize();
const HEMI=new THREE.HemisphereLight(0xffffff,0x9a8a7a,1.7);scene.add(HEMI);
const sun=new THREE.DirectionalLight(0xfff4e0,2.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
const WALLH=1.05;
function resize(){DPR=Math.min(DPRMAX,window.devicePixelRatio||1);CW=innerWidth;CH=innerHeight;R3.setPixelRatio(DPR);R3.setSize(CW,CH,false);ov.width=CW*DPR;ov.height=CH*DPR;layoutCam()}
function layoutCam(){if(!G)return;const W=G.W,H=G.H,c=new THREE.Vector3(W/2,0,H/2);
 cam.position.copy(c).addScaledVector(CAMDIR,60);cam.lookAt(c);cam.updateMatrixWorld();
 const pts=[[-.6,0,-.6],[W,0,-.6],[-.6,0,H],[W+.9,0,H+.3],[-.6,WALLH,-.6],[W,WALLH,-.6],[-.6,WALLH,H]].map(p=>new THREE.Vector3(...p).applyMatrix4(cam.matrixWorldInverse));
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
 const land=CW>CH,top=land?34:58,bot=land?2:84,lm=land?6:6,rm=land?6:6;
 const fit=Math.min((CW-lm-rm)/(x1-x0),(CH-top-bot)/(y1-y0+.25));
 ZOOM=land?1:Math.min(1.4,Math.max(1,(CH-top-bot)/((y1-y0+.25)*fit)*.62));SC=fit*ZOOM;
 const cx=(x0+x1)/2,cy=(y0+y1)/2+.1,scx=(lm+CW-rm)/2,scy=(top+CH-bot)/2;
 VB={x0,x1,y0,y1,top,bot,lm,rm,cx,cy,scx,scy};CAMC=null;
 cam.left=cx-scx/SC;cam.right=cx+(CW-scx)/SC;cam.top=cy+scy/SC;cam.bottom=cy-(CH-scy)/SC;cam.updateProjectionMatrix();if(ZOOM>1)camFollow(1);
 TW=SC*1.3;
 sun.position.set(W/2-5,16,H/2+7);sun.target.position.set(W/2,0,H/2);const s=sun.shadow.camera,m=Math.max(W,H);s.left=-m;s.right=m;s.top=m;s.bottom=-m;s.near=1;s.far=60;s.updateProjectionMatrix()}
let ZOOM=1,VB=null,CAMC=null;const _cf=new THREE.Vector3();
function camFollow(k){if(ZOOM<=1||!VB||!G)return;const p=G.player;_cf.set(p.x,0,p.y).applyMatrix4(cam.matrixWorldInverse);
 const hw=CW/2/SC,hh=CH/2/SC,b=VB;
 const clamp=(v,a,z)=>a>z?(a+z)/2:Math.max(a,Math.min(z,v));
 const tx=clamp(_cf.x,b.x0-b.lm/SC+hw,b.x1+b.rm/SC-hw),ty=clamp(_cf.y-.3,b.y0-b.bot/SC+hh,b.y1+b.top/SC-hh);
 if(!CAMC)CAMC={x:tx,y:ty};if(MANUAL){CAMC.x=clamp(CAMC.x,b.x0-b.lm/SC+hw,b.x1+b.rm/SC-hw);CAMC.y=clamp(CAMC.y,b.y0-b.bot/SC+hh,b.y1+b.top/SC-hh)}else{CAMC.x+=(tx-CAMC.x)*k;CAMC.y+=(ty-CAMC.y)*k}
 cam.left=CAMC.x-hw;cam.right=CAMC.x+hw;cam.top=CAMC.y+hh;cam.bottom=CAMC.y-hh;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
const _v=new THREE.Vector3();
function P3(x,y,z){_v.set(x,y,z).project(cam);return[(_v.x+1)/2*CW,(1-_v.y)/2*CH]}
const P=(c,r,h=0)=>P3(c,h,r);

// ---------- models ----------
const MODELS={},CLIPS={};let KS=1,CHAR_H=.6,MH=1;const CS=1.6,HEAD=1.32,PHEAD=1.18;
const MLIST=[...['floor','wall','wall-window','wall-corner','column','shelf-boxes','shelf-bags','shelf-end','display-bread','display-fruit','freezer','freezers-standing','cash-register','shopping-cart','shopping-basket','bottle-return','fence','character-employee'].map(n=>['market',n]),
 ...['male','female'].flatMap(g=>['a','b','c','d','e','f'].map(l=>['chars',`character-${g}-${l}`]))];
if(window.__EMB)THREE.DefaultLoadingManager.setURLModifier(u=>{for(const k in window.__EMB)if(u.endsWith(k))return window.__EMB[k];return u});
async function loadModels(onp){const ld=new GLTFLoader();let n=0;
 if(window.__MJ){const ol=new THREE.ObjectLoader(),ks=Object.keys(window.__MJ.m);for(const k of ks){const v=window.__MJ.m[k],sc=await ol.parseAsync(v.o);sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});MODELS[k]={scene:sc,animations:v.a.map(c=>THREE.AnimationClip.parse(c))};onp(.3+.7*++n/ks.length)}}else{
 const PK=await(await fetch('models/pack.json')).json();onp(.3);
 await Promise.all(MLIST.map(([d,name])=>{const s=atob(PK[d+'/'+name]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return ld.parseAsync(u.buffer,`models/${d}/`).then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});MODELS[name]=g;onp(.3+.7*++n/MLIST.length)})}))}
 const b=new THREE.Box3().setFromObject(MODELS.floor.scene);KS=1/(b.max.x-b.min.x);
 const cb=new THREE.Box3().setFromObject(MODELS['character-employee'].scene);MH=cb.max.y-cb.min.y;CHAR_H=MH*KS*CS*1.1}
function inst(name){const o=MODELS[name].scene.clone(true);const w=new THREE.Group();o.scale.setScalar(KS);w.add(o);return w}
function clipOf(model,name){const k=model+'|'+name;if(CLIPS[k])return CLIPS[k];const g=MODELS[model];let c;
 if(name.endsWith('-noarms')){const base=g.animations.find(a=>a.name===name.slice(0,-7));c=base.clone();c.name=name;c.tracks=c.tracks.filter(t=>!/^arm-/.test(t.name))}
 else c=g.animations.find(a=>a.name===name)||g.animations[0];
 return CLIPS[k]=c}
// ---------- çizgi film görünümü: toon gölge + kontur + büyük kafa ----------
let GRAD=null,OUTM=null;const TOONM=new Map(),ONORM=new WeakMap();
function gradTex(){const d=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t}
function outMat(){const m=new THREE.MeshBasicMaterial({color:'#2a1c14',side:THREE.BackSide});const w=(MH*.03).toFixed(5);
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 onorm;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += onorm * '+w+';')};return m}
function smoothNorm(g){let a=ONORM.get(g);if(a)return a;const P=g.attributes.position,N=g.attributes.normal,acc=new Map(),key=i=>P.getX(i).toFixed(4)+','+P.getY(i).toFixed(4)+','+P.getZ(i).toFixed(4);
 for(let i=0;i<P.count;i++){const k=key(i);const v=acc.get(k)||[0,0,0];v[0]+=N.getX(i);v[1]+=N.getY(i);v[2]+=N.getZ(i);acc.set(k,v)}
 const arr=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const v=acc.get(key(i)),l=Math.hypot(...v)||1;arr[i*3]=v[0]/l;arr[i*3+1]=v[1]/l;arr[i*3+2]=v[2]/l}
 g.setAttribute('onorm',new THREE.BufferAttribute(arr,3));ONORM.set(g,1);return 1}
function toonify(root){GRAD=GRAD||gradTex();OUTM=OUTM||outMat();const ms=[];root.traverse(n=>{if(n.isMesh&&!n.userData.ol)ms.push(n)});
 for(const m of ms){const om=m.material;let t=TOONM.get(om.uuid);if(!t){t=new THREE.MeshToonMaterial({map:om.map,color:om.color.clone().multiplyScalar(1.08),gradientMap:GRAD});TOONM.set(om.uuid,t)}m.material=t;
  smoothNorm(m.geometry);let ol;if(m.isSkinnedMesh){ol=new THREE.SkinnedMesh(m.geometry,OUTM);ol.bind(m.skeleton,m.bindMatrix)}else ol=new THREE.Mesh(m.geometry,OUTM);
  ol.userData.ol=1;ol.castShadow=false;ol.position.copy(m.position);ol.quaternion.copy(m.quaternion);ol.scale.copy(m.scale);m.parent.add(ol)}}
function bigHead(ch){if(ch.head===undefined)ch.head=ch.o.getObjectByName('head')||null;if(ch.head)ch.head.scale.setScalar(ch.hs||HEAD)}
function mkChar(model,scale=1){const o=skClone(MODELS[model].scene);toonify(o);const w=new THREE.Group();o.scale.setScalar(KS*scale*CS);w.add(o);return{w,o,model,mixer:new THREE.AnimationMixer(o),cur:null,hold:null,yaw:0,box:null}}
function anim(ch,name,fade=.18){if(ch.cur===name)return;const a=ch.mixer.clipAction(clipOf(ch.model,name));a.enabled=true;a.setEffectiveWeight(1);a.reset().fadeIn(fade).play();if(ch.act)ch.act.fadeOut(fade);ch.act=a;ch.cur=name}
function holdAnim(ch,on){if(on&&!ch.hold){ch.hold=ch.mixer.clipAction(clipOf(ch.model,'holding-both'));ch.hold.reset().fadeIn(.15).play();ch.box=boxMesh(.25);ch.box.position.set(0,CHAR_H*.42,.22);ch.w.add(ch.box)}
 else if(!on&&ch.hold){ch.hold.fadeOut(.15);ch.hold=null;ch.w.remove(ch.box);ch.box=null}}
const MAT={};const mat=(c,o={})=>MAT[c+JSON.stringify(o)]||(MAT[c+JSON.stringify(o)]=new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}));
function boxMesh(s){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(s,s*.75,s*.8),mat('#c99a5e'));b.castShadow=true;g.add(b);const t=new THREE.Mesh(new THREE.BoxGeometry(s*.22,s*.76,s*.81),mat('#e8d6a0'));g.add(t);return g}
// karakter modelleri
const TYPEM={normal:['male-a','male-c','male-e','male-f','female-a','female-b','female-d','female-e','female-f'],impatient:['male-f','female-a'],child:['female-b','male-f'],elderly:['female-c','male-b'],rich:['male-d','female-d'],angry:['male-a','female-f'],funny:['male-c','male-e']};
const typeModel=t=>'character-'+pick(TYPEM[t]||TYPEM.normal);
const playerModel=()=>(SKINS.find(s=>s.id===S.skin)||SKINS[0]).m;

// ---------- static world ----------

// ---- Dolu market rafı (prosedürel) ----
const PALS={meyve:['#e53935','#ff9800','#8bc34a','#fdd835','#c62828','#7cb342'],firin:['#c98a3e','#b5712c','#e0aa5c','#d49440','#a8652a'],icecek:['#e53935','#1e88e5','#43a047','#fb8c00','#8e24aa','#00acc1','#fdd835'],atistir:['#e53935','#fdd835','#1e88e5','#fb8c00','#43a047','#8e24aa'],donuk:['#ffffff','#f48fb1','#81d4fa','#fff59d','#ce93d8','#a5d6a7']};
const PGEO={};function prodGeo(d){if(PGEO[d])return PGEO[d];let g;
 if(d==='meyve')g=new THREE.IcosahedronGeometry(.052,0);
 else if(d==='firin'){g=new THREE.CapsuleGeometry(.042,.09,2,5);g.rotateX(Math.PI/2)}
 else if(d==='icecek'){g=new THREE.CylinderGeometry(.034,.038,.2,6);g.translate(0,.1,0)}
 else if(d==='atistir'){g=new THREE.BoxGeometry(.12,.17,.07);g.translate(0,.085,0)}
 else{g=new THREE.CylinderGeometry(.05,.045,.09,6);g.translate(0,.045,0)}
 return PGEO[d]=g}
const shelfTier=()=>{const l=S.up.cap;return l>=5?3:l>=3?2:l>=1?1:0};
const TIER_SH=[.7,.98,1.22,1.46],TIER_LV=[[.1,.4],[.1,.4,.7],[.1,.37,.64,.91],[.1,.36,.62,.88,1.14]];
function shelfMesh(dept,seed,endL=true,endR=true,tier=1){const g=new THREE.Group(),col=DEPTS.find(x=>x.id===dept).col,fr=dept==='donuk';
 const SH=TIER_SH[tier],WD=1.0,DP=.56,LV=TIER_LV[tier];
 const bx=(w,h,d,c,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(o)Object.assign(m.material,{});g.add(m);return m};
 bx(WD,.08,DP,fr?'#5f7d95':'#59657a',0,.04,0);                       // kaide
 bx(WD,SH-.08,.04,fr?'#dff4ff':'#e8ebf0',0,SH/2+.04,0);              // orta panel
 if(endL)bx(.05,SH,DP,col,-WD/2+.025,SH/2,0);if(endR)bx(.05,SH,DP,col,WD/2-.025,SH/2,0);     // renkli yan paneller
 for(const y of LV)bx(WD-.06,.025,DP,fr?'#b9d7ea':'#c5ccd8',0,y,0);   // raflar
 bx(WD,.06,DP*.6,col,0,SH+.03,0);                                     // üst şerit
 if(tier>=2){bx(WD*.9,.2,.05,col,0,SH+.16,0);bx(WD*.78,.13,.055,'#fffbee',0,SH+.16,0)}   // reyon tabelası
 if(tier>=3){const lm=new THREE.Mesh(new THREE.BoxGeometry(WD-.08,.025,.03),new THREE.MeshStandardMaterial({color:'#fff6c8',emissive:'#ffe27a',emissiveIntensity:1.2}));for(const z of[DP/2-.02,-DP/2+.02]){const m=lm.clone();m.position.set(0,SH-.04,z);g.add(m)}
  for(const y of LV)for(const z of[DP/2,-DP/2])bx(WD-.08,.035,.012,'#ffcf2e',0,y-.015,z)}   // ışık + fiyat şeridi
 if(fr){const gm=new THREE.MeshStandardMaterial({color:'#bfe9ff',transparent:true,opacity:.28,roughness:.1});for(const z of[DP/2,-DP/2]){const m=new THREE.Mesh(new THREE.BoxGeometry(WD-.06,SH-.12,.015),gm);m.position.set(0,SH/2+.06,z);g.add(m)}}
 if(dept==='meyve')for(const y of LV)for(const z of[.14,-.14])bx(WD-.1,.06,.22,'#b9824a',0,y+.04,z); // kasalar
 const geo=prodGeo(dept),pal=PALS[dept],pos=[];
 const cols=dept==='meyve'?8:dept==='atistir'?6:dept==='firin'?6:dept==='donuk'?7:9;
 const rows=dept==='meyve'?[.2,.11,-.11,-.2]:[.17,.06,-.06,-.17];
 let rs=seed*9301+49297;const rnd=()=>(rs=(rs*9301+49297)%233280)/233280;
 for(let li=0;li<LV.length;li++)for(const z of rows)for(let i=0;i<cols;i++){const x=-WD/2+.07+(WD-.14)*(i+.5)/cols;
  const y=LV[li]+.013+(dept==='meyve'?.11:dept==='firin'?.045:0);pos.push({x:x+(rnd()-.5)*.02,y,z,ry:(rnd()-.5)*(dept==='atistir'?.4:.2),c:pal[Math.floor(rnd()*pal.length)],o:rnd()+(2-li)*.0});
  if(dept==='meyve'&&z!==rows[0]&&z!==rows[3]&&i%2===0)pos.push({x,y:y+.07,z:z*.5,ry:0,c:pal[Math.floor(rnd()*pal.length)],o:rnd()})}
 // üst raftan başlayarak boşalsın: önce alt raflar dolu kalır
 pos.sort((a,b)=>(a.y-b.y)||(a.o-b.o));
 const BIG=1.25;const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.6}),pos.length);im.castShadow=true;
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(1,1,1),v=new THREE.Vector3(),C=new THREE.Color();
 pos.forEach((p,i)=>{e.set(0,p.ry,0);q.setFromEuler(e);v.set(p.x,p.y,p.z);sc.setScalar(BIG);M.compose(v,q,sc);im.setMatrixAt(i,M);im.setColorAt(i,C.set(p.c))});
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=false;im.receiveShadow=false;g.add(im);g.userData.im=im;g.userData.total=pos.length;
 return g}

// ---- Şehir ve giriş ----
let CARS=[],BALLOONS=[];
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function textSign(txt,bg,fg,w=1,h=.24){const t=canvasTex(512,124,(x,W,H)=>{x.fillStyle=bg;x.beginPath();x.roundRect(4,4,W-8,H-8,26);x.fill();x.lineWidth=8;x.strokeStyle='#fff';x.stroke();x.font="800 74px 'Baloo 2',sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillStyle=fg;x.fillText(txt,W/2,H/2+4)});
 return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true}))}
let PAVE=null;function paveMat(rx,ry){if(!PAVE)PAVE=canvasTex(128,128,(x,W,H)=>{x.fillStyle='#dcd7ce';x.fillRect(0,0,W,H);x.strokeStyle='#c6bfb3';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(W,i*32);x.stroke()}for(let r=0;r<4;r++)for(let i=0;i<=2;i++){const o=(r%2)*32;x.beginPath();x.moveTo(o+i*64,r*32);x.lineTo(o+i*64,r*32+32);x.stroke()}});
 const t=PAVE.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.needsUpdate=true;return new THREE.MeshStandardMaterial({map:t,roughness:.95})}
function plane(w,d,m,x,y,z){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),typeof m==='string'?mat(m):m);p.rotation.x=-Math.PI/2;p.position.set(x,y,z);p.receiveShadow=true;world.add(p);return p}
function wbox(w,h,d,c,x,y,z,parent=world){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?mat(c):c);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function lamp(x,z){const g=new THREE.Group();wbox(.07,1.5,.07,'#3b4250',0,.75,0,g);wbox(.32,.05,.05,'#3b4250',.13,1.48,0,g);
 const b=new THREE.Mesh(new THREE.BoxGeometry(.16,.07,.12),new THREE.MeshStandardMaterial({color:'#fff6c8',emissive:'#ffd54a',emissiveIntensity:.7}));b.position.set(.26,1.43,0);g.add(b);wbox(.14,.06,.14,'#2b313c',0,.03,0,g);g.position.set(x,0,z);world.add(g);return g}
function planter(x,z,s=1){const g=new THREE.Group();wbox(.36*s,.24*s,.36*s,'#b5653a',0,.12*s,0,g);wbox(.3*s,.04,.3*s,'#6b4423',0,.24*s,0,g);
 const cs=['#ff5d8f','#ffd23f','#ff8a3d','#c86bfa','#ffffff'];const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.17*s,0),mat('#4cae4c',{flatShading:true}));bush.position.y=.36*s;g.add(bush);
 for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.045*s,0),mat(cs[i]));const a=i*1.26;f.position.set(Math.cos(a)*.13*s,.42*s+(i%2)*.05,Math.sin(a)*.13*s);g.add(f)}g.position.set(x,0,z);world.add(g);return g}
function bench(x,z,ry){const g=new THREE.Group();for(const y of[.22,.3])wbox(.7,.03,.09,'#c98a4b',0,y,y===.22?0:-.06,g);wbox(.7,.03,.09,'#c98a4b',0,.22,.1,g);wbox(.7,.12,.03,'#c98a4b',0,.36,-.13,g);for(const sx of[-.3,.3])wbox(.04,.22,.28,'#3b4250',sx,.11,0,g);g.position.set(x,0,z);g.rotation.y=ry;world.add(g)}
function bin(x,z){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.1,.34,10),mat('#3f9b5a'));c.position.y=.17;c.castShadow=true;g.add(c);const l=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.04,10),mat('#2f7a46'));l.position.y=.36;g.add(l);g.position.set(x,0,z);world.add(g)}
function hydrant(x,z){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.26,8),mat('#e0392a'));c.position.y=.13;c.castShadow=true;g.add(c);wbox(.2,.05,.05,'#e0392a',0,.17,0,g);const t=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),mat('#e0392a'));t.position.y=.26;g.add(t);g.position.set(x,0,z);world.add(g)}
function carMesh(col){const g=new THREE.Group();wbox(.9,.22,.44,col,0,.2,0,g);wbox(.5,.18,.4,col,-.04,.4,0,g);
 const gl=mat('#2b3f5c');wbox(.02,.13,.34,gl,.22,.41,0,g);wbox(.02,.13,.34,gl,-.3,.41,0,g);wbox(.42,.13,.02,gl,-.04,.41,.205,g);wbox(.42,.13,.02,gl,-.04,.41,-.205,g);
 for(const[x,z]of[[.28,.2],[-.28,.2],[.28,-.2],[-.28,-.2]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.07,10),mat('#222'));w.rotation.x=Math.PI/2;w.position.set(x,.09,z);g.add(w)}
 wbox(.02,.05,.08,mat('#fff3a0'),.455,.24,.13,g);wbox(.02,.05,.08,mat('#fff3a0'),.455,.24,-.13,g);return g}
function building(w,d,h,col,label,awn,signBg){const g=new THREE.Group();wbox(w,h,d,col,0,h/2,0,g);wbox(w+.08,.08,d+.08,'#5d6472',0,h+.04,0,g);wbox(.3,.16,.25,'#aab2bf',w*.2,h+.16,-d*.15,g);
 const glass=new THREE.MeshStandardMaterial({color:'#6fb4e0',roughness:.15,metalness:.1});
 wbox(w*.55,.42,.03,glass,-w*.12,.36,d/2+.01,g);wbox(w*.57,.04,.04,'#fff',-w*.12,.58,d/2+.02,g);wbox(.26,.56,.03,'#7a4a2b',w*.32,.28,d/2+.01,g);
 for(let y=1.05;y<h-.25;y+=.48)for(let i=0;i<Math.max(2,Math.floor(w/.6));i++){const n=Math.max(2,Math.floor(w/.6));const x=-w/2+(w)*(i+.5)/n;wbox(.24,.26,.03,glass,x,y,d/2+.01,g);wbox(.28,.04,.05,'#fff',x,y-.15,d/2+.02,g)}
 const n=Math.max(4,Math.round(w/.22));for(let i=0;i<n;i++){const st=wbox(w/n+.002,.02,.36,i%2?'#ffffff':awn,-w/2+(i+.5)*w/n,.78,d/2+.16,g);st.rotation.x=.45}
 const sg=textSign(label,signBg,'#fff',Math.min(w*.8,1.4),.26);sg.position.set(0,.98,d/2+.03);g.add(sg);return g}
function buildCity(W,H){CARS=[];
 const grass=new THREE.Mesh(new THREE.PlaneGeometry(120,120),mat('#7ccf5e'));grass.rotation.x=-Math.PI/2;grass.position.set(W/2,-.03,H/2);grass.receiveShadow=true;world.add(grass);
 const X0=-6.5,Z0=-6.5,X1=W+3.4,Z1=H+2;               // kaldırım alanı
 plane(X1-X0,Z1-Z0,paveMat((X1-X0)/1.2,(Z1-Z0)/1.2),(X0+X1)/2,-.012,(Z0+Z1)/2);
 const RW=3;const asph='#555c68';
 plane(140,RW,asph,W/2,-.011,Z1+RW/2);                 // ön yol
 plane(RW,140,asph,X1+RW/2,-.0115,H/2-40+Z1);           // yan yol
 plane(RW,RW,asph,X1+RW/2,-.0105,Z1+RW/2);
 const curb='#b9b4aa';wbox(X1-X0+60,.06,.1,curb,(X0+X1)/2-30,.03,Z1+.05);wbox(.1,.06,Z1-Z0+60,curb,X1+.05,.03,(Z0+Z1)/2-30);
 for(let i=-30;i<40;i++){if(Math.abs(i*1.6-(X1+RW/2))<RW/2+.4)continue;plane(.8,.1,'#f4f4f4',i*1.6,-.009,Z1+RW/2)}
 for(let i=-40;i<10;i++){const z=Z1-1-i*-1.6;if(Math.abs(z-(Z1+RW/2))<RW/2+.4)continue;plane(.1,.8,'#f4f4f4',X1+RW/2,-.009,i*1.6+Z1-8)}
 for(let k=0;k<6;k++)plane(.22,RW*.8,'#f4f4f4',X1+.5+k*.4,-.008,Z1+RW/2);  // yaya geçidi (ön yol)
 for(let k=0;k<6;k++)plane(RW*.8,.22,'#f4f4f4',X1+RW/2,-.008,H-2.2+k*.4);  // yaya geçidi (yan yol, kapı hizası)
 // karşı kaldırımlar
 plane(60,2,paveMat(50,2),W/2,-.012,Z1+RW+1);plane(2,60,paveMat(2,50),X1+RW+1,-.012,H/2-20);
 for(let i=0;i<8;i++){const t=tree(.7+((i*37)%10)/40);t.position.set(-6+i*2.6,0,Z1+RW+1.1);world.add(t)}
 for(let i=0;i<7;i++){const t=tree(.7+((i*53)%10)/40);t.position.set(X1+RW+1.1,0,H+1-i*2.6);world.add(t)}
 // arka ve sol sıra dükkanlar
 const SH=[['FIRIN','#f6d7a7','#e0392a','#c0532a'],['KAFE','#cfe8d6','#2e8b57','#2e8b57'],['ECZANE','#e8eef7','#2f9e44','#2f9e44'],['OYUNCAK','#ffe08a','#3a7bd5','#3a7bd5'],['ÇİÇEKÇİ','#f7c6d9','#d6336c','#d6336c'],['BERBER','#d9e2f2','#e0392a','#1d4f91'],['KİTAP','#e9d5c2','#7b4ea3','#7b4ea3'],['PASTANE','#fbe3ee','#e8590c','#e8590c']];
 let si=0,x=-1.6;while(x<X1-1){const w=2.1+((si*7)%3)*.35,h=1.5+((si*5)%4)*.35,[lb,c,a,b]=SH[si%SH.length];const o=building(w,1.6,h,c,lb,a,b);o.position.set(x+w/2,0,-2.6);world.add(o);x+=w+.12;si++}
 let z=-0.4;while(z<H+.5){const w=2.1+((si*7)%3)*.35,h=1.5+((si*5)%4)*.35,[lb,c,a,b]=SH[si%SH.length];const o=building(w,1.6,h,c,lb,a,b);o.rotation.y=Math.PI/2;o.position.set(-3.7,0,z+w/2);world.add(o);z+=w+.12;si++}
 // sokak eşyaları
 for(let x=-4;x<X1;x+=3.2)lamp(x,Z1-.25);for(let z=H-4.5;z>-5;z-=3.2)lamp(X1-.25,z);
 for(let x=-5.2;x<X1-1;x+=3.2){planter(x+1.6,Z1-.35,.9)}
 bench(1.8,H+1.35,0);bench(W*.55,H+1.35,0);bin(3.1,H+1.6);bin(X1-.35,H-4.2);hydrant(X1-.3,1);
 bench(X1-.5,2.5,-Math.PI/2);planter(X1-.4,3.6);
 for(let x=-5.3;x<-1.2;x+=1.3)planter(x,-1.35,.8);for(let z=0.2;z<H-1;z+=1.3)planter(-1.45,z,.7);
 // arabalar
 const cc=['#e53935','#1e88e5','#fdd835','#43a047','#fb8c00','#8e24aa','#ffffff','#00acc1'];
 for(let i=0;i<4;i++){const o=carMesh(cc[i]);world.add(o);CARS.push({o,ax:'x',lane:Z1+(i%2?RW*.72:RW*.28),dir:i%2?-1:1,p:-12+i*9,sp:1.6+i*.25})}
 for(let i=0;i<3;i++){const o=carMesh(cc[4+i]);world.add(o);CARS.push({o,ax:'z',lane:X1+(i%2?RW*.28:RW*.72),dir:i%2?-1:1,p:-14+i*8,sp:1.4+i*.3})}
 CARS.range={x:[-16,X1+16],z:[-18,Z1+14]}}
function updCity(dt){for(const c of CARS){const[a,b]=CARS.range[c.ax];c.p+=c.dir*c.sp*dt;if(c.p>b)c.p=a;if(c.p<a)c.p=b;
  if(c.ax==='x'){c.o.position.set(c.p,0,c.lane);c.o.rotation.y=c.dir>0?0:Math.PI}else{c.o.position.set(c.lane,0,c.p);c.o.rotation.y=c.dir>0?-Math.PI/2:Math.PI/2}}
 for(const b of BALLOONS){b.o.position.y=b.y+Math.sin(tt*1.6+b.ph)*.04;b.o.rotation.z=Math.sin(tt*1.2+b.ph)*.08}}
function buildEntrance(W,H){BALLOONS=[];const g=new THREE.Group();
 const z0=H-1,z1=H;                       // kapı boşluğu
 for(const z of[z0-.04,z1+.04]){wbox(.09,1.2,.09,'#e0392a',0,.6,z,g);wbox(.13,.08,.13,'#ffffff',0,1.2,z,g)}
 wbox(.1,.1,z1-z0+.2,'#ffffff',0,1.22,(z0+z1)/2,g);
 const n=7;for(let i=0;i<n;i++){const st=wbox(.62,.025,(z1-z0+.3)/n+.002,i%2?'#ffffff':'#e0392a',.27,1.17,z0-.15+(i+.5)*(z1-z0+.3)/n,g);st.rotation.z=-.42}
 for(let i=0;i<n;i++){const v=new THREE.Mesh(new THREE.ConeGeometry((z1-z0+.3)/n/2,.12,3),mat(i%2?'#ffffff':'#e0392a'));v.rotation.x=Math.PI;v.position.set(.55,.99,z0-.15+(i+.5)*(z1-z0+.3)/n);g.add(v)}
 const sg=textSign('GİRİŞ','#2f9e44','#fff',.8,.22);sg.rotation.y=Math.PI/2;sg.position.set(.07,1.42,(z0+z1)/2);g.add(sg);
 const mat2=wbox(.7,.012,.86,'#2f6f4f',.45,.006,(z0+z1)/2,g);mat2.castShadow=false;wbox(.6,.013,.7,'#3f8a63',.45,.007,(z0+z1)/2,g).castShadow=false;
 g.position.set(W+.02,0,0);world.add(g);
 // balonlar
 const bc=['#ff4d6d','#ffd23f','#4dabf7','#69db7c','#c77dff'];
 for(const[bz,k]of[[z0-.04,0],[z1+.04,1]])for(let i=0;i<3;i++){const o=new THREE.Group();const s=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),new THREE.MeshStandardMaterial({color:bc[(i+k*2)%5],roughness:.3}));s.scale.y=1.18;o.add(s);
  const str=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.45,3),mat('#ffffff'));str.position.y=-.33;o.add(str);const y=1.55+i*.13;o.position.set(W+.02+(i-1)*.12,y,bz+(i-1)*.08);world.add(o);BALLOONS.push({o,y,ph:i+k*2})}
 // meyve tezgahı (dışarıda)
 const f=new THREE.Group();wbox(.9,.42,.5,'#9b6a3e',0,.21,0,f);
 const fc=['#e53935','#ff9800','#fdd835','#7cb342'];for(let i=0;i<4;i++){wbox(.2,.08,.42,'#c99a5e',-.33+i*.22,.47,0,f);for(let k=0;k<6;k++){const a=new THREE.Mesh(new THREE.IcosahedronGeometry(.045,0),mat(fc[i]));a.position.set(-.33+i*.22+((k%2)-.5)*.08,.55+(k>3?.04:0),-.15+(k%3)*.15);a.castShadow=true;f.add(a)}}
 for(const z of[-.24,.24])wbox(.04,.9,.04,'#7a4a2b',-.42,.45,z,f),wbox(.04,.9,.04,'#7a4a2b',.42,.45,z,f);
 for(let i=0;i<6;i++)wbox(.95/6,.02,.6,i%2?'#ffffff':'#2f9e44',-.475+(i+.5)*.95/6,.92,0,f);
 f.position.set(W+.9,0,H+.95);world.add(f);
 planter(W+.35,z0-.45);planter(W+.35,z1+.4)}
let world=null;const shelfObj=new Map();
function rot(o,y){o.rotation.y=y;return o}
let FLOORM=null;
// ---------- dekorasyon ----------
const DEC=[{k:'floor',tr:'Zemin',en:'Floor',it:[{id:'bej',c:'#ffe6c4',p:0,tr:'Bej',en:'Beige'},{id:'nane',c:'#c9f2d8',p:80,tr:'Nane',en:'Mint'},{id:'gok',c:'#cfe3ff',p:120,tr:'Gök',en:'Sky'},{id:'pembe',c:'#ffd3e3',p:150,tr:'Pembe',en:'Pink'},{id:'lav',c:'#e2d4ff',p:180,tr:'Lavanta',en:'Lavender'},{id:'altin',c:'#ffe08a',p:260,tr:'Altın',en:'Gold'}]},
 {k:'wall',tr:'Duvar',en:'Walls',it:[{id:'std',c:'#ffffff',p:0,tr:'Klasik',en:'Classic'},{id:'krem',c:'#ffe9bd',p:100,tr:'Krem',en:'Cream'},{id:'mavi',c:'#a9cfff',p:140,tr:'Mavi',en:'Blue'},{id:'yesil',c:'#b6ecb0',p:140,tr:'Yeşil',en:'Green'},{id:'mor',c:'#d6b8ff',p:180,tr:'Mor',en:'Purple'},{id:'mercan',c:'#ffb4a2',p:220,tr:'Mercan',en:'Coral'}]},
 {k:'sign',tr:'Tabela',en:'Sign',it:[{id:'kirmizi',c:'#e0392a',p:0,tr:'Kırmızı',en:'Red'},{id:'mavi',c:'#2f7de1',p:120,tr:'Mavi',en:'Blue'},{id:'yesil',c:'#2fa84f',p:120,tr:'Yeşil',en:'Green'},{id:'mor',c:'#8a4ae0',p:160,tr:'Mor',en:'Purple'},{id:'siyah',c:'#26262c',p:240,tr:'Siyah-Altın',en:'Black-Gold'}]},
 {k:'orn',multi:1,tr:'Süsler',en:'Decorations',it:[{id:'bitki',e:'🪴',p:150,tr:'Bitkiler',en:'Plants'},{id:'balon',e:'🎈',p:200,tr:'Balonlar',en:'Balloons'},{id:'hali',e:'🟥',p:250,tr:'Kırmızı halı',en:'Red carpet'},{id:'isik',e:'💡',p:300,tr:'Işık zinciri',en:'Fairy lights'}]}];
const DEC_LV=5;
function D(){return S.dec||(S.dec={floor:'bej',wall:'std',sign:'kirmizi',orn:{},own:{}})}
const decCol=k=>{const g=DEC.find(x=>x.k===k);return(g.it.find(i=>i.id===D()[k])||g.it[0]).c};
const decN=()=>Object.keys(D().own).length;
const decF=()=>1-Math.min(.2,.025*decN());
function tintObj(o,col,cache){o.traverse(n=>{if(n.isMesh&&n.material){const m=n.material;let t=cache.get(m.uuid);if(!t){t=m.clone();t.color.lerp(new THREE.Color(col),.5);t.emissive=new THREE.Color(col);t.emissiveIntensity=.42;cache.set(m.uuid,t)}n.material=t}})}
function decorate(W,H){const o=D().orn;
 if(o.bitki)for(const[x,z]of[[.42,.42],[W-.45,.42],[.4,H-1.65],[W-.45,H-3.4]]){const g=new THREE.Group();wbox(.26,.22,.26,'#c0703a',0,.11,0,g);wbox(.3,.05,.3,'#a65a2a',0,.22,0,g);
  const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.22,0),mat('#3fae4a',{flatShading:true}));l.position.y=.42;l.scale.y=1.3;g.add(l);const l2=new THREE.Mesh(new THREE.IcosahedronGeometry(.15,0),mat('#5cc35a',{flatShading:true}));l2.position.set(.08,.62,.04);g.add(l2);g.position.set(x,0,z);world.add(g)}
 if(o.balon){const bc=['#ff4d6d','#ffd23f','#4dabf7','#69db7c','#c77dff'],sw=Math.min(4,W*.42);for(const k of[-1,1])for(let i=0;i<4;i++){const b=new THREE.Group(),s=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshStandardMaterial({color:bc[(i+(k>0?2:0))%5],roughness:.3}));s.scale.y=1.18;b.add(s);
  const y=WALLH+.55+i*.12;b.position.set(W*.55+k*(sw/2+.15+i*.1),y,-.25+(i%2)*.1);world.add(b);BALLOONS.push({o:b,y,ph:i*1.3+k})}}
 if(o.hali){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.7),mat('#c92a2a'));m.rotation.x=-Math.PI/2;m.position.set(W-1.6,.035,H-.5);m.receiveShadow=true;world.add(m);
  const e=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.06),mat('#ffcf2e'));e.rotation.x=-Math.PI/2;for(const dz of[-.33,.33]){const c=e.clone();c.position.set(W-1.6,.037,H-.5+dz);world.add(c)}}
 if(o.isik){const cs=['#ff5d5d','#ffd23f','#5dc8ff','#7dff8a','#ff9df0'],geo=new THREE.SphereGeometry(.065,8,6);let i=0;const bulb=(x,y,z)=>{const c=cs[i++%5];const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.4}));m.position.set(x,y,z);m.castShadow=false;world.add(m)};
  for(let x=.3;x<W;x+=.4)bulb(x,WALLH+.06-Math.abs(Math.sin(x*3.9))*.1,-.05);for(let z=.3;z<H;z+=.4)bulb(-.05,WALLH+.06-Math.abs(Math.sin(z*3.9))*.1,z)}}
function openDecor(){if(!S.seen.dec2){S.seen.dec2=1;save()}const d=D(),h=`<button class="x" aria-label="Kapat">✕</button><div class="rib p">🎨 ${L('Dekorasyon','Decorate')}</div><p class="note" style="margin-top:0">${L(`Her yeni dekor müşterileri biraz daha sabırlı yapar. Şu an: <b>+%${Math.round((1-decF())*100)}</b> sabır`,`Each new decor makes customers a bit more patient. Now: <b>+${Math.round((1-decF())*100)}%</b> patience`)}</p>`+
 DEC.map(g=>`<h4 class="dh">${L(g.tr,g.en)}</h4><div class="dgrid">`+g.it.map(i=>{const key=g.k+':'+i.id,own=!i.p||d.own[key],on=g.multi?!!d.orn[i.id]:d[g.k]===i.id;
  return`<button class="dc${on?' on':''}" data-g="${g.k}" data-i="${i.id}" ${!own&&S.coins<i.p?'disabled':''}><span class="sw" style="${i.c?`background:${i.c}`:''}">${i.e||''}</span><b>${L(i.tr,i.en)}</b><small>${on?(g.multi?L('Açık ✓','On ✓'):L('Seçili ✓','Selected ✓')):own?(g.multi?L('Kapalı','Off'):L('Kullan','Use')):i.p+' 🪙'}</small></button>`}).join('')+'</div>').join('');
 openModal(h,b=>b.querySelectorAll('.dc').forEach(x=>x.addEventListener('click',()=>{const g=DEC.find(q=>q.k===x.dataset.g),i=g.it.find(q=>q.id===x.dataset.i),key=g.k+':'+i.id;
  if(i.p&&!d.own[key]){if(S.coins<i.p)return;S.coins-=i.p;d.own[key]=1;SFX.coin();confetti(30);feel(1);toast(L(`Yeni dekor: ${i.tr}! 🎨`,`New decor: ${i.en}! 🎨`))}else SFX.click();
  if(g.multi)d.orn[i.id]=!d.orn[i.id];else d[g.k]=i.id;FLOORM=null;buildWorld();save();openDecor()})))}
// ---------- kuryeler (önizleme) ----------
const COUR=[
 {id:'hasan',tr:'Hızlı Hasan',m:'character-male-a',helm:'#ffcf2e',vest:'#ffcf2e',box:'#e0392a',sc:'#ffcf2e'},
 {id:'yaprak',tr:'Yeşil Yaprak',m:'character-female-b',helm:'#3fbf3a',vest:'#8ce99a',box:'#2f9e44',sc:'#3fbf3a',x:'leaf'},
 {id:'turbo',tr:'Turbo Tarık',m:'character-male-c',helm:'#1c64d6',vest:'#2f7de1',box:'#f4f1ea',sc:'#1c3f8a',x:'siren'},
 {id:'pizza',tr:'Pizzacı Pelin',m:'character-female-d',helm:'#ffffff',vest:'#e0392a',box:'#e8a54b',sc:'#e0392a',x:'pizza'},
 {id:'super',tr:'Süper Kurye',m:'character-male-e',helm:'#8a4ae0',vest:'#8a4ae0',box:'#ffcf2e',sc:'#5d2aa6',x:'cape'},
 {id:'robo',tr:'Robo-K',m:'character-male-f',helm:'#c5ccd8',vest:'#9aa5b8',box:'#5dc8ff',sc:'#6b7a99',x:'robot'},
 {id:'panda',tr:'Panda Pınar',m:'character-female-a',helm:'#ffffff',vest:'#26262c',box:'#ffffff',sc:'#26262c',x:'panda'},
 {id:'noel',tr:'Noel Nuri',m:'character-male-b',helm:'#e0392a',vest:'#e0392a',box:'#2f9e44',sc:'#e0392a',x:'santa'}];
function scooterMesh(col){const g=new THREE.Group(),dk='#2a2a30';
 const wheel=z=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.08,14),mat(dk));w.rotation.z=Math.PI/2;w.position.set(0,.13,z);g.add(w);const h=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.09,10),mat('#d0d4dc'));h.rotation.z=Math.PI/2;h.position.set(0,.13,z);g.add(h)};
 wheel(.36);wheel(-.34);wbox(.22,.08,.62,col,0,.24,0,g);wbox(.24,.2,.3,col,0,.36,-.2,g);wbox(.2,.06,.3,'#3a2a22',0,.49,-.2,g);
 const st=wbox(.07,.42,.07,'#8a93a3',0,.47,.36,g);st.rotation.x=-.25;wbox(.42,.04,.05,dk,0,.68,.42,g);wbox(.12,.14,.06,col,0,.58,.42,g);
 const lt=new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),new THREE.MeshStandardMaterial({color:'#fff8c0',emissive:'#ffe27a',emissiveIntensity:1.5}));lt.position.set(0,.6,.46);g.add(lt);
 wbox(.24,.04,.22,'#8a93a3',0,.47,-.42,g);return g}
function boneWrap(ch,name){const b=ch.o.getObjectByName(name);ch.o.updateMatrixWorld(true);const ws=new THREE.Vector3();b.getWorldScale(ws);const g=new THREE.Group();g.scale.setScalar(1/ws.x);b.add(g);return[g,b]}
function courierMesh(v){const root=new THREE.Group();const sc=scooterMesh(v.sc);root.add(sc);
 const ch=mkChar(v.m,1);const a=ch.mixer.clipAction(clipOf(v.m,'drive'));a.play();ch.mixer.update(.3);bigHead(ch);root.add(ch.w);ch.w.position.set(0,.3,-.12);
 root.updateMatrixWorld(true);
 const hm=ch.o.getObjectByName('head-mesh'),hb=new THREE.Box3().setFromObject(hm,true),hs=hb.getSize(new THREE.Vector3()),hc=hb.getCenter(new THREE.Vector3());
 const[hg,hbone]=boneWrap(ch,'head');const loc=hbone.worldToLocal(hc.clone()).multiplyScalar(hbone.getWorldScale(new THREE.Vector3()).x);
 const r=Math.max(hs.x,hs.z)*.56,top=loc.y+hs.y*.2;
 const add=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=true;hg.add(m);return m};
 if(v.x!=='santa'){const hel=add(new THREE.Mesh(new THREE.SphereGeometry(r,16,10,0,Math.PI*2,0,Math.PI/2),mat(v.helm)),loc.x,top,loc.z);hel.scale.y=.85;
  const pk=add(new THREE.Mesh(new THREE.BoxGeometry(r*1.25,r*.09,r*.55),mat(v.x==='panda'?'#26262c':'#2a2a35')),loc.x,top+r*.02,loc.z+r*.92);pk.rotation.x=-.12}
 if(v.x==='siren'){add(new THREE.Mesh(new THREE.BoxGeometry(r*.5,r*.25,r*.3),new THREE.MeshStandardMaterial({color:'#ff3030',emissive:'#ff2020',emissiveIntensity:1.5})),loc.x-r*.28,top+r*.9,loc.z);add(new THREE.Mesh(new THREE.BoxGeometry(r*.5,r*.25,r*.3),new THREE.MeshStandardMaterial({color:'#3080ff',emissive:'#2060ff',emissiveIntensity:1.5})),loc.x+r*.28,top+r*.9,loc.z)}
 if(v.x==='panda'){for(const s of[-1,1])add(new THREE.Mesh(new THREE.SphereGeometry(r*.34,10,8),mat('#26262c')),loc.x+s*r*.72,top+r*.72,loc.z);}
 if(v.x==='robot'){add(new THREE.Mesh(new THREE.CylinderGeometry(r*.05,r*.05,r*.7,6),mat('#555')),loc.x,top+r*1.1,loc.z);add(new THREE.Mesh(new THREE.SphereGeometry(r*.15,8,6),new THREE.MeshStandardMaterial({color:'#ff4040',emissive:'#ff2020',emissiveIntensity:1.4})),loc.x,top+r*1.48,loc.z)}
 if(v.x==='leaf'){const l=add(new THREE.Mesh(new THREE.SphereGeometry(r*.32,8,6),mat('#2f9e44')),loc.x+r*.2,top+r*1.05,loc.z);l.scale.set(.6,1.4,.25);l.rotation.z=-.5}
 if(v.x==='santa'){const hat=add(new THREE.Mesh(new THREE.ConeGeometry(r*.95,r*1.6,14),mat('#e0392a')),loc.x,top+r*.55,loc.z);hat.rotation.x=-.25;add(new THREE.Mesh(new THREE.TorusGeometry(r*.9,r*.16,8,18),mat('#ffffff')),loc.x,top-r*.15,loc.z).rotation.x=Math.PI/2;add(new THREE.Mesh(new THREE.SphereGeometry(r*.22,8,6),mat('#ffffff')),loc.x,top+r*1.3,loc.z-r*.4);
  const bd=add(new THREE.Mesh(new THREE.SphereGeometry(r*.55,12,8),mat('#ffffff')),loc.x,loc.y-hs.y*.45,loc.z+r*.7);bd.scale.set(1.1,.7,.4)}
 // gövde: yelek + sırt kutusu
 const bm=ch.o.getObjectByName('body-mesh'),bb=new THREE.Box3().setFromObject(bm,true),bs=bb.getSize(new THREE.Vector3());
 const[tg,tb]=boneWrap(ch,'torso');const tw=hs.x*.78,th=hs.y*.62;
 const vest=new THREE.Mesh(new THREE.BoxGeometry(tw*1.02,th,tw*.62),mat(v.vest));vest.position.set(0,th*.55,0);tg.add(vest);
 if(v.x==='pizza'){for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(tw*.2,th*1.01,tw*.63),mat('#ffffff'));s.position.set(-tw*.34+i*tw*.34,th*.55,0);tg.add(s)}}
 if(v.x==='cape'){const c=new THREE.Mesh(new THREE.BoxGeometry(tw*1.1,th*1.9,tw*.06),mat('#e0392a'));c.position.set(0,-th*.2,-tw*.4);c.rotation.x=.35;tg.add(c)}
 if(v.x==='robot'){const p=new THREE.Mesh(new THREE.BoxGeometry(tw*.4,th*.3,tw*.05),new THREE.MeshStandardMaterial({color:'#5dc8ff',emissive:'#2fa0e0',emissiveIntensity:1}));p.position.set(0,th*.6,tw*.33);tg.add(p)}
 if(v.x==='santa'){const belt=new THREE.Mesh(new THREE.BoxGeometry(tw*1.06,th*.16,tw*.66),mat('#26262c'));belt.position.set(0,th*.3,0);tg.add(belt)}
 const bx=new THREE.Mesh(new THREE.BoxGeometry(tw*1.1,tw*1.05,tw*.75),mat(v.box));bx.position.set(0,th*.7,-tw*.72);tg.add(bx);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(tw*1.12,tw*.12,tw*.77),mat('#0003'));lid.position.set(0,th*.7+tw*.47,-tw*.72);tg.add(lid);
 if(v.x==='pizza'){const pz=new THREE.Mesh(new THREE.BoxGeometry(.3,.04,.3),mat('#f4e2c0'));pz.position.set(0,.53,-.44);root.add(pz)}
 toonify(sc);return root}
// ---------- kurye seçimi ----------
const COUR_UN={hasan:{n:0},yaprak:{n:5,tip:.05},turbo:{n:15,time:5},pizza:{n:30,tip:.1},super:{n:50,time:10},robo:{g:20,tip:.15},panda:{g:30,sat:2},noel:{xmas:1}};
const isXmas=()=>{const d=new Date(),m=d.getMonth(),dd=d.getDate();return(m===11&&dd>=20)||(m===0&&dd<=6)};
function CU(){return S.cour||(S.cour={sel:'hasan',own:{hasan:1}})}
const curCour=()=>COUR.find(v=>v.id===CU().sel)||COUR[0],curPerk=()=>COUR_UN[curCour().id]||{};
function courCheck(){const c=CU(),n=S.st.ord||0;for(const v of COUR){const u=COUR_UN[v.id];if(!c.own[v.id]&&u.n!=null&&n>=u.n){c.own[v.id]=1;S.seen.cour=0;toast(L(`🛵 Yeni kurye açıldı: ${v.tr}!`,`🛵 New courier: ${v.tr}!`));confetti(30)}}}
function perkTxt(u){return u.tip?L(`Bahşiş +%${u.tip*100}`,`Tip +${u.tip*100}%`):u.time?L(`Süre +${u.time} sn`,`Time +${u.time}s`):u.sat?L(`Memnuniyet +${u.sat}`,`Satisfaction +${u.sat}`):u.xmas?L('🎄 Yılbaşı kozmetiği','🎄 New Year cosmetic'):L('Klasik kurye','Classic courier')}
function openCour(){if(!S.seen.cour){S.seen.cour=1;save()}const c=CU(),n=S.st.ord||0;
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib y">🛵 ${L('Kuryeler','Couriers')}</div><p class="note" style="margin-top:0">${L(`Siparişleri seçtiğin kurye getirir. Teslimat: <b>${n}</b>`,`Your chosen courier picks up orders. Deliveries: <b>${n}</b>`)}</p><div class="dgrid cg">`+
 COUR.map(v=>{const u=COUR_UN[v.id],own=!!c.own[v.id],on=c.sel===v.id;if(u.xmas&&!own&&!isXmas())return`<div class="dc lk"><canvas data-c="${v.id}" width="180" height="180"></canvas><b>${v.tr}</b><small>🎄 ${L('20 Ara – 6 Oca','Dec 20 – Jan 6')}</small></div>`;
  const st=on?L('Seçili ✓','Selected ✓'):own?L('Seç','Select'):u.n!=null?L(`🔒 ${u.n} teslimat (${n}/${u.n})`,`🔒 ${u.n} deliveries`):u.g?`💎 ${u.g}`:L('🎄 Ücretsiz al!','🎄 Claim free!');
  return`<button class="dc${on?' on':''}${!own&&u.n!=null?' lk':''}" data-v="${v.id}" ${!own&&(u.n!=null||(u.g&&S.gems<u.g))?'disabled':''}><canvas data-c="${v.id}" width="180" height="180"></canvas><b>${v.tr}</b><small class="pk">${perkTxt(u)}</small><small>${st}</small></button>`}).join('')+'</div>';
 openModal(h,b=>{b.querySelectorAll('canvas[data-c]').forEach(cv=>{const o=courierMesh(COUR.find(v=>v.id===cv.dataset.c));o.rotation.y=.9;portraitObj(o,cv,{zoom:1.3})});
  b.querySelectorAll('[data-v]').forEach(x=>x.addEventListener('click',()=>{const id=x.dataset.v,u=COUR_UN[id];if(!c.own[id]){if(u.g){if(S.gems<u.g)return;S.gems-=u.g}else if(!(u.xmas&&isXmas()))return;c.own[id]=1;SFX.coin();confetti(30)}else SFX.click();
   c.sel=id;if(G.courO&&G.courO.ph!=='leave'){world.remove(G.courO.m);G.courO=null}save();openCour()}))})}
// sahnede kurye: sipariş gelince girişe gelir, teslimde gider
function updCour(dt){const pX=G.W+1.05,pZ=G.H-1.75;let o=G.courO;
 if(o&&o.m.parent!==world)world.add(o.m);
 if(G.ord&&!o){const m=courierMesh(curCour());m.scale.setScalar(.95);m.rotation.y=-Math.PI/2;m.position.set(pX+9,0,pZ);world.add(m);o=G.courO={m,ph:'in',t:0}}
 if(!o)return;o.t+=dt;const m=o.m,bob=()=>m.position.y=Math.abs(Math.sin(o.t*14))*.02;
 if(o.ph==='in'){m.position.x=Math.max(pX,m.position.x-dt*5);bob();if(m.position.x<=pX){o.ph='wait';SFX.happy()}}
 else if(o.ph==='wait'){m.position.y=0;if(m.rotation.y<.4)m.rotation.y=Math.min(.4,m.rotation.y+dt*4);m.rotation.z=Math.sin(o.t*2)*.02;if(!G.ord){o.ph='leave';o.t=0;m.rotation.y=Math.PI/2;m.rotation.z=0}}
 else{m.position.x+=dt*(2+o.t*3);bob();if(m.position.x>pX+12||o.t>30){world.remove(m);G.courO=null}}}
function buildWorld(){if(!MODELS.floor||!G)return;if(world)scene.remove(world);world=new THREE.Group();scene.add(world);shelfObj.clear();
 const W=G.W,H=G.H,add=(o,x,z,ry=0)=>{o.position.set(x,0,z);o.rotation.y=ry;world.add(o);return o};
 // dış zemin: şehir
 buildCity(W,H);
 // döşeme
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){const f=add(inst('floor'),c+.5,r+.5);f.traverse(n=>{if(n.isMesh){if(!FLOORM){FLOORM=n.material.clone();FLOORM.color.set(ISGYM()?'#6b7280':decCol('floor'))}n.material=FLOORM}})}
 // duvarlar
 const wc=decCol('wall'),wcache=new Map(),tw=o=>{if(wc!=='#ffffff')tintObj(o,wc,wcache);return o};
 for(let c=0;c<W;c++)tw(add(inst(c%3===1?'wall-window':'wall'),c+.5,-.3,0));
 for(let r=0;r<H;r++)tw(add(inst(r%3===1?'wall-window':'wall'),-.3,r+.5,Math.PI/2));
 add(inst('column'),-.3,-.3);
 // ön çit (kapı boşluklu)
 for(let c=0;c<W;c++)for(const d of[.5,1.02])add(inst('fence'),c+d,H+.06,0);
 for(let r=0;r<H-1;r++)for(const d of[.5,1.02])add(inst('fence'),W+.06,r+d,Math.PI/2);
 // tabela
 const sg=signMesh(Math.min(4,W*.42),decCol('sign'));sg.position.set(W*.55,WALLH+.22,-.3);world.add(sg);
 // raflar
 for(const s of G.shelves){const o=add(ISGYM()?equipMesh(s.dept.id):shelfMesh(s.dept.id,s.i+1,!G.shelves.some(o=>o.r===s.r&&o.c===s.c-1),!G.shelves.some(o=>o.r===s.r&&o.c===s.c+1),shelfTier()),s.c+.5,s.r+.5,0);
  o.traverse(n=>{n.userData.obj={k:'shelf',o:s,acc:s.acc}});bake(o,1);shelfObj.set(s,{o,im:o.userData.im,total:o.userData.total,vis:-1})}
 // duvar dibi süs rafları (hep dolu)
 if(ISGYM()){for(let c=1;c<W-1;c++){const o=gymWall(c);o.position.set(c+.5,0,.12);world.add(o)}for(let r=1;r<H-2;r++){const o=gymWall(r+1);o.rotation.y=Math.PI/2;o.position.set(.12,0,r+.5);world.add(o)}}else {const back=['icecek','icecek','donuk','donuk','atistir','atistir','icecek','donuk','firin','firin','atistir','icecek','donuk'];
  for(let c=1;c<W-1;c++){const o=shelfMesh(back[c%back.length],100+c,c===1,c===W-2);o.scale.z=.5;o.position.set(c+.5,0,.15);world.add(o)}
  const left=['firin','firin','meyve','meyve','atistir','firin','meyve','atistir'];
  for(let r=1;r<H-2;r++){const o=shelfMesh(left[r%left.length],200+r,r===1,r===H-3);o.scale.z=.5;o.rotation.y=Math.PI/2;o.position.set(.15,0,r+.5);world.add(o)}}
 // kasa
 const reg=add(inst('cash-register'),G.reg.c+.5,G.reg.r+.5,-Math.PI/2);reg.traverse(n=>n.userData.obj={k:'cash',acc:G.cash});
 // depo
 const st=new THREE.Group();[[0,0,0,.42],[.2,0,.18,.34],[-.18,0,.2,.3],[0,.32,.05,.32],[.05,.56,.08,.24]].forEach(([x,y,z,s])=>{const b=boxMesh(s);b.position.set(x,y+s*.375,z);b.rotation.y=x*3;st.add(b)});
 if(ISGYM()){st.clear();st.add(towelStore())}add(st,G.stor.c+.5,G.stor.r+.5);st.traverse(n=>n.userData.obj={k:'stor',acc:G.storAcc});
 // dış süsler + süslü giriş
 if(!ISGYM()){add(inst('bottle-return'),W+.55,H-3.3,-Math.PI/2);add(inst('shopping-cart'),W+1.5,H-2.6,-.6);add(inst('shopping-basket'),W+.5,H-2.4,.3);add(inst('freezers-standing'),-1.2,H-1,Math.PI/2)}
 buildEntrance(W,H);decorate(W,H);
 world.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){o.castShadow=o.castShadow!==false;o.receiveShadow=true}});
 for(const c of CARS){c.o.userData.dyn=1;bake(c.o,1)}for(const b of BALLOONS)b.o.userData.dyn=1;bake(world);
}
// Sabit parçaları malzemeye göre tek parçada birleştirir: çizim çağrısı sayısını büyük ölçüde düşürür
function matKey(m){if(m.map||m.type!=='MeshStandardMaterial')return m.uuid;return[m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.transparent,m.opacity,m.flatShading,m.side,m.vertexColors].join('|')}
function bake(root,loose){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),rm=[];
 const skip=o=>{for(let n=o;n&&n!==root;n=n.parent)if(!loose&&(n.userData.obj||n.userData.dyn))return true;return false};
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.visible||skip(o))return;const g=o.geometry;if(!g.attributes.position||g.morphAttributes.position)return;
  const k=matKey(o.material)+'#'+o.castShadow+o.receiveShadow+'#'+Object.keys(g.attributes).sort().join(',')+'#'+(g.index?1:0);let a=groups.get(k);if(!a)groups.set(k,a=[]);a.push(o)});
 for(const a of groups.values()){if(a.length<2)continue;const gs=[];for(const o of a){const g=o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const n in g.attributes)if(!['position','normal','uv','color'].includes(n))g.deleteAttribute(n);gs.push(g)}
  let m;try{m=mergeGeometries(gs,false)}catch(e){m=null}for(const g of gs)g.dispose();if(!m)continue;const mesh=new THREE.Mesh(m,a[0].material);mesh.castShadow=a[0].castShadow;mesh.receiveShadow=a[0].receiveShadow;if(a[0].userData.obj)mesh.userData.obj=a[0].userData.obj;root.add(mesh);for(const o of a)rm.push(o)}
 for(const o of rm)o.parent&&o.parent.remove(o)}
function tree(s){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.BoxGeometry(.14*s,.5*s,.14*s),mat('#8a5a2b'));t.position.y=.25*s;g.add(t);
 const c=new THREE.Mesh(new THREE.IcosahedronGeometry(.42*s,0),mat('#4cae4c',{flatShading:true}));c.position.y=.75*s;g.add(c);const c2=new THREE.Mesh(new THREE.IcosahedronGeometry(.3*s,0),mat('#5cc35a',{flatShading:true}));c2.position.set(.12*s,1.02*s,.05*s);g.add(c2);g.traverse(o=>o.castShadow=true);return g}
function signMesh(w,col='#e0392a'){const c=document.createElement('canvas');c.width=1024;c.height=200;const x=c.getContext('2d');x.fillStyle=col;x.beginPath();x.roundRect(6,6,1012,188,40);x.fill();x.lineWidth=10;x.strokeStyle='#fff';x.stroke();
 x.font="800 120px 'Baloo 2',sans-serif";x.textAlign='center';x.textBaseline='middle';x.lineWidth=16;x.strokeStyle='#0008';const ST=ISGYM()?'KAOS GYM':'KAOS MARKET';x.strokeText(ST,512,108);x.fillStyle='#ffcf2e';x.fillText(ST,512,108);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*200/1024),new THREE.MeshBasicMaterial({map:t,transparent:true}));return m}
function goatMesh(){const g=new THREE.Group(),wh=mat('#f4f4f4'),gr=mat('#666'),hn=mat('#8a6a3a');const B=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;g.add(b);return b};
 B(.26,.18,.4,wh,0,.24,0);for(const[x,z]of[[-.08,-.13],[.08,-.13],[-.08,.13],[.08,.13]])B(.06,.16,.06,gr,x,.08,z);
 const h=B(.16,.16,.18,wh,0,.38,.22);B(.04,.1,.04,hn,-.05,.5,.2).rotation.x=-.5;B(.04,.1,.04,hn,.05,.5,.2).rotation.x=-.5;B(.12,.06,.05,mat('#ddd'),0,.33,.31);
 B(.03,.03,.01,mat('#111'),-.05,.41,.31);B(.03,.03,.01,mat('#111'),.05,.41,.31);B(.04,.08,.04,mat('#eee'),0,.27,.3);B(.05,.06,.12,wh,0,.3,-.22);return g}
function messMesh(m){const g=new THREE.Group();const c=new THREE.Color(m.k);const sp=new THREE.Mesh(new THREE.CircleGeometry(.3,12),new THREE.MeshStandardMaterial({color:c,roughness:.3,transparent:true,opacity:.85}));sp.rotation.x=-Math.PI/2;sp.position.y=.012;sp.scale.set(1,.75,1);sp.receiveShadow=true;g.add(sp);
 for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.08,.06,.08),mat(m.k));b.position.set(Math.cos(m.s+i*2)*.18,.03,Math.sin(m.s+i*2.3)*.14);b.rotation.y=m.s+i;b.castShadow=true;g.add(b)}
 const can=boxMesh(.12);can.position.set(.05,.04,-.05);can.rotation.set(Math.PI/2,0,m.s);g.add(can);g.traverse(n=>n.userData.obj={k:'mess',o:m,acc:{c:m.c,r:m.r}});return g}

// ---------- dynamic sync ----------
const DYN=new Map();let frameId=0;
function dyn(key,make){let d=DYN.get(key);if(!d){d=make();scene.add(d.w||d);DYN.set(key,d)}d.f=frameId;return d}
function sweep(){for(const[k,d]of DYN)if(d.f!==frameId){scene.remove(d.w||d);DYN.delete(k)}}
function charAnim(e,ch,dt){const moving=e.path.length>0||(e.goal&&!at(e,e.goal[0],e.goal[1]))||e.out;
 const dx=e.x-(e.px??e.x),dz=e.y-(e.pz??e.y);e.px=e.x;e.pz=e.y;if(dx*dx+dz*dz>1e-6)ch.yaw=Math.atan2(dx,dz);else if(e.face!=null)ch.yaw=e.face;
 let d=ch.yaw-ch.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));ch.o.rotation.y+=d*Math.min(1,dt*12);
 const carry=e.carry>0;holdAnim(ch,carry);
 let a='idle';if(moving)a=e.sp>2.2?'sprint':'walk';else if(e.state==='pick'||(e.role==='player'&&e.work>0)||e.cleaning)a=(ISGYM()&&e.state==='pick'&&e.target&&GAN[e.target.dept.id])||'pick-up';else if(e.emote)a=e.emote;
 if(carry&&(a==='walk'||a==='idle'||a==='sprint'))a+='-noarms';anim(ch,a);ch.mixer.update(dt*(moving?Math.min(1.6,e.sp/1.5):1));bigHead(ch)}
let tt=0;
function draw(dt){tt+=dt;frameId++;
 // raflar stok
 const cap=capOf(S.up.cap);for(const[s,v]of shelfObj){const n=Math.min(v.total,Math.ceil(s.stock/cap*v.total));if(n!==v.vis){v.vis=n;v.im.count=n}}
 // karakterler
 const chars=[G.player,...G.emps,...G.cust];
 for(const e of chars){const ch=dyn(e,()=>{const ch=mkChar(e.model,e.sc||1);if(e.reg)regDress(ch,e.reg);if(e.role==='player'){ch.o.scale.multiplyScalar(.97);lookDress(ch)}if(S.staff&&EMP.some(q=>q.id===e.role))ch.w.traverse(n=>n.userData.obj={k:'emp',o:e});return ch});const sc=e.role==='cust'?Math.max(0,Math.min(1,(e.ina??1)))*(1-(e.fade||0)):1;ch.w.scale.setScalar(Math.max(.001,sc));ch.w.position.set(e.x,0,e.y);if(ISGYM()&&e.role==='cust'){const tg=e.state==='pick'&&e.target?GOFF[e.target.dept.id]||0:0;e.gz=(e.gz||0)+(tg-(e.gz||0))*Math.min(1,dt*8);ch.w.position.z+=e.gz}charAnim(e,ch,dt);
  if(e.role==='cust'){if(!ch.bk){const cart=e.type==='rich'||e.wants.length>=3;const b=new THREE.Group(),m=inst(cart?'shopping-cart':'shopping-basket');if(cart){m.scale.setScalar(1.25);m.position.set(0,0,.46);m.rotation.y=Math.PI/2}else{m.scale.setScalar(1.15);m.position.set(.24,.2*CS,.06)}b.add(m);ch.w.add(b);ch.bk=b;ch.cart=cart}
   ch.bk.visible=!ISGYM()&&(ch.cart||e.items>0||e.state==='pick'||e.state==='queue');ch.bk.rotation.y=ch.o.rotation.y}}
 for(const k of G.carts){const o=dyn(k,()=>{const o=ISGYM()?towelPile():inst('shopping-cart');o.rotation.y=Math.random()*6;o.traverse(n=>n.userData.obj={k:'cart',o:k});return o});o.position.set(k.c+.5,0,k.r+.5)}
 for(const m of G.messes){const o=dyn(m,()=>{const o=messMesh(m);if(m.k==='#4dabf7')o.scale.setScalar(1.7);return o});o.position.set(m.c+.5,0,m.r+.5)}
 if(G.goat){const g=G.goat,o=dyn(g,()=>{const o=goatMesh();o.traverse(n=>n.userData.obj={k:'goat'});return o});o.position.set(g.x,Math.abs(Math.sin(g.ph))*.05,g.y);const dx=g.x-(g.px??g.x),dz=g.y-(g.pz??g.y);g.px=g.x;g.pz=g.y;if(dx*dx+dz*dz>1e-6)o.rotation.y=Math.atan2(dx,dz)}
 if(G.panda){const g=G.panda,o=dyn(g,()=>{const o=pandaMesh();o.traverse(n=>n.userData.obj={k:'panda'});return o});o.position.set(g.x,(g.jump>0?Math.sin(g.jump/.35*Math.PI)*.35:0)+Math.abs(Math.sin(g.t*6))*.03,g.y);const dx=g.x-(g.px??g.x),dz=g.y-(g.pz??g.y);g.px=g.x;g.pz=g.y;if(dx*dx+dz*dz>1e-6)o.rotation.y=Math.atan2(dx,dz)}
 if(G.rival){const e=G.rival,ch=dyn(e,()=>{const ch=regDress(mkChar(e.model,1),null,RIVAL_V);ch.w.traverse(n=>n.userData.obj={k:'rival'});return ch});ch.w.position.set(e.x,0,e.y);charAnim(e,ch,dt)}
 if(G.thief){const e=G.thief,ch=dyn(e,()=>{const ch=thiefDress(mkChar(e.model,1));ch.w.traverse(n=>n.userData.obj={k:'thief'});return ch});ch.w.position.set(e.x,0,e.y);charAnim(e,ch,dt)}
 sweep();
 if(MG_ON)return;updCity(dt);camFollow(Math.min(1,dt*4));if(R3.shadowMap.enabled)R3.shadowMap.needsUpdate=frameId%2===0;R3.render(scene,cam);
 overlay();
}
function overlay(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,CW,CH);const u=TW/64;ctx.textAlign='center';ctx.textBaseline='middle';
 // tutorial
 const tg=tutTarget();if(tg){const[x,y]=P(tg.c+.5,tg.r+.5,.9);const b=Math.sin(tt*6)*6;ctx.font=`${30*u}px sans-serif`;ctx.fillText('👇',x,y-14*u+b);ring(tg.c+.5,tg.r+.5,.45+.06*Math.sin(tt*6),'#ffcf2e')}
 if(G.ring)ring(G.ring.c+.5,G.ring.r+.5,.5-G.ring.t*.4,`rgba(255,255,255,${G.ring.t*1.5})`);
 // depo
 {const[x,y]=P(G.stor.c+.5,G.stor.r+.5,.95);label(x,y,L('DEPO','STOCK')+(depOn()?' '+S.dep:''),depOn()&&S.dep<20?'#e0392a':'#8a5a2b');if(S.trk){ctx.font=`800 ${15*u}px 'Baloo 2',sans-serif`;ctx.fillStyle='#1d2a44';ctx.fillText('🚚 '+Math.ceil(S.trk.t)+L(' sn',' s'),x,y-24*u)}}
 // raflar
 const cap=capOf(S.up.cap);for(const s of G.shelves){const[x,y]=P(s.c+.5,s.r+.5,.85);
  if(s.stock===0){const yy=y-8*u+Math.sin(tt*5)*3*u;ctx.fillStyle='#e0392a';ctx.beginPath();ctx.arc(x,yy,11*u,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5*u;ctx.stroke();ctx.fillStyle='#fff';ctx.font=`800 ${16*u}px 'Baloo 2',sans-serif`;ctx.fillText('!',x,yy+1*u)}
  else if(s.stock/cap<.34){ctx.fillStyle='#ffcf2e';ctx.beginPath();ctx.arc(x,y-6*u,6*u,0,7);ctx.fill();ctx.strokeStyle='#b9770f';ctx.lineWidth=1.5*u;ctx.stroke()}}
 if(G.ord){const rd=ordReady();const dn=new Set();for(const s of G.shelves)if(!rd&&!dn.has(s.dept.id)&&G.ord.it.some(o=>o.d.id===s.dept.id&&o.h<o.n)){dn.add(s.dept.id);const[x,y]=P(s.c+.5,s.r+.5,1.2);ctx.font=`${20*u}px sans-serif`;ctx.fillText('🛍️',x,y-22*u+Math.sin(tt*4+s.c)*3*u)}
  if(G.courO&&G.courO.ph==='wait'){const[x,y]=P(G.courO.m.position.x,G.courO.m.position.z,1.25);ctx.font=`${(rd?30:22)*u}px sans-serif`;ctx.fillText(rd?'📦':'⏳',x,y+(rd?Math.sin(tt*7)*5*u:0))}}
 if(G.rival){const e=G.rival,[x,y]=P(e.x,e.y,CHAR_H+.35);if(e.say)bubble(x,y,e.say,u,true);else if(!e.esc){ctx.font=`${22*u}px sans-serif`;ctx.fillText('😈👆',x,y+Math.sin(tt*8)*3*u)}}
 if(G.thief){const[x,y]=P(G.thief.x,G.thief.y,CHAR_H+.35);ctx.font=`${24*u}px sans-serif`;ctx.fillText('🦹💰',x,y+Math.sin(tt*8)*3*u)}
 if(G.panda&&G.panda.hp>0){const[x,y]=P(G.panda.x,G.panda.y,1.9);ctx.font=`${16*u}px sans-serif`;ctx.fillText('❤️'.repeat(G.panda.hp),x,y);ctx.font=`${22*u}px sans-serif`;ctx.fillText('👆',x+18*u,y+26*u+Math.sin(tt*7)*4*u)}
 if(G.dark){const[x,y]=P(-.1,G.H-1.5,1.3);ctx.font=`${26*u}px sans-serif`;ctx.fillText('⚡',x,y+Math.sin(tt*6)*4*u)}
 // kasa
 {const[x,y]=P(G.reg.c+.5,G.reg.r+.5,.9);if(G.chk>0){ctx.strokeStyle='#fff';ctx.lineWidth=7*u;ctx.beginPath();ctx.arc(x,y-6*u,11*u,0,7);ctx.stroke();ctx.strokeStyle='#3fbf3a';ctx.lineWidth=5*u;ctx.beginPath();ctx.arc(x,y-6*u,11*u,-Math.PI/2,-Math.PI/2+G.chk*Math.PI*2);ctx.stroke()}
  if(G.turboT>0){ctx.font=`800 ${17*u}px 'Baloo 2',sans-serif`;ctx.fillStyle='#ff8a1c';ctx.fillText('⚡ TURBO '+Math.ceil(G.turboT),x,y-30*u+Math.sin(tt*8)*2*u)}if(!operator()&&G.queue.length&&!G.emps.some(e=>e.role==='cashier')){ctx.font=`${22*u}px sans-serif`;ctx.fillText('🔔',x,y-8*u+Math.sin(tt*5)*3*u)}}
 // karakter üstü
 const ROLEI={cashier:'🧾',stocker:'📦',cleaner:'🧹',assistant:'🙋'};
 for(const c of[...G.cust,...G.emps,G.player]){const s=(c.sc||1),[x,y]=P(c.x,c.y,CHAR_H*s+.08),[,fy]=P(c.x,c.y,0);if(c.fade>.5)continue;
  const m=mood(c);
  if(c.gold&&c.state!=='leave'){ctx.globalAlpha=.55+.35*Math.sin(tt*6);ring(c.x,c.y,.42,'#ffcf2e');ctx.globalAlpha=1;ctx.font=`${14*u}px sans-serif`;ctx.fillText('✨',x+14*u*Math.cos(tt*3),y-14*u+5*u*Math.sin(tt*3))}
  if(c.say)bubble(x,y-4*u,c.say,u,true);else if(c.bub)bubble(x,y-2*u,c.bub,u);else if(c.role==='cust'&&m==='angry')bubble(x,y-2*u,'😠',u);
  if(c.reg&&c.state!=='leave')regTag(x,fy+12*u,c,u);if(c.role==='cust'&&c.state!=='leave'&&c.pat/c.maxPat<.5){const f=c.pat/c.maxPat,w=28*u;ctx.fillStyle='#0006';rr(x-w/2,fy+5*u,w,5*u,2*u);ctx.fill();ctx.fillStyle=f>.28?'#ffc21a':'#ff4e3e';rr(x-w/2,fy+5*u,w*f,5*u,2*u);ctx.fill()}
  if(c.role==='player'){const b=Math.sin(tt*4)*2*u;if(!c.say){ctx.fillStyle='#ffcf2e';ctx.strokeStyle='#b9770f';ctx.lineWidth=1.5*u;ctx.beginPath();ctx.moveTo(x,y+2*u+b);ctx.lineTo(x-7*u,y-7*u+b);ctx.lineTo(x+7*u,y-7*u+b);ctx.closePath();ctx.fill();ctx.stroke()}
   if(c.work>0){ctx.fillStyle='#fff';rr(x-15*u,fy+6*u,30*u,6*u,3*u);ctx.fill();ctx.fillStyle='#3fbf3a';rr(x-15*u,fy+6*u,30*u*Math.min(1,c.work/.7),6*u,3*u);ctx.fill()}}
  if(ROLEI[c.role]&&!c.say){const st=S.staff[c.role];ctx.font=`${13*u}px sans-serif`;ctx.fillText(ROLEI[c.role]+(st?moodE(st.mood):''),x,y-4*u);if(st&&st.mood<25){const w=26*u,f=st.mood/100;ctx.fillStyle='#0006';rr(x-w/2,fy+5*u,w,4*u,2*u);ctx.fill();ctx.fillStyle='#ff4e3e';rr(x-w/2,fy+5*u,w*Math.max(.08,f),4*u,2*u);ctx.fill()}}}
 if(G.goat){const[x,y]=P(G.goat.x,G.goat.y,.6);bubble(x,y,'🐐❗',u)}
 // saçılan ürünler
 if(G.spill.length){ctx.font=`${17*u}px sans-serif`;for(const q of G.spill){const[x,y]=P3(q.x,q.h+.12,q.y);ctx.globalAlpha=Math.min(1,q.life/3);ctx.save();ctx.translate(x,y);ctx.rotate(q.h>0?q.rot:(q.rot%1.2)-.6);ctx.fillText(q.e,0,0);ctx.restore()}ctx.globalAlpha=1}
 // fx
 for(const f of G.fx){const[x,y0]=P(f.x,f.y,CHAR_H+.15);const yy=y0-6*u-f.a*TW*.5;ctx.globalAlpha=Math.max(0,1-f.a/1.2);ctx.font=`800 ${20*u}px 'Baloo 2',sans-serif`;ctx.lineWidth=4*u;ctx.strokeStyle='#fff';ctx.lineJoin='round';
  if(f.coin){ctx.fillStyle='#ffcf2e';ctx.beginPath();ctx.arc(x-18*u,yy,8*u,0,7);ctx.fill();ctx.strokeStyle='#b9770f';ctx.lineWidth=2*u;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=4*u;ctx.strokeText(f.t,x+5*u,yy);ctx.fillStyle=f.col;ctx.fillText(f.t,x+5*u,yy)}
  else{ctx.strokeText(f.t,x,yy);ctx.fillStyle=f.col;ctx.fillText(f.t,x,yy)}ctx.globalAlpha=1}
}
function ring(x,z,rad,col){ctx.strokeStyle=col;ctx.lineWidth=3.5;ctx.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,[sx,sy]=P3(x+Math.cos(a)*rad,.02,z+Math.sin(a)*rad);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)}ctx.stroke()}
function label(x,y,t,col){const u=TW/64;ctx.font=`800 ${11*u}px 'Baloo 2',sans-serif`;const w=ctx.measureText(t).width+12*u;ctx.fillStyle='#fffbeee8';rr(x-w/2,y-8*u,w,16*u,8*u);ctx.fill();ctx.fillStyle=col;ctx.fillText(t,x,y+.5*u)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,Math.max(0,w),h,Math.min(r,h/2,Math.max(0,w)/2))}
function tutTarget(){if(S.tut===0)return G.stor;if(S.tut===1){let b=G.shelves[0];for(const s of G.shelves)if(s.stock<b.stock)b=s;return b}if(S.tut===2)return G.cash;return null}
function mood(c){if(c.role!=='cust')return'happy';const f=c.pat/c.maxPat;if(c.state==='leave')return c.bub==='😡'?'angry':'happy';return f>.55?'happy':f>.28?'neutral':'angry'}
function bubble(x,y,t,u,text){ctx.font=text?`700 ${12.5*u}px 'Baloo 2',sans-serif`:`${16*u}px sans-serif`;const w=Math.max(28*u,ctx.measureText(t).width+16*u),h=text?22*u:27*u;ctx.fillStyle='#fff';ctx.strokeStyle='#1d2a4433';ctx.lineWidth=1.5;rr(x-w/2,y-h,w,h,10*u);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-5*u,y-1);ctx.lineTo(x,y+6*u);ctx.lineTo(x+5*u,y-1);ctx.fill();ctx.fillStyle='#1d2a44';ctx.fillText(t,x,y-h/2+1*u)}

// ---------- picking ----------
const RAY=new THREE.Raycaster(),_p=new THREE.Vector2(),GROUND=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function pickAt(px,py){_p.set(px/CW*2-1,-(py/CH)*2+1);RAY.setFromCamera(_p,cam);
 const hits=RAY.intersectObjects(scene.children,true);for(const h of hits){let o=h.object;while(o&&!o.userData.obj)o=o.parent;if(o&&o.userData.obj&&o.visible!==false)return{...o.userData.obj}}
 const g=new THREE.Vector3();if(!RAY.ray.intersectPlane(GROUND,g))return null;const c=Math.floor(g.x),r=Math.floor(g.z);return{k:'cell',c,r}}
function hitTest(px,py){let h=pickAt(px,py);if(!h)return null;
 if(h.k==='cell'){const{c,r}=h;const s=G.shelves.find(s=>s.c===c&&s.r===r);if(s)h={k:'shelf',o:s,acc:s.acc};else if(c===G.stor.c&&r===G.stor.r)h={k:'stor',acc:G.storAcc};else if((c===G.reg.c||c===G.cash.c)&&r===G.reg.r)h={k:'cash',acc:G.cash};
  else{const m=G.messes.find(m=>m.c===c&&m.r===r);if(m)h={k:'mess',o:m,acc:{c,r}};else{const k=G.carts.find(k=>k.c===c&&k.r===r);if(k)h={k:'cart',o:k};else return h}}}
 if(h.k==='goat')return{k:'goat',acc:null};if(h.k==='panda')return{k:'panda'};if(h.k==='thief')return{k:'thief',acc:null};if(h.k==='rival')return{k:'rival'};
 if(h.k==='emp')return h;
 if(h.k==='cart'){const k=h.o;const n=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>({c:k.c+a,r:k.r+b})).find(q=>!blocked(q.c,q.r));h.acc=n||{c:k.c,r:k.r}}
 return h}
function tapWorld(px,py){
 if(!G||paused)return;ac();
 if(G.rival&&!G.rival.esc){const[rx,ry]=P(G.rival.x,G.rival.y,.9);if(Math.hypot(px-rx,py-ry)<70){rivalHit();return}}
 const p=G.player;const hit=hitTest(px,py);
 p.task=null;p.work=0;if(!hit)return;
 if(hit.k==='emp'){cheer(hit.o);return}if(hit.k==='panda'){pandaHit();return}if(hit.k==='rival'){rivalHit();return}
 if(hit.k!=='cell'){p.task=hit;const a=hit.acc;if(a)goTo(p,a.c,a.r);return}
 const{c,r}=hit;if(c>=0&&r>=0&&c<G.W&&r<G.H&&!blocked(c,r)){goTo(p,c,r);G.ring={c,r,t:.6}}}

// ---------- portreler ----------
let PR=null;
function portraitObj(obj,canvas,o={}){PR=PR||(()=>{const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputColorSpace=THREE.SRGBColorSpace;const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x9a8a7a,1.9));const d=new THREE.DirectionalLight(0xffffff,1.8);d.position.set(2,4,5);s.add(d);return{r,s,c:new THREE.PerspectiveCamera(26,1,.01,100)}})();
 const{r,s,c}=PR;r.setSize(canvas.width,canvas.height,false);s.add(obj);obj.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(obj,true),size=b.getSize(new THREE.Vector3()),ctr=b.getCenter(new THREE.Vector3());c.aspect=canvas.width/canvas.height;
 const fit=Math.max(size.y,size.x/c.aspect)*(o.zoom||1.12),dist=fit/2/Math.tan(13*Math.PI/180);c.position.set(ctr.x+dist*.18,ctr.y+dist*.12,ctr.z+dist);c.lookAt(ctr.x,ctr.y-size.y*(o.down||0),ctr.z);c.updateProjectionMatrix();
 r.render(s,c);s.remove(obj);const x=canvas.getContext('2d');x.clearRect(0,0,canvas.width,canvas.height);x.drawImage(r.domElement,0,0)}
function portrait(model,canvas,o={}){if(!MODELS[model])return;const ch=mkChar(model,1);ch.o.scale.setScalar(1);ch.o.rotation.y=o.yaw??.35;const a=ch.mixer.clipAction(clipOf(model,o.anim||'idle'));a.play();ch.mixer.update(o.t??.4);bigHead(ch);if(o.dress)o.dress(ch);portraitObj(ch.w,canvas,o)}

// ---------- world ----------
let G=null,running=false,paused=false,LOADED=false;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function unlockedDepts(){return DEPTS.slice(0,2+S.up.variety)}
function build(){setDepts();
 const {W,H}=SIZES[S.up.size];const old=G;
 G={W,H,blk:new Uint8Array(W*H),res:new Uint8Array(W*H),shelves:[],cust:old?old.cust:[],queue:old?old.queue:[],emps:[],messes:old?old.messes.filter(m=>m.c<W&&m.r<H):[],carts:[],goat:null,fx:[],spill:[],chaos:null,spawnT:3,evT:old?old.evT:60,rushT:0,lvT:1,saveT:5,player:null,hintT:0};
 G.reg={c:W-3,r:H-2};G.cash={c:W-2,r:H-2};G.serve={c:W-4,r:H-2};G.door={c:W-1,r:H-1};G.stor={c:0,r:H-1};G.storAcc={c:1,r:H-1};
 G.qcells=[];for(let r=H-2;r>=1&&G.qcells.length<5;r--)G.qcells.push({c:W-4,r});
 const B=(c,r)=>G.blk[r*W+c]=1,R=(c,r)=>G.res[r*W+c]=1;
 B(G.reg.c,G.reg.r);B(G.stor.c,G.stor.r);
 let i=0;for(let r=2;r<=H-3;r+=2)for(let c=1;c<=W-6;c++){B(c,r);R(c,r+1);G.shelves.push({c,r,i,acc:{c,r:r+1},stock:S.stock[i]!=null?S.stock[i]:(S.tut<3?2:capOf(S.up.cap))});i++}
 R(G.cash.c,G.cash.r);R(G.serve.c,G.serve.r);R(G.door.c,G.door.r);R(G.storAcc.c,G.storAcc.r);G.qcells.forEach(q=>R(q.c,q.r));
 assignDepts();
 const p=old&&old.player;G.player=mkPerson({x:p?Math.min(p.x,W-.5):W-1.5,y:p?Math.min(p.y,H-.5):H-2.5,sp:2.4,model:playerModel(),role:'player'});G.player.carry=p?p.carry:0;
 for(const e of EMP)if(S.emp[e.id]){if(!S.staff[e.id])S.staff[e.id]=genCand('pn');G.emps.push(mkEmp(e.id))}
 for(const c of G.cust){c.x=Math.min(c.x,W-.5);c.y=Math.min(c.y,H-.5);c.path=[];c.qi=-1;if(c.state==='go'||c.state==='pick'||c.state==='wait')nextWant(c);else if(c.state==='leave')goTo(c,G.door.c,G.door.r)}
 buildWorld();layoutCam();
}
function assignDepts(){const u=unlockedDepts();G.shelves.forEach((s,i)=>s.dept=u[i%u.length])}
const K=(c,r)=>r*G.W+c;
function blocked(c,r){if(c<0||r<0||c>=G.W||r>=G.H)return true;if(G.blk[K(c,r)])return true;for(const k of G.carts)if(k.c===c&&k.r===r)return true;return false}
function path(fc,fr,tc,tr){const W=G.W,s=K(fc,fr),g=K(tc,tr);if(s===g)return[];const prev=new Int32Array(W*G.H).fill(-1);prev[s]=s;const q=[s];let h=0;
 while(h<q.length){const k=q[h++];if(k===g)break;const c=k%W,r=k/W|0;for(const[dc,dr]of DIRS){const nc=c+dc,nr=r+dr;if(nc<0||nr<0||nc>=W||nr>=G.H)continue;const nk=nr*W+nc;if(prev[nk]!==-1)continue;if(nk!==g&&blocked(nc,nr))continue;prev[nk]=k;q.push(nk)}}
 if(prev[g]===-1)return null;const out=[];let k=g;while(k!==s){out.push([k%W,k/W|0]);k=prev[k]}return out.reverse()}
function mkPerson(o){return{x:0,y:0,path:[],goal:null,sp:1.4,ph:Math.random()*6,say:null,sayT:0,bub:null,carry:0,work:0,task:null,...o}}
function cellOf(e){return[Math.max(0,Math.min(G.W-1,Math.floor(e.x))),Math.max(0,Math.min(G.H-1,Math.floor(e.y)))]}
function goTo(e,c,r){e.goal=[c,r];const[a,b]=cellOf(e);const p=path(a,b,c,r);e.path=p||[];return !!p}
function at(e,c,r){return !e.path.length&&Math.abs(e.x-c-.5)<.05&&Math.abs(e.y-r-.5)<.05}
function move(e,dt){
 if(!e.path.length){if(e.goal){const tx=e.goal[0]+.5,ty=e.goal[1]+.5,d=Math.hypot(tx-e.x,ty-e.y);if(d>.04&&d<1.2){const st=Math.min(d,e.sp*dt);e.x+=(tx-e.x)/d*st;e.y+=(ty-e.y)/d*st;e.ph+=dt*e.sp*7;return false}}return true}
 const[c,r]=e.path[0];if(blocked(c,r)&&!(e.goal&&c===e.goal[0]&&r===e.goal[1])){goTo(e,e.goal[0],e.goal[1]);if(!e.path.length)return false;return false}
 const tx=c+.5,ty=r+.5,dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy),st=e.sp*dt;e.ph+=dt*e.sp*7;e.dir=dx-dy>=0?1:-1;
 if(d<=st){e.x=tx;e.y=ty;e.path.shift()}else{e.x+=dx/d*st;e.y+=dy/d*st}
 return !e.path.length&&(!e.goal||(Math.abs(e.x-e.goal[0]-.5)<.05&&Math.abs(e.y-e.goal[1]-.5)<.05))}
function say(e,t,s=2.2){e.say=t;e.sayT=s}
function fx(x,y,t,col='#1d2a44',coin=false){G.fx.push({x,y,t,col,coin,a:0})}
function toast(t){const d=document.createElement('div');d.textContent=t;$('toast').appendChild(d);setTimeout(()=>d.remove(),2400)}

// ---------- looks ----------
const CTYPES={
 normal:{pat:40,sp:1.4,pay:1,tr:'Normal',en:'Normal'},
 impatient:{pat:22,sp:1.9,pay:1,lv:2,tr:'Aceleci',en:'Impatient'},
 child:{pat:30,sp:1.7,pay:1,lv:3,sc:.72,tr:'Çocuk',en:'Child'},
 elderly:{pat:55,sp:.95,pay:1.1,lv:4,tr:'Yaşlı',en:'Elderly'},
 rich:{pat:35,sp:1.3,pay:1.9,lv:5,tr:'Zengin',en:'Rich'},
 angry:{pat:26,sp:1.5,pay:1,lv:6,tr:'Huysuz',en:'Grumpy'},
 funny:{pat:45,sp:1.5,pay:1,lv:7,tr:'Şakacı',en:'Funny'}};
const JOKES=[['Burada wifi var mı?','Is there wifi here?'],['Muzlar indirimde mi?','Are bananas on sale?'],['Kasada dans edebilir miyim?','Can I dance at checkout?'],['Kedim de alışveriş yapsın mı?','Can my cat shop too?'],['Bu elma bana göz kırptı!','This apple winked at me!']];

// ---------- customers ----------
function spawnCust(){
 const types=Object.keys(CTYPES).filter(k=>(CTYPES[k].lv||0)<=S.lvl);const w=types.map(k=>k==='normal'?4:1.4);let r=Math.random()*w.reduce((a,b)=>a+b),t=types[0];for(let i=0;i<types.length;i++){r-=w[i];if(r<=0){t=types[i];break}}
 const T=CTYPES[t],u=unlockedDepts(),n=t==='child'?1:ri(1,Math.min(3,1+u.length-1));
 const wants=[];for(let i=0;i<n;i++)wants.push(pick(u));
 const pm=wants.reduce((a,d)=>a+PRICE[S.price[d.id]||1].d,0)/wants.length;
 const c=mkPerson({role:'cust',type:t,model:typeModel(t),sc:t==='child'?.75:1,ina:0,x:G.W+.8,y:G.door.r+.5,sp:T.sp*rnd(.9,1.1),wants,bag:0,items:0,maxPat:T.pat*(t==='elderly'?1:1)*(S.sat>80?1.1:1),pm,state:'go',fade:0,qi:-1,pay:0});
 c.pat=c.maxPat;G.cust.push(c);const rv=regPick();
 if(rv){c.sc=1;regSpawn(c,rv)}else if(S.tut>=3&&S.lvl>=2&&Math.random()<.06){c.gold=1;c.maxPat*=1.3;c.pat=c.maxPat;say(c,'⭐ '+L('Altın müşteri!','Golden customer!'),2.2);SFX.gold()}
 else if(t==='rich')say(c,'💰',1.5);else if(t==='impatient')say(c,'⏱️',1.5);else if(t==='funny')say(c,L(...pick(JOKES)),2.6);
 nextWant(c)}
function shelvesOf(d){return G.shelves.filter(s=>s.dept===d)}
function nextWant(c){
 if(c.wants.length){const d=c.wants[0],list=shelvesOf(d);if(!list.length){c.wants.shift();return nextWant(c)}
  const withS=list.filter(s=>s.stock>0),pool=withS.length?withS:list;let best=pool[0],bd=1e9;for(const s of pool){const dd=Math.abs(s.acc.c+.5-c.x)+Math.abs(s.acc.r+.5-c.y);if(dd<bd){bd=dd;best=s}}
  c.target=best;c.bub=d.e;c.state='go';goTo(c,best.acc.c,best.acc.r);return}
 c.bub=null;
 if(c.items>0){c.state='queue';G.queue.push(c);c.qi=-1}else{leave(c,false)}}
function leave(c,angry){const i=G.queue.indexOf(c);if(i>=0)G.queue.splice(i,1);c.state='leave';goTo(c,G.door.c,G.door.r);
 if(angry){if(c.reg)regAngry(c);c.bub='😡';S.st.angry++;S.sat+=(0-S.sat)*.07;SFX.angry();fx(c.x,c.y,'😡')}else if(!c.items){c.bub='😞';S.sat+=(20-S.sat)*.05}}
function updCust(c,dt){
 if(c.say&&(c.sayT-=dt)<=0)c.say=null;
 c.ina=Math.min(1,(c.ina??1)+dt*3);
 if(c.state==='leave'){if(c.out||move(c,dt)){c.out=1;c.face=Math.PI/2;c.x+=dt*c.sp;c.fade+=dt*1.2;if(c.fade>=1)c.dead=1}return}
 c.face=(c.state==='pick'||c.state==='wait')?Math.PI:null;
 const ast=(G.emps.some(e=>e.role==='assistant')?.8:1)*staffAtt();let mess=1;for(const m of G.messes)if(Math.abs(m.c+.5-c.x)+Math.abs(m.r+.5-c.y)<1.6){mess=1.3;break}
 const drain=(c.state==='wait'?1.7:c.state==='queue'?1:.55)*c.pm*ast*mess*(c.type==='angry'?1.2:1)*decF();
 c.pat-=dt*drain;
 if(c.pat<=0){leave(c,true);return}
 if(c.type==='funny'&&!c.say&&Math.random()<dt*.06)say(c,L(...pick(JOKES)),2.6);
 if(c.state==='go'){if(move(c,dt)){c.state='pick';c.wt=ISGYM()?2.4:.55}}
 else if(c.state==='pick'){if((c.wt-=dt)<=0){const s=c.target;
  if(s.stock>0){s.stock--;c.bag+=s.dept.p*PRICE[S.price[s.dept.id]||1].m;c.items++;c.wants.shift();
   if(c.type==='child'&&Math.random()<.3)addMess(c.x,c.y);nextWant(c)}
  else{c.state='wait';c.wt=1;c.bub=s.dept.e+'❓'}}}
 else if(c.state==='wait'){if((c.wt-=dt)<=0){c.wt=1;const d=c.wants[0];if(c.target.stock>0){c.state='pick';c.wt=ISGYM()?2.2:.4;c.bub=d.e}else{const o=shelvesOf(d).find(s=>s.stock>0);if(o){c.target=o;c.state='go';c.bub=d.e;goTo(c,o.acc.c,o.acc.r)}}}}
}
function updQueue(dt){
 G.queue.forEach((c,i)=>{c.face=i===0?Math.PI/2:Math.PI;const q=G.qcells[Math.min(i,G.qcells.length-1)];if(c.qi!==i||!c.goal||c.goal[0]!==q.c||c.goal[1]!==q.r){c.qi=i;goTo(c,q.c,q.r)}move(c,dt)});
 const f=G.queue[0];G.chk=0;
 if(f&&at(f,G.serve.c,G.serve.r)){const op=operator();if(op){f.pay+=dt/op;G.chk=f.pay;f.bub='🧾';if(f.pay>=1)paid(f)}}}
function operator(){if(G.dark)return 0;const p=G.player,base=chkOf(S.up.kasa);let best=opBase(p,base);if(G.turboT>0)best=(best||base*1.4)*.35;return best}
function opBase(p,base){let best=0;
 if(at(p,G.cash.c,G.cash.r))best=base;
 const ca=G.emps.find(e=>e.role==='cashier');if(ca&&!(ca.nap>0)&&at(ca,G.cash.c,G.cash.r)){const t=base*Math.pow(.9,S.emp.cashier-1)*1.15*(hasT(ca,'hizli')?.78:1)*(hasT(ca,'yavas')?1.35:1)*(hasT(ca,'caliskan')?.88:1)/(ca.mf||1);best=best?Math.min(best,t):t}
 return best}
function paid(c){G.queue.shift();{const ca=G.emps.find(e=>e.role==='cashier');if(ca&&hasT(ca,'sakar')&&!at(G.player,G.cash.c,G.cash.r)&&Math.random()<.12){S.coins=Math.max(0,S.coins-3);say(ca,L('Para üstünü yanlış verdim! 🙈','Wrong change! 🙈'),2);fx(ca.x,ca.y,'-3','#c92a2a')}}const frac=Math.max(0,c.pat/c.maxPat);let amt=Math.max(1,Math.round(c.bag*CTYPES[c.type].pay*(c.payM||1)*(.85+.35*frac)));
 G.cmb=G.cmbT>0?Math.min(6,(G.cmb||1)+1):1;G.cmbT=CMBT;const k=G.cmb;if(k>=2)amt+=Math.round(amt*.1*(k-1));if(c.gold)amt*=3;amt=Math.round(amt*(1+homeBonus()));if(satTier()===2)amt=Math.round(amt*1.1);if(G.discT>0)amt=Math.max(1,Math.round(amt*.8));
 earn(amt);S.c.serve++;S.st.served++;qa('serve');fx(c.x,c.y,(c.gold?'⭐+':'+')+amt,'#b9770f',true);SFX.till();if(c.reg)regServed(c);
 {const[sx,sy]=P(c.x,c.y,CHAR_H);flyCoins(sx,sy,c.gold?7:2+Math.min(4,amt/8|0))}
 if(c.gold){SFX.gold();feel(2);confetti(30);tipOnce('gold','⭐','Altın müşteri 3 kat öder! Onları hiç bekletme.','Golden customers pay 3x! Never keep them waiting.')}else if(k>=2){if(k===2)tipOnce('combo','🔥','Kombo! Müşterilere art arda hızlı hizmet et, her satış daha çok jeton getirir.','Combo! Serve customers back to back for more coins each time.');setTimeout(()=>SFX.combo(k),120);feel(k>=5?2:k>=3?1:0);if(k===6)confetti(24)}
 S.sat+=(Math.min(100,frac*110)-S.sat)*.08;S.st.best=Math.max(S.st.best,Math.round(S.sat));
 c.bub=frac>.6?'❤️':'🙂';c.state='leave';goTo(c,G.door.c,G.door.r);c.qi=-1;
 if(S.tut===2){S.tut=3;earn(10);fx(c.x,c.y-.6,'🎉 +10','#3fbf3a');confetti(50);feel(2);setTimeout(SFX.level,250);toast(L('İlk satış! Artık marketin senin. 🎉','First sale! The store is yours now. 🎉'));setTimeout(()=>tipOnce('pat','⏳','Müşterilerin başındaki yüz kızarırsa sabırları bitiyor demektir. Kasada fazla bekletme!','A red face means a customer is losing patience. Don\'t keep them waiting!'),3500)}}
function earn(n){S.coins+=n;S.c.earn+=n;S.st.earned+=n;qa('earn',n)}
function addMess(x,y){let c=Math.floor(x),r=Math.floor(y);const cand=[[c,r],[c+1,r],[c-1,r],[c,r+1],[c,r-1]].filter(([a,b])=>!blocked(a,b)&&!G.messes.some(m=>m.c===a&&m.r===b));if(!cand.length)return;const[a,b]=pick(cand);const m={c:a,r:b,k:ISGYM()?'#8ecae6':pick(['#e94b3c','#f2b632','#7fd3f0','#a0d050','#d9963b']),s:Math.random()*9};G.messes.push(m);return m}

// ---------- player & employees ----------
function nearOK(e,o){return Math.abs(e.x-(o.acc.c+.5))<.08&&Math.abs(e.y-(o.acc.r+.5))<.08}
function updPlayer(dt){
 const p=G.player;p.sp=2.4*(1+.12*S.up.serv);
 if(p.say&&(p.sayT-=dt)<=0)p.say=null;
 const moving=p.path.length>0;const arrived=move(p,dt);
 if(moving&&(G.stepT=(G.stepT||0)-dt)<=0){G.stepT=.32;SFX.step()}
 const t=p.task;if(!t)return;
 if(t.k==='thief'){if(!G.thief){p.task=null;return}if((p.rt=(p.rt||0)-dt)<=0){p.rt=.3;const[c,r]=cellOf(G.thief);goTo(p,c,r)}if(Math.hypot(p.x-G.thief.x,p.y-G.thief.y)<.9){catchThief();p.task=null}return}
 if(t.k==='fuse'){if(!G.dark){p.task=null;return}if(!p.path.length&&Math.abs(p.x-(G.storAcc.c+.5))<.2&&Math.abs(p.y-(G.storAcc.r+.5))<.2){p.work+=dt;if((p.sparkT=(p.sparkT||0)-dt)<=0){p.sparkT=.25;tone(1800+Math.random()*900,.04,'square',.04);fx(p.x,p.y,'⚡','#ffcf2e')}if(p.work>=1.6){setDark(false);p.task=null;p.work=0;SFX.level();toast(L('💡 Işıklar geri geldi!','💡 Lights are back!'))}}return}
 if(t.k==='ord'){if(!p.path.length){p.task=null;if(G.ord&&ordReady())ordDeliver()}return}
 if(t.k==='goat'){if(!G.goat){p.task=null;return}if((p.rt=(p.rt||0)-dt)<=0){p.rt=.3;const[c,r]=cellOf(G.goat);goTo(p,c,r)}if(Math.hypot(p.x-G.goat.x,p.y-G.goat.y)<.9){catchGoat(p);p.task=null}return}
 if(!arrived||!nearOK(p,t))return;
 if(t.k==='stor'){const cap=carryOf(S.up.serv);if(p.carry<cap){const k=depTake(cap-p.carry);if(k>0){p.carry+=k;SFX.box();fx(p.x,p.y,'+'+k+' 📦');if(S.tut===0)S.tut=1}else{say(p,L('Depo boş! 🚚 Toptancıdan sipariş ver','Stock room empty! 🚚 Order from wholesaler'));SFX.err();tipOnce('depE','🚚','Depo boşaldı! Alttaki 🚚 Toptancı düğmesinden kamyonla mal sipariş et.','Stock room is empty! Order goods by truck with the 🚚 Wholesale button.')}}p.task=null}
 else if(t.k==='shelf'){const s=t.o,cap=capOf(S.up.cap);if(!p.carry){if(!ordPick(s)){say(p,L('Önce depodan koli!','Grab a box first!'));SFX.err()}p.task=null;return}
  const add=Math.min(p.carry,cap-s.stock);if(add>0){s.stock+=add;p.carry-=add;S.c.restock++;qa('rst');SFX.stock();fx(s.c+.5,s.r+.5,'+'+add+' '+s.dept.e);if(S.tut===1)S.tut=2}const pk=ordPick(s);if(!add&&!pk)say(p,L('Bu raf dolu!','Shelf is full!'));p.task=null}
 else if(t.k==='cash'){p.task=null}
 else if(t.k==='mess'||t.k==='cart'){p.work+=dt;if(p.work>=.7){if(t.k==='mess'){const i=G.messes.indexOf(t.o);if(i>=0){G.messes.splice(i,1);S.c.clean++;qa('cln');SFX.clean();fx(t.o.c+.5,t.o.r+.5,'✨')}}else{const i=G.carts.indexOf(t.o);if(i>=0){G.carts.splice(i,1);S.c.clean++;qa('cln');SFX.clean();fx(t.o.c+.5,t.o.r+.5,'🛒✓')}}p.task=null;p.work=0}}
}
function mkEmp(role){const st=S.staff[role]||(S.staff[role]=genCand('pn'));return mkPerson({role,model:st.m,tr:st.tr,nm:st.n,napT:rnd(18,32),forT:rnd(25,45),x:G.storAcc.c+.5,y:G.storAcc.r+.5+Math.random()*.01,sp:1.5,carry:0})}
function updEmp(e,dt){
 const lv=S.emp[e.role]||1,st=S.staff[e.role];if(e.say&&(e.sayT-=dt)<=0)e.say=null;
 // duygu durumu
 const busy=!!(e.task||e.carry||(e.role==='cashier'&&G.queue.length)||(e.role==='cleaner'&&G.messes.length));
 if(busy)st.mood-=dt*.42*(hasT(e,'caliskan')?.7:1)*(hasT(e,'sakin')?.45:1)*(G.goat||G.rushT>0?1.7:1);else st.mood+=dt*1.1;
 st.mood=Math.max(0,Math.min(100,st.mood));if(e.cheerT>0)e.cheerT-=dt;
 const mf=.75+.35*st.mood/100;e.mf=mf;
 e.sp=1.5*(1+.15*lv)*(hasT(e,'hizli')?1.35:1)*(hasT(e,'yavas')?.7:1)*mf;
 if(e.nap>0){e.nap-=dt;e.emote=e.napK==='sit'?'sit':'emote-no';if(e.nap<=0){e.emote=null;e.napK=null}return}
 const stop=()=>{e.task=null;e.path=[];e.goal=null;e.cleaning=0;e.work=0};
 if(busy&&hasT(e,'tembel')&&(e.napT-=dt)<=0){e.napT=rnd(18,32);e.nap=4;stop();e.napK='sit';say(e,'💤 Zzz...',3.5);return}
 if(busy&&hasT(e,'unutkan')&&(e.forT-=dt)<=0){e.forT=rnd(25,45);e.nap=2.5;stop();say(e,L('🤔 Ne yapıyordum?','🤔 What was I doing?'),2.4);return}
 if(busy&&st.mood<20&&Math.random()<dt*.06){e.nap=3;stop();e.napK='no';say(e,L('😫 Çok yoruldum...','😫 So tired...'),2.8);return}
 const arrived=move(e,dt);
 if(e.role==='cashier'){if(!e.goal||e.goal[0]!==G.cash.c||e.goal[1]!==G.cash.r)goTo(e,G.cash.c,G.cash.r);return}
 if(e.role==='stocker'){
  if(!e.task){if(!e.carry){e.task={k:'stor',acc:G.storAcc};goTo(e,G.storAcc.c,G.storAcc.r)}else{const cap=capOf(S.up.cap);let best=null,br=.7;for(const s of G.shelves){const r=s.stock/cap;if(r<br&&!G.shelves.some(()=>false)){br=r;best=s}}if(best){e.task={k:'shelf',o:best,acc:best.acc};goTo(e,best.acc.c,best.acc.r)}else idle(e,dt)}return}
  if(arrived&&nearOK(e,e.task)){if(e.task.k==='stor'){e.carry=depTake(carryOf(Math.max(0,lv-1))+(hasT(e,'dikkatli')?3:0));if(e.carry)SFX.box();else{e.nap=4;e.napK='no';say(e,L('📦 Depo boş!','📦 No stock!'),3)}}else{const s=e.task.o,add=Math.min(e.carry,capOf(S.up.cap)-s.stock);if(add>0){s.stock+=add;e.carry-=add;fx(s.c+.5,s.r+.5,'+'+add+' '+s.dept.e,'#23711e');if(hasT(e,'sakar')&&Math.random()<.2){s.stock=Math.max(0,s.stock-1);addMess(s.acc.c+.5,s.acc.r+.5);say(e,L('Ups! 🙈','Oops! 🙈'),1.8)}}}e.task=null}return}
 if(e.role==='cleaner'){
  if(!e.task||(e.task.o&&!G.messes.includes(e.task.o)&&!G.carts.includes(e.task.o))){e.task=null;e.work=0;let best=null,bd=1e9;for(const m of G.messes){const d=Math.abs(m.c-e.x)+Math.abs(m.r-e.y);if(d<bd){bd=d;best={k:'mess',o:m,acc:{c:m.c,r:m.r}}}}
   for(const k of G.carts){const n=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>({c:k.c+a,r:k.r+b})).find(q=>!blocked(q.c,q.r));if(n){best={k:'cart',o:k,acc:n};break}}
   if(best){e.task=best;goTo(e,best.acc.c,best.acc.r)}else idle(e,dt);return}
  if(arrived&&nearOK(e,e.task)){e.cleaning=1;e.work+=dt*(1+.3*(lv-1))*(hasT(e,'caliskan')?1.3:1)*(hasT(e,'yavas')?.8:1)*mf;if(e.work>=1.2){e.cleaning=0;const arr=e.task.k==='mess'?G.messes:G.carts,i=arr.indexOf(e.task.o);if(i>=0){arr.splice(i,1);fx(e.task.o.c+.5,e.task.o.r+.5,'✨')}if(hasT(e,'sakar')&&Math.random()<.15){addMess(e.x+rnd(-.6,.6),e.y+rnd(-.6,.6));say(e,L('Ayy, devirdim! 🙈','Oops, knocked it! 🙈'),1.8)}e.task=null;e.work=0}}else e.cleaning=0;return}
 if(e.role==='assistant'){
  if(G.goat){if((e.rt=(e.rt||0)-dt)<=0){e.rt=.4;const[c,r]=cellOf(G.goat);goTo(e,c,r)}if(Math.hypot(e.x-G.goat.x,e.y-G.goat.y)<.9)catchGoat(e);return}
  if(!e.task){const w=G.cust.find(c=>c.state==='wait'&&!c.helped)||G.queue.find(c=>c.pat/c.maxPat<.4&&!c.helped);if(w){e.task={k:'help',o:w};const[c,r]=cellOf(w);const n=[[0,0],[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>[c+a,r+b]).find(([a,b])=>!blocked(a,b));if(n)goTo(e,n[0],n[1])}else idle(e,dt);return}
  const w=e.task.o;if(w.dead||w.state==='leave'){e.task=null;return}
  if(Math.hypot(e.x-w.x,e.y-w.y)<1.3){const hb=(hasT(e,'guler')?1.4:1)*(hasT(e,'asik')?.6:1)*mf;w.pat=Math.min(w.maxPat,w.pat+w.maxPat*.35*(1+.15*lv)*hb);w.helped=1;say(e,hasT(e,'asik')?L('Ne var yine? 😒','What now? 😒'):hasT(e,'guler')?L('Hoş geldiniz! 😊','Welcome! 😊'):L('Hemen yardım ediyorum!','Right away!'),1.6);fx(w.x,w.y,hasT(e,'asik')?'😑':'🙂');e.task=null}
  else if(arrived){e.task=null}}
}
function staffAtt(){let f=1;for(const e of G.emps){if(hasT(e,'guler'))f*=.9;if(hasT(e,'asik'))f*=1.1}return f}
function cheer(e){const st=S.staff[e.role];if(!st)return;if(e.cheerT>0){say(e,L('Teşekkürler, iyiyim! 🙂','Thanks, I\'m fine! 🙂'),1.4);return}e.cheerT=15;st.mood=Math.min(100,st.mood+25);e.nap=0;e.emote='emote-yes';setTimeout(()=>{if(e.emote==='emote-yes')e.emote=null},1200);fx(e.x,e.y,'❤️','#e03131');tone(660,.1,'triangle',.08);tone(990,.12,'triangle',.07,.1);say(e,pk(L(['Sağ ol patron! 😄','Moralim düzeldi! 💪','Harikasın! 🥳'],['Thanks boss! 😄','Feeling better! 💪','You\'re great! 🥳'])),1.8)}
function idle(e,dt){if(e.path.length)return;if((e.it=(e.it||0)-dt)>0)return;e.it=rnd(2,5);for(let k=0;k<10;k++){const c=ri(0,G.W-1),r=ri(0,G.H-1);if(!blocked(c,r)){goTo(e,c,r);break}}}

// ---------- chaos events ----------
function evWho(t){return{type:t,model:typeModel(t)}}
const EVENTS=[
 {id:'pahali',w:()=>1+(Object.values(S.price).some(v=>v===2)?3:0),who:()=>evWho('elderly'),title:['Özel Olay!','Special Event!'],
  say:()=>{const d=pick(unlockedDepts());return L(`Bu ${d.e} neden bu kadar pahalı? İndirim yapın hemen!`,`Why is this ${d.e} so expensive? Discount it now!`)},
  ch:()=>[{t:L('İndirim Yap','Give Discount'),s:`-${20+S.lvl*4} 🪙  +6 😊`,c:'g',f:()=>{S.coins=Math.max(0,S.coins-(20+S.lvl*4));S.sat+=6;return L('Teyze mutlu ayrıldı!','She left happy!')}},{t:L('Nazikçe Reddet','Politely Refuse'),s:'-6 😊',c:'b',f:()=>{S.sat-=6;return L('Söylene söylene gitti...','She grumbled away...')}}]},
 {id:'iade',w:()=>S.up.variety>=0?1.2:0,who:()=>evWho('angry'),title:['Kaos Anı!','Chaos Moment!'],
  say:()=>L('Bu ekmek bayat! Değiştirin hemen!','This bread is stale! Replace it now!'),
  ch:()=>[{t:L('Değiştir','Replace'),s:'-10 🪙  +5 😊',c:'r',f:()=>{S.coins=Math.max(0,S.coins-10);S.sat+=5;const s=shelvesOf(DEPTS[1]).find(x=>x.stock>0);if(s)s.stock--;return L('Yeni ekmeğini aldı.','Got a fresh loaf.')}},{t:L('İkna Et','Convince'),s:L('Şansını dene','Try your luck'),c:'b',f:()=>{if(Math.random()<.55){S.sat+=4;return L('İkna oldu! Ekmek tazeymiş.','Convinced! It was fresh.')}S.sat-=8;return L('Daha da sinirlendi!','Even angrier now!')}}]},
 {id:'bulamiyor',w:()=>1,who:()=>evWho('normal'),title:['Özel Olay!','Special Event!'],
  say:()=>{const l=DEPTS.slice(2+S.up.variety);if(l.length&&Math.random()<.6){const d=pick(l);G.evMiss=d;return L(`Bu markette neden ${d.e} yok?!`,`Why is there no ${d.e} in this store?!`)}G.evMiss=null;const d=pick(unlockedDepts());return L(`${d.e} nerede? Bulamıyorum!`,`Where is the ${d.e}? I can't find it!`)},
  ch:()=>G.evMiss?[{t:L('Yakında gelecek!','Coming soon!'),s:'-1 😊',c:'g',f:()=>{S.sat-=1;return L('Yükseltmelerden yeni reyon açabilirsin.','Unlock new departments in Upgrades.')}},{t:L('Özür Dile','Apologize'),s:'-3 😊',c:'b',f:()=>{S.sat-=3;return L('Pek memnun değil.','Not too happy.')}}]
   :[{t:L('Yerini Göster','Show the Way'),s:'+4 😊',c:'g',f:()=>{S.sat+=4;return L('Teşekkür etti!','Thanks a lot!')}},{t:L('Özür Dile','Apologize'),s:'-2 😊',c:'b',f:()=>{S.sat-=2;return L('Kendisi aradı...','Searched alone...')}}]},
 {id:'telefon',w:()=>.8,who:()=>evWho('funny'),title:['Komik Olay!','Funny Event!'],
  say:()=>L('Telefonumu kasada unuttum! Hemen bul getir!','I left my phone at checkout! Bring it now!'),
  ch:()=>[{t:L('Tamam','Okay'),s:'+15 🪙  +5 😊',c:'g',f:()=>{earn(15);S.sat+=5;return L('Bahşiş bıraktı!','Left a tip!')}},{t:L('Reddet','Refuse'),s:'-5 😊',c:'r',f:()=>{S.sat-=5;return L('Kendisi buldu, ama kırıldı.','Found it, but offended.')}}]},
 {id:'cocuk',w:()=>S.lvl>=3?1.2:0,who:()=>evWho('child'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Uppss! Ürünleri devirdim!','Oops! I knocked things over!'),
  ch:()=>[{t:L('Temizleyeceğim!','I\'ll clean it!'),s:L('Yerdeki pislikleri temizle','Clean the floor'),c:'g',f:()=>{if(!G.chaos)for(let i=0;i<3;i++)addMess(rnd(1,G.W-2),rnd(1,G.H-2));return null}}]},
 {id:'bos',w:()=>1,who:()=>evWho('impatient'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Bu raf bomboş! Ne biçim market burası?!','This shelf is empty! What kind of store is this?!'),
  ch:()=>[{t:L('Hemen dolduruyorum!','Restocking now!'),s:L('Rafı doldur','Restock the shelf'),c:'g',f:()=>{const l=G.shelves.filter(s=>s.stock>0);if(l.length){const s=pick(l);s.stock=0;fx(s.c+.5,s.r+.5,'❗','#e0392a');if(G.chaos)G.chaos.obj=s}return null}}]},
 {id:'araba',w:()=>1,who:()=>evWho('elderly'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Arabamı koridorda bıraktım, kimse geçemiyor!','I left my cart in the aisle, nobody can pass!'),
  ch:()=>[{t:L('Kaldıracağım','I\'ll move it'),s:L('Arabaya dokun','Tap the cart'),c:'g',f:()=>{const n=G.carts.length;spawnCart();if(G.chaos&&G.carts.length>n)G.chaos.obj=G.carts[G.carts.length-1];return null}}]},
 {id:'akin',w:()=>S.lvl>=4?1:0,who:()=>evWho('rich'),title:['Özel Olay!','Special Event!'],say:()=>L('Otobüs dolusu turist geliyor! Hazır mısın?','A busload of tourists is coming! Ready?'),
  ch:()=>[{t:L('Hazırım!','Ready!'),s:L('20 sn müşteri akını','20 s rush'),c:'g',f:()=>{G.rushT=20;return null}}]},
 {id:'keci',w:()=>S.lvl>=5?1:0,who:null,title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Marketin içine bir keçi girdi!','A goat got into the store!'),
  ch:()=>[{t:L('Keçiyi Yakala!','Catch the Goat!'),s:L('Blok patlat, keçiyi indir','Pop blocks, bring it down'),c:'y',f:()=>{setTimeout(goatGame,60);return null}}]},
 {id:'panda',w:()=>S.lvl>=6?.9:0,who:()=>evWho('child'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Anneee! Markete DEV bir panda girdi, ekmekleri yiyor!','Mom! A GIANT panda is eating the bread!'),
  ch:()=>[{t:L('Pandayı Kovala!','Shoo the Panda!'),s:L('Pandaya 5 kez dokun','Tap the panda 5 times'),c:'g',f:()=>null}]},
 {id:'elektrik',w:()=>S.lvl>=4?1:0,who:()=>evWho('elderly'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Işıklar gitti! Hiçbir şey göremiyorum, kasa da çalışmıyor!','The lights are out! I can\'t see and the till is dead!'),
  ch:()=>[{t:L('Sigortaya Koşuyorum!','Running to the fuse!'),s:L('Depodaki sigortayı onar','Fix the fuse by the stock room'),c:'y',f:()=>null}]},
 {id:'su',w:()=>S.lvl>=3?1:0,who:()=>evWho('normal'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Boru patladı! Her yer su oldu, kayıyoruz!','A pipe burst! Water everywhere, we\'re slipping!'),
  ch:()=>[{t:L('Hemen kuruturum!','Mopping now!'),s:L('Su birikintilerini temizle','Clean the puddles'),c:'g',f:()=>null}]},
 {id:'hirsiz',w:()=>S.lvl>=(satTier()===0?3:5)&&!(G&&G.cust.some(c=>c.reg==='kemal'))?(satTier()===0?4:1):0,who:()=>evWho('angry'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Hırsız var! Raflardan mal çalıyor, yakalayın!','Thief! He\'s stealing from the shelves, catch him!'),
  ch:()=>[{t:L('Yakalayacağım!','I\'ll catch him!'),s:L('Hırsıza dokun, peşine düş','Tap the thief to chase'),c:'r',f:()=>null}]},
 {id:'agirlik',w:()=>ISGYM()&&S.lvl>=3?1.6:0,who:()=>evWho('angry'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Biri ağırlıkları yere saçtı, her yer ter ve dambıl!','Someone dropped the weights everywhere!'),
  ch:()=>[{t:L('Hemen toplarım!','I\'ll clean it up!'),s:L('Dağılan her şeyi topla','Clean up the mess'),c:'r',f:()=>null}]},
 {id:'rakip',w:()=>S.lvl>=4?(satTier()===2?3:1):0,who:()=>evWho('angry'),title:['Kaos Anı!','Chaos Moment!'],say:()=>ISGYM()?L('Rakip salondan biri girdi, aletleri dağıtıyor!','Someone from the rival gym is wrecking the machines!'):L('Rakip marketten biri girdi, rafları deviriyor!','Someone from the rival store is knocking over shelves!'),
  ch:()=>[{t:L('Hemen durduracağım!','I\'ll stop him!'),s:L('Rakibe dokun, kovala, yerleri topla','Tap the rival, then clean up'),c:'r',f:()=>null}]},
 {id:'sut',w:()=>S.lvl>=2?1:0,who:null,title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Süt kolisi patladı!','A milk crate burst!'),ch:()=>[]},
 {id:'dustu',w:()=>1,who:()=>evWho('normal'),title:['Kaos Anı!','Chaos Moment!'],say:()=>L('Raftaki ürünler yere düştü!','Products fell on the floor!'),
  ch:()=>[{t:L('Toplarım!','I\'ll pick them up!'),s:L('Yerdekileri temizle','Clean the floor'),c:'g',f:()=>{if(!G.chaos){const s=pick(G.shelves);s.stock=Math.max(0,s.stock-2);addMess(s.acc.c+.5,s.acc.r+.5);addMess(s.acc.c+.5,s.acc.r+.5)}return null}}]}];
// ---------- yeni kaos olayları (3. hafta) ----------
function pandaMesh(){const g=new THREE.Group(),wh=mat('#f7f7f2'),bk=mat('#26262c');const B=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;g.add(b);return b};
 B(.5,.42,.62,wh,0,.42,0);B(.52,.2,.3,bk,0,.5,.12);for(const[x,z]of[[-.16,-.2],[.16,-.2],[-.16,.2],[.16,.2]])B(.15,.26,.15,bk,x,.13,z);
 B(.42,.38,.36,wh,0,.72,.36);for(const x of[-.16,.16]){B(.13,.13,.08,bk,x,.95,.34);B(.11,.12,.04,bk,x,.75,.55)}for(const x of[-.11,.11])B(.04,.04,.02,mat('#fff'),x,.76,.575);B(.12,.08,.06,bk,0,.65,.56);
 g.scale.setScalar(1.55);return g}
function thiefDress(ch){const hm=ch.o.getObjectByName('head-mesh');ch.o.updateMatrixWorld(true);const hb=new THREE.Box3().setFromObject(hm,true),hs=hb.getSize(new THREE.Vector3()),hc=hb.getCenter(new THREE.Vector3());
 const[hg,b]=boneWrap(ch,'head'),loc=b.worldToLocal(hc.clone()).multiplyScalar(b.getWorldScale(new THREE.Vector3()).x);
 const cap=new THREE.Mesh(new THREE.BoxGeometry(hs.x*1.06,hs.y*.32,hs.z*1.06),mat('#1d1d24'));cap.position.set(loc.x,loc.y+hs.y*.36,loc.z);hg.add(cap);
 const mask=new THREE.Mesh(new THREE.BoxGeometry(hs.x*1.08,hs.y*.17,hs.z*1.08),mat('#111'));mask.position.set(loc.x,loc.y+hs.y*.05,loc.z);hg.add(mask);
 const sack=new THREE.Mesh(new THREE.SphereGeometry(hs.x*.42,10,8),mat('#c9a46a'));sack.position.set(0,hs.y*.9,-hs.x*.6);sack.scale.y=1.15;ch.w.add(sack);return ch}
const HEMI0=1.7,SUN0=2.1;
function setDark(on){G.dark=on;HEMI.intensity=on?.18:HEMI0;sun.intensity=on?.08:SUN0;document.body.classList.toggle('dark',on);
 if(on&&!G.fuse){const f=new THREE.Group();wbox(.08,.3,.24,'#8a93a3',0,0,0,f);wbox(.02,.12,.06,'#ffcf2e',.05,0,0,f);f.position.set(-.2,.75,G.H-1.5);world.add(f);G.fuse=f}
 if(!on&&G.fuse){world.remove(G.fuse);G.fuse=null}}
function fuseGo(){const p=G.player;p.task={k:'fuse',acc:G.storAcc};p.work=0;goTo(p,G.storAcc.c,G.storAcc.r)}
function spawnPanda(){G.panda=mkPerson({role:'panda',x:G.door.c+.5,y:G.door.r+.5,sp:1.1,t:0,hp:5,eatT:2.5,jump:0})}
function updPanda(dt){const g=G.panda;g.t+=dt;if(g.jump>0)g.jump-=dt;
 if(g.hp<=0){if(!g.out){g.out=1;g.sp=2.6;goTo(g,G.door.c,G.door.r)}if(move(g,dt)||Math.hypot(g.x-G.door.c-.5,g.y-G.door.r-.5)<.4){G.panda=null}return}
 if(move(g,dt)){const c=ri(1,G.W-2),r=ri(1,G.H-2);if(!blocked(c,r))goTo(g,c,r)}
 if((g.eatT-=dt)<=0){g.eatT=rnd(2.5,4);for(const s of G.shelves)if(Math.abs(s.acc.c+.5-g.x)+Math.abs(s.acc.r+.5-g.y)<1.6&&s.stock>0){s.stock=Math.max(0,s.stock-2);fx(g.x,g.y,'😋 -2 '+s.dept.e,'#26262c');tone(160,.15,'triangle',.08);break}}}
function pandaHit(){const g=G.panda;if(!g||g.hp<=0)return;g.hp--;g.jump=.35;feel(1);tone(300+g.hp*60,.1,'square',.07);fx(g.x,g.y,g.hp>0?'💢 '+'❤️'.repeat(g.hp):'🐼💨','#e0392a');if(g.hp<=0){SFX.happy();say(G.player,L('Hadi bakalım, dışarı!','Out you go!'))}}
function spawnThief(){G.thief=mkPerson({role:'thief',model:'character-male-d',x:G.door.c+.5,y:G.door.r+.5,sp:1.75,t:0,stealT:2})}
function updThief(dt){const e=G.thief;e.t+=dt;
 if(e.t>22&&!e.esc){e.esc=1;e.sp=2.2;goTo(e,G.door.c,G.door.r)}
 if(e.esc&&Math.hypot(e.x-G.door.c-.5,e.y-G.door.r-.5)<.5){if(G.chaos&&G.chaos.id==='hirsiz')chaosEnd(false);else G.thief=null;return}
 if(move(e,dt)&&!e.esc){const c=ri(1,G.W-2),r=ri(1,G.H-2);if(!blocked(c,r))goTo(e,c,r)}
 if((e.stealT-=dt)<=0&&!e.esc){e.stealT=rnd(2,3.5);for(const s of G.shelves)if(Math.abs(s.acc.c+.5-e.x)+Math.abs(s.acc.r+.5-e.y)<1.6&&s.stock>0){s.stock--;e.loot=(e.loot||0)+1;fx(e.x,e.y,'🦹 +1 '+s.dept.e,'#26262c');break}}}
function catchThief(){if(!G.thief)return;fx(G.thief.x,G.thief.y,'👮 '+L('Yakalandı!','Caught!'),'#1c64d6');SFX.coin();feel(2);G.thief=null}
function waterBurst(){const s=pick(G.shelves),made=[];for(let i=0;i<6;i++){const m=addMess(s.acc.c+.5+rnd(-1.5,1.5),s.acc.r+.5+rnd(-1,1));if(m){m.k='#4dabf7';made.push(m)}}
 for(let i=0;i<14;i++){const a=Math.random()*6.28,v=rnd(1,2.4);G.spill.push({x:s.acc.c+.5,y:s.acc.r+.5,h:.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(2.5,4),e:'💧',rot:0,vr:0,life:8})}return made}
// 🧽 Süt Lekesi: parmakla silerek temizle
function stainGame(){const[W,H]=mgSize(),DUR=15,GX=24,GY=14;let t=DUR,done=false,res=null,left=0,tot=0;const grid=new Uint8Array(GX*GY);MG_ON=true;
 const h=`<div class="rib y">🧽 ${L('Lekeyi Temizle!','Clean the Spill!')}</div><div class="mgw"><div class="mgi"><div class="mgc"><b id="lT">${DUR}</b><span>${L('sn','s')}</span></div>
 <p>${L('Parmağınla ekranı <b>sil</b>! Sütün <b>%90</b>\'ını temizle.','<b>Swipe</b> to wipe! Clean <b>90%</b> of the milk.')}</p><p class="mgs" id="lP">0%</p><button class="btn r" id="lQ">${L('Bitir','Stop')}</button></div><canvas style="width:${W}px;height:${H}px;touch-action:none"></canvas></div>`;
 openModal(h,b=>{const[cv,x]=mgCanvas(b,W,H),st=document.createElement('canvas');st.width=W;st.height=H;const sx=st.getContext('2d'),tEl=b.querySelector('#lT'),pEl=b.querySelector('#lP');b.querySelector('#lQ').onclick=()=>{SFX.click();finish()};
  sx.fillStyle='#fbfbf4';for(let i=0;i<26;i++){const cx=W*(.12+Math.random()*.76),cy=H*(.15+Math.random()*.7),r=Math.min(W,H)*(.07+Math.random()*.12);sx.beginPath();sx.ellipse(cx,cy,r,r*.8,Math.random()*3,0,7);sx.fill();
   for(let gy=0;gy<GY;gy++)for(let gx=0;gx<GX;gx++){const px=(gx+.5)*W/GX,py=(gy+.5)*H/GY;if(Math.hypot((px-cx)/(r),(py-cy)/(r*.8))<1)grid[gy*GX+gx]=1}}
  tot=grid.reduce((a,v)=>a+v,0);left=tot;const R=Math.min(W,H)*.09;let lx=null,ly=null,sT=0;
  const wipe=(px,py)=>{sx.globalCompositeOperation='destination-out';sx.lineCap='round';sx.lineWidth=R*2;sx.beginPath();sx.moveTo(lx??px,ly??py);sx.lineTo(px,py);sx.stroke();sx.globalCompositeOperation='source-over';
   for(let gy=0;gy<GY;gy++)for(let gx=0;gx<GX;gx++){const i=gy*GX+gx;if(!grid[i])continue;const qx=(gx+.5)*W/GX,qy=(gy+.5)*H/GY;if(Math.hypot(qx-px,qy-py)<R*1.05){grid[i]=0;left--}}lx=px;ly=py;
   if((sT-=1)<=0){sT=6;noise(.08,.04,2600,0,null,1.5)}pEl.textContent=Math.round((1-left/tot)*100)+'%';if(left/tot<=.1)finish()};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}lx=ly=null;wipe(...pos(e))});
  cv.addEventListener('pointermove',e=>{if(done||!(e.buttons||e.pressure))return;wipe(...pos(e))});cv.addEventListener('pointerup',()=>{lx=ly=null});
  let last=performance.now();
  function frame(now){if(!mod.classList.contains('on')||!b.contains(cv))return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!done){t-=dt;tEl.textContent=Math.max(0,Math.ceil(t));if(t<=0)finish()}
   const c=Math.min(W,H)/6;for(let gy=0;gy*c<H;gy++)for(let gx=0;gx*c<W;gx++){x.fillStyle=(gx+gy)%2?'#e9d3b4':'#ffe6c4';x.fillRect(gx*c,gy*c,c,c)}x.drawImage(st,0,0);
   x.font=`${Math.round(H*.16)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.globalAlpha=.85;x.fillText('🥛',W*.86,H*.18);x.globalAlpha=1;if(res)mgRes(x,W,H,res);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);if(window.__km)window.__km.mg={wipe,W,H,left:()=>left};
  function finish(){if(done)return;done=true;const win=left/tot<=.1;res=win?L('Pırıl pırıl! ✨','Spotless! ✨'):L('Hâlâ lekeli 😕','Still messy 😕');if(win){SFX.clean();confetti(30);feel(2)}else SFX.err();
   setTimeout(()=>{closeModal();if(G.chaos&&G.chaos.id==='sut'){G.chaos.won=win;if(!win)chaosEnd(false)}},1100)}
 },()=>{MG_ON=false;done=true;if(G.chaos&&G.chaos.id==='sut'&&!G.chaos.won)$('chAct').hidden=false})}
let lastEv=null;
function triggerEvent(){const l=EVENTS.filter(e=>e.id!==lastEv&&e.w()>0);let tot=l.reduce((a,e)=>a+e.w(),0),r=Math.random()*tot,ev=l[0];for(const e of l){r-=e.w();if(r<=0){ev=e;break}}lastEv=ev.id;duck(3);if(ev.title[0]==='Kaos Anı!')return chaosStart(ev);SFX.event();feel(1);openEvent(ev)}
// ---------- KAOS ANI (sahne içi) ----------
const CSUB={agirlik:['Ağırlıklar her yere dağıldı!','Weights everywhere!'],rakip:['Rakip market sabotaj yapıyor!','The rival store is sabotaging you!'],panda:['Markete dev bir panda girdi!','A giant panda got in!'],elektrik:['Elektrikler kesildi!','Power outage!'],su:['Boru patladı, her yer su!','A pipe burst, water everywhere!'],hirsiz:['Markette hırsız var!','There\'s a thief in the store!'],sut:['Süt kolisi patladı, her yer süt!','A milk crate burst!'],iade:['Kızgın müşteri kasaya dayandı!','An angry customer stormed the till!'],cocuk:['Bir çocuk ürünleri devirdi!','A kid knocked the products over!'],bos:['Raf bomboş, müşteriler isyanda!','Empty shelf, customers riot!'],
 araba:['Koridor arabayla tıkandı!','The aisle is blocked by a cart!'],keci:['Marketin içine bir keçi girdi!','A goat got into the store!'],dustu:['Raftaki ürünler yere düştü!','Products fell off the shelves!']};
const CTASK={agirlik:['Dağılanları topla!','Clean up the mess!'],rakip:['Rakibi kovala, yerleri topla!','Chase the rival, clean up!'],panda:['Pandaya dokun, dışarı kovala!','Tap the panda to shoo it!'],elektrik:['Sigortayı onar!','Fix the fuse!'],su:['Suları temizle!','Mop up the water!'],hirsiz:['Hırsızı yakala!','Catch the thief!'],sut:['Sütü temizle!','Clean the milk!'],cocuk:['Yerleri temizle!','Clean the floor!'],dustu:['Yerleri temizle!','Clean the floor!'],bos:['Boş rafı doldur!','Restock the empty shelf!'],araba:['Arabayı kaldır!','Move the cart!'],keci:['Keçiyi yakala!','Catch the goat!']};
function siren(){for(let i=0;i<3;i++){tone(740,.22,'sawtooth',.05,i*.46,1.25);tone(988,.22,'sawtooth',.05,i*.46+.23,.8)}noise(.5,.08,300,0,null,.5)}
function spill(n,mess){const sh=G.shelves.slice().sort(()=>Math.random()-.5).slice(0,Math.max(1,Math.min(3,n/4|0)));const made=[];
 for(let i=0;i<n;i++){const s=sh[i%sh.length],a=Math.random()*Math.PI*2,v=rnd(1.2,2.6);G.spill.push({x:s.c+.5+rnd(-.3,.3),y:s.r+.5+rnd(-.2,.2),h:.9,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(2.2,3.6),e:s.dept.e,rot:rnd(0,6),vr:rnd(-12,12),life:22});
  if(i%3===0)s.stock=Math.max(0,s.stock-1)}
 if(mess)for(let i=0;i<mess;i++){const s=sh[i%sh.length],m=addMess(s.acc.c+.5+rnd(-1,1),s.acc.r+.5+rnd(-.5,.5));if(m)made.push(m)}return made}
function panic(){for(const c of G.cust){if(c.state==='leave'||c.dead)continue;say(c,pick(['😱','😨','Aaa!',L('İmdat!','Help!'),L('Kaçın!','Run!')]),2.4);if(!c.panicT){c.sp0=c.sp;c.sp*=1.6}c.panicT=3.5}}
function chaosStart(ev){const id=ev.id;G.chaos={ev,id,t:0,T:id==='keci'?25:id==='iade'?0:30,phase:'intro',obj:null,list:null};
 document.body.classList.add('chaos');$('chB').hidden=false;$('chT').textContent=L('Kaos Anı!','Chaos Moment!');$('chS').textContent=L(...CSUB[id]);$('chTm').hidden=true;
 siren();feel(2);SHK=Math.max(SHK,.85);panic();
 const big=id==='cocuk'||id==='dustu';const ms=spill(big?16:id==='keci'?10:id==='su'||id==='elektrik'||id==='rakip'?0:6,big?3:0);if(big)G.chaos.list=ms;
 if(id==='su')G.chaos.list=waterBurst();if(id==='agirlik'){G.chaos.list=[];for(let i=0;i<6;i++){const sh=pick(G.shelves),m=addMess(sh.acc.c+.5+rnd(-1,1),sh.acc.r+.5);if(m){m.k='#868e96';G.chaos.list.push(m)}}}if(id==='rakip'){G.chaos.list=[];G.chaos.T=40;spawnRival()}if(id==='panda')spawnPanda();if(id==='hirsiz')spawnThief();if(id==='elektrik'){setDark(true);tone(90,.6,'sawtooth',.08,0,.3)}
 if(id==='sut'){G.chaos.T=30;for(let i=0;i<10;i++)G.spill.push({x:rnd(2,G.W-2),y:rnd(2,G.H-2),h:.5,vx:rnd(-2,2),vy:rnd(-2,2),vh:rnd(2,3.5),e:'🥛',rot:0,vr:rnd(-8,8),life:10})}
 if(id==='keci'||id==='sut'){if(id==='keci')spawnGoat();G.chaos.phase='task';chTaskUI()}
 else{const go=()=>{if(!G||!G.chaos||G.chaos.ev!==ev)return;if(mod.classList.contains('on')||MG_ON)return setTimeout(go,700);SFX.event();openEvent(ev);modOnClose=()=>{if(!G||!G.chaos)return;if(G.chaos.T>0){G.chaos.phase='task';chTaskUI()}else chaosEnd(true,true)}};setTimeout(go,1500)}}
$('chAct').onclick=()=>{if(!G||!G.chaos)return;const id=G.chaos.id;SFX.click();if(id==='keci'){$('chAct').hidden=true;goatGame()}else if(id==='sut'){$('chAct').hidden=true;stainGame()}else if(id==='elektrik')fuseGo()};
function chTaskUI(){const c=G.chaos;tipOnce('chaos','⚠️','Kaos anı! Süre bitmeden üstteki görevi yap, bonus jeton kazan. Süre biterse memnuniyet düşer.','Chaos moment! Finish the task before time runs out for bonus coins.');$('chTm').hidden=false;$('chS').textContent=L(...CTASK[c.id]);const b=$('chAct');if(c.id==='keci'){b.hidden=false;b.textContent='🐐 '+L('Keçiyi Yakala!','Catch the Goat!')}else if(c.id==='sut'){b.hidden=false;b.textContent='🧽 '+L('Temizle!','Clean it!')}else if(c.id==='elektrik'){b.hidden=false;b.textContent='⚡ '+L('Sigortaya Koş!','Run to the Fuse!')}}
function chaosDone(){const c=G.chaos;if(c.id==='keci')return!G.goat;if(c.id==='panda')return!G.panda||G.panda.hp<=0;if(c.id==='hirsiz')return!G.thief;if(c.id==='rakip')return!G.rival&&!c.list.some(m=>G.messes.includes(m));if(c.id==='elektrik')return!G.dark;if(c.id==='sut')return!!c.won;if(c.list)return!c.list.some(m=>G.messes.includes(m));if(c.id==='bos')return!c.obj||c.obj.stock>0;if(c.id==='araba')return!c.obj||!G.carts.includes(c.obj);return true}
function chaosEnd(ok,quiet){const c=G.chaos;if(!c)return;if(ok)qa('chs');if(ok&&['su','rakip','sut'].includes(c.id)){G.mgNext='clean';G.mgCd=4}G.chaos=null;document.body.classList.remove('chaos');$('chB').hidden=true;$('chAct').hidden=true;
 if(G.dark)setDark(false);if(G.rival&&!ok)G.rival=null;if(G.panda&&!ok){G.panda.hp=0;toast(L('Panda karnını doyurup gitti 🐼','The panda ate and left 🐼'))}
 if(G.thief){const n=Math.min(S.coins,20+S.lvl*3+(G.thief.loot||0)*3);S.coins-=n;G.thief=null;if(!ok)setTimeout(()=>toast(L(`🦹 Hırsız kaçtı! -${n} 🪙`,`🦹 The thief escaped! -${n} 🪙`)),1300)}
 if(quiet)return;if(ok){const n=15+S.lvl*2;earn(n);S.sat=Math.min(100,S.sat+3);toast(L(`✅ Kaos çözüldü! +${n} 🪙`,`✅ Chaos solved! +${n} 🪙`));SFX.level();confetti(30);feel(1);const p=G.player;flyCoins(...P(p.x,p.y,CHAR_H),5)}
 else{S.sat=Math.max(0,S.sat-6);toast(L('⏰ Süre doldu! Müşteriler memnun değil 😠','⏰ Time up! Customers are unhappy 😠'));SFX.angry()}}
function updChaos(dt){for(const q of G.spill){q.life-=dt;if(q.h>0||q.vh>0){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vh-=9.8*dt;q.h+=q.vh*dt;q.rot+=q.vr*dt;if(q.h<=0){q.h=0;q.vh=q.vh<-1.5?-q.vh*.3:0;q.vx*=.45;q.vy*=.45;q.vr*=.3}q.x=Math.max(0,Math.min(G.W,q.x));q.y=Math.max(0,Math.min(G.H,q.y))}}
 if(!G.chaos)for(const q of G.spill)if(q.life>4)q.life=4;
 G.spill=G.spill.filter(q=>q.life>0);
 for(const c of G.cust)if(c.panicT>0&&(c.panicT-=dt)<=0){c.sp=c.sp0||c.sp;c.panicT=0}
 const c=G.chaos;if(!c)return;c.t+=dt;if(c.phase!=='task')return;
 if(chaosDone())return chaosEnd(true);const left=Math.max(0,c.T-(c.t-(c.t0??(c.t0=c.t))));$('chTm').textContent='⏱ '+String(Math.floor(left/60)).padStart(2,'0')+':'+String(Math.ceil(left)%60).padStart(2,'0');$('chTm').classList.toggle('lo',left<8);
 if(left<=0){if(c.id==='keci'){chaosEnd(false,true);toast(L('Keçi markette dolaşıyor! Dokun ve yakala!','The goat roams the store! Tap to catch it!'))}else chaosEnd(false)}}
function spawnCart(){const cand=[];for(let r=0;r<G.H;r++)for(let c=0;c<G.W;c++)if(!blocked(c,r)&&!G.res[K(c,r)]&&!(r===G.H-1&&c<3))cand.push({c,r});
 for(let t=0;t<20&&cand.length;t++){const k=cand.splice(Math.random()*cand.length|0,1)[0];G.carts.push(k);
  // tüm kilit hücreler hâlâ erişilebilir mi?
  const ok=[G.storAcc,G.cash,G.serve,G.door,...G.shelves.map(s=>s.acc)].every(q=>path(G.door.c,G.door.r,q.c,q.r)!==null);if(ok)return;G.carts.pop()}}

// ---- Mini oyun: Keçiyi Yakala (blok patlatma) ----
const MG_T=[{e:'🍎',a:'#ff6b6b',b:'#d63031'},{e:'🥛',a:'#74c0fc',b:'#1c7ed6'},{e:'🍞',a:'#ffc078',b:'#e8590c'},{e:'🥬',a:'#8ce99a',b:'#2f9e44'},{e:'🍇',a:'#d0a2ff',b:'#7048e8'}];
let MG_ON=false;
function goatGame(){const C=7,R=8,NT=S.lvl>=12?5:4,MOVES=Math.max(8,12-Math.floor(Math.max(0,S.lvl-5)/4));
 let moves=MOVES,busy=false,done=false,res=null,grid=[],parts=[],pops=[],shake=0;
 const rt=()=>({t:Math.random()*NT|0,dy:0,v:0});
 for(let r=0;r<R;r++){grid[r]=[];for(let c=0;c<C;c++)grid[r][c]=rt()}
 const gc=Math.random()*(C-2)+1|0;grid[0][gc]={t:'goat',dy:0,v:0};
 const land=innerWidth>innerHeight,cell=Math.max(28,Math.min(56,Math.floor(Math.min((Math.min(innerWidth*.92,460)-28)/C,(innerHeight-(land?120:250))/(R+.5)))));MG_ON=true;
 const W=C*cell,H=R*cell;
 const h=`<div class="rib y">🐐 ${L('Keçiyi Yakala!','Catch the Goat!')}</div>
 <div class="mgw"><div class="mgi"><div class="mgc"><b id="gMv">${moves}</b><span>${L('hamle','moves')}</span></div>
 <p>${L('Aynı renkten <b>2+</b> bitişik bloğa dokun, patlat. Keçiyi <b>en alt sıraya</b> indir!','Tap <b>2+</b> touching blocks of one colour. Bring the goat to the <b>bottom row</b>!')}</p>
 <p class="mgs">💣 ${L('5+ blok = bomba','5+ blocks = bomb')}</p><button class="btn r" id="gQ">${L('Vazgeç','Give up')}</button></div>
 <canvas id="gC" style="width:${W}px;height:${H+cell*.5}px;touch-action:none"></canvas></div>`;
 openModal(h,b=>{const cv=b.querySelector('#gC'),dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=(H+cell*.5)*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
  const mvEl=b.querySelector('#gMv');b.querySelector('#gQ').onclick=()=>{SFX.click();finish(false)};
  const at=(r,c)=>r>=0&&r<R&&c>=0&&c<C?grid[r][c]:null;
  function group(r,c){const t=grid[r][c].t,seen=new Set([r*C+c]),st=[[r,c]],out=[];while(st.length){const[a,bb]=st.pop();out.push([a,bb]);for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(a+dr,bb+dc);const k=(a+dr)*C+bb+dc;if(q&&q.t===t&&!seen.has(k)){seen.add(k);st.push([a+dr,bb+dc])}}}return out}
  function anyMove(){for(let r=0;r<R;r++)for(let c=0;c<C;c++){const t=grid[r][c].t;if(t==='bomb')return true;if(t==='goat')continue;if((at(r,c+1)||{}).t===t||(at(r+1,c)||{}).t===t)return true}return false}
  function shuffle(){const ts=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(typeof grid[r][c].t==='number')ts.push(grid[r][c].t);ts.sort(()=>Math.random()-.5);let i=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(typeof grid[r][c].t==='number')grid[r][c].t=ts[i++];if(!anyMove())shuffle()}
  function burst(r,c,col){for(let i=0;i<6;i++)parts.push({x:(c+.5)*cell,y:(r+.5)*cell,vx:(Math.random()-.5)*260,vy:-Math.random()*260-40,l:.6,col})}
  function remove(cells){for(const[r,c]of cells){const t=grid[r][c];if(!t||t.t==='goat')continue;burst(r,c,typeof t.t==='number'?MG_T[t.t].b:'#555');pops.push({r,c,t:t.t,a:0});grid[r][c]=null}}
  function gravity(){for(let c=0;c<C;c++){let w=R-1;for(let r=R-1;r>=0;r--){const t=grid[r][c];if(t){if(w!==r){t.dy-=(w-r)*cell;grid[w][c]=t;grid[r][c]=null}w--}}let k=1;for(let r=w;r>=0;r--){const t=rt();t.dy=-(w-r+k)*cell-cell*.3;grid[r][c]=t}}}
  function goatRow(){for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(grid[r][c]&&grid[r][c].t==='goat')return[r,c];return[0,0]}
  function tap(px,py){if(busy||done)return;const c=Math.floor(px/cell),r=Math.floor(py/cell);const t=at(r,c);if(!t||t.dy)return;
   if(t.t==='goat'){SFX.goat();shake=.3;return}
   if(t.t==='bomb'){const cells=[];for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)if(at(r+a,c+d))cells.push([r+a,c+d]);remove(cells);tone(120,.3,'sawtooth',.12,0,.4);noise(.3,.12,200,0,null,.6);shake=.25;feel(1)}
   else{const g=group(r,c);if(g.length<2){tone(160,.08,'square',.05);t.dy=-4;return}
    remove(g);tone(420+Math.min(g.length,10)*45,.12,'triangle',.1);if(g.length>=5){grid[r][c]={t:'bomb',dy:0,v:0};pops=pops.filter(p=>!(p.r===r&&p.c===c));tone(880,.15,'sine',.08,.08)}}
   moves--;mvEl.textContent=moves;gravity();busy=true}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const b2=cv.getBoundingClientRect();tap((e.clientX-b2.left)*W/b2.width,(e.clientY-b2.top)*(H+cell*.5)/b2.height-cell*.5)});
  function tile(px,py,t,sc=1){const s=cell*.92*sc,o=(cell-s)/2;x.save();x.translate(px+o,py+o);
   let A,B,E;if(t==='goat'){A='#fffaf0';B='#d9c9a8';E='🐐'}else if(t==='bomb'){A='#6c757d';B='#343a40';E='💣'}else{A=MG_T[t].a;B=MG_T[t].b;E=MG_T[t].e}
   const g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,A);g.addColorStop(1,B);x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.roundRect(0,s*.06,s,s,s*.22);x.fill();
   x.fillStyle=g;x.beginPath();x.roundRect(0,0,s,s,s*.22);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.roundRect(s*.1,s*.07,s*.8,s*.25,s*.12);x.fill();
   x.font=`${Math.round(s*.6)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(E,s/2,s*.55);x.restore()}
  let last=performance.now();
  function frame(now){if(!mod.classList.contains('on')||!b.contains(cv))return;const dt=Math.min(.05,(now-last)/1000);last=now;
   x.clearRect(0,0,W,H+cell*.5);x.save();if(shake>0){shake-=dt;x.translate((Math.random()-.5)*6,0)}x.translate(0,cell*.5);
   x.fillStyle='#2b3a55';x.beginPath();x.roundRect(-2,-2,W+4,H+4,14);x.fill();
   x.fillStyle='#3d5a80';x.globalAlpha=.55;x.beginPath();x.roundRect(0,(R-1)*cell,W,cell,10);x.fill();x.globalAlpha=1;
   x.font=`${cell*.36}px sans-serif`;x.textAlign='center';x.fillText('🏁',W-cell*.3,(R-.5)*cell+cell*.13);
   let moving=false;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const t=grid[r][c];if(!t)continue;if(t.dy<0){t.v+=2600*dt;t.dy=Math.min(0,t.dy+t.v*dt);moving=true;if(t.dy===0){t.v=0}}
    const wob=t.t==='goat'?Math.sin(now/160)*.05:0;x.save();x.translate((c+.5)*cell,(r+.5)*cell+t.dy);x.rotate(wob);tile(-cell/2,-cell/2,t.t);x.restore()}
   for(const p of pops){p.a+=dt*5;if(p.a<1)tile(p.c*cell,p.r*cell,p.t,1+p.a*.4)}pops=pops.filter(p=>p.a<1);
   for(const p of parts){p.l-=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.max(0,p.l/.6);x.fillStyle=p.col;x.fillRect(p.x-4,p.y-4,8,8)}x.globalAlpha=1;parts=parts.filter(p=>p.l>0);
   const[gr]=goatRow();x.restore();
   x.fillStyle='#5a3d1e';x.font=`800 ${cell*.34}px 'Baloo 2',sans-serif`;x.textAlign='left';x.fillText(`🐐 ${R-1-gr} ${L('sıra kaldı','rows to go')}`,4,cell*.36);
   if(busy&&!moving){busy=false;const[gr2]=goatRow();if(gr2===R-1)finish(true);else if(moves<=0)finish(false);else if(!anyMove()){shuffle();toast(L('Karıştırıldı!','Shuffled!'))}}
   if(res){x.fillStyle='rgba(20,30,50,.6)';x.fillRect(0,0,W,H+cell*.5);x.fillStyle='#fff';x.textAlign='center';x.font=`800 ${cell*.6}px 'Baloo 2',sans-serif`;x.fillText(res,W/2,(H+cell*.5)/2)}
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame);if(window.__km)window.__km.mg={grid,C,R,cell,cv,busy:()=>busy,moves:()=>moves};
  function finish(win){if(done)return;done=true;res=win?L('Yakalandı! 🐐','Caught! 🐐'):L('Kaçtı! 💨','Escaped! 💨');
   if(win){SFX.coin();tone(660,.12,'triangle',.1,.1);tone(880,.2,'triangle',.1,.22);feel(2);confetti(40)}else{SFX.goat();feel(1)}
   setTimeout(()=>{closeModal();if(win){G.goat=null;const n=30+moves*4;earn(n);S.c.goat++;S.st.goats++;qa('goat');S.sat=Math.min(100,S.sat+3);toast(L(`Keçi yakalandı! +${n} 🪙`,`Goat caught! +${n} 🪙`))}
    else{spawnGoat();toast(L('Keçi markete kaçtı! Dokun ve yakala!','The goat ran into the store! Tap to catch it!'))}hud()},1100)}
 },()=>{MG_ON=false;if(!done){done=true;spawnGoat()}})}
// ---------- yeni mini oyunlar ----------
function mgCanvas(b,W,H){const cv=b.querySelector('canvas'),dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);return[cv,x]}
function mgSize(){const land=innerWidth>innerHeight;return land?[Math.min(440,innerWidth-300),Math.min(250,innerHeight-120)]:[Math.min(400,innerWidth*.86),Math.min(320,innerHeight*.42)]}
function mgOpenDepts(){const u=Math.min(DEPTS.length,2+S.up.variety),ds=DEPTS.slice(0,u);while(ds.length<3)ds.push(DEPTS[ds.length]);return ds}
function mgRes(x,W,H,t){x.fillStyle='rgba(20,30,50,.62)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${Math.min(40,W/9)}px 'Baloo 2',sans-serif`;x.fillText(t,W/2,H/2)}
// ⚡ Turbo Kasa: banttaki ürünleri okuyucu alanındayken dokunarak okut
function scanGame(){const[W,H]=mgSize(),DUR=20,ds=mgOpenDepts(),BAD=['🧸','🐸','🧦'];let t=DUR,lives=3,sc=0,cmb=0,best=0,items=[],sp=.6,v=W*.38,done=false,res=null,fl=0,flc='',parts=[];MG_ON=true;
 const h=`<div class="rib y">⚡ ${L('Turbo Kasa!','Turbo Checkout!')}</div><div class="mgw"><div class="mgi"><div class="mgc"><b id="sT">${DUR}</b><span>${L('sn','s')}</span></div>
 <p>${L('Ürün <b>yeşil okuyucuya</b> gelince ekrana dokun! Oyuncakları (🧸🐸🧦) <b>okutma</b>.','Tap when a product is in the <b>green scanner</b>! <b>Don\'t</b> scan toys (🧸🐸🧦).')}</p><p class="mgs" id="sL">❤️❤️❤️</p><button class="btn r" id="sQ">${L('Bitir','Stop')}</button></div><canvas style="width:${W}px;height:${H}px;touch-action:none"></canvas></div>`;
 openModal(h,b=>{const[cv,x]=mgCanvas(b,W,H),zx=W*.66,zw=Math.max(56,W*.15),by=H*.58,tEl=b.querySelector('#sT'),lEl=b.querySelector('#sL');b.querySelector('#sQ').onclick=()=>{SFX.click();finish()};
  const burst=(px,py,c)=>{for(let i=0;i<8;i++)parts.push({x:px,y:py,vx:(Math.random()-.5)*300,vy:-Math.random()*260,l:.5,c})};
  function tap(){if(done)return;let bi=-1,bd=1e9;items.forEach((it,i)=>{const d=Math.abs(it.x-zx);if(d<zw/2+14&&d<bd){bd=d;bi=i}});
   if(bi<0){cmb=0;fl=.25;flc='#e0392a';tone(170,.1,'square',.06);return}
   const it=items.splice(bi,1)[0];if(it.bad){lives--;cmb=0;fl=.35;flc='#e0392a';tone(140,.25,'sawtooth',.08);feel(1);lEl.textContent='❤️'.repeat(Math.max(0,lives))+'🖤'.repeat(3-Math.max(0,lives));if(lives<=0)finish()}
   else{sc++;cmb++;best=Math.max(best,cmb);fl=.2;flc='#3fbf3a';tone(1500+Math.min(cmb,10)*60,.06,'square',.05);burst(it.x,by-22,'#7be05a')}}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();tap()});
  let last=performance.now(),spT=.2;
  function frame(now){if(!mod.classList.contains('on')||!b.contains(cv))return;const dt=Math.min(.05,(now-last)/1000);last=now;
   if(!done){t-=dt;tEl.textContent=Math.max(0,Math.ceil(t));if(t<=0)finish();v+=dt*W*.012;sp=Math.max(.34,sp-dt*.012);
    if((spT-=dt)<=0){spT=sp*(.7+Math.random()*.6);const bad=Math.random()<.17;items.push({x:-30,e:bad?BAD[Math.random()*3|0]:ds[Math.random()*ds.length|0].e,bad})}
    for(const it of items)it.x+=v*dt;const gone=items.filter(it=>it.x>W+30);if(gone.some(it=>!it.bad))cmb=0;items=items.filter(it=>it.x<=W+30)}
   x.clearRect(0,0,W,H);x.fillStyle='#2b3a55';x.beginPath();x.roundRect(0,0,W,H,14);x.fill();
   // bant
   x.fillStyle='#1d2433';x.fillRect(0,by-4,W,40);x.strokeStyle='#3a4458';x.lineWidth=3;const off=(now/1000*v)%26;for(let i=-1;i<W/26+1;i++){x.beginPath();x.moveTo(i*26+off,by);x.lineTo(i*26+off-8,by+32);x.stroke()}
   // okuyucu
   x.fillStyle=fl>0?flc:'rgba(63,191,58,.35)';x.globalAlpha=fl>0?.6:1;x.fillRect(zx-zw/2,by-70,zw,106);x.globalAlpha=1;x.strokeStyle='#7be05a';x.lineWidth=3;x.strokeRect(zx-zw/2,by-70,zw,106);
   x.strokeStyle='#ff4d4d';x.lineWidth=2;x.beginPath();x.moveTo(zx,by-66);x.lineTo(zx,by+32);x.stroke();if(fl>0)fl-=dt;
   x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.font=`${Math.round(Math.min(44,H*.17))}px sans-serif`;for(const it of items)x.fillText(it.e,it.x,by-20);
   for(const p of parts){p.l-=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.max(0,p.l/.5);x.fillStyle=p.c;x.fillRect(p.x-3,p.y-3,6,6)}x.globalAlpha=1;parts=parts.filter(p=>p.l>0);
   x.fillStyle='#fff';x.font=`800 ${Math.round(H*.1)}px 'Baloo 2',sans-serif`;x.textAlign='left';x.fillText('🧾 '+sc,12,H*.12);if(cmb>=3){x.textAlign='right';x.fillStyle='#ffcf2e';x.fillText('🔥x'+cmb,W-12,H*.12)}
   if(res)mgRes(x,W,H,res);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);if(window.__km)window.__km.mg={tap,items:()=>items,zx,zw,sc:()=>sc};
  function finish(){if(done)return;done=true;const win=sc>=8;res=win?L(`Süper! ${sc} ürün 🧾`,`Great! ${sc} items 🧾`):L(`${sc} ürün okuttun`,`${sc} items scanned`);
   if(win){SFX.coin();feel(2);confetti(30)}else SFX.err();
   setTimeout(()=>{closeModal();const n=sc*2+best+S.lvl,tb=Math.min(25,8+Math.round(sc*.6));if(sc>0)earn(n);G.turboT=sc>0?tb:0;S.st.mg=(S.st.mg||0)+1;qa('mg');
    toast(sc>0?L(`+${n} 🪙 · ⚡ Kasa ${tb} sn turbo!`,`+${n} 🪙 · ⚡ ${tb}s turbo checkout!`):L('Bir dahaki sefere!','Next time!'));hud()},1200)}
 },()=>{MG_ON=false;done=true})}
// 📦 Raf Dizme: düşen ürünü doğru rafa gönder
function sortGame(){const[W,H]=mgSize(),DUR=25,ds=mgOpenDepts().sort(()=>Math.random()-.5).slice(0,3);let t=DUR,lives=3,sc=0,done=false,res=null,cur=null,fly=[],v=H*.22,parts=[],flash=[0,0,0];MG_ON=true;
 const h=`<div class="rib g">📦 ${L('Rafları Diz!','Stock the Shelves!')}</div><div class="mgw"><div class="mgi"><div class="mgc"><b id="oT">${DUR}</b><span>${L('sn','s')}</span></div>
 <p>${L('Düşen ürün hangi rafa aitse <b>o rafa dokun</b>! Yere düşerse kırılır.','Tap the <b>matching shelf</b> for the falling item! Don\'t let it drop.')}</p><p class="mgs" id="oL">❤️❤️❤️</p><button class="btn r" id="oQ">${L('Bitir','Stop')}</button></div><canvas style="width:${W}px;height:${H}px;touch-action:none"></canvas></div>`;
 openModal(h,b=>{const[cv,x]=mgCanvas(b,W,H),lw=W/3,sy=H*.74,tEl=b.querySelector('#oT'),lEl=b.querySelector('#oL');b.querySelector('#oQ').onclick=()=>{SFX.click();finish()};
  const newItem=()=>{const k=Math.random()*3|0;cur={k,e:ds[k].e,x:W/2,y:-20}};newItem();
  const hurt=()=>{lives--;feel(1);tone(140,.25,'sawtooth',.08);lEl.textContent='❤️'.repeat(Math.max(0,lives))+'🖤'.repeat(3-Math.max(0,lives));if(lives<=0)finish()};
  function tap(px){if(done||!cur)return;const k=Math.max(0,Math.min(2,Math.floor(px/lw)));const ok=k===cur.k;fly.push({e:cur.e,x:cur.x,y:cur.y,tx:(k+.5)*lw,ty:sy+10,a:0,ok});flash[k]=ok?.3:-.3;
   if(ok){sc++;tone(700+Math.min(sc,12)*40,.08,'triangle',.08);for(let i=0;i<8;i++)parts.push({x:(k+.5)*lw,y:sy,vx:(Math.random()-.5)*260,vy:-Math.random()*240,l:.5})}else hurt();
   v+=H*.012;newItem()}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect();tap((e.clientX-r.left)*W/r.width)});
  let last=performance.now();
  function frame(now){if(!mod.classList.contains('on')||!b.contains(cv))return;const dt=Math.min(.05,(now-last)/1000);last=now;
   if(!done){t-=dt;tEl.textContent=Math.max(0,Math.ceil(t));if(t<=0)finish();if(cur){cur.y+=v*dt;cur.x=W/2+Math.sin(now/300)*W*.06;if(cur.y>sy-10){fly.push({e:'💥',x:cur.x,y:sy-10,tx:cur.x,ty:sy-10,a:0,ok:false});hurt();newItem()}}}
   x.clearRect(0,0,W,H);x.fillStyle='#2b3a55';x.beginPath();x.roundRect(0,0,W,H,14);x.fill();
   for(let k=0;k<3;k++){const d=ds[k],c=d.col||'#59657a';x.fillStyle=flash[k]>0?'#3fbf3a':flash[k]<0?'#e0392a':c;x.globalAlpha=flash[k]?.85:.9;x.beginPath();x.roundRect(k*lw+5,sy,lw-10,H-sy-5,10);x.fill();x.globalAlpha=1;
    if(flash[k])flash[k]+=flash[k]>0?-dt:dt,Math.abs(flash[k])<.02&&(flash[k]=0);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(k*lw+5,sy-3,lw-10,4);
    x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.font=`${Math.round((H-sy)*.55)}px sans-serif`;x.fillText(d.e,(k+.5)*lw,sy+(H-sy)/2);if(k)x.fillStyle='rgba(255,255,255,.08)',x.fillRect(k*lw-1,0,2,sy)}
   x.fillStyle='#000';x.font=`${Math.round(H*.15)}px sans-serif`;if(cur)x.fillText(cur.e,cur.x,cur.y);
   for(const f of fly){f.a+=dt*5;const e=Math.min(1,f.a);x.globalAlpha=1-Math.max(0,f.a-1);x.fillText(f.e,f.x+(f.tx-f.x)*e,f.y+(f.ty-f.y)*e);x.globalAlpha=1}fly=fly.filter(f=>f.a<1.6);
   for(const p of parts){p.l-=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.max(0,p.l/.5);x.fillStyle='#ffcf2e';x.fillRect(p.x-3,p.y-3,6,6)}x.globalAlpha=1;parts=parts.filter(p=>p.l>0);
   x.fillStyle='#fff';x.font=`800 ${Math.round(H*.08)}px 'Baloo 2',sans-serif`;x.textAlign='left';x.fillText('📦 '+sc,10,H*.08);
   if(res)mgRes(x,W,H,res);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);if(window.__km)window.__km.mg={tap,cur:()=>cur,lw,sc:()=>sc};
  function finish(){if(done)return;done=true;const win=sc>=10;res=win?L(`Harika! ${sc} ürün 📦`,`Awesome! ${sc} items 📦`):L(`${sc} ürün dizdin`,`${sc} items stocked`);
   if(win){SFX.coin();feel(2);confetti(30)}else SFX.err();
   setTimeout(()=>{closeModal();const n=sc*2+S.lvl,cap=capOf(S.up.cap);let put=0;for(let i=0;i<sc;i++){const sh=G.shelves.filter(s=>s.dept.id===ds[i%3].id&&s.stock<cap).sort((a,b)=>a.stock-b.stock)[0];if(sh){sh.stock++;put++}}
    if(sc>0)earn(n);S.st.mg=(S.st.mg||0)+1;qa('mg');toast(sc>0?(put?L(`+${n} 🪙 · ${put} ürün raflara dizildi!`,`+${n} 🪙 · ${put} items shelved!`):`+${n} 🪙`):L('Bir dahaki sefere!','Next time!'));hud()},1200)}
 },()=>{MG_ON=false;done=true})}
// ===== v4.1 yeni mini oyunlar: Hırsızı Bul, Süper Temizlik, Fiyat Hafızası, Kaçan Araba =====
function mgBase(o){const[W,H]=mgSize();let t=o.dur,done=false,res=null;MG_ON=true;
 const h=`<div class="rib ${o.rc||'y'}">${o.title}</div><div class="mgw"><div class="mgi"><div class="mgc"><b class="mT">${o.dur}</b><span>${L('sn','s')}</span></div><p>${o.hint}</p><p class="mgs mS"></p><button class="btn r mQ">${L('Bitir','Stop')}</button></div><canvas style="width:${W}px;height:${H}px;touch-action:none"></canvas></div>`;
 openModal(h,b=>{const[cv,x]=mgCanvas(b,W,H),tEl=b.querySelector('.mT'),sEl=b.querySelector('.mS');
  const g={W,H,x,set:s=>{sEl.innerHTML=s},finish,isDone:()=>done};b.querySelector('.mQ').onclick=()=>{SFX.click();finish()};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}g.dn=1;o.down&&o.down(g,...pos(e))});
  cv.addEventListener('pointermove',e=>{if(!done&&g.dn&&o.mv)o.mv(g,...pos(e))});cv.addEventListener('pointerup',()=>{g.dn=0});
  o.init&&o.init(g);let last=performance.now();
  function frame(now){if(!mod.classList.contains('on')||!b.contains(cv))return;const dt=Math.min(.05,(now-last)/1000);last=now;
   if(!done){t-=dt;tEl.textContent=Math.max(0,Math.ceil(t));if(t<=0)finish();else o.upd&&o.upd(g,dt)}
   x.clearRect(0,0,W,H);x.fillStyle=o.bg||'#2b3a55';x.beginPath();x.roundRect(0,0,W,H,14);x.fill();x.save();x.beginPath();x.roundRect(0,0,W,H,14);x.clip();o.draw(g,x,now/1000);x.restore();if(res)mgRes(x,W,H,res);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);if(window.__km)window.__km.mg=g;
  function finish(){if(done)return;done=true;const r=o.end(g);res=r.msg;if(r.win){SFX.coin();feel(2);confetti(30)}else SFX.err();
   setTimeout(()=>{closeModal();if(r.n>0)earn(r.n);r.after&&r.after();S.st.mg=(S.st.mg||0)+1;qa('mg');toast(r.toast||(r.n>0?`+${r.n} 🪙`:L('Bir dahaki sefere!','Next time!')));hud()},1200)}
 },()=>{MG_ON=false;done=true})}
function emo(x,e,px,py,s,a){x.globalAlpha=a??1;x.font=`${Math.round(s)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText(e,px,py);x.globalAlpha=1}
function mgTxt(x,t,px,py,s,c,al){x.font=`800 ${Math.round(s)}px 'Baloo 2',sans-serif`;x.textAlign=al||'center';x.textBaseline='middle';x.fillStyle=c||'#fff';x.fillText(t,px,py)}
// 🔍 Hırsızı Bul
function thiefGame(){const FACES=['🧑','👩','👴'],R=4;let r=0,sc=0,ph,pt,ppl,th,fb=null,fbT=0;
 const round=g=>{const n=Math.min(9,5+r*2),{W,H}=g;ppl=[];for(let i=0;i<n;i++){const c=i%4,rw=i/4|0;ppl.push({x:W*(.14+c*.24)+(rw%2?W*.1:0),y:H*(.3+rw*.3),f:FACES[Math.random()*3|0]})}
  th=Math.random()*n|0;ph='show';pt=0;g.set(L(`Tur ${r+1}/${R} · Bulunan: ${sc}`,`Round ${r+1}/${R} · Found: ${sc}`))};
 mgBase({title:'🔍 '+L('Hırsızı Bul!','Find the Thief!'),rc:'r',dur:45,bg:'#3d3326',hint:L('Ürünü <b>cebine atanı</b> izle! Herkes karışınca <b>hırsıza dokun</b>.','Watch who <b>pockets</b> the item! After the shuffle, <b>tap the thief</b>.'),
  init:round,
  upd:(g,dt)=>{pt+=dt;const{W,H}=g;if(fb&&(fbT-=dt)<=0){fb=null;if(++r>=R)g.finish();else round(g)}
   if(ph==='show'&&pt>2.2){ph='mix';pt=0;for(const p of ppl){p.tx=p.x;p.ty=p.y}}
   if(ph==='mix'){const sp=W*(.35+r*.18);for(const p of ppl){if(Math.hypot(p.tx-p.x,p.ty-p.y)<4){p.tx=W*(.1+Math.random()*.8);p.ty=H*(.25+Math.random()*.6)}const d=Math.hypot(p.tx-p.x,p.ty-p.y)||1;p.x+=(p.tx-p.x)/d*sp*dt;p.y+=(p.ty-p.y)/d*sp*dt}
    if(pt>2.2+r*.7){ph='pick';pt=0}}},
  down:(g,px,py)=>{if(ph!=='pick'||fb)return;let bi=-1,bd=g.H*.14;ppl.forEach((p,i)=>{const d=Math.hypot(p.x-px,p.y-py);if(d<bd){bd=d;bi=i}});if(bi<0)return;
   const ok=bi===th;fb={ok,i:bi};fbT=1.1;if(ok){sc++;tone(900,.1,'triangle',.08);feel(1)}else{tone(150,.25,'sawtooth',.08)}},
  draw:(g,x,tt)=>{const{W,H}=g,s=H*.17;x.fillStyle='#5a4a35';for(let i=0;i<6;i++)x.fillRect(i*W/6+4,4,W/6-8,H*.1);for(let i=0;i<6;i++)emo(x,['🍫','🧃','🍪','🥫','🧀','🍬'][i],(i+.5)*W/6,H*.06,H*.08);
   const sorted=ppl.map((p,i)=>[p,i]).sort((a,b)=>a[0].y-b[0].y);
   for(const[p,i]of sorted){x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(p.x,p.y+s*.5,s*.35,s*.1,0,0,7);x.fill();emo(x,p.f,p.x,p.y,s);
    if(fb&&(i===fb.i||i===th)){x.strokeStyle=i===th?'#3fbf3a':'#e0392a';x.lineWidth=4;x.beginPath();x.arc(p.x,p.y,s*.62,0,7);x.stroke();if(i===th)emo(x,'🦹',p.x+s*.45,p.y-s*.45,s*.5)}}
   if(ph==='show'){const p=ppl[th],k=Math.min(1,pt/1.4),sx=W*.25,sy=H*.08;emo(x,'🍫',sx+(p.x-sx)*k,sy+(p.y-sy)*k-Math.sin(k*3.14)*H*.1,s*.5,1-Math.max(0,(pt-1.4)*2));if(pt>1.3)emo(x,'😏',p.x+s*.4,p.y-s*.4,s*.45);mgTxt(x,L('👀 İzle!','👀 Watch!'),W/2,H*.93,H*.09,'#ffcf2e')}
   else if(ph==='mix')mgTxt(x,L('🔀 Karışıyor...','🔀 Shuffling...'),W/2,H*.93,H*.09,'#fff');else if(!fb)mgTxt(x,L('👆 Hırsız hangisi?','👆 Who is the thief?'),W/2,H*.93,H*.09,'#ffcf2e')},
  end:()=>{const n=sc*(8+S.lvl*2),win=sc>=3;return{win,n,msg:win?L(`Dedektif! ${sc}/${R} 🕵️`,`Detective! ${sc}/${R} 🕵️`):L(`${sc}/${R} hırsız`,`${sc}/${R} thieves`),
   after:()=>{S.sat=Math.min(100,S.sat+sc*3)},toast:sc?L(`+${n} 🪙 · +${sc*3} 😊 Hırsızlar seni tanıdı!`,`+${n} 🪙 · +${sc*3} 😊 Thieves know you now!`):0}}})}
// 🧽 Süper Temizlik
function cleanGame(){let st=[],bugs=[],cl=0,bk=0,tot=0,bt=4,sp=[];const wp=(g,px,py)=>{for(const s of st)if(Math.hypot(s.x-px,s.y-py)<s.r+g.H*.06){s.hp-=.12;if(s.hp<=0){cl++;tone(1200,.05,'sine',.05);sp.push({x:s.x,y:s.y,l:.6,e:'✨'})}}st=st.filter(s=>s.hp>0);if(Math.random()<.2)noise(.06,.03,2600,0,null,1.5);g.set(`🧽 ${cl}/${tot} · 🪳 ${bk}`)};
 mgBase({title:'🧽 '+L('Süper Temizlik!','Super Clean!'),rc:'b',dur:22,bg:'#e9dcc6',hint:L('Lekeleri parmağınla <b>sil</b>, kaçan böceklere <b>dokun</b>!','<b>Swipe</b> the stains, <b>tap</b> the bugs!'),
  init:g=>{const{W,H}=g;for(let i=0;i<9;i++)st.push({x:W*(.1+Math.random()*.8),y:H*(.15+Math.random()*.75),r:Math.min(W,H)*(.07+Math.random()*.06),hp:1,c:['#8d6e63','#7cb342','#ab47bc','#f9a825'][i%4]});tot=st.length;
   for(let i=0;i<2;i++)bugs.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*6.3});g.set(`🧽 0/${tot} · 🪳 0`)},
  upd:(g,dt)=>{const{W,H}=g;if((bt-=dt)<=0&&bugs.length<4){bt=3.5;bugs.push({x:-10,y:H*Math.random(),a:0})}
   for(const b of bugs){b.a+=(Math.random()-.5)*dt*8;b.x+=Math.cos(b.a)*W*.45*dt;b.y+=Math.sin(b.a)*W*.45*dt;if(b.x<0||b.x>W)b.a=Math.PI-b.a;if(b.y<0||b.y>H)b.a=-b.a;b.x=Math.max(0,Math.min(W,b.x));b.y=Math.max(0,Math.min(H,b.y))}
   for(const p of sp)p.l-=dt;sp=sp.filter(p=>p.l>0);if(!st.length&&!bugs.length)g.finish()},
  down:(g,px,py)=>{const i=bugs.findIndex(b=>Math.hypot(b.x-px,b.y-py)<g.H*.12);if(i>=0){const b=bugs.splice(i,1)[0];bk++;sp.push({x:b.x,y:b.y,l:.6});tone(500,.06,'square',.06);feel(1);g.set(`🧽 ${cl}/${tot} · 🪳 ${bk}`);return}wp(g,px,py)},
  mv:wp,
  draw:(g,x)=>{const{W,H}=g,c=Math.min(W,H)/5;for(let gy=0;gy*c<H;gy++)for(let gx=0;gx*c<W;gx++){x.fillStyle=(gx+gy)%2?'#e9d3b4':'#ffe6c4';x.fillRect(gx*c,gy*c,c,c)}
   for(const s of st){x.globalAlpha=.25+.65*s.hp;x.fillStyle=s.c;x.beginPath();x.ellipse(s.x,s.y,s.r,s.r*.75,0,0,7);x.fill();x.beginPath();x.arc(s.x+s.r*.7,s.y+s.r*.3,s.r*.3,0,7);x.fill()}x.globalAlpha=1;
   for(const b of bugs){x.save();x.translate(b.x,b.y);x.rotate(b.a+Math.PI/2);emo(x,'🪳',0,0,H*.11);x.restore()}for(const p of sp)emo(x,p.e||'💥',p.x,p.y,H*.12,p.l/.6)},
  end:()=>{const win=cl>=tot&&!bugs.length,n=cl*2+bk*4+S.lvl;return{win,n,msg:win?L('Pırıl pırıl! ✨','Spotless! ✨'):L(`${cl}/${tot} leke`,`${cl}/${tot} stains`),
   after:()=>{if(win){S.sat=Math.min(100,S.sat+6);const k=Math.min(G.messes.length,4);G.messes.splice(0,k);S.c.clean+=k}},toast:win?L(`+${n} 🪙 · +6 😊 Market tertemiz!`,`+${n} 🪙 · +6 😊 Store is spotless!`):0}}})}
// 🧠 Fiyat Hafızası
function memGame(hik){const EM=['🍎','🍌','🍞','🥐','🥤','🧃','🍿','🍫','🧊','🍦','🧀','🥚'],PR=[5,10,15,20,25,30,35,40,45,50,60,75],R=3;let r=0,sc=0,ph,pt,items,q,opts,fb=null,fbT=0;
 const round=g=>{const k=3+r,em=EM.slice().sort(()=>Math.random()-.5).slice(0,k),pr=PR.slice().sort(()=>Math.random()-.5).slice(0,k);items=em.map((e,i)=>({e,p:pr[i]}));q=Math.random()*k|0;
  const o=new Set([items[q].p]);for(const it of items)if(o.size<4)o.add(it.p);while(o.size<4)o.add(PR[Math.random()*PR.length|0]);opts=[...o].sort(()=>Math.random()-.5);ph='show';pt=0;g.set(L(`Tur ${r+1}/${R} · Doğru: ${sc}`,`Round ${r+1}/${R} · Correct: ${sc}`))};
 const bx=(g,i)=>{const{W,H}=g,w=W*.21;return[W*.04+i*(w+W*.027),H*.62,w,H*.25]};
 mgBase({title:'🧠 '+L('Fiyat Hafızası!','Price Memory!'),rc:'g',dur:50,bg:'#26405e',hint:(hik?L('🎩 Hikmet Bey seni sınıyor! ','🎩 Mr. Hikmet is testing you! '):'')+L('Fiyatları <b>ezberle</b>, sonra sorulanı <b>bil</b>!','<b>Memorize</b> the prices, then <b>answer</b>!'),
  init:round,
  upd:(g,dt)=>{pt+=dt;if(ph==='show'&&pt>2.4+r*.8){ph='ask';pt=0}if(fb&&(fbT-=dt)<=0){fb=null;if(++r>=R)g.finish();else round(g)}},
  down:(g,px,py)=>{if(ph!=='ask'||fb)return;for(let i=0;i<4;i++){const[a,b,w,h]=bx(g,i);if(px>a&&px<a+w&&py>b&&py<b+h){const ok=opts[i]===items[q].p;fb={ok,i};fbT=1;if(ok){sc++;tone(900,.1,'triangle',.08)}else tone(150,.25,'sawtooth',.08);feel(1)}}},
  draw:(g,x)=>{const{W,H}=g,k=items.length;
   if(ph==='show'){const cw=W/k;items.forEach((it,i)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(i*cw+5,H*.18,cw-10,H*.62,12);x.fill();emo(x,it.e,(i+.5)*cw,H*.38,Math.min(cw*.55,H*.22));mgTxt(x,it.p+'🪙',(i+.5)*cw,H*.66,Math.min(cw*.24,H*.12),'#1d2a44')});
    x.fillStyle='#ffcf2e';x.fillRect(0,H-6,W*(1-pt/(2.4+r*.8)),6);mgTxt(x,L('👀 Ezberle!','👀 Memorize!'),W/2,H*.09,H*.09,'#ffcf2e')}
   else{emo(x,items[q].e,W/2,H*.24,H*.24);mgTxt(x,L('Bu kaç para?','How much?'),W/2,H*.47,H*.09);
    for(let i=0;i<4;i++){const[a,b,w,h]=bx(g,i),sel=fb&&(fb.i===i||opts[i]===items[q].p);x.fillStyle=sel?(opts[i]===items[q].p?'#3fbf3a':'#e0392a'):'#fff';x.beginPath();x.roundRect(a,b,w,h,12);x.fill();mgTxt(x,opts[i]+'🪙',a+w/2,b+h/2,Math.min(h*.42,w*.24),sel?'#fff':'#1d2a44')}}},
  end:()=>{const n=sc*(10+S.lvl*2),gm=sc>=R?(hik?2:1):0;return{win:sc>=2,n,msg:sc>=R?L('Hafıza ustası! 🧠','Memory master! 🧠'):L(`${sc}/${R} doğru`,`${sc}/${R} correct`),
   after:()=>{if(gm){S.gems+=gm}},toast:n?L(`+${n} 🪙`+(gm?` · +${gm} 💎`:''),`+${n} 🪙`+(gm?` · +${gm} 💎`:'')):0}}})}
// 🏃 Kaçan Araba
function cartGame(){let lane=1,cx=null,obs=[],sc=0,lives=3,sp,spT=.5,off=0,hit=0,dist=0;const OB=['📦','🍌','🧍','🛢️'];
 mgBase({title:'🛒 '+L('Kaçan Araba!','Runaway Cart!'),rc:'g',dur:25,bg:'#d9c7a6',hint:L('Araba kaydı! <b>Sağa-sola dokun</b>, engellerden kaç, 🪙 topla.','The cart is loose! <b>Tap left/right</b>, dodge, grab 🪙.'),
  init:g=>{sp=g.H*.5;cx=g.W/2;g.set('❤️❤️❤️ · 🪙 0')},
  down:(g,px)=>{lane=Math.max(0,Math.min(2,lane+(px<g.W/2?-1:1)));tone(500,.04,'sine',.04)},
  upd:(g,dt)=>{const{W,H}=g,lw=W/3;sp+=H*.02*dt;off=(off+sp*dt)%40;dist+=dt;cx+=((lane+.5)*lw-cx)*Math.min(1,dt*14);if(hit>0)hit-=dt;
   if((spT-=dt)<=0){spT=Math.max(.35,.9-dist*.02)*(.7+Math.random()*.5);const coin=Math.random()<.45;obs.push({l:Math.random()*3|0,y:-20,e:coin?'🪙':OB[Math.random()*4|0],coin})}
   for(const o of obs){o.y+=sp*dt;if(!o.hit&&o.y>H*.78&&o.y<H*.9&&Math.abs((o.l+.5)*lw-cx)<lw*.4){o.hit=1;if(o.coin){sc++;tone(1400,.05,'square',.05)}else if(hit<=0){lives--;hit=1;feel(1);tone(140,.25,'sawtooth',.08);if(lives<=0)g.finish()}g.set('❤️'.repeat(Math.max(0,lives))+'🖤'.repeat(3-Math.max(0,lives))+' · 🪙 '+sc)}}
   obs=obs.filter(o=>o.y<H+30&&!(o.hit&&o.coin))},
  draw:(g,x)=>{const{W,H}=g,lw=W/3;for(let i=-1;i<H/40+1;i++){x.fillStyle=i%2?'#efe1c6':'#e2cfaa';x.fillRect(0,i*40+off,W,40)}
   x.fillStyle='rgba(0,0,0,.12)';x.fillRect(lw-1,0,2,H);x.fillRect(2*lw-1,0,2,H);x.fillStyle='#c0392b';x.fillRect(0,0,6,H);x.fillRect(W-6,0,6,H);
   for(const o of obs)emo(x,o.e,(o.l+.5)*lw,o.y,H*.13,o.hit?.4:1);if(hit<=0||(hit*10|0)%2)emo(x,'🛒',cx,H*.84,H*.17)},
  end:()=>{const n=sc*3+S.lvl,win=sc>=10&&lives>0;return{win,n,msg:win?L(`Usta sürücü! 🪙${sc}`,`Pro driver! 🪙${sc}`):L(`🪙 ${sc} topladın`,`🪙 ${sc} collected`)}}})}
const MG4={thief:[thiefGame,'🔍 Hırsızı Bul!','🔍 Find the Thief!'],clean:[cleanGame,'🧽 Süper Temizlik!','🧽 Super Clean!'],mem:[()=>memGame(G.memHik),'🧠 Fiyat Hafızası!','🧠 Price Memory!'],cart:[cartGame,'🛒 Kaçan Araba!','🛒 Runaway Cart!']};
function updMG4(dt){if(S.tut<3||S.lvl<3)return false;
 if(satTier()===0&&Math.random()<dt*.06){mgOffer('thief');return true}
 if(G.mgNext){const k=G.mgNext;G.mgNext=null;mgOffer(k);return true}
 if(G.messes.length>=5&&Math.random()<dt*.1){mgOffer('clean');return true}
 const hk=G.cust.find(c=>c.reg==='hikmet'&&!c.memD&&c.state!=='leave');if(hk&&S.lvl>=5){hk.memD=1;G.memHik=1;mgOffer('mem');return true}
 if(S.lvl>=4&&Math.random()<dt*.006){G.memHik=0;mgOffer('mem');return true}
 const d=new Date().toDateString();if(S.cartD!==d&&Math.random()<dt*.02){S.cartD=d;mgOffer('cart');return true}
 if(S.lvl>=5&&Math.random()<dt*.004){mgOffer('thief');return true}return false}
// mini oyun teklifleri (yüzen düğme)
function mgOffer(k){if(G.mgOff||G.chaos||MG_ON)return;G.mgOff={k,t:12};const b=$('mgA');b.textContent=MG4[k]?L(MG4[k][1],MG4[k][2]):k==='scan'?L('⚡ Turbo Kasa!','⚡ Turbo Checkout!'):L('📦 Hızlı Diz!','📦 Quick Stock!');b.hidden=false;SFX.event()}
function updMG(dt){if(G.turboT>0)G.turboT-=dt;const b=$('mgA');
 if(G.mgOff){if((G.mgOff.t-=dt)<=0||G.chaos){G.mgOff=null;b.hidden=true;G.mgCd=30}return}
 if((G.mgCd=(G.mgCd??25)-dt)>0||G.chaos||MG_ON||S.tut<3)return;
 if(updMG4(dt))return;
 if(S.lvl>=3&&G.queue.length>=4){mgOffer('scan');return}
 if(S.lvl>=4&&G.shelves.some(s=>s.stock===0)&&Math.random()<dt*.15)mgOffer('sort')}
function spawnGoat(){G.goat=mkPerson({role:'goat',x:G.door.c+.5,y:G.door.r+.5,sp:2.3,t:0});G.goatT=0}
function updGoat(dt){const g=G.goat;g.t+=dt;if(move(g,dt)){const c=ri(0,G.W-1),r=ri(0,G.H-1);if(!blocked(c,r))goTo(g,c,r)}
 if((G.goatT-=dt)<=0){G.goatT=rnd(3,6);SFX.goat();if(Math.random()<.6)addMess(g.x,g.y);for(const s of G.shelves)if(Math.abs(s.acc.c+.5-g.x)+Math.abs(s.acc.r+.5-g.y)<1.2&&s.stock>0){s.stock--;break}}}
function catchGoat(by){if(!G.goat)return;fx(G.goat.x,G.goat.y,'+20','#b9770f',true);earn(20);S.c.goat++;S.st.goats++;qa('goat');S.c.event++;S.st.events++;S.sat+=3;G.goat=null;SFX.coin();toast(L('Keçi yakalandı! 🐐','Goat caught! 🐐'))}

// ---------- level ----------
function gProg(g){const[t,n]=g;let v=0;if(['serve','earn','restock','clean','event','upgrade'].includes(t))v=S.c[t]-S.lb[t];else if(t==='hire')v=Object.values(S.emp).filter(x=>x>0).length;else if(t==='dept')v=2+S.up.variety;else if(t==='size')v=S.up.size;else if(t==='sat')v=Math.round(S.sat);return[Math.min(v,n),n]}
function curGoals(){if(S.lvl<=LEVELS.length)return LEVELS[S.lvl-1];const k=S.lvl-LEVELS.length;return[['serve',100+k*30],['earn',3000+k*1200]]}
function gText(g){const[t]=g,[v,n]=gProg(g);const T={serve:[`${n} müşteriye hizmet et`,`Serve ${n} customers`],earn:[`${fmt(n)} jeton kazan`,`Earn ${fmt(n)} coins`],restock:[`${n} kez raf doldur`,`Restock ${n} times`],clean:[`${n} pislik/araba temizle`,`Clean ${n} messes/carts`],event:[`${n} kaos olayını çöz`,`Resolve ${n} chaos events`],upgrade:[`${n} yükseltme al`,`Buy ${n} upgrades`],hire:[`${n} çalışan işe al`,`Hire ${n} staff`],dept:[`${n} reyon aç`,`Open ${n} departments`],size:[`Marketi büyüt (${n}. seviye)`,`Expand store (lv ${n})`],sat:[`Memnuniyet %${n} olsun`,`Reach ${n}% satisfaction`]}[t];return`${L(...T)} (${t==='earn'?fmt(v):v}/${t==='earn'?fmt(n):n})`}
function checkLevel(){const gs=curGoals();if(gs.every(g=>{const[v,n]=gProg(g);return v>=n}))levelDone()}

// ---------- update ----------
let lastT=0;
let lastDraw=0;function capFps(){return paused||!running?12:(S.eco!==false?30:60)}
function loop(now){if(!document.hidden&&now-lastDraw<1000/capFps()-3){requestAnimationFrame(loop);return}lastDraw=now;if(document.hidden){requestAnimationFrame(loop);return}const t=now/1000,dt=Math.min(.05,t-(lastT||t));lastT=t;if(running&&!paused&&G)for(let i=0;i<(window.__ff||1)&&!paused;i++)update(dt);if(G&&running){draw(dt);if(!paused)fpsTick(dt)}shakeStep(dt);if(G)comboUI();requestAnimationFrame(loop)}
// ---------- müşteri siparişleri ----------
const ORD_LV=5;
function ordNew(){const ds=[...new Map(G.shelves.map(s=>[s.dept.id,s.dept])).values()];if(!ds.length)return;
 const n=Math.min(ds.length,1+Math.floor(Math.random()*Math.min(3,ds.length))),pick=ds.sort(()=>Math.random()-.5).slice(0,n);
 const it=pick.map(d=>({d,n:1+Math.floor(Math.random()*(S.lvl>=12?3:2)),h:0})),tot=it.reduce((a,o)=>a+o.n,0),T=Math.round(35+tot*10);
 const T2=T+(curPerk().time||0);G.ord={it,T:T2,t:T2,val:Math.round(it.reduce((a,o)=>a+o.n*o.d.p,0)*1.6+S.lvl)};G.ordH='';
 [0,.18,.5,.68].forEach(d=>tone(1320,.12,'sine',.07,d));toast(L('📱 Yeni sipariş geldi!','📱 New order!'));
 tipOnce('ord','🛵','Sipariş geldi! Listedeki ürünlerin rafına git, poşete topla. Hepsi tamam olunca kuryeye götür. Hızlı olursan bahşiş!','Order in! Walk to the shelves on the list to pack items, then take the bag to the courier. Be quick for a tip!')}
function ordReady(){return G.ord&&G.ord.it.every(o=>o.h>=o.n)}
function ordPick(s){if(!G.ord)return 0;const o=G.ord.it.find(x=>x.d.id===s.dept.id&&x.h<x.n);if(!o||s.stock<=0)return 0;
 const k=Math.min(o.n-o.h,s.stock);s.stock-=k;o.h+=k;SFX.box();fx(s.c+.5,s.r+.5,'🛍️ +'+k+' '+s.dept.e,'#7a2ea0');
 if(ordReady()){SFX.happy();toast(L('Sipariş hazır! Kuryeye götür 🛵','Order ready! Take it to the courier 🛵'))}return k}
function ordGo(){const p=G.player;if(!G.ord||!ordReady())return;p.task={k:'ord'};p.work=0;if(!goTo(p,G.door.c,G.door.r))goTo(p,G.serve.c,G.serve.r)}
function ordDeliver(){const o=G.ord,pk=curPerk(),tip=Math.round(o.val*.6*o.t/o.T*(1+(pk.tip||0)));earn(o.val+tip);S.st.ord=(S.st.ord||0)+1;qa('ord');if(pk.sat)S.sat=Math.min(100,S.sat+pk.sat);if(G.courO)G.courO.t=0;setTimeout(courCheck,1200);G.ord=null;G.ordT=rnd(40,70);G.ordH='';
 SFX.coin();confetti(24);feel(1);const r=$('ord').getBoundingClientRect();flyCoins(r.left+r.width/2,r.top+20,6);
 toast(tip>0?L(`Teslim edildi! +${o.val} 🪙  Bahşiş +${tip} 🎁`,`Delivered! +${o.val} 🪙  Tip +${tip} 🎁`):L(`Teslim edildi! +${o.val} 🪙`,`Delivered! +${o.val} 🪙`))}
function updOrd(dt){if(ISGYM()||S.lvl<ORD_LV||S.tut<3)return;
 if(!G.ord){if(G.chaos)return;if((G.ordT=(G.ordT??20)-dt)<=0)ordNew();return}
 if((G.ord.t-=dt)<=0){G.ord=null;G.ordT=rnd(50,80);G.ordH='';S.sat-=4;SFX.angry();toast(L('Kurye bekleyemedi, sipariş iptal 😞','Courier left, order cancelled 😞'))}}
function ordUI(){const el=$('ord');if(!G||!G.ord){if(!el.hidden){el.hidden=true;el.innerHTML=''}return}el.hidden=false;const gb=$('goal').getBoundingClientRect();el.style.top=(gb.height?gb.bottom+8:56)+'px';const o=G.ord,rd=ordReady(),sec=Math.max(0,Math.ceil(o.t));
 const h=`<div class="oh">🛵 ${L('Sipariş','Order')}<b class="${sec<=10?'late':''}">${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</b></div><div class="obar"><i style="width:${(o.t/o.T*100).toFixed(0)}%"></i></div><div class="oit">${o.it.map(x=>`<span class="${x.h>=x.n?'ok':''}">${x.d.e} ${x.h}/${x.n}</span>`).join('')}</div>`+(rd?`<button class="og">${L('Kuryeye götür','Deliver')} ➜</button>`:'');
 if(h!==G.ordH){G.ordH=h;el.innerHTML=h;const b=el.querySelector('.og');if(b)b.onclick=e=>{e.stopPropagation();SFX.click();ordGo()}}}
// ---------- toptancı / kamyon ----------
const TOP_LV=7,TOPP=[{e:'📦',n:30,c:45,tr:'Küçük koli',en:'Small load'},{e:'🗃️',n:80,c:110,tr:'Orta yük',en:'Medium load'},{e:'🚛',n:180,c:230,tr:'Büyük yük',en:'Big load'}],TOP_ECO=60,TOP_FAST=15,TOP_FM=1.6;
const depOn=()=>S.dep!=null;
function depTake(n){if(!depOn())return n;const k=Math.min(n,S.dep);S.dep-=k;return k}
function truckMesh(){const g=new THREE.Group();wbox(1.25,.62,.62,'#f4f1ea',-.2,.5,0,g);wbox(1.26,.12,.63,'#e0392a',-.2,.62,0,g);wbox(.46,.5,.6,'#ff8a1c',.66,.42,0,g);wbox(.08,.22,.5,'#9fd8ff',.9,.52,0,g);
 for(const x of[-.6,.1,.66])for(const z of[.29,-.29])wbox(.24,.24,.08,'#26262c',x,.13,z,g);g.scale.setScalar(1.25);return g}
function openTop(){const tr=S.trk,h=`<button class="x" aria-label="Kapat">✕</button><div class="rib">🚚 ${L('Toptancı','Wholesaler')}</div><p class="note" style="margin-top:0">${L(`Depoda <b>${S.dep}</b> ürün var.`,`<b>${S.dep}</b> items in stock room.`)}${tr?' · '+L(`🚚 Kamyon yolda (${Math.ceil(tr.t)} sn)`,`🚚 Truck on the way (${Math.ceil(tr.t)}s)`):''}</p><div class="cards">`+
 TOPP.map((o,i)=>{const fc=Math.round(o.c*TOP_FM);return`<div class="cd"><div class="ic">${o.e}</div><b>${L(o.tr,o.en)}</b><small>${o.n} ${L('ürün','items')}</small><div class="sbr"><button class="buy tb" data-t="${i}" data-f="0" ${tr||S.coins<o.c?'disabled':''}>${o.c} 🪙<small>🐢 ${TOP_ECO} ${L('sn','s')}</small></button><button class="buy tb" data-t="${i}" data-f="1" ${tr||S.coins<fc?'disabled':''} style="background:linear-gradient(#ffb02e,#f07a12);box-shadow:0 3px 0 #a84f00">${fc} 🪙<small>⚡ ${TOP_FAST} ${L('sn','s')}</small></button></div></div>`}).join('')+
 `</div><p class="note">${L('🐢 Ekonomik: ucuz ama yavaş. ⚡ Hızlı: pahalı ama hemen gelir.','🐢 Economy: cheap but slow. ⚡ Express: pricey but fast.')}</p>`;
 openModal(h,b=>b.querySelectorAll('[data-t]').forEach(x=>x.addEventListener('click',()=>{topOrder(+x.dataset.t,x.dataset.f==='1');closeModal()})))}
function topOrder(i,fast){const o=TOPP[i],c=fast?Math.round(o.c*TOP_FM):o.c;if(S.trk||S.coins<c)return;S.coins-=c;const T=fast?TOP_FAST:TOP_ECO;S.trk={n:o.n,t:T,T};S.st.trk=(S.st.trk||0)+1;qa('trk');SFX.coin();toast(L(`🚚 Sipariş verildi! ${T} sn içinde gelir`,`🚚 Ordered! Arrives in ${T}s`));save()}
function updTruck(dt){if(S.lvl>=TOP_LV&&!depOn()){S.dep=60}
 if(depOn()&&S.dep<20&&!S.trk)tipOnce('depL','🚚','Depo azalıyor! 🚚 Toptancıdan yeni mal sipariş et, yoksa raflar boş kalır.','Stock room running low! Order more from the 🚚 Wholesaler.');
 const k=S.trk,stopX=G.stor.c+.6,z=G.H+2.85;
 if(!k&&G.trkO&&G.trkO.ph!=='leave'){G.trkO=null}
 if(G.trkO){const o=G.trkO;if(o.m.parent!==world)world.add(o.m);if(o.ph==='leave'){o.m.position.x+=dt*4;if(o.m.position.x>G.W+14){world.remove(o.m);G.trkO=null}}}
 if(!k)return;k.t-=dt;
 if(k.t<6&&!G.trkO){const m=truckMesh();m.position.set(-16,0,z);world.add(m);G.trkO={m,ph:'in'}}
 if(G.trkO&&G.trkO.ph==='in'){const f=Math.max(0,Math.min(1,1-k.t/6)),e=1-Math.pow(1-f,2.2);G.trkO.m.position.set(-16+(stopX+16)*e,0,z)}
 if(k.t<=0){S.dep+=k.n;S.trk=null;if(G.trkO)G.trkO.ph='leave';SFX.box();setTimeout(()=>SFX.stock(),180);feel(1);
  for(let i=0;i<5;i++)fx(G.stor.c+.5+rnd(-.3,.3),G.stor.r+.3,'📦','#8a5a2b');toast(L(`🚚 Toptancı geldi! +${k.n} ürün depoda`,`🚚 Delivery! +${k.n} items in stock`));save();setTimeout(()=>mgOffer('sort'),1500)}}
function update(dt){
 S.st.play+=dt;S.sat=Math.max(0,Math.min(100,S.sat));
 // spawn
 const maxC=maxCustOf(S.up.cust);const alive=G.cust.filter(c=>c.state!=='leave').length;
 if((G.spawnT-=dt)<=0){const base=7.5/(1+.22*S.up.cust)*(1.35-S.sat/100*.6);G.spawnT=G.rushT>0?.9:Math.max(1.4,base*(satTier()===2?.8:1)*(G.discT>0?.65:1))*rnd(.7,1.3);if(alive<maxC+(G.rushT>0?4:0)&&(S.tut>=1||alive<1))spawnCust()}
 if(G.rushT>0)G.rushT-=dt;if(G.regCd>0)G.regCd-=dt;
 for(const c of G.cust)if(c.state!=='queue')updCust(c,dt);else{if(c.say&&(c.sayT-=dt)<=0)c.say=null;const ast=(G.emps.some(e=>e.role==='assistant')?.8:1)*staffAtt()*(G.emps.some(e=>e.role==='cashier'&&hasT(e,'guler'))?.85:1);c.pat-=dt*c.pm*ast*(c.type==='angry'?1.2:1)*decF();if(c.pat<=0)leave(c,true)}
 updQueue(dt);G.cust=G.cust.filter(c=>!c.dead);
 updPlayer(dt);for(const e of G.emps)updEmp(e,dt);if(G.goat)updGoat(dt);if(G.panda)updPanda(dt);if(G.thief)updThief(dt);if(G.rival)updRival(dt);updSat(dt);updBizInc(dt);
 for(const f of G.fx)f.a+=dt;G.fx=G.fx.filter(f=>f.a<1.2);
 if(G.cmbT>0&&(G.cmbT-=dt)<=0)G.cmb=0;
 updChaos(dt);updOrd(dt);updTruck(dt);updMG(dt);updCour(dt);
 if(G.ring&&(G.ring.t-=dt)<=0)G.ring=null;
 // events
 if(S.lvl>=3&&S.tut>=3&&(G.evT-=dt)<=0){G.evT=rnd(45,80)*(satTier()===0?.65:1);triggerEvent();return}
 if((G.lvT-=dt)<=0){G.lvT=.5;checkLevel();hud()}
 if((G.saveT-=dt)<=0){G.saveT=5;persist()}
}
function persist(){if(G)S.stock=G.shelves.map(s=>s.stock);if((running||!S.last)&&!clockBack())S.last=nowT();save()}

// ---------- HUD ----------
// ---------- açılan özellikler + rehber kartları ----------
const FEAT=[{k:'top',lv:TOP_LV,btn:'bTop',ic:'🚚',t:['Toptancı açıldı! Depodaki mal artık sınırlı. Bitince kamyonla sipariş ver: ekonomik ya da hızlı.','Wholesaler unlocked! Stock room is now limited. Order by truck: economy or express.']},{k:'up',lv:4,btn:'bUp',ic:'⬆️',t:['Yükseltmeler açıldı! Raf, kasa ve taşıma kapasiteni buradan büyüt.','Upgrades unlocked! Grow shelves, till speed and carrying here.']},
 {k:'staff',lv:6,btn:'bStaff',ic:'👥',t:['Çalışan alabilirsin! Her adayın bir artısı bir eksisi var: "hızlı ama sakar" gibi. Dikkatli seç!','You can hire staff! Each candidate has a plus and a minus, like "fast but clumsy". Choose wisely!']},
 {k:'prod',lv:8,btn:'bProd',ic:'🛒',t:['Fiyatları ayarlayabilirsin. Pahalı = daha çok jeton ama kızgın müşteri!','You can set prices. Expensive = more coins but angrier customers!']}];
function gateUI(){document.documentElement.lang=S.lang;for(const f of FEAT){const on=S.lvl>=f.lv,b=$(f.btn);b.hidden=!on;b.classList.toggle('new',on&&!S.seen[f.k]);if(on&&!S.seen['c_'+f.k]&&running&&!paused){S.seen['c_'+f.k]=1;coach(f.ic,L(...f.t))}}}
function seenF(k){if(!S.seen[k]){S.seen[k]=1;save();gateUI()}}
let coachT=0;
function coach(ic,txt){const c=$('coach');c.querySelector('.ci').textContent=ic;c.querySelector('.ct').textContent=txt;c.querySelector('button').textContent=L('Anladım 👍','Got it 👍');c.hidden=false;c.classList.remove('in');void c.offsetWidth;c.classList.add('in');clearTimeout(coachT);coachT=setTimeout(()=>c.hidden=true,9000)}
function tipOnce(k,ic,tr,en){if(S.seen[k])return;S.seen[k]=1;save();coach(ic,L(tr,en))}
// ---------- sen yokken kazanç ----------
const OFFMAX=240;
function offRate(){const e=S.emp;return(2+S.lvl)*(.25+(e.cashier?.3:0)+(e.stocker?.15:0)+(e.cleaner?.1:0)+(e.assistant?.1:0))*(1+.1*S.up.cust)}
function awayTxt(m){m=Math.round(m);const h=m/60|0,mm=m%60;return h?L(`${h} sa ${mm} dk`,`${h}h ${mm}m`):L(`${mm} dk`,`${mm} min`)}
function checkOffline(){const back=clockBack(),now=nowT(),last=Math.min(S.last||now,now);S.last=now;save();if(S.tut<3||back)return;const min=Math.min(OFFMAX*(BZ().mgr?2:1),(now-last)/60000);if(min<2)return;const n=Math.round(min*offRate()*(BZ().mgr?1.5:1));if(n<1)return;
 const cashier=S.emp.cashier>0,tip=S.lvl>=6&&!cashier?L('💡 Kasiyer işe alırsan sen yokken çok daha fazla kazanırsın!','💡 Hire a cashier to earn much more while away!'):L('💡 Seviye atladıkça ve çalışan aldıkça bu kazanç büyür.','💡 This grows as you level up and hire staff.');
 openModal(`<div class="rib y">🌙 ${L('Hoş geldin patron!','Welcome back, boss!')}</div><p class="note" style="font-size:17px;font-weight:700">${L(`Sen yokken (${awayTxt(min)}) marketin çalışmaya devam etti:`,`While you were away (${awayTxt(min)}) your store kept working:`)}</p><div class="rw"><span>${COIN}+${fmt(n)}</span></div><p class="note">${tip}<br>${(BZ().mgr?L('👔 Müdür Rıza Bey sayesinde x1.5 kazanç, 8 saate kadar birikir.','👔 Thanks to Mr. Riza: x1.5 earnings, stored up to 8 hours.'):L('En fazla 4 saatlik kazanç birikir.','Up to 4 hours of earnings are stored.'))}</p><div class="btns">${window.KaosAds?`<button class="btn y" id="offAd">📺 ${L('2 Kat Topla','Collect 2x')}</button>`:''}<button class="btn g" id="offOk">${L('Topla','Collect')}</button></div>`,
  b=>{const take=k=>{S.coins+=n*k;S.st.earned+=n*k;save();closeModal();SFX.coin();confetti(25);flyCoins(innerWidth/2,innerHeight/2,7);hud()};b.querySelector('#offOk').onclick=()=>take(1);const a=b.querySelector('#offAd');if(a)a.onclick=()=>rewardedAd(()=>take(2))})}
// ---------- grafik kalitesi (telefona göre) ----------
let DPRMAX=1.5,FPS=60,fpsN=0,fpsS=0,fpsCheck=false;
function setQuality(low){R3.shadowMap.enabled=!low;sun.castShadow=!low;DPRMAX=low?1:(S.gfx==='high'?2:1.5);scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});resize()}
function applyGfx(){setQuality(S.gfx==='low')}
function fpsTick(dt){if(dt<=0)return;FPS=FPS*.95+(1/dt)*.05;if(!fpsCheck||S.gfx!=='auto')return;fpsS+=dt;fpsN++;if(fpsS>=6){fpsCheck=false;const avg=fpsN/fpsS;if(avg<(S.eco!==false?22:40)&&R3.shadowMap.enabled){setQuality(true);toast(L('Telefonun için grafik ayarı hafifletildi ⚙️','Graphics lightened for your phone ⚙️'))}}}
function clock(){const d=S.st.play||0,day=1+Math.floor(d/180),m=8*60+Math.floor((d%180)/180*14*60);return L('Gün','Day')+' '+day+' · '+String(m/60|0).padStart(2,'0')+':'+String(Math.floor(m%60/10)*10).padStart(2,'0')}
function hud(){$('clk').textContent='🕒 '+clock();gateUI();{const cp=$('cPlus'),on=whlFree()||dailyAvail();cp.classList.toggle('hot',on);if(PL()>=WHL_LV&&running&&!paused&&S.seen.c_up&&S.seen.c_qst&&$('coach').hidden)tipOnce('c_whl','🎡','Şans Çarkı açıldı! Jetonlarının yanındaki ➕ düğmesine bas: her gün 1 ücretsiz çevirme seni bekliyor.','Lucky Wheel unlocked! Tap ➕ next to your coins: 1 free spin every day.')}if(PL()>=QST_LV&&(!S.seen.qst||qClaim())){$('bUp').classList.add('new');if(running&&!paused&&S.seen.c_up)tipOnce('c_qst','🎯','Günlük görevler açıldı! ⬆️ Yükselt menüsündeki 🎯 Görevler\'e bak: her gün 3 yeni görev ve başarım rozetleri seni bekliyor.','Daily tasks unlocked! Check 🎯 Tasks in ⬆️ Upgrade: 3 new tasks every day plus achievement badges.')}if(S.lvl>=ORD_LV&&!S.seen.cour){$('bUp').classList.add('new');if(running&&!paused&&S.seen.c_up&&(S.st.ord||0)>0)tipOnce('c_cour','🛵','Kuryeler! ⬆️ Yükselt menüsündeki 🛵 Kuryeler ile siparişleri getiren kuryeyi seç. Teslimat yaptıkça yeni kostümler açılır.','Couriers! Pick your courier from ⬆️ Upgrade → 🛵 Couriers. More deliveries unlock new costumes.')}if(S.lvl>=DEC_LV&&!S.seen.dec2){$('bUp').classList.add('new');if(running&&!paused&&S.seen.c_up)tipOnce('c_dec2','🎨','Dekorasyon açıldı! ⬆️ Yükselt düğmesine bas, en üstteki 🎨 Dekorasyon ile marketini süsle. Her süs müşterileri daha sabırlı yapar.','Decorating unlocked! Tap ⬆️ Upgrade, then 🎨 Decorate at the top. Each decor makes customers more patient.')}ordUI();$('topDot').hidden=!(depOn()&&S.dep<20&&!S.trk);
 $('coins').textContent=fmt(S.coins);$('gems').textContent=fmt(S.gems);$('lvN').textContent=S.lvl;
 const gs=curGoals();let tot=0,have=0;gs.forEach(g=>{const[v,n]=gProg(g);tot+=n;have+=v});$('lvB').style.width=(have/tot*100).toFixed(0)+'%';
 const s=Math.round(S.sat);$('sat').textContent=s+'%';$('satE').textContent=s>=75?'😄':s>=50?'🙂':s>=30?'😐':'😠';
 $('goal').innerHTML=`<h4>${L('Görevler','Goals')} · ${L('Seviye','Level')} ${S.lvl}</h4>`+gs.map(g=>{const[v,n]=gProg(g);return`<div class="${v>=n?'ok':''}"><i>${v>=n?'✓':''}</i><span>${gText(g)}</span></div>`}).join('');
 const c=G?G.player.carry:0;$('carry').hidden=!c;$('carryN').textContent=c;
 $('upDot').hidden=!UPG.some(u=>canUp(u));
 const h=$('hint');const tips=[L('Depoya dokun, koli al 📦','Tap storage to grab a box 📦'),L('Boş rafa dokun, doldur','Tap an empty shelf to restock'),L('Kasaya dokun, müşterilere hizmet et','Tap the register to serve customers')];
 h.hidden=S.tut>=3;if(S.tut<3)h.textContent=tips[S.tut];
 $('lUp').textContent=L('Yükselt','Upgrade');$('lStaff').textContent=L('Çalışan','Staff');$('lProd').textContent=L('Ürünler','Products');$('lTop').textContent=L('Toptancı','Wholesale');}
function upPrice(u,l){return Math.round(u.base*GMUL()*Math.pow(u.mult||1.6,l)/10)*10}
function canUp(u){const l=S.up[u.id];if(l>=u.max)return false;if(u.req&&S.lvl<u.req[l])return false;return S.coins>=upPrice(u,l)}

// ---------- modals ----------
const box2=$('box'),mod=$('mod');let modOnClose=null;
function openModal(html,bind,onClose){box2.innerHTML=html;mod.classList.add('on');paused=true;modOnClose=onClose||null;bind&&bind(box2);const x=box2.querySelector('.x');if(x)x.addEventListener('click',()=>{SFX.click();closeModal()})}
function closeModal(){mod.classList.remove('on');box2.innerHTML='';paused=false;const f=modOnClose;modOnClose=null;f&&f();if(G)hud()}
function openUpgrades(){const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib g">⬆️ ${L('Marketini Geliştir!','Upgrade Your Store!')}</div><div class="toprow">${S.lvl>=DEC_LV?`<button class="btn p${S.seen.dec2?'':' new'}" id="goDec">🎨 ${L('Dekorasyon','Decorate')}</button>`:''}${PL()>=QST_LV?`<button class="btn g${qClaim()||!S.seen.qst?' new':''}" id="goQst">🎯 ${L('Görevler','Tasks')}</button>`:''}${S.lvl>=ORD_LV?`<button class="btn y${S.seen.cour?'':' new'}" id="goCour">🛵 ${L('Kuryeler','Couriers')}</button>`:''}</div><div class="cards">`+UPG.map(u=>{const l=S.up[u.id],mx=l>=u.max,p=mx?0:upPrice(u,l),lock=!mx&&u.req&&S.lvl<u.req[l];
 return`<div class="cd${lock?' lock':''}"><div class="ic">${u.ic}</div><b>${nm(u)}</b><span class="lv">${L('Seviye','Level')} ${l}/${u.max}</span><small>${u.eff(l)}${mx?'':' → <b>'+u.eff(l+1)+'</b>'}</small>
 <button class="buy" data-u="${u.id}" ${mx||lock||S.coins<p?'disabled':''}>${mx?L('Maks','Max'):lock?'🔒 '+L('Seviye','Level')+' '+u.req[l]:COIN+fmt(p)}</button></div>`}).join('')+`</div><p class="note">${L('Jeton: ','Coins: ')}<b>${fmt(S.coins)}</b></p>`;
 openModal(h,b=>b.querySelectorAll('[data-u]').forEach(x=>x.addEventListener('click',()=>{const u=UPG.find(q=>q.id===x.dataset.u),l=S.up[u.id],p=upPrice(u,l);if(S.coins<p)return;const t0=shelfTier();S.coins-=p;S.up[u.id]++;if(u.id==='cap'&&shelfTier()!==t0){buildWorld();setTimeout(()=>{confetti(50);feel(2);toast(L('Raflar büyüdü! Daha çok ürün sığıyor 🎉','Shelves grew! More products fit 🎉'))},300)}S.c.upgrade++;SFX.level();
  if(u.id==='size'){persist();build();toast(L('Market büyüdü! 🏪','Store expanded! 🏪'))}if(u.id==='variety'){assignDepts();buildWorld();toast(L('Yeni reyon açıldı: ','New department: ')+DEPTS[1+S.up.variety].e)}
  persist();openUpgrades()})))}
function openStaff(){const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib p">👥 ${L('Çalışanlar','Staff')}</div><div class="cards st">`+EMP.map(e=>{const l=S.emp[e.id],st=S.staff[e.id],p=Math.round(e.hire*GMUL()*Math.pow(1.8,l)/10)*10,mx=l>=5;
 if(!l||!st)return`<div class="cd"><div class="ic">${e.ic}</div><b>${nm(e)}</b><span class="lv">${L('Boş kadro','Open position')}</span><small>${L(...e.d)}</small><button class="buy" data-hire="${e.id}">${L('Aday Seç','See Candidates')} 👀</button></div>`;
 return`<div class="cd"><canvas class="pt" width="200" height="220" data-pt="${e.id}"></canvas><b>${st.n}</b><span class="lv">${e.ic} ${nm(e)} · ${L('Sv','Lv')} ${l}/5</span>${tchips(st.tr)}
 <div class="moodb" title="${L('Moral','Mood')}"><span>${moodE(st.mood)}</span><i><u style="width:${Math.round(st.mood)}%;background:${st.mood>45?'#40c057':st.mood>22?'#fab005':'#fa5252'}"></u></i></div>
 <div class="sbr"><button class="buy" data-up="${e.id}" ${mx||S.coins<p?'disabled':''}>${mx?L('Maks','Max'):'⬆️ '+COIN+fmt(p)}</button><button class="buy y" data-cof="${e.id}" ${S.coins<15||st.mood>95?'disabled':''}>☕ ${COIN}15</button>${S.lvl>=10?`<button class="buy b" data-rep="${e.id}" aria-label="${L('Değiştir','Replace')}">🔄</button>`:''}</div></div>`}).join('')+`</div><p class="note">${L('Her çalışanın kendi karakteri var. Moralleri düşünce yavaşlarlar: oyunda üstlerine dokun ya da kahve ısmarla! ☕','Each worker has a personality. Low mood slows them: tap them in the store or buy coffee! ☕')}</p>`;
 openModal(h,b=>{b.querySelectorAll('[data-pt]').forEach(c=>{const st=S.staff[c.dataset.pt];if(st)portrait(st.m,c,{anim:hasT(st,'tembel')?'idle':hasT(st,'guler')?'emote-yes':'idle',t:.5,yaw:.35})});
  b.querySelectorAll('[data-hire]').forEach(x=>x.onclick=()=>{SFX.click();openCands(x.dataset.hire,false)});
  b.querySelectorAll('[data-rep]').forEach(x=>x.onclick=()=>{SFX.click();openCands(x.dataset.rep,true)});
  b.querySelectorAll('[data-cof]').forEach(x=>x.onclick=()=>{const st=S.staff[x.dataset.cof];if(S.coins<15)return;S.coins-=15;st.mood=Math.min(100,st.mood+40);const em=G.emps.find(q=>q.role===x.dataset.cof);if(em){fx(em.x,em.y,'☕❤️','#e03131');say(em,L('Kahve için sağ ol! ☕','Thanks for the coffee! ☕'),2)}SFX.coin();persist();hud();openStaff()});
  b.querySelectorAll('[data-up]').forEach(x=>x.onclick=()=>{const e=EMP.find(q=>q.id===x.dataset.up),l=S.emp[e.id],p=Math.round(e.hire*GMUL()*Math.pow(1.8,l)/10)*10;if(S.coins<p||l>=5)return;S.coins-=p;S.emp[e.id]++;SFX.level();persist();hud();openStaff()})})}
function openCands(role,rep){const E=EMP.find(e=>e.id===role);if(!S.cand[role])S.cand[role]=genCands();const cs=S.cand[role],cur=rep?S.staff[role]:null;
 const h=`<div class="rib p">${E.ic} ${nm(E)} ${L('Adayları','Candidates')}</div>${rep&&cur?`<p class="note">${L('Şu anki','Current')}: <b>${cur.n}</b> ${tchips(cur.tr)}${L('Seviye korunur.','Level is kept.')}</p>`:''}<div class="cards cand">`+cs.map((c,i)=>{const p=candPrice(role,c,rep);
  return`<div class="cd"><canvas class="pt" width="200" height="220" data-ci="${i}"></canvas><b>${c.n}</b>${tchips(c.tr,true)}<button class="buy" data-take="${i}" ${S.coins<p?'disabled':''}>${L('İşe Al','Hire')} ${COIN}${fmt(p)}</button></div>`}).join('')+`</div>
 <div class="btns cn"><button class="btn" id="cBack">← ${L('Geri','Back')}</button><button class="btn y" id="cNew" ${S.coins<10?'disabled':''}>🔄 ${L('Yeni Adaylar','New Candidates')}<small>${COIN}10</small></button></div>`;
 openModal(h,b=>{b.querySelectorAll('[data-ci]').forEach(c=>{const k=cs[+c.dataset.ci];portrait(k.m,c,{anim:hasT(k,'guler')?'emote-yes':hasT(k,'asik')?'emote-no':'idle',t:.45,yaw:.35})});
  b.querySelector('#cBack').onclick=()=>{SFX.click();openStaff()};
  b.querySelector('#cNew').onclick=()=>{if(S.coins<10)return;S.coins-=10;S.cand[role]=genCands();SFX.click();hud();openCands(role,rep)};
  b.querySelectorAll('[data-take]').forEach(x=>x.onclick=()=>{const c=cs[+x.dataset.take],p=candPrice(role,c,rep);if(S.coins<p)return;S.coins-=p;
   const old=G.emps.findIndex(q=>q.role===role);if(old>=0)G.emps.splice(old,1);if(!S.emp[role])S.emp[role]=1;S.staff[role]={...c,mood:90};S.cand[role]=null;G.emps.push(mkEmp(role));
   SFX.level();toast(L(`${c.n} işe başladı! (${nm(E)})`,`${c.n} hired! (${nm(E)})`));persist();hud();openStaff()})})}
function openProducts(){const u=2+S.up.variety;const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib">🛒 ${L('Ürün Yönetimi','Products')}</div>`+DEPTS.map((d,i)=>{const open=i<u,pl=S.price[d.id]==null?1:S.price[d.id],stock=open?G.shelves.filter(s=>s.dept===d).reduce((a,s)=>a+s.stock,0):0;
 return`<div class="row2${open?'':' lock'}"><span style="font-size:30px">${d.e}</span><span style="flex:1">${nm(d)}<br><small style="font-weight:500;color:#6a5a3a">${open?L(`Stok: ${stock} · Fiyat: ${Math.round(d.p*PRICE[pl].m)} jeton`,`Stock: ${stock} · Price: ${Math.round(d.p*PRICE[pl].m)} coins`):L('Kilitli: Yükseltmelerden "Ürün Çeşidi" al','Locked: buy "Product Variety"')}</small></span>${open?`<span class="seg">${PRICE.map((p,k)=>`<button data-d="${d.id}" data-p="${k}" aria-pressed="${k===pl}">${nm(p)}</button>`).join('')}</span>`:'🔒'}</div>`}).join('')+`<p class="note">${L('Pahalı fiyat daha çok kazandırır ama müşteriler daha çabuk sinirlenir ve şikayet eder.','Higher prices earn more, but customers get angry faster and complain.')}</p>`;
 openModal(h,b=>b.querySelectorAll('[data-d]').forEach(x=>x.addEventListener('click',()=>{S.price[x.dataset.d]=+x.dataset.p;SFX.click();save();openProducts()})))}
function evCanvas(who,cvEl){if(!who){portraitObj(goatMesh(),cvEl,{zoom:1.15});return}portrait(who.model,cvEl,{anim:'emote-no',t:.35,yaw:.5,zoom:1.08})}
function openEvent(ev){const who=ev.who?ev.who():null,txt=ev.say(),chs=ev.ch();
 const h=`<div class="rib">⭐ ${L(...ev.title)} ⭐</div><div class="ev"><canvas width="300" height="340" id="evc"></canvas><div class="bub">${txt}</div></div><div class="btns">`+chs.map((c,i)=>`<button class="btn ${c.c}" data-i="${i}">${c.t}<small>${c.s}</small></button>`).join('')+'</div>';
 openModal(h,b=>{evCanvas(who,b.querySelector('#evc'));b.querySelectorAll('[data-i]').forEach(x=>x.addEventListener('click',()=>{SFX.click();const r=chs[+x.dataset.i].f();S.c.event++;S.st.events++;closeModal();if(r)toast(r)}))})}
function openPause(){const h=`<div class="rib b">❚❚ ${L('Duraklatıldı','Paused')}</div><div class="btns col"><button class="btn g" id="pRes">▶ ${L('Devam Et','Resume')}</button><button class="btn" id="pSet">⚙️ ${L('Ayarlar','Settings')}</button><button class="btn y" id="pSkin">👕 ${L('Kostümler','Outfits')}</button><button class="btn r" id="pMenu">🏠 ${L('Ana Menü','Main Menu')}</button></div>`;
 openModal(h,b=>{b.querySelector('#pRes').onclick=()=>{SFX.click();closeModal()};b.querySelector('#pSet').onclick=()=>{SFX.click();openSettings(openPause)};b.querySelector('#pSkin').onclick=()=>{SFX.click();openSkins(openPause)};b.querySelector('#pMenu').onclick=()=>{SFX.click();closeModal();toMenu()}})}
function openSettings(back){const tg=(id,on,lab)=>`<div class="row2"><span>${lab}</span><button class="tg${on?'':' off'}" id="${id}">${on?L('Açık','On'):L('Kapalı','Off')}</button></div>`;
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib b">⚙️ ${L('Ayarlar','Settings')}</div>${tg('sSnd',S.snd,'🔊 '+L('Ses','Sound'))}${tg('sMus',S.mus,'🎵 '+L('Müzik','Music'))}${tg('sVib',S.vib!==false,'📳 '+L('Titreşim','Vibration'))}${tg('sEco',S.eco!==false,'🔋 '+L('Pil tasarrufu (30 FPS)','Battery saver (30 FPS)'))}
 <div class="row2"><span>🖼️ ${L('Grafik','Graphics')}</span><span class="seg">${[['auto',L('Otomatik','Auto')],['high',L('Yüksek','High')],['low',L('Düşük','Low')]].map(([k,t])=>`<button data-g="${k}" aria-pressed="${S.gfx===k}">${t}</button>`).join('')}</span></div>
 <div class="row2 tinfo"><span>ℹ️ ${L('Test bilgisi','Test info')}</span><small>v4.7 · ${Math.round(FPS)} FPS · ${R3.shadowMap.enabled?L('Yüksek','High'):L('Düşük','Low')} · ${innerWidth}×${innerHeight}</small></div>
 <div class="row2"><span>🌐 ${L('Dil','Language')}</span><span class="seg"><button data-l="tr" aria-pressed="${S.lang==='tr'}">Türkçe</button><button data-l="en" aria-pressed="${S.lang==='en'}">English</button></span></div>
 <div class="row2"><span>💾 ${L('Kayıt yedeği','Save backup')}</span><span class="seg"><button id="sExp">${L('Dışa aktar','Export')}</button><button id="sImp">${L('İçe aktar','Import')}</button></span></div>
 <div class="row2"><span>🗑️ ${L('İlerlemeyi sıfırla','Reset progress')}</span><button class="tg off" id="sRst">${L('Sıfırla','Reset')}</button></div>`;
 openModal(h,b=>{b.querySelector('#sSnd').onclick=()=>{S.snd=!S.snd;save();SFX.click();openSettings(back)};b.querySelector('#sMus').onclick=()=>{S.mus=!S.mus;save();SFX.click();openSettings(back)};b.querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>{S.gfx=x.dataset.g;save();SFX.click();if(S.gfx==='auto')setQuality(false);else applyGfx();openSettings(back)});b.querySelector('#sEco').onclick=()=>{S.eco=S.eco===false;save();SFX.click();openSettings(back)};b.querySelector('#sVib').onclick=()=>{S.vib=S.vib===false;save();SFX.click();feel(1);openSettings(back)};
  b.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{S.lang=x.dataset.l;save();renderMenu();openSettings(back)});
  b.querySelector('#sExp').onclick=()=>{persist();const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));openModal(`<button class="x" aria-label="Kapat">✕</button><div class="rib b">💾 ${L('Kayıt kodu','Save code')}</div><p class="note">${L('Bu kodu kopyalayıp güvenli bir yere yapıştır. Yeni telefonda İçe aktar ile geri yükle.','Copy this code somewhere safe. Restore it on a new phone with Import.')}</p><textarea class="svt" readonly>${code}</textarea><div class="btns"><button class="btn g" id="sCp">${L('Kopyala','Copy')}</button></div>`,bb=>{const t=bb.querySelector('textarea');bb.querySelector('#sCp').onclick=()=>{t.select();try{navigator.clipboard.writeText(code).then(()=>toast(L('Kopyalandı','Copied')),()=>document.execCommand('copy'))}catch(e){document.execCommand('copy')}toast(L('Kopyalandı','Copied'))}},()=>openSettings(back))};
  b.querySelector('#sImp').onclick=()=>openModal(`<button class="x" aria-label="Kapat">✕</button><div class="rib b">📥 ${L('Kayıt yükle','Load save')}</div><p class="note">${L('Kayıt kodunu buraya yapıştır. Şu anki ilerlemenin yerine geçer.','Paste your save code. It replaces current progress.')}</p><textarea class="svt" id="sIt"></textarea><div class="btns"><button class="btn g" id="sIo">${L('Yükle','Load')}</button></div>`,bb=>{bb.querySelector('#sIo').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob(bb.querySelector('#sIt').value.trim()))));if(!o||typeof o.lvl!=='number'||!Number.isFinite(o.coins))throw 0;localStorage.setItem(BAK,localStorage.getItem(KEY)||'');NOSAVE=1;localStorage.setItem(KEY,JSON.stringify(o));location.reload()}catch(e){toast(L('Kod geçersiz','Invalid code'))}}},()=>openSettings(back));
  let n=0;b.querySelector('#sRst').onclick=e=>{n++;if(n===1){e.target.textContent=L('Emin misin?','Sure?');return}try{localStorage.setItem(BAK,localStorage.getItem(KEY)||'')}catch(_){}localStorage.removeItem(KEY);S=fresh();save();G=null;if(world){scene.remove(world);world=null}for(const[k,d]of DYN)scene.remove(d.w||d);DYN.clear();closeModal();toMenu();toast(L('Sıfırlandı','Reset done'))}},back)}
function openSkins(back){const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib p">👕 ${L('Karakter Kostümleri','Outfits')}</div><div class="cards">`+SKINS.map(k=>{const own=S.skins.includes(k.id),on=S.skin===k.id;return`<div class="cd"><canvas width="160" height="190" data-sk="${k.id}" style="width:80px;height:95px"></canvas><b>${nm(k)}</b><button class="buy" data-k="${k.id}" ${on||(!own&&S.gems<k.g)?'disabled':''}>${on?L('Giyildi ✓','Worn ✓'):own?L('Giy','Wear'):GEM+k.g}</button></div>`}).join('')+`</div><p class="note">${L('Elmas: ','Gems: ')}<b>${S.gems}</b> · ${L('Elmasları seviye atlayarak ve günlük ödülle kazanırsın.','Earn gems by leveling up and daily rewards.')}</p>`;
 openModal(h,b=>{b.querySelectorAll('[data-sk]').forEach(c=>{const k=SKINS.find(s=>s.id===c.dataset.sk);portrait(k.m,c,{anim:'idle',t:.3,dress:lookDress})});
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{const k=SKINS.find(s=>s.id===x.dataset.k);if(!S.skins.includes(k.id)){if(S.gems<k.g)return;S.gems-=k.g;S.skins.push(k.id)}S.skin=k.id;SFX.coin();save();if(G){const d=DYN.get(G.player);if(d){scene.remove(d.w);DYN.delete(G.player)}G.player.model=playerModel()}drawMenuChar();openSkins(back)})},back)}
// ===== İşletmelerim + Market Müdürü (v4.4) =====
const MGR_LV=10,MGR_COST=3000,GYM_REQ={lvl:12,coins:5000,comfort:20};
function BZ(){S.biz=S.biz||{mgr:0,gym:0};return S.biz}
function gymReqs(){const b=BZ();return[[mkLvl()>=GYM_REQ.lvl,L(`Market seviye ${GYM_REQ.lvl}`,`Store level ${GYM_REQ.lvl}`),`${Math.min(mkLvl(),GYM_REQ.lvl)}/${GYM_REQ.lvl}`],[!!b.mgr,L('Markete müdür al','Hire a store manager'),b.mgr?'✓':'—'],[homeComfort()>=GYM_REQ.comfort,L(`Evde ${GYM_REQ.comfort} konfor`,`${GYM_REQ.comfort} home comfort`),`${Math.min(homeComfort(),GYM_REQ.comfort)}/${GYM_REQ.comfort}`],[S.coins>=GYM_REQ.coins,L(`${fmt(GYM_REQ.coins)} jeton açılış ücreti`,`${fmt(GYM_REQ.coins)} coin opening fee`),`${fmt(Math.min(S.coins,GYM_REQ.coins))}/${fmt(GYM_REQ.coins)}`]]}
const MGR_V={acc:'bowler',col:'#3b2f2f',face:'mus'};
const GMGR_COST=4800,GMGR_V={acc:'band',col:'#e64980',face:''};
function bizLv(id){return id===(S.cur||'market')?S.lvl:(((BZ().st||{})[id]||{}).lvl||1)}
function openBiz(back){const b=BZ(),rq=gymReqs(),ok=rq.every(r=>r[0]),cur=S.cur||'market';S.seen.biz=1;
 const card=(ic,t,sub,body,cls)=>`<div class="bzc ${cls||''}"><div class="bzh"><i>${ic}</i><div><b>${t}</b><span>${sub}</span></div></div>${body}</div>`;
 const go=id=>cur===id?`<p class="bzn">📍 ${L('Şu an buradasın','You are here')}</p>`:`<button class="btn g bzgo" data-go="${id}">▶ ${id==='gym'?L('Salona Git','Go to Gym'):L('Markete Git','Go to Store')}</button>`;
 const mgr=(has,nm2,cv,lvOk,lvTxt,cost,id,txt)=>`<div class="bzm"><canvas id="${cv}" width="120" height="140" style="width:60px;height:70px"></canvas><div><b>👔 ${nm2}</b><p>${txt}</p>${has?`<p class="bzn">✅ ${L('Görevde','On duty')}</p>`:!lvOk?`<button class="btn" disabled>🔒 ${lvTxt}</button>`:`<button class="btn g" data-hire="${id}" ${S.coins<cost?'disabled':''}>${L('İşe Al','Hire')} 🪙${fmt(cost)}</button>`}</div></div>`;
 const mTxt=L('Sen yokken marketi yönetir: çevrimdışı kazanç <b>x1.5</b>, <b>8 saat</b> birikir. Salondayken market sana para kazandırır.','Runs the store while you\'re away: offline <b>x1.5</b>, stored <b>8h</b>. Earns for you while you\'re at the gym.');
 const mk=card('🏪','Kaos Market',L(`Seviye ${bizLv('market')}`,`Level ${bizLv('market')}`),mgr(b.mgr,L('Müdür Rıza Bey','Manager Mr. Riza'),'bzM',mkLvl()>=MGR_LV,L(`Seviye ${MGR_LV}`,`Level ${MGR_LV}`),MGR_COST,'mgr',mTxt)+go('market'),cur==='market'?'on':'');
 let gy;if(b.gym){const gl=bizLv('gym');gy=card('🏋️','Kaos Gym',L(`Seviye ${gl}`,`Level ${gl}`),mgr(b.gmgr,L('Müdür Selin Hanım','Manager Ms. Selin'),'bzG',gl>=5,L('Salon seviye 5','Gym level 5'),GMGR_COST,'gmgr',L('Sen markettayken salonu o yönetir, salondan da para gelir.','Runs the gym while you\'re at the store, so it earns too.'))+go('gym'),cur==='gym'?'on':'')}
 else gy=card('🏋️','Kaos Gym',ok?L('🎉 Bütün şartlar tamam!','🎉 All requirements met!'):L('🔒 Kilitli','🔒 Locked'),`<ul class="bzr">${rq.map(([d,t,v])=>`<li class="${d?'ok':''}"><i>${d?'✅':'⬜'}</i>${t}<s>${v}</s></li>`).join('')}</ul><button class="btn ${ok?'y':''}" id="bzOpen" ${ok?'':'disabled'}>${ok?L(`🏋️ Salonu Aç · 🪙${fmt(GYM_REQ.coins)}`,`🏋️ Open Gym · 🪙${fmt(GYM_REQ.coins)}`):L('Şartları tamamla','Complete the requirements')}</button>`,ok?'gold':'lock');
 const ot=card('🏨','Kaos Otel',L('🔒 Çok yakında','🔒 Coming soon'),`<p class="note">${L('Spor salonundan sonra açılacak.','Opens after the gym.')}</p>`,'lock');
 openModal(`<button class="x" aria-label="Kapat">✕</button><div class="rib b">🗺️ ${L('İşletmelerim','My Businesses')}</div><div class="bzl">${mk}${gy}${ot}</div>`,x=>{
  const c1=x.querySelector('#bzM');if(c1)portrait('character-male-a',c1,{anim:'idle',t:.3,yaw:.4,dress:ch=>regDress(ch,null,MGR_V)});const c2=x.querySelector('#bzG');if(c2)portrait('character-female-a',c2,{anim:'idle',t:.3,yaw:.4,dress:ch=>regDress(ch,null,GMGR_V)});
  x.querySelectorAll('[data-hire]').forEach(h=>h.onclick=()=>{const id=h.dataset.hire,c=id==='mgr'?MGR_COST:GMGR_COST;if(S.coins<c)return;S.coins-=c;b[id]=1;SFX.coin();confetti(40);save();toast(id==='mgr'?L('👔 Rıza Bey işe başladı!','👔 Mr. Riza is on the job!'):L('👔 Selin Hanım işe başladı!','👔 Ms. Selin is on the job!'));openBiz(back)});
  x.querySelectorAll('[data-go]').forEach(h=>h.onclick=()=>{SFX.click();switchBiz(h.dataset.go);closeModal();renderMenu();drawMenuChar();toast(ISGYM()?L('🏋️ Kaos Gym\'e geçtin!','🏋️ Switched to Kaos Gym!'):L('🏪 Kaos Market\'e geçtin!','🏪 Switched to Kaos Market!'))});
  const op=x.querySelector('#bzOpen');if(op)op.onclick=()=>{if(!gymReqs().every(r=>r[0]))return;S.coins-=GYM_REQ.coins;b.gym=1;SFX.coin();confetti(60);feel(2);switchBiz('gym');closeModal();renderMenu();drawMenuChar();toast(L('🎉 Kaos Gym açıldı! OYNA\'ya bas ve salonu işlet.','🎉 Kaos Gym is open! Press PLAY to run it.'))}},back)}
// ===== 🏋️ Kaos Gym (v4.5): ikinci işletme, ayrı seviye, aletler + havlu =====
const BIZ_KEYS=['lvl','c','lb','up','emp','staff','cand','price','stock','sat','dep','trk','dec'];
function ISGYM(){return S.cur==='gym'}
function GMUL(){return ISGYM()?1.6:1}
function mkLvl(){return ISGYM()?((BZ().st&&BZ().st.market&&BZ().st.market.lvl)||1):S.lvl}
function PL(){return Math.max(S.lvl,mkLvl())}
const MK_DEPTS=DEPTS.slice();
const GYM_DEPTS=[{id:'kosu',e:'🏃',p:9,col:'#e8590c',tr:'Koşu Bandı',en:'Treadmill'},{id:'agirlik',e:'🏋️',p:10,col:'#495057',tr:'Ağırlık',en:'Weights'},{id:'bisiklet',e:'🚴',p:11,col:'#1c7ed6',tr:'Bisiklet',en:'Bike'},{id:'boks',e:'🥊',p:13,col:'#e03131',tr:'Boks',en:'Boxing'},{id:'yoga',e:'🧘',p:16,col:'#9c36b5',tr:'Yoga',en:'Yoga'}];
const UPG_G={cap:['Havlu Kapasitesi','Towel Capacity'],kasa:['Resepsiyon Hızı','Reception Speed'],cust:['Üye Kapasitesi','Member Capacity'],variety:['Alet Çeşidi','Equipment Variety'],size:['Salon Büyüklüğü','Gym Size']};
const EMP_G={cashier:['Resepsiyonist','Receptionist','Resepsiyonda üyelik ödemesi alır.','Takes payments at reception.'],stocker:['Malzemeci','Equipment Keeper','Aletlere temiz havlu taşır.','Brings fresh towels to machines.'],assistant:['Antrenör','Coach','Üyeleri motive eder, sabırları artar.','Motivates members, more patience.']};
function setDepts(){DEPTS.splice(0,DEPTS.length,...(ISGYM()?GYM_DEPTS:MK_DEPTS));
 for(const u of UPG){u._t=u._t||[u.tr,u.en];[u.tr,u.en]=ISGYM()&&UPG_G[u.id]?UPG_G[u.id]:u._t}
 for(const e of EMP){e._t=e._t||[e.tr,e.en,e.d];const g=ISGYM()&&EMP_G[e.id];if(g){e.tr=g[0];e.en=g[1];e.d=[g[2],g[3]]}else[e.tr,e.en,e.d]=e._t}}
function switchBiz(id){if((S.cur||'market')===id)return;if(G&&G.chaos)chaosEnd(false,true);persist();const b=BZ();b.st=b.st||{};const out={};for(const k of BIZ_KEYS)out[k]=S[k];b.st[S.cur||'market']=JSON.parse(JSON.stringify(out));
 const f=fresh(),inn=b.st[id];for(const k of BIZ_KEYS){const v=inn?inn[k]:f[k];if(v===undefined)delete S[k];else S[k]=JSON.parse(JSON.stringify(v))}if(!inn){S.lb={...S.c};S.sat=70}
 S.cur=id;delete b.st[id];setDepts();FLOORM=null;if(G){for(const[k,d]of DYN){scene.remove(d.w||d)}DYN.clear()}G=null;save()}
// alet modelleri
const GAN={kosu:'sprint',agirlik:'holding-both',bisiklet:'sit',boks:'attack-melee-right',yoga:'crouch'},GOFF={kosu:-.78,agirlik:-.62,bisiklet:-.86,boks:-.5,yoga:-.88};
function equipMesh(dept){const g=new THREE.Group(),d=GYM_DEPTS.find(x=>x.id===dept)||GYM_DEPTS[0],col=d.col;
 const bx=(w,h,dd,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const cy=(r,h,c,x,y,z,rx,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),mat(c));m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;m.castShadow=true;g.add(m);return m};
 bx(.98,.03,.96,'#3d4250',0,.015,0);
 if(dept==='kosu'){bx(.5,.12,.9,'#2b2f38',0,.08,.05);bx(.42,.02,.78,'#15171c',0,.15,.07);bx(.06,.07,.9,col,-.24,.13,.05);bx(.06,.07,.9,col,.24,.13,.05);for(const x of[-.22,.22])bx(.04,.62,.04,'#6c727f',x,.45,-.36);bx(.5,.16,.12,'#2b2f38',0,.78,-.38);bx(.36,.1,.02,'#69db7c',0,.8,-.31)}
 else if(dept==='agirlik'){bx(.28,.06,.6,'#2b2f38',0,.26,.12);for(const z of[-.08,.32])bx(.06,.24,.06,'#6c727f',0,.12,z);for(const x of[-.38,.38])bx(.05,.75,.05,'#6c727f',x,.38,-.24);cy(.018,.95,'#ced4da',0,.68,-.24,0,Math.PI/2);for(const x of[-.36,-.3,.3,.36])cy(.12,.04,col,x,.68,-.24,0,Math.PI/2)}
 else if(dept==='bisiklet'){bx(.16,.08,.7,'#2b2f38',0,.05,0);const w=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,8,20),mat(col));w.position.set(0,.22,-.24);w.rotation.y=Math.PI/2;w.castShadow=true;g.add(w);cy(.025,.38,'#6c727f',0,.26,.12,-.2);bx(.16,.05,.22,'#212529',0,.45,.15);cy(.025,.5,'#6c727f',0,.32,-.18,.35);bx(.36,.04,.04,'#212529',0,.58,-.26);bx(.18,.1,.06,col,0,.5,-.24)}
 else if(dept==='boks'){bx(.5,.04,.5,'#2b2f38',0,.04,-.15);bx(.06,1.1,.06,'#6c727f',.22,.57,-.35);bx(.06,.06,.5,'#6c727f',.22,1.1,-.12);bx(.04,.04,.24,'#6c727f',0,1.1,-.12);cy(.01,.2,'#ced4da',0,1.0,-.04);cy(.14,.5,col,0,.65,-.04);cy(.145,.04,'#212529',0,.88,-.04);cy(.145,.04,'#212529',0,.42,-.04)}
 else{bx(.52,.025,.88,col,0,.04,.04);cy(.06,.5,'#f783ac',-.36,.08,-.3,0,Math.PI/2);const ball=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),mat('#74c0fc'));ball.position.set(.36,.13,-.3);ball.castShadow=true;g.add(ball)}
 // havlu yığını = stok göstergesi
 bx(.18,.12,.16,'#868e96',.4,.06,.36);const tw=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.035,.14),new THREE.MeshLambertMaterial({color:'#ffffff'}),8);const m4=new THREE.Matrix4(),tc=['#ffffff','#a5d8ff','#ffffff','#ffd8a8','#ffffff','#b2f2bb','#ffffff','#fcc2d7'];
 for(let i=0;i<8;i++){m4.makeTranslation(.4+(i%2?.01:-.01),.14+i*.038,.36);tw.setMatrixAt(i,m4);tw.setColorAt(i,new THREE.Color(tc[i]))}tw.castShadow=true;g.add(tw);g.userData.im=tw;g.userData.total=8;return g}
function towelPile(){const g=new THREE.Group();for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.3-i*.05,.04,.22-i*.03),mat(['#ffffff','#a5d8ff','#ffd8a8'][i]));m.position.set(i*.03,.02+i*.035,i*.02);m.rotation.y=i*.5;m.castShadow=true;g.add(m)}return g}
function gymWall(i){const g=new THREE.Group();if(i%2){const f=new THREE.Mesh(new THREE.BoxGeometry(.86,.74,.04),mat('#adb5bd'));f.position.y=.62;g.add(f);const m=new THREE.Mesh(new THREE.BoxGeometry(.78,.66,.045),new THREE.MeshStandardMaterial({color:'#d0ebff',metalness:.6,roughness:.15}));m.position.y=.62;g.add(m)}
 else{const r=new THREE.Mesh(new THREE.BoxGeometry(.8,.06,.22),mat('#495057'));r.position.y=.32;g.add(r);for(const x of[-.34,.34]){const l=new THREE.Mesh(new THREE.BoxGeometry(.05,.34,.2),mat('#495057'));l.position.set(x,.16,0);g.add(l)}
  for(let k=0;k<4;k++){const x=-.27+k*.18,c=['#e03131','#1c7ed6','#f08c00','#2f9e44'][k];for(const s of[-.05,.05]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.04,10),mat(c));p.rotation.z=Math.PI/2;p.position.set(x+s,.4,0);g.add(p)}const h=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.1,6),mat('#ced4da'));h.rotation.z=Math.PI/2;h.position.set(x,.4,0);g.add(h)}}
 g.traverse(n=>{if(n.isMesh)n.castShadow=true});return g}
function towelStore(){const g=new THREE.Group();const cab=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,.45),mat('#ced4da'));cab.position.y=.35;g.add(cab);for(let y=0;y<3;y++)for(let x=0;x<2;x++){const t=new THREE.Mesh(new THREE.BoxGeometry(.28,.15,.38),mat(['#ffffff','#a5d8ff','#ffd8a8','#b2f2bb','#fcc2d7','#ffffff'][y*2+x]));t.position.set(-.16+x*.32,.1+y*.22,.04);g.add(t)}
 const s=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.02),mat('#2f9e44'));s.position.set(0,.8,.2);g.add(s);g.traverse(n=>{if(n.isMesh)n.castShadow=true});return g}
for(const e of EVENTS)if(['keci','panda','sut','iade'].includes(e.id)){const w=e.w;e.w=()=>ISGYM()?0:w()}
// diğer işletmeden gelen gelir (müdür varsa)
function bizRate(id){const st=(id===(S.cur||'market'))?S:(BZ().st||{})[id];if(!st||!st.lvl)return 0;const e=st.emp||{},u=st.up||{};return(2+st.lvl)*(.25+(e.cashier?.3:0)+(e.stocker?.15:0)+(e.cleaner?.1:0)+(e.assistant?.1:0))*(1+.1*(u.cust||0))*(id==='gym'?1.4:1)}
function updBizInc(dt){const b=BZ(),o=ISGYM()?'market':'gym';if(!(o==='market'?b.mgr:(b.gym&&b.gmgr)))return;G.bzT=(G.bzT||0)+dt;if(G.bzT<20)return;G.bzT=0;const n=Math.round(bizRate(o)*1.5/3);if(n<1)return;earn(n);fx(G.door.c+.5,G.door.r+.2,(o==='gym'?'🏋️':'🏪')+' +'+n,'#2f9e44',true)}
// ===== 🏠 Evim (v4.3): mobilya al, odaya yerleştir, konfor = gelir bonusu =====
const HOME_LV=2,HC=.5,HW=10,HD=8;
const HCAT=[['s','🛋️','Salon','Living'],['b','🛏️','Yatak Odası','Bedroom'],['k','🍳','Mutfak','Kitchen'],['w','🛁','Banyo','Bathroom'],['e','🎮','Eğlence','Fun'],['p','🎨','Boya','Paint']];
const HIT=[
 ['loungeSofa','s','Kanepe','Sofa',300,6],['loungeChair','s','Koltuk','Armchair',180,4],['tableCoffee','s','Sehpa','Coffee Table',150,3,'S'],['cabinetTelevision','s','TV Ünitesi','TV Stand',200,3,'S'],['televisionModern','s','Büyük TV','Big TV',450,6,'T'],['bookcaseOpen','s','Kitaplık','Bookcase',220,4],['lampRoundFloor','s','Lambader','Floor Lamp',120,3],['pottedPlant','s','Saksı Çiçeği','Potted Plant',80,2],['rugRound','s','Yuvarlak Halı','Round Rug',100,2,'R'],['speaker','s','Hoparlör','Speaker',260,4],['loungeDesignSofa','s','Lüks Kanepe','Designer Sofa',-15,12],
 ['bedSingle','b','Tek Kişilik Yatak','Single Bed',250,6],['bedDouble','b','Çift Kişilik Yatak','Double Bed',600,10],['sideTable','b','Komodin','Side Table',90,2,'S'],['lampSquareTable','b','Masa Lambası','Table Lamp',70,2,'T'],['cabinetBedDrawer','b','Çekmece','Drawer',160,3,'S'],['coatRackStanding','b','Askılık','Coat Rack',90,2],['rugRectangle','b','Büyük Halı','Big Rug',120,2,'R'],['bear','b','Oyuncak Ayı','Teddy Bear',-5,8,'T'],
 ['kitchenFridge','k','Buzdolabı','Fridge',350,5],['kitchenStove','k','Ocak','Stove',300,4],['kitchenSink','k','Evye','Sink',250,3],['kitchenCabinet','k','Tezgah','Counter',120,2,'S'],['kitchenCoffeeMachine','k','Kahve Makinesi','Coffee Maker',140,3,'T'],['toaster','k','Tost Makinesi','Toaster',60,1,'T'],['tableRound','k','Yemek Masası','Dining Table',220,4,'S'],['chair','k','Sandalye','Chair',60,1],
 ['bathtub','w','Küvet','Bathtub',500,6],['toilet','w','Klozet','Toilet',150,2],['bathroomSink','w','Lavabo','Basin',180,2],['washer','w','Çamaşır Makinesi','Washer',280,3],
 ['desk','e','Çalışma Masası','Desk',200,3,'S'],['chairDesk','e','Ofis Koltuğu','Desk Chair',120,2],['computerScreen','e','Bilgisayar','Computer',400,6,'T'],['televisionVintage','e','Eski TV','Retro TV',180,3,'T'],['radio','e','Radyo','Radio',90,2,'T'],['plantSmall1','e','Mini Kaktüs','Mini Cactus',50,1,'T']
].map(([id,cat,tr,en,p,k,f])=>({id,cat,tr,en,c:p>0?p:0,g:p<0?-p:0,k,f:f||''}));
const HWALL=['#f3e9d8','#cfe8d6','#d9e2f2','#f7c6d9','#ffe08a','#e3d5ff'],HFLOOR=['#c8996a','#a0704a','#e2cfaa','#9aa3ad'];
function HS(){S.home=S.home||{inv:{},pl:[{id:'bedSingle',c:0,r:1,rot:1},{id:'pottedPlant',c:9,r:0,rot:0}],wall:0,floor:0};return S.home}
function homeComfort(){return HS().pl.reduce((a,p)=>a+((HIT.find(x=>x.id===p.id)||{k:0}).k),0)}
function homeBonus(){return Math.min(.3,homeComfort()*.005)}
let HM=null;
async function homeModels(){if(HM)return HM;if(window.__MJ){const ol=new THREE.ObjectLoader(),M={};for(const n in window.__MJ.h)M[n]=await ol.parseAsync(window.__MJ.h[n]);return HM=M}const PK=await(await fetch('models/home.json')).json(),ld=new GLTFLoader(),M={};
 await Promise.all(Object.keys(PK).map(n=>{const s=atob(PK[n]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return ld.parseAsync(u.buffer,'').then(g=>{M[n]=g.scene})}));return HM=M}
function hMesh(id){const o=HM[id].clone(true);const bb=new THREE.Box3().setFromObject(o),cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;o.position.set(-cx,-bb.min.y,-cz);const w=new THREE.Group();w.add(o);
 o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;n.material=n.material.clone()}});w.userData.sz=bb.getSize(new THREE.Vector3());return w}
function hFoot(it,rot){const z=hSize(it.id);let w=it.f==='T'?1:Math.max(1,Math.ceil(z.x/HC-.3)),d=it.f==='T'?1:Math.max(1,Math.ceil(z.z/HC-.3));return rot%2?[d,w]:[w,d]}
const HSZ={};function hSize(id){if(!HSZ[id]){const bb=new THREE.Box3().setFromObject(HM[id]);HSZ[id]=bb.getSize(new THREE.Vector3())}return HSZ[id]}
function hLayer(it){return it.f==='R'?'r':'m'}
function hCells(p){const it=HIT.find(x=>x.id===p.id),[w,d]=hFoot(it,p.rot),a=[];for(let i=0;i<w;i++)for(let j=0;j<d;j++)a.push([p.c+i,p.r+j]);return a}
function hFits(p,skip){const it=HIT.find(x=>x.id===p.id),cs=hCells(p);if(cs.some(([c,r])=>c<0||r<0||c>=HW||r>=HD))return null;const pl=HS().pl.filter(q=>q!==skip);
 const occ=(ly,c,r)=>pl.find(q=>!q.on&&hLayer(HIT.find(x=>x.id===q.id))===ly&&hCells(q).some(([a,b])=>a===c&&b===r));
 if(it.f==='T'){const[c,r]=cs[0],m=occ('m',c,r);if(!m)return{on:null};const mi=HIT.find(x=>x.id===m.id);if(mi.f!=='S'||pl.some(q=>q.on===pl.indexOf(m)+1&&q.c===c&&q.r===r))return null;return{on:m}}
 if(cs.some(([c,r])=>occ(hLayer(it),c,r)))return null;return{on:null}}
function openHome(back){if(PL()<HOME_LV){toast(L(`🏠 Evin seviye ${HOME_LV}'de açılır!`,`🏠 Your home unlocks at level ${HOME_LV}!`));return}S.seen.home=1;
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib g">🏠 ${L('Evim','My Home')}</div>
 <div class="hmw"><div class="hmv"><canvas id="hmC" style="touch-action:none"></canvas><div class="hmi" id="hmI"></div><div class="hmb" id="hmB"></div></div>
 <div class="hms"><div class="hmt">${HCAT.map(([k,e,t,en],i)=>`<button data-cat="${k}"${i?'':' class="on"'}>${e}<span>${L(t,en)}</span></button>`).join('')}</div><div class="hmr" id="hmR"></div></div></div>`;
 openModal(h,async b=>{const cv=b.querySelector('#hmC'),land=innerWidth>innerHeight,W=land?Math.min(innerWidth*.5,520):Math.min(innerWidth*.86,430),H=land?Math.min(innerHeight*.62,W*.78):W*.8;cv.style.width=W+'px';cv.style.height=H+'px';
  const iEl=b.querySelector('#hmI'),bEl=b.querySelector('#hmB'),rEl=b.querySelector('#hmR');iEl.textContent=L('Yükleniyor...','Loading...');
  try{await homeModels()}catch(e){HM=null;const n=b.querySelector('.hmMsg,.note,#hmInfo');toast(L('Ev yüklenemedi, tekrar dene','Home failed to load, try again'));closeModal();return}if(!b.contains(cv))return;const hs=HS();let cat='s',mode=null,sel=null;
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(1.5,devicePixelRatio||1));R.setSize(W,H,false);R.outputColorSpace=THREE.SRGBColorSpace;R.shadowMap.enabled=S.gfx!=='low';R.shadowMap.type=THREE.PCFShadowMap;
  const sc=new THREE.Scene(),RW=HW*HC,RD=HD*HC,asp=W/H,vs=Math.max(3.1,6.3/asp),cam=new THREE.OrthographicCamera(-vs*asp/2,vs*asp/2,vs/2,-vs/2,.1,50);cam.position.set(RW/2+6,6.2,RD/2+6);cam.lookAt(RW/2,.25,RD/2);cam.updateProjectionMatrix();
  sc.add(new THREE.HemisphereLight(0xffffff,0xa08870,1.6));const dl=new THREE.DirectionalLight(0xfff2dd,1.9);dl.position.set(RW/2+3,6,RD/2+4);dl.target.position.set(RW/2,0,RD/2);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sc.add(dl,dl.target);
  const room=new THREE.Group(),items=new THREE.Group();sc.add(room,items);
  const grid=new THREE.Group();for(let i=0;i<=HW;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.012,.002,RD),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.55}));m.position.set(i*HC,.03,RD/2);grid.add(m)}
  for(let j=0;j<=HD;j++){const m=new THREE.Mesh(new THREE.BoxGeometry(RW,.002,.012),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.55}));m.position.set(RW/2,.03,j*HC);grid.add(m)}grid.visible=false;sc.add(grid);
  const hl=new THREE.Mesh(new THREE.BoxGeometry(1,.02,1),new THREE.MeshBasicMaterial({color:'#3fbf3a',transparent:true,opacity:.45}));hl.visible=false;sc.add(hl);
  function buildRoom(){room.clear();const fc=HFLOOR[hs.floor],wc=HWALL[hs.wall];
   const fl=new THREE.Mesh(new THREE.BoxGeometry(RW,.06,RD),new THREE.MeshLambertMaterial({color:fc}));fl.position.set(RW/2,-.03,RD/2);fl.receiveShadow=true;room.add(fl);
   for(let i=0;i<HW;i+=2)for(let j=0;j<HD;j+=2)if((i+j)/2%2){const t=new THREE.Mesh(new THREE.BoxGeometry(HC*2,.002,HC*2),new THREE.MeshLambertMaterial({color:new THREE.Color(fc).multiplyScalar(.93)}));t.position.set(i*HC+HC,.001,j*HC+HC);t.receiveShadow=true;room.add(t)}
   const wm=new THREE.MeshLambertMaterial({color:wc}),bm=new THREE.MeshLambertMaterial({color:new THREE.Color(wc).multiplyScalar(.82)}),WH=1.35;
   const wb=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,WH,d),wm);m.position.set(x,WH/2,z);m.receiveShadow=true;room.add(m);const s=new THREE.Mesh(new THREE.BoxGeometry(w+.01,.1,d+.01),bm);s.position.set(x,.05,z);room.add(s)};
   wb(RW+.1,.1,RW/2-.05,-.05);wb(.1,RD,-.05,RD/2);
   for(const[x,z,ry]of[[RW*.3,-.001,0],[RW*.72,-.001,0],[-.001,RD*.55,Math.PI/2]]){const g=new THREE.Group();const fr=new THREE.Mesh(new THREE.BoxGeometry(.62,.55,.02),new THREE.MeshLambertMaterial({color:'#ffffff'}));const gl=new THREE.Mesh(new THREE.BoxGeometry(.52,.45,.025),new THREE.MeshBasicMaterial({color:'#9fd8ff'}));const cr=new THREE.Mesh(new THREE.BoxGeometry(.03,.45,.03),new THREE.MeshLambertMaterial({color:'#ffffff'}));g.add(fr,gl,cr);g.position.set(x,.8,z);g.rotation.y=ry;g.position.x+=ry?.06:0;g.position.z+=ry?0:.06;room.add(g)}}
  const placeMesh=(p,i)=>{const it=HIT.find(x=>x.id===p.id),m=hMesh(p.id),[w,d]=hFoot(it,p.rot);m.rotation.y=p.rot*Math.PI/2;let y=0;if(p.on){const base=hs.pl[p.on-1];if(base)y=hSize(base.id).y}if(it.f==='R')y=.004;m.position.set((p.c+w/2)*HC,y,(p.r+d/2)*HC);m.traverse(n=>n.userData.pi=i);return m};
  function buildItems(){items.clear();hs.pl.forEach((p,i)=>items.add(placeMesh(p,i)));if(sel!=null){const p=hs.pl[sel];if(p){const it=HIT.find(x=>x.id===p.id),[w,d]=hFoot(it,p.rot);hl.scale.set(w*HC,1,d*HC);hl.position.set((p.c+w/2)*HC,.02,(p.r+d/2)*HC);hl.visible=true}}else hl.visible=false}
  // oyuncu karakteri
  const pc=mkChar(playerModel(),1);pc.o.scale.setScalar(1);bigHead(pc);lookDress(pc);const pb=new THREE.Box3().setFromObject(pc.o);const ps=.56/(pb.max.y-pb.min.y);pc.o.scale.setScalar(ps);pc.w.traverse(n=>{if(n.isMesh)n.castShadow=true});sc.add(pc.w);
  const me={x:RW*.6,z:RD*.62,tx:RW*.6,tz:RD*.62,a:null};pc.w.position.set(me.x,0,me.z);const play=n=>{if(me.a===n)return;me.a=n;pc.mixer.stopAllAction();pc.mixer.clipAction(clipOf(pc.model,n)).play()};play('idle');
  buildRoom();buildItems();if(window.__km)window.__km.hp=i=>{const p=hs.pl[i],it=HIT.find(x=>x.id===p.id),[w,d]=hFoot(it,p.rot),v=new THREE.Vector3((p.c+w/2)*HC,.15,(p.r+d/2)*HC).project(cam),r=cv.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};
  const info=()=>{const k=homeComfort();iEl.innerHTML=`🛋️ ${L('Konfor','Comfort')} <b>${k}</b> · ${L('Gelir','Income')} <b>+%${Math.round(homeBonus()*100)}</b>${homeBonus()>=.3?' (max)':''}`};info();
  const bar=()=>{if(mode){bEl.innerHTML=`<span>📍 ${L('Yerleştirmek için yere dokun','Tap the floor to place')}</span><button class="btn r" id="hmX">${L('İptal','Cancel')}</button>`;bEl.querySelector('#hmX').onclick=()=>{mode=null;grid.visible=false;bar()};bEl.hidden=false}
   else if(sel!=null){const it=HIT.find(x=>x.id===hs.pl[sel].id);bEl.innerHTML=`<span><b>${nm(it)}</b></span><button class="btn b" id="hmRo">🔄 ${L('Döndür','Rotate')}</button><button class="btn y" id="hmMv">✋ ${L('Taşı','Move')}</button><button class="btn r" id="hmDe">📦 ${L('Kaldır','Store')}</button>`;bEl.hidden=false;
    bEl.querySelector('#hmRo').onclick=()=>{const p=hs.pl[sel],q={...p,rot:(p.rot+1)%4};if(hs.pl.some(z=>z.on===sel+1)&&hFoot(HIT.find(x=>x.id===p.id),q.rot).join()!==hFoot(HIT.find(x=>x.id===p.id),p.rot).join()){toast(L('Üstündekileri önce kaldır','Remove items on top first'));return}const f=hFits(q,p);if(!f&&HIT.find(x=>x.id===p.id).f!=='T'){SFX.err();toast(L('Döndürünce sığmıyor 😕','Doesn\'t fit rotated 😕'));return}p.rot=q.rot;SFX.click();save();buildItems()};
    bEl.querySelector('#hmMv').onclick=()=>{const p=hs.pl[sel];if(hs.pl.some(z=>z.on===sel+1)){toast(L('Üstündekileri önce kaldır','Remove items on top first'));return}mode={id:p.id,mv:sel,rot:p.rot};sel=null;grid.visible=true;buildItems();bar()};
    bEl.querySelector('#hmDe').onclick=()=>{const p=hs.pl[sel];if(hs.pl.some(z=>z.on===sel+1)){toast(L('Üstündekileri önce kaldır','Remove items on top first'));return}hs.inv[p.id]=(hs.inv[p.id]||0)+1;removeAt(sel);sel=null;SFX.click();save();buildItems();bar();shop();info()}}
   else{bEl.hidden=true;bEl.innerHTML=''}};
  const removeAt=i=>{hs.pl.splice(i,1);for(const q of hs.pl)if(q.on){if(q.on===i+1)q.on=0;else if(q.on>i+1)q.on--}};
  // dükkan şeridi + küçük resimler
  const TH={};const thumb=id=>{if(TH[id])return TH[id];const tr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(96,96);tr.outputColorSpace=THREE.SRGBColorSpace;const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x9a8a7a,2));const l=new THREE.DirectionalLight(0xffffff,1.6);l.position.set(2,4,5);s.add(l);
   const m=hMesh(id),z=hSize(id),r=Math.max(z.x,z.y,z.z);s.add(m);const c=new THREE.OrthographicCamera(-r*.75,r*.75,r*.75,-r*.75,.01,20);c.position.set(r*1.5,r*1.4+z.y/2,r*1.8);c.lookAt(0,z.y/2,0);tr.render(s,c);TH[id]=tr.domElement.toDataURL();tr.dispose();tr.forceContextLoss();return TH[id]};
  function shop(){if(cat==='p'){rEl.innerHTML=`<div class="hmp"><b>${L('Duvar','Walls')}</b>${HWALL.map((c,i)=>`<button class="lks${hs.wall===i?' on':''}" data-w="${i}" style="background:${c}"></button>`).join('')}</div><div class="hmp"><b>${L('Zemin','Floor')}</b>${HFLOOR.map((c,i)=>`<button class="lks${hs.floor===i?' on':''}" data-f="${i}" style="background:${c}"></button>`).join('')}</div>`;
    rEl.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>{hs.wall=+x.dataset.w;SFX.click();save();buildRoom();shop()});rEl.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{hs.floor=+x.dataset.f;SFX.click();save();buildRoom();shop()});return}
   rEl.innerHTML=HIT.filter(x=>x.cat===cat).map(x=>{const n=hs.inv[x.id]||0;return`<button class="hmc" data-id="${x.id}"><img src="${thumb(x.id)}" alt=""><b>${nm(x)}</b><s>${n?`📦 x${n}`:x.g?`${GEM}${x.g}`:`🪙${x.c}`}</s><i>+${x.k} 🛋️</i></button>`}).join('');
   rEl.querySelectorAll('[data-id]').forEach(x=>x.onclick=()=>{const it=HIT.find(q=>q.id===x.dataset.id);if(!(hs.inv[it.id]>0)){if(it.g?S.gems<it.g:S.coins<it.c){SFX.err();toast(it.g?L('Yeterli elmas yok 💎','Not enough gems 💎'):L('Yeterli jeton yok 🪙','Not enough coins 🪙'));return}
    if(it.g)S.gems-=it.g;else S.coins-=it.c;hs.inv[it.id]=(hs.inv[it.id]||0)+1;SFX.coin();save();shop()}else SFX.click();mode={id:it.id,rot:0};sel=null;grid.visible=true;buildItems();bar()})}
  b.querySelectorAll('[data-cat]').forEach(x=>x.onclick=()=>{cat=x.dataset.cat;b.querySelectorAll('[data-cat]').forEach(y=>y.classList.toggle('on',y===x));SFX.click();shop()});shop();bar();
  // dokunma
  const rc=new THREE.Raycaster(),pl0=new THREE.Plane(new THREE.Vector3(0,1,0),0),v2=new THREE.Vector2(),hit=new THREE.Vector3();
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(v2,cam);
   if(mode){if(!rc.ray.intersectPlane(pl0,hit))return;const it=HIT.find(x=>x.id===mode.id),[w,d]=hFoot(it,mode.rot);const p={id:mode.id,c:Math.round(hit.x/HC-w/2),r:Math.round(hit.z/HC-d/2),rot:mode.rot};
    const skip=mode.mv!=null?hs.pl[mode.mv]:null,f=hFits(p,skip);if(!f){SFX.err();toast(L('Buraya sığmıyor 😕','Doesn\'t fit here 😕'));return}
    if(skip){Object.assign(skip,p,{on:f.on?hs.pl.indexOf(f.on)+1:0})}else{p.on=f.on?hs.pl.indexOf(f.on)+1:0;hs.pl.push(p);hs.inv[p.id]--;if(!hs.inv[p.id])delete hs.inv[p.id]}
    mode=null;grid.visible=false;SFX.coin();feel(1);save();buildItems();bar();shop();info();return}
   const hs2=rc.intersectObjects(items.children,true);if(hs2.length){const i=hs2[0].object.userData.pi;sel=sel===i?null:i;SFX.click();buildItems();bar();return}
   if(sel!=null){sel=null;buildItems();bar();return}
   if(rc.ray.intersectPlane(pl0,hit)){me.tx=Math.max(.2,Math.min(RW-.2,hit.x));me.tz=Math.max(.2,Math.min(RD-.2,hit.z))}});
  let last=performance.now();const loop=now=>{if(!b.contains(cv)||!mod.classList.contains('on')){R.dispose();R.forceContextLoss();return}if(document.hidden||now-last<30){requestAnimationFrame(loop);return}const dt=Math.min(.05,(now-last)/1000);last=now;
   const dx=me.tx-me.x,dz=me.tz-me.z,dd=Math.hypot(dx,dz);if(dd>.03){const st=Math.min(dd,1.1*dt);me.x+=dx/dd*st;me.z+=dz/dd*st;pc.w.rotation.y=Math.atan2(dx,dz);play('walk')}else play('idle');
   pc.w.position.set(me.x,0,me.z);pc.mixer.update(dt);if(hl.visible)hl.material.opacity=.3+.2*Math.sin(now/200);R.render(sc,cam);requestAnimationFrame(loop)};requestAnimationFrame(loop)},back)}
// ===== Karakter atölyesi: şapka, yüz aksesuarı, renk (v4.2) =====
const LOOK_H=[{id:'',e:'🚫',tr:'Yok',en:'None'},{id:'beanie',e:'🧶',tr:'Bere',en:'Beanie',c:60},{id:'band',e:'🎗️',tr:'Saç Bandı',en:'Headband',c:80},{id:'cap',e:'🧢',tr:'Kasket',en:'Cap',c:120},{id:'beret',e:'🎨',tr:'Ressam Beresi',en:'Beret',c:160},{id:'bowler',e:'🎩',tr:'Melon Şapka',en:'Bowler',c:220},{id:'chef',e:'🧑‍🍳',tr:'Aşçı Şapkası',en:'Chef Hat',c:280,fix:'#ffffff'},{id:'party',e:'🥳',tr:'Parti Şapkası',en:'Party Hat',c:350},{id:'police',e:'👮',tr:'Polis Şapkası',en:'Police Cap',g:8},{id:'crown',e:'👑',tr:'Kral Tacı',en:'Crown',g:25,fix:'#ffcf2e'}];
const LOOK_F=[{id:'',e:'🚫',tr:'Yok',en:'None'},{id:'glasses',e:'👓',tr:'Gözlük',en:'Glasses',c:100},{id:'sun',e:'🕶️',tr:'Güneş Gözlüğü',en:'Sunglasses',c:200},{id:'mus',e:'🥸',tr:'Bıyık',en:'Mustache',c:150},{id:'blush',e:'😊',tr:'Al Yanak',en:'Rosy Cheeks',c:90}];
const LOOK_C=['#e0392a','#ff8a00','#ffcf2e','#2f9e44','#1c7ed6','#7048e8','#e64980','#343a40','#f8f9fa'];
function LK(){S.look=S.look||{hat:'',face:'',hc:'#e0392a',own:{}};return S.look}
function lookDress(ch){ch.hs=PHEAD;bigHead(ch);const l=LK();if(!l.hat&&!l.face)return ch;const h=LOOK_H.find(x=>x.id===l.hat);return regDress(ch,null,{acc:l.hat,col:(h&&h.fix)||l.hc,face:l.face})}
function lookApply(){save();if(G&&G.player){const d=DYN.get(G.player);if(d){scene.remove(d.w);DYN.delete(G.player)}}drawMenuChar()}
function openLook(back){S.seen.lk=1;const l=LK(),own=(t,x)=>!x.c&&!x.g||l.own[t+x.id];
 const chip=(t,x,on)=>`<button class="lkc${on?' on':''}" data-t="${t}" data-i="${x.id}"><i>${x.e}</i><b>${nm(x)}</b><s>${on?'✓':own(t,x)?L('Seç','Pick'):x.g?GEM+x.g:'🪙'+x.c}</s></button>`;
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib p">🎩 ${L('Karakter Atölyesi','Character Studio')}</div>
 <div class="lkw"><canvas id="lkP" width="300" height="340" style="width:150px;height:170px"></canvas><div class="lkm"><button class="btn b" id="lkSk">👕 ${L('Kostümler','Outfits')}</button><p class="note">🪙 <b>${fmt(S.coins)}</b> · 💎 <b>${S.gems}</b></p></div></div>
 <h4 class="lkh">🎩 ${L('Şapka','Hat')}</h4><div class="lkr">${LOOK_H.map(x=>chip('h',x,l.hat===x.id)).join('')}</div>
 <h4 class="lkh">🎨 ${L('Şapka Rengi','Hat Color')}</h4><div class="lkr">${LOOK_C.map(c=>`<button class="lks${l.hc===c?' on':''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
 <h4 class="lkh">👓 ${L('Yüz','Face')}</h4><div class="lkr">${LOOK_F.map(x=>chip('f',x,l.face===x.id)).join('')}</div>`;
 openModal(h,b=>{portrait(playerModel(),b.querySelector('#lkP'),{anim:'idle',t:.3,yaw:.4,zoom:1.15,dress:lookDress});
  b.querySelector('#lkSk').onclick=()=>{SFX.click();openSkins(()=>openLook(back))};
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{l.hc=x.dataset.c;SFX.click();lookApply();openLook(back)});
  b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const t=x.dataset.t,it=(t==='h'?LOOK_H:LOOK_F).find(q=>q.id===x.dataset.i);
   if(!own(t,it)){if(it.g?S.gems<it.g:S.coins<it.c){SFX.err();toast(it.g?L('Yeterli elmas yok 💎','Not enough gems 💎'):L('Yeterli jeton yok 🪙','Not enough coins 🪙'));return}
    if(it.g)S.gems-=it.g;else S.coins-=it.c;l.own[t+it.id]=1;SFX.coin();confetti(20);toast(L(`${it.e} ${it.tr} alındı!`,`${it.e} ${it.en} bought!`))}else SFX.click();
   if(t==='h')l.hat=it.id;else l.face=it.id;lookApply();hud&&G&&hud();openLook(back)})},back)}
// ===== Rakip sabotajcı + memnuniyet seviyeleri (v4.0) =====
const FACE={z:.95,y:-.06};const RIVAL_V={acc:'beanie',col:'#2f9e44'};
function spawnRival(){const sh=G.shelves.slice().sort(()=>Math.random()-.5).slice(0,3);G.rival=mkPerson({role:'rival',model:'character-male-e',x:G.door.c+.5,y:G.door.r+.5,sp:3.2,tg:sh,k:0});say(G.rival,ISGYM()?L('Rakip Gym\'den selamlar! 😈','Greetings from the rival gym! 😈'):L('Rakip Market\'ten selamlar! 😈','Greetings from the rival store! 😈'),2.6);rivalNext()}
function rivalNext(){const e=G.rival,s=e.tg[e.k];if(!s||e.esc){e.esc=1;goTo(e,G.door.c,G.door.r);return}goTo(e,s.acc.c,s.acc.r)}
function updRival(dt){const e=G.rival;if(e.say&&(e.sayT-=dt)<=0)e.say=null;
 if(e.esc){if(e.gone||move(e,dt)){e.gone=(e.gone||0)+dt;e.face=Math.PI/2;e.x+=dt*e.sp;if(e.gone>1.3)G.rival=null}return}
 if(move(e,dt)){if((e.wt=(e.wt||0)+dt)<.5)return;e.wt=0;knock(e.tg[e.k]);e.k++;rivalNext()}}
function knock(s){if(!s)return;const n=s.stock;s.stock=0;const c=G.chaos&&G.chaos.id==='rakip'?G.chaos:null;
 for(let i=0;i<2;i++){const m=addMess(s.acc.c+.5+rnd(-1,1),s.acc.r+.5+rnd(-.6,.6));if(m){m.k='#8d6e63';if(c)c.list.push(m)}}
 for(let i=0;i<Math.max(4,Math.min(10,n));i++){const a=Math.random()*6.28,v=rnd(1,2.2);G.spill.push({x:s.acc.c+.5,y:s.acc.r+.5,h:.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(2.5,4),e:s.dept.e,rot:0,vr:rnd(-8,8),life:3})}
 fx(s.acc.c+.5,s.acc.r+.5,'💥','#c92a2a');noise(.35,.12,500,0,null,.4);feel(1);say(G.rival,pick([L('Hoppala! 😈','Oopsie! 😈'),L('Bizim market daha iyi!','Our store is better!'),L('Raflar devrildi!','Shelves down!')]),2)}
function rivalHit(){const e=G.rival;if(!e||e.esc)return;e.esc=1;e.sp=4;const n=10+S.lvl*2;say(e,L('Kaçaaar! 😱','Run! 😱'),2);earn(n);fx(e.x,e.y,'👋 +'+n,'#2f9e44',true);SFX.coin();feel(2);goTo(e,G.door.c,G.door.r)}
function satTier(){return S.sat>=90?2:S.sat<40?0:1}
const EV_DISC={id:'indirim',who:()=>evWho('rich'),title:['Özel Olay!','Special Event!'],say:()=>L('Marketin şehrin en iyisi oldu! Madem bu kadar ünlüsün, herkese indirim yap!','Your store is the best in town! Since you\'re so famous, give everyone a discount!'),
 ch:()=>[{t:L('Herkese İndirim','Discount for All'),s:L('60 sn %20 indirim, kalabalık gelir','20% off for 60s, crowds come'),c:'g',f:()=>{G.discT=60;return L('🏷️ İndirim başladı, herkes alışverişte!','🏷️ Discount on, everyone is shopping!')}},{t:L('Reddet','Refuse'),s:'-15 😊',c:'b',f:()=>{S.sat-=15;return L('Müşteriler söylene söylene gitti...','Customers grumbled...')}}]};
function updSat(dt){const t=satTier();if(G.satT===undefined)G.satT=t;
 if(t!==G.satT){const up=t>G.satT;G.satT=t;
  if(t===2){toast(L('😍 Ünlü Market! Daha çok müşteri, herkes %10 fazla öder','😍 Famous Store! More customers, +10% pay'));confetti(40);tipOnce('c_sat2','😍','Marketin ünlü! Daha çok müşteri, %10 fazla para. Ama %100\'de herkes indirim ister, rakipler sabotaj yapar!','Over 90%: your store is famous! More customers, +10% pay. But at 100% everyone wants a discount and jealous rivals sabotage you!')}
  else if(t===0){toast(L('😟 Kötü ün! Hırsızlar fırsat kolluyor...','😟 Bad reputation! Thieves are watching...'));tipOnce('c_sat0','😟','Memnuniyet %40 altında! Hırsızlar ve kaos sıklaşır. Hızlı servis yap, temiz tut.','Under 40%! Thieves come much more often to bad-reputation stores and chaos gets more frequent. Serve fast, keep it clean.')}
  else toast(up?L('🙂 Market toparlanıyor!','🙂 Store is recovering!'):L('🙂 Ünün biraz söndü','🙂 Your fame faded a bit'))}
 if(G.discT>0)G.discT-=dt;G.discCd=(G.discCd||0)-dt;
 if(S.sat>=99.5&&S.lvl>=3&&S.tut>=3&&G.discCd<=0&&!(G.discT>0)&&!G.chaos&&!MG_ON&&!$('mod').classList.contains('on')){G.discCd=150;duck(3);SFX.event();openEvent(EV_DISC)}
 const sp=$('sat').parentElement;sp.classList.toggle('st2',t===2);sp.classList.toggle('st0',t===0)}
// ===== Müdavim müşteriler (v3.9) =====
const REG_LV=3,REG_HT=[1,3,6,10,15],REG_GIFT=[{c:50},{g:2},{c:150},{g:5},{g:10}];
const REG=[
 {id:'ayse',ic:'👵',m:'character-female-c',acc:'scarf',col:'#e85d9a',lv:3,tr:'Ayşe Teyze',en:'Auntie Ayşe',dtr:'Çok sabırlı, iyi bahşiş verir',den:'Very patient, tips well',pat:1.6,pay:1.15,sp:.85,n:[1,2],
  hi:[['Günaydın evladım! Sütünüz taze mi?','Morning dear! Is the milk fresh?'],['Torunuma bir şeyler alayım','Something for my grandson'],['Senin marketin en güzeli!','Your store is the best!']]},
 {id:'selim',ic:'💪',m:'character-male-f',acc:'band',col:'#ff3b30',lv:3,tr:'Sporcu Selim',en:'Sporty Selim',dtr:'Çok aceleci ama 1,6 kat öder',den:'In a rush, pays 1.6x',pat:.6,pay:1.6,sp:1.45,n:[1,2],
  hi:[['Antrenmana yetişmem lazım!','Gotta get to training!'],['Hızlı hızlı!','Quick quick!'],['Protein nerede?','Where is the protein?']]},
 {id:'ece',ic:'🎒',m:'character-female-b',acc:'beanie',col:'#4dabf7',lv:4,tr:'Öğrenci Ece',en:'Student Ece',dtr:'Az harcar, çok sohbet eder',den:'Spends little, chats a lot',pat:1.25,pay:.85,sp:1.2,n:[1,1],
  hi:[['Sınav haftası, abur cubur lazım!','Exam week, need snacks!'],['Burada wifi var mı?','Is there wifi here?'],['Öğrenci indirimi var mı?','Student discount?']]},
 {id:'hikmet',ic:'🧐',m:'character-male-b',acc:'bowler',col:'#3b2f2f',lv:5,tr:'Profesör Hikmet',en:'Professor Hikmet',dtr:'Titizdir, 2 kat öder',den:'Picky, pays 2x',pat:.9,pay:2.1,sp:1,n:[2,3],
  hi:[['Bu rafların düzeni... kabul edilebilir.','These shelves are... acceptable.'],['Kalite her şeydir!','Quality is everything!'],['Hmm, ilginç bir market.','Hmm, an interesting store.']]},
 {id:'pinar',ic:'🎨',m:'character-female-d',acc:'beret',col:'#d6336c',lv:6,tr:'Ressam Pınar',en:'Painter Pınar',dtr:'Süsleri sever: dekor varsa memnuniyet verir',den:'Loves decor: boosts satisfaction',pat:1.1,pay:1.2,sp:1.1,n:[2,3],
  hi:[['Ne güzel renkler!','What lovely colors!'],['İlham almaya geldim','Came for inspiration'],['Bu market bir sanat eseri!','This store is art!']]},
 {id:'kemal',ic:'👮',m:'character-male-a',acc:'police',col:'#1c4aa0',lv:7,tr:'Bekçi Kemal',en:'Officer Kemal',dtr:'Gelince hırsızlar kaçar, memnuniyet +5',den:'Scares thieves, +5 satisfaction',pat:1.2,pay:1.1,sp:1.2,n:[1,2],
  hi:[['Mahalle güvende!','The block is safe!'],['Her şey yolunda mı patron?','All good, boss?'],['Göz kulak oluyorum!','Keeping an eye out!']]}];
function RG(){return S.reg||(S.reg={})}
function regOf(id){const r=RG();return r[id]||(r[id]={p:0,v:0,h:0})}
function regHearts(p){let h=0;for(const t of REG_HT)if(p>=t)h++;return h}
function regDress(ch,id,vv){const v=vv||REG.find(r=>r.id===id);if(!v)return ch;const ia=ch.cur?null:ch.mixer.clipAction(clipOf(ch.model,'idle'));if(ia){ia.play();ch.mixer.update(.01)}bigHead(ch);const s0=ch.o.scale.x;ch.o.scale.setScalar(1);ch.o.updateMatrixWorld(true);const hm=ch.o.getObjectByName('head-mesh');if(!hm){ch.o.scale.setScalar(s0);return ch}if(hm.skeleton)hm.skeleton.update();
 const hb=new THREE.Box3().setFromObject(hm,true),hs=hb.getSize(new THREE.Vector3()),hc=hb.getCenter(new THREE.Vector3());const[hg,hbone]=boneWrap(ch,'head');
 const loc=hbone.worldToLocal(hc.clone()).multiplyScalar(hbone.getWorldScale(new THREE.Vector3()).x),r=hs.x*.5,top=loc.y+hs.y*.24;loc.z+=Math.max(0,hs.z-hs.x)*.5;
 const add=(g,c,x,y,z)=>{const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;hg.add(m);return m};
 if(v.acc==='scarf'){const a=add(new THREE.SphereGeometry(r*1.06,16,10,0,Math.PI*2,0,Math.PI*.62),v.col,loc.x,top-r*.05,loc.z-r*.04);a.scale.y=.95;add(new THREE.SphereGeometry(r*.22,10,8),v.col,loc.x,top-r*.75,loc.z-r*.95);for(const k of[-1,1])add(new THREE.SphereGeometry(r*.09,8,6),'#fff',loc.x+k*r*.5,top+r*.5,loc.z+r*.62)}
 else if(v.acc==='band'){const t=add(new THREE.TorusGeometry(r*.98,r*.13,8,24),v.col,loc.x,top+r*.12,loc.z);t.rotation.x=Math.PI/2;t.scale.set(1,1.05,1)}
 else if(v.acc==='beanie'){const a=add(new THREE.SphereGeometry(r*1.02,16,10,0,Math.PI*2,0,Math.PI/2),v.col,loc.x,top,loc.z);a.scale.y=1.05;add(new THREE.SphereGeometry(r*.24,10,8),'#fff',loc.x,top+r*1.05,loc.z);const t=add(new THREE.TorusGeometry(r*1,r*.12,8,24),'#fff',loc.x,top+r*.05,loc.z);t.rotation.x=Math.PI/2}
 else if(v.acc==='bowler'){add(new THREE.CylinderGeometry(r*.72,r*.8,r*.7,18),v.col,loc.x,top+r*.55,loc.z);add(new THREE.CylinderGeometry(r*1.25,r*1.25,r*.07,20),v.col,loc.x,top+r*.2,loc.z);add(new THREE.CylinderGeometry(r*.82,r*.82,r*.12,18),'#a5241a',loc.x,top+r*.3,loc.z)}
 else if(v.acc==='beret'){const a=add(new THREE.SphereGeometry(r*1.1,16,10),v.col,loc.x+r*.12,top+r*.22,loc.z);a.scale.y=.32;a.rotation.z=-.18;add(new THREE.CylinderGeometry(r*.05,r*.05,r*.2,6),v.col,loc.x+r*.12,top+r*.6,loc.z)}
 else if(v.acc==='police'){add(new THREE.CylinderGeometry(r*1.02,r*.92,r*.5,18),v.col,loc.x,top+r*.25,loc.z);const p=add(new THREE.BoxGeometry(r*1.2,r*.08,r*.55),'#1d1d24',loc.x,top+r*.02,loc.z+r*.88);p.rotation.x=-.15;add(new THREE.BoxGeometry(r*.3,r*.3,r*.08),'#ffcf2e',loc.x,top+r*.32,loc.z+r*1)}
 else if(v.acc==='cap'){const a=add(new THREE.SphereGeometry(r*1.03,16,10,0,Math.PI*2,0,Math.PI/2),v.col,loc.x,top,loc.z);a.scale.y=.9;const p=add(new THREE.BoxGeometry(r*1.2,r*.12,r*.9),v.col,loc.x,top+r*.02,loc.z+r*1.2);p.rotation.x=.1;add(new THREE.SphereGeometry(r*.12,8,6),'#fff',loc.x,top+r*.93,loc.z)}
 else if(v.acc==='chef'){add(new THREE.CylinderGeometry(r*.85,r*.8,r*.8,18),v.col,loc.x,top+r*.35,loc.z);const a=add(new THREE.SphereGeometry(r*1.05,16,10),v.col,loc.x,top+r*.95,loc.z);a.scale.y=.6}
 else if(v.acc==='party'){const a=add(new THREE.ConeGeometry(r*.55,r*1.4,16),v.col,loc.x+r*.1,top+r*.75,loc.z);a.rotation.z=-.15;add(new THREE.SphereGeometry(r*.17,10,8),'#ffcf2e',loc.x+r*.21,top+r*1.48,loc.z);for(let i=0;i<3;i++)add(new THREE.SphereGeometry(r*.07,6,5),'#fff',loc.x+r*(.1+i*.03)+Math.sin(i*2)*r*.25,top+r*(.4+i*.32),loc.z+r*(.42-i*.1))}
 else if(v.acc==='crown'){const g=add(new THREE.CylinderGeometry(r*.72,r*.72,r*.36,6,1,true),v.col,loc.x,top+r*.28,loc.z);g.material.side=THREE.DoubleSide;for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/6;add(new THREE.ConeGeometry(r*.14,r*.34,6),v.col,loc.x+Math.cos(a)*r*.68,top+r*.6,loc.z+Math.sin(a)*r*.68);add(new THREE.SphereGeometry(r*.07,8,6),i%2?'#e0392a':'#1c7ed6',loc.x+Math.cos(a)*r*.73,top+r*.27,loc.z+Math.sin(a)*r*.73)}}
 if(v.face){const fz=loc.z+FACE.z*r,fy=loc.y+FACE.y*r;
  if(v.face==='glasses'||v.face==='sun'){const sun=v.face==='sun',fc=sun?'#1d1d24':'#3b2f2f';for(const k of[-1,1]){const t=add(new THREE.TorusGeometry(r*.21,r*.04,8,20),fc,loc.x+k*r*.33,fy,fz);if(sun){const d=add(new THREE.CircleGeometry(r*.2,20),'#22262e',loc.x+k*r*.33,fy,fz-r*.005)}}add(new THREE.BoxGeometry(r*.25,r*.05,r*.05),fc,loc.x,fy+r*.03,fz)}
  else if(v.face==='mus'){for(const k of[-1,1]){const m=add(new THREE.SphereGeometry(r*.2,12,8),'#3b2618',loc.x+k*r*.17,fy-r*.42,fz-r*.03);m.scale.set(1.25,.5,.5);m.rotation.z=k*.35}}
  else if(v.face==='blush'){for(const k of[-1,1]){const m=add(new THREE.CircleGeometry(r*.13,16),'#ff8fab',loc.x+k*r*.5,fy-r*.27,fz-r*.1);m.material.transparent=true;m.material.opacity=.8}}}
 if(ia)ia.stop();ch.o.scale.setScalar(s0);ch.o.updateMatrixWorld(true);return ch}
function regPick(){if(ISGYM()||S.lvl<REG_LV||S.tut<3||G.cust.some(c=>c.reg))return null;G.regCd=G.regCd||0;if(G.regCd>0)return null;
 const pool=REG.filter(v=>S.lvl>=v.lv&&!(G.regLast&&G.regLast[v.id]>tt-90));if(!pool.length||Math.random()>.22)return null;return pick(pool)}
function regSpawn(c,v){const st=regOf(v.id);c.reg=v.id;c.type='normal';c.model=v.m;c.sp=1.4*v.sp*rnd(.95,1.05);c.maxPat*=v.pat;c.pat=c.maxPat;c.payM=v.pay;
 const u=unlockedDepts(),n=ri(v.n[0],Math.min(v.n[1],Math.max(1,u.length)));c.wants=[];for(let i=0;i<n;i++)c.wants.push(pick(u));c.pm=c.wants.reduce((a,d)=>a+PRICE[S.price[d.id]||1].d,0)/c.wants.length;
 st.v++;G.regCd=35;(G.regLast||(G.regLast={}))[v.id]=tt;
 if(st.v===1){toast(L(`${v.ic} Yeni müdavim: ${v.tr}!`,`${v.ic} New regular: ${v.en}!`));tipOnce('c_reg','💛','Müdavim müşteri geldi! Onları mutlu edersen arkadaşlığınız gelişir (♥) ve sana hediyeler verirler. Hepsini ⬆️ Yükselt → 🎯 Görevler → 👵 Müdavimler\'de görebilirsin.','A regular arrived! Keep them happy to grow your friendship (♥) and get gifts. See them in ⬆️ Upgrade → 🎯 Tasks → 👵 Regulars.')}
 say(c,v.ic+' '+L(...pick(v.hi)),2.8);save()}
function regServed(c){const v=REG.find(r=>r.id===c.reg),st=regOf(c.reg),h0=regHearts(st.p);st.p++;qa('regs');const h1=regHearts(st.p);
 if(v.id==='kemal'){S.sat=Math.min(100,S.sat+5);fx(c.x,c.y-.5,'+5 😊','#3fbf3a')}
 if(v.id==='pinar'&&Object.keys(D().own).length>=2){S.sat=Math.min(100,S.sat+4);say(c,L('Dekorun harika! 🎨','Love the decor! 🎨'),2)}
 if(h1>h0){const g=REG_GIFT[h1-1],cv=g.c?Math.round(g.c*(1+(S.lvl-1)*.15)/5)*5:0;if(g.c)S.coins+=cv;if(g.g)S.gems+=g.g;st.h=h1;
  SFX.level();confetti(50);fx(c.x,c.y-.6,'💛'.repeat(h1),'#e0392a');toast(L(`${v.ic} ${v.tr} seni çok sevdi! ${'♥'.repeat(h1)} Hediye: `,`${v.ic} ${v.en} loves you! ${'♥'.repeat(h1)} Gift: `)+(g.c?'+'+cv+' 🪙':'+'+g.g+' 💎'))}
 else if(h1>=5&&Math.random()<.35){S.gems+=1;fx(c.x,c.y-.6,'🎁 +1💎','#8a4ae0');say(c,L('Sana küçük bir hediye! 🎁','A little gift for you! 🎁'),2)}
 else fx(c.x,c.y-.8,'💛','#e0392a');save()}
function regAngry(c){const st=regOf(c.reg);st.p=Math.max(0,st.p-1);say(c,L('Bir daha mı gelsem acaba... 💔','Should I even come back... 💔'),2.4);save()}
function regTag(x,y,c,u){const v=REG.find(r=>r.id===c.reg);if(!v)return;const h=regHearts(regOf(v.id).p),t=v.ic+' '+L(v.tr,v.en).split(' ').pop()+' '+'♥'.repeat(h)+'♡'.repeat(5-h);
 ctx.font=`800 ${10.5*u}px 'Baloo 2',sans-serif`;const w=ctx.measureText(t).width+12*u,hh=16*u;ctx.fillStyle='#fff6d6';ctx.strokeStyle='#e0a800';ctx.lineWidth=1.5;rr(x-w/2,y,w,hh,8*u);ctx.fill();ctx.stroke();ctx.fillStyle='#8a3a00';ctx.fillText(t,x,y+hh/2+.5)}
function regTab(){return`<div class="ql">`+REG.map(v=>{const st=regOf(v.id),h=regHearts(st.p),lk=S.lvl<v.lv,met=st.v>0,nx=REG_HT[h];
  const g=h<5?REG_GIFT[h]:null,gt=g?(g.c?'🪙':'💎'):'';
  return`<div class="qi${lk?' cl':''}"><canvas class="rgc" data-r="${v.id}" width="120" height="120"></canvas><div class="qt"><b>${met||!lk?v.ic+' '+L(v.tr,v.en):'❓ ???'} <span class="md" style="color:#e0392a;white-space:nowrap">${'♥'.repeat(h)}<span style="color:#bbb">${'♥'.repeat(5-h)}</span></span></b><small>${lk?L(`Seviye ${v.lv}'te gelir`,`Arrives at level ${v.lv}`):met?L(v.dtr,v.den):L('Henüz tanışmadınız','Not met yet')}</small>${lk?'':h<5?`<div class="qb"><i style="width:${Math.min(100,st.p/nx*100)}%"></i><span>${st.p}/${nx} · ${L('Sonraki hediye','Next gift')} ${gt}</span></div>`:`<small>🎁 ${L('En iyi arkadaş! Gelince hediye bırakabilir','Best friends! May leave gifts')}</small>`}</div></div>`}).join('')+`</div><p class="note">${L('Müdavimleri hızlı ve mutlu gönder, arkadaşlığınız gelişsin','Serve regulars quickly and happily to grow friendship')} 💛</p>`}
function regPortraits(b){b.querySelectorAll('.rgc').forEach(cv=>{const v=REG.find(r=>r.id===cv.dataset.r),lk=S.lvl<v.lv||!regOf(v.id).v;portrait(v.m,cv,{zoom:1.05,yaw:.45,dress:ch=>regDress(ch,v.id)});if(lk){const x=cv.getContext('2d');x.globalCompositeOperation='source-in';x.fillStyle='#3a3550';x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='source-over'}})}
// ===== Günlük görevler & başarımlar (v3.7) =====
const QST_LV=2;
const QPOOL=[
 {k:'serve',ic:'🛒',lv:1,n:l=>12+l*2,tr:'müşteriye hizmet et',en:'customers served'},
 {k:'earn',ic:'🪙',lv:1,n:l=>150+l*60,tr:'jeton kazan',en:'coins earned'},
 {k:'rst',ic:'📦',lv:1,n:l=>8+l,tr:'kez raf doldur',en:'shelf restocks'},
 {k:'cln',ic:'🧽',lv:2,n:l=>4+Math.floor(l/2),tr:'pislik temizle',en:'messes cleaned'},
 {k:'chs',ic:'🔥',lv:2,n:l=>2,tr:'kaos olayı çöz',en:'chaos events solved'},
 {k:'goat',ic:'🐐',lv:3,n:l=>1,tr:'keçi yakala',en:'goats caught'},
 {k:'mg',ic:'🎮',lv:3,n:l=>2,tr:'mini oyun oyna',en:'minigames played'},
 {k:'ord',ic:'🛍️',lv:5,n:l=>3,tr:'sipariş teslim et',en:'orders delivered'},
 {k:'trk',ic:'🚚',lv:7,n:l=>1,tr:'toptancıdan mal al',en:'wholesale orders'},
 {k:'regs',ic:'💛',lv:3,n:l=>2,tr:'müdavim müşteriye hizmet et',en:'regulars served'}];
function QS(){const t=today();if(!S.qst||S.qst.day!==t){const l=S.lvl,p=QPOOL.filter(q=>l>=q.lv).sort(()=>Math.random()-.5).slice(0,3);
 S.qst={day:t,bon:0,list:p.map(q=>({k:q.k,n:q.n(l),p:0,cl:0,c:30+l*15}))};save()}return S.qst}
function qa(k,n=1){if(!S||!S.st)return;if(k==='chs'||k==='rst'||k==='cln')S.st[k]=(S.st[k]||0)+n;if(PL()<QST_LV)return;const q=QS();
 for(const it of q.list)if(it.k===k&&it.p<it.n){it.p=Math.min(it.n,it.p+n);if(it.p>=it.n){SFX.level&&SFX.level();toast(L('🎯 Günlük görev tamam! Ödülün ⬆️ Yükselt → 🎯 Görevler\'de','🎯 Daily task done! Claim it in ⬆️ Upgrade → 🎯 Tasks'));confetti(20)}}}
const ACH=[
 {id:'served',ic:'🛒',tr:'Kasa Ustası',en:'Checkout Master',d:['müşteri','customers'],t:[50,250,1000],v:()=>S.st.served},
 {id:'ord',ic:'🛍️',tr:'Sipariş Kralı',en:'Order King',d:['sipariş','orders'],t:[10,50,200],v:()=>S.st.ord||0},
 {id:'goats',ic:'🐐',tr:'Keçi Avcısı',en:'Goat Hunter',d:['keçi','goats'],t:[5,25,100],v:()=>S.st.goats},
 {id:'chs',ic:'🔥',tr:'Kaos Uzmanı',en:'Chaos Expert',d:['kaos çözümü','chaos solved'],t:[10,50,200],v:()=>S.st.chs||0},
 {id:'mg',ic:'🎮',tr:'Oyun Canavarı',en:'Game Monster',d:['mini oyun','minigames'],t:[5,25,100],v:()=>S.st.mg||0},
 {id:'cln',ic:'🧽',tr:'Pırıl Pırıl',en:'Squeaky Clean',d:['temizlik','cleanups'],t:[25,150,600],v:()=>S.st.cln||0},
 {id:'trk',ic:'🚚',tr:'Toptancı Dostu',en:'Wholesale Pal',d:['toptan sipariş','wholesale orders'],t:[3,15,50],v:()=>S.st.trk||0},
 {id:'earned',ic:'💰',tr:'Zengin Market',en:'Rich Store',d:['jeton','coins'],t:[1000,10000,100000],v:()=>S.st.earned},
 {id:'lvl',ic:'⭐',tr:'Büyük Market',en:'Big Store',d:['seviye','level'],t:[5,10,20],v:()=>S.lvl},
 {id:'dec',ic:'🎨',tr:'Dekoratör',en:'Decorator',d:['dekor','decor items'],t:[3,8,15],v:()=>Object.keys(D().own).length},
 {id:'cour',ic:'🛵',tr:'Kurye Filosu',en:'Courier Fleet',d:['kurye','couriers'],t:[3,5,7],v:()=>Object.keys(CU().own).length},
 {id:'reg',ic:'💛',tr:'Mahallenin Sevgilisi',en:'Neighborhood Favorite',d:['kalp','hearts'],t:[5,15,30],v:()=>REG.reduce((a,v)=>a+regHearts(regOf(v.id).p),0)},
 {id:'qd',ic:'🎯',tr:'Görev Avcısı',en:'Task Hunter',d:['günlük görev','daily tasks'],t:[5,25,100],v:()=>S.st.qd||0}];
const ACH_G=[2,4,8],MEDAL=['🥉','🥈','🥇'];
function ACv(){return S.ach||(S.ach={})}
function achCan(a){const k=ACv()[a.id]||0;return k<3&&a.v()>=a.t[k]}
function qClaim(){if(PL()<QST_LV)return 0;const q=QS();return q.list.filter(i=>i.p>=i.n&&!i.cl).length+(q.list.every(i=>i.cl)&&!q.bon?1:0)+ACH.filter(achCan).length}
function openQst(tab,back){tab=tab||'q';const q=QS(),bar=(v,n)=>`<div class="qb"><i style="width:${Math.min(100,v/n*100)}%"></i><span>${fmt(Math.min(v,n))}/${fmt(n)}</span></div>`;
 let body;if(tab==='q'){const all=q.list.every(i=>i.cl);body=`<div class="ql">`+q.list.map((it,i)=>{const d=QPOOL.find(x=>x.k===it.k),ok=it.p>=it.n;
  return`<div class="qi${it.cl?' cl':''}"><div class="ic">${d.ic}</div><div class="qt"><b>${fmt(it.n)} ${L(d.tr,d.en)}</b>${bar(it.p,it.n)}</div><button class="buy" data-q="${i}" ${ok&&!it.cl?'':'disabled'}>${it.cl?'✔':COIN+it.c}</button></div>`}).join('')+
  `<div class="qi bon${q.bon?' cl':''}"><div class="ic">🎁</div><div class="qt"><b>${L('Hepsini bitir: +3 💎','Finish all: +3 💎')}</b>${bar(q.list.filter(i=>i.cl).length,3)}</div><button class="buy" id="qBon" ${all&&!q.bon?'':'disabled'}>${q.bon?'✔':GEM+3}</button></div></div><p class="note">${L('Görevler her gün yenilenir','Tasks refresh every day')} 🌙</p>`}
 else if(tab==='r')body=regTab();else body=`<div class="ql">`+ACH.map(a=>{const k=ACv()[a.id]||0,mx=k>=3,n=a.t[Math.min(k,2)],v=a.v(),can=achCan(a);
  return`<div class="qi${mx?' cl':''}"><div class="ic">${a.ic}</div><div class="qt"><b>${L(a.tr,a.en)} <span class="md">${MEDAL.slice(0,k).join('')}</span></b><small>${fmt(n)} ${L(a.d[0],a.d[1])}</small>${mx?'':bar(v,n)}</div><button class="buy" data-a="${a.id}" ${can?'':'disabled'}>${mx?'🏆':GEM+ACH_G[k]}</button></div>`}).join('')+`</div>`;
 const nq=q.list.filter(i=>i.p>=i.n&&!i.cl).length+(q.list.every(i=>i.cl)&&!q.bon?1:0),na=ACH.filter(achCan).length;
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib g">🎯 ${L('Görevler','Tasks')}</div><div class="toprow"><button class="btn ${tab==='q'?'g':'b'}" id="tQ">📋 ${L('Günlük','Daily')}${nq?'<i class="dot"></i>':''}</button><button class="btn ${tab==='a'?'g':'b'}" id="tA">🏆 ${L('Başarımlar','Achievements')}${na?'<i class="dot"></i>':''}</button>${S.lvl>=REG_LV?`<button class="btn ${tab==='r'?'g':'b'}" id="tR">👵 ${L('Müdavimler','Regulars')}</button>`:''}</div>`+body;
 openModal(h,b=>{b.querySelector('#tQ').onclick=()=>{SFX.click();openQst('q',back)};b.querySelector('#tA').onclick=()=>{SFX.click();openQst('a',back)};const tR=b.querySelector('#tR');if(tR)tR.onclick=()=>{SFX.click();openQst('r',back)};if(tab==='r')regPortraits(b);
  b.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{const it=q.list[+x.dataset.q];if(it.cl||it.p<it.n)return;it.cl=1;S.coins+=it.c;S.st.qd=(S.st.qd||0)+1;SFX.coin();feel(1);save();openQst('q',back);toast('+'+it.c+' 🪙')});
  const bb=b.querySelector('#qBon');if(bb)bb.onclick=()=>{if(q.bon||!q.list.every(i=>i.cl))return;q.bon=1;S.gems+=3;SFX.level();confetti(60);save();openQst('q',back);toast(L('Günün sandığı! +3 💎','Daily chest! +3 💎'))};
  b.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{const a=ACH.find(y=>y.id===x.dataset.a);if(!achCan(a))return;const k=ACv()[a.id]||0;ACv()[a.id]=k+1;S.gems+=ACH_G[k];SFX.level();confetti(50);feel(2);save();openQst('a',back);toast(`${MEDAL[k]} ${L(a.tr,a.en)}! +${ACH_G[k]} 💎`)})},back)}
// ===== Şans Çarkı (v3.8) =====
const WHL_LV=2;
const WHL=[{k:'c',v:50,w:24,col:'#ffd23f'},{k:'g',v:2,w:16,col:'#b77cff'},{k:'c',v:100,w:20,col:'#5bb4ff'},{k:'g',v:5,w:9,col:'#ff7aa8'},{k:'c',v:250,w:10,col:'#7be05a'},{k:'g',v:15,w:3,col:'#ff5a3c',jp:1},{k:'c',v:500,w:4,col:'#ffa23f'},{k:'c',v:150,w:14,col:'#4fd1c5'}];
function whlVal(s){return s.k==='c'?Math.round(s.v*(1+(S.lvl-1)*.15)/5)*5:s.v}
function WS(){const t=today();if(!clockBack()&&(!S.whl||S.whl.day!==t))S.whl={day:t,free:1,ad:1};if(!S.whl)S.whl={day:t,free:0,ad:0};return S.whl}
function whlFree(){return PL()>=WHL_LV&&!clockBack()&&WS().free>0}
function openWheel(back){const w=WS(),N=WHL.length;let busy=false,rot=0;
 const lab=s=>(s.k==='c'?'🪙':'💎')+' '+fmt(whlVal(s));
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib g">🎡 ${L('Şans Çarkı','Lucky Wheel')}</div><div class="whw"><div class="whp">▼</div><canvas id="whc" width="560" height="560"></canvas></div><div class="btns"><button class="btn g" id="whS"></button><button class="btn y" id="whA"></button></div><p class="note" id="whN"></p>`;
 openModal(h,b=>{const cv=b.querySelector('#whc'),x=cv.getContext('2d'),R=270,C=280,bS=b.querySelector('#whS'),bA=b.querySelector('#whA'),nt=b.querySelector('#whN');
  function draw(){x.clearRect(0,0,560,560);x.save();x.translate(C,C);x.rotate(rot);const a=Math.PI*2/N;
   for(let i=0;i<N;i++){const s=WHL[i];x.beginPath();x.moveTo(0,0);x.arc(0,0,R,i*a-Math.PI/2-a/2,i*a-Math.PI/2+a/2);x.closePath();x.fillStyle=s.col;x.fill();x.lineWidth=6;x.strokeStyle='#fff';x.stroke();
    x.save();x.rotate(i*a);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.font='54px sans-serif';x.fillText(s.k==='c'?'🪙':'💎',0,-R*.72);x.font="800 40px 'Baloo 2',sans-serif";x.lineWidth=8;x.strokeStyle='rgba(0,0,0,.35)';x.strokeText(fmt(whlVal(s)),0,-R*.45);x.fillStyle='#fff';x.fillText(fmt(whlVal(s)),0,-R*.45);if(s.jp){x.font='32px sans-serif';x.fillStyle='#000';x.fillText('⭐',0,-R*.24)}x.restore()}
   x.restore();x.beginPath();x.arc(C,C,R,0,Math.PI*2);x.lineWidth=12;x.strokeStyle='#5a2a00';x.stroke();x.beginPath();x.arc(C,C,46,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.lineWidth=8;x.strokeStyle='#5a2a00';x.stroke();x.fillStyle='#000';x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🛒',C,C+2)}
  function ui(){bS.textContent=w.free>0?L('Ücretsiz Çevir!','Free Spin!'):L('Yarın yine gel!','Come back tomorrow!');bS.disabled=busy||w.free<=0;bA.hidden=w.free>0||w.ad<=0;bA.textContent='📺 '+L('Reklam izle: +1 çevirme','Watch ad: +1 spin');bA.disabled=busy}
  function spin(){if(busy)return;busy=true;ui();let tot=0;for(const s of WHL)tot+=s.w;let r=Math.random()*tot,i=0;for(;i<N;i++){r-=WHL[i].w;if(r<0)break}i=Math.min(i,N-1);{const s=WHL[i],v=whlVal(s);if(s.k==='c')S.coins+=v;else S.gems+=v;S.st.whl=(S.st.whl||0)+1;save()}
   const a=Math.PI*2/N,start=rot,end=Math.ceil(rot/(Math.PI*2))*Math.PI*2+Math.PI*2*5-i*a+(Math.random()-.5)*a*.6,T=4200,t0=performance.now();let lastSeg=-1;
   function f(now){if(!b.contains(cv))return;const k=Math.min(1,(now-t0)/T),e=1-Math.pow(1-k,4);rot=start+(end-start)*e;draw();const seg=Math.floor(((rot%(Math.PI*2))+a/2)/a);if(seg!==lastSeg){lastSeg=seg;try{SFX.tick()}catch(_){}}
    if(k<1)requestAnimationFrame(f);else done(i)}
   requestAnimationFrame(f)}
  function done(i){const s=WHL[i],v=whlVal(s);SFX.level();confetti(s.jp?120:60);feel(s.jp?3:2);
   toast(s.jp?L(`⭐ BÜYÜK ÖDÜL! +${v} 💎`,`⭐ JACKPOT! +${v} 💎`):(s.k==='c'?`+${fmt(v)} 🪙`:`+${v} 💎`));nt.textContent=L('Kazandın: ','You won: ')+lab(s);busy=false;ui();bS.disabled=w.free<=0;if(running)hud()}
  bS.onclick=()=>{if(busy||w.free<=0||clockBack())return;w.free--;spin()};
  bA.onclick=()=>{if(busy||w.ad<=0)return;if(!window.KaosAds){toast(L('📺 Reklamlar yakında geliyor!','📺 Ads coming soon!'));return}rewardedAd(()=>{if(busy||w.ad<=0)return;w.ad--;spin()})};
  nt.textContent=L('Her gün 1 ücretsiz çevirme + reklam izleyerek 1 çevirme daha','1 free spin every day + 1 more by watching an ad');draw();ui()},back)}
function dailyAvail(){return !clockBack()&&S.daily.last!==today()}
function openDaily(back){const st=S.daily.last===yday()?S.daily.streak%7:0,claimed=!dailyAvail(),cur=claimed?(S.daily.streak-1)%7:st;
 const h=`<button class="x" aria-label="Kapat">✕</button><div class="rib g">🎁 ${L('Günlük Ödül','Daily Reward')}</div><div class="days">`+DAILY.map((d,i)=>`<div class="day${i<cur||(claimed&&i===cur)?' done':''}${!claimed&&i===cur?' now':''}">${L('Gün','Day')} ${i+1}${d.c?COIN+d.c:''}${d.g?GEM+d.g:''}</div>`).join('')+`</div><div class="btns"><button class="btn g" id="dCl" ${claimed?'disabled':''}>${claimed?L('Yarın yine gel!','Come back tomorrow!'):L('Ödülü Al','Claim')}</button>${PL()>=WHL_LV?`<button class="btn r" id="dWhl">🎡 ${L('Şans Çarkı','Lucky Wheel')}${whlFree()?' ❗':''}</button>`:''}${window.KaosAds?`<button class="btn y" id="dAd">${L('Reklam izle: +100','Watch ad: +100')}</button>`:''}</div>`;
 openModal(h,b=>{const c=b.querySelector('#dCl');if(!claimed)c.onclick=()=>{if(!dailyAvail())return;const d=DAILY[st];S.coins+=d.c||0;S.gems+=d.g||0;S.daily.streak=(S.daily.last===yday()?S.daily.streak:0)+1;S.daily.last=today();SFX.level();save();renderMenu();openDaily(back);toast(L('Ödül alındı!','Reward claimed!'))};
  const dw=b.querySelector('#dWhl');if(dw)dw.onclick=()=>{SFX.click();S.seen.whl=1;save();openWheel(()=>openDaily(back))};const a=b.querySelector('#dAd');if(a)a.onclick=()=>rewardedAd(()=>{S.coins+=100;save();toast('+100')})},back)}
// Gerçek reklam servisi bağlanınca window.KaosAds.show(onReward) sağlanır; o yokken düğme hiç görünmez.
function rewardedAd(onReward){try{window.KaosAds&&window.KaosAds.show(onReward)}catch(e){}}
function openStats(back){const s=S.st,m=Math.floor(s.play/60);const rows=[[L('Hizmet edilen müşteri','Customers served'),fmt(s.served)],[L('Toplam kazanç','Total earned'),fmt(s.earned)+' 🪙'],[L('Sinirlenip giden','Left angry'),fmt(s.angry)],[L('Çözülen kaos olayı','Chaos events'),fmt(s.events)],[L('Yakalanan keçi','Goats caught'),fmt(s.goats)],[L('En yüksek memnuniyet','Best satisfaction'),s.best+'%'],[L('Seviye','Level'),S.lvl],[L('Oyun süresi','Play time'),`${Math.floor(m/60)}${L('sa','h')} ${m%60}${L('dk','m')}`]];
 openModal(`<button class="x" aria-label="Kapat">✕</button><div class="rib b">📊 ${L('İstatistikler','Statistics')}</div><table class="tbl">${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`,null,back)}
function levelDone(){const s=S.sat,stars=s>=80?3:s>=60?2:1,c=40+S.lvl*25,g=2+stars;S.coins+=c;S.gems+=g;const un=UNLOCK[S.lvl+1];S.lvl++;S.lb={...S.c};duck(2.5);SFX.level();feel(2);confetti(70);persist();
 openModal(`<div class="rib g">🏆 ${L('Seviye Tamam!','Level Complete!')}</div><div class="stars">${[1,2,3].map(i=>i<=stars?STAR:STAR0).join('')}</div><div class="rw"><span>${COIN}+${c}</span><span>${GEM}+${g}</span></div>${un?`<p class="note" style="font-size:17px;font-weight:700">🔓 ${L(...un)}</p>`:''}<p class="note">${L('Yıldızlar memnuniyete göre verilir.','Stars depend on satisfaction.')}</p><div class="btns"><button class="btn g" id="lvOk">${L('Devam Et','Continue')}</button></div>`,b=>b.querySelector('#lvOk').onclick=()=>{SFX.click();closeModal()})}

// ---------- menu ----------
function renderMenu(){{const lm=document.querySelector('.logo .m');if(lm)lm.innerHTML=ISGYM()?'GYM <em>🏋️</em>':'MARKET <em>🛒</em>'}$('rot').textContent='📱↻ '+L('Daha iyi oyun için telefonu yan çevir','Rotate your phone for the best experience');
 $('mbtns').innerHTML=`<button class="mb play" id="mPlay" ${LOADED?'':'disabled'}>${LOADED?'▶ '+L('OYNA','PLAY'):L('Yükleniyor','Loading')}</button><div class="mrow"><button class="mb b" id="mSet">⚙️ ${L('Ayarlar','Settings')}</button><button class="mb b" id="mStat">📊 ${L('İstatistik','Stats')}</button></div><div class="mrow"><button class="mb y" id="mDaily">🎁 ${L('Günlük Ödül','Daily')}${dailyAvail()?'<i class="dot"></i>':''}</button><button class="mb p" id="mSkin">🎩 ${L('Karakter','Character')}${S.seen.lk?'':'<i class="dot"></i>'}</button></div>${PL()>=QST_LV?`<div class="mrow"><button class="mb g" id="mQst">🎯 ${L('Görevler','Tasks')}${qClaim()?'<i class="dot"></i>':''}</button><button class="mb r" id="mWhl">🎡 ${L('Şans Çarkı','Lucky Wheel')}${whlFree()?'<i class="dot"></i>':''}</button></div>`:''}${PL()>=HOME_LV?`<div class="mrow"><button class="mb h" id="mHome">🏠 ${L('Evim','My Home')}${S.seen.home?'':'<i class="dot"></i>'}</button>${PL()>=MGR_LV-2?`<button class="mb o" id="mBiz">🗺️ ${L('İşletmeler','Businesses')}${S.seen.biz?'':'<i class="dot"></i>'}</button>`:''}</div>`:''}`;
 $('mPlay').onclick=()=>{if(!LOADED)return;SFX.click();play()};$('mSet').onclick=()=>{SFX.click();openSettings()};$('mStat').onclick=()=>{SFX.click();openStats()};$('mDaily').onclick=()=>{SFX.click();openDaily(renderMenu)};$('mSkin').onclick=()=>{SFX.click();openLook()};const mh=$('mHome');if(mh)mh.onclick=()=>{SFX.click();openHome(()=>{renderMenu&&renderMenu()})};const mz=$('mBiz');if(mz)mz.onclick=()=>{SFX.click();openBiz(()=>{renderMenu&&renderMenu()})};const mq=$('mQst');if(mq)mq.onclick=()=>{SFX.click();S.seen.qst=1;save();openQst('q',renderMenu)};const mw=$('mWhl');if(mw)mw.onclick=()=>{SFX.click();S.seen.whl=1;save();openWheel(renderMenu)}}
function drawMenuChar(){if(!LOADED)return;const c=$('mcv');portrait(playerModel(),c,{anim:'emote-no',t:.45,yaw:.45,zoom:1.05,dress:lookDress});const x=c.getContext('2d');x.font='96px sans-serif';x.textAlign='center';x.fillText('😱',420,110)}
function play(){ac();try{const d=document.documentElement;if(d.requestFullscreen&&!document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)d.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}
 $('menu').hidden=true;for(const id of['hud','goal','side'])$(id).hidden=false;if(!G)build();running=true;paused=false;resize();hud();if(S.gfx==='low'&&R3.shadowMap.enabled)setQuality(true);fpsS=0;fpsN=0;setTimeout(()=>{fpsCheck=true},1500);checkOffline();
 if(S.tut===0)toast(L('Hoş geldin patron! Marketi açalım 🛒','Welcome boss! Let\'s open the store 🛒'));if(ISGYM())setTimeout(()=>tipOnce('g_intro','🏋️','Kaos Gym\'e hoş geldin! Üyeler aletlerde çalışır ve havlu kullanır. Havlu biten alette çalışamazlar: yeşil havlu dolabından havlu alıp aletlere götür. Ödemeyi resepsiyonda alırsın.','Welcome to Kaos Gym! Members work out and use towels. Machines with no towels can\'t be used: grab towels from the cabinet and bring them over. Take payments at reception.'),900)}
function toMenu(){persist();running=false;$('menu').hidden=false;for(const id of['hud','goal','side','carry','hint'])$(id).hidden=true;renderMenu();drawMenuChar()}
// ---------- input ----------
let PD=null,MANUAL=false;
cv.addEventListener('pointerdown',e=>{e.preventDefault();PD={x:e.clientX,y:e.clientY,drag:false,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!PD||e.pointerId!==PD.id)return;const dx=e.clientX-PD.x,dy=e.clientY-PD.y;
 if(!PD.drag&&ZOOM>1&&dx*dx+dy*dy>100)PD.drag=true;
 if(PD.drag&&CAMC){CAMC.x-=dx/SC;CAMC.y+=dy/SC;MANUAL=true;PD.x=e.clientX;PD.y=e.clientY;camFollow(0)}});
const pEnd=e=>{if(!PD||e.pointerId!==PD.id)return;const d=PD.drag;PD=null;if(!d){MANUAL=false;tapWorld(e.clientX,e.clientY)}};
cv.addEventListener('pointerup',pEnd);cv.addEventListener('pointercancel',e=>{PD=null});
$('bPause').onclick=()=>{SFX.click();openPause()};$('cPlus').onclick=$('gPlus').onclick=e=>{e.stopPropagation();SFX.click();openDaily()};$('bUp').onclick=()=>{SFX.click();seenF('up');openUpgrades()};$('bStaff').onclick=()=>{SFX.click();seenF('staff');openStaff()};$('bProd').onclick=()=>{SFX.click();seenF('prod');openProducts()};$('mgA').onclick=()=>{if(!G||!G.mgOff)return;SFX.click();const k=G.mgOff.k;G.mgOff=null;$('mgA').hidden=true;G.mgCd=45;MG4[k]?MG4[k][0]():k==='scan'?scanGame():sortGame()};document.addEventListener('click',e=>{if(!e.target.closest)return;if(e.target.closest('#goDec')){SFX.click();openDecor()}else if(e.target.closest('#goCour')){SFX.click();openCour()}else if(e.target.closest('#goQst')){SFX.click();if(!S.seen.qst){S.seen.qst=1;save()}openQst('q',openUpgrades)}});$('bTop').onclick=()=>{SFX.click();seenF('top');openTop()};$('coach').querySelector('button').onclick=()=>{SFX.click();$('coach').hidden=true};
setInterval(()=>{if(running)persist()},30000);
addEventListener('pagehide',()=>persist());
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();try{persist()}catch(_){}},false);
cv.addEventListener('webglcontextrestored',()=>location.reload(),false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){persist();if(running&&!paused)openPause()}});
addEventListener('pagehide',persist);
renderMenu();resize();requestAnimationFrame(loop);
loadModels(f=>{const b=$('mPlay');if(b)b.innerHTML=L('Yükleniyor','Loading')+' %'+Math.round(f*100)}).then(()=>{LOADED=true;renderMenu();drawMenuChar()}).catch(e=>{console.error(e);const b=$('mPlay');if(b)b.textContent=L('Yükleme hatası, sayfayı yenile','Load error, reload')});
if(location.hash==='#test')window.__km={ex:async()=>{await homeModels();const out={m:{},h:{}};for(const k in MODELS)out.m[k]={o:MODELS[k].scene.toJSON(),a:MODELS[k].animations.map(c=>THREE.AnimationClip.toJSON(c))};for(const k in HM)out.h[k]=HM[k].toJSON();return JSON.stringify(out)},bd:()=>{const r={};const W=scene.children;scene.traverse(o=>{if(!o.isMesh)return;let k=o.isSkinnedMesh?'skin':o.isInstancedMesh?'inst':Array.isArray(o.material)?'multimat':'';if(!k){for(let n=o;n;n=n.parent){if(n.userData.obj){k='obj:'+n.userData.obj.k;break}if(n.userData.dyn){k='dyn';break}if(n.userData.im){k='im';break}}}if(!k)k=o.userData.ol?'outline':'other';const t=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;r[k+'_t']=(r[k+'_t']||0)+Math.round(t*(o.isInstancedMesh?o.count:1));r[k]=(r[k]||0)+1});return r},ri:()=>({calls:R3.info.render.calls,tris:R3.info.render.triangles,geo:R3.info.memory.geometries,tex:R3.info.memory.textures,objs:(()=>{let n=0;scene.traverse(()=>n++);return n})(),skinned:(()=>{let n=0;scene.traverse(o=>{if(o.isSkinnedMesh)n++});return n})()}),wb:()=>{const o=[];for(const[k,d]of DYN)if(k.role&&d.o){const b=new THREE.Box3().setFromObject(d.o,true),h=d.o.getObjectByName('head-mesh');const hb=h?new THREE.Box3().setFromObject(h,true):null;o.push(k.role+' '+k.model+' H='+(b.max.y-b.min.y).toFixed(2)+' head='+(hb?(hb.max.y-hb.min.y).toFixed(2):'-')+' s='+d.w.scale.x.toFixed(2)+'/'+d.o.scale.x.toFixed(3))}return o},hh:m=>{const ch=mkChar(m,1);ch.o.scale.setScalar(1);bigHead(ch);ch.o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(ch.o,true),h=new THREE.Box3().setFromObject(ch.o.getObjectByName('head-mesh'),true);return[m,+(b.max.y-b.min.y).toFixed(3),+(h.max.y-h.min.y).toFixed(3),+(h.max.x-h.min.x).toFixed(3)]},ms:()=>Object.keys(MODELS).filter(k=>k.startsWith('character')),rg:id=>{spawnCust();const c=G.cust[G.cust.length-1];if(c.reg!==id){c.sc=1;regSpawn(c,REG.find(r=>r.id===id))}return c},bw:()=>buildWorld(),ph:()=>pandaHit(),cs:id=>chaosStart(EVENTS.find(e=>e.id===id)),stg:()=>stainGame(),cour:(i,cv)=>{const o=courierMesh(COUR[i]);o.rotation.y=window.__cy??.6;portraitObj(o,cv,{zoom:1.35});return COUR[i].tr},dec:()=>openDecor(),sg:()=>scanGame(),bz:()=>openBiz(),hm:()=>openHome(),lk:o=>{Object.assign(LK(),o);lookApply()},ol:()=>openLook(),m4:k=>MG4[k][0](),so:()=>sortGame(),mo:k=>mgOffer(k),top:(i,f)=>topOrder(i,f),on:()=>ordNew(),og:()=>ordGo(),S:()=>S,G:()=>G,P:(c,r)=>P(c,r),TW:()=>TW,ev:()=>triggerEvent(),gg:()=>goatGame(),lv:()=>levelDone(),ch:id=>chaosStart(EVENTS.find(e=>e.id===id)),sp:()=>spawnCust(),off:()=>checkOffline(),q:()=>({sh:R3.shadowMap.enabled,dpr:DPR,fps:FPS}),dy:()=>[...DYN].filter(([k,d])=>d.bk).map(([k,d])=>k.state+':'+k.items+':'+d.bk.visible+':'+d.cart),fk:gold=>{spawnCust();const c=G.cust[G.cust.length-1];if(gold)c.gold=1;c.bag=10;G.queue.unshift(c);paid(c)}};
document.fonts&&document.fonts.ready.then(()=>{drawMenuChar();if(world)buildWorld()});
