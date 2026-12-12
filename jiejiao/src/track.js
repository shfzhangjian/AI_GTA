import {byId} from './cities.js';
import { Vector3, CatmullRomCurve3 } from 'three';

export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const mod=(x,n)=>((x%n)+n)%n;
export const ease=(a,b,t)=>a+(b-a)*t;
export function rng(seed=7) {
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
export const HALF=7.65;
const cache=new Map();
export function trackFor(id='wh'){
 if(cache.has(id))return cache.get(id);
 const city=byId[id],route=city.route;
const path=new CatmullRomCurve3(route.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal');
path.arcLengthDivisions=8000;
const L=path.getLength();
const N=Math.ceil(L*2);
const table=Array.from({length:N},(_,i)=>path.getPointAt(i/N));
function flat(d){
 const f=mod(d,L)/L*N,i=Math.floor(f),a=table[i],b=table[(i+1)%N];
 return {x:ease(a.x,b.x,f-i),z:ease(a.z,b.z,f-i)}
}
function height(d){
 const u=mod(d,L)/L;
 for(const [a,b,h] of city.hills)if(u>a&&u<b)return h*(1-Math.cos((u-a)/(b-a)*Math.PI*2))*.5;
 return 0;
}
const points=table.map((p,i)=>{
 const d=i*L/N,f=flat(d+1.4),b=flat(d-1.4),x=f.x-b.x,z=f.z-b.z,len=Math.hypot(x,z);
 return {x:p.x,z:p.z,y:height(d),rx:-z/len,rz:x/len,grade:(height(d+1)-height(d-1))*.5}
});
for(let i=0;i<N;i++){
 const a=points[mod(i-8,N)],b=points[(i+8)%N];
 points[i].curve=Math.asin(a.rx*b.rz-a.rz*b.rx)/(16*L/N);
}
function frame(s,lane=0,dir=1) {
 const f=mod(s*dir,L)/L*N,i=Math.floor(f),t=f-i,a=points[i],b=points[(i+1)%N];
 const rx=dir*ease(a.rx,b.rx,t),rz=dir*ease(a.rz,b.rz,t);
 return {x:ease(a.x,b.x,t)+rx*lane,z:ease(a.z,b.z,t)+rz*lane,y:ease(a.y,b.y,t),
 rx,rz,yaw:-Math.atan2(rz,rx),grade:dir*ease(a.grade,b.grade,t),curve:dir*ease(a.curve,b.curve,t)};
}
function sector(s,dir=1) {
 const f=mod(s*dir,L)/L;
 return city.roads[f<.164||f>.91?0:f<.37?1:f<.56?2:f<.713?3:4];
}
const rd=rng(893*city.index+808);
const features = [
 ['box',.042,0],['pad',.094,3.5],['box',.147,0],['ramp',.208,-2.4],
 ['box',.267,0],['pad',.316,-3.7],['box',.365,0],['pad',.419,3.2],
 ['box',.473,0],['ramp',.526,2.9],['box',.591,0],['pad',.665,-3.7],
 ['box',.724,0],['ramp',.794,0],['box',.854,0],['pad',.902,3.6],['box',.959,0]
].flatMap(([kind,f,lane],i)=>{
 if(city.index){
  f+=i===0||i===16?0:(rd()-.5)*.036;
  if(kind!=='box') {
   lane=3.8*(rd()>.5?1:-1)*(rd()>.7?.35:1);
   if((city.id==='sy'&&i!==1&&i!==11)||(city.id==='cq'&&i===5))kind='ramp';
   if(city.id==='sh'&&i===9)kind='pad';
  }
 }
 return (kind==='box'?[-4.8,0,4.8]:[lane]).map(x=>({kind,d:f*L,x,local:kind==='box'&&[0,6,12,16].includes(i)}));
});
const distance=(a,b)=>mod(a-b+L/2,L)-L/2;
const coords=Array.from({length:360},(_,i)=>frame(L*i/360));
const xs=coords.map(c=>c.x),zs=coords.map(c=>c.z);
const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
const scale=Math.min(315/(maxX-minX),279/(maxZ-minZ));
const mapPos=({x,z})=>[190+(x-(maxX+minX)/2)*scale,170+(z-(maxZ+minZ)/2)*scale];
const t={L,frame,sector,features,distance,city,coords,mapPos,minX,minZ,maxZ};
cache.set(id,t);return t;
}
// The renderer and HUD have one active track. Race simulation retains its own track.
export let active,L,frame,sector,features,distance;
export function activate(id){
 active=trackFor(id);
 ({L,frame,sector,features,distance}=active);
 return active;
}
activate('wh');
