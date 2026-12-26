import {Vector3} from 'three'
import {clamp,mix} from './match.js'
import {smooth} from './motions.js'
import {rescueMove,shieldMove,curveMove} from './roster.js'
const v=(...args)=>new Vector3(...args)
const {sin,cos,exp}=Math
const eye=v(),center=v(),aim=v(),travel=v()
const lens={
 surge:[3.96,1.19,1.87,49,.066],
 aegis:[3.96,1.13,1.92,50,-.057],
 zephyr:[3.87,.65,.61,46,.052],
 eclipse:[4.06,1.57,1.78,50,-.09],
 volt:[3.88,.78,1.94,52,-.104],
 frost:[4.15,1.06,2.02,49,.091],
 bloom:[3.86,.53,.69,47,-.075],
 dusk:[4.26,1.33,1.88,49,.11]
}
// Orbit through the last step, push in to contact, decelerate the pan
// while the arm follows through, then follow the ball out into the court.
export function direct(camera,look,fov,skill,ratio,replay){
 let lens=solo(camera,look,fov,skill,ratio,replay)
 const {link,clash,ball:b,players,t}=skill
 const narrow=clamp(1.14-ratio,0,.78)
 function shift(weight,zoom,roll){
  camera.lerp(eye,weight);look.lerp(center,weight)
  lens={fov:mix(lens.fov,zoom+narrow*14,weight),roll:mix(lens.roll,roll*(replay?1:.76),weight)}
 }
 if(link){
  const s=link.attacker<2?1:-1
  const a=players[link.setter],p=players[link.attacker]
  const d=t-link.at,feed=t-link.start,u=smooth(-.11,link.at-link.start-.09,feed)
  const dir=link.to.x>0?1:-1,follow=smooth(.026,.37,d)
  const push=smooth(-.51,-.015,d)*(1-follow)
  const snap=d<0?0:sin(43*d)*exp(-13*d)
  const w=smooth(-.56,-.112,feed)*(1-smooth(.27,.84,d))
  center.set(mix(a.x,p.x,u),mix(1.48,1.92,u),mix(a.z,p.z,u))
  center.lerp(aim.copy(b),.26+.46*follow+.057*sin(u*Math.PI))
  eye.set(clamp(center.x-dir*(2.78-4.64*u+1.7*follow),-4.2,4.2),
   .88+1.31*sin(Math.PI*u)+.36*(1-u)+.27*snap+3.08*follow,
   s*(5.45+2.1*sin(u*Math.PI)-.92*push+narrow*2.35-.72*follow))
  // Each partnership has a particular arc to the ball. Maintain both
  // players in the frame during the set and track the hitting shoulder.
  const style=link.combo?.style??0
  const turn=[.32,-1,1,-.53,.64,-.8,1.18][style]
  const speed=smooth(-.58,.125,d)
  const sideArc=Math.sin(u*Math.PI)
  const zoom=smooth(-.24,-.016,d)*(1-smooth(.01,.135,d))
  const lift=[.36,.8,.63,1.84,-.26,1.31,1.06][style]
  eye.x=clamp(eye.x+turn*(sideArc+push*(1.9-1.63*speed)), -4.32,4.32)
  eye.y+=lift*sideArc+.22*push+.22*zoom+(style===3?.74*push:0)
  eye.z+=s*(.45*push+.95*sideArc+.5*(style===5?sideArc:0)-.31*zoom)
  center.y+=.21*push+.13*zoom
  center.lerp(aim.copy(b),.072*push)
  shift(w,50-4*push-3*zoom+9*snap+10*follow+6*sideArc,
    dir*(.079-.162*u+.082*follow+.065*snap)+turn*(.076*sideArc-.048*push))
 }
 if(clash){
  const d=t-clash.at,save=clash.type==='save',s=clash.defense<2?1:-1
  const pt=clash.point,p=players[clash.defense],q=players[clash.attack]
  const dir=pt.x>0?-1:1
  const glide=smooth(-.52,.18,d),out=smooth(.04,.385,d)
  const tremor=d<0?0:sin(d*53)*exp(-14*d)
  const push=smooth(-.32,-.038,d)*(1-out)
  const w=smooth(save?-.39:-.7,save?-.092:-.215,d)*(1-smooth(.265,.825,d))
  if(save){
   center.set(mix(p.x,pt.x,.24),.81-.23*glide,mix(p.z,pt.z,.24))
   eye.set(center.x+dir*(2.18-1.85*glide),.53+1.22*(1-glide)+2.17*out,
    center.z+s*(3.62+narrow*1.94-.52*push))
  }else{
   center.set(mix(q.x,pt.x,.66),2.01+.26*glide,0)
   eye.set(center.x+dir*(4.52-.99*push+.37*tremor+narrow*1.69),1.16+.78*(1-glide)+1.95*out,
    s*(-2.52+1.94*glide+2.2*out))
  }
  center.lerp(aim.copy(b),.22+.64*out)
  const accent=smooth(-.145,-.022,d)*(1-smooth(.019,.132,d))
  const force=clash.edge>0?-1:1
  eye.y+=.16*push+.115*tremor
  center.y+=save?.022:.123*push
  eye.z+=s*force*(save?.25:.42)*accent
  shift(w,51-6.7*push-3*accent+10*tremor+9*out,dir*(.107-.16*glide+.086*tremor+.04*accent*force))
 }
 return lens
}
function solo(camera,look,fov,skill,ratio,replay){
 const {action,ball,hitter:p,powerTime:t,anchor}=skill
 if(!lens[action]||t<-.86||t>1.06)return {fov,roll:0}
 const [radius,height,focusY,focal,bank]=lens[action]
 const dive=rescueMove(action),block=shieldMove(action),curve=curveMove(action)
 const inTime=dive?-.61:-.805
 const env=smooth(inTime,-.172,t)*(1-smooth(dive?.19:.11,dive?.88:.72,t))
 const arc=smooth(-.55,.245,t)
 const narrow=clamp(.98-ratio,0,.67)
 const shove=t<0?0:Math.sin(41*t)*Math.exp(-14*t)
 const reach=radius+.55*(1-arc)+.41*shove+narrow*2.1
 const s=skill.lead>=2?-1:1
 const direction=block?(p.x>1.15?-1:1):action==='volt'||action==='dusk'?1:-1
 let azimuth=direction*(block?1.42-.44*arc:curve?1.23-1.14*arc:.22+.76*arc)
 if(action==='volt')azimuth=.16+1.18*arc
 if(action==='frost')azimuth=direction*(.64+.89*arc)
 if(action==='dusk')azimuth=1.39-1.32*arc
 if(dive){
  const d=p.yaw+(sin(p.yaw)>0?-1:1)*(1.44+.38*arc)
  azimuth=Math.atan2(sin(d),Math.abs(cos(d))+.12)
 }
 center.set(p.x,focusY+.11*arc,p.z)
 if(dive){
  center.x+=sin(p.yaw)*.18
  center.z+=cos(p.yaw)*.18
  center.y+=.25*(1-arc)
 }
 if(block)center.z=.02
 if(anchor)center.lerp(aim.copy(anchor),dive?.12:.14)
 eye.set(center.x+sin(azimuth)*reach,height+(1-arc)*(dive?.66:1.23)+.09*shove,
         center.z+s*cos(azimuth)*reach)
 if(dive)eye.z=s*Math.max(.77,s*eye.z)
 aim.copy(ball)
 aim.y=clamp(aim.y,0,focusY+1.44)
 center.lerp(aim,(t<0?.15:mix(.15,dive?.52:.85,smooth(0,.29,t))))
 if(t>0){
  travel.copy(ball).sub(p);travel.y=0
  eye.addScaledVector(travel,(curve?.52:.28)*smooth(0,.3,t))
  eye.y+=(dive?.8:2.55)*smooth(.03,.42,t)
 }
 // Keep the side judge and posts out of the tracking path.
 eye.x=clamp(eye.x,-4.23,4.23)
 camera.lerp(eye,env);look.lerp(center,env)
 const settle=smooth(-.35,0,t)*(1-smooth(.01,.21,t))
 const zoom=focal+12*narrow-4*settle+shove*8.8+8*smooth(.06,.35,t)
 const roll=env*(bank*(.34-1.45*arc)+.041*shove)*(replay?1:.73)
 return {fov:mix(fov,zoom,env),roll}
}


// Lift the eye smoothly over a nearby teammate if a tracking path crosses
// their body. Check the segment towards the hero, not the entire court.
export function clearView(eye,subject,mate){
 const dx=subject.x-eye.x,dz=subject.z-eye.z
 const u=clamp(((mate.x-eye.x)*dx+(mate.z-eye.z)*dz)/Math.max(.001,dx*dx+dz*dz),0,.95)
 const r=Math.hypot(eye.x+u*dx-mate.x,eye.z+u*dz-mate.z)
 const w=(1-smooth(.41,1.56,r))*(1-smooth(.5,.88,u))
 const above=mate.y+2.49+u*.47
 if(eye.y<above)eye.y=mix(eye.y,above,w)
}
