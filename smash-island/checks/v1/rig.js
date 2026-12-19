import * as T from 'three'
const V=T.Vector3,Q=T.Quaternion,down=new V(0,-1,0),axis=new V(-1,0,0)
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp, smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const pi=Math.PI

// All IK targets use player space, facing +Z. Right hand is at -X.
export function createRig(id,j){
 const facing=j?1:-1, root=new T.Group()
 root.name='ARM_'+['Ember','Milu','Bamboo'][id]
 root.rotation.y=j?0:pi
 const bones=[]
 function bone(parent,name,x=0,y=0,z=0){
   const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b
 }
 const pelvis=bone(root,'root',0,.68),spine=bone(pelvis,'spine_01'),chest=bone(spine,'spine_02',0,.27)
 const head=bone(chest,'neck',0,.77),tail=bone(pelvis,'tail',0,0,-.26)
 const ears=[-1,1].map(n=>bone(head,n<0?'R_ear':'L_ear',n*.34,.36))
 function chain(n,leg){
  const name=(n<0?'R_':'L_')+(leg?'leg_':'arm_'),len=leg?.354:.423
  const socket=leg?pelvis:bone(chest,(n<0?'R':'L')+'_clavicle',n*.13,.206)
  const upper=bone(socket,name+'upper',n*(leg?.205:.19))
  const lower=bone(upper,name+'lower',0,-len)
  const end=bone(lower,(n<0?'R_':'L_')+(leg?'foot':'hand'),0,-len)
  const toe=leg?bone(end,(n<0?'R':'L')+'_toe',0,-.065,.12):null
  return {n,socket,upper,lower,end,toe,len}
 }
 const arms=[chain(-1,false),chain(1,false)],legs=[chain(-1,true),chain(1,true)]
 const grip=bone(arms[0].end,'racket_socket'),face=bone(grip,'strings',-.88)
 grip.scale.setScalar(id===2?1.16:1)
 root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 const bindMatrix=root.matrixWorld.clone()
 // A continuous, two-influence skin over each elbow/knee. Cuffs and shoes
 // are rigid attachments so their shape is preserved by the same skeleton.
 function skin(limb,radius,material){
   const {len,upper,lower}=limb
   const g=new T.CylinderGeometry(radius*.84,radius,2*len,14,16,true)
   const pos=g.attributes.position, weights=[],indices=[]
   const start=upper.getWorldPosition(new V()).applyMatrix4(bindMatrix.clone().invert())
   for(let k=0;k<pos.count;k++){
    const y=pos.getY(k),w=smooth(-.14,.14,-y)
    const radiusScale=1+.08*Math.cos(y*14)
    pos.setXYZ(k,start.x+pos.getX(k)*radiusScale,start.y+y-len,start.z+pos.getZ(k)*radiusScale)
    weights.push(1-w,w,0,0);indices.push(bones.indexOf(upper),bones.indexOf(lower),0,0)
   }
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
   g.computeVertexNormals()
   const mesh=new T.SkinnedMesh(g,material);root.add(mesh)
   mesh.bind(skeleton,bindMatrix);mesh.frustumCulled=false
   return mesh
 }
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
 function pose(p,b,time){
   root.position.set(p.x,0,p.z)
   root.updateWorldMatrix(true,false);rootInverse.copy(root.matrixWorld).invert()
   const a=p.stroke,phase=a?time-a.at:-1,serve=!!a?.serve
   const aimX=a?(a.relativeX??(a.x-p.x)*facing):-1,aimY=a?a.y:1
   const side=a?.side||-1
   const load=smooth(serve?-.56:-.32,-.115,phase)*(1-smooth(-.115,0,phase))
   const impact=a?.readyOnly?0:smooth(serve?-.225:-.135,0,phase)*(1-smooth(.015,.20,phase))
   const finish=a?.readyOnly?0:smooth(0,.15,phase)*(1-smooth(.18,.52,phase))
   const playing=load+impact+finish
   const high=smooth(1.56,2.32,aimY),low=1-smooth(.28,.9,aimY)
   const dash=smooth(0,.08,p.dashAge)*(1-smooth(.15,.38,p.dashAge))
   const reach=smooth(.85,1.86,Math.abs(aimX)),lunge=reach*impact
   const step=p.stride,run=p.run,dx=p.hx*facing,dz=p.hz*facing
   const pace=Math.cos(step), rise=Math.abs(Math.sin(step))
   const jump=(serve?.33:.23)*high*smooth(-.14,-.01,phase)*(1-smooth(.015,.26,phase))
   const squat=.085*load+.11*impact*low+.073*run+.118*dash+.1*lunge
   const lean=clamp(dx*(.18*run+.25*dash)+side*lunge*.51,-.63,.63)
   const turn=Math.atan2(dx,Math.max(.37,dz))*run*.89
   const swingYaw=side*(.97*load-.78*finish)+impact*(side>0?1.16:.18)
   const yaw=turn*(1-.8*playing)+swingYaw+.12*pace*run
   const breathe=Math.sin(4.3*time)*.019
   const slide=side*lunge*(.215+(p.longReach?.14:0)+dash*.19)
   pelvis.position.set(slide+.042*run*pace,.694+breathe-squat+jump+run*rise*.09,.04+impact*.07)
   pelvis.rotation.set(.035,turn*.4+.21*swingYaw,-lean*.3,'YXZ')
   spine.rotation.set(.12+.13*run+.17*dash+.29*low*impact-.22*high*load,.37*yaw,-lean*.39,'YXZ')
   chest.rotation.set(.05*finish,.42*yaw-.18*turn,-lean*.32+side*load*.11,'YXZ')
   tail.rotation.set(.18*Math.sin(step*2)*run-.32*jump,.34*Math.sin(5*time)+.4*lean,.12*Math.sin(7*time))
   const gazeX=clamp((b.x-p.x)*facing*.18+turn*.32,-.95,.95)
   const gazeY=clamp((1.8-b.y)*.17,-.55,.26)
   orient(head,euler(gazeY,gazeX,-.15*lean))
   ears.forEach((ear,k)=>ear.rotation.x=-run*(.23+.15*Math.sin(step*2+k*.45))-.18*dash+.046*Math.sin(time*5+k))
   for(let k=0;k<2;k++){
     const l=legs[k],n=l.n,cycle=step+k*pi,lift=Math.max(0,-Math.sin(cycle))
     const lead=dx*n>0
     const spread=.34+.09*load+.075*impact+.14*(lead?1:-.24)*dash+.19*lunge
     // Stance advances linearly opposite travel. The other foot swings clear.
     const u=(cycle%(2*pi))/pi
     const stride=(u<1?.435-.87*u:-.435*Math.cos((u-1)*pi))*run*(1-.71*lunge)
     let x=n*spread+dx*stride+slide*.77
     let z=dz*stride+.11*n+.12*impact*n*side-lift*.19*run-.17*n*dx*run
     const y=.132+jump+run*lift*.256*(1-lunge)+(lead?0:.12*dash)
     const ankle=vec(x,y,z)
     const kneePole=vec(.26*n+.73*dx*run,.12,1)
     solve(l,ankle,kneePole,euler(lift*run*.67+.23*jump,turn*.76+n*.23,.04*lean))
     l.toe.rotation.x=-.42*lift*run
   }
   // Follow the predicted intercept, then carry the racket through the shot.
   const shoulder=local(arms[0].upper),length=.88*grip.scale.x
   const center=vec(aimX,aimY,a?(a.relativeZ??(a.z-p.z)*facing)-.167:.7)
   const delta=center.clone().sub(shoulder)
   const radial=Math.hypot(delta.x,delta.y)
   let theta=Math.atan2(delta.y,delta.x)
   if(radial<length*.83){
     const turnToward=aimX>-.52?1:-1
     theta=turnToward>0?Math.asin(clamp(delta.y/length,-.79,.79)):pi-Math.asin(clamp(delta.y/length,-.79,.79))
   }
   const axisHit=vec(Math.cos(theta),Math.sin(theta),0)
   const hit=center.clone().addScaledVector(axisHit,-length)
   let wrist=vec(-.70,.985+.19*run*pace+.1*breathe,.405-.23*run*pace)
   let shaft=vec(-.78,.60,.24).normalize()
   function blend(hand,direction,w){
    if(!w)return
    wrist.lerp(hand,w)
    const q=new Q().setFromUnitVectors(shaft,direction.normalize())
    shaft.applyQuaternion(new Q().slerp(q,w))
   }
   blend(serve?vec(-.75,1.54,-.19):vec(side*.87,.88+.45*high,side>0?.32:-.23),serve?vec(.18,-.63,-1):vec(side,.46,-.56),load)
   blend(hit,axisHit,impact)
   blend(serve?vec(.15,.94,.72):vec(-side*.55,1.33+.14*(a?.kind==='lob'),.64),vec(-side*.87,serve?-.53:.69,.27),finish)
   const wristQ=euler(0,0,Math.atan2(-shaft.y,-shaft.x))
   const swingAxis=axis.clone().applyQuaternion(wristQ)
   wristQ.premultiply(new Q().setFromUnitVectors(swingAxis,shaft))
   // Keep the string bed square through contact, roll the wrist on release.
   wristQ.multiply(new Q().setFromAxisAngle(axis,.45*load-.82*finish+.15*run*(1-impact)))
   solve(arms[0],wrist,vec(-.59,-1,-.32),wristQ)
   let free=vec(.7,.94-.18*run*pace,.32+.25*run*pace)
   if(p.waiting)free.set(.93,1.14,.36)
   if(serve)free.lerp(vec(.93,1.14,.36),1-smooth(-.58,-.36,phase))
   free.lerp(serve?vec(.78,1.86,.36):vec(-side*.65,1.26,.56),load)
   free.lerp(vec(.8,.92,.14),impact)
   free.lerp(vec(.67,1.04,-.36),finish)
   solve(arms[1],free,vec(.47,-.91,-.32),new Q())
   root.updateMatrixWorld(true)
 }
 function touches(b){
   const v=face.worldToLocal(new V(b.x,b.y,b.z))
   const distance=Math.abs(v.z)*grip.scale.x
   return distance<=.187 && (v.x/.495)**2+(v.y/.39)**2<=1
 }
 return {root,bones,skeleton,pelvis,spine,chest,head,ears,tail,arms,legs,grip,face,skin,pose,touches}
}
