import * as T from 'three'

// Units are those of the unscaled sheet. The mounting flange touches the
// sheet at Z=0. The paper part can spin independently on the brass axle.
const tau=Math.PI*2
const cream=0xfff3ce, mango=0xffb332, red=0xf46245, blue=0x52b9cf
const mint=0x43c5a3, dark=0x50312a, iron=0x504044, brass=0xeaa33e
const mats=new Map(),geos=new Map(),fittings=[]
let grain,flute

function texture(edge=false){
  const n=128,data=new Uint8Array(n*n*4)
  let seed=19
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    seed=seed*16807%2147483647
    const t=y/n,light=t<.15||t>.85||Math.abs(t-.5-.332*Math.sin(tau*x/n))<.065
    const fiber=238+Math.round(seed%23-9+4*Math.sin(x*tau/8))
    data.set(edge?[...(light?[243,190,118]:[131,74,42]),255]:[fiber,fiber,fiber,255],4*(y*n+x))
  }
  const tex=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true
  return tex
}
function material(c){
  if(!mats.has(c)){
    const metal=c===brass,cut=c==='flute'
    const opt={color:cut?0xffffff:c,roughness:metal?.31:.9,metalness:metal?.43:0}
    if(!metal)opt.map=cut?(flute??=texture(true)):(grain??=texture())
    mats.set(c,new T.MeshStandardMaterial(opt))
  }
  return mats.get(c)
}
function geo(key,build){
  if(!geos.has(key))geos.set(key,build())
  return geos.get(key)
}
function add(g,geometry,color,z,x=0,y=0){
  const o=new T.Mesh(geometry,Array.isArray(color)?color.map(material):material(color))
  o.position.set(x,y,z);o.userData.fitting=true
  o.castShadow=o.receiveShadow=true;g.add(o)
  return o
}
function pin(g,color,r,start,end,x=0,y=0){
  const h=end-start
  const mesh=geo('pin'+r+','+h,()=>new T.CylinderGeometry(r,r,h,32).rotateX(Math.PI/2))
  return add(g,mesh,color,start+h/2,x,y)
}
function ring(g,color,r,t,z,x=0,y=0){
  return add(g,geo('ring'+r+','+t,()=>new T.TorusGeometry(r,t,7,48)),color,z,x,y)
}
function cutout(shape,x,y,r){
  const hole=new T.Path()
  hole.absarc(x,y,r,0,tau,true)
  shape.holes.push(hole)
}
function panel(g,key,shape,c,z,d,wall='flute'){
  const geometry=geo(key,()=>{
    const mesh=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:14})
    const {position:p,uv}=mesh.attributes
    let along=0
    for(let i=mesh.groups[0].count;i<p.count;i+=6){
      let x=p.getX(i),y=p.getY(i),width=0
      for(let j=i;j<i+6;j++){
        width=Math.max(width,Math.hypot(p.getX(j)-x,p.getY(j)-y))
        uv.setXY(j,(along+Math.hypot(p.getX(j)-x,p.getY(j)-y))/.066,p.getZ(j)/d)
      }
      along+=width
    }
    return mesh
  })
  return add(g,geometry,[c,wall],z)
}
function blank(r,hole=.047){
  const shape=new T.Shape()
  shape.absarc(0,0,r,0,tau,false)
  cutout(shape,0,0,hole)
  return shape
}
function gear(g){
  // Twelve involute teeth. Radius at the pitch line is .39, so identical
  // gears mesh at .78 centre distance with a half-pitch phase difference.
  const pitch=.39,teeth=12,pressure=.38,base=pitch*Math.cos(pressure)
  const inv=t=>Math.tan(t)-t
  const width=r=>tau/(4*teeth)+inv(pressure)-inv(Math.acos(base/r))-.009
  const pts=[]
  for(let i=0;i<teeth;i++){
    const a=i*tau/teeth
    const point=(radius,t)=>pts.push(new T.Vector2(radius*Math.cos(a+t),radius*Math.sin(a+t)))
    point(.311,-.177);point(.32,-.151)
    for(let j=0;j<=6;j++){
      let r=base+(.449-base)*j/6
      point(r,-width(r))
    }
    point(.449,0)
    for(let j=6;j>=0;j--){
      let r=base+(.449-base)*j/6
      point(r,width(r))
    }
    point(.32,.151);point(.311,.177)
  }
  const shape=new T.Shape(pts)
  cutout(shape,0,0,.046)
  for(let i=0;i<6;i++){
    const t=tau*i/6,x=.204*Math.cos(t),y=.204*Math.sin(t)
    cutout(shape,x,y,.06);ring(g,cream,.066,.007,.116,x,y)
  }
  panel(g,'gear',shape,mango,.043,.073)
  ring(g,cream,.288,.006,.117)
  panel(g,'gear boss',blank(.115),red,.116,.024,dark)
  pin(g,red,.023,.116,.12,.371,0)
}
function wheel(g){
  panel(g,'tire',blank(.407,.294),iron,.04,.099,dark)
  const lug=geo('tread',()=>new T.BoxGeometry(.033,.049,.098))
  for(let i=0;i<32;i++){
    const t=tau*i/32
    add(g,lug,i%2?0x655457:0x544246,.089,.407*Math.cos(t),.407*Math.sin(t)).rotation.z=t
  }
  panel(g,'drum',blank(.298),cream,.042,.095)
  const hub=blank(.25)
  for(let i=0;i<5;i++){
    const t=tau*i/5,x=.177*Math.cos(t),y=.177*Math.sin(t)
    cutout(hub,x,y,.038)
    pin(g,brass,.021,.137,.155,x,y)
  }
  panel(g,'hub',hub,mint,.137,.026,dark)
  ring(g,cream,.111,.009,.163)
  ring(g,0x977656,.35,.008,.14)
  pin(g,cream,.016,.139,.144,.347,0)
}
function fan(g){
  const shape=new T.Shape()
  shape.moveTo(.099,-.039)
  shape.bezierCurveTo(.272,-.111,.522,-.15,.624,-.063)
  shape.bezierCurveTo(.763,.073,.603,.215,.482,.184)
  shape.bezierCurveTo(.267,.13,.198,.069,.099,.052)
  shape.closePath()
  for(let i=0;i<3;i++){
    const blade=new T.Group();g.add(blade);blade.rotation.z=i*tau/3
    panel(blade,'blade',shape,[red,blue,mango][i],.061,.047)
    for(const [x,w,h] of [[.476,.018,.282],[.523,.041,.28]]){
      const stripe=geo('stripe'+w,()=>new T.BoxGeometry(w,h,.005))
      add(blade,stripe,cream,.11,x,.04).rotation.z=-.084
    }
  }
  panel(g,'spinner',blank(.16),cream,.041,.106)
  ring(g,red,.129,.013,.147)
}
export function makeFitting(kind){
  if(!fittings[kind]){
    const master=new T.Group(),rotor=new T.Group()
    master.name='fitting'+kind;rotor.name='rotor';master.add(rotor)
    pin(master,dark,.108,0,.019)
    pin(master,brass,.084,.019,.037)
    pin(master,brass,.039,.037,.18)
    ;[gear,wheel,fan][kind](rotor)
    pin(master,dark,.083,.172,.183)
    pin(master,brass,.078,.183,.209)
    const slot=geo('slot',()=>new T.BoxGeometry(.092,.016,.004))
    add(master,slot,dark,.21).rotation.z=-.5
    fittings[kind]=master
  }
  return fittings[kind].clone(true)
}
