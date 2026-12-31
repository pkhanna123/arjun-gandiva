// Arjun: Gandiva. Setup, the player, the camera, the screen, and the game loop.
import * as THREE from 'three';
import {EffectComposer,RenderPass,EffectPass,BloomEffect,SMAAEffect,ToneMappingEffect,ToneMappingMode,VignetteEffect} from 'postprocessing';
import {buildWorld,SITES,ROADS,LIM,HALF} from './world.js';
import {makeFX} from './fx.js';
import {Char} from './chars.js';
import {initAudio,sfx,A,setVol,setMusic} from './audio.js';
import {R,clamp,lerp,damp,angd} from './tex.js';
import {DIFFS,ASTRAS,SKILLS,LOOKS} from './content.js';
import {initCombat} from './combat.js';
import {initQuests} from './quests.js';

const $=id=>document.getElementById(id),qs=new URLSearchParams(location.search);
const KEY='arjun-gandiva-v1',S=Object.assign({diff:2,q:'low',done:0,met:0,xp:0,lvl:1,sp:0,sk:{},best:0,open:0,snd:1,mus:1},(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
if(qs.get('q'))S.q=qs.get('q');if(qs.has('open'))S.open=1;if(qs.get('d'))S.diff=+qs.get('d');
const QL={low:{px:.75,shadow:0,shadowR:40,grass:0,grassR:30,trees:300,treeNear:50,rocks:60,post:0},med:{px:.9,shadow:1024,shadowR:40,grass:7000,grassR:34,trees:420,treeNear:55,rocks:100,post:1},high:{px:1.5,shadow:2048,shadowR:52,grass:24000,grassR:48,trees:620,treeNear:120,rocks:130,post:2}};
const Q=QL[S.q]||QL.med;
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:!Q.post,powerPreference:'high-performance'});
renderer.shadowMap.enabled=Q.shadow>0;renderer.shadowMap.type=THREE.PCFSoftShadowMap;if(!Q.post)renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,.12,3600);
const W=buildWorld(scene,renderer,Q),FX=makeFX(scene);
let composer=null;if(Q.post){composer=new EffectComposer(renderer,{frameBufferType:THREE.HalfFloatType,multisampling:Q.post>1?4:0});composer.addPass(new RenderPass(scene,camera));const fx=[new BloomEffect({luminanceThreshold:1.05,luminanceSmoothing:.25,intensity:.85,mipmapBlur:true,radius:.72}),new ToneMappingEffect({mode:ToneMappingMode.ACES_FILMIC}),new VignetteEffect({offset:.28,darkness:.5})];if(Q.post==1)fx.push(new SMAAEffect());composer.addPass(new EffectPass(camera,...fx))}
function resize(){const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio||1,2)*Q.px;renderer.setPixelRatio(Math.min(pr,2));renderer.setSize(w,h,false);composer&&composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();

// ---------- shared state
const P={x:0,y:0,z:SITES.camp.z+14,vx:0,vy:0,vz:0,kx:0,kz:0,yaw:Math.PI,pitch:0,hp:100,st:100,tej:60,arrows:30,draw:0,drawing:false,hold:0,astra:0,inv:0,dodge:0,dx:0,dz:0,swing:0,ground:true,dead:false,lock:false,fp:false,stRest:0,cd:{},mirror:false,body:0};
const G={THREE,scene,camera,renderer,W,FX,S,P,Q,t:0,ts:1,enemies:[],SP:[],targets:[],picks:[],trial:null,mark:null,paused:true,sfx,save,wind:0,
 D:()=>DIFFS[S.diff],lv:id=>S.sk[id]||0,
 stats(){const l=G.lv;return{hp:100+20*l('kavach')+5*(S.lvl-1),st:100+25*l('prana'),ar:30+10*l('tunir')+(S.done>=3?10:0),drawT:1.05*(1-.13*l('vega')),sway:1-.24*l('sthira'),tejR:1.4*(1+.45*l('tapas'))}},
 astras:()=>S.open?5:Math.min(5,1+Math.min(S.done,4))};
const timers=[];G.later=(s,f)=>timers.push({t:G.t+s,f});
P.y=W.floor(P.x,P.z);

// ---------- Arjun
const ch=G.ch=new Char({...LOOKS.arjun,scale:1.45});scene.add(ch.g);
const kitM=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.9,roughness:.3}),V3=()=>new THREE.Vector3();
G.bowGeo=(c='#e0a93a')=>{const pts=[];for(let i=-8;i<=8;i++){const t=i/8;pts.push(new THREE.Vector3(0,-.2+.2*t*t+(Math.abs(t)>.8?-(Math.abs(t)-.8)*.25:0),t*.64))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.016,6),C=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const bow=new THREE.Group();bow.add(new THREE.Mesh(G.bowGeo(),kitM));bow.children[0].castShadow=true;
const strG=new THREE.BufferGeometry();strG.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,-.05,.64,0,-.05,0,0,-.05,-.64]),3));const str=new THREE.Line(strG,new THREE.LineBasicMaterial({color:0xfff4d6}));str.frustumCulled=false;bow.add(str);
const nock=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.86,5),new THREE.MeshStandardMaterial({color:0xcdb38a}));nock.visible=false;bow.add(nock);bow.scale.setScalar(.9);ch.b[4].add(bow);
{const q=new THREE.Mesh(new THREE.CylinderGeometry(.042,.032,.42,8),new THREE.MeshStandardMaterial({color:0x7a3b1e,roughness:.7}));q.position.set(.05,.14,-.13);q.rotation.z=-.5;ch.b[1].add(q);for(let i=0;i<5;i++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.3,4),new THREE.MeshStandardMaterial({color:i%2?0xf1ead6:0xc8402c}));a.position.set((i-2)*.011,.3,(i%2)*.016-.008);q.add(a)}
 const cr=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:0xe0a93a,metalness:1,roughness:.28});cr.add(new THREE.Mesh(new THREE.CylinderGeometry(.098,.092,.05,16,1,true),cm));for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(.016,i==0?.09:.05,5),cm),a=i/7*6.283;s.position.set(Math.sin(a)*.094,i==0?.068:.048,Math.cos(a)*.094);cr.add(s)}cr.position.set(0,.215,-.005);cm.side=THREE.DoubleSide;ch.b[2].add(cr);
 for(const s of [1,-1]){const a=new THREE.Mesh(new THREE.TorusGeometry(.036,.012,6,12),cm);a.rotation.x=Math.PI/2;a.position.set(0,-.07,0);ch.b[s>0?3:5].add(a)}}

// ---------- the screen
const E={};for(const id of ['hud','place','obj','objT','objD','objBar','objTime','mini','wind','boss','bossN','bossBar','tgt','tgtN','tgtBar','ring','hitm','ticks','hp','hpN','st','tj','xp','lvl','arN','arM','arrows','astras','prompt','toast','pops','warn','card','cardN','cardT','cardB','flash','menu','skills','skL','spN','end','endT','endP','endB','bigmap','mapC','touch'])E[id]=$(id);
let toastT=0;G.toast=(t,s=2.6)=>{E.toast.textContent=t;E.toast.classList.add('on');toastT=s};
G.warn=t=>{E.warn.hidden=!t;if(t)E.warn.textContent=t};
G.obj=(title,desc,frac,time)=>{E.obj.hidden=!title;if(!title)return;E.objT.textContent=title;E.objD.textContent=desc||'';E.objBar.parentNode.style.display=frac==null?'none':'block';if(frac!=null)E.objBar.style.width=clamp(frac*100,0,100)+'%';E.objTime.textContent=time||''};
G.boss=(n,f)=>{E.boss.hidden=!n;if(n){E.bossN.textContent=n;E.bossBar.style.width=clamp(f*100,0,100)+'%'}};
let tgtT=0;G.tgt=(n,f)=>{E.tgt.hidden=false;E.tgtN.textContent=n;E.tgtBar.style.width=clamp(f*100,0,100)+'%';tgtT=2.2};
const pv=V3();G.pop=(text,x,y,z,cls='')=>{pv.set(x,y,z).project(camera);if(pv.z>1)return;const i=document.createElement('i');i.textContent=text;i.className=cls;i.style.left=(pv.x*.5+.5)*100+'%';i.style.top=(-pv.y*.5+.5)*100+'%';E.pops.appendChild(i);setTimeout(()=>i.remove(),900)};
let hitT=0;G.hitm=hs=>{E.hitm.className=hs?'on hs':'on';hitT=.16};
let shake=0;G.shake=s=>{shake=Math.max(shake,s)};
G.flash=()=>{E.flash.classList.add('on');setTimeout(()=>E.flash.classList.remove('on'),60)};
// dialogue card: pages of text, or a list of buttons
let cardBtns=[];G.cardOpen=()=>!E.card.hidden;
G.card=(name,text,btns)=>{E.card.hidden=false;P.lock=true;P.drawing=false;P.draw=0;E.cardN.textContent=name;E.cardT.textContent=text;E.cardB.innerHTML='';cardBtns=btns;btns.forEach((b,i)=>{const e=document.createElement('button');e.textContent=(btns.length>1?(i+1)+'. ':'')+b.t+(btns.length==1?'  (E)':'');if(i)e.className='alt';e.onclick=()=>cardPick(i);E.cardB.appendChild(e)})};
function cardPick(i){const b=cardBtns[i];if(!b)return;E.card.hidden=true;P.lock=P.mirror;cardBtns=[];sfx('ui');b.f&&b.f()}
G.talk=(seq,done)=>{const [name,...lines]=seq;let i=0;const next=()=>{if(i<lines.length)G.card(name,lines[i++],[{t:i<lines.length?'Continue':'Close',f:next}]);else done&&done()};next()};
G.addXp=n=>{S.xp+=n;let need=S.lvl*120;while(S.xp>=need){S.xp-=need;S.lvl++;S.sp++;need=S.lvl*120;P.hp=G.stats().hp;sfx('level');G.toast('Level '+S.lvl+'. One skill point (K)',3.2)}save()};
// astra bar
ASTRAS.forEach((a,i)=>{const d=document.createElement('div');d.innerHTML=`<b>${i+1} ${a.name}</b>${a.sub}`;E.astras.appendChild(d)});
function hudAstra(){[...E.astras.children].forEach((d,i)=>{const a=ASTRAS[i];d.className=(i>=G.astras()?'lock ':'')+(i==P.astra?'on ':'')+((P.cd[a.id]||0)>G.t||P.tej<a.cost?'cd':'')})}
// range marks under the crosshair
function ticks(){E.ticks.innerHTML='';if(!(G.D().ticks||G.lv('lakshya')))return;const k=innerHeight/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2));for(const d of [40,70,100]){const t=d/100,drop=4.9*t*t,i=document.createElement('i');i.style.top=Math.round(drop/d*k)+'px';i.innerHTML='<b>'+d+'</b>';E.ticks.appendChild(i)}}
// skills panel
function skillsUI(){E.spN.textContent=S.sp+' point'+(S.sp==1?'':'s')+' to spend';E.skL.innerHTML='';for(const s of SKILLS){const n=G.lv(s.id),d=document.createElement('div');d.innerHTML=`<b>${s.name}</b> <i>${'●'.repeat(n)+'○'.repeat(3-n)}</i><br>${s.text}`;if(n<3&&S.sp>0){const b=document.createElement('button');b.textContent='+';b.onclick=()=>{S.sk[s.id]=n+1;S.sp--;sfx('level');save();skillsUI();ticks()};d.prepend(b)}E.skL.appendChild(d)}}
G.openSkills=()=>{skillsUI();E.skills.hidden=false;G.paused=true;document.exitPointerLock?.()};$('skX').onclick=()=>{E.skills.hidden=true;G.paused=false;lock()};
// menu
const seg=(el,list,cur,fn)=>{el.innerHTML='';list.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;if(i==cur)b.className='on';b.onclick=()=>{fn(i);seg(el,list,i,fn)};el.appendChild(b)})};
const diffT=()=>{$('diffT').textContent=DIFFS[S.diff].text};seg($('diff'),DIFFS.map(d=>d.name),S.diff,i=>{S.diff=i;save();diffT();ticks()});diffT();
seg($('qual'),['Low','Medium','High'],['low','med','high'].indexOf(S.q),i=>{S.q=['low','med','high'][i];save();location.search='?q='+S.q});
$('bSnd').onclick=e=>{S.snd=S.snd?0:1;e.target.classList.toggle('on',!!S.snd);setVol(S.snd?.7:0);save()};$('bMus').onclick=e=>{S.mus=S.mus?0:1;e.target.classList.toggle('on',!!S.mus);setMusic(!!S.mus);save()};$('bSnd').classList.toggle('on',!!S.snd);$('bMus').classList.toggle('on',!!S.mus);
$('how').onclick=()=>{$('mMain').hidden=true;$('mHow').hidden=false};$('back').onclick=()=>{$('mMain').hidden=false;$('mHow').hidden=true};
$('open').onclick=e=>{S.open=S.open?0:1;save();e.target.textContent=S.open?'All trials are open ✓':'Open all trials (practice)';hudAstra()};if(S.open)$('open').textContent='All trials are open ✓';
$('wipe').onclick=()=>{if($('wipe').dataset.sure){localStorage.removeItem(KEY);location.reload()}else{$('wipe').dataset.sure=1;$('wipe').textContent='Press again to erase progress'}};
const lock=()=>{if(!touch&&!qs.has('nolock'))canvas.requestPointerLock?.()};
let started=false;$('play').onclick=()=>{initAudio();setVol(S.snd?.7:0);setMusic(!!S.mus);E.menu.hidden=true;E.hud.hidden=false;G.paused=false;lock();$('play').textContent='Continue';if(!started){started=true;sfx('conch');QS.begin()}};
G.pause=()=>{if(G.paused||!started)return;G.paused=true;E.menu.hidden=false;document.exitPointerLock?.()};
G.end=(title,text,btn,fn)=>{E.endT.textContent=title;E.endP.textContent=text;E.endB.textContent=btn;E.end.hidden=false;G.paused=true;document.exitPointerLock?.();E.endB.onclick=()=>{E.end.hidden=true;G.paused=false;lock();fn&&fn()}};

// ---------- input
const K=G.keys={},J={x:0,y:0},touch=('ontouchstart' in window&&innerWidth<1100)||qs.has('touch');let fire=false,drag=false;
const press=c=>{if(G.cardOpen()){if(c=='KeyE'||c=='Enter'||c=='Space')cardPick(0);else if(/^Digit[1-9]$/.test(c))cardPick(+c[5]-1);return}
 if(c=='Escape'){if(!E.skills.hidden){$('skX').onclick();return}if(!E.bigmap.hidden){E.bigmap.hidden=true;return}if(P.mirror){QS.leaveMirror();return}G.pause();return}
 if(G.paused)return;
 if(/^Digit[1-5]$/.test(c)){const i=+c[5]-1;if(i<G.astras()){P.astra=i;sfx('ui');hudAstra()}else G.toast(ASTRAS[i].name+' is not earned yet')}
 if(c=='KeyN'){P.astra=(P.astra+1)%G.astras();hudAstra()}
 if(c=='KeyE')interact();if(c=='KeyV'){P.fp=!P.fp}if(c=='KeyK')G.openSkills();if(c=='KeyM'){E.bigmap.hidden=!E.bigmap.hidden;if(!E.bigmap.hidden)bigMap()}
 if(c=='KeyC'&&!P.lock&&P.dodge<=0&&P.st>=22&&P.ground){let ix=(K.KeyD?1:0)-(K.KeyA?1:0)+J.x,iz=(K.KeyW?1:0)-(K.KeyS?1:0)+J.y;if(!ix&&!iz)iz=-1;const l=Math.hypot(ix,iz),f=[Math.sin(P.yaw),Math.cos(P.yaw)];P.dx=(f[0]*iz-f[1]*ix)/l;P.dz=(f[1]*iz+f[0]*ix)/l;P.dodge=.34;P.inv=.42;P.st-=22;P.stRest=.9;P.drawing=false;P.draw=0;sfx('dodge');FX.dust(P.x,P.y,P.z,8)}
 if(c=='KeyF'&&!P.lock&&P.swing<=0){P.swing=.55;P.drawing=false;P.draw=0;ch.play('slash');sfx('swing');G.later(.18,()=>C.melee())}};
addEventListener('keydown',e=>{if(e.repeat)return;K[e.code]=1;if(['Space','Tab'].includes(e.code))e.preventDefault();press(e.code)});addEventListener('keyup',e=>{K[e.code]=0});
canvas.addEventListener('mousedown',e=>{if(G.paused)return;if(e.button==0){if(document.pointerLockElement!==canvas&&!touch&&!qs.has('nolock')){lock();return}fire=true}if(e.button==2)drag=true});addEventListener('mouseup',e=>{if(e.button==0)fire=false;if(e.button==2)drag=false});addEventListener('contextmenu',e=>e.preventDefault());
const look=(mx,my)=>{const s=.0023*(camera.fov/62);P.yaw-=mx*s;P.pitch=clamp(P.pitch-my*s,-1.2,1.5)};
addEventListener('mousemove',e=>{if(G.paused)return;if(document.pointerLockElement===canvas||drag)look(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&!G.paused&&started&&!touch&&!G.cardOpen()&&E.bigmap.hidden&&!window.__hold)G.pause()});
addEventListener('blur',()=>{for(const k in K)K[k]=0;fire=false});
if(touch){E.touch.hidden=false;const st=$('stick'),nub=st.firstElementChild;let sid=null,lid=null,lx=0,ly=0;const mv=t=>{const r=st.getBoundingClientRect(),x=clamp((t.clientX-r.left-60)/50,-1,1),y=clamp((t.clientY-r.top-60)/50,-1,1);J.x=x;J.y=-y;nub.style.transform=`translate(${x*38}px,${y*38}px)`};
 st.addEventListener('touchstart',e=>{sid=e.changedTouches[0].identifier;mv(e.changedTouches[0]);e.preventDefault()});
 addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier==sid)mv(t);else if(t.identifier==lid){look((t.clientX-lx)*2.2,(t.clientY-ly)*2.2);lx=t.clientX;ly=t.clientY}}},{passive:false});
 addEventListener('touchend',e=>{for(const t of e.changedTouches){if(t.identifier==sid){sid=null;J.x=J.y=0;nub.style.transform=''}if(t.identifier==lid)lid=null}});
 canvas.addEventListener('touchstart',e=>{const t=e.changedTouches[0];lid=t.identifier;lx=t.clientX;ly=t.clientY;e.preventDefault()},{passive:false});
 for(const b of E.touch.querySelectorAll('button')){const k=b.dataset.k,map={e:'KeyE',c:'KeyC',f:'KeyF',n:'KeyN',esc:'Escape'};b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(k=='fire'){lid=e.changedTouches[0].identifier;lx=e.changedTouches[0].clientX;ly=e.changedTouches[0].clientY;fire=true}else if(k=='q')K.KeyQ=K.KeyQ?0:1;else press(map[k])},{passive:false});if(k=='fire')b.addEventListener('touchend',()=>{fire=false})}}

// ---------- using things
let near=null;
function interact(){if(P.dead)return;if(near){near.fn();return}const n=C.pickNear(false);if(!n&&C.nearPick()==0)sfx('ui',.3)}
function findNear(){near=null;let best=1e9;for(const s of G.SP){const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<(s.r||2.8)&&d<best){const l=s.label();if(l){best=d;near=s;near.text=l}}}
 let t='';if(near)t='<kbd>E</kbd>'+near.text;else if(C.nearPick()>0&&P.arrows<G.stats().ar)t='<kbd>E</kbd>Pick arrows';if(P.lock)t='';if(E.prompt.dataset.t!==t){E.prompt.dataset.t=t;E.prompt.innerHTML=t;E.prompt.classList.toggle('on',!!t)}}

// ---------- hurting and falling
G.hurt=(dmg,ux=0,uz=0,kb=0)=>{if(P.dead||P.inv>0||G.paused)return false;P.hp-=dmg;P.kx+=ux*kb;P.kz+=uz*kb;sfx('hurt');G.flash();G.shake(.25);P.drawing=false;P.draw*=.3;if(P.hp<=0){P.hp=0;P.dead=true;ch.pose='slip';sfx('fail');G.later(1.6,()=>QS.fallen())}return true};
G.respawn=(x,z,yaw=Math.PI)=>{const s=G.stats();P.x=x;P.z=z;P.y=W.floor(x,z);P.vx=P.vy=P.vz=P.kx=P.kz=0;P.yaw=yaw;P.pitch=0;P.hp=s.hp;P.st=s.st;P.dead=false;P.inv=2;ch.pose='idle';P.arrows=Math.max(P.arrows,Math.min(20,s.ar))};

// ---------- Arjun every frame
const camD=V3(),camT=V3(),tmp=V3();let aimK=0,swT=0,stepT=0;G.camD=camD;
function player(dt,rdt){const s=G.stats(),D=G.D();P.inv-=dt;P.swing-=dt;
 let ix=(K.KeyD?1:0)-(K.KeyA?1:0)+J.x,iz=(K.KeyW?1:0)-(K.KeyS?1:0)+J.y;const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il}if(P.lock||P.dead){ix=iz=0}
 const run=(K.ShiftLeft||K.ShiftRight||(touch&&il>.92))&&iz>.3&&!P.drawing&&P.st>1,sp=P.drawing?2.2:run?7.6:4.4,f0=Math.sin(P.yaw),f1=Math.cos(P.yaw);
 let tx=(f0*iz-f1*ix)*sp,tz=(f1*iz+f0*ix)*sp;if(P.dodge>0){P.dodge-=dt;tx=P.dx*15;tz=P.dz*15;P.vx=tx;P.vz=tz}
 P.vx=damp(P.vx,tx,P.ground?13:2.5,dt);P.vz=damp(P.vz,tz,P.ground?13:2.5,dt);P.kx=damp(P.kx,0,5,dt);P.kz=damp(P.kz,0,5,dt);
 P.x+=(P.vx+P.kx)*dt;P.z+=(P.vz+P.kz)*dt;
 for(const c of W.cols){const dx=P.x-c.x,dz=P.z-c.z,rr=c.r+.38;if(Math.abs(dx)<rr&&Math.abs(dz)<rr&&P.y<c.top){const d=Math.hypot(dx,dz)||.001;if(d<rr){P.x=c.x+dx/d*rr;P.z=c.z+dz/d*rr}}}
 P.x=clamp(P.x,-LIM,LIM);P.z=clamp(P.z,-LIM,LIM);
 if(K.Space&&P.ground&&!P.lock&&P.dodge<=0){P.vy=7.4;P.ground=false}P.vy-=22*dt;P.y+=P.vy*dt;const fl=W.floor(P.x,P.z);if(P.y<=fl+.02||(P.ground&&P.y<fl+.5&&P.vy<=0)){P.y=fl;P.vy=0;P.ground=true}else P.ground=false;
 const spd=Math.hypot(P.vx,P.vz);if(run&&spd>5){P.st-=13*dt;P.stRest=.7}P.stRest-=dt;if(P.stRest<=0)P.st=Math.min(s.st,P.st+(18+6*G.lv('prana'))*dt);
 if(P.ground&&spd>1.5){stepT-=dt*spd;if(stepT<0){stepT=2.3;sfx('step',run?1:.6);if(run)FX.dust(P.x,P.y,P.z,1,.5)}}
 // the bow
 const as=ASTRAS[P.astra],want=fire&&!P.lock&&!P.dead&&P.dodge<=0&&P.swing<=0||(fire&&P.mirror&&!G.cardOpen());
 if(want&&P.arrows>0){if(!P.drawing){P.drawing=true;P.draw=0;P.hold=0;sfx('draw')}P.draw=Math.min(1,P.draw+dt/(s.drawT*(as.id=='pashu'?2.1:1)));if(P.draw>=1){P.hold+=dt;if(P.hold>2.4){P.st-=11*dt;P.stRest=.6;if(P.st<=0){P.st=0;P.draw=.5;P.hold=0}}}}
 else if(P.drawing){P.drawing=false;if(P.draw>.2&&!P.dead&&(!P.lock||P.mirror))C.shoot(P.draw);P.draw=0;P.hold=0}
 if(want&&P.arrows<=0&&!P.noAr){P.noAr=1;G.toast('No arrows left. Pick them up with E, or strike with F.');sfx('tink',.5)}if(!fire)P.noAr=0;
 // tej and focus
 P.tej=Math.min(100,P.tej+s.tejR*dt);const foc=K.KeyQ&&P.tej>1&&!P.dead;G.ts=damp(G.ts,foc?.33:1,10,rdt);if(foc)P.tej-=15*(1-.17*G.lv('tapas'))*rdt;else if(K.KeyQ&&touch)K.KeyQ=0;E.flash.classList.toggle('focus',!!foc);
 // rest at a camp fire
 for(const f of W.fires)if(!G.trial&&Math.hypot(P.x-f.x,P.z-f.z)<4.5&&Math.abs(P.y-f.y)<3)P.hp=Math.min(s.hp,P.hp+7*dt);
 // body
 ch.g.position.set(P.x,P.y,P.z);const mvA=spd>.6&&!P.drawing&&P.swing<=0?Math.atan2(P.vx,P.vz):P.yaw+(P.drawing?-.55:0);P.body+=angd(P.body,mvA)*Math.min(1,dt*(P.drawing?18:9));ch.g.rotation.y=P.body;ch.sp=spd;ch.draw=P.draw;ch.pitch=P.pitch*.75;
 if(!P.dead)ch.pose=P.drawing?'bow':P.ground?(P.arrows>0?'carry':'idle'):'air';ch.update(dt,G.t);ch.g.visible=!(P.fp||P.mirror);
 const pa=strG.attributes.position;pa.setY(1,-.05+P.draw*.44);pa.needsUpdate=true;nock.visible=P.drawing&&P.arrows>0;nock.position.set(0,-.05+P.draw*.44-.43,0);
 // camera
 aimK=damp(aimK,P.drawing?1:0,9,rdt);swT+=rdt;const sw=(.0035+.011*aimK*(1+P.hold*.5)+(spd>1?.006:0))*D.sway*s.sway*(P.st<15?1.8:1)*(G.ts<.8?.35:1),sy=(Math.sin(swT*1.7)+Math.sin(swT*2.9+1)*.6)*sw,spp=(Math.sin(swT*2.3+2)+Math.sin(swT*1.3)*.7)*sw,yw=P.yaw+sy,pt=P.pitch+spp,cp=Math.cos(pt);
 camD.set(Math.sin(yw)*cp,Math.sin(pt),Math.cos(yw)*cp);
 if(P.mirror){camT.set(P.x,P.y+1.62,P.z)}else if(P.fp){camT.set(P.x,P.y+1.63,P.z).addScaledVector(camD,.12)}else{const dist=lerp(3.6,2.35,aimK),sh=lerp(.6,.95,aimK);camT.set(P.x-f1*sh,P.y+1.62,P.z+f0*sh).addScaledVector(camD,-dist);camT.y+=lerp(.2,.32,aimK);const cf=W.floor(camT.x,camT.z)+.35;if(camT.y<cf)camT.y=cf;for(const c of W.cols){const dx=camT.x-c.x,dz=camT.z-c.z;if(dx*dx+dz*dz<(c.r+.25)**2&&camT.y<c.top){camT.set(P.x-f1*.25,P.y+2.2,P.z+f0*.25).addScaledVector(camD,-1.7);camT.y=Math.max(camT.y,P.y+1.9);break}}}
 if(shake>0){camT.x+=R(-1,1)*shake;camT.y+=R(-1,1)*shake;shake=Math.max(0,shake-rdt*1.4)}
 camera.position.copy(camT);if(!P.fp&&!P.mirror)ch.g.visible=(camT.x-P.x)**2+(camT.z-P.z)**2>.8;camera.lookAt(tmp.copy(camT).add(camD));const fv=lerp(62,44,aimK)*(G.ts<.8?.62:1);if(Math.abs(fv-camera.fov)>.05){camera.fov=damp(camera.fov,fv,10,rdt);camera.updateProjectionMatrix();if(Math.abs(camera.fov-fv)<.6)ticksDirty=true}}
let ticksDirty=true;
// where an arrow leaves from: on the crosshair line, just ahead of Arjun
G.muzzle=out=>{const d=(P.fp||P.mirror)?.5:Math.max(.6,tmp.set(P.x,P.y+1.5,P.z).sub(camera.position).dot(camD)+.75);return out.copy(camera.position).addScaledVector(camD,d)};

// ---------- small map
const mctx=E.mini.getContext('2d');let mapN=0;
function miniMap(){const c=mctx,Rm=88,sc=Rm/95;c.clearRect(0,0,176,176);c.save();c.beginPath();c.arc(88,88,Rm,0,7);c.clip();c.fillStyle='#3d4a2acc';c.fillRect(0,0,176,176);c.translate(88,88);c.rotate(P.yaw+Math.PI);c.scale(-sc,sc);c.translate(-P.x,-P.z);
 c.strokeStyle='#c9a46b';c.lineWidth=5;c.lineCap='round';for(const r of ROADS){c.beginPath();r.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}
 c.fillStyle='#b9945a88';c.beginPath();c.arc(SITES.kuru.x,SITES.kuru.z,150,0,7);c.fill();c.fillStyle='#22401c99';c.beginPath();c.arc(SITES.khan.x,SITES.khan.z,105,0,7);c.fill();
 for(const k in SITES){const s=SITES[k];c.fillStyle='#ffe3a0';c.beginPath();c.arc(s.x,s.z,5,0,7);c.fill()}
 c.fillStyle='#ffd23a';for(const a of C.stuck())if(Math.abs(a.x-P.x)<95&&Math.abs(a.z-P.z)<95)c.fillRect(a.x-1.5,a.z-1.5,3,3);for(const p of G.picks){c.beginPath();c.arc(p.x,p.z,3,0,7);c.fill()}
 const far=G.lv('lakshya')>=2?400:60;for(const e of G.enemies)if(e.alive&&(e.aware||Math.hypot(e.x-P.x,e.z-P.z)<far)){c.fillStyle=e.T.boss?'#ff2a6a':'#ff3b2a';c.beginPath();c.arc(e.x,e.z,e.T.boss?5:3.2,0,7);c.fill()}
 c.restore();if(G.mark){const dx=G.mark.x-P.x,dz=G.mark.z-P.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz)-P.yaw,r=Math.min(d*sc,Rm-9);c.fillStyle='#fff';c.strokeStyle='#e8b23a';c.lineWidth=3;c.beginPath();c.arc(88+Math.sin(a)*r,88-Math.cos(a)*r,6,0,7);c.fill();c.stroke()}
 c.fillStyle='#fff';c.beginPath();c.moveTo(88,78);c.lineTo(95,96);c.lineTo(88,91);c.lineTo(81,96);c.fill()}
function bigMap(){const c=E.mapC.getContext('2d'),k=720/(HALF*2),X=x=>(x+HALF)*k,Z=z=>(z+HALF)*k;c.fillStyle='#4a5a32';c.fillRect(0,0,720,720);c.fillStyle='#b9945a';c.beginPath();c.arc(X(SITES.kuru.x),Z(SITES.kuru.z),150*k,0,7);c.fill();c.fillStyle='#2a4a22';c.beginPath();c.arc(X(SITES.khan.x),Z(SITES.khan.z),105*k,0,7);c.fill();c.fillStyle='#8f8a80';c.beginPath();c.arc(X(SITES.indra.x),Z(SITES.indra.z),70*k,0,7);c.fill();
 c.strokeStyle='#d9b77c';c.lineWidth=4;for(const r of ROADS){c.beginPath();r.forEach((p,i)=>i?c.lineTo(X(p[0]),Z(p[1])):c.moveTo(X(p[0]),Z(p[1])));c.stroke()}
 c.font='800 17px "Baloo 2",sans-serif';c.textAlign='center';const order=['guru','sway','khan','indra','kuru','kuru'];Object.keys(SITES).forEach(key=>{const s=SITES[key],n=order.indexOf(key);c.fillStyle='#1a0f08';c.beginPath();c.arc(X(s.x),Z(s.z),9,0,7);c.fill();c.fillStyle=n>=0&&S.done>n?'#7ed957':'#ffd470';c.beginPath();c.arc(X(s.x),Z(s.z),6,0,7);c.fill();c.fillStyle='#fff';c.strokeStyle='#000a';c.lineWidth=3;c.strokeText(s.name,X(s.x),Z(s.z)-14);c.fillText(s.name,X(s.x),Z(s.z)-14)});
 c.fillStyle='#fff';c.save();c.translate(X(P.x),Z(P.z));c.rotate(Math.PI-P.yaw);c.beginPath();c.moveTo(0,-11);c.lineTo(7,8);c.lineTo(0,4);c.lineTo(-7,8);c.fill();c.restore();c.fillStyle='#ffe3a0';c.fillText('N ↑   Trials done: '+S.done+' of 6   (M to close)',360,706)}

// ---------- the loop
const C=G.C=initCombat(G),QS=G.QS=initQuests(G);hudAstra();
let hudN=0,lastPlace='';
function hud(rdt){const s=G.stats();E.hp.style.width=P.hp/s.hp*100+'%';E.hpN.textContent=Math.ceil(P.hp);E.st.style.width=P.st/s.st*100+'%';E.tj.style.width=P.tej+'%';E.ring.style.setProperty('--d',Math.round(P.draw*100));
 if(toastT>0){toastT-=rdt;if(toastT<=0)E.toast.classList.remove('on')}if(hitT>0){hitT-=rdt;if(hitT<=0)E.hitm.className=''}if(tgtT>0){tgtT-=rdt;if(tgtT<=0)E.tgt.hidden=true}
 if(hudN++%6)return;E.arN.textContent=P.arrows;E.arM.textContent=s.ar;E.arrows.classList.toggle('low',P.arrows<=5);E.xp.style.width=S.xp/(S.lvl*120)*100+'%';E.lvl.textContent='Lv '+S.lvl+(S.sp?' ★':'');hudAstra();findNear();if(ticksDirty){ticksDirty=false;ticks()}
 let pl='The open land';for(const k in SITES){const t=SITES[k];if(Math.hypot(P.x-t.x,P.z-t.z)<t.r+25)pl=t.name}if(pl!=lastPlace){lastPlace=pl;E.place.textContent=pl}
 E.wind.hidden=!G.wind;if(G.wind)E.wind.textContent=(G.wind>0?'Wind → ':'← Wind ')+Math.abs(G.wind).toFixed(1);if(hudN%12==1)miniMap();
 let heat=0;for(const e of G.enemies)if(e.alive&&e.aware)heat+=e.T.boss?.6:.18;A.heat=damp(A.heat,clamp(heat,0,1),.5,.1)}
function sim(rdt){if(G.paused)return;const dt=rdt*G.ts;G.t+=dt;for(let i=timers.length-1;i>=0;i--)if(timers[i].t<=G.t){const f=timers[i].f;timers.splice(i,1);f()}
 player(dt,rdt);C.update(dt);QS.update(dt);for(const f of W.fires)if(Math.abs(f.x-P.x)<70&&Math.abs(f.z-P.z)<70&&R()<dt*40)FX.fire(f.x,f.y,f.z,f.s);
 W.update(dt,G.t,camera.position,P.x,P.z);FX.update(dt);FX.u.uS.value=renderer.domElement.height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));hud(rdt)}
function render(){if(composer)composer.render();else renderer.render(scene,camera)}
let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(window.__hold)return;sim(dt);render()}
// first picture behind the menu
P.yaw=Math.PI;camera.position.set(P.x+7,P.y+3.2,P.z+9);camera.lookAt(P.x,P.y+1.6,P.z-6);ch.g.position.set(P.x,P.y,P.z);ch.g.rotation.y=2.6;ch.pose='carry';ch.update(.016,0);W.update(.016,0,camera.position,P.x,P.z);
W.ready.then(()=>{document.body.classList.add('ready')});if(touch)document.body.classList.add('touch');requestAnimationFrame(frame);
window.__g={G,P,S,W,C,QS,sim,render,renderer,camera,scene,key:(c,d=1)=>{K[c]=d;if(d)press(c)},fire:v=>{fire=v},start:()=>$('play').onclick(),errors:[]};
addEventListener('error',e=>window.__g.errors.push(String(e.message)));addEventListener('unhandledrejection',e=>window.__g.errors.push(String(e.reason)));
