// test helpers: freeze the clock, move the player, save pictures
window.__hold=1;{const g=__g;
window.tp=(x,z,yaw=0,pitch=0)=>{const P=g.P;P.x=x;P.z=z;P.y=g.W.floor(x,z);P.yaw=yaw;P.pitch=pitch;P.vx=P.vz=P.vy=0;for(let i=0;i<8;i++)g.sim(1/30);g.render();return +P.y.toFixed(2)};
window.run=(s,dt=1/30)=>{for(let i=0;i<s/dt;i++)g.sim(dt);g.render()};
window.shot=n=>{g.render();return new Promise(r=>g.renderer.domElement.toBlob(b=>fetch('/shot/'+n,{method:'POST',body:b}).then(()=>r(n)),'image/jpeg',.85))};
window.ms=(n=20)=>{const gl=g.renderer.getContext(),px=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){g.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return +((performance.now()-t)/n).toFixed(1)};}
'helpers'
