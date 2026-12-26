import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {makeFitting} from './fittings.js'

const TAU=2*Math.PI
const steel=0xb3c7d0,silver=0xeaf1eb,iron=0x687984,black=0x332c36
const brass=0xeaa33b,copper=0xd16624,lightCu=0xf59542
const cream=0xfff3d3,navy=0x315064,teal=0x299d99,mint=0x5ad9bf
const red=0xff594c,green=0x51c577,yellow=0xffbf39,pink=0xffa498
const metal=new Set([steel,silver,iron,brass,copper,lightCu])
const materials=new Map(),geometries=new Map(),models=new Map()
function material(color){
  if(!materials.has(color)){
    const shine=metal.has(color)
    const mat=new T.MeshStandardMaterial({color,metalness:shine?.47:.045,roughness:shine?.33:.61})
    materials.set(color,mat)
  }
  return materials.get(color)
}
function geometry(key,make){
  if(!geometries.has(key))geometries.set(key,make())
  return geometries.get(key)
}
function node(g,name,x=0,y=0,z=0){
  const a=new T.Group();a.name=name;a.position.set(x,y,z);g.add(a);return a
}
function mesh(g,geo,color,x=0,y=0,z=0){
  const a=new T.Mesh(geo,material(color))
  a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;a.userData.fitting=true;g.add(a);return a
}
function box(g,c,x,y,z,w,h,d,r=.009){
  const key=['box',w,h,d,r].join('/')
  return mesh(g,geometry(key,()=>r?new RoundedBoxGeometry(w,h,d,r>.021?2:1,r):new T.BoxGeometry(w,h,d)),c,x,y,z)
}
// Cylinders are centred on the local Z axis, with explicit back and front faces.
function disc(g,c,x,y,z0,z1,r,front=r,n=32){
  const shape=geometry(['lathe',r,front,n].join('/'),()=>new T.CylinderGeometry(front,r,1,n).rotateX(Math.PI/2))
  const item=mesh(g,shape,c,x,y,(z0+z1)/2);item.scale.z=z1-z0
  return item
}
function ring(g,c,x,y,z,r,t){
  return mesh(g,geometry('ring'+r+'/'+t,()=>new T.TorusGeometry(r,t,7,40)),c,x,y,z)
}
function ball(g,c,x,y,z,rx,ry=rx,rz=rx){
  const b=mesh(g,geometry('ball',()=>new T.SphereGeometry(1,18,12)),c,x,y,z)
  b.scale.set(rx,ry,rz);return b
}
function extrusion(key,shape,depth){
  return geometry('slab'+key,()=>new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:9}))
}
function helix(g,c,r,h,t,turns){
  const key=['twist',r,h,t,turns].join('/')
  const tube=geometry(key,()=>{
    const n=Math.ceil(turns*15),p=[]
    for(let i=0;i<=n;i++){
      const a=i*TAU*turns/n
      p.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),h*i/n))
    }
    return new T.TubeGeometry(new T.CatmullRomCurve3(p),n,t,6,false)
  })
  return mesh(g,tube,c)
}
function cross(g,x,y,z,w,c,positive=true){
  box(g,c,x,y,z,w,w*.218,w*.093,0)
  if(positive)box(g,c,x,y,z+.0001,w*.218,w,w*.093,0)
}
function rivet(g,x,y,z,r,c=steel){
  disc(g,iron,x,y,z,z+.009,r)
  disc(g,c,x,y,z+.009,z+.021,r*.93,r*.79)
  cross(g,x,y,z+.021,r,black)
}
function terminal(g,x,y,z,r,c){
  disc(g,c,x,y,.027,z-.026,r)
  disc(g,brass,x,y,z-.026,z,r*.76)
  box(g,darkSlot,x,y,z,.92*r,.18*r,.002,0).rotation.z=-.37
}
const darkSlot=0x633519
function motor(g){
  box(g,steel,0,0,.023,.95,.454,.046,.021)
  box(g,navy,0,0,.034,.709,.59,.067,.032)
  // The left tabs carry fasteners. The right tabs receive the two leads.
  for(const s of [-1,1]){
    box(g,silver,-.359,s*.145,.044,.187,.135,.037,.018)
    rivet(g,-.399,s*.145,.062,.038)
    box(g,brass,.352,s*.145,.065,.145,.05,.035)
    terminal(g,.412,s*.145,.133,.055,s===1?red:black)
    cross(g,.407,s*.045,.048,.048,s===1?red:black,s===1)
    box(g,steel,s*.291,0,.118,.072,.114,.181,.027)
    rivet(g,s*.289,0,.211,.035)
  }
  const rotor=node(g,'rotor')
  disc(g,iron,0,0,.058,.087,.28)
  disc(g,black,0,0,.086,.207,.238)
  disc(g,steel,0,0,.084,.187,.172)
  // Six exposed radial windings under an open annular end bell.
  for(let i=0;i<6;i++){
    const pocket=node(g,'winding')
    pocket.rotation.z=(i+.5)*TAU/6
    box(pocket,iron,.195,0,.216,.12,.06,.045,.018)
    const core=node(pocket,'spool',.178,0,.218)
    core.rotation.y=Math.PI/2
    disc(core,copper,0,0,-.011,.065,.049)
    helix(core,lightCu,.05,.068,.0065,5.45)
    const post=node(g,'post');post.rotation.z=i*TAU/6
    box(post,steel,.239,0,.169,.063,.055,.159,.013)
    disc(post,iron,.245,0,.236,.263,.016)
  }
  ring(g,silver,0,0,.235,.256,.014)
  ring(g,brass,0,0,.098,.266,.009)
  disc(g,steel,0,0,.198,.247,.156)
  disc(g,teal,0,0,.246,.283,.144,.126)
  disc(g,iron,0,0,.282,.302,.086)
  ring(g,brass,0,0,.293,.071,.009)
  disc(rotor,silver,0,0,.302,.4,.039,.039,16)
  box(rotor,darkSlot,0,0,.399,.061,.012,.002,0).rotation.z=.4
  // A painted mark on the spindle is visible even with the pinion removed.
  box(rotor,red,.021,.017,.399,.013,.006,.002,0)
}

function battery(g){
  box(g,navy,0,0,.043,1.04,.63,.086,.04)
  for(const s of [-1,1]){
    box(g,navy,0,s*.294,.127,1.029,.042,.238,.02)
    box(g,iron,0,s*.296,.249,.973,.02,.016)
    box(g,navy,-.492,s*.14,.143,.055,.292,.264,.024)
    box(g,navy,.408,s*.142,.134,.035,.28,.249,.016)
    terminal(g,.467,s*.143,.164,.046,s===1?red:black)
    box(g,brass,.409,s*.143,.125,.123,.047,.041)
    // Alternate cell polarity. The spring compresses against the flat end.
    const cell=node(g,'cell',-.033,s*.143,.201)
    cell.rotation.y=s*Math.PI/2
    disc(cell,iron,0,0,-.365,.364,.124)
    disc(cell,s===1?teal:yellow,0,0,-.347,.217,.128)
    disc(cell,s===1?mint:cream,0,0,.207,.237,.129)
    disc(cell,s===1?red:teal,0,0,.236,.351,.128)
    disc(cell,brass,0,0,.363,.397,.067)
    const spring=node(cell,'spring',0,0,-.429)
    helix(spring,steel,.086,.066,.008,3)
    const print=node(g,'print',-.033,s*.143,.33)
    cross(print,s*.286,0,0,.079,cream)
    cross(print,-s*.281,0,0,.072,s===1?cream:navy,false)
    const bolt=new T.Shape([[-.035,.077],[.01,.077],[-.009,.015],[.045,.015],[-.029,-.077],[-.009,-.018],[-.057,-.018]].map(([x,y])=>new T.Vector2(x,y)))
    mesh(print,extrusion('bolt',bolt,.004),s===1?cream:navy)
    for(let j=0;j<3;j++)box(print,s===1?cream:navy,.079+j*.023,0,0,.011,.054-.013*j,.003,0)
  }
  box(g,iron,-.448,0,.195,.027,.415,.128)
  box(g,navy,.004,0,.111,1.003,.024,.111)
}
function toggle(g,on){
  box(g,navy,0,0,.025,.57,.331,.05,.023)
  for(const s of [-1,1])terminal(g,.242*s,0,.102,.038,iron)
  box(g,cream,0,0,.085,.415,.42,.149,.049)
  box(g,black,0,0,.149,.369,.28,.073,.035)
  for(const s of [-1,1]){
    const plate=box(g,s===1?green:red,s*.081,0,.192,.161,.229,.047,.022)
    if(on===(s===1))plate.material=material(s===1?0x218859:0xa93735)
  }
  ring(g,cream,-.093,0,.218,.035,.008)
  box(g,cream,.092,0,.219,.016,.072,.008,.004)
  const thumb=node(g,'slider',on?.081:-.081)
  box(thumb,cream,0,0,.241,.144,.214,.062,.029)
  for(let j=-1;j<2;j++)box(thumb,brass,j*.03,0,.274,.012,.102,.012,.006)
  ball(g,on?green:red,.108,.16,.153,.022,.022,.018)
  ball(g,cream,.102,.166,.169,.006)
}
function gear(g){
  // Use only the moving plate. The motor supplies its own shaft and washers.
  const rotor=makeFitting(0).getObjectByName('rotor')
  for(const part of rotor.children)part.position.z-=.043
  g.add(rotor)
}
function reusable(key,make){
  if(!models.has(key)){
    const g=new T.Group();g.name=key;make(g)
    g.traverse(o=>{if(o.isMesh||o.isLine)o.userData.fitting=true})
    models.set(key,g)
  }
  return models.get(key).clone(true)
}
export function powerProp(kind,on=false){
  return reusable(kind+(kind==='switch'&&on?'-on':''),g=>({motor,battery,switch:toggle,gear})[kind](g,on))
}

export function shaftProp(length){
  if(!Number.isFinite(length)||length<=0)throw new RangeError('轴长必须为正数')
  const g=new T.Group();g.name='axle'
  const half=length*.5,capScale=Math.min(1,half/.099)
  disc(g,steel,0,0,-half+.081*capScale,half-.081*capScale,.065)
  for(let k of [-1,1]){
    const cap=reusable('axle-cap',p=>{
      disc(p,iron,0,0,-.096,-.077,.134)
      disc(p,silver,0,0,-.077,-.061,.13)
      disc(p,brass,0,0,-.061,-.017,.101,.101,8)
      disc(p,brass,0,0,-.017,-.006,.101,.088,8)
      cross(p,0,0,-.005494,.116,black)
    })
    cap.position.z=k*half;cap.rotation.y=k<0?Math.PI:0
    cap.scale.z=capScale
    g.add(cap)
  }
  return g
}
export function drillProp(){
  return reusable('punch',root=>{
    const g=node(root,'drill')
    g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.60,.564,.568).normalize())
    disc(g,steel,0,0,0,.154,0,.079,24)
    disc(g,iron,0,0,.151,.626,.069)
    for(let i=0;i<2;i++){
      const spiral=node(g,'flute',0,0,.155)
      spiral.rotation.z=i*Math.PI
      helix(spiral,silver,.068,.428,.012,1.17)
    }
    disc(g,brass,0,0,.58,.756,.099,.212,12)
    disc(g,navy,0,0,.755,.951,.211,.222)
    for(let i=0;i<15;i++){
      const a=i*TAU/15
      disc(g,steel,.214*Math.cos(a),.214*Math.sin(a),.774,.939,.012,.012,8)
    }
    disc(g,cream,0,0,.947,1.058,.232,.278)
    disc(g,teal,0,0,1.056,1.989,.275,.294)
    for(const z of [1.072,1.133,1.745,1.812,1.879])ring(g,mint,0,0,z,.286,.016)
    disc(g,red,0,0,1.967,2.109,.313,.266)
    ball(g,red,0,0,2.10,.266,.266,.111)
    const face=node(g,'face',0,0,1.422)
    face.rotation.z=-.816
    for(let s of [-1,1]){
      ball(face,black,s*.10,-.267,.024,.034,.021,.047)
      ball(face,cream,s*.10-.008,-.287,.037,.010)
      ball(face,pink,s*.167,-.235,-.043,.041,.016,.022)
    }
    const smile=mesh(face,geometry('smile',()=>new T.TorusGeometry(.048,.009,6,20,Math.PI)),black,0,-.284,-.023)
    smile.rotation.x=-Math.PI/2
    box(face,brass,0,.309,1.6-1.422,.204,.127,.22,.05)
  })
}
