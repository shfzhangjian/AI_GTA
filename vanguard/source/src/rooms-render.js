// Close-up replacement for a batched facade. Build only occupied or
// breached lots, and only while near enough to see into them.
import {plan,lane,laneWidth,flight,run,door,halfDoor,holeKey} from './rooms.js'
import {storefront} from './city-frontage.js'

const graphite=0x232c31,alloy=0x707e87,trim=0xd3d4cf,paint=0xd8c79f
const teal=0x26656a,safety=0xe9a027,dust=0x63584e
const digits=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f]
function number(m,n,x,y,z){
  const text=String(n)
  for(let i=0;i<text.length;i++){
    const bits=digits[+text[i]],dx=x+(i-(text.length-1)*.5)*.23
    for(let k=0;k<7;k++)if(bits&(1<<k)){
      const along=k%3===0
      m.box(dx+(along?0:k<3?.082:-.082),y+[.18,.09,-.09,-.18,-.09,.09,0][k],z,
        along?.162:.028,along?.027:.161,.017,0xfff1ca)
    }
  }
}
function partition(m,p,y,height,f,hole,roof,detail){
  if(roof&&p.wall<0)return
  const horizontal=p.w>p.d
  const length=horizontal?p.w:p.d,depth=horizontal?p.d:p.w
  const box=(offset,h,w,H,d,c,style=0)=>{
    if(w<.005||H<.005)return
    m.box(p.x+(horizontal?offset:0),y+h,p.z+(horizontal?0:offset),
      horizontal?w:d,H,horizontal?d:w,c,0,style)
  }
  const outside=p.wall>=0
  const tint=outside?0xb6b5aa:0xd9cead
  const side=length/2
  if(hole){
    // Sheared lintel and rebar stubs leave the removed cell passable.
    for(const sign of [-1,1]){
      for(let k=0;k<4;k++){
        const w=.34-.07*k
        box(sign*(side-w/2),height-.18*(k+1),w,.182,depth+.14,dust,12)
      }
      box(sign*(side-.27),height-.43,.48,.033,.039,0x452e26)
    }
    for(let i=0;i<8;i++)box(side*Math.sin(i*5.1)*.96,0,.34,.025+i%3*.03,depth+.11*(1+i%4),i%2?0x887665:dust,12)
    return
  }
  const solid=(u,w)=>{
    box(u,0,w,height,depth,tint,12.5)
    if(detail&&!roof){
      box(u,.005,w,.12,depth+.041,graphite)
      box(u,.128,w,.53,depth+.022,outside?0x787d76:0x587676,12)
      box(u,.67,w,.044,depth+.033,outside?0x454d4c:teal)
    }
  }
  if(roof||p.kind==='wall'){
    solid(0,length)
    if(roof)box(0,height,length,.072,depth+.07,alloy)
    return
  }
  const entry=door(p,f),clear=entry?2.09:1.93,r=entry?halfDoor:1.18
  for(const sign of [-1,1]){
    solid((side+r)*.5*sign,side-r)
    box((r+.01)*sign,0,.082,clear,depth+.064,graphite)
    if(detail)box((r-.03)*sign,0,.021,clear,depth+.085,alloy)
  }
  box(0,clear,r*2,height-clear,depth,tint,12)
  box(0,clear-.02,r*2+.11,.066,depth+.078,graphite)
  if(entry){
    if(detail){
      box(0,clear+.087,.68,.14,depth+.04,0x008a6c)
      box(0,clear+.14,.46,.041,depth+.05,0xddffee)
    }
  }else{
    box(0,0,r*2,.69,depth,tint,12)
    box(0,.69,r*2+.1,.055,depth+.29,alloy,12)
    if(detail){
      box(0,.745,r*2,.036,depth+.035,graphite)
      box(0,1.836,r*2,.051,depth+.05,alloy)
      box(-1.08,1.16,.043,.262,depth+.12,graphite)
    }
  }
}
function landing(m,a,f,detail){
  const y=a.Y[f],{W,D}=a
  const slab=(x,z,w,d)=>{
    m.box(x,y-.14,z,w,.14,d,0x939795,0,12,f===a.roof?4:14)
    if(detail&&f){
      // Batch omits undersides below 1m. These are occupied ceilings.
      m.box(x,y-.147,z,w,.007,d,0xb8b7a9)
    }
  }
  if(!f)slab(0,0,W*2,D*2)
  else{
    const x=lane(f-1),l=x-laneWidth/2,r=x+laneWidth/2
    slab((l-W)/2,0,l+W,D*2)
    slab((r+W)/2,0,W-r,D*2)
    for(const s of [-1,1])slab(x,(D+flight)*.5*s,laneWidth,D-flight)
  }
  if(f===a.roof)return
  const rise=a.Y[f+1]-y,steps=Math.ceil(rise/.174),step=flight*2/steps,h=rise/steps
  const x=lane(f),s=run(f)
  for(let i=0;i<steps;i++){
    const z=s*((i+.5)*step-flight),top=y+(i+1)*h
    m.box(x,top-.24,z,laneWidth,.24,step,alloy,0,12,4)
    if(detail)m.box(x,top-.021,z-s*(step*.5-.018),laneWidth-.06,.027,.04,i%4?trim:safety)
  }
  for(const side of [-1,1]){
    const edge=x+side*(laneWidth*.5-.036)
    for(let i=0;i<=6;i++)m.box(edge,y+i*rise/6,s*flight*(i/3-1),.045,.85,.049,graphite)
    for(const v of [.45,.83]){
      const start=m.pos.length
      m.box(edge,y+v,0,.06,.064,2*flight,graphite)
      for(let j=start;j<m.pos.length;j+=3)m.pos[j+1]+=rise*(.5+s*m.pos[j+2]/(2*flight))
    }
  }
  // Guard the blind end of the well, below the high end of the next run.
  m.box(x,y,s*flight,laneWidth,.72,.12,graphite)
  if(detail){
    m.box(x,y+.72,s*flight,laneWidth,.05,.13,safety)
    m.box(x,y+.13,s*flight,.85,.54,.15,teal)
    number(m,f+1,x,y+.37,s*flight+.083)
    for(let i=0;i<3;i++){
      const z=-s*(flight+.27+i*.25)
      m.box(x,y+.011,z,.57,.009,.055,safety)
    }
  }
}
function interior(m,a,f){
  const y=a.Y[f],ceil=a.Y[f+1]-.17
  // Suspended strip lights, trunking, fire hose and room signage.
  for(const z of [-4,0,4]){
    m.box(-.05,ceil-.048,z,1.62,.058,.32,graphite)
    m.box(-.05,ceil-.086,z,1.48,.044,.23,0xfff9d7,0,13)
    const h=ceil-.087
    m.face([[-.79,h,z-.115],[.69,h,z-.115],[.69,h,z+.115],[-.79,h,z+.115]],0xfff4cc,13)
    const k=m.pos.length
    m.box(0,1.3,0,.42,.62,.088,teal)
    number(m,f+1,0,1.595,.052)
    m.box(0,1.854,.051,.42,.026,.015,safety)
    m.place(k,-2,y+.21,z+(z<0?-1.72:1.47),Math.PI/2)
  }
  for(const x of [.68,.87])m.box(x,ceil-.055,0,.057,.058,a.D*2-.61,0x904434)
  for(const z of [-1.44,1.44]){
    m.box(-1.98,y+.73,z,.19,.69,.46,0x8f3930,.022)
    m.box(-1.874,y+1.04,z,.023,.09,.27,paint)
    m.box(-1.873,y+.83,z+.16,.034,.096,.033,graphite)
    for(let i=0;i<4;i++)m.box(-1.875,y+1.19+i*.036,z,.022,.017,.25,graphite)
  }
  for(const s of [-1,1]){
    const x=-a.W+.51,z=s*(a.D-1.91)
    // Lockers against the back wall, shallow wall chart, and file binders.
    m.box(x,y,z,.46,1.74,2.38,graphite)
    for(let k=-1;k<=1;k++){
      m.box(x+.23,y+.073,z+k*.76,.072,1.61,.712,0x51656c)
      m.box(x+.28,y+.94,z+k*.76+.23,.036,.226,.036,alloy)
      for(let i=0;i<3;i++)m.box(x+.274,y+1.38+i*.06,z+k*.76,.032,.026,.48,graphite)
    }
    const z2=s*2.15
    m.box(-5.54,y+.86,z2,2.66,1.05,.09,graphite)
    m.box(-5.54,y+.9,z2+s*.051,2.55,.96,.02,0x957553)
    for(let i=0;i<5;i++){
      m.box(-6.36+i*.393,y+1+i%2*.14,z2+s*.067,.31,.47,.018,i%2?trim:paint)
      for(let k=0;k<3;k++)m.box(-6.36+i*.393,y+1.12+i%2*.14+k*.062,z2+s*.079,.22,.016,.012,alloy)
    }
    m.box(.1,y+.003,s*3.65,1.52,.009,.42,teal)
    m.box(.1,y+.014,s*3.65,1.08,.008,.066,trim)
    for(let i=0;i<4;i++)m.box(.62-i*.06,y+.014,s*3.65,.07,.008,.08+.083*i,trim)
  }
}
function model(group,Batch,mat,b,breaches,focus,atlas){
  const a=plan(b),m=new Batch(),holes=new Set(breaches.map(p=>p.floor*128+p.part))
  for(let f=0;f<=a.roof;f++){
    const roof=f===a.roof,y=a.Y[f],height=roof?.7:a.Y[f+1]-y-.14
    const detail=Math.abs(f-focus)<2
    landing(m,a,f,detail)
    for(const p of a.walls)partition(m,p,y,height,f,holes.has(holeKey(f,p)),roof,detail)
    if(detail&&!roof)interior(m,a,f)
  }
  if(atlas)storefront(m,b,true)
  const mesh=m.flush(group,mat,true)
  mesh.name='Walkable floors '+b.bid
  mesh.position.set(b.x,b.y||0,b.z)
  return mesh
}
export function roomView(group,blocks,Batch,mat,atlas,hide){
  const active=new Map()
  return world=>{
    const urban=world.state.urban,{x,z,fps}=world.view
    const wanted=new Map(),breaches=new Map()
    // The batch is updated after room visibility. Read this snapshot's actual
    // damage so a new mesh never renders an intact facade for one frame.
    const damageOf=id=>1-(urban.scars.find(p=>p.id===id)?.hp??1)
    const near=(id,r)=>{
      const b=blocks.get(id)?.b
      return b&&Math.max(Math.abs(b.x-x),Math.abs(b.z-z))<r+(active.has(id)?19:0)
    }
    for(const p of urban.breaches||[]){
      if(!near(p.id,104))continue
      if(!breaches.has(p.id))breaches.set(p.id,[])
      breaches.get(p.id).push(p)
      wanted.set(p.id,-2)
    }
    for(const u of world.state.entities)if(u.garrison){
      if(u.id===fps)wanted.set(u.garrison,u.floor??1)
      else if(near(u.garrison,55)&&!wanted.has(u.garrison))wanted.set(u.garrison,-2)
    }
    for(const [id,item] of active){
      const list=breaches.get(id)||[]
      if(item.focus===wanted.get(id)&&item.last===list.at(-1)?.at&&item.count===list.length){
        const damage=damageOf(id)
        if(item.damage!==damage){
          const attr=item.mesh.geometry.attributes.damage
          attr.array.fill(damage*.81);attr.needsUpdate=true
          item.damage=damage
        }
        continue
      }
      hide(item.block,false)
      item.mesh.removeFromParent();item.mesh.geometry.dispose()
      active.delete(id)
    }
    for(const [id,focus] of wanted){
      if(active.has(id))continue
      const block=blocks.get(id)
      if(!block||block.triangles||urban.rubble.some(p=>p.id===id))continue
      const list=breaches.get(id)||[]
      const mesh=model(group,Batch,mat,block.b,list,focus,atlas)
      const damage=damageOf(id)
      mesh.geometry.attributes.damage.array.fill(damage*.81)
      hide(block,true)
      active.set(id,{block,mesh,focus,damage,last:list.at(-1)?.at,count:list.length})
    }
  }
}
