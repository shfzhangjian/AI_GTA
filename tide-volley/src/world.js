import {portraitPass} from './focus.js'
import {createHighFive,fiveView} from './highfive.js'
import {createSand} from './sand.js'
import {createDuel} from './duel.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import data from '../assets/athlete.glb'
import {createIsland} from './island.js'
import {createAthlete,pose,dress} from './athlete.js'
import {birds,court,volleyball,softShadow,effects,groundMark} from './court.js'
import {moves,serving,attacking,blocking,diving,digging,sampleAction,sampleBall,smooth} from './motions.js'
import {createSignatures} from './signatures.js'
import {createLineup} from './lineup.js'
import {isSpecial,heroes,rescueMove} from './roster.js'
import {direct,clearView} from './director.js'
import {clamp,mix,held,playback,teamShot} from './match.js'

const v=(...a)=>new T.Vector3(...a),pi=Math.PI
const sunColors=[
 [0xfff8ec,0xffdfc5,1.45,0xfff4dd,2.0,0xc0f4ff,24,115],
 [0xeedcff,0xffc4b3,1.25,0xffae6f,2.3,0xffb293,22,108],
 [0xf2fcff,0xffe5cc,1.5,0xfff6ee,2.0,0xd5f2ff,26,125]
]
export async function createWorld(options){
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('#game'),antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.052,280)
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight()
 scene.add(hemi,sun,sun.target)
 sun.position.set(-8,14,6);sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:15,bottom:-15,near:.6,far:45})
 sun.shadow.normalBias=.016;sun.shadow.bias=-.00025;sun.shadow.radius=2
 const rim=new T.DirectionalLight(0xdff8ff,.7);rim.position.set(3,4,-6);scene.add(rim)
 const model=(await new GLTFLoader().parseAsync(data.buffer,'')).scene
 const island=createIsland(scene)
 const gulls=birds(scene),net=court(scene),ball=volleyball(scene),ballShade=softShadow(scene,.55)
 const players=[options.style,6,4,5].map(s=>{
  const g=createAthlete(model,s);scene.add(g)
  return {g,shade:softShadow(scene,1.06),foot:0,lift:0}
 })
 const fill=new T.PointLight(0xfff5ed,0,4,1.4)
 scene.add(fill)
 const crowd=[[6,-4,2],[6.15,-3.21,3],[-6,2.78,1],[-6.2,1.9,5],[-5.96,-5.64,3],[6.3,3.5,1]].map(([x,z,k],i)=>{
  const g=createAthlete(model,k)
  g.scale.setScalar(.899+(i%3)*.05)
  g.rotation.y=-Math.sign(x)*pi/2+Math.sin(i)*.33
  g.position.set(x,0,z);scene.add(g)
  const shadow=softShadow(scene,.87);shadow(x,0,z);g.userData.shade=visible=>shadow(x,0,z,visible)
  g.traverse(n=>{if(n.isMesh)n.castShadow=false})
  return g
 })
 const lineup=createLineup(model,renderer,players,options)
 lineup.kit(options.style)
 let lastHero=options.hero,focusId=options.hero,twist=0
 function kit(style,hero=options.hero,ids,wardrobe){focusId=hero;lineup.kit(style,hero,ids,wardrobe)}
 const highFive=createHighFive(scene)
 const duel=createDuel(scene),sand=createSand(scene),actors=players.map(o=>o.g)
 const surge=createSignatures(scene),fx=effects(scene),feet=groundMark(scene,0x008dfd),target=groundMark(scene,0xff9e0b),aim=groundMark(scene,0xff5d29)
 let a=1,t=0,shaking=0,phase=0,was='none',lastAngle=-1,prevTime=0,netTime=-5
 const portrait=portraitPass(renderer,scene,actors)
 const pos=v(),look=v(),to=v()
 function resize(){
  renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,Math.sqrt(2750000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false);camera.aspect=a=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 function theme(index){
  island.setTheme(index)
  const [sky,ground,p,c,intensity,fog,n,f]=sunColors[index]
  hemi.color.set(sky);hemi.groundColor.set(ground);hemi.intensity=p
  sun.color.set(c);sun.intensity=intensity
  scene.fog=new T.Fog(fog,n,f)
 }
 function project(p){
  const q=v(p.x,p.y,p.z).project(camera)
  return {x:(q.x+1)*innerWidth/2,y:(1-q.y)*innerHeight/2}
 }
 function put(i,p){
  const {g,shade}=players[i]
  // In and out of locomotion, blend the previous pose for a few frames.
  // Never filter the contact or follow-through. The same data is replayed.
  if(p.from&&p.transition<1){
   pose(g,p.from)
   const old=[]
   g.traverse(n=>{if(n.isBone)old.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()])})
   pose(g,p)
   const k=1-p.transition
   for(const [n,pos,q,s] of old){
    n.position.lerp(pos,k);n.quaternion.slerp(q,k);n.scale.lerp(s,k)
   }
  }else pose(g,p)
  g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;shade(p.x,p.y,p.z)
 }
 function study(S){
  const {action,phase,angle}=S,move=moves[action],p=sampleAction(action,phase)
  const d=(phase-move.contact)*move.length
  const owner=heroes.findIndex(h=>h.skill===action)
  const id=owner<0?options.hero:owner
  if(id!==focusId)kit(id===options.hero?options.style:heroes[id].kit,id)
  const low=diving(action),smash=attacking(action),wide=innerWidth>=760&&innerWidth>innerHeight&&innerHeight>=520
  const center=low?.99:move.height?1.5:1.14
  const z=6.18
  p.z+=z
  if(action==='five'){p.x=-.47;p.yaw=pi*.5}
  put(0,p)
  players.slice(1).forEach(o=>o.shade(0,0,0,false))
  if(action==='five')put(1,{...p,x:.47,yaw:-pi*.5})
  // An off-axis projection keeps vertical lines stable when orbiting.
  const size=low?3.65:move.height?4.76:3.94
  const span=Math.max(size*(wide?1:1.12),(low?(a<.8?3.35:4.6):2.5)/a)
  const radius=Math.min(5.7,span/(2*Math.tan(23*pi/180)))
  pos.set(Math.sin(angle)*radius,center+(low?1.12:.44),z+Math.cos(angle)*radius)
  look.set(0,center,z)
  camera.setViewOffset(innerWidth,innerHeight,wide?-.13*innerWidth:0,(wide?.105:innerHeight<700?.095:.06)*innerHeight,innerWidth,innerHeight)
  fill.position.set(pos.x*.46,2.04,z+(pos.z-z)*.46)
  ball.visible=!!move.offset
  const b=ball.position
  if(move.offset){
   const o=sampleBall(action,phase)
   b.set(o.x,o.y,z+o.z)
   ball.visible=b.y>=.108&&Math.abs(b.z-z)<5.9&&b.distanceTo(pos)>1.7
   ball.scale.setScalar(.108);ball.rotation.set(p.time*7,.21,-p.time*2)
  }
  ballShade(b.x,b.y,b.z,ball.visible)
  return {fov:Math.atan(span/(2*radius))*360/pi,t:p.time,ball:b,hitter:p,action,anchor:move.offset&&{x:move.offset[0],y:move.offset[1]+move.height,z:z+move.offset[2]},powerTime:isSpecial(action)?d:Infinity}
 }
 function frame(dt,mode,m,reel,showcase,studio){
  t+=dt
  const studying=mode==='studio'
  let skill
  if(!studying&&camera.view?.enabled)camera.clearViewOffset()
  ball.visible=true
  const roster=mode==='roster'
  const menu=mode==='home'||roster,replay=mode==='replay',playing=mode==='game',mobile=a<.8
  const now=replay?reel.frame:m,wait=m.state==='wait',p=now.p[0],b=now.ball
  let fov=48,snap=mode!==was,follow=6
  island.update(t);gulls(t)
  crowd.forEach((g,i)=>{
   g.visible=!studying;g.userData.shade(!studying);if(studying)return
   const cheer=playing&&m.state==='point'||(t+i*3)%11<1.74
   pose(g,{time:t+i*1.414,action:cheer?'cheer':'idle',look:.034})
  })
  feet.visible=playing&&m.state!=='point'
  target.visible=!!(playing&&m.input)
  aim.visible=!!(playing&&(wait&&m.server===0||attacking(m.input?.action)))
  fx.group.visible=!menu&&!studying
  fill.intensity=menu?2.36:studying?1.54:0
  for(const actor of players)actor.g.visible=!menu&&!studying||actor===players[0]||actor===players[1]&&(roster||studying&&studio.action==='five')||showcase==='place'
  if(studying){
   skill=study(studio);snap=true;fov=skill.fov
   if(studio.action==='five')skill.celebration={at:moves.five.contact*moves.five.length,x:0,z:6.18,ux:1,uz:0,colors:['#24c9f9','#ff647b']}
  }else if(menu){
   const dressUp=showcase==='dress',place=showcase==='place'
   fov=mobile?54:46
   const depth=roster?(mobile?4.13:a<1.13?4.05:3.32):dressUp?(mobile?3.13:2.89):place?(mobile?4.1:3.83):(mobile?2.76:focusId===1?2.26:2.12)
   const cy=roster?(mobile?1.91:1.39):dressUp?1.54:place?2.62:mobile?1.53:1.43
   const angle=roster?(mobile?.315:.14):dressUp?(mobile?.343:.204):place?(mobile?.52:.272):mobile?.113:.12
   const cx=1.5+.14*Math.sin(.32*t),cz=10.7
   pos.set(cx,cy,cz);look.set(cx-2.35,cy-10*angle,cz-10)
   const xFactor=roster?(mobile?0:.481):mobile?.02:(a<1.2?.509:.43)
   const xShift=depth*Math.tan(fov*pi/360)*xFactor*a
   const actor={x:cx-.229*depth+.974*xShift,y:0,z:cz-.974*depth-.229*xShift,
    yaw:-.23-Math.atan(xShift/depth)-.066+.055*Math.cos(.82*t),time:t,action:'hold',look:.01}
   if(roster){
    const spread=mobile?Math.min(.425,.89*a):a<1.2?.426:.528
    actor.x-=.974*spread;actor.z+=.229*spread
    actor.yaw+=twist+.168
    const glance=k=>smooth(2.16+k,2.78+k,t%6.8)*(1-smooth(3.53+k,4.31+k,t%6.8))
    actor.yaw+=.34*glance(0)
    actor.face={yaw:1.22*glance(0),smile:.77+.2*glance(.43),tilt:-.084*glance(0)}
    put(1,{face:{yaw:-1.14*glance(.24),smile:.71+.27*glance(.41),tilt:.07*glance(.21)},x:actor.x+spread*1.948-.038,z:actor.z-spread*.458-.147,y:0,yaw:actor.yaw-.235-.34*glance(0)-.33*glance(.24),time:t+.81,action:'idle',look:.015})
    if(focusId!==lastHero){frame.spin=.42;lastHero=focusId}
    frame.spin=(frame.spin||0)*Math.exp(-dt*9)
    actor.yaw+=frame.spin
   }
   fill.position.set(actor.x-.8,actor.y+2.15,actor.z+1.49)
   put(0,actor)
   if(!roster)put(1,{x:-2.36,y:0,z:3.4,yaw:pi+.2,time:t,action:'ready'})
   put(2,{x:-1.92,y:0,z:-4.6,yaw:.2,time:t+1.43,action:'ready'})
   put(3,{x:.31,y:0,z:-3.6,yaw:-.15,time:t+.15,action:'idle'})
   players.slice(1).forEach(actor=>{if(!actor.g.visible)actor.shade(0,0,0,false)})
   const h=held(actor);ball.position.copy(h);ball.rotation.set(-.18*t,-.29,.29*t)
   ball.scale.setScalar(.121);ballShade(h.x,h.y,h.z)
  }else{
   if(replay){
    const angle=reel.angle,hit=reel.highlight,q=clamp((now.t-reel.start)/(reel.end-reel.start),0,1)
    const root=now.p[hit.i],near=Math.exp(-Math.pow((now.t-hit.t)/.79,2))
    const s=hit.i<2?1:-1
    snap||=lastAngle!==angle||Math.abs(prevTime-now.t)>.14
    lastAngle=angle;prevTime=now.t
    if(angle===1){
     pos.set(5.12,3.3+q,-3+q*7);look.set(b.x*.71,1.3+b.y*.32,b.z*.77);fov=60
    }else if(angle===2){
     pos.set(1.1*Math.sin(q*2),6.75,-s*12.8);look.set(0,1.24,b.z*.53);fov=47
    }else{
     const dir=reel.direction
     pos.set(mix(dir*4.65,clamp(root.x+dir*(3.02+.51*Math.cos(q*4)),-5.12,5.12),near),mix(3.6,1.57,near),s*(5.7+root.z*s*.27-2.14*near))
     look.set(mix(b.x,root.x,near*.4),mix(1.1+b.y*.31,root.y+1.57+.16*(b.y-2.4),near),mix(b.z,root.z,near*.34))
     fov=57-near*5
    }
    follow=13
    if(mobile){pos.multiplyScalar(1.13);fov+=14}
   }else{
    phase=mix(phase,m.slow&&attacking(m.input?.action)?1:0,1-Math.exp(-dt*6.1))
    const plunge=diving(p.action)?Math.sin(Math.min(1,p.phase*1.7)*pi):0
    const serve=clamp((p.z-5.9)/2.52,0,1)
    const mobileZoom=clamp((1.21-a)*2.2,0,1.26)
    const drag=clamp((4.5-p.z)*.73,0,2.45)
    pos.set((mobile?.57:.28)*p.x+.18*b.x-phase*(mobile?.4:1.08),4.42+.35*serve-phase*.75+mobileZoom-.57*plunge,12.95+serve*2.32-drag+mobileZoom*.62-1.7*phase)
    look.set(.35*b.x+.13*p.x,1.16-.34*plunge+Math.max(0,b.y-3)*.26+.24*phase+.12*serve,-.3+.38*b.z+.96*phase)
    fov=48+clamp((1.14-a)*21,0,19)-phase*3
    follow=4.8
    if(wait)snap=true
   }
   now.p.forEach((p,i)=>put(i,p))
   const list=replay?reel.events:m.events
   const cue=replay?now.cue:m.specialCue
   const powerTime=cue?now.t-cue.at:Infinity
   const landed=replay?list.find(e=>e.kind==='sand'):null
   const landing=powerTime>=0&&powerTime<1.25&&!rescueMove(cue?.action)?(landed?{...landed.at,t:landed.t}:playing?m.landing:null):null
   const lead=cue?.i??(replay?reel.highlight.i:0)
   skill={t:now.t,action:cue?.action,ball:b,hitter:now.p[lead],lead,players:now.p,
    link:now.link,clash:now.clash,celebration:replay?reel.reaction:now.celebration,powerTime:powerTime<-.88?Infinity:powerTime,landing,anchor:cue?.anchor}
   ball.position.copy(b);ball.rotation.set(now.rot,.26*now.rot,now.rot*.19)
   const contact=Math.min(...list.map(e=>Math.abs(e.t-now.t)),replay?100:Math.abs(m.left))
   const mag=mix(.108,clamp(camera.position.distanceTo(ball.position)*.0084,.125,.176),clamp(contact/.122,0,1))
   ball.scale.setScalar(wait&&!replay?.117:mag)
   ballShade(b.x,b.y,b.z)
   feet.position.set(p.x,.022,p.z);feet.rotation.y=t*.63
   if(target.visible){const f=m.input;target.position.set(f.end.x,.031,f.end.z);target.scale.setScalar(.8+.32*Math.min(1,m.left));target.rotation.y=-3*t}
   if(aim.visible){
    const side=m.input?.aim??m.aim
    const style=m.input?.action,depth=m.input?.depth??m.depth
    const [x,z]=style==='eclipse'?[(side||-Math.sign(m.input.end.x)||1)*3.32,5.25+.96*depth]:style==='cut'?[(side||1)*3.31,2.03+.5*depth]:style==='pokey'?[(side||1)*1.73,1.68+.46*depth]:style==='roll'?[(side||1)*2.5,5.34+depth*1.95]:[side*3.1,5.7+depth*1.1]
    const shot=style==='tandem'?teamShot(m.combos[0],1,side,depth):style==='volt'?{x:(side||Math.sign(m.input.end.x)||1)*2.46,z:6.76}:style==='dusk'?{x:(side||-Math.sign(m.input.end.x)||1)*3.16,z:3.49+depth*.64}:{x,z}
    aim.position.set(shot.x,.034,-shot.z);aim.rotation.y=-1.5*t
   }
  }
  const alpha=snap?1:1-Math.exp(-dt*follow)
  if(snap){frame.base=pos.clone();frame.focus=look.clone();frame.fov=fov}
  frame.base.lerp(pos,alpha);frame.focus.lerp(look,alpha)
  frame.fov=mix(frame.fov,fov,alpha)
  camera.position.copy(frame.base);to.copy(frame.focus)
  const celebration=skill?.celebration
  const pairShot=celebration&&(replay||playing&&options.cinematic&&now.t>celebration.start)
  const special=pairShot?fiveView(camera.position,to,a,celebration,now.t,replay?reel.angle:0):!studying&&skill&&options.cinematic&&(!replay||reel.angle===0)
   ? direct(camera.position,to,frame.fov,skill,a,replay) : {fov:frame.fov,roll:0}
  if(pairShot){
   fill.intensity=1.78
   fill.position.copy(camera.position);fill.position.y+=.53
   ball.visible=false;ballShade(0,0,0,false)
   fx.group.visible=false
   skill.powerTime=Infinity;skill.link=null;skill.clash=null
  }
  if(!pairShot&&!menu&&!studying&&(!replay||reel.angle===0)){
   const lead=skill.lead
   clearView(camera.position,now.p[lead],now.p[lead^1])
  }
  shaking=Math.max(0,shaking-dt)
  camera.lookAt(to.x+Math.sin(t*93)*shaking*.35,to.y+Math.sin(t*67)*shaking*.42,to.z)
  camera.rotateZ(special.roll)
  camera.fov=special.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  highFive(skill?.t,celebration,camera)
  was=mode
  // Rebuild the short wake from recorded positions after a seek.
  if(replay&&skill.powerTime>0&&skill.powerTime<.79&&
     (frame.prev===undefined||now.t<frame.prev||now.t-frame.prev>.17)){
   const start=now.t-skill.powerTime
   for(let k=0;k/60<skill.powerTime;k++){
    const t=start+k/60
    if(skill.landing&&t>skill.landing.t)break
    surge.update({...skill,t,powerTime:k/60,ball:playback(reel.frames,t).ball,camera})
   }
  }
  if(skill){
   surge.update({...skill,camera})
   duel.update({...skill,camera})
   if(studying)sand.update(skill.t,[actors[0]],[skill.hitter],camera)
   else sand.update(skill.t,actors,now.p,camera)
  }
  if(!menu&&!studying){
   fx.tick(now.t,Math.max(0,now.t-(frame.prev??now.t)),replay?reel.frames:m.records,camera);frame.prev=now.t
   const g=net.geometry.attributes.position,elapsed=t-netTime
   if(elapsed<.86)for(let i=0;i<g.count;i++)g.setZ(i,Math.sin(elapsed*28)*Math.exp(-elapsed*6)*.22*(1-Math.abs(g.getX(i))/4.3))
   if(elapsed<.86)g.needsUpdate=true
  }
  if(pairShot&&special.blur)portrait(camera,special.blur)
  else renderer.render(scene,camera)
 }
 function effect(e){
  fx.fire(e)
  if((attacking(e.action)||blocking(e.action)||rescueMove(e.action))&&options.cinematic)
   shaking=e.duel?.27:e.action==='tandem'?.264:isSpecial(e.action)?.215:e.perfect?.16:.096
 }
 return {theme,frame,resize,project,renderer,effect,clear({keepSand=false}={}){fx.clear();surge.clear();if(!keepSand)sand.clear();duel.clear();frame.prev=undefined;shaking=0;phase=0},net:()=>netTime=t,kit,turn:(x=twist)=>twist=x,portrait:lineup.portrait}
}
