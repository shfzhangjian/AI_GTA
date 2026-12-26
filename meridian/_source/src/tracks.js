import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const stripped=new WeakMap(),bound=new WeakMap()
const noMotion=()=>{}

// Each of the six hulls has a dark belt and 34 separate baked shoe boxes
// per side (tools/arsenal.py). Keep the belt, replace just the shoe triangles.
// Never touch a shared source geometry, including models in the static catalogue.
function withoutShoes(source,axle){
  if(stripped.has(source))return stripped.get(source)
  const v=source.attributes.position,index=source.index
  if(!index)return null
  const isShoe=new Uint8Array(v.count),keep=[]
  const close=(v,a)=>Math.abs(v-a)<.00015
  const c=Math.cos(.68),s=Math.sin(.68)
  for(let i=0;i<v.count;i++){
    const x=Math.abs(v.getX(i)),y=v.getY(i),z=Math.abs(v.getZ(i))
    if(!close(Math.abs(x-axle),.195))continue
    if((close(y,0)||close(y,.062))&&z<1.53)isShoe[i]=1
    if(close(Math.abs(z-1.942),.0235)&&(close(Math.abs(y-.4),.05)||close(Math.abs(y-.54),.05)))isShoe[i]=1
    for(let j=0;j<4;j++){
      const a=z-1.578-.1*j,b=y-.056-.081*j
      if(close(Math.abs(a*c+b*s),.05)&&close(Math.abs(b*c-a*s),.025))isShoe[i]=1
    }
  }
  const a=index.array
  for(let i=0;i<a.length;i+=3){
    if(!(isShoe[a[i]]&&isShoe[a[i+1]]&&isShoe[a[i+2]]))keep.push(a[i],a[i+1],a[i+2])
  }
  if(a.length-keep.length!==68*36)return null
  const g=source.clone()
  g.setIndex(keep)
  stripped.set(source,g)
  return g
}

// Local (forward, up) path. Positive travel moves the lower run towards -Z.
const knots=[[1.52,.031],[-1.52,.031],[-1.907,.333],[-1.942,.385],
  [-1.942,.537],[-1.894,.606],[-1.759,.672],[1.759,.672],
  [1.894,.606],[1.942,.537],[1.942,.385],[1.907,.333],[1.52,.031]]
let loop=0
const course=knots.slice(1).map(([z,y],i)=>{
  const [startZ,startY]=knots[i],dz=z-startZ,dy=y-startY
  const len=Math.hypot(dz,dy),start=loop
  loop+=len
  return {start,end:loop,z:startZ,y:startY,dz:dz/len,dy:dy/len}
})
const links=66,pitch=loop/links

function shoe(){
  const parts=[]
  function block(w,h,d,x,y,z,tint){
    const g=new T.BoxGeometry(w,h,d)
    g.translate(x,y,z)
    const color=new T.Color(tint),data=[]
    for(let i=0;i<g.attributes.position.count;i++)data.push(...color.toArray())
    g.setAttribute('color',new T.Float32BufferAttribute(data,3))
    parts.push(g)
  }
  // Local +Y points outwards on both runs. Raised grousers and two hinge ears.
  block(.384,.041,.11,0,-.007,0,0x414849)
  block(.246,.017,.081,0,.017,0,0x282c2e)
  block(.365,.013,.018,0,.024,-.037,0x717472)
  for(const sign of [-1,1])block(.046,.023,.072,.172*sign,.018,.012,0x767a77)
  const merged=mergeGeometries(parts)
  parts.forEach(g=>g.dispose())
  return merged
}

export function bindTracks(model){
  if(!model)return noMotion
  if(bound.has(model))return bound.get(model)
  const wheels=[]
  model.traverse(o=>{if(/^Wheel\d\d$/.test(o.name))wheels.push(o)})
  if(wheels.length!==16&&wheels.length!==18)return noMotion
  const hull=wheels[0].parent,axle=Math.abs(wheels[0].position.x)
  if(!hull.isMesh||wheels.some(o=>o.parent!==hull))return noMotion
  const clean=withoutShoes(hull.geometry,axle)
  if(clean)hull.geometry=clean
  const radii=wheels.map(o=>Math.abs(o.position.z)>1.6?.128:wheels.length===18?.21:.235)
  const base=wheels.map(o=>o.rotation.x)
  const belt=new T.InstancedMesh(shoe(),new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.21}),links*2)
  belt.name='MovingTreads'
  belt.instanceMatrix.setUsage(T.DynamicDrawUsage)
  belt.castShadow=false
  belt.receiveShadow=true
  belt.boundingSphere=new T.Sphere(new T.Vector3(0,.35,0),2.34)
  hull.add(belt)
  const mat=new T.Matrix4()
  let lastDist=NaN,lastYaw=NaN
  const update=(distance,yaw=0)=>{
    for(let i=0;i<wheels.length;i++){
      const wheel=wheels[i]
      wheel.rotation.x=base[i]+(distance-yaw*wheel.position.x)/radii[i]
    }
    if(distance===lastDist&&yaw===lastYaw)return
    lastDist=distance;lastYaw=yaw
    for(let side=0;side<2;side++){
      const x=side?axle:-axle
      const travel=distance-yaw*x
      let along=T.MathUtils.euclideanModulo(travel,loop),j=0
      for(let i=0;i<links;i++){
        if(along>=loop){along-=loop;j=0}
        while(j<course.length-1&&course[j].end<=along)j++
        const s=course[j],d=along-s.start
        const y=s.y+d*s.dy,z=s.z+d*s.dz
        // Rotation about local X with cos(angle)=dz and sin(angle)=-dy.
        mat.set(1,0,0,x,0,s.dz,s.dy,Math.max(y,.031*Math.abs(s.dz)+.055*Math.abs(s.dy)),0,-s.dy,s.dz,z,0,0,0,1)
        belt.setMatrixAt(side*links+i,mat)
        along+=pitch
      }
    }
    belt.instanceMatrix.needsUpdate=true
  }
  bound.set(model,update)
  update(0)
  return update
}
