import {InstancedMesh,DynamicDrawUsage,Matrix4} from 'three'

const clamp=(a,min,max)=>Math.max(min,Math.min(a,max))
const centered=a=>Math.atan2(Math.sin(a),Math.cos(a))
const frame=new Matrix4()
const motion=new WeakMap()

// One draw for all wheel hubs and one for the two moving belts. The assemblies
// are cached, but every vehicle receives its own instance buffer and odometer.
export function installGear(root,g){
  root.userData.gear=g
  const replace=(name,count)=>{
    const source=root.getObjectByName(name)
    const mesh=new InstancedMesh(source.geometry,source.material,count)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.name=name
    mesh.castShadow=mesh.receiveShadow=true
    root.remove(source)
    root.add(mesh)
  }
  replace('wheels',2*g.stations.length)
  if(g.links)replace('shoes',2*g.links)
  const data=setup(root,g)
  draw(data,g)
  for(const node of [data.wheels,data.shoes])if(node){
    node.computeBoundingSphere()
    node.boundingSphere.radius+=.58
  }
}

export function disposeGear(root){
  root.traverse(n=>{if(n.isInstancedMesh&&(n.name==='wheels'||n.name==='shoes'))n.dispose()})
}

function setup(root,g){
  root.rotation.order="YXZ"
  const n=g.stations.length
  const data={
    x:root.position.x,z:root.position.z,yaw:root.rotation.y,time:null,
    wheels:root.getObjectByName('wheels'),shoes:root.getObjectByName('shoes'),
    travel:[0,0],spin:[0,0],stop:new Float64Array(2*n),turn:0,speed:0,lean:0,nod:0,
    heave:0,dirty:true,
  }
  motion.set(root,data)
  return data
}

// A compact YXZ matrix for an axle steered about Y, then spun about local X.
function place(mesh,index,x,y,z,steer,spin){
  const a=Math.cos(spin),b=Math.sin(spin),c=Math.cos(steer),d=Math.sin(steer)
  const m=mesh.instanceMatrix.array,i=index*16
  m[i]=c; m[i+1]=0; m[i+2]=-d
  m[i+4]=b*d; m[i+5]=a; m[i+6]=b*c
  m[i+8]=a*d; m[i+9]=-b; m[i+10]=a*c
  m[i+12]=x; m[i+13]=y; m[i+14]=z
}

function draw(d,g){
  const n=g.stations.length
  for(let side=0;side<2;side++){
    const sign=side*2-1,x=sign*g.axle,advance=d.travel[side]
    for(let j=0;j<n;j++){
      const i=side*n+j,z=g.stations[j]
      const spin=sign*d.spin[side]
      const steer=j>1?d.turn*(j===3?1:.45):0
      const y=(g.links?.5*g.h:g.radius)+d.stop[i]
      place(d.wheels,i,x,y,z,(side?0:Math.PI)+steer,spin)
    }
    if(!g.links)continue
    // A link on the lower run travels backwards in local space. Its contact
    // point therefore stays planted in the world as the hull rolls forwards.
    const run=g.run,half=run*.5,r=g.h*.5-.05
    const arc=Math.PI*r
    for(let i=0;i<g.links;i++){
      const s=(advance+i*g.loop/g.links+g.loop)%g.loop
      let angle,z
      if(s<run){angle=0;z=half-s}
      else if(s<run+arc){angle=(s-run)/r;z=-half-r*Math.sin(angle)}
      else if(s<2*run+arc){angle=Math.PI;z=-half+s-run-arc}
      else{angle=Math.PI+(s-2*run-arc)/r;z=half-r*Math.sin(angle)}
      const t=clamp((z+half)*(n-1)/run,0,n-1)
      const k=Math.min(n-2,Math.floor(t)),idx=side*n+k
      const offset=d.stop[idx+1]-d.stop[idx]
      const y=.5*g.h-r*Math.cos(angle)+d.stop[idx]+offset*(t-k)
      if(t>0&&t<n-1)angle-=Math.atan(offset*(n-1)/run)
      place(d.shoes,side*g.links+i,x,y,z,0,angle)
    }
  }
  d.wheels.instanceMatrix.needsUpdate=true
  if(d.shoes)d.shoes.instanceMatrix.needsUpdate=true
  d.dirty=false
}

// Fit the chassis to both wheel rows. A trench under just one wheel must not
// drag the entire chassis into it. Unsprung wheels follow the residual height.
function support(root,g,d,height){
  const {x,z}=root.position,scale=root.scale.x
  const sin=Math.sin(root.rotation.y),cos=Math.cos(root.rotation.y)
  const track=g.axle*scale,front=g.stations.at(-1)*scale,rear=g.stations[0]*scale
  const sample=(a,b)=>height(x+cos*a+sin*b,z-sin*a+cos*b)
  const leftFront=sample(-track,front),rightFront=sample(track,front)
  const leftRear=sample(-track,rear),rightRear=sample(track,rear)
  const f=(leftFront+rightFront)*.5,r=(leftRear+rightRear)*.5
  const grade=(f-r)/(front-rear)
  const bank=(rightFront+rightRear-leftFront-leftRear)/(4*track)
  const pitch=clamp(-Math.atan(grade),-.48,.48)
  root.rotation.x=pitch+d.nod
  root.rotation.z=clamp(Math.atan(bank*Math.cos(pitch)),-.45,.45)+d.lean
  const base=Math.max(r-grade*rear,height(x,z)-.13*scale)
  root.position.y=base+d.heave*scale
  const b=frame.makeRotationFromEuler(root.rotation).elements
  for(let i=0,n=g.stations.length;i<2*n;i++){
    const tx=i<n?-track:track,tz=g.stations[i%n]*scale
    const hx=x+tx*b[0]+tz*b[8],hz=z+tx*b[2]+tz*b[10]
    const y=height(hx,hz)-root.position.y-tx*b[1]-tz*b[9]
    const compression=clamp(y/(scale*b[5]),-.23,.21)
    if(Math.abs(compression-d.stop[i])>.0004){
      d.dirty=true
      d.stop[i]=compression
    }
  }
}

// The render transform is the odometer. Network snapshots, pauses, reverse
// motion, replay speed and landing ramps all use the same source of travel.
export function driveVehicle(root,t,e,recoil=0,height){
  const g=root.userData.gear
  const d=motion.get(root)||setup(root,g)
  const x=root.position.x,z=root.position.z,yaw=root.rotation.y
  const dt=d.time==null?0:Math.max(0,t-d.time)
  const dx=x-d.x,dz=z-d.z,angle=centered(yaw-d.yaw)
  const mid=d.yaw+angle*.5
  const raw=dx*Math.sin(mid)+dz*Math.cos(mid)
  const scale=root.scale.x
  if(dt>0&&dt<.42&&Math.hypot(dx,dz)<Math.max(2,dt*70)){
    const rise=height&&raw?height(x,z)-height(d.x,d.z):0
    const bound=Math.abs(raw)*.55
    const travel=Math.sign(raw)*Math.hypot(raw,clamp(rise,-bound,bound))/scale
    const yawStep=clamp(angle,-dt*3.4,dt*3.4)
    const steer=Number.isFinite(e?.steer)?e.steer:
      Math.abs(travel)>.001?Math.atan(yawStep*(g.stations.at(-1)-g.stations[0])/travel):0
    const prev=d.turn
    if(!g.links)d.turn+=clamp(clamp(steer,-.61,.61)-d.turn,-dt*2.84,dt*2.84)
    for(const side of [0,1]){
      const step=travel-(side?1:-1)*g.axle*yawStep
      d.spin[side]=(d.spin[side]+step/g.radius)%(2*Math.PI)
      if(g.links)d.travel[side]=(d.travel[side]+step)%g.loop
    }
    if(Math.abs(travel)+Math.abs(yawStep)+Math.abs(prev-d.turn)>1e-7)d.dirty=true
    const prior=d.speed
    d.speed+=(clamp(raw/dt,-28,28)-prior)*(1-Math.exp(-dt*7))
    const acceleration=clamp((d.speed-prior)/dt,-15,15)
    const lateral=clamp(d.speed*yawStep/dt,-10,10)
    const response=1-Math.exp(-dt*10)
    d.nod+=(-.00128*acceleration-.026*recoil*Math.cos((e?.aim??yaw)-yaw)-d.nod)*response
    d.lean+=(.0024*lateral+.026*recoil*Math.sin((e?.aim??yaw)-yaw)-d.lean)*response
    d.heave+=(-.035*recoil-.00063*Math.abs(acceleration)-d.heave)*response
  }else if(dt>.41||d.time==null||Math.hypot(dx,dz)>2){
    d.speed=d.heave=d.lean=d.nod=d.turn=0
    d.dirty=true
  }
  d.x=x;d.z=z;d.yaw=yaw;d.time=t
  if(height)support(root,g,d,height)
  else if(d.stop.some(h=>h!==0)){d.stop.fill(0);d.dirty=true}
  if(d.dirty)draw(d,g)
}
