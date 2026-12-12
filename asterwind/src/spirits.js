// Wayward sky spirits. Local -Z faces the player. All three masks share a
// joint layout, but have different silhouettes, crests and carved details.
import * as T from 'three'

const {sin,cos,PI,max,min,exp}=Math
const v=(...p)=>new T.Vector3(...p)
const cache=new Map()
const ink=0x130e2a, plum=0x322849, slate=0x48466c, brass=0xb76528,
 gold=0xffb72d, pale=0xffec86, bone=0xfff1c3, shell=0xe6bb83,
 red=0xbd1d37, fire=0xff5326, eye=0xff700b

// Batch the painted facets for each moving part into a single draw.
class Paint {
  constructor(){this.p=[];this.c=[];this.f=[]}
  face(path,c){
    const k=this.p.length/3, rgb=new T.Color(c)
    for(const p of path){this.p.push(...p);this.c.push(rgb.r,rgb.g,rgb.b)}
    for(let j=2;j<path.length;j++)this.f.push(k,k+j-1,k+j)
  }
  connect(a,b,c){
    for(let j=0;j<a.length;j++){
      const i=(j+1)%a.length
      this.face([a[j],a[i],b[i],b[j]],Array.isArray(c)?c[j%c.length]:c)
    }
  }
  // Elliptical sections, with the painted belt at each change of section.
  shell(x,rows,n=10){
    let last
    for(const [y,r,d,z,c] of rows){
      const ring=[]
      for(let j=0;j<n;j++){
        const a=PI*2*(j+.5)/n
        ring.push([x+r*sin(a),y,z+d*cos(a)])
      }
      if(last)this.connect(last,ring,c)
      else this.face(ring.slice().reverse(),c)
      last=ring
    }
    this.face(last,rows.at(-1)[4] instanceof Array?rows.at(-1)[4][0]:rows.at(-1)[4])
  }
  // A bevelled plate with an embossed ridge and a closed reverse face.
  plate(edge,tip,c,depth=.03,border=brass){
    const back=edge.map(([x,y,z])=>[x,y,z+depth])
    for(let i=0;i<edge.length;i++)this.face([tip,edge[i],edge[(i+1)%edge.length]],Array.isArray(c)?c[i%c.length]:c)
    this.connect(back,edge,border)
    this.face(back.slice().reverse(),border)
  }
  gem(x,y,z,w,h,c,b=brass){
    this.plate([[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]],[x,y,z-.43*w],c,.018,b)
  }
  // Sweep through an arbitrary sequence of sections to form curved
  // tapering horns, sword-shaped feathers and streaming cloth.
  sweep(path,n=7){
    let last
    for(let j=0;j<path.length;j++){
      const [x,y,z,r,c,d=r]=path[j], base=v(x,y,z)
      const tangent=v(...path[min(j+1,path.length-1)]).sub(v(...path[max(0,j-1)])).normalize()
      let side=v(-tangent.y,tangent.x,0).normalize()
      if(side.lengthSq()<.01)side=v(1,0,0)
      const up=tangent.clone().cross(side).normalize()
      const ring=[]
      for(let k=0;k<n;k++){
        const a=k*PI*2/n
        ring.push(base.clone().addScaledVector(side,cos(a)*r).addScaledVector(up,sin(a)*d).toArray())
      }
      if(last)this.connect(last,ring,c)
      else this.face(ring.slice().reverse(),c)
      last=ring
    }
    const c=path.at(-1)[4]
    this.face(last,Array.isArray(c)?c[0]:c)
  }
  geo(center){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    g.setIndex(this.f)
    g.translate(...center.map(x=>-x))
    g.computeVertexNormals()
    return {g,center}
  }
}

function sculpt(kind){
  const royal=kind==='warden', magic=kind==='seer'
  const dark=magic?0x401567:royal?0x421329:0x582039
  const silk=magic?0x9746e6:red, flame=magic?0xe269ff:fire, bright=magic?0xffbefa:pale
  const body=new Paint(), mask=new Paint(), glow=new Paint(), cloth=new Paint()
  const parts={}
  const core=[0,.9,0], face=[0,1.18,-.05]
  // A suspended, narrowing body wrapped in layers of indigo enamel.
  body.shell(0,[[.38,.013,.01,.117,ink],[.54,.13,.109,.082,plum],
    [.68,.19,.157,.039,ink],[.81,.265,.194,.02,[plum,ink,plum]],
    [.936,.258,.22,.01,plum],[1.13,.151,.125,.026,ink]])
  body.shell(0,[[.55,.145,.14,.055,brass],[.58,.165,.151,.049,gold],
    [.603,.17,.151,.049,pale],[.634,.18,.165,.043,dark],[.652,.186,.166,.043,gold]])
  body.shell(0,[[.802,.253,.211,0,dark],[.877,.332,.244,.015,silk],
    [.955,.367,.24,.036,[flame,silk]],[1.028,.29,.21,.028,dark]])
  // Central lozenge and floating spirit flame.
  body.gem(0,.795,-.234,.143,.158,[gold,pale,gold,brass])
  body.gem(0,.796,-.289,.092,.116,ink)
  const soul=new T.Color(bright).multiplyScalar(2.3)
  body.gem(0,.796,-.327,.045,.08,soul)
  for(const s of [-1,1]){
    body.face([[s*.05,.781,-.334],[s*.064,.797,-.334],[s*.049,.846,-.333],
      [s*.078,.797,-.334]],soul)
  }
  cloth.sweep([[0,.572,.09,.124,plum,.1],[0,.427,.12,.117,ink,.084],
    [-.046,.284,.195,.085,plum,.065],[.01,.175,.264,.051,dark],
    [.12,.129,.324,.004,flame]],7)
  for(const s of [-1,1]){
    for(let j=0;j<(royal?3:2);j++){
      const l=j===0?1:.68, t=(royal?.51:.376)*l
      const z=.123+j*.068
      cloth.sweep([[s*.16,.977,z,.094,dark,.053],[s*(.24+j*.061),.79,z+.091,.114,silk,.044],
       [s*(t+.035),.59+j*.074,z+.198,.097,[silk,flame,silk,dark],.037],
       [s*(t-.05),.38+j*.115,z+.29,.053,silk,.027],
       [s*t,.235+j*.117,z+.457,.005,flame,.006]],6)
    }
    if(royal){
      body.sweep([[s*.12,1.03,.17,.124,red],[s*.311,1.114,.175,.12,red],
        [s*.468,1.19,.168,.085,fire],[s*.59,1.325,.119,.004,gold]])
      body.sweep([[s*.206,.93,.04,.013,brass],[s*.442,.818,.057,.027,gold],
        [s*.566,.917,.099,.02,pale],[s*.603,1.054,.132,.006,gold]])
    }
    body.plate([[s*.014,.752,-.16],[s*.19,.686,-.08],[s*.243,.796,-.07],[s*.091,.827,-.165]],
      [s*.143,.764,-.199],[plum,slate,ink,plum],.04,ink)
    body.gem(s*.165,.536,-.04,.032,.087,gold)
  }
  if(royal){
    // Folded red mantle with a broken gold hem, visible from the back.
    const edge=(i,t)=>{
      const a=i*PI/10, k=cos(a), fold=i%2===0
      return [sin(a)*(.276+.287*t),.954-t*(.525+.191*k+(fold?.073:0)),
        .067+k*.188+t*(.36+.137*k)+(fold?.045:0)]
    }
    for(let j=-5;j<5;j++){
      for(const [a,b,color] of [[0,.16,brass],[.16,.78,j%2===0?red:dark],
         [.78,.817,gold],[.817,.95,red],[.95,1,fire]]){
        cloth.face([edge(j,a),edge(j+1,a),edge(j+1,b),edge(j,b)],color)
      }
    }
  }
  mask.shell(0,[[.933,.069,.08,-.034,ink],[1.039,.258,.212,-.032,ink],
    [1.222,.328,.249,-.012,plum],[1.33,.286,.205,.012,slate],
    [1.413,.137,.103,.04,plum],[1.423,.025,.021,.038,ink]],12)
  for(const s of [-1,1]){
    // Split ivory mask. Separate, recessed eye sockets follow the cheek slope.
    const p=(x,y,z)=>[x*s,y,z]
    const plaque=(points,tip,col,depth=.03,edge=shell)=>mask.plate(points.map(a=>p(...a)),p(...tip),col,depth,edge)
    plaque([[0,1.234,-.315],[.045,1.38,-.25],[.193,1.39,-.183],[.304,1.298,-.129],[.34,1.137,-.128],
      [.236,.991,-.168],[.064,.92,-.224],[0,.97,-.282]], [.161,1.172,-.278],[bone,bone,bone,shell,bone,bone,shell,bone],.073,shell)
    // Arced eyebrows, a soot-dark teardrop eye socket and inset iris.
    plaque([[.028,1.127,-.318],[.145,1.201,-.298],[.296,1.249,-.211],[.229,1.109,-.241],[.119,1.057,-.284]],
      [.154,1.127,-.313],ink,.05,ink)
    const iris=magic?0xff8832:eye
    glow.face([p(.058,1.125,-.329),p(.237,1.204,-.266),p(.196,1.117,-.285),p(.12,1.089,-.315)],iris)
    glow.face([p(.089,1.12,-.335),p(.204,1.172,-.289),p(.156,1.116,-.313),p(.116,1.106,-.33)],0xfff476)
    glow.gem(s*.147,1.134,-.328,.019,.049,0xfff3a1,eye)
    plaque([[.012,1.143,-.325],[.05,1.254,-.311],[.19,1.302,-.243],[.33,1.308,-.166],[.269,1.234,-.232]],
      [.147,1.244,-.301],[bone,pale,bone,bone,bone],.027,shell)
    // Lacquered cheek incisions.
    plaque([[.204,1.077,-.26],[.293,1.16,-.211],[.245,1.051,-.236],[.128,.956,-.252]],
      [.225,1.061,-.258],silk,.018,dark)
    plaque([[.166,1.055,-.28],[.197,1.066,-.266],[.16,1.009,-.267],[.124,.995,-.275]],
      [.164,1.032,-.281],brass,.01,brass)
    mask.sweep([p(.207,1.299,.036).concat(.119,plum),
     p(.309,1.329,.017).concat(.102,brass),
     p(.372,1.357,-.009).concat(.098,gold),
     p(.441,1.415,-.025).concat(.084,ink),
     p(.472,1.497,-.035).concat(.067,plum),
     p(.475,1.535,-.048).concat(.058,pale),
     p(.448,1.606,-.077).concat(.04,gold),
     p(.353,1.661,-.129).concat(.002,brass)],8)
    mask.sweep([p(.239,1.25,.062).concat(.095,dark),p(.38,1.23,.051).concat(.069,silk),
      p(.485,1.286,.091).concat(.003,flame)],6)
    if(magic||royal){
      mask.gem(s*.325,1.026,-.123,.052,.126,gold)
      mask.gem(s*.325,1.026,-.149,.029,.081,flame)
      mask.gem(s*.344,.905,-.117,.029,.053,bright)
    }
    // A floating pauldron, bracer and three distinct, curved talons.
    const shoulder=new Paint(),hand=new Paint()
    const u=royal?.071:0
    shoulder.sweep([[s*.293,.933,.042,.055,brass],[s*.387,.985,.034,.125,plum],
      [s*(.492+u),1.027,.047,.094,[slate,plum,ink]],
      [s*(.549+u),1.104,.058,.057,gold],[s*(.588+u),1.19,.083,.004,brass]],6)
    shoulder.sweep([[s*.37,.925,.009,.062,plum],[s*.474,.869,-.04,.106,ink],
      [s*(.533+u),.809,-.047,.057,slate]],7)
    shoulder.gem(s*(.442+u),.971,-.092,.079,.117,gold)
    shoulder.gem(s*(.442+u),.973,-.133,.045,.072,silk)
    const hx=s*(.54+u)
    hand.shell(hx,[[.537,.098,.092,-.14,ink],[.624,.159,.136,-.101,[plum,slate,plum]],
     [.706,.14,.118,-.081,ink],[.731,.148,.128,-.077,brass],[.778,.133,.112,-.076,gold],
     [.819,.084,.079,-.061,ink]],8)
    hand.gem(hx,.642,-.236,.064,.096,gold)
    hand.gem(hx,.647,-.267,.034,.06,bright)
    for(let i=-1;i<=1;i++){
      const x=hx+s*i*.091, y=.412+.038*Math.abs(i)
      hand.sweep([[x,.596,-.135,.055,ink],[x+s*i*.023,.531,-.203,.055,plum],
        [x+s*i*.025,y+.065,-.244,.04,royal?gold:shell],
        [x-s*.038,y,-.315,.004,royal?pale:bone]],6)
    }
    if(magic||royal) for(let i=0;i<(royal?3:2);i++){
      const a=i*.087
      shoulder.sweep([[s*(.414+u),.91+a,.084,.063,ink],[s*(.598+u-a*.5),.97+a,.139,.071,dark],
       [s*(.761+u-a),1.045+a*1.39,.191,.055,silk],
       [s*(.81+u-a),1.123+a*1.5,.228,.026,flame],[s*(.853+u-a),1.218+a*1.58,.268,.002,gold]])
    }
    parts['arm'+s]=shoulder.geo([s*.33,.941,.021])
    parts['hand'+s]=hand.geo([hx,.791,-.067])
  }
  // Beak and central crest run across both halves of the mask.
  mask.plate([[0,1.243,-.329],[.068,1.134,-.298],[.059,1.016,-.292],[0,.918,-.268],
    [-.059,1.016,-.292],[-.068,1.134,-.298]],[0,1.048,-.385],[bone,shell,bone,shell,bone,bone],.048,brass)
  mask.gem(0,1.367,-.255,.124,.175,[pale,gold,brass,gold])
  mask.gem(0,1.365,-.317,.081,.117,ink)
  glow.gem(0,1.365,-.356,.046,.075,magic?0xc38aff:eye,gold)
  glow.gem(0,1.368,-.378,.017,.047,0xfffbbc,eye)
  if(royal||magic){
    const crown=new Paint()
    const n=royal?12:8, r=royal?.578:.51, cy=1.221
    for(let i=0;i<n;i++){
      const at=i*2*PI/n
      const point=(a,d,z)=>[d*sin(a),cy+d*cos(a),z]
      const ring=[]
      for(let j=-3;j<=3;j++)ring.push([...point(at+j*.87*PI/n/3,r,.237),royal?.026:.017,j===0?pale:gold])
      crown.sweep(ring,6)
      const ray=royal?(i%2===0?.162:.105):.07
      crown.plate([point(at,r-.087,.232),point(at+.085,r,.226),point(at,r+ray,.23),point(at-.085,r,.226)],
       point(at,r+.018,.174),[gold,pale,gold,brass],.03,brass)
      crown.gem(...point(at,r,.154),.017,.026,bright)
    }
    if(royal)for(let j=-2;j<=2;j++){
      let x=j*.111,y=1.666-.077*Math.abs(j)
      mask.plate([[x-.072,1.334,-.076],[x*.99,y-.078,-.122],[x*1.123,y,-.093],
       [x+.069,1.334,-.075]],[x,1.414,-.162],[brass,pale,gold,brass],.073,brass)
    }
    parts.crown=crown.geo([0,cy,.237])
  }
  parts.body=body.geo(core)
  parts.head=mask.geo(face)
  parts.fire=glow.geo(face)
  parts.cloth=cloth.geo(core)
  return parts
}

export function makeSpirit(kind,material) {
  if(!cache.has(kind))cache.set(kind,sculpt(kind))
  const parts=cache.get(kind), royal=kind==='warden', magic=kind==='seer'
  const root=new T.Group()
  root.name='Tempest • '+kind
  const size=royal?1.49:magic?1.07:1
  const fx={value:v()}
  // Keep the game's cel shading. A luminous edge eats away the lacquer
  // in object space, so the dissolve stays put even as the camera moves.
  function tint(base,key){
    const m=base.clone()
    m.side=T.DoubleSide
    m.customProgramCacheKey=()=>key+base.customProgramCacheKey()
    m.onBeforeCompile=(sh,renderer)=>{
      base.onBeforeCompile.call(m,sh,renderer)
      sh.uniforms.spiritFx=fx
      sh.vertexShader='varying vec3 vSpirit;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vSpirit=position;
      `)
      sh.fragmentShader='varying vec3 vSpirit;uniform vec3 spiritFx;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        if(spiritFx.y>0.0){
          vec3 q=vSpirit*16.;
          float erosion=.49+.19*sin(q.x+q.z*.29+sin(q.y))+.16*sin(q.y*1.3-q.z)
                       +.08*sin(q.z*3.2+q.x*2.4)+.05*sin(q.y*5.9-q.x);
          if(erosion<spiritFx.y)discard;
          outgoingLight+=vec3(2.4,.81,.09)*(1.-smoothstep(.04,.12,erosion-spiritFx.y));
        }
        outgoingLight+=vec3(.21,.026,.006)*spiritFx.z;
        outgoingLight=mix(outgoingLight,vec3(1.2,.77,.45)+outgoingLight*.56,spiritFx.x*.51);
        #include <opaque_fragment>
      `)
    }
    return m
  }
  const skin=tint(material,'storm')
  const embers=tint(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),'ember')
  const joint=(name,parent=root)=>{
    const {g,center}=parts[name],p=parent===root?[0,0,0]:parts[parent.name].center
    const mesh=new T.Mesh(g,name==='fire'?embers:skin)
    mesh.name=name
    mesh.position.set(...center.map((q,i)=>q-p[i]))
    mesh.castShadow=mesh.receiveShadow=name!=='fire'
    parent.add(mesh)
    return mesh
  }
  const torso=joint('body'),head=joint('head',torso),cloth=joint('cloth',torso)
  const crown=parts.crown?joint('crown',torso):null
  joint('fire',head)
  const arms=[-1,1].map(s=>{
    const arm=joint('arm'+s,torso)
    const hand=joint('hand'+s,arm)
    return {s,arm,hand,base:hand.position.clone()}
  })
  const phaseOffset=Math.random()*6.28
  let charge=0,run=0,swipe=0
  function update(dt,e,time){
    const {phase='idle',progress=0,flash=0,speed=0,rage=false}=e
    const t=time*(rage?4.62:3.46)+phaseOffset
    const dead=phase==='dead'?progress:0, stun=phase==='stun'?sin(PI*progress):0
    torso.visible=dead<.999
    const windup=phase==='windup'?min(1,progress*1.39):0
    const hit=phase==='strike'?sin(PI*(.15+progress*.85)):(phase==='recover'?.16*(1-progress):0)
    const moving=min(1,speed*.25)
    run+=(moving-run)*(1-exp(-dt*9))
    charge+=(windup-charge)*(1-exp(-dt*17))
    swipe+=(hit-swipe)*(1-exp(-dt*31))
    const pain=stun+.32*flash
    const float=.055*sin(t)-.078*run+.122*charge-.12*swipe+.23*dead
    const scale=size*(1-.76*dead**2)
    torso.position.set(0,size*(.91+float),size*(.083*charge-.269*swipe+.075*pain))
    torso.scale.setScalar(scale)
    torso.rotation.set(-.24*run+.23*charge-.51*swipe+.28*pain,
      .052*sin(t*.43)+dead**2*3.21,.056*cos(t*.71)+pain*.28+dead*.6)
    head.rotation.set(.04*sin(t+.4)+.148*run-.22*charge+.15*swipe+.17*pain,
      .105*sin(t*.55),.082*sin(t*.62)-.25*pain)
    head.position.y=.28+.012*cos(t)+.3*dead
    cloth.rotation.set(-.055+.17*sin(t*.88)-.62*run-.41*swipe,.22*sin(t-.66),.155*sin(t-.61))
    if(crown)crown.rotation.z=time*(royal?.153:-.235)+.81*charge+dead*2.17
    for(const {s,arm,hand,base} of arms){
      const wave=sin(t+s*.86)
      arm.position.set(s*(.33+.052*charge+.44*dead),.941-.9+.042*wave+.13*charge,.021)
      arm.rotation.set(.057*wave-.35*run-.44*charge+1.02*swipe, s*(.083*sin(t)-.32*charge+.14*swipe),s*(.072*wave+.65*charge-.13*swipe+.36*dead))
      hand.position.copy(base)
      hand.position.y+=.039*wave+.05*charge-.26*dead
      hand.position.z-=.06+.055*cos(t+s)-.08*charge+.278*swipe
      hand.rotation.set(.22+.15*wave+.51*charge+.32*swipe,-s*.17,s*(.11*wave+.17*charge))
    }
    fx.value.set(min(1,flash+.64*sin(PI*min(1,dead*2.3))),dead,(rage?.49:0)+charge*.54)
    embers.color.setRGB(1.75+.6*charge,1.26+.23*sin(t*1.82),1.1)
  }
  update(0,{},0)
  return {root,update}
}
