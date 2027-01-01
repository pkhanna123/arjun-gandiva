// Standalone Node integration tests. No WebGL context or browser needed.
// Each shot is aimed using the actual HUD output rather than private state.
'use strict';
const assert=require('node:assert/strict'),T=require('../docs/saga/three.min.js');
const {setMaxListeners}=require('node:events');
setMaxListeners(0);
let pending=new Map(),rafId=0,stamp=0,env;
global.requestAnimationFrame=f=>{pending.set(++rafId,f);return rafId};
global.cancelAnimationFrame=id=>pending.delete(id);
function frames(n){
 for(let i=0;i<n;i++){
  stamp+=50;const work=Array.from(pending.values());pending.clear();
  assert.equal(work.length,1);work.forEach(f=>f(stamp))
 }
}
class Element extends EventTarget{
 constructor(tagName='DIV'){
   super();this.tagName=tagName.toUpperCase();this.children=[];this.hidden=false;this.style={};
   this.classList={toggle:()=>{}};this.attrs={};
 }
 replaceChildren(){this.children=[]}
 append(e){this.children.push(e)}
 setAttribute(k,v){this.attrs[k]=v}
 setPointerCapture(id){this.pid=id}
 getBoundingClientRect(){return {left:9,top:17}}
 click(){if(!this.disabled)this.onclick?.()}
 getContext(){return ctx}
 fire(type,args={}){const e=new Event(type,{cancelable:true});Object.assign(e,args);this.dispatchEvent(e)}
}
const ctx=new Proxy({
 clearRect(){env.marks=[];env.words=[]},
 fillRect(x,y,w,h){if(this.fillStyle==='#171915d9'&&h===8){
    // Centre of a bar and the soldier immediately below it.
    const r=Math.max(env.w/env.h<.95?28:26,(w-4)/1.1);
    env.marks.push({x:x+w/2,y:y+14+.9*r});
 }},
 fillText(t,x,y){env.words.push(t);if(t==='WATER')env.marks.push({x,y:y+35,water:true})},
 createRadialGradient(){return {addColorStop(){}}}
},{get:(o,k)=>k in o?o[k]:()=>{}});
T.TextureLoader=class {load(url,f){const tex=new T.Texture();env.loaded=()=>f(tex);
 tex.addEventListener('dispose',()=>env.textureFreed++);return tex}};
T.WebGLRenderer=class {
 setSize(w,h){env.size=[w,h]}
 setPixelRatio(d){assert(d>0)}
 render(scene,cam){
   scene.updateMatrixWorld();cam.updateMatrixWorld();
   if(!env.renderCount++)scene.traverse(o=>{
     if(o.geometry&&!env.geos.has(o.geometry)){
       const g=o.geometry;env.geos.add(g);
       g.addEventListener('dispose',()=>env.geos.delete(g));
     }
   });
 }
 dispose(){env.rendererFreed++}
};
global.window=new Element();window.THREE=T;
global.document=new Element();document.createElement=n=>new Element(n);document.getElementById=()=>new Element();
require('../docs/saga/army.js');require('../docs/saga/ratha.js');require('../docs/saga/field.js');require('../docs/saga/war.js');
function game(w,h,kind){
 global.devicePixelRatio=kind==='touch'?3:1;
 const nodes=new Map(),host=new Element();
 host.clientWidth=w;host.clientHeight=h;
 const q=k=>{if(!nodes.has(k))nodes.set(k,new Element());return nodes.get(k)};
 host.querySelector=s=>q(s.replace(/^\.bw /,''));
 const e=env={w,h,marks:[],words:[],size:[],geos:new Set(),textureFreed:0,rendererFreed:0,renderCount:0};
 let score=0;
 const release=window.sagaWar(host,'war',n=>{assert(!score);score=n});
 e.loaded();frames(2);assert.deepEqual(e.size,[w,h]);assert(e.geos.size>50);
 const ptr=(selector,action,p)=>q(selector).fire('pointer'+action,{button:0,pointerType:kind,pointerId:1,clientX:p?.x+9||0,clientY:p?.y+17||0});
 function choose(name){
   assert(!q('.modal').hidden);let el=q('.options').children.find(node=>node.textContent===name);
   assert(el,name);el.click()
 }
 const val=k=>q('.'+k).textContent;
 assert.equal(val('name'),'Break the front line');
 q('.lang').click();assert.match(val('advice'),/[\u0900-\u097F]/);q('.lang').click();
 q('.sound').click();assert.equal(q('.sound').attrs['aria-label'],'Turn sound on');q('.sound').click();
 ptr('.right','down');frames(6);ptr('.right','up');
 ptr('.left','down');frames(6);ptr('.left','up');frames(10);
 const clock=val('clock'),renders=e.renderCount;
 q('.pause').click();frames(50);assert.equal(val('modal h2'),'Battle paused');
 assert.equal(val('clock'),clock);assert.equal(e.renderCount,renders);
 choose('Resume');frames(1);
 document.hidden=true;document.fire('visibilitychange');assert.equal(val('modal h2'),'Battle paused');
 document.hidden=false;window.fire('keydown',{key:'p'});assert(q('.modal').hidden);
 // Guard a real incoming arrow then let the chariot lose its health.
 for(let i=0;i<110&&q('.warn').hidden;i++)frames(1);
 assert.match(val('warn'),/Incoming arrows/);frames(8);ptr('.guard','down');frames(1);ptr('.guard','up');frames(23);
 assert.equal(val('life'),'100%');assert(Number(val('points span'))>=20);
 for(let i=0;i<1100&&q('.modal').hidden;i++)frames(1);
 assert.equal(val('modal h2'),'The chariot is damaged');assert.equal(val('life'),'0%');
 choose('Retry encounter');frames(1);assert.equal(val('life'),'100%');
 if(val('clock')!=='2:00')console.warn('Phase 1 retry timer',val('clock'),'vs 2:00 on first attempt');
 const seen=new Set();let shots=0,water=0,volley=0,king=false,protectedHit=false,retry2=false;
 for(let loops=0;loops<120&&q('.modal').hidden;loops++){
   const phase=val('name');seen.add(phase);
   if(!e.marks.length){frames(2);continue}
   if(phase==='Water for the horses'&&!retry2){
     if(kind==='mouse'){
       const savedPts=val('points span');frames(2700);
       assert.equal(val('modal h2'),'The sun has set');choose('Retry encounter');frames(2);
       assert.equal(val('points span'),savedPts);assert.equal(val('name'),phase);
       console.log('PASS sunset loss while seeking water and preserved checkpoint');
     }
     q('.pause').click();choose('Retry encounter');frames(2);retry2=true;
     assert.equal(val('name'),phase);assert(e.marks[0].water)
   }
   if(e.words.includes('JAYADRATHA'))king=true;
   let checkShield=e.words.includes('PROTECTED')&&!protectedHit;
   if(!checkShield&&!q('.volley').disabled&&!volley){
     q('.volley').click();volley++;frames(13);continue
   }
   const idx=checkShield?2:0;
   let p=e.marks[idx],before=Number(val('points span'));
   assert(p&&p.x>0&&p.x<w&&p.y>0&&p.y<h,JSON.stringify(p));
   if(p.water)water++;
   ptr('.view','down',p);frames(10);
   p=e.marks[idx]||p;ptr('.view','move',p);ptr('.view','up',p);shots++;frames(12);
   if(checkShield){assert.equal(Number(val('points span')),before);assert(e.words.includes('Guarded'));protectedHit=true}
   else assert(Number(val('points span'))>before,'Missed '+JSON.stringify({phase,p,words:e.words,marks:e.marks}));
 }
 assert.equal(val('modal h2'),'The vow fulfilled');
 assert.equal(seen.size,4);assert.equal(water,1);assert.equal(volley,1);assert(king&&protectedHit&&retry2);
 choose('Complete chapter');assert(score>1000);
 const count=e.renderCount;release();assert.equal(pending.size,0);
 assert.equal(e.geos.size,0);assert.equal(e.rendererFreed,1);assert.equal(e.textureFreed,1);
 window.fire('keydown',{key:'p'});assert.equal(e.renderCount,count);
 console.log('PASS',w,h,kind,{phases:seen.size,score,shots,water,volley,protectedHit,rendered:count})
}
game(1440,900,'mouse');game(390,844,'touch');game(844,390,'touch');
