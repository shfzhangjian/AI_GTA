import * as T from 'three';
import {vec,rng} from './world.js';
const TAU=Math.PI*2;
const rand=rng(9319),rnd=(v=1)=>(rand()-.5)*2*v;
function field(smoke=false) {
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  for(let i=0;i<(smoke?72:1);i++){
    let x=64,y=64,r=64;
    if(smoke){const a=rand()*TAU,d=rand()*41;x+=Math.cos(a)*d;y+=Math.sin(a)*d;r=12+rand()*(49-d)}
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,smoke?'#ffffff60':'#fff');g.addColorStop(.46,smoke?'#ffffff26':'#ffffff5a');g.addColorStop(1,'#ffffff00');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  }
  return new T.CanvasTexture(c);
}

export function createEffects(scene,hero){
  const glow=field(),cloud=field(true),plane=new T.PlaneGeometry(1,1);
  const tmp=new T.Object3D(),clr=new T.Color(),yAxis=vec(0,1,0),up=vec(0,1,0);
  function pool(geo,mat,count){
    const mesh=new T.InstancedMesh(geo,mat,count);
    mesh.count=0;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
  }
  const lightPlane=(map=glow,add=true,opacity=1)=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,opacity});
  const sparks=pool(new T.BoxGeometry(),new T.MeshBasicMaterial(),800);
  const bits=pool(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.88,metalness:.17,flatShading:true}),350);
  const light=pool(plane,lightPlane(),450);
  const smoke=pool(plane,lightPlane(cloud,false,.29),320);
  const rings=pool(new T.TorusGeometry(1,.016,6,72),new T.MeshBasicMaterial({transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}),44);
  const beams=pool(new T.CylinderGeometry(1,1,1,8),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}),90);
  const pools=[sparks,bits,light,smoke,rings,beams];
  function put(pool,color,gain=1){
    if(pool.count===pool.instanceMatrix.count)return;
    tmp.updateMatrix();pool.setMatrixAt(pool.count,tmp.matrix);
    pool.setColorAt(pool.count++,clr.set(color).multiplyScalar(gain));
  }

  const particles=[],flashes=[],waves=[],lines=[];
  const dust=Array.from({length:150},()=>vec(rnd(43),rand()*27,rnd(43)));
  const fires=[[-21,269,.8],[18,209,.7],[-20,133,1.2],[21,75,1.3],[-41,95,1.1],[18,-25,.85]];
  function particle(kind,pos,v,life,size,color) {
    if(particles.length>1480)particles.shift();
    particles.push({kind,p:pos.clone(),v,life,age:0,size,color,spin:rnd(7)});
  }
  function flash(pos,size,color=0xff7829,life=.23) {flashes.push({p:pos.clone(),size,color,life,age:0})}
  function wave(pos,size,color=0x48f5ff,life=.56){waves.push({p:pos.clone(),size,color,life,age:0})}
  function beam(a,b,width,color=0x35cfff,life=.145) {lines.push({a:a.clone(),b:b.clone(),width,color,life,age:0})}
  function burst(pos,size=1,cold=false,chunk=true){
    const warm=cold?0x36d7ff:0xff7927;
    flash(pos,size*(cold?5.2:8.2),warm,.22);
    for(let i=0;i<Math.min(80,10+size*5);i++){
      const f=size*.43+2;
      particle(sparks,pos,vec(rnd(f*6),rand()*f*8,rnd(f*6)),.21+rand()*.71,Math.min(size*.09,.46),i%3?warm:0xfff8a3);
    }
    if(!chunk)return;
    const n=Math.min(40,Math.ceil(size*4));
    for(let i=0;i<n;i++){
      const s=Math.sqrt(size);
      particle(bits,pos,vec(rnd(8*s),rand()*12*s,rnd(8*s)),1.1+rand()*1.7,s*(.12+rand()*.48),i%3?0x303645:0x907f72);
      if(i%2===0)particle(smoke,pos,vec(rnd(size*1.8),rand()*size*2.1,rnd(size*1.8)),1.6+rand()*1.95,size*(1+rand()*2.5),i%4?0x5c5561:0x323340);
    }
  }
  const contact=new T.Mesh(plane,lightPlane(glow,false,1));contact.material.color.set(0x00020a);contact.rotation.x=-Math.PI*.5;scene.add(contact);
  const engines=[];
  for(let i of [-1,1]){
    const root=new T.Group(),core=new T.Mesh(new T.ConeGeometry(.34,1,14,1,true),new T.MeshBasicMaterial({color:new T.Color(.28,2.3,5),transparent:true,opacity:.84,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
    core.rotation.x=Math.PI*.5;core.position.z=.49;root.add(core);
    hero.root.add(root);engines.push({root,i});
  }
  const lightFlash=new T.PointLight(0xff8833,0,100);
  scene.add(lightFlash);
  const indicator=new T.Group();scene.add(indicator);
  const warning=new T.Mesh(new T.RingGeometry(.92,1,70),new T.MeshBasicMaterial({color:new T.Color(4,.06,.004),side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  const inside=new T.Mesh(new T.CircleGeometry(1,64),warning.material.clone());
  inside.material.opacity=.26;indicator.add(warning,inside);indicator.rotation.x=-Math.PI*.5;
  const reticle=warning.clone();reticle.material=warning.material.clone();reticle.material.opacity=.75;indicator.add(reticle);
  function warn(point,r,charge){
    indicator.visible=!!point;
    if(!point)return;
    indicator.position.copy(point);indicator.position.y=Math.max(.27,point.y);
    indicator.scale.setScalar(r);warning.material.opacity=.65+Math.sin(charge*36)*.32;
    reticle.scale.setScalar(1.6-charge*1.55);
  }
  const hoop=new T.Group();scene.add(hoop);hoop.visible=false;
  const gold=new T.MeshBasicMaterial({color:new T.Color(4,2.2,.1),side:T.DoubleSide});
  hoop.add(new T.Mesh(new T.TorusGeometry(33,1.1,8,100),gold));
  const fins=new T.Group();hoop.add(fins);
  for(let i=0;i<12;i++){
    const b=new T.Mesh(new T.RingGeometry(35,36.6,10,1,i*TAU/12,.38),i%2?gold:new T.MeshBasicMaterial({color:new T.Color(.45,2,3),side:T.DoubleSide}));
    fins.add(b);
  }
  function gate(wp,yaw=0){
    hoop.visible=!!wp;if(!wp)return;
    hoop.position.copy(wp);hoop.rotation.y=-yaw;
  }
  let sparkTimer=0;
  function update(g,dt,camera){
    for(const pool of pools)pool.count=0;
    const {p,boost,form,t,time,speed}=g;
    for(const {root,i} of engines){
      const [x,y,z,r]=[[.67,.49,3.05,.57],[1.5,12.8,2.6,1],[1.35,0,5.35,2.12]][form];
      root.position.set(x*i,y,z);root.visible=t===1&&(boost||form===2||Math.abs(speed)>10&&form===0);
      root.scale.set(r,r,r*(boost?5.25:2.3)*(1+rnd(.12)));
      if(root.visible){
        const pt=root.getWorldPosition(vec());
        tmp.position.copy(pt);tmp.quaternion.copy(camera.quaternion);tmp.scale.setScalar(r*(boost?4.6:3.35));put(light,0x2ccaff,1.24);
        if(boost||form===2)particle(light,pt,g.dir.clone().multiplyScalar(-8).add(vec(rnd(.24),rnd(.16),rnd(.26))),form===2?.17:.088,r*1.07,0x149cff);
      }
    }
    contact.position.set(p.x,.126,p.z);contact.rotation.set(-Math.PI/2,0,-g.yaw);
    const w=g.weights;contact.scale.set(6*w[0]+22*w[1]+21*w[2],10*w[0]+13*w[1]+26*w[2],1);
    contact.material.opacity=Math.max(0,1-p.y/56)*.94;contact.visible=contact.material.opacity>.01;
    fins.rotation.z=time*.4;
    tmp.quaternion.copy(camera.quaternion);
    sparkTimer-=dt;
    for(const [x,z,s] of fires){
      if(Math.hypot(x-p.x,z-p.z)>510)continue;
      tmp.position.set(x,1,z);tmp.scale.setScalar((11+rnd(1.5))*s);put(light,0xff3f08,1.45);
      for(let i=0;i<10;i++){
        const h=(.8+2.1*(1-Math.abs(i-5)/6))*(.85+.35*Math.sin(time*7+i+x));
        tmp.position.set(x+((i-5)*.42+.15*Math.sin(i*time))*s,h*s*.55,z+rnd(1)*s);
        tmp.scale.set((.93+rnd(.36))*s,h*2.26*s,1);put(light,i%2?0xff4105:0xff9005,2.46);
      }
      if(sparkTimer<=0){
        const pos=vec(x,1,z);
        particle(smoke,pos,vec(-.8+rnd(1.7),5+rand()*3,rnd(1.5)),3+rand()*2.8,s*(5+rand()*8),0x272638);
        particle(sparks,pos,vec(rnd(3),rand()*11,rnd(2)),.65,.13,0xff5500);
      }
    }
    if(sparkTimer<=0)sparkTimer=.17;
    let intensity=0;
    for(let i=flashes.length-1;i>=0;i--){
      const b=flashes[i],k=1-(b.age+=dt)/b.life;
      if(k<=0){flashes.splice(i,1);continue}
      tmp.position.copy(b.p);tmp.scale.setScalar(b.size*(1.22-.56*k));put(light,b.color,k*(g.calm?1.6:3.1));
      tmp.scale.multiplyScalar(.27);put(light,0xfff8c4,k*4);
      if(k*b.size>intensity){
        intensity=k*b.size;lightFlash.position.copy(b.p);lightFlash.color.set(b.color)
      }
    }
    lightFlash.intensity=Math.min(6700,intensity**2*2.45)*(g.calm?.16:1);
    for(let i=particles.length-1;i>=0;i--){
      const b=particles[i],k=1-(b.age+=dt)/b.life;
      if(k<=0){particles.splice(i,1);continue}
      b.p.addScaledVector(b.v,dt);tmp.position.copy(b.p);
      if(b.kind===light||b.kind===smoke){
        tmp.quaternion.copy(camera.quaternion);tmp.rotateZ(b.spin+.2*b.age);
        tmp.scale.setScalar(b.size*(b.kind===light?k:(.3+1.4*(1-k))*Math.min(1,k*3)));
        put(b.kind,b.color,b.kind===light?.6*k:1);
      }else{
        b.v.y-=dt*23;
        if(b.p.y<.16){b.p.y=.16;b.v.y*=-.3;b.v.x*=.7;b.v.z*=.7}
        if(b.kind===sparks){
          tmp.quaternion.setFromUnitVectors(yAxis,up.copy(b.v).normalize());tmp.scale.set(b.size*k,b.size*(3+4*k),b.size*k);
          put(sparks,b.color,3.35);
        }else{
          tmp.rotation.set(b.spin*b.age,b.age,b.spin);tmp.scale.setScalar(b.size*Math.min(1,k*4));tmp.scale.y*=.45;tmp.scale.x*=1.4;put(bits,b.color);
        }
      }
    }
    for(const d of dust){
      if(g.form===2)break;
      d.y+=dt*.73;d.x+=dt*.72;
      if(d.y>27)d.y-=27;
      if(d.x>43)d.x-=86;
      tmp.position.copy(d).add(p);tmp.rotation.set(time*.3,0,-.62);tmp.scale.set(.031,.096,.03);put(sparks,0xff8524,2.7);
    }
    for(let i=waves.length-1;i>=0;i--){
      const b=waves[i],k=1-(b.age+=dt)/b.life;
      if(k<=0){waves.splice(i,1);continue}
      tmp.position.copy(b.p);tmp.rotation.set(-Math.PI/2,0,0);
      const r=b.size*(1-k**2);
      tmp.scale.set(r,r,r*2.4);put(rings,b.color,k*2.5);
    }
    for(let i=lines.length-1;i>=0;i--){
      const b=lines[i],k=1-(b.age+=dt)/b.life;
      if(k<=0){lines.splice(i,1);continue}
      tmp.position.lerpVectors(b.a,b.b,.5);up.subVectors(b.b,b.a);
      const len=up.length();tmp.quaternion.setFromUnitVectors(yAxis,up.normalize());
      const r=k*b.width;tmp.scale.set(r,len,r);put(beams,b.color,2.25*k);
      tmp.scale.set(r*.46,len,r*.46);put(beams,0xeaffff,3*k);
    }
    for(const pool of pools){pool.instanceMatrix.needsUpdate=true;if(pool.instanceColor)pool.instanceColor.needsUpdate=true}
  }
  function reset(){
    particles.length=flashes.length=waves.length=lines.length=0;gate(null);warn(null);
    for(const [x,z,s] of fires)for(let i=0;i<23;i++){
      const y=rand()*30;
      particle(smoke,vec(x-.25*y+rnd(2),y,z+rnd(2)),vec(-1.2+rnd(1.35),5+rand()*3,rnd(2)),(33-y)/6,s*(10+rand()*15),0x272638)
    }
  }
  reset();
  return {update,burst,flash,wave,beam,reset,warn,gate};
}
