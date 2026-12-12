import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import sportModel from '../assets/fleet-sport.glb'
import patrolModel from '../assets/fleet-patrol.glb'
import sedanModel from '../assets/fleet-sedan.glb'
import taxiModel from '../assets/fleet-taxi.glb'
import vanModel from '../assets/fleet-van.glb'

// Local Blender meshes from the workspace's NeonHarbor (Vanta K7) and
// Breakwater (background cars). The airframe and all effects are built here.
const tau=Math.PI*2, V=T.Vector3
const sides=[-1,1], wheelIDs=['WheelFL','WheelFR','WheelRL','WheelRR']

function mesh(parent, geometry, material, x=0, y=0, z=0, shadow=true){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z)
  m.castShadow=m.receiveShadow=shadow
  parent.add(m)
  return m
}

function radialTexture(value){
  const n=128, pixels=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=value(Math.abs((x+.5)/n*2-1),Math.abs((y+.5)/n*2-1))
    pixels.set([255,255,255,Math.round(255*Math.min(1,a))],4*(y*n+x))
  }
  const map=new T.DataTexture(pixels,n,n)
  map.needsUpdate=true
  map.generateMipmaps=true
  map.minFilter=T.LinearMipMapLinearFilter
  map.magFilter=T.LinearFilter
  return map
}
function lightsAndShadows(){
  const glowMap=radialTexture((x,y)=>{
    const r=Math.hypot(x,y)
    return Math.max(0,(1-r)**3)*(1.15*Math.exp(-3*r)+.38)
  })
  const shade=radialTexture((x,y)=>{
    const d=Math.max(0,x-.38)**2+Math.max(0,y-.49)**2
    const tire=((x-.48)/.112)**2+((y-.45)/.12)**2
    return .61*Math.exp(-19*d)+.27*Math.exp(-49*d)+.3*Math.exp(-tire)
  })
  const shadowMat=new T.MeshBasicMaterial({map:shade,color:0x090912,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  const quad=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  let badge
  return {
    patrolBadge(){
      return badge??=new T.MeshStandardMaterial({map:decal(),roughness:.4})
    },
    contact(parent,w,l){
      mesh(parent,quad,shadowMat,0,.025,0,false).scale.set(w,1,l)
    },
    glow(parent,x,y,z,color,diameter,opacity){
      const mat=new T.SpriteMaterial({map:glowMap,color,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity,transparent:true})
      const spot=new T.Sprite(mat)
      spot.position.set(x,y,z)
      spot.scale.setScalar(diameter)
      parent.add(spot)
      return spot
    }
  }
}
function art(width,height,draw) {
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  draw(canvas.getContext('2d'),width,height)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function plateTexture(){
  return art(512,152,(c,w,h)=>{
    c.fillStyle='#f6c554'
    c.fillRect(0,0,w,h)
    c.fillStyle=c.strokeStyle='#151821'
    c.lineWidth=6
    c.strokeRect(7,7,w-14,h-14)
    c.fillRect(18,19,476,24)
    c.font='bold 23px Arial'
    c.textAlign='center'
    c.fillStyle='#fff6ba'
    c.fillText('L U O X I    •    P A C I F I C',256,40)
    c.fillStyle='#12172c'
    c.font='900 111px Arial'
    c.fillText('SUN–078',256,131,448)
    for(const x of [29,483]){
      c.beginPath(); c.arc(x,85,6,0,tau); c.fill()
    }
  })
}

function tintedGeometry(g,color){
  const col=new T.Color(color), n=g.attributes.position.count
  const a=new Float32Array(n*3)
  for(let i=0;i<a.length;i+=3) col.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  g.deleteAttribute('uv')
  return g
}

function prepareSport(source){
  // Keep the original wheel pivots, but collapse all the metal, tire and
  // caliper detail into one vertex-painted draw per wheel.
  const wheelMaterial=new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.39})
  for(const id of wheelIDs){
    const wheel=source.getObjectByName(id), parts=[]
    wheel.traverse(m=>{
      if(!m.isMesh)return
      const mat=m.material
      const color={'Ionic Cobalt':0xff5523,'Tire':0x17191e,'Alloy':0xd1c2ab}[mat.name]??mat.color
      parts.push(tintedGeometry(m.geometry.clone(),color))
    })
    wheel.clear()
    mesh(wheel,mergeGeometries(parts),wheelMaterial)
  }
  source.traverse(m=>{
    if(!m.isMesh)return
    m.castShadow=m.receiveShadow=true
    const mat=m.material
    switch(mat.name){
      case 'Ionic Cobalt':
        m.material=new T.MeshPhysicalMaterial({name:'Vermilion',color:0xff380a,metalness:.31,roughness:.245,
          emissive:0xff2400,emissiveIntensity:.068,clearcoat:1,clearcoatRoughness:.095})
        break
      case 'Oxford Blue': mat.color.setHex(0x8d180d);break
      case 'Canopy':
        mat.color.setHex(0x11283a)
        mat.opacity=.89;mat.transparent=true;mat.depthWrite=false
        mat.roughness=.115;mat.metalness=.45
        mat.side=T.DoubleSide;mat.forceSinglePass=true
        m.castShadow=false
        break
      case 'Carbon':mat.color.setHex(0x11141c);mat.roughness=.33;break
      case 'Arcs':mat.emissive.setHex(0xffb454);mat.color.setHex(0xffb454);mat.emissiveIntensity=.95;break
      case 'Caliper':mat.color.setHex(0xffad12);break
      case 'Headlamps':mat.emissive.setHex(0xfff3dd);mat.emissiveIntensity=4.6;break
      case 'Stop':mat.color.setHex(0xe21c26);mat.emissive.setHex(0xff1425);mat.emissiveIntensity=1.45;break
    }
  })
  // Keep the two tiny metal door badges facing the right way after the swap.
  source.updateMatrixWorld(true)
  source.traverse(m=>{
    if(!m.isMesh||m.material.name!=='Machined silver')return
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+m.matrixWorld.elements[12]
      const y=p.getY(i)+m.matrixWorld.elements[13]
      const z=p.getZ(i)+m.matrixWorld.elements[14]
      if(Math.abs(x)>.79&&y>.31&&y<.452&&z>-.664&&z<-.515){
        p.setX(i,p.getX(i)+Math.sign(x)*.004)
        p.setZ(i,p.getZ(i)-2*(z+.589))
        m.material.side=T.DoubleSide
      }
    }
  })
  // The donor coupe had right-hand drive. The driver in Sunline enters on
  // the left, so mirror the cabin assembly but keep the registration readable.
  const exterior=new T.Group(),map=plateTexture()
  source.scale.x=-1
  exterior.add(source)
  mesh(exterior,new T.PlaneGeometry(.466,.141),new T.MeshStandardMaterial({map,roughness:.35,emissiveMap:map,emissive:0x353535}),0,.395,2.368,false)
  const barrel=new T.CylinderGeometry(.052,.058,.105,16,1,true).rotateX(Math.PI/2)
  const rim=new T.TorusGeometry(.052,.009,6,16)
  const trim=new T.MeshStandardMaterial({color:0x8c939a,metalness:.78,roughness:.3,side:T.DoubleSide})
  const dark=new T.MeshBasicMaterial({color:0x020307})
  for(const s of sides){
    mesh(source,barrel,trim,s*.532,.226,2.302)
    mesh(source,rim,trim,s*.532,.226,2.356)
    mesh(source,new T.CircleGeometry(.047,16),dark,s*.532,.226,2.345)
  }
  return exterior
}
function driver(){
  // Simplified seated silhouette, only seen through smoked glass or as the
  // door closes. Anchors are the K7's seat centre and steering wheel rim.
  const parts=[],shirt=0xedeeef, hair=0x100e1a, skin=0xaa7357, jeans=0x192333
  function ell(x,y,z,w,h,d,color){
    const g=new T.SphereGeometry(1,14,10).scale(w,h,d).translate(x-.425,y,z)
    parts.push(tintedGeometry(g,color))
  }
  function sleeve(a,b,r,r2,color){
    const direction=new V(...b).sub(new V(...a))
    const g=new T.CylinderGeometry(r2,r,direction.length(),12)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),direction.normalize()))
    g.translate((a[0]+b[0])*.5-.425,(a[1]+b[1])*.5,(a[2]+b[2])*.5)
    parts.push(tintedGeometry(g,color))
  }
  ell(0,.68,.188,.19,.295,.126,shirt)
  ell(0,.91,.239,.087,.098,.08,skin)
  ell(0,1.069,.217,.096,.135,.116,skin)
  ell(0,1.134,.238,.106,.103,.127,hair)
  ell(0,1.081,.296,.098,.099,.073,hair)
  ell(0,1.041,.105,.016,.031,.021,skin)
  ell(0,1.003,.115,.027,.004,.006,0x633930)
  sleeve([-.027,1.069,.093],[.027,1.069,.093],.006,.006,hair)
  for(const s of sides){
    ell(s*.043,1.067,.107,.044,.027,.017,0x101727)
    sleeve([s*.081,1.074,.102],[s*.1,1.07,.221],.005,.005,hair)
    ell(s*.095,1.044,.212,.016,.031,.017,skin)
    const at=t=>[s*(.163+.072*t),.861-.195*t,.185-.237*t]
    const wrist=[s*.147,.784,-.342]
    ell(...at(0),.084,.087,.095,shirt)
    sleeve(at(0),at(.19),.084,.08,shirt)
    sleeve(at(.19),at(.31),.081,.08,0xdf2524)
    sleeve(at(.31),at(.39),.08,.078,0x3851a1)
    sleeve(at(.39),at(1),.078,.067,shirt)
    ell(...at(1),.068,.067,.067,shirt)
    sleeve(at(1),wrist,.067,.041,shirt)
    ell(...wrist,.046,.053,.054,skin)
    sleeve([s*.092,.476,.18],[s*.092,.527,-.292],.083,.071,jeans)
    sleeve([s*.092,.527,-.292],[s*.092,.218,-.578],.07,.052,jeans)
    ell(s*.092,.215,-.619,.061,.049,.097,0x222530)
  }
  const person=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.7}))
  person.receiveShadow=true
  person.visible=false
  return person
}
function sportCar(model,fx){
  const root=model.clone(true),wheels=wheelIDs.map(name=>root.getObjectByName(name))
  const seated=driver()
  root.add(seated)
  const panel=root.getObjectByName('Scissor')
  const lamps=[]
  root.traverse(m=>{if(m.isMesh && m.material.name==='Stop')lamps.push(m.material=m.material.clone())})
  fx.contact(root,3.56,6.26)
  const glows=sides.map(s=>{
    fx.glow(root,s*.6,.542,-2.371,0xfff5db,1.25,.48)
    const light=fx.glow(root,s*.57,.653,2.38,0xff0a0d,1.62,.38)
    light.scale.y=.79
    return light
  })
  let yaw=0,spin=0,door=0,desired=0
  return {
    root,
    setDoor(amount){desired=T.MathUtils.clamp(amount,0,1)},
    update(dt,speed=0,steering=0,braking=false,time=0,occupied=false){
      seated.visible=Boolean(occupied)
      spin=(spin-speed*dt/.363)%tau
      yaw+=(steering*.48-yaw)*(1-Math.exp(-11*dt))
      for(let i=0;i<4;i++)wheels[i].rotation.set(spin,i<2?-yaw:0,0,'YXZ')
      if(Math.abs(speed)>1.2)desired=0
      door+=(desired-door)*(1-Math.exp(-10*dt))
      const angle=T.MathUtils.smoothstep(door,.08,1),offset=T.MathUtils.smoothstep(door,0,.55)
      panel.position.set(.897+.13*offset,.766+.024*angle,-.77)
      panel.rotation.set(-1.113*angle,.215*offset,.10*offset,'YXZ')
      for(const m of lamps)m.emissiveIntensity=braking?6:1.45
      for(const g of glows)g.material.opacity=braking?1:.36
    }
  }
}

// Bake a car into a single indexed mesh. Pivot attributes let the vertex
// shader spin and steer each wheel independently, without four more draws.
function prepareTraffic(source,kind){
  const pieces=[]
  const paintCodes=kind==='sedan'?[0x329999,0x17515d,0x9bdbce]:
    kind==='van'?[0xd3e3dc,0x829fab,0x207977]:[]
  source.traverse(m=>{
    if(!m.isMesh)return
    const wheel=m.name.startsWith('Wheel')
    const g=m.geometry.clone(),p=g.attributes.position,c=g.attributes.color
    const pivot=new Float32Array(p.count*3),flags=new Float32Array(p.count*2)
    const col=new T.Color()
    for(let i=0;i<p.count;i++){
      if(wheel){m.position.toArray(pivot,i*3);continue}
      const rgb=col.fromBufferAttribute(c,i).getHex()
      const paint=paintCodes.indexOf(rgb)
      if(paint>=0)flags[2*i]=[1,.48,1.34][paint]
      if(p.getZ(i)<-2 && rgb===0xfff1c5)flags[2*i+1]=1
      if(p.getZ(i)>2 && rgb===0xff3039)flags[2*i+1]=2
      if(p.getY(i)>1.62 && kind==='patrol')flags[2*i+1]=p.getX(i)<0?3:4
      if(p.getY(i)>1.62 && kind==='taxi' && rgb===0xffb028)flags[2*i+1]=5
      if(kind==='patrol' && rgb===0x20446d)c.setXYZ(i,.009,.018,.039)
    }
    g.setAttribute('axle',new T.BufferAttribute(pivot,3))
    g.setAttribute('livery',new T.BufferAttribute(flags,2))
    g.translate(m.position.x,m.position.y,m.position.z)
    pieces.push(g)
  })
  return mergeGeometries(pieces)
}

const paintOptions=[0x2c737c,0xd6c3b0,0x4c5566,0x832534,0x2f4e84,0x191e2a,0xce6623,0xf3f1e5]
function trafficCar(geo,kind,seed,fx){
  const root=new T.Group(), cop=kind==='patrol', van=kind==='van'
  const state=new T.Vector4()
  const tint=van?[0xb8d1cc,0x808798,0xe8e4d2,0x345566][Math.abs(seed|0)%4]:paintOptions[Math.abs(seed|0)%paintOptions.length]
  const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.33})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.motion={value:state}
    shader.uniforms.enamel={value:new T.Color(tint)}
    shader.vertexShader=`
      attribute vec3 axle;
      attribute vec2 livery;
      uniform vec4 motion;
      uniform vec3 enamel;
      varying vec3 bulb;
      vec3 roll(vec3 p) {
        if(axle.y>0.0){
          float s=sin(motion.x), c=cos(motion.x);
          p.yz=mat2(c,s,-s,c)*p.yz;
          if(axle.z<0.0){
            s=sin(motion.y);c=cos(motion.y);
            p.xz=mat2(c,-s,s,c)*p.xz;
          }
        }
        return p;
      }
    `+shader.vertexShader
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=roll(normal);')
      .replace('#include <begin_vertex>',`
        vec3 transformed=roll(position-axle)+axle;
        if(livery.x>0.0)vColor.rgb=enamel*livery.x;
        bulb=vec3(0.0);
        if(livery.y==1.0)bulb=vec3(2.6,2.05,1.6);
        if(livery.y==2.0)bulb=vec3(1.0,.015,.02)*motion.z;
        if(livery.y==3.0)bulb=vec3(5.,.015,.016)*motion.w;
        if(livery.y==4.0)bulb=vec3(.012,.3,6.)*(1.-motion.w);
        if(livery.y==5.0)bulb=vec3(1.2,.42,.05);
      `)
    shader.fragmentShader='varying vec3 bulb;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=bulb;')
  }
  mesh(root,geo,mat)
  fx.contact(root,3.58,van?6.86:5.98)
  const glows=cop?sides.map(s=>fx.glow(root,s*.348,1.75,-.07,s===-1?0xff0d18:0x116aff,2.6,1)):null
  if(cop){
    const sideLabel=new T.PlaneGeometry(1.52,.273)
    for(const s of sides)mesh(root,sideLabel,fx.patrolBadge(),s*.953,.594,0,false).rotation.y=s*Math.PI/2
  }
  return {root,update(dt,speed=0,steering=0,braking=false,time=0){
    state.x=(state.x-speed*dt/(van?.38:.34))%tau
    state.y=steering*.43;state.z=braking?4:.56
    if(cop){
      state.w=(time*2.25+seed*.153)%1<.5?1:0
      glows[0].material.opacity=state.w
      glows[1].material.opacity=1-state.w
    }
  }}
}

// Air unit LX-08. Cross sections go from nose to tail. Radius is measured
// from the offset spine; the broad doors use a flatter cross section.
const sections=[
  [-3.10,-.32,.02,.02],[-3.02,-.32,.39,.24],[-2.85,-.31,.68,.45],
  [-2.65,-.26,.81,.59],[-2.29,-.14,.92,.76],[-1.88,-.04,.986,.905],
  [-1.46,0,1.024,.98],[-1.03,.005,1.03,1.02],[.77,.005,1.03,1.02],
  [1.19,.025,1.015,.989],[1.51,.078,.937,.87],[1.83,.165,.816,.734],
  [2.17,.24,.644,.525],[2.56,.29,.46,.41],[3.08,.34,.308,.29],
  [4.95,.61,.197,.20],[6.46,.829,.146,.145],[6.93,.90,.113,.129],[7.06,.918,.01,.02]
]
function hull(z,degrees,offset=0){
  let k=0
  while(k<sections.length-2 && z>sections[k+1][0])k++
  const a=sections[k], b=sections[k+1], t=(z-a[0])/(b[0]-a[0])
  const at=i=>a[i]+(b[i]-a[i])*t
  const f=degrees*Math.PI/180, power=.735+.265*Math.min(1,Math.max(0,Math.abs(z)-1))
  const flat=x=>Math.sign(x)*Math.abs(x)**power
  return [(at(2)+offset)*flat(Math.sin(f)),at(1)+(at(3)+offset)*flat(Math.cos(f)),z]
}
function loft(point,u,v){
  const geo=new T.BufferGeometry(),pos=[],tri=[]
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
    const k=pos.length/3
    pos.push(...point(i/u,j/v))
    if(i<u && j<v)tri.push(k,k+v+1,k+1,k+1,k+v+1,k+v+2)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  return geo
}
function decal(civilian=false){
  return art(768,144,(c,w,h)=>{
    c.fillStyle='#f3f1df'
    c.fillRect(0,0,w,h)
    c.fillStyle='#12284a'
    c.font='italic 900 142px Arial'
    c.fillText(civilian?'GULL':'POLICE',14,125,558)
    c.fillStyle=civilian?'#038da8':'#19447d'
    c.fillRect(592,16,157,111)
    c.fillStyle='#fff6e9'
    c.font='italic 900 105px Arial'
    c.fillText(civilian?'H6':'08',611,110,131)
  })
}
function airframe(civilian=false){
  const group=new T.Group(),parts=[],windows=[]
  const navy=civilian?0x00acc6:0x122343,dark=0x141c2a, white=0xf5f3e5, highlight=civilian?0xff8d2b:0x499ac0,metal=0x8394a4,orange=0xffab00
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.365,metalness:.26,side:T.DoubleSide})
  const glass=new T.MeshStandardMaterial({color:0x173143,roughness:.13,metalness:.48,side:T.DoubleSide})
  function add(geo,col){
    parts.push(tintedGeometry(geo.index?geo.toNonIndexed():geo,col))
  }
  function ball(pos,dim,col){
    add(new T.SphereGeometry(1,20,13).scale(...dim).translate(...pos),col)
  }
  function box(p,dim,col,rot=[0,0,0]){
    const g=new T.BoxGeometry(...dim)
    g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(...p)
    add(g,col)
  }
  function pipe(a,b,r,col,r2=r){
    const dir=new V(...b).sub(new V(...a))
    const g=new T.CylinderGeometry(r2,r,dir.length(),10)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()))
    g.translate(...a.map((v,k)=>(v+b[k])/2))
    add(g,col)
  }
  // Main hull, horizon bands and striped tail boom.
  const sample=(arr,q)=>{
    const d=q*(arr.length-1), i=Math.min(arr.length-2,Math.floor(d))
    return T.MathUtils.lerp(arr[i],arr[i+1],d-i)
  }
  const zs=sections.map(s=>s[0])
  const body=(i,j)=>hull(sample(zs,i),j*360)
  add(loft(body,zs.length-1,64),navy)
  const markings=new T.MeshStandardMaterial({map:decal(civilian),roughness:.4})
  for(const s of sides){
    function band(start,end,angle0,angle1,color,offset) {
      const rows=[start,...zs.filter(z=>z>start && z<end),end]
      add(loft((i,j)=>hull(sample(rows,s<0?1-i:i),s*(angle0+j*(angle1-angle0)),offset),rows.length-1,9),color)
    }
    band(-3.01,6.45,90,132,white,.011)
    band(-3.01,6.45,128,133,highlight,.016)
    for(let i=0;i<3;i++)band(4.9+i*.44,5.08+i*.44,0,180,i===1?orange:white,.023)
    // Windshield and side windows, each inset in a dark rubber gasket.
    for(const [a,b,top,end] of [[-2.96,-1.54,2.7,98],[-1.46,-.49,29,92],[-.42,.66,29,92],[.73,1.389,31,88]]){
      const windshield=a<-2, steps=windshield?30:14
      function pane(border,offset){
        return loft((i,j)=>{
          if(s<0)i=1-i
          const z=T.MathUtils.lerp(a-border,b+border,i)
          const sideSweep=windshield?(j-.5)*.19*i:(.5-j)*(a>.7?.134:.04)
          const clip=Math.pow(Math.abs(2*i-1),10)*3.6
          return hull(z+sideSweep,s*T.MathUtils.lerp(top+clip-border*52,end-clip+border*52,j),offset)
        },steps,21)
      }
      add(pane(.031,.026),dark)
      windows.push(pane(0,.041))
    }
    // Curved livery patch follows the cabin rather than floating over it.
    const label=loft((u,v)=>hull((u-.5)*1.82*s,s*(97+v*18),.031),16,6)
    const uv=[]
    for(let i=0;i<=16;i++)for(let j=0;j<=6;j++)uv.push(1-i/16,1-j/6)
    label.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    mesh(group,label,markings)
    for(const z of [-1.5,-.455,1.43]){
      for(let a=94;a<142;a+=8)pipe(hull(z,s*a,.023),hull(z,(a+8)*s,.023),.008,dark)
    }
    for(const z of [-1.283,1.178])box([s*1.046,-.235,z],[.042,.048,.18],metal)
    // Turboshaft cowls and exhausts.
    ball([s*.39,.937,.66],[.425,.412,1.36],navy)
    ball([s*.4,1.093,-.402],[.286,.181,.258],dark)
    for(let i=0;i<7;i++)box([s*.769,1.056,.208+i*.079],[.033,.197,.042],dark,[.35,0,0])
    pipe([s*.403,1.037,1.36],[s*.459,1.081,1.921],.225,metal,.187)
    pipe([s*.459,1.081,1.916],[s*.459,1.083,1.934],.156,dark)
    // Twin skids, swept nose shoes and tube braces.
    pipe([s*1.081,-1.397,-1.94],[s*1.081,-1.397,1.602],.067,dark)
    pipe([s*1.081,-1.397,-1.94],[s*1.081,-1.331,-2.192],.067,dark)
    pipe([s*1.081,-1.331,-2.192],[s*1.077,-1.18,-2.372],.067,dark,.046)
    for(const z of [-1.12,1.15]){
      pipe([s*.45,-.619,z],[s*1.081,-1.386,z],.068,navy,.057)
      pipe([s*.51,-.733,z],[s*1.011,-1.359,z+.258],.033,dark)
      pipe([s*1.081,-1.397,z-.174],[s*1.081,-1.397,z+.21],.078,metal)
    }
    // Stabilizers.
    box([s*.626,.744,5.261],[1.232,.076,.416],navy,[0,-s*.156,s*.065])
    box([s*1.246,.795,5.36],[.045,.31,.399],white,[-.35,0,0])
    ball([s*1.24,.932,5.315],[.056,.055,.088],s===1?0x00cd9e:0xff2116)
  }
  // Swept vertical fin and protective tail skid.
  const tailProfile=[[-.702,6.512,.066,.258],[.73,6.419,.109,.44],[2.064,6.966,.065,.271],[2.23,7.04,.046,.204]]
  const fin=loft((u,v)=>{
    const f=i=>sample(tailProfile.map(a=>a[i]),u), t=tau*v
    return [f(2)*Math.sin(t),f(0),f(1)+f(3)*Math.cos(t)]
  },3,18)
  add(fin,navy)
  box([0,2.159,7.008],[.111,.121,.469],orange,[-.33,0,0])
  pipe([0,-.572,6.398],[0,-.933,6.918],.037,dark)
  pipe([0,1.128,.069],[0,1.791,.069],.103,metal)
  for(const y of [1.395,1.55,1.723])pipe([0,y,.069],[0,y+.079,.069],.241,dark)
  pipe([-.193,1.158,6.767],[.269,1.158,6.767],.1,metal)
  ball([0,-.864,-1.976],[.263,.251,.26],dark)
  // Radio antennas.
  for(const z of [1.42,2.01])pipe([0,-.445,z],[0,-1.01,z+.25],.026,dark,.009)
  mesh(group,mergeGeometries(parts),paint)
  mesh(group,mergeGeometries(windows),glass)
  return group
}

function rotor(parent,length,main){
  const hub=new T.Group(),pieces=[]
  hub.position.set(...(main?[0,1.814,.069]:[.257,1.158,6.767]))
  if(!main)hub.rotation.z=-Math.PI/2
  parent.add(hub)
  const count=main?4:3
  for(let i=0;i<count;i++){
    const angle=tau*i/count
    for(const [start,end,w,c] of [[0,.124,.022,0x6e7d85],[.117,.929,.042,0x111924],[.929,.956,.042,0xeeeacb],[.956,1,.042,0xf29b1b]]){
      const g=new T.BoxGeometry(length*(end-start),.009*length,length*w)
      g.rotateX(-.06)
      g.translate((end+start)*.5*length,0,0)
      g.rotateY(angle)
      pieces.push(tintedGeometry(g,c))
    }
  }
  const blades=mesh(hub,mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.48}))
  const blur=art(512,512,c=>{
    for(let n=0;n<count;n++){
      for(let i=0;i<22;i++){
        c.fillStyle='rgba(20,29,45,'+(1-i/22)**1.35*.18+')'
        c.beginPath()
        c.moveTo(256,256)
        c.arc(256,256,253,n*tau/count+i*.026,n*tau/count+(i+1.03)*.026)
        c.fill()
      }
    }
  })
  mesh(blades,new T.PlaneGeometry(length*2,length*2).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:blur,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),0,.003,0,false)
  return blades
}

function helicopter(template,fx){
  const root=template.clone(), main=rotor(root,5.29,true), tail=rotor(root,1.01,false)
  const marker=fx.glow(root,0,2.31,7.043,0xff2026,2,1)
  const lamp=fx.glow(root,0,-1.092,-2.041,0xfff8cf,2.5,1)
  const cone=new T.CylinderGeometry(.09,1,1,36,1,true)
  cone.translate(0,-.5,0)
  const beam=mesh(root,cone,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
    vertexShader:`
      varying float density;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float edge=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));
        density=(.024+.112*pow(uv.y,3.))*smoothstep(0.,.09,uv.y)*smoothstep(0.,.85,edge);
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      varying float density;
      void main(){gl_FragColor=vec4(1.,.935,.733,density);}
    `
  }),0,-1.055,-2.009,false)
  const floor=new T.MeshBasicMaterial({map:radialTexture((x,y)=>1-T.MathUtils.smoothstep(Math.hypot(x,y),.43,1)),
    color:0xffe7b0,opacity:.235,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const patch=mesh(root,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),floor,0,0,0,false)
  const point=new V(),down=new V(0,-1,0),q=new T.Quaternion()
  function aimAt(x,y,z){
    root.worldToLocal(point.set(x,y,z))
    patch.position.copy(point)
    root.getWorldQuaternion(q)
    patch.quaternion.copy(q.invert())
    point.sub(beam.position)
    const length=point.length(), radius=.115*length
    beam.scale.set(radius,length,radius)
    patch.scale.set(radius*2.5,1,radius*2.5)
    if(length>.01)beam.quaternion.setFromUnitVectors(down,point.normalize())
  }
  beam.scale.set(3,24,3)
  patch.position.set(0,-25,-2)
  patch.scale.set(7,1,7)
  return {root,aimAt,
   setBeam(on){beam.visible=patch.visible=lamp.visible=Boolean(on)},
   update(dt,speed=0,steering=0,braking=false,time=0,power=1){
    main.rotation.y=(main.rotation.y+dt*27.8*power)%tau
    tail.rotation.y=(tail.rotation.y-dt*64.3*power)%tau
    main.children[0].visible=tail.children[0].visible=power>.6
    marker.material.opacity=(time*1.45)%1<.18?1:.04
    lamp.material.opacity=.92+.08*Math.sin(time*24)
  }}
}

export async function loadFleet(){
  const loader=new GLTFLoader(),fx=lightsAndShadows()
  const records=await Promise.all(Object.entries({sport:sportModel,sedan:sedanModel,van:vanModel,taxi:taxiModel,patrol:patrolModel})
    .map(async([key,bytes])=>{
      const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
      return [key,key==='sport'?prepareSport(scene):prepareTraffic(scene,key)]
    }))
  const models=Object.fromEntries(records)
  const aircraft=[]
  return function makeVehicle(kind='sport',seed=0){
    if(kind==='sport')return sportCar(models.sport,fx)
    if(kind==='heli')return helicopter(aircraft[seed&1]??=airframe((seed&1)===1),fx)
    return trafficCar(models[kind],kind,seed,fx)
  }
}
