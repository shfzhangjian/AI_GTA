import * as T from 'three'

// Jianghan customs house and Hankou water tower. Draw the small architectural
// details into a shared sheet and bake each complete building into one mesh.
const PI = Math.PI
const cream=0xf4dfbb, stone=0xdbc6a7, joint=0xa38872, shade=0x715e53
const red=0xb1442e, ochre=0xd16949, dark=0x753528, iron=0x303c41, white=0xffffff
const parts = {
  cube: new T.BoxGeometry(), flat: new T.PlaneGeometry(),
  column: new T.CylinderGeometry(.5,.5,1,12),
  capital: new T.CylinderGeometry(.5,.34,1,12),
  drum: new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8).toNonIndexed(),
  dial: new T.CircleGeometry(.5,48),
  rim: new T.TorusGeometry(.48,.02,6,48)
}
parts.drum.computeVertexNormals()
const cells = {
  tint:[800,980,100,16], clock:[4,4,504,504], plaque:[516,4,504,156],
  block:[516,168,504,340], brick:[4,516,504,504], window:[516,516,244,410],
  door:[770,516,244,410]
}
let material
function facade() {
  if (material) return material
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1024
  const c = sheet.getContext('2d',{alpha:false})
  function rect(x,y,w,h,color) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  rect(0,0,1024,1024,'#fff')
  // The same painted dial faces all four approaches.
  c.save()
  c.translate(256,256)
  function ring(radius,tint) {
    c.fillStyle=tint
    c.beginPath()
    c.arc(0,0,radius,0,2*PI)
    c.fill()
  }
  const ink = '#233840'
  ring(255,ink);ring(232,'#fcf8e1');ring(153,ink);ring(148,'#d7e6dc')
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 55px Georgia'
  c.fillStyle=ink
  for(const n of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
    c.fillText(n,0,-183,84)
    for(let i=0;i<5;i++){
      rect(-2,-228,4,i===0?14:8,ink)
      c.rotate(PI/30)
    }
  }
  c.rotate(-PI*.31)
  rect(-11,-132,22,155,ink)
  c.rotate(PI*.65)
  rect(-8,-186,16,213,ink)
  ring(22,ink);ring(11,'#c39648')
  c.restore()
  rect(512,0,512,164,'#a48569')
  rect(524,11,488,142,'#f0debe')
  c.font='bold 120px KaiTi,STKaiti,SimSun,serif'
  c.fillStyle='#503f32'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText('關 漢 江',768,84,434)
  let seed=27
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const key of ['block','brick']){
    const [x,y,w,h]=cells[key], brick=key==='brick'
    const step=brick?17:38
    c.save()
    c.beginPath();c.rect(x-4,y-4,w+8,h+8);c.clip()
    rect(x-4,y-4,w+8,h+8,brick?'#bc7959':'#ac9785')
    for(let j=0;j<=h/step+1;j++)for(let i=-1;i<w/(step*2)+1;i++){
      const xx=x+step*(i*2+(j%2)), yy=y-4+j*step
      rect(xx,yy,2*step-1,step-1,brick?'hsl('+(8+rand()*7)+' 54% '+(37+rand()*10)+'%)':
        'hsl(30 27% '+(65+rand()*10)+'%)')
      rect(xx,yy,2*step-1,1,'rgba(255,255,255,.19)')
    }
    c.restore()
  }
  const sky=c.createLinearGradient(0,516,0,926)
  sky.addColorStop(0,'#272c35');sky.addColorStop(.36,'#67828c');sky.addColorStop(1,'#28343e')
  rect(512,512,256,424,'#2b2824')
  for(let i=0;i<3;i++) for(let j=0;j<5;j++){
    rect(531+i*73,531+j*78,67,70,sky)
    rect(531+i*73,531+j*78,3,70,'#adb6ac')
  }
  rect(768,512,256,424,'#4c271b')
  for (let i=0;i<2;i++)for(let j=0;j<2;j++){
    rect(781+i*114,529+j*194,106,186,'#994a2e')
    rect(791+i*114,539+j*194,86,166,'#622c1d')
    rect(798+i*114,546+j*194,72,152,'#834125')
  }
  rect(880,717,5,35,'#f2b95e');rect(898,717,5,35,'#f2b95e')
  const map = new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  material = new T.MeshStandardMaterial({map,vertexColors:true,roughness:.87})
  return material
}

function builder(){
  const p=[], n=[], u=[], col=[], idx=[]
  const v=new T.Vector3(), color=new T.Color()
  const matrix = new T.Matrix4(), normal = new T.Matrix3()
  const temp = new T.Matrix4(), local = new T.Matrix4()
  function face(angle=0,pivotX=0,pivotZ=0) {
    const frame=new T.Matrix4().makeRotationY(angle).setPosition(pivotX,0,pivotZ)
    return function add(x,y,z,w,h,d,tint,shape='cube',tile='tint',tilt=0) {
      local.makeRotationZ(tilt).multiply(temp.makeScale(w,h,d)).setPosition(x,y,z)
      matrix.multiplyMatrices(frame,local)
      normal.getNormalMatrix(matrix)
      const geo=parts[shape], attr=geo.attributes
      const [tx,ty,tw,th]=cells[tile]
      color.setHex(tint)
      const start=p.length/3
      for(let k=0;k<attr.position.count;k++){
        v.fromBufferAttribute(attr.position,k).applyMatrix4(matrix)
        p.push(v.x,v.y,v.z)
        v.fromBufferAttribute(attr.normal,k).applyNormalMatrix(normal)
        n.push(v.x,v.y,v.z)
        col.push(color.r,color.g,color.b)
        u.push((tx+tw*attr.uv.getX(k))/1024,1-(ty+th*(1-attr.uv.getY(k)))/1024)
        if(!geo.index) idx.push(start+k)
      }
      if(geo.index) for(const k of geo.index.array) idx.push(start+k)
    }
  }
  function finish(name) {
    const geo=new T.BufferGeometry()
    for(const [attr,arr,len] of [['position',p,3],['normal',n,3],['uv',u,2],['color',col,3]])
      geo.setAttribute(attr,new T.Float32BufferAttribute(arr,len))
    geo.setIndex(idx)
    geo.computeBoundingSphere()
    const mesh = new T.Mesh(geo,facade())
    mesh.name=name
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
  return {face,finish}
}

function pane(add,x,y,z,w,h,trim) {
  add(x,y,z+.05,w+.25,h+.22,.16,shade)
  add(x,y,z+.15,w,h,1,white,'flat','window')
  add(x,y-h/2-.08,z+.17,w+.48,.15,.42,trim)
  add(x,y+h/2+.11,z+.15,w+.38,.18,.32,trim)
}

// Floor levels and silhouette follow the waterfront facade. The entrance
// inscription reads from right to left, as on the original stone plaque.
export function customs(){
  const {face,finish}=builder()
  const a=face()
  a(0,10,0,34,20,25,0xe8d5c2,'cube','block')
  a(0,1.25,0,37.6,2.5,28.6,white,'cube','block')
  for(const [y,h,w,tint] of [[.28,.56,38.2,joint],[2.58,.26,38,cream],[2.85,.32,38.6,stone],
    [18.4,.28,38.5,cream],[18.72,.37,38.9,joint],[19.8,1.8,38.2,stone],[20.75,.18,39.6,cream],
    [21.07,.48,38.3,stone],[21.43,.24,38.65,cream]])
    a(0,y,0,w,h,w-9,tint)
  for(let k=0;k<4;k++) {
    const side=k%2===1
    const b=face(k*PI/2)
    const z=side?17:12.5, count=side?5:7
    for(let j=0;j<count;j++) {
      const x=(j-(count-1)/2)*4.5
      if(k!==0 || x!==0) {
        pane(b,x,1.37,z+1.8,2.35,1.08,joint)
        pane(b,x,5.42,z,2.18,3.45,cream)
        for(const dir of [-1,1]) b(x+.7*dir,7.62,z+.18,1.62,.2,.42,cream,'cube','tint',-dir*.36)
        b(x,3.82,z+1.78,4.48,.17,.33,cream)
        for(let j=-3;j<=3;j++) b(x+.43*j,3.38,z+1.78,.115,.74,.16,stone)
      }
      pane(b,x,10.55,z,2.28,3.53,cream)
      pane(b,x,15.73,z,2.28,3.24,stone)
      b(x,14.83,z+.32,2.56,.09,.28,iron)
      for(let j=-3;j<=3;j++) b(x+j*.39,14.46,z+.32,.055,.75,.09,iron)
    }
    const posts = side ? [-11.25,-6.75,-2.25,2.25,6.75,11.25] :
      [-15.75,-11.25,-6.75,-3.55,-2,2,3.55,6.75,11.25,15.75]
    for(const x of posts){
      b(x,3.54,z+1.52,1.62,1.06,1.62,stone)
      b(x,4.17,z+1.52,1.54,.27,1.54,cream,'column')
      b(x,10.78,z+1.52,1.31,13.1,1.31,cream,'column')
      b(x,17.27,z+1.52,1.46,.24,1.46,joint,'column')
      b(x,17.76,z+1.52,1.89,.84,1.89,cream,'capital')
      b(x,18.16,z+1.52,1.8,.23,1.8,stone)
    }
    for(let j=-count*3;j<=count*3;j++) b(j*.79,20.47,z+2.13,.39,.32,.43,cream)
  }
  // Entrance, semicircular fanlight, arch stones and staircase.
  for(let i=0;i<16;i++) {
    const front=17.96-i*.195
    a(0,.095+i*.19,(front+12.5)/2,4.8,.19,front-12.5,i%2?stone:0xd6bc99)
  }
  a(0,6.2,12.66,3.25,3.25,1,iron,'dial')
  for(let i=-2;i<=2;i++){
    const ang=i*PI/5
    a(.75*Math.sin(ang),6.2+.75*Math.cos(ang),12.71,.09,1.5,.05,0x934629,'cube','tint',-ang)
  }
  for(let i=-5;i<=5;i++){
    const ang=i*PI/11
    a(1.76*Math.sin(ang),6.15+1.76*Math.cos(ang),12.83,.48,.63,.65,cream,'cube','tint',-ang)
  }
  a(0,4.54,12.87,3,3.43,1,white,'flat','door')
  // Square clock tower, four dials, then the octagonal lantern.
  const tower=face(0,0,8.9)
  tower(0,28.98,0,9.25,15.6,9.25,stone)
  tower(0,20.81,5.65,9.95,2.3,1.85,joint)
  tower(0,21.99,5.65,10.34,.28,2.09,cream)
  tower(0,20.81,6.62,7.05,2.06,1,white,'flat','plaque')
  for(const x of [-5.73,5.73]){
    tower(x,21.05,5.12,1.71,1.17,1.71,stone)
    tower(x,22,5.12,1.57,.95,1.57,cream,'capital')
    tower(x,22.53,5.12,1.8,.18,1.8,joint,'column')
  }
  for(let k=0;k<4;k++){
    const b=face(k*PI/2,0,8.9)
    for(const dir of [-1,1]){
      b(2.85*dir,28.92,4.71,.25,14.24,.4,cream)
      for(let j=0;j<23;j++) b(dir*3.85,22.45+j*.615,4.73,1.57,.535,.27,cream)
    }
    pane(b,0,26.2,4.66,1.05,2.13,cream)
    b(0,32.36,4.74,5.58,5.58,.85,cream,'rim')
    b(0,32.36,4.89,4.99,4.99,1,white,'dial','clock')
    b(0,32.36,4.92,5.02,5.02,1,joint,'rim')
  }
  tower(0,36.62,0,9.85,.55,9.85,joint)
  tower(0,37.02,0,10.32,.28,10.32,cream)
  tower(0,39.42,0,7.35,4.6,7.35,iron,'drum')
  for(let k=0;k<8;k++) {
    const b=face(PI*k/4,0,8.9)
    b(0,39.42,3.46,2.3,3.58,1,white,'flat','window')
    b(1.41,39.55,3.43,.69,4.9,.69,cream,'column')
    b(1.41,41.63,3.43,.96,.57,.96,stone,'capital')
  }
  tower(0,42,0,9.13,.45,9.13,cream,'drum')
  tower(0,42.39,0,8.77,.35,8.77,joint,'drum')
  tower(0,44.2,0,.106,3.3,.106,iron,'column')
  return finish('江汉关大楼')
}

// Octagon with 8.2 m sides. The tank storey is blind. The seventh level
// belongs to the offset stair tower, as in the original waterworks elevation.
export function waterTower(){
  const {face,finish}=builder()
  const a=face()
  const width=8.2, depth=width/2/Math.tan(PI/8)
  const drum=(y,h,r,tint)=>a(0,y,0,r*2/Math.cos(PI/8),h,r*2/Math.cos(PI/8),tint,'drum')
  drum(2.7,5.4,depth-.03,joint)
  drum(19.2,27.7,depth-.03,red)
  for(const [y,h,r,tint] of [[.34,.68,.33,joint],[5.31,.38,.29,stone],[26.37,.4,.41,ochre],
    [26.69,.2,.54,dark],[33.42,.51,.46,red],[33.82,.21,.65,ochre],[34.3,.79,.29,red]])
    drum(y,h,depth+r,tint)
  for(let i=0;i<8;i++){
    const b=face(i*PI/4)
    b(0,2.74,depth,width,5.48,.12,white,'cube','block')
    for(let j=0;j<4;j++){
      const y=8.06+5.16*j
      b(0,y,depth,width,5.16,.14,white,'cube','brick')
      b(0,y+2.48,depth+.1,width,.22,.39,dark)
      b(0,y+2.32,depth+.12,width,.14,.45,ochre)
      for(const s of [-1,1]) pane(b,1.48*s,y,depth+.06,1.37,2.37,ochre)
    }
    for(const s of [-1,1])pane(b,1.48*s,2.72,depth+.07,1.43,2.61,stone)
    b(0,29.9,depth,width,6.64,.14,white,'cube','brick')
    for(const s of [-1,1]){
      b(3.21*s,30,depth+.11,.27,6.62,.29,red)
      b(3.09*s,16.18,depth+.12,.13,20.72,.13,dark)
    }
    b(0,32.64,depth+.11,width,.18,.35,ochre)
    for(let j=-5;j<=5;j++) b(.68*j,33.03,depth+.17,.35,.43,.47,ochre)
    for(let j=-1;j<=1;j++){
      b(2.18*j,35.14,depth-.01,1.22,.95,.54,red)
      b(2.18*j,35.66,depth-.01,1.36,.14,.73,ochre)
    }
    const edge=face(i*PI/4+PI/8)
    const radius=depth/Math.cos(PI/8)
    edge(0,2.72,radius,1.37,5.44,1.03,joint)
    edge(0,19.51,radius,.83,28.18,.74,red)
    edge(0,34.84,radius,1.28,1.72,.95,red)
    edge(0,35.79,radius,1.41,.19,1.11,ochre)
    for(let j=0;j<5;j++) edge(0,5.46+5.16*j,radius,1.19,.36,.95,j===0?stone:ochre)
  }
  // Projecting stairwell with the lookout above the tank parapet.
  const tower=face(0,0,9.25)
  tower(0,2.74,0,4.75,5.48,4.57,white,'cube','block')
  for(let j=0;j<6;j++){
    const y=8.13+j*5.46
    tower(0,y,0,4.61,5.46,4.53,white,'cube','brick')
    tower(0,y+2.65,0,4.85,.26,4.79,ochre)
    pane(tower,0,y,2.28,1.43,2.58,ochre)
  }
  tower(0,2.18,2.31,2.31,4.36,1,white,'flat','door')
  tower(0,38.36,0,4.98,.4,4.89,dark)
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){
    if(i===0 && j===0)continue
    tower(i*2.06,38.99,j*2.03,.83,.91,.81,red)
    tower(i*2.06,39.51,j*2.03,.99,.17,.99,ochre)
  }
  tower(0,39.92,0,.111,2.8,.111,iron,'column')
  return finish('汉口水塔')
}
