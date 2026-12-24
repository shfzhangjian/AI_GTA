// A bridge occupies the near camera. The ship's actual bow, gun mount,
// catapult and air wing remain in the world, visible through the glazing.
import * as T from 'three'
import {assembly,finish,part,sides,lit,TAU} from './model-forge.js'
import {hardSurface,stencil} from './gun-finish.js'
import {fastener,knob,displayFrame,meter,dial} from './cockpits.js'
import {displays,powerSetting,updateInstruments} from './flight-instruments.js'

const dark=0x161e28,slate=0x2f4052,steel=0x4b6075,alloy=0x8098a9,black=0x0d121b
const gold=0xe4a23b,copper=0x916338,vermilion=0xc23920,white=0xdde8ee
const green=lit(0x65f6b7,.98),amber=lit(0xffb74f,.98),cyan=lit(0x5fdbff,.95)
const half=Math.PI/2
function glass(root,sub) {
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;
    void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      p=v.xy/-v.z;
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:`varying vec2 p;
    void main(){
      float fog=smoothstep(.3,1.3,length(p));
      float reflection=exp(-39.*abs(.75-abs(p.x-.47*p.y)));
      float line=exp(-154.*abs(.69-abs(p.x-.47*p.y)));
      vec3 tint=mix(vec3(.12,.32,.36),vec3(.54,.77,.91),fog);
      gl_FragColor=vec4(tint,.018+.065*fog+.066*reflection+.051*line);
      #include <colorspace_fragment>
    }`
  })
  const face=new T.Mesh(new T.PlaneGeometry(10,4.4),mat)
  face.name='glass';face.position.z=-2.92
  root.add(face)
}
function glazing(root,p,kind) {
  const m=part(root,'window'),carrier=kind==='carrier'
  for(const l of sides) {
    const x=l*(carrier?.901:kind==='landing'?.643:.812)
    m.at(x,.043,-1.039,-.113,0,-l*.146,()=>{
      m.box(black,0,0,0,.082,1.432,.124,.017,.009)
      m.box(steel,0,0,.023,.058,1.378,.14,.011,.006)
      m.box(slate,0,0,.085,.042,1.374,.035,.009,.003)
      for(let j=-2;j<=3;j++)fastener(m,0,j*.147,.104,.007)
      m.box(alloy,.027*l,0,.084,.007,1.265,.024)
      m.box(dark,0,.345,.109,.083,.172,.025,.007,.004)
      m.box(steel,0,.347,.126,.058,.139,.016,.005)
      m.box(l<0?amber:green,0,.378,.139,.031,.028,.011)
      m.box(black,0,.323,.142,.026,.043,.021,.004)
      m.box(gold,0,.324,.157,.014,.022,.024)
    })
    // Outer pillars and grab rails are positioned outside the main sight.
    m.at(1.393*l,.047,-1.24,0,0,-l*.106,()=>{
      m.box(dark,0,0,0,.124,1.629,.223,.027,.018)
      m.box(steel,0,0,.104,.077,1.531,.052,.016)
      m.rod(alloy,[0,-.247,.118],[0,-.247,.239],.018,8)
      m.rod(alloy,[0,.014,.118],[0,.014,.239],.018,8)
      m.rod(slate,[0,-.257,.241],[0,.023,.241],.022,9)
    })
    m.box(black,l*1.23,.681,-1.087,1.406,.183,.239,.022,.008)
    m.box(steel,l*1.23,.626,-1.086,1.406,.046,.254,.014)
  }
  m.box(slate,0,.719,-1.089,2.448,.186,.189,.029,.015)
  m.box(black,0,.663,-1.004,1.697,.064,.113,.016,.011)
  m.box(steel,0,.633,-1.011,1.641,.013,.112,.006)
  m.box(dark,0,.617,-1.039,.831,.101,.141,.018,.016)
  m.box(steel,0,.61,-.965,.801,.081,.048,.007,.006)
  m.box(black,0,.61,-.932,.776,.064,.022,.006)
  for(let j=-7;j<=7;j++){
    m.box(slate,j*.049,.61,-.919,.042,.052,.015,.003,.003)
    m.box(j===-5?amber:j%3?green:steel,j*.049,.623,-.911,.027,.008,.006)
    m.box(alloy,j*.049,.597,-.908,.011,.014,.009)
  }
}
function porthole(root) {
  const m=part(root,'window')
  // The central opening is machined through each layer of the pressure hull.
  m.at(0,.116,-1.118,half,0,0,()=>{
    const ring=(col,z,h,r,outer,ratio=.617)=>{
      const profile=[[z,outer],[z+h,outer],[z+h,r+.015],[z+h-.012,r],[z,r],[z,outer]]
      m.lathe(col,0,0,profile.map(([u,v])=>[u,v,v*ratio]),64,false)
    }
    ring(black,-.16,.066,.988,3.34)
    ring(steel,-.108,.079,.968,1.447)
    ring(dark,-.044,.08,.956,1.246)
    ring(copper,.012,.036,.954,.984)
    ring(slate,.033,.033,.974,1.095)
  })
  for(let j=0;j<44;j++) {
    const t=TAU*j/44
    fastener(m,1.019*Math.cos(t),.116+.631*Math.sin(t),-1.049,.019)
    m.at(1.158*Math.cos(t),.116+.714*Math.sin(t),-1.085,0,0,t,()=>{
      m.box(j%11?alloy:amber,0,0,0,.074,.011,.028)
    })
  }
  for(const l of sides) {
    m.at(l*1.148,.038,-1.071,0,0,0,()=>{
      m.box(steel,0,0,0,.179,.481,.156,.036,.023)
      m.box(dark,0,0,.091,.125,.317,.059,.017,.008)
      for(let j=-3;j<=3;j++)m.box(j===2?amber:cyan,0,.034*j,.124,.061,.013,.008)
      for(const j of sides)fastener(m,0,j*.189,.079,.024)
    })
  }
}
function helm(root,p) {
  const wheel=part(root,'wheel',0,-.557,-.556)
  const r=.193
  for(let j=0;j<32;j++){
    const point=i=>[r*Math.sin(TAU*i/32),r*Math.cos(TAU*i/32),0]
    wheel.rod(j===0||j===31?gold:j%8===2?steel:black,point(j),point(j+1),.023,9)
    if(j%4===0)wheel.rod(slate,[0,0,-.044],point(j),.014,6)
  }
  wheel.rod(steel,[0,0,-.134],[0,0,.024],.062,14)
  wheel.rod(dark,[0,0,.018],[0,0,.041],.054,14)
  for(const l of sides) {
    const throttle=part(root,l<0?'port':'starboard',l*.541,-.519,-.596)
    for(const j of sides) {
      throttle.rod(steel,[j*.023,0,0],[j*.023,.248,0],.012,9)
      throttle.rod(alloy,[j*.023,.126,0],[j*.023,.194,0],.016,10)
    }
    throttle.rod(black,[-.077,.256,0],[.077,.256,0],.036,14)
    throttle.rod(l<0?vermilion:slate,[-.061,.256,0],[.061,.256,0],.038,14)
    for(const j of sides)throttle.rod(alloy,[j*.062,.256,0],[j*.068,.256,0],.039,14)
    throttle.box(l<0?white:p.lamp,0,.258,.037,.061,.011,.003)
  }
}
function station(root,p,kind) {
  const m=part(root,'station')
  const frames=[]
  m.box(black,0,-.627,-1.144,4.144,.535,.371,.061,.046)
  m.box(slate,0,-.345,-1.277,3.941,.102,.331,.042,.018)
  m.box(steel,0,-.292,-1.107,3.913,.038,.327,.012,.009)
  m.box(black,0,-.275,-1.121,3.914,.031,.331,.012,.007)
  for(let i=-1;i<=1;i++){
    const center=i===0
    const layout={x:i*.375,y:center?-.414:-.427,z:center?-.902:-.867,
      tilt:-.363,turn:-i*.223,size:center?.157:.215}
    displayFrame(m,layout,i)
    frames.push(layout)
    if(!center){
      m.at(i*.641,-.43,-.812,-.314,-i*.269,0,()=>{
        m.box(slate,0,0,0,.217,.317,.137,.023,.011)
        m.box(dark,0,.053,.063,.196,.159,.061,.019,.006)
        for(let j=-2;j<=2;j++){
          m.box(steel,j*.033,.079,.095,.026,.051,.017,.005)
          m.box(j<1?green:amber,j*.033,.084,.106,.014,.014,.007)
          m.box(j===2?vermilion:black,j*.033,.03,.093,.024,.034,.049,.003)
        }
        for(const l of sides)knob(m,l*.05,-.047,.068,.029)
      })
      m.at(i*.869,-.423,-.792,-.282,-i*.271,0,()=>{
        m.box(slate,0,0,0,.214,.399,.173,.022,.013)
        for(let j=0;j<7;j++)m.box(j===0?p.lamp:alloy,0,.111-j*.027,.089,.137,.01,.009)
      })
      m.box(slate,i*.181,-.396,-.846,.117,.237,.134,.024,.013)
      meter(m,i*.176,-.349,-.761,.048)
      dial(root,i*.176,-.349,-.761,i<0?'rudder':'power',.048)
    }
  }
  // Hooded lamps, number plaque, engine order indicators and dual throttles.
  m.box(steel,0,-.282,-.937,.598,.059,.116,.032,.009)
  m.box(dark,0,-.284,-.878,.49,.053,.026,.009,.005)
  m.box(black,0,-.283,-.861,.244,.041,.019,.006)
  for(const l of sides){
    for(let j=0;j<3;j++)m.box(j===2?amber:green,l*(.151+j*.029),-.282,-.86,.019,.012,.014)
    fastener(m,l*.229,-.28,-.861,.007)
    m.box(dark,l*.399,-.257,-.91,.251,.041,.166,.017,.008)
    m.box(steel,l*.399,-.244,-.92,.181,.027,.094,.019,.006)
    for(let j=-2;j<=2;j++)m.box(j===0?p.lamp:alloy,l*.399+j*.029,-.241,-.866,.019,.009,.012)
  }
  return frames
}
export function createBridge(kind,p) {
  const root=assembly()
  root.name=kind;root.userData.bridge=true
  const sub=kind==='submarine'
  if(sub)porthole(root)
  else glazing(root,p,kind)
  const frames=station(root,p,kind)
  helm(root,p)
  finish(root,true);hardSurface(root)
  displays(root,frames);glass(root,sub)
  const serial={boat:'PT   11',carrier:'CV   82',destroyer:'DD   47',submarine:'SS   09',landing:'LS   12'}
  stencil(root,serial[kind],0,-.283,-.85,.109,.031)
  const marker=new T.Object3D()
  marker.name='muzzle';marker.position.set(0,-.28,-1.51)
  root.add(marker)
  return root
}
export function animateBridge(root,t,moving,recoil,ads,aspect,e={},state){
  const throttle=powerSetting(root.name,e,state)
  const steering=Math.sin((e.aim||0)-(e.yaw||0))
  root.position.set(0,-ads*.103+Math.sin(t*1.03)*.001,.006*recoil)
  root.rotation.x=.005*recoil
  for(const n of root.children){
    switch(n.name){
      case 'window': n.scale.x=T.MathUtils.clamp(aspect/1.666,.556,1.62);break
      case 'power': n.rotation.z=2.346-4.732*throttle;break
      case 'rudder': n.rotation.z=steering*1.84;break
      case 'port':case 'starboard':n.rotation.x=.16-throttle*.389+(n.name==='port'?1:-1)*steering*.038;break
      case 'wheel':n.rotation.z=.472*steering;break
    }
  }
  updateInstruments(root,t,e,state)
}
