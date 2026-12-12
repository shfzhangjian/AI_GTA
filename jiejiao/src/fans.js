import * as THREE from 'three'

// Each group is baked once. World-space placement and instancing are left to the track.
const ink = '#1b2a42', cream = '#fff4d8', scarlet = '#f43924', gold = '#ffca2c'
const signs = [
  ['瓜保熟，车保快！','#037d64', '#fff19d'],
  ['快点，面要坨了！','#d82a20', '#fff8d5'],
  ['还没我买菜快！','#ffca26', '#731a2b'],
]
// Pose, hat, height, skin, hair, shirt, trousers, accent, eye expression.
const cast = [
  ['flag','cap',1.01,'#ecab71','#36231e','#188bf5','#27588e',scarlet,'happy'],
  ['sign','straw',1.00,'#da9155','#594739','#0d8f74','#245268',scarlet,'shades'],
  ['clap','pony',0.94,'#ffbf83','#45211d','#fb4f50','#223253',gold,'wink'],
  ['cheer','bun',0.97,'#ffbc87','#291d25','#e43f75','#514673','#fff0b7','happy'],
  ['sign','chef',1.00,'#eca976','#483631','#f8efd8','#303847',scarlet,'happy'],
  ['flag','cap',1.05,'#d98c5c','#26222a','#10b5bb','#214771',gold,'glasses'],
  ['clap','cap',1.04,'#e9a669','#302832','#7c67d5','#324571','#efede5','glasses'],
  ['sign','bun',0.95,'#f3ab75','#696778','#db3c47','#492758','#ffe7bd','wink'],
  ['cheer','helmet',1.02,'#e29b61','#28202e','#f8ad0b','#224b79','#ffce3f','shades'],
]
const cache = []
let material, uv

function makeAtlas() {
  const cvs = document.createElement('canvas')
  cvs.width = cvs.height = 1024
  const c = cvs.getContext('2d',{alpha:false})
  uv = {}
  const rect = (x,y,w,h,fill) => { c.fillStyle=fill; c.fillRect(x,y,w,h) }
  function panel(key,x,y,w,h,base,paint) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    rect(0,0,w,h,base)
    paint(w,h)
    c.restore()
    uv[key]=[(x+4)/1024,1-(y+h-4)/1024,(x+w-4)/1024,1-(y+4)/1024]
  }
  rect(0,0,1024,1024,'#fff')
  signs.forEach(([label,base,fg],i)=>{
    panel('sign'+i,0,i*154,672,154,base,(w,h)=>{
      c.strokeStyle=fg
      c.lineWidth=5
      c.strokeRect(13,13,w-26,h-26)
      for (const x of [21,w-50]) for(const y of [21,h-32]) rect(x,y,29,11,fg)
      c.font='900 101px "Microsoft YaHei", "PingFang SC", sans-serif'
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillStyle='#13153155'
      c.fillText(label,w*.517,h*.55,w-63)
      c.fillStyle=c.strokeStyle=fg
      c.lineWidth=2
      c.strokeText(label,w*.513,h*.52,w-63)
      c.fillText(label,w*.513,h*.52,w-63)
    })
  })
  function dot(x,y,rx,ry,color) {
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    c.fill()
  }
  function line(x,y,m,n,b,d,color,width) {
    c.strokeStyle=color
    c.lineWidth=width
    c.lineCap='round'
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(m,n,b,d)
    c.stroke()
  }
  cast.forEach(([,hat,,skin,hair,,,,eyes],i)=>{
    panel('face'+i,336*(i%3),462+Math.floor(i/3)*186,336,186,skin,(w,h)=>{
      const mid=w/2
      for(const s of [-1,1]) {
        const eye=mid+s*21
        dot(mid+s*32,107,9,4,'#f276497e')
        if(eyes==='glasses'){
          dot(eye,91,18,17,ink)
          dot(eye,91,14.3,13.8,'#ffd095')
          line(mid-5,90,mid,87,mid+5,90,ink,3)
          line(eye+s*16,85,eye+s*31,83,eye+s*49,89,ink,4)
        }
        if (eyes==='happy'||(s===1 && eyes==='wink')) {
          line(eye-8,93,eye,79,eye+8,93,ink,5)
        } else {
          dot(eye,91,5.3,8.4,ink)
          dot(eye-1,87,1.9,2.9,cream)
        }
        line(eye-8,73,eye,66,eye+8,71,hair,3.8)
      }
      if(i%3===1||eyes==='wink') {
        line(mid-12,116,mid,129,mid+12,116,'#763329',4.3)
      }else{
        dot(mid,120,13,9,'#71202b')
        dot(mid,125,8,3.8,'#ff7963')
        rect(mid-9,113,18,4,cream)
      }
      if(hat==='straw') {
        line(mid,111,mid-7,107,mid-17,113,hair,5.3)
        line(mid,111,mid+7,107,mid+17,113,hair,5.3)
      }
    })
  })
  const map = new THREE.CanvasTexture(cvs)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy=4
  material=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.75})
}

function bake(index) {
  const pts=[], rgb=[], tex=[], faces=[]
  let X,Y,Z,scale,yaw,cos,sin
  const tint=new THREE.Color()
  const white=[.85,.79,.85,.79]
  function vertex(x,y,z,color,key,u=0,v=0) {
    pts.push(X+scale*(x*cos+z*sin),Y+scale*y,Z+scale*(z*cos-x*sin))
    tint.set(color)
    rgb.push(tint.r,tint.g,tint.b)
    const [l,b,r,t]=uv[key] || white
    tex.push(l+(r-l)*u,b+(t-b)*v)
  }
  function quad(a,b,c,d,color,key){
    const n=pts.length/3
    vertex(...a,color,key,0,0); vertex(...b,color,key,1,0)
    vertex(...c,color,key,1,1); vertex(...d,color,key,0,1)
    faces.push(n,n+1,n+2,n,n+2,n+3)
  }
  // Closed cross sections for hats, clothing, limbs and shoes. Duplicate only the face UV seam.
  function rings(x,y,z,profile,color,n=8,key,rot) {
    const v=new THREE.Vector3()
    const first=pts.length/3
    const count=key ? n+1 : n
    for (let j=0; j<profile.length; j++) {
      const [dy,rx,rz=rx]=profile[j]
      for(let i=0;i<count;i++){
        const a=Math.PI*(i*2/n-1)
        v.set(Math.sin(a)*rx,dy,Math.cos(a)*rz)
        if(rot) v.applyQuaternion(rot)
        vertex(x+v.x,y+v.y,z+v.z,color,key,i/n,j/(profile.length-1))
        if (j && i<n) {
          const a=first+(j-1)*count+i,b=first+(j-1)*count+(i+1)%count
          if (profile[j-1][1]>0) faces.push(a,b,b+count)
          if (rx>0) faces.push(a,b+count,a+count)
        }
      }
    }
  }
  function egg(x,y,z,rx,ry,rz,color,n=6,m=4,key) {
    const profile=[]
    for(let j=0;j<=m;j++){
      const a=(j/m-.5)*Math.PI, r=j===0||j===m?0:Math.cos(a)
      profile.push([ry*Math.sin(a),r*rx,r*rz])
    }
    rings(x,y,z,profile,color,n,key)
  }
  function tube(a,b,r,R,color,n=6){
    const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=d.length()
    const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())
    rings(...a,[[0,r],[length,R]],color,n,null,rot)
  }
  for(let k=0;k<3;k++){
    const i=3*index+k
    const [pose,hat,size,skin,hair,shirt,pants,accent,eyes]=cast[i]
    X=(k-1)*.963
    Y=0
    Z=[.04,-.11,.08][k]
    scale=size
    yaw=(1-k)*(.19+.08*index)
    cos=Math.cos(yaw); sin=Math.sin(yaw)
    const lean=pose==='sign'?0:k===0?.043:-.043
    const heavy=hat==='chef'||hat==='straw'
    const waist=heavy?.269:.214
    for(const s of [-1,1]) {
      const x=s*(pose==='cheer'?.209:.155), z=s*(k===0?.061:-.061)
      const ankle=[x,.131,z], knee=[s*.142,.44,z+.047]
      tube([s*.106,.84,0],knee,.119,.092,pants,7)
      tube(knee,ankle,.095,.072,pants,7)
      egg(...knee,.094,.091,.092,pants,6,3)
      rings(x,.012,z+.054,[[-.012,0],[-.012,.103,.166],[.029,.102,.164],[.03,0]],cream,8)
      egg(x,.093,z+.049,.112,.079,.174,ink,8)
      tube([x,.128,z],[x,.172,z],.083,.087,cream)
    }
    egg(0,.81,0,waist,.139,.155,pants,9)
    rings(lean*.65,0,0,[[.796,0],[.813,waist,.174],[.989,waist+.018,.18],
      [1.199,.234,.163],[1.293,.182,.13],[1.319,.098,.09],[1.32,0]],shirt,10)
    rings(lean*.65,0,0,[[.834,waist+.005,.179],[.865,waist+.011,.183]],accent,10)
    tube([lean,1.28,0],[lean,1.45,0],.096,.088,skin,8)
    rings(lean,1.314,0,[[-.041,.107],[-.018,.158],[.036,.163],[.055,.085]],accent,10)
    if(heavy){
      const bib=hat==='chef'?'#c21e20':'#f8d067'
      quad([-.155,.805,.194],[.155,.805,.194],[.133,1.149,.191],[-.133,1.149,.191],bib)
      for(const s of [-1,1]) tube([s*.118,1.13,.191],[s*.147,1.295,.098],.022,.02,bib,5)
      quad([-.087,.878,.201],[.087,.878,.201],[.083,.991,.201],[-.083,.991,.201],shirt)
    }
    // Individually painted expressions mapped around the round face, plus raised brows and accessories.
    egg(lean,1.528,.018,.199,.207,.194,'#fff',14,10,'face'+i)
    egg(lean,1.507,.207,.032,.033,.035,skin,6,3)
    egg(lean,1.595,-.046,.21,.184,.187,hair,10,6)
    for(const s of [-1,1]){
      egg(lean+s*.188,1.504,.01,.043,.058,.04,skin,5,3)
      if(eyes==='shades'){
        egg(lean+s*.082,1.543,.195,.096,.067,.041,ink,8)
        tube([lean+s*.064,1.565,.235],[lean+s*.09,1.534,.239],.008,.008,'#78eaff',4)
        tube([lean+s*.14,1.551,.195],[lean+s*.197,1.539,0],.013,.013,ink,4)
      }
    }
    if(hat==='cap'||hat==='helmet'){
      rings(lean,1.536,-.004,[[0,.202],[.082,.218],[.161,.19],[.224,.122],[.247,0]],accent,12)
      if(hat==='cap'){
        egg(lean,1.62,.143,.227,.024,.185,accent,10,3)
        egg(lean,1.697,.175,.052,.045,.018,cream,6,3)
      } else {
        for(const s of [-1,1])egg(lean+s*.205,1.532,0,.043,.079,.081,ink,6)
        tube([lean,1.627,.194],[lean,1.714,.147],.02,.02,cream,5)
      }
    } else if(hat==='straw'){
      rings(lean,1.64,0,[[-.034,0],[-.046,.336],[-.013,.347],[.043,.206],[.157,.126],[.169,0]],'#f4b74e',14)
      rings(lean,1.64,0,[[.042,.213],[.086,.18]],'#bc3e20',14)
    } else if(hat==='chef'){
      rings(lean,1.64,-.01,[[-.059,.206],[.069,.219],[.095,.186]],cream,12)
      for(const x of [-.14,0,.14]) egg(x,1.782-Math.abs(x)*.18,0,.125,.115,.183,'#fffdf0',7,4)
    } else {
      egg(lean,1.746,-.096,.108,.11,.106,hair,8)
      egg(lean+.031,1.693,-.104,.129,.062,.13,accent,7,3)
      for(const s of [-1,1]) {
        egg(lean+s*.163,1.578,-.01,.068,.132,.141,hair,7)
        egg(lean+s*.083,1.67,.11,.111,.063,.077,hair,7)
      }
      if(hat==='pony')egg(lean,1.465,-.197,.111,.229,.088,hair,7)
    }
    for (const s of [-1,1]) {
      const shoulder=[lean+s*.195,1.219,0]
      let elbow,hand
      if(pose==='sign'){
        elbow=[s*.393,1.495,.078]
        hand=[s*.425,1.876,.213]
      }else if(pose==='clap'){
        elbow=[lean+s*.32,1.025,.167]
        hand=[lean+s*.065,1.304+.032*s,.324]
      }else if ((pose==='flag' || hat==='helmet') && s===1-k){
        elbow=[lean+s*.343,1.035,.133]
        hand=[lean+s*.179,1.22,.159]
      }else{
        const side=s*(k-1)
        elbow=[lean+s*.391,1.405+side*.064,.076]
        hand=[lean+s*(side===1?.438:.346),1.756+side*.057,.142]
        if(pose==='flag') {
          const x=hand[0], y=hand[1], z=hand[2]
          const pole=t=>[x+s*t*.18,y+t,z]
          tube(pole(-.11),pole(.62),.017,.013,cream,5)
          egg(...pole(.62),.035,.035,.035,gold,5,3)
          const a=pole(.57),b=pole(.305),tip=[x-s*.369,y+.373,z+.071]
          quad(a,b,tip,tip,accent)
          quad(b,a,tip,tip,accent)
        }
      }
      const cuff=elbow.map((v,j)=>v*.74+shoulder[j]*.26)
      tube(shoulder,cuff,.094,.086,shirt,7)
      egg(...shoulder,.092,.092,.092,shirt)
      tube(cuff,elbow,.088,.07,accent)
      egg(...elbow,.069,.072,.069,skin,6,3)
      tube(elbow,hand,.069,.052,skin)
      egg(...hand,.075,.091,.073,skin,7)
      egg(hand[0]-s*.059,hand[1]-.023,hand[2]+.03,.032,.048,.032,skin,5,3)
    }
    if(pose==='sign'){
      const h=2.109, w=.842, z=.255, y=h-.196, top=h+.196
      quad([-w,y,z],[w,y,z],[w,top,z],[-w,top,z],'#fff','sign'+index)
      quad([w,y,z-.04],[-w,y,z-.04],[-w,top,z-.04],[w,top,z-.04],'#fff','sign'+index)
      for(const s of [-1,1]){
        const a=s*w
        quad([a,y,z-(s>0?0:.04)],[a,y,z-(s>0?.04:0)],[a,top,z-(s>0?.04:0)],[a,top,z-(s>0?0:.04)],ink)
      }
      quad([-w,top,z],[w,top,z],[w,top,z-.04],[-w,top,z-.04],ink)
      quad([-w,y,z-.04],[w,y,z-.04],[w,y,z],[-w,y,z],ink)
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const mesh=new THREE.Mesh(g,material)
  mesh.name=signs[index][0]
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}

export function crowd(index=0){
  if(!material) makeAtlas()
  const i=((Math.floor(index)%3)+3)%3
  if(!cache[i]) cache[i]=bake(i)
  return cache[i].clone()
}
