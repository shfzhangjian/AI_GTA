import * as T from 'three'

const V=(...a)=>new T.Vector3(...a)
const {sin,cos,PI}=Math, tau=2*PI
const sat=x=>Math.min(1,Math.max(0,x))
const ease=x=>1-(1-sat(x))**3
const bell=u=>Math.max(0,sin(PI*u))
const seed=i=>((sin(i*137.77+55.49)*8942.71)%1+1)%1
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const colors=list=>list.map(c=>new T.Color(c))
// The outer edge breaks into a white crest. The inner edge stays deep blue
// and translucent so that the two sides remain distinct against pale sand.
const tide=colors([0x0065e0,0x003fca,0x008dfd,0x07f9ff,0xf0ffff,0x4effff,0x33cfff])
const foam=colors([0x00aaff,0x0077fc,0x00eaff,0x84ffff,0xffffff,0xe6ffff,0x58faff])
const bolt=colors([0xffbe14,0xff7d00,0xffcb13,0xfff38b,0xffffff,0xffe646,0xffa300])
const sand=colors([0xc16621,0xad6829,0xe7943e,0xffcf79,0xfff9d6,0xffdf94,0xffcd86])
const profile=[-1.9,-1,-.62,.23,.55,.91,1.8]
const opacity=[0,.55,.93,.97,1,.83,0]

// All spray, streaks and lightning share a single dynamic mesh. No textures,
// timers or independent particle simulation, so a paused replay holds still.
export function makeBrush(scene){
 const geometry=new T.BufferGeometry()
 const capacity=16384, stride=profile.length
 const attr=(type,size)=>new T.BufferAttribute(type,size).setUsage(T.DynamicDrawUsage)
 const positions=attr(new Float32Array(capacity*3),3)
 const colors=attr(new Float32Array(capacity*4),4)
 const indices=attr(new Uint16Array(capacity*6),1)
 geometry.setAttribute('position',positions)
 geometry.setAttribute('color',colors)
 geometry.setIndex(indices)
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,
  depthWrite:false,forceSinglePass:true,fog:false,toneMapped:false})
 const mesh=new T.Mesh(geometry,material)
 mesh.name='潮汐重炮'
 mesh.frustumCulled=false
 mesh.renderOrder=4
 mesh.visible=false
 scene.add(mesh)
 let n=0,k=0,alpha=1,mask=null,previous=0
 function begin(strength,visibility=null){n=k=previous=0;alpha=strength;mask=visibility}
 function flush(){
  geometry.setDrawRange(0,k)
  mesh.visible=k>0
  if(!k)return
  for(const a of [positions,colors,indices]){
   a.clearUpdateRanges()
   a.addUpdateRange(0,a===indices?k:n*a.itemSize)
   a.needsUpdate=true
  }
 }
 function vertex(p,dir,d,c,a){
  const x=p.x+d*dir.x,y=p.y+d*dir.y,z=p.z+d*dir.z
  if(mask)a*=mask(x,y,z)
  positions.setXYZ(n,x,y,z)
  colors.setXYZW(n++,c.r,c.g,c.b,sat(a*alpha))
 }
 function tri(a,b,c){
  indices.array[k++]=a;indices.array[k++]=b;indices.array[k++]=c
 }
 function stroke(first,p,dir,w,palette,a){
  const start=n
  for(let i=0;i<stride;i++)vertex(p,dir,w*profile[i],palette[i],a*opacity[i])
  // Drops and facets may be added between two samples of one ribbon.
  if(!first)for(let i=0;i<stride-1;i++){
   tri(previous+i,start+i,start+i+1);tri(previous+i,start+i+1,previous+i+1)
  }
  previous=start
 }
 // Diamond-shaped droplets and streaks with a bright, slightly off-centre specular.
 function drop(p,along,across,length,width,palette,a){
  const j=n
  vertex(p,along,-length,palette[1],0)
  vertex(p,across,-width,palette[2],a*.88)
  vertex(p,along,length*.54,palette[5],a*.34)
  vertex(p,across,width,palette[5],a*.8)
  vertex(p,along,.11*length,palette[4],a)
  for(let i=0;i<4;i++)tri(j+i,j+4,j+(i+1)%4)
 }
 const dir=V()
 function glow(p,right,up,r,c,a){
  const j=n
  vertex(p,dir,0,c,a)
  for(let i=0;i<28;i++){
   const phase=tau*i/28
   dir.copy(right).multiplyScalar(cos(phase)).addScaledVector(up,sin(phase))
   vertex(p,dir,r,c,0)
   tri(j,j+i+1,j+1+(i+1)%28)
  }
 }
 function facet(a,b,c,ink,edge,alpha){
  const j=n
  vertex(a,dir,0,ink,alpha)
  vertex(b,dir,0,edge,alpha*.5)
  vertex(c,dir,0,edge,alpha*.17)
  tri(j,j+1,j+2)
 }
 return {begin,flush,stroke,drop,glow,facet}
}

export function createSurge(scene,brush=makeBrush(scene)){
 const {begin,flush,stroke,drop,glow}=brush
 const head=V(),source=V(),ground=V(),right=V(),up=V(),front=V(),sight=V(),delta=V(),eye=V()
 const radius=V(),tangent=V(),p=V(),q=V(),r=V(),s=V()
 const history=Array.from({length:96},()=>({at:0,pos:V()}))
 let stamp=-Infinity,previous=-Infinity,count=0
 function clear(){
  stamp=previous=-Infinity;count=0
  begin(0);flush()
 }
 function clipNear(x,y,z){
  const d=(eye.x-x)*front.x+(eye.y-y)*front.y+(eye.z-z)*front.z
  return sat((d-.55)/.85)
 }
 function polar(angle,a=right,b=up){
  radius.copy(a).multiplyScalar(cos(angle)).addScaledVector(b,sin(angle))
  tangent.copy(b).multiplyScalar(cos(angle)).addScaledVector(a,-sin(angle))
 }
 function glint(center,size,ink,alpha){
  drop(center,up,right,size,size*.175,ink,alpha)
  drop(center,right,up,size*.72,size*.12,ink,alpha)
 }
 // Keep a ball-sized aperture in front-facing ribbons. Otherwise the player
 // loses the ball in the first turn of the helix on a down-the-line spike.
 function clearance(center){
  delta.subVectors(center,head)
  const depth=delta.dot(sight)
  if(depth>=0)return 1
  const dist=Math.sqrt(Math.max(0,delta.lengthSq()-depth*depth))
  const u=sat((dist-.095)/.155)
  return .06+.94*u*u*(3-2*u)
 }
 function wave(center,a,b,angle,sweep,rad,width,ink,alpha,wobble=0,rise=0){
  const segments=Math.max(12,Math.ceil(Math.abs(sweep)*9))
  for(let i=0;i<=segments;i++){
   const u=i/segments,th=angle+u*sweep
   polar(th,a,b)
   const ripples=sin(4*th-angle)+.43*sin(th*9)
   p.copy(center).addScaledVector(radius,rad*(1+wobble*ripples))
   p.y+=rise*u
   stroke(!i,p,radius,width*(1+.16*ripples)*bell(u)**.66,ink,alpha*(center===source?clearance(p):1))
  }
 }
 function windup(t,time,hitter){
  const charge=Number.isFinite(time)?ease((time+.6)/.6):.47
  const turn=6*t+charge*1.75
  const rad=.285+.095*charge+.025*cos(8*t)-.155*ease((time+.13)/.13)
  glow(head,right,up,rad*1.7,tide[3],.42)
  for(let i=0;i<2;i++){
   const angle=turn+PI*i
   wave(head,right,up,angle,2.85,rad,.05+.035*charge,tide,.93,.055)
   wave(head,right,up,angle+.66,1.6,rad*1.26,.013,foam,.88)
   polar(angle)
   q.copy(head).addScaledVector(radius,rad)
   glint(q,.15,bolt,1)
  }
  // A skew orbit periodically passes behind the ball.
  r.copy(up).multiplyScalar(.46).addScaledVector(front,.89)
  wave(head,right,r,-turn,4.7,rad*1.38,.019,bolt,.99,.085)
  for(let i=0;i<19;i++){
   const u=(seed(i)+t*1.36)%1
   polar(turn*.53+i*2.4)
   q.copy(head).addScaledVector(radius,rad+.62*(1-u)**2)
   drop(q,tangent,radius,.04+.11*u,.022,i%3?foam:bolt,bell(u))
  }
  if(!hitter)return
  const a=turn*.83+(hitter.yaw||0)
  ground.set(hitter.x,.045,hitter.z)
  const lift=.28+(hitter.y||0)*.93+.65*charge
  for(let i=0;i<2;i++){
   wave(ground,X,Z,a+i*PI,2.98,.69,.05,tide,.72,.045)
   wave(ground,X,Z,a+i*PI-.44,3.43,.63,.073,tide,.56,.07,lift)
  }
  wave(ground,X,Z,-a,2.9,.83,.017,bolt,.97)
  for(let i=0;i<16;i++){
   const u=(seed(i)+t*.94)%1
   polar(a+i*2.4,X,Z)
   p.copy(ground).addScaledVector(radius,.6+.32*seed(i+74))
   p.y+=u*lift*1.28
   drop(p,up,right,.076+.058*u,.024,i%4?foam:bolt,.85*bell(u))
  }
 }

 function impact(time){
  const u=sat(time/.355),burst=ease(u),fade=1-u*u
  const rad=.23+1.27*burst
  glow(source,right,up,rad*1.1,foam[4],.55*(1-u)**3)
  for(let i=0;i<3;i++){
   const angle=2.09*i+burst*1.42
   wave(source,right,up,angle,1.97,rad,.093*fade+.016,tide,fade,.052)
   wave(source,right,up,angle-.56,1.35,rad*1.13,.025,foam,fade)
   wave(source,right,up,angle+.4,1.6,rad*.82,.021,bolt,fade)
  }
  // Long radial brush marks leave a clear opening at the contact point.
  for(let i=0;i<38;i++){
   polar(i*2.4+.12*burst)
   const d=.32+.89*seed(i),size=(.085+.41*seed(i+95))*fade
   q.copy(source).addScaledVector(radius,.2+size+.98*burst*d)
   drop(q,radius,tangent,size,.016+.039*seed(i+81),i%4?foam:bolt,fade*clearance(q))
   if(i%4===0)glint(q,.2*fade,bolt,fade*clearance(q))
  }
  // Forking gold discharges. Stable tips, oscillating kinks, no frame noise.
  for(let i=0;i<5;i++){
   polar(.3+tau*i/5+.23*seed(i))
   for(let j=0;j<=10;j++){
    const x=j/10,off=.12*sin(j*15+i*7+time*24)*bell(x)
    p.copy(source).addScaledVector(radius,.24+x*(rad*.88+.64))
    p.addScaledVector(tangent,off+.12*sin(x*5+i))
    stroke(!j,p,tangent,(.038-.025*x)*fade,bolt,fade*(1-x*x)*clearance(p))
    if(j===5)q.copy(p)
   }
   for(let j=0;j<=4;j++){
    p.copy(q).addScaledVector(radius,.105*j).addScaledVector(tangent,.077*j+.03*sin(j*5))
    stroke(!j,p,tangent,(4-j)*.005,bolt,fade*clearance(p))
   }
  }
 }

 // Samples are indexed by simulation time, not render frames. This keeps the
 // wake equally long through bullet time, freezes and changes of replay speed.
 function remember(t,center){
  if(count&&history[count-1].at===t){history[count-1].pos.copy(center);return}
  if(count>1&&t-history[count-2].at<1/180)count--
  if(count===history.length||count>2&&history[1].at<t-.28){
   const old=history.shift();history.push(old);count--
  }
  const a=history[count++]
  a.at=t;a.pos.copy(center)
 }
 const axis=V(),across=V(),vertical=V(),line=V(),normal=V(),probe=V()
 function wake(time,alpha){
  if(count<2)return
  const last=history[count-1],span=Math.min(.255,last.at-history[0].at)
  axis.subVectors(last.pos,history[0].pos)
  if(axis.lengthSq()<.001||span<=0)return
  axis.normalize()
  across.crossVectors(axis,Math.abs(axis.y)>.96?Z:Y).normalize()
  vertical.crossVectors(across,axis)
  normal.crossVectors(axis,front)
  if(normal.lengthSq()<.001)normal.copy(right)
  normal.normalize()
  const width=1.16-Math.min(.35,.4*Math.abs(front.dot(axis)))
  const grow=ease(span/.06)
  for(let pass=0;pass<6;pass++){
   const electric=pass===5,core=pass===0,thread=pass>=3
   const ink=core?tide:electric?bolt:thread?foam:tide
   const parts=electric?40:62
   let index=count-1
   for(let j=0;j<=parts;j++){
    const u=j/parts,age=u*span,at=last.at-age
    while(index>1&&history[index-1].at>at)index--
    const a=history[index-1],b=history[index]
    line.lerpVectors(a.pos,b.pos,sat((at-a.at)/Math.max(.00001,b.at-a.at)))
    const taper=(1-u)**.7*ease(age/.02)
    const spin=age*51-time*15+(pass%2)*PI
    const phase=spin+(electric?1.53+.18*sin(j*2.66+time*27):thread?.31:0)
    polar(phase,across,vertical)
    const rad=(.136+.165*sin(PI*u))*(1-.62*u)*(thread?1.26:1)
    p.copy(line).addScaledVector(radius,core?0:rad)
    if(!core){
     // Project ribbon width towards the viewer even for end-on shots.
     probe.copy(axis).multiplyScalar(-18).addScaledVector(tangent,rad*51)
     s.crossVectors(probe,front)
     if(s.lengthSq()<.0001)s.copy(normal)
     s.normalize()
    }
    const w=core?.173:electric?.029:thread?.016:.089
    stroke(!j,p,core?normal:s,w*taper*width,ink,alpha*grow*(core?.54:.97)*(1-u*u)*clearance(p))
    if(pass===1||pass===2){
     if(j%5===2){
      q.copy(line).addScaledVector(radius,rad+seed(j+22*pass)*.22)
      drop(q,axis,normal,.11+.1*seed(j),.032*taper,(j+pass)%3?foam:bolt,alpha*grow*bell(u)*clearance(q))
     }
    }
   }
  }
 }
 function splash(age){
  const u=sat(age/.64),fade=1-u*u,run=ease(u)
  const rad=.21+1.49*run
  glow(ground,right,up,(.5+run)*.86,bolt[4],.4*fade)
  for(let i=0;i<3;i++){
   const angle=i*tau/3+run
   wave(ground,X,Z,angle,2.01,rad,.1*fade,tide,fade*.84,.067)
   wave(ground,X,Z,angle-.53,1.56,rad*1.1,.033*fade,bolt,fade)
  }
  for(let i=0;i<14;i++){
   polar(i*2.4,X,Z)
   const h=.28+.67*seed(i),d=.63+.84*seed(i+28)
   for(let j=0;j<=10;j++){
    const v=j/10,x=sat((u*1.4-.18+.47*v)*(.74+.38*seed(i+32)))
    p.copy(ground).addScaledVector(radius,d*x)
    p.y+=h*4*x*(1-x)
    stroke(!j,p,tangent,(.055+.072*h)*bell(v)**.65,i%3===0?sand:tide,fade*(1-x))
   }
  }
  // A ballistic fan of heavier sand clumps and smaller sparkling spray.
  for(let i=0;i<78;i++){
   const v=sat(u*(1+.76*seed(i+41)))
   if(v>=1)continue
   polar(2.4*i,X,Z)
   p.copy(ground).addScaledVector(radius,(.56+1.46*seed(i+12))*v)
   p.y+=4*v*(1-v)*(.19+.96*seed(i))
   q.copy(radius).addScaledVector(Y,2.8*(1-2*v)).normalize()
   s.crossVectors(front,q).normalize()
   const h=.039+.083*seed(i+66)
   drop(p,q,s,h,h*.41,i%4<2?sand:i%4===2?foam:bolt,1-v*v)
   if(i%9===0)glint(p,.14*(1-v),foam,fade)
  }
 }
 function update({t,ball,hitter,powerTime=Infinity,camera,charging=false,intensity=1,landing,anchor}){
  const finite=Number.isFinite(powerTime)
  const loading=finite?powerTime<0:charging
  const landed=landing&&t>=landing.t
  const age=landed?t-landing.t:Infinity
  if(!ball||!camera||intensity<=0||(!loading&&(!finite||powerTime>1.3)&&age>.64)){
   clear();return
  }
  if(t<stamp||t-stamp>.17||powerTime<previous-.001)clear()
  head.copy(ball)
  eye.copy(camera.position)
  sight.subVectors(head,eye).normalize()
  right.copy(X).applyQuaternion(camera.quaternion)
  up.copy(Y).applyQuaternion(camera.quaternion)
  front.copy(Z).applyQuaternion(camera.quaternion)
  begin(intensity,clipNear)
  if(loading){
   count=0;source.copy(head)
   windup(t,finite?powerTime:-Infinity,hitter)
  }else if(finite){
   if(!count){
    if(anchor)source.copy(anchor)
    else if(previous>=0||!Number.isFinite(previous))source.copy(head)
    else source.lerp(head,sat(-previous/(powerTime-previous)))
    if(powerTime>0&&powerTime<.08)remember(t-powerTime,source)
   }
   if(!landed)remember(t,head)
   else if(history[count-1]?.at<landing.t)remember(landing.t,landing)
   if(powerTime<.355)impact(powerTime)
   const fade=landed?1-ease(age/.23):1-ease((powerTime-.54)/.33)
   if(fade>0){
    wake(powerTime,fade)
    if(!landed){
     glow(head,right,up,.39,foam[3],.62*fade)
     wave(head,right,up,powerTime*18,4.92,.19,.03,foam,.92*fade,.08)
     wave(head,right,up,-powerTime*25,2.54,.22,.018,bolt,fade)
    }
   }
  }
  if(age<=.64){
   ground.set(landing.x,.051,landing.z)
   splash(age)
  }
  flush()
  stamp=t;previous=powerTime
 }
 return {update,clear}
}
