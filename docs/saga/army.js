/* Original Kuru army models. Right-handed world, Y up, front along +Z.
   One indexed vertex-colour mesh per moving rigid part. */
(function(){
'use strict';
window.makeKuruUnit = function(T, kind, seed=0){
 const root = new T.Group(), pi=Math.PI, tau=pi*2, {sin,cos}=Math;
 const phase=(Number(seed)||0)*2.39996, vec=(...a)=>new T.Vector3(...a);
 const gold=0xfab655, hi=0xffe7a0, brass=0xaf6229, dark=0x391a21,
       blue=0x133354, steel=0x4e7183, red=0xa4132a,
       cloth=sin(phase)>.1?red:blue, contrast=cloth===red?blue:red, skin=0xb96135, black=0x25151a;
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.13});
 const anim=[], colors=new Map();
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
 function build(parent,x=0,y=0,z=0){
   const v=[],c=[],idx=[];
   function vertex(x,y,z,color){
     if(!colors.has(color))colors.set(color,new T.Color(color));
     const col=colors.get(color);
     v.push(x,y,z);c.push(col.r,col.g,col.b);
   }
   // Closed elliptical rings. A path can be vertical, aligned to a segment or planar.
   function stack(color,rows,n=8,u=[1,0,0],w=[0,0,1]){
     const first=v.length/3;
     for(let k=0;k<rows.length;k++){
       let [X,Y,Z,r,s=r]=rows[k];
       for(let i=0;i<n;i++){
         const a=tau*i/n, l=r*cos(a), d=s*sin(a);
         vertex(X+u[0]*l+w[0]*d,Y+u[1]*l+w[1]*d,Z+u[2]*l+w[2]*d,color);
         if(k){
           const h=first+k*n+i,j=first+k*n+(i+1)%n;
           idx.push(h-n,h,j,j,j-n,h-n);
         }
       }
     }
     const last=first+(rows.length-1)*n;
     for(let i=1;i<n-1;i++)idx.push(first,first+i,first+i+1,last,last+i+1,last+i);
   }
   function rod(color,a,b,r,s=r,n=7){
     let ax=vec(...b).sub(vec(...a)).normalize(),u=vec(...(Math.abs(ax.x)>.9?[0,1,0]:[1,0,0]));
     let w=u.clone().cross(ax).normalize();u=ax.cross(w);
     stack(color,[[...a,r],[...b,s]],n,u.toArray(),w.toArray());
   }
   function chain(color,p,n=6){
     for(let i=1;i<p.length;i++)rod(color,p[i-1].slice(0,3),p[i].slice(0,3),p[i-1][3],p[i][3],n);
   }
   function oval(color,x,y,z,a,b,d,n=8){
     stack(color,[[x,y-b,z,.12*a,.12*d],[x,y-.61*b,z,.8*a,.8*d],[x,y,z,a,d],[x,y+.61*b,z,.8*a,.8*d],[x,y+b,z,.12*a,.12*d]],n);
   }
   function box(color,x,y,z,a,b,d){
     stack(color,[[x,y-b/2,z,1],[x,y+b/2,z,1]],4,[a/2,0,d/2],[-a/2,0,d/2]);
   }
   function face(color,a,b,d){
     let f=v.length/3;
     for(let p of [a,b,d,d,b,a])vertex(...p,color);
     idx.push(f,f+1,f+2,f+3,f+4,f+5);
   }
   function finish(){
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
     geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
     geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
     const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;
   }
   return {stack,rod,chain,oval,box,face,finish};
 }
 function stretch(parent,col,r,s=r,detail=6){
   const g=build(parent);g.rod(col,[0,0,0],[0,1,0],r,s,detail);
   const m=g.finish(),axis=vec(0,1,0),d=vec();
   return function(a,b){m.position.copy(a);d.subVectors(b,a);m.scale.y=d.length();m.quaternion.setFromUnitVectors(axis,d.normalize())};
 }
 function archer(parent,y,sitting=false){
   let hips=group(parent,0,y,0),g=build(hips);
   for(let side of [-1,1]){
     let hip=[side*.128,0,0],knee=sitting?[side*.345,-.26,.183]:[side*.221,-.43,side*.11],ankle=sitting?[side*.442,-.62,.095]:[side*.315,-.79,side*.16];
     g.rod(cloth,hip,knee,.152,.102);g.rod(brass,knee,ankle,.097,.059);
     g.oval(gold,...knee,.113,.113,.112,6);
     g.oval(black,ankle[0],ankle[1]-.049,ankle[2]+.05,.091,.069,.163,6);
     g.rod(gold,ankle,[ankle[0],ankle[1]+.057,ankle[2]],.075);
   }
   g.stack(contrast,[[0,-.275,0,.302,.215],[0,-.25,0,.289,.205],[0,.085,0,.185,.14]],10);
   g.stack(gold,[[0,-.267,0,.304,.22],[0,-.238,0,.29,.21]],10);
   g.finish();
   const torso=group(hips);
   g=build(torso);
   g.stack(blue,[[0,0,0,.208,.145],[0,.253,.012,.207,.151],[0,.477,.016,.29,.17],[0,.596,0,.222,.125],[0,.616,0,.138,.098]],10);
   for(let i=0;i<4;i++){
     let h=i*.084;
     g.stack(i===0?gold:i===3?brass:steel,[[0,h,.012,.225,.171],[0,h+.057,.012,.214,.161]],10);
   }
   g.rod(skin,[0,.553,0],[0,.725,0],.089);
   g.rod(contrast,[-.219,.56,.11],[.183,.075,.139],.058);
   g.rod(gold,[0,.429,.145],[0,.429,.196],.11,.081,10);
   g.rod(red,[0,.429,.196],[0,.429,.216],.05,.029);
   g.rod(dark,[.182,.131,-.113],[-.285,.667,-.16],.058,.105);
   for(let i=-2;i<=2;i++){
     const p=[-.39+i*.044,.841+i*.028,-.194];
     g.rod(brass,[-.243,.558,-.162],p,.011,.011,4);
     g.rod(hi,p,[p[0]-.04,p[1]+.086,p[2]],.026,.021,4);
   }
   // Cheek guards under an embossed, crested helmet.
   g.oval(skin,0,.775,.035,.138,.177,.137);
   g.oval(black,0,.77,-.043,.161,.194,.12);
   g.stack(black,[[0,.559,.087,.034,.021],[0,.658,.073,.127,.096],[0,.715,.062,.14,.101]]);
   g.oval(skin,0,.75,.164,.025,.039,.037,5);
   for(let s of [-1,1]){
     g.rod(black,[s*.017,.797,.167],[s*.099,.815,.135],.013,.017,5);
     g.rod(black,[s*.008,.712,.17],[s*.102,.684,.157],.022,.012,5);
     g.rod(gold,[s*.132,.829,.041],[s*.15,.673,.03],.046,.033,6);
     g.oval(hi,s*.147,.643,.044,.027,.047,.027,5);
     g.oval(brass,s*.265,.51,0,.166,.102,.164);
     g.oval(gold,s*.284,.548,0,.145,.098,.159);
   }
   g.stack(brass,[[0,.826,0,.174,.183],[0,.917,0,.153,.161],[0,.997,-.022,.081,.076],[0,1.061,-.029,.025,.03]],10);
   g.stack(gold,[[0,.807,0,.174,.182],[0,.852,0,.18,.185]],10);
   g.oval(hi,0,.867,.179,.043,.088,.029,6);
   g.chain(red,[[0,1.001,-.019,.037],[0,1.147,-.097,.08],[0,1.114,-.246,.051],[0,.928,-.35,.014]]);
   g.rod(gold,[0,1,-.025],[0,1.08,-.055],.066,.045);
   // Side buckler with studded boss.
   let px=-.446,py=.065,pz=.073;
   g.rod(brass,[px+.06,py,pz-.08],[px,py,pz],.315,.339,14);
   g.rod(gold,[px,py,pz],[px-.012,py,pz+.016],.344,.343,14);
   g.rod(blue,[px-.012,py,pz+.016],[px-.061,py,pz+.081],.315,.217,14);
   g.oval(gold,px-.065,py,pz+.087,.104,.1,.103);
   for(let j=0;j<8;j++)g.oval(hi,px-.051+.15*cos(j*pi/4),py+.234*sin(j*pi/4),pz+.074+.111*cos(j*pi/4),.031,.031,.031,5);
   g.finish();
   // The left arm holds the bow. The right elbow follows the drawing hand.
   const bow=group(torso);
   g=build(bow);
   for(let s of [-1,1]){
     g.chain(brass,[[0,0,0,.037],[.041*s,.263*s,-.025,.044],[.082*s,.536*s,-.18,.028],[.105*s,.689*s,-.227,.018]]);
     g.rod(hi,[s*.088,s*.548,-.18],[s*.123,s*.735,-.18],.034,.009);
   }
   g.oval(skin,0,0,0,.071,.078,.061);g.finish();
   const arm=stretch(torso,skin,.092,.066), pull=stretch(torso,gold,.088,.052),
         front=stretch(torso,skin,.089,.064), bracer=stretch(torso,brass,.085,.056),
         top=stretch(torso,hi,.008),bottom=stretch(torso,hi,.008);
   g=build(torso);
   g.oval(skin,0,0,0,.07,.069,.069,6);
   g.rod(hi,[0,0,0],[.14,0,1],.013,.012,5);
   g.rod(steel,[.135,0,.94],[.153,0,1.094],.04,.002,5);
   const hand=g.finish(),R=vec(-.253,.494,.062),L=vec(.26,.507,.073),E=vec(),F=vec(),A=vec(),B=vec();
   anim.push((t,speed,draw,hit)=>{
     const a=sin(t*2.8+phase);
     torso.rotation.x=.055+.027*a-.22*hit;
     torso.rotation.y=-.22*draw+.06*a;
     bow.position.set(.284-.06*draw,.249+.312*draw,.487+.226*draw);
     let h=hand.position;h.set(-.038-.031*draw,bow.position.y,.454-.333*draw);
     hand.rotation.y=.47-.31*draw;
     E.set(-.438-.076*draw,.233+.312*draw,.27-.483*draw);
     F.set(.408,.319+.187*draw,.284+.083*draw);
     arm(R,E);pull(E,h);front(L,F);bracer(F,bow.position);
     top(h,A.set(.105,.689,-.227).add(bow.position));bottom(h,B.set(-.105,-.689,-.227).add(bow.position));
   });
 }
 // Hooves and upper legs swing independently. Batch repeated rig elements in
 // their common parent space so the entire team uses four leg draw calls.
 const legs=new Map();
 function gaitPart(parent,key,source,base,joint,child){
   if(!legs.has(key)){
     const mesh=new T.InstancedMesh(source.geometry,mat,kind==='chariot'?4:2);
     mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     source.geometry.addEventListener('dispose',()=>mesh.dispose());
     parent.add(mesh);legs.set(key,{mesh,slots:0});
   }
   const batch=legs.get(key), index=batch.slots++, matrix=new T.Matrix4();
   source.removeFromParent();
   return ()=>{
     base.updateMatrix();joint.updateMatrix();
     matrix.multiplyMatrices(base.matrix,joint.matrix);
     if(child){child.updateMatrix();matrix.multiply(child.matrix)}
     batch.mesh.setMatrixAt(index,matrix);batch.mesh.instanceMatrix.needsUpdate=true;
   };
 }
 function horse(parent,x,z,tone,offset,team){
   const base=group(parent,x,0,z), body=group(base,0,1.23,0);
   let g=build(body);
   g.oval(tone,0,0,0,.38,.433,.933,10);
   g.oval(tone,0,.015,-.532,.406,.414,.514);
   g.oval(tone,0,-.036,.556,.344,.466,.425);
   g.stack(tone,[[0,.014,.485,.332,.42],[0,.405,.756,.247,.353],[0,.816,.935,.18,.247],[0,.929,1.046,.13,.164]]);
   g.chain(black,[[0,.279,.303,.133],[0,.615,.596,.127],[0,.925,.792,.115],[0,1.022,1.061,.069]]);
   g.stack(contrast,[[0,-.284,-.115,.419,.522],[0,.078,-.115,.412,.498],[0,.417,-.115,.269,.429]]);
   g.stack(gold,[[0,-.287,-.115,.424,.525],[0,-.244,-.115,.427,.516]]);
   g.oval(dark,0,.416,-.145,.318,.118,.444);
   g.rod(gold,[0,.054,.924],[0,.054,1.012],.126,.087);
   for(let s of [-1,1]){
     g.rod(brass,[s*.305,.232,.437],[0,.053,.971],.055,.065);
     g.rod(dark,[s*.174,.212,-.695],[s*.223,.848,1.198],.019,.015,5);
   }
   g.finish();
   g=build(body,0,.81,1.018);
   g.oval(tone,0,-.048,.149,.213,.271,.322);
   g.rod(tone,[0,-.037,.198],[0,-.351,.529],.193,.127,8);
   g.oval(black,0,-.351,.504,.153,.121,.168);
   g.rod(gold,[0,-.232,.423],[0,-.274,.459],.16,.158);
   g.rod(contrast,[0,.233,.108],[0,-.004,.427],.099,.071);
   g.rod(gold,[0,.225,.119],[0,.373,.08],.087,.032);
   g.rod(red,[0,.327,.087],[0,.589,-.126],.081,.013);
   for(let s of [-1,1]){
     g.rod(tone,[s*.115,.131,.007],[s*.183,.396,.049],.068,.012);
     g.oval(black,s*.166,.005,.295,.044,.04,.04,5);
     g.rod(brass,[s*.18,.105,.149],[s*.131,-.249,.455],.024,.022,5);
   }
   const head=g.finish();head.rotation.y=.19;
   g=build(body,0,.17,-.977);g.chain(black,[[0,0,0,.086],[0,-.319,-.203,.094],[0,-.824,-.241,.045],[0,-1.066,-.363,.011]]);
   const tail=g.finish();
   for(let s of [-1,1])for(let f of [-1,1]){
     const leg=group(base,s*.223,1.246,f*.568);
     g=build(leg);
     g.rod(tone,[0,.055,0],[0,-.579,.087*f],.172,.079);
     g.oval(tone,0,-.564,.087*f,.091,.112,.091,6);const thigh=g.finish();
     g=build(leg,0,-.562,.087*f);
     g.rod(tone,[0,0,0],[0,-.539,-.038*f],.068,.046);
     g.rod(brass,[0,-.295,-.019*f],[0,-.43,-.028*f],.071,.068);
     g.rod(black,[0,-.51,-.037*f],[0,-.68,.017],.072,.099);
     const hoof=g.finish();
     const upper=gaitPart(parent,'thigh'+f,thigh,base,leg),
           lower=gaitPart(parent,'hoof'+f,hoof,base,leg,hoof);
     anim.push((t,speed)=>{
       const a=t*10.6+phase+offset+(s===1?pi:0)+(f===1?0:pi*.9);
       leg.rotation.x=(f*.091+.425*sin(a)*speed);
       hoof.rotation.x=(.13+speed*.713*Math.max(0,cos(a)))*f;
       leg.position.y=1.242-.09*speed*Math.abs(sin(a));
       upper();lower();
     });
   }
   anim.push((t,speed)=>{
     let a=sin(t*10.6+phase+offset);
     body.position.y=1.23+.042*speed*a+.012*sin(t*3+offset);
     head.rotation.x=.132*speed*a+.035*sin(t*2+phase);
     tail.rotation.x=.118+.486*speed+.098*a;
     tail.rotation.z=.172*sin(t*4.1+offset);
   });
   if(!team)archer(body,.61,true);
 }
 function standard(parent,x,y,z){
   let g=build(parent);
   g.rod(brass,[x,0,z],[x,y,z],.035,.026);g.rod(hi,[x,y-.031,z],[x,y+.258,z],.078,.001);g.finish();
   g=build(parent,x,y,z);
   g.face(red,[0,0,0],[0,-.791,0],[-1.25,-.281,-.591]);
   g.face(gold,[0,0,.006],[0,-.063,.006],[-1.259,-.281,-.59]);
   g.face(gold,[0,-.79,.006],[0,-.722,.006],[-1.26,-.281,-.59]);
   g.oval(gold,-.273,-.34,-.127,.149,.154,.092);
   const flag=g.finish();
   anim.push(t=>{flag.rotation.y=.16*sin(6*t+phase);flag.rotation.z=.073*sin(4*t)});
 }
 function chariot(parent){
   horse(parent,-.588,2.92,0x62302a,0,true);
   horse(parent,.588,2.92,0x331e22,1.25,true);
   const cart=group(parent,0,1.008,0);
   let g=build(cart);
   g.box(brass,0,0,0,2.284,.201,1.91);g.box(gold,0,.113,0,2.325,.064,1.944);
   g.box(cloth,0,.411,.885,2.19,.591,.097);
   g.box(gold,0,.731,.893,2.287,.079,.154);
   g.rod(gold,[0,.382,.912],[0,.382,1.031],.333,.258,12);
   g.rod(red,[0,.382,1.025],[0,.382,1.094],.216,.111,10);
   g.rod(brass,[0,-.272,0],[0,.435,3.237],.09,.063);
   g.rod(gold,[-1.113,.472,3.306],[1.113,.472,3.306],.06);
   for(let s of [-1,1]){
     g.box(blue,s*1.063,.411,0,.123,.641,1.82);g.box(gold,s*1.063,.752,0,.149,.058,1.884);
     g.rod(gold,[s*1.052,.087,.919],[s*1.052,.96,.919],.078,.061);
     g.oval(hi,s*1.052,.987,.919,.115,.125,.115);
     g.rod(dark,[s*.722,.775,.926],[s*.806,1.784,4.25],.018,.013,5);
     for(let j=0;j<3;j++)g.rod(gold,[s*(.378+j*.232),.408,.942],[s*(.378+j*.232),.408,1],.085,.044);
   }
   g.finish();
   for(let s of [-1,1]){
     g=build(parent,1.205*s,.791,0);
     for(let j=0;j<14;j++){
       const p=i=>[0,.733*cos(i*tau/14),.733*sin(i*tau/14)];
       g.rod(brass,p(j),p(j+1),.073,.073,6);
       if(!(j%2))g.rod(gold,[0,0,0],p(j),.055,.033,5);
     }
     g.rod(gold,[-.188,0,0],[.188,0,0],.131,.131,9);
     let wheel=g.finish();anim.push((t,speed,draw,hit,dt)=>{wheel.rotation.x+=dt*speed*9});
   }
   standard(cart,-.933,3.209,-.766);archer(cart,1.021);
   anim.push((t,speed)=>{cart.position.y=1.008+.033*speed*sin(13*t+phase)});
 }
 function elephant(parent){
   const gray=0x60616a, dove=0x807e80, accent=0x892036;
   const bull=group(parent,0,2,0);
   let g=build(bull);
   g.oval(gray,0,0,-.242,1.056,1.108,1.687,12);
   g.stack(blue,[[0,-.628,-.174,1.128,1.172],[0,.151,-.174,1.172,1.123],[0,1,-.174,.711,.87]],12);
   g.stack(gold,[[0,-.653,-.174,1.153,1.19],[0,-.564,-.174,1.153,1.19]],12);
   for(let s of [-1,1]){
     g.rod(brass,[s*.612,.744,.723],[s*.834,-.515,.656],.066);
     for(let i=-2;i<=2;i++)g.rod(gold,[s*1.107*Math.sqrt(1-i*i*.117),-.607,i*.421-.174],[s*1.131*Math.sqrt(1-i*i*.117),-.815,i*.421-.174],.075,.008);
   }
   g.box(red,0,1.059,-.202,1.642,.227,1.335);
   g.box(gold,0,1.198,-.202,1.71,.081,1.38);
   for(let s of [-1,1]){
     g.box(brass,s*.737,1.494,-.2,.075,.566,1.19);
     g.box(gold,s*.737,1.797,-.2,.114,.058,1.246);
     g.rod(gold,[s*.736,1.171,.433],[s*.736,1.982,.433],.073,.047);
     g.oval(hi,s*.736,1.997,.433,.097,.106,.097);
   }
   g.box(blue,0,1.449,.413,1.444,.363,.083);g.box(gold,0,1.657,.413,1.491,.071,.109);g.finish();
   archer(group(bull,0,0,-.197),2.137);
   g=build(bull,0,.329,1.023);
   g.oval(gray,0,0,.252,.758,.896,.826,12);
   g.oval(accent,0,.391,.415,.713,.548,.752,12);
   g.rod(brass,[0,.735,.519],[0,.994,.534],.356,.142,10);
   g.rod(gold,[0,.922,.534],[0,1.23,.555],.151,.013);
   for(let s of [-1,1]){
     g.oval(dove,s*.814,-.061,.021,.597,.756,.195,10);
     g.oval(gray,s*.857,.033,.084,.521,.629,.156);
     g.oval(black,s*.433,-.112,.902,.103,.083,.077);
     g.oval(hi,s*.422,-.096,.975,.023,.019,.016,5);
     g.rod(gold,[s*.675,.418,.544],[s*.324,.057,1.109],.073,.049);
     g.rod(hi,[s*.325,.057,1.104],[0,-.593,1.069],.042,.042);
     g.chain(0xffe4b8,[[s*.37,-.525,.755,.148],[s*.522,-.776,1.295,.101],[s*.62,-.753,1.857,.07],[s*.628,-.491,2.211,.009]],9);
     g.rod(gold,[s*.435,-.635,.978],[s*.491,-.707,1.148],.16,.139);
   }
   g.stack(gold,[[0,-.559,1.022,.058,.058],[0,.145,.936,.367,.254],[0,.772,.703,.16,.243]],10);
   g.oval(blue,0,.177,1.18,.116,.196,.061);
   const head=g.finish();
   g=build(head,0,-.333,.92);
   g.chain(gray,[[0,0,0,.317],[0,-.554,.277,.259],[0,-1.161,.338,.176],[0,-1.484,.628,.134],[0,-1.425,1.057,.103],[0,-1.235,1.207,.092]],10);
   g.rod(brass,[0,-.471,.237],[0,-.583,.282],.283,.265,10);
   g.rod(gold,[0,-1.44,.97],[0,-1.406,1.075],.134,.115,10);
   const trunk=g.finish();
   for(let s of [-1,1])for(let f of [-1,1]){
     g=build(parent,s*.573,1.819,f*.824-.158);
     g.stack(gray,[[0,-1.815,0,.335,.364],[0,-1.665,0,.349,.368],[0,-1.431,0,.253,.251],[0,-.824,.116*f,.317,.318],[0,.071,0,.398,.411]],9);
     g.rod(gold,[0,-1.401,0],[0,-1.254,.03*f],.279,.272,9);
     for(let i=-1;i<=1;i++)g.oval(dove,.178*i,-1.748,.307-.038*i*i,.092,.076,.087,6);
     let leg=g.finish();anim.push((t,speed)=>{leg.rotation.x=.272*speed*s*f*sin(5*t+phase)});
   }
   anim.push((t,speed)=>{
      bull.rotation.z=.036*speed*sin(5*t+phase);
      bull.position.y=2+.053*speed*sin(10*t+phase);
      head.rotation.y=.084*sin(t*2.2+phase);
      trunk.rotation.z=.186*sin(t*3.7+phase);trunk.rotation.x=.132*sin(t*4);
   });
 }
 const model=group(root);
 const sizes={archer:[1.64,1.435,2.18],rider:[1.65,2.36,3.08],chariot:[3.49,2.55,4.51],elephant:[2.85,4.65,5.39]};
 const [width,aimHeight,height]=sizes[kind]||sizes.archer;
 if(kind==='elephant')elephant(model);
 else if(kind==='chariot')chariot(model);
 else if(kind==='rider')horse(model,0,.136,sin(phase)>.3?0x8c4529:0x4c2924,0,false);
 else archer(model,.898);
 root.name='Kuru '+kind;
 const update=(t,dt,{speed=0,draw=0,hit=0}={})=>{
   model.rotation.x=-.055*hit;
   model.position.z=-.07*hit;
   mat.emissive.setRGB(.72*hit,.202*hit,.045*hit);
   for(let cb of anim)cb(t,speed,draw,hit,dt);
 };
 update(0,0);
 return {root,update,height,width,aimHeight};
};
})();
