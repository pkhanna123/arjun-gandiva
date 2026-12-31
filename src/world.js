// The land: hills, roads, sky, grass, trees, and every place Arjun visits
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {R,pick,clamp,lerp,smooth,fbm,ptx,cv,tx} from './tex.js';
import pGrass from './photo/g_grass.jpg';import pDirt from './photo/g_dirt.jpg';import pRock from './photo/g_rock.jpg';
import pStone from './photo/stone.jpg';import pStoneN from './photo/stone_n.jpg';import pBark from './photo/bark.jpg';import pBarkN from './photo/bark_n.jpg';import pPlaster from './photo/plaster.jpg';import pPlasterN from './photo/plaster_n.jpg';
import TREES from './tree/trees.json';import leafAsh from './tree/ash.png';import leafOak from './tree/oak.png';
import sGold from './sky/gold.jpg';import sNoon from './sky/noon.jpg';

export const HALF=450,NC=180,CELL=5,LIM=428;
export const SITES={camp:{x:0,z:260,r:48,h:2,name:'Pandava Camp'},guru:{x:-270,z:110,r:72,h:3,name:"Drona's Gurukul"},sway:{x:-260,z:-200,r:42,h:4,name:'Panchala Swayamvar'},khan:{x:280,z:140,r:95,h:2,soft:.8,name:'Khandava Forest'},indra:{x:290,z:-260,r:34,h:36,name:'Indrakila Peak'},kuru:{x:0,z:-130,r:160,h:0,name:'Kurukshetra'}};
export const ROADS=[[[0,255],[0,150],[0,40]],[[0,250],[-140,205],[-268,150]],[[-270,60],[-275,-60],[-262,-165]],[[-225,-200],[-150,-172]],[[0,250],[150,215],[228,152]],[[150,-180],[232,-232],[288,-258]]];
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
export const roadD=(x,z)=>{let d=1e9;for(const r of ROADS)for(let i=1;i<r.length;i++)d=Math.min(d,segD(x,z,r[i-1],r[i]));return d};
function raw(x,z){let h=fbm(x*.008+7,z*.008+3,4)*28-7;h+=smooth(385,455,Math.max(Math.abs(x),Math.abs(z)))*48;const m=SITES.indra;h+=48*Math.exp(-((x-m.x)**2+(z-m.z)**2)/(2*92*92));
 for(const k in SITES){const s=SITES[k],w=(1-smooth(s.r,s.r+45,Math.hypot(x-s.x,z-s.z)))*(s.soft||1);h=lerp(h,s.h+(s.soft?fbm(x*.03,z*.03,2)*3:0),w)}
 const rd=roadD(x,z);if(rd<14)h=lerp(h,h-.25,1-smooth(3,14,rd));return h}

const C=new THREE.Color();
function col(g,c){if(g.index)g=g.toNonIndexed();C.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
export const box=(w,h,d,x,y,z,c='#fff',ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y+h/2,z);return col(g,c)};
export const cyl=(rt,rb,h,x,y,z,c='#fff',seg=12)=>{const g=new THREE.CylinderGeometry(rt,rb,h,seg);g.translate(x,y+h/2,z);return col(g,c)};
export const sph=(r,x,y,z,c='#fff',sx=1,sy=1,sz=1,seg=12)=>{const g=new THREE.SphereGeometry(r,seg,Math.max(6,seg-4));g.scale(sx,sy,sz);g.translate(x,y,z);return col(g,c)};
export const tor=(r,t,x,y,z,c='#fff',ax='y',seg=20)=>{const g=new THREE.TorusGeometry(r,t,8,seg);if(ax=='y')g.rotateX(Math.PI/2);if(ax=='x')g.rotateY(Math.PI/2);g.translate(x,y,z);return col(g,c)};
const tilt=(g,rx,rz,x,y,z)=>{g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);return g};
function wuv(g,s){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));if(ay>ax&&ay>az)u.setXY(i,p.getX(i)*s,p.getZ(i)*s);else if(ax>az)u.setXY(i,p.getZ(i)*s,p.getY(i)*s);else u.setXY(i,p.getX(i)*s,p.getY(i)*s)}return g}
const WUV={stone:.22,plaster:.3,wood:.5,rock:.16,thatch:.45};
let MATS=null;const uT={value:0};
function mats(){if(MATS)return MATS;const S=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,...o});
 const flag=S({side:THREE.DoubleSide,roughness:.8});flag.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*sin(uT*4.+uv.x*7.+position.y*2.)*.2*uv.x;transformed.y+=sin(uT*2.6+uv.x*5.)*.08*uv.x;')};
 return MATS={stone:S({map:ptx(pStone),normalMap:ptx(pStoneN,1,false)}),plaster:S({map:ptx(pPlaster),normalMap:ptx(pPlasterN,1,false)}),thatch:S({map:ptx(pPlaster),roughness:1}),wood:S({map:ptx(pBark),normalMap:ptx(pBarkN,1,false),roughness:.8}),rock:S({map:ptx(pRock),roughness:.95}),
  cloth:S({side:THREE.DoubleSide,roughness:.9}),flag,gold:S({metalness:1,roughness:.3,color:'#e0a93a'}),metal:S({metalness:.85,roughness:.42,color:'#8a8d94'}),oil:new THREE.MeshStandardMaterial({color:'#090604',metalness:1,roughness:.04}),hide:S({roughness:.7}),
  ember:new THREE.MeshBasicMaterial({color:new THREE.Color(5,1.4,.2)})}}
export function builder(){const parts={};return{parts,add(k,...gs){(parts[k]||(parts[k]=[])).push(...gs)},put(k,gs,x,y,z,ry=0){for(const g of gs){if(ry)g.rotateY(ry);g.translate(x,y,z);(parts[k]||(parts[k]=[])).push(g)}},
 build(parent,shadow=true){const M=mats(),out=[];for(const k in parts){if(WUV[k])parts[k].forEach(g=>wuv(g,WUV[k]));const m=new THREE.Mesh(mergeGeometries(parts[k]),M[k]);m.castShadow=shadow&&k!='oil'&&k!='ember';m.receiveShadow=true;parent.add(m);out.push(m)}return out}}}
// a horse, standing; nose towards +z
function horse(B,x,z,c){const d='#2a2018';B.add('hide',sph(.5,x,1.28,z,c,.62,.66,1.5,14),tilt(col(new THREE.CylinderGeometry(.2,.3,.95,10),c),.75,0,x,1.78,z+.78),sph(.24,x,2.1,z+1.2,c,.8,.85,1.6,10),sph(.2,x,1.22,z-.75,d,.5,1.6,.6,8),tilt(col(new THREE.BoxGeometry(.07,.75,.3),d),.75,0,x,1.95,z+.6));for(const [lx,lz] of [[.2,.52],[-.2,.52],[.2,-.5],[-.2,-.5]])B.add('hide',cyl(.085,.065,1.05,x+lx,0,z+lz,c,8),cyl(.085,.09,.12,x+lx,0,z+lz,d,8));for(const s of [1,-1])B.add('hide',sph(.06,x+s*.11,2.3,z+1.08,c,.6,1.5,.6,6))}
// a war chariot; yoke towards +z. Returns the group and its two wheels (to spin)
export function makeChariot(c1='#b3251e',c2='#e8b23a',hc='#efe9df',flagC='#f08a1c',nh=2){const G=new THREE.Group(),B=builder();
 B.add('wood',box(2.1,.2,2.9,0,.95,0,'#7a5230'),box(.12,.7,2.9,1.0,1.15,0,'#6b4426'),box(.12,.7,2.9,-1.0,1.15,0,'#6b4426'),box(2.1,.9,.12,0,1.15,-1.4,'#6b4426'),box(.16,.16,3.4,0,.9,3,'#5a3a20'),box(2.6,.14,.16,0,1.5,4.3,'#5a3a20'),cyl(.09,.09,2.7,0,-1.35,0,'#3a2616',8).rotateZ(Math.PI/2).translate(0,.95,0));
 B.add('cloth',box(2.2,.5,.1,0,1.2,-1.47,c1),box(.1,.5,2.9,1.08,1.2,0,c1),box(.1,.5,2.9,-1.08,1.2,0,c1),box(2.3,.1,2.2,0,3.3,-.3,c1),cyl(0,1.5,.7,0,3.4,-.3,c2,4).rotateY(Math.PI/4));
 for(const [px,pz] of [[.95,.7],[-.95,.7],[.95,-1.3],[-.95,-1.3]])B.add('gold',cyl(.05,.05,2.2,px,1.15,pz,'#fff',8));B.add('gold',cyl(.04,.04,2.6,0,4,-1.3,'#fff',8),sph(.14,0,6.65,-1.3,'#fff'),box(2.24,.07,.07,0,1.72,-1.47,'#fff'),box(.07,.07,2.95,1.08,1.72,0,'#fff'),box(.07,.07,2.95,-1.08,1.72,0,'#fff'));
 const f=new THREE.PlaneGeometry(1.7,1,8,3);f.translate(.85,6.05,-1.3);B.add('flag',col(f,flagC));
 for(let i=0;i<nh;i++)horse(B,(i-(nh-1)/2)*1.05,3.9,hc);B.build(G);
 const wheels=[1,-1].map(s=>{const W=builder();W.add('wood',tor(.92,.085,0,0,0,'#4a2e18','x',22),cyl(.16,.16,.3,0,-.15,0,'#3a2616',10).rotateZ(Math.PI/2));for(let i=0;i<4;i++)W.add('wood',box(.07,1.8,.09,0,-.9,0,'#6b4426').rotateX(i*Math.PI/4));W.add('gold',tor(.2,.04,0,0,0,'#fff','x',12));const g=new THREE.Group();W.build(g);g.position.set(s*1.3,.95,0);G.add(g);return g});
 return{g:G,wheels}}

export function buildWorld(scene,renderer,Q){
 const W={cols:[],pads:[],racks:[],fires:[],practice:[],SITES,ROADS,uT};
 // ---- heights
 const N1=NC+1,HG=new Float32Array(N1*N1);for(let j=0;j<N1;j++)for(let i=0;i<N1;i++)HG[j*N1+i]=raw(-HALF+i*CELL,-HALF+j*CELL);
 const getH=W.getH=(x,z)=>{const fx=clamp((x+HALF)/CELL,0,NC-.001),fz=clamp((z+HALF)/CELL,0,NC-.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=j*N1+i;return lerp(lerp(HG[a],HG[a+1],u),lerp(HG[a+N1],HG[a+N1+1],u),v)};
 W.floor=(x,z)=>{let h=getH(x,z);for(const p of W.pads){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+1.7)h+=p.h*(1-smooth(p.r-.1,p.r+1.6,d))}return h};
 // ---- ground
 const gg=new THREE.PlaneGeometry(HALF*2,HALF*2,NC,NC);gg.rotateX(-Math.PI/2);const gp=gg.attributes.position,mk=new Float32Array(gp.count*3),HD=new Float32Array(N1*N1*4);
 for(let k=0;k<gp.count;k++){gp.setY(k,HG[k]);const x=gp.getX(k),z=gp.getZ(k),i=k%N1,j=k/N1|0,sx=(HG[j*N1+Math.min(NC,i+1)]-HG[j*N1+Math.max(0,i-1)])/(2*CELL),sz=(HG[Math.min(NC,j+1)*N1+i]-HG[Math.max(0,j-1)*N1+i])/(2*CELL);
  const n=fbm(x*.05,z*.05,3),dk=Math.hypot(x-SITES.kuru.x,z-SITES.kuru.z),dc=Math.hypot(x-SITES.camp.x,z-SITES.camp.z),ds=Math.hypot(x-SITES.sway.x,z-SITES.sway.z),dg=Math.hypot(x-SITES.guru.x,z-(SITES.guru.z+10));
  let dirt=Math.max(1-smooth(2.5,8,roadD(x,z)+n*3),(1-smooth(135,185,dk+n*30))*(.55+n*.7),(1-smooth(18,46,dc))*.85,(1-smooth(20,34,ds))*.8,(1-smooth(8,26,dg))*.6);dirt=clamp(dirt+(n-.5)*.35,0,1);
  const rock=clamp(smooth(.42,.85,Math.hypot(sx,sz))+smooth(30,44,HG[k])*.5+smooth(.62,.8,n)*.25,0,1);mk[k*3]=dirt;mk[k*3+1]=rock;mk[k*3+2]=n;HD[k*4]=HG[k];HD[k*4+1]=clamp(1-dirt*1.5-rock*1.6,0,1);HD[k*4+3]=1}
 gg.setAttribute('mk',new THREE.BufferAttribute(mk,3));gg.computeVertexNormals();
 const gm=new THREE.MeshStandardMaterial({map:ptx(pGrass,150),roughness:.96});const tD=ptx(pDirt),tR=ptx(pRock);
 gm.onBeforeCompile=s=>{s.uniforms.tD={value:tD};s.uniforms.tR={value:tR};s.vertexShader='attribute vec3 mk;varying vec3 vMk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMk=mk;');
  s.fragmentShader='uniform sampler2D tD,tR;varying vec3 vMk;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 cg=texture2D(map,vMapUv);cg.rgb*=vec3(1.15,1.5,.7);vec4 cd=texture2D(tD,vMapUv*.83);vec4 cr=texture2D(tR,vMapUv*.31);float big=texture2D(map,vMapUv*.043).g;float dw=smoothstep(.35,.65,vMk.r+(cd.r-.4)*.5);vec4 cl=mix(mix(cg,cd,dw),cr,smoothstep(.4,.7,vMk.g+(cr.g-.35)*.4));cl.rgb*=.72+big*1.1;diffuseColor*=cl;')};
 const ground=new THREE.Mesh(gg,gm);ground.receiveShadow=true;scene.add(ground);
 const hTex=new THREE.DataTexture(HD,N1,N1,THREE.RGBAFormat,THREE.FloatType);hTex.magFilter=hTex.minFilter=renderer.extensions.has('OES_texture_float_linear')?THREE.LinearFilter:THREE.NearestFilter;hTex.needsUpdate=true;
 // ---- grass that follows the camera
 const gU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uCam:{value:new THREE.Vector3()},uT:{value:0},uRg:{value:Q.grassR},uH:{value:null},uTex:{value:null},uL:{value:new THREE.Color(1,1,1)}}]);gU.uH.value=hTex;
 gU.uTex.value=tx(cv(128,128,g=>{for(let i=0;i<22;i++){const x=R(14,114),b=R(-22,22),h=R(60,124),w=R(3,6.5);g.fillStyle=`rgb(${R(150,215)|0},${R(190,255)|0},${R(110,170)|0})`;g.beginPath();g.moveTo(x-w,128);g.quadraticCurveTo(x+b*.3,128-h*.6,x+b,128-h);g.quadraticCurveTo(x+b*.5,128-h*.5,x+w,128);g.fill()}}));
 if(Q.grass){const base=new THREE.PlaneGeometry(1,1);base.translate(0,.5,0);const b2=base.clone().rotateY(Math.PI/2),bg=mergeGeometries([base,b2]),ig=new THREE.InstancedBufferGeometry();ig.index=bg.index;ig.setAttribute('position',bg.attributes.position);ig.setAttribute('uv',bg.attributes.uv);
  const off=new Float32Array(Q.grass*3);for(let i=0;i<Q.grass;i++){off[i*3]=Math.random()*Q.grassR*2;off[i*3+1]=Math.random();off[i*3+2]=Math.random()*Q.grassR*2}ig.setAttribute('off',new THREE.InstancedBufferAttribute(off,3));ig.instanceCount=Q.grass;
  const m=new THREE.ShaderMaterial({uniforms:gU,fog:true,side:THREE.DoubleSide,
   vertexShader:`attribute vec3 off;uniform vec3 uCam;uniform float uT,uRg;uniform sampler2D uH;varying vec2 vUv;varying float vK;
#include <fog_pars_vertex>
void main(){vec2 w=mod(off.xz-uCam.xz+uRg,2.*uRg)-uRg+uCam.xz;vec4 hd=texture2D(uH,((w+${HALF}.)/${CELL}.+.5)/${N1}.);float d=length(w-uCam.xz)/uRg;float sc=(.45+off.y*.75)*smoothstep(.15,.6,hd.g)*smoothstep(1.,.7,d);float a=off.y*40.;float c=cos(a),s=sin(a);vec3 p=position;p.xz=mat2(c,-s,s,c)*p.xz;p.xz*=.55+sc*.5;p.y*=sc*.62;p.x+=sin(uT*1.7+w.x*.35+w.y*.3)*.13*position.y*position.y;vec4 mvPosition=viewMatrix*vec4(w.x+p.x,hd.r+p.y-.03,w.y+p.z,1.);gl_Position=projectionMatrix*mvPosition;vUv=uv;vK=off.y;
#include <fog_vertex>
}`,
   fragmentShader:`uniform sampler2D uTex;uniform vec3 uL;varying vec2 vUv;varying float vK;
#include <fog_pars_fragment>
void main(){vec4 t=texture2D(uTex,vUv);if(t.a<.5)discard;vec3 c=t.rgb*mix(vec3(.07,.11,.03),vec3(.26,.3,.1),vUv.y)*(.8+vK*.45)*uL;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`});const gr=new THREE.Mesh(ig,m);gr.frustumCulled=false;scene.add(gr)}
 // ---- sky dome, sun, fog
 const VT=(1126/2048).toFixed(4),sU={tA:{value:null},tB:{value:null},rA:{value:0},rB:{value:0},f:{value:1},g:{value:1},fogC:{value:new THREE.Color()}};
 const domeM=new THREE.ShaderMaterial({uniforms:sU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tA,tB;uniform float rA,rB,f,g;uniform vec3 fogC;varying vec3 vP;
vec3 pk(sampler2D t,float r,vec3 d){float a=atan(d.x,-d.z)/6.2831853;float el=asin(clamp(d.y,-1.,1.))/3.14159265;float v=clamp((.5-el)/${VT},.002,.998);return texture2D(t,vec2(a+r,1.-v)).rgb;}
void main(){vec3 d=normalize(vP);vec3 c=mix(pk(tA,rA,d),pk(tB,rB,d),f)*g;c=mix(c,fogC,smoothstep(.07,-.01,d.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(3000,40,20),domeM);dome.renderOrder=-2;dome.frustumCulled=false;scene.add(dome);
 const sun=W.sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=Q.shadow>0;if(Q.shadow){sun.shadow.mapSize.set(Q.shadow,Q.shadow);const c=sun.shadow.camera;c.left=c.bottom=-Q.shadowR;c.right=c.top=Q.shadowR;c.near=1;c.far=400;sun.shadow.bias=-.0004;sun.shadow.normalBias=.06}scene.add(sun,sun.target);
 const hemi=W.hemi=new THREE.HemisphereLight(0xbfd4ff,0x8a7a5a,.6);scene.add(hemi);scene.fog=new THREE.FogExp2(0xd9c2a0,.003);W.sunDir=new THREE.Vector3();
 const pm=new THREE.PMREMGenerator(renderer),envS=new THREE.Scene();envS.add(new THREE.Mesh(dome.geometry,domeM));let envRT=null,envF=-9;
 const sky=(src)=>new Promise(res=>new THREE.TextureLoader().load(src,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;res(t)},undefined,()=>res(null)));
 const AZ=-2.05,cA=new THREE.Color(),cB=new THREE.Color();W.tod=-1;W.fogK=1;W.fogBase=new THREE.Color();
 // f: 0 = noon, 1 = golden hour, 2 = last light
 W.setTime=f=>{W.tod=f;const k=clamp(f,0,1),k2=clamp(f-1,0,1),el=lerp(lerp(.95,.27,k),.05,k2),ce=Math.cos(el);W.sunDir.set(Math.sin(AZ)*ce,Math.sin(el),-Math.cos(AZ)*ce);const as=AZ/6.2831853;sU.rA.value=.601-as;sU.rB.value=.605-as;sU.f.value=k;sU.g.value=lerp(lerp(1.35,1.3,k),.42,k2);
  sun.color.copy(cA.setRGB(1,.95,.86)).lerp(cB.setRGB(1,.68,.4),k).lerp(cA.setRGB(1,.36,.2),k2);sun.intensity=lerp(lerp(3.3,3.5,k),.9,k2);hemi.color.copy(cA.setRGB(.75,.83,1)).lerp(cB.setRGB(.95,.8,.72),k).lerp(cA.setRGB(.45,.4,.6),k2);hemi.groundColor.setRGB(.5,.42,.3);hemi.intensity=lerp(lerp(1,.8,k),.42,k2);
  sU.fogC.value.copy(cA.setRGB(.6,.68,.82)).lerp(cB.setRGB(.86,.66,.5),k).lerp(cA.setRGB(.2,.14,.2),k2).multiplyScalar(lerp(.8,.7,k));W.fogBase.copy(sU.fogC.value);scene.fog.color.copy(sU.fogC.value);gU.uL.value.copy(sun.color).multiplyScalar(lerp(lerp(1.5,1.5,k),.55,k2));
  if(Math.abs(f-envF)>.12&&sU.tA.value){envF=f;const o=envRT;envRT=pm.fromScene(envS,0,1,4000);scene.environment=envRT.texture;scene.environmentIntensity=.75;o&&o.dispose()}};
 W.ready=Promise.all([sky(sNoon),sky(sGold)]).then(([a,b])=>{sU.tA.value=a;sU.tB.value=b;envF=-9;W.setTime(W.tod<0?.9:W.tod)});W.setTime(.9);
 // ---- everything built by hand
 const B=builder(),Y=getH,ring=(n,r,f,a0=0)=>{for(let i=0;i<n;i++){const a=a0+i/n*6.283;f(Math.sin(a)*r,Math.cos(a)*r,a,i)}};
 const collide=(x,z,r,h)=>W.cols.push({x,z,r,top:Y(x,z)+h});
 const banner=(x,z,c,h=7,ry=0,c2)=>{const y=Y(x,z);B.put('wood',[cyl(.07,.09,h,0,0,0,'#6b4426',6)],x,y,z);B.put('gold',[sph(.13,0,h,0,'#fff')],x,y,z);const f=new THREE.PlaneGeometry(2.3,1.35,8,3);f.translate(1.15,h-.8,0);B.put('flag',[col(f,c)],x,y,z,ry);if(c2){const e=new THREE.CircleGeometry(.3,14);e.translate(1.1,h-.8,.02);const e2=e.clone().rotateY(Math.PI).translate(2.2,0,0);B.put('flag',[col(e,c2),col(e2,c2)],x,y,z,ry)}};
 const tent=(x,z,c1,c2,ry=0,s=1)=>{const y=Y(x,z)-.1;B.put('cloth',[cyl(3.2*s,3.3*s,1.8*s,0,0,0,c1,14),cyl(0,3.75*s,2.7*s,0,1.8*s,0,c2,14),cyl(3.76*s,3.76*s,.22,0,1.72*s,0,c1,14),box(1.3*s,1.75*s,.12,0,0,3.26*s,'#1c1410')],x,y,z,ry);B.put('gold',[sph(.2*s,0,4.6*s,0,'#fff')],x,y,z);collide(x,z,3.3*s,4.4*s)};
 const fire=(x,z,s=1,pit=true)=>{const y=Y(x,z);if(pit){ring(9,.75*s,(dx,dz)=>B.put('rock',[sph(.24*s,dx,.1,dz,'#8a8680',1.2,.8,1,7)],x,y,z));for(let i=0;i<4;i++)B.put('wood',[tilt(col(new THREE.CylinderGeometry(.07*s,.08*s,1.2*s,6),'#3a2414'),1.25,0,0,.22,0).rotateY(i*.8)],x,y,z);B.put('ember',[sph(.3*s,0,.12,0,'#fff',1,.4,1,8)],x,y,z)}W.fires.push({x,y:y+.25,z,s})};
 const rack=(x,z,ry)=>{const y=Y(x,z);B.put('wood',[box(1.8,.1,.5,0,.9,0,'#6b4426'),box(.1,1.3,.1,.85,0,.2,'#5a3a20'),box(.1,1.3,.1,-.85,0,.2,'#5a3a20'),box(.1,1.3,.1,.85,0,-.2,'#5a3a20'),box(.1,1.3,.1,-.85,0,-.2,'#5a3a20')],x,y,z,ry);for(let i=0;i<5;i++)B.put('hide',[cyl(.13,.11,.75,-.7+i*.35,1,0,'#7a3b1e',8)],x,y,z,ry);for(let i=0;i<20;i++)B.put('cloth',[cyl(.012,.012,.55,-.76+(i%5)*.35+R(-.06,.06),1.5,R(-.07,.07),i%2?'#e8e2d0':'#c8402c',4)],x,y,z,ry);W.racks.push({x,z});collide(x,z,.9,1.6)};
 const pad=(x,z,r,h,c='#d8c9a8')=>{const y=Y(x,z);B.put('stone',[cyl(r,r,h+1,0,-1,0,c,40),cyl(r+.55,r+.55,h*.66+1,0,-1,0,c,40),cyl(r+1.1,r+1.1,h*.33+1,0,-1,0,c,40)],x,y,z);W.pads.push({x,z,r,h})};
 // camp
 {const s=SITES.camp;ring(9,31,(dx,dz,a,i)=>tent(s.x+dx,s.z+dz,i%2?'#e9dfc8':'#d98a2b',i%3?'#b3251e':'#e8b23a',a+Math.PI),.5);fire(s.x,s.z,1.5);ring(6,3.4,(dx,dz,a)=>B.put('wood',[tilt(col(new THREE.CylinderGeometry(.22,.22,1.7,8),'#6b4426'),Math.PI/2,0,0,.25,0).rotateY(a+1.57)],s.x+dx,Y(s.x+dx,s.z+dz),s.z+dz));
  rack(s.x-9,s.z-6,.5);rack(s.x+12,s.z+8,-.9);for(const [dx,dz] of [[-6,-40],[6,-40],[-20,-34],[20,-34]])banner(s.x+dx,s.z+dz,'#f08a1c',8,1.57,'#f6d35b');
  const ch=makeChariot('#b3251e','#e8b23a','#f3efe6','#f08a1c',4);ch.g.position.set(s.x+13,Y(s.x+13,s.z-9),s.z-9);ch.g.rotation.y=2.6;scene.add(ch.g);ch.g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});collide(s.x+13,s.z-9,2.4,3.5);collide(s.x+13+Math.sin(2.6)*3.8,s.z-9+Math.cos(2.6)*3.8,1.5,2.4);W.rath={x:s.x+13,z:s.z-9};
  pad(s.x-14,s.z+10,3.2,.4);fire(s.x-14,s.z+10,.8,false);B.put('stone',[box(2,.5,2,0,.4,0,'#b9a688'),box(1.4,.3,1.4,0,.9,0,'#a8957a')],s.x-14,Y(s.x-14,s.z+10),s.z+10,.78);W.fires[W.fires.length-1].y+=1.1;W.shrine={x:s.x-14,z:s.z+10}}
 // gurukul: huts, practice targets, the tall tree with the wooden bird
 {const s=SITES.guru,st={x:s.x,z:s.z+48};W.guru={stand:st,bird:{x:s.x,z:s.z-22}};for(const [dx,dz,sc] of [[-24,52,1],[-33,38,1.15],[24,54,1],[34,40,.9],[-16,66,.85],[15,68,1.1]]){const x=s.x+dx,z=s.z+dz,y=Y(x,z);B.put('plaster',[cyl(2.6*sc,2.75*sc,2.3*sc,0,0,0,'#c9a77a',14),box(1*sc,1.7*sc,.1,0,0,2.7*sc,'#2a1c12')],x,y,z,Math.atan2(st.x-x,st.z-z));B.put('thatch',[cyl(0,3.6*sc,2.6*sc,0,2.2*sc,0,'#b9954a',14)],x,y,z);collide(x,z,2.8*sc,4.6*sc)}
  fire(s.x-8,s.z+58,.9);pad(st.x,st.z,2.2,.25,'#cbb893');banner(st.x-4,st.z+2,'#e9dfc8',6,.2);banner(st.x+4,st.z+2,'#e9dfc8',6,2.9);rack(st.x+6,st.z-1,1.2);
  for(const [dx,d] of [[-12,22],[-17,34],[-22,48],[12,26],[18,40]]){const x=st.x+dx,z=st.z-d,y=Y(x,z);B.put('wood',[tilt(col(new THREE.CylinderGeometry(.05,.05,2.2,6),'#6b4426'),.3,0,.3,1,-.3),tilt(col(new THREE.CylinderGeometry(.05,.05,2.2,6),'#6b4426'),.3,0,-.3,1,-.3),tilt(col(new THREE.CylinderGeometry(.05,.05,2.2,6),'#6b4426'),-.35,0,0,1,.35)],x,y,z);
   const disc=(r,t,c)=>col(new THREE.CylinderGeometry(r,r,t,22).rotateX(Math.PI/2).translate(0,1.6,0),c);B.put('cloth',[disc(.72,.2,'#d9c38a'),disc(.56,.24,'#c8402c'),disc(.4,.28,'#f1ead6'),disc(.24,.32,'#c8402c'),disc(.09,.36,'#f6d35b')],x,y,z);W.practice.push({x,y:y+1.6,z,r:.72})}}
 // swayamvar hall with the fish wheel over a pool of oil
 {const s=SITES.sway,y=Y(s.x,s.z),ph=.8;pad(s.x,s.z,20,ph);ring(14,17,(dx,dz,a,i)=>{const x=s.x+dx,z=s.z+dz;B.put('stone',[cyl(.72,.82,8.4,0,ph,0,'#e2d3b3',14),box(2,.5,2,0,ph,0,'#cdbb98'),box(1.9,.5,1.9,0,ph+8.4,0,'#cdbb98')],x,y,z,a);B.put('gold',[tor(.8,.09,0,ph+.9,0),tor(.76,.09,0,ph+8,0)],x,y,z);W.cols.push({x,z,r:1,top:y+10});
   const a2=a+3.1416/14;B.put('stone',[box(8,.9,1.5,0,ph+8.9,0,'#d8c9a8')],s.x+Math.sin(a2)*16.6,y,s.z+Math.cos(a2)*16.6,a2);B.put('gold',[box(8,.14,1.6,0,ph+9.8,0,'#fff')],s.x+Math.sin(a2)*16.6,y,s.z+Math.cos(a2)*16.6,a2);
   if(i%2){const d=new THREE.PlaneGeometry(6.6,4.2,6,2);d.translate(0,ph+6.6,0);B.put('flag',[col(d,i%4==1?'#b3251e':'#e8b23a')],s.x+Math.sin(a2)*16.6,y,s.z+Math.cos(a2)*16.6,a2)}});
  ring(9,12.2,(dx,dz,a)=>{B.put('stone',[box(1.7,.7,1.5,0,ph,0,'#c9b48a'),box(1.7,2,.35,0,ph,-.6,'#c9b48a')],s.x+dx,y,s.z+dz,a+Math.PI);B.put('cloth',[box(1.5,.16,1.1,0,ph+.7,.15,'#8e1f3c')],s.x+dx,y,s.z+dz,a+Math.PI);B.put('gold',[sph(.2,.75,ph+2.1,-.6),sph(.2,-.75,ph+2.1,-.6)],s.x+dx,y,s.z+dz,a+Math.PI)},.9);
  B.put('stone',[tor(3.25,.3,0,ph+.15,0,'#bca882','y',30)],s.x,y,s.z);B.put('oil',[cyl(3.2,3.2,.1,0,ph+.14,0,'#fff',40)],s.x,y,s.z);B.put('wood',[cyl(.2,.28,13.2,0,ph,0,'#5a3a20',10)],s.x,y,s.z);B.put('gold',[tor(.3,.07,0,ph+3,0),tor(.28,.07,0,ph+8,0)],s.x,y,s.z);
  const yw=y+ph+12.6,wb=builder();wb.add('wood',tor(2.5,.11,0,0,0,'#6b4426','y',36));for(let i=0;i<4;i++)wb.add('wood',box(.26,.1,5,0,-.05,0,'#7a5230').rotateY(i*Math.PI/4));wb.add('gold',cyl(.34,.34,.3,0,-.15,0),tor(2.5,.05,0,.12,0,'#fff','y',36));
  const wheel=new THREE.Group();wb.build(wheel,false);wheel.position.set(s.x,yw,s.z);scene.add(wheel);
  const fb=builder();fb.add('gold',sph(.34,0,0,0,'#fff',.55,.8,1.7,14),col(new THREE.ConeGeometry(.32,.5,4).rotateX(-Math.PI/2).scale(.3,1.4,1).translate(0,0,-.75),'#fff'),box(.03,.7,.03,0,.2,0));fb.add('ember',sph(.07,.2,.06,.34,'#fff'),sph(.07,-.2,.06,.34,'#fff'));
  const fish=new THREE.Group();fb.build(fish,false);scene.add(fish);B.put('wood',[cyl(.05,.05,1.9,0,ph+13.2,0,'#5a3a20',6),box(2.6,.07,.07,0,ph+15.05,0,'#5a3a20')],s.x,y,s.z);
  W.yantra={x:s.x,z:s.z,yw,yf:yw+1.75,wheel,fish,arms:8,sw:.13,rf:1.15,spot:{x:s.x+4.6,z:s.z+4.6},ang:0,fa:0,ws:.9,fs:-1.25,eye:new THREE.Vector3()};
  for(const [dx,dz] of [[-9,24],[9,24]])banner(s.x+dx,s.z+dz,'#8e1f3c',9,1.57,'#f6d35b')}
 // Kurukshetra: banners of both armies, wreckage, the Kaurava tents
 {const s=SITES.kuru;for(let i=0;i<9;i++){banner(s.x-96+i*24,s.z+152,i%2?'#f08a1c':'#f3ead2',9,-1.57,'#b3251e');banner(s.x-96+i*24,s.z-158,i%2?'#1d2a52':'#3a0e12',9,1.57,'#c9c9d2')}
  for(let i=0;i<7;i++)tent(s.x-90+i*30,s.z-172-(i%2)*9,'#27325c','#141a33',0,1.1);
  for(let i=0;i<34;i++){const a=R(6.283),r=R(20,140),x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,y=Y(x,z),k=i%4;if(Math.abs(x)<9&&z>-140)continue;
   if(k==0)B.put('wood',[tilt(tor(.9,.08,0,0,0,'#4a2e18','x',16),R(-.4,.4),R(.9,1.4),0,.35,0),tilt(box(.07,1.8,.09,0,-.9,0,'#6b4426'),.4,1.2,0,.35,0)],x,y,z,R(6));
   else if(k==1)B.put('wood',[tilt(col(new THREE.CylinderGeometry(.03,.03,2.6,5),'#5a3a20'),R(-.5,.5),R(-.5,.5),0,1,0)],x,y,z);
   else if(k==2)B.put('metal',[tilt(col(new THREE.CylinderGeometry(.5,.5,.06,14),'#77695a'),R(.9,1.4),R(-.4,.4),0,.3,0)],x,y,z,R(6));
   else{B.put('wood',[box(2.2,.18,2.8,0,.25,0,'#5a3a20',R(6)).rotateZ(.25),box(.1,.9,2.6,.9,.3,0,'#4a2e18').rotateZ(.25)],x,y,z,R(6));collide(x,z,1.5,1.2)}}
  const ax=s.x-70,az=s.z+95;pad(ax,az,3,.5,'#b9a688');B.put('stone',[cyl(.55,.75,3.2,0,.5,0,'#a99576',8),box(1.5,.4,1.5,0,3.7,0,'#a99576')],ax,Y(ax,az),az);B.put('ember',[sph(.3,0,4.5,0)],ax,Y(ax,az),az);W.cols.push({x:ax,z:az,r:.9,top:Y(ax,az)+5});banner(ax+3.6,az,'#c8102e',8,0);W.arena={x:ax,z:az};W.fires.push({x:ax,y:Y(ax,az)+4.6,z:az,s:.7})}
 // Indrakila: Shiva's shrine on the peak
 {const s=SITES.indra,y=Y(s.x,s.z);pad(s.x,s.z,6.5,.6,'#b6b2aa');B.put('stone',[cyl(1.5,1.7,.4,0,.6,0,'#4a4a4e',20),box(.7,.3,1.6,0,.7,1.7,'#4a4a4e'),cyl(.55,.6,1.3,0,1,0,'#1b1b20',16),sph(.55,0,2.3,0,'#1b1b20',1,1,1,16)],s.x,y,s.z);W.cols.push({x:s.x,z:s.z,r:1.7,top:y+3.6});
  B.put('gold',[cyl(.05,.05,4.4,0,.6,0,'#fff',6),tor(.42,.045,0,4.9,0,'#fff','z',14).scale(1,1.4,1).translate(0,-1.95,0),cyl(.03,.05,1,0,4.6,0,'#fff',6)],s.x-3.4,y,s.z-1.5);
  ring(11,24,(dx,dz,a,i)=>{const x=s.x+dx*R(.8,1.2),z=s.z+dz*R(.8,1.2),sc=R(1.4,3.4);B.put('rock',[rockG(sc)],x,Y(x,z)+sc*.25,z);collide(x,z,sc*.8,sc*1.2)});fire(s.x+3.5,s.z+2,.7);W.shiva={x:s.x,z:s.z}}
 // Khandava: Agni's altar in a clearing
 {const s=SITES.khan,y=Y(s.x,s.z);B.put('stone',[box(4.4,.5,4.4,0,0,0,'#9c8a70'),box(3.2,.5,3.2,0,.5,0,'#8f7e66')],s.x,y,s.z,.4);fire(s.x,s.z,2,false);W.fires[W.fires.length-1].y+=1;W.cols.push({x:s.x,z:s.z,r:2.6,top:y+1.2});W.agni={x:s.x,z:s.z}}
 // rocks
 function rockG(sc){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,o=R(100);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+fbm(x*1.3+o,y*1.3+z*1.7+o,3)*.6;p.setXYZ(i,x*k*sc,y*k*sc*.7,z*k*sc)}g.computeVertexNormals();return col(g,pick(['#b9b2a6','#a39d92','#c4b9a4']))}
 for(let i=0,n=0;i<900&&n<Q.rocks;i++){const x=R(-LIM,LIM),z=R(-LIM,LIM);if(roadD(x,z)<7)continue;let ok=true;for(const k in SITES){const s=SITES[k];if(k!='kuru'&&k!='khan'&&Math.hypot(x-s.x,z-s.z)<s.r*.8)ok=false}if(!ok)continue;const sc=Math.hypot(x,z+130)<150?R(.3,.7):R(.5,2.6);B.put('rock',[rockG(sc)],x,Y(x,z)+sc*.2,z);if(sc>1.1)collide(x,z,sc*.8,sc*1.1);n++}
 B.build(scene);
 // ---- trees (ez-tree shapes, baked)
 {const sway=(m,fl)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n{vec4 ip=instanceMatrix*vec4(position,1.);float k=clamp(position.y*1.7-.4,0.,1.);float g=sin(uT*.6+ip.x*.05+ip.z*.04)*.5+.6;transformed.x+=(sin(uT*1.3+ip.x*.4+ip.z*.3)*.012${fl?'+sin(uT*4.3+position.y*47.+position.x*31.)*.004':''})*k*g;transformed.z+=(cos(uT*1.1+ip.z*.4)*.009${fl?'+cos(uT*3.7+position.z*43.+position.y*29.)*.004':''})*k*g;}`)};return m};
  const dec=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
  const geo=(d,round)=>{const g=new THREE.BufferGeometry(),p=Float32Array.from(dec(d.p,Int16Array),v=>v/8000),n=Float32Array.from(dec(d.n,Int16Array),v=>v/127),u=Float32Array.from(dec(d.u,Int16Array),v=>v/2000);
   if(round)for(let i=0;i<p.length;i+=3){let x=p[i],y=(p[i+1]-.62)*1.2,z=p[i+2];const l=Math.hypot(x,y,z)||1;x=n[i]*.3+x/l*.7;y=n[i+1]*.3+y/l*.7+.15;z=n[i+2]*.3+z/l*.7;const m=Math.hypot(x,y,z)||1;n[i]=x/m;n[i+1]=y/m;n[i+2]=z/m}
   g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(dec(d.i,Uint16Array),1));return g};
  const lt=src=>{const t=new THREE.TextureLoader().load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
  const lmat={ash:sway(new THREE.MeshStandardMaterial({map:lt(leafAsh),alphaTest:.45,side:THREE.DoubleSide,roughness:.72,color:0xc4cc98}),1),oak:sway(new THREE.MeshStandardMaterial({map:lt(leafOak),alphaTest:.45,side:THREE.DoubleSide,roughness:.72,color:0xb9c890}),1)};lmat.aspen=lmat.ash;
  const bark=sway(new THREE.MeshStandardMaterial({map:ptx(pBark,1),normalMap:ptx(pBarkN,1,false),roughness:.9}),0);bark.color.setRGB(1.4,1.25,1.1);
  const list={},dm=new THREE.Object3D(),spots=[],c=new THREE.Color();
  const plant=(x,z,name,H,big)=>{const d=TREES[name],y=Y(x,z);dm.position.set(x,y-.15,z);dm.rotation.set(R(-.04,.04),R(6.283),R(-.04,.04));dm.scale.setScalar(H);dm.updateMatrix();(list[name]||(list[name]=[])).push({x,z,m:dm.matrix.clone(),c:c.setHSL(R(.2,.27),R(.25,.5),R(.42,.6)).clone().lerp(new THREE.Color(1,1,1),.55)});if(big)W.cols.push({x,z,r:Math.max(.32,d.tr*H*1.3),top:y+H*.95});spots.push([x,z])};
  const free=(x,z,gap)=>{if(roadD(x,z)<8)return false;for(const s of spots)if((s[0]-x)**2+(s[1]-z)**2<gap*gap)return false;return true};
  const K=SITES.khan;for(let i=0,n=0;i<4000&&n<Q.trees*.42;i++){const a=R(6.283),r=R(20,112),x=K.x+Math.sin(a)*r,z=K.z+Math.cos(a)*r;if(Math.abs(x)>LIM||!free(x,z,5.5))continue;const b=R()<.2;plant(x,z,b?pick(['bush1','bush2']):pick(['neem1','big1','neem2','sm2']),b?R(1.6,2.8):R(8,14),!b);n++}
  for(let i=0,n=0;i<6000&&n<Q.trees*.58;i++){const x=R(-LIM,LIM),z=R(-LIM,LIM);let ok=free(x,z,7);for(const k in SITES){const s=SITES[k];if(Math.hypot(x-s.x,z-s.z)<s.r+(k=='guru'?-18:6))ok=false}if(!ok||Y(x,z)>40)continue;const b=R()<.25;plant(x,z,b?pick(['bush1','bush2']):pick(['neem1','big1','neem2','sm1','sm2']),b?R(1.5,2.6):R(6,12),!b);n++}
  plant(W.guru.bird.x,W.guru.bird.z,'big1',17,true);W.guru.bird.y=Y(W.guru.bird.x,W.guru.bird.z)+11.5;
  const sets=Object.keys(list).map(name=>{const d=TREES[name],L=list[name],n=L.length,lm=lmat[d.leaf]||lmat.ash,tg=new THREE.CylinderGeometry(d.tr*.45,d.tr*1.1,Math.max(d.tt,.3)+.25,6);tg.translate(0,(Math.max(d.tt,.3)+.25)/2,0);
   const o={L,hb:new THREE.InstancedMesh(geo(d.b),bark,n),hl:new THREE.InstancedMesh(geo(d.l,1),lm,n),ll:new THREE.InstancedMesh(geo(d.lo,1),lm,n),lt:new THREE.InstancedMesh(tg,bark,n)};o.hb.castShadow=o.hl.castShadow=o.hl.receiveShadow=o.hb.receiveShadow=true;for(const k of['hb','hl','ll','lt']){o[k].frustumCulled=false;o[k].count=0;scene.add(o[k])}return o});
  let lx=1e9,lz=1e9;const NEAR=Q.treeNear;W.treeLod=cam=>{if(Math.hypot(cam.x-lx,cam.z-lz)<6)return;lx=cam.x;lz=cam.z;for(const o of sets){let a=0,b=0;for(const t of o.L){if((t.x-cam.x)**2+(t.z-cam.z)**2<NEAR*NEAR){o.hb.setMatrixAt(a,t.m);o.hl.setMatrixAt(a,t.m);o.hl.setColorAt(a,t.c);a++}else{o.ll.setMatrixAt(b,t.m);o.lt.setMatrixAt(b,t.m);o.ll.setColorAt(b,t.c);b++}}o.hb.count=o.hl.count=a;o.ll.count=o.lt.count=b;for(const k of['hb','hl','ll','lt']){o[k].instanceMatrix.needsUpdate=true;if(o[k].instanceColor)o[k].instanceColor.needsUpdate=true}}}}
 // ---- every frame
 const inK=new THREE.Vector3(),forestC=new THREE.Color(.16,.2,.13);
 W.update=(dt,t,cam,px,pz)=>{uT.value=t;gU.uT.value=t;gU.uCam.value.copy(cam);dome.position.copy(cam);W.treeLod(cam);const y=W.yantra;y.ang+=y.ws*dt;y.fa+=y.fs*dt;y.wheel.rotation.y=y.ang;y.fish.position.set(y.x+Math.sin(y.fa)*y.rf,y.yf,y.z+Math.cos(y.fa)*y.rf);y.fish.rotation.y=y.fa-Math.PI/2;y.eye.set(y.fish.position.x,y.yf+.06,y.fish.position.z).add(inK.set(Math.sin(y.fa-Math.PI/2),0,Math.cos(y.fa-Math.PI/2)).multiplyScalar(.34));
  const dk=Math.hypot(px-SITES.khan.x,pz-SITES.khan.z),fk=1-smooth(70,125,dk);scene.fog.density=damp_(scene.fog.density,(.0026+fk*.0075+(W.tod>1?.002:0))*W.fogK,1.5,dt);scene.fog.color.copy(W.fogBase).lerp(forestC,fk*.55);
  sun.position.set(px,W.getH(px,pz),pz).addScaledVector(W.sunDir,150);sun.target.position.set(px,W.getH(px,pz),pz)};
 const damp_=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
 return W}
