(()=>{
 'use strict';
 const $=s=>document.getElementById(s), front=$('front'),stage=$('stage'),back=$('return'), story=window.sagaStory,acts=window.sagaActs;
 const key='pk.arjuna.mahabharata.v1', labels=['I','II','III','IV','V'],ends=[3,6,10,17,20];
 const kinds=['Archery','Escape','Reflection','Irrigation','Interception','Memory','Forest run','Archery','Riddles','Archery','Diplomacy','Reflection','Archery','Formation','Chariot race','Archery','Mace duel','Strategy','Escort','Pilgrimage'];
 const stamp='<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="15"/><path d="M24 1v10m0 26v10M1 24h10m26 0h10M6 42l35-35M31 8l10-1-1 10M11 14Q35 13 34 37L11 37Z"/><circle cx="24" cy="24" r="3" fill="currentColor"/></svg>';
 const brand='<div class="brand">'+stamp+'<span>Parikshit Khanna</span></div>';
 let scores={},last=0,dispose=null,canSave=true,session=0,current=0;
 try{let v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object'){for(const [m] of story)if(Number.isInteger(v.scores?.[m])&&v.scores[m]>0)scores[m]=v.scores[m];if(Number.isInteger(v.last)&&story[v.last])last=v.last}}catch{canSave=false}
 const num=n=>String(n).padStart(2,'0');
 const done=()=>Object.keys(scores).length;
 const points=()=>Object.values(scores).reduce((a,b)=>a+b,0);
 const act=i=>ends.findIndex(t=>i<t);
 const next=()=>{const i=story.findIndex(s=>!scores[s[0]]);return i<0?0:i};
 const recommended=()=>!scores[story[last][0]]?last:next();
 function save(){try{localStorage.setItem(key,JSON.stringify({scores,last}));canSave=true}catch{canSave=false}}
 function stop(){
  session++;const fn=dispose;dispose=null;if(fn)try{fn()}catch(e){console.error(e)}
  stage.replaceChildren();stage.hidden=true;back.hidden=true;front.hidden=false;
 }
 function show(name,art,html){
  stop();document.body.dataset.page=name;$('vista').className=art;front.innerHTML='<div>'+html+'</div>';front.scrollTop=0;
 }
 const button=(target,text,style='')=>'<button type="button" data-action="'+target+'" class="'+style+'">'+text+'</button>';
 const tag=(s)=>'<div class="kicker">'+s+'</div>';
 const head=()=>'<div class="topline">'+button('home','‹ Home','ghost')+button('map',done()+' / 20  ·  Chapters','ghost')+'</div>';
 const footer=()=>'<footer class="footline"><span>Created by Parikshit Khanna</span><a href="Arjuna-Training.html" target="_blank" rel="noopener">Practice range ↗</a><a href="https://pkhanna123.github.io/arjun-gandiva/" target="_blank" rel="noopener">Original 3D game ↗</a></footer>';
 function home(){
  const i=recommended(),complete=done()===story.length;
  show('home','battle','<div class="topline">'+brand+button('about','How to play','ghost')+'</div><section class="lead">'+tag('Kurukshetra • A new 3D battle')+'<h1>Arjuna</h1><div class="sub">The Mahabharata</div><p class="synopsis">Ride with Krishna through the Kaurava army. Can you reach Jayadratha before sunset?</p><div class="rowbtn">'+button('war','Enter Kurukshetra <span>→</span>','gold bigbtn')+button('intro'+i,(complete?'Play again':done()?'Continue':'Begin adventure'),'bigbtn')+button('map','20 chapters','ghost')+'</div>'+(done()?'<p class="tiny">'+done()+' / 20 completed &nbsp; · &nbsp; '+points()+' points</p>':'')+'</section>'+footer());
 }
 function map(){
  let g=0,blocks='';
  for(let a=0;a<5;a++){
   let cards='';
   for(;g<ends[a];g++){
    const [id,,name]=story[g],base=scores[id],here=g===recommended()&&done()!==20;
    cards+=button('intro'+g,'<span class="nr">'+(base?'✓':num(g+1))+'</span><span><strong>'+name+'</strong><i>'+(base?num(g+1)+' · '+base+' pts':kinds[g]+(here?' · Next':''))+'</i></span>','mission'+(base?' done':'')+(here?' recommended':''));
   }
   blocks+='<section class="book"><div class="bookhead">'+tag('Act '+labels[a])+'<b>'+acts[a][0]+'</b></div>'+cards+'</section>';
  }
  show('map','grove','<div class="topline">'+button('home','‹ Home','ghost')+'<span class="meta">'+done()+' / 20 completed &nbsp; · &nbsp; '+points()+' points</span></div><section class="maphead"><h2>Choose a chapter</h2><span class="meta">Follow the story in order or play any mission. Your best score in each chapter counts.</span><div class="progress"><b style="width:'+done()*5+'%"></b></div><div class="rowbtn">'+button('war','Kurukshetra • 3D battle →','gold')+'</div></section><div class="bookgrid">'+blocks+'</div>'+footer());
 }
 function intro(i){
  if(!story[i])return map();
  const [, ,title,location,art,plot,goal]=story[i];
  show('intro',art,head()+'<section class="read">'+tag('Chapter '+num(i+1)+' &nbsp; / &nbsp; '+location)+'<h2>'+title+'</h2><p>'+plot+'</p><p class="goal">'+goal+'</p><div class="rowbtn">'+(i===14?button('war','Fight with Krishna →','gold bigbtn')+button('play'+i,'Chariot race'):button('play'+i,'Play mission →','gold bigbtn'))+button('map','Chapters')+'</div></section><div class="meta">Act '+labels[act(i)]+' &nbsp; · &nbsp; '+acts[act(i)][1]+'</div>');
 }
 function play(i,battle=false){
  if(!story[i])return map();
  const [mode,engine]=story[i],type=battle?'War':engine;stop();last=current=i;save();
  document.body.dataset.page='game';front.hidden=true;stage.hidden=false;back.hidden=false;const serial=session;
  try{
   dispose=window['saga'+type](stage,mode,score=>{
    if(session!==serial)return;
    session++;
    const round=Math.max(1,Math.round(Number(score)||1));
    scores[mode]=Math.max(scores[mode]||0,round);last=(i+1)%story.length;save();
    queueMicrotask(()=>{if(session===serial+1)finish(i,round,battle)});
   });
  }catch(e){
   console.error(e);
   show('error','grove',head()+'<section class="read"><h2>Mission interrupted</h2><p>Reload the page to check the game files. You can also choose another chapter.</p><div class="rowbtn">'+button('reload','Reload','gold')+button('map','Chapters')+'</div></section>');
  }
 }
 function finish(i,round,battle){
  const [mode,,title,,art,,,end]=story[i];let n=i===story.length-1?next():i+1;
  show('finish',art,head()+'<section class="read">'+tag('Chapter '+num(i+1)+' complete &nbsp; · &nbsp; '+round+' points')+'<h2>'+(done()===20?'The journey is complete':title)+'</h2><p>'+end+'</p><div class="rowbtn">'+(done()===20?button('map','View all scores','gold'):button('intro'+n,'Next · '+story[n][2]+' →','gold'))+button(battle?'fight':'play'+i,'Replay')+'</div><p class="tiny">Best for this chapter &nbsp; '+scores[mode]+' &nbsp; · &nbsp; Total &nbsp; '+points()+'</p></section><div class="meta">'+(canSave?'Progress saved in this browser.':'Storage unavailable. Progress lasts until this page closes.')+'</div>');
 }
 function about(){
  show('about','grove',head()+'<section class="read">'+tag('Arjuna  /  Player guide')+'<h2>How to play</h2><p>In Kurukshetra, tap to shoot, hold for power, and use Guard against incoming arrows. A and D steer, Space guards, V fires a volley and P pauses. Choose हिन्दी to switch Krishna’s advice. In the other archery trials, hold and aim, then release to shoot. Steer with the arrow keys or touch controls. Tap tiles, gates and choices to solve the other trials.</p><p class="goal">Open Chapters to jump to any mission. The Map button leaves the current attempt. Completed chapters and your best scores are saved on this browser.</p><p class="tiny">This abridged game draws on the Mahabharata and its storytelling traditions. Its challenges and dialogue are original adaptations. The Kurukshetra reflections are paraphrases. <a href="https://sacred-texts.com/categories/mahabharata" target="_blank" rel="noopener">Read the epic ↗</a></p><div class="rowbtn">'+button('intro'+recommended(),'Start playing','gold')+button('map','Chapters')+'</div></section>'+footer());
 }
 front.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el)return;
  const a=el.dataset.action;
  if(a==='home')home();else if(a==='map')map();else if(a==='about')about();else if(a==='reload')location.reload();
  else if(a==='war')warIntro();else if(a==='fight')play(14,true);else if(a.startsWith('intro'))intro(Number(a.slice(5)));else if(a.startsWith('play'))play(Number(a.slice(4)));
 });
 back.onclick=map;
 addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.dataset.page!=='game')home()});
 function warIntro(){
  show('intro','battle',head()+'<section class="read warIntro">'+tag('Kurukshetra &nbsp; / &nbsp; Day 14')+'<h2>Before sunset</h2><p>Abhimanyu has fallen. Arjuna vows to reach Jayadratha by sundown. With Lord Krishna at the reins, four white horses carry him into Drona’s ranks.</p><p class="goal">Tap an enemy to shoot. Hold for a stronger arrow. When a red warning appears, guard or steer away. Follow Krishna’s advice through four encounters.</p><div class="rowbtn">'+button('fight','Start battle →','gold bigbtn')+button('play14','Chariot race')+'</div></section><div class="meta">Chapter 15 &nbsp; · &nbsp; A battle inspired by the Drona Parva. Dialogue is original.</div>');
 }
 if(window.location && /[?&]battle=14(?:&|$)/.test(window.location.search))warIntro();else home();
})();
