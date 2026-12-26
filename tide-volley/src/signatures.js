// All eight signature silhouettes share one dynamic
// mesh. Animation follows simulation seconds, including charge and hit stop.
import {Vector3, Color} from 'three'
import {createSurge,makeBrush} from './surge.js'
import {createElements,elements} from './elements.js'

const V=(...args)=>new Vector3(...args)
const {cos,sin,PI}=Math,TAU=PI*2
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const sat=x=>Math.max(0,Math.min(1,x))
const out=x=>1-(1-sat(x))**3
const smooth=x=>sat(x)**2*(3-2*sat(x))
const pulse=x=>Math.max(0,sin(PI*x))
const fract=x=>x-Math.floor(x)
const seed=i=>fract(sin(i*43.3+37.3)*84135.44)
const palette=(...cs)=>cs.map(c=>new Color(c))
const flame=palette(0xff1a00,0xad0c27,0xea2104,0xff7300,0xfff1a7,0xffb40d,0xff5f00)
const sun=palette(0xf32b00,0xf44902,0xffa204,0xffee50,0xffffff,0xfff49d,0xff9500)
const jade=palette(0x004385,0x005c69,0x008e84,0x00f6af,0xebfff8,0x62ffcb,0x09ffc7)
const mint=palette(0x00a594,0x009c9d,0x20eacc,0xadffdf,0xffffff,0xcaffe6,0x48fce1)
const night=palette(0x6010f9,0x2d076a,0x510adb,0xa448fc,0xfff0ff,0xef79ff,0x6618e7)
const orchid=palette(0xaa34ff,0x7414c9,0xd837fc,0xff99fd,0xffffff,0xfcd0ff,0xc750fc)
const pearl=palette(0x313cff,0x5345f7,0x737bff,0xe6daff,0xffffff,0xc6c1ff,0x766aff)
const dust=palette(0x9d6029,0xb97e53,0xe9a049,0xffdb8b,0xfff4cc,0xffdd99,0xecbd76)
const inks={aegis:[flame,sun],zephyr:[jade,mint],eclipse:[night,orchid],...elements}

export function createSignatures(scene){
 const brush=makeBrush(scene),surge=createSurge(scene,brush)
 const {begin,flush,drop,stroke,glow,facet}=brush
 const right=V(),up=V(),front=V(),sight=V(),eye=V()
 const side=V(),ahead=V(),plane=V(),slant=V(),skew=V()
 const origin=V(),feet=V(),head=V(),base=V(),hub=V(),tip=V(),mark=V()
 const dir=V(),cross=V(),p=V(),q=V(),grip=V(),toGrip=V()
 const history=Array.from({length:90},()=>({t:0,point:V()}))
 const styles=createElements(brush,{right,up,front,plane,ahead,head,origin,arc,glint})
 let extra=false
 let stamp=-Infinity,lastTime=-Infinity,previous,active,count=0,ink,light,clock
 let atContact=false,depth=0,handMask=0

 function clear(){
  stamp=lastTime=-Infinity
  count=0;active=previous=undefined;atContact=false
  surge.clear()
 }
 // Fade surfaces in the sightline to the ball and just in front of the lens.
 // The latter also protects the studio camera during extreme close-ups.
 function visibility(x,y,z){
  const far=(eye.x-x)*front.x+(eye.y-y)*front.y+(eye.z-z)*front.z
  if(far<=.55)return 0
  let lens=sat((far-.55)/.85)
  if(handMask){
   const x0=x-grip.x,y0=y-grip.y,z0=z-grip.z
   const d=x0*toGrip.x+y0*toGrip.y+z0*toGrip.z
   if(d<.28){
    const gap=x0*x0+y0*y0+z0*z0-d*d
    lens*=1-handMask*(1-sat((gap-.024)/.078))
   }
  }
  if(depth<.4||far>depth+.04)return lens
  const dx=x-head.x,dy=y-head.y,dz=z-head.z
  const d=dx*sight.x+dy*sight.y+dz*sight.z
  const gap=dx*dx+dy*dy+dz*dz-d*d
  return lens*(.035+.965*sat((gap-.011)/.024))
 }
 function polar(angle,a=right,b=up){
  dir.copy(a).multiplyScalar(cos(angle)).addScaledVector(b,sin(angle))
  cross.copy(b).multiplyScalar(cos(angle)).addScaledVector(a,-sin(angle))
 }
 function glint(center,size,color,alpha,turn=0){
  polar(turn)
  drop(center,dir,cross,size*.73,size*.125,color,alpha)
  drop(center,cross,dir,size,size*.142,color,alpha)
 }
 function arc(center,a,b,angle,sweep,r,w,color,alpha,delta=0,rise=0){
  const n=Math.max(9,Math.ceil(Math.abs(sweep)*8))
  for(let i=0;i<=n;i++){
   const u=i/n
   polar(angle+sweep*u,a,b)
   p.copy(center).addScaledVector(dir,r+delta*u)
   p.y+=rise*u
   stroke(!i,p,dir,w*pulse(u)**.69,color,alpha)
  }
 }
 // A curved blade, with optional barbs for feathers or a licking flame tip.
 // The local normal follows the derivative of the centre line.
 function plume(center,a,b,x,y,bend,width,color,alpha,style=0,phase=0){
  const length=Math.hypot(x,y)||1
  const n=style===1?27:18
  for(let i=0;i<=n;i++){
   const u=i/n,v=pulse(u)
   let h=bend*v,d=bend*PI*cos(PI*u),w=width*v**.69*(1.2-.47*u)
   if(style===1){
    const barb=Math.max(0,cos(8*PI*u+phase))**7
    w*=1-.42*u*barb
   }else if(style===2){
    h+=.065*u*sin(7*u+phase)
    d+=.455*u*cos(7*u+phase)+.065*sin(7*u+phase)
    w*=1+.19*sin(10*u+phase)
   }
   p.copy(center).addScaledVector(a,x*u-y*h/length).addScaledVector(b,y*u+x*h/length)
   q.copy(a).multiplyScalar(-y-x*d/length).addScaledVector(b,x-y*d/length).normalize()
   stroke(!i,p,q,w,color,alpha)
  }
 }
 function hex(center,a,b,r,turn,w,alpha,fill){
  for(let i=0;i<6;i++){
   const angle=turn+i*PI/3
   polar(angle,a,b);p.copy(center).addScaledVector(dir,r)
   polar(angle+PI/3,a,b);q.copy(center).addScaledVector(dir,r)
   if(fill)facet(p,q,center,i%2?flame[2]:sun[2],sun[3],fill*alpha)
   polar(angle+PI/6,a,b)
   stroke(true,p,dir,w,flame,alpha)
   stroke(false,q,dir,w,flame,alpha)
   if(w>.015){
    stroke(true,p,dir,w*.42,sun,alpha)
    stroke(false,q,dir,w*.42,sun,alpha)
   }
  }
 }
 function solarWings(center,size,alpha,time){
  for(const sign of [-1,1]){
   // Five independent upward tongues on each flank of the barrier.
   for(let i=0;i<5;i++){
    const v=i/4
    const x=.68+.26*v,y=-.41+.39*v
    mark.copy(center).addScaledVector(plane,sign*size*x).addScaledVector(Y,size*y)
    const phase=2.13*i-time*18+sign
    const reach=size*(1.11-.44*v+.08*sin(phase))
    const lift=size*(.27+.78*v+.105*sin(phase+1))
    plume(mark,plane,Y,sign*reach,lift,-sign*size*(.11+.12*v),
     sign*size*(.081+.035*v),flame,alpha,2,phase)
    plume(mark,plane,Y,sign*reach*.88,lift*.88,-sign*size*(.095+.11*v),
     sign*size*.033,sun,alpha,2,phase)
   }
  }
 }
 function solar(time){
  const growth=out(time/.21),a=1-smooth((time-.14)/.35)
  const radius=.53+.41*growth
  // Keep the shield on the plane of the block. The open centre leaves
  // both hands legible as the hexagonal tiles shear away from each other.
  hub.copy(origin).addScaledVector(ahead,.067+.12*growth)
  solarWings(hub,.57+.52*growth,a,time)
  glow(hub,right,up,1.1*radius,flame[3],a*.28)
  const tile=radius*.357,spread=radius*.686+.24*smooth((time-.17)/.33)
  for(let i=0;i<6;i++){
   polar(i*PI/3,plane,Y)
   base.copy(hub).addScaledVector(dir,spread).addScaledVector(ahead,.07*cos(i*2+time*17))
   hex(base,plane,Y,tile,PI/6,.017,a*.91,.37)
  }
  hex(hub,plane,Y,radius*1.036,PI/6,.036,a,.07)
  hex(hub,plane,Y,radius*.376,PI/6,.031,a,.02)
  for(let i=0;i<6;i++){
   const th=i*PI/3
   arc(hub,plane,Y,th+time*3,.88,radius*1.17,.024,sun,a)
   polar(th+PI/6,plane,Y)
   tip.copy(hub).addScaledVector(dir,radius*1.046)
   glint(tip,.19,sun,a,th)
  }
  // Side-on replays still see the impact in the camera-facing corona.
  for(let i=0;i<33;i++){
   polar(i*2.4+time*.46)
   const d=seed(i+91)
   tip.copy(origin).addScaledVector(dir,.51+growth*(.54+1.08*d))
   tip.y+=time*time*1.7
   drop(tip,dir,cross,(.11+d*.26)*a,.012+d*.042,i%3?sun:flame,a)
  }
 }
 function wings(center,size,alpha,time){
  for(const sign of [-1,1]){
   // The long primaries fan out underneath a shorter layer of coverts.
   for(let i=0;i<7;i++){
    const u=i/6,fall=.052*sin(8*time-3*u)
    const x=.83+.95*sin(u*1.38),y=-.23+1.55*u**1.18+fall
    mark.copy(center).addScaledVector(plane,sign*size*(.06+.24*u))
    mark.y+=size*(.025+.205*u)
    plume(mark,plane,Y,x*sign*size,y*size,sign*size*(.089-.21*u),
     sign*size*(.062+.032*u),jade,alpha,1,i*.43)
   }
   for(let i=0;i<5;i++){
    const u=i/4
    mark.copy(center).addScaledVector(plane,sign*size*.07)
    mark.y+=size*(.06+.225*u)
    plume(mark,plane,Y,(.58+.68*u)*sign*size,(-.16+.94*u**1.33)*size,
     -sign*.085*u*size,sign*.061*size,mint,alpha*.97,1,i*.43)
   }
   // One fine airflow line joins the roots of all the feathers.
   plume(center,plane,Y,sign*2.07*size,1.63*size,-sign*.13*size,
    sign*.028*size,mint,alpha)
  }
 }
 function breeze(time){
  const f=out(time/.32),a=1-smooth((time-.2)/.56)
  hub.copy(origin).addScaledVector(ahead,-.34-.33*f)
  // Let the primaries rise off the shoulder as the defender settles on the
  // sand. Keep their roots behind the silhouette from a low tracking angle.
  hub.y=.245+.072*f+.37*smooth((time-.018)/.19)+.4*smooth((time-.26)/.4)
  hub.addScaledVector(front,-.22-.14*f)
  wings(hub,.52+.42*f,a,time)
  base.set(origin.x,.062,origin.z)
  glow(origin,right,up,.89,mint[3],a*.46)
  for(const sign of [-1,1]){
   // A roll of wind peels off each wingtip in a tightening spiral.
   mark.copy(hub).addScaledVector(plane,sign*(1.04+.89*f))
   mark.y+=.035
   arc(mark,plane,Y,-PI*.5-sign*(.4-.36*f),sign*7.52,.368,.035,jade,a,-.33,.21)
   arc(mark,plane,Y,-PI*.5+sign*.3,sign*4.55,.309,.013,mint,a,-.23,.15)
   arc(base,X,Z,sign*1.53+time*7,2.65,.73+.82*f,.038,jade,a,.02,.22*f)
  }
  for(let i=0;i<35;i++){
   const d=seed(i),v=sat((time+.07)*(.88+.91*d))
   polar(i*2.4+v*1.8,X,Z)
   tip.copy(base).addScaledVector(dir,(.43+.92*seed(i+25))*out(v))
   tip.y+=(.15+1.4*d)*4*v*(1-v)
   if(i%4===0)glint(tip,.11, mint,a*(1-v),v)
   else drop(tip,up,right,.093,.032,i%2?dust:mint,a*(1-v))
  }
 }
 // A crescent has a circular outside edge and an eccentric inside edge.
 // The second thin stroke follows the outer edge, leaving two sharp horns.
 function moon(center,a,b,turn,radius,thickness,sweep,color,alpha){
  for(let pass=0;pass<2;pass++)for(let i=0;i<=44;i++){
   const u=i/44,v=pulse(u)
   polar(turn+(u-.5)*sweep,a,b)
   const w=thickness*v**1.56
   p.copy(center).addScaledVector(dir,radius+(pass?.13:-.87)*w)
   stroke(!i,p,dir,pass?.012*v*alpha:w,pass?pearl:color,alpha)
  }
 }
 function moonfall(time){
  const f=out(time/.285),a=1-smooth((time-.125)/.37)
  const radius=.72+.72*f,turn=2.66-1.98*f
  glow(origin,right,up,radius,night[2],.28*a)
  moon(origin,right,up,turn,radius,.207+.105*f,4.06,night,a)
  moon(origin,right,up,turn+PI,radius*.82,.103,2.79,orchid,a)
  // An oblique second orbit sweeps through the first one.
  slant.copy(right).multiplyScalar(.79).addScaledVector(up,.613)
  skew.copy(up).multiplyScalar(.208).addScaledVector(right,-.16).addScaledVector(front,.965)
  arc(origin,slant,skew,3.7-f*1.28,4.56,radius*1.48,.068,orchid,a)
  arc(origin,slant,skew,3.8-f*1.28,3.88,radius*1.58,.015,pearl,a)
  for(let i=0;i<27;i++){
   polar(i*2.4+turn*.65)
   const d=seed(i+47)
   mark.copy(origin).addScaledVector(dir,.33+f*(.62+1.03*d))
   if(i%3===0)glint(mark,(.17+.145*d)*a,orchid,a,.18)
   else drop(mark,cross,dir,(.23+.27*d)*a,.02+.036*d,i%2?night:pearl,a)
  }
  polar(turn)
  tip.copy(origin).addScaledVector(dir,radius)
  glint(tip,.48*a,pearl,a,.25)
  glow(tip,right,up,.37,orchid[4],.69*a)
 }
 function charge(hitter,t){
  const c=Number.isFinite(t)?smooth((t+.68)/.66):.45
  if(extra)return styles.charge(active,hitter,clock,c)
  const r=.287+.074*cos(clock*8)+.115*c-.095*smooth((t+.14)/.14)
  glow(head,right,up,r*1.51,ink[3],.5)
  if(active==='aegis'){
   hex(head,right,up,r,clock*2.5,.026,.97,.115)
   for(let i=0;i<6;i++){
    polar(i*PI/3+clock*2.5)
    mark.copy(head).addScaledVector(dir,r*1.2)
    drop(mark,dir,cross,.21,.046,sun,.99)
   }
  }else if(active==='zephyr'){
   for(const sign of [-1,1]){
    arc(head,right,up,clock*6+sign*PI*.5,2.68,r*1.17,.045,jade,1,-r*.54)
    polar(clock*6+sign*PI*.5)
    mark.copy(head).addScaledVector(dir,r*1.17)
    plume(mark,right,up,sign*.15,.184,.041,.043,mint,.9,1)
   }
  }else{
   moon(head,right,up,clock*4.22,r*1.24,.095,3.95,night,1)
   arc(head,right,up,clock*4.22+1.82,2.51,r*.95,.023,orchid,1)
   polar(clock*4.22)
   mark.copy(head).addScaledVector(dir,r*1.24)
   glint(mark,.175,pearl,1)
  }
  if(!hitter)return
  feet.set(hitter.x,.041,hitter.z)
  const a=.35+.55*c
  if(active==='aegis'){
   hub.copy(feet)
   hub.y=1.21+(hitter.y||0)+.87*c
   hub.addScaledVector(ahead,.39)
   solarWings(hub,.35+.19*c,a,clock)
   hex(feet,X,Z,.75,clock*1.83,.024,a,.095)
  }else if(active==='zephyr'){
   hub.copy(feet).addScaledVector(ahead,.25*c)
   hub.y=.81-.58*c
   wings(hub,.26+.27*c,a*.74,clock)
   for(let i=0;i<2;i++)arc(feet,X,Z,clock*7+i*PI,3.16,.53,.038,jade,a,.39,.41)
  }else{
   slant.copy(ahead).multiplyScalar(.78).addScaledVector(Y,.63)
   hub.copy(feet).addScaledVector(Y,.91+(hitter.y||0))
   moon(hub,side,slant,-5*clock,.94,.086,3.66,night,a)
   arc(hub,side,slant,-5*clock+3,2.62,1.08,.023,orchid,a)
   arc(feet,X,Z,clock*4,5.1,.61,.046,night,a)
  }
  for(let i=0;i<18;i++){
   const u=fract(seed(i)+clock*(.7+.52*seed(i+97)))
   polar(i*2.4+u*1.66,X,Z)
   tip.copy(feet).addScaledVector(dir,.57+.34*seed(70+i))
   tip.y+=u*(active==='zephyr'?.87:1.95)
   if(active==='eclipse')glint(tip,.14,orchid,pulse(u)*a,.25)
   else drop(tip,Y,right,.127,.028,light,pulse(u)*a)
  }
 }

 // Retain a bounded time window, with the most recent endpoint at full
 // precision. During a freeze an identical timestamp replaces its own sample.
 function remember(t,point){
  if(count&&history[count-1].t===t){history[count-1].point.copy(point);return}
  if(count>1&&t-history[count-2].t<1/180)count--
  while(count===history.length||count>2&&history[1].t<t-.41){
   history.push(history.shift());count--
  }
  const entry=history[count++]
  entry.t=t;entry.point.copy(point)
 }
 const path=Array.from({length:49},()=>V())
 const normal=V(),motion=V(),axis=V(),strafe=V()
 function trail(time,a){
  if(count<2)return
  const air=active==='zephyr'||active==='bloom',lunar=active==='eclipse'||active==='dusk'
  const last=history[count-1]
  const span=Math.min(air?.38:lunar?.314:.258,last.t-history[0].t)
  if(span<.001)return
  let index=count-1
  for(let i=0;i<=48;i++){
   const at=last.t-i*span/48
   while(index>1&&history[index-1].t>at)index--
   const lo=history[index-1],hi=history[index]
   path[i].lerpVectors(lo.point,hi.point,sat((at-lo.t)/Math.max(.00001,hi.t-lo.t)))
  }
  motion.subVectors(last.point,path[48])
  if(motion.lengthSq()<.00001)return
  motion.normalize()
  normal.crossVectors(motion,front)
  if(normal.lengthSq()<.001)normal.copy(right)
  normal.normalize()
  strafe.crossVectors(normal,motion).normalize()
  const grow=out(span/.086)
  if(extra)return styles.trail(active,time,a,path,normal,motion,strafe,grow)
  // The projected normal of the actual path keeps the moon's afterimage on
  // its curved flight line. Aegis has a flaring jet and Zephyr winds upward.
  for(let pass=0;pass<5;pass++){
   const wing=pass%2?1:-1,core=pass===0,fine=pass>2
   for(let i=0;i<=48;i++){
    const u=i/48,age=span*u,taper=(1-u)**.73*out(age/.019)*grow
    axis.subVectors(path[Math.max(0,i-1)],path[Math.min(48,i+1)])
    axis.cross(front)
    if(axis.lengthSq()<.0001)axis.copy(normal)
    axis.normalize()
    if(axis.dot(normal)<0)axis.negate()
    base.copy(path[i])
    let width=core?.147:fine?.019:.064
    if(!core){
     if(air){
      const phase=age*22-time*10+(fine?.41:0)+(wing<0?PI:0)
      const offset=(.12+.22*pulse(u))*(fine?1.22:1)*grow
      base.addScaledVector(axis,offset*cos(phase)).addScaledVector(strafe,offset*sin(phase))
     }else if(lunar){
      const offset=(.087+.21*pulse(u))*(fine?1.3:1)*grow
      base.addScaledVector(axis,wing*offset+.055*sin(age*16-time*16)*grow)
      width*=wing>0?.76:1.06
     }else{
      const flicker=sin(age*57+time*24+pass)+.49*sin(age*96-time*43)
      const offset=(.09+.26*u+.038*flicker)*(fine?1.22:1)*grow
      base.addScaledVector(axis,wing*offset)
      width*=1+.22*flicker
     }
    }
    const color=core?ink:fine?light:wing>0?ink:lunar?pearl:light
    stroke(!i,base,axis,width*taper,color,a*(core?.62:.96)*(1-u*u))
   }
  }
  for(let i=3;i<47;i+=3){
   const u=i/48,wave=sin(i*2.4+time*4.8)
   mark.copy(path[i]).addScaledVector(normal,.39*wave*grow)
   if(lunar)glint(mark,.184,orchid,pulse(u)*a,.23)
   else if(air&&i%9===0)
    plume(mark,normal,motion,.13*wave,-.22,.07,.043,mint,a*pulse(u),1)
   else drop(mark,motion,normal,.182,.032,i%2?light:ink,a*pulse(u))
  }
  if(lunar)for(let i=0;i<3;i++){
   const u=fract(i/3+time*1.93)
   const point=path[Math.round(u*45)]
   moon(point,normal,strafe,time*7+i*1.6,.235+.24*u,.063,3.65,orchid,pulse(u)*a)
  }
 }
 function comet(time,a){
  if(extra)return styles.halo(active,time,a,false)
  glow(head,right,up,.43,light[3],.55*a)
  if(active==='eclipse'){
   moon(head,right,up,-time*17,.274,.066,4.33,night,a)
   arc(head,right,up,time*11,3.1,.222,.022,orchid,a)
  }else if(active==='zephyr'){
   for(let i=0;i<2;i++)arc(head,right,up,PI*i+time*9,2.66,.17,.038,jade,a,.112)
  }else{
   hex(head,right,up,.226,time*7,.021,a,.01)
   arc(head,right,up,-time*13,4.81,.25,.03,sun,a,.028)
  }
 }
 function touchdown(age,landing){
  const u=sat(age/.645),f=out(u),a=1-smooth((u-.26)/.74)
  feet.set(landing.x,.055,landing.z)
  const r=.22+f*1.39
  if(extra)styles.landing(active,feet,u,a,r)
  else if(active==='aegis'){
   hex(feet,X,Z,r,0,.056,a,.17)
   for(let i=0;i<6;i++){
    polar(i*PI/3,X,Z)
    hub.copy(feet).addScaledVector(dir,r*.71)
    plume(hub,dir,Y,.36*f,(.43+.67*seed(i))*a,-.083,.112,flame,a,2,i+age*13)
   }
  }else if(active==='zephyr'){
   for(let i=0;i<3;i++)
    arc(feet,X,Z,i*2.09+f*2.7,1.88,r,.06,jade,a,-.55,.56*u)
  }else{
   moon(feet,X,Z,f*3.1,r,.173,3.85,night,a)
   moon(feet,X,Z,PI+f*3.1,r*.87,.103,2.86,orchid,a)
   arc(feet,right,up,.04,3.04,.22+.62*f,.056,night,a)
  }
  for(let i=0;i<48;i++){
   const d=seed(i),v=sat(u*(1+.6*seed(i+52)))
   polar(i*2.4,X,Z)
   mark.copy(feet).addScaledVector(dir,(.31+1.4*d)*v)
   mark.y+=(.18+.85*seed(i+21))*4*v*(1-v)
   if(i%5===0)glint(mark,.21*a,light,a,.18)
   else drop(mark,Y,right,.13,.041,i%4?ink:dust,a*(1-v))
  }
 }

 function update(skill){
  const {t,action,powerTime:time=Infinity,camera,hitter,ball,intensity=1,charging=false,landing,anchor}=skill
  const finite=Number.isFinite(time),loading=finite?time<0:charging
  const age=landing&&t>=landing.t?t-landing.t:Infinity
  if(!ball||!camera||!Number.isFinite(t)||intensity<=0||
    !(action==='surge'||Object.hasOwn(inks,action))||(!loading&&!finite&&age>.645)){
   if(previous)clear()
   return
  }
  if(action!==previous||t<stamp||t-stamp>.17||time<lastTime-.001)clear()
  if(action==='surge'){
   surge.update(skill)
  }else{
   active=action;[ink,light]=inks[action]
   extra=Object.hasOwn(elements,action)
   clock=t
   head.copy(ball);eye.copy(camera.position)
   right.copy(X).applyQuaternion(camera.quaternion)
   up.copy(Y).applyQuaternion(camera.quaternion)
   front.copy(Z).applyQuaternion(camera.quaternion)
   sight.subVectors(head,eye);depth=-sight.dot(front);sight.normalize()
   // Blend the wing plane towards the lens at a grazing camera angle.
   // The effect remains anchored to the athlete's physical forward axis.
   const yaw=hitter?.yaw||0
   side.set(cos(yaw),0,-sin(yaw));ahead.set(sin(yaw),0,cos(yaw))
   const view=right.dot(side)
   plane.copy(right).multiplyScalar(1-.68*view*view).addScaledVector(side,.68*view).normalize()
   handMask=0
   begin(intensity,visibility)
   if(loading){
    origin.copy(head);count=0;atContact=false
    charge(hitter,time)
   }else if(finite){
    if(!count){
     atContact=!!anchor||time<.085
     if(anchor)origin.copy(anchor)
     else if(lastTime<0&&Number.isFinite(lastTime))origin.lerp(head,sat(-lastTime/(time-lastTime)))
     else origin.copy(head)
     if(time>0&&time<.085)remember(t-time,origin)
    }
    if(age===Infinity)remember(t,head)
    else if(!count||history[count-1].t<landing.t)remember(landing.t,landing)
    if(atContact){
     handMask=.978*(1-smooth((time-.034)/.155))
     grip.copy(origin).addScaledVector(ahead,-.155).addScaledVector(Y,-.103)
     toGrip.subVectors(grip,eye).normalize()
     if(extra)styles.impact(active,time)
     if(active==='aegis'&&time<.49)solar(time)
     if(active==='zephyr'&&time<.76)breeze(time)
     if(active==='eclipse'&&time<.495)moonfall(time)
    }
    const fade=age<Infinity?1-out(age/.24):1-smooth((time-(active==='zephyr'||active==='bloom'?.84:.57))/.32)
    if(fade>0){
     trail(time,fade)
     if(age===Infinity&&head.y>.06&&depth>1.45&&time>0)comet(time,fade*out(time/.078))
    }
   }
   if(age<.645)touchdown(age,landing)
   flush()
  }
  stamp=t;lastTime=time;previous=action
 }
 return {update,clear}
}
