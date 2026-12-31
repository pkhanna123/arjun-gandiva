// All sound is made in code with Web Audio: bow, hits, conch, drums, drone
let ac,mg,mu,noiseB,tm=null;export const A={vol:.7,music:true,heat:0};
export function initAudio(){if(ac)return ac.resume();try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}mg=ac.createGain();mg.gain.value=A.vol;mg.connect(ac.destination);mu=ac.createGain();mu.gain.value=A.music?.5:0;mu.connect(mg);noiseB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;drone();nextBeat=ac.currentTime+.2;tm=setInterval(beat,120)}
export const setVol=v=>{A.vol=v;if(mg)mg.gain.value=v};export const setMusic=b=>{A.music=b;if(mu)mu.gain.value=b?.5:0};
function tone(f,t,d,type='sine',v=.3,f2,out=mg,att=.008){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.03)}
function nz(t,d,v,f,q=1,type='bandpass',f2,out=mg){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random());s.stop(t+d+.02)}
function drone(){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.Q.value=2;const g=ac.createGain();g.gain.value=.05;f.connect(g).connect(mu);for(const [fr,dt] of [[73.4,0],[73.4,5],[110,-3],[146.8,2],[220.2,0]]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=fr;o.detune.value=dt;o.connect(f);o.start()}const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.11;lg.gain.value=160;l.connect(lg).connect(f.frequency);l.start()}
let nextBeat=0,bi=0;const PAT=[1,0,0,.5,0,.5,1,0,.7,0,0,.5,1,0,.6,.6];
function beat(){if(!ac)return;while(nextBeat<ac.currentTime+.3){const h=A.heat,t=nextBeat,s=PAT[bi%16];if(h>.05&&s){tone(82,t,.32,'sine',.5*s*h,40,mu);nz(t,.07,.22*s*h,160,1,'lowpass',undefined,mu)}if(h>.5&&bi%2==1)nz(t,.04,.07*h,3200,2,'bandpass',undefined,mu);if(h>.75&&bi%16==0)tone(146.8,t,1.6,'sawtooth',.05,undefined,mu,.3);bi++;nextBeat+=h>.6?.17:.22}}
export function sfx(n,vol=1,p=0){if(!ac)return;const t=ac.currentTime,V=vol;
 ({twang(){tone(190+p*60,t,.22,'triangle',.32*V,90);tone(380,t,.08,'square',.07*V,200);nz(t,.05,.2*V,2600,1)},
  draw(){tone(70,t,.3,'sawtooth',.035*V,120)},
  whoosh(){nz(t,.25,.13*V,900,1.5,'bandpass',2600)},
  thunk(){tone(140,t,.12,'sine',.4*V,55);nz(t,.05,.3*V,700,1,'lowpass')},
  head(){tone(880,t,.12,'triangle',.22*V,440);tone(140,t,.14,'sine',.4*V,55);tone(1320,t+.05,.2,'sine',.12*V)},
  tink(){tone(2300,t,.18,'triangle',.14*V,1800);tone(3350,t,.12,'sine',.09*V);nz(t,.03,.16*V,5000,2)},
  ground(){nz(t,.06,.14*V,500,1,'lowpass');tone(200,t,.05,'triangle',.08*V,120)},
  hurt(){tone(170,t,.25,'sawtooth',.22*V,70);nz(t,.1,.25*V,400,1,'lowpass')},
  pick(){tone(620,t,.07,'triangle',.14*V,900);tone(930,t+.05,.09,'triangle',.11*V,1250)},
  step(){nz(t,.05,.05*V,300+Math.random()*200,1,'lowpass')},
  dodge(){nz(t,.22,.16*V,500,1,'bandpass',1800)},
  swing(){nz(t,.16,.2*V,1200,2,'bandpass',400)},
  boom(){tone(90,t,.9,'sine',.7*V,28);nz(t,.7,.6*V,900,.7,'lowpass',90);nz(t,.12,.4*V,3000,1)},
  fire(){nz(t,.5,.3*V,500,1,'bandpass',2400);tone(240,t,.4,'sawtooth',.1*V,90)},
  wind(){nz(t,.8,.32*V,300,3,'bandpass',2200)},
  astra(){for(let i=0;i<5;i++)tone([293,440,587,880,1174][i],t+i*.05,.7,'sine',.11*V)},
  conch(){for(const [f,v] of [[233,.26],[466,.12],[699,.05]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t);o.frequency.linearRampToValueAtTime(f,t+.5);o.frequency.setValueAtTime(f,t+1.9);o.frequency.linearRampToValueAtTime(f*1.12,t+2.3);const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=900;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*V,t+.35);g.gain.setValueAtTime(v*V,t+2.1);g.gain.exponentialRampToValueAtTime(.001,t+2.7);o.connect(b).connect(g).connect(mg);o.start(t);o.stop(t+2.8)}},
  drum(){tone(95,t,.4,'sine',.6*V,42);nz(t,.08,.3*V,200,1,'lowpass')},
  win(){[293,370,440,587,740,880].forEach((f,i)=>tone(f,t+i*.13,.6,'triangle',.18*V))},
  fail(){[330,277,233,196].forEach((f,i)=>tone(f,t+i*.22,.6,'sawtooth',.1*V))},
  ui(){tone(520,t,.06,'triangle',.1*V,700)},
  level(){[440,554,659,880].forEach((f,i)=>tone(f,t+i*.08,.4,'sine',.16*V))},
  roar(){tone(95,t,.8,'sawtooth',.3*V,50);nz(t,.8,.3*V,300,2,'bandpass',120)},
  tele(){nz(t,.4,.2*V,2400,3,'bandpass',300)}})[n]?.()}
