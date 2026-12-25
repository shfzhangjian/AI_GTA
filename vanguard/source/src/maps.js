// Map data is deterministic and contains no renderer state. Used by both peers and the host.
// Atlas coordinates keep the authored routes and coastlines compact. Convert
// locations once at generation. All public coordinates use world units.
import {layoutCity,urbanLots} from './city.js'
import {islandMap,coastDistance,groundHeight} from './islands.js'
export {coastDistance,groundHeight}
import {airportMap} from './airbridge.js'
export const MAX_MAP=22
const HALF_W=216, HALF_H=162, BASE_X=95, BASE_Z=28
export const WORLD_SCALE=40
const width=HALF_W*WORLD_SCALE,depth=HALF_H*WORLD_SCALE
const hqX=BASE_X*WORLD_SCALE,hqZ=BASE_Z*WORLD_SCALE
export {width as HALF_W,depth as HALF_H,hqX as BASE_X,hqZ as BASE_Z}

export function mapRandom(seed) {
  let x = seed | 0
  return () => {
    x = (x + 0x6D2B79F5) | 0
    let n = Math.imul(x ^ (x >>> 15), x | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

function atlasCoast(map, x) {
  if (map.id===8){
    const a=Math.min(1,Math.max(0,(Math.abs(x)-30)/51))
    const shelves=11+5.5*Math.cos(x*.084)
    return shelves+((x<0?50:-6)-shelves)*a*a*(3-2*a)+1.21*Math.sin(.17*x)
  }
  if (map.id===7){
    // A pair of deep-water anchorages, broad straits and a central beach.
    const a=Math.min(1,Math.max(0,(Math.abs(x)-41)/32))
    return (-17+(x<0?67:11)*a*a*(3-2*a))+1.28*Math.sin(.21*x)+.44*Math.cos(.5*x)
  }
  if (map.id !== 1 && map.id !== 4 && map.id!==6) return Infinity
  const p = Math.min(1, Math.max(0, (x + 20) / 50))
  const slope = p * p * (3 - 2 * p)
  const base=map.id===6 ? Math.max(11,Math.min(31.5,22-x*.39)) :
    31.6 - (map.id === 4 ? 24 : 13) * slope
  // Preserve the old central shoreline, then ease into a sheltered bay at each HQ.
  const q=Math.min(1,Math.max(0,(Math.abs(x)-26)/56))
  const b=q*q*(3-2*q)
  const band=base*(1-b)+(22+(x>0?-BASE_Z:BASE_Z))*b
  return band + (map.id===6 ? Math.sin(x*.23+.45)*.66
    + Math.sin(x*.48+1.3)*.34 + Math.sin(x*.84)*.2 + Math.sin(x*1.77)*.09 :
    Math.sin(x * .17) * 1.5 + Math.sin(x * .39 + 1.5) * .7
    + Math.sin(x * .84 + 1.9) * .35 + Math.cos(x * 1.37) * .16)
}

export function coastZ(map,x) {
  if(map.geo)return map.scenario.docks[x<0?0:1].z-10
  return atlasCoast(map,x/WORLD_SCALE)*WORLD_SCALE
}
export function isWater(map, x, z) {
  return map.geo?coastDistance(map,x,z)>0:z > coastZ(map, x)
}

function outsideBases(x,z,r) {
  for(const sign of [-1,1]) {
    const dx = Math.max(0, Math.abs(x + sign*BASE_X) - 19)
    const dz = Math.max(0, Math.abs(z - sign*BASE_Z) - 15)
    if(dx*dx+dz*dz < r*r) return false
  }
  return true
}

const brushRadius=2.6,laneRadius=3.5
const worldBrush=brushRadius*WORLD_SCALE,worldLane=laneRadius*WORLD_SCALE
export {worldBrush as brushRadius,worldLane as laneRadius}
export function canPaint(map,x,z) {
  return paintable(map,x/WORLD_SCALE,z/WORLD_SCALE,WORLD_SCALE)
}
function paintable(map,x,z,scale) {
  if(map.id!==5 || !Number.isFinite(x) || !Number.isFinite(z) ||
     Math.abs(x)>HALF_W || Math.abs(z)>HALF_H || !outsideBases(x,z,brushRadius))return false
  // Reserve a path between the two headquarters, even on a very dense custom map.
  if(Math.abs(x)<BASE_X && Math.abs(BASE_Z*x+BASE_X*z)<Math.hypot(BASE_Z,BASE_X)*(laneRadius+brushRadius))return false
  return !map.obstacles.some(o=>Math.hypot(o.x/scale-x,o.z/scale-z)<(o.r/scale+brushRadius)*.62)
}

function editMap(map,edits) {
  const obs=map.obstacles
  if(!Array.isArray(edits))return
  for(const edit of edits.slice(0,140)) {
    if(!edit)continue
    const {kind}=edit,x=edit.x/WORLD_SCALE,z=edit.z/WORLD_SCALE
    if(kind==='clear'){obs.length=0;continue}
    if(!Number.isInteger(edit.x)||!Number.isInteger(edit.z)||Math.abs(x)>HALF_W||Math.abs(z)>HALF_H)continue
    if(kind==='erase'){
      for(let i=obs.length-1;i>=0;i--)if(Math.hypot(obs[i].x-x,obs[i].z-z)<=5)obs.splice(i,1)
    } else if((kind==='rock'||kind==='tree') && paintable(map,x,z,1)){
      if(kind==='rock')obs.push({x,z,r:brushRadius,h:3.5})
      else obs.push({x,z,r:brushRadius,soft:true})
    }
  }
}

export function createMap(id, seed = 1, edits = []) {
  id = Math.max(0, Math.min(MAX_MAP, Number(id) | 0))
  seed = Number(seed) | 0
  const map = { id, seed, obstacles: [], trees: [], roads: [] }
  if(id===22)return airportMap(map,mapRandom(2207))
  if([9,18,19].includes(id)){
    map.scenario={type:'city',bases:[{x:-900,z:0},{x:900,z:0}],focus:{x:0,z:0},docks:[],beaches:[],approach:[]}
    return urbanLots(layoutCity(map))
  }
  if(id>9)return urbanLots(islandMap(map,mapRandom(id*3863+36)))
  const rand = mapRandom(id * 29573 + (id === 5 ? seed : 5671))
  const between = (a, b) => a + rand() * (b - a)
  const { obstacles, trees, roads } = map
  const sea=Number.isFinite(atlasCoast(map,0))

  const clear = (x,z,r) => {
    if (z+r > atlasCoast(map,x)) return false
    if(!outsideBases(x,z,r))return false
    if ((id===1 || id===3) && Math.abs(x)<13+r && Math.abs(z)<10+r) return false
    if (id===3 && Math.abs(Math.abs(x)-BASE_X)<16+r && Math.abs(z+Math.sign(x)*46)<6+r)return false
    if (sea && Math.abs(Math.abs(x)-BASE_X)<12+r && z>atlasCoast(map,x)-9-r)return false
    if(id===6 && x>-18-r && x<15+r && Math.abs(x+3*z-15)<Math.sqrt(10)*(6.5+r))return false
    if (Math.abs(x)>23 && Math.abs(x)<BASE_X-17 && Math.abs(z+x*BASE_Z/BASE_X)<5.4+r)return false
    return true
  }
  function ridge(path) {
    for (const [x,z,r,h] of path) {
      if (clear(x,z,r)) obstacles.push({x,z,r,h})
    }
  }
  function mirror(path) {
    ridge(path)
    ridge(path.map(([x,z,r,h])=>[-x,-z,r,h]))
  }

  const homeWall = [
    [-69,-12,4.6,5.7],[-62,-11,4.9,5.4],[-56,-10,4.3,4.9],
    [-50,-11,5.6,5.8],[-44,-10,5.4,5.5],[-38,-8,4.7,4.9],[-34,-7.6,3.1,3.6],
    [-43,-16,5.6,8.4],[-55,-17.5,5.6,7.9]
  ]
  if(id===8){
    for(const sign of [-1,1]){
      for(const [x,z,r,h] of [[30,61,4.1,5.1],[24,64,3.1,3.5],[19,66,2,2],
        [37,64,4,3.8],[43,65,2.2,2.6],[48,67,1.4,2],[11,96,3.1,4.3],
        [14,98,2.4,3.1],[15,102,1.8,2.2],[68,36,3,4]]){
        if(z-r>atlasCoast(map,x*sign))obstacles.push({x:x*sign,z,r,h,islet:true})
      }
      ridge([[27*sign,-13,5,6],[31*sign,-15,4.5,6],[42*sign,-17,5,5.8],[51*sign,-17,6,8],
        [58*sign,-14,4,5.1],[11*sign,-25,4,5.3],[6*sign,-20,5,4]])
    }
  }else if(id===7){
    ridge([[-69,4,4.2,5.6],[-64,1,3.9,4.9],[-60,-5,5.1,5.6],
      [-34,-11,4,5],[-29,-15,5.5,4.7],[-21,-18,4.4,4.6],
      [-12,-18,5.8,5.3],[14,-29,4.2,5],[26,-27,6.1,4.4],[32,-27,4,6],
      [40,-31,3.6,4.5],[43,-27,3.2,4],[61,-35,4,4],[67,-34,4.8,5.1]])
    for(const [x,z,r,h] of [[-55,31,3.5,4.8],[-51,29,2.5,3.7],[-52,34,1.4,1.7],
      [45,16,3.3,4.1],[41,13,1.4,2.1],[50,18,2.2,2.5],[-4,-12,2.3,3.1],
      [0,-11,1.8,2],[-28,86,3.2,4],[-25,89,2.4,3.3],[-20,89,1.3,1.5],
      [13,83,2.3,3.1],[19,85,4,4.8],[25,87,2.6,3],[63,63,3.4,4.9],
      [69,65,2.8,3.5],[73,63,1.8,1.9],[-74,88,3.4,4],[-69,87,2.1,2.5]]){
      obstacles.push({x,z,r,h,islet:true})
    }
  } else if (id === 0) {
    mirror(homeWall)
    mirror([[-14,-4,4.1,3.5],[-17,-9,3.8,4.6],[-19,-14,4.6,5.2],
      [-18,-20,5.3,6.2],[-23,-18,4.2,4.6],[-11,-24,4.4,4.3],
      [-67,21,3.2,3.1],[-71,17,4.1,4.8],[-69,25,2.5,2.1],
      [-26,40,5.1,4.3],[-21,45,4.8,5.1],[-17,50,4.8,5.9],
      [-50,47,3.4,3.6],[-55,48,2.8,2.3],[-67,49,2.9,3.4],
      [-43,-36,3.4,3.8],[-37,-39,4.2,4.7],[-35,-45,4.8,6.6]])
  } else if (id === 1 || id === 4) {
    ridge(id===4 ? homeWall.slice(3) : homeWall)
    ridge([[-67,10,3.9,3.4],[-70,15,3.3,4.5],[-65,28,3,2.4],
      [-38,-32,6,5],[-30,-32,6,6],[-24,-29,4,4],[-53,-35,3,4],
      [-14,-12,4.5,5.2],[-18,-18,5.6,5.7],[-13,-20,4.2,5.4],
      [-6,-22,4,4.3],[-1,-20,3,2.6],[-11,18,3.1,2.6],
      [4,-40,6.5,6.6],[12,-43,5,5.2],[17,-41,4.6,3.8],
      [27,-47,3.4,3.6],[31,-34,4.7,4.3],[37,-33,5,6.1],
      [43,-34,5.6,5.9],[48,-34,4.3,5.7],[53,-36,4.2,4.9],
      [57,-37,3.2,3.2],[63,-16,3.6,3.1],[68,-12,4.4,5.2],
      [-43,-51,4.8,5.3],[-49,-48,5,5.1],[-54,-48,4,3.6]])
    if (id === 4) {
      ridge([[-64,23,3,3],[-68,20,3.8,4.7],[-17,22,2.8,3.7],[-14,25,2.5,2.3],
        [-17,7,1.8,1.6],[-14,9,1.8,1.3],[14,-18,4.3,4],[11,-22,3.6,5]])
      // Basalt shelves break up the beach. Keep two clear firing lanes from the
      // strait to the bases and an unobstructed southern shipping channel.
      for(const [x,r,h] of [[-62,2.8,3.1],[-58,2.1,2.3],[-54,1.7,2.1],[-51,1.5,1.4],
        [-29,1.4,1.9],[-27,1.6,2.1],[-24,1.7,2.4],[-21,2,2.7],[-17,2.3,3],[-13,2.6,3.4],
        [-9,2.6,2.7],[-6,2.7,3.1],[-3,2.6,3.2],[0,2.3,2.4],[4,2.3,2.1],[7,1.5,1.5],
        [13,2.7,2.6],[16,2.4,2.8],[20,2,2.4],[24,1.4,1.8],[48,1.5,1.4],[51,2,1.9],
        [55,2.1,2.7],[58,2.4,3.2],[62,3,3.6],[67,2.8,3.4]]){
        const z=atlasCoast(map,x)-r*.8
        if(outsideBases(x,z,r))obstacles.push({x,z,r,h,shelf:true})
      }
      for(const [x,z,r,h] of [[2,30,2.7,2.8],[6,28,1.9,1.8],[16,24,2,2.2],[20,24,1.4,1.3],[60,19,2,1.9]]){
        obstacles.push({x,z,r,h,islet:true})
      }
    } else {
      ridge([[-18,18,3,2.4],[-16,22,3.4,3.3],[16,10,2.3,2.4],[20,12,2.7,3.4],
        [25,11,3.2,3.4],[31,13,2.6,2.2],[13,-25,4.5,4.6]])
    }
  } else if (id === 2) {
    mirror([[-63,4,3.9,4.5],[-64,8,4.5,5.2],[-63,14,3.8,5.8],[-62,20,3.7,4.5],
      [-66,14,5.3,7.4],[-65,23,4.3,7.2],[-62,28,3.5,6.1],[-56,32,4.3,4.7],
      [-51,33,3.1,3.4],[-57,-10,5.2,6.7],[-52,-9,4.5,4.8],[-46,-10,4.3,5.9],
      [-41,-10,4.6,4.6],[-36,-9,4.5,4.9],[-30,-8,3.8,4.5],[-25,-9,3.6,3.9],
      [-34,37,4.8,4.4],[-28,36,4.6,4.8],[-23,34,4.1,3.6],[-19,32,3.6,3.4],
      [-15,29,3.4,3.2],[-11,25,3.6,3.1],[-30,42,4.6,6.7],[-31,46,4.1,6.2],[-29,51,3.5,4.9],
      [-17,-12,5.7,6.4],[-12,-9,4.6,5.3],[-13,-3,3.8,4],[-14,1,2.3,2.2],
      [-20,-16,4.4,6.3],[-24,-19,3.6,4.2],[-28,-23,4.5,3.9],[-24,-25,3.9,3.4],
      [-8,20,3.9,3.6],[-4,23,5,4.6],[-1,29,4.2,5.6],[2,33,3.7,3.9],
      [-53,46,3.2,3.6],[-49,49,3.6,3],[-39,-42,3.1,4.5]])
  } else if (id === 3) {
    mirror([[-64,-3,5,4.1],[-62,-9,5.9,6.2],[-57,-12,5.4,6.6],
      [-50,-11,5.3,5.7],[-44,-10,4.8,5.2],[-39,-9,4.9,4.6],
      [-31,-10,5.2,5.4],[-24,-11,5.6,6],[-20,-16,4.6,4.5],
      [-69,24,4.6,4.4],[-65,26,4.1,3.3],[-62,31,3.2,2.3],
      [-22,36,4.1,3],[-18,32,4.2,3.5],[-15,27,4.4,4.3],[-18,20,2.6,2.5],
      [-11,21,4.6,5.2],[-6,19,4.4,5],[-2,16,3.7,3],[-14,40,4.4,5.7],
      [-52,47,4,4.8],[-46,49,3.9,3.6],[-43,-35,3.4,4.2],[-38,-33,3,3],
      [-33,-31,3.7,3],[-31,-36,4.9,5.4],[-29,-41,4.3,6.4]])
  } else if(id===6) {
    // The convoy follows the gap between two tiers of bluffs and the strand.
    ridge(homeWall.slice(0,5))
    ridge([[-69,15,5.2,5.3],[-64,19,3.5,3.8],[-62,24,3.2,2.7],
      [-26,-6.5,3.3,2.7],[-21,-7.5,4,3.5],[-17,-5.8,3.6,3.3],
      [-13,-3.5,3.7,3.1],[-8,-5.2,4.3,2.7],[-2.6,-7,4.5,2.9],
      [3.6,-9.1,4.7,3],[9,-10.3,4.1,3.4],[14.2,-12.9,4.3,3.3],
      [15.7,-17.6,3.6,3.5],[11.8,-20,5.1,5.6],[6,-19,5.7,5.5],
      [-1,-16,5.8,5.8],[-7,-14,5.3,5.9],[-12,-11.9,5.8,5.8],
      [-18,-13.6,5.9,6.7],[-24,-14,4.8,6.4],[-29,-14,4.5,4.7],
      [-50,-36,5.5,5.3],[-44,-35,5.4,6.1],[-39,-38,4.3,4.7],[-34,-42,4.4,4.2],
      [-15,-47,4.4,5.2],[-10,-45,4.5,5.7],[-6,-41,3.6,4.1],[19,-52,4.2,4],
      [27,-36,4.5,5.2],[33,-34,4.5,5.7],[39,-34,5.3,5.4],[44,-36,4.2,4.1],
      [61,-28,3,3.4],[66,-24,4.6,6.3],[66,-18,4.2,4.4],[70,1,4.3,4.9]])
    for(const [x,z,r,h] of [[-20,30.6,1.2,1.2],[-8.6,30.1,1.2,1.7],[-7.2,30.8,.8,.9],
      [4,22.7,1.5,1.4],[19,21,1.8,2.2],[21,20,1.2,1.4],[22.6,21,.9,.9],[58,23,2.3,2.5]]){
      obstacles.push({x,z,r,h,islet:true})
    }
  } else {
    // Symmetric seeded clusters with a reserved main lane and two open flanks.
    for (let i = 0; i < 82; i++) {
      const x = between(-138, -3), z = between(-103,103)
      if (Math.abs(z + x * .3) < 13 || !clear(x,z,5)) continue
      const theta = between(0, Math.PI*2)
      const len = between(2,7)
      for (let k = 0; k < len; k++) {
        const px=x+Math.cos(theta)*k*5.8, pz=z+Math.sin(theta)*k*5.8, r=between(3.2,6.8)
        if (px > 2 || px < -141 || Math.abs(pz)>105 || Math.abs(pz+px*.3)<9+r) break
        if (obstacles.some(o=>Math.hypot(px-o.x,pz-o.z)<(o.r+r)*.5)) break
        mirror([[px,pz,r,between(3.1,6.8)]])
      }
      if (obstacles.length >= 142) break
    }
  }

  const shiftX=BASE_X-39, shiftZ=BASE_Z-12
  if(id!==5) {
    // Retain the close-up composition of each deployment zone. The old
    // central passes now sit between forward staging grounds and the bases.
    for (const {x,z,r,h,shelf,islet} of obstacles.slice()){
      if(shelf||islet)continue
      const sign=x<0?1:-1
      if(Math.abs(x+sign*39)>31 || Math.abs(z-sign*12)>25)continue
      ridge([[x-sign*shiftX,z+sign*shiftZ,r,h]])
    }
    if(id===4) {
      for(const sign of [1,-1])for(const side of [1,-1])for(let j=0;j<7;j++){
        const x=sign*BASE_X+side*(16+j*3.25),r=between(1.8,2.65),z=atlasCoast(map,x)-r*.69
        if(outsideBases(x,z,r))obstacles.push({x,z,r,h:between(1.8,3.45),shelf:true})
      }
    }

    // Secondary passes loop behind the highlands. Leave breaks between
    // neighboring ridges so an armored column can change lanes.
    const north=[
      [-136,-6,8,10],[-138,-16,7,8.2],[-131,-22,6,6.3],[-125,-28,6,7.6],
      [-107,-17,6,6.3],[-101,-22,5,5.1],[-94,-21,5.1,6.1],[-88,-19,4.3,4.7],
      [-122,-66,9.6,12],[-112,-68,8.1,8.7],[-105,-73,7.5,9.4],[-98,-79,5.9,6.8],
      [-131,-91,7.4,7.7],[-125,-96,6.3,9.5],[-83,-50,6.7,8.3],[-78,-44,4.3,5.7],
      [-67,-8,7.6,7],[-60,-14,6.2,6.3],[-53,-20,5.9,4.9],
      [-73,-89,10,14],[-62,-90,8,10],[-54,-86,7,7.3],[-49,-81,5.2,6.3],
      [-30,-88,8,11],[-22,-94,7.6,9.7],[-19,-103,6.5,7.5],
      [-16,-59,6.7,6.8],[-10,-64,5.3,5.1],[-3,-65,4.2,3.1],
      [9,-89,7.3,7],[16,-84,6.7,8.4],[21,-79,5.9,6.1],
      [46,-100,7.3,14],[54,-91,8.5,11.8],[58,-84,6.4,9],
      [39,-63,5.1,6.5],[45,-60,4.1,5.4],[68,-57,6,8.7],[74,-54,6.5,5.6],
      [85,-87,6.9,6.4],[93,-92,6.4,8.8],[100,-98,5.5,8.4],
      [102,-61,6.7,7.2],[110,-65,6.6,9.1],[119,-67,6.2,7.8],
      [135,-93,9,14],[139,-83,7,12],[136,-37,6,6.5],[130,-33,6.1,7.6],
      [129,-28,4.9,5.3],[-134,52,6.8,8.4],[-127,60,5,4.2]
    ]
    const region=north.map(([x,z,r,h])=>[x+between(-3.5,3.5),z+between(-3.5,3.5),r,h])
    if(sea)ridge(region)
    else mirror(region)
  }

  // Encircling routes provide land flanks, with a clear deep-water passage
  // south of the reef chain even for the largest carrier's turning circle.
  const outer=mapRandom(3817+(id===5?seed:id))
  const border=[[-189,10],[-175,-17],[-166,-61],[-200,-74],[-154,-93],
    [-172,-140],[-134,-127],[-90,-150],[-53,-143],[-21,-135],[38,-148],
    [71,-120],[111,-149],[148,-138],[182,-108],[160,-62],[194,-44],[161,-12]]
  for(const s of sea?[1]:[1,-1])for(const [bx,bz] of border){
    const angle=outer()*Math.PI
    for(let j=-2;j<=2;j++){
      const x=(bx+7.6*j*Math.sin(angle)+outer()*3)*s
      const z=(bz+7.6*j*Math.cos(angle)+outer()*3)*s
      const r=3.8+outer()*3.6,h=(1-Math.abs(j)*.22)*(10+outer()*7)
      if(Math.abs(z)<HALF_H-r&&Math.abs(x)<HALF_W-r)ridge([[x,z,r,h]])
    }
  }
  if(sea)for(const s of [-1,1])for(const [x,z] of [[156,73],[183,105],[99,119],[39,107]]){
    for(let j=-1;j<=1;j++){
      const r=2.7+outer()*3.3
      obstacles.push({x:s*(x+j*6.1),z:z+outer()*6,r,h:r*(.84+outer()*.78),islet:true})
    }
  }

  // Narrow paths connect service buildings. Wider roads lead toward the opposing base.
  for(const s of [-1,1]) {
    const route = (w, ...points) => roads.push({w, path:points.map(([x,z])=>[x*s,z*s])})
    const access=(w,...points)=>route(w,...points.map(([x,z])=>[x-shiftX,z+shiftZ]))
    access(4.4,[-96,27],[-60,17],[-51,17],[-39,12],[-31,10],[-21,8])
    access(3.6, [-39,12],[-44,5],[-50,7])
    access(2.4, [-44,5],[-43,2],[-34,2],[-30,6],[-31,10])
    access(2.8, [-39,12],[-32,17],[-26,17],[-23,11])
    access(2.9, [-39,12],[-40,22],[-42,30],[-44,39],[-41,57])
    if(id!==6)route(4.4,[-77,24],[-65,18],[-55,17],[-42,12],[-28,10],[-11,7],[0,0])
    if(s===1||!sea) {
      route(3.9,[-129,21],[-152,5],[-152,-38],[-179,-85],[-152,-114],
        [-101,-119],[-62,-114],[-12,-121],[35,-118],[83,-135],[115,-108],[139,-80],[131,-74])
      route(3.8,[-118,34],[-129,21],[-124,-10],[-109,-37],[-93,-53],[-68,-62],
        [-40,-62],[-24,-78],[4,-76],[30,-62],[57,-68],[86,-67],[96,-46],[95,-28])
      route(3.1,[-55,17],[-53,0],[-41,-21],[-29,-49],[-27,-74],[-44,-98],[-62,-114])
      route(3.1,[3,1],[10,-24],[15,-52],[9,-73],[30,-93],[35,-118])
      route(3.2,[57,-17],[67,-19],[94,-28],[121,-49],[131,-74],[115,-108])
    }
  }
  if (id===3) roads.push({w:3.9, path:[[-32,-51],[-23,-32],[-9,-12],[9,12],[23,32],[32,51]]})
  if(id===6) roads.push({w:4.5,path:[[-77,24],[-60,17],[-51,17],[-39,12],[-31,11.2],
    [-26,12],[-21,11.5],[-18,11],[-12,9.2],[-6,6.55],[0,5],[6,3.55],[12,1],
    [15,0],[18,-1.5],[21,-4.2],[29,-8],[39,-12],[51,-17],[68,-21],[77,-24]]})

  if (id !== 2) {
    const groves = [
      [-63,5,3.9],[-63,10,2.4],[-62,1,2.8],[-58,30.7,3.7],[-61,28,2.7],
      [-28,-6.5,3.4],[-24,-6.8,2.3],[-21,31.3,4.1],[-17,27,2.9],[-15,36,4.4],
      [-25,30,2.6],[-51,30,2.1],
      [-68,-24,3.7],[-60,-33,4.8],[-63,-42,4],[-65,-48,3.8],
      [-34,47,4],[-15,-34,3.7],[-7,-40,4.1],[-34,-22,3.6],[-47,-26,3.9],
      [-66,37,4],[-54,40,3.1],[-12,25.5,3.5],[-52,-43,3.4],
      [-4,35,3.7],[3,43,4.5],[-6,47,4.2]
    ]
    if(id===1 || id===4)groves.push([-9,-14,3.1],[-5,-13.4,2.5],[1,-15,2.6],[-6,15,3.4],
      [-10,21,2.3],[6,17,2.3],[7,14,2.1],[-18,23,3.8],[-64,20,3.2])
    if(id===0||id===3)groves.push([-10,-9,2.5],[-9,-14,3.6],[-8,-19,3.7])
    if(id===6)groves.push([-18,1,2.2],[-15,1,1.6],[-5,-2.2,1.5],[5,-5.6,1.6],
      [12,-7.7,1.6],[15.5,-9,1.6],[-25,-22,3.2],[-33,-26,3.7],[23,-35,3.2])
    for(const [x,z,r] of groves.slice(0,12))groves.push([x-shiftX,z+shiftZ,r])
    for(let j=0;j<47;j++){
      const x=between(-140,137),z=between(-105,-32)
      groves.push([x,z,between(2.5,5.5)])
    }
    for(const s of [1,-1]) {
      for(let [x,z,r] of groves) {
        if(id===6 && s<0 && Math.abs(x)<22)continue
        if(id===1&&s===1&&Math.abs(x)<9&&z>=13&&z<17)continue
        x*=s; z*=s
        if(id===5) {
          x += between(-9,9); z += between(-9,9)
          if (Math.abs(z+x*.3)<12+r || Math.abs(x)>HALF_W || Math.abs(z)>HALF_H) continue
        }
        if(!clear(x,z,r) || obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r+r)*.72)) continue
        obstacles.push({x,z,r,soft:true})
      }
    }
    for(const s of sea?[1]:[1,-1]){
      for(let i=0;i<84;i++){
        const x=(i<50?outer()*406-203:(147+57*outer())*(i%2?1:-1))*s
        const z=(i<50?-113-outer()*44:41-outer()*151)*s
        const r=2+outer()*3
        if(clear(x,z,r)&&!obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r))obstacles.push({x,z,r,soft:true})
      }
    }
    if(id===5)editMap(map,edits)
    // Independent seeds keep untouched stands in place while using the brush.
    for(const grove of obstacles) {
      if(!grove.soft)continue
      const {x,z,r}=grove
      const local=mapRandom(7919*x+971*z+(id===5?seed:id))
      const count = r*r * (id===3 ? .92 : .67)
      let quota = Math.round(count)
      for(let i=0; i<count*5; i++) {
        const a = local()*Math.PI*2, d = Math.sqrt(local())*r*.93
        const tx=x+Math.cos(a)*d, tz=z+Math.sin(a)*d
        const h = (2.3+local()*3.75) * (1.1-d/r*.23)
        const tr = h * (.19+local()*.08)
        if (!clear(tx,tz,tr*.45)) continue
        if (trees.some(t=>(t.x-tx)**2+(t.z-tz)**2<((tr+t.r)*.89)**2)) continue
        if (obstacles.some(o=>!o.soft && (o.x-tx)**2+(o.z-tz)**2<(o.r+tr*.45)**2)) continue
        trees.push({x:tx,z:tz,h,r:tr})
        if (--quota <= 0) break
      }
    }
  }
  for(const o of obstacles){
    o.x*=WORLD_SCALE;o.z*=WORLD_SCALE;o.r*=WORLD_SCALE
    if(!o.soft)o.h*=o.islet?12:19
  }
  for(const t of trees){
    t.x*=WORLD_SCALE;t.z*=WORLD_SCALE
    t.h*=2.15;t.r*=2.15
  }
  for(const road of roads){
    road.w*=1.65
    for(const point of road.path){point[0]*=WORLD_SCALE;point[1]*=WORLD_SCALE}
  }
  // Access lanes use physical widths and base-pad coordinates. The major
  // atlas routes above link these local yards to the rest of the battlefield.
  for(const side of [1,-1]){
    const x=-hqX*side,z=hqZ*side
    const lane=(w,...points)=>roads.push({w,path:points.map(([a,b])=>[x+a*side,z+b*side])})
    lane(7.4,[-146,-28],[-105,4],[-71,23],[-32,14],[0,0],[38,-3],[74,-13],[120,-22])
    lane(6.6,[-126,54],[-98,40],[-71,23],[-47,32],[-29,30],[0,22],[41,32],[72,31])
    lane(5.2,[-71,23],[-57,-26],[-24,-52],[26,-55],[47,-32],[74,-13])
    lane(5.3,[-30,29],[-37,67],[-31,108],[-20,164])
    if(sea)lane(6.6,[72,31],[86,138],[35,256],[35,(coastZ(map,x)-z)*side*.72],[0,(coastZ(map,x)-z)*side])
  }
  return map
}
