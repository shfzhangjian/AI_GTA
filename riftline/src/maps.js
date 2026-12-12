import {soukMap} from './souk.js'
import {bellaMap} from './bella.js'
import {railMap} from './rail.js'
// Map geometry shared verbatim by the browser and the authoritative room simulation.
// All obstacles use a footprint centered at x,z. Their lower face is at y=0.
function arena(id, name, width, depth, xStarts, layout) {
  const boxes = []
  const add = (kind,x,z,w,d,h,style=0) => boxes.push({kind,x,z,w,d,h,style})
  const pair = (kind,x,z,w,d,h,style=0) => {
    add(kind,x,z,w,d,h,style)
    add(kind,-x,-z,w,d,h,style+1)
  }
  layout(pair,add)
  const spawns = [-1,1].map(side => xStarts.map(x => ({
    x:x*side, z:(depth/2-3)*side, yaw:side === -1 ? Math.PI : 0
  })))
  return {id,name,width,depth,boxes,spawns}
}
export const MAPS = [
  // Port: long rows split the outer quays. Two angled approaches to the gantry.
  arena(0,'赤砂港',72,56,[-20, -11, -3, 3, 11, 20],(pair,add)=>{
    pair('building',-30,-23,10,8,5.6)
    pair('cargo',28,-20,10.2,3.1,3.15,1)
    pair('crate',24,-17.3,2.3,2.3,2.3)
    pair('cargo',-15,-17.5,10,3.1,3.15,0)
    pair('crate',-8.95,-17.6,2.1,2.1,1.3)
    pair('barrier',-0.5,-19,5,1.1,1.45)
    pair('cargo',13,-17,3.1,8,3.15,2)
    pair('building',-22,-7,8,10,6.4,1)
    pair('barrier',-30.5,-8,5,1.1,1.35)
    pair('crate',-32,-3.65,2.6,2.6,2.45)
    pair('cargo',30,-4,3.1,10,3.15,0)
    pair('crate',22,-5,2.2,2.2,1.35)
    pair('cargo',-8.5,-8.5,9.8,3.1,3.15,1)
    pair('barrier',3.5,-10,4.7,1.1,1.25)
    pair('crate',6.85,-10,2,2,2.1)
    pair('cargo',13.5,-2.5,3.1,9,6.3,0)
    pair('crate',9.7,-1.5,2.5,2.5,1.3)
    pair('crate',-6,2,2.2,2.2,2.2)
    add('cargo',0,0,3.1,8,3.15,2)
  }),
  // Station: a compact switchback route around the communications annex.
  arena(1,'寒脊站',64,58,[-24,-15,-6,4,13,22],(pair,add)=>{
    pair('building',-26,-17,9,10,5)
    pair('barrier',-17,-18.5,4.5,1.1,1.35)
    pair('station',0,-18,10,6,4.4)
    pair('crate',-6,-17,2,2,1.35)
    pair('cargo',16,-19,9,3.1,3.15,1)
    pair('crate',20,-16.3,2.3,2.3,2.25)
    pair('barrier',27,-12,1.1,5,1.35)
    pair('cargo',-23,-3.5,3.1,9,3.15,0)
    pair('crate',-27.25,-1,2.4,2.4,1.2)
    pair('station',16,-5,8,9,6.5,1)
    pair('crate',10.9,-6,2.2,2.2,1.35)
    pair('barrier',-14,-6,5,1.1,1.4)
    pair('cargo',-8.5,-8,3.1,8,3.15,2)
    pair('crate',2.5,-8,2.4,2.4,1.25)
    pair('barrier',17,10.5,5,1.1,1.4)
    add('building',0,0,9,7,6.1)
  }),
  // Roof: relay cores, short parallel service lanes and exposed helipad.
  arena(2,'霓雨城',68,54,[-26,-16,-7,6,15,26],(pair,add)=>{
    pair('station',-20,-17,11,6,5.2)
    pair('crate',-13.3,-16,2.4,2.4,2.4)
    pair('barrier',-2,-18,5.5,1.1,1.4)
    pair('building',11,-17,7.6,8,6)
    pair('crate',18,-18,2.8,2.8,1.4)
    pair('cargo',28.5,-15,3.1,10.4,3.15,2)
    pair('barrier',23,-9,4,1.1,1.4)
    pair('station',-27,-4,8.5,9.5,4.5,1)
    pair('crate',-21.75,-6,2,2,1.4)
    pair('cargo',-13.5,-5.3,9,3.1,3.15,1)
    pair('barrier',-13,1,4.5,1.1,1.35)
    pair('station',4.5,-4.5,5,8.5,4.3)
    pair('crate',1,-7,2,2,1.3)
    pair('crate',12,-6.5,2.5,2.5,2.5)
    pair('barrier',18,-3,1.1,4,1.4)
  }),
  soukMap(arena),
  bellaMap(arena),
  railMap(arena)
]
