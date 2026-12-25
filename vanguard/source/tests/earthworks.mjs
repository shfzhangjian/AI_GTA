import assert from 'node:assert/strict'
import * as T from 'three'
import {createMap,groundHeight,coastDistance} from '../src/maps.js'
import {trenchCover} from '../src/city.js'
import {makeModel,animateModel} from '../src/models.js'
import {addEarthworks,addBunker} from '../src/coast-render.js'
import {addRelief} from '../src/island-surface.js'

// A client can switch detail levels and team paint without losing the
// casemate. The traversing part is still the same working gun.
for(const team of [0,1])for(let race=0;race<3;race++){
  const model=makeModel('turret',team,race)
  addBunker(model)
  const base=model.getObjectByName('casemate')
  const gun=model.getObjectByName('aim')
  assert.ok(base?.visible&&gun?.visible)
  assert.equal(model.getObjectByName('body').visible,false)
  for(const detail of [false,true,false]){
    animateModel(model,1,false,1.17,.5,detail)
    assert.equal(gun.rotation.y,1.17)
    assert.equal(base.rotation.y,0)
    assert.equal(model.getObjectByName('casemate'),base)
  }
}

let trenches=0,checks=0
for(const id of [10,11,12,13,14,15,16,17,20]){
  const map=createMap(id),g=map.geo
  const shoreCount=map.scenario.type==='islands'?2:id===20?0:1
  assert.equal(g.lanes.length,8*shoreCount)
  const root=new T.Group(),update=addEarthworks(root,map,[])
  assert.equal(root.children.length,shoreCount)
  for(const b of map.scenario.beaches)assert.equal(trenchCover(map,b.x,b.z),false)
  if(!shoreCount)continue
  const ortho=new T.OrthographicCamera(-300,300)
  update(ortho)
  assert.equal(root.getObjectByName('Sandbag courses').visible,false)
  assert.equal(root.getObjectByName('Distant sandbag courses').visible,true)
  ortho.left=-40
  ortho.right=40
  update(ortho)
  assert.equal(root.getObjectByName('Sandbag courses').visible,true)
  assert.equal(root.getObjectByName('Distant sandbag courses').visible,false)
  const ground=new T.Group(),mat=new T.MeshBasicMaterial()
  addRelief(ground,g,mat)
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  for(const lane of g.lanes){
    trenches++
    const {x,z,dx,dz}=lane.segments[0]
    const px=x+dx*.5,pz=z+dz*.5,zLen=Math.hypot(dx,dz)
    const side=d=>[px-d*dz/zLen,pz+d*dx/zLen]
    const floor=groundHeight(map,px,pz)
    assert.ok(floor>0,'dry floor')
    assert.ok(groundHeight(map,...side(-1.6))+groundHeight(map,...side(1.6))>2*floor+.8)
    assert.ok(trenchCover(map,px,pz))
    assert.ok(!trenchCover(map,...side(1.52)))
    for(const p of lane.points)assert.ok(coastDistance(map,p.x,p.z)<-3)
    // Sample the actual triangulated mesh at the floor and lip. Collision
    // queries and the first-person camera must use these same heights.
    for(const d of [0,1.08,1.49]){
      const [u,v]=side(d)
      ray.ray.origin.set(u,80,v)
      const hit=ray.intersectObjects(ground.children,false)[0]
      assert.ok(hit&&Math.abs(hit.point.y-groundHeight(map,u,v))<.002)
      checks++
    }
  }
  ground.traverse(n=>n.geometry?.dispose())
  root.traverse(n=>{if(n.isInstancedMesh)n.dispose();n.geometry?.dispose();n.material?.dispose()})
  mat.dispose()
}
console.log('Coastal works passed:',trenches,'earthworks,',checks,'height samples and six team/race gun models.')
