import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {stock} from './pack.js'
const PI=Math.PI,H=PI/2
const paper='#stock', edge='#flute', white=0xfff2d3, ink=0x37252b,
  blush=0xff887b, brass=0xf1a128, gold=0xffca44, leather=0x704236,
  rubber=0x423840, rim=0x82604e, glass=0x407888, sky=0x8ecfd4
const colors=[0xf64732,0xf9b220,0x22a58e,0x3087e6,0xc067cf,0x503332]
export const vehicleParts=[
 ['小小机身','左翼与机轮','右翼与机轮','飞行员笑脸','风车螺旋桨'],
 ['纸盒底盘','左履带','右履带','笑脸前甲','泡泡炮塔'],
 ['小车车身','左轮组','右轮组','微笑车灯','旅行车顶']
]
export const vehiclePins=[
 [[0,1.18,-.84],[-1.83,1.12,.45],[1.83,1.12,.45],[0,1.95,.98],[0,1.08,1.97]],
 [[0,.83,-1.32],[-1.22,.53,.93],[1.22,.53,.93],[0,1.09,1.67],[0,2.05,.45]],
 [[0,1.43,-1.47],[-1.55,.55,1.03],[1.55,.55,1.03],[0,.99,1.89],[0,2.29,-.32]]
]
// Geometry and materials are shared by all thumbnails, shelf clones and drive scenes.
const mats=new Map(),shapes=new Map()
function flute(){
 const c=document.createElement('canvas');c.width=384;c.height=48
 const ctx=c.getContext('2d')
 ctx.fillStyle='#93522b';ctx.fillRect(0,0,384,48)
 ctx.fillStyle='#f2bf7b';ctx.fillRect(0,0,384,7);ctx.fillRect(0,41,384,7)
 ctx.strokeStyle='#e4a763';ctx.lineWidth=5;ctx.beginPath()
 for(let x=0;x<=384;x++)ctx.lineTo(x,24-15*Math.cos(x*PI/24))
 ctx.stroke();return c
}
function mat(value,idx){
 const k=value===paper?'board'+idx:value
 if(!mats.has(k)){
   const textured=value===paper||value===edge,polished=[brass,ink,glass].includes(value)
   const m=new T.MeshStandardMaterial({color:textured?0xffffff:value,roughness:polished?.32:.87,metalness:value===brass?.48:0})
   if(textured){
     const tex=new T.CanvasTexture(value===paper?stock(idx):flute())
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
     m.map=tex;m.name=value===paper?'M_Stock':'M_Flute'
   }
   mats.set(k,m)
 }
 return mats.get(k)
}
function geom(key,make){
 if(!shapes.has(key))shapes.set(key,make())
 return shapes.get(key)
}
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
// An endless belt around two equal sprockets. Position and angle are
// evaluated from arc length, including the half turns on both ends.
const trackR=.481,span=2.45,loop=span*2+2*PI*trackR
function advance(t,s){
 const a=span/2,r=trackR
 s=((s%loop)+loop)%loop
 let y,z,u=0
 if(s<span){y=r;z=s-a}
 else if((s-=span)<PI*r){u=s/r;y=r*Math.cos(u);z=a+r*Math.sin(u)}
 else if((s-=PI*r)<span){u=PI;y=-r;z=a-s}
 else{u=PI+(s-span)/r;y=r*Math.cos(u);z=-a+r*Math.sin(u)}
 t.position.set(0,y,z);t.rotation.x=u
}
export function actuate(root,id,travel,steer=0){
 const turn=T.MathUtils.clamp(steer,-1,1)
 root.traverse(o=>{
   switch(o.name){
   case 'propeller':o.rotation.z=.93+travel*3.8;break
   case 'rudder':o.rotation.y=-turn*.5;break
   case 'turret':o.rotation.y=turn*1.1;break
   case 'knuckle':o.rotation.y=turn*.48;break
   case 'roller':o.rotation.x=travel/o.userData.radius;break
   case 'tread':advance(o,travel+o.userData.offset);break
   }
 })
}
export function makeVehicle(cfg){
 const root=new T.Group(),parts={},id=cfg.id,accent=colors[cfg.color]??colors[0]
 root.name='Vehicle'+id
 for(const k of ['body','earL','earR','face','charm','eyes','happy'])parts[k]=group(root,'KIT'+k)
 const {body,earL,earR,face,charm,eyes,happy}=parts
 eyes.visible=!cfg.smile;happy.visible=!!cfg.smile
 function obj(g,geometry,c,x,y,z){
   const m=new T.Mesh(geometry,mat(c,cfg.stock));m.position.set(x,y,z)
   m.castShadow=m.receiveShadow=true;g.add(m);return m
 }
 function box(g,c,x,y,z,w,h,d,r=.036){
   let k=['b',w,h,d,r].join('/')
   return obj(g,geom(k,()=>r?new RoundedBoxGeometry(w,h,d,r>.09?3:1,r):new T.BoxGeometry(w,h,d)),c,x,y,z)
 }
 function disc(g,c,x,y,z,r,th,axis='z',segments=28){
   const m=obj(g,geom(['c',r,th,segments].join('/'),()=>new T.CylinderGeometry(r,r,th,segments)),c,x,y,z)
   if(axis==='x')m.rotation.z=-H
   if(axis==='z')m.rotation.x=H
   return m
 }
 function dot(g,c,x,y,z,w,h=w,d=w*.5){
   const m=obj(g,geom('ball',()=>new T.SphereGeometry(1,20,12)),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function smile(y,z,w,s=1){
   for(const k of [-1,1]){
    let x=w*k
    dot(eyes,ink,x,y,z,.119*s,.14*s,.057)
    dot(eyes,white,x-.034*s,y+.042*s,z+.054,.036*s)
    arc(happy,x,y-.06*s,z,.135*s,.028*s,true)
    dot(face,blush,x*1.32,y-.157*s,z,.116*s,.054*s,.018)
   }
   arc(face,0,y-.063*s,z,.116*s,.024*s,false)
 }
 function arc(g,x,y,z,r,th,happy){
   const mesh=obj(g,geom('arc'+r+','+th,()=>new T.TorusGeometry(r,th,8,24,2.55)),ink,x,y,z+.016)
   mesh.rotation.z=(happy?0:PI)+.296
 }
 function stripe(g,x,y,z,w,h,d,c=edge){return box(g,c,x,y,z,w,h,d,0)}
 function star(g,x,y,z,size,rot=0){
   const m=obj(g,geom('star',()=>new T.ExtrudeGeometry(new T.Shape(Array.from({length:10},(_,i)=>{
    const a=i*PI/5,r=i%2?.46:1;return new T.Vector2(r*Math.sin(a),r*Math.cos(a))
   })),{bevelEnabled:false,depth:.08})),white,x,y,z)
   m.scale.setScalar(size);m.rotation.x=rot;return m
 }
 function wheel(g,s,x,y,z,r,th,steers=false){
   const holder=group(g,steers?'knuckle':'hub',x,y,z)
   const w=group(holder,'roller');w.userData.radius=r
   disc(w,rubber,0,0,0,r,th,'x',36)
   disc(w,rim,0,0,0,r*.89,th+.015,'x')
   let a=th*.5*s
   disc(w,white,a,0,0,r*.77,.057,'x')
   disc(w,accent,a+s*.035,0,0,r*.58,.05,'x')
   disc(w,brass,a+s*.08,0,0,r*.24,.077,'x',8)
   disc(w,leather,a+s*.124,0,0,r*.098,.016,'x')
   for(let i=0;i<5;i++){
    const t=i*PI*.4
    disc(w,white,a+s*.063,r*.412*Math.sin(t),r*.412*Math.cos(t),r*.067,.012,'x',10)
   }
   return w
 }
 function windshield(g,y,z,w,h){
   box(g,white,0,y,z,w,h,.13,.061)
   box(g,glass,0,y,z+.057,w-.1,h-.09,.095,.045)
   for(const k of [-1,1])box(g,sky,k*w*.23,y,z+.109,.085,h*.75,.018,.008).rotation.z=-.43
   box(g,white,0,y,z+.114,.07,h-.05,.04)
 }
 function axle(g,offset,y,z,r=.067){disc(g,leather,0,y,z,r,offset*2,'x',16)}
 function cap(g,x,y,z,r){
   disc(g,leather,x,y,z,r,.13);disc(g,brass,x,y,z+.07,r*.87,.07);dot(g,white,x,y,z+.107,r*.68,r*.68,r*.37)
 }
 if(id===8){
   // A boxy high-wing trainer. The nose disc is below the smiling cockpit.
   box(body,paper,0,1.105,-.09,1.47,1.06,3.28,.175)
   box(body,paper,0,1.905,.215,1.29,.77,1.45,.155)
   box(body,accent,0,2.287,.215,1.42,.126,1.61,.062)
   stripe(body,0,2.214,.961,1.26,.052,.02)
   box(face,white,0,1.932,.956,1.213,.51,.08,.036)
   smile(1.987,1.002,.318,.79)
   box(body,accent,0,1.08,1.559,1.473,1.045,.24,.12)
   disc(body,white,0,1.08,1.709,.494,.115)
   disc(body,leather,0,1.08,1.77,.399,.067)
   for(let i=0;i<10;i++)disc(body,brass,.44*Math.sin(i*PI*.2),1.08+.44*Math.cos(i*PI*.2),1.77,.02,.025)
   disc(charm,brass,0,1.08,1.866,.1,.298)
   const prop=group(charm,'propeller',0,1.08,1.917)
   for(const k of [-1,1]){
     box(prop,accent,0,.441*k,0,.202,.82,.095,.045)
     box(prop,white,0,.69*k,0,.204,.088,.101,.017)
     stripe(prop,.101,.45*k,0,.008,.543,.077)
   }
   disc(prop,brass,0,0,.068,.212,.128)
   dot(prop,gold,0,0,.148,.164,.164,.132)
   box(body,paper,0,1.354,-1.749,2.38,.14,.694,.069)
   stripe(body,0,1.35,-2.094,2.201,.09,.01)
   box(body,accent,0,1.823,-1.508,.145,.914,.609,.069)
   const rudder=group(body,'rudder',0,1.897,-1.823)
   box(rudder,paper,0,0,-.195,.144,.747,.398,.07)
   box(rudder,accent,0,.247,-.195,.148,.111,.401)
   axle(body,.985,.33,.578)
   box(body,leather,0,.484,-1.298,.114,.411,.15)
   axle(body,.174,.182,-1.298)
   for(const k of [-1,1]){
     const g=k<0?earL:earR
     box(body,glass,k*.647,1.932,.235,.042,.47,1.025,.02)
     box(body,white,k*.672,1.932,.065,.044,.5,.067)
     box(body,accent,k*.735,1.263,-.525,.021,.113,2.264)
     box(g,paper,k*1.566,1.014,.25,1.84,.168,1.269,.079)
     stripe(g,k*1.57,1.014,.882,1.735,.096,.014)
     box(g,accent,k*2.271,1.014,.25,.341,.174,1.277,.074)
     box(g,white,k*2.008,1.014,.25,.11,.174,1.275,.032)
     star(g,k*1.56,1.102,.25,.276,-H)
     box(g,brass,k*.731,.655,.578,.099,.747,.118).rotation.z=k*.387
     wheel(g,k,k*.986,.33,.578,.33,.227)
     wheel(g,k,k*.108,.182,-1.298,.182,.129)
   }
 } else if(id===9){
   // Dowel axles bridge the two paper belt cassettes.
   box(body,leather,0,.753,0,1.945,.64,3.146,.157)
   box(body,paper,0,1.274,-.012,2.34,.443,3.223,.116)
   box(body,accent,0,1.467,-.012,2.39,.124,3.282,.058)
   stripe(body,0,1.392,1.594,2.236,.078,.021)
   box(face,paper,0,1.085,1.584,1.92,.64,.132,.061)
   smile(1.132,1.652,.437,.923)
   const axles=[[-span/2,.436],[-.524,.25],[0,.25],[.524,.25],[span/2,.436]]
   for(const [z,r] of axles)axle(body,1.246,.090+r,z)
   for(const k of [-1,1]){
     const g=k<0?earL:earR
     const housing=group(g,'bogie',k*1.267,.526,0)
     box(housing,rubber,-k*.21,0,0,.101,.835,3.165,.05)
     for(const [z,r] of axles)wheel(housing,k,k*.058,r-.436,z,r,.427)
     for(let i=0;i<34;i++){
       const link=group(housing,'tread')
       link.userData.offset=i*loop/34
       box(link,i%2?rubber:0x5d4c49,0,0,0,.565,.077,.209,.017)
       stripe(link,k*.28,0,0,.01,.041,.181,rim)
     }
     box(g,accent,k*1.321,1.12,0,.6,.128,3.483,.058)
     stripe(g,k*1.321,1.1,1.742,.49,.069,.013)
     cap(g,1.308*k,1.20,1.534,.14)
   }
   disc(charm,leather,0,1.591,-.209,.81,.162,'y')
   disc(charm,brass,0,1.663,-.209,.765,.067,'y')
   const dome=group(charm,'turret',0,1.69,-.209)
   box(dome,paper,0,.342,0,1.793,.703,1.818,.203)
   box(dome,accent,0,.655,0,1.692,.141,1.734,.069)
   disc(dome,leather,0,.735,-.161,.415,.068,'y')
   disc(dome,paper,0,.777,-.161,.383,.058,'y')
   box(dome,brass,0,.838,-.161,.346,.095,.095)
   for(const k of [-1,1]){
    const sides=group(dome,'roundel',k*.9,.358,0);sides.rotation.y=H*k
    disc(sides,accent,0,0,0,.22,.025);star(sides,0,0,.016,.174)
    for(let i=0;i<3;i++)disc(dome,brass,k*(.414+i*.119),.53,.911,.03,.033)
   }
   disc(dome,leather,0,.312,.936,.301,.226)
   disc(dome,brass,0,.312,1.05,.246,.085)
   disc(dome,paper,0,.312,1.574,.191,1.049)
   disc(dome,white,0,.312,1.881,.197,.094)
   disc(dome,accent,0,.312,2.147,.239,.227)
   disc(dome,ink,0,.312,2.262,.16,.012)
   dot(dome,gold,0,.312,2.288,.128,.128,.097)
 } else {
   box(body,leather,0,.658,0,2.016,.447,3.318,.142)
   box(body,paper,0,1.047,0,2.288,.881,3.523,.201)
   box(body,accent,0,.652,1.765,2.377,.217,.24,.097)
   box(body,accent,0,.667,-1.764,2.315,.242,.209,.093)
   stripe(body,0,.756,1.76,2.2,.057,.054)
   box(face,paper,0,1.044,1.746,1.529,.603,.149,.066)
   smile(1.111,1.824,.37,.938)
   box(charm,paper,0,1.889,-.289,2.008,1.042,2.006,.239)
   windshield(charm,1.886,.724,1.816,.767)
   box(charm,glass,0,1.911,-1.283,1.678,.558,.073)
   box(charm,accent,0,2.389,-.287,2.14,.167,2.145,.086)
   stripe(charm,0,2.318,.757,1.98,.068,.012)
   axle(body,1.55,.489,1.043,.089)
   axle(body,1.55,.489,-1.043,.089)
   for(const k of [-1,1]){
    const g=k<0?earL:earR
    cap(face,k*.916,1.103,1.765,.203)
    box(body,accent,k*.624,1.488,1.081,.193,.019,.766)
    box(body,accent,k*1.144,1.234,0,.034,.116,3.221)
    wheel(g,k,k*1.55,.489,1.043,.489,.39,true)
    wheel(g,k,k*1.55,.489,-1.043,.489,.39)
    for(const z of [-1.043,1.043])disc(g,brass,k*1.216,.489,z,.133,.144,'x')
    box(g,paper,k*1.152,1.018,0,.084,.471,.795)
    box(g,brass,k*1.201,1.143,0,.059,.078,.266)
    for(let i of [-1,1])box(charm,glass,k*1.0,1.925,-.292+i*.42,.059,.581,.74)
    box(charm,accent,k*1.098,1.766,.594,.412,.191,.214,.071)
    box(body,0xf25449,k*.759,1.047,-1.757,.36,.263,.078)
    box(charm,brass,k*.686,2.496,-.289,.083,.1,1.642)
   }
 }
 actuate(root,id,0,0)
 return {root,parts,drop(){}}
}
