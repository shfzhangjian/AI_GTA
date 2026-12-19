import {course} from '../public/sim.mjs'
import {writeFileSync} from 'node:fs'
const xyz=v=>[v.x,-v.z,v.y].map(n=>+n.toFixed(6))
const data=[0,1,2].map(i=>{
 const c=course(i)
 return {length:c.L,frames:c.frames.filter((_,k)=>k%2===0).map(a=>[xyz(a.p),xyz(a.r),xyz(a.u)])}
})
writeFileSync(new URL('paths.json',import.meta.url),JSON.stringify(data))
