import {addAirport} from './airbridge-render.js'
import {airportPaved} from './airport-paint.js'
import * as T from 'three'
import {coastDistance, groundHeight, coastZ, mapRandom, HALF_W, HALF_H, BASE_X, BASE_Z} from './maps.js'
import {cliffMaterial,forest,mountains,meadow} from './terrain-natural.js'
import {addSurface} from './terrain-surface.js'
import {addEarthworks} from './coast-render.js'
import {addCity} from './city-render.js'
import {addMetropolis} from './metropolis.js'
import {cityGround,trenchDistance} from './city.js'

const tau = 2*Math.PI
const rgb = hex=>new T.Color(hex).toArray()
const shade = (c,s)=>[c[0]*s,c[1]*s,c[2]*s]
const granite=[0x82786a,0x8d8175,0x948675,0x776d65,0x8c8275,0x766d68].map(rgb)
const ochre=[0xbc8049,0xaa6c3c,0xb77643,0xc78b4e,0xa76640,0xca905a].map(rgb)

// Triangle batches have local bounds so that the command camera and shadow pass
// can cheaply reject the distant half of the level.
class Sector {
  pos=[]
  color=[]
  tri(a,b,c,ca,cb=ca,cc=ca) {
    this.pos.push(...a,...b,...c)
    this.color.push(...ca,...cb,...cc)
  }
  mesh(mat) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    g.computeVertexNormals()
    g.computeBoundingBox()
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    mesh.receiveShadow=true
    mesh.castShadow=true
    mesh.name='Escarpments and groves'
    return mesh
  }
}

export function makeTerrain(map) {
  const root=new T.Group(), clock={value:0}, sectors=new Map(), contacts=[]
  root.name='Terrain'
  const rand=mapRandom(map.id*3863+36+(map.id===5 ? map.seed : 0))
  const between=(a,b)=>a+rand()*(b-a)
  const choose=arr=>arr[(arr.length*rand())|0]
  const desert=map.id===2||!!map.geo?.desert
  const stones=desert ? ochre : granite
  const cap=rgb(desert?0xd9a561:0x778846)
  const sand=rgb(0xcaa66c)
  const trees=[],palms=[]
  const sector=(x,z)=>{
    const key=Math.floor(x/1120)*100+Math.floor(z/1120)
    if (!sectors.has(key)) sectors.set(key,new Sector())
    return sectors.get(key)
  }
  // Irregular stone columns, with a narrow beveled rim, brighter top plane
  // and a band of cool, recessed faces at the foot.
  function block(x,z,r,height,plateau=false,y=0,color=choose(stones),surface=cap) {
    const s=sector(x,z)
    if(r<.35){
      const apex=[x-.09*r,y+height,z+.14*r]
      const rim=[[x+r,y-.023,z+.09*r],[x+.21*r,y-.023,z+r],[x-r,y-.023,z+.16*r],[x+.14*r,y-.023,z-r*.71]]
      for(let i=0;i<4;i++)s.tri(rim[i],apex,rim[(i+1)%4],color)
      return
    }
    const n=plateau?21+Math.floor(rand()*6):7
    const theta=rand()*tau
    const dx=between(-.18,.18)*r,dz=between(-.18,.18)*r
    const sx=between(.88,1.05),sz=between(.86,1.13)
    const base=[], middle=[], top=[]
    const lip=plateau?between(.59,.76):between(.27,.59)
    const bevel=plateau?between(.49,.68):between(.25,.6)
    const baseY=y<-.2?-43:y-height*.15
    for (let j=0;j<n;j++) {
      const a=theta+tau*(j+between(-.16,.16))/n
      const rr=r*between(.87,1.11)
      const px=rr*Math.cos(a)*sx, pz=rr*Math.sin(a)*sz
      const k=plateau ? between(.73,.94):between(.63,.92)
      const l=lip*between(.67,1.09)
      base.push([x+px,baseY,z+pz])
      middle.push([x+px*k+dx*.52,y+height*(bevel+between(-.19,.15)),z+pz*k+dz*.52])
      top.push([x+px*l+dx,y+height*(1+between(-.17,.08)),z+pz*l+dz])
    }
    const faceColor=plateau?shade(surface,between(.87,1.12)):shade(color,1.035)
    for (let j=0;j<n;j++) {
      const k=(j+1)%n
      const ca=shade(color,between(.83,1.1)),cb=shade(ca,between(.9,1.04))
      const darkA=shade(ca,.53), darkB=shade(cb,.59)
      s.tri(base[j],middle[j],base[k],darkA,ca,darkA)
      s.tri(base[k],middle[j],middle[k],darkB,cb,cb)
      const warm=shade(ca,1.08)
      s.tri(middle[j],top[j],middle[k],ca,warm,ca)
      s.tri(middle[k],top[j],top[k],cb,warm,warm)
      s.tri(top[j],[x+dx,y+height,z+dz],top[k],faceColor,shade(faceColor,1.08),faceColor)
    }
    if (y<=0 && r>.16) contacts.push([x,z,r*1.52+.19,r>1?1.12:.84])
  }

  function cliff({x,z,r,h,shelf,islet}) {
    const tint=choose(stones)
    if(islet) {
      block(x,z,r,h,true,-.34,tint,cap)
      for(let n=0;n<5;n++) {
        const a=n*tau/5, rr=r*between(.19,.52)
        block(x+Math.sin(a)*r*.66,z+Math.cos(a)*r*.66,rr,h*between(.34,.7),false,-.31)
      }
      return
    }
    block(x,z,r,h,true,0,tint,shelf?sand:cap)
    const a=rand()*tau
    for (let n=0;n<9;n++) {
      const theta=a+(n+between(-.28,.28))*tau/9
      const k=between(.2,.45)
      const off=r*(.99-k*.74)
      const px=x+off*Math.cos(theta),pz=z+off*Math.sin(theta)
      const ridgeH=h*between(.37,.98)
      block(px,pz,r*k,ridgeH,false,0,shade(tint,between(.78,1.13)))
      if (n%2===0) {
        const d=between(.94,1.14)*r
        const u=x+d*Math.cos(theta),v=z+d*Math.sin(theta)
        const rr=between(1.52,8.64)
        block(u,v,rr,rr*between(.54,1.4))
        for(let j=0;j<2;j++) {
          const sz=between(.48,2.25)
          block(u+between(-7.8,7.8),v+between(-7.8,7.8),sz,sz*between(.33,.97))
        }
      }
    }
  }

  // Plant stands, not scaled-up trees. Each atlas tree is the seed of a
  // small copse, and the soft obstacles contain larger patches of woodland.
  function copse(x,z,r,count,y=0){
    for(let i=0;i<count;i++){
      const a=i*2.39996,dist=r*Math.sqrt(rand())
      const px=x+Math.cos(a)*dist,pz=z+Math.sin(a)*dist
      if(y===0&&pz>coastZ(map,px)-16||map.city&&cityGround(map,px,pz))continue
      const h=between(5,15.2)*(1-.17*dist/r)
      trees.push({x:px,y,z:pz,h,r:h*between(.15,.238)})
    }
    if(!y)contacts.push([x,z,r*1.4,.65])
  }

  for (const o of map.obstacles) {
    if(o.urban||map.geo||map.city&&Math.abs(o.x)<1200&&Math.abs(o.z)<800)continue
    if(o.soft){
      copse(o.x,o.z,o.r,Math.floor(o.r*o.r/65))
      continue
    }
    cliff(o)
    if(!desert&&(!o.islet||o.r>78)){
      const n=o.islet?2:3
      for(let i=0;i<n;i++){
        const theta=rand()*tau
        copse(o.x+Math.cos(theta)*o.r,o.z+Math.sin(theta)*o.r,42,18)
      }
    }
  }
  if(map.geo){
    const lanes=[]
    for(const {path,w} of map.roads){
      for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z
        lanes.push({x,z,dx,dz,k:1/Math.max(.01,dx*dx+dz*dz),width:(w+1)**2})
      }
    }
    function paved(x,z){
      if(cityGround(map,x,z))return true
      return lanes.some(l=>{
        const u=x-l.x,v=z-l.z,t=Math.max(0,Math.min(1,(u*l.dx+v*l.dz)*l.k))
        return (u-t*l.dx)**2+(v-t*l.dz)**2<l.width
      })
    }
    for(const {x,z,h,r} of map.trees){
      if(paved(x,z)||trenchDistance(map.geo,x,z,4)<4)continue
      const palm=desert||coastDistance(map,x,z)>-90||rand()<.15
      const group=palm?palms:trees
      group.push({x,z,h,r:r*(palm?1.46:1.72),y:groundHeight(map,x,z)})
      contacts.push([x,z,r*1.85,.48])
    }
    // Small, uneven shelter belts pick out the distant height field from a
    // passenger's eye level. Keep the port roads and garrison yards clear.
    const {beaches:shores,approach,bases,docks:ports}=map.scenario
    for(const [i,p] of shores.entries()){
      const angle=Math.atan2(p.x-approach[i].x,p.z-approach[i].z)
      const c=Math.cos(angle),s=Math.sin(angle)
      const plant=(u,v,h,palm)=>{
        const x=p.x+c*u+s*v,z=p.z-s*u+c*v
        if(paved(x,z)||coastDistance(map,x,z)>-13||trenchDistance(map.geo,x,z,5)<5)return
        if(bases.some(b=>Math.hypot(b.x-x,b.z-z)<200)||ports.some(b=>Math.hypot(b.x-x,b.z-z)<124))return
        if(Math.abs(x)>HALF_W-40||Math.abs(z)>HALF_H-40)return
        const y=groundHeight(map,x,z)
        const group=palm?palms:trees
        group.push({x,y,z,h,r:h*between(.31,.45)})
        contacts.push([x,z,h*.46,.73])
      }
      for(let side of [-1,1]){
        if(!desert){
          for(let j=0;j<37;j++){
            const v=between(225,842),u=side*between(v<450?125:21,420)
            for(let k=0;k<11;k++){
              plant(u+between(-33,33),v+between(-23,23),between(4.8,13.5),rand()<.15)
            }
          }
          for(let j=0;j<8;j++){
            const v=between(37,170),u=side*between(217,293)
            for(let k=0;k<8;k++)plant(u+between(-24,24),v+between(-18,18),between(5,11),rand()<.75)
          }
        }
        for(const [u,v] of [[18,83],[54,52],[54,130],[101,27],[146,28],[112,169],[155,167]]){
          if(desert&&rand()<.72)continue
          for(let j=0;j<4;j++)plant(side*u+between(-3.5,3.5),v+between(-3.6,3.6),
            j===0?between(6.2,11.8):between(.96,2.3),!j)
        }
      }
    }
    // Scatter basalt and pale stones along the full contour, including
    // sheltered coves. Keep the landing beaches and port aprons clear.
    const {cols,rows,field}=map.geo
    const {beaches=[],docks=[]}=map.scenario||{}
    const clear=[...beaches,...docks]
    // Low coastal scrub and pebbles frame the dry side of the beaches.
    for(const p of beaches){
      for(let i=0;i<180;i++){
        const x=p.x+between(-130,130),z=p.z+between(-130,130)
        const d=coastDistance(map,x,z)
        if(d< -46||d> -3||paved(x,z))continue
        const tone=choose(stones)
        for(let j=0;j<6;j++){
          const px=x+between(-3,3),pz=z+between(-3,3),y=groundHeight(map,px,pz)
          if(d< -16&&rand()<(desert?.08:.55)){
            const h=between(.38,1.25)
            trees.push({x:px,z:pz,y:y-.28*h,h,r:h*.92})
            contacts.push([px,pz,h*1.45,.48])
          }else{
            const r=between(.08,.45)
            block(px,pz,r,r*between(.43,.81),false,y-.03,shade(tone,between(.65,1.23)))
          }
        }
      }
    }
    for(let j=1;j<rows-1;j++)for(let i=1;i<cols-1;i++){
      const k=i+j*cols,d=field[k]
      if(Math.abs(d)>12||rand()>.14)continue
      const dx=field[k+1]-field[k-1],dz=field[k+cols]-field[k-cols]
      const offset=(d+between(-1.8,3))/Math.max(Math.hypot(dx,dz),.1)
      const x=(2*i/(cols-1)-1)*HALF_W-dx*offset
      const z=(2*j/(rows-1)-1)*HALF_H-dz*offset
      if(clear.some(p=>(x-p.x)**2+(z-p.z)**2<95**2))continue
      const radius=between(.48,2.9),tone=choose(stones)
      for(let n=0;n<4;n++){
        const r=n?radius*between(.14,.52):radius
        block(x+between(-2,2),z+between(-2,2),r,r*between(.48,1.06),false,-.13,shade(tone,between(.64,1.15)))
      }
    }
  }else if(!desert){
    for(const t of map.trees)copse(t.x,t.z,between(18,36),12)
    if(map.id!==5&&!map.city&&map.id!==22){
      // Windbreaks outside the deployment yards, with open gates for convoys.
      for(const sign of [-1,1]){
        for(const [x,z,r] of [[-118,-126,29],[-79,-123,28],[52,-138,43],
          [121,-132,33],[143,106,24],[119,141,27],[-155,115,32],[-181,78,26],
          [-212,-85,31],[-245,-157,54],[14,-215,51],[204,-52,25],[242,-7,42]]){
          copse((x-BASE_X)*sign,(z+BASE_Z)*sign,r,Math.round(r*1.18))
        }
      }
      // Low pine belts break the long sightlines between stands. The camera
      // sees individual trunks from the ground and a continuous canopy aloft.
      for(let i=0;i<940;i++){
        const x=between(-HALF_W,HALF_W),z=between(-HALF_H,HALF_H)
        if(z>coastZ(map,x)-32||Math.abs(z+x*.295)<260||
            (Math.abs(Math.abs(x)-BASE_X)<390&&Math.abs(Math.abs(z)-BASE_Z)<550))continue
        copse(x,z,between(16,52),15)
      }
    }
  }
  if(!map.geo)for(let i=0;i<205;i++){
    const a=tau*(i+rand()*.6)/205,co=Math.cos(a),si=Math.sin(a)
    const dist=1/Math.max(Math.abs(co)/(HALF_W+550),Math.abs(si)/(HALF_H+550))
    const x=co*dist,z=si*dist
    if(z>coastZ(map,x))continue
    block(x,z,between(219,470),between(175,485),false)
  }
  if(!map.geo&&Number.isFinite(coastZ(map,0))){
    for(let i=0;i<520;i++){
      const x=between(-HALF_W,HALF_W),z=coastZ(map,x)+between(-3.35,1.4)
      for(let j=0;j<4;j++){
        const r=between(.15,1.16)
        block(x+between(-3,3),z+between(-.58,.58),r,r*between(.53,1.32),false,-.16)
      }
    }
  }
  const updateWorks=map.geo&&addEarthworks(root,map,contacts)
  const pathAt=addSurface(root,map,contacts,clock)
  const updateCity=map.city&&addCity(root,map)
  const metropolis=map.id===21&&map.city&&addMetropolis(root,map)
  const airport=map.id===22&&addAirport(root)
  const skyline=map.geo?null:mountains(root,map)
  const updateTrees=forest(root,trees,clock,map.geo?'broadleaf':'pine')
  const updatePalms=forest(root,palms,clock,'palm')
  const paved=(x,z)=>cityGround(map,x,z)||(map.geo&&trenchDistance(map.geo,x,z,2.33)<2.33)
  const updateGrass=meadow(root,map,clock,airport?(x,z)=>airportPaved(x,z)?1:pathAt(x,z):map.city?(x,z)=>paved(x,z)?1:pathAt(x,z):pathAt)
  const material=cliffMaterial(),landCells=[]
  for(const batch of sectors.values()) {
    const m=batch.mesh(material)
    landCells.push(m)
    root.add(m)
    batch.pos=batch.color=null
  }
  sectors.clear()
  contacts.length=0
  return {
    root,
    update(t,cam,world){
      clock.value=t
      if(airport&&world)airport.update(t,cam,world)
      if(updateCity&&world)updateCity(world)
      if(metropolis)metropolis(t,cam,world?.closeup?.rail!=null&&!world.state.time?{time:world.closeup.rail}:world?.state)
      const fp=!!cam?.isPerspectiveCamera
      if(skyline)skyline.visible=!fp||cam.position.y>-.15
      pathAt.update(cam)
      for(const m of landCells){
        const b=m.geometry.boundingSphere
        const distance=fp?cam.position.distanceTo(b.center)-b.radius:0
        m.visible=!fp||distance<(cam.position.y<-.15?120:cam.position.y<7?4800:15400)
      }
      if(updateWorks)updateWorks(cam)
      updateTrees(cam)
      updatePalms(cam)
      updateGrass(cam)
    },
    dispose(){
      if(airport)airport.dispose()
      updateCity?.dispose?.()
      const mats=new Set(root.userData.treeMaterials),geoms=new Set(root.userData.forest)
      root.traverse(n=>{if(n.isMesh){geoms.add(n.geometry);mats.add(n.material);if(n.isInstancedMesh)n.dispose()}})
      for(const g of geoms)g.dispose()
      for(const m of mats)m.dispose()
      root.removeFromParent()
    }
  }
}
