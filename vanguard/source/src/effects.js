import {sightHeight} from './squad.js'
import {makeImpact} from './impact.js'
import {makeOrdnance} from './ordnance.js'
import {mounts} from './fleet.js'
import {DECK_LANE} from './scale.js'
import * as T from 'three'
import {makeWreck} from './models.js'
import {sound} from './audio.js'
import {DEFS} from './sim.js'
const rand=Math.random
const height=k=>(DEFS[k]?.height||1.4)
const barrels={usv:3.15,submarine:34,fighter:4.86,heli:6.54,bomber:9.24,medic:.74,infantry:.78,engineer:.7,scout:2.6,tank:4.95,beam:4.95,turret:2.77}
const levels={infantry:1.06,engineer:1.06,medic:1.05,heli:1.08,fighter:1.02,bomber:2.02,scout:1.74,tank:1.53,beam:1.69,turret:3.21,usv:1.6,submarine:3.5}
const smallArms=k=>k==='medic'||k==='infantry'||k==='engineer'
const meters=x=>x*1.25
// Weapon reports carry across open water. Close mechanical sounds fade
// sooner. Pressure waves are spatialised at impact, not at the launcher.
function reach(e){
  const k=e.kind
  if(e.type==='repair'||e.type==='rescue'||e.type==='revive')return 34
  if(e.type==='missileBlast'||e.bomb)return 1380
  if(e.type==='death'&&!smallArms(k))return 690
  if(e.type==='grenadeBlast')return 172
  if(smallArms(k)||e.type==='grenadeThrow')return 82
  if(DEFS[k]?.naval)return 1070
  return DEFS[k]?.air||k==='sam'||k==='missile'?682:356
}
function texture(puffs){
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d')
  function disk(x,y,r,opacity){
    const grd=g.createRadialGradient(x,y,0,x,y,r)
    for(const [t,a] of [[0,1],[.28,.65],[.58,.23],[1,0]])grd.addColorStop(t,'rgba(255,255,255,'+a*opacity+')')
    g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2)
  }
  disk(64,64,64,puffs?.42:1)
  if(puffs)for(let i=0;i<42;i++){
    const a=rand()*6.28,r=Math.sqrt(rand())*40
    disk(64+r*Math.sin(a),64+r*Math.cos(a),14+rand()*14,.24)
  }
  return new T.CanvasTexture(c)
}
// Billboards, ground decals and stretched light trails are each batched by blend mode.
function batch(parent,tex,additive,ground=false){
  const count=1600
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  const attrs={}
  for(const [k,n] of Object.entries({at:3,extent:3,tint:4})){
    const attr=attrs[k]=new T.InstancedBufferAttribute(new Float32Array(count*n),n)
    attr.setUsage(T.DynamicDrawUsage);g.setAttribute(k,attr)
  }
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{sprite:{value:tex}},
    blending:additive?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
      attribute vec3 at,extent;
      attribute vec4 tint;
      varying vec4 vColor; varying vec2 vUv;
      void main(){
        vec2 p=position.xy*extent.xy;
        float co=cos(extent.z),si=sin(extent.z);
        p=mat2(co,si,-si,co)*p;
        vec4 view=modelViewMatrix*vec4(at,1.);
        ${ground?'view+=modelViewMatrix*vec4(p.x,0.,-p.y,0.);':'view.xy+=p;'}
        vColor=tint;vUv=uv;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`uniform sampler2D sprite; varying vec4 vColor; varying vec2 vUv;
    void main(){
      gl_FragColor=vec4(pow(vColor.rgb,vec3(2.15)),vColor.a*texture2D(sprite,vUv).a);
      #include <colorspace_fragment>
    }`
  })
  const obj=new T.Mesh(g,mat)
  obj.renderOrder=ground?1:additive?5:3
  obj.frustumCulled=false;parent.add(obj)
  let n=0
  return {draw(x,y,z,width,c,a,h=width,rotation=0){
    if(n>=count||a<=0)return
    attrs.at.setXYZ(n,x,y,z)
    attrs.extent.setXYZ(n,width,h,rotation)
    attrs.tint.setXYZW(n++,((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255,a)
  },flush(){
    g.instanceCount=n
    for(const a of Object.values(attrs)){
      a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
    }
    n=0
  }}
}
export function createEffects(scene,floor=()=>0){
  const impact=makeImpact(scene),ordnance=makeOrdnance(scene)
  const tex=texture(),cloudTex=texture(true)
  const embers=batch(scene,cloudTex,true),cloud=batch(scene,cloudTex,false),lights=batch(scene,tex,true),decal=batch(scene,tex,false,true),groundLight=batch(scene,tex,true,true)
  const dots=[],shots=[],stains=[]
  let footprint=.05,observer=null
  // At wide zoom only the emitted light widens, never the source models.
  const pixel=(x,y,z)=>observer?.isPerspectiveCamera?footprint*Math.hypot(
    x-observer.position.x,y-observer.position.y,z-observer.position.z):footprint
  // Reuse a fixed number of local light sources to avoid recompiling the
  // terrain/armor shaders as shots appear and expire.
  const flashes=Array.from({length:3},()=>{
    const l=new T.PointLight(0xff8720,0,9,2)
    scene.add(l);return l
  })
  function lightAt(x,y,z,tint,intensity,distance){
    let slot=flashes[0]
    for(const l of flashes)if(l.intensity<slot.intensity)slot=l
    if(intensity<=slot.intensity)return
    slot.position.set(x,y,z);slot.color.setHex(tint)
    slot.intensity=intensity;slot.distance=distance
  }
  const lines=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),650)
  const dummy=new T.Object3D(),axis=new T.Vector3(0,1,0),v=new T.Vector3(),color=new T.Color()
  lines.frustumCulled=false;lines.renderOrder=6;scene.add(lines)
  const debris=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x353436,flatShading:true}),140)
  debris.frustumCulled=false;debris.castShadow=true;scene.add(debris)
  function trail(x,y,z,x2,y2,z2,w,c,power){
    if(lines.count>=650)return
    v.set(x2-x,y2-y,z2-z)
    dummy.position.set((x+x2)*.5,(y+y2)*.5,(z+z2)*.5)
    dummy.scale.set(w,Math.max(.001,v.length()),w)
    dummy.quaternion.setFromUnitVectors(axis,v.normalize())
    dummy.updateMatrix()
    lines.setMatrixAt(lines.count,dummy.matrix)
    lines.setColorAt(lines.count++,color.setHex(c).multiplyScalar(power))
  }
  function puff(x,y,z,r,c,a,life,vy,vx=0,vz=0,style=0){
    if(dots.length>1500||(style===0&&dots.length>1200))return
    dots.push({x,y,z,r,c,a,life,vy,vx,vz,style,t:0,ang:rand()*6.28})
  }
  function fire(x,y,z,r){
    const n=rand(),dx=(rand()-.5)*r*.74,dz=(rand()-.5)*r*.74
    // Varied, wind-blown tongues of flame and the occasional lofted ember.
    puff(x+dx,y,z+dz,r*(.62+n*.49),n>.52?0xff4800:0xff9419,1.22,.28+rand()*.3,r*2.1,(rand()-.25)*r,(rand()-.5)*r,5)
    if(rand()<.28)puff(x+dx,y,z+dz,r*.012,0xff9b34,.8,.36+rand()*.77,5+rand()*3,.65+rand()*1.2,.2,2)
    if(rand()<.53)puff(x+dx,y+.15,z+dz,1.25*r,0x302e32,.76,1.3+rand(),1.16*r+.6,.44+rand()*.25,.12)
  }
  function explosion(x,y,z,r,heavy){
    const mass=Math.min(3.2,Math.sqrt(Math.max(r,1)*.47))
    if(heavy||r>.65)impact.ignite(x,y,z,heavy?r*.93:r*.64,heavy?1:.34)
    shots.push({blast:true,x,y,z,r,t:0,life:heavy?.58*mass:.24})
    for(let i=0;i<(heavy?37:8);i++){
      const b=rand()*6.28,k=(rand()+.34)*(heavy?10:6)*mass,dx=Math.cos(b)*k,dz=Math.sin(b)*k
      puff(x,y,z,(.026+rand()*.044)*mass,0xffb63d,1,.26+rand()*.75*mass,(rand()*9+2)*mass,dx,dz,2)
      if(!heavy)continue
      if(i<12)puff(x,y,z,(.064+rand()*.19)*mass,0,1,1.7*mass,(rand()*8+1)*mass,dx*.89,dz*.89,3)
      if(i<15)puff(x,y,z,r*.69,0xff892b,.85,.23+rand()*.26*mass,rand()*3*mass,dx*.5,dz*.5,1)
      if(i<11)puff(x,y,z,r*.91,0x3f3832,.65,1.46+rand()*1.51*mass,(1.2+rand()*2)*mass,dx*.24+1.36,dz*.23)
    }
  }
  function event(e,view,race,unit,persistent=false){
    const {kind:k,x,z,tx,tz}=e
    const dx=x-view.x,dz=z-view.z,dist=Math.hypot(dx,dz)
    const distance=meters(Math.hypot(dist,view.fps?(e.y||0)-(observer?.position.y||0):0))
    const falloff=reach(e)
    const volume=1/(1+(distance/(falloff*(view.fps?1:1.28)))**1.62)
    const pan=view.fps?(dx*-Math.cos(view.yaw)+dz*Math.sin(view.yaw))/Math.max(dist,1):dx/Math.max(92,falloff*.48)
    const local=e.id===view.fps, receiving=e.target===view.fps&&!!view.fps
    if(e.type==='deck'&&['takeoff','parked'].includes(e.phase))sound(e.phase==='parked'?'catch':'deck',volume*.82,pan,local)
    if(e.type==='scramble'){
      sound('pulse',volume*.4,pan,local,1.21)
      for(let j=0;j<12;j++){
        const a=j*2.39996
        puff(tx,e.ty,tz,.081,0x68f8ff,.91,.12+rand()*.36,rand()*4-2,Math.sin(a)*4,Math.cos(a)*4,2)
      }
      lightAt(tx,e.ty,tz,0x55ceff,8,3)
    }else if(e.type==='sortie'){
      sound('tools',volume*.23,pan,local,1.35)
      for(let i=0;i<6;i++)puff(x,e.y+.15,z,.37,0x978f80,.35,.61,.37,rand()*5-2.5,rand()*5-2.5)
    }else if(e.type==='repair'){
      if(dist<72)sound('tools',volume*.98,pan)
    }else if(e.type==='rescue'||e.type==='revive'){
      sound('aid',volume*.94,pan)
    }else if(e.type==='flare'){
      sound('flares',volume*3.4,pan,local)
      for(const side of [-1,1])for(let i=0;i<7;i++){
        const a=e.yaw+Math.PI+side*(.48+rand()*.8)
        const speed=23+rand()*39
        puff(x,e.y,z,.28,0xffaf48,1,1.18+rand()*.83,rand()*5-2,Math.sin(a)*speed,Math.cos(a)*speed,7)
      }
    }else if(e.type==='grenadeBlast'||e.type==='missileBlast'){
      const rocket=e.type==='missileBlast'
      const size=e.torpedo?6.7:e.bomb?20.5:rocket?Math.max(4.6,Math.min(18.4,(e.radius||15)*.45)):2.29
      const close=local&&distance<80
      if(!e.torpedo||e.y>-6)explosion(x,Math.max(.14,e.y+size*.104),z,size,true)
      if(e.bomb)sound('bomb',volume*.84,pan,close)
      sound('frag',volume*(rocket?.32:.86),pan,close)
      sound('blast',volume*(rocket?.78:.57),pan,close)
      if(size>6)sound('breach',volume*.65,pan,close)
    }else if(e.type==='grenadeThrow'){
      if(e.bomb)sound('prime',volume*.57,pan,local,.88)
      else if(local)sound('exhaust',.19,.22)
      else sound('prime',volume*.22,pan)
    }else if(e.type==='screen'){
      shots.push({screen:true,x,y:e.y,z,tx,ty:e.ty,tz,t:0,life:e.flight})
      sound('launch',volume*.9,pan)
      for(let j=0;j<8;j++)puff(x,e.y,z,1.35+rand()*2,0xf4e7cb,.61,.6+rand(),4,(rand()-.5)*8,(rand()-.5)*8)
    }else if(e.type==='intercept'&&e.shield){
      explosion(tx,e.ty,tz,12,true)
      sound('frag',volume*.84,pan)
    }else if(e.type==='intercept'){
      sound('vulcan',volume*.91,pan,false,1.14)
      // CIWS tracers originate at the ship's actual mount. Stagger the
      // bursts so a complete intercept remains legible across several frames.
      const muzzle=new T.Vector3(x,e.y,z),mount=mounts[k]
      if(unit&&mount){
        muzzle.set(...mount.slice(0,3)).multiplyScalar(unit.root.scale.x)
          .applyQuaternion(unit.root.quaternion).add(unit.root.position)
      }
      for(let j=0;j<10;j++){
        const u=j/10
        shots.push({x:muzzle.x,y:muzzle.y,z:muzzle.z,
          tx:tx+(rand()-.5)*7,ty:e.ty+(rand()-.5)*7,tz:tz+(rand()-.5)*7,
          ciws:true,light:true,t:-u*.212,life:.081+.083*rand(),self:false,hit:false})
      }
      explosion(tx,e.ty,tz,k==='carrier'?9.2:6.1,true);sound('frag',volume*.46,pan)
    }else if(e.type==='missileLaunch'){
      if(e.torpedo){sound('torpedo',volume,pan,local);return}
      if(k==='missile'||k==='sam'){
        const a=Math.atan2(tx-x,tz-z),scale=unit?.root.scale.x||1
        const dx=Math.sin(a),dz=Math.cos(a),sy=(unit?.root.position.y||0)+2.65*scale
        const muzzle=k==='sam'?1.62:2.38
        const mx=x+dx*scale*muzzle,mz=z+dz*scale*muzzle
        const size=k==='sam'?1:1.34
        shots.push({ignition:true,x:mx,y:sy+.28*scale,z:mz,t:0,life:.52,dx,dz,r:size*scale})
        for(let i=0;i<23;i++){
          const a=rand()*6.28,s=.55+rand()*1.12,vv=2+rand()*7,tail=scale*(2.38+rand()*1.26)
          const sx=x-dx*tail,sz=z-dz*tail
          puff(sx,sy-1.16*scale,sz,s*1.76,0xb7b4ac,.69,1.35+rand()*.88,.8+rand(),Math.sin(a)*vv-dx*4,Math.cos(a)*vv-dz*4)
          if(i<12)puff(sx,sy-scale,sz,.047,0xffb850,1.2,.12+rand()*.49,rand()*4,-dx*vv*2+Math.sin(a)*2,-dz*vv*2+Math.cos(a)*2,2)
        }
      }
      if(receiving)sound('warning',1.35,0,false,1)
      sound('launch',volume*.86,pan,local)
      sound('exhaust',volume*.71,pan,local)
      if(k==='infantry'||k==='drone'){
        lightAt(x,e.y,z,0xff913a,14,5)
        for(let i=0;i<9;i++)puff(x,e.y,z,.53,0x9b9288,.56,.41+rand()*.4,rand(),rand()*3-1.5,rand()*3-1.5)
      }else if(!local||!DEFS[k].air)for(let i=0;i<12;i++)puff(x+(rand()-.5)*1.3,e.y-1,z+(rand()-.5)*2.2,2.81,0xb6ada5,.46,.7+rand(),rand()*.65,rand()*3-1.5,rand()*3-1.5)
    }else if(e.type==='shot'){
      const beam=k==='beam',light=smallArms(k)||k==='scout'||k==='usv'||k==='jammer'
      const scale=unit?.root.scale.x||1,mount=mounts[k],yaw=unit?.root.rotation.y||0
      const mx=mount?x+scale*(Math.sin(yaw)*mount[2]+Math.cos(yaw)*mount[0]):x
      const mz=mount?z+scale*(Math.cos(yaw)*mount[2]-Math.sin(yaw)*mount[0]):z
      const a=Math.atan2(tx-mx,tz-mz),d=Math.min(Math.hypot(tx-mx,tz-mz)*.75,(mount?.[3]||barrels[k]||1)*scale)
      const sx=mx+Math.sin(a)*d,sz=mz+Math.cos(a)*d
      const y=mount?mount[1]*scale+(unit?.root.position.y||0):DEFS[k].air?(unit?.root.position.y??0)+(levels[k]||1.02)*scale:local?e.y:(unit?.root.position.y||0)+(k==='infantry'&&unit?sightHeight(unit.e,DEFS[k]):levels[k]||DEFS[k].eye)*scale,ty=e.ty??.6
      const len=Math.hypot(tx-sx,tz-sz)
      const naval=DEFS[k].naval
      const life=beam?.27:Math.max(.055,Number.isFinite(e.flight)?e.flight:len/750)
      const r=light?.34:naval?3.18:DEFS[k].air?1.7:2.09
      shots.push({x:sx,y,z:sz,tx,ty,tz,beam,light,t:0,life,self:local,hit:e.target,r,
        arc:beam?0:Math.min(.981*life*life,len*.023),naval,len})
      if(naval&&!beam&&!light&&k!=='boat'){
        for(let i=0;i<13;i++){
          const side=i%2?1:-1,velocity=rand()*9+3
          const vx=side*Math.cos(a)*velocity+Math.sin(a)*6,vz=-side*Math.sin(a)*velocity+Math.cos(a)*6
          puff(sx,y,sz,1.74+rand()*1.63,0xbaafa3,.55,1.14+rand()*.69,rand()*1.8,vx,vz)
          if(i<7)puff(sx,y,sz,1.96,0xff7c28,1.2,.12+rand()*.12,rand()*1.45,vx*.83,vz*.83,5)
        }
      }
      if(!local||!DEFS[k].air)puff(sx,y,sz,light?.64:1.2,0xbeb39e,.46,.55,.55,Math.sin(a),Math.cos(a))
      if(DEFS[k].naval&&k!=='boat')sound('navgun',volume*(local?.88:.6),pan,local,k==='carrier'?1.22:.94)
      else if(DEFS[k].air)sound('vulcan',volume*(local?.81:.45),pan)
      else if(beam)sound('pulse',volume*.35,pan,local)
      else if(light)sound(local?'snap':'rifle',volume*(local?.51:.16),pan,local)
      else{
        sound('cannon',volume*(local?.39:.26),pan,local)
        if(local||dist<180)sound('howitzer',volume*(local?.57:.22),pan,local)
      }
      if(receiving)sound('strike',light?.19:.42,-pan)
      else if(local&&e.target)sound('strike',light?.18:.27,pan*.28)
      else if(view.fps && !local && Math.hypot(tx-view.x,tz-view.z)<4.5 && rand()<.33)sound('flyby',.14,Math.sign(pan)*.72)

    }else if(e.type==='death'){
      const r=Math.min(23,DEFS[k].r)
      explosion(x,e.y+height(k)*.38,z,r+.58,r>.58)
      // Urban cover persists in the replicated map state, including for
      // late joiners. Never draw a second, short-lived hull at that site.
      if(!persistent){
        const wreck=makeWreck(k,race,e.team)
        wreck.position.set(x,e.y,z);wreck.rotation.y=e.yaw??rand()*6.28
        scene.add(wreck)
        stains.push({x,z,r,fall:DEFS[k].air?e.y:0,t:0,life:k==='boat'?4:r>.58?26:10,wreck,k})
      }
      if(r>.58)sound('blast',volume*(r>3?.87:.5),pan,r>3&&dist<70)
      if(r>7)sound('breach',volume*.65,pan,local)
    }
  }
  function update(dt,time,items,camera,controlled,state){
    observer=camera
    footprint=2/(Math.max(640,Math.min(1800,typeof innerWidth==='number'?innerWidth:1280))*camera.projectionMatrix.elements[0])
    lines.count=debris.count=0
    for(const l of flashes)l.intensity=0
    ordnance.update(dt,time,state,puff,trail,lights,lightAt,controlled,pixel,camera)
    impact.update(dt,camera)
    const pv=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),fr=new T.Frustum().setFromProjectionMatrix(pv)
    const sphere=new T.Sphere()
    for(const obj of items.values()){
      const e=obj.e, k=e.kind, r=DEFS[k].r,{x,z}=obj.root.position
      sphere.center.set(x,1+obj.root.position.y,z);sphere.radius=r+3
      if(!fr.intersectsSphere(sphere))continue
      if(!e.naval&&k!=='boat'&&!e.air)decal.draw(x,e.y+.035,z,r*(DEFS[k].building?3.55:3.2),0x1a150f,.76,r*2.85)
      if(e.deckDisabled){
        const p=v.set(DECK_LANE,21,Math.max(-81,Math.min(81,e.deckHitZ||0)))
          .applyQuaternion(obj.root.quaternion).add(obj.root.position)
        lightAt(p.x,p.y,p.z,0xff6513,430+87*Math.cos(14*time),46)
      }
      if(e.id===controlled)continue
      if(e.air){
        if(e.deck==='parked'||k==='drone'||e.airbridge==='cargo')continue
        const y=obj.root.position.y
        if(k==='heli'){
          if(y<20&&rand()<dt*34){
            const a=rand()*Math.PI*2,dx=Math.sin(a),dz=Math.cos(a)
            puff(x+dx*4,.08,z+dz*4,4.3,0xc2c2ac,.43*(1-y/20),1.1,.62,dx*11,dz*11)
          }
        }else{
          const bomber=k==='bomber',dir=new T.Vector3(0,0,-1).applyQuaternion(obj.root.quaternion)
          for(const side of [-1,1]){
            const tail=new T.Vector3(side*(bomber?3.64:1.1),bomber?2.14:.98,bomber?-13.77:-7.19)
            tail.applyQuaternion(obj.root.quaternion).add(obj.root.position)
            const tip=tail.clone().addScaledVector(dir,.25+e.speed*.035+rand()*.27)
            lights.draw(tail.x,tail.y,tail.z,bomber?3.99:2.19,0x77caff,1.65)
            trail(tail.x,tail.y,tail.z,tip.x,tip.y,tip.z,bomber?.44:.24,0x8bdeff,1.7)
            if(rand()<dt*31){
              const p=new T.Vector3(side*(bomber?15.64:5.13),bomber?3:1.34,bomber?-7.02:-2.33)
              p.applyQuaternion(obj.root.quaternion).add(obj.root.position)
              puff(p.x,p.y,p.z,1.29,0xe1ecf6,.19+Math.abs(e.roll)*.17,.71,.06)
            }
          }
        }
        if(e.hp<e.maxHp*.44&&rand()<dt*25)fire(x,y+.6,z,.75)
        continue
      }
      if(e.progress<1){
        groundLight.draw(x,e.y+.05,z,r*3,0x38cfff,.35+.1*Math.sin(time*5))
        if(rand()<dt*14)puff(x+(rand()-.5)*r*1.3,e.y+height(k)*e.progress,z+(rand()-.5)*r*1.3,.04,0x94edff,1,.54,4,rand()*2-1,rand()*2-1,2)
      }else if(k==='reactor'&&obj.root.userData.race!==2&&rand()<dt*11){
        const sn=Math.sin(e.yaw),cs=Math.cos(e.yaw)
        puff(x+4.53*cs-3.25*sn,e.y+12.8,z-3.25*cs-4.53*sn,3.51,0xedffff,.34,2.96,2.95+rand()*.53,1.36+rand()*.91,-.3)
      }
      if(!e.naval&&e.moving&&rand()<dt*14){
        const boat=k==='boat',a=e.yaw
        if(k==='tank'||k==='beam'||k==='missile'||boat){
          for(const side of [-1,1]){
            const offset=(DEFS[k].width||2.72)*.425*side
            const bx=x-Math.sin(a)*r+Math.cos(a)*offset,bz=z-Math.cos(a)*r-Math.sin(a)*offset
            if(boat)puff(bx,-.026,bz,.69,0xd0efff,.61,1.24,0,Math.cos(a)*side*.84,-Math.sin(a)*side*.84,4)
            else if(obj.root.userData.race!==2&&dots.length<760){
              puff(bx,floor(bx,bz)+.027,bz,.6,0x4a3625,.3,3.6,0,0,0,6)
              dots[dots.length-1].ang=a
            }
          }
        }
        puff(x-Math.sin(a)*r,boat?-.02:e.y+.12,z-Math.cos(a)*r,boat?1.2:r,boat?0xb4edff:0xb7a479,boat?.55:.43,boat?1.5:.87,boat?0:.45,rand()*.34,-rand()*.22,boat?4:0)
      }
      if(e.repairing){
        const b=time*4+e.id
        lights.draw(x+r*Math.sin(b),e.y+.85,z+r*Math.cos(b),1.22,0x4dffbf,.8)
        if(rand()<dt*10)puff(x+r*Math.sin(b),e.y+.85,z+r*Math.cos(b),.029,0x62ffdf,1,.6,4,rand()-.5,rand()-.5,2)
      }else if(e.progress===1&&!e.submerged&&e.hp/e.maxHp<.42&&r>.55){
        const strength=1+.22*Math.sin(13*time+e.id)+.12*Math.cos(23*time)
        const flameX=x+(e.naval?.065:.37)*r,flameY=e.y+height(k)*(e.naval?.34:.65)
        const size=Math.min(r,29)
        lightAt(flameX,flameY+.8,z+.14*r,0xff8423,14*size*strength,4+size)
        lights.draw(flameX,flameY,z,size*2,0xff6c20,.44*strength)
        if(rand()<dt*21)fire(flameX,flameY,z-.14*r,.4*size+.24)
      }
    }
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i],{x,y,z,tx,ty,tz,beam,light,r}=s
      if(s.t<0){s.t+=dt;continue}
      const p=s.t/s.life,f=1-p
      if(s.screen){
        const h=Math.min(1,(s.t+dt)/s.life),tail=Math.max(0,h-.12)
        const alt=k=>y+(ty-y)*k+108*k*(1-k)
        const ax=x+(tx-x)*h,ay=alt(h),az=z+(tz-z)*h
        const thick=Math.max(.42,Math.min(4,pixel(ax,ay,az)))
        trail(x+(tx-x)*tail,alt(tail),z+(tz-z)*tail,ax,ay,az,thick,0xc5f6ff,2.4)
        lights.draw(ax,ay,az,thick*10,0xffe6b2,2.3)
        for(let j=0;j<4;j++){
          const k=Math.max(0,h-dt*(j*.25)/s.life)
          puff(x+(tx-x)*k,alt(k),z+(tz-z)*k,thick*2.1,0xe4f1fb,.62,.72,1,.3,.3)
        }
      }else if(s.ignition){
        const extension=(2+Math.sin(3*p)*5)*r,dx=s.dx,dz=s.dz
        const bx=x-dx*4*r,bz=z-dz*4*r
        for(const [width,c,b] of [[.62,0xfb5722,1.36],[.27,0xffe48a,2.36]]){
          trail(bx,y-1.4*r,bz,bx-dx*extension*.81,Math.max(y-2*r,floor(bx,bz)+.2),bz-dz*extension*.81,width*r*f,c,b*f)
          trail(x,y,z,x+dx*extension,y+.24*extension,z+dz*extension,width*r*f*.54,c,b*f)
        }
        lights.draw(x,y,z,6.6*r,0xffae2c,f*2.1)
        lights.draw(bx,y-r,bz,r*10,0xff6617,f*2.8)
        lightAt(bx,y-r,bz,0xff9b32,320*r*r*f,16*r)
        groundLight.draw(bx,floor(bx,bz)+.08,bz,r*16,0xff8a31,f*1.24)
      }else if(s.blast){
        lightAt(x,y+.8,z,0xff9336,34*r*r*f*f,5+r*4.15)
        lights.draw(x,y,z,r*(1.42+p*2.65),0xff6415,f*f*1.3)
        lights.draw(x,y,z,r*(1.1+p),0xffe278,f*f*1.86)
        if(y-floor(x,z)<r*2)groundLight.draw(x,floor(x,z)+.07,z,r*5.5,0xff931a,f*f*1.25)
      }else{
        const pulse=Math.max(0,1-s.t/(light?.063:.118))
        const flash=s.ciws?6.2:light?.82:s.naval?7:3.72
        if(!light&&pulse>0)lightAt(x,y+.25,z,beam?0x32cfff:0xffbb4a,14*flash*pulse,4+flash*2)
        if((!s.self||s.naval)&&pulse>0){
          const glow=Math.max(flash,Math.min(24,pixel(x,y,z)*4))
          lights.draw(x,y,z,glow*(1+pulse),beam?0x38dbff:0xff9a1f,pulse*1.8)
          lights.draw(x,y,z,glow*.54,0xfffee2,pulse*2)
        }
        if(y-floor(x,z)<flash*2)groundLight.draw(x,floor(x,z)+.07,z,flash*3,beam?0x19aaff:0xff9f32,pulse*.7)
        if(beam){
          const g=Math.min(20,Math.max(1,pixel(tx,ty,tz)*3.05))
          for(const [w,c,pwr] of [[.086,0xddffff,2],[.17,0x39cfff,.72],[.32,0x12caff,.18],[.58,0x10cfff,.08]])trail(x,y,z,tx,ty,tz,w*g,c,pwr*f)
          lights.draw(tx,ty,tz,4.75*g,0x44ffff,f*1.6)
        }else{
          const head=Math.min(1,(s.t+dt)/s.life)
          const q=Math.max(0,head-Math.min(.42,Math.max(.056,.036/s.life)))
          const px=x+(tx-x)*head,py=y+(ty-y)*head+(s.arc||0)*4*head*(1-head),pz=z+(tz-z)*head
          const scale=Math.min(3.4,pixel(px,py,pz))
          const width=s.ciws?Math.max(.11,scale*.69):Math.max(light?.018:.052,scale*(light?.4:.66))
          trail(x+(tx-x)*q,y+(ty-y)*q+(s.arc||0)*4*q*(1-q),z+(tz-z)*q,px,py,pz,width,0xffcb50,1.91)
          lights.draw(px,py,pz,Math.max(light?.44:1.33,scale*3.4),0xfff3b1,2.2)
        }
      }
      if((s.t+=dt)>=s.life){
        shots.splice(i,1)
        if(!s.blast&&(s.hit||s.self)){
          // Resolve the visible contact on the near side of a large hull.
          const target=items.get(s.hit)?.e
          let u=0
          if(target&&s.len>0&&!smallArms(target.kind)){
            const d=DEFS[target.kind],yaw=Math.atan2(x-tx,z-tz)-target.yaw
            const edge=d.width?Math.min(d.width/(2*Math.abs(Math.sin(yaw))),d.length/(2*Math.abs(Math.cos(yaw)))):d.r
            u=Math.min(.45,edge/s.len)
          }
          const ex=tx+(x-tx)*u,ez=tz+(z-tz)*u,ey=Math.max(.04,ty+(y-ty)*u)
          explosion(ex,ey,ez,s.naval&&!light?r*1.55:r??.7,!!s.naval&&!light)
          if(s.naval&&!light&&observer?.isPerspectiveCamera&&Math.hypot(ex-observer.position.x,ez-observer.position.z)<108)sound('breach',.43)
          if(s.self&&!light)sound('frag',.24)
        }
      }
    }
    for(let i=stains.length-1;i>=0;i--){
      const s=stains[i]
      const earth=floor(s.x,s.z)
      if(s.fall>0){
        const body=s.wreck
        body.position.y=Math.max(earth+.04,s.fall-3.924*s.t*s.t)
        body.rotateX(-dt*1.95);body.rotateZ(dt*2.7)
        s.x+=dt*4*Math.sin(body.rotation.y);s.z+=dt*4*Math.cos(body.rotation.y)
        body.position.x=s.x;body.position.z=s.z
        fire(s.x,body.position.y,s.z,s.r)
        if(body.position.y<earth+.05){
          explosion(s.x,earth+.52,s.z,s.r*1.58,true);s.fall=0
          body.rotation.z=.28;body.rotation.x=-.14
          sound('blast',.66/(1+body.position.distanceTo(camera.position)/750))
        }
        s.t+=dt;continue
      }
      decal.draw(s.x,earth+.041,s.z,s.r*4.7,0x160e08,Math.min(1,(s.life-s.t)*.26))
      s.wreck.position.y=earth-Math.max(0,s.t-s.life+3)*height(s.k)*.38
      if(s.r>.58&&s.t<Math.min(6,s.life-1)){
        lightAt(s.x,earth+.8,s.z,0xff751a,3.8*s.r*(1+.27*Math.cos(time*12+s.x)),3+s.r)
        if(rand()<dt*20)fire(s.x,earth+.5,s.z,s.r*.54+.35)
      }
      if((s.t+=dt)>=s.life){scene.remove(s.wreck);stains.splice(i,1)}
    }
    for(let i=dots.length-1;i>=0;i--){
      const p=dots[i],{x,y,z,r,c,a,ang,style}=p,f=p.t/p.life
      if(style===0)cloud.draw(x,y,z,r*(1+f*2),c,a*(1-f),r*(1+f*2),ang+f)
      if(style===1)lights.draw(x,y,z,r*(1.3-f),c,a*(1-f))
      if(style===5)embers.draw(x,y,z,r*(1.1-f),c,a*(1-f*f),r*(1.55-f),.22*Math.sin(f*6+ang)-.1)
      if(style===4)decal.draw(x,-.033,z,r*(1+f),c,a*(1-f),.85,ang)
      if(style===6)decal.draw(x,y,z,r,c,a*(1-f),.86,ang)
      if(style===7){
        trail(x,y,z,x-p.vx*.092,y-p.vy*.092,z-p.vz*.092,.077,0xffdb8d,3)
        lights.draw(x,y,z,1.26,0xffb345,2.3*(1-f))
        p.vy-=dt*5.5;p.vx*=Math.exp(-dt*1.34);p.vz*=Math.exp(-dt*1.34)
        if(rand()<dt*16)puff(x,y,z,.33,0xfcf1db,.48,.84,.35)
      }
      if(style===2){
        trail(x,y,z,x-p.vx*.055,y-p.vy*.055,z-p.vz*.055,r*(1-f),c,1.8)
        lights.draw(x,y,z,.38,c,1-f)
      }
      if(style===3&&debris.count<140){
        dummy.position.set(x,y,z);dummy.scale.set(r,r*.62,r*1.37);dummy.rotation.set(ang*f*3,ang,ang*f*2)
        dummy.updateMatrix();debris.setMatrixAt(debris.count++,dummy.matrix)
      }
      p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=dt*p.vy
      if(style===2||style===3){
        p.vy-=dt*7.848
        const earth=floor(p.x,p.z)
        if(p.y<earth&&!p.bounced&&p.vy<0){
          p.y=earth+.012;p.vy=-p.vy*.36;p.vx*=.62;p.vz*=.62;p.bounced=true
        }
      }
      if((p.t+=dt)>p.life||p.y<-.18)dots.splice(i,1)
    }
    for(const b of [cloud,embers,lights,decal,groundLight])b.flush()
    lines.instanceMatrix.needsUpdate=debris.instanceMatrix.needsUpdate=true
    if(lines.instanceColor)lines.instanceColor.needsUpdate=true
  }
  return {event,update,clear(){ordnance.clear();impact.clear();for(const s of stains)scene.remove(s.wreck);dots.length=shots.length=stains.length=0}}
}
