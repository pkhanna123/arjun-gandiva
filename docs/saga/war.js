// The road to Jayadratha. The battle runs entirely in the browser.
window.sagaWar = function(host,mode,win){
 'use strict';
 const T=window.THREE, V=(...v)=>new T.Vector3(...v);
 const limit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,n)=>a+(b-a)*n;
 const icon=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';
 const speaker='M3 9h4l6-5v16l-6-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',mute='M3 9h4l6-5v16l-6-5H3ZM16 9l6 6m-6 0 6-6';
 host.innerHTML=`<div class="bw">
  <canvas class="view" aria-label="Kurukshetra. Aim at a warrior, hold and release. Use Tab and Enter as an alternative."></canvas><canvas class="fx" aria-hidden="true"></canvas>
  <div class="ui"><div class="top">
   <div><div class="overline part"></div><div class="name"></div></div>
   <div class="stats">
    <div class="bars"><div class="gauge"><span>CHARIOT</span><span class="life"></span></div><div class="rail"><i></i></div></div>
    <div><div class="overline">Sunset in</div><div class="clock"></div></div>
    <div class="points"><div class="overline">Score</div><span></span></div>
   </div>
   <div class="tools"><button class="lang" aria-label="Switch Krishna’s guidance language">हिन्दी</button><button class="sound" title="Sound" aria-label="Mute sound"></button><button class="pause" title="Pause (P)" aria-label="Pause battle">${icon('M8 4v16M16 4v16')}</button></div>
  </div>
  <div class="warn" hidden></div>
  <div class="tell"><div class="face"></div><div><div class="overline guide">Lord Krishna</div><div role="status" class="advice"></div></div></div>
  <div class="controls"><div class="group"><button aria-label="Steer left" class="dir left">‹</button><button aria-label="Steer right" class="dir right">›</button></div><div class="group"><button class="guard">Guard <kbd>Space</kbd></button><button class="volley">Volley 0/3</button></div></div>
  <div class="hint">Hold to draw · Release to fire &nbsp; / &nbsp; A D to steer &nbsp; / &nbsp; V for volley</div></div>
  <div class="modal" hidden><div class="modalBox"><div class="overline">Kurukshetra &nbsp; / &nbsp; Day 14</div><h2></h2><p></p><div class="options"></div></div></div>
 </div>`;
 const q=s=>host.querySelector('.bw '+s),view=q('.view'),fx=q('.fx'),c=fx.getContext('2d');
 const el={};for(let id of ['part','name','clock','life','volley','sound','guard','advice','guide','lang','warn','modal','pause','left','right','options','points'])el[id]=q('.'+id);
 const bar=q('.rail i'),scoreText=q('.points span');
 let paused=false,finished=false,disposed=false,frame=0,language=0,muted=false,voice=['',''];
 const events=new AbortController(), listen=(node,key,fn)=>node.addEventListener(key,fn,{signal:events.signal});
 function modal(title,body,actions){
  q('.modal h2').textContent=title;q('.modal p').textContent=body;
  el.options.replaceChildren();
  actions.forEach(([name,cb],i)=>{const b=document.createElement('button');b.textContent=name;b.className=i?'':'gold';b.onclick=cb;el.options.append(b)});
  el.modal.hidden=false;
 }
 const leave=()=>document.getElementById('return').click();
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'})}
 catch{
  modal('3D is unavailable','Enable WebGL in your browser, or try the chariot race from Chapter 15.',[['Back to chapters',leave]]);
  return ()=>events.abort();
 }
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.11,130);
 scene.fog=new T.Fog(0xf6bc7e,17,83);scene.background=new T.Color(0xf2ad6e);
 const sun=new T.DirectionalLight(0xffda93,2.45),fill=new T.DirectionalLight(0xffe4c9,1.05);
 sun.position.set(11,9,-13);fill.position.set(-5,7,5);
 scene.add(sun,fill,new T.HemisphereLight(0xfffaec,0xc5917c,1.52));
 const field=window.makeWarField(T,scene),hero=window.makeRatha(T);
 scene.add(hero.root);
 let W=1,H=1,narrow=false,scale=1,skyReady=false,detail=1,slowFrames=0;
 const sky=new T.TextureLoader().load('skywar.webp',tx=>{if(disposed)return tx.dispose();tx.colorSpace=T.SRGBColorSpace;scene.background=tx;skyReady=true;resize()});
 function resize(){
  W=Math.max(1,host.clientWidth);H=Math.max(1,host.clientHeight);narrow=W/H<.95;
  scale=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2100000/(W*H)));
  renderer.setPixelRatio(scale*detail);renderer.setSize(W,H,false);
  fx.width=Math.round(W*scale);fx.height=Math.round(H*scale);c.setTransform(scale,0,0,scale,0,0);
  cam.aspect=W/H;cam.fov=narrow?Math.min(73,51+(1-W/H)*22):W/H>1.9?43:46;cam.updateProjectionMatrix();
  if(skyReady){
   const sx=Math.min(1,1.32*cam.aspect),sy=sx*1.777/cam.aspect;
   sky.repeat.set(sx,sy);sky.offset.set(.67*(1-sx),.41-.77*sy)
  }
 }
 resize();listen(window,'resize',resize);
 function mesh(geo,col,opacity=1){
  let m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:opacity<1,opacity,depthWrite:opacity===1}));
  scene.add(m);return m;
 }
 const pool=mesh(new T.CircleGeometry(1,72),0x418481,.86);pool.rotation.x=-Math.PI/2;pool.visible=false;
 let waves=Array.from({length:6},()=>{const wave=mesh(new T.RingGeometry(.982,1,56),0xcafff8,.75);wave.rotation.x=-Math.PI/2;wave.visible=false;return wave});
 const team=[],arrows=[],notes=[],sparks=[];
 const setup=[
  [['rider',-5,-14,2],['archer',0,-12,1],['rider',5,-14,2]],
  [['archer',-5,-13,2],['chariot',0,-17,4],['archer',5,-13,2]],
  [['rider',-5.5,-15,3],['elephant',0,-17,4],['rider',5.5,-15,3]],
  [['chariot',-6,-18,3],['chariot',6,-18,3],['chariot',0,-16,6]]
 ];
 const poolTarget={pool:true,pos:V(),hp:1,screen:{x:0,y:0},radius:42};
 const guide=[
  ['Partha, break their first line. Aim at a rider and hold to draw Gandiva.','पार्थ, पहली पंक्ति तोड़ो। घुड़सवार पर निशाना लगाकर गांडीव खींचो।'],
  ['Our horses need water. Strike the glowing earth to bring forth a spring.','पार्थ, घोड़े प्यासे हैं। चमकती धरती पर बाण चलाकर जल निकालो।'],
  ['The horses are ready. Aim high at the archer on the elephant.','घोड़े तैयार हैं। हाथी पर बैठे धनुर्धर को लक्ष्य बनाओ।'],
  ['Jayadratha is guarded. Break the two flanking chariots first.','जयद्रथ की रक्षा के लिए दो रथ हैं। पहले उन दोनों को हटाओ।']
 ];
 const names=['Break the front line','Water for the horses','The elephant guard','Reach Jayadratha'];
 let now=0,age=0,step=0,points=0,hp=100,time=120,energy=0,x=0,steer=0,run=0,water=0,watering=false,crossing=0,flash=0,hit=0,guard=0,guardCD=0,cool=0,pid=null;
 let checkpoint={},lastAdvice=0,aim={x:W/2,y:H*.45},pull=null,focus=null,keys=new Set(),held={},previous=0,markerTime=0;
 const showLine=()=>{el.advice.lang=language?'hi':'en';el.advice.textContent=voice[language];el.lang.textContent=language?'English':'हिन्दी';el.guide.textContent=language?'श्री कृष्ण':'Lord Krishna'};
 const say=(en,hi)=>{lastAdvice=now;voice=[en,hi];showLine()};
 function note(p,text,tint='#fffad7'){notes.push({x:p.x,y:p.y,tint,text,start:now})}
 function hasFocus(){return !paused&&!disposed&&!finished&&!crossing}
 let ctx=null,wind=null;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(AC){ctx=new AC();wind=ctx.createBuffer(1,ctx.sampleRate*.48,ctx.sampleRate);let data=wind.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}

 }catch{}
 function syncSound(){
  const active=!muted&&!paused&&!finished&&!disposed;

  if(ctx&&ctx.state!=='closed'&&active)ctx.resume().catch(()=>{});
  el.sound.innerHTML=icon(muted?mute:speaker);el.sound.setAttribute('aria-label',muted?'Turn sound on':'Mute sound');
 }
 function sfx(type){
  if(!ctx||muted||paused)return;
  function thud(f,e,duration,amplitude,noise=false){
   const t=ctx.currentTime,src=noise?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain();
   if(noise){src.buffer=wind;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.frequency.exponentialRampToValueAtTime(e,t+duration);src.connect(filter);filter.connect(g)}
   else{src.type='triangle';src.frequency.value=f;src.frequency.exponentialRampToValueAtTime(e,t+duration);src.connect(g)}
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amplitude,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
   g.connect(ctx.destination);src.start(t);src.stop(t+duration);
  }
  if(type==='loose'){thud(234,74,.22,.14);thud(3350,850,.35,.32,true)}
  if(type==='hit'){thud(135,47,.2,.24);thud(1100,340,.24,.48,true)}
  if(type==='shield'){thud(1184,930,.36,.095);thud(4800,1350,.36,.45,true)}
  if(type==='danger')thud(950,2900,.4,.16,true);
  if(type==='water')thud(3300,490,.45,.3,true);
 }
 syncSound();
 function clearInput(){pid=null;keys.clear();held={};pull=focus=null}
 function pause(){
  if(finished)return;paused=true;clearInput();syncSound();
  modal('Battle paused','Aim and hold for power. Guard when arrows are close, or steer aside. Three hits charge a volley. Tab selects a target and Enter fires.',[['Resume',resume],['Retry encounter',()=>{restore();resume()}],['Chapters',leave]]);
 }
 function resume(){el.modal.hidden=true;paused=false;finished=false;previous=0;syncSound()}
 function fail(){
  if(finished)return;finished=true;clearInput();syncSound();
  modal(hp<=0?'The chariot is damaged':'The sun has set',hp<=0?'Watch the red arrow warning. Hold Guard as the shot approaches, or steer clear of its path.':'Draw fully to deal twice the damage. Use Volley when three shots land.',[['Retry encounter',()=>{restore();resume()}],['Start over',()=>{restart();resume()}],['Chapters',leave]]);
 }
 function end(){
  finished=true;clearInput();syncSound();
  const bonus=Math.round(time)*2+hp*2,total=points+bonus;
  modal('The vow fulfilled','At dusk, the way to Jayadratha opens. Krishna lowers the reins. The field goes quiet for a breath. You earned '+total+' points, including '+bonus+' for time and chariot health.',[['Complete chapter',()=>win(total)],['Fight again',()=>{restart();resume()}]]);
 }

 const unitCache=new Map();
 function unit(kind,j){
  let k=kind+j;if(unitCache.has(k))return unitCache.get(k);
  const m=window.makeKuruUnit(T,kind,77+j),s=m.width*.61;
  const shade=mesh(new T.CircleGeometry(1,25),0x221604,.38);
  shade.rotation.x=-Math.PI/2;shade.scale.set(s,kind==='chariot'?3.45:kind==='rider'?1.7:s*.78,1);
  shade.position.set(0,.035,kind==='chariot'?1.7:.1);
  m.root.add(shade);scene.add(m.root);unitCache.set(k,m);return m;
 }
 function begin(i){
  step=i;age=0;hp=limit(hp,1,100);x=0;steer=0;
  flash=hit=guard=guardCD=cool=crossing=water=0;watering=false;poolTarget.hp=1;
  clearInput();arrows.length=team.length=sparks.length=notes.length=0;
  for(let m of unitCache.values())m.root.visible=false;
  setup[i].forEach(([kind,bx,bz,n],j)=>{
   const m=unit(kind,j);m.root.visible=true;
   team.push({m,kind,bx,bz,hp:n,max:n,hit:0,dead:0,j,screen:{},pos:V(),next:4.2+j*1.6-i*.23,king:i===3&&j===2});
  });
  el.name.textContent=names[i];el.part.textContent='Day 14  ·  '+(i+1)+' / 4';
  say(...guide[i]);checkpoint={hp,time,points,energy};aim={x:W*.5,y:H*.44};
 }
 function restart(){points=energy=0;hp=100;time=120;begin(0)}
 function restore(){({hp,time,points,energy}=checkpoint);hp=Math.max(55,hp);time=Math.max(30*(4-step),time);begin(step)}
 function shielded(u){return u.king&&team.some(v=>v!==u&&v.hp>0)}
 function seekingWater(){return step===1&&!watering}
 function available(){return seekingWater()?[poolTarget]:team.filter(u=>u.hp>0)}
 const tmp=V();
 function project(v){tmp.copy(v).project(cam);return {x:(tmp.x+1)*W*.5,y:(1-tmp.y)*H*.5}}
 function nearest(p){
  let t=null,b=1.05;
  for(let u of available()){
   let v=u.screen;
   const d=Math.hypot((v.x-p.x)/(u.radius*1.12),(v.y-p.y)/(u.radius*1.42));
   if(d<b){t=u;b=d}
  }
  return t;
 }
 function particle(p,color,n=14){
  for(let j=0;j<n;j++){
   const theta=Math.random()*Math.PI*2,v=40+Math.random()*145;
   sparks.push({x:p.x,y:p.y,vx:Math.sin(theta)*v,vy:Math.cos(theta)*v-40,start:now,color});
  }
 }
 function shoot(a,z,d,u,damage,incoming=false){
  arrows.push({a,z,d,u,damage,incoming,born:now,head:a.clone(),prev:a.clone()});
 }
 function attack(u,p,power){
  const from=hero.arrowOrigin.getWorldPosition(V());
  let to=u?u.pos.clone():V(p.x*2/W-1,1-p.y*2/H,.6).unproject(cam).sub(cam.position).normalize().multiplyScalar(30).add(cam.position);
  shoot(from,to,limit(from.distanceTo(to)/54,.19,.55),u,power);
 }
 let wallDraw=0,wallShot=-1000;
 function startDraw(){pull=now;wallDraw=performance.now()}
 function chargeTime(){return pull===null?0:Math.max(now-pull,(performance.now()-wallDraw)/1000)}
 function loose(){
  const heldFor=chargeTime();pull=null;
  if(!hasFocus()||guard>0||(cool>0&&performance.now()-wallShot<185))return;
  wallShot=performance.now();
  let u=focus&&focus.hp>0?focus:nearest(aim);
  const power=heldFor>=.42?2:1;
  cool=.19;flash=1;focus=null;attack(u,aim,power);sfx('loose');
 }
 function volley(){
  if(!hasFocus()||energy<3||guard>0||seekingWater())return;
  const list=available().filter(u=>!shielded(u));
  if(!list.length)return;
  energy=0;pull=focus=null;flash=1;cool=.35;
  list.forEach(u=>attack(u,u.screen,2));sfx('loose');
 }
 function block(){
  if(!hasFocus()||guardCD>0)return;
  guard=1.62;guardCD=2.55;pull=focus=null;
 }
 function impact(a){
  const u=a.u;
  if(a.incoming){
   if(Math.abs(a.z.x-x)>1.42){note({x:W*.5,y:H*.65},'Evaded','#a4fce0');points+=15;return}
   const p=project(a.z);
   if(guard>0){particle(p,'#99faff');note(p,'Guarded +20','#a1fff5');sfx('shield');points+=20;return}
   hp=Math.max(0,hp-a.damage);hit=1;particle(p,'#ff9772');note(p,'−'+a.damage,'#ffba95');sfx('hit');
   if(now-lastAdvice>3.8)say('Watch the red warning. Guard just before the arrows reach us.','लाल संकेत पर ध्यान दो। बाण पास आएँ तो बचाव करो।');
   return;
  }
  if(!u){if(now-lastAdvice>4)say('Aim at the gold marks above the warriors. Hold longer for a stronger shot.','योद्धाओं के ऊपर सुनहरे निशान पर लक्ष्य साधो। गांडीव को थोड़ा और खींचो।');return}
  if(u.hp<=0)return;
  if(u.pool){
   u.hp=0;watering=true;points+=100;hp=Math.min(100,hp+28);sfx('water');particle(u.screen,'#8efaff',42);
   team.forEach((v,j)=>v.next=age+4+j*1.3);
   say('Water! Keep them back while I tend the horses. We have gained strength.','जल मिल गया! मैं घोड़ों को सँभालता हूँ। तुम शत्रु को रोको।');
   return;
  }
  if(shielded(u)){note(u.screen,'Guarded');sfx('shield');say(...guide[3]);return}
  const n=Math.min(u.hp,a.damage);
  u.hp-=n;u.hit=1;energy=Math.min(3,energy+1);
  const amount=25*n+(u.hp?0:50);points+=amount;
  particle(u.screen,n===2?'#fff5b1':'#ffd087',n*10);sfx('hit');note(u.screen,(n===2?'Power  ':'')+'+'+amount);
  if(u.hp===0)u.dead=now;
  if(step===3&&!u.king&&!shielded(team[2]))say('Now, Partha! The path is open. Draw fully and take aim at Jayadratha.','अब पार्थ! मार्ग खुल गया है। गांडीव खींचो और जयद्रथ पर निशाना साधो।');
  else if(energy===3&&now-lastAdvice>1.5)say('Your volley is ready. Loose a flight of arrows at the whole line.','अब एक साथ कई बाण छोड़ो। पूरी पंक्ति तुम्हारे सामने है।');
  if(team.every(v=>v.hp<=0)){
   crossing=step===1?2.1:1.45;clearInput();
   if(step===0)say('Their line gives way. Our horses are weary, Partha. We must stop.','पहली पंक्ति टूट गई। पार्थ, घोड़े थक गए हैं। हमें रुकना होगा।');
   if(step===1)say('They have drunk their fill. Stand firm, I will take us through.','घोड़ों ने जल पी लिया है। स्थिर रहो, मैं रथ आगे ले चलता हूँ।');
   if(step===2)say('The sun is sinking. I can see the king of Sindhu ahead.','सूर्य ढल रहा है। सामने सिंधु नरेश का रथ दिख रहा है।');
  }
 }
 function drive(dt){
  if(skyReady)sky.offset.y=.41-sky.repeat.y*(.782-.035*(1-time/120)-.012*step);
  let turn=Number(!!(held.right||keys.has('d')||keys.has('arrowright')))-Number(!!(held.left||keys.has('a')||keys.has('arrowleft')));
  if(step===1)turn=0;
  steer=lerp(steer,turn,1-Math.exp(-dt*11));
  x=limit(x+steer*dt*6.4,-3.9,3.9);run=lerp(run,step===1?0:crossing?1:.64,1-Math.exp(-dt*4));
  water=lerp(water,watering&&(!crossing||crossing>1.4)?1:0,1-Math.exp(-dt*3));
  const shake=hit*hit*.085,dx=narrow?0:1.27;
  cam.position.set(x*.76+dx+shake*Math.sin(now*76), (narrow?5.85:5.05)+water*.85+.026*Math.sin(now*13)*run+shake*Math.sin(now*85),narrow?7.9:6.55);
  cam.lookAt(x*.2,.99,-14.6);cam.updateMatrixWorld();
  field.update(now,dt,run,x,step);hero.root.position.x=x;
  if(focus&&focus.hp>0)aim={...focus.screen};
  hero.update(now,dt,{aimX:limit(2*aim.x/W-1,-1,1),aimY:limit(1-2*aim.y/H,-1,1),draw:pull===null?0:limit(chargeTime()/.46),speed:run,guard:guard>0,flash,turn:steer,water});
  pool.position.set(0,.074,-6.1);pool.scale.set(3.1*water,2.05*water,1);pool.visible=water>.02;
  waves.forEach((w,i)=>{w.visible=pool.visible;w.position.set(0,.09,-6.12);let s=(now*.42+i*.167)%1;w.scale.set(3.08*s*water,2.02*s*water,1);w.material.opacity=.68*(1-s*.8)});
  poolTarget.pos.set(narrow?-3.48:-3.84,.1,-7.5);poolTarget.screen=project(poolTarget.pos);poolTarget.screen.x=Math.max(49,poolTarget.screen.x);
  for(let u of team){
   const {m,bx,bz,j}=u;
   u.hit=Math.max(0,u.hit-dt*4);const gone=u.hp?0:now-u.dead;
   m.root.visible=gone<.75;
   if(!m.root.visible)continue;
   const advance=limit(age/3);
   const narrowScale=limit(cam.aspect*1.5,.6,1);
   const px=(bx+Math.sin(now*(u.kind==='rider'?1.1:.55)+j*2)*.76)*narrowScale+(narrow?x*.2:0);
   m.root.position.set(px,-Math.pow(gone,2)*11,bz-7*(1-advance)**2+Math.sin(now*.9+j)*1.06);
   m.root.rotation.y=Math.atan2(x-px,-m.root.position.z)*.65;
   m.root.rotation.z=gone*(j%2?1:-1)*.64;
   const draw=limit(1-(u.next-age));
   m.update(now,dt,{speed:u.hp?Math.max(run*.64,1-advance):0,draw,hit:u.hit});
   u.pos.copy(m.root.position);u.pos.y+=m.aimHeight;
   u.screen=project(u.pos);
   let top=u.pos.clone();top.y+=1;
   const ppm=Math.abs(u.screen.y-project(top).y);
   u.radius=Math.max(narrow?28:26,Math.min(Math.min(W,H)*.085,ppm*(u.kind==='archer'?.98:u.kind==='rider'?1.15:1.53)));
   if(u.hp&&age>=u.next&&!crossing&&!seekingWater()){
    const d=u.king?1.08:1.48;
    shoot(u.pos.clone(),V(x,2.1,0),d,null,u.king?22:u.kind==='archer'?10:15,true);
    sfx('danger');u.next=age+(u.king?3.1:5.5+j*.26);
   }
  }
 }

 const tau=Math.PI*2;
 function circle(x,y,r,tint,width=1,start=0,sweep=tau){
  c.strokeStyle=tint;c.lineWidth=width;c.beginPath();c.arc(x,y,r,start,start+sweep);c.stroke();
 }
 function label(x,y,s,tint,size=14){
  c.save();c.font='bold '+size+'px Trebuchet MS, Arial, sans-serif';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#1c1310a8';c.strokeText(s,x,y);c.fillStyle=tint;c.fillText(s,x,y);c.restore()
 }
 function controls(){
  el.clock.textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  el.clock.style.color=time<20?'#ffae91':'';
  scoreText.textContent=String(points).padStart(4,'0');
  el.life.textContent=hp+'%';bar.style.width=hp+'%';bar.style.background=hp<33?'#ff946a':'';
  el.volley.disabled=energy<3||seekingWater()||guard>0;el.volley.classList.toggle('ready',!el.volley.disabled);
  el.volley.textContent=energy>=3?'Volley ✦':'Volley '+energy+'/3';
  el.guard.disabled=guardCD>0&&guard<=0;el.guard.classList.toggle('on',guard>0);el.guard.textContent=guard>0?'Guarding':guardCD>0?'Guard '+guardCD.toFixed(1):'Guard';
  el.left.disabled=el.right.disabled=step===1;
  const danger=arrows.some(a=>a.incoming&&Math.abs(a.z.x-x)<1.42);
  el.warn.hidden=!(danger||guard>0||crossing||seekingWater());
  el.warn.classList.toggle('safe',guard>0||!!crossing||seekingWater());
  el.warn.textContent=crossing?'Line cleared':seekingWater()?'Shoot the glowing ground':guard>0?'Guard raised':step===1?'Incoming arrows  ·  Guard!':'Incoming arrows  ·  Guard or steer!';
 }
 function draw(){
  renderer.render(scene,cam);
  c.clearRect(0,0,W,H);c.textAlign='center';c.lineCap='round';
  if(hit||guard>0){
   let gradient=c.createRadialGradient(W*.5,H*.5,H*.15,W*.5,H*.5,Math.max(W,H)*.59);
   gradient.addColorStop(0,'#0000');gradient.addColorStop(1,guard>0?'#4ef6ff88':'rgba(224,35,13,'+(hit*.76)+')');c.fillStyle=gradient;c.fillRect(0,0,W,H)
  }
  const selected=focus||nearest(aim);
  for(let u of available()){
   const {x:ax,y:ay}=u.screen,r=u.radius;
   if(u.pool){
    const a=Math.sin(now*4)*.16+.84;
    c.save();c.translate(ax,ay);c.scale(1,.49);
    c.shadowColor='#ffca48';c.shadowBlur=17;
    circle(0,0,37*a,'#fff1ae',5);circle(0,0,48*a,'#ffdf65',2);c.restore();
    label(ax,ay-35,'WATER','#fff9ce',12);label(ax,ay+2,'◆','#ffffdb',19);
    continue
   }
   let y=ay-r*.9-12,s=shielded(u),w=limit(1.1*r,30,75);
   let tint=s?'#bde9fc':u.next-age<1.1?'#ff7042':'#ffdc86';
   c.fillStyle='#171915d9';c.fillRect(ax-w/2-2,y-2,w+4,8);
   c.fillStyle=tint;
   for(let j=0;j<u.hp;j++)c.fillRect(ax-w/2+j*w/u.max,y,w/u.max-1,4);
   if(u.king)label(ax,y-9,s?'PROTECTED':'JAYADRATHA',tint,narrow?10:13);
   if(u===selected||u.next-age<1||narrow){
    for(let i=0;i<4;i++)circle(ax,ay,r*.78,tint,u===selected?2.7:1.5,Math.PI*.5*i+.5,.56);
   }
  }
  for(let a of arrows){
   const pos=project(a.head),last=project(a.prev);
   const alpha=a.incoming?'#ff6a31':'#fff5ac';
   c.save();c.strokeStyle=alpha;c.lineWidth=a.incoming?3:2;c.shadowColor=alpha;c.shadowBlur=12;
   c.beginPath();c.moveTo(last.x,last.y);c.lineTo(pos.x,pos.y);c.stroke();
   c.translate(pos.x,pos.y);c.rotate(Math.atan2(pos.y-last.y,pos.x-last.x));c.fillStyle='#fffbdc';
   c.beginPath();c.moveTo(7,0);c.lineTo(-6,-3.4);c.lineTo(-6,3.4);c.fill();c.restore()
  }
  for(let i=sparks.length-1;i>=0;i--){
   const s=sparks[i],k=now-s.start;if(k>.53){sparks.splice(i,1);continue}
   c.fillStyle=s.color;c.globalAlpha=1-k/.53;c.fillRect(s.x+s.vx*k,s.y+s.vy*k+210*k*k,3,3);
  }
  for(let i=notes.length-1;i>=0;i--){
   const n=notes[i],k=now-n.start;if(k>1){notes.splice(i,1);continue}
   c.globalAlpha=limit(2*(1-k));label(n.x,n.y-25-48*k,n.text,n.tint,18);
  }
  c.globalAlpha=1;
  if(pull!==null||focus||(!narrow&&now-markerTime<2.3)){
   const r=pull===null?12:18,charge=pull===null?0:limit(chargeTime()/.42);
   c.save();c.translate(aim.x,aim.y);c.shadowColor='#0f171d';c.shadowBlur=3;
   circle(0,0,r,'#fff6c5b0',1.5);circle(0,0,2,'#fffce1',2);
   if(pull!==null){circle(0,0,r+3,charge===1?'#9dfff2':'#ffca53',3,-Math.PI/2,tau*charge);if(charge===1)label(0,41,'FULL DRAW','#c3fff2',11)}
   c.restore();
  }
  controls();
 }
 function tick(stamp){
  if(disposed)return;
  frame=requestAnimationFrame(tick);
  if(paused||finished)return;
  const elapsed=previous?Math.max(0,(stamp-previous)/1000):0;previous=stamp;
  if(elapsed>.058)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
  if(slowFrames>9&&detail>.61){detail=Math.max(.6,detail*.77);slowFrames=0;resize()}
  const dt=Math.min(elapsed,.125);
  now+=dt;age+=dt;
  if(!crossing)time=Math.max(0,time-dt);
  else if((crossing-=dt)<=0){
   if(step===3){end();return}begin(step+1);
  }
  flash=Math.max(0,flash-4*dt);hit=Math.max(0,hit-2*dt);guard=Math.max(0,guard-dt);guardCD=Math.max(0,guardCD-dt);cool=Math.max(0,cool-dt);
  if(!guardCD&&(held.guard||keys.has(' ')))block();
  drive(dt);
  for(let i=arrows.length-1;i>=0;i--){
   const a=arrows[i],k=limit((now-a.born)/a.d);
   if(a.u&&a.u.hp>0)a.z.copy(a.u.pos);
   for(let b of [a.head,a.prev]){
    const f=b===a.head?k:Math.max(0,k-.17);
    b.lerpVectors(a.a,a.z,f);b.y+=(a.incoming?6:3.6)*f*(1-f)
   }
   if(k>=1){arrows.splice(i,1);if(!crossing)impact(a)}
  }
  draw();if(!crossing&&(hp<=0||time<=0))fail();
 }
 function point(e){const box=view.getBoundingClientRect();aim={x:e.clientX-box.left,y:e.clientY-box.top};markerTime=now;focus=null}

 listen(view,'pointerdown',e=>{
  if(!hasFocus()||e.button!==0||pid!==null)return;
  e.preventDefault();point(e);view.setPointerCapture(e.pointerId);pid=e.pointerId;startDraw();
 });
 listen(view,'pointermove',e=>{if(hasFocus()&&(pid===e.pointerId||pid===null&&e.pointerType==='mouse'))point(e)});
 listen(view,'pointerup',e=>{if(e.pointerId===pid){point(e);pid=null;if(pull!==null)loose()}});
 listen(view,'lostpointercapture',e=>{if(e.pointerId===pid){pid=null;pull=null}});
 listen(view,'contextmenu',e=>e.preventDefault());
 for(const id of ['left','right','guard']){
  const b=el[id];
  listen(b,'pointerdown',e=>{if(!hasFocus())return;e.preventDefault();held[id]=true;b.setPointerCapture(e.pointerId);if(id==='guard')block()});
  for(let ev of ['pointerup','pointercancel','lostpointercapture'])listen(b,ev,()=>{held[id]=false});
  listen(b,'click',e=>{if(!e.detail&&hasFocus()){if(id==='guard')block();else if(step!==1)x=limit(x+(id==='left'?-2:2),-3.9,3.9)}});
 }
 el.lang.onclick=()=>{language=1-language;showLine()};el.sound.onclick=()=>{muted=!muted;syncSound()};el.pause.onclick=pause;el.volley.onclick=volley;
 listen(window,'keydown',e=>{
  const k=e.key.toLowerCase();if(e.altKey||e.ctrlKey||e.metaKey||finished)return;
  if(k==='p'||k==='escape'){if(!e.repeat)(paused?resume():pause());return}
  if(!hasFocus())return;
  if(![' ','d','a','arrowleft','arrowright','v','tab','enter'].includes(k))return;
  if(k==='enter'&&!focus&&e.target.tagName==='BUTTON')return;
  e.preventDefault();if(e.repeat)return;keys.add(k);
  if(k===' ')block();
  if(k==='v')volley();
  if(k==='tab'){
   const list=available();focus=list[(list.indexOf(focus)+1)%list.length];
   if(focus)aim={...focus.screen};
  }
  if(k==='enter'){focus=focus||nearest(aim)||available()[0];startDraw()}
 });
 listen(window,'keyup',e=>{let k=e.key.toLowerCase();keys.delete(k);if(k==='enter'&&pull!==null&&pid===null)loose()});
 listen(document,'visibilitychange',()=>{if(document.hidden&&!paused&&!finished)pause()});
 function release(){
  disposed=true;cancelAnimationFrame(frame);events.abort();clearInput();if(ctx)ctx.close().catch(()=>{});
  const free=new Set([sky]);
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)free.add(o.geometry);if(o.material)for(let mat of [].concat(o.material)){free.add(mat);if(mat.map)free.add(mat.map)}});
  for(let o of free)o.dispose();renderer.dispose();
 }
 restart();drive(0);draw();frame=requestAnimationFrame(tick);
 return release;
};
