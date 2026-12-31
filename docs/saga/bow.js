window.sagaBow=function(host,mode,win){
'use strict';
host.innerHTML=`<div class="sgbow"><style>.sgbow #sb-screen{font:14px Georgia,serif}.sgbow canvas{display:block;position:absolute;inset:0;cursor:none;touch-action:none}
.sgbow #sb-screen{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#101e23c9 0%,transparent 23%,transparent 68%,#0d191be6),radial-gradient(ellipse at center,transparent 42%,#10252e45 100%);text-shadow:0 2px 8px #121611}
.sgbow header,.sgbow footer{position:absolute;left:4.5%;right:4.5%;display:flex;justify-content:space-between;align-items:center}
.sgbow header{top:5%}.sgbow footer{bottom:5%;align-items:end}
.sgbow small,.sgbow button,.sgbow .label{font:600 clamp(9px,.8vw,12px) Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#ffdc8b}
.sgbow h1{font:400 clamp(23px,2.45vw,40px) Georgia,serif;letter-spacing:.18em;margin:0 0 5px}
.sgbow #sb-points{text-align:right}.sgbow #sb-points b{font-weight:400;font-size:clamp(24px,2.75vw,40px);letter-spacing:.05em;display:block}
.sgbow #sb-goal,.sgbow #sb-tip,.sgbow #sb-result{position:absolute;left:50%;text-align:center;transform:translateX(-50%);width:72%}
.sgbow #sb-goal{top:5.5%;font-size:clamp(16px,1.6vw,24px)}
.sgbow #sb-goal span{display:block;margin-bottom:8px;font:600 10px Arial,sans-serif;letter-spacing:.24em;color:#fff0ba}
.sgbow #sb-tip{bottom:5%;font-size:clamp(15px,1.25vw,21px);color:#fffbeb}
.sgbow #sb-hint{display:block;margin-top:9px;font:12px Arial,sans-serif;letter-spacing:.04em;color:#f9e4b9}
.sgbow #sb-result{top:26%;font-size:clamp(22px,3vw,40px);opacity:0;transition:opacity .2s;color:#ffefbd;text-shadow:0 1px 6px #301600,0 0 22px #291509}
.sgbow #sb-ret{position:absolute;width:38px;height:38px;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 2px #1f130a);overflow:visible}
.sgbow #sb-meter{stroke-dasharray:100;stroke-dashoffset:100}
.sgbow #sb-arrows{display:flex;gap:6px;margin-bottom:8px}.sgbow #sb-arrows svg{width:12px;height:32px;fill:#ffdf97}
.sgbow button{pointer-events:auto;border:1px solid #f0cd8566;background:#1425245c;padding:12px 16px;border-radius:3px;cursor:pointer}.sgbow button:hover,.sgbow button:focus-visible{background:#ffdc8b;color:#152222}
.sgbow #sb-end{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:auto;background:#102020ce;backdrop-filter:blur(5px)}
.sgbow #sb-end[hidden]{display:none}.sgbow #sb-end h2{font-size:clamp(32px,4vw,60px);font-weight:400;margin:14px 0}.sgbow #sb-summary{font-size:18px;margin:0 0 28px}
.sgbow #sb-end button{margin:auto;background:#f3cb7f;color:#162624;padding:16px 30px}
@media(max-width:680px){.sgbow #sb-goal{top:16%;width:100%}.sgbow #sb-tip{bottom:12%;width:97%}.sgbow header{top:4%}.sgbow footer{bottom:3%}.sgbow #sb-arrows svg{height:22px}.sgbow #sb-arrows{gap:3px;margin-bottom:4px}.sgbow #sb-result{top:29%}}
@media(max-height:500px){.sgbow #sb-goal{top:5%}.sgbow #sb-tip{bottom:5%;width:52%}.sgbow #sb-hint{margin-top:4px}.sgbow #sb-arrows svg{height:22px}.sgbow #sb-arrows{gap:3px}.sgbow button{padding:10px}.sgbow h1{font-size:17px}}

.sgbow{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:#182627;color:#fff2ce;user-select:none;-webkit-user-select:none;touch-action:none;line-height:1.2}
.sgbow canvas{position:absolute;width:100%;height:100%;inset:0;max-width:none}
.sgbow #sb-screen{background:linear-gradient(#08161bf7,transparent 30%,transparent 70%,#071416f0),radial-gradient(ellipse at center,transparent 45%,#12232e66 100%)}
.sgbow #sb-goal{width:67%;top:4%;font-size:clamp(18px,1.75vw,25px)}
.sgbow #sb-goal span{font-size:11px;color:#ffdb85}
.sgbow #sb-tip{width:58%}
.sgbow #sb-result{top:72%;font-weight:bold;font-size:clamp(16px,2vw,24px);color:#fff9c2}
.sgbow #sb-choice{position:absolute;inset:0;display:grid;place-items:center;background:#102020dd;pointer-events:auto;padding:24px;overflow:auto}
.sgbow #sb-choice>div{max-width:460px;text-align:center}
.sgbow #sb-choice h2{font:normal 30px/1.2 Georgia,serif;color:#ffe3a1;margin:14px 0}
.sgbow #sb-choice p{font:18px/1.45 Georgia,serif;margin:0 0 14px;color:white}
.sgbow #sb-choice button{margin:5px;min-height:44px}
.sgbow #sb-choice[hidden]{display:none}
.sgbow #sb-ret{display:block;position:absolute}
.sgbow header,.sgbow footer{width:auto;padding:0;margin:0;background:none;border:0}
.sgbow #sb-tip,.sgbow #sb-goal,.sgbow #sb-result,.sgbow #sb-points{line-height:1.24}
.sgbow button{text-transform:uppercase;letter-spacing:.12em;font:600 11px Arial,sans-serif;width:auto;height:auto;min-height:42px}
.sgbow #sb-objective{text-transform:none;letter-spacing:normal}
@media(max-width:700px){.sgbow #sb-goal{width:93%;top:12%}.sgbow #sb-tip{bottom:12%;width:94%}.sgbow #sb-result{top:69%}.sgbow header{top:2.8%}}
@media(max-height:480px){.sgbow #sb-goal{width:58%;top:3%;font-size:16px}.sgbow #sb-goal span{font-size:9px;margin-bottom:3px}.sgbow #sb-tip{bottom:4%;width:51%;font-size:14px}.sgbow #sb-hint{font-size:11px}.sgbow #sb-points b{font-size:20px}.sgbow #sb-result{top:70%;font-size:16px}}
</style><canvas id="sb-range" aria-label="Arjuna’s archery range. Hold, aim and release to fire."></canvas>
<div id="sb-screen">
<header><div></div><div id="sb-points"><small>Score</small><b id="sb-score">000</b></div></header>
<div id="sb-goal"><span id="sb-stage">TRIAL I &nbsp; ◆ &nbsp; 0 / 3</span><div id="sb-objective">Strike all three targets</div></div>
<div id="sb-result" role="status"></div>
<footer><div><div id="sb-arrows"></div><small id="sb-count">6 arrows</small></div><button id="sb-restart" title="Restart round (R)">↻ Restart</button></footer>
<div id="sb-tip"><div id="sb-instruction">Hold to draw · Aim · Release</div><span id="sb-hint">Wait for a full gold ring, then release.</span></div>
<svg id="sb-ret" viewBox="-20 -20 40 40" fill="none" stroke="#fff9e4" stroke-width="1.4"><circle r="12" opacity=".8"/><circle id="sb-meter" stroke="#ffca53" stroke-width="3" r="16" pathLength="100" transform="rotate(-90)"/><path d="M-20 0h11M9 0h11M0 -20v11M0 9v11"/><circle r="1.8" fill="white" stroke="none"/></svg>
<div id="sb-choice" hidden><div><small>Indrakila</small><h2>The hunter wears your garland</h2><p>You placed these flowers before Shiva. They now rest on the hunter’s shoulders. What do you do?</p><button id="sb-yieldBow">Lower the bow</button><button id="sb-fight">Challenge him again</button></div></div><div id="sb-end" hidden><small>Gandiva</small><h2 id="sb-message"></h2><p id="sb-summary"></p><button id="sb-again">Retry trial</button></div>
</div>
</div>`;
const $=id=>host.querySelector('#sb-'+id),T=window.THREE;
let canvas=$('range'),view,raf,alive=true;

const birdMode=mode==='bird',fish=mode==='fish',forest=mode==='kirata',raid=mode==='virata',wall=mode==='bhishma',duel=mode==='karna';
const [title,n,quiver]=({bird:['Drona’s test',4,7],fish:['Draupadi’s swayamvara',1,5],kirata:['The hunter of Indrakila',2,5],virata:['The rescue at Matsya',4,8],bhishma:['Day ten · Shikhandi',5,9],karna:['Day seventeen · Karna',4,8]})[mode];
let w,h,aspect,k,spread,px,py,drawAt,pointer,clock,hits,left,score,shot,finished,choice,releaseAt,last,ready,notice,turn,delay,input,fn;
const goals=Array.from({length:n},(_,i)=>({i,x:0,y:0,r:.06,d:10,shown:false,open:false,hit:false}));
function layout(){
 let t=clock,s=spread;
 for(let g of goals){
  const i=g.i;g.shown=!g.hit;g.open=g.shown;
  if(birdMode){
   g.shown=g.open=!g.hit&&(hits<3?i<3:i===3);
   g.d=[10,17,13,8.69][i];g.x=[-s,0,s,0][i];g.y=[-.047,.0282,-.02,.1254][i];g.r=[.077,.054,.062,.025][i];
  }else if(fish){
   g.x=.65*s*Math.cos(t*1.23);g.y=-.100+.031*Math.sin(t*1.23);g.r=.038;g.d=10;
  }else if(forest){
   g.d=11+i*4;g.r=.054;g.x=(i?1:-1)*s*(.68+.30*Math.cos(t*1.5+i*2));g.y=.015+.083*Math.sin(t*1.4+i*2.1);
  }else if(raid){
   g.d=i<2?14:10;g.x=(i%2?1:-1)*s*(.65+.37*Math.sin(.96*t+i*2.9));g.y=i<2?.098+.012*Math.cos(t*5+i):-.055+.014*Math.cos(t*5+i);
   g.r=.051;
  }else if(wall){
   g.d=12;g.r=Math.min(.054,s*.239);g.x=(i-2)*s*.51;g.y=i%2?.069:-.05;g.open=g.shown&&[2,1,3,0,4][hits]===i;
  }else if(duel){
   g.shown=g.open=hits===i;g.x=[-.72*s,.78*s,-.2*s,0][i];g.y=[.069,-.053,.035,.009][i];
   g.d=i===3?13:18-Math.min(1,turn/5)*12;g.r=i===3?.052:.034+Math.min(1,turn/5)*.036;
  }
 }
}
function resize(){
 w=host.clientWidth||innerWidth;h=host.clientHeight||innerHeight;aspect=w/h;k=h/(2*Math.min(.76,Math.max(.4245,.209/aspect)));spread=Math.min(.29,.306*aspect);px=w*.5;py=h*.58;pointer=null;view.resize();layout()
}
function hud(){
 $('score').textContent=String(score).padStart(3,'0');$('stage').textContent=title+'  ·  '+hits+' / '+n;
 $('objective').textContent=birdMode?(hits<3?'Strike three targets':'Aim at the wooden bird’s eye'):fish?'Shoot the red eye in the reflection':forest?'Hit the two moving forest marks':raid?'Cut down all four red standards':wall?'Follow Shikhandi’s gold signal':hits<3?'Intercept three incoming arrows':'Break Karna’s sun standard';
 $('hint').textContent=fish?'Aim at the lower fish. A full draw slows the wheel.':raid?'Aim at the gold emblems above the herd.':wall?'Only the shield inside the shining ring is exposed.':duel&&hits<3?'Hold on the gold ring and release before impact.':'Hold until the gold ring fills, then release.';
 $('arrows').innerHTML='<svg viewBox="0 0 12 32"><path d="M6 0 11 10 7 8 7 24 11 20 11 27 6 32 1 27 1 20 5 24 5 8 1 10Z"/></svg>'.repeat(left);$('count').textContent=left+' arrow'+(left===1?'':'s')
}
function reset(){
 drawAt=turn=score=hits=ready=notice=clock=0;left=quiver;choice=finished=input=false;fn=shot=pointer=null;releaseAt=-500;last=performance.now();px=w/2;py=h*.6;
 for(let g of goals)g.hit=false;
 $('end').hidden=$('choice').hidden=true;$('result').style.opacity=0;layout();hud()
}
function complete(){if(!alive||finished)return;finished=true;win(score)}
function fail(label){
 finished=true;$('end').hidden=false;$('message').textContent=label;$('summary').textContent=hits+' of '+n+' marks · '+score+' points';$('again').focus()
}
function notify(label,now){
 $('result').textContent=label;$('result').style.opacity=1;notice=now+1000;
}
function impact(now){
 let g=shot.goal,off=shot.off;
 shot=null;turn=0;ready=now+280;
 if(g&&g.open&&off<=1){
  let pts=(birdMode&&g.i===3)||fish?100:off<.32?50:35;
  g.hit=true;hits++;score+=pts;layout();hud();
  notify((duel&&g.i<3?'Deflected':off<.32?'Perfect shot':'Hit')+'  +'+pts,now);
  if(hits===n){
   delay=now+680;
   fn=forest?()=>{choice=true;$('choice').hidden=false;$('yieldBow').focus()}:complete;
   return
  }
 }else notify(g&&!g.open&&off<=1?'Wait for the gold signal':'Miss',now);
 if(!left){delay=now+820;fn=()=>fail('Out of arrows')}
}
function power(now){return Math.min(1,Math.max(0,(now-drawAt)/560))}
function move(e){let rect=canvas.getBoundingClientRect();px=e.clientX-rect.left;py=e.clientY-rect.top}
function down(e){
 if(pointer!==null||shot||finished||choice||fn||performance.now()<ready||e.button!==0)return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);move(e);drawAt=performance.now();input=true
}
function release(e){
 if(pointer!==e.pointerId)return;
 move(e);pointer=null;let now=performance.now(),q=power(now);releaseAt=now;
 let x=(px-w/2)/k,y=(h/2-py)/k,goal=null,off=1e4;
 for(let g of goals)if(g.shown){
  let d=Math.hypot(g.x-x,g.y-y)/Math.max(g.r,Math.min(22/k,.092));
  if(d<off){off=d;goal=g}
 }
 let depth=goal?goal.d:12, duration=(depth-.51)/(14+q*40),drop=4.905*duration*duration*(1-q*q)/depth;
 y-=drop;
 if(goal)off=Math.hypot(goal.x-x,goal.y-y)/Math.max(goal.r,Math.min(22/k,.092));
 shot={goal,off,x,y,start:now,duration,depth};left--;hud()
}

function build3D(renderer){
const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),pi=Math.PI,tau=2*pi;
let seed=294+mode.length*7,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),rand=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.028,145);
scene.add(camera);camera.position.y=1.86;
scene.background=C(0xffd594);scene.fog=new T.FogExp2(forest?0x92bcc5:duel?0xed7545:wall?0xe2ab80:0xfad29c,forest?.04:.024);
scene.add(new T.HemisphereLight(0xfff6dd,0xdbb089,1.62));
let sun=new T.DirectionalLight(0xffcf80,2.3);sun.position.set(4,4,-6);scene.add(sun);
let fill=new T.DirectionalLight(0xffefcf,1.28);fill.position.set(-4,5,6);scene.add(fill);
const group=(parent=scene,x=0,y=0,z=0)=>{let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o};
const mats=new Map();
function material(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));return mats.get(c)}
function mesh(p,g,c,x=0,y=0,z=0){let m=new T.Mesh(g,material(c));p.add(m);m.position.set(x,y,z);return m}
const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1,0),ball=new T.IcosahedronGeometry(1,1);
function box(p,c,x,y,z,w,h,d){let m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m}
function oval(p,c,x,y,z,w,h,d,g=rock){let m=mesh(p,g,c,x,y,z);m.scale.set(w,h,d);return m}
function rod(p,c,a,b,r,s=r,n=8){let m=mesh(p,new T.CylinderGeometry(s,r,a.distanceTo(b),n),c);m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m}
const brass=new T.MeshPhongMaterial({color:0xe3a74b,specular:0xffffb2,shininess:18,flatShading:true}),gold=new T.MeshBasicMaterial({color:0xffdf82}),wood=0x522816;
const dome=mesh(scene,new T.SphereGeometry(111,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;
void main(){
 vec3 p=normalize(v);float d=distance(p,normalize(vec3(.123,.205,-1.)));
 vec3 sky=mix(vec3(1.,.64,.29),vec3(.26,.55,.58),smoothstep(.02,.52,p.y));
 sky+=vec3(1.,.56,.16)*(.65*exp(-d*8.)+1.9*exp(-d*34.));
 sky=mix(sky,vec3(1.,1.,.79),1.-smoothstep(.042,.044,d));
 gl_FragColor=vec4(sky*${forest?"vec3(.45,.83,1.)":duel?"vec3(1.,.37,.23)":wall?"vec3(.99,.69,.59)":raid?"vec3(.72,.98,1.22)":"vec3(1.)"},1.);
 #include <colorspace_fragment>
}`}));
dome.position.y=camera.position.y;dome.renderOrder=-10;
// Batch the forest into one shaded mesh. Vertex colours keep individual facets and distant layers.
let land=group();
function bake(root){
 let positions=[],colors=[],point=V();root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;let a=o.geometry.attributes.position,index=o.geometry.index,c=o.material.color;
 for(let i=0;i<(index?index.count:a.count);i++){point.fromBufferAttribute(a,index?index.getX(i):i).applyMatrix4(o.matrixWorld);positions.push(point.x,point.y,point.z);colors.push(c.r,c.g,c.b)}});
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 scene.remove(root);mesh(scene,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
}
function ground(x,z){return -.035+(.18*Math.sin(x*.82+z*.4)+.31*Math.cos(z*.6-x*.2)+.22)*Math.min(1,Math.abs(x)*.09)}
let terrain=[],tint=[];
function vert(x,y,z,col){terrain.push(x,y,z);tint.push(col.r,col.g,col.b)}
for(let j=0;j<85;j++)for(let i=-43;i<43;i++){
 let x=i*.68,z=1-j*.68;
 let edge=Math.abs(x+Math.sin(z*.45)*.8)-2.5,shade=.52+.26*Math.cos(x*1.1+z*.7)+.15*Math.sin(z*1.5);
 let col=C((duel||wall||fish)?pick([0xb88a56,0xa97039,0xb58c59]):edge<rand(-.7,.7)?0xcc9854:pick([0x7f8933,0x708637,0x8f9039])).multiplyScalar(shade*rand(.8,1.15));
 for(let [dx,dz] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){let a=x+.68*dx,b=z-.68*dz;vert(a,ground(a,b),b,col)}
}
for(let i=0;i<(duel||wall||fish?300:3600);i++){
 let x=rand(-14,14),z=rand(-26,-1.6),y=ground(x,z),h=rand(.06,.46),c=C(pick([0x637729,0x979a2c,0xb29530,0x344a28,0xb7a643]));
 if(Math.abs(x+Math.sin(z*.45)*.8)<rand(1,3))continue;
 for(let k=-1;k<2;k++){vert(x-.037,y-.03,z,c);vert(x+.037,y-.03,z,c);vert(x+k*h*.7,y+h*rand(.7,1.4),z-.1,c)}
 if(i%28===0)oval(land,pick([0xef791b,0xffc341]),x,y+h,z,.073,.08,.075);
}
let floorGeo=new T.BufferGeometry();floorGeo.setAttribute('position',new T.Float32BufferAttribute(terrain,3));floorGeo.setAttribute('color',new T.Float32BufferAttribute(tint,3));floorGeo.computeVertexNormals();mesh(scene,floorGeo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
// Low ridgelines in the valley behind the range.
for(let i=-12;i<=12;i++)oval(land,0x485e62,i*5,-4,rand(-60,-49),rand(5,10),rand(8,14),6);
function tree(x,z,h,r){
 let c=pick([0x39291e,0x352b24,0x422b1f]),lean=rand(-.9,.9),fork=V(x+lean*.55,h*.57,z);
 rod(land,c,V(x,-.4,z),fork,r,r*.61,7);rod(land,c,fork,V(x+lean,h,z),r*.68,r*.18,7);
 for(let k=0;k<4;k++){
  let a=k*1.58+x,b=V(x+lean+Math.cos(a)*h*.26,h*rand(.76,1.07),z+Math.sin(a)*h*.27);
  rod(land,c,fork,b,r*.38,r*.07,5);
  oval(land,pick([0x1b483a,0x2d582e,0x50662a,0x687b28,0x805c1d]),...b.toArray(),h*.31,h*.21,h*.29).rotation.y=a;
  if(z>-20)rod(land,c,V(x,.75,z),V(x+Math.cos(a)*r*2.6,.02,z+Math.sin(a)*r*2.6),r*.65,.035,5)
 }
}
for(let i=0;i<(forest?130:birdMode?88:raid?39:12);i++){let z=rand(-42,-5),x=rand(-27,27);if(Math.abs(x)<5.2||Math.abs(x/z)<.43||Math.abs(x/(-z)-.12)<.16||Math.abs(x/(-z)+.29)<.095)continue;tree(x,z,rand(6,14),rand(.2,.68))}
if(!fish&&!wall&&!duel)for(let s of [-1,1]){tree(s*5.9,-8,9,.56);tree(s*8.8,-16,10,.54);tree(s*4.5,-18,10,.33)}
for(let i=0;i<95;i++){let s=rand(.17,.89);oval(land,pick([0x585c49,0x3c4941,0x676652]),pick([-1,1])*rand(4.3,15),.02,rand(-23,-4),s,s*rand(.5,1.2),s*.8)}
// Sandstone pavilion and pennants.
function shrine(x,z,s){
 let p=group(land,x,0,z);p.scale.setScalar(s);
 for(let j=0;j<4;j++)box(p,0x914b2b,0,j*.32,0,5.5-j*.4,.38,4-j*.29);
 for(let x of [-1.55,-.55,.55,1.55]){box(p,0x914929,x,2.48,0,.33,3,.36);box(p,0xb06a33,x,3.7,0,.56,.46,.64)}
 for(let j=0;j<9;j++)box(p,j%2?0x794020:0x9c5a30,0,4+j*.39,0,4.94-j*.51,.42,4.94-j*.51);
 rod(p,0xa77233,V(0,7.15,0),V(0,8.45,0),.29,.035);oval(p,0xd38e30,0,7.7,0,.22,.29,.22)
}
shrine(-9.1,-32,1.07);shrine(-12.1,-32,.67);
for(let side of [-1,1])for(let j=0;j<3;j++){
 let x=side*(4.6+j*.36),z=-10.5-5*j,h=4.35+j*.21;
 rod(land,wood,V(x,0,z),V(x,h,z),.068,.046);oval(land,0xf3a03b,x,h,z,.109,.19,.109);
 let cloth=new T.PlaneGeometry(.68,1.94,6,14),a=cloth.attributes.position;
 for(let k=0;k<a.count;k++){let t=.97-a.getY(k);a.setXYZ(k,a.getX(k)+side*.18*t,a.getY(k)-Math.abs(a.getX(k))*.57,Math.sin(t*5+a.getX(k)*4)*.09)}
 mesh(land,cloth,0xcb3d0b,x+side*.34,h-1.13,z);rod(land,0xa1682b,V(x-.07*side,h-.18,z),V(x+.84*side,h-.18,z),.035)
}

if(fish){
 for(let s of [-1,1]){shrine(s*6,-21,1.55);shrine(s*10,-19,1.1)}
 for(let i=-5;i<=5;i++){let x=i*2.55;box(land,0x8c4424,x,2.1,-19,.48,4.2,.48);box(land,0xe19643,x,4.12,-19,2.55,.37,.72);box(land,0xb1642b,x,3.72,-19,.85,.53,.78)}
 for(let j=0;j<3;j++)box(land,0xad7544,0,j*.22,-14,18-j,.24,3-j*.34)
 box(land,0x084754,0,.25,-8,17,.25,10.3);
 for(let i=0;i<130;i++)box(land,pick([0x43808a,0x19747b,0x339897]),rand(-6,6),.39,rand(-12,-3.5),rand(.04,.66),.01,.025);
 rod(land,wood,V(0,0,-11),V(0,4.92,-11),.095,.06);
}
if(wall||duel){
 for(let i=0;i<68;i++){
  let z=rand(-39,-21),x=rand(-24,24),h=rand(1.7,4.4),c=pick([0xa12d1b,0xba7820,0x403734]);
  rod(land,wood,V(x,0,z),V(x,h,z),.04,.036);
  box(land,c,x+.47,h-.29,z,.94,.59,.04);
  oval(land,c,x,.69,z,.31,.7,.3);oval(land,0xd38e29,x,1.46,z,.24,.29,.2)
 }
 for(let x of [-7.2,6.8]){
  box(land,0x793712,x,1.01,-14,2.5,.57,1.63);
  for(let a of [-.86,.86]){mesh(land,new T.TorusGeometry(.69,.083,5,20),0xc97d26,x+a,.65,-13);for(let i=0;i<6;i++)box(land,0xc97d26,x+a,.65,-13,.05,1.29,.08).rotation.z=i*pi/6}
 }
}
if(raid){
 for(let i=0;i<10;i++){
 let x=(i%2?1:-1)*rand(.8,5.2),z=rand(-8,-5),color=pick([0xddc195,0x773a17,0xebd8b1]);
 oval(land,color,x,.52,z,.61,.31,.28);
 for(let side of [-1,1])for(let dx of [-.36,.33])rod(land,color,V(x+dx,0,z+side*.135),V(x+dx,.53,z+side*.135),.057,.08);
 oval(land,color,x+.54,.68,z,.22,.27,.18);
 for(let a of [-1,1])rod(land,0xd69b52,V(x+.54,.82,z+.09*a),V(x+.54,1.03,z+.26*a),.053,.004);
 }
}
bake(land);

// Concentric inlaid wooden targets.
let targets=[];
function target(d,y,r){
 let p=group(scene,0,y,-d);
 for(let s of [-1,1])rod(p,wood,V(s*.44,-y-.22,-.22),V(s*.16,0,-.13),.08,.06);
 rod(p,wood,V(-.5,-r*.79,-.18),V(.5,-r*.79,-.18),.056);
 let face=group(p);face.scale.setScalar(r);
 for(let [radius,z,col] of [[1,-.127,wood],[.964,-.029,brass],[.911,-.021,0x203432],[.864,-.017,0xf1c57e],[.712,-.013,0x9a3215],[.57,-.009,0xffdfa0],[.414,-.005,0x173432],[.257,0,0xb62a0d],[.152,.007,brass]]){
  mesh(face,new T.CylinderGeometry(radius,radius,radius===1?.18:.005,48),col,0,0,z).rotation.x=pi/2;
 }
 for(let i=0;i<16;i++){let a=tau*i/16;box(face,brass,.791*Math.cos(a),.791*Math.sin(a),.008,.054,.054,.015).rotation.z=a+pi/4}
 let halo=mesh(face,new T.TorusGeometry(1.066,.019,5,56),gold);halo.visible=false;
 targets.push({p,d,y,r,face,halo,hit:false});
}
if(birdMode){target(10,1.39,.77);target(17,2.34,.92);target(13,1.6,.81);}
const bird=group(scene,0,2.95,-9);bird.visible=false;
const perch=group(bird);
rod(perch,wood,V(-.35,-3.3,-.1),V(-.26,-.53,0),.12,.068);
rod(perch,wood,V(-.85,-.57,0),V(.76,-.52,0),.09,.049);
oval(bird,0x945223,-.31,-.21,0,.51,.295,.255,ball).rotation.z=.3;
oval(bird,0xc78239,0,0,0,.285,.273,.27,ball);
oval(bird,0x0f594e,-.38,-.205,.155,.33,.176,.14,ball).rotation.z=.27;
for(let i=0;i<3;i++)oval(bird,i===1?brass:0x0c5146,-.893,-.32-i*.065,0,.49,.071,.076).rotation.z=.08+i*.12;
rod(bird,brass,V(.235,-.04,0),V(.51,-.052,0),.11,.005);
for(let [r,z,c] of [[.14,.26,brass],[.104,.292,0xb82a0c],[.046,.314,gold]])oval(bird,c,0,0,z,r,r,.031,ball);
mesh(bird,new T.TorusGeometry(.34,.013,5,44),gold,0,0,.24);

const ring=(p,r,c=gold,z=.19)=>mesh(p,new T.TorusGeometry(r,.021,5,48),c,0,0,z);
const red=new T.MeshBasicMaterial({color:0xd43210}),dark=0x153e42;
let reflection,fishbody,frame;
function makeFish(low){
 let p=group(),wing=low?0xd79728:0xf5c443;
 oval(p,wing,-.38,0,0,.72,.33,.18,ball);
 oval(p,0xffcf7a,-.32,-.12,.07,.52,.18,.11);
 for(let i of [-1,1]){
  oval(p,0xe8811b,-1.09,.15*i,0,.38,.13,.11).rotation.z=-.6*i;
  oval(p,wing,-.61,.26*i,0,.3,.113,.07).rotation.z=-.44*i;
 }
 for(let x of [-.62,-.44,-.24])oval(p,0x934922,x,0,.18,.012,.12,.022);
 oval(p,dark,0,0,.18,.165,.165,.03,ball);
 oval(p,red,0,0,.216,.121,.121,.019,ball);
 if(low)ring(p,.3,gold,.22);return p
}
if(fish){
 fishbody=makeFish(false);reflection=makeFish(true);frame=group(scene,0,3.39,-10.45);
 ring(frame,1.75,brass,0);ring(frame,1.6,wood,0);
 for(let i=0;i<6;i++)box(frame,brass,0,0,0,.029,3.26,.035).rotation.z=i*pi/6;
}
for(let g of goals){
 if(birdMode){g.obj=g.i===3?bird:targets[g.i].p;continue}
 if(fish){g.obj=reflection;continue}
 let p=g.obj=group();
 if(raid||duel&&g.i===3){
  rod(p,wood,V(-.55,-3,0),V(-.55,.61,0),.04);
  oval(p,brass,-.55,.62,0,.079,.18,.08);
  box(p,0xb12410,.06,0,0,1.2,.85,.06);
  for(let y of [-.38,.38])box(p,brass,.06,y,.05,1.16,.04,.02);
  for(let i=0;i<7;i++)box(p,gold,0,0,.066,.035,.62,.02).rotation.z=i*pi/7;
  oval(p,brass,0,0,.09,.21,.21,.05);
  if(raid){
   oval(p,wood,-.15,-1.27,0,.82,.3,.32);
   for(let x of [-.65,.31]){mesh(p,new T.TorusGeometry(.33,.055,5,21),brass,x,-1.63,.31);for(let j=0;j<4;j++)box(p,0x90491b,x,-1.63,.31,.04,.66,.065).rotation.z=j*pi/4}
  }
 }else if(duel){
  rod(p,wood,V(0,0,-4),V(),.045);rod(p,brass,V(0,0,-.7),V(0,0,.5),.25,.022);
  for(let i of [-1,1])box(p,red,.15*i,0,-3.5,.28,.05,.75);
  oval(p,red,0,0,.51,.26,.26,.083);
 }else{
  if(wall)rod(p,wood,V(0,-3,0),V(0,0,0),.073);
  for(let [r,z,c] of [[1,-.09,wood],[.96,-.02,brass],[.88,.02,dark],[.59,.071,brass],[.5,.099,forest?0x08583c:0x8a2511],[.26,.13,gold]]){
   mesh(p,new T.CylinderGeometry(r,r,.041,36),c,0,0,z).rotation.x=pi/2;
  }
  for(let j=0;j<12;j++)oval(p,brass,.735*Math.cos(j*pi/6),.735*Math.sin(j*pi/6),.07,.065,.065,.039)
 }
 g.signal=ring(p,duel&&g.i<3?.72:raid||duel?.54:1.1,gold,.21)
}
// Gold pollen drifting through the light.
let dust=new Float32Array(450);for(let i=0;i<450;i+=3){dust[i]=rand(-8,8);dust[i+1]=rand(.4,6);dust[i+2]=rand(-19,-3)}
let dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dust,3));let motes=new T.Points(dg,new T.PointsMaterial({color:0xffdf89,size:.022,opacity:.79,transparent:true}));scene.add(motes);
// Recurved bow, raised brass rib and bound leather grip.
const bow=group(camera),grip=group(bow),strings=[];
rod(grip,wood,V(0,-.18,0),V(0,.066,0),.025,.021,12);
for(let i=0;i<16;i++)rod(grip,i%5===0?brass:0x833018,V(0,-.18+i*.015,0),V(0,-.166+i*.015,0),.027,.027,10);
for(let side of [-1,1]){
 let pts=[[0,.05,0],[-.013,.118,.013],[-.022,.169,.027],[-.019,.211,.028],[.012,.278,-.002],[.041,.343,-.028],[.084,.394,-.025],[.14,.451,.024],[.158,.501,.015]].map(([x,y,z])=>V(x,side*y,z));
 let curve=new T.CatmullRomCurve3(pts);
 mesh(grip,new T.TubeGeometry(curve,46,.021,9,false),0x6e2811);
 mesh(grip,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>v.clone().add(V(.008,0,.018)))),42,.005,6,false),brass);
 for(let u of [.03,.105,.18,.25,.28,.54,.59,.89,.966])rod(grip,brass,curve.getPoint(u),curve.getPoint(u+.023),.024,.024,10);
 oval(grip,brass,...pts[2].toArray(),.038,.052,.034);oval(grip,0x036362,pts[2].x,pts[2].y,pts[2].z+.026,.023,.032,.016);
 let cord=mesh(bow,new T.CylinderGeometry(.0016,.0016,1,6),0xffd489);strings.push({cord,tip:pts[7]});
}
let shaft=group(camera);rod(shaft,0x874625,V(),V(0,0,.77),.006,.009);
rod(shaft,brass,V(0,0,.06),V(0,0,.105),.01);rod(shaft,brass,V(),V(0,0,-.09),.023,.001,5);
let arrow=group(scene);rod(arrow,0x543020,V(),V(0,0,.9),.012);rod(arrow,gold,V(0,0,.72),V(0,0,.96),.026,.013);
const down=V(0,1,0),back=V(0,0,1);

return {
resize(){
 renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio||1,Math.sqrt(1880000/w/h)));renderer.setSize(w,h);camera.aspect=aspect;camera.fov=2*Math.atan(h/(2*k))*180/pi;camera.updateProjectionMatrix()
},
render(now,q){
 let t=clock;
 for(let g of goals){
  let p=g.obj;p.visible=g.shown;if(!p.visible)continue;
  if(birdMode&&g.i===3){p.position.set(g.x*g.d,1.86+g.y*g.d,-g.d-.31);continue}
  p.position.set(g.x*g.d,1.86+g.y*g.d,-g.d);
  if(fish){
   fishbody.position.set(g.x*g.d,1.86-g.y*g.d,-g.d);
   fishbody.rotation.z=.22*Math.cos(t*1.23);
   p.rotation.z=-fishbody.rotation.z;p.scale.y=-.78;
   frame.rotation.z=t*1.23;
  }else if(!birdMode){
   let sc=duel&&g.i<3?g.r*g.d/.72:raid||duel?g.r*g.d/.54:g.r*g.d;
   p.scale.setScalar(sc);
   if(wall)p.rotation.y=g.open?0:.58;
   g.signal.visible=g.open;g.signal.scale.setScalar(1+.065*Math.sin(t*6));
  }
 }
 arrow.visible=!!shot;
 if(shot){
 let u=Math.min(1,(now-shot.start)/(1000*shot.duration));
 let dest=V(shot.x*shot.depth,1.86+shot.y*shot.depth,-shot.depth),origin=V(-.075,1.72,-.51);
 arrow.position.lerpVectors(origin,dest,u);arrow.position.y+=4.905*shot.duration*shot.duration*u*(1-u);
 arrow.quaternion.setFromUnitVectors(back,origin.sub(dest).normalize());
 }
 motes.position.set(Math.sin(.2*t)*.36,Math.sin(.63*t)*.18,0);
 let ax=px/w-.5,ay=.5-py/h;
 bow.position.set(-Math.min(.295,.251*aspect+.039)+ax*.046,-.18+ay*.12+.064*q,-.78+.08*q+Math.cos((now-releaseAt)*.036)*.045*Math.exp(-(now-releaseAt)*.01));
 bow.rotation.z=.18;grip.rotation.y=-q*.61;
 let nock=V(-.04,-.133,-.35+q*.173),front=V(),direction=V((px-w/2)/k,(h/2-py)/k,-1).normalize();
 bow.updateMatrix();front.set(.023,.035,-.052).applyMatrix4(bow.matrix);front.lerp(direction.multiplyScalar(.84),.34);
 let localNock=nock.clone().applyMatrix4(bow.matrix.clone().invert());
 for(let {cord,tip} of strings){let v=tip.clone().applyQuaternion(grip.quaternion);cord.position.lerpVectors(v,localNock,.5);cord.scale.y=v.distanceTo(localNock);cord.quaternion.setFromUnitVectors(down,v.sub(localNock).normalize())}
 shaft.visible=!shot&&left>0;shaft.position.copy(front);shaft.quaternion.setFromUnitVectors(back,nock.clone().sub(front).normalize());shaft.scale.z=front.distanceTo(nock)/.77;
 
 renderer.render(scene,camera)
},
dispose(){
 const resources=new Set();
 scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material)});
 resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss?.()
}
}
}

function flat(){
 const c=canvas.getContext('2d');
 function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
 return {resize(){canvas.width=w;canvas.height=h},dispose(){},render(now,q){
 let sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#113942');sky.addColorStop(.48,duel?'#ee7552':'#ffcc84');sky.addColorStop(1,'#182722');rect(0,0,w,h,sky);
 disc(w*.64,.25*h,.076*h,'#fff6bf');
 for(let i=0;i<38;i++){let x=w*i/37;disc(x,.57*h,.11*h+.065*h*Math.cos(i*.75),'#6b7463')}
 rect(0,.52*h,w,h,fish?'#225c6a':'#80603b');
 for(let s of [-1,1])for(let j=0;j<4;j++){
 let x=w*(.5+s*(.48-j*.032)),y=h*(.24-.09*Math.sin(j*5)),r=h*(.15-.012*j);
 rect(x,y,.023*w,.42*h,'#432c21');disc(x,y,r,'#263d33')
 }
 for(let g of goals)if(g.shown){
 let x=w/2+g.x*k,y=h/2-g.y*k,r=Math.max(g.r*k,14);
 if(fish){
 for(let a of [y,h-y]){disc(x-.8*r,a,r,'#e8ac4d');rect(x-2.22*r,a-.6*r,.72*r,1.2*r,'#ce823a')}
 }else if(raid||duel&&g.i===3){
 rect(x-r*1.5,y,r*.15,h*.35,'#75411a');rect(x-r*1.5,y-r,3*r,2*r,'#b12d1b')
 }else if(birdMode&&g.i===3){
 disc(x-r,y+r,r*1.57,'#703816');disc(x-r*1.7,y+r,r*.84,'#166568');rect(x-r*3,y+2*r,5*r,.2*r,'#6c3724')
 }else if(!duel&&!forest)rect(x-.1*r,y,.2*r,.28*h,'#56321e');
 disc(x,y,1.14*r,g.open?'#fff1aa':'#47352e');disc(x,y,r,'#19383e');disc(x,y,.7*r,'#db9142');disc(x,y,.51*r,'#a62715');disc(x,y,.19*r,'#ffdf7c')
 }
 c.beginPath();c.moveTo(w*.12,h*.27);c.quadraticCurveTo(.01*w,h*.72,w*.22,1.08*h);c.lineWidth=11;c.strokeStyle='#a45520';c.stroke();c.lineWidth=2;c.strokeStyle='#ffe094';c.stroke();
 c.beginPath();c.moveTo(.12*w,.27*h);c.lineTo(.33*w,h*(.84+.15*q));c.lineTo(.22*w,h*1.08);c.stroke();
 if(!shot){c.beginPath();c.moveTo(.33*w,h*(.84+.15*q));c.lineTo(px,py);c.strokeStyle='#52402c';c.lineWidth=4;c.stroke()}
 }}
}
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{}
if(renderer)view=build3D(renderer);
else{let next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;view=flat()}
function frame(now){
 if(!alive)return;
 raf=requestAnimationFrame(frame);
 if(finished||choice)return;
 let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
 if(fn&&now>=delay){let action=fn;fn=null;action();if(!alive||finished||choice)return}
 if(shot&&now-shot.start>=shot.duration*1000)impact(now);
 if(!shot&&!fn)clock+=dt*(pointer===null?1:.25);
 if(duel&&hits<3&&input&&!shot&&!fn&&now>=ready){
  turn+=dt;
  if(turn>=5){
   pointer=null;turn=0;left--;hud();notify('Incoming arrow struck the chariot',now);
   if(!left){fail('The volley broke through');return}
  }
  $('hint').textContent='Aim and hold. Impact in '+(5-turn).toFixed(1)+' s';
 }
 if(now>notice)$('result').style.opacity=0;
 let q=pointer===null?0:power(now);
 layout();view.render(now,q);
 $('ret').style.left=px+'px';$('ret').style.top=py+'px';$('ret').style.opacity=shot||fn?'0':'1';$('meter').style.strokeDashoffset=100*(1-q);
 let instruction=pointer!==null?(q===1?'Release to shoot':'Drawing the bow…'):now<ready?'Nocking an arrow…':'Hold to draw · Aim · Release';
 if($('instruction').textContent!==instruction)$('instruction').textContent=instruction
}
function cancel(){pointer=null}
function key(e){if(e.key.toLowerCase()==='r')reset();if(e.key==='Escape')cancel()}
canvas.onpointerdown=down;canvas.onpointermove=e=>{if(pointer===e.pointerId||pointer===null)move(e)};canvas.onpointerup=release;canvas.onpointercancel=cancel;
$('again').onclick=$('restart').onclick=reset;
$('yieldBow').onclick=()=>{if(choice&&alive){score+=100;complete()}};
$('fight').onclick=()=>{if(choice){choice=false;$('choice').hidden=true;fail('Consider the garland')}};
window.addEventListener('resize',resize);window.addEventListener('blur',cancel);window.addEventListener('keydown',key);
resize();reset();raf=requestAnimationFrame(frame);
return function dispose(){
 if(!alive)return;alive=false;cancelAnimationFrame(raf);view.dispose();
 window.removeEventListener('resize',resize);window.removeEventListener('blur',cancel);window.removeEventListener('keydown',key);
 canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null;
 canvas.closest('.sgbow')?.remove()
};
};
