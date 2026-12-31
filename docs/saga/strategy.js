/* Mahabharata • six trials of judgement and strategy. No outside dependencies. */
window.sagaStrategy = function (host,mode,win) {
  'use strict';
  const meta = {
    city:['Indraprastha','The river gardens','Turn the canal tiles to carry water from the spring to all three gardens.'],
    dice:['Hastinapura','The loaded dice','Watch Shakuni’s dice light up. Repeat his sequence to reveal the pattern.'],
    lake:['Forest exile','The voice at the lake','Your brothers lie still beside the water. Listen to the Yaksha before you drink.'],
    peace:['The last embassy','Five villages','Help Krishna present the Pandavas’ final offer to the Kuru court.'],
    wheel:['Kurukshetra  •  Day 13','The turning ranks','Guide the Pandavas through the formation behind Abhimanyu. Align the four gaps with the gold arrow.'],
    ascent:['The Himalayas','The last companion','Lead Yudhishthira and the dog to the summit. Follow the trail without stepping on broken ice.']
  };
  const [place,title,task]=meta[mode];
  const root=document.createElement('section');
  root.className='saga-puzzle sp-'+mode;
  host.appendChild(root);
  const get=sel=>root.querySelector(sel);
  let pending=[],dead=false,done=false,penalty=0,locked=false;
  const later=(ms,fn)=>pending.push(setTimeout(()=>{if(!dead)fn()},ms));
  function stop(){pending.forEach(clearTimeout);pending=[]}
  const stars=Array.from({length:46},(_,i)=>'<circle cx="'+(i*87%390+4)+'" cy="'+(5+i*i*29%130)+'" r="'+(i%5?'.7':'1.3')+'"/>').join('');
  const scene=(body,w=400,h=160)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`;
  const button=(action,label,cls='',attr='')=>`<button type="button" data-sp="${action}" class="${cls}" ${attr}>${label}</button>`;
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  
  root.innerHTML=`<style>
.saga-puzzle{--gold:#ffda8a;--paper:#fff0d1;--ink:#09242b;--green:#80efca;--sub:#bbe0d8;--line:#c4b88057;position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;isolation:isolate;color:var(--paper);background:radial-gradient(ellipse at 30% 10%,#175958 0,transparent 62%),linear-gradient(160deg,#0b303b,#071425);font:16px/1.45 "Segoe UI",system-ui,sans-serif;text-align:left;touch-action:pan-y;-webkit-user-select:none;user-select:none}
.saga-puzzle *{box-sizing:border-box}
.saga-puzzle .sp-layout{width:min(100%,1010px);min-height:100%;margin:auto;display:grid;grid-template-columns: minmax(280px,.9fr) minmax(345px,1.15fr);align-content:center;align-items:center;gap:clamp(20px,5vw,72px);padding:max(58px,env(safe-area-inset-top)) 4.5% max(24px,env(safe-area-inset-bottom))}
.saga-puzzle .sp-kicker,.saga-puzzle .sp-tag{font:700 11px/1.5 "Segoe UI",system-ui,sans-serif;letter-spacing:.18em;color:var(--gold);text-transform:uppercase}
.saga-puzzle h2,.saga-puzzle h3{font:normal clamp(36px,4.7vw,66px)/1.03 Georgia,serif;letter-spacing:-.025em;text-wrap:balance;color:var(--paper);margin:12px 0 18px}
.saga-puzzle h3{font-size:clamp(22px,2.5vw,31px);line-height:1.16;margin:12px 0}
.saga-puzzle p{margin:8px 0 14px;color:var(--sub);text-wrap:pretty}
.saga-puzzle .sp-rule{width:100%;height:1px;background:linear-gradient(90deg,var(--gold),transparent);position:relative;margin:24px 0}
.saga-puzzle .sp-rule:before{content:"";display:block;background:var(--gold);width:7px;height:7px;transform:translateY(-3px) rotate(45deg)}
.saga-puzzle .sp-count{font-weight:700;color:var(--green);font-size:14px;letter-spacing:.04em}
.saga-puzzle .sp-board{position:relative;display:flex;flex-direction:column;align-items:stretch;padding:clamp(12px,1.65vw,22px);background:linear-gradient(#122e36e6,#061c27f2);box-shadow:0 0 0 4px #06182787,0 18px 56px #010c1659;border:1px solid var(--line);border-radius:22px}
.saga-puzzle svg{display:block;width:100%;height:auto;max-width:100%;overflow:visible}
.saga-puzzle button{position:relative;min-width:0;box-sizing:border-box;cursor:pointer;touch-action:manipulation;appearance:none;letter-spacing:normal;text-transform:none;border-radius:10px;padding:12px 14px;color:var(--paper);background:#30636357;border:1px solid var(--line);font:600 15px/1.35 "Segoe UI",system-ui,sans-serif;transition:background .16s,transform .16s,border-color .16s;box-shadow:none;margin:0}
.saga-puzzle button:active{transform:scale(.97)}
.saga-puzzle button:focus-visible{outline:3px solid #ffe394;outline-offset:2px;z-index:2}
@media(hover:hover){.saga-puzzle button:hover{background:#3a747577;border-color:var(--gold);color:var(--paper)}}
.saga-puzzle button.sp-main{background:linear-gradient(#ffe2a0,#e8ac53);border:1px solid #f5cb78;color:#182c2f}
.saga-puzzle button[disabled]{cursor:default;opacity:.8}
.saga-puzzle .sp-nav{display:flex;gap:8px;margin-top:12px;justify-content:center;flex-wrap:wrap}
.saga-puzzle .sp-nav button{flex:auto;font-size:14px;padding:10px 8px}
.saga-puzzle .sp-info{min-height:2.65em;font-size:14px;line-height:1.32;margin:13px 0 0;color:var(--gold);text-align:center}
.saga-puzzle .sp-pipe,.saga-puzzle .sp-dice{display:grid;gap:5px;grid-template-columns:repeat(4,1fr);width:100%;max-width:min(57vh,420px);margin:auto}
.saga-puzzle .sp-pipe button{aspect-ratio:1;padding:0;overflow:hidden;line-height:0;background:#23443e}
.saga-puzzle .sp-pipe button.sp-wet{background:#12464c;border-color:#3bada1}
.saga-puzzle .sp-pipe button.sp-fixed{background:#4f4129;border-color:#d7963d}
.saga-puzzle button.sp-glow{box-shadow:inset 0 0 0 3px #ffdc89,0 0 16px #ffca5355}
.saga-puzzle .sp-dice{grid-template-columns:repeat(3,1fr);gap:12px;max-width:350px}
.saga-puzzle .sp-dice button{padding:0;background:linear-gradient(135deg,#983f24,#471c20);aspect-ratio:1;box-shadow:0 5px #27171a;border-color:#d59858}
.saga-puzzle .sp-dice button.sp-lit{background:#fff0af;transform:translateY(-5px);color:#802c1d;box-shadow:0 0 26px #f8ba3d77}
.saga-puzzle .sp-seq{display:flex;justify-content:center;gap:10px;margin:10px 0 22px}
.saga-puzzle .sp-seq i{display:grid;place-items:center;width:35px;height:35px;border:1px solid var(--line);border-radius:50%;font-style:normal;color:var(--gold)}
.saga-puzzle .sp-choice{display:grid;gap:8px}
.saga-puzzle .sp-choice button{text-align:left}
.saga-puzzle .sp-art{border-radius:12px;overflow:hidden;border:1px solid #dfc38840;margin-bottom:12px}
.saga-puzzle .sp-wheel{width:min(100%,46vh,365px);margin:auto}
.saga-puzzle .sp-wheel g[data-ring]{transition:transform .33s ease;transform-origin:180px 180px}
.saga-puzzle .sp-hill{width:min(100%,52vh,395px);margin:auto;position:relative;border-radius:15px;overflow:hidden}
.saga-puzzle .sp-hill button{position:absolute;aspect-ratio:1;width:12%;padding:0;border-radius:50%;font-size:20px;line-height:1;background:#102d44ee;display:grid;place-items:center;transform:translate(-50%,-50%);border:1px solid #bde7ef;color:#f6fbff}
.saga-puzzle .sp-hill button.sp-next{background:#25544b;border:2px solid #ffce7e;color:var(--gold);box-shadow:0 0 16px #ffe78155}
.saga-puzzle .sp-hill button.sp-here{background:var(--gold);color:#1b3234;border:2px solid #fff5ce}
.saga-puzzle .sp-hill button.sp-ice{background:#354862;color:#a6c8e0}
.saga-puzzle .sp-end{text-align:center;padding:12px 4px}
.saga-puzzle .sp-seal{width:104px;margin:0 auto 22px}
.saga-puzzle .sp-end p{margin:14px auto 22px}
@media(max-width:760px),(orientation:portrait){
.saga-puzzle .sp-layout{grid-template-columns:1fr;max-width:510px;padding:58px 16px max(18px,env(safe-area-inset-bottom));gap:16px;align-content:start}
.saga-puzzle .sp-copy{text-align:center}
.saga-puzzle h2{font-size:clamp(28px,7vw,40px);margin:5px auto 7px}
.saga-puzzle .sp-kicker{font-size:10px}
.saga-puzzle .sp-copy p{font-size:14px;margin:4px auto 8px;max-width:405px}
.saga-puzzle .sp-rule{display:none}
.saga-puzzle .sp-count{font-size:12px}
.saga-puzzle .sp-info{font-size:13px;margin-top:9px;min-height:1.5em}
.saga-puzzle .sp-art svg{max-height:16vh}
.saga-puzzle button{font-size:14px;min-height:41px;padding:10px}
.saga-puzzle h3{font-size:21px}
.saga-puzzle .sp-hill button{min-height:0}
}
@media(max-height:490px) and (orientation:landscape){
.saga-puzzle .sp-layout{grid-template-columns:1fr 1.25fr;max-width:850px;padding:44px 3% 12px;gap:16px}
.saga-puzzle .sp-art,.saga-puzzle .sp-rule{display:none}
.saga-puzzle h2{font-size:30px;margin:8px 0}
.saga-puzzle h3{font-size:19px}
.saga-puzzle .sp-board{padding:10px}
.saga-puzzle .sp-copy p,.saga-puzzle .sp-info{font-size:13px}
.saga-puzzle button{min-height:0;padding:7px}
.saga-puzzle .sp-dice{width:65%}
.saga-puzzle .sp-pipe{max-width:52vh}
}
</style>
<div class="sp-layout"><div class="sp-copy"><div class="sp-kicker">${place}</div><h2>${title}</h2><p>${task}</p><div class="sp-rule"></div><div class="sp-count" aria-live="polite"></div></div>
<div class="sp-board"><div class="sp-play"></div><div class="sp-info" role="status" aria-live="polite"></div></div></div>`;
  const play=get('.sp-play'),msg=t=>get('.sp-info').textContent=t,count=t=>get('.sp-count').textContent=t;
  const nav=(...buttons)=>'<div class="sp-nav">'+buttons.join('')+'</div>';
  const seal=scene('<g transform="translate(55 55)" stroke="#fada8b" fill="none"><circle r="51" stroke-dasharray="2 4"/><circle r="46"/>'+Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M0 -43 Q18 -22 0 -13 Q-18 -22 0 -43Z" fill="#ae662a" fill-opacity=".5"/>`).join('')+'<path d="M-7 0l5 5 10-12" stroke-width="3"/></g>',110,110);
  let act=()=>{};
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[data-sp]');
    if(!b||!root.contains(b)||dead||locked)return;
    if(b.dataset.sp==='continue'&&done){locked=true;win(Math.max(45,120-penalty));return}
    if(!done)act(b.dataset.sp,b);
  });
  const end=(heading,text)=>{
    done=true;stop();msg('');count('Trial complete');
    play.innerHTML=`<div class="sp-end"><div class="sp-seal">${seal}</div><div class="sp-tag">${Math.max(45,120-penalty)} points</div><h3>${heading}</h3><p>${text}</p>${button('continue','Continue','sp-main')}</div>`;
    get('[data-sp="continue"]').focus({preventScroll:true});
  };
  const finish=(heading,text)=>{locked=true;later(650,()=>{locked=false;end(heading,text)})};
  // All movement follows the same north, east, south, west order.
  if(mode==='city'){
    const spec=['ES','ES','EW','W','E','NEW','SW','NS','EN','ES','NEW','W','E','NW','NS','NW'];
    const dirs='NESW',go=[-4,1,4,-1],fixed=[3,4,11,12],garden=[3,11,12];
    const spin=spec.map((_,i)=>fixed.includes(i)?0:1+Math.floor(Math.random()*3));
    const orient=i=>[...spec[i]].map(d=>(dirs.indexOf(d)+spin[i])%4);
    let hint=-1;
    function redraw(){
      const wet=new Set([4]),links=spec.map((_,i)=>orient(i));
      for(const i of wet)for(const d of links[i]){
        const j=i+go[d];
        if((d===1&&i%4===3)||(d===3&&i%4===0)||j<0||j>=16)continue;
        if(links[j].includes((d+2)%4))wet.add(j);
      }
      const total=garden.filter(x=>wet.has(x)).length;
      count(total+' of 3 gardens watered');
      const ends=['50 0','100 50','50 100','0 50'];
      play.innerHTML='<div class="sp-pipe">'+links.map((ds,i)=>{
        const color=wet.has(i)?'#84e7e7':'#987651';
        const line=ds.map(d=>'M50 50L'+ends[d]).join('');
        const pipes=`<g fill="none" stroke-linecap="round"><path d="${line}" stroke="#0b232a" stroke-width="25"/><path d="${line}" stroke="${color}" stroke-width="16"/><path d="${line}" stroke="#fff4c980" stroke-width="2.5"/></g>`;
        const art=i===4?'<circle cx="50" cy="50" r="32" fill="#16495b" stroke="#75e2dd" stroke-width="3"/><path d="M50 22 Q19 67 50 73 Q81 67 50 22" fill="#8ffbfe"/>':garden.includes(i)?'<g transform="translate(50 50)">'+Array.from({length:8},(_,k)=>`<ellipse cy="-15" ry="18" rx="8" transform="rotate(${k*45})" fill="${wet.has(i)?'#76f2a1':'#e89e3f'}" stroke="#502b1b"/>`).join('')+'<circle r="10" fill="#ffe3a0"/></g>':'<circle cx="50" cy="50" r="4" fill="#ffdeb2"/>';
        const isFixed=fixed.includes(i);
        return button(i,scene(pipes+art,100,100),(isFixed?'sp-fixed ':wet.has(i)?'sp-wet ':'')+(hint===i?'sp-glow':''),'aria-label="'+(isFixed?i===4?'Spring':'Garden':'Rotate tile '+(i+1))+'" '+(isFixed?'disabled':''));
      }).join('')+'</div>'+nav(button('help','Hint'),button('reset','Shuffle'));
      if(total===3){msg('Water flows through the entire city.');finish('A city takes root','The wells fill and the gardens bloom. Yudhishthira’s new capital prospers, drawing the attention of his cousins.')}
    }
    const route=[5,1,2,6,10,9,13];
    act=a=>{
      hint=-1;
      if(a==='help'){
        penalty+=4;hint=route.find(i=>spin[i]%(spec[i]==='EW'?2:4)!==0);
        msg('Turn the highlighted tile until it connects '+spec[hint].split('').map(d=>({N:'up',S:'down',W:'left',E:'right'})[d]).join(' and ')+'.');
      }else{
        if(a==='reset')route.forEach(i=>spin[i]=1+Math.floor(Math.random()*3));
        else spin[+a]=(spin[+a]+1)%4;
        msg('Blue channels carry water. Gold tiles stay fixed.');
      }
      redraw();
    };
    msg('Tap a tile to turn it clockwise. Begin beside the drop.');redraw();
  }

  if(mode==='dice'){
    const shape=['4','08','048','0268','02468','023568'];
    let round=0,sequence=[],idx=0,watch=true;
    function draw(){
      count('Round '+(round+1)+' of 3');
      play.innerHTML='<div class="sp-seq">'+sequence.map((n,i)=>'<i>'+(i<idx?n:'·')+'</i>').join('')+'</div><div class="sp-dice">'+shape.map((s,i)=>button(i+1,scene('<rect x="8" y="8" width="84" height="84" fill="none" rx="10" stroke="#f1cf9066" stroke-width="2"/>'+Array.from(s,n=>`<circle cx="${25+25*(n%3)}" cy="${25+25*Math.floor(n/3)}" r="8.5" fill="currentColor"/>`).join(''),100,100),'','aria-label="Die '+(i+1)+'"')).join('')+'</div>'+nav(button('replay','Watch again'),button('start','Show pattern','sp-main'));
      get('[data-sp="start"]').hidden=watch!==null;
      get('[data-sp="replay"]').hidden=watch===null;
    }
    function show(){
      stop();idx=0;watch=true;draw();
      msg('Watch closely…');
      sequence.forEach((n,i)=>{
        const b=get('[data-sp="'+n+'"]');
        later(400+i*840,()=>{b.classList.add('sp-lit');msg('Roll '+(i+1)+' of '+sequence.length+'   ·   '+n)});
        later(1030+i*840,()=>b.classList.remove('sp-lit'));
      });
      later(320+sequence.length*840,()=>{watch=false;msg('Your turn. Tap the dice in the same order.')});
    }
    function next(){watch=null;idx=0;sequence=shuffle([1,2,3,4,5,6]).slice(0,round+3);draw();msg('Memorise '+sequence.length+' rolls. Start when ready.')}
    act=a=>{
      if(a==='start'||a==='replay'){show();return}
      if(watch!==false)return;
      if(+a!==sequence[idx]){penalty+=5;watch=true;msg('A different roll. Watch the same sequence again.');later(1150,show);return}
      idx++;draw();msg('Correct. Keep going.');
      if(idx===sequence.length){
        watch=true;round++;
        if(round===3){msg('The pattern is clear.');finish('A crooked game','You can see Shakuni’s pattern, but the wagers stand. After the humiliation of Draupadi and a second game, the Pandavas must spend twelve years in the forest and one in hiding.')}
        else {msg('Sequence matched.');locked=true;later(700,()=>{locked=false;next()})}
      }
    };
    next();
  }
  const sky='<rect width="400" height="350" fill="#17384f"/><g fill="#fddca1">'+stars+'</g><circle cx="273" cy="52" r="43" fill="#ffc57a" opacity=".18"/><circle cx="273" cy="52" r="30" fill="#ffdfa0"/><path d="M0 93L62 21L118 74L176 13L242 77L315 33L400 78V220H0" fill="#436a77"/><path d="M28 60L62 21L93 50L67 37L53 49L51 39M128 64L176 13L215 51L180 32L169 43L164 34L149 51M284 52L315 33L344 49L316 40L295 52" fill="#cfdfda"/>';
  const lake=scene(sky+'<path d="M0 38L102 87L149 55L222 89L345 58L400 30V125H0" fill="#143f43"/><rect y="95" width="400" height="65" fill="#236571"/>'+Array.from({length:17},(_,i)=>`<path d="M${270+Math.sin(i*3.8)*13-i} ${97+3*i}h${7+i*1.4}m-150 0h-33" stroke="#ffdc88" opacity="${1-i/21}"/>`).join('')+'<path d="M0 5L22 14L55 86L31 121L0 129Z M400 32Q365 36 334 113L400 121Z" fill="#092b31"/>'+Array.from({length:4},(_,i)=>`<g transform="translate(${65+i*70} ${145-i%2*18})"><ellipse rx="21" ry="4" fill="#478a6c"/><path d="M0 -3Q-12 -13 -17 -11Q-15 2 0 0Q15 2 17 -11Q6 -10 0 -3" fill="#e18886"/><path d="M0 -20Q-12 -8 0 -2Q12 -8 0 -20" fill="#ffd8af"/></g>`).join(''));
  const palace=scene('<rect width="400" height="160" fill="#583022"/><circle cx="200" cy="88" r="73" fill="#f2bb68"/><circle cx="200" cy="88" r="61" fill="#ffda91"/><path d="M0 145H400V160H0M48 145L83 126H317L352 145M133 125V71L200 39L267 71V125" fill="#8a472c"/><g fill="#eeaa5a">'+[22,77,323,378].map(x=>`<path transform="translate(${x} 0)" d="M-16 0H16V13L7 27V129L17 140V160H-17V140L-7 129V27L-16 13Z"/>`).join('')+'</g><path d="M160 115V77L174 90L200 61L226 90L240 77V115Z" fill="#ffdf89" stroke="#a46022" stroke-width="4"/><path d="M160 122H240" stroke="#ffdf89" stroke-width="6"/>');
  function ask(art,caption,q,choices){
    play.innerHTML='<div class="sp-art">'+art+'</div><div class="sp-tag">'+caption+'</div><h3>'+q+'</h3><div class="sp-choice">'+shuffle(choices.map((s,i)=>button(i,s))).join('')+'</div>';
    msg('Choose your response.');
  }
  if(mode==='lake'){
    const questions=[
      ['What travels faster than the wind?','The mind','A hawk','A swift chariot','Thought can cross the world in a moment.'],
      ['What is heavier than the earth?','A mother','A mountain','The burden of a crown','Think of the debt we owe those who give us life.'],
      ['What is higher than the sky?','A father','The peak of Meru','The royal banner','Recall those to whom we owe our upbringing.'],
      ['What is the greatest wonder?','We see death daily but expect to live forever.','The moon rises without a lamp.','The ocean never fills.','Consider human mortality.']
    ];
    const qs=shuffle(questions).slice(0,3);
    qs.push(['I shall restore one brother. Whom do you ask for?','Nakula, so each mother has a living son.','Arjuna, to win the war.','Bhima, for his strength.','Yudhishthira is a son of Kunti. Think also of Madri.']);
    let i=0;
    const next=()=>{count('Answer '+(i+1)+' of 4');ask(lake,'The Yaksha',qs[i][0],qs[i].slice(1,4))};
    act=(a,b)=>{
      if(a!=='0'){penalty+=4;b.disabled=true;msg(qs[i][4]);return}
      if(++i===4)end('The water stirs','Yudhishthira chooses fairness over power. The Yaksha reveals himself as Dharma and revives all four brothers.');
      else next();
    };next();
  }
  if(mode==='peace'){
    let offer=1,step=0;
    function draw(){
      count('Terms of peace   ·   '+(step+1)+' of 3');
      if(!step)ask(palace,'At the city gates','Where should Krishna stay before the talks?',['At Vidura’s modest home.','At a banquet given by Duryodhana.','With the army outside the city.']);
      if(step===1){
        play.innerHTML='<div class="sp-art">'+palace+'</div><div class="sp-tag">The petition</div><h3>Request one village for each Pandava brother.</h3>'+scene(Array.from({length:9},(_,i)=>`<g transform="translate(${23+i*44} 10)" fill="${i<offer?'#ffda8a':'#416065'}"><path d="M-18 17L0 0L18 17H13V37H-13V17Z"/><rect x="-4" y="24" width="8" height="13" fill="#102b36"/></g>`).join(''),400,60)+nav(button('less','−','', 'aria-label="Remove a village"'),button('seal','Seal offer  ·  '+offer,'sp-main'),button('more','+','', 'aria-label="Add a village"'));
        msg('Adjust the number, then seal the offer.');
      }
      if(step===2)ask(palace,'Duryodhana refuses','The prince will yield no land. What should the envoy do?',['Report the refusal and return safely.','Promise a kingdom he cannot grant.','Take the court by force.']);
    }
    act=(a,b)=>{
      if(step===1){
        if(a!=='seal'){offer=Math.max(1,Math.min(9,offer+(a==='more'?1:-1)));get('[data-sp="seal"]').textContent='Seal offer  ·  '+offer;get('.sp-play > svg').outerHTML=scene(Array.from({length:9},(_,i)=>`<g transform="translate(${23+i*44} 10)" fill="${i<offer?'#ffda8a':'#416065'}"><path d="M-18 17L0 0L18 17H13V37H-13V17Z"/><rect x="-4" y="24" width="8" height="13" fill="#102b36"/></g>`).join(''),400,60);msg('One village for each brother.');return}
        if(offer!==5){penalty+=4;msg('One each for Yudhishthira, Bhima, Arjuna, Nakula and Sahadeva.');return}
      }else if(a!=='0'){penalty+=4;b.disabled=true;msg(step?'An envoy must take the answer back to camp.':'Choose a trusted friend without a political bargain.');return}
      if(++step===3)end('An offer refused','Krishna returns to the Pandavas. The five villages were their last concession. With peace refused, both armies march towards Kurukshetra.');
      else draw();
    };draw();
  }

  if(mode==='wheel'){
    const turns=Array.from({length:4},()=>1+Math.floor(Math.random()*7));
    let moves=0;
    const rings=turns.map((a,i)=>{
      const r=143-i*33;
      return `<g data-ring="${i}" style="transform:rotate(${a*45}deg)"><circle cx="180" cy="180" r="${r}" stroke="#153c41" stroke-width="29" fill="none"/>${Array.from({length:7},(_,k)=>`<g transform="rotate(${45*(k+1)} 180 180)"><path d="M180 ${180-r*2} A${r} ${r} 0 0 1 180 180" transform="rotate(-19 180 180)" stroke="none" fill="none"/><path d="M${180-r*.327} ${180-r*.945} Q180 ${180-r*1.056} ${180+r*.327} ${180-r*.945}" fill="none" stroke="${i%2?'#9a4f2d':'#b57939'}" stroke-width="20" stroke-linecap="round"/><path d="M174 ${181-r}l6 -7 6 7 -6 5Z" fill="#ffda8a"/></g>`).join('')}<circle cx="180" cy="${180-r}" r="10" stroke="#78e9ce" fill="#12323e" stroke-width="2"/></g>`;
    }).join('');
    play.innerHTML='<div class="sp-wheel">'+scene('<circle cx="180" cy="180" r="165" fill="#0b1f2a" stroke="#e9bb78" stroke-dasharray="2 4"/>'+rings+'<path fill="#ffdf80" d="M168 2H192L180 21Z"/><path d="M180 20V160" stroke="#ffe3a8" stroke-width="2" stroke-dasharray="3 6"/><circle cx="180" cy="180" r="23" fill="#f1b05d"/><path d="M180 164L189 180L180 196L171 180Z" fill="#50261e"/>',360,360)+'</div>'+nav(...['Outer','Second','Third','Inner'].map((t,i)=>button(i,t)));
    const update=()=>{
      let aligned=0;
      turns.forEach((v,i)=>{
        get('[data-ring="'+i+'"]').style.transform='rotate('+(v*45)+'deg)';
        const b=get('[data-sp="'+i+'"]');
        b.classList.toggle('sp-glow',v%8===0);
        if(!(v%8))aligned++;
      });
      count(aligned+' of 4 gates aligned   ·   '+moves+' turns');
      if(aligned===4){msg('The ranks close behind Abhimanyu.');finish('The closing gate','Jayadratha holds the Pandavas back. Abhimanyu fights alone inside the formation and falls. Arjuna vows to reach Jayadratha before the next sunset.')}
    };
    act=a=>{
      const i=+a;turns[i]++;if(i<3)turns[i+1]++;moves++;if(moves>20)penalty++;update();
    };
    msg('Start outside. Each turn also moves the next ring inward. Move every green gate to the top.');update();
  }
  if(mode==='ascent'){
    const safe=[[1,2],[0,1,3],[0,2,3],[0,1,2],[1,3],[1,2]];
    let stage=0,pos=2,path=[2];
    const x=n=>13+n*24, y=i=>91-i*13.5;
    function draw(){
      count('Ridge '+stage+' of 6');
      const lines=path.map((p,i)=>x(p)*4+','+y(i)*4).join(' ');
      const dog=`<g transform="translate(${x(pos)*4+19} ${y(stage)*4+8})" fill="#f6b35a" stroke="#522b19" stroke-linejoin="round" stroke-width="1.6"><path d="M0 0L9 0L12 -9L15 -15L17 -9L26 -5L23 -1H18L15 6L16 14H12L10 7H4L1 14H-3L-2 5Q-12 2 -9 -7L-5 -2Z"/></g>`;
      let html=scene(sky+'<path d="M0 106L125 61L273 87L400 59V400H0" fill="#90b9c2"/><path d="M0 147L224 76L55 198L400 132V243L202 292L304 226L0 296Z" fill="#c0e1dd"/><path d="M0 182L106 140L0 226M400 179L235 377L400 288M0 382L138 284L92 360L400 289V400H0" fill="#527887"/><polyline points="'+lines+'" stroke="#845e34" stroke-width="6" stroke-dasharray="4 5" fill="none"/>'+dog,400,400);
      for(let row=0;row<=6;row++)for(let n=0;n<4;n++){
        const here=row===stage&&n===pos,next=row===stage+1,pass=row?safe[row-1].includes(n):n===2;
        if(!row&&n!==2)continue;
        const cls=here?'sp-here':!pass?'sp-ice':next?'sp-next':'';
        html+=button(n,here?'♛':!pass?'×':path[row]===n?'✓':row===6?'✦':'·',cls,'style="top:'+y(row)+'%;left:'+x(n)+'%" aria-label="Ridge '+row+', stone '+(n+1)+(pass?'':' broken')+'" '+(next?'':'disabled'));
      }
      play.innerHTML='<div class="sp-hill">'+html+'</div>'+nav(button('reset','Return to base'));
      msg('Choose a gold-rimmed stone one row up. Move straight or one step sideways. Avoid ×.');
    }
    act=a=>{
      if(stage===6){
        if(a==='0')end('A faithful companion','Yudhishthira refuses to abandon the dog. Dharma reveals himself. The final test is over. The brothers’ long journey has reached its end.');
        else {penalty+=5;msg('The dog followed you through the whole climb. Consider your duty to a companion.')}
        return;
      }
      if(a==='reset'){stage=0;pos=2;path=[2];draw();return}
      if(!safe[stage].includes(+a)||Math.abs(+a-pos)>1){penalty+=3;msg('The dog stops you. That crossing is unsafe. Try a nearer intact stone.');return}
      pos=+a;path.push(pos);stage++;draw();
      if(stage===6){
        locked=true;later(650,()=>{
          locked=false;ask(scene(sky),'At the summit','Indra offers a place in his chariot, but the dog cannot enter.',['Stay with the dog.','Climb aboard alone.']);
        });
      }
    };draw();
  }
  return function dispose(){dead=true;stop();root.remove()};
};
