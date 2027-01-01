// Kurukshetra. All distances are metres. Keep a clear lane for the active combatants.
window.makeWarField = function (T, scene) {
  'use strict';
  let seed = 624179, travel = 0;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const between = (a,b) => a + (b-a)*rand();
  const tau = Math.PI*2, cos=Math.cos, sin=Math.sin, exp=Math.exp;
  const wrap = (a,n) => a - n*Math.floor(a/n);
  const root = new T.Group();
  root.name = 'Kurukshetra · the two hosts';
  scene.add(root);
  function texture(n, pixels, color) {
    const tex = new T.DataTexture(pixels,n,n,T.RGBAFormat);
    if (color) tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.magFilter = T.LinearFilter;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }
  // Tileable fBm for patches of hard clay, gravel, wind-streaks and disturbed dust.
  function cloud(n,octaves) {
    const out = new Float32Array(n*n);
    for (const [nx,ny,amp] of octaves) {
      const v = Float32Array.from({length:nx*ny},()=>rand()*2-1);
      for (let j=0;j<n;j++) {
        const y=j*ny/n, iy=y|0, fy=y-iy, f=fy*fy*(3-2*fy);
        const a=iy*nx,b=((iy+1)%ny)*nx;
        for (let i=0;i<n;i++) {
          const x=i*nx/n, left=x|0, right=(left+1)%nx;
          const fx=x-left, g=fx*fx*(3-2*fx);
          const u=v[a+left]+(v[a+right]-v[a+left])*g;
          const w=v[b+left]+(v[b+right]-v[b+left])*g;
          out[j*n+i]+=amp*(u+(w-u)*f);
        }
      }
    }
    return out;
  }
  function clay() {
    const n=512, data=new Uint8ClampedArray(n*n*4);
    const f=cloud(n,[[4,4,21],[10,8,17],[26,21,12],[38,9,9],[80,70,11],[140,146,9],[251,227,13]]);
    const track=[[-5.9,.4],[-3.96,.4],[-1.13,0],[1.13,0],[3.25,.32],[5.24,.32]];
    for(let j=0;j<n;j++) {
      const a=tau*j/n;
      for(let i=0;i<n;i++) {
        const k=j*n+i,x=(i/n-.5)*16;
        let lum=f[k]+(rand()-.5)*24;
        const dz=f[k]-f[(k+n)%(n*n)];
        lum+=.48*dz;
        for (const [u,w] of track) {
          if(Math.abs(x-u)>1.24) continue;
          const d=Math.abs(x-u-.085*sin(a)-w*cos(a*2)-.03*sin(4*a)-.002*f[k]);
          const cut=Math.max(0,1-d/.135);
          const edge=Math.max(0,1-Math.abs(d-.15)/.066);
          lum+=(14*edge-43*cut)*(.76+.29*cos(a*3+u)+.16*sin(a*10));
        }
        if(rand()<.016)lum-=between(20,49);
        data[k*4]=174+lum;data[k*4+1]=126+lum*.87;data[k*4+2]=79+lum*.68;
        data[k*4+3]=255;
      }
    }
    const tex=texture(n,new Uint8Array(data.buffer),true);
    tex.anisotropy=4;tex.repeat.set(11,8);
    return tex;
  }
  const earth=clay(), soil=new T.Mesh(new T.PlaneGeometry(176,128),
    new T.MeshPhongMaterial({map:earth,bumpMap:earth,bumpScale:.042,specular:0x140c07,shininess:4}));
  soil.rotation.x=-Math.PI/2;
  soil.position.z=-48;
  soil.receiveShadow=true;
  root.add(soil);

  // Merge geometry by colour at construction, then instance the whole figure.
  const dummy=new T.Object3D(), vec=new T.Vector3(), tint=new T.Color();
  const cylinder = new T.CylinderGeometry(1,1,1,6,1,true);
  const cone = new T.ConeGeometry(1,1,6,1,true);
  const box = new T.BoxGeometry(1,1,1);
  const gem = new T.OctahedronGeometry(1,0);
  const flat = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function compound(make) {
    const p=[],c=[];
    function tri(a,b,d,col) {
      tint.set(col);p.push(...a,...b,...d);
      for(let i=0;i<3;i++)c.push(tint.r,tint.g,tint.b);
    }
    function part(g,col,x,y,z,sx,sy,sz,ax=0,ay=0,az=0) {
      dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(ax,ay,az);
      dummy.updateMatrix();tint.set(col);
      const a=g.attributes.position,n=g.index?g.index.count:a.count;
      for(let i=0;i<n;i++){
        vec.fromBufferAttribute(a,g.index?g.index.getX(i):i).applyMatrix4(dummy.matrix);
        p.push(vec.x,vec.y,vec.z);c.push(tint.r,tint.g,tint.b);
      }
    }
    make(part,tri);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.computeVertexNormals();
    return g;
  }
  function instances(g,n,mat=flat) {
    const m=new T.InstancedMesh(g,mat,n);
    m.frustumCulled=false;
    root.add(m);return m;
  }
  function place(m,i,x,y,z,sx,sy=sx,sz=sx,ry=0,rx=0,rz=0) {
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);
    dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    m.setMatrixAt(i,dummy.matrix);
  }
  // Dry bunchgrasses and chipped sandstone. Each band wraps behind the camera.
  const grass=compound((_,tri)=>{
    for(let j=0;j<14;j++){
      const a=rand()*tau,x=cos(a)*rand()*.18,z=sin(a)*rand()*.18;
      const h=between(.09,.4),w=between(.009,.026);
      tri([x-w,0,z-w*.55],[x+w,0,z+w*.55],[x+cos(a)*h*.59+.05,h,z+sin(a)*h*.59],
        [0xa3763c,0x896231,0xc19e51,0xe2b764,0x69552c,0xd79941][j%6]);
    }
  });
  const stone=compound((part)=>{
    part(gem,0x845640,0,0,0,.22,.18,.19,.22,.6,-.25);
    part(gem,0xba8b59,.22,0,.14,.13,.083,.07,-.4,.1,.23);
    part(gem,0x603a22,-.073,.006,.038,.31,.009,.2);
  });
  const splints=compound(part=>{
    part(box,0x503129,0,.034,0,.025,.025,1.12,.034);
    part(box,0x793921,0,.08,.51,.015,.12,.14,.1);
    part(gem,0x52483c,0,.017,-.58,.072,.021,.15);
  });
  const bands=[];
  for(let b=0;b<4;b++){
    for(const [geo,count] of [[grass,186],[stone,137],[splints,23]]){
      const m=instances(geo,count);
      for(let i=0;i<count;i++){
        const lane=rand()<.22;
        const x=(lane?between(.5,8.2):between(8.2,20))*(rand()<.5?-1:1);
        const s=geo===splints?between(.55,1.14):between(.21,1.08)*(lane?.47:1.32);
        place(m,i,x,0,-rand()*24,s,s,s,rand()*tau);
        m.setColorAt(i,tint.setScalar(between(.58,1.25)));
      }
      bands.push([m,b*24]);
    }
  }
  // Foot soldiers, both hosts with different liveries and tilted spear lines.
  function warrior(side,variant){
    const cloth=side<0?0x194957:0x912724;
    const bronze=0xc88639,leather=0x4c281b,iron=0x394044;
    return compound((part,tri)=>{
      for(const f of [-1,1]){
        part(box,leather,f*.122,.36,-f*.068,.119,.68,.133,-f*.21,0,f*.1);
        part(gem,iron,f*.24,1.4,0,.15,.14,.19);
      }
      part(cone,cloth,0,.91,0,.344,.866,.28);
      part(cylinder,variant?iron:0x764325,0,1.214,0,.229,.548,.165);
      part(cylinder,bronze,0,1.034,0,.24,.071,.172);
      part(gem,0x79432e,0,1.608,0,.17,.237,.193);
      part(cone,variant?bronze:0x4d4335,0,1.779,0,.195,.245,.187);
      part(cylinder,cloth,0,1.7,0,.184,.073,.184);
      part(box,leather,-.307,1.268,.028,.105,.41,.12,-.38,0,-.27);
      const tilt=variant?.16:.61, sx=-.37,sy=1.13;
      part(box,0x5b361b,sx,sy+.236,.152,.039,2.64,.04,tilt);
      part(gem,0xc8b693,sx,sy+.24+1.416*cos(tilt),.152+1.416*sin(tilt),.082,.243,.061,tilt);
      part(cylinder,bronze,.179,1.095,.213,.404,.084,.404,Math.PI*.5);
      part(cone,variant?cloth:0x352922,.179,1.095,.314,.357,.179,.357,Math.PI*.5);
      part(gem,bronze,.179,1.095,.393,.093,.074,.067);
      tri([-.17,1.46,-.15],[.17,1.46,-.15],[.03,.57,-.382],cloth);
    });
  }
  const ranks=[];
  for(const side of [-1,1]){
    for(let v=0;v<2;v++){
      const people=[];
      for(let row=0;row<5;row++){
        for(let j=v;j<60;j+=2){
          const x=side*(12.6+row*1.86+between(-.41,.42)+.86*sin(j*.24));
          people.push([x,j*1.6+between(-.38,.4),between(.91,1.17),between(.27,1.46),rand()*tau]);
        }
      }
      const m=instances(warrior(side,v),people.length);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      people.forEach((_,i)=>m.setColorAt(i,tint.setScalar(between(.53,1.23))));
      ranks.push([m,side,people]);
    }
  }
  // A distant phalanx before the haze. Central gap leaves the horizon visible.
  const distant=instances(warrior(1,0),80);
  for(let i=0;i<80;i++){
    const x=(i%40-19.5)*1.46,z=-61-rand()*7-(i>=40?6:0);
    const s=between(.96,1.24);place(distant,i,x,0,z,s,s,s,between(-.43,.43));
  }
  const mast=compound(part=>{
    part(box,0x59301c,0,.5,0,.061,1,.061);
    part(gem,0xffc864,0,1.026,0,.096,.043,.096);
  });
  const standards=[];
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      standards.push([side*between(12.5,19),i*7.38+between(-1.6,1.6),between(3.85,6.35),side,rand()*tau]);
    }
  }
  const poles=instances(mast,standards.length);
  const fabric=new T.BufferGeometry(), flagXYZ=[],flagColor=[],flagIndex=[];
  const strips=9;
  for(const [x,z,h,side,a] of standards){
    const off=flagXYZ.length/3;
    for(let j=0;j<=strips;j++){
      for(let k=0;k<4;k++) {
        flagXYZ.push(0,0,0);
        const col=k===1||k===2?(side<0?0x136072:0xbe2820):0xf5b848;
        tint.set(col);flagColor.push(tint.r,tint.g,tint.b);
      }
      if(j<strips)for(let k=0;k<3;k++){
        const p=off+j*4+k;flagIndex.push(p,p+1,p+4,p+1,p+5,p+4);
      }
    }
  }
  fabric.setAttribute('position',new T.Float32BufferAttribute(flagXYZ,3).setUsage(T.DynamicDrawUsage));
  fabric.setAttribute('color',new T.Float32BufferAttribute(flagColor,3));fabric.setIndex(flagIndex);
  const flags=new T.Mesh(fabric,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  flags.frustumCulled=false;root.add(flags);

  // Soft dust and smoke billboards. Their colour is independent of direct light.
  function puffMap() {
    const n=96, data=new Uint8ClampedArray(n*n*4);
    const noise=cloud(n,[[4,4,.46],[8,8,.3],[18,18,.13],[46,46,.08]]);
    for(let i=0;i<n*n;i++){
      const r=Math.hypot((i%n)/n-.5,Math.floor(i/n)/n-.5)*2;
      data[4*i]=data[4*i+1]=data[4*i+2]=255;
      data[4*i+3]=255*(1+noise[i])*Math.max(0,1-r*r)**3;
    }
    const tex=texture(n,new Uint8Array(data.buffer),false);
    tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
    return tex;
  }
  const mist=puffMap(),plane=new T.PlaneGeometry(1,1);
  function billboards(n,color,opacity,extra) {
    return instances(plane,n,new T.MeshBasicMaterial({map:mist,color,opacity,transparent:true,depthWrite:false,...extra}));
  }
  const dust=billboards(66,0xffcc84,.32);
  const plume=billboards(36,0x482f25,.38);
  const fire=billboards(12,0xff7a17,1,{blending:T.AdditiveBlending});
  const shades=billboards(120,0x2d1711,.66);
  const smokeSites=[[-18,13],[21,27],[-27,58],[16,77]];
  const dustLoc=Array.from({length:dust.count},(_,i)=>[(i%2?1:-1)*between(9.7,21),rand()*94,rand()*tau]);
  const sparks=instances(compound(part=>part(gem,0xffd26c,0,0,0,.012,.027,.013)),
    85,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.77,blending:T.AdditiveBlending,depthWrite:false}));
  const drift=Array.from({length:sparks.count},()=>[between(-13,13),rand()*27,rand(),rand()*tau]);
  const arrows=instances(compound(part=>{
    part(box,0x4b2412,0,0,0,.84,.028,.026);
    part(gem,0x443e37,.44,0,0,.13,.06,.041);
    part(gem,0xf7d09a,-.34,0,0,.153,.048,.053);
  }),24);
  const shafts=Array.from({length:arrows.count},(_,i)=>[(i%2?1:-1),between(27,58),between(3,8),rand()*.16]);
  for(const geo of [gem,box,cylinder,cone])geo.dispose();

  function update(t,dt,speed,x,phase){
    travel=wrap(travel+dt*speed*8,96);
    earth.offset.y=travel/16;
    for(const [m,z] of bands)m.position.z=8+wrap(travel-z+72,96)-72;
    for(const [m,side,people] of ranks){
      for(let i=0;i<people.length;i++){
        const [px,z,s,angle,a]=people[i],k=t*3.62+a;
        place(m,i,px+.26*sin(k*.48),.058*Math.abs(sin(k)),8-wrap(z-travel,96),s,s,s,
          -side*angle+.157*sin(k*.59),.067*sin(k),.046*cos(k));
      }
      m.instanceMatrix.needsUpdate=true;
    }
    for(let i=0;i<60;i++){
      for(let f=0;f<2;f++)place(shades,i*2+f,(f?1:-1)*(15+.86*sin(i*.24)),.024,8-wrap(i*1.6-travel,96),15,5,1,0,-Math.PI/2);
    }
    const coords=fabric.attributes.position;
    let at=0;
    for(let i=0;i<standards.length;i++){
      const [px,z,h,,a]=standards[i],pz=8-wrap(z-travel,96);
      place(poles,i,px,0,pz,1,h,1);
      for(let j=0;j<=strips;j++){
        const f=j/strips, k=t*5.1-f*7.4+a;
        const xx=px+f*h*.416, zz=pz+f*(.63+.42*cos(k)+.13*sin(k*2.73));
        const yy=h-.15+f*(.235*sin(k)-.28);
        const w=(1-f)*h*.246;
        coords.setXYZ(at++,xx,yy,zz);
        coords.setXYZ(at++,xx,yy-w*.10,zz);
        coords.setXYZ(at++,xx,yy-w*.90,zz);
        coords.setXYZ(at++,xx,yy-w,zz);
      }
    }
    coords.needsUpdate=true;
    for(let i=0;i<dust.count;i++){
      const [px,z,a]=dustLoc[i],k=t*.68+a;
      place(dust,i,px+1.7*sin(k),.74+.62*sin(k*.53),8-wrap(z-travel,96),7+3*sin(a),2.1+.9*cos(k),1);
    }
    for(let i=0;i<smokeSites.length;i++){
      const [px,z]=smokeSites[i],pz=8-wrap(z-travel,96);
      for(let n=0;n<9;n++){
        const f=wrap(n/9+t*.103+i*.56,1),k=t*1.5+i+n;
        const s=(3+f*7)*Math.min(1,(1-f)*5);
        place(plume,i*9+n,px+f*4+.72*sin(k),1+f*13,pz-f*4,s,s,1,0,0,k*.24);
      }
      for(let n=0;n<3;n++){
        const k=i+t*8.2+n;
        place(fire,i*3+n,px+.53*cos(k),.57+.23*cos(k*2),pz+.76,1.36+.53*sin(k),2.14+.96*cos(k*3.14),1);
      }
    }
    for(let i=0;i<drift.length;i++){
      const [px,z,age,a]=drift[i],f=wrap(age+t*.153,1),s=sin(f*Math.PI);
      place(sparks,i,px+sin(t+a)+f*3,f*3.4+.29*sin(a+t*1.33),4-wrap(z-travel,27),s,s,s,0,0,-.45);
    }
    for(let i=0;i<shafts.length;i++){
      const [d,z,h,delay]=shafts[i];
      const f=wrap(t*.26+delay+(i%2)*.52+Math.floor(i/8)*.071,1)*2.36;
      const s=f<1?1:0;
      place(arrows,i,d*(f-.5)*36,1.5+4*f*(1-f)*h,-z+f*8,s,s,s,0,0,Math.atan2((1-2*f)*4*h,d*36));
    }
    for(const m of [poles,shades,dust,plume,fire,sparks,arrows])m.instanceMatrix.needsUpdate=true;
  }
  update(0,0,0,0,0);
  return {update};
};
