// ---------- score (synthesized) ----------
window.renderAudioWav=async()=>{const SR=48000,C=new OfflineAudioContext(2,DUR*SR,SR),M=C.createGain();
 const comp=C.createDynamicsCompressor();comp.threshold.value=-9;comp.ratio.value=6;comp.attack.value=.002;comp.release.value=.15;M.connect(comp);
 {const eq=(ty,f,g,q=.8)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.gain.value=g;b.Q.value=q;return b},c=new Float32Array(4096);for(let i=0;i<4096;i++){const x=(i/2048-1)*1.45;c[i]=.9*Math.tanh(x+.15*x*x*x)}
  const cl=C.createWaveShaper();cl.curve=c;cl.oversample='4x';[eq('highpass',32,0),eq('peaking',260,-4),eq('lowshelf',90,-2.5),eq('peaking',2800,9,.6),eq('highshelf',6000,8),cl,C.destination].reduce((a,b)=>(a.connect(b),b),comp)}let BUS=M;
 const nb=C.createBuffer(1,SR*4,SR),nd=nb.getChannelData(0);for(let i=0,h=1234567;i<nd.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;nd[i]=h/2147483648-1}
 const ir=C.createBuffer(2,SR*2.2,SR);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0,h=99+c*7;i<q.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;q[i]=(h/2147483648-1)*Math.pow(1-i/q.length,3)}}
 const rv=C.createConvolver();rv.buffer=ir;const rg=C.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(M);
 const env=(at,a,d,v,wet=0)=>{const e=C.createGain();e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(v,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);e.connect(BUS);if(wet){const w=C.createGain();w.gain.value=wet;e.connect(w);w.connect(rv)}return e};
 const osc=(ty,f,at,a,d,v,wet,f2)=>{const o=C.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+a+d);o.connect(env(at,a,d,v,wet));o.start(at);o.stop(at+a+d+.05)};
 const noise=(ft,f,q,at,a,d,v,wet,f2)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const b=C.createBiquadFilter();b.type=ft;b.frequency.setValueAtTime(f,at);if(f2)b.frequency.exponentialRampToValueAtTime(f2,at+a+d);b.Q.value=q;s.connect(b);b.connect(env(at,a,d,v,wet));s.start(at,(at*.37)%3);s.stop(at+a+d+.05)};
 const n=m=>440*Math.pow(2,(m-69)/12);
 const wood=(t,v=1)=>{v*=.6;noise('bandpass',1500,1.5,t,.001,.06,.9*v,.1);osc('triangle',260,t,.001,.09,.5*v,.1,150)};
 const stone=(t,v=1)=>{v*=.75;osc('sine',95,t,.002,.35,.7*v,.15,42);noise('lowpass',900,.7,t,.002,.16,.8*v,.2)};
 const tap=(t,v=1)=>{osc('triangle',1250,t,.001,.09,.2*v,.35);osc('sine',2110,t,.001,.12,.1*v,.35);noise('highpass',3000,.7,t,.001,.03,.2*v)};
 const crack=(t,v=1)=>{for(let i=0;i<4;i++)noise('bandpass',900+i*700,1,t+i*.022,.001,.08,.7*v,.2);osc('sawtooth',180,t,.001,.12,.25*v,.1,60)};
 const thunder=(t,v=1)=>{noise('highpass',1200,.5,t,.001,.18,.9*v,.5);noise('lowpass',420,.6,t+.02,.02,2,1.3*v,.4,70);osc('sine',62,t,.005,1.1,.9*v,0,28)};
 let pluck=(m,t,v,d=.5)=>{osc('triangle',n(m),t,.004,d,v,.4);osc('sine',n(m+12),t,.004,d*.5,v*.35,.4)};
 let pad=(ms,t,d,v)=>ms.forEach((m,i)=>{for(const k of[-4,4]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.value=n(m);o.detune.value=k;f.type='lowpass';f.frequency.value=750;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(.5,d*.3));e.gain.setValueAtTime(v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(BUS);const w=C.createGain();w.gain.value=.4;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d)}});
 // ---- music: phonk: cowbell riff, driven 808, four on the floor, 16 steps per 2 s bar ----
 const DUCK=C.createGain(),DR=C.createGain(),SH=C.createWaveShaper(),B8=C.createGain();const SAT=C.createWaveShaper(),SG=C.createGain();{const c=new Float32Array(2048);for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*3.2);SAT.curve=c}SAT.oversample='2x';SG.gain.value=.62;DUCK.connect(SAT);DR.connect(SAT);SAT.connect(SG);SG.connect(M);DR.gain.value=.75;
 {const c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh((i/512-1)*7);SH.curve=c;B8.connect(SH);const g8=C.createGain();g8.gain.value=.3;SH.connect(g8);g8.connect(DUCK);
  const G=C.createWaveShaper(),k=new Float32Array(2048),bp=C.createBiquadFilter(),gg=C.createGain();for(let i=0;i<2048;i++){const x=(i/1024-1)*26;k[i]=Math.max(-1,Math.min(1,x+.25))}G.curve=k;G.oversample='4x';bp.type='bandpass';bp.frequency.value=850;bp.Q.value=.35;gg.gain.value=.42;B8.connect(G);G.connect(bp);bp.connect(gg);gg.connect(DUCK)}
 const on=(bus,f)=>{BUS=bus;f();BUS=M};
 let kick=(t,v=1)=>{on(DR,()=>{osc('sine',340,t,.0005,.05,1.1*v,0,70);osc('sine',150,t,.0005,.22,1.25*v,0,46);osc('square',1800,t,.0005,.012,.5*v,0,300);noise('highpass',3200,.7,t,.0005,.014,1.1*v)});DUCK.gain.setValueAtTime(.18,t);DUCK.gain.linearRampToValueAtTime(1,t+.13)};
 let clap=(t,v=1)=>on(DR,()=>{for(const k of[0,.009,.019])noise('bandpass',2300,.7,t+k,.0005,k===.019?.15:.018,1.9*v,.18);noise('highpass',5200,.6,t,.0005,.11,1.1*v,.1);osc('triangle',330,t,.0005,.07,.9*v,0,170)});
 let hat=(t,v=1,o=0)=>on(DR,()=>{noise('highpass',7600,.8,t,.0005,o?.15:.035,1.35*v);noise('bandpass',10500,2,t,.0005,o?.1:.025,.8*v)});
 let bass=(m,t,d,v=1,to)=>on(B8,()=>{osc('sine',n(m),t,.004,d,.8*v,0,to&&n(to));osc('triangle',n(m+12),t,.004,d*.6,.2*v,0,to&&n(to+12))});
 const CBF=C.createBiquadFilter();CBF.type='bandpass';CBF.frequency.value=2700;CBF.Q.value=.45;{const D=C.createWaveShaper(),c=new Float32Array(2048),o=C.createGain();for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*6);D.curve=c;D.oversample='4x';o.gain.value=.5;CBF.connect(D);D.connect(o);o.connect(DUCK)}{const w=C.createGain();w.gain.value=.12;CBF.connect(w);w.connect(rv)}
 let bell=(m,t,v,d=.3)=>{v*=2.6;for(const[q,k]of[[1,1],[1.482,.8]]){const o=C.createOscillator(),e=C.createGain();o.type='square';o.frequency.value=n(m)*q;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*k,t+.001);e.gain.exponentialRampToValueAtTime(v*k*.32,t+.035);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(CBF);o.start(t);o.stop(t+d+.02)}};
 let lead=(m,t,d,v)=>{v*=2;for(const k of[-7,7]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.value=n(m);o.detune.value=k;f.type='lowpass';f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(1100,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.008);e.gain.setValueAtTime(v,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);const w=C.createGain();w.gain.value=.35;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d+.02)}};
 let riser=(a,b,v)=>on(M,()=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),e=C.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,a);f.frequency.exponentialRampToValueAtTime(7000,b);e.gain.setValueAtTime(.001,a);e.gain.exponentialRampToValueAtTime(v,b);e.gain.linearRampToValueAtTime(0,b+.02);s.connect(f);f.connect(e);e.connect(M);s.start(a);s.stop(b+.05);
   const o=C.createOscillator(),g2=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,a);o.frequency.exponentialRampToValueAtTime(880,b);g2.gain.setValueAtTime(.001,a);g2.gain.exponentialRampToValueAtTime(v*.16,b);g2.gain.linearRampToValueAtTime(0,b+.02);o.connect(g2);g2.connect(M);o.start(a);o.stop(b+.05)});
 const ROOT=[33,33,29,28],CH=[[57,60,64],[57,60,64],[53,57,60],[52,56,59]];
 const HOOK=[76,0,76,0,0,79,0,76, 0,75,0,76,0,72,0,71, 76,0,76,0,0,79,0,81, 0,79,0,76,0,75,0,72,
  72,0,72,0,0,76,0,79, 0,76,0,72,0,71,0,69, 71,0,71,0,0,75,0,78, 0,76,0,75,0,71,72,75];     // 16ths over four bars
 const NM=window.SFX_ONLY;                                                  // true: effects only, room for a library song
 // slowed electro lead: wide detuned saws that glide in and sag like tape, driven, long tail
 const EB=C.createGain(),ES=C.createWaveShaper(),EG=C.createGain(),EW=C.createGain();{const c=new Float32Array(2048);for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*4);ES.curve=c}ES.oversample='4x';EG.gain.value=.3;EW.gain.value=.16;EB.connect(ES);ES.connect(EG);EG.connect(DUCK);ES.connect(EW);EW.connect(rv);
 let LAST=0;let syn=(m,t,d,v=1)=>{const f=C.createBiquadFilter(),e=C.createGain(),from=LAST||m;LAST=m;f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(7500,t);f.frequency.exponentialRampToValueAtTime(2200,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.17*v,t+.004);e.gain.setValueAtTime(.15*v,t+d*.7);e.gain.linearRampToValueAtTime(0,t+d);
   for(const[k,c,ty]of[[0,-16,'sawtooth'],[0,0,'square'],[0,16,'sawtooth'],[-12,5,'sawtooth']]){const o=C.createOscillator();o.type=ty;o.detune.setValueAtTime(c,t);o.detune.linearRampToValueAtTime(c-28,t+d);o.frequency.setValueAtTime(n(from+k),t);o.frequency.exponentialRampToValueAtTime(n(m+k),t+.035);o.connect(f);o.start(t);o.stop(t+d+.02)}f.connect(e);e.connect(EB)};
 // chopped voice-like stab: a saw through two vowel formants
 let chop=(m,t,d=.11,v=1,ah=1)=>{for(const[fr,g0]of ah?[[760,1],[1250,.8],[2700,.4]]:[[430,1],[2050,.7],[2800,.4]]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(n(m)*1.06,t);o.frequency.exponentialRampToValueAtTime(n(m),t+.03);f.type='bandpass';f.frequency.value=fr;f.Q.value=7;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1.1*v*g0,t+.004);e.gain.setValueAtTime(.9*v*g0,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);const w=C.createGain();w.gain.value=.25;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d+.02)}};
 if(NM)kick=clap=hat=bass=bell=lead=riser=pad=pluck=syn=chop=()=>{};
 // low, sparse riff: A minor with the flat second and the tritone, nothing above the middle of the keyboard
 const HK2=[[45,3],0,0,0,[40,1],0,[45,2],0,0,0,[46,2],0,[45,2],0,[43,1],0, [45,3],0,0,0,[40,1],0,[48,2],0,0,0,[46,2],0,[45,2],0,[43,1],0,
  [41,3],0,0,0,[41,1],0,[45,2],0,0,0,[48,2],0,[46,2],0,[45,1],0, [40,3],0,0,0,[40,1],0,[46,2],0,0,0,[45,2],0,[44,1],[44,1],[46,1],[47,1]];
 // reese: two octaves of beating saws behind a slowly opening filter
 let reese=(m,t,d,v=1)=>{const f=C.createBiquadFilter(),e=C.createGain();f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(3400,t+Math.min(.12,d*.4));f.frequency.exponentialRampToValueAtTime(900,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.2*v,t+.006);e.gain.setValueAtTime(.18*v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d);
   for(const[k,c]of[[0,-22],[0,19],[12,-9],[12,13],[7,4]]){const o=C.createOscillator(),q=C.createGain();q.gain.value=k===7?.35:k?.6:1;o.type='sawtooth';o.detune.value=c;o.frequency.value=n(m+k);o.connect(q);q.connect(f);o.start(t);o.stop(t+d+.02)}f.connect(e);e.connect(EB)};
 // low choir-like drone, minor second and tritone inside
 let drone=(m,t,d,v=1)=>{for(const[k,g0]of[[0,1],[1,.35],[6,.4],[12,.5]])for(const c of[-8,8]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.detune.value=c;o.frequency.value=n(m+k);f.type='bandpass';f.frequency.value=430;f.Q.value=1.6;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.09*v*g0,t+Math.min(.3,d*.3));e.gain.setValueAtTime(.09*v*g0,t+d*.8);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);e.connect(rv);o.start(t);o.stop(t+d+.02)}};
 // struck iron, inharmonic and dark
 let iron=(t,v=1)=>on(DR,()=>{for(const[f,q]of[[196,1],[311,.7],[523,.45],[857,.25]])osc('triangle',f,t,.001,.45,.3*v*q,.5,f*.985);noise('bandpass',1700,1,t,.0005,.05,.8*v,.3)});
 if(NM)reese=drone=iron=()=>{};
 const groove=(a,b,o={})=>{for(let k=Math.round(a*8);k<Math.round(b*8);k++){const t=k/8,st=k%16,bar=Math.floor(k/16)%4,R=ROOT[bar];
   if(st===0||st===6||st===10||(o.busy&&st===3)||(o.big&&(st===13||st===14)))kick(t,st===0?1.25:1);          // half-time stomp
   if(st===8){clap(t,1.9);on(DR,()=>noise('lowpass',1800,.6,t,.001,.32,1.1,.5));iron(t,.8)}                    // one huge backbeat
   if(o.big&&st===4)clap(t,.7);
   if(st%2===0)hat(t,st%4?.55:.8);if(o.busy&&st>=12)hat(t+.0625,.45);if(bar===3&&st===15)for(const q of[0,.0417,.0833])hat(t+q,.7);
   if(st===0)bass(R,t,.72,1);if(st===6)bass(R,t,.4,1);if(st===10)bass(R,t,.5,1,ROOT[(bar+1)%4]);
   const h=HK2[k%64];if(h)reese(h[0],t,h[1]*.125,o.big?1.35:1.05);if(o.big&&st===12)iron(t,.5);
   if(st===0)drone(R+12,t,Math.min(2,b-t),o.big?1.3:1)}};
 const pulse=(a,b,r,v=1)=>{for(let t=a;t<b-.05;t+=.5){kick(t,.7*v);kick(t+.19,.45*v);bass(r,t,.42,.85*v);hat(t+.25,.5*v)}};

 const beat=(a,b,st=.75)=>{for(let t=a;t<b;t+=st){osc('sine',62,t,.005,.17,.8,0,40);osc('sine',58,t+.19,.005,.15,.6,0,38)}};
 // one flame, passed on, given away, brought back
 const swell=(ms,t,d,v=1)=>{for(const m of ms)for(const c of[-9,8]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.detune.value=c;o.frequency.value=n(m);f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(1700,t+d*.7);f.frequency.linearRampToValueAtTime(500,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.05*v,t+d*.35);e.gain.setValueAtTime(.05*v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);const w=C.createGain();w.gain.value=.5;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d+.02)}};if(NM){}
 const sw=NM?()=>{}:swell;
 drone(33,0,2.6,2.6);osc('sine',95,0,.001,.8,1.6,.3,30);reese(33,.02,1.1,.9);reese(34,1.35,1.1,1);beat(.2,2.4,.7);sw([45,52],0,2.7,1);
 PASS.slice(0,9).forEach((t,i)=>{kick(t,.8+i*.05);bass([33,33,36,31,33,33,36,38,40][i],t,.35,.9);reese([45,45,48,43,45,45,48,50,52][i],t,.3,.9)});sw([45,52,57,60],2.6,4.3,1.3);riser(5.4,6.98,.5);
 groove(7,10,{busy:1});sw([45,52,57,60],7,3,1.3);
 drone(33,10.1,2.2,1);sw([53,57,60],12.2,2.9,1.5);sw([41,48],12.2,2.9,1.3);
 drone(33,15.2,3.4,1.3);beat(15.4,18.5,.75);sw([45,52],15.2,3.5,1);osc('sine',95,FALL,.001,.9,2,.3,28);beat(19.3,21,.9);drone(32,18.9,2.2,1.1);
 beat(21.1,22.9,.5);sw([45,52,57],21,2,1.4);riser(21.6,RUSH-.02,.9);
 osc('sine',110,RUSH,.001,1,2.5,.2,30);groove(RUSH,26.5,{busy:1,big:1});sw([45,52,57,60,64],RUSH,3.6,1.9);
 sw([41,48,53,57,60],26.5,2.5,2);drone(29,26.5,2.4,1);beat(26.6,28.6,.8);riser(27.6,DAY-.02,.5);
 osc('sine',110,DAY,.001,1,2.4,.2,30);groove(DAY,32.4,{busy:1,big:1});sw([45,52,57,61,64],DAY,3.9,2);[57,61,64,69].forEach(m=>lead(m,DAY,2.6,.045));
 // effects
 const light=(t,v=1)=>{noise('bandpass',900,.7,t,.03,.32,1.1*v,.3,3200);noise('highpass',3800,.7,t,.004,.09,.7*v,.2);osc('triangle',330,t,.01,.4,.4*v,.4,440)};
 const step=(t,v=1)=>{noise('bandpass',1500,.9,t,.004,.09,.55*v,.1,700);noise('lowpass',420,.7,t,.002,.08,.6*v,.05)};
 const gust=(t,d,v=1)=>noise('bandpass',480,1.5,t,d*.45,d*.55,1.2*v,.3,860);
 noise('bandpass',650,.6,0,.1,DAY-.3,.13,.2);for(let t=0;t<DAY-1;t+=1.9)gust(t,1.9,t>15&&t<22?.6:.28);gust(.3,.8,.9);gust(1.4,.8,1);
 PASS.forEach((t,i)=>light(t,Math.max(.35,1.1-i*.07)));for(let t=7;t<10;t+=.22)step(t,.8);light(8,.3);light(8.6,.3);light(9.2,.3);
 osc('sine',900,10.25,.01,.12,.25,.7,700);osc('sine',760,10.5,.01,.2,.25,.7,560);for(let t=10.8;t<11.6;t+=.2)step(t,1);step(11.8,1.4);light(GIVEN,1.2);for(let t=14.1;t<15.3;t+=.15)step(t,.7);
 for(const t of[15.6,16.15,16.75,17.4,18.1])step(t,1.3);noise('lowpass',700,.6,FALL,.004,.4,1.6,.2,120);noise('lowpass',800,.6,19.45,.004,.5,1.5,.2,120);
 [21.35,22.3,22.45,22.58,22.7,22.8,22.88].forEach(t=>noise('bandpass',1300,.7,t,.02,.12,.8,.2,600));for(let t=RUSH;t<26.5;t+=.085)step(t+rnd('sj',t)*.04,.75);
 light(27,.7);noise('bandpass',900,.6,27.9,.05,.4,.8,.2,500);
 const B=await C.startRendering(),L=B.getChannelData(0),R=B.getChannelData(1);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const G=.89/pk,out=new DataView(new ArrayBuffer(44+L.length*4));
 const w=(o,s)=>[...s].forEach((c,i)=>out.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');out.setUint32(4,36+L.length*4,true);w(8,'WAVEfmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true);out.setUint32(24,SR,true);out.setUint32(28,SR*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,L.length*4,true);
 const fade=i=>Math.min(1,(L.length-i)/(SR*.25));for(let i=0;i<L.length;i++){out.setInt16(44+i*4,L[i]*G*fade(i)*32767,true);out.setInt16(46+i*4,R[i]*G*fade(i)*32767,true)}
 const u=new Uint8Array(out.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
if(!location.search.includes('export')){const t0=performance.now(),f=()=>{renderFrame(((performance.now()-t0)/1000)%DUR);requestAnimationFrame(f)};f()}
