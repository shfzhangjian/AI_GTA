/**
 * Frostlight visitors, metres, Y up, facing -Z. The animation clips below are
 * authored in the 33-landmark order used by Google's MediaPipe Pose Landmarker.
 * https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
 * No model download or camera access. applyWorldPose accepts an actual result
 * from the JS PoseLandmarker API as well as the built-in offline animation.
 */
import * as THREE from 'three'
import {winterHead,attachFace} from './faces.js'
import { impactPose, catchArm } from './falls.js'

export const POSE_POINTS = (
  'nose left_eye_inner left_eye left_eye_outer right_eye_inner right_eye right_eye_outer ' +
  'left_ear right_ear mouth_left mouth_right left_shoulder right_shoulder left_elbow ' +
  'right_elbow left_wrist right_wrist left_pinky right_pinky left_index right_index ' +
  'left_thumb right_thumb left_hip right_hip left_knee right_knee left_ankle ' +
  'right_ankle left_heel right_heel left_foot_index right_foot_index'
).split(' ')
const V = THREE.Vector3, PI = Math.PI, { sin, cos, sqrt, min, max, abs } = Math
const clamp = THREE.MathUtils.clamp
const names = ['spine','head','L_thigh','L_shin','L_boot','L_upper_arm','L_forearm','L_mitten',
                               'R_thigh','R_shin','R_boot','R_upper_arm','R_forearm','R_mitten',
                               'L_pole','R_pole']
const cloth = new THREE.MeshStandardMaterial({
  vertexColors:true, roughness:.77, metalness:.015, emissive:0x090d17
})
cloth.name = 'Winter wool & shell'
const geometryCache = new Map()

// The vertices for every rigid panel live in their respective bone's local
// space. All garment panels, trim and exposed skin share a single draw call.
function panelBuilder() {
  const points=[], triangles=[], colors=[], joints=[], weights=[]
  let bone=0
  const paint = new THREE.Color()
  function vertex(x,y,z,shade) {
    points.push(x,y,z)
    colors.push(paint.r*shade, paint.g*shade, paint.b*shade)
    joints.push(bone,0,0,0)
    weights.push(1,0,0,0)
  }
  // Ring data [height, radius X, radius Z, occlusion, centre Z offset].
  function loft(col, x,y,z, rows, sides=12) {
    paint.set(col)
    const base=points.length/3
    for (let i=0;i<rows.length;i++) {
      const [h,rx,rz,ao=1,off=0,shift=0] = rows[i]
      for(let j=0;j<sides;j++){
        const a=2*PI*j/sides
        vertex(x+shift+rx*cos(a), y+h, z+off+rz*sin(a), ao)
        if(i) {
          const p=base+(i-1)*sides+j, q=j===sides-1?p+1-sides:p+1
          triangles.push(p,p+sides,q, q,p+sides,q+sides)
        }
      }
    }
    const end=base+(rows.length-1)*sides
    for(let j=2;j<sides;j++) triangles.push(base,base+j-1,base+j, end,end+j,end+j-1)
  }
  function oval(col,x,y,z,rx,ry,rz,n=10,m=6) {
    const rows=[]
    for(let i=0;i<=m;i++){
      const a=(i/m-.5)*PI, w=max(.04,cos(a))
      rows.push([ry*sin(a),rx*w,rz*w,.89+.11*sin(a)])
    }
    loft(col,x,y,z,rows,n)
  }
  // Sharp edged woven detailing, with an optional rotation in the XY plane.
  function strip(col,x,y,z,w,h,d,r=0) {
    paint.set(col)
    const c=cos(r),s=sin(r)
    for(const [a,b,e,f] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]]) {
      const j=points.length/3
      for(const i of [a,b,e,f]){
        const u=(i&1?w:-w)*.5, v=(i&2?h:-h)*.5
        vertex(x+c*u-s*v,y+c*v+s*u,z+(i&4?d:-d)*.5,1)
      }
      triangles.push(j,j+1,j+2,j,j+2,j+3)
    }
  }
  function finish(){
    const g = new THREE.BufferGeometry()
    g.setIndex(triangles)
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(joints,4))
    g.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(weights,4))
    g.computeVertexNormals()
    return g
  }
  return {loft,oval,strip,finish,bind(i){bone=i}}
}

function makeSuit(variant, tint, far=false) {
  const {loft,oval,strip,finish,bind}=panelBuilder()
  const coat=new THREE.Color(tint)
  const dark=coat.clone().multiplyScalar(.46)
  const mid=coat.clone().multiplyScalar(.72)
  const high=coat.clone().lerp(new THREE.Color(0xfff4de),.32)
  const ink=0x16223d, charcoal=0x26385a, fleece=0xfff8e5, snow=0xe0f6ff
  const pants=[0x26304c,0x313b64,0x3d3556,0x21364f,0x314869,0x31405b][variant]
  const accent=[0xffc256,0xff7364,0x77edce,0xf37950,0xfbd155,0x74e4fb][variant]
  const skin=[0xf2ad86,0xffc698,0xc77752,0xffcfb3,0xe6a474,0x9b543a][variant]
  const hair=[0x392734,0x673834,0x301e29,0x3a2530,0x975339,0x211a28][variant]
  const beanie=variant!==2 && variant!==5
  if(far) {
    // Keep the silhouette and color pattern once the character is only
    // a few dozen pixels tall. Both levels share the same landmarks.
    loft(coat,0,0,0,[[-.064,.196,.14,.62],[.016,.229,.155],[.21,.218,.151],[.38,.24,.156],[.48,.195,.134]],8)
    loft(accent,0,0,0,[[.445,.182,.16],[.54,.158,.145]],8)
    strip(accent,.099,.387,-.16,.074,.208,.021,.1)
    strip(ink,0,.212,-.155,.019,.48,.01)
    for(let j=0;j<3;j++) strip(fleece,0,.205,.162,.019,.186,.008,j*PI/3)
    oval(high,0,.441,.136,.206,.105,.093,8,4)
    bind(1)
    oval(skin,0,.004,0,.15,.146,.16,8,5)
    oval(hair,0,.015,.054,.151,.143,.126,8,4)
    loft(variant%2&&beanie?fleece:coat,0,0,0,[[.038,.166,.184],[.121,.16,.168],[.203,.072,.076]],8)
    loft(beanie?accent:ink,0,0,0,[[.043,.171,.188],[.083,.17,.184]],8)
    if(beanie) oval(accent,0,.231,.042,.058,.055,.06,6,4)
    for(let j=0;j<2;j++){
      const s=j?1:-1
      oval(ink,.147*s,0,0,.042,.068,.078,6,4)
      strip(ink,.054*s,0,-.146,.024,.03,.012)
      if(!beanie) oval(0x29bada,s*.068,.113,-.164,.078,.042,.024,8,4)
      const k=2+6*j
      bind(k)
      loft(pants,0,0,0,[[-.436,.071,.08],[-.374,.096,.1],[-.024,.109,.13],[.04,.089,.094]],7)
      bind(k+1)
      loft(pants,0,0,0,[[-.334,.095,.099],[-.112,.094,.102],[.036,.08,.078]],7)
      bind(k+2)
      loft(ink,0,0,0,[[-.095,.086,.157,1,-.053],[-.02,.089,.154,1,-.05],[.108,.093,.094]],8)
      loft(coat,0,0,0,[[.036,.094,.106],[.087,.097,.103]],8)
      bind(k+3)
      loft(coat,0,0,0,[[-.311,.075,.08],[-.09,.094,.096],[.023,.104,.103],[.083,.054,.06]],7)
      loft(snow,0,0,0,[[-.13,.097,.098],[-.103,.103,.104]],7)
      bind(k+4)
      loft(coat,0,0,0,[[-.244,.076,.079],[-.095,.089,.094],[.04,.072,.074]],7)
      bind(k+5)
      oval(ink,0,-.057,0,.065,.105,.067,7,4)
    }
    return finish()
  }
  // Quilting is modelled in profile so the seam recesses catch real light.
  loft(pants,0,0,0,[[-.096,.118,.093],[-.064,.19,.136],[.07,.18,.126]])
  loft(dark,0,0,0,[[-.058,.2,.14],[-.044,.216,.151],[.018,.217,.149]])
  loft(coat,0,0,0,[
    [-.041,.214,.15,.62],[.005,.226,.158],[.06,.221,.152],[.067,.21,.144,.68],
    [.08,.221,.15],[.147,.213,.149],[.16,.202,.14,.66],
    [.177,.214,.151],[.244,.222,.154],[.254,.207,.145,.7],
    [.269,.227,.157],[.341,.232,.156],[.35,.221,.144,.71],
    [.367,.233,.154],[.424,.229,.146],[.464,.203,.12],[.484,.125,.109]
  ],16)
  // Color-block yoke & reflective piping.
  loft(variant%2?mid:dark,0,0,0,[[.341,.234,.158],[.371,.243,.164],[.444,.231,.152],[.482,.158,.123]],16)
  loft(snow,0,0,0,[[.334,.234,.158],[.348,.237,.161]],16)
  strip(ink,0,.21,-.157,.02,.48,.016)
  strip(fleece,0,.212,-.166,.008,.47,.004)
  strip(accent,0,.341,-.173,.025,.05,.009)
  for(const s of [-1,1]){
    strip(dark,.129*s,.106,-.122,.024,.121,.019,.47*s)
    strip(ink,.126*s,.106,-.131,.008,.109,.011,.47*s)
  }
  strip(fleece,-.115,.302,-.138,.073,.036,.017)
  strip(accent,-.115,.302,-.149,.055,.016,.008)
  // Round embroidered snow crystal badge on the back.
  oval(dark,0,.209,.146,.113,.112,.023,16)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    strip(fleece,.045*sin(a),.209+.045*cos(a),.17,.012,.092,.006,-a)
    for(const s of [-1,1]){
      strip(fleece,.061*sin(a)+s*.012*cos(a),.209+.061*cos(a)-s*.012*sin(a),.17,.009,.04,.005,-a-s*.77)
    }
  }
  oval(accent,0,.209,.173,.022,.022,.006,8,4)
  // Lined hood and scarf.
  oval(mid,0,.435,.119,.222,.116,.095,14)
  oval(high,0,.458,.136,.206,.081,.091,14)
  loft(accent,0,0,0,[[.445,.15,.137],[.467,.181,.166],[.526,.17,.154],[.548,.143,.135]],16)
  loft(fleece,0,0,0,[[.468,.182,.167],[.483,.18,.166]],16)
  strip(accent,.101,.377,-.169,.076,.205,.031,.12)
  strip(fleece,.11,.308,-.186,.077,.018,.005,.12)
  for(let i=0;i<4;i++) strip(accent,.082+i*.019,.266+i*.002,-.172,.012,.04,.015,.12)
  bind(1)
  winterHead({loft,oval,strip},variant,coat,mid,dark,accent)
  for(let j=0;j<2;j++){
    const s=j?1:-1
    let bone=2+6*j
    bind(bone)
    loft(pants,0,0,0,[[-.464,.043,.046],[-.421,.081,.087],[-.363,.089,.095],
      [-.296,.095,.099],[-.152,.106,.117],[-.032,.111,.128],[.048,.098,.093]])
    strip(charcoal,s*.097,-.207,0,.022,.133,.147)
    strip(mid,s*.11,-.17,0,.009,.026,.145)
    bind(++bone)
    loft(pants,0,0,0,[[-.351,.085,.093],[-.301,.099,.1],[-.241,.089,.094],[-.214,.082,.091,.66],
      [-.186,.089,.098],[-.114,.093,.106],[-.066,.079,.086,.67],[-.028,.086,.096],[.035,.075,.078]])
    loft(ink,0,0,0,[[-.057,.087,.099],[-.009,.088,.103],[.02,.081,.09]])
    bind(++bone)
    loft(ink,0,0,0,[[-.095,.087,.155,1,-.052],[-.064,.089,.159,1,-.052],
      [-.009,.084,.144,1,-.044],[.026,.08,.105,1,-.018],[.129,.09,.096]],12)
    loft(charcoal,0,0,0,[[-.062,.09,.158,1,-.052],[-.012,.086,.153,1,-.049],[.006,.079,.133,1,-.046]],12)
    loft(mid,0,0,0,[[.046,.086,.101],[.097,.096,.102]],12)
    loft(snow,0,0,0,[[.073,.093,.102],[.087,.096,.104]],12)
    strip(accent,0,-.04,.102,.087,.025,.014)
    for(let row=0;row<3;row++) strip(fleece,0,.017+row*.024,-.122+.011*row,.077,.011,.011)
    bind(++bone)
    loft(coat,0,0,0,[[-.316,.053,.051],[-.286,.081,.083],[-.227,.085,.091],
      [-.2,.075,.079,.63],[-.187,.086,.092],[-.126,.094,.096],[-.102,.084,.087,.68],
      [-.08,.097,.095],[-.013,.102,.102],[.044,.086,.083],[.082,.048,.044],[.087,.011,.01]])
    loft(snow,0,0,0,[[-.115,.093,.097],[-.095,.095,.099]])
    loft(mid,0,0,0,[[-.151,.097,.1],[-.118,.096,.099]])
    bind(++bone)
    loft(coat,0,0,0,[[-.245,.061,.067],[-.224,.073,.075],[-.172,.079,.081],
      [-.135,.072,.075,.7],[-.119,.083,.084],[-.054,.087,.089],[-.017,.082,.085],[.03,.071,.073]])
    loft(ink,0,0,0,[[-.263,.059,.066],[-.228,.071,.071]])
    loft(accent,0,0,0,[[-.223,.076,.08],[-.196,.079,.081]])
    bind(++bone)
    oval(ink,0,-.061,0,.058,.099,.066)
    oval(charcoal,s*.019,-.078,0,.048,.07,.063)
    oval(ink,-s*.022,-.044,-.057,.031,.05,.031)
    strip(accent,s*.065,-.063,0,.007,.024,.06)
  }
  return finish()
}

function makeEquipment(mode){
  const {loft,strip,finish,bind}=panelBuilder()
  const steel=0xb7d6ef, grip=0x192f50, red=0xff5537, white=0xf8ffff
  for(let j=0;j<2;j++){
    if(mode==='skate'){
      bind(4+6*j)
      strip(steel,0,-.155,-.053,.016,.032,.339)
      strip(white,0,-.165,-.053,.018,.01,.337)
      strip(steel,0,-.145,-.219,.016,.023,.025)
      strip(steel,0,-.145,.115,.016,.023,.025)
      for(const z of [-.155,.046]) {
        strip(grip,0,-.102,z,.089,.021,.103)
        strip(white,0,-.122,z,.042,.05,.069)
      }
    } else {
      bind(14+j)
      loft(steel,0,0,0,[[-1.16,.005,.005],[-1.14,.012,.012],[-.06,.016,.016]],7)
      loft(grip,0,0,0,[[-.09,.03,.03],[.074,.025,.025],[.089,.037,.037],[.104,.027,.027]],9)
      loft(red,0,0,0,[[-.45,.016,.016],[-.086,.019,.019]],7)
      loft(grip,0,0,0,[[-1.091,.067,.067],[-1.073,.065,.065],[-1.053,.027,.027]],9)
      for(const y of [-.415,-.355,-.295]) loft(white,0,0,0,[[y,.018,.018],[y+.023,.018,.018]],7)
      loft(red,0,0,0,[[-1.055,.02,.02],[-.937,.016,.016]],7)
    }
  }
  return finish()
}

const DOWN=new V(0,-1,0), Y=new V(0,1,0)
const thigh=.394, shin=.391, upper=.274, fore=.252, trunk=.448, collar=.159
const v0=new V(), v1=new V(), v2=new V(), v3=new V(), v4=new V(), v5=new V()
const basis=new THREE.Matrix4(), q=new THREE.Quaternion(), euler=new THREE.Euler()
function orient(x,y,rotation) {
  const z=v4.crossVectors(x,y).normalize()
  const right=v5.crossVectors(y,z).normalize()
  return rotation.setFromRotationMatrix(basis.makeBasis(right,y,z))
}
function angles(x,y,z){
  return q.setFromEuler(euler.set(x,y,z,'YXZ'))
}
function jointBetween(first, end, pole, target, a, b) {
  // Two-sphere intersection constrained to a knee/elbow plane.
  const line=v0.subVectors(end,first)
  const dist=clamp(line.length(),abs(a-b)+.001,a+b-.001)
  line.normalize()
  end.copy(first).addScaledVector(line,dist)
  pole.addScaledVector(line,-line.dot(pole)).normalize()
  const along=(dist*dist+a*a-b*b)/(2*dist)
  target.copy(first).addScaledVector(line,along).addScaledVector(pole,sqrt(max(0,a*a-along*along)))
}
function aim(bone,a,b){
  bone.position.copy(a)
  bone.quaternion.setFromUnitVectors(DOWN,v0.subVectors(b,a).normalize())
}
function floorHeight(pitch) {
  return .095*cos(pitch)+max(.103*sin(pitch),-.207*sin(pitch))
}
function toes(points,j,angle,yaw){
  const ankle=points[27+j]
  angles(angle,yaw,0)
  points[29+j].set(0,-.061,.082).applyQuaternion(q).add(ankle)
  points[31+j].set(0,-.061,-.19).applyQuaternion(q).add(ankle)
}
function face(points,base,rotation) {
  points[0].set(0,-.033,-.169).applyQuaternion(rotation).add(base)
  for(let j=0;j<2;j++){
    const s=j?1:-1
    points[1+j*3].set(s*.034,.002,-.151).applyQuaternion(rotation).add(base)
    points[2+j*3].set(s*.052,.002,-.145).applyQuaternion(rotation).add(base)
    points[3+j*3].set(s*.067,.002,-.137).applyQuaternion(rotation).add(base)
    points[7+j].set(s*.145,0,0).applyQuaternion(rotation).add(base)
    points[9+j].set(s*.025,-.064,-.148).applyQuaternion(rotation).add(base)
  }
}
function fingers(points,j,direction){
  const wrist=points[15+j], s=j?1:-1
  q.setFromUnitVectors(DOWN,direction.normalize())
  points[17+j].set(s*.015,-.129,.022).applyQuaternion(q).add(wrist)
  points[19+j].set(-s*.015,-.146,-.022).applyQuaternion(q).add(wrist)
  points[21+j].set(-s*.021,-.063,-.066).applyQuaternion(q).add(wrist)
}
function driveRig(rig,p){
  const spine=rig[0], head=rig[1]
  spine.position.lerpVectors(p[23],p[24],.5)
  const shoulder=v0.lerpVectors(p[11],p[12],.5)
  orient(v1.subVectors(p[12],p[11]),shoulder.sub(spine.position).normalize(),spine.quaternion)
  head.position.lerpVectors(p[7],p[8],.5)
  const earAxis=v0.subVectors(p[8],p[7]).normalize()
  const front=v1.lerpVectors(p[2],p[5],.5).sub(head.position)
  orient(earAxis,v2.crossVectors(earAxis,front).normalize(),head.quaternion)
  for(let j=0;j<2;j++){
    const i=2+6*j
    aim(rig[i],p[23+j],p[25+j])
    aim(rig[i+1],p[25+j],p[27+j])
    const boot=rig[i+2]
    boot.position.copy(p[27+j])
    const along=v0.subVectors(p[29+j],p[31+j]).normalize()
    const right=v1.crossVectors(Y,along).normalize()
    const up=v2.crossVectors(along,right)
    boot.quaternion.setFromRotationMatrix(basis.makeBasis(right,up,along))
    aim(rig[i+3],p[11+j],p[13+j])
    aim(rig[i+4],p[13+j],p[15+j])
    aim(rig[i+5],p[15+j],v2.lerpVectors(p[17+j],p[19+j],.5))
  }
}

// Retarget the JS SDK's result.worldLandmarks[personIndex]. Absolute
// positions and scale are intentionally discarded. Limb directions are
// retained and reprojected to this visitor's invariant segment lengths.
function retarget(input,p){
  if(!input || input.length!==33 ||
     !input.every(a=>a && Number.isFinite(a.x+a.y+a.z))) return false
  for(let i=0;i<33;i++) p[i].set(-input[i].x,-input[i].y,input[i].z)
  const width=v0.subVectors(p[12],p[11]).normalize()
  const spine=v1.lerpVectors(p[11],p[12],.5).sub(v2.lerpVectors(p[23],p[24],.5)).normalize()
  const rightHip=v2.subVectors(p[24],p[23]).normalize()
  if(width.lengthSq()<.5||rightHip.lengthSq()<.5||spine.lengthSq()<.5) return false
  const offset=v3.lerpVectors(p[7],p[8],.5)
  for(let i=0;i<11;i++) p[i].sub(offset).normalize().multiplyScalar(i===0?.17:.145).addScaledVector(spine,trunk+collar)
  let low=Infinity
  for(let j=0;j<2;j++){
    const s=j?1:-1
    const hip=p[23+j], knee=p[25+j], ankle=p[27+j], heel=p[29+j], toe=p[31+j]
    toe.sub(heel).normalize()
    ankle.sub(knee).normalize()
    knee.sub(hip).normalize()
    hip.copy(rightHip).multiplyScalar(.104*s)
    knee.multiplyScalar(thigh).add(hip)
    ankle.multiplyScalar(shin).add(knee)
    const pitch=Math.asin(clamp(toe.y,-.99,.99))
    toes(p,j,pitch,Math.atan2(-toe.x,-toe.z))
    low=min(low,ankle.y-floorHeight(pitch))
    const shoulder=p[11+j], elbow=p[13+j], wrist=p[15+j]
    for(let i=17;i<=21;i+=2) p[i+j].sub(wrist).normalize().multiplyScalar(i===21?.08:.14)
    wrist.sub(elbow).normalize()
    elbow.sub(shoulder).normalize()
    shoulder.copy(spine).multiplyScalar(trunk).addScaledVector(width,.195*s)
    elbow.multiplyScalar(upper).add(shoulder)
    wrist.multiplyScalar(fore).add(elbow)
    for(let i=17;i<=21;i+=2) p[i+j].add(wrist)
  }
  for(const point of p) point.y-=low
  return true
}

function smooth(x){
  x=clamp(x,0,1)
  return x*x*(3-2*x)
}

// Keep multiplayer silhouettes recognisable even in matching outfits. Player
// start phases are spaced by a quarter cycle, guests vary in cadence as well.
function motionStyle(index){
  const id=Math.abs(Math.trunc(index)),slot=id%4
  const guest=id>=4,grain=guest?sin(id*7.43812):0
  return {
    slot,
    phase:2*PI*(guest?(id*.618033989)%1:[.04,.55,.295,.795][slot]),
    rate:[1,.958,1.048,1.019][slot]+.053*grain,
    width:[.147,.127,.181,.163][slot]+.009*grain,
    side:[-.032,.043,-.051,.024][slot]+.015*grain,
    lead:[.077,-.054,-.112,.135][slot]+.021*grain,
    shoulders:[-.098,.108,-.185,.195][slot]+.052*grain,
    pitch:[.036,-.024,.094,.001][slot]+.022*grain,
    arm:[1,.85,1.14,.96][slot]+.06*grain,
    elbow:[-.031,.16,.046,.262][slot]+.053*grain,
    push:[.024,-.057,.13,-.13][slot]+.032*grain,
    hand:[1,-1,-1,1][slot],
    rhythm:[.96,1.12,.87,1.03][slot]+.067*grain,
  }
}

// Ground contacts are stored in park coordinates. During the swing, ease out
// the correction from the previous footprint so even a tight turn has no pop.
function plant(g,j,cycle,ankle,yaw){
  const foot=g.feet[j],r=g.root, x=r.position.x,z=r.position.z
  const sy=sin(r.rotation.y),cy=cos(r.rotation.y),size=r.scale.x
  const stance=cycle<g.duty
  if(stance && !g.reset && foot.grounded && (g.translated||g.rotated)){
    const dx=(foot.x-x)/size, dz=(foot.z-z)/size
    const offsetX=dx*cy-dz*sy-ankle.x,offsetZ=dx*sy+dz*cy-ankle.z
    const angle=foot.yaw-r.rotation.y-yaw
    if(abs(offsetX)<.2&&abs(offsetZ)<.29&&abs(angle)<.84){
      foot.dx=offsetX;foot.dz=offsetZ;foot.rot=angle
    }
  }
  const weight=stance?1:1-smooth((cycle-g.duty)/(1-g.duty))
  if(g.reset||(!foot.grounded&&stance)||(!g.translated&&!g.rotated)){
    foot.dx=foot.dz=foot.rot=0
  }
  ankle.x+=foot.dx*weight
  ankle.z+=foot.dz*weight
  yaw+=foot.rot*weight
  if(stance){
    foot.x=x+size*(cy*ankle.x+sy*ankle.z)
    foot.z=z+size*(cy*ankle.z-sy*ankle.x)
    foot.yaw=r.rotation.y+yaw
  }
  foot.grounded=stance
  return yaw
}

function sample(p,mode,t,phase,speed,turn,seed,age,g) {
  const moving=g.moving
  const skating=mode==='skate', ski=mode==='ski', jump=mode==='jump'
  const tube=mode==='tube', sit=mode==='sit', curl=mode==='curl'
  const ride=mode==='ride'||mode==='rideWave', sweep=mode==='sweep'
  const throwing=mode==='throw'||mode==='aim', push=mode==='push', wave=mode==='wave'||mode==='rideWave'
  const {run,drive,sign,duty,style,air,brake,thrust}=g
  const {slot,hand,rate}=style
  const breath=sin(t*2.29*style.rhythm+seed)
  const sway=sin(t*1.48*rate+seed)
  const settle=sin(t*.89*style.rhythm+1.32*seed)
  const load=-cos(phase-.24*PI)
  const weight=sin(phase+PI*(.5-duty))
  const swing=cos(phase+PI*(.5-duty))
  const tuck=sin(PI*clamp(age/.735,0,1))
  const glideEffort=smooth(speed*.41)
  const effort=clamp(speed*.14,0,1)
  const carving=abs(turn)
  const flex=.017*sin(t*6.13*rate+seed)+.011*sin(t*3.27+seed)
  const skateLoad=load*glideEffort*(1-.42*carving)
  const snowRing=g.activity===1
  const throwPhase=mode==='aim'?-1:-cos(PI*clamp(age*4.8,0,1))
  let hipY=.864+.004*breath, hipX=.017*sway, hipZ=0, twist=.03*sway, lean=.02, bank=0, hipYaw=0
  if(moving){
    const step=drive*sign
    hipY-=drive*(.05+.009*run-(.03-.091*run)*weight**2)
    hipX=-.031*weight*drive+.025*turn+.62*style.side*(1-drive)
    hipYaw=-swing*step*(.098+.044*run)-.062*turn
    twist=-hipYaw*1.12-.17*turn+.18*style.shoulders
    lean=.026+step*(.064+.156*run)+.44*style.pitch+.129*thrust
    bank=.042*swing*drive+turn*(.061+.16*run)+.009*breath
  } else if(skating){
    // Compression under the support leg, extension into the outside edge.
    // The head leads through a bend, the shoulders and pelvis follow.
    hipY=.834-.19*style.pitch+glideEffort*(-.094-.031*cos(phase*2-.54*PI)-.046*effort-.041*carving-.046*brake)
    hipX=.102*skateLoad+turn*(.039+.079*glideEffort)+style.side*(1-glideEffort)
    hipZ=.018+.073*glideEffort+.027*brake
    twist=-.172*skateLoad-.122*turn+.43*style.shoulders
    hipYaw=.109*skateLoad-.112*turn
    lean=.111+.66*style.pitch+glideEffort*(.25+.332*effort+.097*thrust-.08*brake)
    bank=.154*skateLoad+(.076+.25*glideEffort)*turn+.012*sway
  } else if(ski){
    // Angulate the knees and hips into the turn without moving the bindings.
    const tuckSpeed=effort*(1-.48*carving)*(1-brake)
    hipX=.164*turn+.42*style.side+.013*sway
    hipZ=.069+.067*brake+.046*air+.02*tuckSpeed
    hipY=.766+.24*style.push+flex-.066*effort-.072*carving-.092*air-.12*g.landing-.053*g.tuck-.19*style.pitch
    lean=.357+.329*tuckSpeed+.16*g.tuck+.087*carving+.091*air+.117*g.landing+1.46*style.pitch-.38*style.push
    hipYaw=.105*turn-.33*style.shoulders
    twist=.193*turn+style.shoulders+.035*sway
    bank=.201*turn+.04*sway+.176*style.push
  } else if(jump){
    hipY=.837-.06*tuck
    bank=.15*turn+style.side*tuck
    lean=.1+(.176+style.pitch)*tuck
    twist=-.134*tuck*hand+style.shoulders*.42
  } else if(tube||sit||ride){
    hipY=.106
    lean=tube?(snowRing?-.212:-.168)+.026*breath+.213*g.tuck-.16*brake:ride?.105:.052
    lean+=style.pitch+.61*style.push+.022*sway
    twist=(tube?-.078*turn:0)+style.shoulders+.073*settle
    hipYaw=-.06*style.hand
    bank=turn*(tube?.21:.044)+style.side+.042*sway
  } else if(curl){
    hipY=.414
    hipZ=.05
    lean=1.04
    twist=-.06+.24*style.shoulders
    bank=.14+.51*style.side
  } else if(throwing){
    hipY=.789-.28*style.pitch
    lean=.14+.2*throwPhase+.59*style.pitch
    twist=.51*throwPhase+.45*style.shoulders
    hipYaw=.31*throwPhase
    hipZ=-.065*throwPhase
  } else if(push){
    hipY=.723
    lean=.7+style.pitch
    twist=style.shoulders
    hipZ=.061
  } else if(sweep){
    hipY=.653
    hipX=.083
    lean=.984
    hipZ=.026+.176*turn
    twist=.066+.45*style.shoulders
    bank=.5*style.side
  } else {
    // Asymmetrical stance: shift the weight rather than rocking both feet.
    hipX=style.side+.022*settle
    hipY-=.009+.106*abs(style.lead)+.005*sway
    hipYaw=style.shoulders*.48+.025*sway
    twist=style.shoulders+.049*sway
    lean=.045+style.pitch+.014*breath
    bank=-style.side*.76-.024*settle
  }
  if(!jump && g.landing>0 && (moving||mode==='idle'||wave)){
    hipY-=.106*g.landing
    lean+=.205*g.landing
  }
  const fall=g.fall
  if(fall){
    const w=fall.weight
    hipX+=(fall.x-hipX)*w
    hipY+=(fall.y-hipY)*w
    hipZ+=(fall.z-hipZ)*w
    hipYaw+=(fall.hipYaw-hipYaw)*w
    bank+=(fall.bank-bank)*w
    lean+=(fall.lean-lean)*w
    twist+=(fall.twist-twist)*w
  }
  // Plan both footsteps before IK. Lower the pelvis if either planted boot
  // would otherwise slide as the leg reaches full extension.
  for(let j=0;j<2;j++){
    const s=j?1:-1, cycle=(phase/(2*PI)+.5*j)%1
    const ankle=p[27+j], hip=p[23+j]
    hip.set(hipX+.104*s*cos(hipYaw),hipY,hipZ-.104*s*sin(hipYaw))
    let x=style.width*s, z=style.lead*s, lift=0, pitch=0, yaw=-s*(.114+style.side)
    if(moving){
      const on=cycle<duty,a=on?cycle/duty:(cycle-duty)/(1-duty)
      const u=on?2*a-1:cos(PI*a)
      // The stance distance is speed times contact duration. The inside
      // boot travels less on bends and reverses direction in a pivot.
      x=s*(.141-.037*drive+style.side*.12)
      z=g.reach*u+(1-drive)*.36*style.lead*s
      const pivot=turn*u*min(.49,1.12*duty/g.hz)
      yaw=-s*.075+pivot
      z-=x*pivot
      if(!on){
        const arc=sin(PI*a)
        z+=.057*sign*drive*sin(2*PI*a)
        lift=(.07+.116*run+style.push*.059)*drive*arc*(1+.31*cos(PI*a))
        pitch=-(.33+.59*run)*drive*arc*cos(PI*.68*(sign<0?1-a:a))
        x+=s*.026*drive*arc
      }
    } else if(skating){
      // Each blade bears weight for 58% of the cycle. The opposite blade
      // rolls out, rises clear of the ice, then passes under the pelvis.
      const push=smooth((cycle-.143)/.428)
      const back=clamp((cycle-.575)/.425,0,1)
      const reach=push*(1-smooth(back))
      const recover=sin(PI*back)**2
      const outer=-s*turn
      const idle=1-glideEffort
      x=s*(idle*style.width+glideEffort*(.123+(.284+.039*outer)*reach-.049*recover+.043*brake))
      z=style.lead*s*idle+glideEffort*(reach*.346-.123+.022*s-.058*turn*s)
      yaw=-s*(.123+.52*glideEffort*reach-.321*brake*glideEffort)-turn*.117
      lift=(.114+.02*effort+.108*style.push)*recover*glideEffort
      pitch=-lift*1.57
      if(fall){
        // The outside skate runs away while the other tucks underneath.
        const w=fall.weight
        x+=(s*(.158+.066*fall.flail)-x)*w
        z+=(s*fall.side*fall.split-z)*w
        yaw+=(-s*(.127+.293*fall.down)-yaw)*w
        lift*=1-w
        pitch*=1-w
      }
    } else if(ski){
      x=.15*s
      z=0
      yaw=0
    } else if(jump){
      x=style.width*s
      z=.037*s+(.086+(.178*hand+style.lead*.6)*s)*tuck
      lift=(.143-.033*s*hand)*tuck
      pitch=-.096-.47*tuck
    } else if(tube){
      x=(snowRing?.182:.142)*s
      z=-.714+.013*sway+.29*style.lead*s+.045*brake
      pitch=1.14+.126*s*style.hand
      lift=(snowRing?.027:-.074)+.023*s*style.hand
    } else if(sit){
      z=-.404+.033*sin(t*1.7+s+seed)+style.lead*.76*s
      pitch=-.09
      lift=-.395
    } else if(ride){
      x=.42*s
      z=.061+.33*s*style.lead
      lift=-.56
    } else if(curl){
      x=-.143
      if(j) { z=.792; x=.133; pitch=-.87 }
      else z=-.327
    } else if(sweep){
      x=.21*s
      z=-.11*s
    } else if(throwing || push){
      z=(.231+.391*style.lead)*s
      x=(.185+.41*style.side)*s
    }
    const support=skating?.171*cos(pitch)+max(.1165*sin(pitch),-.2225*sin(pitch))-.076:floorHeight(pitch)
    ankle.set(x,support+lift,z)
    if(moving)yaw=plant(g,j,cycle,ankle,yaw)
    toes(p,j,pitch,yaw)
    const dx=ankle.x-hip.x, dz=ankle.z-hip.z
    hipY=min(hipY,ankle.y+sqrt(max(.001,(thigh+shin-.002)**2-dx*dx-dz*dz)))
  }
  for(let j=0;j<2;j++){
    const s=j?1:-1
    const hip=p[23+j]
    hip.y=hipY
    let knee = ski?.429*turn+.11*s : skating?.173*s+.255*turn: s*(ride?.68:.087)
    let kneeLift=sit||tube?.36:0
    if(fall){
      knee+=(.18*s-.189*fall.side*fall.down-knee)*fall.weight
      if(fall.r.backwards)knee+=s*.99*fall.drive
      kneeLift=(fall.r.backwards?1.67:1.38-.85*s*fall.side)*fall.down
    }
    jointBetween(hip,p[27+j],v1.set(knee,kneeLift,-1),p[25+j],thigh,shin)
  }
  // Construct the torso, face and shoulders in the pelvis frame.
  angles(-lean,twist,-bank)
  const center=v0.set(0,trunk,0).applyQuaternion(q)
  center.x+=hipX
  center.y+=hipY
  center.z+=hipZ
  p[11].set(-.196,0,0).applyQuaternion(q).add(center)
  p[12].set(.196,0,0).applyQuaternion(q).add(center)
  const head=v1.set(0,collar,-.018).applyQuaternion(q).add(center)
  const glance=(moving||ski||skating||tube||throwing?.039:.214)*sin(t*.83*rate+seed)
  const gaze=glance+(ride||sit?.69:.33)*style.shoulders-(skating||ski?.41:.31)*turn
  const recoil=fall?fall.roll*fall.weight:0
  // During a backward catch the neck follows the chest. Keep the chin
  // clear of the scarf as the rider looks up, then tuck it for the push-off.
  const seatedCatch=fall?.r.backwards?recoil:0
  head.y+=.048*seatedCatch
  head.z-=.012*seatedCatch
  face(p,head,angles(-.17*lean+.029*breath-.022*settle-.144*recoil+.568*seatedCatch,gaze*(1-recoil)+twist*recoil,-bank*(.46+.324*recoil)-.033*sway))
  // Pose targets for the padded sleeves. Front/back counter-swing is opposite
  // to the leg stride. Mittens follow forearm orientation through the wrist.
  for(let j=0;j<2;j++){
    const s=j?1:-1, shoulder=p[11+j], elbow=p[13+j], wrist=p[15+j]
    let up=.124, a=-.089+.045*breath, b=.246+.05*sway, out=.049
    if(moving){
      const lead=s*cos(phase+PI*(.5-duty)-.17+style.push)*sign*drive
      up=.164+.054*run+.09*max(0,-s*turn)+.036*abs(lead)
      a=(.477+.291*run)*lead*style.arm-(.102+.402*run)-.068*thrust
      b=a+.333+1.03*run+.09*lead+style.elbow+.081*abs(thrust)
      out=.034-.152*run-.099*max(0,lead)-.032*turn*s
    } else if(wave && (s===hand||slot===3&&!ride)){
      up=1.12+.08*sin(age*6+seed)+style.push
      a=2.16+style.elbow
      b=PI-.33-.18*abs(sway)
      out=.075+.425*sin(8.4*age*style.rhythm+seed+1.3*j)
    } else if(ride){
      wrist.set(.249*s,.158,-.226)
      jointBetween(shoulder,wrist,v1.set((.61+style.elbow)*s,-.21,1),elbow,upper,fore)
      fingers(p,j,v0.set(-.007*s,-.042,-.056))
      continue
    } else if(sweep){
      const handle=v2.set(.2,j?.55:.81,(j?-.68:-.52)+.2*turn)
      wrist.copy(handle)
      wrist.x+=j?.021:-.057
      wrist.y+=j?.046:.011
      wrist.z+=j?.053:.044
      jointBetween(shoulder,wrist,v1.set(.91*s,j?-.31:-.6,.54),elbow,upper,fore)
      fingers(p,j,handle.sub(wrist))
      continue
    } else if(jump){
      up=.44+(.565+style.push)*tuck
      a=.09+(.86+.54*s*hand)*tuck
      b=.61+(1.31+.39*s*hand+style.elbow)*tuck
      out=.19+.28*tuck
    } else if(skating){
      const lead=s*cos(phase-.29*PI+style.push)*glideEffort
      const reach=max(0,lead)
      const outside=max(0,-s*turn)
      up=.275+.173*glideEffort-.225*reach+.20*outside+.53*brake+.41*style.push
      a=-.139+.905*lead*style.arm+.149*turn*s+.195*s*style.hand*(1-glideEffort)
      b=a+.593+.157*effort+.14*lead+style.elbow
      out=-.04-.599*reach+.181*outside+.33*brake
    } else if(ski){
      // Keep the outside hand forward and the inside elbow clear of the
      // rising knee. Pole baskets follow the hands, with independent flex.
      const outside=-turn*s
      const reach=.23*s*hand+.117*sin(t*3.12*rate+seed)*s
      up=.432-.082*outside+.28*brake+.173*air+.094*carving+.707*style.push
      a=-.29+.264*outside-.081*air+reach+.055*sway+.86*style.push
      b=1.11+.64*reach+.242*outside+.24*air+.109*g.tuck+style.elbow+.066*sway
      out=.131-.087*outside+.126*air+.123*brake-.103*g.tuck
    } else if(tube){
      up=(snowRing?.612:.267)+style.push
      a=(snowRing?-.25:.098)+s*turn*.157+.053*sway
      b=(snowRing?.456:1.02)+style.elbow+.226*g.tuck+.134*s*hand
      out=(snowRing?.625:-.176)+.089*turn*s
    } else if(sit){
      up=.271+.052*s*hand+.13*sway
      a=-.18+.058*breath+.187*s*hand
      b=1.12+style.elbow+.277*s*hand
      out=-.278+style.push
    } else if(curl){
      up=j?.067:1.33+style.push
      a=j?.17:.45+style.shoulders
      b=j?.87:.92+style.elbow
      out=j?-.129:1.08+.23*hand
    } else if(push){
      up=.18
      a=.58
      b=1.44
      out=-.162
    } else if(throwing){
      up=j?.61:.39+style.push
      a=j?.67+1.48*throwPhase:.77-.84*throwPhase
      b=j?2.03+.28*throwPhase:1.43-.78*throwPhase+style.elbow
      out=j?-.26:.12
    } else if(slot===2) {
      // Warm both mittens together in front of the chest.
      up=.176
      a=.258+.049*sway
      b=1.958+.088*breath+.127*s
      out=-.705
    } else if(slot===1&&s===1||slot===3&&s===-1){
      // A glove at the hip or the side pocket, with a relaxed elbow.
      up=slot===1?.69:.477
      a=-.32+.079*sway
      b=slot===1?.64:1.081
      out=slot===1?-.525:-.374
    } else {
      up=.162+.047*sway
      a+=.077*s*hand
      b+=style.elbow+.105*s*hand
    }
    elbow.set(s*sin(up),-cos(a)*cos(up),-sin(a)*cos(up)).multiplyScalar(upper).add(shoulder)
    const reach=v0.set(s*sin(out),-cos(b)*cos(out),-sin(b)*cos(out))
    wrist.copy(elbow).addScaledVector(reach,fore)
    if(fall){
      catchArm(fall,s,shoulder,wrist,v2,skating)
      v1.subVectors(elbow,shoulder).normalize().lerp(v2,fall.weight)
      jointBetween(shoulder,wrist,v1,elbow,upper,fore)
      fingers(p,j,v2.subVectors(wrist,elbow))
    } else fingers(p,j,reach)
  }
  if(skating) for(const landmark of p) landmark.y+=.076
}

function seated(mode) {
  return mode==='tube'||mode==='sit'||mode==='ride'||mode==='rideWave'
}

export function createPerson(index=0, color=0xf24838){
  const variant=Math.abs(Math.trunc(index))%6
  const key=variant+'-'+new THREE.Color(color).getHexString()
  if(!geometryCache.has(key)) geometryCache.set(key,[makeSuit(variant,color),makeSuit(variant,color,true)])
  const root=new THREE.Group()
  root.name='Visitor '+index
  const bones=names.map(name=>{
    const bone=new THREE.Bone()
    bone.name=name
    root.add(bone)
    return bone
  })
  const skeleton=new THREE.Skeleton(bones)
  function skin(geo){
    const mesh=new THREE.SkinnedMesh(geo,cloth)
    mesh.name='Winter visitor'
    mesh.bind(skeleton,new THREE.Matrix4())
    mesh.boundingSphere=new THREE.Sphere(new V(0,.74,0),1.53)
    mesh.castShadow=true
    mesh.receiveShadow=true
    return mesh
  }
  const [mesh,far]=geometryCache.get(key).map(skin)
  const portrait=attachFace(mesh,bones[1],index,variant)
  const lod=new THREE.LOD()
  lod.addLevel(mesh,0)
  lod.addLevel(far,21,.08)
  root.add(lod)
  let equipment
  function gear(mode){
    if(mode!=='ski'&&mode!=='skate'){
      if(equipment) equipment.visible=false
      return
    }
    if(!geometryCache.has(mode)) geometryCache.set(mode,makeEquipment(mode))
    if(!equipment) {
      equipment=skin(geometryCache.get(mode))
      root.add(equipment)
    }
    equipment.visible=true
    equipment.name=mode==='ski'?'Ski poles':'Skate blades'
    equipment.geometry=geometryCache.get(mode)
    if(mode==='ski') for(let j=0;j<2;j++){
      const pole=bones[14+j]
      pole.position.lerpVectors(landmarks[15+j],landmarks[19+j],.51)
      const sweep=clamp(gait.tuck*.088+gait.air*.21+style.push*.48+.042*(j?1:-1)*turn,0,.27)
      const fall=gait.fall,s=j?1:-1
      const raised=fall?fall.weight*(.205*fall.flail+(s!==fall.side&&!fall.r.backwards?.53*fall.roll+.412*fall.drive:0)):0
      // The basket has a 67 mm radius. At low grip heights a perfectly
      // grounded pole tip would put the basket itself through the snow.
      const drop=clamp(pole.position.y+.013-sweep-raised,min(0,pole.position.y+.021),1.067)
      const lateral=s*(.198+style.push*.52+.035*gait.air+.195*raised)
      pole.quaternion.setFromUnitVectors(DOWN,v0.set(lateral,-drop,sqrt(1.16**2-drop**2-lateral**2)).normalize())
    }
  }
  const landmarks=Array.from({length:33},()=>new V())
  const target=landmarks.map(()=>new V())
  const style=motionStyle(index)
  const gait={root,style,feet:[{},{}],moving:false,drive:0,landing:0,air:0,brake:0,tuck:0,thrust:0}
  const lastPos=new V()
  let phase=style.phase, last=-1, previous=''
  let turn=0,started=0,lastYaw=0,landed=-100
  function clearKnee(j,point,radius){
    // Keep the mitten on the outside of its own knee. This direction is
    // intentional: pushing along the closest normal flips hands across the
    // leg on deep inside edges. Samples are 66 mm apart along the trousers.
    const s=j?1:-1,knee=landmarks[25+j]
    let push=0
    for(let i=0;i<2;i++){
      const other=landmarks[(i?27:23)+j]
      for(let u=0;u<=6;u++){
        const p=v4.lerpVectors(knee,other,u/6)
        const dx=s*(point.x-p.x)
        if(dx>=radius||dx<-.17)continue
        const d=radius*radius-(point.z-p.z)**2-(point.y-p.y)**2
        if(d>0)push=max(push,(sqrt(d)-dx)*smooth((dx+.17)/.12))
      }
    }
    return push
  }
  function settleArm(j,mode){
    const shoulder=landmarks[11+j], elbow=landmarks[13+j], wrist=landmarks[15+j]
    const ground=mode==='ski'?-.096:0,s=j?1:-1
    const fall=gait.fall
    const support=fall&&(fall.side===s||fall.r.backwards)?smooth((fall.brace-.32)/.68)*smooth((ground+.75-shoulder.y)/.175):0
    if(mode==='ski'||mode==='skate'){
      const active=1-(fall&&!fall.r.backwards?fall.roll:0)
      if(active>0){
        const tip=v3.subVectors(wrist,elbow).setLength(.133).add(wrist)
        const push=max(clearKnee(j,wrist,.205),clearKnee(j,tip,.203),
          clearKnee(j,tip.lerp(wrist,.5),.208))
        wrist.x+=s*active*push
        elbow.x+=s*active*max(.5*push,clearKnee(j,elbow,.196))
      }
    }
    if(support){
      // As the shoulder settles, slide the palm in rather than letting a
      // fully extended arm float above the ground. Reserve room for the glove.
      wrist.y+=(ground+.116-wrist.y)*support
      const dy=wrist.y-shoulder.y
      const reach=sqrt(max(.002,(upper+fore-.003)**2-dy*dy))
      const dx=wrist.x-shoulder.x,dz=wrist.z-shoulder.z
      const inward=support*max(0,1-reach/max(.001,Math.hypot(dx,dz)))
      wrist.x-=dx*inward
      wrist.z-=dz*inward
    }
    wrist.y=max(wrist.y,ground+.116)
    jointBetween(shoulder,wrist,v1.subVectors(elbow,shoulder),elbow,upper,fore)
    if(elbow.y<ground+.101){
      jointBetween(shoulder,wrist,v1.set(j?1:-1,1.1,.45),elbow,upper,fore)
    }
    const hand=v2.subVectors(wrist,elbow).normalize()
    const low=clamp((ground+.067-wrist.y)/.088,-1,0)
    if(hand.y<low||support){
      const y=max(low,hand.y+(-.58-hand.y)*support)
      const scale=sqrt((1-y*y)/max(1e-6,1-hand.y**2))
      hand.set(hand.x*scale,y,hand.z*scale)
    }
    fingers(landmarks,j,hand)
  }
  // The world collision pass may move one or both wrists in local space.
  // Reproject onto the exact arm arcs without advancing the animation clock.
  function resolve(){
    for(let j=0;j<2;j++)settleArm(j,previous)
    driveRig(bones,landmarks)
    portrait.sync()
    gear(previous)
  }
  function update(mode='idle',time=0,speed=0,steer=0,motion){
    const dt=time-last
    const onIce=mode==='ski'||mode==='skate'
    const snap=dt<0||dt>.25||last<0||seated(mode)!==seated(previous)||!previous||mode==='sweep'||
      (mode!==previous&&(onIce||previous==='ski'||previous==='skate'))
    gait.fall=onIce?impactPose(motion?.impact,style.slot,mode==='skate'):null
    if(mode!==previous||dt<0) started=time
    const dtSafe=max(.001,dt)
    const steerResponse=snap?1:1-Math.exp(-dtSafe*10)
    let direction=steer
    if(mode==='skate'&&previous===mode&&!snap&&dt>.001){
      const delta=lastYaw-root.rotation.y
      const actual=clamp(Math.atan2(sin(delta),cos(delta))/(1.82*dt),-1,1)
      if(abs(actual)>abs(direction))direction=actual
    }
    turn+=(clamp(direction,-1,1)-turn)*steerResponse
    const air=smooth((motion?.air||0)*2.25)
    if(gait.air>.002&&air<=.002&&mode==='ski')landed=time
    gait.air=air
    gait.activity=motion?.activity
    gait.brake+=(clamp(motion?.brake||0,0,1)-gait.brake)*steerResponse
    gait.tuck+=(clamp(motion?.tuck||0,0,1)-gait.tuck)*steerResponse
    gait.thrust+=(clamp((motion?.acceleration||0)*.1,-1,1)-gait.thrust)*steerResponse
    const walking=mode==='walk'||mode==='run'
    const s=abs(speed)/(walking?root.scale.y:1)
    const moving=walking||mode==='idle'&&abs(turn)>.066
    const amount=snap?1:1-Math.exp(-dtSafe*(mode==='wave'||mode==='rideWave'||previous==='wave'||previous==='rideWave'?10:moving?37:24))
    if(previous==='jump'&&mode!=='jump')landed=time
    gait.landing=1-smooth((time-landed)/.23)
    gait.reset=snap||!gait.moving||speed*gait.sign<0
    gait.translated=abs(root.position.x-lastPos.x)+abs(root.position.z-lastPos.z)>1e-6
    gait.rotated=abs(root.rotation.y-lastYaw)>1e-5
    lastPos.copy(root.position);lastYaw=root.rotation.y
    gait.moving=moving;gait.sign=speed<0?-1:1
    gait.run=speed<0?0:smooth((s-1.64)/1.85)
    const active=max(walking?smooth(s/1.23):0,abs(turn)*.49)
    gait.drive+=((moving?active:0)-gait.drive)*(snap?1:1-Math.exp(-dtSafe*16))
    let hz=0
    if(moving){
      hz=clamp(.615+s*.257+.065*abs(turn)+(speed<0?.296:0),.74,1.637)
      if(!walking)hz=1.08
      hz*=style.rate
      gait.hz=hz
      const duty=!walking?.64:speed<0?.46:.603-.295*gait.run
      gait.duty=min(duty,(.728-.041*abs(turn))*hz/max(.1,s))
      gait.reach=(walking?speed/root.scale.y:0)*gait.duty/(2*hz)
      if(gait.reset)phase=style.phase
    }
    if(mode==='skate'){
      if(previous!==mode)phase=style.phase
      hz=clamp(.39+s*.085,.39,1.39)*style.rate
    }
    phase=(phase+2*PI*hz*(snap?max(0,time):dt))%(2*PI)
    sample(target,mode,time,phase,s,turn,index*2.146,time-started,gait)
    for(let i=0;i<33;i++) landmarks[i].lerp(target[i],amount)
    if(!snap){
      if(mode==='skate'){
        // Interpolated heel/toe vectors may tip a blade slightly below ice.
        for(let j=0;j<2;j++){
          const pitch=v1.subVectors(landmarks[29+j],landmarks[31+j]).normalize().y
          const support=.171*sqrt(max(0,1-pitch*pitch))+max(-.1165*pitch,.2225*pitch)
          const correction=max(0,support-landmarks[27+j].y)
          for(let i=27+j;i<33;i+=2)landmarks[i].y+=correction
        }
      }
      if(moving){
        // The torso damps direction changes, planted soles must never lag.
        for(let j=0;j<2;j++){
          if(gait.feet[j].grounded){
            for(let i=27+j;i<33;i+=2)landmarks[i].copy(target[i])
          }
        }
        let drop=0
        for(let j=0;j<2;j++){
          const hip=landmarks[23+j],boot=landmarks[27+j]
          const dy=sqrt(max(.001,(thigh+shin-.002)**2-(boot.x-hip.x)**2-(boot.z-hip.z)**2))
          drop=max(drop,hip.y-boot.y-dy)
        }
        if(drop>0)for(let i=0;i<25;i++)landmarks[i].y-=drop
      }
      // A straight blend through a bent pose shortens the limb. Project the
      // joint back onto the exact two-bone arc while respecting the contacts.
      for(let j=0;j<2;j++){
        const hip=landmarks[23+j], knee=landmarks[25+j]
        const shoulder=landmarks[11+j], elbow=landmarks[13+j]
        jointBetween(hip,landmarks[27+j],v1.subVectors(knee,hip),knee,thigh,shin)
        if(!onIce)jointBetween(shoulder,landmarks[15+j],v1.subVectors(elbow,shoulder),elbow,upper,fore)
      }
    }
    if(onIce)for(let j=0;j<2;j++)settleArm(j,mode)
    driveRig(bones,landmarks)
    portrait(mode,time,s,turn,motion)
    gear(mode)
    previous=mode
    last=time
  }
  function applyWorldPose(worldLandmarks){
    if(!retarget(worldLandmarks,target)) return false
    for(let i=0;i<33;i++) landmarks[i].copy(target[i])
    driveRig(bones,landmarks)
    portrait('idle',performance.now()*.001,0,0)
    gear('')
    previous=''
    return true
  }
  update('idle',0)
  previous=''
  return {root,update,resolve,landmarks,bones,mesh,applyWorldPose,dispose(){portrait.dispose();skeleton.dispose()}}
}
