// Three instrument faces share one texture and one draw call. Their local
// coordinate frames coincide with the recesses of the physical cockpit.
import * as T from 'three'
import {DEFS} from './sim.js'

const tau=Math.PI*2
const cyan='#67efef',green='#73ffc5',amber='#ffc356',blue='#68bcff',white='#e1f4ff',dim='#3d788d'
const clamp=v=>Math.min(1,Math.max(0,v))

function arc(c,x,y,r,from,to,color,width=2){
  c.strokeStyle=color;c.lineWidth=width
  c.beginPath();c.arc(x,y,r,from,to);c.stroke()
}
function text(c,label,x,y,size=15,color=white){
  c.fillStyle=color;c.font='bold '+size+'px Menlo, Consolas, monospace'
  c.textAlign='center';c.textBaseline='middle';c.fillText(label,x,y)
}
function stroke(c,x,y,a,b,color,width=2){
  c.strokeStyle=color;c.lineWidth=width
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function vector(c,points,col) {
  c.fillStyle=col;c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath();c.fill()
}
function radar(c,e,state,t,heading,range) {
  const r=94, x=128,y=129
  const angle=t*1.83
  for(const radius of [31,62,94])arc(c,x,y,radius,0,tau,dim)
  c.save();c.translate(x,y)
  for(let i=0;i<36;i++){
    c.rotate(tau/36)
    stroke(c,0,r,0,r-(i%3===0?9:3),i%3===0?cyan:dim)
  }
  stroke(c,0,-r,0,r,dim,1)
  stroke(c,-r,0,r,0,dim,1)
  stroke(c,0,0,Math.sin(angle)*r,-Math.cos(angle)*r,green)
  for(let j=1;j<8;j++) {
    c.rotate(-.095);c.fillStyle='rgba(97,242,196,'+((8-j)*.027)+')'
    c.beginPath();c.moveTo(0,0);c.arc(0,0,r,angle-Math.PI*.5,angle-Math.PI*.5+.095);c.fill()
  }
  c.restore()
  const s=Math.sin(e.yaw||0),f=Math.cos(e.yaw||0)
  if(state) for(const u of state.entities) {
    if(u.hp<=0||u.id===e.id||u.down)continue
    const dx=u.x-e.x,dz=u.z-e.z
    if(dx*dx+dz*dz>range*range)continue
    const xx=x+(dz*s-dx*f)*r/range,yy=y-(dx*s+dz*f)*r/range
    const col=u.team===e.team?blue:'#ff7862'
    c.fillStyle=col
    if(u.air)vector(c,[[xx,yy-7],[xx-6,yy+5],[xx+6,yy+5]],col)
    else c.fillRect(xx-3,yy-3,7,7)
  }
  vector(c,[[x,y-14],[x+8,y+8],[x,y+4],[x-8,y+8]],white)
  text(c,'RDR',34,18,19,green)
  text(c,Math.round(range*1.25)+' M',216,18,17)
  text(c,heading,128,17,18,amber)
  text(c,'X '+Math.round(e.x||0),46,238,17,cyan)
  text(c,'Z '+Math.round(e.z||0),206,238,17,cyan)
}
function horizon(c,e,heading) {
  const r=89
  c.save();c.translate(128,126)
  c.beginPath();c.arc(0,0,r,0,tau);c.clip()
  c.rotate(e.roll||0)
  c.translate(0,(e.pitch||0)*146)
  c.fillStyle='#1688c3';c.fillRect(-195,-195,390,196)
  c.fillStyle='#935635';c.fillRect(-195,0,390,195)
  stroke(c,-155,0,155,0,white,3)
  for(let j=-6;j<=6;j++){
    if(j===0)continue
    const w=j%2?15:31,y=j*17
    stroke(c,-w,y,w,y,white,2)
    if(j%2===0)text(c,String(Math.abs(j*5)),w+15,y,12)
  }
  c.restore()
  c.save();c.translate(128,126)
  for(let i=-6;i<=6;i++){
    const a=i*Math.PI/18
    stroke(c,Math.sin(a)*93,-Math.cos(a)*93,Math.sin(a)*(i%3?98:103),-Math.cos(a)*(i%3?98:103),amber,3)
  }
  for(const l of [-1,1]){
    stroke(c,l*13,7,l*25,-4,amber,6)
    stroke(c,l*25,-4,l*67,-4,amber,6)
  }
  vector(c,[[0,-11],[-6,3],[6,3]],amber)
  c.restore()
  text(c,heading+'°',128,14,19)
  text(c,'SPD',28,23,15,cyan);text(c,'ALT',228,23,15,cyan)
  for(const x of [27,229]){
    c.fillStyle='#08202e';c.fillRect(x-24,108,48,32)
    c.strokeStyle=cyan;c.lineWidth=2;c.strokeRect(x-24,108,48,32)
    text(c,Math.round(1.25*((x<100?e.speed:e.y)||0)),x,125,23,green)
  }
  text(c,'V/S  '+(e.vy>0?'+':'')+((e.vy||0)*1.25).toFixed(1),127,236,18,white)
}
export function powerSetting(kind,e,state){
  const player=state?.players?.[e.team]
  const max=DEFS[kind].speed*([1,.9,1.25][player?.race]||1)*(1+(player?.tech?.drive||0)*.15)
  return clamp((e.speed||0)/max)
}
function system(c,e,kind,state){
  const gauge=(x,value,label,color)=>{
    arc(c,x,82,43,.75*Math.PI,2.25*Math.PI,'#254953',9)
    arc(c,x,82,43,.75*Math.PI,(.75+1.5*clamp(value))*Math.PI,color,9)
    text(c,Math.round(value*100),x,83,25,white)
    text(c,label,x,127,16,color)
  }
  const ratio=e.maxHp?e.hp/e.maxHp:1
  gauge(64,ratio,'HULL',ratio<.32?'#ff6744':green)
  gauge(192,powerSetting(kind,e,state),'SPD %',blue)
  for(let j=0;j<2;j++){
    const d=DEFS[kind]
    const [label,remaining,period]=j?(d.torpedoRange?['TOR',e.torpedoCooldown,d.torpedoReload]:
      d.naval?['GUN',e.cooldown,d.reload]:['FLR',e.flareCooldown,10]):
      d.launchRange?['MSL',e.launchCooldown,d.launchReload]:['AMP',0,1]
    const cd=remaining||0
    const progress=kind==='landing'&&!j?(e.cargo||0)/(e.manifest?.length||5):1-clamp(cd/period)
    const y=162+j*37
    text(c,label,36,y,18,white)
    for(let k=0;k<13;k++){
      c.fillStyle=k/13<progress?(cd?amber:green):'#335361'
      c.fillRect(69+k*13,y-9,9,17)
    }
  }
  const callsign={fighter:'K–18   /   KESTREL',bomber:'M–62   /   MANTA',heli:'V–8   /   HORNET',
    carrier:'CV–82   /   ATLAS',destroyer:'DD–47   /   ORION',submarine:'SS–09   /   ABYSS',landing:'LS–12   /   TIDE'}
  text(c,callsign[kind],128,232,16,cyan)
}
function helm(c,e,hdg,kind,state){
  text(c,'HEADING',128,15,18,cyan)
  c.save(); c.translate(128,123)
  arc(c,0,0,87,0,tau,dim,3)
  c.rotate(-Number(hdg)*tau/360)
  for(let j=0;j<72;j++){
    stroke(c,0,-81,0,j%3?-75:-68,j%3?dim:green)
    if(!(j%18))text(c,['N','E','S','W'][j/18],0,-59,15,j?white:amber)
    c.rotate(tau/72)
  }
  c.restore()
  vector(c,[[128,48],[120,35],[136,35]],amber)
  text(c,hdg+'°',128,116,31,white)
  text(c,((e.speed||0)*1.25).toFixed(1)+' M/S',128,148,16,green)
  const air=kind==='carrier'&&state?.entities?.find(u=>u.deck&&u.carrier===e.id)
  const label=kind==='submarine'?'DEPTH '+Math.max(0,-(e.y||0)*1.25).toFixed(1)+' M':
    kind==='landing'?(e.assault?'CARGO  ':'TROOPS  ')+(e.cargo??5):
    kind==='carrier'?e.deckDisabled?'DECK  CLOSED':air?'DECK  '+air.deck.toUpperCase():'DECK  CLEAR':'GUN  '+Math.round((((Math.PI-(e.aim||0))/tau)%1+1)%1*360)+'°'
  text(c,label,128,231,19,amber)
}
function display(c,i,render){
  c.save()
  c.translate(i*256,0);c.beginPath();c.rect(0,0,256,256);c.clip()
  c.fillStyle='#041a23';c.fillRect(0,0,256,256)
  render()
  const glare=c.createLinearGradient(32,0,155,207)
  glare.addColorStop(0,'#97dfff37');glare.addColorStop(.42,'#6a9ac00f');glare.addColorStop(1,'#7fd4ff02')
  c.fillStyle=glare;c.fillRect(0,0,256,256)
  c.fillStyle='#07162122'
  for(let y=0;y<256;y+=4)c.fillRect(0,y,256,1)
  c.restore()
}
export function updateInstruments(root,t,e={},state) {
  const tick=Math.floor(t*12)
  if(root.userData.panelTick===tick)return
  const pane=root.getObjectByName('displays')
  if(!pane)return
  root.userData.panelTick=tick
  const tex=pane.material.map,c=tex.image.getContext('2d')
  const hdg=String(Math.round(540-(e.yaw||0)*360/tau)%360).padStart(3,'0')
  const d=DEFS[root.name]
  display(c,0,()=>radar(c,e,state,t,hdg,d.launchRange||d.range))
  display(c,1,()=>d.naval?helm(c,e,hdg,root.name,state):horizon(c,e,hdg))
  display(c,2,()=>system(c,e,root.name,state))
  tex.needsUpdate=true
}
export function displays(root,frames){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=256
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const pos=[],uv=[],idx=[]
  const plane=new T.BufferGeometry()
  for(const [i,{x,y,z,tilt,turn,size}] of frames.entries()){
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,turn,0,'YXZ')).setPosition(x,y,z)
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const v=new T.Vector3((a-.5)*size,(b-.5)*size,.037).applyMatrix4(m)
      pos.push(...v.toArray());uv.push((i+.006+.988*a)/3,.006+.988*b)
    }
    idx.push(...[0,1,2,0,2,3].map(v=>v+i*4))
  }
  plane.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  plane.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  plane.setIndex(idx)
  const lcd=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex}))
  lcd.name='displays';root.add(lcd)
  updateInstruments(root,0)
  delete root.userData.panelTick
}
