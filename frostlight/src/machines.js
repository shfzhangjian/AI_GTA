import * as THREE from 'three';

// Coordinates are in metres. The wheel's axle is parallel to Z.
// Parts sharing a transform are baked into the same vertex-coloured buffers.
const {sin,cos,PI} = Math, tau = PI * 2
const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z)
const polar = (angle,r,y=0) => V(cos(angle)*r,y,-sin(angle)*r)
const wheelPoint = (angle,r,z=0) => V(sin(angle)*r,-cos(angle)*r,z)
const Y = V(0,1,0)
const colors = new Map()
const dark=0x132446, night=0x234677, azure=0x3874ad, frost=0xadddee, snow=0xe1f6ff,
  brass=0xc18439, gold=0xffcb7a, almond=0xffe3a1, salmon=0xff7f76, teal=0x147b92,
  cyan=0x65faff, violet=0xbba2ff, pearl=0xf7feff, blush=0xff98ca, coral=0xcb435b
const paints = () => ({
  solid: new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.15}),
  light: new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false}),
  glass: new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.19,side:THREE.DoubleSide,depthWrite:false}),
  glow: new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})
})
function tint(c) {
  if(!colors.has(c)) colors.set(c,new THREE.Color(c))
  return colors.get(c)
}
export class Parts {
  constructor() { this.pos=[];this.rgb=[];this.idx=[] }
  face(c,a,b,d,e) {
    const n=this.pos.length/3, co=tint(c)
    this.pos.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z)
    for(let i=0;i<3;i++)this.rgb.push(co.r,co.g,co.b)
    this.idx.push(n,n+1,n+2)
    if(e){
      this.pos.push(e.x,e.y,e.z)
      this.rgb.push(co.r,co.g,co.b)
      this.idx.push(n,n+2,n+3)
    }
  }
  // XY halo fading out to black, additive in the final pass.
  halo(c,p,r,intensity=.35,n=10) {
    const start=this.pos.length/3,co=tint(c)
    this.pos.push(p.x,p.y,p.z)
    this.rgb.push(co.r*intensity,co.g*intensity,co.b*intensity)
    for(let i=0;i<n;i++){
      const t=i*tau/n
      this.pos.push(p.x+cos(t)*r,p.y+sin(t)*r,p.z)
      this.rgb.push(0,0,0)
      this.idx.push(start,start+i+1,start+(i+1)%n+1)
    }
  }
  box(c,p,w,h,d,angle=0) {
    const vertex=(a,b,e)=>V(p.x+.5*(a*w*cos(angle)+e*d*sin(angle)),p.y+.5*b*h,p.z+.5*(-a*w*sin(angle)+e*d*cos(angle)))
    const A=vertex(-1,-1,-1), B=vertex(1,-1,-1), C=vertex(1,1,-1), D=vertex(-1,1,-1)
    const E=vertex(-1,-1,1), F=vertex(1,-1,1), G=vertex(1,1,1), H=vertex(-1,1,1)
    this.face(c,A,D,C,B);this.face(c,E,F,G,H);this.face(c,B,C,G,F)
    this.face(c,A,E,H,D);this.face(c,D,H,G,C);this.face(c,A,B,F,E)
  }
  join(c,ringA,ringB) {
    for(let i=0;i<ringA.length;i++) {
      const j=(i+1)%ringA.length
      this.face(c, ringA[i],ringA[j],ringB[j],ringB[i])
    }
  }
  cap(c,ring,rev=false) {
    for(let i=2;i<ring.length;i++)this.face(c,ring[0],ring[rev?i:i-1],ring[rev?i-1:i])
  }
  rod(c,a,b,r,s=r,n=6,cap=false) {
    const axis=b.clone().sub(a).normalize()
    const u=V().crossVectors(axis,Math.abs(axis.y)>.95?V(0,0,1):Y).normalize()
    const v=V().crossVectors(axis,u), A=[], B=[]
    for(let i=0;i<n;i++) {
      const t=i*tau/n, w=V().addScaledVector(u,cos(t)).addScaledVector(v,sin(t))
      A.push(a.clone().addScaledVector(w,r))
      B.push(b.clone().addScaledVector(w,s))
    }
    this.join(c,A,B)
    if(cap){this.cap(c,A,true);this.cap(c,B)}
  }
  lathe(c,points,n=20,cap=false,phase=0) {
    let prev
    for(let j=0;j<points.length;j++) {
      const [y,rx,x=0,z=0,rz=rx]=points[j], ring=[]
      for(let i=0;i<n;i++) {
        const a=i*tau/n+phase
        ring.push(V(cos(a)*rx+x,y,z-sin(a)*rz))
      }
      if(prev)this.join(Array.isArray(c)?c[j-1]:c,prev,ring)
      else if(cap)this.cap(Array.isArray(c)?c[0]:c,ring,true)
      prev=ring
    }
    if(cap)this.cap(Array.isArray(c)?c[c.length-1]:c,prev)
  }
  orb(c,p,w,h=w,d=w,n=6,m=4) {
    const rows=[]
    for(let j=0;j<=m;j++) {
      const a=(j/m-.5)*PI
      rows.push([p.y+h*sin(a),w*cos(a),p.x,p.z,d*cos(a)])
    }
    this.lathe(c,rows,n)
  }
  gem(c,p,w,h=w,d=w) {
    const top=V(p.x,p.y+h,p.z), bottom=V(p.x,p.y-h,p.z)
    const vertices=[V(p.x+w,p.y,p.z),V(p.x,p.y,p.z-d),V(p.x-w,p.y,p.z),V(p.x,p.y,p.z+d)]
    for(let i=0;i<4;i++) {
      const a=vertices[i],b=vertices[(i+1)%4]
      this.face(c,a,b,top);this.face(c,b,a,bottom)
    }
  }
  build(parent,material,name,count=0) {
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.rgb,3))
    geo.setIndex(this.idx)
    geo.computeVertexNormals()
    const mesh=count?new THREE.InstancedMesh(geo,material,count):new THREE.Mesh(geo,material)
    if(count)mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.name=name
    parent.add(mesh)
    return mesh
  }
}
const radius=24, center=28, cabins=24, spin=tau/50
function wheelRim(frame,mat) {
  const body=new Parts(), trim=new Parts(), halo=new Parts()
  const rod=(paint,a,b,r=.09)=>body.rod(paint,a,b,r,r,6)
  const band=(paint,a,b,r=.077)=>trim.rod(paint,a,b,r,r,5)
  for(let i=0;i<cabins;i++) {
    const a=i*tau/cabins,b=(i+1)*tau/cabins,m=(a+b)/2
    const accent=[cyan,pearl,violet,blush,violet,pearl][i%6]
    for(const side of [-1,1]) {
      const p=(t,r,d=1.72)=>wheelPoint(t,r,side*d)
      // Two concentric steel chords with staggered triangular webbing.
      rod(azure,p(a,24),p(b,24),.18)
      rod(azure,p(a,22.38),p(b,22.38),.12)
      rod(frost,p(a,24),p(m,22.38),.094)
      rod(frost,p(m,22.38),p(b,24),.094)
      rod(frost,p(a,24),p(a,22.38),.13)
      band(accent,p(a,24.04,1.9),p(b,24.04,1.9),.092)
      band(cyan,p(a,22.43,1.84),p(b,22.43,1.84),.055)
      rod(azure,p(a,.85,1.52),p(a,22.38),.095)
      rod(frost,p(a,1.2,1.38),p(b,22.38),.038)
      rod(frost,p(b,1.2,1.38),p(a,22.38),.038)
      for(let j=0;j<5;j++){
        const spot=p(a+(b-a)*(j+.5)/5,23.87,1.96)
        trim.gem((i+j)%2?pearl:accent,spot,.132)
        if(side>0 && j%2)halo.halo(accent,spot,.69,.22)
      }
    }
    rod(night,wheelPoint(a,24,-2),wheelPoint(a,24,2),.22)
    rod(azure,wheelPoint(a,22.38,-1.72),wheelPoint(b,22.38,1.72),.08)
    rod(azure,wheelPoint(a,22.38,1.72),wheelPoint(b,22.38,-1.72),.08)
    trim.gem(almond,wheelPoint(a,24,2.04),.32,.32,.22)
    halo.halo(almond,wheelPoint(a,24,2.24),1.06,.39)
  }
  // Sixfold branching crystal. Wide strokes are edged with a white light chase.
  for(let j=0;j<6;j++) {
    const a=j*tau/6, axis=wheelPoint(a,1), cross=wheelPoint(a+PI/2,1)
    const point=(r,w,d=2.12)=>V(0,0,d).addScaledVector(axis,r).addScaledVector(cross,w)
    const branch=(c,r1,w1,r2,w2,thick)=>{
      rod(teal,point(r1,w1),point(r2,w2),thick+.065)
      band(c,point(r1,w1,2.25),point(r2,w2,2.25),thick)
    }
    branch(cyan,1,0,20.86,0,.245)
    branch(pearl,2,0,20.86,0,.108)
    for(const s of [-1,1]) {
      branch(cyan,9.8,0,14.85,s*4.62,.20)
      branch(pearl,12.35,0,15.0,s*2.33,.13)
      branch(pearl,12.78,2.72*s,15.5,s*2.85,.12)
      branch(violet,15.8,0,18.63,1.69*s,.19)
      branch(violet,18.63,1.69*s,21.18,0,.19)
      branch(cyan,5.7,0,8.83,3.09*s,.16)
      branch(pearl,8.83,3.09*s,9.12,5.27*s,.16)
      branch(violet,8,0,5.6,s*3.235,.12)
      trim.gem(pearl,point(14.85,s*4.62,2.3),.35)
      halo.halo(cyan,point(14.85,s*4.62,2.5),1.54,.41)
    }
    trim.gem(pearl,point(20.86,0,2.27),.54)
    halo.halo(cyan,point(20.86,0,2.52),2.1,.6)
    const secondary=a+PI/6
    band(violet,wheelPoint(secondary,10.53,2.1),wheelPoint(secondary,18.5,2.1),.13)
    for(const s of [-1,1]){
      band(blush,wheelPoint(secondary,13.2,2.1),wheelPoint(secondary+s*.16,16,2.1),.13)
      band(blush,wheelPoint(secondary+s*.16,16,2.1),wheelPoint(secondary,18.5,2.1),.13)
    }
  }
  body.rod(night,V(0,0,-2.2),V(0,0,2.2),2.24,2.24,32,true)
  trim.rod(cyan,V(0,0,2.2),V(0,0,2.32),2.17,2.17,32,true)
  body.build(frame,mat.solid,'Double truss and radial stays')
  trim.build(frame,mat.light,'Six-armed ice crystal')
  halo.build(frame,mat.glow,'Rim light diffusion')
}

function wheelStation(parent,mat) {
  const body=new Parts(), trim=new Parts(), glow=new Parts()
  for(const side of [-1,1]) {
    const s=(x,y,z)=>V(x,y,z*side)
    for(const foot of [-1,1]) {
      const X=foot*10.3
      body.box(night,s(X,.55,5.7),3.5,1.1,3.5)
      body.box(snow,s(X,1.15,5.7),3.6,.17,3.6)
      body.rod(frost,s(X,.94,5.7),s(0,28,3.4),1.13,.69,10,true)
      body.rod(azure,s(X,.94,5.7),s(0,28,3.4),.96,.54,10)
      body.rod(night,s(X,.93,6.27),s(0,28,3.76),.72,.42,8)
      trim.rod(cyan,s(X,1.15,6.98),s(0,28,4.16),.115,.10)
      for(const k of [.07,.4,.7]) {
        const p=t=>s(X*(1-t),1+27*t,5.7-2.3*t)
        const r=1.23-k*.4
        body.rod(azure,p(k),p(k+.026),r,r,10,true)
        trim.rod(pearl,p(k+.009),p(k+.015),r+.025,r+.025,10)
      }
    }
    body.rod(night,s(-10.2,.84,5.68),s(10.2,.84,5.68),.44,.44,8)
    trim.rod(cyan,s(-10.2,.87,6.15),s(10.2,.87,6.15),.09)
    body.rod(night,s(0,28,2.35),s(0,28,4.44),2.56,2.56,32,true)
    body.rod(gold,s(0,28,4.44),s(0,28,4.71),2.48,2.2,32,true)
    trim.rod(cyan,s(0,28,4.7),s(0,28,4.82),2.2,2.2,32,true)
    body.rod(teal,s(0,28,4.82),s(0,28,5.05),1.98,1.88,32,true)
    for(let i=0;i<6;i++) {
      const a=tau*i/6
      const p=(u,r)=>wheelPoint(u,r,5.12*side).add(V(0,28))
      trim.rod(pearl,p(a,0),p(a,1.62),.086)
      for(const k of [-1,1])trim.rod(pearl,p(a,.82),p(a+k*.34,1.34),.067)
    }
  }
  // Split boarding deck and snow-topped barrier. Full-size stair risers.
  body.box(night,V(0,.63,1.27),16,1.26,9.7)
  body.box(snow,V(0,1.28,1.27),16.1,.14,9.8)
  const stairs=8
  for(let j=0;j<stairs;j++) {
    const h=(j+1)*1.35/stairs,z=8.81-j*.355
    body.box(azure,V(0,h*.5,z),6.08,h,.36)
    body.box(frost,V(0,h-.024,z),6.15,.058,.37)
    trim.box(almond,V(0,h-.063,z+.184),6.06,.034,.022)
  }
  for(const k of [-1,1]) {
    const v=(x,y,z)=>V(k*x,y,z)
    trim.box(cyan,v(5.55,.96,6.14),4.87,.095,.07)
    body.rod(night,v(3,.96,8.97),v(3,2.37,6.02),.076)
    trim.rod(almond,v(3,1.02,8.97),v(3,2.43,6.02),.041)
    for(let j=0;j<=6;j++){
      const z=8.94-j*.49, y=1+j*.23
      body.rod(night,v(3,y-1,z),v(3,y,z),.05)
    }
    for(const y of [1.92,2.35]) {
      body.rod(azure,v(3,y,6.04),v(7.82,y,6.04),.056)
      body.rod(azure,v(7.82,y,6.04),v(7.82,y,1.68),.056)
      body.rod(azure,v(7.82,y,1.68),v(4.2,y,1.68),.056)
    }
    for(let j=0;j<=8;j++){
      const x=3+.60*j
      body.rod(night,v(x,1.32,6.04),v(x,2.36,6.04),.042)
      if(j%2===0)trim.gem(almond,v(x,2.41,6.04),.105)
      body.rod(night,v(7.82,1.32,6.04-j*.54),v(7.82,2.36,6.04-j*.54),.042)
    }
    for(const x of [4,7.4]) {
      body.box(teal,v(x,2.3,3.11),.29,2.1,.29)
      body.box(gold,v(x,2.9,3.11),.38,.5,.38)
      trim.box(almond,v(x,2.9,3.12),.4,.41,.4)
      glow.halo(almond,v(x,2.9,3.35),.91,.43)
    }
    body.box(night,v(5.65,3.45,3.55),4,.28,2.54)
    body.box(snow,v(5.65,3.63,3.55),4.12,.16,2.58)
    body.box(teal,v(5.65,1.92,3.11),3.52,1.12,.95)
    body.box(gold,v(5.65,2.49,3.11),3.58,.095,1.03)
    trim.box(almond,v(5.65,2.25,3.59),3.36,.09,.046)
  }
  body.build(parent,mat.solid,'Boarding station and tapered trestles')
  trim.build(parent,mat.light,'Stair and bearing lights')
  glow.build(parent,mat.glow,'Station lanterns')
}
function gondolas(parent,mat) {
  const body=new Parts(), trim=new Parts(), glass=new Parts()
  const shell=(y,w,d)=>[[w,d-.42],[w,.42-d],[w-.44,-d],[.44-w,-d],[-w,.42-d],[-w,d-.42],[.44-w,d],[w-.44,d]].map(([x,z])=>V(x,y,z))
  const sections=[
    [-2.57,.96,.89],[-2.38,1.27,1.16],[-2.32,1.32,1.19],[-1.86,1.52,1.32],[-1.74,1.53,1.32],
    [-1.69,1.53,1.32],[-.55,1.42,1.24],[-.47,1.48,1.3],[-.34,1.44,1.27],[-.17,.98,.84],[-.08,.43,.46]
  ].map(args=>shell(...args))
  const panels=[[body,dark],[trim,pearl],[body,teal],[body,night],[trim,cyan],[glass,0x51baff],[body,night],[trim,pearl],[body,frost],[body,snow]]
  for(let i=0;i<panels.length;i++)panels[i][0].join(panels[i][1],sections[i],sections[i+1])
  body.cap(dark,sections[0],true);body.cap(frost,sections[2]);body.cap(night,sections[7],true);body.cap(snow,sections[10])
  for(let j=0;j<8;j++) {
    body.rod(night,sections[5][j],sections[6][j],.055,.055,5)
    body.rod(gold,sections[4][j],sections[2][j],.043,.038,4)
  }
  for(const s of [-1,1]) {
    body.box(night,V(s*1.025,-2.19,0),.59,.32,1.63)
    body.box(coral,V(s*1.025,-1.99,0),.62,.12,1.66)
    body.box(coral,V(s*1.29,-1.8,0),.085,.41,1.62)
    body.box(brass,V(s*.96,-1.926,0),.45,.017,.031)
    for(const j of [-1,1]){
      body.box(gold,V(s*1.01,-1.79,j*.82),.52,.049,.067)
      body.box(night,V(s*.82,-1.93,j*.82),.046,.26,.046)
    }
    trim.gem(almond,V(0,-.61,s*1.23),.145,.11,.075)
    body.box(night,V(0,-.195,s*.72),.48,.42,.24)
  }
  const solid=body.build(parent,mat.solid,'Panoramic gondolas',cabins)
  const lamps=trim.build(parent,mat.light,'Cabin strips',cabins)
  const panes=glass.build(parent,mat.glass,'Tinted glazing',cabins)
  for(let i=0;i<cabins;i++) {
    const col=tint([0x60fcff,0xffb9dc,0xf8de99,0x9daeff][i%4])
    lamps.setColorAt(i,col)
  }
  const instances=[solid,lamps,panes]
  // A sphere for the entire swept volume prevents early culling at arbitrary times.
  for(const part of instances)part.boundingSphere=new THREE.Sphere(V(0,center),27)
  return instances
}

export function createWheel() {
  const root=new THREE.Group(), frame=new THREE.Group(), mat=paints()
  root.name='Snow crystal observation wheel'
  frame.position.y=center
  root.add(frame)
  wheelStation(root,mat)
  wheelRim(frame,mat)
  const cars=gondolas(root,mat)
  const m=new THREE.Matrix4()
  function update(time) {
    const turn=time*spin
    frame.rotation.z=turn
    for(let i=0;i<cabins;i++) {
      const a=turn+i*tau/cabins
      m.makeTranslation(radius*sin(a),center-radius*cos(a),0)
      for(const mesh of cars)mesh.setMatrixAt(i,m)
    }
    for(const mesh of cars)mesh.instanceMatrix.needsUpdate=true
  }
  function ride(index,elapsed,startTime) {
    // Select the closest cabin once at boarding. Keep it level under the rotating pivot.
    const step=tau/cabins
    const a=(startTime+elapsed)*spin-Math.round(startTime*spin/step)*step
    const pivot=wheelPoint(a,radius).add(V(0,center))
    const seat=index%2===0?1:-1
    const position=pivot.clone().add(V(1.038*seat,-1.925,index<2?.405:-.405))
    const yaw=seat*PI/2
    // Look forward from the front of the cabin, beyond the wheel rim. As the cab rises, look down over the plaza.
    const u=Math.min(elapsed,50-elapsed)
    if(u<3.15) {
      const camera=pivot.clone().add(V(1.05*cos(a),-.32+u*.26,5.48-u*.34))
      const target=pivot.clone().add(V(0,-1.12,0))
      return {position,yaw,camera,target}
    }
    const high=.5-.5*cos(a)
    const camera=pivot.clone().add(V(.06*seat,-.988,2.9))
    const target=camera.clone().add(V(-sin(a)*11+sin(elapsed*.47)*1.9,-1.5-high*10,20))
    return {position,yaw,camera,target}
  }
  update(0)
  return {root,update,ride}
}

// Carousel. Its crown, gear deck and poles form a single moving assembly.
// Each mount has its own cam phase and translates along a fixed vertical pole.
const lap=tau/10, outer=6.55, mounts=8, carouselCount=2*mounts
function merryBase(parent,mat) {
  const body=new Parts(), trim=new Parts()
  body.lathe([night,azure,frost],[[0,8.77],[.26,8.77],[.43,8.58],[.49,8.57]],64,true)
  trim.lathe(almond,[[.28,8.76],[.363,8.69]],64)
  // Two-step crescent facing the centre of the park.
  for(let i=0;i<10;i++) {
    const a=-PI*.5+(i-4.5)*.071
    body.box(azure,polar(a,8.82,.10),.81,.2,.645,a)
    body.box(frost,polar(a,8.82,.206),.81,.045,.645,a)
    trim.box(almond,polar(a,9.227,.125),.015,.045,.645,a)
  }
  for(let j=0;j<36;j++) {
    const a=(j+.5)*tau/36,b=(j+1.5)*tau/36
    if(-sin(a)>.876)continue
    const p=y=>polar(a,8.48,y)
    body.rod(teal,p(.42),p(1.48),.054)
    body.gem(brass,p(1.48),.12,.16,.12)
    trim.gem(almond,p(1.61),.095,.15,.095)
    if(-sin(b)>.876)continue
    for(const y of [.83,1.34])body.rod(gold,p(y),polar(b,8.48,y),.037,.037,5)
  }
  body.build(parent,mat.solid,'Fixed carousel foundation and handrails')
  trim.build(parent,mat.light,'Welcome lights')
}

function merryRoof(parent,mat) {
  const body=new Parts(), trim=new Parts()
  const sectors=16
  // Broad alternating silk panels with gilded seams and a dipped valance.
  const profile=[[8.54,5.76],[7.95,6.22],[6.03,6.83],[4.24,7.61],[2.21,9.06],[1.14,9.62]]
  const pin=(a,j,off=0)=>polar(a,profile[j][0],profile[j][1]+off)
  const jewel=[0x9c325b,0x157b95,0xe9586d,0x255794]
  for(let i=0;i<sectors;i++) {
    const step=tau/sectors,a=i*step,b=a+step,mid=.5*(a+b)
    const color=jewel[i%4]
    for(let j=1;j<profile.length;j++) {
      body.rod(gold,pin(a,j-1,.03),pin(a,j,.03),.087,.066)
      trim.rod(almond,pin(a,j-1,.1),pin(a,j,.1),.047,.045,5)
      for(let k=0;k<3;k++) {
        const l=a+k*step/3,r=l+step/3
        const loft=t=>.095*sin((t-a)/step*PI)
        body.face(color,pin(l,j-1,loft(l)),pin(r,j-1,loft(r)),pin(r,j,loft(r)),pin(l,j,loft(l)))
      }
    }
    body.rod(brass,polar(a,8.38,5.5),polar(a,1.58,5.38),.089)
    body.face(i%2?0xa97351:0xda9667,polar(a,1.48,5.43),polar(b,1.48,5.43),polar(b,8.46,5.57),polar(a,8.46,5.57))
    // Shield-shaped fascia with cascades of bulbs and a faceted jewel.
    const hem=t=>4.97-.42*Math.pow(Math.max(0,sin(t*PI)),1.47)
    for(let k=0;k<8;k++) {
      const l=a+k*step/8,r=l+step/8, lo=hem(k/8),hi=hem((k+1)/8)
      body.face(i%2?night:teal,polar(l,8.53,lo),polar(r,8.53,hi),polar(r,8.53,5.78),polar(l,8.53,5.78))
      trim.rod(almond,polar(l,8.54,lo),polar(r,8.54,hi),.048,.048,4)
      trim.gem(k%2?almond:pearl,polar(l,8.6,5.64),.082)
      trim.gem(i%2?blush:cyan,polar(l,8.59,lo+.104),.078)
      trim.gem(almond,polar(l,7.96,5.48),.077)
    }
    for(const k of [-1,1]) {
      body.rod(gold,polar(mid,8.57,5.49),polar(mid+k*.064,8.57,5.12),.056)
      body.rod(gold,polar(mid+k*.064,8.57,5.12),polar(mid,8.57,4.75),.056)
    }
    trim.gem(i%2?blush:cyan,polar(mid,8.59,5.12),.266,.302,.266)
    body.gem(gold,polar(a,8.54,5.18),.18,.45,.18)
    body.gem(gold,polar(a,8.54,4.72),.105,.27,.105)
    trim.gem(almond,polar(a,8.54,4.53),.09,.14,.09)
    for(let k=1;k<7;k++) {
      const p=polar(a,k+1.1,5.308+k*.024)
      trim.gem(almond,p,.093,.15,.093)
    }
  }
  // Snow band and lantern cupola.
  body.lathe([brass,snow,azure,gold,teal,teal,brass],[
    [9.13,1.91],[9.32,2.07],[9.57,1.87],[9.71,1.48],[10.32,1.46],[10.67,1.62],[10.94,1.2],[11.31,.32]
  ],32,true)
  trim.lathe(almond,[[9.79,1.486],[10.22,1.49]],32)
  for(let i=0;i<16;i++) {
    const a=i*tau/16
    body.rod(gold,polar(a,1.5,9.69),polar(a,1.5,10.31),.075)
    trim.rod(almond,polar(a,1.62,10.65),polar(a,.25,11.37),.035)
  }
  body.rod(brass,V(0,11),V(0,12.32),.137,.072)
  body.orb(gold,V(0,11.41),.38,.4,.38,10)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    trim.rod(almond,V(0,12.27),wheelPoint(a,i%2?.61:.96).add(V(0,12.27)),.132,.007)
  }
  trim.gem(pearl,V(0,12.27),.37,.41,.37)
  body.build(parent,mat.solid,'Scalloped crown and cupola')
  trim.build(parent,mat.light,'Golden ribbons and fascia jewels')
}

function merryDeck(parent,mat) {
  const body=new Parts(), trim=new Parts()
  body.lathe([dark,brass,night],[[.476,8.095],[.535,8.095],[.64,8.082],[.697,8.02]],64)
  trim.lathe(cyan,[[.54,8.10],[.588,8.1]],64)
  for(let i=0;i<64;i++) {
    const a=i*tau/64,b=(i+1)*tau/64
    body.face(i%2?0xbf7861:0xc9876e,V(0,.69),polar(a,8.02,.697),polar(b,8.02,.697))
    for(const r of [3.33,5.25,7.78]) {
      body.face(gold,polar(a,r,.701),polar(a,r+.084,.701),polar(b,r+.084,.701),polar(b,r,.701))
    }
  }
  // Tapered centre drum with mirrored bays and cut-glass sconces.
  body.lathe([brass,teal,night,gold,night,teal,brass],[
    [.69,2.45],[.81,2.45],[1.08,2.29],[1.38,1.83],[1.53,1.75],[4.35,1.75],[4.87,2.15],[5.39,2.47]
  ],32)
  for(let i=0;i<16;i++) {
    const a=i*tau/16,mid=a+PI/16
    body.rod(gold,polar(a,1.816,1.42),polar(a,1.816,4.55),.087)
    for(const y of [1.7,4.08])body.gem(brass,polar(a,1.817,y),.145,.245,.145)
    body.box(i%2?azure:frost,polar(mid,1.756,2.9),.042,2.16,.513,mid)
    trim.gem(i%2?blush:cyan,polar(mid,1.798,2.88),.191,.61,.191)
    trim.gem(almond,polar(a,2.19,4.84),.18,.27,.18)
  }
  for(let i=0;i<carouselCount;i++) {
    const a=i*PI/mounts,r=i%2?4.29:outer
    const p=y=>polar(a,r,y).add(polar(a-PI/2,.565))
    body.rod(brass,p(.68),p(5.5),.067,.067,8)
    for(const y of [.79,5.3])body.rod(gold,p(y-.1),p(y+.1),.155,.14,8,true)
    for(let j=0;j<7;j++){
      const y=3.2+j*.28
      trim.rod(almond,p(y),p(y+.052),.072,.072,8)
    }
  }
  body.build(parent,mat.solid,'Rotating turntable and polished poles')
  trim.build(parent,mat.light,'Mirror lanterns')
}
// Carved, leaping reindeer. Local -Z is forward. Saddle surface is 1.54 above the hoof origin.
function reindeer(parent,mat) {
  const body=new Parts(), trim=new Parts()
  const coat=0xb8efff, shadow=0x73c9e6
  function spine(rows,colors,n) {
    let prev
    for(let j=0;j<rows.length;j++) {
      const [z,y,w,h]=rows[j],ring=[]
      for(let i=0;i<n;i++)ring.push(V(w*cos(i*tau/n),y+h*sin(i*tau/n),z))
      if(prev)body.join(colors[j-1],prev,ring)
      else body.cap(colors[0],ring,true)
      prev=ring
    }
    body.cap(colors[colors.length-1],prev)
  }
  spine([[-.79,1.14,.121,.17],[-.66,1.123,.31,.34],[-.43,1.09,.359,.385],
    [.026,1.086,.29,.286],[.346,1.10,.311,.328],[.559,1.12,.349,.361],[.766,1.122,.289,.279],
    [.865,1.14,.094,.164]],[snow,coat,coat,coat,coat,coat,shadow],10)
  body.lathe([coat,coat,coat,snow],[[.956,.259,0,-.51,.275],[1.279,.305,0,-.561,.313],[1.59,.212,0,-.657,.226],
    [1.816,.149,0,-.838,.164],[2.07,.137,0,-.884,.121]],9,true)
  spine([[-1.453,1.916,.103,.088],[-1.344,1.906,.124,.111],[-1.197,1.97,.134,.144],[-1.026,2.055,.179,.214],
    [-.843,2.081,.166,.185],[-.772,2.07,.094,.119]],[snow,coat,coat,coat,shadow],8)
  trim.gem(salmon,V(0,1.967,-1.459),.094,.077,.073)
  // Frosted throat tuft, holiday collar, bell, flared tail.
  body.gem(snow,V(0,1.31,-.817),.168,.326,.11)
  body.rod(coral,V(0,1.441,-.607),V(0,1.56,-.657),.285,.258,10)
  body.rod(gold,V(0,1.464,-.625),V(0,1.491,-.634),.284,.278,10)
  trim.gem(almond,V(0,1.37,-.952),.115,.126,.089)
  body.rod(shadow,V(0,1.193,.762),V(0,1.388,1.012),.094,.129)
  body.rod(snow,V(0,1.388,1.012),V(0,1.444,1.215),.129,.019)
  // Blanket and saddle.
  body.orb(teal,V(0,1.215,.022),.381,.213,.411,10,4)
  body.box(brass,V(0,1.408,0),.549,.086,.66)
  body.box(coral,V(0,1.487,0),.49,.104,.577)
  body.box(gold,V(0,1.535,.299),.481,.159,.083)
  for(const k of [-1,1]) {
    const v=(x,y,z)=>V(x*k,y,z)
    body.orb(dark,v(.162,2.092,-1.06),.039,.057,.046,5,3)
    trim.gem(pearl,v(.194,2.108,-1.064),.014)
    body.rod(coat,v(.119,2.184,-.878),v(.337,2.381,-.731),.093,.022,5,true)
    body.gem(coral,v(.223,2.278,-.845),.052,.08,.036)
    // Branch antlers. Swell at the pedicle, taper at each fork.
    const stem=[v(.097,2.221,-.95),v(.189,2.438,-.869),v(.312,2.604,-.666),v(.372,2.76,-.536),v(.407,2.94,-.503)]
    for(let i=0;i<4;i++) {
      const r=.054-.011*i
      body.rod(gold,stem[i],stem[i+1],r,r-.011,5)
      if(i>0){
        const p=stem[i],end=p.clone().add(v(.042,.17,-.111))
        body.rod(gold,p,end,.027,.005,5)
        trim.gem(almond,end,.023)
      }
    }
    // Bending foreleg, flexed fetlock and a trailing back leg on opposite beats.
    const front=k===1
      ? [v(.239,1.12,-.47),v(.251,.623,-.767),v(.249,.507,-1.177),v(.246,.423,-1.229)]
      : [v(.225,1.09,-.471),v(.234,.644,-.594),v(.234,.281,-.354),v(.234,.155,-.388)]
    const back=k===1
      ? [v(.217,1.052,.57),v(.228,.731,.483),v(.227,.455,.786),v(.227,.127,.866)]
      : [v(.231,1.126,.525),v(.235,.722,.734),v(.236,.608,1.151),v(.237,.285,1.375)]
    for(const [a,b,c,d] of [front,back]) {
      body.rod(coat,a,b,.153,.092,7,true)
      body.rod(shadow,b,c,.098,.063,6,true)
      body.rod(coat,c,d,.065,.055,6,true)
      body.rod(gold,d,d.clone().add(V(0,.067)),.073,.076,6,true)
      body.rod(night,d,d.clone().add(V(0,-.084,-.032)),.069,.094,6,true)
    }
    body.rod(brass,v(.135,2.024,-1.208),v(.241,1.555,-.403),.021,.021,5)
    body.rod(brass,v(.241,1.555,-.403),v(.243,1.656,-.282),.02,.023,5)
    body.rod(gold,v(.37,1.23,0),v(.422,.98,.038),.036,.028,4)
    body.box(gold,v(.418,.98,.024),.116,.046,.181)
    trim.gem(almond,v(.373,1.246,0),.021,.098,.083)
  }
  const parts=[body.build(parent,mat.solid,'Carved ice reindeer',carouselCount),trim.build(parent,mat.light,'Reindeer bells',carouselCount)]
  for(const part of parts)part.boundingSphere=new THREE.Sphere(V(0,2.57,0),8.3)
  for(let i=0;i<carouselCount;i++)parts[0].setColorAt(i,tint([0xffffff,0xc7edff,0xffe2da,0xf2d5ff][i%4]))
  return parts
}
function mountAt(i,time) {
  const a=i*PI/mounts,r=i%2?4.29:outer
  const y=1.19+.285*sin(lap*4*time+a*3)
  return polar(a,r,y)
}
export function createCarousel() {
  const root=new THREE.Group(), frame=new THREE.Group(), mat=paints()
  root.name='Winter reindeer carousel'
  root.add(frame)
  merryBase(root,mat)
  merryRoof(frame,mat)
  merryDeck(frame,mat)
  const deer=reindeer(frame,mat), m=new THREE.Matrix4()
  function update(time) {
    frame.rotation.y=lap*time
    for(let i=0;i<carouselCount;i++) {
      m.makeRotationY(i*PI/mounts).setPosition(mountAt(i,time))
      for(const mesh of deer)mesh.setMatrixAt(i,m)
    }
    for(const mesh of deer)mesh.instanceMatrix.needsUpdate=true
  }
  function ride(index,elapsed,startTime) {
    // Each player owns a pair of opposite mounts, even for staggered entry.
    const time=startTime+elapsed
    const nearest=(-PI/2-lap*startTime)*mounts/tau
    const i=2*(index+4*((Math.round((nearest-index)/4)%2+2)%2))
    const yaw=lap*time+i*PI/mounts
    const horse=mountAt(i,time).applyAxisAngle(Y,lap*time)
    const position=horse.clone().add(V(0,1.54,0))
    const pan=.34+.93*cos(elapsed*.385)
    const camera=V(4.03-.41*sin(elapsed*.57),2.16+.535*sin(elapsed*.71),pan*2.58).applyAxisAngle(Y,yaw).add(horse)
    const target=horse.clone().add(V(0,1.486,-.187).applyAxisAngle(Y,yaw))
    return {position,yaw,camera,target}
  }
  update(0)
  return {root,update,ride}
}
