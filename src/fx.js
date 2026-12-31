// One pool of soft point particles: dust, smoke, sparks, fire, astra glows
import * as THREE from 'three';
import {R} from './tex.js';
export function makeFX(scene,N=2600){
 const pos=new Float32Array(N*3),col=new Float32Array(N*4),sz=new Float32Array(N),add=new Float32Array(N);
 const vel=new Float32Array(N*3),life=new Float32Array(N),max=new Float32Array(N),s0=new Float32Array(N),grow=new Float32Array(N),grav=new Float32Array(N),drag=new Float32Array(N),a0=new Float32Array(N);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aCol',new THREE.BufferAttribute(col,4));g.setAttribute('aSize',new THREE.BufferAttribute(sz,1));g.setAttribute('aAdd',new THREE.BufferAttribute(add,1));
 const u={uS:{value:600}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 aCol;attribute float aSize,aAdd;uniform float uS;varying vec4 vC;varying float vA;void main(){vC=aCol;vA=aAdd;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(aSize*uS/max(.1,-mv.z),420.);}',
  fragmentShader:'varying vec4 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb*a,a*(1.-vA));}'});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
 let next=0;
 // p(x,y,z, vx,vy,vz, r,g,b, alpha, size, life, additive, gravity, drag, grow)
 function p(x,y,z,vx,vy,vz,r,gg,b,a,size,lf,ad=0,gr=0,dr=0,gw=0){const i=next;next=(next+1)%N;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;vel[i*3]=vx;vel[i*3+1]=vy;vel[i*3+2]=vz;col[i*4]=r;col[i*4+1]=gg;col[i*4+2]=b;a0[i]=a;s0[i]=size;life[i]=max[i]=lf;add[i]=ad;grav[i]=gr;drag[i]=dr;grow[i]=gw}
 const F={u,pts,p,
  dust(x,y,z,n=6,s=1){for(let i=0;i<n;i++)p(x+R(-.4,.4)*s,y+R(.05,.3),z+R(-.4,.4)*s,R(-1,1)*s,R(.3,1.4)*s,R(-1,1)*s,.62,.52,.4,.34,R(.5,1)*s,R(.6,1.3),0,-.6,1.5,1.4)},
  smoke(x,y,z,n=8,s=1,c=.16){for(let i=0;i<n;i++)p(x+R(-.5,.5)*s,y+R(0,.6)*s,z+R(-.5,.5)*s,R(-.7,.7),R(.6,2),R(-.7,.7),c,c,c*1.1,.5,R(.9,1.8)*s,R(1,2.2),0,-.4,1,1.6)},
  spark(x,y,z,n=10,r=3,g2=2,b=.6,sp=5){for(let i=0;i<n;i++){const a=R(6.283),e=R(-.3,1.3),v=R(.4,1)*sp;p(x,y,z,Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v,r,g2,b,1,R(.05,.13),R(.25,.7),1,9,1.2,0)}},
  fire(x,y,z,s=1){p(x+R(-.25,.25)*s,y,z+R(-.25,.25)*s,R(-.2,.2),R(1.2,2.6)*s,R(-.2,.2),3.2,R(1,1.7),.25,.85,R(.45,.9)*s,R(.4,.9),1,0,.4,-.5);if(R()<.25)p(x,y+.8*s,z,R(-.3,.3),R(1,2),R(-.3,.3),.1,.1,.1,.35,.7*s,1.6,0,0,.5,1.2)},
  glow(x,y,z,r,g2,b,size=.3,lf=.3){p(x,y,z,0,0,0,r,g2,b,.9,size,lf,1,0,0,-.5)},
  boom(x,y,z,rad=6,r=4,g2=1.6,b=.3){for(let i=0;i<70;i++){const a=R(6.283),e=R(-.2,1.5),v=R(.3,1)*rad*2.2;p(x,y+.3,z,Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v,r,g2*R(.6,1.2),b,1,R(.5,1.3)*rad*.22,R(.3,.8),1,2,3,1)}F.smoke(x,y+.5,z,22,rad*.35);F.spark(x,y+.4,z,40,r,g2,b,rad*2.4);p(x,y+1,z,0,0,0,r*2,g2*2,b*2,1,rad*1.6,.18,1,0,0,2)},
  ring(x,y,z,rad,r,g2,b,n=40){for(let i=0;i<n;i++){const a=i/n*6.283;p(x+Math.cos(a)*.3,y,z+Math.sin(a)*.3,Math.cos(a)*rad*2,R(0,.6),Math.sin(a)*rad*2,r,g2,b,.9,.35,.5,1,0,1.5,.6)}},
  update(dt){const cA=g.attributes.aCol,sA=g.attributes.aSize;for(let i=0;i<N;i++){if(life[i]<=0){if(col[i*4+3]!==0){col[i*4+3]=0;sz[i]=0}continue}life[i]-=dt;const k=Math.max(0,life[i]/max[i]),d=Math.exp(-drag[i]*dt);vel[i*3]*=d;vel[i*3+2]*=d;vel[i*3+1]=vel[i*3+1]*d-grav[i]*dt;pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt;col[i*4+3]=a0[i]*Math.min(1,k*2.2)*Math.min(1,(1-k)*12+.25);sz[i]=Math.max(.01,s0[i]*(1+grow[i]*(1-k)))}
   g.attributes.position.needsUpdate=cA.needsUpdate=sA.needsUpdate=g.attributes.aAdd.needsUpdate=true}};
 return F}
