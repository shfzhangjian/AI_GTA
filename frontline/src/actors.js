import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import actorData from './actor-data.js'

const V = THREE.Vector3, Q = THREE.Quaternion
const X = new V(1,0,0), Y = new V(0,1,0), Z = new V(0,0,1)
const clamp = THREE.MathUtils.clamp
let loaded, rig
const kit = {}

export async function loadActors() {
  if (!loaded) loaded = (async () => {
    const bytes = Uint8Array.from(atob(actorData), c => c.charCodeAt(0))
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    rig = await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(), '')
    let base
    rig.scene.traverse(o => {
      if (o.isSkinnedMesh) {
        o.castShadow = o.receiveShadow = true
        o.boundingSphere = new THREE.Sphere(new V(0,0,93),134)
        base = o.material
      }
    })
    for (const side of ['blue', 'red']) kit[side] = equipment(side === 'blue', base)
  })()
  return loaded
}

// Merge all rigid parts on each bone. Vertex colours bake in the seam shading and weave.
function parts(name, draw) {
  const pieces = []
  let seed = 3721
  function add(g, x,y,z, color, rx=0,ry=0,rz=0) {
    if(g.index) g = g.toNonIndexed()
    if (g.attributes.uv) g.deleteAttribute('uv')
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    const p = g.attributes.position, n=g.attributes.normal, colors = new Float32Array(p.count*3)
    const rgb = new THREE.Color(color)
    for (let i=0; i<p.count; i++) {
      seed = (seed*16807)%2147483647
      const shade = 0.78 + .10*n.getY(i) + (seed/2147483647)*.28
      colors[i*3] = rgb.r*shade
      colors[i*3+1] = rgb.g*shade
      colors[i*3+2] = rgb.b*shade
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3))
    pieces.push(g)
  }
  function box(x,y,z,w,h,d,color,bevel=0,rx,ry,rz) {
    add(bevel ? new RoundedBoxGeometry(w,h,d,1,bevel) : new THREE.BoxGeometry(w,h,d), x,y,z,color,rx,ry,rz)
  }
  function oval(x,y,z,w,h,d,color,rx,ry,rz) {
    add(new THREE.SphereGeometry(1,14,10).scale(w,h,d), x,y,z,color,rx,ry,rz)
  }
  function rod(x,y,z,r,h,color,rx,ry,rz) {
    add(new THREE.CylinderGeometry(r,r,h,10), x,y,z,color,rx,ry,rz)
  }
  draw(box,oval,rod,add)
  const m = new THREE.Mesh(mergeGeometries(pieces), new THREE.MeshStandardMaterial({
    vertexColors:true, roughness:.76, metalness:.14
  }))
  m.name = name
  m.castShadow = m.receiveShadow = true
  // Subtle wear on the equipment. Model coordinates keep the grain stable in motion.
  m.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 gearP;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngearP = position;')
    shader.fragmentShader = `
      varying vec3 gearP;
      float grain(vec3 p){
        p = fract(p*vec3(.1031,.1030,.0973));
        p += dot(p,p.yxz + 33.33);
        return fract((p.x+p.y)*p.z);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float coarse = grain(floor(gearP*0.4))*.45+grain(floor(gearP*0.88))*.35+grain(floor(gearP*2.54))*.20;
      float mottle = .80 + .21*step(.40,coarse)+.13*step(.68,coarse);
      diffuseColor.rgb *= mottle*(.86+.29*grain(floor(gearP*5.)));
    `)
  }
  return m
}

function equipment(ally, base) {
  const trim = ally ? 0x404337 : 0x624e37
  const fabric = ally ? 0x696d56 : 0xa78958
  const black = 0x161915, rubber = 0x272923, metal = 0x454640
  const badge = ally ? 0x22baff : 0xff4414
  const helmet = parts('Headset',(box,oval,rod,add)=>{
    // Local +Z is the front of the head. Units on the bones are centimetres.
    oval(0,9.4,4.3,9.1,12.6,11.1,0x252620)
    oval(0,6.2,9.6,7.7,8.9,6.2,rubber)
    for (let i=0;i<4;i++) box(0,2.7+i*1.25,15.1,5.6+i*.7,.34,.65,black)
    box(0,11.8,13.7,18.6,7,5,black,1.9)
    for(const s of [-1,1]) {
      box(s*4.55,11.9,15.7,8.3,5.2,1.85,0x1c2e2b,.84,0,-s*.2)
      box(s*4.55,13.6,16.65,7.4,.25,.38,0x667672,0,0,-s*.2)
      box(s*9.5,10.9,3.7,4.4,9.2,8,rubber,1.6,.12)
      box(s*10.9,10.8,3.7,2.2,7.5,6.3,trim,.8,.13)
      box(s*8,5.8,6,1.6,12,2.5,trim,.62,.65,0,s*.23)
      box(s*7.7,8,11.6,2,3.2,1.7,metal,.3,.35)
    }
    add(new THREE.SphereGeometry(1,22,12,0,Math.PI*2,0,1.73).scale(11.7,11.5,14.3),0,16.65,4.5,fabric,.15)
    oval(0,15.85,4.4,11.85,2.15,14.81,trim,.16)
    for (const s of [-1,1]){
      box(s*11.22,16.85,4.95,1.5,2.8,12.3,black,.35,-.16)
      box(s*11.4,17.1,5.1,1.56,1.2,10.7,metal,0,-.16)
      box(s*10,21.35,2.6,2.2,4.2,7.8,trim,.4,0,0,s*.45)
      for (let i=0;i<4;i++) box(s*11.9,16.95,1.9+i*2.3,.7,1.8,.72,black,.12)
    }
    box(0,19.9,17.8,6.3,5.5,1.9,rubber,.5,-.27)
    box(0,19.4,19.25,3.6,3.7,1.4,black,.3,-.22)
    box(0,18.5,-9.3,11,5.3,2.6,trim,.7)
    box(0,18.6,-10.8,7.2,1.35,.6,badge)
    rod(-8,6,12,.39,13.1,black,1.85,0,.98)
    oval(-4.4,5.2,16.6,2.1,1.3,1.35,black)
  })
  const pack = parts('Field Pack',(box,oval,rod)=>{
    box(0,-2,-21.6,28,34,13.8,trim,3.1)
    box(0,-1.9,-25.6,26,32,10.8,fabric,2.1)
    box(0,-8,-30.6,24,16,6,trim,1.5)
    box(0,5,-31,22.3,7,3.2,trim,.7)
    box(0,5,-32.8,13.8,4,1,black,.23)
    for (let j=0;j<3;j++) box((j-1)*3.25,5,-33.45,1.8,2.65,.55,badge,0,0,0,-.4)
    for(let i=0;i<4;i++) {
      const y=-2.9-i*3.45
      box(0,y,-33.7,21.8,1.76,.6,fabric)
      for(let j=-2;j<3;j++) box(j*4.4,y,-34.1,.35,1.86,.3,trim)
    }
    for (const s of [-1,1]) {
      box(s*11.9,-2,-31.2,2,31,1.6,trim,.42)
      box(s*11.9,1,-32,2.7,3.5,1.65,black,.54)
      box(s*12.7,9.3,.2,6.2,23.3,30,trim,2.1,-.12,0,s*.06)
      box(s*12.8,7,14.5,5.5,22,2.8,fabric,.5,.08)
      box(s*12.8,1.6,16,5.4,4,2,rubber,.41)
      box(s*15.2,-9.5,-22,6.9,15.2,10,trim,.96)
      box(s*15.2,-5.8,-22,7.3,5.3,10.8,fabric,.5)
    }
    box(15.8,4.8,-19.2,6.3,13,8.2,rubber,.94)
    rod(16.1,24,-19.5,.38,28,black,0,0,-.07)
    rod(15.34,13.9,-19.5,1,6.3,rubber)
    box(-15.6,4,-20.2,6.4,12,9.1,trim,1.08)
    // Front carrier
    box(0,-5,14.8,32,22,7,trim,2)
    box(0,4.2,17.25,17.4,6.5,2,fabric,.7)
    box(0,4,18.46,12.2,3,.7,black)
    box(0,4,18.9,8.2,1.45,.5,badge)
    for(let i=-1.5;i<=1.5;i++) {
      box(i*7.3,-9.7,19.6,6.8,15,5.8,fabric,1.11)
      box(i*7.3,-2.4,20,5.6,4,4,rubber,.5)
      box(i*7.3,-7.8,22.1,2,11,1,trim)
      box(i*7.3,-9,22.8,1.6,1.8,.7,metal)
    }
  })
  const band = parts('Unit Tape',(_b,_o,_r,add)=>{
    add(new THREE.CylinderGeometry(10.1,9.42,4.8,14).scale(.98,1,1.04),0,13,0,badge)
    add(new THREE.CylinderGeometry(9.46,9.58,1,14).scale(.98,1,1.04),0,16.8,0,badge)
  })
  // Stylized game prop, in centimetres with the long axis along -Z.
  const prop = parts('AR-6',(box,oval,rod)=>{
    box(0,-1.5,-8,6.1,9.8,19,rubber,1.33)
    box(0,-2.7,-1.2,5.6,13.9,3.4,black,.6)
    box(0,.4,-26,6.1,8.3,25,black,.8)
    box(0,-2.4,-30,6,5.4,13,metal,.8)
    box(0,-8,-21,4.4,14,4.9,rubber,.4,.29)
    box(0,-8,-33.5,4.1,16.5,7.2,black,.4,-.13)
    box(0,-13,-34.5,4.35,2.6,7.7,trim)
    rod(0,.58,-53,3.72,29,trim,Math.PI/2)
    rod(0,1,-70,1.76,15,black,Math.PI/2)
    rod(0,1,-78,2.1,7,rubber,Math.PI/2)
    box(0,4,-39.1,4.5,1.45,46,metal)
    box(0,7.2,-24,5.2,5.8,9.2,rubber,.5)
    rod(0,9.1,-24,3.36,12,black,Math.PI/2)
    rod(0,9.1,-24,2.52,12.26,0x31453d,Math.PI/2)
    for(let j=0;j<8;j++) box(0,.94,-41-j*3,7.62,1.64,2,black)
    for(let j=0;j<11;j++) box(0,4.9,-33-j*2.79,4.82,1.1,1.43,rubber)
  })
  const suit=base.clone()
  suit.color.setRGB(1,1,1)
  suit.roughness = .92
  suit.normalScale.setScalar(.75)
  // Camouflage stays anchored to the bind pose when the skeleton moves.
  suit.customProgramCacheKey = () => ally ? 'blue-fatigues' : 'red-fatigues'
  suit.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 rigP;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrigP = position;')
    shader.fragmentShader = `
      varying vec3 rigP;
      float ditherCloth(vec3 p) {
        p = fract(p*vec3(.1031,.1030,.0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.x+p.y)*p.z);
      }
      vec3 fabricColor(vec3 col){
        vec3 a = floor(rigP*.8);
        float m = ditherCloth(floor(a*.15))*.43 + ditherCloth(floor(a*.27))*.28 +
                  ditherCloth(floor(a*.52))*.17 + .12*ditherCloth(a);
        vec3 cam = mix(${ally?'vec3(.057,.058,.039),vec3(.132,.142,.092)':'vec3(.102,.070,.045),vec3(.284,.196,.107)'}, step(.44,m));
        cam = mix(cam,${ally?'vec3(.221,.225,.172)':'vec3(.412,.32,.214)'},step(.63,m));
        if(m<.297) cam*=.41;
        float luma = dot(col, vec3(.37,.44,.19));
        if(rigP.z < 18. || abs(rigP.x) > 67.) cam*=.35;
        return cam*(.18 + 2.84*luma);
      }
    `+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb = fabricColor(diffuseColor.rgb);')
  }
  return { helmet,pack,band,prop,suit }
}

// All pose calculations run in the actor's own frame, in centimetres. The gameplay
// transform can therefore rotate or translate without changing the IK solution.
function frame(bone, parent) {
  return {bone, parent,
    p: new V().copy(bone.position).applyQuaternion(parent.q).add(parent.p),
    q: new Q().multiplyQuaternions(parent.q,bone.quaternion)
  }
}
function turn(node,q){
  node.q.copy(q)
  node.bone.quaternion.copy(node.parent.q).invert().multiply(node.q)
}
function bend(node,angle) {
  turn(node, new Q().setFromAxisAngle(X,angle).multiply(node.q))
}
function solveLimb(parent,bones,goal,pole,endQ) {
  const [top,mid,end]=bones
  const a=frame(top,parent)
  const l1=mid.position.length(), l2=end.position.length()
  const axis=new V().subVectors(goal,a.p)
  const d=clamp(axis.length(),Math.abs(l1-l2)+.12,l1+l2-.12)
  axis.normalize()
  const t=(l1*l1 - l2*l2 + d*d)/(2*d)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const joint=axis.clone().multiplyScalar(t).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-t*t)))
  function point(node,child,direction) {
    const oldDirection=child.position.clone().normalize().applyQuaternion(node.q)
    turn(node,new Q().setFromUnitVectors(oldDirection,direction.normalize()).multiply(node.q))
  }
  point(a,mid,joint.clone())
  const b=frame(mid,a)
  point(b,end,axis.multiplyScalar(d).sub(joint))
  end.quaternion.copy(b.q).invert().multiply(endQ)
}

export function createActor(team) {
  const equip=kit[team]
  const root=new THREE.Group(), pivot=new THREE.Group()
  const model=clone(rig.scene)
  root.add(pivot)
  pivot.add(model)
  const bones={}
  model.traverse(o => {
    if(o.name.startsWith('mixamorig')) bones[o.name.replace('mixamorig','')] = o
    if(o.isSkinnedMesh) o.material=equip.suit
  })
  const B=bones
  B.Head.add(equip.helmet.clone())
  B.Spine2.add(equip.pack.clone())
  const prop=equip.prop.clone()
  pivot.add(prop)
  prop.scale.setScalar(.01)
  const limbs=['Left','Right'].map((side,i)=>{
    const arm=[B[side+'Arm'],B[side+'ForeArm'],B[side+'Hand']]
    const leg=[B[side+'UpLeg'],B[side+'Leg'],B[side+'Foot']]
    arm[0].add(equip.band.clone())
    for (const finger of ['Index','Middle','Ring','Pinky']) {
      for(let j=1;j<=3;j++) B[side+'Hand'+finger+j].rotation.z =
        (j===1 ? .62 : 1.01)*(finger==='Index'?.65:1)
    }
    return {arm,leg,shoulder:B[side+'Shoulder'],i}
  })
  const mixer = new THREE.AnimationMixer(model)
  const actions = {}
  for(const clip of rig.animations) actions[clip.name]=mixer.clipAction(clip).play()
  const phase=Math.random()
  actions.Idle.time=phase*actions.Idle.getClip().duration
  const base={q:model.children[0].quaternion,p:new V()}
  const changed = [B.Hips,B.Spine,B.Spine2,B.Head,...limbs.flatMap(l=>[...l.arm,...l.leg])]
  const pose = changed.map(bone=>bone.quaternion.clone())
  const hipsLocal=B.Hips.position.clone()
  const deathSide=phase<.5?-1:1
  let gait=phase, walk=0, run=0, duck=0, down=0, elapsed=phase*5
  function update(dt,{speed=0, aim=0, fire=0, dead=false, crouch=false}={}) {
    if(dead && down>=1) return
    const blend = 1-Math.exp(-dt*14)
    const pace = dead?0:Math.abs(speed)
    const moveT = clamp(pace/1.5,0,1)
    const runT = clamp((pace-1.9)/1.4,0,1)
    walk += ((moveT-runT)-walk)*blend
    run += (runT-run)*blend
    duck += ((crouch?1:0)-duck)*blend
    down = dead?Math.min(1,down+dt*1.65):0
    const drop = THREE.MathUtils.smoothstep(down,.06,1)
    const fold = Math.sin(drop*Math.PI)
    elapsed+=dt
    gait = (gait + pace*dt/(1.54+1.45*runT))%1
    actions.Idle.weight = 1-walk-run
    actions.Walk.weight = walk
    actions.Run.weight = run
    actions.Walk.timeScale=actions.Run.timeScale=0
    actions.Walk.time = gait*actions.Walk.getClip().duration
    actions.Run.time = gait*actions.Run.getClip().duration
    // Restore the previous authored pose before mixing. Constant tracks can skip writes.
    changed.forEach((b,i)=>b.quaternion.copy(pose[i]))
    B.Hips.position.copy(hipsLocal)
    mixer.update(dt)
    changed.forEach((b,i)=>pose[i].copy(b.quaternion))
    hipsLocal.copy(B.Hips.position)
    const pitch = clamp(aim,-1.2,1.2)*(1-drop)
    const recoil = clamp(fire,0,1)
    const lowered = duck*(1-drop) + fold*.54
    const hip0=frame(B.Hips,base)
    B.Hips.position.z -= 43*lowered
    B.Hips.position.y -= 6*lowered
    const hips=frame(B.Hips,base)
    if(lowered>.001 || drop>0) {
      for(const {leg,i} of limbs) {
        let foot=hip0
        for (const b of leg) foot=frame(b,foot)
        foot.p.lerp(new V(i?21:-32, i?18:11, i?4:-11),drop)
        solveLimb(hips,leg,foot.p,new V(i?.63:-.56,0,-1),foot.q)
      }
    }
    const spine=frame(B.Spine,hips)
    bend(spine,pitch*.32-lowered*.14+recoil*.022-fold*.20+drop*.16)
    const chest=frame(B.Spine2,frame(B.Spine1,spine))
    bend(chest,pitch*.27)
    const head=frame(B.Head,frame(B.Neck,chest))
    bend(head,pitch*.33 + .14 - drop*.52)
    const bob=Math.sin(gait*Math.PI*4)*1.7*moveT
    const grip=new V(9.7,11.5+bob+Math.sin(elapsed*2)*.61,-6+recoil*3.4)
    const hold=new Q().setFromAxisAngle(X,pitch+.045*recoil-.09*run-.15*drop)
    grip.applyQuaternion(new Q().setFromAxisAngle(X,pitch*.35)).add(chest.p)
    prop.position.copy(grip).multiplyScalar(.01)
    prop.quaternion.copy(hold)
    if(drop>0){
      prop.position.lerp(new V(.38,1.1,.243),drop)
      prop.quaternion.slerp(new Q().setFromEuler(new THREE.Euler(-1.36,-.24,1.58)),drop)
    }
    for(const {arm,shoulder,i} of limbs) {
      const shoulderFrame=frame(shoulder,chest)
      const target=(i?new V(4,-8,-11):new V(-8,-7,-39)).applyQuaternion(hold).add(grip)
      const wrist=i ? new Q().setFromAxisAngle(X,-1.45) :
        new Q().setFromAxisAngle(Y,.6).multiply(new Q().setFromAxisAngle(Z,-1.42))
      const armPole=new V(i?1:-.52,-1,.44).applyQuaternion(hold)
      if(drop>0){
        target.lerp(i?new V(52,104,16):new V(-40,99,-15),drop)
        armPole.lerp(new V(i?1:-1,-.4,.28),drop)
      }
      solveLimb(shoulderFrame,arm,target,armPole,wrist.premultiply(hold))
    }
    pivot.rotation.set(drop*1.36,0,deathSide*(drop*.14+fold*.29))
    pivot.position.set(-deathSide*drop*.09,drop*.079,drop*-.53)
  }
  update(0)
  return {root,update}
}
