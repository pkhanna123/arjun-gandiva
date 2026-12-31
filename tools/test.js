// Run in the page after /t.js, on  http://127.0.0.1:8141/?q=low&nolock&open
// Returns a list of lines; every line must start with "ok".
window.runTests=async()=>{const g=__g,P=g.P,G=g.G,C=g.C,W=g.W,Q=g.QS,L=[],ok=(n,c,x='')=>L.push((c?'ok   ':'BAD  ')+n+(x?'  '+x:''));
 const $=id=>document.getElementById(id),end=()=>{Q.finish(false,'test');if(!$('end').hidden)$('endB').click();if(!$('card').hidden){g.key('KeyE');g.key('KeyE',0)}run(.3)};
 if(!G.started)g.start();P.inv=0;
 // arrows: shoot, stick, pick up
 tp(0,200,Math.PI,.05);P.arrows=20;g.fire(true);run(1.3);g.fire(false);run(3);ok('shot uses an arrow',P.arrows==19);const s=C.stuck();ok('arrow sticks in the ground',s.length==1);
 if(s[0]){tp(s[0].x,s[0].z+1,Math.PI);g.key('KeyE');g.key('KeyE',0);run(.2);ok('arrow picked up',P.arrows==20)}
 // a foe hurts, and falls
 tp(0,150,Math.PI,0);const e=C.spawn('sword',0,146,{aware:true});const h0=P.hp;run(4);ok('foe strikes',P.hp<h0);C.damage(e,9999);run(1);ok('foe falls',!e.alive);C.reset();P.hp=G.stats().hp;
 // trial 1
 tp(W.guru.stand.x,W.guru.stand.z,Math.PI,0);Q.start.t1();run(1);ok('T1 starts',G.trial&&G.trial.n==1&&G.targets.length==3);const n0=G.trial.shots;g.fire(true);run(1.3);g.fire(false);run(1);ok('T1 counts shots',G.trial.shots==n0-1);end();
 // trial 2
 Q.start.t2();run(1);ok('T2 mirror on',P.mirror&&document.body.classList.contains('mirror'));end();ok('T2 mirror off',!P.mirror&&!document.body.classList.contains('mirror'));
 // trial 3
 tp(W.agni.x+8,W.agni.z+8,0,0);Q.start.t3();P.inv=99;run(4);ok('T3 wave 1',G.enemies.length>0&&G.trial.wave==1);G.enemies.forEach(x=>C.damage(x,9999));run(8);ok('T3 wave 2',G.trial.wave==2);end();
 // trial 4
 tp(W.shiva.x+6,W.shiva.z+8,0,0);Q.start.t4();P.inv=99;run(2);let k=G.trial.boss;C.damage(k,k.max*.45);run(2);ok('T4 arrows taken',G.trial.ph==2&&P.arrows==0);C.damage(k,k.max);run(1);ok('T4 cannot be beaten by force',k.alive&&G.trial.ph==3);
 tp(W.shiva.x+3,W.shiva.z+1,0,0);g.key('KeyE');run(3.4);g.key('KeyE',0);ok('T4 won by bowing',!G.trial&&g.S.done>=4);end();
 // trial 5
 Q.start.t5();P.inv=99;run(2);ok('T5 army',G.enemies.length>20);k=G.trial.boss;C.damage(k,99999);run(1);ok('T5 won',!G.trial&&g.S.done>=5);end();
 // trial 6
 Q.start.t6();P.inv=99;run(12);k=G.trial.boss;ok('T6 Nagastra warned',$('warn').textContent.includes('NAGASTRA')||G.trial.naga<20);C.damage(k,k.max*.5);run(3);ok('T6 phase 2',G.trial.ph==1);k.hp=k.max*.2;run(1);ok('T6 wheel stuck',G.trial.ph==2);k.hp=1;P.astra=0;C.damage(k,50);run(1);ok('T6 won',!G.trial&&g.S.done==6);end();if(!$('end').hidden)$('endB').click();
 // chakravyuh and falling
 tp(W.arena.x+5,W.arena.z+6,0,0);Q.start.t7();run(5);ok('Chakravyuh wave',G.enemies.length>=4);P.inv=0;G.hurt(9999);run(2.5);ok('fall shows the end card',!$('end').hidden);$('endB').click();run(1);ok('rise again',!P.dead&&P.hp>0&&!G.trial);
 // astras
 tp(0,150,Math.PI,-.06);P.inv=99;const es=[0,1,2].map(i=>C.spawn('brute',-4+i*4,118,{aware:false,sight:1}));P.astra=4;P.tej=100;P.cd={};g.fire(true);run(3.2);g.fire(false);run(3);ok('Pashupata blast',es.every(x=>x.hp<x.max*.5)&&P.tej<10);C.reset();P.inv=0;P.astra=0;
 ok('no errors',g.errors.length==0,g.errors.join(' | '));return L};
