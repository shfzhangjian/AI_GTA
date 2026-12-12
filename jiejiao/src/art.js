import * as T from 'three';
import {rng,clamp,active} from './track.js';

export function painted(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 return t;
}
export function label(text,base='#084878',ink='#fff',w=512,h=128){
 return painted(w,h,(c)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h);
  c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);
  c.font='900 '+h*.62+'px "Heavy","Microsoft YaHei",sans-serif';c.textAlign='center';
  c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,w/2,h*.49,w*.91);
 });
}
export function asphalt(){
 const t=painted(1536,1536,(c,w,h)=>{
  const rd=rng(8753),im=c.createImageData(w,h);
  const noise=[];
  for(let size=3;size<=384;size*=2){
   const ar=Float32Array.from({length:size*size},()=>rd()-.5);
   noise.push((x,y)=>{
    x*=size/w;y*=size/h;
    let i=x|0,j=y|0,dx=x-i,dy=y-j,i1=(i+1)%size,j1=(j+1)%size;
    return (ar[j*size+i]*(1-dx)+ar[j*size+i1]*dx)*(1-dy)+(ar[j1*size+i]*(1-dx)+ar[j1*size+i1]*dx)*dy;
   });
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let u=94+(rd()-.5)*39;
   for(const n of noise)u+=n(x,y)*9;
   const i=4*(y*w+x);im.data.set([u,u+2,u+6,255],i);
  }
  c.putImageData(im,0,0);
  for(let j=0;j<52;j++){
   let x=rd()*w,y=rd()*h;
   c.beginPath();c.moveTo(x,y);
   c.strokeStyle='rgba(22,24,28,0.24)';c.lineWidth=rd()*2.1+.3;
   for(let k=0;k<8;k++){x+=rd()*15-5;y+=rd()*12;c.lineTo(x,y)}
   c.stroke();
  }
  for(let i=0;i<8;i++)for(let j=0;j<20;j++){
   let x=(i+.5)*192+rd()*65-32;
   c.strokeStyle='rgba(24,26,30,0.018)';c.lineWidth=5+rd()*19;
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+25,512,x-25,1024,x,1536);c.stroke();
  }
  // Cast iron covers and sealed repair seams.
  for(const x of [102,1412]){
   const y=x<400?305:1200;
   c.beginPath();c.arc(x,y,32,0,Math.PI*2);c.fillStyle='#454548';c.fill();
   c.strokeStyle='#303033';c.lineWidth=3;c.stroke();
   for(let r=5;r<31;r+=6){c.beginPath();c.arc(x,y,r,0,7);c.strokeStyle='#626264';c.lineWidth=2;c.stroke()}
  }
 });
 t.wrapS=t.wrapT=T.RepeatWrapping;
 return new T.MeshStandardMaterial({map:t,roughness:.87});
}
function skyTexture(evening=false){
 const rd=rng(12356);
 const t=painted(4096,1536,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);
  const stops=evening?[[0,'#273b81'],[.29,'#616acf'],[.405,'#e69893'],[.472,'#ffbd72'],[.51,'#ffe89d'],[.55,'#cca286'],[1,'#674456']]:
   [[0,'#0f63cc'],[.28,'#2487d9'],[.405,'#5abcf8'],[.493,'#d9f1ff'],[.51,'#faf5e5'],[.55,'#a2b2be'],[.77,'#565e6a'],[1,'#555762']];
  for(const [a,b] of stops)sky.addColorStop(a,b);
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let g=0;g<38;g++){
   let x=rd()*w,y=550+rd()*195,scale=.27+rd()**2*1.24;
   let puffs=[];
   for(let i=0;i<72;i++){
    let dx=(rd()-.5)*265,top=(Math.cos(dx*.022)+1)*24;
    let r=(6+rd()*31)*(1-Math.abs(dx)/200);
    puffs.push([dx,-rd()*top,r]);
   }
   for(let off of [-w,0,w]){
    c.save();c.translate(x+off,y);c.scale(scale,scale);
    for(let [dx,dy,r] of puffs){
     let grad=c.createLinearGradient(0,dy-r,0,dy+r);
     grad.addColorStop(0,evening?'#fff1c9b0':'#ffffffe8');grad.addColorStop(.6,evening?'#ffdab27a':'#f7fbffb0');grad.addColorStop(1,evening?'#ea77832b':'#d1e9fa36');
     c.fillStyle=grad;c.beginPath();c.ellipse(dx,dy,r*1.4,r,0,0,7);c.fill();
    }
    c.restore();
   }
  }
 });
 t.mapping=T.EquirectangularReflectionMapping;
 return t;
}
export function lighting(scene,renderer){
 const day=skyTexture();let dusk;
 scene.background=day;
 scene.fog=new T.FogExp2(0xc9e7fa,.0065);
 const env=painted(1024,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  for(const [a,b] of [[0,'#8ccaff'],[.42,'#edf6ff'],[.51,'#d4dfef'],[.53,'#687186'],[1,'#8d8c93']])grad.addColorStop(a,b);
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  const rd=rng();
  for(let i=0;i<34;i++){
   c.fillStyle=['#ffffff','#465268','#97b7d3','#e0d7c9'][i%4];c.fillRect(rd()*w,262,rd()*95,-rd()*88);
  }
  for(const x of [26,414,670,910]){
   c.fillStyle='white';c.fillRect(x,113,82,37);c.fillRect(x,156,82,12);
  }
 });
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.7;
 const sky=new T.HemisphereLight(0xe1f5ff,0xffdfc0,.94);
 const sun=new T.DirectionalLight(0xfff1d9,2.52);
 scene.add(sky,sun,sun.target);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:1,far:165});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.026;sun.shadow.bias=-.00018;sun.shadow.radius=1.5;
 return {sun,sky,follow(p,dir=1,evening=false){
   const {id}=active.city;
   evening=evening!==['sh','xa','cq'].includes(id);
   sun.target.position.set(Math.round(p.x),p.y,Math.round(p.z));
   sun.position.copy(sun.target.position).add(new T.Vector3(50,evening?33:59,43));
   sun.color.set(evening?0xffc087:0xfff1d9);
   const mood={hrb:0xe2f5ff,hz:0xcce2da,sy:0xb9f3ff,cd:0xd8ecd1,sh:0xf4c0c4,cq:0xffccb1,bj:0xfce3c2};
   scene.fog.color.set(mood[id]||(evening?0xffdcb9:0xc9e7fa));
   scene.fog.density=id==='sy'?.0037:id==='hz'?.0062:id==='wh'?.0062:.00465;
   scene.backgroundIntensity=id==='sy'?1.12:1;
   if(id==='hrb')sun.color.set(0xf2fbff);
   scene.background=evening?(dusk??=skyTexture(true)):day;
   sky.color.set(evening?0xffeeec:0xe1f5ff);
 }};
}
export function facade(index){
 const map=painted(256,512,(c,w,h)=>{
   const r=rng(index+225);
   const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,['#539ace','#80b8e3','#d3bfa9','#86bed9','#c4c6c9'][index]);grad.addColorStop(.68,'#517491');grad.addColorStop(1,'#415775');
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   for(let i=0;i<10;i++)for(let j=0;j<32;j++){
    let x=i*26,y=j*16;
    c.fillStyle=r()>.4?'rgba(24,47,64,.17)':'rgba(247,251,255,.13)';c.fillRect(x,y,25,15);
    c.fillStyle=['#b1cedc','#6797ad','#e2d9c9','#9acaed','#b3aca4'][index];
    c.fillRect(x,y,2,index===2?16:15);c.fillRect(x,y+14,26,index>1?4:1);
   }
 });
 return new T.MeshLambertMaterial({map});
}
export function shadowSprite(){
 const map=painted(128,128,(c)=>{
  const grad=c.createRadialGradient(64,64,10,64,64,64);grad.addColorStop(0,'#12111aec');grad.addColorStop(.56,'#101729a0');grad.addColorStop(.82,'#12132350');grad.addColorStop(1,'#14152700');
  c.fillStyle=grad;c.fillRect(0,0,128,128);
 });
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
}
