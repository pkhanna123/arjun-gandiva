/* Four journeys. All scenery and sprites are drawn locally. */
window.sagaRide = function sagaRide(host, mode, win) {
  'use strict';
  const cave=mode==='escape', woods=mode==='exile', war=mode==='sunset', royal=mode==='horse';
  const C={
    escape:['Varanavata','The hidden passage','Find 5 torches','Lead Kunti and all five brothers through Vidura’s tunnel. Follow the firelight and dodge the fallen rocks.','Torches',5,'The passage opens','The tunnel went dark','#292132','#b3542b','#752c19','#ffca71'],
    exile:['Years in exile','The forest trail','Gather 6 baskets','Guide the family to shelter. Gather fruit in the glowing baskets along the way. Steer around the logs.','Baskets',6,'Shelter reached','Too little food for camp','#468c92','#ffdf98','#916837','#f2d47b'],
    sunset:['Kurukshetra  ·  Day 14','The race at dusk','Reach Jayadratha','Guide Krishna’s chariot past the shields before sundown. Each gold sun adds a second. Hitting a shield costs three.','Sunlight',0,'Jayadratha in sight','The sun has set','#45224f','#ffab56','#985238','#ffda87'],
    horse:['Ashvamedha','The king’s horse','Cross 4 flower arches','Escort the wandering horse as Arjuna. Pass through at least four flower arches and avoid the broken cart wheels.','Arches',4,'The horse returns','The route was incomplete','#6167a2','#ffcf99','#aa7843','#ffe2a1']
  }[mode];
  if (!C) throw new Error('Unknown journey');
  const root=document.createElement('section');
  root.className='epicRide';
  root.innerHTML=`<style>
  .epicRide{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:#1b171b;color:#fff0ce;font-family:Georgia,serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .epicRide *{box-sizing:border-box}
  .epicRide [hidden]{display:none!important}
  .epicRide canvas{display:block;width:100%;height:100%;position:absolute;inset:0}
  .epicRide .erShade{pointer-events:none;position:absolute;inset:0;background:linear-gradient(#100e1eda,transparent 27%,transparent 72%,#1c0914a6)}
  .epicRide button{width:auto;min-width:0;height:auto;margin:0;background:#1d1b24e8;color:#ffe1a3;border:1px solid #f3d59b88;border-radius:6px;font:600 14px Arial,sans-serif;letter-spacing:.04em;cursor:pointer;padding:12px 16px;box-shadow:0 3px 14px #13090326;line-height:1.2;touch-action:manipulation}
  .epicRide button:hover,.epicRide button:focus-visible{outline:2px solid #ffe29d;outline-offset:2px}
  .epicRide button:active{transform:translateY(2px)}
  .epicRide .erHud{position:absolute;top:max(13px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(560px,calc(100% - 200px));text-shadow:0 2px 4px #241510;text-align:center;pointer-events:none}
  .epicRide .erHud strong{font:400 clamp(16px,2.7vw,23px) Georgia,serif}
  .epicRide .erStats{display:flex;justify-content:space-between;margin-top:8px;gap:8px;font:700 13px Arial,sans-serif;color:#ffebbd}
  .epicRide .erMeter{margin-top:7px;height:5px;background:#170e1abf;border-radius:8px;overflow:hidden}
  .epicRide .erMeter i{display:block;width:100%;height:100%;background:linear-gradient(90deg,#db8746,#ffdc8c);transform-origin:left}
  .epicRide .erPause{position:absolute;right:14px;top:max(12px,env(safe-area-inset-top));min-width:50px;min-height:42px}
  .epicRide .erControls{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));width:min(660px,94%);display:flex;justify-content:space-between;align-items:center;gap:6px;left:50%;transform:translateX(-50%);pointer-events:none}
  .epicRide .erControls button{width:clamp(64px,12vw,94px);height:clamp(52px,9vh,72px);font:28px Arial,sans-serif;pointer-events:auto}
  .epicRide .erControls span{font:600 12px/1.5 Arial,sans-serif;color:#fff7de;text-align:center;text-shadow:0 2px 4px #130706}
  .epicRide .erNote{position:absolute;left:50%;transform:translate(-50%,-10%);top:23%;padding:6px 13px;border-radius:20px;background:#18121bec;color:#ffdb8d;font:700 14px/1.3 Arial,sans-serif;text-align:center;max-width:86%;pointer-events:none}
  .epicRide .erSheet{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(90deg,#160d20b5,#160d2018);padding:62px 14px 16px;overflow:auto}
  .epicRide .erPanel{width:min(405px,100%);margin:auto;padding:clamp(20px,4vh,36px);text-align:center;color:#fff5da;border:1px solid #e8bd76a1;background:linear-gradient(152deg,#132c30f8,#211923f5);box-shadow:0 16px 80px #10061577,inset 0 0 0 5px #182324,inset 0 0 0 6px #e6c28438;border-radius:10px}
  .epicRide small{display:block;text-transform:uppercase;color:#efc482;font:700 10px/1.6 Arial,sans-serif;letter-spacing:.2em}
  .epicRide h2{margin:10px 0 8px;font:400 clamp(28px,5vw,40px)/1.07 Georgia,serif;color:#fff2d4}
  .epicRide .erPanel p{margin:12px auto 18px;font:400 15px/1.5 Arial,sans-serif;color:#f2e6d5}
  .epicRide .erPanel .erAction{background:#f6cc82;color:#2a1920;border-color:#ffda96;padding:13px 23px}
  .epicRide .erFine{font:12px/1.45 Arial,sans-serif;margin-top:14px;color:#cfccc3;letter-spacing:0}
  @media(max-width:640px){.epicRide .erHud{width:94%;top:max(64px,calc(50px + env(safe-area-inset-top)));background:#1c1018be;padding:9px 13px 11px;border-radius:8px}.epicRide .erHud strong{font-size:18px}.epicRide .erStats{font-size:12px;margin-top:5px}.epicRide .erControls span{font-size:11px}}
  @media(max-height:500px){.epicRide .erPanel{padding:16px 22px}.epicRide h2{font-size:25px;margin:4px 0}.epicRide .erPanel p{font-size:13px;line-height:1.3;margin:9px auto}.epicRide .erFine{font-size:11px;margin-top:8px}.epicRide .erHud{width:min(440px,calc(100% - 185px));top:7px;background:transparent;padding:0}.epicRide .erStats{margin-top:4px;font-size:11px}.epicRide .erHud strong{font-size:14px}.epicRide .erControls{bottom:6px}.epicRide .erControls button{height:45px;width:66px;padding:4px}.epicRide .erSheet{padding-top:44px}}
  </style>
  <canvas aria-label="Three lanes. Use the left and right arrow keys to steer."></canvas><div class="erShade"></div>
  <div class="erHud"><strong>${C[2]}</strong><div class="erStats"><span class="erCount"></span><span class="erHeart"></span><span class="erDistance"></span></div><div class="erMeter"><i></i></div></div>
  <div class="erNote" role="status" hidden></div>
  <button class="erPause" aria-label="Pause journey">Ⅱ</button>
  <div class="erControls"><button class="erL" aria-label="Move left">←</button><span>Swipe or tap a lane<br>← &nbsp; → &nbsp; / &nbsp; A &nbsp; D</span><button class="erR" aria-label="Move right">→</button></div>
  <div class="erSheet"><div class="erPanel"><small>${C[0]}</small><h2></h2><p></p><button class="erAction"></button> <button class="erReset" hidden>Restart</button><div class="erFine">Switch one lane at a time with A / D, arrow keys or the on-screen arrows.</div></div></div>`;
  host.appendChild(root);
  const get=s=>root.querySelector(s), cv=get('canvas'),g=cv.getContext('2d'), ui={};
  for(const s of ['Hud','Pause','Note','Sheet','Action','Reset','Controls','L','R','Count','Heart','Distance'])ui[s]=get('.er'+s);
  const meter=get('.erMeter i'), listeners=[];
  function listen(el,key,fn){el.addEventListener(key,fn);listeners.push(()=>el.removeEventListener(key,fn))}
  const pi=Math.PI, sin=Math.sin,cos=Math.cos,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  let W,H,horizon,floor,unit,lane,ratio;
  function resize(){
    W=root.clientWidth||innerWidth;H=root.clientHeight||innerHeight;
    ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2800000/(W*H)));
    cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);g.setTransform(ratio,0,0,ratio,0,0);
    horizon=H*(H>500&&W<=640?.335:.314);floor=H*(H<500?.766:.789);
    lane=Math.min(W*.254,H*.32);unit=Math.min(lane*.0094,H*.00184);
  }
  const course=cave?'0,l,R,c,l,C,r,c,R,l,c,r,L,c':woods?'r,c,L,l,r,R,c,l,C,r,l,c,R,r,l':war?'0,R,L,L,C,R,C,L,R,R,L,C,L,R,C,C,L,R': 'c,L,l,R,c,C,r,L,c,R,l,R,r,C,l';
  // Lowercase is a supply or a gate. Capitals indicate a blocked lane.
  const spacing=war?1.47:1.82;
  const rows=course.split(',').map((s,i)=>{
    const ix='lcr'.indexOf(s.toLowerCase())-1;
    const pickup=s!=='0'&&s===s.toLowerCase();
    const gate=royal&&pickup;
    const bonus=war&&i%3===2;
    const target=pickup?ix:bonus?(ix===0?(i%2?1:-1):0):null;
    const block=s==='0'?null:pickup?(gate||i<2?null:ix===0?(i%2?1:-1):-ix):ix;
    return {at:2.65+i*spacing,target,block,gate,passed:false};
  });
  const limit=rows[rows.length-1].at+1.9;
  const need=C[5],startSun=limit+2.6;
  let state='intro',t=0,sun=startSun,x=0,desired=0,score=0,lives=3,index=0,flash=0,notice=0,frame=0,prev=0,alive=true,activeTouch=null;
  function refresh(){
    ui.Count.textContent=war?Math.max(0,Math.ceil(sun))+' s left':C[4]+'  '+score+' / '+need;
    ui.Heart.textContent=war?'☀ × '+score:'♥'.repeat(lives)+'♡'.repeat(3-lives);
    ui.Distance.textContent=Math.floor(t/limit*100)+'%';
    meter.style.transform='scaleX('+t/limit+')';
  }
  function sheet(which,reason){
    state=which;
    const playing=state==='running',paused=state==='paused',lost=state==='lost';
    ui.Sheet.hidden=playing;ui.Pause.hidden=ui.Controls.hidden=ui.Hud.hidden=!playing;
    ui.Reset.hidden=!paused;ui.Note.hidden=true;activeTouch=null;
    if(playing){prev=0;refresh();return}
    get('h2').textContent=paused?'Journey paused':lost?reason:C[1];
    get('p').textContent=(lost&&!war?'You found '+score+' of '+need+'. ':'')+C[3]+(!war?' You have three hearts.':'');
    ui.Action.textContent=paused?'Resume':lost?'Try again':war?'Ride with Krishna':cave?'Enter the tunnel':royal?'Follow the horse':'Take the trail';
  }
  function start(){
    if(state==='running'||state==='won'||!alive)return;
    if(state!=='paused'){
      t=x=desired=score=index=flash=notice=0;sun=startSun;lives=3;
      rows.forEach(r=>r.passed=false);
    }
    sheet('running');
  }
  function say(s){ui.Note.textContent=s;ui.Note.hidden=false;notice=t+1.04}
  function shift(n){if(state==='running')desired=clamp(desired+n,-1,1)}
  function pause(){if(state==='running')sheet('paused')}
  listen(ui.Action,'click',start);listen(ui.Reset,'click',()=>{state='intro';start()});
  listen(ui.Pause,'click',pause);listen(ui.L,'click',()=>shift(-1));listen(ui.R,'click',()=>shift(1));
  listen(window,'keydown',e=>{
    const key=e.key.toLowerCase();
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!alive)return;
    if(key==='p'){state==='paused'?start():pause();return}
    if((key==='enter'||key===' ')&&state!=='running'&&e.target.tagName!=='BUTTON'){e.preventDefault();start();return}
    if(state!=='running')return;
    if(['arrowleft','a','arrowright','d'].includes(key)){e.preventDefault();shift(key==='arrowleft'||key==='a'?-1:1)}
  });
  listen(document,'visibilitychange',()=>{if(document.hidden)pause()});listen(window,'blur',pause);
  listen(cv,'pointerdown',e=>{if(state==='running'){activeTouch={x:e.clientX,id:e.pointerId};cv.setPointerCapture?.(e.pointerId)}});
  listen(cv,'pointercancel',()=>activeTouch=null);
  listen(cv,'pointerup',e=>{
    if(!activeTouch||state!=='running'||activeTouch.id!==e.pointerId)return;
    const dx=e.clientX-activeTouch.x;activeTouch=null;
    if(Math.abs(dx)>24)shift(Math.sign(dx));
    else desired=clamp(Math.round((e.clientX-cv.getBoundingClientRect().left-W*.5)/lane),-1,1);
  });
  function step(dt){
    t=Math.min(limit,t+dt);sun-=dt;flash=Math.max(0,flash-dt);
    x+=clamp(desired-x,-5.45*dt,5.45*dt);
    if(t>notice)ui.Note.hidden=true;
    while(index<rows.length&&t>=rows[index].at){
      const r=rows[index++];r.passed=true;
      if(r.block!==null&&Math.abs(r.block-x)<.52){
        flash=.34;
        if(war){sun-=3;say('Shield wall  ·  −3 s')}
        else{lives--;say('Path blocked  ·  −1 ♥')}
      }else if(r.target!==null&&Math.abs(r.target-x)<.53){
        score++;if(war)sun++;
        say(war?'Sunlight  +1 s':royal?'Arch crossed':woods?'Basket gathered':'Torch found');
      }else if(r.gate)say('Arch missed');
    }
    refresh();
    if(!lives)return sheet('lost','The path is blocked');
    if(war&&sun<=0)return sheet('lost',C[7]);
    if(t>=limit){
      if(score<need)return sheet('lost',C[7]);
      state='won';win(Math.round(Math.min(300,war?175+score*12+sun*5:100+score*12+lives*22)));
    }
  }

  // Projection uses inverse distance. Every object shares the same curved centre line.
  const project=d=>1/(1+.92*d);
  const bend=f=>W/2+Math.min(W*.135,H*.145)*(1-f)*(1-f)*sin(t*.57+3.25*f);
  const roadY=f=>horizon+f*(floor-horizon);
  function poly(color,...v){
    g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=color;g.fill();
  }
  function el(c,x,y,a,b=a,r=0){g.beginPath();g.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,pi*2);g.fillStyle=c;g.fill()}
  function box(c,x,y,a,b){g.fillStyle=c;g.fillRect(x,y,a,b)}
  function line(c,w,...v){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke()}
  function local(a,b,s,fn){g.save();g.translate(a,b);g.scale(s,s);fn();g.restore()}
  function halo(x,y,r,c){
    const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'rgba(255,154,55,0)');el(a,x,y,r)
  }
  function tower(x,y,size,color){
    local(x,y,size,()=>{
      box(color,-29,-29,58,32);box(color,-21,-44,42,16);
      for(let k=0;k<6;k++){const w=28-3.25*k;box(color,-w,-48-k*5,2*w,6)}
      poly(color,-10,-73,0,-94,10,-73);
      line(color,1.7,0,-86,0,-110);poly('#cd4e22',0,-110,21,-106,0,-102);
    })
  }
  function sky(){
    const sky=g.createLinearGradient(0,0,0,horizon*1.13);
    sky.addColorStop(0,C[8]);sky.addColorStop(1,C[9]);box(sky,0,0,W,H);
    const cx=bend(0),ss=Math.min(H,W),sy=horizon*(war?1-.55*clamp(sun/startSun,0,1):.61);
    if(cave){
      el('#22151a',cx,horizon,W*.34,H*.22);el('#0f111b',cx,horizon,W*.25,H*.166);
      halo(cx,horizon,ss*.23,'#ff8c37');el('#ffe196',cx,horizon,ss*.046,ss*.072);
      for(let i=0;i<18;i++){
        const a=W*i/17;poly('#1b151d',a-W/16,0,a,H*(.06+.1*(.5+.5*cos(97*i))),a+W/15,0)
      }
    }else{
      const sx=cx+Math.min(W*.18,H*.26);
      halo(sx,sy,ss*.32,'#ffe596');el('#fff1af',sx,sy,ss*.058);
      for(let i=0;i<8;i++){
        const x=W*((.12*i+.04+.006*t)%1),y=horizon*(.28+.29*sin(i*5.4));
        el('#ffe4b32b',x,y,W*(.04+.013*(i%4)),ss*.008);
      }
      for(let j=0;j<3;j++){
        const tone=war?['#b45549','#7c3d45','#572b3a']:['#78918a','#516c60','#36544c'];
        for(let i=0;i<16;i++){
          const a=W*i/15,y=horizon*(.78+.12*cos(i*2.9+j)+.106*j);
          poly(tone[j],a-W*.14,horizon*1.15,a,y,a+W*.13,horizon*1.15)
        }
        if(j===1){tower(cx-ss*.16,horizon,ss*.0014,war?'#693543':'#43635e');tower(cx-ss*.23,horizon,ss*.00083,war?'#693543':'#43635e')}
      }
    }
    box(cave?'#271821':woods?'#324639':war?'#713f36':'#776634',0,horizon,W,H-horizon)
  }
  function road(){
    for(let i=31;i>=-3;i--){
      const d=(i-((t*3.6)%1))/3.6;
      if(d<-.77)continue;
      const f=project(d),b=project(d+.279),X=bend(f),B=bend(b),y=roadY(f),Y=roadY(b),wf=f*lane,wb=b*lane;
      function strip(c,u,v){poly(c,X+wf*u,y+1,X+wf*v,y+1,B+wb*v,Y-1,B+wb*u,Y-1)}
      strip(C[10],-1.61,1.61);
      if((i+Math.floor(t*3.6))%2)strip('#ffd17a0c',-1.61,1.61);
      for(let s of [-1,1]){
        strip('#3517125e',s*1.51,s*1.61);strip('#efb56891',s*1.45,s*1.5);
        strip('#ffdb9320',s*.48,s*.52);strip('#3c1e131f',s*.37,s*.415)
      }
    }
    const haz=g.createLinearGradient(0,horizon,0,horizon+(floor-horizon)*.48);
    haz.addColorStop(0,cave?'#321b1cee':war?'#ffb659dd':'#ffe2a1ce');haz.addColorStop(1,'#ffcb7000');
    box(haz,0,horizon,W,(floor-horizon)*.48);
    const f=project(limit-t);
    if(f>.052){
      local(bend(f),roadY(f),Math.min(f,1)*lane/100,()=>{
        if(woods){
          box('#744025',-62,-59,124,59);box('#241c1b',-22,-52,44,52);
          poly('#e5aa56',-89,-53,0,-108,89,-53);poly('#9c602e',-92,-49,92,-49,88,-57,-88,-57)
        }else if(cave){halo(0,-65,190,'#ffe6a7');el('#fff1b3',0,-32,150,116)}
        else{tower(-132,0,1.8,'#794337');tower(132,0,1.8,'#794337');box('#673427',-144,-128,288,16);box('#f6bb60',-150,-133,300,5)}
      })
    }
  }
  function torch(){
    line('#3c2018',7,0,0,0,-43);line('#ffc04a',4,-6,-39,6,-39);
    halo(0,-58,49,'#ffbd31e3');
    poly('#ff6d0e',-11,-51,-8,-66,-2,-62,5*sin(t*14),-87,10,-66,13,-52,4,-40,-5,-40);
    el('#fff596',1,-56,6,13,.2*sin(t*12))
  }
  function pennant(c){
    line('#4d2d26',3,0,0,0,-137);el('#efc66d',0,-138,4);
    const k=6*sin(t*5);
    poly(c,0,-133,31,-130+k,58,-121+k,28,-115+k,0,-105);el('#fcd772',13,-120+k*.35,5);
  }
  function wheel(x,y,r,a,s=1){
    g.save();g.translate(x,y);g.scale(s,1);g.rotate(a);
    el('#381d19',0,0,r);el('#d99440',0,0,r*.86);el('#512c29',0,0,r*.75);
    for(let k=0;k<8;k++){g.rotate(pi*.25);line('#eaad55',r*.092,0,0,r*.78,0)}
    el('#ffda81',0,0,r*.23);g.restore()
  }
  function side(i,d){
    const f=project(d),off=lane*f*(1.85+.31*Math.abs(sin(i*7.83)));
    for(const s of [-1,1]){
      local(bend(f)+s*off,roadY(f),unit*f,()=>{
        g.scale(s,1);
        if(cave){
          poly('#211822',-13,6,13,-199,52,-316,184,-408,190,49);poly('#4d2b2c',-13,6,13,-199,54,-242,19,-67);
          if((i+s)%3===0)torch()
        }else if(war){
          if(i%2===0)pennant(i%4?'#922424':'#61183a');
          for(let k=0;k<3;k++){
            const x=22+k*27;line('#341920',13,x,0,x,-42);el('#451e24',x,-53,10);box('#c98048',x-10,-57,20,4);
            line('#352026',2.5,x-11,-14,x-23,-91);poly('#deb16a',x-27,-88,x-25,-106,x-19,-89);el('#5a2232',x,-28,15,20);el('#c79040',x,-28,5)
          }
        }else{
          if(royal&&i%3===0){pennant('#d95623');tower(90,0,1.6,'#a26b53')}
          else{
            const h=142+64*sin(i*5+s);
            poly('#382620',-12,2,8,-h,28,-h,19,0);
            line('#3d2b23',10,10,-h*.51,-24,-h*.84);line('#65513b',5,1,-18,13,-h*.6);
            el('#244638',12,-h,67,48);el('#345a35',-31,-h*.91,39,36);
            el('#567137',15,-h-30,67,35);el('#859039',-33,-h-35,29,18)
          }
          el('#2a4626',15,-9,43,17);el('#647932',26,-21,32,17)
        }
        for(let j=0;j<5;j++)el(cave?'#150f19':war?'#673224':'#74752e',j*24,-2,12,4)
      })
    }
  }
  function collect(){
    const a=sin(t*5)*3;
    el('#130d174d',0,1,27,7);
    if(royal){
      for(let s of [-1,1]){box('#bc6f28',s*44-3,-107,6,107);box('#ffdd93',s*44-6,-12,12,12);el('#ffe39c',s*44,-107,7)}
      line('#b33917',6,-44,-105,0,-119,44,-105);
      for(let i=-8;i<=8;i++)el(i%2?'#ffe89b':'#ff9421',i*5,-85-i*i*.34,4.4);
      poly('#fff6bc',-13,-66,0,-58,13,-66,0,-45);return
    }
    g.translate(0,a);halo(0,-41,56,'#ffc750c2');
    if(cave)torch();
    else if(war){
      for(let k=0;k<12;k++){
        const phi=k*pi/6+t*.3;line('#ffed86',3,cos(phi)*23,-43+sin(phi)*23,cos(phi)*33,-43+sin(phi)*33)
      }
      el('#d46123',0,-43,21);el('#ffe877',0,-43,18);el('#fffdd0',0,-43,12)
    }else{
      line('#74401b',4,-19,-28,-12,-51,0,-57,12,-51,19,-28);
      for(let j=-1;j<2;j++){el('#b93219',j*13,-33,10);el('#fff074',j*13-2,-36,2.4)}
      el('#ffa531',-2,-41,9);el('#519040',6,-49,9,4,-.38);
      poly('#d68b2e',-25,-29,25,-29,17,-6,-17,-6);
      for(let i=0;i<3;i++)line('#ffdc80',3,-25+i*3,-28+i*8,25-i*3,-28+i*8)
    }
    g.strokeStyle='#fff0ae';g.lineWidth=2.25;g.beginPath();g.arc(0,-42,40,0,2*pi);g.stroke()
  }
  function obstacle(){
    el('#1e0d1566',0,0,37,9);
    if(cave){
      poly('#342b32',-36,0,-25,-33,-4,-48,16,-42,33,-22,37,0);
      poly('#754e42',-36,0,-25,-33,-4,-48,4,-24);poly('#503f40',-4,-48,16,-42,33,-22,4,-24)
    }else if(woods){
      box('#452515',-37,-38,72,36);box('#85502b',-37,-34,70,9);el('#c58a45',34,-20,9,18);el('#884827',35,-20,4,10)
    }else if(war){
      line('#35212a',5,-21,-1,21,-72);line('#35212a',5,21,-1,-21,-72);
      el('#522037',0,-28,31);el('#ae3832',0,-28,26);el('#5b1a2b',0,-28,22);el('#ddb066',0,-28,8)
    }else wheel(0,-25,28,.47);
    line('#66191a',7,-10,-45,10,-25);line('#66191a',7,-10,-25,10,-45);
    line('#ff986d',3,-10,-45,10,-25);line('#ff986d',3,-10,-25,10,-45)
  }
  function runner(off,robe,skin,head){
    const wave=sin(13*t+off),bob=Math.abs(wave)*4;
    el('#200f245e',0,0,20,5);g.translate(0,-bob);
    for(const s of [-1,1]){
      line(skin,6,s*6,-28,s*8,-6+s*wave*6);
      line('#4a2924',4,s*8,-6+s*wave*6,s*7,-3+s*wave*6);
      line(skin,6,s*10,-49,s*(17+wave*3),-35,s*13,-30+s*wave*6)
    }
    poly(robe,-13,-53,10,-53,8,-34,16,-16,-15,-16,-9,-34);
    line('#ecb659',3,-14,-18,14,-18);line('#f2d07a',4,-10,-49,9,-34);
    el('#2b1920',0,-59,10,12);el('#1a1219',-2,-70,6);
    if(head==='scarf'){el(robe,0,-58,12,14);line('#ffdc91',2,-10,-58,-8,-65,1,-70,8,-64,11,-54)}
    if(head==='bow'){line('#f4bd59',3,-19,-16,-4,-36,17,-64);line('#bc7233',3,-19,-16,-17,-40,-4,-58,17,-64)}
    if(head==='feather'){line('#eaba55',3,-9,-62,10,-62);el('#139485',7,-75,5,10,.5);el('#263563',8,-76,3,5)}
  }
  function horse(phase){
    const a=sin(t*12+phase);
    el('#28122166',0,-1,23,7);
    for(const s of [-1,1]){
      line('#c9a886',5,s*7,-44,s*7,-24,s*10,-10+a*7*s);
      line('#ffeaca',7,s*11,-36,s*15,-21-a*7*s,s*10,-5-a*7*s);
      line('#392529',5,s*10,-5-a*7*s,s*10,-2-a*7*s)
    }
    g.translate(0,-Math.abs(a)*4);
    el('#e5cbb1',0,-64,13,29);el('#fff1cd',0,-87,13,15);
    for(const s of [-1,1])poly('#ffe9c7',s*6,-94,s*14,-108,s*13,-90);
    el('#604232',0,-85,5,16);line('#b83e22',3,-12,-88,13,-88);
    el('#fff1d2',0,-45,22,27);box('#ae2e22',-19,-61,38,16);
    line('#e8b35d',4,-18,-48,0,-44,18,-48);
    el('#f4d9bc',0,-35,20,17);line('#704633',8,0,-40,a*3,-23,7*a,-13);line('#412824',3,-2,-39,a*4,-22,9*a,-8)
  }
  function player(){
    const pos=W/2+lane*x;
    local(pos,floor,unit,()=>{
      if(war){
        local(-24,-38,.68,()=>horse(0));local(24,-38,.68,()=>horse(1.7));
        for(const s of [-1,1]){line('#ddb257',3,s*24,-74,s*28,-18);local(s*34,-17,1,()=>wheel(0,0,20,t*11,.39))}
        local(-12,-23,.68,()=>runner(1,'#e7a42d','#457797','feather'));
        local(12,-19,.78,()=>runner(2,'#d76628','#b67343','bow'));
        poly('#7c271e',-33,-35,33,-35,27,-7,-27,-7);box('#f4c369',-33,-35,66,4);box('#e59a3c',-29,-11,58,4);wheel(0,-21,10,0);
        local(28,-35,.57,pennant)
      }else if(royal){
        local(12,-10,.87,()=>horse(0));local(-22,0,.9,()=>runner(.7,'#df6731','#b9784a','bow'))
      }else{
        for(let i=0;i<6;i++)local((i%2?1:-1)*(13+i%3*1.4),-Math.floor((5-i)/2)*24,.61+.043*i,()=>runner(i*1.3,['#f5cb62','#588674','#87354d','#34515e','#b72d28','#d95e20'][i],'#ba7750',i===4?'scarf':i===5?'bow':''))
      }
    })
  }
  function draw(){
    sky();road();
    for(let i=Math.floor(t)+10;i>=Math.floor(t);i--){
      const d=i-t;if(d>-.33)side(i,d)
    }
    for(let i=rows.length-1;i>=index;i--){
      const r=rows[i],d=r.at-t;if(d>8.9)continue;
      const f=project(d),y=roadY(f),X=bend(f),u=unit*f;
      if(r.target!==null)local(X+lane*r.target*f,y,u,collect);
      if(r.block!==null)local(X+lane*r.block*f,y,u,obstacle)
    }
    player();
    if(flash>0){g.globalAlpha=flash;box('#ee3f28',0,0,W,H);g.globalAlpha=1}
  }
  function loop(now){
    frame=0;
    if(!alive||state==='won')return;
    if(state==='running'&&!document.hidden){
      const dt=prev?Math.min(.06,Math.max(0,(now-prev)*.001)):0;
      step(dt);
    }
    if(!alive||state==='won')return;
    if(state==='running'||!prev)draw();
    prev=now;
    frame=requestAnimationFrame(loop)
  }
  function redrawn(){if(alive){resize();draw()}}
  listen(window,'resize',redrawn);
  resize();sheet('intro');draw();frame=requestAnimationFrame(loop);
  return function dispose(){alive=false;cancelAnimationFrame(frame);for(const off of listeners)off();root.remove();cv.width=cv.height=1}
};
