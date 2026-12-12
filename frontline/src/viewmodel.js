import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI, half=pi/2, sin=Math.sin, cos=Math.cos
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const V=(...args)=>new T.Vector3(...args)

function paint(w,h,draw) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=8
  return tex
}

function fabrics(rand,kind) {
  const tex=paint(512,512,(c,w,h)=>{
    c.fillStyle='#dddcd7'; c.fillRect(0,0,w,h)
    if(kind==='camo') {
      c.fillStyle='#888979';c.fillRect(0,0,w,h)
      for(let i=0;i<280;i++){
        const x=rand()*w,y=rand()*h
        c.fillStyle=['#4c503d','#363931','#64654f','#817d64','#9b8f72','#635a47'][Math.floor(rand()*6)]
        for(let j=0;j<8;j++){
          const a=x+Math.floor((rand()-.5)*64),b=y+Math.floor((rand()-.5)*47)
          const dx=rand()*36+4,dy=rand()*21+4
          for(let u=-w;u<=w;u+=w)for(let v=-h;v<=h;v+=h)c.fillRect(a+u,b+v,dx,dy)
        }
      }
    }
    if(kind==='metal'){
      for(let i=0;i<1400;i++){
        const x=rand()*w,y=rand()*h,r=rand()**4*68+5
        const pat=c.createRadialGradient(x,y,0,x,y,r)
        pat.addColorStop(0,rand()<.6?'#37271316':'#fff6e32c')
        pat.addColorStop(1,'#d0b79400')
        c.fillStyle=pat;c.fillRect(x-r,y-r,r*2,r*2)
      }
      for(let i=0;i<2400;i++){
        c.strokeStyle=rand()<.55?'#100d0850':'#ffffffed'
        const x=rand()*w,y=rand()*h, z=rand()**12
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+(rand()-.42)*z*57,y+(rand()-.5)*z*27)
        c.lineWidth=.4+rand()*.85; c.stroke()
      }
    }
    const d=c.getImageData(0,0,w,h)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=(x+y*w)*4
      let grain=(rand()-.5)*(kind==='metal'?64:44)+Math.sin((x+y)*.17)*1.4
      if(kind!=='metal') grain+=((x+y)%4===0?-15:6)+(x%22<2||y%22<2?-9:0)
      for(let k=0;k<3;k++)d.data[n+k]+=grain
    }
    c.putImageData(d,0,0)
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}

function stamp(g,geo,m,x,y,z,rx=0,ry=0,rz=0){
  const o=new T.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz)
  g.add(o); return o
}
function box(g,m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0) {
  return stamp(g,r? new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz)
}
function disc(g,m,x,y,z,r,h,axis='z',n=20,r2=r) {
  return stamp(g,new T.CylinderGeometry(r,r2,h,n),m,x,y,z,axis==='z'?half:0,0,axis==='x'?half:0)
}
function oval(g,m,x,y,z,rx,ry,rz,ax=0,ay=0,az=0){
  return stamp(g,new T.SphereGeometry(1,18,12).scale(rx,ry,rz),m,x,y,z,ax,ay,az)
}
function stroke(g,m,points,r){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  return stamp(g,new T.TubeGeometry(path,points.length*4,r,8),m,0,0,0)
}

// Combine fixed pieces and retain their local tint and weathering.
function bake(group) {
  const bins=new Map()
  for(const part of group.children){
    const mat=part.material
    if(!bins.has(mat))bins.set(mat,[])
    part.updateMatrix()
    const geo=part.geometry.index?part.geometry.toNonIndexed():part.geometry
    geo.applyMatrix4(part.matrix)
    bins.get(mat).push(geo)
  }
  group.clear()
  for(const [mat,parts] of bins) {
    const combined=mergeGeometries(parts)
    stamp(group,combined,mat,0,0,0)
  }
}

function contour(path,w,h,r) {
  const x=w/2,y=h/2
  path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
  path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y)
  path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r)
  path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y);path.closePath()
  return path
}

function halo(g,m,z,w,h,r,border,d,bevel=.05) {
  const s=contour(new T.Shape(),w,h,r)
  s.holes.push(contour(new T.Path(),w-2*border,h-2*border,r-border*.75))
  const geom=toCreasedNormals(new T.ExtrudeGeometry(s,{depth:d,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:8}),.45)
  const uv=geom.attributes.uv
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)/6,uv.getY(k)/6)
  return stamp(g,geom,m,0,0,z-d/2)
}

function print(g,string,x,y,z,w,h,col,ry=0,rx=0) {
  const tex=paint(512,112,(c,W,H)=>{
    c.font='900 90px Arial';c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=col; c.fillText(string,W*.5,H*.53,W*.97)
    c.globalCompositeOperation='destination-out'; c.fillStyle='#0000007c'
    for(let i=0;i<1000;i++)c.fillRect((i*751.23)%W,(i*239.48)%H,i%3+1,i%2+1)
  })
  const m=new T.MeshStandardMaterial({map:tex,alphaTest:.45,roughness:.9})
  stamp(g,new T.PlaneGeometry(w,h),m,x,y,z,rx,ry)
}

function buildProp(g,p) {
  const {shell,metal,oxide,trim,sand,black,brass,dark,steel,teal}=p
  // AX-7 silhouette, surface panels and rivets
  box(g,metal,0,-9.75,-4.5,5.3,6.9,29.4,.63)
  box(g,sand,0,-9,-7,5.8,5.4,21.4,.41)
  box(g,shell,0,-12.6,-4.8,5.6,3.1,25,.42)
  box(g,dark,0,-9.8,13.5,5.1,6.2,13.5,.74)
  box(g,shell,0,-9.1,16.5,5.85,4.1,12,.55)
  for(const side of [-1,1]){
    box(g,metal,side*2.92,-8.24,-5,.23,1.8,14,.12)
    box(g,black,side*3.04,-8.24,-5,.2,1.45,13.4,.1)
    for(let i=0;i<5;i++)box(g,oxide,side*3.2,-8.28,-10.5+i*.83,.34,1.2,.38,.11,.3)
    box(g,dark,side*2.9,-10.47,-2,.19,1.58,8.1,.08)
    if(side<0)print(g,'AX-7',-3.006,-10.45,-2,5.9,1.28,'#e3ded0',-half)
    for(const z of [3,-13.5,-16]) {
      disc(g,black,side*2.94,-10.25,z,.54,.17,'x')
      disc(g,steel,side*3.08,-10.25,z,.44,.23,'x',10)
      disc(g,dark,side*3.2,-10.25,z,.21,.04,'x',6)
    }
    box(g,shell,side*2.5,-9.2,6.6,1.32,3.75,5.6,.3)
    for(let i=0;i<4;i++)box(g,black,side*3.16,-9,5.1+i*.91,.2,2.6,.5,.1,.22)
    disc(g,oxide,side*3,-8,2,.67,.5,'x')
    disc(g,trim,side*3.32,-8,2,.4,.21,'x',8)
    box(g,metal,side*2.21,-6,7.8,3.3,1,1.89,.38)
    box(g,black,side*2.32,-6.24,7.9,3.34,.61,1,.15)
    for(let k=0;k<6;k++)box(g,oxide,side*(1.23+k*.4),-5.51,7.84,.16,.084,1.03,.036)
    box(g,shell,side*1.58,-6.51,10.21,1.51,.61,2.74,.23)
    disc(g,black,side*1.55,-6.19,10.71,.42,.09,'y')
    disc(g,oxide,side*1.55,-6.09,10.71,.31,.18,'y',8)
  }
  box(g,black,0,-6.41,10.9,2.4,.92,4.62,.21)
  box(g,metal,0,-6.11,10.9,1.7,.42,4.3,.19)
  for(const x of [-.19,.19])box(g,trim,x,-5.89,9.84,.11,.08,.48,.04,0,x>0?.78:-.78)
  box(g,black,0,-6.16,-18,3.55,.89,47,.13)
  for(let i=0;i<35;i++){
    const z=5.3-i*1.35
    box(g,metal,0,-5.59,z,3.55,.6,.91,.16)
    box(g,oxide,0,-5.27,z,3.24,.095,.73,.042)
  }
  box(g,black,0,-9.45,-30,5,6,25,.67)
  box(g,sand,0,-9.45,-30.24,5.37,5.7,24.6,.7)
  for(let i=0;i<7;i++){
    const z=-19.8-i*3.26
    box(g,metal,-2.64,-9.65,z,.3,1.6,2.85,.13)
    box(g,black,-2.81,-9.65,z,.08,1.24,2.42,.035)
    box(g,black,-2.32,-7.3,z,.59,.17,2.64,.082,0,0,.85)
  }
  disc(g,black,0,-9.45,-45,1.5,8)
  disc(g,oxide,0,-9.45,-44.2,1.82,1)
  disc(g,metal,0,-9.45,-49,1.63,5.2)
  for(let i=0;i<5;i++)disc(g,black,0,-9.45,-48.6-i*.53,1.73,.24)
  box(g,metal,0,-6.75,-41,4.7,3.25,1.7,.3)
  box(g,oxide,0,-5.28,-41,3.63,.53,1.12,.18)
  box(g,black,0,-16,1,4,10,5,.6,-.27)
  box(g,shell,0,-14.35,-12.1,5.2,3.2,10,.42,.06)
  // Projector housing and transparent coated window.
  box(g,black,0,-4.79,-1.64,6.6,1.36,10.2,.23)
  box(g,metal,0,-4.12,-1.84,6.92,1.17,9.94,.23)
  box(g,sand,0,-3.67,-.82,7.21,1.36,7.18,.32)
  halo(g,sand,-.56,7.51,6.93,1.93,.55,5.06,.095)
  halo(g,metal,.06,6.69,6.16,1.9,.5,4.2,.091)
  halo(g,trim,2.2,6.65,6.1,1.9,.09,.06,.024)
  halo(g,black,1.8,6.34,5.78,1.66,.29,.99,.035)
  halo(g,oxide,-1.73,6.02,5.62,1.81,.23,.35)
  halo(g,metal,-3.22,7.44,6.93,1.93,.68,.23,.08)
  for(const side of [-1,1]){
    for(const y of [-2.9,2.68]){
      disc(g,black,side*3.05,y,2.12,.24,.13)
      disc(g,steel,side*3.05,y,2.22,.19,.1,'z',8)
      disc(g,black,side*3.05,y,2.28,.09,.02,'z',6)
    }
    box(g,metal,side*3.55,-2.36,-.9,.93,3.3,4.93,.36)
    disc(g,black,side*3.98,-1.39,-.74,1.47,.49,'x')
    disc(g,oxide,side*4.28,-1.39,-.74,1.18,.49,'x')
    disc(g,shell,side*4.6,-1.39,-.74,.9,.35,'x')
    for(let i=0;i<16;i++){
      const a=i*pi/8
      box(g,trim,side*4.23,-1.39+1.19*cos(a),-.74+1.19*sin(a),.37,.096,.12,0,a)
    }
    disc(g,black,side*2.16,-4.02,3.24,.63,.29)
    disc(g,oxide,side*2.16,-4.02,3.4,.48,.16)
    box(g,trim,side*2.16,-4.02,3.495,.58,.1,.06,.02)
    if(side>0)box(g,trim,side*2.16,-4.02,3.496,.1,.58,.06,.02)
  }
  box(g,black,0,-3.93,3.18,3.02,1.72,.56,.18)
  box(g,shell,0,-4,3.44,2.91,1.4,.34,.15)
  print(g,'AX-7',0,-3.95,3.63,2.74,.81,'#ddddcc')
  box(g,teal,-2.1,-4.88,3.51,.61,.12,.07,.03)
  box(g,brass,2.1,-4.88,3.51,.61,.12,.07,.03)
  for(let j=0;j<6;j++)box(g,metal,-1.5+j*.6,-3.23,2.67,.23,.17,.74,.06)
  box(g,metal,0,3.52,-1.25,3.9,.23,2.98,.1)
  for(let j=0;j<5;j++)box(g,shell,-1.35+j*.68,3.68,-1.22,.37,.19,2.3,.06)
  print(g,'N    0 7',0,3.27,2.107,3.52,.33,'#342e26')
  for(let j=0;j<3;j++)box(g,oxide,-3.825,1.73,-1.73+j*1.12,.115,1.2,.54,.05,.16)
  for(let j=0;j<3;j++)box(g,trim,-4.78,-1.39,-1.05+j*.31,.09,.83,.1,.04,.16)
  const lens=paint(256,256,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,18,h)
    for(const [at,col] of [[0,'#438bbea0'],[.32,'#3775972b'],[.54,'#2497b51b'],[.9,'#d3834a47'],[1,'#e4a83c80']]) grad.addColorStop(at,col)
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    c.fillStyle='#e4ffff20';c.beginPath();c.moveTo(0,160);c.lineTo(256,20);c.lineTo(256,0);c.lineTo(0,0);c.fill()
  })
  stamp(g,new T.PlaneGeometry(6.45,5.81),new T.MeshBasicMaterial({map:lens,transparent:true,depthWrite:false,toneMapped:false}),0,0,-1.5)
  stroke(g,dark,[[-3.34,-3.3,-3.1],[-4.5,-4.17,-8.1],[-4.63,-6.66,-14],[-3.03,-7.35,-19.1]],.176)
  bake(g)
}

function buildGlove(g,p,left) {
  const {grip,cloth,patch,black,trim,thread}=p
  if(left){
    oval(g,grip,-4.52,-2.47,.52,2.36,3.99,5.48,.1,-.52,-.19)
    oval(g,cloth,-5.75,-2.22,.09,1.84,3.54,4.85,.13,-.5,-.32)
    oval(g,grip,-7.43,-2.61,3.89,3.21,3.53,4.6,.28,-.55)
    oval(g,cloth,-7.97,-1.61,3.47,2.38,2.85,4.06,.38,-.55)
    box(g,patch,-7.32,-1.97,1.38,1.01,4.72,5.67,.49,.04,-.48,-.21)
    for(let i=0;i<4;i++){
      const z=-4+i*2.2, rise=.83-Math.abs(i-1.5)*.58
      oval(g,grip,-2.94,-3.79,z,1.82,1.73,1.18,0,-.37,.45)
      oval(g,grip,-.7,-4.72,z-.28,2.45,1.19,1.24,0,.08,.01)
      oval(g,grip,1.88,-4.3,z-.33,1.91,1.16,1.13,0,.08,.42)
      oval(g,grip,3.14,-3.03+rise,z-.42,1.2,1.6,1.14,0,0,-.35)
      oval(g,patch,-5.03-i*.38,-3.5,z,1.23,1.25,1.11)
      oval(g,black,-5.68-i*.38,-3.34,z,.82,.89,.84)
    }
    oval(g,grip,-4.78,.03,-1.05,1.78,1.86,4.53,.25,-.27)
    oval(g,patch,-3.51,1.24,-4.43,1.28,1.49,2.83,.21,-.18)
    oval(g,grip,-3.09,1.59,-6.18,1.17,1.25,1.66,.06,-.11)
    for(let i=0;i<3;i++)box(g,black,-4.72,1.69,-3.03-.61*i,.47,1.98,.37,.17,.3,-.13,-.45)
    stroke(g,thread,[[-8.98,-.61,3.31],[-7.33,.32,1.92],[-6.14,.22,-1.61],[-5.09,1.07,-3.1]],.075)
    for(let i=0;i<3;i++)box(g,grip,-7.87-.43*i,-1.62,1.4+i,1.06,3.96,.47,.21,.04,-.48,-.21)
    for(let i=0;i<4;i++)box(g,trim,-7.26-i*.24,-.74,-.46+i*.48,.34,1.41,.13,.04,.04,-.48,-.21)
    for(let i=0;i<3;i++) {
      oval(g,patch,-5.74-i*.78,.86-.28*i,.41+i*1.21,1.97,.68,.88,.25,-.37,-.08)
      oval(g,grip,-5.74-i*.78,1.17-.28*i,.43+i*1.21,1.64,.54,.62,.25,-.37,-.08)
    }
    stroke(g,thread,[[-8.82,.28,4.65],[-7.4,.92,4.44],[-5.1,-.06,4.06],[-4.66,-1.36,4]],.082)
    stroke(g,cloth,[[-6.4,-.23,-2.8],[-5.19,1.3,-2.52],[-3.67,1.93,-2.34],[-3.43,2.46,-4.79]],.11)
  }else{
    oval(g,grip,2.74,-1.58,1.92,3.72,5.44,4.25,.05,.33)
    oval(g,patch,4.92,-1.41,2.68,2.38,4.02,3.76,.04,.37)
    oval(g,grip,-.58,-.24,3.46,3.73,2.09,1.77,0,-.1,-.34)
    oval(g,patch,-3.1,.62,.79,1.28,1.45,4.24,.22,.1)
    for(let i=0;i<4;i++){
      oval(g,grip,.24,.63-2.16*i,-2.72,3.4,1.29,1.36)
      oval(g,patch,-2.27,.62-2.16*i,-1.64,1.21,1.24,1.89)
      oval(g,black,5.3,.62-2.16*i,-1.47,1.25,1.21,1.5)
    }
  }
  bake(g)
}

function buildSleeve(g,p,left) {
  const {grip,cloth,patch,black,camo,thread,trim,teal}=p
  const geo=new T.CylinderGeometry(1,1,1,48,72,1,true)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const u=pos.getY(i)+.5
    const a=Math.atan2(pos.getZ(i),pos.getX(i))
    const t=u*56+sin(a*3+u*7)*1.3+sin(a*5-u*5)*.69
    const r=4.6+u*1.49+smooth(u,.1,.22)*1.1+.37*sin(t)+.24*sin(t*1.92)+.15*sin(t*3.3)
    pos.setXYZ(i,r*pos.getX(i),u*30+5.4,r*pos.getZ(i))
  }
  geo.computeVertexNormals()
  stamp(g,geo,camo,0,0,0)
  disc(g,grip,0,1.95,0,4.64,5.5,'y',32,3.98)
  disc(g,cloth,0,5.21,0,5.08,2.46,'y',32,4.61)
  for(let i=0;i<4;i++)disc(g,black,0,4.54+.41*i,0,4.81+i*.09,.16,'y',32)
  disc(g,patch,0,2,0,4.7,3.08,'y',32)
  disc(g,thread,0,.65,0,4.73,.09,'y',32)
  disc(g,thread,0,3.38,0,4.73,.09,'y',32)
  if(left){
    for(let j=0;j<2;j++){
      const d=j===0?1:-1
      box(g,black,2.52*d,2.19,3.68,1.73,3.75,1.36,.34,0,d*.65)
      box(g,patch,2.84*d,2.19,3.95,1.53,3.09,.92,.24,0,d*.65)
      for(let k=0;k<6;k++)box(g,grip,3.14*d,1.14+k*.44,4.37,1.19,.27,.17,.06,0,d*.65)
    }
    box(g,black,0,2.19,4.28,5.66,4.91,1.6,.56)
    disc(g,trim,0,2.19,5.11,2.18,.22)
    disc(g,black,0,2.19,5.31,2.04,.35)
    for(let i=0;i<60;i++) {
      const a=i*pi/30
      box(g,thread,1.63*sin(a),2.19+1.63*cos(a),5.51,i%5?.045:.12,i%5?.14:.4,.07,0,0,0,-a)
    }
    box(g,teal,.4,2.87,5.52,.16,1.81,.09,.04,0,0,-.53)
    box(g,thread,-.45,2.28,5.52,1.28,.17,.09,.04,0,0,-.25)
  }
  bake(g)
}

function sprite(tex,size,additive=true){
  const o=new T.Sprite(new T.SpriteMaterial({
    map:tex,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,toneMapped:false
  }))
  o.scale.setScalar(size)
  return o
}

/**
 * Create once for a separate view layer with a 58° vertical FOV.
 * Pose channels are normalized, mouse sway is in radians and time is in seconds.
 * Draw after clearing depth so nearby scenery cannot cut through the model.
 */
export function createViewModel(){
  let seed=341951
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const paintMap=fabrics(rand,'metal'),weave=fabrics(rand,'weave'),uniform=fabrics(rand,'camo')
  function mat(color,m=.25,r=.6,map=paintMap){
    return new T.MeshStandardMaterial({color,metalness:m,roughness:r,map,bumpMap:map,bumpScale:.017})
  }
  const p={
    metal:mat(0x444b4c,.51,.43), oxide:mat(0x696d6a,.49,.47), shell:mat(0x4c4c46,.2,.62),
    steel:mat(0x9c9a90,.56,.32), trim:mat(0xbab3a4,.55,.41), dark:mat(0x28292a,.09,.68),
    black:mat(0x16181a,.16,.68), sand:mat(0xa29275,.35,.52), brass:mat(0xe99139,.34,.51),
    grip:mat(0x333432,.03,.88,weave), cloth:mat(0x837c62,.03,.97,weave), patch:mat(0x4f5047,.04,.8,weave),
    thread:mat(0xd6c3a3,.02,.77,weave), camo:mat(0xffffff,.01,.94,uniform),
    teal:new T.MeshBasicMaterial({color:0x74f8ff,toneMapped:false})
  }
  const group=(parent,name)=>{
    const g=new T.Group()
    g.name=name; parent?.add(g)
    return g
  }
  const root=group(null,'AX-7')
  root.scale.setScalar(.01)
  const edgeLight=new T.DirectionalLight(0xc7e4ff,1.33)
  edgeLight.position.set(.21,.43,-.97)
  root.add(edgeLight)
  const rig=group(root,'pose'), prop=group(rig,'body')
  buildProp(prop,p)
  const left=group(rig,'glove-L'),right=group(rig,'glove-R')
  buildGlove(left,p,true);buildGlove(right,p,false)
  right.position.set(0,-15.7,1.39)
  const leftArm=group(root,'sleeve-L'),rightArm=group(root,'sleeve-R')
  buildSleeve(leftArm,p,true);buildSleeve(rightArm,p,false)
  const pack=group(rig,'pack')
  box(pack,p.metal,0,0,0,4.68,13.7,8.48,.62)
  for(let i=0;i<3;i++) box(pack,p.dark,-2.33,0,-2.46+i*2.47,.22,10.78,1.35,.11)
  box(pack,p.black,0,-6.6,0,5.26,1.11,8.92,.24)
  box(pack,p.sand,0,-3.5,0,4.85,1.7,8.59,.28)
  bake(pack)
  const muzzle=group(rig,'flare')
  muzzle.position.set(0,-9.45,-52.5)
  const flare=sprite(paint(256,256,(c)=>{
    const glow=c.createRadialGradient(128,128,0,128,128,128)
    glow.addColorStop(0,'#ffffff');glow.addColorStop(.1,'#fff4bffe');glow.addColorStop(.28,'#ffb229a3')
    glow.addColorStop(.56,'#ff671930');glow.addColorStop(1,'#ff740e00')
    c.fillStyle=glow;c.fillRect(0,0,256,256)
    for(let j=0;j<17;j++){
      const a=rand()*2*pi,r=38+rand()*89,t=.1+rand()*.28
      c.beginPath();c.moveTo(128+cos(a+t)*17,128+sin(a+t)*17)
      c.lineTo(128+cos(a)*r,128+sin(a)*r)
      c.lineTo(128+cos(a-t)*17,128+sin(a-t)*17)
      c.lineTo(128,128); c.closePath(); c.fill()
    }
  }),42)
  muzzle.add(flare)
  const glint=new T.PointLight(0xffa75a,0,.87,1.43)
  glint.position.set(-4,0,5);muzzle.add(glint)
  const reticle=sprite(paint(256,256,c=>{
    const glow=c.createRadialGradient(128,128,1,128,128,128)
    glow.addColorStop(0,'#ff5229');glow.addColorStop(.17,'#ff1800fb');glow.addColorStop(.23,'#ff260063')
    glow.addColorStop(.44,'#ff370026');glow.addColorStop(1,'#ff080000')
    c.fillStyle=glow;c.fillRect(0,0,256,256)
  }),.7,false)
  reticle.renderOrder=5
  root.add(reticle)
  const mistTexture=paint(192,192,c=>{
    for(let i=0;i<180;i++){
      const a=rand()*pi*2, radius=rand()*56, x=96+radius*cos(a), y=96+radius*sin(a)
      const size=rand()*31+8
      const cloud=c.createRadialGradient(x,y,0,x,y,size)
      cloud.addColorStop(0,rand()>.56?'#fdf7eb71':'#a7a49b52')
      cloud.addColorStop(1,'#f6f4ed00')
      c.fillStyle=cloud;c.fillRect(x-size,y-size,size*2,size*2)
    }
  })
  const mist=Array.from({length:5},()=>{
    const puff=sprite(mistTexture,24,false)
    puff.visible=false
    root.add(puff)
    return puff
  })
  let nextPuff=0
  const up=V(0,1,0),dir=V(),q=new T.Quaternion()
  function sleeve(mesh,hand,x,y,z,elbowX,elbowY,elbowZ,roll) {
    const wrist=mesh.position.set(x,y,z)
    wrist.applyMatrix4(hand.matrix).applyMatrix4(rig.matrix)
    dir.set(elbowX,elbowY,elbowZ).sub(wrist)
    mesh.scale.y=dir.length()/37
    mesh.quaternion.setFromUnitVectors(up,dir.normalize()).multiply(q.setFromAxisAngle(up,roll))
  }
  let phase=0,prevFire=0
  function update(dt,{time=0,ads=0,fire=0,move=0,sprint=0,reload=0,swayX=0,swayY=0}={}){
    phase+=dt*(8.7+3.8*sprint)
    const tilt=smooth(reload,0,.23)*(1-smooth(reload,.74,1))
    const reach=smooth(reload,.02,.26)*(1-smooth(reload,.72,.94))
    const lower=smooth(reload,.29,.45)*(1-smooth(reload,.53,.72))
    const beat=tilt*sin(reload*pi*5.8)
    const snap=Math.exp(-(((reload-.726)*42)**2))
    const a=ads*(1-tilt),hip=1-a,run=sprint*hip*(1-tilt)
    const bx=hip*(sin(phase)*move*.56+sin(time*2.7)*.14+swayX*28)
    const by=hip*(cos(phase*2)*move*.38+sin(time*2.4)*.17+swayY*18)
    rig.position.set(
      12.2*hip+bx-2.8*run-4.4*tilt-.65*beat,
      -6.3*hip+by-3*run+3.43*tilt+hip*fire*.52+.38*beat+.91*snap,
      -22.3-9*hip+1.72*fire+run*1.28-1.9*tilt+.87*beat
    )
    rig.rotation.set(
      hip*(.151+fire*.068+swayY*.42+move*cos(phase*2)*.011)-run*.136+tilt*.042+.041*beat+.021*snap,
      hip*(.202+swayX*.48+move*sin(phase)*.012)+run*.50+tilt*.39+.034*beat,
      hip*(-.114-swayX*.55+move*sin(phase)*.027)-run*.29+tilt*.6+fire*.021+.055*beat-.062*snap,
      'YXZ'
    )
    left.position.set(-.45*reach-sin(reach*pi)*6,-9.38-reach*10.35-lower*17,-28.2+reach*15.26+lower*2.6)
    left.rotation.set(-.05-.46*reach,.03-.18*reach,.16*reach)
    pack.position.set(0,-20.62-17*lower,-12.81+2.6*lower)
    pack.rotation.x=.097+lower*.23
    rig.updateMatrix(); left.updateMatrix();right.updateMatrix()
    sleeve(leftArm,left,-9.74,-3.95,7.43,-38,-38,-10,2.66)
    sleeve(rightArm,right,5.03,-2,3.69,31,-33,3,.1)
    reticle.position.z=rig.position.z+.3
    reticle.visible=a>.81
    reticle.material.opacity=smooth(a,.81,.90)
    if(fire>prevFire+.064){
      flare.material.rotation=rand()*pi
      flare.scale.setScalar(31+rand()*20)
      const puff=mist[nextPuff]
      nextPuff=(nextPuff+1)%mist.length
      puff.position.copy(muzzle.position).applyMatrix4(rig.matrix)
      puff.visible=true
      puff.material.rotation=rand()*pi
      puff.userData.age=0
      puff.userData.drift=rand()*25-21
    }
    for(const puff of mist) if(puff.visible){
      const age=puff.userData.age+=dt
      puff.position.x+=dt*puff.userData.drift
      puff.position.y+=dt*29
      puff.position.z-=dt*38
      puff.scale.setScalar(15+age*93)
      puff.material.rotation+=dt*1.74
      puff.material.opacity=(1-smooth(age,.017,.35))*(.25-.16*a)
      puff.visible=age<.35
    }
    const burst=smooth(fire,.34,.92)
    flare.visible=burst>.01
    flare.material.opacity=burst*(1-a*.7)
    glint.intensity=burst*.32
    prevFire=fire
  }
  update(0)
  return {root,update,muzzle}
}
