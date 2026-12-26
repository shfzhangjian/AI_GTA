import {Color,Vector3} from 'three'
import {createMotifs} from './motifs.js'

const V=(...a)=>new Vector3(...a)
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const {sin,cos,PI}=Math,TAU=2*PI
const sat=x=>Math.max(0,Math.min(1,x))
const out=x=>1-(1-sat(x))**3
const smooth=x=>sat(x)**2*(3-2*sat(x))
const pulse=x=>Math.max(0,sin(PI*x))
const fract=x=>x-Math.floor(x)
const seed=i=>fract(12795.38*sin(i*12.866+.523))
const palette=(...a)=>a.map(c=>new Color(c))
const zap=palette(0xfa9e00,0xe76905,0xffac00,0xffea00,0xffffff,0xfffd88,0xffff4a)
const arcBlue=palette(0x0e1ede,0x320b8b,0x5131cb,0x6868ff,0xf6ffff,0x9adfff,0x2f21e3)
const ice=palette(0x4b56d6,0x163995,0x448bff,0x84d9ff,0xffffff,0xe3ffff,0x379ae9)
const glass=palette(0x2d48b1,0x0b349b,0x387de1,0xbffaff,0xffffff,0xefffff,0x82efff)
const rose=palette(0xf544b0,0xad074c,0xff1867,0xff65a9,0xfff4fe,0xffafdc,0xff4c8c)
const blush=palette(0xff769b,0xe82d68,0xff7b99,0xffb8d4,0xffffff,0xfff1e8,0xffccd2)
const copper=palette(0xe44a0e,0x9c2c38,0xe66913,0xffb31e,0xffffe6,0xffdb8b,0xff8c08)
const honey=palette(0xff7911,0xad481a,0xffb12a,0xffe58d,0xffffff,0xfff49c,0xffb646)
export const elements={volt:[zap,arcBlue],frost:[ice,glass],bloom:[rose,blush],dusk:[copper,honey]}

export function createElements(brush,frame){
 const {stroke,drop,glow}=brush
 const {prism,lightning,petal,star}=createMotifs(brush)
 const {right,up,front,plane,ahead,head,origin,arc,glint}=frame
 const axis=V(),edge=V(),point=V(),base=V(),root=V(),tip=V(),a=V(),b=V()
 const tangent=V(),offset=V(),pathPoint=V(),facetDir=V(),centerPoint=V()
 function turn(angle,h=right,v=up){
  axis.copy(h).multiplyScalar(cos(angle)).addScaledVector(v,sin(angle))
  edge.copy(v).multiplyScalar(cos(angle)).addScaledVector(h,-sin(angle))
 }
 function flake(center,h,v,radius,phase,alpha,detail=true){
  centerPoint.copy(center)
  for(let i=0;i<6;i++){
   turn(i*PI/3+phase,h,v)
   root.copy(centerPoint).addScaledVector(axis,.22*radius)
   prism(root,axis,edge,.88*radius,.085*radius,ice,alpha)
   if(detail){
    root.addScaledVector(axis,.36*radius)
    for(let side=-1;side<=1;side+=2){
     a.copy(axis).multiplyScalar(.68).addScaledVector(edge,.73*side)
     b.copy(edge).multiplyScalar(.68).addScaledVector(axis,-.73*side)
     prism(root,a,b,.298*radius,.05*radius,glass,alpha)
    }
   }
  }
 }
 function blossom(center,h,v,size,phase,alpha){
  centerPoint.copy(center)
  for(let i=0;i<5;i++){
   turn(phase+i*TAU/5,h,v)
   root.copy(centerPoint).addScaledVector(axis,size*.095)
   petal(root,axis,edge,size,.294*size,rose,alpha)
   tip.copy(root).addScaledVector(axis,size*.235)
   drop(tip,axis,edge,size*.24,size*.053,honey,alpha)
  }
 }
 function shock(time){
  const f=out(time/.225),fade=1-smooth((time-.09)/.35)
  const radius=.42+.78*f
  // Forks share endpoints while their elbows oscillate, keeping the bolt
  // continuous through slow motion. Violet underpainting outlines the gold.
  for(let i=0;i<8;i++){
   const th=TAU*i/8+.48+.14*f
   const length=radius*(i%2?.75:1.19)
   const phase=i*8.11+time*37
   turn(th)
   root.copy(origin).addScaledVector(axis,.242)
   lightning(root,axis,edge,length,.089*radius,.086,arcBlue,fade,phase,1)
   lightning(root,axis,edge,length,.089*radius,.054,zap,fade,phase,2)
   tip.copy(root).addScaledVector(axis,length)
   glint(tip,.183,zap,fade,.15)
  }
  for(let i=0;i<4;i++){
   turn(PI*i/2-PI*.085)
   root.copy(origin).addScaledVector(axis,.274)
   prism(root,axis,edge,(i%2?.75:1.54)*radius,.103,zap,fade)
  }
  for(let i=0;i<30;i++){
   turn(i*2.4);tip.copy(origin).addScaledVector(axis,.34+f*(.76+seed(i)))
   drop(tip,axis,edge,.22+.21*seed(i+12),.022,zap,fade)
  }
  glow(origin,right,up,1.45*radius,zap[4],.37*fade)
 }
 function glacier(time){
  const f=out(time/.24),fade=1-smooth((time-.17)/.411)
  const radius=.61+.69*f
  base.copy(origin).addScaledVector(ahead,.09)
  glow(base,right,up,radius*1.05,ice[2],.35*fade)
  flake(base,plane,Y,radius,PI/6+f*.066,fade)
  // Faceted fans grow out from the base of the block, then fracture.
  for(let sign=-1;sign<=1;sign+=2){
   for(let i=0;i<5;i++){
    const u=i/4
    turn((sign===1?0:PI)+sign*(u-.29)*1.54,plane,Y)
    root.copy(base).addScaledVector(plane,radius*sign*(.39+.09*u))
    root.y-=radius*(.59-.306*u)
    const length=radius*(.49+.81*pulse(u*.71))
    prism(root,axis,edge,length,radius*(.10+.06*seed(i)),i%2?glass:ice,fade)
   }
  }
  for(let i=0;i<22;i++){
   turn(2.4*i+time*.28)
   tip.copy(base).addScaledVector(axis,radius*(.49+.89*seed(i))+.16)
   tip.y-=time*time*3.5
   turn(i*17+time*9)
   prism(tip,axis,edge,.07+.21*seed(i+38),.056,glass,fade)
  }
 }
 function petals(time){
  const f=out(time/.343),fade=1-smooth((time-.246)/.55)
  base.copy(origin).addScaledVector(ahead,-.51).addScaledVector(front,-.31)
  base.y=.23+.34*f+.54*smooth((time-.23)/.47)
  const radius=.57+.73*f
  glow(base,right,up,radius,rose[3],.31*fade)
  // The petals unfurl in a shallow cup behind the diving player.
  for(let i=0;i<9;i++){
   const u=i/8
   turn(.048+u*(PI-.096),plane,Y)
   root.copy(base).addScaledVector(axis,.114)
   root.addScaledVector(front,-.19*pulse(u))
   petal(root,axis,edge,radius*(i%2?.88:1.19),radius*.13,rose,fade)
  }
  for(let i=0;i<5;i++){
   turn(.26+i*.65,plane,Y)
   petal(base,axis,edge,radius*.69,radius*.112,blush,fade)
  }
  for(let side=-1;side<=1;side+=2){
   tip.copy(base).addScaledVector(plane,side*(.59+.78*f)).addScaledVector(front,.13)
   tip.y+=.09+(.73+side*.22)*f
   blossom(tip,right,up,.13+.14*f,side*(.41+time*2.77),fade*smooth(time/.116))
  }
  base.set(origin.x,.058,origin.z)
  for(let i=0;i<3;i++)
   arc(base,X,Z,i*TAU/3+time*5.25,2.06,radius*1.21,.042,rose,fade,-.16,.19*f)
  for(let i=0;i<16;i++){
   const v=seed(i),u=sat(.096+time*(.99+.40*v))
   turn(i*2.4+u*2.28,X,Z)
   tip.copy(base).addScaledVector(axis,(.76+v*1.41)*out(u))
   tip.y+=4*u*(1-u)*(.29+1.42*seed(i+29))
   turn(i*1.4+u*6.52)
   petal(tip,axis,edge,.067+.117*v,.024+.022*v,i%3?rose:blush,fade*pulse(u))
  }
  for(let i=0;i<22;i++){
   turn(i*2.391,X,Z)
   tip.copy(base).addScaledVector(axis,(.53+seed(i)*1.25)*f)
   tip.y+=pulse(sat(time/.47))*(.12+seed(i+66)*.77)
   drop(tip,Y,right,.079,.029,honey,fade)
  }
 }
 function constellation(time){
  const f=out(time/.307),alpha=1-smooth((time-.114)/.449)
  const radius=.52+.77*f,tilt=.61-f*.63
  a.copy(right).multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt))
  b.copy(up).multiplyScalar(cos(tilt)*.39).addScaledVector(right,-sin(tilt)*.39).addScaledVector(front,.91)
  // Draw the five long chords of a tilted, slowly turning star.
  for(let i=0;i<5;i++){
   const th=i*TAU/5+PI/2-f*.65
   turn(th)
   root.copy(origin).addScaledVector(axis,radius)
   turn(th+TAU*.4)
   tip.copy(origin).addScaledVector(axis,radius)
   tangent.subVectors(tip,root).cross(front).normalize()
   for(let k=0;k<=12;k++){
    const u=k/12
    point.lerpVectors(root,tip,u)
    stroke(!k,point,tangent,.041*(.54+.46*pulse(u)),copper,alpha)
   }
   star(root,right,up,.173,honey,alpha,th)
   glow(root,right,up,.224,honey[3],.57*alpha)
  }
  for(let i=0;i<3;i++){
   const th=TAU*i/3+4*f
   arc(origin,a,b,th,1.91,radius*1.49,.067,copper,alpha,.21)
   arc(origin,a,b,th+.19,1.73,radius*1.62,.016,honey,alpha,.14)
  }
  for(let i=0;i<55;i++){
   turn(i*2.417+time*1.74)
   const d=seed(i)
   tip.copy(origin).addScaledVector(axis,radius*(.58+.92*d))
   tip.y-=time*time*2.8
   if(i%7)drop(tip,edge,axis,.104+.144*d,.024,honey,alpha)
   else star(tip,right,up,.105,copper,alpha,time*7,4)
  }
 }
 function impact(action,t){
  if(action==='volt'&&t<.44)shock(t)
  if(action==='frost'&&t<.581)glacier(t)
  if(action==='bloom'&&t<.796)petals(t)
  if(action==='dusk'&&t<.563)constellation(t)
 }
 function halo(action,t,alpha,charge){
  const r=charge?.33+.049*cos(t*9):.213
  const [ink]=elements[action]
  glow(head,right,up,r*1.57,ink[5],.46*alpha)
  if(action==='volt'){
   for(let i=0;i<3;i++){
    turn(t*8+TAU*i/3)
    root.copy(head).addScaledVector(axis,r*.79).addScaledVector(edge,-r*.78)
    lightning(root,edge,axis,r*1.59,.047,.037,zap,alpha,t*31,0)
   }
  }else if(action==='frost'){
   flake(head,right,up,r*1.31,t*3,alpha,charge)
   arc(head,right,up,t*3,5.84,r*.92,.025,ice,alpha)
  }else if(action==='bloom'){
   for(let i=0;i<5;i++){
    turn(TAU*i/5+t*5)
    root.copy(head).addScaledVector(axis,r*.85)
    petal(root,axis,edge,r*.64,r*.197,rose,alpha)
   }
   arc(head,right,up,-t*8,5.65,r*.93,.026,blush,alpha)
  }else{
   for(let i=0;i<2;i++){
    const th=t*6.43+i*PI
    arc(head,right,up,th,2.57,r*.89,.031,copper,alpha,.084)
    turn(th)
    tip.copy(head).addScaledVector(axis,r)
    star(tip,right,up,r*.42,honey,alpha,th)
   }
  }
 }
 function charge(action,hitter,t,power){
  halo(action,t,1,true)
  if(!hitter)return
  const alpha=.51+.44*power
  base.set(hitter.x,.05,hitter.z)
  const ink=elements[action][0]
  for(let i=0;i<2;i++){
   const sign=i?1:-1
   arc(base,X,Z,i*PI+5*t,2.86,.73,.038,ink,alpha,-.11)
   root.copy(base).addScaledVector(plane,.54*sign)
   root.y+=.073
   if(action==='volt'){
    lightning(root,Y,plane,1.19+power*.88,.127,.034,zap,alpha,13*t+i,2)
   }else if(action==='frost'){
    root.y=1.32+(hitter.y||0)+.81*power
    flake(root,plane,Y,.21+.16*power,t*2.11,alpha)
   }else if(action==='bloom'){
    root.y+=.42-.295*power
    blossom(root,plane,Y,.224+.096*power,sign*t*3,alpha)
   }else{
    root.y=.87+(hitter.y||0)
    arc(root,right,up,sign*t*4,sign*3.1,.43,.027,copper,alpha)
    star(root,right,up,.21,honey,alpha,sign*t*3)
   }
  }
  for(let i=0;i<17;i++){
   const u=fract(seed(i)+t*.86)
   turn(i*2.4+u*4.41,X,Z)
   tip.copy(base).addScaledVector(axis,.45+.35*seed(i+22))
   tip.y+=u*(action==='bloom'?.84:1.88)
   if(action==='dusk')star(tip,right,up,.067,honey,pulse(u),t*3,4)
   else drop(tip,Y,right,.118,.025,ink,alpha*pulse(u))
  }
 }
 function trail(action,time,alpha,path,normal,motion,strafe,grow){
  const [ink,light]=elements[action]
  const volt=action==='volt',iceRun=action==='frost',pink=action==='bloom'
  for(let pass=0;pass<5;pass++){
   const sign=pass%2?1:-1,core=!pass,thin=pass>2
   for(let j=0;j<=48;j++){
    const u=j/48,fall=(1-u)**.72,fade=fall*out(u/.088)*grow
    pathPoint.copy(path[j])
    tangent.subVectors(path[Math.max(0,j-1)],path[Math.min(48,j+1)]).cross(front)
    if(tangent.lengthSq()<.00001)tangent.copy(normal)
    tangent.normalize()
    if(tangent.dot(normal)<0)tangent.negate()
    let width=core?.145:thin?.017:.064
    if(!core){
     let d=.116+.17*pulse(u),z=0
     if(volt){
      const zig=sin(j*2.51+time*27+sign)+.72*sin(j*1.37+time*17)
      d=.116+u*.23+.051*zig
      width*=thin?1:.63
     }else if(iceRun){
      d=.12+u*.179+.064*(u*8%1)
     }else if(pink){
      d=.096+.267*pulse(u)*cos(6*u+time*5)
      z=.19*sin(6*u+time*5)
     }else{
      d=.12+.33*pulse(u)**1.6*(sign>0?1:.47)
      z=.061*sin(u*12)
     }
     pathPoint.addScaledVector(tangent,sign*d*(thin?1.31:1)*grow).addScaledVector(strafe,z*sign*grow)
    }
    const paint=volt?(core?light:ink):thin?light:ink
    stroke(!j,pathPoint,tangent,width*fade,paint,alpha*(core?.51:.97)*(1-u*u))
   }
  }
  for(let i=3;i<46;i+=3){
   const u=i/48,d=seed(i)
   point.copy(path[i]).addScaledVector(normal,(i%2?-1:1)*(.118+.36*d)*grow)
   const opacity=pulse(u)*alpha
   if(volt){
    drop(point,motion,normal,.38,.026,zap,opacity)
   }else if(iceRun){
    facetDir.copy(motion).negate().addScaledVector(normal,(d-.48)*.85).normalize()
    prism(point,facetDir,normal,.156+.199*u,.049,glass,opacity)
   }else if(pink){
    turn(time*4+i)
    petal(point,axis,edge,.068+.105*d,.041,blush,opacity)
   }else{
    star(point,right,up,.05+.088*d,honey,opacity,3*time+i,i%2?4:5)
    drop(point,motion,normal,.188,.019,copper,opacity)
   }
  }
 }
 function landing(action,feet,u,alpha,radius){
  const [ink]=elements[action]
  if(action==='volt'){
   for(let i=0;i<9;i++){
    turn(i*TAU/9,X,Z)
    root.copy(feet).addScaledVector(axis,.157)
    lightning(root,axis,edge,radius*(.61+.46*seed(i)),.147,.038,zap,alpha,i+9*u,1)
   }
  }else if(action==='frost'){
   flake(feet,X,Z,radius,0,alpha)
   for(let i=0;i<10;i++){
    turn(i*TAU/10,X,Z)
    root.copy(feet).addScaledVector(axis,radius*.54)
    offset.copy(Y).addScaledVector(axis,.28+.31*seed(i)).normalize()
    prism(root,offset,right,(.41+.53*seed(i+12))*(1-u),.114,ice,alpha)
   }
  }else if(action==='bloom'){
   blossom(feet,X,Z,radius,1.66*u,alpha)
  }else{
   for(let i=0;i<5;i++){
    const phase=i*TAU/5+2*u
    arc(feet,X,Z,phase,1.23,radius,.061,ink,alpha,-.166,.15)
    turn(phase,X,Z)
    point.copy(feet).addScaledVector(axis,radius)
    point.y+=.23*alpha
    star(point,right,up,.17,honey,alpha,u*5)
   }
  }
 }
 return {charge,impact,halo,trail,landing}
}
