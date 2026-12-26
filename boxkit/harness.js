import * as T from 'three'
import {volumes} from './chassis.js'
import {contains} from './cutgeometry.js'

const red=0xde382d,blue=0x205686,amber=0xef9416
// The first point is on the metal lug modelled in powerprops.js. The second
// is the outside of the socket. Both include the panel's 0.032 surface offset.
const terminals=[
 ['M+','motor','马达正极',red,[.412,.145,.165],[.557,.337,.305]],
 ['M-','motor','马达负极',blue,[.412,-.145,.165],[.557,-.337,.305]],
 ['B+','battery','电池正极',red,[.467,.143,.196],[.65,.245,.31]],
 ['B-','battery','电池负极',blue,[.467,-.143,.196],[-.036,-.185,.486]],
 ['S1','switch','开关 1',amber,[-.242,0,.134],[-.363,.266,.236]],
 ['S2','switch','开关 2',amber,[.242,0,.134],[.363,.266,.236]]
]
const V=(p)=>new T.Vector3(...p)
const frame=p=>p.m?new T.Matrix4().fromArray(p.m):new T.Matrix4()
// Offset sockets have alternate positions when a rotated motor puts the
// gear right beside a lug or when the assembly sits against another wall.
function alternatives(id){
 const sign=id[1]==='+'||id==='S2'?1:-1
 if(id[0]==='M')return [[.642,.14*sign,.288],[.383,.533*sign,.282],[.173,.634*sign,.278],[.826,-.105*sign,.278]]
 if(id[0]==='B')return [[.222,.182*sign,.486],[-.248,.18*sign,.486],[.619,.341*sign,.31]]
 return [[.363*sign,-.266,.236],[.329*sign,0,.427],[.463*sign,0,.239]]
}
function chooseSocket(e,blocks,placed){
 const local=blocks.map(b=>({...b,m:b.local.clone().multiply(e.pose)}))
 const {id}=e.plug
 for(const socket of [e.socket,...alternatives(id)]){
   const point=V(socket).applyMatrix4(e.pose)
   if(placed.some(t=>point.distanceTo(V(t.plug.pos))<.34))continue
   const tips=[-.019,0,.04,.08].map(d=>V(socket).add(new T.Vector3(0,0,d)))
   const clear=local.every(({panel,shapes,m})=>{
     for(const v of tips){
       const {x,y,z}=v.clone().applyMatrix4(m)
       if(panel.r&&Math.abs(z)<.106&&contains(panel.r,[x,y]))return false
       for(const s of shapes){
         const dz=Math.max(0,Math.abs(z-s.z)-s.half)
         const dr=Math.max(0,Math.hypot(x-s.xy[0],y-s.xy[1])-s.radius)
         if(Math.hypot(dz,dr)<.079)return false
       }
     }
     return true
   })
   if(clear)return socket
 }
 return e.socket
}
function endpoints(doc,owner){
 const mounts=owner?.power?.mounts
 if(!mounts)return []
 const result=[],body=frame(owner),inv=body.clone().invert()
 const blocks=doc.parts.map(panel=>({panel,shapes:volumes(panel),local:frame(panel).invert().multiply(body)}))
 for(const [id,key,label,color,lug,defaultSocket] of terminals){
   const m=mounts[key]
   const panel=m&&doc.parts.find(p=>p.id===m.pid)
   if(!panel)continue
   const {pid,xy,face}=m
   const pose=frame(panel).premultiply(inv).multiply(new T.Matrix4().makeTranslation(...xy,0))
   if(face===-1)pose.multiply(new T.Matrix4().makeRotationY(Math.PI))
   const socket=chooseSocket({plug:{id},pose,socket:defaultSocket},blocks,result)
   const pos=V(socket).applyMatrix4(pose).toArray()
   const normal=new T.Vector3(0,0,1).transformDirection(pose).toArray()
   result.push({socket,lug,pose,xy,plug:{id,pos,normal,pid,face,label,color,key}})
 }
 return result
}
export function plugs(doc,owner){
 return endpoints(doc,owner).map(e=>e.plug)
}

const dark=0x273843,brass=0xf6bb52,cream=0xfff8dc
function solid(parent,geometry,color,z=0){
 const o=new T.Mesh(geometry,new T.MeshStandardMaterial({
   color,metalness:color===brass?.52:.04,roughness:color===brass?.31:.52
 }))
 o.position.z=z
 o.castShadow=o.receiveShadow=true
 parent.add(o)
 return o
}
function washer(g,r,z0,z1,color,r2=r){
 return solid(g,new T.CylinderGeometry(r2,r,z1-z0,24).rotateX(Math.PI/2),color,(z0+z1)*.5)
}
function lead({socket,lug,plug}){
 const [x,y,z]=socket
 const points=[V(lug),V(lug).add(new T.Vector3(0,0,.033))]
 // Lead the negative battery cable up through the gap beside the cells
 // and over the top rail. Its jack is offset in X for shallow camera angles.
 if(plug.key==='battery'&&z>.4)points.push(V([lug[0],lug[1],.371]),V([.405,lug[1],.404]),V([(x+.28)/2,y,.415]))
 else points.push(V([(x+lug[0])/2,(y+lug[1])/2,z-.074]))
 points.push(V([x,y,z-.054]))
 return new T.CatmullRomCurve3(points)
}
export function jackLeads(doc,owner){
 return endpoints(doc,owner).map(e=>lead(e).getSpacedPoints(12).map(p=>p.applyMatrix4(e.pose).toArray()))
}
function jack(parent,e,connected,owner){
 const {plug,socket,pose,xy}=e
 const [x,y,z]=socket
 const g=new T.Group()
 g.name='socket-'+plug.id
 g.applyMatrix4(pose)
 g.userData.carHit={pid:plug.pid,kind:plug.key,xy:xy.slice(),face:plug.face,owner:owner.id}
 parent.add(g)
 solid(g,new T.TubeGeometry(lead(e),24,.015,8),plug.color)
 const end=new T.Group()
 end.position.set(...socket)
 g.add(end)
 washer(end,.048,-.061,-.036,dark,.073)
 washer(end,.074,-.036,-.015,plug.color)
 washer(end,.062,-.015,-.008,brass)
 washer(end,.047,-.008,-.002,dark)
 washer(end,.031,-.002,0,connected?brass:0x101f28)
}

// Routed corners are already filleted and collision checked. Preserve every
// routed point as a tube ring, including short segments inside a drilled hole.
export class Route extends T.Curve{
 constructor(points){
   super()
   this.points=points
   this.tangents=points.map((v,i)=>{
     const prev=points[i-1],next=points[i+1]
     const a=prev?v.clone().sub(prev).normalize():new T.Vector3()
     const b=next?next.clone().sub(v).normalize():new T.Vector3()
     const dir=a.add(b)
     return dir.lengthSq()>1e-12?dir.normalize():b
   })
 }
 getPoint(t,target=new T.Vector3()){
   const u=(this.points.length-1)*t,k=Math.min(this.points.length-2,Math.floor(u))
   return target.lerpVectors(this.points[k],this.points[k+1],u-k)
 }
 getPointAt(t,target){return this.getPoint(t,target)}
 getTangentAt(t,target=new T.Vector3()){
   return target.copy(this.tangents[Math.round(t*(this.tangents.length-1))])
 }
}
export function addHarness(parent,doc,owner){
 const wires=owner?.power?.wires||[],routes=owner?.power?.routes||[]
 const connected=new Set(wires.flat())
 for(const e of endpoints(doc,owner))jack(parent,e,connected.has(e.plug.id),owner)
 wires.forEach((pair,index)=>{
   const path=routes[index]?.path
   if(!Array.isArray(path)||path.length<2)return
   const points=[]
   for(const a of path){
     if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite))return
     const v=V(a)
     if(!points.length||points.at(-1).distanceToSquared(v)>1e-12)points.push(v)
   }
   if(points.length<2)return
   const color=pair.includes('B+')?red:pair.includes('B-')?blue:amber
   const wire=solid(parent,new T.TubeGeometry(new Route(points),points.length-1,.0215,10),color)
   wire.name='lead-'+index
   wire.userData.carHit={pid:owner.id,kind:'wire',index,xy:[0,0]}
 })
}

// A camera-facing decal keeps the polarity upright on the roof, inside of
// a wall or the far side of a hand-folded chassis. These few materials are
// immutable and shared across pointer moves just like the hardware models.
const badges=new Map()
function symbol(sign,x,y){
 if(sign==='+'||sign==='-')return Math.abs(x)<.397&&Math.abs(y)<.101||sign==='+'&&Math.abs(x)<.101&&Math.abs(y)<.397
 if(sign==='1')return Math.abs(x-.037)<.094&&Math.abs(y)<.4||Math.abs(x)<.268&&Math.abs(y+.337)<.079||
    x>-.221&&x<.063&&Math.abs(y-.34-.65*x)<.094
 return Math.abs(y-.332)<.085&&Math.abs(x)<.28||Math.abs(x-.204)<.084&&Math.abs(y-.227)<.147||
    Math.abs(x)<.25&&Math.abs(y-x*.63)<.096||Math.abs(x+.197)<.084&&Math.abs(y+.23)<.147||
    Math.abs(y+.33)<.085&&Math.abs(x)<.288
}
function badge(t,state){
 const key=t.id[1]+state
 if(badges.has(key))return badges.get(key)
 const size=88,rgba=new Uint8Array(size*size*4)
 const edge=({active:0xffdf3c,open:cream,used:0x91bbaf,target:0x5affd0})[state]
 for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++){
   const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1,r=Math.hypot(x,y)
   let color=r<.643?t.color:r<.826?edge:r<.908?dark:r<.972?edge:0
   if(symbol(t.id[1],x,y))color=t.key==='switch'?dark:0xffffff
   rgba[k++]=color>>16;rgba[k++]=color>>8;rgba[k++]=color;rgba[k++]=color?255:0
 }
 const map=new T.DataTexture(rgba,size,size)
 map.colorSpace=T.SRGBColorSpace
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 map.userData.shared=true
 const mat=new T.SpriteMaterial({map,toneMapped:false,depthTest:false,depthWrite:false,transparent:true})
 badges.set(key,mat)
 return mat
}
export function plugMarks(doc,owner,selectedId,visible){
 const g=new T.Group(),wires=owner?.power?.wires||[],used=new Set(wires.flat())
 for(const plug of plugs(doc,owner)){
   if(visible!=null&&visible!==(plug.face===-1))continue
   const id=plug.id,active=selectedId===id
   const valid=selectedId&&!used.has(selectedId)&&selectedId[0]!==id[0]&&
     !wires.some(pair=>pair.some(k=>k[0]===selectedId[0])&&pair.some(k=>k[0]===id[0]))
   const state=active?'active':used.has(id)?'used':valid?'target':'open'
   const sprite=new T.Sprite(badge(plug,state))
   sprite.name=id
   sprite.position.fromArray(plug.pos)
   sprite.scale.setScalar(state==='active'?.395:state==='used'?.246:.332)
   sprite.userData.fitting=true
   sprite.userData.plug=id
   sprite.renderOrder=active?1002:1001
   g.add(sprite)
 }
 return g
}
