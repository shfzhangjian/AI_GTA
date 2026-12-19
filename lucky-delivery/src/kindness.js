import * as T from 'three'

// Reuse the Blender helmet, face, parked scooter and cat. Limbs can reach each prop independently.
export function kindness(scene,rider,prop,round,tube,box){
 const group=parent=>{let o=new T.Group();parent.add(o);return o}
 const stage=group(scene),camera=new T.PerspectiveCamera(41,1,.04,180)
 stage.position.z=8;stage.visible=false
 const pi=Math.PI,V=(...args)=>new T.Vector3(...args)
 const ball=(g,c,x,y,z,w,h=w,d=w)=>prop(g,c,x,y,z,w,h,d,round)
 const ink=0x24223a,skin=0xffb481,sun=0xffbd0a,cream=0xfff3d6,red=0xf44124
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 const bar=(o,a,b,r)=>{const v=b.clone().sub(a);o.position.lerpVectors(a,b,.5);o.scale.set(r,v.length()+.055,r);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())}
 const shadow=(g,x,z,w=1)=>prop(g,0x45475b,x,.064,z,w,.013,w*.68,tube)
 const seg=(g,c)=>prop(g,c,0,0,0,.1,.2,.1,tube)
 function actor(old){
  const root=group(stage),body=group(root),face=group(body),coat=old?0xc24176:sun
  shadow(root,0,0,1.08)
  ball(body,coat,0,.05,0,.8,.96,.65)
  ball(body,ink,0,-.258,0,.64,.34,.55)
  ball(body,old?0x984561:red,0,.407,0,.68,.198,.63)
  face.position.y=.43
  if(!old){
   const source=rider.getObjectByName('Rider')
   source.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.clone(),keep=[],v=g.attributes.position
    for(let i=0;i<(g.index?.count??v.count);i+=3){
     const ids=[0,1,2].map(j=>g.index?g.index.getX(i+j):i+j)
     if(ids.every(id=>v.getY(id)>.68))keep.push(...ids)
    }
    if(!keep.length){g.dispose();return}
    g.setIndex(keep)
    const m=new T.Mesh(g,o.material)
    m.rotation.y=pi;m.position.y=-.68;face.add(m)
   })
   const tail=prop(body,red,-.38,.36,-.31,.235,.11,.6)
   tail.rotation.y=.72
   prop(body,ink,0,.04,.317,.034,.538,.037)
  }else{
   root.scale.setScalar(.89)
   ball(face,0xd1d4d8,0,.46,-.06,1,.99,.95)
   ball(face,skin,0,.36,.097,.957,.86,.87)
   ball(face,0xc1c9d6,0,.93,-.18,.46,.48,.45)
   for(let k of [-1,1]){
    ball(face,0xd1d4d8,k*.199,.71,.216,.58,.293,.44)
    ball(face,ink,k*.177,.403,.502,.077,.11,.053)
    ball(face,0xff7764,k*.29,.255,.409,.13,.074,.051)
    const glasses=new T.Mesh(new T.TorusGeometry(.145,.018,6,22),new T.MeshLambertMaterial({color:ink}))
    glasses.position.set(k*.18,.385,.528);face.add(glasses)
   }
   prop(face,ink,0,.398,.53,.085,.028,.025)
   ball(face,0xc24242,0,.223,.49,.155,.068,.04)
   for(let i=-1;i<2;i++)ball(body,cream,0,.06+i*.147,.322,.055)
  }
  const limbs=[-1,1].map(k=>({k,thigh:seg(root,ink),leg:seg(root,ink),shoe:ball(root,old?0x542831:red,0,0,0,.245,.18,.39),upper:seg(root,coat),lower:seg(root,coat),hand:ball(root,skin,0,0,0,.193)}))
  function pose(x,z,yaw,pace,moving,crouch,left,right,bow=0){
   root.position.set(x,.065,z);root.rotation.y=yaw
   const lift=Math.abs(Math.sin(pace))*.047*moving
   body.position.set(0,1.04+lift-.5*crouch,.075*crouch)
   body.rotation.x=.34*crouch+bow
   face.rotation.x=.02*crouch+.04*Math.sin(pace)
   for(const a of limbs){
    const k=a.k,s=Math.sin(pace)*k*moving
    const hip=V(.153*k,body.position.y-.22,0)
    const foot=V(.168*k,.095+.15*Math.max(0,Math.sin(pace+pi/2)*k)*moving,.294*s)
    const knee=hip.clone().lerp(foot,.53);knee.z+=.08+.3*crouch
    a.shoe.position.copy(foot);a.shoe.position.z+=.053
    bar(a.thigh,hip,knee,.215);bar(a.leg,knee,foot,.182)
    const shoulder=V(.295*k,.23,0).applyQuaternion(body.quaternion).add(body.position)
    const hand=(k<0?left:right)||V(.455*k,.789+lift,-s*.238+.085)
    const elbow=shoulder.clone().lerp(hand,.49);elbow.x+=.104*k;elbow.z-=.073
    bar(a.upper,shoulder,elbow,.2);bar(a.lower,elbow,hand,.17);a.hand.position.copy(hand)
   }
  }
  return {root,pose,limbs}
 }
 const hero=actor(false),granny=actor(true)
 const cane=group(granny.root)
 prop(cane,0x804128,0,-.445,0,.062,.91,.062,tube);ball(cane,0xbb7845,0,0,0,.22,.102,.1)
 const bag=group(hero.root)
 prop(bag,0x45ad99,0,-.4,0,.45,.49,.33)
 for(const k of [-1,1]){
  prop(bag,cream,k*.12,-.11,0,.036,.265,.042)
  ball(bag,0x82d24a,k*.13,-.15,.02,.21,.32,.175)
 }
 const food=group(stage),crate=group(food)
 crate.position.set(.91,0,.31)
 for(let k of [-1,1]){
  for(let i=0;i<3;i++)prop(crate,0xc57a36,0,.13+i*.13,k*.36,1.21,.104,.058)
  prop(crate,0xf1a341,.575*k,.263,0,.071,.447,.743)
 }
 prop(crate,0xa65c28,0,.087,0,1.16,.075,.713)
 for(let k of [-1,1])prop(crate,0x85442e,.456*k,.274,.375,.08,.466,.049)
 const pieces=Array.from({length:3},(_,i)=>{
  const g=group(food),bun=group(g),fruit=group(g)
  ball(bun,cream,0,0,0,.427,.315,.427)
  for(let k=0;k<6;k++)ball(bun,0xffddac,Math.sin(k*pi/3)*.066,.127,Math.cos(k*pi/3)*.066,.117,.118,.117)
  ball(fruit,0xff8205,0,0,0,.376,.36,.376)
  ball(fruit,0x57ae35,.051,.193,0,.2,.07,.1).rotation.z=.44
  return {g,bun,fruit,shade:shadow(food,0,0,.42)}
 })
 const dog=group(stage),pup=group(dog)
 const tan=0xe98629
 ball(pup,tan,0,.53,0,.56,.566,.888)
 ball(pup,cream,0,.493,.23,.493,.473,.557)
 ball(pup,red,0,.729,.26,.592,.155,.495)
 ball(pup,tan,0,.951,.339,.823,.74,.731)
 ball(pup,cream,0,.855,.56,.687,.405,.446)
 for(let k of [-1,1]){
  prop(pup,tan,.233*k,1.281,.31,.298,.418,.24,new T.ConeGeometry(.5,1,7)).rotation.z=-k*.22
  ball(pup,ink,.17*k,1.013,.679,.072,.084,.073)
  for(let z of [-.25,.25]){ball(pup,tan,k*.16,.324,z,.196,.48,.2);ball(pup,cream,k*.16,.135,z+.037,.19,.155,.24)}
 }
 ball(pup,ink,0,.922,.782,.127,.094,.089)
 ball(pup,0xfa6970,0,.771,.771,.1,.148,.052)
 const tail=ball(pup,tan,0,.76,-.39,.2,.52,.245);shadow(dog,0,0)
 const cord=Array.from({length:34},()=>seg(stage,0xe72823))
 const heartShape=new T.Shape()
 heartShape.moveTo(0,-.55);heartShape.bezierCurveTo(-1.24,.24,-.42,.95,0,.42);heartShape.bezierCurveTo(.42,.95,1.24,.24,0,-.55)
 const hearts=Array.from({length:5},()=>{const o=new T.Mesh(new T.ShapeGeometry(heartShape),new T.MeshBasicMaterial({color:0xff3a62,side:T.DoubleSide}));stage.add(o);return o})
 const bike=group(stage);bike.rotation.y=-1.11;bike.scale.setScalar(.89)
 for(const name of ['Scooter','WheelFront','WheelRear','Mao'])bike.add(rider.getObjectByName(name).clone(true))
 shadow(bike,0,0,1.95)
 return {stage,draw(which,t,aspect){
  stage.visible=true;camera.aspect=aspect;camera.fov=aspect<.84?57:39;camera.updateProjectionMatrix()
  const escort=which===0,collect=which===1||which===3,leash=which===2
  granny.root.visible=cane.visible=bag.visible=escort;food.visible=collect;dog.visible=leash
  for(const c of cord)c.visible=leash
  let focus=0
  const wave=V(.63,1.63+.09*Math.sin(t*17),.23),happy=t>4.18
  bike.position.set(escort?-5.35:-2.47,.065,-.93)
  if(escort){
   const f=ease((t-.46)/3.88),cx=-4.08+8.16*f,pace=f*12*pi
   focus=cx-.11
   const moving=Math.min(1,f*24,(1-f)*24)
   const lead=.59*(1-ease((t-3.9)/.64))
   hero.pose(cx-.51-.87*(1-ease(t/.51)),.1,lead,pace,moving,0,null,V(.422,1.08,.293),happy?.126*Math.sin((t-4.18)*4):0)
   granny.pose(cx+.554,.05,lead*.5,pace,moving,0,V(-.52,1.21,.235),V(.52,.932+.045*Math.sin(pace),.305),.1)
   // Join hands at a common world-space point while their bodies turn.
   const joined=V(cx+.029,.997,.354)
   for(const a of [hero,granny]){
    const limb=a.limbs[a===hero?1:0]
    const hand=joined.clone().sub(a.root.position).applyQuaternion(a.root.quaternion.clone().invert()).divideScalar(a.root.scale.x)
    const weight=ease(t/.5),old=limb.hand.position.clone()
    const elbow=limb.lower.position.clone().multiplyScalar(2).sub(old)
    limb.hand.position.lerp(hand,weight);bar(limb.lower,elbow,limb.hand.position,.17)
   }
   bag.position.copy(hero.limbs[0].hand.position);bag.rotation.x=Math.sin(pace)*.18
   cane.position.copy(granny.limbs[1].hand.position);cane.rotation.x=.16*Math.sin(pace)
  }else if(collect){
   const now=(t-.41)/1.21,idx=Math.min(2,Math.max(0,Math.floor(now))),u=Math.min(1,Math.max(0,now-idx))
   const down=ease(u/.29)-ease((u-.34)/.35),deposit=ease((u-.32)/.45)-ease((u-.83)/.17)
   const x=-.25-.82*(1-ease(t/.53))
   const hand=V(.31-.64*down+.31*deposit,.79-.548*down+.122*deposit,.643-.2*deposit)
   hero.pose(x,0,.0,t*10,1-ease(t/.49),down,down>.03?V(-.36,.247+.532*(1-down),.639):null,happy?wave:hand)
   for(let i=0;i<3;i++){
    let a=pieces[i],v=now-i
    a.bun.visible=which===1;a.fruit.visible=!a.bun.visible
    const start=V(-.61-(i+1)*.48,.263,.64+i*.096)
    const end=V(.543+.358*i,.495,.34)
    const roll=ease((v+.39)/.69)
    a.g.position.copy(start).lerp(V(x-.36,.264,.64),roll)
    a.g.rotation.z=-roll*5
    if(v>.29&&v<.79){
     a.g.position.set(x+hand.x,hand.y-.033,hand.z)
    }else if(v>=.79){
     a.g.position.set(.368,.88,.444).lerp(end,ease((v-.79)/.21))
     a.g.position.y+=Math.sin(pi*ease((v-.79)/.21))*.17
    }
    a.shade.visible=v<.78;a.shade.position.x=a.g.position.x;a.shade.position.z=a.g.position.z
   }
  }else{
   const f=ease((t-.52)/3.24),a=(1-f)*pi*4.4
   const hx=-.52-.82*(1-ease(t/.7)),hz=.05
   const hand=V(.47+.285*Math.cos(a),.666+.25*Math.sin(a)+.27*f,.314+.24*Math.sin(a))
   hero.pose(hx,hz,.14,t*10,1-ease(t/.7),.57*(1-f),happy?V(-.65,1.57,.33):null,hand)
   dog.position.set(.67+.36*f,.06,.05);pup.rotation.y=-.54+.27*Math.sin(t*5);tail.rotation.z=.76*Math.sin(t*18)
   pup.position.y=f*Math.max(0,Math.sin((t-3)*11))*.25
   const from=hand.clone().applyQuaternion(hero.root.quaternion).add(hero.root.position)
   let last=from
   cord.forEach((c,i)=>{
    const r=(i+1)/cord.length,b=(1-r)*a
    const pos=V(dog.position.x-.47*Math.cos(b),.34+r*.39+pup.position.y,dog.position.z+.5*Math.sin(b))
    const collar=V(0,.74,.31).applyQuaternion(pup.quaternion).add(dog.position);collar.y+=pup.position.y
    pos.lerp(collar,ease((r-.88)/.12)).lerp(from,1-ease(r/.15))
    pos.lerp(from.clone().lerp(collar,r).add(V(0,-.21*Math.sin(pi*r),0)),f)
    bar(c,last,pos,.039);last=pos
   })
  }
  hearts.forEach((o,i)=>{
   const q=(t-3.96-i*.095)/.84;o.visible=q>=0&&q<1
   o.position.set(focus+(i-2)*(.38+.22*q),2.02+q*1.25,.48)
   o.scale.setScalar(.246*Math.sin(Math.PI*q));o.rotation.z=(i-2)*.19
  })
  const distance=aspect<.84?Math.max(5,2.04/aspect):5.4
  camera.position.set(focus+.36*Math.cos(t*.73),2.28+.34*Math.sin(.65*t),8+distance)
  camera.lookAt(focus,1.11,8)
  return camera
 }}
}
