// Face channels use the same clock as the action. All displacements are
// rest-relative in the shared Blender rig. Seeking a replay needs no history.
import {Euler,Vector3} from 'three'
import {clamp01,smooth} from './motions.js'

const top=new Euler(0,0,0,'YXZ'),eye=new Vector3()
const archHeights=[1,.82,1.04,.84,.85,.79,1.06,.94]
const heights=[1,.94,1.03,.86,.91,.875,1.08,1.04]
const {sin,cos,abs,atan2,min,max}=Math
const limit=(x,k)=>max(-k,min(k,x))
const pulse=(t,start,peak,end)=>smooth(start,peak,t)*(1-smooth(peak,end,t))
function spontaneous(t,id){
  // A short closing stroke, a brief hold and a slower recovery.
  const q=(t+id*.621)%(7.47+id*.06)
  const close=at=>smooth(at-.079,at-.011,q)*(1-smooth(at+.013,at+.131,q))
  return max(close(2.63),close(6.78),id%3===2?.76*close(3.05):0)
}

function mouth(b,h,smile,open,sad,focus){
  // The lip edges have weights that vary quadratically from centre to corner.
  // The jaw opens the middle, while the corners stay free to rise or fall.
  const delta=(.027*open-.016)*h
  const rise=.34*delta
  const curve=.012*smile-.0108*sad-.0013*focus
  b.Mouth.position.set(0,.052+rise+.001*smile-.0006*sad,.126+.0006*smile)
  b.Mouth.scale.set(.87+.162*smile+.053*open-.105*sad-.052*focus,1,1)
  b.Jaw.position.set(0,-delta,-.065*delta)
  b.LipCorners.position.set(0,curve-.009*h-rise,.001*(1-smile)-.0045*sad)
  // The tooth row and tongue are tucked inside the lips when closed.
  b.Enamel.position.z=-.071*(1-smooth(.061,.237,open))
}

export function express(b,head,torso,spineBase,id,t,action,p,look,focus,face,move){
  const idle=action==='idle',hold=action==='hold'
  const cheer=action==='cheer'||action==='five'
  const casual=idle||hold
  const cycle=t+id*.79
  const laugh=cheer?.5+.5*sin(t*11+id*.42):0
  const sad=clamp01(face?.sad??0)
  const comfort=clamp01(face?.concern??0)
  const smile=clamp01(face?.smile??(face?.25*(1-sad):cheer?.98:casual?.82+.058*sin(cycle*2.7):.24*(1-focus)))
  const open=clamp01(face?.open??(face?.25*smile:cheer?.49+.43*laugh:casual?.49+.051*sin(cycle*2.4):.045*(1-focus)))
  const squint=clamp01(face?.squint??(face?.1*smile:cheer?.36+.31*laugh:.22*focus))
  const blink=max(clamp01(face?.blink??0),spontaneous(t,id)*(1-focus)*(face?.blink!=null?0:1))
  const rest=casual?.009*sin(3.72*cycle):0
  top.setFromQuaternion(head,'YXZ')
  let yaw=top.y,up=-top.x,tilt=top.z
  let aimX=0,aimY=.112*look
  if(face){
    if(Number.isFinite(face.yaw)){
      const turn=limit(face.yaw,1.32)
      yaw=limit(.781*turn,.968)
      aimX=turn-yaw
    }
    if(Number.isFinite(face.pitch)){
      const lift=limit(face.pitch,.94)
      up=.715*lift
      aimY=lift-up
    }
    if(Number.isFinite(face.tilt))tilt=limit(face.tilt,.446)
  }else if(focus>0&&move?.offset){
    // The hand target is a ball centre in the athlete's local frame. Look
    // there during the approach to contact, then release to the flight cue.
    const follow=pulse(p,move.contact-.29,move.contact-.025,move.contact+.15)
    eye.copy(b.Head.position).applyQuaternion(torso).add(spineBase)
    const x=move.offset[0]-eye.x,y=move.offset[1]-eye.y-.108,z=move.offset[2]-eye.z
    const dx=limit(atan2(x,max(.131,z))-yaw,.78)*follow
    const dy=limit(atan2(y,max(.178,Math.hypot(x,z)))-up,.652)*follow
    yaw+=dx*.465
    up+=dy*.407
    aimX+=dx*.535
    aimY+=dy*.593
  }else if(casual){
    const glance=pulse(cycle%5.11,1.16,1.37,1.98)-pulse(cycle%5.11,3.58,3.85,4.41)
    yaw+=.054*glance
    aimX=.147*glance-.51*yaw
    aimY=rest-.016
    up+=rest
  }else if(cheer){
    up+=.066+.049*laugh
    tilt+=.051*sin(6*t+id)
  }
  up+=.014*smile*sin(t*5.8+id)*open
  head.setFromEuler(top.set(-up,yaw,tilt,'YXZ'))
  if(!b.GazeL)return head

  // Gaze travel is tangent to each curved eye. Rotate into the tilted
  // head frame so a downward look remains vertical even with a cocked head.
  const dx=limit(.034*(aimX*cos(tilt)+aimY*sin(tilt)),.0092)
  const dy=limit(.023*(aimY*cos(tilt)-aimX*sin(tilt)),.00495)
  const aperture=max(.018,(1-.32*squint-.096*focus-.092*sad)*(1-blink))
  const closure=1-aperture
  const curve=.0116*smile-.0033*sad-.0024
  b.Eyes.scale.set(1,aperture,1)
  b.Eyes.position.set(0,.117+closure*(.0004+curve*.62),.117-.019*smooth(.815,1,blink))
  b.Lid.position.set(0,.117-closure*(.0214*(archHeights[id]??1)-curve),.117+.0012*closure)
  b.Brow.position.set(0,.11+.003*open-.0037*focus+.0013*comfort-.0047*sad,.096)
  b.Brow.scale.set(1,1,1)
  for(const s of [-1,1]){
    const gaze=s>0?b.GazeL:b.GazeR
    const brow=s>0?b.ArcL:b.ArcR
    const inward=-s*focus*.0009
    const moveX=dx+inward
    gaze.position.set(s*.049+moveX,-.001+dy,.003-s*.448*moveX-4.43*moveX*moveX)
    gaze.rotation.set(0,moveX*10.4,0)
    const dilation=1-.113*focus-.058*comfort+.032*open
    gaze.scale.set(dilation,dilation-.078*abs(dy/.005),1)
    const asym=.00085*sin(t*2.42+id+s)+s*.002*comfort
    brow.position.set(.051*s,.046+asym-.0017*blink,.0205)
    brow.rotation.z=s*(.209*focus-.363*sad-.25*comfort+.068*smile+.043*asym/.003)
  }
  mouth(b,heights[id]??1,smile,open,sad,focus)
  return head
}
