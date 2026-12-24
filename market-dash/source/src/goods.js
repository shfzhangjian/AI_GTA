import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {goods} from './sim.js'

// Both the shelf positions and the meshes live in the Blender library.
const inventory=new Map(), stock=new WeakMap()
let loading
function convert([x,y,z,s,rx,ry,rz]){
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(rx,rz,-ry,'YZX'))
  return new T.Matrix4().compose(new T.Vector3(x,z,-y),rotation,new T.Vector3(s,s,s))
}
export function loadGoods(){
  return loading??=new GLTFLoader().loadAsync('/models/goods.glb').then(({scene})=>{
    for(const {id,cat} of Object.values(goods)){
      const rack=scene.getObjectByName('Rack_'+['fresh','cool','bake','pantry'][cat])
      const item=scene.getObjectByName('Item_'+id)
      const positions=JSON.parse(item.userData.slots).map(convert)
      for(const mesh of [rack,item]){
        mesh.position.set(0,0,0)
        mesh.castShadow=mesh.receiveShadow=true
        mesh.material.map.anisotropy=4
      }
      delete item.userData.slots
      inventory.set(id,{item,rack,positions})
    }
  })
}
export function makeShelf(id){
  const {rack,item,positions}=inventory.get(id)
  const root=new T.Group()
  root.name='Shelf_'+id
  const rows=new T.InstancedMesh(item.geometry,item.material,positions.length)
  rows.name='Stock_'+id
  positions.forEach((pose,i)=>{
    rows.setMatrixAt(i,pose)
    const under=(pose.elements[13]<.76?.83:1)*(Math.abs(pose.elements[14])<.24?.78:1)
    rows.setColorAt(i,new T.Color().setScalar(under*(.93+.07*Math.sin(i*103))))
  })
  rows.castShadow=rows.receiveShadow=true
  root.add(rack.clone(),rows)
  stock.set(root,{positions,rows,empty:new Set()})
  return root
}
export function makeItem(id){
  const root=new T.Group()
  root.name='Product_'+id
  root.add(inventory.get(id).item.clone())
  return root
}
const hidden=new T.Matrix4().makeScale(0,0,0)
// Pick the nearest exposed unit within reach. The clerk restocks it later.
export function pullItem(shelf,worldPoint){
  const {positions,rows,empty}=stock.get(shelf)
  const player=shelf.worldToLocal(new T.Vector3(worldPoint.x,1.1,worldPoint.z))
  let index=-1, distance=Infinity
  const p=new T.Vector3()
  positions.forEach((pose,i)=>{
    if(empty.has(i))return
    const d=p.setFromMatrixPosition(pose).distanceToSquared(player)
    if(d<distance){index=i;distance=d}
  })
  if(index<0)return shelf.localToWorld(new T.Vector3(0,1,0))
  empty.add(index)
  rows.setMatrixAt(index,hidden)
  rows.instanceMatrix.needsUpdate=true
  setTimeout(()=>{
    rows.setMatrixAt(index,positions[index])
    rows.instanceMatrix.needsUpdate=true
    empty.delete(index)
  },6000)
  return shelf.localToWorld(p.setFromMatrixPosition(positions[index]))
}
