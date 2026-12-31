// People to talk to, the six trials, the endless Chakravyuh, and roaming patrols
import * as THREE from 'three';
import {Char} from './chars.js';
import {SITES} from './world.js';
import {R,clamp,lerp,angd} from './tex.js';
import {TALK,ASTRAS} from './content.js';

export function initQuests(G){
 const {scene,W,FX,P,S,sfx}=G,C=G.C,D=()=>G.D(),say=(n,t)=>G.toast(n+': '+t,6.5),Y=(x,z)=>W.floor(x,z);
 const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}),mesh=(g,m,x=0,y=0,z=0)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);k.castShadow=true;return k};
 // ---------- people
 const npcs=[];function npc(look,x,z,yaw,kits=[],s=1.45){const ch=new Char({...G.look(look),scale:s});ch.g.position.set(x,Y(x,z),z);ch.g.rotation.y=yaw;scene.add(ch.g);kits.forEach(k=>G.kit(ch,k));const n={ch,x,z,yaw};npcs.push(n);return n}
 const cp=SITES.camp,kr=npc('krishna',W.rath.x-3.4,W.rath.z+3,2.4,['crown']);{const f=mesh(new THREE.ConeGeometry(.03,.2,6),new THREE.MeshStandardMaterial({color:0x1fa37a,emissive:0x0a3f6a}),.03,.36,-.02);f.rotation.z=-.25;kr.ch.b[2].add(f)}
 const st=W.guru.stand,dr=npc('drona',st.x-3,st.z+1.2,2.2,['quiver']),sp=W.yantra.spot,du=npc('king',sp.x+2.6,sp.z+1.6,-2.4,['crown']);
 for(let i=0;i<6;i++){const a=.9+i*1.05+(i>2?.6:0);npc('king',W.yantra.x+Math.sin(a)*10.4,W.yantra.z+Math.cos(a)*10.4,a+Math.PI,['crown'],1.4+R(.1))}
 // conch stand at the south of Kurukshetra
 const cz={x:0,z:26};{const y=Y(cz.x,cz.z),g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(1,1.1,1),M(0xb9a688),0,.55,0),mesh(new THREE.SphereGeometry(.22,12,8).scale(1,.8,1.6),M(0xfff6e0,{roughness:.3,emissive:0x554a30}),0,1.3,0));g.position.set(cz.x,y,cz.z);scene.add(g);W.cols.push({x:cz.x,z:cz.z,r:.8,top:y+1.5})}
 // ---------- what E does, place by place
 const lockT=n=>'Locked. '+TALK.hint[Math.min(S.done,6)],can=n=>S.open||(S.met&&S.done>=n-1);
 const SPs=[
  {x:kr.x,z:kr.z,r:3.2,label:()=>T?null:'Talk to Krishna',fn(){if(!S.met)G.talk(TALK.intro,()=>{S.met=1;G.save();mark()});else G.talk(['Krishna',TALK.hint[Math.min(S.done,6)]])}},
  {x:W.shrine.x,z:W.shrine.z,r:3.8,label:()=>T?null:'Sit by the sacred fire (rest, skills)',fn(){const s=G.stats();P.hp=s.hp;P.tej=100;P.st=s.st;G.openSkills()}},
  ...W.racks.map(r=>({x:r.x,z:r.z,r:2.6,label:()=>T&&T.n!=1?null:P.arrows<G.stats().ar?'Fill the quiver':null,fn(){P.arrows=G.stats().ar;sfx('pick');G.toast('Quiver full: '+P.arrows+' arrows')}})),
  {x:dr.x,z:dr.z,r:3.2,label:()=>T?null:can(1)?(S.done>=1?'Take Drona’s test again':'Ask Drona for his test'):'Drona is waiting. Speak to Krishna first',fn(){if(!can(1))return G.toast('Speak to Krishna at the camp first');G.card('Drona',TALK.drona1[1],[{t:'The tree, the bird, the sky, my brothers',f:()=>G.talk(TALK.dronaWrong)},{t:'Only the eye of the bird',f:()=>G.talk(TALK.dronaRight,t1)},{t:'The bird and the branch it sits on',f:()=>G.talk(TALK.dronaWrong)}])}},
  {x:sp.x,z:sp.z,r:3,label:()=>T?(T.n==2?'Step away from the pool':null):can(2)?'Look into the oil (fish trial)':'Locked: pass Drona’s test first',fn(){if(T&&T.n==2)return leaveMirror();if(!can(2))return G.toast(lockT());G.talk(TALK.drupada,t2)}},
  {x:W.agni.x,z:W.agni.z,r:5.5,label:()=>T?null:can(3)?'Offer to guard the altar of Agni':'Locked: win the Swayamvar first',fn(){if(!can(3))return G.toast(lockT());G.talk(TALK.agni,t3)}},
  {x:W.shiva.x,z:W.shiva.z,r:4.6,label:()=>T?(T.n==4&&T.ph==3?'Hold E to bow before the linga':null):can(4)?'Pray to Mahadeva':'Locked: guard the Khandava altar first',fn(){if(T)return;if(!can(4))return G.toast(lockT());G.talk(TALK.shiva,()=>G.talk(TALK.kirata1,t4))}},
  {x:cz.x,z:cz.z,r:3.4,label:()=>T?null:can(5)?'Blow the war conch':'Locked: earn the Pashupatastra first',fn(){if(!can(5))return G.toast(lockT());const b=[{t:'Day 14: Jayadratha before sunset',f:()=>G.talk(TALK.jaya,t5)}];if(can(6))b.push({t:'Day 17: the duel with Karna',f:()=>G.talk(TALK.karna,t6)});b.push({t:'Not now'});G.card('The war conch','Which day of the war will you fight?',b)}},
  {x:W.arena.x,z:W.arena.z,r:4.6,label:()=>T?null:'Enter the Chakravyuh (endless fight). Best: wave '+S.best,fn:t7}];
 G.SP.push(...SPs);
 const marks=[kr,st,sp,W.agni,W.shiva,cz,cz,W.arena];function mark(){G.mark=T?T.mark||null:!S.met?kr:marks[Math.min(S.done,6)+1]}
 // ---------- trial frame
 let T=null;const grp=()=>{const g=new THREE.Group();scene.add(g);return g};
 function begin(n,name,o){C.reset();T=G.trial={n,name,t:0,ph:0,foes:[],sx:P.x,sz:P.z,syaw:P.yaw,...o};G.picks.forEach(p=>scene.remove(p.m));G.picks.length=0;mark();sfx('conch');G.toast(name,3.5);for(const p of PAT)p.list=[]}
 const live=()=>T.foes.filter(e=>e.alive).length,add=(type,x,z,o={})=>{const e=C.spawn(type,clamp(x,-430,430),clamp(z,-430,430),{aware:true,...o});T.foes.push(e);return e};
 const REW=['','Agneyastra earned (press 2). +1 skill point','Vayavyastra earned (press 3). +1 skill point','Aindrastra earned (press 4). Quiver +10. +1 skill point','Pashupatastra earned (press 5). +1 skill point','Your word is kept. +1 skill point','Dharma stands. +1 skill point'];
 function finish(win,msg){const t=T;if(!t)return;T=G.trial=null;t.g&&scene.remove(t.g);t.cleanup&&t.cleanup();G.obj(null);G.boss(null);G.warn(null);G.wind=0;G.targets.length=0;C.reset();W.setTime(.9);if(P.mirror)mirror(false);pray=0;
  if(t.n==7){S.best=Math.max(S.best,t.wave-1);G.save();mark();return}
  if(win){sfx('win');const first=S.done<t.n;if(first){S.done=t.n;S.sp++}G.addXp(Math.round(t.xp*(first?1:.3)));P.hp=G.stats().hp;G.save();mark();G.talk(t.winTalk,()=>{G.toast(first?REW[t.n]:'Trial passed again',5);if(t.n==6)G.end('धर्म की जय · Dharma stands','You walked free, picked up every arrow, and passed all six trials on '+D().name+'. The Chakravyuh pillar on Kurukshetra waits if you want more.','Walk on')})}
  else{sfx('fail');G.end('The trial is lost',msg+' Rest, pick up your arrows, and ask again.','Rise again',()=>{G.respawn(t.sx,t.sz,t.syaw);mark()})}}
 const timeTxt=s=>{s=Math.max(0,Math.ceil(s));return (s/60|0)+':'+String(s%60).padStart(2,'0')};
 // ---------- 1. Drona: the eye of the bird
 function t1(){const y0=Y(st.x,st.z),g=grp(),eyeR=.07*D().eye,wood=M(0x8a5a2a),tx=st.x-5,tz=st.z-30,ty=Y(tx,tz)+1.6,bx=st.x+3,bz=st.z-42,by=Y(bx,bz)+6.2;
  const disc=(r,t,c)=>mesh(new THREE.CylinderGeometry(r,r,t,24).rotateX(Math.PI/2),M(c),tx,ty,tz);g.add(disc(.72,.2,0xd9c38a),disc(.5,.24,0xc8402c),disc(.3,.28,0xf1ead6),disc(.1*D().eye,.34,0xf6d35b),mesh(new THREE.CylinderGeometry(.05,.05,1.7,6),wood,tx,ty-.85,tz-.15));
  const bird=new THREE.Group();bird.add(mesh(new THREE.SphereGeometry(.28,14,10).scale(1.9,1,1),wood),mesh(new THREE.SphereGeometry(.2,12,8),wood,.5,.22,0),mesh(new THREE.ConeGeometry(.07,.3,6).rotateZ(-Math.PI/2),M(0xe0a93a),.8,.2,0),mesh(new THREE.BoxGeometry(.5,.05,.3),wood,-.65,.08,0),mesh(new THREE.SphereGeometry(.085,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,2.2,2)}),.52,.27,.16),mesh(new THREE.SphereGeometry(.04,8,6),new THREE.MeshBasicMaterial({color:0x050505}),.52,.27,.235));bird.position.set(bx,by,bz);g.add(bird);
  const post=mesh(new THREE.CylinderGeometry(.06,.09,6,6),wood,bx,by-3.28,bz);g.add(post);const frame=new THREE.Group();frame.add(mesh(new THREE.CylinderGeometry(.07,.1,9,6),wood,-3.5,-2,0),mesh(new THREE.CylinderGeometry(.07,.1,9,6),wood,3.5,-2,0),mesh(new THREE.BoxGeometry(7.2,.14,.14),wood,0,2.5,0));const rope=mesh(new THREE.CylinderGeometry(.012,.012,2.2,4),M(0xe8dcc0),0,1.4,0);frame.add(rope);frame.position.set(bx,by,bz);frame.visible=false;g.add(frame);
  const eye={p:new THREE.Vector3(),r:eyeR,hit(a,hp){if(T.ph==1){next();return'stick'}if(T.ph==2){T.ph=3;G.later(.6,()=>finish(true));return'stick'}return'pass'}},body={p:new THREE.Vector3(),r:.42,hit(){if(T.ph<1)return'pass';G.pop('You hit the bird. See only the eye.',body.p.x,body.p.y+1,body.p.z,'bad');sfx('thunk');return'stick'}};
  const straw={p:new THREE.Vector3(tx,ty,tz),r:.74,hit(a,hp){const d=Math.hypot(hp.x-tx,hp.y-ty);if(T.ph==0&&d<.1*D().eye+.02){next();return'stick'}G.pop(d<.3?'Close. The gold centre only.':'Wide of the centre',tx,ty+1,tz,'bad');sfx('thunk');return'stick'}};
  function next(){T.ph++;sfx('head');G.hitm(true);FX.spark(eye.p.x,eye.p.y,eye.p.z,20,4,3,1,4);G.toast(['','The straw mark is struck. Now the eye of the bird, 42 metres.','The eye! Now it swings, and the wind is up.'][T.ph]||'',4);if(T.ph==2){post.visible=false;frame.visible=true;G.wind=(R()<.5?-1:1)*[1.6,2.6,3.6][S.diff]}}
  begin(1,'Trial 1 · The Eye of the Bird',{g,xp:150,winTalk:TALK.dronaWin,shots:[20,15,11][S.diff],limit:190*D().time,mark:{x:bx,z:bz},
   update(dt){const sw=T.ph>=2?Math.sin(T.t*1.9)*1.35:0;bird.position.set(bx+sw,by-(T.ph>=2?.25:0)-Math.abs(sw)*.12,bz);rope.position.x=sw;eye.p.set(bird.position.x+.52,bird.position.y+.27,bz+.17);body.p.copy(bird.position);
    const d=Math.hypot(P.x-st.x,P.z-st.z);if(d>2.4){P.x=st.x+(P.x-st.x)/d*2.4;P.z=st.z+(P.z-st.z)/d*2.4}
    G.obj(T.name,['Hit the gold centre of the straw mark (30 m).','Hit the eye of the wooden bird (42 m). Arrows drop: aim above.','The bird swings and the wind pushes your arrow. Hit the eye.','Done'][T.ph]+'  Shots left: '+T.shots+'.  Q = focus',1-T.t/T.limit,timeTxt(T.limit-T.t));
    if(T.t>T.limit)finish(false,'Time ran out.');else if(T.shots<=0&&T.t>T.last+3.2&&T.ph<3)finish(false,'No shots left.')},
   onShot(){T.shots--;T.last=T.t}});
  G.targets.push(eye,body,straw);P.arrows=Math.max(P.arrows,T.shots);T.sx=st.x;T.sz=st.z+4;T.syaw=Math.PI;P.yaw=Math.PI}
 // ---------- 2. Swayamvar: the fish, seen only in the oil
 function mirror(on){P.mirror=on;P.lock=on;document.body.classList.toggle('mirror',on);if(on){P.x=sp.x;P.z=sp.z;P.y=Y(sp.x,sp.z);P.vx=P.vz=0;P.yaw=Math.atan2(W.yantra.x-sp.x,W.yantra.z-sp.z);P.pitch=1.02}else P.pitch=0}
 function leaveMirror(){if(T&&T.n==2)finish(false,'You stepped away from the pool.')}
 function t2(){const y=W.yantra,k=S.diff;y.ws=[.6,.9,1.15][k];y.fs=[-.9,-1.25,-1.6][k];
  begin(2,'Trial 2 · The Fish in the Oil',{xp:220,winTalk:TALK.drupadaWin,shots:5,limit:170*D().time,last:0,cleanup(){y.ws=.9;y.fs=-1.25;npcs.forEach(n=>{if(n.ch.pose=='cheer')n.ch.pose='idle'})},
   update(){G.obj(T.name,'You see the reflection: up is down. Shoot through the wheel into the eye of the fish.  Arrows left: '+T.shots+'.  Q = focus',1-T.t/T.limit,timeTxt(T.limit-T.t));if(T.t>T.limit)finish(false,'Time ran out.');else if(T.shots<=0&&T.t>T.last+3.5&&!T.won)finish(false,'All five arrows are spent.')},
   onShot(){T.shots--;T.last=T.t}});
  G.targets.push({p:y.eye,r:[.17,.13,.1][k],hit(){if(T.won)return'gone';T.won=1;sfx('head');G.hitm(true);FX.spark(y.eye.x,y.eye.y,y.eye.z,40,5,4,1,6);FX.boom(y.eye.x,y.eye.y,y.eye.z,2,5,4,1.5);npcs.forEach(n=>{if(n!==kr&&n!==dr)n.ch.pose='cheer'});G.later(1.4,()=>finish(true));return'gone'}},{p:y.fish.position,r:.4,hit(){G.pop('The fish, but not its eye',y.fish.position.x,y.yf+.8,y.fish.position.z,'bad');sfx('tink');return'gone'}});
  mirror(true);P.arrows=Math.max(P.arrows,5);T.sx=sp.x;T.sz=sp.z+3;G.QS.onWheel=()=>G.toast('The wheel turned your arrow away',1.6)}
 // ---------- 3. Khandava: guard the altar, wave after wave
 const ringAt=(c,r0,r1)=>{const a=R(6.283),r=R(r0,r1);return[c.x+Math.sin(a)*r,c.z+Math.cos(a)*r]};
 function t3(){const k=S.diff,WV=[[['sword',3+k],['archer',1+k]],[['rak',1+(k>0)],['archer',2+k]],[['rak',2+(k>0)],['sword',2+k],['archer',2],['brute',k>0?1:0]]];if(k==2)WV.push([['rak',4],['brute',2],['archer',3]]);
  begin(3,'Trial 3 · The Altar in Khandava',{xp:300,winTalk:TALK.agniWin,wave:0,rest:2,mark:W.agni,
   update(dt){const n=live();if(n==0){T.rest-=dt;if(T.rest<=0){if(T.wave>=WV.length)return finish(true);for(const [type,c] of WV[T.wave])for(let i=0;i<c;i++){const [x,z]=ringAt(W.agni,34,48);add(type,x,z)}T.wave++;T.rest=6;sfx('drum');G.toast('Wave '+T.wave+' of '+WV.length,2.5)}}
    G.obj(T.name,n?'Wave '+T.wave+' of '+WV.length+'. Foes left: '+n+'. Pick up your arrows.':T.wave<WV.length?'They are coming. Gather your arrows now!':'The forest is still.',T.wave/WV.length);if(Math.hypot(P.x-W.agni.x,P.z-W.agni.z)>125)finish(false,'You left the altar unguarded.')}});T.sx=W.agni.x+8;T.sz=W.agni.z+8}
 // ---------- 4. Indrakila: the hunter who cannot be beaten by arrows
 let pray=0;
 function t4(){const c=W.shiva,e0={x:c.x-16,z:c.z+14};
  begin(4,'Trial 4 · The Kirata',{xp:450,winTalk:TALK.shivaWin,mark:null,cleanup(){},
   update(dt){const e=T.boss;G.boss(T.ph==3?'Kirata':'Kirata, the hunter',e.hp/e.max);
    if(T.ph==0&&e.hp<e.max*.6){T.ph=2;say('Kirata',TALK.kirata2[1]);sfx('roar');P.arrows=0;C.clearArrows();e.ranged=false;e.T2=1;e.ch.pose='idle';FX.smoke(e.x,e.y+1,e.z,20,2,.5)}
    if(T.ph==2&&e.hp<=e.max*.25+1){T.ph=3;T.mark=c;mark();say('Krishna',TALK.kirata3[1]);sfx('astra')}
    if(T.ph==3){const near=Math.hypot(P.x-c.x,P.z-c.z)<4.6&&!P.dead;pray=near&&G.keys.KeyE?pray+dt:Math.max(0,pray-dt*.5);if(near&&G.keys.KeyE){P.lockPray=1;if(R()<dt*20)FX.glow(c.x+R(-1,1),Y(c.x,c.z)+R(1,3),c.z+R(-1,1),1.5,2.5,5,.3,.6)}
     G.obj(T.name,'No arrow can win. Go to the linga and hold E to bow your head.',pray/3);if(pray>=3){e.alive=false;e.ch.pose='cheer';e.dieT=6;FX.boom(e.x,e.y+1,e.z,5,1.5,3,6);FX.ring(c.x,Y(c.x,c.z)+.5,c.z,10,2,3,6,80);return finish(true)}}
    else G.obj(T.name,T.ph==0?'Fight the hunter. He is quick: dodge with C.':'Your arrows are gone. Strike with the bow (F) and dodge (C).',null);
    if(Math.hypot(P.x-c.x,P.z-c.z)>70)finish(false,'You left the peak.')}});
  T.boss=add('kirata',e0.x,e0.z,{bursts:2,drawT:.75,immortal:.25,strikeK:3.2,
   hitMod:(e,a,d)=>{if(T&&T.ph>=2&&a.kind!==undefined&&!a.melee){G.pop('No effect',e.bx,e.by+2.4,e.bz,'bad');return d*.03}return d},
   ai(e,dt,dist,ux,uz){if(!e.T2)return false;const Dk=D(),fast=T.ph==3?1.25:1;e.ch.pose='idle';let mx=0,mz=0;
    if(e.st=='wind'){e.t-=dt;if(e.t<=0){if(dist<2.9)G.hurt(21*Dk.dmg,ux,uz,7);sfx('swing');e.st='cool';e.t=.95*Dk.react/fast}}else if(e.st=='cool'){e.t-=dt;if(e.t<=0)e.st='chase';mx=-uz*e.strafe*.5;mz=ux*e.strafe*.5}else if(dist<2.3){e.st='wind';e.t=.42*Dk.react;e.ch.play('slash');FX.glow(e.x+ux*.5,e.y+1.7,e.z+uz*.5,4,.6,.3,.5,.3)}else{mx=ux;mz=uz}
    e.x+=(mx*e.T.spd*fast+e.kx)*dt;e.z+=(mz*e.T.spd*fast+e.kz)*dt;e.kx*=1-Math.min(1,dt*5);e.kz*=1-Math.min(1,dt*5);e.y=Y(e.x,e.z);e.bx=e.x;e.by=e.y;e.bz=e.z;e.yaw+=angd(e.yaw,Math.atan2(ux,uz))*Math.min(1,dt*9);e.ch.sp=Math.hypot(mx,mz)*e.T.spd;return true}});
  G.kit(T.boss.ch,'hide');T.sx=c.x+6;T.sz=c.z+8}
 // ---------- 5. Jayadratha before the sun sets
 function t5(){const k=S.diff,f=[.65,.85,1][k],row=(type,n,z,w,o)=>{n=Math.max(1,Math.round(n*f));for(let i=0;i<n;i++)add(type,(n>1?(i/(n-1)-.5):0)*w+R(-3,3),z+R(-4,4),{aware:false,sight:52,yaw:0,...o})};
  begin(5,'Trial 5 · Before the Sun Sets',{xp:600,winTalk:TALK.jayaWin,limit:250*D().time,
   update(dt){const e=T.boss;W.setTime(lerp(.2,2,T.t/T.limit));G.boss('Jayadratha',e.hp/e.max);const left=T.limit-T.t;G.obj(T.name,'Break through three lines. Jayadratha stands in the far north. '+Math.round(Math.hypot(P.x-e.x,P.z-e.z))+' m',left/T.limit,'☀ '+timeTxt(left));
    if(!e.alive)return finish(true);if(left<=0)return finish(false,'The sun has set, and Jayadratha lives.');if(left<45&&!T.w1){T.w1=1;say('Krishna','The sun touches the hills, Partha. Run!')}}});
  P.x=0;P.z=18;P.y=Y(0,18);P.yaw=Math.PI;P.arrows=G.stats().ar;T.sx=0;T.sz=30;
  row('sword',7,-52,86);row('archer',3,-64,60);row('brute',3,-122,70);row('archer',4,-134,84);row('rath',2,-112,120,{sight:75});row('sword',5,-204,60);row('brute',2,-214,30);row('archer',3,-222,70);
  T.boss=add('jaya',0,-266,{aware:false,sight:30,yaw:0,ai(e,dt,dist){if(dist>11){e.ch.sp=0;e.ch.pose='guard';e.yaw+=angd(e.yaw,Math.atan2(P.x-e.x,P.z-e.z))*Math.min(1,dt*4);return true}return false}});add('brute',-5,-262,{aware:false,sight:34});add('brute',5,-262,{aware:false,sight:34});T.mark=T.boss;mark();W.setTime(.2)}
 // ---------- 6. Karna
 function t6(){const k=S.diff,cx=0,cz0=-150;
  begin(6,'Trial 6 · Karna',{xp:1200,winTalk:TALK.karnaWin,naga:9,rain:5,
   cleanup(){T6w&&scene.remove(T6w)},
   update(dt){const e=T.boss;G.boss('Karna, son of Surya',e.hp/e.max);if(!e.alive)return finish(true);const fr=e.hp/e.max;
    if(T.ph==0&&fr<.55){T.ph=1;say('Karna','Then let the sky itself fight for me.');sfx('roar');for(const [t,n] of [['archer',2],['brute',1],['sword',k]])for(let i=0;i<n;i++){const [x,z]=ringAt(e,10,18);add(t,x,z)}}
    if(T.ph==1&&fr<.22){T.ph=2;say('Krishna',TALK.karna3[1]);sfx('drum');e.stuck=1;e.ch.pose='floor';T6w=mesh(new THREE.TorusGeometry(.9,.09,8,20),M(0x4a2e18),e.x+1.2,e.y+.45,e.z);T6w.rotation.set(.5,.4,1.2);scene.add(T6w);FX.dust(e.x,e.y,e.z,20,2)}
    T.naga-=dt;if(T.naga<=0&&T.ph<2){T.naga=[17,13,10][k];G.warn('NAGASTRA!  Dodge with C');sfx('roar');say('Krishna','Move, Partha!');T.nt=1.25*D().react}
    if(T.nt>0){T.nt-=dt;if(R()<dt*30)FX.glow(e.bx+R(-.4,.4),e.by+1.6+R(.5),e.bz+R(-.4,.4),.4,4,.8,.4,.4);if(T.nt<=0){C.foeShoot(e,{home:3.4,v:44,dmg:46,col:[.5,5,1],err:0});G.later(1.6,()=>G.warn(null))}}
    if(T.ph>=1){T.rain-=dt;if(T.rain<=0){T.rain=[9,6.5,5][k];for(let i=0;i<3+k;i++)C.strike(P.x+P.vx*1.2+(i?R(-9,9):0),P.z+P.vz*1.2+(i?R(-9,9):0),1.7,4.2,30)}}
    G.obj(T.name,['Karna shoots in bursts. Keep moving, pick arrows, strike when he draws.','Red rings on the ground: arrows will rain there. Leave them!','His wheel is stuck. Only a full draw can end it.'][T.ph],null);if(Math.hypot(P.x-cx,P.z-cz0)>175)finish(false,'You left the field.')}});
  let T6w=null;P.x=0;P.z=-70;P.y=Y(0,-70);P.yaw=Math.PI;P.arrows=G.stats().ar;T.sx=0;T.sz=30;W.setTime(1.25);
  T.boss=add('karna',cx,cz0,{bursts:[2,3,3][k],drawT:.8,hitMod:(e,a,d)=>{if(e.stuck&&(a.draw||1)<.9&&!a.kind){G.pop('Draw fully',e.bx,e.by+2.3,e.bz,'bad');return d*.08}return e.stuck?d:Math.min(d,e.max*.16)},
   ai(e,dt,dist){if(!e.stuck)return false;e.ch.sp=0;e.yaw+=angd(e.yaw,Math.atan2(P.x-e.x,P.z-e.z))*Math.min(1,dt*3);e.t-=dt;if(e.t<=0){e.t=2.6*D().react;C.foeShoot(e,{err:1.6})}return true}});
  for(const [t,n] of [['archer',2],['sword',2+k]])for(let i=0;i<n;i++){const [x,z]=ringAt(T.boss,8,16);add(t,x,z)}T.mark=T.boss;mark()}
 // ---------- 7. Chakravyuh: endless waves
 function t7(){begin(7,'The Chakravyuh',{wave:1,rest:3,mark:null,
  update(dt){const n=live();if(n==0){T.rest-=dt;if(T.rest<=0){const w=T.wave,pool=['sword','sword','archer'];if(w>1)pool.push('archer','brute');if(w>3)pool.push('rak','rath');if(w>5)pool.push('brute','rak');for(let i=0;i<3+w;i++){const [x,z]=ringAt(W.arena,36,50);add(pool[R(pool.length)|0],x,z,{hpK:1+w*.06})}T.wave++;T.rest=6;sfx('drum')}}
   G.obj('The Chakravyuh · Wave '+(T.wave-1),n?'Foes left: '+n+'. There is no end, only your best.':'Gather your arrows. The next ring is closing.',null,'Best: '+S.best);if(Math.hypot(P.x-W.arena.x,P.z-W.arena.z)>150){G.toast('You left the Chakravyuh at wave '+(T.wave-1),4);finish(false,'')}}});T.sx=W.arena.x+5;T.sz=W.arena.z+6}
 // ---------- patrols for free fights
 const PAT=[{x:-120,z:-40,m:['sword','sword','archer']},{x:130,z:-60,m:['sword','archer','archer','brute']},{x:40,z:-250,m:['sword','sword','sword','archer','brute']},{x:150,z:215,m:['sword','archer']},{x:-275,z:-40,m:['archer','archer','sword']},{x:232,z:-232,m:['brute','sword','archer']},{x:300,z:60,m:['rak']},{x:-60,z:-190,m:['rath','sword','sword']}];PAT.forEach(p=>{p.list=[];p.next=0;p.first=1});
 let patT=0;function patrols(dt){patT-=dt;if(patT>0||T)return;patT=1.2;for(const p of PAT){if(p.list.some(e=>e.alive&&G.enemies.includes(e)))continue;if(!p.next){p.next=G.t+(p.first?0:110);p.first=0}const d=Math.hypot(P.x-p.x,P.z-p.z);if(G.t>=p.next&&d>62&&d<260){p.list=p.m.map(t=>C.spawn(t,p.x+R(-7,7),p.z+R(-7,7),{yaw:R(6.283)}));p.next=0}}}
 // ---------- every frame
 function update(dt){for(const n of npcs){const d=Math.hypot(P.x-n.x,P.z-n.z);if(d>80)continue;n.ch.lod(d>12);n.ch.look=d<9?clamp(angd(n.yaw,Math.atan2(P.x-n.x,P.z-n.z)),-1,1):0;n.ch.update(dt,G.t)}
  patrols(dt);if(T){T.t+=dt;T.update(dt)}}
 return{update,begin(){mark();if(!S.met)G.later(1.2,()=>G.toast('Find Krishna by the white horses. Press E (or Use) to talk.',6));else G.later(1,()=>G.toast(TALK.hint[Math.min(S.done,6)],6))},
  onShot(k){T&&T.onShot&&T.onShot(k)},onDefeat(){},onWheel:null,leaveMirror,
  fallen(){if(T){const n=T.n,w=T.wave;if(n==7){finish(false,'');G.end('The Chakravyuh closes','You held until wave '+(w-1)+'. Best: wave '+S.best+'.','Rise again',()=>G.respawn(W.arena.x+6,W.arena.z+8))}else finish(false,'You fell in the fight.')}else G.end('You have fallen','Krishna carries you back to the camp fire.','Rise again',()=>G.respawn(cp.x+4,cp.z+12))},
  start:{t1,t2,t3,t4,t5,t6,t7},get trial(){return T},finish}}
