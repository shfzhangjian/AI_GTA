import * as T from 'three';
import {collectParts,projectBody} from './nameplates.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {point,tex,contact,makeTerrain,CELL} from './terrain.js';
import {WIDTH,HEIGHT,BEACON,distance,getStats} from './rules.js';
import bastion from '../public/models/bastion.glb';
import falcon from '../public/models/falcon.glb';
import lancer from '../public/models/lancer.glb';

import viper from '../public/models/viper.glb';
import atlas from '../public/models/atlas.glb';
import mantis from '../public/models/mantis.glb';
const glbs={bastion,falcon,lancer,viper,atlas,mantis};
const {PI,cos,sin}=Math, TAU=PI*2;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const ease=x=>x*x*(3-2*x);
const smooth=(v,a,b)=>ease(clamp((v-a)/(b-a),0,1));
const mixAngle=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
const sides={blue:'#38f0ff',red:'#ff5428'};
const originYaw=-.255;
const narrow=()=>innerWidth<=760&&innerHeight>innerWidth;
const clock=()=>performance.now();
export const wait=t=>new Promise(res=>setTimeout(res,t));
function lighting(scene,range) {
  const sun=new T.DirectionalLight(0xffeddb,2.34);
  sun.position.set(-10,18,7);scene.add(sun);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=.022;sun.shadow.bias=-.00018;sun.shadow.radius=2;
  Object.assign(sun.shadow.camera,{near:.5,far:57,left:-range,right:range,top:range,bottom:-range});
  const rim=new T.DirectionalLight(0xb9edff,.83);rim.position.set(2.5,3,-7);
  scene.add(new T.HemisphereLight(0xe3f4ff,0xf1d5c7,1.42),rim);
}

function model(data,team){
  const root=new T.Group(),body=data.scene.clone(true);
  root.add(body);
  const clones=new Map();
  const paint={TeamBlue:'#e83420',TeamDark:'#841526',TeamLight:'#ff6843',Glow:'#ffb830'};
  body.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.receiveShadow=true;
    const m=o.material;
    if(!clones.has(m)){
      const copy=m.clone();
      if(team==='red'&&paint[m.name]){
        copy.color.set(paint[m.name]);
        if(m.name==='Glow')copy.emissive.set('#ffae12');
      }
      if(copy.name==='Alloy')copy.metalness=.16;
      copy.shadowSide=T.FrontSide;
      clones.set(m,copy);
    }
    o.material=clones.get(m);
  });
  const mixer=new T.AnimationMixer(body),clip=data.animations[0];
  const action=mixer.clipAction(clip);
  action.loop=T.LoopOnce;action.clampWhenFinished=true;action.play();action.paused=true;
  const m={root,body,phase:-1,pose(f){
    if(f===m.phase)return;
    action.time=clamp(f,0,1)*clip.duration;mixer.update(0);m.phase=f;
  }};
  m.pose(0);
  m.heights=[0,1].map(f=>{m.pose(f);return new T.Box3().setFromObject(body,true).max.y});
  m.pose(0);
  return m;
}
function overlays(){
  const shape=(fill,edge,style='')=>tex(256,256,g=>{
    g.beginPath();g.moveTo(14,3);g.lineTo(242,3);g.lineTo(253,14);g.lineTo(253,242);g.lineTo(242,253);
    g.lineTo(14,253);g.lineTo(3,242);g.lineTo(3,14);g.closePath();
    g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=style==='active'?9:4;g.stroke();
    if(style==='move'||style==='path'){
      g.beginPath();g.arc(128,128,style==='move'?8:12,0,TAU);
      g.fillStyle=style==='move'?'#efffffec':'#fff';g.fill();g.strokeStyle='#0a9abb';g.lineWidth=3;g.stroke();
    }
    if(style==='active'||style==='target'||style==='hover'){
      g.strokeStyle='#fff';g.lineWidth=8;
      for(let i=0;i<4;i++){
        g.beginPath();g.moveTo(10,58);g.lineTo(10,18);g.lineTo(18,10);g.lineTo(58,10);g.stroke();
        g.translate(256,0);g.rotate(PI/2);
      }
    }
  });
  const textures={
    move:shape('#13cff964','#2ae7ff','move'),active:shape('#00c8f8a4','#26fcff','active'),
    red:shape('#ff422b7d','#ff501e','active'),path:shape('#0aceffbf','#edffff','path'),
    attack:shape('#ff594744','#ff724fc9'),target:shape('#ff412e94','#ff3210','target'),
    hover:shape('#fff9c07a','#fff6d6','hover'),goal:shape('#fff65f21','#ffcd26','hover')
  };
  return Object.fromEntries(Object.entries(textures).map(([key,map])=>[key,
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})]));
}
function ring(r,thick,color,angle=TAU){
  const mesh=new T.Mesh(new T.RingGeometry(r-thick,r,80,1,0,angle),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false}));
  mesh.rotation.x=-PI/2;return mesh;
}

export class Field{
  constructor(canvas){
    this.el=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    const r=this.renderer;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,150);
    r.localClippingEnabled=true;
    this.foreground=new T.Plane(V(0,0,-1),100);
    lighting(this.scene,24);this.terrain=makeTerrain(this.scene,this.foreground);
    this.flag=this.scene.getObjectByName('SignalFlag');
    this.viewProjection=new T.Matrix4();
    this.units=new Map();this.selected=null;this.owner=null;
    this.tiles=[];this.fx=[];this.jobs=new Set();
    this.mats=overlays();
    this.ray=new T.Raycaster();this.plane=new T.Plane(V(0,1,0),0);
    this.resetCamera();this.view={...this.goal,focus:V()};this.zoomShot=0;this.shake=0;
    for(let x=0;x<WIDTH;x++)for(let z=0;z<HEIGHT;z++){
      const tile=new T.Mesh(new T.PlaneGeometry(CELL-.03,CELL-.03),this.mats.move);
      tile.rotation.x=-PI/2;tile.position.copy(point({x,z},.046));tile.visible=false;
      this.scene.add(tile);this.tiles.push({x,z,tile});
    }
    this.selector=new T.Group();
    for(let i=0;i<4;i++){
      const edge=ring(1.13,.075,'#fff',1.18);edge.rotation.z=i*PI/2;
      this.selector.add(edge);
    }
    this.scene.add(this.selector);
    this.stage=new T.Scene();lighting(this.stage,4);
    this.stageCam=new T.PerspectiveCamera(34,1,.05,75);
    this.stageGroup=new T.Group();this.stage.add(this.stageGroup);
    const base=new T.Mesh(new T.CylinderGeometry(2.1,2.18,.21,72),new T.MeshStandardMaterial({color:'#213649',roughness:.72,metalness:.19}));
    base.position.y=-.105;base.receiveShadow=true;this.stageGroup.add(base);
    const disk=ring(2.05,.024,'#3defff');disk.position.y=.014;this.stageGroup.add(disk);
    const disk2=ring(1.64,.012,'#6b8e9e');disk2.position.y=.013;this.stageGroup.add(disk2);
    const ao=contact(3.15,2.82,.86);ao.position.y=.02;this.stageGroup.add(ao);
    for(let i=0;i<72;i++){
      const tick=ring(1.94,i%6===0?.145:.051,i%6===0?'#4bdaef':'#5d8399',.024);
      tick.rotation.z=i*PI/36;tick.position.y=.02;this.stageGroup.add(tick)
    }
  }
  async load(units){
    const loader=new GLTFLoader();
    const library=Object.fromEntries(await Promise.all(Object.entries(glbs).map(async ([id,data])=>[id,await loader.parseAsync(data.buffer,'')])));
    this.portraits={};this.displays={};
    for(const u of units){
      const m=model(library[u.type],u.team);m.id=u.id;m.root.scale.setScalar(1.065);
      m.parts=collectParts(m.body);
      this.units.set(u.id,m);this.scene.add(m.root);
      m.shadow=contact(3.14,2.48,.72);this.scene.add(m.shadow);
      m.root.traverse(o=>{o.userData.id=u.id});
      if(u.team==='blue'){
        const d=model(library[u.type],u.team);this.displays[u.type]=d;this.stage.add(d.root);d.root.visible=false;
      }
    }
    this.makePortraits();this.resize();this.sync(units);this.updateCamera(1);
    await this.renderer.compileAsync(this.scene,this.camera);
    this.time=0;this.last=clock();this.frame();
  }
  makePortraits(){
    const camera=new T.OrthographicCamera(-1.02,1.02,1.02,-1.02,.1,60);
    this.renderer.setSize(360,360,false);this.stageGroup.visible=false;
    for(const [key,d] of Object.entries(this.displays)){
      d.root.visible=true;
      for(let i=0;i<2;i++){
        d.pose(i);
        const look=V(0,d.heights[i]*(i?.5:.66),0);
        camera.position.copy(look).add(V(-3.7,i?4.4:2.7,7.9));camera.lookAt(look);camera.zoom=i?.68:.94;camera.updateProjectionMatrix();
        this.renderer.render(this.stage,camera);this.portraits[key+i]=this.el.toDataURL();
      }
      d.root.visible=false;d.pose(0);
    }
    this.stageGroup.visible=true;
  }
  resetCamera(){
    this.goal={yaw:narrow()?1.51:originYaw,tilt:narrow()?.96:.681,zoom:1,focus:V()};
  }
  resize(){
    if(narrow()!==this.vertical){this.vertical=narrow();this.resetCamera();this.view={...this.goal,focus:V()}}
    this.w=window.innerWidth;this.h=window.innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(3540000/(this.w*this.h)),2));
    this.renderer.setSize(this.w,this.h,false);
    // Calculate the full-map scale once per viewport. Orbit must never change scale.
    const yaw=narrow()?1.51:originYaw,tilt=narrow()?.96:.681;
    const a=Math.abs(sin(yaw)),b=Math.abs(cos(yaw));
    const wide=CELL*(WIDTH*b+HEIGHT*a),high=CELL*(HEIGHT*b+WIDTH*a)*sin(tilt)+1.5*cos(tilt);
    const compact=this.w<760||this.h<595;
    const reserve=narrow()?Math.min(.56,350/this.h):compact?Math.min(.38,135/this.h):Math.min(.25,190/this.h);
    this.fit=Math.max((wide+1.75)*this.h/this.w,high/(1-reserve));
    this.offset=narrow()?-.035:this.h<550?-.05:-.055;
    this.updateCamera(0);
  }
  orbit(dx,dy){
    if(this.preview){
      const p=this.preview;
      p.yaw-=dx*.009;p.tilt=clamp(p.tilt+dy*.007,.04,1.28);
      p.hold=Infinity;
    }else{
      this.goal.yaw-=dx*.0055;
      this.goal.tilt=clamp(this.goal.tilt+dy*.004,.46,1.36);
      this.view.yaw=this.goal.yaw;this.view.tilt=this.goal.tilt;
    }
  }
  // Invert the orthographic projection on the ground. Both pinch and pan
  // use the same continuous coordinates, including when the board is rotated.
  groundDelta(x,y,zoom){
    const g=this.goal,scale=this.fit/(this.h*zoom);
    const c=cos(g.yaw),s=sin(g.yaw),down=y/sin(g.tilt);
    return V(c*x+s*down,0,-s*x+c*down).multiplyScalar(scale);
  }
  limit(){
    const f=this.goal.focus;
    f.x=clamp(f.x,-WIDTH*CELL*.5,WIDTH*CELL*.5);
    f.z=clamp(f.z,-HEIGHT*CELL*.5,HEIGHT*CELL*.5);
  }
  zoomAt(d,x=this.w*.5,y=this.h*(.5+this.offset),toX=x,toY=y,direct=false){
    if(!Number.isFinite(d)||d<=0)return;
    if(this.preview){
      this.preview.zoom=clamp(this.preview.zoom*d,.76,1.65);
      this.preview.hold=Infinity;return;
    }
    const g=this.goal,old=g.zoom,z=clamp(old*d,.55,3.1);
    if(old===z&&x===toX&&y===toY)return;
    const cx=this.w*.5,cy=this.h*(.5+this.offset);
    g.focus.add(this.groundDelta(x-cx,y-cy,old)).sub(this.groundDelta(toX-cx,toY-cy,z));
    g.zoom=z;this.limit();
    if(direct){this.view.zoom=z;this.view.focus.copy(g.focus)}
  }
  pan(dx,dy){
    this.goal.focus.sub(this.groundDelta(dx,dy,this.goal.zoom));
    this.limit();this.view.focus.copy(this.goal.focus);
  }
  reveal(u){
    const pos=this.project(point(u,1.25));
    const margin=Math.min(84,this.w*.09);
    const top=this.vertical?164:Math.min(118,this.h*.14);
    const bottom=this.h-(this.vertical?200:Math.min(154,this.h*.19));
    if(pos.x<margin||pos.x>this.w-margin||pos.y<top||pos.y>bottom){
      this.goal.focus.copy(point(u));this.limit();
    }
  }
  updateCamera(dt){
    const {camera:cam,view:v,goal:g}=this;
    const blend=1-Math.exp(-dt*13);
    v.focus.lerp(g.focus,blend);v.zoom=1/lerp(1/v.zoom,1/g.zoom,blend);
    v.yaw=mixAngle(v.yaw,g.yaw,blend);v.tilt=lerp(v.tilt,g.tilt,blend);
    const k=this.zoomShot,shot=this.shot;
    const yaw=shot?lerp(v.yaw,shot.yaw,k):v.yaw;
    const tilt=lerp(v.tilt,.406,k),aspect=this.w/this.h;
    const base=this.fit/v.zoom;
    this.frustum=lerp(base,Math.max(6.03,5/aspect),k);
    cam.top=this.frustum/2;cam.bottom=-cam.top;cam.right=cam.top*aspect;cam.left=-cam.right;
    cam.updateProjectionMatrix();
    const focus=v.focus.clone();focus.y=.94;
    if(shot)focus.lerp(shot.pos,k);
    const offset=lerp(this.offset,-.04,k)*this.frustum;
    focus.addScaledVector(V(-sin(yaw)*sin(tilt),cos(tilt),-cos(yaw)*sin(tilt)),offset);
    cam.position.copy(focus).addScaledVector(V(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)),52);
    cam.lookAt(focus);
    if(this.shake>0){cam.position.x+=this.shake*(Math.random()-.5);cam.position.y+=this.shake*(Math.random()-.5);this.shake=Math.max(0,this.shake-dt*.92)}
    cam.updateMatrixWorld();
    // Keep the entire articulated model visible when the camera is behind cover.
    if(k>.5){
      const normal=this.foreground.normal.set(-sin(yaw),0,-cos(yaw));
      this.foreground.constant=1.84-normal.dot(shot.pos)+36*(1-smooth(k,.5,.96));
    }else this.foreground.constant=100;

  }
  sync(units,reset=false){
    this.owner=units.find(u=>u.hp>0&&!distance(u,BEACON))?.team;
    for(const u of units){
      const m=this.units.get(u.id);
      m.root.position.copy(point(u,distance(u,BEACON)?.064:.24));
      m.body.position.setScalar(0);m.body.rotation.set(0,0,0);
      m.root.visible=m.shadow.visible=u.hp>0;
      if(reset||!m.unit)m.root.rotation.y=u.team==='blue' ? .57 : -1.06;
      m.pose(u.form);m.unit=u;
    }
  }
  highlight(selected,moves=[],targets=[],range=null,hover=null){
    this.selected=selected;
    for(const p of this.tiles){
      let kind;
      if(moves.some(q=>!distance(p,q)))kind='move';
      if(hover?.path?.some(q=>!distance(p,q)))kind='path';
      if(range){
        const d=distance(p,range),s=getStats(range);
        if(d>=s.minRange&&d<=s.range)kind='attack';
      }
      if(targets.some(q=>!distance(p,q)))kind='target';
      if(hover&&!distance(hover,p))kind='hover';
      if(selected&&!distance(p,selected))kind=selected.team==='blue'?'active':'red';
      p.tile.visible=!!kind;
      if(kind)p.tile.material=this.mats[kind];
    }
    this.selector.visible=!!selected;
    if(selected)this.selector.position.copy(point(selected,distance(selected,BEACON)?.08:.24));
  }
  pick(x,y,units,hit=true){
    this.ray.setFromCamera({x:x/this.w*2-1,y:1-y/this.h*2},this.camera);
    if(hit){
      const meshes=[...this.units.values()].filter(m=>m.root.visible).map(m=>m.root);
      const obj=this.ray.intersectObjects(meshes,true)[0]?.object;
      if(obj)return units.find(u=>u.id===obj.userData.id);
      if(!this.owner&&this.ray.intersectObject(this.flag).length)return BEACON;
    }
    const wp=this.ray.ray.intersectPlane(this.plane,V());if(!wp)return null;
    const q={x:Math.floor(wp.x/CELL+WIDTH/2),z:Math.floor(wp.z/CELL+HEIGHT/2)};
    if(q.x<0||q.z<0||q.x>=WIDTH||q.z>=HEIGHT)return null;
    return units.find(u=>u.hp>0&&!distance(u,q))||q;
  }
  project(pos){
    const p=pos.clone().project(this.camera);
    return {x:(1+p.x)*this.w/2,y:(1-p.y)*this.h/2};
  }
  anim(ms,fn){
    return new Promise(resolve=>{
      const job={start:clock(),ms,fn,resolve};this.jobs.add(job);
    });
  }
  stageShow(type,form){
    for(const m of Object.values(this.displays))m.root.visible=false;
    const model=this.displays[type];model.root.visible=true;model.pose(form);
    this.preview={type,model,form,yaw:-.61,tilt:.33,zoom:1,hold:clock()+650};
  }
  frame=()=>{
    requestAnimationFrame(this.frame);
    const now=clock(),dt=Math.min(.08,(now-this.last)*.001);this.last=now;this.time+=dt;
    for(const j of this.jobs){
      const t=clamp((now-j.start)/j.ms,0,1);j.fn(t);
      if(t===1){this.jobs.delete(j);j.resolve()}
    }
    if(this.preview){
      const p=this.preview,cam=this.stageCam;
      if(!p.drag&&now>p.hold)p.yaw+=dt*.177;
      const offset=narrow()?0:this.w<1100?.147:.105;
      const mid=lerp(p.model.heights[0],p.model.heights[1],smooth(p.model.phase,.25,.94))*.46;
      const center=V(0,mid,0),radius=Math.max(8.42,(narrow()?6.98:8.55)/(this.w/this.h))/p.zoom;
      cam.aspect=this.w/this.h;cam.position.copy(center).addScaledVector(V(sin(p.yaw)*cos(p.tilt),sin(p.tilt),cos(p.yaw)*cos(p.tilt)),radius);
      cam.lookAt(center);cam.setViewOffset(this.w,this.h,-offset*this.w,this.h*(narrow()?.035:.038),this.w,this.h);
      this.renderer.render(this.stage,cam);return;
    }
    const time=this.time;
    this.terrain(time,this.owner,this.zoomShot);this.updateCamera(dt);
    this.selector.rotation.y=time*.7;
    let i=0;
    for(const m of this.units.values()){
      if(!m.root.visible)continue;
      m.body.visible=!this.shot||this.foreground.distanceToPoint(m.root.position)>.56;
      i++;
      const u=m.unit;
      if(!m.acting){
        if(u.form&&u.type==='falcon')m.body.position.y=.09+.082*sin(time*2.8+i);
        else if(!u.form){m.body.scale.y=1+.006*sin(time*2.7+i)}
      }
      m.shadow.position.copy(m.root.position);m.shadow.position.y=distance(u,BEACON)?.058:.218;
      m.shadow.rotation.z=m.root.rotation.y;
    }
    this.renderer.render(this.scene,this.camera);
    if(this.updateLabels){
      const labels=[];
      this.viewProjection.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);
      for(const m of this.units.values()){
        if(!m.root.visible)continue;
        const rect=m.body.visible&&this.zoomShot<.34
          ?projectBody(m.parts,this.viewProjection,this.w,this.h,m.body.position.y<0)
          :null;
        labels.push({id:m.id,visible:!!rect,...rect});
      }
      this.updateLabels(labels);
    }
  }
  particles(pos,tint,mode='spark'){
    const count=mode==='destroy'?34:mode==='dust'?6:15,fx=new T.Group();
    const mat=new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,opacity:mode==='dust'?.43:1});
    const shape=new T.IcosahedronGeometry(1);
    this.scene.add(fx);fx.position.copy(pos);
    for(let i=0;i<count;i++){
      const m=new T.Mesh(shape,mat),v=V(Math.random()-.5,Math.random()*.93,Math.random()-.5).multiplyScalar(mode==='destroy'?4.9:1.92);
      m.userData.v=v;m.userData.r=(.65+Math.random())*(mode==='dust'?.14:mode==='destroy'?.121:.043);
      fx.add(m);
    }
    this.anim(mode==='destroy'?850:480,t=>{
      mat.opacity=(1-t)*(mode==='dust'?.45:1);
      for(const m of fx.children){
        m.position.copy(m.userData.v).multiplyScalar(t);m.position.y-=(mode==='destroy'?4:1.47)*t*t;
        m.scale.setScalar(m.userData.r*(mode==='dust'?.4+1.6*t:1-.68*t));m.scale.y*=mode==='spark'?2.3:1;
      }
    }).then(()=>{this.scene.remove(fx);shape.dispose();mat.dispose()});
  }
  async transform(u,audio,cinematic=true,speed=1){
    const m=this.units.get(u.id),reverse=1-u.form;
    m.acting=true;m.body.scale.y=1;m.body.position.y=0;
    if(cinematic){
      const anchor=m.root.position.clone().add(V(0,1.36,0));
      const start=mixAngle(this.view.yaw,m.root.rotation.y+(u.team==='blue'?-.68:.68),1);
      this.shot={yaw:start,start,pos:anchor};
      await this.anim(410,t=>this.zoomShot=ease(t));
    }
    audio.play('transform',u.type,u.form,speed);
    const pulse=ring(1.1,.045,sides[u.team]);this.scene.add(pulse);pulse.position.copy(m.root.position);
    await this.anim(1600/speed,t=>{
      m.pose(lerp(reverse,u.form,t));pulse.position.y=m.root.position.y+.06+sin(t*PI)*1.78;
      pulse.scale.setScalar(1.04+.15*sin(t*PI));pulse.material.opacity=sin(t*PI)*.8;
      if(cinematic)this.shot.yaw=this.shot.start+(u.team==='blue'?.26:-.26)*ease(t);
    });
    this.particles(m.root.position,sides[u.team]);
    this.scene.remove(pulse);pulse.geometry.dispose();pulse.material.dispose();
    if(cinematic){await this.anim(490,t=>this.zoomShot=1-smooth(t,.12,1));this.shot=null}
    m.acting=false;
  }
  async move(u,event,audio,speed){
    const m=this.units.get(u.id),old=m.root.rotation.y;
    const cells=[event.from,...event.path];
    const path=cells.map(p=>point(p,distance(p,BEACON)?.064:.24));
    const last=path.length-1,fly=u.type==='falcon'&&u.form;
    const ram=u.type==='atlas'&&u.form,bike=u.type==='viper'&&u.form;
    const spider=u.type==='mantis'&&u.form;
    const dive=ram&&last>1;
    const wheels=bike?['WheelFront','WheelRear']:ram?['RollerFrontL','RollerFrontR','RollerRearL','RollerRearR']:[];
    const spinning=wheels.map(name=>m.body.getObjectByName(name)).filter(Boolean);
    const drill=ram?m.body.getObjectByName('Drill'):null;
    const wheelAngle=CELL/(m.root.scale.x*(bike?.517:.381));
    const legs=(!u.form||spider)?['LegL','LegR',...(spider?['ArmL','ArmR','SpareR','SpareL','TalonR','TalonL','ScytheL','ScytheR']:[])].map(n=>m.body.getObjectByName(n)).filter(Boolean):[];
    const neutral=new Map([...spinning,...legs,...[drill].filter(Boolean)].map(n=>[n,{q:n.quaternion.clone(),p:n.position.clone()}]));
    const wake=dive?ring(.82,.085,sides[u.team],1.75*PI):null;
    if(wake){this.scene.add(wake);this.particles(m.root.position,'#edc57b','dust')}
    let dust=0;
    m.acting=true;m.body.scale.y=1;
    const ms=(dive?565+last*138:bike?285+last*112:325+last*135)/speed;
    audio.play('move',u.type,u.form,clamp(650/ms,.65,1.92));
    await this.anim(ms,t=>{
      const v=smooth(t,dive?.185:.09,dive?.815:.87)*last,j=Math.min(Math.floor(v),last-1);
      const a=path[j],b=path[j+1],dir=Math.atan2(b.x-a.x,b.z-a.z);
      const angle=j?Math.atan2(a.x-path[j-1].x,a.z-path[j-1].z):old;
      const turn=mixAngle(angle,dir,j?smooth(v-j,0,.47):smooth(t,0,.21));
      const depth=dive?smooth(t,.04,.205)*(1-smooth(t,.795,.98)):0;
      m.root.rotation.y=mixAngle(turn,old,smooth(t,.81,1));
      m.root.position.lerpVectors(a,b,v-j);
      const lift=fly?3.74*smooth(t,0,.26)*(1-smooth(t,.74,1)):0;
      m.body.rotation.x=dive?.74*sin(t*TAU)*Math.abs(cos(t*PI)):sin(PI*t)*(fly?.08:u.form?.012:.1);
      m.body.rotation.z=fly?sin(TAU*t)*.18:bike?-.16*sin(TAU*t):0;
      m.body.position.y=lift-2.84*depth+(fly||bike||ram?0:(u.form?.048:.115)*Math.abs(sin(v*TAU)));
      // Wheel spin follows travelled distance in the model's own coordinate space.
      for(const n of spinning)n.quaternion.copy(neutral.get(n).q).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),v*wheelAngle));
      if(drill)drill.quaternion.copy(neutral.get(drill).q).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),t*TAU*6));
      for(const [i,n] of legs.entries()){
        const phase=TAU*v+(i%2?PI:0);
        n.position.copy(neutral.get(n).p);
        n.position.z+=sin(phase)*(spider?.115:.145);
        n.position.y+=Math.max(0,sin(phase))*(spider?.09:.15);
        n.quaternion.copy(neutral.get(n).q);n.rotateX(-sin(phase)*(spider?.044:.165));
      }
      if(wake){
        wake.position.copy(m.root.position);wake.position.y=.22;
        wake.rotation.z=t*5*PI;wake.material.opacity=depth;
        wake.scale.setScalar(.9+.2*sin(t*8*PI));m.shadow.material.opacity=.72-.5*depth;
      }
      if(v>dust){this.particles(m.root.position,dive?'#d2975c':'#fbeac5','dust');dust+=dive?.34:.75}
    });
    for(const n of legs){n.position.copy(neutral.get(n).p);n.quaternion.copy(neutral.get(n).q)}
    if(drill)drill.quaternion.copy(neutral.get(drill).q);
    if(wake){
      this.particles(m.root.position,'#edc57b','dust');this.shake=.075;
      this.scene.remove(wake);wake.geometry.dispose();wake.material.dispose()
    }
    m.shadow.material.opacity=.72;m.acting=false;
  }
  async attack(u,v,event,audio,onHit,speed){
    const a=this.units.get(u.id),b=this.units.get(v.id),old=a.root.rotation.y;
    const s=a.root.position.clone(),d=b.root.position.clone();
    const dir=d.clone().sub(s).normalize();const angle=Math.atan2(dir.x,dir.z);
    const melee=u.type==='atlas'||((u.type==='falcon'||u.type==='mantis')&&!u.form);
    const ram=u.type==='atlas'&&u.form;
    const drill=ram?a.body.getObjectByName('Drill'):null;
    const neutral=drill?.quaternion.clone();
    const reach=ram?.73:melee?1.1:0;
    const burst=u.type==='viper'||u.type==='mantis'&&u.form;
    const muzzle=s.clone().addScaledVector(dir,1.08);muzzle.y+=a.heights[u.form]*.68;
    const target=d.clone();target.y+=b.heights[v.form]*.55;
    a.acting=b.acting=true;
    await this.anim(180/speed,t=>a.root.rotation.y=mixAngle(old,angle,ease(t)));
    const shot=new T.Group();
    const mat=new T.MeshBasicMaterial({color:u.team==='blue'?'#16eaff':'#ff7238',transparent:true});
    const core=new T.MeshBasicMaterial({color:'#fffefb'});
    const shaft=new T.CylinderGeometry(1,1,1,10);shaft.rotateX(PI/2);
    const rod=new T.Mesh(shaft,mat),inside=new T.Mesh(shaft,core);
    const width=melee?.21:u.form?.146:.079;
    rod.scale.set(width,width,1.34);inside.scale.set(width*.6,width*.6,1.45);mat.opacity=.78;
    shot.add(rod,inside);
    if(burst){
      rod.scale.multiplyScalar(.64);inside.scale.multiplyScalar(.64);
      for(const side of [-1,1]){
        const pellet=rod.clone();pellet.position.set(side*.29,side*.13,-.32);shot.add(pellet);
      }
    }
    if(ram){shot.visible=false}
    this.scene.add(shot);
    audio.play('attack',u.type,u.form,speed);
    this.particles(muzzle,mat.color);
    await this.anim((melee?246:200+s.distanceTo(d)*12)/speed,t=>{
      shot.position.lerpVectors(muzzle,target,t);
      if(!melee)shot.position.y+=sin(t*PI)*(u.type==='lancer'&&u.form?3:burst?.24:1.38);
      if(drill)drill.quaternion.copy(neutral).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),TAU*t*3));
      shot.lookAt(target.clone().addScaledVector(dir,.05));shot.rotateX(melee?-.78+t*1.87:.06);
      a.root.position.copy(s).addScaledVector(dir,melee?reach*ease(t):-.195*sin(t*PI));
    });
    if(drill)drill.quaternion.copy(neutral);
    this.scene.remove(shot);core.dispose();mat.dispose();shaft.dispose();
    audio.play(event.killed?'destroy':'hit',u.type,u.form);
    this.shake=event.killed?.265:.132;onHit(this.project(target));
    this.particles(target,'#fff19f');this.particles(target,'#ff9527',event.killed?'destroy':'spark');
    const materials=new Map();
    b.body.traverse(o=>{if(o.isMesh)materials.set(o.material,o.material.emissive.clone())});
    await this.anim((event.killed?550:320)/speed,t=>{
      a.root.rotation.y=mixAngle(angle,old,smooth(t,.2,1));
      a.root.position.copy(s).addScaledVector(dir,melee?reach*(1-ease(t)):0);
      b.root.position.copy(d).addScaledVector(dir,.19*sin(PI*t));
      b.body.rotation.z=sin(PI*t)*.16;
      materials.forEach((c,m)=>m.emissive.copy(c).lerp(new T.Color(1,.24,.04),1-smooth(t,0,.77)));
      if(event.killed)b.body.scale.setScalar(1-smooth(t,.23,.92));
    });
    b.root.visible=b.shadow.visible=!event.killed;b.body.scale.setScalar(1);a.acting=b.acting=false;
  }
}
