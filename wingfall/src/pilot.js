import * as THREE from 'three';
import {exitMotion,footMotion} from './exit.mjs';

const V=THREE.Vector3, M=THREE.Matrix4, {sin,cos,PI}=Math;
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
const blend=(x,y,a)=>x+(y-x)*a;
const pivot=(x,y,z,rx,ry,rz)=>new M().makeTranslation(x,y,z)
  .multiply(new M().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'ZXY')))
  .multiply(new M().makeTranslation(-x,-y,-z));

// Upper and lower segments share a smooth 7 cm zone around each hinge.
function skin(object,weight,tipWeight=null){
  const records=[];
  object.traverse(o=>{
    if(!o.isMesh) return;
    const {position:p,normal:n}=o.geometry.attributes;
    const weights=new Float32Array(p.count),shoe=new Float32Array(p.count);
    for(let i=0;i<p.count;i++){
      weights[i]=weight(p.getX(i),p.getY(i));
      if(tipWeight) shoe[i]=tipWeight(p.getX(i),p.getY(i));
    }
    records.push({p,n,positions:p.array.slice(),normals:n.array.slice(),weights,shoe});
  });
  const a=new V(),b=new V();
  return (upper,lower,ankle)=>{
    for(const {p,n,positions,normals,weights,shoe} of records){
      for(let i=0;i<p.count;i++){
        const w=weights[i];
        a.fromArray(positions,i*3);
        if(w>0) b.copy(a).applyMatrix4(lower);
        a.applyMatrix4(upper);
        if(w>0) a.lerp(b,w);
        if(shoe[i])a.lerp(b.fromArray(positions,i*3).applyMatrix4(ankle),shoe[i]);
        p.setXYZ(i,a.x,a.y,a.z);
        a.fromArray(normals,i*3);
        if(w>0) b.copy(a).transformDirection(lower);
        a.transformDirection(upper);
        if(w>0) a.lerp(b,w).normalize();
        if(shoe[i])a.lerp(b.fromArray(normals,i*3).transformDirection(ankle),shoe[i]).normalize();
        n.setXYZ(i,a.x,a.y,a.z);
      }
      p.needsUpdate=n.needsUpdate=true;
    }
  };
}

// Air cells are pinned to the elbow, wrist and shin. A separate chord fraction
// for each fabric vertex preserves its original camber as these anchors move.
function fabric(mesh,side){
  const {position:p,uv}=mesh.geometry.attributes;
  const records=new Float32Array(p.count*15);
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i),k=i*15, span=.123+.704*u;
    const f=side?v+.116*sin(PI*v)*(u-.52):sat((.012-p.getY(i))/.895);
    const ax=side?span*side:-.099-.226*f;
    const ay=side?.524-.37*(span-.178):p.getY(i);
    const az=side?.012*sin(span*5.2):.012*cos(2*PI*f);
    const bx=side?side*(.178+.116*u):-ax;
    const by=side?-.33-.37*u:ay;
    const bz=side?.005:az;
    const frac=side?f:u;
    const camber=p.getZ(i)-blend(az,bz,frac);
    records.set([ax,ay,az,bx,by,bz,camber,side?ease((span-.438)/.08):ease((-ay-.37)/.09),
      ease((-by-.37)/.09),frac,sin(v*PI),sin(14*PI*u),cos(14*PI*u),side?u*.09*sin(PI*v)*side:0,ease((-by-.74)/.12)],k);
  }
  const a=new V(),b=new V(),tmp=new V(),l=new V(),dir=new V(),normal=new V();
  const shoulderAxis=new V(),tipAxis=new V(),thighAxis=new V(),calfAxis=new V();
  // Keep pressure waves shallow, with the largest deflection at the trailing edge.
  return (joints,spread,type,t,deploy,bank,brake,flow)=>{
    const left=joints[side||-1],right=joints[side||1];
    const slack=1-spread;
    const {cross,up,q,g,impulse,billow,retension=0,catchWing=0}=flow;
    const pressure=.81+.12*q+.07*brake+.21*billow;
    const force=.019*up+.013*cross*side+.012*g+.024*billow-.014*side*impulse;
    const ripple=.005+.006*Math.abs(up)+.003*Math.abs(cross)+.003*Math.abs(g)+.003*Math.abs(impulse);
    const sweep=Math.sin(t*3.1+side);
    const tipLoad=spread*(1-.11*side*bank-.21*side*catchWing);
    const deployment=Math.min(1,spread*1.63);
    shoulderAxis.set(0,0,1).transformDirection(side?left.arm:left.leg);
    tipAxis.set(0,0,1).transformDirection(side?left.wrist:left.foot);
    thighAxis.set(0,0,1).transformDirection(right.leg);
    calfAxis.set(0,0,1).transformDirection(right.foot);
    for(let i=0;i<p.count;i++){
      const k=i*15,u=uv.getX(i),v=uv.getY(i),frac=records[k+9],arc=records[k+10],thickness=records[k+6];
      a.fromArray(records,k);
      b.fromArray(records,k+3);
      if(side){
        tmp.copy(a).applyMatrix4(left.wrist);
        a.applyMatrix4(left.arm).lerp(tmp,records[k+7]);
        if(u>.88)a.lerp(tmp.fromArray(records,k).applyMatrix4(left.glove),smooth(.88,.974,u));
        // Once the canopy fills, the arm wing is unzipped and gathers at the waist.
        if(deploy>0){
          tmp.set(side*(.123+.105*u),.332-.32*u,.032+.039*records[k+11]).applyMatrix4(joints.spine);
          a.lerp(tmp,smooth(.02,.55,deploy));
        }
      }else{
        tmp.copy(a).applyMatrix4(left.foot);
        if(records[k+14])tmp.lerp(l.copy(a).applyMatrix4(left.ankle),records[k+14]);
        a.applyMatrix4(left.leg).lerp(tmp,records[k+7]);
      }
      tmp.copy(b).applyMatrix4(right.foot);
      if(records[k+14])tmp.lerp(l.copy(b).applyMatrix4(right.ankle),records[k+14]);
      b.applyMatrix4(right.leg).lerp(tmp,records[k+8]);
      // The cell thickness must follow the local fabric normal while the
      // forearms sweep. Leaving it on body Z makes a folded wing paper thin.
      normal.copy(shoulderAxis).lerp(tipAxis,records[k+7]);
      dir.copy(thighAxis).lerp(calfAxis,records[k+8]);
      normal.lerp(dir,frac).normalize();
      a.lerp(b,frac);
      // The gust moves from the leading edge toward the ankles. Only the
      // trailing panel is free to flap. Neither wrist nor cuff can detach.
      const wrinkle=sin(24*t-14*v+side*3.3+5*u);
      const wake=ripple*(.44+.62*v)*wrinkle+.004*sweep*records[k+12]
        +.019*billow*sin(11*v+3*side-18*t)*arc
        +.012*retension*cos(10*v+4*side-16*t)*arc;
      if(side){
        // A pressure front runs from the inlet to the trailing edge.
        const load=tipLoad*smooth(.0,.32,1.34*spread+.27-.88*v);
        a.x+=spread*(records[k+13]+type*side*u*arc);
        a.x+=slack*side*arc*(.019*records[k+12]-.04);
        a.y+=slack*arc*(.019*records[k+11]-.042);
        const camber=.036+brake*.048+.018*bank*side+wake+force+.031*retension-.043*catchWing*side;
        a.addScaledVector(normal,arc*(load*(camber+u*u*(.021*up+.018*cross*side+wake))
          +slack*(.026*records[k+11]+.011*wrinkle+.021)));
      }else{
        const mid=u*(1-u)*4;
        a.z+=mid*(spread*(.023+force)*arc+.022*slack*records[k+11]+wake*(.45+v));
        a.x+=mid*spread*v*(.023*cross+.009*wrinkle);
      }
      a.addScaledVector(normal,thickness*(.22+spread*pressure*.78)*(.93+.07*deployment));
      p.setXYZ(i,a.x,a.y,a.z);
    }
    p.needsUpdate=true;
    mesh.geometry.computeVertexNormals();
  };
}

const smooth=(a,b,x)=>ease((x-a)/(b-a));
const zero=new M();
const rotAt=(m,v)=>new V().copy(v).applyMatrix4(m);
function segment(a,b,start,end){
  const rot=new THREE.Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(),end.clone().sub(start).normalize());
  return new M().makeRotationFromQuaternion(rot).setPosition(start.clone().sub(a.clone().applyQuaternion(rot)));
}
// Solve for the forward pole of a two-link chain. The ankle is the target,
// and changing the strap angle rolls the sole about its toe before release.
function supportLeg(s,ankle,heelPitch){
  const hip=new V(s*.099,.012,.004),knee=new V(s*.212,-.412,-.013),heel=new V(s*.315,-.789,.014);
  const thigh=hip.distanceTo(knee),shin=knee.distanceTo(heel);
  const axis=ankle.clone().sub(hip);
  const length=Math.min(thigh+shin-.0001,axis.length());
  axis.normalize();
  const projection=(length*length+thigh*thigh-shin*shin)/(2*length);
  const pole=new V(s*.19,0,-1);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const bend=hip.clone().addScaledVector(axis,projection).addScaledVector(pole,Math.sqrt(Math.max(0,thigh*thigh-projection*projection)));
  const target=hip.clone().addScaledVector(axis,length);
  const upper=segment(hip,knee,hip,bend);
  const lower=segment(knee,heel,bend,target);
  const boot=new M().makeRotationFromEuler(new THREE.Euler(heelPitch,-s*.088,0,'YXZ'));
  boot.setPosition(target.sub(heel.applyMatrix4(boot)));
  return {leg:upper,foot:lower,ankle:boot};
}
function tweenRotation(a,b,anchor,at,h){
  const q=new THREE.Quaternion().setFromRotationMatrix(a);
  q.slerp(new THREE.Quaternion().setFromRotationMatrix(b),h);
  return new M().makeRotationFromQuaternion(q).setPosition(at.clone().sub(anchor.clone().applyQuaternion(q)));
}
function blendLegs(s,ground,air,h){
  const hip=new V(s*.099,.012,.004),knee=new V(s*.212,-.412,-.013),heel=new V(s*.315,-.789,.014);
  const leg=tweenRotation(ground.leg,air.leg,hip,hip,h);
  const foot=tweenRotation(ground.foot,air.foot,knee,rotAt(leg,knee),h);
  const ankle=tweenRotation(ground.ankle,air.ankle,heel,rotAt(foot,heel),h);
  return {leg,foot,ankle};
}

// Drive a short, close arm pump in the cabin. The elbow points aft and
// slightly outside the arm wing so the glove clears the rising knee.
function foldArm(s,spine,arm,wrist,weight,run,swing,crouch,launch,tuck,open){
  const a=new V(s*.187,.514,.004),b=new V(s*.478,.412,.005),c=new V(s*.773,.301,-.009);
  const shoulder=rotAt(spine,a);
  const forward=-s*swing*(1-crouch);
  const target=new V(
    s*(.335-.052*forward+.065*crouch+(.111+.054*s)*launch-.033*tuck),
    .091+.084*run+.135*forward+.015*crouch+.081*launch+.126*tuck,
    -.191-.31*forward+.388*crouch-(.308-.113*s)*launch-.302*tuck
  );
  // Hands follow the sternum during the tuck. Opening traces an arc out
  // from the chest instead of interpolating through the ribcage.
  if(tuck>0){
    const hold=new V(s*(.236+.022*s+.31*open),.426+.029*s+.031*open,-.248+.041*s+.082*open);
    target.lerp(hold.applyMatrix4(spine),tuck);
  }
  const axis=target.sub(shoulder);
  const upper=a.distanceTo(b),lower=b.distanceTo(c),span=Math.min(axis.length(),upper+lower-.009);
  axis.normalize();
  const along=(span*span+upper*upper-lower*lower)/(2*span);
  const pole=new V((.34+.57*tuck)*s,-.27-.24*tuck,1-.53*tuck);
  pole.addScaledVector(axis,-axis.dot(pole)).normalize();
  const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
  const hand=shoulder.clone().addScaledVector(axis,span);
  arm.copy(tweenRotation(arm,segment(a,b,shoulder,elbow),a,shoulder,weight));
  wrist.copy(tweenRotation(wrist,segment(b,c,elbow,hand),b,rotAt(arm,b),weight));
}

// Nine pressurized cells in an elliptical arch. The lines fan from two
// shoulder risers, keeping their upper ends on the inflating canopy.
function parachute(){
  const group=new THREE.Group(),canopy=new THREE.Group();
  group.add(canopy);
  const positions=[],colors=[],indices=[],cords=[];
  const swatches=[0x202833,0xff4710,0xff5e12,0xfffbde,0x131d27].map(c=>new THREE.Color(c));
  function airfoil(x,v,sign){
    const arc=x*.86, f=Math.abs(x), rake=.37*x*x;
    const scallop=.68+.32*Math.abs(sin(PI*(x+1)*4.5))**.48;
    const foil=sign*(.044+.24*sin(PI*(.15+.85*v))**.75)*scallop*(1-.26*f);
    const lift=.23*sin(PI*v)-.23*(1-v);
    return new V((4.68+foil)*sin(arc),(4.68+foil)*cos(arc)-4.68+lift,rake+(v-.48)*2.78*(1-.21*f*f));
  }
  for(let cell=0;cell<9;cell++){
    const stride=11, size=17*stride, offset=positions.length/3;
    const face=(a,b,c,d)=>indices.push(offset+a,offset+b,offset+c,offset+a,offset+c,offset+d);
    for(let side=0;side<2;side++){
      for(let j=0;j<=16;j++) for(let i=0;i<stride;i++){
        const x=(cell+i/10)*2/9-1,v=j/16;
        const point=airfoil(x,v,side?-1:1);
        positions.push(...point.toArray());
        const m=Math.min(cell,8-cell);
        const val=m===0?0:m===1?1:m===2?3:4;
        const c=swatches[j===0||j===16?0:j===14?3:j>10-Math.round(Math.abs(x)*6)?2:val];
        colors.push(c.r,c.g,c.b);
        if(i>0&&j>0){
          const n=side*size+j*stride+i;
          if(side) face(n-1,n-stride-1,n-stride,n);
          else face(n-1,n,n-stride,n-stride-1);
        }
      }
    }
    for(let i=1;i<=10;i++){
      const k=size-stride+i;
      face(k-1,k,k+size,k+size-1);
    }
    for(let j=1;j<=16;j++){
      for(const i of [0,10]){
        const k=j*stride+i;
        face(k-stride,k,k+size,k+size-stride);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const fabric=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.64}));
  fabric.castShadow=true;
  canopy.add(fabric);
  const segments=new THREE.BufferGeometry();
  for(let i=0;i<=9;i++){
    const x=i*2/9-1;
    for(const v of [.08,.35,.64,.88]){
      cords.push([Math.sign(x),airfoil(x,v,-1),v]);
    }
  }
  const p=new THREE.Float32BufferAttribute(new Float32Array(cords.length*12+36),3);
  segments.setAttribute('position',p);
  const lines=new THREE.LineSegments(segments,new THREE.LineBasicMaterial({color:0xe8e4da,transparent:true,opacity:.85}));
  lines.frustumCulled=false;
  group.add(lines);
  const P=new V();
  const risers=new THREE.Group();
  group.add(risers);
  const grip=new THREE.TorusGeometry(.049,.008,6,18),gripMat=new THREE.MeshStandardMaterial({color:0xffa208});
  const webbing=new THREE.CylinderGeometry(.009,.013,1,6),nylon=new THREE.MeshStandardMaterial({color:0x202833});
  const toggles=[-1,1].map(s=>{
    const ring=new THREE.Mesh(grip,gripMat),riser=new THREE.Mesh(webbing,nylon);
    risers.add(ring,riser);
    return {s,ring,riser};
  });
  const up=new V(0,1,0),arm=new V(),attach=new V(),tip=new V();
  function pose(k,time,bank,joints,body){
    group.visible=k>.018;
    if(!group.visible)return;
    const pull=ease(k*1.8),fill=ease((k-.18)/.82);
    canopy.scale.set(.065+.935*fill,.23+.77*fill,.095+.905*fill);
    canopy.position.set((.15*sin(time*1.1)-bank*.53)*fill,.407+5.86*pull,.42+2.35*sin(PI*sat(k))+.23*fill);
    canopy.rotation.set(.17*(1-fill)+.026*sin(time*1.5),.045*sin(time*1.25),.115*bank+.02*sin(time*.84));
    canopy.updateMatrix();
    body.updateMatrix();
    let n=0;
    for(const [s,tip,v] of cords){
      P.copy(tip).applyMatrix4(canopy.matrix);
      const r=.21*s, y=.63+.58*pull, z=.14+.32*(v-.5);
      const x1=blend(r,P.x,.44),y1=blend(y,P.y,.44),z1=blend(z,P.z,.44);
      p.setXYZ(n++,r,y,z);
      p.setXYZ(n++,x1,y1,z1);
      p.setXYZ(n++,x1,y1,z1);
      p.setXYZ(n++,P.x,P.y,P.z);
    }
    for(const s of [-1,1])for(const v of [.08,.88]){
      attach.set(s*.137,.467,.122).applyMatrix4(joints.spine).applyMatrix4(body.matrix);
      p.setXYZ(n++,attach.x,attach.y,attach.z);
      p.setXYZ(n++,s*.21,.63+.58*pull,.14+.32*(v-.5));
    }
    risers.visible=k>.27;
    for(const {s,ring,riser} of toggles){
      attach.set(s*.137,.467,.122).applyMatrix4(joints.spine).applyMatrix4(body.matrix);
      tip.set(s*.21,.63+.58*pull,.14);
      riser.position.copy(attach).lerp(tip,.5);
      riser.scale.y=attach.distanceTo(tip);
      riser.quaternion.setFromUnitVectors(up,tip.clone().sub(attach).normalize());
      arm.set(s*.886,.288,-.018).applyMatrix4(joints[s].glove).applyMatrix4(body.matrix);
      ring.position.copy(arm);
      ring.rotation.z=s*.5;
      tip.copy(airfoil(s*.95,.99,-1)).applyMatrix4(canopy.matrix);
      p.setXYZ(n++,arm.x,arm.y,arm.z);
      p.setXYZ(n++,tip.x,tip.y,tip.z);
    }
    p.needsUpdate=true;
  }
  return {group,pose};
}

export function createPilot(gltf){
  const root=new THREE.Group(),body=gltf.scene;
  const canopy=parachute();
  root.add(body,canopy.group);
  const find=name=>body.getObjectByName(name);
  const head=find('Helmet'),pack=find('Pack');
  const eye=new THREE.Object3D();
  eye.position.set(0,.776,-.161);
  head.add(eye);
  const recolour=[];
  body.traverse(m=>{
    if(!m.isMesh)return;
    m.castShadow=true;
    m.receiveShadow=true;
    m.frustumCulled=false;
    const col=m.geometry.attributes.color;
    if(m.material.name==='Ion visor'){
      m.material.envMapIntensity=1.8;
      m.material.side=THREE.DoubleSide;
      return;
    }
    const ids=[];
    for(let i=0;i<col.count;i++){
      const r=col.getX(i),g=col.getY(i),b=col.getZ(i);
      if(r>.38&&g<.23&&b<.044) ids.push([i,r,g,b]);
    }
    if(ids.length)recolour.push({col,ids});
  });
  const sides=[-1,1],limbs={},joints={};
  for(const s of sides){
    const name=s<0?'L':'R';
    limbs[s]={
      arm:skin(find('Arm'+name),x=>ease((s*x-.438)/.08),x=>ease((s*x-.752)/.051)),
      leg:skin(find('Leg'+name),(x,y)=>ease((-y-.367)/.088),(x,y)=>ease((-y-.736)/.099)),
      cloth:fabric(find('Wing'+name),s)
    };
  }
  const tail=fabric(find('WingTail'),0);
  let suit=0;
  function setSuit(index){
    suit=index===1||index===2?index:0;
    for(const {col,ids} of recolour){
      for(const [i,r,g,b] of ids){
        if(suit===1)col.setXYZ(i,b,.33*r+g*1.8,r);
        else if(suit===2)col.setXYZ(i,r,.57*r+1.4*g,b);
        else col.setXYZ(i,r,g,b);
      }
      col.needsUpdate=true;
    }
  }
  // Split the torso between the pelvis, lumbar and upper thoracic joints.
  // This keeps the hip webbing close to both thighs in a loaded turn.
  const chest=skin(find('Body'),(x,y)=>smooth(.008,.19,y),(x,y)=>smooth(.16,.364,y));

  const mount=(o,m)=>m.decompose(o.position,o.quaternion,o.scale);
  // The model origin is at the pelvis, but a tucked body rotates about
  // a moving mass centre. Approximate it from the posed limb segments.
  // Only the rig is corrected, leaving the aerodynamic trajectory intact.
  const mass=new V(),point=new V(),correction=new V(),inverse=new THREE.Quaternion();
  const weigh=(x,y,z,joint,share)=>mass.addScaledVector(point.set(x,y,z).applyMatrix4(joint),share);
  function centreTuck(age){
    const active=smooth(.002,.17,age)*(1-smooth(1.54,2.28,age));
    if(active<=0)return;
    head.updateMatrix();
    mass.set(0,0,0);
    weigh(0,.78,-.016,head.matrix,.078);
    weigh(0,.39,.023,joints.spine,.34);
    weigh(0,.12,.01,joints.spine,.149);
    for(const s of sides){
      const j=joints[s];
      weigh(s*.187,.514,.004,j.arm,.01);
      weigh(s*.478,.412,.005,j.arm,.028);
      weigh(s*.90,.272,-.019,j.glove,.015);
      weigh(s*.099,.012,.004,j.leg,.066);
      weigh(s*.212,-.412,-.013,j.leg,.065);
      weigh(s*.315,-.789,.014,j.foot,.0325);
    }
    mass.applyQuaternion(body.quaternion).add(body.position);
    const fall=smooth(.01,.95,age),prone=smooth(.25,1.62,age);
    correction.set(.018*(1-fall),.139-.171*fall,.092-.233*prone);
    correction.applyQuaternion(inverse.copy(root.quaternion).invert());
    body.position.addScaledVector(correction.sub(mass),.91*active);
  }
  function update({fly=0,chute=0,bank=0,dive=0,time=0,first=false,age=fly>0?2*fly:-3,look=bank,wind={}}={}){
    const speed=sat(dive),brake=sat(-dive);
    const deploy=smooth(.05,.91,chute),free=1-deploy;
    const level=sat(fly)*free,idle=1-sat(fly);
    const type=[0,-.074,.058][suit];
    const breath=sin(time*2.29)+.35*sin(time*4.21+.28);
    const q=Math.min(1.6,Math.max(.03,wind.pressure??1));
    const cross=wind.lateral??0,up=wind.vertical??0,g=(wind.load??1)-1;
    // Different parts of the body react at different times. The first pressure
    // shift goes into the shoulder, then the hip follows the accumulated roll.
    const {lag=bank,rate=0,impulse=0,tilt:command=bank,recover=0,
      barrel=0,spinPhase=1,catchWing=0,shift=0,heave=0,hips:pelvis=lag,inlet=0}=wind.motion||{};
    const shoulders=Math.tanh((.31*bank+.69*command+.23*catchWing)*1.25);
    const hips=Math.tanh((.55*pelvis+.32*lag+.13*bank-.19*impulse)*1.18);
    const tension=Math.min(1.3,.58+.26*q+.21*g);
    const loaded=Math.abs(hips)*level*tension;
    const retension=Math.tanh(1.87*Math.abs(command-lag)+.46*Math.abs(rate));
    const counter=rate*bank<0?Math.abs(rate*bank):0;
    const rollFold=Math.abs(barrel);
    const crest=(a,b,c,d)=>smooth(a,b,age)*(1-smooth(c,d,age));
    const compact=crest(.12,.525,.762,1.185);
    const unwrap=crest(.71,1.145,1.21,1.675);
    const billow=crest(1.28,1.72,1.73,2.08)-.45*crest(1.74,2.11,2.13,2.58);
    const flow={cross,up,q,g,impulse,billow,retension,catchWing};
    const gust=sin(time*4.25)+.44*sin(time*7.12+1.2)+.14*sin(time*17.8);
    const load=smooth(-1.90,-1.48,age);
    const {plank,rise,sway,swing,beat,run}=exitMotion(age);
    const crouch=smooth(-.345,-.144,age)*(1-smooth(-.134,.012,age));
    const tip=smooth(-.147,.035,age);
    const launch=smooth(-.159,.094,age)*(1-smooth(.183,.64,age));
    const tuck=crest(.14,.48,.708,1.353);
    const settle=smooth(.96,1.52,age)*(1-smooth(1.54,2.43,age));

    const tug=sin(PI*sat(chute))**2;
    const lookDown=sin(time*.8+.4);
    const scan=(.105*sin(time*.94)+.075*sin(time*1.61+.94))*(1-load);
    const xOffset=idle*(1-smooth(.06,.51,age))*(.018*sin(time*1.89)-.015-.031*launch);
    const yOffset=idle*(-.089+.006*breath-.014*run-.109*crouch+.097*tip);
    const zOffset=idle*(.026+.031*crouch-.076*smooth(-.158,.23,age));
    body.position.set(xOffset,yOffset,zOffset);
    // The chest tips into the relative wind first. The hips trail before
    // the legs extend. Canopy line stretch rocks the body under the harness.
    body.rotation.set(-1.569*level+.205*deploy+.18*tug-.104*launch*smooth(0,.18,age)-.05*tuck+.082*unwrap+(.012*gust+.018*up+.024*g-.071*billow+.036*loaded)*level,
      (-.028*hips+.041*impulse+.014*cross)*level+.09*deploy*sin(time*1.65),
      (-.014*gust+.017*cross+.047*hips+.065*impulse)*level+.048*deploy*sin(time*1.5),'YXZ');
    pack.visible=head.visible=!first;
    const thoraxX=(-.25-.154*load-.278*crouch+.013*breath-.112*launch-.069*tuck+.044*beat)*idle
      +(.13+.136*brake-.112*speed+.008*breath+.012*gust+.054*settle+.031*up-.041*g+.036*billow-.086*loaded+.078*heave-.083*retension+.124*counter)*level
      -.493*compact+.143*unwrap-.055*inlet-.097*deploy-.18*tug-.13*rollFold;
    const thoraxY=(-.093+scan*.36+.21*crouch-.33*launch+.077*tuck-.184*swing)*idle
      +(.156*shoulders+.088*shift+.152*catchWing+.048*impulse+.021*gust+.034*cross)*level
      +.24*compact-.165*unwrap-.026*deploy*bank+.175*barrel;
    const thoraxZ=(.036*lookDown-.053*load+.067*tuck+.059*swing)*idle
      -(.211*shoulders+.082*shift+.092*impulse+.028*cross)*level-.116*compact+.047*unwrap+.027*deploy*gust;
    const lowerBack=pivot(0,.051,.004,.45*thoraxX,.35*thoraxY-.057*impulse,.41*thoraxZ);
    const spine=lowerBack.clone().multiply(pivot(0,.255,.006,.55*thoraxX,.65*thoraxY+.057*impulse,.59*thoraxZ));
    joints.spine=spine;
    chest(zero,lowerBack,spine);
    mount(pack,spine);
    const spot=crest(.684,1.12,1.18,1.56);
    const tiltHead=(.225+.27*crouch+.245*launch+.174*tuck-.073*lookDown-.028*beat)*idle
      +(1.14-.116*speed+.056*brake+.016*gust-.033*up+.075*Math.abs(shoulders)+.074*counter)*level-.21*deploy+.016*breath
      -.163*compact+.279*spot-.13*billow;
    const headYaw=(scan+.16*crouch-.56*launch+.198*tuck+.14*swing)*idle
      -(.50*look+.151*shoulders+.21*catchWing+.034*sin(time*2.66)+.046*cross)*level+.132*compact-.32*spot-.24*bank*deploy-.128*barrel;
    const headTilt=.21*bank*level+.081*impulse-.018*sin(time*2.08)+.111*tuck-.13*unwrap;
    const headJoint=new M().makeTranslation(0,.772,-.026+.047*level)
      .multiply(new M().makeRotationFromEuler(new THREE.Euler(tiltHead,headYaw,headTilt,'YXZ')))
      .multiply(new M().makeTranslation(0,-.772,.026));
    mount(head,spine.clone().multiply(headJoint));
    for(const s of sides){
      const tilt=s*shoulders;
      const trailing=s*hips;
      const inside=Math.max(0,tilt);
      const insideLeg=Math.max(0,trailing);
      const press=s*catchWing;
      const drag=s*impulse;
      const rolling=s*barrel;
      const tuckArm=rollFold*(rolling>0?1-smooth(.32,.61,spinPhase):.79);
      // The right wing is last to open. The forearm catches the air
      // behind the upper arm; the wrist and wingtip settle last.
      const arrival=age-.071*s-.044*inlet;
      const strain=s*shift+.24*heave;
      const snap=crest(1.10+.09*s,1.447+.09*s,1.49+.09*s,1.86+.09*s)
         -.43*crest(1.55+.09*s,1.89+.09*s,1.90+.09*s,2.21+.09*s);
      const micro=.013*sin(time*5.02+1.2*s)+.008*sin(time*8.72+2.8*s)+.023*cross*s+.021*up;
      const open=smooth(.719,1.427,arrival);
      const pressure=smooth(.99,1.681,arrival)*(1-.415*tuckArm);
      const wing=open*free;
      const sweepReady=-.97+.029*breath+.039*s+.31*crouch+(.462+.195*s)*launch+.26*s*tuck-.16*run;
      const sweepAir=-.104+type*.77-.117*speed+.081*brake-.063*tilt-.029*inside-.119*press-.083*drag
        +.085*settle+micro+.054*g-.093*strain-.079*inside*loaded+.158*snap-.427*tuckArm+.077*retension;
      const sweep=blend(sweepReady,sweepAir,open);
      const reachReady=.14+.071*s+.04*lookDown-.92*crouch+.72*launch-.41*s*launch-.33*run-.586*s*swing;
      const reachAir=-.133+.059*tilt+.132*press+.044*drag+.073*brake-.07*speed+.012*gust-.073*settle
        +.048*up-.052*g+.064*heave+.073*strain+.032*s*cross-.138*snap-.078*retension+.094*rolling;
      const reach=blend(reachReady,reachAir,open);
      const elbowReady=.49+.093*s+.16*crouch+.28*launch-.17*s*launch+.36*run-.111*s*swing;
      const elbowAir=.192+.092*speed-.062*brake+.134*inside+.14*press-.094*drag+micro*.82-.167*snap
        +.126*retension+.116*strain+.46*rolling;
      const elbow=blend(elbowReady,elbowAir,smooth(.94,1.504,arrival));
      const pitchArm=(.036+.058*tilt+.092*up)*level;
      const socket=spine.clone().multiply(pivot(s*.06,.498,.015,0,
        (.102*catchWing+.052*impulse-.041*s*loaded)*wing,
        s*(.134*snap-.105*tuck-.094*drag+.046*loaded)));
      const arm=socket.clone().multiply(pivot(s*.187,.514,.004,pitchArm,s*blend(reach,.126+.055*tilt,deploy),s*blend(sweep,.846-.26*tilt+.058*gust,deploy)));
      const wrist=arm.clone().multiply(pivot(s*.478,.412,.005,0,s*blend(elbow,.298+.19*tilt,deploy),
        s*blend((.026-.061*inside-.068*drag+.084*retension-.126*tuckArm)*wing-.074*tuck,1.13-.13*tilt,deploy)));
      const folding=smooth(-1.88,-1.49,age)*(1-smooth(.698+.09*s,1.24+.089*s,age));
      if(folding>0){
        const backswing=smooth(-.386,-.203,age)*(1-smooth(-.202,.049,age));
        foldArm(s,socket,arm,wrist,folding,run,swing,backswing,launch,tuck,open);
      }
      const glove=wrist.clone().multiply(pivot(s*.773,.301,-.009,
        .13*wing*tilt+.126*press-.151*tuck,s*(-.142*idle+.073*level*tilt+.081*deploy+.073*inside*wing+.095*press),
        s*(.148*idle-.059*speed+.019*gust*wing+.086*snap-.075*drag-.072*tuckArm)));
      // In the exit frame the right knee breaks free first. The other foot
      // bears the final push, leaving a staggered silhouette against the sky.
      const lead=s>0?1:0;
      const release=s>0?smooth(-.235,-.046,age)*(1-smooth(.085,.29,age)):0;
      const gather=crest(.208-.086*lead,.68-.12*lead,.732+.091*lead,1.31+.171*lead);
      const draw=(1.095+.115*lead)*gather+(.576*lead-.215)*launch+.544*release;
      const kick=crest(.948+.164*lead,1.33+.164*lead,1.34+.164*lead,1.81+.142*lead);
      const trim=(.124+.112*brake+.063*trailing+.036*insideLeg-.065*speed+.5*micro-.033*up+.026*s*cross
        -.162*kick-.102*strain+.23*drag-.066*press+.104*retension+.212*rolling+.16*rollFold)*level;
      const thigh=draw+trim+deploy*(.44+.1*s+.082*gust)+.18*tug;
      const heelTuck=crest(.23-.074*lead,.678-.091*lead,.846+.104*lead,1.483+.149*lead);
      const knee=-.18*idle-.79*release-(1.644+.096*lead)*heelTuck-(.38+.98*lead)*launch
        +(-.178-.14*brake-.103*insideLeg+.074*kick+.042*speed+.62*micro+.053*up-.059*g
         -.209*drag+.118*strain-.053*inlet-.157*retension-.253*rollFold)*level+deploy*(-.81-.16*s+.061*gust)-.35*tug;
      const fold=blend(-.144+.026*tuck,type*.36-.042*speed-.022*trailing+.031*brake+micro*.35+.066*kick
        -.11*drag-.128*rollFold,smooth(.984+.071*s,1.67+.081*s,age));
      const leg=pivot(s*.099,.012,.004,thigh,(.041*s-.124*hips+.058*impulse+.062*shift)*level,s*blend(fold,-.116,deploy));
      const foot=leg.clone().multiply(pivot(s*.212,-.412,-.013,knee,0,0));
      const point=smooth(.963+.124*lead,1.79+.163*lead,age);
      const ankle=foot.clone().multiply(pivot(s*.315,-.789,.014,-.358*idle+level*(-.64-.656*point+.067*brake+.086*trailing+micro+.029*insideLeg-.133*billow+.082*drag)+.202*deploy,-s*.053,s*(-fold+.063+.095*drag)));
      let lower={leg,foot,ankle};
      const airborne=smooth(s>0?-.122:0,s>0?.062:.348,age);
      if(airborne<1){
        const shoe=footMotion(s,age);
        const footGoal=new V(s*.119+sway,shoe.y-rise,shoe.z-plank).sub(body.position);
        lower=blendLegs(s,supportLeg(s,footGoal,shoe.pitch),lower,airborne);
      }
      joints[s]={arm,wrist,glove,...lower};
      limbs[s].arm(arm,wrist,glove);
      limbs[s].leg(lower.leg,lower.foot,lower.ankle);
      limbs[s].cloth(joints,pressure*free*(1-.082*speed),type,time,deploy,bank,brake,flow);
    }
    tail(joints,smooth(1.11,1.947,age)*free*(1-.35*rollFold),type,time,deploy,bank,brake,flow);
    centreTuck(age);
    canopy.pose(chute,time,bank,joints,body);
  }

  update();
  return {root,eye,update,setSuit};
}
