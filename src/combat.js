// Arrows that fly, fall, stick and can be picked up again; foes; astras
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Char,charGeo} from './chars.js';
import {makeChariot} from './world.js';
import {R,clamp,lerp,damp,angd} from './tex.js';
import {ASTRAS,FOES,LOOKS} from './content.js';

export function initCombat(G){
 const {scene,W,FX,P,S,sfx}=G,GR=9.8,enemies=G.enemies,D=()=>G.D(),gauss=()=>(R()+R()+R()-1.5)*1.15;
 const cg=(g,c)=>{if(g.index)g=g.toNonIndexed();const C=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 // ---------- arrows (one instanced mesh for all of them)
 const NA=420,ag=mergeGeometries([cg(new THREE.CylinderGeometry(.011,.011,.8,5).rotateX(Math.PI/2),'#cdb38a'),cg(new THREE.ConeGeometry(.028,.1,5).rotateX(Math.PI/2).translate(0,0,.45),'#aab0b8'),...[0,1,2].map(i=>cg(new THREE.BoxGeometry(.004,.07,.14).rotateZ(i*2.094).translate(0,0,-.32),'#f4f0e6'))]);
 const AM=new THREE.InstancedMesh(ag,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),NA);AM.frustumCulled=false;AM.count=0;scene.add(AM);
 const arrows=[];for(let i=0;i<NA;i++)arrows.push({live:false});
 const dm=new THREE.Object3D(),fw=new THREE.Vector3(0,0,1),v1=new THREE.Vector3(),v2=new THREE.Vector3(),cc=new THREE.Color(),hp=new THREE.Vector3();
 function arrow(o){let a=arrows.find(a=>!a.live);if(!a){let old=null;for(const b of arrows)if(b.stuck&&(!old||b.age>old.age))old=b;a=old||arrows[0]}
  Object.assign(a,{live:true,stuck:false,spent:false,age:0,own:0,kind:0,dmg:10,draw:1,grav:1,pierced:null,home:0,col:null,glow:0,dodged:0},o);return a}
 function stick(a,sink=.22){if(a.kind==1){explode(a.x,a.y,a.z,6.5,70);a.live=false;return}if(a.kind==4){explode(a.x,a.y,a.z,18,460,true);a.live=false;return}if(a.kind==2||a.home){FX.spark(a.x,a.y,a.z,10,1,2.5,4,4);a.live=false;return}
  const l=Math.hypot(a.vx,a.vy,a.vz)||1;a.x+=a.vx/l*sink;a.y+=a.vy/l*sink;a.z+=a.vz/l*sink;a.stuck=true;a.age=0;sfx('ground',clamp(14/(Math.hypot(a.x-P.x,a.z-P.z)+1),0,.8));FX.dust(a.x,a.y,a.z,2,.35)}
 function seg(ox,oy,oz,a,cx,cy,cz,r){const dx=a.x-ox,dy=a.y-oy,dz=a.z-oz,fx=ox-cx,fy=oy-cy,fz=oz-cz,dd=dx*dx+dy*dy+dz*dz||1e-6,t=clamp(-(fx*dx+fy*dy+fz*dz)/dd,0,1),px=fx+dx*t,py=fy+dy*t,pz=fz+dz*t;if(px*px+py*py+pz*pz<r*r){hp.set(cx+px,cy+py,cz+pz);return true}return false}
 function hitTest(a,ox,oy,oz){
  if(a.own==0&&!a.spent){
   for(const e of enemies){if(!e.alive||Math.abs(e.bx-a.x)>4||Math.abs(e.bz-a.z)>4||a.pierced?.has(e))continue;const s=e.T.s;let head=seg(ox,oy,oz,a,e.bx,e.by+1.05*s,e.bz,.15*s+.05);if(head||seg(ox,oy,oz,a,e.bx,e.by+.76*s,e.bz,.25*s)||seg(ox,oy,oz,a,e.bx,e.by+.36*s,e.bz,.24*s)){if(foeHit(e,a,head))return true}}
   for(const t of G.targets)if(seg(ox,oy,oz,a,t.p.x,t.p.y,t.p.z,t.r)){const r=t.hit(a,hp);if(r=='stick'){a.x=hp.x;a.y=hp.y;a.z=hp.z;stick(a,0);return true}if(r=='gone'){a.live=false;return true}}
   for(const t of W.practice)if(Math.abs(a.x-t.x)<1&&seg(ox,oy,oz,a,t.x,t.y,t.z,t.r)&&Math.abs(hp.z-t.z)<.3){const d=Math.hypot(hp.x-t.x,hp.y-t.y),m=Math.round(Math.hypot(P.x-t.x,P.z-t.z));a.x=hp.x;a.y=hp.y;a.z=t.z+.12;G.hitm(d<.1);G.pop(d<.1?'Bullseye! '+m+' m':d<.26?'Inner ring':'Hit',t.x,t.y+.9,t.z,d<.1?'hs':'');sfx(d<.1?'head':'thunk');if(d<.1)G.addXp(5);stick(a,0);return true}
   const y=W.yantra;if((oy-y.yw)*(a.y-y.yw)<0){const k=(y.yw-oy)/(a.y-oy),x=ox+(a.x-ox)*k-y.x,z=oz+(a.z-oz)*k-y.z,r=Math.hypot(x,z);if(r<2.62){const an=Math.atan2(x,z)-y.ang;let blocked=r<.36||r>2.38;for(let i=0;i<y.arms/2&&!blocked;i++)if(Math.abs(r*Math.sin(an-i*Math.PI/(y.arms/2)))<y.sw+.02)blocked=true;if(blocked){sfx('tink');FX.spark(y.x+x,y.yw,y.z+z,8,3,2.4,1,3);a.vx*=-.1;a.vz*=-.1;a.vy=-1;a.spent=true;G.QS.onWheel?.();return true}}}}
  else if(a.own==1&&!P.dead){if(Math.abs(P.x-a.x)<3&&(seg(ox,oy,oz,a,P.x,P.y+1.08,P.z,.36)||seg(ox,oy,oz,a,P.x,P.y+1.58,P.z,.2)||seg(ox,oy,oz,a,P.x,P.y+.45,P.z,.3))){if(P.inv>0){if(!a.dodged){a.dodged=1;G.pop('Dodged',P.x,P.y+2.1,P.z,'xp')}a.home=0;return false}const l=Math.hypot(a.vx,a.vz)||1;G.hurt(a.dmg,a.vx/l,a.vz/l,a.home?7:2.5);if(a.home)FX.spark(P.x,P.y+1.2,P.z,24,.6,3,.8,5);a.live=false;return true}}
  for(const c of W.cols){const dx=a.x-c.x,dz=a.z-c.z;if(Math.abs(dx)<c.r&&Math.abs(dz)<c.r&&a.y<c.top&&dx*dx+dz*dz<c.r*c.r){a.x=ox;a.y=oy;a.z=oz;stick(a,.12);return true}}
  if(a.y<=W.floor(a.x,a.z)){a.y=W.floor(a.x,a.z)+.02;stick(a);return true}return false}
 function foeHit(e,a,head){const T=e.T,hs=Math.hypot(a.vx,a.vz)||1;e.aware=true;
  if(e.shield&&a.kind==0&&!head&&a.draw<.82&&e.stag<=0&&(a.vx*Math.sin(e.yaw)+a.vz*Math.cos(e.yaw))/hs<-.35){sfx('tink');FX.spark(hp.x,hp.y,hp.z,8,3,2.6,1.4,4);G.pop('Blocked',e.bx,e.by+T.s*1.3,e.bz,'bad');a.vx*=-.12;a.vz*=-.12;a.vy=2.5;a.spent=true;return true}
  let dmg=a.kind==2?48:a.dmg*(head?2.5+(G.lv('lakshya')>=3?.7:0):1);if(e.hitMod)dmg=e.hitMod(e,a,dmg,head);
  if(a.kind==2){(a.pierced||(a.pierced=new Set())).add(e);damage(e,dmg,head,a.vx/hs*8,a.vz/hs*8);e.stag=Math.max(e.stag,1.3);FX.spark(hp.x,hp.y,hp.z,10,1,2.4,4,5);return false}
  if(a.kind==1||a.kind==4){a.x=hp.x;a.y=hp.y;a.z=hp.z;stick(a);return true}
  damage(e,dmg,head,a.vx/hs*(1+a.draw*2),a.vz/hs*(1+a.draw*2));e.stuckN++;P.tej=Math.min(100,P.tej+(head?7:2.5));a.live=false;return true}
 function damage(e,dmg,head,kx=0,kz=0){if(!e.alive||dmg<=0)return;const T=e.T;e.hp-=dmg;e.aware=true;for(const o of enemies)if(o.alive&&!o.aware&&Math.hypot(o.x-e.x,o.z-e.z)<28)o.aware=true;
  G.pop(String(Math.round(dmg)),e.bx,e.by+T.s*1.25,e.bz,head?'hs':'');G.hitm(head);sfx(head?'head':'thunk');FX.spark(e.bx,e.by+T.s*(head?1.05:.75),e.bz,head?12:5,3,2.4,1.2,3);G.tgt(T.name,e.hp/e.max);
  if(!T.boss||head){e.kx+=kx;e.kz+=kz}if((dmg>18||head)&&!T.boss){e.stag=Math.max(e.stag,head?.5:.22);e.ch.play('hitq')}if(e.st=='draw'&&!T.boss){e.st='cool';e.t=.9}
  if(e.immortal&&e.hp<e.max*e.immortal){e.hp=e.max*e.immortal}else if(e.hp<=0)defeat(e)}
 function defeat(e){e.alive=false;e.dieT=2.6;e.ch.pose='slip';e.hp=0;G.addXp(e.T.xp);G.pop('+'+e.T.xp+' punya',e.bx,e.by+e.T.s*1.5,e.bz,'xp');const n=Math.min(8,e.stuckN+(e.T.kit.includes('quiver')?3+(R(4)|0):R()<.35?2:0));if(n>0)drop(e.x+R(-.6,.6),e.z+R(-.6,.6),n);if(R()<.13)drop(e.x+R(-1,1),e.z+R(-1,1),0,true);FX.dust(e.x,e.y,e.z,10);e.onDefeat&&e.onDefeat(e);G.QS.onDefeat&&G.QS.onDefeat(e)}
 function explode(x,y,z,rad,dmg,big){for(const e of enemies){if(!e.alive)continue;const d=Math.hypot(e.bx-x,e.by+e.T.s*.7-y,e.bz-z);if(d<rad){const k=d||1;let v=dmg*(1-.7*d/rad);if(e.hitMod)v=e.hitMod(e,{kind:big?4:1},v,false);damage(e,v,false,(e.bx-x)/k*6,(e.bz-z)/k*6);e.stag=Math.max(e.stag,big?1.6:.8)}}
  FX.boom(x,y,z,rad*.55,...(big?[5,1.6,6]:[5,1.8,.35]));if(big){FX.ring(x,y+.4,z,rad,5,2,6,90);FX.boom(x,y+3,z,rad*.4,6,5,6)}sfx('boom',big?1.3:1);const pd=Math.hypot(P.x-x,P.z-z);G.shake(clamp((big?16:7)/(pd+1),0,.6))}
 const dirY=(d,a,out)=>{const c=Math.cos(a),s=Math.sin(a);return out.set(d.x*c+d.z*s,d.y,-d.x*s+d.z*c)};
 function shoot(draw){let kind=P.astra;const as=ASTRAS[kind];
  if(kind>0){if(P.tej<as.cost){kind=0;G.toast('Not enough Tej for '+as.name)}else if((P.cd[as.id]||0)>G.t){kind=0;G.toast(as.name+' is resting')}else if(kind==4&&draw<.98){kind=0;G.toast('Pashupata needs a full draw')}else{P.tej-=as.cost;if(as.cd)P.cd[as.id]=G.t+as.cd;sfx('astra')}}
  P.arrows--;const o=G.muzzle(v1),d=G.camD,sp=lerp(36,98,draw)*(kind==2?1.2:1),dmg=lerp(9,46,Math.pow(draw,1.4))*(1+.04*(S.lvl-1)),col=kind?ASTRAS[kind].col:null;
  const one=(dd,k=1)=>arrow({x:o.x,y:o.y,z:o.z,vx:dd.x*sp,vy:dd.y*sp,vz:dd.z*sp,own:0,kind:kind==3?0:kind,dmg:dmg*k,draw,grav:kind==2?0:1,col,glow:kind?1:0});
  if(kind==3)for(let i=-4;i<=4;i++){dirY(d,i*.034,v2);v2.y+=R(-.008,.02);one(v2,.8)}else one(d);
  sfx('twang',.9,draw);sfx('whoosh',.45);if(kind==1)sfx('fire');if(kind==2)sfx('wind');G.QS.onShot&&G.QS.onShot(kind)}
 function foeShoot(e,o={}){const s=e.T.s,ox=e.bx,oy=e.by+.9*s,oz=e.bz,v=o.v||54,d0=Math.hypot(P.x-ox,P.z-oz),t0=d0/v,lead=[.45,.8,1][S.diff],tx=P.x+P.vx*t0*lead,tz=P.z+P.vz*t0*lead,hx=tx-ox,hz=tz-oz,hd=Math.hypot(hx,hz)||1,tt=hd/v,err=D().err*(o.err||1);
  const yaw=Math.atan2(hx,hz)+gauss()*err,vy=(P.y+1.15-oy+.5*GR*tt*tt)/tt+gauss()*err*v*.6;arrow({x:ox+Math.sin(yaw)*.7,y:oy,z:oz+Math.cos(yaw)*.7,vx:Math.sin(yaw)*v,vy,vz:Math.cos(yaw)*v,own:1,dmg:(o.dmg||e.T.dmg)*D().dmg,col:o.col||[1,.55,.45],home:o.home||0,glow:o.home?1:0,grav:o.home?0:1});if(d0<70)sfx('twang',clamp(18/(d0+4),.1,.6))}
 // ---------- things on the ground to pick up
 const bg=mergeGeometries([0,1,2,3].map(i=>cg(new THREE.CylinderGeometry(.012,.012,.8,4).rotateZ(.5+i*.12).rotateY(i*.9).translate(0,.3,0),i%2?'#f4f0e6':'#cdb38a')).concat([cg(new THREE.TorusGeometry(.05,.015,5,8).rotateX(1.57).translate(.12,.28,0),'#c8402c')])),hg=cg(new THREE.SphereGeometry(.16,8,6).translate(0,.25,0),'#3ddc6a'),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),hm=new THREE.MeshBasicMaterial({color:new THREE.Color(.6,3,1)});
 function drop(x,z,n,herb){const m=new THREE.Mesh(herb?hg:bg,herb?hm:pm);m.position.set(x,W.floor(x,z),z);m.rotation.y=R(6);scene.add(m);G.picks.push({x,z,y:m.position.y,n,herb,m,t:G.t+120})}
 let nearN=0;
 function pickNear(auto){if(P.dead)return 0;const r=auto?1.5:2.3,max=G.stats().ar;let n=0;for(const a of arrows)if(a.live&&a.stuck&&P.arrows<max&&Math.abs(a.x-P.x)<r&&Math.abs(a.z-P.z)<r&&a.y-P.y<3.4&&a.y-P.y>-1.5){a.live=false;P.arrows++;n++}
  for(let i=G.picks.length-1;i>=0;i--){const p=G.picks[i];if(Math.hypot(p.x-P.x,p.z-P.z)<r+.4){if(p.herb){const s=G.stats();if(P.hp>=s.hp)continue;P.hp=Math.min(s.hp,P.hp+28);G.pop('+28 Prana',p.x,p.y+1,p.z,'xp')}else{if(P.arrows>=max)continue;const k=Math.min(p.n,max-P.arrows);P.arrows+=k;n+=k}scene.remove(p.m);G.picks.splice(i,1);if(p.herb)sfx('pick')}}
  if(n){sfx('pick');G.pop('+'+n+(n>1?' arrows':' arrow'),P.x,P.y+2,P.z,'xp')}return n}
 // ---------- foes
 const geoC={},kitMt=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.38}),kitMa=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
 const KIT={helmet:[2,kitMt,()=>mergeGeometries([cg(new THREE.SphereGeometry(.128,12,8,0,6.283,0,1.75).scale(1,1,1.06).translate(0,.17,-.004),'#7d838c'),cg(new THREE.ConeGeometry(.025,.1,6).translate(0,.34,0),'#b9bec6'),cg(new THREE.BoxGeometry(.022,.1,.02).translate(0,.13,.125),'#7d838c')])],
  crown:[2,kitMt,()=>mergeGeometries([cg(new THREE.CylinderGeometry(.1,.094,.055,16,1,true).translate(0,.215,0),'#e0a93a'),...[0,1,2,3,4,5,6].map(i=>cg(new THREE.ConeGeometry(.022,i?.08:.15,5).translate(Math.sin(i/7*6.283)*.096,i?.28:.31,Math.cos(i/7*6.283)*.096),'#e0a93a'))])],
  horns:[2,kitMa,()=>mergeGeometries([1,-1].map(s=>cg(new THREE.ConeGeometry(.032,.2,6).rotateZ(-s*.6).translate(s*.1,.27,.02),'#e8e0cc')))],
  sword:[6,kitMt,()=>mergeGeometries([cg(new THREE.BoxGeometry(.012,.05,.62).translate(0,-.2,.38),'#d5dae2'),cg(new THREE.BoxGeometry(.12,.03,.03).translate(0,-.2,.07),'#b08a3a'),cg(new THREE.CylinderGeometry(.014,.014,.11,6).rotateX(1.57).translate(0,-.2,.01),'#3a2616')])],
  shield:[1,kitMt,()=>mergeGeometries([cg(new THREE.CylinderGeometry(.25,.25,.03,18).rotateX(1.57).translate(.13,.13,.21),'#8a6a3a'),cg(new THREE.SphereGeometry(.07,10,6).scale(1,1,.5).translate(.13,.13,.23),'#d5c08a'),cg(new THREE.TorusGeometry(.24,.016,5,18).translate(.13,.13,.225),'#d5c08a')])],
  bow:[4,kitMa,()=>mergeGeometries([G.bowGeo('#5a3a20').toNonIndexed(),cg(new THREE.CylinderGeometry(.004,.004,1.28,3).rotateX(1.57).translate(0,-.05,0),'#eee')])],
  quiver:[1,kitMa,()=>mergeGeometries([cg(new THREE.CylinderGeometry(.06,.045,.5,8).rotateZ(-.5).translate(.05,.14,-.14),'#6a3a1e'),...[0,1,2].map(i=>cg(new THREE.CylinderGeometry(.008,.008,.3,4).rotateZ(-.5).translate(.18+i*.012,.38,-.14+i*.02-.02),'#e8e2d0'))])],
  mace:[6,kitMt,()=>mergeGeometries([cg(new THREE.CylinderGeometry(.018,.022,.7,6).rotateX(1.57).translate(0,-.2,.36),'#4a3220'),cg(new THREE.SphereGeometry(.11,10,8).translate(0,-.2,.76),'#70757d'),...[0,1,2,3,4,5].map(i=>cg(new THREE.ConeGeometry(.03,.07,5).rotateZ(i*1.047).translate(Math.sin(-i*1.047)*.12,-.2+Math.cos(i*1.047)*.12,.76),'#9aa0a8'))])],
  hide:[1,kitMa,()=>cg(new THREE.TorusGeometry(.14,.035,6,16).scale(1,1.3,.8).rotateZ(.7).translate(0,.14,0),'#c98a2e')]};
 const kitG={};function kit(ch,n){const k=KIT[n];if(!k)return;const m=new THREE.Mesh(kitG[n]||(kitG[n]=k[2]()),k[1]);m.castShadow=true;ch.b[k[0]].add(m)}
 G.kit=kit;G.look=name=>{const L=LOOKS[name];return{...L,...(geoC[name]||(geoC[name]={_g0:charGeo(L),_g1:charGeo({...L,lod:1})}))}};
 function spawn(type,x,z,o={}){const T=FOES[type],ch=new Char({...G.look(T.look),scale:T.s});scene.add(ch.g);T.kit.forEach(k=>kit(ch,k));const hpv=T.hp*(T.boss?lerp(1,D().hp,.6):D().hp)*(o.hpK||1);
  const e={type,T,ch,x,z,y:W.floor(x,z),bx:x,by:0,bz:z,yaw:o.yaw||0,hp:hpv,max:hpv,alive:true,aware:!!o.aware,sight:o.sight||(T.rng?48:34),st:'chase',t:R(.4,2),t0:1,stag:0,kx:0,kz:0,flank:R(-.8,.8),strafe:R()<.5?1:-1,shield:T.kit.includes('shield'),stuckN:0,dieT:0,rock:R(3,6),tp:R(5,9),...o};e.by=e.y;
  if(type=='rath'){e.car=makeChariot('#27325c','#8a8fa3','#5a4030','#1d2a52',2);e.car.g.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(e.car.g);e.ang=R(6.283);e.dir=R()<.5?1:-1;e.cx=x;e.cz=z;e.cyaw=0}
  ch.g.position.set(x,e.y,z);ch.g.rotation.y=e.yaw;enemies.push(e);return e}
 function gone(e){e.ch.dispose();if(e.car)scene.remove(e.car.g)}
 function clear(f){for(let i=enemies.length-1;i>=0;i--)if(!f||f(enemies[i])){gone(enemies[i]);enemies.splice(i,1)}}
 // rocks thrown by rakshasas, and arrow rain
 const rocks=[],rgeo=new THREE.IcosahedronGeometry(.5,1),rmat=new THREE.MeshStandardMaterial({color:0x7d776c,roughness:1}),strikes=[];
 function rock(e){const m=new THREE.Mesh(rgeo,rmat);m.castShadow=true;scene.add(m);const ox=e.x,oy=e.y+e.T.s*1.3,oz=e.z,tx=P.x+P.vx*.8,tz=P.z+P.vz*.8,d=Math.hypot(tx-ox,tz-oz),t=clamp(d/17,.8,2.2);rocks.push({m,x:ox,y:oy,z:oz,vx:(tx-ox)/t,vz:(tz-oz)/t,vy:(P.y-oy+.5*GR*t*t)/t,dmg:e.T.dmg*.9*D().dmg});e.ch.play('smash');sfx('roar',.5);FX.ring(tx,W.floor(tx,tz)+.2,tz,1.6,4,.6,.3,22)}
 function strike(x,z,delay,rad,dmg){strikes.push({x,z,y:W.floor(x,z),t:delay,rad,dmg,n:0})}
 function melee(){const f0=Math.sin(P.yaw),f1=Math.cos(P.yaw);let hit=0;for(const e of enemies){if(!e.alive)continue;const dx=e.bx-P.x,dz=e.bz-P.z,d=Math.hypot(dx,dz);if(d<2.1+e.T.s*.35&&(dx*f0+dz*f1)/(d||1)>.15){damage(e,(15+2*S.lvl)*(e.strikeK||1),false,dx/d*5,dz/d*5);if(!e.T.boss)e.stag=Math.max(e.stag,.7);e.onStrike&&e.onStrike(e);hit++}}if(hit)G.shake(.12)}
 function move(e,mx,mz,sp,dt){e.x+=(mx*sp+e.kx)*dt;e.z+=(mz*sp+e.kz)*dt;e.kx=damp(e.kx,0,5,dt);e.kz=damp(e.kz,0,5,dt);const rr0=.3*e.T.s;for(const c of W.cols){const dx=e.x-c.x,dz=e.z-c.z,rr=c.r+rr0;if(Math.abs(dx)<rr&&Math.abs(dz)<rr){const d=Math.hypot(dx,dz)||.01;if(d<rr){e.x=c.x+dx/d*rr;e.z=c.z+dz/d*rr}}}
  const pd=Math.hypot(e.x-P.x,e.z-P.z);if(pd<.85&&pd>.01){e.x=P.x+(e.x-P.x)/pd*.85;e.z=P.z+(e.z-P.z)/pd*.85}e.x=clamp(e.x,-440,440);e.z=clamp(e.z,-440,440);e.y=W.floor(e.x,e.z);e.bx=e.x;e.by=e.y;e.bz=e.z}
 function ai(e,dt){const T=e.T,dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz)||1,ux=dx/dist,uz=dz/dist,Dk=D(),ch=e.ch;
  if(!e.aware){if(dist<e.sight&&!P.dead)e.aware=true;else{ch.sp=0;if(e.car)car(e,dt,false);else move(e,0,0,0,dt);return}}
  if(e.stag>0){e.stag-=dt;ch.sp=0;ch.draw=0;if(e.car)car(e,dt,true);else move(e,0,0,0,dt);return}
  if(e.ai&&e.ai(e,dt,dist,ux,uz)===true)return;
  let mx=0,mz=0,sp=T.spd,face=Math.atan2(dx,dz);
  if(P.dead){ch.sp=0;ch.pose='idle';move(e,0,0,0,dt);return}
  if(e.car){car(e,dt,true);shooter(e,dt,dist,T,Dk);ch.g.rotation.y=face;ch.sp=0;return}
  if(T.atk&&!e.ranged){const [rng,wind,cool]=T.atk;
   if(e.st=='wind'){e.t-=dt;if(e.t<=0){if(dist<rng+.8)G.hurt(T.dmg*Dk.dmg,ux,uz,T.s>1.7?9:5);sfx('swing',clamp(10/dist,0,.7));if(T.s>1.7){FX.dust(e.x+ux*1.5,e.y,e.z+uz*1.5,10,1.4);G.shake(clamp(3/dist,0,.3))}e.st='cool';e.t=cool*Dk.react}}
   else if(e.st=='cool'){e.t-=dt;if(e.t<=0)e.st='chase';if(dist<rng*.8){mx=-ux*.4;mz=-uz*.4}}
   else if(dist<rng){e.st='wind';e.t=wind*Dk.react;ch.play(T.s>1.7?'smash':'slash');FX.glow(e.x+ux*.5,e.y+T.s*1.1,e.z+uz*.5,4,.6,.3,.5,.3)}
   else{const a=face+e.flank*clamp((dist-4)/9,0,1);mx=Math.sin(a);mz=Math.cos(a)}
   if(e.type=='rak'){e.tp-=dt;e.rock-=dt;if(e.tp<=0&&dist>9&&dist<70&&e.st=='chase'){FX.smoke(e.x,e.y+1,e.z,16,1.6,.07);sfx('tele',.8);const a=P.yaw+Math.PI+R(-1.1,1.1);e.x=P.x+Math.sin(a)*R(6,8);e.z=P.z+Math.cos(a)*R(6,8);e.y=W.floor(e.x,e.z);FX.smoke(e.x,e.y+1,e.z,16,1.6,.07);e.tp=R(6,10)*Dk.react;e.st='cool';e.t=.75}else if(e.rock<=0&&dist>12&&dist<45&&e.st=='chase'){rock(e);e.rock=R(4.5,7)*Dk.react;e.st='cool';e.t=.8}}
   ch.pose=e.shield&&e.st!='wind'&&dist<16?'guard':'idle'}
  else if(T.rng){const [r0,r1]=T.rng;shooter(e,dt,dist,T,Dk);if(dist<r0){mx=-ux;mz=-uz}else if(dist>r1){mx=ux;mz=uz}else{mx=-uz*e.strafe;mz=ux*e.strafe;sp*=.6;if(R()<dt*.35)e.strafe*=-1}if(e.st=='draw'){mx*=.25;mz*=.25}}
  move(e,mx,mz,sp,dt);e.yaw+=angd(e.yaw,face)*Math.min(1,dt*8);ch.sp=Math.hypot(mx,mz)*sp}
 function shooter(e,dt,dist,T,Dk){const ch=e.ch;e.t-=dt;if(e.st=='draw'){ch.pose='bow';ch.draw=1-clamp(e.t/e.t0,0,1);ch.pitch=clamp((P.y-e.by)/dist,-.5,.5);if(e.t<.25&&!e.gl){e.gl=1;FX.glow(e.bx,e.by+e.T.s*.95,e.bz,4,1,.4,.4,.25)}if(e.t<=0){e.gl=0;if(e.burst>0){e.burst--;foeShoot(e,e.shot);e.t=e.burst?.22:R(T.cd[0],T.cd[1])*Dk.react;if(!e.burst)e.st='cool'}else{foeShoot(e,e.shot);e.st='cool';e.t=R(T.cd[0],T.cd[1])*Dk.react}}}
  else{ch.pose='idle';ch.draw=0;if(e.t<=0&&dist<T.rng[1]+16){e.st='draw';e.t=e.t0=(e.drawT||1)*Dk.react;if(e.bursts)e.burst=e.bursts}}}
 function car(e,dt,go){const RAD=23,T=e.T;let step=0;if(go){e.cx=damp(e.cx,P.x,.7,dt);e.cz=damp(e.cz,P.z,.7,dt);e.ang+=e.dir*T.spd/RAD*dt;const tx=e.cx+Math.sin(e.ang)*RAD,tz=e.cz+Math.cos(e.ang)*RAD,ddx=tx-e.x,ddz=tz-e.z,dl=Math.hypot(ddx,ddz)||1;step=Math.min(dl,T.spd*1.2*dt);e.x+=ddx/dl*step;e.z+=ddz/dl*step;e.cyaw+=angd(e.cyaw,Math.atan2(ddx,ddz))*Math.min(1,dt*4);if(R()<dt*8)FX.dust(e.x,e.y,e.z,1,.9)}
  e.x=clamp(e.x,-435,435);e.z=clamp(e.z,-435,435);e.y=W.floor(e.x,e.z);e.car.g.position.set(e.x,e.y,e.z);e.car.g.rotation.y=e.cyaw;for(const w of e.car.wheels)w.rotation.x+=step/.92;e.bx=e.x-Math.sin(e.cyaw)*.3;e.bz=e.z-Math.cos(e.cyaw)*.3;e.by=e.y+1.05;e.ch.g.position.set(e.bx,e.by,e.bz)}
 // ---------- every frame
 let fr=0,pickT=0;const cam=G.camera;
 function update(dt){fr++;
  // arrows
  let n=0,stuckN=0;for(const a of arrows){if(!a.live)continue;a.age+=dt;
   if(a.stuck){stuckN++;if(a.age>150)a.live=false}
   else{if(a.age>8){a.live=false;continue}if(a.home&&a.age<2.6&&!P.dead){const sp=Math.hypot(a.vx,a.vy,a.vz),tx=P.x-a.x,ty=P.y+1.1-a.y,tz=P.z-a.z,tl=Math.hypot(tx,ty,tz)||1,k=Math.min(1,a.home*dt);a.vx=lerp(a.vx,tx/tl*sp,k);a.vy=lerp(a.vy,ty/tl*sp,k);a.vz=lerp(a.vz,tz/tl*sp,k)}
    const sp=Math.hypot(a.vx,a.vy,a.vz),steps=Math.max(1,Math.ceil(sp*dt/.45)),h=dt/steps;for(let s=0;s<steps&&a.live&&!a.stuck;s++){const ox=a.x,oy=a.y,oz=a.z;a.vy-=GR*a.grav*h;if(a.own==0&&G.wind){const r0=-Math.cos(P.yaw),r1=Math.sin(P.yaw);a.vx+=r0*G.wind*h;a.vz+=r1*G.wind*h}a.x+=a.vx*h;a.y+=a.vy*h;a.z+=a.vz*h;if(hitTest(a,ox,oy,oz))break}
    if(a.live&&a.glow&&a.col)FX.glow(a.x,a.y,a.z,a.col[0],a.col[1],a.col[2],a.kind==4?.7:.32,.28);if(!a.live)continue}
   dm.position.set(a.x,a.y,a.z);v1.set(a.vx,a.vy,a.vz).normalize();dm.quaternion.setFromUnitVectors(fw,v1);dm.scale.setScalar(a.glow?1.25:1);dm.updateMatrix();AM.setMatrixAt(n,dm.matrix);if(a.col)cc.setRGB(a.col[0],a.col[1],a.col[2]);else cc.setRGB(1,1,1);AM.setColorAt(n,cc);n++}
  AM.count=n;AM.instanceMatrix.needsUpdate=true;if(AM.instanceColor)AM.instanceColor.needsUpdate=true;
  if(stuckN>170){let old=null;for(const b of arrows)if(b.live&&b.stuck&&(!old||b.age>old.age))old=b;if(old)old.live=false}
  // pick-ups
  if(fr%6==0){nearN=0;for(const a of arrows)if(a.live&&a.stuck&&Math.abs(a.x-P.x)<2.3&&Math.abs(a.z-P.z)<2.3&&a.y-P.y<3.4)nearN++;for(const p of G.picks)if(Math.hypot(p.x-P.x,p.z-P.z)<2.7)nearN++}
  for(let i=G.picks.length-1;i>=0;i--){const p=G.picks[i];p.m.rotation.y+=dt;if(R()<dt*2.5)FX.glow(p.x,p.y+.5,p.z,p.herb?.4:3,p.herb?3:2.2,.5,.22,.5);if(G.t>p.t){scene.remove(p.m);G.picks.splice(i,1)}}
  pickT-=dt;if((D().auto||G.autoPick)&&pickT<=0){pickT=.2;pickNear(true)}
  // foes
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],cd=Math.hypot(e.x-cam.position.x,e.z-cam.position.z);
   if(!e.alive){e.dieT-=dt;e.ch.update(dt,G.t);if(e.dieT<=0){FX.smoke(e.bx,e.by+.3,e.bz,8,1,.3);gone(e);enemies.splice(i,1)}continue}
   ai(e,dt);if(!e.car){e.ch.g.position.set(e.x,e.y,e.z);e.ch.g.rotation.y=e.yaw}e.ch.lod(cd>13);e.ch.g.visible=cd<190;if(cd<90||fr%3==0)e.ch.update(cd<90?dt:dt*3,G.t)}
  for(let i=0;i<enemies.length;i++){const a=enemies[i];if(!a.alive||a.car)continue;for(let j=i+1;j<enemies.length;j++){const b=enemies[j];if(!b.alive||b.car)continue;const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;if(d2<1.1&&d2>.0001){const d=Math.sqrt(d2),k=(1.05-d)*.5/d;a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k}}}
  // rocks and rain
  for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];r.vy-=GR*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.m.position.set(r.x,r.y,r.z);r.m.rotation.x+=dt*5;if(r.y<=W.floor(r.x,r.z)+.3){const d=Math.hypot(P.x-r.x,P.z-r.z);if(d<3.3)G.hurt(r.dmg*(1-d/5),(P.x-r.x)/(d||1),(P.z-r.z)/(d||1),7);FX.dust(r.x,r.y,r.z,18,2);FX.spark(r.x,r.y+.3,r.z,10,.7,.6,.5,6);sfx('thunk',clamp(12/(d+1),0,1));G.shake(clamp(3/(d+1),0,.35));scene.remove(r.m);rocks.splice(i,1)}}
  for(let i=strikes.length-1;i>=0;i--){const s=strikes[i];s.t-=dt;s.n-=dt;if(s.n<=0&&s.t>0){s.n=.22;FX.ring(s.x,s.y+.15,s.z,s.rad*.5,5,.5,.25,26)}if(s.t<=0){for(let k=0;k<7;k++){const a=R(6.283),r=R(s.rad);arrow({x:s.x+Math.sin(a)*r,y:s.y+26+R(6),z:s.z+Math.cos(a)*r,vx:0,vy:-70,vz:.01,own:2,dmg:0,col:[1,.5,.4]})}const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<s.rad)G.hurt(s.dmg*D().dmg,0,0,0);G.later(.35,()=>{FX.dust(s.x,s.y,s.z,16,s.rad*.5);sfx('ground',clamp(14/(d+1),0,1))});strikes.splice(i,1)}}}
 return{update,shoot,spawn,clear,drop,pickNear,nearPick:()=>nearN,stuck:()=>arrows.filter(a=>a.live&&a.stuck),melee,foeShoot,explode,strike,damage,arrow,defeat,
  clearArrows(){for(const a of arrows)a.live=false},reset(){clear();for(const r of rocks)scene.remove(r.m);rocks.length=0;strikes.length=0}}}
