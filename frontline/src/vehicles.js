import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Original vehicle art. Dimensions are in game metres. All moving groups face -Z.
const V = THREE.Vector3, pi = Math.PI, both = [-1, 1]
const rubber = 0x232427, steel = 0x575858, seam = 0x15171a, alloy = 0x919693
const white = 0xe0ddc5, glass = 0x41637a, amber = 0xff9c36
function paint(team) {
  return team === 'red'
    ? { base: 0xa4967c, trim: 0x796c58, edge: 0xb9af94, accent: 0xe44527 }
    : { base: 0x687061, trim: 0x48524a, edge: 0x8b9180, accent: 0x249edf }
}
function node(parent, name, x = 0, y = 0, z = 0) {
  const group = new THREE.Group()
  group.name = name
  group.position.set(x,y,z)
  parent?.add(group)
  return group
}

// Tileable mottled paint, mineral dust and pits. UVs generated at constant world scale.
let surface
function paintTexture() {
  if (surface) return surface
  let seed = 1833
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const lattice = Float32Array.from({length: 65536}, rand)
  const noise = (x,y) => lattice[(x & 255) + ((y & 255)<<8)]
  function octave(u,v,n) {
    const a = u*n, b = v*n, x = Math.floor(a), y = Math.floor(b), t = a-x, f = b-y
    const i = x & (n-1), j = y & (n-1), k = (x+1) & (n-1), l = (y+1) & (n-1)
    return (1-f)*((1-t)*noise(i,j)+t*noise(k,j))+f*((1-t)*noise(i,l)+t*noise(k,l))
  }
  const n = 512, bytes = new Uint8Array(n*n*4)
  for(let y=0; y<n; y++) for(let x=0; x<n; x++) {
    const u=x/n, v=y/n, i=(x+n*y)*4
    const patch = octave(u,v,8)*0.64 + octave(u,v,16)*0.26 + octave(u,v,64)*0.10
    const value = (patch<.385 ? 164 : patch>.55 ? 238 : 211) + 28*(octave(u,v,128)-.5) + (rand()-.5)*39
    const c = rand()<.006 ? rand()*145 : value
    bytes[i] = Math.min(255,c+3)
    bytes[i+1] = Math.min(255,c+1)
    bytes[i+2] = Math.min(255,.99*c)
    bytes[i+3] = 255
  }
  surface = new THREE.DataTexture(bytes,n,n)
  surface.colorSpace = THREE.SRGBColorSpace
  surface.wrapS = surface.wrapT = THREE.RepeatWrapping
  surface.generateMipmaps = true
  surface.minFilter = THREE.LinearMipmapLinearFilter
  surface.magFilter = THREE.LinearFilter
  surface.anisotropy = 4
  surface.needsUpdate = true
  return surface
}
function materials() {
  return [
    new THREE.MeshStandardMaterial({map:paintTexture(),vertexColors:true,metalness:.32,roughness:.67}),
    new THREE.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.115,envMapIntensity:1.5,side:THREE.DoubleSide}),
    new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
  ]
}

// Merge static pieces in the coordinate space of each animation joint.
function parts(parent, mats) {
  const bins = [[],[],[]]
  function add(shape, tint, x=0,y=0,z=0, rx=0,ry=0,rz=0, bin=0) {
    const g = shape.index ? shape.toNonIndexed() : shape
    if (!g.attributes.normal) g.computeVertexNormals()
    if (rx||ry||rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)))
    g.translate(x,y,z)
    const col = new THREE.Color(tint), p = g.attributes.position, normal = g.attributes.normal
    const colors = new Float32Array(p.count*3), uv = new Float32Array(p.count*2)
    if(bin===1) g.computeBoundingBox()
    for (let i=0;i<p.count;i++) {
      const nx=Math.abs(normal.getX(i)), ny=Math.abs(normal.getY(i)), nz=Math.abs(normal.getZ(i))
      uv[i*2] = (nx>ny && nx>nz ? p.getZ(i) : p.getX(i))*.25
      uv[i*2+1] = (ny>nx && ny>nz ? p.getZ(i) : p.getY(i))*.25
      let light=1
      if(bin===1) {
        const {min,max}=g.boundingBox
        const t=(p.getY(i)-min.y)/Math.max(.001,max.y-min.y)
        light=.19+1.36*t
      } else if(bin===0) {
        light=1+.26*Math.min(0,normal.getY(i))
      }
      colors[i*3]=col.r*light
      colors[i*3+1]=col.g*light
      colors[i*3+2]=col.b*light
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3))
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2))
    bins[bin].push(g)
  }
  function box(c, x,y,z, w,h,d, rx=0,ry=0,rz=0, bin=0) {
    add(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,bin)
  }
  function cyl(c, x,y,z, r,l, axis='y',n=16,rt=r,bin=0) {
    add(new THREE.CylinderGeometry(rt,r,l,n),c,x,y,z,axis==='z' ? pi/2 : 0,0,axis==='x' ? -pi/2 : 0,bin)
  }
  function link(c, a,b, r, sides=7, endR=r) {
    const from = new V(...a), to = new V(...b), delta = to.clone().sub(from)
    const centre = from.lerp(to,.5)
    const form = new THREE.CylinderGeometry(endR,r,delta.length(),sides)
    form.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()))
    add(form,c,...centre.toArray())
  }
  function panel(c,a,b,d,e,bin=0) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a,...b,...d,...a,...d,...e],3))
    add(g,c,0,0,0,0,0,0,bin)
  }
  // Small, paint-coloured side numbers with stencil gaps.
  function code(number,side,x,y,z,h) {
    const digits=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcfgd']
    const segments = {
      a:[0,.443,.455,.098], g:[0,0,.455,.098], d:[0,-.443,.455,.098],
      b:[.218,.219,.098,.317], c:[.218,-.219,.098,.317],
      e:[-.218,-.219,.098,.317], f:[-.218,.219,.098,.317]
    }
    for(let i=0;i<number.length;i++) for(const label of digits[number[i]]) {
      const [u,v,w,l]=segments[label], cx=side*x, cy=y+h*v
      const cz=z-side*(u+.664*(i-(number.length-1)*.5))*h
      const p=(a,b)=>[cx, cy+b*l*h, cz-side*a*w*h]
      panel(white,p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5))
    }
  }
  // Rings run from the nose to the tail in CCW order, viewed from +Z.
  function shell(c, rings) {
    const xyz=[], n=rings[0].length
    for(let j=1; j<rings.length; j++) for(let i=0; i<n; i++) {
      const next = (i+1)%n, a=rings[j-1], b=rings[j]
      xyz.push(...a[i],...a[next],...b[next],...a[i],...b[next],...b[i])
    }
    const first=rings[0], last=rings.at(-1)
    for(let i=1; i<n-1; i++) xyz.push(...first[0],...first[i+1],...first[i], ...last[0],...last[i],...last[i+1])
    const g = new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
    add(g,c)
  }
  function hull(c, rows) {
    shell(c,rows.map(([z,w,lo,hi,top=w*.85,bot=w*.78])=>[
      [w,lo+(hi-lo)*.3,z],[w,lo+(hi-lo)*.58,z],[top,hi,z],[-top,hi,z],
      [-w,lo+(hi-lo)*.58,z],[-w,lo+(hi-lo)*.3,z],[-bot,lo,z],[bot,lo,z]
    ]))
  }
  function flush() {
    bins.forEach((list,i)=>{
      if(!list.length) return
      const mesh = new THREE.Mesh(mergeGeometries(list),mats[i])
      mesh.castShadow = mesh.receiveShadow = i===0
      parent.add(mesh)
      list.length=0
    })
  }
  return {add,box,cyl,link,panel,hull,shell,code,flush}
}

function repeating(parent,mats,n,build) {
  const scratch=node(null,'template'), geo=parts(scratch,mats)
  build(geo)
  geo.flush()
  const inst = new THREE.InstancedMesh(scratch.children[0].geometry, mats[0], n)
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  inst.castShadow=inst.receiveShadow=true
  parent.add(inst)
  return inst
}

function undercarriage(root,mats,p) {
  const wheels = repeating(root,mats,16,({cyl})=>{
    cyl(rubber,0,0,0,.374,.48,'x',20)
    cyl(p.trim,0,0,0,.308,.51,'x',20)
    cyl(seam,0,0,0,.248,.518,'x',16)
    cyl(p.base,0,0,0,.211,.534,'x')
    cyl(p.edge,0,0,0,.097,.562,'x',10)
    for(let i=0;i<6;i++) cyl(steel,0,.157*Math.cos(i*pi/3),.157*Math.sin(i*pi/3),.024,.55,'x',6)
  })
  const links = 72, length=5.56, radius=.435, perimeter = 2*length + 2*pi*radius
  const track = repeating(root,mats,2*links,({box})=>{
    box(steel,0,0,0,.626,.08,perimeter/links-.011)
    box(rubber,0,-.049,0,.46,.043,.138)
    box(alloy,0,-.039,.083,.585,.02,.031)
  })
  const dummy = new THREE.Object3D(), half=length/2
  let distance=0, wheelAngle=0
  function roll(step) {
    distance = ((distance+step)%perimeter+perimeter)%perimeter
    wheelAngle = (wheelAngle - step/.374)%(2*pi)
    let wheel=0, block=0
    for(const side of both) {
      for(let i=0;i<8;i++) {
        dummy.position.set(side*1.391,.507,-half+length*i/7)
        dummy.rotation.x = wheelAngle
        dummy.updateMatrix()
        wheels.setMatrixAt(wheel++,dummy.matrix)
      }
      for(let i=0;i<links;i++){
        const d=(i*perimeter/links+distance)%perimeter
        const arc=pi*radius
        let z,angle
        if(d<length) { z=d-half; angle=0 }
        else if(d<length+arc) { angle=(d-length)/radius; z=half+Math.sin(angle)*radius }
        else if(d<2*length+arc) { z=half-(d-length-arc); angle=pi }
        else { angle=pi+(d-2*length-arc)/radius; z=-half+Math.sin(angle)*radius }
        dummy.position.set(side*1.391,.507-radius*Math.cos(angle),z)
        dummy.rotation.x=-angle
        dummy.updateMatrix()
        track.setMatrixAt(block++,dummy.matrix)
      }
    }
    wheels.instanceMatrix.needsUpdate=track.instanceMatrix.needsUpdate=true
  }
  roll(0)
  return roll
}

function damage(mats) {
  let burnt=false
  return dead=>{
    if (!!dead===burnt) return
    burnt=!!dead
    for(const m of mats) m.color.setHex(dead ? 0x585250 : 0xffffff)
  }
}

export function createTank(team='blue') {
  const p=paint(team), mats=materials(), tint=damage(mats)
  const root=node(null,'Vanguard'), roll=undercarriage(root,mats,p)
  const body=node(root,'Suspension')
  const a=parts(body,mats)
  a.hull(p.trim,[[-3.32,1.19,.86,1.05],[-2.56,1.26,.32,1.12],[2.82,1.24,.32,1.22],[3.19,1.25,.57,1.23]])
  a.hull(p.base,[[-3.47,1.55,.925,1.04],[-1.85,1.65,.94,1.431],[2.5,1.66,.94,1.405],[3.26,1.56,.97,1.33]])
  a.box(p.trim,0,1.241,-2.62,1.97,.061,1.48,-.236)
  for(let i=-2; i<=2; i++) {
    a.box(p.edge,i*.382,1.271,-2.62,.367,.069,1.446,-.236)
    a.box(p.trim,i*.382,1.242,-2.983,.321,.055,.082,-.236)
    a.cyl(steel,i*.382,1.102,-3.482,.041,.048,'z',6)
  }
  a.box(p.trim,0,1.081,-3.421,2.09,.122,.154,-.236)
  a.box(p.edge,0,.739,-3.162,1.643,.103,.411,.613)
  a.box(p.trim,0,1.493,-1.946,.821,.147,.357)
  for(let i=-1; i<=1; i++) a.box(glass,.233*i,1.509,-2.134,.213,.086,.038,0,0,0,1)
  a.box(rubber,0,.887,3.208,2.31,.37,.082)
  for(let i=0;i<15;i++) a.box(p.trim,-1.05+.15*i,.887,3.26,.073,.33,.041,-.1)
  for(const s of both) {
    a.link(steel,[s*1.113,.987,-3.47],[s*1.148,1.361,-1.946],.046,8)
    for(let i=0;i<3;i++) a.box(p.trim,s*1.082,1.116+.123*i,-3.208+.511*i,.231,.092,.182,-.236)
    a.add(new THREE.TorusGeometry(.108,.035,6,14),steel,s*.91,.899,-3.425,.179)
    a.box(p.trim,s*.914,.974,-3.412,.253,.102,.209)
    a.box(p.trim,s*1.416,1.162,-3.178,.578,.111,.622,-.159)
    for(const t of both) {
      a.link(steel,[s*1.405+t*.251,1.112,-3.441],[s*1.405+t*.252,1.379,-3.449],.019)
      a.link(steel,[s*1.405+t*.252,1.379,-3.449],[s*1.405+t*.251,1.319,-2.926],.019)
    }
    a.box(steel,s*1.405,1.379,-3.449,.533,.035,.038)
    a.box(seam,s*1.527,1.021,0,.47,.52,6.57)
    a.box(p.edge,s*1.51,1.292,0,.631,.098,6.57)
    a.box(rubber,s*1.416,.796,-3.322,.625,.47,.053,.24)
    a.box(rubber,s*1.416,.795,3.31,.626,.53,.06,-.08)
    for(let i=0; i<9; i++) {
      const z=-2.92+i*.73
      a.box(i%3===0?p.trim:p.base,s*1.735,.987,z,.172,.536,.708,0,0,-s*.065)
      a.box(p.edge,s*1.797,1.187,z,.099,.076,.611)
      a.box(p.trim,s*1.802,.772,z,.096,.061,.68)
      for(const t of both) a.cyl(steel,s*1.837,1.176,z+.229*t,.031,.048,'x',6)
      if(i===2 || i===3) a.box(p.accent,s*1.831,.97,z,.026,.391,.15,.48,0,-s*.065)
    }
    a.box(p.trim,s*1.835,.981,1.46,.044,.313,.636)
    a.code(team==='red'?'607':'218',s,1.859,.982,1.46,.219)
    a.box(p.trim,s*1.392,1.227,-3.249,.521,.23,.268)
    a.box(seam,s*1.393,1.231,-3.39,.417,.156,.042)
    a.box(0xffe4b7,s*1.406,1.239,-3.417,.302,.079,.026,0,0,0,2)
    a.box(amber,s*1.628,1.234,-3.397,.075,.089,.033,0,0,0,2)
    a.box(0xc5331d,s*1.445,1.096,3.319,.333,.112,.032,0,0,0,2)
    for(let j=0;j<6;j++) a.box(p.trim,s*1.508,1.365,1.58+j*.227,.419,.078,.116)
    a.box(rubber,s*.62,1.416,2.592,.96,.043,1.079)
    for(let j=0;j<10;j++) a.box(p.trim,s*.62,1.454,2.129+j*.101,.88,.044,.054,.3)
    for(const z of [-2.92,3.04]) a.link(steel,[s*.83,.855,z],[s*1.07,1.16,z*1.079],.051)
  }
  a.cyl(seam,0,1.44,-.02,1.16,.173,'y',32)
  a.flush()

  const turn=node(body,'Cupola',0,1.483,-.09), b=parts(turn,mats)
  b.hull(p.base,[[-1.83,.45,.16,.48,.31],[-1.34,1.18,.033,.702,.79],[-.42,1.472,.008,.823,1.133],[1.31,1.349,.084,.813,1.137],[1.825,1.113,.266,.741,.891]])
  b.box(p.trim,0,.512,1.877,2.47,.48,.456)
  b.box(p.edge,0,.779,1.87,2.53,.068,.48)
  for(let j=-4;j<=4;j++) b.box(steel,j*.291,.529,2.136,.04,.528,.061)
  for(const s of both) {
    b.box(p.trim,s*1.262,.448,.533,.34,.53,2.021)
    for(let j=0; j<4;j++) {
      const z=-.225+j*.52
      b.box(j%2===0?p.edge:p.base,s*1.441,.447,z,.148,.493,.483,0,0,s*.252)
      b.box(steel,s*1.497,.591,z,.076,.067,.294)
    }
    b.box(p.accent,s*1.514,.402,.29,.031,.333,.434,0,0,s*.252)
    b.box(white,s*1.527,.402,.29,.032,.044,.436,0,0,s*.252)
    for(let j=0;j<4;j++) b.box(p.edge,s*(.934+.115*j),.423,-1.389+.227*j,.321,.445,.249,-.224,-s*.45,s*.2)
    b.cyl(p.trim,s*.548,.836,.33,.425,.105,'y',24)
    b.cyl(p.edge,s*.548,.901,.33,.393,.052,'y',24)
    b.box(p.trim,s*.548,.963,.33,.272,.066,.052)
    b.cyl(p.trim,s*1.038,.878,1.298,.088,.35)
    b.link(steel,[s*1.038,.963,1.298],[s*1.107,s===1?2.109:1.767,1.476],.023,6,.008)
    b.box(p.trim,s*.683,.806,-.56,.415,.338,.353)
    b.box(glass,s*.683,.881,-.742,.349,.139,.018,0,0,0,1)
  }
  b.cyl(p.trim,.546,1.017,.381,.247,.172)
  b.box(p.base,.546,1.185,.381,.47,.263,.369)
  b.box(glass,.546,1.197,.183,.386,.162,.04,0,0,0,1)
  b.flush()
  const pivot=node(turn,'Elevation',0,.417,-1.288)
  const barrel=node(pivot,'Impulse'), c=parts(barrel,mats)
  c.box(p.trim,0,0,-.209,.853,.515,.789)
  c.cyl(p.base,0,0,-.749,.254,.441,'z',12,.303)
  c.cyl(p.edge,0,0,-2.51,.089,3.379,'z',16,.163)
  c.cyl(p.trim,0,0,-2.219,.165,.874,'z')
  c.cyl(steel,0,0,-4.186,.118,.368,'z')
  c.cyl(seam,0,0,-4.379,.086,.026,'z')
  for(const z of [-1.104,-1.697,-2.608,-3.498,-4.002]) c.cyl(p.trim,0,0,z,z>-2.7?.171:.115,.061,'z')
  for(const z of [-3.81,-3.695]) c.cyl(white,0,0,z,.108,.065,'z')
  c.flush()
  const muzzle=node(barrel,'Flash',0,0,-4.427)
  let time=0
  return {root,muzzle,update(dt,{yaw=0,pitch=0,fire=0,speed=0,dead=false}={}) {
    time+=dt
    tint(dead)
    if(!dead && speed) roll(dt*speed)
    body.position.y = dead ? -.045 : .012*Math.min(1,Math.abs(speed))*Math.sin(time*12)
    body.rotation.x = dead ? .021 : -.016*fire
    turn.rotation.y=yaw
    pivot.rotation.x=dead ? -.122 : pitch
    barrel.position.z=fire*.274
  }}
}

// Rotor geometry and a translucent fan of tapered trails, so the blades remain
// readable between frames without temporal postprocessing.
function rotor(parent,mats,radius,count) {
  const rotor=node(parent,'Rotor')
  const blades=parts(rotor,mats), scale=radius/6.6, xyz=[], rgba=[]
  const v=(x,y,z,a)=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]
  for(let k=0; k<count; k++){
    const a = k*2*pi/count
    blades.link(alloy,v(.08,0,0,a),v(1.05,0,0,a),.086,8,.065)
    blades.link(steel,v(.27,-.21,0,a),v(.819,-.015,0,a),.041)
    const section = (start,end,c) => {
      const corners=([x,y,z,w])=> [
        v(x,y-.026,z-w,a),v(x,y-.012,z+w,a),v(x,y+.021,z+w,a),v(x,y+.026,z-w,a)
      ]
      blades.shell(c,[corners(start), corners(end)])
    }
    section([.867,0,0,.093],[1.251,.01,0,.185],steel)
    section([1.251,.01,0,.185],[5.96,.124,.031,.173],rubber)
    section([5.96,.124,.031,.173],[6.174,.135,.092,.16],white)
    section([6.174,.135,.092,.16],[6.6,.126,.261,.124],rubber)
    const point = (r,t)=>{
      xyz.push(...v(r,r*.019,.06,a+t*.877))
      rgba.push(.014,.019,.021,.197*(1-t)**2+.018)
    }
    for(let i=0;i<20;i++){
      const s=i/20, t=(i+1)/20
      point(.719,s); point(.719,t); point(6.59,t)
      point(.719,s); point(6.59,t); point(6.59,s)
    }
  }
  blades.cyl(steel,0,.036,0,.385,.219,'y',20)
  blades.cyl(rubber,0,.179,0,.314,.09,'y',16,.113)
  blades.flush()
  const bladeMesh=rotor.children[0]
  bladeMesh.castShadow=false
  const fan = new THREE.BufferGeometry()
  fan.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  fan.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4))
  const smoke = new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false})
  smoke.forceSinglePass=true
  rotor.add(new THREE.Mesh(fan,smoke))
  rotor.scale.setScalar(scale)
  return (amount, power) => {
    rotor.rotation.y = (rotor.rotation.y+amount)%(2*pi)
    smoke.opacity=power
  }
}

export function createHeli(team='blue') {
  const p=paint(team), mats=materials(), tint=damage(mats)
  const root=node(null,'Stormwing'), a=parts(root,mats)
  // Segmented cabin with raked windscreen and inset door panels.
  const rows = [
    [-3.737,.228,-.628,-.414,-.348],
    [-3.49,.589,-.837,-.193,-.103],
    [-3.088,.866,-.934,.052,.161],
    [-2.061,1.036,-1.012,.704,1.019],
    [-.873,1.117,-1.012,.751,1.064],
    [1.364,1.117,-.905,.751,1.064],
    [2.365,.835,-.613,.736,.987],
    [3.312,.534,-.181,.688,.878],
    [5.161,.316,.219,.748,.816],
    [7.682,.15,.611,.873,.932],
  ]
  const cabin = rows.map(([z,w,lo,hi,top])=>[
    [w,hi,z],[w*.774,top,z],[0,top+.046,z],[-w*.774,top,z],[-w,hi,z],
    [-w,lo+(hi-lo)*.256,z],[-w*.724,lo+.04,z],[0,lo,z],
    [w*.724,lo+.04,z],[w,lo+(hi-lo)*.256,z]
  ])
  a.shell(p.base,cabin)
  a.hull(p.trim,[[-3.641,.355,-.646,-.41],[-2.827,.784,-.961,-.626],[-1.811,.866,-1.039,-.832],[1.426,.796,-.927,-.659],[2.328,.628,-.646,-.46]])
  a.hull(p.trim,[[-1.394,.41,1.001,1.145],[-.509,.781,.943,1.413],[1.833,.894,.969,1.413],[2.921,.378,.752,1.033]])
  // Swept tail fin and stabilizer.
  a.hull(p.trim,[[6.984,.104,.659,.811],[7.566,.145,.361,1.879],[7.94,.127,.626,2.351],[8.497,.087,1.831,2.316]])
  a.box(p.edge,0,.887,6.701,3.238,.105,.609,-.071)
  a.box(p.trim,0,.888,6.581,3.259,.122,.228,-.086)
  a.box(0xff4828,0,2.357,8.058,.107,.073,.157,0,0,0,2)
  a.cyl(p.trim,0,1.434,.08,.432,.284)
  a.cyl(steel,0,1.674,.08,.123,.611)
  a.cyl(alloy,0,1.685,.08,.377,.103)
  a.cyl(rubber,0,1.771,.08,.319,.058)
  a.cyl(steel,0,1.874,.08,.236,.185)
  a.cyl(steel,-.185,1.805,7.954,.106,.449,'x')
  const blade=node(root,'Main rotor',0,2.043,.08)
  const tail=node(root,'Tail rotor',-.356,1.805,7.954)
  tail.rotation.z=pi/2
  const spin=rotor(blade,mats,6.6,5), anti=rotor(tail,mats,1.087,4)
  const windowPane=(verts,tint)=>{
    a.panel(tint,...verts,1)
    for(let j=0;j<verts.length;j++) a.link(rubber,verts[j],verts[(j+1)%verts.length],.037)
  }
  for(const s of both) {
    const x=s*1.128
    windowPane([[0,.259,-3.11],[s*.699,.211,-3.11],[s*.821,1.061,-2.087],[0,1.109,-2.087]],0x395465)
    windowPane([[s*.699,.211,-3.11],[s*.895,.093,-3.102],[s*1.076,.748,-2.071],[s*.821,1.061,-2.087]],0x375265)
    windowPane([[s*.901,.093,-3.091],[s*.9,-.213,-3.087],[s*1.067,-.181,-2.071],[s*1.076,.748,-2.071]],0x2c4959)
    windowPane([[s*1.069,-.181,-2.043],[s*1.132,-.121,-.981],[s*1.132,.746,-.981],[s*1.069,.746,-2.043]],0x314858)
    a.box(rubber,x,-.044,.174,.032,1.504,2.196)
    a.box(p.base,s*1.15,-.049,.179,.034,1.421,2.104)
    for(const z of [-.347,.659]) {
      a.box(seam,s*1.175,.342,z,.026,.717,.938)
      a.box(glass,s*1.188,.342,z,.026,.622,.865,0,0,0,1)
      a.box(steel,s*1.184,-.141,z-.324,.051,.046,.269)
    }
    a.box(p.trim,s*1.137,.777,.222,.102,.078,2.62)
    a.box(p.trim,s*1.131,-.689,.222,.126,.078,2.618)
    a.box(p.accent,s*1.177,-.408,.18,.038,.132,2.097)
    a.box(p.trim,s*1.193,-.389,.784,.032,.383,.723)
    a.code(team==='red'?'404':'827',s,1.211,-.389,.784,.253)
    a.box(p.edge,s*1.116,-.349,-1.283,.042,.063,.276)
    a.link(steel,[s*1.264,-.927,-.97],[s*1.264,-.893,1.315],.038)
    for(const z of [-.884,1.206]) a.link(p.trim,[s*.937,-.723,z],[s*1.263,-.924,z],.051)
    for(const z of [-1.941,-1.868]) a.box(p.trim,s*1.085,-.273,z,.068,.366,.031)
    a.link(steel,[s*.111,.296,-3.119],[s*.586,.695,-2.662],.016)
    a.link(rubber,[s*.248,.762,-2.592],[s*.693,.673,-2.701],.019)
    a.link(p.edge,[s*.81,1.045,-2.057],[s*.859,1.074,1.439],.045)
    a.link(p.trim,[s*.432,-.183,-3.42],[s*.439,-.287,-4.043],.023)
    // Engine nacelles, cooling fins and dark exhaust ports.
    a.cyl(p.trim,s*.846,1.023,.819,.427,2.712,'z',12,.506)
    a.cyl(p.edge,s*.846,1.023,-.597,.391,.238,'z',12,.427)
    a.cyl(seam,s*.846,1.023,-.722,.32,.044,'z')
    for(let j=-2;j<=2;j++) a.box(steel,s*.846,1.023+.101*j,-.751,.609-.041*j*j,.028,.025)
    a.cyl(steel,s*.846,1.023,2.314,.443,.497,'z',14,.333)
    a.cyl(seam,s*.846,1.023,2.58,.305,.044,'z')
    for(let j=0;j<9;j++) a.box(p.trim,s*1.282,1.029,.563+j*.12,.096,.454,.067,-.33)
    a.link(p.trim,[s*.766,-.623,-1.548],[s*1.372,-1.289,-1.393],.096)
    a.link(steel,[s*.703,-.469,-2.093],[s*1.372,-1.289,-1.393],.053)
    a.cyl(rubber,s*1.361,-1.281,-1.396,.307,.229,'x',20)
    a.cyl(steel,s*1.368,-1.281,-1.396,.18,.257,'x')
    a.cyl(p.edge,s*1.368,-1.281,-1.396,.098,.281,'x')
    // Lateral equipment fairings.
    a.box(p.trim,s*1.783,.096,1.444,1.683,.136,.763,0,-s*.196)
    a.box(p.edge,s*1.792,.144,1.276,1.617,.088,.307,0,-s*.196)
    a.cyl(p.trim,s*2.165,-.236,1.343,.281,2.188,'z',14)
    a.cyl(p.edge,s*2.165,-.236,.19,.223,.187,'z',14,.281)
    a.cyl(rubber,s*2.165,-.236,.074,.199,.069,'z',14)
    a.cyl(p.accent,s*2.165,-.236,.491,.287,.113,'z',14)
    a.box(s>0?0x39f4b2:0xff2828,s*2.62,.098,1.579,.135,.117,.247,0,0,0,2)
    a.box(p.accent,s*1.535,.887,6.701,.113,.123,.614,-.071)
    for(let j=0;j<2;j++) {
      const z=5.152+.309*j
      a.box(p.accent,s*(.327-.021*j),.536+.03*j,z,.032,.376,.178,.46,s*-.066)
    }
    a.box(p.accent,s*.121,2.089,8.043,.031,.134,.432,-.054)
    a.link(steel,[s*.124,.379,6.064],[s*.107,-.417,5.83],.045)
  }
  a.cyl(rubber,0,-.463,5.843,.209,.16,'x')
  a.cyl(p.trim,0,-.463,5.843,.108,.196,'x')
  a.link(steel,[0,-.813,1.131],[0,-1.29,1.333],.024)
  a.box(p.trim,0,-.956,1.319,.307,.133,.363)
  a.cyl(0xffe6bd,0,-.511,-3.758,.113,.058,'z',12,.116,2)
  a.flush()
  const chin=node(root,'Sensor',0,-.956,-2.92)
  const b=parts(chin,mats)
  b.add(new THREE.SphereGeometry(.333,16,9),p.trim)
  b.box(glass,.119,-.046,-.288,.129,.141,.069,0,0,0,1)
  b.cyl(steel,-.123,-.048,-.471,.072,.748,'z',12)
  b.cyl(rubber,-.123,-.048,-.83,.082,.149,'z',12)
  b.flush()
  const muzzle=node(chin,'Flash',-.123,-.048,-.945)
  let power=1
  return {root,muzzle,update(dt,{yaw=0,pitch=0,fire=0,speed=0,dead=false}={}) {
    tint(dead)
    power=dead ? Math.max(0,power-dt*.66) : 1
    spin(dt*(21.24+Math.min(22,Math.abs(speed))*.063)*power,power)
    anti(dt*61.6*power,power)
    chin.rotation.set(pitch,yaw,0,'YXZ')
    chin.position.z=-2.92+.092*fire
  }}
}
