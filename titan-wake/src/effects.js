import * as T from 'three';
import {gates, radius, clamp} from './flight.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2,V=T.Vector3;
function makeGate(){
  const root=new T.Group(),parts=[];
  function arc(r,w,a,b){
    parts.push(new T.RingGeometry(r,r+w,Math.max(2,Math.ceil(36*(b-a))),1,a,b-a));
  }
  arc(radius,.24,0,TAU);
  for(let j=0;j<4;j++){
    let a=TAU*j/4;
    arc(radius+.51,1.1,a-.135,a+.135);
    arc(radius-.86,.27,a+.17,a+1.41);
    for(let i=0;i<=5;i++)arc(radius+.4,.46,a+.21+i*.044,a+.235+i*.044);
    arc(radius-.62,.48,a-.04,a+.04);
  }
  const m=new T.MeshBasicMaterial({color:new T.Color(.095,2.45,2.8),fog:false,side:T.DoubleSide,transparent:true,depthWrite:false});
  const marks=new T.Mesh(mergeGeometries(parts),m);root.add(marks);
  const halo=new T.Mesh(new T.RingGeometry(radius-.9,radius+1.9,100),new T.MeshBasicMaterial({
    color:0x00edff,blending:T.AdditiveBlending,transparent:true,opacity:.26,depthWrite:false,fog:false}));
  root.add(halo);
  return root;
}
function stamp(isDust){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d');
  if(!isDust){
    const f=g.createRadialGradient(64,64,0,64,64,62);
    for(const [k,a] of [[0,1],[.1,.9],[.21,.54],[.48,.21],[1,0]])f.addColorStop(k,'rgba(255,255,255,'+a+')');
    g.fillStyle=f;g.fillRect(0,0,128,128);
  }else{
    for(let i=0;i<236;i++){
      const d=Math.pow(Math.abs(Math.sin(i*671.23)),2)*41;
      const x=64+d*Math.sin(i*2.4),y=64+d*Math.cos(i*2.4);
      const f=g.createRadialGradient(x,y,0,x,y,9+13*Math.abs(Math.cos(378.79*i)));
      f.addColorStop(0,'rgba(255,255,255,.34)');f.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=f;g.fillRect(0,0,128,128);
    }
  }
  return new T.CanvasTexture(c);
}
function pool(scene,geo,material,max){
  const mesh=new T.InstancedMesh(geo,material,max);mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return {mesh, put(o,color){
    if(mesh.count>=max)return;
    o.updateMatrix();mesh.setMatrixAt(mesh.count,o.matrix);mesh.setColorAt(mesh.count++,color);
  }, flush(){
    if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }};
}
function clouds(scene,dust){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{cloud:{value:stamp(dust)}},
    blending:dust?T.NormalBlending:T.AdditiveBlending,
    vertexShader:`attribute vec4 tint;varying vec4 vTint;varying vec2 coords;
      void main(){vTint=tint;coords=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D cloud;varying vec4 vTint;varying vec2 coords;
      void main(){float a=texture2D(cloud,coords).a;gl_FragColor=vTint*vec4(1.,1.,1.,a);}`
  });
  const colors=new T.InstancedBufferAttribute(new Float32Array(192*4),4);
  const geo=new T.PlaneGeometry(1,1);geo.setAttribute('tint',colors);
  const mesh=new T.InstancedMesh(geo,mat,192);mesh.frustumCulled=false;mesh.count=0;
  mesh.renderOrder=dust?3:4;scene.add(mesh);
  return {mesh,put(o,c,alpha){
    if(mesh.count>=192)return;
    o.updateMatrix();mesh.setMatrixAt(mesh.count,o.matrix);colors.setXYZW(mesh.count++,c.r,c.g,c.b,alpha);
  },flush(){colors.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true}};
}
export function makeEffects(scene,camera){
  const rings=gates.map(g=>{const ring=makeGate();ring.position.set(...g);scene.add(ring);return ring});
  const shadow=new T.Mesh(new T.PlaneGeometry(225,172),new T.MeshBasicMaterial({
    transparent:true,opacity:.96,map:stamp(false),color:0x080e19,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;scene.add(shadow);
  const groundPulse=new T.Mesh(new T.RingGeometry(.975,1,150),new T.MeshBasicMaterial({
    color:new T.Color(4,1.7,.6),side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  groundPulse.rotation.x=-Math.PI/2;scene.add(groundPulse);
  const chunks=pool(scene,new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial(),540);
  const sparks=pool(scene,new T.BoxGeometry(),new T.MeshBasicMaterial(),1650);
  const corona=pool(scene,new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,opacity:.17,depthWrite:false}),48);
  const dust=clouds(scene,true),glow=clouds(scene,false);
  const groups=[chunks,sparks,corona,dust,glow];
  let list=[],seed=200;
  const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
  const spread=()=>(rnd()-.5)*2;
  const ember=new T.Color(4.4,.82,.17),sun=new T.Color(7,3.22,.65),blue=new T.Color(.24,3.6,5.48);
  const ash=new T.Color(.047,.051,.069),sand=new T.Color(.34,.275,.23),red=new T.Color(7,.23,.042);
  const white=new T.Color(5.2,5.7,7);
  const obj=new T.Object3D(),vec=new V(),v=new V();
  function scatter(time,p,n,speed,range,kind){
    for(let i=0;i<n;i++){
      const base=p.clone().add(new V(spread(),spread()*.5,spread()).multiplyScalar(range));
      const vel=new V(spread(),spread()+.35,spread()).multiplyScalar(speed*(.22+.78*rnd()));
      let life,color,size,gravity=32;
      if(kind==='ash'){
        life=2.2+rnd();size=1.65*rnd()+.25;color=ash;gravity=78;
      }else if(kind==='dust'){
        life=1.23+rnd()*1.05;size=31+rnd()*58;
        color=sand.clone().multiplyScalar(.4+.88*rnd());gravity=0;vel.y=Math.abs(vel.y)+4;
      }else if(kind==='fire'){
        life=.4+rnd()*.64;size=33+rnd()*55;color=rnd()>.74?sun:ember;gravity=0;vel.y=Math.abs(vel.y);
      }else{
        life=kind==='hit'?.14+rnd()*.34:.52+rnd()*1.44;
        color=rnd()>.5?sun:ember;size=(.1+rnd()*.28)*(kind==='hit'?.58:1.12);
      }
      list.push({time,base,vel,life,color,gravity,size,kind});
    }
  }
  function beam(time,start,end,enemy){
    list.push({time,base:start.clone(),end:end.clone(),kind:'beam',life:enemy?.34:.115,
      color:enemy?red:blue,size:enemy?3.7:.29});
    if(!enemy)scatter(time,end,22,64,1,'hit');
  }
  function burst(s,type,p){
    const t=s.time;
    if(type==='land'){
      for(let i=-1;i<=1;i+=2){
        const q=new V(i*84,9,-1670);
        scatter(t,q,60,58,53,'dust');scatter(t,q,160,126,68,'ash');scatter(t,q,450,119,76,'spark');
      }
      // Debris and sparks whip past the pilot as the shock front reaches the canopy.
      scatter(t+.28,new V(0,32,-1480),81,67,64,'ash');
      scatter(t+.28,new V(0,57,-1510),250,127,105,'spark');
    }else{
      const q=p.clone();
      if(type==='debris')q.add(new V(spread()*46,spread()*22,0));
      scatter(t,q,type==='break'?340:120,101,17,'spark');scatter(t,q,85,95,19,'ash');
      scatter(t,q,19,30,25,'fire');scatter(t+.12,q,24,27,18,'dust');
    }
  }
  function update(s,beast){
    rings.forEach((ring,i)=>{
      ring.visible=(s.phase==='flight'||s.phase==='launch')&&s.gate===i&&s.time>1.66;
      ring.children[0].rotation.z=s.time*.45;
      ring.children[0].material.opacity=clamp(s.time-1.66);
    });
    shadow.position.copy(beast.position);shadow.position.y=.45;
    let wave=s.phase==='finale'?s.elapsed-.72:s.phase==='break'?s.elapsed:-1;
    groundPulse.visible=wave>0&&wave<1.3;
    if(groundPulse.visible){
      groundPulse.position.set(0,3+wave*21,s.phase==='break'?s.bz:-1710);
      groundPulse.material.opacity=.74*(1-wave/1.3);groundPulse.scale.setScalar(20+wave*331);
    }
    for(const g of groups)g.mesh.count=0;
    list=list.filter(e=>s.time-e.time<e.life);
    for(const e of list){
      const {base,end,vel,color,size,kind}=e;
      const age=s.time-e.time;if(age<0)continue;
      const fraction=age/e.life,k=1-fraction;
      obj.position.copy(base);
      if(kind==='beam'){
        const w=size*(.42+.58*k);
        obj.position.lerp(end,.5);obj.lookAt(end);obj.scale.set(w,w,base.distanceTo(end));
        sparks.put(obj,color);
        obj.scale.x=obj.scale.y=w*3.8;corona.put(obj,color);
        obj.position.copy(end);obj.quaternion.copy(camera.quaternion);obj.scale.setScalar(w*23+9);
        glow.put(obj,color,k);
        continue;
      }
      obj.position.addScaledVector(vel,age);obj.position.y-=age*age*.5*e.gravity;
      if(obj.position.y<0&&kind!=='dust')continue;
      if(kind==='dust'||kind==='fire'){
        obj.quaternion.copy(camera.quaternion);obj.rotateZ(age*.25+vel.x);
        obj.scale.setScalar(size*(.24+fraction*1.5));
        (kind==='dust'?dust:glow).put(obj,color,k*Math.min(1,age*9)*(kind==='dust'?.32:.59));
      }else if(kind==='ash'){
        if(camera.position.distanceToSquared(obj.position)<440)continue;
        obj.rotation.set(age*7,vel.x+age*11,vel.y+age*3);
        obj.scale.set(size*k*1.1,size*k*.46,size*k);chunks.put(obj,color);
      }else{
        v.copy(vel);v.y-=age*e.gravity;obj.lookAt(vec.copy(obj.position).add(v));
        obj.scale.set(size*k,size*k,k*(.61+v.length()*.073));sparks.put(obj,color);
      }
    }
    for(const g of groups)g.flush();
  }
  return {update,beam,burst,clear(){list=[];seed=200}};
}
