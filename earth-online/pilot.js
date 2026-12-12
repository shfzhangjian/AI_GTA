import {Director} from './direct-view.js';
import * as T from 'three';
import {FIELD,TYPES,FACTIONS,eyeHeight} from './simulation.js';
import {makeWake} from './ocean.js';
import {landscape} from './landscape.js';
import {makeUnit,flagPost,instruments} from './pieces.js';

const {clamp,lerp}=T.MathUtils;
const up=new T.Vector3(0,1,0);
const ground=new T.Plane(up,0);
const neutral='#ffeac0';
const interactionHeight={outpost:2.38,carrier:1.62,destroyer:1.45,cutter:1.28,ranger:.73,crawler:.87,wing:.33,reactor:1.58,hq:2.26,factory:1.43,relay:1.99};

function lights(scene,shadows){
  const sun=new T.DirectionalLight(0xffe2a8,2.42);
  scene.add(new T.HemisphereLight(0xe4f2ff,0xc8b69d,1.66),sun,sun.target);
  sun.position.set(4,7,2);
  if(shadows){
    sun.target.position.set(36,0,22);sun.position.set(64,43,-5);
    sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-46,right:46,top:39,bottom:-39,near:.2,far:125});
    sun.shadow.normalBias=.019;sun.shadow.bias=-.00012;
    sun.shadow.camera.updateProjectionMatrix();
  }
  return sun;
}
function disposeScenes(...roots){
  const resources=new Set();
  for(const root of roots)root.traverse(obj=>{
    if(obj.isInstancedMesh)resources.add(obj);
    if(obj.geometry)resources.add(obj.geometry);
    if(obj.shadow)resources.add(obj.shadow);
    if(obj.material){
      resources.add(obj.material);
      if(obj.material.map)resources.add(obj.material.map);
      if(obj.material.bumpMap)resources.add(obj.material.bumpMap);
      if(obj.material.uniforms?.cloud)resources.add(obj.material.uniforms.cloud.value);
    }
  });
  for(const resource of resources)resource.dispose();
}

export class FieldView {
  constructor(container,field,team,state){
    this.team=team;
    this.field=field;
    this.view=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:true});
    this.view.setPixelRatio(Math.min(1.45,devicePixelRatio));
    this.scene=new T.Scene();
    this.director=new Director(this);
    this.commands=new T.OrthographicCamera(-18,18,11,-11,.1,185);
    this.eye=new T.PerspectiveCamera(72,1,.026,165);
    this.camera=this.commands;
    this.aim=new T.Vector3();
    this.ray=new T.Raycaster();
    this.scratch=new T.Vector3();
    this.zoom=container.clientWidth<600?.82:1.03;
    if(field.site.naval)this.zoom*=.91;
    this.angle=.24;
    const mobile=container.clientWidth<600;
    this.cx=team===0?(mobile?11.9:17.9):(mobile?60:54.1);
    this.cz=team===0?23.44:21.5;
    this.units=new Map();
    this.wakes=new Map();this.wrecks=[];
    this.types=new Map();
    this.portraits={};
    this.renderIcons();
    this.view.shadowMap.enabled=true;
    this.view.shadowMap.type=T.PCFShadowMap;
    this.view.shadowMap.autoUpdate=false;
    this.sun=lights(this.scene,true);
    this.scenery=landscape(this.scene,field);
    this.scene.fog=new T.FogExp2(0xc2c8bc,.02);
    this.flags=state.points.map(p=>{
      const mesh=flagPost();
      mesh.position.set(p.x,.085+this.floor(p.x,p.y),p.y);
      this.scene.add(mesh);
      return mesh.getObjectByName('banner');
    });
    this.handScene=new T.Scene();
    this.handCamera=new T.PerspectiveCamera(69,1,.01,4);
    lights(this.handScene,false);
    this.hands=new Map();
    this.view.autoClear=false;
    this.container=container;
    container.replaceChildren(this.view.domElement);
    this.size();
    this.reposition();
    this.cycle=0;this.stepAmount=0;this.flash=0;this.scaleAim=0;
    this.frame=0;
  }
  template(type,team){
    const key=type+'-'+team;
    if(!this.types.has(key))this.types.set(key,makeUnit(type,team,this.field.site.naval));
    return this.types.get(key);
  }
  renderIcons(){
    const studio=new T.Scene();
    const camera=new T.OrthographicCamera(-1.65,1.65,1.1,-1.1,.1,32);
    lights(studio,false);
    const r=this.view;
    r.setSize(174,116,false);r.setClearColor(0,0);
    for(const type of Object.keys(TYPES)){
      const model=this.template(type,this.team);
      const middle={outpost:1.1,carrier:.67,destroyer:.61,cutter:.51,hq:.95,factory:.68,reactor:.78,relay:.94,ranger:.49,crawler:.39,wing:.04}[type];
      camera.position.set(2.3,type==='ranger'?1:3.1,4);
      camera.lookAt(0,middle,0);camera.zoom={outpost:.89,carrier:.68,destroyer:1.03,cutter:1.44,ranger:3.72,crawler:1.76,wing:1.61}[type]||1;
      camera.updateProjectionMatrix();studio.add(model);r.render(studio,camera);
      this.portraits[type]=r.domElement.toDataURL();
      studio.remove(model);
    }
  }
  dispose(){
    disposeScenes(this.scene,this.handScene,...this.types.values());
    this.view.dispose();this.view.forceContextLoss();this.container.replaceChildren();
  }
  size(){
    const width=this.container.clientWidth,height=this.container.clientHeight;
    if(!width||!height||width===this.w&&height===this.h)return;
    this.w=width;this.h=height;
    this.view.setSize(width,height,false);
    this.eye.aspect=this.handCamera.aspect=width/height;
    this.handCamera.fov=this.w<this.h?78:69;
    this.handCamera.updateProjectionMatrix();
    this.eye.updateProjectionMatrix();
    this.reposition();
  }
  reposition(){
    const c=this.commands;
    this.cx=clamp(this.cx,0,FIELD.width);
    this.cz=clamp(this.cz,0,FIELD.height);
    const half=Math.max(8.7,Math.min(13,10.55*this.h/800+1.4))/this.zoom;
    c.left=-half*this.w/this.h;c.right=-c.left;c.bottom=-half;c.top=half;
    const a=this.angle;
    c.position.set(this.cx+32*Math.sin(a),40,this.cz+32*Math.cos(a));
    c.lookAt(this.cx,0,this.cz);c.updateProjectionMatrix();c.updateMatrixWorld();
  }
  pan(dx,dy){
    const a=this.angle;
    this.cx+=dx*Math.cos(a)+dy*Math.sin(a);
    this.cz+=dy*Math.cos(a)-dx*Math.sin(a);
    this.reposition();
  }
  zoomAt(factor,x,y){
    const before=this.groundAt(x,y);
    this.zoom=clamp(this.zoom*factor,.5,2.7);
    this.reposition();
    const after=this.groundAt(x,y);
    this.cx+=before.x-after.x;this.cz+=before.y-after.y;
    this.reposition();
  }
  go(p){this.cx=p.x;this.cz=p.y;this.reposition();}
  floor(x,z){return this.field.ground?.(x,z)||0;}
  groundAt(x,z){
    this.ray.setFromCamera({x:x/this.w*2-1,y:1-z/this.h*2},this.commands);
    const ray=this.ray.ray,p=ray.intersectPlane(ground,this.scratch);
    if(this.field.ground){
      const x0=p.x,z0=p.z;
      for(let i=0;i<4;i++){
        const height=this.floor(p.x,p.z);
        p.x=x0+height*ray.direction.x/ray.direction.y;p.z=z0+height*ray.direction.z/ray.direction.y;
      }
    }
    return {x:p.x,y:p.z};
  }
  project(x,z,y=0){
    const p=this.scratch.set(x,y,z).project(this.camera);
    return {x:(p.x+1)*this.w*.5,y:(1-p.y)*this.h*.5,visible:p.z>=-1&&p.z<=1};
  }
  tag(u){
    const m=this.units.get(u.id);
    return this.project(m.position.x,m.position.z,m.position.y+interactionHeight[u.type]*m.scale.y);
  }
  updateWorld(state,dt,player,time){
    const keep=new Set();
    const amount=1-Math.exp(-dt*18);
    for(const e of state.entities){
      keep.add(e.id);
      const bridge=this.field.terrain[Math.floor(e.x)+FIELD.width*Math.floor(e.y)]===4;
      const ship=TYPES[e.type].ship;
      const y=this.floor(e.x,e.y)+(e.alt?e.alt+.043*Math.sin(time*3+e.id):ship?.034*Math.sin(time*1.81+e.id):bridge&&!this.field.ground?.08:.02);
      let m=this.units.get(e.id);
      if(!m){
        m=this.template(e.type,e.team).clone();
        m.position.set(e.x,y,e.y);m.rotation.y=-e.yaw;
        m.userData.phase=e.id;
        this.units.set(e.id,m);this.scene.add(m);
      }
      const sail=Math.hypot(e.x-m.position.x,e.y-m.position.z)*amount;
      const step=m.position.distanceTo(this.aim.set(e.x,y,e.y))*amount;
      m.position.lerp(this.aim,amount);
      m.rotation.y+=Math.atan2(Math.sin(-e.yaw-m.rotation.y),Math.cos(-e.yaw-m.rotation.y))*amount;
      m.visible=e!==player;
      const def=TYPES[e.type];
      if(def.building){
        m.scale.y=e.build?.10+.90*(1-e.build/def.build):1;
      }else if(ship){
        m.rotation.order='YXZ';
        m.rotation.z=.019*Math.sin(time*1.6+e.id);
        m.rotation.x=.039*Math.sin(time*1.39+e.id);
        let wake=this.wakes.get(e.id);
        if(!wake){wake=makeWake();this.scene.add(wake);this.wakes.set(e.id,wake);}
        const speed=clamp(sail/Math.max(.01,dt)/def.speed,0,1);
        wake.material.opacity=lerp(wake.material.opacity,.15+speed*.84,amount*.33);
        const length=(1.7+def.r)*1.45;
        wake.scale.set(length,1,1.25+def.r);
        wake.rotation.y=m.rotation.y;
        wake.position.set(m.position.x-length*.26*Math.cos(m.rotation.y),.032,m.position.z+length*.26*Math.sin(m.rotation.y));
      }else if(e.type==='ranger'){
        m.userData.phase+=step*8.8;
        const swing=Math.sin(m.userData.phase)*Math.min(.66,step*16);
        m.children[1].rotation.z=swing;m.children[2].rotation.z=-swing;
        m.scale.y=e.stance==='low'?.68:1;
      }
      if(e===player){
        this.cycle+=step*7;
        this.stepAmount=lerp(this.stepAmount,Math.min(1,step/Math.max(dt,.01)/2),amount);
      }
    }
    for(const [id,m] of this.units)if(!keep.has(id)){
      if(this.wakes.has(id)&&state.lost.includes(id)){
        m.visible=true;
        this.wrecks.push({m,start:state.now});
      }else this.scene.remove(m);
      this.units.delete(id);
      const wake=this.wakes.get(id);
      if(wake){this.scene.remove(wake);disposeScenes(wake);this.wakes.delete(id);}
    }
    this.wrecks=this.wrecks.filter(({m,start})=>{
      const t=Math.min(1,(state.now-start)/1.9);
      m.rotation.x=.7*t;m.rotation.z=-.47*t;
      m.position.y=-.67*t-1.5*t*t;
      if(t>=1)this.scene.remove(m);
      return t<1;
    });
    for(const [index,flag] of this.flags.entries()){
      const point=state.points[index],pos=flag.geometry.attributes.position;
      flag.material.color.set(FACTIONS[point.owner]||neutral);
      for(let i=0;i<pos.count;i++)pos.setZ(i,(pos.getX(i)+.47)*.116*Math.sin(time*3+pos.getX(i)*7));
      pos.needsUpdate=true;
    }
  }
  cockpit(player,input,dt){
    const {yaw,pitch,aiming}=input;
    const foot=player.type==='ranger',running=player.stance==='run';
    const m=this.units.get(player.id);
    this.scaleAim=lerp(this.scaleAim,aiming?1:0,1-Math.exp(-dt*16));
    const sway=this.stepAmount*(foot?.021:.006)*(1-this.scaleAim*.8);
    this.eye.fov=lerp(running?83:73,foot?44:38,this.scaleAim);
    this.eye.updateProjectionMatrix();
    this.eye.position.copy(m.position);
    this.eye.position.y+=eyeHeight(player)-player.alt+Math.sin(this.cycle*2)*sway*.41;
    const kick=this.flash*.014;
    this.eye.lookAt(this.aim.set(Math.cos(yaw),pitch+kick,Math.sin(yaw)).add(this.eye.position));
    this.eye.rotateZ(TYPES[player.type].ship?m.rotation.x*.48:Math.cos(this.cycle)*sway*.16);this.eye.updateMatrixWorld();
    if(!this.hands.has(player.type)){
      const tool=instruments(player.type,this.team);this.hands.set(player.type,tool);
      this.handScene.add(tool);
    }
    for(const [type,hand] of this.hands)hand.visible=type===player.type;
    const hand=this.hands.get(player.type);
    if(!foot)hand.scale.x=clamp(this.w/this.h/1.5,.38,1.4);
    if(foot){
      const aim=this.scaleAim;
      hand.position.set(lerp(Math.min(.19,.21*this.w/this.h),.0,aim)+Math.cos(this.cycle)*sway,
        lerp(-.255,-.178,aim)+Math.sin(this.cycle*2)*sway*.47-(running?.07:0),
        -.597+aim*.041+this.flash*.042);
      hand.rotation.set(.012*(1-aim)+kick,.211*(1-aim),-.034+Math.sin(this.cycle)*sway);
    }
    this.flash=Math.max(0,this.flash-dt*6.3);
  }
  draw(state,dt,input,now){
    this.size();
    const player=state.entities.find(e=>e.id===input.pilotId);
    this.updateWorld(state,dt,player,now/1000);
    const watching=this.director.update(state,input,dt);
    this.camera=player?this.eye:watching?this.director.camera:this.commands;
    if(player)this.cockpit(player,input,dt);
    this.scenery.currents.offset.y=state.now*(this.field.site.naval?.012:.05);
    this.scene.fog.density=player?.029:watching?.019:.0038;
    this.scenery.sky.visible=!!player||watching;
    this.scenery.sky.position.copy(this.camera.position);
    this.view.shadowMap.needsUpdate=this.frame++%3===0;
    this.view.clear();this.view.render(this.scene,this.camera);
    if(player){
      this.view.clearDepth();
      this.view.render(this.handScene,this.handCamera);
    }
  }
}
