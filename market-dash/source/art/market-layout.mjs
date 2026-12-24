// Send the same item positions and animated character poses as in the game to Blender.
// Called by art/market.py. This reads the local GLBs directly, without a web server.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {fresh, fixtures, goods} from '../src/sim.js'
import {loadPeople, makePerson} from '../src/people.js'
import {cartSlots} from '../src/carts.js'
GLTFLoader.prototype.loadAsync=function(path){
  const data=readFileSync(new URL('../public'+path,import.meta.url))
  return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
}
await loadPeople()
const plan=fresh()
const persons=[
  [
    ['mom',.778,7.7,-.86,'classic',1.17,0,['apple','milk','orange','carrot','juice','chips','bread','bread','milk']],
    ['gran',-5.33,2.85,.63,'swift',1.08,0,['melon','carrot','orange','bread','juice']],
    ['student',6.4,-2.15,2.66,'max',.73,0,['milk','juice','juice','bread','melon','apple','orange']],
    ['man',-2.05,-1.49,-1.44,null,0,.4,[]],
    ['clerk',-7.55,-4.03,1.71,null,0,.36,[]],
    ['clerk',-2.47,11.31,Math.PI,null,0,0,[]],
    ['clerk',4.04,11.31,Math.PI,null,0,0,[]],
    ['gran',.45,-6.64,.32,null,.67,0,[]],
    ['student',10.31,4.87,-1.69,null,.82,0,[]]
  ],[
    ['student',-1.74,1.95,-.94,'classic',1.13,0,['cake','biscuit','biscuit','tea','rice','oil','chips','bread']],
    ['clerk',-8.3,3.92,-1.46,null,0,.4,[]],
    ['man',5.22,3.17,.61,'max',.72,0,['rice','tea','tea','oil','chips']],
    ['gran',-4.08,-3.62,2.24,'swift',.57,0,['milk','tea','oil']],
    ['mom',6.89,-2.04,1.6,null,1.1,0,[]],
    ['student',2.54,-7.84,.63,null,.64,0,[]]
  ]
]
const levels=plan.floors.map((f,i)=>({
  name:f.name, fixtures:fixtures(plan,i),
  people:persons[i].map(([id,x,z,turn,cart,speed,reach,items],j)=>{
    const actor=makePerson(id)
    for(let k=0;k<24+j*5;k++)actor.update(1/60,speed,!!cart,reach,0,-1)
    actor.root.updateMatrixWorld()
    const pose={}
    actor.root.traverse(p=>{
      if(p.isMesh)pose[p.name]={mat:p.matrix.toArray(),blend:p.morphTargetInfluences}
    })
    const bag=cart?items.map((id,k)=>[id,...cartSlots(cart)[k]]):[]
    return {id,x,z,turn,cart,pose,bag}
  })
}))
process.stdout.write(JSON.stringify({levels,goods}))
