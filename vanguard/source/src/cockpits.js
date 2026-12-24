import * as T from 'three'
import { assembly, finish, lit, part, sides, TAU } from './model-forge.js'
import { hardSurface, stencil } from './gun-finish.js'
import { displays, updateInstruments, powerSetting } from './flight-instruments.js'

const half=Math.PI/2
const black=0x0e1217,rubber=0x171c22,graphite=0x202935,slate=0x303c4a
const steel=0x495769,alloy=0x778b9b,bright=0xb1c3cb
const ochre=0xf1a72d,vermillion=0xc1381e,leather=0x332e2d
const red=lit(0xff4f39,1.12),aqua=lit(0x4edbea,1.03),amber=lit(0xffa64a,1.03),green=lit(0x68efad,1.07)
function fastener(m,x,y,z,r=.007){
  m.rod(black,[x,y,z-.003],[x,y,z+.001],r,8)
  m.rod(alloy,[x,y,z],[x,y,z+.002],r*.737,7)
  m.rod(rubber,[x,y,z+.002],[x,y,z+.0026],r*.441,6)
}
function tubing(m,col,vertices,radius,sides=9){
  for(let j=1;j<vertices.length;j++)m.rod(col,vertices[j-1],vertices[j],radius,sides)
}
function knob(m,x,y,z,r=.021){
  m.rod(black,[x,y,z],[x,y,z+.017],r,12)
  m.rod(steel,[x,y,z+.013],[x,y,z+.025],r*.94,12)
  m.rod(graphite,[x,y,z+.024],[x,y,z+.032],r*.86,12)
  m.at(x,y,z+.033,0,0,.571,()=>m.box(bright,0,r*.457,0,.003,r*.66,.002))
}
export {fastener,knob,displayFrame,meter,dial}
function visor(root,p,kind) {
  // The three windscreens use different pressure frames. The arch and the
  // instrument coaming are separate, so wide displays keep their sight line.
  const m=part(root,'arch'),heli=kind==='heli',bomber=kind==='bomber'
  let path
  if(heli) path=[[.765,-.315,-.824],[.938,.251,-1.036],[.844,.515,-1.068],[.679,.603,-1.007],[0,.619,-1.027]]
  else if(bomber) path=[[.768,-.295,-.774],[.823,.273,-.989],[.588,.526,-1.011],[.436,.608,-1.018],[0,.643,-1.028]]
  else path=[[.774,-.292,-.792],[.986,-.062,-.963],[.986,.212,-1.014],[.856,.427,-1.039],[.631,.558,-1.041],[.352,.636,-1.044],[0,.67,-1.045]]
  for (const l of sides){
    const pts=(factor,off)=>path.map(([x,y,z])=>[x*factor*l,y*factor,z+off])
    const full=pts(1,0)
    const r=heli?.037:bomber?.035:.031
    tubing(m,black,pts(.982,-.015),r*1.19,11)
    tubing(m,slate,full,r,12)
    tubing(m,steel,pts(1,.022),r*.537,10)
    tubing(m,rubber,pts(1.024,.014),r*.674,10)
    tubing(m,alloy,pts(.948,.008),.006,8)
    for(let i=1;i<path.length;i++){
      const [x,y,z]=full[i],[a,b,c]=full[i-1]
      const length=Math.hypot(x-a,y-b)
      const angle=Math.atan2(y-b,x-a)
      const n=Math.ceil(length/.127)
      for(let j=0;j<n;j++) {
        const t=(j+.5)/n
        m.at(a+(x-a)*t,b+(y-b)*t,c+(z-c)*t+r*.965,0,0,angle,()=>{
          fastener(m,0,0,.005,.0075)
          if(i===2&&j===0)m.box(p.a,0,0,-.017,.074,.053,.014,.004)
        })
      }
    }
    // Locking levers and hinge assemblies inside the windshield posts.
    const [x,y,z]=path[1]
    const w=x*l
    m.at(w,y,z+.041,0,0,heli?-l*.217:bomber?-.07*l:.19*l,()=>{
      m.box(graphite,0,0,0,.095,.267,.052,.014,.009)
      m.box(rubber,0,0,.021,.073,.224,.027,.007,.004)
      m.box(steel,0,0,.04,.048,.169,.033,.01,.007)
      for(const j of sides)fastener(m,0,j*.087,.048,.012)
      tubing(m,black,[[0,-.061,.027],[-l*.026,-.044,.069],[-l*.026,.044,.069],[0,.061,.027]],.014)
      m.box(ochre,-l*.025,.005,.07,.026,.077,.024,.005,.005)
      for(let j=-2;j<=2;j++)m.box(graphite,-l*.025,.014*j,.082,.023,.004,.009)
    })
    const wall=heli?.752:bomber?.681:.828
    const beam=[[l*.912,-.266,-.894],[l*1.217,-.162,-.84],[l*1.45,-.016,-.701]]
    tubing(m,graphite,beam,.056)
    tubing(m,alloy,beam.map(([x,y,z])=>[x,y+.05,z]),.011)
    m.at(l*wall,-.221,-.736,-.02,-l*.332,l*.46,()=>{
      m.box(black,0,.019,0,.503,.069,.292,.037,.018)
      m.box(slate,0,.034,.118,.49,.072,.122,.021,.011)
      m.box(steel,0,.058,.121,.442,.047,.065,.023,.007)
      for(let i=-2;i<=2;i++)fastener(m,i*.077,.052,.161,.009)
      m.box(p.b,0,.024,.176,.322,.039,.027,.008,.005)
      m.box(p.a,0,.032,.192,.229,.018,.006)
    })
    if(heli||bomber){
      const k=heli?.437:.573
      const upper=[[l*k,.564,-1.019],[l*(k+.081),.352,-1.031],[l*(k+.193),-.293,-1.036]]
      tubing(m,graphite,upper,.018)
      tubing(m,steel,upper.map(([x,y,z])=>[x-.016*l,y,z]),.005,7)
      for(let j=0;j<4;j++) fastener(m,l*(k+.081+.031*j),.337-.163*j,-1.008,.007)
    }
  }
  if(heli||bomber){
    const y=heli?.591:.62
    m.box(black,0,y,-.999,.733,.109,.085,.031,.018)
    m.box(steel,0,y,-.969,.704,.098,.044,.016,.009)
    m.box(rubber,0,y,-.942,.663,.066,.032,.009,.006)
    for(let j=-5;j<=5;j++) {
      m.box(graphite,j*.056,y,-.921,.046,.047,.021,.004,.004)
      m.box(j===-3?amber:j%3?green:steel,j*.056,y+.01,-.909,.029,.008,.006)
      m.box(alloy,j*.056,y-.01,-.906,.006,.017,.01)
    }
  } else {
    m.box(graphite,0,.675,-1.006,.434,.086,.105,.026,.012)
    m.box(steel,0,.663,-.961,.344,.079,.057,.013,.009)
    m.box(black,0,.658,-.933,.291,.057,.013,.009,.003)
    m.box(p.a,0,.654,-.925,.127,.025,.012)
    for(const l of sides)fastener(m,l*.124,.66,-.923,.009)
  }
}
function displayFrame(m,{x,y,z,tilt,turn,size},index) {
  m.at(x,y,z,tilt,turn,0,()=>{
    const w=size+.072,b=size*.5
    m.box(black,0,0,-.075,w+.008,w+.011,.188,.018,.009)
    m.box(steel,0,0,.008,w,w,.043,.018,.009)
    m.box(graphite,0,0,.025,w-.014,w-.01,.022,.012,.005)
    m.box(black,0,0,.031,size+.016,size+.016,.005,.002)
    for(const l of sides){
      for(const j of sides)fastener(m,l*(b+.019),j*(b+.02),.036,.006)
      for(let i=-2;i<=2;i++){
        const x=i*size*.192
        m.box(steel,x,l*(b+.02),.038,.029,.015,.014,.002)
        m.box(i===index&&l>0?aqua:alloy,x,l*(b+.02),.045,.013,.003,.002)
        if(Math.abs(i)<2)m.box(slate,l*(b+.02),x,.04,.014,.026,.019,.002)
      }
    }
  })
}
function dial(m,x,y,z,name,r){
  const needle=part(m,name,x,y,z+.019)
  needle.box(amber,0,r*.314,0,r*.085,r*1.15,.003)
  needle.rod(steel,[0,0,0],[0,0,.006],r*.177,10)
}
function meter(m,x,y,z,r){
  m.rod(black,[x,y,z-.048],[x,y,z],r*1.095,24)
  m.rod(steel,[x,y,z],[x,y,z+.009],r,24)
  m.rod(black,[x,y,z+.009],[x,y,z+.013],r*.899,24)
  for(let i=-12;i<=12;i++)m.at(x,y,z+.015,0,0,i*.211,()=>{
    m.box(i>9?red:i%3?alloy:bright,0,r*.722,0,r*.052,r*(i%3?.14:.262),.002)
  })
}
function fascia(root,p,kind){
  const m=part(root,'console')
  const heli=kind==='heli',bomber=kind==='bomber'
  const frames=[]
  // Coaming, screen bezels, rubber seams and a laminated sight combiner.
  m.box(black,0,-.615,-1.082,3.94,.553,.326,.084,.061)
  m.box(graphite,0,-.515,-1.041,1.73,.431,.296,.107,.041)
  m.box(slate,0,-.298,-1.143,.966,.077,.211,.045,.019)
  m.box(black,0,-.255,-1.014,.896,.067,.171,.036,.016)
  m.box(steel,0,-.238,-.965,.854,.037,.183,.023,.007)
  m.box(rubber,0,-.227,-.931,.827,.038,.179,.026,.009)
  m.box(black,0,-.231,-.934,.389,.051,.103,.013,.008)
  m.box(slate,0,-.215,-.941,.341,.029,.117,.015,.005)
  m.box(graphite,0,-.196,-.941,.279,.015,.089,.008,.003)
  m.box(p.lamp,0,-.189,-.927,.196,.004,.035)
  m.box(rubber,0,-.227,-.837,.399,.039,.059,.015,.009)
  for(let j=-4;j<=4;j++)m.box(j===0?p.lamp:steel,j*.029,-.226,-.806,.017,.009,.006)
  for(let i=-1;i<=1;i++) {
    const outer=i!==0
    const layout={x:i*.294,y:outer?(heli?-.413:-.403):-.397,z:outer?-.808:-.832,
      tilt:outer?-.328:-.286,turn:-i*(bomber?.15:.211),size:outer?.203:.202}
    frames.push(layout);displayFrame(m,layout,i)
  }
  for(const l of sides) {
    const x=l*.466
    m.at(l*.507,-.397,-.754,-.28,-l*.26,0,()=>{
      m.box(slate,0,-.073,-.021,.173,.422,.123,.016,.012)
      m.box(rubber,0,-.056,.039,.149,.329,.036,.011,.007)
      for(let j=0;j<4;j++)m.box(steel,l*.056,-.035*j-.074,.064,.017,.016,.017,.002)
      if(heli)knob(m,.012,-.119,.056,.027)
    })
    m.box(slate,x,-.289,-.816,.159,.177,.164,.018,.017)
    meter(m,x,-.263,-.725,.057)
    dial(root,x,-.263,-.725,l<0?'climb':'speed',.057)
    m.at(l*.638,-.382,-.767,-.236,-l*.521,0,()=>{
      m.box(black,0,0,0,.116,.236,.124,.022,.012)
      m.box(steel,0,.018,.065,.096,.159,.025,.007,.004)
      m.box(graphite,0,.034,.076,.081,.106,.02,.007)
      for(let j=-2;j<=2;j++)m.box((l<0?j>0:j<-1)?amber:green,0,.031+j*.018,.088,.061,.01,.009)
      knob(m,0,-.057,.076)
    })
    // Hinges along the combiner and its pilot-facing warning lights.
    m.at(l*.182,-.221,-.972,0,0,0,()=>{
      m.box(graphite,0,0,0,.043,.091,.111,.007,.005)
      m.box(steel,0,.032,.019,.054,.084,.068,.008,.006)
      fastener(m,0,.048,.055,.013)
      m.box(black,0,.071,.011,.041,.039,.029,.005)
    })
    m.box(slate,l*.282,-.231,-.83,.162,.054,.108,.011,.005)
    m.box(black,l*.282,-.231,-.772,.132,.034,.024,.01,.004)
    for(let j=-1;j<=1;j++)m.box(j===0?l>0?green:amber:steel,l*.282+j*.036,-.231,-.758,.029,.014,.005)
    m.box(steel,l*.282,-.201,-.808,.142,.034,.071,.009,.004)
    m.box(graphite,l*.282,-.201,-.773,.119,.027,.011,.003)
    for(const j of sides)fastener(m,l*.282+j*.051,-.201,-.766,.005)
    m.box(black,l*.684,-.444,-.625,.194,.404,.255,.034,.018)
  }
  return frames
}
function glove(m,l,p) {
  // Hand wraps the stick. The palm and cuff are built along the forearm
  // axis, then the thumb and four curled fingers follow separate paths.
  const pt=t=>[l*(.035+.255*t),.201-.154*t,.048+.227*t]
  const cuff=(c,t,u,r,r1)=>m.rod(c,pt(t),pt(u),r,12,r1)
  cuff(leather,0,.39,.059,.068)
  cuff(rubber,.317,.421,.079,.082)
  cuff(steel,.39,.457,.081,.084)
  cuff(slate,.441,.735,.083,.096)
  cuff(p.a,.532,.614,.091,.094)
  cuff(graphite,.72,1.35,.104,.127)
  m.at(l*.077,.195,.078,.19,l*.067,l*.219,()=>{
    m.box(graphite,0,0,0,.105,.119,.061,.02,.012)
    for(let j=-1;j<=1;j++)m.box(slate,0,j*.028,.029,.086,.022,.018,.006,.004)
    m.box(p.b,0,.033,.037,.053,.016,.009,.004)
  })
  m.box(leather,l*.039,.207,.025,.093,.153,.107,.037,.022)
  for(let i=0;i<4;i++){
    const y=.26-i*.034,dy=i===0?.016:0
    m.rod(leather,[l*.046,y,.038],[-l*.022,y,.039],.024,9,.019)
    m.rod(rubber,[-l*.02,y,.04],[-l*.054,y+dy,.011],.019,8,.021)
    m.rod(leather,[-l*.054,y+dy,.013],[-l*.046,y+dy,-.033],.021,9,.016)
    m.box(i===0?steel:slate,-l*.014,y,.061,.054,.027,.016,.007,.006)
  }
  m.rod(leather,[l*.051,.241,.054],[l*.03,.295,.055],.031,11,.025)
  m.rod(rubber,[l*.033,.288,.056],[-l*.006,.322,.046],.025,10,.021)
  m.rod(slate,[l*.042,.291,.072],[l*.011,.317,.066],.017,9,.016)
}
function controls(root,p,kind) {
  for (const l of sides) {
    const throttle=l<0&&kind!=='bomber'
    const x=kind==='bomber'?.395:kind==='heli'?.434:.455
    const m=part(root,l<0?'collective':'stick',x*l,throttle?-.592:-.577,-.552)
    m.rod(graphite,[0,0,0],[0,.267,0],.037,12,.031)
    m.rod(steel,[0,.106,0],[0,.15,0],.044,12)
    m.rod(rubber,[0,.142,0],[0,.293,0],.039,12)
    m.box(black,0,.294,0,.106,.112,.078,.018,.017)
    m.box(slate,0,.306,.004,.093,.082,.086,.016,.012)
    if(throttle){
      m.box(graphite,0,.291,0,.169,.088,.102,.015,.018)
      m.box(steel,0,.322,.011,.161,.047,.093,.012,.009)
      for(let j=-3;j<=3;j++)m.box(j===-2?amber:rubber,j*.021,.342,.016,.012,.015,.068,.003)
    }else{
      m.rod(black,[-l*.022,.328,.041],[-l*.022,.328,.067],.021,12)
      m.rod(vermillion,[-l*.022,.328,.065],[-l*.022,.328,.074],.016,12)
      m.rod(black,[l*.021,.309,.038],[l*.021,.309,.057],.017,10)
      m.rod(steel,[l*.021,.309,.056],[l*.021,.309,.064],.011,10)
      m.box(vermillion,-l*.047,.264,-.046,.023,.042,.028,.007)
      m.box(ochre,0,.347,.007,.062,.011,.043,.007)
    }
    if(kind==='bomber')m.rod(steel,[0,.129,0],[-l*.31,.072,0],.037,9)
    glove(m,l,p)
  }
}

function glass(root) {
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 p;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        p=v.xy/-v.z;
        gl_Position=projectionMatrix*v;
      }
    `,
    fragmentShader:`
      varying vec2 p;
      void main(){
        float r=length(p*vec2(.79,1.18));
        float haze=smoothstep(.23,1.02,r);
        float sun=exp(-31.*abs(r+.35*p.y+.22*p.x-.947));
        float glint=exp(-115.*abs(p.y+.23*p.x-.422))*smoothstep(.55,.99,abs(p.x));
        vec3 tint=mix(vec3(.057,.213,.26),vec3(.282,.585,.68),haze);
        tint+=vec3(.64,.545,.37)*(glint+sun);
        gl_FragColor=vec4(tint,.014+haze*.099+sun*.073+glint*.17);
        #include <colorspace_fragment>
      }
    `,
  })
  const pane=new T.Mesh(new T.PlaneGeometry(11,4.8),mat)
  pane.position.z=-2.63;pane.name='glass'
  root.add(pane)
  const combiner=new T.Mesh(new T.PlaneGeometry(.381,.319),new T.MeshBasicMaterial({color:0x5acccb,transparent:true,opacity:.041,depthWrite:false}))
  combiner.name='combiner'
  combiner.rotation.x=-.325
  combiner.position.set(0,-.036,-1.016)
  root.add(combiner)
}
export function createCockpit(kind,p){
  const root=assembly()
  root.name=kind;root.userData.cockpit=true
  visor(root,p,kind)
  const frames=fascia(root,p,kind)
  const combiner=part(root,'combinerFrame')
  combiner.at(0,-.036,-1.016,-.325,0,0,()=>{
    for(const l of sides)combiner.box(0x75a5ad,l*.191,0,0,.002,.319,.002)
    combiner.box(0x82b8b7,0,.159,0,.383,.002,.002)
  })
  controls(root,p,kind)
  finish(root,true)
  hardSurface(root)
  displays(root,frames)
  glass(root)
  stencil(root,'NAV',-.282,-.201,-.766,.058,.019)
  stencil(root,'WPN',.282,-.201,-.766,.058,.019)
  for(const l of sides){
    const node=new T.Object3D()
    node.name=l<0?'muzzle':'muzzle2'
    node.position.set(l*.363,-.236,-1.51)
    root.add(node)
  }
  return root
}

export function animateCockpit(root,t,moving,recoil,ads,aspect,e={},state) {
  const heli=root.name==='heli',bomber=root.name==='bomber'
  const roll=T.MathUtils.clamp(e.roll||0,-1,1),pitch=T.MathUtils.clamp(e.pitch||0,-.77,.77)
  const vib=(heli?.0021:.00059)*(moving?1:.77)
  const force=Math.min(1,recoil)
  const throttle=powerSetting(root.name,e,state)
  root.position.set(vib*Math.sin(t*22),-.026*ads+Math.sin(t*37)*vib,.005*force)
  root.rotation.set(.0035*force+.001*Math.sin(t*3),0,-roll*.019)
  for(const n of root.children){
    switch(n.name){
      case 'arch': n.scale.x=T.MathUtils.clamp(aspect/1.667,.53,1.56); break
      case 'climb': n.rotation.z=-(e.vy||0)*.315;break
      case 'speed': n.rotation.z=2.32-throttle*4.64;break
      case 'collective':
        n.rotation.set(bomber?pitch*.216:.217-throttle*.269,0,bomber?roll*.163:0)
        break
      case 'stick': n.rotation.set(pitch*.216+force*.029,0,roll*(heli?.415:.163)); break
    }
  }
  updateInstruments(root,t,e,state)
}
