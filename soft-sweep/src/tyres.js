import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {wheel,generator} from './tyre-model.js';

import {createCutter} from './tyre-cut.js';
import {createSoap} from './tyre-soap.js';
import {initChamber,chamber,turnWheel,elastic,Stroke,wrap} from './tyre-dynamics.js';

const ids=['roadTyre','offroadTyre','snowTyre'],TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const mat=(color,roughness=.45,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function piece(group,shape,surface,x=0,y=0,z=0){
  const m=new T.Mesh(shape,surface);m.position.set(x,y,z);group.add(m);return m;
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function bar(g,m,w,h,d,r,x,y,z){
  return piece(g,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
}
function ring(g,m,y,r,t){
  const o=piece(g,new T.TorusGeometry(r,t,8,48),m,0,y);
  o.rotation.x=-Math.PI/2;return o;
}
function cylinder(g,m,y,r,h,base=r,n=32){
  return piece(g,new T.CylinderGeometry(r,base,h,n),m,0,y);
}
function coil(g,m,r,lo,hi,laps,gauge,angle=0){
  const points=[];
  for(let j=0;j<=laps*18;j++){
    const phase=angle+j*TAU/18;
    points.push(new T.Vector3(r*Math.cos(phase),lo+(hi-lo)*j/(18*laps),r*Math.sin(phase)));
  }
  return piece(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length-1,gauge,6,false),m);
}
function recessedHead(g,cap,cut,slot){
  const face=new T.Shape(),hole=new T.Path();
  face.absarc(0,0,3.47,0,TAU,false);
  const outline=slot?[[-2.94,-.59],[2.94,-.59],[2.94,.59],[-2.94,.59]]:
    [[-.67,-2.69],[.67,-2.69],[.67,-.67],[2.69,-.67],[2.69,.67],[.67,.67],
      [.67,2.69],[-.67,2.69],[-.67,.67],[-2.69,.67],[-2.69,-.67],[-.67,-.67]];
  outline.forEach(([x,y],j)=>j?hole.lineTo(x,y):hole.moveTo(x,y));
  hole.closePath();face.holes.push(hole);
  const geo=new T.ExtrudeGeometry(face,{depth:.47,bevelSize:.093,bevelThickness:.08,
    bevelSegments:2,curveSegments:19});
  piece(g,geo,cap,0,4.49).rotation.x=-Math.PI*.5;
  cylinder(g,cut,4.37,3.44,.075);
}
function nailMount(s,q,i,col){
  const mount=group(s.rubber,q.lx,q.ly,q.z);
  const disc=new T.CircleGeometry(1,32),tints=[];
  for(let j=0;j<disc.attributes.position.count;j++)tints.push(.003,.003,.003,j===0?.83:0);
  disc.setAttribute('color',new T.Float32BufferAttribute(tints,4));
  const shadow=piece(mount,disc,col.shadow,0,.21);shadow.rotation.x=-Math.PI*.5;
  mount.rotation.set(q.beta,0,-q.theta,'ZXY');
  const axis=group(mount),nail=group(axis);
  const shaft=i%3===0?col.copper:col.steel;
  cylinder(nail,shaft,-7.85,1.19,24.1);
  cylinder(nail,shaft,-21.4,1.19,3,.025);
  if(i%3!==1)coil(nail,col.rust,1.25,-19,1,12,.18);
  const cap=i%3===0?col.brass:i%3===2?col.copper:col.silver;
  cylinder(nail,col.steel,2.64,3.7,.62,2.9);
  cylinder(nail,cap,3.6,4.13,1.34,4.12,i%3===0?6:42);
  cylinder(nail,cap,4.28,3.75,.09,4.14,i%3===0?6:42);
  ring(nail,cap,4.48,3.53,.21);
  recessedHead(nail,cap,col.black,i%3===1);
  cylinder(mount,col.black,-2.65,1.48,5.33);
  ring(mount,col.lip,.015,1.98,.24);
  const flare=ring(mount,col.lip,.01,1.7,.28);
  const plug=group(mount);
  cylinder(plug,col.adhesive,.55,1.92,2.1,1.45);
  coil(plug,col.tan,.96,.71,2.09,1,.66);
  coil(plug,col.rope,.94,.69,2.01,1,.63,Math.PI);
  const seal=group(mount);
  cylinder(seal,col.seal,.22,2.6,.57,2.38,21);
  ring(seal,col.tan,.47,2.25,.19);
  for(let j=-2;j<=2;j++)bar(seal,col.rope,3.6-.22*j*j,.15,.38,.07,0,.54,j*.71);
  return {mount,axis,nail,shadow,flare,plug,seal};
}

function buildTools(root,c){
  const dock=group(root),pivot=group(dock),pliers=group(pivot),jaws=[];
  for(const dir of [-1,1]){
    const arm=group(pliers,0,13,0);
    jaws.push(arm);
    const shape=new T.Shape();
    [[.78,-13],[4.9,-13.1],[7.65,-10.5],[6.9,-6.4],[3.95,.8],[2.1,11],
     [-2,11],[-2.3,-1.45],[3.4,-6.55],[3.86,-9.2],[.78,-10.42]].forEach(([x,y],i)=>{
      if(i)shape.lineTo(dir*x,y);else shape.moveTo(dir*x,y);
    });
    shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:3.3,bevelSize:.27,bevelThickness:.29,bevelSegments:3});
    piece(arm,geo,c.steel,0,0,-1.65+dir*.08);
    for(let j=0;j<3;j++)bar(arm,c.silver,1.03,.26,3.7,.07,dir*1,-12.7+j*.79,0);
    const grip=group(arm,-dir*.65,5,0);
    grip.rotation.z=dir*.21;
    bar(grip,c.steel,4.3,21,4.1,1.6,0,9,0);
    bar(grip,c.red,7.1,41,7.22,3.3,0,30,0);
    bar(grip,c.black,6.82,24,7.48,3,0,33,0);
    for(let j=0;j<7;j++)cylinder(grip,c.grip,24+2.85*j,3.89,.83);
  }
  for(const dir of [-1,1]){
    const hinge=piece(pliers,new T.CylinderGeometry(4.22,4.22,1.17,32),c.silver,0,13,dir*2);
    hinge.rotation.x=Math.PI/2;
    const pin=piece(pliers,new T.CylinderGeometry(2.19,2.19,.36,6),c.steel,0,13,dir*2.78);
    pin.rotation.x=Math.PI/2;
  }
  const patch=group(pivot);
  const push=group(patch);
  cylinder(push,c.steel,22,2.31,23);
  cylinder(push,c.silver,11,3.24,3);
  for(let j=0;j<4;j++)ring(push,c.silver,24+j*1.4,2.27,.34);
  cylinder(push,c.grip,33,4.87,7,4.05);
  bar(push,c.teal,36,9,8.2,3.83,0,39,0);
  for(const sign of [-1,1]){
    bar(push,c.grip,12.6,9.05,8.53,3.93,sign*11.5,39,0);
    for(let k=0;k<4;k++){
      const band=piece(push,new T.CylinderGeometry(4.63,4.63,.74,32),c.black,sign*(8+k*1.92),39,0);
      band.rotation.z=Math.PI*.5;
    }
    bar(push,c.silver,.76,10.8,1.62,.28,sign*1.35,5.21,0);
  }
  const wad=group(push);
  coil(wad,c.tan,.71,.7,8.9,3,.68);
  coil(wad,c.rope,.71,.7,8.9,3,.68,Math.PI);
  const pad=group(push);
  cylinder(pad,c.teal,2.4,4.2,4.87,5.13);
  cylinder(pad,c.steel,.41,5.28,.83);
  ring(pad,c.silver,.28,4.88,.36);
  dock.visible=false;
  return {dock,pivot,pliers,jaws,patch,push,pad,wad};
}

export function createTyre(index,seed=691){
  const s=wheel(index),{sites}=s;
  const col={black:mat(0x111518,.83),grip:mat(0x252b2c,.68),lip:mat(0x151516,.89),
    steel:mat(0x77818a,.33,.79),silver:mat(0xcbd0ce,.23,.86),copper:mat(0xbb7441,.4,.58),
    rust:mat(0x8a522f,.52,.48),brass:mat(0xeac47b,.29,.78),
    red:mat(0xe05a2e,.43),teal:mat(0x428682,.39),
    adhesive:mat(0x5f2d13,.25),rope:mat(0x803d21,.65),tan:mat(0xd08048,.47),seal:mat(0x482a20,.54),
    shadow:new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),
  };
  const models=sites.map((q,i)=>nailMount(s,q,i,col)),tool=buildTools(s.rubber,col);
  const soap=createSoap(s,models,col),cutter=createCutter(s,models,col);
  let held=null,strokeId=-1,pumpTime=0;
  const ray=new T.Vector3(),temp=new T.Vector3();
  function reset(value=seed){
    const rand=generator(value);
    held=null;strokeId=-1;tool.dock.visible=false;pumpTime=0;
    initChamber(s,index);
    for(let i=0;i<sites.length;i++){
      const q=sites[i],m=models[i];
      Object.assign(q,{pull:0,patch:0,cut:0,check:0,fresh:0,pulled:false,patched:false,trimmed:false,verified:false,
        lift:0,vLift:0,shear:0,vSide:0,age:20,jaws:0,tilt:0,flow:0,soap:0,sprayHit:false,bubbles:0,
        spin:rand()*TAU,porosity:rand(),stiffness:1550+index*120+rand()*240});
      m.mount.position.set(q.lx,q.ly,q.z);m.axis.rotation.z=0;
      m.nail.visible=true;m.nail.position.y=0;m.nail.rotation.y=q.spin;m.shadow.scale.setScalar(7);
      m.nail.scale.setScalar(1);m.plug.visible=m.seal.visible=false;m.flare.scale.setScalar(1);
    }
    Object.assign(s,{seed:value,working:false,selected:null,percent:0,opened:0,done:false,comparing:false,notice:'',noticeTime:0});
    s.deform();soap.reset();cutter.reset();chamber(s,0);
  }
  function compare(before){
    s.comparing=!!before;
    tool.dock.visible=false;soap.hide(true);cutter.hide(true);
    for(let i=0;i<sites.length;i++){
      const m=models[i],q=sites[i];
      m.nail.visible=before||!q.pulled;m.nail.position.y=0;m.nail.scale.setScalar(1);
      m.shadow.scale.setScalar(m.nail.visible?7:3);
      m.seal.visible=!before&&q.trimmed;m.plug.visible=false;
    }
  }
  function eligible(q,tool){
    return tool==='pull'?!q.pulled:tool==='patch'?q.pulled&&!q.patched:
      tool==='cut'?q.patched&&!q.trimmed:tool==='soap'&&!q.verified;
  }
  // Only the outward facing tread is actionable. A hidden puncture can have
  // exactly the same projected (x,z) as a visible one on the opposite side.
  function pick(p){
    if(!p.tyreHit)return null;
    const {tx:x,tz:z}=p,eye=p.camera.position;
    ray.set(x,s.floorAt(x,z),z).sub(eye).normalize();
    let best=Infinity,target=null;
    for(const q of sites){
      if(!q.visibleToUser||!eligible(q,p.tool))continue;
      const a=q.theta+s.roll;
      const h=q.patched?5:q.pulled?.4:4.35+q.pull*22;
      temp.set(q.x+h*Math.sin(a),q.y+h*Math.cos(a),q.z+h*Math.sin(q.beta)).sub(eye);
      const dist=Math.min(Math.hypot(q.x-x,q.z-z),temp.addScaledVector(ray,-temp.dot(ray)).length());
      if(dist<q.hitRadius*(.57+.43*(p.range??1))&&dist<best){best=dist;target=q}
    }
    return target;
  }
  function notice(text){s.notice=text;s.noticeTime=1.65}
  function nextSpot(direction=1){
    // Offset in the chosen rolling direction, skipping a centred site when
    // there is another one to inspect. The assist never performs a repair.
    const left=sites.filter(q=>!q.verified);
    if(!left.length)return;
    let best=Infinity,next=null;
    for(const q of left){
      const delta=wrap(-q.theta-s.roll)*direction;
      const d=delta>.075?delta:TAU+delta;
      if(d<best){best=d;next=q}
    }
    s.rollTarget=-next.theta;s.started=true;
    return next;
  }
  function step(p,dt,emit=()=>{}){
    if(s.comparing||s.done)return false;
    s.noticeTime-=dt;
    const fresh=p.active&&strokeId!==p.stroke;
    if(fresh){s.started=true;s.omega=0;s.rollTarget=null;strokeId=p.stroke}
    turnWheel(s,p,dt);
    if(!p.active||fresh||s.grabbed)held=null;
    const hover=(p.active||p.hover)&&!s.grabbed?pick(p):null;
    if(fresh&&hover&&p.tool!=='soap'&&!s.grabbed){
      held=new Stroke(hover,p);
      emit(p.tool==='pull'?'grip':p.tool==='cut'?'slice':'plug',.76,hover.x,hover.z);
    }
    if(held&&held.step(p,dt,emit)){
      notice(({pull:'钉子拔出，换补胎锥塞入胶条',patch:'胶条已压实，换刀横切余料',cut:'切口已平，再喷肥皂水复检'})[held.tool]);
      held=null;
    }
    chamber(s,dt);
    if(s.pumping&&(pumpTime-=dt)<=0){emit('pump',.56+.2*s.pressure/s.nominal,0,0);pumpTime=.24}
    soap.step(p,dt,emit);
    let progress=0,carried=null,opened=0;
    for(let i=0;i<sites.length;i++){
      const q=sites[i],m=models[i],working=held?.q===q;
      q.age+=dt;
      if(!working){
        q.tilt*=Math.exp(-dt*13);
        q.jaws*=Math.exp(-dt*22);
      }
      const loaded=working&&!q.pulled;
      const force=loaded?q.jaws*(.7+1.62*Math.sin(q.pull*2.81)+.96*Math.abs(q.tilt)):
        q.pulled&&!q.patched?-.87*Math.sin(q.patch*Math.PI):0;
      elastic(q,force,loaded?2.63*q.tilt:0,dt);
      // The metal jaws, the nail and the tread share a moving contact point.
      const ca=Math.cos(q.theta),sa=Math.sin(q.theta);
      const normalLift=q.lift*Math.cos(q.beta);
      m.mount.position.set(q.lx+normalLift*sa+q.shear*ca,q.ly+normalLift*ca-q.shear*sa,q.z+q.lift*Math.sin(q.beta));
      m.axis.rotation.z=-.236*q.tilt;
      m.flare.scale.setScalar(1+Math.abs(q.lift)*.085);
      m.shadow.scale.setScalar(3+4*(1-q.pull)+Math.abs(q.lift)*.42);
      const pop=q.pulled&&q.age<.41;
      if(pop)carried=q;
      m.nail.visible=!q.pulled||pop;
      m.nail.position.y=22.75*q.pull+(pop?19*(1-Math.exp(-q.age*19)):0);
      m.nail.rotation.y=q.spin+q.pull*.84+q.tilt*.22;
      m.nail.scale.setScalar(pop?1-ease((q.age-.30)/.11):1);
      m.plug.visible=q.patch>.03&&!q.trimmed;
      m.plug.scale.set(1+.22*q.patch,1.53-.87*q.patch,1+.22*q.patch);
      m.seal.visible=q.trimmed;
      if(q.pulled&&!q.patched)opened++;
      // A fresh post-cut impact starts the pressure test. Old lather or
      // an empty tyre cannot make an untested hole count as repaired.
      if(q.trimmed&&!q.verified){
        if(q.sprayHit&&p.tool==='soap'&&s.pressure>=40)q.fresh=1.55;
        q.fresh=Math.max(0,q.fresh-dt);
        if(q.fresh>0&&q.soap>.005&&q.flow===0&&s.pressure>=40){
          q.check=clamp(q.check+dt/1.02);
          if(q.check>=1){
            q.verified=true;
            emit('check',.78,q.x,q.z);notice('复检通过，滚动轮胎找下一处');
          }
        }else q.check=0;
      }
      progress+=.36*q.pull+.28*q.patch+.18*q.cut+.18*q.check;
    }
    s.deform();
    s.opened=opened;s.selected=held?.q||hover;s.working=!!held;
    s.done=sites.every(q=>q.verified);
    s.percent=s.done?100:Math.min(99,Math.floor(100*progress/sites.length+1e-6));
    const target=held?.q||(p.tool==='pull'&&carried)||hover;
    const pulling=p.tool==='pull';
    cutter.step(p.tool==='cut'?target:null,!!held&&p.tool==='cut',dt);
    tool.dock.visible=!!target&&(pulling||p.tool==='patch');
    if(tool.dock.visible){
      const q=target,m=models[sites.indexOf(q)];
      tool.dock.position.copy(m.mount.position);
      tool.dock.quaternion.copy(m.mount.quaternion);
      tool.pliers.visible=pulling;tool.patch.visible=!pulling;
      const hoverLift=held?.q===q?0:3.2;
      if(pulling){
        tool.dock.quaternion.multiply(m.axis.quaternion);
        tool.pivot.position.set(0,m.nail.position.y+1.91+(q.pulled?0:hoverLift),0);
        tool.pivot.rotation.set(-.78,-.63,0,'YXZ');
        tool.pivot.scale.copy(m.nail.scale);
        const opening=q.pulled?0:.32*(1-q.jaws);
        tool.jaws[0].rotation.z=-opening;tool.jaws[1].rotation.z=opening;
      }else{
        tool.pivot.scale.setScalar(1);tool.pivot.position.set(0,0,0);
        const pressure=ease((q.patch-.45)/.29),eject=ease((q.patch-.85)/.15);
        tool.pivot.rotation.set(-.135*(1-pressure),.41+pressure*.75,0,'YXZ');
        tool.push.position.y=hoverLift+6*(1-ease(q.patch/.25))-pressure*3.1+eject*20;
        tool.pad.position.y=9.52-5.81*pressure;
        tool.wad.visible=q.patch<.57;tool.wad.scale.setScalar(1-ease((q.patch-.23)/.33));
      }
    }
    if(s.done){s.pumping=false;s.omega=0;s.rollTarget=null;compare(false)}
    return true;
  }
  Object.assign(s,{id:ids[index],kind:index+14,tyre:true,reset,compare,step,eligible,pick,nextSpot});
  reset(seed);
  return s;
}
