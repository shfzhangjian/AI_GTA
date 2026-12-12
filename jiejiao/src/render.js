import * as T from 'three';
import {skin} from './roadProps.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {fleet as cars} from './race.js';
import {frame,features,clamp,distance,active,activate} from './track.js';
import {buildWorld} from './world.js';
import {painted,shadowSprite,lighting} from './art.js';
import {modelBytes} from 'vehicles';

const PI=Math.PI, TAU=PI*2;
const V=T.Vector3;
const melonSkin=()=>painted(512,256,(c,w,h)=>{
 c.fillStyle='#64b52a';c.fillRect(0,0,w,h);c.fillStyle='#187441';
 for(let j=0;j<12;j++){
  c.beginPath();
  for(let iy=0;iy<=h;iy+=3)c.lineTo((j+.5)*w/12-(8+3*Math.sin(iy*.16+j)+Math.sin(iy*.33)),iy);
  for(let iy=h;iy>=0;iy-=3)c.lineTo((j+.5)*w/12+(7+4*Math.sin(iy*.21-j)),iy);
  c.closePath();c.fill();
 }
});
const flat=new T.PlaneGeometry();
const block=new T.BoxGeometry();
const colors={bj:0xef2726,sh:0xff2b9c,cq:0xcc4821,cd:0x87b728,gz:0xffdea3,hrb:0xecfbff,xa:0xe22716,hz:0x8aca53,sy:0xa46828};
const mat=c=>new T.MeshStandardMaterial({color:c});
function mesh(root,geo,m,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);root.add(obj);return obj;
}
function place(obj,p,h=0){obj.position.set(p.x,p.y+h,p.z);obj.rotation.set(p.grade,p.yaw,0,'YXZ')}
function ground(root,m,w,d){
 let s=mesh(root,flat,m,0,.045,0);s.scale.set(w,d,1);s.rotation.x=-PI/2;return s;
}
function boxTexture(gold=false){
 const tex=painted(256,256,(c,w,h)=>{
  let bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,gold?'#fff26c':'#4dffff');bg.addColorStop(.5,gold?'#ffbc20':'#138ee9');bg.addColorStop(1,gold?'#fa4520':'#1744c1');
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#f4ffff';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);
  c.font='900 212px Arial';c.lineWidth=20;c.lineJoin='round';c.textAlign='center';c.strokeStyle='#142d5b';c.strokeText('?',w/2,207);
  c.fillStyle=gold?'#fffbe4':'#ffe134';c.fillText('?',w/2,207);
 });
 return new T.MeshBasicMaterial({map:tex});
}
function padMap(jump){
 const map=painted(256,384,(c,w,h)=>{
  c.fillStyle=jump?'#f44d1f':'#007ecb';c.fillRect(0,0,w,h);
  c.strokeStyle=jump?'#ffd735':'#52feff';c.lineWidth=14;c.strokeRect(0,0,w,h);
  for(let i=0;i<3;i++){
   const y=100+i*106;c.strokeStyle=i===0?'#fffadd':jump?'#ffdf4c':'#66fffd';
   c.lineWidth=45;c.beginPath();c.moveTo(19,y);c.lineTo(128,y-56);c.lineTo(w-19,y);c.stroke();
  }
 });
 return new T.MeshBasicMaterial({map});
}
function modelParts(){
 const root=new T.Group(),green=mat(0x268734),melon=mat(0xff5346),white=mat(0xfff6ce);
 for(const [i,m] of [green,white,melon].entries()){
  const part=mesh(root,new T.CylinderGeometry(.5-i*.059,.5-i*.059,.33,20,1,false,PI/2,PI),m,0,.35+i*.037,0);
  part.rotation.z=PI*.5;
 }
 root.rotation.x=.87;
 const shoe=new T.Group(),red=mat(0xfc3d26);
 mesh(shoe,new RoundedBoxGeometry(.64,.21,1.35,3,.1),red);
 mesh(shoe,new RoundedBoxGeometry(.65,.37,.51,3,.12),red,0,.2,-.19);
 mesh(shoe,block,white,0,.39,-.19).scale.set(.43,.01,.09);
 const bag=new T.Group();
 mesh(bag,new RoundedBoxGeometry(.72,.94,.6,2,.2),white);
 mesh(bag,block,red,0,.44,0).scale.set(.51,.15,.41);
 return {rind:root,shoe,flour:bag};
}
function pool(arr,index,make,root){
 if(!arr[index]){arr[index]=make();root.add(arr[index])}
 return arr[index];
}
export class View {
 constructor(canvas){
  const ren=this.ren=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  ren.outputColorSpace=T.SRGBColorSpace;
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(52,1,.12,620);
  this.light=lighting(this.scene,ren);this.shadow=shadowSprite();
  this.models=[];this.drivers=[];this.static=null;
  this.t=0;this.selectTime=0;this.orbit=0;this.reduced=false;this.shake=0;
  this.garage=new T.Group();this.scene.add(this.garage);
  this.play=new T.Group();this.scene.add(this.play);
  this.parts=modelParts();this.traps=[];this.shots={shoe:[],flour:[],gz:[],sy:[]};
  this.melons=[];this.melonGeo=new T.SphereGeometry(.94,28,20);
  this.melonMat=new T.MeshStandardMaterial({map:melonSkin(),roughness:.33});
  this.flash=painted(128,128,(c)=>{
   const grad=c.createRadialGradient(64,64,1,64,64,63);
   grad.addColorStop(0,'white');grad.addColorStop(.26,'#ffffffdd');grad.addColorStop(.48,'#ffffff5e');grad.addColorStop(1,'#ffffff00');
   c.fillStyle=grad;c.fillRect(0,0,128,128);
  });
  this.flakes=new T.InstancedMesh(block,new T.MeshBasicMaterial(),200);
  this.flakes.frustumCulled=false;this.flakes.count=0;this.play.add(this.flakes);this.particles=[];
  this.ripples=[];this.camX=0;this.zoom=0;
 }
 async init(){
  const loader=new GLTFLoader();
  await Promise.all(cars.map(async(c,i)=>{
   const data=Uint8Array.from(atob(modelBytes[c.id]||modelBytes[c.engine]),s=>s.charCodeAt(0));
   const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
   const glb=await loader.parseAsync(await new Response(stream).arrayBuffer(),'');
   const car=glb.scene;
   car.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
   this.models[i]=car;
   const size=new T.Box3().setFromObject(car).getSize(new V());c.height=size.y;c.span=size.x;c.depth=size.z;
  }));
  this.thumbs=this.thumbnails();
  this.resize();
  this.static=buildWorld(this.scene,1);this.dir=1;
  this.park=this.models.map((m,i)=>{
   let g=new T.Group();g.add(m.clone());this.garage.add(g);
   ground(g,this.shadow,cars[i].width*1.94,cars[i].len*1.4);
   return g;
  });
  this.buildEffects();this.localEffects();
 }
 thumbnails(){
  const sc=new T.Scene(),r=this.ren;
  sc.environment=this.scene.environment;sc.environmentIntensity=.76;
  sc.add(new T.HemisphereLight(0xe9f5ff,0xffe7cb,1.52));
  const key=new T.DirectionalLight(0xfff1d6,2.15);
  key.position.set(-4,6,-4);sc.add(key);
  let cam=new T.OrthographicCamera(-1,1,.52,-.52,.01,60);
  r.setSize(324,168,false);r.setClearColor(0x000000,0);
  return this.models.map(m=>{
   sc.add(m);const bounds=new T.Box3().setFromObject(m),center=bounds.getCenter(new V());
   cam.position.copy(center).add(new V(-7,3.5,-4.5));cam.lookAt(center);
   cam.updateMatrixWorld(true);
   let b=new T.Box3();m.traverse(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position,v=new V();
    for(let i=0;i<a.count;i++)b.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse));
   });
   let size=b.getSize(new V()),ctr=b.getCenter(new V());
   cam.zoom=Math.min(1.92/size.x,1/size.y);
   cam.left=-1+ctr.x;cam.right=1+ctr.x;cam.top=.52+ctr.y;cam.bottom=-.52+ctr.y;cam.updateProjectionMatrix();
   r.render(sc,cam);sc.remove(m);return r.domElement.toDataURL();
  })
 }
 resize(){
  let w=innerWidth,h=innerHeight;
  this.ren.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2550000/(w*h))));
  this.ren.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
 }
 switchCity(id){
  if(active.city.id===id)return;
  this.static.dispose();this.alt?.dispose();this.alt=null;
  this.pathItems.removeFromParent();
  const resources=new Set();
  this.pathItems.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material);if(o.material.map)resources.add(o.material.map)}});
  for(const x of resources)x.dispose();
  activate(id);
  this.static=buildWorld(this.scene,1);this.dir=1;
  this.buildEffects();
  this.melonMat.map=id==='wh'?this.originalSkin:skin(id);this.melonMat.color.set(0xffffff);
  this.melonMat.emissive.set(id==='sh'?0x4e1133:0x000000);
  this.melonMat.needsUpdate=true;
  if(this.weather){
   this.scene.remove(this.weather);this.weather.material.dispose();this.weather.geometry.dispose();this.weather=null;
  }
  if(['hrb','hz','bj','cd'].includes(id)){
   const n=id==='hrb'?1500:275;
   const pos=Float32Array.from({length:n*3},()=>Math.random()*48-24);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
   this.weather=new T.Points(geo,new T.PointsMaterial({color:({hrb:0xfaffff,hz:0xffc1dc,bj:0xffb515,cd:0xbade64})[id],size:id==='hrb'?.095:.12,opacity:.9,transparent:true,depthWrite:false}));
   this.scene.add(this.weather);
  }
 }
 localEffects(){
  this.originalSkin=this.melonMat.map;
  this.parts.gz=new T.Group();this.parts.sy=new T.Group();this.icePatches=[];
  const bun=mesh(this.parts.gz,new T.SphereGeometry(.49,16,12),mat(0xffefcd));
  bun.scale.y=.8;
  for(let i=0;i<7;i++){
   const a=i/7*TAU;mesh(this.parts.gz,new T.SphereGeometry(.1,7,5),bun.material,.12*Math.sin(a),.36,.12*Math.cos(a));
  }
  const coconut=mesh(this.parts.sy,new T.SphereGeometry(.68,18,14),mat(0x844822));
  for(let i=-1;i<2;i++)mesh(this.parts.sy,new T.SphereGeometry(.094,9,7),mat(0x2c180d),i*.19,i===0?.16:0,.636);
  this.parts.ice=new T.Group();
  ground(this.parts.ice,new T.MeshStandardMaterial({color:0x73e9ff,emissive:0x159ac1,transparent:true,opacity:.76}),3.65,4.76);
  this.kite=new T.Group();
  for(const s of [-1,1]){
   const wing=mesh(this.kite,new T.ConeGeometry(.78,2.5,4),mat(s<0?0xea3531:0xffb321),s*.84,0,0);
   wing.rotation.z=s*1.28;wing.scale.z=.31;
   const rope=mesh(this.kite,block,mat(0xffeec0),s*.49,-.69,0);
   rope.scale.set(.028,2,.03);rope.rotation.z=-s*.48;
  }
 }
 atmosphere(p,dt){
  if(!this.weather)return;
  this.weather.position.set(p.x,11,p.z);
  if(!this.reduced){
   const attr=this.weather.geometry.attributes.position;
   for(let i=0;i<attr.count;i++){
    const y=attr.getY(i)-dt*(active.city.id==='hrb'?4:1.6);
    attr.setY(i,y< -12?24:y);
   }
   attr.needsUpdate=true;this.weather.rotation.y=this.t*.061;
  }
 }
 buildEffects(){
  this.pathItems=new T.Group();this.play.add(this.pathItems);
  this.crates=[];this.roads=[];
  const matBox=boxTexture(),goldBox=boxTexture(true),geo=new RoundedBoxGeometry(1.22,1.22,1.22,2,.105);
  const amber=padMap(true),blue=padMap(false);
  for(const slot of features.filter(f=>f.kind==='box')){
   const g=new T.Group(),model=mesh(g,geo,slot.local?goldBox:matBox,0,1.16,0);
   const e=mesh(g,new T.RingGeometry(.74,.83,28),new T.MeshBasicMaterial({color:slot.local?0xffd522:0x60ffff,side:T.DoubleSide}),0,.07,0);
   e.rotation.x=-PI*.5;model.castShadow=true;
   this.pathItems.add(g);this.crates.push({g,model});
  }
  const buf=new T.BoxGeometry(4.55,.48,5.8),dark=mat(0x444961);
  for(const feature of features.filter(f=>f.kind!=='box')){
   const g=new T.Group(),up=feature.kind==='ramp';
   const surface=mesh(g,flat,up?amber:blue,0,up?.38:.039,2.85);
   surface.rotation.x=-PI/2+(up?.118:0);surface.scale.set(4.5,5.8,1);
   if(up)mesh(g,buf,dark,0,.11,2.85).rotation.x=.118;
   this.pathItems.add(g);this.roads.push(g);
  }
 }
 ready(game){
  if(this.dir!==game.dir){
   if(!this.alt){this.alt=buildWorld(this.scene,-1)}
   this.dir=game.dir;
  }
  this.race=game;
  this.shake=0;this.particles.length=0;this.camX=game.p.x;this.zoom=0;this.trail=0;
  this.drivers.forEach(d=>{
   this.play.remove(d.g);d.bubble.geometry.dispose();d.bubble.material.dispose();
   d.flame.children.forEach(f=>{f.geometry.dispose();f.material.dispose()});
   d.lights.forEach(f=>f.material.dispose());
  });
  this.drivers=game.entries.map(r=>{
   const g=new T.Group(),body=this.models[r.car.i].clone();
   g.add(body);const wheels=[];body.traverse(o=>{if(o.name.startsWith('Wheel'))wheels.push(o)});
   const shadow=ground(g,this.shadow,r.car.width*1.92,r.car.len*1.4);
   let bubble=mesh(g,new T.SphereGeometry(1,24,16),new T.MeshPhongMaterial({color:0x00d9ff,emissive:0x007dcb,transparent:true,opacity:.29,depthWrite:false,shininess:80}),0,1,0);
   bubble.scale.set(r.car.width*.81,1.67,r.car.len*.62);
   const flame=new T.Group();body.add(flame);
   for(const s of [-1,1]){
    for(let j=0;j<2;j++){
     const f=mesh(flame,new T.ConeGeometry(j?.108:.17,j?1:1.65,8),new T.MeshBasicMaterial({color:j?0xfffed1:0x35dbff}),
     r.car.width*.33*s,.33,r.car.len*.476+(j?.45:.72));f.rotation.x=PI/2;
    }
   }
   this.play.add(g);
   const lights=[],ambulance=r.car.id==='medic';
   if(ambulance||r.car.id==='tow')for(const s of [-1,1])for(const z of ambulance?[-.95,1.93]:[-1.55]){
    const lamp=new T.Sprite(new T.SpriteMaterial({map:this.flash,color:ambulance?0x48acff:0xff9b21,blending:T.AdditiveBlending,depthWrite:false}));
    lamp.position.set(s*.44,ambulance?2.51:2.36,z);lamp.scale.set(.9,.6,1);body.add(lamp);lights.push(lamp);
   }
   const kite=this.kite.clone();g.add(kite);
   return {g,body,wheels,shadow,bubble,flame,lights,kite};
  });
  let n=0,k=0;
  for(const f of game.slots){
   let obj;
   if(f.kind==='box'){const b=this.crates[n++];b.slot=f;obj=b.g}
   else obj=this.roads[k++];
   place(obj,frame(f.d,f.x,game.dir));
  }
  for(const e of this.ripples)e.life=0;
 }
 show(i){
  this.sel=i;this.orbit=0;this.selectTime=0;
  this.garage.visible=this.static.root.visible=true;if(this.alt)this.alt.root.visible=false;
  this.play.visible=false;this.park.forEach((p,j)=>p.visible=i===j);
 }
 showroom(dt){
  this.t+=dt;this.selectTime+=dt;
  const g=this.park[this.sel],c=cars[this.sel],cam=this.cam;
  let ratio=innerWidth/innerHeight,portrait=ratio<.94;
  const angle=active.city.id==='wh'?.207:-.25;
  g.rotation.y=2.18+angle+this.orbit+(this.reduced?0:.044*Math.sin(this.t*.66));
  g.position.set(.88,0,-22);
  let dist=(c.len*.88+c.width*.47)/(portrait?.8:.505)/ratio/2/Math.tan(.314);
  dist=Math.max(dist,(c.id==='trike'?6.5:5.5)*(portrait?1.25:1),c.height*(portrait?4.45:3.05));
  if(!this.reduced)dist*=1+.094*Math.exp(-this.selectTime*7);
  const focus=c.local?c.height*.46:[.86,.72,.67,1.16,1.01,.94][this.sel];
  const tilt=.168;
  cam.position.copy(g.position).add(new V(Math.sin(angle)*dist,focus+tilt*dist,Math.cos(angle)*dist));
  cam.lookAt(g.position.x,focus,g.position.z);cam.fov=36;
  cam.setViewOffset(innerWidth,innerHeight,innerWidth*(portrait?0:-.175),innerHeight*(portrait?.143:.037),innerWidth,innerHeight);
  cam.updateProjectionMatrix();this.light.follow(g.position);
  this.static.update(g.position);this.atmosphere(g.position,dt);
  this.ren.render(this.scene,cam);
 }
 spark(pos,n,colors,blast=1){
  for(let j=0;j<n;j++){
   const rand=()=>Math.random()-.5;
   this.particles.push({p:new V(pos.x+rand()*1.3,pos.y+.52,pos.z+rand()*1.8),
    v:new V(rand()*7*blast,Math.random()*5*blast,rand()*7*blast),life:.3+Math.random()*.4,
    c:new T.Color(colors[j%colors.length]),size:.05+Math.random()*.13});
  }
 }
 feedback(e){
  if(!this.drivers.length)return;
  const pos=this.drivers[e.r.i].g.position;
  if(e.r.player&&['bump','hit','land'].includes(e.type))this.shake=Math.min(1,this.shake+(e.type==='hit'?.92:.52));
  if(['bump','skid','land'].includes(e.type))this.spark(pos,9,[0xffffd5,0xffbf53,0xe0dfd6]);
  if(['jump','boost','pickup'].includes(e.type))this.spark(pos,18,[0xffe538,0x2cffff,0xff8255]);
  if(e.type==='hit')this.spark(pos,30,[0xffee37,0xff8130,0xf24948],1.5);
  if(e.type==='pulp'||e.type==='power')this.spark(pos,43,[active.city.color,0xffe366,0xffffff,colors[active.city.id]||0x44c320],1.55);
  if(e.wave){
   let wave=this.ripples.find(r=>r.life<=0);
   if(!wave){
    const ring=mesh(this.play,new T.RingGeometry(.94,1,60),new T.MeshBasicMaterial({color:0xf872c1,transparent:true,depthWrite:false,side:T.DoubleSide}));
    ring.rotation.x=-PI/2;wave={ring};this.ripples.push(wave);
   }
   wave.ring.material.color.set(e.type==='beat'?active.city.color:0xf872c1);wave.ring.position.copy(pos);wave.ring.position.y+=.62;wave.life=.54;
  }
 }
 effects(dt){
  for(const w of this.ripples){
   w.life-=dt;w.ring.visible=w.life>0;
   if(w.life>0){w.ring.scale.setScalar(1+(.54-w.life)*41);w.ring.material.opacity=w.life*1.6}
  }
  this.particles=this.particles.filter(o=>o.life>0).slice(-200);
  const obj=new T.Object3D();
  this.flakes.count=this.particles.length;
  this.particles.forEach((o,i)=>{
   o.life-=dt;o.p.addScaledVector(o.v,dt);o.v.y-=dt*10;
   obj.position.copy(o.p);obj.rotation.set(o.life*9,i+o.life*7,o.life*12);
   let s=o.size*clamp(o.life*5,0,1);obj.scale.set(s,s*.55,s*1.7);obj.updateMatrix();
   this.flakes.setMatrixAt(i,obj.matrix);this.flakes.setColorAt(i,o.c);
  });
  this.flakes.instanceMatrix.needsUpdate=true;
  if(this.flakes.instanceColor)this.flakes.instanceColor.needsUpdate=true;
 }
 draw(game,dt,mode,lookBack=false){
  this.garage.visible=false;this.play.visible=true;
  this.static.root.visible=game.dir===1;if(this.alt)this.alt.root.visible=game.dir===-1;
  this.t+=dt;this.trail+=dt;
  const p=game.p,dir=game.dir;
  for(let i=0;i<game.entries.length;i++){
   const r=game.entries[i],{g,body,shadow,wheels,bubble,flame,lights}=this.drivers[i];
   const gap=distance(r.d,p.d)*(lookBack?-1:1);
   g.visible=(!r.finish||!i)&&gap<156&&gap>-10&&!(gap< -3.2&&Math.abs(r.x-p.x)<1.85);
   if(!g.visible)continue;
   const f=frame(r.d,r.x,dir);place(g,f,.036);
   const kite=this.drivers[i].kite;kite.visible=r.glide>0;kite.position.y=r.car.height+r.y+1.22;kite.rotation.z=Math.sin(this.t*4)*.15;
   body.position.y=r.y+Math.sin(this.t*23+r.i)*r.v*.00034;
   body.rotation.set(r.y>0?r.vy*.021:0,-r.angle+(r.stun>0?TAU*(r.stun/r.spin):0),r.steer*(r.drift?.079:.036),'YXZ');
   for(const w of wheels){w.rotation.x-=r.v*dt/Math.max(.16,w.position.y);if(w.position.z<-.4)w.rotation.y=-r.steer*.23}
   shadow.scale.set(r.car.width*(1.9+r.y*.24),r.car.len*(1.39+r.y*.08));
   bubble.visible=r.shield>0||r.rush>0;bubble.position.y=1+r.y;
   flame.visible=r.boost>0;flame.scale.z=1+.055*Math.sin(this.t*51);
   for(const l of lights)l.material.opacity=this.reduced?.5:.63+.37*Math.sin(this.t*12+Math.sign(l.position.x)*1.57);
   if(r.drift&&this.trail>.024)this.spark(g.position,4,r.charge>1.29?[0xff7321,0xffdf29]:r.charge>.57?[0x4affff,0xffffff]:[0xc4c4c1],.5);
  }
  if(this.trail>.024)this.trail=0;
  for(let i=0;i<this.crates.length;i++){
   const b=this.crates[i],s=b.slot;
   b.g.visible=s.cool<=0&&Math.abs(distance(s.d,p.d))<135;
   b.model.position.y=1.17+.16*Math.sin(this.t*3+i);
   b.model.rotation.set(.11,this.t*1.56+i*.8,.12);
  }
  for(const list of [this.traps,this.icePatches,...Object.values(this.shots)])for(const o of list)if(o)o.visible=false;
  const nums={shoe:0,flour:0,gz:0,sy:0};
  let iceIndex=0,rindIndex=0;
  game.traps.forEach((b,i)=>{
   let o=pool(b.ice?this.icePatches:this.traps,b.ice?iceIndex++:rindIndex++,()=>(b.ice?this.parts.ice:this.parts.rind).clone(),this.play);o.visible=true;
   place(o,frame(b.d,b.x,dir),.08);if(!b.ice)o.rotation.y+=i*1.4;
  });
  for(const b of game.shots){
   let o=pool(this.shots[b.kind],nums[b.kind]++,()=>this.parts[b.kind].clone(),this.play);o.visible=true;
   place(o,frame(b.d,b.x,dir),1.25+.3*Math.sin(this.t*11));o.rotation.x+=this.t*14;
  }
  game.melons.forEach((m,i)=>{
   const o=pool(this.melons,i,()=>{
    const root=new T.Group(),fruit=mesh(root,this.melonGeo,this.melonMat,0,1,0);
    fruit.castShadow=fruit.receiveShadow=true;
    ground(root,this.shadow,2.6,2.2);return root;
   },this.play);
   o.visible=m.cool===0&&Math.abs(distance(m.d,p.d))<105;
   if(!o.visible)return;
   place(o,frame(m.d,m.x,dir));
   o.children[0].position.y=1+.27*Math.abs(Math.sin(game.time*5));
   o.children[0].rotation.set(PI/2,0,-m.x/.94,'ZXY');
  });
  this.effects(dt);
  const base=frame(p.d,p.x,dir),cam=this.cam;
  const world=dir===1?this.static:this.alt;
  world.update(base);this.atmosphere(base,dt);
  this.light.follow(frame(p.d+10,p.x,dir),dir,dir===-1);
  this.camX+=(p.x-this.camX)*(1-Math.exp(-dt*10));
  this.shake=Math.max(0,this.shake-dt*2.5);
  const sh=this.reduced?0:this.shake**2;
  let ratio=innerWidth/innerHeight;
  let back=6.5+p.car.len*.49+Math.max(0,1.26-ratio)*4.3;
  const sign=lookBack?-1:1;
  let view=frame(p.d-sign*back,this.camX,dir);
  const tall=p.car.height>2.1;
  const h=(tall?Math.max(4.28,p.car.height+2.03):3.7)+p.y*.56;
  cam.position.set(view.x+sh*.12*Math.cos(this.t*88),view.y+h+sh*.13*Math.sin(this.t*93),view.z);
  let lead=frame(p.d+sign*(lookBack?5:9),p.x*.85,dir);
  let ty=lead.y+(tall?1.28:.98)+p.y*.47;
  cam.lookAt(lead.x,ty,lead.z);
  cam.rotateZ(this.reduced?0:-p.angle*.036);
  const target=54+(this.reduced?0:4*p.v/32+(p.boost?5.7:0));
  this.zoom+=((target-54)-this.zoom)*(1-Math.exp(-dt*6));
  cam.fov=54+this.zoom;cam.clearViewOffset();cam.updateProjectionMatrix();
  this.ren.render(this.scene,cam);
 }
}
