import * as THREE from 'three';
import data from '../assets/hero.bin';

const { sin, cos, exp, max, min } = Math;
const mix = THREE.MathUtils.lerp;
const clamp = v => max(0, min(1,v));
const size = new DataView(data.buffer, data.byteOffset).getUint32(0,true);
const parts = JSON.parse(new TextDecoder().decode(data.subarray(4,4+size)));
const lut = Float32Array.from({length:256}, (_,i)=> new THREE.Color(i<<16).r);

// Indexed meshes copied from the Blender costume. Each local origin becomes
// a joint in the simple forward-kinematics rig below.
function geometry(label, x, y, z) {
  const [n, count, offset] = parts[label];
  const addr = data.byteOffset + 4 + size + offset;
  const raw = new DataView(data.buffer, addr, 12*n), origin=[x,y,z];
  const p = new Float32Array(3*n), normal = new Float32Array(3*n), color = new Float32Array(3*n);
  for(let i=0;i<n;i++){
    for(let j=0;j<3;j++) {
      p[i*3+j] = raw.getInt16(i*12+j*2,true)*.0001-origin[j];
      normal[i*3+j] = raw.getInt8(i*12+j+6)/127;
      color[i*3+j] = lut[raw.getUint8(i*12+j+9)];
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(data.buffer,addr+12*n,count),1));
  for (const [key, a] of Object.entries({position:p,normal,color})) g.setAttribute(key,new THREE.BufferAttribute(a,3));
  return g;
}

// The brass rings follow the forearm bones. Two narrow luminous streamers
// orbit the hands while the larger traveling spell belongs to world effects.
function makeCuffs(){
  const metal=new THREE.MeshBasicMaterial({color:0xffb833});
  const enamel=new THREE.MeshBasicMaterial({color:0x77ffe8});
  const circle=new THREE.TorusGeometry(.054,.006,5,18);
  circle.rotateX(Math.PI/2);
  const gem=new THREE.OctahedronGeometry(.023,0);
  const arc=new THREE.BufferGeometry();
  const pos=[],color=[],index=[];
  for(let r=0;r<2;r++){
    for(let i=0;i<33;i++){
      const u=i/32,theta=u*3.82+r*Math.PI, w=.041*sin(Math.PI*u)**.88*(.65+u*.55);
      for(let j=0;j<2;j++){
        const radius=.131+w*j+.038*sin(u*2.4);
        pos.push(radius*sin(theta),.063*cos(2*theta)-.066*u,radius*cos(theta));
        color.push(...(r?(j?[1,.52,.08]:[1,1,.74]):(j?[.04,.89,.79]:[.72,1,1])));
      }
      const b=r*66+i*2;
      if(i>0)index.push(b-2,b-1,b,b,b-1,b+1);
    }
  }
  arc.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  arc.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  arc.setIndex(index);
  const aura=new Uint8Array(64*64);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const d=((x-31.5)**2+(y-31.5)**2)/1024;
    aura[x+y*64]=Math.round(255*max(0,1-d)**4);
  }
  const texels=new Uint8Array(64*64*4);
  for(let i=0;i<aura.length;i++)texels.set([255,255,255,aura[i]],4*i);
  const glow=new THREE.DataTexture(texels,64,64);
  glow.magFilter=THREE.LinearFilter;
  glow.needsUpdate=true;
  return (arm,s)=>{
    const cuff=new THREE.Group();
    cuff.position.set(s*.019,-.143,-.035);
    cuff.rotation.set(.20,0,.12*s);
    arm.add(cuff);
    const band=new THREE.Mesh(circle,metal);
    const stone=new THREE.Mesh(gem,enamel);
    const rim=new THREE.Mesh(circle,enamel);
    rim.position.y=.019;
    rim.scale.setScalar(1.03);
    stone.position.set(.046*s,0,.033);
    stone.scale.set(.58,1.38,.8);
    const twirl=new THREE.Mesh(arc,new THREE.MeshBasicMaterial({
      vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false
    }));
    twirl.position.y=-.129;
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({
      map:glow,color:s<0?0x55ffec:0xffca56,blending:THREE.AdditiveBlending,depthWrite:false
    }));
    halo.position.y=-.099;
    cuff.add(band,stone,rim,twirl,halo);
    return (time,power,ready)=>{
      halo.visible=power>.012||ready>.1;
      twirl.visible=power>.025;
      halo.material.opacity=.117*ready+power*.58;
      halo.scale.setScalar(.39+power*.41);
      twirl.rotation.set(.52*sin(time*12),s*time*14,.36);
      twirl.scale.setScalar(.62+.63*power);
      twirl.material.opacity=clamp(power*1.46);
    };
  };
}

export function makeHero(material) {
  const root = new THREE.Group();
  root.name = 'Nami';
  root.userData.pivot=[0,0,0];
  const joint = (name, parent, x,y,z)=>{
    const b = parent.userData.pivot;
    const m = new THREE.Mesh(geometry(name,x,y,z),material);
    m.name=name;
    m.userData.pivot=[x,y,z];
    m.position.set(x-b[0],y-b[1],z-b[2]);
    parent.add(m);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const pivot=new THREE.Group();
  pivot.userData.pivot=[0,0,0];
  root.add(pivot);
  const cuffs=makeCuffs();
  const body = joint('body',pivot,0,.90,0);
  const head = joint('head',body,0,1.52,0);
  const cape = joint('cape',body,0,1.415,0);
  const bag = joint('bag',body,-.12,1.05,.16);
  // Bind each side of the short cloak to its own shoulder. The central seam
  // and sling remain nearly stationary while the sleeves swing underneath.
  const mantle = cape.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const mantleRest=mantle.array.slice();
  const panels=[];
  for(let k=0;k<mantleRest.length;k+=3) {
    const x=mantleRest[k], side=x<0?-1:1;
    const weight=THREE.MathUtils.smoothstep(Math.abs(x),.084,side<0?.29:.267);
    if (weight>0) panels.push({k,side,weight});
  }
  let mantleActive=false;
  const streamers = ['scarf','tail'].map((label,i)=>{
    const m = joint(label,body,.099,1.45,.165);
    const p = m.geometry.attributes.position;
    p.setUsage(THREE.DynamicDrawUsage);
    m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(),1.94);
    const rest = p.array.slice();
    const dist = i ? .99 : 1.43;
    const normal = m.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    const restNormal = normal.array.slice();
    const cache = new Map();
    const slices = [];
    for(let n=0;n<rest.length;n+=3) {
      const t=clamp(rest[n]/dist);
      const id = Math.round(t*128);
      if(!cache.has(id)) {
        const o={t:id/128,indices:[]};
        slices.push(o); cache.set(id,o);
      }
      cache.get(id).indices.push(n);
    }
    return {m,p,rest,i,slices,dist,normal,restNormal};
  });
  const sides = [-1,1].map(s=>{
    const d = s<0?'L':'R';
    const thigh = joint('thigh'+d,pivot,.09*s,.908,0);
    const shin = joint('shin'+d,thigh,.106*s,.53,-.02);
    const boot = joint('boot'+d,shin,.116*s,.325,0);
    const arm = joint('arm'+d,body,s*.175,1.37,-.015);
    const forearm = joint('forearm'+d,arm,s*.263,1.098,s<0?.053:.008);
    const wing = joint('wing'+d,body,0,1.879,-.073);
    const grip = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(.115*s,-.52,s<0?.004:-.04).normalize(),
      new THREE.Vector3(.295*s,.509,-.058).normalize()
    );
    return {s,thigh,shin,boot,arm,forearm,wing,grip,cuff:cuffs(forearm,s)};
  });
  let phase=.4, run=0, jumping=0, wings=0, wind=0, squash=0, lastVy=0;
  let guard=0;
  const ease=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
  const castEuler=new THREE.Euler(0,0,0,'YXZ');
  const castRotation=new THREE.Quaternion();
  function update(dt,state){
    const {speed=0, grounded=true, glide=false, vy=0, time=0}=state;
    const fight=state.fight||{};
    const u=clamp(fight.phase||0);
    const pose=fight.pose;
    const stage=fight.stage||1;
    const charging=ease(0,.7,fight.charge||0);
    const inPose=(a,b)=>ease(0,a,u)*(1-ease(b,1,u));
    const cut=pose==='combo'?inPose(.195,.52):0;
    const spin=stage===3?cut:0;
    const draw=pose==='burst'?1-ease(.61,1,u):charging;
    const dodge=pose==='dodge'?inPose(.23,.61):0;
    const hurt=pose==='hurt'?inPose(.115,.26):0;
    const exert=max(cut,draw,dodge,hurt);
    const release=pose==='burst'?ease(.17,.42,u):0;
    const cross=ease(.18,.54,u);
    const hand=stage===2?-1:1;
    const turn=pose==='combo'&&stage===3?2*Math.PI*ease(.115,.91,u):0;
    const push=hand*(cross*1.54-.74)*(cut-spin);
    const force=clamp(1-Math.abs(u-.365)*3.3);
    const reach=draw*release;
    guard=mix(guard,fight.engaged&&grounded?1:0,1-exp(-10*dt));
    const ready=guard*(1-clamp(speed*.32));
    const stance=ready*(1-exert);
    const pulse = sin(time*2.8);
    const pace=clamp(speed/7.7);
    const target=clamp(speed*.34)*(.59+.41*pace);
    const smooth=1-exp(-15*dt);
    if(grounded && lastVy < -2) squash=clamp(-lastVy*.085);
    lastVy=vy;
    squash*=exp(-10*dt);
    run=mix(run,grounded?target:0,smooth);
    jumping=mix(jumping,grounded?0:1,1-exp(-19*dt));
    wings=mix(wings,glide?1:0,1-exp(-16*dt));
    const flying=wings*jumping;
    const leap=jumping*(1-wings);
    phase+=dt*(7.35+pace*6.45)*clamp(run*3);
    wind+=dt*(4+pace*4.5+2.5*flying);
    const drive=run*(1-.97*exert);
    pivot.rotation.y=turn;
    const crouch=stance*.19+.55*cut+.65*draw+.92*dodge+.42*hurt;
    const hipDrop=.167*crouch*crouch+.035*dodge+.015*(draw+reach)-.021*cut;
    pivot.position.set(-.095*dodge,-hipDrop+.13*spin*force,-.117*force*cut-.085*reach+.072*hurt);
    const bounce=drive*(.026*cos(phase*2)+.022)-squash*.029+.024*jumping;
    const lean=.24*drive+.183*jumping-.106*flying+.16*squash
      +.095*stance+.22*cut+.11*cut*force+.24*reach-.094*draw+.84*dodge-.42*hurt;
    const roll=.028*drive*cos(phase)+.04*sin(time*2.1)*flying
      +.21*hand*cut*(.6-cross)+.29*dodge-.16*hurt;
    body.position.y=.9+bounce+.006*pulse;
    body.rotation.set(-lean,drive*.115*cos(phase)+push+.19*stance+.44*dodge-.26*hurt,roll,'YXZ');
    head.rotation.set(.1*run-.047*sin(time*2.4)+.065*leap,.18+.084*sin(time*1.9)-body.rotation.y*.6,.035*sin(time*2.3)-roll);
    head.rotation.x+=.49*dodge+.17*cut-.17*hurt+.19*reach;
    head.rotation.y+=.19*spin-.18*hurt;
    cape.rotation.set(-.054*run+.023*sin(wind),.019*sin(wind*.4),.039*run*sin(phase));
    cape.scale.set(1+.074*run+.08*leap,1-.23*flying-.065*run-.155*leap,1+.17*run+.06*leap);
    cape.scale.y-=.18*cut+.17*draw+.099*dodge+.07*stance;
    cape.scale.x+=.14*draw+.12*cut+.1*dodge;
    cape.rotation.z+=.24*push;
    if(run>.003 || leap>.003 || exert>.003){
      const m=mantle.array;
      for(const {k,side,weight} of panels){
        const theta=weight*(drive*(-.51*side*cos(phase)-.18)-.4*dodge+.23*cut*side*hand);
        const c=cos(theta),s=sin(theta);
        const y=mantleRest[k+1]+.045,z=mantleRest[k+2]+.015;
        m[k+1]=y*c-z*s-.045+leap*weight*.105;
        m[k+2]=y*s+z*c-.015;
      }
      mantle.needsUpdate=true;
      mantleActive=true;
    }else if(mantleActive){
      mantle.array.set(mantleRest);
      mantle.needsUpdate=true;
      mantleActive=false;
    }
    bag.rotation.x=-.11-.22*run*(.56+.4*cos(phase*2))-.13*jumping;
    bag.rotation.z=.13*run*sin(phase)+.27*push;
    for(const {s,thigh,shin,boot,arm,forearm,wing,grip,cuff} of sides){
      const stride=s*cos(phase), swing=max(0,-s*sin(phase));
      const leg = drive*(.206+.764*stride)+leap*(s<0?.986:-.32)+flying*(-.16+s*.105+.07*sin(time*3))+.31*squash;
      const knee = -drive*(.362+1.12*swing*swing+.14*stride)-leap*(s<0?.99:.82)-flying*(.48+.19*s)-.63*squash;
      thigh.position.y=.908+bounce;
      thigh.rotation.set(leg,0,s*(.029+leap*.14+flying*.09));
      shin.rotation.x=knee;
      boot.rotation.x=run*(.065+.11*swing)+.112*jumping;
      arm.rotation.set(drive*(-.65*stride-.235)+leap*(-.29*s)-.064+.026*pulse,0,s*(.043+.036*run+.855*leap));
      arm.quaternion.slerp(grip,flying);
      arm.scale.y=1+.105*flying;
      forearm.rotation.x=(.085+.7*run+.42*leap)*(1-flying);
      const active=hand===s;
      const lunge=(active?-1:1)*cut;
      thigh.rotation.x+=.73*crouch+.39*lunge+s*(.44*dodge+.14*stance)+.27*dodge;
      thigh.rotation.z+=s*(.29*crouch+.085*stance+.07*reach);
      thigh.rotation.y=s*(.12*stance+.29*crouch);
      shin.rotation.x-=1.16*crouch+.19*lunge+.32*dodge;
      boot.rotation.x+=.25*crouch-.145*lunge;
      const power=clamp((active||spin?cut:.095*cut)*(.65+.52*force)
        +draw*(.57+.43*max(fight.charge||0,release))+(fight.counter ? .61 : 0));
      cuff(time,power,guard);
      if(ready>.001){
        castRotation.setFromEuler(castEuler.set(.55+s*.11+.037*pulse,-s*.26,s*.08));
        arm.quaternion.slerp(castRotation,ready);
        forearm.rotation.x=mix(forearm.rotation.x,1.06,ready);
      }
      if(exert>.001){
        // Use shoulder pitch for lift, then sweep around the vertical axis.
        let elevation=.55+s*.11+.037*pulse, yaw=-s*.26, open=.08, elbow=1.06;
        if(pose==='combo'){
          if(spin){
            elevation=1.56-s*.22; yaw=-s*1.29; open=.067; elbow=.18;
          }else if(active){
            elevation=1.45+.34*(.5-cross)+.13*force;
            yaw=hand*mix(-1.15,.77,cross);open=.052;elbow=.18+.33*(1-force);
          }else{
            elevation=mix(.76,-.64,cross);yaw=-s*.32;open=.39;elbow=1.15-.81*cross;
          }
        }else if(draw){
          elevation=mix(.45,1.705,release);
          yaw=s*mix(.65,.077,release);open=.122;elbow=mix(1.53,.09,release);
        }else if(dodge){
          elevation=s<0?-.67:1.13;yaw=-s*.33;open=.26;elbow=s<0?.29:1.32;
        }else if(hurt){
          elevation=-.23;yaw=-s*.41;open=.85;elbow=.56;
        }
        const amount=exert;
        castRotation.setFromEuler(castEuler.set(elevation,yaw,s*open));
        arm.quaternion.slerp(castRotation,amount);
        forearm.rotation.x=mix(forearm.rotation.x,elbow,amount);
      }
      wing.visible=wings>.034;
      wing.scale.set(max(.01,wings),max(.01,wings),max(.01,wings));
      wing.rotation.z=s*((1-wings)*1.18+.018*sin(time*4)*flying);
    }
    for(const {m,p,rest,i,slices,dist,normal,restNormal} of streamers){
      m.rotation.y=-(.84*run+.64*jumping)+.075*sin(wind*.56)+.1*i;
      m.rotation.y+=-.49*dodge-.56*spin-.64*push-.27*draw;
      m.rotation.x=.08*cos(wind*.47+i)+.41*dodge+.17*cut;
      const a=p.array,n=normal.array;
      // Evaluate a traveling wave on a coarse grid. Its derivative gives
      // smooth positions across the painted seams and inverse-transpose normals.
      for(const {t,indices} of slices){
        const wave=t*7.68-wind+i*.97;
        const dz0=.083*sin(wave+1.34)+.056*cos(wave*.67)-.044*i;
        const dy0=.091*sin(wave)+.029*sin(wave*1.7)-.174*run-.22*jumping-.045*i;
        const dz=t*dz0,dy=t*dy0;
        const gz=(dz0+t*7.68*(.083*cos(wave+1.34)-.056*.67*sin(wave*.67)))/dist;
        const gy=(dy0+t*7.68*(.091*cos(wave)+.029*1.7*cos(wave*1.7)))/dist;
        for(const k of indices){
          const dx=rest[k]-dist*t;
          a[k+1]=rest[k+1]+dy+gy*dx; a[k+2]=rest[k+2]+dz+gz*dx;
          n[k]=restNormal[k]-gy*n[k+1]-gz*n[k+2];
        }
      }
      p.needsUpdate = normal.needsUpdate = true;
    }
  }
  update(0,{});
  return {root, update};
}
