/* Khandava and Kurukshetra. Original 2D action vignettes. */
window.sagaDuel=function(host,mode,win){
  'use strict';
  const rain=mode==='rain',root=document.createElement('section');
  root.className='myth';
  root.innerHTML=`<div><small class="kicker">${rain?'Khandava':'Kurukshetra · Day 18'}</small>
  <h2>${rain?'A canopy of arrows':'The last mace duel'}</h2>
  <div style="display:flex;justify-content:space-between;align-items:center;font:600 14px var(--sans);color:#ffe6ae"><span class="tally"></span><span class="hearts" style="color:#ffaf85"></span></div>
  <canvas class="arena" aria-label="${rain?'Move the arrow canopy under the blue drops':'Bhima faces Duryodhana'}"></canvas>
  <div role="status" style="font:700 16px var(--sans);color:#f4c981;min-height:22px" class="cue"></div>
  <p>${rain?'Drag the canopy or use ← and →. Catch 8 blue drops to clear Maya’s path. Three misses end the run.':'Guard (G) during the swing. Counter (C) when the opening appears. Land four counters before losing three hearts.'}</p>
  <div class="strip"><button class="gold start">Begin</button><button class="one">${rain?'← Left':'Guard'}</button><button class="two">${rain?'Right →':'Counter'}</button></div></div>`;
  host.appendChild(root);
  const find=s=>root.querySelector(s),canvas=find('canvas'),g=canvas.getContext('2d'),cue=find('.cue'),start=find('.start'),one=find('.one'),two=find('.two');
  const listeners=[],clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),{sin,cos,PI}=Math;
  function on(el,k,fn){el.addEventListener(k,fn);listeners.push(()=>el.removeEventListener(k,fn))}
  let phase='',n=0,x=.5,aim=.5,count=0,hp=3,t=0,age=0,duration=0,frame,prev,alive=true,holding=0,drag=null,flash=0,burst=0;
  const path=[.19,.78,.39,.83,.25,.56,.14,.72,.9,.34];
  function show(p,msg,delay){
    phase=p;age=0;duration=delay;cue.textContent=msg;
    cue.style.color=p==='counter'?'#91f4ce':p==='guard'||p==='hurt'?'#ffa884':'#f5d598';
    find('.tally').textContent=(rain?'Drops caught  ':'Counters  ')+count+' / '+(rain?8:4);
    find('.hearts').textContent='♥ '.repeat(hp)+'♡ '.repeat(3-hp);
    const active=!['ready','lost','won'].includes(p);
    start.style.display=active||p==='won'?'none':'';
    start.textContent=p==='lost'?'Try again':'Begin';
    one.style.display=two.style.display=active?'':'none';
    one.className='one'+(p==='guard'?' gold':'');
    two.className='two'+(p==='counter'?' gold':'')
  }
  function begin(){
    if(!['ready','lost'].includes(phase))return;
    age=t=n=count=holding=flash=burst=0;drag=null;hp=3;x=aim=.5;
    if(rain)show('fall','Follow the blue drop',2.45);else show('wait','Watch Duryodhana’s mace',1.24)
  }
  function action(side){
    if(rain){aim=clamp(aim+side*.16,.105,.895);return}
    if(phase==='guard'&&side<0){burst=1;show('parry','Guard held',.36)}
    else if(phase==='counter'&&side>0){count++;burst=1;show('strike','Counter landed',.62)}
    else if(phase==='guard'&&side>0)hurt('He broke your guard');
    else if(phase==='counter'&&side<0)show('wait','Opening missed',.85)
  }
  function hurt(msg){hp--;flash=1;show('hurt',msg,.78)}
  function advance(){
    if((rain&&count>=8)||(!rain&&count>=4)){show('won',rain?'Maya is safe':'The duel is over');win(150+hp*50);return}
    if(hp<=0){show('lost',rain?'The path flooded':'Bhima lost his footing');return}
    if(rain){
      if(phase==='fall'){
        if(Math.abs(x-path[n])<.142){count++;burst=1;show('caught','Arrows held the rain',.38)}
        else hurt('Rain breached the canopy')
      }else{n++;show('fall','Follow the blue drop',Math.max(1.52,2.17-.075*n))}
      return
    }
    if(phase==='wait')show('guard','Guard now!',1.52-count*.11);
    else if(phase==='guard')hurt('A swing got through');
    else if(phase==='parry')show('counter','Counter now!',1.54-count*.09);
    else if(phase==='counter')show('wait','Opening missed',.92);
    else show('wait','Watch the next swing',.88+sin(t*2)*.24)
  }
  on(start,'click',begin);
  for(const [el,d] of [[one,-1],[two,1]]){
    on(el,'click',()=>action(d))
  }
  on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||!alive)return;
    const key=e.key.toLowerCase();
    if(!rain){if(key==='g'||key==='c'){e.preventDefault();action(key==='g'?-1:1)}}
    else if(key==='arrowleft'||key==='arrowright'||key==='a'||key==='d'){
      e.preventDefault();holding=key==='arrowleft'||key==='a'?-1:1;aim=clamp(aim+holding*.055,.105,.895)
    }
  });
  on(window,'keyup',e=>{if(['arrowleft','arrowright','a','d'].includes(e.key.toLowerCase()))holding=0});
  function steer(e){let b=canvas.getBoundingClientRect();aim=clamp((e.clientX-b.left)/b.width,.105,.895)}
  on(canvas,'pointerdown',e=>{if(rain){drag=e.pointerId;canvas.setPointerCapture?.(drag);steer(e)}});
  on(canvas,'pointermove',e=>{if(e.pointerId===drag)steer(e)});
  for(const k of ['pointerup','pointercancel'])on(canvas,k,()=>drag=null);
  on(window,'blur',()=>{holding=0;drag=null});on(document,'visibilitychange',()=>{prev=0;holding=0});
  let W,H;
  function fit(){
    const b=canvas.getBoundingClientRect(),pixel=Math.min(2,window.devicePixelRatio||1);
    W=b.width||350;H=b.height||220;canvas.width=W*pixel;canvas.height=H*pixel;g.setTransform(pixel,0,0,pixel,0,0)
  }
  on(window,'resize',fit);
  function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function oval(c,x,y,a,b=a,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,0+2*PI);g.fillStyle=c;g.fill()}
  function poly(c,...p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill()}
  function line(c,w,...p){g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  function glow(x,y,r,c){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#ffefca00');oval(a,x,y,r)}
  const amber='#ffc561',gold='#ffedab',tan='#cd7946',ink='#321e28';
  function sky(){
    const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,rain?'#172541':'#542948');a.addColorStop(.69,rain?'#568586':'#fa9b51');a.addColorStop(1,rain?'#264345':'#984e3d');rect(a,0,0,W,H);
    glow(W*.52,H*.41,H*.45,rain?'#c0f9f7a3':'#fff8aa');oval(rain?'#d8eeeb':'#fff2bd',W*.52,H*.41,H*.113);
    for(let i=0;i<11;i++){
      let x=W*i/10,y=H*(.52+.12*cos(i*19));
      poly(rain?'#18424c':'#a04d40',x-W*.2,H*.76,x,y,x+W*.21,H*.76)
    }
    if(rain){
      for(let i=0;i<18;i++){
        const x=i*W/17,y=H*(.6+.18*sin(9*i));
        line('#163435',H*.027,x,H*.8,x-8,y);
        oval('#133636',x,y, .08*W,H*.11);
        const q=H*(.68+.07*cos(i*6.7+t*5));
        poly('#df5425',x-18,H*.8,x+6*sin(i+t*3),q-.08*H,x+19,H*.8);glow(x,q,H*.17,'#ff9a26eb')
      }
      for(let i=0;i<88;i++){
        const y=(i*73+t*H*.98)%(H*.87),x=(i*111.67+H*.15-y*.18)%W;
        line('#c6e7ff5e',1.25,x,y,x-2,y+11)
      }
    }else{
      rect('#ba664a',0,H*.69,W,H*.16);
      for(let i=0;i<12;i++){
        let x=W*(.04+i/12),y=H*(.53+.1*sin(i*4+1.6));
        line('#4e2435',2,x,H*.735,x,y);poly(i%2?'#852036':'#bd4230',x,y,x+W*.058,y+10+sin(t*4+i)*3,x,y+H*.093);
        line('#ffca735c',2,x,H*(.74+.056*sin(i*41)),x+W*.094,H*(.74+.056*sin(i*41)))
      }
    }
    rect(rain?'#142830':'#5c3035',0,H*.81,W,H*.2);
    for(let i=0;i<42;i++)oval('#ffba6929',(i*53.7)%W,H*(.9+.085*sin(i*3.82)),W*.017,1.4)
  }
  function canopy(){
    const xx=x*W,y=.63*H,X=path[n]*W,Y=(phase==='fall'?age/duration:phase==='ready'?.15:1)*y;
    if(phase==='fall'||phase==='ready'){
      for(let j=Y+14;j<y;j+=10)line('#adf6ffad',1.6,X,j,X,j+4);
      glow(X,Y,32,'#21cfff');oval('#8eecff',X,Y,9,11);poly('#8eecff',X-9,Y-2,X,Y-24,X+9,Y-2);oval('#fff',X-3,Y-3,2.8,5)
    }
    const w=W*.135;glow(xx,y,1.05*w,'#ffbe468a');
    for(let i=-2;i<=2;i++){
      const y1=y+4*i,y2=y1-2;
      line(i===0?gold:amber,2.4,xx-w,y1,xx+w-7,y2);
      poly(gold,xx+w-10,y2-4,xx+w,y2,xx+w-10,y2+4);
      line(amber,2,xx-w+6,y1,xx-w,y1-3)
    }
    const m=W*(.09+.82*count/8),s=H/295;
    g.save();g.translate(m,H*.87);g.scale(s,s);oval('#080c1d99',0,0,22,4);
    for(let i of [-1,1])line('#cd8846',5,0,-16,i*(6+4*cos(t*10)),-1);
    poly('#f1ba65',-7,-44,9,-42,15,-11,-14,-11);line('#a35728',4,7,-39,-9,-14);
    oval(tan,3,-49,9,11);oval('#eec17c',0,-55,12,7);line('#fff3a0',2,-8,-52,8,-58);g.restore();
    if(burst)glow(X,y,H*.27*burst,'#fff6ce');
  }
  function warrior(left){
    const q=clamp(age/(duration||1)),beat=sin(PI*q),s=Math.min(W/330,H/181);
    const swinging=left?phase==='strike':phase==='guard'||phase==='hurt'||phase==='parry';
    const guarding=left&&(phase==='parry'||phase==='counter');
    const k=swinging?(phase==='guard'?q*q:beat):0;
    const robe=left?'#e3792b':'#7f2551', dark=left?'#8a361f':'#441b37';
    g.save();g.translate(W*.5+(left?-1:1)*s*(68-k*25),H*.85);g.scale(left?s:-s,s);
    oval('#2d14239c',0,0,36,6);
    line(tan,11,-10,-35,-25,-6,-17,-4);line(tan,12,9,-31,22,-5,29,-4);
    g.translate(0,1.5*sin(t*4));
    poly(dark,-12,-57,10,-57,25,-17,-5,-26,-30,-16);
    poly(robe,-12,-54,11,-54,18,-23,0,-28,-15,-22);
    line(amber,2,-14,-23,0,-29,18,-24);
    poly(tan,-22,-85,20,-85,12,-51,-13,-51);oval(tan,-12,-78,15,13);oval(tan,12,-78,15,13);
    poly(robe,-19,-88,-10,-91,12,-56,4,-55);line(gold,2,-18,-87,5,-56);
    rect('#a95923',-16,-57,32,7);oval(gold,1,-54,4);
    oval(ink,-5,-101,13,17);oval(tan,3,-99,12,14);oval(ink,7,-101,1.6);line(ink,2,5,-94,13,-95);
    oval(amber,-6,-96,3);poly(amber,-15,-107,-16,-118,-5,-113,1,-125,8,-114,15,-117,13,-106);
    rect(gold,-15,-110,29,3);oval(robe,4,-110,3);
    const handX=guarding?37:18+15*k,handY=guarding?-87:-63-13*k;
    line('#b75f3d',12,14,-81,24,-68,handX+5,handY);
    line(tan,13,-16,-79,-6,-60,handX-3,handY+4);oval(amber,-9,-63,7,4,.63);
    const angle=guarding?.8:(left?-.51:-.69)+2*k;
    g.translate(handX,handY);g.rotate(angle);
    line('#70351c',7,0,13,0,-50);line(amber,3,0,13,0,-50);
    oval(tan,0,0,7);rect(gold,-8,-36,16,5);oval('#974315',0,-52,17,19);oval(amber,1,-54,15,16);oval(gold,3,-57,6,11);oval('#ce711e',-6,-53,4,15);oval(gold,0,-73,4,6);
    g.restore()
  }
  function draw(){
    sky();
    if(rain)canopy();
    else{
      warrior(true);warrior(false);
      if(burst)glow(W*.5,H*.36,H*burst*.35,'#fff8c7');
      if(phase==='guard'||phase==='counter'){
        rect('#281523b3',W*.12,10,W*.76,7);rect(phase==='guard'?'#ff9357':'#82efcb',W*.12,10,W*.76*clamp(1-age/duration),7)
      }
    }
    if(flash>0){g.globalAlpha=.37*flash;rect('#ff5022',0,0,W,H);g.globalAlpha=1}
  }
  function loop(now){
    if(!alive||phase==='won')return;
    const dt=prev?clamp((now-prev)/1000,0,.06):0;prev=now;
    if(!document.hidden&&phase!=='lost'&&phase!=='ready'){
      age+=dt;t+=dt;burst=Math.max(0,burst-dt*2.85);flash=Math.max(0,flash-dt*2);
      aim=clamp(aim+holding*dt*.86,.105,.895);x+=clamp(aim-x,-dt*2.3,dt*2.3);
      if(age>=duration)advance()
    }
    if(!alive||phase==='won')return;
    draw();frame=requestAnimationFrame(loop)
  }
  fit();show('ready',rain?'Protect Maya’s path':'Bhima  ·  Duryodhana');draw();frame=requestAnimationFrame(loop);
  return ()=>{alive=false;cancelAnimationFrame(frame);listeners.forEach(f=>f());root.remove();canvas.width=canvas.height=1}
};
