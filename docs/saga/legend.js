window.sagaLegend=function(host,mode,win) {
 if(mode==='rain'||mode==='gada')return window.sagaDuel(host,mode,win);
 let stopped=false;
 const view=(tag,title,body)=>{
   host.innerHTML='<section class="myth"><div><small class="kicker">'+tag+'</small><h2>'+title+'</h2>'+body+'</div></section>';
 };
 const action=(label,fn,cl='gold')=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cl;b.onclick=()=>{if(!stopped)fn()};return b;
 };
 const region=()=>host.querySelector('.myth>div');
 let points=240;
 if(mode==='gita'){
   const steps=[
    ['Arjuna sees his kin on both sides. Grief overwhelms him. What can he do before deciding how to act?',
    ['Ask Krishna for guidance and listen.','Hide his grief and rush ahead.','Let the loudest voice decide.'],0,
    'Arjuna admits his confusion and asks for guidance. That honesty makes room for a conversation.'],
    ['The outcome of the battle is uncertain. What can Arjuna take responsibility for?',
    ['Making every outcome go his way.','Acting carefully without demanding a reward.','Doing only what will bring him praise.'],1,
    'Krishna asks Arjuna to give his attention to the work before him and release his claim on its fruits.'],
    ['Fear of defeat and the promise of glory pull in opposite directions. What would steadiness look like?',
    ['Expect victory to remove all grief.','Ignore the lives at stake.','Meet success and failure with an even mind.'],2,
    'Equanimity leaves room to think about duty even when the result may be painful.']
   ];
   let turn=0;
   function reflect(){
     const [q,options,right,note]=steps[turn];
     view('A reflection on the Gita  ·  '+(turn+1)+' / 3','The charioteer’s counsel','<p>'+q+'</p><div class="options"></div><small role="status">Choose a response.</small>');
     const opts=host.querySelector('.options');
     options.forEach((s,i)=>opts.append(action(s,()=>{
       if(i!==right){points=Math.max(90,points-15);opts.children[i].disabled=true;host.querySelector('small[role]').textContent='Consider what is within Arjuna’s control. Try another response.';return}
       view('Krishna and Arjuna  ·  '+(turn+1)+' / 3','A moment of stillness','<p>'+note+'</p>');
       region().append(action(turn===2?'Take up Gandiva':'Continue',()=>{if(++turn===3)win(points);else reflect()}))
     },'answer')));
   }reflect();
 } else {
   const areas=['Riverside','Old city','Outer camp'], allot=[0,0,0], need=[2,4,3];
   const tokens=['Two households','Twice the riverside','One less than the old city'];
   view('The royal granary  ·  Hastinapura','Nine carts of grain','<p>Send one cart to each household. The stewards have left clues to the size of each district.</p><div class="ledger"></div><small role="status"></small><div class="strip"></div>');
   const ledger=host.querySelector('.ledger'),msg=host.querySelector('small[role]');
   const left=()=>9-allot.reduce((a,b)=>a+b,0);
   function show(){
    msg.textContent=left()+' of 9 carts still at the gate';
    [...ledger.children].forEach((line,i)=>{line.querySelector('b').textContent=allot[i];line.children[1].disabled=!allot[i];line.children[3].disabled=left()===0});
   }
   areas.forEach((s,i)=>{
     const line=document.createElement('div');line.className='counter';line.innerHTML='<span>'+s+'<small>'+tokens[i]+'</small></span>';
     const minus=action('−',()=>{if(allot[i]>0)allot[i]--;show()},''),plus=action('+',()=>{if(left()>0)allot[i]++;show()},'');
     minus.setAttribute('aria-label','Remove a cart from '+s);plus.setAttribute('aria-label','Send a cart to '+s);
     line.append(minus,document.createElement('b'),plus);ledger.append(line)
   });
   host.querySelector('.strip').append(action('Reset',()=>{allot.fill(0);show()},''),action('Dispatch carts',()=>{
    const error=allot.findIndex((n,i)=>n!==need[i]);
    if(error<0){win(points);return}
    points=Math.max(100,points-10);msg.textContent='Check '+areas[error]+'. It needs '+(allot[error]<need[error]?'more':'fewer')+' carts.'
   }));show();
 }
 return ()=>{stopped=true;host.replaceChildren()};
};
