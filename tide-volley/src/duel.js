// Paired finishers and head-to-head collisions. Every point of a ribbon is
// evaluated from the event clock, so jumping into a replay needs no warm-up.
import {Color,Group,Vector3} from 'three'
import {makeBrush} from './surge.js'
import {createDuetArt} from './duetArt.js'
const V=(...a)=>new Vector3(...a)
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const {sin,cos,PI}=Math,TAU=2*PI
const sat=x=>Math.max(0,Math.min(x,1))
const out=x=>1-(1-sat(x))**3
const smooth=x=>sat(x)**2*(3-2*sat(x))
const pulse=x=>Math.max(0,sin(PI*x))
const fract=x=>x-Math.floor(x)
const seed=i=>fract(6721.23*sin(13.138*i+.9518))
const drag=.255,glide=t=>-Math.expm1(-drag*t)/drag
const gold=[0xff9a20,0xf98014,0xffb938,0xfff08b,0xffffff,0xfff7bb,0xff9723].map(c=>new Color(c))

// Keep a saturated edge even if a hero supplied a pale UI swatch.
function palettePair(){
 const base=[new Color(),new Color()],hsl=[{},{}],last=[]
 const shades=base.map(()=>Array.from({length:7},()=>new Color()))
 return colors=>{
  if(!last.length||last[0]!==colors?.[0]||last[1]!==colors?.[1]){
   for(let i=0;i<2;i++){
    last[i]=colors?.[i]
    const value=last[i]??(i?0xff5e39:0x09bfff)
    base[i].set(typeof value==='string'&&/^[a-f0-9]{6}$/i.test(value)?'#'+value:value).getHSL(hsl[i])
   }
   const delta=fract(hsl[1].h-hsl[0].h+.5)-.5
   const separate=(delta<0?-1:1)*Math.max(0,.145-Math.abs(delta))*.5
   for(let i=0;i<2;i++){
    const h=hsl[i].h+(i?separate:-separate),c=shades[i]
    c[0].setHSL(h,.99,.26)
    c[1].setHSL(h-.026,.99,.087)
    c[2].setHSL(h,.99,.263)
    c[3].setHSL(h+.012,1,.493)
    c[4].setHSL(h,.96,.964)
    c[5].setHSL(h+.02,.98,.71)
    c[6].setHSL(h,1,.34)
   }
  }
  return shades
 }
}

export function createDuel(scene){
 const layer=new Group()
 layer.name='双星合击与对决'
 layer.visible=false
 scene.add(layer)
 const brush=makeBrush(layer)
 const {begin,flush,stroke,drop,glow,facet}=brush
 const mesh=layer.children[0]
 mesh.name='双人特效'
 mesh.renderOrder=5
 const linkPalette=palettePair(),clashPalette=palettePair()
 const right=V(),up=V(),front=V(),eye=V(),head=V(),grip=V(),sight=V(),focus=V()
 const art=createDuetArt(brush,{right,up,gold})
 const radial=V(),tangent=V(),p=V(),q=V(),r=V(),s=V(),o=V()
 const base=V(),tip=V(),origin=V(),normal=V(),binormal=V(),axis=V(),tilt=V()
 let gain=1,guard=0,colors,clock
 function clear(){
  begin(0);flush();layer.visible=false
 }
 // Reserve a clear spot for the ball and a wider one at hand contact, even
 // in the end-on camera where both ribbons can project onto the same palm.
 function aperture(x,y,z,center,ray,inner,edge){
  const dx=x-center.x,dy=y-center.y,dz=z-center.z
  const h=dx*ray.x+dy*ray.y+dz*ray.z
  return sat((dx*dx+dy*dy+dz*dz-h*h-inner)/edge)
 }
 function visible(x,y,z){
  const d=(eye.x-x)*front.x+(eye.y-y)*front.y+(eye.z-z)*front.z
  if(d<.48)return 0
  let v=sat((d-.48)/.87)*gain
  if(guard)v*=1-guard*(1-aperture(x,y,z,grip,focus,.041,.091))
  return v*aperture(x,y,z,head,sight,.014,.027)
 }
 function protect(point,amount){
  grip.copy(point).addScaledVector(Y,-.082)
  focus.subVectors(grip,eye).normalize()
  guard=.975*amount
 }
 function polar(angle,h=right,v=up){
  radial.copy(h).multiplyScalar(cos(angle)).addScaledVector(v,sin(angle))
  tangent.copy(v).multiplyScalar(cos(angle)).addScaledVector(h,-sin(angle))
 }
 function star(center,size,ink,alpha,angle=0){
  polar(angle)
  drop(center,radial,tangent,size,size*.156,ink,alpha)
  drop(center,tangent,radial,size,size*.156,ink,alpha)
  polar(angle+PI/4)
  drop(center,radial,tangent,size*.56,size*.096,gold,alpha*.96)
  drop(center,tangent,radial,size*.56,size*.096,gold,alpha*.96)
 }
 // A pair of narrow rays splits at the contact. They point along the
 // camera horizon, leaving the palms in the centre of the opening.
 function flash(center,time,size){
  const u=sat(time/.166),f=out(u),alpha=1-smooth(u)
  for(let i=0;i<2;i++){
   const sign=i?-1:1
   const reach=(.62+.73*f)*size
   for(let j=0;j<=12;j++){
    const v=j/12
    tip.copy(center).addScaledVector(right,sign*(.21+reach*v))
    tip.y+=sign*.09*v
    stroke(!j,tip,up,.047*pulse(v)**.46*(1-.75*v),colors[i],alpha)
   }
   tip.copy(center).addScaledVector(right,sign*(.38+.61*f)*size)
   star(tip,.185*size,gold,alpha,.16)
  }
 }
 function orbit(center,h,v,theta,sweep,radius,w,ink,alpha,dr=0,rise=0){
  const n=Math.max(8,Math.ceil(Math.abs(sweep)*6))
  for(let i=0;i<=n;i++){
   const u=i/n
   polar(theta+u*sweep,h,v)
   p.copy(center).addScaledVector(radial,radius+dr*u)
   p.y+=rise*u
   stroke(!i,p,radial,w*pulse(u)**.67,ink,alpha)
  }
 }
 // A split diamond with a light-catching ridge, for both shards and wings.
 function crystal(center,h,v,length,width,ink,alpha){
  p.copy(center).addScaledVector(h,-length*.34)
  q.copy(center).addScaledVector(h,length*.66)
  r.copy(center).addScaledVector(v,width)
  s.copy(center).addScaledVector(v,-width)
  facet(q,r,p,ink[2],ink[1],alpha)
  facet(q,p,s,ink[4],ink[3],alpha)
  stroke(true,p,v,0,ink,alpha)
  stroke(false,center,v,width*.36,ink,alpha)
  stroke(false,q,v,0,ink,alpha)
 }
 // Evaluate the same gravity and linear air resistance as the court flight.
 // A moving endpoint also allows a reflected spike or rising save to be
 // reconstructed from its initial contact and current ball position.
 function flight(dst,start,end,total,u){
  const m=glide(total*u)/glide(total)
  dst.lerpVectors(start,end,m)
  dst.y+=9.81/drag*(total*m-total*u)
  return dst
 }
 function basis(from,to){
  axis.subVectors(to,from)
  if(axis.lengthSq()<.0001)axis.copy(up)
  axis.normalize()
  normal.crossVectors(axis,front)
  if(normal.lengthSq()<.004)normal.copy(right)
  normal.normalize()
  binormal.crossVectors(normal,axis).normalize()
 }
 function chargePlayer(player,ink,alpha,turn){
  if(!player||alpha<.002)return
  base.set(player.x,.058,player.z)
  for(let i=0;i<2;i++){
   const th=turn+i*PI
   orbit(base,X,Z,th,2.99,.56,.042,ink,alpha,.121)
   orbit(base,X,Z,th+.42,3.46,.73,.037,ink,.79*alpha,-.23,.83+(player.y??0))
   polar(th+.3,X,Z)
   tip.copy(base).addScaledVector(radial,.65)
   star(tip,.144,ink,alpha)
  }
  for(let i=0;i<12;i++){
   const u=fract(seed(i)+clock*1.3)
   polar(i*2.41+turn*.75,X,Z)
   tip.copy(base).addScaledVector(radial,.56+.23*seed(i+21))
   tip.y+=u*(1.31+(player.y??0))
   drop(tip,Y,right,.126,.031,i%4?ink:gold,pulse(u)*alpha)
  }
 }
 function binary(center,radius,angle,alpha){
  glow(center,right,up,radius*1.22,gold[4],.32*alpha)
  for(let i=0;i<2;i++){
   const th=angle+i*PI
   orbit(center,right,up,th,2.8,radius,.039,colors[i],alpha,-.035)
   polar(th)
   tip.copy(center).addScaledVector(radial,radius)
   star(tip,radius*.46,colors[i],alpha,angle)
  }
 }

 // Two separate star paths twine around the jump set. The arc is anchored
 // to both contacts and nudged through the exact live ball during transfer.
 const offset=V(),side=V(),towardEye=V()
 const contour=Array.from({length:59},()=>({point:V(),normal:V()}))
 // Keep each strip contiguous in the shared mesh. Insert its glints only
 // once the final pair of edges has been emitted.
 const knots=Array.from({length:10},()=>({point:V(),size:0,alpha:0,turn:0}))
 function relay(link,age,time){
  const total=Math.max(.01,link.at-link.start)
  const progress=sat(age/total)
  const {style=0,id=0}=link.combo||{}
  const turns=[1.46,1.18,-1.18,.85,2.08,1.13,2.28][style]
  const alpha=smooth((age+.22)/.24)*(1-smooth((time+.035)/.26))
  if(alpha<=.001)return
  const {from,to}=link
  offset.set(0,0,0)
  if(progress>0&&progress<1){
   flight(o,from,to,total,progress)
   offset.subVectors(head,o).clampLength(0,.62)
  }
  basis(from,to)
  side.crossVectors(axis,Y)
  if(side.lengthSq()<.04)side.copy(right)
  side.normalize()
  // A single billboard normal becomes edge-on near the descending end of
  // a high set. Follow the projected tangent at every sample instead.
  for(let i=0;i<contour.length;i++){
   const u=i/58,{point}=contour[i]
   const correction=1-Math.abs(u-progress)/Math.max(.001,u<progress?progress:1-progress)
   flight(point,from,to,total,u).addScaledVector(offset,sat(correction))
  }
  for(let i=0;i<contour.length;i++){
   const v=contour[i].normal
   towardEye.subVectors(eye,contour[i].point).normalize()
   v.subVectors(contour[Math.min(58,i+1)].point,contour[Math.max(0,i-1)].point)
   v.cross(towardEye)
   if(v.lengthSq()<.0001)v.copy(i?contour[i-1].normal:normal)
   if(i&&v.dot(contour[i-1].normal)<0)v.negate()
   v.normalize()
  }
  // Moving light knots make energy travel from the setter to the hitter.
  for(let pass=0;pass<4;pass++){
   const who=pass%2,fine=pass>1
   let count=0
   for(let i=0;i<=58;i++){
    const u=i/58
    o.copy(contour[i].point)
    const diff=progress-u
    const peak=Math.exp(-((diff-.101)**2)/.026)
    const glimmer=.5+.5*cos(u*19-age*11+PI*who)
    const v=pulse(u)**.7
    const theta=u*TAU*turns-3.15*age+who*PI+(fine?.31:0)+id*.378
    const radius=(.082+.164*v)*(fine?1.29:1)*(style===5?1.41:style===4?.79:1)
    o.addScaledVector(side,radius*cos(theta)).addScaledVector(Y,radius*sin(theta))
    const tone=(diff<0?.46:.55)+.4*peak+.15*glimmer
    const w=(fine?.017:.049+.05*peak)*(.44+.56*v)
    stroke(!i,o,contour[i].normal,w,colors[who],alpha*tone)
    if(!fine&&i>0&&i%7===2){
     const knot=knots[count++]
     knot.point.copy(o);knot.size=.08+.082*peak
     knot.alpha=alpha*(.39+.61*glimmer);knot.turn=theta*.32
    }
   }
   for(let i=0;i<count;i++){
    const knot=knots[i]
    star(knot.point,knot.size,colors[who],knot.alpha,knot.turn)
   }
  }
  if(age<.49){
   const f=out(age/.34),fade=1-smooth((age-.092)/.39)
   for(let i=0;i<2;i++){
    orbit(from,right,up,PI*i+f,2.88,.47+.52*f,.053,colors[i],alpha*fade)
    orbit(from,X,Z,PI*i-f*2,2.86,.55+.42*f,.03,colors[1-i],alpha*fade,-.24,.43*f)
   }
   for(let i=0;i<14;i++){
    polar(i*2.4+.23*f)
    tip.copy(from).addScaledVector(radial,.46+(.55+.2*seed(i))*f)
    tip.y+=.45*f
    drop(tip,radial,tangent,.327,.046,i%3?colors[i%2]:gold,alpha*fade)
   }
   if(age>=0&&age<.166)flash(from,age,.92)
  }
  if(time<0){
   const rise=smooth((time+.65)/.57)
   for(let i=0;i<2;i++){
    const th=clock*4+PI*i
    orbit(to,right,up,th,2.66,.47-.14*rise,.032,colors[i],alpha*(.27+.56*rise))
    // Twin flares run from opposite ends and meet near the top of the set.
    const u=sat(progress*1.41),d=i?1-.47*u:.53*u
    const node=contour[Math.round(d*58)]
    tip.copy(node.point).addScaledVector(node.normal,.15*cos(5*u+PI*i))
    if(link.combo)art.symbol(art.partner(link.combo,link.colors,i),tip,.174,clock*1.63,colors[i],alpha*pulse(u))
    else star(tip,.217,colors[i],alpha*pulse(u),clock*2)
    glow(tip,right,up,.164,colors[i][5],alpha*pulse(u)*.61)
   }
  }
 }
 function twinBurst(time,combo){
  const f=out(time/.23),fade=1-smooth((time-.106)/.385)
  const radius=.51+.82*f
  // Joined four-point stars turn apart at impact. Each arm has a different
  // facet normal, with a narrow white-hot ridge running into the tip.
  if(combo)art.strike(combo,origin,time,colors,fade)
  else for(let i=0;i<8;i++){
   const ink=colors[i%2],size=(i%2?.69:1)*radius
   const angle=.28+PI*i/4+(i%2?1:-1)*.164*f
   polar(angle)
   base.copy(origin).addScaledVector(radial,.27+size*.48)
   crystal(base,radial,tangent,size*1.34,(.087+.087*f)*fade,ink,fade)
   tip.copy(origin).addScaledVector(radial,.27+size*1.38)
   star(tip,.18,ink,fade,angle)
  }
  for(let i=0;i<2;i++){
   const th=PI*i+f*1.06
   orbit(origin,right,up,th,2.99,radius,combo?.023:.042,colors[i],fade)
   tilt.copy(up).multiplyScalar(.43).addScaledVector(front,.904)
   orbit(origin,right,tilt,th-1.31,2.89,radius*1.5,combo?.022:.056,colors[1-i],fade)
  }
  for(let i=0;i<36;i++){
   polar(i*2.4+.16*f)
   const d=seed(i)
   tip.copy(origin).addScaledVector(radial,.49+f*(.66+d*1.15))
   drop(tip,radial,tangent,(.18+.39*d)*fade,.02+.027*d,i%3?colors[i%2]:gold,fade)
  }
  glow(origin,right,up,radius*1.38,gold[4],.34*fade)
  if(time<.166)flash(origin,time,1.58)
 }

 const frequencies=[50,39,-39,29,59,35,76]
 const path=Array.from({length:43},()=>V())
 function wake(from,to,duration,time,alpha,braid,winner=0,link=null){
  if(duration<.005||alpha<.003)return
  basis(from,to)
  const span=Math.min(duration,braid?.277:.219),n=42
  const growth=out(duration/.081)
  const {style=0,school,id=0}=link?.combo||{}
  const bend=link?.bend??(link?.combo?.bend||0)*(link?.attacker<2?1:-1)
  const total=Math.max(.001,link?.flight||link?.combo?.flight||duration)
  const curveEnd=bend*sin(PI*sat(duration/total))
  // The current endpoint includes the lateral spin displacement. Subtract
  // it from the drag solution before adding each sample's own displacement.
  for(let i=0;i<=n;i++){
   const t=duration-span*i/n
   flight(path[i],from,to,duration,t/duration)
   if(bend)path[i].x+=bend*sin(PI*sat(t/total))-curveEnd*glide(t)/glide(duration)
  }
  for(let pass=0;pass<(braid?5:3);pass++){
   const core=pass===0,fine=pass>2
   const ink=core?(braid?gold:colors[winner]):colors[braid?pass%2:winner]
   let count=0
   for(let i=0;i<=n;i++){
    const u=i/n,age=span*u
    const taper=out(age/.018)*(1-u)**.74*growth
    o.copy(path[i])
    if(!core){
     const phase=age*(braid?frequencies[style]:16)-time*12+PI*(pass%2)+(fine?.36:0)+id*.374
     const jitter=school==='volt'?.055*sin(i*2.83+time*23):0
     const radius=(.132+.194*pulse(u)+jitter)*(fine?1.19:1)*(1-.42*u)*growth*
      (style===5?1.35:style===4?.74:1)
     const theta=braid?phase:PI*(pass%2)+.17*sin(phase)
     o.addScaledVector(normal,radius*cos(theta)).addScaledVector(binormal,radius*sin(theta))
    }
    stroke(!i,o,normal,taper*(core?.113:fine?.02:.088),ink,alpha*(core?.52:.97)*(1-u*u))
    if((pass===1||pass===2)&&i%6===2){
     const knot=knots[count++]
     knot.point.copy(o).addScaledVector(normal,.157*sin(i*2.42))
     knot.alpha=pulse(u)*alpha
    }
   }
   for(let i=0;i<count;i++){
    const knot=knots[i]
    if(school&&i%3===1)art.symbol(school,knot.point,.094,time*8+i,ink,knot.alpha)
    else drop(knot.point,axis,normal,.177,.039,ink,knot.alpha)
   }
  }
 }
 function touchdown(landing,age){
  const f=out(age/.55),alpha=1-smooth((age-.089)/.56)
  base.set(landing.x,.055,landing.z)
  for(let i=0;i<4;i++)
   orbit(base,X,Z,i*PI/2+f*1.3,1.49,.3+1.46*f,.074,colors[i%2],alpha,-.13,.12*alpha)
  for(let i=0;i<16;i++){
   const h=.42+.72*seed(i+7),d=.35+1.1*seed(i)
   polar(i*2.4,X,Z)
   for(let j=0;j<=9;j++){
    const u=j/9,v=sat(1.62*age-.22+u*.43)
    o.copy(base).addScaledVector(radial,d*v)
    o.y+=4*h*v*(1-v)
    stroke(!j,o,tangent,.059*pulse(u)**.79,colors[i%2],alpha*(1-v))
   }
  }
  for(let i=0;i<42;i++){
   const u=sat(age*(1.55+seed(i)))
   polar(i*2.4,X,Z)
   tip.copy(base).addScaledVector(radial,u*(.55+1.64*seed(i+68)))
   tip.y+=(.28+.92*seed(i+5))*4*u*(1-u)
   drop(tip,Y,right,.126,.049,i%3?colors[i%2]:gold,alpha*(1-u*u))
  }
 }
 function pair(link,clash,players){
  const age=clock-link.start,time=clock-link.at
  const collide=clash&&clash.at>=link.at?clock-clash.at:-Infinity
  const landed=link.landing&&clock>=link.landing.t?link.landing:null
  const groundAge=landed?clock-landed.t:Infinity
  colors=linkPalette(link.colors)
  gain=smooth((age+.55)/.16)*(1-smooth((time-.94)/.26))
  gain*=1-.88*smooth((collide+.25)/.23)*(1-smooth((collide-.17)/.53))
  protect(time<-.44?link.from:link.to,1-smooth((Math.min(Math.abs(age),Math.abs(time))-.055)/.16))
  if(age<.53)chargePlayer(players[link.setter],colors[0],1-smooth((age-.016)/.514),clock*5)
  if(time<.22)chargePlayer(players[link.attacker],colors[1],(.42+.58*smooth((time+.86)/.62))*(1-smooth(time/.22)),-clock*5)
  if(time<.23)relay(link,age,time)
  if(time<0){
   const r=.29+.052*cos(age*7)+.115*pulse(sat(age/(link.at-link.start)))
   binary(head,r,clock*6,.97)
   return
  }
  origin.copy(link.to)
  if(time<.491)twinBurst(time,link.combo)
  const stopped=collide>=0||landed
  const duration=collide>=0?clash.at-link.at:landed?landed.t-link.at:time
  const end=collide>=0?clash.point:landed||head
  const fade=stopped?1-out((time-duration)/.255):1-smooth((time-.51)/.316)
  wake(origin,end,duration,time,fade,true,0,link)
  if(!stopped&&fade>.001)binary(head,.235,clock*16,fade*out(time/.062))
  if(groundAge<.649)touchdown(landed,groundAge)
 }

 // The attack and defence colours live on opposite sides of a moving seam.
 // Project the real approach axis into the shot and tilt it for a low save.
 const lane=V(),seam=V(),spread=V(),edge=V(),shock=V()
 function battleFrame(clash,players,save){
  const attacker=players[clash.attack],defender=players[clash.defense]
  if(attacker&&defender)lane.subVectors(attacker,defender)
  else lane.copy(right)
  lane.y=save?2.4:.09
  lane.normalize()
  const sign=lane.dot(right)<0?-1:1
  const vertical=save?.54:Math.max(-.39,Math.min(.39,lane.dot(up)))
  lane.copy(right).multiplyScalar(sign*Math.sqrt(1-vertical*vertical)).addScaledVector(up,vertical)
  seam.crossVectors(front,lane).multiplyScalar(sign).normalize()
 }
 function chargeAxes(center,t,fade,clash){
  const converge=smooth((t+.36)/.36)
  const release=out(t/.264)
  for(let side=0;side<2;side++){
   const sign=side?-1:1,ink=colors[side]
   const edge=sign*(clash.edge||0)
   const skill=side?clash.guard:clash.school||clash.move
   // Staggered paired chevrons converge before the ball reaches the hands.
   for(let i=0;i<(edge<0?2:3);i++){
    const d=.33+.208*i+(1-converge)*(.67+.24*i)+release*(.97+.18*i)
    const size=(.37+.13*i)*(.78+.22*converge)
    for(let j=0;j<=14;j++){
     const u=j/14,v=Math.abs(2*u-1)
     o.copy(center).addScaledVector(lane,sign*(d+size*.69*v)).addScaledVector(seam,size*(2*u-1))
     const color=edge>0&&i===1?gold:ink
     stroke(!j,o,lane,(.058-.009*i)*pulse(u)**.72*(1+.14*edge),color,fade*(1-.15*i))
    }
   }
   if(skill){
    tip.copy(center).addScaledVector(lane,sign*(1.16+.62*(1-converge)+.87*release))
    tip.y+=clash.type==='save'?.48:.04
    art.symbol(skill,tip,.173+edge*.049,.16+clock*.6,ink,fade)
    if(edge>0)orbit(tip,right,up,clock*5,5.74,.278,.021,gold,fade)
   }
   for(let i=0;i<17;i++){
    const u=fract(seed(i)+clock*1.63)
    const distance=.44+1.58*(1-u)+release*.76
    tip.copy(center).addScaledVector(lane,sign*distance)
     .addScaledVector(seam,(seed(i+46)-.5)*(1.06+distance*.38))
    drop(tip,lane,seam,.065+.23*seed(i+4),.027,ink,pulse(u)*fade)
   }
  }
 }
 function shatter(t,winner,low){
  const f=out(t/.36),alpha=1-smooth((t-.123)/.46)
  const sign=winner?1:-1
  shock.copy(origin).addScaledVector(lane,sign*.47*f)
  if(low)shock.y+=(winner?.74:.19)*f
  // Split the collision rim and push the losing half away faster.
  for(let i=0;i<2;i++){
   const ink=colors[i],d=i===winner?.75:1.16
   orbit(shock,lane,seam,i*PI-1.54,3.08,.52+f*d,.058,ink,alpha)
   orbit(shock,lane,seam,i*PI-1.37,2.75,.64+f*d,.017,ink,alpha)
   // A jagged bright fault, directed along the junction of the two fronts.
   for(let j=0;j<=24;j++){
    const u=j/24,v=pulse(u)
    const amp=.101*sin(j*2.34+t*13)+.046*cos(j*1.86)
    o.copy(shock).addScaledVector(seam,(2*u-1)*(.91+.97*f))
     .addScaledVector(lane,amp*v+(i?-.018:.018)*(1+f*5))
    stroke(!j,o,lane,.044*v**.57,ink,alpha)
   }
  }
  // Slivers of the losing front tumble towards the beach. The leading
  // shards take the winning colour and accelerate in the outgoing direction.
  for(let i=0;i<32;i++){
   const h=seed(i+16),v=seed(i+41),fast=i%3===0
   const angle=TAU*seed(i+94)
   polar(angle,lane,seam)
   const d=.37+(1.08+h)*f
   tip.copy(origin).addScaledVector(radial,d)
    .addScaledVector(lane,sign*f*(fast?.81:.34))
    .addScaledVector(front,(v-.5)*f)
   tip.y+=(low?1.11*f:.25*f)-3.9*t*t
   if(tip.y<.038)continue
   polar(angle+(v-.5)*t*15,lane,seam)
   const size=(fast?.29:.154)*(.68+h)
   crystal(tip,radial,tangent,size,.19*size,colors[fast?winner:1-winner],alpha)
  }
  for(let i=0;i<28;i++){
   polar(i*2.41+t*.71)
   tip.copy(origin).addScaledVector(radial,.52+(.84+seed(i)*.79)*f)
   if(low)tip.y+=.7*f
   drop(tip,radial,tangent,.15+.23*seed(i+8),.027,i%3?gold:colors[winner],alpha)
  }
  glow(shock,right,up,.88+f*.48,colors[winner][5],.28*alpha)
  star(shock,.88*(1-f)+.34,gold,alpha,.26)
  if(t<.166)flash(origin,t,1.26)
 }
 function rebound(time,low,winner){
  const f=out(time/.33),alpha=1-smooth((time-.124)/.511)
  const ink=colors[winner]
  if(low&&!winner){
   // A spike that broke through the diving hand sends its energy across
   // the sand. Only a successful dig gets the upward fan.
   base.set(origin.x,.055,origin.z)
   for(let i=0;i<3;i++){
    orbit(base,X,Z,i*TAU/3+f,1.94,.21+1.45*f,.065,ink,alpha,-.24,.06)
   }
   for(let i=0;i<14;i++){
    polar(i*2.4,X,Z)
    tip.copy(base).addScaledVector(radial,f*(.49+.95*seed(i)))
    tip.y+=.35*alpha*seed(i+5)
    drop(tip,radial,Y,.33,.065,i%4?ink:gold,alpha)
   }
  }else if(low){
   base.set(origin.x,.065,origin.z)
   // Two open fans scoop upward under the saved ball and lift sand.
   for(let i=0;i<2;i++){
    const sign=i?-1:1
    orbit(base,X,Z,i*PI+f,2.83,.29+f*1.37,.058,ink,alpha,-.18,.21)
    for(let j=0;j<5;j++){
     const v=j/4
     const sx=sign*(.62+.39*v)*(.58+.53*f),sy=(.09+.72*v)*(.61+f)
     spread.copy(right).multiplyScalar(sx).addScaledVector(up,sy)
     const size=spread.length()
     spread.normalize();edge.crossVectors(front,spread)
     tip.copy(base).addScaledVector(spread,.32+.66*size)
     crystal(tip,spread,edge,size*.89,.087,ink,alpha)
    }
   }
   for(let i=0;i<24;i++){
    polar(i*2.39,X,Z)
    tip.copy(base).addScaledVector(radial,.21+f*seed(i)*.95)
    tip.y+=pulse(sat(time/.58))*(.25+.53*seed(i+24))
    drop(tip,Y,right,.12,.042,i%2?ink:gold,alpha)
   }
  }else{
   // Two tilted pressure waves travel away from the net on the winning side.
   for(let i=0;i<2;i++){
    const u=out((time-i*.047)/.373)
    if(!u)continue
    base.copy(origin).addScaledVector(lane,(winner?1:-1)*(.16+u*(1.63-i*.28)))
    base.y-=u*(winner?.49:.83)
    tilt.copy(lane).multiplyScalar(.33).addScaledVector(front,.94)
    orbit(base,tilt,seam,-.62,TAU,.23+u*(.83-i*.21),.034,ink,alpha)
   }
  }
 }
 function collision(clash,players){
  const t=clock-clash.at,save=clash.type==='save',winner=clash.outcome==='break'?0:1
  colors=clashPalette(clash.colors)
  gain=.97*smooth((t+.42)/.144)*(1-smooth((t-.65)/.25))
  origin.copy(clash.point)
  protect(origin,1-smooth((Math.abs(t)-.073)/.17))
  battleFrame(clash,players,save)
  if(t<.296)chargeAxes(origin,t,1-smooth((t-.04)/.256),clash)
  if(t<0){
   for(let i=0;i<2;i++)
    orbit(origin,lane,seam,i*PI-1.41,2.82,.45-.57*t,.029,colors[i],.76)
   return
  }
  if(t<.583)shatter(t,winner,save)
  if(t<.635)rebound(t,save,winner)
  // Late, cooling flecks remain at the clash point while the main camera
  // follows the departing ball. They never follow the subsequent contact.
  if(t>.18){
   const u=(t-.18)/.72,fade=pulse(u)**.72
   for(let i=0;i<22;i++){
    polar(i*2.4,X,Z)
    tip.copy(origin).addScaledVector(radial,(.4+seed(i+12))*out(u))
    tip.y+=u*(1.84+seed(i+4)*1.5-(save?2.1:3.4)*u)
    if(tip.y>.045)drop(tip,Y,right,.12,.027,i%4?colors[winner]:gold,fade)
   }
  }
  if(head.y>.085){
   const fade=1-smooth((t-(save?.49:.24))/.31)
   wake(origin,head,t,t,.78*fade,false,winner)
   if(t>.017&&fade>.001){
    orbit(head,right,up,t*14,4.26,.209,.028,colors[winner],fade)
    polar(t*14);tip.copy(head).addScaledVector(radial,.235)
    star(tip,.144,colors[winner],fade)
   }
  }
 }
 function update({t,camera,ball,players=[],link,clash}){
  const pairLive=link&&t>=link.start-.55&&t<link.at+1.2
  const battleLive=clash&&t>=clash.at-.42&&t<clash.at+.9
  if(!camera||!ball||(!pairLive&&!battleLive)){
   if(mesh.visible)clear()
   return
  }
  clock=t
  head.copy(ball);eye.copy(camera.position)
  sight.subVectors(head,eye).normalize()
  right.copy(X).applyQuaternion(camera.quaternion)
  up.copy(Y).applyQuaternion(camera.quaternion)
  front.copy(Z).applyQuaternion(camera.quaternion)
  begin(1,visible)
  if(pairLive)pair(link,clash,players)
  if(battleLive)collision(clash,players)
  flush()
  layer.visible=mesh.visible
 }
 return {clear,update}
}
