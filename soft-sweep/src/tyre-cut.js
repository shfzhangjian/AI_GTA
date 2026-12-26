import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const material=(color,roughness=.4,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function add(g,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);
  m.position.set(x,y,z);g.add(m);return m;
}
function bar(g,mat,w,h,d,f,x,y,z){
  return add(g,new RoundedBoxGeometry(w,h,d,3,f),mat,x,y,z);
}
function plate(g,mat,contour,y,depth,bevel){
  const path=new T.Shape();
  contour.forEach(([x,z],i)=>i?path.lineTo(x,-z):path.moveTo(x,-z));
  path.closePath();
  const shape=new T.ExtrudeGeometry(path,{depth,bevelEnabled:!!bevel,
    bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:6});
  const p=add(g,shape,mat,0,y);p.rotation.x=-Math.PI*.5;
  return p;
}
function screw(g,col,x,y,z){
  add(g,new T.CylinderGeometry(.91,.97,.39,16),col.silver,x,y,z);
  for(let i=0;i<2;i++){
    const slot=add(g,new T.BoxGeometry(1.18,.055,.23),col.black,x,y+.185,z);
    slot.rotation.y=i*Math.PI/2+.42;
  }
}
function knifeModel(col){
  const knife=new T.Group(),grip=new T.Group();knife.add(grip);
  knife.name='折刃美工刀';
  const polymer=material(0xf8a52b,.44),core=material(0x242a2d,.64);
  const brushed=material(0xb5bdc2,.31,.86);
  const sharp=material(0xf5f9fa,.155,.93);
  const groove=material(0x64696f,.6,.64);
  // Flat side of a snap-off blade, scored joints, and an inclined ground edge.
  plate(knife,brushed,[[-24,-.94],[-19.4,-8],[7,-8],[7,-.94]],.015,.49,.027);
  const edge=new T.BufferGeometry();
  edge.setAttribute('position',new T.Float32BufferAttribute([
    -24.61,0,0, 7,0,0, 7,.545,-.97, -24,.545,-.97,
    -24.61,-.02,0, 7,-.02,0, 7,.025,-.97, -24,.025,-.97
  ],3));
  edge.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,3,7,0,7,4]);edge.computeVertexNormals();
  add(knife,edge,sharp);
  for(let i=0;i<3;i++){
    const x=-18.3+i*6.8;
    const score=add(knife,new T.BoxGeometry(8.25,.045,.095),groove,x+2.34,.52,-4.52);
    score.rotation.y=.989;
    const shine=score.clone();shine.material=sharp;shine.position.x+=.13;
    knife.add(shine);
  }
  // Retractable steel carrier and moulded case with a recessed ratchet.
  grip.rotation.z=.127;
  plate(grip,col.steel,[[-1,-8.64],[11,-8.64],[11,-.17],[1,-.17],[-1,-1.6]],-.44,1.63,.12);
  plate(grip,core,[[1,-8],[4,-9.25],[35,-9.25],[47,-7.4],[48,-2.2],[39,.77],[3,.77],[1,-.45]],-.86,3.1,.58);
  plate(grip,polymer,[[2.3,-8.45],[24,-8.78],[34,-8.48],[43,-7.5],[45.46,-5.1],[44,-1.33],
    [39,.16],[27,.16],[18,-.6],[6,.02],[3,-.39]],1.1,2.6,.58);
  bar(grip,core,17.5,3.86,9.31,1.6,34.1,3.07,-4.35);
  for(let i=0;i<8;i++){
    const rib=bar(grip,col.grip,1.13,1.09,8.92,.52,27.8+i*1.77,4.82,-4.32);
    rib.rotation.y=-.17;
  }
  bar(grip,col.black,19.5,.65,3.94,.28,15.14,4.15,-4.32);
  for(let i=0;i<12;i++)bar(grip,groove,.56,.31,3.14,.13,6.6+i*1.48,4.53,-4.3);
  bar(grip,core,8.4,2.1,5.1,.91,13.7,5.37,-4.29);
  for(let i=0;i<5;i++)bar(grip,col.grip,.7,.72,4.6,.28,10.95+i*1.36,6.41,-4.29);
  for(const z of [-1.4,-7.3])screw(grip,col,4,4.15,z);
  const eye=add(grip,new T.TorusGeometry(1.48,.44,8,28),col.steel,45.3,2.81,-4.39);
  eye.rotation.x=Math.PI/2;
  add(grip,new T.CylinderGeometry(1.26,1.26,.3,24),core,45.3,2.84,-4.39);
  return knife;
}

// Twin strands of sticky tyre cord. The body origin is at the centre of
// mass, so a severed piece tumbles about its centre rather than its cut end.
function cordModel(col,i){
  const g=new T.Group();
  g.name='溢出胶条';
  for(let side=-1;side<=1;side+=2){
    const pts=[];
    for(let j=0;j<=21;j++){
      const t=j/21,a=t*7.2+i;
      pts.push(new T.Vector3(side*(.68+1.23*t*t)+Math.sin(a)*.23,
        -3.82+t*(7.66+side*.42),Math.cos(a)*.24+side*.12+.92*t*t));
    }
    const curve=new T.CatmullRomCurve3(pts);
    add(g,new T.TubeGeometry(curve,24,.77,9,false),col.rope);
    const braid=[];
    for(let j=0;j<=82;j++){
      const t=j/82,a=t*33.2+side;
      const p=curve.getPoint(t);
      p.x+=Math.cos(a)*.766;p.z+=Math.sin(a)*.766;braid.push(p);
    }
    add(g,new T.TubeGeometry(new T.CatmullRomCurve3(braid),85,.118,5,false),col.tan);
    const end=pts[pts.length-1];
    add(g,new T.SphereGeometry(.75,12,8),col.rope,end.x,end.y,end.z);
  }
  return g;
}

export function createCutter(s,models,col){
  const knife=knifeModel(col),fragments=new T.Group();s.root.add(fragments);
  const tails=models.map((m,i)=>{
    const cord=cordModel(col,i);m.mount.add(cord);
    return {cord,mount:m.mount,vel:new T.Vector3(),spin:new T.Vector3(),cut:false,
      moving:false,age:0,offset:Math.sin(i*4.72)*.36};
  });
  let current=null,exit=0,hidden=false;
  const axis=new T.Vector3(),n=new T.Vector3(),rot=new T.Quaternion(),inv=new T.Matrix4();
  const contact=new T.Vector3(),along=new T.Vector3(),across=new T.Vector3(),delta=new T.Vector3();
  const surfaceVelocity=new T.Vector3();
  function reset(){
    current=null;exit=0;hidden=false;
    knife.visible=false;fragments.visible=true;
    for(const f of tails){
      f.mount.add(f.cord);f.cord.visible=false;
      f.cord.position.set(0,4.5,0);f.cord.scale.setScalar(1);
      f.cord.rotation.set(0,f.offset,0);
      f.cut=f.moving=false;f.age=0;
    }
  }
  function hide(value){
    hidden=!!value;
    fragments.visible=!hidden;
    if(hidden)knife.visible=false;
    for(let i=0;i<tails.length;i++){
      const f=tails[i],q=s.sites[i];
      f.cord.visible=!hidden&&(f.cut||q.patch>.35);
    }
  }
  function launch(f,i){
    const g=f.cord;
    // Detach in workspace coordinates, retaining the last pose even when the
    // wheel was being rotated immediately before the blade broke through.
    s.root.updateWorldMatrix(true,false);
    g.updateWorldMatrix(true,false);
    inv.copy(s.root.matrixWorld).invert().multiply(g.matrixWorld);
    fragments.add(g);inv.decompose(g.position,g.quaternion,g.scale);
    g.visible=true;
    const side=s.sites[i].z<0?-1:1;
    // The broad blade carries the clipped end towards the nearer shoulder.
    // Use the mount normal, not the bend of the loose fibres, for launch.
    inv.copy(s.root.matrixWorld).invert().multiply(f.mount.matrixWorld);
    rot.setFromRotationMatrix(inv);
    f.vel.set((-46-14*Math.sin(i))*side,169+8*Math.cos(i),side*193).applyQuaternion(rot);
    f.spin.set(8+3*Math.sin(i),6.3,-12+i);
    f.vel.x+=(s.omega||0)*(g.position.y-(s.axle??s.radius));
    f.vel.y-=(s.omega||0)*g.position.x+(s.sinkSpeed||0);
    f.moving=f.cut=true;f.age=0;
  }
  function loadedPoint(theta,z,r,out){
    s.surfacePoint(theta,z,r,out);
    const c=Math.cos(s.roll||0),b=Math.sin(s.roll||0),dy=out.y-s.radius;
    return out.set(c*out.x+b*dy,(s.axle??s.radius)+c*dy-b*out.x,out.z);
  }
  // Free pieces stay in world space. The spindle drops under load and a
  // point on the compressed contact patch no longer lies on a radial ray.
  function treadGap(p){
    const y=p.y-(s.axle??s.radius),r=Math.hypot(p.x,y),roll=s.roll||0;
    if(Math.abs(p.z)>71||r<1||r>s.radius+10)return Infinity;
    let theta=Math.atan2(p.x,y)-roll,z=p.z;
    if(s.surfacePoint&&y<0&&p.y<14){
      // Project onto the smooth deformed belt before looking up the groove.
      // Sampling the groove during this iteration would snag the fragment
      // on the vertical step between neighbouring tread blocks.
      for(let j=0;j<3;j++){
        loadedPoint(theta,z,s.crown(z),contact);
        loadedPoint(theta+.001,z,s.crown(z),along).sub(contact);
        loadedPoint(theta,z+.1,s.crown(z+.1),across).sub(contact);
        if(j===2)break;
        delta.subVectors(p,contact);
        theta+=.001*delta.dot(along)/Math.max(.001,along.lengthSq());
        z+=.1*delta.dot(across)/Math.max(.001,across.lengthSq());
      }
      if(Math.abs(z)>63)return Infinity;
      n.crossVectors(across,along).normalize();
      loadedPoint(theta,z,s.radialAt?.(theta,z)??s.crown(z),contact);
    }else{
      if(Math.abs(z)>63)return Infinity;
      const level=(s.radialAt?.(theta,z)??s.crown(z))-(s.loss||0);
      n.set(p.x/r,y/r,.00168*z+.3*(z/63)**7).normalize();
      contact.set(p.x*level/r,(s.axle??s.radius)+y*level/r,z);
    }
    const omega=s.omega||0;
    surfaceVelocity.set(omega*(contact.y-(s.axle??s.radius)),-omega*contact.x-(s.sinkSpeed||0),0);
    return delta.subVectors(p,contact).dot(n)-(1.14+Math.abs(axis.dot(n))*3.42);
  }
  function flight(f,dt){
    const g=f.cord,p=g.position,v=f.vel;
    const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
    for(let i=0;i<steps;i++){
      v.y-=930*h;
      p.addScaledVector(v,h);
      const spin=f.spin.length();
      if(spin>.1){
        axis.copy(f.spin).multiplyScalar(1/spin);
        rot.setFromAxisAngle(axis,spin*h);
        g.quaternion.premultiply(rot);
      }
      axis.set(0,1,0).applyQuaternion(g.quaternion);
      let gap=treadGap(p);
      const desk=p.y-(.94+Math.abs(axis.y)*3.6);
      if(desk<gap){n.set(0,1,0);gap=desk;surfaceVelocity.set(0,0,0)}
      if(gap<0){
        p.addScaledVector(n,-gap);
        const approach=v.dot(n)-surfaceVelocity.dot(n);
        if(approach<0){
          v.addScaledVector(n,-1.34*approach);
          v.lerp(surfaceVelocity,.16);f.spin.multiplyScalar(.76);
        }
        if(desk<.1&&Math.abs(v.y)<5){v.y=0;v.multiplyScalar(.82);f.spin.multiplyScalar(.91)}
      }
    }
    f.age+=dt;
    if(f.age>2.8||f.age>.55&&v.lengthSq()<5&&f.spin.lengthSq()<1)f.moving=false;
  }
  function step(target,active,dt){
    if(hidden)return false;
    let moving=false;
    const index=target?s.sites.indexOf(target):-1;
    for(let i=0;i<tails.length;i++){
      const q=s.sites[i],f=tails[i],g=f.cord;
      if(!f.cut){
        const progress=q.trimmed||q.patched?1:smooth((q.patch-.35)/.38);
        g.visible=progress>.005;
        if(g.visible){
          const bind=smooth((q.cut-.52)/.46);
          g.scale.set(.84+.16*progress,progress*(1-bind*.09),.84+.16*progress);
          const side=q.z<0?-1:1;
          g.position.set(-.58*bind*side,.72+3.82*g.scale.y,bind*.78*side);
          g.rotation.set(.28*bind*side,f.offset,.134*bind*side);
        }
        if(q.trimmed){launch(f,i);current=i;exit=.245}
      }
      if(f.moving){flight(f,dt);moving=true}
    }
    if(index>=0&&!target.trimmed&&target.patched){current=index;exit=0}
    else if(exit<=0)current=null;
    knife.visible=current!==null;
    if(knife.visible){
      const q=s.sites[current],f=tails[current];
      if(knife.parent!==f.mount)f.mount.add(knife);
      const cut=clamp(q.cut||0),hover=!active&&exit<=0;
      const approach=smooth(cut/.22),draw=smooth((cut-.18)/.82);
      const lift=exit>0?smooth(1-exit/.245):0,side=q.z<0?-1:1;
      knife.position.set((18.1-11.6*draw-lift*4)*side,
        .93+(hover?4.9:(1-approach)*3.45)+lift*10,
        (-5.4+6.92*draw+lift*11)*side);
      knife.rotation.set(-.038,(side<0?Math.PI:0)+.058*(1-draw),.018+lift*.26,'YXZ');
      exit=Math.max(0,exit-dt);moving=true;
    }
    return moving;
  }
  reset();
  return {step,reset,hide};
}
