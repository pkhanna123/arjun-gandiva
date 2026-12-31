// Small helpers: random numbers, maths, noise, canvas and photo textures
import * as THREE from 'three';
let seed=20270101;
export const R=(a=1,b)=>{seed=(seed*1664525+1013904223)>>>0;const r=seed/4294967296;return b===undefined?r*a:a+r*(b-a)};
export const reseed=s=>{seed=s>>>0};
export const pick=a=>a[R(a.length)|0];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tx(c,rep=0,srgb=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep)}t.anisotropy=8;return t}
const hsh=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
export function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hsh(xi,yi),hsh(xi+1,yi),u),lerp(hsh(xi,yi+1),hsh(xi+1,yi+1),u),v)}
export function fbm(x,y,o=4){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vnoise(x,y);x*=2.03;y*=2.03;a*=.5}return s}
const LD=new THREE.TextureLoader();
export const ptx=(u,rep=1,srgb=true)=>{const x=LD.load(u);if(srgb)x.colorSpace=THREE.SRGBColorSpace;x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rep,rep);x.anisotropy=8;return x};
export const FONT='"Baloo 2","Nirmala UI","Segoe UI",sans-serif';
