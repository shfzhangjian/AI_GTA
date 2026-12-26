import {express} from './expressions.js'
import {diveLeg} from './diveLeg.js'
// Articulated Blender rig. All calculations are in athlete-local metres.
// Animation is deterministic, including secondary motion, for replay scrubbing.
import {Vector3, Quaternion, Matrix4, Euler, MeshStandardMaterial, BufferGeometry, BufferAttribute, SkinnedMesh} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {moves,diving,blocking,attacking,serving} from './motions.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

import roster from '../art/roster.json' with {type:'json'}

const guestKits = [
  {Top:0xff464b,Short:0x94203d,Trim:0xffca3e,Jewel:0xffdc15,Hair:0xa0401e,Sheen:0xeb8f44,Skin:0xffb287,wear:['Bun','Band']},
  {Top:0xf9363f,Short:0x78223a,Trim:0xf2bd1a,Jewel:0xffcb27,Hair:0x241c2e,Sheen:0x4d3846,Skin:0xb96545,Blush:0xa55039,wear:['Ponytail','LongJersey','TrainingShort','Visor']},
  {Top:0xffbd14,Short:0x153656,Trim:0xff801b,Jewel:0x11c1cf,Hair:0x392439,Sheen:0x60415b,Skin:0xc87549,Blush:0xab502f,wear:['Bun','Band','LongJersey']},
]
const rigs = new WeakMap(), wardrobe = new WeakMap(), templates = new WeakMap()
const cloth = new MeshStandardMaterial({vertexColors:true})
cloth.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float fabricRoughness; varying float vFabricRoughness;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvFabricRoughness = fabricRoughness;')
  shader.fragmentShader='varying float vFabricRoughness;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor *= vFabricRoughness;')
}
// The master has separately editable pieces. Batch the active outfit once per
// source scene and reuse its geometry, while each athlete keeps a separate rig.
// Resolve the Blender shape key once per kit. All pieces share the same
// rest skeleton and the cached mesh requires no per-frame morph uniforms.
function bakeFigure(part,mesh,figure){
  const target=mesh.morphTargetDictionary?.[figure]
  if(target!=null){
    for(const name of ['position','normal']){
      const src=mesh.geometry.morphAttributes[name]?.[target]
      if(!src)continue
      const dst=part.attributes[name]=part.attributes[name].clone()
      for(let i=0;i<dst.array.length;i++){
        dst.array[i]=src.array[i]+(mesh.geometry.morphTargetsRelative?dst.array[i]:0)
      }
      if(name==='normal')part.normalizeNormals()
    }
  }
  part.morphAttributes={}
  part.morphTargetsRelative=false
  part.boundingSphere=null
  part.boundingBox=null
}
function outfit(src,style,hero,team,palette){
  if(!wardrobe.has(src))wardrobe.set(src,new Map())
  const cache=wardrobe.get(src)
  const guest=guestKits[style-4],profile=roster[guest?0:hero]||roster[0]
  const fallback=team>=2?roster[1].kits[2]:roster[0].kits[0]
  const teamColors=team>0?(palette||fallback):null
  const [Top,Short,Trim]=teamColors||profile.kits[style]||profile.kits[profile.default]
  const number=(guest?(style===5||style===6):team===1||team===3)?'Three':'Seven'
  const id=guest?'guest:'+style:[profile.key,style,number,Top,Short,Trim].join(':')
  if(cache.has(id)){
    const geo=cache.get(id)
    cache.delete(id)
    cache.set(id,geo)
    return geo
  }
  const kit=guest||{...profile.tints,Top,Short,Trim,wear:profile.wear[style]||profile.wear[profile.default]}
  const visible=new Set(['Body',number,...kit.wear])
  if(guest)visible.add('Wave')
  const pieces=[]
  src.traverse(m=>{
    if(!m.isSkinnedMesh||!(visible.has(m.name)||visible.has(m.parent.name)))return
    // mergeGeometries copies every attribute into a fresh batch. Share
    // read-only indices, weights and the unmodified rest mesh until then.
    const part=new BufferGeometry()
    part.setIndex(m.geometry.index)
    Object.assign(part.attributes,m.geometry.attributes)
    const colors=new Float32Array(part.attributes.position.count*3)
    bakeFigure(part,m,profile.key)
    const c=m.material.color.clone()
    if(kit[m.material.name]!=null)c.set(kit[m.material.name])
    const tint=part.getAttribute('color')
    for(let i=0;i<colors.length;i+=3){
      c.toArray(colors,i)
      if(tint){colors[i]*=tint.getX(i/3);colors[i+1]*=tint.getY(i/3);colors[i+2]*=tint.getZ(i/3)}
    }
    part.setAttribute('color',new BufferAttribute(colors,3))
    const roughness=new Float32Array(part.attributes.position.count).fill(m.material.roughness)
    part.setAttribute('fabricRoughness',new BufferAttribute(roughness,1))
    pieces.push(part)
  })
  const geo=mergeGeometries(pieces)
  // Keep a bounded working set while browsing team palettes. Three can
  // re-upload a disposed buffer if it still belongs to a visible actor.
  if(cache.size>=32){
    const oldest=cache.keys().next().value
    cache.get(oldest).dispose()
    cache.delete(oldest)
  }
  cache.set(id,geo)
  return geo
}

// Clone one bind mesh per new actor. Keeping every unused outfit in this
// template would duplicate the same rig for each material primitive.
function rigTemplate(source){
  if(templates.has(source))return templates.get(source)
  const g=clone(source),discard=[]
  let first
  g.traverse(n=>{
    if(!n.isSkinnedMesh)return
    if(!first)first=n
    else discard.push(n)
  })
  for(const n of discard)n.removeFromParent()
  for(const n of [...g.getObjectByName('Reef').children]){
    if(!n.isBone&&n!==first&&n!==first.parent)n.removeFromParent()
  }
  templates.set(source,g)
  return g
}

export function createAthlete(gltfScene,style=0,hero=0,team=0,palette=null) {
  const g=clone(rigTemplate(gltfScene)), bones={}
  let original
  g.traverse(n=>{
    if(n.isBone)bones[n.name]=n
    if(n.isSkinnedMesh)original=n
  })
  g.userData.hero=hero
  g.userData.team=team
  const skin=new SkinnedMesh(outfit(gltfScene,style,hero,team,palette),cloth)
  skin.castShadow=true
  skin.frustumCulled=false
  skin.name='Player'
  skin.bind(original.skeleton,original.bindMatrix)
  const anchor=original.parent.name==='Reef'?original:original.parent
  anchor.removeFromParent()
  g.add(skin)
  rigs.set(g,{bones,skin,src:gltfScene})
  pose(g,{action:'ready'})
  return g
}

export function dress(g,style,hero=0,team=0,palette=null){
  const {skin,src}=rigs.get(g)
  g.userData.hero=hero
  g.userData.team=team
  skin.geometry=outfit(src,style,hero,team,palette)
}

const v=(x=0,y=0,z=0)=>new Vector3(x,y,z)
import {socialPose,socialArm} from './gestures.js'
const q=()=>new Quaternion()
const rot=(x=0,y=0,z=0)=>q().setFromEuler(new Euler(x,y,z,'YXZ'))
const local=(bone,parent,world)=>bone.quaternion.copy(parent).invert().multiply(world)
const mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,t){
  t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)
}
// Analytic two-link IK. Carry the upper rotation down to avoid introducing
// an unintended forearm twist when the athlete extends her striking arm.
function armFrame(direction,side,release=0){
  const y=direction.clone().normalize().negate()
  // When the elbow flares on recovery, the upper arm can line up with
  // its twist reference. Ease the frame ahead of the moving elbow.
  const z=(side==='ArmL'?v(1,.32-.52*release,.3+.24*release):v(1,.13-.12*release,-.31+.45*release)).cross(y).normalize()
  const x=y.clone().cross(z)
  return q().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
}
function solve(parent,upper,lower,end,origin,target,pole,endRot,weight=1,soft=.029,release=0){
  const a=lower.position.length(), b=end.position.length()
  const ax=target.clone().sub(origin)
  const length=Math.max(Math.abs(a-b)+.001,ax.length())
  const limit=a+b-.0001
  const d=length<=limit-soft?length:limit-soft*Math.exp(-(length-limit+soft)/soft)
  ax.normalize()
  const u=(a*a-b*b+d*d)/(2*d)
  const bent=pole.addScaledVector(ax,-ax.dot(pole)).normalize()
  const A=bent.multiplyScalar(Math.sqrt(Math.max(0,a*a-u*u))).addScaledVector(ax,u)
  const B=ax.multiplyScalar(d).sub(A)
  const Q=upper.name.startsWith('Arm')&&release!==null
    ?armFrame(A,upper.name,release).multiply(armFrame(lower.position,upper.name).invert())
    :q().setFromUnitVectors(lower.position.clone().normalize(),A.normalize())
  const F=q().setFromUnitVectors(end.position.clone().normalize().applyQuaternion(Q),B.normalize()).multiply(Q)
  local(upper,parent,Q)
  local(lower,Q,F)
  if(endRot)local(end,F,weight<1?F.clone().slerp(endRot,weight):endRot)
  else end.quaternion.identity()
}
function palm(s,fingers,normal) {
  const y=fingers.normalize().negate()
  const z=normal.multiplyScalar(-s).cross(y).normalize()
  const x=y.clone().cross(z)
  return q().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
}
const {sin,cos,PI}=Math
// Lower support envelope of the rigged heel and toe pads, in metres.
// Pitch changes the contact point even when the foot bone is stationary.
function soleHeight(pitch){
  const c=cos(pitch),s=sin(pitch)
  return Math.max(.086*c-.046*s,.086*c+.149*s,.0856*c+.187*s,
                  .0843*c+.194*s,.0814*c+.199*s,.0748*c+.203*s)
}

// World travel advances the gait. Around the middle of stance the foot
// moves back by the same distance that the root advances. Ease it into a
// low return arc instead of sliding the planted foot forward again.
function gait(s,phase,cycle,shuffle,back){
  const u=(phase+(s>0?.5:0))%1
  const edge=shuffle?.165:.105
  const along=cycle*(smooth(edge,1-edge,u)-u)
  const off=shuffle?.232:.155,on=1-off
  const air=smooth(off,.431,u)*(1-smooth(.49,on,u))
  const drive=smooth(.066,.26,u)*(1-smooth(.301,.686,u))
  const brake=smooth(.62,.79,u)*(1-smooth(.812,.97,u))
  const roll=shuffle?.163*drive:back?.215*drive+.31*brake:.619*drive-.079*brake
  return {along,roll,air}
}
// The roster shares one armature. Personal style affects the loose stance and
// footwork, fading out before ball contact so all players share the same reach.
const cheerDrive=[1,1,1.22,.46,1.1,.52,1.35,.72]
const guardHeight=[0,.137,0,.068,.055,.161,.023,.091]
const styles=[
  {stance:0,   sink:0,   roll:.025, lean:0,    pump:1,   beat:1,   slide:.144},
  {stance:.056,sink:.026,roll:-.02, lean:-.048,pump:.87, beat:.82, slide:.162},
  {stance:.024,sink:.054,roll:.085, lean:.095, pump:1.13,beat:1.24,slide:.133},
  {stance:-.031,sink:.003,roll:-.081,lean:-.025,pump:.93,beat:.73, slide:.139},
  {stance:.039,sink:.045,roll:-.042,lean:.062,pump:1.12, beat:1.08,slide:.158},
  {stance:.045,sink:.012,roll:.015, lean:-.086,pump:.82, beat:.68,slide:.157},
  {stance:.008,sink:.051,roll:-.072,lean:.083,pump:1.05,beat:1.31,slide:.143},
  {stance:-.018,sink:.019,roll:.062,lean:-.035,pump:.96,beat:.9,slide:.152}
]
// Same visual cue on the setter and hitter. Horizontal travel (metres)
// describes which shoulder leads. Fan and tuck are normalised weights.
const links=[
  {lead:0,    fan:0,   tuck:0,   arch:0,    turn:0,    split:0},
  {lead:.241, fan:.24, tuck:0,   arch:.02,  turn:.55,  split:.19},
  {lead:-.202,fan:.18, tuck:.26, arch:-.05, turn:-.49, split:-.18},
  {lead:0,    fan:.21, tuck:0,   arch:.233, turn:.195, split:-.22},
  {lead:.044, fan:0,   tuck:1,   arch:-.166,turn:.11,  split:.06},
  {lead:0,    fan:1,   tuck:0,   arch:.061, turn:.235, split:.06},
  {lead:-.084,fan:.135,tuck:.08, arch:.039, turn:.828, split:.335}
]

export function pose(g,{time:t=0,action='idle',phase:p=0,speed=0,jump=0,look=0,step,direction=1,miss=0,moveX,moveZ,exitSpeed,recoilAt,combo,festival=false,gesture,face}={}){
  const {bones:b}=rigs.get(g)
  const hero=g.userData.hero??0, style=styles[hero]??styles[0]
  const volt=action==='volt',frost=action==='frost',bloom=action==='bloom',dusk=action==='dusk'
  const aegis=action==='aegis'||frost,zephyr=action==='zephyr'||bloom
  const eclipse=action==='eclipse'||dusk,surge=action==='surge'||volt
  const relay=action==='relay',tandem=action==='tandem'
  const link=links[combo?.style]||links[0]
  const held=action==='hold'
  const under=action==='under'||action==='sky',serv=serving(action),float=action==='float'||action==='jumpfloat'
  const slam=attacking(action)||serv&&!under||action==='approach'
  const dive=diving(action), low=action==='pancake',block=blocking(action)
  const soft=action==='softblock', angled=action==='angleblock',brace=action==='tomahawk'
  const side=action==='lunge',one=action==='single',elbow=action==='chicken',kneel=side||one
  const shuffle=action==='shuffle',back=action==='retreat'
  const reachBack=action==='backset',curl=action==='roll'||action==='pokey'
  const m=moves[action], leap=m?.height>0
  // Slow passes leave the palm later than flat drives. Ease into the same
  // finish before descent while leaving the root flight clock untouched.
  if(slam&&p>.55&&p<.772&&exitSpeed>0){
    const full=surge?21:eclipse?16:curl||float?7:serv?13:14
    const pace=Math.min(1,Math.max(.16,(exitSpeed-1)/(full-1)))
    const d=p-.55,lag=d<.028?d:d>.056?.042:.042-(.056-d)**2/.056
    // Catch up after the wrist and free elbow have decelerated.
    p-=lag*(1-pace)*(1-smooth(.68,.771,p))
  }
  const wave=(start,peak,end)=>smooth(start,peak,p)*(1-smooth(peak,end,p))
  const takeoff=leap?m.contact-Math.sqrt(m.height/4.905)/m.length:0
  const land=leap?2*m.contact-takeoff:0
  const load=leap?wave(.004,takeoff-.081,takeoff+.022):0
  const impact=leap?wave(land-.015,Math.min(.944,land+.066),1):0
  const drop=dive?wave(.01,.167,.35):0,flat=dive?smooth(.16,.362,p)*(1-smooth(.56,.93,p)):0
  const glide=dive?smooth(.35,.487,p)*(1-smooth(.58,.77,p)):0
  const push=dive?wave(.52,.718,.848):0, rise=dive?wave(.68,.805,.992):0
  const wing=block?smooth(.15,.446,p)*(1-smooth(.66,.918,p)):0
  // The plant precedes the upward arm swing. Finish the heel drop before
  // compressing the knees on landing. These times follow the actual jump.
  const plant=leap?smooth(.025,takeoff-.09,p)*(1-smooth(takeoff,takeoff+.09,p)):0
  const pushOff=leap?wave(takeoff-.062,takeoff+.023,takeoff+.12):0
  const settle=leap?smooth(land-.138,land-.018,p)*(1-smooth(land+.066,1,p)):0
  const fan=aegis?wave(.163,.38,.55)+.29*wave(.55,.663,.758):0
  const soar=zephyr?wave(.10,.324,.472):0
  const coil=eclipse||surge?wave(.12,.394,.55):0
  const arc=eclipse||surge?wave(.55,.689,.915):0
  const gather=tandem||relay?wave(.079,.344,.55):0
  const send=tandem||relay?wave(.55,.697,.922):0
  // Give both halves of a combination a recognisable preparation and
  // finish. Keep the touch window independent of the chosen character.
  const guide=tandem||relay?wave(.061,.357,.514):0
  const finish=tandem||relay?wave(.592,.713,.936):0
  const windup=volt||dusk?wave(.119,.414,.516):0
  const sweep=volt||dusk?wave(.583,.688,.906):0
  const check=frost?wave(.067,.334,.498):0
  const recoil=frost?wave(.605,.712,.93):0
  const idle=action==='idle'
  const five=action==='five',cheer=action==='cheer'||five
  const social=five&&gesture?socialPose(gesture,p,hero):null
  const greet=five&&!social?smooth(0,.29,p)*(1-smooth(.747,1,p)):0
  const clap=five&&!social?smooth(.291,.519,p)*(1-smooth(.581,.786,p)):0
  const dig=action==='dig'||action==='bump', set=action==='set'||action==='jumpset'||reachBack||relay
  const hit=slam||dig||set||block||dive||kneel||under||brace||elbow
  const move=action==='run'||hit||back||shuffle?Math.min(1,speed*1.6):0
  const cycle=shuffle?1.31:back?1.93:2.24
  const stepPhase=step==null?t*2.07:step/cycle,stepAngle=stepPhase*2*PI
  const travelSpeed=Math.hypot(moveX??0,moveZ??0)
  const lateral=travelSpeed>.12?moveX/travelSpeed:shuffle?direction:0
  const forward=travelSpeed>.12?moveZ/travelSpeed:shuffle?0:back?-1:1
  const stride=hit?move*(1-smooth(.015,leap?.16:.28,p)):move
  const loose=held||serv?0:hit?1-smooth(0,.15,p)*(1-smooth(.91,1,p)):1
  const breath=sin(t*3.2*style.beat)*(hit?1-smooth(0,.26,p)*(1-smooth(.71,1,p)):1)
  const A=hit?smooth(0,.36,p)*(1-smooth(.75,1,p)):0
  const wind=slam?smooth(.12,.398,p)*(1-smooth(.445,.55,p)):0
  const contact=slam?smooth(.425,.55,p)*(1-smooth(.55,.712,p)):0
  const follow=slam?smooth(.55,.674,p)*(1-smooth(.681,.9,p)):0
  const hold=held?1:serv?1-smooth(0,.18,p):0
  const reach=set?smooth(.48,.74,p)*(1-smooth(.76,1,p)):0
  const home=idle||cheer?1:hold
  const tilt=dig?A:0
  const beat=sin(12*t*style.beat)
  const cheerStep=cheer?(.5+.5*beat)*(cheerDrive[hero]??1)*(1-greet):0

  // Pelvis leads each change of direction. Drop the centre of mass for
  // reception, loading the legs, then extend knees and ankles on release.
  let y=.899+.009*breath + stride*(-.043-(shuffle?.014:.032)*cos(stepAngle*2))
  y=mix(y,.96+.004*breath+.017*clap,home)
  y=mix(y,.764+.065*smooth(.52,.85,p),tilt)
  y=mix(y,.881+.104*smooth(.32,.67,p),set?A:0)
  if(leap)y=mix(y,.879+.112*jump+.025*contact+(block?.014*jump:0),A)
  if(kneel)y=mix(y,.656,A)
  if(shuffle)y-=.034*stride
  if(dive)y=mix(mix(y,.59,drop),low?.256:.356,flat)
  y=mix(y,style.slide,glide);y=mix(y,.337,push);y=mix(y,.472,rise)
  y-=(surge?.254:aegis?.242:tandem?.234:.191)*load+.182*impact
  if(leap)y+=(block?.028:.058)*pushOff+.048*wave(land-.13,land-.03,land+.028)
  if(!cheer)y-=loose*style.sink*(idle?.48:1)
  if(action==='float')y+=.117*contact
  if(under)y-=.106*wave(.11,.35,.64)
  y+=cheerStep*.045-.059*(greet-clap)
  const hips=v(.046*hold+.025*stride*sin(stepAngle)-(kneel?.222:0)*A-.085*flat,y,
   -.075+.062*home+.121*tilt+.05*(set?A:0)+.069*jump-.102*(load+impact)+.18*flat-.074*rise)
  hips.x+=loose*style.roll*(idle?.44:.16)+.033*(eclipse?arc:0)
  if(five)hips.z+=.138*clap
  const pelvis=rot(1.47*flat+.38*drop,.155*hold-.19*stride*sin(stepAngle)-.27*wind+.16*follow+(back?.63:0)*direction*stride,.051*hold+.105*flat)
  if(social){
    const {hip}=social
    hips.set(hip.x,hip.y,hip.z)
    pelvis.copy(rot(0,hip.yaw,hip.roll))
  }
  b.Pelvis.position.copy(hips)
  b.Pelvis.quaternion.copy(pelvis)
  const spineBase=b.Spine.position.clone().applyQuaternion(pelvis).add(hips)
  let pitch=mix(.248+.04*stride,.008,home)+.182*tilt-(set?(reachBack?.52:.306)*A:0)-.51*wind-.167*contact+.34*follow+.367*load+.31*impact
  if(block)pitch-=.254*wing
  if(under)pitch+=.31*wave(.01,.353,.62)-.18*wave(.49,.72,1)
  if(dive)pitch=mix(mix(pitch,1.09,drop),1.47+.064*glide,flat)-.26*push+.13*rise
  if(kneel)pitch+=.146*A
  pitch+=style.lean*loose-(surge?.186:.052)*coil+(surge?.232:.04)*arc+.071*fan
  if(tandem)pitch+=.077*gather+.248*send
  if(tandem||relay)pitch-=link.arch*(guide+.38*finish)
  if(volt||dusk)pitch+=(volt?.176:-.126)*windup+(volt?-.104:.13)*sweep
  if(frost)pitch-=.11*check+.076*recoil
  if(five)pitch=mix(pitch,.185*clap,greet)
  const twist=.23*stride*sin(stepAngle)-.12*hold-.66*wind+.22*contact+(.83+(action==='cross'?.23:0))*follow
   +(kneel?.38:0)*A+(under?.55*(smooth(.31,.67,p)-.5)*A:0)+(back?.34*direction*stride:0)
   +(five&&!festival?.184*(2*clap-greet):0)
  const roll=.038*hold-.07*stride*sin(stepAngle)-.132*contact+.078*wind-.096*follow
   +(kneel?.273:elbow?.21:0)*A+.13*flat+(angled?.18:0)*wing+loose*style.roll
   +(eclipse?-.21*coil+.27*arc:0)+(relay?.159*gather-.112*send:0)
   +(tandem||relay?link.lead*(finish-.81*guide):0)+(dusk?.346:-.135)*(windup-sweep)
  const torso=social?rot(social.body.pitch,social.body.twist,social.body.roll):rot(pitch,twist,roll)
  local(b.Spine,pelvis,torso)
  const head=rot(-.395*look+.06*tilt-.12*wind-(set?.18*A:0)-.08*contact-.016*breath+.78*flat+.24*drop-.22*wing-.143*clap,
                 .047*sin(t*1.6)-.11*wind+.08*follow+loose*style.roll,-.069*hold+.044*sin(t*2.1)+loose*style.roll*.68)
  const focus=hit?smooth(0,dive?.18:.26,p)*(1-smooth(.70,1,p)):0
  express(b,head,torso,spineBase,hero,t,action,p,look,focus,face,m)
  local(b.Head,torso,head)
  b.Tail.quaternion.copy(rot(.11*sin(4.8*t)+.23*stride*(1+sin(stepAngle*2))+.41*follow-.16*wind+.55*impact-.46*load+.38*flat,
                             .11*cos(3.8*t)+.32*stride*cos(stepAngle)+.21*wind-.42*follow,.08*breath))

  for(const s of [-1,1]){
    const r=s===1?'L':'R'
    const leg=b['Thigh'+r], knee=b['Shin'+r], ankle=b['Foot'+r]
    const hip=leg.position.clone().applyQuaternion(pelvis).add(hips)
    const stepZ=s*sin(stepAngle)*(back?-1:shuffle?.34:1)
    const width=mix(.266,.155,home)+tilt*.055+(shuffle?.066:-.116)*stride-.108*(set?A:0)-.106*jump+style.stance*loose
    const foot=v(s*width+.024*hold,.086,s*(.082+.041*tilt-.061*idle)*(1-(shuffle?.39:1)*stride))
    let strideToe=0
    if(stride){
      const {along,air,roll}=gait(s,stepPhase,cycle,shuffle,back)
      foot.x+=lateral*along*stride
      // Preserve space between the two ankle paths during diagonal cuts.
      const over=s*foot.x-.076
      foot.x=s*(.076+.5*(over+Math.hypot(over,.018)))
      foot.z+=forward*along*stride
      strideToe=roll*stride
      foot.y=soleHeight(strideToe)+(shuffle?.082:back?.116:.142)*air*stride*style.pump
    }
    if(five&&!social){
      const step=smooth(.072,.313,p)*(1-smooth(.747,.988,p))
      foot.z+=s*.119*step
      if(s>0)foot.y+=.073*(wave(.072,.19,.313)+wave(.747,.841,.988))
    }
    if(kneel)foot.x+=s*A*(s<0?.293:.081)
    if(under)foot.z+=s*.173*A
    if(leap){
     foot.x+=s*(.033*settle-.062*plant)
     foot.z+=s*((block?.012:.063)*plant+.03*settle)
     if(s>0&&!block)foot.y+=.066*wave(.009,takeoff-.164,takeoff-.093)
     // Slightly behind the other foot on the take-off, then close the gap.
     if(s<0)foot.y+=.056*pushOff
     if(aegis)foot.x+=s*(.185*fan-.068*jump)
     if(frost){
       foot.x-=s*.203*jump*check
       foot.z+=s*jump*(.193*check-.142*recoil)
       foot.y+=jump*(s>0?.169*check:.138*recoil)
     }
     if(tandem){
       // The leg opposite the striking arm drives up, then opens on descent.
       foot.z+=jump*(s>0?.434:-.117)*(1-smooth(.54,.718,p))
       foot.y+=jump*(s>0?.221:.063)
       foot.x+=s*jump*(.132*send-.036*gather)
     }
     if(relay)foot.z-=s*.132*jump
     if(relay||tandem){
       const scissor=link.split*(guide-finish)
       foot.z+=s*jump*scissor
       foot.x+=s*jump*(link.fan*.18*(guide+finish)+Math.abs(link.lead)*.41*guide)
       foot.y+=jump*(.455*Math.abs(scissor)+.135*link.tuck*guide)
     }
     if(surge||eclipse){
       const split=jump*(coil+arc)
       foot.x+=s*((eclipse?.183:.043)*split+(eclipse?.126:.078)*jump)
       foot.y+=jump*(s<0?.188*coil+(surge?.148:0):.167*arc+(eclipse?.154:0))
       foot.z+=s*jump*((eclipse?.192:.088)*(coil-arc)+(eclipse?.138:.03))
       if(volt){
         foot.z+=jump*(s>0?.51:-.066)*(1-smooth(.48,.697,p))
         foot.y+=jump*(s>0?.256*coil:.113*arc)
         foot.x+=s*.12*sweep*jump
       }
       if(dusk){
         foot.x-=s*.183*split
         foot.y+=jump*(s>0?.147*arc:.156*coil)
         foot.z-=s*.578*jump*(coil-.55*arc)
       }
     }
    }
    if(block)foot.z*=1-.7*wing
    foot.z-=jump*(block?.069:s<0?.334:.196)
    foot.y+=jump*(block?.061:s<0?.197:.082)+.065*(s<0?1:0)*wave(.735,.798,.868)*(leap?1:0)
    // Rise onto the forefeet through the standing float serve.
    const heel=action==='float'?(s<0?.255:.316)*wave(s<0?.478:.47,.55,s<0?.643:.659):.329*cheerStep
    const landingToe=leap?wave(land-.112,land-.022,land+.04):0
    let toe=jump*(block?.55:s<0?1.018:.72)+strideToe+heel+(s<0?.31:.122)*pushOff+.166*landingToe
    if(social){
      const contactFoot=social.feet[s>0?1:0]
      toe=contactFoot.toe
      foot.copy(contactFoot.pos)
      foot.y=Math.max(foot.y,soleHeight(toe))
    }else if(leap||heel)foot.y=Math.max(foot.y,soleHeight(toe)-jump*m.height)
    // Pivot at the toes on push-off and landing. The ankle travels forward
    // through its own pitch arc as the heel rises, keeping the toe pad still.
    const yaw=s*(.13+.097*home+.064*plant+.051*settle)
    const pivot=toe>=0?.189:-.046
    const rollZ=(pivot*(1-cos(toe))+.086*sin(toe))*(1-jump)
    foot.z+=rollZ*cos(yaw)
    foot.x+=rollZ*sin(yaw)
    if(dive){
     foot.z+=s*.235*drop
     foot.z-=.084*drop
     foot.x+=s*.045*drop
     foot.z=mix(foot.z,s<0?-.568:.22,rise)
     foot.y+=s<0?.05*rise:0
    }
    solve(pelvis,leg,knee,ankle,hip,foot,v(s*(.24+.15*(plant+settle)),0,1),rot(toe,yaw,0))
    if(dive)diveLeg({leg,knee,ankle,pelvis,hip,foot,toe,s,p,glide,push,soar,bloom,solve,rot})
    const arm=b['Arm'+r], fore=b['Fore'+r], hand=b['Hand'+r]
    const shoulder=arm.position.clone().applyQuaternion(torso).add(spineBase)
    let wrist=v(s*.306,y+.088,.385)
    let pole=v(s*.7,-.85,-1)
    let handRot=null, handWeight=1
    if(idle){
      wrist=v(s*(.282+.018*breath),y-.086,.061)
      if(hero===1)wrist.set(s*.234,y+.075,.03)
      if(hero===2)wrist.set(s*.329,y-.012+.055*breath,.142+.075*s*breath)
      if(hero===3&&s<0)wrist.set(-.205,y+.095,.064)
      if(hero===4)wrist.set(s*.264,y+(s>0?.061:-.034),.12+.02*breath)
      if(hero===5)wrist.set(s*.235,y-.044,.093)
      if(hero===6)wrist.set(s*.316,y+.081+.054*breath,.26+s*.038*breath)
      if(hero===7&&s>0)wrist.set(.194,y+.073,.052)
    }else if(cheer&&!social){
      wrist=v(s*(.45+.06*cos(10*t)),y+.943+.066*sin(10*t+s),.095)
      pole.set(s,.55,-.76)
      handRot=palm(s,v(s*.34,1,0),v(-s*.4,.1,1))
      if(hero===1)wrist.set(s*.432,y+.725+.09*beat,.195)
      if(hero===2)wrist.set(s*.515,y+.827+.238*s*beat,.09+s*.09*beat)
      if(hero===3){
        wrist.set(s*.261,s<0?y+.94+.059*beat:y+.026,s<0?.21:.052)
        if(s>0){pole.set(1,-.3,-1);handRot=palm(s,v(.34,-1,.47),v(-1,.05,.2))}
      }
      if(hero===4)wrist.set(s*.334,y+(s<0?1:.438)+.11*beat,.229)
      if(hero===5)wrist.set(s*.187,y+.662+.055*beat,.348)
      if(hero===6)wrist.set(s*(.487+.132*beat),y+.868-.114*beat,.076+.051*beat)
      if(hero===7)wrist.set(s*.625,y+.588+.12*s*beat,.18)
    }else if(loose){
      wrist.x+=s*style.stance*loose
      wrist.y+=loose*(guardHeight[hero]??0)
    }
    if(stride){
      wrist.lerp(v(s*(.288+style.stance*.52),y+.279-.238*stepZ*style.pump,.21-.356*stepZ*style.pump),stride)
      pole.lerp(v(s*.15,-1,-1),stride)
    }

    if(greet){
      const raised=festival||s<0
      if(raised){
        // Facing partners are 0.94 m apart, sharing a flat palm plane.
        // Enter it with the wrist already aligned, hold for 80 ms and
        // peel away before opening into the character's usual cheer.
        wrist.lerp(v(s*.307,1.623,.205),greet)
        // Clear the shoulder when raising the low arm from a hip salute.
        if(hero===3&&s>0)wrist.z+=1.31*greet*(1-greet)
        wrist.lerp(v(s*(festival?.182:.019),1.79,festival?.4522:.45673),clap)
        pole.lerp(v(s*(1.16-.315*clap),-.565,-.55-.171*clap),greet)
        const flat=palm(s,v(0,1,-.05),v(festival?0:-s*.135,0,1))
        if(handRot)handRot.slerp(flat,greet)
        else{handRot=flat;handWeight=greet}
      }else{
        wrist.lerp(v(.318,1.136,.104-.196*clap),greet)
        pole.lerp(v(.85,-.31,-1),greet)
        if(handRot)handRot.slerp(palm(s,v(.37,-.61,.88),v(-1,0,0)),greet)
      }
    }
    if(hold){
      handWeight=hold
      if(s<0){
        wrist.lerp(v(-.165,1.203,.353),hold)
        pole.lerp(v(-.91,-1,-.36),hold)
        handRot=palm(s,v(.36,.015,1),v(0,1,0))
      }else{
        wrist.lerp(v(.222,1.134,.081),hold)
        pole.lerp(v(1,-.05,-.23),hold)
        handRot=palm(s,v(-.327,-1,.45),v(-1,.22,-.55))
      }
    }
    if(dig){
      handWeight=A
      const lift=smooth(.34,.754,p)
      wrist.lerp(v(s*.038,.848+.179*lift,.658+.09*lift),A)
      pole.lerp(v(s*.54,-1,-.55),A)
      handRot=palm(s,v(-s*.19,-.4,1),v(-s*.91,.4,.22))
    }
    if(set){
      handWeight=A
      wrist.lerp(v(s*(.14+.071*reach),1.848+.239*reach,(reachBack?.143-.114*reach:.189+.151*reach)),A)
      // Open around the falling ball, cushion with the fingertips, then
      // separate the hands as the ball departs, especially on the back set.
      const dt=(p-m.contact)*m.length
      const spread=Math.tanh((Math.hypot(dt,.001)-.001)/(dt<0?.009:.011))
      wrist.x+=s*(.004*A+.046*spread*wave(.443,.55,.652))
      pole.lerp(v(s,-.55,.9),A)
      handRot=palm(s,v(-s*.34,1,.18),v(-s,.45,.37))
      if(relay){
        wrist.x+=link.lead*guide+s*(.132*send+.312*link.fan*guide+.21*link.fan*finish)-link.lead*finish
        wrist.y+=.083*send-.161*gather-.239*link.tuck*(guide+finish)-.147*link.fan*guide
        wrist.z+=.056*send-.76*link.arch*guide+.097*link.tuck*finish
        handRot.slerp(palm(s,v(s*.57,.86,.213),v(-s*.62,1,.18)),send)
      }
    }
    if(block){
     const prep=wave(.024,.192,.36)
     wrist.lerp(v(s*.284,1.073,.336),prep)
     const tilt=soft?.118:0
     const press=smooth(.36,.551,p)*(1-smooth(.562,.728,p))
     wrist.lerp(v(s*.132-(angled?.222:0),2.105-.072*press,.159+.179*press),wing)
     if(aegis){
       // Yield at the elbows after a lost press. The ball splits the
       // two hands, then the forearms recover as the blocker descends.
       const age=t-recoilAt
       const yieldPress=age>0?-Math.expm1(-age*59)*(1-smooth(.072,.258,age)):0
       wrist.x+=s*(.478*fan+.238*yieldPress)
       wrist.z-=.158*yieldPress
       wrist.y-=.185*fan
       wrist.z+=.075*wave(.55,.605,.722)-.14*fan+3.8*(p-.55)*wave(.486,.55,.627)
       if(frost){
         // Wind the arms up along different paths, then close the seam.
         wrist.lerp(v(s*.144,1.628+s*.183,.373),check)
         wrist.lerp(v(s*.334,1.644-s*.093,.402),recoil)
       }
     }
     pole.lerp(v(s,-.3,.19),wing)
     handRot=palm(s,v(s*.11-(angled?.25:0),.89,(soft?-.42:.62)*press),v(s*-.37,tilt-.32*press,1))
     handWeight=aegis?smooth(.139,.334,p)*(1-smooth(.66,.918,p)):wing
    }
    if(dive){
     const stretch=smooth(.045,.334,p)*(1-smooth(.502,.67,p))
     const braceHand=smooth(.48,.625,p)*(1-smooth(.742,.88,p))
     const lead=s<0
     const up=wave(.36,.416,.537)
     const hitY=low?.031:.238
     wrist.lerp(v(lead?-.157:.294,lead?hitY+.063*up:(low?.155:.148),lead?(low?1.057:1.093):.652),stretch)
     if(zephyr&&!lead)wrist.lerp(bloom?v(.593,.241,.829):v(.683,.652,.186),soar)
     wrist.y=mix(wrist.y,.031,smooth(.397,.486,p)*(1-smooth(.625,.74,p)))
     wrist.lerp(v(s*.362,.031,.459),braceHand)
     wrist.z+=.21*wave(.496,.585,.683)
     const press=v(s*.83,.82,-.36)
     pole.lerp(press,stretch).lerp(v(s*1.08,.43,-.32),braceHand)
     handRot=palm(s,v(.06,0,1),v(0,-1,0))
     handWeight=smooth(.045,.334,p)*(1-smooth(.742,.88,p))
    }
    if(brace||elbow||one||side){
     const aim=brace?v(s*.06,1.736,.283):side?v(-.539+s*.052,.654,.626):one?
       (s<0?v(-.79,.719,.319):v(.185,.899,-.22)):(s<0?v(-.175,1.412,.358):v(.33,1.14,.202))
     wrist.lerp(aim,A);pole.lerp(brace?v(s,-.42,.68):elbow?v(s,.03,.18):v(s*.32,-1,-.53),A)
     handRot=palm(s,brace?v(-s*.5,1,.384):one?v(-1,.12,.33):v(-s*.17,-.35,1),v(-s*.4,.56,1))
     handWeight=A
    }
    if(under){
     const draw=wave(.02,.33,.55),strike=wave(.342,.55,.795),carry=wave(.55,.705,.982)
     if(s<0){
      wrist.lerp(v(-.336,.958,-.43),draw)
      wrist.lerp(v(-.254,.821,.41),strike)
      wrist.lerp(v(-.166,action==='sky'?1.97:1.511,.575),carry)
     }else wrist.lerp(v(.117,1.17,.47-.85*smooth(.33,.67,p)),A)
    }
    if(slam){
      if(s<0){
        // Hitting elbow leads upward, accelerating the forearm into the
        // contact point then finishing across the opposite shoulder.
        const swing=smooth(.414,.554,p)
        const snap=smooth(.55,curl?.747:float?.769:surge?.655:.666,p)
        const prep=smooth(.01,.151,p)*(1-smooth(.151,.39,p))
        wrist.lerp(v(-.371,1.128,-.412),prep*(1-hold))
        const release=v(-.279,1.811,-.321)
        release.lerp(v(-.22,2.116,.175),swing)
        release.y+=.098*sin(PI*swing)
        release.lerp(v(float?-.202:curl?-.115:action==='line'?-.12:.345,float?1.68:curl?1.799:.995,.392),snap)
        release.z-=.052*contact*(action==='pokey'?1:0)
        release.x+=(action==='cut'?.16:0)*wave(.55,.62,.746)
        release.z+=(float||curl||surge?.439:serv?.205:.309)*sin(PI*snap)
        // Keep speed through contact instead of easing to a stop at the
        // ball. The elbow leads, then the wrist accelerates and turns over.
        const drive=surge||float||curl?1:1-smooth(.55,.582,p)
        release.z+=(surge?9.5:curl?3.4:float?4.2:serv?4.5:7.4)*(p-.55)*wave(.433,.55,.622)*drive
        if(!float&&!curl)release.z+=(surge?8:serv?3.8:6)*(p-.55)*wave(.504,.55,.596)*drive
        if(surge||eclipse){
          release.x-=(surge?.127:.243)*coil
          if(surge){release.y-=.193*coil;release.z-=.115*coil}
          release.x+=(eclipse?.21:.085)*arc
          release.y+=(eclipse?.144:-.081)*arc
          if(volt){
            release.x+=.137*windup+.21*sweep
            release.y+=.293*windup+.156*sweep
            release.z+=.097*windup
          }
          if(dusk){
            release.x+=.182*windup-.119*sweep
            release.y-=.081*windup+.187*sweep
            release.z-=.216*windup
          }
        }
        if(tandem){
          release.x-=.224*gather-.139*send+.224*link.fan*guide+link.lead*finish
          release.y+=.085*gather-.108*send-(.28*link.fan+.215*link.tuck)*guide+.23*link.fan*finish
          release.z-=.135*gather+.76*link.arch*guide
        }
        wrist.lerp(release,smooth(.18,.361,p)*(1-smooth(.72,1,p)))
        const draw=smooth(.156,.266,p)*(1-smooth(.266,.385,p))
        wrist.z-=.225*draw+.163*wave(.16,.248,.345)
        wrist.x-=.106*draw
        pole.lerp(v(-1,.2,-.25),smooth(.006,.081,p)*(1-smooth(.245,.36,p)))
        pole.lerp(v(-.78,.82,.29),wind)
        pole.lerp(v(-1,.16,.4),draw)
        pole.lerp(v(-1,.42,.1),contact)
        pole.lerp(float||curl||action==='line'?v(-1,-.34,-.59):v(-1,.082,.439),follow)
        if(!hold){
          handWeight=smooth(.286,.376,p)*(1-smooth(.552,.62,p))
          handRot=palm(s,v(.048,1-.54*snap,-.53*wind+.27*contact+.75*follow),v(.1,-.8*follow,1))
          if(!float&&!curl&&p>.55){
            const whip=smooth(.55,surge?.639:.656,p)
            handWeight=1-smooth(.673,.872,p)
            handRot=palm(s,v(.048,1,.27),v(.1,0,1)).premultiply(rot(2.64*whip,.31*whip,.54*whip))
          }
          if(!float&&!curl&&p>.51&&p<.613)handRot.premultiply(rot((serv?16:25)*(p-.55)*wave(.51,.55,surge?.613:.579)))
        }
      }else{
        wrist.lerp(v(.351,1.132,-.382),wave(.018,.152,.292)*(1-hold))
        wrist.lerp(v(.212,1.951,.354),wind)
        wrist.z+=.72*wave(.094,.257,.374)
        wrist.y-=.332*wave(.11,.204,.351)
        wrist.lerp(v(.343,1.151,.254),contact)
        wrist.lerp(v(.404,.994,.108),follow)
        if(eclipse||surge){
          wrist.lerp(eclipse?v(.74,1.375,.166):v(.147,2.065,.48),coil*(eclipse?1:smooth(.204,.305,p)))
          wrist.lerp(eclipse?v(.54,1.187,-.22):v(.481,.801,.116),arc)
          wrist.lerp(eclipse?v(.721,1.39,-.157):v(.22,1.31,.195),wave(.45,.55,.689))
          if(volt){
          wrist.lerp(v(.643,1.468,.412),windup*smooth(.216,.346,p))
            wrist.lerp(v(.286,1.251,.296),wave(.407,.528,.66))
            wrist.lerp(v(.421,1.117,-.228),sweep)
          }
          if(dusk){
            wrist.lerp(v(.294,2.025,.409),windup*smooth(.216,.346,p))
            wrist.lerp(v(.358,1.313,.207),wave(.435,.546,.69))
            wrist.lerp(v(.762,1.481,-.143),sweep)
          }
        }
        if(tandem){
          wrist.lerp(v(.392+link.lead+.408*link.fan,1.919-.48*link.fan-.17*link.tuck,.346+.53*link.arch+.14*link.tuck),
                     gather*smooth(.222,.313,p))
          wrist.lerp(v(.617,1.076,.139),wave(.44,.552,.687))
          wrist.lerp(v(.291+.43*link.fan,1.17+.309*link.fan+.145*link.tuck,-.243+link.lead),send)
        }
        wrist.z+=.191*Math.sin(Math.PI*smooth(.40,.55,p))
        pole.lerp(v(.77,.38,-.71),smooth(.005,.087,p)*(1-smooth(.27,.389,p)))
        pole.lerp(v(1,-.36,-.83),smooth(.26,.388,p)*(1-smooth(.75,1,p)))
      }
    }
    // The free arm brakes the turn before touchdown. Both arms then
    // open away from the knees as they absorb the landing.
    if(leap){
      const brake=wave(land-.103,land+.008,1)
      const ease=set||float||curl?.18:1
      wrist.x+=s*brake*(block?.101:.128)*ease
      wrist.y+=.066*brake*ease
      wrist.z-=.089*impact*ease
    }
    if(miss)wrist.x+=s*.26*miss
    const greeting=social?socialArm(social,s,palm):null
    if(greeting){
      wrist=greeting.wrist
      pole=greeting.pole
      handRot=greeting.hand
    }
    if(b['Knuckle'+r]){
     const knuckle=action==='pokey'&&s<0
     const close=knuckle||brace||under
     const relax=slam||block?.11*wave(.01,.168,.375)+.105*wave(.589,.749,.952):0
     const flex=greeting?greeting.flex:(cheer&&(hero===1||hero===4||hero===5)?.94:surge&&s>0?.84*wave(.414,.56,.772):
       close?A:dig||side?.37*A:(.08+.16*stride)*(1-Math.max(A,wing,flat,hold))+relax)*(1-greet)
     b['Knuckle'+r].rotation.z=-s*(knuckle?.18:1.37)*flex
     b['Digits'+r].rotation.z=-s*1.62*flex
     b['Tips'+r].rotation.z=-s*.85*flex
     b['Thumb'+r].rotation.set(.56*flex,s*((greeting?.thumb??.39*greet)-.8*flex),0,'XYZ')
    }
    const force=social?social.show:dig?A:slam&&s<0?contact:block?wing:dive?flat:clap
    const release=social?null:s<0?(float||angled?wave(.63,.804,.935):action==='line'?wave(.55,.632,.72):0):festival?greet:0
    solve(torso,arm,fore,hand,shoulder,wrist,pole,handRot,handWeight,mix(.028,.00035,force),release)
  }
  // Rotate the solved chain around the pelvis during the airborne turn.
  // Turn vanishes exactly at impact, with a counter-turn of the head.
  if(eclipse||surge||relay||tandem){
    const turn=relay||tandem?
      link.turn*(wave(takeoff,relay?.444:.386,.515)*-1+wave(.59,relay?.674:.705,land)):
      (dusk?-.675:eclipse?.91:volt?.467:.21)*(wave(.254,.41,.55)*-1+wave(.55,.676,.833))
    b.Pelvis.quaternion.premultiply(rot(0,turn,0))
    local(b.Head,torso,rot(0,-turn*.69,0).multiply(head))
  }
}
