import {profiles} from './profiles.js'
import * as T from 'three'
const V=T.Vector3,Q=T.Quaternion,down=new V(0,-1,0),axis=new V(-1,0,0)
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp, smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const pi=Math.PI

// All IK targets use player space, facing +Z. Right hand is at -X.
export function createRig(id,j){
 const bio=profiles[id],fox=id===0,bunny=id===1,bear=id===2,tall=id===3
 const facing=j?1:-1, root=new T.Group()
 root.name='ARM_'+['Ember','Milu','Bamboo','Astra'][id]
 root.rotation.y=j?0:pi
 const bones=[]
 function bone(parent,name,x=0,y=0,z=0){
   const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b
 }
 const pelvis=bone(root,'root',0,bio.waist+.037),spine=bone(pelvis,'spine_01'),chest=bone(spine,'spine_02',0,.322)
 const head=bone(chest,'neck',0,bio.neck),tail=bone(pelvis,'tail',0,.063,-.26)
 const ears=[-1,1].map(n=>bone(head,n<0?'R_ear':'L_ear',n*.299,.316))
 function chain(n,leg){
  const name=(n<0?'R_':'L_')+(leg?'leg_':'arm_'),len=leg?bio.leg:bio.arm
  const socket=leg?pelvis:bone(chest,(n<0?'R':'L')+'_clavicle',n*.13,.206)
  const upper=bone(socket,name+'upper',n*(leg?bio.hip:bio.shoulder-.13))
  const lower=bone(upper,name+'lower',0,-len)
  const end=bone(lower,(n<0?'R_':'L_')+(leg?'foot':'hand'),0,-len)
  const toe=leg?bone(end,(n<0?'R':'L')+'_toe',0,-.065,.12):null
  return {n,socket,upper,lower,end,toe,len}
 }
 const arms=[chain(-1,false),chain(1,false)],legs=[chain(-1,true),chain(1,true)]
 const grip=bone(arms[0].end,'racket_socket'),face=bone(grip,'strings',-.88)
 grip.scale.setScalar(bio.racket)
 root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 const rootInverse=new T.Matrix4(),unturn=root.quaternion.clone().invert()
 const local=b=>b.getWorldPosition(new V()).applyMatrix4(rootInverse)
 const rotation=b=>b.getWorldQuaternion(new Q()).premultiply(unturn)
 function orient(b,q){
  b.quaternion.copy(rotation(b.parent).invert().multiply(q))
  b.updateWorldMatrix(false,false)
 }
 // Two-link analytic IK. The pole fixes the bend plane, including at full reach.
 function solve(l,target,pole,orientEnd){
   const a=local(l.upper),u=target.clone().sub(a)
   const d=clamp(u.length(),.065,2*l.len-.0005)
   u.normalize()
   pole.addScaledVector(u,-pole.dot(u)).normalize()
   const bend=Math.sqrt(l.len*l.len-d*d*.25)
   const lead=u.clone().multiplyScalar(d*.5).addScaledVector(pole,bend)
   const follow=u.multiplyScalar(d*.5).addScaledVector(pole,-bend)
   orient(l.upper,new Q().setFromUnitVectors(down,lead.normalize()))
   orient(l.lower,new Q().setFromUnitVectors(down,follow.normalize()))
   orient(l.end,orientEnd)
 }
 const euler=(x,y,z)=>new Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 const vec=(x,y,z)=>new V(x,y,z)
 // Hermite tracks, in seconds relative to contact. The control points
 // straddling zero carry racket velocity straight through the ball.
 function track(t,keys){
   let i=0
   while(i<keys.length-2&&t>keys[i+1][0])i++
   const [t0,a]=keys[i],[t1,b]=keys[i+1],dt=t1-t0
   const [before,p]=keys[Math.max(0,i-1)],[after,q]=keys[Math.min(keys.length-1,i+2)]
   const u=clamp((t-t0)/dt,0,1)
   const out=a.clone().lerp(b,u*u*(3-2*u))
   if(i)out.addScaledVector(b.clone().sub(p),dt*u*(1-u)*(1-u)/(t1-before))
   if(i+2<keys.length)out.addScaledVector(q.clone().sub(a),dt*u*u*(u-1)/(after-t0))
   return out
 }
 function pose(p,b,time){
   const endTime=p.celebration??0
   const cheer=smooth(.19,.72,endTime)
   const flight=clamp((endTime-.25)/.54,0,1)
   const leap=4*flight*(1-flight)*(.34*bio.step)
   // Pivot while both feet are airborne, then land facing the camera.
   root.rotation.y=(j?0:pi)-2.64*smooth(0,1,flight)
   unturn.copy(root.quaternion).invert()
   root.position.set(p.x,0,p.z)
   root.updateWorldMatrix(true,false);rootInverse.copy(root.matrixWorld).invert()
   const a=p.stroke,phase=a?time-a.at:-1,serve=!!a?.serve
   const aimX=a?(a.relativeX??(a.x-p.x)*facing):-1,aimY=a?a.y:1
   const side=a?.side||-1,back=side>0
   const high=serve||aimY>2.08,volley=!high&&a?.volley
   const special=a?.kind==='super'
   const soft=a?.kind==='soft',lob=a?.kind==='lob'
   const muscle=clamp(((a?.effort??.55)-.55)/.45,0,1.18)
   const rescue=a?.unstable??0
   const block=soft||volley
   // Preserve the instant of contact across all swing types.
   const punch=muscle*(1-rescue*.45)
   const rhythm=bunny?1.14:bear?.84:tall?.93:1.04
   const swingSpeed=(soft?.77:1+.31*punch-.12*rescue)*rhythm
   const stretch=smooth(1.35,2.18,Math.abs(aimX))
   const start=serve?-.58:block&&!high?-.29:-.445
   const t=phase*(1+(swingSpeed-1)*(1-smooth(.055,.19,Math.abs(phase))))
   const peak=(l,c,r)=>smooth(l,c,t)*(1-smooth(c,r,t))
   const active=smooth(start,start+.18,t)*(1-smooth(.27,.615,t))
   const coil=peak(start,-.195,.018)
   const through=smooth(-.125,.12,t)*(1-smooth(.2,.575,t))
   const impact=peak(-.21,0,.24)
   const loading=peak(start,-.162,.038)*(soft?.44:1+.59*punch+.24*rescue)
   const low=1-smooth(.4,1.12,aimY)
   const dash=smooth(0,.09,p.dashAge)*(1-smooth(.165,.36,p.dashAge))
   const lunge=peak(-.255,.013,.36)*stretch
   const split=time-(p.splitAt??-10)
   const hop=Math.sin(pi*clamp(split/.148,0,1))
   const absorb=Math.sin(pi*clamp((split-.14)/.16,0,1))
   const run=p.run,dx=p.hx*facing,dz=p.hz*facing
   const gait=p.gait
   const heading=gait?.heading??Math.atan2(dx,Math.max(.32,dz))*run
   const stride=p.stride
   const scope=special?1:0
   const stance=run*(1-active*.73)
   const footLift=gait?gait.feet[1].lift-gait.feet[0].lift:Math.sin(stride)*.35*run
   const pump=clamp(footLift*3,-1,1)
   const spring=bunny?(.118+.095*scope)*peak(-.143,-.012,.219)*(1-stretch):0
   const jump=high?(.295+.067*punch-(soft?.038:0))*Math.sin(pi*clamp((t+.139)/.31,0,1)):0
   const land=high?peak(.107,.225,.47):0
   const brace=(p.waiting?1:0)
   const twist=side*(fox?1.11:bear?.72:bunny?.91:.88)*(soft?.32:volley?.52:lob?.76:1+.28*punch-.29*rescue)
   const hipTurn=twist*(.69*peak(start,-.236,-.021)-.59*peak(-.168,.072,.532))
   const shoulderTurn=twist*(1.31*coil-.97*through)
   const yaw=heading*(1-active*.82)+hipTurn+stance*pump*.15
   const upper=(bunny&&back&&!high?.31*impact:0)+heading*(1-active*.87)+shoulderTurn-stance*pump*.21
   const lean=clamp(dx*(.215*run+.22*dash)+side*(.52*lunge+.125*loading),-.67,.67)
   const swingLoad=side*(.161*loading+.095*impact-.093*through)
   const shift=(bunny&&back&&!high?.18*impact:0)+(bear?1.21:tall?.94:1)*swingLoad+side*(.084*punch*loading-.119*punch*through)+side*lunge*(.237+(p.longReach?.12:0)+dash*.22)
   const crouch=(bear?.11:fox?.044:tall?.062:.03)*(loading+scope*coil*.64)
   const ground=bio.waist-crouch+brace*.054+.016*Math.sin(time*4.1)-.112*loading-.11*low*impact-.093*land-.106*dash-.07*run+.09*bio.step*run*Math.cos(2*stride)-.092*lunge-.112*rescue*impact-.135*(lob?1:0)*coil+.087*punch*through
   const up=leap+jump+.11*bio.step*hop*(1-run)+(!high?spring:0)
   pelvis.position.set(shift+.048*pump,ground+up-.13*Math.sin(pi*clamp(endTime/.3,0,1))-.09*Math.sin(pi*clamp((endTime-.78)/.21,0,1))-.077*absorb+impact*.07*(high?1:0),.014+(.156+.108*punch)*through-.067*loading)
   pelvis.rotation.set(.038,yaw,-lean*.28,'YXZ')
   const pitch=(tall?.245:bear?.11:.17)+.13*run+.16*dash+.18*low*impact+(high?-.44*coil+.32*through:0)
   spine.rotation.set(pitch*.55,(upper-yaw)*.56,-lean*.4,'YXZ')
   chest.rotation.set(pitch*.45,(upper-yaw)*.44,-lean*.35+(high?.36*coil-.23*through:side*.103*coil),'YXZ')
   tail.rotation.set(.45+.19*Math.sin(stride*2)*run-.25*jump,.57*lean+.18*Math.sin(time*4)-.16*pump,.21*Math.sin(time*5))
   const gaze=clamp((b.x-p.x)*facing*.19+heading*.43,-.98,.98)
   orient(head,euler(mix(clamp((1.9-b.y)*.19,-.66,.31),-.27,cheer),mix(gaze+.16*shoulderTurn,0,cheer),-.26*lean))
   ears.forEach((ear,k)=>ear.rotation.x=-run*(.31+.15*Math.sin(stride*2+k*.45))-.19*dash+.055*Math.sin(time*5+k)+(bunny?-.42*loading+.26*through:0))
   for(let k=0;k<2;k++){
     const l=legs[k],n=l.n,ft=gait?.feet[k]
     const support=side===n
     const slide=side*lunge*(support?.47:.11)
     let x=ft?(ft.x-p.x)*facing:n*bio.width
     let z=ft?(ft.z-p.z)*facing:n*.14
     let lift=ft?.lift||0
     let roll=ft?.roll||0
     if(bunny&&!high){roll+=spring*1.64;lift+=spring*(n===side?.33:.66)}
     const kick=high&&k===0?peak(-.09,.167,.412):!high&&support?.44*punch*peak(-.048,.164,.37):0
     if(serve||p.waiting){
       x=mix(x,n*bio.width*.74,1-smooth(.28,.57,t))
       z=mix(z,n*.296,1-smooth(.28,.57,t))
     }
     x+=slide+.112*n*hop+(bear?.055*n*loading:0)
     z+=kick*(-.54)+through*(soft?.048:.19)+(!support?.18*punch*through:0)
     const ankle=vec(x,.133+lift+up+kick*.389,z)
     const pole=vec(.48*n+Math.sin(yaw),.05,Math.cos(yaw)+.24)
     solve(l,ankle,pole,euler(roll+.94*kick+.51*jump,(ft?.yaw??n*.24)+hipTurn*.49,.026*lean))
     l.toe.rotation.x=-.43*roll
   }
   // Strike position is calculated from the flight plane. Separate arcs
   // for the serve, the two ground strokes, and the compact net block.
   const shoulder=local(arms[0].upper),length=.88*grip.scale.x
   const faceZ=(a?.relativeZ??(a?(a.z-p.z)*facing:.9))-.167
   const hitCenter=vec(aimX,aimY,faceZ)
   const delta=hitCenter.clone().sub(shoulder)
   const angle=high?Math.atan2(delta.y,delta.x):Math.atan2(delta.y*.74,(aimX>-.49&&aimX<.1?1:side)*Math.max(.49,Math.abs(delta.x)))
   const hitAxis=vec(Math.cos(angle),Math.sin(angle),0)
   const hit=hitCenter.clone().addScaledVector(hitAxis,-length)
   const ready=vec(-.64+stance*.14-(bear?.105:0),bio.waist+.152+(tall?.194:0)+.18*pump,.635-.32*pump)
   const standby=vec(-.45,.85,.34).normalize()
   if(p.waiting||serve){ready.set(-.83,.96,.24);standby.set(-.91,.38,.03).normalize()}
   const wind=back?vec(.635,1.29,.48):vec(-.96,1.38,-.20)
   const load=back?vec(.79,.889,.33):vec(-.99,.895,-.26)
   const end=back?vec(-.74,1.61,.675):vec(.49,1.65,.69)
   wind.add(vec(side*.17,.245,back?-.08:-.25).multiplyScalar(punch))
   load.add(vec(side*.108,-.127,-.185).multiplyScalar(punch))
   end.add(vec(-side*.21,.278,-.126).multiplyScalar(punch))
   const delay=.124*punch
   let handKeys,shaftKeys
   if(high){
     handKeys=[[start,ready],[-.34,vec(-.98,1.32,-.17)],[-.23,vec(-.93,1.87+.13*punch,-.24-.21*punch)],[-.129,vec(-.76,1.89,-.43-.17*punch)],[-.062,vec(-.72,2.18,.047)],[0,hit],[.079,vec(-.31,1.69,1.05)],[.218,vec(.44+.26*punch,1.04-.19*punch,.7)],[.395,vec(.19,.92,.86)],[.62,vec(-.64,.995,.635)]]
     shaftKeys=[[start,standby],[-.35,vec(-.96,.19,-.38)],[-.239,vec(-.44,.88,-.28)],[-.122,vec(-.18,-.67,-.91)],[-.065,vec(-.15,.44,-1)],[0,hitAxis],[.08,vec(.33,.16,.94)],[.214,vec(.66,-.7,.29)],[.38,vec(.6,-.18,.89)],[.62,vec(-.45,.85,.34)]]
   }else if(soft){
     // Cushion the incoming ball with a short, open-faced push.
     handKeys=[[start,ready],[-.164,vec(side*.48,1.27,.66)],[-.079,hit.clone().add(vec(side*.067,.145,-.17))],[0,hit],[.117,hit.clone().add(vec(-side*.09,.024,.121))],[.265,vec(side*.38,1.06,.72)],[.465,ready]]
     shaftKeys=[[start,standby],[-.164,vec(side*.77,.62,.14)],[-.079,vec(side*.95,hitAxis.y+.23,-.14)],[0,hitAxis],[.129,vec(side*.89,.22,.32)],[.28,vec(side*.71,.53,.45)],[.465,standby]]
   }else if(lob){
     // Drop the head below the hand and lift through the ball.
     handKeys=[[start,ready],[-.258,vec(side*.67,.98,.45)],[-.125,vec(side*.71,.68,.44)],[-.055,hit.clone().add(vec(side*.09,-.237,-.153))],[0,hit],[.092,hit.clone().add(vec(-side*.09,.53,.19))],[.226,vec(side*.42,1.86,.86)],[.347,vec(side*.53,1.68,.72)],[.615,ready]]
     shaftKeys=[[start,standby],[-.268,vec(side,.17,-.1)],[-.125,vec(side,-.37,-.29)],[-.055,vec(side,hitAxis.y-.14,-.18)],[0,hitAxis],[.077,vec(side*.83,.49,.25)],[.23,vec(side*.08,1,.27)],[.39,vec(side*.28,.77,.58)],[.615,standby]]
   }else if(volley){
     handKeys=[[start,ready],[-.115,vec(side*.62,1.38,.53)],[0,hit],[.11,hit.clone().add(vec(-side*.14,.08,.19))],[.46,ready]]
     shaftKeys=[[start,standby],[-.115,vec(side*.71,.74,.06)],[0,hitAxis],[.14,vec(side*.9,.45,.3)],[.46,standby]]
   }else{
     handKeys=[[start,ready],[-.254,wind],[-.149,load],[-.069,vec(mix(hit.x,load.x,.51),Math.max(.56,hit.y-.17),hit.z-.465)],[0,hit],[.064,vec(hit.x-side*.28,hit.y+.26+delay,hit.z+.256)],[.184,end],[.31,end.clone().add(vec(0,-.102,-.093))],[.455,vec(-.13,1.23,.89)],[.615,ready]]
     shaftKeys=[[start,standby],[-.254,vec(side*.63,.81,-.25)],[-.149,vec(side*.65,.02,-.76)],[-.069,vec(side*.84,hitAxis.y-.16,-.55)],[0,hitAxis],[.064,vec(side*.642,.46+delay,.77)],[.184,vec(-side*.85,.57,.27)],[.31,vec(-side*.755,.55,-.33)],[.455,vec(-side*.31,.84,.61)],[.615,standby]]
   }
   // Shape each athlete's stroke away from the common contact constraint.
   const swingT=a?.readyOnly?Math.min(t,-.18):t
   let wrist=track(swingT,handKeys),shaft=track(swingT,shaftKeys).normalize()
   const prep=peak(start,-.178,0),release=peak(0,.185,.51)
   const accent=active*(.38+scope*.62)
   const amount=prep*accent,out=release*accent
   if(fox){
     wrist.add(vec(side*.195*amount,-.14*amount+.228*out,-.35*amount+.148*out))
     shaft.lerp(vec(side*.41,-.2,-.92),amount*.62).normalize()
   }else if(bunny){
     wrist.add(vec(side*.16*amount,.43*amount+.19*out,.16*amount))
     shaft.lerp(vec(side*.36,1,-.24),amount*.78).normalize()
     shaft.lerp(vec(-side,.16,.38),out*.77).normalize()
   }else if(bear){
     wrist.lerp(vec(side*.74,1.26,.66),amount*.93)
     shaft.lerp(vec(side,.44,.23),amount*.85).normalize()
     wrist.lerp(vec(side*.43,.78,.895),out*.91)
     shaft.lerp(vec(side,.06,.52),out*.87).normalize()
   }else{
     wrist.add(vec(side*.158*amount,high?.17*amount:-.255*amount,.22*amount))
     wrist.lerp(vec(side*.5,2.085,.76),out*.9)
     shaft.lerp(vec(.045,.95,.32),out).normalize()
   }
   if(!high&&!soft&&rescue>.001){
     const reach=peak(-.25,-.092,0)*rescue
     wrist.lerp(hit.clone().add(vec(-side*.19,.115,-.31)),reach)
     shaft.lerp(vec(side,-.31,-.16),reach).normalize()
     const braceOut=peak(0,.18,.47)*rescue
     wrist.lerp(vec(side*.78,1.14,.56),braceOut)
     shaft.lerp(vec(side,.214,.44),braceOut).normalize()
   }
   if(a?.readyOnly){
     const ease=smooth(-.09,.284,t)
     wrist.lerp(ready,ease);shaft.lerp(standby,ease).normalize()
   }
   if(cheer){
     wrist.lerp(vec(-.82,2.25+leap+.11*Math.sin(endTime*10),.34),cheer)
     shaft.lerp(vec(-.43+.29*Math.sin(endTime*10),.92,.06),cheer).normalize()
   }
   const plane=euler(0,0,Math.atan2(-shaft.y,-shaft.x))
   const swingAxis=axis.clone().applyQuaternion(plane)
   plane.premultiply(new Q().setFromUnitVectors(swingAxis,shaft))
   plane.multiply(new Q().setFromAxisAngle(axis,(soft?.16:.53)*coil-(soft?.17:.81+.23*punch)*through))
   solve(arms[0],wrist,vec(-.93,-1,-.58),plane)
   let free=vec(.655,.96-.19*pump,.46+.35*pump)
   if(p.waiting)free.set(.93,1.15,.36)
   if(serve){
     free=track(t,[[-.58,vec(.93,1.15,.36)],[-.39,vec(.704,2.04,.57)],[-.23,vec(.524,2.19,.44)],[-.068,vec(.62,1.19,.61)],[.095,vec(.42,.98,.43)],[.346,vec(.886,1.04,-.393)],[.62,vec(.657,.96,.46)]])
   }else if(back){
     const assist=local(arms[0].end).addScaledVector(shaft,.215)
     free.lerp(assist,active*(1-stretch))
   }else{
     free.lerp(vec(-.205,1.346,.981),coil)
     free.lerp(vec(.89,1.24,.37),impact)
     free.lerp(vec(.59,1.151,.448),through)
   }
   if(!serve){
     free.lerp(vec(-side*1.07,1.28,-.34),rescue*peak(-.239,0,.328))
     free.lerp(vec(.88,1.446,.16),punch*.67*through)
   }
   if(bear&&!serve)free.lerp(local(arms[0].end).addScaledVector(shaft,.196),active*(1-stretch)*.96)
   if(bunny)free.x+=.25*side*release
   if(tall)free.y+=.145
   if(cheer)free.lerp(vec(.78,1.87+.26*Math.sin(endTime*11)+leap,.52),cheer)
   solve(arms[1],free,vec(.82,-1,-.42),new Q())
   root.updateMatrixWorld(true)
 }

 function touches(b){
   const v=face.worldToLocal(new V(b.x,b.y,b.z))
   const distance=Math.abs(v.z)*grip.scale.x
   return distance<=.187 && (v.x/.495)**2+(v.y/.39)**2<=1
 }
 return {root,bones,skeleton,pelvis,spine,chest,head,ears,tail,arms,legs,grip,face,pose,touches}
}
