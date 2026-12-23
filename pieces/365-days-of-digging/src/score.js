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
 const ROOT=[30,30,26,25],CH=[[54,57,61],[54,57,61],[50,57,62],[49,53,56]];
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
 // low, sparse riff: F# minor with the flat second and the tritone, nothing above the middle of the keyboard
 const HK2=[[42,5],0,0,0,0,0,[42,2],0,[43,4],0,0,0,[42,3],0,0,0, [42,5],0,0,0,0,0,[45,2],0,[48,4],0,0,0,[47,2],0,[43,2],0,
  [38,5],0,0,0,0,0,[38,2],0,[42,4],0,0,0,[45,3],0,0,0, [37,5],0,0,0,0,0,[43,2],0,[42,4],0,0,0,[41,2],0,[43,2],0];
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

 // cold open: the ceiling comes down, then the hook
 osc('sine',110,.02,.001,.7,1.6,.2,34);noise('lowpass',500,.6,0,.01,1.7,.9,.3,120);riser(.5,1.98,.5);for(let k=0;k<6;k++)kick(.5+k*.25,.7);reese(42,0,.9,1);reese(43,1,.95,1.2);drone(30,0,1.95,1.4);
 groove(2,8.5);groove(8.5,13,{busy:1});
 pulse(13,15,30);drone(30,13,2.2,1.3);reese(42,13,.9,.8);reese(43,14,.9,.9);riser(13.8,15.2,.5);
 osc('sine',110,15.2,.001,1,2,.2,30);noise('lowpass',700,.6,15.2,.005,1.7,1.2,.4,90);
 for(let t=17;t<19.6;t+=.75){osc('sine',62,t,.005,.17,.7,0,40);osc('sine',58,t+.2,.005,.15,.5,0,38)}drone(30,17,2.9,.9);riser(18.8,19.97,.45);
 osc('sine',110,20,.001,.9,2.2,.2,34);noise('highpass',4500,.5,20,.002,1.4,.5,.3);groove(20,24.75,{big:1,busy:1});for(let k=0;k<6;k++)clap(24+k*.125,.5+k*.08);
 // the strike: one hit, then nothing until the water
 iron(25,1.4);osc('triangle',392,25,.001,.7,.4,.6);osc('sine',70,25,.002,.5,.9,.3,34);noise('lowpass',200,.7,25.1,.6,.4,.9,.2,900);riser(25.2,25.98,.5);
 osc('sine',110,26,.001,.9,2.2,.2,34);noise('highpass',2500,.5,26,.01,3,.6,.3);noise('bandpass',900,.5,26,.05,5.5,.35,.2);groove(26,29.5,{big:1,busy:1});
 for(const t of[27.5,28.5])noise('highpass',5000,.5,t,.002,.8,.2,.3);
 [[29.5,30,[42,49,54,57]]].forEach(([t,b,c])=>{kick(t,1);clap(t,.9);bass(b,t,1.6);c.forEach(m=>lead(m,t,1.4,.05));iron(t,1);drone(30,t,1.5,1.3)});
 // effects
 const chink=(t,v=1)=>{noise('bandpass',2400,1.2,t,.001,.05,.5*v,.12);osc('triangle',240,t,.001,.06,.2*v,.15);noise('lowpass',700,.7,t+.02,.002,.12,.5*v,.1)};
 for(let k=2;k<13;k+=.5)chink(k+.25,k<4.5?1:.6);crack(13.5,1);crack(13.5,.6);noise('highpass',3000,.7,13.5,.001,.2,.7,.2);
 for(let k=20.5;k<25;k+=.25)chink(k,.55);
 for(const o of[-15.14,0])for(let i=0;i<18;i++){const t=15.25+i*.055+o;if(t>0&&(o===0||t<1.95))stone(t,.9)}
 for(let i=0;i<4;i++)noise('lowpass',900,.8,14.4+i*.18,.002,.12,.5,.1);
 for(let i=0;i<5;i++)stone(19.35+i*.12,.4);crack(20,1);for(let i=0;i<5;i++)stone(20.05+i*.07,.8);
 const B=await C.startRendering(),L=B.getChannelData(0),R=B.getChannelData(1);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const G=.89/pk,out=new DataView(new ArrayBuffer(44+L.length*4));
 const w=(o,s)=>[...s].forEach((c,i)=>out.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');out.setUint32(4,36+L.length*4,true);w(8,'WAVEfmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true);out.setUint32(24,SR,true);out.setUint32(28,SR*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,L.length*4,true);
 const fade=i=>Math.min(1,(L.length-i)/(SR*.25));for(let i=0;i<L.length;i++){out.setInt16(44+i*4,L[i]*G*fade(i)*32767,true);out.setInt16(46+i*4,R[i]*G*fade(i)*32767,true)}
 const u=new Uint8Array(out.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
if(!location.search.includes('export')){const t0=performance.now(),f=()=>{renderFrame(((performance.now()-t0)/1000)%DUR);requestAnimationFrame(f)};f()}
