// ---------- score (synthesized) ----------
window.renderAudioWav=async()=>{const SR=48000,C=new OfflineAudioContext(2,DUR*SR,SR),M=C.createGain();
 const comp=C.createDynamicsCompressor();comp.threshold.value=-9;comp.ratio.value=6;comp.attack.value=.002;comp.release.value=.15;M.connect(comp);comp.connect(C.destination);
 const nb=C.createBuffer(1,SR*4,SR),nd=nb.getChannelData(0);for(let i=0,h=1234567;i<nd.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;nd[i]=h/2147483648-1}
 const ir=C.createBuffer(2,SR*2.2,SR);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0,h=99+c*7;i<q.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;q[i]=(h/2147483648-1)*Math.pow(1-i/q.length,3)}}
 const rv=C.createConvolver();rv.buffer=ir;const rg=C.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(M);
 const env=(at,a,d,v,wet=0)=>{const e=C.createGain();e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(v,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);e.connect(M);if(wet){const w=C.createGain();w.gain.value=wet;e.connect(w);w.connect(rv)}return e};
 const osc=(ty,f,at,a,d,v,wet,f2)=>{const o=C.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+a+d);o.connect(env(at,a,d,v,wet));o.start(at);o.stop(at+a+d+.05)};
 const noise=(ft,f,q,at,a,d,v,wet,f2)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const b=C.createBiquadFilter();b.type=ft;b.frequency.setValueAtTime(f,at);if(f2)b.frequency.exponentialRampToValueAtTime(f2,at+a+d);b.Q.value=q;s.connect(b);b.connect(env(at,a,d,v,wet));s.start(at,(at*.37)%3);s.stop(at+a+d+.05)};
 const n=m=>440*Math.pow(2,(m-69)/12);
 const wood=(t,v=1)=>{noise('bandpass',1500,1.5,t,.001,.06,.9*v,.1);osc('triangle',260,t,.001,.09,.5*v,.1,150)};
 const stone=(t,v=1)=>{osc('sine',95,t,.002,.35,.7*v,.15,42);noise('lowpass',900,.7,t,.002,.16,.8*v,.2)};
 const tap=(t,v=1)=>{osc('triangle',1250,t,.001,.09,.2*v,.35);osc('sine',2110,t,.001,.12,.1*v,.35);noise('highpass',3000,.7,t,.001,.03,.2*v)};
 const crack=(t,v=1)=>{for(let i=0;i<4;i++)noise('bandpass',900+i*700,1,t+i*.022,.001,.08,.7*v,.2);osc('sawtooth',180,t,.001,.12,.25*v,.1,60)};
 const thunder=(t,v=1)=>{noise('highpass',1200,.5,t,.001,.18,.9*v,.5);noise('lowpass',420,.6,t+.02,.02,2,1.3*v,.4,70);osc('sine',62,t,.005,1.1,.9*v,0,28)};
 const pluck=(m,t,v,d=.5)=>{osc('triangle',n(m),t,.004,d,v,.4);osc('sine',n(m+12),t,.004,d*.5,v*.35,.4)};
 const pad=(ms,t,d,v)=>ms.forEach((m,i)=>{for(const k of[-4,4]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.value=n(m);o.detune.value=k;f.type='lowpass';f.frequency.value=750;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(.5,d*.3));e.gain.setValueAtTime(v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(M);const w=C.createGain();w.gain.value=.4;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d)}});
 // music: tense A-minor pulse, silence, warm resolve in C
 const prog=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]];
 for(let b=0;b<30.5;b++){const t=b*.5;if(t>=15.2)break;const c=prog[Math.floor(t/2)%4],I=t>8.5?1.25:1;if(t>=6&&t<8.4){if(b%2===0)osc('sine',55,t,.01,.3,.35);continue}
   osc('sine',n(c[0]-24),t,.004,.34,.5*I);if(t>.4)[0,.25].forEach((q,k)=>pluck(c[(b*2+k)%3]+(t>8.5?12:0),t+q,.13*I,.22));if(t>8.5){noise('highpass',7000,.7,t+.25,.001,.05,.16)}}
 for(let i=0;i<7;i++)if(i!==3)pad(prog[i%4],i*2,2.1,.028);
 // silence with heartbeat 15.6 -> 17.5
 for(const t of[16,16.22,16.8,17.02])osc('sine',58,t,.005,.18,.4,0,40);
 noise('bandpass',500,2,15.5,.8,1,.14,.2,1800);
 // catch: the loudest moment
 osc('sine',110,CATCH,.001,.9,2.2,.2,36);noise('lowpass',2600,.6,CATCH,.001,.3,2,.4);[48,55,60,64,67].forEach(m=>{osc('sawtooth',n(m),CATCH,.003,.6,.26,.5)});
 // the slip: everything stops, a falling tone, one deep boom out of the fog
 osc('sine',700,SLIP,.02,1.3,.16,.5,70);osc('sine',70,SLIP+1.35,.004,1.6,1.1,.5,26);noise('lowpass',300,.6,SLIP+1.35,.005,1.1,.8,.5,60);
 noise('highpass',2500,.4,19,2,4.5,.05,0);noise('highpass',2500,.4,24,1,15,.035,0);
 [[20.6,69],[21.3,64],[22,60],[22.7,57]].forEach(([t,m])=>pluck(m,t,.13,1.4));
 [[23,[45,52,57]],[25,[41,48,57]],[27,[43,50,59]],[29,[45,52,60]],[31,[41,48,57]]].forEach(([t,c])=>pad(c,t,2.2,.04));pad([45,52,57,64],33,4.9,.04);
 for(let b=0;b<12;b++){const t=23.5+b*.5,c=t<25?[57,60,64]:t<27?[53,57,60]:[55,59,62];osc('sine',n(c[0]-24),t,.004,.34,.5);pluck(c[b%3],t+.25,.1,.4);if(t>25)pluck(c[(b+1)%3]+12,t,.08,.5)}
 [[29.5,64],[30.25,60],[31,57]].forEach(([t,m])=>pluck(m,t,.12,1.6));
 for(const t of[33,34,35.4]){osc('sine',n(33),t,.004,1.1,.6,.3);pluck(t<34?57:64,t,.13,1.8)}
 // effects
 PT.forEach(t=>wood(t));wood(8.23,1.1);ST.forEach((t,i)=>{stone(t,i>4?.8:1);if(i<5){tap(t+.4);tap(t+.75)}});
 for(let i=0;i<5;i++){const t=4.4+i*.27;osc('square',430-i*22,t,.01,.1,.07,.1,300-i*14)}
 crack(6.03,1.1);osc('sine',900,6.1,.01,.35,.12,.1,220);
 noise('bandpass',420,.8,9.6,3.2,3,.35,.1,800);noise('bandpass',900,.7,12,1,3,.32,.1,500);
 thunder(13,.95);thunder(14.3,.55);thunder(15.1,.5);thunder(26.4,.12);
 for(let i=13;i>=2;i--)crack(PB(i),i>=8?.6:.16);for(let k=0;k<8;k++)noise('lowpass',500,.7,RUN0+k*.15*1.0+.05,.001,.05,.5);
 crack(32.9,.5);crack(33.15,.5);osc('square',90,33.45,.002,.12,.08,.2);noise('bandpass',900,.8,12.4,.4,.15,.25,0,2400);
 const B=await C.startRendering(),L=B.getChannelData(0),R=B.getChannelData(1);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const G=.89/pk,out=new DataView(new ArrayBuffer(44+L.length*4));
 const w=(o,s)=>[...s].forEach((c,i)=>out.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');out.setUint32(4,36+L.length*4,true);w(8,'WAVEfmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true);out.setUint32(24,SR,true);out.setUint32(28,SR*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,L.length*4,true);
 const fade=i=>Math.min(1,(L.length-i)/(SR*.25));for(let i=0;i<L.length;i++){out.setInt16(44+i*4,L[i]*G*fade(i)*32767,true);out.setInt16(46+i*4,R[i]*G*fade(i)*32767,true)}
 const u=new Uint8Array(out.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
if(!location.search.includes('export')){const t0=performance.now(),f=()=>{renderFrame(((performance.now()-t0)/1000)%DUR);requestAnimationFrame(f)};f()}
