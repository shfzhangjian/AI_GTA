import * as THREE from "three"
import baked from "../assets/people.bin"

// Offline MakeHuman surfaces, sampled to vertex colors (see assets/people-credits.txt).
const {sin,cos,PI,pow,abs,min,max}=Math, twopi=2*PI
const clamp=x=>max(0,min(1,x)), signPow=(x,e)=>Math.sign(x)*pow(abs(x),e)
const data=new DataView(baked.buffer,baked.byteOffset,baked.byteLength)
let ptr=0
function readSurface(){
  const count=data.getUint32(ptr,true),ni=data.getUint32(ptr+4,true)
  ptr+=8
  const vs=new Float32Array(data.buffer,data.byteOffset+ptr,count*6)
  ptr+=count*24
  const inds=new Uint32Array(data.buffer,data.byteOffset+ptr,ni)
  ptr+=ni*4
  return {vs,inds}
}
const head=readSurface(),hair=readSurface(),palm=readSurface()

function fabric(){
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d')
  const ink='#142235'
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  rect('white',0,0,1024,1024)
  const gradient=g.createLinearGradient(0,220,0,750)
  gradient.addColorStop(0,'#ffbe20');gradient.addColorStop(.52,'#ff5315');gradient.addColorStop(1,'#ed1259')
  g.save();g.beginPath();g.arc(512,475,300,0,twopi);g.clip()
  rect(gradient,180,170,660,640)
  for(let n=0;n<11;n++)rect('white',155,527+n*23,710,3+n*1.3)
  g.restore()
  // A pair of sweeping palms printed in a single dark ink.
  function palm(cx,cy,s){
    g.save();g.translate(cx,cy);g.scale(s,s);g.fillStyle=ink
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-45,145,-25,301);g.lineTo(-61,301);g.quadraticCurveTo(-71,145,-6,0);g.fill()
    for(let i=0;i<11;i++){
      g.save();g.rotate(i*.53-.97);g.scale(1,.95+.22*sin(i*16))
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(110,-91,198,30)
      for(let j=20;j>=0;j--){
        let t=j/20,x=t*196,y=30*t-123*t*(1-t)
        g.lineTo(x,y+27*sin(t*PI));g.lineTo(x-7,y+7)
      }
      g.closePath();g.fill();g.restore()
    }
    g.restore()
  }
  palm(284,486,.72);palm(412,422,1.02)
  g.save();g.translate(511,829);g.transform(1,-.058,-.18,1,0,0)
  g.font='900 189px Arial Black, Arial, sans-serif';g.textAlign='center'
  g.strokeStyle='white';g.lineWidth=30;g.strokeText('SUNLINE',0,0,866);g.fillStyle=ink;g.fillText('SUNLINE',0,0,866)
  g.font='bold 38px Arial';g.fillText('L O S I    •    M O T O R    C L U B',0,59)
  g.restore()
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8
  return t
}

function buildBody(kind,variant){
  const hero=kind==='hero',rival=kind==='rival',n=hero?32:10
  const p=[],col=[],id=[],weights=[],skin=[],st=[],c=new THREE.Color()
  const bones=[],joints=[]
  function joint(parent,x,y,z=0){
    const index=bones.length
    bones.push({parent,x,y,z})
    return index
  }
  const hip=joint(null,0,.94),spine=joint(hip,0,1.03),neck=joint(spine,0,1.53,-.014)
  function vertex(x,y,z,color,bone,b2=0,w=0,u=.025,v=.025,f=1){
    p.push(x,y,z);skin.push(bone,b2,0,0);weights.push(1-w,w,0,0)
    if(typeof color==='number')c.setHex(color)
    else c.setRGB(...color,THREE.SRGBColorSpace)
    col.push(c.r*f,c.g*f,c.b*f);st.push(u,v)
  }
  function surface(surf,bone,mx=1,flipZ=1,curl=0,tip=0){
    const {x,y,z}=bones[bone],start=p.length/3
    for(let i=0;i<surf.vs.length;i+=6){
      const [a,b,d,r,g,f]=surf.vs.subarray(i,i+6)
      const blend=surf===palm ? clamp((-b-.081)/.033)*clamp((.07-d)/.022) : 0
      const distal=clamp((-b-.13)/.027)*blend
      vertex(x+mx*a,y+b,z+flipZ*d,[r/255,g/255,f/255],bone,curl,blend)
      if(distal){
        skin[skin.length-2]=tip
        weights[weights.length-3]-=distal
        weights[weights.length-2]=distal
      }
    }
    for(let i=0;i<surf.inds.length;i+=3){
      const [a,b,d]=surf.inds.subarray(i,i+3)
      if(mx*flipZ<0)id.push(start+a,start+d,start+b)
      else id.push(start+a,start+b,start+d)
    }
  }
  // Rows are horizontal cross-sections in world coordinates at bind pose.
  function loft(b,color,rows,opt={}){
    const {sides=n,shape=1,wrinkle=0,decal=false,blend=undefined}=opt
    const start=p.length/3
    rows.forEach(([y,rx,rz,z=0,x=0,tint=color],r)=>{
      for(let i=0;i<sides;i++){
        const a=i*twopi/sides
        let f=sin(a*5+23*y)+.61*sin(a*8+43*y)+.45*cos(a*3-160*y)
        const dy=wrinkle*.73*(sin(5*a-45*y)+sin(3*a+23*y))
        const px=x+(rx+wrinkle*f)*signPow(cos(a),shape)
        const pz=z+(rz+wrinkle*f)*signPow(sin(a),shape)
        const [j,w]=blend?blend(y):[0,0]
        let u=.025,v=.025
        if(decal&&pz>.02){
          u=max(.02,min(.98,.5+px/.316))
          v=max(.02,min(.98,.5+(y+dy-1.268)/.344))
        }
        const shade=wrinkle===0?1:.94+.055*f
        vertex(px,y+dy,pz,tint,b,j,w,u,v,shade)
        if(r){
          let j=start+sides*r+i,k=start+sides*r+(i+1)%sides
          id.push(j-sides,j,k-sides,k-sides,j,k)
        }
      }
    })
    const end=start+(rows.length-1)*sides
    for(let i=1;i<sides-1;i++)id.push(start,start+i,start+i+1,end,end+i+1,end+i)
  }
  function oval(b,color,x,y,z,a,h,d,e=1){
    const seg=hero?10:5,rows=[]
    for(let i=0;i<=seg;i++){
      const t=(i/seg-.5)*PI*.998
      rows.push([y+h*signPow(sin(t),e),a*pow(cos(t),e),d*pow(cos(t),e),z,x])
    }
    loft(b,color,rows,{sides:hero?20:8,shape:e})
  }
  const ink=0x121622,accent=hero?0xfc441d:rival?0xf21e49:0xf7efdf
  const blue=0x125184,cream=0xe8e4d9
  const skinColor=[0xc68159,0xa46948,0x8e4c34,0xecaa7d,0xd89974][variant%5]
  const hairColor=[0x231916,0x40281a,0x17151a,0x471c12,0xd39855][variant%5]
  const coat=hero?0xf8f4eb:rival?0x201a2c:[0x166a78,0xcd583d,0xf5ca7f,0xf4dedc,0xbd4660,0x395d76,0x26314b,0xe0ad28][variant%8]
  const trouser=hero?0x202430:rival?0x32293a:[0x1a2932,0x493b3b,0x234969,0x48535b,0x31434c,0xd8bda1][variant%6]
  const female=!hero&&!rival&&variant%2===0
  const summer=!hero&&!rival&&variant%3!==1
  const cap=!hero&&(rival||variant%4===1||variant===2)
  if(hero){
    surface(head,neck);surface(hair,neck)
    for(let s of [-1,1]){
      // Smoked lenses, gold rims and pearl studs.
      const x=s*.038
      oval(neck,0xd39246,x,1.664,-.141,.035,.024,.012,.69)
      oval(neck,0x161724,x,1.664,-.144,.033,.022,.011,.7)
      oval(neck,0x6a514a,x,1.675,-.154,.024,.001,.001,.5)
      oval(neck,0x392521,x,1.689,-.13,.027,.0035,.006,.74)
      oval(neck,ink,s*.07,1.675,-.084,.004,.004,.063,.54)
      oval(neck,0xfdd079,s*.082,1.622,-.053,.005,.005,.005)
    }
    oval(neck,0xd29154,0,1.675,-.148,.018,.002,.003)
  }else{
    loft(neck,skinColor,[[1.43,.058,.063,0],[1.59,.052,.06,-.024],[1.602,.057,.075,-.059],[1.69,.08,.099,-.043],[1.76,.063,.073,-.024],[1.78,.024,.031,-.024]])
    oval(neck,rival?ink:hairColor,0,cap?1.703:1.719,-.024,cap?.077:.086,cap?.076:.088,cap?.099:.107,.84)
    if(female){
      if(variant%4)oval(neck,hairColor,0,1.626,.046,.087,.157,.058,.74)
      else oval(neck,hairColor,0,1.749,.057,.052,.055,.06)
    }
    if(cap){
      const hue=rival?accent:coat
      loft(neck,hue,[[1.688,.096,.122,-.026],[1.747,.091,.117,-.026],[1.79,.069,.084,-.023],[1.812,.022,.034,-.023]])
      oval(neck,hue,0,1.69,-.103,.089,.007,.091,.74)
    }
    if(rival){
      oval(neck,ink,0,1.612,-.105,.075,.055,.044,.74)
      oval(neck,accent,0,1.614,-.147,.046,.005,.008,.54)
    }else{
      oval(neck,skinColor,0,1.642,-.134,.014,.017,.014)
      oval(neck,0x843e34,0,1.62,-.13,.019,.0035,.006)
    }
    for(let s of [-1,1]){
      oval(neck,skinColor,.076*s,1.654,-.031,.012,.022,.014)
      oval(neck,ink,.034*s,1.666,-.129,.031,.016,.01,.55)
    }
    oval(neck,ink,0,1.669,-.136,.012,.003,.005)
    // The simplified crowd neck continues under each collar.
    for(let i=1;i<p.length;i+=3)p[i]-=rival?.028:.038
    if(!summer&&!rival){
      oval(spine,0x352a29,0,1.235,.146,.133,.185,.066,.55)
      oval(spine,coat,0,1.163,.194,.112,.068,.028,.52)
      for(let s of [-1,1])oval(spine,0x493835,s*.138,1.382,.002,.022,.088,.119,.48)
    }
  }
  loft(hip,trouser,[[.819,.091,.07],[.854,.141,.095],[.91,.177,.122,.008],[.979,.158,.112],[1.04,.133,.095]])
  const waist=female?.142:.18
  loft(spine,coat,[
    [.939,.155,.112],[.953,.166,.12],[.972,.176,.128],[.998,.191,.14],[1.026,.196,.139],[1.05,.192,.133],
    [1.073,.185,.13],[1.087,.188,.136],[1.104,.181,.131],[1.124,waist,.127],[1.15,waist,.13],
    [1.19,waist,.131],[1.242,.186,.14,-.004],[1.298,.198,.146,-.008],[1.328,.204,.146,-.007],
    [1.365,.211,.14,-.008],[1.4,.216,.124,-.009],[1.43,.205,.115,-.009],[1.455,.185,.106,-.007],
    [1.476,.135,.094,-.006],[1.493,.084,.08,-.009]
  ],{shape:.84,wrinkle:hero?.003:0,decal:hero,blend:y=>[hip,clamp((1.13-y)*5)]})
  if(hero||rival){
    loft(hip,ink,[[.918,.18,.133],[.938,.185,.135],[.943,.185,.135,0,0,accent],[.951,.186,.136,0,0,accent],[.955,.186,.136],[.969,.187,.136]],{shape:.83})
    loft(spine,ink,[[1.464,.113,.099,-.01],[1.48,.112,.099,-.012],[1.505,.105,.095,-.015],[1.51,.104,.095,-.015,0,accent],[1.517,.103,.094,-.015,0,accent],[1.525,.099,.091,-.015],[1.53,.094,.09,-.015]])
    if(hero){
      loft(spine,ink,[[.963,.007,.01,-.131],[1.02,.007,.01,-.14],[1.14,.007,.011,-.129],[1.24,.007,.011,-.146],[1.326,.007,.011,-.155],[1.4,.007,.01,-.137],[1.48,.007,.011,-.112],[1.517,.007,.009,-.109]],{sides:8})
      oval(spine,0xa98854,0,1.438,-.143,.007,.027,.006,.37)
      oval(spine,ink,.102,1.337,-.14,.041,.021,.007,.56)
      oval(spine,accent,.102,1.337,-.148,.035,.007,.002,.56)
    }
  }
  for(let s of [-1,1]){
    const x=.094*s,ax=.215*s,wx=.251*s
    const thigh=joint(hip,x,.94),calf=joint(thigh,x,.505),shoe=joint(calf,x,.089)
    const upper=joint(spine,ax,1.407,-.009),lower=joint(upper,wx,1.105,.008),hand=joint(lower,wx,.85,.008)
    const curl=hero?joint(hand,wx-.008*s,.748,.008):0
    const tip=hero?joint(curl,wx-.019*s,.708,.008):0
    joints.push({s,thigh,calf,shoe,upper,lower,hand,curl,tip})
    loft(thigh,trouser,[
      [.122,.052,.056,0,x],[.15,.062,.062,0,x],[.162,.069,.069,.005,x],[.183,.066,.067,.006,x],
      [.2,.059,.068,.006,x],[.213,.063,.07,.009,x],[.28,.069,.084,.014,x],[.358,.071,.085,.017,x],
      [.412,.067,.077,.012,x],[.445,.075,.075,.004,x],[.458,.07,.078,0,x],[.475,.074,.078,-.005,x],
      [.49,.075,.079,-.008,x],[.512,.079,.083,-.011,x],[.53,.074,.077,-.008,x],[.548,.08,.086,-.006,x],
      [.585,.08,.088,-.004,x],[.664,.088,.1,0,x],[.729,.093,.108,.003,x],[.802,.094,.111,.007,x],
      [.841,.093,.112,.009,x],[.887,.092,.108,.008,x],[.925,.068,.079,0,x],[.947,.048,.061,0,x]
    ],{wrinkle:hero?.0036:0,blend:y=>y>.86?[hip,clamp((y-.86)*11)]:[calf,clamp((.575-y)/.14)]})
    if(hero){
      oval(thigh,0x2d3446,x+s*.087,.722,0,.015,.084,.077,.32)
      oval(thigh,ink,x+s*.099,.773,0,.009,.023,.082,.32)
      oval(thigh,accent,x+s*.109,.77,-.026,.003,.012,.009,.3)
      loft(calf,ink,[[.115,.057,.057,0,x],[.157,.064,.069,0,x]])
    }
    loft(shoe,hero?cream:ink,[[.002,.057,.137,-.062,x],[.009,.062,.144,-.062,x],[.035,.063,.143,-.062,x],[.044,.06,.142,-.062,x],[.053,.059,.137,-.062,x,ink],[.076,.057,.123,-.051,x,ink],[.103,.056,.084,-.016,x,ink],[.144,.056,.067,.003,x,ink]],{shape:.62,sides:hero?24:8})
    if(hero){
      for(let i=0;i<5;i++)oval(shoe,cream,x,.081+i*.009,-.147+i*.015,.045,.005,.006,.74)
      oval(shoe,accent,x,.086,.067,.036,.019,.009,.52)
      oval(shoe,accent,x+s*.054,.069,-.067,.008,.014,.061,.69)
      oval(shoe,cream,x,.066,-.163,.053,.013,.032,.77)
    }
    const sleeve=[
      [.838,.045,.046,.008,wx,ink],[.861,.049,.049,.008,wx,ink],[.875,.05,.05,.008,wx,accent],
      [.889,.056,.055,.009,wx],[.91,.061,.062,.009,wx],[.942,.06,.063,.009,wx],[.983,.064,.071,.009,wx],
      [1.036,.073,.077,.008,wx],[1.074,.069,.069,.008,wx],[1.094,.071,.072,.008,wx],[1.117,.068,.076,.008,wx],
      [1.141,.074,.079,.008,wx],[1.17,.071,.079,.006,wx],[1.223,.079,.085,.003,wx-s*.005],
      [1.261,.08,.085,0,wx-s*.012],[1.271,.081,.086,0,wx-s*.013,hero?blue:accent],
      [1.285,.082,.088,0,wx-s*.014,hero?blue:accent],[1.29,.083,.089,0,wx-s*.014],
      [1.304,.084,.09,0,wx-s*.015,accent],[1.343,.085,.092,-.003,wx-s*.018,accent],
      [1.35,.087,.093,-.003,wx-s*.02],[1.395,.088,.097,-.006,ax],[1.429,.075,.084,-.009,ax-s*.009],
      [1.457,.055,.066,-.009,ax-s*.021],[1.468,.029,.037,-.009,ax-s*.035]
    ]
    if(summer){
      sleeve.splice(0,13,[.833,.033,.034,.008,wx,skinColor],[.95,.047,.05,.008,wx,skinColor],
        [1.045,.057,.057,.008,wx,skinColor],[1.106,.043,.05,.008,wx,skinColor],
        [1.19,.059,.063,.008,wx,skinColor],[1.239,.058,.062,.002,wx-s*.009,skinColor],
        [1.24,.078,.083,.002,wx-s*.009])
      for(let row of sleeve)if(row[0]>1.29)row[5]=coat
    }
    loft(upper,coat,sleeve,{wrinkle:hero?.0035:0,blend:y=>[lower,clamp((1.165-y)/.12)]})
    if(hero)surface(palm,hand,s,-1,curl,tip)
    else oval(hand,skinColor,0+wx,.789,-.003,.034,.09,.046,.76)
    if(hero&&s===-1){
      loft(lower,ink,[[.823,.047,.047,.008,wx],[.849,.047,.047,.008,wx]],{sides:16})
      oval(lower,0xe4af6b,wx-.048,.836,.008,.01,.023,.023)
      oval(lower,ink,wx-.053,.836,.008,.009,.019,.019)
    }
  }
  const geometry=new THREE.BufferGeometry()
  const attr=(name,arr,size)=>geometry.setAttribute(name,new THREE.Float32BufferAttribute(arr,size))
  attr('position',p,3);attr('color',col,3);attr('uv',st,2);attr('skinWeight',weights,4)
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skin,4))
  geometry.setIndex(id);geometry.computeVertexNormals()
  return {geometry,bones,joints}
}

// Paired gyroscope rings and a floating light between the actor's palms.
function pulseCore(rival){
  const core=new THREE.Group(),rotor=new THREE.Group()
  const hot=rival?0xff3a64:0xff9526
  const enamel=new THREE.MeshStandardMaterial({color:0xe2e0d6,metalness:.56,roughness:.26})
  const black=new THREE.MeshStandardMaterial({color:0x141b2c,metalness:.43,roughness:.4})
  const line=new THREE.MeshBasicMaterial({color:hot,toneMapped:false})
  function add(parent,g,m,z){
    const part=new THREE.Mesh(g,m)
    part.position.z=z;parent.add(part)
    return part
  }
  add(core,new THREE.IcosahedronGeometry(.078,1),black,.047)
  add(core,new THREE.TorusGeometry(.078,.012,6,28),enamel,-.008)
  add(core,new THREE.TorusGeometry(.079,.005,6,28),line,-.022)
  rotor.position.z=-.118
  core.add(rotor)
  add(rotor,new THREE.TorusGeometry(.077,.009,6,36),black,0).rotation.x=.53
  add(rotor,new THREE.TorusGeometry(.079,.005,6,36),line,0).rotation.y=-.52
  add(rotor,new THREE.IcosahedronGeometry(.052,1),new THREE.MeshBasicMaterial({color:0xfff5ce,toneMapped:false}),0)
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),fill=g.createRadialGradient(32,32,0,32,32,32)
  fill.addColorStop(0,'white');fill.addColorStop(.29,'#ffffffcc');fill.addColorStop(.55,'#ffffff48');fill.addColorStop(1,'#ffffff00')
  g.fillStyle=fill;g.fillRect(0,0,64,64)
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),color:hot,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}))
  sprite.position.z=-.118;core.add(sprite)
  core.position.set(0,.354,-.616)
  core.updatePulse=(t,aim)=>{
    core.visible=aim>.61
    const s=clamp((aim-.61)*3.7)
    core.scale.setScalar(s)
    rotor.rotation.z=t*7.3
    sprite.scale.setScalar(.365+.076*cos(39*t))
  }
  return core
}

function groundContact(root){
  const c=document.createElement('canvas')
  c.width=c.height=64
  const g=c.getContext('2d'),fade=g.createRadialGradient(32,32,0,32,32,32)
  fade.addColorStop(0,'#0d0b15f0')
  fade.addColorStop(.38,'#0d0b15d0')
  fade.addColorStop(.68,'#0d0b1540')
  fade.addColorStop(1,'#0d0b1500')
  g.fillStyle=fade;g.fillRect(0,0,64,64)
  const map=new THREE.CanvasTexture(c)
  const plane=new THREE.PlaneGeometry(.33,.52)
  return [0,1].map(()=>{
    const foot=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
    foot.rotation.x=-PI/2
    root.add(foot)
    return foot
  })
}

export async function loadPeople(){
  const cache=new Map()
  const bodyMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.015})
  const heroMaterial=bodyMaterial.clone();heroMaterial.map=fabric()
  return function actor(kind='hero',seed=0){
    const hero=kind==='hero',rival=kind==='rival',v=hero||rival?0:abs(seed|0)%12
    const key=kind+v
    if(!cache.has(key))cache.set(key,buildBody(kind,v))
    const {geometry,bones,joints}=cache.get(key)
    const root=new THREE.Group()
    const body=new THREE.SkinnedMesh(geometry,hero?heroMaterial:bodyMaterial)
    body.castShadow=true;body.receiveShadow=true
    const rig=bones.map(()=>new THREE.Bone())
    bones.forEach(({x,y,z,parent},i)=>{
      const a=bones[parent]
      if(a){
        rig[parent].add(rig[i])
        rig[i].position.set(x-a.x,y-a.y,z-a.z)
      }else{
        body.add(rig[i]);rig[i].position.set(x,y,z)
      }
    })
    body.bind(new THREE.Skeleton(rig))
    body.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.92,0),1.3)
    if(!hero&&!rival){
      const w=(v%2===0?.85:1.02)*(.94+.08*sin(seed))
      body.scale.set(w,.953+.048*sin(seed*9),w)
    }
    root.add(body)
    const feet=hero?groundContact(root):null
    const [hip,spine,head]=rig
    const hand=new THREE.Group()
    const core=hero||rival?pulseCore(rival):null
    if(core){
      spine.add(core)
      core.add(hand);hand.position.set(0,0,-.205)
    }else{
      rig[joints[1].hand].add(hand);hand.position.set(0,-.16,-.013)
    }
    let t=seed*.563,phase=seed*2.1,active=0,run=0,aim=0
    const update=(dt,speed=0,action=false,jump=0)=>{
      const approach=1-Math.exp(-dt*14)
      active+=(clamp(speed/1.25)-active)*approach
      run+=(clamp((speed-2.25)/3)-run)*approach
      aim+=((action?1:0)-aim)*(1-Math.exp(-dt*23))
      t+=dt
      core?.updatePulse(t,aim)
      const pace=min(1.94,speed/(1.47+run*1.55))
      phase=(phase+dt*twopi*pace)%twopi
      const airborne=hero?clamp(jump*1.45):0
      const swing=sin(phase)*active*(1-airborne)
      const bounce=active*((.04+.043*run)*sin(phase)**2+.003)*(1-airborne)
      hip.position.y=.937-bounce
      hip.rotation.y=swing*.095
      hip.position.x=active*.019*cos(phase)
      spine.rotation.set(-run*.182-active*.066-.015+.009*cos(t*2.7),-swing*.204+sin(t*1.44)*.014,.024*active*cos(phase))
      head.rotation.set(run*.16+active*.047+.012*cos(t*3.2),swing*.09+sin(t*.82)*.089*(1-active)*(1-aim),.012*sin(t))
      for(let {s,thigh,calf,shoe,upper,lower,hand:h,curl,tip} of joints){
        const step=s*swing,air=max(0,-s*cos(phase))*active*(1-airborne)
        const lift=air*(.16+.23*run)+airborne*(.253+s*.068)
        const reach=step*(.276+.106*run)+air*.073*run-airborne*(.018+s*.234)
        if(feet){
          const foot=feet[s>0?1:0]
          foot.visible=lift<.21&&jump<.028
          foot.position.set(s*.12+hip.position.x,.014,reach-.059)
          foot.material.opacity=.62*clamp(1-lift*4.65)
          foot.rotation.z=-s*.08
        }
        const height=.848-bounce-lift
        const d=min(.85099,Math.hypot(height,reach))
        const theta=Math.atan2(-reach,height),knee=Math.acos((d*d-.435**2-.416**2)/(2*.435*.416))
        const leg=theta+Math.atan2(.416*sin(knee),.435+.416*cos(knee))
        rig[thigh].rotation.set(leg,0,s*(.026+.012*(1-active)))
        rig[calf].rotation.x=-knee
        rig[shoe].rotation.set((knee-leg)-air*(.44+run*.61),-.08*s,0)
        const pump=step*(.39+run*.48)-run*.47-.121
        const arm=rig[upper]
        arm.rotation.set((pump-airborne*s*.46)*(1-aim)+aim*(1.28+run*.21+.052*s),s*(.124+aim*.099),s*(.032+.027*active+.009*cos(t*3)+(.053+airborne*.49)*(1-aim)),'YXZ')
        rig[lower].rotation.set((.274+run*.91+active*.11)*(1-aim)+aim*(.65-s*.13),0,-s*(.11+aim*.063))
        rig[h].rotation.x=-.09-aim*.33
        if(hero){
          rig[curl].rotation.z=-s*(.34+run*.24+aim*.42)
          rig[tip].rotation.z=-s*(.29+run*.14+aim*.85)
        }
      }
    }
    update(0)
    return {root,update,hand}
  }
}
