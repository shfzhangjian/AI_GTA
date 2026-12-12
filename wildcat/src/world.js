import * as T from 'three'
import {clamp,forward,angle,damp,gate,PI,TAU} from './flight.js'
import {makeAircraft} from './aircraft.js'
import {makePacific} from './pacific.js'
import {makeCarrier,makeEscort} from './ships.js'
const V=T.Vector3, up=new V(0,1,0)
function reflectionMap(){
  const w=256,h=128,data=new Float32Array(w*h*4)
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
    const u=i/h,v=j/w,off=(i*w+j)*4
    const col=u<.46?[.17,.21,.24]:u<.54?[1.4,1.27,1.05]:[.42,.66,.98]
    const sun=Math.exp(-((u-.62)**2+(v-.16)**2)*450)*7
    for(let k=0;k<3;k++)data[off+k]=col[k]+sun*(1-.17*k)
    data[off+3]=1
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;return map
}
function effects(scene,camera,renderer){
  const max=640,p=new Float32Array(max*3),a=new Float32Array(max*4),sizes=new Float32Array(max)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('tint',new T.BufferAttribute(a,4))
  geo.setAttribute('width',new T.BufferAttribute(sizes,1))
  const dots=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{focal:{value:800}},transparent:true,depthWrite:false,
    vertexShader:'attribute vec4 tint; attribute float width; varying vec4 c; uniform float focal; void main(){c=tint;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(width*focal/max(0.1,-v.z),1.,256.);}',
    fragmentShader:'varying vec4 c;void main(){vec2 uv=gl_PointCoord-.5;float radius=dot(uv,uv)*4.;float f=smoothstep(0.,1.,1.-radius);gl_FragColor=vec4(c.rgb,c.a*f);}'
  }))
  dots.frustumCulled=false;dots.renderOrder=7;scene.add(dots)
  const particles=[],tracks=[],mat=new T.MeshBasicMaterial({color:0xffe194,toneMapped:false,transparent:true,depthWrite:false})
  const glow=mat.clone();glow.color.set(0xff7613);glow.opacity=.36;glow.blending=T.AdditiveBlending
  const hot=mat.clone();hot.color.setHex(0xff6432)
  const line=new T.CylinderGeometry(.082,.045,1,5).rotateX(PI/2)
  const cache=[]
  function trace(origin,end,incoming){
    const m=cache.pop()||new T.Mesh(line,mat)
    if(!m.children.length){
      const halo=new T.Mesh(line,glow)
      halo.scale.set(3,3,1.23);m.add(halo)
    }
    m.material=incoming?hot:mat;scene.add(m)
    m.position.copy(origin);m.lookAt(end);m.scale.z=1
    const len=origin.distanceTo(end)
    tracks.push({m,origin,d:end.clone().sub(origin).normalize(),len,travel:0})
  }
  function puff(pos,v,size,t,color,alpha,expand=1){
    if(particles.length>=max)particles.shift()
    particles.push({pos:pos.clone(),v,size,t,life:t,color,alpha,expand})
  }
  const black=[.12,.135,.16],gold=[1,.53,.11],white=[1,.96,.84]
  function burst(pos,count,water=false){
    for(let k=0;k<count;k++){
      const v=new V().randomDirection().multiplyScalar(3+Math.random()*(count>20?28:8))
      if(water)v.y=Math.abs(v.y)+9
      const smoke=count>20&&k%3===0
      puff(pos,v,smoke?13:count>20?6:2.1,(smoke?2.5:.4)*(.38+Math.random()),water?white:smoke?black:k%2?white:gold,smoke?.83:1.5,smoke?2:0)
    }
  }
  const smoke=(pos,dark=true)=>puff(pos,new V(Math.random()-.5,2,Math.random()),4,2+Math.random(),dark?black:white,dark?.55:.21,2.8)
  function handle(e,s){
    if(e.type==='fire'){
      for(const sign of [-1,1]){
        const origin=new V(sign*2.5,0,-.9).applyEuler(new T.Euler(s.body,-s.yaw,-s.bank,'YXZ')).add(s.pos)
        trace(origin,e.end,false)
        puff(origin,new V(),1.25,.072,white,.97)
      }
    }
    if(e.type==='down'||e.type==='splash'||e.type==='crash'){
      burst(e.pos,100,e.water||e.type==='splash')
      if(e.type==='down'||(e.type==='crash'&&!e.water)){
        puff(e.pos,new V(0,2,0),28,.38,[1,.27,.03],2.4,.65)
        puff(e.pos,new V(0,1,0),22,.28,[1,.84,.42],2.6,.48)
      }
    }
    if(e.type==='hit')burst(e.pos,9)
    if(e.type==='incoming')for(let i=0;i<4;i++){
      trace(e.pos.clone().add(new V(i*1.4,0,i*5)),e.end.clone().add(new V(i*1.9,1.7-i,i*2)),true)
    }
    if(e.type==='land')burst(s.pos,12,true)
  }
  function update(dt,s){
    if(dt>0){
      for(const e of s.enemies)if(e.health<60&&e.dying<3.2){
        if(e.health<=0){
          const v=new V(Math.random()*2-1,3,Math.random()*2-1)
          puff(e.pos,v,7,2.4,black,.72,2.9)
          puff(e.pos,v.clone(),4+Math.random()*2,.35,gold,1.35,.54)
        }else if(Math.random()<dt*26)smoke(e.pos)
      }
      if(s.hull<40&&s.hull>0&&Math.random()<dt*16)smoke(s.pos)
      if(s.phase==='combat'&&s.speed>70&&Math.abs(s.bank)>.86&&Math.random()<dt*43){
        for(const side of [-1,1])puff(new V(5.76*side,0,.3).applyEuler(new T.Euler(s.body,-s.yaw,-s.bank,'YXZ')).add(s.pos),new V(),.35,.8,white,.32,1.7)
      }
    }
    for(let j=tracks.length-1;j>=0;j--){
      const b=tracks[j]
      b.travel+=dt*1420
      if(b.travel>b.len+18){scene.remove(b.m);cache.push(b.m);tracks.splice(j,1);continue}
      b.m.position.copy(b.origin).addScaledVector(b.d,b.travel)
      const width=clamp(1+b.travel*.009,1,5)
      b.m.scale.set(width,width,clamp(b.travel,1,38))
    }
    for(let j=particles.length-1;j>=0;j--){
      const q=particles[j];q.life-=dt
      if(q.life<=0){particles.splice(j,1);continue}
      q.pos.addScaledVector(q.v,dt);q.v.multiplyScalar(1-.8*dt)
      if(q.expand===0)q.v.y-=12*dt
    }
    let n=0
    for(const q of particles){
      q.pos.toArray(p,n*3)
      const frac=q.life/q.t
      a[n*4]=q.color[0];a[n*4+1]=q.color[1];a[n*4+2]=q.color[2];a[n*4+3]=q.alpha*frac
      sizes[n]=q.size*(1+(1-frac)*q.expand);n++
    }
    geo.setDrawRange(0,n)
    if(n)for(const at of Object.values(geo.attributes))at.needsUpdate=true
    dots.material.uniforms.focal.value=renderer.domElement.height*.5*camera.projectionMatrix.elements[5]
  }
  function reset(){
    particles.length=0
    for(const b of tracks){scene.remove(b.m);cache.push(b.m)}
    tracks.length=0
  }
  return {handle,update,reset}
}

export function makeWorld(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.22,45000)
  const pacific=makePacific(scene,renderer)
  scene.environment=reflectionMap();scene.environmentIntensity=.56
  scene.fog=new T.FogExp2(0xb9d8e8,.000108)
  const sun=new T.DirectionalLight(0xffe5ba,3.45)
  const fill=new T.DirectionalLight(0xe6f2ff,.59);fill.position.set(6,5,3)
  scene.add(new T.HemisphereLight(0xdaedff,0xd5c6b4,1.28),sun,sun.target,fill)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:1,far:230,left:-31,right:31,bottom:-31,top:31})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00014;sun.shadow.normalBias=.022;sun.shadow.radius=2.4
  const carrier=makeCarrier();scene.add(carrier)
  const ships=[carrier]
  for(const [x,z,r] of [[-255,-338,-.11],[336,250,.11],[582,-850,-.018],[-840,520,.04],[-1500,-2100,.04],[1450,-2200,-.18]]){
    const ship=makeEscort();ship.position.set(x,0,z);ship.rotation.y=r;ships.push(ship);scene.add(ship)
  }
  const player=makeAircraft();scene.add(player)
  const rivals=[],visitors=[]
  for(let j=0;j<3;j++){
    const plane=makeAircraft({enemy:true,simple:true})
    plane.visible=false;scene.add(plane);rivals.push(plane)
    const parked=makeAircraft({simple:true});scene.add(parked)
    parked.position.set(12,18.32,[33,46,109][j]);parked.rotation.set(.183,PI/2,0,'YXZ')
    parked.userData.animate(0,0,1,0,0)
    parked.getObjectByName('propeller').material.opacity=1
    parked.getObjectByName('blur').visible=false
    const buddy=makeAircraft({simple:true});scene.add(buddy);visitors.push(buddy)
  }
  // Alpha falloff brings the tires into contact with the deck, even in indirect light.
  const image=document.createElement('canvas');image.width=image.height=128
  const c=image.getContext('2d'),gr=c.createRadialGradient(64,64,0,64,64,64)
  gr.addColorStop(0,'rgba(5,12,15,0.84)');gr.addColorStop(.52,'rgba(5,12,17,0.25)');gr.addColorStop(1,'rgba(4,8,13,0)')
  c.fillStyle=gr;c.fillRect(0,0,128,128)
  const contact=new T.Mesh(new T.PlaneGeometry(11,7),new T.MeshBasicMaterial({map:new T.CanvasTexture(image),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
  contact.rotation.x=-PI/2;scene.add(contact)
  const wheels=[-.94,.94,0].map(x=>{
    const shadow=new T.Mesh(new T.PlaneGeometry(x?1.36:.69,x?1.8:.9),contact.material.clone())
    shadow.rotation.x=-PI/2;scene.add(shadow)
    shadow.position.x=x-2
    return shadow
  })
  const hoop=new T.Mesh(new T.TorusGeometry(1,.018,8,96),new T.MeshBasicMaterial({color:0x65fff6,transparent:true,opacity:.65,toneMapped:false}))
  scene.add(hoop)
  const particles=effects(scene,camera,renderer)
  let az=0,el=0,lean=0,inside=false,zoom=1
  function resize(quality=1){
    const w=innerWidth,h=innerHeight
    renderer.setPixelRatio(Math.max(.55,Math.min(devicePixelRatio,1.65,Math.sqrt(4200000/(w*h)))*quality))
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  resize()
  function reset(){
    particles.reset();az=el=lean=0;zoom=1
  }
  function update(s,dt,t,ui){
    const menu=ui.page==='menu',cab=ui.view===1&&!menu
    const small=camera.aspect<1.25
    const grounded=s.phase==='deck'||s.phase==='brake'||s.phase==='landed'
    if(cab!==inside){
      player.userData.setCockpit(cab);inside=cab
    }
    player.visible=s.phase!=='lost'
    player.position.copy(s.pos);player.rotation.set(s.body,-s.yaw,-s.bank,'YXZ')
    player.userData.animate(t,s.power,s.gear,s.rollAxis,s.pitchAxis,s)
    contact.visible=s.pos.y<24&&Math.abs(s.pos.z)<122&&Math.abs(s.pos.x)<14
    contact.position.set(s.pos.x,17.032,s.pos.z-.55)
    contact.material.opacity=clamp((24-s.pos.y)*.126)
    wheels.forEach((m,j)=>{
      const tail=j===2
      const local=new V([-.94,.94,0][j],tail?-.497:-1.289,tail?3.80:-1.65)
      const p=local.applyQuaternion(player.quaternion).add(s.pos)
      m.visible=contact.visible&&s.gear>.94&&s.phase!=='lost'
      m.position.set(p.x,17.045,p.z)
      m.material.opacity=clamp(1-(p.y-17-(tail?.143:.361))*1.3)
    })
    for(let j=0;j<rivals.length;j++){
      const e=s.enemies[j],m=rivals[j]
      m.visible=!!e&&e.dying<3.65
      if(m.visible){
        m.position.copy(e.pos);m.rotation.set(e.pitch,-e.yaw,-e.bank,'YXZ')
        m.userData.animate(t,.87,0,e.bank/1.1,e.pitch)
        m.scale.setScalar(1+clamp((e.dist-100)/340)*.56)
      }
      const v=visitors[j]
      const a=.2+t*.118-j*.021
      v.position.set(-400+470*Math.sin(a)-j*18,105+Math.sin(a*3)*20+j*8,-510-425*Math.cos(a)+j*27)
      v.rotation.set(.032,-PI/2-a,-.38,'YXZ');v.userData.animate(t,.88,0)
      v.visible=menu||s.air<3&&s.phase!=='return'
    }
    for(const sh of ships)sh.userData.update?.(t)
    hoop.visible=s.phase==='return'&&s.returnStage<3
    if(hoop.visible){
      hoop.position.copy(gate(s));hoop.scale.setScalar([65,37,16][s.returnStage])
      if(!s.returnStage)hoop.lookAt(s.pos);else hoop.rotation.set(0,0,0)
    }
    sun.target.position.copy(s.pos);sun.position.copy(s.pos).addScaledVector(pacific.sun,108)
    const blend=menu?0:ui.view||s.phase!=='deck'?1:clamp(s.time/1.48)
    const f=blend*blend*(3-2*blend)
    const shake=ui.motion?(s.shake**2+.013*s.power+(grounded?s.speed*.00067:0)):0
    az+=angle(s.yaw-az)*(1-Math.exp(-dt*8))
    el=damp(el,s.pitch,8,dt);lean=damp(lean,s.bank,5,dt)
    zoom=damp(zoom,ui.zoom?.68:1,10,dt)
    camera.near=cab?.056:.25;camera.up.copy(up)
    if(cab&&player.visible){
      camera.position.copy(player.userData.eye).applyQuaternion(player.quaternion).add(s.pos)
      camera.quaternion.copy(player.quaternion)
      camera.rotateX(-.025)
      camera.fov=82*zoom
    }else{
      let back=ui.view===2?27:16.65
      if(small)back*=Math.min(2,1.25/camera.aspect)
      const delta=new V(0,grounded?4.35:4.05,back).applyEuler(new T.Euler(el,-az,-lean*.18,'YXZ'))
      const look=forward(az,el).multiplyScalar(14).add(new V(0,grounded?1.18:2.5,0))
      let fov=ui.view===2?60:51+clamp((s.speed-34)/86)*5
      if(f<1){
        const a=.69+(ui.motion?.065*Math.sin(t*.19):0)
        const dist=small?17.6:14.6+Math.sin(t*.25)*.21
        const side=new V(Math.cos(a),0,-Math.sin(a))
        const shift=small?0:-2.9
        delta.lerp(new V(dist*Math.sin(a),small?4.8:2.45+Math.sin(.28*t)*.21,dist*Math.cos(a)),1-f)
        look.lerp(side.multiplyScalar(shift).add(new V(0,small?4.2:.38,0)),1-f)
        fov=f*fov+(1-f)*(small?54:37.5)
      }
      if(ui.rear&&!menu)delta.applyAxisAngle(up,PI)
      if(ui.rear&&!menu)look.multiplyScalar(-.1)
      camera.position.copy(s.pos).add(delta)
      if(s.phase==='lost')camera.position.add(new V(s.end*4,s.end*3.8,s.end*3))
      camera.position.y=Math.max(camera.position.y,2.5)
      if(Math.abs(camera.position.x)<16&&Math.abs(camera.position.z)<124&&camera.position.y>10)camera.position.y=Math.max(17.45,camera.position.y)
      camera.lookAt(look.add(s.pos));camera.rotateZ(-lean*.25)
      camera.fov=fov*zoom
    }
    camera.rotateX(shake*.018*Math.sin(t*101));camera.rotateZ(shake*.024*Math.sin(t*79));camera.rotateY(shake*.011*Math.sin(t*57))
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    pacific.update(t,camera);particles.update(dt,s)
    renderer.render(scene,camera)
  }
  return {renderer,scene,player,pacific,camera,update,resize,reset,handle:particles.handle}
}
