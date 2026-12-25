import {HANGARS,RUNWAYS} from './airbridge.js'
import {WORLD_SCALE as S,coastZ,mapRandom,brushRadius,laneRadius,HALF_W,HALF_H,BASE_X,BASE_Z} from './maps.js'
import {DEFS} from './sim.js'

const twoPI=Math.PI*2, WIDTH=HALF_W*2, HEIGHT=HALF_H*2
const cache=new WeakMap()
const elevations=new Map()
const colors=['#39b4ff','#ff5d51']
const outlines=['#062d5a','#56131b']
const rect=(c,x,y,w,h,fill)=>{ c.fillStyle=fill;c.fillRect(x,y,w,h) }
function disk(c,x,z,r,fill){
  c.beginPath();c.arc(x,z,r,0,twoPI);c.fillStyle=fill;c.fill()
}
function contour(c,path){
  c.beginPath()
  for(const [x,z] of path)c.lineTo(x,z)
}
function marker(c,x,z,team,size=1) {
  c.save()
  c.translate(x,z)
  c.scale(size,size)
  c.rotate(Math.PI*.25)
  rect(c,-3.9,-3.9,7.8,7.8,outlines[team])
  rect(c,-3.25,-3.25,6.5,6.5,'#e6f5ff')
  rect(c,-2.74,-2.74,5.48,5.48,colors[team])
  rect(c,-1,-1,2,2,'#fff')
  c.restore()
}

// Continuous bands and a sunward slope tint help small variations stay legible
// when a 576 px map is downsampled to 160 px on a touch screen.
export const chartScale=map=>map.scenario?.type==='city'?6:map.id===22?3.5:1
// The city tab magnifies the street grid without changing the scale of the
// match minimap. Both the paint pass and pointer hit testing use this frame.
function cityFrame({objectives}){
  const first=objectives[0],last=objectives.at(-1)
  return {x:(first.x+last.x)/2,z:(first.z+last.z)/2,
    zoom:WIDTH/Math.max(1350,(last.x-first.x)*1.55)}
}
export function chartPoint(event,canvas,map){
  const frame=cache.get(canvas)?.frame
  const r=canvas.getBoundingClientRect(),scale=frame?.zoom||chartScale(map)
  const center=t=>Math.max(-1,Math.min(1,2*t-1))
  return {x:(frame?.x||0)+center((event.clientX-r.left)/r.width)*HALF_W/scale,
    z:(frame?.z||0)+center((event.clientY-r.top)/r.height)*HALF_H/scale}
}

function islandRelief(c,map,key){
  const {cols,rows,field,relief,desert}=map.geo
  const land=desert?[205,157,99]:[109,150,97],rock=desert?[147,88,49]:[178,165,119]
  const layer=document.createElement('canvas')
  layer.width=cols;layer.height=rows
  const ctx=layer.getContext('2d'),img=ctx.createImageData(cols,rows),p=img.data
  for(let i=0;i<field.length;i++){
    const d=field[i],h=relief[i],k=4*i
    if(d>0){
      const band=Math.exp(-d/204),edge=(d<25?54:0)+(d%110<14?11:0)
      p[k]=25+18*band+edge;p[k+1]=68+111*band+edge;p[k+2]=96+88*band+edge
    }else{
      const slope=((relief[i+1]??h)-(relief[i-1]??h)+(relief[i+cols]??h)-(relief[i-cols]??h))
      const shade=Math.min(1.42,Math.max(.54,1+slope*.021+(h>0&&h%24<2?.06:0)))
      const t=Math.min(1,h/105),shore=Math.max(0,1+d/68)
      for(let j=0;j<3;j++)p[k+j]=((land[j]*(1-t)+rock[j]*t)*shade)*(1-shore)+[249,220,151][j]*shore
    }
    p[k+3]=255
  }
  ctx.putImageData(img,0,0)
  if(elevations.size>=14)elevations.delete(elevations.keys().next().value)
  elevations.set(key,layer)
  c.drawImage(layer,-HALF_W,-HALF_H,WIDTH,HEIGHT)
}

function relief(c,map) {
  const key=map.id===5?'custom'+map.seed:map.id
  const saved=elevations.get(key)
  if(saved){c.drawImage(saved,-HALF_W,-HALF_H,WIDTH,HEIGHT);return}
  if(map.geo)return islandRelief(c,map,key)
  const rand=mapRandom(513+map.id*27+(map.id===5?map.seed:0))
  const img=c.createImageData(432,324),pixels=img.data
  const points=Float32Array.from({length:64*64},rand)
  const soft=t=>t*t*(3-2*t)
  function noise(x,z){
    const i=x|0,j=z|0,s=soft(x-i),t=soft(z-j),k=i+j*64
    return (points[k]*(1-s)+points[k+1]*s)*(1-t)+(points[k+64]*(1-s)+points[k+65]*s)*t
  }
  const desert=map.id===2, dusk=map.id===3
  const base=desert?[144,104,70]:dusk?[57,73,74]:[77,106,71]
  const top=desert?[215,176,117]:dusk?[120,132,115]:[149,158,92]
  let k=0
  for(let z=0;z<324;z++){
    let prev=0
    for(let x=0;x<432;x++){
      const elevation=noise(x/72,z/72)*.56+noise(x/24,z/24)*.31+noise(x/10,z/10)*.13
      const line=elevation*10%1
      const shade=.87+(rand()-.5)*.086+(elevation-prev)*1.6+(line>.92?.047:0)
      for(let j=0;j<3;j++)pixels[k++]=(base[j]+(top[j]-base[j])*elevation)*shade
      pixels[k++]=255
      prev=elevation
    }
  }
  const layer=document.createElement('canvas')
  layer.width=432;layer.height=324
  layer.getContext('2d').putImageData(img,0,0)
  if(elevations.size>=10)elevations.delete(elevations.keys().next().value)
  elevations.set(key,layer)
  c.drawImage(layer,-HALF_W,-HALF_H,WIDTH,HEIGHT)
}

function water(c,map) {
  if(map.geo||!Number.isFinite(coastZ(map,0)))return
  const shore=[]
  for(let x=-HALF_W-S;x<=HALF_W+S;x+=S)shore.push([x,coastZ(map,x)])
  contour(c,shore)
  c.lineJoin='round'
  for(const [w,color] of [[9,'#bea16966'],[5,'#e0bc79bd'],[.85,'#ffebba']]){
    c.lineWidth=S*(map.id===6&&w>1?w*1.45:w);c.strokeStyle=color;c.stroke()
  }
  c.lineTo(HALF_W+2,HALF_H+1);c.lineTo(-HALF_W-2,HALF_H+1)
  const sea=c.createLinearGradient(0,-8,0,HALF_H)
  sea.addColorStop(0,'#397c86');sea.addColorStop(1,'#203f59')
  c.fillStyle=sea;c.fill()
  c.save()
  c.clip()
  for(let i=1;i<=7;i++){
    contour(c,shore.map(([x,z])=>[x,z+S*(1.1*i*i+Math.sin(x*.4/S+i)*.4)]))
    c.strokeStyle='#8cf9ef33';c.lineWidth=.65*S;c.stroke()
  }
  c.restore()
}

function rocks(c,map) {
  if(map.scenario){
    for(const d of map.city?.districts||[]){
      for(const lot of d.lots)rect(c,lot.x-39,lot.z-39,78,78,lot.park?'#497853':'#657378')
    }
    for(const b of map.city?.buildings||[]){
      c.save();c.translate(b.x,b.z);c.rotate(-(b.yaw||0))
      rect(c,-b.w/2,-b.d/2,b.w,b.d,'#d1c5b0')
      c.restore()
    }
    return
  }
  const random=mapRandom(2462)
  const desert=map.id===2
  const items=map.obstacles.filter(o=>!o.soft).sort((a,b)=>a.z-b.z)
  const rims=items.map(o=>{
    const a=random()*twoPI
    return Array.from({length:9},(_,i)=>{
      const angle=a+i*twoPI/9
      const r=o.r*(.8+.36*random())
      return [Math.cos(angle)*r,Math.sin(angle)*r]
    })
  })
  for(const [scale,dz,tint] of [[1.25,.7,'#091f2980'],[1,.25,desert?'#824e30':'#514e46'],
    [.93,0,desert?'#b57342':'#857c6e'],[.73,-.3,desert?'#dda962':'#b3a88e']]){
    for(let i=0;i<items.length;i++){
      const o=items[i]
      c.beginPath()
      for(const [dx,dy] of rims[i])c.lineTo(o.x+dx*scale,o.z+dy*scale+dz*S)
      c.fillStyle=tint
      c.fill()
    }
  }
  for(const o of map.obstacles)if(o.soft)disk(c,o.x,o.z,o.r*.97,'#132f30a3')
  c.beginPath()
  for(const t of map.trees){
    const r=t.r*18
    c.moveTo(t.x+r,t.z)
    c.arc(t.x,t.z,r,0,twoPI)
  }
  c.fillStyle='#1e472fcc';c.fill()
}

function reserved(c) {
  c.save()
  c.setLineDash([2.5*S,2.5*S])
  c.lineWidth=.65*S
  c.strokeStyle='#e4f4ff8c'
  const a=BASE_X-19*S-brushRadius,z=a*BASE_Z/BASE_X, dz=(laneRadius+brushRadius)*Math.hypot(BASE_Z,BASE_X)/BASE_X
  contour(c,[[-a,z-dz],[a,-z-dz],[a,dz-z],[-a,z+dz]])
  c.closePath()
  c.fillStyle='#c4efff13';c.fill();c.stroke()
  for(const sign of [-1,1]) {
    c.beginPath()
    const x=sign*BASE_X-19*S-brushRadius, y=-sign*BASE_Z-15*S-brushRadius
    const w=38*S+brushRadius*2, h=30*S+brushRadius*2
    if(c.roundRect)c.roundRect(x,y,w,h,brushRadius)
    else c.rect(x,y,w,h)
    c.fillStyle=sign===1?'#fb62571c':'#35bcff21'
    c.fill()
    c.stroke()
  }
  c.restore()
}

export function paintMap(canvas,map,showBases=true,frame=null) {
  const c=canvas.getContext('2d')
  c.save()
  const zoom=frame?.zoom||chartScale(map)
  c.setTransform(canvas.width*zoom/WIDTH,0,0,canvas.height*zoom/HEIGHT,canvas.width/2,canvas.height/2)
  if(frame)c.translate(-frame.x,-frame.z)
  relief(c,map)
  c.lineJoin=c.lineCap='round'
  for(const {w,path} of map.roads) {
    contour(c,path)
    if(map.scenario){
      c.lineWidth=w*2;c.strokeStyle=map.geo?'#f7d49177':'#465056';c.stroke()
      continue
    }
    c.lineWidth=2.05*S;c.strokeStyle='#d3bb861c';c.stroke()
    c.lineWidth=.85*S;c.strokeStyle='#f2d5994a';c.stroke()
  }
  if(map.id===22){
    for(const z of RUNWAYS){
      rect(c,-1360,z-24,2720,48,'#192633')
      for(let i=-1300;i<1360;i+=100)rect(c,i,z-4,46,8,'#ebddad')
    }
    for(const [x,z,w,h] of HANGARS)rect(c,x-w/2,z-h/2,w,h,'#92a9ba')
  }
  water(c,map)
  rocks(c,map)
  const edge=c.createRadialGradient(0,0,64*S,0,0,HALF_W*1.28)
  edge.addColorStop(0,'#041e3112');edge.addColorStop(.5,'#061c3140');edge.addColorStop(1,'#051428b0')
  rect(c,-HALF_W,-HALF_H,WIDTH,HEIGHT,edge)
  c.beginPath()
  const grid=frame?120:36*S
  for(let x=-HALF_W+grid;x<HALF_W;x+=grid){c.moveTo(x,-HALF_H);c.lineTo(x,HALF_H)}
  for(let z=-HALF_H+grid;z<HALF_H;z+=grid){c.moveTo(-HALF_W,z);c.lineTo(HALF_W,z)}
  c.lineWidth=.46*S/zoom;c.strokeStyle='#cdf6ff38';c.stroke()
  if(showBases){
    if(map.id===5 && canvas.width>=500)reserved(c)
    const bases=map.scenario?.bases||[{x:-BASE_X,z:BASE_Z},{x:BASE_X,z:-BASE_Z}]
    bases.forEach((b,i)=>marker(c,b.x,b.z,i,1.65*S/zoom))
  }
  c.restore()
}

// Keep the chart's transport lanes behind the actual ship silhouettes.
function crossingLanes(c,map,S){
  c.save()
  c.setLineDash([4,3])
  c.strokeStyle='#b8f3ff9c';c.lineWidth=1.15
  for(const [i,p] of map.scenario.ports.entries()){
    const b=map.scenario.lanes[i]
    contour(c,[[p.x/S,p.z/S],[b.x/S,b.z/S]])
    c.stroke()
  }
  c.restore()
}

// The right margin carries clickable labels. The minimap gets only small
// objective rings and the amber pulse for the latest dispatch.
const labelOffset=93,labelWidth=62,labelHeight=20
const blockLabel=i=>i%2?86:-86
export function frontAt(p,q,canvas){
  const frame=cache.get(canvas)?.frame
  if(frame&&q.inland){
    const scale=WIDTH/432/frame.zoom
    return q.inland.objectives.findIndex((f,i)=>Math.hypot(p.x-f.x,p.z-f.z)<=f.r||
      Math.abs((p.x-f.x)/scale)<=41&&Math.abs((p.z-f.z)/scale-blockLabel(i))<=13)
  }
  const S=WIDTH/432
  return q.fronts.findIndex(f=>Math.hypot(p.x-f.x,p.z-f.z)<=11*S||
    Math.abs((p.x-f.x)/S-labelOffset)<=labelWidth/2&&Math.abs((p.z-f.z)/S)<=labelHeight/2)
}
function cityLayer(c,state,S,range){
  const {objectives,index}=state.quartet.inland
  c.save()
  c.setLineDash([4,4])
  contour(c,objectives.map(p=>[p.x/S,p.z/S]))
  c.strokeStyle='#dbeeffac';c.lineWidth=1.2;c.stroke()
  c.setLineDash([])
  objectives.forEach((p,i)=>{
    const x=p.x/S,z=p.z/S,r=p.r/S,h=blockLabel(i)
    const active=!p.secured&&index===i
    const tint=p.secured?'#87ffcd':active?'#ffd46f':'#ffb3a5'
    range(x,z,r,'#062237cf',3.8)
    range(x,z,r,tint,1.4)
    if(active){
      range(x,z,r+4+Math.sin(state.time*3)*1.8,'#ffd46fba',1.1)
      c.beginPath();c.arc(x,z,r,-Math.PI/2,twoPI*(p.hold/p.need-.25))
      c.lineWidth=3;c.strokeStyle='#fff';c.stroke()
    }
    contour(c,[[x,z+Math.sign(h)*r],[x,z+h]])
    c.strokeStyle=tint;c.lineWidth=1;c.stroke()
    c.beginPath();c.roundRect(x-41,z+h-13,82,26,4)
    c.fillStyle=active?'#553715f7':'#092134f3';c.fill();c.stroke()
    c.font='bold 12px system-ui,sans-serif';c.textBaseline='middle'
    c.fillStyle=tint;c.fillText(p.secured?'✓':i+1,x-33,z+h+.5)
    c.fillStyle='white';c.fillText(p.name,x-18,z+h+.5,53)
  })
  c.restore()
}
function objectiveLayer(c,state,S,chart,range){
  const q=state.quartet
  c.save()
  q.fronts.forEach((f,i)=>{
    const x=f.x/S,z=f.z/S
    const tint=f.secured?'#87ffcd':f.hold>0?'#ffda7a':'#ffc3a8'
    range(x,z,11,'#062237cf',3)
    range(x,z,11,tint,1.25)
    if(f.hold>0&&!f.secured){
      c.beginPath();c.arc(x,z,11,-Math.PI/2,twoPI*(Math.min(f.hold/12,1)-.25))
      c.lineWidth=3;c.strokeStyle='#fff';c.stroke()
    }
    if(!chart)return
    const dx=x+labelOffset-labelWidth/2,dy=z-labelHeight/2
    contour(c,[[x+11,z],[dx,z]])
    c.strokeStyle=tint;c.lineWidth=.76;c.stroke()
    c.beginPath();c.roundRect(dx,dy,labelWidth,labelHeight,3)
    c.fillStyle='#092134ef';c.fill();c.stroke()
    c.font='bold 11px system-ui,sans-serif';c.textBaseline='middle'
    c.fillStyle=tint;c.fillText(f.secured?'✓':'ABCD'[i],dx+6,z+.5)
    c.fillStyle='white';c.fillText(f.name,dx+22,z+.5)
    c.fillStyle=tint;c.fillText('›',dx+52,z)
  })
  const pulse=15+Math.sin(state.time*3)*2
  const p=q.inland?.objectives[q.inland.index]||q
  range(p.x/S,p.z/S,pulse,'#442203bf',4)
  range(p.x/S,p.z/S,pulse,'#ffd46f',2)
  c.restore()
}

export function updateMini(canvas,world,selectedIds=[],city=false) {
  const {map,state,view}=world
  if(!map||!state)return
  let buf=cache.get(canvas)
  if(!buf || buf.map!==map || !!buf.frame!==city || buf.c.width!==canvas.width || buf.c.height!==canvas.height){
    const c=document.createElement('canvas')
    const frame=city?cityFrame(state.quartet.inland):null
    c.width=canvas.width;c.height=canvas.height
    paintMap(c,map,false,frame)
    cache.set(canvas,buf={map,c,frame})
  }
  const c=canvas.getContext('2d')
  c.save()
  c.setTransform(1,0,0,1,0,0)
  c.drawImage(buf.c,0,0)
  // Draw symbols in fixed cartographic units, so a scout remains a pixel
  // or two even though the actual vehicle is under ten metres long.
  const zoom=buf.frame?.zoom||chartScale(map),S=WIDTH/432/zoom
  c.setTransform(canvas.width/432,0,0,canvas.height/324,canvas.width/2,canvas.height/2)
  if(buf.frame)c.translate(-buf.frame.x/S,-buf.frame.z/S)
  c.lineJoin='round'
  const focused=new Set(selectedIds),overlay=[],bases=[]
  const range=(x,z,r,color,width=1.4)=>{
    c.beginPath();c.arc(x,z,r,0,twoPI);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function unit(e,active){
    const x=e.x/S,z=e.z/S,k=e.kind
    const tint=active?'#caffff':colors[e.team],border=active?'#027087':outlines[e.team]
    if(e.spot>state.time&&e.team!==world.team)range(x,z,6.4,'#ffb13b')
    if(e.deck==='parked'&&!active)return
    if(k==='drone'||k==='usv'||k==='jammer'){
      if(active)range(x,z,DEFS[k].range/S,'#a0edff8a',1.12)
      if(k==='jammer'){
        rect(c,x-3,z-3,6,6,border)
        rect(c,x-2,z-2,4,4,tint)
        rect(c,x-.55,z-4,1.1,5,'white')
      }else if(k==='drone'){
        disk(c,x,z,3.55,border)
        contour(c,[[x-2,z-2],[x+2,z+2]])
        c.moveTo(x+2,z-2);c.lineTo(x-2,z+2)
        c.lineWidth=1.6;c.strokeStyle=tint;c.stroke()
      }else{
        disk(c,x,z,2.8,border);disk(c,x,z,1.8,tint);disk(c,x,z,.79,'#fff')
      }
    }else if(k==='mine'||k==='hauler'){
      c.save();c.translate(x,z);c.rotate(Math.PI*.25)
      const r=k==='mine'?3.18:2.2
      rect(c,-r,-r,r*2,r*2,border)
      const h=r-.69
      rect(c,-h,-h,h*2,h*2,k==='mine'||e.load?'#ffd269':tint)
      if(k==='mine')rect(c,-1,-1,2,2,tint)
      c.restore()
    }else if(k==='dock'){
      rect(c,x-3.5,z-2.25,7,5.1,border)
      rect(c,x-2.6,z-1.6,5.2,3.5,tint)
      rect(c,x-.9,z-.65,1.8,2.9,border)
    }else if(e.naval){
      const r=k==='carrier'?2.77:k==='boat'?1.47:1.95
      const l=k==='carrier'?6.5:k==='boat'?2.6:4.7
      c.save();c.translate(x,z);c.rotate(-e.yaw)
      contour(c,[[-r,-l],[-r,l*.55],[0,l],[r,l*.55],[r,-l]])
      c.closePath();c.fillStyle=tint;c.strokeStyle=border;c.lineWidth=1.5;c.stroke();c.fill()
      if(e.submerged)rect(c,-.64,-l+1,1.28,l*1.2,border)
      if(k==='carrier')rect(c,-.4,-l+.8,.8,1.6*l,'#fff')
      c.restore()
    }else if(e.air){
      c.save();c.translate(x,z);c.rotate(-e.yaw)
      contour(c,[[0,4.9],[3.75,-3.4],[0,-1.85],[-3.75,-3.4]])
      c.closePath();c.fillStyle=tint;c.strokeStyle=border;c.lineWidth=1.62;c.stroke();c.fill();c.restore()
    }else if(e.down||k==='medic'){
      disk(c,x,z,2.65,border)
      rect(c,x-2.2,z-.65,4.4,1.3,'#8bffc1');rect(c,x-.65,z-2.2,1.3,4.4,'#8bffc1')
    }else if(DEFS[k]?.building){
      rect(c,x-1.65,z-1.65,3.3,3.3,border)
      rect(c,x-1.1,z-1.1,2.2,2.2,tint)
    }else{
      const r=k==='infantry'||k==='engineer'?1.06:1.75
      disk(c,x,z,r+.44,border)
      disk(c,x,z,r,tint)
    }
  }
  if(state.quartet&&!city)crossingLanes(c,map,S)
  for(const e of state.entities){
    if(e.hp<=0)continue
    if(e.kind==='hq')bases.push(e)
    else if(focused.has(e.id)||e.id===view.fps)overlay.push(e)
    else unit(e,false)
  }
  for(const e of bases){
    if(focused.has(e.id))range(e.x/S,e.z/S,7.6,'#bcffff',1.95)
    marker(c,e.x/S,e.z/S,e.team,1.21)
  }
  // A mine built beside HQ is inside the base symbol at this map scale.
  // Pull only the mine icon aside, keeping a leader anchored on its true site.
  for(const e of state.entities){
    if(e.kind!=='mine'||e.hp<=0)continue
    const base=bases.find(u=>u.team===e.team)
    if(!base||Math.hypot(base.x-e.x,base.z-e.z)>S*9)continue
    const x=e.x/S,z=e.z/S,dx=e.x<base.x?-11:11,dz=e.z<base.z?-7:7
    contour(c,[[x,z],[x+dx,z+dz]])
    c.strokeStyle='#e4d394d4';c.lineWidth=1.1;c.stroke()
    unit({...e,x:e.x+dx*S,z:e.z+dz*S},false)
  }
  for(const e of overlay){
    if(overlay.length<6)range(e.x/S,e.z/S,6.9,'#54f6ff',1.37)
    unit(e,true)
  }
  c.beginPath()
  if(city){cityLayer(c,state,S,range);c.beginPath()}
  else if(state.quartet){objectiveLayer(c,state,S,canvas.id==='chart',range);c.beginPath()}
  const x=view.x/S,z=view.z/S
  if(view.fps){
    const yaw=Math.PI*.5-view.yaw
    const hfov=Math.atan(Math.tan((world.cam?.fov||70)*Math.PI/360)*(world.cam?.aspect||1.5))
    c.moveTo(x,z);c.arc(x,z,34,yaw-hfov,yaw+hfov);c.closePath()
  }else{
    const w=world.width*.5/S,h=world.depth*.5/S
    const x0=Math.max(-HALF_W/S+1,x-w),z0=Math.max(-HALF_H/S+1,z-h)
    const x1=Math.min(HALF_W/S-1,x+w),z1=Math.min(HALF_H/S-1,z+h)
    c.rect(x0,z0,x1-x0,z1-z0)
    // The true footprint can be subpixel in close-up command view.
    if(w<11||h<8){
      const r=10
      for(const sx of [-1,1])for(const sz of [-1,1]){
        c.moveTo(x+r*sx,z+4*sz);c.lineTo(x+r*sx,z+r*sz);c.lineTo(x+4*sx,z+r*sz)
      }
    }
  }
  c.fillStyle='#b2eeff19';c.fill()
  c.strokeStyle='#03182cb0';c.lineWidth=3.45;c.stroke()
  c.strokeStyle='#f3fcff';c.lineWidth=1.69;c.stroke()
  c.restore()
}
