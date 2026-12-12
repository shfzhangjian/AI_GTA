// Athlete and skateboard share a ground-space origin. Forward is -Z.
// All animation is evaluated from transport time, including the wheels.
import {Group,Euler,Quaternion,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {rigFrom} from './dance.js'

const {sin,cos,PI,max,min}=Math, TAU=PI*2
const DECK=.168
let boardAsset
function boardForRider(){
  boardAsset??=new GLTFLoader().loadAsync(window.BS_BOARD||'./board.glb')
  return boardAsset.then(({scene})=>{
    // Reuse the vertex buffers while allowing opponents to fade independently.
    const copy=scene.clone()
    const finishes=new Map()
    copy.traverse(o=>{
      if(!o.isMesh)return
      if(!finishes.has(o.material))finishes.set(o.material,o.material.clone())
      o.material=finishes.get(o.material)
    })
    return copy
  })
}
const down=new Vector3(0,-1,0)
const saturate=t=>min(1,max(0,t))
const smooth=t=>{t=saturate(t);return t*t*(3-2*t)}
const lerp=(a,b,t)=>a+(b-a)*t
const v=(x,y,z)=>new Vector3(x,y,z)
const rot=(pitch,yaw,roll)=>new Quaternion().setFromEuler(new Euler(pitch,yaw,roll,'YXZ'))

// A leg is solved in the upright model's frame before the skater turns
// sideways. This keeps the shoes locked to a rolling, carving deck.
function leg(rig,side,x,y,z,kneeYaw,pitch,yaw,roll){
  const thigh=rig['Thigh'+side], shin=rig['Shin'+side], shoe=rig['Foot'+side]
  const hipQ=rig.Hips.quaternion
  const hip=thigh.position.clone().applyQuaternion(hipQ).add(rig.Hips.position)
  const line=v(x,y,z).sub(hip)
  const a=shin.position.length(),b=shoe.position.length()
  const d=min(a+b-.00001,max(Math.abs(a-b)+.00001,line.length()))
  line.normalize()
  const pole=v(sin(kneeYaw),0,cos(kneeYaw))
  pole.addScaledVector(line,-pole.dot(line)).normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  const knee=line.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(max(0,a*a-along*along)))
  const shank=line.multiplyScalar(d).sub(knee).normalize()
  // Rotate the pockets and kneepads with the leg, not only its center line.
  const turn=rot(0,kneeYaw*.68,0)
  const upper=new Quaternion().setFromUnitVectors(down,knee.normalize()).multiply(turn)
  const lower=new Quaternion().setFromUnitVectors(down,shank).multiply(turn)
  thigh.quaternion.copy(hipQ).invert().multiply(upper)
  shin.quaternion.copy(upper).invert().multiply(lower)
  shoe.quaternion.copy(lower).invert().multiply(rot(pitch,yaw,roll))
}

function arm(r,side,pitch,yaw,spread,bend,twist,bias){
  r['Arm'+side].quaternion.copy(rot(pitch,yaw,spread))
  r['Forearm'+side].quaternion.copy(rot(bend,twist,bias))
  r['Hand'+side].quaternion.copy(rot(-.09,-twist*.3,bias*.6))
}

// Stride cycle, indexed by musical beat. Rows contain phase, vertical ankle
// position, fore-aft position and shoe pitch. Flat support is followed by
// a fast heel recovery, forward knee drive and extension before landing.
const gait=[
  [0,.146,.285,-.09],[.08,.135,.06,0],[.15,.141,-.15,.02],
  [.22,.22,-.38,.35],[.29,.365,-.53,.86],[.42,.627,-.62,1.17],
  [.54,.683,-.485,1.28],[.66,.584,-.19,1.06],[.77,.434,.154,.57],
  [.88,.28,.364,.04],[.943,.19,.376,-.135],[1,.146,.285,-.09]
]
function stride(phase){
  let k=0
  while(gait[k+1][0]<phase)k++
  const a=gait[k],b=gait[k+1],lo=gait[k-1]||gait[gait.length-2],hi=gait[k+2]||gait[1]
  const t=(phase-a[0])/(b[0]-a[0])
  function interpolate(i){
    return a[i]+.5*t*((b[i]-lo[i])+t*(2*lo[i]-5*a[i]+4*b[i]-hi[i]+t*(-lo[i]+3*a[i]-3*b[i]+hi[i])))
  }
  return [max(.139,interpolate(1)),interpolate(2),interpolate(3)]
}

export class Athlete {
  constructor(dancerModel){
    this.group=new Group()
    this.group.name='Athlete'
    this.carrier=new Group()
    this.model=dancerModel
    this.rig=rigFrom(this.model)
    this.board=new Group()
    this.wheels=[]
    this.carrier.add(this.model,this.board)
    this.group.add(this.carrier)
    this.airHeight=0
    this.ready=boardForRider().then(scene=>{
      scene.position.y=-DECK
      this.board.add(scene)
      this.wheels=Array.from({length:4},(_,i)=>scene.getObjectByName('Wheel'+i))
      return this
    })
  }
  update(kind,{beat=0,time=0,speed=9,distance=null,lean=0,jump=0,duck=0,hit=0,boost=0,preview=false}={}){
    const skate=kind==='skate'
    this.board.visible=skate
    jump=saturate(jump);duck=saturate(duck)
    lean=max(-1,min(1,lean));boost=saturate(boost);hit=saturate(hit)
    const arc=4*jump*(1-jump)
    const tuck=smooth(jump/.29)*smooth((1-jump)/.25)
    const lower=duck*(1-tuck)
    const drive=saturate((speed-7)/13)
    const theta=beat*TAU
    this.model.rotation.y=skate?PI/2:PI
    if(skate){
      // The skateboard rolls around the center of its deck in flight. The
      // rider stays balanced over that axis until both feet catch the board.
      const carve=lean+.18*sin(theta*.5)
      const line=preview?0:-.173-.034*sin(theta*.25)
      const yaw=line-.26*carve+.17*hit*sin(time*26)-.38*tuck*sin(PI*jump)
      const pitch=(.295*cos(PI*jump)+.06)*tuck
      const bank=-carve*(.077+.102*tuck)
      const height=1.53*arc+.017*Math.abs(carve)
      this.airHeight=height
      this.carrier.position.set(0,DECK+height+.19*tuck,0)
      this.carrier.rotation.set(pitch,yaw,bank,'YXZ')
      this.board.position.y=-.19*tuck
      this.board.rotation.set(0,0,TAU*smooth((jump-.17)/.635))
      for(const wheel of this.wheels)wheel.rotation.x=-(distance??time*speed)/.064
      this.skatePose(theta,carve,tuck,lower,hit,boost,preview)
    }else{
      const height=1.29*arc
      this.airHeight=height+.365*tuck
      this.carrier.position.set(0,height,0)
      this.carrier.rotation.set(0,-lean*.126+.13*tuck+.18*lower,0)
      this.runPose(theta,beat,lean,tuck,lower,hit,boost,drive,preview)
    }
  }
  runPose(theta,beat,lean,tuck,slide,hit,boost,drive,preview){
    const r=this.rig,wave=sin(theta-1.28),weight=cos(theta*2-1.12)
    const intensity=preview?.68:1
    const active=(1-tuck)*(1-slide)
    const sway=.042*wave*active
    const roll=.32*lean+.15*hit*sin(theta*2)
    const bounce=.047*weight*active
    const crouch=.06*hit+.026*boost
    const hipHeight=lerp(.865-bounce-crouch,.765,tuck)
    r.Hips.position.set(sway-.088*lean,lerp(hipHeight,.218,slide),-.024-.045*slide)
    r.Hips.quaternion.copy(rot(.03-.27*slide,.164*wave*active+.163*slide-.22*tuck,.26*roll))
    const pitch=(.251+.19*drive+.063*boost)*intensity
    r.Chest.quaternion.copy(rot(
      lerp(pitch+.034*weight+.34*hit+.16*tuck,-.88,slide),
      -.425*wave*active-.263*slide+.54*tuck,
      .83*roll-.07*wave*active+.24*tuck-.075*slide
    ))
    r.Head.quaternion.copy(rot(lerp(-pitch*.83-.21*hit-.164*tuck,.79,slide),
      .203*wave*active-.27*tuck-.133*lean,-.37*roll-.1*tuck))
    for(const s of [1,-1]){
      const left=s>0,side=left?'L':'R',osc=s*wave
      const phase=beat+(left?0:.5)
      const [ankle,z,pitch]=stride(phase-Math.floor(phase))
      // Hurdler's leap: one knee is driven toward the chest while the
      // opposing leg sweeps behind. In the slide, one heel leads the other.
      let footX=s*(.151+.036*osc)-.045*lean
      let footY=.139+(ankle-.139)*intensity
      let footZ=z*intensity
      let shoePitch=pitch*intensity
      footX=lerp(footX,left?.237:-.315,tuck)
      footY=lerp(footY,left?.641:.59,tuck)
      footZ=lerp(footZ,left?.332:-.472,tuck)
      shoePitch=lerp(shoePitch,left?.27:1.12,tuck)
      footX=lerp(footX,left?.201:-.249,slide)
      footY=lerp(footY,left?.179:.165,slide)
      footZ=lerp(footZ,left?.73:.402,slide)
      shoePitch=lerp(shoePitch,left?-1.08:-.5,slide)
      leg(r,side,footX,footY,footZ,s*(.096+.314*slide+.266*tuck),shoePitch,s*(.098+.15*slide+.17*tuck),s*.023*osc)
      let shoulder=.14-1.061*osc*intensity-.19*hit
      let spread=s*(.29+.107*cos(theta)+.16*Math.abs(lean)+.37*hit)
      let bend=-1.20-.356*osc
      shoulder=lerp(shoulder,left?1.225:-1.51,tuck)
      spread=lerp(spread,left?.84:-.71,tuck)
      bend=lerp(bend,left?-.51:-.89,tuck)
      shoulder=lerp(shoulder,left?.62:1.08,slide)
      spread=lerp(spread,left?.625:-.703,slide)
      bend=lerp(bend,left?-.55:-.26,slide)
      arm(r,side,shoulder,-s*(.31-.13*tuck),spread,bend,.12*s,-s*(.138+.17*tuck))
    }
  }
  skatePose(theta,lean,tuck,lower,hit,boost,preview){
    const r=this.rig
    const bob=cos(theta-.51),sway=sin(theta*.5-.2)
    const fold=max(lower,(.61+.136*bob)*boost)
    const hips=lerp(.785-.036*bob-.076*hit,.47,fold)
    const crouch=lerp(hips,.657,tuck)
    r.Hips.position.set(.029+.052*fold+.034*sway,crouch,-.151+.072*lean-.072*fold)
    r.Hips.quaternion.copy(rot(.098+.11*fold,.166+.065*sway,.03-.12*fold-.12*tuck))
    r.Chest.quaternion.copy(rot(.196+.285*fold+.079*bob+.164*hit+.173*lean,
      .535+.093*sway+.132*fold-.35*tuck,
      -.094-.15*fold+.165*tuck-.085*sway))
    r.Head.quaternion.copy(rot(-.121-.129*fold-.14*lean-.041*bob,
      (preview?.192:.785)-.125*lean+.14*tuck,.062+.085*fold))
    for(const s of [1,-1]){
      const left=s===1,side=left?'L':'R'
      leg(r,side,
        s*(.289+.093*tuck),
        .138+(left?.149:.098)*tuck,
        (left?-.053:-.075)+tuck*(left?.148:.054),
        left?.68:-.33,
        tuck*(left?-.21:.182),left?.546:-.126,
        -.026*s*tuck
      )
      let spread=s*(.726+.12*sway+.24*s*lean+.204*Math.abs(lean))
      let pitch=left?-.068-.182*bob:.226-.151*sway
      let bend=left?-.605-.118*bob:-.331+.173*sway
      spread=lerp(spread,s*.31,fold)
      pitch=lerp(pitch,left?-.523:.955,fold)
      bend=lerp(bend,left?-1.282:-.342,fold)
      arm(r,side,
        lerp(pitch,left?-.524:.304,tuck),
        left?-.192:.25,
        lerp(spread,s*(1.53+.286*s),tuck)+.37*hit*s,
        lerp(bend,-.324,tuck),-.083*s,.094*s
      )
    }
  }
}
