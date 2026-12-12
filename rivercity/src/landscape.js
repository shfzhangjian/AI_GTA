import * as T from 'three'
import {size,river} from './map.js'
import {road,ns} from './layout.js'
export const coord=i=>new T.Vector3((i%size-13.5)*42,0,(Math.floor(i/size)-13.5)*42)
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a))
const hash=(x,z)=>{const q=Math.sin(x*35.121+z*72.39)*34526.33;return q-Math.floor(q)}
function noise(x,z){
 let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v
}
function height(x,z){
 const d=clamp((Math.max(Math.abs(x),Math.abs(z))-600)/670,0,1)
 return -.08+d*clamp((Math.abs(z-231)-64)/240,0,1)*(24+noise(x/359,z/394)**2*338+noise(x/180,z/161)*94+noise(x/51,z/56)*22)
}
export function landscape(scene){
 const tex=document.createElement('canvas');tex.width=tex.height=512
 const ctx=tex.getContext('2d'),img=ctx.createImageData(512,512)
 for(let i=0;i<512*512;i++){
   const n=hash(i%512,i>>9),b=193+n*62
   img.data.set([b,b,b*.98,255],i*4)
 }
 ctx.putImageData(img,0,0)
 const map=new T.CanvasTexture(tex);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(46,23)
 const landmat=new T.MeshStandardMaterial({vertexColors:true,map,roughness:1})
 for(const bank of [168,294]){
   const d=bank===168?-1:1
   const geo=new T.PlaneGeometry(5100,2550,380,190)
   geo.rotateX(-Math.PI/2);geo.translate(0,0,bank+1275*d)
   const attr=geo.attributes.position,c=[],color=new T.Color()
   for(let i=0;i<attr.count;i++){
     const x=attr.getX(i),z=attr.getZ(i),y=height(x,z)
     attr.setY(i,y)
     const f=noise(x/190,z/190)*.45+noise(x/86,z/86)*.4+noise(x/26,z/26)*.15
     color.set('#6e974e').lerp(new T.Color('#c1cf77'),f).lerp(new T.Color('#436e59'),clamp(y/135,0,1))
     c.push(color.r,color.g,color.b)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals()
   const m=new T.Mesh(geo,landmat);scene.add(m);m.receiveShadow=true
   for(const [y,w,h,c,z] of [[-3,3,6.2,0xb1aa91,1],[.2,1.4,.48,0xe3d8b8,.55],[-4,2,1,0x768f88,1.9]]){
     const quay=new T.Mesh(new T.BoxGeometry(5100,h,w),new T.MeshStandardMaterial({color:c}))
     quay.position.set(0,y,bank-z*d)
     scene.add(quay);quay.receiveShadow=true
   }
 }
}
export function trees(scene,geo,mat){
 let seed=231
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const clusters=new Map()
 const dummy=new T.Object3D()
 function tree(x,z,cell,sz){
    dummy.position.set(x,height(x,z)-.18,z)
    dummy.rotation.y=r()*Math.PI*2
    dummy.scale.set(sz,sz*(.88+r()*.24),sz)
    dummy.updateMatrix()
    const key=Math.floor((x+1500)/345)*32+Math.floor((z+1500)/345)
    if(!clusters.has(key))clusters.set(key,[])
    clusters.get(key).push([cell,dummy.matrix.clone()]);r()
 }
 for(let i=0;i<size*size;i++){
    let a=coord(i)
    if(river(Math.floor(i/size)))continue
    const k=noise(a.x/153+5.24,a.z/153+10.8)
    for(let n=0;n<Math.floor(r()*2+k*k*20);n++)tree(a.x+r()*36-18,a.z+r()*36-18,i,.76+r()*1.42)
    if(Math.abs(a.z-231)===84)for(let n=0;n<5;n++)tree(a.x-17+n*8,a.z+Math.sign(231-a.z)*17,i,1.22)
 }
 for(let i=0;i<4500;i++){
   const x=r()*2650-1325,z=r()*2650-1325
   if((Math.abs(x)<600&&Math.abs(z)<600)||Math.abs(z-231)<74)continue
   if(noise(x/210,z/210)<.43)continue
   tree(x,z,-1,r()*2.8+1.4)
 }
 const mats=Array.from(clusters.values())
 const forests=mats.map((arr,i)=>{
    const mesh=new T.InstancedMesh(geo['oak'+(i%9)],mat,arr.length)
    arr.forEach((e,j)=>mesh.setMatrixAt(j,e[1]))
    mesh.computeBoundingSphere()
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
    return mesh
 })
 return tiles=>mats.forEach((arr,i)=>{
   let m=forests[i],n=0
   for(const [idx,matrix] of arr)if(!tiles[idx])m.setMatrixAt(n++,matrix)
   m.count=n;m.instanceMatrix.needsUpdate=true
 })
}

export function traffic(scene,geo,mat){
 const vehicles=[],group=new T.Group()
 scene.add(group)
 const ids=['car0','car1','car2','car3','car4','car5','car6','car7','buscar']
 const trafficMesh=ids.map((id,i)=>{
   const obj=new T.InstancedMesh(geo[id],mat,14)
   obj.frustumCulled=false;obj.receiveShadow=true;obj.count=0;group.add(obj);return obj
 })
 const boats=[0,1,2].map(i=>{
   const o=new T.Mesh(geo.ferry,mat);o.position.set(-730+i*523,-5,231+(i%2?18:-17))
   o.rotation.y=i%2?Math.PI/2:-Math.PI/2
   group.add(o);return o
 })
 let adj={}
 const dummy=new T.Object3D()
 function step(car){
   const prev=car.a;car.a=car.b
   let available=adj[car.a].filter(x=>x!==prev)
   if(!available.length)available=[prev]
   car.b=available[Math.floor(Math.random()*available.length)]
   const a=coord(car.a),b=coord(car.b),v=b.clone().sub(a).normalize()
   const right=new T.Vector3(-v.z,0,v.x).multiplyScalar(car.lane)
   car.p1=car.p2||a.clone().add(right)
   car.p2=a.clone().lerp(b,.5).add(right)
   const mid=a.clone().add(right)
   if(prev!==null)mid.lerp(car.p1.clone().sub(coord(prev).lerp(a,.5)).add(a),.5)
   car.arc=new T.QuadraticBezierCurve3(car.p1,mid,car.p2)
 }
 return {
  rebuild(tiles,access){
   vehicles.length=0;adj={}
   tiles.forEach((t,i)=>{if(road(t)&&access[i]){
     const a=ns(i).filter(j=>road(tiles[j]))
     if(a.length)adj[i]=a
   }})
   const list=Object.keys(adj).map(Number)
   for(let i=list.length-1;i>0;i--){
      let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]
   }
   for(let i=0;i<Math.min(117,list.length*.96);i++){
     let car={type:i%9,a:null,b:list[i],lane:i%3===2?6:2.19,t:Math.random(),speed:6+Math.random()*6}
     step(car);step(car);vehicles.push(car)
   }
  },
  move(dt,time){
    trafficMesh.forEach(m=>m.count=0)
    for(const car of vehicles){
      car.t+=dt*car.speed/42
      if(car.t>=1){car.t-=1;step(car)}
      car.arc.getPoint(car.t,dummy.position)
      const tangent=car.arc.getTangent(car.t)
      dummy.rotation.y=Math.atan2(-tangent.x,-tangent.z)
      dummy.updateMatrix()
      const m=trafficMesh[car.type]
      m.setMatrixAt(m.count++,dummy.matrix)
    }
    trafficMesh.forEach(m=>m.instanceMatrix.needsUpdate=true)
    boats.forEach((o,i)=>{
       o.position.x+=(i%2?-1:1)*dt*6
       if(Math.abs(o.position.x)>1050)o.position.x*=-.999
       o.position.y=-5+Math.sin(time*1.25+i)*.11
    })
  }
 }
}
