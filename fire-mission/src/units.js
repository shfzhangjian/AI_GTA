import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Original field-unit meshes, authored in metres with +Z forward. Rigid parts are
// packed into a single skinned draw. Locomotion is in place, driven by game time.
const V = THREE.Vector3, pi = Math.PI, half = pi / 2
const { sin, cos, sqrt, max, min } = Math
const palettes = new Map(), shapes = new Map(), rigs = new WeakMap()
const sides = [-1, 1]
const gunmetal = 0x383934, rubber = 0x282823, web = 0x554f3d, strap = 0x3f4032
const steel = 0x817d6b, black = 0x161914, glass = 0x31464a
const boxGeo = new THREE.BoxGeometry(), cushion = new RoundedBoxGeometry(1,1,1,1,.16)
const round = new THREE.SphereGeometry(1,9,6)
const color = new THREE.Color(), p = new V(), n = new V(), rot = new THREE.Quaternion(), euler = new THREE.Euler()
const down = new V(0,-1,0), up = new V(0,1,0)
const rand = (x,y) => {
  const h = Math.imul(x, 727) + Math.imul(y, 96827)
  const v = Math.imul(h ^ (h >>> 9), 0x1b873593)
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296
}

// Seamless shared field paint. The same noise adds subtle wear to non-camouflaged kit.
function paintMap(){
  const size = 512, data = new Uint8Array(size*size*4)
  const noise = (x,y,cells) => {
    const a = x*cells/size, b = y*cells/size, i = Math.floor(a), j = Math.floor(b)
    const xx = (i+1)%cells, yy = (j+1)%cells, u = a-i, v = b-j
    return (rand(i,j)*(1-u)+rand(xx,j)*u)*(1-v)+(rand(i,yy)*(1-u)+rand(xx,yy)*u)*v
  }
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const d = noise(x,y,6)*.51+noise(x,y,12)*.22+noise(x,y,29)*.17+noise(x,y,92)*.10
    const rgb = d<.36 ? [85,90,72] : d<.45 ? [153,130,99] : d<.53 ? [161,178,144] : d<.61 ? [193,194,154] : [237,218,176]
    const grain = 1 + (rand(x+1,y)-.5)*.38 + (noise(x,y,68)-.5)*.12
    const k = (x+y*size)*4
    for(let j=0;j<3;j++) data[k+j] = min(255,rgb[j]*grain)
    data[k+3]=255
  }
  const t = new THREE.DataTexture(data,size,size)
  t.minFilter=THREE.LinearMipmapLinearFilter
  t.magFilter=THREE.LinearFilter
  t.wrapS=t.wrapT=THREE.RepeatWrapping
  t.generateMipmaps=true
  t.needsUpdate=true
  return t
}
let intact, wreck, wool
function fieldMaterial(winterUniform=false){
  if(winterUniform){
    if(!wool){
      const size=512, pixels=new Uint8Array(size*size*4)
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const f=rand(x+11,y+103)
        const dye=171+sin(x*pi/2)*sin(y*pi/2)*12+f*43+rand(x>>3,y>>3)*11+rand(x>>1,y>>1)*13
        const k=(y*size+x)*4
        pixels[k]=pixels[k+1]=pixels[k+2]=dye
        pixels[k+3]=255
      }
      const fabric=new THREE.DataTexture(pixels,size,size)
      fabric.minFilter=THREE.LinearMipmapLinearFilter
      fabric.magFilter=THREE.LinearFilter
      fabric.wrapS=fabric.wrapT=THREE.RepeatWrapping
      fabric.generateMipmaps=fabric.needsUpdate=true
      wool=new THREE.MeshStandardMaterial({map:fabric,vertexColors:true,roughness:.94,metalness:0})
    }
    return wool
  }
  if(!intact){
    intact = new THREE.MeshStandardMaterial({map:paintMap(),vertexColors:true,roughness:.84,metalness:.12})
    wreck = intact.clone()
    wreck.color.set(0x74605a)
    wreck.roughness=1
  }
  return intact
}

function build(type, side, era, distant=false){
  const modern=era===true, winter=era==='chosin'
  const allied = side === 'blue'
  const volunteer=winter&&allied
  const base = winter ? (allied?0x847d64:0x6b704e) : allied ? (modern?0x939469:0x89875d) : (modern?0xac996e:0x988961)
  const trim = winter ? (allied?0x625b49:0x53563f) : allied?0x717455:0x867555
  const mark = winter?0xdddac7:allied?0x2e8397:0xbb5033
  const canvas = winter ? (allied?0x93886c:0x75795b) : allied?0x958e68:0xa28864
  const xyz=[],normals=[],colors=[],uv=[],indices=[],skin=[],weights=[],bones=[],pivots={}
  let bone
  const part = (name,x=0,y=0,z=0) => {
    bone = bones.length
    bones.push(name)
    pivots[name] = [x,y,z]
  }
  function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(distant&&max(w,h,d)<.095)return
    const start=xyz.length/3
    const att=g.attributes
    color.set(c)
    const painted = c===base||c===trim||c===canvas
    const freq = type==='soldier'&&winter?1.76:painted ? (modern ? (type==='soldier'?1.6:.25) : .095) : .04
    if(rx?.isQuaternion) rot.copy(rx)
    else rot.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    const wear = .9+rand(start+5,bone)*.2
    for(let i=0;i<att.position.count;i++){
      p.fromBufferAttribute(att.position,i)
      p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(rot)
      p.x+=x; p.y+=y; p.z+=z
      n.fromBufferAttribute(att.normal,i)
      n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(rot)
      const ao = (.89 + .11*n.y)*wear*(painted?1.25:1.48)
      colors.push(color.r*ao,color.g*ao,color.b*ao)
      xyz.push(p.x,p.y,p.z)
      normals.push(n.x,n.y,n.z)
      uv.push((p.x-.68*p.z+.19*p.y)*freq+bone*.17,(p.y+.44*p.z+.36*p.x)*freq+.15)
      skin.push(bone,0,0,0)
      weights.push(1,0,0,0)
    }
    if(g.index) for(const index of g.index.array) indices.push(start+index)
    else for(let i=0;i<att.position.count;i++) indices.push(start+i)
  }
  const box = (...args)=>add(boxGeo,...args)
  const bag = (...args)=>add(distant?boxGeo:cushion,...args)
  const oval = (...args)=>{if(!distant)add(round,...args)}
  const cyl = (c,x,y,z,r,h,rx=0,ry=0,rz=0,k=12,taper=1) => {
    if(distant){
      if(r<.031&&h<.22)return
      k=6
    }
    const key=k+'_'+taper
    if(!shapes.has(key)) shapes.set(key,new THREE.CylinderGeometry(taper,1,1,k))
    add(shapes.get(key),c,x,y,z,r,h,r,rx,ry,rz)
  }
  const rod = (c,a,b,r,k=7)=>{
    const v = new V().fromArray(b).sub(new V().fromArray(a))
    const len=v.length()
    const q = new THREE.Quaternion().setFromUnitVectors(up,v.normalize())
    cyl(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,q,0,0,k)
  }
  // Cross sections are [height, half-width, half-length, forward offset]. Hard shoulders on armour,
  // variable elliptical rings on clothing and rounded castings.
  function loft(c,sections,segments=10,armour=0,rx=0,folds=0){
    if(distant){
      if(sections.every(r=>r[1]<.046))return
      if(sections.length>4){
        const last=sections.length-1
        sections=[sections[0],sections[Math.round(last*.3)],sections[Math.round(last*.7)],sections[last]]
      }
      segments=6
      folds=0
    }
    const v=[], ii=[]
    const ring=armour?8:segments
    for(let i=0;i<sections.length;i++){
      const [y,a,b,z=0,x=0]=sections[i], cut=min(a*.9,b*.9,armour)
      if(armour){
        v.push(a-cut,y,b+z, -a+cut,y,b+z, -a,y,b-cut+z, -a,y,-b+cut+z, -a+cut,y,-b+z, a-cut,y,-b+z, a,y,-b+cut+z, a,y,b-cut+z)
      }else for(let j=0;j<ring;j++){
        const th = j*2*pi/ring
        const drape=folds*(sin(th*3+i*.5+bone)+.52*cos(th*4-bone*.47-i*.76))
        v.push(x+(a+drape*.36)*cos(th),y+drape+(folds*.5*sin(th+bone)*cos(i*.57)),(b+drape*.44)*sin(th)+z)
      }
      for(let j=0;i>0&&j<ring;j++){
        const a=(i-1)*ring+j,b=(i-1)*ring+(j+1)%ring
        ii.push(a,a+ring,b,b,a+ring,b+ring)
      }
    }
    const top=ring*(sections.length-1)
    for(let j=1;j<ring-1;j++) ii.push(0,j,j+1,top,top+j+1,top+j)
    let g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
    g.setIndex(ii)
    if(armour) g=g.toNonIndexed()
    g.computeVertexNormals()
    add(g,c,0,0,0,1,1,1,rx)
  }
  if(type==='soldier'){
    const cloth=(c,profile,folds=.006)=>loft(c,profile,12,0,0,folds)
    const stitch=(c,points,r=.0035)=>{
      for(let j=1;j<points.length;j++)rod(c,points[j-1],points[j],r,5)
    }
    part('torso')
    cloth(base,[[-.102,.184,.126],[-.084,.195,.139],[-.063,.193,.14],[-.037,.205,.148],[.01,.191,.138],[.04,.182,.128],[.078,.178,.128],[.113,.201,.152],[.13,.189,.135],[.15,.203,.146],[.223,.205,.142],[.318,.223,.148],[.387,.226,.151],[.441,.235,.138],[.48,.226,.126],[.526,.147,.102],[.558,.089,.086]],.009)
    loft(web,[[.04,.19,.142],[.052,.192,.143],[.093,.192,.147],[.102,.188,.141]],16)
    box(0x726854,0,.073,.148,.069,.052,.018)
    box(strap,0,.073,.155,.051,.038,.008)
    if(!modern){
      // Padded stand collar, button placket and two flapped breast pockets.
      cloth(trim,[[.444,.155,.116],[.489,.144,.127],[.523,.119,.133],[.555,.113,.115],[.572,.091,.102]],.004)
      cloth(canvas,[[.518,.123,.126],[.535,.126,.128],[.551,.122,.129]],.003)
      stitch(trim,[[.004,.089,.143],[.005,.269,.147],[.005,.379,.153],[.006,.479,.131]],.007)
      for(const y of [.164,.254,.347,.443])cyl(strap,.004,y,y>.404?.14:.15,.011,.009,half,0,0,7)
      for(const s of sides){
        bag(base,s*.092,.36,.131,.122,.114,.027,0,s*.25)
        bag(canvas,s*.095,.394,.142,.129,.038,.028,0,s*.25,-s*.056)
        cyl(trim,s*.092,.385,.157,.009,.008,half,s*.25,0,7)
      }
    }
    if(modern) bag(trim,0,.328,.065,.39,.332,.202)
    for(const s of sides){
      // Contoured webbing follows the upper arm and shoulder rather than a floating block.
      const band=modern?.032:.022
      stitch(web,[[s*.141,.368,-.147],[s*.132,.486,-.093],[s*.127,.532,-.038],[s*.128,.538,.027],[s*.135,.485,.096],[s*.146,.382,.128],[s*.153,.255,.12]],band)
      box(strap,s*.143,.431,.132,.066,.025,.016,.18,s*.25)
      bag(trim,s*.196,.068,-.05,.096,.13,.12)
      bag(trim,s*.191,.082,-.052,.104,.038,.134)
      bag(canvas,s*.104,.238,.178,.098,.164,.072)
      box(web,s*.104,.276,.213,.095,.029,.012)
      box(strap,s*.104,.222,.218,.019,.094,.011)
    }
    bag(trim,0,.228,.184,.097,.155,.067)
    box(strap,0,.263,.222,.089,.038,.016)
    cloth(canvas,[[.094,.111,.055,-.221],[.13,.163,.104,-.222],[.175,.192,.129,-.221],[.243,.184,.124,-.219],[.329,.177,.125,-.217],[.353,.19,.126,-.216],[.452,.178,.121,-.212],[.49,.151,.096,-.208],[.512,.098,.062,-.197]])
    cloth(trim,[[.125,.119,.047,-.287],[.154,.156,.077,-.283],[.193,.171,.081,-.277],[.312,.161,.088,-.281],[.355,.14,.073,-.276],[.369,.122,.059,-.273]],.004)
    cloth(base,[[.333,.163,.069,-.284],[.355,.174,.083,-.282],[.418,.182,.078,-.279],[.464,.159,.059,-.281],[.47,.145,.048,-.283]],.004)
    for(const s of sides) {
      box(strap,s*.092,.294,-.353,.024,.284,.013)
      box(strap,s*.092,.447,-.325,.024,.106,.013,.611)
      box(strap,s*.092,.131,-.327,.024,.081,.013,-.861)
      box(steel,s*.092,.327,-.363,.036,.032,.012)
      box(web,s*.092,.327,-.372,.023,.019,.009)
      box(trim,s*.092,.275,-.362,.019,.071,.008,-.093)
    }
    if(modern){
      box(strap,.182,.405,-.22,.085,.225,.088)
      rod(gunmetal,[.185,.5,-.22],[.187,.897,-.32],.005)
    } else {
      cyl(canvas,0,.514,-.223,.063,.4,0,0,half,14)
      for(const s of sides){
        cyl(strap,s*.122,.514,-.223,.066,.024,0,0,half)
        cyl(trim,s*.201,.514,-.223,.056,.006,0,0,half)
        cyl(canvas,s*.204,.514,-.223,.043,.008,0,0,half)
        cyl(trim,s*.209,.514,-.223,.023,.006,0,0,half)
      }
    }
    part('head')
    const skinTone=volunteer?0xb07d5f:0xb18569
    cyl(modern?strap:trim,0,.004,0,.073,.118)
    // Face narrows under the cheeks into the chin, with inset sockets and lips.
    loft(skinTone,[[.012,.031,.034,.064],[.021,.047,.051,.053],[.034,.061,.069,.035],[.054,.073,.083,.021],[.074,.079,.093,.011],[.092,.085,.101,.005],[.11,.084,.096,.002],[.123,.084,.098,.002],[.137,.085,.105,.003],[.159,.087,.105,.002],[.196,.084,.096],[.226,.067,.086],[.238,.031,.042]],16)
    if(modern) cloth(strap,[[.001,.074,.084,.027],[.039,.096,.099,.014],[.059,.093,.093,.014],[.078,.094,.105,.018],[.093,.092,.108,.014]],.003)
    else{
      cloth(trim,[[-.042,.094,.084],[-.007,.099,.102],[.008,.091,.091],[.021,.081,.089]],.004)
      oval(0x88523e,0,.051,.104,.026,.005,.004)
      oval(0x724331,0,.045,.104,.022,.002,.003)
      oval(0xc2896a,0,.041,.104,.021,.004,.005)
    }
    for(const s of sides){
      oval(0x9f694e,s*.081,.093,-.007,.014,.031,.018,-.144)
      oval(0x8b5841,s*.031,.111,.09,.023,.011,.008,0,s*.35)
      oval(0x5a3e30,s*.032,.119,.094,.023,.005,.006,0,s*.338,.103*s)
      oval(0x403027,s*.032,.106,.096,.014,.003,.004,0,s*.309)
      oval(0x372b25,s*.028,.105,.097,.004,.005,.004)
      if(!volunteer) stitch(web,[[s*.087,.154,.012],[s*.078,.077,.04],[s*.062,.024,.044],[s*.027,.011,.062]],.01)
      if(modern){
        bag(rubber,.089*s,.115,-.022,.061,.119,.082)
        cyl(trim,.114*s,.115,-.02,.044,.019,0,0,half)
        bag(gunmetal,s*.045,.122,.104,.088,.049,.031,0,s*.25)
        box(glass,s*.045,.123,.12,.071,.032,.011,0,s*.25)
      }
    }
    loft(skinTone,[[.069,.012,.014,.099],[.076,.019,.017,.108],[.084,.015,.022,.107],[.091,.012,.016,.107],[.111,.011,.011,.099],[.128,.008,.009,.097]],9)
    if(volunteer){
      // Lined earflaps, crown seam and folded forehead panel of a winter cap.
      cloth(trim,[[.131,.107,.117],[.148,.112,.122],[.184,.118,.121]],.002)
      cloth(base,[[.145,.113,.125],[.189,.119,.129],[.215,.116,.124],[.229,.107,.117],[.247,.079,.099],[.254,.049,.061],[.255,.01,.015]],.003)
      cloth(base,[[.028,.069,.041,-.071],[.061,.096,.069,-.06],[.125,.106,.071,-.061],[.168,.113,.067,-.057]],.004)
      stitch(trim,[[0,.212,.119],[0,.238,.109],[0,.256,.056],[0,.258,.01],[0,.255,-.064],[0,.24,-.107],[0,.207,-.125]],.0024)
      for(const s of sides){
        cloth(0x564d3d,[[.022,.012,.019,-.003,s*.089],[.035,.017,.04,-.006,s*.09],[.07,.021,.065,-.021,s*.095],[.12,.022,.085,-.031,s*.098],[.171,.018,.081,-.031,s*.101],[.18,.016,.061,-.033,s*.105]],.002)
        cloth(base,[[.026,.008,.013,-.008,s*.095],[.037,.014,.03,-.009,s*.099],[.071,.016,.053,-.019,s*.106],[.123,.021,.081,-.032,s*.104],[.167,.022,.076,-.026,s*.107],[.19,.016,.064,-.026,s*.106],[.196,.01,.043,-.026,s*.103]],.002)
        stitch(trim,[[s*.111,.179,.036],[s*.117,.121,.04],[s*.114,.074,.026],[s*.108,.044,.014],[s*.096,.026,-.014]],.0028)
        stitch(trim,[[s*.096,.027,.003],[s*.074,.012,.037],[s*.061,.004,.079]],.005)
        cyl(trim,s*.126,.132,-.021,.009,.008,0,0,half,7)
      }
      cloth(0x6c6250,[[.139,.077,.025,.097],[.16,.091,.035,.093],[.181,.089,.031,.098],[.194,.081,.022,.098],[.199,.056,.019,.102]],.001)
      loft(trim,[[.137,.072,.044,.114],[.143,.087,.051,.103],[.149,.079,.041,.105]],14)
    }else{
      loft(base,[[.145,.13,.151,.002],[.184,.131,.151],[.242,.112,.132],[.278,.067,.078],[.285,.028,.039]],14)
      loft(strap,[[.142,.133,.153,.001],[.156,.134,.154,.001]],14)
    }
    if(modern){
      box(web,0,.192,.141,.062,.065,.021,-.27)
      box(gunmetal,0,.187,.156,.04,.042,.017,-.27)
      rod(gunmetal,[-.119,.105,.003],[-.067,.048,.139],.006)
      oval(rubber,-.059,.049,.138,.022,.013,.012)
    } else if(!volunteer) {
      loft(trim,[[.139,.146,.179,.006],[.151,.139,.164,.006]],14)
    }
    for(const s of sides){
      part('thigh'+s)
      cloth(base,[[-.485,.049,.052],[-.448,.078,.077],[-.417,.081,.086],[-.39,.084,.093],[-.369,.079,.085],[-.351,.092,.102],[-.325,.087,.086],[-.279,.097,.106],[-.211,.1,.103],[-.181,.102,.112],[-.139,.098,.106],[-.107,.106,.111],[-.062,.109,.111],[.021,.099,.09]],.012)
      if(modern){
        bag(trim,.081*s,-.195,.015,.066,.147,.134)
        box(canvas,.112*s,-.158,.015,.018,.043,.142)
      }
      part('shin'+s)
      cloth(base,[[-.406,.051,.051],[-.34,.053,.056],[-.321,.058,.06],[-.29,.063,.062],[-.273,.061,.06],[-.193,.067,.069,-.008],[-.135,.074,.075,-.011],[-.109,.077,.086,-.008],[-.089,.086,.091],[-.075,.078,.082],[-.051,.084,.09],[.017,.08,.083],[.046,.064,.064]],.007)
      if(volunteer){
        for(let i=0;i<5;i++){
          const r=.065+i*.004, y=-.347+i*.044
          cloth(i%2?0x68614e:trim,[[y-.017,r,r,-.007],[y-.007,r+.006,r+.006,-.007],[y+.046,r+.003,r+.004,-.007]],.004)
        }
        stitch(trim,[[s*.082,-.118,.006],[s*.096,-.14,.015],[s*.094,-.192,.025]],.008)
      }
      if(modern){
        bag(web,0,-.014,.068,.136,.154,.063)
        bag(strap,0,-.006,.092,.105,.117,.029)
      }
      part('boot'+s)
      const shoe=volunteer?0x464339:web
      loft(rubber,[[-.104,.063,.128,.055],[-.097,.069,.138,.055],[-.078,.071,.141,.055],[-.071,.069,.14,.055]],14)
      loft(shoe,[[-.075,.068,.138,.055],[-.051,.071,.138,.056],[-.034,.069,.134,.055],[-.013,.067,.109,.037],[.005,.065,.084,.011],[.033,.063,.069,0],[.069,.064,.064,-.005],[.083,.067,.067,-.005],[.09,.062,.064,-.005]],14)
      oval(shoe,0,-.043,.124,.067,.039,.066,-.104)
      for(let i=0;i<4;i++)rod(strap,[-.035,.003+i*.014,.093-i*.007],[.035,.009+i*.014,.086-i*.007],.004,5)
      part('upper'+s)
      cloth(base,[[-.348,.059,.064],[-.315,.076,.072],[-.298,.073,.064],[-.267,.08,.077],[-.244,.072,.075],[-.209,.086,.082],[-.186,.078,.08],[-.14,.085,.083],[-.101,.087,.091],[-.082,.082,.084],[-.054,.092,.094],[-.021,.096,.1],[.012,.092,.089],[.043,.078,.079],[.067,.056,.057],[.077,.026,.028]],.008)
      if(!winter) cloth(mark,[[-.162,.09,.091],[-.121,.092,.093]],.002)
      part('fore'+s)
      cloth(base,[[-.243,.05,.047],[-.212,.067,.066],[-.188,.061,.059],[-.158,.071,.067],[-.137,.065,.068],[-.102,.079,.077],[-.067,.071,.069],[-.033,.082,.081],[.009,.081,.073],[.042,.074,.069],[.059,.051,.058]],.008)
      cloth(trim,[[-.267,.046,.049],[-.258,.051,.055],[-.216,.053,.056],[-.21,.062,.063]],.003)
      loft(web,[[-.354,.027,.033,.011],[-.336,.043,.044,.008],[-.307,.047,.05,.003],[-.28,.044,.045,-.002],[-.252,.038,.036,-.002]],9)
      oval(web,-s*.037,-.298,.028,.024,.039,.019,.553,s*.09,-s*.258)
      for(let i=0;i<4;i++)oval(i%2?web:0x4a483a,.003,-.337+.002*i,-.027+i*.023,.041,.019,.014,0,0,s*.179)
    }
    part('rifle')
    const stock = modern?gunmetal:0x79523a
    box(stock,0,-.021,-.158,.057,.097,.224,.09)
    box(rubber,0,-.034,-.265,.061,.137,.033)
    box(gunmetal,0,.008,.027,.066,.089,.233)
    if(modern) box(gunmetal,0,-.066,-.016,.046,.114,.054,.32)
    else {
      box(stock,0,-.039,.083,.061,.048,.364)
      box(stock,0,-.006,.476,.056,.048,.319)
      cyl(gunmetal,0,.013,.736,.016,.261,half)
      box(gunmetal,0,.041,.824,.017,.056,.036)
      cyl(gunmetal,-.053,.01,.039,.012,.077,0,0,half)
      oval(gunmetal,-.087,.01,.039,.018,.018,.018)
    }
    box(modern?gunmetal:stock,0,.007,.245,.066,.082,.267)
    cyl(gunmetal,0,.013,.49,.019,.305,half,0,0,8)
    cyl(rubber,0,.013,.636,.027,.064,half,0,0,8)
    box(black,0,.043,.356,.016,.092,.029)
    if(modern){
      box(gunmetal,0,-.104,.094,.05,.181,.073,-.2)
      box(strap,0,.055,.139,.039,.022,.405)
      box(black,0,.076,.04,.043,.035,.052)
      cyl(rubber,0,.099,.034,.032,.118,half,0,0,8)
      for(let i=0;i<6;i++) box(rubber,0,.013,.167+i*.031,.071,.068,.011)
    }
    part('binos')
    box(gunmetal,0,.001,.001,.14,.05,.108)
    for(const s of sides){
      cyl(rubber,s*.053,0,0,.036,.169,half,0,0,10,1.32)
      cyl(glass,s*.053,0,.085,.04,.009,half)
    }
    part('shell')
    if(winter){
      loft(trim,[[-.089,.021,.021],[-.022,.04,.04],[.083,.042,.042],[.131,.031,.031],[.161,.018,.018]],12,0,half)
      cyl(steel,0,0,.17,.016,.027,half,0,0,10,.76)
      cyl(strap,0,0,-.135,.017,.127,half)
      for(let i=0;i<6;i++){
        const a=i*pi/3
        box(trim,.024*cos(a),.024*sin(a),-.162,.033,.004,.07,0,0,a)
      }
    }else{
      cyl(trim,0,0,0,.064,.343,half)
      cyl(0xbf984b,0,0,-.15,.067,.023,half)
      cyl(gunmetal,0,0,.239,.064,.137,half,0,0,12,.24)
    }
  }
  if(type==='tank'||type==='truck'||type==='apc'){
    const halftrack=!modern&&type==='apc',tank=type==='tank', truck=type==='truck'||halftrack
    const width=tank?1.78:truck?1.197:1.41
    part('hull')
    // Road wheels, track shoes, idlers, side skirts and engine deck
    if(tank){
      loft(trim,[[.37,.99,2.82,-.16],[.82,1.15,3.46],[1.32,1.23,3.25,-.02]],0,.2)
      loft(base,[[1.017,1.67,3.47],[1.23,1.695,3.59],[1.55,1.59,3.07,-.37]],0,.23)
      for(const s of sides){
        box(gunmetal,1.395*s,.82,-.005,.601,.66,6.17)
        for(let i=0;i<9;i++){
          const y=(i===0||i===8)?.802:.48
          const z=(i-4)*.776
          const r=i===0||i===8?.33:.378
          cyl(rubber,1.432*s,y,z,r,.46,0,0,half,14)
          cyl(trim,1.66*s,y,z,r*.823,.076,0,0,half,14)
          cyl(strap,1.703*s,y,z,r*.62,.017,0,0,half)
          cyl(base,1.734*s,y,z,r*.359,.076,0,0,half,10)
          for(let j=0;j<6;j++){
            const a=j*pi/3
            cyl(steel,1.722*s,y+r*.511*sin(a),z+r*.511*cos(a),.022,.032,0,0,half,5)
          }
        }
        const path=[[-3.446,.73],[-3.345,.451],[-2.572,.07],[2.601,.07],[3.335,.426],[3.451,.671],[3.41,1.139],[-3.406,1.139],[-3.446,.73]]
        for(let i=1;i<path.length;i++){
          const [z,y]=path[i-1], dz=path[i][0]-z, dy=path[i][1]-y
          const len=Math.hypot(dz,dy), a=-Math.atan2(dy,dz)
          const count=Math.ceil(len/.183)
          box(rubber,s*1.411,y+dy/2,z+dz/2,.61,.078,len,a)
          for(let j=0;j<count;j++){
            const t=(j+.5)/count
            box(gunmetal,1.41*s,y+t*dy,z+t*dz,.646,.126,.88*len/count,a)
            box(steel,1.731*s,y+t*dy,z+t*dz,.049,.069,.59*len/count,a)
          }
        }
        box(strap,s*1.726,1.256,0,.151,modern?.44:.173,6.53)
        for(let j=0;modern&&j<8;j++){
          const z=(j-3.5)*.82
          box(j%3===0?trim:base,s*1.764,1.155,z,.147,.65,.802)
          box(trim,s*1.834,.894,z,.031,.067,.772)
          for(const v of sides) box(steel,s*1.841,1.36,z+.299*v,.015,.049,.055)
        }
        box(trim,s*1.425,1.501,-.117,.713,.097,6.52)
        for(let i=0;i<4;i++){
          box(base,s*1.431,1.562,-2.77+.96*i,.562,.104,.921)
          box(strap,s*1.43,1.627,-2.77+.96*i,.198,.04,.042)
        }
        box(strap,s*.665,1.561,-2.606,1.056,.069,1.317)
        for(let i=0;i<12;i++) box(trim,s*.665,1.607,-3.182+i*.105,1.014,.057,.055,.36)
        cyl(trim,s*.569,1.561,1.973,.317,.066,0,0,0,14)
        box(base,s*.567,1.618,2.096,.348,.064,.127)
        box(glass,s*.567,1.621,2.162,.306,.051,.018)
        box(0xba4b2c,s*1.492,1.378,-3.482,.234,.088,.06)
        box(trim,s*1.47,1.411,3.088,.486,.264,.621,.23)
        cyl(gunmetal,s*1.461,1.379,3.397,.108,.068,half)
        cyl(0xf8dda1,s*1.461,1.379,3.431,.083,.015,half)
      }
      part('turret',0,1.56,.03)
      cyl(gunmetal,0,.036,0,1.235,.134,0,0,0,18)
      if(modern){
        loft(base,[[.074,1.39,1.63,-.089],[.23,1.52,1.851,-.039],[.719,1.271,1.553,-.167],[.763,1.221,1.521,-.168]],0,.61)
        for(const s of sides){
          for(let j=0;j<5;j++){
            box(j%2?base:trim,s*1.44,.391,-1.427+j*.506,.244,.532,.49,0,0,s*.196)
            box(steel,s*1.547,.484,-1.43+j*.506,.024,.043,.247)
          }
          for(let j=0;j<4;j++) box(trim,s*.822,.363,1.596-j*.065,.277,.126,.213,-.443,-s*.336)
          box(trim,s*.815,.5,1.478,.919,.62,.438,-.438,s*-.469)
          for(let j=0;j<3;j++) cyl(gunmetal,s*(1.334+.09*j),.616,.659,.069,.424,.74,s*.54)
          rod(gunmetal,[s*1.146,.628,-1.269],[s*1.213,2.229,-1.521],.013)
        }
        box(trim,0,.34,-1.92,2.41,.444,.515)
        for(let j=0;j<6;j++) box(base,(j-2.5)*.39,.583,-1.927,.362,.071,.499)
        for(let j=0;j<3;j++) box(strap,0,.159+.172*j,-2.219,2.566,.047,.057)
      }else{
        loft(base,[[.064,1.243,1.482,-.09],[.286,1.435,1.536,-.13],[.679,1.235,1.345,-.16],[.831,.943,1.126,-.149]],16)
        for(const s of sides) cyl(trim,s*1.326,.441,-.55,.183,1.176,half)
        cyl(canvas,0,.552,-1.534,.219,1.654,0,0,half)
      }
      const roof=modern?.767:.831
      for(const s of sides){
        const x=s*.615
        cyl(strap,x,roof,-.379,.391,.076,0,0,0,18)
        cyl(trim,x,roof+.06,-.379,.358,.108,0,0,0,18)
        cyl(base,x,roof+.119,-.379,.296,.04,0,0,0,18)
        box(strap,x,roof+.16,-.473,.172,.047,.059)
        box(trim,x,roof+.105,.245,.347,.256,.288)
        box(glass,x,roof+.135,.396,.257,.106,.021)
        if(modern) box(mark,s*1.57,.354,-.405,.02,.168,.305)
      }
      cyl(gunmetal,-.847,roof+.266,-.166,.042,.455)
      box(gunmetal,-.847,roof+.467,.024,.148,.137,.574)
      box(web,-.699,roof+.442,.075,.199,.226,.262)
      cyl(rubber,-.847,roof+.471,.69,.028,.827,half)
      box(trim,0,.414,1.489,.832,.616,.721)
      cyl(gunmetal,0,.426,1.805,.311,.469,half)
      // Recoil sleeve, bore evacuator and muzzle
      const tube=modern?1:.805
      const sections=modern?[[.231,2.122,.434,trim],[.186,2.833,1.109,base],[.222,3.545,.469,trim],[.133,5.113,2.841,base],[.168,6.458,.197,trim],[.104,6.562,.019,black]]:[[.164,2.152,.706,trim],[.101,4.318,3.673,base],[.147,6.308,.381,gunmetal],[.092,6.512,.022,black]]
      for(const [r,z,len,c] of sections){
        cyl(c,0,.415+.034*z,1.82+tube*(z-1.82),r,len*tube,-.034+half,0,0,14)
      }
      if(modern) for(const z of [2.398,3.249,3.882,4.88,5.894]){
        cyl(strap,0,.415+.034*z,1.82+tube*(z-1.82),z<3.4?.19:.14,.055,half-.034)
      }
    }else{
      if(truck){
        box(gunmetal,0,.735,-.053,1.659,.34,6.265)
        box(trim,0,1.136,-1.122,2.376,.219,4.239)
        // Separate cargo bed, tensioned canopy, rear flap and tie-downs
        for(let i=0;i<4;i++) box(trim,0,1.301+i*.141,-1.122,2.402,.125,4.24)
        if(halftrack){
          box(base,0,1.726,-1.123,2.319,.821,4.229)
          box(gunmetal,0,2.124,-1.123,2.156,.062,4.011)
          for(const s of sides){
            box(trim,s*.829,2.179,-1.281,.391,.164,3.418)
            box(gunmetal,s*1.029,.535,-1.447,.441,.989,3.394)
            for(let j=0;j<6;j++){
              cyl(rubber,s*1.162,.387,-2.81+j*.545,.271,.21,0,0,half)
              cyl(trim,s*1.267,.387,-2.81+j*.545,.196,.053,0,0,half)
            }
            for(let j=0;j<19;j++) box(web,s*1.087,.069,-3.043+j*.177,.447,.129,.149)
          }
          cyl(strap,0,2.396,.546,.056,.606)
          box(gunmetal,0,2.689,.741,.136,.169,.63)
          cyl(gunmetal,0,2.711,1.466,.035,.888,half)
          box(base,.185,2.626,.76,.205,.216,.291)
        }else{
        const top=modern?2.96:2.83
        loft(canvas,[[1.839,1.196,2.13,-1.116],[top-.293,1.18,2.103,-1.116],[top-.067,.926,2.074,-1.116],[top,.336,2.067,-1.116]],0,.031)
        box(strap,0,2.175,-3.249,1.933,.782,.032)
        box(trim,0,2.162,-3.275,1.849,.758,.035)
        for(const s of sides){
          for(let i=0;i<7;i++){
            const z=-3.193+i*.686
            box(web,s*1.197,1.53,z,.092,.632,.071)
            box(trim,s*1.19,(1.825+top-.272)*.5,z,.055,top-.272-1.825,.062)
            rod(trim,[s*1.198,top-.284,z],[s*.921,top-.053,z],.027)
            rod(trim,[s*.921,top-.053,z],[0,top+.011,z],.027)
          }
          box(trim,s*.794,.746,-3.247,.542,.189,.154)
          box(0xb73c28,s*.794,.756,-3.333,.247,.094,.038)
          box(trim,s*.917,.645,-.083,.411,.474,1.073)
          box(gunmetal,s*1.107,.686,1.183,.335,.114,.86)
        }
        }
        const cab=modern?2.189:1.856, len=modern?2.102:1.434
        box(base,0,1.387,cab,2.275,.884,len)
        box(glass,0,2.023,cab,2.139,.89,len-.06)
        box(trim,0,2.521,cab,2.273,.135,len+.04)
        box(base,0,2.146,cab+len/2,.062,.644,.085)
        box(trim,0,2.119,cab-len/2,2.21,.773,.091)
        for(const s of sides){
          for(const j of sides) box(base,s*1.069,2.087,cab+j*(len*.5-.056),.14,.814,.152)
          box(base,s*1.091,2.089,cab-.431,.109,.791,.112)
          box(trim,s*1.171,1.528,cab+.074,.099,.606,1.04)
          box(gunmetal,s*1.226,1.65,cab-.308,.039,.053,.182)
          box(mark,s*1.227,1.514,cab,.019,.13,.292)
          box(trim,s*1.012,1.172,2.287,.586,.134,1.388)
          rod(gunmetal,[s*1.091,2.356,cab+.51],[s*1.391,2.222,cab+.572],.026)
          box(rubber,s*1.372,2.102,cab+.591,.147,.29,.091)
        }
        box(trim,0,1.388,2.913,1.658,.572,.856)
        box(rubber,0,1.309,3.351,1.467,.494,.039)
        for(let j=0;j<13;j++) box(trim,(j-6)*.113,1.316,3.382,.05,.475,.039)
        box(gunmetal,0,.844,3.323,2.478,.229,.18)
        for(const s of sides){
          cyl(gunmetal,s*.945,1.296,3.268,.16,.142,half)
          cyl(0xe1d6af,s*.945,1.296,3.347,.126,.029,half)
        }
      }else{
        loft(trim,[[.453,.956,2.82],[1.117,1.32,3.309],[1.483,1.446,3.367],[2.15,1.158,2.794,-.261]],0,.265)
        loft(base,[[1.594,1.437,3.296],[2.164,1.184,2.817,-.256]],0,.262)
        for(const s of sides){
          for(let i=0;i<5;i++){
            const z=-2.53+i*1.01
            box(i%2?trim:base,s*1.378,1.69,z,.132,.589,.974,0,0,s*.341)
            box(gunmetal,s*1.348,1.904,z,.071,.094,.276,0,0,s*.341)
          }
          box(trim,s*1.358,1.198,0,.358,.196,5.946)
          box(mark,s*1.444,1.732,-.518,.039,.131,.386,0,0,s*.341)
          cyl(trim,s*.659,2.176,1.764,.365,.087)
          box(trim,s*.666,2.267,1.949,.53,.149,.144)
          box(glass,s*.666,2.274,2.024,.461,.081,.028)
          box(strap,s*.591,2.178,-1.91,1.046,.081,1.625)
          box(base,s*.591,2.24,-1.91,.997,.062,1.58)
          for(let j=0;j<3;j++) box(steel,s*1.029,2.283,-2.557+j*.648,.128,.066,.125)
          cyl(gunmetal,s*1.047,1.713,3.127,.131,.153,half)
          cyl(0xe5dcaa,s*1.047,1.713,3.21,.103,.014,half)
          box(trim,s*.493,1.435,-3.272,.955,1.019,.116,.133)
          box(strap,s*.206,1.429,-3.347,.099,.24,.115,.133)
        }
        part('turret',0,2.168,.231)
        cyl(strap,0,.031,0,.87,.135,0,0,0,14)
        loft(base,[[.051,.776,.846],[.24,.864,.866],[.571,.692,.661]],0,.241)
        cyl(trim,.118,.608,-.128,.361,.127)
        box(web,.348,.698,.395,.345,.253,.29)
        box(glass,.348,.719,.544,.272,.134,.023)
        box(trim,-.075,.352,.862,.517,.391,.33)
        cyl(gunmetal,-.073,.365,1.588,.091,1.336,half-.046)
        cyl(trim,-.073,.419,2.726,.057,1.316,half-.046)
        cyl(gunmetal,-.073,.446,3.311,.082,.196,half-.046)
        rod(gunmetal,[-.497,.501,-.506],[-.487,1.78,-.64],.011)
      }
      const axles=halftrack?[2.311]:truck?[-2.456,-1.239,2.311]:[-2.187,-.731,.731,2.187]
      for(const z of axles){
        part('axle'+z,0,.55,z)
        cyl(gunmetal,0,0,0,.116,width*1.664,0,0,half)
        for(const s of sides){
          const x=width-.16
          cyl(rubber,s*x,0,0,.535,.425,0,0,half,18)
          cyl(gunmetal,s*(x+.211),0,0,.402,.038,0,0,half,18)
          cyl(trim,s*(x+.235),0,0,.319,.062,0,0,half,16)
          cyl(strap,s*(x+.267),0,0,.219,.032,0,0,half,14)
          cyl(base,s*(x+.304),0,0,.139,.104,0,0,half,12)
          for(let j=0;j<22;j++){
            const a=pi*j/11
            box(0x35352e,s*x,.539*cos(a),.539*sin(a),.445,.051,.111,a,0,.135)
          }
          for(let j=0;j<8;j++) cyl(steel,s*(x+.303),.18*cos(j*pi/4),.18*sin(j*pi/4),.021,.04,0,0,half,6)
        }
      }
    }
  }
  if(type==='stretcher'){
    part('cot')
    // Canvas sling, carrying poles and a bundled casualty, head towards the rear.
    box(canvas,0,0,0,.608,.038,1.896)
    for(const s of sides){
      rod(0x966c43,[s*.313,.019,-1.426],[s*.313,.019,1.426],.027,10)
      for(const j of sides){
        box(web,s*.308,.016,j*.868,.065,.071,.081)
        rod(web,[s*.313,.019,j*1.102],[s*.313,.019,j*1.336],.032,9)
      }
      box(0x714b30,0,-.037,s*.744,.687,.053,.071)
      bag(web,s*.115,.108,.81,.144,.239,.268)
    }
    bag(trim,0,.066,-.707,.423,.106,.319)
    oval(0xbd8a66,0,.172,-.729,.112,.112,.137)
    oval(0x3d3328,0,.163,-.775,.116,.116,.112)
    box(0xefe1c6,0,.238,-.769,.216,.067,.073,-.118)
    for(const s of sides) box(strap,s*.045,.271,-.704,.05,.008,.01)
    oval(0xb48367,0,.275,-.677,.014,.017,.028)
    loft(base,[[-.625,.108,.092,-.157],[-.562,.214,.127,-.157],[-.489,.249,.146,-.157],[-.335,.24,.143,-.162],[-.232,.247,.13,-.143],[-.121,.207,.127,-.149],[.056,.215,.13,-.148],[.199,.197,.115,-.157],[.291,.189,.123,-.169],[.474,.171,.114,-.131],[.683,.151,.09,-.117],[.751,.13,.067,-.129]],14,0,half)
    for(const s of sides){
      oval(trim,s*.216,.196,-.339,.078,.093,.227,.023,-.133*s)
      oval(trim,s*.128,.313,-.271,.073,.063,.171,.458,s*.827)
      bag(web,s*.034,.359,-.169,.104,.068,.098,.131)
      oval(trim,s*.102,.156,.283,.103,.121,.341,.05)
    }
    oval(0xc4b698,0,.191,-.598,.149,.101,.066)
    for(let j=0;j<3;j++) oval(canvas,0,.228-j*.006,.114+.232*j,.202-.015*j,.036,.023,-.024,j%2?.116:-.101)
  }
  if(type==='drone'){
    part('body')
    bag(gunmetal,0,.224,0,.295,.166,.481)
    bag(trim,0,.303,-.029,.232,.117,.379)
    cyl(rubber,0,.116,.166,.103,.127)
    bag(gunmetal,0,.085,.171,.174,.17,.166)
    cyl(black,0,.083,.252,.062,.086,half)
    cyl(glass,0,.083,.299,.053,.015,half)
    for(const s of sides){
      rod(gunmetal,[s*.068,.17,-.093],[s*.171,.024,-.142],.015)
      rod(gunmetal,[s*.068,.17,.093],[s*.171,.024,.142],.015)
      rod(rubber,[s*.171,.024,-.213],[s*.171,.024,.213],.018)
      for(const j of sides){
        const x=s*.426,z=j*.372
        rod(rubber,[s*.092,.212,j*.094],[x,.297,z],.034,10)
        cyl(gunmetal,x,.297,z,.068,.116)
        cyl(mark,x,.279,z,.07,.021)
        cyl(black,x,.356,z,.023,.074)
      }
    }
    for(const s of sides) for(const j of sides){
      part('rotor'+s+'_'+j,s*.426,.382,j*.372)
      box(rubber,0,0,0,.641,.011,.049)
      box(gunmetal,0,0,0,.051,.012,.641)
      cyl(steel,0,.008,0,.021,.031)
    }
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skin,4))
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4))
  geometry.setIndex(indices)
  return {geometry,bones,pivots}
}
// Flat bone hierarchy allows two-link chains to be solved in actor space.
// The poles describe the preferred elbow and knee bending directions.
const joint=new V(), delta=new V(), pole=new V(), target=new V(), origin=new V()
const leg=new V(), hip=new V(), hand=new V(), shoulder=new V()
function orient(bone,a,b){
  bone.position.copy(a)
  bone.quaternion.setFromUnitVectors(down,delta.subVectors(b,a).normalize())
}
function solve(a,b,start,end,length1,length2,px,py,pz){
  delta.subVectors(end,start)
  const dist=max(.001,delta.length())
  delta.divideScalar(dist)
  const forward=(length1*length1-length2*length2+dist*dist)/(2*dist)
  pole.set(px,py,pz)
  pole.addScaledVector(delta,-pole.dot(delta)).normalize()
  joint.copy(start).addScaledVector(delta,forward).addScaledVector(pole,sqrt(max(0,length1*length1-forward*forward)))
  orient(a,start,joint)
  orient(b,joint,end)
}

function position(bone,x,y,z,rx=0,ry=0,rz=0){
  bone.position.set(x,y,z)
  bone.rotation.set(rx,ry,rz,'YXZ')
}
function relative(point,bone,x,y,z){
  return point.set(x,y,z).applyQuaternion(bone.quaternion).add(bone.position)
}

function infantry(r,t,action){
  const b=r.bones
  const carrying=action==='carry'
  const crew=action==='crew', lean=crew?sin(.85*t+r.phase):0
  const run=action==='run'||action==='move'
  const kneel=action==='aim'
  const prone=action==='prone', dead=action==='dead', low=prone||dead
  const load=action==='load', observe=action==='observe'
  const wave = t*10.67+r.phase, step=sin(wave), breath=sin(t*2.38+r.phase)*.009
  const pickup=(1+cos(t*3.14+r.phase))*.5
  const bend=load?.5+.51*pickup:run?.34:low?(dead?1.578:1.24):kneel?.253:carrying?.128:.096
  const y=carrying?.887+.021*cos(2*wave):low?(dead?.229:.22):kneel?.512:load?.78-.185*pickup:run?.84+.057*cos(2*wave):.932+breath
  const z=low?-.204:kneel?-.138:load?-.179:run?-.09:0
  const swing=run?.067*step:load?.218*pickup:dead?.109:kneel?-.103:.028*sin(t*1.467+r.phase)
  position(b.torso,.028*lean,y,z,bend+(dead?0:breath)+(crew?.093:0),swing+.086*lean,dead?-.24:run?.055*step:lean*.042)
  relative(origin,b.torso,0,.543,.016)
  b.head.position.copy(origin)
  b.head.rotation.set(dead?1.51:prone?.33:run?.13:load?.291+.308*pickup:kneel?.097:crew?.214+.11*lean:.012+breath,
    dead?-1.282:observe?.084*sin(t+r.phase):run?.08*step:kneel?-.09:.341*sin(t*1.247+r.phase),dead?-.1:prone||kneel?.106:0,'YXZ')

  for(const s of sides){
    const boot=b['boot'+s]
    relative(hip,b.torso,.105*s,0,0)
    let pitch=0
    if(low){
      leg.set(s*(dead?(s>0?.519:.137):.269),.115,-1.001+(dead&&s===1?.083:0))
      pitch=.521
    }else if(kneel){
      if(s===1) leg.set(.198,.104,.298)
      else {
        leg.set(-.183,.214,-.53)
        pitch=1.22
      }
    }else if(carrying){
      const lift=max(0,cos(wave)*s)
      leg.set(s*.14,.105+.096*lift,s*.231*step)
      pitch=.245*lift
    }else if(run){
      const k=step*s,f=max(0,cos(wave)*s)
      leg.set(s*.122,.105+.318*f+.093*max(0,-k),k*.367-.105-.134*f)
      pitch=.83*f+.326*max(0,-k)
    }else leg.set(s*(load?.292:.186),.106,s*(load?.095:.107))
    solve(b['thigh'+s],b['shin'+s],hip,leg,.442,.406,low?s*.5:s*.16,low?-1:0,1)
    boot.position.copy(leg)
    boot.rotation.set(pitch,low?s*.92:s*.148,low?s*.381:0)
  }
  b.shell.scale.setScalar(load?1:.0001)
  b.binos.scale.setScalar(observe?1:.0001)
  b.rifle.scale.setScalar(observe||load||carrying||crew?.0001:1)
  for(const item of [b.rifle,b.shell,b.binos]){
    if(item.scale.x<.01) item.position.copy(b.torso.position)
  }
  if(observe){
    relative(target,b.head,0,.108,.221)
    b.binos.position.copy(target)
    b.binos.quaternion.copy(b.head.quaternion)
  }else if(load){
    position(b.shell,.18*pickup,y+.334-.411*pickup,.542+.074*(1-pickup),-.441*pickup,-.388+.463*pickup,.147*pickup)
  }else if(dead){
    position(b.rifle,-.546,.072,.323,0,-.431,half)
  }else if(prone){
    position(b.rifle,-.113,.367+breath,.563,-.024,-.031)
  }else if(kneel){
    position(b.rifle,-.091,y+.514+breath,z+.435,-.038,-.056)
  }else if(!carrying&&!crew){
    position(b.rifle,-.066,y+.372+breath,z+.34+.142*bend,run?.32+.056*step:.426,
      run?1.029-.089*step:1.105,-.107)
  }
  for(const s of sides){
    relative(shoulder,b.torso,.205*s,.456,0)
    if(crew)relative(hand,b.torso,s*(.159+.021*lean),s>0?.114+.073*lean:.032-.022*lean,.191+.021*lean)
    else if(carrying) hand.set(.313*s,y-.14,0)
    else if(observe) relative(hand,b.binos,.098*s,-.018,.002)
    else if(load) relative(hand,b.shell,s*.074,-.021,s*.101)
    else if(dead) hand.set(s*(s>0?.619:.399),.075,s>0?.063:.577)
    else if(s<0) relative(hand,b.rifle,0,-.06,-.009)
    else relative(hand,b.rifle,.017,-.027,.233)
    // Keep the wrist at its reachable grip when changing tools.
    delta.subVectors(hand,shoulder)
    if(delta.lengthSq()>.618*.618) hand.copy(shoulder).addScaledVector(delta.normalize(),.618)
    solve(b['upper'+s],b['fore'+s],shoulder,hand,.319,.301,s*(prone?.323:.609),dead?0:-1,dead?-.8:prone?-.11:-.37)
  }
}
let next=0
export function makeUnit(type,side,modern=true){
  const id=type+':'+side+':'+modern
  if(!palettes.has(id)) palettes.set(id,build(type,side,modern))
  const {geometry,bones:names,pivots}=palettes.get(id)
  const group=new THREE.Group()
  group.name=side+'_'+type
  const mesh=new THREE.SkinnedMesh(geometry,fieldMaterial(modern==='chosin'&&(type==='soldier'||type==='stretcher')))
  const bones={}
  const list=names.map(name=>{
    const b=new THREE.Bone()
    b.name=name
    bones[name]=b
    mesh.add(b)
    return b
  })
  const skeleton=new THREE.Skeleton(list)
  mesh.bind(skeleton)
  mesh.name=group.name+'_rig'
  mesh.castShadow=mesh.receiveShadow=true
  mesh.boundingSphere=new THREE.Sphere(new V(0,type==='soldier'?.83:1,0),type==='soldier'?1.91:type==='drone'?1.51:type==='tank'?7.6:5.44)
  const axles=[]
  for(const b of list){
    b.position.fromArray(pivots[b.name])
    if(b.name.startsWith('axle')) axles.push(b)
  }
  const phase=(++next*2.3999632)%(2*pi)
  const state={bones,mesh,type,phase,pivots,axles,previous:null}
  rigs.set(group,state)
  if(type==='soldier'){
    // The two render meshes share one skeleton, so switching at distance never
    // changes pose or introduces another animation evaluation.
    const smallId=id+':distant'
    if(!palettes.has(smallId))palettes.set(smallId,build(type,side,modern,true))
    const small=new THREE.SkinnedMesh(palettes.get(smallId).geometry,mesh.material)
    small.name=mesh.name+'_distant'
    small.bind(skeleton,new THREE.Matrix4())
    small.boundingSphere=mesh.boundingSphere
    small.castShadow=small.receiveShadow=true
    const lod=new THREE.LOD()
    lod.addLevel(mesh,0)
    lod.addLevel(small,18,.09)
    group.add(lod)
  }else group.add(mesh)
  group.userData.dispose=()=>{skeleton.dispose(); rigs.delete(group)}
  if(type==='stretcher'){
    state.team=sides.map(s=>{
      const carrier=makeUnit('soldier',side,modern)
      carrier.position.z=s*1.221
      rigs.get(carrier).phase=phase
      group.add(carrier)
      return carrier
    })
    group.userData.dispose=()=>{
      for(const member of state.team)member.userData.dispose()
      skeleton.dispose()
      rigs.delete(group)
    }
  }
  animateUnit(group,0,'idle')
  return group
}

// Absolute-time animation keeps replay and pause deterministic. The outer group
// is exclusively controlled by the game, including frame-to-frame ground motion.
export function animateUnit(group,time,action='idle'){
  const r=rigs.get(group)
  if(!r) return
  const {type,bones:b,phase,mesh,pivots}=r
  const dead=action==='dead', moving=action==='move'||action==='run'
  if(dead&&r.previous==='dead') return
  r.previous=action
  if(type==='soldier'){
    infantry(r,time,action)
    return
  }
  if(type==='stretcher'){
    const cycle=moving?time*.63:0
    for(const member of r.team) animateUnit(member,cycle,dead?'dead':'carry')
    b.cot.position.y=dead?.072:.728+.021*cos(2*(cycle*10.67+phase))
    return
  }
  mesh.material=dead?wreck:intact
  if(type==='drone'){
    const pitch=dead?1.034:moving?.159:.048*sin(4*time+phase)
    const roll=dead?-.368:.037*cos(3.56*time+phase)
    mesh.rotation.set(pitch,0,roll)
    for(const s of sides) for(const j of sides) b['rotor'+s+'_'+j].rotation.y=dead?s*j*.4:time*93.7*s*j+phase
    return
  }
  mesh.rotation.set(dead?.039:moving?.018*sin(10*time+phase):0,0,dead?-.095:moving?.015*cos(7*time+phase):0)
  mesh.position.y=dead?-.157:moving?.031*sin(12*time+phase):0
  if(b.turret){
    b.turret.position.fromArray(pivots.turret)
    if(dead){
      b.turret.position.x-=.494
      b.turret.position.y+=.153
      b.turret.position.z-=.189
      b.turret.rotation.set(.34,1.113,-.252,'YXZ')
    }else{
      b.turret.rotation.set(-.015,action==='aim'?.012*sin(1.24*time+phase):.183*sin(time*.52+phase),0,'YXZ')
    }
  }
  for(const axle of r.axles){
    axle.rotation.x=moving?time*7:0
    axle.rotation.z=dead?.14*sin(axle.position.z*2):0
  }
}
