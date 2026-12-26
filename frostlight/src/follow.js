import {V,pi,abs,sin,cos,min,max,clamp,exp,gap,hypot} from './shared.js'

// Shoulder, profile, reverse. The camera orbits the rig independently of the
// direction of travel. Keep the horizon level so the actual lean is readable.
const angles=[0,.14,1.84,pi,pi-.17]
export const canFollow=p=>!p.done&&(!p.run||p.run.g.id<=3)
export function lens(p,mode){
  if(!canFollow(p))return
  if(mode){
    p.first=false
    if(p.run)p.run.pov=false
  }
  p.lens=mode
  p.orbit=0
  p.elevation=0
  p.zoom=1
  p.tracking=null
}
export function zoomLens(p,scroll){
  if(!canFollow(p))return
  if(!p.lens){if(scroll>0)return;lens(p,1)}
  p.zoom=clamp(p.zoom*Math.exp(scroll*.001),.76,1.62)
}
const eye=V(),probe=V(),delta=V()
function freeDistance(land,from,dir,distance){
  const n=Math.ceil(distance/.13)
  for(let i=1;i<=n;i++){
    probe.copy(from).addScaledVector(dir,distance*i/n)
    const x=probe.x,z=probe.z
    land.collide(probe,.145)
    if(abs(probe.x-x)+abs(probe.z-z)>.001)return max(0,(i-1)*distance/n)
  }
  return distance
}
export function follow(p,dt,land,players){
  const id=p.run?.g.id??-1,cam=p.camera
  if(!p.lens||!canFollow(p)||p.first||p.run?.pov)return
  const root=p.person.root,skate=id===3,ski=id===2,seated=id===0||id===1
  // A rotating tube should not spin its passenger's camera.
  const heading=id===1?Math.atan2(p.state.camera.x-p.state.target.x,p.state.camera.z-p.state.target.z):root.rotation.y
  const sign=(p.i<2?-1:1)*(id===1||ski?-1:1)
  const portrait=p.lens===4
  const offset=skate?[0,.19,1.43,2.71,pi-.16][p.lens]:angles[p.lens]*sign
  const desired=heading+offset+p.orbit
  const h=seated?.34:ski?.67:skate?.84:.955
  const reaction=p.reaction,phase=reaction?.fall?reaction.age/reaction.duration:0
  const low=clamp(phase/.21)*clamp((1-phase)/.26)
  const head=p.person.bones[1].position
  eye.copy(root.position);eye.y+=h
  if(portrait||low>0){
    probe.copy(head).applyQuaternion(root.quaternion).add(root.position)
    if(portrait)probe.y-=.037
    eye.lerp(probe,portrait?1:.55*low)
  }
  const alpha=1-exp(-dt*(portrait?9:skate?5:ski?6.6:9.8))
  const vert=clamp(p.elevation+(portrait?.012:seated?.21:skate?.135:.09)+(ski||seated?-root.rotation.x*cos(desired-heading):0)+low*(portrait?.52:.255),-.2,.88)
  const distance=(portrait?1.25+low*.61:seated?3.05:(ski?3.42:3.64)+low*.31)*p.zoom*max(1,.9/cam.aspect)
  let state=p.tracking
  if(!state||state.id!==id)state=p.tracking={id,yaw:desired,distance,pitch:vert,lift:0,framing:0,eye:eye.clone()}
  if(portrait){
    if(state.eye.distanceToSquared(eye)>2.25)state.eye.copy(eye)
    state.eye.lerp(eye,1-exp(-dt*28));eye.copy(state.eye)
  }
  state.yaw+=gap(desired,state.yaw)*alpha
  state.pitch+=(vert-state.pitch)*alpha
  const sx=sin(state.yaw),sz=cos(state.yaw)
  // Elevate over a nearby head if another rider crosses the tracking line.
  let lift=0,sum=0,total=1
  for(const q of (p.net?p.peers:players)){
    if(q===p)continue
    const b=q.person.root.position,dx=b.x-eye.x,dz=b.z-eye.z
    const along=dx*sx+dz*sz,across=abs(dx*sz-dz*sx)
    if(p.lens===3&&id===-1&&!q.run&&(q.game??-1)<0){
      const influence=clamp((3.3-across)*1.1)*clamp((1.7-abs(along))*.93)
      sum+=(dx*sz-dz*sx)*influence
      total+=influence
    }
    if(along<.37||along>distance+.4||across>.9||abs(b.y-root.position.y)>1.6)continue
    const top=b.y+(q.mode==='ski'?1.58:q.mode==='tube'?1.14:1.96)
    const needed=Math.atan2(top-eye.y,along)-state.pitch
    lift=max(lift,clamp(needed,0,.55)*clamp((.9-across)*2.1)*clamp((distance+.4-along)*1.8))
  }
  // Frame a walking group from the front, without losing the selected player.
  state.framing+=(clamp(sum/total,-.56,.56)-state.framing)*(1-exp(-dt*5))
  eye.x+=sz*state.framing;eye.z-=sx*state.framing
  if(skate){
    const x=(eye.x-43)/22.45,z=(eye.z-31)/14.45
    const a=(sx/22.45)**2+(sz/14.45)**2,b=x*sx/22.45+z*sz/14.45
    const rim=(Math.sqrt(max(0,b*b+a*(1-x*x-z*z)))-b)/a
    lift=max(lift,clamp(1.33/max(.8,rim)-state.pitch,0,1.03)*clamp((distance+1.4-rim)*.5))
  }
  if(ski||seated){
    const track=land.tracks[id]
    const s=(p.state.progress||0)*track.length
    const edge=track.half-Math.abs(eye.x-track.at(s).x)
    const lateral=Math.abs(sx-sz*Math.tan(track.heading(s)))
    const rail=edge/max(.001,lateral)
    lift=max(lift,clamp((1.36-h+.27)/max(.71,rail)+.08-state.pitch,0,.94)*clamp((distance+1.24-rail)*.73))
  }
  state.lift+=(lift-state.lift)*(1-exp(-dt*(lift>state.lift?11:4.3)))
  const pitch=min(1.18,state.pitch+state.lift)
  delta.set(sx*cos(pitch),sin(pitch),sz*cos(pitch))
  let limit=distance
  if(id===-1){
    limit=freeDistance(land,eye,delta,distance)
    const nearLimit=min(distance,1.65)
    if(limit<nearLimit){
      // Probe upward instead of pushing through a building behind the subject.
      for(let a=pitch+.16;a<1.54;a+=.16){
        delta.set(sx*cos(a),sin(a),sz*cos(a))
        limit=freeDistance(land,eye,delta,distance)
        if(limit>=nearLimit)break
      }
    }
  }
  state.distance=min(limit,state.distance+(limit-state.distance)*(1-exp(-dt*10)))
  cam.position.copy(eye).addScaledVector(delta,state.distance)
  cam.position.y=max(cam.position.y,id===-1||skate?.29:root.position.y-.52)
  cam.lookAt(eye)
  cam.fov=clamp(42.5*distance/max(.55,state.distance),42.5,88)
  cam.updateProjectionMatrix()
}

// Cull a passer-by only in the camera they are blocking. No change to
// collision participation, and no hiding the same visitor in another pane.
export function clearSight(p,land){
  if(!p.lens||p.run||p.first)return
  const camera=p.camera.position,target=p.person.root.position
  const dx=target.x-camera.x,dz=target.z-camera.z,d=Math.hypot(dx,dz)
  if(d<.4)return
  const restore=[]
  for(const {npc,shade} of land.crowd){
    if(!npc.root.visible)continue
    const pos=npc.root.position,x=pos.x-camera.x,z=pos.z-camera.z
    const along=(x*dx+z*dz)/d
    if(along<-.51||along>d-.49||abs(x*dz-z*dx)>d*(.76-.38*along/d))continue
    if(camera.y+(.95+target.y-camera.y)*along/d>pos.y+2.23*npc.root.scale.y)continue
    restore.push(npc.root)
    if(shade.visible)restore.push(shade)
    npc.root.visible=shade.visible=false
  }
  return restore
}
