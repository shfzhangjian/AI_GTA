import * as T from 'three';
import {frame,clamp,L,rng,active,distance} from './track.js';
import {painted,asphalt,label,facade,shadowSprite} from './art.js';
import {createStreetKit} from './street.js';
import {crowd} from './fans.js';
import {customs,waterTower} from './landmark.js';

import {district as north} from './atlasNorth.js';
import {district as south} from './atlasSouth.js';
const PI=Math.PI;
const cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(),mats=new Map();
const mat=k=>{
 if(k.isMaterial)return k;
 if(!mats.has(k))mats.set(k,new T.MeshLambertMaterial({color:k}));
 return mats.get(k);
};
function add(to,mesh,x,y,z,rot=0){
 mesh.position.set(x,y,z);mesh.rotation.y=rot;to.add(mesh);return mesh;
}
function box(to,x,y,z,w,h,d,color,rot=0){
 let m=add(to,new T.Mesh(cube,mat(color)),x,y,z,rot);m.scale.set(w,h,d);return m;
}
function board(to,map,x,y,z,w,h,rot=0){
 let m=add(to,new T.Mesh(plane,map.isMaterial?map:new T.MeshLambertMaterial({map})),x,y,z,rot);
 m.scale.set(w,h,1);return m;
}
function beam(to,a,b,s,col){
 let start=new T.Vector3(...a),end=new T.Vector3(...b);
 let m=box(to,0,0,0,s,s,start.distanceTo(end),col);
 m.position.lerpVectors(start,end,.5);m.lookAt(end);return m;
}
function along(group,what,d,x=0,up=0,angle=0){
 let p=frame(d,x);
 add(group,what,p.x,p.y+up,p.z,p.yaw+angle);return what;
}
// Reuse an instance buffer for each geometry / material pair. Detailed street
// props are split into city blocks, so hidden blocks cost no triangles.
function bake(group,scene,local=false){
 const groups=new Map(),chunks=new Map();
 group.updateMatrixWorld(true);
 group.traverse(o=>{
  if(!o.isMesh)return;
  const el=o.matrixWorld.elements;
  const cell=local?(Math.floor(el[12]/90)+','+Math.floor(el[14]/90)):'*';
  const key=cell+'_'+o.geometry.id+'_'+o.material.id;
  if(!groups.has(key))groups.set(key,{cell,list:[]});
  groups.get(key).list.push(o);
 });
 for(const {cell,list} of groups.values()){
  let first=list[0],mesh;
  if(list.length>1){
   mesh=new T.InstancedMesh(first.geometry,first.material,list.length);
   list.forEach((o,i)=>mesh.setMatrixAt(i,o.matrixWorld));
   mesh.computeBoundingSphere();
  }else{
   mesh=new T.Mesh(first.geometry,first.material);
   mesh.matrixAutoUpdate=false;mesh.matrix.copy(first.matrixWorld);
  }
  mesh.castShadow=mesh.receiveShadow=!mesh.material.transparent;
  if(!chunks.has(cell)){
   const g=new T.Group();scene.add(g);chunks.set(cell,g);
  }
  chunks.get(cell).add(mesh);
 }
 return [...chunks.entries()].map(([s,g])=>{let [x,z]=s.split(',').map(Number);return {x:90*x+45,z:90*z+45,g}});
}
function strip(root,l,r,h,k,material,step=1.8,start=0,end=L,period=16){
 const n=Math.max(1,Math.ceil((end-start)/step)),pos=[],uv=[],ind=[];
 for(let i=0;i<=n;i++){
  const a=i/n,d=start+(end-start)*a,p=frame(d,l),q=frame(d,r);
  pos.push(p.x,p.y+h,p.z,q.x,q.y+k,q.z);
  uv.push(0,(d-start)/period,1,(d-start)/period);
  const j=i*2;
  if(i<n)ind.push(j,j+1,j+2,j+1,j+3,j+2);
 }
 let geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geom.setIndex(ind);geom.computeVertexNormals();
 const m=new T.Mesh(geom,mat(material));m.receiveShadow=true;root.add(m);
 return m;
}
const roads=new Map();
function road(scene,city,dir){
 const ice=active.city.theme==='ice';
 if(!roads.has(ice)){
  const surface=asphalt();
  if(ice){
   surface.color.setRGB(1.62,2.26,3.1);surface.roughness=.26;surface.metalness=.22;
  }
  roads.set(ice,surface);
 }
 const white=0xf6f3db,gold=0xffb321;
 strip(scene,-7.75,7.75,0,0,roads.get(ice),1.15,0,L,L/77);
 const dash=new T.MeshLambertMaterial({map:painted(64,256,(c,w,h)=>{
  c.fillStyle='#ffffea';c.fillRect(0,0,w,h*.395);
 }),alphaTest:.5});dash.map.wrapT=T.RepeatWrapping;
 const curb=new T.MeshLambertMaterial({map:painted(32,256,(c,w,h)=>{
  c.fillStyle=active.city.color;c.fillRect(0,0,w,h);c.fillStyle='#fff5d7';c.fillRect(0,0,w,h/2);
 }),side:T.DoubleSide});curb.map.wrapT=T.RepeatWrapping;
 for(const s of [-1,1]){
  for(const [u,w,color] of [[.12,.095,gold],[3.78,.145,dash],[7.26,.16,white]]){
   strip(scene,s*u-w/2,s*u+w/2,.018,.018,color,1.15,0,L,L/151);
  }
  strip(scene,s*7.62,s*7.62,.0,.21,curb,1.6,0,L,L/333);
  strip(scene,s*7.61-.23,s*7.61+.23,.21,.21,curb,1.6,0,L,L/333);
  const pavement=new T.MeshLambertMaterial({map:painted(512,512,(c,w,h)=>{
   c.fillStyle=ice?'#e4f7ff':active.city.theme==='old'?'#8e8d8a':'#b2ada6';c.fillRect(0,0,w,h);c.fillStyle='#92918e';
   for(let i=0;i<=512;i+=48){c.fillRect(0,i,w,1);c.fillRect(i,0,1,h)}
  })});pavement.map.wrapT=T.RepeatWrapping;
  strip(scene,s*11.18-3.41,s*11.18+3.41,.182,.182,pavement,1.6,0,L,L/197);
  let wall=mat(0x8e9292);wall.side=T.DoubleSide;
  strip(scene,s*14.51,s*14.51,-.85,.18,wall);
 }
 const checks=new T.MeshLambertMaterial({map:painted(1536,96,(c,w,h)=>{
  for(let i=0;i<32;i++)for(let j=0;j<2;j++){
   c.fillStyle=(i+j)%2?'#222630':'#faf9ed';c.fillRect(48*i,48*j,48,48);
  }
 })});
 strip(scene,-7.43,7.43,.026,.026,checks,1,-.49,.49,.98);
 for(let i=1;i<9;i++){
  let x=i%2?-2.2:2.2,d=dir*(-2-Math.floor((i-1)/2)*8.6-i%2*1.5);
  let g=along(city,new T.Group(),d,x*dir,.029,dir===1?0:PI);
  box(g,0,0,0,2.85,.012,.14,white);
  for(let t of [-1,1])box(g,t*1.37,0,.31,.11,.012,.61,white);
 }
 for(let i of [.118,.36,.566,.69,.937]){
  let g=along(city,new T.Group(),i*L,0,.032);
  for(let x=-6.9;x<=7;x+=.86)box(g,x,0,0,.47,.012,3.85,white);
 }
 const turnmat=[-1,1].map(s=>new T.MeshLambertMaterial({map:painted(256,192,(c,w,h)=>{
  c.fillStyle='#13253e';c.fillRect(0,0,w,h);
  c.fillStyle='#ffd324';
  if(s<0){c.translate(w,0);c.scale(-1,1)}
  for(let x of [8,125]){c.beginPath();c.moveTo(x,9);c.lineTo(x+59,9);c.lineTo(x+119,96);c.lineTo(x+59,183);c.lineTo(x,183);c.lineTo(x+60,96);c.fill()}
 })}));
 const barrierMat=new T.MeshLambertMaterial({map:painted(512,96,(c,w,h)=>{
  c.fillStyle='#fffcea';c.fillRect(0,0,w,h);c.fillStyle=active.city.color;
  for(let i=-1;i<5;i++){c.beginPath();let x=i*145;c.moveTo(x,0);c.lineTo(x+81,0);c.lineTo(x+24,h);c.lineTo(x-57,h);c.fill()}
 })});
 for(let d=3;d<L;d+=4.3){
  let p=frame(d),wall=Math.abs(p.curve)>.0085||p.y>.15||Math.min(d,L-d)<31;
  for(const s of [-1,1]){
   if(!wall&&s*p.curve>-.004)continue;
   let g=along(city,new T.Group(),d,s*7.91,0,-s*PI/2);
   g.rotation.z=-s*p.grade;
   box(g,0,.47,0,4.15,.65,.48,0xc9c8bf);
   board(g,barrierMat,0,.5,.243,4.15,.48);
   if(s*p.curve<-.012&&Math.floor(d/4.3)%3===0){
    box(g,0,1.15,0,.12,1.37,.12,0x56687b);
    board(g,turnmat[dir*s===1?0:1],0,1.77,0,1.63,1.21,dir*s*.61);
   }
  }
 }
}
function finishGate(city,dir){
 const g=along(city,new T.Group(),0,0,0,dir===1?0:PI);
 const blue=0x0d3554,yellow=active.city.color;
 for(const s of [-1,1]){
  box(g,s*8.42,3,0,1,6.08,1.1,blue);box(g,s*8.42,1.15,0,1.4,2.3,1.5,yellow);
  box(g,s*8.42,4.53,.565,.39,2.86,.06,0xff6941);
  box(g,s*8.42,7,0,.12,3.3,.12,blue);
  box(g,s*9.14,8.15,0,1.4,.81,.06,0xff4a24);
 }
 box(g,0,6.45,0,18,1.86,1.16,blue);box(g,0,7.42,0,18.4,.16,1.18,yellow);
 const banner=painted(2048,192,(c,w,h)=>{
  c.fillStyle='#0c2b45';c.fillRect(0,0,w,h);
  c.transform(1,0,-.2,1,14,0);
  for(let i=0;i<44;i++)for(let j=0;j<4;j++){
   if(!(i<7||i>35)||!((i+j)%2))continue;
   c.fillStyle='#fff6dc';c.fillRect(48*i,48*j,48,48);
  }
  c.textAlign='center';c.fillStyle='#ffcb20';c.font='900 143px Heavy, Microsoft YaHei';c.fillText(active.city.name+' · '+active.city.title,w/2,143,902);
  c.fillStyle='#ff5d30';for(const x of [413,1509])for(let i=0;i<3;i++)c.fillRect(x+i*46,38,26,114);
 });
 board(g,banner,0,6.45,.59,17.9,1.7);board(g,banner,0,6.45,-.59,17.9,1.7,PI);
}
const triangles=[];
function pennants(city,d){
 const g=along(city,new T.Group(),d);
 const col=[0xfd4237,0xffca28,0x1cbdb8,0xfffaf0,0x147cd9];
 for(let s of [-1,1])box(g,s*9,4.6,0,.09,9.2,.09,0x334552);
 for(let j=0;j<32;j++){
  let x=j*18/32-9,h=7+.026*x*x,k=7+.026*(x+.5625)**2;
  beam(g,[x,h,0],[x+.5625,k,0],.024,0x484b52);
  if(!triangles[j]){
   const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute([x,h,0,x+.47,k,0,x+.34,h-.74,.15],3));
   shape.computeVertexNormals();triangles[j]=shape;
  }
  const shape=triangles[j],m=mat(col[j%5]);m.side=T.DoubleSide;
  g.add(new T.Mesh(shape,m));
 }
}
function backdrop(scene,city,r,reserved){
 const {id,theme}=active.city,coast=hasWater(),urban=theme==='river'||theme==='mountain'||theme==='metro';
 const ice=id==='hrb',sy=id==='sy';
 const walls=Array.from({length:5},(_,i)=>facade(i));
 for(let i=0;i<(urban?345:ice?138:56);i++){
  let x=r()*585-445,z=r()*700-350;
  if(coast&&x>8)continue;
  if(reserved.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius))continue;
  let min=1e6;
  for(let d=0;d<L;d+=12){
   let f=frame(d);min=Math.min(min,Math.hypot(f.x-x,f.z-z));
  }
  if(min<42||Math.hypot(x+36,z+86)<44)continue;
  const b=8+r()*15,h=urban?15+(r()**2)*92:9+r()*23;
  if(Math.hypot(x+260,z-42)<28)continue;
  box(city,x,h/2-1,z,b,h,b,walls[i%5]);
  box(city,x,h-.76,z,b+.38,.68,b+.38,0xb7c1c7);box(city,x,h+.63,z,b*.61,2.2,b*.69,0x8f9fad);
  if(i%4===0)box(city,x,h+4,z,.36,8,.36,0x666871);
 }
 // Across the river, paired steel trusses and a passenger ferry.
 const water=painted(1024,1024,(c,w,h)=>{
  c.fillStyle=sy?'#00b4bb':id==='hz'?'#4d9586':'#46a4b6';c.fillRect(0,0,w,h);
  for(let i=0;i<5100;i++){
   c.fillStyle=r()>.41?'#effaff53':'#195b821a';
   c.fillRect(r()*w,r()*h,4+r()*15,1+r()*2);
  }
 });
 water.wrapS=water.wrapT=T.RepeatWrapping;water.repeat.set(5,21);
 const river=new T.Mesh(new T.PlaneGeometry(300,1100),new T.MeshStandardMaterial({map:water,roughness:.34,metalness:.15}));
 add(scene,river,164,-1.23,0).rotation.x=-PI/2;river.visible=coast;
 const lawn=new T.Mesh(new T.PlaneGeometry(1100,1240),mat(ice?0xf5fcff:sy?0xf0c480:theme==='old'?0xb6a672:0x82a956));lawn.receiveShadow=true;
 add(scene,lawn,coast?(sy?-510:-535): -160,-.16,0).rotation.x=-PI/2;
 if(theme!=='metro'&&id!=='wh'){
  const peak=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<52;i++){
   const a=i/52*2*PI,x=-166+Math.cos(a)*375,z=Math.sin(a)*462;
   if(coast&&x>5&&id!=='hz')continue;
   const tint=ice?[0xcae2f5,0xaac2dc]:[0x518b78,0x4a7166,0x648f74];
   const mountain=add(city,new T.Mesh(peak,mat(tint[i%tint.length])),x,-34,z,a);
   mountain.scale.set(58+r()*48,(55+r()*70)*(id==='cq'?1.52:1),65+r()*34);
  }
 }
 if(!coast||id==='hz'||sy)return;
 box(city,219,-2.45,0,132,4.4,875,0x88a378);
 const skyline=rng(326+active.city.index*534);
 for(let j=0;j<80;j++){
  let h=12+skyline()**2*86,w=9+skyline()*10;
  box(city,173+skyline()*54,h/2-1,-340+skyline()*680,w,h,w,walls[j%5]);
 }
 for(let z of [Math.min(-248,active.minZ-34),Math.max(236,active.maxZ+34)]){
  const g=add(city,new T.Group(),0,0,z);
  box(g,90,10,0,240,2,10,0x607c88);
  for(let i=0;i<6;i++){
   let a=i*40-30;box(g,a,3,0,4.8,13,13,0xbbb5a7);
   for(let side of [-4,4]){
    box(g,a+20,16,side,40,.6,.5,0x486d83);
    for(let j=0;j<8;j++)beam(g,[a+j*5,j%2?16:11,side],[a+j*5+5,j%2?11:16,side],.43,0x486d83);
   }
  }
 }
 for(let j=0;j<4;j++){
  const g=add(city,new T.Group(),40+r()*35,-1.2,-166+j*101,.34);
  box(g,0,.5,0,6,1.6,25,0x13436b);box(g,0,1.35,0,6.2,.25,25,0xd6432b);
  for(let i=0;i<2;i++){
   box(g,0,2.45+i*2,0,4.9,2,18-i*3,0xf9f8eb);box(g,0,2.65+i*2,0,5.04,1,17-i*3,0x205378);
   box(g,0,3.5+i*2,0,6,.24,19-i*2,0xfefbe8);
  }
  box(g,0,6.2,3,2,1.5,2,0xe44e32);
  for(const s of [-1,1]){
   for(let t=-10;t<=10;t+=2)box(g,2.91*s,1.93,t,.06,1,.072,0xf5faf6);
   box(g,2.91*s,2.31,0,.07,.08,21,0xe3eae8);
   for(let t=-8;t<=8;t+=1.35)box(g,2.54*s,2.65,t,.05,1.02,.16,0xfcfbe8);
   for(let t=-6;t<=6;t+=1.35)box(g,2.54*s,4.65,t,.05,1.02,.16,0xfcfbe8);
  }
  box(g,0,6.6,-4,.12,3.2,.12,0x465562);box(g,.16,7.78,-3.32,.1,.69,1.36,0xff381b);
 }
}
function hasWater(){return ['wh','sh','cq','gz','hz','sy'].includes(active.city.id)}
function installLandmarks(city,near){
 const zones=[];
 const rootFor=(g,f,s,dist)=>{
   const spot=along(city,new T.Group(),f*L,s*dist,0,-s*PI/2);
   spot.add(g);return spot;
 };
 const api={
  landmark(g,f,s,dist,width){
   const spot=rootFor(g,f,s,dist),p=spot.position;
   const bounds=new T.Box3().setFromObject(g),size=bounds.getSize(new T.Vector3());
   zones.push({s,d:f*L,x:p.x,z:p.z,radius:Math.min(75,Math.max(31,width*.59)),width});
   const depth=Math.min((dist-10)*2,Math.max(8,Math.max(size.x,size.z)*.82));
   const base=active.city.id==='hrb'?0xc9e5f4:active.city.id==='sy'?0xffdf92:0xb9b2a2;
   box(spot,0,-p.y/2-1.0,0,width,p.y+2.10,depth,base);
  },
  prop(g,f,s,dist){rootFor(g,f,s,dist)}
 };
 const id=active.city.id;
 if(id==='wh'){
  add(city,customs(),-35,.1,-86,PI/2);
  add(city,waterTower(),-260,.1,42,PI/2);
  box(city,-34,-.32,-86,40,.84,52,0xc1b9ac);
 }else if(['bj','sh','xa','hrb','hz'].includes(id))north(id,api);else south(id,api);
 return zones;
}
export function buildWorld(scene,dir){
 const root=new T.Group(),city=new T.Group(),near=new T.Group();
 const region=active.city,id=region.id;
 scene.add(root);const r=rng(619+region.index*219),kit=createStreetKit(region);
 road(root,city,dir);finishGate(city,dir);
 const reserved=installLandmarks(city,near);
 backdrop(root,city,r,reserved);
 for(const f of [.043,.078,.183,.342,.43,.45,.47,.492,.57,.704,.756,.915,.968])pennants(city,f*L);
 const contact=shadowSprite();contact.opacity=.48;
 function soft(d,x,w,l){
  let m=along(city,new T.Mesh(plane,contact),d,x,.215);
  m.scale.set(w,l,1);m.rotation.order='YXZ';m.rotation.x=-PI*.5;
 }
 for(let side of [-1,1]){
  const rot=-side*PI/2;
  for(let d=0,j=0;d<L-4;d+=10.45,j++){
   const p=frame(d,side*14.15),f=d/L;
   const river=side===1&&hasWater()&&(f<.155||f>.888);
   const landmark=reserved.some(z=>side===z.s&&Math.abs(distance(z.d,d))<z.width/2+8);
   const clock=id==='wh'&&Math.abs(p.x+35)<27&&Math.abs(p.z+86)<30;
   const tower=id==='wh'&&Math.abs(p.x+260)<23&&Math.abs(p.z-42)<22;
   const plaza=clock||tower||river||landmark||p.y>.3;
   if(!plaza&&j%19!==18){
    const shop=along(near,kit.shop(j+(side===1?7:0)),d,side*14.22,.17,rot);
    shop.scale.x=clamp(1-side*p.curve*14,.79,1.33);
    soft(d,side*14.14,5,16);
   }
   if(!landmark&&p.y<.1&&((f>.365&&f<.541)||(!river&&j%4===2)||j===2)){
    along(near,kit.stall(j+(side===1?2:0)),d,side*9.77,.18,rot);
    soft(d,side*10.81,4.3,6.3);
   }else if(!landmark&&id!=='sy'&&!clock&&(j%3!==1||plaza)&&!(river&&j%3===2)){
    const tree=along(near,kit.tree(j%4),d,side*(river?12.4:10.7),.18,rot+.47*j);
    tree.scale.setScalar(.79+r()*.48);
    if(p.y<.08)soft(d,side*(river?12.4:10.7),3.25,3.25);
   }
   if(p.y>.3&&!landmark){
    const shrubs=along(city,new T.Group(),d,side*12.7);
    box(shrubs,0,.48,0,2.2,.6,10.6,0xc5b9a4);
    box(shrubs,0,1.0,0,2,.55,10.6,0x4d9443);
    const land=frame(d,side*25);
    if(land.x<-12&&id!=='sy')add(near,kit.tree(j+2),land.x,-.15,land.z,j).scale.setScalar(1.4);
   }
   if(p.y<.05&&(j%5===1||j%7===0||f<.04||(f>.38&&f<.55&&j%2===0)||f>.974)){
    const at=d+4.6;
    if(Math.abs((at-11)-Math.round((at-11)/26.1)*26.1)>1.85){
     along(near,crowd(j+side),at,side*9.12,.19,rot);
     soft(at,side*9.12,2.53,4.7);
    }
   }
  }
  for(let d=11,j=0;d<L;d+=26.1,j++){
   along(near,kit.lamp(j),d,side*8.67,.18,rot);
  }
 }
 if(hasWater()&&id!=='sy')for(let i=-3;i<=54;i++){
  const z=-192+5.2*i;
  box(city,14,.78,z,.24,1.26,.24,0xc7cac2);
  for(let h of [.61,1.25])box(city,14,h,z+2.6,.12,.15,5.21,0x415b66);
 }
 for(const [i,s] of [.105,.28,.489,.655,.89].entries()){
  const t=region.roads[(i+(dir===1?1:4))%5];
  const g=along(city,new T.Group(),s*L,0,0,dir===1?0:PI);
  box(g,8.42,3.72,0,.19,7.46,.19,0x6d7b85);box(g,5.96,7.1,0,5,.15,.15,0x6d7b85);
  board(g,label('↑  '+t),5.67,6.51,.19,4.97,1.28);
 }
 bake(city,root);const chunks=bake(near,root,true);
 return {root,dispose(){
  root.removeFromParent();
  const geo=new Set(),mats=new Set();
  root.traverse(m=>{if(m.isMesh){geo.add(m.geometry);mats.add(m.material);if(m.isInstancedMesh)m.dispose()}});
  geo.forEach(g=>g.dispose());mats.forEach(m=>{if(![...roads.values()].includes(m)){m.map?.dispose();m.dispose()}});
 },update(pos){
  for(const c of chunks)c.g.visible=(c.x-pos.x)**2+(c.z-pos.z)**2<196**2;
 }};
}
