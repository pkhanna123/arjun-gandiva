/* The chariot of Arjuna. Geometry is grouped by moving joint, with vertex
   colours for the enamel, fabric, skin and gilding. Coordinates are metres. */
window.makeRatha = function makeRatha(T){
  'use strict';
  const V=(...a)=>new T.Vector3(...a),PI=Math.PI,tau=PI*2, {sin,cos}=Math;
  function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);if(p)p.add(g);return g}
  const root=group(), car=group(root), gold=0xe99728,sun=0xffce63,ivory=0xffecac, bronze=0x9b4916, wood=0x551f13,
   wine=0x80131e,scarlet=0xcf2224,azure=0x16556c,teal=0x00a59e,tealDark=0x053238,ink=0x151321, black=0x25151b,
   white=0xfbf0df, gray=0xb7ada8, saffron=0xf8830a;
  root.name='Arjuna and Krishna';
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x353030,side:T.DoubleSide});
  const shapes=new Map(),colors=new Map(),v=V(),axis=V(0,1,0),quat=new T.Quaternion(),rot=new T.Euler();
  function color(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
  function shape(key,create){if(!shapes.has(key))shapes.set(key,create());return shapes.get(key)}
  let pts=[],inds=[],rgb=[];
  function add(c,x,y,z){let k=color(c);pts.push(x,y,z);rgb.push(k.r,k.g,k.b)}
  function put(c,geo,x,y,z,a,b,d,q){
    const p=geo.attributes.position, offset=pts.length/3, index=geo.index.array;
    for(let i=0;i<p.count;i++){
      v.set(p.getX(i)*a,p.getY(i)*b,p.getZ(i)*d);
      if(q)v.applyQuaternion(q);add(c,x+v.x,y+v.y,z+v.z)
    }
    for(let i=0;i<index.length;i++)inds.push(index[i]+offset)
  }
  function finish(parent,x=0,y=0,z=0){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(inds);g.computeVertexNormals();
    const m=new T.Mesh(g,material);parent.add(m);m.position.set(x,y,z);
    pts=[];rgb=[];inds=[];return m
  }
  function angles(x=0,y=0,z=0){return quat.setFromEuler(rot.set(x,y,z))}
  function ball(c,x,y,z,rx,ry=rx,rz=rx,a=0,b=0,d=0,n=8){
    put(c,shape('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n*.65|0))),x,y,z,rx,ry,rz,angles(a,b,d))
  }
  function box(c,x,y,z,a,b,d,rx=0,ry=0,rz=0){put(c,shape('b',()=>new T.BoxGeometry()),x,y,z,a,b,d,angles(rx,ry,rz))}
  function rod(c,a,b,r,s=r,n=7){
    const q=v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=q.length();if(h<1e-6)return;
    const dir=quat.setFromUnitVectors(axis,q.normalize());
    put(c,shape('r'+n+':'+s/r,()=>new T.CylinderGeometry(s/r,1,1,n)),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,dir)
  }
  function path(c,r,...arr){for(let i=1;i<arr.length;i++)rod(c,arr[i-1],arr[i],r,r,5)}
  // Elliptical cross sections in increasing height. [height,radius x,radius z,z,x]
  function shell(c,rings,n=12){
    let start=pts.length/3;
    for(let i=0;i<rings.length;i++){
      let [y,rx,rz,z=0,x=0]=rings[i];
      for(let j=0;j<n;j++){
        const a=tau*j/n;add(c,x+rx*cos(a),y,z+rz*sin(a));
        let k=start+i*n+j,l=start+i*n+(j+1)%n;
        if(i)inds.push(k-n,k,l,l,l-n,k-n)
      }
    }
  }
  function rim(c,x,y,z,r,t,a=0,b=0,n=28){
    put(c,shape('o'+n+':'+t/r,()=>new T.TorusGeometry(1,t/r,6,n)),x,y,z,r,r,r,angles(a,b))
  }
  // Embossed lotus facing the viewer.
  function lotus(x,y,z,r,petals=12){
    rim(sun,x,y,z,r,r*.055,0,0,16);
    for(let i=0;i<petals;i++){
      let a=tau*i/petals;ball(i%2?gold:sun,x+sin(a)*.63*r,y+cos(a)*.63*r,z,.129*r,.29*r,.08*r,0,0,-a,6)
    }
    ball(sun,x,y,z,r*.36,r*.36,r*.1);ball(teal,x,y,z+.08*r,r*.23,r*.23,r*.11)
  }
  const wheels=[];
  rod(wood,[-1.4,.76,0],[1.4,.76,0],.1);
  box(wood,0,.88,0,2.1,.16,1.91);
  box(gold,0,.97,0,2.12,.055,1.94);
  box(wine,0,1,0,2.05,.02,1.88);
  box(bronze,0,1.28,-.91,2.14,.62,.13);
  for(const s of [-1,1]){
    box(wood,s*1.03,1.24,0,.09,.55,1.86);
    box(gold,s*1.03,1.52,0,.14,.07,1.95);
    for(let i=-1;i<=1;i++){
      const p=[s*1.025,1.5,i*.875];
      rod(sun,p,[p[0],1.75,p[2]],.05,.035);ball(gold,p[0],1.78,p[2],.09,.12,.09)
    }
    for(let j=0;j<9;j++)ball(gold,s*1.08,1.34,-.82+j*.205,.05,.068,.067);
    rod(wood,[s*.64,.89,-.7],[s*.72,1.3,-4.4],.078,.045);
    rod(gold,[s*.64,.94,-.7],[s*.72,1.33,-4.4],.037,.026)
  }
  // Gilt stern rail with inset enamel sun and scallops
  box(wood,0,1.08,.925,2.12,.47,.13);
  box(wine,0,1.09,1,1.99,.31,.03);
  for(let y of [.86,.95,1.27,1.33])box(y===.86?gold:sun,0,y,.997,2.16,.046,.095);
  for(let s of [-1,1]){
    for(let j=1;j<5;j++) {
      let x=s*(.159+j*.18);box(gold,x,1.11,1.021,.11,.11,.015,0,0,PI/4);
      ball(j%2?scarlet:teal,x,1.11,1.035,.046,.046,.027)
    }
  }
  ball(bronze,0,1.127,1.034,.27,.27,.027);lotus(0,1.127,1.072,.239);
  finish(car);
  for(let s of [-1,1]){
    rim(wood,0,0,0,.708,.073,0,PI/2,40);
    for(let r of [.65,.739])rim(gold,s*.057,0,0,r,.029,0,PI/2,36);
    for(let j=0;j<16;j++){
      const a=tau*j/16;rod(j%2?gold:bronze,[0,0,0],[0,.688*cos(a),.688*sin(a)],.042,.024);
      ball(sun,s*.075,.699*cos(a),.699*sin(a),.028)
    }
    rod(bronze,[-.1,0,0],[.1,0,0],.172,.172,14);
    rod(gold,[s*.1,0,0],[s*.18,0,0],.149,.103,14);
    ball(teal,s*.183,0,0,.064,.064,.064);
    wheels.push(finish(car,s*1.21,.765,0))
  }
  // Contact shadows with a soft perimeter; no shadow map needed.
  const shades=[];
  function shade(x,z,w,d){
    const g=new T.PlaneGeometry(2,2);
    const m=shades[0]?.material||new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.100,.052,.033,.64*(1.-smoothstep(.13,1.,length(p))));}'
    });
    const o=new T.Mesh(g,m);o.rotation.x=-PI/2;o.scale.set(w,d,1);o.position.set(x,.026,z);root.add(o);shades.push(o)
  }
  shade(0,0,1.87,1.61);shade(1.2,0,.27,.67);shade(-1.2,0,.27,.67);
  const horses=[];
  // Build one harnessed stallion; clones reuse all geometry and materials.
  function stallion(){
    const body=group(null),neck=group(body,0,.12,-.54),head=group(neck,0,.73,-.36);
    ball(white,0,0,0,.371,.41,.96,0,0,0,16);
    for(let s of [-1,1]){
      ball(white,s*.135,0,.566,.23,.382,.41,.25);
      ball(white,s*.145,.017,-.525,.206,.36,.342,-.24);
      ball(wine,s*.31,.13,.076,.066,.36,.408);
      for(let j=-2;j<=2;j++)ball(sun,s*.35,-.13+.023*j*j,.103+j*.142,.032)
    }
    for(let z of [-.42,.467]){
      rim(wood,0,0,z,.338,.057);rim(gold,0,0,z+.036,.336,.032)
    }
    ball(scarlet,0,.329,.062,.303,.134,.51);
    for(let k=-2;k<=2;k++)box(gold,0,.47-.015*k*k,.065+k*.138,.122,.014,.122,0,.785);
    finish(body);
    // Horse's face and mane nod with the stride.
    ball(white,0,.73,-.36,.18,.215,.286,-.2);
    ball(white,0,.597,-.579,.148,.156,.288,-.67);
    ball(gray,0,.456,-.756,.133,.104,.143,-.25);
    for(let s of [-1,1]){
      rod(white,[s*.093,.84,-.335],[s*.132,1.067,-.396],.071,.011);
      ball(ink,s*.158,.736,-.495,.029,.04,.047);
      ball(black,s*.098,.459,-.824,.023);
      path(wood,.026,[s*.117,.874,-.26],[s*.202,.68,-.38],[s*.147,.45,-.696]);
      path(sun,.026,[s*.137,.874,-.26],[s*.22,.74,-.38],[s*.177,.592,-.58]);
      ball(gold,s*.194,.56,-.475,.059,.068,.059);
      ball(teal,s*.235,.56,-.475,.032);
      rim(sun,s*.148,.438,-.695,.07,.014,0,PI/2,12)
    }
    finish(head,0,-.73,.36);
    shell(white,[[-.24,.26,.265,.048],[.18,.30,.334,-.065],[.549,.222,.24,-.184],[.821,.15,.193,-.326]]);
    for(let j=0;j<7;j++){
      let y=.852-j*.098,z=-.119+j*.073;
      ball(j%2?0xc6b99f:0xe0d6c7,0,y,z,.081,.109,.209,.35);
    }
    finish(neck);
    ball(wine,0,.904,-.298,.082,.075,.089);
    ball(scarlet,0,.993,-.229,.075,.16,.093,.61);
    ball(sun,0,.949,-.29,.061,.052,.07);finish(head,0,-.73,.36);
    const tail=group(body,0,.156,.848);
    for(let i=-1;i<=1;i++){
      let x=i*.061;
      rod(i?gray:0xe4d9bf,[0,0,0],[x,-.245,.334],.088,.086);
      rod(i?gray:0xe4d9bf,[x,-.245,.334],[x*1.52,-.838,.504+i*.065],.095,.031)
    }
    rim(gold,0,-.139,.166,.114,.031,.6);finish(tail);
    for(let front of [true,false])for(let sign of [-1,1]){
      const upper=group(body,sign*.196,-.077,front?-.582:.595),knee=group(upper,0,-.555,0);
      ball(white,0,-.108,0,.14,.297,.148);
      rod(white,[0,-.12,0],[0,-.548,0],.111,.065);ball(gray,0,-.553,0,.072);
      finish(upper);rod(white,[0,0,0],[0,-.441,0],.062,.052);
      rod(wine,[0,-.238,0],[0,-.367,0],.064);rod(gold,[0,-.288,0],[0,-.32,0],.068);
      ball(white,0,-.445,0,.064,.067,.069);
      rod(black,[0,-.463,0],[0,-.564,-.029],.061,.083);
      finish(knee)
    }
    return body
  }
  const template=stallion();
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.016,z=-4.23+(i===0||i===3?.23:0);
    const h=i===0?template:template.clone();root.add(h);h.position.set(x,1.18,z);
    horses.push({h,x,z});shade(x,z,.68,1.56);
    // Four independent traces from the yoke, paired to Krishna's hands.
    const hand=i<2?.2:.739;
    path(wood,.016,[hand,2.093,-1.13],[x*.57+hand*.43,1.737,-3.06],[x+.155,1.756,z-1.22]);
    path(bronze,.014,[hand,2.086,-1.13],[x*.56+hand*.44-.171,1.709,-3.026],[x-.155,1.756,z-1.22])
  }
  const traceMesh=finish(root),trace=traceMesh.geometry.attributes.position;
  const traceRest=trace.array.slice();
  traceMesh.frustumCulled=false;
  rod(gold,[-1.95,1.413,-4.766],[1.95,1.413,-4.766],.05);
  for(let x of [-1.95,1.95])ball(bronze,x,1.413,-4.766,.092);
  finish(root);
  function person(isK){
    const skin=isK?0x448cc0:0xb9653e,cloth=isK?0xffc026:0xc0291a,cloak=isK?0x028686:0x900f20;
    const legs=group(car,isK?.48:-.48,1,isK?-.553:.167),body=group(legs,0,.87,0), head=group(body,0,.67,0);
    for(let s of [-1,1]){
      let x=s*.164,z=s*(isK?.082:.275);
      rod(cloth,[s*.102,.87,0],[x,.47,z*.62],.133,.154,10);
      rod(cloth,[x,.5,z*.62],[x,.151,z],.158,.091,10);
      rod(gold,[x,.222,z],[x,.17,z],.113,.097);
      ball(wood,x,.075,z-.054,.101,.077,.176)
    }
    shell(cloth,[[.55,.259,.19],[.75,.22,.157],[.91,.16,.116]]);
    shell(gold,[[.535,.263,.196],[.572,.26,.194]]);
    shell(bronze,[[.78,.224,.169],[.889,.201,.155]]);
    for(let j=0;j<12;j++)ball(sun,.213*cos(j*PI/6),.836,.161*sin(j*PI/6),.037);
    finish(legs);
    shell(skin,[[-.075,.196,.141],[.13,.168,.113],[.448,.259,.151],[.526,.246,.108],[.584,.085,.085],[.678,.076,.073]]);
    if(!isK){
      shell(0x144453,[[0,.205,.159],[.143,.185,.129],[.46,.27,.169],[.518,.262,.156],[.572,.107,.104]]);
      for(let j=0;j<6;j++){
        let y=.006+j*.047; shell(j%2?gold:bronze,[[y,.201+.005*j,.161],[y+.029,.19+.005*j,.155]])
      }
      lotus(.027,.36,.168,.112);
      // Scabbard and peacock-blue fletching
      rod(wood,[-.18,-.032,.17],[.278,.639,.177],.072,.094,11);
      for(let k of [.08,.71,.96]){
        let x=-.18+k*.458,y=-.032+k*.671;rod(sun,[x,y,.177],[x+.026,y+.038,.177],.1)
      }
      for(let j=0;j<6;j++){
        let x=.36+j*.034,y=.905-(j%3)*.06,z=.15+(j%2)*.047;
        rod(ivory,[.245+j*.013,.617,.174],[x,y,z],.007);
        ball(j%2?teal:0x3687aa,x-.017,y-.03,z,.026,.078,.019,0,0,-.43)
      }
    }else{
      shell(saffron,[[-.021,.212,.17],[.111,.19,.154]]);
      for(let j=-3;j<=3;j++)ball(ivory,.062*j,.31+.018*j*j,.145-.0068*j*j,.046);
    }
    for(let s of [-1,1]){
      ball(gold,s*.251,.487,0,.133,.105,.182);
      ball(sun,s*.25,.536,0,.117,.083,.163);
      ball(isK?teal:scarlet,s*.297,.51,.129,.045,.047,.037);
    }
    ball(cloak,isK?.197:-.195,.519,0,.089,.102,.183);
    rod(gold,[0,.565,0],[0,.606,0],.133,.11,14);finish(body);
    // Crown, earrings and dark hair, longer curls at Krishna's shoulders.
    ball(skin,0,.084,0,.126,.168,.139,0,0,0,14);
    ball(ink,0,.121,.062,.151,.171,.142,0,0,0,14);
    for(let i=-3;i<=3;i++){
      let x=i*.042;
      ball(i%2?black:ink,x,.011,.123,.046,isK?.218:.139,.079,-.28);
      if(isK)ball(i%2?ink:black,x,-.146,.153,.046,.129,.061,.13)
    }
    for(let s of [-1,1]){
      ball(skin,s*.126,.076,-.024,.032,.059,.034);
      rim(sun,s*.134,.006,-.024,.044,.012,0,.521*s,12);
      ball(gold,s*.134,-.041,-.024,.023);
      ball(black,s*.056,.091,-.126,.023,.008,.01);
      ball(wood,s*.056,.108,-.126,.031,.006,.008,0,0,.093*s)
    }
    ball(skin,0,.066,-.134,.017,.036,.024);
    box(white,0,.135,-.128,.011,.036,.01);
    shell(gold,[[.149,.166,.175],[.181,.177,.186],[.251,.132,.146],[.309,.109,.118],[.383,.034,.034]],16);
    for(let j=0;j<12;j++){
      let x=cos(j*PI/6),z=sin(j*PI/6);
      ball(j%2?sun:ivory,x*.133,.251,z*.139,.033,.079,.034,.391*-z,0,.391*x,6);
      ball(j%2?teal:scarlet,x*.17,.174,z*.176,.024)
    }
    for(let y of [.146,.205,.313])rim(sun,0,y,0,y===.313?.105:.17,.014,PI/2,0,16);
    ball(sun,0,.392,0,.042,.053,.042);
    if(isK){
      rod(gold,[.068,.293,.062],[.274,.602,.12],.009,.005);
      for(let i=0;i<4;i++)ball([0x08695d,0x50bb8a,sun,0x073572][i],.231,.531,.112+i*.022,.083-i*.014,.153-i*.033,.024,0,0,-.54,12)
    }else ball(scarlet,0,.417,0,.028,.047,.028);
    finish(head);
    let arms=[];
    for(let s of [-1,1]){
      const upper=group(body),lower=group(body);
      rod(skin,[0,0,0],[0,1,0],.085,.062,10);
      rod(sun,[0,.315,0],[0,.427,0],.089,.085,9);
      rod(bronze,[0,.456,0],[0,.5,0],.084,.082);
      finish(upper);ball(skin,0,.018,0,.068,.215,.07);
      rod(skin,[0,0,0],[0,1,0],.067,.042,9);
      rod(isK?sun:bronze,[0,.227,0],[0,.856,0],.073,.054,10);
      for(let j of [.25,.48,.791,.915])rod(gold,[0,j,0],[0,j+.055,0],.08-.022*j);
      ball(skin,0,1,0,.058,.164,.066);finish(lower);
      arms.push({upper,lower,shoulder:V(s*.254,.477,0),elbow:V()})
    }
    return {legs,body,head,arms}
  }
  let arjun=person(false),krishna=person(true),bow=group(arjun.body,-.228,.501,-.66);
  const arrowOrigin=group(bow);arrowOrigin.name='Gandiva';
  for(let s of [-1,1]){
    let last=[0,0,0];
    for(let i=1;i<=14;i++){
      let u=i/14,end=[0,s*u*.835,u*u*.413-Math.pow(u,10)*.127];
      rod(i%3?gold:ivory,last,end,.034-u*.017,.033-u*.017);
      if(i%4===0)ball(scarlet,...end,.033);
      last=end
    }
    ball(sun,...last,.042,.052,.042)
  }
  rod(wood,[0,-.117,0],[0,.117,0],.032);finish(bow);
  const lineGeom=new T.BufferGeometry().setFromPoints([V(0,-.834,.286),V(0,0,.286),V(0,.834,.286)]);
  bow.add(new T.Line(lineGeom,new T.LineBasicMaterial({color:ivory})));
  rod(wood,[0,0,0],[0,0,-1.034],.011);
  rod(sun,[0,0,-.978],[0,0,-1.137],.042,.001);ball(teal,0,0,-.069,.027,.033,.079);
  const arrow=finish(bow);
  function link(m,a,b){
    m.position.copy(a);v.copy(b).sub(a);m.scale.y=Math.max(.001,v.length());
    m.quaternion.setFromUnitVectors(axis,v.normalize())
  }
  function arm(o,p,x,y,z){
    const e=o.elbow;
    e.set(x,y,z);link(o.upper,o.shoulder,e);link(o.lower,e,p)
  }
  const nock=V(),kleft=V(-.28,.235,-.594),kright=V(.26,.235,-.59);
  arm(krishna.arms[0],kleft,-.376,.24,-.22);
  arm(krishna.arms[1],kright,.369,.24,-.205);
  // Hand-painted emblem on a two-tailed silk standard. The silhouette of
  // Hanuman carries a mace and bears his curled tail behind him.
  let bannerMap=null;
  if(typeof document!=='undefined'){
    let c=document.createElement('canvas');c.width=512;c.height=256;
    let ctx=c.getContext('2d');
    if(ctx){
      ctx.fillStyle='#be1616';ctx.fillRect(0,0,512,256);
      ctx.fillStyle='#ffca58';ctx.fillRect(0,3,512,9);ctx.fillRect(0,244,512,9);
      ctx.fillRect(0,19,512,3);ctx.fillRect(0,234,512,3);
      ctx.strokeStyle='#ffd359';ctx.lineCap='round';ctx.lineWidth=7;
      ctx.beginPath();ctx.arc(185,128,95,0,tau);ctx.stroke();
      ctx.save();ctx.translate(185,128);
      for(let i=0;i<28;i++){ctx.rotate(tau/28);ctx.fillRect(-2,-91,4,9)}
      ctx.restore();
      function stroke(w,...p){
        ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...p[0]);
        for(let v of p.slice(1))ctx.lineTo(...v);ctx.stroke()
      }
      function spot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
      ctx.beginPath();ctx.moveTo(175,151);ctx.bezierCurveTo(134,163,109,115,130,98);
      ctx.bezierCurveTo(150,81,154,115,140,111);ctx.lineWidth=7;ctx.stroke();
      spot(187,84,16);spot(200,88,8);spot(184,66,8);
      stroke(25,[178,149],[186,117]);stroke(16,[170,110],[199,109]);
      stroke(13,[172,109],[149,132],[164,146]);
      stroke(12,[198,109],[217,127],[228,112]);
      stroke(7,[215,77],[238,148]);spot(216,78,15);
      stroke(15,[181,148],[209,147],[197,188],[211,190]);stroke(16,[176,148],[150,179],[173,187]);
      ctx.fillStyle='#ef9a2d';for(let j=0;j<6;j++){spot(310+j*31,51,6);spot(310+j*31,205,6)}
      bannerMap=new T.CanvasTexture(c);bannerMap.colorSpace=T.SRGBColorSpace
    }
  }
  rod(bronze,[1.002,1.37,.68],[1.109,3.941,.68],.031,.021);
  for(let y of [3.209,3.79,3.91])ball(sun,1.109,y,.68,.053,.067,.05);
  rod(sun,[1.109,3.913,.68],[1.114,4.07,.68],.061,.003);
  finish(car);
  const fabrics=[];
  function silk(parent,x,y,z,width,len,c,flag=false){
    const g=new T.PlaneGeometry(1,1,flag?23:5,flag?6:14);
    let m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,color:flag&&bannerMap?0xffffff:c,map:flag?bannerMap:null}));
    m.position.set(x,y,z);m.frustumCulled=false;parent.add(m);
    fabrics.push({m,width,len,flag})
  }
  silk(car,1.101,3.81,.68,.613,1.489,scarlet,true);
  silk(arjun.body,-.186,.555,.13,.176,1.32,scarlet);
  silk(krishna.body,.194,.545,.128,.186,1.151,teal);
  silk(krishna.body,.171,.524,.156,.079,1.31,saffron);
  const horseLimbs=template.children.slice(3);
  let phase=0;
  function update(t,dt,opts={}){
    let {aimX=0,aimY=0,speed=0,draw=0,flash=0,turn=0,guard=false,water=0}=opts;
    water=Math.max(0,Math.min(1,water));speed*=1-water;
    phase+=dt*(1.4+speed*11.4);
    const wave=sin(phase);
    car.position.y=.019*speed*sin(2*phase);
    car.rotation.set(speed*.009*wave,turn*-.047,turn*-.048+speed*.01*cos(phase));
    for(let wheel of wheels)wheel.rotation.x-=dt*speed*13.159;
    for(let i=0;i<horses.length;i++){
      const {h,x,z}=horses[i],p=phase+i*1.57;
      h.position.set(x+.036*speed*cos(p),1.187+sin(p)*(.013+.072*speed),z+.071*speed*cos(p));
      h.rotation.x=sin(p)*.065*speed-.113*water;h.rotation.y=-turn*.083;
      const neck=h.children[0],head=neck.children[0];
      // Lower the poll first, keeping the muzzle forward as the neck rotates.
      neck.position.z=-.54-.164*water;
      neck.rotation.x=.077*sin(p-.61)*(1-.82*water)+speed*.086-1.761*water;
      head.rotation.x=1.047*water;
      h.children[2].rotation.set(-speed*.494+.173*cos(p),.31*sin(p*.57),0);
      for(let j=0;j<horseLimbs.length;j++){
        let part=h.children[j+3],u=p+(j%2)*1.37+(j<2?0:3.24);
        let bend=(j<2?-1:1)*(.145+speed*Math.max(0,sin(u+.65))*.983);
        part.scale.y=1+water*(j<2?-.069:.054);
        part.rotation.x=-bend*.5+speed*.655*cos(u)+water*.113;
        part.children[0].rotation.x=bend
      }
    }
    // The front ends remain at the bit rings while the reins slacken.
    if(water>0||trace.getY(trace.count-1)!==traceRest[traceRest.length-2]){
      for(let i=0;i<trace.count;i++){
        const z=traceRest[3*i+2],u=Math.max(0,Math.min(1,(-z-3.13)/2.27));
        trace.setY(i,traceRest[3*i+1]-water*(1.45*u+.131));
        trace.setZ(i,z-.157*water*u)
      }
      trace.needsUpdate=true
    }
    const recoil=flash*.21,brace=guard?1:0;
    arjun.body.position.y=.87-brace*.319;
    arjun.body.rotation.set(-.053-brace*.164,-.272-aimX*.892,-turn*.113-recoil*.215,'YXZ');
    arjun.head.rotation.y=.284;
    krishna.body.rotation.set(-.076+.036*wave*speed-.207*water,-turn*.176+.172*water,-turn*.132);
    krishna.head.rotation.x=-.217*water;
    krishna.head.rotation.y=water*(.226+.292*sin(t*.984))-turn*.424+.123*sin(t*1.91)+.47*Math.pow(Math.max(0,sin(t*.923)),7);
    bow.rotation.set(aimY*.515+.085+recoil,.088,.31+brace*.932,'YXZ');
    bow.position.set(-.23,.451+aimY*.25+recoil*.35-brace*.13,-.632-.058*draw+brace*.142);
    const pull=.286+draw*.403;
    lineGeom.attributes.position.setZ(1,pull);lineGeom.attributes.position.needsUpdate=true;
    arrow.position.z=pull;arrow.visible=flash<.27&&!guard;
    nock.set(0,0,pull).applyQuaternion(bow.quaternion).add(bow.position);
    arm(arjun.arms[0],bow.position,-.304,.403+aimY*.124-brace*.087,bow.position.z*.513);
    arm(arjun.arms[1],nock,.128+.066*draw,.342+.193*draw+aimY*.083,nock.z+.253+.283*flash);
    for(let j=0;j<fabrics.length;j++){
      const {m,width,len,flag}=fabrics[j],pos=m.geometry.attributes.position,uv=m.geometry.attributes.uv;
      for(let i=0;i<pos.count;i++){
        const u=uv.getX(i),v=1-uv.getY(i),l=flag?u:v,ruffle=sin(l*10-3*t-2*phase+j)*(.023+.042*speed)*l;
        if(flag){
          const d=len*u*(1-.28*(1-Math.abs(2*v-1))*u*u);
          pos.setXYZ(i,d*(.872-.153*speed),-v*width-.259*d*(1-speed)+ruffle,d*(.35+.263*speed)+2.5*ruffle)
        }else pos.setXYZ(i,(u-.5)*width+(j===1?-1:1)*v*(.26+.081*sin(t+j))+.59*ruffle,-len*v*(.853-.437*speed)+ruffle,.062+len*v*(.21+.651*speed)+.031*sin(u*7))
      }
      pos.needsUpdate=true;m.geometry.computeVertexNormals()
    }
  }
  update(0,0,{});
  return {root,arrowOrigin,update}
};
