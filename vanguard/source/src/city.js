// One block is 120 metres wide. Roads, lots and sight blockers are generated
// once on both peers. The renderer never supplies collision or path data.
export const BLOCK=96
const abs=Math.abs
const protectedArea=(x,z,r)=>Math.hypot(abs(x)-900,z)<230+r||Math.hypot(abs(x)-105,z)<55+r

function district(map,x,z,nx,nz,port,capital=false){
  const city=map.city??={districts:[],buildings:[],cover:[],barricades:[],wrecks:[]}
  const boulevard=map.id===18,oldTown=map.id===19
  const d={x,z,nx,nz,port,lots:[]}
  city.districts.push(d)
  const X=nx*BLOCK,Z=nz*BLOCK
  for(let i=-nx;i<=nx;i++){
    const px=x+i*BLOCK
    map.roads.push({w:i?6:8,path:[[px,z-Z],[px,z+Z]]})
  }
  for(let j=-nz;j<=nz;j++){
    const pz=z+j*BLOCK,reach=!j&&!port?840:X
    map.roads.push({w:j?6:11,path:[[x-reach,pz],[x+reach,pz]]})
  }
  for(let i=-nx;i<nx;i++)for(let j=-nz;j<nz;j++){
    const cx=x+(i+.5)*BLOCK,cz=z+(j+.5)*BLOCK
    const a=abs(i+.5),b=abs(j+.5),center=b<1&&a<2
    // Both flanks get the same cover. Palette and individual shopfronts
    // vary independently. Tall towers stay behind the first intersections.
    const seed=((a*2+3)*317+(b*2+7)*173+(j<0?15:0))|0
    const park=!port&&!center&&(boulevard?a===2.5&&b<3||seed%11===2:oldTown?seed%8===4:seed%7===3)
    const lot={x:cx,z:cz,i,j,park,seed,open:[]}
    d.lots.push(lot)
    if(park)continue
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const k=seed+41*sx*Math.sign(cx-x)+71*sz
      const warehouse=port&&(!capital||i===-2&&j>=0)||a>4||b>3
      const span=oldTown?14.6:boulevard?17:16
      const px=cx+sx*span,pz=cz+sz*span
      const crown=(!port||capital)&&!oldTown&&!boulevard&&i===-2&&j===-1&&sx===-1&&sz===-1
      const clock=boulevard&&abs(px)===31&&pz===-31
      const fountain=oldTown&&abs(px)<35&&abs(pz)<35
      const type=fountain?'fountain':clock?'clock':warehouse?'depot':oldTown?'heritage':
        boulevard?(k%3?'panel':'brick'):k%4===1?'flats':'office'
      const w=fountain?11:clock?17:warehouse?22:k%3===1?19:23
      const depth=fountain?11:clock?17:warehouse?20:k%5===2?18:22
      const r=Math.max(w,depth)*(fountain?.5:.61)
      const blocked=port?map.obstacles.some(o=>Math.hypot(px-o.x,pz-o.z)<o.r+r+1):protectedArea(px,pz,r)
      if(blocked||!(capital&&map.id===21)&&!center&&k%5===0){
        lot.open.push([px,pz])
        continue
      }
      let floors=3+k%7
      if(b<1&&cz>z)floors=3+k%3
      if(b<1&&cz<z&&a<1)floors=6+k%4
      if(b===1.5&&cz<z&&a<2)floors=9+k%6
      if(oldTown)floors=2+k%4
      if(warehouse)floors=2
      if(crown)floors=17
      if(map.id===21&&capital&&abs(pz+1300)>195)floors=4+k%13+(i===0&&sz===1?5:0)
      const h=fountain?3.45:clock?26:3.28+floors*2.55
      city.buildings.push({x:px,z:pz,w,d:depth,h,type,crown,seed:k+abs(i*11+j*19)})
      const top=h+(fountain?0:clock?16:crown?10:type==='heritage'?4.2:.58)
      map.obstacles.push({x:px,z:pz,r,h:top,urban:true})
    }
  }
  if(!port){
    // Keep full lanes along both axes. Openings between barricades take
    // infantry and vehicles of different widths.
    for(const sx of [-1,1])for(const sz of [-1,1]){
      for(const [dx,dz] of [[34,13],[49,27],[181,31],[269,11],[347,13]]){
        const x=sx*dx,z=sz*dz
        city.cover.push({x,z})
        map.obstacles.push({x,z,r:2.8,h:1.45,urban:true})
      }
    }
  }
  return map
}

export function layoutCity(map){
  district(map,0,0,6,4,false)
  for(const s of [-1,1]){
    // Suburban shelter belts sit clear of base pads and main connectors.
    for(let i=-9;i<=9;i++){
      map.trees.push({x:i*84,z:s*(461+Math.cos(i*3)*29),h:9,r:2.1})
      if(abs(i)>1)map.trees.push({x:s*(650+Math.cos(i)*18),z:i*45,h:9,r:2.1})
    }
  }
  return map
}

// A waterfront district on a flat coastal terrace. The caller chooses
// the centre, clear of the shoreline, terrain relief and starting units.
export function addPortDistrict(map,x,z){
  const target=map.scenario?.cityTarget
  const capital=target&&target.x===x&&target.z===z
  const size=capital?2:1
  return district(map,x,z,size,size,true,capital)
}

// A local street grid follows the beach. +v goes inland and +u follows
// the shore. No named locations or pre-authored deployment positions.
const shoreTypes={
  beacon:[11,11,24],signal:[12,11,16],hangar:[21,17,9],oil:[14,14,11],
  quay:[17,14,15],freight:[17,13,5],house:[15,12,8]
}
function checkShore({field,cols,rows},x,z){
  const u=(x/17280+.5)*(cols-1),v=(z/12960+.5)*(rows-1)
  if(u<0||u>=cols-1||v<0||v>=rows-1)return Infinity
  const i=Math.floor(u),j=Math.floor(v),k=i+j*cols,a=u-i,b=v-j
  return (field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+cols]*(1-a)+field[k+cols+1]*a)*b
}

export function addBeachDistrict(map,beach,approach,team){
  const pads=[]
  const length=Math.hypot(approach.x-beach.x,approach.z-beach.z)
  if(!map.geo||length<1)return pads
  const city=map.city??={districts:[],buildings:[],cover:[],barricades:[],wrecks:[]}
  city.harbors??=[]
  const c=(beach.z-approach.z)/length,s=(beach.x-approach.x)/length
  const point=(u,v)=>[beach.x+c*u+s*v,beach.z-s*u+c*v]
  const {bases,docks}=map.scenario
  const yaw=Math.atan2(s,c),seed=map.id*41+team*7
  const fits=(x,z,r)=>{
    const near=o=>Math.hypot(o.x-x,o.z-z)
    if(bases.some(p=>near(p)<210+r)||docks.some(p=>near(p)<120+r))return false
    if(city.districts.some(d=>abs(d.x-x)<d.nx*BLOCK+9+r&&abs(d.z-z)<d.nz*BLOCK+9+r))return false
    if(map.obstacles.some(o=>near(o)<o.r+r+2))return false
    if(checkShore(map.geo,x,z)>-r-4)return false
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      if(checkShore(map.geo,x+r*Math.sin(a),z+r*Math.cos(a))>-4)return false
    }
    return true
  }
  const road=(u1,v1,u2,v2)=>{
    const n=Math.ceil(Math.hypot(u2-u1,v2-v1)/4)
    let end
    for(let i=0;i<=n;i++){
      const [x,z]=point(u1+(u2-u1)*i/n,v1+(v2-v1)*i/n)
      if(checkShore(map.geo,x,z)>-7||map.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+3.6))break
      end=[x,z]
    }
    const start=point(u1,v1)
    if(end&&Math.hypot(start[0]-end[0],start[1]-end[1])>12)
      map.roads.push({path:[start,end],w:5,coastal:true})
  }
  for(const side of [-1,1]){
    const fresh=[],tower=side===(team?1:-1)?'beacon':'signal'
    const stores=side<0?['hangar','oil','oil','freight']:['hangar','freight','house','hangar']
    const front=[tower,'hangar','quay','freight']
    const rear=seed%2?['house','house','hangar','oil']:['oil','house','freight','house']
    let extent=0
    for(const [v,row] of [[51,front],[96,stores],[137,rear]]){
      for(let i=0;i<row.length;i++){
        const type=row[i],[w,d,h]=shoreTypes[type],r=Math.hypot(w,d)*.5+2
        for(const [du,dv] of [[0,0],[-4,3],[4,4],[0,-4]]){
          const u=side*(84+i*35+du)
          const [x,z]=point(u,v+dv)
          if(!fits(x,z,r)||fresh.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r))continue
          const b={x,z,w,d,h,r,type,coastal:true,yaw,seed:seed+v+i*113+side}
          fresh.push(b)
          pads.push({x,z,r})
          extent=Math.max(extent,abs(u))
          break
        }
      }
    }
    if(fresh.length<2){
      pads.length-=fresh.length
      continue
    }
    city.harbors.push({x:beach.x,z:beach.z,side,c,s,extent})
    for(const b of fresh){
      city.buildings.push(b)
      map.obstacles.push({x:b.x,z:b.z,r:b.r-2,h:b.h,urban:true,coastal:true})
    }
    road(0,74,side*(extent+8),74)
    road(0,116,side*(extent+8),116)
    road(side*63,74,side*63,116)
    if(extent>147)road(side*136,74,side*136,116)
  }
  if(pads.length)road(0,17,0,160)
  return pads
}

export function cityGround(map,x,z){
  if(map.city?.harbors?.some(h=>{
    const dx=x-h.x,dz=z-h.z,u=(h.c*dx-h.s*dz)*h.side,v=h.s*dx+h.c*dz
    return u>53&&u<h.extent+18&&v>31&&v<155
  }))return true
  return map.city?.districts.some(d=>{
    const dx=abs(x-d.x),dz=abs(z-d.z)
    return dx<d.nx*BLOCK+7&&dz<d.nz*BLOCK+7||!d.port&&dz<13&&dx<840
  })
}

// A dugout follows the shore in its own local frame. A bounding rectangle
// filters most queries (including every unit in a distant district).
function distanceToLane(line,x,z,limit){
  if(x<line.x0-limit||x>line.x1+limit||z<line.z0-limit||z>line.z1+limit)return limit
  let nearest=limit*limit
  for(const p of line.segments){
    const u=x-p.x,v=z-p.z,t=Math.max(0,Math.min(1,(u*p.dx+v*p.dz)*p.inv))
    nearest=Math.min(nearest,(u-p.dx*t)**2+(v-p.dz*t)**2)
  }
  return Math.sqrt(nearest)
}

export function trenchCover(map,x,z){
  return !!map.geo?.lanes?.some(line=>distanceToLane(line,x,z,1.36)<1.36)
}

export function trenchDistance(geo,x,z,limit){
  if(geo.lanes)for(const line of geo.lanes)limit=distanceToLane(line,x,z,limit)
  return limit
}

// Earthworks are part of the height field. The gun emplacements are
// destructible units, so only their adjoining earthworks belong to the map.
export function coastalWorks(map){
  const {bases,beaches,approach,type}=map.scenario
  const teams=type==='landing'?[1]:type==='defend'?[0]:type==='islands'?[0,1]:type==='quartet'?[1,2,3,4]:[]
  const lanes=map.geo.lanes=[],posts=map.geo.posts=[]
  for(const team of teams){
    const b=beaches[team],a=approach[team]
    const l=Math.hypot(b.x-a.x,b.z-a.z),c=(b.z-a.z)/l,s=(b.x-a.x)/l
    const world=(u,v)=>({x:b.x+c*u+s*v,z:b.z-s*u+c*v})
    const okay=(p,r)=>checkShore(map.geo,p.x,p.z)<-r-4&&
      !map.obstacles.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<o.r+r)&&
      bases.every(base=>Math.hypot(base.x-p.x,base.z-p.z)>r+164)
    for(const side of [-1,1]){
      // The central road and the two vehicle lanes remain open.
      function dig(path){
        const points=[],segments=[]
        for(const [u,v] of path){
          const q=world(side*u,v)
          if(!okay(q,8))break
          const p=points.at(-1)
          if(p){
            const dx=q.x-p.x,dz=q.z-p.z
            if(!okay({x:p.x+dx*.5,z:p.z+dz*.5},8))break
            segments.push({...p,dx,dz,inv:1/(dx*dx+dz*dz)})
          }
          points.push(q)
        }
        if(!segments.length)return
        const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
        lanes.push({team,side,points,segments,x0:Math.min(...xs),x1:Math.max(...xs),
          z0:Math.min(...zs),z1:Math.max(...zs)})
      }
      dig([[13,146],[27,146],[33,151],[40,146],[54,146],[65,160],[74,163],[82,160],[99,163]])
      dig([[17,146],[16,135],[22,128],[36,128]])
      dig([[21,93],[29,93],[34,98],[38,98]])
      dig([[22,61],[31,61],[37,56],[48,56]])
      for(const [u,v] of [[33,39],[39,81],[29,112],[52,161]]){
        const p=world(side*u,v)
        if(okay(p,11))posts.push({...p,side,team,yaw:Math.atan2(s,c),v})
      }
    }
  }
}

// Extend the capital's grid all the way from the wharf to the command plaza.
// The original headquarters and working yards retain their simulation IDs.
export function capitalDistrict(map){
  const {city,scenario}=map,{cityTarget,bases}=scenario
  const z=cityTarget.z
  const towers=city.landmarks=[
    {x:1992,z:z-144,r:25,h:238,kind:'radio'},
    {x:2664,z:z-144,r:23,h:446,kind:'spire'}
  ]
  district(map,2520,z,3,2,true,true)
  // Close the skyline with a bank of residential blocks along each side
  // street. Their foundations and collision disks are the same lots as downtown.
  for(const s of [-1,1])for(const x of [1944,2136,2328,2520,2712])
    district(map,x,z+s*288,1,1,true,true)
  const reserved=(x,v,r)=>{
    if(towers.some(t=>Math.hypot(x-t.x,v-t.z)<r+t.r))return true
    if(Math.abs(x-bases[1].x)<96+r&&Math.abs(v-z)<73+r)return true
    return Math.hypot(x-2744,v-z-32)<34+r||Math.hypot(x-2720,v-z+72)<11+r
  }
  const remove=new Set()
  city.buildings=city.buildings.filter(b=>{
    if(!b.coastal&&reserved(b.x,b.z,Math.max(b.w,b.d)*.61)){
      remove.add(b.x+','+b.z)
      return false
    }
    return true
  })
  map.obstacles=map.obstacles.filter(o=>!o.urban||!remove.has(o.x+','+o.z))
  // Mid-rise offices around the headquarters square. Leave the factory
  // gates, vehicle hardstands and the main approach open to both sides.
  for(const [i,[x,v]] of [[2595,-36],[2598,41],[2656,64],[2656,-86],
    [2500,-70],[2714,-23],[2627,-91],[2559,87],[2591,85]].entries()){
    if(map.obstacles.some(o=>Math.hypot(o.x-x,o.z-v-z)<o.r+11))continue
    const h=18+(i*13%17),r=10.4
    city.buildings.push({x,z:z+v,w:16,d:16,h,type:i%3?'office':'flats',seed:801+i,concrete:true})
    map.obstacles.push({x,z:z+v,r,h,urban:true})
  }
  for(const t of towers)map.obstacles.push({x:t.x,z:t.z,r:t.r,h:t.h,urban:true,landmark:true})
  for(let i=-5;i<=5;i++){
    for(const side of [-1,1]){
      const x=2040+i*12,z0=z+side*10
      if(i===0||Math.abs(i)===1)continue
      if(i%2===0)city.barricades.push({x,z:z0,yaw:0})
    }
  }
  // Keep a clear passage for both armor and infantry down each avenue.
  for(let i=0;i<7;i++){
    const x=1848+i*96,sign=i%2?1:-1
    for(const side of [-1,1]){
      city.barricades.push({x:x+side*18,z:z+side*7.4,yaw:Math.PI*.46*sign})
      city.barricades.push({x:x+side*7,z:z+side*61,yaw:Math.PI*.5})
    }
    city.wrecks.push({x:x+sign*34,z:z-sign*8,yaw:Math.PI*.5+sign*.34,kind:'car',at:0})
    city.wrecks.push({x:x-sign*7,z:z+sign*39,yaw:sign*.38,kind:'car',at:0})
  }
  for(const p of [...city.barricades,...city.wrecks]){
    const r=p.kind?2.3:1.05
    for(const d of p.kind?[0]:[-2,0,2])map.obstacles.push({
      x:p.x+d*Math.cos(p.yaw),z:p.z-d*Math.sin(p.yaw),r,h:1.25,soft:true,urban:true,roadblock:true
    })
  }
}

// IDs depend only on the board, never on the order in which peers join.
export function urbanLots(map){
  const {city}=map
  if(!city||![9,18,19,21].includes(map.id))return map
  const obstacles=new Map(map.obstacles.filter(o=>o.urban).map(o=>[o.x+','+o.z,o]))
  for(const [i,b] of city.buildings.entries()){
    if(b.coastal||b.type==='fountain'||b.type==='clock'||map.id===21&&(b.x<1800||Math.abs(b.z+1300)>390))continue
    const o=obstacles.get(b.x+','+b.z)
    if(!o)continue
    b.bid=o.bid=i+1
    b.r=o.r
    b.integrity=Math.round((118+Math.min(37,b.h)*3.3)*(b.concrete?3.4:1))
  }
  return map
}
